// Checks the simulated IRM blocks against the worked examples and rules in Honeywell's public guide.
// Run: node the-controls-exchange/tools/codex/simulators/test-blocks.mjs
import fs from 'node:fs';
const here=new URL('.',import.meta.url);
const source=['engine.js','irm-models.js','irm-blocks.js','irm-blocks-more.js','irm-station.js'].map(f=>fs.readFileSync(new URL(f,here),'utf8')).join('\n');
const {SimEngine,IRM}=new Function(source+';return {SimEngine,IRM}')();
let passed=0;const failed=[];
const near=(a,b,tol=0.006)=>a===b||(typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<=tol);
function check(name,got,want,tol){if(near(got,want,tol))passed++;else failed.push(`${name}: got ${got}, expected ${want}`);}
// One block on its own, with values fed straight into its inputs.
function rig(type,params={},sheet){
 const def=IRM.blocks[type],program={tool:IRM.id,v:1,seq:0,blocks:[],links:[]};
 const block=SimEngine.addBlock(IRM,program,type,sheet||(def.physical?'io':'periodic'),0,0,'',params);
 const c=new SimEngine.Controller(IRM,null);c.load(program);const cell=c.cells.get(block.id),feed={};
 c.pull=x=>{for(const s of x.def.slots)if(s.k==='in')x.i[s.id]=feed[s.id]??null;};
 const seenLinked=id=>feed[id]!==undefined;
 const run=(inputs={},dt=0.5)=>{Object.assign(feed,inputs);for(const s of def.slots)if(s.k==='in'){if(seenLinked(s.id))cell.src[s.id]=['x','y'];else delete cell.src[s.id];}c.clock+=dt*1000;c.time+=dt;c.run(cell,dt);return cell.o;};
 return {run,cell,c,o:cell.o,for(sec,inputs={},dt=0.5){let o;for(let t=0;t<sec-1e-9;t+=dt)o=run(inputs,dt);return o;}};
}
const one=(type,params,inputs)=>({...rig(type,params).run(inputs)});

// Arithmetic
check('Multiply 50 x 45',one('Multiply',{}, {inA:50,inB:45}).out,2250);check('Multiply 90.68 x 70.27',one('Multiply',{}, {inA:90.68,inB:70.27}).out,6372.08,0.5);
let o=one('Aggregation',{},{inA:1.5,inD:2.4,inE:3.7,inF:4.2,inG:5.8});check('Aggregation average',o.out,3.52);check('Aggregation count',o.count,5);
check('Aggregation Handle Inv true',one('Aggregation',{handleInv:1},{inA:1}).out,null);
o=one('Aggregation',{handleInv:1,operation:1,inAPar:0,inHPar:0},{inB:1.5,inC:1,inD:2.4,inE:3.7,inF:4.2,inG:5.8});check('Aggregation maximum',o.out,5.8);check('Aggregation eight inputs',o.count,8);
check('Psychrometric dewpoint',one('Psychrometric',{operation:1},{temp:26.3*1.8+32,rh:29.4}).out,44.6,0.4);
check('Psychrometric absolute humidity',one('Psychrometric',{operation:2},{temp:26.3*1.8+32,rh:29.4}).out,6.23,0.05);
check('Psychrometric enthalpy 75 F 50 %',one('Psychrometric',{},{temp:75,rh:50}).out,28.1,0.15);
for(const [b,x,abs,neg]of [[2,3,8,8],[-2,3,-8,-8],[-2,-3,-0.125,-0.125],[-2.5,-3,-0.064,-0.064],[-2,-3.5,0.088,null],[0,-3,null,null]]){check(`Exponential ${b}^${x}`,one('Exponential',{},{base:b,exponent:x}).out,abs,0.001);check(`Exponential NegInvalid ${b}^${x}`,one('Exponential',{operation:1},{base:b,exponent:x}).out,neg,0.001);}
const op=Object.fromEntries(IRM.blocks.MathOperation.slots.find(s=>s.id==='operation').opts.map(([n,l])=>[l,n]));
for(const [name,x,y]of [['ident',-24.456,-24.456],['abs',-3.1,3.1],['int',3.25,3],['frac',3.25,0.25],['frac',-4.5394,-0.5394],['arccos',-1,3.1415927],['arcsin',1,1.5707963],['arctan',1.0296,0.8],['cos',3.1415927,-1],['exp',3,20.0855],['log10',120,2.0792],['ln',15,2.7081],['sin',1.5707963,1],['sqrt',16,4],['sqrt',-1,null],['tan',0.8,1.0296],['round',6.5,7],['round',-1.5,-1],['round',-1.51,-2],['sign',-3.4,-1],['sign',0,0],['factorial',5,120]])check(`Math ${name}(${x})`,one('MathOperation',{operation:op[name]},{in:x}).out,y,0.0005);
check('Negative',one('Negative',{},{in:5}).out,-5);
o=one('Limit',{lowPar:0,highPar:100},{in:120});check('Limit high',o.out,100);check('Limit Out Max',o.outMax,1);
o=one('Limit',{lowPar:0,highPar:null},{in:120});check('Limit without a high limit',o.out,120);check('Limit low still works',one('Limit',{lowPar:0,highPar:null},{in:-5}).out,0);
check('Limit disabled',one('Limit',{lowPar:0,highPar:100},{in:120,enable:0}).out,120);
let r=rig('DigitalFilter',{time:10,init:1});check('Digital Filter, picture with In 15',r.for(7,{in:15}).out,11.3,0.005);check('Digital Filter, picture with In 20',r.for(5,{in:20}).out,16.8,0.02);check('Digital Filter passes a shorted sensor',r.run({in:-Infinity}).out,-Infinity);check('Digital Filter returns at once',r.run({in:70}).out,70);
r=rig('FlowVelocity',{kPar:1015,areaPar:0.54,offsetPar:1.02});o=r.run({pressure:2.02});check('Flow Velocity flow',o.flow,1015,0.5);check('Flow Velocity velocity',o.velocity,1879.6,1);
r=rig('FlowVelocity',{kPar:1000,areaPar:1});r.run({pressure:0.04,autoSet:0});check('Flow Velocity auto offset',r.run({autoSet:1}).flow,0);
const table={};[0,1,2,3,4,5,6,7,8].forEach((v,k)=>{table['in'+(k+1)+'Par']=v;table['to'+(k+1)+'Par']=[0,2,2,0,7,0,255,255,3][k];});
o=one('Encode',table,{enum:4});check('Encode night purge',o.output,7);check('Encode Fire',o.fire,1);o=one('Encode',table,{enum:15});check('Encode no match',o.output,15);check('Encode no match Fire',o.fire,0);
// Bits and conversion
o=one('BitAnd',{},{enable:1,in:6,mask:5});check('Bit And 6 & 5',o.out,4);check('Bit And not zero',o.zero,0);o=one('BitAnd',{},{enable:1,in:4,mask:3});check('Bit And 4 & 3',o.out,0);check('Bit And zero',o.zero,1);o=one('BitAnd',{},{enable:0,in:4,mask:3});check('Bit And disabled',o.out,4);check('Bit And disabled zero',o.zero,0);
check('Bit Or 6 | 5',one('BitOr',{},{in:6,mask:5}).out,7);o=one('NumericToBit',{},{in:26434});check('Numeric To Bit low byte',o.byte,66);check('Numeric To Bit bit 1',o.bit1,1);check('Numeric To Bit bit 0',o.bit0,0);check('Numeric To Bit high byte',one('NumericToBit',{offset:1},{in:26434}).byte,103);
const btn={valueFalsePar:2,valueTruePar:3,valueNullPar:1};check('Binary To Numeric null',one('BinaryToNumeric',btn,{}).out,1);check('Binary To Numeric false',one('BinaryToNumeric',btn,{in:0}).out,2);check('Binary To Numeric true',one('BinaryToNumeric',btn,{in:1}).out,3);
// Control loops
check('Pid proportional, direct',one('Pid',{bandPar:5},{cv:76,sp:75}).out,20);check('Pid proportional, reverse',one('Pid',{bandPar:5,operationPar:1},{cv:74,sp:75}).out,20);
r=rig('PidA',{bandPar:2,tiPar:0});check('PidA Direct heats',r.run({cv:70,sp:71}).out,50);check('PidA Direct above setpoint',r.run({cv:73}).out,0);
r=rig('PidA',{bandPar:2,tiPar:0,operationPar:3});check('PidA Reverse cools',r.run({cv:72,sp:71}).out,50);
r=rig('PidA',{bandPar:2,tiPar:0,operationPar:4});check('PidA both ways',r.run({cv:72,sp:71}).out,-50);
r=rig('PidA',{bandPar:10,tiPar:100});check('PidA manual',r.run({cv:71,sp:71,manual:50}).out,50);check('PidA starts from the manual value',r.run({manual:null}).out,50,0.1);
check('PidA integral after one integral time',rig('PidA',{bandPar:10,tiPar:100}).for(100,{cv:70,sp:71}).out,20,0.2);
r=rig('StageDriver',{max:3});for(const [n,want]of [[1,'100'],[2,'110'],[3,'111'],[2,'110'],[9,'111'],[0,'000']]){o=r.run({n});check('Stage Driver first in last out '+n,''+o.stage1+o.stage2+o.stage3,want);}
r=rig('StageDriver',{max:3,strategy:1});for(const [n,want]of [[1,'100'],[2,'110'],[1,'010'],[2,'011'],[1,'001']]){o=r.run({n});check('Stage Driver first in first out '+n,''+o.stage1+o.stage2+o.stage3,want);}
r=rig('StageDriver',{max:3,strategy:2});o=r.for(120,{n:1});check('Stage Driver run time 1',''+o.stage1+o.stage2+o.stage3,'100');o=r.for(120,{n:2});check('Stage Driver run time 2',''+o.stage1+o.stage2+o.stage3,'110');o=r.run({n:1});check('Stage Driver drops the longest',''+o.stage1+o.stage2+o.stage3,'010');o=r.run({n:2});check('Stage Driver adds the shortest',''+o.stage1+o.stage2+o.stage3,'011');
for(const [x,n]of [[0,0],[20,1],[50,2],[90,3]])check('Stager 3 stages at '+x,rig('Stager',{maxStgPar:3}).for(5,{in:x}).stage,n);
// Comparison
for(const [a,b,y]of [[31,35,0],[35,35,1],[37,35,1]])check(`Greater Than Equal ${a} ${b}`,one('GreaterThanEqual',{},{inA:a,inB:b}).out,y);
r=rig('GreaterThanEqual',{hystPar:2});r.run({inA:35,inB:35});check('Greater Than Equal holds',r.run({inA:33}).out,1);check('Greater Than Equal drops',r.run({inA:32.9}).out,0);
r=rig('LessThanEqual',{hystPar:2});r.run({inA:35,inB:35});check('Less Than Equal holds',r.run({inA:36.9}).out,1);check('Less Than Equal drops',r.run({inA:37}).out,0);
r=rig('GreaterThan',{hystPar:2});check('Greater Than equal is false',r.run({inA:35,inB:35}).out,0);r.run({inA:36});check('Greater Than holds',r.run({inA:33.5}).out,1);check('Greater Than holds at the end of Hyst',r.run({inA:33}).out,1);check('Greater Than drops',r.run({inA:32.99}).out,0);r=rig('GreaterThan');r.run({inA:36,inB:35});check('Greater Than without Hyst drops at In B',r.run({inA:35}).out,0);
// Select
const four={inAPar:1,inBPar:2,inCPar:3,inDPar:4,defaultPar:9};check('Binary Select Prio order',one('BinarySelectPrio',four,{selectB:1,selectD:1}).out,2);check('Binary Select Prio default',one('BinarySelectPrio',four,{}).out,9);
o=one('BinarySelectMulti',{inA1Par:1,inA2Par:2,inB1Par:3,inB2Par:4},{select:1});check('Binary Select Multi A',o.outA,2);check('Binary Select Multi B',o.outB,4);
o=one('BinarySelectMultiPrio',{inC1Par:5,inC2Par:6,default1Par:8,default2Par:9},{selectC:1});check('Binary Select Multi Prio 1',o.out1,5);check('Binary Select Multi Prio 2',o.out2,6);
o=one('ValidSelectMultiPrio',{default1Par:90,default2Par:100},{inB1:20,inC1:30,inA2:50,inB2:60});check('Valid Select Multi Prio 1',o.out1,20);check('Valid Select Multi Prio 2',o.out2,60);o=one('ValidSelectMultiPrio',{default1Par:90,default2Par:100},{inA2:50});check('Valid Select Multi Prio default',o.out2,100);
check('Valid Select Prio',one('ValidSelectPrio',{defaultPar:7},{inC:0}).out,0);check('Valid Select Prio default',one('ValidSelectPrio',{defaultPar:7},{}).out,7);
r=rig('ChangeSelect');r.run({inA:1,inB:1});check('Change Select on change',r.run({inB:2}).outB,1);check('Change Select one cycle',r.run({}).outB,0);
r=rig('MaxSelectMulti');o=r.run({inA1:10,inB1:85,inA2:1,inB2:2});check('Max Select Multi',o.out1,85);check('Max Select Multi pair',o.out2,2);
// Logic and timers
r=rig('Trigger');r.run({in:1});check('Trigger ignores the first value',r.o.out,0);r.run({in:0});check('Trigger rising',r.run({in:1}).out,1);check('Trigger one cycle',r.run({}).out,0);
r=rig('SrFlipFlop');check('Sr both',r.run({set:1,reset:1}).out,1);r=rig('RsFlipFlop');check('Rs both',r.run({set:1,reset:1}).out,0);
r=rig('OneShot',{durationPar:5});r.run({in:0});r.run({in:1});check('One Shot on',r.o.out,1);r.for(2,{in:0});r.run({in:1});check('One Shot still on',r.for(1.5).out,1);check('One Shot no new trigger while on',r.for(1.5).out,0);
r=rig('TimeRamp',{durationPar:100,deltaPar:10});check('Time Ramp disabled',r.run({in:50,enable:0}).out,50);check('Time Ramp starts',r.run({enable:1}).out,60,0.1);check('Time Ramp halfway',r.for(50).out,55,0.1);check('Time Ramp ends',r.for(60).out,50);
r=rig('TimeDelay',{presetPar:10});r.run({in:0});check('On delay waits',r.for(9,{in:1}).out,0);check('On delay passes',r.for(2).out,1);check('On delay drops at once',r.run({in:0}).out,0);
r=rig('TimeDelay',{presetPar:10,operation:2});r.run({in:1});check('Off delay waits',r.for(9,{in:0}).out,1);check('Off delay passes',r.for(2).out,0);
r=rig('RateLimit',{upPar:1,downPar:2});r.run({in:0});check('Rate Limit up',r.for(5,{in:10}).out,5,0.6);check('Rate Limit reaches In',r.for(10).out,10);check('Rate Limit down',r.for(2,{in:0}).out,6,1.1);
r=rig('MultifunctionTimer',{time1Par:10,time2Par:20});let on=0;for(let k=0;k<120;k++)on+=r.run({in:1}).out;check('Clock generator on 10 of 30 s',on/2,20);
r=rig('RunTimeAccumulate');o=r.for(123*60,{input:1,enable:1},1);check('Run Time minutes',o.min,123);check('Run Time seconds',o.sec,7380);check('Run Time hours',o.hours,2.05);
// Date and time
o=one('EnumSchedule');check('Schedule without times',o.current,1);check('Schedule without times, no next change',o.toNext,null);r=rig('EnumSchedule',{wdOn:700,wdOff:1800});o=r.run({},0);check('Schedule Monday 7:00',o.current,0);check('Schedule time to next',o.toNext,660);r.c.clock+=11*3600e3;o=r.run({},0);check('Schedule Monday 18:00',o.current,1);check('Schedule next is occupied',o.next,0);check('Schedule to Tuesday 7:00',o.toNext,780);r.c.clock+=4*864e5;check('Schedule Friday night to Monday',r.run({},0).toNext,780+2*1440);
o=rig('CurrentDateTime').run({},0);check('Date',o.out1,20260105);check('Time',o.out2,70000);check('Minutes since midnight',o.out3,420);
check('Date operation of a new block',one('DateAndTimeOperation',{format1:8},{date1:20260101,date2:20260105}).out1,0);o=one('DateAndTimeOperation',{operation:2,format1:8,format2:4,format3:2},{date1:20260101,time1:70000,date2:20260105,time2:83000});check('Days between',o.out1,4);check('Hours between',o.out2,97);check('Minutes between',o.out3,5850);
// Util
r=rig('PrevValue');r.run({in:6});o=r.run({in:7});check('Prev Value previous',o.previous,6);check('Prev Value deviation',o.deviation,1);check('Prev Value settles',r.run({}).previous,7);
o=one('EvaluateBacnetStatusFlags',{},{in:10});check('Status Flags fault',o.fault,1);check('Status Flags out of service',o.oos,1);check('Status Flags alarm',o.alarm,0);
r=rig('SavePermanent');r.run({in:22});r.run({in:22.05});r.c.restart();check('Save Permanent after a restart',r.run({in:0}).out,22);check('Save Permanent second cycle',r.run({in:0}).out,0);
r=rig('SystemA',{operation:3});check('System A no power up',r.run({}).out,0);r.c.restart();check('System A power up',r.run({}).out,1);check('System A one cycle',r.run({}).out,0);
// Outputs
r=rig('Pwm',{periodPar:100});on=0;for(let k=0;k<200;k++)on+=r.run({in:30}).pwm;check('Pwm 30 %',on/2,30);r=rig('Pwm',{periodPar:20,zeroPar:50});on=0;for(let k=0;k<40;k++)on+=r.run({in:50}).pwm;check('Pwm zero 50 %',on/2,15);r=rig('Pwm',{periodPar:20,zeroPar:25});on=0;for(let k=0;k<40;k++)on+=r.run({in:20}).pwm;check('Pwm zero 25 %',on/2,8);
r=rig('Stg123Outp',{operation:3,mode:1});o=r.run({in:76});check('Stg123 stage 3',o.stage,3);check('Stg123 two outputs',''+o.out1+o.out2+o.out3,'110');check('Stg123 position',o.pos,100);
r=rig('Stg123Outp',{operation:4,off1Par:0,on1Par:10,off2Par:10,on2Par:50,off3Par:50,on3Par:75});for(const [x,n]of [[5,0],[11,1],[49,1],[51,2],[76,3],[51,3],[50,2],[11,2],[10,1],[0,0]])check('Stg123 at '+x,r.run({in:x}).stage,n);
r=rig('Floating',{powerUp:0,auto:0,rtClosePar:100,rtOpenPar:100});o=r.for(124,{in:50});check('Floating synch hides the position',o.pos,null);check('Floating synch cause',o.cause,1);r.for(2);check('Floating halfway',r.for(60).pos,50,0.6);check('Floating stopped',r.o.status,1);check('Floating small change ignored',r.for(5,{in:50.5}).pos,50,0.6);r.for(80,{in:0});check('Floating closed',r.o.pos,0);check('Floating still drives at the end',r.o.status,3);check('Floating synch cause at the end',r.o.cause,4);r.for(60);check('Floating overruns closed',r.o.status,1);
// Data
r=rig('Alarm',{highPar:100,lowPar:50,presetPar:5,postPar:10});check('Alarm waits',r.for(4,{value:40}).status,0);check('Alarm on',r.for(2).status,1);check('Alarm held for Post Time',r.for(5,{value:70}).status,1);check('Alarm clears',r.for(10).status,0);
r=rig('Counter');r.run({input:0,presetValue:5,preset:1,countValue:1});r.run({preset:0});check('Counter up',r.run({input:1}).count,6);r=rig('Counter');r.run({input:0,preset:1,presetValue:4,countValue:-2,stop:1});r.run({preset:0});for(const want of [2,0,0]){r.run({input:0});check('Counter down to zero',r.run({input:1}).count,want);}
// Zone arbitration
const sps={occ:23,stby:25,unocc:27,resetInput:5,reset0:0,reset100:100};check('Setpoint reset 50',one('GeneralSetpointCalculator',{},{...sps,state:0,resetAmount:50}).eff,25.5);check('Setpoint reset -25 bypass',one('GeneralSetpointCalculator',{},{...sps,state:2,resetAmount:-25}).eff,21.75);check('Setpoint unoccupied',one('GeneralSetpointCalculator',{},{...sps,state:1,resetAmount:50}).eff,27);
for(const [name,i,eff,ov]of [['schedule',{schedule:0},0,null],['wall standby',{schedule:0,wall:3},3,3],['network wins',{schedule:1,network:3,wall:0},3,3],['cancelled',{schedule:1,network:255,wall:255},1,null]]){o=one('OccupancyArbitrator',{},i);check('Occupancy '+name,o.eff,eff);check('Occupancy override '+name,o.override,ov);}
r=rig('OccupancyArbitrator',{wins:1});r.run({schedule:1,network:3,wall:255});check('Last in wins',r.run({wall:0}).override,0);
const tm=(p,i)=>one('SetTemperatureMode',p,i);o=tm({type:1},{sys:0,cmd:0,supply:68,space:70,heat:68,cool:75});check('Vav cool mode',o.mode,0);check('Vav cooling setpoint',o.sp,75);o=tm({type:1},{sys:1,cmd:0,supply:80,space:60,heat:68,cool:75});check('Vav hot supply',o.mode,2);check('Vav heating setpoint',o.sp,68);check('Vav reheat',tm({type:1},{supply:60,space:66,heat:68,cool:75}).mode,1);check('Command off',tm({},{cmd:3}).mode,255);check('Cvahu switch cool',tm({},{sys:1,space:70}).mode,0);check('Cvahu no sensor heats',tm({},{sys:0}).mode,2);
const six={occCool:23,stbyCool:25,unoccCool:27,occHeat:21,stbyHeat:19,unoccHeat:17};o=one('TemperatureSetpointCalculator',{},{...six,state:0,sp:0});check('Setpoints cool',o.cool,23);check('Setpoints heat',o.heat,21);o=one('TemperatureSetpointCalculator',{},{...six,state:0,sp:5});check('Setpoint offset cool',o.cool,28);check('Setpoint offset heat',o.heat,26);o=one('TemperatureSetpointCalculator',{},{...six,state:0,sp:12});check('Setpoint absolute cool',o.cool,13);check('Setpoint absolute heat',o.heat,11);o=one('TemperatureSetpointCalculator',{},{...six,state:1,next:0,tuncos:60,heatRate:2,coolRate:2});check('Recovery heat',o.heat,19.33);check('Recovery cool',o.cool,24.67);const ramp={occHeat:70,occCool:75,unoccHeat:60,unoccCool:85,state:1,next:0};o=one('TemperatureSetpointCalculator',{heatRatePar:4,coolRatePar:4},{...ramp,tuncos:60});check('Recovery an hour before, heat',o.heat,66.67);check('Recovery an hour before, cool',o.cool,78.33);o=one('TemperatureSetpointCalculator',{heatRatePar:4,coolRatePar:4},{...ramp,tuncos:10});check('Recovery is ready 10 minutes before',o.heat,70);check('Recovery with rate 0',one('TemperatureSetpointCalculator',{},{...ramp,tuncos:10}).heat,60);
// ---- Edition of April 2022 of the guide: numbers from its text and its pictures of running blocks ----
o=rig('RunTimeAccumulate').run({preset:1,presetValue:123});check('Run time preset min',o.min,123);check('Run time preset sec',o.sec,7380);check('Run time preset hours',o.hours,2.05);check('Run time preset days',o.days,0.09);
r=rig('RunTimeAccumulate');r.cell.s.total=32157;o=r.run({input:1});check('Run time whole minutes',o.min,535);check('Run time seconds',o.sec,32157.5);check('Run time hours',o.hours,8.92);check('Run time days',o.days,0.37);
r=rig('OneShot',{durationPar:5});r.run({in:0});o=r.run({in:1});check('One Shot starts',o.out,1);r.for(3);r.run({in:0});o=r.run({in:1});check('One Shot ignores an edge while it runs',o.running,4);o=r.for(5);check('One Shot ends',o.out,0);check('One Shot running time ends with Out, because In fell during the pulse',o.running,0);check('One Shot running time clears',r.run({in:0}).running,0);
r=rig('Pid',{bandPar:10,tiPar:100,deadbandPar:1});r.for(10,{cv:78,sp:75});const held=r.o.out;check('Pid holds inside the deadband',r.for(20,{cv:75.5}).out,held);r=rig('Pid',{bandPar:10,tiPar:100});r.for(10,{cv:78,sp:75});const sum=r.cell.s.i;check('Pid integral',sum,3,0.01);r.cell.block.params.tiPar=0;check('Pid integral time 0 keeps the integral',r.run({cv:76}).out,10+sum,0.01);
r=rig('PidA',{bandPar:10,tiPar:100});r.run({cv:65,sp:71,manual:20});check('PidA goes to the proportional part after manual',r.run({manual:null}).out,60,0.5);check('PidA Off leaves the Bias',one('PidA',{operationPar:1,bias:15},{cv:65,sp:71}).out,15);check('PidA without a sensor',one('PidA',{bias:15},{sp:71}).out,0);
check('PidA band of a new block',one('PidA',{tiPar:0},{cv:70.25,sp:71}).out,50);
r=rig('SavePermanent',{delta:null});r.run({in:5});check('Save Permanent with nan saves nothing',r.run({in:9}).saved,null);r=rig('SavePermanent',{delta:0});r.run({in:5});r.run({in:5.01});check('Save Permanent with 0 saves every change',r.run({}).saved,5.01);
r=rig('Alarm',{highPar:80,presetPar:5,postPar:10});r.for(5,{value:85});check('Alarm waits for Preset Time',r.o.status,0);check('Alarm turns true',r.run({}).status,1);check('Alarm stays for Post Time',r.for(9,{value:70}).status,1);check('Alarm clears',r.for(1.5).status,0);
r=rig('Counter');for(const v of [0,1,0,1,0,1])r.run({input:v});check('Counter with the defaults',r.o.count,3);
check('Numeric Switch picture with Offset 1',one('NumericSwitch',{offset:1},{switch:5}).out6,1);check('Numeric Select with Offset 6',one('NumericSelect',{offset:6,in2Par:44},{select:8}).out,44);
check('Encode pair that is not used',one('Encode',{},{enum:0}).fire,1);check('Bit And with the default mask',one('BitAnd',{},{in:6}).out,0);check('Compare with the default In B',one('GreaterThanEqual',{},{inA:1}).out,1);
// BACnet objects: event states, feedback, limits, polarity
r=rig('BacnetBooleanOutput',{delay:2});o=r.run({in15:1});check('Output without feedback waits for Time Delay',o.state,0);o=r.for(2);check('Output without feedback is OffNormal',o.state,2);check('Output status flag in alarm',o.flags,1);o=r.run({feedback:1});check('Output back to Normal waits too',o.state,2);o=r.for(2);check('Output with feedback is Normal',o.state,0);check('Output text',SimEngine.show(SimEngine.slotOf(r.cell.def,'pv'),1,{}),'active');
r=rig('BacnetBooleanOutput',{polarity:1});o=r.run({in15:1,feedback:1});check('Reverse polarity, Present Value',o.pv,1);check('Reverse polarity, Out',o.out,0);
r=rig('BacnetNumericInput',{high:80,highOn:1,deadband:2});check('High limit',r.run({in:81}).state,3);check('High limit holds in the deadband',r.run({in:79}).state,3);o=r.run({in:78});check('High limit clears',o.state,0);check('Flags clear',o.flags,0);check('Low limit switched off',r.run({in:-500}).state,0);
check('Open sensor is a fault',one('BacnetNumericInput',{reliable:1},{in:Infinity}).state,1);check('Open sensor without Enable Reliability',one('BacnetNumericInput',{},{in:Infinity}).state,0);
r=rig('BacnetBooleanInput');check('Alarm Value active',r.run({in:1}).state,2);check('Alarm Value inactive',r.run({in:0}).state,0);check('Change of state count',r.o.changes,1);
r=rig('BacnetNumericValue',{defaultValue:55});r.run({in:70});check('Value follows In',r.o.out,70);check('Value without In goes to Default Value',r.run({in:null}).out,55);
r=rig('RefIn',{initial:12});check('Ref In starts at Initial Value',r.run({}).out,12);r.cell.live.remote=48;check('Ref In reads',r.run({}).out,48);r.cell.live.remote=null;o=r.run({});check('Ref In keeps the last value',o.out,48);check('Ref In reports the fault',o.flags,2);
r=rig('BacnetNumericValue',{defaultValue:55,failOnPar:1,failTimePar:10,failPickPar:2,failToPar:60});r.cell.live.pv=70;r.cell.live.writes=1;check('Fail Detect waits',r.for(10).out,70);check('Fail Detect fixed value',r.run().out,60);r.cell.live.writes=2;check('A write ends the failure',r.run().out,70);r=rig('BacnetNumericValue',{failOnPar:1,failTimePar:10});r.cell.live.pv=70;check('Fail Detect invalid value',r.for(12).out,null);r=rig('BacnetNumericValue',{failOnPar:1,failTimePar:10,failPickPar:1});r.cell.live.pv=70;check('Fail Detect last good value',r.for(12).out,70);
// Terminals
const wired=(type,params,ohms)=>{const x=rig(type,{pin:1,...params},'io');x.signal=ohms;x.wrote={};x.c.faults=new Map();x.c.plant={read:()=>x.signal,write:(pin,v)=>{x.wrote[pin]=v;}};return x;};
r=wired('BiTerminal',{characteristic:2},{ohms:Infinity});check('Pulse counter before the first pulse',r.run().out,null);for(let n=0;n<3;n++){r.signal={ohms:0};r.run();r.signal={ohms:Infinity};r.run();}check('Pulse counter',r.o.out,3);r.run({reset:0});check('Pulse counter reset',r.run({reset:1}).out,0);
check('Bi terminal direct',wired('BiTerminal',{characteristic:1},{ohms:0}).run().out,1);check('Bi terminal reverse',wired('BiTerminal',{characteristic:0},{ohms:0}).run().out,0);check('Bi terminal unused',wired('BiTerminal',{},{ohms:0}).run().out,0);
for(const [k,signal,want]of [[8,{amps:12},50],[9,{amps:5},25],[8,{amps:4},0],[2,{ohms:1.5},1500],[1,{volts:5},50],[3,{volts:6},50],[36,{ohms:1000},32],[34,{ohms:138.5},212],[33,{ohms:20000},77],[41,{ohms:10000},77]])check('Analog input '+k,wired('UioTerminal',{typePar:2,charPar:k},signal).run().out,want,0.1);
for(const [k,x,want]of [[1,50,5],[3,0,2],[4,0,10],[8,50,12],[7,25,5],[12,100,4],[9,100,11]]){r=wired('UioTerminal',{typePar:3,charPar:k});r.run({in:x});check('Analog output '+k,Object.values(r.wrote)[0],want);}
r=wired('UioTerminal',{typePar:2,charPar:33},{ohms:Infinity});check('Open sensor',r.run().out,Infinity);check('Open sensor cause',r.o.cause,3);r.signal={ohms:0};check('Shorted sensor',r.run().out,-Infinity);check('Shorted sensor cause',r.o.cause,4);
// Floating: power up, synchronizing at the ends, exercising
r=rig('Floating',{powerUp:1,powerDelay:30,auto:0});check('Floating waits after power up',r.for(29,{in:50}).status,1);r.for(3);check('Floating then closes',r.o.status,3);
r=rig('Floating',{powerUp:3,auto:0,rtOpenPar:10});r.for(5,{in:50});check('Floating opens first',r.o.status,2);
const fresh=rig('Floating',{rtClosePar:10,rtOpenPar:10});fresh.run({in:50});check('Floating of a new block moves at once',fresh.o.status>1,true);
r=rig('Floating',{powerUp:0,auto:0,synchPower:0,rtClosePar:10,rtOpenPar:10,synch:4,repeat:60,repeats:1});r.for(40,{in:100});check('Floating open',r.o.pos,100);check('Floating stops after the overrun',r.o.status,1);r.for(35);check('Floating repeats the synchronizing',r.o.status,2);r.for(100);check('Floating repeats once',r.o.status,1);r.run({exercise:0});r.for(8,{exercise:1});check('Floating exercises',r.o.cause&256,256);r.for(60);check('Floating comes back',r.o.pos,100,1);
r=rig('Floating',{operationPar:1});o=r.for(5,{in:50});check('Floating Off position',o.pos,null);check('Floating Off cause',o.cause,512);check('Floating Off stands still',o.status,1);
// Stg123 Outp and the event program
r=rig('Stg123Outp',{minOffPar:20,on1Par:10,off1Par:5});const low=IRM.blocks.Stg123Outp.slots.map(s=>s.id);check('Stg123 Outp keeps its timer input',low.includes('timer'),true);
// Numbers as the controller keeps them
check('32-bit numbers',one('Add',{},{inA:0.1,inB:0.2}).out===Math.fround(0.1+0.2),true);check('A number that is too large',one('Multiply',{},{inA:1e30,inB:1e30}).out,null);check('Whole numbers stay exact',one('Add',{},{inA:20270101,inB:0}).out,20270101);
for(const [v,text]of [[0.125,'0.12'],[0.375,'0.38'],[2.5,'2.50'],[-0.125,'-0.12'],[1.005,'1.00'],[72.25,'72.25']])check('Two decimals of '+v,SimEngine.number(v)===text,true);
// Programs from before this edition run as they did
const old={tool:IRM.id,v:1,seq:20,blocks:[['PidA',{}],['EnumSchedule',{wdOn:800}],['Floating',{}],['GreaterThanEqual',{inBPar:3}],['Encode',{in1Par:4,to1Par:9}],['DateAndTimeOperation',{}]].map(([type,params],n)=>({id:'b'+(n+1),type,name:type,sheet:'periodic',x:0,y:n*200,params})),links:[]};
let now=SimEngine.sanitize(IRM,old);const of=type=>now.blocks.find(b=>b.type===type);
check('Old PidA keeps its band',of('PidA').params.bandPar,2.7);check('Old PidA keeps its rows',of('PidA').vis.ti,1);check('Old schedule keeps 18:00',of('EnumSchedule').params.wdOff,1800);check('Old schedule keeps what was set',of('EnumSchedule').params.wdOn,800);check('Old Floating powers up as before',of('Floating').params.powerUp,0);check('Old compare keeps In B',of('GreaterThanEqual').vis.inB,1);check('Old Encode pair without a number',of('Encode').params.in2Par,null);check('Old Encode pair',of('Encode').params.in1Par,4);check('Old date operation',of('DateAndTimeOperation').params.operation,2);check('Saved in the new form',now.rules,2);
now=SimEngine.sanitize(IRM,{...old,rules:2});check('New programs keep the new defaults',Object.hasOwn(of('PidA').params,'bandPar'),false);now=SimEngine.sanitize(IRM,JSON.parse(JSON.stringify(SimEngine.sanitize(IRM,old))));check('Saving twice changes nothing',of('PidA').params.bandPar,2.7);
// A controller runs eight Floating blocks
const many={tool:IRM.id,v:1,rules:2,seq:0,blocks:[],links:[]};for(let n=0;n<8;n++)SimEngine.addBlock(IRM,many,'Floating','periodic',0,n*200);check('Ninth Floating block',/at most 8/.test(SimEngine.placement(IRM,many,'Floating','periodic')),true);

// Points that two more readers found in the guide, April 2022
const slotOf=(t,id)=>IRM.blocks[t].slots.find(s=>s.id===id);
check('Compare starts with In B 0',one('Compare',{},{inA:0}).out,1);check('Compare, In A null',one('Compare',{},{}).out,0);check('Compare, greater than 0',one('Compare',{operation:2},{inA:5}).out,1);
const before={tool:IRM.id,v:1,seq:0,blocks:[],links:[]};SimEngine.addBlock(IRM,before,'Compare','periodic',0,0);before.blocks.find(b=>b.type==='Compare').params={};check('Older Compare keeps its empty In B',SimEngine.sanitize(IRM,JSON.parse(JSON.stringify(before))).blocks.find(b=>b.type==='Compare').params.inBPar,null);
check('BinaryToNumeric shows Out and In',IRM.blocks.BinaryToNumeric.slots.filter(s=>s.k!=='par'&&!s.hidden&&s.on!==false).length,2);
// PidA triggered every 30 s adds as much as PidA calculated in every cycle
r=rig('PidA',{bandPar:10,tiPar:100});for(let n=0;n<10;n++){r.for(29.5,{cv:0,sp:1,calculate:0});o=r.run({calculate:1});}check('PidA, integral by trigger',o.out,40,0.3);
r=rig('PidA',{bandPar:10,tiPar:100,deadbandPar:1,dbDelayPar:10});o=r.for(300,{cv:0,sp:0.5});check('PidA, integral by Deadband Delay',o.out,20,0.8);
r=rig('PidA',{bandPar:10,tiPar:100,deadbandPar:1});r.for(600,{cv:0,sp:0.5});o=r.run({sp:2});check('PidA, no jump after the deadband',o.out,20.1,0.11);
// Pwm: after In 0 a whole period has to pass
r=rig('Pwm',{periodPar:100});r.for(40,{in:50});o=r.run({in:0});check('Pwm, In 0 opens at once',o.pwm,0);r.for(0.5);o=r.for(97,{in:50});check('Pwm, waits one whole period',o.pwm,0);o=r.for(3);check('Pwm, then starts again',o.pwm,1);
r=rig('Pwm',{periodPar:100});r.for(5,{in:0});o=r.run({in:50});check('Pwm, starts at once after a long 0',o.pwm,1);r=rig('Pwm',{periodPar:100});r.for(50,{in:20});o=r.run({in:80});check('Pwm, other values count at once',o.pwm,1);
// Floating: nothing opens the valve while Interlock is false
for(const params of [{powerUp:3},{powerUp:2,auto:3,autoHours:1}]){r=rig('Floating',params);let opened=0;for(let n=0;n<1200;n++){o=r.for(5,{in:80,interlock:0});if(o.status===2)opened++;}check('Floating, Interlock false never opens',opened,0);check('Floating, Interlock false is closed',o.pos,0);}
// UIO as an analog output repeats In, and the binary feedback is compared with Out
r=rig('BacnetBooleanOutput',{polarity:1,delay:0});r.run({in15:1,feedback:1});o=r.for(1);check('Feedback is compared with Out',o.state,2);
r=rig('BacnetNumericInput',{highOn:1,lowOn:1,high:80,low:60,deadband:5,delay:0});r.for(1,{in:81});o=r.for(1,{in:62});check('Deadband counts at both limits',o.state,3);o=r.for(1,{in:70});check('Inside both limits is Normal',o.state,0);
// OneShot, Time Ramp: Running Time as drawn
r=rig('OneShot',{durationPar:2});r.run({in:0});r.for(1,{in:1});r.for(0.5,{in:0});o=r.for(3,{in:1});check('OneShot, In fell during the pulse',o.running,0);r=rig('OneShot',{durationPar:2});r.run({in:0});o=r.for(5,{in:1});check('OneShot, In stayed true',o.running,2);
r=rig('TimeRamp',{durationPar:120,deltaPar:10});r.run({enable:0,in:22});r.run({enable:1});o=r.for(6);check('Time Ramp at 6 s, time',o.running,6);check('Time Ramp at 6 s, Out',o.out,31.54,0.005);
check('Time rows have their unit',['TimeDelay.preset','TimeRamp.duration','Alarm.preset','Alarm.post','OneShot.duration'].every(k=>{const [t,id]=k.split('.');return slotOf(t,id).unit==='s';}),true);
check('Names of the choices',[slotOf('MathOperation','operation').opts[0][1],slotOf('CurrentDateTime','format1').opts[12][1],slotOf('DateAndTimeOperation','format1').opts[0][1],slotOf('ValidSelectMultiPrio','inA2Par').label].join(),'ident,Year Month Day,Always 0,A2 Par');

// Every block survives empty inputs, sensor faults and nothing linked.
for(const type of Object.keys(IRM.blocks)){const def=IRM.blocks[type];if(!def.exec)continue;for(const v of [null,0,1,-1,1e6,Infinity,-Infinity]){const x=rig(type),i={};for(const s of def.slots)if(s.k==='in')i[s.id]=v;try{for(let k=0;k<4;k++)x.run(i);for(const s of def.slots)if(s.k==='out'){const y=x.o[s.id];if(y!==null&&typeof y!=='number'||Number.isNaN(y))failed.push(`${type}.${s.id} gave ${y} for ${v}`);}passed++;}catch(e){failed.push(`${type} with ${v}: ${e.message}`);}}}
console.log(`${passed} checks passed`);if(failed.length){console.log(failed.length+' failed:\n'+failed.join('\n'));process.exitCode=1;}

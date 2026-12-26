// Checks the controller models, the Onboard IO presets, the BACnet points and the preset programs of the palette.
// Run: node the-controls-exchange/tools/codex/simulators/test-programs.mjs
import fs from 'node:fs';
const here=new URL('.',import.meta.url);
const source=['engine.js','irm-models.js','irm-blocks.js','irm-blocks-more.js','irm-bench.js','irm-station.js','irm-programs.js','irm-help.js','irm-menus.js'].map(f=>fs.readFileSync(new URL(f,here),'utf8')).join('\n');
const {SimEngine,IRM,IrmModels,IrmBench,IrmStation,IrmPrograms,IrmHelp,IrmMenus}=new Function(source+';return {SimEngine,IRM,IrmModels,IrmBench,IrmStation,IrmPrograms,IrmHelp,IrmMenus}')();
let bad=0,good=0;const say=(ok,text)=>{if(ok)good++;else{console.log('FAIL '+text);bad++;}},flat=v=>JSON.stringify(v,(k,x)=>typeof x==='number'?Math.round(x*1e6)/1e6:x),same=(a,b,text)=>say(flat(a)===flat(b),`${text}: got ${JSON.stringify(a)}, expected ${JSON.stringify(b)}`);
const start=(program,hand={})=>{const b=new IrmBench.Bench(IRM.curves),c=new SimEngine.Controller(IRM,b);b.load(hand);c.load(program);const s=new IrmStation.Station(c);return {b,c,s,out:(n,o='out')=>c.output(c.program.blocks.find(x=>x.name===n).id,o),run:(cycles,list=[])=>{for(let k=0;k<cycles;k++){c.step();s.tick(list);}}};};

// Programs save and open unchanged, with nothing wrong in them
// A preset program the way it is used: On board IO filled and set up, the folder under Periodic program, its slots linked to the terminals.
const AI20={typePar:2,charPar:33},KNOB={typePar:2,charPar:38},DI={typePar:0,charPar:1},AO10={typePar:3,charPar:1};
function wired(id,{model='VA75I24NM',ins={},outs={},hand={}}={}){
 const p=IrmPrograms.empty(model),io=Object.fromEntries(IrmModels.fill(IRM,p,model).map(b=>[b.name,b])),f=IrmPrograms.drop(p,id,'periodic',45,45),slot=(label,k)=>{const e=f.expose.find(([b,s,l])=>l===label&&SimEngine.slotOf(IRM.blocks[SimEngine.blockOf(p,b).type],s).k===k);if(!e)throw Error(id+' has no slot '+label);return e.slice(0,2);};
 for(const [label,[pin,params,out='out']]of Object.entries(ins)){Object.assign(io[pin].params,params);SimEngine.addLink(IRM,p,[io[pin].id,out],slot(label,'in'));}for(const [label,[pin,params]]of Object.entries(outs)){Object.assign(io[pin].params,params);SimEngine.addLink(IRM,p,slot(label,'out'),[io[pin].id,'in']);}
 p.title=IrmPrograms.presets.find(q=>q.id===id).label;return {program:p,folder:f,hand,id};
}
const temp=value=>({kind:'temp',value}),contact=value=>({kind:'contact',value}),RL='RL1644MS24NM',setups={
 cooling:{ins:{RoomSensor:['UIO_1',AI20]},outs:{DamperCmd:['UIO_5',AO10]},hand:{'UIO-1':temp(75)}},
 vav:{ins:{RoomSensor:['UIO_1',AI20],SetpointKnob:['UIO_2',KNOB],DischargeSensor:['UIO_3',AI20],OccContact:['UIO_4',DI],FlowSensor:['Flow Sensor',{},'flow']},outs:{DamperCmd:['UIO_5',AO10],ReheatValveCmd:['UIO_6',AO10]},hand:{'UIO-1':temp(75),'UIO-3':temp(58),'UIO-4':contact(1),FLOW:{kind:'flow',value:300}}},
 fan:{model:RL,ins:{FanStatus:['UIO_1',DI]},outs:{FanCmd:['RO_1',{}]}},
 pumps:{model:RL,ins:{Pump1Status:['UIO_1',DI],Pump2Status:['UIO_2',DI]},outs:{Pump1Cmd:['RO_1',{}],Pump2Cmd:['RO_2',{}]}},
 hotwater:{model:RL,ins:{OutdoorSensor:['UIO_1',AI20],SupplySensor:['UIO_2',AI20]},outs:{ValveCmd:['UIO_5',AO10],PumpCmd:['RO_1',{}]},hand:{'UIO-1':temp(25),'UIO-2':temp(140)}},
 economizer:{model:RL,ins:{OutdoorSensor:['UIO_1',AI20],ReturnSensor:['UIO_2',AI20],MixedSensor:['UIO_3',AI20],FanStatus:['UIO_4',DI]},outs:{OutdoorDamperCmd:['UIO_5',AO10]},hand:{'UIO-1':temp(50),'UIO-2':temp(74),'UIO-3':temp(65),'UIO-4':contact(1)}}};
for(const p of [IrmPrograms.empty(),IrmPrograms.empty('RL6N'),...IrmPrograms.presets.map(q=>wired(q.id,setups[q.id]).program)]){
 const again=SimEngine.sanitize(IRM,JSON.parse(JSON.stringify(p))),d=SimEngine.differences(again,p);say(d.changed.size===0&&d.removed===0&&again.links.length===p.links.length&&again.model===p.model,p.title+' saves and opens unchanged');same([...IRM.faults(p).values()],[],p.title+' has no faults');
}
same(IrmPrograms.empty().blocks.length,0,'a new program starts empty');
for(const q of IrmPrograms.presets){
 const p=IrmPrograms.empty(),f=IrmPrograms.drop(p,q.id,'periodic',0,0),all=SimEngine.inside(p,f.id);same([p.blocks.filter(b=>b.sheet==='periodic').length,all.length,f.expose.length],[1,p.blocks.length,q.slots],q.label+' is one folder with '+q.slots+' composite slots');
 for(const sheet of new Set(p.blocks.map(b=>b.sheet))){const boxes=p.blocks.filter(b=>b.sheet===sheet).map(b=>({n:b.name,x:b.x,y:b.y,r:b.x+180,b:b.y+45+SimEngine.rows(IRM,p,b).length*15}));say(!boxes.some((a,i)=>boxes.some((b,k)=>k>i&&a.x<b.r&&b.x<a.r&&a.y<b.b&&b.y<a.b)),q.label+' has no blocks on top of each other: '+boxes.map(b=>b.n));}
 const again=IrmPrograms.drop(p,q.id,'event',0,0),deep=SimEngine.addBlock(IRM,p,'IrmFolder','periodic',0,0,'Deep');IrmPrograms.drop(p,q.id,deep.id,0,0);say(p.links.every(l=>[l.from[0],l.to[0]].every(id=>SimEngine.blockOf(p,id)))&&again.name===f.name,q.label+' can be used more than once, also in Event program and in a folder');
}

// Controller models: terminals from the data sheets
const pins=id=>{const {UIO=0,UI=0,AO=0,RO=0,SSR=0,TO=0,DO=0}=IrmModels.of(id).pins;return [UIO,UI,AO,RO,SSR,TO,DO];};
for(const [id,want]of Object.entries({RL4N:[0,10,6,4,0,4,0],RS4N:[0,4,4,4,0,2,0],VA423B24N:[0,4,2,0,0,0,3],VA75I24NM:[7,0,0,0,5,0,0],VA00IB24NM:[0,0,0,0,0,0,0],RS0844MS24NM:[8,0,0,4,4,0,0],RL1644MS24NM:[16,0,0,4,4,0,0],RL1684MS24NM:[16,0,0,4,8,0,0]}))same(pins(id),want,id+' terminals');
for(const m of IrmModels.list){
 const q=IrmModels.presetFor(m.id);if(m.id==='Unknown'){say(!q,'Unknown has no preset');continue;}say(!!q,m.id+' has an Onboard IO preset');
 const p=IrmPrograms.empty(m.id),made=IrmModels.fill(IRM,p,m.id),n=Object.entries(m.pins).filter(([k])=>k!=='AC').reduce((s,[,v])=>s+v,0)+1+(m.flow?1:0)+(m.pins.AC?1:0);
 say(made.length===n&&IRM.faults(p).size===0,`${m.id} preset fits its controller (${made.length} of ${n})`);say(IrmModels.fill(IRM,p,m.id,'missing').length===0,m.id+' has nothing missing after its preset');
}
// Another controller: pins stay where they can, and move where they must
{const p=IrmPrograms.empty('RL1644MS24NM');IrmModels.fill(IRM,p,p.model);p.model='RL1684MS24NM';same(IrmModels.migrate(p),{moved:[],lost:[]},'a bigger controller of the same family keeps every pin');p.model='VA75I24NM';const r=IrmModels.migrate(p);same(r.moved,['RO_1 to SSR-5'],'a relay moves to a free solid state output');same([r.lost.length,[...new Set(IRM.faults(p).values())]],[12,['Pin is not assigned']],'what has no place is left without a pin');}
// Saves from before the real model names
{const p=SimEngine.sanitize(IRM,{tool:IRM.id,v:1,title:'Old',model:'uio',blocks:[{id:'b1',type:'BoTerminal',name:'Fan',sheet:'io',x:0,y:0,params:{pin:1}},{id:'b2',type:'UioTerminal',name:'Room',sheet:'io',x:0,y:150,params:{pin:1,typePar:2,charPar:33}}],links:[]});same([p.model,IRM.faults(p).size,p.blocks.length],['VA75I24NM',0,2],'an older save opens on a real model');}

// Execution order: a block that runs before the block that feeds it is one cycle behind
{const p=IrmPrograms.empty(),a=SimEngine.addBlock(IRM,p,'BacnetNumericValue','periodic',0,0,'A',{defaultValue:5}),b=SimEngine.addBlock(IRM,p,'Add','periodic',300,0,'B',{inHPar:1});SimEngine.addLink(IRM,p,[a.id,'out'],[b.id,'inA']);
 let t=start(p);t.run(1);same(t.out('B'),6,'in order, the sum is right in the same cycle');SimEngine.reorder(p,b.id,1);t=start(p);t.run(1);same(t.out('B'),1,'out of order, the first cycle misses the value');t.run(1);same(t.out('B'),6,'and has it one cycle later');}

// The same for a folder: its blocks run where the folder is in the order, in the order inside the folder
{const p=IrmPrograms.empty(),a=SimEngine.addBlock(IRM,p,'BacnetNumericValue','periodic',0,0,'A',{defaultValue:5}),f=SimEngine.addBlock(IRM,p,'IrmFolder','periodic',300,0,'F'),b=SimEngine.addBlock(IRM,p,'Add',f.id,0,0,'B',{inHPar:1}),c=SimEngine.addBlock(IRM,p,'Add',f.id,300,0,'C',{inHPar:1}),d=SimEngine.addBlock(IRM,p,'Add','periodic',600,0,'D',{inHPar:1});
 for(const [x,y]of [[a,b],[b,c],[c,d]])SimEngine.addLink(IRM,p,[x.id,'out'],[y.id,'inA']);
 const cycles=()=>{const t=start(p);let n=0;do{t.run(1);n++;}while(t.out('D')!==8&&n<9);return n;};
 same(cycles(),1,'through a folder in one cycle');SimEngine.reorder(p,c.id,1);same(cycles(),2,'a wrong order inside the folder costs a cycle');SimEngine.reorder(p,b.id,1);same(cycles(),1,'and is right again');SimEngine.reorder(p,f.id,1);same(cycles(),2,'a folder that runs before its source costs a cycle');SimEngine.reorder(p,d.id,1);same(cycles(),3,'and one more for the block after it');}

// Points: only what the controller runs, and writes that reach the logic
{const p=IrmPrograms.empty('VA75I24NM'),io=Object.fromEntries(IrmModels.fill(IRM,p,p.model).map(b=>[b.name,b])),add=(type,name,params)=>SimEngine.addBlock(IRM,p,type,'periodic',0,0,name,params),room=add('BacnetNumericInput','Room'),sp=add('BacnetNumericValue','Setpoint',{defaultValue:72}),en=add('BacnetBooleanValue','Enable'),cmd=add('BacnetNumericOutput','Damper'),diff=add('Subtract','Diff');
 Object.assign(io.UIO_1.params,{typePar:2,charPar:33});SimEngine.addLink(IRM,p,[io.UIO_1.id,'out'],[room.id,'in']);SimEngine.addLink(IRM,p,[room.id,'out'],[diff.id,'inA']);SimEngine.addLink(IRM,p,[sp.id,'out'],[diff.id,'inB']);SimEngine.addLink(IRM,p,[diff.id,'out'],[cmd.id,'in15']);
 const t=start(IrmPrograms.empty('VA75I24NM'),{'UIO-1':{kind:'temp',value:80}});same(IrmStation.discover(t.c),[],'Discover finds nothing before the program is taught');t.c.load(p);t.run(2);
 same(IrmStation.discover(t.c).map(o=>o.object+' '+o.name),['analogInput:1 Room','analogOutput:1 Damper','analogValue:1 Setpoint','binaryValue:1 Enable'],'Discover lists the BACnet objects of the taught program');
 const point=(object,t_,w,prop='presentValue')=>IrmStation.addPoint(p,{name:object,object,prop,t:t_,w}),pr=point('analogInput:1','n',0),ps=point('analogValue:1','n',1),pd=point('analogOutput:1','n',1),pe=point('binaryValue:1','b',1),po=point('analogInput:1','b',1,'outOfService'),all=IrmStation.points(p);
 same([t.s.text(pr),t.s.text(ps),t.s.text(pd),t.s.text(pe)],['80.00 {ok}','72.00 {ok}','8.00 {ok}','false {ok}'],'points read the live values');
 t.s.put(ps,17,70);t.run(2,all);same([t.out('Diff'),t.s.text(ps)],[10,'70.00 {ok} @ def'],'Set reaches the program');t.s.override(ps,75);t.run(2,all);same([t.out('Diff'),t.s.text(ps)],[5,'75.00 {overridden} @ 8'],'an override wins');t.s.put(ps,1,60);t.run(2,all);same(t.s.text(ps),'60.00 {overridden} @ 1','emergency beats an override');t.s.put(ps,1,null);t.s.put(ps,8,null);t.run(2,all);same(t.s.text(ps),'70.00 {ok} @ def','Auto goes back to the value that was set');
 t.s.override(pd,35);t.run(2,all);same(t.out('Damper','pv'),35,'an override at 8 beats In15 of the program');t.s.put(pd,8,null);t.s.put(pd,16,50);t.run(2,all);same(t.out('Damper','pv'),10,'In16 is weaker than the program');t.s.put(pd,16,null);
 t.s.put(pe,8,1);t.run(2,all);same(t.out('Enable'),1,'a boolean value takes true');
 t.s.put(po,17,1);t.run(1,all);const cell=t.s.cell(pr);cell.live.pv=60;t.run(2,all);same([t.out('Room'),t.out('Diff')],[60,-10],'Out Of Service lets a test value into the logic');t.s.put(po,17,0);t.run(2,all);same(t.out('Room'),80,'and back in service the sensor is used again');
 t.s.override(ps,74,60);t.run(100,all);same(t.s.level(ps),8,'a timed override holds');t.run(30,all);same(t.s.level(ps),17,'and ends after its time');
 t.s.override(pd,20);t.c.restart();t.s.again(all);t.run(2,all);same(t.out('Damper','pv'),20,'the station writes its values again after a restart');
 const q=SimEngine.sanitize(IRM,JSON.parse(JSON.stringify(p)));same(q.points,p.points,'points are saved with the program');SimEngine.removeBlocks(p,[cmd.id]);t.c.load(p);t.run(1,all);say(/fault/.test(t.s.text(pd))&&IrmStation.discover(t.c).length===3,'a point without its object shows a fault');
 const dup=add('BacnetNumericValue','Second');same(dup.oid,2,'the next object gets the next instance');
}

// Room Cooling and the VAV box control a small room model: supply air of 55 °F against a heat load, with a reheat coil
const boot=(id,extra={})=>{const w=wired(id,setups[id]),t=start(w.program,w.hand);return Object.assign(t,{id,sec:n=>t.run(n*2),val:(n,v)=>{t.c.cells.get(w.program.blocks.find(b=>b.name===n).id).live.pv=v;},vout:pin=>t.b.out[pin]},extra);};
const room=(id,{temp=75,load=3000,occupied=1}={})=>{const z=boot(id,{temp,load,occupied,duct:60}),t=z;z.minutes=n=>{for(let k=0;k<n*120;k++){
  const v=pin=>Math.max(0,Math.min(1,(t.b.out[pin]||0)/10)),damper=v('UIO-5');z.pos=(z.pos??0)+Math.max(-0.5/90,Math.min(0.5/90,damper-(z.pos??0)));const flow=1100*z.pos;z.cfm=flow;z.duct+=((55+(flow>20?Math.min(45,v('UIO-6')*30000/(1.08*flow)):0))-z.duct)*0.02;
  z.temp+=(z.load+1.08*flow*(z.duct-z.temp))/3600*0.5/12;t.b.set('UIO-1','temp',{value:z.temp});t.b.set('UIO-3','temp',{value:z.duct});t.b.set('UIO-4','contact',{value:z.occupied});t.b.set('FLOW','flow',{value:flow});t.c.step();}};return z;};
let z=room('cooling');z.minutes(120);say(Math.abs(z.temp-72)<0.7,`Room Cooling holds 72 °F: ${z.temp.toFixed(2)}`);z.load=8000;z.minutes(120);say(Math.abs(z.temp-72)<0.7,`and recovers from a bigger load: ${z.temp.toFixed(2)}`);
z=room('vav',{load:8000});z.minutes(120);say(Math.abs(z.temp-74)<0.9,`the VAV box cools to 74 °F: ${z.temp.toFixed(2)}`);say(Math.abs(z.cfm-z.out('AirflowLoop','eff'))<60,`and holds its airflow: ${z.cfm.toFixed(0)} of ${z.out('AirflowLoop','eff').toFixed(0)}`);
z.load=-5000;z.minutes(240);say(Math.abs(z.temp-70)<1,`and heats to 70 °F in winter: ${z.temp.toFixed(2)}`);z.occupied=0;z.minutes(20);same(z.out('OccState','eff'),3,'an empty room goes to standby after 15 minutes');

// Fan Start Stop: proof, failure, reset
{const t=boot('fan'),on=()=>[t.out('FanCmd'),t.out('FanAlarm')];t.sec(5);same(on(),[0,0],'the fan is off at first');t.val('FanStart',1);t.sec(10);same(on(),[1,0],'FanStart runs it');t.b.set('UIO-1','contact',{value:1});t.sec(60);same(on(),[1,0],'a proven fan keeps running');
 t.b.set('UIO-1','contact',{value:0});t.sec(28);same(on(),[1,0],'a lost status waits for the proof time');t.sec(4);same(on(),[0,1],'and then stops the fan with an alarm');t.b.set('UIO-1','contact',{value:1});t.sec(30);same(on(),[0,1],'the alarm stays on');t.val('AlarmReset',1);t.sec(2);t.val('AlarmReset',0);t.sec(60);same(on(),[1,0],'AlarmReset starts the fan again');t.val('FanStart',0);t.sec(2);same(on(),[0,0],'and FanStart stops it');}
// Lead Lag Pumps
{const t=boot('pumps'),on=()=>[t.out('Pump1Cmd'),t.out('Pump2Cmd'),t.out('Pump1Alarm'),t.out('Pump2Alarm')],proof=(a,b)=>{t.b.set('UIO-1','contact',{value:a});t.b.set('UIO-2','contact',{value:b});};t.sec(5);same(on(),[0,0,0,0],'both pumps are off at first');t.val('PumpsEnable',1);proof(1,0);t.sec(60);same(on(),[1,0,0,0],'the lead pump runs alone');
 proof(0,0);t.sec(33);same(on(),[0,1,1,0],'the lag pump takes over from a failed lead');proof(0,1);t.sec(60);same(on(),[0,1,1,0],'and keeps running');proof(1,0);t.val('AlarmReset',1);t.sec(2);t.val('AlarmReset',0);t.sec(10);same(on(),[1,0,0,0],'AlarmReset gives the lead back');t.val('Pump2Leads',1);t.sec(2);proof(0,1);t.sec(60);same(on(),[0,1,0,0],'Pump2Leads changes the lead');proof(0,0);t.sec(33);same(on().slice(0,2),[1,0],'and pump 1 is the spare');t.sec(33);same(on(),[0,0,1,1],'with both failed, both stop');t.val('PumpsEnable',0);t.sec(2);same(on().slice(0,2),[0,0],'off');}
// Hot Water Reset
{const t=boot('hotwater');t.sec(5);same([t.out('SupplySetpoint'),t.out('PumpCmd')],[150,1],'25 °F outside asks for 150 °F water');say(t.out('ValveCmd')>30,'and the valve opens: '+t.out('ValveCmd'));t.b.set('UIO-1','temp',{value:-10});t.sec(2);same(t.out('SupplySetpoint'),180,'never above 180 °F');t.b.set('UIO-2','temp',{value:185});t.sec(900);say(t.vout('UIO-5')===0,'water that is too hot closes the valve: '+t.vout('UIO-5'));
 t.b.set('UIO-1','temp',{value:61});t.sec(2);same(t.out('PumpCmd'),1,'the pump runs until the lockout has passed by 3 °F');t.b.set('UIO-1','temp',{value:64});t.b.set('UIO-2','temp',{value:100});t.sec(2);same([t.out('PumpCmd'),t.out('ValveCmd')],[0,0],'warm weather stops the pump and closes the valve');
 let water=100;t.b.set('UIO-1','temp',{value:25});for(let k=0;k<7200;k++){water+=((t.vout('UIO-5')||0)/10*190+(1-(t.vout('UIO-5')||0)/10)*110-water)*0.005;t.b.set('UIO-2','temp',{value:water});t.run(1);}say(Math.abs(water-150)<1.5,'the loop holds 150 °F: '+water.toFixed(1));}
// Economizer
{const t=boot('economizer');t.sec(5);say(t.out('OutdoorDamperCmd')>=50&&t.out('EconomizerOn')===1,'cool air outside opens the damper: '+t.out('OutdoorDamperCmd'));t.b.set('UIO-1','temp',{value:80});t.sec(2);same([t.out('OutdoorDamperCmd'),t.out('EconomizerOn')],[20,0],'warm air outside goes back to the minimum');t.b.set('UIO-1','temp',{value:50});t.b.set('UIO-3','temp',{value:48});t.sec(900);same(t.out('OutdoorDamperCmd'),20,'cold mixed air stops at the minimum');t.b.set('UIO-4','contact',{value:0});t.sec(2);same(t.out('OutdoorDamperCmd'),0,'the damper closes with the fan');
 let mixed=74,damper=0;t.b.set('UIO-4','contact',{value:1});t.b.set('UIO-1','temp',{value:40});for(let k=0;k<7200;k++){damper+=Math.max(-0.4,Math.min(0.4,(t.vout('UIO-5')||0)*10-damper));mixed+=(40*damper/100+74*(1-damper/100)-mixed)*0.05;t.b.set('UIO-3','temp',{value:mixed});t.run(1);}say(Math.abs(mixed-55)<1,'the mixed air holds 55 °F: '+mixed.toFixed(1));}

// Every palette entry has a name and a Help page, and every menu entry that has a shortcut exists
for(const [cat,types]of IRM.palette)for(const t of types||[cat])say(!!(IRM.blocks[t]?IrmHelp.pages[t]:IrmHelp.later[t]),t+' has a Help page');
const names=new Set([...Object.values(IrmMenus.VIEWS),...Object.values(IrmMenus.ACTIONS),IrmMenus.NEW,...IrmMenus.REST].flat());for(const k of Object.keys(IrmMenus.KEYS))say(names.has(k),'menu entry '+k);
console.log(`${good} model, point and preset program checks passed${bad?', '+bad+' failed':''}`);process.exitCode=bad?1:0;

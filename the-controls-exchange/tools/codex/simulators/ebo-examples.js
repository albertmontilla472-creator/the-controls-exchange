// A worked example for every simple block. The Help page runs the block itself, so the numbers always match the simulator.
// p parameters, dt seconds per row, in the names of the inputs, rows their values, text what to look for. loop: the input that gets the last output.
const EboExamples=(()=>{
 const {T}=EboBlocks,at=(d,h,m,s)=>new Date(2026,11,d,h,m,s).getTime();
 const PID={in:['MV','SP','Mod','G','Ti','Td','DZ'],loop:'TSg'},clock=(...t)=>({in:[],show:'Clock',times:t});
 const EX={
  BI:{in:['value'],rows:[[1],[0]],text:'A bound point that is on gives 1.'},BO:{in:['in'],rows:[[1],[0]],text:'What goes in is written to the bound value.'},
  II:{in:['value'],rows:[[3],[3.8]],text:'Decimals are cut off.'},IO:{in:['in'],rows:[[4],[-2]],text:'Whole numbers go out as they are.'},
  PI:{in:['counter'],rows:[[120],[123],[123],[130]],text:'The bound counter goes up by 3, stands still, then goes up by 7.'},
  PO:{in:['in'],rows:[[0.5],[0.5],[0.5],[0.5],[-0.5]],text:'0.5 turns the output on for half of the cycles. Below zero it stays off.'},
  RI:{p:{TimeConst:10},in:['value'],dt:5,rows:[[70],[80],[80],[80],[80]],text:'With TimeConst 10 the signal creeps up to a step from 70 to 80.'},RO:{in:['in'],rows:[[42.5]],text:'The number is written to the bound value.'},
  PVB:{p:{InitValue:1},in:[],rows:[[],[]],text:'It stays at its value until someone changes it.'},PVI:{p:{InitValue:4},in:[],rows:[[],[]],text:'It stays at its value until someone changes it.'},PVR:{p:{InitValue:72},in:[],rows:[[],[]],text:'It stays at its value until someone changes it.'},
  TSCHI:{in:['minutes left'],rows:[[90],[1],[-780]],text:'90 minutes of on time left, 1 minute left, then 780 minutes until the next start.'},
  DATE:clock(at(28,9,5,30)),HOUR:clock(at(28,9,5,30),at(28,17,0,0)),MINUTE:clock(at(28,9,5,30)),MONTH:clock(at(28,9,5,30)),SECOND:clock(at(28,9,5,30)),WDAY:clock(at(28,9,5,30),at(27,9,5,30)),NCYC:{in:[],rows:[[],[],[]],text:'It goes up by 1 in every cycle.'},
  HYST:{p:{Activate:75,Deactivate:72},in:['in'],rows:[[70],[74],[75],[73],[72]],text:'Cooling call, Activate 75 and Deactivate 72. At 73 it is still on, because it has not dropped to 72 yet.'},
  SR:{in:['s','r'],rows:[[0,0],[1,0],[0,0],[0,1],[0,0]],text:'One cycle of s is enough. The output stays on until r.'},
  TRIG:{p:{Mode:0},in:['in'],rows:[[0],[1],[1],[0],[1]],text:'Mode 0 gives one cycle of 1 each time the input turns on.'},
  CURVE:{p:{Points:'0,180 60,120'},in:['in'],rows:[[-10],[0],[30],[60],[75]],text:'Hot water setpoint from the outdoor temperature, points 0,180 60,120. Outside the points it holds the end value.'},
  MAX:{in:['a','b'],rows:[[20,35],[50,35]],text:'The higher one wins.'},MIN:{in:['a','b'],rows:[[20,35],[50,35]],text:'The lower one wins.'},
  SHB:{in:['d','c'],rows:[[1,1],[0,0],[0,1]],text:'It follows d only while c is 1.'},SHI:{in:['D','c'],rows:[[3,1],[7,0],[7,1]],text:'It follows D only while c is 1.'},SHR:{in:['D','c'],rows:[[55.2,1],[61,0],[64,0],[58,1]],text:'The supply temperature is held while the fan (c) is off.'},
  DELAY:{p:{DelayOn:3,DelayOff:2},in:['in'],rows:[[0],[1],[1],[1],[1],[0],[0],[0]],text:'One row for each second. A pulse shorter than DelayOn would not get through.'},
  DELB:{in:['in'],rows:[[1],[0],[0]],text:'Everything comes out one cycle later.'},DELI:{in:['in'],rows:[[5],[8],[8]],text:'Everything comes out one cycle later.'},DELR:{in:['in'],rows:[[70.5],[71],[71]],text:'Everything comes out one cycle later.'},
  ACCUM:{in:['i','rs','rv'],rows:[[2,0,0],[2,0,0],[3,0,0],[3,1,0],[3,0,0]],text:'It adds i in every cycle. rs starts it over from rv.'},
  INTEG:{in:['i','rs','rv'],dt:5,rows:[[2,0,0],[2,0,0],[0,0,0],[2,1,0]],text:'A rate of 2 per second adds 10 every 5 seconds.'},
  RT:{p:{Unit:2},in:['i','rs'],dt:60,rows:[[1,0],[1,0],[0,0],[0,1]],text:'Run time in seconds, one row for each minute.'},
  FILT:{p:{TimeConst:10},in:['in'],dt:5,rows:[[0],[100],[100],[100],[100]],text:'A step from 0 to 100 with TimeConst 10, one row for each 5 seconds.'},
  PIDA:{...PID,p:{ControlInt:10,UMin:0,UMax:100,StrokeTime:0},dt:10,rows:[[70,72,1,10,100,0,0],[70,72,1,10,100,0,0],[71,72,1,10,100,0,0],[72,72,1,10,100,0,0],[72,72,2,10,100,0,0],[72,72,3,10,100,0,0]],text:'Heating, G 10, Ti 100, one row for each 10 second ControlInt. Two degrees short adds G × h ÷ Ti × error = 2 % each time. When the room warms up, the P part takes back 10 % for each degree. Then Mod 2 and Mod 3.'},
  PIDP:{...PID,p:{ControlInt:10,UMin:0,UMax:100,StrokeTime:0},dt:10,rows:[[70,72,1,10,100,0,0],[70,72,1,10,100,0,0],[70,75,1,10,100,0,0],[70,75,1,10,100,0,0]],text:'The setpoint goes from 72 to 75 in the third row. PIDA would jump by 30 %. PIDP only adds its integral part.'},
  PIDI:{in:PID.in,p:{ControlInt:10,StrokeTime:100},dt:10,rows:[[70,72,1,5,100,0,0],[70,72,1,5,100,0,0],[71,72,1,5,100,0,0],[72,72,2,5,100,0,0],[72,72,3,5,100,0,0]],text:'Above zero opens, below zero closes. 0.1 means: open for 10 % of the time.'},
  SEQ:{p:{Stages:4},in:['In'],rows:[[10],[20],[40],[60],[80],[30]],text:'Four stages turn on at 20, 40, 60 and 80 %. The output adds 1, 2, 4 and 8 for the stages that are on.'},
  OPT:{in:['RoT','SP','OuT','OpI','TmL','Mod'],p:{StartTimeLo:120,StartTimeHi:30,StopLoTemp:20,StopHiTemp:60},dt:60,rows:[[60,70,40,0,-90,1],[60,70,40,0,-75,1],[70,70,40,1,-10,1],[70,70,40,1,480,1],[70,70,40,1,-780,1]],text:'It is 40 °F outside, halfway between 20 and 60, so the start time is halfway between 120 and 30: 75 minutes. It starts then, runs through the schedule and stops.'},
  ALARM:{in:['in'],rows:[[0],[1]],text:'An alarm object that watches this block raises the alarm.'},
  XPB:{expr:'(T<38)&!b',in:['T','b'],rows:[[50,0],[35,0],[35,1]],text:'(T<38)&!b is a freeze trip with a bypass: true when T is below 38 and b is off.'},
  XPI:{expr:'f?1:3',in:['f'],rows:[[1],[0]],text:'f?1:3 gives a PID its mode: 1 while the fan runs, 3 when it is off.'},
  XPR:{expr:'o?N+(X-N)*D/100:0',in:['D','N','X','o'],rows:[[0,200,1000,1],[50,200,1000,1],[100,200,1000,1],[50,200,1000,0]],text:'An airflow setpoint between the lowest flow N and the highest flow X, from a demand D in %. Zero when o is off.'},
  AND:{in:['a','b'],rows:[[0,0],[1,0],[0,1],[1,1]],text:'Only true when both are true.'},OR:{in:['a','b'],rows:[[0,0],[1,0],[0,1],[1,1]],text:'True when one of them is true, or both.'},XOR:{in:['a','b'],rows:[[0,0],[1,0],[0,1],[1,1]],text:'True when they are different.'},NOT:{in:['a'],rows:[[0],[1]],text:'It turns the signal around.'},
  ADD:{in:['a','b'],rows:[[450,380],[-2.5,1]]},SUB:{in:['a','b'],rows:[[74.5,72],[70,72]],text:'The second input, at the bottom, is taken away from the first.'},MUL:{in:['a','b'],rows:[[12,0.5]]},DIV:{in:['a','b'],rows:[[7,2],[7,0]],text:'With two integers 7 ÷ 2 gives 3. Here a division by zero gives 0.'},
  LT:{in:['a','b'],rows:[[37,38],[38,38],[39,38]],text:'a is the input on the left, b the one at the bottom.'},GT:{in:['a','b'],rows:[[37,38],[38,38],[39,38]],text:'a is the input on the left, b the one at the bottom.'},LE:{in:['a','b'],rows:[[37,38],[38,38],[39,38]],text:'Equal counts too.'},GE:{in:['a','b'],rows:[[37,38],[38,38],[39,38]],text:'Equal counts too.'},EQ:{in:['a','b'],rows:[[2,2],[2,3],[2.01,2]],text:'Use it for whole numbers. A measured value is almost never exactly equal.'},NE:{in:['a','b'],rows:[[2,2],[2,3]]},
  MUXA:{in:['c','1','0'],rows:[[1,72,65],[0,72,65]],text:'c is the control on top. A setpoint of 72 while occupied, 65 at night.'},MUXB:{in:['c','1','0'],rows:[[1,1,0],[0,1,0]],text:'c is the control on top. It picks which of the two signals goes through.'},
  CB:{p:{Value:1},in:[],rows:[[]],text:'It never changes.'},CI:{p:{Value:1},in:[],rows:[[]],text:'It never changes.'},CR:{p:{Value:0.5},in:[],rows:[[]],text:'It never changes.'}
 };
 const CYCLE=['PI','PO','PVB','PVI','PVR','NCYC','SR','TRIG','SHB','SHI','SHR','DELB','DELI','DELR','ACCUM'],SECONDS=['DELAY'];
 // Runs the example. Gives the column names, and every row with its output at the end.
 function run(type){
  const e=EX[type],d=T[type];if(!e)return null;const s={},p={...Object.fromEntries(d.params.map(q=>[q.id,q.def])),...e.p},rows=e.times?e.times.map(t=>[t]):e.rows,out=[];let last=0;
  rows.forEach((r,k)=>{
   const i={};e.in.forEach((n,c)=>i[n]=r[c]);if(e.loop)i[e.loop]=last;if(d.inputs.length===1&&!e.times)i[d.inputs[0].id]=r[0];
   let v=d.expr?EboExpr.run(e.expr,i):d.run({i,p,s,dt:e.dt||1,now:e.times?r[0]:at(28,9,0,0)+k*(e.dt||1)*1000,first:!k,cycle:k+1,type:'R',ext:r[0]});if(d.unit)s.v=r[0];last=v;out.push([...(e.times?[new Date(r[0])]:r),v]);
  });
  const dt=e.dt||1,when=e.dt||SECONDS.includes(type)?rows.map((r,k)=>dt>=60?k*dt/60+' min':k*dt+' s'):CYCLE.includes(type)?rows.map((r,k)=>String(k+1)):null;
  return {heads:[...(e.times?[e.show]:e.in),'Output'],rows:out,text:e.text||'',params:e.p,expr:e.expr,when,whenHead:when?/s$|min$/.test(when[0])?'Time':'Cycle':''};
 }
 // ---- A small diagram that uses the block. [blocks it explains, what it does, blocks, wires], in the format of EboPrograms.make.
 const N=(ident,o={})=>({ident,...o}),V=(Value,o={})=>({p:{Value},...o});
 const loop=t=>[[t],'A heating valve. While the fan is off the mode is 3 and the valve closes. The output goes back into TSg.',[['m','RI',0,20,N('RoomTemp')],['s','RI',0,95,N('RoomSetpoint')],['f','BI',0,170,N('FanStatus')],['x','XPI',1,85,{expr:'f?1:3'}],['g','CR',1,150,V(10)],['i','CR',1,170,V(300)],['d','CR',1,190,V(0)],['z','CR',1,210,V(0.5)],['c',t,2,40,{p:{ControlInt:10,UMin:0,UMax:100,StrokeTime:90}}],['o','RO',3,85,N('HeatingValve')]],'m>c.MV s>c.SP f>x.f x>c.Mod g>c.G i>c.Ti d>c.Td z>c.DZ c>c.TSg c>o'];
 const comp=(t,a,v,out,say)=>[[t],say,[['a','RI',0,20,N(a)],['c','CR',0,100,V(v)],['x',t,1,30],['o','BO',2,20,N(out)]],'a>x.a c>x.b x>o'];
 const math=(t,a,b,out,say)=>[[t],say,[['a','RI',0,20,N(a)],['b','RI',0,95,N(b)],['x',t,1,30],['o','RO',2,20,N(out)]],'a>x.a b>x.b x>o'];
 const hold=(t,a,b,q,out,say)=>[[t],say,[['a',a,0,20,N(b)],['c','BI',0,95,N('FanStatus')],['h',t,1,20],['o',q,2,20,N(out)]],'a>h.'+(t==='SHB'?'d':'D')+' c>h.c h>o'];
 const clockUse=(t,name,expr,out,say)=>[[t],say,[['d',t,0,20],['x','XPB',1,20,{expr}],['o','BO',2,20,N(out)]],'d>x.'+name+' x>o'];
 const USES=[
  [['BI','BO','AND','NOT'],'The fan runs when the building is occupied and there is no smoke alarm.',[['a','BI',0,20,N('Occupied')],['s','BI',0,85,N('SmokeAlarm')],['n','NOT',1,95],['x','AND',2,30],['f','BO',3,20,N('FanCommand')]],'a>x.a s>n.a n>x.b x>f'],
  [['II','IO','XPI'],'A mode from WorkStation turned into a fan speed.',[['m','II',0,20,N('Mode')],['x','XPI',1,20,{expr:'(M=2)?3:(M=1)?1:0'}],['o','IO',2,20,N('FanSpeed')]],'m>x.M x>o'],
  [['PI','ACCUM','MUL'],'A water meter that gives one pulse for every 10 gallons. Every cycle adds the new pulses.',[['p','PI',0,20,N('MeterPulses')],['k','CR',0,100,V(10)],['x','MUL',1,30],['r','BI',1,85,N('ResetTotal')],['v','CR',1,140,V(0)],['t','ACCUM',2,25],['o','RO',3,25,N('Gallons')]],'p>x.a k>x.b x>t.i r>t.rs v>t.rv t>o'],
  [['PO','PIDI'],'Floating control. One contact opens the valve, the other closes it. −D turns the signal around for the second one.',[['r','RI',0,20,N('RoomTemp')],['s','RI',0,95,N('RoomSetpoint')],['m','CI',0,155,V(1)],['g','CR',0,175,V(10)],['i','CR',0,195,V(300)],['d','CR',0,215,V(0)],['z','CR',0,235,V(0.5)],['c','PIDI',1,90],['x','XPR',2,175,{expr:'-D'}],['a','PO',3,100,N('ValveOpen')],['b','PO',3,180,N('ValveClose')]],'r>c.MV s>c.SP m>c.Mod g>c.G i>c.Ti d>c.Td z>c.DZ c>a c>x.D x>b'],
  [['RI','RO','FILT'],'A jumpy airflow reading made calm before it goes out.',[['a','RI',0,20,N('AirFlow')],['f','FILT',1,20,{p:{TimeConst:30}}],['o','RO',2,20,N('SmoothAirFlow')]],'a>f f>o'],
  [['PVR','PVB','GT','OR'],'The limit and the hand switch can be changed from WorkStation, because they are public with R/W.',[['t','RI',0,20,N('RoomTemp')],['l','PVR',0,95,N('HighLimit',{p:{InitValue:80},pub:true})],['h','PVB',0,170,N('RunByHand',{pub:true})],['g','GT',1,30],['x','OR',2,30],['o','BO',3,20,N('ExhaustFan')]],'t>g.a l>g.b g>x.a h>x.b x>o'],
  [['PVI','EQ','CI'],'An operator picks a mode. Mode 2 starts the humidifier.',[['m','PVI',0,20,N('Mode',{pub:true})],['c','CI',0,80,V(2)],['e','EQ',1,30],['o','BO',2,20,N('Humidifier')]],'m>e.a c>e.b e>o'],
  [['TSCHI','OPT'],'The schedule tells how many minutes are left. OPT starts the fan early and may stop it early.',[['r','RI',0,20,N('RoomTemp')],['s','RI',0,95,N('RoomSetpoint')],['u','RI',0,170,N('OutdoorTemp')],['p','BI',0,245,N('FanStatus')],['t','TSCHI',0,305,N('MinutesLeft')],['m','CI',0,360,V(1)],['o','OPT',1,90],['x','XPB',2,140,{expr:'S>0'}],['f','BO',3,140,N('FanCommand')]],'r>o.RoT s>o.SP u>o.OuT p>o.OpI t>o.TmL m>o.Mod o>x.S x>f'],
  clockUse('HOUR','H','(H>=22)|(H<6)','Night','On from 10 pm to 6 am.'),clockUse('WDAY','D','D<6','Weekday','On from Monday to Friday.'),clockUse('MONTH','M','(M>4)&(M<10)','CoolingSeason','On from May to September.'),clockUse('MINUTE','M','(M%15)=0','QuarterHour','On during the first minute of every quarter of an hour.'),clockUse('SECOND','S','S<20','Blink','On for the first 20 seconds of every minute.'),clockUse('NCYC','N','N=1','FirstCycle','On only in the first cycle after the program starts.'),
  [['DATE'],'One cycle of 1 on the first day of the month.',[['d','DATE',0,20],['x','XPB',1,20,{expr:'D=1'}],['t','TRIG',2,20],['o','BO',3,20,N('MonthlyReset')]],'d>x.D x>t t>o'],
  [['HYST'],'Calls for cooling at 75 and stops at 72.',[['a','RI',0,20,N('RoomTemp')],['h','HYST',1,20,{p:{Activate:75,Deactivate:72}}],['o','BO',2,20,N('CoolingCall')]],'a>h h>o'],
  [['SR','DELAY','XPB'],'Fan failure: commanded on but no status for 30 seconds. It stays on until someone resets it.',[['c','BI',0,20,N('FanCommand')],['s','BI',0,85,N('FanStatus')],['r','BI',0,150,N('AlarmReset')],['x','XPB',1,40,{expr:'c&!s'}],['d','DELAY',2,30,{p:{DelayOn:30}}],['l','SR',3,40],['o','BO',4,40,N('FanFailure')]],'c>x.c s>x.s x>d d>l.s r>l.r l>o'],
  [['TRIG','XOR','DELB'],'Each push of a button changes the lights. DELB remembers the last state and keeps the loop legal.',[['b','BI',0,20,N('Button')],['t','TRIG',1,20],['x','XOR',2,30],['d','DELB',2,90],['o','BO',3,20,N('Lights')]],'b>t t>x.a d>x.b x>d x>o'],
  [['CURVE'],'Outdoor reset: 180 °F water at 0 °F outside, 120 °F water at 60 °F.',[['a','RI',0,20,N('OutdoorTemp')],['c','CURVE',1,20,{p:{Points:'0,180 60,120'}}],['o','RO',2,20,N('WaterSetpoint')]],'a>c c>o'],
  [['MAX'],'The damper follows free cooling but never goes below its lowest position.',[['a','RI',0,20,N('FreeCooling')],['m','PVR',0,95,N('MinimumDamper',{p:{InitValue:20},pub:true})],['x','MAX',1,20],['o','RO',2,20,N('OutdoorDamper')]],'a>x.a m>x.b x>o'],
  [['MIN'],'The fan speed follows the demand up to a limit.',[['a','RI',0,20,N('Demand')],['m','PVR',0,95,N('HighestSpeed',{p:{InitValue:85},pub:true})],['x','MIN',1,20],['o','RO',2,20,N('FanSpeed')]],'a>x.a m>x.b x>o'],
  hold('SHR','RI','SupplyTemp','RO','LastSupplyTemp','Keeps the last reading from when the fan ran.'),hold('SHB','BI','FilterDirty','BO','FilterAlarm','A filter switch only tells the truth while the fan runs.'),hold('SHI','II','Stage','IO','LastStage','Keeps the last stage from when the fan ran.'),
  [['DELR','SUB'],'The change since the last cycle: the new value minus the one before.',[['a','RI',0,40,N('Reading')],['d','DELR',1,80],['x','SUB',2,50],['o','RO',3,40,N('Change')]],'a>x.a a>d d>x.b x>o'],
  [['DELI','ADD'],'Counts the cycles by adding 1 to its own last value.',[['c','CI',0,45,V(1)],['x','ADD',1,40],['d','DELI',1,95],['o','IO',2,30,N('Cycles')]],'c>x.a d>x.b x>d x>o'],
  [['INTEG','DIV'],'Energy from power: kW divided by 3600, added up over time, is kWh.',[['a','RI',0,20,N('Power',{unit:'kW'})],['k','CR',0,100,V(3600)],['x','DIV',1,30],['r','BI',1,85,N('ResetTotal')],['v','CR',1,140,V(0)],['t','INTEG',2,25],['o','RO',3,25,N('Energy',{unit:'kWh'})]],'a>x.a k>x.b x>t.i r>t.rs v>t.rv t>o'],
  [['RT','GE'],'Tells when a fan is due for service.',[['s','BI',0,20,N('FanStatus')],['r','BI',0,85,N('ServiceDone')],['t','RT',1,20],['h','PVR',1,105,N('ServiceHours',{p:{InitValue:2000},pub:true})],['x','GE',2,30],['o','BO',3,20,N('ServiceDue')]],'s>t.i r>t.rs t>x.a h>x.b x>o'],
  loop('PIDA'),loop('PIDP'),
  [['SEQ'],'Two boilers. Each expression takes one stage out of the number.',[['a','RI',0,40,N('Demand')],['s','SEQ',1,40,{p:{Stages:2,Rotate:1}}],['x','XPB',2,20,{expr:'(A&1)>0'}],['y','XPB',2,90,{expr:'(A&2)>0'}],['o','BO',3,20,N('BoilerOne')],['q','BO',3,90,N('BoilerTwo')]],'a>s.In s>x.A s>y.A x>o y>q'],
  [['ALARM'],'A high temperature that lasts a minute.',[['a','RI',0,20,N('RoomTemp')],['h','HYST',1,20,{p:{Activate:85,Deactivate:83}}],['d','DELAY',2,20,{p:{DelayOn:60}}],['m','ALARM',3,20,N('HighTemp')]],'a>h h>d d>m'],
  comp('LT','MixedAirTemp',38,'FreezeTrip','On when the air gets colder than 38 °F.'),comp('LE','Pressure',0.5,'LowPressure','On at 0.5 or lower.'),
  [['NE'],'On when the feedback does not agree with the command.',[['a','II',0,20,N('Command')],['b','II',0,85,N('Feedback')],['x','NE',1,30],['o','BO',2,20,N('NoMatch')]],'a>x.a b>x.b x>o'],
  [['MUXA','CR'],'The occupied setpoint by day and the night setpoint by night.',[['c','BI',0,20,N('Occupied')],['a','CR',0,75,V(72)],['b','CR',0,95,V(65)],['x','MUXA',1,60],['o','RO',2,55,N('RoomSetpoint')]],'c>x.c a>x.1 b>x.0 x>o'],
  [['MUXB','CB'],'In hand the pump stays on. In auto it follows the call.',[['c','BI',0,20,N('HandMode')],['a','CB',0,75,V(1)],['b','BI',0,105,N('PumpCall')],['x','MUXB',1,60],['o','BO',2,55,N('Pump')]],'c>x.c a>x.1 b>x.0 x>o'],
  [['XPR'],'Airflow setpoint between the lowest and the highest flow.',[['d','RI',0,20,N('Demand')],['n','PVR',0,95,N('MinimumFlow',{p:{InitValue:200},pub:true})],['m','PVR',0,170,N('MaximumFlow',{p:{InitValue:1000},pub:true})],['f','BI',0,245,N('Occupied')],['x','XPR',1,100,{expr:'o?N+(X-N)*D/100:0'}],['o','RO',2,105,N('FlowSetpoint')]],'d>x.D n>x.N m>x.X f>x.o x>o']
 ];
 const made=new Map(),use=type=>{const u=USES.find(q=>q[0].includes(type));if(!u)return null;if(!made.has(u))made.set(u,EboPrograms.make('Example',u[2],[u[3]],[],30));return {about:u[1],prog:made.get(u)};};
 // A heated room with a slow sensor, to show what gain and integral time do. Two hours, one point for each 30 seconds.
 function room(G,Ti){
  const s={},p={ControlInt:20,UMin:0,UMax:100,StrokeTime:120},late=Array(18).fill(66),out=[];let temp=66,u=0;
  for(let t=0;t<7200;t+=10){late.push(temp);const MV=late.shift();u=T.PIDA.run({i:{MV,SP:70,Mod:1,G,Ti,Td:0,DZ:0,TSg:u},p,s,dt:10,first:!t,cycle:t/10+1});temp+=((40+u*0.5)-temp)*10/1500;if(t%30===0)out.push(temp);}
  return out;
 }
 return {EX,USES,run,use,room};
})();

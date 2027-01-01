// The programs that come with the IRM simulator: an empty one, and the preset programs of the palette. A preset program is an
// IrmFolder with blocks, links and composite slots. It is dropped under Periodic program and linked to On board IO by hand, as in the tool.
const IrmPrograms=(()=>{
 const G=15;
 // Like the tool: Control Manager, the program folders and an empty On board IO.
 const empty=(model=IrmModels.DEFAULT)=>({tool:IRM.id,v:1,rules:2,title:'Untitled program',model,seq:0,blocks:[],links:[]});
 function kit(p){
  const add=(type,sheet,cx,cy,name,params)=>SimEngine.addBlock(IRM,p,type,sheet.id||sheet,cx*G,cy*G,name,params);
  const link=(a,out,b,inp)=>SimEngine.addLink(IRM,p,[a.id,out],[b.id,inp]);
  return {add,link,show:(f,b,slot,label)=>f.expose.push([b.id,slot,label])};
 }

 function cooling({add,link,show},f){
  const temp=add('BacnetNumericInput',f,3,3,'RoomTemp'),sp=add('BacnetNumericValue',f,3,12,'RoomSetpoint',{defaultValue:72}),pid=add('Pid',f,20,3,'CoolingPid',{bandPar:4,tiPar:600,operationPar:0}),cmd=add('BacnetNumericOutput',f,37,3,'DamperCmd');
  link(temp,'out',pid,'cv');link(sp,'out',pid,'sp');link(pid,'out',cmd,'in15');
  show(f,cmd,'out','DamperCmd');show(f,temp,'in','RoomSensor');
 }

 // A pressure independent VAV box with reheat, laid out in folders the way larger IRM programs are.
 function vav({add,link,show},f){
  const inputs=add('IrmFolder',f,3,3,'Inputs'),occupancy=add('IrmFolder',f,3,17,'Occupancy'),setpoints=add('IrmFolder',f,20,3,'Setpoints'),heat=add('IrmFolder',f,37,17,'Heating'),cool=add('IrmFolder',f,37,3,'Cooling');
  const temp=add('BacnetNumericInput',inputs,3,3,'RoomTemp'),duct=add('BacnetNumericInput',inputs,3,11,'DischargeTemp'),flow=add('BacnetNumericInput',inputs,3,19,'Airflow'),knob=add('LinearGraph',inputs,3,27,'KnobOffset',{x1Par:0,y1Par:-3,x2Par:100,y2Par:3});
  show(inputs,temp,'out','RoomTemp');show(inputs,flow,'out','Airflow');show(inputs,knob,'out','KnobOffset');show(inputs,temp,'in','RoomSensor');show(inputs,duct,'in','DischargeSensor');show(inputs,flow,'in','FlowSensor');show(inputs,knob,'in','SetpointKnob');
  const week=add('EnumSchedule',occupancy,3,3,'OccSchedule',{wdOn:700,wdOff:1800}),occ=add('BacnetBooleanInput',occupancy,3,16,'OccSensor'),hold=add('TimeDelay',occupancy,20,16,'OffDelay15min',{operation:2,presetPar:900}),num=add('BinaryToNumeric',occupancy,37,16,'SensorState',{valueFalsePar:1,valueTruePar:0,valueNullPar:255}),arb=add('OccupancyArbitrator',occupancy,54,3,'OccState');
  link(occ,'out',hold,'in');link(hold,'out',num,'in');link(num,'out',arb,'sensor');link(week,'current',arb,'schedule');
  show(occupancy,arb,'eff','OccState');show(occupancy,arb,'override','OccOverride');show(occupancy,week,'next','NextState');show(occupancy,week,'toNext','TimeToNext');show(occupancy,occ,'in','OccContact');
  const calc=add('TemperatureSetpointCalculator',setpoints,3,3,'ZoneSetpoints',{occCoolPar:74,occHeatPar:70,stbyCoolPar:77,stbyHeatPar:67,unoccCoolPar:85,unoccHeatPar:60,heatRatePar:4,coolRatePar:4}),showCool=add('BacnetNumericValue',setpoints,21,3,'EffCoolSp'),showHeat=add('BacnetNumericValue',setpoints,21,11,'EffHeatSp');
  link(arb,'eff',calc,'state');link(week,'next',calc,'next');link(week,'toNext',calc,'tuncos');link(arb,'override',calc,'override');link(knob,'out',calc,'sp');link(calc,'cool',showCool,'in');link(calc,'heat',showHeat,'in');
  show(setpoints,calc,'cool','EffCoolSp');show(setpoints,calc,'heat','EffHeatSp');show(setpoints,calc,'state','OccState');show(setpoints,calc,'next','NextState');show(setpoints,calc,'tuncos','TimeToNext');show(setpoints,calc,'override','OccOverride');show(setpoints,calc,'sp','KnobOffset');
  const hp=add('Pid',heat,3,3,'HeatingPid',{bandPar:4,tiPar:900,operationPar:1}),hl=add('Limit',heat,20,3,'HeatLimit',{lowPar:0,highPar:100}),vc=add('BacnetNumericOutput',heat,37,3,'ReheatValveCmd');
  link(temp,'out',hp,'cv');link(calc,'heat',hp,'sp');link(hp,'out',hl,'in');link(hl,'out',vc,'in15');
  show(heat,vc,'out','ReheatValveCmd');show(heat,hl,'out','HeatDemand');show(heat,hp,'cv','RoomTemp');show(heat,hp,'sp','EffHeatSp');
  const cp=add('Pid',cool,3,3,'CoolingPid',{bandPar:4,tiPar:900,operationPar:0}),heatOn=add('GreaterThan',cool,3,16,'HeatingOn',{inBPar:2,hystPar:2}),min=add('BinarySelect',cool,20,16,'MinAirflow',{inA1Par:150,inA2Par:300}),max=add('BacnetNumericValue',cool,20,25,'MaxAirflow',{defaultValue:900}),fc=add('FlowControl',cool,37,3,'AirflowLoop',{motor:90}),dc=add('BacnetNumericOutput',cool,54,3,'DamperCmd');
  link(temp,'out',cp,'cv');link(calc,'cool',cp,'sp');link(cp,'out',fc,'cmd');link(flow,'out',fc,'sensed');link(hl,'out',heatOn,'inA');link(heatOn,'out',min,'select');link(min,'out',fc,'min');link(max,'out',fc,'max');link(fc,'damper',dc,'in15');
  show(cool,dc,'out','DamperCmd');show(cool,cp,'cv','RoomTemp');show(cool,cp,'sp','EffCoolSp');show(cool,fc,'sensed','Airflow');show(cool,heatOn,'inA','HeatDemand');
  show(f,dc,'out','DamperCmd');show(f,vc,'out','ReheatValveCmd');show(f,arb,'eff','OccState');show(f,temp,'in','RoomSensor');show(f,duct,'in','DischargeSensor');show(f,flow,'in','FlowSensor');show(f,knob,'in','SetpointKnob');show(f,occ,'in','OccContact');
 }

 function fan({add,link,show},f){
  const start=add('BacnetBooleanValue',f,3,3,'FanStart'),status=add('BacnetBooleanInput',f,3,11,'FanStatus'),reset=add('BacnetBooleanValue',f,3,19,'AlarmReset'),run=add('And',f,20,3,'FanAllowed',{neg_inB:1}),cmd=add('BacnetBooleanOutput',f,37,3,'FanCmd'),miss=add('And',f,54,3,'NoProof',{neg_inB:1}),wait=add('TimeDelay',f,54,13,'ProofTime',{operation:1,presetPar:30}),latch=add('SrFlipFlop',f,37,19,'FanFailed'),alarm=add('BacnetBooleanValue',f,54,23,'FanAlarm');
  link(start,'out',run,'inA');link(latch,'out',run,'inB');link(run,'out',cmd,'in15');link(cmd,'out',miss,'inA');link(status,'out',miss,'inB');link(miss,'out',wait,'in');link(wait,'out',latch,'set');link(reset,'out',latch,'reset');link(latch,'out',alarm,'in');
  show(f,cmd,'out','FanCmd');show(f,alarm,'out','FanAlarm');show(f,start,'in','FanStart');show(f,status,'in','FanStatus');
 }

 function pumps({add,link,show},f){
  const on=add('BacnetBooleanValue',f,3,3,'PumpsEnable'),swap=add('BacnetBooleanValue',f,3,11,'Pump2Leads'),s1=add('BacnetBooleanInput',f,3,19,'Pump1Status'),s2=add('BacnetBooleanInput',f,3,27,'Pump2Status'),reset=add('BacnetBooleanValue',f,3,35,'AlarmReset');
  const lead1=add('And',f,20,3,'Pump1Lead',{neg_inB:1}),lead2=add('And',f,20,12,'Pump2Lead'),lag1=add('And',f,20,21,'Pump1Lag'),lag2=add('And',f,20,30,'Pump2Lag'),want1=add('Or',f,37,3,'Pump1Wanted'),want2=add('Or',f,37,12,'Pump2Wanted'),run1=add('And',f,54,3,'Pump1Allowed',{neg_inB:1}),run2=add('And',f,54,12,'Pump2Allowed',{neg_inB:1}),c1=add('BacnetBooleanOutput',f,71,3,'Pump1Cmd'),c2=add('BacnetBooleanOutput',f,71,12,'Pump2Cmd');
  const miss1=add('And',f,37,23,'Pump1NoProof',{neg_inB:1}),miss2=add('And',f,37,33,'Pump2NoProof',{neg_inB:1}),w1=add('TimeDelay',f,54,23,'Pump1ProofTime',{operation:1,presetPar:30}),w2=add('TimeDelay',f,54,33,'Pump2ProofTime',{operation:1,presetPar:30}),f1=add('SrFlipFlop',f,71,23,'Pump1Failed'),f2=add('SrFlipFlop',f,71,33,'Pump2Failed'),a1=add('BacnetBooleanValue',f,88,23,'Pump1Alarm'),a2=add('BacnetBooleanValue',f,88,33,'Pump2Alarm');
  link(on,'out',lead1,'inA');link(swap,'out',lead1,'inB');link(on,'out',lead2,'inA');link(swap,'out',lead2,'inB');link(lead2,'out',lag1,'inA');link(f2,'out',lag1,'inB');link(lead1,'out',lag2,'inA');link(f1,'out',lag2,'inB');
  link(lead1,'out',want1,'inA');link(lag1,'out',want1,'inB');link(lead2,'out',want2,'inA');link(lag2,'out',want2,'inB');link(want1,'out',run1,'inA');link(f1,'out',run1,'inB');link(want2,'out',run2,'inA');link(f2,'out',run2,'inB');link(run1,'out',c1,'in15');link(run2,'out',c2,'in15');
  for(const [c,s,m,w,l,a]of [[c1,s1,miss1,w1,f1,a1],[c2,s2,miss2,w2,f2,a2]]){link(c,'out',m,'inA');link(s,'out',m,'inB');link(m,'out',w,'in');link(w,'out',l,'set');link(reset,'out',l,'reset');link(l,'out',a,'in');}
  show(f,c1,'out','Pump1Cmd');show(f,c2,'out','Pump2Cmd');show(f,a1,'out','Pump1Alarm');show(f,a2,'out','Pump2Alarm');show(f,on,'in','PumpsEnable');show(f,s1,'in','Pump1Status');show(f,s2,'in','Pump2Status');
 }

 function hotWater({add,link,show},f){
  const oat=add('BacnetNumericInput',f,3,3,'OutdoorTemp'),supply=add('BacnetNumericInput',f,3,11,'SupplyTemp'),lock=add('BacnetNumericValue',f,3,19,'HeatingLockout',{defaultValue:60}),need=add('LessThan',f,20,19,'HeatNeeded',{hystPar:3}),off=add('Not',f,37,21,'HeatOff'),curve=add('LinearGraph',f,20,3,'ResetCurve',{x1Par:0,y1Par:180,x2Par:50,y2Par:120}),sp=add('BacnetNumericValue',f,37,3,'SupplySetpoint'),pid=add('Pid',f,54,3,'ValvePid',{bandPar:30,tiPar:300,operationPar:1}),valve=add('BacnetNumericOutput',f,71,3,'ValveCmd'),pump=add('BacnetBooleanOutput',f,54,21,'PumpCmd');
  link(oat,'out',need,'inA');link(lock,'out',need,'inB');link(need,'out',off,'in');link(need,'out',pump,'in15');link(oat,'out',curve,'in');link(curve,'out',sp,'in');link(supply,'out',pid,'cv');link(sp,'out',pid,'sp');link(off,'out',pid,'stop');link(pid,'out',valve,'in15');
  show(f,valve,'out','ValveCmd');show(f,pump,'out','PumpCmd');show(f,oat,'in','OutdoorSensor');show(f,supply,'in','SupplySensor');
 }

 function economizer({add,link,show},f){
  const oat=add('BacnetNumericInput',f,3,3,'OutdoorTemp'),ret=add('BacnetNumericInput',f,3,11,'ReturnTemp'),mix=add('BacnetNumericInput',f,3,19,'MixedTemp'),status=add('BacnetBooleanInput',f,3,27,'FanStatus'),sp=add('BacnetNumericValue',f,20,19,'MixedSetpoint',{defaultValue:55}),least=add('BacnetNumericValue',f,37,19,'MinPosition',{defaultValue:20});
  const free=add('LessThan',f,20,3,'FreeCooling',{hystPar:2}),ok=add('And',f,20,11,'EconomizerOn'),off=add('Not',f,37,3,'EconomizerOff'),pid=add('Pid',f,54,3,'MixedAirPid',{bandPar:20,tiPar:300,operationPar:0}),pick=add('MaxSelectMulti',f,71,3,'AtLeastMinimum'),gate=add('BinarySelect',f,88,3,'FanRunning',{inA1Par:0}),top=add('Limit',f,88,14,'DamperLimit',{lowPar:0,highPar:100}),cmd=add('BacnetNumericOutput',f,105,3,'OutdoorDamperCmd');
  link(oat,'out',free,'inA');link(ret,'out',free,'inB');link(free,'out',ok,'inA');link(status,'out',ok,'inB');link(ok,'out',off,'in');link(off,'out',pid,'stop');link(mix,'out',pid,'cv');link(sp,'out',pid,'sp');link(pid,'out',pick,'inA1');link(least,'out',pick,'inB1');link(status,'out',gate,'select');link(pick,'out1',gate,'inA2');link(gate,'out',top,'in');link(top,'out',cmd,'in15');
  show(f,cmd,'out','OutdoorDamperCmd');show(f,ok,'out','EconomizerOn');show(f,oat,'in','OutdoorSensor');show(f,ret,'in','ReturnSensor');show(f,mix,'in','MixedSensor');show(f,status,'in','FanStatus');
 }

 // `name` is what the folder is called at first, `slots` how many composite slots it shows.
 const presets=[
  {id:'cooling',label:'Room Cooling',name:'RoomCooling',slots:2,make:cooling,about:'One Pid opens a damper or valve when the room is warmer than RoomSetpoint. Link a room temperature terminal to RoomSensor, and DamperCmd to an analog output.'},
  {id:'vav',label:'VAV With Reheat',name:'VavReheat',slots:8,make:vav,about:'A pressure independent VAV box: schedule and occupancy, setpoints, an airflow loop with minimum and maximum, and a reheat valve. Link the room sensor, the Flow Sensor and the outputs. The setpoint knob, discharge sensor and occupancy contact are optional.'},
  {id:'fan',label:'Fan Start Stop',name:'FanStartStop',slots:4,make:fan,about:'FanStart runs the fan. If FanStatus does not prove it within 30 seconds, the fan stops and FanAlarm stays on until AlarmReset is true for a moment. Set AlarmReset back to false afterwards.'},
  {id:'pumps',label:'Lead Lag Pumps',name:'LeadLagPumps',slots:7,make:pumps,about:'PumpsEnable starts the lead pump. If its status does not prove it within 30 seconds, the other pump takes over and an alarm stays on until AlarmReset is true for a moment. Pump2Leads changes the lead.'},
  {id:'hotwater',label:'Hot Water Reset',name:'HotWaterReset',slots:4,make:hotWater,about:'Warmer water when it is colder outside: 180 °F at 0 °F and 120 °F at 50 °F. ValvePid holds SupplySetpoint. Above HeatingLockout the pump stops and the valve closes.'},
  {id:'economizer',label:'Economizer',name:'Economizer',slots:6,make:economizer,about:'Dry-bulb free cooling: when outdoor air is cooler than return air, the damper opens to hold MixedSetpoint, and never less than MinPosition. It closes when the fan is off.'}];
 // Adds a preset program to a sheet or folder and returns its folder. Blocks in one column move down until none covers another.
 function drop(p,id,sheet,x,y,name){
  const q=presets.find(o=>o.id===id),f=SimEngine.addBlock(IRM,p,'IrmFolder',sheet,x,y,name||q.name);q.make(kit(p),f);const below=new Map();
  for(const b of SimEngine.inside(p,f.id).slice(1).map(k=>SimEngine.blockOf(p,k)).sort((a,b)=>a.y-b.y)){const column=b.sheet+' '+b.x;b.y=Math.max(b.y,below.get(column)||0);below.set(column,b.y+(5+SimEngine.rows(IRM,p,b).length)*G);}
  return f;
 }
 return {empty,presets,drop};
})();

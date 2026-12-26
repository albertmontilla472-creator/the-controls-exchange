// The programs that come with the IRM simulator: an empty one and two finished examples.
const IrmPrograms=(()=>{
 const G=15;
 function builder(title,model=IrmModels.DEFAULT){
  const p={tool:IRM.id,v:1,title,model,seq:0,blocks:[],links:[]};
  const add=(type,sheet,cx,cy,name,params,extra)=>{const b=SimEngine.addBlock(IRM,p,type,sheet?.id||sheet,cx*G,cy*G,name,params);Object.assign(b,extra);return b;};
  const link=(a,out,b,inp)=>SimEngine.addLink(IRM,p,[a.id,out],[b.id,inp]);
  // The Onboard IO preset of the model, with the examples' own names and settings on some terminals.
  const io=(set={})=>{const t={};for(const b of IrmModels.fill(IRM,p,p.model)){const key=b.name;t[key]=b;if(set[key]){b.name=set[key][0];Object.assign(b.params,set[key][1]);}}return t;};
  return {p,add,link,io};
 }
 const AI20={typePar:2,charPar:33},KNOB={typePar:2,charPar:38},OCC={typePar:0,charPar:1},AO10={typePar:3,charPar:1},VAV='VA75I24NM';
 // Like the tool: Control Manager, the program folders and an empty On board IO.
 function empty(model){return builder('Untitled program',model).p;}
 function cooling(){
  const k=builder('Room cooling with a Pid',VAV),t=k.io({UIO_1:['RoomSensor',AI20],UIO_5:['DamperOut',AO10]});
  const temp=k.add('BacnetNumericInput','periodic',3,4,'RoomTemp'),sp=k.add('BacnetNumericValue','periodic',3,14,'RoomSetpoint',{defaultValue:72}),pid=k.add('Pid','periodic',19,4,'CoolingPid',{bandPar:4,tiPar:600,operationPar:0}),out=k.add('BacnetNumericOutput','periodic',35,10,'DamperCmd');
  k.link(t.UIO_1,'out',temp,'in');k.link(temp,'out',pid,'cv');k.link(sp,'out',pid,'sp');k.link(pid,'out',out,'in15');k.link(out,'out',t.UIO_5,'in');return k.p;
 }
 // A pressure independent VAV box with reheat, laid out in folders the way larger IRM programs are.
 function reheat(){
  const k=builder('VAV with airflow control and reheat',VAV),t=k.io({UIO_1:['RoomSensor',AI20],UIO_2:['SetpointKnob',KNOB],UIO_3:['DischargeSensor',AI20],UIO_4:['OccContact',OCC],UIO_5:['DamperOut',AO10],UIO_6:['ReheatOut',AO10]});
  const {add,link}=k,folder=(cx,cy,name)=>add('IrmFolder','periodic',cx,cy,name),show=(f,b,slot,label)=>f.expose.push([b.id,slot,label]);
  const inputs=folder(3,4,'Inputs'),setpoints=folder(21,4,'Setpoints'),cool=folder(39,3,'Cooling'),heat=folder(39,15,'Heating');
  const temp=add('BacnetNumericInput',inputs,3,3,'RoomTemp'),duct=add('BacnetNumericInput',inputs,3,11,'DischargeTemp'),flow=add('BacnetNumericInput',inputs,3,19,'Airflow'),knob=add('LinearGraph',inputs,21,3,'KnobOffset',{x1Par:0,y1Par:-3,x2Par:100,y2Par:3});
  link(t.UIO_1,'out',temp,'in');link(t.UIO_3,'out',duct,'in');link(t['Flow Sensor'],'flow',flow,'in');link(t.UIO_2,'out',knob,'in');
  show(inputs,temp,'out','RoomTemp');show(inputs,flow,'out','Airflow');show(inputs,knob,'out','KnobOffset');
  const occ=add('BacnetBooleanInput','event',3,4,'OccSensor'),hold=add('TimeDelay','event',21,4,'OffDelay15min',{operation:2,presetPar:900}),num=add('BinaryToNumeric','event',39,4,'SensorState',{valueFalsePar:1,valueTruePar:0,valueNullPar:255}),week=add('EnumSchedule','event',3,16,'OccSchedule'),arb=add('OccupancyArbitrator','event',57,8,'Occupancy');
  link(t.UIO_4,'out',occ,'in');link(occ,'out',hold,'in');link(hold,'out',num,'in');link(num,'out',arb,'sensor');link(week,'current',arb,'schedule');SimEngine.reorder(k.p,week.id,1);
  const calc=add('TemperatureSetpointCalculator',setpoints,3,3,'ZoneSetpoints',{occCoolPar:74,occHeatPar:70,stbyCoolPar:77,stbyHeatPar:67,unoccCoolPar:85,unoccHeatPar:60,heatRatePar:4,coolRatePar:4});
  const showCool=add('BacnetNumericValue',setpoints,21,3,'EffCoolSp'),showHeat=add('BacnetNumericValue',setpoints,21,11,'EffHeatSp');
  link(arb,'eff',calc,'state');link(week,'next',calc,'next');link(week,'toNext',calc,'tuncos');link(arb,'override',calc,'override');link(knob,'out',calc,'sp');link(calc,'cool',showCool,'in');link(calc,'heat',showHeat,'in');
  show(setpoints,calc,'cool','EffCoolSp');show(setpoints,calc,'heat','EffHeatSp');show(setpoints,calc,'sp','KnobOffset');
  const cp=add('Pid',cool,3,3,'CoolingPid',{bandPar:4,tiPar:900,operationPar:0}),heatOn=add('GreaterThan',cool,3,16,'HeatingOn',{inBPar:2,hystPar:2}),min=add('BinarySelect',cool,21,16,'MinAirflow',{inA1Par:150,inA2Par:300}),max=add('BacnetNumericValue',cool,21,23,'MaxAirflow',{defaultValue:900}),fc=add('FlowControl',cool,39,4,'AirflowLoop',{motor:90}),dc=add('BacnetNumericOutput',cool,57,4,'DamperCmd');
  link(temp,'out',cp,'cv');link(calc,'cool',cp,'sp');link(cp,'out',fc,'cmd');link(flow,'out',fc,'sensed');link(heatOn,'out',min,'select');link(min,'out',fc,'min');link(max,'out',fc,'max');link(fc,'damper',dc,'in15');link(dc,'out',t.UIO_5,'in');
  show(cool,cp,'cv','RoomTemp');show(cool,cp,'sp','EffCoolSp');show(cool,fc,'sensed','Airflow');show(cool,heatOn,'inA','HeatDemand');show(cool,dc,'out','DamperCmd');
  const hp=add('Pid',heat,3,3,'HeatingPid',{bandPar:4,tiPar:900,operationPar:1}),hl=add('Limit',heat,21,4,'HeatLimit',{lowPar:0,highPar:100}),vc=add('BacnetNumericOutput',heat,39,3,'ReheatValveCmd');
  link(temp,'out',hp,'cv');link(calc,'heat',hp,'sp');link(hp,'out',hl,'in');link(hl,'out',vc,'in15');link(vc,'out',t.UIO_6,'in');link(hl,'out',heatOn,'inA');
  show(heat,hp,'cv','RoomTemp');show(heat,hp,'sp','EffHeatSp');show(heat,vc,'out','ReheatValveCmd');show(heat,hl,'out','HeatDemand');
  return k.p;
 }
 // `hand` is what the example starts with on the I/O tab.
 const temp=value=>({kind:'temp',value}),examples=[{id:'cooling',label:'Room cooling with a Pid',make:cooling,hand:{'UIO-1':temp(75)}},{id:'reheat',label:'VAV with airflow control and reheat',make:reheat,hand:{'UIO-1':temp(75),'UIO-3':temp(58),'UIO-4':{kind:'contact',value:1},FLOW:{kind:'flow',value:300}}}];
 return {empty,examples};
})();

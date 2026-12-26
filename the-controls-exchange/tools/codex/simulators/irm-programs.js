// The programs that come with the IRM simulator: an empty controller, the exercise starter and two finished examples.
const IrmPrograms=(()=>{
 const G=15;
 function builder(title,model='uio'){
  const p={tool:IRM.id,v:1,title,model,seq:0,blocks:[],links:[]};
  const add=(type,sheet,cx,cy,name,params,extra)=>{const b=SimEngine.addBlock(IRM,p,type,sheet?.id||sheet,cx*G,cy*G,name,params);Object.assign(b,extra);return b;};
  const link=(a,out,b,inp)=>SimEngine.addLink(IRM,p,[a.id,out],[b.id,inp]);
  return {p,add,link};
 }
 // The terminals that come with the selected controller, as the tool creates them.
 function terminals(k,model,set={}){
  const t={};
  t.pin=k.add('ServicePinTerminal','io',2,2,'Service Pin_1');
  if(model==='unitary'){
   for(let n=1;n<=8;n++)t[(n<5?'ro':'ssr')+(n<5?n:n-4)]=k.add('BoTerminal','io',17,2+(n-1)*8,(n<5?'RO_':'SSR_')+(n<5?n:n-4),{pin:n});
   for(let n=1;n<=16;n++)t['uio'+n]=k.add('UioTerminal','io',n<9?32:47,2+((n-1)%8)*13,'UIO_'+n,{pin:n,...set['uio'+n]});
   return t;
  }
  if(model==='compact'){
   for(let n=1;n<=4;n++)t['ui'+n]=k.add('UiTerminal','io',2,7+(n-1)*6,'UI_'+n,{pin:n,...set['ui'+n]});
   for(let n=1;n<=3;n++)t['ro'+n]=k.add('BoTerminal','io',17,2+(n-1)*8,'RO_'+n,{pin:n});
   for(let n=1;n<=2;n++)t['ao'+n]=k.add('AoTerminal','io',32,2+(n-1)*8,'AO_'+n,{pin:n,...set['ao'+n]});
   t.flow=k.add('FlowSensor','io',32,18,'Flow Sensor_1');t.act=k.add('ActuatorPositionFeedback','io',32,26,'Actuator Pos_1');
  }else{
   for(let n=1;n<=4;n++)t['ro'+n]=k.add('BoTerminal','io',2,7+(n-1)*8,'RO_'+n,{pin:n});
   for(let n=1;n<=7;n++)t['uio'+n]=k.add('UioTerminal','io',n<5?17:32,n<5?2+(n-1)*13:2+(n-5)*13,'UIO_'+n,{pin:n,...set['uio'+n]});
   t.flow=k.add('FlowSensor','io',47,2,'Flow Sensor_1');t.act=k.add('ActuatorPositionFeedback','io',47,10,'Actuator Pos_1');
  }
  return t;
 }
 const AI20={typePar:2,charPar:33},KNOB={typePar:2,charPar:38},OCC={typePar:0,charPar:1},AO10={typePar:3,charPar:1};
 function empty(model='uio'){const k=builder('Untitled program',model);terminals(k,model);return k.p;}
 function cooling(done){
  const k=builder(done?'Room cooling with a Pid':'Exercise: cool a room with a Pid'),t=terminals(k,'uio',{uio1:AI20,uio5:AO10});
  const temp=k.add('BacnetNumericInput','periodic',3,4,'RoomTemp'),sp=k.add('BacnetNumericValue','periodic',3,14,'RoomSetpoint',{defaultValue:72}),out=k.add('BacnetNumericOutput','periodic',35,10,'DamperCmd');
  k.link(t.uio1,'out',temp,'in');k.link(out,'out',t.uio5,'in');
  if(done){const pid=k.add('Pid','periodic',19,4,'CoolingPid',{bandPar:4,tiPar:600,operationPar:0});k.link(temp,'out',pid,'cv');k.link(sp,'out',pid,'sp');k.link(pid,'out',out,'in15');SimEngine.reorder(k.p,pid.id,3);}
  else k.p.exercise='cool-a-room';
  return k.p;
 }
 // A pressure independent VAV box with reheat, laid out in folders the way larger IRM programs are.
 function reheat(){
  const k=builder('VAV with airflow control and reheat'),t=terminals(k,'uio',{uio1:AI20,uio2:KNOB,uio3:AI20,uio4:OCC,uio5:AO10,uio6:AO10});
  const {add,link}=k,folder=(cx,cy,name)=>add('IrmFolder','periodic',cx,cy,name),show=(f,b,slot,label)=>f.expose.push([b.id,slot,label]);
  const inputs=folder(3,4,'Inputs'),setpoints=folder(21,4,'Setpoints'),cool=folder(39,3,'Cooling'),heat=folder(39,15,'Heating');
  const temp=add('BacnetNumericInput',inputs,3,3,'RoomTemp'),duct=add('BacnetNumericInput',inputs,3,11,'DischargeTemp'),flow=add('BacnetNumericInput',inputs,3,19,'Airflow'),knob=add('LinearGraph',inputs,21,3,'KnobOffset',{x1Par:0,y1Par:-3,x2Par:100,y2Par:3});
  link(t.uio1,'out',temp,'in');link(t.uio3,'out',duct,'in');link(t.flow,'flow',flow,'in');link(t.uio2,'out',knob,'in');
  show(inputs,temp,'out','RoomTemp');show(inputs,flow,'out','Airflow');show(inputs,knob,'out','KnobOffset');
  const occ=add('BacnetBooleanInput','event',3,4,'OccSensor'),hold=add('TimeDelay','event',21,4,'OffDelay15min',{operation:2,presetPar:900}),num=add('BinaryToNumeric','event',39,4,'SensorState',{valueFalsePar:1,valueTruePar:0,valueNullPar:255}),week=add('EnumSchedule','event',3,16,'OccSchedule'),arb=add('OccupancyArbitrator','event',57,8,'Occupancy');
  link(t.uio4,'out',occ,'in');link(occ,'out',hold,'in');link(hold,'out',num,'in');link(num,'out',arb,'sensor');link(week,'current',arb,'schedule');SimEngine.reorder(k.p,week.id,1);
  const calc=add('TemperatureSetpointCalculator',setpoints,3,3,'ZoneSetpoints',{occCoolPar:74,occHeatPar:70,stbyCoolPar:77,stbyHeatPar:67,unoccCoolPar:85,unoccHeatPar:60,heatRatePar:4,coolRatePar:4});
  const showCool=add('BacnetNumericValue',setpoints,21,3,'EffCoolSp'),showHeat=add('BacnetNumericValue',setpoints,21,11,'EffHeatSp');
  link(arb,'eff',calc,'state');link(week,'next',calc,'next');link(week,'toNext',calc,'tuncos');link(arb,'override',calc,'override');link(knob,'out',calc,'sp');link(calc,'cool',showCool,'in');link(calc,'heat',showHeat,'in');
  show(setpoints,calc,'cool','EffCoolSp');show(setpoints,calc,'heat','EffHeatSp');show(setpoints,calc,'sp','KnobOffset');
  const cp=add('Pid',cool,3,3,'CoolingPid',{bandPar:4,tiPar:900,operationPar:0}),heatOn=add('GreaterThan',cool,3,16,'HeatingOn',{inBPar:2,hystPar:2}),min=add('BinarySelect',cool,21,16,'MinAirflow',{inA1Par:150,inA2Par:300}),max=add('BacnetNumericValue',cool,21,23,'MaxAirflow',{defaultValue:900}),fc=add('FlowControl',cool,39,4,'AirflowLoop',{motor:90}),dc=add('BacnetNumericOutput',cool,57,4,'DamperCmd');
  link(temp,'out',cp,'cv');link(calc,'cool',cp,'sp');link(cp,'out',fc,'cmd');link(flow,'out',fc,'sensed');link(heatOn,'out',min,'select');link(min,'out',fc,'min');link(max,'out',fc,'max');link(fc,'damper',dc,'in15');link(dc,'out',t.uio5,'in');
  show(cool,cp,'cv','RoomTemp');show(cool,cp,'sp','EffCoolSp');show(cool,fc,'sensed','Airflow');show(cool,heatOn,'inA','HeatDemand');show(cool,dc,'out','DamperCmd');
  const hp=add('Pid',heat,3,3,'HeatingPid',{bandPar:4,tiPar:900,operationPar:1}),hl=add('Limit',heat,21,4,'HeatLimit',{lowPar:0,highPar:100}),vc=add('BacnetNumericOutput',heat,39,3,'ReheatValveCmd');
  link(temp,'out',hp,'cv');link(calc,'heat',hp,'sp');link(hp,'out',hl,'in');link(hl,'out',vc,'in15');link(vc,'out',t.uio6,'in');link(hl,'out',heatOn,'inA');
  show(heat,hp,'cv','RoomTemp');show(heat,hp,'sp','EffHeatSp');show(heat,vc,'out','ReheatValveCmd');show(heat,hl,'out','HeatDemand');
  return k.p;
 }
 const examples=[{id:'cooling',label:'Room cooling with a Pid',about:'Five blocks: a sensor, a setpoint, a Pid and a damper.',make:()=>cooling(true)},{id:'reheat',label:'VAV with airflow control and reheat',about:'Folders with composite slots, a schedule, an airflow loop and a hot water valve.',make:reheat}];

 // The guided exercise. Each step looks at the program (p), the running controller (c) and the zone (z).
 const find=(p,name)=>p.blocks.find(b=>b.name===name),pidOf=p=>p.blocks.find(b=>b.type==='Pid'),linked=(p,a,out,b,inp)=>!!a&&!!b&&p.links.some(l=>l.from[0]===a.id&&l.from[1]===out&&l.to[0]===b.id&&l.to[1]===inp);
 const value=(b,id)=>b?(Object.hasOwn(b.params,id)?b.params[id]:SimEngine.slotOf(IRM.blocks[b.type],id).def):undefined;
 const close=x=>Math.abs(x.z.room-(x.c.output(find(x.p,'RoomSetpoint')?.id,'out')??-99))<=1;
 const exercise={id:'cool-a-room',title:'Cool a room with a Pid',intro:'The room is at 76 °F and the setpoint is 72 °F. The sensor, the setpoint and the damper are already on the sheet. Add the control loop between them.',make:()=>cooling(false),steps:[
  {text:'Open Periodic program. In the palette, open ControlLoop and drag a Pid between RoomTemp and DamperCmd.',done:x=>!!pidOf(x.p)},
  {text:'Drag from RoomTemp Out to Controlled Value on the Pid.',done:x=>linked(x.p,find(x.p,'RoomTemp'),'out',pidOf(x.p),'cv')},
  {text:'Drag from RoomSetpoint Out to Setpoint on the Pid.',done:x=>linked(x.p,find(x.p,'RoomSetpoint'),'out',pidOf(x.p),'sp')},
  {text:'Drag from the Pid Out to In15 on DamperCmd.',done:x=>linked(x.p,pidOf(x.p),'out',find(x.p,'DamperCmd'),'in15')},
  {text:'Double-click the Pid. Set Proportional Band Par to 4 and Integral Time Par to 600, leave Operation Par on Direct, and press Save.',done:x=>{const b=pidOf(x.p);return !!b&&value(b,'bandPar')===4&&value(b,'tiPar')===600&&value(b,'operationPar')===0;}},
  {text:'Teach the program to the controller. The yellow triangles go away.',done:x=>x.inSync&&!!pidOf(x.c.program)},
  {text:'Press 10x or 60x and watch the room cool. Hold it within 1 °F of the setpoint for 10 minutes of controller time.',hold:600,done:x=>x.inSync&&!!pidOf(x.p)&&close(x)},
  {text:'On the Zone panel, raise the heat gain to 10,000 BTU/h. The Pid opens the damper further and brings the room back within 1 °F for 10 minutes.',hold:600,done:x=>x.z.set.load>=10000&&close(x)}]};
 return {empty,examples,exercise,terminals};
})();

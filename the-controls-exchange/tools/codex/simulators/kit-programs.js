// The Examples palette of the KitControl simulator: ready-made folders to drop on a wire sheet and take apart.
// put(type, name, column, row, settings) places a block. Settings of an input start with "=". to(...) links "Block.slot" pairs. ext(...) adds an extension to a point.
const KitPrograms=(()=>{
 const LIB=KIT,F={units:'°F'},SP={units:'°F',fmin:55,fmax:90},PCT={units:'%',fmin:0,fmax:100},ONOFF={trueText:'On',falseText:'Off'},WEEK=(from,to,v,off)=>JSON.stringify({w:[1,2,3,4,5].map(d=>[d,from*60,to*60,v]),s:[],v:off});
 const list=[
  {id:'fan',name:'Fan With Proof Alarm',help:'The fan starts from a command. If the status does not follow within 30 seconds, an alarm turns on.',make({put,to}){
   put('BooleanWritable','FanCommand',0,0,{...ONOFF,'=fallback':0});put('BooleanPoint','FanStatus',0,8,{...ONOFF,first:0});put('Not','NoStatus',1,8);put('And','Mismatch',2,2);put('BooleanDelay','ProofDelay',3,2,{'=onDelay':30});put('BooleanWritable','FanAlarm',4,2,{trueText:'Alarm',falseText:'Normal'});
   to('FanStatus.out','NoStatus.in','FanCommand.out','Mismatch.inA','NoStatus.out','Mismatch.inB','Mismatch.out','ProofDelay.in','ProofDelay.out','FanAlarm.in16');}},
  {id:'econ',name:'Economizer Enable',help:'The economizer opens when the fan runs and the outdoor air is cooler than the return air. It locks out below 30 °F.',make({put,to}){
   put('NumericPoint','OutdoorTemp',0,0,{...F,first:58});put('NumericPoint','ReturnTemp',0,5,{...F,first:74});put('BooleanPoint','FanStatus',0,10,{...ONOFF,first:1});put('OutsideAirOptimization','FreeCooling',1,0,{'=lowLimit':30,'=threshold':2});put('And','Enable',2,2);put('BooleanWritable','EconomizerEnable',3,2,{trueText:'Enabled',falseText:'Disabled'});
   to('OutdoorTemp.out','FreeCooling.outTemp','ReturnTemp.out','FreeCooling.inTemp','FreeCooling.freeCooling','Enable.inA','FanStatus.out','Enable.inB','Enable.out','EconomizerEnable.in16');}},
  {id:'reset',name:'Hot Water Reset',help:'Colder outside means hotter water: 180 °F at 10 °F outside, down to 120 °F at 60 °F.',make({put,to}){
   put('NumericPoint','OutdoorTemp',0,0,{...F,first:35});put('Reset','HwReset',1,0,{...F,'=inputLowLimit':10,'=inputHighLimit':60,'=outputLowLimit':180,'=outputHighLimit':120});put('NumericWritable','HwSetpoint',2,0,{units:'°F',fmin:100,fmax:200});to('OutdoorTemp.out','HwReset.inA','HwReset.out','HwSetpoint.in16');}},
  {id:'cool',name:'Cooling Loop',help:'A direct acting LoopPoint opens the chilled water valve as the room gets warmer. With the fan off, the valve closes.',make({put,to}){
   put('BooleanPoint','FanStatus',0,0,{...ONOFF,first:1});put('NumericPoint','SpaceTemp',0,5,{...F,first:74});put('NumericWritable','SpaceSetpoint',0,10,{...SP,'=fallback':72});put('LoopPoint','CoolingLoop',1,3,{units:'%','=proportionalConstant':20,'=integralConstant':0.5});put('NumericWritable','ChwValve',2,3,PCT);
   to('FanStatus.out','CoolingLoop.loopEnable','SpaceTemp.out','CoolingLoop.controlledVariable','SpaceSetpoint.out','CoolingLoop.setpoint','CoolingLoop.out','ChwValve.in16');}},
  {id:'heat',name:'Heating Thermostat',help:'A Tstat turns the heater on below the setpoint and off above it. The heater stays on for at least 2 minutes.',make({put,to}){
   put('NumericPoint','SpaceTemp',0,0,{...F,first:70});put('NumericWritable','HeatSetpoint',0,5,{...SP,'=fallback':70});put('Tstat','HeatStat',1,1,{action:1,'=diff':2});put('BooleanWritable','Heater',2,1,{...ONOFF,minActive:120,minInactive:60});
   to('SpaceTemp.out','HeatStat.cv','HeatSetpoint.out','HeatStat.sp','HeatStat.out','Heater.in16');}},
  {id:'pumps',name:'Lead Lag Pumps',help:'Two pumps share the run time. The pump with the least run time starts, and after an hour the other one takes over.',make({put,to,ext}){
   put('BooleanWritable','PumpCall',0,3,{...ONOFF,'=fallback':0});put('LeadLagRuntime','PumpRotation',1,3,{'=maxRuntime':3600});put('BooleanWritable','Pump1',2,0,ONOFF);put('BooleanWritable','Pump2',2,8,ONOFF);ext('Pump1','DiscreteTotalizerExt','Runtime');ext('Pump2','DiscreteTotalizerExt','Runtime');
   to('PumpCall.out','PumpRotation.in','PumpRotation.outA','Pump1.in16','PumpRotation.outB','Pump2.in16','Pump1/Runtime.elapsedActiveTime','PumpRotation.runtimeA','Pump2/Runtime.elapsedActiveTime','PumpRotation.runtimeB');}},
  {id:'stages',name:'Four Stage Cooling',help:'A loop calculates how much cooling is needed, and SequenceLinear turns it into four stages with 2 minutes between them.',make({put,to}){
   put('NumericPoint','SupplyTemp',0,0,{...F,first:58});put('NumericWritable','SupplySetpoint',0,5,{units:'°F',fmin:45,fmax:75,'=fallback':55});put('LoopPoint','CoolingDemand',1,0,{units:'%','=proportionalConstant':10,'=integralConstant':0.2});put('SequenceLinear','Stages',2,0,{numberOutputs:4,onDelay:120,offDelay:60});
   to('SupplyTemp.out','CoolingDemand.controlledVariable','SupplySetpoint.out','CoolingDemand.setpoint','CoolingDemand.out','Stages.in');['A','B','C','D'].forEach((l,k)=>{put('BooleanWritable','Stage'+(k+1),3,k*8,{...ONOFF,minActive:180,minInactive:180});to('Stages.out'+l,'Stage'+(k+1)+'.in16');});}},
  {id:'occ',name:'Occupied Setpoint',help:'A schedule picks the setpoint: 72 °F from 8 to 5 on weekdays, 80 °F the rest of the time.',make({put,to}){
   put('BooleanSchedule','Occupancy',0,0,{trueText:'Occupied',falseText:'Unoccupied',plan:WEEK(8,17,1,0)});put('NumericConst','OccupiedSp',0,8,{...F,value:72});put('NumericConst','UnoccupiedSp',0,13,{...F,value:80});put('NumericSwitch','PickSetpoint',1,2,F);put('NumericWritable','ActiveSetpoint',2,2,SP);
   to('Occupancy.out','PickSetpoint.inSwitch','OccupiedSp.out','PickSetpoint.inTrue','UnoccupiedSp.out','PickSetpoint.inFalse','PickSetpoint.out','ActiveSetpoint.in16');}},
  {id:'split',name:'Heating Cooling Split',help:'One loop runs two valves. The first half of its output closes the heating valve, the second half opens the cooling valve.',make({put,to}){
   put('NumericPoint','SupplyTemp',0,0,{...F,first:60});put('NumericWritable','SupplySetpoint',0,5,{units:'°F',fmin:45,fmax:95,'=fallback':60});put('LoopPoint','SupplyLoop',1,1,{units:'%','=proportionalConstant':5,'=integralConstant':0.2,'=bias':50});put('Reset','HeatHalf',2,0,{units:'%','=inputLowLimit':0,'=inputHighLimit':50,'=outputLowLimit':100,'=outputHighLimit':0});put('Reset','CoolHalf',2,9,{units:'%','=inputLowLimit':50,'=inputHighLimit':100,'=outputLowLimit':0,'=outputHighLimit':100});put('NumericWritable','HeatingValve',3,0,PCT);put('NumericWritable','CoolingValve',3,9,PCT);
   to('SupplyTemp.out','SupplyLoop.controlledVariable','SupplySetpoint.out','SupplyLoop.setpoint','SupplyLoop.out','HeatHalf.inA','SupplyLoop.out','CoolHalf.inA','HeatHalf.out','HeatingValve.in16','CoolHalf.out','CoolingValve.in16');}},
  {id:'runtime',name:'Filter Change Reminder',help:'The totalizer counts how long the fan ran. After 2000 hours its alarm asks for a filter change.',make({put,to,ext}){
   put('BooleanWritable','SupplyFan',0,0,{...ONOFF,'=fallback':1});ext('SupplyFan','DiscreteTotalizerExt','Runtime');ext('SupplyFan','ElapsedActiveTimeAlarmExt','FilterAlarm',{'=limit':7.2e6,text:'Change the filter'});put('StatusDemux','FanFlags',1,0);put('BooleanWritable','ChangeFilter',2,0,{trueText:'Change filter',falseText:'OK'});to('SupplyFan.out','FanFlags.inBoolean','FanFlags.alarm','ChangeFilter.in16');}},
  {id:'override',name:'Forgotten Override',help:'StatusDemux sees the override on the damper. After an hour the alarm turns on, so nobody forgets it.',make({put,to}){
   put('NumericWritable','OaDamper',0,0,{...PCT,'=fallback':20});put('StatusDemux','DamperFlags',1,0);put('BooleanDelay','OneHour',2,1,{'=onDelay':3600});put('BooleanWritable','OverrideAlarm',3,1,{trueText:'Alarm',falseText:'Normal'});to('OaDamper.out','DamperFlags.inNumeric','DamperFlags.overridden','OneHour.in','OneHour.out','OverrideAlarm.in16');}},
  {id:'optimum',name:'Optimum Start',help:'The unit starts early enough to be warm at 8:00. A colder room starts earlier.',make({put,to}){
   put('BooleanSchedule','Occupancy',0,0,{trueText:'Occupied',falseText:'Unoccupied',plan:WEEK(8,17,1,0)});put('NumericPoint','SpaceTemp',0,8,{...F,first:62});put('OptimizedStartStop','OptimumStart',1,0,{'=lowerLimit':70,'=upperLimit':74,runHeat:10,stopEnable:0});put('Or','RunUnit',2,1);put('BooleanWritable','UnitEnable',3,1,ONOFF);
   to('Occupancy.out','OptimumStart.scheduleStatus','Occupancy.nextTime','OptimumStart.nextTime','Occupancy.nextValue','OptimumStart.nextValue','SpaceTemp.out','OptimumStart.spaceTemp','Occupancy.out','RunUnit.inA','OptimumStart.startCommand','RunUnit.inB','RunUnit.out','UnitEnable.in16');}},
  {id:'average',name:'Average Room Temperature',help:'The average of four rooms. A broken sensor drops out by itself, because its status is not ok.',make({put,to}){
   [71,73,72,76].forEach((v,k)=>put('NumericPoint','Room'+(k+1),0,k*5,{...F,first:v}));put('Average','AverageTemp',1,2,F);put('Maximum','WarmestRoom',1,11,F);put('NumericWritable','ZoneTemp',2,2,F);['A','B','C','D'].forEach((l,k)=>to('Room'+(k+1)+'.out','AverageTemp.in'+l,'Room'+(k+1)+'.out','WarmestRoom.in'+l));to('AverageTemp.out','ZoneTemp.in16');}},
  {id:'hilimit',name:'High Temperature Alarm',help:'An alarm extension inside the point. It waits a minute, and it clears 2 °F below the limit.',make({put,to,ext}){
   put('NumericPoint','ServerRoom',0,0,{...F,first:72});ext('ServerRoom','OutOfRangeAlarmExt','HighTemp',{'=highLimit':85,'=lowLimit':50,'=deadband':2,timeDelay:60,text:'Server room is too warm'});put('StatusDemux','Flags',1,0);put('BooleanWritable','AlarmLight',2,0,ONOFF);to('ServerRoom.out','Flags.inNumeric','Flags.alarm','AlarmLight.in16');}}
 ];
 // The clip of an example: one Folder with everything inside, ready for wb.pour.
 const made=new Map();
 function clip(i){
  if(made.has(i.id))return made.get(i.id);const p={tool:LIB.id,v:1,title:i.name,seq:0,blocks:[],links:[]},add=(...a)=>SimEngine.addBlock(LIB,p,...a),top=add('Folder','logic',30,30,i.name),by=new Map();
  i.make({put(type,name,col,row,params={}){by.set(name,add(type,top.id,30+col*270,30+row*15,name,params));},ext(host,type,name,params={}){by.set(host+'/'+name,add(type,by.get(host).id,30,30+SimEngine.inside(p,by.get(host).id).length*120-120,name,params));},
   to(...pairs){for(let k=0;k<pairs.length;k+=2){const end=t=>{const at=t.lastIndexOf('.');return [by.get(t.slice(0,at)).id,t.slice(at+1)];};SimEngine.addLink(LIB,p,end(pairs[k]),end(pairs[k+1]));}}});
  const c={top:[top.id],blocks:p.blocks,links:p.links};made.set(i.id,c);return c;
 }
 return {list,clip};
})();

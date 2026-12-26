// The practice zone: one room, a VAV box with reheat, and what is wired to each controller terminal.
const VavZone=(()=>{
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 // pin -> device. The UIO controller and the compact controller serve the same VAV box.
 const WIRING={
  uio:{'UIO-1':'room','UIO-2':'knob','UIO-3':'discharge','UIO-4':'occupancy','UIO-5':'damper','UIO-6':'valve','RO-1':'stage1','RO-2':'stage2','RO-3':'valveOpen','RO-4':'valveClose',AC1:'damperOpen',AC2:'damperClose'},
  compact:{'UI-1':'room','UI-2':'knob','UI-3':'discharge','UI-4':'occupancy','AO-1':'damper','AO-2':'valve','RO-1':'stage1','RO-2':'stage2',AC1:'damperOpen',AC2:'damperClose'},
  unitary:{}};
 const DEVICES={room:['Room temperature sensor','20k thermistor: AnalogInput, NTC20K'],knob:['Setpoint knob on the wall module','10k knob: AnalogInput, SetPT10KCharacteristic, reads 0 to 100'],discharge:['Discharge air sensor','20k thermistor: AnalogInput, NTC20K'],occupancy:['Occupancy sensor','Dry contact, closed when someone is there: BinaryInput, BinaryDirectDryCt'],
  damper:['Damper actuator','0 to 10 V, 90 s stroke: AnalogOutput, Direct 0..10 Volt'],valve:['Hot water reheat valve','0 to 10 V, 60 s stroke: AnalogOutput, Direct 0..10 Volt'],stage1:['Electric heat, stage 1','Relay'],stage2:['Electric heat, stage 2','Relay'],valveOpen:['Floating reheat valve, open','Relay, 90 s stroke'],valveClose:['Floating reheat valve, close','Relay, 90 s stroke'],
  damperOpen:['Built-in damper actuator, open','Used by a Floating block, 90 s stroke'],damperClose:['Built-in damper actuator, close','Used by a Floating block, 90 s stroke']};
 const FRESH={load:6000,supply:55,static:1,occupied:true,knob:50,sensor:'good',heat:'water'};
 class Zone{
  constructor(curves,settings={}){this.curves=curves;this.curve=curves[33];this.model='uio';this.set={...FRESH,...settings};this.servicePin=false;this.hand={};this.reset();}
  reset(room=76){Object.assign(this,{room,duct:this.set.supply,pos:0,valve:0,cfm:0,stages:0,out:{},time:0,trend:[]});this.sample();}
  release(){this.out={};}
  get wiring(){return WIRING[this.model]||WIRING.uio;}
  // A terminal can be taken over by hand on the I/O tab: a temperature, percent, volts or contact instead of the wired device.
  pin(device){return Object.keys(this.wiring).find(p=>this.wiring[p]===device);}
  read(pin){
   const by=this.hand[pin];if(by)return by.kind==='temp'?{ohms:(this.curves[by.curve]||this.curves[33]).ohms(by.value)}:by.kind==='knob'?{ohms:by.value*100}:by.kind==='volts'?{volts:by.value}:{ohms:by.value?0:Infinity};
   const device=this.wiring[pin];
   if(device==='room')return {ohms:this.set.sensor==='open'?Infinity:this.set.sensor==='short'?0:this.curve.ohms(this.room)};
   if(device==='discharge')return {ohms:this.curve.ohms(this.duct)};
   if(device==='knob')return {ohms:this.set.knob*100};
   if(device==='occupancy')return {ohms:this.set.occupied?0:Infinity};
   return {ohms:Infinity,volts:0};
  }
  write(pin,value){if(pin)this.out[pin]=value;}
  signal(device){const pin=this.pin(device);return pin?this.out[pin]:undefined;}
  flow(){return {cfm:this.cfm,pressure:(this.cfm/1015)**2};}
  damper(){return this.pos;}
  sample(){this.trend.push({t:this.time,room:this.room,cfm:this.cfm});if(this.trend.length>361)this.trend.shift();}
  step(dt){
   const s=this.set,go=(at,to,stroke)=>at+clamp(to-at,-100/stroke*dt,100/stroke*dt);
   const open=this.signal('damperOpen'),close=this.signal('damperClose');
   if(open!==undefined||close!==undefined)this.pos=clamp(this.pos+((open?1:0)-(close?1:0))*100/90*dt,0,100);else this.pos=go(this.pos,clamp((this.signal('damper')||0)*10,0,100),90);
   const x=this.pos/100,want=1000*x*(1.25-0.25*x)*Math.sqrt(Math.max(0,s.static));this.cfm+=(want-this.cfm)*Math.min(1,dt/3);
   if(s.heat==='floating')this.valve=clamp(this.valve+((this.signal('valveOpen')?1:0)-(this.signal('valveClose')?1:0))*100/90*dt,0,100);
   else if(s.heat==='water')this.valve=go(this.valve,clamp((this.signal('valve')||0)*10,0,100),60);else this.valve=go(this.valve,0,60);
   // Electric heat has an airflow switch: no heat under 100 CFM.
   this.stages=s.heat==='electric'&&this.cfm>=100?(this.signal('stage1')?1:0)+(this.signal('stage2')?1:0):0;
   const air=Math.max(this.cfm,1),rise=this.valve/100*(140-s.supply)*(1-Math.exp(-300/Math.max(air,20)))+this.stages*8530/(1.08*Math.max(air,100));
   this.duct+=((this.cfm>5?s.supply+rise:this.room)-this.duct)*Math.min(1,dt/30);
   this.room=clamp(this.room+(s.load+1.08*this.cfm*(this.duct-this.room))/800/3600*dt,30,130);
   this.time+=dt;if(Math.round(this.time*2)%10===0)this.sample();
  }
 }
 return {Zone,WIRING,DEVICES,FRESH};
})();

// The test bench: the visitor plays the part of everything wired to the controller. Inputs are set by hand, outputs are only watched.
const IrmBench=(()=>{
 const START={temp:72,knob:50,volts:5,amps:12,ohms:100,contact:0,flow:0},LIMIT={temp:[-40,250],knob:[0,100],volts:[0,10],amps:[0,20],ohms:[0,10000],contact:[0,1],flow:[0,5000]};
 // What the selected characteristic expects on the terminal.
 const kindOf=k=>k==='contact'?'contact':k===1||k===3?'volts':k===8||k===9?'amps':k===2?'ohms':k===38?'knob':k>=32&&k<=44&&k!==35?'temp':'';
 class Bench{
  constructor(curves){this.curves=curves;this.hand={};this.reset();}
  reset(){this.out={};this.pos=0;this.servicePin=false;}
  release(){this.out={};}
  // The value set for a terminal. A terminal nobody touched yet starts at a normal reading for its kind.
  at(pin,kind){const by=this.hand[pin];return by?.kind===kind?by:{kind,value:START[kind],state:'good'};}
  set(pin,kind,change){const by={...this.at(pin,kind),...change},[lo,hi]=LIMIT[kind];by.value=Math.max(lo,Math.min(hi,by.value));this.hand[pin]=by;return by;}
  read(pin,k){
   const kind=kindOf(k);if(!pin||!kind)return {ohms:Infinity,volts:0};const by=this.at(pin,kind);
   if(kind==='contact')return {ohms:by.value?0:Infinity};if(kind==='volts')return {volts:by.state==='good'?by.value:0};if(kind==='amps')return {amps:by.value};if(kind==='ohms')return {ohms:by.value};
   if(by.state==='open')return {ohms:Infinity};if(by.state==='short')return {ohms:0};return {ohms:kind==='knob'?by.value*100:this.curves[k].ohms(by.value)};
  }
  write(pin,value){if(pin)this.out[pin]=value;}
  flow(){const cfm=this.at('FLOW','flow').value;return {cfm,pressure:(cfm/1015)**2};}
  damper(){return this.pos;}
  // The built-in actuator of a VAV controller turns 0 to 100 % in 90 seconds.
  step(dt){this.pos=Math.max(0,Math.min(100,this.pos+((this.out.AC1?1:0)-(this.out.AC2?1:0))*100/90*dt));}
  // Accept only what this bench writes itself.
  load(raw){this.hand={};this.loads=(this.loads||0)+1;if(raw&&typeof raw==='object')for(const [pin,v]of Object.entries(raw))if(/^([A-Z]{2,3}-\d{1,2}|FLOW)$/.test(pin)&&Object.hasOwn(START,v?.kind)&&Number.isFinite(v.value))this.set(pin,v.kind,{value:v.value,state:/^(open|short)$/.test(v.state)?v.state:'good'});}
 }
 return {Bench,kindOf,LIMIT};
})();

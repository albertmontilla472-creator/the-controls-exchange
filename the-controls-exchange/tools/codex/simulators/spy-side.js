// The I/O tab of the Spyder simulator: what the sensors, the network and the wall modules send, and what the outputs do. The visitor plays the building.
const SpyBench=(()=>{
 const {sensors,units,unit}=SpyModels,LIB=SPY,temp=(f,u)=>u===0?f:Math.round(LIB.fromC(LIB.toC(f,0),u)*10)/10;
 const param=(b,id)=>Object.hasOwn(b.params,id)?b.params[id]:LIB.blocks[b.type].slots.find(s=>s.id===id)?.def;
 // Where an input starts, and how far its slider goes.
 function first(b){
  if(b.type==='SBusWallModule')return {v:0,temp:72,hum:45,co2:600,sp:72,occ:255,fan:0};if(b.type==='BinaryInput')return {v:0};if(b.type==='NetworkInput')return {v:param(b,'value')};
  const cat=param(b,'cat'),s=sensors[param(b,'type')];if(LIB.isTemp(cat))return {v:temp(72,param(b,'unit'))};if(s.count||s.sig==='pressure')return {v:s.count?0:0.25};
  const name=units[cat][0];if(name==='Concentration')return {v:600};const [lo,hi]=range(b);return {v:Math.round((lo+hi)*50)/100};
 }
 function range(b){const cat=param(b,'cat'),u=param(b,'unit');if(LIB.isTemp(cat))return [temp(30,u),temp(130,u)];const name=units[cat]?.[0],s=b.type==='ModulatingInput'?sensors[param(b,'type')]:null;if(name==='Percentage')return [0,100];if(s?.table){const t=LIB.table(param(b,'table')).map(p=>p[1]);if(t.length)return [Math.min(...t),Math.max(...t)];}if(s?.edit){const a=[param(b,'outLow'),param(b,'outHigh')];return [Math.min(...a),Math.max(...a)];}if(s?.out)return [...s.out];return {'Volumetric Flow':[0,2000],Pressure:[0,5],Concentration:[0,2000],Time:[0,3600],Enthalpy:[0,50]}[name]||[0,100];}
 return {first,range,param,unitOf:b=>unit(param(b,'cat'),param(b,'unit'))};
})();
const SpySide=(wb,x,side)=>{
 const {h,icon}=Wb,{sensors}=SpyModels,LIB=SPY,{param,range,unitOf}=SpyBench,{card,dial,pick,hold,live}=side;
 const at=b=>x.bench[b.id]??=SpyBench.first(b),set=(b,more)=>{Object.assign(at(b),more);wb.save();wb.tick();},go=b=>()=>{const mine=SimEngine.blockOf(wb.st.p,b.id);if(mine)wb.go(mine.sheet,mine.id,false);};
 const list=()=>(x.controller()?.program||wb.st.p).blocks,value=(b,slot,fn)=>live(h('output',{}),()=>{const c=x.controller();if(!c)return 'not running';const cell=c.cells.get(b.id);return cell?fn(slot==='in'?cell.s.value:cell.o[slot],cell):'not downloaded';});
 const text=(b,v)=>x.pointValue(b,v),num=(v,d)=>v===null||v===undefined?'nan':v.toFixed(d);
 function modulating(b){
  const e=at(b),p=x.fullParams(b),s=sensors[p.type],u=unitOf(b),[lo,hi]=range(b),wide=LIB.isTemp(p.cat)?[-100,600]:[Math.min(lo,-1e5),Math.max(hi,1e5)],states=s.sig==='sylk'?[['good','Sensor good'],['open','No communication']]:s.count||s.sig==='pressure'?null:[['good','Sensor good'],['open','Sensor open'],['short','Sensor shorted']];
  const signal=live(h('span',{}),()=>{if(e.st)return s.sig==='sylk'?'No communication':e.st==='open'?(s.sig==='ohms'?'Open circuit':'0 V'):s.sig==='ohms'?'0 ohms':'0 V';const v=LIB.signalOf(x.fullParams(b),e.v);return s.sig==='ohms'?Math.round(v)+' ohms':s.sig==='volts'?num(v,2)+' V':s.sig==='pressure'?'Built-in airflow sensor':s.sig==='sylk'?'Sylk bus':s.sig;});
  return card(p.pin&&p.pin!=='SYLK'&&p.pin!=='PRESSURE'?p.pin:null,b.name,go(b),value(b,'Out',v=>text(b,v)),h('p',{class:'dim'},s.label+', ',signal),h('div',{class:'hand'},dial(b.name,u[1],e.v,[lo,hi],(hi-lo)/100||1,v=>set(b,{v}),wide),states?pick(b.name+' sensor',states,e.st||'good',v=>set(b,{st:v==='good'?undefined:v})):null));
 }
 function binary(b){const e=at(b),p=x.fullParams(b),out=value(b,'Out',v=>text(b,v));return card(p.pin||null,b.name,go(b),out,h('div',{class:'hand'},p.momentary?hold('Hold the push button',v=>set(b,{v:v?1:0})):pick(b.name+' contact',[[0,'Contact open'],[1,'Contact closed']],e.v?1:0,v=>set(b,{v:+v}))));}
 function network(b){
  const setpoint=b.type==='NetworkSetpoint',u=unitOf(b),list=x.dialogs.enumOf(x.fullParams(b)),e=setpoint?{v:param(b,'value')}:at(b),put=v=>{if(setpoint){x.write(b.id,'value',v);wb.save();wb.tick();}else set(b,{v});},[lo,hi]=range(b),span=Math.max(hi,e.v??0);
  return card(null,b.name,go(b),value(b,'Out',v=>text(b,v)),h('div',{class:'hand'},list?.length?pick(b.name+' value',list,e.v,v=>put(+v)):dial(b.name,u[1],e.v??0,[Math.min(lo,e.v??0),span],(span-lo)/100||1,put,[-1e6,1e6]),setpoint||!param(b,'failDetect')?null:pick(b.name+' updates',[['good','Receiving updates'],['lost','No updates']],e.st?'lost':'good',v=>set(b,{st:v==='lost'?'lost':undefined}))));
 }
 function sbus(b){
  const e=at(b),p=x.fullParams(b),line=(on,label,unit,key,r,step)=>on?h('div',{class:'hand'},h('span',{class:'grow'},label),dial(b.name+' '+label,unit,e[key],r,step,v=>set(b,{[key]:v}))):null;
  return card(null,b.name,go(b),value(b,'Sensors.ROOMTEMP',v=>v===null?'nan':num(v,1)+' °F'),h('p',{class:'dim'},'S-Bus address '+p.address),line(true,'Temperature','°F','temp',[40,100],0.5),line(p.humidity,'Humidity','%','hum',[0,100],1),line(p.co2,'CO2','ppm','co2',[300,2000],10),line(p.setpoint,'Setpoint','°F','sp',[55,85],0.5),h('div',{class:'hand'},p.occ?pick(b.name+' override',LIB.OCC,e.occ,v=>set(b,{occ:+v})):null,p.fan?pick(b.name+' fan',[[0,'Auto'],[1,'On'],[2,'Low'],[3,'Med'],[4,'High']],e.fan,v=>set(b,{fan:+v})):null,pick(b.name+' connection',[['good','Connected'],['offline','Offline']],e.st||'good',v=>set(b,{st:v==='good'?undefined:v}))));
 }
 const sends=(b,c)=>{const o=c.s.sends;if(!o)return 'no terminal';if('on' in o)return o.on?'On':'Off';if('volts' in o)return num(o.pct,1)+' %, '+num(o.volts,2)+(o.amps?' mA':' V');if('pwm' in o)return num(o.pct,1)+' %, on '+num(o.pwm,1)+' of '+num(o.span,1)+' s';if('pos' in o)return num(o.pos,1)+' %'+(o.moving?o.moving>0?', opening':', closing':'');return num(o.pct,1)+' %';};
 const output=b=>{const p=x.fullParams(b),t=['Analog','Floating motor','PWM','Built-in actuator','Sylk actuator'][p.type];return card(p.pin&&!['SYLK','ACTUATOR'].includes(p.pin)?p.pin2?p.pin+', '+p.pin2:p.pin:null,b.name,go(b),value(b,'in',(v,c)=>sends(b,c)),b.type==='ModulatingOutput'?h('p',{class:'dim'},t):null);};
 const byPin=(a,b)=>String(param(a,'pin')||'~').localeCompare(String(param(b,'pin')||'~'),'en',{numeric:true})||a.name.localeCompare(b.name);
 function make(){
  const all=list(),of=(...t)=>all.filter(b=>t.includes(b.type)),ins=of('ModulatingInput','BinaryInput').sort(byPin),net=of('NetworkInput','NetworkSetpoint'),outs=of('ModulatingOutput','BinaryOutput').sort(byPin),nout=of('NetworkOutput'),wm=of('SBusWallModule'),sched=of('Schedule'),run=x.controller();
  const top=x.mode==='sim'?h('p',{class:'dim'},'Simulation. Set the inputs and watch the outputs.'):run?h('p',{class:'dim'},x.device()+' runs the program you downloaded'+(x.field.status==='Download Successful'?'.':'. The wire sheet has changed since then.')):null;
  if(!all.some(b=>LIB.blocks[b.type].point||LIB.blocks[b.type].builtIn))return [h('h2',{},'I/O'),h('p',{},'The program has no points yet.'),h('ol',{},h('li',{},'Drag a ModulatingInput from PhysicalPoints in the palette onto the wire sheet.'),h('li',{},'Add a function block, such as Pid, and a ModulatingOutput.'),h('li',{},'Drag from an output slot to an input slot to link them.'),h('li',{},'Press Simulate in the toolbar.')),h('div',{class:'buttons'},h('button',{type:'button',class:'main',onclick:()=>{wb.openPalette('tool','PhysicalPoints','ModulatingInput');if(Wb.small())wb.phone('palette');}},'Open PhysicalPoints'),h('button',{type:'button',onclick:()=>{wb.openPalette('lib','Application(s)','Application(s)');if(Wb.small())wb.phone('palette');}},'Ready-made applications'))];
  const start=run?null:h('div',{},h('p',{},'Press Simulate to run the program on the wire sheet, or download it to the practice controller.'),h('div',{class:'buttons'},h('button',{type:'button',class:'main',disabled:x.mode!=='eng',onclick:()=>x.simulate()},'Simulate'),h('button',{type:'button',disabled:x.busy(),onclick:()=>x.dialogs.download()},'Spyder Download…')));
  const part=(name,items)=>items.length?[h('h2',{},name),...items]:[];
  return [top,start,...part('Inputs',ins.map(b=>b.type==='BinaryInput'?binary(b):modulating(b))),...part('Wall modules',wm.map(sbus)),...part('From the network',net.map(network)),...part('Schedule',sched.map(b=>card(null,b.name,go(b),value(b,'CURRENT_STATE',v=>LIB.OCC.find(([n])=>n===v)?.[1]||'nan'),h('p',{class:'dim'},live(h('span',{}),()=>{const c=x.controller()?.cells.get(b.id);return c&&c.o.NEXT_STATE!==255&&c.o.NEXT_STATE!==undefined&&c.o.NEXT_STATE!==null?'Next: '+LIB.OCC.find(([n])=>n===c.o.NEXT_STATE)[1]+' in '+Wb.plural(Math.round(c.o.TUNCOS),'minute'):'No other event ahead';}))))),...part('Outputs',outs.map(output)),...part('To the network',nout.map(b=>card(null,b.name,go(b),value(b,'in',v=>text(b,v)))))];
 }
 const key=()=>x.mode+(x.controller()?1:0)+x.field.status+(x.controller()===x.field.ctl?x.field.stamp:x.sim?.stamp||'')+JSON.stringify([list().filter(b=>LIB.blocks[b.type].point||LIB.blocks[b.type].builtIn).map(b=>[b.id,b.name,b.type,{...b.params,value:b.type==='Constant'?0:undefined}])]);
 return {make,key};
};

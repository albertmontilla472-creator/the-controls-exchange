// The I/O tab of the KitControl simulator. The visitor plays the building: read-only points take the value and the status set here.
const KitBench=(()=>{
 const LIB=KIT,param=(b,id)=>Object.hasOwn(b.params,id)?b.params[id]:LIB.blocks[b.type].slots.find(s=>s.id===id)?.def;
 const SPAN={'°F':[0,130],'°C':[-20,60],'%':[0,100],'%RH':[0,100],'Δ°F':[-20,20],cfm:[0,2000],fpm:[0,2000],gpm:[0,500],'inH₂O':[0,5],psi:[0,100],Pa:[0,1000],kPa:[0,700],kW:[0,500],ppm:[0,2000],V:[0,10],mA:[4,20],Hz:[0,60]},START={'°F':72,'°C':22,'%RH':50,ppm:600};
 function range(b,v=0){const s=SPAN[param(b,'units')]||[0,100],a=param(b,'fmin')??s[0],z=param(b,'fmax')??s[1];return [Math.min(a,v),Math.max(z,v,a+1)];}
 function first(b){const t=LIB.blocks[b.type].reads,v=param(b,'first');if(t==='s')return {v:v||'',st:'ok'};return {v:v??(t==='n'?START[param(b,'units')]??0:0),st:'ok'};}
 const FLAG={ok:0,fault:KitEngine.F.fault,down:KitEngine.F.down,stale:KitEngine.F.stale,disabled:KitEngine.F.disabled,null:KitEngine.F.null,nan:0},STATES=[['ok','ok'],['fault','fault'],['down','down'],['stale','stale'],['disabled','disabled'],['null','null']];
 const send=(b,e)=>({v:e.st==='nan'?NaN:e.v,f:FLAG[e.st]||0});
 return {first,range,param,send,STATES,FLAG};
})();
const KitSide=(wb,x,side)=>{
 const {h,choice}=Wb,LIB=KIT,B=LIB.blocks,{param,range}=KitBench,{card,dial,pick,live}=side,{blockOf}=SimEngine;
 const at=b=>x.bench[b.id]??=KitBench.first(b),set=(b,more)=>{Object.assign(at(b),more);x.station.touch(b.id);wb.save();wb.tick();},go=b=>()=>{const m=blockOf(wb.st.p,b.id);if(m)wb.go(m.sheet,m.id,false);};
 const out=(b,slot='out')=>live(h('output',{}),()=>{const c=x.station.cells.get(b.id);return c?x.say(c,slot):'';}),texts=b=>[[1,param(b,'trueText')||'true'],[0,param(b,'falseText')||'false']],names=b=>LIB.range(param(b,'range'));
 // The right field for a value of type t.
 function field(b,t,v,put,label){
  if(t==='b')return pick(label,texts(b),v?1:0,n=>put(+n));if(t==='e'){const r=names(b);if(r.length)return pick(label,r,v,n=>put(+n));}
  if(t==='s'){const i=h('input',{type:'text',maxlength:60,'aria-label':label,spellcheck:'false'});i.value=v||'';Wb.on(i,'input',()=>put(i.value));return i;}
  const [lo,hi]=range(b,v??0);return dial(label,param(b,'units')||'',v??0,[lo,hi],t==='e'?1:(hi-lo)>20?0.5:(hi-lo)/100,put,[-1e6,1e6]);
 }
 const input=b=>{const e=at(b),t=B[b.type].reads,states=t==='n'?[...KitBench.STATES,['nan','nan']]:KitBench.STATES;return card(null,b.name,go(b),out(b),where(b),h('div',{class:'hand'},field(b,t,e.v,v=>set(b,{v}),b.name),pick(b.name+' status',states,e.st,st=>set(b,{st}))));};
 // The tab follows the wire sheet: it shows the points of the folder that is open, and of the folders in it.
 const within=(b,id)=>{for(let s=b.sheet;s;s=blockOf(wb.st.p,s)?.sheet)if(s===id)return true;return false;},where=b=>b.sheet===wb.st.sheet?null:h('p',{class:'dim'},blockOf(wb.st.p,b.sheet)?.name||'Logic');
 const linked=b=>wb.st.p.links.some(l=>l.to[0]===b.id&&/^in\d|^fallback$/.test(l.to[1]));
 function writable(b){
  const t=B[b.type].writable,free=!linked(b),v=param(b,'=fallback'),acts=h('button',{type:'button',onclick:e=>Wb.below(e,x.actions(blockOf(wb.st.p,b.id)))},'Actions');
  const mark=live(h('span',{}),()=>{const c=x.station.cells.get(b.id);if(!c)return '';const x0=c.o.out,o=c.o.overrideExpiration;return x0.lv?'In'+x0.lv+' is in control'+(x0.lv===8&&o&&!(o.f&KitEngine.F.null)?' until '+KitEngine.stamp(o.v):x0.lv===6?' (minimum time)':''):'Fallback is in control';});
  if(!free)return card(null,b.name,go(b),out(b),where(b),h('div',{class:'hand'},h('span',{class:'dim grow'},mark),acts));
  return card(null,b.name,go(b),out(b),where(b),h('p',{class:'dim'},mark),h('div',{class:'hand'},field(b,t,v,n=>{shown.set(b.id,n);x.command(b.id,'set',n);},b.name+' Set'),acts));
 }
 const schedule=b=>card(null,b.name,()=>wb.visit('schedule',b.id,false),out(b),where(b),h('p',{class:'dim'},live(h('span',{}),()=>{const c=x.station.cells.get(b.id);return !c||c.o.nextTime.f&KitEngine.F.null?'No other event ahead':'Next: '+x.say(c,'nextValue').replace(/ {ok}$/,'')+', '+KitEngine.stamp(c.o.nextTime.v);})));
 function make(){
  const points=wb.st.p.blocks.filter(b=>B[b.type].point||B[b.type].plan),near=points.filter(b=>within(b,wb.st.sheet)),all=near.length?near:points,ins=all.filter(b=>B[b.type].reads),outs=all.filter(b=>B[b.type].writable),plans=all.filter(b=>B[b.type].plan),free=outs.filter(b=>!linked(b)),fed=outs.filter(linked);
  if(!ins.length&&!outs.length&&!plans.length)return [h('h2',{},'I/O'),h('p',{},'The program has no points yet.'),h('ol',{},h('li',{},'Pick the control palette on the left and drag a NumericPoint onto the wire sheet. That is a sensor.'),h('li',{},'Add a block from the kitControl palette, such as Tstat.'),h('li',{},'Add a BooleanWritable for the output.'),h('li',{},'Drag from an output slot to an input slot to link them.')),h('div',{class:'buttons'},h('button',{type:'button',class:'main',onclick:()=>{wb.openPalette('control','Points','NumericPoint');if(Wb.small())wb.phone('palette');}},'Open the control palette'),h('button',{type:'button',onclick:()=>{wb.showJar('examples');wb.renderPalette();if(!wb.st.panes.palette)wb.togglePane('palette');if(Wb.small())wb.phone('palette');}},'Examples'))];
  const part=(name,list,fn)=>list.length?[h('h2',{},name),...list.map(fn)]:[],by=(a,b)=>Wb.natural(a,b);
  return [...part('Inputs',ins.sort(by),input),...part('Setpoints and commands',free.sort(by),writable),...part('Schedules',plans.sort(by),schedule),...part('Outputs',fed.sort(by),writable),...(wb.st.p.blocks.length<6?[h('div',{class:'buttons'},h('button',{type:'button',onclick:()=>wb.openHelp('#start')},'Show me the first steps'))]:[])];
 }
 // The tab is built again when a Fallback changes somewhere else, but not while its own slider moves.
 const shown=new Map();let turn=0;const own=b=>{const v=b.params['=fallback'];if(shown.get(b.id)!==v){shown.set(b.id,v);turn++;}return 0;};
 const key=()=>JSON.stringify([wb.st.sheet,wb.st.p.blocks.length<6,wb.st.p.blocks.filter(b=>B[b.type].point||B[b.type].plan).map(b=>[b.id,b.name,b.type,{...b.params,'=fallback':own(b),plan:0}]),wb.st.p.links.map(l=>l.to.join('.')),x.stamp,turn]);
 return {make,key};
};

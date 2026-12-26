// The practice station of the KitControl simulator. It works on events: a block runs when one of its inputs changes or when its own timer is due.
// Every value is {v, f, r}: the value, its status flags and, for an enum, its names. A null has the null flag, and a plain value still sits behind it.
const KitEngine=(()=>{
 const F={disabled:1,fault:2,down:4,alarm:8,stale:16,overridden:32,null:64,unackedAlarm:128},BAD=F.disabled|F.fault|F.down|F.stale|F.null;
 const ORDER=['disabled','fault','down','alarm','stale','overridden','null','unackedAlarm'],QUANTUM=0.25,LIMIT=3000;
 const empty=t=>t==='s'?'':0,NULL=t=>({v:empty(t),f:F.null}),same=(a,b)=>!!a&&!!b&&Object.is(a.v,b.v)&&a.f===b.f&&a.lv===b.lv&&JSON.stringify(a.r)===JSON.stringify(b.r);
 const flags=f=>'{'+(f?ORDER.filter(n=>f&F[n]).join(','):'ok')+'}';
 // "0=Off, 1=Low" <-> [[0,'Off'],[1,'Low']]
 const range=text=>String(text||'').split(',').map((part,k)=>{const m=part.trim().match(/^(-?\d+)\s*=\s*(.*)$/);return m?[+m[1],m[2].trim()]:part.trim()?[k,part.trim()]:null;}).filter(Boolean);
 const tag=(v,r)=>r?.find(([n])=>n===v)?.[1]??String(v);
 const span=s=>{if(!Number.isFinite(s))return '0 s';const neg=s<0?'-':'';s=Math.round(Math.abs(s)*1000)/1000;const d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),q=Math.round(s%60*1000)/1000;return neg+([d&&d+' d',h&&h+' h',m&&m+' min',q&&q+' s'].filter(Boolean).slice(0,3).join(' ')||'0 s');};
 const stamp=ms=>{if(!ms)return 'null';const d=new Date(ms),two=n=>String(n).padStart(2,'0'),h=d.getUTCHours();return two(d.getUTCDate())+'-'+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getUTCMonth()]+'-'+String(d.getUTCFullYear()).slice(2)+' '+(h%12||12)+':'+two(d.getUTCMinutes())+(h<12?' AM':' PM');};
 // Without facets a number shows up to two decimals.
 const number=(v,prec=1)=>Number.isNaN(v)?'nan':v===Infinity?'+inf':v===-Infinity?'-inf':Math.abs(v)>=1e9?v.toExponential(2):prec==='auto'?String(Math.round(v*100)/100||0):(t=>Number(t)===0?t.replace('-',''):t)(v.toFixed(prec));
 // The value alone, the way the facets ask for it.
 function plain(x,t,p={}){
  if(t==='b')return x.v?p.trueText||'true':p.falseText||'false';if(t==='e')return tag(x.v,x.r||(p.range?range(p.range):null));if(t==='s')return x.v;if(t==='d')return span(x.v);if(t==='a')return stamp(x.v);
  return number(x.v,p.precision??1)+(p.units?' '+p.units:'');
 }
 const OWN=/^(out|in[A-Z0-9].*|in|fallback|nextValue|min|max|avg|setpoint)$/;
 // The facets that apply to a slot. LoopPoint has a second set for its inputs.
 function facetsFor(d,s,p){
  if(d.type==='LoopPoint'&&s.k==='in')return s.plain?{precision:'auto'}:{units:p.iunits,precision:p.iprecision};if(s.plain||!OWN.test(s.id))return s.t==='n'?{precision:'auto'}:{};
  return d.slots.some(q=>q.facet&&(q.id==='units'?'n':q.id==='trueText'?'b':'e')===s.t)?p:s.t==='n'?{precision:'auto'}:{};
 }
 // A slot the way the wire sheet writes it. Out of a writable point ends with the level in control.
 const text=(x,s,d,p)=>!x||s.act||s.t==='topic'?'':s.plain||s.t==='d'||s.t==='a'?x.f&F.null?'null':plain(x,s.t,facetsFor(d,s,p)):show(x,s.t,facetsFor(d,s,p))+(d.writable&&s.id==='out'?' @ '+(x.lv||'def'):'');
 const show=(x,t,p)=>x.f&F.null?'- '+flags(x.f):(t==='s'&&!x.v?'':plain(x,t,p)+' ')+flags(x.f);

 // What a link does when its two ends hold different types.
 function convert(x,from,to,p){
  if(from===to)return to==='e'?{v:x.v,f:x.f,r:x.r}:{v:x.v,f:x.f};const f=x.f;
  if(to==='s')return {v:f&F.null?'':plain(x,from,p),f};
  if(from==='s'){if(f&F.null)return {v:0,f};const t=x.v.trim(),n=to==='b'?(/^(true|on|active|1)$/i.test(t)?1:0):t===''?NaN:Number(t);return Number.isNaN(n)?{v:NaN,f:f|F.fault}:{v:to==='e'?Math.trunc(n):n,f};}
  if(to==='b')return {v:x.v?1:0,f};if(to==='e')return {v:Number.isFinite(x.v)?Math.trunc(x.v):0,f};return {v:Number(x.v),f};
 }

 class Station{
  // bench gives what the outside world sends to a read-only point: bench(id) -> {v, f}.
  constructor(lib,bench){this.lib=lib;this.bench=bench||(()=>null);this.over={};this.time=0;this.clock=lib.clock;this.cells=new Map();this.program={blocks:[],links:[]};this.queue=[];this.stuck='';}
  load(program){
   const old=this.cells,before=this.program;this.program=JSON.parse(JSON.stringify(program));this.cells=new Map();this.queue=[];this.stuck='';const was=new Map(before.blocks.map(b=>[b.id,b]));
   for(const b of this.program.blocks){
    const def=this.lib.blocks[b.type],kept=was.get(b.id)?.type===b.type?old.get(b.id):null,cell=kept||{o:{},i:{},s:{}};cell.block=b;cell.def=def;cell.src={};cell.to={};cell.kids=[];cell.queued=false;
    const p={};for(const s of def.slots)if(s.k==='par')p[s.id]=Object.hasOwn(b.params,s.id)?b.params[s.id]:s.def;cell.changed=!kept||JSON.stringify(cell.p)!==JSON.stringify(p);cell.p=p;cell.c=null;this.cells.set(b.id,cell);
   }
   for(const id of Object.keys(this.over))if(!this.cells.has(id))delete this.over[id];
   for(const c of this.cells.values()){c.parent=this.cells.get(c.block.sheet);if(c.parent&&c.def.ext)c.parent.kids.push(c);c.c=this.context(c);}
   for(const l of this.program.links){const a=this.cells.get(l.from[0]),b=this.cells.get(l.to[0]);if(!a||!b)continue;(a.to[l.from[1]]??=[]).push([b,l.to[1]]);b.src[l.to[1]]=[a,l.from[1]];}
   for(const c of this.cells.values())for(const s of c.def.slots)if(s.k==='out'&&!c.o[s.id])c.o[s.id]=s.t==='topic'?{v:0,f:0}:s.first?{v:s.first(c.p),f:0}:NULL(s.t);
   for(const c of this.cells.values()){
    let fresh=c.changed;for(const s of c.def.slots)if(s.k==='in'&&!s.act){const next=this.input(c,s);if(!same(c.i[s.id],next)){c.i[s.id]=next;fresh=true;}}
    if(fresh){this.mark(c);if(c.parent&&c.def.ext)this.mark(c.parent);}
   }
   this.flush();
  }
  // The value of an input: from its link, or the one typed on the property sheet.
  input(c,s){
   const from=c.src[s.id];if(from){const [a,id]=from,o=a.def.slots.find(x=>x.id===id);return convert(a.o[id],o.t,s.t,a.p);}
   const v=c.p['='+s.id];return v===null||v===undefined||(s.t==='s'&&!s.plain&&v==='')?NULL(s.t):{v,f:0,...(s.t==='e'&&s.opts?{r:s.opts}:{})};
  }
  mark(c){if(!c.queued){c.queued=true;this.queue.push(c);}}
  context(cell){
   const st=this,{def,p,s,i,o}=cell;
   const c={cell,p,s,i,o,st,get now(){return st.clock;},get time(){return st.time;},woke:false,
    ok:id=>!(i[id].f&BAD),num:id=>i[id].f&BAD?undefined:i[id].v,raw:id=>i[id].v,linked:id=>!!cell.src[id],
    // A result carries only the flags chosen under Propagate Flags.
    out(id,v,f=0,r){if(typeof v==='boolean')v=v?1:0;st.put(cell,id,r?{v,f,r}:{v,f});},copy:(id,x)=>st.put(cell,id,x),none:(id='out')=>st.put(cell,id,NULL(def.slots.find(q=>q.id===id).t)),
    pass:(...ids)=>{let f=0;for(const id of ids)f|=i[id].f;return f&(p.pf||0);},
    // True once for every change from false to true.
    rise(id){const now=!!i[id].v&&!(i[id].f&BAD),was=s['~'+id];s['~'+id]=now;return now&&was===false;},
    again(sec){const at=st.time+Math.max(QUANTUM,sec);if(!cell.wake||cell.wake>at||cell.wake<=st.time)cell.wake=at;},still(){cell.wake=0;},fire:id=>st.fire(cell,id),over:()=>st.over[cell.block.id]||{},
    // A value that an action writes into the program itself, such as Fallback.
    keep(id,v){p[id]=v;cell.block.params[id]=v;const q=id[0]==='='&&def.slots.find(x=>x.id===id.slice(1));if(q)i[q.id]=st.input(cell,q);st.kept?.(cell.block.id,id,v);},bench:()=>st.bench(cell.block.id)};
   return c;
  }
  put(cell,id,x){
   if(same(cell.o[id],x))return;cell.o[id]=x;const s=cell.def.slots.find(q=>q.id===id);if(id==='out')for(const k of cell.kids)if(k.def.follows)this.mark(k);
   for(const [to,slot]of cell.to[id]||[]){const t=to.def.slots.find(q=>q.id===slot);if(t.act){this.call(to,slot,x.f&F.null?undefined:convert(x,s.t,t.arg||s.t,cell.p).v);continue;}const next=convert(x,s.t,t.t,cell.p);if(!same(to.i[slot],next)){to.i[slot]=next;this.mark(to);if(to.def.ext&&to.parent)this.mark(to.parent);}}
  }
  // A topic has no value. It only runs the actions that are linked to it.
  fire(cell,id){cell.o[id]={v:cell.o[id].v+1,f:0};for(const [to,slot]of cell.to[id]||[]){const t=to.def.slots.find(q=>q.id===slot);if(t.act)this.call(to,slot);}}
  call(cell,id,arg,sec){if(this.deep>60)return;this.deep=(this.deep||0)+1;cell.def.slots.find(s=>s.id===id).act(cell.c,arg,sec);this.mark(cell);this.deep--;}
  // sec: how long an override lasts. Without it the override stays.
  act(id,action,arg,sec){const c=this.cells.get(id);if(!c)return;this.call(c,action,arg,sec);this.flush();}
  touch(id){const c=this.cells.get(id);if(c){this.mark(c);this.flush();}}
  flush(){
   let n=0;while(this.queue.length){
    const c=this.queue.shift();c.queued=false;
    if(++n>LIMIT){const all=[c,...this.queue];this.stuck=[...new Set(all.map(x=>x.block.name))].slice(0,4).join(', ');for(const x of this.queue)x.queued=false;this.queue=[];return;}
    c.c.woke=!!c.due;c.due=false;c.def.run?.(c.c);
   }
   if(n)this.stuck='';
  }
  step(){
   this.time=Math.round((this.time+QUANTUM)*1000)/1000;this.clock+=QUANTUM*1000;
   for(const c of this.cells.values())if(c.wake&&c.wake<=this.time+1e-6){c.wake=0;c.due=true;this.mark(c);}
   this.flush();
  }
  run(sec){for(let k=Math.round(sec/QUANTUM);k>0;k--)this.step();}
  // A new clock time wakes everything that looks at the clock.
  setClock(ms){this.clock=ms;for(const c of this.cells.values())if(c.def.clock){c.due=true;this.mark(c);}this.flush();}
 }
 return {F,BAD,ORDER,QUANTUM,NULL,flags,range,tag,span,stamp,number,plain,show,text,facetsFor,convert,Station,same};
})();

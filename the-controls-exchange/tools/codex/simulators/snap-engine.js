// The engine of the Snap simulator: control programs made of microblocks, wires and labels, the error check, and one calculation after another.
// Everything on one connection forms a net: wires, labels with the same text, and the nibs of a custom microblock with the inside of it.
// Values are numbers. Binary values are 0 and 1.
const SnapEngine=(()=>{
 const clone=v=>JSON.parse(JSON.stringify(v)),key=(id,pin)=>id+'.'+pin,isPin=e=>!!e&&typeof e.i==='string';
 const get=(prog,id)=>prog.items.find(i=>i.id===id);
 const call=(f,...a)=>typeof f==='function'?f(...a):f||[];
 // Settings of a microblock: what was typed, or the default.
 function params(lib,item){const p={};for(const f of lib.types[item.t].par||[])p[f.id]=Object.hasOwn(item.p,f.id)?item.p[f.id]:f.def;return p;}
 function simOf(lib,prog,item){const p=params(lib,item),v={};for(const f of call(lib.types[item.t].sim,p))v[f.id]=typeof f.def==='function'?f.def(p):f.def;return {...v,...prog.sim[item.id]};}
 // The nibs of a microblock: [{id, k:'in'|'out', t:'a'|'b', label, opt}]. A custom microblock takes them from the ports inside it.
 function pins(lib,prog,item){
  const d=lib.types[item.t],p=params(lib,item),row=k=>([id,t,label])=>({id,k,t,label});
  if(d.custom){const ports=prog.items.filter(i=>i.page===item.id&&lib.types[i.t].port);return ports.map(i=>({id:i.id,k:lib.types[i.t].port==='in'?'in':'out',t:lib.types[i.t].kind,label:i.name,through:true}));}
  if(d.port)return [{id:'io',k:d.port==='in'?'out':'in',t:d.kind,label:'',through:true}];
  if(d.label)return [{id:'x',k:p.dir==='out'?'in':'out',t:'',label:'',through:true}];
  const show=([,,,opt])=>!opt||p[opt];return [...call(d.ins,p).filter(show).map(row('in')),...call(d.outs,p).filter(show).map(row('out'))];
 }
 const nextId=prog=>'m'+(++prog.seq);
 const blank=(lib,name='Untitled 1')=>({tool:lib.id,v:lib.v,name,ctype:'open',metric:false,seq:0,items:[],wires:[],sim:{},setup:{...lib.setup}});
 // Snap makes the reference name from the display name: small letters, no spaces, unique.
 function refName(prog,name,self){const base=(name.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'')||'mb').slice(0,28),used=new Set(prog.items.filter(i=>i.id!==self).map(i=>i.ref));let r=base,n=1;while(used.has(r))r=base+'_'+(++n);return r;}
 function add(lib,prog,t,x,y,page='',p={},name){
  const d=lib.types[t];if(!d)throw Error('Unknown microblock '+t);
  const item={id:nextId(prog),t,x:Math.max(0,Math.round(x)),y:Math.max(0,Math.round(y)),page,p:{...p}};
  if(!d.figure&&!d.label){item.name=name||d.name;item.ref=refName(prog,item.name,item.id);}
  prog.items.push(item);d.placed?.(prog,item);return item;
 }
 const inside=(prog,id)=>{const all=[id];for(let k=0;k<all.length;k++)for(const i of prog.items)if(i.page===all[k])all.push(i.id);return all;};
 function remove(prog,ids,wires=[]){
  const gone=new Set(ids.flatMap(id=>inside(prog,id))),cut=new Set(wires);prog.items=prog.items.filter(i=>!gone.has(i.id));for(const id of gone)delete prog.sim[id];
  prog.wires=prog.wires.filter(w=>!cut.has(w.id)&&!gone.has(w.page)&&![w.a,w.z].some(e=>isPin(e)&&gone.has(e.i)));
 }
 function wire(prog,a,z,page='',more={}){
  const same=(p,q)=>isPin(p)&&isPin(q)&&p.i===q.i&&p.p===q.p;if(same(a,z))return null;if(isPin(a)&&isPin(z)&&prog.wires.some(w=>(same(w.a,a)&&same(w.z,z))||(same(w.a,z)&&same(w.z,a))))return null;
  const w={id:'w'+(++prog.seq),a:{...a},z:{...z},page,...more};prog.wires.push(w);return w;
 }
 // Wires go when the nib they hang on is gone.
 function prune(lib,prog,item){const has=new Set(pins(lib,prog,item).map(q=>q.id));prog.wires=prog.wires.filter(w=>![w.a,w.z].some(e=>isPin(e)&&e.i===item.id&&!has.has(e.p)));}
 // ---- Nets ----
 function nets(lib,prog){
  const up=new Map(),find=k=>{if(!up.has(k))up.set(k,k);let r=k;while(up.get(r)!==r)r=up.get(r);while(up.get(k)!==r){const n=up.get(k);up.set(k,r);k=n;}return r;},join=(a,b)=>{up.set(find(a),find(b));},all=new Map(),list=new Map();
  for(const i of prog.items)for(const q of pins(lib,prog,i)){all.set(key(i.id,q.id),{item:i,pin:q});find(key(i.id,q.id));}
  for(const i of prog.items){const d=lib.types[i.t];if(d.label)join(key(i.id,'x'),'#'+i.page+'#'+(i.p.text||''));if(d.port&&get(prog,i.page))join(key(i.id,'io'),key(i.page,i.id));}
  for(const w of prog.wires){find(w.id);for(const e of [w.a,w.z])if(isPin(e)&&all.has(key(e.i,e.p)))join(w.id,key(e.i,e.p));}
  const net=k=>{const r=find(k);if(!list.has(r))list.set(r,{sources:[],sinks:[],through:[],wires:[],kinds:new Set()});return list.get(r);};
  for(const [k,q]of all){const n=net(k);if(q.pin.t)n.kinds.add(q.pin.t);(q.pin.through?n.through:q.pin.k==='out'?n.sources:n.sinks).push(q);}
  for(const w of prog.wires)net(w.id).wires.push(w);
  return {list:[...list.values()],of:k=>up.has(k)?net(k):null,pins:all};
 }
 const kindOf=n=>!n?'a':n.kinds.has('b')&&!n.kinds.has('a')?'b':n.kinds.size?'a':'';
 // ---- The error check, as you draw. Every entry names what to show: {code, id, pin, page, text}. ----
 function errors(lib,prog,built=nets(lib,prog)){
  const out=[],add=(code,item,text,pin)=>out.push({code,id:item?.id||'',pin,page:item?.page||'',text}),nm=i=>lib.types[i.t].label?'Label “'+(i.p.text||'')+'”':i.name;
  const wired=new Set(prog.wires.flatMap(w=>[w.a,w.z]).filter(isPin).map(e=>key(e.i,e.p)));
  for(const w of prog.wires)if(!isPin(w.a)||!isPin(w.z))out.push({code:'W',id:w.id,wire:true,page:w.page,text:'A wire ends in empty space.'});
  for(const i of prog.items)if(lib.types[i.t].label){if(!i.p.text)add('L',i,'A label has no text.');else if(!wired.has(key(i.id,'x')))add('L',i,nm(i)+' is not connected to anything.');}
  for(const n of built.list){
   if(n.sources.length>1)for(const s of n.sources)add('S',s.item,'Shorted: '+n.sources.map(q=>nm(q.item)).join(' and ')+' feed the same wire.',s.pin.id);
   if(n.kinds.size>1){const odd=[...n.sinks,...n.through].filter(q=>q.pin.t&&q.pin.t!==(n.sources[0]?.pin.t||'a')),q=odd[0]||n.sinks[0]||n.sources[0];if(q)add('M',q.item,nm(q.item)+(q.pin.label?' '+q.pin.label:'')+': an analog and a binary connection are joined. Use a converter or a compare.',q.pin.id);}
   if(!n.sources.length&&n.sinks.length){
    const gate=n.through.find(q=>lib.types[q.item.t].custom&&q.pin.k==='in'&&!wired.has(key(q.item.id,q.pin.id))),lab=n.through.find(q=>lib.types[q.item.t].label);
    if(gate)add('U',gate.item,nm(gate.item)+' '+gate.pin.label+' is not connected.',gate.pin.id);
    else for(const s of n.sinks)add('U',s.item,nm(s.item)+(s.pin.label?' '+s.pin.label:'')+(lab?' waits for the label “'+lab.item.p.text+'”, but no output has that label.':' is not connected.'),s.pin.id);
   }
  }
  const live=prog.items.filter(i=>!lib.types[i.t].figure&&!lib.types[i.t].label),twice=(list,of,text)=>{const seen=new Map();for(const i of list){const k=of(i);if(k===null)continue;if(seen.has(k))add('D',i,text(i,seen.get(k)));else seen.set(k,i);}};
  twice(live,i=>i.ref||null,(a,b)=>nm(a)+' and '+nm(b)+' have the same reference name.');
  twice(live.filter(i=>lib.types[i.t].io),i=>{const p=params(lib,i);return p.num?lib.types[i.t].io+':'+p.exp+':'+p.num:null;},(a,b)=>nm(a)+' and '+nm(b)+' use the same '+(/i$/.test(lib.types[a.t].io)?'input':'output')+' number.');
  twice(live.filter(i=>lib.types[i.t].look==='clock'),i=>params(lib,i).cat,(a,b)=>nm(a)+' and '+nm(b)+' have the schedule category “'+params(lib,a).cat+'”. Each one needs its own.');
  twice(live.filter(i=>lib.types[i.t].single),i=>i.t,a=>'A control program has one '+lib.types[a.t].name+'.');
  for(const i of live){const bad=lib.types[i.t].trouble?.(params(lib,i));if(bad)add('O',i,nm(i)+', line '+bad.line+': '+bad.text);}
  const colors=live.filter(i=>lib.types[i.t].look==='setpt'||i.t==='setcolor');if(colors.length>1||(colors.length&&live.some(i=>i.t==='setcolorif')))add('C',colors.at(-1),'A control program sends one color. Keep one Setpoint, one Set Color, or only Set Color If True.');
  const seen=new Set();return out.filter(e=>{const k=e.code+e.id+(e.pin||'')+e.text;if(seen.has(k))return false;seen.add(k);return true;});
 }
 // ---- One calculation runs every microblock once, from source to destination. In a loop, a microblock with memory uses the value of the calculation before. ----
 function compile(lib,prog){
  const built=nets(lib,prog),src=new Map(),run=prog.items.filter(i=>lib.types[i.t].run),order=[],left=new Map();
  for(const i of run){const feed={};for(const q of pins(lib,prog,i))if(q.k==='in'){const s=built.of(key(i.id,q.id)).sources[0];feed[q.id]=s?[s.item.id,s.pin.id]:null;}src.set(i.id,feed);}
  for(const i of run)left.set(i.id,new Set(Object.values(src.get(i.id)).filter(Boolean).map(s=>s[0]).filter(id=>id!==i.id)));
  const done=new Set(),ready=i=>![...left.get(i.id)].some(id=>!done.has(id)),sorted=[...run].sort((a,b)=>a.x-b.x||a.y-b.y);
  while(sorted.length){let k=sorted.findIndex(ready);if(k<0)k=Math.max(0,sorted.findIndex(i=>lib.types[i.t].mem));const [i]=sorted.splice(k,1);done.add(i.id);order.push(i.id);}
  return {nets:built,src,order};
 }
 class Sim{
  constructor(lib,prog){this.lib=lib;this.prog=prog;this.cells=new Map();this.log=[];this.time=0;this.count=0;this.build();this.clock=prog.setup.start;}
  build(){this.map=compile(this.lib,this.prog);for(const id of this.map.order)if(!this.cells.has(id))this.cells.set(id,{o:{},i:{},s:{},warn:''});}
  command(id,name){const c=this.cells.get(id);if(c)(c.cmd??=[]).push(name);}
  step(dt=this.prog.setup.one){
   this.time+=dt;this.clock+=dt*1000;const first=!this.count++,lib=this.lib,sim=this;
   for(const id of this.map.order){
    const item=get(this.prog,id),def=lib.types[item.t],cell=this.cells.get(id),feed=this.map.src.get(id);cell.warn='';
    for(const q in feed){const from=feed[q]&&this.cells.get(feed[q][0]);cell.i[q]=from?from.o[feed[q][1]]??0:0;}
    const s=cell.s,c={p:params(lib,item),i:cell.i,o:cell.o,s,dt,first,item,time:this.time,clock:this.clock,setup:this.prog.setup,metric:this.prog.metric,sim:simOf(lib,this.prog,item),prog:this.prog,cmd:cell.cmd||[],
     // Seconds since something started: 0 in the calculation in which it starts.
     timer:(name,on)=>{if(!on){delete s[name];return -1;}s[name]=s[name]===undefined?0:s[name]+dt;return s[name];},
     // On in the calculation in which a value turns on. A value that is on from the start is no change.
     rise:(name,v)=>{const was=s['_'+name];s['_'+name]=!!v;return !!v&&was===false;},
     // The other microblocks of the program, and the color it sends.
     peers:types=>sim.prog.items.filter(q=>lib.types[q.t].run&&(!types||types.includes(q.t))).map(q=>({item:q,p:params(lib,q),s:sim.cells.get(q.id)?.s||{},sim:simOf(lib,sim.prog,q)})),color:()=>{let n=0;for(const q of sim.cells.values())if(q.o.color)n=q.o.color;return n;},
     warn:t=>{cell.warn=t;},alarm:(state,text)=>{sim.log.unshift({clock:sim.clock,id,name:item.name,state,text});if(sim.log.length>60)sim.log.pop();}};
    cell.cmd=null;def.run(c);
    for(const k in cell.o){const v=cell.o[k];cell.o[k]=typeof v==='boolean'?+v:Number.isFinite(v)?v:0;}
   }
  }
  // The value on a nib: an output gives its own value, an input the value of its source.
  value(id,pin){const n=this.map.nets.of(key(id,pin)),s=n?.sources[0];return s?this.cells.get(s.item.id)?.o[s.pin.id]??0:null;}
  ofNet(k){const s=this.map.nets.of(k)?.sources[0];return s?this.cells.get(s.item.id)?.o[s.pin.id]??0:null;}
 }
 const kindAt=(sim,k)=>kindOf(sim.map.nets.of(k));
 const show=(v,t)=>v===null||v===undefined?'?':t==='b'?(v?'ON':'OFF'):(Object.is(Math.round(v*100),-0)?0:v).toFixed(2);
 // ---- Copies: symbols, favorites, copy and paste ----
 function pick(prog,ids){
  const all=new Set(ids.flatMap(id=>inside(prog,id))),items=prog.items.filter(i=>all.has(i.id)).map(clone),top=new Set(ids),wires=prog.wires.filter(w=>(all.has(w.page)||w.page===get(prog,ids[0])?.page)&&[w.a,w.z].every(e=>!isPin(e)||all.has(e.i))&&([w.a,w.z].some(isPin)||all.has(w.page))).map(clone),sim={};
  for(const i of items){if(top.has(i.id))i.page='';if(prog.sim[i.id])sim[i.id]=clone(prog.sim[i.id]);}for(const w of wires)if(!all.has(w.page))w.page='';return {items,wires,sim};
 }
 function pour(lib,prog,clip,x,y,page=''){
  const top=clip.items.filter(i=>!i.page);if(!top.length)return [];const dx=x-Math.min(...top.map(i=>i.x)),dy=y-Math.min(...top.map(i=>i.y)),map=new Map();for(const i of clip.items)map.set(i.id,nextId(prog));
  const move=e=>isPin(e)?{i:map.get(e.i),p:map.get(e.p)||e.p}:{x:e.x+dx,y:e.y+dy},made=[];
  for(const old of clip.items){const i=clone(old);i.id=map.get(old.id);i.page=old.page?map.get(old.page):page;if(!old.page){i.x=Math.max(0,i.x+dx);i.y=Math.max(0,i.y+dy);made.push(i.id);}if(i.name!==undefined)i.ref=refName(prog,i.ref||i.name,i.id);prog.items.push(i);if(clip.sim?.[old.id])prog.sim[i.id]=clone(clip.sim[old.id]);}
  for(const old of clip.wires){const top=!old.page;prog.wires.push({...clone(old),id:'w'+(++prog.seq),page:top?page:map.get(old.page),a:top?move(old.a):isPin(old.a)?{i:map.get(old.a.i),p:map.get(old.a.p)||old.a.p}:old.a,z:top?move(old.z):isPin(old.z)?{i:map.get(old.z.i),p:map.get(old.z.p)||old.z.p}:old.z,...(old.pts?{pts:old.pts.map(([a,b])=>top?[a+dx,b+dy]:[a,b])}:{})});}
  return made;
 }
 // ---- Files: accept only what a program may contain ----
 function clean(lib,f,v){
  if(f.t==='n'||f.t==='ms'||f.t==='hm'){if(typeof v!=='number'||!Number.isFinite(v))return undefined;return Math.min(f.hi??1e7,Math.max(f.lo??-1e7,f.whole?Math.round(v):v));}
  if(f.t==='b')return !!v;if(f.t==='e')return f.opts.some(([k])=>k===v)?v:undefined;
  return typeof v==='string'?v.replace(/[\u0000-\u0009\u000b-\u001f]/g,' ').slice(0,f.max||60):undefined;
 }
 function sanitize(lib,raw){
  if(!raw||typeof raw!=='object'||raw.tool!==lib.id||!Array.isArray(raw.items)||!Array.isArray(raw.wires))throw Error('This is not a program of this simulator.');
  const early=!(raw.v>1),text=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f]/g,' ').slice(0,n):'',num=v=>Number.isFinite(v)?Math.max(0,Math.min(8000,Math.round(v))):0,prog=blank(lib,text(raw.name,60)||'Untitled 1'),ids=new Set();
  if(lib.ctypes.some(([k])=>k===raw.ctype))prog.ctype=raw.ctype;prog.metric=!!raw.metric;
  for(const f of lib.setupFields)if(raw.setup&&Object.hasOwn(raw.setup,f.id)){const v=clean(lib,f,raw.setup[f.id]);if(v!==undefined)prog.setup[f.id]=v;}
  const wait=raw.items.slice(0,1500).map(i=>early&&i&&lib.types[i.t]&&typeof i.id==='string'?lib.upgrade(i,raw):i);for(let pass=0;pass<8&&wait.length;pass++)for(let k=0;k<wait.length;k++){
   const i=wait[k],d=lib.types[i?.t];if(!d||typeof i.id!=='string'||!/^m\d{1,6}$/.test(i.id)||ids.has(i.id)){wait.splice(k--,1);continue;}
   if(i.page&&!prog.items.some(o=>o.id===i.page&&lib.types[o.t].custom))continue;if(d.port&&!i.page){wait.splice(k--,1);continue;}wait.splice(k--,1);ids.add(i.id);prog.seq=Math.max(prog.seq,+i.id.slice(1));
   const item={id:i.id,t:i.t,x:num(i.x),y:num(i.y),page:i.page||'',p:{}};for(const f of d.par||[])if(i.p&&Object.hasOwn(i.p,f.id)){const v=clean(lib,f,i.p[f.id]);if(v!==undefined)item.p[f.id]=v;}
   if(!d.figure&&!d.label){item.name=text(i.name,60)||d.name;item.ref=refName(prog,text(i.ref,28)||item.name,item.id);if(i.desc)item.desc=text(i.desc,200);}
   prog.items.push(item);const s=i.sim||raw.sim?.[i.id];if(s&&typeof s==='object')for(const f of call(d.sim,params(lib,item)))if(Object.hasOwn(s,f.id)){const v=clean(lib,f,s[f.id]);if(v!==undefined)(prog.sim[i.id]??={})[f.id]=v;}
  }
  const known=new Set(prog.items.flatMap(i=>pins(lib,prog,i).map(q=>key(i.id,q.id)))),end=e=>isPin(e)?known.has(key(e.i,String(e.p)))?{i:e.i,p:String(e.p)}:null:e&&Number.isFinite(e.x)&&Number.isFinite(e.y)?{x:num(e.x),y:num(e.y)}:null;
  for(const w of raw.wires.slice(0,4000)){const a=end(w?.a),z=end(w?.z),page=w?.page&&ids.has(w.page)?w.page:'';if(!a||!z||[a,z].some(e=>isPin(e)&&get(prog,e.i).page!==page))continue;const n=wire(prog,a,z,page);if(n&&Array.isArray(w.pts)){const pts=w.pts.slice(0,30).filter(q=>Array.isArray(q)&&q.every(Number.isFinite)).map(q=>[num(q[0]),num(q[1])]);if(pts.length)n.pts=pts;}}
  return prog;
 }
 return {clone,key,isPin,get,call,params,simOf,pins,blank,add,remove,wire,prune,inside,refName,nets,kindOf,kindAt,errors,compile,Sim,show,pick,pour,sanitize,clean};
})();

// The engine of the gfx simulator: projects made of programming sheets, blocks, links, references and resources; the build check; and one scan after another.
// A value is a number or null. Digital values are 0 and 1. An input takes one link, an output feeds as many as you like.
const GfxEngine=(()=>{
 const clone=v=>JSON.parse(JSON.stringify(v)),get=(prog,id)=>prog.items.find(i=>i.id===id),KINDS=['hi','ho','av','bv','msv','iv','ic','nv','pid','sch','tmr','com','ble'];
 const nextId=(prog,c='g')=>c+(++prog.seq),isPage=(prog,id)=>prog.pages.some(p=>p.id===id)||!!get(prog,id);
 // ---- Settings ----
 const pick=(fields,has)=>{const p={};for(const f of fields||[])p[f.id]=has&&Object.hasOwn(has,f.id)?has[f.id]:f.def;return p;};
 const params=(lib,item)=>pick(lib.types[item.t].par,item.p);
 const resource=(lib,prog,kind,n)=>{const r=lib.res[kind],own=prog.res[kind]?.[n];return {...pick(r.fields,own),name:own?.name||r.name+' '+n,desc:own?.desc||''};};
 const device=(lib,prog)=>lib.devices[prog.device]||lib.devices[lib.device];
 const range=(lib,prog,kind)=>{const r=lib.res[kind],d=device(lib,prog);return r.list?r.list(d):Array.from({length:r.max},(_,k)=>k+1);};
 const blocksOf=(prog,lib,kind,n)=>prog.items.filter(i=>lib.types[i.t].res===kind&&(n===undefined||i.n===n));
 function freeNumber(lib,prog,kind,after=0){const used=new Set([...blocksOf(prog,lib,kind).map(i=>i.n),...Object.keys(prog.res[kind]||{}).map(Number)]),all=range(lib,prog,kind);return all.find(n=>n>after&&!used.has(n))??all.find(n=>!used.has(n))??all[0]??1;}
 // ---- Ports ----
 // {id, name, k, side, req, hid, def, ...}. A custom block takes its ports from the exported inputs and outputs on its page, from top to bottom.
 const port=side=>([id,k='',o={}])=>({id,name:o.name||id,k,side,...o});
 function ports(lib,prog,item){
  const d=lib.types[item.t],p=params(lib,item),r=d.res?resource(lib,prog,d.res,item.n):null,call=f=>typeof f==='function'?f(p,r):f||[];let ins=call(d.ins).map(port('in')),outs=call(d.outs).map(port('out'));
  if(d.custom){const own=(t,side)=>prog.items.filter(i=>i.page===item.id&&i.t===t).sort((a,b)=>a.y-b.y||a.x-b.x).map(i=>({id:i.id,name:i.name,k:'',side,own:true,req:side==='in'&&params(lib,i).def===null,def:params(lib,i).def}));ins=d.lead?[...ins,...own('expin','in')]:[...own('expin','in'),...ins];outs=[...own('expout','out'),...outs];}
  return {ins,outs};
 }
 const linked=(prog,id,p,side)=>prog.links.some(l=>side==='in'?l.z.i===id&&l.z.p===p:l.a.i===id&&l.a.p===p);
 const shown=(prog,item,q)=>(item.vis&&Object.hasOwn(item.vis,q.id)?item.vis[q.id]:!q.hid)||linked(prog,item.id,q.id,q.side);
 const seen=(lib,prog,item)=>{const {ins,outs}=ports(lib,prog,item),f=q=>shown(prog,item,q);return {ins:ins.filter(f),outs:outs.filter(f)};};
 const nameOf=(lib,prog,i)=>{const d=lib.types[i.t];if(d.res)return resource(lib,prog,d.res,i.n).name;if(d.ref==='get')return get(prog,i.p.to)?.name||'';return i.name||d.name;};
 // ---- Editing ----
 const blank=(lib,name='Project1',device=lib.device)=>({tool:lib.id,v:1,name,device,seq:1,pages:[{id:'s1',name:'Programming Sheet 1'}],items:[],links:[],res:{},sim:{}});
 function sheet(prog,name){const used=new Set(prog.pages.map(p=>p.name));let n=1;while(used.has('Programming Sheet '+n))n++;const p={id:nextId(prog,'s'),name:name&&!used.has(name)?name:name?unique(used,name):'Programming Sheet '+n};prog.pages.push(p);return p;}
 const unique=(used,name)=>{let n=1;const base=name.replace(/_\d+$/,'');while(used.has(base+'_'+n))n++;return base+'_'+n;};
 function add(lib,prog,t,x,y,page=prog.pages[0].id,more={}){
  const d=lib.types[t];if(!d)throw Error('Unknown block '+t);
  const item={id:nextId(prog),t,x:Math.max(0,Math.round(x)),y:Math.max(0,Math.round(y)),page,p:{...more.p}};for(const k of ['w','flat','vis','desc'])if(more[k]!==undefined)item[k]=clone(more[k]);
  if(d.res){item.n=more.n??freeNumber(lib,prog,d.res);const all=prog.res[d.res]??={};all[item.n]={...(all[item.n]||{name:more.name||lib.res[d.res].name+' '+item.n}),...more.r};if(more.name)all[item.n].name=more.name;}
  else if(d.ref!=='get'&&!d.bare)item.name=more.name||(d.named?unique2(prog,d.name,t,page):d.name);
  prog.items.push(item);return item;
 }
 const unique2=(prog,name,t,page)=>{const used=new Set(prog.items.filter(i=>i.t===t&&(t==='hub'||i.page===page)).map(i=>i.name));if(!used.has(name))return name;let n=1;while(used.has(name+' '+n))n++;return name+' '+n;};
 function link(lib,prog,a,z){
  const from=get(prog,a.i),to=get(prog,z.i);if(!from||!to||from.page!==to.page||from===to&&a.p===z.p)return null;if(!ports(lib,prog,from).outs.some(q=>q.id===a.p)||!ports(lib,prog,to).ins.some(q=>q.id===z.p))return null;
  const old=prog.links.find(l=>l.z.i===z.i&&l.z.p===z.p);if(old&&old.a.i===a.i&&old.a.p===a.p)return null;prog.links=prog.links.filter(l=>l!==old);const l={id:nextId(prog,'l'),a:{i:a.i,p:a.p},z:{i:z.i,p:z.p}};prog.links.push(l);return l;
 }
 const inside=(prog,id)=>{const all=[id];for(let k=0;k<all.length;k++)for(const i of prog.items)if(i.page===all[k])all.push(i.id);return all;};
 // Links go when the port they hang on is gone, and references when their hub is.
 function prune(lib,prog){let n=-1;while(n!==prog.links.length+prog.items.length){n=prog.links.length+prog.items.length;const all=new Map(prog.items.map(i=>[i.id,ports(lib,prog,i)]));prog.links=prog.links.filter(l=>all.get(l.a.i)?.outs.some(q=>q.id===l.a.p)&&all.get(l.z.i)?.ins.some(q=>q.id===l.z.p));}}
 function remove(lib,prog,ids,links=[]){const gone=new Set(ids.flatMap(id=>inside(prog,id))),cut=new Set(links);prog.items=prog.items.filter(i=>!gone.has(i.id));prog.links=prog.links.filter(l=>!cut.has(l.id));for(const id of gone)delete prog.sim[id];tidy(lib,prog,false);prune(lib,prog);}
 // A resource that no block uses and nobody changed goes away again.
 function tidy(lib,prog,all=true){for(const k of KINDS)for(const n of Object.keys(prog.res[k]||{}))if(!blocksOf(prog,lib,k,+n).length){const r=prog.res[k][n];if(all||Object.keys(r).every(x=>x==='name'&&r.name===lib.res[k].name+' '+n))delete prog.res[k][n];}}
 function dropSheet(lib,prog,id){remove(lib,prog,prog.items.filter(i=>i.page===id).map(i=>i.id));prog.pages=prog.pages.filter(p=>p.id!==id);}
 // ---- Copies ----
 function cut(lib,prog,ids){const set=new Set(ids.flatMap(id=>inside(prog,id))),items=prog.items.filter(i=>set.has(i.id)).map(clone),res={};for(const i of items){const k=lib.types[i.t].res;if(k){(res[k]??={})[i.n]=clone(prog.res[k]?.[i.n]||{});}if(!set.has(i.page))i.page='';if(lib.types[i.t].ref==='get'){const hub=get(prog,i.p.to);if(hub&&!set.has(hub.id))i.hub=hub.name;}}const sim={};for(const k of KINDS)for(const n in res[k]||{})if(prog.sim[k+n]!==undefined)sim[k+n]=clone(prog.sim[k+n]);return {items,links:prog.links.filter(l=>set.has(l.a.i)&&set.has(l.z.i)).map(clone),res,sim};}
 // auto: 'next' gives every resource that is already in use the next free number, 'same' keeps the numbers.
 function pour(lib,prog,clip,x,y,page,auto='next'){
  const top=clip.items.filter(i=>!i.page),x0=Math.min(...top.map(i=>i.x)),y0=Math.min(...top.map(i=>i.y)),ids=new Map(clip.items.map(i=>[i.id,nextId(prog)])),num=new Map(),out=[];
  for(const c of clip.items){
   const d=lib.types[c.t],i=clone(c);delete i.hub;i.id=ids.get(c.id);if(c.page)i.page=ids.get(c.page);else{i.page=page;i.x=Math.max(0,c.x-x0+x);i.y=Math.max(0,c.y-y0+y);out.push(i.id);}
   if(d.res){const key=d.res+c.n;if(!num.has(key)){const taken=blocksOf(prog,lib,d.res,c.n).length||prog.res[d.res]?.[c.n],n=taken&&auto==='next'?freeNumber(lib,prog,d.res,c.n):c.n;num.set(key,n);const all=prog.res[d.res]??={};if(!taken||n!==c.n){const r=clone(clip.res[d.res]?.[c.n]||{});if(n!==c.n&&r.name===lib.res[d.res].name+' '+c.n)r.name=lib.res[d.res].name+' '+n;const names=new Set(Object.values(all).map(q=>q.name));if(names.has(r.name))r.name=unique(names,r.name);all[n]=r;if(clip.sim?.[key]!==undefined)prog.sim[d.res+n]=clone(clip.sim[key]);}}i.n=num.get(key);}
   if(d.ref==='set'){const names=new Set(prog.items.filter(o=>o.t==='hub').map(o=>o.name));if(names.has(i.name))i.name=unique(names,i.name);}
   if(d.ref==='get'){i.p.to=ids.get(c.p.to)||(c.hub&&prog.items.find(o=>o.t==='hub'&&o.name===c.hub)?.id)||'';}
   prog.items.push(i);
  }
  const plug=e=>({i:ids.get(e.i),p:ids.get(e.p)||e.p});for(const i of prog.items)if(i.vis&&[...ids.values()].includes(i.id))i.vis=Object.fromEntries(Object.entries(i.vis).map(([k,v])=>[ids.get(k)||k,v]));for(const l of clip.links)prog.links.push({id:nextId(prog,'l'),a:plug(l.a),z:plug(l.z)});prune(lib,prog);return out;
 }
 // Moves blocks into a new custom block. Links that cross the edge become exported inputs and outputs.
 function encapsulate(lib,prog,ids,t='custom'){
  const set=new Set(ids),list=ids.map(id=>get(prog,id)).filter(Boolean);if(!list.length)return null;const page=list[0].page,x=Math.min(...list.map(i=>i.x)),y=Math.min(...list.map(i=>i.y)),right=Math.max(...list.map(i=>i.x))+240;
  const box=add(lib,prog,t,x,y,page),dx=204-x,dy=48-y,nm=(i,p,side)=>{const d=lib.types[i.t];if(d.res||d.ref||d.bare)return nameOf(lib,prog,i)||p;const n=ports(lib,prog,i)[side].find(q=>q.id===p)?.name||p;return n==='Output'&&side==='outs'&&i.name&&i.name!==d.name?i.name:n;},into=new Map(),outOf=new Map(),used={expin:new Set(),expout:new Set()},name=(k,n)=>{let r=n,c=1;while(used[k].has(r))r=n+(++c);used[k].add(r);return r;};
  for(const i of list){i.page=box.id;i.x+=dx;i.y+=dy;}
  for(const l of [...prog.links]){
   const a=set.has(l.a.i),z=set.has(l.z.i);if(a===z)continue;
   if(z){const key=l.a.i+'.'+l.a.p;let e=into.get(key);if(!e){const s=get(prog,l.a.i);e=add(lib,prog,'expin',24,60+into.size*24,box.id,{name:name('expin',lib.types[s.t].bare||lib.types[s.t].res==='ic'?nm(get(prog,l.z.i),l.z.p,'ins'):nm(s,l.a.p,'outs')==='Output'?nm(get(prog,l.z.i),l.z.p,'ins'):nm(s,l.a.p,'outs'))});into.set(key,e);prog.links.push({id:nextId(prog,'l'),a:l.a,z:{i:box.id,p:e.id}});}l.a={i:e.id,p:'Output'};}
   else{const key=l.a.i+'.'+l.a.p;let e=outOf.get(key);if(!e){e=add(lib,prog,'expout',right+dx+60,60+outOf.size*24,box.id,{name:name('expout',nm(get(prog,l.a.i),l.a.p,'outs'))});outOf.set(key,e);prog.links.push({id:nextId(prog,'l'),a:l.a,z:{i:e.id,p:'Input'}});}l.a={i:box.id,p:e.id};}
  }
  return box;
 }
 // Joins the free outputs of the left block with the free inputs of the block to its right, from top to bottom.
 function autolink(lib,prog,ids){const list=ids.map(id=>get(prog,id)).filter(Boolean).sort((a,b)=>a.x-b.x||a.y-b.y);let n=0;for(let k=0;k<list.length-1;k++){const a=list.filter(i=>i.x===list[k].x),z=list[k+1];if(z.x===list[k].x&&k<list.length-2)continue;const outs=(z.x===list[k].x?[list[k]]:a).flatMap(i=>seen(lib,prog,i).outs.filter(q=>!linked(prog,i.id,q.id,'out')).map(q=>({i:i.id,p:q.id}))),ins=seen(lib,prog,z).ins.filter(q=>!linked(prog,z.id,q.id,'in'));for(let m=0;m<Math.min(outs.length,ins.length);m++)if(link(lib,prog,outs[m],{i:z.id,p:ins[m].id}))n++;}return n;}
 // ---- Build: what the Error List shows. {level, id, page, text} ----
 function path(prog,page){const p=prog.pages.find(s=>s.id===page);if(p)return p.name;const i=get(prog,page);return i?path(prog,i.page)+'/'+i.name:'';}
 function check(lib,prog){
  const out=[],dev=device(lib,prog),say=(level,i,text)=>out.push({level,id:i?.id||'',page:i?.page||'',where:i?path(prog,i.page)+'/'+(nameOf(lib,prog,i)||lib.types[i.t].name):'',text}),inLoop=page=>{for(let i=get(prog,page);i;i=get(prog,i.page))if(i.t==='for')return true;return false;};
  const hubs=new Map();for(const i of prog.items)if(i.t==='hub'){const k=i.name.toLowerCase();if(hubs.has(k))say('error',i,'Two reference hubs are named “'+i.name+'”. Rename one of them.');hubs.set(k,i);}
  for(const i of prog.items){
   const d=lib.types[i.t],n=nameOf(lib,prog,i)||d.name,p=params(lib,i);if(d.off||d.bare==='text')continue;
   const {ins}=ports(lib,prog,i);for(const q of ins)if(q.req&&!linked(prog,i.id,q.id,'in'))say('error',i,'“'+n+'”: the input '+q.name+' is not linked.');
   if(d.ref==='get'&&!get(prog,i.p.to))say('error',i,'A reference points to nothing. Double-click it and choose a reference hub.');
   if((i.t==='expin'||i.t==='expout')&&!get(prog,i.page))say('error',i,'“'+n+'”: '+d.name+' works only inside a custom block.');
   if(i.t==='loopinfo'&&!inLoop(i.page))say('error',i,'Loop Info works only inside a For Loop.');
   if(d.res&&!range(lib,prog,d.res).includes(i.n))say('error',i,'The '+dev.name+' has no '+lib.res[d.res].name+' '+i.n+'.');
   if(d.only&&!dev[d.only])say('error',i,'The '+dev.name+' does not have what “'+n+'” needs. Use an ECY-VAV.');
   const bad=d.trouble?.(p,d.res?resource(lib,prog,d.res,i.n):null,dev,i,prog);for(const t of [bad||[]].flat())say('error',i,'“'+n+'”: '+t);
  }
  for(const k of ['av','bv','msv','iv','ho'])for(const n of new Set(blocksOf(prog,lib,k).map(i=>i.n))){const w=blocksOf(prog,lib,k,n).filter(i=>linked(prog,i.id,'Input','in'));if(w.length>1)say('warning',w[1],w.length+' blocks write to “'+resource(lib,prog,k,n).name+'” ('+lib.res[k].name+' '+n+'). The last one to run wins.');}
  return out;
 }
 // ---- Order: top to bottom, but a block waits for the blocks that feed it, and a reader waits for the block that writes its point.
 // In a feedback the reader goes first, with the value of the scan before. ----
 function order(lib,prog,page){
  const list=prog.items.filter(i=>i.page===page&&lib.types[i.t].run).sort((a,b)=>a.y-b.y||a.x-b.x),ids=new Set(list.map(i=>i.id)),need=new Map(list.map(i=>[i.id,new Set()])),soft=new Map(list.map(i=>[i.id,new Set()])),feeds=i=>lib.types[i.t].res&&linked(prog,i.id,'Input','in'),out=[];
  for(const l of prog.links)if(ids.has(l.a.i)&&ids.has(l.z.i)&&l.a.i!==l.z.i)need.get(l.z.i).add(l.a.i);
  for(const i of list){const d=lib.types[i.t];if(d.ref==='get'&&ids.has(i.p.to))soft.get(i.id).add(i.p.to);if(d.res&&!feeds(i))for(const o of list)if(o!==i&&lib.types[o.t].res===d.res&&o.n===i.n&&feeds(o))soft.get(i.id).add(o.id);}
  const done=new Set(),left=[...list];const ready=(i,m)=>[...m.get(i.id)].every(id=>done.has(id));while(left.length){let k=left.findIndex(i=>ready(i,need)&&ready(i,soft));if(k<0)k=left.findIndex(i=>ready(i,need));if(k<0)k=left.findIndex(i=>lib.types[i.t].mem);if(k<0)k=0;const [i]=left.splice(k,1);done.add(i.id);out.push(i.id);}
  return out;
 }
 // What a value means: its unit, or a name for each number.
 function facets(lib,prog){
  const into=new Map(prog.links.map(l=>[l.z.i+'.'+l.z.p,l.a])),memo=new Map();
  const of=(id,p)=>{
   const key=id+'.'+p;if(memo.has(key))return memo.get(key);memo.set(key,null);const i=get(prog,id);if(!i)return null;const d=lib.types[i.t],{ins,outs}=ports(lib,prog,i),q=outs.find(x=>x.id===p);let f=null;const from=x=>{const s=into.get(id+'.'+x);return s?of(s.i,s.p):null;};
   if(!q)return null;
   if(q.own){const s=into.get(p+'.Input');f=s?of(s.i,s.p):null;}
   else if(i.t==='expin'){const s=into.get(i.page+'.'+id);f=s?of(s.i,s.p):null;}
   else if(d.ref==='get'){const s=into.get((i.p.to||'')+'.Input');f=s?of(s.i,s.p):null;}
   else if(q.k==='b')f={states:lib.STATES.bool};else if(q.st)f={states:lib.STATES[q.st]};else if(q.u)f={unit:q.u};
   else if(q.res){f=lib.res[d.res].facet?.(resource(lib,prog,d.res,i.n))||null;if(!f&&d.res==='iv')for(const o of blocksOf(prog,lib,'iv',i.n)){const s=into.get(o.id+'.Input');if(s){f=of(s.i,s.p);if(f)break;}}}
   else if(q.like)for(const x of q.like==='*'?ins.filter(x=>x.id!=='Select').map(x=>x.id):q.like){f=from(x);if(f)break;}
   memo.set(key,f);return f;
  };
  const input=(id,p)=>{const s=into.get(id+'.'+p);return s?of(s.i,s.p):null;};return {of,input,into};
 }
 function show(v,f,round=true){
  if(v===null||v===undefined||!Number.isFinite(v))return 'null';if(f?.states){const n=f.states[v];return n?n+' ('+v+')':String(+v.toFixed(2));}
  const a=Math.abs(v),t=round?String(+v.toFixed(a&&a<0.1?3:2)):a>=1e9?v.toExponential(4):String(+v.toPrecision(12)).replace(/^(-?\d+\.\d{6})\d+$/,'$1…');return t+(f?.unit?' '+f.unit:'');
 }
 // ---- Running ----
 class Sim{
  constructor(lib,prog){this.lib=lib;this.now=0;this.count=0;this.cells=new Map();this.rt={};this.ctx=new Map();this.ran=new Map();this.clock=prog.sim.clock??lib.clock;this.load(prog);}
  // Sending changed code keeps the values and timers of the blocks that are still there.
  load(prog){
   const lib=this.lib;this.prog=prog;this.dev=device(lib,prog);this.byId=new Map(prog.items.map(i=>[i.id,i]));this.order=new Map([...prog.pages.map(p=>p.id),...prog.items.filter(i=>lib.types[i.t].custom).map(i=>i.id)].map(id=>[id,order(lib,prog,id)]));this.facets=facets(lib,prog);
   this.info=new Map(prog.items.map(i=>[i.id,{d:lib.types[i.t],p:params(lib,i),...ports(lib,prog,i),r:lib.types[i.t].res?resource(lib,prog,lib.types[i.t].res,i.n):null}]));
   const used={};for(const k of KINDS)for(const n of new Set([...blocksOf(prog,lib,k).map(i=>i.n),...Object.keys(prog.res[k]||{}).map(Number)]))(used[k]??={})[n]=resource(lib,prog,k,n);this.res=used;
   for(const k in used)for(const n in used[k])this.at(k,+n);for(const id of [...this.cells.keys()])if(!this.byId.has(id.split('@')[0]))this.cells.delete(id);
  }
  // The live side of a resource: a value, an array of priorities, or the state of an input or output.
  at(kind,n){const all=this.rt[kind]??={};if(!all[n]){const r=this.res[kind]?.[n]||resource(this.lib,this.prog,kind,n);all[n]={v:null,pri:Array(17).fill(null),...this.lib.res[kind].start?.(r)};if(this.lib.res[kind].pri)this.settle(kind,n);}return all[n];}
  cfg(kind,n){return this.res[kind]?.[n]||((this.res[kind]??={})[n]=resource(this.lib,this.prog,kind,n));}
  write(kind,n,v,pri=16){const c=this.at(kind,n);if(this.lib.res[kind].pri){c.pri[pri]=v===undefined?null:v;this.settle(kind,n);}else c.v=v===undefined?null:v;}
  settle(kind,n){const c=this.rt[kind][n];let v=null,at=0;for(let k=1;k<17;k++)if(c.pri[k]!==null){v=c.pri[k];at=k;break;}if(!at)v=this.cfg(kind,n).def??null;c.at=at;if(v!==c.v)c.turn=this.count+1;c.v=v;}
  override(kind,n,v){const c=this.at(kind,n);if(this.lib.res[kind].pri)this.write(kind,n,v,8);else if(kind==='iv')c.v=v;else c.hold=v;}
  held(kind,n){const c=this.at(kind,n);return this.lib.res[kind].pri?c.pri[8]!==null:c.hold!==undefined&&c.hold!==null;}
  cell(id,ctx=this.ctx.get(this.byId.get(id)?.page)||''){return this.cells.get(id+ctx);}
  out(id,p){const v=this.cell(id)?.o[p];return v===undefined?null:v;}
  inp(id,p){const v=this.cell(id)?.i[p];return v===undefined?null:v;}
  reads(id,p,ctx=''){const s=this.facets.into.get(id+'.'+p);if(!s)return undefined;const v=this.cells.get(s.i+ctx)?.o[s.p];return v===undefined||Number.isNaN(v)?null:v;}
  runPage(page,ctx,parent){this.ctx.set(page,ctx);this.ran.set(page,this.count);for(const id of this.order.get(page)||[])this.runItem(id,ctx,parent);}
  runItem(id,ctx,parent){
   const item=this.byId.get(id),x=this.info.get(id),key=id+ctx;let c=this.cells.get(key);if(!c)this.cells.set(key,c={i:{},o:{},s:{}});
   for(const q of x.ins){const v=this.reads(id,q.id,ctx);c.i[q.id]=v===undefined?q.def===undefined?null:q.def:v;c.linked??={};c.linked[q.id]=v!==undefined;}
   const io={i:c.i,o:c.o,s:c.s,p:x.p,r:x.r,n:item.n,dt:this.dt,sim:this,item,linked:c.linked,parent,ctx,ins:x.ins,outs:x.outs,first:!c.ran};c.ran=true;x.d.run(io);for(const k in c.o)if(typeof c.o[k]==='number'&&!Number.isFinite(c.o[k]))c.o[k]=null;
  }
  // The inside of a custom block. Its exported inputs read the inputs of the block, its exported outputs fill the outputs.
  within(io,ctx,more={}){this.runPage(io.item.id,ctx,{cell:io,...more});}
  step(dt=1){this.dt=dt;this.now+=dt;this.clock+=dt*1000;this.count++;this.lib.before?.(this);for(const p of this.prog.pages)this.runPage(p.id,'',null);this.lib.after?.(this);}
 }
 // ---- Reading a saved program: only what the tool knows comes through ----
 function clean(f,v){
  if(f.t==='n'){if(v===null&&f.nil)return null;return typeof v==='number'&&Number.isFinite(v)?Math.max(f.lo??-1e9,Math.min(f.hi??1e9,f.whole?Math.round(v):v)):f.def;}
  if(f.t==='b')return !!v;if(f.t==='e')return f.opts.some(o=>(Array.isArray(o)?o[0]:o)===v)?v:f.def;if(f.t==='states')return Array.isArray(v)&&v.length?v.slice(0,30).map(s=>String(s).slice(0,40)):f.def;
  if(f.t==='week')return Array.isArray(v)&&v.length===7?v.map(d=>(Array.isArray(d)?d:[]).slice(0,12).filter(e=>Number.isFinite(e?.at)).map(e=>({at:Math.max(0,Math.min(1439,Math.round(e.at))),v:e.v===null?null:Number.isFinite(e.v)?e.v:0})).sort((a,b)=>a.at-b.at)):clone(f.def);
  return typeof v==='string'?v.slice(0,f.max||60):f.def;
 }
 function settings(fields,raw){const p={};if(raw&&typeof raw==='object')for(const f of fields||[])if(Object.hasOwn(raw,f.id)){const v=clean(f,raw[f.id]);if(JSON.stringify(v)!==JSON.stringify(f.def))p[f.id]=v;}return p;}
 const text=(v,max,other='')=>typeof v==='string'?v.replace(/[\u0000-\u001f]/g,' ').slice(0,max):other;
 function sanitize(lib,raw){
  if(!raw||raw.tool!==lib.id||!Array.isArray(raw.items)||!Array.isArray(raw.pages))throw Error('Not a program of this simulator');
  const p=blank(lib,text(raw.name,60,'Project1')||'Project1',lib.devices[raw.device]?raw.device:lib.device),ids=new Set(),num=v=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(20000,Math.round(v))):0,okId=v=>typeof v==='string'&&/^[a-z]\d{1,7}$/.test(v)&&!ids.has(v)&&ids.add(v);let top=1;
  p.pages=raw.pages.slice(0,60).filter(s=>okId(s?.id)).map(s=>({id:s.id,name:text(s.name,60)||'Programming Sheet'}));if(!p.pages.length)p.pages=[{id:'s1',name:'Programming Sheet 1'}];
  for(const i of raw.items.slice(0,4000)){const d=lib.types[i?.t];if(!d||d.off||!okId(i.id))continue;const o={id:i.id,t:i.t,x:num(i.x),y:num(i.y),page:String(i.page),p:settings(d.par,i.p)};if(d.res)o.n=Math.max(0,Math.min(4000,Math.round(+i.n)||1));else if(d.ref!=='get'&&!d.bare)o.name=text(i.name,60)||d.name;if(d.ref==='get')o.p.to=text(i.p?.to,12);if(Number.isFinite(i.w))o.w=Math.max(24,Math.min(960,Math.round(i.w/12)*12));if(typeof i.flat==='boolean')o.flat=i.flat;if(i.desc)o.desc=text(i.desc,200);if(i.vis&&typeof i.vis==='object')o.vis=Object.fromEntries(Object.entries(i.vis).slice(0,80).filter(([k,v])=>/^[\w ]{1,40}$/.test(k)&&typeof v==='boolean'));p.items.push(o);}
  for(let was=-1;was!==p.items.length;){was=p.items.length;p.items=p.items.filter(i=>p.pages.some(s=>s.id===i.page)||p.items.some(o=>o.id===i.page&&lib.types[o.t].custom));}
  for(const k of KINDS)if(raw.res?.[k]&&typeof raw.res[k]==='object')for(const [n,r]of Object.entries(raw.res[k]).slice(0,1000))if(/^\d{1,4}$/.test(n)&&r&&typeof r==='object')(p.res[k]??={})[n]={name:text(r.name,60)||lib.res[k].name+' '+n,...(r.desc?{desc:text(r.desc,200)}:{}),...settings(lib.res[k].fields,r)};
  for(const l of Array.isArray(raw.links)?raw.links.slice(0,8000):[])if(okId(l?.id)&&typeof l.a?.p==='string'&&typeof l.z?.p==='string'&&!p.links.some(o=>o.z.i===l.z.i&&o.z.p===l.z.p)){const a=get(p,l.a.i),z=get(p,l.z.i);if(a&&z&&a.page===z.page)p.links.push({id:l.id,a:{i:l.a.i,p:l.a.p},z:{i:l.z.i,p:l.z.p}});}
  for(const [k,v]of Object.entries(raw.sim&&typeof raw.sim==='object'?raw.sim:{}).slice(0,2000)){if(k==='clock'&&Number.isFinite(v))p.sim.clock=v;else if(/^(hi|ho|nv|com|ble)\d{1,4}$/.test(k)&&v&&typeof v==='object')p.sim[k]=Object.fromEntries(Object.entries(v).slice(0,20).filter(([a,b])=>/^\w{1,24}$/.test(a)&&(b===null||Number.isFinite(b)||typeof b==='boolean'||(typeof b==='string'&&b.length<16))));else if(k==='dp'&&Number.isFinite(v))p.sim.dp=v;}
  for(const id of ids)top=Math.max(top,+id.slice(1));p.seq=top;prune(lib,p);return p;
 }
 return {KINDS,clone,get,isPage,params,resource,device,range,blocksOf,freeNumber,ports,seen,shown,linked,nameOf,blank,sheet,add,link,prune,remove,tidy,dropSheet,inside,cut,pour,encapsulate,autolink,path,check,order,facets,show,Sim,clean,settings,sanitize};
})();

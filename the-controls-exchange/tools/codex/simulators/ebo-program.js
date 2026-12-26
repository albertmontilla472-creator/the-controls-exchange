// A function block program: adding and joining blocks, checking it, putting it in execution order and running its cycles.
// page is '' for the program itself or the id of a hierarchical function block (HFB). A wire runs from [from, fp] to [to, tp];
// fp and tp name the HFB's own port (the id of its HFAO, HFDO, HFAI or HFDI) or the input's name.
const EboProgram=(()=>{
 const {T}=EboBlocks,clone=v=>JSON.parse(JSON.stringify(v));
 const create=(name='Function Block Program')=>({name,seq:0,blocks:[],wires:[],consts:[]});
 const get=(p,id)=>p.blocks.find(b=>b.id===id),on=(p,page)=>p.blocks.filter(b=>b.page===page);
 const inside=(p,ids)=>{const all=[...ids];for(let k=0;k<all.length;k++)for(const b of p.blocks)if(b.page===all[k])all.push(b.id);return [...new Set(all)];};
 const wiresOn=(p,page)=>{const here=new Set(on(p,page).map(b=>b.id));return p.wires.filter(w=>here.has(w.from)&&here.has(w.to));};
 const byPlace=(a,b)=>a.y-b.y||a.x-b.x;
 const gates=(p,b,side)=>on(p,b.id).filter(c=>T[c.type].gate===side).sort(byPlace);
 function inputs(p,b){
  const d=T[b.type];
  if(d.expr)return EboExpr.parse(b.expr||'').names.map(id=>({id,t:EboExpr.typeOf(id),label:EboExpr.typeOf(id)==='B'?'Binary input':'Analog input'}));
  if(d.hfb)return gates(p,b,'in').map(g=>({id:g.id,t:T[g.type].port,label:g.ident||g.type,name:g.ident||g.type}));
  return d.inputs;
 }
 function outputs(p,b){const d=T[b.type];if(d.hfb)return gates(p,b,'out').map(g=>({id:g.id,name:g.ident||g.type}));return d.out?[{id:''}]:[];}
 const wireTo=(p,id,port)=>p.wires.find(w=>w.to===id&&w.tp===port);
 // The block that really feeds an input: looks through the walls of an HFB.
 function source(p,b,port){
  const w=T[b.type].gate==='in'?wireTo(p,b.page,b.id):wireTo(p,b.id,port);if(!w)return null;
  return get(p,T[get(p,w.from)?.type]?.hfb?w.fp:w.from)||null;
 }
 // B, I or R. 'num' while an operator still has nothing connected that tells.
 function typeOf(p,id,fp='',depth=0){
  const b=get(p,id);if(!b||depth>40)return 'num';const d=T[b.type];
  if(d.hfb){const g=get(p,fp);if(!g)return 'num';if(T[g.type].port==='B')return 'B';const s=source(p,g,'in');return s?typeOf(p,s.id,'',depth+1):'num';}
  if(d.gate==='out'){if(d.port==='B')return 'B';const s=source(p,b,'in');return s?typeOf(p,s.id,'',depth+1):'num';}
  if(d.out!=='num')return d.out;
  if(d.gate==='in'){const s=source(p,b);return s?typeOf(p,s.id,'',depth+1):'num';}
  const kinds=d.inputs.filter(i=>i.t==='A').map(i=>source(p,b,i.id)).filter(Boolean).map(s=>typeOf(p,s.id,'',depth+1));
  return !kinds.length?'num':kinds.includes('R')?'R':kinds.every(k=>k==='I')?'I':'num';
 }
 const WORD={B:'Binary',I:'Integer',R:'Real',A:'Analog',num:'Analog'};
 const fits=(out,into)=>into==='B'?out==='B':out!=='B'&&(into==='A'||out==='num'||out===into);
 function linkProblem(p,from,fp,to,tp){
  const a=get(p,from),b=get(p,to);if(!a||!b)return 'That block is gone.';
  if(a.page!==b.page)return 'Both blocks must be in the same diagram.';
  if(!outputs(p,a).some(o=>o.id===fp))return 'Start at an output.';
  const port=inputs(p,b).find(i=>i.id===tp);if(!port)return 'End at an input.';
  const t=typeOf(p,from,fp);if(!fits(t,port.t))return WORD[t]+' output can’t be connected to '+(/^[AI]/.test(WORD[port.t])?'an ':'a ')+WORD[port.t]+' input.';
  return '';
 }
 function link(p,from,fp,to,tp){
  const why=linkProblem(p,from,fp,to,tp);if(why)throw Error(why);
  p.wires=p.wires.filter(w=>!(w.to===to&&w.tp===tp));const w={id:'w'+(++p.seq),from,fp,to,tp};p.wires.push(w);return w;
 }
 const NAMED=t=>T[t].ext||T[t].gate||T[t].hfb||T[t].alarm;
 function freeName(p,base,page,skip){
  const used=new Set(p.blocks.filter(b=>b.id!==skip&&b.ident).map(b=>b.ident.toLowerCase()));let n=1;const stem=base.replace(/\d+$/,'')||'Signal';
  while(used.has((stem+n).toLowerCase()))n++;return stem+n;
 }
 function add(p,type,x,y,page='',o={}){
  const d=T[type];if(!d)throw Error('Unknown block '+type);
  if(d.gate&&!page)throw Error(type+' belongs inside a hierarchical function block. Expand an HFB first.');
  const b={id:'b'+(++p.seq),type,x,y,page,p:{},...o};
  if(d.params.length)b.p={...Object.fromEntries(d.params.map(q=>[q.id,q.def])),...o.p};
  if(NAMED(type)&&!b.ident)b.ident=freeName(p,type+'1',page);
  if(d.ext)b.pub??=true;if(d.pv)b.rw??=true;
  if(d.expr)b.expr??='';if(d.text){b.text??='Comment';b.size??=12;}if(d.box){b.w??=200;b.h??=120;}
  p.blocks.push(b);return b;
 }
 function remove(p,ids){const gone=new Set(inside(p,ids));p.blocks=p.blocks.filter(b=>!gone.has(b.id));p.wires=p.wires.filter(w=>!gone.has(w.from)&&!gone.has(w.to)&&!gone.has(w.fp)&&!gone.has(w.tp));}
 // After an edit, wires to inputs that no longer exist go away (an expression lost a letter, an HFB lost a port).
 function tidy(p){
  const ports=new Map();const has=(b,id,side)=>{const key=b.id+side;if(!ports.has(key))ports.set(key,new Set((side==='i'?inputs(p,b):outputs(p,b)).map(x=>x.id)));return ports.get(key).has(id);};
  const n=p.wires.length;p.wires=p.wires.filter(w=>{const a=get(p,w.from),b=get(p,w.to);return a&&b&&has(a,w.fp,'o')&&has(b,w.tp,'i');});return n-p.wires.length;
 }
 // ---- Copying ----------------------------------------------------------------
 function pick(p,ids){
  const all=new Set(inside(p,ids)),blocks=p.blocks.filter(b=>all.has(b.id)),names=new Set(blocks.flatMap(b=>Object.values(b.p)).filter(v=>typeof v==='string'));
  return clone({blocks,wires:p.wires.filter(w=>all.has(w.from)&&all.has(w.to)),top:[...ids],consts:p.consts.filter(c=>names.has(c.name))});
 }
 function insert(p,part,x,y,page=''){
  const top=new Set(part.top||part.blocks.filter(b=>!b.page).map(b=>b.id)),first=part.blocks.filter(b=>top.has(b.id));if(!first.length)return [];
  if(!page&&first.some(b=>T[b.type].gate))throw Error('HFB inputs and outputs can only be pasted inside a hierarchical function block.');
  const dx=x-Math.min(...first.map(b=>b.x)),dy=y-Math.min(...first.map(b=>b.y)),map=new Map();
  for(const b of part.blocks)map.set(b.id,'b'+(++p.seq));
  for(const b of part.blocks){
   const c=clone(b);c.id=map.get(b.id);if(top.has(b.id)){c.page=page;c.x+=dx;c.y+=dy;}else c.page=map.get(b.page);
   if(c.ident&&p.blocks.some(o=>o.ident?.toLowerCase()===c.ident.toLowerCase()&&(NAMED(c.type)?!T[c.type].gate||o.page===c.page:c.pub)))c.ident=freeName(p,c.ident,c.page);
   p.blocks.push(c);
  }
  for(const w of part.wires)p.wires.push({...w,id:'w'+(++p.seq),from:map.get(w.from),to:map.get(w.to),fp:map.get(w.fp)||w.fp,tp:map.get(w.tp)||w.tp});
  for(const c of part.consts||[])if(!p.consts.some(k=>k.name===c.name))p.consts.push(clone(c));
  return [...top].map(id=>map.get(id));
 }
 // Rebuilds a program from a file or saved work, keeping only what the editor knows.
 function clean(v){
  if(!v||!Array.isArray(v.blocks)||!Array.isArray(v.wires))throw Error('That file has no function block program in it.');
  const s=(x,n)=>typeof x==='string'?x.slice(0,n):'',num=(x,lo,hi)=>Number.isFinite(+x)?Math.max(lo,Math.min(hi,Math.round(+x/5)*5)):lo,p=create(s(v.name,60)||'Function Block Program'),ids=new Set();
  for(const b of v.blocks.slice(0,3000)){
   const d=T[b?.type];if(!d||!/^b\d+$/.test(b.id)||ids.has(b.id))continue;ids.add(b.id);const c={id:b.id,type:b.type,x:num(b.x,0,20000),y:num(b.y,0,20000),page:b.page&&/^b\d+$/.test(b.page)?b.page:'',p:{}};
   for(const q of d.params){const x=b.p?.[q.id];c.p[q.id]=q.text?s(x,2000)||q.def:typeof x==='string'?s(x,20):Number.isFinite(x)?x:q.def;}
   for(const [k,n]of [['ident',20],['desc',120],['unit',20],['color',10]])if(b[k])c[k]=s(b[k],n);for(const k of ['pub','rw','bold'])if(b[k]!==undefined)c[k]=!!b[k];if(b.backup===false)c.backup=false;
   if(d.expr)c.expr=s(b.expr,600);if(d.text){c.text=s(b.text,2000);c.size=Math.max(8,Math.min(40,+b.size||12));}if(d.box){c.w=num(b.w,30,6000);c.h=num(b.h,30,6000);}
   p.blocks.push(c);
  }
  p.blocks=p.blocks.filter(b=>!b.page||T[get(p,b.page)?.type]?.hfb);p.seq=Math.max(0,...[...p.blocks,...v.wires].map(x=>+String(x?.id).slice(1)||0));
  for(const w of v.wires.slice(0,6000)){if(!w||typeof w.tp!=='string')continue;try{const n=link(p,s(w.from,12),s(w.fp,12),s(w.to,12),s(w.tp,24));if(w.color)n.color=s(w.color,10);if(w.mark)n.mark=true;}catch{/* a wire that no longer fits is dropped */}}
  for(const c of (Array.isArray(v.consts)?v.consts:[]).slice(0,500))if(c&&!nameProblem(s(c.name,20)||'?')&&Number.isFinite(+c.value))p.consts.push({name:s(c.name,20),value:+c.value,unit:s(c.unit,20),desc:s(c.desc,120)});
  return p;
 }
 // ---- Checking and execution order --------------------------------------------
 const title=b=>T[b.type].name&&(b.ident?b.type+' “'+b.ident+'”':T[b.type].op?T[b.type].name+' operator':b.type);
 const nameProblem=n=>!/^[A-Za-z]/.test(n)?'must start with a letter':/[^A-Za-z0-9_]/.test(n)?'can only have letters, digits and underscores':n.length>20?'can’t be longer than 20 characters':'';
 function param(p,b,q){let v=b.p[q.id];if(q.text)return v;if(typeof v==='string'){const c=p.consts.find(k=>k.name===v);return c?Number(c.value):NaN;}return v===undefined?q.def:Number(v);}
 function compile(p){
  const errors=[],say=(b,text)=>errors.push({id:b?.id||'',page:b?.page||'',text:(b?title(b)+': ':'')+text}),nodes=[],info=new Map(),ids=new Map();
  for(const b of p.blocks){
   const d=T[b.type];
   if((d.ext||d.gate||d.hfb||d.alarm||b.pub)&&!b.ident)say(b,'needs an identifier'+(b.pub&&!d.ext&&!d.alarm?', because it is public.':'.'));
   if(b.ident){const why=nameProblem(b.ident);if(why)say(b,'the identifier '+why+'.');if(b.pub||d.ext||d.alarm){const k=b.ident.toLowerCase();if(ids.has(k))errors.push({id:b.id,page:b.page,text:'Two public blocks share the identifier “'+b.ident+'”. It must be unique.'});ids.set(k,b);}}
   if(d.hfb){for(const i of inputs(p,b))if(!wireTo(p,b.id,i.id))say(b,'input '+i.name+' is not connected.');continue;}
   if(d.text||d.box)continue;
   if(d.expr){const e=EboExpr.parse(b.expr||'');if(e.error)say(b,e.error);}
   const par={};for(const q of d.params){const v=param(p,b,q);if(!q.text&&!Number.isFinite(v))say(b,typeof b.p[q.id]==='string'?'there is no constant called “'+b.p[q.id]+'” for '+q.id+'.':q.id+' needs a number.');par[q.id]=v;}
   const bad=d.check?.(par);if(bad)say(b,bad);
   const feeds={};
   for(const i of d.gate==='in'?[{id:'in',t:d.port}]:inputs(p,b)){
    const s=source(p,b,i.id);if(!s){if(d.gate!=='in')say(b,'input '+(i.id==='in'||i.id==='a'&&d.inputs.length===1?'':i.id+' ')+'is not connected.');continue;}
    const t=typeOf(p,s.id);if(!fits(t,i.t))say(b,WORD[t]+' signal on '+WORD[i.t]+' input '+i.id+'.');
    feeds[i.id]=s.id;
   }
   nodes.push(b);info.set(b.id,{par,feeds,type:typeOf(p,b.id),cut:new Set()});
  }
  // A tracking signal that comes back from the block's own output uses the value of the cycle before.
  const next=new Map(nodes.map(b=>[b.id,[]]));for(const b of nodes)if(!T[b.type].unit)for(const [port,s]of Object.entries(info.get(b.id).feeds))next.get(s)?.push([b.id,port]);
  for(const b of nodes)for(const i of T[b.type].inputs)if(i.back&&info.get(b.id).feeds[i.id]){
   const goal=info.get(b.id).feeds[i.id],seen=new Set([b.id]),todo=[b.id];while(todo.length)for(const [n,port]of next.get(todo.pop())||[])if(!seen.has(n)&&!T[get(p,n).type].inputs.some(q=>q.id===port&&q.back&&n===b.id)){seen.add(n);todo.push(n);}
   if(seen.has(goal))info.get(b.id).cut.add(i.id);
  }
  const order=[],state=new Map(),loops=[];
  const visit=(id,path)=>{
   if(state.get(id)===2)return;if(state.get(id)===1){loops.push(path.slice(path.indexOf(id)));return;}
   state.set(id,1);const b=get(p,id),n=info.get(id);
   if(!T[b.type].unit)for(const [port,s]of Object.entries(n.feeds))if(!n.cut.has(port))visit(s,[...path,id]);
   state.set(id,2);order.push(id);
  };
  for(const b of nodes)visit(b.id,[]);
  for(const loop of loops)errors.push({id:loop[0],page:get(p,loop[0]).page,loop,text:'Illegal closed loop has been detected: '+loop.map(id=>title(get(p,id))).join(' > ')+'. Put a DELB, DELI or DELR in the loop.'});
  return {errors,order,info};
 }
 // ---- Running ------------------------------------------------------------------
 function start(p,done=compile(p)){return {p,...done,mem:new Map(),val:new Map(),cycle:0,at:0};}
 // Works out one block. step() does this for the whole cycle; the editor's Step button does it block by block.
 function one(rt,id,{dt,now,ext}){
  const b=get(rt.p,id),d=T[b.type],n=rt.info.get(id),i={};for(const [port,s]of Object.entries(n.feeds))i[port]=rt.val.get(s)??0;
  let mem=rt.mem.get(id);if(!mem)rt.mem.set(id,mem={});
  let v;
  if(d.expr){v=EboExpr.run(b.expr,i);v=b.type==='XPB'?v?1:0:b.type==='XPI'?Math.trunc(v):Math.fround(v);}
  else if(d.gate)v=i.in??0;
  else v=d.run({i,p:n.par,s:mem,dt,now,first:!mem.seen,cycle:rt.cycle+1,type:n.type,ext:d.ext==='in'?Number(ext?.(b)??0):0});
  mem.seen=true;if(!Number.isFinite(v))v=0;rt.val.set(id,v);return v;
 }
 function finish(rt){for(const id of rt.order)if(T[get(rt.p,id).type].unit){const n=rt.info.get(id);rt.mem.get(id).v=rt.val.get(n.feeds.in)??0;}rt.cycle++;rt.at=0;}
 function step(rt,x){for(;rt.at<rt.order.length;rt.at++)one(rt,rt.order[rt.at],x);finish(rt);}
 function write(rt,id,v){const b=get(rt.p,id);if(!b||!T[b.type].pv)return false;let mem=rt.mem.get(id);if(!mem)rt.mem.set(id,mem={});mem.v=b.type==='PVB'?v?1:0:b.type==='PVI'?Math.trunc(v):Math.fround(v);rt.val.set(id,mem.v);return true;}
 const externals=(p,side)=>p.blocks.filter(b=>T[b.type].ext===side),publics=p=>p.blocks.filter(b=>b.pub&&b.ident&&!T[b.type].ext);
 function show(v,type,digits=2){if(v===undefined||v===null)return '';if(type==='B')return v?'1':'0';if(type==='I')return String(Math.trunc(v));const s=Math.abs(v)>=1e6?v.toExponential(2):v.toFixed(digits);return s.replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'').replace(/^-0$/,'0');}
 return {create,clone,get,on,wiresOn,inside,inputs,outputs,wireTo,source,typeOf,WORD,linkProblem,link,add,remove,tidy,pick,insert,title,nameProblem,freeName,param,compile,clean,start,one,finish,step,write,externals,publics,show};
})();

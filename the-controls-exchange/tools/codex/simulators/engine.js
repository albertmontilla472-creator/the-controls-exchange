// Program simulator engine. Brand-neutral: it knows blocks, slots, links, sheets and a taught copy running in a
// simulated controller. Everything about one brand's tool lives in its library file (irm-blocks.js for Honeywell IRM).
// Values are numbers or null. Booleans are 0/1, enums are their number, +/-Infinity marks an open or shorted sensor.
const SimEngine=(()=>{
 const slotOf=(def,id)=>def.slots.find(s=>s.id===id);
 const clone=value=>JSON.parse(JSON.stringify(value));

 // ---- Editing rules -------------------------------------------------------
 // A sheet is one of the library's fixed sheets or the id of a folder block, so folders can nest.
 const blockOf=(program,id)=>program.blocks.find(b=>b.id===id);
 function rootOf(lib,program,sheet){let at=sheet,guard=0;while(at&&!lib.sheets.some(s=>s.id===at)){at=blockOf(program,at)?.sheet;if(++guard>20)return '';}return at||'';}
 function depth(lib,program,sheet){let at=sheet,n=0;while(at&&!lib.sheets.some(s=>s.id===at)&&n<20){at=blockOf(program,at)?.sheet;n++;}return n;}
 const inside=(program,id)=>{const all=[id];for(let k=0;k<all.length;k++)for(const b of program.blocks)if(b.sheet===all[k])all.push(b.id);return all;};
 // Options can depend on another setting, such as the characteristics of a UIO terminal.
 const options=(slot,params)=>typeof slot.opts==='function'?slot.opts(params||{}):slot.opts||[];
 // The rows a block shows: Execution, its open slots and the settings with a "P:" row. A linked slot always shows.
 function rows(lib,program,block){
  const def=lib.blocks[block.type],p={};for(const s of def.slots)if(s.k==='par')p[s.id]=Object.hasOwn(block.params,s.id)?block.params[s.id]:s.def;
  const linked=new Set();for(const l of program.links){if(l.to[0]===block.id)linked.add(l.to[1]);if(l.from[0]===block.id)linked.add(l.from[1]);}
  const list=[];if(!def.textBlock&&!def.noExec&&!lib.noOrder)list.push({exec:true});
  if(def.folder)for(const [id,slot,label]of block.expose||[]){const inner=blockOf(program,id),s=inner&&slotOf(lib.blocks[inner.type],slot);if(s)list.push({slot:s,block:inner,label});}
  for(const s of def.slots){
   if(s.k==='par'){if(s.row)list.push({slot:s,block,label:s.row});continue;}
   const open=linked.has(s.id)||((block.vis?.[s.id]??(s.on?1:0))===1&&(!s.shown||s.shown(p)));
   if(open)list.push({slot:s,block,label:s.label});
  }
  return list;
 }
 function uniqueName(program,base,sheet,max=60){
  base=base.slice(0,max);
  const names=new Set(program.blocks.filter(b=>b.sheet===sheet).map(b=>b.name));
  if(!names.has(base))return base;
  const name=n=>base.slice(0,max-String(n).length)+n;let n=1;while(names.has(name(n)))n++;
  return name(n);
 }
 function addBlock(lib,program,type,sheet,x,y,name,params={}){
  const def=lib.blocks[type];if(!def)throw Error('Unknown block '+type);
  const why=placement(lib,program,type,sheet);if(why)throw Error(why);
  const block={id:'b'+(++program.seq),type,name:uniqueName(program,name||def.name,sheet,def.folder?lib.folderName:undefined),sheet,x,y,params:{...params}};
  block.exec=def.noExec?0:nextExec(program,sheet);
  if(def.folder)block.expose=[];
  program.blocks.push(block);lib.added?.(program,block);return block;
 }
 const nextExec=(program,sheet)=>Math.max(0,...program.blocks.filter(b=>b.sheet===sheet).map(b=>b.exec))+1;
 function placement(lib,program,type,sheet){
  const def=lib.blocks[type],root=rootOf(lib,program,sheet);
  if(!root)return 'Open a program sheet first.';
  const own=lib.place?.(program,type,sheet);if(own)return own;
  const shut=lib.sheets.find(s=>s.id===root).locked;if(shut)return shut;
  if(def.any)return '';
  if(def.physical&&root!==lib.ioSheet)return lib.messages.physical;
  if(!def.physical&&root===lib.ioSheet)return lib.messages.logicOnIo;
  if(def.folder&&depth(lib,program,sheet)>=lib.maxNesting)return lib.messages.nesting;
  return '';
 }
 function linkProblem(lib,program,from,to){
  const a=program.blocks.find(b=>b.id===from[0]),b=program.blocks.find(x=>x.id===to[0]);
  if(!a||!b)return 'That block is no longer on the sheet.';
  if(a===b)return 'A block can’t be linked to itself.';
  const s=slotOf(lib.blocks[a.type],from[1]),t=slotOf(lib.blocks[b.type],to[1]);
  if(!s||s.k!=='out'||s.noLink)return 'Start the link at an output.';
  if(!t||t.k!=='in'||t.noLink)return 'End the link at an input.';
  if(!lib.fanIn?.(b,to[1])&&program.links.some(l=>l.to[0]===to[0]&&l.to[1]===to[1]))return b.name+' '+t.label+' already has a link. Delete that link first.';
  return lib.linkRule?.(program,a,from,b,to)||'';
 }
 function addLink(lib,program,from,to){
  const why=linkProblem(lib,program,from,to);if(why)throw Error(why);
  program.links.push({from:[...from],to:[...to]});
 }
 function removeBlocks(program,ids){
  const gone=new Set(ids.flatMap(id=>inside(program,id)));
  for(const b of program.blocks)if(b.expose)b.expose=b.expose.filter(x=>!gone.has(x[0]));
  program.blocks=program.blocks.filter(b=>!gone.has(b.id));
  program.links=program.links.filter(l=>!gone.has(l.from[0])&&!gone.has(l.to[0]));
 }
 // Put a block at a new place in its sheet's execution order and renumber the rest.
 function reorder(program,id,position){
  const block=program.blocks.find(b=>b.id===id);if(!block||!block.exec)return;
  const rest=program.blocks.filter(b=>b.sheet===block.sheet&&b.exec&&b!==block).sort((a,b)=>a.exec-b.exec);
  rest.splice(Math.max(0,Math.min(rest.length,Math.round(position)-1)),0,block);
  rest.forEach((b,i)=>{b.exec=i+1;});
 }
 // Accept only what a program may contain, so an opened file can't break the page.
 function sanitize(lib,raw){
  if(!raw||typeof raw!=='object'||raw.tool!==lib.id||!Array.isArray(raw.blocks)||!Array.isArray(raw.links))throw Error(lib.messages.badFile);
  if(lib.oldFile)raw=lib.oldFile(raw);
  const text=(v,max)=>typeof v==='string'?v.replace(/[\u0000-\u001f]/g,' ').slice(0,max):'';
  const program={tool:lib.id,v:1,title:text(raw.title,80)||'Untitled program',seq:0,blocks:[],links:[]};
  if(lib.models?.some(m=>m.id===raw.model))program.model=raw.model;else if(lib.models)program.model=lib.models[0].id;
  if(raw.teach==='immediate')program.teach='immediate';
  const ids=new Set();
  // Folders come before their contents, so every sheet a block names already exists.
  const waiting=raw.blocks.slice(0,lib.maxBlocks||400),ordered=[];
  for(let pass=0;pass<8&&waiting.length;pass++)for(let k=0;k<waiting.length;){const b=waiting[k];if(lib.sheets.some(s=>s.id===b?.sheet)||ordered.some(o=>o.id===b?.sheet&&lib.blocks[o.type]?.folder)){ordered.push(b);waiting.splice(k,1);}else k++;}
  for(const b of ordered){
   const def=lib.blocks[b?.type];
   if(!def||typeof b.id!=='string'||!/^b\d{1,9}$/.test(b.id)||+b.id.slice(1)>9e8||ids.has(b.id)||placement(lib,program,b.type,b.sheet))continue;
   ids.add(b.id);program.seq=Math.max(program.seq,Number(b.id.slice(1)));
   const num=(v,max)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.round(v))):0;
   const block={id:b.id,type:b.type,name:text(b.name,60)||def.name,sheet:b.sheet,x:num(b.x,20000),y:num(b.y,20000),exec:def.noExec?0:num(b.exec,9999),params:{}};
   if(text(b.note,200))block.note=text(b.note,200);
   if(Number.isFinite(b.w)&&b.w>=90&&b.w<=600&&Math.round(b.w/15)*15!==180)block.w=Math.round(b.w/15)*15;
   if(b.vis&&typeof b.vis==='object')for(const s of def.slots)if(Object.hasOwn(b.vis,s.id))(block.vis??={})[s.id]=b.vis[s.id]?1:0;
   for(const s of def.slots){
    if(s.k!=='par'||!b.params||!Object.hasOwn(b.params,s.id))continue;
    const v=b.params[s.id];
    if(s.t==='s')block.params[s.id]=typeof v==='string'?v.split('\n').map(x=>text(x,s.max||200)).join('\n').slice(0,s.max||200):'';
    else if(v===null&&s.nan)block.params[s.id]=null;
    else if(typeof v==='number'&&Number.isFinite(v)&&(s.t!=='e'||typeof s.opts!=='object'||s.opts.some(([n])=>n===v)))block.params[s.id]=v;
   }
   if(def.folder)block.expose=Array.isArray(b.expose)?b.expose.slice(0,40).filter(x=>Array.isArray(x)).map(x=>[String(x[0]),String(x[1]),text(x[2],60)]):[];
   if(Number.isInteger(b.oid)&&b.oid>0&&b.oid<4194303)block.oid=b.oid;
   program.blocks.push(block);
  }
  for(const block of program.blocks)lib.added?.(program,block);lib.extra?.(program,raw,text);
  for(const l of raw.links.slice(0,lib.maxLinks||2400)){
   if(!Array.isArray(l?.from)||!Array.isArray(l?.to))continue;
   const from=[String(l.from[0]),String(l.from[1])],to=[String(l.to[0]),String(l.to[1])];
   if(!linkProblem(lib,program,from,to))program.links.push({from,to});
  }
  for(const b of program.blocks)if(b.expose){const below=new Set(inside(program,b.id).slice(1));b.expose=b.expose.filter(([id,slot,label])=>{const x=below.has(id)&&blockOf(program,id),s=x&&slotOf(lib.blocks[x.type],slot);return s&&s.k!=='par'&&label;});}
  for(const sheet of [...lib.sheets.map(s=>s.id),...program.blocks.filter(b=>b.expose).map(b=>b.id)]){const list=program.blocks.filter(b=>b.sheet===sheet&&!lib.blocks[b.type].noExec).sort((a,b)=>a.exec-b.exec);list.forEach((b,i)=>{b.exec=i+1;});}
  return program;
 }
 // Blocks whose logic differs from the taught copy (added, edited, renamed, reordered or relinked), and how many were deleted. A moved block counts too, as in the tool.
 function differences(program,taught){
  const prints=p=>{const links=new Map();for(const l of p.links){const key=l.from.join('.')+'>'+l.to.join('.');for(const id of new Set([l.from[0],l.to[0]]))links.set(id,[...(links.get(id)||[]),key]);}
   return new Map(p.blocks.map(b=>[b.id,JSON.stringify([b.type,b.name,b.sheet,b.exec,b.x,b.y,b.w||0,Object.entries(b.params).sort(),(links.get(b.id)||[]).sort()])]));};
  const old=prints(taught),changed=new Set();
  for(const [id,now]of prints(program)){if(old.get(id)!==now)changed.add(id);old.delete(id);}
  return {changed,removed:old.size};
 }

 // ---- Simulated controller ------------------------------------------------
 class Controller{
  constructor(lib,plant){this.lib=lib;this.plant=plant;this.time=0;this.clock=lib.clock||0;this.tick=0;this.cells=new Map();this.program={blocks:[],links:[]};this.order={};this.errors={};this.load({tool:lib.id,v:1,seq:0,blocks:[],links:[]});}
  // Replace the running program but keep the state of blocks that are still there, as a normal teach does.
  load(program){
   const previous=this.cells,old=new Map(this.program.blocks.map(b=>[b.id,b]));
   this.program=clone(program);this.cells=new Map();
   for(const block of this.program.blocks){
    const def=this.lib.blocks[block.type],before=old.get(block.id),kept=before&&before.type===block.type?previous.get(block.id):null;
    const cell=kept||{o:{},i:{},s:{},live:def.live?def.live():null};
    cell.block=block;cell.def=def;cell.src={};
    this.cells.set(block.id,cell);
    if(def.taught)def.taught(cell,this.params(cell),before&&kept?before.params:null);
   }
   for(const l of this.program.links)if(this.cells.has(l.to[0])&&this.cells.has(l.from[0]))this.cells.get(l.to[0]).src[l.to[1]]=l.from;
   this.order={};this.roots={};
   for(const cell of this.cells.values()){
    if(cell.def.exec||cell.def.folder)(this.order[cell.block.sheet]??=[]).push(cell);
    (this.roots[rootOf(this.lib,this.program,cell.block.sheet)]??=[]).push(cell);
   }
   for(const list of Object.values(this.order))list.sort((a,b)=>a.block.exec-b.block.exec);
   this.faults=this.lib.faults?this.lib.faults(this.program):new Map();
   this.plant?.release?.();
  }
  // A power cycle: timers, latches and priorities start over. Blocks that keep a value in flash say so with keep().
  restart(){this.errors={};this.time=0;this.tick=0;this.eventTime=0;for(const cell of this.cells.values()){const kept=cell.def.keep?cell.def.keep(cell):null;cell.o={};cell.i={};cell.s={};if(cell.def.live)cell.live={...cell.def.live(),...kept};cell.boot=true;}}
  params(cell){const p={};for(const s of cell.def.slots)if(s.k==='par')p[s.id]=Object.hasOwn(cell.block.params,s.id)?cell.block.params[s.id]:s.def;if(this.lib.single)for(const id in p)p[id]=single(p[id]);return p;}
  pull(cell){
   for(const s of cell.def.slots){
    if(s.k!=='in')continue;
    const from=cell.src[s.id],source=from&&this.cells.get(from[0]);
    const v=source?source.o[from[1]]:null;
    cell.i[s.id]=v===undefined?null:v;
   }
  }
  run(cell,dt){
   this.pull(cell);
   const p=this.params(cell),i=cell.i,controller=this;
   const context={dt,p,i,o:cell.o,s:cell.s,live:cell.live,time:this.time,plant:this.plant,block:cell.block,fault:this.faults.get(cell.block.id)||'',lastError:this.lastError(cell.block),boot:!!cell.boot,now:()=>new Date(controller.clock),
    linked:id=>!!cell.src[id],
    // "In & Par" slots: a linked value wins, the parameter is used when the input is null.
    v:id=>i[id]!==null&&i[id]!==undefined?i[id]:(p[id+'Par']===undefined?null:p[id+'Par']),
    b:id=>{const v=context.v(id);return v===null?null:v!==0;},
    error:code=>{const e=controller.errors[cell.block.sheet]??=[null,null];e[1]={code,exec:cell.block.exec};}};
   cell.def.exec(context);cell.boot=false;
   for(const s of cell.def.slots)if(s.k==='out'){const v=cell.o[s.id];if(v===undefined||Number.isNaN(v))cell.o[s.id]=null;else if(typeof v==='boolean')cell.o[s.id]=v?1:0;else if(this.lib.single&&Number.isFinite(v)){const f=single(v);if(Number.isFinite(f))cell.o[s.id]=f;else{cell.o[s.id]=null;context.error(2);}}}
  }
  // The last error on a block's sheet: from the blocks that ran before it, or from the previous cycle of the ones after it.
  lastError(block){const [old,now]=this.errors[block.sheet]||[];return now||(old&&old.exec>block.exec?old:null)||{code:0,exec:0};}
  // A folder runs everything inside it at its own place in the order.
  runSheet(id,dt,filter){const e=this.errors[id];if(e){e[0]=e[1];e[1]=null;}for(const cell of this.order[id]||[])if(cell.def.folder)this.runSheet(cell.block.id,dt,filter);else if(!filter||filter(cell))this.run(cell,dt);}
  // One 500 ms controller cycle. The library decides which sheets run and when.
  step(){
   const dt=this.lib.cycle;this.tick++;this.time+=dt;this.clock+=dt*1000;
   this.lib.schedule(this,dt);
   this.plant?.step?.(dt);
  }
  output(id,slot){const cell=this.cells.get(id);return cell?cell.o[slot]??null:null;}
  input(id,slot){const cell=this.cells.get(id);return cell?cell.i[slot]??null:null;}
 }

 // A library with single:true calculates with 32-bit numbers, as its controller does. Whole numbers stay exact up to 31 bits.
 const single=v=>typeof v!=='number'||(Number.isInteger(v)&&Math.abs(v)<=2147483647)?v:Math.fround(v);

 // ---- Text ---------------------------------------------------------------
 function number(v,dec=2){
  if(v===null||v===undefined||Number.isNaN(v))return 'nan';
  if(v===Infinity)return '+inf';if(v===-Infinity)return '-inf';
  // A tie goes to the even digit: 0.125 is 0.12.
  let text=v.toFixed(dec);const n=Math.abs(v)*10**dec;if(n%1===0.5&&Math.floor(n)%2===0&&/50*$/.test(Math.abs(v).toFixed(dec+30).slice(-30)))text=(Math.sign(v)*Math.floor(n)/10**dec).toFixed(dec);return Number(text)===0?text.replace('-',''):text;
 }
 function show(slot,v,params){
  if(v===null||v===undefined)return '- {null}';
  if(slot.t==='b')return (slot.text||['false','true'])[v?1:0]+(slot.plain?'':' {ok}');
  if(slot.t==='e'){const o=options(slot,params).find(([n])=>n===v);return (o?o[1]:number(v,2))+(slot.plain?'':' {ok}');}
  return number(v,slot.dec??2)+(slot.unit?' '+slot.unit:'')+' {ok}';
 }
 function showParam(slot,v,params){
  if(slot.t==='s')return v||'';
  if(slot.t==='b')return (slot.text||['false','true'])[v?1:0];
  if(slot.t==='e')return options(slot,params).find(([n])=>n===v)?.[1]??'';
  return number(v,slot.dec??2)+(slot.unit&&v!==null?' '+slot.unit:'');
 }
 return {slotOf,clone,blockOf,rows,rootOf,depth,inside,options,uniqueName,addBlock,placement,linkProblem,addLink,removeBlocks,reorder,sanitize,differences,Controller,number,show,showParam};
})();

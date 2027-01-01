// The station's side of the controller: its BACnet objects, the Points folder and what the station writes to them.
const IrmStation=(()=>{
 const {blockOf}=SimEngine,valid=v=>v!==null&&v!==undefined&&!Number.isNaN(v);
 // Block type -> BACnet object type, value type, and how the object takes a write.
 const OBJECTS={BacnetNumericInput:['analogInput','n','input'],BacnetNumericOutput:['analogOutput','n','output'],BacnetNumericValue:['analogValue','n','value'],BacnetBooleanInput:['binaryInput','b','input'],BacnetBooleanOutput:['binaryOutput','b','output'],BacnetBooleanValue:['binaryValue','b','value'],BacnetEnumOutput:['multiStateOutput','e','output'],BacnetEnumValue:['multiStateValue','e','value']};
 const ORDER=Object.values(OBJECTS).map(o=>o[0]),TYPE=Object.fromEntries(Object.values(OBJECTS).map(([id,t,role])=>[id,{t,role}]));
 const PROPS={presentValue:'Present Value',outOfService:'Out Of Service'},KINDS={n:'Numeric',b:'Boolean',e:'Enum'};
 const objectOf=b=>{const o=OBJECTS[b?.type];return o?{object:o[0]+':'+b.oid,type:o[0],n:b.oid,t:o[1],role:o[2]}:null;};

 // Every BACnet block gets its own object instance, as the tool numbers them.
 IRM.added=(program,block)=>{
  const type=OBJECTS[block.type]?.[0];if(!type){delete block.oid;return;}
  const taken=program.blocks.filter(b=>b!==block&&OBJECTS[b.type]?.[0]===type).map(b=>b.oid||0);if(!block.oid||taken.includes(block.oid))block.oid=Math.max(0,...taken)+1;
 };
 // What a saved program may carry besides blocks and links: the Control Manager texts, the device name and the points.
 IRM.extra=(program,raw,text)=>{
  program.rules=2;
  for(const [key,max]of [['author',60],['description',200],['appType',60],['device',40]])if(text(raw[key],max))program[key]=text(raw[key],max);
  const list=[];for(let pass=0;pass<6;pass++)for(const p of Array.isArray(raw.points)?raw.points.slice(0,600):[]){
   if(!p||typeof p.id!=='string'||!/^p\d{1,5}$/.test(p.id)||list.some(o=>o.id===p.id)||(p.folder&&!list.some(o=>o.id===p.folder&&o.kind==='folder'))||!text(p.name,60))continue;
   const at={id:p.id,folder:p.folder||'',name:text(p.name,60)};if(p.kind==='folder'){list.push({...at,kind:'folder'});continue;}
   const type=TYPE[String(p.object).split(':')[0]];if(!type||!/^\w+:\d{1,7}$/.test(p.object)||!PROPS[p.prop])continue;
   list.push({...at,object:p.object,prop:p.prop,t:p.prop==='outOfService'?'b':type.t,w:p.w&&(type.role!=='input'||p.prop==='outOfService')?1:0,...(text(p.description,200)?{description:text(p.description,200)}:{})});
  }
  if(list.length)program.points=list;
 };

 // Discover asks the controller, so it finds only the BACnet objects of the program that was taught to it.
 function discover(ctl){
  const blocks=ctl.program.blocks.filter(b=>OBJECTS[b.type]),count={};for(const b of blocks)count[b.name]=(count[b.name]||0)+1;
  return blocks.map(b=>{const folder=blockOf(ctl.program,b.sheet);return {...objectOf(b),name:count[b.name]>1&&folder?folder.name+'_'+b.name:b.name,description:b.params.description||''};}).sort((a,b)=>ORDER.indexOf(a.type)-ORDER.indexOf(b.type)||a.n-b.n);
 }

 // ---- The Points folder of the program file ----
 const points=program=>program.points||[],pointOf=(program,id)=>points(program).find(p=>p.id===id);
 const inFolder=(program,folder)=>points(program).filter(p=>p.folder===folder);
 function addPoint(program,point){
  const list=program.points??=[],base=point.name,names=new Set(inFolder(program,point.folder||'').map(p=>p.name));let name=base,n=1;while(names.has(name))name=base+n++;
  const made={id:'p'+(Math.max(0,...list.map(p=>+p.id.slice(1)))+1),folder:'',...point,name};list.push(made);return made;
 }
 function removePoints(program,ids){const gone=new Set(ids);for(let again=true;again;){again=false;for(const p of points(program))if(!gone.has(p.id)&&gone.has(p.folder)){gone.add(p.id);again=true;}}program.points=points(program).filter(p=>!gone.has(p.id));if(!program.points.length)delete program.points;}
 const kindLabel=p=>p.kind==='folder'?'Bacnet Point Folder':KINDS[p.t]+(p.w?' Writable':' Point');

 // ---- Live values: 16 inputs and a fallback for each writable point, as a station keeps them ----
 class Station{
  constructor(ctl){this.ctl=ctl;this.live={};this.seen=null;}
  cell(point){
   if(this.seen!==this.ctl.program){this.seen=this.ctl.program;this.index=new Map();for(const c of this.ctl.cells.values()){const o=objectOf(c.block);if(o)this.index.set(o.object,c);}}
   return this.index.get(point.object)||null;
  }
  state(id){return this.live[id]??={in:{}};}
  level(point){const s=this.live[point.id];if(!s)return 0;for(let n=1;n<=16;n++)if(valid(s.in[n]))return n;return valid(s.fallback)?17:0;}
  read(point){
   const c=this.cell(point);if(!c)return {v:null,ok:false,why:'The controller has no '+point.object+'. Teach the program or run Discover again.'};
   const role=TYPE[point.object.split(':')[0]].role;return {ok:true,v:point.prop==='outOfService'?(c.live.oos?1:0):c.o[role==='output'?'pv':'out']??null};
  }
  // "72.00 {ok} @ def", "85.00 {overridden} @ 8"
  text(point){
   const r=this.read(point),n=this.level(point);if(!r.ok)return '- {fault}';
   const v=r.v===null?'-':point.t==='b'?(r.v?'true':'false'):SimEngine.number(r.v,point.t==='e'?0:2),state=r.v===null?'null':n===1||n===8?'overridden':'ok';
   return v+' {'+state+'}'+(point.w&&n?' @ '+(n===17?'def':n):'');
  }
  put(point,n,v){const s=this.state(point.id);if(n===17){if(valid(v))s.fallback=v;else delete s.fallback;}else if(valid(v))s.in[n]=v;else delete s.in[n];if(n===8)delete s.until;this.apply(point);}
  override(point,v,seconds=0){this.put(point,8,v);if(seconds)this.state(point.id).until=this.ctl.clock+seconds*1000;}
  serve(cell,on){if(!!cell.live.oos===on)return;if(on&&!cell.live.prio)cell.live.pv=cell.o.out??cell.live.pv??null;cell.live.oos=on;}
  // Send the winning value to the object. An output keeps it in its own priority array, a value object keeps the last write.
  apply(point){
   const c=this.cell(point),s=this.state(point.id),n=this.level(point);if(!c||!point.w)return;const v=n===17?s.fallback:n?s.in[n]:null;
   if(point.prop==='outOfService'){if(valid(v))this.serve(c,!!v);return;}
   const role=TYPE[point.object.split(':')[0]].role;
   if(role==='output'){const at=Math.min(n,16);if(s.wrote&&s.wrote!==at)c.live.prio[s.wrote]=null;if(at)c.live.prio[at]=v;s.wrote=at;}
   else if(valid(v)&&(role!=='input'||c.live.oos)){c.live.pv=v;c.live.writes=(c.live.writes||0)+1;}
  }
  // Why a write would not reach the program right now.
  blocked(point){
   const c=this.cell(point);if(!c||point.prop!=='presentValue')return '';const role=TYPE[point.object.split(':')[0]].role;
   if(role==='input'&&!c.live.oos)return 'The controller refuses the write until Out Of Service is true.';
   if(role==='output'&&c.live.oos)return 'The object is Out Of Service, so its Out stays where it is.';
   return role==='value'&&!c.live.oos&&c.src.in&&valid(c.i.in)?'In of '+c.block.name+' is linked, and the link wins over the written value.':'';
  }
  // After a restart the station writes its values again.
  again(list){for(const p of list)if(p.object){const s=this.live[p.id];if(s)s.wrote=0;this.apply(p);}}
  tick(list){for(const p of list){const s=this.live[p.id];if(s?.until&&this.ctl.clock>=s.until)this.put(p,8,null);}}
  release(list){for(const p of list)if(p.object&&this.live[p.id]){this.put(p,1,null);this.put(p,8,null);}}
  load(raw,list){this.live={};if(raw&&typeof raw==='object')for(const p of list){const from=raw[p.id];if(!p.object||!from||typeof from!=='object')continue;const s=this.state(p.id);for(let n=1;n<=16;n++)if(Number.isFinite(from.in?.[n]))s.in[n]=from.in[n];if(Number.isFinite(from.fallback))s.fallback=from.fallback;if(Number.isFinite(from.until))s.until=from.until;}}
 }
 return {OBJECTS,TYPE,PROPS,Station,objectOf,discover,points,pointOf,inFolder,addPoint,removePoints,kindLabel};
})();

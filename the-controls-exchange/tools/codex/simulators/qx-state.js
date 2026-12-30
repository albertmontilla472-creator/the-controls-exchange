// The project, undo, the open editors and the options of the QronoX simulator. Everything stays in the browser.
const QxState=(()=>{
 const G=QxGraph,Io=QxIo,KEY='controls-exchange-qronox-sim-v1',LANGS=['ST','FBD','LD','CFC','SFC'],KINDS=['program','fb','function','method','action','gvl','dut'];
 const OPT={tabs:['start'],tab:'start',shut:{},left:'devices',right:'io',help:'',low:'messages',lowOpen:true,watch:[[],[]],box:true,w1:226,w2:168,w3:322,h1:190,h2:170,split:42,zoom:100,radix:'dec',speed:1,auto:true,decl:'text',link:'usb',port:false,rule:false};
 const S={prj:null,app:null,plc:QxPlc.create(),online:false,opt:structuredClone(OPT),dirty:false,msgs:[],when:'',prepared:new Map(),undo:[],redo:[],clip:null,sel:'',marks:[]};
 let last='',timer=0,due=0;
 const newId=()=>G.uid(),pou=id=>S.prj.pous.find(p=>p.id===id)||null,named=n=>S.prj.pous.find(p=>p.name.toUpperCase()===String(n).toUpperCase()&&p.kind!=='method'&&p.kind!=='action')||null;
 const HEAD={program:'PROGRAM ',fb:'FUNCTION_BLOCK ',function:'FUNCTION ',method:'METHOD '};
 // A new object with the declaration that the tool writes into it
 function object(kind,name,lang='ST',more={}){
  const o={id:newId(),name,kind,lang,decl:'',...more};
  if(kind==='gvl')o.decl='VAR_GLOBAL\nEND_VAR\n';else if(kind==='dut'){const d=more.dut||'struct';delete o.dut;o.decl=d==='enum'?"{attribute 'qualified_only'}\n{attribute 'strict'}\nTYPE "+name+' :\n(\n\tenum_member := 0\n);\nEND_TYPE\n':d==='alias'?'TYPE '+name+' : '+(more.base||'INT')+'; END_TYPE\n':'TYPE '+name+(more.base?' EXTENDS '+more.base:'')+' :\nSTRUCT\nEND_STRUCT\nEND_TYPE\n';delete o.base;}
  else if(kind!=='action'){o.decl=HEAD[kind]+name+(more.base&&kind==='fb'?' EXTENDS '+more.base:'')+(kind==='function'?' : '+(more.ret||'BOOL'):kind==='method'&&more.ret?' : '+more.ret:'')+'\nVAR_INPUT\nEND_VAR\n'+(kind==='fb'?'VAR_OUTPUT\nEND_VAR\n':'')+'VAR\nEND_VAR\n';if(kind==='program')o.decl='PROGRAM '+name+'\nVAR\nEND_VAR\n';delete o.ret;delete o.base;}
  if(!['gvl','dut'].includes(kind))empty(o);return o;
 }
 // An empty body in the language of the object
 function empty(o){delete o.body;delete o.nets;delete o.cfc;delete o.sfc;if(o.lang==='ST')o.body='';else if(o.lang==='CFC')o.cfc={els:[],wires:[]};else if(o.lang==='SFC')o.sfc=[{k:'step',id:newId(),n:'Init',init:true,acts:[]},{k:'tr',id:newId(),n:'Trans0',t:'TRUE'},{k:'jump',id:newId(),to:'Init'}];else o.nets=[o.lang==='LD'?G.net(G.ser()):G.net(null)];return o;}
 const cpu=()=>({type:'CPU',name:'Slots',slots:[null,null,null,null]});
 function blank(name='Untitled1',lang='ST'){
  const main=object('program','PLC_PRG',lang);return {v:1,name,pous:[main],folders:[],libs:['Standard'],tasks:[task('MainTask',['PLC_PRG'])],racks:[cpu()],info:{title:'',version:'',author:'',about:''},stopOut:'keep',refresh:true};
 }
 const task=(name,calls=[],o={})=>({id:newId(),name,type:'cyclic',interval:'t#20ms',prio:1,watchdog:{on:false,time:'t#100ms',sens:1},event:'',calls:calls.map(n=>({n,note:''})),...o});
 // What the controller needs. The calls of a task are kept with a comment in the project.
 const forBuild=()=>build(S.prj);

 // ---- Undo ----
 let group='',groupAt=0;
 const text=()=>JSON.stringify(S.prj);
 // Every change goes through here. Changes of the same kind in a row count as one step.
 function change(run,same=''){
  const now=performance.now();if(!same||same!==group||now-groupAt>1500){S.undo.push(text());if(S.undo.length>80)S.undo.shift();}group=same;groupAt=now;S.redo.length=0;const r=run(S.prj);S.dirty=true;touched();return r;
 }
 function back(a,b){if(!a.length)return false;b.push(text());S.prj=JSON.parse(a.pop());group='';S.dirty=true;touched();return true;}
 const undo=()=>back(S.undo,S.redo),redo=()=>back(S.redo,S.undo);
 let ui=null;const touched=()=>{S.app=null;ui?.changed();store();},attach=x=>{ui=x;};

 // ---- Saving ----
 const all=()=>JSON.stringify({v:1,prj:S.prj,dirty:S.dirty,opt:S.opt,loaded:S.plc.prj?S.loaded:null,run:S.plc.state==='run',io:[...S.plc.io]});
 function store(ms=300){const at=performance.now()+ms;if(timer&&due<=at)return;clearTimeout(timer);due=at;timer=setTimeout(now,ms);}
 function now(){clearTimeout(timer);timer=0;const t=all();if(t===last)return;try{localStorage.setItem(KEY,t);last=t;}catch{Wb.toast('The browser has no room left to save. Save the project to a file.',true);}}
 const str=(v,n=200)=>typeof v==='string'?v.slice(0,n):'',list=(v,n=400)=>Array.isArray(v)?v.slice(0,n):[],num=(v,d=0)=>Number.isFinite(v)?v:d,WORD=/^[A-Za-z_]\w{0,60}$/;
 const isId=v=>typeof v==='string'&&/^[a-z0-9_]{1,24}$/i.test(v);
 // ---- Reading a saved project: only known parts, with the right types ----
 function goodNode(n,deep=0){
  if(!n||typeof n!=='object'||deep>40)return null;const id=isId(n.id)?n.id:newId();if(n.k==='v')return {id,k:'v',t:str(n.t,300),...(n.neg?{neg:true}:{}),...(n.edge==='R'||n.edge==='F'?{edge:n.edge}:{})};if(n.k==='r')return {id,k:'r'};
  if(n.k==='s'||n.k==='p')return {id,k:n.k,list:list(n.list,60).map(c=>goodNode(c,deep+1)).filter(Boolean)};
  if(n.k==='b')return {id,k:'b',n:str(n.n,80),inst:str(n.inst,80),in:list(n.in,60).map(p=>({n:str(p?.n,60),x:goodNode(p?.x,deep+1)})),out:list(n.out,60).map(p=>({n:str(p?.n,60),to:list(p?.to,20).map(goodCoil)})),main:num(n.main),...(n.neg?{neg:true}:{}),...(n.edge==='R'||n.edge==='F'?{edge:n.edge}:{}),...(n.en?{en:true}:{}),...(typeof n.code==='string'?{code:str(n.code,4000)}:{})};return null;
 }
 const goodCoil=c=>({id:isId(c?.id)?c.id:newId(),t:str(c?.t,300),m:['N','S','R'].includes(c?.m)?c.m:''});
 const goodNet=(n,ld)=>({id:isId(n?.id)?n.id:newId(),title:str(n?.title),note:str(n?.note,1000),label:str(n?.label,60),x:goodNode(n?.x)||(ld?G.ser():null),to:list(n?.to,30).map(goodCoil),...(n?.off?{off:true}:{}),...(n?.end?{end:{k:n.end.k==='ret'?'ret':'jmp',t:str(n.end.t,60),id:isId(n.end.id)?n.end.id:newId()}}:{})});
 function goodCfc(c){
  const els=list(c?.els,800).map(e=>{if(!['in','out','box','jump','label','return','note','mark','sink'].includes(e?.k)||!isId(e.id))return null;const o={id:e.id,k:e.k,x:Math.max(0,Math.min(20000,num(e.x))),y:Math.max(0,Math.min(20000,num(e.y)))};if(e.k==='box')Object.assign(o,{n:str(e.n,80),inst:str(e.inst,80),in:list(e.in,60).map(p=>({n:str(p?.n,60),...(p?.neg?{neg:true}:{})})),out:list(e.out,60).map(p=>({n:str(p?.n,60)}))});else o.t=str(e.t,e.k==='note'?1000:300);if(e.k==='out'){if(['S','R'].includes(e.m))o.m=e.m;if(e.neg)o.neg=true;}for(const k of ['w','h'])if(Number.isFinite(e[k]))o[k]=Math.max(20,Math.min(900,e[k]));return o;}).filter(Boolean),ids=new Set(els.map(e=>e.id));
  return {els,wires:list(c?.wires,1500).filter(w=>ids.has(w?.a?.[0])&&ids.has(w?.b?.[0])&&typeof w.a[1]==='string'&&typeof w.b[1]==='string').map(w=>({id:isId(w.id)?w.id:newId(),a:[w.a[0],w.a[1].slice(0,60)],b:[w.b[0],w.b[1].slice(0,60)]}))};
 }
 const goodSeq=(q,d=0)=>d>12?[]:list(q,120).map(e=>{const id=isId(e?.id)?e.id:newId();if(e?.k==='step')return {k:'step',id,n:str(e.n,60)||'Step',...(e.init?{init:true}:{}),min:str(e.min,80),max:str(e.max,80),entry:str(e.entry,60),main:str(e.main,60),exit:str(e.exit,60),note:str(e.note,400),acts:list(e.acts,30).map(a=>({q:G.QUAL.includes(a?.q)?a.q:'N',t:str(a?.t,80),n:str(a?.n,120)}))};if(e?.k==='tr')return {k:'tr',id,n:str(e.n,60),t:str(e.t,300)};if(e?.k==='jump')return {k:'jump',id,to:str(e.to,60)};if(e?.k==='alt'||e?.k==='par')return {k:e.k,id,list:list(e.list,12).map(s=>goodSeq(s,d+1))};return null;}).filter(Boolean);
 function good(raw){
  if(!raw||typeof raw!=='object'||!Array.isArray(raw.pous))return null;const out=blank(str(raw.name,60)||'Untitled1');out.pous=[];const ids=new Set();
  for(const p of list(raw.pous,300)){if(!KINDS.includes(p?.kind)||!WORD.test(p.name||'')||!isId(p.id)||ids.has(p.id))continue;ids.add(p.id);const o={id:p.id,name:p.name,kind:p.kind,lang:LANGS.includes(p.lang)?p.lang:'ST',decl:str(p.decl,60000)};if(isId(p.parent))o.parent=p.parent;if(isId(p.dir))o.dir=p.dir;if(!['gvl','dut'].includes(p.kind)){if(o.lang==='ST')o.body=str(p.body,200000);else if(o.lang==='CFC')o.cfc=goodCfc(p.cfc);else if(o.lang==='SFC')o.sfc=goodSeq(p.sfc);else o.nets=list(p.nets,300).map(n=>goodNet(n,o.lang==='LD'));}out.pous.push(o);}
  out.pous=out.pous.filter(p=>!['method','action'].includes(p.kind)||out.pous.some(q=>q.id===p.parent));
  out.folders=list(raw.folders,60).filter(f=>isId(f?.id)&&str(f.name,60)).map(f=>({id:f.id,name:str(f.name,60),...(isId(f.dir)?{dir:f.dir}:{})}));out.libs=list(raw.libs,20).filter(l=>QxLib.LIBS[l]);
  out.tasks=list(raw.tasks,20).filter(t=>WORD.test(t?.name||'')).map(t=>({id:isId(t.id)?t.id:newId(),name:t.name,type:['cyclic','freewheeling','event'].includes(t.type)?t.type:'cyclic',interval:str(t.interval,40)||'t#20ms',prio:Math.max(0,Math.min(31,Math.trunc(num(t.prio,1)))),watchdog:{on:!!t.watchdog?.on,time:str(t.watchdog?.time,40)||'t#100ms',sens:Math.max(1,Math.trunc(num(t.watchdog?.sens,1)))},event:str(t.event,200),calls:list(t.calls,60).map(c=>({n:str(typeof c==='string'?c:c?.n,60),note:str(c?.note,200)})).filter(c=>c.n)}));
  const racks=list(raw.racks,13).map((r,i)=>({type:i?r?.type==='C100'?'C100':'C200':'CPU',name:i?str(r?.name,40)||'Holder_'+i:'Slots',slots:[0,1,2,3].map(k=>{const m=r?.slots?.[k];if(!m||!Io.MODS[m.mod])return null;const n=Io.module(m.mod,WORD.test(m.name||'')?m.name:undefined);n.ch.forEach((c,j)=>{const w=m.ch?.[j];if(!w)return;c.v=str(w.v,200);c.note=str(w.note,120);if(c.mode&&Io.MODS[m.mod].modes[w.mode])c.mode=w.mode;if(['open','short'].includes(w.wire))c.wire=w.wire;});return n;})}));if(racks.length)out.racks=racks;
  const i=raw.info||{};out.info={title:str(i.title,120),version:str(i.version,40),author:str(i.author,80),about:str(i.about,1000)};out.stopOut=raw.stopOut==='default'?'default':'keep';out.refresh=raw.refresh!==false;return out;
 }
 function take(prj,{keep}={}){S.prj=prj;G.seed(prj);S.app=null;S.undo.length=S.redo.length=0;S.prepared.clear();S.msgs=[];S.when='';S.sel='';S.dirty=false;if(!keep){S.opt.tabs=S.opt.tabs.filter(t=>t==='start');S.opt.tab=S.opt.tabs[0]||'';S.opt.watch=[[],[]];}}
 function load(){
  let raw=null;try{raw=JSON.parse(localStorage.getItem(KEY));}catch{}
  let prj=null;try{prj=good(raw?.prj);}catch{}
  S.prj=null;const o=raw?.opt;
  if(prj){take(prj);S.dirty=!!raw.dirty;}
  if(o&&typeof o==='object'){
   const one=(k,l)=>{if(l.includes(o[k]))S.opt[k]=o[k];},between=(k,a,b)=>{if(Number.isFinite(o[k])&&o[k]>=a&&o[k]<=b)S.opt[k]=o[k];};one('left',['devices','pous']);one('right',['io','examples','help']);one('low',['messages','watch0','watch1','breakpoints','stack','cross']);one('radix',['dec','bin','hex']);one('decl',['text','table']);one('speed',[1,10,60]);one('link',['usb','eth']);
   for(const k of ['lowOpen','box','auto','port','rule'])if(typeof o[k]==='boolean')S.opt[k]=o[k];between('w1',140,480);between('w2',120,360);between('w3',250,700);between('h1',60,600);between('h2',80,600);between('split',5,95);between('zoom',25,400);S.opt.help=str(o.help,60);
   if(prj){S.opt.tabs=[...new Set(list(o.tabs,40).filter(t=>typeof t==='string'&&alive(t)))];S.opt.tab=S.opt.tabs.includes(o.tab)?o.tab:S.opt.tabs[0]||'';S.opt.watch=[0,1].map(k=>list(o.watch?.[k],200).filter(x=>typeof x==='string').map(x=>x.slice(0,200)));}
   if(o.shut&&typeof o.shut==='object')for(const [k,v]of Object.entries(o.shut).slice(0,300))S.opt.shut[k]=!!v;
  }
  // The controller keeps what was loaded into it.
  if(prj){for(const e of list(raw.io,1000))if(Array.isArray(e)&&typeof e[0]==='string'&&['number','boolean'].includes(typeof e[1]))S.plc.io.set(e[0],e[1]);try{const b=raw.loaded&&good(JSON.parse(raw.loaded));if(b){G.seed(b);const app=QxCompile.build(build(b));if(!app.errors){S.loaded=raw.loaded;S.plc.download(build(b),app);S.plc.log.length=0;if(raw.run)S.plc.start();}}}catch{}}
  last=prj?all():'';return !!prj;
 }
 // A plain name on a channel that no global list has is a new variable: it is declared by the I/O mapping itself.
 function mapped(p){const have=new Set();for(const q of p.pous)if(q.kind==='gvl'){const d=QxParse.decl(q.decl);if(!d.attrs?.includes('qualified_only'))for(const v of d.vars||[])have.add(v.key);}const out=new Map();for(const c of Io.channels(p)){const n=c.s.ch[c.c].v.trim();if(WORD.test(n)&&!have.has(n.toUpperCase())&&!out.has(n.toUpperCase()))out.set(n.toUpperCase(),{n,t:c.type.name});}return [...out.values()];}
 const build=p=>{const m=mapped(p);return {...p,pous:m.length?[...p.pous,{id:'iomap',name:'IoConfig_Globals_Mapping',kind:'gvl',lang:'ST',decl:'VAR_GLOBAL\n'+m.map(v=>'\t'+v.n+' : '+v.t+';\n').join('')+'END_VAR\n'}]:p.pous,tasks:p.tasks.map(t=>({...t,calls:t.calls.map(c=>c.n)}))};};
 // Is the thing behind a tab still there?   p:<id> object, m:<rack>.<slot> module, t:<id> task, and the fixed pages
 function alive(t){if(['start','device','system','tasks','libs','info'].includes(t))return true;const [k,v]=[t[0],t.slice(2)];if(t[1]!==':')return false;if(k==='p')return !!pou(v);if(k==='t')return S.prj.tasks.some(x=>x.id===v);if(k==='m'){const [a,b]=v.split('.').map(Number);return !!S.prj.racks[a]?.slots[b];}return false;}
 function erase(){clearTimeout(timer);timer=0;S.plc=QxPlc.create();S.online=false;S.loaded=null;S.opt=structuredClone(OPT);S.prj=null;S.undo.length=S.redo.length=0;try{localStorage.removeItem(KEY);}catch{}last='';}
 return {S,KEY,OPT,LANGS,HEAD,object,empty,blank,task,cpu,forBuild,build,mapped,change,undo,redo,attach,touched,store,now,good,take,load,alive,erase,pou,named,WORD,text};
})();
if(typeof module!=='undefined')module.exports=QxState;

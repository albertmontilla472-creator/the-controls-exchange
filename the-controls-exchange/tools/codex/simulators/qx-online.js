// Going online: build, login, download, online change, values, written and forced values, breakpoints. No drawing of editors here.
const QxOnline=(()=>{
 const {h}=Wb,{S}=QxState,X=QxTypes,C=QxCompile,{pic}=QxIcons,P=()=>S.plc;let ui=null;
 const attach=x=>{ui=x;};
 // The checked project while offline, the loaded one while online
 const app=()=>S.online?P().app||offline():offline(),offline=()=>S.app||(S.app=C.build(QxState.forBuild()));
 const defOf=(a,id)=>{const D=a.defs.get(id);if(D?.kind==='action')return a.defs.get(D.parent)?.actions.get(D.key)||null;return D||null;};
 const code=p=>JSON.stringify([p.pous,p.libs,p.tasks,p.racks,p.stopOut,p.refresh]);
 const outOfDate=()=>!S.loaded||code(JSON.parse(S.loaded))!==code(S.prj);

 // ---- Instances and paths ----
 // S.inst holds which instance of a function block an editor shows.
 S.inst=new Map();const nodes=new Map();let nodesOf=null;
 // Expression from the application's point of view, e.g. PLC_PRG.fbFan.xOn
 function node(path){const a=app();if(nodesOf!==a){nodes.clear();nodesOf=a;}if(!nodes.has(path))nodes.set(path,a.eval(path));return nodes.get(path);}
 // All instances of a function block in the loaded program
 function instances(D){const a=app(),out=[];const go=(vars,base,deep)=>{if(deep>8||out.length>200)return;for(const v of vars){if(v.kind==='inout'||v.addr||!v.type)continue;const p=base+'.'+v.name,t=v.type;const one=(t_,q)=>{if(t_.kind==='fb'){let d=t_.def;for(let k=d;k;k=k.base)if(k===D){out.push(q);break;}if(!d.native){a.kit.prepare(d);go(d.vars,q,deep+1);}}else if(t_.kind==='struct')go(t_.fields.map(f=>({name:f.name,type:f.type})),q,deep+1);else if(t_.kind==='array'&&t_.dims.length===1){const [lo,hi]=t_.dims[0];for(let i=lo;i<=Math.min(hi,lo+40);i++)one(t_.of,q+'['+i+']');}};one(t,p);}};
  for(const g of a.gvls)go(g.vars,g.name,0);for(const d of a.defs.values())if(d.kind==='program')go(d.vars,d.name,0);return out;}
 // Memory of an object: {D, f, path}. A function or method has none between its calls.
 function frame(o){
  if(!o)return null;const a=app(),D=defOf(a,o.id);if(!D)return null;const halt=P().halt;if(S.online&&halt?.stack?.length){const s=[...halt.stack].reverse().find(s=>s.obj===o.id);if(s)return {D,f:s.f,path:S.inst.get(o.id)||D.name,halted:true};}
  if(D.kind==='program')return {D,f:a.P[D.key],path:D.name};if(D.kind==='gvl')return {D,f:a.G[D.key],path:D.name};
  if(D.kind==='action'){const q=QxState.pou(o.parent),w=frame(q);return w&&{D,f:w.f,path:w.path};}
  if(D.kind==='fb'){const p=S.inst.get(o.id);if(!p)return null;const n=node(p);if(!n||n.t.kind!=='fb')return null;return {D,f:n.get({}),path:p};}return null;
 }
 // Path of an expression inside an object. Indexes with variables become numbers.
 function absolute(text,fr){
  if(!fr)return text;const a=app(),first=/^\w+/.exec(text)?.[0]?.toUpperCase(),D=fr.D.kind==='action'?fr.D.owner:fr.D,own=first&&(D.byKey?.has(first)||/^THIS\^?\./i.test(text));let t=text.replace(/^THIS\^\./i,'');
  t=t.replace(/\[([^\][]*)\]/g,(m,x)=>'['+x.split(',').map(i=>{if(/^\s*-?\d+\s*$/.test(i))return i.trim();const n=a.eval(i,fr.D);try{return n?String(n.get(fr.f)):i;}catch{return i;}}).join(',')+']');return own?fr.path+'.'+t:t;
 }
 const safe=(n,f)=>{try{return n.get(f||{});}catch{return undefined;}};
 const show=(v,t)=>v===undefined?'':X.show(v,t,{bin:2,hex:16}[S.opt.radix]||10);
 // ---- Values on the screen ----
 // A cell shows one variable. It writes to the page only what is new, so nothing flickers.
 function cell(path,n,getF,cls=''){
  const el=h('button',{type:'button',tabindex:-1,class:'val '+cls,'data-path':path});el.path=path;let was=null;
  el.tick=()=>{const v=safe(n,getF?getF():{}),t=n.t,b=X.base(t).kind==='bool',p=S.prepared.get(path),f=P().force.has(path),text=show(v,t)+(p?'<'+show(p.v,t)+'>':''),k=text+'|'+f+'|'+(b?v:'');if(k===was)return;was=k;el.textContent=text;el.className='val '+cls+(b?v?' t':' f':' n')+(f?' forced':'');};
  el.tick();return el;
 }
 const tickAll=root=>{for(const e of root.querySelectorAll('.val'))e.tick?.();};
 // ---- Prepare, write, force ----
 const canWrite=n=>!!n?.set&&!n.constant&&X.isElem(n.t);
 function prepare(path,v){const n=node(path);if(v===undefined)S.prepared.delete(path);else S.prepared.set(path,{v,t:n.t});ui.values();}
 // A click on a BOOL goes TRUE → FALSE → nothing.
 function flip(path){const n=node(path);if(!canWrite(n))return Wb.toast('This value cannot be written.',true);const p=S.prepared.get(path),now=!!safe(n);if(!p)prepare(path,!now);else if(p.v===!now)prepare(path,now);else prepare(path,undefined);}
 async function ask(path){
  const n=node(path);if(!canWrite(n))return Wb.toast('This value cannot be written.',true);const t=n.t,forced=P().force.get(path),old=S.prepared.get(path);let want='new';
  const input=X.base(t).kind==='bool'?Wb.choice(['TRUE','FALSE'],show(old?old.v:!safe(n),t)):h('input',{type:'text',autocomplete:'off',spellcheck:'false',maxlength:260});if(input.tagName==='INPUT')input.value=show(old?old.v:safe(n),t);input.id='prep';input.setAttribute('aria-label','New value');
  const rs=Wb.radios('prep',[['new','Prepare a new value for the next write or force operation:'],['none','Remove preparation with a value',!old],['free','Release the force, without modifying the value',!forced],['back','Release the force and restore the variable to the value it had before forcing it',!forced]],'new',v=>{want=v;input.disabled=v!=='new';});rs[0].after?.();
  const ok=await Wb.dialog({title:'Prepare Value',wide:'mid',body:[Wb.lines(Wb.line('Expression:',h('b',{},path)),Wb.line('Type:',t.name),Wb.line('Current value:',show(safe(n),t))),h('p',{},'What do you want to do?'),h('div',{class:'stack'},rs[0],h('div',{class:'indent'},input),rs.slice(1))],focus:input,buttons:[['OK',()=>{if(want!=='new')return want;const r=X.parse(input.value,t);if(r.err){input.setAttribute('aria-invalid','true');input.focus();Wb.toast(r.err,true);return undefined;}prepare(path,r.v);return 'new';}],['Cancel',false]]});
  if(ok==='none')prepare(path,undefined);if(ok==='free'||ok==='back'){const o=forced;P().release(path);S.prepared.delete(path);if(ok==='back')P().write([{n,v:o.was}]);ui.values();}
 }
 function press(path){const n=node(path);if(n&&X.base(n.t).kind==='bool')flip(path);else ask(path);}
 function write(){if(!S.online||!S.prepared.size)return Wb.toast(S.online?'Prepare a value first: click the value of a variable.':'Log in first.',true);const list=[...S.prepared].map(([p,x])=>({n:node(p),v:x.v})).filter(x=>x.n);P().write(list);S.prepared.clear();ui.values();}
 function force(){if(!S.online||!S.prepared.size)return Wb.toast(S.online?'Prepare a value first: click the value of a variable.':'Log in first.',true);for(const [p,x]of S.prepared){const n=node(p);if(!n)continue;const was=P().force.get(p)?.was??safe(n);P().forceVar(p,n,x.v);P().force.get(p).was=was;}S.prepared.clear();ui.values();}
 function unforce(){if(!S.online)return;const n=P().force.size;for(const p of [...P().force.keys()])P().release(p);ui.values();Wb.toast(n?Wb.plural(n,'value')+' released.':'Nothing is forced.');}

 // ---- Messages ----
 function note(list,cat){S.msgs=list;S.when=cat;ui.messages();}
 const asMsg=m=>({lvl:m.lvl,text:(m.code?m.code+':  ':'')+m.text,obj:m.obj,part:m.part,row:m.row,col:m.col,len:m.len,el:m.el,name:m.name});
 // Generate Code: gives true if there are no errors
 function generate(){
  S.app=null;const a=offline(),n=(k,w)=>k+' '+w+'s',list=[{lvl:'info',text:'------ Build started: Application: Device.Application -------'},{lvl:'info',text:'Typify code...'}];list.push(...a.msgs.filter(m=>m.lvl==='error').map(asMsg),...a.msgs.filter(m=>m.lvl==='warning').map(asMsg));for(const m of hardware())list.push(m);
  const errs=list.filter(m=>m.lvl==='error').length,warns=list.filter(m=>m.lvl==='warning').length;if(!errs)list.push({lvl:'info',text:'Generate code...'});list.push({lvl:'info',text:(errs?'Compile complete -- ':'Build complete -- ')+n(errs,'error')+', '+n(warns,'warning')+(errs?'':' : Ready for download')});note(list,'Build');S.built={errs,warns};ui.status();return !errs;
 }
 // Checks of the I/O side: names that don't exist or don't fit, tasks without a program
 function hardware(){
  const a=offline(),out=[];for(const c of QxIo.channels(S.prj)){const v=c.s.ch[c.c].v.trim().replace(/^Application\./i,'');if(!v)continue;const n=a.eval(v),where={part:'map',tab:'m:'+c.rack+'.'+c.slot,name:c.s.name};if(!n)out.push({lvl:'error',text:"C0046:  Identifier '"+v+"' not defined",...where});else if(!n.set||n.constant)out.push({lvl:'error',text:"C0018:  '"+v+"' is no valid assignment target",...where});else{const bool=X.base(n.t).kind==='bool';if(bool!==(c.type.kind==='bool')||!X.isElem(n.t)||!bool&&!['int','bits','real'].includes(X.base(n.t).kind)&&!X.isNum(X.base(n.t))&&!X.isBits(X.base(n.t)))out.push({lvl:'error',text:"C0032:  Cannot convert type '"+(c.inn?c.type.name:n.t.name)+"' to type '"+(c.inn?n.t.name:c.type.name)+"'",...where});}}
  for(const t of S.prj.tasks){if(!t.calls.length)out.push({lvl:'warning',text:"The task '"+t.name+"' calls no program",part:'task',tab:'t:'+t.id,name:t.name});for(const c of t.calls)if(!a.byName.get(c.n.toUpperCase())||a.byName.get(c.n.toUpperCase()).kind!=='program')out.push({lvl:'error',text:"C0046:  Identifier '"+c.n+"' not defined",part:'task',tab:'t:'+t.id,name:t.name});if(t.type==='cyclic'&&!(X.parse(/^\d+$/.test(t.interval)?'t#'+t.interval+'ms':t.interval,X.T.TIME).v>0))out.push({lvl:'error',text:"The interval of the task '"+t.name+"' is not valid",part:'task',tab:'t:'+t.id,name:t.name});if(t.type==='event'&&a.eval(t.event||'')?.t?.kind!=='bool')out.push({lvl:'error',text:"The event of the task '"+t.name+"' must be a variable of type BOOL",part:'task',tab:'t:'+t.id,name:t.name});}
  for(const p of S.prj.pous)if(p.kind==='program'&&!S.prj.tasks.some(t=>t.calls.some(c=>c.n.toUpperCase()===p.name.toUpperCase()))&&!called(p.name))out.push({lvl:'warning',text:"The program '"+p.name+"' is not called by any task",obj:p.id,part:'body',name:p.name,row:1,col:1});
  for(const l of QxIo.load(S.prj))if(l.use[0]>l.max[0]||l.use[1]>l.max[1])out.push({lvl:'warning',text:l.name+': the modules need '+l.use[0]+' mA at 5 V and '+l.use[1]+' mA at V+. Only '+l.max[0]+' mA and '+l.max[1]+' mA are available',part:'device',tab:'device',name:'Slots'});
  return out;
 }
 const called=n=>{const r=new RegExp('\\b'+n+'\\b','i');return S.prj.pous.some(p=>p.name!==n&&r.test(JSON.stringify([p.body,p.nets,p.cfc,p.sfc])));};

 // ---- Login ----
 async function login(){
  if(S.online)return true;ui.flush();
  if(S.opt.link==='eth'&&!(S.opt.port&&S.opt.rule)){await Wb.say('QronoX ECS','The connection to the device could not be established.',S.opt.port?'The firewall of the controller blocks the connection.':'The Ethernet port of the controller is not open for programming.','As delivered, only the USB port can be used. Choose USB under Device > Communication Settings, or open the port under System Configuration.');return false;}
  const good=generate(),p=P();if(!good){ui.low('messages');if(p.app){if(!await Wb.sure('QronoX ECS',['There are compile errors.','Do you want to log in without a download?'],'Yes','No'))return false;}else{await Wb.say('QronoX ECS','There are compile errors.','Correct them before you log in. A double-click on a message opens its place.');return false;}}
  if(!p.app){if(!await quest(["Application 'Application' does not exist on device 'Device'.",'Do you want to create it and proceed with download?'],[['Yes',true],['No',false]]))return false;load();}
  else if(good&&outOfDate()){const old=JSON.parse(S.loaded),no=[['tasks','the task configuration'],['racks','the I/O modules'],['libs','the libraries']].filter(([k])=>JSON.stringify(old[k])!==JSON.stringify(S.prj[k])).map(x=>x[1]);let how=no.length?'download':'change',boot=true;
   const rs=Wb.radios('login',[['change','Login with online change',no.length>0],['download','Login with download'],['none','Login without any change']],how,v=>{how=v;});
   const ok=await quest(['The application changed since last download. What do you want to do?'],[['OK',true],['Cancel',false]],Wb.group('Options',h('div',{class:'stack'},rs),Wb.check('Update boot application',true,v=>{boot=v;}),no.length?h('p',{class:'dim'},'An online change is not possible: '+no.join(' and ')+' changed.'):null));if(!ok)return false;if(how==='download')load(boot);else if(how==='change')online(boot);}
  S.online=true;S.prepared.clear();S.inst.clear();ui.mode();return true;
 }
 const quest=(texts,buttons,more)=>Wb.dialog({title:'QronoX ECS',art:h('span',{class:'q-pic'},pic('question')),body:[...texts.map(t=>h('p',{},t)),more].filter(Boolean),buttons});
 function load(boot=true){const prj=QxState.forBuild();P().download({...prj,implicitBoot:boot},QxCompile.build(prj));S.loaded=QxState.text();S.prepared.clear();ui.loaded?.();QxState.store();}
 function online(boot=true){const prj=QxState.forBuild();P().onlineChange(prj,QxCompile.build(prj));if(boot)P().createBoot();S.loaded=QxState.text();ui.loaded?.();QxState.store();}
 function logout(){if(!S.online)return;S.online=false;S.prepared.clear();P().flow=false;P().over=null;if(P().halt&&P().state==='halt'){P().bps.clear();P().resume(null);}P().bps.clear();ui.mode();QxState.store();}
 async function downloadAgain(){ui.flush();if(!generate()){ui.low('messages');return Wb.toast('There are compile errors.',true);}if(!await quest(['Do you really want to load the application again?','All variables start with their initial values, except the ones with PERSISTENT.'],[['Yes',true],['No',false]]))return;load();ui.mode();}
 async function reset(kind){const what={warm:["Do you really want to perform a warm reset on the application 'Application'?",'All variables get their initial values, except RETAIN and PERSISTENT variables.'],cold:["Do you really want to perform a cold reset on the application 'Application'?",'All variables get their initial values, except PERSISTENT variables.'],origin:["Do you really want to perform a reset origin on the device 'Device'?",'The application is deleted from the controller.']}[kind];if(!P().app||!await quest(what,[['Yes',true],['No',false]]))return;P().reset(kind);if(kind==='origin'){S.loaded=null;S.online=false;S.prepared.clear();}ui.mode();QxState.store();}
 const start=()=>{if(P().state==='halt'){P().resume(null);}else P().start();ui.mode();},stop=()=>{P().stop();ui.mode();},single=()=>{P().single();ui.mode();},step=k=>{P().resume(k);ui.mode();};

 // ---- Breakpoints ----
 const placeOf=pos=>P().place(pos);
 function stops(o){const D=defOf(app(),o.id),out=new Map();for(const p of D?.stops||[]){const k=placeOf(p);if(!out.has(k))out.set(k,p);}return out;}
 function toggle(o,key){const b=P().bps;if(b.has(key))b.delete(key);else{const p=stops(o).get(key);if(!p)return Wb.toast('No breakpoint is possible here.',true);b.set(key,{pos:p,name:P().whereText(p),on:true,hits:0,seen:0});}ui.mode(true);}
 // State of a place: '', 'bp', 'bpoff' and whether the program stands here
 const mark=key=>{const b=P().bps.get(key);return b?b.on===false?'bpoff':'bp':'';},here=()=>P().state==='halt'&&P().halt?placeOf(P().halt.pos):P().halt?.pos?placeOf(P().halt.pos):'';
 const flowed=()=>P().flow&&P().over?new Set([...P().over].map(placeOf)):null;
 return {attach,app,offline,defOf,code,outOfDate,node,instances,frame,absolute,safe,show,cell,tickAll,canWrite,prepare,flip,ask,press,write,force,unforce,generate,hardware,asMsg,note,login,logout,quest,load,online,downloadAgain,reset,start,stop,single,step,stops,toggle,mark,here,flowed,placeOf};
})();

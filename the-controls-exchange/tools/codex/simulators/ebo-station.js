// The simulated Automation Server: its tree of objects, I/O points, values, schedule, tasks, bindings, alarms, events and the programs that run.
// A path names a value: 'id' for a point, value or schedule, or 'id|key' for a program's signal (block id or variable name), a schedule's 'left'
// or an output point's 'req': the Requested value, which the program writes. Its Value is what the terminal gets, so a forced point can differ.
const EboStation=(()=>{
 const P=EboProgram,S=EboScript,{T}=EboBlocks,clone=P.clone;
 const TASKS=[100,500,1000,5000,10000];
 const POINTS={ti:{name:'Temperature Input',unit:'°F',v:70,min:0,max:120},vi:{name:'Voltage Input',unit:'V',v:0,min:0,max:10},ci:{name:'Current Input',unit:'mA',v:4,min:4,max:20},ri:{name:'Resistive Input',unit:'Ω',v:0,min:0,max:20000},di:{name:'Digital Input',bin:true,v:0},cnt:{name:'Counter Input',v:0,min:0,max:1000},vo:{name:'Voltage Output',unit:'V',out:true,min:0,max:10},co:{name:'Current Output',unit:'mA',out:true,min:4,max:20},do:{name:'Digital Output',bin:true,out:true}};
 const UI=['ti','vi','ci','ri','di','cnt'];
 // Channel counts are part of each module's name: UI-8/AO-4 has 8 universal inputs and 4 analog outputs.
 const MODULES={'DI-16':[['DI',16,['di','cnt']]],'UI-16':[['UI',16,UI]],'RTD-DI-16':[['RTD',16,['ti','di','cnt']]],'DO-FA-12':[['DO',12,['do']]],'DO-FC-8':[['DO',8,['do']]],'AO-8':[['AO',8,['vo','co']]],'AO-V-8':[['AO',8,['vo']]],'UI-8/AO-4':[['UI',8,UI],['AO',4,['vo','co']]],'UI-8/AO-V-4':[['UI',8,UI],['AO',4,['vo']]],'UI-8/DO-FC-4':[['UI',8,UI],['DO',4,['do']]]};
 const channels=m=>(MODULES[m]||[]).flatMap(([n,c,types])=>[...Array(c).keys()].map(k=>({ch:n+(k+1),types})));
 const VALUES={analog:{name:'Analog Value',t:'R'},digital:{name:'Digital Value',t:'B',bin:true},multi:{name:'Multistate Value',t:'I'}};
 const KIND={server:'Automation Server',system:'System',tasks:'Tasks',task:'Task',iobus:'IO Bus',module:'IO Module',folder:'Folder',schedule:'Digital Schedule',fb:'Function Block Program',script:'Script Program',func:'Script Function',alarm:'Alarm',templates:'Binding Templates',template:'Path Matching Binding Template'};
 const ALARMS={cos:'Change of State Alarm',range:'Out of Range Alarm'};
 const FIXED=['server','system','tasks','task','iobus','templates'];
 function base(){
  return [{id:'server',kind:'server',name:'Server 1',parent:''},{id:'system',kind:'system',name:'System',parent:'server'},{id:'tasks',kind:'tasks',name:'Tasks',parent:'system'},{id:'templates',kind:'templates',name:'Binding Templates',parent:'system'},...TASKS.map((ms,k)=>({id:'t'+(k+1),kind:'task',name:'Task '+(k+1),ms,parent:'tasks'})),{id:'iobus',kind:'iobus',name:'IO Bus',parent:'server'}];
 }
 function create(objs=base(),o={}){
  const st={objs,seq:Math.max(0,...objs.map(x=>+/^o(\d+)$/.exec(x.id)?.[1]||0)),run:new Map(),live:new Map(),alarms:[],events:[],watch:[],clock:o.clock||Date.now(),due:new Map(),alarmSeq:0,on:new Map(),order:null,ticks:0};
  const get=id=>st.objs.find(x=>x.id===id),kids=id=>st.objs.filter(x=>x.parent===id),programs=()=>st.objs.filter(x=>x.kind==='fb'||x.kind==='script');
  const path=id=>{const out=[];let x=get(id),n=0;while(x&&n++<30){out.unshift(x.name);x=get(x.parent);}return '/'+out.join('/');};
  const under=id=>{const all=[id];for(let k=0;k<all.length;k++)for(const x of kids(all[k]))all.push(x.id);return all;};
  const typeName=x=>x.kind==='point'?POINTS[x.type].name:x.kind==='value'?VALUES[x.type].name:x.kind==='module'?x.model:x.kind==='alarm'?ALARMS[x.type]:KIND[x.kind];
  const isOut=x=>x.kind==='point'&&!!POINTS[x.type].out;
  const event=(type,source,text='')=>{st.events.unshift({time:st.clock,type,source,text});st.events.length=Math.min(st.events.length,300);};
  function add(kind,parent,name,o={}){
   const p=get(parent);if(!p)throw Error('Choose a place in the System Tree.');
   const x={id:'o'+(++st.seq),kind,parent,name:freeName(parent,name),...o};
   if(kind==='fb'){x.prog??=P.create();x.prog.name=x.name;x.binds??={};x.task??='t3';x.prec??=100;x.on??=true;}
   if(kind==='script'||kind==='func'){x.text??='';x.binds??={};}if(kind==='script'){x.task??='t3';x.prec??=100;x.flow??='Looping';x.on??=true;x.initial??={};x.apply??=false;}
   if(kind==='value')x.v??=0;if(kind==='schedule')x.week??=[1,2,3,4,5].map(d=>({day:d,on:'07:00',off:'18:00'}));
   if(kind==='alarm'){x.binds??={};x.when??=1;x.low??=60;x.high??=80;x.priority??=100;x.on??=true;}if(kind==='template')x.rules??=[{sel:'{id}',cand:'{id}/Value'}];
   if(kind==='point'){const c=POINTS[x.type];x.v??=c.v??0;x.unit??=c.unit||'';}
   st.objs.push(x);st.order=null;event('Create',path(x.id),typeName(x));if(kind==='fb'||kind==='script')load(x);return x;
  }
  const freeName=(parent,name,skip)=>{const used=new Set(kids(parent).filter(x=>x.id!==skip).map(x=>x.name.toLowerCase()));if(!used.has(name.toLowerCase()))return name;const stem=name.replace(/\s*\d+$/,'');let n=2;while(used.has((stem+' '+n).toLowerCase()))n++;return stem+' '+n;};
  // Where a path is used, for the message before something is deleted.
  const users=ids=>{const set=new Set(ids);return st.objs.filter(x=>x.binds&&!set.has(x.id)&&[...Object.values(x.binds),x.trigger,x.enable].some(b=>b&&set.has(b.split('|')[0])));};
  function remove(id){const x=get(id);if(!x||FIXED.includes(x.kind))return;const gone=new Set(under(id)),where=path(id);event('Delete',where,typeName(x));st.objs=st.objs.filter(o=>!gone.has(o.id));for(const g of gone){st.run.delete(g);st.live.delete(g);}
   for(const p of [...st.objs])if(p.binds){for(const [k,b]of Object.entries(p.binds))if(gone.has(b.split('|')[0]))delete p.binds[k];for(const k of ['trigger','enable'])if(p[k]&&gone.has(p[k].split('|')[0]))delete p[k];}
   st.watch=st.watch.filter(w=>!gone.has(w.split('|')[0]));st.alarms=st.alarms.filter(a=>!gone.has(a.key.split('|')[0]));st.order=null;}
  function rename(id,name){const x=get(id),was=path(id);x.name=freeName(x.parent,name.trim(),id);if(x.prog)x.prog.name=x.name;event('Rename',was,'New name: '+x.name);}
  // Copies an object with everything under it. Bindings inside the copy point at the copies.
  function copy(id){return clone(under(id).map(get));}
  function paste(list,parent){
   const map=new Map();for(const x of list)map.set(x.id,'o'+(++st.seq));const made=[];
   for(const x of list){const c=clone(x);c.id=map.get(x.id);c.parent=map.get(x.parent)||parent;if(c.parent===parent)c.name=freeName(parent,c.name);if(c.prog)c.prog.name=c.name;const move=b=>{const [o,k]=b.split('|');return (map.get(o)||o)+(k?'|'+k:'');};if(c.binds)for(const k of Object.keys(c.binds))c.binds[k]=move(c.binds[k]);for(const k of ['trigger','enable'])if(c[k])c[k]=move(c[k]);st.objs.push(c);made.push(c);}
   st.order=null;for(const c of made)if(c.kind==='fb'||c.kind==='script')load(c);event('Paste',path(made[0].id),typeName(made[0]));return made[0];
  }
  // ---- Schedule ----------------------------------------------------------------
  const mins=t=>{const [h,m]=t.split(':');return h*60+ +m;};
  function schedule(x,now=st.clock){
   const d=new Date(now),day=d.getDay()||7,at=d.getHours()*60+d.getMinutes()+d.getSeconds()/60,row=k=>x.week.find(w=>w.day===((day-1+k)%7+7)%7+1&&w.on!==w.off),today=row(0);
   const on=!!today&&at>=mins(today.on)&&at<mins(today.off);
   if(on)return {v:1,left:Math.max(1,Math.ceil(mins(today.off)-at))};
   for(let k=0;k<8;k++){const r=row(k);if(r&&(k||at<mins(r.on)))return {v:0,left:-Math.max(1,Math.ceil(mins(r.on)+k*1440-at))};}
   return {v:0,left:-10080};
  }
  // ---- Values -------------------------------------------------------------------
  const cell=id=>{let c=st.live.get(id);if(!c)st.live.set(id,c={v:get(id)?.v??0});return c;};
  const raw=x=>isOut(x)?cell(x.id).v:x.v;
  function read(p){
   if(!p)return undefined;const [id,key]=p.split('|'),x=get(id);if(!x)return undefined;
   if(x.kind==='point'||x.kind==='value')return x.forced&&key!=='req'?x.fv:raw(x);
   if(x.kind==='schedule'){const s=schedule(x);return key==='left'?s.left:x.forced?x.fv:s.v;}
   const r=st.run.get(id);if(!r)return undefined;if(x.kind==='fb')return r.rt?.val.get(key);if(x.kind==='script')return r.rt?.vars.get(key);
  }
  function type(p){const [id,key]=p.split('|'),x=get(id);if(!x)return 'R';if(x.kind==='point')return POINTS[x.type].bin?'B':'R';if(x.kind==='value')return VALUES[x.type].t;if(x.kind==='schedule')return key==='left'?'I':'B';if(x.kind==='fb'){const b=P.get(st.run.get(id)?.prog||x.prog,key);return b?P.typeOf(st.run.get(id)?.prog||x.prog,key):'R';}return 'R';}
  const typed=(p,v)=>{const t=type(p);return t==='B'?v?1:0:t==='I'?Math.trunc(v):Math.fround(v);};
  function write(p,v,by='user'){
   const [id,key]=p.split('|'),x=get(id);if(!x)return false;v=typeof v==='string'?v:typed(p,v);
   if(x.kind==='value'){x.v=v;return true;}if(x.kind==='point'){if(isOut(x)){cell(id).v=v;return true;}if(by==='hand'){x.v=v;return true;}return false;}
   const r=st.run.get(id);if(!r?.rt)return false;if(x.kind==='fb')return P.write(r.rt,key,v);
   if(x.kind==='script'&&r.code.vars.get(key)?.qual==='Public'){r.rt.vars.set(key,v);return true;}return false;
  }
  const canForce=x=>x&&(x.kind==='point'||x.kind==='value'||x.kind==='schedule');
  function force(id,v){const x=get(id);x.forced=true;x.fv=typed(id,v);event('Force',path(id),P.show(x.fv,type(id)));}
  function unforce(id){const x=get(id);if(!x.forced)return;delete x.forced;delete x.fv;event('Unforce',path(id));}
  const unitOf=p=>{const [id,key]=p.split('|'),x=get(id);if(!x)return '';if(key==='left')return 'min';if(x.kind==='fb')return P.get(x.prog,key)?.unit||'';return x.unit||'';};
  function label(p){const [id,key]=p.split('|'),x=get(id);if(!x)return '(missing)';if(!key)return path(id)+(canForce(x)?'/Value':'');if(key==='req')return path(id)+'/RequestedValue';if(key==='left')return path(id)+'/Minutes left';if(x.kind==='fb')return path(id)+'/'+(P.get(x.prog,key)?.ident||key);return path(id)+'/'+(st.run.get(id)?.code?.vars.get(key)?.name||key);}
  // Everything a program offers for binding: [{key,name,dir,t,pub}]
  function signals(x){
   if(x.kind==='fb')return [...P.externals(x.prog,'in').map(b=>sig(b,'in')),...P.externals(x.prog,'out').map(b=>sig(b,'out')),...P.publics(x.prog).filter(b=>b.type!=='ALARM').map(b=>sig(b,'pub')),...x.prog.blocks.filter(b=>b.type==='ALARM'&&b.ident).map(b=>sig(b,'pub'))];
   if(x.kind==='alarm')return [{key:'mon',name:'MonitoredVariable',dir:'in',t:x.type==='cos'?'B':'A'}];
   if(x.kind==='script'||x.kind==='func'){const code=st.run.get(x.id)?.code||S.compile(x.text,x.kind==='func'?'function':'program');return [...code.vars.entries()].filter(([,v])=>v.qual||v.type==='F').map(([k,v])=>({key:k,name:v.name,dir:v.type==='F'?'func':v.qual==='Input'?'in':v.qual==='Output'?'out':'pub',t:v.type==='N'?'R':v.type}));}
   return [];
   function sig(b,dir){return {key:b.id,name:b.ident,dir,t:P.typeOf(x.prog,b.id),type:b.type,desc:b.desc||'',rw:!!b.rw};}
  }
  // ---- Programs -------------------------------------------------------------------
  // Puts a program in the server. Blocks that keep their value (Backup) carry it over from the version that ran before.
  function load(x,keep=true){const ok=start(x,keep);aim(x);return ok;}
  // An output bound to an output point writes its Requested value.
  function aim(x){for(const s of signals(x)){const b=x.binds[s.key],o=b&&!b.includes('|')&&get(b);if(o&&isOut(o)&&(s.dir==='out'||s.dir==='pub'&&x.kind==='script'))x.binds[s.key]=b+'|req';}}
  function start(x,keep){
   const was=st.run.get(x.id);
   if(x.kind==='fb'){
    const prog=clone(x.prog),done=P.compile(prog);if(done.errors.length){st.run.set(x.id,{kind:'fb',prog,rt:null,errors:done.errors});return false;}
    const rt=P.start(prog,done);
    for(const b of prog.blocks){const saved=x.pv?.[b.id],old=keep&&was?.rt&&P.get(was.rt.p,b.id)?.type===b.type?was.rt.val.get(b.id):undefined;if(b.backup!==false&&T[b.type].pv&&(old??saved)!==undefined&&(was?.rt?P.get(was.rt.p,b.id)?.p.InitValue===b.p.InitValue:true))P.write(rt,b.id,old??saved);}
    delete x.pv;st.run.set(x.id,{kind:'fb',prog,rt,cycles:0});
   }else{
    const code=S.compile(x.text);st.run.set(x.id,{kind:'script',code,rt:code.ok?S.start(code,{flow:x.flow,now:st.clock,initial:x.apply?x.initial:{}}):null,trig:undefined,cycles:0});
   }
   st.order=null;return true;
  }
  const restart=x=>{load(x,false);event('Restart',path(x.id));};
  function save(x,change){Object.assign(x,change);if(x.prog)x.prog.name=x.name;for(const k of Object.keys(x.binds||{}))if(x.kind==='fb'&&!signals(x).some(s=>s.key===k))delete x.binds[k];const ok=x.kind==='func'||x.kind==='alarm'?true:load(x);if(x.kind==='alarm'){st.on.delete(x.id);event('Save',path(x.id),typeName(x));return true;}if(x.kind!=='fb'){const c=S.compile(x.text,x.kind==='func'?'function':'program');if(c.ok)for(const k of Object.keys(x.binds))if(!c.vars.get(k)?.qual&&c.vars.get(k)?.type!=='F')delete x.binds[k];}if(x.kind==='func')for(const p of programs())if(Object.values(p.binds).includes(x.id))load(p);event('Save',path(x.id),typeName(x));return ok;}
  // The order in a task: execution precedence first, then the program that writes a value before the one that reads it.
  const bare=b=>b.replace(/\|req$/,'');
  function plan(){
   if(st.order)return st.order;const list=programs(),writes=new Map(),conflict=new Set();
   const byPrec=[...list].sort((a,b)=>a.prec-b.prec);
   for(const x of byPrec)for(const s of signals(x))if((s.dir==='out'||s.dir==='pub'&&x.kind==='script')&&x.binds[s.key]){const at=bare(x.binds[s.key]);if(writes.has(at)&&writes.get(at)!==x.id)conflict.add(x.id+'|'+s.key);else writes.set(at,x.id);}
   const needs=x=>Object.entries(x.binds).filter(([k])=>signals(x).some(s=>s.key===k&&s.dir==='in')).map(([,b])=>writes.get(bare(b))||(get(b.split('|')[0])?.binds?b.split('|')[0]:'')).filter(i=>i&&i!==x.id);
   const out=[],seen=new Set(),visit=x=>{if(seen.has(x.id))return;seen.add(x.id);for(const n of needs(x)){const y=get(n);if(y&&y.task===x.task&&y.prec===x.prec)visit(y);}out.push(x);};byPrec.forEach(visit);
   return st.order={list:out,writes,conflict};
  }
  const readOnly=(x,key)=>plan().conflict.has(x.id+'|'+key);
  const active=x=>x.on!==false&&(!x.enable||!!read(x.enable));
  function runOne(x,dt){
   const r=st.run.get(x.id);if(!r?.rt||!active(x))return;r.cycles++;
   if(r.kind==='fb'){
    P.step(r.rt,{dt,now:st.clock,ext:b=>{const v=read(x.binds[b.id]);return typeof v==='number'?v:x.hand?.[b.id]??0;}});
    for(const b of P.externals(r.rt.p,'out')){const to=x.binds[b.id];if(to&&!readOnly(x,b.id))write(to,r.rt.val.get(b.id),x.id);}
   }else{
    const vars=r.code.vars,rt=r.rt;
    if(x.trigger&&x.flow==='Fallthru'){const v=!!read(x.trigger);if(v&&r.trig===false&&rt.status==='Idle'){rt.status='Running';S.enter(rt,0,st.clock);}r.trig=v;}
    for(const [k,v]of vars)if((v.qual==='Input'||v.qual==='Public')&&x.binds[k]&&!rt.gen){const got=read(x.binds[k]);if(got!==undefined)rt.vars.set(k,got);}
    const was=rt.status;
    S.scan(rt,{now:st.clock,write:(k,v)=>{const to=x.binds[k];if(to&&!readOnly(x,k))write(to,v,x.id);},call:(k,refs)=>call(x,k,refs,0),trace:r.trace,stopped:r.stopped});
    if(rt.status==='Halted'&&was!=='Halted')event('Program halted',path(x.id),rt.error);
   }
  }
  const cache=new Map();
  function call(x,key,refs,depth){
   const f=get(x.binds[key]);if(!f||f.kind!=='func')throw new S.Halt((S.compile(x.text,x.kind==='func'?'function':'program').vars.get(key)?.name||key)+' is not bound to a function');
   let c=cache.get(f.id);if(!c||c.text!==f.text)cache.set(f.id,c={text:f.text,code:S.compile(f.text,'function')});if(!c.code.ok)throw new S.Halt(f.name+' has errors');
   return S.call(c.code,refs,{now:st.clock,write:(k,v)=>{if(f.binds[k])write(f.binds[k],v,x.id);},call:(k,more)=>call(f,k,more,depth+1)},depth);
  }
  // An alarm object watches one value: a change of state, or a number outside its limits.
  function alarms(){
   for(const x of st.objs){
    if(x.kind!=='alarm')continue;const v=x.on===false?undefined:read(x.binds.mon),now=v===undefined||typeof v==='string'?false:x.type==='cos'?!!v===!!x.when:v<x.low||v>x.high,old=st.alarms.find(a=>a.key===x.id);
    if(now===(st.on.get(x.id)||false))continue;st.on.set(x.id,now);const source=x.binds.mon?label(x.binds.mon):'';
    if(now){if(old)Object.assign(old,{count:old.count+1,state:'Alarm',time:st.clock,stamp:st.clock,text:x.text||'',priority:x.priority});else st.alarms.unshift({key:x.id,n:++st.alarmSeq,state:'Alarm',count:1,priority:x.priority,time:st.clock,stamp:st.clock,name:x.name,source,text:x.text||'',by:''});event('Alarm',path(x.id),x.text||'');}
    else if(old){if(old.state==='Acknowledged')st.alarms=st.alarms.filter(a=>a!==old);else Object.assign(old,{state:'Reset',stamp:st.clock,text:x.reset||old.text});event('Reset',path(x.id),x.reset||'');}
   }
  }
  function acknowledge(key){const a=st.alarms.find(q=>q.key===key);if(!a||a.state==='Acknowledged')return;event('Acknowledge',a.source+'/'+a.name);if(a.state==='Reset')st.alarms=st.alarms.filter(q=>q!==a);else{a.state='Acknowledged';a.by='You';a.stamp=st.clock;}}
  // Moves the clock on and runs every task that comes due on the way.
  function tick(ms){
   const end=st.clock+ms;let guard=6000;
   for(;;){
    let next=end,due=[];for(let k=0;k<5;k++){const id='t'+(k+1),at=st.due.get(id)??Math.ceil(st.clock/TASKS[k])*TASKS[k];st.due.set(id,at);if(at<next){next=at;due=[k];}else if(at===next&&at<end)due.push(k);}
    if(next>=end||!guard--)break;st.clock=next;
    for(const k of due){const id='t'+(k+1);for(const x of plan().list)if(x.task===id)runOne(x,TASKS[k]/1000);st.due.set(id,next+TASKS[k]);if(k===2)alarms();}
   }
   st.clock=end;st.ticks++;
  }
  function setClock(ms){st.clock=ms;st.due.clear();for(const [id,r]of st.run)if(r.kind==='script'&&r.rt){r.rt.since=ms;r.rt.last=ms;r.rt.until=0;}event('Set date and time',path('server'));}
  function record(){const keep=clone(st.objs);for(const x of keep)if(x.kind==='fb'){const r=st.run.get(x.id)?.rt;if(r){x.pv={};for(const b of r.p.blocks)if(T[b.type].pv&&b.backup!==false&&r.val.has(b.id))x.pv[b.id]=r.val.get(b.id);}}return {objs:keep,watch:st.watch,clock:st.clock};}
  for(const x of programs())load(x);if(o.watch)st.watch=o.watch;st.events=[];
  return {st,active,runNow:id=>runOne(get(id),0),get,kids,programs,path,under,typeName,isOut,add,remove,rename,copy,paste,freeName,users,schedule,read,raw:id=>raw(get(id)),type,write,canForce,force,unforce,unitOf,label,signals,load,restart,save,plan,readOnly,tick,setClock,acknowledge,record,event};
 }
 return {create,base,channels,ALARMS,MODULES,POINTS,VALUES,KIND,FIXED,TASKS};
})();

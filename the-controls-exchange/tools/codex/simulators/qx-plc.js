// The simulated controller PCD3.M6893: loads an application, runs its tasks and answers the online commands.
const QxPlc=(()=>{
 const X=QxTypes,C=QxCompile,DAY0=Date.UTC(2026,0,12,6,30)/1000;
 const NAMES={DivisionByZero:'DivisionByZero',AccessViolation:'AccessViolation',ProcessorLoadWatchdog:'Watchdog',StackOverflow:'StackOverflow'};
 // Copies of the memory, made for stepping: a cycle is run again from its start up to the place of the halt.
 const snap=o=>{if(o===null||typeof o!=='object'||o.isRef||o instanceof Set)return o;if(Array.isArray(o))return o.map(snap);const c={};for(const k of Object.keys(o))c[k]=snap(o[k]);return c;};
 const put=(o,s)=>{for(const k of Object.keys(o))if(!(k in s))delete o[k];for(const k of Object.keys(s)){const v=s[k];if(v!==null&&typeof v==='object'&&!v.isRef&&!(v instanceof Set)&&o[k]!==null&&typeof o[k]==='object'&&!o[k].isRef)put(o[k],v);else o[k]=v!==null&&typeof v==='object'&&!v.isRef&&!(v instanceof Set)?snap(v):v;}if(Array.isArray(o))o.length=s.length;};
 function create(hooks={}){
  const P={state:'none',app:null,prj:null,boot:null,ms:0,rtc:DAY0,speed:1,tasks:[],force:new Map(),bps:new Map(),log:[],io:new Map(),hand:new Map(),chan:[],halt:null,flow:false,over:null,version:0,power:true,user:'led'};
  const say=(lvl,text,part='CmpApp')=>{P.log.unshift({lvl,text,part,at:P.rtc*1000+0});if(P.log.length>200)P.log.pop();hooks.log?.();};
  const rt=()=>P.app.rt;
  // ---- Loading ----
  function setup(app,prj){
   P.app=app;P.prj=prj;P.chan=QxIo.channels(prj);for(const c of P.chan)if(!P.io.has(c.key)&&c.inn)P.io.set(c.key,QxIo.start(c));P.maps=P.chan.filter(c=>c.s.ch[c.c].v.trim()).map(c=>({c,n:app.eval(c.s.ch[c.c].v.trim().replace(/^Application\./i,''))})).filter(m=>m.n&&m.n.set);
   P.tasks=prj.tasks.map(t=>({t,every:t.type==='cyclic'?Math.max(1,X.parse(t.interval,X.T.TIME).v||20):t.type==='freewheeling'?10:0,next:P.ms,n:0,last:0,min:0,max:0,avg:0,calls:t.calls.map(c=>app.byName.get(c.toUpperCase())).filter(Boolean),event:t.type==='event'&&t.event?app.eval(t.event):null,was:false}));
   app.rt.us=P.ms*1000;app.rt.ms=P.ms%2**32;app.rt.rtc=()=>Math.floor(P.rtc);app.rt.led=v=>{P.led=v;};
  }
  function download(prj,app=C.build(prj)){if(app.errors)return app;P.force.clear();P.over=null;P.halt=null;setup(app,prj);app.reset();P.state='stop';P.version++;P.stamp=Date.now();say('info','Application [Application] loaded via [Download]');if(prj.implicitBoot!==false)createBoot();return app;}
  // Values of variables that still exist with the same type are carried over.
  function onlineChange(prj,app=C.build(prj)){
   if(app.errors)return app;const old=P.app;app.reset();const carry=(D,from,to)=>{for(const v of D.vars){if(v.addr||v.c!==undefined)continue;const w=old.defs&&from.D.byKey.get(v.key);if(w&&w.type.name===v.type.name&&!w.addr)move(from.o,to,v.key,w.type,v.type);}to.$t={};to.$e=from.o.$e||{};if(from.o.$s&&D.o.lang==='SFC')to.$s=from.o.$s;};
   const move=(a,b,k,ta,tb)=>{const v=a[k];if(v===null||typeof v!=='object'){if(!v?.isRef)b[k]=v;return;}if(v.isRef)return;if(tb.kind==='array'){if(Array.isArray(b[k]))for(let i=0;i<Math.min(v.length,b[k].length);i++)move(v,b[k],i,ta.of,tb.of);return;}if(tb.kind==='struct'){for(const f of tb.fields){const g=ta.fields?.find(q=>q.key===f.key);if(g&&g.type.name===f.type.name)move(v,b[k],f.key,g.type,f.type);}return;}if(tb.kind==='fb'){carry(tb.def,{o:v,D:ta.def},b[k]);}};
   for(const g of app.gvls){const h=old.gvls.find(q=>q.key===g.key);if(h)carry(g,{o:old.G[h.key],D:h},app.G[g.key]);}for(const [k,D]of app.byName)if(D.kind==='program'){const E=old.byName.get(k);if(E?.kind==='program')carry(D,{o:old.P[k],D:E},app.P[k]);}
   app.rt.M.set(old.rt.M);app.rt.Q.set(old.rt.Q);app.rt.I.set(old.rt.I);const st=P.state,tasks=P.tasks;setup(app,prj);for(const t of P.tasks){const o=tasks.find(q=>q.t.name===t.t.name);if(o){t.next=o.next;t.n=o.n;t.min=o.min;t.max=o.max;t.avg=o.avg;}}for(const k of [...P.force.keys()]){const n=app.eval(k);if(n?.set)P.force.get(k).n=n;else P.force.delete(k);}P.state=st;P.version++;say('info','Application [Application] loaded via [OnlineChange]');return app;
  }
  function createBoot(){P.boot=structuredClone(P.prj);say('info','Boot application created');}
  function start(){if(P.state==='stop'){P.state='run';for(const t of P.tasks){t.next=P.ms;}say('info','Application [Application] started');}else if(P.state==='halt')resume(null);}
  function stop(){if(P.state==='run'||P.state==='halt'){P.state='stop';P.halt=null;P.mode=null;say('info','Application [Application] stopped');stopOutputs();}}
  const stopOutputs=()=>{if(P.prj.stopOut==='default'){rt().Q.fill(0);for(const m of P.maps)if(!m.c.inn&&X.isElem(m.n.t))m.hold=X.zero(m.c.type);}else for(const m of P.maps)delete m.hold;};
  function reset(kind){if(!P.app)return;P.halt=null;P.mode=null;if(kind==='origin'){P.app=null;P.prj=null;P.boot=null;P.state='none';P.tasks=[];P.force.clear();P.version++;say('warning','Reset origin: the application was removed from the controller');return;}
   P.app.reset(v=>kind==='warm'?v.retain:v.persistent);P.force.clear();P.state='stop';for(const t of P.tasks)Object.assign(t,{n:0,last:0,min:0,max:0,avg:0,was:false});P.over=null;say('info','Application [Application] reset ('+kind+')');}
  // Power off and on: the boot application starts by itself.
  function powerCycle(){const keep=P.app,boot=P.boot;P.log.length=0;P.halt=null;P.over=null;P.force.clear();P.ms=0;say('info','Controller started','CM');if(!boot){P.app=null;P.prj=null;P.tasks=[];P.state='none';P.version++;say('warning','No boot application','CmpApp');return;}
   const app=C.build(boot);app.reset();if(keep)copyRetain(keep,app);setup(app,boot);P.state='run';P.version++;say('info','Boot application [Application] loaded and started');}
  const copyRetain=(a,b)=>{for(const g of b.gvls){const h=a.gvls.find(q=>q.key===g.key);if(h)for(const v of g.vars)if(v.retain&&!v.addr&&a.G[h.key][v.key]!==undefined)b.G[g.key][v.key]=snap(a.G[h.key][v.key]);}for(const [k,D]of b.byName)if(D.kind==='program'&&a.P[k])for(const v of D.vars)if(v.retain&&!v.addr&&a.P[k][v.key]!==undefined)b.P[k][v.key]=snap(a.P[k][v.key]);};
  // ---- One cycle of a task ----
  const inputs=()=>{const R=rt();for(const c of P.chan){if(!c.inn)continue;const v=QxIo.raw(c,P.io.get(c.key)??QxIo.start(c));if(c.bit!==null){if(v)R.I[c.byte]|=1<<c.bit;else R.I[c.byte]&=~(1<<c.bit);}else{const w=v&65535;R.I[c.byte]=w&255;R.I[c.byte+1]=w>>8;}}for(const m of P.maps)if(m.c.inn){const v=m.c.bit!==null?!!(R.I[m.c.byte]&(1<<m.c.bit)):X.wrap(R.I[m.c.byte]|R.I[m.c.byte+1]<<8,X.T.INT);m.n.set({},m.n.t.kind==='bool'?!!v:X.wrap(+v,m.n.t));}};
  const outputs=()=>{const R=rt();for(const m of P.maps)if(!m.c.inn){const v=m.hold??m.n.get({});if(m.c.bit!==null){if(v)R.Q[m.c.byte]|=1<<m.c.bit;else R.Q[m.c.byte]&=~(1<<m.c.bit);}else{const w=X.wrap(+v,X.T.INT)&65535;R.Q[m.c.byte]=w&255;R.Q[m.c.byte+1]=w>>8;}}};
  const forced=()=>{for(const f of P.force.values())f.n.set({},f.v);};
  const outRaw=c=>{const R=P.app?.rt;if(!R)return c.bit!==null?false:0;return c.bit!==null?!!(R.Q[c.byte]&(1<<c.bit)):X.wrap(R.Q[c.byte]|R.Q[c.byte+1]<<8,X.T.INT);};
  function body(T){for(const D of T.calls){D.exec(P.app.P[D.key]);}}
  const place=p=>p?p.obj+':'+(p.el??p.net??p.row):'';
  // mode: null (run), {k:'into'|'over'|'out',depth}
  function cycle(T,replay){
   const R=rt(),ctl=replay||{T,n:0,skip:0,patch:[]};R.ms=P.ms%2**32;R.us=P.ms*1000;R.count=0;R.depth=0;R.stack.length=0;R.flow=P.flow?new Set():null;const debug=P.bps.size||P.mode||replay;if(debug&&!replay)ctl.snap=memory();
   R.dbg=debug?(pos,f)=>{ctl.n++;for(const q of ctl.patch)if(q.n===ctl.n)q.run();if(ctl.n<=ctl.skip)return;const d=R.stack.length,m=P.mode,bp=P.bps.get(place(pos));let hit=bp&&bp.on!==false;if(hit&&bp.hits){bp.seen=(bp.seen||0)+1;hit=bp.seen>=bp.hits;}if(m&&(m.k==='into'||m.k==='over'&&d<=m.depth||m.k==='out'&&d<m.depth))hit=true;if(hit){const h=new C.Halt('Breakpoint',pos);h.f=f;throw h;}}:null;
   try{if(!replay){inputs();}forced();body(T);forced();outputs();R.dbg=null;const us=Math.round(28+R.count*.09);T.n++;T.last=us;T.min=T.min?Math.min(T.min,us):us;T.max=Math.max(T.max,us);T.avg=T.avg?T.avg+(us-T.avg)*.05:us;const wd=T.t.watchdog;if(R.flow)P.over=R.flow;P.halt=null;if(wd?.on&&us/1000>(X.parse(wd.time,X.T.TIME).v||1e9))fail(T,new C.Halt('ProcessorLoadWatchdog'));return true;}
   catch(h){R.dbg=null;if(!(h instanceof C.Halt)){fail(T,Object.assign(new C.Halt('Internal'),{at:null}));if(typeof console!=='undefined')console.error(h);return false;}if(h.kind==='Breakpoint'){P.state='halt';ctl.skip=ctl.n;P.halt={T,ctl,pos:h.at,f:h.f,stack:[...R.stack],depth:R.stack.length};P.mode=null;if(R.flow)P.over=R.flow;hooks.halt?.(P.halt);return false;}fail(T,h);return false;}
  }
  const memory=()=>({G:snap(P.app.G),P:snap(P.app.P),M:rt().M.slice(),Q:rt().Q.slice(),I:rt().I.slice()});
  function fail(T,h){P.state='exception';P.halt={T,pos:h.at,f:null,stack:[],bad:NAMES[h.kind]||h.kind};stopOutputs();say('error','*EXCEPTION* ['+(NAMES[h.kind]||h.kind)+'] in task ['+T.t.name+']'+(h.at?', '+whereText(h.at):''));hooks.fail?.(P.halt);}
  const whereText=p=>{const D=[...P.app.defs.values()].find(d=>d.id===p.obj)||[...P.app.defs.values()].flatMap(d=>[...d.actions?.values()||[]]).find(a=>a.id===p.obj);return (D?.name||'')+(p.el?'':p.net?', network '+p.row:', line '+p.row);};
  // Goes on after a halt: the cycle runs again from its start without stopping, then stops as asked.
  function resume(k){const h=P.halt;if(!h||P.state!=='halt')return;P.mode=k?{k,depth:h.depth}:null;P.state='run';const c=h.ctl;put(P.app.G,c.snap.G);put(P.app.P,c.snap.P);rt().M.set(c.snap.M);rt().Q.set(c.snap.Q);rt().I.set(c.snap.I);c.n=0;for(const b of P.bps.values())if(b.hits)b.seen=0;P.halt=null;if(cycle(h.T,c)){h.T.next=P.ms+h.T.every;}}
  // Lets time pass. ms = simulated milliseconds
  function advance(ms){
   if(P.state==='halt'||!P.power)return 0;const end=P.ms+ms,t0=typeof performance!=='undefined'?performance.now():0;let n=0;if(P.state!=='run'){P.ms=end;P.rtc+=ms/1000;if(P.app&&P.state==='stop'&&P.prj.refresh!==false)inputs();return 0;}
   for(;;){let T=null;for(const q of P.tasks)if(q.every&&q.next<end&&(!T||q.next<T.next||q.next===T.next&&q.t.prio<T.t.prio))T=q;const at=T?T.next:end;if(T&&at>P.ms){P.rtc+=(at-P.ms)/1000;P.ms=at;}
    for(const e of P.tasks)if(e.event){const x=!!e.event.get({});if(x&&!e.was){e.was=x;if(!cycle(e))return n;n++;}else e.was=x;}
    if(!T)break;T.next=P.ms+T.every;if(!cycle(T))return n;n++;if((n&15)===0&&t0&&performance.now()-t0>45){P.lag=true;return n;}}
   if(end>P.ms){P.rtc+=(end-P.ms)/1000;P.ms=end;}P.lag=false;return n;
  }
  // Single Cycle: every task once
  function single(){if(P.state!=='stop')return;P.state='run';const every=P.tasks.filter(t=>t.every);for(const T of [...every].sort((a,b)=>a.t.prio-b.t.prio))if(!cycle(T))return;P.ms+=Math.min(...every.map(t=>t.every),20);P.rtc+=.02;if(P.state==='run')P.state='stop';}
  // ---- Writing and forcing ----
  const now=run=>{run();if(P.state==='halt')P.halt.ctl.patch.push({n:P.halt.ctl.n,run});};
  const write=(list)=>{for(const w of list)now(()=>w.n.set(w.f||{},w.v));},forceVar=(path,n,v)=>{P.force.set(path,{n,v});now(()=>n.set({},v));say('info','Variable '+path+' forced');};
  const release=(path)=>{P.force.delete(path);};
  return Object.assign(P,{download,onlineChange,createBoot,start,stop,reset,powerCycle,advance,single,resume,write,forceVar,release,outRaw,place,whereText,say,cycleNow:cycle});
 }
 return {create,snap,put,DAY0};
})();
if(typeof module!=='undefined')module.exports=QxPlc;

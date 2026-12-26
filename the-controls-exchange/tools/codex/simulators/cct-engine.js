// Runs a CCT system: ports of every block, the order of execution, hybrid activities, state tables, Last Value blocks and the clock.
const CCTEngine=(()=>{
 const T=CCT.types,PV='Present Value',LABEL={b:'Boolean',e:'Enum',f:'Float'};
 // System points: inputs hand a value to the modules, outputs take one.
 T.pin={id:'pin',name:'Input',folder:'',point:'in',ins:[],outs:[],props:[]};T.pout={id:'pout',name:'Output',folder:'',point:'out',ins:[],outs:[],props:[]};
 // ---- Ports of one block ----
 const inner=b=>b.t==='hybrid'?b.io:b.blocks,edgeType=b=>T[b.t]?.edge,isBox=b=>!!T[b.t]?.box;
 function base(b,side){
  const t=T[b.t];if(!t)return [];
  if(t.edge)return (t.edge==='in')===(side==='outs')?[{name:side==='outs'?PV:'Input',t:t.t,set:b.s||'',d:b.d??(t.t==='b'?false:0),unit:b.u||'',ex:true}]:[];
  if(t.point)return (t.point==='in')===(side==='outs')?[{name:PV,t:b.k,set:b.s||'',d:b.d??(b.k==='b'?false:0),unit:b.u||'',ex:true,...(b.prec?{dig:b.prec[PV]}:{})},...(b.track?[{name:'Priority',t:'f',set:'',d:16,unit:'',ex:true,dig:0}]:[])]:[];
  if(t.box){const list=inner(b).filter(x=>edgeType(x)===(side==='ins'?'in':'out')).map(x=>({name:x.name,...(x.std?{std:x.std}:{}),t:T[x.t].t,set:x.s||'',d:x.d??(T[x.t].t==='b'?false:0),unit:x.u||'',...(x.prec?{dig:x.prec[PV]}:{}),ex:x.ex!==false}));if(b.t==='hybrid'&&side==='outs')list.push({name:b.sn||'State',...(b.sn?{std:'State'}:{}),t:'e',set:b.s||'',d:0,unit:'',ex:true});return list;}
  const list=t.shape?CCT.ports(t.shape(b)[side==='ins'?0:1]):t[side];if(side!=='ins'||!t.grow)return list;
  const out=list.filter(p=>!/^I\d+$/.test(p.name)),n=b.n||t.grow.min,first=t.ins.findIndex(p=>/^I\d+$/.test(p.name)),model=t.ins[first];for(let k=n;k>=1;k--)out.splice(first,0,{...model,name:'I'+k,t:b.dt?.['I'+k]||model.t});return out;
 }
 const dress=(b,p)=>({...p,set:b.sets?.[p.name]??p.set,unit:b.units?.[p.name]??p.unit,...(b.prec?.[p.name]!==undefined?{dig:b.prec[p.name]}:{}),ex:b.ex?.[p.name]??p.ex});
 const insOf=b=>base(b,'ins').map(p=>({...dress(b,p),d:b.v?.[p.name]??p.d})),outsOf=b=>base(b,'outs').map(p=>({...dress(b,p),d:b.v?.[p.name]??p.d}));
 // An Activity Output has no port on its right side, but its line can go back into the drawing.
 const portOf=(b,name,side)=>(side==='in'?insOf(b):outsOf(b)).find(p=>p.name===name)||(side==='out'&&T[b.t]?.edge==='out'?{...insOf(b)[0],name}:undefined);
 const labelOf=b=>{const t=T[b.t];if(!t)return '?';if(b.t==='text')return b.text||'';if(b.name)return b.name;if(b.t==='timer')return `Timer (${CCT.sets.timer[1][b.v?.Setup||0]})`;if(t.constant){const p=outsOf(b)[0];return t.name+':'+(p.t==='b'?String(p.d):show(p.d,p));}return t.name;};
 const mainOf=b=>{const outs=outsOf(b);return outs.find(p=>p.name===(b.def||T[b.t]?.main))||outs[0]||insOf(b)[0];};
 // ---- Text of a value ----
 const DIG={'deg F':1,'%':1,cfm:1,'in wc':2,Seconds:0,ppm:1,'% RH':1,'':2};
 function show(v,p,unit=false){if(v===undefined||v===null)return '';if(p.t==='b')return v?'True':'False';if(p.t==='e'){const s=CCT.sets[p.set]?.[1];return s?s[v]??'?':String(v);}if(typeof v!=='number')return String(v);const n=p.dig??(p.unit==='Seconds'&&!Number.isInteger(v)?2:DIG[p.unit]??2),text=Math.abs(v)>=1e7?v.toExponential(3):v.toFixed(n).replace(/(\.\d*?[1-9])0+$|\.0+$/,(m,a)=>a||'.0');return text+(unit&&p.unit?' '+p.unit:'');}
 // ---- Order ----
 // Sources first. A loop runs with the value of the last pass and asks for another pass while it still changes.
 function plan(blocks,wires,extra=[]){
  const by=new Map(blocks.map(b=>[b.id,b])),into=new Map(),links=[...wires.map(w=>({f:w.f,t:w.t})),...extra],loops=new Set(),order=[],seen=new Map();
  for(const w of wires)if(by.has(w.f[0])&&by.has(w.t[0])){if(!into.has(w.t[0]))into.set(w.t[0],new Map());into.get(w.t[0]).set(w.t[1],w.f);}
  const deps=new Map();for(const l of links){if(!deps.has(l.t[0]))deps.set(l.t[0],[]);if(T[by.get(l.f[0])?.t]?.edge!=='out')deps.get(l.t[0]).push(l.f[0]);}
  const visit=id=>{if(seen.get(id)===2)return;if(seen.get(id)===1){loops.add(id);return;}seen.set(id,1);const b=by.get(id);if(id==='ST'||(b&&!T[b.t]?.last))for(const d of deps.get(id)||[])visit(d);seen.set(id,2);if(b||id==='ST')order.push(id);};
  for(const b of blocks)visit(b.id);return {by,into,order,loops,last:blocks.filter(b=>T[b.t]?.last)};
 }
 // ---- One running system ----
 function start(sys,opt={}){
  const plans=new WeakMap(),sim={sys,t:0,pass:0,runs:0,inp:{},test:{},rt:{b:{}},over:false,sup:true,stop:'',log:[]};
  for(const b of sys.blocks)if(b.t==='pin')sim.inp[b.id]={v:opt.inputs?.[b.id]??b.d??(b.k==='b'?false:0),ok:true};
  const planOf=(key,blocks,wires,extra)=>{let p=plans.get(key);if(!p){p=plan(blocks,wires,extra);plans.set(key,p);}return p;};
  const zero=p=>p.t==='b'?false:0,same=(a,b)=>a&&b&&a.v===b.v&&a.ok===b.ok&&a.by===b.by;
  const src=(rt,f)=>rt.b[f[0]]?.o[f[1]];
  // Runs a group of blocks. given: signals of Activity Inputs by name. Returns the signals at the Activity Outputs.
  function group(key,blocks,wires,rt,given,birth,mod,extra,tables){
   const p=planOf(key,blocks,wires,extra),outs={};
   for(const b of p.last){const r=rt.b[b.id]||={o:{},st:{},p:{}},d=(r.ins||=insOf(b))[0];if(!('next' in r.st))r.st.next={v:d.d,ok:true,by:''};if(!same(r.o[PV],r.st.next))r.at=sim.t;r.o[PV]=r.st.next;r.rel=r.st.next.ok?'Reliable':'Unreliable';r.i={Input:r.st.next.v};}
   for(const id of p.order){if(id==='ST'){tables();continue;}const b=p.by.get(id),t=T[b.t];if(t.last||t.text)continue;one(b,t,p,rt,given,outs,birth,mod);}
   for(const b of p.last){const r=rt.b[b.id],f=p.into.get(b.id)?.get('Input'),d=(r.ins||=insOf(b))[0],s=(f?src(rt,f):b.auto?.Input?sim.modes?.[b.id]?.Input:null)||{v:d.d,ok:true,by:''},n={v:s.ok?s.v:r.st.next.v,ok:s.ok,by:b.p?.['Include State Status']===false?'':s.by||''};if(!same(n,r.st.next)){r.st.next=n;sim.again=true;}}
   if(p.loops.size)for(const id of p.loops){const r=rt.b[id];if(r&&r.seenAt!==undefined&&r.at===sim.t&&r.mark!==r.sig){r.mark=r.sig;sim.again=true;}}
   return outs;
  }
  function one(b,t,p,rt,given,outs,birth,mod){
   const tk=mod?mod+'/'+b.id:b.id,r=rt.b[b.id]||={o:{},st:{},p:{},good:{}},fresh=r.seenAt===undefined,into=p.into.get(b.id),defs=r.ins||=insOf(b),me=mod||b.id;r.good||={};
   const signal=q=>{const f=into?.get(q.name),s=f?src(rt,f):b.auto?.[q.name]?sim.modes?.[b.id]?.[q.name]:undefined;return s||{v:q.d,ok:true,by:''};};
   const sig={};for(const q of defs){const s=signal(q);if(s.ok)r.good[q.name]=s.v;sig[q.name]=s.ok?s:{v:r.good[q.name]??q.d,ok:false,by:s.by};}
   const put=(name,v,ok=true,by='')=>{const was=r.o[name],s={v,ok,by};if(!same(was,s)){r.o[name]=s;r.at=sim.t;r.sig=(r.sig||0)+1;if(was&&(was.v!==v))(r.ch||={})[name]=sim.t;}};
   if(t.edge==='in'){const s=given[b.name]||{v:b.d??zero(t),ok:true,by:''};put(PV,s.v,s.ok,s.by);r.seenAt=sim.t;return;}
   if(t.edge==='out'){const s=sig.Input;outs[b.name]=s;put(PV,s.v,s.ok,s.by);r.seenAt=sim.t;return;}
   if(t.point==='in'){if(b.track)put('Priority',sim.test[b.track]?.[PV]!==undefined?8:16);const s=b.track?follow(b):sim.inp[b.id],k=sim.test[tk]?.[PV];put(PV,k!==undefined?k:s.v,k!==undefined||s.ok);r.seenAt=sim.t;return;}
   if(t.point==='out'){const s=sig[PV],k=sim.test[tk]?.[PV];put(PV,k!==undefined?k:s.v,k!==undefined||s.ok,s.by);r.want=s.v;r.seenAt=sim.t;return;}
   if(t.box){
    let got;if(b.t==='activity'){r.sub||={b:{}};got=group(b,b.blocks,b.wires,r.sub,sig,fresh?birth:0,me);}
    else{r.event||={b:{}};const first=r.state===undefined,ev=group(b.event,[...b.io,...b.event.blocks,STATE],b.event.wires,r.event,sig,fresh?birth:0,me),s=r.event.b.State?.o[PV]||{v:0,ok:true,by:''},want=s.ok?s.v:r.state??0,key=b.states[want]?want:0;
     if(first||key!==r.state){r.state=key;r.secs||={};r.secs[key]={b:{}};r.born=first?birth:3;}
     // An Activity Output can feed logic too: it gives the value of the last run.
     const seed=rt=>{for(const x of b.io)if(edgeType(x)==='out')(rt.b[x.id]||={o:{},st:{},p:{},good:{}}).o[PV]=r.o[x.name]||{v:x.d??zero(T[x.t]),ok:true,by:''};};
     const sec=b.states[key];seed(r.secs[key]);const outs2=group(sec,[...b.io,...sec.blocks],sec.wires,r.secs[key],sig,r.born,me);r.born=0;got={};for(const x of b.io)if(edgeType(x)==='out'){const wired=(list=>list.some(w=>w.t[0]===x.id));got[x.name]=wired(sec.wires)?outs2[x.name]:wired(b.event.wires)?ev[x.name]:{v:x.d??zero(T[x.t]),ok:true,by:''};}
     got[b.sn||'State']={v:key,ok:s.ok,by:s.by||''};}
    for(const [n,s]of Object.entries(got)){const k=sim.test[tk]?.[n],by=sig.Mode&&b.auto?.Mode?sig.Mode.by:s.by;(r.raw||={})[n]=s.v;put(n,k!==undefined?k:s.v,k!==undefined||s.ok,by||'');}
    r.rel=Object.values(got).every(s=>s.ok)?'Reliable':'Unreliable';r.seenAt=sim.t;keep(r,sig);return;
   }
   let rel='Reliable';const st=r.st,done=new Set();
   const io={st,t:sim.t,pass:sim.pass,mod:me,birth:birth||(sim.t?3:1),def:n=>portOf(b,n,'out')?.d??0,v:n=>sig[n]?.v,ok:n=>sig[n]?.ok!==false,sig:n=>sig[n],t2n:n=>{const v=sig[n]?.v;return typeof v==='boolean'?+v:v;},p:(n,d)=>b.p?.[n]??d,list:(n,c,d)=>{const x=b.p?.[n]||[];return Array.from({length:c},(_,k)=>+(x[k]??d));},sup:()=>sim.sup,again:()=>{sim.again=true;},
    every:(sec,force)=>{if(st.due===undefined||force||sim.t>=st.due){st.due=sim.t+sec;return true;}return false;},last:n=>r.o[n]?.v,prop:(n,v)=>{r.p[n]=v;},
    out:(v,n=t.main||PV,ok=true,by='')=>{done.add(n);const k=sim.test[tk]?.[n];(r.raw||={})[n]=v;put(n,k!==undefined?k:v,ok,by);},hold:(n,why='Unreliable')=>{done.add(n);rel=why;put(n,r.o[n]?.v??portOf(b,n,'out')?.d??0,false,r.o[n]?.by||'');},mark:why=>{rel=why;}};
   t.run(b,io);if(rel!=='Reliable'&&!done.size)for(const q of outsOf(b))put(q.name,r.o[q.name]?.v??q.d,false,r.o[q.name]?.by||'');
   for(const q of (fresh?outsOf(b):[]))if(!r.o[q.name])put(q.name,q.d);r.rel=rel;r.seenAt=sim.t;keep(r,sig);
  }
  // A Miscellaneous input reads an output back: its present value and the priority that commands it (8 while someone overrides it, 16 otherwise).
  const follow=b=>({v:sim.rt.b[b.track]?.o[PV]?.v??(b.k==='b'?false:0),ok:true});
  const keep=(r,sig)=>{r.i={};for(const n in sig)r.i[n]=sig[n].v;r.bad=Object.keys(sig).filter(n=>!sig[n].ok);};
  // State tables: every column looks from the top table down for the first one with an opinion.
  function tables(){
   sim.modes||={};sim.pick={};for(const c of sys.cols||[]){let got=null;for(const tb of sys.tables||[]){const s=src(sim.rt,tb.src);if(!s)continue;const cell=tb.cells[c.m]?.[+s.v];if(cell==='*'||cell===undefined)continue;got={tb,cell,s};break;}
    const was=sim.modes[c.m]?.[c.port];(sim.modes[c.m]||={})[c.port]=got&&got.cell!=='X'?{v:got.cell,ok:got.s.ok,by:got.tb.src[0]}:{v:was?.v??0,ok:false,by:was?.by||''};sim.pick[c.m]=got?{table:got.tb.id,state:+got.s.v}:null;}
  }
  const extra=[...(sys.tables||[]).map(tb=>({f:tb.src,t:['ST','']})),...(sys.cols||[]).map(c=>({f:['ST',''],t:[c.m,c.port]}))];
  function settle(){let n=0;do{sim.again=false;sim.pass++;group(sys,sys.blocks,sys.wires,sim.rt,{},n||sim.t?0:1,'',extra,tables);n++;}while(sim.again&&n<25);sim.over=sim.again;sim.passes=n;}
  sim.step=(sec=1)=>{sim.t+=sec;settle();sim.runs++;};sim.settle=settle;
  sim.set=(id,v,ok=true)=>{sim.inp[id]={v,ok};};
  sim.val=(id,port=PV)=>sim.rt.b[id]?.o[port];
  // What the logic of a state would give right now, while another state is the active one.
  sim.peek=(b,key,r)=>{const sec=key==='e'?b.event:b.states[key],rt={b:{}},was=sim.again,sig={};for(const n in r.i||{})sig[n]={v:r.i[n],ok:!r.bad?.includes(n),by:''};try{group(sec,[...b.io,...sec.blocks],sec.wires,rt,sig,3,b.id);}catch{}sim.again=was;return rt;};
  // Changed defaults count from the next run on.
  sim.fresh=()=>{const go=rt=>{for(const r of Object.values(rt?.b||{})){delete r.ins;go(r.sub);go(r.event);for(const s of Object.values(r.secs||{}))go(s);}};go(sim.rt);};
  settle();return sim;
 }
 const STATE={id:'State',t:'state',name:'State'};T.state={id:'state',name:'State',folder:'',ins:[{name:'State',t:'e',set:'',d:0,ex:true}],outs:[{name:PV,t:'e',set:'',d:0,ex:true}],props:[],run:(b,io)=>io.out(io.v('State'),PV,io.ok('State'),io.sig('State').by)};
 const digits=p=>p.dig??DIG[p.unit]??2;
 return {digits,insOf,outsOf,portOf,labelOf,mainOf,show,start,plan,inner,edgeType,isBox,LABEL,PV,STATE};
})();

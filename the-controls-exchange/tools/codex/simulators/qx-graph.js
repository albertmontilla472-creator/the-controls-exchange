// The graphical languages: how FBD, LD, CFC and SFC are stored and how they become code.
// Values for the online view are kept in the instance: f.$t[id] = last value of an element, f.$e = memory of edges, f.$s = steps of an SFC.
const QxGraph=(()=>{
 const X=QxTypes,T=X.T,up=s=>String(s).toUpperCase();let nextId=1;
 const uid=()=>'e'+(nextId++).toString(36),seed=o=>{const seen=JSON.stringify(o)?.match(/"id":"e([0-9a-z]+)"/g)||[];for(const s of seen)nextId=Math.max(nextId,parseInt(s.slice(7,-1),36)+1);};
 // ---- FBD and LD ----
 // Network: {id,title,note,label,off,x:node,to:[{id,t,m}],end}   m: '' = assignment, N = negated, S = set, R = reset; end: {k:'jmp',t} or {k:'ret'}
 // Nodes: v operand {t,neg,edge}, b box {n,inst,in:[{n,x}],out:[{n,to:[]}],main}, s series {list}, p parallel {list}, r = the line on the left
 const v=(t,o)=>({id:uid(),k:'v',t,...o}),ser=(...list)=>({id:uid(),k:'s',list}),par=(...list)=>({id:uid(),k:'p',list}),line=()=>({id:uid(),k:'r'}),coil=(t,m='')=>({id:uid(),t,m});
 const net=(x,to=[],o)=>({id:uid(),title:'',note:'',label:'',x,to:to.map(c=>typeof c==='string'?coil(c):c),...o});
 // Pins of an operator or function in a box. n = number of inputs of ADD, AND … 
 const OPS={AND:[2,9],OR:[2,9],XOR:[2,9],NOT:1,ADD:[2,9],SUB:2,MUL:[2,9],DIV:2,MOD:2,EQ:2,NE:2,GT:2,GE:2,LT:2,LE:2,MOVE:1,SEL:['G','IN0','IN1'],MUX:['K',2,9],LIMIT:['MN','IN','MX'],MIN:[2,9],MAX:[2,9],SHL:['IN','N'],SHR:['IN','N'],ROL:['IN','N'],ROR:['IN','N'],ABS:1,SQRT:1,LN:1,LOG:1,EXP:1,EXPT:2,SIN:1,COS:1,TAN:1,ASIN:1,ACOS:1,ATAN:1,TRUNC:1};
 const isConv=n=>/^(\w+_)?TO_(\w+)$/i.test(n)&&(X.elem(up(n).replace(/^.*TO_/,''))||/TO_W?STRING$/i.test(n));
 function pinsOf(n,def,count){// names of inputs and outputs
  const u=up(n);if(def){const vs=def.vars||[];return {in:vs.filter(q=>q.kind==='input'||q.kind==='inout').map(q=>q.name),out:def.kind==='function'?[def.name,...vs.filter(q=>q.kind==='output').map(q=>q.name)]:vs.filter(q=>q.kind==='output').map(q=>q.name)};}
  const o=OPS[u];if(o===undefined)return isConv(u)?{in:['IN'],out:['OUT']}:null;if(typeof o==='number')return {in:Array.from({length:o},(_,i)=>o===1?'IN':'IN'+(i+1)),out:['OUT']};if(typeof o[0]==='number')return {in:Array.from({length:count||2},(_,i)=>'IN'+(i+1)),out:['OUT'],more:true};
  if(u==='MUX')return {in:['K',...Array.from({length:count?count-1:2},(_,i)=>'IN'+i)],out:['OUT'],more:true};return {in:o,out:['OUT']};
 }
 // box('TON','tonFan',{IN:v('a'),PT:v('T#5s')},{ET:['t']},{en:true})
 function box(n,inst,ins={},outs={},o={}){const lib=o.def||QxLib.FB[up(n)]||QxLib.FN[up(n)],p=pinsOf(n,lib,o.count||Object.keys(ins).filter(k=>k!=='EN').length)||{in:Object.keys(ins),out:Object.keys(outs)},b={id:uid(),k:'b',n,inst:inst||'',in:p.in.map(k=>({n:k,x:ins[k]??null})),out:p.out.map(k=>({n:k,to:(outs[k]||[]).map(c=>typeof c==='string'?coil(c):c)})),main:0,...(o.neg?{neg:true}:{})};
  if(o.en){b.en=true;b.in.unshift({n:'EN',x:ins.EN??null});b.out.unshift({n:'ENO',to:[]});}if(o.main!==undefined)b.main=typeof o.main==='string'?b.out.findIndex(q=>q.n===o.main):o.main;if(o.code!==undefined)b.code=o.code;return b;}
 const each=(n,fn)=>{if(!n)return;fn(n);if(n.k==='b')for(const p of n.in)each(p.x,fn);if(n.list)for(const c of n.list)each(c,fn);};
 const walk=(net_,fn)=>each(net_.x,fn);
 // LD → FBD: a series becomes AND, a parallel OR, a box takes over the line on its left.
 function toFbd(nt){
  const bool=(op,list)=>list.length===1?list[0]:{...box(op,'',{},{},{count:list.length}),in:list.map((x,i)=>({n:'IN'+(i+1),x}))};
  const go=(n,left)=>{if(!n)return left;if(n.k==='s'){let l=left;const pend=[];const flush=()=>{if(!pend.length)return l;const all=l?[l,...pend]:[...pend];pend.length=0;return bool('AND',all);};for(const c of n.list){if(c.k==='b'){l=boxIn(c,flush());}else if(c.k==='p'){const q=plain(c)?go(c,null):null;if(q)pend.push(q);else{const f=flush();l=go(c,f);}}else pend.push(go(c,null));}return flush();}
   if(n.k==='p')return bool('OR',n.list.map(c=>go(c,left&&structuredClone(left))||v('TRUE')));if(n.k==='b')return boxIn(n,left);if(n.k==='r')return left;return n;};
  const plain=n=>{let ok=true;each(n,q=>{if(q.k==='b')ok=false;});return ok;},boxIn=(b,left)=>({...b,in:b.in.map(p=>p.x?.k==='r'?{...p,x:left||v('TRUE')}:p)});
  return {...nt,x:go(nt.x,null)};
 }
 // FBD → LD: AND of booleans becomes contacts in series, OR a parallel branch. Everything else stays a box on the line.
 function toLd(nt,isBool){
  const contactable=n=>n&&(n.k==='v'?isBool(n.t):n.k==='b'&&!n.neg&&!n.edge&&['AND','OR'].includes(up(n.n))&&!n.en&&n.in.every(p=>p.x)?n.in.every(p=>contactable(p.x)||onLine(p.x)):false),onLine=n=>n?.k==='b'&&!['AND','OR'].includes(up(n.n))&&mainIsBool(n)&&!n.neg&&!n.edge;
  const mainIsBool=n=>n.en&&n.main===0||isBool(n);
  const go=n=>{if(!n)return ser();if(n.k==='s'||n.k==='p')return n;if(n.k==='v')return ser(n);if(contactable(n)){const and=up(n.n)==='AND';if(and){const list=[];for(const [i,p]of n.in.entries()){const q=go(p.x);if(i>0&&q.list.some(c=>c.k==='b'))return keep(n);list.push(...q.list);}return ser(...list);}return ser(par(...n.in.map(p=>{const q=go(p.x);return q;})));}
   if(onLine(n))return keep(n);return keep(n);};
  const keep=n=>{const b={...n,in:n.in.map(p=>({...p}))},i=b.en?0:b.in.findIndex(p=>!p.x||p.x.k==='v'&&isBool(p.x.t)||contactable(p.x)||onLine(p.x));if(i===0||i>0&&!b.en&&i===firstBool(b)){const left=b.in[i].x?go(b.in[i].x):ser();b.in[i].x=line();return ser(...left.list,b);}return ser(b);},firstBool=b=>b.in.findIndex(p=>p.x&&(p.x.k==='v'&&isBool(p.x.t)||contactable(p.x)||onLine(p.x)));
  const x=nt.x&&['s'].includes(nt.x.k)?nt.x:go(nt.x);return {...nt,x};
 }
 // ---- Code of FBD and LD ----
 function compileNets(o,ctx,K,D){
  const nets=(o.nets||[]).filter(n=>!n.off),labels=new Map(),at=(c,el,net_)=>({...c,el,net:net_}),runs=[];
  nets.forEach((n,i)=>{if(n.label){const u=up(n.label);if(labels.has(u))K.err('C0142',"The label '"+n.label+"' is used twice",at(ctx,n.id));labels.set(u,i);}});
  const tap=(id,n)=>{if(!n||!n.get)return n;const g=n.get;return {...n,ref:n.ref,get:f=>{const x=g(f);f.$t[id]=x;return x;}};};
  const deco=(n,node,c)=>{if(!node)return null;let q=node;if(n.edge){if(q.t?.kind!=='bool')return K.err('C0032',"Cannot convert type '"+q.t?.name+"' to type 'BOOL'",c);const g=q.get,rise=n.edge==='R',id=n.id;q={t:T.BOOL,exact:true,get:f=>{const x=!!g(f),was=f.$e[id];f.$e[id]=x;return rise?x&&was===false||x&&was===undefined:!x&&was===true;}};}if(n.neg)q=K.not(q,c);return q;};
  // Value of a node in FBD, or on a pin of a box in LD
  function value(n,c){
   if(!n)return undefined;const cc=at(c,n.id);if(n.k==='v'){const t=n.t.trim();if(!t||/^\?+$/.test(t))return K.err('C0007',"Expression expected instead of '???'",cc);const e=K.parse(t,c,n.id);if(!e)return null;const q=K.ex(e,cc);return tap(n.id,deco(n,q,cc));}
   if(n.k==='b'){const b=boxCode(n,c);if(!b)return null;if(!b.t)return K.err('C0032',"'"+n.n+"' gives no value to use here",cc);return tap(n.id,deco(n,b,cc));}
   if(n.k==='s'||n.k==='p'){const L=ladder(n,c);return L&&{t:T.BOOL,exact:true,get:f=>L(f,true)};}if(n.k==='r')return {t:T.BOOL,exact:true,get:f=>!!f.$t[n.id]};return null;
  }
  // A box as a node: get(f) executes it once and gives the main output.
  function boxCode(n,c){
   const cc=at(c,n.id),u=up(n.n),pins=n.en?n.in.slice(1):n.in,outs=n.en?n.out.slice(1):n.out;let enable=null,ok=true;const main=n.out[n.main]||n.out[0];
   if(n.en){const p=n.in[0];if(p.x){const q=value(p.x,c);enable=q&&K.coerce(q,T.BOOL,at(c,p.x.id));if(!enable)ok=false;}}
   const gate=(t,run,main_)=>{const id=n.id,en=enable;return {t,exact:true,run,get:f=>{let go=true;if(n.en){go=en?!!en(f):true;f.$t[id+':ENO']=go;}if(go)run(f);return main_(f,go);}};};
   const targets=(src,list,pin)=>list.map(t=>{const e=K.parse(t.t||'???',c,t.id);if(!e)return ok=false,null;const val=t.m==='N'?K.not(src,at(c,t.id)):src,a=K.assign(e,t.m==='S'?'S=':t.m==='R'?'R=':':=',val,at(c,t.id));if(!a)ok=false;return a;}).filter(Boolean);
   if(u==='EXECUTE'){const run=K.stText(n.code||'',cc);return gate(T.BOOL,f=>{run(f);},(f,go)=>go);}
   if(!u||/^\?+$/.test(u)){K.err('C0035',"Program name, function or function block instance expected instead of '???'",cc);return null;}
   const hit=/^[A-Z_]\w*$/.test(u)?(K.byName.get(u)||(K.LF[u]&&K.usable(K.LF[u])?K.LF[u]:null)||(K.LN[u]&&K.usable(K.LN[u])?K.LN[u]:null)):null;
   if(OPS[u]!==undefined&&!hit||!hit&&isConv(u)){const args=pins.map(p=>p.x?value(p.x,c):(K.err('C0007',"The input '"+p.n+"' of '"+n.n+"' is not connected",cc),null));if(args.some(a=>!a)||!ok)return null;const r=K.operator(u,args,cc,undefined,[]);if(!r)return null;const g=r.get,id=n.id+':OUT',src=r.c!==undefined?r:{...r,get:f=>f.$t[id]},ass=targets(src,outs[0]?.to||[]);if(!ok)return null;
    const run=f=>{f.$t[id]=g(f);for(const a of ass)a(f);};const eno=n.en&&main.n==='ENO';return gate(eno?T.BOOL:r.t,run,eno?(f,go)=>go:f=>f.$t[id]);}
   let D_=hit,inst=null;if(!hit){// an action, or a name with a namespace
    const e=K.parse(n.n,c,n.id);if(!e)return null;const probe=K.lookup(e.k==='id'?e.n:'',cc);void probe;const r=K.call({k:'call',f:e,args:[],row:1,col:1},cc,true);if(!r)return null;return gate(T.BOOL,f=>{(r.run||r.get)(f);},(f,go)=>go);}
   K.prepare(D_);if(D_.kind==='fb'){const t=(n.inst||'').trim();if(!t||/^\?+$/.test(t))return K.err('C0080',"Function block '"+n.n+"' needs an instance: enter a name above the box",cc);const e=K.parse(t,c,n.id);if(!e)return null;inst=K.ex(e,cc);if(!inst)return null;let q=inst.t.kind==='fb'?inst.t.def:null;while(q&&q!==D_)q=q.base;if(!q)return K.err('C0032',"Cannot convert type '"+inst.t.name+"' to type '"+D_.name+"'",cc);D_=inst.t.def;}
   else if(D_.kind==='program')inst=K.lookup(D_.name,cc);
   const args=[];for(const p of pins){if(!p.x)continue;const vr=D_.byKey.get(up(p.n));if(!vr){K.err('C0037',"'"+p.n+"' is no input of '"+n.n+"'",cc);ok=false;continue;}const q=value(p.x,c);if(!q){ok=false;continue;}args.push({name:p.n,node:q,row:1,col:1});}
   if(!ok)return null;const b=K.bind(D_,args,cc,undefined,false);if(!b)return null;const rt=K.rt,key=k=>up(k);
   if(D_.kind==='function'){const id=n.id+':OUT',extra=[];if(D_.native){const by=new Map(b.sets),gs=D_.vars.map(q=>by.get(q.key)||(()=>X.zero(q.type)));const src={t:D_.ret,exact:true,get:f=>f.$t[id]},ass=targets(src,outs[0]?.to||[]);if(!ok)return null;const eno=n.en&&main.n==='ENO';return gate(eno?T.BOOL:D_.ret,f=>{f.$t[id]=D_.call.apply(rt,gs.map(g=>g(f)));for(const a of ass)a(f);},eno?(f,go)=>go:f=>f.$t[id]);}
    for(const q of outs){const vr=D_.byKey.get(key(q.n));if(!vr)continue;const pid=n.id+':'+key(q.n),src={t:vr.type,exact:true,get:f=>f.$t[pid]};extra.push([vr.key,pid,targets(src,q.to)]);}if(!ok)return null;const eno=n.en&&main.n==='ENO',mk=n.id+':'+key(main.n);
    return gate(eno?T.BOOL:D_.byKey.get(key(main.n))?.type||D_.ret||null,f=>{const q={};K.app.start(q,D_);for(const [k,g]of b.sets)q[k]=g(f);K.deeper(D_);D_.exec(q);rt.depth--;for(const [k,pid,ass]of extra){f.$t[pid]=q[k];for(const a of ass)a(f);}},eno?(f,go)=>go:f=>f.$t[mk]);}
   const g=inst.get,assigns=[];for(const q of outs){if(!q.to.length)continue;const vr=D_.byKey.get(key(q.n));if(!vr){K.err('C0038',"'"+q.n+"' is no output of '"+n.n+"'",cc);ok=false;continue;}assigns.push(...targets({t:vr.type,exact:true,get:f=>g(f)[vr.key]},q.to));}if(!ok)return null;const mv=main&&D_.byKey.get(key(main.n)),eno=n.en&&main?.n==='ENO',DD=D_;
   return gate(eno||!mv?T.BOOL:mv.type,f=>{const q=g(f);for(const [k,s]of b.sets)q[k]=s(f);K.deeper(DD);DD.exec(q);rt.depth--;for(const a of assigns)a(f);},eno||!mv?(f,go)=>go:f=>g(f)[mv.key]);
  }
  // Power flow of a ladder: (f, left) → right
  function ladder(n,c){
   if(n.k==='s'){const list=n.list.map(q=>ladder(q,c));if(list.some(q=>!q))return null;const id=n.id;return (f,p)=>{for(const q of list)p=q(f,p);f.$t[id]=p;return p;};}
   if(n.k==='p'){const list=n.list.map(q=>ladder(q,c));if(list.some(q=>!q))return null;const id=n.id;return (f,p)=>{let any=false;for(const q of list)if(q(f,p))any=true;f.$t[id]=any;return any;};}
   if(n.k==='v'){const q=value(n,c),g=q&&K.coerce(q,T.BOOL,at(c,n.id));return g&&((f,p)=>{const x=g(f);return p&&!!x;});}
   if(n.k==='b'){const i=n.in.findIndex(p=>p.x?.k==='r'),rid=i>=0?n.in[i].x.id:null,b=boxCode(n,c);if(!b)return null;const q=b.t&&deco(n,b,at(c,n.id)),g=q&&q.t.kind==='bool'?q.get:null,run=b.get,id=n.id;return (f,p)=>{if(rid)f.$t[rid]=p;const x=g?!!g(f):(run(f),p);f.$t[id]=x;return x;};}
   if(n.k==='r')return (f,p)=>p;return null;
  }
  nets.forEach((n,i)=>{
   const c=at(ctx,n.id,i),pos={obj:o.id,row:i+1,net:n.id};ctx.stops.push(pos);let head=null,val=null;const ld=n.x&&(n.x.k==='s'||n.x.k==='p'),empty=!n.x||ld&&!n.x.list.length;
   if(empty){if(!n.to.length&&!n.end){runs.push(null);return;}if(!ld)K.err('C0007',"Expression expected instead of '???'",c);val={t:T.BOOL,exact:true,get:()=>true};head=f=>{f.$t[n.id]=true;};}
   else if(ld){const L=ladder(n.x,c);if(!L){runs.push(null);return;}const id=n.id;head=f=>{f.$t[id]=L(f,true);};val={t:T.BOOL,exact:true,get:f=>f.$t[id]};}
   else{const root=n.x,needs=n.to.length||n.end;const q=root.k==='b'&&!needs?boxCode(root,c):value(root,c);if(!q){runs.push(null);return;}const id=n.id;if(q.c!==undefined){head=f=>{f.$t[id]=q.c;f.$t[root.id]=q.c;};val=q;}else{const g=q.get;head=f=>{f.$t[id]=g(f);};val={t:q.t,exact:q.exact,get:f=>f.$t[id]};}if(root.k==='v'&&!needs)K.warn('C0139','The code has no effect',c);}
   const ass=n.to.map(t=>{const e=K.parse(/^\?*$/.test(t.t.trim())?'???':t.t,c,t.id);if(!e)return null;const src=t.m==='N'?K.not(val,at(c,t.id)):val;return src&&K.assign(e,t.m==='S'?'S=':t.m==='R'?'R=':':=',src,at(c,t.id));}).filter(Boolean);
   let end=null;if(n.end){if(val.t.kind!=='bool')K.err('C0032',"Cannot convert type '"+val.t.name+"' to type 'BOOL'",c);if(n.end.k==='ret')end=f=>val.get(f)?-2:-1;else{const j=labels.get(up(n.end.t||''));if(j===undefined)K.err('C0046',"The label '"+(n.end.t||'???')+"' is not defined",at(ctx,n.end.id||n.id));else end=f=>val.get(f)?j:-1;}}
   const run=K.step(f=>{head(f);for(const a of ass)a(f);return end?end(f):-1;},pos);runs.push(run);
  });
  return f=>{let i=0;const n=runs.length;while(i<n){const r=runs[i];if(r){const j=r(f);if(j===-2)return 3;if(j>=0){i=j;continue;}}i++;}return 0;};
 }
 // ---- CFC ----
 // Elements: {id,k:'in'|'out'|'box'|'jump'|'label'|'return'|'note'|'mark'|'sink',x,y,t,n,inst,in:[{n,neg}],out:[{n}],m}; wires {id,a:[id,pin],b:[id,pin]}; order = order of the array o.cfc.els
 function compileCfc(o,ctx,K){
  const C=o.cfc||{els:[],wires:[]},by=new Map(C.els.map(e=>[e.id,e])),src=new Map(),at=el=>({...ctx,el}),sources=new Map(),runs=[],labels=new Map(),busy=new Set();for(const w of C.wires)src.set(w.b.join('|'),w);
  const marks=new Map();for(const e of C.els)if(e.k==='mark')marks.set(up(e.t),e);
  const ordered=C.els.filter(e=>!['in','note','mark','sink'].includes(e.k));ordered.forEach((e,i)=>{if(e.k==='label')labels.set(up(e.t),i);});
  // The node that feeds an input pin
  function feed(id,pin){const w=src.get(id+'|'+pin);if(!w)return undefined;return source(w.a[0],w.a[1]);}
  function source(id,pin){
   const k=id+'|'+pin;if(sources.has(k))return sources.get(k);const e=by.get(id);let n=null;if(!e)return null;if(busy.has(k)){K.err('','The connection runs in a circle through connection marks',at(id));return null;}busy.add(k);
   if(e.k==='in'){const t=(e.t||'').trim(),q=!t||/^\?+$/.test(t)?K.err('C0007',"Expression expected instead of '???'",at(id)):K.parse(t,ctx,id);n=q&&K.ex(q,at(id));if(n&&n.c===undefined){const g=n.get;n={...n,get:f=>{const x=g(f);f.$t[id]=x;return x;}};}else if(n){const c=n.c;n={...n,get:f=>{if(f.$t)f.$t[id]=c;return c;}};}}
   else if(e.k==='sink'){const m=marks.get(up(e.t));if(!m)K.err('C0046',"The connection mark '"+e.t+"' has no source",at(id));else n=feed(m.id,'IN')||null;}
   else if(e.k==='box'){const b=boxes.get(id);n=b?.outs?.(pin)||null;}
   busy.delete(k);sources.set(k,n);return n;
  }
  // Boxes first: what they are and what types their outputs have. Operators need the types of their inputs, so they are worked out when asked for.
  const boxes=new Map();
  const pin=(e,p)=>{const q=feed(e.id,p.n);if(q===undefined||q===null)return q;return p.neg?K.not(q,at(e.id)):q;};
  for(const e of C.els)if(e.k==='box'){const u=up(e.n),hit=/^[A-Z_]\w*$/.test(u)?(K.byName.get(u)||(K.LF[u]&&K.usable(K.LF[u])?K.LF[u]:null)||(K.LN[u]&&K.usable(K.LN[u])?K.LN[u]:null)):null,c=at(e.id),B={e,run:null};boxes.set(e.id,B);
   const tapOut=(p,t)=>{ctx.taps[e.id+':'+up(p)]=t;return {t,exact:true,get:f=>f.$t[e.id+':'+up(p)]??X.zero(t)};};
   if(!hit&&(OPS[u]!==undefined||isConv(u))){let done=null;const make=()=>{if(done)return done;done={bad:true};const args=e.in.filter(p=>p.n!=='EN').map(p=>{const q=pin(e,p);if(q===undefined)K.err('C0007',"The input '"+p.n+"' of '"+e.n+"' is not connected",c);return q;});if(args.some(a=>!a))return done;const r=K.operator(u,args,c,undefined,[]);if(!r)return done;return done={r};};B.outs=p=>{if(p==='ENO')return tapOut('ENO',T.BOOL);const m=make();if(!m.r){if(!m.bad)return null;return null;}return m.r.c!==undefined?{...m.r}:tapOut(p,m.r.t);};B.build=()=>{const m=make();if(!m.r)return null;const g=m.r.get,id=e.id+':OUT';return f=>{f.$t[id]=g(f);};};}
   else if(hit){K.prepare(hit);if(hit.kind==='fb'||hit.kind==='program'){let inst=null,tried=false;const get=()=>{if(tried)return inst;tried=true;if(hit.kind==='program')return inst=K.lookup(hit.name,c);const t=(e.inst||'').trim();if(!t||/^\?+$/.test(t))return K.err('C0080',"Function block '"+e.n+"' needs an instance: enter a name above the box",c);const q=K.parse(t,ctx,e.id),n=q&&K.ex(q,c);if(!n)return null;let d=n.t.kind==='fb'?n.t.def:null;while(d&&d!==hit)d=d.base;if(!d)return K.err('C0032',"Cannot convert type '"+n.t.name+"' to type '"+hit.name+"'",c);return inst=n;};
     B.outs=p=>{if(p==='ENO')return tapOut('ENO',T.BOOL);const v_=hit.byKey.get(up(p));if(!v_)return K.err('C0038',"'"+p+"' is no output of '"+e.n+"'",c);const i=get();if(!i)return null;return {t:v_.type,exact:true,get:f=>i.get(f)[v_.key]};};
     B.build=()=>{const i=get();if(!i)return null;const args=[];let ok=true;for(const p of e.in){if(p.n==='EN')continue;const q=pin(e,p);if(q===undefined)continue;if(!q){ok=false;continue;}args.push({name:p.n,node:q,row:1,col:1});}const b=ok&&K.bind(i.t.def,args,c,undefined,false);if(!b)return null;const D_=i.t.def,rt=K.rt;return f=>{const q=i.get(f);for(const [k,s]of b.sets)q[k]=s(f);K.deeper(D_);D_.exec(q);rt.depth--;};};}
    else{B.outs=p=>{if(p==='ENO')return tapOut('ENO',T.BOOL);const v_=hit.native?{type:hit.ret}:hit.byKey.get(up(p));return v_?tapOut(p,v_.type):null;};B.build=()=>{const args=[];let ok=true;for(const p of e.in){if(p.n==='EN')continue;const q=pin(e,p);if(q===undefined)continue;if(!q){ok=false;continue;}args.push({name:p.n,node:q,row:1,col:1});}const b=ok&&K.bind(hit,args,c,undefined,false);if(!b)return null;const rt=K.rt;if(hit.native){const m=new Map(b.sets),gs=hit.vars.map(q=>m.get(q.key)||(()=>X.zero(q.type))),id=e.id+':'+hit.key;return f=>{f.$t[id]=hit.call.apply(K.rt,gs.map(g=>g(f)));};}return f=>{const q={};K.app.start(q,hit);for(const [k,s]of b.sets)q[k]=s(f);K.deeper(hit);hit.exec(q);rt.depth--;for(const p of e.out){const v_=hit.byKey.get(up(p.n));if(v_)f.$t[e.id+':'+v_.key]=q[v_.key];}};};}}
   else{B.outs=p=>p==='ENO'?tapOut('ENO',T.BOOL):null;B.build=()=>{if(!u||/^\?+$/.test(u))return K.err('C0035',"Program name, function or function block instance expected instead of '???'",c);const q=K.parse(e.n,ctx,e.id),r=q&&K.call({k:'call',f:q,args:[],row:1,col:1},c,true);return r?f=>{(r.run||r.get)(f);}:null;};}
  }
  ordered.forEach((e,i)=>{const pos={obj:o.id,row:i+1,el:e.id},c=at(e.id);ctx.stops.push(pos);let run=null;
   if(e.k==='box'){const b=boxes.get(e.id).build(),en=e.in.find(p=>p.n==='EN');let g=null;if(en){const q=pin(e,en);g=q?K.coerce(q,T.BOOL,c):null;}const id=e.id+':ENO';run=b&&(en?f=>{const go=g?!!g(f):true;f.$t[id]=go;if(go)b(f);return -1;}:f=>{b(f);return -1;});}
   else if(e.k==='out'){const q=feed(e.id,'IN'),t=(e.t||'').trim();if(q===undefined){K.err('C0007',"The output '"+(t||'???')+"' is not connected",c);}else if(q){const a=!t||/^\?+$/.test(t)?K.err('C0007',"Expression expected instead of '???'",c):K.parse(t,ctx,e.id),val=e.neg?K.not(q,c):q,h=val&&val.c===undefined?{...val,get:f=>f.$t[e.id]}:val,s=a&&K.assign(a,e.m==='S'?'S=':e.m==='R'?'R=':':=',h,c);if(s&&val){const vg=val.get;run=f=>{f.$t[e.id]=vg(f);s(f);return -1;};}}}
   else if(e.k==='jump'||e.k==='return'){const q=feed(e.id,'IN');if(q===undefined)K.err('C0007',(e.k==='jump'?'The jump':'The return')+' is not connected',c);const g=q&&K.coerce(q,T.BOOL,c);let to=-2;if(e.k==='jump'){to=labels.get(up(e.t||''));if(to===undefined)K.err('C0046',"The label '"+(e.t||'???')+"' is not defined",c);}if(g&&to!==undefined)run=f=>{const x=!!g(f);f.$t[e.id]=x;return x?to:-1;};}
   runs.push(run&&K.step(run,pos));});
  return f=>{let i=0;const n=runs.length;while(i<n){const r=runs[i];if(r){const j=r(f);if(j===-2)return 3;if(j>=0){i=j;continue;}}i++;}return 0;};
 }
 // Order by data flow: from left to right along the wires, else by place on the sheet.
 function flowOrder(C){
  const els=C.els,by=new Map(els.map(e=>[e.id,e])),done=new Set(),out=[],feeds=new Map();for(const w of C.wires){if(!feeds.has(w.b[0]))feeds.set(w.b[0],[]);feeds.get(w.b[0]).push(w.a[0]);}for(const e of els)if(e.k==='sink'){const m=els.find(q=>q.k==='mark'&&up(q.t)===up(e.t));if(m)feeds.set(e.id,[m.id]);}
  const place=(a,b)=>a.y-b.y||a.x-b.x,go=e=>{if(!e||done.has(e.id))return;done.add(e.id);for(const s of (feeds.get(e.id)||[]).map(i=>by.get(i)).filter(Boolean).sort(place))go(s);out.push(e);};
  const fed=new Set(C.wires.map(w=>w.a[0]));for(const e of els.filter(e=>!fed.has(e.id)).sort(place))go(e);for(const e of [...els].sort(place))go(e);return out;
 }
 // ---- SFC ----
 // seq = list of {k:'step',id,n,init,note,min,max,entry,main,exit,acts:[{q,t,n}]}, {k:'tr',id,n,t}, {k:'alt'|'par',id,list:[seq…]}, {k:'jump',id,to}
 const QUAL=['N','R','S','L','D','P','SD','DS','SL','P0','P1'],STEP={k:'SFCStepType',kind:'struct',name:'SFCStepType',fields:[{name:'x',key:'X',type:T.BOOL},{name:'t',key:'T',type:T.TIME}]};
 const FLAGS={SFCINIT:'BOOL',SFCRESET:'BOOL',SFCPAUSE:'BOOL',SFCERROR:'BOOL',SFCENABLELIMIT:'BOOL',SFCERRORSTEP:'STRING',SFCCURRENTSTEP:'STRING',SFCQUITERROR:'BOOL',SFCTIP:'BOOL',SFCTIPMODE:'BOOL',SFCTRANS:'BOOL'};
 const sfcSteps=seq=>{const out=[];const go=s=>{for(const e of s){if(e.k==='step')out.push(e);if(e.list)e.list.forEach(go);}};go(seq||[]);return out;};
 function compileSfc(o,ctx,K,D){
  const seq=o.sfc||[],steps=sfcSteps(seq),byName=new Map(),owner=D.kind==='action'?D.owner:D,at=el=>({...ctx,el});for(const s of steps){const u=up(s.n);if(byName.has(u))K.err('C0142',"The step '"+s.n+"' exists twice",at(s.id));byName.set(u,s);}
  D.sfc=true;D.steps=new Map(steps.map(q=>[up(q.n),q.id]));const init=steps.find(s=>s.init)||steps[0];if(!init){K.err('','The chart has no step',ctx);return ()=>0;}
  const S=f=>f.$s||(f.$s=begin());const begin=()=>({on:{[init.id]:{t0:null,enter:true}},step:Object.fromEntries(steps.map(s=>[s.id,{X:s===init,T:0}])),act:{},go:[],tr:{},err:'',tip:false,stamp:0});
  const c={...ctx,extra:steps.map(s=>({key:up(s.n),node:{t:STEP,exact:true,ro:'belongs to the chart',get:f=>S(f).step[s.id]}}))};
  const action=(name,el)=>{const a=owner.actions?.get(up(name));if(!a)return K.err('C0046',"The action '"+name+"' does not exist in '"+owner.name+"'",at(el));return f=>{K.deeper(a);a.exec(f);K.rt.depth--;};};
  const tr=D.trs=new Map(),next=new Map(),info=new Map();
  // Transitions: which steps they leave and which they start
  const firsts=list=>{const e=list[0];if(!e)return [];if(e.k==='step')return [e];if(e.k==='par')return e.list.flatMap(firsts);return [];},lasts=list=>{const e=list.at(-1);if(!e)return [];if(e.k==='step')return [e];if(e.k==='par')return e.list.flatMap(lasts);return [];};
  const target=(e,el)=>{if(!e)return [];if(e.k==='step')return [e];if(e.k==='par')return e.list.flatMap(firsts);if(e.k==='jump'){const s=byName.get(up(e.to||''));if(!s)K.err('C0046',"The step '"+(e.to||'???')+"' of the jump does not exist",at(e.id));return s?[s]:[];}return [];};
  function link(list,before,after){// before: steps that are active ahead of this list, after: what follows it
   for(let i=0;i<list.length;i++){const e=list[i],prev=i?list[i-1]:null,nxt=list[i+1]||null;
    if(e.k==='tr'){const from=prev?(prev.k==='step'?[prev]:prev.k==='par'?prev.list.flatMap(lasts):prev.k==='alt'?null:[]):before,to=nxt?target(nxt,e.id):after;if(!from||!from.length)K.err('','The transition '+e.n+' has no step above it',at(e.id));else info.set(e.id,{e,from,to});if(!to?.length&&(nxt?.k!=='jump'))K.err('','The transition '+e.n+' leads nowhere: add a step or a jump',at(e.id));}
    if(e.k==='alt'){const from=prev?(prev.k==='step'?[prev]:prev.k==='par'?prev.list.flatMap(lasts):[]):before,to=nxt?target(nxt,e.id):after;for(const b of e.list)link(b,from,to);}
    if(e.k==='par')for(const b of e.list)link(b,[],[]);
    if(e.k==='step'&&nxt&&nxt.k==='step')K.err('','A transition is missing below the step '+e.n,at(e.id));if(e.k==='step'&&!nxt&&list===seq&&seq.length>1)K.warn('','Nothing follows the step '+e.n,at(e.id));if(e.k==='tr'&&nxt&&nxt.k==='tr')K.err('','A step is missing below the transition '+e.n,at(e.id));}
  }
  link(seq,[],[]);const order=[];const collect=l=>{for(const e of l){if(e.k==='tr')order.push(e);if(e.list)e.list.forEach(collect);}};collect(seq);
  for(const e of order){const t=(e.t||'').trim(),q=!t?K.err('C0007','The transition '+e.n+' has no condition',at(e.id)):K.parse(t,c,e.id),n=q&&K.ex(q,{...c,el:e.id}),g=n&&K.coerce(n,T.BOOL,{...c,el:e.id});tr.set(e.id,g||(()=>false));}
  const code=new Map(steps.map(s=>[s.id,{entry:s.entry?action(s.entry,s.id):null,main:s.main?action(s.main,s.id):null,exit:s.exit?action(s.exit,s.id):null}]));
  // IEC actions: one control per action name
  const iec=new Map();for(const s of steps)for(const a of s.acts||[]){const u=up(a.n);if(!iec.has(u)){const isAct=owner.actions?.has(u);let run=null,set=null;if(isAct)run=action(a.n,s.id);else{const e=K.parse(a.n||'???',c,s.id),n=e&&K.ex(e,{...c,el:s.id});if(n){if(n.t.kind!=='bool'||!n.set||n.ro)K.err('C0032',"'"+a.n+"' must be an action or a variable of type BOOL",at(s.id));else set=n.set;}}iec.set(u,{name:a.n,run,set,uses:[]});}if(!QUAL.includes(a.q))K.err('',"'"+a.q+"' is no qualifier",at(s.id));let time=null;if(/^(L|D|SD|DS|SL)$/.test(a.q)){const e=K.parse(a.t||'???',c,s.id),n=e&&K.ex(e,{...c,el:s.id});time=n&&K.coerce(n,T.TIME,{...c,el:s.id});if(!time)time=()=>0;}iec.get(u).uses.push({s,q:a.q,time});}
  const names=[...iec.keys()].sort(),limit=s=>[['min',s.min],['max',s.max]].map(([k,t])=>{if(!t)return null;const e=K.parse(t,c,s.id),n=e&&K.ex(e,{...c,el:s.id});return n&&K.coerce(n,T.TIME,{...c,el:s.id});}),limits=new Map(steps.map(s=>[s.id,limit(s)]));
  const flag=k=>{const q=owner.byKey.get(k);return q&&!q.addr?{get:f=>f[k],set:(f,x)=>{f[k]=x;}}:null;},F=Object.fromEntries(Object.keys(FLAGS).map(k=>[k,flag(k)])),span=QxLib.span;
  for(const s of steps)ctx.stops.push({obj:o.id,row:steps.indexOf(s)+1,el:s.id});
  return K.step(f=>{
   const st=S(f),now=K.rt.ms;if(F.SFCINIT?.get(f)||F.SFCRESET?.get(f)){const hold=!!F.SFCINIT?.get(f);f.$s=begin();if(hold){F.SFCCURRENTSTEP?.set(f,init.n);return 0;}return 0;}
   if(F.SFCPAUSE?.get(f))return 0;if(F.SFCQUITERROR?.get(f)){st.err='';F.SFCERROR?.set(f,false);F.SFCERRORSTEP?.set(f,'');}
   // 1 exits, 2 entries
   const go=st.go;st.go=[];for(const id of go){const i=info.get(id);if(!i)continue;for(const s of i.from){const on=st.on[s.id];if(!on)continue;code.get(s.id).exit?.(f);delete st.on[s.id];st.step[s.id].X=false;}for(const s of i.to){st.on[s.id]={t0:null,enter:true};}}
   const active=steps.filter(s=>st.on[s.id]);for(const s of active){const on=st.on[s.id];st.step[s.id].X=true;if(on.enter){on.t0=now;on.enter=false;st.step[s.id].T=0;code.get(s.id).entry?.(f);on.first=true;}else on.first=false;st.step[s.id].T=span(now,on.t0);}
   // 3 active steps, times
   for(const s of active){const c_=code.get(s.id);c_.main?.(f);const max=limits.get(s.id)[1];if(max&&(!F.SFCENABLELIMIT||F.SFCENABLELIMIT.get(f))&&max(f)&&st.step[s.id].T>max(f)&&!st.err){st.err=s.n;F.SFCERROR?.set(f,true);F.SFCERRORSTEP?.set(f,s.n);}}
   F.SFCCURRENTSTEP?.set(f,active.at(-1)?.n||'');
   // 4 IEC actions, by name: first the ones that end, then the active ones
   const want=new Map();for(const u of names){const A=iec.get(u),m=st.act[u]||(st.act[u]={on:false,set:false,since:0,wait:null,q:''});let on=false,pulse=false,once=false;for(const use of A.uses){const a=st.on[use.s.id],t=a?span(now,a.t0):0,q=use.q;
      if(q==='R'){if(a){m.set=false;m.wait=null;}}else if(q==='S'){if(a)m.set=true;}else if(q==='N'){if(a)on=true;}else if(q==='L'){if(a&&t<use.time(f))on=true;}else if(q==='D'){if(a&&t>=use.time(f))on=true;}else if(q==='P'||q==='P1'){if(a?.first){pulse=true;once=q==='P1';}}else if(q==='P0'){if(m['x'+use.s.id]&&!a)pulse=once=true;m['x'+use.s.id]=!!a;}
      else if(q==='SD'){if(a&&m.wait===null)m.wait=a.t0;if(m.wait!==null&&span(now,m.wait)>=use.time(f))m.set=true;}else if(q==='DS'){if(a&&t>=use.time(f))m.set=true;}else if(q==='SL'){if(a&&m.wait===null){m.wait=a.t0;m.set=true;}if(m.wait!==null&&span(now,m.wait)>=use.time(f))m.set=false;}}
     for(const use of A.uses)if(use.q==='SL'&&!st.on[use.s.id]&&!m.set)m.wait=null;want.set(u,{on:on||m.set||pulse,once:pulse&&once});}
   for(const pass of [0,1])for(const u of names){const A=iec.get(u),m=st.act[u],w=want.get(u);if(pass===0&&m.on&&!w.on){A.set?.(f,false);if(!m.once)A.run?.(f);m.on=false;}if(pass===1&&w.on){A.set?.(f,true);A.run?.(f);m.on=true;m.once=w.once;}}
   // 5 transitions: they take effect in the next cycle
   const used=new Set();for(const e of order){const i=info.get(e.id);if(!i)continue;const all=i.from.length&&i.from.every(s=>st.on[s.id]);let x=false;if(all){x=!!tr.get(e.id)(f);const min=i.from.some(s=>{const m=limits.get(s.id)[0];return m&&(!F.SFCENABLELIMIT||F.SFCENABLELIMIT.get(f))&&st.step[s.id].T<m(f);});if(F.SFCTIPMODE?.get(f)){const t=!!F.SFCTIP?.get(f);x=t&&!st.tip;}if(x&&!min&&!i.from.some(s=>used.has(s.id))){st.go.push(e.id);i.from.forEach(s=>used.add(s.id));}}st.tr[e.id]=x;}
   if(F.SFCTIP)st.tip=!!F.SFCTIP.get(f);F.SFCTRANS?.set(f,st.go.length>0);return 0;},{obj:o.id,row:1,el:init.id});
 }
 const compile=(o,ctx,K,D)=>o.lang==='CFC'?compileCfc(o,ctx,K):o.lang==='SFC'?compileSfc(o,ctx,K,D):compileNets(o,ctx,K,D);
 return {uid,seed,v,ser,par,line,coil,net,box,pinsOf,OPS,isConv,each,walk,toFbd,toLd,compile,flowOrder,QUAL,FLAGS,STEP,sfcSteps};
})();
if(typeof module!=='undefined')module.exports=QxGraph;

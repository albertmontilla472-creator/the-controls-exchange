// The compiler: checks an application like the engineering tool does and turns it into functions the simulated controller can run.
// A frame f is the instance (program, function block) or the local variables of one call (function, method; f.$self = its instance).
const QxCompile=(()=>{
 const X=QxTypes,T=X.T,L=QxLib,P=QxParse,up=s=>s.toUpperCase();
 class Halt extends Error{constructor(kind,at){super(kind);this.kind=kind;this.at=at;}}
 const fbType=d=>d.type||(d.type={k:'FB',kind:'fb',name:d.name,def:d});
 const litType=v=>v===0||v===1?LIT.BIT:v>0?(v<256?T.USINT:v<65536?T.UINT:v<2**32?T.UDINT:T.ULINT):v>=-128?T.SINT:v>=-32768?T.INT:v>=-(2**31)?T.DINT:T.LINT;
 const LIT={BIT:Object.freeze({k:'BIT',kind:'int',bits:8,signed:false,name:'BIT'})};
 const makeRef=(o,k,t)=>({isRef:true,o,k,t,get:()=>o[k],set:v=>{o[k]=v;}}),sameRef=(a,b)=>a===b||!!a&&!!b&&a.o===b.o&&a.k===b.k&&a.o!==undefined;
 const same=(a,b)=>a===b||a.kind===b.kind&&(a.kind==='array'?a.dims.length===b.dims.length&&a.dims.every((d,i)=>d[0]===b.dims[i][0]&&d[1]===b.dims[i][1])&&same(a.of,b.of):a.kind==='ptr'||a.kind==='ref'?same(a.of,b.of):a.kind==='str'?true:a.k===b.k&&a.name===b.name);
 const inherits=(d,b)=>{while(d){if(d===b)return true;d=d.base;}return false;};
 // May a value of type a go into a variable of type b without being asked? 'ok', a warning, or 'no'
 function implicit(n,to){
  const a=n.t;if(same(a,to)&&!(a.kind==='enum'&&a.name!==to.name))return 'ok';
  if(n.lit){if(a.kind==='real')return X.isReal(to)?'ok':'no';if(X.isInt(to)&&!(to.kind==='enum'&&to.strict)||X.isBits(to))return X.fits(n.c,to)?'ok':'no';if(X.isReal(to))return 'ok';if(X.isBool(to))return n.c===0||n.c===1?'ok':'no';if((to.kind==='ptr')&&n.c===0)return 'ok';return 'no';}
  const A=X.base(a);if(to.kind==='enum')return to.strict||a.kind==='enum'||!X.isInt(A)&&!X.isBits(A)?'no':implicit({t:A},X.base(to));
  if((X.isInt(A)||X.isBits(A))&&(X.isInt(to)||X.isBits(to))){if(A.bits>to.bits)return 'no';if(A.signed&&!to.signed)return 'signed';if(!A.signed&&to.signed&&A.bits===to.bits)return 'unsigned';return 'ok';}
  if((X.isInt(A)||X.isBits(A))&&X.isReal(to))return A.bits>=32&&to.bits===32?'loss':'ok';if(X.isReal(A)&&X.isReal(to))return A.bits>to.bits?'loss':'ok';
  if(A.kind==='time'&&to.kind==='time')return A.bits>to.bits?'no':'ok';if(A.kind==='fb'&&to.kind==='fb'&&inherits(A.def,to.def))return 'ok';if(A.kind==='ptr'&&to.kind==='ptr')return 'ok';return 'no';
 }
 // Explicit conversions: X_TO_Y
 function converter(a,b){
  const A=X.base(a),W=v=>X.wrap(v,b),f=(...k)=>k.includes(A.kind);
  if(b.kind==='bool')return f('str')?v=>/^\s*(TRUE|1)\s*$/i.test(v):v=>!!v;
  if(b.kind==='str')return f('bool')?v=>v?'TRUE':'FALSE':f('str')?W:a.kind==='enum'?v=>W(a.values.find(e=>e.v===v)?.name??String(v)):f('real')?v=>X.realText(v,A.bits):f('time','date')?v=>W(X.show(v,A)):v=>W(String(v));
  if(f('str'))return b.kind==='real'?v=>W(parseFloat(v)||0):b.kind==='time'||b.kind==='date'?v=>X.parse(v,b).v??0:v=>{const m=/^\s*(?:(2|8|16)#)?([-+]?[0-9A-F]+)/i.exec(v);return m?W(parseInt(m[2],+(m[1]||10))||0):0;};
  if(b.kind==='date'&&f('date')){const s=A.k,d=b.k;return s==='DT'?(d==='DATE'?v=>v-v%86400:d==='TOD'?v=>(v%86400)*1000:v=>v):v=>v;}
  if(A.kind==='time'&&A.bits===64&&!(b.kind==='time'&&b.bits===64))return b.kind==='time'?v=>W(Math.trunc(v/1e6)):W;if(b.kind==='time'&&b.bits===64&&A.kind==='time')return v=>v*1e6;
  if(f('real'))return b.kind==='real'?W:v=>W(X.nearest(v));if(f('bool'))return v=>v?1:0;return W;
 }
 const bits=(op,a,b,t)=>{if(t.bits<=32){const v=op==='AND'?a&b:op==='OR'?a|b:a^b;return t.signed?X.wrap(v,t):v>>>0;}const A=BigInt.asUintN(64,BigInt(a)),B=BigInt.asUintN(64,BigInt(b)),v=op==='AND'?A&B:op==='OR'?A|B:A^B;return Number(t.signed?BigInt.asIntN(64,v):v);};
 // ---- One application ----
 function build(prj){
  const msgs=[],app={prj,msgs,G:{},P:{},defs:new Map(),types:new Map(),gvls:[],consts:new Map(),rt:null},LF={},LN={},rt=app.rt={ms:0,us:0,count:0,limit:4e6,depth:0,dbg:null,flow:null,stack:[],I:new Uint8Array(512),Q:new Uint8Array(512),M:new Uint8Array(1024)},seen=new Set();
  const say=(lvl,code,text,ctx,e)=>{const m={lvl,code,text,obj:ctx.obj,name:ctx.name,part:ctx.part,row:e?.row||1,col:e?.col||1,len:Math.max(1,(e?.b||0)-(e?.a||0)||e?.len||1),el:ctx.el??null},k=[lvl,text,m.obj,m.part,m.row,m.col,m.el].join('|');if(!seen.has(k)){seen.add(k);msgs.push(m);}return null;};
  const err=(code,text,ctx,e)=>say('error',code,text,ctx,e),warn=(code,text,ctx,e)=>say('warning',code,text,ctx,e),name=e=>e.k==='id'?e.n:e.k==='mem'?name(e.x)+'.'+e.n:e.k==='idx'?name(e.x)+'[]':e.k==='bit'?name(e.x)+'.'+e.n:e.k==='deref'?name(e.x)+'^':e.k==='addr'?e.text:e.k==='call'?name(e.f)+'()':e.k==='num'||e.k==='bool'?String(e.v).toUpperCase():'expression';
  // Library blocks belong to one application: copies, so that two builds never share anything.
  for(const d of Object.values(L.FB))LF[d.key]={...d,vars:d.vars.map(v=>({...v})),type:null,ready:false};for(const d of Object.values(L.FN))LN[d.key]={...d,vars:d.vars.map(v=>({...v}))};
  // ---- Declarations ----
  for(const o of prj.pous){const ctx={obj:o.id,name:o.name,part:'decl'};if(o.kind==='action')continue;const d=P.decl(o.decl);for(const e of d.errs)say('error',e.code,e.text,ctx,e);
   const D={o,id:o.id,name:o.name,key:up(o.name),kind:o.kind,decl:d,ctx,vars:[],byKey:new Map(),methods:new Map(),actions:new Map(),parent:o.parent||null};
   if(['program','fb','function','method'].includes(o.kind)&&d.name&&up(d.name)!==D.key)err('',"The name '"+d.name+"' in the declaration is not the name of the object '"+o.name+"'",ctx,d.at);
   if(['program','fb','function','method'].includes(o.kind)&&d.kind!==o.kind&&d.kind)err('C0009',{program:'PROGRAM',fb:'FUNCTION_BLOCK',function:'FUNCTION',method:'METHOD'}[o.kind]+' expected',ctx,{row:1,col:1,len:1});
   app.defs.set(o.id,D);if(o.kind==='dut'){app.types.set(up(d.name||o.name),D);}else if(o.kind==='gvl')app.gvls.push(D);}
  const byName=new Map();for(const D of app.defs.values())if(D.kind!=='method'&&D.kind!=='dut'){if(byName.has(D.key))err('C0142',"The name '"+D.name+"' is used by two objects",D.ctx);byName.set(D.key,D);}
  for(const o of prj.pous)if(o.parent&&app.defs.has(o.parent)){const up_=app.defs.get(o.parent);if(o.kind==='method')up_.methods.set(up(o.name),app.defs.get(o.id));if(o.kind==='action')up_.actions.set(up(o.name),{o,id:o.id,name:o.name,key:up(o.name),kind:'action',owner:up_});}
  // ---- Types ----
  const sc=(D,part='decl')=>({D,obj:D.id,name:D.name,part,scope:D});
  function typeByName(n,ctx,e){
   const u=up(n),q=u.split('.');if(X.elem(u))return X.elem(u);if(u==='STRING')return X.str();if(u==='WSTRING')return X.str(80,true);let k=q.at(-1);
   if(q.length>1&&q[0]!=='APPLICATION'&&!L.LIBS[Object.keys(L.LIBS).find(l=>up(l)===q[0])])return err('C0077',"Unknown type: '"+n+"'",ctx,e);
   const D=q.length===1||q[0]==='APPLICATION'?app.types.get(k):null;if(D)return dut(D);const F=q.length===1||q[0]==='APPLICATION'?byName.get(k):null;if(F&&F.kind==='fb')return fbType(F);if(F&&F.kind==='program')return err('C0077',"'"+n+"' is a program, not a type",ctx,e);
   const lib=LF[k];if(lib&&usable(lib))return fbType(lib);if(L.TYPES[k])return L.TYPES[k];return err('C0077',"Unknown type: '"+n+"'",ctx,e);
  }
  const usable=d=>!prj.libs||prj.libs.includes(d.lib);
  function dut(D){
   if(D.type)return D.type;const d=D.decl,c=sc(D);if(D.busy){err('',"The type '"+D.name+"' contains itself",c,d.at);return null;}D.busy=true;let t=null;
   if(d.form==='struct'){t=D.type={k:'STRUCT',kind:'struct',name:D.name,fields:[],id:D.id};if(d.ext){const b=typeOf(d.ext,c);if(b?.kind==='struct')t.fields.push(...b.fields);}D.type=null;for(const f of d.fields){const ft=typeOf(f.type,c);if(ft)t.fields.push({name:f.name,key:f.key,type:ft,note:f.note,initE:f.init,ctx:c});}D.type=t;t.byKey=new Map(t.fields.map(f=>[f.key,f]));for(const f of t.fields)if(f.initE&&!f.init)f.init=starter(f.initE,f.type,f.ctx);}
   else if(d.form==='enum'){const b=d.base?typeOf(d.base,c):T.INT;t=D.type={k:'ENUM',kind:'enum',name:D.name,base:b||T.INT,values:[],id:D.id,strict:d.attrs.includes('strict'),qualified:d.attrs.includes('qualified_only')};let v=-1;for(const e of d.values){if(e.e){const n=ex(e.e,{...c,enumOf:t});if(n&&n.c===undefined)err('','A constant is expected',c,e.e);v=n?.c??v+1;}else v++;t.values.push({name:e.n,key:up(e.n),v,note:e.note||''});}t.start=d.def?ex(d.def,{...c,enumOf:t})?.c:undefined;}
   else if(d.form==='alias'){t=typeOf(d.type,c);if(t&&d.def){t={...t,init:starter(d.def,t,c)};}D.type=t;}
   else if(d.form==='union')err('','UNION is not part of this simulator',c,d.at);
   D.busy=false;return D.type=t;
  }
  const whole=(e,ctx)=>{const n=ex(e,ctx);if(!n)return null;if(n.c===undefined||!Number.isInteger(n.c)&&typeof n.c!=='number')return err('','A constant is expected',ctx,e);return n.c;};
  function typeOf(y,ctx){
   if(!y)return null;if(y.k==='name'){const t=typeByName(y.n,ctx,y);if(y.fbInit)warn('','Start values for FB_Init are not part of this simulator',ctx,y);return t;}
   if(y.k==='string'){const n=whole(y.n,ctx);return n===null?null:X.str(n,y.wide);}
   if(y.k==='range'){const t=typeByName(y.n,ctx,y),lo=whole(y.lo,ctx),hi=whole(y.hi,ctx);return t&&lo!==null&&hi!==null?{...t,lo,hi}:null;}
   if(y.k==='array'){const dims=[];for(const d of y.dims){if(!d)return err('','ARRAY [*] is not part of this simulator',ctx,y);const a=whole(d[0],ctx),b=whole(d[1],ctx);if(a===null||b===null)return null;if(b<a)return err('','The upper limit of the array is below the lower limit',ctx,y);if(b-a>20000)return err('','The array is too large for this simulator',ctx,y);dims.push([a,b]);}const of=typeOf(y.of,ctx);return of&&X.arr(dims,of);}
   const of=typeOf(y.of,ctx);return of&&X.ptr(of,y.k==='reference');
  }
  // Start value of a variable: a function that makes a fresh value.
  function starter(e,t,ctx){
   if(e.k==='arr'){if(t.kind!=='array'){err('C0032',"Cannot convert type 'ARRAY' to type '"+t.name+"'",ctx,e);return null;}const list=[];for(const p of e.list){const g=starter(p.e,t.of,ctx);if(!g)return null;for(let i=0;i<p.n&&list.length<20001;i++)list.push(g);}const n=t.dims.reduce((a,d)=>a*(d[1]-d[0]+1),1);if(list.length>n){err('','Too many start values for '+t.name,ctx,e);return null;}
    return f=>{const o=fresh(t);let i=0;const put=(a,k)=>{for(let j=0;j<a.length;j++)if(k+1<t.dims.length)put(a[j],k+1);else if(i<list.length)a[j]=list[i++](f);};put(o,0);return o;};}
   if(e.k==='rec'){const by=t.kind==='struct'?t.byKey||new Map(t.fields.map(q=>[q.key,q])):t.kind==='fb'?members(t.def):null;if(!by){err('C0032',"A structure cannot be assigned to type '"+t.name+"'",ctx,e);return null;}const set=[];for(const q of e.f){const m=by.get(up(q.n));if(!m){err('C0004',"'"+q.n+"' is no component of '"+t.name+"'",ctx,q);continue;}const g=starter(q.e,m.type,ctx);if(g)set.push([m.key,g]);}return f=>{const o=fresh(t);for(const [k,g]of set)o[k]=g(f);return o;};}
   const n=ex(e,ctx);if(!n)return null;if(t.kind==='ref')return n.ref?f=>n.ref(f):null;return coerce(n,t,ctx,e);
  }
  const members=D=>{prepare(D);return D.byKey;};
  // The value a variable starts with
  function fresh(t){
   if(t.init)return t.init({});
   if(t.kind==='fb'){const o={};Object.defineProperty(o,'$d',{value:t.def});start(o,t.def);return o;}
   if(t.kind==='struct'){const o={};for(const f of t.fields)o[f.key]=f.init?f.init(o):fresh(f.type);return o;}
   if(t.kind==='array'){const make=k=>{const [a,b]=t.dims[k];return Array.from({length:b-a+1},()=>k+1<t.dims.length?make(k+1):fresh(t.of));};return make(0);}
   if(t.kind==='enum')return t.start??t.values[0]?.v??0;return X.zero(t);
  }
  const start=(o,D,keep)=>{prepare(D);for(const v of D.vars){if(v.addr||v.c!==undefined&&!v.agg)continue;if(keep?.(v)&&o[v.key]!==undefined)continue;o[v.key]=v.init?v.init(o):v.kind==='inout'?null:fresh(v.type);}o.$t={};o.$e={};if(D.sfc)o.$s=null;};
  // Types and start values of the variables of one object
  function prepare(D){
   if(D.ready)return;D.ready=true;if(D.native){D.byKey=new Map();for(const v of D.vars){D.byKey.set(v.key,v);if(v.def&&!v.init){const p=X.parse(v.def,v.type);v.init=()=>p.v??0;}}D.exec=(f)=>D.run(f,rt);return;}
   const c=sc(D),d=D.decl;D.base=null;
   if(d.ext&&D.kind==='fb'){const b=typeOf(d.ext,c);if(b?.kind==='fb'){if(inherits(b.def,D))err('',"'"+D.name+"' cannot extend itself",c,d.ext);else{D.base=b.def;prepare(b.def);for(const v of b.def.vars){D.vars.push(v);D.byKey.set(v.key,v);}for(const [k,m]of b.def.methods||[])if(!D.methods.has(k))D.methods.set(k,m);for(const [k,m]of b.def.actions||[])if(!D.actions.has(k))D.actions.set(k,m);}}}
   if(D.kind==='function'||D.kind==='method'){if(d.ret){D.ret=typeOf(d.ret,c);if(D.ret){const v={name:D.name,key:D.key,kind:'ret',type:D.ret,row:1,note:''};D.vars.push(v);D.byKey.set(v.key,v);}}}
   const fresh_=[];for(const q of d.vars){if(q.kind==='external')continue;if(D.byKey.has(q.key)&&D.base){err('C0142',"The name '"+q.name+"' is already used in '"+D.base.name+"'",c,q);continue;}const v={name:q.name,key:q.key,kind:D.kind==='gvl'?'global':q.kind,constant:q.constant,retain:q.retain,persistent:q.persistent,note:q.note,row:q.row,col:q.col,initE:q.init,typeE:q.type,decl:q,D};
    D.byKey.set(v.key,v);D.vars.push(v);fresh_.push(v);}
   for(const v of fresh_){v.type=typeOf(v.typeE,c);if(!v.type){v.type=T.INT;v.broken=true;}
    if(v.kind==='inout'&&v.initE)err('','A VAR_IN_OUT cannot have a start value',c,v.decl);if(D.kind==='function'&&v.type.kind==='fb'&&v.kind==='local')warn('C0373',"'"+v.name+"': an instance of a function block inside a function loses its values after every call",c,v.decl);
    if(v.decl.addr){const a=v.decl.addr;if(a.at==='*'){err('','Addresses with * are not part of this simulator',c,a);}else v.addr=place(a,v.type,c);}}
   for(const v of fresh_){if(v.constant){constant(v,c);continue;}if(v.initE&&!v.broken&&v.kind!=='inout')v.init=starter(v.initE,v.type,c);if(v.addr&&v.init){v.addrInit=v.init;}}
   D.temps=D.vars.filter(v=>v.kind==='temp');
  }
  function constant(v,c){if(v.c!==undefined||v.cBad)return;if(v.busy){v.cBad=true;err('','The constant '+v.name+' depends on itself',c,v.decl);return;}v.busy=true;if(!v.initE){warn('',"Constant '"+v.name+"' has no start value",c,v.decl);v.c=X.isElem(v.type)?X.zero(v.type):undefined;}else if(X.isElem(v.type)){const n=ex(v.initE,c);if(!n)v.cBad=true;else{const g=coerce(n,v.type,c,v.initE);if(n.c===undefined){if(g)v.init=g;}else if(g)v.c=g({});else v.cBad=true;}}else{v.agg=true;v.init=starter(v.initE,v.type,c);}v.busy=false;}
  // ---- Process image: %I, %Q and %M ----
  function place(a,t,ctx){
   const mem=a.area,w={X:0,B:1,W:2,D:4,L:8}[a.size],q=a.at.split('.').map(Number);let byte,bit=0;if(a.size==='X'){if(q.length!==2||q[1]>7)return err('','A bit address has a byte and a bit from 0 to 7, like %'+mem+'X0.3',ctx,a);[byte,bit]=q;}else byte=q[0]*w;
   const need=t?.kind==='bool'?0:X.isElem(t)&&t.bits?t.bits/8:-1;if(need<0)return err('','Only elementary types can have an address in this simulator',ctx,a);if(t.kind==='bool'?a.size!=='X':a.size==='X'||need>w)return err('C0032',"The address "+a.text+" does not fit type '"+t.name+"'",ctx,a);if(byte+Math.max(1,w)>rt[mem].length)return err('','The address '+a.text+' is outside of the memory of this simulator',ctx,a);
   const B=X.base(t);let get,set;if(t.kind==='bool'){const m=1<<bit;get=()=>(rt[mem][byte]&m)!==0;set=v=>{if(v)rt[mem][byte]|=m;else rt[mem][byte]&=~m;};}
   else if(B.kind==='real'){const V=()=>new DataView(rt[mem].buffer);get=B.bits===32?()=>V().getFloat32(byte,true):()=>V().getFloat64(byte,true);set=B.bits===32?v=>V().setFloat32(byte,v,true):v=>V().setFloat64(byte,v,true);}
   else{const n=need;get=()=>{let v=0;for(let i=n-1;i>=0;i--)v=v*256+rt[mem][byte+i];return B.signed?X.wrap(v,B):v;};set=v=>{if(v<0)v+=2**B.bits;for(let i=0;i<n;i++){rt[mem][byte+i]=v%256;v=Math.floor(v/256);}};}
   return {isRef:true,o:mem,k:byte+'.'+bit+'.'+a.size,t,get,set,mem,text:a.text};
  }
  // ---- Names ----
  const viaSelf=f=>f,viaOwner=f=>f.$self;
  function varNode(v,base,ctx,outside){
   const k=v.key,own=base===viaSelf;if(v.c!==undefined&&!v.agg){const c=v.c;return {t:v.type,c,get:()=>c,constant:true,v,exact:true};}if(v.cBad)return null;if(v.constant&&v.D&&v.initE&&!v.init&&!v.addr){constant(v,sc(v.D));if(v.c!==undefined)return varNode(v,base,ctx,outside);}
   let n;const t=v.type;
   if(v.addr){const p=v.addr;n={t,get:()=>p.get(),set:(f,x)=>p.set(x),ref:()=>p};}
   else if(v.kind==='inout'||t.kind==='ref'){const at=t.kind==='ref'?t.of:t,need=r=>{if(!r)throw new Halt('AccessViolation');return r;};n={t:at,get:f=>need(base(f)[k]).get(),set:(f,x)=>need(base(f)[k]).set(x),ref:f=>need(base(f)[k]),slot:t.kind==='ref'?(f,r)=>{base(f)[k]=r;}:null,valid:f=>!!base(f)[k]};}
   else n=own?{t,get:f=>f[k],set:(f,x)=>{f[k]=x;},ref:f=>makeRef(f,k,t)}:{t,get:f=>base(f)[k],set:(f,x)=>{base(f)[k]=x;},ref:f=>makeRef(base(f),k,t)};
   n.v=v;n.exact=true;if(v.constant||v.agg&&v.constant)n.ro='is a constant';else if(outside&&!['input','global'].includes(v.kind))n.ro='can only be read from outside';return n;
  }
  const progNode=D=>{const o=app.P[D.key];return {t:fbType(D),get:()=>o,prog:D,exact:true};};
  function enumValue(u){let hit=null;for(const D of app.types.values()){const t=D.decl.form==='enum'?dut(D):null;if(t&&!t.qualified){const e=t.values.find(e=>e.key===u);if(e){hit={t,c:e.v,get:()=>e.v,exact:true,constant:true};break;}}}if(!hit)for(const t of Object.values(L.TYPES))if(t.kind==='enum'){const e=t.values.find(e=>e.name===u);if(e)hit={t,c:e.v,get:()=>e.v,exact:true,constant:true};}return hit;}
  function lookup(n,ctx,e){
   const u=up(n),D=ctx.scope;if(ctx.enumOf){const q=ctx.enumOf.values.find(x=>x.key===u);if(q)return {t:X.base(ctx.enumOf),c:q.v,get:()=>q.v,exact:true};}
   if(D){const m=D.kind==='action'?D.owner:D;prepare(m);const v=m.byKey.get(u);if(v)return D.kind==='gvl'?varNode(v,()=>app.G[D.key],ctx):v.broken?null:varNode(v,viaSelf,ctx);const own=D.kind==='method'&&app.defs.get(D.parent);if(own){prepare(own);const w=own.byKey.get(u);if(w)return varNode(w,viaOwner,ctx);}}
   for(const g of app.gvls){if(g.decl.attrs.includes('qualified_only'))continue;prepare(g);const v=g.byKey.get(u);if(v)return globalNode(g,v,ctx);}
   for(const s of ctx.extra||[])if(s.key===u)return s.node;
   const en=enumValue(u);if(en)return en;const G=app.gvls.find(g=>g.key===u);if(G)return {gvl:G};const q=byName.get(u);if(q?.kind==='program')return progNode(q);if(q)return {def:q};const t=app.types.get(u);if(t)return {type:dut(t)};
   if(u==='APPLICATION')return {app:true};const lb=Object.keys(L.LIBS).find(l=>up(l)===u);if(lb)return {lib:lb};if(LF[u]&&usable(LF[u]))return {def:LF[u]};if(LN[u]&&usable(LN[u]))return {def:LN[u]};if(L.TYPES[u])return {type:L.TYPES[u]};return undefined;
  }
  const globalNode=(g,v,ctx)=>{if(v.broken)return null;const o=app.G[g.key];return varNode(v,()=>o,ctx);};
  // ---- Expressions ----
  const mark=(ctx,e,n)=>{if(ctx.marks&&n&&n.t&&X.isElem(n.t)&&n.get&&n.c===undefined)ctx.marks.push({a:e.a,b:e.b,row:e.row,col:e.col,n,text:name(e)});return n;};
  // Results: null = an error was reported. A node has t, get and, if it can be written, set and ref.
  function ex(e,ctx){
   if(!e)return null;switch(e.k){
    case 'num':return e.real?{t:Math.abs(e.v)>3.4e38?T.LREAL:T.REAL,c:e.v,lit:true,get:()=>e.v}:{t:litType(e.v),c:e.v,lit:true,get:()=>e.v,exact:true};
    case 'lit':return {t:e.type,c:e.v,get:()=>e.v,exact:true};case 'bool':return {t:T.BOOL,c:e.v,get:()=>e.v,exact:true};case 'str':return {t:X.str(Math.max(1,e.v.length),e.wide),c:e.v,strLit:true,get:()=>e.v,exact:true};
    case 'addr':{const t={X:T.BOOL,B:T.BYTE,W:T.WORD,D:T.DWORD,L:T.LWORD}[e.size],p=place(e,t,ctx);return p&&mark(ctx,e,{t,get:()=>p.get(),set:(f,x)=>p.set(x),ref:()=>p,exact:true,ro:e.area==='I'?'is an input':undefined});}
    case 'id':{const u=up(e.n);if(u==='THIS'){const own=ctx.scope?.kind==='method'?app.defs.get(ctx.scope.parent):ctx.scope;if(own?.kind!=='fb')return err('','THIS is only possible in a function block',ctx,e);return {t:X.ptr(fbType(own)),self:true,get:f=>({get:()=>f.$self||f}),deref:f=>f.$self||f};}
     if(u==='SUPER'){const own=ctx.scope?.kind==='method'?app.defs.get(ctx.scope.parent):ctx.scope;if(!own?.base)return err('','SUPER needs a function block with EXTENDS',ctx,e);return {t:X.ptr(fbType(own.base)),sup:own.base,deref:f=>f.$self||f,get:()=>null};}
     const n=lookup(e.n,ctx,e);if(n===undefined)return err('C0046',"Identifier '"+e.n+"' not defined",ctx,e);if(n===null)return null;if(!n.t)return ctx.part_?n:err(n.def?'C0080':'C0035',n.def?(n.def.kind==='fb'?"Function block '"+e.n+"' must be instantiated to be accessed":"'"+e.n+"' is a function: it needs ( )"):"'"+e.n+"' is not a variable",ctx,e);return mark(ctx,e,n);}
    case 'mem':return mark(ctx,e,member(e,ctx));case 'idx':return mark(ctx,e,index(e,ctx));
    case 'bit':{const x=ex(e.x,ctx);if(!x)return null;const t=X.base(x.t);if(!X.isInt(t)&&!X.isBits(t))return err('C0004',"'"+e.n+"' is no component of '"+name(e.x)+"'",ctx,e);if(e.n>=t.bits)return err('','Bit '+e.n+" does not exist in '"+t.name+"'",ctx,e);const p=2**e.n,read=v=>Math.floor((v<0?v+2**t.bits:v)/p)%2===1,write=(v,b)=>{const q=v<0?v+2**t.bits:v,on=Math.floor(q/p)%2===1;return on===b?v:X.wrap(b?q+p:q-p,t);};
     return mark(ctx,e,{t:T.BOOL,get:f=>read(x.get(f)),exact:true,ro:x.ro,...(x.set?{set:(f,b)=>x.set(f,write(x.get(f),b)),ref:f=>{const r=x.ref(f);return {isRef:true,o:r.o,k:r.k+'.'+e.n,t:T.BOOL,get:()=>read(r.get()),set:b=>r.set(write(r.get(),b))};}}:{})});}
    case 'deref':{const x=ex(e.x,ctx);if(!x)return null;if(x.t.kind!=='ptr')return err('',"'^' needs a pointer, not '"+x.t.name+"'",ctx,e);if(x.deref)return {t:x.t.of,get:x.deref,sup:x.sup,exact:true};const need=f=>{const r=x.get(f);if(!r)throw new Halt('AccessViolation');return r;};return mark(ctx,e,{t:x.t.of,get:f=>need(f).get(),set:(f,v)=>need(f).set(v),ref:need,exact:true});}
    case 'un':{const x=ex(e.x,ctx);if(!x)return null;const t=X.base(x.t);if(e.op==='NOT')return not(x,ctx,e);if(e.op==='+')return x;if(!X.isNum(t)&&!X.isBits(t)&&t.kind!=='time')return err('',"Operator '-' is not possible with type '"+x.t.name+"'",ctx,e);if(x.c!==undefined){const c=-x.c;return x.lit?{...(X.isReal(t)?x:{}),t:X.isReal(t)?x.t:litType(c),c,lit:true,get:()=>c,exact:true}:{t:x.t,c,get:()=>c};}const g=x.get;return {t:X.isBits(t)||!t.signed?{8:T.SINT,16:T.INT,32:T.DINT,64:T.LINT}[t.bits]:x.t,get:f=>-g(f)};}
    case 'bin':{const a=ex(e.l,ctx),b=ex(e.r,ctx);return a&&b&&binary(e.op,a,b,ctx,e);}
    case 'call':return call(e,ctx,false);
    default:return err('C0007','Expression expected',ctx,e);}
  }
  function not(x,ctx,e){const t=X.base(x.t),g=x.get;if(x.lit&&t===LIT.BIT||t.kind==='bool')return fold({t:T.BOOL,get:f=>!g(f),exact:true},[x]);if(X.isBits(t)||X.isInt(t)){const all=2**t.bits-1;return fold({t:x.lit?t:x.t,get:f=>{const v=g(f);return X.wrap(all-(v<0?v+all+1:v),t);},exact:true},[x]);}return err('C0032',"Cannot convert type '"+x.t.name+"' to type 'BOOL'",ctx,e);}
  // An expression of constants is worked out now.
  const fold=(n,from)=>{if(from.every(x=>x.c!==undefined)){let c;try{c=n.get({});}catch(_){return n;}return {...n,c,lit:n.keepLit&&from.every(x=>x.lit),get:()=>c};}return n;};
  function member(e,ctx){
   const x=e.x.k==='id'?idAny(e.x,ctx):e.x.k==='mem'?memAny(e.x,ctx):ex(e.x,ctx);if(!x)return null;const n=pick(x,e,ctx);if(n===undefined)return noPart(x,e,ctx,{...e,a:e.na??e.a});if(n&&!n.t)return err('C0035',"'"+name(e)+"' is not a variable",ctx,e);return n;
  }
  const idAny=(e,ctx)=>{const u=up(e.n);if(u==='THIS'||u==='SUPER')return ex(e,ctx);const n=lookup(e.n,ctx,e);return n===undefined?err('C0046',"Identifier '"+e.n+"' not defined",ctx,e):n;};
  const memAny=(e,ctx)=>{const x=e.x.k==='id'?idAny(e.x,ctx):e.x.k==='mem'?memAny(e.x,ctx):ex(e.x,ctx);if(!x)return null;const n=pick(x,e,ctx);return n===undefined?noPart(x,e,ctx,e):n;};
  const noPart=(x,e,ctx,at)=>x.t&&X.isElem(x.t)?err('C0062',"'"+name(e.x)+"' is no structured variable",ctx,e):err('C0004',"'"+e.n+"' is no component of '"+name(e.x)+"'",ctx,at);
  function pick(x,e,ctx){
   const u=up(e.n);if(x.app){const n=lookup(e.n,{...ctx,scope:null,extra:null},e);return n;}
   if(x.gvl){prepare(x.gvl);const v=x.gvl.byKey.get(u);return v?globalNode(x.gvl,v,ctx):undefined;}
   if(x.lib){const d=LF[u]||LN[u];if(d&&d.lib===x.lib)return {def:d};const t=L.TYPES[u];return t?{type:t}:undefined;}
   if(x.type){const v=x.type.kind==='enum'&&x.type.values.find(q=>(q.key||q.name)===u);return v?{t:x.type,c:v.v,get:()=>v.v,exact:true,constant:true}:undefined;}if(x.def)return undefined;
   const t=x.t;if(t.kind==='struct'){const f=t.byKey?t.byKey.get(u):t.fields.find(q=>q.key===u);if(!f)return undefined;const k=f.key,g=x.get;return {t:f.type.kind==='ref'?f.type.of:f.type,get:f_=>g(f_)[k],set:(f_,v)=>{g(f_)[k]=v;},ref:f_=>makeRef(g(f_),k,f.type),exact:true,ro:x.ro,v:f};}
   if(t.kind==='fb'){const D=t.def;prepare(D);const m=D.methods?.get(u);if(m)return {method:m,of:x};const a=D.actions?.get(u);if(a)return {action:a,of:x};const v=D.byKey.get(u);if(!v&&D.steps?.has(u)){const id=D.steps.get(u),g=x.get,off={X:false,T:0};return {t:QxGraph.STEP,exact:true,ro:'belongs to the chart',get:f=>g(f).$s?.step[id]||off};}if(!v)return undefined;if(v.kind==='inout'&&!ctx.watch)return err('',"'"+e.n+"' is a VAR_IN_OUT of '"+D.name+"': it has a value only during the call",ctx,e);if(v.kind==='temp')return undefined;return varNode(v,x.get,ctx,!ctx.watch&&!(x.self));}
   return undefined;
  }
  function index(e,ctx){
   const x=ex(e.x,ctx),ix=e.ix.map(i=>ex(i,ctx));if(!x||ix.some(i=>!i))return null;const t=x.t;
   if(t.kind==='str'){const i=ix[0];return {t:T.BYTE,get:f=>x.get(f).charCodeAt(i.get(f))||0,exact:true};}
   if(t.kind!=='array')return err('C0047',"Cannot apply indexing with [] to an expression of type '"+t.name+"'",ctx,e);if(ix.length!==t.dims.length)return err('','The array has '+t.dims.length+' dimension'+(t.dims.length>1?'s':'')+', not '+ix.length,ctx,e);
   for(const [i,n]of ix.entries()){const q=X.base(n.t);if(!X.isInt(q)&&!X.isBits(q))return err('C0032',"Cannot convert type '"+n.t.name+"' to type 'DINT'",ctx,e.ix[i]);if(n.c!==undefined&&(n.c<t.dims[i][0]||n.c>t.dims[i][1]))return err('','Array index '+n.c+' is outside of '+t.dims[i].join('..'),ctx,e.ix[i]);}
   const g=x.get,chk=byName.get('CHECKBOUNDS'),guard=chk&&chk!==ctx.scope?(v,d)=>runFn(chk,[v,d[0],d[1]]):null,at=(f,i)=>{let v=ix[i].get(f);const d=t.dims[i];if(guard)v=guard(v,d);if(v<d[0]||v>d[1])throw new Halt('AccessViolation');return v-d[0];},last=ix.length-1,row=f=>{let a=g(f);for(let i=0;i<last;i++)a=a[at(f,i)];return a;};
   return {t:t.of,get:f=>row(f)[at(f,last)],set:(f,v)=>{row(f)[at(f,last)]=v;},ref:f=>makeRef(row(f),at(f,last),t.of),exact:true,ro:x.ro};
  }
  const opName={'+':'+','-':'-','*':'*','/':'/'},CMP=['=','<>','<','>','<=','>='];
  const cannot=(op,a,b,ctx,e)=>/^(<|>|=|<>|<=|>=)$/.test(op)?err('C0066',"Cannot compare type '"+a.t.name+"' with type '"+b.t.name+"'",ctx,e):err('',"Operator '"+op+"' is not possible with types '"+a.t.name+"' and '"+b.t.name+"'",ctx,e);
  const signWarn=(a,b,to,ctx,e)=>{const s=X.base(a.t).signed?a:b;warn('C0195',"Implicit conversion from signed Type '"+s.t.name+"' to unsigned Type '"+to.name+"' : possible change of sign",ctx,e);};
  // The type two numbers are worked out in
  function common(a,b,ctx,e){
   const A=X.base(a.t),B=X.base(b.t);if(X.isReal(A)||X.isReal(B)){return A.k==='LREAL'&&!a.lit||B.k==='LREAL'&&!b.lit||A.k==='LREAL'&&a.lit&&b.lit?T.LREAL:T.REAL;}
   if(a.lit&&b.lit)return A.bits>=B.bits?A:B;if(a.lit)return X.fits(a.c,B)?B:wider(A,B);if(b.lit)return X.fits(b.c,A)?A:wider(A,B);
   const w=A.bits===B.bits?(A.signed===B.signed?A:A.signed?B:A):A.bits>B.bits?A:B;if(A.signed!==B.signed&&!w.signed)signWarn(a,b,w,ctx,e);return w;
  }
  const wider=(A,B)=>{const s=A.signed||B.signed,n=Math.max(A.bits,B.bits);return {8:s?T.SINT:T.USINT,16:s?T.INT:T.UINT,32:s?T.DINT:T.UDINT,64:s?T.LINT:T.ULINT}[n];};
  const numeric=n=>{const t=X.base(n.t);return X.isNum(t)||X.isBits(t);};
  function binary(op,a,b,ctx,e){
   const A=X.base(a.t),B=X.base(b.t),g=a.get,h=b.get,mk=(t,get,o)=>fold({t,get,...o},[a,b]);
   if(op==='AND'||op==='OR'||op==='XOR'||op==='AND_THEN'||op==='OR_ELSE'){
    const bool=n=>X.base(n.t).kind==='bool'||n.lit&&n.t===LIT.BIT;if((A.kind==='bool'||B.kind==='bool')&&bool(a)&&bool(b)){if(op==='AND_THEN')return mk(T.BOOL,f=>!!g(f)&&!!h(f),{exact:true});if(op==='OR_ELSE')return mk(T.BOOL,f=>!!g(f)||!!h(f),{exact:true});return mk(T.BOOL,op==='AND'?f=>{const p=!!g(f),q=!!h(f);return p&&q;}:op==='OR'?f=>{const p=!!g(f),q=!!h(f);return p||q;}:f=>!!g(f)!==!!h(f),{exact:true});}
    if(A.kind==='bool'||B.kind==='bool'){const o=A.kind==='bool'?b:a;return numeric(o)?err('C0032',"Cannot convert type '"+o.t.name+"' to type 'BOOL'",ctx,e):cannot(op,a,b,ctx,e);}
    if(!numeric(a)||!numeric(b)||X.isReal(A)||X.isReal(B)||/_/.test(op))return cannot(op,a,b,ctx,e);const t=a.lit&&b.lit?wider(A,B):common(a,b,ctx,e);return mk(t,f=>bits(op,g(f),h(f),t),{exact:true,keepLit:true});}
   if(CMP.includes(op)){let ok=false,x=g,y=h;const bothNum=numeric(a)&&numeric(b);
    if(A.kind==='ptr'||B.kind==='ptr'){if(op!=='='&&op!=='<>')return cannot(op,a,b,ctx,e);const eq=op==='=';if(!(A.kind==='ptr'&&B.kind==='ptr'||a.lit&&a.c===0||b.lit&&b.c===0))return cannot(op,a,b,ctx,e);return {t:T.BOOL,exact:true,get:f=>{const p=A.kind==='ptr'?g(f):null,q=B.kind==='ptr'?h(f):null;return (sameRef(p,q)||!p&&!q)===eq;}};}
    if(a.t.kind==='enum'&&b.t.kind==='enum'&&a.t.name!==b.t.name)return cannot(op,a,b,ctx,e);
    if(bothNum){if(!X.isReal(A)&&!X.isReal(B)&&!a.lit&&!b.lit&&a.t.kind!=='enum'&&b.t.kind!=='enum'){const t=common(a,b,ctx,e);if(!t.signed&&(A.signed||B.signed)){x=f=>X.wrap(g(f),t);y=f=>X.wrap(h(f),t);}}if(A.k==='REAL'&&b.lit){const c=Math.fround(b.c);y=()=>c;}if(B.k==='REAL'&&a.lit){const c=Math.fround(a.c);x=()=>c;}ok=true;}
    else if(A.kind==='bool'&&(B.kind==='bool'||b.lit&&b.t===LIT.BIT)||B.kind==='bool'&&a.lit&&a.t===LIT.BIT){ok=op==='='||op==='<>';x=f=>!!g(f);y=f=>!!h(f);}
    else if(A.kind===B.kind&&(A.kind==='str'||A.kind==='date'&&A.k===B.k))ok=true;else if(A.kind==='time'&&B.kind==='time'){ok=true;if(A.bits!==B.bits){if(A.bits===32)x=f=>g(f)*1e6;else y=f=>h(f)*1e6;}}
    if(!ok)return cannot(op,a,b,ctx,e);const F={'=':f=>x(f)===y(f),'<>':f=>x(f)!==y(f),'<':f=>x(f)<y(f),'>':f=>x(f)>y(f),'<=':f=>x(f)<=y(f),'>=':f=>x(f)>=y(f)};return mk(T.BOOL,F[op],{exact:true});}
   // Arithmetic
   const time=n=>n.kind==='time',date=n=>n.kind==='date';
   if(time(A)||time(B)||date(A)||date(B)){
    if(time(A)&&time(B)&&(op==='+'||op==='-')){const t=A.bits>B.bits?A:B,sa=A.bits<t.bits?1e6:1,sb=B.bits<t.bits?1e6:1;return mk(t,op==='+'?f=>X.wrap(g(f)*sa+h(f)*sb,t):f=>X.wrap(g(f)*sa-h(f)*sb,t),{exact:true});}
    if(time(A)&&numeric(b)&&(op==='*'||op==='/'))return mk(A,op==='*'?f=>X.wrap(g(f)*h(f),A):f=>{const d=h(f);if(d===0)throw new Halt('DivisionByZero');return X.wrap(g(f)/d,A);},{exact:true});if(time(B)&&numeric(a)&&op==='*')return mk(B,f=>X.wrap(g(f)*h(f),B),{exact:true});
    if(date(A)&&time(B)&&(op==='+'||op==='-')&&A.k!=='DATE'){const s=(A.k==='DT'?1000:1)*(B.bits===64?1e6:1),k=op==='+'?1:-1;return mk(A,f=>X.wrap(g(f)+k*Math.trunc(h(f)/s),A),{exact:true});}if(date(A)&&date(B)&&A.k===B.k&&op==='-'){const s=A.k==='TOD'?1:1000;return mk(T.TIME,f=>X.wrap((g(f)-h(f))*s,T.TIME),{exact:true});}
    return cannot(op,a,b,ctx,e);}
   if(!numeric(a)||!numeric(b))return cannot(op,a,b,ctx,e);const t=common(a,b,ctx,e);
   if(X.isReal(t)){if(op==='MOD')return cannot(op,a,b,ctx,e);const r=t.bits===32?Math.fround:v=>v;return mk(t,{'+':f=>r(g(f)+h(f)),'-':f=>r(g(f)-h(f)),'*':f=>r(g(f)*h(f)),'/':f=>r(g(f)/h(f))}[op],{exact:true,keepLit:true});}
   const W=t.bits===64?t:t.signed?T.DINT:T.UDINT,div=f=>{const d=h(f);if(d===0)throw new Halt('DivisionByZero');return d;};const res=mk(t,{'+':f=>X.wrap(g(f)+h(f),W),'-':f=>X.wrap(g(f)-h(f),W),'*':t.signed&&W===T.DINT?f=>Math.imul(g(f),h(f)):f=>X.wrap(g(f)*h(f),W),'/':f=>{const d=div(f);return X.wrap(Math.trunc(g(f)/d),W);},MOD:f=>{const d=div(f);return g(f)%d+0;}}[op],{keepLit:true});
   if(res.c!==undefined&&a.lit&&b.lit){const c={'+':a.c+b.c,'-':a.c-b.c,'*':a.c*b.c,'/':Math.trunc(a.c/b.c),MOD:a.c%b.c}[op];return {t:litType(c),c,lit:true,get:()=>c,exact:true};}if(b.c===0&&(op==='/'||op==='MOD'))return err('','Division by zero',ctx,e);return res;
  }
  // ---- Assignment ----
  // Gives a function that delivers the value in the target type, or null after an error.
  function coerce(n,to,ctx,e){
   if(!n)return null;const w=implicit(n,to);if(w==='no')return err('C0032',"Cannot convert type '"+n.t.name+"' to type '"+to.name+"'",ctx,e);
   if(w==='signed')warn('C0195',"Implicit conversion from signed Type '"+n.t.name+"' to unsigned Type '"+to.name+"' : possible change of sign",ctx,e);if(w==='unsigned')warn('C0196',"Implicit conversion from unsigned Type '"+n.t.name+"' to signed Type '"+to.name+"' : possible change of sign",ctx,e);if(w==='loss')warn('C0197',"Implicit conversion from '"+n.t.name+"' to '"+to.name+"' : possible loss of information",ctx,e);
   if(n.strLit&&to.kind==='str'&&n.c.length>to.max)warn('C0198',"String constant too long for destination type '"+to.name+"'",ctx,e);const g=n.get;
   if(n.c!==undefined&&X.isElem(to)&&to.kind!=='ptr'){const c=n.t.kind==='time'&&to.bits!==n.t.bits&&to.kind==='time'?n.c*1e6:X.wrap(n.c,to);if(to.lo!==undefined&&(c<to.lo||c>to.hi))return err('','The value '+c+' is outside of the range '+to.lo+'..'+to.hi,ctx,e);return ()=>c;}
   if(to.kind==='ptr')return n.lit?()=>null:g;if(['struct','array','fb'].includes(to.kind))return f=>copy(g(f),to);const A=X.base(n.t);if(A.kind==='time'&&A.bits!==to.bits)return f=>g(f)*1e6;
   if(to.lo!==undefined){return f=>Math.min(to.hi,Math.max(to.lo,g(f)));}if(n.exact&&same(n.t,to)&&!(to.kind==='str'&&n.t.max>to.max))return g;if(to.kind==='bool')return f=>!!g(f);return f=>X.wrap(g(f),to);
  }
  function copy(v,t){if(t.kind==='array')return v.map(x=>Array.isArray(x)?copy(x,{kind:'array',of:t.of}):copy(x,t.of));if(t.kind==='struct'){const o={};for(const f of t.fields)o[f.key]=copy(v[f.key],f.type);return o;}if(t.kind==='fb'){const o={};Object.defineProperty(o,'$d',{value:t.def});for(const q of t.def.vars)if(!q.addr)o[q.key]=copy(v[q.key],q.type);o.$t={...v.$t};o.$e={...v.$e};return o;}return v;}
  const writable=(n,ctx,e)=>{if(!n)return false;if(!n.set||n.ro||n.t.kind==='fb'&&n.prog){err('C0018',"'"+name(e)+"' is no valid assignment target",ctx,e);return false;}return true;};
  function assign(to,op,val,ctx,e){// op ':=' 'S=' 'R=' 'REF='
   const n=ex(to,ctx);if(!n)return null;if(op==='REF='){if(!n.slot){err('',"REF= needs a variable of type REFERENCE TO",ctx,to);return null;}if(!val?.ref){return val&&err('C0018','REF= needs a variable on the right side',ctx,e);}if(!same(val.t,n.t)&&!(val.t.kind==='fb'&&n.t.kind==='fb'&&inherits(val.t.def,n.t.def)))return err('C0032',"Cannot convert type '"+val.t.name+"' to type '"+n.t.name+"'",ctx,e);return f=>{n.slot(f,val.ref(f));return 0;};}
   if(!writable(n,ctx,to))return null;if(!val)return null;if(op!==':='){if(n.t.kind!=='bool')return err('C0032',"Cannot convert type '"+n.t.name+"' to type 'BOOL'",ctx,to);const g=coerce(val,T.BOOL,ctx,e),s=op==='S=';return g&&(f=>{if(g(f))n.set(f,s);return 0;});}
   const g=coerce(val,n.t,ctx,e);if(!g)return null;const set=n.set;return f=>{set(f,g(f));return 0;};
  }
  // ---- Calls ----
  // Works out the arguments: pairs of a pin and a value function. Used by every language.
  function bind(D,args,ctx,e,method){
   prepare(D);const inn=D.vars.filter(v=>v.kind==='input'),io=D.vars.filter(v=>v.kind==='inout'),order=D.vars.filter(v=>v.kind==='input'||v.kind==='inout'),sets=[],outs=[],given=new Set();let ok=true,i=0;const fn=D.kind==='function'||D.kind==='method',max=order.length;
   if(!args.some(a=>a.name)&&args.length>max){err(fn?'C0040':'C0040',"'"+D.name+"' has "+max+' input'+(max===1?'':'s')+', not '+args.length,ctx,e);return null;}
   for(const a of args){let v;if(a.name===null||a.name===undefined){v=order[i++];}else{v=D.byKey.get(up(a.name));if(a.out){if(!v||v.kind!=='output'&&v.kind!=='ret'){err('C0038',"'"+a.name+"' is no output of '"+D.name+"'",ctx,a);ok=false;continue;}if(!a.e&&!a.node)continue;const to=a.node||ex(a.e,ctx);if(!to||!writable(to,ctx,a.e||a)){ok=false;continue;}const src={t:v.type,get:f=>f[v.key],exact:true},g=coerce(a.neg?not(src,ctx,a):src,to.t,ctx,a.e||a);if(g)outs.push([to,g]);else ok=false;continue;}if(!v||v.kind!=='input'&&v.kind!=='inout'){err('C0037',"'"+a.name+"' is no input of '"+D.name+"'",ctx,a);ok=false;continue;}}
    if(given.has(v.key)){err('C0142',"'"+v.name+"' is given twice",ctx,a);ok=false;continue;}given.add(v.key);if(!a.e&&!a.node){if(v.kind==='inout')given.delete(v.key);continue;}const n=a.node||ex(a.e,ctx);if(!n){ok=false;continue;}
    if(v.kind==='inout'){if(!n.ref||n.ro){err('C0018',"VAR_IN_OUT '"+v.name+"' of '"+D.name+"' needs a variable with write access as input",ctx,a.e||a);ok=false;continue;}if(!same(n.t,v.type)&&!(n.t.kind==='fb'&&v.type.kind==='fb'&&inherits(n.t.def,v.type.def))){err('C0032',"Type '"+n.t.name+"' of the argument is not equal to type '"+v.type.name+"' of VAR_IN_OUT '"+v.name+"'",ctx,a.e||a);ok=false;continue;}sets.push([v.key,n.ref]);}
    else{const g=v.type.kind==='ref'?n.ref:coerce(n,v.type,ctx,a.e||a);if(g)sets.push([v.key,g]);else ok=false;}}
   for(const v of io)if(!given.has(v.key)&&(fn||!args.some(a=>a.keep)||true)){err('C0039',"VAR_IN_OUT '"+v.name+"' must be assigned in call of '"+D.name+"'",ctx,e);ok=false;}
   if(fn&&!method){const miss=inn.filter(v=>!given.has(v.key)&&!v.init&&!v.initE);if(miss.length){err('C0039',"'"+D.name+"' needs "+inn.length+' input'+(inn.length===1?'':'s')+": '"+miss[0].name+"' is missing",ctx,e);ok=false;}}
   return ok?{sets,outs}:null;
  }
  const deeper=(D,at)=>{if(++rt.depth>150){rt.depth=0;throw new Halt('StackOverflow',at);}};
  const frame=D=>{const f={};start(f,D);return f;};
  function runFn(D,vals){const f=frame(D);const inn=D.vars.filter(v=>v.kind==='input');vals.forEach((v,i)=>{if(inn[i])f[inn[i].key]=X.wrap(v,inn[i].type);});deeper(D);D.exec(f);rt.depth--;return f[D.key];}
  // A call as a node: run(f) executes, get(f) executes and gives the result.
  function call(e,ctx,asStatement){
   const F=e.f,u=F.k==='id'?up(F.n):'';let target=null;
   if(F.k==='id'){const local=ctx.scope&&lookupLocal(F.n,ctx);if(!local){const b=builtin(u,e,ctx);if(b!==undefined)return b;}const own=ctx.scope?.kind==='method'?app.defs.get(ctx.scope.parent):ctx.scope?.kind==='action'?ctx.scope.owner:ctx.scope;if(!local&&own){prepare(own);const a=own.actions?.get(u),m=own.methods?.get(u);if(a)target={action:a,of:{get:f=>f.$self||f}};else if(m)target={method:m,of:{get:f=>f.$self||f,self:true}};}target??=idAny(F,ctx);}
   else if(F.k==='mem')target=memAny(F,ctx);else target=ex(F,ctx);if(!target)return null;const nm=name(F);
   if(target.action){if(e.args.length)return err('','An action has no inputs',ctx,e);const A=target.action,g=target.of.get;const run=f=>{deeper(A);A.exec(g(f));rt.depth--;return 0;};return {t:null,run,get:run,stmt:true};}
   if(target.method){const M=target.method,b=bind(M,e.args,ctx,e,true);if(!b)return null;const g=target.of.get,k=M.key,mk=up(M.name),stat=target.of.sup;const go=f=>{const self=g(f),Q=stat?M:self.$d?.methods?.get(mk)||M,q=frame(Q);q.$self=self;for(const [n,v]of b.sets)q[n]=v(f);deeper(Q);Q.exec(q);rt.depth--;for(const [to,v]of b.outs)to.set(f,v(q));return q;};return {t:M.ret||null,run:f=>{go(f);return 0;},get:f=>go(f)[k],exact:true};}
   if(target.def?.kind==='function'){const D=target.def,b=bind(D,e.args,ctx,e);if(!b)return null;if(D.native){const by=new Map(b.sets),gs=D.vars.map(v=>by.get(v.key)||(()=>X.zero(v.type)));const get=f=>D.call.apply(rt,gs.map(g=>g(f)));return {t:D.ret,get,run:f=>{get(f);return 0;},exact:true};}
    const k=D.key,go=f=>{const q=frame(D);for(const [n,v]of b.sets)q[n]=v(f);deeper(D);D.exec(q);rt.depth--;for(const [to,v]of b.outs)to.set(f,v(q));return q;};return {t:D.ret||null,run:f=>{go(f);return 0;},get:f=>go(f)[k],exact:true};}
   if(target.sup&&F.k==='deref'){const B=target.sup,g=target.get;return {t:null,stmt:true,run:f=>{deeper(B);B.exec(g(f));rt.depth--;return 0;}};}
   if(target.t?.kind==='fb'){const D=target.t.def,b=bind(D,e.args,ctx,e);if(!b)return null;const g=target.get,run=f=>{const q=g(f);for(const [n,v]of b.sets)q[n]=v(f);deeper(D);D.exec(q);rt.depth--;for(const [to,v]of b.outs)to.set(f,v(q));return 0;};return {t:null,stmt:true,run,inst:D};}
   if(target.def?.kind==='fb')return err('C0080',"Function block '"+nm+"' must be instantiated to be accessed",ctx,F);return err('C0035',"Program name, function or function block instance expected instead of '"+nm+"'",ctx,F);
  }
  const lookupLocal=(n,ctx)=>{const D=ctx.scope.kind==='action'?ctx.scope.owner:ctx.scope;prepare(D);return D.byKey.has(up(n));};
  // ---- Operators written as functions, and conversions ----
  const NARY={ADD:'+',MUL:'*',AND:'AND',OR:'OR',XOR:'XOR'},TWO={SUB:'-',DIV:'/',MOD:'MOD'},COMP={EQ:'=',NE:'<>',GT:'>',GE:'>=',LT:'<',LE:'<='},MATH={SQRT:Math.sqrt,LN:Math.log,LOG:Math.log10,EXP:Math.exp,SIN:Math.sin,COS:Math.cos,TAN:Math.tan,ASIN:Math.asin,ACOS:Math.acos,ATAN:Math.atan};
  const FORMAL={SEL:['G','IN0','IN1'],LIMIT:['MN','IN','MX']};
  function builtin(u,e,ctx){
   const conv=/^(?:(\w+?)_)?TO_(\w+)$/.exec(u),known=NARY[u]||TWO[u]||COMP[u]||MATH[u]||['NOT','MOVE','SEL','MUX','LIMIT','MIN','MAX','SHL','SHR','ROL','ROR','ABS','EXPT','TRUNC','TRUNC_INT','SIZEOF','ADR','TIME','LTIME','__ISVALIDREF'].includes(u),to=conv&&(conv[2]==='STRING'?X.str():conv[2]==='WSTRING'?X.str(80,true):X.elem(conv[2]));if(!known&&!(conv&&to&&(!conv[1]||X.elem(conv[1])||conv[1]==='STRING'||conv[1]==='WSTRING'||enumType(conv[1]))))return undefined;
   let list=e.args;if(list.some(a=>a.name)){const F=FORMAL[u];if(!F)return err('',"'"+u+"' has no named inputs",ctx,e);const s=[];for(const a of list){const k=F.indexOf(up(a.name||''));if(k<0)return err('C0037',"'"+a.name+"' is no input of '"+u+"'",ctx,a);s[k]=a;}list=F.map((n,i)=>s[i]||{e:null});}
   if(u==='TIME'){return list.length?undefined:{t:T.TIME,get:()=>rt.ms,exact:true};}if(u==='LTIME')return {t:T.LTIME,get:()=>rt.us*1e3,exact:true};
   if(u==='SIZEOF'){const a=list[0]?.e;let t=null;if(a?.k==='id'){const q=lookup(a.n,ctx,a);t=q?.type||q?.t||(X.elem(up(a.n)));}t??=a&&ex(a,ctx)?.t;if(!t)return null;const c=size(t);return {t:litType(c),c,lit:true,get:()=>c,exact:true};}
   const ns=list.map(a=>a.node||(a.e?ex(a.e,ctx):err('C0039',"'"+u+"' needs a value for every input",ctx,e)));if(ns.some(n=>!n))return null;return operator(u,ns,ctx,e,list.map(a=>a.e||a));
  }
  const enumType=u=>{const D=app.types.get(u);return D&&dut(D)?.kind==='enum'?dut(D):null;};
  const size=t=>t.kind==='bool'?1:t.kind==='str'?(t.max+1)*(t.k==='WSTRING'?2:1):t.kind==='array'?t.dims.reduce((n,d)=>n*(d[1]-d[0]+1),1)*size(t.of):t.kind==='struct'?t.fields.reduce((n,f)=>n+size(f.type),0):t.kind==='fb'?members(t.def)&&t.def.vars.reduce((n,v)=>n+size(v.type),0):t.kind==='ptr'||t.kind==='ref'?8:X.base(t).bits/8;
  const count=(u,ns,n,ctx,e)=>ns.length===n?true:(err('C0040',"'"+u+"' needs "+n+' input'+(n===1?'':'s')+', not '+ns.length,ctx,e),false);
  // The type that takes all of the values (SEL, MUX, MIN, MAX, LIMIT)
  function joint(ns,ctx,e){let t=ns.find(n=>!n.lit)?.t||ns[0].t;for(const n of ns){if(n.lit&&(X.isNum(X.base(t))||X.isBits(X.base(t)))&&implicit(n,t)==='ok')continue;if(numeric(n)&&numeric({t}))t=n.t.kind==='enum'&&t.kind==='enum'&&n.t.name===t.name?t:common({t,get:n.get},n.lit?n:{t:n.t,get:n.get},ctx,e);else if(!same(n.t,t)&&!(n.lit&&t.kind==='bool'&&n.t===LIT.BIT))return err('C0032',"Cannot convert type '"+n.t.name+"' to type '"+t.name+"'",ctx,e);else if(t.kind==='str'&&n.t.max>t.max)t=n.t;}return t===LIT.BIT?T.INT:t;}
  function operator(u,ns,ctx,e,at=[]){
   const pure=(t,get,o)=>fold({t,get,exact:true,...o},ns);
   if(NARY[u]){if(ns.length<2)return err('C0040',"'"+u+"' needs at least 2 inputs",ctx,e);return ns.reduce((a,b)=>a&&b&&binary(NARY[u],a,b,ctx,e));}
   if(TWO[u])return count(u,ns,2,ctx,e)?binary(TWO[u],ns[0],ns[1],ctx,e):null;
   if(COMP[u]){if(ns.length<2)return err('C0040',"'"+u+"' needs 2 inputs",ctx,e);let r=null;for(let i=0;i+1<ns.length;i++){const q=binary(COMP[u],ns[i],ns[i+1],ctx,e);if(!q)return null;r=r?binary('AND',r,q,ctx,e):q;if(u==='NE')break;}return r;}
   if(u==='NOT')return count(u,ns,1,ctx,e)?not(ns[0],ctx,e):null;if(u==='MOVE')return count(u,ns,1,ctx,e)?ns[0].lit&&!ns[0].t.k?null:{...ns[0],set:undefined,ref:undefined}:null;
   if(u==='SEL'){if(!count(u,ns,3,ctx,e))return null;const g=coerce(ns[0],T.BOOL,ctx,at[0]||e),t=joint(ns.slice(1),ctx,e);if(!g||!t)return null;const a=coerce(ns[1],t,ctx,at[1]||e),b=coerce(ns[2],t,ctx,at[2]||e);return a&&b&&pure(t,f=>g(f)?b(f):a(f));}
   if(u==='MUX'){if(ns.length<3)return err('C0040',"'MUX' needs at least 3 inputs",ctx,e);const k=ns[0];if(!numeric(k)||X.isReal(k.t))return err('C0032',"Cannot convert type '"+k.t.name+"' to type 'ANY_INT'",ctx,at[0]||e);const t=joint(ns.slice(1),ctx,e);if(!t)return null;const g=ns.slice(1).map((n,i)=>coerce(n,t,ctx,at[i+1]||e));return g.every(Boolean)?pure(t,f=>{const i=k.get(f);return g[i<0||i>=g.length?g.length-1:i](f);}):null;}
   if(u==='LIMIT'||u==='MIN'||u==='MAX'){if(u==='LIMIT'?!count(u,ns,3,ctx,e):ns.length<2&&!err('C0040',"'"+u+"' needs at least 2 inputs",ctx,e))return null;const t=joint(ns,ctx,e);if(!t)return null;if(!['int','bits','real','time','date','enum'].includes(t.kind))return err('C0032',"Cannot convert type '"+t.name+"' to type 'ANY_NUM'",ctx,e);const g=ns.map((n,i)=>coerce(n,t,ctx,at[i]||e));if(!g.every(Boolean))return null;return pure(t,u==='LIMIT'?f=>Math.min(Math.max(g[1](f),g[0](f)),g[2](f)):u==='MIN'?f=>Math.min(...g.map(x=>x(f))):f=>Math.max(...g.map(x=>x(f))));}
   if(/^(SHL|SHR|ROL|ROR)$/.test(u)){if(!count(u,ns,2,ctx,e))return null;const [a,n]=ns,t=a.lit?wider(X.base(a.t),T.BYTE):X.base(a.t);if(!X.isBits(t)&&!X.isInt(t))return err('C0032',"Cannot convert type '"+a.t.name+"' to type 'ANY_BIT'",ctx,at[0]||e);if(!numeric(n)||X.isReal(n.t))return err('C0032',"Cannot convert type '"+n.t.name+"' to type 'BYTE'",ctx,at[1]||e);
    return pure(t,f=>{const w=BigInt(t.bits),v=BigInt.asUintN(t.bits,BigInt(a.get(f)));let k=BigInt(Math.max(0,n.get(f)));if(u[0]==='R')k%=w;const r=u==='SHL'?v<<k:u==='SHR'?v>>k:u==='ROL'?(v<<k)|(v>>(w-k)):(v>>k)|(v<<(w-k));return Number(t.signed?BigInt.asIntN(t.bits,r):BigInt.asUintN(t.bits,r));});}
   if(u==='ABS'){if(!count(u,ns,1,ctx,e))return null;const a=ns[0];if(!numeric(a))return err('C0032',"Cannot convert type '"+a.t.name+"' to type 'ANY_NUM'",ctx,at[0]||e);return pure(a.t,f=>Math.abs(a.get(f)),{exact:false,keepLit:true});}
   if(MATH[u]||u==='EXPT'){const F=MATH[u];if(!count(u,ns,F?1:2,ctx,e))return null;for(const [i,n]of ns.entries())if(!numeric(n))return err('C0032',"Cannot convert type '"+n.t.name+"' to type 'REAL'",ctx,at[i]||e);const t=ns.some(n=>n.t.k==='LREAL'&&!n.lit)?T.LREAL:T.REAL,[a,b]=ns;return pure(t,F?f=>X.wrap(F(a.get(f)),t):f=>X.wrap(a.get(f)**b.get(f),t));}
   if(u==='TRUNC'||u==='TRUNC_INT'){if(!count(u,ns,1,ctx,e))return null;const a=ns[0],t=u==='TRUNC'?T.DINT:T.INT;if(!X.isReal(a.t))return err('C0032',"Cannot convert type '"+a.t.name+"' to type 'REAL'",ctx,at[0]||e);return pure(t,f=>X.wrap(Math.trunc(a.get(f)),t));}
   if(u==='ADR'){if(!count(u,ns,1,ctx,e))return null;const a=ns[0];if(!a.ref)return err('C0018',"'ADR' needs a variable",ctx,at[0]||e);return {t:X.ptr(a.t),get:a.ref,exact:true};}
   if(u==='__ISVALIDREF'){const a=ns[0];if(!a?.valid)return err('',"'__ISVALIDREF' needs a REFERENCE",ctx,e);return {t:T.BOOL,get:a.valid,exact:true};}
   const c=/^(?:(\w+?)_)?TO_(\w+)$/.exec(u);if(!c)return undefined;if(!count(u,ns,1,ctx,e))return null;const a=ns[0],to=c[2]==='STRING'?X.str():c[2]==='WSTRING'?X.str(80,true):X.elem(c[2]);let from=a.t;if(!X.isElem(from)||from.kind==='ptr')return err('C0032',"Cannot convert type '"+from.name+"' to type '"+to.name+"'",ctx,at[0]||e);let g=a.get;
   if(c[1]){const want=c[1]==='STRING'?X.str(255):c[1]==='WSTRING'?X.str(255,true):X.elem(c[1])||enumType(c[1]);if(!(want.kind==='enum'&&a.t.kind==='enum')){g=coerce(a,want,ctx,at[0]||e);if(!g)return null;from=want;}}
   const k=converter(from,to);return pure(to,f=>k(g(f)));
  }
  // ---- Statements ----
  // Codes: 0 go on, 1 EXIT, 2 CONTINUE, 3 RETURN
  const seq=list=>{const n=list.length;return n===0?()=>0:n===1?list[0]:f=>{for(let i=0;i<n;i++){const r=list[i](f);if(r)return r;}return 0;};};
  // Every statement passes here: breakpoints, flow control and the watchdog.
  const step=(run,pos)=>f=>{if(rt.dbg)rt.dbg(pos,f);if(rt.flow)rt.flow.add(pos);if(++rt.count>rt.limit)throw new Halt('ProcessorLoadWatchdog',pos);try{return run(f);}catch(x){if(x instanceof Halt&&!x.at)x.at=pos;throw x;}};
  const cond=(e,ctx)=>{const n=ex(e,ctx);if(n&&n.t&&!(X.base(n.t).kind==='bool'||n.lit&&n.t===LIT.BIT))return err('C0231',"Expression of type 'BOOL' expected in this place",ctx,e);return n&&coerce(n,T.BOOL,ctx,e);};
  const block=(list,ctx)=>seq(list.map(s=>statement(s,ctx)).filter(Boolean));
  function statement(s,ctx){
   const pos={obj:ctx.obj,row:s.row,a:s.a};ctx.stops?.push(pos);const at=run=>run&&step(run,pos);
   if(s.k==='set'){let val=ex(s.e,ctx),ins=[];if(s.e.k==='call'&&val&&!val.t)return err('C0032',"'"+name(s.e.f)+"' gives no value",ctx,s.e);const all=[...s.to].reverse();if(all.length===1)return at(assign(all[0],s.op,val,ctx,s.e));for(const t of all){const a=assign(t,s.op,val,ctx,s.e);if(!a)return null;ins.push(a);val=ex(t,ctx);}return at(seq(ins));}
   if(s.k==='do'){const c=call(s.x,ctx,true);if(!c)return null;if(!c.run){warn('C0139',"The code '"+name(s.x)+";' has no effect. Is this the intent?",ctx,s.x);return at(f=>{c.get(f);return 0;});}return at(c.run);}
   if(s.k==='none'){const u=s.x.k==='id'||s.x.k==='mem';if(u){const n=s.x.k==='id'?lookup(s.x.n,ctx,s.x):memAny(s.x,ctx);if(n===undefined)return err('C0046',"Identifier '"+s.x.n+"' not defined",ctx,s.x);if(n&&(n.action||n.method||n.def||n.t?.kind==='fb'))return err('','A call needs parentheses: '+name(s.x)+'();',ctx,s.x);}const n=ex(s.x,ctx);if(n)warn('C0139','The code has no effect',ctx,s.x);return at(()=>0);}
   if(s.k==='if'){const br=s.br.map(b=>[b.c?cond(b.c,ctx):null,block(b.b,ctx)]),other=s.other?block(s.other,ctx):null;return at(f=>{for(const [c,b]of br)if(c&&c(f))return b(f);return other?other(f):0;});}
   if(s.k==='case'){const x=ex(s.x,ctx);const seen_=[],br=s.br.map(b=>{const r=[];for(const [a,z]of b.labels){const p=ex(a,ctx),q=z?ex(z,ctx):p;if(!p||!q)continue;if(p.c===undefined||q.c===undefined){err('C0218','CASE label requires literal or symbolic integer constant',ctx,a);continue;}if(x&&implicit(p,x.t)==='no'&&!(p.t.kind==='enum'&&numeric(x))){err('C0032',"Cannot convert type '"+p.t.name+"' to type '"+x.t.name+"'",ctx,a);continue;}if(seen_.some(([l,h])=>p.c<=h&&q.c>=l))err('','The CASE label '+p.c+' is used twice',ctx,a);seen_.push([p.c,q.c]);r.push([p.c,q.c]);}return [r,block(b.b,ctx)];}),other=s.other?block(s.other,ctx):null;if(!x)return null;if(!numeric(x)||X.isReal(x.t))return err('C0032',"Cannot convert type '"+x.t.name+"' to type 'ANY_INT'",ctx,s.x);return at(f=>{const v=x.get(f);for(const [r,b]of br)for(const [l,h]of r)if(v>=l&&v<=h)return b(f);return other?other(f):0;});}
   const loop=run=>f=>{const r=run(f);return r===3?3:0;},inner={...ctx,loop:true};
   if(s.k==='for'){const v=s.v&&ex(s.v,ctx);const b=block(s.body,inner);if(!v||!s.from||!s.to)return null;if(!writable(v,ctx,s.v))return null;if(!X.isInt(v.t)&&!X.isBits(v.t))return err('C0032',"Cannot convert type '"+v.t.name+"' to type 'ANY_INT'",ctx,s.v);const a=coerce(ex(s.from,ctx),v.t,ctx,s.from),nz=ex(s.to,ctx),z=nz&&(X.isReal(nz.t)?err('C0032',"Cannot convert type '"+nz.t.name+"' to type '"+v.t.name+"'",ctx,s.to):nz.get),ny=s.by?ex(s.by,ctx):{get:()=>1},y=ny?.get;if(!a||!z||!y)return null;
    return at(loop(f=>{v.set(f,a(f));for(;;){const d=y(f),x=v.get(f);if(d>=0?x>z(f):x<z(f))return 0;const r=b(f);if(r===1)return 0;if(r===3)return 3;v.set(f,X.wrap(v.get(f)+d,v.t));if(++rt.count>rt.limit)throw new Halt('ProcessorLoadWatchdog',pos);}}));}
   if(s.k==='while'||s.k==='repeat'){const c=cond(s.c,ctx),b=block(s.body,inner),rep=s.k==='repeat';if(!c)return null;return at(loop(f=>{for(;;){if(!rep&&!c(f))return 0;const r=b(f);if(r===1)return 0;if(r===3)return 3;if(rep&&c(f))return 0;if(++rt.count>rt.limit)throw new Halt('ProcessorLoadWatchdog',pos);}}));}
   if(s.k==='exit'||s.k==='continue'){if(!ctx.loop)return err('',s.k.toUpperCase()+' is only possible inside a loop',ctx,s);const n=s.k==='exit'?1:2;return at(()=>n);}
   if(s.k==='return')return at(()=>3);return null;
  }
  // ---- Bodies ----
  const kit={X,T,L,LF,LN,app,rt,err,warn,ex,binary,not,coerce,assign,bind,call,operator,builtin,cond,step,seq,lookup,deeper,writable,prepare,fbType,byName,usable,Halt,numeric,fresh,parse:(text,ctx,el)=>{const c={...ctx,el},r=P.single(text);for(const e of r.errs)say('error',e.code,e.text,c,e);return r.errs.length?null:r.e;},stText:(text,ctx)=>{const r=P.body(text);for(const e of r.errs)say('error',e.code,e.text,ctx,e);return block(r.list,ctx);}};
  function body(D,o,scope){
   const ctx={D,obj:o.id,name:o.name,part:'body',scope,marks:[],stops:[],taps:{}};let run;
   if(o.lang==='ST'||!o.lang){const r=P.body(o.body||'');for(const e of r.errs)say('error',e.code,e.text,ctx,e);run=block(r.list,ctx);}else if(typeof QxGraph!=='undefined')run=QxGraph.compile(o,ctx,kit,D);
   D.marks=ctx.marks.filter(m=>!ctx.marks.some(q=>q!==m&&q.a<=m.a&&q.b>=m.b&&(q.a<m.a||q.b>m.b)&&q.a===m.a));D.stops=ctx.stops;D.taps=ctx.taps;
   const temps=D.temps,obj=o.id;D.exec=f=>{if(temps?.length)for(const v of temps)f[v.key]=v.init?v.init(f):fresh(v.type);const s=rt.dbg;if(s)rt.stack.push({D,f,obj});run(f);if(s)rt.stack.pop();return 0;};
  }
  for(const D of app.defs.values()){if(D.kind==='gvl'){app.G[D.key]={};}if(D.kind==='program'){const o=app.P[D.key]={};Object.defineProperty(o,'$d',{value:D});}}
  for(const D of app.defs.values())if(D.kind==='dut')dut(D);else prepare(D);
  for(const D of app.defs.values())if(['program','fb','function','method'].includes(D.kind)){body(D,D.o,D);for(const a of D.actions.values())if(a.owner===D)body(a,a.o,a);}
  app.errors=msgs.filter(m=>m.lvl==='error').length;app.warnings=msgs.filter(m=>m.lvl==='warning').length;app.byName=byName;app.kit=kit;app.freshVar=fresh;app.start=start;
  // Sets everything to its start values. keep(v) = variables that stay.
  app.reset=(keep)=>{rt.M.fill(0);rt.Q.fill(0);for(const g of app.gvls){start(app.G[g.key],g,keep);}for(const D of app.defs.values())if(D.kind==='program')start(app.P[D.key],D,keep);for(const D of app.defs.values())for(const v of D.vars)if(v.addrInit)v.addr.set(v.addrInit({}));};
  // An expression from a watch list, a trace or the I/O mapping, or of an editor (def, instance).
  app.eval=(text,D=null)=>{const r=P.single(text);if(r.errs.length||!r.e)return null;const n0=msgs.length;let n=null;try{n=ex(r.e,{obj:null,name:'',part:'watch',scope:D,watch:true});}catch(_){n=null;}msgs.length=n0;return n&&n.t?n:null;};
  return app;
 }
 return {build,Halt,LIT,litType,same,makeRef};
})();
if(typeof module!=='undefined')module.exports=QxCompile;

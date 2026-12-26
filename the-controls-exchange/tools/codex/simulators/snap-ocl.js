// A small reader and runner for OCL, the Operator's Control Language of the OCL microblock. Written from the public description of the language.
// read(text) gives {title, ins, outs, par, code, error:{line, text}}. run(program, memory, context) runs it once from the top.
const SnapOcl=(()=>{
 const SYM={GRAY:1,HRED:2,KBLUE:3,LTBLUE:4,GREEN:5,SPECKLE:6,YELLOW:7,ORANGE:8,CRED:9,WHITE:10,TRUE:1,FALSE:0,ON:1,OFF:0,OCC:1,UNOCC:0,OCCUPIED:1,UNOCCUPIED:0,YES:1,NO:0};
 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ').forEach((k,i)=>{SYM[k]=i+1;});'MON TUE WED THU FRI SAT SUN'.split(' ').forEach((k,i)=>{SYM[k]=i+1;});
 const SYS=['COLOR','MDAY','MONTH','TIME','WKDAY','YDAY','YEAR'],MANY=99,FN={ABS:[1],AVG:[1,MANY],BETWEEN:[3],COS:[1],DELON:[2],LMT:[3],LN:[1],LOG:[1],MAX:[2],MIN:[2],POW:[2],RATIO:[5],RND:[1],SIN:[1],SQRT:[1],TAN:[1],TOF:[1],TON:[1],TRN:[1]};
 const DECL=['AINPUT','AOUTPUT','DINPUT','DOUTPUT','PAR','TIMER','TITLE','VAR'],KEY=['BEGIN','END','DELAY','EVERY','DO','EXITLOOP','EXITPROG','GOSUB','GOTO','RETURN','IF','THEN','ELSE','IFONCE','WHILE','START','STOP','AND','OR','NOT','H','M','S',...DECL];
 class Bad extends Error{constructor(line,text){super(text);this.line=line;}}
 function lex(src){
  const t=[];src.split(/\r?\n/).forEach((l,k)=>{const n=k+1;let i=0;while(i<l.length){
   const r=l.slice(i);let m;if((m=/^\s+/.exec(r))){i+=m[0].length;continue;}if(r.startsWith('//'))break;
   // A text in quotes. Quotes between two $ signs belong to the text.
   if(r[0]==='"'){let j=1,inner=false;while(j<r.length&&(r[j]!=='"'||inner)){if(r[j]==='$')inner=!inner;j++;}if(j>=r.length)throw new Bad(n,'This text has no closing quote.');t.push({k:'str',v:r.slice(1,j),n});i+=j+1;continue;}
   if((m=/^TITLE[ \t]+(.*?)\s*(?=\/\/|$)/i.exec(r)))t.push({k:'title',v:m[1],n});
   else if((m=/^\d+(?::\d\d){1,2}/.exec(r)))t.push({k:'num',v:m[0].split(':').reduce((a,b)=>a*60+ +b,0),n});
   else if((m=/^(\d+\.?\d*|\.\d+)/.exec(r)))t.push({k:'num',v:+m[0],n});
   else if((m=/^[A-Za-z][A-Za-z0-9_]*/.exec(r)))t.push({k:'id',v:m[0].toUpperCase(),n});
   else if((m=/^(>=|<=|<>|[-+*/=<>(),:])/.exec(r)))t.push({k:m[0],n});
   else throw new Bad(n,'“'+r[0]+'” is not expected here.');
   i+=m[0].length;}});return t;
 }
 function parse(src){
  const t=lex(src),P={title:'',ins:[],outs:[],par:{},texts:[],code:[],error:null},labels={},names=new Set(),used=[],loops=[],C=P.code;let p=0,sites=0;
  const last=()=>t[p]?.n??t.at(-1)?.n??1,at=k=>t[p]?.k===k,kw=w=>at('id')&&t[p].v===w,fail=x=>{throw new Bad(last(),x+(t[p]?' is expected here, not “'+(t[p].v??t[p].k)+'”.':' is missing at the end.'));},eat=k=>at(k)?t[p++]:fail('“'+k+'”'),word=w=>kw(w)?t[p++]:fail(w);
  const reserved=v=>KEY.includes(v)||SYM[v]!==undefined||SYS.includes(v)||!!FN[v];
  function name(){if(!at('id'))fail('A name');const x=t[p++];if(reserved(x.v))throw new Bad(x.n,x.v+' is a reserved word. Choose another name.');if(x.v.length>32)throw new Bad(x.n,'A name has up to 32 characters.');return x.v;}
  const time=v=>kw('H')?(p++,{op:'*',a:v,b:{n:3600}}):kw('M')?(p++,{op:'*',a:v,b:{n:60}}):kw('S')?(p++,v):v;
  function unit(){
   if(at('num'))return time({n:t[p++].v});if(at('(')){p++;const v=either();eat(')');return time(v);}if(at('-')){p++;return {op:'neg',a:unit()};}if(!at('id'))fail('A value');const x=t[p++];
   if(FN[x.v]){eat('(');const a=[either()];while(at(',')){p++;a.push(either());}eat(')');const [lo,hi=lo]=FN[x.v];if(a.length<lo||a.length>hi)throw new Bad(x.n,x.v+' needs '+lo+(lo===1?' value.':' values.'));return {fn:x.v,a,id:'f'+sites++};}
   if(SYM[x.v]!==undefined)return {n:SYM[x.v]};if(SYS.includes(x.v))return {sys:x.v};if(KEY.includes(x.v))throw new Bad(x.n,x.v+' is not expected here.');used.push(x);return time({v:x.v});
  }
  const layer=(next,ops)=>()=>{let a=next();while(t[p]&&ops.includes(at('id')?t[p].v:t[p].k)){const o=t[p++];a={op:o.v||o.k,a,b:next()};}return a;},times=layer(unit,['*','/']),sum=layer(times,['+','-']),compare=layer(sum,['=','<','>','<=','>=','<>']),not=()=>kw('NOT')?(p++,{op:'NOT',a:not()}):compare(),both=layer(not,['AND']),either=layer(both,['OR']),emit=o=>C.push(o)-1;
  function target(){const line=last(),v=name();if(P.ins.some(q=>q[0]===v))throw new Bad(line,v+' is an input. A program can only read it.');if(!names.has(v))throw new Bad(line,v+' is not declared. Add it to a VAR line or to an output line.');return v;}
  function list(){const par=at('(');if(par)p++;const l=[target()];while(at(',')){p++;l.push(target());}if(par)eat(')');return l;}
  function stmt(){
   const x=t[p],n=x.n;if(x.k==='id'&&t[p+1]?.k===':'){if(labels[x.v]!==undefined)throw new Bad(n,'The label '+x.v+' is there twice.');labels[x.v]=C.length;p+=2;return;}
   if(x.k!=='id')fail('A statement');
   if(kw('BEGIN')){p++;while(!kw('END')){if(!t[p])throw new Bad(n,'This BEGIN has no END.');stmt();}p++;return;}
   if(kw('IF')||kw('IFONCE')){const once=x.v==='IFONCE';p++;const c=either();word('THEN');const j=emit({c,to:0,once:once&&'o'+sites++,n});need();stmt();if(!once&&kw('ELSE')){p++;const e=emit({go:0,n});C[j].to=C.length;need();stmt();C[e].go=C.length;}else C[j].to=C.length;return;}
   if(kw('WHILE')){p++;const s=C.length,c=either();word('DO');const j=emit({c,to:0,n});loops.push([]);need();stmt();emit({go:s,n});C[j].to=C.length;for(const e of loops.pop())C[e].go=C.length;return;}
   if(kw('EVERY')){p++;const c=either();word('DO');const j=emit({every:c,to:0,id:'e'+sites++,n});need();stmt();C[j].to=C.length;return;}
   if(kw('DELAY')){p++;emit({delay:either(),n});return;}if(kw('EXITLOOP')){p++;if(!loops.length)throw new Bad(n,'EXITLOOP belongs inside a WHILE.');loops.at(-1).push(emit({go:0,n}));return;}if(kw('EXITPROG')){p++;emit({exit:true,n});return;}if(kw('RETURN')){p++;emit({ret:true,n});return;}
   if(kw('GOTO')||kw('GOSUB')){p++;if(!at('id'))fail('A label');emit({[x.v==='GOTO'?'jump':'sub']:t[p++].v,n});return;}
   if(kw('START')||kw('STOP')){p++;emit({set:list(),e:{n:+(x.v==='START')},n});return;}
   if(DECL.includes(x.v))throw new Bad(n,'Declarations stand above the first statement.');
   const v=target();eat('=');emit({set:[v],e:either(),n});
  }
  const need=()=>{if(!t[p])fail('A statement');};
  while(at('title')||(at('id')&&DECL.includes(t[p].v))){
   const x=t[p++];if(x.k==='title'){P.title=x.v.slice(0,8).trim();continue;}if(x.v==='TITLE')continue;
   for(;;){const line=last(),v=name();if(names.has(v))throw new Bad(line,v+' is declared twice.');names.add(v);const kind=x.v[0]==='A'?'a':'b';
    if(/INPUT/.test(x.v))P.ins.push([v,kind,v]);else if(/OUTPUT/.test(x.v))P.outs.push([v,kind,v]);else{if(x.v==='PAR'){eat('=');let s=1;if(at('-')){p++;s=-1;}if(at('id')&&SYM[t[p].v]!==undefined)P.par[v]=SYM[t[p++].v];else P.par[v]=s*(at('num')?t[p++].v:fail('A number'));if(kw('H')){p++;P.par[v]*=3600;}else if(kw('M')){p++;P.par[v]*=60;}else if(kw('S'))p++;}if(at('str'))P.texts.push([v,t[p++].v]);}
    if(!at(','))break;p++;}
  }
  while(t[p])stmt();
  for(const x of used)if(!names.has(x.v))throw new Bad(x.n,x.v+' is not declared.');
  for(const c of C)if((c.jump||c.sub)&&labels[c.jump||c.sub]===undefined)throw new Bad(c.n,'There is no label '+(c.jump||c.sub)+'.');P.labels=labels;return P;
 }
 const kept=new Map();
 function read(src){let r=kept.get(src);if(!r){try{r=parse(src);}catch(e){if(!(e instanceof Bad))throw e;r={title:'',ins:[],outs:[],par:{},texts:[],code:[],labels:{},error:{line:e.line,text:e.message}};}if(kept.size>60)kept.clear();kept.set(src,r);}return r;}
 const yes=x=>x!==0;
 // One run, from the top to EXITPROG or the end. The outputs change when the run ends. mem keeps the variables between runs.
 function run(P,mem,{ins,time,sys}){
  const v=mem.v??={...P.par},m=mem.m??={};mem.out??=Object.fromEntries(P.outs.map(([k])=>[k,0]));for(const [k]of P.ins)v[k]=ins[k]??0;let trouble='';const odd=(x,text)=>{if(Number.isFinite(x))return x;trouble=text;return 0;};
  const clock=(id,on)=>{if(!on){delete m[id];return 0;}m[id]??=time;return time-m[id];},rad=Math.PI/180;
  function value(e){
   if(e.n!==undefined)return e.n;if(e.v)return v[e.v]??0;if(e.sys)return sys(e.sys);
   if(e.fn){const a=e.a.map(value);switch(e.fn){case 'ABS':return Math.abs(a[0]);case 'AVG':return a.reduce((x,y)=>x+y,0)/a.length;case 'BETWEEN':return +(a[0]>=a[1]&&a[0]<=a[2]);case 'COS':return Math.cos(a[0]*rad);case 'SIN':return Math.sin(a[0]*rad);case 'TAN':return Math.tan(a[0]*rad);
    case 'DELON':{const s=clock(e.id,yes(a[0]));return +(yes(a[0])&&s>=a[1]-1e-6);}case 'TON':return clock(e.id,yes(a[0]));case 'TOF':return clock(e.id,!yes(a[0]));case 'LMT':return Math.min(a[2],Math.max(a[1],a[0]));case 'LN':return odd(Math.log(a[0]),'LN needs a number above 0.');case 'LOG':return odd(Math.log10(a[0]),'LOG needs a number above 0.');
    case 'MAX':return Math.max(a[0],a[1]);case 'MIN':return Math.min(a[0],a[1]);case 'POW':return odd(a[0]**a[1],'This power has no value.');case 'RATIO':return a[2]===a[1]?odd(NaN,'RATIO needs two different numbers.'):a[3]+(a[0]-a[1])/(a[2]-a[1])*(a[4]-a[3]);case 'RND':return Math.floor(a[0]+0.5);case 'SQRT':return odd(Math.sqrt(a[0]),'A negative number has no square root.');default:return Math.trunc(a[0]);}}
   const a=value(e.a);if(e.op==='neg')return -a;if(e.op==='NOT')return +!yes(a);const b=value(e.b);
   switch(e.op){case '+':return a+b;case '-':return a-b;case '*':return a*b;case '/':return b?a/b:odd(NaN,'Divided by zero.');case '=':return +(a===b);case '<':return +(a<b);case '>':return +(a>b);case '<=':return +(a<=b);case '>=':return +(a>=b);case '<>':return +(a!==b);case 'AND':return +(yes(a)&&yes(b));default:return +(yes(a)||yes(b));}
  }
  if(mem.until!==undefined&&time<mem.until-1e-6)return {out:mem.out,trouble:''};
  let pc=mem.until===undefined?0:mem.pc,n=0;const back=mem.until===undefined?[]:mem.back;delete mem.until;
  while(pc<P.code.length){
   if(++n>10000)return {out:mem.out,trouble:'The program never gets to its end. Look at the WHILE and GOTO lines.'};const c=P.code[pc++];
   if(c.exit)break;if(c.set){const x=value(c.e);for(const k of c.set)v[k]=x;}else if(c.delay){Object.assign(mem,{until:time+value(c.delay),pc,back});return {out:mem.out,trouble};}else if(c.ret)pc=back.pop()??P.code.length;else if(c.jump)pc=P.labels[c.jump];else if(c.sub){if(back.length>30)return {out:mem.out,trouble:'Too many GOSUB inside each other.'};back.push(pc);pc=P.labels[c.sub];}
   else if(c.every){const from=m[c.id]??=time;if(time-from>=value(c.every)-1e-6)m[c.id]=time;else pc=c.to;}
   else if(c.c){let on=yes(value(c.c));if(c.once){const was=m[c.once];m[c.once]=on;on=on&&!was;}if(!on)pc=c.to;}else pc=c.go;
  }
  mem.out=Object.fromEntries(P.outs.map(([k,t])=>[k,t==='b'?+yes(v[k]??0):v[k]??0]));return {out:mem.out,trouble};
 }
 return {read,run};
})();

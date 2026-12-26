// Reads IEC 61131-3 text: words, declarations and Structured Text. Gives a tree with the place of everything and a list of errors.
const QxParse=(()=>{
 const X=QxTypes,words=s=>new Set(s.split(' '));
 const KEY=words('PROGRAM END_PROGRAM FUNCTION END_FUNCTION FUNCTION_BLOCK END_FUNCTION_BLOCK METHOD END_METHOD PROPERTY END_PROPERTY ACTION END_ACTION TYPE END_TYPE STRUCT END_STRUCT UNION END_UNION INTERFACE END_INTERFACE EXTENDS IMPLEMENTS ABSTRACT FINAL PUBLIC PRIVATE PROTECTED INTERNAL VAR VAR_INPUT VAR_OUTPUT VAR_IN_OUT VAR_GLOBAL VAR_TEMP VAR_STAT VAR_INST VAR_EXTERNAL VAR_CONFIG VAR_ACCESS END_VAR CONSTANT RETAIN PERSISTENT AT ARRAY OF POINTER REFERENCE TO IF THEN ELSIF ELSE END_IF CASE END_CASE FOR BY DO END_FOR WHILE END_WHILE REPEAT UNTIL END_REPEAT EXIT CONTINUE RETURN JMP AND OR XOR NOT MOD AND_THEN OR_ELSE TRUE FALSE');
 const TYPES=words(Object.keys(X.E).join(' ')+' TIME_OF_DAY DATE_AND_TIME'),OPS=words('ADD SUB MUL DIV MOD MOVE SEL MUX LIMIT MIN MAX SHL SHR ROL ROR ABS SQRT LN LOG EXP EXPT SIN COS TAN ASIN ACOS ATAN TRUNC TRUNC_INT EQ NE GT GE LT LE SIZEOF ADR BITADR INDEXOF THIS SUPER');
 // ---- Words ----
 const PREFIX=/^(?:(?:BOOL|BYTE|WORD|DWORD|LWORD|SINT|INT|DINT|LINT|USINT|UINT|UDINT|ULINT|REAL|LREAL)#)/i,TIMES=/^(T|TIME|LTIME|LT)#/i,DATES=/^(D|DATE|TOD|TIME_OF_DAY|DT|DATE_AND_TIME)#/i;
 function lex(text){
  const out=[],errs=[];let i=0,row=1,start=0;const n=text.length,put=(t,b,extra)=>{out.push({t,v:text.slice(i,b),a:i,b,row,col:i-start+1,...extra});i=b;},bad=(msg,code='C0009',len=1)=>errs.push({code,text:msg,row,col:i-start+1,len});
  while(i<n){
   const c=text[i],r=text.slice(i,i+400);let m;
   if(c==='\n'){i++;row++;start=i;continue;}if(/\s/.test(c)){i++;continue;}
   if(r.startsWith('//')){let e=text.indexOf('\n',i);if(e<0)e=n;put('cmt',e);continue;}
   if(r.startsWith('(*')||c==='{'){const curly=c==='{',r0=row,c0=i-start+1,a=i;let depth=0,j=i;do{if(curly){if(text[j]==='}'){j++;depth=0;break;}depth=1;j++;}else if(text.startsWith('(*',j)){depth++;j+=2;}else if(text.startsWith('*)',j)){depth--;j+=2;}else j++;}while(depth&&j<n);
    if(depth)errs.push({code:'C0189',text:curly?"'}' expected":"'*)' expected",row:r0,col:c0,len:2});out.push({t:curly?'prag':'cmt',v:text.slice(a,j),a,b:j,row:r0,col:c0});for(let k=a;k<j;k++)if(text[k]==='\n'){row++;start=k+1;}i=j;continue;}
   if(c==="'"||c==='"'){let j=i+1;while(j<n&&text[j]!==c&&text[j]!=='\n'){if(text[j]==='$')j++;j++;}if(text[j]!==c){bad("The string has no end: "+c+' expected','C0189',j-i);put('str',j,{val:text.slice(i+1,j)});continue;}const raw=text.slice(i+1,j);put('str',j+1,{val:raw.replace(/\$(\$|'|"|[lLnNpPrRtT]|[0-9A-Fa-f]{2})/g,(_,x)=>/^[0-9A-Fa-f]{2}$/.test(x)?String.fromCharCode(parseInt(x,16)):{l:'\n',n:'\r\n',p:'\f',r:'\r',t:'\t'}[x.toLowerCase()]||x),wide:c==='"'});continue;}
   if((m=TIMES.exec(r))){const x=/^[0-9a-z_.]*/i.exec(r.slice(m[0].length))[0],ms=X.readDuration(x),long=/^L/i.test(m[1]);if(ms===null)bad("'"+m[0]+x+"' is not a valid time",'C0002',m[0].length+x.length);put('lit',i+m[0].length+x.length,{val:ms===null?0:long?Math.round(ms*1e6):Math.trunc(ms),type:long?X.T.LTIME:X.T.TIME});continue;}
   if((m=DATES.exec(r))){const k=m[1].toUpperCase(),name=k==='D'?'DATE':k==='TIME_OF_DAY'?'TOD':k==='DATE_AND_TIME'?'DT':k,x=(name==='DATE'?/^[\d-]*/:name==='TOD'?/^[\d:.]*/:/^[\d:.-]*/).exec(r.slice(m[0].length))[0],v=X.parse(name+'#'+x,X.T[name]);if(v.err)bad("'"+m[0]+x+"' is not a valid "+X.T[name].name,'C0002',m[0].length+x.length);put('lit',i+m[0].length+x.length,{val:v.v??0,type:X.T[name]});continue;}
   if((m=PREFIX.exec(r))&&/^-?[0-9A-F]|^TRUE|^FALSE/i.test(r.slice(m[0].length))){const t=X.elem(m[0].slice(0,-1).toUpperCase()),x=/^-?(?:TRUE|FALSE|(?:\d+#)?[0-9A-F_]+(?:\.\d+)?(?:E[+-]?\d+)?)/i.exec(r.slice(m[0].length))[0],v=X.parse(x,t);if(v.err)bad(/fit/.test(v.err)?"Constant '"+x+"' too large for type '"+t.name+"'":"'"+m[0]+x+"' is not a valid constant",/fit/.test(v.err)?'C0001':'C0002',m[0].length+x.length);put('lit',i+m[0].length+x.length,{val:v.v??0,type:t,typed:true});continue;}
   if((m=/^(2|8|16)#[0-9A-F_]+/i.exec(r))){const [b,d]=m[0].split('#'),v=parseInt(d.replace(/_/g,''),+b);if(+b<16&&!(+b===2?/^[01_]+$/:/^[0-7_]+$/).test(d))bad("'"+m[0]+"' is not a valid constant",'C0002',m[0].length);put('num',i+m[0].length,{val:v||0,radix:+b});continue;}
   if((m=/^\d[\d_]*(\.(?!\.)\d[\d_]*)?(E[+-]?\d+)?/i.exec(r))){const real=m[1]!==undefined||m[2]!==undefined;put('num',i+m[0].length,{val:+m[0].replace(/_/g,''),real});continue;}
   if((m=/^%([IQM])([XBWDL])?(\*|\d+(?:\.\d+)*)/i.exec(r))){put('addr',i+m[0].length,{area:m[1].toUpperCase(),size:(m[2]||'X').toUpperCase(),at:m[3]});continue;}
   if((m=/^([SR])=(?!=)/i.exec(r))&&/\s/.test(text[i-1]||'')&&['id'].includes(out.at(-1)?.t)||(m&&/^[\])]$/.test(out.at(-1)?.v||''))){if(m&&/^[SR]=/i.test(r)){put('op',i+2,{v:r.slice(0,2).toUpperCase()});out.at(-1).v=r.slice(0,2).toUpperCase();continue;}}
   if((m=/^REF=/i.exec(r))){put('op',i+4);out.at(-1).v='REF=';continue;}
   if((m=/^[A-Za-z_]\w*/.exec(r))){const u=m[0].toUpperCase();put('id',i+m[0].length,{u,key:KEY.has(u)});if(/__/.test(m[0])&&!/^__/.test(m[0]))errs.push({code:'',text:"'"+m[0]+"' is no valid identifier: two underscores in a row",row,col:i-start+1-m[0].length,len:m[0].length});continue;}
   if((m=/^(:=|=>|<=|>=|<>|\.\.|[-+*/()[\],;:.^&<>=#@])/.exec(r))){put('op',i+m[0].length);continue;}
   bad("Unexpected character '"+c+"'");i++;
  }
  out.push({t:'end',v:'',a:n,b:n,row,col:n-start+1});return {toks:out,errs};
 }
 // ---- Reader ----
 function reader(text){
  const {toks,errs}=lex(text),list=toks.filter(t=>t.t!=='cmt'&&t.t!=='prag'),pragmas=toks.filter(t=>t.t==='prag');let p=0;
  const R={errs,pragmas,all:toks,get cur(){return list[p];},peek:(k=1)=>list[Math.min(p+k,list.length-1)],last:()=>list[Math.max(0,p-1)],
   is:v=>{const t=list[p];return t.t==='op'?t.v===v:t.t==='id'&&t.key&&t.u===v;},isId:()=>list[p].t==='id'&&!list[p].key,next(){return list[p<list.length-1?p++:p];},
   take(v){if(R.is(v)){R.next();return true;}return false;},
   err(msg,code='C0009',t=list[p]){if(!errs.some(e=>e.row===t.row&&e.col===t.col))errs.push({code,text:msg,row:t.row,col:t.col,len:Math.max(1,t.b-t.a)});return null;},
   name:t=>(t||list[p]).t==='end'?'end of the text':(t||list[p]).v,
   // A missing ; or word is reported where the line before it ends, like the real compiler marks it.
   want(v){if(R.take(v))return true;R.err("'"+v+"' expected instead of '"+R.name()+"'",'C0189');return false;},
   skip(...ends){let n=0;while(R.cur.t!=='end'&&!ends.some(e=>R.is(e))){R.next();n++;}return n;},pos:()=>p,back:k=>{p=k;}};
  return R;
 }
 const at=(t,o)=>({...o,row:t.row,col:t.col,a:t.a,b:t.b});
 // ---- Expressions ----
 const LEVEL=[['OR','OR_ELSE'],['XOR'],['AND','&','AND_THEN'],['=','<>'],['<','>','<=','>='],['+','-'],['*','/','MOD']];
 function expr(R,l=0){
  if(l===LEVEL.length)return unary(R);let a=expr(R,l+1);if(!a)return null;
  for(;;){const o=LEVEL[l].find(x=>R.is(x));if(!o)return a;const t=R.next(),b=expr(R,l+1);if(!b)return null;a={k:'bin',op:o==='&'?'AND':o,l:a,r:b,row:t.row,col:t.col,a:a.a,b:b.b};}
 }
 function unary(R){const t=R.cur;if(R.is('-')||R.is('NOT')||R.is('+')){R.next();const x=unary(R);return x&&{k:'un',op:t.t==='id'?'NOT':t.v,x,row:t.row,col:t.col,a:t.a,b:x.b};}return postfix(R);}
 function call(R,f,o){
  const args=[];if(!R.is(')'))for(;;){const t=R.cur;if(t.t==='id'&&!t.key&&R.peek().t==='op'&&[':=','=>'].includes(R.peek().v)){R.next();const out=R.next().v==='=>';const e=R.is(',')||R.is(')')?null:expr(R);if(!e&&!(R.is(',')||R.is(')')))return null;args.push(at(t,{name:t.v,out,e}));}
   else if(R.is('NOT')&&R.peek().t==='id'&&R.peek(2).v==='=>'){R.next();const id=R.next();R.next();const e=expr(R);if(!e)return null;args.push(at(id,{name:id.v,out:true,neg:true,e}));}else{const e=expr(R);if(!e)return null;args.push(at(t,{name:null,e}));}if(!R.take(','))break;}
  const e=R.cur;if(!R.want(')'))return null;return {k:'call',f,args,...o,b:e.b};
 }
 function postfix(R){
  let x=primary(R);if(!x)return null;
  for(;;){const t=R.cur;
   if(R.take('.')){const n=R.cur;if(n.t==='num'&&!n.real){R.next();x={k:'bit',x,n:n.val,row:n.row,col:n.col,a:x.a,b:n.b};}else if(n.t==='id'){R.next();x={k:'mem',x,n:n.v,row:n.row,col:n.col,a:x.a,b:n.b,na:n.a};}else return R.err("Identifier expected instead of '"+R.name()+"'",'C0009');}
   else if(R.take('[')){const ix=[];do{const e=expr(R);if(!e)return null;ix.push(e);}while(R.take(','));const e=R.cur;if(!R.want(']'))return null;x={k:'idx',x,ix,row:t.row,col:t.col,a:x.a,b:e.b};}
   else if(R.take('^'))x={k:'deref',x,row:t.row,col:t.col,a:x.a,b:t.b};
   else if(R.is('(')&&['id','mem','idx','deref'].includes(x.k)){R.next();x=call(R,x,{row:x.row,col:x.col,a:x.a});if(!x)return null;}else return x;}
 }
 function primary(R){
  const t=R.cur;
  if(t.t==='num'){R.next();return at(t,{k:'num',v:t.val,real:!!t.real,radix:t.radix});}if(t.t==='lit'){R.next();return at(t,{k:'lit',v:t.val,type:t.type});}if(t.t==='str'){R.next();return at(t,{k:'str',v:t.val,wide:t.wide});}if(t.t==='addr'){R.next();return at(t,{k:'addr',area:t.area,size:t.size,at:t.at,text:t.v});}
  if(R.is('TRUE')||R.is('FALSE')){R.next();return at(t,{k:'bool',v:t.u==='TRUE'});}
  if(R.take('(')){const e=expr(R);if(!e)return null;const z=R.cur;return R.want(')')?{...e,par:true,a:t.a,b:z.b}:null;}
  if(t.t==='id'&&(!t.key||['AND','OR','XOR','NOT','MOD'].includes(t.u)&&R.peek().v==='(')){R.next();if(R.is('#')){R.next();const n=R.cur;if(n.t!=='id')return R.err("Identifier expected instead of '"+R.name()+"'");R.next();return at(t,{k:'mem',x:at(t,{k:'id',n:t.v}),n:n.v,b:n.b,na:n.a});}return at(t,{k:'id',n:t.v});}
  return R.err("Expression expected instead of '"+R.name()+"'",'C0007');
 }
 // ---- Statements ----
 const ENDS=['END_IF','ELSE','ELSIF','END_CASE','END_FOR','END_WHILE','END_REPEAT','UNTIL'];
 function block(R,ends,inCase){
  const out=[];while(R.cur.t!=='end'&&!ends.some(e=>R.is(e))){if(inCase&&caseLabel(R))break;const k=R.pos(),s=statement(R);if(s)out.push(s);else if(R.pos()===k){if(ENDS.some(e=>R.is(e))){R.err("Unexpected token '"+R.name()+"' found");R.next();R.take(';');}else R.next();}}return out;
 }
 function caseLabel(R){const k=R.pos();let n=0;while(n++<60){const t=R.cur;if(t.t==='end'||R.is(';')||R.is(':=')||R.is('('))break;if(R.is(':')){R.back(k);return n>1;}if(t.t==='id'&&t.key&&t.u!=='TRUE'&&t.u!=='FALSE')break;R.next();}R.back(k);return false;}
 // After an error: go on behind the next ;, but not past the end of a block.
 function recover(R){while(R.cur.t!=='end'&&!R.is(';')&&!ENDS.some(e=>R.is(e)))R.next();R.take(';');return null;}
 const close=(R,w)=>{const l=R.last();if(R.take(w)){R.take(';');return;}R.err("'"+w+"' expected instead of '"+R.name()+"'",'C0189');void l;};
 function statement(R){
  const t=R.cur;if(R.take(';'))return null;
  if(R.take('IF')){const br=[];let other=null,c=expr(R);if(!c)R.skip('THEN',';');R.want('THEN');br.push({c,b:block(R,['ELSIF','ELSE','END_IF']),row:t.row});for(;;){const e=R.cur;if(R.take('ELSIF')){c=expr(R);if(!c)R.skip('THEN',';');R.want('THEN');br.push({c,b:block(R,['ELSIF','ELSE','END_IF']),row:e.row});}else if(R.take('ELSE'))other=block(R,['END_IF']);else break;}close(R,'END_IF');return at(t,{k:'if',br,other,b:R.last().b});}
  if(R.take('CASE')){const x=expr(R);if(!x)R.skip('OF',';');R.want('OF');const br=[];let other=null;while(R.cur.t!=='end'&&!R.is('END_CASE')){if(R.take('ELSE')){R.take(':');other=block(R,['END_CASE']);break;}const at0=R.cur,labels=[];do{const a=expr(R,5);if(!a)break;let b=null;if(R.take('..'))b=expr(R,5);labels.push([a,b]);}while(R.take(','));if(!R.want(':')){R.skip(':','END_CASE');R.take(':');}br.push({labels,b:block(R,['ELSE','END_CASE'],true),row:at0.row});}close(R,'END_CASE');return at(t,{k:'case',x,br,other,b:R.last().b});}
  if(R.take('FOR')){const v=postfix(R);R.want(':=');const from=expr(R);R.want('TO');const to=expr(R),by=R.take('BY')?expr(R):null;R.want('DO');const b=block(R,['END_FOR']);close(R,'END_FOR');return at(t,{k:'for',v,from,to,by,body:b,b:R.last().b});}
  if(R.take('WHILE')){const c=expr(R);R.want('DO');const b=block(R,['END_WHILE']);close(R,'END_WHILE');return at(t,{k:'while',c,body:b,b:R.last().b});}
  if(R.take('REPEAT')){const b=block(R,['UNTIL','END_REPEAT']);R.want('UNTIL');const c=expr(R);R.take(';');close(R,'END_REPEAT');return at(t,{k:'repeat',c,body:b,b:R.last().b});}
  for(const w of ['EXIT','CONTINUE','RETURN'])if(R.take(w)){R.want(';');return at(t,{k:w.toLowerCase()});}
  if(R.is('JMP')){R.err('JMP is not part of this simulator. Use IF, CASE or RETURN.','C0009');return recover(R);}
  if(ENDS.some(e=>R.is(e)))return null;
  const x=t.t==='id'&&!t.key||t.t==='addr'||t.t==='op'&&t.v==='('||t.t==='num'||t.t==='lit'||t.t==='str'?expr(R):R.err("Unexpected token '"+R.name()+"' found");if(!x)return recover(R);
  for(const o of [':=','S=','R=','REF='])if(R.is(o)){R.next();const chain=[x];let e=expr(R);while(e&&o===':='&&R.take(':=')){chain.push(e);e=expr(R);}if(!e)return recover(R);end(R);return at(t,{k:'set',op:o,to:chain,e,b:e.b});}
  if(x.k==='call'){end(R);return at(t,{k:'do',x,b:x.b});}
  if(R.is(';')){R.next();return at(t,{k:'none',x,b:x.b});}
  R.err("';' or ':=' expected instead of '"+R.name()+"'",'C0189');return recover(R);
 }
 function end(R){if(R.take(';'))return;const l=R.last();R.err("';' expected instead of '"+R.name()+"'",'C0189',{...R.cur,row:R.cur.row,col:R.cur.col});void l;if(!R.cur.t||R.cur.row===l.row)recover(R);}
 function body(text){const R=reader(text),list=block(R,[]);return {list,errs:R.errs,toks:R.all};}
 // One expression alone: an operand of a network, a condition of a transition, a watch entry.
 function single(text){const R=reader(text);if(R.cur.t==='end')return {e:null,errs:R.errs,toks:R.all};const e=expr(R);if(e&&R.cur.t!=='end')R.err("Unexpected token '"+R.name()+"' found");return {e,errs:R.errs,toks:R.all};}
 // ---- Declarations ----
 // A type as written: {k:'name'|'array'|'string'|'pointer'|'reference'|'range'}
 function typeOf(R){
  const t=R.cur;
  if(R.take('ARRAY')){if(!R.want('['))return null;const dims=[];do{if(R.is('*')){R.next();dims.push(null);continue;}const a=expr(R);if(!a||!R.want('..'))return null;const b=expr(R);if(!b)return null;dims.push([a,b]);}while(R.take(','));if(!R.want(']')||!R.want('OF'))return null;const of=typeOf(R);return of&&at(t,{k:'array',dims,of});}
  if(R.is('POINTER')||R.is('REFERENCE')){const k=R.next().u.toLowerCase();if(!R.want('TO'))return null;const of=typeOf(R);return of&&at(t,{k,of});}
  if(t.t!=='id'||t.key)return R.err("Type expected instead of '"+R.name()+"'",'C0009');R.next();let n=t.v,b=t.b;while(R.is('.')){R.next();const q=R.cur;if(q.t!=='id')return R.err("Identifier expected instead of '"+R.name()+"'");n+='.'+q.v;b=q.b;R.next();}
  if(/^W?STRING$/i.test(n)&&(R.is('(')||R.is('['))){const c=R.next().v==='('?')':']',e=expr(R);if(!e||!R.want(c))return null;return at(t,{k:'string',wide:/^W/i.test(n),n:e});}
  if(R.is('(')&&TYPES.has(n.toUpperCase())){R.next();const lo=expr(R);if(!lo||!R.want('..'))return null;const hi=expr(R);if(!hi||!R.want(')'))return null;return at(t,{k:'range',n,lo,hi});}
  const o=at(t,{k:'name',n,b});if(R.is('(')&&!TYPES.has(n.toUpperCase())){R.next();const c=call(R,null,{});if(c)o.fbInit=c.args;}return o;
 }
 // Start values: an expression, [1, 2, 3(0)] or (a := 1, b := 2)
 function init(R){
  const t=R.cur;if(R.is('[')){R.next();const list=[];if(!R.is(']'))do{const k=R.pos(),n=R.cur;if(n.t==='num'&&R.peek().v==='('){R.next();R.next();const e=init(R);if(!e||!R.want(')'))return null;list.push({n:n.val,e});}else{R.back(k);const e=init(R);if(!e)return null;list.push({n:1,e});}}while(R.take(','));return R.want(']')?at(t,{k:'arr',list}):null;}
  if(R.is('(')&&R.peek().t==='id'&&R.peek(2).v===':='){R.next();const f=[];do{const n=R.cur;if(n.t!=='id')return R.err("Identifier expected instead of '"+R.name()+"'");R.next();if(!R.want(':='))return null;const e=init(R);if(!e)return null;f.push(at(n,{n:n.v,e}));}while(R.take(','));return R.want(')')?at(t,{k:'rec',f}):null;}
  return expr(R);
 }
 // The lines of one VAR … END_VAR part. Comments behind a line go with its variables.
 function section(R,kind,out,flags,until='END_VAR'){
  while(R.cur.t!=='end'&&!R.is(until)){
   if(R.cur.t==='id'&&R.cur.key&&/^(VAR|END_|PROGRAM|FUNCTION|TYPE)/.test(R.cur.u)){R.err("'"+until+"' expected instead of '"+(R.cur.t==='end'?'':R.name())+"'",'C0006');return;}
   const names=[];let ok=true;for(;;){const t=R.cur;if(t.t!=='id'){R.err("Identifier expected instead of '"+R.name()+"'");ok=false;break;}if(t.key||TYPES.has(t.u)||OPS.has(t.u)&&t.u!=='MOVE'){R.err("Identifier expected instead of '"+t.v+"'");ok=false;break;}R.next();names.push(t);if(!R.take(','))break;}
   let addr=null,type=null,ini=null;if(ok&&R.take('AT')){const a=R.cur;if(a.t!=='addr'){R.err("Address expected instead of '"+R.name()+"'");ok=false;}else{R.next();addr={area:a.area,size:a.size,at:a.at,text:a.v,row:a.row,col:a.col,a:a.a,b:a.b};}}
   if(ok&&!R.take(':')){R.err("',, AT or :' expected instead of '"+R.name()+"'",'C0006');ok=false;}if(ok)ok=!!(type=typeOf(R));if(ok&&R.take(':='))ok=!!(ini=init(R));
   const last=R.last();if(ok&&!R.take(';')){R.err("';' expected instead of '"+R.name()+"'",'C0189');if(R.cur.row===last.row)ok=false;}if(!ok){while(R.cur.t!=='end'&&!R.is(';')&&!R.is(until))R.next();R.take(';');if(!type)continue;}
   for(const n of names)out.push({name:n.v,key:n.u,kind,...flags,addr,type,init:ini,row:n.row,col:n.col,a:n.a,b:n.b,endRow:R.last().row});
  }
  if(!R.take(until))R.err("'"+until+"' expected instead of '"+(R.cur.t==='end'?'':R.name())+"'",'C0006');
 }
 const SECTIONS={VAR:'local',VAR_INPUT:'input',VAR_OUTPUT:'output',VAR_IN_OUT:'inout',VAR_GLOBAL:'global',VAR_TEMP:'temp',VAR_STAT:'stat',VAR_INST:'inst',VAR_EXTERNAL:'external'};
 // Reads the upper half of an editor. Gives {kind,name,ret,ext,vars} or {kind:'type',…} or {kind:'gvl',vars}.
 function decl(text){
  const R=reader(text),d={kind:'',name:'',ret:null,vars:[],attrs:R.pragmas.map(p=>/^\{\s*attribute\s+'([^']+)'/i.exec(p.v)?.[1]).filter(Boolean)},t=R.cur;
  const id=()=>{const n=R.cur;if(n.t!=='id'||n.key){R.err("Identifier expected instead of '"+R.name()+"'");return '';}R.next();d.at=at(n,{});return n.v;};
  for(const [w,k]of [['PROGRAM','program'],['FUNCTION_BLOCK','fb'],['FUNCTION','function'],['METHOD','method'],['INTERFACE','interface'],['PROPERTY','property']])if(!d.kind&&R.take(w)){d.kind=k;while(['ABSTRACT','FINAL','PUBLIC','PRIVATE','PROTECTED','INTERNAL'].some(x=>R.take(x)));d.name=id();if(R.take('EXTENDS')){d.ext=typeOf(R);while(R.take(','))typeOf(R);}if(R.take('IMPLEMENTS'))do{typeOf(R);}while(R.take(','));if(R.take(':')){d.ret=typeOf(R);}R.take(';');}
  if(!d.kind&&R.take('TYPE')){
   d.kind='type';d.name=id();if(R.take('EXTENDS'))d.ext=typeOf(R);R.want(':');
   if(R.is('STRUCT')||R.is('UNION')){const u=R.next().u;d.form=u==='UNION'?'union':'struct';d.fields=[];section(R,'field',d.fields,{},'END_'+u);R.take(';');}
   else if(R.is('(')){R.next();d.form='enum';d.values=[];if(!R.is(')'))do{const n=R.cur;if(n.t!=='id'||n.key){R.err("Identifier expected instead of '"+R.name()+"'");R.skip(',',')');continue;}R.next();d.values.push(at(n,{n:n.v,e:R.take(':=')?expr(R):null}));}while(R.take(','));R.want(')');if(!R.is(';')&&!R.is(':='))d.base=typeOf(R);if(R.take(':='))d.def=expr(R);R.want(';');}
   else{d.form='alias';d.type=typeOf(R);if(R.take(':='))d.def=init(R);R.want(';');}
   R.want('END_TYPE');return finish();
  }
  while(R.cur.t!=='end'){const s=R.cur;if(s.t==='id'&&SECTIONS[s.u]){R.next();const f={};for(;;){if(R.take('CONSTANT'))f.constant=true;else if(R.take('RETAIN'))f.retain=true;else if(R.take('PERSISTENT'))f.persistent=f.retain=true;else break;}section(R,SECTIONS[s.u],d.vars,f);if(!d.kind&&s.u==='VAR_GLOBAL')d.kind='gvl';}else{R.err(d.kind?"Unexpected token '"+R.name()+"' found":"PROGRAM, FUNCTION, FUNCTION_BLOCK, TYPE or VAR_GLOBAL expected instead of '"+R.name()+"'");R.next();while(R.cur.t!=='end'&&!SECTIONS[R.cur.u])R.next();}}
  function finish(){
   // Comments: the one behind a declaration, else the one above it.
   const cm=R.all.filter(x=>x.t==='cmt').map(x=>({row:x.row,end:x.row+(x.v.match(/\n/g)||[]).length,col:x.col,t:x.v.replace(/^\(\*|\*\)$|^\/\/+/g,'').trim()}));for(const v of [...d.vars,...(d.fields||[]),...(d.values||[])])v.note=(cm.find(c=>c.row===(v.endRow||v.row)&&c.col>v.col)||cm.find(c=>c.end===v.row-1&&!R.all.some(q=>q.t!=='cmt'&&q.row===c.row)))?.t||'';
   const seen=new Map();for(const v of [...d.vars,...(d.fields||[]),...(d.values||[])]){const k=(v.key||v.n.toUpperCase());if(seen.has(k))R.errs.push({code:'C0142',text:"The name '"+(v.name||v.n)+"' is already used in this declaration",row:v.row,col:v.col,len:(v.name||v.n).length});seen.set(k,1);}d.head=t;return {...d,errs:R.errs,toks:R.all};
  }
  return finish();
 }
 return {lex,body,single,decl,KEY,TYPES,OPS};
})();
if(typeof module!=='undefined')module.exports=QxParse;

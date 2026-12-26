// Expression blocks (XPB, XPI, XPR): reads the text, finds its inputs and works out the value.
// Names that start with an uppercase letter are analog inputs, lowercase names are binary inputs.
const EboExpr=(()=>{
 const FUNCS={ABS:Math.abs,INT:Math.trunc,SQRT:Math.sqrt,EXP:Math.exp,LN:Math.log,LOG:Math.log10,SIN:Math.sin,COS:Math.cos,TAN:Math.tan,ASIN:Math.asin,ACOS:Math.acos,ATAN:Math.atan};
 const LIMIT=500,cache=new Map();
 class ExprError extends Error{constructor(text,at){super(text);this.at=at;}}
 function lex(text){
  const out=[],re=/\s+|(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+)|([A-Za-z][A-Za-z0-9_]*)|(\*\*|<=|>=|<>|!=|==|[-+*\/%()?:<>=!&|^,])/y;
  while(re.lastIndex<text.length){
   const at=re.lastIndex,m=re.exec(text);if(!m)throw new ExprError('“'+text[at]+'” isn’t allowed in an expression.',at);
   if(m[1]!==undefined)out.push({t:'n',v:Number(m[1]),at});else if(m[2])out.push({t:'id',v:m[2],at});else if(m[3])out.push({t:'op',v:m[3],at});
  }
  out.push({t:'end',v:'the end',at:text.length});return out;
 }
 // Weakest first. Two-character forms that mean the same are folded into one.
 const LEVELS=[['|'],['^'],['&'],['=','<>'],['<','>','<=','>='],['+','-'],['*','/','%']],SAME={'==':'=','!=':'<>'};
 function parse(text){
  if(cache.has(text))return cache.get(text);
  const names=new Set();let result;
  try{
   if(!text.trim())throw new ExprError('The expression is empty.',0);
   if(text.length>=LIMIT)throw new ExprError('The text is too long. It must have less than '+LIMIT+' characters.',LIMIT);
   const toks=lex(text);let k=0;
   const peek=v=>toks[k].t==='op'&&(SAME[toks[k].v]||toks[k].v)===v,need=v=>{if(!peek(v))throw new ExprError('Expected “'+v+'” before '+(toks[k].t==='end'?'the end':'“'+toks[k].v+'”')+'.',toks[k].at);k++;};
   const ternary=()=>{const c=level(0);if(!peek('?'))return c;k++;const a=ternary();need(':');const b=ternary();return {op:'?',c,a,b};};
   const level=n=>{if(n===LEVELS.length)return unary();let a=level(n+1);for(;;){const op=LEVELS[n].find(peek);if(!op)return a;k++;a={op,a,b:level(n+1)};}};
   const unary=()=>{if(peek('!')){k++;return {op:'!',a:unary()};}if(peek('-')){k++;return {op:'neg',a:unary()};}if(peek('+')){k++;return unary();}return power();};
   const power=()=>{const a=atom();if(!peek('**'))return a;k++;return {op:'**',a,b:unary()};};
   const atom=()=>{
    const t=toks[k];
    if(t.t==='n'){k++;return {n:t.v};}
    if(t.t==='id'){k++;if(peek('(')){const f=FUNCS[t.v.toUpperCase()];if(!f)throw new ExprError('There is no function “'+t.v+'”.',t.at);k++;const a=ternary();need(')');return {f,a};}names.add(t.v);return {id:t.v};}
    if(peek('(')){k++;const a=ternary();need(')');return a;}
    throw new ExprError(t.t==='end'?'The expression ends too early.':'“'+t.v+'” is in the wrong place.',t.at);
   };
   const tree=ternary();if(toks[k].t!=='end')throw new ExprError('“'+toks[k].v+'” is in the wrong place.',toks[k].at);
   result={tree,names:[...names].sort((a,b)=>a<b?-1:1),error:null};
  }catch(e){if(!(e instanceof ExprError))throw e;result={tree:null,names:[...names].sort((a,b)=>a<b?-1:1),error:e.message,at:e.at};}
  if(cache.size>400)cache.clear();cache.set(text,result);return result;
 }
 const bits=(op,a,b)=>{const x=Math.trunc(a),y=Math.trunc(b);return op==='&'?x&y:op==='|'?x|y:x^y;};
 function value(t,vars){
  if(t.n!==undefined)return t.n;if(t.id)return vars[t.id]??0;if(t.f)return t.f(value(t.a,vars));
  if(t.op==='?')return value(t.c,vars)?value(t.a,vars):value(t.b,vars);
  const a=value(t.a,vars);if(t.op==='!')return a?0:1;if(t.op==='neg')return -a;
  const b=value(t.b,vars);
  switch(t.op){case'+':return a+b;case'-':return a-b;case'*':return a*b;case'/':return b===0?0:a/b;case'%':return Math.trunc(b)===0?0:Math.trunc(a)%Math.trunc(b);case'**':return a**b;case'=':return a===b?1:0;case'<>':return a!==b?1:0;case'<':return a<b?1:0;case'>':return a>b?1:0;case'<=':return a<=b?1:0;case'>=':return a>=b?1:0;default:return bits(t.op,a,b);}
 }
 const typeOf=name=>/^[A-Z]/.test(name)?'A':'B';
 return {parse,typeOf,LIMIT,FUNCS:Object.keys(FUNCS),run:(text,vars)=>{const p=parse(text);if(!p.tree)return 0;const v=value(p.tree,vars);return Number.isFinite(v)?v:0;}};
})();

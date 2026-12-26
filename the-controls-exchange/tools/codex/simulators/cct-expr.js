// Equations: the text of the Expression blocks, and the conditions of the state machines. One small reader for both.
const CCTExpr=(()=>{
 const FN={ABS:Math.abs,SQRT:Math.sqrt,COS:Math.cos,SIN:Math.sin,TAN:Math.tan,ACOS:Math.acos,ASIN:Math.asin,ATAN:Math.atan,LOG:Math.log,LOG10:Math.log10,EXP:Math.exp},WORDS=['AND','OR','XOR','NOT','TRUE','FALSE',...Object.keys(FN)],TAIL=['isResponding','isReliable','Increased','Decreased'];
 // env: {name:{t,set}} the inputs that the text may use. In a condition, names stand in square brackets.
 function parse(text,env){
  const toks=[],re=/\s*(?:(\[[^\]]+\])|("[^"]*")|(\d+(?:\.\d+)?|\.\d+)|(<=|>=|!=|[=<>+\-*/^()])|([A-Za-z_][\w'.-]*(?: (?!AND\b|OR\b|XOR\b|NOT\b|isRes|isRel|Incr|Decr)[A-Za-z][\w'.-]*)*))/y;let at=0;const fail=m=>{throw Error(m);};
  try{
   const s=text.trim();if(!s)fail('The expression is empty.');while(at<s.length){re.lastIndex=at;const m=re.exec(s);if(!m)fail(`"${s.slice(at).trim()[0]}" cannot be read.`);at=re.lastIndex;if(m[1])toks.push(['name',m[1].slice(1,-1)]);else if(m[2])toks.push(['word',m[2].slice(1,-1)]);else if(m[3])toks.push(['num',+m[3]]);else if(m[4])toks.push([m[4]]);else for(const w of split(m[5]))toks.push(w);while(/\s/.test(s[at]||''))at++;}
   const r=or();if(toks.length)fail(`"${show(toks[0])}" was not expected here.`);return {run:r.run,type:r.t,bad:''};
  }catch(e){return {bad:e.message,run:()=>NaN,type:''};}
  function split(w){const out=[];let rest=w;while(rest){const first=rest.split(' ')[0];if(WORDS.includes(first)){out.push([first]);rest=rest.slice(first.length+1);continue;}if(TAIL.includes(first)){out.push(['tail',first]);rest=rest.slice(first.length+1);continue;}if(env[rest]){out.push(['name',rest]);break;}if(env[first]){out.push(['name',first]);rest=rest.slice(first.length+1);continue;}out.push(['word',rest]);break;}return out;}
  function show(t){return String(t[1]??t[0]);}
  function is(...k){return toks.length&&k.includes(toks[0][0]);}
  function bool(x,op){if(x.t!=='b')fail(`${op} needs a Boolean on both sides.`);return x;}
  function num(x,op){if(x.t!=='f')fail(`${op} needs a number on both sides.`);return x;}
  function or(){let a=and();while(is('OR','XOR')){const op=toks.shift()[0],l=bool(a,op),r=bool(and(),op);a={t:'b',run:op==='OR'?v=>l.run(v)||r.run(v):v=>l.run(v)!==r.run(v)};}return a;}
  function and(){let a=not();while(is('AND')){toks.shift();const l=bool(a,'AND'),r=bool(not(),'AND');a={t:'b',run:v=>l.run(v)&&r.run(v)};}return a;}
  function not(){if(is('NOT')){toks.shift();const a=bool(not(),'NOT');return {t:'b',run:v=>!a.run(v)};}return cmp();}
  function cmp(){const a=sum();if(!is('=','!=','<','>','<=','>='))return a;const op=toks.shift()[0];
   if(a.t==='e'||is('word')){if(is('word')){const w=toks.shift()[1],k=(CCT.sets[a.set]?.[1]||[]).indexOf(w);if(k<0)fail(`${w} is not a state of this input.`);return {t:'b',run:v=>op==='='?a.run(v)===k:a.run(v)!==k};}}
   const b=sum();if(a.t!==b.t)fail('Both sides of a comparison need the same type.');if(a.t!=='f'&&op!=='='&&op!=='!=')fail(`${op} compares numbers only.`);
   const eq=(x,y)=>a.t==='f'?Math.abs(x-y)<=.01:x===y;return {t:'b',run:v=>{const x=a.run(v),y=b.run(v);return op==='='?eq(x,y):op==='!='?!eq(x,y):op==='<'?x<y:op==='>'?x>y:op==='<='?x<y||eq(x,y):x>y||eq(x,y);}};}
  function sum(){let a=mul();while(is('+','-')){const op=toks.shift()[0],l=num(a,op),r=num(mul(),op);a={t:'f',run:op==='+'?v=>l.run(v)+r.run(v):v=>l.run(v)-r.run(v)};}return a;}
  function mul(){let a=pow();while(is('*','/')){const op=toks.shift()[0],l=num(a,op),r=num(pow(),op);a={t:'f',run:op==='*'?v=>l.run(v)*r.run(v):v=>l.run(v)/r.run(v)};}return a;}
  function pow(){const a=unit();if(is('^')){toks.shift();const l=num(a,'^'),r=num(pow(),'^');return {t:'f',run:v=>l.run(v)**r.run(v)};}return a;}
  function unit(){
   if(!toks.length)fail('The expression ends too soon.');const [k,x]=toks.shift();if(k==='(' ){const a=or();if(!is(')'))fail('A closing parenthesis is missing.');toks.shift();return a;}if(k==='-'){const a=num(unit(),'-');return {t:'f',run:v=>-a.run(v)};}
   if(k==='num')return {t:'f',run:()=>x};if(k==='TRUE'||k==='FALSE')return {t:'b',run:()=>k==='TRUE'};if(FN[k]){const a=num(unit(),k);return {t:'f',run:v=>FN[k](a.run(v))};}
   if(k==='name'){const p=env[x];if(!p)fail(`${x} is not an input of this block.`);if(is('tail')){const w=toks.shift()[1];return {t:'b',run:v=>v(x,w)};}return {t:p.t,set:p.set,run:v=>v(x)};}
   if(k==='word')fail(`${x} is not an input of this block.`);fail(`"${show([k,x])}" was not expected here.`);
  }
 }
 const cache=new Map(),cached=(text,env)=>{const key=text+'|'+Object.entries(env).map(([n,p])=>n+p.t+(p.set||'')).join();let r=cache.get(key);if(!r){r=parse(text,env);if(cache.size>500)cache.clear();cache.set(key,r);}return r;};
 const envOf=b=>Object.fromEntries(CCTEngine.insOf(b).map(p=>[p.name,p]));
 return {parse,cached,envOf,FN,WORDS};
})();

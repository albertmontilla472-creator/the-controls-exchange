// Script (Plain English): reads the text, checks it, colors it and runs it one scan at a time.
const EboScript=(()=>{
 const set=s=>new Set(s.split(' ')),fr=Math.fround;
 const KEY=set('numeric string datetime function arg input output public line goto go if then else elseif endif for step next while endwhile repeat until select case endselect break continue return stop wait delay set let turn open close shut modulate');
 const OPW=set('is are to and or not less greater than equal equals above below between thru through in either mod does');
 const NAMES='Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '),MONTHS='January February March April May June July August September October November December'.split(' ');
 const CONST={true:1,false:0,on:1,off:0,yes:1,no:0,pi:Math.PI};NAMES.forEach((n,k)=>CONST[n.toLowerCase()]=k+1);MONTHS.forEach((n,k)=>CONST[n.toLowerCase()]=k+1);
 const dayOfYear=d=>Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,1))/864e5)+1;
 const SYS={date:['D',(c)=>c.now],hour:['N',c=>c.d.getHours()],minute:['N',c=>c.d.getMinutes()],second:['N',c=>c.d.getSeconds()],month:['N',c=>c.d.getMonth()+1],year:['N',c=>c.d.getFullYear()],weekday:['N',c=>c.d.getDay()+1],dayofmonth:['N',c=>c.d.getDate()],dayofyear:['N',c=>dayOfYear(c.d)],hourofday:['N',c=>c.d.getHours()],timeofday:['N',c=>c.d.getHours()*60+c.d.getMinutes()],
  ts:['N',c=>Math.floor(c.on)],tm:['N',c=>Math.floor(c.on/60)],th:['N',c=>Math.floor(c.on/3600)],td:['N',c=>Math.floor(c.on/86400)],scan:['N',c=>c.scan]};
 SYS.tod=SYS.timeofday;SYS.wkd=SYS.weekday;SYS.dom=SYS.dayofmonth;SYS.doy=SYS.dayofyear;SYS.hod=SYS.hourofday;
 const UNIT={second:1000,minute:60000,hour:3600000,day:864e5};
 class Halt extends Error{}
 const num=(f,n=1,m=n)=>({f,n,m,t:'N'}),bad=(text)=>{throw new Halt(text);};
 const FN={abs:num(Math.abs),round:num(v=>Math.sign(v)*Math.round(Math.abs(v))),truncate:num(Math.trunc),sqrt:num(v=>v<0?bad('Square root of a negative number'):Math.sqrt(v)),exp:num(Math.exp),ln:num(v=>v<=0?bad('Logarithm of zero or less'):Math.log(v)),log:num(v=>v<=0?bad('Logarithm of zero or less'):Math.log10(v)),sin:num(Math.sin),cos:num(Math.cos),tan:num(Math.tan),asin:num(Math.asin),acos:num(Math.acos),atan:num(Math.atan),
  minimum:num((...a)=>Math.min(...a),1,99),maximum:num((...a)=>Math.max(...a),1,99),average:num((...a)=>a.reduce((x,y)=>x+y,0)/a.length,1,99),sum:num((...a)=>a.reduce((x,y)=>x+y,0),1,99),random:num((c)=>Math.floor(Math.random()*c),1),
  numtostr:{f:v=>String(+v.toPrecision(7)),n:1,m:1,t:'S'},strtonum:{f:s=>{const v=parseFloat(s);return Number.isFinite(v)?v:0;},n:1,m:1,t:'N',s:1},left:{f:(s,n)=>s.slice(0,Math.max(0,n)),n:2,m:2,t:'S',s:1},right:{f:(s,n)=>n>0?s.slice(-n):'',n:2,m:2,t:'S',s:1},mid:{f:(s,a,n)=>s.substr(Math.max(0,a-1),n),n:3,m:3,t:'S',s:1},length:{f:s=>s.length,n:1,m:1,t:'N',s:1}};
 FN.min=FN.minimum;FN.max=FN.maximum;FN.avg=FN.average;FN.len=FN.length;const UNITFN={difftime:3,timepiece:2};

 // ---- Reading the text -------------------------------------------------------
 function lex(text){
  const out=[];
  text.split('\n').forEach((row,k)=>{
   const re=/(\s+)|('.*)|("(?:[^"]*)"?)|(\d{1,2}:\d{2}(?::\d{2})?\s*(?:am|pm)?|\d{1,2}\s*(?:am|pm)\b)|(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+)|([A-Za-z_][A-Za-z0-9_]*)|(<>|<=|>=|[-+*\/^=<>(),\[\]:&!~])|(.)/giy;let m,cont=false;
   while((m=re.exec(row))){const at={line:k+1,col:m.index+1,len:m[0].length,s:m[0]};
    if(m[1])continue;if(m[2]){out.push({t:'rem',...at});continue;}cont=false;
    if(m[3])out.push({t:'str',v:m[3].replace(/^"|"$/g,''),open:!/^".*"$/.test(m[3]),...at});
    else if(m[4])out.push({t:'time',v:clock(m[4]),...at});
    else if(m[5])out.push({t:'num',v:Number(m[5]),...at});
    else if(m[6]){const w=m[6].toLowerCase();out.push({t:KEY.has(w)?'key':OPW.has(w)?'opw':'id',v:w,...at});}
    else if(m[7]==='~'){cont=true;out.push({t:'cont',...at});}else if(m[7])out.push({t:'op',v:m[7],...at});else out.push({t:'bad',...at});
   }
   if(!cont)out.push({t:'nl',line:k+1,col:row.length+1,len:0,s:''});
  });
  out.push({t:'end',line:text.split('\n').length,col:1,len:0,s:''});return out;
 }
 function clock(s){const m=/(\d+)(?::(\d+))?(?::\d+)?\s*(am|pm)?/i.exec(s);let h=+m[1];if(m[3])h=h%12+(m[3].toLowerCase()==='pm'?12:0);return h*60+(+m[2]||0);}
 class Bad extends Error{constructor(text,tok){super(text);this.tok=tok;}}

 function compile(text,kind='program'){
  const toks=lex(text).filter(t=>t.t!=='rem'&&t.t!=='cont'),errors=[],warnings=[],vars=new Map(),sections=[{name:'',line:1,body:[]}],gotos=[],args=[];let k=0;
  const fail=(text,tok=toks[k])=>{throw new Bad(text,tok);},note=(list,text,tok)=>list.push({text,line:tok.line,col:tok.col,len:tok.len||1});
  const is=(v,t)=>toks[k].v===v&&(!t||toks[k].t===t)&&toks[k].t!=='str',take=(...words)=>{for(let n=0;n<words.length;n++){const t=toks[k+n];if(t.v!==words[n]||t.t==='str')return false;}k+=words.length;return true;};
  const eol=()=>toks[k].t==='nl'||toks[k].t==='end',said=()=>eol()?'the end of the line':'“'+toks[k].s+'”';
  const the=()=>{while(toks[k].t==='id'&&toks[k].v==='the'&&!vars.has('the'))k++;};
  const endLine=()=>{if(!eol())fail(said()+' is not expected here.');while(toks[k].t==='nl')k++;};
  const need=(v,what)=>{if(!take(v))fail('Expected '+(what||'“'+v+'”')+' before '+said()+'.');};
  // Expressions, weakest first: or, and, not, comparison, + -, * / mod, minus, ^.
  const expr=()=>{let a=both();while(is('or')||is('!')){k++;a={k:'or',a,b:both()};}return a;};
  const both=()=>{let a=neg();while(is('and')||is('&')){k++;a={k:'and',a,b:neg()};}return a;};
  const neg=()=>take('not')?{k:'not',a:neg()}:comp();
  const comp=()=>{
   let a=sum(),count=0;
   for(;;){
    const at=toks[k];
    if(at.t==='op'&&['=','<>','<','>','<=','>='].includes(at.v)){k++;if(++count>1)note(warnings,'This compares the result of the first comparison. Use “and”: a < b and b < c.',at);a={k:at.v,a,b:sum()};continue;}
    if(take('equals')){a={k:'=',a,b:sum()};continue;}
    if(is('is')||is('are')||is('does')){k++;a=phrase(a);continue;}
    return a;
   }
  };
  const phrase=a=>{
   const no=take('not'),wrap=e=>no?{k:'not',a:e}:e;the();
   if(take('less','than','or','equal','to'))return wrap({k:'<=',a,b:sum()});if(take('greater','than','or','equal','to'))return wrap({k:'>=',a,b:sum()});
   if(take('less','than')||take('below'))return wrap({k:'<',a,b:sum()});if(take('greater','than')||take('above'))return wrap({k:'>',a,b:sum()});
   if(take('equal','to')||take('equal'))return wrap({k:'=',a,b:sum()});
   if(take('between')){const b=sum();if(!take('and')&&!take('thru')&&!take('through'))fail('Expected “and” before '+said()+'.');return wrap({k:'range',a,b,c:sum()});}
   if(take('either')){const list=[sum()];while(take('or')||take(','))list.push(sum());return wrap({k:'in',a,list:list.map(b=>({b}))});}
   take('in');const b=sum();if(take('thru')||take('through'))return wrap({k:'range',a,b,c:sum()});
   return wrap(b.k==='const'&&(b.name==='on'||b.name==='true')?{k:'on',a}:{k:'=',a,b});
  };
  const sum=()=>{let a=term();while(toks[k].t==='op'&&(is('+')||is('-'))){const op=toks[k++].v;a={k:op,a,b:term(),line:toks[k-1].line};}return a;};
  const term=()=>{let a=sign();while((toks[k].t==='op'&&(is('*')||is('/')))||is('mod')){const op=toks[k++].v;a={k:op,a,b:sign(),line:toks[k-1].line};}return a;};
  const sign=()=>{if(toks[k].t==='op'&&take('-'))return {k:'neg',a:sign()};if(toks[k].t==='op'&&take('+'))return sign();const a=atom();return toks[k].t==='op'&&take('^')?{k:'^',a,b:sign()}:a;};
  const atom=()=>{
   the();const t=toks[k];
   if(t.t==='num'||t.t==='time'){k++;return {k:'num',v:t.v};}
   if(t.t==='str'){if(t.open)fail('The text has no closing quote.');k++;return {k:'str',v:t.v};}
   if(t.t==='op'&&take('(')){const e=expr();need(')');return e;}
   if(t.t==='id'){
    k++;const open=toks[k].t==='op'&&(is('(')||is('['));
    if(vars.has(t.v)){const v=vars.get(t.v);v.used=true;if(v.type==='F'){if(!open||!is('('))fail(v.name+' is a function. Call it with parentheses.',t);return {k:'call',name:t.v,args:list(),line:t.line};}if(v.qual==='Output')note(errors,v.name+' is an Output, which can only be written. Declare it as Public to read it too.',t);return ref(t,v);}
    if(UNITFN[t.v]){need('(');const u=toks[k];if(!UNIT[u.v]&&!UNIT[String(u.v).replace(/s$/,'')])fail('Start with a unit: Second, Minute, Hour or Day.');k++;const a=[];while(take(','))a.push(expr());need(')');if(a.length!==UNITFN[t.v]-1)fail(t.s+' needs a unit and '+(UNITFN[t.v]-1)+' date'+(UNITFN[t.v]>2?'s':'')+'.',t);return {k:t.v,unit:UNIT[u.v]||UNIT[u.v.replace(/s$/,'')],piece:u.v.replace(/s$/,''),args:a,line:t.line};}
    if(FN[t.v]&&open){const a=list(),f=FN[t.v];if(a.length<f.n||a.length>f.m)fail(t.s+' needs '+(f.n===f.m?f.n:'at least '+f.n)+' value'+(f.n===1?'':'s')+'.',t);return {k:'fn',name:t.v,args:a,line:t.line};}
    if(SYS[t.v])return {k:'sys',name:t.v};if(Object.hasOwn(CONST,t.v))return {k:'const',name:t.v,v:CONST[t.v]};
    if(FN[t.v])fail(t.s+' is a function. Put its values in parentheses.',t);
    fail('“'+t.s+'” is not declared.',t);
   }
   fail(t.t==='nl'||t.t==='end'?'The line ends too early.':said()+' is in the wrong place.');
  };
  const list=()=>{need('(');const a=[];if(!take(')')){do a.push(expr());while(take(','));need(')');}return a;};
  const ref=(t,v)=>{let index=null;if(toks[k].t==='op'&&is('[')){k++;index=expr();need(']');}if(v.size&&!index)note(errors,v.name+' is an array. Say which element, such as '+v.name+'[1].',t);if(!v.size&&index)note(errors,v.name+' is not an array.',t);return {k:'var',name:t.v,index,line:t.line};};
  const target=()=>{the();const t=toks[k];if(t.t!=='id')fail('Expected a variable before '+said()+'.');const v=vars.get(t.v);if(!v)fail(SYS[t.v]?t.s+' is a system variable. It can’t be written.':'“'+t.s+'” is not declared.',t);k++;v.written=true;if(v.type==='F')fail(v.name+' is a function.',t);if(v.qual==='Input')note(errors,v.name+' is an Input, which can only be read.',t);return ref(t,v);};
  const put=(to,e,line)=>({k:'set',to,e,line}),turn=(to,v,line)=>put(to,{k:'num',v},line);
  function simple(){
   const at=toks[k],line=at.line;
   if(take('set')||take('let')||take('modulate')){const to=target();if(!take('to')&&!(toks[k].t==='op'&&take('=')))fail('Expected “to” before '+said()+'.');return put(to,expr(),line);}
   if(take('turn')){const on=toks[k].v;if(on==='on'||on==='off'){k++;return turn(target(),on==='on'?1:0,line);}const to=target();if(toks[k].v==='on'||toks[k].v==='off')return turn(to,toks[k++].v==='on'?1:0,line);fail('Say Turn on or Turn off.');}
   if(take('open'))return turn(target(),1,line);if(take('close')||take('shut'))return turn(target(),0,line);
   if(take('goto')||(is('go')&&toks[k+1].v==='to'&&(k+=2))){take('line');const t=toks[k];if(t.t!=='id'&&t.t!=='num'&&t.t!=='key'&&t.t!=='opw')fail('Goto needs the name of a line.');k++;gotos.push(t);return {k:'goto',to:t.s.toLowerCase(),line};}
   if(take('wait')||take('delay')){if(kind==='function')fail('Wait can’t be used in a function.',at);return {k:'wait',e:expr(),line};}
   if(take('stop'))return {k:'stop',line};if(take('break'))return {k:'break',line};if(take('continue'))return {k:'continue',line};
   if(take('return'))return {k:'return',e:eol()?null:expr(),line};
   if(at.t==='id'){
    if(vars.get(at.v)?.type==='F'){const e=atom();return {k:'do',e,line};}
    if(!vars.has(at.v)&&!SYS[at.v]&&toks[k+1].v!=='=')fail('“'+at.s+'” is not a Script word'+(vars.size?' or a declared variable':'')+'.');
    const to=target();if(!(toks[k].t==='op'&&take('=')))fail('Expected “=” before '+said()+'.');return put(to,expr(),line);
   }
   fail(said()+' is not expected here.');
  }
  const until=(...ends)=>{const body=[];while(toks[k].t==='nl')k++;while(toks[k].t!=='end'&&!ends.some(e=>is(e,'key'))&&!label())try{body.push(statement());endLine();}catch(e){recover(e);}return body;};
  const label=()=>is('line','key')||((toks[k].t==='id'||toks[k].t==='num')&&toks[k+1].v===':'&&toks[k+1].t==='op');
  const recover=e=>{if(!(e instanceof Bad))throw e;note(errors,e.message,e.tok);while(toks[k].t!=='nl'&&toks[k].t!=='end')k++;while(toks[k].t==='nl')k++;};
  // A mistake in the first line of an If: note it, and still read the lines that belong to the If.
  const head=read=>{try{return read();}catch(e){if(!(e instanceof Bad))throw e;note(errors,e.message,e.tok);const early=e.tok.t==='nl'||e.tok.t==='end';while(!eol())k++;return early||toks[k-1].v==='then'?{k:'num',v:0}:'line';}};
  const close=(word,at,name)=>{if(!take(word))throw new Bad(name+' has no '+word[0].toUpperCase()+word.slice(1)+'.',at);};
  function statement(){
   const at=toks[k],line=at.line;
   if(take('if')){
    const e=head(()=>{const x=expr();need('then');return x;});if(e==='line')return {k:'if',e:{k:'num',v:0},a:[],b:[],line};
    if(!eol()){const a=[statement()],b=take('else')?[statement()]:[];return {k:'if',e,a,b,line};}
    const a=until('else','elseif','endif');let b=[];
    if(is('elseif','key')){toks[k]={...toks[k],v:'if'};return {k:'if',e,a,b:[statement()],line};}
    if(take('else')){if(!eol())b=[statement(),...until('endif')];else b=until('endif');}
    close('endif',at,'This If');return {k:'if',e,a,b,line};
   }
   if(take('while')){const e=expr(),body=until('endwhile');close('endwhile',at,'This While');return {k:'while',e,body,line};}
   if(take('repeat')){const body=until('until');close('until',at,'This Repeat');return {k:'repeat',e:expr(),body,line};}
   if(take('for')){const v=target();if(!(toks[k].t==='op'&&take('=')))fail('Expected “=” before '+said()+'.');const a=expr();need('to');const b=expr(),s=take('step')?expr():{k:'num',v:1},body=until('next');close('next',at,'This For');if(toks[k].t==='id')k++;return {k:'for',v,a,b,s,body,line};}
   if(take('select')){need('case','“Case”');const e=expr();endLine();const cases=[];while(take('case')){const c={list:[],line:toks[k-1].line};if(!take('else'))do{const b=sum();c.list.push(take('thru')||take('through')?{b,c:sum()}:{b});}while(take(','));else c.other=true;c.body=until('case','endselect');cases.push(c);}close('endselect',at,'This Select Case');return {k:'select',e,cases,line};}
   for(const w of ['else','elseif','endif','endwhile','until','next','case','endselect'])if(is(w,'key'))fail('“'+at.s+'” has nothing to close.');
   return simple();
  }
  function declare(){
   const type={numeric:'N',string:'S',datetime:'D',function:'F'}[toks[k++].v];let qual='';
   for(const q of ['input','output','public'])if(take(q)){if(type==='F')fail('A function has no '+q+' form.');qual=q[0].toUpperCase()+q.slice(1);break;}
   do{
    const t=toks[k];if(t.t!=='id')fail(t.t==='key'||t.t==='opw'?'“'+t.s+'” is a Script word. Choose another name.':'Expected a name before '+said()+'.');k++;
    if(vars.has(t.v))fail('“'+t.s+'” is declared twice.',t);if(SYS[t.v]||Object.hasOwn(CONST,t.v)||FN[t.v]||UNITFN[t.v])fail('“'+t.s+'” already means something in Script. Choose another name.',t);
    let size=0;if(toks[k].t==='op'&&take('[')){if(toks[k].t!=='num'||toks[k].v<1||toks[k].v>10000)fail('An array needs a size, such as Temps[10].');size=Math.trunc(toks[k++].v);need(']');}
    if(size&&qual)note(errors,'Only local variables can be arrays.',t);
    vars.set(t.v,{name:t.s,type,qual,size,line:t.line});
   }while(take(','));
  }
  while(toks[k].t==='nl')k++;
  while(toks[k].t!=='end')try{
   if(['numeric','string','datetime','function'].some(w=>is(w,'key'))){declare();endLine();continue;}
   if(is('arg','key')){const at=toks[k++];if(kind!=='function')fail('Arg belongs in a Script function.',at);if(toks[k].t!=='num')fail('Arg needs a number.');const n=toks[k++].v,t=toks[k];if(t.t!=='id')fail('Expected a name before '+said()+'.');k++;if(vars.has(t.v))fail('“'+t.s+'” is declared twice.',t);vars.set(t.v,{name:t.s,type:'A',qual:'',size:0,line:t.line});args[n-1]=t.v;endLine();continue;}
   if(label()){const named=take('line'),t=toks[k];if(!['id','num','key','opw'].includes(t.t))fail('A line needs a name.');k++;if(!named)k++;else if(toks[k].t==='op')take(':');const name=t.s.toLowerCase();if(sections.some(s=>s.name&&s.name.toLowerCase()===name))note(errors,'There are two lines called “'+t.s+'”.',t);sections.push({name:t.s,line:t.line,body:[]});if(!eol())sections[sections.length-1].body.push(statement());endLine();continue;}
   sections[sections.length-1].body.push(statement());endLine();
  }catch(e){recover(e);}
  for(const g of gotos)if(!sections.some(s=>s.name.toLowerCase()===g.s.toLowerCase()&&s.name))note(errors,'There is no line called “'+g.s+'”.',g);
  for(const s of sections)check(s.body);
  function check(list){for(const s of list){
   if(s.k==='set'){const v=vars.get(s.to.name),t=typeOf(s.e);if(v&&v.type!=='A'&&t!=='?'&&t!==v.type)errors.push({text:v.name+' is '+NAME[v.type]+' and can’t take '+NAME[t]+'.',line:s.line,col:1,len:1});}
   for(const x of [s.a,s.b,s.body])if(Array.isArray(x))check(x);for(const c of s.cases||[])check(c.body);
  }}
  function typeOf(e){if(!e)return '?';if(e.k==='str')return 'S';if(e.k==='var'){const v=vars.get(e.name);return !v||v.type==='A'?'?':v.type;}if(e.k==='sys')return SYS[e.name][0];if(e.k==='fn')return FN[e.name].t;if(e.k==='call')return '?';if(e.k==='+'||e.k==='-'){const a=typeOf(e.a),b=typeOf(e.b);return a==='?'||b==='?'?'?':a==='S'&&b==='S'?'S':a==='D'&&b==='D'?'N':a==='D'||b==='D'?'D':a==='S'||b==='S'?'?':'N';}return 'N';}
  const code=sections.filter((s,n)=>n||s.body.length);
  if(kind==='program'&&!errors.length&&!code.some(s=>s.body.length))note(warnings,'The program has no statements.',toks[toks.length-1]);
  errors.sort((a,b)=>a.line-b.line||a.col-b.col);
  return {ok:!errors.length,errors,warnings,vars,sections:code.length?code:[{name:'',line:1,body:[]}],args,kind};
 }
 const NAME={N:'a number',S:'text',D:'a date',F:'a function',A:'an argument'},ZERO={N:0,S:'',D:0,F:null};

 // ---- Running ------------------------------------------------------------------
 // ctx: now, scan, read(name), write(name,value), call(name,args). One scan runs one Line, or until Goto, Wait or a debugger stop.
 function start(code,o={}){
  const rt={code,flow:o.flow||'Looping',vars:new Map(),section:0,since:o.now||0,last:o.now||0,status:'Running',error:'',at:0,gen:null,until:0,debug:null,scans:0};
  for(const [k,v]of code.vars)rt.vars.set(k,v.size?Array(v.size).fill(ZERO[v.type]):o.initial?.[k]??(v.type==='A'?0:ZERO[v.type]));
  return rt;
 }
 const store=(type,v)=>type==='N'?fr(Number(v)||0):type==='S'?String(v):v;
 function evaluate(e,rt,c){
  const go=x=>evaluate(x,rt,c);
  switch(e.k){
   case'num':case'str':case'const':return e.v;
   case'var':{const v=rt.vars.get(e.name);if(rt.refs?.has(e.name))return rt.refs.get(e.name).get();return e.index?v[slot(e,rt,c)]:v;}
   case'sys':return SYS[e.name][1](c);
   case'or':return go(e.a)||go(e.b)?1:0;case'and':return go(e.a)&&go(e.b)?1:0;case'not':return go(e.a)?0:1;case'on':return go(e.a)?1:0;
   case'neg':return -go(e.a);case'+':{const a=go(e.a),b=go(e.b);return dated(e.a,rt)?a+b*1000:a+b;}case'-':{const a=go(e.a),b=go(e.b);return dated(e.a,rt)?dated(e.b,rt)?(a-b)/1000:a-b*1000:a-b;}case'*':return go(e.a)*go(e.b);
   case'/':{const b=go(e.b);if(!b)throw new Halt('Tried to divide a value by zero');return go(e.a)/b;}case'mod':{const b=go(e.b);if(!b)throw new Halt('Tried to divide a value by zero');return go(e.a)%b;}case'^':return go(e.a)**go(e.b);
   case'=':return same(go(e.a),go(e.b));case'<>':return same(go(e.a),go(e.b))?0:1;case'<':return go(e.a)<go(e.b)?1:0;case'>':return go(e.a)>go(e.b)?1:0;case'<=':return go(e.a)<=go(e.b)?1:0;case'>=':return go(e.a)>=go(e.b)?1:0;
   case'range':{const v=go(e.a);return v>=go(e.b)&&v<=go(e.c)?1:0;}case'in':{const v=go(e.a);return e.list.some(x=>same(v,go(x.b)))?1:0;}
   case'fn':{const f=FN[e.name],a=e.args.map((x,n)=>{const v=go(x);return f.s&&!n?String(v):Number(v);});const v=f.f(...a);if(typeof v==='number'&&!Number.isFinite(v))throw new Halt(e.name+' has no result for this value');return v;}
   case'difftime':return Math.trunc((go(e.args[1])-go(e.args[0]))/e.unit);
   case'timepiece':{const d=new Date(go(e.args[0]));return {second:d.getSeconds(),minute:d.getMinutes(),hour:d.getHours(),day:d.getDate()}[e.piece];}
   case'call':{const refs=e.args.map(x=>x.k==='var'?{get:()=>evaluate(x,rt,c),set:v=>assign(x,v,rt,c)}:{get:()=>go(x),set(){}});return c.call(e.name,refs);}
  }
  throw new Halt('Unknown step '+e.k);
 }
 const same=(a,b)=>(typeof a==='string'||typeof b==='string'?String(a).toLowerCase()===String(b).toLowerCase():fr(a)===fr(b))?1:0;
 const dated=(e,rt)=>e.k==='sys'?SYS[e.name][0]==='D':e.k==='var'&&rt.code.vars.get(e.name)?.type==='D';
 function slot(e,rt,c){const n=Math.trunc(evaluate(e.index,rt,c)),v=rt.vars.get(e.name);if(n<1||n>v.length)throw new Halt('Array index '+n+' is outside 1 to '+v.length);return n-1;}
 function assign(to,v,rt,c){
  if(rt.refs?.has(to.name))return rt.refs.get(to.name).set(v);
  const d=rt.code.vars.get(to.name);if(typeof v==='number'&&!Number.isFinite(v))throw new Halt('The result is not a number');
  if(to.index)rt.vars.get(to.name)[slot(to,rt,c)]=store(d.type,v);else{rt.vars.set(to.name,store(d.type,v));if(d.qual)c.write(to.name,rt.vars.get(to.name));}
 }
 const BREAK={},NEXT={};
 // Yields before every statement so the debugger can stop there. Returns the reason it ended early, if any.
 function* run(list,rt,c){
  for(const s of list){
   rt.at=s.line;yield s;const now=c();let why;
   if(++rt.steps>50000)throw new Halt('The scan never ends. Check the loops');
   switch(s.k){
    case'set':assign(s.to,evaluate(s.e,rt,now),rt,now);break;case'do':evaluate(s.e,rt,now);break;
    case'if':why=yield* run(evaluate(s.e,rt,now)?s.a:s.b,rt,c);break;
    case'goto':return s;case'return':return {k:'return',v:s.e?evaluate(s.e,rt,now):0};case'break':return BREAK;case'continue':return NEXT;
    case'wait':{const n=Number(evaluate(s.e,rt,now));if(n>0)yield {k:'pause',until:now.now+n*1000};break;}
    case'stop':yield {k:'halt',line:s.line};break;
    case'while':while(evaluate(s.e,rt,c())){why=yield* run(s.body,rt,c);if(++rt.steps>50000)throw new Halt('The scan never ends. Check the loops');if(why===BREAK){why=undefined;break;}if(why===NEXT)why=undefined;if(why)break;}break;
    case'repeat':do{why=yield* run(s.body,rt,c);if(++rt.steps>50000)throw new Halt('The scan never ends. Check the loops');if(why===BREAK){why=undefined;break;}if(why===NEXT)why=undefined;if(why)break;}while(!evaluate(s.e,rt,c()));break;
    case'for':{const step=evaluate(s.s,rt,now)||1,last=evaluate(s.b,rt,now);for(assign(s.v,evaluate(s.a,rt,now),rt,now);step>0?evaluate(s.v,rt,now)<=last:evaluate(s.v,rt,now)>=last;assign(s.v,evaluate(s.v,rt,now)+step,rt,now)){why=yield* run(s.body,rt,c);if(++rt.steps>50000)throw new Halt('The scan never ends. Check the loops');if(why===BREAK){why=undefined;break;}if(why===NEXT)why=undefined;if(why)break;}break;}
    case'select':{const v=evaluate(s.e,rt,now),hit=s.cases.find(x=>x.other||x.list.some(q=>q.c?v>=evaluate(q.b,rt,now)&&v<=evaluate(q.c,rt,now):same(v,evaluate(q.b,rt,now))));if(hit)why=yield* run(hit.body,rt,c);break;}
   }
   if(why)return why;
  }
 }
 function context(rt,x){return {now:x.now,d:new Date(x.now),scan:rt.scan||0,on:Math.max(0,(x.now-rt.since)/1000),write:x.write||(()=>{}),call:x.call||(()=>{throw new Halt('The function is not bound');})};}
 function enter(rt,n,now){rt.section=n;rt.since=now;rt.gen=null;}
 // Runs one scan. In the debugger, rt.debug={paused,steps}: paused waits, steps lets that many statements through.
 function scan(rt,x){
  if(rt.status==='Halted'||rt.status==='Idle')return;
  if(!rt.debug?.paused){rt.scan=(x.now-rt.last)/1000;rt.last=x.now;}
  if(rt.until>x.now){rt.status='Waiting';return;}
  rt.status='Running';rt.until=0;rt.steps=0;rt.ctx=x;
  const now=()=>context(rt,rt.ctx),dbg=rt.debug;
  try{
   for(let turn=0;turn<=rt.code.sections.length;turn++){
    rt.gen??=run(rt.code.sections[rt.section].body,rt,now);
    let r;for(;;){
     if(dbg?.paused&&!dbg.steps){return;}
     r=rt.gen.next();if(r.done)break;
     const s=r.value;
     if(s.k==='pause'){rt.until=s.until;rt.status='Waiting';return;}
     if(s.k==='halt'){if(dbg){dbg.paused=true;dbg.steps=0;x.stopped?.(s.line);return;}continue;}
     x.trace?.(s.line);
     if(dbg?.paused){dbg.at=s.line;if(--dbg.steps<=0){dbg.steps=0;return;}}
    }
    rt.gen=null;rt.scans++;const why=r.value;
    if(why?.k==='goto'){enter(rt,rt.code.sections.findIndex(s=>s.name.toLowerCase()===why.to),x.now);return;}
    if(why?.k==='return'){rt.status='Idle';return;}
    if(rt.flow!=='Fallthru')return;
    if(rt.section+1>=rt.code.sections.length){rt.status='Idle';return;}
    enter(rt,rt.section+1,x.now);
   }
  }catch(e){rt.gen=null;if(!(e instanceof Halt)&&!(e instanceof RangeError))throw e;rt.status='Halted';rt.error=e instanceof Halt?e.message:'The functions call each other without end';}
 }
 // Runs a Script function from start to end, with its arguments passed by reference.
 function call(code,refs,x,depth=0){
  if(depth>12)throw new Halt('The functions call each other without end');
  const rt=start(code,{now:x.now});rt.refs=new Map();rt.steps=0;code.args.forEach((name,n)=>rt.refs.set(name,refs[n]||{get:()=>0,set(){}}));
  const now=()=>context(rt,x);let n=0;
  while(n<code.sections.length){
   const gen=run(code.sections[n].body,rt,now);let r;do r=gen.next();while(!r.done);
   if(r.value?.k==='return')return r.value.v;
   if(r.value?.k==='goto'){n=code.sections.findIndex(s=>s.name.toLowerCase()===r.value.to);if(++rt.steps>50000)throw new Halt('The scan never ends. Check the loops');continue;}
   n++;
  }
  return 0;
 }
 // ---- Colors and word completion ------------------------------------------------
 function paint(text){
  const rows=text.split('\n').map(()=>[]);
  for(const t of lex(text)){if(!t.len)continue;const w=t.v,kind=t.t==='rem'?'rem':t.t==='str'?'str':t.t==='num'||t.t==='time'?'num':t.t==='key'?'key':t.t==='opw'||t.t==='op'?'op':t.t==='id'?(FN[w]||UNITFN[w]?'fn':SYS[w]||Object.hasOwn(CONST,w)?'val':''):'';if(kind)rows[t.line-1].push([t.col-1,t.len,kind]);}
  return rows;
 }
 const WORDS=['Numeric','String','DateTime','Function','Input','Output','Public','Line','Goto','If','Then','Else','ElseIf','Endif','For','To','Step','Next','While','Endwhile','Repeat','Until','Select Case','Case','Endselect','Break','Continue','Return','Stop','Wait','Set','Turn on','Turn off','Modulate','is less than','is greater than','is less than or equal to','is greater than or equal to','is equal to','is not','is between','thru','and','or','not','Abs','Round','Truncate','Sqrt','Minimum','Maximum','Average','Sum','Random','Difftime','Timepiece','NumToStr','StrToNum','Left','Right','Mid','Length','Date','Hour','Minute','Second','Month','Year','Weekday','DayOfMonth','DayOfYear','TimeOfDay','TS','TM','TH','TD','Scan','True','False','On','Off',...NAMES,...MONTHS];
 return {compile,start,scan,call,paint,WORDS,CONST:Object.keys(CONST),SYS:Object.keys(SYS),FN:Object.keys(FN),NAME,Halt,enter};
})();

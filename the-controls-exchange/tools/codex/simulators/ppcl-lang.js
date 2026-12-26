// The PPCL language: words, statements, lines, colors, errors and the form of a line that the engine runs.
const PpclLang=(()=>{
 const words=t=>t.trim().split(/\s+/),range=(p,a,b)=>Array.from({length:b-a+1},(_,k)=>p+(a+k));
 const RESERVED=new Set([...range('$ARG',1,15),...range('$LOC',1,15),...range('ARG',1,15),...range('LOC',1,15),...range('NODE',0,99),...range('SECND',1,7),...words(`$BATT $PDL .AND. .EQ. .GE. .GT. .LE. .LT. .NAND. .NE. .OR. .ROOT. .XOR. @EMER @NONE @OPER @PDL @SMOKE
  ADAPTM ADAPTS ACT ALARM ALMACK ALMCNT ALMCT2 ALMPRI AND ATN AUTO C COM COS CRTIME DAY DAYMOD DAYOFM DBSWIT DC DCR DEACT DEAD DEFINE DISABL DISALM DISCOV DPHONE ELSE EMAUTO EMER EMFAST EMOFF EMON EMSET EMSLOW ENABLE ENALM ENCOV EPHONE EQ EQUAL EXP FAILED FAST
  GE GOSUB GOTO GT HAND HLIMIT HOLIDA IF INITTO LE LINK LLIMIT LOCAL LOG LOW LOOP LSQ2 LSQDAT LT MAX MIN MONTH NAND NE NGTMOD NIGHT NONE NOR NORMAL OFF OIP OK ON ONPWRT OPER OR PDL PDLDAT PDLDPG PDLMTR PDLSET PPCL PRFON RELEAS RETURN ROOT
  SAMPLE SECNDS SET SIN SLOW SMOKE SQRT SSTO SSTOCO STATE TABLE TAN THEN TIMAVG TIME TOD TODMOD TODSET TOTAL WAIT XOR`)]);
 const PTEC_WORDS=new Set(words('$LOC1 $LOC2 $LOC3 $LOC4 @EMER @NONE @OPER @PDL @SMOKE C DBSWIT ELSE GOTO IF INSERVICE LOOP MAX MIN OFF ON OUTOFSERVICE RELEAS SECNDS SECND1 SET TABLE THEN'));
 const PRIORITY={'@OPER':8,'@SMOKE':10,'@EMER':12,'@PDL':14,'@NONE':16};
 const STATUS=new Set(words('ON OFF FAST SLOW AUTO PRFON ALARM FAILED HAND DAYMOD NGTMOD OK LOW DEAD'));
 const RESIDENT=new Set([...words('TIME CRTIME DAY DAYOFM MONTH SECNDS $BATT $PDL LINK ALMCNT ALMCT2'),...range('SECND',1,7),...range('NODE',0,99)]);
 const FUNCTIONS=new Set(words('SQRT ATN COS SIN TAN EXP LOG COM TOTAL ALMPRI'));
 // Statement: cat = folder of the Commands list, args = what goes between the parentheses, sim = 'yes', 'model' (our own model of it) or 'no' (accepted, but does nothing here).
 // Argument codes: num any value, int whole number, pt point, dig ON/OFF point, ana analog point, out point or local to write, fss fast/slow/stop point, ooa on/off/auto point, eq equipment controller, time, text, name. x*n = one to n of them, '@' = optional priority in front.
 const S={
  ACT:['Program Control','line*16','model'],DEACT:['Program Control','line*16','model'],ENABLE:['Program Control','line*16','model'],DISABL:['Program Control','line*16','model'],
  GOSUB:['Program Control','','yes'],GOTO:['Program Control','','yes'],ONPWRT:['Program Control','line','yes'],RETURN:['Program Control','','yes'],SAMPLE:['Program Control','num','yes'],IF:['Program Control','','yes','IF/THEN/ELSE'],
  ON:['Point Control','@ dig*16','yes'],OFF:['Point Control','@ off*16','yes'],FAST:['Point Control','@ fss*16','yes'],SLOW:['Point Control','@ fss*16','yes'],AUTO:['Point Control','@ ooa*16','model'],SET:['Point Control','@ num out*16','yes'],INITTO:['Point Control','num pt*15','model'],WAIT:['Point Control','num dig dig mode','yes'],STATE:['Point Control','any','no'],
  ENALM:['Operational Control','pt*16','model'],DISALM:['Operational Control','pt*16','model'],LLIMIT:['Operational Control','num ana*15','model'],HLIMIT:['Operational Control','num ana*15','model'],
  EMON:['Emergency Control','dig*16','model'],EMOFF:['Emergency Control','off*16','model'],EMFAST:['Emergency Control','fss*16','model'],EMSLOW:['Emergency Control','fss*16','model'],EMAUTO:['Emergency Control','ooa*16','model'],EMSET:['Emergency Control','num ana*15','model'],RELEAS:['Emergency Control','@ pt*16','yes'],
  DAY:['Energy Management','eq*16','model'],NIGHT:['Energy Management','eq*16','model'],DC:['Energy Management','any','no'],DCR:['Energy Management','any','no'],TOD:['Energy Management','int int time time dig*16','model'],TODMOD:['Energy Management','int*7=','model'],TODSET:['Energy Management','int int time num time num ana*12','model'],HOLIDA:['Energy Management','int*16','model'],SSTO:['Energy Management','any','no'],SSTOCO:['Energy Management','any','no'],
  PDL:['Energy Management','int out ana int*12=','model'],PDLDAT:['Energy Management','dig num num num num','model'],PDLMTR:['Energy Management','int num num num num int meter','model'],PDLSET:['Energy Management','int dig setp','model'],PDLDPG:['Energy Management','int pairs','model'],LOOP:['Energy Management','ltype num out num num num num num num num num zero','yes'],ADAPTM:['Energy Management','any','no'],ADAPTS:['Energy Management','any','no'],
  DBSWIT:['Special Function','dtype num num num dig*12','yes'],DEFINE:['Special Function','','yes'],LOCAL:['Special Function','name*15','yes'],MAX:['Special Function','out num*15','yes'],MIN:['Special Function','out num*15','yes'],TIMAVG:['Special Function','out num int num','yes'],TABLE:['Special Function','num out pairs','yes'],OIP:['Special Function','num text','model'],
  ALARM:['','pt*16','yes'],NORMAL:['','pt*16','yes'],INSERVICE:['PTEC','pt*16','yes'],OUTOFSERVICE:['PTEC','pt*16','yes']
 };
 const STATEMENTS=Object.fromEntries(Object.entries(S).map(([k,[cat,args,sim,label]])=>[k,{key:k,cat,args,sim,label:label||k}]));
 const CATEGORIES=['Program Control','Point Control','Operational Control','Emergency Control','Energy Management','Special Function','Arithmetic Function'];
 const ARITH=words('ATN COM COS EXP LOG .ROOT. SIN SQRT TAN');
 const PTEC_MENU={'Program Control':['GOTO','IF'],'Point Control':['ON','OFF','SET','INSERVICE','OUTOFSERVICE'],'Emergency Control':['RELEAS'],'Energy Management':['LOOP'],'Special Function':['DBSWIT','MAX','MIN','TABLE']};
 const menuOf=ptec=>ptec?PTEC_MENU:{...Object.fromEntries(CATEGORIES.slice(0,-1).map(c=>[c,Object.keys(S).filter(k=>S[k][0]===c)])),'Arithmetic Function':ARITH};
 const PTEC_OK=new Set(Object.values(PTEC_MENU).flat());
 const NO_SAMPLE=new Set(words('ADAPTM ADAPTS DC DCR LOOP PDL PDLDAT PDLDPG PDLMTR PDLSET SAMPLE SSTO SSTOCO TIMAVG TOD TODMOD TODSET WAIT'));
 const LIMIT={panel:{chars:198,lines:32767,name:30},ptec:{chars:80,lines:200,name:12}};

 class Bad extends Error{constructor(text,code,a){super(text);this.code=code;this.a=a;}}
 const bad=(text,code,at)=>{throw new Bad(text,code,typeof at==='number'?at:at?.a??0);};

 // ---- Words of a line ----
 // Token: {t, v, a, b}: t is num, time, dot, op, name, str, loc or prio; a and b are the first and last column + 1. s is the whole line; the words start at column at.
 function lex(s,at=0,defs={}){
  const out=[];let i=at;const end=()=>out.at(-1);
  const expand=(text,a)=>text.replace(/%([^%"]+)%/g,(m,k)=>{if(!(k in defs))bad('%'+k+'% has no DEFINE line above this line.','R0',a);return defs[k];});
  while(i<s.length){
   const c=s[i],rest=s.slice(i);let m;
   if(/\s/.test(c)){i++;continue;}
   if('^~#;<>\\|¶'.includes(c))bad('The character '+c+' isn\u2019t allowed in PPCL.'+(c==='>'?' Use .GT.':c==='<'?' Use .LT.':''),'R13',i);
   if(c==='"'||c==='\u201c'||c==='\u201d'){if(c!=='"')bad('Use straight quotation marks.','R0',i);const j=s.indexOf('"',i+1);if(j<0)bad('The closing quotation mark is missing.','R0',i);out.push({t:'str',v:expand(s.slice(i+1,j),i),raw:s.slice(i+1,j),a:i,b:j+1});i=j+1;continue;}
   if((m=/^\.(AND|OR|XOR|NAND|EQ|NE|GT|GE|LT|LE|ROOT)\./i.exec(rest))){out.push({t:'dot',v:m[1].toUpperCase(),a:i,b:i+m[0].length});i+=m[0].length;continue;}
   if((m=/^(\d{1,2}):(\d{2})(?!\d)/.exec(rest))){if(+m[1]>23||+m[2]>59)bad('A time goes from 0:00 to 23:59.','R7',i);out.push({t:'time',v:+m[1]+m[2]/60,a:i,b:i+m[0].length});i+=m[0].length;continue;}
   if((m=/^\d+[A-Za-z_][A-Za-z0-9_]*/.exec(rest)))bad('A point name that starts with a number needs @ in front or quotation marks: @'+m[0]+' or "'+m[0]+'".','R2',i);
   if((m=/^(\d+(\.\d+|\.(?![A-Za-z]))?|\.\d+)/.exec(rest))){out.push({t:'num',v:Number(m[0]),a:i,b:i+m[0].length});i+=m[0].length;continue;}
   if((m=/^@([A-Za-z0-9_]+)/.exec(rest))){const up='@'+m[1].toUpperCase();if(PRIORITY[up])out.push({t:'prio',v:up,a:i,b:i+m[0].length});else if(/^\d/.test(m[1]))out.push({t:'str',v:m[1],raw:m[1],at:true,a:i,b:i+m[0].length});else bad(m[0]+' isn\u2019t a priority. Use @EMER, @NONE, @OPER, @PDL or @SMOKE.','R2',i);i+=m[0].length;continue;}
   if((m=/^\$[A-Za-z][A-Za-z0-9_]*/.exec(rest))){out.push({t:'loc',v:/^\$((LOC|ARG)\d+|BATT|PDL)$/i.test(m[0])?m[0].toUpperCase():m[0],a:i,b:i+m[0].length});i+=m[0].length;continue;}
   if((m=/^(%[^%"]+%|[A-Za-z])([A-Za-z0-9_:$]|%[^%"]+%|%)*/.exec(rest))){const raw=m[0],v=expand(raw,i);out.push({t:'name',v,raw,up:v.toUpperCase(),dashed:raw.includes('%'),a:i,b:i+raw.length});i+=raw.length;continue;}
   if('(),=+-*/'.includes(c)){out.push({t:'op',v:c,a:i,b:i+1});i++;continue;}
   if(c==='.')bad('An operator needs a point on both sides, like .EQ.','R13',i);
   bad('Put a point name with '+(c==='_'||c==="'"?'the character '+c:'special characters')+' in quotation marks.','R2',end()&&end().b===i?end().a:i);
  }
  return out;
 }

 // ---- Statement of a line ----
 // Nodes of an expression: num, time, pt, res, loc, st (status word), prio, bin, neg, fn.
 const LEVEL={ROOT:5,'*':4,'/':4,'+':3,'-':3,EQ:2,NE:2,GT:2,GE:2,LT:2,LE:2,AND:1,NAND:1,OR:0,XOR:0};
 function reader(toks,s,ptec){
  let k=0;const last=()=>toks[k-1]?.b??s.length;
  const P={
   peek:()=>toks[k],next:()=>toks[k++],end:()=>k>=toks.length,at:()=>toks[k]?.a??last(),
   is:v=>toks[k]?.t==='op'&&toks[k].v===v,word:v=>toks[k]?.t==='name'&&!toks[k].dashed&&toks[k].up===v,
   need(v,why){if(!P.is(v))bad(why||(v==='('?'An opening parenthesis is missing.':v===')'?'A closing parenthesis is missing.':'A '+(v===','?'comma':v)+' is missing.'),v==='('||v===')'?'R8':'R0',P.at());return toks[k++];},
   point(t){
    if(t.t==='str'){const m=/^(.*):(\$(?:LOC|ARG)\d+|SECNDS|SECND[1-7])$/i.exec(t.v);if(!t.v.trim())bad('The point name is empty.','R0',t);if(t.v.length>(ptec?12:61))bad('A point name has '+(ptec?12:30)+' characters at most.','R0',t);if(ptec&&/[^A-Z0-9 .?]/.test(t.v))bad('A name in a PTEC uses capital letters, numbers, spaces, . and ? only.','R0',t);return {k:'pt',v:t.v,far:m?[m[1],m[2].toUpperCase()]:null,a:t.a,b:t.b};}
    if(t.t==='loc'){if(ptec&&!/^\$LOC[1-4]$/.test(t.v))bad('A PTEC has $LOC1 to $LOC4 only.','R2',t);const m=/^\$(LOC|ARG)(\d+)$/.exec(t.v);if(m&&(+m[2]<1||+m[2]>15))bad(t.v+' doesn\u2019t exist. Use '+'$'+m[1]+'1 to $'+m[1]+'15.','R2',t);return RESIDENT.has(t.v)?{k:'res',v:t.v,a:t.a,b:t.b}:{k:'loc',v:t.v,a:t.a,b:t.b};}
    if(t.t==='name'){
     if(!t.dashed&&RESIDENT.has(t.up)){if(ptec&&!/^SECND[S1]$/.test(t.up))bad('A PTEC has SECNDS and SECND1 only.','R2',t);return {k:'res',v:t.up,a:t.a,b:t.b};}
     if(!t.dashed&&(RESERVED.has(t.up)||(ptec&&PTEC_WORDS.has(t.up))))bad(t.up+' is a reserved word. It can\u2019t be a point name.','R2',t);
     if(/[^A-Za-z0-9]/.test(t.v)&&!t.dashed)bad('Put this name in quotation marks: "'+t.v+'".','R2',t);
     if(t.v.length>6&&!t.dashed)bad('A name longer than 6 characters needs quotation marks: "'+t.v+'".','R2',t);
     return {k:'pt',v:t.v,far:null,a:t.a,b:t.b};}
    bad('A point name goes here.','R0',t);
   },
   atom(){
    const t=toks[k];if(!t)bad('The line ends too early.','R0',last());
    if(t.t==='op'&&t.v==='('){k++;const e=P.expr(0);P.need(')');return {...e,a:t.a,b:last()};}
    if(t.t==='op'&&(t.v==='-'||t.v==='+')){k++;const e=P.atom();return t.v==='+'?e:e.k==='num'?{k:'num',v:-e.v,a:t.a,b:e.b}:{k:'neg',x:e,a:t.a,b:e.b};}
    if(t.t==='num'||t.t==='time'){k++;return {k:t.t,v:t.v,a:t.a,b:t.b};}
    if(t.t==='prio'){k++;return {k:'prio',v:t.v,a:t.a,b:t.b};}
    if(t.t==='name'&&!t.dashed&&FUNCTIONS.has(t.up)){if(ptec)bad(t.up+' doesn\u2019t work in a PTEC.','R2',t);k++;P.need('(');const e=P.expr(0);P.need(')');if(/^(TOTAL|ALMPRI)$/.test(t.up)&&e.k!=='pt')bad(t.up+' needs a point.','R0',e);return {k:'fn',v:t.up,x:e,a:t.a,b:last()};}
    if(t.t==='name'&&!t.dashed&&STATUS.has(t.up)){k++;return {k:'st',v:t.up,a:t.a,b:t.b};}
    if(t.t==='op'||t.t==='dot')bad('A value or a point is missing in front of '+(t.t==='dot'?'.'+t.v+'.':t.v),t.v===')'?'R8':'R13',t);
    k++;return P.point(t);
   },
   expr(min){
    let l=P.atom();
    for(;;){
     const t=toks[k],op=t&&(t.t==='dot'||t.t==='op')&&LEVEL[t.v]!==undefined?t.v:null;if(op===null||LEVEL[op]<min)return l;
     k++;const r=P.expr(LEVEL[op]+1);
     for(const [x,y]of [[l,r],[r,l]])if(x.k==='st'||x.k==='prio'){if(!/^(EQ|NE)$/.test(op))bad(x.v+' goes with .EQ. or .NE. only.','R13',t);if(y.k==='st'||y.k==='prio'||y.k==='bin')bad(x.v+' is compared with a point.','R13',x);}
     if((l.k==='time'||r.k==='time')){const o=l.k==='time'?r:l;if(!(o.k==='res'&&/^(TIME|CRTIME)$/.test(o.v)))bad('A time like 8:00 is compared with TIME.','R13',l.k==='time'?l:r);}
     if([l,r].some(x=>x.k==='res'&&x.v==='TIME')&&LEVEL[op]!==2)bad('TIME is for comparisons only. Use CRTIME to calculate.','R7',t);
     l={k:'bin',op,l,r,a:l.a,b:r.b};
    }
   },
   value(){const e=P.expr(0);if(e.k==='st'||e.k==='prio')bad(e.v+' isn\u2019t a value. Compare it with .EQ. or .NE.','R7',e);if(e.k==='res'&&e.v==='TIME')bad('TIME can\u2019t be used as a value. Use CRTIME.','R7',e);if(e.k==='time')bad('A time can\u2019t be used here.','R7',e);return e;}
  };
  return P;
 }
 const whole=(e,what,lo,hi)=>{if(e.k!=='num'||!Number.isInteger(e.v))bad(what+' is a whole number.','R7',e);if(e.v<lo||e.v>hi)bad(what+' goes from '+lo+' to '+hi+'.','R7',e);return e.v;};
 const isLoc=e=>e.k==='loc'&&!/^\$ARG/.test(e.v),COUNT={dig:'an ON/OFF point',off:'an ON/OFF or a fast/slow/stop point',ana:'an analog point',fss:'a fast/slow/stop point (LFSSL or LFSSP)',ooa:'an on/off/auto point (LOOAL or LOOAP)',pt:'a point',eq:'an equipment controller'};
 // Reads the arguments of a statement by its codes. Gives {prio, args}.
 function args(P,key,codes,ptec){
  const open=P.need('(',key+' needs an opening parenthesis.'),out={prio:null,args:[]},list=[];let spec=codes.split(' ');
  if(spec[0]==='@'){spec=spec.slice(1);if(P.peek()?.t==='prio'){out.prio=PRIORITY[P.next().v];P.need(',','A comma is missing after the priority.');}}
  else if(P.peek()?.t==='prio')bad(key+' doesn\u2019t take a priority.','R0',P.peek());
  if(P.is(')'))bad(key+' needs something between the parentheses.','R0',P.at());
  if(codes==='any'){let deep=0;for(;;){const t=P.next();if(!t)bad('A closing parenthesis is missing.','R8',P.at());if(t.t==='op'&&t.v==='(')deep++;if(t.t==='op'&&t.v===')'&&deep--===0)break;}return out;}
  for(;;){const t=P.peek();let e;if(t?.t==='str'&&key==='OIP'&&list.length===1){P.next();e={k:'text',v:t.v,a:t.a,b:t.b};}else if(spec[0]==='name*15'){P.next();if(t?.t!=='name'||/[^A-Za-z0-9_]/.test(t.v))bad('Type a name with letters and numbers.','R0',t||P.at());e={k:'name',v:t.v,a:t.a,b:t.b};}else e=P.expr(0);list.push(e);if(P.is(',')){P.next();continue;}break;}
  P.need(')',P.end()?'A closing parenthesis is missing.':'A comma or a closing parenthesis is missing.');
  let i=0;const few=what=>bad(key+' needs more: '+what+' is missing.','R0',P.at()-1);
  const one=(code,e)=>{
   const isPt=e.k==='pt'||(e.k==='loc');
   if(code==='line')return whole(e,'A line number',1,32767);if(code==='int')return whole(e,'This',0,9999);
   if(code==='mode'){if(e.k!=='num'||![0,1,10,11].includes(e.v))bad('The mode is 11, 10, 01 or 00.','R7',e);return e.v;}
   if(code==='ltype'){if(e.k!=='num'||![0,128].includes(e.v))bad('The type is 0 (direct acting) or 128 (reverse acting).','R7',e);return e.v;}
   if(code==='dtype'){if(e.k!=='num'||![0,1].includes(e.v))bad('The type is 0 (cooling) or 1 (heating).','R7',e);return e.v;}
   if(code==='zero'){if(e.k!=='num'||e.v!==0)bad('The last value of LOOP is always 0.','R7',e);return 0;}
   if(code==='time'){if(e.k!=='time'&&!(e.k==='num'&&e.v>=0&&e.v<24)&&!isPt)bad('A time goes here, like 7:30.','R7',e);return e;}
   if(code==='text'){if(e.k!=='text')bad('Text in quotation marks goes here.','R0',e);return e;}if(code==='name')return e.v;
   if(code==='num'){if(['st','prio','time','text'].includes(e.k)||(e.k==='res'&&e.v==='TIME'))bad('A number or a point goes here.','R7',e);return e;}
   if(code==='out'){if(!isPt&&!(e.k==='res'&&/^SECND/.test(e.v)))bad('A point that can be written goes here.','R5',e);return e;}
   if(!isPt)bad((COUNT[code]||'A point')[0].toUpperCase()+(COUNT[code]||'A point').slice(1)+' goes here.','R5',e);if(isLoc(e)&&code!=='ana'&&code!=='pt')bad(e.v+' is a number, not '+COUNT[code]+'.','R5',e);return {...e,want:code};
  };
  for(const code of spec){
   const m=/^(\w+)\*(\d+)(=?)$/.exec(code);
   if(m){const n=+m[2]-(out.prio?1:0);let got=0;if(i>=list.length)few(COUNT[m[1]]||'a value');while(i<list.length){if(got>=n)bad(key+' takes '+n+' of these at most.','R10',list[i]);out.args.push(one(m[1],list[i++]));got++;}if(m[3]&&got<n)few('one of '+n+' values');continue;}
   if(code==='pairs'){const rest=list.slice(i);if(rest.length<(key==='TABLE'?4:2))few(key==='TABLE'?'a second pair of values':'a pair');if(rest.length%2)bad('These values go in pairs.','R0',rest.at(-1));if(key==='PDLDPG'&&rest.length>14)bad('PDLDPG takes 7 pairs at most.','R10',rest[14]);for(const e of rest)out.args.push(one(key==='TABLE'?'num':'out',e));i=list.length;continue;}
   if(code==='meter'){const rest=list.slice(i);if(!rest.length)few('a meter');if(rest.length%2)bad('Each meter has a default value.','R0',rest.at(-1));if(rest.length>10)bad('PDLMTR takes 5 meters at most.','R10',rest[10]);for(const e of rest)out.args.push(one('num',e));i=list.length;continue;}
   if(code==='setp'){const rest=list.slice(i);if(!rest.length)few('a setpoint');if(rest.length%2)bad('Each setpoint has an end time.','R0',rest.at(-1));if(rest.length>14)bad('PDLSET takes 7 pairs at most.','R10',rest[14]);let was=-1;rest.forEach((e,n)=>{out.args.push(one(n%2?'time':'num',e));if(n%2&&(e.k==='time'||e.k==='num')){if(e.v<=was)bad('The end times go up.','R7',e);was=e.v;}});i=list.length;continue;}
   if(i>=list.length)few(code==='num'||code==='int'?'a value':COUNT[code]||'a value');out.args.push(one(code,list[i++]));
  }
  if(i<list.length)bad(key+' has too many arguments.','R10',list[i]);
  if(key==='TABLE'){let was=-Infinity;for(let n=2;n<out.args.length;n+=2){const e=out.args[n];if(e.k==='num'){if(e.v<=was)bad('The x values of TABLE go up.','R7',e);was=e.v;}}}
  if(key==='HOLIDA'&&out.args.length%2)bad('HOLIDA takes pairs: month, day.','R0',list.at(-1));
  if(key==='LOOP'&&ptec)for(const n of [4,5,6,7,8])if(out.args[n].k==='bin')bad('Use a number or a point here.','R7',out.args[n]);
  if(key==='DBSWIT'&&ptec)for(const n of [2,3])if(out.args[n].k!=='num'||!Number.isInteger(out.args[n].v))bad('In a PTEC the limits of DBSWIT are whole numbers.','R7',out.args[n]);
  return {...out,open};
 }
 function command(P,ptec,inIf,inSample){
  const t=P.peek();if(!t)bad(inIf?'A command is missing.':'The statement is missing.',inIf?'R6':'R2',P.at());
  if(t.t==='name'&&!t.dashed&&S[t.up]&&!(t.up==='DAY'&&P.end())){
   const key=t.up;P.next();const node={k:key,a:t.a};
   if(ptec&&!PTEC_OK.has(key))bad(key+' doesn\u2019t work in a PTEC.','R2',t);if(!ptec&&/SERVICE$/.test(key))bad(key+' works in a PTEC only.','R2',t);
   if(inSample&&NO_SAMPLE.has(key))bad('SAMPLE can\u2019t go in front of '+key+'.','R0',t);
   if(key==='IF'){
    if(inIf)bad('An IF can\u2019t be inside another IF. Use .AND. or a GOTO.','R6',t);
    P.need('(','IF needs a condition in parentheses.');node.test=P.expr(0);if(node.test.k==='st'||node.test.k==='prio')bad('Compare '+node.test.v+' with a point.','R6',node.test);P.need(')');
    if(!P.word('THEN'))bad('THEN is missing.','R6',P.at());P.next();node.then=command(P,ptec,true);
    if(P.word('ELSE')){P.next();node.other=command(P,ptec,true);}return node;}
   if(key==='SAMPLE'){if(inIf)bad('SAMPLE goes at the start of the line.','R6',t);node.time=args(P,key,'num',ptec).args[0];node.run=command(P,ptec,false,true);return node;}
   if(key==='GOTO'||key==='GOSUB'){const n=P.peek();if(n?.t==='op'&&n.v==='(')bad(key+' takes no parentheses.','R0',n);if(n?.t!=='num')bad(key+' needs a line number.','R0',n||P.at());P.next();node.line=whole({k:'num',v:n.v,a:n.a},'A line number',1,32767);node.args=[];if(key==='GOSUB')while(!P.end()&&!P.word('ELSE')){if(P.is('('))bad('The arguments of GOSUB have no parentheses.','R0',P.at());node.args.push(P.value());if(!P.is(','))break;P.next();}if(node.args.length>15)bad('GOSUB takes 15 arguments at most.','R10',P.at());return node;}
   if(key==='RETURN')return node;
   if(key==='DEFINE'){if(inIf||inSample)bad('DEFINE goes at the start of the line.','R6',t);P.need('(');const n=P.next();if(n?.t!=='name'&&n?.t!=='num')bad('DEFINE needs an abbreviation.','R0',n||P.at());P.need(',');const x=P.next();if(x?.t!=='str')bad('DEFINE needs text in quotation marks.','R0',x||P.at());P.need(')');node.name=n.raw??String(n.v);node.text=x.v;return node;}
   Object.assign(node,args(P,key,S[key][1],ptec));return node;
  }
  if(t.t==='name'&&!t.dashed&&/^(THEN|ELSE)$/.test(t.up))bad(t.up+' without an IF in front.','R6',t);
  // point = expression
  const known=t.t==='name'&&!t.dashed&&!RESIDENT.has(t.up);P.next();const nx=P.peek();
  if(known&&(!nx||(nx.t==='op'&&nx.v==='(')||nx.t!=='op'))bad(t.v+' isn\u2019t a statement.','R2',t);
  if(!['name','str','loc'].includes(t.t))bad('A statement starts with a command or a point name.','R2',t);
  const to=P.point(t);if(to.k==='res'&&!/^SECND/.test(to.v))bad(to.v+' can\u2019t be set.','R7',t);
  if(!P.is('='))bad('The = sign is missing.','R2',P.at());P.next();return {k:'=',to,from:P.value(),a:t.a};
 }
 function walk(n,fn){
  if(!n||typeof n!=='object')return;if(Array.isArray(n)){for(const x of n)walk(x,fn);return;}
  if(['pt','res','loc'].includes(n.k))fn(n);for(const key of ['test','then','other','time','run','to','from','args','l','r','x'])if(n[key])walk(n[key],fn);
 }

 // ---- Program ----
 const COMMENT=/^C(?![A-Za-z0-9_])/i;
 // Reads one line of text. Gives {row, n, body, at (first column of the statement), kind: 'empty' | 'comment' | 'code', node, refs, err}.
 function readLine(text,row,defs,ptec){
  const l={row,text,n:null,at:0,body:'',kind:'code',node:null,refs:[],err:null,defs},m=/^(\s*)(\d*)(\s*)/.exec(text);if(!text.trim()){l.kind='empty';return l;}
  try{
   if(!m[2])bad('A line starts with a line number.','R1',m[1].length);l.n=+m[2];if(l.n<1||l.n>32767)bad('Line numbers go from 1 to 32767.','R1',m[1].length);
   l.at=m[0].length;l.body=text.slice(l.at).trimEnd();if(!l.body)bad('The line has no statement.','R2',m[1].length);
   const lim=LIMIT[ptec?'ptec':'panel'].chars;if(text.trimEnd().length>lim)bad('A line has '+lim+' characters at most.','R0',lim);
   if(COMMENT.test(l.body)){l.kind='comment';const t=l.body.slice(1);const x=/[\^~#;<>\\|¶]/.exec(l.body);if(x)bad('The character '+x[0]+' isn\u2019t allowed in PPCL.','R13',l.at+x.index);if(t.length>81&&!ptec)bad('A comment has 81 characters at most.','R0',l.at+82);return l;}
   const toks=lex(text,l.at,defs),P=reader(toks,text,ptec);l.node=command(P,ptec,false);
   if(!P.end()){const t=P.peek();bad(t.t==='op'&&t.v===')'?'There is one closing parenthesis too many.':t.t==='name'&&t.up==='ELSE'?'ELSE without an IF.':'The line should end here.',t.v===')'?'R8':'R0',t);}
   if(l.node.k==='DEFINE')defs[l.node.name]=l.node.text;
   walk(l.node,x=>{if(!l.refs.some(r=>r.k===x.k&&r.v===x.v))l.refs.push({k:x.k,v:x.v,far:x.far});});
  }catch(e){if(!(e instanceof Bad))throw e;l.err={text:e.message,code:e.code,a:Math.min(e.a,Math.max(0,text.length-1))};l.node=null;}
  return l;
 }
 // want: what a point has to be. type: name of its logical type.
 const FITS={dig:/^(LDI|LDO|L2SL|L2SP|LOOAL|LOOAP)$/,off:/^(LDI|LDO|L2SL|L2SP|LOOAL|LOOAP|LFSSL|LFSSP)$/,ana:/^(LAI|LAO|LPACI|LENUM)$/,fss:/^LFSS[LP]$/,ooa:/^LOOA[LP]$/,eq:/^TEC$/};
 // All lines of a program with errors. find(name) gives {type} of a point, or null when it doesn't exist.
 function read(text,{ptec=false,find=()=>null}={}){
  const defs={},locals=new Set(),lines=String(text).split('\n').map((t,row)=>readLine(t,row,defs,ptec)),lim=LIMIT[ptec?'ptec':'panel'].lines;let was=0,count=0;
  for(const l of lines){
   if(l.kind==='empty')continue;count++;
   if(l.err&&l.n===null)continue;
   if(l.n!==null&&l.err?.code!=='R1'){if(l.n===was)l.err={text:'Line number '+l.n+' is used twice.',code:'R9',a:l.text.search(/\S/)};else if(l.n<was)l.err={text:'Line numbers go up. '+l.n+' comes after '+was+'.',code:'R9',a:l.text.search(/\S/)};else was=l.n;}
   if(count===lim+1&&!l.err)l.err={text:'A PTEC program has '+lim+' lines at most.',code:'R0',a:0};
   if(l.err||!l.node)continue;
   if(l.node.k==='LOCAL')for(const n of l.node.args){if(RESERVED.has(n.toUpperCase()))l.err={text:n+' is a reserved word.',code:'R2',a:l.at};locals.add('$'+n);}
   l.unres=[];
   const check=x=>{
    if(l.err||!x)return;if(Array.isArray(x)){x.forEach(check);return;}if(typeof x!=='object')return;
    if(x.k==='loc'&&!/^\$(LOC|ARG)\d+$/.test(x.v)&&!locals.has(x.v))l.err={text:x.v+' needs a LOCAL line above this line.',code:'R2',a:x.a};
    if(x.k==='pt'&&!x.far){const p=find(x.v);if(!p){if(!l.unres.includes(x.v))l.unres.push(x.v);}else if(x.want&&FITS[x.want]&&!FITS[x.want].test(p.type))l.err={text:x.v+' is '+(/^[AEIOL]/.test(p.type)?'an ':'a ')+p.type+' point. '+(l.node.k==='IF'?'This command':'This statement')+' needs '+COUNT[x.want]+'.',code:'R5',a:x.a};}
    if(x.k==='='&&x.to.k==='pt'&&x.from.k==='num'){const p=find(x.to.v);if(p&&FITS.dig.test(p.type)&&![0,1,2].includes(x.from.v))l.err={text:x.to.v+' is a digital point. It takes 0 or 1.',code:'R7',a:x.from.a};}
    for(const key of ['test','then','other','time','run','to','from','args','l','r','x'])if(x[key])check(x[key]);
   };check(l.node);
  }
  return {lines,errors:lines.filter(l=>l.err).map(l=>({row:l.row+1,col:l.err.a+1,n:l.n,text:l.err.text,code:l.err.code}))};
 }

 // ---- Colors ----
 // Parts of a line: [{c, t}] with c: n line number, k statement, p point, d number, c comment, e error, '' other.
 function paint(l){
  const text=l.text,out=[],put=(c,a,b)=>{if(b>a)out.push({c,t:text.slice(a,b)});};if(l.kind==='empty'){put('',0,text.length);return out;}
  const stop=l.err?Math.max(0,l.err.a):text.length;let i=0;const m=/^\s*\d+/.exec(text),n=m?Math.min(m[0].length,stop):0;put('n',0,n);i=n;
  if(l.kind==='comment'){put('c',i,stop);put('e',stop,text.length);return out;}
  let toks=[];try{toks=lex(text.slice(0,stop),n,new Proxy({},{has:()=>true,get:()=>'A'}));}catch(e){try{toks=lex(text.slice(0,e.a),n,new Proxy({},{has:()=>true,get:()=>'A'}));}catch{}}
  for(const t of toks){if(t.a>=stop)break;put('',i,t.a);const c=t.t==='num'||t.t==='time'?'d':t.t==='str'||t.t==='loc'?'p':t.t==='name'?(!t.dashed&&(S[t.up]||/^(THEN|ELSE)$/.test(t.up)||FUNCTIONS.has(t.up))&&!(t.up==='DAY'&&text[t.b]!=='(')?'k':!t.dashed&&STATUS.has(t.up)?'k':'p'):t.t==='prio'?'k':'';put(c,t.a,Math.min(t.b,stop));i=Math.min(t.b,stop);}
  put('',i,stop);put('e',stop,text.length);return out;
 }
 // The word under a column, for the value pop-up: {k, v, far} or null.
 function wordAt(l,col){
  if(l.kind!=='code')return null;let toks=[];const seen={};try{toks=lex(l.text,l.at,l.defs||seen);}catch(e){try{toks=lex(l.text.slice(0,e.a),l.at,l.defs||seen);}catch{return null;}}
  const t=toks.find(x=>col>=x.a&&col<=x.b&&['name','str','loc'].includes(x.t));if(!t)return null;if(t.t==='name'&&!t.dashed&&RESERVED.has(t.up)&&!RESIDENT.has(t.up))return null;
  if(t.t==='name'&&!t.dashed&&RESIDENT.has(t.up))return {k:'res',v:t.up,a:t.a,b:t.b};if(t.t==='loc')return {k:RESIDENT.has(t.v)?'res':'loc',v:t.v,a:t.a,b:t.b};const m=/^(.*):(\$(?:LOC|ARG)\d+|SECNDS|SECND[1-7])$/i.exec(t.v);return {k:'pt',v:t.v,far:m?[m[1],m[2].toUpperCase()]:null,a:t.a,b:t.b};
 }
 // The text as the panel keeps it: one space between words, no empty lines, statements in capital letters.
 const clean=text=>String(text).split(/\r?\n/).map(t=>t.replace(/[\^~#;\\|¶]/g,' ').replace(/>/g,'.GT.').replace(/</g,'.LT.').replace(/\s+/g,' ').trim()).filter(Boolean).join('\n');
 function capitals(line){
  if(line.kind!=='code'||line.err)return line.body;let out='',i=line.at;let toks;try{toks=lex(line.text,line.at,new Proxy({},{has:()=>true,get:()=>'A'}));}catch{return line.body;}
  for(const t of toks){out+=line.text.slice(i,t.a)+((t.t==='name'&&!t.dashed&&RESERVED.has(t.up))||t.t==='dot'||t.t==='prio'?line.text.slice(t.a,t.b).toUpperCase():line.text.slice(t.a,t.b));i=t.b;}return (out+line.text.slice(i)).trimEnd();
 }
 // A point name as it is typed in a program.
 const quote=(name,ptec)=>{const s=String(name);if(/^\$/.test(s))return s;if(RESIDENT.has(s))return s;return /^[A-Za-z][A-Za-z0-9]{0,5}$/.test(s)&&!RESERVED.has(s.toUpperCase())&&!(ptec&&PTEC_WORDS.has(s.toUpperCase()))?s:'"'+s+'"';};
 // Checks the name of a new point or program. Gives a text when it is wrong.
 function badName(name,kind='panel'){
  const max=LIMIT[kind].name;if(!name)return 'Type a name.';if(name.length>max)return 'A name has '+max+' characters at most.';if(RESERVED.has(name.toUpperCase()))return name+' is a reserved word.';
  if(kind==='ptec'&&/[^A-Z0-9 .?]/.test(name))return 'Use capital letters, numbers, spaces, . and ? only.';if(kind!=='ptec'&&/[^A-Za-z0-9 .,_'\-]/.test(name))return 'Use letters, numbers, spaces and . , - _ \u2019 only.';return '';
 }
 return {RESERVED,PRIORITY,STATUS,RESIDENT,FUNCTIONS,STATEMENTS,CATEGORIES,ARITH,NO_SAMPLE,LIMIT,FITS,menuOf,PTEC_OK,lex,read,readLine,paint,wordAt,clean,capitals,quote,badName,walk};
})();
if(typeof module!=='undefined')module.exports=PpclLang;

// Runs PPCL: a field panel with points, programs and two controllers on its FLN. One line of one program at a time, like the panel.
const PpclEngine=(()=>{
 const L=PpclLang,RATE=100,PROOF=3,PROOF_ALARM=10;// lines per second, seconds until a proof follows its command, seconds until a missing proof is an alarm
 const OBJECT={AI:0,AO:1,AV:2,BI:3,BO:4,BV:5,MO:14,MV:19},T2=['OFF','ON'],FSS=['STOP','SLOW','FAST'],OOA=['OFF','ON','AUTO'];
 const TYPES={
  LAI:{io:'AI',vo:'AV',ana:true,input:true,name:'Logical Analog Input'},LAO:{io:'AO',vo:'AV',ana:true,name:'Logical Analog Output'},LPACI:{io:'AI',vo:'AV',ana:true,input:true,name:'Logical Pulsed Accumulator Input'},
  LDI:{io:'BI',vo:'BV',input:true,states:T2,name:'Logical Digital Input'},LDO:{io:'BO',vo:'BV',states:T2,name:'Logical Digital Output'},L2SL:{io:'BO',vo:'BV',states:T2,proof:true,name:'Logical 2-State Latched'},L2SP:{io:'BO',vo:'BV',states:T2,proof:true,name:'Logical 2-State Pulsed'},
  LFSSL:{io:'MO',vo:'MO',states:FSS,proof:true,name:'Logical Fast/Slow/Stop Latched'},LFSSP:{io:'MO',vo:'MO',states:FSS,proof:true,name:'Logical Fast/Slow/Stop Pulsed'},LOOAL:{io:'MO',vo:'MO',states:OOA,proof:true,name:'Logical On/Off/Auto Latched'},LOOAP:{io:'MO',vo:'MO',states:OOA,proof:true,name:'Logical On/Off/Auto Pulsed'},
  LENUM:{io:'MV',vo:'MV',ana:true,name:'Logical Enumerated'}
 };
 const objectOf=p=>TYPES[p.type][p.virt?'vo':'io'],identify=p=>OBJECT[objectOf(p)]+','+p.inst,isInput=p=>!!TYPES[p.type].input&&!p.virt,statesOf=p=>p.states||TYPES[p.type].states||null;
 class Stop extends Error{}
 const stop=text=>{throw new Stop(text);},near=(a,b)=>Math.fround(a)===Math.fround(b);
 const two=n=>String(n).padStart(2,'0');

 function create(project){
  const rts=new WeakMap(),rps=new WeakMap(),extras=new WeakMap(),ex=d=>{let x=extras.get(d);if(!x)extras.set(d,x={pdl:0,areas:{},loads:{}});return x;},sim={project,t:0,log:[],onOip:null};
  const rt=p=>{let r=rts.get(p);if(!r)rts.set(p,r={proof:false,proofAt:0,alarm:'',alarmAt:null,forced:false,total:0,badAt:null,chg:null,last:undefined});return r;};
  const fresh=()=>({i:0,lines:[],trace:new Set(),fail:new Map(),loc:{},named:{},sec:{},st:new WeakMap(),frames:[],pass:0,pwr:false,days:null,holidays:null,now:null});
  const rp=g=>{let r=rps.get(g);if(!r)rps.set(g,r=fresh());return r;};
  const clock=()=>new Date(project.clock),hours=()=>{const d=clock();return d.getUTCHours()+d.getUTCMinutes()/60+d.getUTCSeconds()/3600;};
  const device=id=>project.devices.find(d=>d.id===id),panel=()=>project.devices[0],parentOf=d=>d.kind==='ptec'?panel():d;

  // ---- Points ----
  function slotOf(p){if(isInput(p))return null;for(let k=1;k<=16;k++)if(p.slots?.[k]!==undefined&&p.slots[k]!==null)return k;return 17;}
  function value(p){if(p.oos)return p.oosv??0;if(isInput(p))return p.in??0;if(p.hand!==null&&p.hand!==undefined)return p.hand;const k=slotOf(p);return k===17?p.def??0:p.slots[k];}
  function text(p,v=value(p)){if(v===null||v===undefined)return 'NULL';const s=statesOf(p);if(s)return s[Math.round(v)]??String(v);return Number(v).toFixed(p.dec??2);}
  const withUnits=(p,v)=>text(p,v)+(statesOf(p)||!p.units?'':' '+p.units);
  function right(p,v){const s=statesOf(p);if(s&&!s[v])return 'A digital point takes '+(s.length===3?'0, 1 or 2':'0 or 1')+'.';return Number.isFinite(v)?'':'That isn\u2019t a number.';}
  // Commands a point at a priority. Gives '' or the reason why it didn't work.
  function command(p,v,slot,who=null){
   const wrong=right(p,v);if(wrong)return wrong;if(p.failed)return 'The point has failed.';
   if(isInput(p)){if(!p.oos)return 'An input takes a value only when it is out of service.';p.oosv=v;return '';}
   if(p.oos){if(who)return 'The point is out of service.';p.oosv=v;return '';}
   const was=value(p);p.slots={...p.slots,[slot]:v};if(value(p)!==was)rt(p).chg=who;return '';
  }
  function release(p,slot,who=null){if(isInput(p))return 'An input has no priorities.';const was=value(p);if(p.slots){const s={...p.slots};delete s[slot];p.slots=s;}if(value(p)!==was)rt(p).chg=who;return '';}
  function find(dev,name){
   const own=dev.points.find(p=>p.name===name);if(own)return {p:own,dev};if(dev.kind==='ptec')return null;
   const m=/^!?([^:]+):(.+)$/.exec(name);if(m){const d=device(m[1]);const p=d?.points.find(x=>x.name===m[2]);if(p)return {p,dev:d};}
   const tec=project.devices.find(d=>d.kind==='ptec'&&d.id===name);return tec?{tec}:null;
  }
  const typeFor=dev=>name=>{const f=find(dev,name);return f?{type:f.tec?'TEC':f.p.type}:null;};

  // ---- Programs ----
  const read=(dev,source)=>L.read(source,{ptec:dev.kind==='ptec',find:typeFor(dev)});
  const source=g=>g.lines.map(l=>l.n+' '+l.text).join('\n');
  // Makes the lines of a program ready to run. Lines that didn't change keep their timers.
  function ready(dev,g){
   const r=rp(g),old=new Map(r.lines.map(l=>[l.n+' '+l.body,l]));r.lines=read(dev,source(g)).lines.filter(l=>l.kind!=='empty');
   r.lines.forEach((l,k)=>{const was=old.get(l.n+' '+l.body);if(was?.node&&l.node)l.node=was.node;l.src=g.lines[k];});r.notes=r.lines.every(l=>l.kind==='comment');if(r.i>=r.lines.length)r.i=0;
   for(const n of [...r.trace])if(!r.lines.some(l=>l.n===n))r.trace.delete(n);for(const n of [...r.fail.keys()])if(!r.lines.some(l=>l.n===n))r.fail.delete(n);
  }
  const refresh=()=>{for(const d of project.devices)for(const g of d.programs)ready(d,g);};
  // Saves text into a program. New and changed lines are disabled in a panel and enabled in a PTEC. Lines with errors are left out.
  function save(dev,g,source_){
   const r=read(dev,source_),old=new Map(g.lines.map(l=>[l.n,l])),lost=[];const next=[];
   for(const l of r.lines){if(l.kind==='empty')continue;if(l.err){lost.push(l.n??l.row+1);continue;}const text=L.clean(L.capitals(l)),was=old.get(l.n),same=was?.text===text;if(!same)rp(g).trace.delete(l.n);next.push({n:l.n,text,on:same?was.on:dev.kind==='ptec'});}
   g.lines=next;ready(dev,g);return {lost,off:next.filter(l=>!l.on).length};
  }
  function enable(g,on,a=1,b=32767){let n=0;for(const l of g.lines)if(l.n>=a&&l.n<=b){if(l.on!==on)n++;l.on=on;if(!on)rp(g).fail.delete(l.n);}return n;}
  function clearTrace(g){const r=rp(g);r.trace.clear();r.fail.clear();r.i=0;r.frames=[];r.pass++;}
  // State of a line: E or D, T, U, F.
  function flags(g,n){const r=rp(g),l=r.lines.find(x=>x.n===n),s=g.lines.find(x=>x.n===n);if(!s)return ['','','',''];return [s.on?'E':'D',r.trace.has(n)?'T':'',l?.unres?.length?'U':'',r.fail.has(n)?'F':''];}

  // ---- Values in a line ----
  const seconds=(r,name)=>{const s=r.sec[name];return s?Math.min(9999,s.v+Math.floor(sim.t-s.t+1e-6)):0;};
  function resident(e,name){
   const d=clock(),pan=parentOf(e.dev);
   if(/^SECND/.test(name)){if(!e.r.sec[name])e.r.sec[name]={v:0,t:sim.t};return seconds(e.r,name);}
   if(/^NODE/.test(name))return (project.failedNodes||[]).includes(+name.slice(4))?0:1;
   switch(name){
    case 'TIME':return d.getUTCHours()+d.getUTCMinutes()/60;case 'CRTIME':return hours();case 'DAY':return d.getUTCDay()||7;case 'DAYOFM':return d.getUTCDate();case 'MONTH':return d.getUTCMonth()+1;
    case '$BATT':return project.battery??100;case '$PDL':return ex(pan).pdl;case 'LINK':return project.link===false?0:1;case 'ALMCNT':return alarms(pan).length;case 'ALMCT2':return alarms(pan).filter(p=>p.cnt2).length;
   }return 0;
  }
  const alarms=d=>d.points.filter(p=>rt(p).alarm);
  // Where a name points to. Gives {p} for a point, {tec} for a controller, or {get, set} for a local or a timer.
  function target(e,x){
   if(x.k==='pt'){
    if(x.far){const g=e.dev.programs.find(q=>q.name===x.far[0]);if(!g)stop('The program '+x.far[0]+' doesn\u2019t exist.');const r=rp(g),n=x.far[1];return /^SECND/.test(n)?{get:()=>seconds(r,n),set:v=>{r.sec[n]={v,t:sim.t};}}:{get:()=>r.loc[n]||0,set:v=>{r.loc[n]=v;}};}
    return find(e.dev,x.v)||stop(x.v+' isn\u2019t in the point database.');}
   if(x.k==='loc'){
    const arg=/^\$ARG(\d+)$/.exec(x.v),f=e.frame;if(arg&&f){const n=+arg[1]-1,a=f.args[n];if(a&&['pt','loc','res'].includes(a.k))return target({...e,frame:f.up},a);return {get:()=>f.vals[n]??0,set:v=>{f.vals[n]=v;}};}
    const box=/^\$LOC\d+$|^\$ARG/.test(x.v)?e.r.loc:e.r.named;return {get:()=>box[x.v]||0,set:v=>{box[x.v]=v;}};}
   if(x.k==='res')return /^SECND/.test(x.v)?{get:()=>resident(e,x.v),set:v=>{if(v<0||v>9999)stop('A seconds counter takes 0 to 9999.');e.r.sec[x.v]={v:Math.floor(v),t:sim.t};}}:{get:()=>resident(e,x.v),set:()=>stop(x.v+' can\u2019t be set.')};
   return stop('A point goes here.');
  }
  function status(e,x,word){
   if(x.k==='res'){if(x.v==='$BATT')return {OK:100,LOW:50,DEAD:0}[word]===resident(e,'$BATT');if(/^NODE/.test(x.v)&&word==='FAILED')return !resident(e,x.v);return near(resident(e,x.v),{ON:1,OFF:0}[word]??NaN);}
   const t=target(e,x);if(t.tec){const m=t.tec.points.find(p=>p.name==='DAY.NGT');if(word==='FAILED')return !!t.tec.failed;return word==='DAYMOD'?value(m)===0:word==='NGTMOD'?value(m)===1:stop('Compare a controller with DAYMOD, NGTMOD or FAILED.');}
   if(!t.p)return near(t.get(),{ON:1,OFF:0}[word]??stop('Compare this with a number, ON or OFF.'));
   const p=t.p,v=value(p),n=statesOf(p)?.length;if(L.PRIORITY[word]){const s=slotOf(p);return word==='@NONE'?s>=15:s===L.PRIORITY[word];}
   switch(word){case 'ON':return n===3&&/^LFSS/.test(p.type)?v>0:v===1;case 'OFF':return v===0;case 'FAST':return /^LFSS/.test(p.type)&&v===2;case 'SLOW':return /^LFSS/.test(p.type)&&v===1;case 'AUTO':return /^LOOA/.test(p.type)&&v===2;case 'PRFON':return rt(p).proof;case 'ALARM':return !!rt(p).alarm;case 'FAILED':return !!p.failed||!!t.dev?.failed;case 'HAND':return p.hand!==null&&p.hand!==undefined;}
   return stop(word+' doesn\u2019t go with a point.');
  }
  function evaluate(e,x){
   switch(x.k){
    case 'num':case 'time':return x.v;case 'neg':return -evaluate(e,x.x);
    case 'pt':case 'loc':case 'res':{const t=target(e,x);if(t.tec)stop(x.v+' is a controller, not a point.');return t.p?value(t.p):t.get();}
    case 'fn':{
     if(x.v==='TOTAL'){const t=target(e,x.x);if(!t.p)stop('TOTAL needs a point.');return totalOf(t.p);}if(x.v==='ALMPRI'||x.v==='COM')stop(x.v+' isn\u2019t simulated.');
     const v=evaluate(e,x.x),r=Math.PI/180;const out={SQRT:()=>v<0?stop('SQRT of a negative number.'):Math.sqrt(v),EXP:()=>Math.exp(v),LOG:()=>v<=0?stop('LOG needs a number above 0.'):Math.log(v),SIN:()=>Math.sin(v*r),COS:()=>Math.cos(v*r),TAN:()=>Math.tan(v*r),ATN:()=>Math.atan(v)/r}[x.v]();return Number.isFinite(out)?out:stop('The result is too large.');}
    case 'bin':{
     const {op,l,r}=x;if(r.k==='st'||r.k==='prio')return +(status(e,l,r.v)===(op==='EQ'));if(l.k==='st'||l.k==='prio')return +(status(e,r,l.v)===(op==='EQ'));
     const a=evaluate(e,l),b=evaluate(e,r);
     switch(op){case '+':return a+b;case '-':return a-b;case '*':return a*b;case '/':return b===0?stop('Division by 0.'):a/b;case 'ROOT':{const v=b===0?NaN:Math.pow(a,1/b);return Number.isFinite(v)?v:stop('This root has no result.');}
      case 'EQ':return +near(a,b);case 'NE':return +!near(a,b);case 'GT':return +(a>b&&!near(a,b));case 'LT':return +(a<b&&!near(a,b));case 'GE':return +(a>b||near(a,b));case 'LE':return +(a<b||near(a,b));
      case 'AND':return +(!!a&&!!b);case 'OR':return +(!!a||!!b);case 'XOR':return +(!!a!==!!b);case 'NAND':return +!(a&&b);}
    }
   }return stop('This can\u2019t be calculated.');
  }
  // Writes a value from a program line.
  function put(e,x,v,prio){
   const t=target(e,x);if(t.tec)stop(x.v+' is a controller, not a point.');if(!t.p){t.set(v);return;}
   const slot=prio??e.g.priority;if(e.dev.kind==='panel'&&t.dev.kind==='ptec'&&slot>15)stop('A PTEC point needs a program priority of 15 or higher.');
   const no=command(t.p,v,slot,{r:e.r,pass:e.r.pass,n:e.n});if(no)stop(x.v+': '+no);
  }
  const point=(e,x)=>target(e,x).p||stop('A point goes here.');
  function state(e,node,make){let s=e.r.st.get(node);if(!s)e.r.st.set(node,s=make());return s;}
  const totalOf=p=>rt(p).total/({Seconds:1,Minutes:60,Hours:3600}[p.tot]||1);

  // ---- Statements ----
  const all=(e,n,list,v,prio)=>{let first='';for(const x of list)try{put(e,x,v,prio);}catch(k){if(!(k instanceof Stop))throw k;first=first||k.message;}if(first)stop(first);};
  const same=v=>(e,n)=>all(e,n,n.args,v,n.prio),emergency=v=>(e,n)=>all(e,n,n.args,v,12),each=(e,n,fn,from=0)=>{for(const x of n.args.slice(from))fn(point(e,x));};
  const dayMode=e=>{const h=e.r.holidays,d=clock();if(h)for(let k=0;k<h.length;k+=2)if(h[k]===d.getUTCMonth()+1&&h[k+1]===d.getUTCDate())return 16;return e.r.days?e.r.days[(d.getUTCDay()||7)-1]:1;};
  const inside=(a,b)=>{const h=hours();return a<=b?h>=a&&h<b:h>=a||h<b;};
  const RUN={
   ON:same(1),OFF:same(0),FAST:same(2),SLOW:same(1),AUTO:same(2),EMON:emergency(1),EMOFF:emergency(0),EMFAST:emergency(2),EMSLOW:emergency(1),EMAUTO:emergency(2),
   SET(e,n){all(e,n,n.args.slice(1),evaluate(e,n.args[0]),n.prio);},EMSET(e,n){all(e,n,n.args.slice(1),evaluate(e,n.args[0]),12);},
   '='(e,n){put(e,n.to,evaluate(e,n.from));},
   RELEAS(e,n){each(e,n,p=>release(p,n.prio??e.g.priority,{r:e.r,pass:e.r.pass,n:e.n}));},
   IF(e,n){if(evaluate(e,n.test))exec(e,n.then);else if(n.other)exec(e,n.other);},
   GOTO(e,n){jump(e,n.line);},
   GOSUB(e,n){if(e.r.frames.length>=8)stop('Too many subroutines inside each other.');const f={args:n.args,vals:n.args.map(a=>['pt','loc','res'].includes(a.k)?0:evaluate(e,a)),up:e.frame,back:e.r.i};jump(e,n.line);e.r.frames.push(f);},
   RETURN(e){const f=e.r.frames.pop();if(!f)stop('RETURN without a GOSUB.');e.r.i=f.back;},
   ONPWRT(e,n){if(!e.r.pwr)return;e.r.pwr=false;jump(e,n.args[0]);},
   SAMPLE(e,n){const s=state(e,n,()=>({due:-1}));if(sim.t<s.due)return;s.due=sim.t+Math.max(0,evaluate(e,n.time));exec(e,n.run);},
   MIN(e,n){put(e,n.args[0],Math.min(...n.args.slice(1).map(x=>evaluate(e,x))));},MAX(e,n){put(e,n.args[0],Math.max(...n.args.slice(1).map(x=>evaluate(e,x))));},
   TIMAVG(e,n){const s=state(e,n,()=>({due:-1,list:[]})),[out,st,count,input]=n.args;if(sim.t<s.due)return;s.due=sim.t+Math.max(1,evaluate(e,st));s.list.push(evaluate(e,input));while(s.list.length>Math.max(1,count))s.list.shift();put(e,out,s.list.reduce((a,b)=>a+b,0)/s.list.length);},
   WAIT(e,n){
    const [time,trig,cmd,mode]=n.args,p=target(e,trig),now=(p.p?value(p.p):p.get())>0,s=state(e,n,()=>({seen:now,at:null})),on=mode>=10;
    if(now!==s.seen){const c=p.p&&rt(p.p).chg,hidden=c&&c.r===e.r&&c.pass===e.r.pass&&c.n<e.n;s.at=now===on&&!hidden?sim.t:null;s.seen=now;}
    if(s.at!==null&&sim.t-s.at>=evaluate(e,time)-1e-6){s.at=null;put(e,cmd,mode%10);}
   },
   DBSWIT(e,n){const [type,input,low,high,...pts]=n.args,v=evaluate(e,input);if(v>evaluate(e,high))all(e,n,pts,type?0:1);else if(v<evaluate(e,low))all(e,n,pts,type?1:0);},
   TABLE(e,n){
    const [input,out,...xy]=n.args,v=evaluate(e,input),pts=[];for(let k=0;k<xy.length;k+=2)pts.push([evaluate(e,xy[k]),evaluate(e,xy[k+1])]);
    let y=pts.at(-1)[1];if(v<=pts[0][0])y=pts[0][1];else for(let k=1;k<pts.length;k++)if(v<=pts[k][0]){const [a,b]=[pts[k-1],pts[k]];y=b[0]===a[0]?b[1]:a[1]+(v-a[0])*(b[1]-a[1])/(b[0]-a[0]);break;}put(e,out,y);
   },
   LOOP(e,n){
    const [type,pv,cv,...rest]=n.args,[sp,pg,ig,dg,st,bias,lo,hi]=rest.slice(0,8).map(x=>evaluate(e,x)),s=state(e,n,()=>({due:-1,i:0,was:null,at:sim.t}));if(sim.t<s.due-1e-6)return;
    const err=(evaluate(e,pv)-sp)*(type===128?-1:1),dt=s.was===null?0:Math.max(0.01,Math.min(sim.t-s.at,Math.max(1,st)*3)),P=pg/1000*err,D=dt?dg/1000*(err-s.was)/dt:0,step=ig/1000*err*dt,out=bias+P+s.i+step+D;
    if(!(out>hi&&step>0)&&!(out<lo&&step<0))s.i+=step;s.was=err;s.at=sim.t;s.due=sim.t+Math.max(0,st);s.show={err,P,I:s.i,D,bias};put(e,cv,Math.max(lo,Math.min(hi,bias+P+s.i+D)));
   },
   ALARM(e,n){each(e,n,p=>{if(!p.alm)stop(p.name+' isn\u2019t alarmable.');rt(p).forced=true;rt(p).alarm=rt(p).alarm||'ALARM';});},NORMAL(e,n){each(e,n,p=>{rt(p).forced=false;rt(p).alarm='';rt(p).badAt=null;});},
   ENALM(e,n){each(e,n,p=>{p.almOff=false;});},DISALM(e,n){each(e,n,p=>{p.almOff=true;rt(p).alarm='';});},HLIMIT(e,n){const v=evaluate(e,n.args[0]);each(e,n,p=>{p.hi=v;},1);},LLIMIT(e,n){const v=evaluate(e,n.args[0]);each(e,n,p=>{p.lo=v;},1);},
   INITTO(e,n){const v=evaluate(e,n.args[0]);each(e,n,p=>{rt(p).total=v*({Seconds:1,Minutes:60,Hours:3600}[p.tot]||1);},1);},
   INSERVICE(e,n){each(e,n,p=>{p.oos=false;});},OUTOFSERVICE(e,n){each(e,n,p=>{if(!p.oos){p.oosv=value(p);p.oos=true;}});},
   ACT(e,n){enableLines(e,n,true);},ENABLE(e,n){enableLines(e,n,true);},DEACT(e,n){enableLines(e,n,false);},DISABL(e,n){enableLines(e,n,false);},
   DAY(e,n){mode(e,n,0);},NIGHT(e,n){mode(e,n,1);},
   OIP(e,n){const s=state(e,n,()=>({was:false})),now=evaluate(e,n.args[0])>0;if(now&&!s.was)sim.onOip?.(e.dev,e.g,n.args[1].v);s.was=now;},
   TODMOD(e,n){e.r.days=n.args;},HOLIDA(e,n){e.r.holidays=n.args;},
   TOD(e,n){const [m,again,on,off,...pts]=n.args;daily(e,n,m,again,on,off,v=>all(e,n,pts,v?1:0));},
   TODSET(e,n){const [m,again,t1,v1,t2,v2,...pts]=n.args;daily(e,n,m,again,t1,t2,v=>all(e,n,pts,evaluate(e,v?v1:v2)));},
   PDLMTR(e,n){
    const [area,hist,calc,win,,warn,...m]=n.args,a=areaOf(e,area),s=state(e,n,()=>({at:sim.t,sum:0,due:sim.t+60*evaluate(e,calc),list:[],from:sim.t}));let kw=0;for(let k=0;k<m.length;k+=2){const t=m[k].k==='pt'?target(e,m[k]):{};kw+=t.p?.failed?evaluate(e,m[k+1]):evaluate(e,m[k]);}
    s.sum+=kw*(sim.t-s.at);s.at=sim.t;a.kw=kw;const every=60*Math.max(1,evaluate(e,calc)),w=60*evaluate(e,win);if(sim.t<s.due)return;
    s.list.push({t:sim.t,kw:s.sum/every});s.sum=0;s.due=sim.t+every;s.list=s.list.filter(x=>x.t>sim.t-w/2-1);const avg=s.list.reduce((q,x)=>q+x.kw,0)/s.list.length,h=evaluate(e,hist)/100;
    a.pred=h*avg+(1-h)*kw;a.ready=sim.t-s.from>=w/2-1;a.fresh=true;a.warn=!!warn;ex(e.dev).pdl=a.pred;
   },
   PDLSET(e,n){const [area,flag,...sp]=n.args,a=areaOf(e,area),h=hours();let v=evaluate(e,sp[0]);for(let k=0;k<sp.length;k+=2){v=evaluate(e,sp[k]);if(h<=evaluate(e,sp[k+1]))break;}a.sp=v;if(a.fresh){a.fresh=false;put(e,flag,0);if(a.ready&&a.pred>v)put(e,flag,1);}},
   PDLDPG(e,n){const a=areaOf(e,n.args[0]),pairs=n.args.slice(1);if(!a.ready||a.sp===undefined)return;const kws=pairs.filter((_,k)=>!(k%2)).map(x=>evaluate(e,x)),sum=kws.reduce((x,y)=>x+y,0),over=a.pred-a.sp;kws.forEach((k,i)=>put(e,pairs[i*2+1],Math.max(0,sum?k-over*k/sum:-over/kws.length)));},
   PDLDAT(e,n){const all=ex(e.dev).loads,id=e.g.name+' '+e.n;all[id]={n:e.n,g:e.g,args:n.args,keep:all[id]?.keep||{shed:false,at:-1e9,back:-1e9,held:false}};},
   PDL(e,n){
    const [area,tot,target_,...g]=n.args,goal=evaluate(e,target_),a=areaOf(e,area),mine=Object.values(ex(e.dev).loads).filter(l=>l.g===e.g),on=l=>value(point(e,l.args[0]))>0,num=(l,k)=>evaluate(e,l.args[k]);let kw=0;const order=[];
    for(let k=0;k<12;k+=3){if(!g[k])continue;const list=mine.filter(l=>l.n>=g[k]&&l.n<=g[k+1]).sort((x,y)=>x.n-y.n);if(g[k+2])list.sort((x,y)=>x.keep.at-y.keep.at||x.n-y.n);order.push(...list);}
    for(const l of order)if(on(l))kw+=num(l,4);
    for(const l of order){const s=l.keep,p=point(e,l.args[0]);if(s.held&&sim.t-s.back>=60*num(l,1)){s.held=false;release(p,14);}if(s.shed&&sim.t-s.at>=60*num(l,2)&&(sim.t-s.at>=60*num(l,3)||kw+num(l,4)<=goal)){s.shed=false;s.back=sim.t;s.held=true;kw+=num(l,4);command(p,1,14);}}
    if(a.ready)for(const l of order){if(kw<=goal)break;const s=l.keep;if(!s.shed&&!s.held&&on(l)){s.shed=true;s.at=sim.t;kw-=num(l,4);command(point(e,l.args[0]),0,14);}}
    put(e,tot,kw);
   }
  };
  const areaOf=(e,n)=>ex(e.dev).areas[n]??={pred:0,ready:false};
  function enableLines(e,n,on){for(const k of n.args){const l=e.g.lines.find(x=>x.n===k);if(!l)stop('Line '+k+' isn\u2019t in this program.');l.on=on;}}
  function mode(e,n,v){for(const x of n.args){const t=target(e,x);if(!t.tec)stop(x.v+' isn\u2019t an equipment controller.');command(t.tec.points.find(p=>p.name==='DAY.NGT'),v,15);}}
  function daily(e,n,m,again,a,b,go){const s=state(e,n,()=>({was:null}));if(!(m&dayMode(e))){s.was=null;return;}const now=inside(evaluate(e,a),evaluate(e,b));if(s.was===null?again>0:now!==s.was)go(now);s.was=now;}
  function jump(e,line){const k=e.r.lines.findIndex(l=>l.n===line);if(k<0)stop('Line '+line+' isn\u2019t in this program.');if(k<=e.r.lines.findIndex(l=>l.n===e.n))e.r.pass++;e.r.i=k;}
  function exec(e,n){const fn=RUN[n.k];if(fn)fn(e,n);else if(!['DEFINE','LOCAL'].includes(n.k))e.skip=n.k;}

  // ---- Running ----
  // Runs the next enabled line of a program. Gives its number, or 0 when there is nothing to run.
  function line(dev,g){
   const r=rp(g),n=r.lines.length;if(!n||r.notes)return 0;let k=r.i,tries=0;while(tries<n&&!r.lines[k%n].src.on){k++;tries++;}if(tries===n)return 0;
   if(k>=n){k%=n;r.pass++;r.frames=[];r.pwr=false;}const l=r.lines[k];r.now=l.n;r.i=k+1;if(l.kind==='comment'){r.trace.add(l.n);wrap(r);return l.n;}
   if(l.err||l.unres?.length||!l.node){wrap(r);return l.n;}
   r.trace.add(l.n);const e={dev,g,r,n:l.n,frame:r.frames.at(-1)||null};
   try{exec(e,l.node);r.fail.delete(l.n);}catch(x){if(!(x instanceof Stop))throw x;r.fail.set(l.n,x.message);}
   wrap(r);return l.n;
  }
  const wrap=r=>{if(r.i>=r.lines.length){r.i=0;r.pass++;r.frames=[];r.pwr=false;}};
  const turn=new Map();
  // One turn of a device: the next program runs one line.
  function step(dev){if(dev.failed||dev.stopped)return;const list=dev.programs;if(!list.length)return;let k=(turn.get(dev)??-1)+1;for(let tries=0;tries<list.length;tries++,k++)if(line(dev,list[k%list.length])){turn.set(dev,k%list.length);return;}}
  function second(){
   for(const d of project.devices)for(const p of d.points){
    const r=rt(p),v=value(p),T=TYPES[p.type];
    if(p.tot&&p.tot!=='None')r.total+=T.ana?v:v>0?1:0;
    if(T.proof){const want=p.proof==='on'?true:p.proof==='off'?false:v>0;if(r.proof!==want){if(p.proof&&p.proof!=='auto')r.proof=want;else{r.proofAt=r.proofAt||sim.t;if(sim.t-r.proofAt>=PROOF){r.proof=want;r.proofAt=0;}}}else r.proofAt=0;}
    if(!p.alm||p.almOff){if(!r.forced)r.alarm='';continue;}if(r.forced)continue;
    let why='',calm=true;if(T.ana){const band=p.band||0;if(p.hi!==undefined&&p.hi!==null&&v>p.hi)why='HIGH';else if(p.lo!==undefined&&p.lo!==null&&v<p.lo)why='LOW';calm=!((p.hi??Infinity)-band<=v&&r.alarm==='HIGH')&&!((p.lo??-Infinity)+band>=v&&r.alarm==='LOW');}
    else if(T.proof){if((v>0)!==r.proof)why='PROOF';}else if(v===(p.almAt??1))why='ALARM';
    if(why){r.badAt??=sim.t;if(sim.t-r.badAt>=(T.proof?PROOF_ALARM:p.dly||0)&&!r.alarm){r.alarm=why;r.alarmAt=project.clock;r.ack=false;}else if(r.alarm&&why!==r.alarm)r.alarm=why;}else{r.badAt=null;if(calm)r.alarm='';}
   }
  }
  // Moves time forward. Every hundredth of a second each device runs one line.
  let rest=0,sec=0;
  function advance(dt){rest+=dt*RATE;let n=0;while(rest>=1&&n<200000){rest--;n++;sim.t+=1/RATE;project.clock+=1000/RATE;for(const d of project.devices)step(d);if(++sec>=RATE){sec=0;second();}}return n;}
  function power(){
   for(const d of project.devices)for(const g of d.programs){const r=rp(g),lines=r.lines;rps.set(g,Object.assign(fresh(),{lines,notes:r.notes,pwr:true}));for(const l of lines)l.unres=l.unres||[];if(d.kind==='ptec')for(const l of g.lines)l.on=true;}
   for(const d of project.devices)extras.delete(d);turn.clear();
  }
  // What a name of a program shows in Referenced Points and in the pop-up.
  function peek(dev,g,x){
   const e={dev,g,r:rp(g),n:0,frame:rp(g).frames.at(-1)||null};
   try{if(x.k==='pt'&&!x.far){const f=find(dev,x.v);if(!f)return {text:'Pending'};if(f.tec)return {text:value(f.tec.points.find(p=>p.name==='DAY.NGT'))?'NIGHT':'DAY',kind:'tec'};return {p:f.p,dev:f.dev,text:withUnits(f.p),v:value(f.p),kind:TYPES[f.p.type].ana?'ana':statesOf(f.p).length===3?'multi':'dig'};}
    const t=target(e,x);if(x.v==='TIME'){const d=clock();return {text:d.getUTCHours()+':'+two(d.getUTCMinutes()),kind:'time'};}const v=t.get();return {text:Number.isInteger(v)?String(v):v.toFixed(3),v,kind:x.k==='res'&&/^(DAY|DAYOFM|MONTH|CRTIME)$/.test(x.v)?'time':'ana'};
   }catch(k){if(!(k instanceof Stop))throw k;return {text:'Pending'};}
  }
  refresh();for(const d of project.devices)for(const p of d.points){const r=rt(p);if(TYPES[p.type].proof)r.proof=p.proof==='on'||(p.proof!=='off'&&value(p)>0);}
  return Object.assign(sim,{device,panel,find,value,text,withUnits,slotOf,command,release,rt,rp,read,source,save,enable,clearTrace,flags,ready,refresh,advance,line,step,second,power,alarms:()=>project.devices.flatMap(d=>alarms(d).map(p=>({p,dev:d}))),totalOf,peek,evaluate,hours,clock,right,loopOf:(g,n)=>{const l=rp(g).lines.find(x=>x.n===n);let s=null;const seek=x=>{if(!x||typeof x!=='object')return;if(x.k==='LOOP'){s=rp(g).st.get(x);return;}for(const k of ['then','other','run'])seek(x[k]);};seek(l?.node);return s?.show||null;}});
 }
 // A device and a point for a new project.
 let made=0;
 const newPoint=(dev,o)=>{const p={name:'',type:'LAO',virt:false,desc:'',units:'',dec:2,def:0,slots:{},in:0,hand:null,failed:false,oos:false,proof:'auto',alm:false,tot:'None',...o};if(!p.inst){let n=1;const same=dev.points.filter(q=>objectOf(q)===objectOf(p)).map(q=>q.inst);while(same.includes(n))n++;p.inst=n;}made++;return p;};
 return {create,TYPES,OBJECT,RATE,objectOf,identify,isInput,statesOf,newPoint};
})();
if(typeof module!=='undefined')module.exports=PpclEngine;

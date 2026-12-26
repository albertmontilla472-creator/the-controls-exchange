// The HMI terminal of the panel: prompts, menus and reports as text. One letter picks a word, Enter takes the value in the prompt.
const PpclTerm=(()=>{
 const L=PpclLang,E=PpclEngine,LINE='-'.repeat(79),MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'],WEEK=['SUN','MON','TUE','WED','THU','FRI','SAT'],two=n=>String(n).padStart(2,'0');
 // Menus: [words with the key as a capital letter, what each key does]
 const MENU={
  main:{text:'Point, Application, Time, System, Bye?',keys:{P:'point',A:'app',T:'time',S:'system',B:'bye'}},
  point:{text:'Command, Release, Log, dIsplay, Quit?',keys:{C:'pcommand',R:'prelease',L:'plog',I:'pdisplay',Q:'main'}},
  app:{text:'Ppcl, Quit?',keys:{P:'ppcl',Q:'main'}},
  ppcl:{text:'Log, Display, Edit, Find, eNable, dIsable, Trace, Quit?',keys:{L:'log',D:'display',E:'edit',F:'findline',N:'enable',I:'disable',T:'trace',Q:'app'}},
  edit:{text:'Add, Modify, Copy, Delete, Look, Quit?',keys:{A:'add',M:'modify',C:'copy',D:'delete',L:'look',Q:'ppcl'}}
 };
 function open(sim,onChange=()=>{}){
  const T={out:[],menu:'main',prog:'',ask:null,on:false,prefill:''},dev=()=>sim.panel();
  const say=(...t)=>{T.out.push(...t.flat());while(T.out.length>400)T.out.shift();},stamp=title=>{const d=sim.clock(),h=d.getUTCHours();return [two(d.getUTCMonth()+1)+'/'+two(d.getUTCDate())+'/'+d.getUTCFullYear()+' '+WEEK[d.getUTCDay()]+' '.repeat(Math.max(1,30-Math.ceil(title.length/2)-10))+title+' '.repeat(Math.max(1,20-Math.floor(title.length/2)))+two(h%12||12)+':'+two(d.getUTCMinutes())+(h<12?'am':'pm'),LINE];};
  const programs=()=>dev().programs,prog=n=>programs().find(g=>g.name===n);
  const match=n=>{if(!n||n==='*')return programs();const r=new RegExp('^'+n.split('*').map(x=>x.replace(/[.+?^${}()|[\]\\]/g,'\\$&')).join('.*')+'$');return programs().filter(g=>r.test(g.name));};
  const wrap=(head,text)=>{const w=66,out=[];let rest=text;while(rest.length>w){let k=rest.lastIndexOf(' ',w);if(k<20)k=w;out.push(rest.slice(0,k));rest=rest.slice(k).trimStart();}out.push(rest);return out.map((x,i)=>(i?' '.repeat(13):head)+x);};
  function report(list,a,b,only=()=>true){for(const g of list){say('PPCL program <'+g.name+'>','Field panel <'+dev().num+'>','State Line Statement',LINE);for(const l of g.lines)if(l.n>=a&&l.n<=b&&only(g,l)){const f=sim.flags(g,l.n);say(wrap(((f[0]||' ')+(f[1]||' ')+(f[2]||' ')+(f[3]||' ')).padEnd(7)+String(l.n).padEnd(6),l.text));}}say('End of report','');}
  // Asks for the values of a command one after the other: [label, start value, check]
  function questions(list,done){const got=[];let k=0;const next=()=>{if(k>=list.length){T.ask=null;done(...got);return;}const [label,start='',check]=list[k];T.ask={label:'>'+(label.padEnd(30))+': ',value:typeof start==='function'?start(...got):start,take:v=>{const no=check?.(v,...got);say(T.ask.label+v);if(no){say(no);return;}got.push(v);k++;next();}};};next();}
  const NAME=['Program name',()=>T.prog,v=>v==='?'?programs().map((g,i)=>'  '+(i+1)+'  '+g.name).join('\n')||'No programs':prog(v)?(T.prog=v,''):'Program not found'],ANY=['Program name',()=>'*',v=>match(v).length?'':'Program not found'],num=v=>v===''||(/^\d+$/.test(v)&&+v>=1&&+v<=32767)?'':'Type a line number from 1 to 32767',FIRST=['First line number','',num],LAST=['Last line number','',num],POINT=['Point system name','',v=>dev().points.some(p=>p.name===v)?'':'E3 Point not found'];
  const point=n=>dev().points.find(p=>p.name===n),slot=p=>{const s=sim.slotOf(p);return s===null?'':s===17?'NONE':({8:'OPER',10:'SMOKE',12:'EMER',14:'PDL',16:'NONE'}[s]||'BN'+two(s));};
  const add=(g,text)=>{const r=sim.read(dev(),text),l=r.lines[0];if(!l||l.kind==='empty')return 'R1 No line number';if(l.err)return l.err.code+' '+l.err.text;const old=g.lines.find(x=>x.n===l.n),t=L.clean(L.capitals(l));if(old){if(old.text!==t){old.text=t;old.on=false;sim.rp(g).trace.delete(l.n);}}else{g.lines.push({n:l.n,text:t,on:false});g.lines.sort((a,b)=>a.n-b.n);}sim.ready(dev(),g);onChange();return '';};
  const value=(p,t)=>{const s=E.statesOf(p),k=s?s.findIndex(x=>x.toUpperCase()===t.toUpperCase()):-1;return k>=0?k:t.trim()===''?NaN:Number(t);};
  const DO={
   main(){T.menu='main';},point(){T.menu='point';},app(){T.menu='app';},ppcl(){T.menu='ppcl';},
   time(){const d=sim.clock(),h=d.getUTCHours();say('Time '+two(h)+':'+two(d.getUTCMinutes())+':'+two(d.getUTCSeconds())+'  '+WEEK[d.getUTCDay()]+' '+two(d.getUTCDate())+'-'+MON[d.getUTCMonth()]+'-'+d.getUTCFullYear(),'');},
   system(){const d=dev();say('Field panel <'+d.num+'>  '+d.id,'Device instance '+d.inst,'Programs '+d.programs.length+'   Points '+d.points.length,'Points in alarm '+d.points.filter(p=>sim.rt(p).alarm).length,'Battery '+({100:'OK',50:'LOW',0:'DEAD'}[sim.project.battery]||'OK'),'');},
   bye(){T.on=false;T.menu='main';say('Session closed. Press Enter to start again.');},
   log(){questions([ANY],n=>{say(stamp('PPCL LOG REPORT'),'Search for <'+n+'>','','Program name                             Field panel name Priority For Writing',LINE);for(const g of match(n))say(g.name.padEnd(41)+String(dev().num).padEnd(13)+g.priority);say('End of report','');});},
   display(){questions([ANY,FIRST,LAST],(n,a,b)=>{say(stamp('PPCL DISPLAY REPORT'),'Search for <'+n+'>','Line numbers <'+(a||1)+' to '+(b||32767)+'>');report(match(n),+a||1,+b||32767);});},
   findline(){questions([ANY,['Statement type',''],['Point system name','']],(n,st,pt)=>{say(stamp('PPCL SEARCH REPORT'),'Program name    : <'+n+'>','Statement type  : <'+st+'>','Point system name : <'+pt+'>');const kinds=x=>{const out=[];const go=y=>{if(!y)return;out.push(y.k);for(const q of ['then','other','run'])go(y[q]);};go(x);return out;};report(match(n),1,32767,(g,l)=>{const c=sim.rp(g).lines.find(x=>x.n===l.n);return (!st||(c?.node&&kinds(c.node).includes(st.toUpperCase())))&&(!pt||!!c?.refs.some(r=>r.v===pt));});});},
   enable(){questions([NAME,FIRST,LAST],(n,a,b)=>{sim.enable(prog(n),true,+a||1,+b||32767);say('PPCL lines enabled for program '+n,'');onChange();});},
   disable(){questions([NAME,FIRST,LAST],(n,a,b)=>{sim.enable(prog(n),false,+a||1,+b||32767);say('PPCL lines disabled for program '+n,'');onChange();});},
   trace(){questions([NAME],n=>{sim.clearTrace(prog(n));say('PPCL lines trace bits cleared for program '+n,'');onChange();});},
   edit(){questions([['Program name',()=>T.prog||programs()[0]?.name||String(dev().num),v=>v==='?'?programs().map((g,i)=>'  '+(i+1)+'  '+g.name).join('\n')||'No programs':L.badName(v)&&!prog(v)?L.badName(v):'']],n=>{T.prog=n;T.menu='edit';});},
   add(){let part='';const again=()=>{T.ask={label:'>Line ? ',value:'',long:true,take:v=>{say('>Line ? '+v);if(!v.trim()&&!part){T.ask=null;return;}if(v.trimEnd().endsWith('&')){part+=v.trimEnd().slice(0,-1);return;}let g=prog(T.prog);const made=!g;if(made){g={name:T.prog,priority:16,lines:[]};dev().programs.push(g);}const no=add(g,part+v);part='';if(no){if(made)dev().programs.pop();say(no);}else say('PPCL Line Added Program name: '+T.prog);}};};again();},
   modify(){questions([['Line number','',v=>prog(T.prog)?.lines.some(l=>l.n===+v)?'':'No code for this line']],n=>{const g=prog(T.prog),l=g.lines.find(x=>x.n===+n);T.ask={label:'>Line ? ',value:l.n+' '+l.text,long:true,take:v=>{say('>Line ? '+v);const no=add(g,v);say(no||'PPCL Line Added Program name: '+T.prog);if(!no)T.ask=null;}};});},
   copy(){questions([['Copy to program name','',v=>L.badName(v)||'']],n=>{const from=prog(T.prog);if(!from){say('Program not found');return;}let g=prog(n);if(!g){g={name:n,priority:from.priority,lines:[]};dev().programs.push(g);}for(const l of from.lines)if(!g.lines.some(x=>x.n===l.n))g.lines.push({n:l.n,text:l.text,on:false});g.lines.sort((a,b)=>a.n-b.n);sim.ready(dev(),g);say('PPCL Line Added Program name: '+n,'');onChange();});},
   delete(){questions([FIRST,LAST,['Are you sure (Y/N)','N',v=>/^[YN]$/i.test(v)?'':'Type Y or N']],(a,b,y)=>{const g=prog(T.prog);if(!g||!/y/i.test(y))return;g.lines=g.lines.filter(l=>l.n<(+a||1)||l.n>(+b||32767));if(!g.lines.length){dev().programs=dev().programs.filter(x=>x!==g);T.menu='ppcl';}else sim.ready(dev(),g);say('PPCL line removed from program '+T.prog,'');onChange();});},
   look(){const g=prog(T.prog);if(!g){say('Program not found');return;}questions([FIRST,LAST],(a,b)=>report([g],+a||1,+b||32767));},
   pcommand(){questions([POINT,['Value or state',n=>sim.text(point(n)),(v,n)=>sim.right(point(n),value(point(n),v))]],(n,v)=>{const p=point(n),no=sim.command(p,value(p,v),8);say(no?'E8 '+no:n+'  '+sim.withUnits(p)+'  OPER','');onChange();});},
   prelease(){questions([POINT],n=>{const p=point(n);sim.release(p,8);say(n+'  '+sim.withUnits(p)+'  '+slot(p),'');onChange();});},
   plog(){questions([['Point system name','*']],n=>{const r=new RegExp('^'+n.split('*').map(x=>x.replace(/[.+?^${}()|[\]\\]/g,'\\$&')).join('.*')+'$');say(stamp('POINT LOG REPORT'),'Search for <'+n+'>','','Point name                     Type   Value/State        Status    Priority',LINE);for(const p of dev().points.filter(p=>r.test(p.name)))say(p.name.padEnd(31)+p.type.padEnd(7)+sim.withUnits(p).padEnd(19)+(p.failed?'*F*':p.oos?'*O*':sim.rt(p).alarm?'*A*':p.hand!==null&&p.hand!==undefined?'*H*':'-N-').padEnd(10)+slot(p));say('End of report','');});},
   pdisplay(){questions([POINT],n=>{const p=point(n);say('Point name      '+p.name,'Point type      '+p.type+(p.virt?' virtual':''),'Descriptor      '+p.desc,'Object          '+E.objectOf(p)+' '+p.inst,'Value/State     '+sim.withUnits(p),'Priority        '+(slot(p)||'none'),'');});}
  };
  const start=()=>{T.on=true;T.menu='main';say('CX field panel terminal','Logged on','');};
  Object.assign(T,{
   prompt:()=>!T.on?'':T.ask?T.ask.label:'>'+MENU[T.menu].text+' ',menuText:()=>MENU[T.menu].text,
   // A letter on a menu. Gives true when it was a key of the menu.
   key(c){if(!T.on){start();return true;}if(T.ask)return false;const k=c.toUpperCase(),m=MENU[T.menu],to=m.keys[k];if(!to)return false;say('>'+m.text+' '+k);DO[to]();return true;},
   enter(v){if(!T.on){start();return;}if(T.ask)T.ask.take(v);else if(v.trim())T.key(v.trim()[0]);else say(T.prompt());},
   quit(){if(T.ask){say(T.ask.label);T.ask=null;}else T.key(T.menu==='main'?'B':'Q');},say,start
  });return T;
 }
 // Types a sequence of keys, as OIP does. A / is Enter.
 function keys(sim,text){const T=open(sim);T.start();let word='';for(const c of text){if(T.ask){if(c==='/'){const a=T.ask;T.enter(word===''?a.value:word);word='';}else word+=c;}else if(c==='/')T.enter('');else T.key(c);}return T.out;}
 return {open,keys,MENU};
})();
if(typeof module!=='undefined')module.exports=PpclTerm;

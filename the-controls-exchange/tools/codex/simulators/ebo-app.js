// Starts the simulator: the three windows, the server's clock, saved work and the theme.
const App=(()=>{
 const {$,h,icon}=Ui,P=EboProgram,St=EboStation,KEY='controls-exchange-ebo-sim-v1',THEME='controls-exchange-theme-v1',clock={run:true,speed:1};
 const app={A:null,win:'ws',macros:[],clock,side:true,quiet:false};let timer=0,ready=false,changedAt=0,panes={ws:true,fbe:false,se:false},seen=false;
 // ---- Checking saved work and files
 const s=(v,n)=>typeof v==='string'?v.slice(0,n):'',n=(v,d=0)=>Number.isFinite(v)?v:d,ID=/^(o\d{1,7}|server|system|tasks|t[1-5]|iobus|templates)$/,PATH=/^(o\d{1,7})(\|[A-Za-z0-9_]{1,60})?$/,RULE=v=>typeof v==='string'&&v.length<=120;
 function cleanObjects(list,part){
  if(!Array.isArray(list)||!list.length)throw Error('That file has no server objects in it.');const out=[],ids=new Set();
  for(const x of list.slice(0,4000)){
   if(!x||!ID.test(x.id)||ids.has(x.id)||!Object.hasOwn(St.KIND,x.kind)&&x.kind!=='point'&&x.kind!=='value')continue;if(!part&&St.FIXED.includes(x.kind)!==!/^o/.test(x.id))continue;if(part&&St.FIXED.includes(x.kind))continue;
   const o={id:x.id,kind:x.kind,name:s(x.name,60)||'Object',parent:s(x.parent,20)};if(x.desc)o.desc=s(x.desc,120);
   if(x.kind==='module'){if(!St.MODULES[x.model])continue;o.model=x.model;}
   if(x.kind==='point'){if(!St.POINTS[x.type])continue;Object.assign(o,{type:x.type,ch:s(x.ch,8),v:n(x.v),unit:s(x.unit,20)});for(const k of ['min','max'])if(Number.isFinite(x[k]))o[k]=x[k];}
   if(x.kind==='value'){if(!St.VALUES[x.type])continue;Object.assign(o,{type:x.type,v:n(x.v)});if(x.unit)o.unit=s(x.unit,20);}
   if(x.forced){o.forced=true;o.fv=n(x.fv);}
   if(x.kind==='schedule')o.week=(Array.isArray(x.week)?x.week:[]).filter(w=>w&&w.day>=1&&w.day<=7&&/^\d\d:\d\d$/.test(w.on)&&/^\d\d:\d\d$/.test(w.off)).slice(0,7).map(w=>({day:Math.trunc(w.day),on:w.on,off:w.off}));
   if(x.kind==='fb'){try{o.prog=P.clean(x.prog);}catch{o.prog=P.create(o.name);}o.prog.name=o.name;for(const k of ['hand','pv'])if(x[k]&&typeof x[k]==='object')o[k]=Object.fromEntries(Object.entries(x[k]).filter(([a,b])=>/^b\d+$/.test(a)&&Number.isFinite(b)));}
   if(x.kind==='script'||x.kind==='func')o.text=s(x.text,200000).replace(/\r\n?/g,'\n');
   if(['fb','script','func'].includes(x.kind))o.binds=Object.fromEntries(Object.entries(x.binds||{}).filter(([k,b])=>/^[a-z_][a-z0-9_]{0,60}$/.test(k)&&PATH.test(b)));
   if(x.kind==='alarm'){if(!Object.hasOwn(St.ALARMS,x.type))continue;Object.assign(o,{type:x.type,when:x.when?1:0,low:n(x.low,60),high:n(x.high,80),priority:n(x.priority,100),text:s(x.text,120),reset:s(x.reset,120),on:x.on!==false,binds:PATH.test(x.binds?.mon)?{mon:x.binds.mon}:{}});}
   if(x.kind==='template'){o.types=['fb','script'].includes(x.types)?x.types:'all';o.rules=(Array.isArray(x.rules)?x.rules:[]).filter(r=>r&&RULE(r.sel)&&RULE(r.cand)).slice(0,20).map(r=>({sel:r.sel,cand:r.cand}));if(!o.rules.length)continue;}
   if(x.kind==='fb'||x.kind==='script'){if(PATH.test(x.enable))o.enable=x.enable;o.task=/^t[1-5]$/.test(x.task)?x.task:'t3';o.prec=Math.max(0,Math.trunc(n(x.prec,100)));o.on=x.on!==false;}
   if(x.kind==='script'){o.flow=x.flow==='Fallthru'?'Fallthru':'Looping';o.apply=!!x.apply;o.initial=Object.fromEntries(Object.entries(x.initial||{}).filter(([k,v])=>/^[a-z_]\w*$/.test(k)&&Number.isFinite(v)));if(PATH.test(x.trigger))o.trigger=x.trigger;}
   if(x.kind==='task')o.ms=St.TASKS[+x.id.slice(1)-1];ids.add(o.id);out.push(o);
  }
  if(!out.length)throw Error('That file has no server objects in it.');
  if(!part)for(const b of St.base())if(!ids.has(b.id))throw Error('That file is not a complete server.');
  const has=new Set(out.map(o=>o.id));return part?out.filter((o,k)=>!k||has.has(o.parent)):out.filter(o=>o.id==='server'||has.has(o.parent));
 }
 // ---- Saved work
 const SIZES={'--tree':[150,700],'--lower':[70,900],'--trend':[140,1200],'--selow':[70,900],'--seright':[180,900],'--side':[240,700]};
 function record(){const st=getComputedStyle(document.documentElement),r=app.A.record();return JSON.stringify({v:1,...r,ws:Ws.state(),fbe:Fbe.drafts(),fbeCur:Fbe.cur?.id,se:Se.drafts(),seState:Se.state(),side:Side.state(),panes,win:app.win,speed:clock.speed,run:clock.run,macros:app.macros,sizes:Object.fromEntries(Object.keys(SIZES).map(k=>[k,document.documentElement.style.getPropertyValue(k)]).filter(q=>q[1]))});}
 const write=()=>{try{localStorage.setItem(KEY,record());}catch{if(!write.told){write.told=true;Ui.toast('This browser can’t save your work. Use File, Back Up Server to keep a copy.',true);}}};
 function save(){if(!ready)return;seen=true;clearTimeout(timer);timer=setTimeout(write,400);}
 // The example starts on a Monday morning, so its schedule is on.
 const weekday=()=>{const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));d.setHours(10,0,0,0);return d.getTime();};
 function load(v,first){
  let objs=null;if(v?.objs)try{objs=cleanObjects(v.objs);}catch{/* saved work that can't be read starts over */}const example=!objs&&first;
  const start=objs&&Number.isFinite(v.clock)&&v.clock>0&&v.clock<4e12?v.clock:example?weekday():Date.now();app.A=St.create(objs||undefined,{clock:start-4000,watch:objs?(Array.isArray(v.watch)?v.watch:[]).filter(w=>typeof w==='string'&&PATH.test(w)&&objs.some(o=>o.id===w.split('|')[0])):undefined});
  if(!objs&&first)EboPrograms.fill(app.A);for(let k=0;k<4;k++)app.A.tick(1000);app.A.st.events=[];
  Ws.restore(objs?v?.ws:null,objs?null:['server','iobus',...app.A.kids('server').filter(x=>x.kind==='folder').map(x=>x.id)]);
  if(!objs&&first){const p=app.A.programs().find(x=>x.kind==='fb');if(p)Ws.show(p.id);}
 }
 function macros(list){app.macros.length=0;for(const m of Array.isArray(list)?list.slice(0,200):[])try{const c=P.clean({blocks:m.part.blocks,wires:m.part.wires,consts:m.part.consts});app.macros.push({id:s(m.id,30),name:s(m.name,60),about:'',part:{blocks:c.blocks,wires:c.wires,consts:c.consts,top:P.on(c,'').map(b=>b.id)}});}catch{/* a macro that can't be read is left out */}}
 function boot(){
  let v=null;try{v=JSON.parse(localStorage.getItem(KEY)||'null');}catch{/* no saved work */}
  if(v){for(const [k,[lo,hi]]of Object.entries(SIZES)){const x=parseFloat(v.sizes?.[k]);if(x>=lo&&x<=hi)document.documentElement.style.setProperty(k,x+'px');}if([1,10,60].includes(v.speed))clock.speed=v.speed;clock.run=v.run!==false;for(const k of Object.keys(panes))if(typeof v.panes?.[k]==='boolean')panes[k]=v.panes[k];macros(v.macros);}
  Ui.init();Ws.build();Fbe.build();Se.build();Side.build();load(v,true);Side.restore(v?.side);Fbe.restore(v?.fbe);Se.restore(v?.se,v?.seState);
  let win=v?.win;if(win==='fbe'){const e=Fbe.list.find(x=>x.id===v.fbeCur)||Fbe.list[0];if(e)Fbe.show(e);else win='ws';}else if(win==='se'&&Se.cur)Se.show(Se.cur);else win='ws';if(win!=='fbe'&&win!=='se')show('ws');
  $('theme').addEventListener('click',theme);$('side-open').addEventListener('click',()=>toggleSide());Ui.splitter($('side-split'),'--side',{min:240,max:()=>innerWidth-420,sign:-1,done:d=>d&&save()});
  for(const b of $('phone').querySelectorAll('button'))b.addEventListener('click',()=>pane(b.dataset.go));
  addEventListener('keydown',e=>{if(e.key==='F1'){e.preventDefault();if(!$('dialog').open)help(app.win==='ws'?'ws':app.win==='se'?Se.helpAt():Fbe.cur?.sim?'fb-sim':Fbe.cur?.sel.size===1?Fbe.helpId(P.get(Fbe.cur.prog,[...Fbe.cur.sel][0]).type):'fbe');}else if(e.key==='F5'&&app.win==='ws'&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();Ws.tree();Ws.work();}});
  addEventListener('pagehide',()=>{if(seen)write();});addEventListener('storage',e=>{if(e.key===KEY)seen=false;});let last=performance.now();
  setInterval(()=>{const now=performance.now(),dt=Math.min(1000,now-last);last=now;if(!clock.run)return;app.A.tick(Math.round(dt)*clock.speed);if(document.hidden)return;Ws.refresh();Se.refresh();if(app.side)Side.tick();if(now-changedAt>15000){changedAt=now;if(seen)save();}},250);ready=true;
 }
 // ---- Windows
 function show(win){
  app.win=win;app.side=panes[win];for(const k of ['ws','fbe','se'])$('win-'+k).hidden=k!==win;if(app.quiet)return;
  document.body.dataset.win=win;layout();if(win==='ws')Ws.render();windows();Side.render();save();
 }
 function windows(){
  const b=(on,ic,label,run,o)=>h('button',{type:'button','aria-current':on?'true':undefined,title:label,onclick:run},icon(ic),h('span',{},label)),dirty=e=>e.dirty?' *':'';
  $('taskbar').replaceChildren(b(app.win==='ws','server','WorkStation',()=>show('ws')),...Fbe.list.map(e=>b(app.win==='fbe'&&Fbe.cur===e,'fb',app.A.get(e.id).name+dirty(e),()=>Fbe.show(e))),...(Se.list.length?[b(app.win==='se','script','Script Editor',()=>Se.show(Se.cur||Se.list[0]))]:[]));
 }
 function layout(){document.body.classList.toggle('no-side',!app.side);$('side-open').setAttribute('aria-pressed',String(app.side));}
 function toggleSide(on=!app.side){panes[app.win]=app.side=on;layout();if(on)Side.render();if(Ui.small())pane(on?'side':'work');save();if(!on)$('side-open').focus({preventScroll:true});}
 // On a phone one pane shows at a time.
 function pane(name){document.body.dataset.pane=name;for(const b of $('phone').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.go===name));if(name==='side'){Side.render();}if(name==='tree'&&app.win!=='ws')show('ws');dispatchEvent(new Event('resize'));}
 function help(id){if(!app.side||Ui.small()&&document.body.dataset.pane!=='side'){panes[app.win]=app.side=true;layout();if(Ui.small())pane('side');}Side.open(id);}
 const useExample=prog=>Fbe.useExample(prog);
 function edit(id){const x=app.A.get(id);if(Ui.small())pane('work');if(x.kind==='fb')Fbe.open(id);else Se.open(id);}
 function bind(id){show('ws');Ws.show(id,{kind:'bind',fresh:true});}
 const drop=id=>{Fbe.drop(id);Se.drop(id);},renamed=()=>{Fbe.renamed();Se.renamed();windows();};
 function changed(){if(!ready)return;if(app.win==='ws'){Ws.tree();Ws.work();}if(app.side)Side.render();save();}
 function theme(){const d=document.documentElement,dark=d.dataset.theme!=='dark';if(dark)d.dataset.theme='dark';else delete d.dataset.theme;try{if(dark)localStorage.setItem(THEME,'dark');else localStorage.removeItem(THEME);}catch{/* the choice lasts for this visit */}}
 function setClock(){
  const d=new Date(app.A.st.clock),two=v=>String(v).padStart(2,'0'),date=h('input',{type:'date',value:d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())}),time=h('input',{type:'time',step:1,value:two(d.getHours())+':'+two(d.getMinutes())+':'+two(d.getSeconds())});
  Ui.dialog({title:'Set Date and Time',body:[h('p',{},'The clock of Server 1. Schedules and programs follow it.'),Ui.field('Date',date),Ui.field('Time',time)],buttons:[{label:'OK',main:true,run:()=>{const v=new Date(date.value+'T'+(time.value||'00:00')).getTime();if(!Number.isFinite(v))return false;app.A.setClock(v);app.A.tick(1000);changed();Side.tick();}},{label:'Use the Current Time',run:()=>{app.A.setClock(Date.now());changed();Side.tick();}},{label:'Cancel'}]});
 }
 function closeAll(){for(const e of [...Fbe.list])Fbe.close(e,true);for(const e of [...Se.list])Se.close(e,true);}
 function startOver(example){Ui.sure('Start Over',['This removes every object, program and binding from Server 1 and '+(example?'puts back the example.':'leaves it empty.'),'Use File, Back Up Server first if you want to keep your work.'],'Start Over',()=>{closeAll();load(null,example);show('ws');});}
 // Leaves nothing behind in the browser, then opens the page as for a first visit.
 const erase=()=>Ui.sure('Erase Saved Work',['This removes your practice server, programs and macros from this browser.','Use File, Back Up Server first if you want to keep a copy.'],'Erase',()=>{clearTimeout(timer);ready=seen=false;try{localStorage.removeItem(KEY);}catch{/* nothing was saved */}location.reload();});
 const backup=()=>Ui.download(app.A.get('server').name+' backup.json',JSON.stringify({kind:'ebo-server',...app.A.record(),macros:app.macros},null,1));
 function restore(){Ui.openFile(v=>{let objs;try{objs=cleanObjects(v?.objs);}catch(e){return Ui.toast(e.message,true);}Ui.sure('Restore Server','Replace everything in Server 1 with this backup?','Restore',()=>{closeAll();if(Array.isArray(v.macros))macros(v.macros);load({objs,watch:v.watch},false);show('ws');Ui.toast('Server 1 is restored.');});});}
 const about=()=>Ui.dialog({title:'About',body:EboHelp.get('about').body().slice(0,1).concat(h('p',{},'EcoStruxure, Building Operation and Schneider Electric are names of Schneider Electric.')),buttons:[{label:'Close',main:true},{label:'What Is Different',run:()=>help('about')}],focus:'button.main'});
 return Object.assign(app,{show,windows,save,changed,help,useExample,about,edit,bind,drop,renamed,cleanObjects,toggleSide,pane,setClock,startOver,erase,backup,restore,boot,layout});
})();
App.boot();

// The window of the gfx simulator: ribbon, document tabs, status bar, search, keys, and the device that runs the code.
{
 const {$,h,on,menu,toast,plain,small}=Wb,{S,change}=GfxState,G=GfxEngine,L=GFX,B=GfxBoard,P=GfxPanels,Q=GfxDialogs,{gi,chip}=GfxIcons,app=$('app'),run={on:false,sim:null,timer:0,fresh:0};
 const ui={run,refresh,changed,note,pane,edit,help,watch,errors,closeAll,tick,send,restart,sameAsDevice,start:begin,dialogs:Q};let message='',errs=null;const prog=()=>S.prog,off=f=>run.on?undefined:f;
 function errors(){return errs??=G.check(L,prog());}
 // ---- What is on the screen ----
 function refresh(){
  errs=null;const p=prog(),dev=G.device(L,p).name;$('doc-title').textContent=p.name+(S.dirty?' *':'')+' ('+dev+'\\Local Device)'+(run.on?' [Debugging]':'');document.title=p.name+' | EC-gfxProgram Simulator | The Controls Exchange';
  tabs();B.render();P.left();P.right();P.low();ribbon();status();GfxState.store();
 }
 function changed(what){if(what==='doc'){halt();run.sim=null;run.fresh++;B.V.sel.clear();B.V.arm=null;B.V.shown=false;message='';$('idle').hidden=true;P.reset();refresh();requestAnimationFrame(()=>$('scroll').scrollTo(0,0));}else refresh();}
 function note(text){message=text;status();}
 function pane(p){app.dataset.pane=p;for(const b of $('phone').children)b.setAttribute('aria-current',String(b.dataset.paneGo===p));if(p==='low'&&!S.opt.lowOpen){S.opt.lowOpen=true;P.low();}}
 function closeAll(){Wb.closeMenu();$('found').hidden=true;$('tip').hidden=true;}
 function edit(focus,open){S.opt.tab='props';if(open)pane('tool');refresh();if(focus&&!small())$('panel').querySelector('.prop-v input,.prop-v select')?.focus();}
 function help(t){S.opt.tab='help';S.opt.help=t;pane('tool');refresh();$('panel').scrollTop=0;}
 function watch(i,port){const all=G.ports(L,prog(),G.get(prog(),i)).outs,list=port?[port]:G.seen(L,prog(),G.get(prog(),i)).outs.map(q=>q.id);for(const p of list.length?list:all.map(q=>q.id))if(!S.watch.some(w=>w.i===i&&w.p===p))S.watch.push({i,p});S.opt.low='watch';S.opt.lowOpen=true;refresh();}
 // ---- Document tabs: one for every open sheet and custom block ----
 function tabs(){
  const p=prog(),name=id=>p.pages.find(s=>s.id===id)?.name||G.path(p,id),shut=id=>{const k=S.tabs.indexOf(id);S.tabs.splice(k,1);if(S.cur===id)B.go(S.tabs[Math.min(k,S.tabs.length-1)]);else refresh();};
  $('doc-tabs').replaceChildren(...S.tabs.map(id=>{const own=G.get(p,id),t=h('div',{class:'doc-tab',role:'tab','aria-selected':String(S.cur===id),tabindex:S.cur===id?0:-1,title:G.path(p,id),'data-tab':id},run.on?h('i',{class:'lock','aria-label':'Debugging'}):own?chip(own.t):gi('sheet'),h('span',{},name(id)),S.tabs.length>1?h('button',{type:'button',class:'x','aria-label':'Close '+name(id),onclick:e=>{e.stopPropagation();shut(id);}},'×'):null);on(t,'click',()=>B.go(id));on(t,'auxclick',e=>{if(e.button===1&&S.tabs.length>1)shut(id);});on(t,'mousedown',e=>{if(e.button===1)e.preventDefault();});on(t,'keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();B.go(S.tabs[(S.tabs.indexOf(id)+d+S.tabs.length)%S.tabs.length]);$('doc-tabs').querySelector('[aria-selected=true]').focus();}else if(e.key==='Enter'||e.key===' '){e.preventDefault();B.go(id);}});on(t,'contextmenu',e=>{e.preventDefault();menu(e.clientX,e.clientY,[{label:'Close',run:S.tabs.length>1?()=>shut(id):undefined},{label:'Close Others',run:S.tabs.length>1?()=>{S.tabs=[id];B.go(id);}:undefined},{label:'Open All Sheets',run:()=>{for(const s of p.pages)if(!S.tabs.includes(s.id))S.tabs.push(s.id);refresh();}}]);});return t;}));
  $('doc-tabs').querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 // ---- Build, send, debug ----
 const strip=p=>JSON.stringify({...p,sim:undefined,name:undefined,seq:undefined});function sameAsDevice(){if(!S.sent)return false;try{return strip(JSON.parse(S.sent))===strip(prog());}catch{return false;}}
 function build(quiet){const e=errors(),n=e.filter(x=>x.level==='error').length,w=e.length-n;P.say('Build: '+prog().name);P.say(n?'Build failed. '+Wb.plural(n,'error')+'.':'Build succeeded. '+(w?Wb.plural(w,'warning')+'.':'No errors.'),n?'bad':'good');if(n){S.opt.low='errors';S.opt.lowOpen=true;refresh();toast('Fix the errors first. Click one to go there.',true);return false;}if(!quiet){S.opt.low=w?'errors':'output';S.opt.lowOpen=true;refresh();toast('Build succeeded.');}return true;}
 function send(quiet){if(!build(true))return false;S.sent=JSON.stringify(prog());P.say('Sent to '+G.device(L,prog()).name+' (Local Device).','good');if(run.on)run.sim.load(prog());if(quiet!==true){S.opt.low='output';S.opt.lowOpen=true;refresh();toast('The device has the new code.');}return true;}
 function begin(){
  if(run.on)return;if(!prog().items.some(i=>L.types[i.t].run))return toast('Place some blocks first.',true);if(!sameAsDevice()||errors().some(e=>e.level==='error')){if(send(true)===false)return;}
  B.disarm();run.on=true;if(run.sim)run.sim.load(prog());else run.sim=new G.Sim(L,prog());run.sim.step(0.25);P.say('Debugging started.');message='';if(!small()&&S.opt.tab==='props')S.opt.tab='io';loop();refresh();
 }
 function loop(){clearTimeout(run.timer);if(!run.on)return;run.timer=setTimeout(()=>{if(!run.on)return;const t=performance.now();for(let k=0;k<S.opt.speed&&performance.now()-t<120;k++)run.sim.step(0.25);tick();loop();},250);}
 function halt(){clearTimeout(run.timer);run.on=false;}
 function stop(){if(!run.on)return;halt();B.V.shown=true;GfxState.live(s=>{s.clock=run.sim.clock;});P.say('Debugging stopped.');refresh();}
 function restart(){if(run.on){run.sim=new G.Sim(L,prog());run.sim.step(0.25);}else{run.sim=null;B.V.shown=false;}run.fresh++;P.say('Device restarted.');refresh();toast('The device starts from zero.');}
 function tick(){if(!run.sim)return;B.values();P.tick();}
 // ---- Ribbon ----
 const has=()=>B.items().length>0,any=()=>has()||B.links().length>0,two=()=>B.items().length>1,edt=f=>()=>!run.on&&f(),yes=()=>!run.on,set=(k,v)=>()=>{S.opt[k]=typeof v==='function'?v():v;refresh();},drop=items=>e=>Wb.below(e,items());
 const adds=()=>[{label:'Programming Sheet',run:off(P.addSheet)},'-',...['custom','cond','for','text'].map(t=>({label:L.types[t].name,icon:chip(t),run:off(()=>B.arm({t,key:t}))}))];
 // [id, icon, label, action, is it on, big, pressed, tip]
 const TABS={
  home:[['Clipboard',[['copy','copy','Copy',()=>B.copy(),has],['cut','cut','Cut',()=>B.copy(true),edt(has)],['paste','paste','Paste',()=>B.paste(),edt(()=>!!S.clip)]]],
   ['Editing',[['undo','undo','Undo',GfxState.undo,edt(()=>S.undo.length)],['redo','redo','Redo',GfxState.redo,edt(()=>S.redo.length)],['delete','delete','Delete',B.remove,edt(any)],['duplicate','duplicate','Duplicate',B.duplicate,edt(has)],['all','all','Select All',B.all],['auto','',()=>'Auto Increment ('+(S.opt.auto==='next'?'To Next':'Off')+')',drop(()=>[{label:'To Next',checked:S.opt.auto==='next',run:set('auto','next')},{label:'Off, keep the same numbers',checked:S.opt.auto==='same',run:set('auto','same')}]),null,0,null,'What pasted resources get as their number','drop boxed'],['find','find','Find Object',Q.findObject,null,1],['replace','replace','Replace Object',Q.replaceObject,yes,1]]],
   ['Project',[['add','add','Add',drop(adds),yes,1,null,'','drop'],['build','build','Build',()=>build(),null,1],['send','send','Build And Send',()=>send(),null,1],['sync','sync','Synchronize',Q.sync,yes,1],['offline','offline','Work Offline',null,()=>false,1,null,'Not in this simulator: it always has its own device']]],
   ['Debugging',[['start','start','Start',begin,yes,1],['stop','stop','Stop',stop,()=>run.on,1],['round','',()=>'Round Debug Values',set('round',()=>!S.opt.round),null,0,()=>S.opt.round],['clear','clear','Clear Debug Values',()=>B.clearValues(),()=>!run.on&&B.V.shown]]],
   ['Resources',[['config','config','Open Configuration',()=>Q.config(),null,1]]]],
  drawing:[['Alignment',[['left','left','Left'],['center','center','Center'],['right','right','Right'],['top','top','Top'],['middle','middle','Middle'],['bottom','bottom','Bottom']].map(([a,b,c])=>[a,b,c,()=>B.align(a),edt(two)])],['Distribution',[['across','across','Horizontally',()=>B.align('across'),edt(()=>B.items().length>2)],['down','down','Vertically',()=>B.align('down'),edt(()=>B.items().length>2)]]],['Size',[['width','width','Same Width',()=>B.align('width'),edt(two)]]],['Blocks',[['autolink','autolink','Autolink',B.autolink,edt(two)],['capsule','capsule','Encapsulate',drop(()=>[['Custom Block','custom'],['Conditional Custom Block','cond'],['For Loop','for']].map(([label,t])=>({label,icon:chip(t),run:()=>B.encapsulate(t)}))),edt(has)]]]],
  view:[['Zoom',[['zoomin','zoomin','Zoom In',()=>B.step(1),()=>S.opt.zoom<200],['zoomout','zoomout','Zoom Out',()=>B.step(-1),()=>S.opt.zoom>50],['full','search','100 %',()=>B.zoom(100)],['fit','fit','Fit To Window',B.fit]]],['Show',[['grid','grid','Grid',set('grid',()=>!S.opt.grid),null,0,()=>S.opt.grid],['map','map','Overview',set('map',()=>!S.opt.map),null,0,()=>S.opt.map],['low','output','Output Panes',set('lowOpen',()=>!S.opt.lowOpen),null,0,()=>S.opt.lowOpen]]]],
  tools:[['Device',[['device','device','Select Device',Q.device,yes,1]]],['Tools',[['builder','builder','Toolbox Builder',null,()=>false,1,null,'Not in this simulator'],['assist','assist','Configuration Assistant',null,()=>false,1,null,'Not in this simulator']]]],
 };
 // Start and Stop are filled, green and red.
 const art=n=>gi(n,n==='start'?'solid':n==='stop'?'solid red':'');let drawn='';
 function ribbon(){
  for(const b of $('ribbon-tabs').querySelectorAll('[data-rib]'))b.setAttribute('aria-selected',String(b.dataset.rib===S.opt.ribbon));const list=TABS[S.opt.ribbon],label=t=>typeof t==='function'?t():t;
  if(drawn!==S.opt.ribbon){drawn=S.opt.ribbon;$('ribbon').replaceChildren(...list.map(([title,items])=>{const big=items.filter(i=>i[5]),sm=items.filter(i=>!i[5]),btn=i=>h('button',{type:'button',class:'rb'+(i[5]?' big':'')+(i[8]?' '+i[8]:''),'data-rb':i[0],title:i[7]||null,onclick:i[3]},i[6]?h('i',{class:'tickbox'}):i[1]?art(i[1]):null,h('span',{},label(i[2]))),few=sm.length?h('div',{class:'stack3'},sm.map(btn)):null,lead=title==='Editing'?[few,...big.map(btn)]:[...big.map(btn),few];return h('div',{class:'rg',role:'group','aria-label':title},h('div',{class:'rg-in'},lead),h('span',{class:'rg-t','aria-hidden':'true'},title));}));}
  for(const [,items]of list)for(const i of items){const b=$('ribbon').querySelector(`[data-rb="${i[0]}"]`);b.disabled=!!i[4]&&!i[4]();if(i[6])b.setAttribute('aria-pressed',String(!!i[6]()));const t=label(i[2]);if(b.lastChild.textContent!==t)b.lastChild.textContent=t;}
  for(const b of $('quick').children){const i=quick.find(q=>q[0]===b.dataset.quick);b.disabled=!!i[4]&&!i[4]();}
 }
 const quick=[['undo','undo','Undo',GfxState.undo,edt(()=>S.undo.length)],['redo','redo','Redo',GfxState.redo,edt(()=>S.redo.length)],['save','save','Save',()=>Q.save()],['zoomin','zoomin','Zoom in',()=>B.step(1),()=>S.opt.zoom<200],['zoomout','zoomout','Zoom out',()=>B.step(-1),()=>S.opt.zoom>50],['sync','resync','Synchronize',Q.sync,yes],['start','start','Start debugging',begin,yes],['stop','stop','Stop debugging',stop,()=>run.on]];
 const gray=(label,tip='Not in this simulator')=>({label,tip}),fileMenu=()=>[{label:'New…',icon:'fresh',run:Q.fresh},{label:'Open…',icon:'open',key:'Ctrl+O',run:Q.openFile},'-',{label:'Save',icon:'save',key:'Ctrl+S',run:()=>Q.save()},{label:'Save As…',run:()=>Q.save(true)},'-',{label:'Import…',run:()=>$('file').click()},{label:'Save a Copy…',run:Q.copyOut},'-',gray('Print…'),gray('Export To Pdf…'),'-',{label:'Erase Saved Work…',run:Q.erase},gray('Exit','Close the browser tab')];
 // ---- Status bar ----
 function status(){const p=prog(),l=(t,good)=>h('span',{class:'lamp'+(good?' on':'')},t);$('note').textContent=message||(run.on?'Debugging':p.items.length?'Ready':'Click a block in the Toolbox, then click the sheet.');$('lamps').replaceChildren(l('Debug',run.on),l(sameAsDevice()?'Synchronized':'Not synchronized',sameAsDevice()),l(G.device(L,p).name+' (Local Device)',true));}
 // ---- Search ----
 function search(){
  const box=$('found'),q=plain($('find').value),words=$('find').value.split(/\s+/).map(plain).filter(Boolean);if(!q){box.hidden=true;return;}const hits=[],push=(label,art,where,go,also='',rank=0)=>{const l=plain(label),all=l+' '+plain(also),at=l===q?0:l.startsWith(q)?1:l.includes(q)?2:plain(also).includes(q)?3:words.length>1&&words.every(w=>all.includes(w))?4:-1;if(at>=0)hits.push([at+rank,art,label,where,go]);};
  for(const [t,d]of Object.entries(L.types)){if(d.off)continue;const more=[t,GfxHelp.find[t]||'',d.cat].join(' ');if(!run.on)push(d.name,()=>chip(t),'Toolbox',()=>B.arm({t,key:t}),more);push(d.name,()=>gi('help'),'Help',()=>help(t),more,0.5);}
  for(const [id,title]of GfxHelp.topics)push(title,()=>gi('help'),'Help',()=>help('#'+id),GfxHelp.find['#'+id]||'',0.2);for(const s of GfxPrograms.list)push(s.name,()=>gi('library'),s.project?'Sample project':'Preset program',()=>Q.openPreset(s.id),s.help,0.6);
  for(const i of prog().items){const n=G.nameOf(L,prog(),i);if(n&&i.t!=='ref')push(n,()=>chip(i.t),'In this project',()=>B.show(i.id),L.types[i.t].res?L.res[L.types[i.t].res].abbr+i.n:'',0.1);}hits.sort((a,b)=>a[0]-b[0]);
  box.replaceChildren(...(hits.length?hits.slice(0,14).map((x,k)=>h('button',{type:'button',role:'option','aria-selected':String(!k),class:k?'':'on',onclick:()=>{box.hidden=true;$('find').value='';$('find').blur();x[4]();}},x[1](),h('span',{},x[2]),h('span',{class:'dim'},x[3]))):[h('p',{class:'dim'},'Nothing found. Try a name such as And, PID or schedule.')]));box.hidden=false;
 }
 function findKeys(e){const list=[...$('found').querySelectorAll('button')],k=list.findIndex(b=>b.classList.contains('on'));if(e.key==='Enter')list[Math.max(0,k)]?.click();else if(e.key==='Escape'){$('found').hidden=true;e.target.value='';}else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&list.length){e.preventDefault();list[k]?.classList.remove('on');const n=list[(k+(e.key==='ArrowDown'?1:-1)+list.length)%list.length];n.classList.add('on');n.scrollIntoView({block:'nearest'});}}
 // ---- Keys ----
 function keys(e){
  if(Wb.busy()||!$('menu').hidden)return;const typing=/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName),c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase(),go=f=>{e.preventDefault();f();};
  if(e.key==='F1')return go(()=>{const one=B.items().length===1?G.get(prog(),B.items()[0]).t:'';help(B.V.arm&&L.types[B.V.arm.t]?B.V.arm.t:one);});if(e.key==='F5'&&!c)return go(e.shiftKey?stop:begin);if(e.key==='F6')return go(()=>build());
  if(e.key==='Escape'){if(B.V.arm)return go(B.disarm);if(!typing)return go(()=>B.select([]));return;}
  if(c&&k==='s')return go(()=>Q.save());if(c&&k==='o')return go(Q.openFile);if(c&&k==='f')return go(Q.findObject);if(typing)return;
  if(e.target.closest?.('#right,#ribbon,#ribbon-tabs,#left,#low,#doc-tabs')&&!c&&e.key!=='Delete')return;
  if(c&&k==='a')return go(B.all);if(c&&k==='c')return go(()=>B.copy());if(c&&(k==='='||k==='+'))return go(()=>B.step(1));if(c&&k==='-')return go(()=>B.step(-1));if(e.key==='Enter'&&B.items().length===1)return go(()=>B.open(B.items()[0]));
  if(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10')){const g=document.activeElement.closest?.('.g-b');if(g)go(()=>{const r=g.getBoundingClientRect();g.dispatchEvent(new MouseEvent('contextmenu',{clientX:r.left+20,clientY:r.top+20,bubbles:true}));});return;}
  if(run.on)return;if(c&&k==='z')return go(e.shiftKey?GfxState.redo:GfxState.undo);if(c&&k==='y')return go(GfxState.redo);if(c&&k==='x')return go(()=>B.copy(true));if(c&&k==='v')return go(()=>B.paste());if(c&&k==='d')return go(B.duplicate);if(e.key==='Delete'||e.key==='Backspace')return go(B.remove);
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d&&has())return go(()=>B.nudge(d[0]*(e.shiftKey?60:12),d[1]*(e.shiftKey?60:12)));
 }
 // ---- Start ----
 GfxState.load();GfxState.listen(changed);B.start(ui);P.start(ui);Q.start(ui);Wb.menuKeys();Wb.longPress('#board,.entry,.row,.doc-tab');
 $('quick').replaceChildren(...quick.map(([id,name,label,go])=>h('button',{type:'button',class:'tool','data-quick':id,title:label,'aria-label':label,onclick:go},art(name))));
 $('ribbon-tabs').prepend(h('button',{type:'button',class:'rt file',onclick:e=>Wb.below(e,fileMenu()),'aria-haspopup':'menu'},'File'),h('span',{id:'rib-tabs',role:'tablist','aria-label':'Ribbon tabs'},[['home','Home'],['drawing','Drawing'],['view','View'],['tools','Tools']].map(([id,label])=>h('button',{type:'button',class:'rt',role:'tab','data-rib':id,onclick:()=>{S.opt.ribbon=id;refresh();}},label))),h('button',{type:'button',class:'rt',onclick:()=>help('#about')},'About'));
 for(const [v,id,el,o]of [['--left','left','split-left',{sign:1,min:180,max:()=>Math.min(480,innerWidth-700)}],['--right','right','split-right',{sign:-1,min:250,max:()=>Math.max(260,innerWidth-560)}],['--down','down','split-low',{sign:-1,min:90,vertical:true,max:()=>Math.max(120,innerHeight-360)}]]){app.style.setProperty(v,S.opt[id]+'px');const box=$(id==='down'?'low':id);Wb.splitter($(el),v,{...o,size:()=>box,done:()=>{S.opt[id]=id==='down'?box.offsetHeight:box.offsetWidth;GfxState.store();}});}
 on($('find'),'input',search);on($('find'),'focus',search);on($('find'),'keydown',findKeys);on($('file'),'change',Q.read);on(document,'keydown',keys);for(const b of $('phone').children)on(b,'click',()=>pane(b.dataset.paneGo));
 on($('theme'),'click',()=>{const r=document.documentElement,dark=r.dataset.theme!=='dark',k='controls-exchange-theme-v1';if(dark)r.dataset.theme='dark';else delete r.dataset.theme;try{if(dark)localStorage.setItem(k,'dark');else localStorage.removeItem(k);}catch{}});
 on(window,'pagehide',GfxState.now);on(document,'keyup',e=>{if(e.key==='Shift'&&B.V.arm?.keep)B.disarm();});if(small()){S.opt.lowOpen=S.opt.lowOpen&&false;}pane('sheet');refresh();
}

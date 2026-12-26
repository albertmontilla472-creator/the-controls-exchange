// The IRM simulator page: Nav tree, palette, wire sheet, property sheet, teaching and saved work.
(()=>{
 const {clone,blockOf,rows,slotOf,options,show,showParam,inside,rootOf}=SimEngine,{icon,badge,warn,make}=SimIcons,LIB=IRM;
 const G=15,W=180,KEY='controls-exchange-irm-sim-v1',THEME='controls-exchange-theme-v1',ROOT='program',VERSION=1;
 const $=id=>document.getElementById(id),on=(el,type,fn,opts)=>el.addEventListener(type,fn,opts);
 function h(tag,attrs={},...kids){
  const e=document.createElement(tag);
  for(const [k,v]of Object.entries(attrs)){if(v===null||v===undefined||v===false)continue;if(k==='class')e.className=v;else if(k.startsWith('on'))on(e,k.slice(2),v);else if(k in e&&typeof v!=='string')e[k]=v;else e.setAttribute(k,v===true?'':v);}
  e.append(...kids.flat().filter(x=>x!==null&&x!==undefined&&x!==false));return e;
 }
 const plural=(n,word)=>n+' '+word+(n===1?'':'s');

 // ---- State ----
 const st={p:null,past:[],next:[],sheet:'periodic',view:'sheet',focus:'',sel:new Set(),wire:null,mark:null,clip:null,zoom:1,scroll:{},at:-1,trail:[],run:true,speed:1,tab:'exercise',help:'',
  nav:new Set(['station','network','device',ROOT,'periodic']),pal:new Set(),panes:{nav:true,palette:true,practice:true,overview:true},draft:null,diff:{changed:new Set(),removed:0},ex:null,faults:new Map(),taughtAt:0};
 const zone=new VavZone.Zone(LIB.curves),ctl=new SimEngine.Controller(LIB,zone);
 const def=b=>LIB.blocks[b.type],isSheet=id=>LIB.sheets.some(s=>s.id===id),title=id=>id===ROOT?'IRM Program':LIB.sheets.find(s=>s.id===id)?.label||blockOf(st.p,id)?.name||'';
 const model=()=>LIB.models.find(m=>m.id===st.p.model)||LIB.models[0];
 const get=(b,id)=>Object.hasOwn(b.params,id)?b.params[id]:slotOf(def(b),id).def;
 const params=b=>{const p={};for(const s of def(b).slots)if(s.k==='par')p[s.id]=get(b,s.id);return p;};
 const parent=id=>id===ROOT?'':isSheet(id)?ROOT:blockOf(st.p,id)?.sheet||'';
 const chain=id=>{const list=[];let at=id;while(at){list.unshift(at);at=parent(at);}return list;};
 const inSync=()=>!st.diff.changed.size&&!st.diff.removed;

 // ---- Saved work: this browser only ----
 // Opening the page writes nothing: `ready` turns on after the start, `used` with the visitor's first change.
 let saveTimer=0,storage=true,ready=false,used=false;
 const record=()=>JSON.stringify({v:VERSION,mine:st.mine,program:st.p,taught:ctl.program,zone:zone.set,hand:zone.hand,ex:st.ex,view:{sheet:st.sheet,zoom:st.zoom,tab:st.tab,panes:st.panes}});
 function save(){if(!ready)return;used=true;clearTimeout(saveTimer);saveTimer=setTimeout(()=>{try{localStorage.setItem(KEY,record());storage=true;}catch{storage=false;}status();},300);}
 function erase(){return replace('Erase Saved Work',()=>{open(IrmPrograms.exercise.make());Object.assign(zone.set,VavZone.FRESH);st.tab='exercise';clearTimeout(saveTimer);used=false;try{localStorage.removeItem(KEY);}catch{}render();toast('Your saved work is gone from this browser.');},'This removes your program and the simulator’s settings from this browser. Save a copy first if you want to keep it.','Erase');}
 function restore(){try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch{return null;}}

 // ---- Changing the program ----
 function edit(fn){
  const before=JSON.stringify(st.p);
  try{fn(st.p);}catch(e){st.p=JSON.parse(before);toast(e.message,true);return false;}
  if(JSON.stringify(st.p)===before)return true;
  st.past.push(before);if(st.past.length>80)st.past.shift();st.next=[];st.mine=true;changed();return true;
 }
 function changed(){
  for(const id of [...st.sel])if(!blockOf(st.p,id))st.sel.delete(id);
  if(st.wire&&!st.p.links.some(l=>same(l,st.wire)))st.wire=null;
  if(st.mark&&!blockOf(st.p,st.mark))st.mark=null;
  if(!title(st.sheet))st.sheet='periodic';if(st.focus&&st.focus!=='manager'&&!blockOf(st.p,st.focus)){st.focus='';st.view='sheet';st.draft=null;}
  if(st.p.teach==='immediate')ctl.load(st.p);
  compare();IrmPanel.step();render();save();
 }
 function compare(){st.diff=SimEngine.differences(st.p,ctl.program);st.faults=LIB.faults(st.p);zone.model=st.p.model;}
 const same=(a,b)=>a.from[0]===b.from[0]&&a.from[1]===b.from[1]&&a.to[0]===b.to[0]&&a.to[1]===b.to[1];
 function undo(){if(!st.past.length)return;st.next.push(JSON.stringify(st.p));st.p=JSON.parse(st.past.pop());changed();}
 function redo(){if(!st.next.length)return;st.past.push(JSON.stringify(st.p));st.p=JSON.parse(st.next.pop());changed();}
 function open(program,{taught=null,sheet='periodic',keep=false}={}){
  st.p=program;st.mine=false;st.past=[];st.next=[];st.sel.clear();st.wire=null;st.mark=null;st.sheet=sheet;st.view='sheet';st.focus='';st.draft=null;st.scroll={};st.ex=null;st.trail=[];st.at=-1;
  zone.model=program.model;if(!keep)zone.hand={};
  ctl.load(taught||{tool:LIB.id,v:1,seq:0,blocks:[],links:[],model:program.model});if(!keep){ctl.restart();zone.reset();}
  if(program.exercise)st.ex={at:0,held:0};
  remember();compare();render();save();
 }
 async function replace(name,make,text='This replaces the program you have open. Save a copy first if you want to keep it.',yes='Replace'){
  if(st.mine||yes==='Erase'){const go=await dialog({title:name,body:[h('p',{},text)],buttons:[[yes,true],['Save A Copy','save'],['Cancel',false]]});if(go==='save'){saveCopy();return;}if(!go)return;}
  make();
 }

 // ---- Teaching ----
 async function teach(full=false){
  if(!leaveDraft(()=>teach(full)))return;
  const bad=[...st.faults].map(([id,why])=>[blockOf(st.p,id),why]).filter(([b])=>b&&b.params.pin);
  if(bad.length){await dialog({title:'Teach To Controller',body:[h('p',{},'The teach stopped. Fix this first:'),h('ul',{},bad.map(([b,why])=>h('li',{},b.name+': '+why)))],buttons:[['OK',true]]});return;}
  const kept=[...ctl.cells.values()].filter(c=>{const b=blockOf(st.p,c.block.id);return b&&/^Bacnet(Numeric|Boolean|Enum)Value$/.test(b.type)&&c.live.pv!==null&&!c.src.in&&c.live.pv!==get(b,'defaultValue');});
  let overwrite=full;
  if(!full&&kept.length){const answer=await dialog({title:'Teach To Controller',body:[h('p',{},plural(kept.length,'BACnet value')+' changed in the controller since the last teach: '+kept.map(c=>c.block.name).join(', ')+'.')],buttons:[['Keep controller values','keep'],['Overwrite values in Device','over'],['Cancel',false]]});if(!answer)return;overwrite=answer==='over';}
  if(full)ctl.load({tool:LIB.id,v:1,seq:0,blocks:[],links:[]});
  ctl.load(st.p);if(full)ctl.restart();
  if(overwrite)for(const c of ctl.cells.values())if(/^Bacnet(Numeric|Boolean|Enum)Value$/.test(c.block.type))c.live.pv=ctl.params(c).defaultValue;
  st.taughtAt=ctl.clock;compare();IrmPanel.step();render();save();toast(full?'Full application taught. The controller restarted.':'Program taught to the controller.');
 }
 async function learn(){
  if(!ctl.program.blocks.length){toast('The controller has no program yet. Teach one first.',true);return;}
  if(!inSync()&&!await dialog({title:'Learn From Controller',body:[h('p',{},'This replaces the program on your screen with the one in the controller. You can undo it.')],buttons:[['Learn',true],['Cancel',false]]}))return;
  edit(p=>{const running=clone(ctl.program);p.blocks=running.blocks;p.links=running.links;p.seq=Math.max(p.seq,running.seq||0);});toast('Program learned from the controller.');
 }
 function restart(){ctl.restart();toast('Controller restarted. Timers and overrides start over.');tick(true);}

 // ---- Small windows ----
 function toast(text,bad=false){const t=$('toast');t.textContent=text;t.className=bad?'bad':'';t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>{t.hidden=true;},bad?6000:3200);}
 function dialog({title:name,body,buttons=[['OK',true],['Cancel',false]],focus,wide}){
  return new Promise(done=>{
   const box=$('dialog');let answer=false;const back=document.activeElement;
   const bar=h('div',{class:'dlg-bar'},buttons.map(([label,value],k)=>h('button',{type:'button',class:k?'':'main',onclick:()=>{const v=typeof value==='function'?value():value;if(v===undefined)return;answer=v;box.close();}},label)));
   box.replaceChildren(h('div',{class:'dlg-head'},h('b',{id:'dlg-title'},name),h('button',{type:'button',class:'tool','aria-label':'Close',onclick:()=>box.close()},icon('close'))),h('div',{class:'dlg-body'},body),bar);
   box.className=wide?'wide':'';
   const keys=e=>{if(e.key==='Enter'&&/^(INPUT|SELECT)$/.test(e.target.tagName)){e.preventDefault();bar.firstChild.click();}};
   box.onkeydown=keys;box.onclose=()=>{box.onclose=null;if(back?.isConnected)back.focus({preventScroll:true});done(answer);};box.showModal();
   const f=focus||bar.firstChild;f.focus();f.select?.();
  });
 }
 async function ask(name,label,value,{note='',max=60,rowsN=0}={}){
  const input=rowsN?h('textarea',{rows:rowsN,maxlength:max,id:'ask'}):h('input',{type:'text',maxlength:max,id:'ask',autocomplete:'off',spellcheck:'false'});input.value=value;
  const ok=await dialog({title:name,body:[h('label',{for:'ask'},label),input,note?h('p',{class:'dim'},note):null],focus:input});return ok?input.value.trim():null;
 }
 async function askValue(name,slot,value,p){const field=valueField(slot,value,p,'ask-value');const ok=await dialog({title:name,body:[h('label',{for:'ask-value'},slot.label),field.el],buttons:[['OK',()=>field.read()===undefined?undefined:true],['Cancel',false]],focus:field.input});return ok?field.read():undefined;}

 // ---- Menus: the menu bar and every right-click menu ----
 let menuBack=null;
 function menu(x,y,items,back){
  closeMenu();const m=$('menu');menuBack=back||document.activeElement;
  m.replaceChildren(...items.filter(Boolean).map(i=>i==='-'?h('hr'):i.head?h('div',{class:'menu-head',role:'presentation'},i.head):h('button',{type:'button',role:i.checked===undefined?'menuitem':'menuitemcheckbox','aria-checked':i.checked===undefined?null:String(i.checked),disabled:!!i.off,title:i.tip||null,onclick:()=>{closeMenu(true);i.run();}},h('span',{class:'mi'},i.checked?icon('check'):i.icon?icon(i.icon):''),h('span',{},i.label),i.key?h('kbd',{},i.key):null)));
  m.hidden=false;const r=m.getBoundingClientRect();m.style.left=Math.max(4,Math.min(x,innerWidth-r.width-4))+'px';m.style.top=Math.max(4,Math.min(y,innerHeight-r.height-4))+'px';
  m.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
 }
 function closeMenu(refocus){const m=$('menu');if(m.hidden)return;m.hidden=true;for(const b of document.querySelectorAll('#menubar [aria-expanded=true]'))b.setAttribute('aria-expanded','false');if(refocus&&menuBack?.isConnected)menuBack.focus({preventScroll:true});}
 on($('menu'),'keydown',e=>{
  const list=[...$('menu').querySelectorAll('button:not(:disabled)')],k=list.indexOf(document.activeElement);
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();list[(k+(e.key==='ArrowDown'?1:-1)+list.length)%list.length]?.focus();}
  else if(e.key==='Escape'||e.key==='Tab'){e.preventDefault();closeMenu(true);}
  else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&menuBack?.closest?.('#menubar')){const all=[...$('menubar').querySelectorAll('button[aria-haspopup]')];all[(all.indexOf(menuBack)+(e.key==='ArrowRight'?1:-1)+all.length)%all.length].click();}
  else if(e.key.length===1){const next=[...list.slice(k+1),...list.slice(0,k+1)].find(b=>b.children[1].textContent.toLowerCase().startsWith(e.key.toLowerCase()));if(next)next.focus();}
  e.stopPropagation();
 });
 on(document,'pointerdown',e=>{if(!e.target.closest('#menu,#menubar'))closeMenu();if(!e.target.closest('.find'))$('found').hidden=true;},true);

 const mainMenus={
  File:()=>[{head:'New program'},...LIB.models.map(m=>({label:m.label,run:()=>replace('New program',()=>open(IrmPrograms.empty(m.id)))})),'-',{head:'Examples'},...IrmPrograms.examples.map(x=>({label:x.label,run:()=>openExample(x)})),{label:'Exercise: '+IrmPrograms.exercise.title,run:startExercise},'-',
   {label:'Rename Program…',run:renameProgram},{label:'Open A Copy…',icon:'open',run:()=>$('file').click()},{label:'Save A Copy',icon:'save',key:'Ctrl+S',run:saveCopy},'-',{label:'Erase Saved Work…',off:!used,run:erase}],
  Edit:()=>[{label:'Undo',icon:'undo',key:'Ctrl+Z',off:!st.past.length,run:undo},{label:'Redo',icon:'redo',key:'Ctrl+Y',off:!st.next.length,run:redo},'-',...editItems(),'-',{label:'Select All',key:'Ctrl+A',off:st.view!=='sheet'||st.sheet===ROOT,run:selectAll}],
  Search:()=>[{label:'Find A Block Or Help Page',icon:'search',key:'Ctrl+F',run:()=>{$('find').focus();$('find').select();}}],
  Tools:()=>[{label:'Teach To Controller',icon:'teach',key:'Ctrl+T',off:inSync(),run:()=>teach()},{label:'Teach Full Application To Controller',run:()=>teach(true)},{label:'Learn From Controller',icon:'learn',run:learn},'-',{label:st.run?'Pause Controller':'Run Controller',icon:st.run?'pause':'run',run:toggleRun},{label:'Restart Controller',run:restart},{label:'Set Controller Clock…',run:setClock}],
  Window:()=>[...[['nav','Nav'],['palette','Palette'],['practice','Zone, I/O and Help'],['overview','Wire Sheet Overview']].map(([id,label])=>({label,checked:st.panes[id],run:()=>togglePane(id)})),'-',{label:'Dark Mode',checked:document.documentElement.dataset.theme==='dark',run:toggleTheme}],
  'Wire Sheet':()=>[{label:'Zoom In',icon:'zoomin',key:'Ctrl++',run:()=>setZoom(st.zoom*1.2)},{label:'Zoom Out',icon:'zoomout',key:'Ctrl+-',run:()=>setZoom(st.zoom/1.2)},{label:'Reset Zoom',icon:'zoom',key:'Ctrl+0',run:()=>setZoom(1)},{label:'Fit To Window',run:fit},'-',{label:'Delete Links',icon:'unlink',off:!canUnlink(),run:unlink},{label:'Blocks By Execution…',off:!st.p.blocks.some(b=>b.sheet===st.sheet&&b.exec),run:orderDialog}],
  Help:()=>[...IrmHelp.topics.map(([id,label])=>({label,run:()=>openHelp('#'+id)})),{label:'All Blocks',icon:'help',key:'F1',run:()=>openHelp('')},'-',{label:'Honeywell’s Block Guide (PDF)',run:()=>window.open(IrmHelp.url,'_blank','noopener')},{label:'Back To The Controls Exchange',run:()=>{location.href='./';}}]
 };
 function editItems(){const n=st.sel.size,some=n>0&&st.view==='sheet';return [{label:'Cut',icon:'cut',key:'Ctrl+X',off:!some,run:()=>{copy();removeSelected();}},{label:'Copy',icon:'copy',key:'Ctrl+C',off:!some,run:copy},{label:'Paste',icon:'paste',key:'Ctrl+V',off:!st.clip||st.sheet===ROOT,run:()=>paste()},{label:'Duplicate',icon:'duplicate',key:'Ctrl+D',off:!some,run:duplicate},{label:'Delete',icon:'delete',key:'Del',off:!some&&!st.wire,run:removeSelected}];}

 // ---- Toolbar ----
 const tools=[
  ['back','Back',()=>go(-1),()=>st.at>0],['forward','Forward',()=>go(1),()=>st.at<st.trail.length-1],['up','Up one level',()=>show_(parent(st.view==='sheet'?st.sheet:st.focus==='manager'?'periodic':st.focus)||ROOT),()=>st.view!=='sheet'||st.sheet!==ROOT],0,
  ['panes','Show or hide the side panes',e=>{const r=e.currentTarget.getBoundingClientRect();menu(r.left,r.bottom,mainMenus.Window(),e.currentTarget);}],['home','IRM Program',()=>show_(ROOT)],0,
  ['fresh','New program',e=>{const r=e.currentTarget.getBoundingClientRect();menu(r.left,r.bottom,mainMenus.File().slice(0,LIB.models.length+1),e.currentTarget);}],['open','Open a copy',()=>$('file').click()],['save','Save a copy as a file',saveCopy],0,
  ['cut','Cut',()=>{copy();removeSelected();},()=>st.sel.size],['copy','Copy',copy,()=>st.sel.size],['paste','Paste',()=>paste(),()=>st.clip&&st.sheet!==ROOT],['duplicate','Duplicate',duplicate,()=>st.sel.size],['delete','Delete',removeSelected,()=>st.sel.size||st.wire],0,
  ['undo','Undo',undo,()=>st.past.length],['redo','Redo',redo,()=>st.next.length],0,
  ['zoomin','Zoom in',()=>setZoom(st.zoom*1.2)],['zoomout','Zoom out',()=>setZoom(st.zoom/1.2)],['zoom','Reset zoom',()=>setZoom(1)],['unlink','Delete links of the selected blocks',unlink,canUnlink],['overview','Wire sheet overview',()=>togglePane('overview'),null,()=>st.panes.overview]
 ];
 function buildChrome(){
  $('menubar').prepend(...Object.keys(mainMenus).map(name=>h('button',{type:'button','aria-haspopup':'menu','aria-expanded':'false',onclick:e=>{const b=e.currentTarget,was=b.getAttribute('aria-expanded')==='true';closeMenu();if(was)return;const r=b.getBoundingClientRect();menu(r.left,r.bottom+2,mainMenus[name](),b);b.setAttribute('aria-expanded','true');},onpointerenter:e=>{if(!$('menu').hidden&&menuBack?.closest?.('#menubar')&&menuBack!==e.currentTarget)e.currentTarget.click();}},name)));
  $('toolbar').append(...tools.map(t=>t?h('button',{type:'button',class:'tool','aria-label':t[1],title:t[1],'data-tool':t[0],onclick:t[2]},icon(t[0])):h('span',{class:'gap'})));
  for(const b of document.querySelectorAll('[data-close]'))on(b,'click',()=>togglePane(b.dataset.close));
  for(const b of document.querySelectorAll('[data-pane-go]'))on(b,'click',()=>phone(b.dataset.paneGo));
  for(const [id,side]of [['split-left','--left'],['split-right','--right']])splitter($(id),side);
  splitter($('split-nav'),'--nav',true);
  on($('theme'),'click',toggleTheme);on($('teach'),'click',()=>teach());on($('teach-mode'),'change',e=>edit(p=>{if(e.target.value==='immediate')p.teach='immediate';else delete p.teach;}));
  on($('file'),'change',openFile);on($('find'),'input',find);on($('find'),'focus',find);on($('find'),'keydown',findKeys);
  for(const t of $('tabs').children)on(t,'click',()=>showTab(t.dataset.tab));
  on($('tabs'),'keydown',e=>{const list=[...$('tabs').children],k=list.indexOf(document.activeElement);if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const b=list[(k+(e.key==='ArrowRight'?1:-1)+list.length)%list.length];b.focus();b.click();}});
 }
 function splitter(el,name,vertical){
  const min=vertical?120:200,max=()=>vertical?Math.max(min,innerHeight-340):480,tell=()=>{for(const [k,v]of [['min',min],['max',max()],['now',Math.min(max(),Math.max(min,read()))]])el.setAttribute('aria-value'+k,String(Math.round(v)));},read=()=>vertical?$('nav-pane').offsetHeight:(name==='--left'?$('left'):$('right')).offsetWidth;
  const set=v=>{$('app').style.setProperty(name,Math.max(min,Math.min(max(),v))+'px');tell();layout();};tell();on(el,'focus',tell);
  on(el,'pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);const from=vertical?e.clientY:e.clientX,size=read(),sign=name==='--right'?-1:1;const move=x=>set(size+sign*((vertical?x.clientY:x.clientX)-from));on(el,'pointermove',move);on(el,'lostpointercapture',()=>el.removeEventListener('pointermove',move),{once:true});});
  on(el,'keydown',e=>{const d={ArrowLeft:-16,ArrowRight:16,ArrowUp:-16,ArrowDown:16}[e.key];if(d){e.preventDefault();set(read()+(name==='--right'?-d:d));}});
 }
 function toggleTheme(){const dark=document.documentElement.dataset.theme!=='dark';if(dark)document.documentElement.dataset.theme='dark';else delete document.documentElement.dataset.theme;try{if(dark)localStorage.setItem(THEME,'dark');else localStorage.removeItem(THEME);}catch{}render();}
 function togglePane(id){st.panes[id]=!st.panes[id];layoutPanes();render();save();}
 function layoutPanes(){const a=$('app');a.classList.toggle('no-nav',!st.panes.nav);a.classList.toggle('no-palette',!st.panes.palette);a.classList.toggle('no-left',!st.panes.nav&&!st.panes.palette);a.classList.toggle('no-right',!st.panes.practice);}
 function phone(pane){$('app').dataset.pane=pane;$('app').classList.toggle('on-sheet',pane==='sheet');for(const b of document.querySelectorAll('[data-pane-go]'))b.setAttribute('aria-current',String(b.dataset.paneGo===pane));if(pane==='sheet'){layout();if(!phone.fitted){phone.fitted=true;fit();}}}
 const small=()=>matchMedia('(max-width:820px)').matches;

 // ---- Moving around ----
 const place=()=>({sheet:st.sheet,view:st.view,focus:st.focus});
 function remember(){const now=place(),last=st.trail[st.at];if(last&&last.sheet===now.sheet&&last.view===now.view&&last.focus===now.focus)return;st.trail=st.trail.slice(0,st.at+1).slice(-40);st.trail.push(now);st.at=st.trail.length-1;}
 function go(step){const to=st.trail[st.at+step];if(!to||!leaveDraft(()=>go(step)))return;keepScroll();st.at+=step;if(!title(to.sheet)||(to.view==='prop'&&to.focus!=='manager'&&!blockOf(st.p,to.focus))){go(step);return;}Object.assign(st,to);st.sel.clear();st.wire=null;st.draft=null;render();}
 const keepScroll=()=>{if(st.view==='sheet')st.scroll[st.sheet]=[$('scroll').scrollLeft,$('scroll').scrollTop];};
 // Open a sheet or folder, and optionally point at one block on it.
 function show_(sheet,block){
  if(!leaveDraft(()=>show_(sheet,block)))return;
  keepScroll();st.sheet=sheet;st.view='sheet';st.focus='';st.sel.clear();st.wire=null;st.draft=null;for(const id of chain(sheet).slice(0,-1))st.nav.add(id);
  if(block)st.sel.add(block);remember();render();if(block)reveal(block);if(small())phone('sheet');save();
 }
 function openBlock(b){
  if(def(b).folder)show_(b.id);else if(def(b).textBlock)editText(b);else properties(b.id);
 }
 function properties(id){if(!leaveDraft(()=>properties(id)))return;keepScroll();st.view='prop';st.focus=id;st.draft=null;remember();render();if(small())phone('sheet');}
 function reveal(id){
  const g=geo.get(id);if(!g)return;const s=$('scroll'),z=st.zoom;
  if(g.x*z<s.scrollLeft+20||(g.x+g.w)*z>s.scrollLeft+s.clientWidth-20)s.scrollLeft=Math.max(0,(g.x+g.w/2)*z-s.clientWidth/2);
  if(g.y*z<s.scrollTop+20||(g.y+g.h)*z>s.scrollTop+s.clientHeight-20)s.scrollTop=Math.max(0,(g.y+g.h/2)*z-s.clientHeight/2);
 }

 // ---- Nav tree and palette ----
 function treeRow({level,open:isOpen,label,art,selected,dim,run,twist,data,menuFor,title:tip}){
  const row=h('div',{class:'row'+(selected?' on':'')+(dim?' dim':''),role:'treeitem',tabindex:'-1','aria-level':level+1,'aria-selected':String(!!selected),'aria-expanded':isOpen===undefined?null:String(isOpen),title:tip||null,...data},
   h('span',{class:'twist'+(isOpen===undefined?' none':isOpen?' open':'')}),art,h('span',{class:'name'},label));
  row.style.setProperty('--level',level);
  on(row,'click',e=>{if(twist&&e.target.closest('.twist'))twist();else run(e);});if(twist)on(row,'dblclick',()=>twist());
  row.twist=twist;row.isOpen=isOpen;if(menuFor)on(row,'contextmenu',e=>{e.preventDefault();menuFor(e.clientX,e.clientY,row);});
  return row;
 }
 function treeKeys(tree){
  on(tree,'keydown',e=>{
   const list=[...tree.querySelectorAll('[role=treeitem]')],k=list.indexOf(document.activeElement);if(k<0)return;const row=list[k];
   const to={ArrowDown:k+1,ArrowUp:k-1,Home:0,End:list.length-1}[e.key];
   if(to!==undefined){e.preventDefault();list[Math.max(0,Math.min(list.length-1,to))].focus();return;}
   if((e.key==='ArrowRight'&&row.isOpen===false)||(e.key==='ArrowLeft'&&row.isOpen)){e.preventDefault();const label=row.dataset.key;row.twist();[...tree.querySelectorAll('[role=treeitem]')].find(r=>r.dataset.key===label)?.focus();}
   else if(e.key==='ArrowLeft'){e.preventDefault();for(let n=k-1;n>=0;n--)if(list[n].getAttribute('aria-level')<row.getAttribute('aria-level')){list[n].focus();break;}}
   else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(row.dataset.type)dropFromKeyboard(row.dataset.type);else row.click();}
   else if(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey)){e.preventDefault();const r=row.getBoundingClientRect();row.dispatchEvent(new MouseEvent('contextmenu',{clientX:r.left+40,clientY:r.bottom,bubbles:true}));}
  });
  on(tree,'focusin',e=>{if(e.target.getAttribute('role')==='treeitem')for(const r of tree.querySelectorAll('[tabindex="0"]'))if(r!==e.target)r.tabIndex=-1;e.target.tabIndex=0;});
 }
 function fillTree(tree,list){const old=tree.scrollTop,held=tree.contains(document.activeElement)?document.activeElement.dataset.key:'';tree.replaceChildren(...list);tree.scrollTop=old;const first=list.find(r=>r.classList.contains('on'))||list[0];if(first)first.tabIndex=0;if(held)list.find(r=>r.dataset.key===held)?.focus({preventScroll:true});}
 function renderNav(){
  const list=[],flip=id=>()=>{if(st.nav.has(id))st.nav.delete(id);else st.nav.add(id);renderNav();},here=st.view==='sheet'?st.sheet:st.focus;
  const add=(id,level,label,art,run,extra={})=>{const kids=extra.kids!==false;list.push(treeRow({level,label,art,run,selected:here===id,open:kids?st.nav.has(id):undefined,twist:kids?flip(id):null,data:{'data-key':id},...extra}));return kids&&st.nav.has(id);};
  if(add('station',0,'Practice station',icon('station'),flip('station'))&&add('network',1,'BacnetNetwork',icon('network'),flip('network'))&&add('device',2,'IRM_1',icon('device'),flip('device'),{menuFor:deviceMenu})&&add(ROOT,3,'IRM Program',icon('program'),()=>show_(ROOT),{menuFor:deviceMenu})){
   add('manager',4,'Control Manager',icon('check'),()=>properties('manager'),{kids:false});
   const branch=(sheet,level)=>{for(const b of sheetBlocks(sheet).sort((a,b)=>(a.exec||0)-(b.exec||0)||a.y-b.y)){const d=def(b);if(d.textBlock)continue;const kids=!!d.folder;if(add(b.id,level,b.name,d.folder?icon('folder'):blockIcon(b),()=>kids?show_(b.id):show_(b.sheet,b.id),{kids,menuFor:(x,y,r)=>{if(st.sheet!==b.sheet||st.view!=='sheet')show_(b.sheet,b.id);else{st.sel=new Set([b.id]);paint();}blockMenu(b,x,y,r);}})&&kids)branch(b.id,level+1);}};
   for(const s of LIB.sheets)if(add(s.id,4,s.label,icon('folder'),()=>show_(s.id),{title:s.note}))branch(s.id,5);
  }
  fillTree($('nav-tree'),list);
 }
 const deviceMenu=(x,y,row)=>menu(x,y,[{head:'Actions'},...mainMenus.Tools()],row);
 function renderPalette(){
  const list=[{type:'IrmFolder'},{type:'IrmWsTextBlock'}].map(({type})=>paletteRow(type,0));
  for(const [cat,types]of LIB.palette){if(!types)continue;const isOpen=st.pal.has(cat),flip=()=>{if(isOpen)st.pal.delete(cat);else st.pal.add(cat);renderPalette();};
   list.push(treeRow({level:0,label:cat,art:icon('category'),open:isOpen,twist:flip,run:flip,data:{'data-key':'cat-'+cat}}));if(isOpen)for(const t of types)list.push(paletteRow(t,1));}
  fillTree($('palette-tree'),list);
 }
 function paletteRow(type,level){
  const d=LIB.blocks[type],later=IrmHelp.later[type],row=treeRow({level,label:type,dim:!d,art:!d?badge('text','off'):d.folder?icon('folder'):d.textBlock?icon('text'):badge(d.icon),title:d?d.help:later[0]+': not simulated yet. Open its Help page.',data:{'data-key':'p-'+type,...(d?{'data-type':type}:{})},run:()=>{if(!d)openHelp(type);},menuFor:(x,y,r)=>menu(x,y,[d?{label:'Add To Wire Sheet',run:()=>dropFromKeyboard(type)}:null,{label:'Help',icon:'help',run:()=>openHelp(type)}],r)});
  if(d){on(row,'dblclick',()=>dropFromKeyboard(type));on(row,'pointerdown',e=>dragFromPalette(e,type,row));row.append(h('button',{type:'button',class:'add',tabindex:'-1','aria-label':'Add '+type+' to the wire sheet',onclick:e=>{e.stopPropagation();dropFromKeyboard(type);}},'+'));}
  return row;
 }
 const blockIcon=(b,cls)=>def(b).folder?icon('folder',cls):badge(def(b).icon,cls);
 const sheetBlocks=sheet=>st.p.blocks.filter(b=>b.sheet===sheet);

 // ---- Adding blocks ----
 function dragFromPalette(e,type,row){
  if(e.button||e.pointerType==='touch'||e.target.closest('.add'))return;const x0=e.clientX,y0=e.clientY;let ghost=null;
  const over=x=>{const r=$('scroll').getBoundingClientRect();return st.view==='sheet'&&x.clientX>r.left&&x.clientX<r.right&&x.clientY>r.top&&x.clientY<r.bottom;};
  const move=x=>{if(!ghost&&Math.hypot(x.clientX-x0,x.clientY-y0)>5){ghost=h('div',{class:'ghost'},h('b',{},type));document.body.append(ghost);document.body.classList.add('dragging');}if(ghost){ghost.style.left=x.clientX+8+'px';ghost.style.top=x.clientY+8+'px';ghost.classList.toggle('ok',over(x)&&st.sheet!==ROOT);}};
  const end=x=>{off();if(!ghost)return;ghost.remove();document.body.classList.remove('dragging');if(x.type==='pointerup'&&over(x)){const [cx,cy]=point(x);add(type,Math.floor(cx/G)*G,Math.floor(cy/G)*G);}};
  const off=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);};
  on(window,'pointermove',move);on(window,'pointerup',end);on(window,'pointercancel',end);row.focus({preventScroll:true});e.preventDefault();
 }
 function dropFromKeyboard(type){
  if(st.view!=='sheet')show_(st.sheet);
  const s=$('scroll'),z=st.zoom,d=LIB.blocks[type],size=6+(d.slots?.filter(x=>x.on||x.row).length||2)+4;
  let x=Math.ceil(s.scrollLeft/z/G+2)*G,y=Math.ceil(s.scrollTop/z/G+2)*G;const x0=x,right=Math.max(x0+W,(s.scrollLeft+s.clientWidth)/z-W-30);
  const free=()=>![...geo.values()].some(g=>x<g.x+g.w+30&&x+W+30>g.x&&y<g.y+g.h+15&&y+size*G>g.y);
  for(let k=0;k<400&&!free();k++){x+=G;if(x>right){x=x0;y+=G;}}
  add(type,x,y);
 }
 async function add(type,x,y){
  if(st.sheet===ROOT){toast('Open Periodic program, Event program or On board IO first, then add the block there.',true);return;}
  if(small())phone('sheet');
  const why=SimEngine.placement(LIB,st.p,type,st.sheet);if(why){toast(why,true);return;}
  if(st.p.blocks.length>=LIB.maxBlocks){toast('This practice controller holds '+LIB.maxBlocks+' blocks.',true);return;}
  const d=LIB.blocks[type],sheet=st.sheet;
  if(d.textBlock){const text=await ask('Text block','Text','',{max:200,rowsN:3});if(!text)return;edit(p=>{const b=SimEngine.addBlock(LIB,p,type,sheet,x,y,'',{text});st.sel=new Set([b.id]);});return;}
  const name=await ask('Name','Name for the '+d.label+' block',SimEngine.uniqueName(st.p,d.name,sheet));if(!name)return;
  edit(p=>{const b=SimEngine.addBlock(LIB,p,type,sheet,x,y,name);st.sel=new Set([b.id]);st.wire=null;});focusBlock([...st.sel][0]);
 }
 async function editText(b){const text=await ask('Text block','Text',get(b,'text'),{max:200,rowsN:3});if(text!==null)edit(p=>{blockOf(p,b.id).params.text=text;});}

 // ---- Cut, copy, paste, delete ----
 const selected=()=>[...st.sel].map(id=>blockOf(st.p,id)).filter(Boolean);
 function copy(){const top=selected();if(!top.length)return;const ids=new Set(top.flatMap(b=>inside(st.p,b.id)));st.clip=clone({top:top.map(b=>b.id),blocks:st.p.blocks.filter(b=>ids.has(b.id)),links:st.p.links.filter(l=>ids.has(l.from[0])&&ids.has(l.to[0]))});tools_();toast(plural(top.length,'block')+' copied.');}
 function paste(at){
  const c=st.clip;if(!c||st.sheet===ROOT)return;const sheet=st.sheet;
  const ok=edit(p=>{
   const map=new Map(),fresh=[];if(p.blocks.length+c.blocks.length>LIB.maxBlocks)throw Error('This practice controller holds '+LIB.maxBlocks+' blocks.');
   const tops=c.blocks.filter(b=>c.top.includes(b.id)),x0=Math.min(...tops.map(b=>b.x)),y0=Math.min(...tops.map(b=>b.y));
   let dx=at?at[0]-x0:30,dy=at?at[1]-y0:30;if(!at)while(tops.some(b=>p.blocks.some(o=>o.sheet===sheet&&o.x===b.x+dx&&o.y===b.y+dy))){dx+=15;dy+=15;}
   const order=[],wait=[...c.blocks];while(wait.length){const k=wait.findIndex(b=>c.top.includes(b.id)||order.some(o=>o.id===b.sheet));if(k<0)break;order.push(...wait.splice(k,1));}
   for(const b of order){const top=c.top.includes(b.id),home=top?sheet:map.get(b.sheet),n=SimEngine.addBlock(LIB,p,b.type,home,top?Math.max(0,b.x+dx):b.x,top?Math.max(0,b.y+dy):b.y,b.name,b.params);map.set(b.id,n.id);if(b.note)n.note=b.note;if(b.vis)n.vis={...b.vis};if(!top)n.exec=b.exec;if(def(b).physical)n.params.pin=0;if(top)fresh.push(n.id);}
   for(const b of c.blocks)if(b.expose)blockOf(p,map.get(b.id)).expose=b.expose.filter(x=>map.has(x[0])).map(x=>[map.get(x[0]),x[1],x[2]]);
   for(const l of c.links)p.links.push({from:[map.get(l.from[0]),l.from[1]],to:[map.get(l.to[0]),l.to[1]]});
   st.sel=new Set(fresh);
  });
  if(ok&&selected().some(b=>def(b).physical))toast('Pasted. Give the new terminals a Pin.');
 }
 function duplicate(){const keep=st.clip,top=selected();if(!top.length)return;copy();paste();st.clip=keep;$('toast').hidden=true;tools_();}
 function removeSelected(){if(st.view!=='sheet')return;if(st.wire){const w=st.wire;edit(p=>{p.links=p.links.filter(l=>!same(l,w));});return;}if(st.sel.size)edit(p=>SimEngine.removeBlocks(p,[...st.sel]));}
 function canUnlink(){return !!st.wire||st.p?.links.some(l=>st.sel.has(l.from[0])||st.sel.has(l.to[0]));}
 function unlink(){if(st.wire)return removeSelected();edit(p=>{p.links=p.links.filter(l=>!st.sel.has(l.from[0])&&!st.sel.has(l.to[0]));});}
 function selectAll(){st.sel=new Set(sheetBlocks(st.sheet).map(b=>b.id));st.wire=null;paint();}

 // ---- Block menu and its actions ----
 const cellOf=b=>ctl.cells.get(b.id);
 function actionItems(b){
  const c=cellOf(b),t=b.type,items=[],live=c?.live,set=(label,slot,fn,value)=>({label,run:async()=>{const v=await askValue(label.replace('…',''),{...slot,label:b.name},value,params(b));if(v!==undefined){fn(v);tick(true);}}});
  if(!c||!live)return items;
  const main=slotOf(def(b),/Output$/.test(t)?'pv':'out');
  if(/^Bacnet\w+Output$/.test(t))items.push(set('Override At Priority 8…',main,v=>{live.prio[8]=v;},c.o.pv),{label:'Release Override',off:live.prio[8]===undefined||live.prio[8]===null,run:()=>{live.prio[8]=null;tick(true);}});
  if(/^Bacnet\w+Value$/.test(t))items.push({...set('Set Present Value…',main,v=>{live.pv=v;},live.pv),off:!!c.src.in&&!live.oos,tip:c.src.in&&!live.oos?'In is linked, so the program sets the value.':''});
  if(/^Bacnet\w+Input$/.test(t))items.push({...set('Set Present Value…',main,v=>{live.pv=v;},live.pv),off:!live.oos,tip:live.oos?'':'Switch on Out Of Service first.'});
  if(t==='RefIn')items.push(set('Set Remote Value…',main,v=>{live.remote=v;},live.remote));
  if('oos'in live)items.push({label:'Out Of Service',checked:!!live.oos,run:()=>{if(live.oos===false&&/Value$/.test(t))live.pv=c.o.out;live.oos=!live.oos;tick(true);}});
  return items;
 }
 function blockMenu(b,x,y,back){
  const d=def(b),many=st.sel.size>1,mark=st.mark&&blockOf(st.p,st.mark),actions=many?[]:actionItems(b),marked=mark&&mark.id!==b.id;
  menu(x,y,[
   many?null:d.folder?{label:'Open',run:()=>show_(b.id)}:d.textBlock?{label:'Edit Text…',run:()=>editText(b)}:{label:'Property Sheet',run:()=>properties(b.id)},
   actions.length?{head:'Actions'}:null,...actions,many&&!actions.length?null:'-',...editItems(),'-',
   many||d.textBlock?null:{label:'Link Mark',run:()=>{st.mark=b.id;toast('“'+b.name+'” is marked. Right-click another block and choose Link From or Link To.');}},
   marked&&!many?{label:'Link From “'+mark.name+'”…',run:()=>linkDialog(mark,b)}:null,marked&&!many?{label:'Link To “'+mark.name+'”…',run:()=>linkDialog(b,mark)}:null,many||d.textBlock?null:'-',
   many||d.textBlock?null:{label:'Rename…',key:'F2',run:()=>rename(b)},many||!b.exec?null:{label:'Reorder…',run:()=>reorderDialog(b)},many||d.textBlock||d.folder?null:{label:'Pin Slots…',run:()=>slotsDialog(b)},many||!d.folder?null:{label:'Composite…',run:()=>compositeDialog(b)},many||d.textBlock?null:{label:'Annotation…',run:()=>annotate(b)},'-',{label:'Help',icon:'help',key:'F1',run:()=>openHelp(b.type)}],back);
 }
 async function rename(b){const name=await ask('Rename','Name',b.name);if(name&&name!==b.name){if(st.p.blocks.some(o=>o!==b&&o.sheet===b.sheet&&o.name===name)){toast('This sheet already has a block named '+name+'.',true);return;}edit(p=>{blockOf(p,b.id).name=name;});}}
 async function annotate(b){const note=await ask('Annotation','Note shown in the yellow bar of '+b.name,b.note||'',{max:200});if(note!==null)edit(p=>{const x=blockOf(p,b.id);if(note)x.note=note;else delete x.note;});}
 async function renameProgram(){const name=await ask('Rename Program','Program name',st.p.title,{max:80});if(name)edit(p=>{p.title=name;});}
 async function reorderDialog(b){const last=sheetBlocks(b.sheet).filter(x=>x.exec).length,field=h('input',{type:'number',min:1,max:last,id:'ask-order'});field.value=b.exec;const ok=await dialog({title:'Reorder',body:[h('label',{for:'ask-order'},'Execution number of '+b.name+' (1 to '+last+')'),field,h('p',{class:'dim'},'Blocks run from low to high. A block should run after the block that feeds it.')],focus:field});if(ok&&Number.isFinite(+field.value))edit(p=>SimEngine.reorder(p,b.id,+field.value));}
 async function orderDialog(){
  const list=sheetBlocks(st.sheet).filter(b=>b.exec).sort((a,b)=>a.exec-b.exec),late=list.filter(b=>st.p.links.some(l=>l.to[0]===b.id&&list.some(o=>o.id===l.from[0]&&o.exec>b.exec)));
  await dialog({title:'Blocks By Execution',body:[late.length?h('p',{},plural(late.length,'block')+' run'+(late.length===1?'s':'')+' before a block that feeds '+(late.length===1?'it':'them')+' and use'+(late.length===1?'s':'')+' the value of the last cycle: '+late.map(b=>b.name).join(', ')+'.'):h('p',{},'Every block runs after the blocks that feed it.'),h('ol',{class:'order'},list.map(b=>h('li',{},blockIcon(b),h('b',{},b.name),h('span',{class:'dim'},def(b).label))))],buttons:[['Close',true]]});
 }
 async function slotsDialog(b){
  const d=def(b),open=new Set(rows(LIB,st.p,b).filter(r=>r.slot&&r.slot.k!=='par').map(r=>r.slot.id)),used=id=>st.p.links.some(l=>(l.to[0]===b.id&&l.to[1]===id)||(l.from[0]===b.id&&l.from[1]===id));
  const checks=d.slots.filter(s=>s.k!=='par').map(s=>{const box=h('input',{type:'checkbox',disabled:used(s.id)});box.checked=open.has(s.id);return [s,box];});
  const ok=await dialog({title:'Pin Slots',body:[h('p',{class:'dim'},'Choose the slots '+b.name+' shows on the wire sheet. Linked slots always show.'),h('div',{class:'checks'},checks.map(([s,box])=>h('label',{},box,s.label)))]});
  if(ok)edit(p=>{const x=blockOf(p,b.id);for(const [s,box]of checks){if(box.disabled)continue;if(box.checked===!!s.on){if(x.vis)delete x.vis[s.id];}else(x.vis??={})[s.id]=box.checked?1:0;}if(x.vis&&!Object.keys(x.vis).length)delete x.vis;});
 }
 async function compositeDialog(f){
  const list=inside(st.p,f.id).slice(1).map(id=>blockOf(st.p,id)).filter(b=>b&&!def(b).folder&&!def(b).textBlock);
  if(!list.length){toast('Put blocks in the folder first. Then you can show their slots on it.',true);return;}
  const checks=[],groups=list.map(b=>h('fieldset',{},h('legend',{},b.name),h('div',{class:'checks'},def(b).slots.filter(s=>s.k!=='par'&&!s.noLink).map(s=>{const now=f.expose.find(x=>x[0]===b.id&&x[1]===s.id),box=h('input',{type:'checkbox'});box.checked=!!now;checks.push([b,s,box,now]);return h('label',{class:'k-'+s.k},box,s.label);}))));
  const ok=await dialog({title:'Composite',wide:true,body:[h('p',{class:'dim'},'Choose the slots of the inner blocks to show on '+f.name+'. A link to a composite slot goes to the real block.'),...groups]});
  if(ok)edit(p=>{const names=new Set();blockOf(p,f.id).expose=checks.filter(([,,box])=>box.checked).map(([b,s,,now])=>{let label=now?.[2]||(s.k==='out'&&/^(Out|Present Value)$/.test(s.label)?b.name:b.name+' '+s.label);while(names.has(label+s.k))label+=' 2';names.add(label+s.k);return [b.id,s.id,label];}).sort((a,b)=>(slotOf(def(blockOf(p,a[0])),a[1]).k==='out'?0:1)-(slotOf(def(blockOf(p,b[0])),b[1]).k==='out'?0:1));});
 }

 // ---- Links ----
 function link(from,to){const ok=edit(p=>SimEngine.addLink(LIB,p,from,to));if(ok){const [a,b]=[slotOf(def(blockOf(st.p,from[0])),from[1]),slotOf(def(blockOf(st.p,to[0])),to[1])];if(a.t!==b.t&&(a.t==='b'||b.t==='b'))toast(a.t==='b'?'Linked. true counts as 1 and false as 0.':'Linked. Any number except 0 counts as true.');}return ok;}
 // Pick one output and one input. Folders offer their composite slots.
 async function linkDialog(a,b,preset={}){
  const side=(x,k)=>def(x).folder?(x.expose||[]).map(([id,slot,label])=>({ref:[id,slot],s:slotOf(def(blockOf(st.p,id)),slot),label})).filter(e=>e.s?.k===k):def(x).slots.filter(s=>s.k===k&&!s.noLink).map(s=>({ref:[x.id,s.id],s,label:s.label}));
  const outs=side(a,'out'),ins=side(b,'in');if(!outs.length||!ins.length){toast(!outs.length?a.name+' has no output to link.':b.name+' has no input to link.'+(def(b).folder?' Use Composite to show one.':''),true);return;}
  const pick=(list,want,name,other)=>{const box=h('div',{class:'pick',role:'radiogroup','aria-label':name});for(const e of list){const taken=other&&st.p.links.some(l=>l.to[0]===e.ref[0]&&l.to[1]===e.ref[1]),r=h('input',{type:'radio',name,disabled:taken});r.entry=e;r.checked=!taken&&want===e.ref[1];box.append(h('label',{},r,h('i',{class:'dash t-'+e.s.t}),e.label,taken?h('span',{class:'dim'},'linked'):null));}if(!box.querySelector(':checked')&&!want){const first=box.querySelector('input:not(:disabled)');if(first)first.checked=true;}return box;};
  const left=pick(outs,preset.out,'Source',false),right=pick(ins,preset.in,'Target',true);
  const ok=await dialog({title:'Link',wide:true,body:[h('div',{class:'linker'},h('div',{},h('b',{},a.name),h('span',{class:'dim'},'Source'),left),h('div',{},h('b',{},b.name),h('span',{class:'dim'},'Target'),right))],buttons:[['OK',()=>left.querySelector(':checked')&&right.querySelector(':checked')?true:(toast('Pick one source and one target slot.',true),undefined)],['Cancel',false]],focus:right.querySelector(':checked')||right.querySelector('input:not(:disabled)')||undefined});
  if(ok)link(left.querySelector(':checked').entry.ref,right.querySelector(':checked').entry.ref);
 }

 // ---- Wire sheet ----
 let geo=new Map(),ends=new Map(),cells=[],routes=new Map(),routeKey='',wires=[];
 const fixed=()=>[{id:'manager',name:'Control Manager',label:'Irm Control Manager',x:30,y:30,w:180,art:icon('check','bd'),rows:[],open:()=>properties('manager')},...LIB.sheets.map((s,k)=>({id:s.id,name:s.label,label:'Irm Folder',x:30,y:150+k*75,w:W,art:icon('folder','bd'),rows:['Execution'],note:s.note,open:()=>show_(s.id)}))];
 function textSize(b){const lines=String(get(b,'text')||'Text').split('\n'),size=get(b,'size')||14;return [Math.max(4,Math.ceil(Math.max(...lines.map(l=>l.length))*size*0.62/G)+1)*G,Math.max(2,Math.ceil(lines.length*size*1.35/G)+1)*G];}
 function renderSheet(){
  const layer=$('blocks'),held=layer.contains(document.activeElement)?document.activeElement.dataset.id:'';geo=new Map();ends=new Map();cells=[];const list=[];
  if(st.sheet===ROOT)for(const f of fixed()){
   geo.set(f.id,{x:f.x,y:f.y,w:f.w,h:45+f.rows.length*G});
   const el=h('div',{class:'blk',tabindex:0,role:'button','aria-label':f.name+', open','data-id':f.id,ondblclick:f.open,onkeydown:e=>{if(e.key==='Enter'){e.preventDefault();f.open();}},onclick:()=>{if(small())f.open();}},h('div',{class:'bh'},h('b',{},f.name),h('span',{},f.label),f.art),f.rows.map(()=>h('div',{class:'br'},h('span',{class:'l'},'Execution'),h('span',{class:'v'},'0'))),h('div',{class:'bf'},f.note||''));
   put(el,f);list.push(el);
  }
  else for(const b of sheetBlocks(st.sheet)){
   const d=def(b);
   if(d.textBlock){const [w,hh]=textSize(b);geo.set(b.id,{x:b.x,y:b.y,w,h:hh,text:true});const el=h('div',{class:'blk txt',tabindex:0,role:'group','aria-label':'Text: '+get(b,'text'),'data-id':b.id},get(b,'text'));el.style.fontSize=(get(b,'size')||14)+'px';el.style.width=w+'px';el.style.height=hh+'px';put(el,b);list.push(el);continue;}
   const rs=rows(LIB,st.p,b),fault=st.faults.get(b.id),dirty=st.diff.changed.has(b.id)||(d.folder&&inside(st.p,b.id).some(id=>st.diff.changed.has(id)));
   const el=h('div',{class:'blk',tabindex:0,role:'group','aria-label':b.name+', '+d.label+(dirty?', not taught':'')+(fault?', '+fault:''),'data-id':b.id},h('div',{class:'bh'},h('b',{title:b.name},b.name),h('span',{},d.label),fault?warn('fault'):dirty?warn('sync'):blockIcon(b,'bd')));
   if(fault)el.title=fault;
   rs.forEach((r,k)=>{
    const v=h('span',{class:'v'}),row=h('div',{class:'br'+(r.slot&&r.slot.k!=='par'?' '+r.slot.k:'')},h('span',{class:'l'},r.exec?'Execution':r.label),v);
    if(r.exec)v.textContent=b.exec;else if(r.slot.k==='par'){v.textContent=showParam(r.slot,get(r.block,r.slot.id),params(r.block));}
    else{const key=r.block.id+'.'+r.slot.id;if(!r.slot.noLink){row.dataset.slot=key;ends.set(key,{host:b.id,k,side:r.slot.k});}else row.classList.remove('out','in');cells.push([v,r.block,r.slot,'']);if(def(r.block).negates?.(params(r.block),r.slot.id))row.classList.add('neg');}
    el.append(row);
   });
   el.append(h('div',{class:'bf',title:b.note||null},b.note||''));
   geo.set(b.id,{x:b.x,y:b.y,w:W,h:45+rs.length*G});put(el,b);list.push(el);
  }
  layer.replaceChildren(...list);layout();drawWires();paint();values(true);
  if(held)focusBlock(held);
 }
 const put=(el,at)=>{el.style.left=at.x+'px';el.style.top=at.y+'px';};
 const focusBlock=id=>[...$('blocks').children].find(e=>e.dataset.id===id)?.focus({preventScroll:true});
 // The canvas is as big as the blocks plus some room, and never smaller than the window.
 let size=[900,600];
 function layout(){
  if(st.view!=='sheet')return;const s=$('scroll'),z=st.zoom;let w=600,hh=400;for(const g of geo.values()){w=Math.max(w,g.x+g.w+240);hh=Math.max(hh,g.y+g.h+240);}
  size=[Math.max(w,Math.ceil(s.clientWidth/z)),Math.max(hh,Math.ceil(s.clientHeight/z))];const c=$('canvas');c.style.width=size[0]+'px';c.style.height=size[1]+'px';c.style.transform='scale('+z+')';
  $('sizer').style.width=size[0]*z+'px';$('sizer').style.height=size[1]*z+'px';$('wires').setAttribute('viewBox','0 0 '+size.join(' '));$('wires').setAttribute('width',size[0]);$('wires').setAttribute('height',size[1]);overview();
 }
 const spot=(e,side)=>{const g=geo.get(e.host);return [side==='out'?g.x+g.w:g.x,g.y+30+e.k*G+G/2];};
 function collect(){
  wires=[];const knobs=[];
  const within=(host,id)=>blockOf(st.p,host)?.expose&&inside(st.p,host).includes(id);
  for(const l of st.p.links){const a=ends.get(l.from.join('.')),b=ends.get(l.to.join('.'));
   if(a&&b){if(a.host!==b.host)wires.push({l,a,b,id:l.to.join('.')});}
   else if(a&&!within(a.host,l.to[0]))knobs.push({l,e:a,side:'out',other:l.to});else if(b&&!within(b.host,l.from[0]))knobs.push({l,e:b,side:'in',other:l.from});}
  return knobs;
 }
 function drawWires(quick){
  const knobs=collect(),list=wires.map(w=>{const [x1,y1]=spot(w.a,'out'),[x2,y2]=spot(w.b,'in');return {id:w.id,source:w.l.from.join('.'),x1,y1,x2,y2};});
  const boxes=[...geo].map(([id,g])=>({x:g.x,y:g.y,w:g.w,h:g.h})),key=JSON.stringify([boxes,list]);
  if(quick){for(const w of list){const old=routes.get(w.id),e=old&&[old[0],old[old.length-1]];if(!old||e[0][0]!==w.x1||e[0][1]!==w.y1||e[1][0]!==w.x2||e[1][1]!==w.y2){const m=Math.max(w.x1+G/2,Math.round((w.x1+w.x2)/2/G)*G+G/2);routes.set(w.id,WireRouter.squeeze([[w.x1,w.y1],[m,w.y1],[m,w.y2],[w.x2,w.y2]]));}}routeKey='';}
  else if(key!==routeKey){routes=WireRouter.route(boxes,list);routeKey=key;}
  const svg=$('wires'),parts=[];
  for(const w of wires){const d=WireRouter.draw(routes.get(w.id)),g=make('g',{class:'wire'});g.wire=w.l;for(const c of ['w1','w2','w3','hit'])g.append(make('path',{d,class:c}));parts.push(g);}
  const count=new Map();
  for(const k of knobs){const key2=k.side+k.e.host+k.e.k;if(count.has(key2)){count.get(key2).others.push(k);continue;}const [x,y]=spot(k.e,k.side),out=k.side==='out',g=make('g',{class:'knob',tabindex:0,role:'button'});g.append(make('path',{d:out?`M${x} ${y}h7`:`M${x} ${y}h-7`,class:'stub'}),make('rect',{x:out?x+5:x-12,y:y-3.5,width:7,height:7,rx:2.5}),make('rect',{x:out?x:x-14,y:y-7,width:14,height:14,class:'hit'}));g.others=[k];count.set(key2,g);parts.push(g);}
  for(const g of count.values()){const names=g.others.map(k=>{const b=blockOf(st.p,k.other[0]);return title(b.sheet)+' / '+b.name+' / '+slotOf(def(b),k.other[1]).label;}),t=make('title',{});t.textContent=names.join('\n');g.append(t);g.setAttribute('aria-label','Linked to '+names.join(', ')+'. Go there');}
  svg.replaceChildren(...parts);paintWires();
 }
 function paint(){
  for(const el of $('blocks').children)el.classList.toggle('sel',st.sel.has(el.dataset.id));paintWires();tools_();overview();status();
 }
 function paintWires(){for(const g of $('wires').children)if(g.wire)g.classList.toggle('sel',(!!st.wire&&same(g.wire,st.wire)));}
 function jump(k){const b=blockOf(st.p,k.other[0]);show_(b.sheet,b.id);}
 function clickKnob(g,e){if(g.others.length===1)jump(g.others[0]);else menu(e.clientX||200,e.clientY||200,[{head:'Go to'},...g.others.map(k=>{const b=blockOf(st.p,k.other[0]);return {label:title(b.sheet)+' / '+b.name,run:()=>jump(k)};})]);}

 // Live values from the simulated controller, written only when the text changes.
 function values(force){
  if(st.view!=='sheet')return;
  for(const c of cells){const [el,b,s,old]=c,v=s.k==='out'?ctl.output(b.id,s.id):ctl.input(b.id,s.id),cell=ctl.cells.get(b.id);let text=show(s,v,cell?ctl.params(cell):params(b));
   if(cell?.live&&v!==null&&(s.id==='pv'||s.id==='out')&&'oos'in cell.live){if(cell.live.oos)text=text.replace('{ok}','{oos}');else if(cell.live.prio&&cell.live.prio[8]!==undefined&&cell.live.prio[8]!==null)text=text.replace('{ok}','{overridden}');}
   if(!force&&text===old)continue;c[3]=text;el.textContent=text;el.className='v'+(text.includes('{overridden}')?' ov':text.includes('{oos}')?' oos':'');}
 }

 function overview(){
  const box=$('overview');box.hidden=!st.panes.overview||st.view!=='sheet'||small();if(box.hidden)return;const s=$('scroll'),[w,hh]=size,k=Math.min(140/w,150/hh),svg=box.firstElementChild;
  svg.setAttribute('viewBox',`0 0 ${w} ${hh}`);svg.setAttribute('width',Math.round(w*k));svg.setAttribute('height',Math.round(hh*k));
  svg.replaceChildren(make('rect',{x:s.scrollLeft/st.zoom,y:s.scrollTop/st.zoom,width:Math.min(w,s.clientWidth/st.zoom),height:Math.min(hh,s.clientHeight/st.zoom),class:'seen'}),...wires.map(x=>make('path',{d:'M'+(routes.get(x.id)||[[0,0]]).map(p=>p.join(' ')).join('L'),class:'ow'})),...[...geo.values()].map(g=>make('rect',{x:g.x,y:g.y,width:g.w,height:g.h,class:g.text?'ot':'ob'})));
 }
 function setZoom(z,center){const s=$('scroll'),old=st.zoom,[cx,cy]=center||[s.clientWidth/2,s.clientHeight/2];st.zoom=Math.max(0.3,Math.min(2,Math.abs(z-1)<0.06?1:z));const x=(s.scrollLeft+cx)/old,y=(s.scrollTop+cy)/old;layout();s.scrollLeft=x*st.zoom-cx;s.scrollTop=y*st.zoom-cy;overview();save();}
 function fit(){let w=0,hh=0;for(const g of geo.values()){w=Math.max(w,g.x+g.w+30);hh=Math.max(hh,g.y+g.h+30);}if(!w)return;const s=$('scroll');setZoom(Math.min(1,s.clientWidth/w,s.clientHeight/hh));s.scrollLeft=s.scrollTop=0;}
 const point=e=>{const r=$('canvas').getBoundingClientRect();return [(e.clientX-r.left)/st.zoom,(e.clientY-r.top)/st.zoom];};

 // Mouse and touch on the sheet: select, move, draw links, frame a group.
 function sheetInput(){
  const s=$('scroll'),canvas=$('canvas');
  on(s,'scroll',()=>{overview();},{passive:true});
  on(s,'wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();const r=s.getBoundingClientRect();setZoom(st.zoom*(e.deltaY<0?1.12:1/1.12),[e.clientX-r.left,e.clientY-r.top]);}},{passive:false});
  on(canvas,'pointerdown',e=>{
   if(st.sheet===ROOT)return;
   if(e.button===1){e.preventDefault();pan(e);return;}if(e.button)return;
   const knob=e.target.closest('.knob'),wire=e.target.closest('.wire'),el=e.target.closest('.blk'),row=e.target.closest('[data-slot]');
   if(knob){clickKnob(knob,e);return;}
   if(wire){st.wire=wire.wire;st.sel.clear();paint();canvas.focus({preventScroll:true});return;}
   if(!el){if(e.pointerType!=='touch')frame(e);else{st.sel.clear();st.wire=null;paint();}return;}
   const id=el.dataset.id,touch=e.pointerType==='touch',was=st.sel.has(id);
   if(row&&(!touch||was)){if(!was)pickOne(id,e);drawLink(e,row);return;}
   if(e.ctrlKey||e.metaKey||e.shiftKey){if(was)st.sel.delete(id);else st.sel.add(id);st.wire=null;paint();return;}
   if(!was)pickOne(id,e);if(touch&&!was)return;move(e,id,was);
  });
  on(canvas,'dblclick',e=>{const el=e.target.closest('.blk'),b=el&&blockOf(st.p,el.dataset.id);if(b)openBlock(b);});
  on(canvas,'contextmenu',e=>{
   e.preventDefault();if(st.sheet===ROOT){deviceMenu(e.clientX,e.clientY);return;}
   const el=e.target.closest('.blk'),wire=e.target.closest('.wire');
   if(wire){st.wire=wire.wire;st.sel.clear();paint();const l=wire.wire,a=blockOf(st.p,l.from[0]),b=blockOf(st.p,l.to[0]);menu(e.clientX,e.clientY,[{head:a.name+' '+slotOf(def(a),l.from[1]).label+' to '+b.name+' '+slotOf(def(b),l.to[1]).label},{label:'Go To '+a.name,run:()=>show_(a.sheet,a.id)},{label:'Go To '+b.name,run:()=>show_(b.sheet,b.id)},{label:'Delete Link',icon:'delete',key:'Del',run:removeSelected}]);return;}
   if(el){const b=blockOf(st.p,el.dataset.id);if(!st.sel.has(b.id))pickOne(b.id);blockMenu(b,e.clientX,e.clientY,el);return;}
   const at=point(e).map(v=>Math.floor(v/G)*G);menu(e.clientX,e.clientY,[{label:'Paste',icon:'paste',off:!st.clip,run:()=>paste(at)},{label:'Select All',run:selectAll},'-',{label:'Fit To Window',run:fit},{label:'Blocks By Execution…',run:orderDialog}]);
  });
  on(canvas,'keydown',e=>{
   if(st.sheet===ROOT)return;const el=document.activeElement.closest?.('.blk'),b=el&&blockOf(st.p,el.dataset.id),knob=document.activeElement.closest?.('.knob');
   if(knob&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const r=knob.getBoundingClientRect();clickKnob(knob,{clientX:r.left,clientY:r.bottom});return;}
   if(!b)return;const step={ArrowLeft:[-G,0],ArrowRight:[G,0],ArrowUp:[0,-G],ArrowDown:[0,G]}[e.key];
   if(step&&!e.ctrlKey&&!e.metaKey){e.preventDefault();if(!st.sel.has(b.id))pickOne(b.id);const list=selected(),dx=Math.max(step[0],-Math.min(...list.map(x=>x.x))),dy=Math.max(step[1],-Math.min(...list.map(x=>x.y)));edit(p=>{for(const x of list){const y=blockOf(p,x.id);y.x+=dx;y.y+=dy;}});}
   else if(e.key==='Enter'){e.preventDefault();openBlock(b);}else if(e.key===' '){e.preventDefault();if(st.sel.has(b.id))st.sel.delete(b.id);else st.sel.add(b.id);paint();}
   else if(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey)){e.preventDefault();if(!st.sel.has(b.id))pickOne(b.id);const r=el.getBoundingClientRect();blockMenu(b,r.left+30,r.top+30,el);}
  });
  on(canvas,'focusin',e=>{const el=e.target.closest('.blk');if(el&&st.sheet!==ROOT&&e.target.matches(':focus-visible')&&!st.sel.has(el.dataset.id)){pickOne(el.dataset.id);reveal(el.dataset.id);}});
  on($('overview'),'pointerdown',e=>{const svg=$('overview').firstElementChild,to=x=>{const r=svg.getBoundingClientRect();s.scrollLeft=(x.clientX-r.left)/r.width*size[0]*st.zoom-s.clientWidth/2;s.scrollTop=(x.clientY-r.top)/r.height*size[1]*st.zoom-s.clientHeight/2;};e.preventDefault();to(e);track(e,to);});
  new ResizeObserver(()=>layout()).observe(s);
 }
 function pickOne(id){st.sel=new Set([id]);st.wire=null;paint();}
 function track(e,move,end=()=>{}){const m=x=>{if(x.pointerId===e.pointerId)move(x);},u=x=>{if(x.pointerId!==e.pointerId)return;removeEventListener('pointermove',m);removeEventListener('pointerup',u);removeEventListener('pointercancel',u);end(x,x.type==='pointercancel');};on(window,'pointermove',m);on(window,'pointerup',u);on(window,'pointercancel',u);}
 function pan(e){const s=$('scroll'),x=s.scrollLeft+e.clientX,y=s.scrollTop+e.clientY;track(e,m=>{s.scrollLeft=x-m.clientX;s.scrollTop=y-m.clientY;});}
 function edge(e){const s=$('scroll'),r=s.getBoundingClientRect(),near=26;if(e.clientX>r.right-near)s.scrollLeft+=12;else if(e.clientX<r.left+near)s.scrollLeft-=12;if(e.clientY>r.bottom-near)s.scrollTop+=12;else if(e.clientY<r.top+near)s.scrollTop-=12;}
 function move(e,id,was){
  const [x0,y0]=point(e),start=new Map(selected().map(b=>[b.id,[b.x,b.y]])),minX=Math.min(...[...start.values()].map(v=>v[0])),minY=Math.min(...[...start.values()].map(v=>v[1]));let dx=0,dy=0,moved=false;
  track(e,m=>{const [x,y]=point(m);if(!moved&&Math.hypot(x-x0,y-y0)<4)return;moved=true;edge(m);const nx=Math.max(-minX,Math.round((x-x0)/G)*G),ny=Math.max(-minY,Math.round((y-y0)/G)*G);if(nx===dx&&ny===dy)return;dx=nx;dy=ny;
   for(const [k,[a,b]]of start){const g=geo.get(k),el=[...$('blocks').children].find(n=>n.dataset.id===k);g.x=a+dx;g.y=b+dy;put(el,g);}drawWires(true);overview();},
  (u,cancel)=>{if(!moved){if(was&&!e.shiftKey&&!e.ctrlKey&&st.sel.size>1)pickOne(id);return;}if(cancel||(!dx&&!dy)){renderSheet();return;}edit(p=>{for(const [k,[a,b]]of start){const x=blockOf(p,k);x.x=a+dx;x.y=b+dy;}});});
 }
 function frame(e){
  const [x0,y0]=point(e),keep=e.shiftKey||e.ctrlKey?new Set(st.sel):new Set(),box=$('frame');st.sel=new Set(keep);st.wire=null;paint();$('canvas').focus({preventScroll:true});
  track(e,m=>{edge(m);const [x,y]=point(m),a=Math.min(x,x0),b=Math.min(y,y0),w=Math.abs(x-x0),hh=Math.abs(y-y0);box.hidden=false;box.style.left=a+'px';box.style.top=b+'px';box.style.width=w+'px';box.style.height=hh+'px';st.sel=new Set(keep);for(const [id,g]of geo)if(g.x<a+w&&g.x+g.w>a&&g.y<b+hh&&g.y+g.h>b)st.sel.add(id);for(const el of $('blocks').children)el.classList.toggle('sel',st.sel.has(el.dataset.id));},()=>{box.hidden=true;paint();renderNav();});
 }
 function drawLink(e,row){
  const key=row.dataset.slot,from=ends.get(key),[x1,y1]=spot(from,from.side),line=$('rubber'),start=point(e);let live=false,over=null;
  const target=m=>document.elementFromPoint(m.clientX,m.clientY)?.closest?.('.blk');
  const mark=el=>{if(over!==el){over?.classList.remove('over');over=el;over?.classList.add('over');}};
  track(e,m=>{const [x,y]=point(m);if(!live&&Math.hypot(x-start[0],y-start[1])<5)return;live=true;edge(m);line.removeAttribute('hidden');line.setAttribute('d',`M${x1} ${y1}L${x} ${y}`);const el=document.elementFromPoint(m.clientX,m.clientY),r=el?.closest?.('[data-slot]'),b=target(m);mark(r&&r!==row?r:b&&b.dataset.id!==from.host?b:null);},
  (u,cancel)=>{line.setAttribute('hidden','');mark(null);if(!live||cancel)return;const el=document.elementFromPoint(u.clientX,u.clientY),r=el?.closest?.('[data-slot]'),b=target(u);
   if(!b||b.dataset.id===from.host||!blockOf(st.p,b.dataset.id))return;const a=key.split('.');
   if(r){const other=ends.get(r.dataset.slot);if(other.side===from.side){toast(from.side==='out'?'Drop the link on an input.':'Drop the link on an output.',true);return;}const c=r.dataset.slot.split('.');if(from.side==='out')link(a,c);else link(c,a);return;}
   const host=blockOf(st.p,from.host),other=blockOf(st.p,b.dataset.id);if(from.side==='out')linkDialog(host,other,{out:a[1]});else linkDialog(other,host,{in:a[1]});});
 }

 // ---- Property sheet ----
 // One editor for a setting: a check box, a list or a number that also takes nan and inf.
 function valueField(s,value,p,id){
  if(s.t==='b'){const input=h('select',{id},h('option',{value:'0'},'false'),h('option',{value:'1'},'true'),s.nan?h('option',{value:''},'nan'):null);input.value=value===null||value===undefined?(s.nan?'':'0'):value?'1':'0';return {el:input,input,read:()=>input.value===''?null:+input.value};}
  if(s.t==='e'){const opts=options(s,p);if(opts.length){const input=h('select',{id},opts.map(([n,l])=>h('option',{value:String(n)},l)));input.value=String(value??opts[0][0]);if(input.selectedIndex<0)input.selectedIndex=0;return {el:input,input,read:()=>+input.value};}}
  if(s.t==='s'){const input=h('input',{type:'text',id,maxlength:200});input.value=value||'';return {el:input,input,read:()=>input.value};}
  const input=h('input',{type:'text',id,inputmode:'text',autocomplete:'off',spellcheck:'false',class:'num'});input.value=value===null||value===undefined?'nan':value===Infinity?'+inf':value===-Infinity?'-inf':String(value);
  const read=()=>{const t=input.value.trim().toLowerCase().replace(',','.');let v;if(t===''||t==='nan'||t==='null')v=null;else if(/^\+?inf$/.test(t))v=Infinity;else if(t==='-inf')v=-Infinity;else v=Number(t);const bad=Number.isNaN(v)||(id!=='ask-value'&&v!==null&&!Number.isFinite(v))||(id!=='ask-value'&&v===null&&!s.nan);input.setAttribute('aria-invalid',String(bad));if(bad){input.focus();toast(s.label+' needs a number'+(s.nan?', or nan for no value.':'.'),true);return undefined;}return v;};
  return {el:h('span',{class:'with-unit'},input,s.unit?h('span',{class:'dim'},s.unit):null),input,read};
 }
 let live=[],fields=[];
 function leaveDraft(then){
  if(!st.draft)return true;
  dialog({title:'Save changes?',body:[h('p',{},'You changed settings of '+(blockOf(st.p,st.focus)?.name||'this block')+' but didn’t save them.')],buttons:[['Save','save'],['Don’t Save','drop'],['Cancel',false]]}).then(a=>{if(!a)return;if(a==='save'&&!saveProperties())return;st.draft=null;then();});return false;
 }
 function saveProperties(){
  const b=blockOf(st.p,st.focus),next={};for(const [s,f]of fields){const v=f.read();if(v===undefined)return false;next[s.id]=v;}
  const ok=edit(p=>{const x=blockOf(p,b.id);for(const [s]of fields){if(next[s.id]===s.def)delete x.params[s.id];else x.params[s.id]=next[s.id];}});st.draft=null;if(ok){renderProperties();toast('Saved.'+(inSync()?'':' Teach the program to use it in the controller.'));}return ok;
 }
 function renderProperties(){
  live=[];fields=[];const box=$('prop');if(st.focus==='manager'){manager(box);return;}
  const b=blockOf(st.p,st.focus);if(!b)return;const d=def(b),p=params(b),fault=st.faults.get(b.id);
  const line=(art,label,value,cls='')=>h('div',{class:'pr '+cls},art,label,value),dash=t=>h('i',{class:'dash t-'+t});
  const list=[line(blockIcon(b),h('b',{},b.name+' ('+d.label+')'),h('span',{class:'dim'},title(b.sheet)),'top')];
  if(fault)list.push(line(warn('fault'),h('span',{},'Fault Cause'),h('span',{class:'bad-text'},fault)));
  if(b.exec)list.push(line(dash('n'),h('span',{},'Execution'),h('span',{},String(b.exec))));
  for(const s of d.slots.filter(x=>x.k!=='par')){const v=h('span',{class:'val'}),l=st.p.links.filter(l=>s.k==='in'?l.to[0]===b.id&&l.to[1]===s.id:l.from[0]===b.id&&l.from[1]===s.id).map(l=>{const o=blockOf(st.p,(s.k==='in'?l.from:l.to)[0]);return h('button',{type:'button',class:'link-to',onclick:()=>show_(o.sheet,o.id)},(s.k==='in'?'from ':'to ')+o.name);});live.push([v,b,s]);list.push(line(dash(s.t),h('span',{},s.label),h('span',{},v,...l)));}
  let group='';
  const touch=()=>{st.draft=true;$('prop-save').disabled=false;};
  for(const s of d.slots.filter(x=>x.k==='par')){
   if((s.group||'')!==group){group=s.group||'';list.push(h('div',{class:'pr group'},h('b',{},group||'Settings')));}
   const id='f-'+s.id;if(s.fixed){list.push(line(dash(s.t),h('span',{},s.label),h('span',{},showParam(s,p[s.id],p))));continue;}
   const f=valueField(s,p[s.id],p,id);fields.push([s,f]);on(f.input,'input',touch);
   if(s.resets)on(f.input,'change',()=>{const k=fields.findIndex(([x])=>x.id===s.resets),old=fields[k],next={...p,[s.id]:f.read()},opts=options(old[0],next),fresh=valueField(old[0],opts.find(([n])=>n>=0)?.[0]??opts[0][0],next,'f-'+s.resets);on(fresh.input,'input',touch);old[1].el.replaceWith(fresh.el);fields[k]=[old[0],fresh];});
   list.push(line(dash(s.t),h('label',{for:id},s.label),f.el));
  }
  const body=h('div',{class:'prop-body'},list);
  on(body,'keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&st.draft)saveProperties();});
  box.replaceChildren(body,h('div',{class:'prop-bar'},h('button',{type:'button',onclick:()=>{st.draft=null;renderProperties();}},icon('undo'),'Refresh'),h('button',{type:'button',class:'main',id:'prop-save',disabled:!st.draft,onclick:saveProperties},icon('save'),'Save'),h('button',{type:'button',onclick:()=>show_(b.sheet,b.id)},'Wire Sheet'),h('button',{type:'button',onclick:()=>openHelp(b.type)},icon('help'),'Help')));properties_();
 }
 function manager(box){
  const line=(label,value)=>h('div',{class:'pr'},h('i',{class:'dash t-n'}),h('span',{},label),value),text=fn=>{const v=h('span',{class:'val'});live.push([v,null,fn]);return v;};
  box.replaceChildren(h('div',{class:'prop-body'},h('div',{class:'pr top'},icon('check'),h('b',{},'Control Manager (Irm Control Manager)'),h('span',{})),
   line('Program Name',h('span',{},st.p.title)),line('Device Model Name',h('span',{},model().label)),line('Synchronization Status',text(()=>inSync()?'In Sync':'Out Of Sync')),line('Last Teach',text(()=>st.taughtAt?stamp(st.taughtAt):ctl.program.blocks.length?'Earlier visit':'Never')),
   line('Controller Clock',text(()=>stamp(ctl.clock))),line('Running For',text(()=>duration(ctl.time))),line('Periodic Cycles',text(()=>String(ctl.tick))),line('Blocks In Program',text(()=>st.p.blocks.filter(b=>!def(b).textBlock).length+' of '+LIB.maxBlocks)),line('Links',text(()=>String(st.p.links.length)))),
   h('div',{class:'prop-bar'},h('button',{type:'button',class:'main',onclick:()=>teach()},icon('teach'),'Teach'),h('button',{type:'button',onclick:restart},'Restart Controller'),h('button',{type:'button',onclick:setClock},'Set Clock')));properties_();
 }
 function properties_(){for(const x of live){const [el,b,s]=x,text=b?show(s,s.k==='out'?ctl.output(b.id,s.id):ctl.input(b.id,s.id),cellOf(b)?ctl.params(cellOf(b)):params(b)):s();if(el.textContent!==text)el.textContent=text;}}
 const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],two=n=>String(n).padStart(2,'0');
 const clockText=t=>{const d=new Date(t),hh=d.getUTCHours();return DAYS[d.getUTCDay()]+' '+(hh%12||12)+':'+two(d.getUTCMinutes())+':'+two(d.getUTCSeconds())+(hh<12?' AM':' PM');};
 const stamp=t=>new Date(t).toISOString().slice(0,10)+', '+clockText(t);
 const duration=s=>{const hh=Math.floor(s/3600),m=Math.floor(s/60)%60;return (hh?hh+' h ':'')+m+' min '+Math.floor(s%60)+' s';};
 async function setClock(){const input=h('input',{type:'datetime-local',id:'ask-clock',step:60});input.value=new Date(ctl.clock).toISOString().slice(0,16);const ok=await dialog({title:'Set Controller Clock',body:[h('label',{for:'ask-clock'},'Date and time in the controller'),input],focus:input});if(ok&&input.value){const t=Date.parse(input.value+':00Z');if(Number.isFinite(t)){ctl.clock=t;tick(true);}}}

 // ---- Files ----
 function saveCopy(){const blob=new Blob([JSON.stringify(st.p,null,1)],{type:'application/json'}),a=h('a',{href:URL.createObjectURL(blob),download:(st.p.title.replace(/[^\w -]+/g,'').trim().replace(/\s+/g,'-').toLowerCase()||'irm-program')+'.irm-sim.json'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Saved as '+a.download);}
 async function openFile(e){const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>2e6){toast(LIB.messages.badFile,true);return;}let program;try{program=SimEngine.sanitize(LIB,JSON.parse(await f.text()));}catch{toast(LIB.messages.badFile,true);return;}replace('Open A Copy',()=>{open(program);toast(program.title+' opened. Teach it to run it.');});}
 function openExample(x){replace(x.label,()=>{const p=x.make();open(p,{taught:clone(p)});zone.set.heat='water';st.tab='zone';render();});}
 function startExercise(){replace('Exercise',()=>{open(IrmPrograms.exercise.make());Object.assign(zone.set,VavZone.FRESH);st.tab='exercise';st.speed=1;render();if(small())phone('zone');});}

 // ---- Quick search: blocks in the program, palette blocks and help pages ----
 const plain=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'');
 function find(){
  const box=$('found'),q=plain($('find').value);if(!q){box.hidden=true;return;}const hits=[];
  for(const b of st.p.blocks)if(!def(b).textBlock&&plain(b.name).includes(q))hits.push([plain(b.name)===q?-1:plain(b.name).startsWith(q)?0:2,blockIcon(b),b.name,title(b.sheet),()=>show_(b.sheet,b.id)]);
  for(const [cat,types]of LIB.palette)for(const t of types||[cat]){const d=LIB.blocks[t],label=d?.label||IrmHelp.later[t][0];if(plain(t).includes(q)||plain(label).includes(q))hits.push([plain(t)===q||plain(label)===q?-0.5:plain(t).startsWith(q)?1:3,d?d.folder?icon('folder'):badge(d.icon):badge('text','off'),label,'Block and Help page',()=>{if(types)st.pal.add(cat);renderPalette();const r=[...$('palette-tree').children].find(x=>x.dataset.key==='p-'+t);r?.scrollIntoView({block:'nearest'});openHelp(t);}]);}
  for(const [id,label,text]of IrmHelp.topics)if(plain(label+text.join(' ')).includes(q))hits.push([4,icon('help'),label,'Help',()=>openHelp('#'+id)]);
  hits.sort((a,b)=>a[0]-b[0]);box.replaceChildren(...(hits.length?hits.slice(0,12).map((x,k)=>h('button',{type:'button',role:'option','aria-selected':String(!k),class:k?'':'on',onclick:()=>{box.hidden=true;$('find').value='';x[4]();}},x[1],h('span',{},x[2]),h('span',{class:'dim'},x[3]))):[h('p',{class:'dim'},'Nothing found. Try a block name such as Pid or TimeDelay.')]));box.hidden=false;
 }
 function findKeys(e){const list=[...$('found').querySelectorAll('button')],k=list.findIndex(b=>b.classList.contains('on'));if(e.key==='Enter'){list[Math.max(0,k)]?.click();}else if(e.key==='Escape'){$('found').hidden=true;e.target.value='';}else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&list.length){e.preventDefault();list[k]?.classList.remove('on');const n=list[(k+(e.key==='ArrowDown'?1:-1)+list.length)%list.length];n.classList.add('on');n.scrollIntoView({block:'nearest'});}}

 // ---- The keyboard anywhere on the page ----
 on(document,'keydown',e=>{
  if($('dialog').open||!$('menu').hidden)return;const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&e.target.type!=='checkbox'&&e.target.type!=='range',mod=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
  if(e.key==='F1'){e.preventDefault();const b=selected()[0]||(st.view==='prop'&&blockOf(st.p,st.focus));openHelp(b?b.type:'');return;}
  if(mod&&k==='f'){e.preventDefault();$('find').focus();return;}if(mod&&k==='s'){e.preventDefault();if(st.draft)saveProperties();else saveCopy();return;}
  if(typing)return;
  const run=mod?{z:e.shiftKey?redo:undo,y:redo,c:copy,x:()=>{copy();removeSelected();},v:()=>paste(),d:duplicate,a:selectAll,t:()=>teach(),'=':()=>setZoom(st.zoom*1.2),'+':()=>setZoom(st.zoom*1.2),'-':()=>setZoom(st.zoom/1.2),0:()=>setZoom(1)}[k]:{delete:removeSelected,backspace:removeSelected,f2:()=>{const b=selected()[0];if(b)rename(b);},escape:()=>{st.sel.clear();st.wire=null;paint();}}[k];
  if(run&&(st.view==='sheet'||['z','y','t'].includes(k))){if(mod&&k==='c'&&String(getSelection()))return;e.preventDefault();run();}
 });

 // ---- Drawing the page ----
 function tools_(){for(const t of tools)if(t){const b=$('toolbar').querySelector('[data-tool="'+t[0]+'"]');if(t[3])b.disabled=!t[3]();if(t[4])b.setAttribute('aria-pressed',String(t[4]()));}}
 function status(){
  const n=st.diff.changed.size,m=st.diff.removed,box=$('state'),text=!ctl.program.blocks.length?'No program in the controller yet':inSync()?'Device online, In Sync':'Out Of Sync: '+[n?plural(n,'block')+' changed':'',m?plural(m,'block')+' deleted':''].filter(Boolean).join(', ');
  if(box.dataset.text!==text){box.dataset.text=text;box.replaceChildren(inSync()?icon('check'):warn('sync'),text);box.className=inSync()?'good':'out';}
  $('teach').disabled=inSync();$('teach-mode').value=st.p.teach||'demand';$('saved').textContent=storage?used?'Saved in this browser':'':'This browser blocks saving. Use File, Save A Copy.';$('program-name').textContent=st.p.title;
 }
 function locator(){const list=chain(st.view==='sheet'?st.sheet:st.focus==='manager'?ROOT:blockOf(st.p,st.focus).sheet);if(st.view==='prop')list.push(st.focus);$('locator').replaceChildren(h('span',{},'Practice station'),h('span',{},'BacnetNetwork'),h('span',{},'IRM_1'),...list.map(id=>h('button',{type:'button',onclick:()=>id==='manager'?0:isSheet(id)||id===ROOT||def(blockOf(st.p,id)).folder?show_(id):0},id==='manager'?'Control Manager':title(id))));}
 function render(){
  const prop=st.view==='prop';$('sheet-view').hidden=prop;$('prop').hidden=!prop;$('sheet-tab').textContent=prop?'Property Sheet':'Wire Sheet';
  $('doc-tab').replaceChildren(prop&&st.focus==='manager'?icon('check'):prop?blockIcon(blockOf(st.p,st.focus)):icon(st.sheet===ROOT?'program':'folder'),h('span',{},prop?(st.focus==='manager'?'Control Manager':blockOf(st.p,st.focus).name):title(st.sheet)));
  locator();renderNav();if(prop)renderProperties();else{const at=st.scroll[st.sheet]||[0,0],s=$('scroll'),moved=s.dataset.sheet!==st.sheet;renderSheet();if(moved){s.dataset.sheet=st.sheet;s.scrollLeft=at[0];s.scrollTop=at[1];}const empty=st.sheet!==ROOT&&!sheetBlocks(st.sheet).length;$('empty').hidden=!empty;}
  tools_();status();IrmPanel.render();
 }

 // ---- Running ----
 function toggleRun(){st.run=!st.run;IrmPanel.render();}
 let last=performance.now(),owed=0;
 function tick(now){
  const t=performance.now();owed+=st.run?(t-last)/1000*st.speed/LIB.cycle:0;last=t;let n=Math.min(Math.floor(owed),st.speed*8);if(owed-n>st.speed*8)owed=n;owed-=n;if(now===true&&!n&&st.run)n=1;
  for(let k=0;k<n;k++){ctl.step();IrmPanel.step(LIB.cycle);}
  if(!n&&now!==true)return;
  if(st.view==='sheet')values();else properties_();IrmPanel.live();
 }

 const showTab=tab=>{st.tab=tab;IrmPanel.render();save();},openHelp=page=>{st.help=page;st.tab='help';if(!st.panes.practice){st.panes.practice=true;layoutPanes();}IrmPanel.render();$('panel').scrollTop=0;if(small())phone('zone');};
 IrmPanel.start({st,ctl,zone,LIB,h,$,on,icon,badge,make,get,params,def,title,inSync,openHelp,showTab,toggleRun,startExercise,openExample,setClock,tick:()=>tick(true),save,show:show_,clockText,blockIcon,toast,dialog,teach});

 // ---- Start ----
 buildChrome();sheetInput();treeKeys($('nav-tree'));treeKeys($('palette-tree'));renderPalette();
 const old=restore();let opened=false;
 if(old?.program)try{
  const p=SimEngine.sanitize(LIB,old.program),taught=old.taught?.blocks?.length?SimEngine.sanitize(LIB,{...old.taught,tool:LIB.id}):null;
  for(const [k,v]of Object.entries(VavZone.FRESH))if(typeof old.zone?.[k]===typeof v)zone.set[k]=old.zone[k];
  if(old.hand&&typeof old.hand==='object')for(const [pin,x]of Object.entries(old.hand))if(/^[A-Z]{2,3}-\d{1,2}$/.test(pin)&&Number.isFinite(x?.value)&&/^(temp|knob|volts|contact)$/.test(x.kind))zone.hand[pin]={kind:x.kind,value:x.value,curve:+x.curve||33};
  const v=old.view||{};for(const k of Object.keys(st.panes))if(typeof v.panes?.[k]==='boolean')st.panes[k]=v.panes[k];if(v.zoom>=0.3&&v.zoom<=2)st.zoom=v.zoom;if(/^(zone|io|exercise|help)$/.test(v.tab))st.tab=v.tab;
  used=true;open(p,{taught,keep:true,sheet:'periodic'});st.mine=old.mine!==false;zone.reset();if(p.exercise&&old.ex)st.ex={at:Math.max(0,Math.min(IrmPrograms.exercise.steps.length,Math.round(old.ex.at)||0)),held:0};
  if(typeof v.sheet==='string'&&title(v.sheet))st.sheet=v.sheet;st.trail=[];st.at=-1;remember();opened=true;
 }catch{opened=false;}
 if(!opened)open(IrmPrograms.exercise.make());
 layoutPanes();phone(small()?'zone':'sheet');render();
 setInterval(tick,250);ready=true;on(window,'pagehide',()=>{if(used)try{localStorage.setItem(KEY,record());}catch{}});
})();

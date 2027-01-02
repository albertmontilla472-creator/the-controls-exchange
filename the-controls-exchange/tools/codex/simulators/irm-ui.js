// The IRM simulator page: Nav tree, palette, wire sheet, tabs, teaching and saved work.
(()=>{
 const {clone,blockOf,rows,slotOf,show,showParam,inside}=SimEngine,{icon,badge,warn,make}=SimIcons,LIB=IRM;
 const G=15,W=180,KEY='controls-exchange-irm-sim-v1',THEME='controls-exchange-theme-v1',ROOT='program',VERSION=1;
 const $=id=>document.getElementById(id),on=(el,type,fn,opts)=>el.addEventListener(type,fn,opts);
 function h(tag,attrs={},...kids){
  const e=document.createElement(tag);
  for(const [k,v]of Object.entries(attrs)){if(v===null||v===undefined||v===false)continue;if(k==='class')e.className=v;else if(k.startsWith('on'))on(e,k.slice(2),v);else if(k in e&&typeof v!=='string')e[k]=v;else e.setAttribute(k,v===true?'':v);}
  e.append(...kids.flat().filter(x=>x!==null&&x!==undefined&&x!==false));return e;
 }
 const plural=(n,word)=>n+' '+word+(n===1?'':'s');

 // ---- State ----
 // Each tab above the wire sheet is a page with its own place, history, zoom and selection. The open page lives in `st` itself.
 const PAGE=['sheet','view','focus','zoom','scroll','trail','at','sel'],EMPTY={tool:LIB.id,v:1,rules:2,seq:0,blocks:[],links:[]};
 const st={p:null,past:[],next:[],sheet:'periodic',view:'sheet',focus:'',sel:new Set(),wires:[],mark:null,clip:null,zoom:1,scroll:{},at:-1,trail:[],recent:[],marks:[],pages:[{id:1}],page:0,run:true,speed:1,jar:'blocks',tab:'io',help:'',root:'',roots:[],jars:['blocks','presets'],files:[],max:'',
  nav:new Set(['station','stconfig','drivers','network','device','points',ROOT]),pal:new Set(),panes:{nav:true,palette:true,practice:true,overview:true,look:false},diff:{changed:new Set(),removed:0},faults:new Map(),taughtAt:0,changedAt:0,snap:null};
 const bench=new IrmBench.Bench(LIB.curves),ctl=new SimEngine.Controller(LIB,bench),station=new IrmStation.Station(ctl);
 const def=b=>LIB.blocks[b.type],isSheet=id=>LIB.sheets.some(s=>s.id===id),title=id=>id===ROOT?'IRM Program':LIB.sheets.find(s=>s.id===id)?.label||blockOf(st.p,id)?.name||'';
 const get=(b,id)=>Object.hasOwn(b.params,id)?b.params[id]:slotOf(def(b),id)?.def;
 const params=b=>{const p={};for(const s of def(b).slots)if(s.k==='par')p[s.id]=get(b,s.id);return p;};
 const inSync=()=>!st.diff.changed.size&&!st.diff.removed,device=()=>st.p.device||'IRM_1',points=()=>IrmStation.points(st.p);
 // A sheet with fixed contents: IRM Program itself and Alarms.
 const shut=id=>id===ROOT?'Open Periodic program, Event program or On board IO first.':LIB.sheets.find(s=>s.id===id)?.locked||'';

 // ---- Saved work: this browser only ----
 // Opening the page writes nothing: `ready` turns on after the start, `used` with the visitor's first change.
 let saveTimer=0,storage=true,ready=false,used=false,waiting=false;
 const record=()=>{keepPage();return JSON.stringify({v:VERSION,mine:st.mine,program:st.p,taught:ctl.program,values:[...ctl.cells.values()].filter(c=>VALUE.test(c.block.type)&&c.live.pv!==null&&c.live.pv!==undefined).map(c=>[c.block.id,c.live.pv]),hand:bench.hand,live:station.live,snap:st.snap||undefined,files:st.files.length?st.files:undefined,marks:st.marks.length?st.marks:undefined,view:{pages:st.pages.map(({sheet,view,focus,zoom})=>({sheet,view,focus,zoom})),page:st.page,tab:st.tab,jar:st.jar,jars:st.jars,panes:st.panes}});};
 function save(){if(!ready)return;used=waiting=true;clearTimeout(saveTimer);saveTimer=setTimeout(()=>{waiting=false;try{localStorage.setItem(KEY,record());storage=true;}catch{storage=false;}status();},300);}
 function erase(){return replace('Erase Saved Work',()=>{open(IrmPrograms.empty());st.snap=null;st.tab='io';clearTimeout(saveTimer);used=waiting=false;try{localStorage.removeItem(KEY);}catch{}render();toast('Your saved work is gone from this browser.');},'This removes your program, its points and the simulator’s settings from this browser. Save a copy first if you want to keep it.','Erase');}
 function restore(){try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch{return null;}}

 // ---- Changing the program ----
 function edit(fn){
  const before=JSON.stringify(st.p);
  try{fn(st.p);}catch(e){st.p=JSON.parse(before);toast(e.message,true);return false;}
  if(JSON.stringify(st.p)===before)return true;
  st.past.push(before);if(st.past.length>80)st.past.shift();st.next=[];st.mine=true;st.changedAt=ctl.clock;changed();return true;
 }
 const stands=q=>q.view==='sheet'?!!title(q.sheet):q.view==='points'?!q.focus||IrmStation.pointOf(st.p,q.focus)?.kind==='folder':q.view!=='prop'||!!node(q.focus);
 function changed(){
  for(const id of [...st.sel])if(!blockOf(st.p,id))st.sel.delete(id);
  st.wires=st.wires.filter(w=>st.p.links.some(l=>same(l,w)));
  if(st.mark&&!blockOf(st.p,st.mark))st.mark=null;if(st.root&&!node(st.root))st.root='';st.roots=st.roots.filter(id=>node(id));
  if(!title(st.sheet))st.sheet='periodic';if(st.view==='sheet')for(const id of [...st.sel])if(blockOf(st.p,id)?.sheet!==st.sheet)st.sel.delete(id);if(!stands(st)){st.view='sheet';st.focus='';IrmViews.drop();}
  // A tab whose folder or block is gone closes.
  const now=st.pages[st.page];st.pages=st.pages.filter(q=>q===now||stands(q));st.page=st.pages.indexOf(now);for(const q of st.pages)if(q!==now&&!title(q.sheet))q.sheet='periodic';
  if(st.p.teach==='immediate')ctl.load(st.p);
  compare();render();save();
 }
 function compare(){st.diff=SimEngine.differences(st.p,ctl.program);st.faults=LIB.faults(st.p);}
 const same=(a,b)=>a.from[0]===b.from[0]&&a.from[1]===b.from[1]&&a.to[0]===b.to[0]&&a.to[1]===b.to[1];
 function undo(){if(!st.past.length)return;st.next.push(JSON.stringify(st.p));st.p=JSON.parse(st.past.pop());changed();}
 function redo(){if(!st.next.length)return;st.past.push(JSON.stringify(st.p));st.p=JSON.parse(st.next.pop());changed();}
 function open(program,{taught=null,sheet='periodic',keep=false}={}){
  st.p=program;st.mine=false;st.past=[];st.next=[];st.wires=[];st.mark=null;st.root='';st.roots=[];st.pages=[{id:++pageId}];st.page=0;Object.assign(st,{sheet,view:'sheet',focus:'',scroll:{},trail:[],at:-1,sel:new Set()});st.taughtAt=0;st.changedAt=0;
  IrmViews.drop();IrmViews.forget();if(!keep){bench.hand={};station.live={};}
  ctl.load(taught||{...clone(EMPTY),model:program.model});if(!keep){ctl.restart();bench.reset();}
  remember();compare();render();save();
 }
 async function replace(name,make,text='This replaces the program you have open. Save a copy first if you want to keep it.',yes='Replace'){
  if(st.mine||yes==='Erase'){const go=await dialog({title:name,body:[h('p',{},text)],buttons:[[yes,true],['Save A Copy','save'],['Cancel',false]]});if(go==='save'){saveCopy();return;}if(!go)return;}
  make();
 }
 async function newProgram(){
  const box=h('select',{id:'ask-model'},LIB.models.map(m=>h('option',{value:m.id},m.id))),about=h('p',{class:'dim'}),tell=()=>{about.textContent=IrmModels.of(box.value).about;};box.value=st.p.model;tell();on(box,'change',tell);
  if(!await dialog({title:'New Program',body:[h('label',{for:'ask-model'},'Device Model Name'),box,about],focus:box}))return;
  replace('New Program',()=>{open(IrmPrograms.empty(box.value));const q=IrmModels.presetFor(box.value);toast('New program for '+box.value+'.'+(q?' '+q.label+' in the palette has its terminals.':''));});
 }

 // ---- Teaching ----
 async function teach(full=false){
  if(!leaveDraft(()=>teach(full)))return;
  const bad=[...st.faults].map(([id,why])=>[blockOf(st.p,id),why]).filter(([b])=>b&&b.params.pin);
  if(bad.length){await dialog({title:'Teach To Controller',body:[h('p',{},'The teach stopped. Fix this first:'),h('ul',{},bad.map(([b,why])=>h('li',{},b.name+': '+why)))],buttons:[['OK',true]]});return;}
  const how=h('select',{id:'teach-option'},[['device','Overwrite BACnet object values in Device'],['program','Overwrite BACnet object values in Application']].map(([value,label])=>h('option',{value},label)));
  if(!await dialog({title:full?'Teach Full Application To Controller':'Teach to Controllers',body:[h('div',{class:'args'},h('b',{},icon('cube'),full?'Teach Full Application Arguments':'Teach To Controller Arguments'),h('label',{for:'teach-option'},icon('cube'),'Teach Option'),how)],focus:how,wide:'teach'}))return;
  const device=how.value==='device';if(!device)edit(copyValues);
  if(full)ctl.load({...clone(EMPTY),model:st.p.model});
  ctl.load(st.p);if(full)ctl.restart();
  for(const c of ctl.cells.values())if(VALUE.test(c.block.type)&&(device||full))c.live.pv=ctl.params(c).defaultValue;
  station.again(points());st.taughtAt=ctl.clock;compare();render();save();toast(full?'Full application taught. The controller restarted.':'Program taught to the controller.');
 }
 const VALUE=/^Bacnet(Numeric|Boolean|Enum)Value$/;
 async function learn(){
  if(!ctl.program.blocks.length){toast('The controller has no program yet. Right-click IRM Program and choose Actions, Teach To Controller.',true);return;}
  if(!inSync()&&!await dialog({title:'Learn From Controller',body:[h('p',{},'This replaces the program on your screen with the one in the controller. You can undo it.')],buttons:[['Learn',true],['Cancel',false]]}))return;
  edit(p=>{const running=clone(ctl.program);p.model=running.model;p.blocks=running.blocks;p.links=running.links;p.seq=Math.max(p.seq,running.seq||0);});toast('Program learned from the controller.');
 }
 function restart(){ctl.restart();station.again(points());toast('Controller restarted. Timers and overrides start over.');tick(true);}

 // ---- Actions of the network, the controller and the IRM Program ----
 const ping=()=>toast(device()+' answered. The device is online.');
 function resetOverrides(){let n=0;for(const c of ctl.cells.values())if(c.live?.prio)for(const at of [1,8])if(c.live.prio[at]!==undefined&&c.live.prio[at]!==null){c.live.prio[at]=null;n++;}station.release(points());toast(n?plural(n,'override')+' released.':'Nothing is overridden.');tick(true);IrmPanel.render();refresh();save();}
 function checkHw(){const m=IrmModels.of(st.p.model),bad=[...st.faults].filter(([,why])=>/ has no /.test(why));dialog({title:'Check Hw Compatibility',body:bad.length?[h('p',{},'This program does not fit '+m.id+':'),h('ul',{},bad.map(([id,why])=>h('li',{},blockOf(st.p,id).name+': '+why)))]:[h('p',{},'Every terminal of this program fits '+m.id+'.')],buttons:[['OK',true]]});}
 function checkApp(){dialog({title:'Check Application Compatibility',body:st.faults.size?[h('p',{},plural(st.faults.size,'problem')+' found:'),h('ul',{},[...st.faults].map(([id,why])=>h('li',{},blockOf(st.p,id).name+': '+why)))]:[h('p',{},'No problems found. The program can be taught.')],buttons:[['OK',true]]});}
 async function clearController(){if(!await dialog({title:'Clear Controller',body:[h('p',{},'This removes the program from '+device()+'. The program on your screen stays.')],buttons:[['Clear',true],['Cancel',false]]}))return;ctl.load({...clone(EMPTY),model:st.p.model});ctl.restart();bench.reset();compare();render();save();toast('The controller is empty.');}
 async function clearProject(){if(!await dialog({title:'Clear Project',body:[h('p',{},'This removes every block and link from the program on your screen. The controller keeps running its own. You can undo it.')],buttons:[['Clear',true],['Cancel',false]]}))return;edit(p=>{p.blocks=[];p.links=[];});}
 function takeSnapshot(){st.snap={program:clone(st.p),at:ctl.clock};save();toast('Snapshot taken. Restore Snapshot brings this program back.');}
 async function restoreSnapshot(){if(!await dialog({title:'Restore Snapshot',body:[h('p',{},'This puts back the program from '+stamp(st.snap.at)+'. You can undo it.')],buttons:[['Restore',true],['Cancel',false]]}))return;const back=clone(st.snap.program);if(edit(p=>{for(const k of Object.keys(p))delete p[k];Object.assign(p,back);}))toast('Snapshot restored. Teach it to run it.');}
 // The values the controller holds become the Default Values of the program.
 const newValues=()=>[...ctl.cells.values()].filter(c=>VALUE.test(c.block.type)&&c.live.pv!==null&&blockOf(st.p,c.block.id)?.type===c.block.type&&get(blockOf(st.p,c.block.id),'defaultValue')!==c.live.pv);
 function copyValues(p){for(const c of newValues())blockOf(p,c.block.id).params.defaultValue=c.live.pv;}
 function valuesToProgram(){const list=newValues();if(edit(copyValues))toast(list.length?'Default Value updated: '+list.map(c=>c.block.name).join(', ')+'.':'Every Default Value already matches the controller.');}
 function migrate(){let result;if(edit(p=>{result=IrmModels.migrate(p,true);}))IrmViews.modelChanged(result);}

 // ---- Small windows ----
 // a window lies above the whole page, so while one is open the message stands inside it
 function toast(text,bad=false){const t=toast.el??=$('toast'),d=[...document.querySelectorAll('dialog[open]')].at(-1),home=d||document.body;if(t.parentNode!==home){home.append(t);d?.addEventListener('close',()=>{if(d.contains(t))document.body.append(t);},{once:true,capture:true});}t.textContent=text;t.className=bad?'bad':'';t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>{t.hidden=true;},bad?6000:3200);}
 function dialog({title:name,body,buttons=[['OK',true],['Cancel',false]],focus,wide}){
  return new Promise(done=>{
   const box=$('dialog');let answer=false;const back=document.activeElement;
   const bar=h('div',{class:'dlg-bar'},buttons.map(([label,value],k)=>h('button',{type:'button',class:k?'':'main',onclick:()=>{const v=typeof value==='function'?value():value;if(v===undefined)return;answer=v;box.close();}},label)));
   box.replaceChildren(h('div',{class:'dlg-head'},h('b',{id:'dlg-title'},name),h('button',{type:'button',class:'tool','aria-label':'Close',onclick:()=>box.close()},icon('close'))),h('div',{class:'dlg-body'},body),bar);
   box.className=wide===true?'wide':wide||'';
   const keys=e=>{if(e.key==='Enter'&&/^(INPUT|SELECT)$/.test(e.target.tagName)){e.preventDefault();bar.firstChild.click();}};
   box.onkeydown=keys;box.onclose=()=>{box.onclose=null;if(back?.isConnected)back.focus({preventScroll:true});done(answer);};box.showModal();
   const f=focus||bar.firstChild;f.focus();f.select?.();
  });
 }
 // The name of a folder has at most 20 characters.
 const SHORT={max:20};
 async function ask(name,label,value,{note='',max=60,rowsN=0}={}){
  const input=rowsN?h('textarea',{rows:rowsN,maxlength:max,id:'ask'}):h('input',{type:'text',maxlength:max,id:'ask',autocomplete:'off',spellcheck:'false'});input.value=value;
  const ok=await dialog({title:name,body:[h('label',{for:'ask'},label),input,note?h('p',{class:'dim'},note):null].filter(Boolean),focus:input});return ok?input.value.trim():null;
 }
 async function askValue(name,slot,value,p){const field=IrmViews.field({...slot,free:true},value,p,'ask-value');const ok=await dialog({title:name,body:[h('label',{for:'ask-value'},slot.label),field.el],buttons:[['OK',()=>field.read()===undefined?undefined:true],['Cancel',false]],focus:field.input});return ok?field.read():undefined;}

 // ---- Menus: the menu bar and every right-click menu ----
 let menuBack=null,menuItems=[],subFrom=null,hover=0;
 const tidy=list=>{const out=[];for(const i of list)if(i&&(i!=='-'||(out.length&&out.at(-1)!=='-')))out.push(i);while(out.at(-1)==='-')out.pop();return out;};
 function fill(m,items){
  m.classList.toggle('bare',!items.some(i=>i&&(i.icon||i.checked!==undefined)));
  m.replaceChildren(...tidy(items).map(i=>{
   if(i==='-')return h('hr');if(i.head)return h('div',{class:'menu-head',role:'presentation'},i.head);
   const off=!!i.off||(i.sub?!i.sub.length:!i.run),b=h('button',{type:'button',role:i.checked===undefined?'menuitem':'menuitemcheckbox','aria-checked':i.checked===undefined?null:String(i.checked),'aria-haspopup':i.sub?'menu':null,'aria-expanded':i.sub?'false':null,class:i.sub?'more':null,disabled:off,title:i.tip||null},h('span',{class:'mi'},i.checked?icon('check'):i.icon?icon(i.icon):''),h('span',{},i.letter?h('u',{},i.label[0]):null,i.letter?i.label.slice(1):i.label),i.key?h('kbd',{},i.key):null);
   on(b,'click',()=>{if(i.sub)openSub(b,i,true);else if(i.stay)i.run();else{closeMenu(true);i.run();}});
   if(m.id==='menu')on(b,'pointerenter',e=>{if(e.pointerType!=='mouse'||small())return;clearTimeout(hover);hover=setTimeout(()=>{if(i.sub&&!off)openSub(b,i);else closeSub();},120);});
   return b;}));
 }
 const goesOn=m=>m.classList.toggle('long',m.scrollHeight-m.scrollTop-m.clientHeight>4);on($('menu'),'scroll',()=>goesOn($('menu')),{passive:true});
 function menu(x,y,items,back){
  closeMenu();$('toast').hidden=true;const m=$('menu');menuBack=back||document.activeElement;menuItems=items;fill(m,items);
  m.hidden=false;const r=m.getBoundingClientRect();m.style.left=Math.max(4,Math.min(x,innerWidth-r.width-4))+'px';m.style.top=Math.max(4,Math.min(y,innerHeight-r.height-4))+'px';m.scrollTop=0;goesOn(m);
  m.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
 }
 // A submenu opens to the right. A phone has no room for that, so there it takes the place of the menu.
 function openSub(b,i,focus){
  if(small()){fill($('menu'),[{label:i.label,icon:'back',stay:true,run:()=>{fill($('menu'),menuItems);$('menu').querySelector('button:not(:disabled)')?.focus();}},'-',...i.sub]);$('menu').scrollTop=0;return;}
  clearTimeout(hover);const m=$('submenu');closeSub();subFrom=b;b.setAttribute('aria-expanded','true');fill(m,i.sub);m.hidden=false;const r=b.getBoundingClientRect(),s=m.getBoundingClientRect();
  m.style.left=(r.right-3+s.width>innerWidth-4?Math.max(4,r.left-s.width+3):r.right-3)+'px';m.style.top=Math.max(4,Math.min(r.top-5,innerHeight-s.height-4))+'px';m.scrollTop=0;const top=m.querySelector('button:not(:disabled)');if(focus)top?.focus();else top?.classList.add('first');
 }
 function closeSub(refocus){const m=$('submenu');if(m.hidden)return;m.hidden=true;subFrom?.setAttribute('aria-expanded','false');if(refocus)subFrom?.focus();subFrom=null;}
 function closeMenu(refocus){clearTimeout(hover);closeSub();const m=$('menu');if(m.hidden)return;m.hidden=true;for(const b of document.querySelectorAll('#menubar [aria-expanded=true]'))b.setAttribute('aria-expanded','false');if(refocus&&menuBack?.isConnected)menuBack.focus({preventScroll:true});}
 for(const id of ['menu','submenu'])on($(id),'keydown',e=>{
  const list=[...$(id).querySelectorAll('button:not(:disabled)')],now=document.activeElement,k=list.indexOf(now),child=id==='submenu';
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();list[(k+(e.key==='ArrowDown'?1:-1)+list.length)%list.length]?.focus();}
  else if(child&&(e.key==='Escape'||e.key==='ArrowLeft')){e.preventDefault();closeSub(true);}
  else if(e.key==='Escape'||e.key==='Tab'){e.preventDefault();closeMenu(true);}
  else if(e.key==='ArrowRight'&&now.getAttribute('aria-haspopup')){e.preventDefault();now.click();}
  else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&menuBack?.closest?.('#menubar')){const all=[...$('menubar').querySelectorAll('button[aria-haspopup]:not([hidden])')];all[(all.indexOf(menuBack)+(e.key==='ArrowRight'?1:-1)+all.length)%all.length].click();}
  else if(e.key.length===1){
   // The underlined letters of an open submenu work while the pointer holds it open.
   const quick=!child&&!$('submenu').hidden&&[...$('submenu').querySelectorAll('button:not(:disabled) u')].find(u=>u.textContent.toLowerCase()===e.key.toLowerCase());if(quick){e.preventDefault();e.stopPropagation();quick.closest('button').click();return;}
   const next=[...list.slice(k+1),...list.slice(0,k+1)].find(b=>b.children[1].textContent.toLowerCase().startsWith(e.key.toLowerCase()));if(next?.querySelector('u'))next.click();else if(next)next.focus();}
  e.stopPropagation();
 });
 on($('submenu'),'pointerenter',()=>{clearTimeout(hover);$('submenu').querySelector('.first')?.classList.remove('first');});for(const id of ['menu','submenu'])on($(id),'contextmenu',e=>e.preventDefault());
 // Press and hold is the right-click of a phone. Android sends the menu event itself, an iPhone doesn't.
 let press=0,held=false;const letGo=()=>clearTimeout(press);
 on(document,'touchstart',e=>{letGo();held=false;const p=e.touches[0],to=e.target.closest?.('.row,.blk,.wire,#canvas,.doc-tab,.mgr tr[data-key]');if(e.touches.length!==1||!to)return;press=setTimeout(()=>{held=true;to.dispatchEvent(new MouseEvent('contextmenu',{clientX:p.clientX,clientY:p.clientY,bubbles:true,cancelable:true}));},560);},{passive:true});
 for(const t of ['touchmove','touchcancel','contextmenu'])on(document,t,letGo,{passive:true});on(document,'touchend',e=>{letGo();if(held&&e.cancelable)e.preventDefault();held=false;},{passive:false});
 on(document,'pointerdown',e=>{if(!e.target.closest('#menu,#submenu,#menubar'))closeMenu();if(!e.target.closest('.find'))$('found').hidden=true;},true);

 on(document,'wheel',e=>{const f=document.activeElement;if(f?.type==='number'&&f.contains(e.target))f.blur();},{passive:true,capture:true});
 const toSearch=()=>{$('find').focus();$('find').select();};
 const helpOn=()=>((st.view==='sheet'?selected()[0]:st.view==='prop'&&blockOf(st.p,st.focus))||{}).type||'';
 const mainMenus={
  File:()=>[{label:'New Program…',icon:'fresh',run:newProgram},{label:'Open A Copy…',icon:'open',run:()=>$('file').click()},{label:'Save A Copy',icon:'save',key:'Ctrl+S',run:saveCopy},{label:'Rename Program…',run:renameProgram},'-',...pageItems(st.page),'-',{label:'Erase Saved Work…',off:!used,run:erase}],
  Edit:()=>[{label:'Undo',icon:'undo',key:'Ctrl+Z',off:!st.past.length,run:undo},{label:'Redo',icon:'redo',key:'Ctrl+Y',off:!st.next.length,run:redo},'-',...editItems(),'-',{label:'Select All',key:'Ctrl+A',off:st.view!=='sheet'||!!shut(st.sheet),run:selectAll}],
  Search:()=>[{label:'Find A Block Or Help Page',icon:'search',key:'Ctrl+F',run:toSearch}],
  Bookmarks:()=>[{label:'Add To Bookmarks…',run:addMark},{label:'Manage Bookmarks…',off:!st.marks.length,run:manageMarks},'-',...st.marks.map(q=>placeItem(q,q.name))],
  Tools:()=>[{label:'Learn From Controller',icon:'learn',run:learn},'-',{label:st.run?'Pause Controller':'Run Controller',icon:st.run?'pause':'run',run:toggleRun},{label:'Restart Controller',run:restart},{label:'Set Controller Clock…',run:setClock}],
  Window:()=>[...[['nav','Nav'],['palette','Palette'],['practice','Simulator'],['overview','Wire Sheet Overview']].map(([id,label])=>({label,checked:st.panes[id],run:()=>togglePane(id)})),'-',{label:'Dark Mode',checked:document.documentElement.dataset.theme==='dark',run:toggleTheme}],
  'Wire Sheet':()=>[{label:'Zoom In',icon:'zoomin',key:'Ctrl++',run:()=>setZoom(st.zoom*1.2)},{label:'Zoom Out',icon:'zoomout',key:'Ctrl+-',run:()=>setZoom(st.zoom/1.2)},{label:'Reset Zoom',icon:'zoom',key:'Ctrl+0',run:()=>setZoom(1)},{label:'Fit To Window',run:fit},'-',{label:'Delete Links',icon:'unlink',off:!canUnlink(),run:unlink},{label:'Reorder…',off:!ordered(st.sheet).length,run:()=>reorderDialog(st.sheet)}],
  Manager:()=>IrmViews.managerTools().map(t=>({label:t.label,icon:t.icon,off:!t.on,run:t.run})),
  Help:()=>[...IrmHelp.topics.map(([id,label])=>({label,run:()=>openHelp('#'+id)})),{label:'Help On Selected Block',icon:'help',key:'F1',off:!helpOn(),run:()=>openHelp(helpOn())},{label:'All Help Pages',run:()=>openHelp('')},'-',{label:'Honeywell’s Block Guide (PDF)',run:()=>window.open(IrmHelp.url,'_blank','noopener')},{label:'Back To The Controls Exchange',run:()=>{location.href='./';}}]
 };
 function editItems(){const n=st.sel.size,some=n>0&&st.view==='sheet';return [{label:'Cut',icon:'cut',key:'Ctrl+X',off:!some,run:cut},{label:'Copy',icon:'copy',key:'Ctrl+C',off:!some,run:()=>copy()},{label:'Paste',icon:'paste',key:'Ctrl+V',off:!canPaste(),run:()=>paste()},{label:'Duplicate',icon:'duplicate',key:'Ctrl+D',off:!some,run:()=>duplicate()},{label:'Delete',icon:'delete',key:'Delete',off:!some&&!st.wires.length,run:removeSelected}];}
 const canPaste=()=>!!st.clip?.blocks&&st.view==='sheet'&&!shut(st.sheet);

 // ---- Toolbar ----
 const below=(e,items)=>{const b=e.currentTarget,r=b.getBoundingClientRect();menu(r.left,r.bottom,items,b);};
 const tools=[
  ['back','Back',()=>go(-1),()=>st.at>0],['forward','Forward',()=>go(1),()=>st.at<st.trail.length-1],['up','Up one level',()=>openNode(node(node(here()).up)),()=>here()!=='device'],0,
  ['panes','Show or hide the side panes',e=>below(e,mainMenus.Window())],['recent','Recent places',e=>below(e,recentItems()),()=>st.recent.length],['home','IRM Program',()=>show_(ROOT)],['refresh','Refresh',()=>render()],0,
  ['open','Open a copy',()=>$('file').click()],['save','Save a copy as a file',()=>saveCopy()],0,
  ['cut','Cut',cut,()=>st.sel.size&&st.view==='sheet'],['copy','Copy',()=>copy(),()=>st.sel.size&&st.view==='sheet'],['paste','Paste',()=>paste(),canPaste],['duplicate','Duplicate',()=>duplicate(),()=>st.sel.size&&st.view==='sheet'],['delete','Delete',removeSelected,()=>st.view==='sheet'&&(st.sel.size||st.wires.length)],0,
  ['undo','Undo',undo,()=>st.past.length],['redo','Redo',redo,()=>st.next.length],0,
  ['zoomin','Zoom in',()=>setZoom(st.zoom*1.2)],['zoomout','Zoom out',()=>setZoom(st.zoom/1.2)],['zoom','Reset zoom',()=>setZoom(1)],['unlink','Delete links of the selected blocks',unlink,canUnlink],['overview','Wire sheet overview',()=>togglePane('overview'),null,()=>st.panes.overview]
 ];
 function buildChrome(){
  $('menubar').prepend(...Object.keys(mainMenus).map(name=>h('button',{type:'button','aria-haspopup':'menu','aria-expanded':'false','data-menu':name,onclick:e=>{const b=e.currentTarget,was=b.getAttribute('aria-expanded')==='true';closeMenu();if(was)return;const r=b.getBoundingClientRect();menu(r.left,r.bottom+2,mainMenus[name](),b);b.setAttribute('aria-expanded','true');},onpointerenter:e=>{if(!$('menu').hidden&&menuBack?.closest?.('#menubar')&&menuBack!==e.currentTarget)e.currentTarget.click();}},name)));
  $('toolbar').append(...tools.map(t=>t?h('button',{type:'button',class:'tool','aria-label':t[1],title:t[1],'data-tool':t[0],onclick:t[2]},OWN[t[0]]?own(t[0]):icon(t[0])):h('span',{class:'gap'})));
  // The left panes
  $('nav-sync').append(icon('refresh'));$('nav-clear').append(own('clear'));$('close-tab').append(own('clear'));$('nav-art').append(own('net'));$('jar-open').append(icon('open'));$('jar-close').append(own('clear'));$('jar-look').append(own('look'));
  on($('nav-sync'),'click',syncTree);on($('nav-clear'),'click',()=>{st.roots=st.roots.filter(id=>id!==st.root);st.root='';renderNav();});on($('nav-pick'),'change',e=>{st.root=e.target.value;if(st.root)st.nav.add(st.root);renderNav();$('nav-tree').scrollTop=0;});
  on($('jar-open'),'click',openJar);on($('jar-close'),'click',closeJar);on($('jar-look'),'click',()=>{st.panes.look=!st.panes.look;look();save();});on($('palette-tree'),'focusin',e=>{const r=e.target.closest('.row');if(r&&r.dataset.key!==picked){picked=r.dataset.key;markPicked();}});
  for(const b of document.querySelectorAll('[data-fold]'))on(b,'click',e=>below(e,[{label:'Close',run:()=>togglePane(b.dataset.fold)}]));for(const b of document.querySelectorAll('[data-max]'))on(b,'click',()=>{st.max=st.max===b.dataset.max?'':b.dataset.max;layoutPanes();});
  for(const b of document.querySelectorAll('[data-close]'))on(b,'click',()=>togglePane(b.dataset.close));
  for(const b of document.querySelectorAll('[data-pane-go]'))on(b,'click',()=>phone(b.dataset.paneGo));
  for(const [id,side]of [['split-left','--left'],['split-right','--right']])splitter($(id),side);
  splitter($('split-nav'),'--nav',true);
  on($('theme'),'click',toggleTheme);on($('teach-mode'),'change',e=>edit(p=>{if(e.target.value==='immediate')p.teach='immediate';else delete p.teach;}));
  on($('palette-pick'),'change',e=>{showJar(e.target.value);save();});on($('file'),'change',openFile);on($('find'),'input',find);on($('find'),'focus',find);on($('find'),'keydown',findKeys);
  on($('view'),'click',e=>{const n=node(here());const all=IrmMenus.VIEWS[n.kind]||IrmMenus.VIEWS.plain;below(e,entries(all.slice(0,all.indexOf('New View')+1),abilities(n)));});on($('close-tab'),'click',()=>closePage(st.page));
  for(const t of $('tabs').children)on(t,'click',()=>showTab(t.dataset.tab));
  for(const list of ['tabs','pages'])on($(list),'keydown',e=>{const all=[...$(list).children],k=all.indexOf(document.activeElement);if(k>=0&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){const to=(k+(e.key==='ArrowRight'?1:-1)+all.length)%all.length;all[to].click();$(list).children[to].focus();}});
 }
 function splitter(el,name,vertical){
  const min=vertical?120:200,max=()=>vertical?Math.max(min,innerHeight-340):480,tell=()=>{for(const [k,v]of [['min',min],['max',max()],['now',Math.min(max(),Math.max(min,read()))]])el.setAttribute('aria-value'+k,String(Math.round(v)));},read=()=>vertical?$('nav-pane').offsetHeight:(name==='--left'?$('left'):$('right')).offsetWidth;
  const set=v=>{$('app').style.setProperty(name,Math.max(min,Math.min(max(),v))+'px');tell();layout();};tell();on(el,'focus',tell);
  on(el,'pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);const from=vertical?e.clientY:e.clientX,size=read(),sign=name==='--right'?-1:1;const move=x=>set(size+sign*((vertical?x.clientY:x.clientX)-from));on(el,'pointermove',move);on(el,'lostpointercapture',()=>el.removeEventListener('pointermove',move),{once:true});});
  on(el,'keydown',e=>{const d={ArrowLeft:-16,ArrowRight:16,ArrowUp:-16,ArrowDown:16}[e.key];if(d){e.preventDefault();set(read()+(name==='--right'?-d:d));}});
 }
 function toggleTheme(){const dark=document.documentElement.dataset.theme!=='dark';if(dark)document.documentElement.dataset.theme='dark';else delete document.documentElement.dataset.theme;try{if(dark)localStorage.setItem(THEME,'dark');else localStorage.removeItem(THEME);}catch{}render();}
 // Drawings that only this page needs.
 const OWN={recent:[['f','M1.5 3.2h4l1.3 1.6h7.7v8.4h-13z'],['w','M8 6.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM8 7.6V9l1 .7']],clear:[['s','M2.2 2.2h11.6v11.6H2.2z'],['s2','M5.2 5.2l5.6 5.6M10.8 5.2l-5.6 5.6']],grow:[['s','M6.2 2.2h-4v11.6h11.6v-4'],['s2','M7.4 8.6l5.6-5.6M9 2.6h4.4V7']],shrink:[['s','M6.2 2.2h-4v11.6h11.6v-4'],['s2','M13.6 2.4L8.4 7.6M8 3.8V8h4.2']],look:[['s','M9 13.8H3V1.8h6.2L13 5.4v1.4M9 2v3.6h3.8'],['s','M9.8 12.6a2.4 2.4 0 1 1 0-4.8 2.4 2.4 0 0 1 0 4.8zM11.6 12l2.4 2.6']],net:[['s','M8 14A6 6 0 1 1 8 2a6 6 0 0 1 0 12zM2 8h12M8 2c-4 4-4 8 0 12M8 2c4 4 4 8 0 12']]};
 const own=name=>{const s=make('svg',{viewBox:'0 0 16 16',class:'ic','aria-hidden':'true',focusable:'false'});for(const [mode,d]of OWN[name])s.append(make('path',{d,class:'p-'+mode}));return s;};
 function togglePane(id){st.panes[id]=!st.panes[id];layoutPanes();render();save();}
 function layoutPanes(){const a=$('app');a.classList.toggle('no-nav',!st.panes.nav);a.classList.toggle('no-palette',!st.panes.palette);a.classList.toggle('no-left',!st.panes.nav&&!st.panes.palette);a.classList.toggle('no-right',!st.panes.practice);
  if(!st.panes.nav||!st.panes.palette)st.max='';for(const b of document.querySelectorAll('[data-max]')){const id=b.dataset.max,full=st.max===id,label=(full?'Restore ':'Maximize ')+(id==='nav'?'Nav':'Palette');a.classList.toggle('max-'+id,full);b.replaceChildren(own(full?'shrink':'grow'));b.title=label;b.setAttribute('aria-label',label);}}
 function phone(pane){$('app').dataset.pane=pane;$('app').classList.toggle('on-sheet',pane==='sheet');for(const b of document.querySelectorAll('[data-pane-go]'))b.setAttribute('aria-current',String(b.dataset.paneGo===pane));if(pane==='sheet'){layout();if(!phone.fitted){phone.fitted=true;fit();}}}

 // ---- Moving around ----
 const small=()=>matchMedia('(max-width:820px)').matches;
 // Ctrl+click (Cmd on a Mac) or a middle click opens what it points at in a new tab.
 let ctrl=false,pageId=1;for(const t of ['pointerdown','click','dblclick','auxclick','keydown'])on(document,t,e=>{ctrl=t==='auxclick'?e.button===1:(t!=='keydown'||e.key==='Enter')&&(e.ctrlKey||e.metaKey);},true);
 const place=()=>({sheet:st.sheet,view:st.view,focus:st.focus});
 const keepScroll=()=>{if(st.view==='sheet')st.scroll[st.sheet]=[$('scroll').scrollLeft,$('scroll').scrollTop];};
 function keepPage(){for(const k of PAGE)st.pages[st.page][k]=st[k];}
 function newPage(){keepScroll();keepPage();st.pages.splice(++st.page,0,{id:++pageId});Object.assign(st,{scroll:{...st.scroll},trail:[],at:-1,sel:new Set(),wires:[]});}
 function loadPage(k){st.page=k;for(const f of PAGE)st[f]=st.pages[k][f];st.wires=[];for(const id of [...st.sel])if(blockOf(st.p,id)?.sheet!==st.sheet)st.sel.delete(id);IrmViews.drop();render();save();}
 function toPage(k){if(k===st.page||!leaveDraft(()=>toPage(k)))return;keepScroll();keepPage();loadPage(k);}
 function closePage(k){
  if(st.pages.length<2)return;if(k===st.page&&!leaveDraft(()=>closePage(k)))return;
  if(k===st.page){st.pages.splice(k,1);loadPage(Math.min(k,st.pages.length-1));}else{st.pages.splice(k,1);if(k<st.page)st.page--;render();save();}
 }
 // Bookmarks and the recent places: both open a page again.
 const alike=(a,b)=>a.view===b.view&&(a.view==='sheet'?a.sheet===b.sheet:a.focus===b.focus),goTo=q=>{if(q.view==='sheet')show_(q.sheet);else visit(q.view,q.focus);},target=q=>node(q.view==='sheet'?q.sheet:q.view==='points'?q.focus||'points':q.view==='terminals'?'device':q.focus==='notify'?'alarms':q.focus);
 const readMarks=raw=>(Array.isArray(raw)?raw:[]).slice(0,40).filter(q=>q&&Object.hasOwn(VIEW,q.view)&&[q.sheet,q.focus,q.name].every(s=>typeof s==='string')).map(q=>({view:q.view,sheet:q.sheet.slice(0,40),focus:q.focus.slice(0,40),name:q.name.slice(0,60)}));
 const placeItem=(q,label)=>({label,off:!stands(q)||!target(q),tip:'',run:()=>goTo(q)});
 const recentItems=()=>st.recent.filter(q=>stands(q)&&target(q)).map(q=>({...placeItem(q,chain(target(q).id).slice(6).map(n=>n.label).join(' / ')||target(q).label),checked:alike(q,place())}));
 async function addMark(){const name=await ask('Add To Bookmarks','Name',target(place())?.label||'');if(!name)return;st.marks=[...st.marks.filter(q=>q.name!==name),{...place(),name}].slice(-40);save();toast('“'+name+'” is in the Bookmarks menu.');}
 async function manageMarks(){
  let list=st.marks.map(q=>({...q}));const box=h('div',{class:'marks'}),draw=()=>box.replaceChildren(...list.map(q=>{const name=h('input',{type:'text',maxlength:60,'aria-label':'Name of the bookmark'});name.value=q.name;on(name,'input',()=>{q.name=name.value;});return h('div',{},name,h('button',{type:'button',onclick:()=>{list=list.filter(o=>o!==q);draw();box.querySelector('input')?.focus();}},'Remove'));}),...(list.length?[]:[h('p',{class:'dim'},'No bookmarks left.')]));draw();
  if(await dialog({title:'Manage Bookmarks',body:[box],focus:box.querySelector('input')})){st.marks=list.filter(q=>q.name.trim()).map(q=>({...q,name:q.name.trim()}));save();}
 }
 function closeOthers(k){if(!leaveDraft(()=>closeOthers(k)))return;keepScroll();keepPage();st.pages=[st.pages[k]];loadPage(0);}
 function pageItems(k){return [{label:'New Tab',run:()=>{if(leaveDraft(()=>{newPage();remember();render();save();})){newPage();remember();render();save();}}},{label:'Close Tab',off:st.pages.length<2,run:()=>closePage(k)},{label:'Close Other Tabs',off:st.pages.length<2,run:()=>closeOthers(k)}];}
 function remember(){const now=place(),last=st.trail[st.at];st.recent=[now,...st.recent.filter(q=>!alike(q,now))].slice(0,12);if(last&&last.sheet===now.sheet&&last.view===now.view&&last.focus===now.focus)return;st.trail=st.trail.slice(0,st.at+1).slice(-40);st.trail.push(now);st.at=st.trail.length-1;}
 function go(step){const to=st.trail[st.at+step];if(!to||!leaveDraft(()=>go(step)))return;keepScroll();st.at+=step;if(!stands(to)||!title(to.sheet)){go(step);return;}Object.assign(st,to);st.sel=new Set();st.wires=[];render();save();}
 // Open a sheet or folder, and optionally point at one block on it.
 function show_(sheet,block,tab=ctrl){
  if(!leaveDraft(()=>show_(sheet,block,tab)))return;
  ctrl=false;keepScroll();if(tab)newPage();st.sheet=sheet;st.view='sheet';st.focus='';st.sel=new Set(block?[block]:[]);st.wires=[];grow(sheet);
  remember();render();if(block)reveal(block);if(small())phone('sheet');save();
 }
 // Open a property sheet, the Point Manager or another view that isn't a wire sheet.
 function visit(view,focus='',tab=ctrl){
  if(!leaveDraft(()=>visit(view,focus,tab)))return;ctrl=false;keepScroll();if(tab)newPage();st.view=view;st.focus=focus;grow(here());remember();render();if(small())phone('sheet');save();
 }
 function openBlock(b){if(def(b).folder)show_(b.id);else if(def(b).textBlock)editText(b);else visit('prop',b.id);}
 function leaveDraft(then){
  if(!IrmViews.dirty())return true;
  dialog({title:'Save changes?',body:[h('p',{},'You changed '+(node(st.focus)?.label||'this page')+' but didn’t save it.')],buttons:[['Save','save'],['Don’t Save','drop'],['Cancel',false]]}).then(a=>{if(!a||(a==='save'&&!IrmViews.save()))return;IrmViews.drop();then();});return false;
 }
 function reveal(id){
  const g=geo.get(id);if(!g)return;const s=$('scroll'),z=st.zoom;
  if(g.x*z<s.scrollLeft+20||(g.x+g.w)*z>s.scrollLeft+s.clientWidth-20)s.scrollLeft=Math.max(0,(g.x+g.w/2)*z-s.clientWidth/2);
  if(g.y*z<s.scrollTop+20||(g.y+g.h)*z>s.scrollTop+s.clientHeight-20)s.scrollTop=Math.max(0,(g.y+g.h/2)*z-s.clientHeight/2);
 }

 // ---- Every object of the station: what it is, where it sits and what is under it ----
 const SITE={},SITE_ART={station:'station',stconfig:'config',drivers:'drivers'},artOf=d=>d.own?OwnIcons.art(d.own):icon(d.icon);
 const FIXED={station:['Practice station',SITE,'','plain'],stconfig:['Config',SITE,'station','plain'],drivers:['Drivers',SITE,'stconfig','plain'],network:['BacnetNetwork','network','drivers','network'],device:['','device','network','device'],[ROOT]:['IRM Program','program','device','program'],manager:['Control Manager','manager',ROOT,'manager']};
 function node(id){
  if(!id)return null;const f=Object.hasOwn(FIXED,id)&&FIXED[id];if(f)return {id,kind:f[3],label:f[0]||device(),art:slot=>f[1]===SITE?OwnIcons.art(SITE_ART[id],slot):icon(f[1]),up:f[2]};
  const d=IrmMenus.noteOf(id);if(d)return {id,kind:id==='points'?'points':'note',label:d.label,art:slot=>d.own?OwnIcons.art(d.own,slot):icon(d.icon),up:d.up||'device',tip:d.type};
  const s=LIB.sheets.find(o=>o.id===id);if(s)return {id,kind:'sheet',label:s.label,art:()=>icon('folder'),up:ROOT,tip:s.note};
  if(/^notify[1-4]?$/.test(id))return {id,kind:'notify',label:'NotificationClass'+id.slice(6),art:()=>icon('bell'),up:'alarms'};
  const b=blockOf(st.p,id);if(b)return {id,b,kind:def(b).folder?'folder':def(b).textBlock?'text':'block',label:b.name||'Text',art:()=>def(b).textBlock?icon('text'):blockIcon(b),up:b.sheet,tip:def(b).label};
  const p=IrmStation.pointOf(st.p,id);return p?{id,p,kind:p.kind==='folder'?'pfolder':'point',label:p.name,art:()=>p.kind==='folder'?icon('pfolder'):badge(p.t.toUpperCase()),up:p.folder||'points',tip:IrmStation.kindLabel(p)}:null;
 }
 const natural=(a,b)=>a.name.localeCompare(b.name,'en',{numeric:true});
 function kids(n){
  const {id,kind}=n,inIt=up=>IrmMenus.STATION.filter(d=>d.up===up).map(d=>d.id),after={station:['stconfig',...inIt('station')],stconfig:['drivers',...inIt('stconfig')],drivers:[...inIt('drivers'),'network'],network:[...inIt('network'),'device'],[ROOT]:['manager',...LIB.sheets.map(s=>s.id)]}[id];if(after)return after;
  if(id==='device')return [...IrmMenus.deviceOf(st.p.model).map(d=>d.id),ROOT];if(kind==='points'||kind==='pfolder')return IrmStation.inFolder(st.p,kind==='points'?'':id).map(p=>p.id);
  if(kind!=='sheet'&&kind!=='folder')return [];const list=sheetBlocks(id).filter(b=>!def(b).textBlock);return list.sort(id==='io'?natural:(a,b)=>(a.exec||0)-(b.exec||0)||a.y-b.y).map(b=>b.id);
 }
 // The object the open page shows.
 const here=()=>st.view==='sheet'?st.sheet:st.view==='points'?st.focus||'points':st.view==='terminals'?'device':st.focus==='notify'?'alarms':st.focus;
 const chain=id=>{const list=[];for(let n=node(id);n;n=node(n.up))list.unshift(n);return list;};
 const grow=id=>{for(const n of chain(id).slice(0,-1))st.nav.add(n.id);};
 const flip=id=>{if(st.nav.has(id))st.nav.delete(id);else st.nav.add(id);renderNav();};
 // The default view of an object. With Ctrl held, a block opens its own property sheet instead of the sheet it sits on.
 function openNode(n){
  const {id,kind,b}=n;
  if(kind==='plain'||kind==='network')flip(id);else if(kind==='program'||kind==='sheet'||kind==='folder')show_(id);else if(b)ctrl&&kind==='block'?visit('prop',id):show_(b.sheet,id);
  else if(kind==='points'||kind==='pfolder')visit('points',kind==='points'?'':id);else if(kind==='note')visit('note',id);else if(kind==='notify')visit('note','notify');else visit('prop',id);
 }

 // ---- The right-click menu: the same one for the tree and the wire sheet. It never changes the open page by itself. ----
 const PROP=new Set(['device','manager','program','sheet','folder','block','points','pfolder','point']);
 function abilities(n,{many=false,at=null,tree=false}={}){
  const {id,kind,b,p}=n,can={},give=(names,run,off='',more={})=>{for(const k of [names].flat())can[k]={run,off:!!off,tip:off,...more};},one=many?'Select one block for this.':'';
  if(['program','sheet','folder'].includes(kind))give('Irm Wiresheet',()=>show_(id),one);
  if(PROP.has(kind))give(['AX Property Sheet','Property Sheet'],()=>visit('prop',id),one);else if(kind==='note'||kind==='notify')give(['AX Property Sheet','Property Sheet'],()=>openNode(n));
  if(kind==='points'||kind==='pfolder')give('Hon Bacnet Point Manager',()=>visit('points',kind==='points'?'':id));if(kind==='device')give('Terminal Assignment View',()=>visit('terminals'));
  give('Guide Help',()=>openHelp(b?b.type:{points:'#points',pfolder:'#points',point:'#points',manager:'#controller',device:'#controller'}[kind]||(id==='io'?'#controller':'')));
  if(['network','device','program'].includes(kind))give('Ping',ping);if(kind==='device')give('Migrate Onboard Io',migrate);
  if(kind==='program'){
   give('Reset Overrides',resetOverrides);give('Teach To Controller',()=>teach());give('Teach Full Application To Controller',()=>teach(true));give('Learn From Controller',learn);
   give('Check Hw Compatibility',checkHw);give('Check Application Compatibility',checkApp);give('Clear Controller',clearController);give('Clear Project',clearProject);give('Take Snapshot',takeSnapshot);give('Restore Snapshot',restoreSnapshot,st.snap?'':'Take a snapshot first.');give('Restart Controller',restart);give('Update All Bacnet Object Values From Controller To Application',valuesToProgram);
  }
  const into=kind==='sheet'||kind==='folder'?id:b?b.sheet:'',folder=kind==='pfolder'?id:p?p.folder:'',inPoints=kind==='points'||!!p,FIX='Part of the controller. It can’t be changed.';
  if(kind==='sheet'||kind==='folder')for(const [name,type]of [['Folder','IrmFolder'],['TextBlock','IrmWsTextBlock']])give(name,()=>add(type,...(at||freeSpot(type,id)),id),shut(id)||SimEngine.placement(LIB,st.p,type,id)||'');
  if(kind==='points'||kind==='pfolder')give('Folder',()=>IrmViews.newFolder(folder));
  if(b){const ids=many?[...st.sel]:[id],gone=()=>!tree&&st.view==='sheet'&&st.sel.has(id)?removeSelected():remove(ids);give('Cut',()=>{copy(ids);gone();});give('Copy',()=>copy(ids));give('Duplicate',()=>duplicate(ids));give('Delete',gone);}
  else if(p){const ids=IrmViews.chosen(id);give('Cut',()=>{copyPoints(ids);removePoints(ids);});give('Copy',()=>copyPoints(ids));give('Duplicate',()=>pastePoints(p.folder,pointsClip(ids)));give('Delete',()=>removePoints(ids));}
  else give(['Cut','Delete'],null,FIX);
  if(into){const off=shut(into)||(st.clip?.blocks?'':'Copy a block first.');give('Paste',()=>paste(at,into),off);give('Paste Special',()=>pasteSpecial(at,into),off);}
  if(inPoints)give('Paste',()=>pastePoints(folder,st.clip),st.clip?.points?'':'Copy a point first.');
  if(b)give('Save As Template',()=>saveTemplate(many?[...st.sel]:[id]));
  give('Find',toSearch);
  if(b&&kind!=='text'){const mark=st.mark&&st.mark!==id?blockOf(st.p,st.mark):null,off=one||(mark?'':'Choose Link Mark on another block first.'),name=mark?' “'+mark.name+'”':'';
   give('Link Mark',()=>{st.mark=id;toast('“'+b.name+'” is marked. Right-click another block, here or in the Nav tree, and choose Link From or Link To.');},one);give('Link From',()=>linkDialog(mark,b),off,{label:'Link From'+name});give('Link To',()=>linkDialog(b,mark),off,{label:'Link To'+name});}
  if(b&&kind!=='text')give('Rename',()=>rename(b),one);else if(p)give('Rename',()=>renamePoint(p));else if(kind==='device')give('Rename',renameDevice);else if(kind==='program')give('Rename',renameProgram);else give('Rename',null,FIX);
  if(kind==='sheet'||kind==='folder')give('Reorder',()=>reorderDialog(id),one||(ordered(id).length?'':'Nothing to put in order here.'));else if(kind==='points'||kind==='pfolder')give('Reorder',()=>reorderDialog(id),kids(n).length?'':'Nothing to put in order here.');else if(b?.exec)give('Reorder',()=>reorderDialog(b.sheet,id),one);
  if(kind==='folder')give('Composite',()=>compositeDialog(b),one);if(kind==='program'||kind==='device')give('Export',saveCopy);
  give('Refresh Tree Node',()=>render());give('Go Into',()=>{st.root=id==='station'?'':id;if(st.root&&!st.roots.includes(id))st.roots.push(id);st.nav.add(id);renderNav();$('nav-tree').scrollTop=0;});
  return can;
 }
 const entries=(names,can)=>names.map(name=>{if(name==='-')return name;const a=can[name];return {label:a?.label||name,key:IrmMenus.KEYS[name],off:!a||a.off,tip:a?a.tip:'Not simulated',run:a?.run,checked:a?.checked};}),newItems=can=>entries(IrmMenus.NEW,can).map(i=>i==='-'?i:{...i,letter:true});
 function nodeMenu(id,x,y,back,{tree=false,at=null}={}){
  const n=node(id);if(!n)return;const {kind,b,p}=n,many=!tree&&!!b&&st.sel.size>1&&st.sel.has(id),can=abilities(n,{many,at,tree}),list=(names)=>entries(names,can),actions=p&&kind==='point'?IrmViews.actions(p):b&&!many&&kind!=='text'?actionItems(b):IrmMenus.ACTIONS[kind]&&!b?list(IrmMenus.ACTIONS[kind]):[];
  const items=[{label:'Views',sub:list(IrmMenus.VIEWS[kind]||IrmMenus.VIEWS.plain)},{label:'Actions',sub:actions,tip:actions.length?'':'No actions here.'}];
  if(tree||!b||kind==='folder')items.push('-',{label:'New',sub:newItems(can)});
  for(const g of tree?IrmMenus.REST:IrmMenus.REST.slice(0,-1)){items.push('-',...list(g));if(b&&!tree&&g[0]==='Make Template')items.push('-',...list(['Save As Template']));}
  if(b&&kind!=='folder'&&kind!=='text'&&!many)items.push('-',{label:'Pin Slots…',run:()=>slotsDialog(b)});
  if(kind==='text')items.push('-',{label:'Edit Text…',run:()=>editText(b)});
  if(tree)for(const i of items)if(i!=='-'){delete i.key;if(Array.isArray(i.sub))for(const s of i.sub)if(s!=='-')delete s.key;}
  menu(x,y,items,back);
 }

 // The right-click menu of an empty place on the wire sheet, in the order of the tool. It works on the sheet and on what is selected there.
 function sheetMenu(x,y,at){
  const id=st.sheet,no=shut(id),can=abilities(node(id),{at}),list=no?[]:selected(),one=list.length===1&&!def(list[0]).textBlock?list[0]:null,none=list.length?'':'Select a block first.',box=blockOf(st.p,id);
  const row=(label,run,off='',key=IrmMenus.KEYS[label])=>({label,key,run,off:!run||!!off,tip:off||(run?'':'Not simulated')}),from=name=>row(name,can[name]?.run,can[name]?.off?can[name].tip:'');
  menu(x,y,[{label:'New',sub:newItems(can)},'-',row('Cut',cut,none),row('Copy',()=>copy(),none),from('Paste'),from('Paste Special'),row('Duplicate',()=>duplicate(),none),'-',
   row('Delete',removeSelected,list.length||st.wires.length?'':'Select a block or a link first.'),row('Delete',null,'','Ctrl+Delete'),row('Edit'),row('Tags'),row('Rename',()=>rename(one),one?'':'Select one block first.'),'-',
   row('Arrange',arrange,no),row('Select All',selectAll,no,'Ctrl+A'),'-',row('Reorder',()=>reorderDialog(id),no),row('Composite',box?()=>compositeDialog(box):null,box?'':'In the simulator, Composite works on a folder.')],$('canvas'));
 }

 // ---- Nav tree and palette ----
 function treeRow({level,open:isOpen,label,art,selected,dim,run,twist,data,menuFor,title:tip}){
  const row=h('div',{class:'row'+(selected?' on':'')+(dim?' dim':''),role:'treeitem',tabindex:'-1','aria-level':level+1,'aria-selected':String(!!selected),'aria-expanded':isOpen===undefined?null:String(isOpen),title:tip||null,...data},
   h('span',{class:'twist'+(isOpen===undefined?' none':isOpen?' open':'')}),art,h('span',{class:'name'},label));
  row.style.setProperty('--level',level);
  on(row,'click',e=>{if(twist&&e.target.closest('.twist'))twist();else run(e);});if(twist)on(row,'dblclick',e=>{if(!e.target.closest('.twist'))twist();});
  on(row,'mousedown',e=>{if(e.button===1)e.preventDefault();});on(row,'auxclick',e=>{if(e.button===1)run(e);});
  row.twist=twist;row.isOpen=isOpen;if(menuFor)on(row,'contextmenu',e=>{e.preventDefault();row.focus({preventScroll:true});menuFor(e.clientX,e.clientY,row);});
  return row;
 }
 function treeKeys(tree){
  on(tree,'keydown',e=>{
   const list=[...tree.querySelectorAll('[role=treeitem]')],k=list.indexOf(document.activeElement);if(k<0)return;const row=list[k];
   const to={ArrowDown:k+1,ArrowUp:k-1,Home:0,End:list.length-1}[e.key];
   if(to!==undefined){e.preventDefault();list[Math.max(0,Math.min(list.length-1,to))].focus();return;}
   if((e.key==='ArrowRight'&&row.isOpen===false)||(e.key==='ArrowLeft'&&row.isOpen)){e.preventDefault();const label=row.dataset.key;row.twist();[...tree.querySelectorAll('[role=treeitem]')].find(r=>r.dataset.key===label)?.focus();}
   else if(e.key==='ArrowLeft'){e.preventDefault();for(let n=k-1;n>=0;n--)if(list[n].getAttribute('aria-level')<row.getAttribute('aria-level')){list[n].focus();break;}}
   else if(e.key==='Enter'||e.key===' '){e.preventDefault();if(row.dataset.type)dropFromKeyboard(row.dataset.type);else if(node(row.dataset.key))openNode(node(row.dataset.key));else row.click();}
   else if(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey)){e.preventDefault();const r=row.getBoundingClientRect();row.dispatchEvent(new MouseEvent('contextmenu',{clientX:r.left+40,clientY:r.bottom,bubbles:true}));}
   // Del and Ctrl+R act on the row, not on what is selected on the wire sheet.
   else if(tree.id==='nav-tree'&&(e.key==='Delete'||e.key==='F2'||((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='r'))){const n=node(row.dataset.key),a=n&&abilities(n)[e.key==='Delete'?'Delete':'Rename'];if(!a?.run&&e.key!=='Delete'&&e.key!=='F2')return;e.preventDefault();e.stopPropagation();if(a&&!a.off)a.run();}
  });
  on(tree,'focusin',e=>{if(e.target.getAttribute('role')==='treeitem')for(const r of tree.querySelectorAll('[tabindex="0"]'))if(r!==e.target)r.tabIndex=-1;e.target.tabIndex=0;});
 }
 function fillTree(tree,list){const old=tree.scrollTop,held=tree.contains(document.activeElement)?document.activeElement.dataset.key:'',at=held?[...tree.children].indexOf(document.activeElement):-1;tree.replaceChildren(...list);tree.scrollTop=old;const first=list.find(r=>r.classList.contains('on'))||list[0];if(first)first.tabIndex=0;if(held)(list.find(r=>r.dataset.key===held)||list[Math.min(at,list.length-1)])?.focus({preventScroll:true});}
 function renderNav(){
  const list=[],now=here(),branch=(id,level)=>{
   const n=node(id);if(!n)return;const under=kids(n),isOpen=st.nav.has(id);
   list.push(treeRow({level,label:n.label,art:n.art(id),title:n.tip,run:()=>openNode(n),selected:now===id,open:under.length?isOpen:undefined,twist:under.length?()=>flip(id):null,data:{'data-key':id},menuFor:(x,y,row)=>nodeMenu(id,x,y,row,{tree:true})}));
   if(under.length&&isOpen)for(const k of under)branch(k,level+1);
  };
  branch(st.root||'station',0);fillTree($('nav-tree'),list);navBar();
  // The tree opens at the object of the open page. After that it stays where the visitor scrolled it.
  if(!renderNav.shown){renderNav.shown=true;const t=$('nav-tree'),r=t.querySelector('.on');if(r)t.scrollTop=Math.max(0,r.offsetTop-t.offsetTop-t.clientHeight*0.62);}
 }
 // The list above the tree holds the whole network and every place you went into. The boxed X takes the current one off the list.
 function navBar(){
  const box=$('nav-pick'),list=['',...st.roots].map(id=>[id,id?node(id).label:'My Network']),key=JSON.stringify(list);
  if(navBar.key!==key){navBar.key=key;box.replaceChildren(...list.map(([id,label])=>h('option',{value:id},label)));}box.value=st.root;$('nav-clear').disabled=!st.root;
 }
 // Sync Tree: open the tree down to the page on the right.
 function syncTree(){
  const id=here(),way=chain(id).map(n=>n.id);if(st.root&&!way.includes(st.root))st.root='';grow(id);renderNav();const row=[...$('nav-tree').children].find(r=>r.dataset.key===id);row?.scrollIntoView({block:'nearest'});row?.focus({preventScroll:true});
 }
 const ONBOARD='Onboard IO Package';
 function renderPalette(){
  const box=$('palette-pick'),key=st.jars.join();if(box.dataset.key!==key){box.dataset.key=key;box.replaceChildren(...st.jars.map(j=>h('option',{value:j},jars()[j][0])));}box.value=st.jar;box.disabled=$('jar-close').disabled=!st.jar;
  if(st.jar!=='blocks'){fillTree($('palette-tree'),st.jar==='presets'?IrmPrograms.presets.map(programRow):(st.files.find(f=>'file:'+f.name===st.jar)?.list||[]).map(templateRow));markPicked();return;}
  const list=LIB.palette.filter(([,types])=>!types).map(([type])=>paletteRow(type,0)),turn=key=>()=>{if(st.pal.has(key))st.pal.delete(key);else st.pal.add(key);renderPalette();};
  const group=(key,label,level,art='category')=>{list.push(treeRow({level,label,art:icon(art),open:st.pal.has(key),twist:turn(key),run:turn(key),data:{'data-key':'cat-'+key}}));return st.pal.has(key);};
  for(const [cat,types]of LIB.palette){if(!types||!group(cat,cat,0))continue;for(const t of types)list.push(paletteRow(t,1));
   if(cat==='PhysicalPoints'&&group(ONBOARD,ONBOARD,1,'folder'))for(const g of new Set(IrmModels.presets.map(q=>q.group)))if(group(g,g,2,'folder'))for(const q of IrmModels.presets.filter(q=>q.group===g))list.push(presetRow(q,3));}
  fillTree($('palette-tree'),list);markPicked();
 }
 // The selected row of the palette, and its preview.
 let picked='';
 function markPicked(){for(const r of $('palette-tree').children){const on=!!picked&&r.dataset.key===picked;r.classList.toggle('on',on);r.setAttribute('aria-selected',String(on));}look();}
 function look(){
  const box=$('look');box.hidden=!st.panes.look;$('jar-look').setAttribute('aria-pressed',String(st.panes.look));if(box.hidden)return;
  const key=picked.replace(/^p-/,''),say=text=>box.replaceChildren(h('p',{class:'dim'},text));let p={blocks:[],links:[]},b=null;
  if(key.startsWith('temp:')&&template(key)&&st.jar.startsWith('file:')){p=template(key).clip;b=p.blocks.find(o=>o.id===p.top[0]);if(def(b).textBlock)b=null;}
  else if(key.startsWith('program:')&&st.jar==='presets'){p=IrmPrograms.empty(st.p?.model);b=IrmPrograms.drop(p,key.slice(8),'periodic',0,0);}
  else if(st.jar==='blocks'&&picked.startsWith('p-')&&LIB.blocks[key]&&!LIB.blocks[key].textBlock)b={id:'b0',type:key,name:LIB.blocks[key].name,params:{},expose:[]};
  if(!b){say(picked.startsWith('p-')&&st.jar?'Nothing to show for this item.':'Click a block in the palette to see it here.');return;}
  const d=def(b),pars=params(b);
  box.replaceChildren(h('div',{class:'blk',role:'img','aria-label':'The block '+d.label},h('div',{class:'bh'},h('b',{},b.name),h('span',{},d.label),blockIcon(b,'bd')),rows(LIB,p,b).map(r=>h('div',{class:'br'},h('span',{class:'l'},r.exec?'Execution':r.label),h('span',{class:'v'},r.exec?'':r.slot.k==='par'?showParam(r.slot,get(r.block,r.slot.id),params(r.block)):show(r.slot,null,pars)))),h('div',{class:'bf'})));
 }
 const addButton=(label,run)=>h('button',{type:'button',class:'add',tabindex:'-1','aria-label':label,onclick:e=>{e.stopPropagation();run();}},'+');
 function paletteRow(type,level){
  const d=LIB.blocks[type],later=IrmHelp.later[type],label=LIB.paletteLabels[type]||type,row=treeRow({level,label,art:!d?later[4]?icon(later[4]):badge(later[3]||'text','off'):d.folder?icon(folderArt(d)):d.textBlock?icon('text'):badge(d.icon),title:d?d.help:later[0]+': not simulated yet. Open its Help page.',data:{'data-key':'p-'+type,...(d?{'data-type':type}:{})},run:()=>{if(!d)openHelp(type);},menuFor:(x,y,r)=>menu(x,y,[d?{label:'Add To Wire Sheet',run:()=>dropFromKeyboard(type)}:null,{label:'Help',icon:'help',run:()=>openHelp(type)}],r)});
  if(d){on(row,'dblclick',()=>dropFromKeyboard(type));on(row,'pointerdown',e=>dragFromPalette(e,type,row));row.append(addButton('Add '+label+' to the wire sheet',()=>dropFromKeyboard(type)));}
  return row;
 }
 function presetRow(q,level){
  const type='preset:'+q.id,row=treeRow({level,label:q.label,art:icon('onboard'),title:'The '+IrmModels.of(q.model).about+' of this controller. Drag it onto On board IO.',data:{'data-key':'p-'+type,'data-type':type},run:()=>{},menuFor:(x,y,r)=>menu(x,y,[{label:'Add To On board IO',run:()=>addPreset(q.id)},{label:'Help',icon:'help',run:()=>openHelp('#controller')}],r)});
  on(row,'dblclick',()=>addPreset(q.id));on(row,'pointerdown',e=>dragFromPalette(e,type,row));row.append(addButton('Add '+q.label+' to On board IO',()=>addPreset(q.id)));return row;
 }
 // A preset program is an IrmFolder with everything in it. It goes under Periodic program, or anywhere another folder can.
 function programRow(q){
  const type='program:'+q.id,row=treeRow({level:0,label:q.label,art:icon('folder'),title:q.about,data:{'data-key':'p-'+type,'data-type':type},run:()=>{},menuFor:(x,y,r)=>menu(x,y,[{label:'Add To Wire Sheet',run:()=>dropFromKeyboard(type)},{label:'Help',icon:'help',run:()=>openHelp('#presets')}],r)});
  on(row,'dblclick',()=>dropFromKeyboard(type));on(row,'pointerdown',e=>dragFromPalette(e,type,row));row.append(addButton('Add '+q.label,()=>dropFromKeyboard(type)));return row;
 }
 // The palettes that can be opened, as the Open Palette window lists them.
 const jars=()=>({blocks:['honIrmControl','The function blocks of the IRM tool'],presets:['Preset Programs','Finished programs, each one an IrmFolder'],...Object.fromEntries(st.files.map(f=>['file:'+f.name,[f.name+'.palette',plural(f.list.length,'template')+' of yours, saved in this browser']]))});
 async function openJar(){
  let to=Object.keys(jars()).find(j=>!st.jars.includes(j))||st.jar;
  const ok=await dialog({title:'Open Palette',body:[h('div',{class:'jars',role:'radiogroup','aria-label':'Palettes'},Object.entries(jars()).map(([id,[label,about]])=>h('label',{},h('input',{type:'radio',name:'jar',value:id,checked:id===to,onchange:()=>{to=id;}}),h('b',{},label),h('span',{class:'dim'},about))))]});if(ok){showJar(to);save();}
 }
 function closeJar(){st.jars=st.jars.filter(j=>j!==st.jar);st.jar=st.jars[0]||'';$('palette-tree').scrollTop=0;renderPalette();save();}
 function showJar(jar){if(!st.jars.includes(jar))st.jars=Object.keys(jars()).filter(j=>j===jar||st.jars.includes(j));st.jar=jar;$('palette-tree').scrollTop=0;renderPalette();}
 function openPrograms(id){showJar('presets');if(!st.panes.palette||st.max==='nav'){st.panes.palette=true;st.max='';layoutPanes();}if(small())phone('palette');const row=[...$('palette-tree').children].find(r=>r.dataset.type==='program:'+id);row?.scrollIntoView({block:'nearest'});row?.focus({preventScroll:true});save();}
 // Open the palette at one of its folders or blocks.
 function openPalette(key,type){
  if(!st.jars.includes('blocks'))st.jars.unshift('blocks');st.jar='blocks';if(type)picked='p-'+type;
  const at=type?LIB.palette.find(([,types])=>types?.includes(type))?.[0]:'';for(const k of [at,...(key===ONBOARD?['PhysicalPoints',ONBOARD,IrmModels.presetFor(st.p.model)?.group]:[key])])if(k)st.pal.add(k);
  if(!st.panes.palette||st.max==='nav'){st.panes.palette=true;st.max='';layoutPanes();}renderPalette();if(small()&&!type)phone('palette');const row=[...$('palette-tree').children].find(r=>r.dataset.key===(type?'p-'+type:'cat-'+key));row?.scrollIntoView({block:type?'nearest':'start'});if(!type)row?.focus({preventScroll:true});
 }
 const folderArt=d=>d.sub?'category':'folder',blockIcon=(b,cls)=>def(b).folder?icon(folderArt(def(b)),cls):badge(def(b).icon,cls);
 const sheetBlocks=sheet=>st.p.blocks.filter(b=>b.sheet===sheet);
 const ordered=sheet=>sheetBlocks(sheet).filter(b=>b.exec).sort((a,b)=>a.exec-b.exec);

 // ---- Adding blocks ----
 function dragFromPalette(e,type,row){
  if(e.button||e.pointerType==='touch'||e.target.closest('.add'))return;const x0=e.clientX,y0=e.clientY,preset=type.startsWith('preset:')&&type.slice(7);let ghost=null;
  const onSheet=x=>{const r=$('scroll').getBoundingClientRect();return st.view==='sheet'&&x.clientX>r.left&&x.clientX<r.right&&x.clientY>r.top&&x.clientY<r.bottom;};
  // A preset can be dropped on the On board IO sheet, on IRM Program, or on those rows of the tree. Everything else goes on the open sheet or a folder of the tree.
  const under=x=>document.elementFromPoint(x.clientX,x.clientY)?.closest?.('#nav-tree .row')?.dataset.key,target=x=>{if(onSheet(x))return st.sheet;const id=under(x);return id&&(id===ROOT||['sheet','folder'].includes(node(id)?.kind))?id:'';};
  const over=x=>preset?(onSheet(x)&&(st.sheet==='io'||st.sheet===ROOT))||['io',ROOT].includes(under(x)):!!target(x)&&!refused(type,target(x));
  const move=x=>{if(!ghost&&Math.hypot(x.clientX-x0,x.clientY-y0)>5){ghost=h('div',{class:'ghost'},h('b',{},row.querySelector('.name').textContent));document.body.append(ghost);document.body.classList.add('dragging');}if(ghost){ghost.style.left=x.clientX+8+'px';ghost.style.top=x.clientY+8+'px';ghost.classList.toggle('ok',over(x));}};
  const end=x=>{off();if(!ghost)return;ghost.remove();document.body.classList.remove('dragging');if(x.type!=='pointerup')return;if(preset){if(over(x))addPreset(preset);else if(!$('palette-tree').contains(document.elementFromPoint(x.clientX,x.clientY)))toast('Drop the preset on On board IO, in the Nav tree under IRM Program.',true);return;}const to=target(x);if(!to){if(!$('palette-tree').contains(document.elementFromPoint(x.clientX,x.clientY)))toast('Drop it on a wire sheet, or on a folder in the Nav tree.',true);return;}const at=onSheet(x)?point(x).map(v=>Math.floor(v/G)*G):freeSpot(type,to);if(type.startsWith('temp:'))addTemplate(type,...at,to);else if(type.startsWith('program:'))addProgram(type.slice(8),...at,to);else add(type,...at,to);};
  const off=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);};
  on(window,'pointermove',move);on(window,'pointerup',end);on(window,'pointercancel',end);row.focus({preventScroll:true});e.preventDefault();
 }
 // Why this block or preset program can't go on a sheet, or nothing.
 const refused=(type,sheet)=>shut(sheet)||(type.startsWith('temp:')?template(type).clip.blocks.filter(b=>template(type).clip.top.includes(b.id)).map(b=>SimEngine.placement(LIB,st.p,b.type,sheet)).find(Boolean)||'':type.startsWith('program:')?SimEngine.placement(LIB,st.p,'And',sheet)||SimEngine.placement(LIB,st.p,'IrmFolder',sheet):SimEngine.placement(LIB,st.p,type,sheet));
 const tall=type=>type.startsWith('temp:')?20:type.startsWith('program:')?6+IrmPrograms.presets.find(q=>'program:'+q.id===type).slots:6+(LIB.blocks[type].slots?.filter(x=>x.on||x.row).length||2)+4;
 // The first free place in view, or below everything on a sheet that isn't open.
 function freeSpot(type,sheet){
  if(st.view!=='sheet'||st.sheet!==sheet){const list=sheetBlocks(sheet);return [2*G,list.length?Math.max(...list.map(b=>b.y+(5+SimEngine.rows(LIB,st.p,b).length)*G)):2*G];}
  const s=$('scroll'),z=st.zoom;let x=Math.ceil(s.scrollLeft/z/G+2)*G,y=Math.ceil(s.scrollTop/z/G+2)*G;const x0=x,right=Math.max(x0+W,(s.scrollLeft+s.clientWidth)/z-W-30);
  const free=()=>![...geo.values()].some(g=>x<g.x+g.w+30&&x+W+30>g.x&&y<g.y+g.h+15&&y+tall(type)*G>g.y);
  for(let k=0;k<9999&&!free();k++){x+=G;if(x>right){x=x0;y+=G;}}return [x,y];
 }
 function dropFromKeyboard(type){
  if(type.startsWith('preset:')){addPreset(type.slice(7));return;}
  if(/^(program|temp):/.test(type)){const to=st.view==='sheet'&&!refused(type,st.sheet)?st.sheet:'periodic',at=freeSpot(type,to);if(type.startsWith('temp:'))addTemplate(type,...at,to);else addProgram(type.slice(8),...at,to);return;}
  if(st.view!=='sheet')show_(st.sheet);if(st.view!=='sheet')return;add(type,...freeSpot(type,st.sheet));
 }
 async function add(type,x,y,sheet=st.sheet){
  if(shut(sheet)){toast(shut(sheet),true);return;}
  if(small()&&sheet===st.sheet)phone('sheet');
  const why=SimEngine.placement(LIB,st.p,type,sheet);if(why){toast(why,true);return;}
  if(st.p.blocks.length>=LIB.maxBlocks){toast('This practice controller holds '+LIB.maxBlocks+' blocks.',true);return;}
  const d=LIB.blocks[type],shown=st.view==='sheet'&&st.sheet===sheet,pick=b=>{if(shown)st.sel=new Set([b.id]);else grow(b.id);};
  if(d.textBlock){const text=await ask('Text block','Text','',{max:200,rowsN:3});if(!text)return;edit(p=>pick(SimEngine.addBlock(LIB,p,type,sheet,x,y,'',{text})));return;}
  const name=await ask('Name','Name for the '+d.label+(d.folder?'':' block'),SimEngine.uniqueName(st.p,d.name,sheet),d.folder?SHORT:{});if(!name)return;
  edit(p=>{pick(SimEngine.addBlock(LIB,p,type,sheet,x,y,name));st.wires=[];});if(shown)focusBlock([...st.sel][0]);
 }
 async function editText(b){const text=await ask('Text block','Text',get(b,'text'),{max:200,rowsN:3});if(text!==null)edit(p=>{blockOf(p,b.id).params.text=text;});}
 async function addProgram(id,x,y,sheet){
  const q=IrmPrograms.presets.find(o=>o.id===id),why=refused('program:'+id,sheet);if(why){toast(why,true);return;}
  const name=await ask('Name','Name for the '+q.label+' folder',SimEngine.uniqueName(st.p,q.name,sheet),SHORT);if(!name)return;const shown=st.view==='sheet'&&st.sheet===sheet;let made;
  if(!edit(p=>{made=IrmPrograms.drop(p,id,sheet,x,y,name);if(p.blocks.length>LIB.maxBlocks)throw Error('This practice controller holds '+LIB.maxBlocks+' blocks.');if(shown)st.sel=new Set([made.id]);else grow(made.id);st.wires=[];}))return;
  if(shown&&small())phone('sheet');if(shown)focusBlock(made.id);toast(name+' added to '+title(sheet)+'.');
 }
 // Put an Onboard IO preset on On board IO, the way it is done in the field: controller model first, then its preset.
 async function addPreset(id){
  const q=IrmModels.presets.find(o=>o.id===id),m=IrmModels.of(st.p.model),fits=q.fits(m.id);let mode='replace';
  if(!fits){const answer=await dialog({title:q.label,body:[h('p',{},'Device Model Name is '+m.id+', and this preset is for another controller.')],buttons:[['Open Control Manager','manager'],['Add Anyway',true],['Cancel',false]]});if(answer==='manager')visit('prop','manager',false);if(answer!==true)return;}
  if(sheetBlocks('io').length){mode=await dialog({title:q.label,body:[h('p',{},'On board IO already has '+plural(sheetBlocks('io').length,'terminal')+'.')],buttons:[['Add Missing','missing'],['Replace All','replace'],['Cancel',false]]});if(!mode)return;}
  let made=[];if(!edit(p=>{made=IrmModels.fill(LIB,p,fits?m.id:q.model,mode);}))return;
  if(st.view!=='sheet'||st.sheet!=='io')show_('io','',false);toast(made.length?plural(made.length,'object')+' added to On board IO.':'On board IO already has every terminal of this controller.');
 }

 // ---- Cut, copy, paste, delete ----
 const selected=()=>[...st.sel].map(id=>blockOf(st.p,id)).filter(Boolean);
 // Blocks with everything inside them and the links between them.
 function clipOf(list){const top=list.map(id=>blockOf(st.p,id)).filter(Boolean),ids=new Set(top.flatMap(b=>inside(st.p,b.id)));return clone({top:top.map(b=>b.id),blocks:st.p.blocks.filter(b=>ids.has(b.id)),links:st.p.links.filter(l=>ids.has(l.from[0])&&ids.has(l.to[0])),outer:st.p.links.filter(l=>!ids.has(l.from[0])&&ids.has(l.to[0]))});}
 function copy(list=[...st.sel]){const c=clipOf(list);if(!c.top.length)return;st.clip=c;tools_();toast(plural(c.top.length,'block')+' copied.');}
 function cut(){if(!st.sel.size)return;copy();removeSelected();}
 // Pasting on a sheet that isn't open leaves the open page alone.
 function paste(at,sheet=st.sheet,times=1,c=st.clip,keep=false){
  if(!c?.blocks||shut(sheet))return false;const shown=st.view==='sheet'&&st.sheet===sheet,all=[];if(shown&&!$('left').contains(document.activeElement))busy_=2;
  const ok=edit(p=>{for(let k=0;k<times;k++){
   const map=new Map(),fresh=[];if(p.blocks.length+c.blocks.length>LIB.maxBlocks)throw Error('This practice controller holds '+LIB.maxBlocks+' blocks.');
   const tops=c.blocks.filter(b=>c.top.includes(b.id)),x0=Math.min(...tops.map(b=>b.x)),y0=Math.min(...tops.map(b=>b.y));
   let dx=at?at[0]-x0+k*2*G:30,dy=at?at[1]-y0+k*2*G:30;if(!at&&shown){const s=$('scroll'),z=st.zoom,l=s.scrollLeft/z,t=s.scrollTop/z;if(x0+dx<l||y0+dy<t||x0+dx+G*4>l+s.clientWidth/z||y0+dy+G*3>t+s.clientHeight/z){dx=Math.ceil(l/G)*G+2*G-x0;dy=Math.ceil(t/G)*G+2*G-y0;}}if(!at)while(tops.some(b=>p.blocks.some(o=>o.sheet===sheet&&o.x===b.x+dx&&o.y===b.y+dy))){dx+=15;dy+=15;}
   const order=[],wait=[...c.blocks].sort((a,b)=>a.exec-b.exec);while(wait.length){const n=wait.findIndex(b=>c.top.includes(b.id)||order.some(o=>o.id===b.sheet));if(n<0)break;order.push(...wait.splice(n,1));}
   for(const b of order){const top=c.top.includes(b.id),home=top?sheet:map.get(b.sheet),n=SimEngine.addBlock(LIB,p,b.type,home,top?Math.max(0,b.x+dx):b.x,top?Math.max(0,b.y+dy):b.y,b.name,b.params);map.set(b.id,n.id);if(b.note)n.note=b.note;if(b.w)n.w=b.w;if(b.vis)n.vis={...b.vis};if(!top)n.exec=b.exec;if(def(b).physical)n.params.pin=0;if(top)fresh.push(n.id);}
   for(const b of c.blocks)if(b.expose)blockOf(p,map.get(b.id)).expose=b.expose.filter(x=>map.has(x[0])).map(x=>[map.get(x[0]),x[1],x[2]]);
   for(const l of c.links)p.links.push({from:[map.get(l.from[0]),l.from[1]],to:[map.get(l.to[0]),l.to[1]]});if(keep)for(const l of c.outer||[])if(blockOf(p,l.from[0]))p.links.push({from:[...l.from],to:[map.get(l.to[0]),l.to[1]]});all.push(...fresh);}
   if(shown)st.sel=new Set(all);
  });
  busy_=0;if(!ok)return false;const terminals=all.some(id=>def(blockOf(st.p,id)).physical);if(!shown||terminals||times>1)toast(plural(all.length,'block')+' pasted into '+title(sheet)+'.'+(terminals?' Give the new terminals a Pin.':''));return true;
 }
 async function pasteSpecial(at,sheet){const n=h('input',{type:'number',id:'ask-copies',min:1,max:50,step:1});n.value=1;const links=h('input',{type:'checkbox',id:'ask-links'});if(await dialog({title:'Paste Special',body:[h('label',{for:'ask-copies'},'Number of copies'),n,h('label',{class:'check'},links,'Keep all links')],focus:n}))paste(at,sheet,Math.max(1,Math.min(50,Math.round(+n.value)||1)),st.clip,links.checked);}
 // Save As Template: the blocks go to a palette file. Open Palette above the palette shows it.
 const template=id=>st.files.flatMap(f=>f.list).find(t=>'temp:'+t.id===id);
 async function saveTemplate(ids){
  const c=clipOf(ids),first=c.blocks.find(b=>b.id===c.top[0]);if(!first)return;let name=first.name||'Text';
  for(;;){
   const box=h('input',{type:'text',id:'ask-file',maxlength:40,spellcheck:false,autocomplete:'off'});box.value=name;
   const old=st.files.length?h('div',{class:'files'},st.files.map(f=>h('button',{type:'button',onclick:()=>{box.value=f.name;box.focus();}},f.name+'.palette'))):null;
   if(!await dialog({title:'Save As Template',body:[h('label',{for:'ask-file'},'File name'),h('div',{class:'file-name'},box,'.palette'),old,h('p',{class:'dim'},'The file stays in this browser. Open Palette, the first button above the palette, shows it.')],focus:box}))return;
   name=box.value.replace(/\.palette$/i,'').replace(/[\u0000-\u001f\\/:*?"<>|]/g,'').trim();if(!name){name=first.name||'Text';continue;}
   const same=st.files.find(f=>f.name.toLowerCase()===name.toLowerCase());let how='new';
   if(same){how=await dialog({title:'File Exists',body:[h('p',{},same.name+'.palette exists.'),h('p',{},'Overwrite replaces what is in it. Append adds the new blocks. Back lets you choose another name.')],buttons:[['Overwrite','new'],['Append','add'],['Back','back'],['Cancel',false]]});if(!how)return;if(how==='back')continue;}
   const id=1+Math.max(0,...st.files.flatMap(f=>f.list.map(t=>t.id))),item={id,name:first.name||'Text',clip:{top:c.top,blocks:c.blocks,links:c.links}},f=same||{name,list:[]};
   if(how==='add')f.list.push(item);else f.list=[item];if(!same)st.files.push(f);renderPalette();save();toast(f.name+'.palette is saved with '+plural(f.list.length,'template')+'.');return;
  }
 }
 function addTemplate(type,x,y,sheet){const t=template(type),why=refused(type,sheet);if(why){toast(why,true);return;}paste([x,y],sheet,1,t.clip);if(st.view==='sheet'&&st.sheet===sheet){if(small())phone('sheet');focusBlock([...st.sel][0]);}else grow([...st.p.blocks].reverse().find(b=>b.sheet===sheet).id);}
 // Files from an earlier visit. A damaged one is left out.
 function readFiles(list){
  const out=[];for(const f of Array.isArray(list)?list.slice(0,60):[]){
   const items=[];for(const t of Array.isArray(f?.list)?f.list.slice(0,60):[])try{
    const home=t.clip.blocks.some(b=>t.clip.top.includes(b.id)&&LIB.blocks[b.type]?.physical)?LIB.ioSheet:'periodic',p=SimEngine.sanitize(LIB,{...EMPTY,tool:LIB.id,blocks:t.clip.blocks.map(b=>t.clip.top.includes(b.id)?{...b,sheet:home}:b),links:t.clip.links}),top=p.blocks.filter(b=>b.sheet===home).map(b=>b.id);
    if(top.length)items.push({id:1+out.reduce((n,o)=>n+o.list.length,0)+items.length,name:String(t.name).slice(0,60),clip:{top,blocks:p.blocks,links:p.links}});
   }catch{}
   if(items.length&&typeof f.name==='string'&&f.name.trim())out.push({name:f.name.slice(0,40),list:items});
  }return out;
 }
 function templateRow(t){
  const type='temp:'+t.id,one=t.clip.top.length===1&&t.clip.blocks.find(b=>b.id===t.clip.top[0]),put=()=>dropFromKeyboard(type);
  const row=treeRow({level:0,label:t.name,art:one&&!def(one).textBlock?blockIcon(one):icon(one?'text':'category'),title:plural(t.clip.blocks.length,'block'),data:{'data-key':'p-'+type,'data-type':type},run:()=>{},menuFor:(x,y,r)=>menu(x,y,[{label:'Add To Wire Sheet',run:put},'-',{label:'Delete',run:()=>{for(const f of st.files)f.list=f.list.filter(o=>o!==t);const gone=st.files.filter(f=>!f.list.length).map(f=>'file:'+f.name);st.files=st.files.filter(f=>f.list.length);st.jars=st.jars.filter(j=>!gone.includes(j));if(gone.includes(st.jar))st.jar=st.jars[0]||'';renderPalette();save();}}],r)});
  on(row,'dblclick',put);on(row,'pointerdown',e=>dragFromPalette(e,type,row));row.append(addButton('Add '+t.name,put));return row;
 }
 function duplicate(ids=[...st.sel]){const keep=st.clip,first=blockOf(st.p,ids[0]);if(!first)return;copy(ids);if(paste(null,first.sheet))$('toast').hidden=true;st.clip=keep;tools_();}
 const remove=ids=>edit(p=>SimEngine.removeBlocks(p,ids));
 const lit=l=>st.wires.some(w=>same(l,w));
 function removeSelected(){if(st.view!=='sheet'||!(st.sel.size||st.wires.length))return;edit(p=>{p.links=p.links.filter(l=>!lit(l));if(st.sel.size)SimEngine.removeBlocks(p,[...st.sel]);});}
 function canUnlink(){return st.view==='sheet'&&(!!st.wires.length||!!(!!st.sel.size&&wires.some(w=>st.sel.has(w.a.host)||st.sel.has(w.b.host)))||[...$('wires').children].some(g=>g.others&&g.others.some(k=>k.l&&st.sel.has(k.e.host))));}
 function dropLinks(gone){const n=st.p.links.filter(gone).length;if(n&&edit(p=>{p.links=p.links.filter(l=>!gone(l));}))toast(plural(n,'link')+' deleted. Undo brings '+(n===1?'it':'them')+' back.');}
 // Delete Links: the selected links, and every link of the selected blocks. A folder counts with its composite slots.
 function unlink(){const ours=new Set([...st.sel].flatMap(id=>[id,...(blockOf(st.p,id)?.expose||[]).map(x=>x[0]+'.'+x[1])])),hit=([id,slot])=>ours.has(id)||ours.has(id+'.'+slot),inner=l=>[...st.sel].some(id=>{const all=inside(st.p,id);return all.length>1&&all.includes(l.from[0])&&all.includes(l.to[0]);});dropLinks(l=>lit(l)||((hit(l.from)||hit(l.to))&&!inner(l)));}
 // Arrange: the blocks stand in columns from left to right, in the direction of the links. With several blocks selected it moves only these.
 function arrange(){
  const all=sheetBlocks(st.sheet).filter(b=>!def(b).textBlock&&geo.has(b.id)),some=all.filter(b=>st.sel.has(b.id)),part=some.length>1,list=(part?some:all).sort((a,b)=>(a.exec||0)-(b.exec||0)||a.y-b.y||a.x-b.x);if(!list.length)return;
  const ids=new Set(list.map(b=>b.id)),home=id=>{for(let b=blockOf(st.p,id);b;b=blockOf(st.p,b.sheet))if(ids.has(b.id))return b.id;return '';},feeds=new Map(list.map(b=>[b.id,new Set()])),linked=new Set();
  for(const l of st.p.links){const a=home(l.from[0]),b=home(l.to[0]);if(a&&b&&a!==b){feeds.get(b).add(a);linked.add(a).add(b);}}
  // The column of a block is one behind the last block that feeds it. A loop is cut where it closes.
  const col=new Map(),on=new Set(),depth=id=>{if(col.has(id))return col.get(id);on.add(id);let d=0;for(const a of feeds.get(id))if(!on.has(a))d=Math.max(d,depth(a)+1);on.delete(id);col.set(id,d);return d;};list.forEach(b=>depth(b.id));
  const cols=[];for(const b of list)if(linked.has(b.id))(cols[col.get(b.id)]??=[]).push(b);const left=part?Math.min(...list.map(b=>b.x)):2*G,top=part?Math.min(...list.map(b=>b.y)):2*G,to=new Map();let x=left,low=top;
  for(const c of cols.filter(Boolean)){
   const mid=b=>{const l=[...feeds.get(b.id)].filter(a=>to.has(a)).map(a=>to.get(a)[1]);return l.length?l.reduce((s,v)=>s+v,0)/l.length:0;},rank=new Map(c.map(b=>[b.id,mid(b)]));c.sort((a,b)=>rank.get(a.id)-rank.get(b.id));
   let y=top,wide=0;for(const b of c){const g=geo.get(b.id);to.set(b.id,[x,y]);y+=Math.ceil(g.h/G)*G+2*G;wide=Math.max(wide,g.w);}low=Math.max(low,y);x+=Math.ceil(wide/G)*G+6*G;
  }
  // Blocks without a link follow below, in rows.
  const width=Math.max(x,left+5*(W+3*G));let fx=left,fy=low+(cols.length?G:0),tall=0;for(const b of list)if(!linked.has(b.id)){const g=geo.get(b.id);if(fx>left&&fx+g.w>width){fx=left;fy+=tall+2*G;tall=0;}to.set(b.id,[fx,fy]);fx+=Math.ceil(g.w/G)*G+3*G;tall=Math.max(tall,Math.ceil(g.h/G)*G);}
  if([...to].every(([id,[a,b]])=>{const o=blockOf(st.p,id);return o.x===a&&o.y===b;}))return;edit(p=>{for(const [id,[a,b]]of to){const o=blockOf(p,id);o.x=a;o.y=b;}});
 }
 function selectAll(){st.sel=new Set(sheetBlocks(st.sheet).map(b=>b.id));st.wires=[];paint();if(st.view==='sheet')$('canvas').focus({preventScroll:true});}
 // The same for points and point folders.
 function pointsClip(ids){const all=new Set(ids);for(let n=0;n<6;n++)for(const p of points())if(all.has(p.folder))all.add(p.id);return {points:clone(points().filter(p=>all.has(p.id))),top:ids};}
 function copyPoints(ids){st.clip=pointsClip(ids);toast(plural(ids.length,'point')+' copied.');}
 const removePoints=ids=>{const list=points().filter(p=>ids.includes(p.id));if(!edit(p=>IrmStation.removePoints(p,ids)))return;station.release(list);for(const p of list)delete station.live[p.id];toast(plural(list.length,'object')+' deleted from Points.');save();};
 function pastePoints(folder,clip){edit(p=>{const map=new Map();for(const {id,...o}of clip.points)map.set(id,IrmStation.addPoint(p,{...o,folder:clip.top.includes(id)?folder:map.get(o.folder)||''}).id);});}
 async function renamePoint(p){const name=await ask('Rename','Name',p.name);if(name&&name!==p.name)edit(q=>{IrmStation.pointOf(q,p.id).name=name;});}
 async function renameDevice(){const name=await ask('Rename','Name',device(),{max:40});if(name)edit(p=>{if(name==='IRM_1')delete p.device;else p.device=name;});}

 // ---- Block actions and settings ----
 const cellOf=b=>ctl.cells.get(b.id);
 function actionItems(b){
  const c=cellOf(b),t=b.type,items=[],live=c?.live,set=(label,slot,fn,value)=>({label,run:async()=>{const v=await askValue(label.replace('…',''),{...slot,label:b.name},value,params(b));if(v!==undefined){fn(v);tick(true);}}}),own=def(b).folder?[]:LIB.blocks[t].slots.filter(s=>s.k==='par'&&s.id!=='pin'&&Object.hasOwn(b.params,s.id));
  const always=[{label:'Annotation',run:()=>annotate(b)},...(def(b).folder?[]:[{label:'Set Parameters To Default',off:!own.length,tip:own.length?'':'Every setting has its default value.',run:()=>edit(p=>{for(const s of own)delete blockOf(p,b.id).params[s.id];})}])];
  if(!c||!live)return always;
  const main=slotOf(def(b),/Output$/.test(t)?'pv':'out');
  if(/^Bacnet\w+Output$/.test(t))items.push(set('Override At Priority 8…',main,v=>{live.prio[8]=v;},c.o.pv),{label:'Release Override',off:live.prio[8]===undefined||live.prio[8]===null,run:()=>{live.prio[8]=null;tick(true);}});
  if(/^Bacnet\w+Value$/.test(t))items.push({...set('Set Present Value…',main,v=>{live.pv=v;live.writes=(live.writes||0)+1;},live.pv),off:!!c.src.in&&!live.oos,tip:c.src.in&&!live.oos?'In is linked, so the program sets the value.':''});
  if(/^Bacnet\w+Input$/.test(t))items.push({...set('Set Present Value…',main,v=>{live.pv=v;},live.pv),off:!live.oos,tip:live.oos?'':'Switch on Out Of Service first.'});
  if(t==='RefIn')items.push(set('Set Remote Value…',main,v=>{live.remote=v;},live.remote));
  if('oos'in live)items.push({label:'Out Of Service',checked:!!live.oos,run:()=>{if(live.oos===false&&/Value$/.test(t))live.pv=c.o.out;live.oos=!live.oos;tick(true);}});
  return items.length?[...items,'-',...always]:always;
 }
 async function rename(b){const name=await ask('Rename','Name',b.name,def(b).folder?SHORT:{});if(name&&name!==b.name){if(st.p.blocks.some(o=>o!==b&&o.sheet===b.sheet&&o.name===name)){toast('This sheet already has a block named '+name+'.',true);return;}edit(p=>{blockOf(p,b.id).name=name;});}}
 async function annotate(b){const note=await ask('Annotation','Note shown in the yellow bar of '+b.name,b.note||'',{max:200});if(note!==null)edit(p=>{const x=blockOf(p,b.id);if(note)x.note=note;else delete x.note;});}
 async function renameProgram(){const name=await ask('Rename Program','Program name',st.p.title,{max:80});if(name)edit(p=>{p.title=name;});}
 // The Reorder window. On a program sheet its order is the execution order: the controller runs the blocks from top to bottom.
 // `list` holds {key,name,type,x,y,art}; the answer is the new list of keys, or null.
 async function reorderList(name,list,note=()=>'',at=list[0]?.key){
  const first=[...list],sel=new Set([at]);let last=at;
  const box=h('div',{class:'reorder-list',role:'listbox','aria-label':name,'aria-multiselectable':'true'}),line=h('p',{class:'dim reorder-note',role:'status'});
  const draw=focus=>{
   const top=box.scrollTop;box.replaceChildren(...list.map(i=>h('div',{class:'reorder-row',role:'option',tabindex:i.key===last?0:-1,'aria-selected':String(sel.has(i.key)),'data-key':i.key},i.art(),h('span',{},i.name))));box.scrollTop=top;
   const row=[...box.children].find(r=>r.dataset.key===last);if(focus)row?.focus({preventScroll:true});row?.scrollIntoView({block:'nearest'});line.textContent=list.length?note(list):'There are no blocks on this sheet yet.';
  };
  const choose=(key,e)=>{if(e.shiftKey){const [a,b]=[list.findIndex(i=>i.key===last),list.findIndex(i=>i.key===key)].sort((p,q)=>p-q);sel.clear();for(let k=a;k<=b;k++)sel.add(list[k].key);}else if(e.ctrlKey||e.metaKey){if(sel.has(key))sel.delete(key);else sel.add(key);last=key;}else{sel.clear();sel.add(key);last=key;}draw(true);};
  on(box,'click',e=>{const row=e.target.closest('.reorder-row');if(row)choose(row.dataset.key,e);});
  const move=step=>{const n=list.length;
   if(step<0){for(let k=1;k<n;k++)if(sel.has(list[k].key)&&!sel.has(list[k-1].key))[list[k-1],list[k]]=[list[k],list[k-1]];}
   else for(let k=n-2;k>=0;k--)if(sel.has(list[k].key)&&!sel.has(list[k+1].key))[list[k+1],list[k]]=[list[k],list[k+1]];
   draw();};
  on(box,'keydown',e=>{const k=list.findIndex(i=>i.key===last),step={ArrowUp:-1,ArrowDown:1}[e.key];if(!step||!list.length)return;e.preventDefault();if(e.altKey){move(step);draw(true);return;}const to=list[Math.max(0,Math.min(list.length-1,k+step))].key;choose(to,{shiftKey:false});});
  const sort=(by)=>()=>{list.sort(by);draw();},button=(label,run,cls)=>h('button',{type:'button',class:cls||null,onclick:run},label);
  draw();
  const ok=await dialog({title:name,wide:'reorder',body:[h('div',{class:'reorder-body'},box,h('div',{class:'reorder-tools'},button('Move Up',()=>move(-1),'up'),button('Move Down',()=>move(1),'down'),button('Sort by Name',sort(natural)),button('Sort by Type',sort((a,b)=>a.type.localeCompare(b.type)||natural(a,b))),button('Sort by Position',sort((a,b)=>a.x-b.x||a.y-b.y)),button('Reset',()=>{list=[...first];draw();}))),line],focus:[...box.children].find(r=>r.dataset.key===last)});
  return ok&&list.length?list.map(i=>i.key):null;
 }
 async function reorderDialog(id,at){
  const name='Reorder '+node(id).label;
  if(isSheet(id)||blockOf(st.p,id)){
   const blocks=ordered(id),shown=blockOf(st.p,id)?.expose||[],host=new Map(blocks.flatMap(b=>inside(st.p,b.id).map(k=>[k,b.id])));
   // A block that runs before the block that feeds it works with the value of the cycle before.
   const note=list=>{const at=new Map(list.map((i,k)=>[i.key,k])),late=new Set();for(const l of st.p.links){const a=host.get(l.from[0]),b=host.get(l.to[0]);if(a&&b&&a!==b&&at.get(a)>at.get(b))late.add(b);}
    const names=list.filter(i=>late.has(i.key)).map(i=>i.name);return !names.length?'Runs from top to bottom. Every block runs after the blocks that feed it.':'Runs from top to bottom. '+(names.length===1?names[0]+' runs before a block that feeds it, so it uses':names.slice(0,4).join(', ')+(names.length>4?' and '+(names.length-4)+' more':'')+' run before a block that feeds them, so they use')+' the value of the last cycle.';};
   const keys=await reorderList(name,[...blocks.map(b=>({key:b.id,name:b.name,type:def(b).label,x:b.x,y:b.y,art:()=>blockIcon(b)})),...shown.map((e,k)=>({key:'slot'+k,name:e[2],type:'~',x:1e9,y:k,art:()=>h('i',{class:'dash t-'+slotOf(def(blockOf(st.p,e[0])),e[1]).t})}))],note,at);
   if(keys)edit(p=>{keys.filter(k=>host.has(k)).forEach((k,n)=>SimEngine.reorder(p,k,n+1));if(shown.length)blockOf(p,id).expose=keys.filter(k=>k.startsWith('slot')).map(k=>shown[+k.slice(4)]);});return;
  }
  const list=IrmStation.inFolder(st.p,id==='points'?'':id),keys=await reorderList(name,list.map((p,k)=>({key:p.id,name:p.name,type:IrmStation.kindLabel(p),x:0,y:k,art:node(p.id).art})));
  if(keys)edit(p=>{const at=new Map(keys.map((k,n)=>[k,n])),moved=p.points.filter(o=>at.has(o.id)).sort((a,b)=>at.get(a.id)-at.get(b.id));let n=0;p.points=p.points.map(o=>at.has(o.id)?moved[n++]:o);});
 }
 async function slotsDialog(b){
  const d=def(b),open=new Set(rows(LIB,st.p,b).filter(r=>r.slot&&r.slot.k!=='par').map(r=>r.slot.id)),used=id=>st.p.links.some(l=>(l.to[0]===b.id&&l.to[1]===id)||(l.from[0]===b.id&&l.from[1]===id));
  const checks=d.slots.filter(s=>s.k!=='par').map(s=>{const box=h('input',{type:'checkbox',disabled:used(s.id)});box.checked=open.has(s.id);return [s,box];});
  const ok=await dialog({title:'Pin Slots',body:[h('p',{class:'dim'},'Choose the slots '+b.name+' shows on the wire sheet. Linked slots always show.'),h('div',{class:'checks'},checks.map(([s,box])=>h('label',{},box,s.label)))]});
  if(ok)edit(p=>{const x=blockOf(p,b.id);for(const [s,box]of checks){if(box.disabled)continue;if(box.checked===!!s.on){if(x.vis)delete x.vis[s.id];}else(x.vis??={})[s.id]=box.checked?1:0;}if(x.vis&&!Object.keys(x.vis).length)delete x.vis;});
 }
 // The Composite Editor: blocks and their slots on the left, the slots the folder shows on the right.
 async function compositeDialog(f){
  const under=id=>st.p.blocks.filter(b=>b.sheet===id&&!def(b).textBlock).sort((a,b)=>(a.exec||999)-(b.exec||999)),slots=b=>def(b).slots.filter(s=>s.k!=='par'&&!s.noLink),MOST=40;
  if(!inside(st.p,f.id).slice(1).some(id=>slots(blockOf(st.p,id)).length)){toast('Put blocks in the folder first. Then you can show their slots on it.',true);return;}
  const plain=text=>text.replace(/\s/g,''),way=x=>{const list=[plain(slotOf(def(blockOf(st.p,x.id)),x.slot).label)];for(let b=blockOf(st.p,x.id);b&&b.id!==f.id;b=blockOf(st.p,b.sheet))list.unshift(b.name);return list.join('/');};
  const list=f.expose.map(([id,slot,label])=>({id,slot,label})),open=new Set(under(f.id).length===1?[under(f.id)[0].id]:[]);for(const x of list)for(let b=blockOf(st.p,x.id);b&&b.id!==f.id;b=blockOf(st.p,b.sheet))open.add(b.id);
  let from='',at=list[0]||null;
  // A name that is taken gets 1, 2 and 3 behind it: Out, Out1, Out12.
  const free=(name,x)=>{const used=new Set(list.filter(o=>o!==x).map(o=>o.label.toLowerCase()));let n=name;for(let k=1;used.has(n.toLowerCase());k++)n+=k;return n;};
  const tree=h('div',{class:'tree',role:'tree','aria-label':'Blocks and slots'}),rowsBox=h('div',{class:'comp-rows',role:'listbox','aria-label':'Slots on '+f.name});treeKeys(tree);
  const button=(name,label,run)=>h('button',{type:'button','data-do':name,onclick:run},label);
  const add=button('add','Add',()=>put()),reverse=button('reverse','Reverse'),rename=button('rename','Rename',()=>retype()),remove=button('remove','Remove',()=>drop()),up=button('up','Move Up',()=>move(-1)),down=button('down','Move Down',()=>move(1));reverse.disabled=true;reverse.title='Not simulated. A slot keeps the direction it has on its block.';
  const there=()=>list.some(x=>x.id+'.'+x.slot===from),tools=()=>{add.disabled=!from||there()||list.length>=MOST;add.title=there()?'This slot is on the folder already.':'';rename.disabled=remove.disabled=!at;up.disabled=!at||list[0]===at;down.disabled=!at||list.at(-1)===at;};
  const drawTree=()=>{
   const out=[treeRow({level:0,label:f.name,art:blockIcon(f),run:()=>{},data:{'data-key':'comp-'},open:true})],walk=(id,level)=>{for(const b of under(id)){
    const isOpen=open.has(b.id),turn=()=>{if(isOpen)open.delete(b.id);else open.add(b.id);drawTree();};out.push(treeRow({level,label:b.name,art:blockIcon(b),open:isOpen,twist:turn,run:()=>choose(''),data:{'data-key':'comp-'+b.id}}));if(!isOpen)continue;
    for(const s of slots(b)){const key=b.id+'.'+s.id;out.push(treeRow({level:level+1,label:s.label,art:h('i',{class:'dash t-'+s.t}),selected:from===key,run:()=>choose(key),title:(s.k==='out'?'Output of ':'Input of ')+b.name,data:{'data-key':'comp-'+key,'data-from':key}}));}
    walk(b.id,level+1);}};
   walk(f.id,1);fillTree(tree,out);};
  const choose=key=>{from=key;for(const r of tree.children){const on=!!key&&r.dataset.from===key;r.classList.toggle('on',on);r.setAttribute('aria-selected',String(on));}tools();};
  const draw=focus=>{const top=rowsBox.scrollTop;rowsBox.replaceChildren(...list.map(x=>{const s=slotOf(def(blockOf(st.p,x.id)),x.slot),r=h('div',{class:'comp-row',role:'option',tabindex:x===at?0:-1,'aria-selected':String(x===at)},h('span',{class:'way '+s.k},s.k==='out'?'Out':'In'),h('span',{class:'slot'},x.label),h('span',{},way(x)));on(r,'click',e=>{if(e.target.tagName!=='INPUT'&&at!==x){at=x;draw(true);}});return r;}));rowsBox.scrollTop=top;const r=rowsBox.children[list.indexOf(at)];r?.scrollIntoView({block:'nearest'});if(focus)r?.focus({preventScroll:true});tools();};
  const put=()=>{if(add.disabled)return;const [id,slot]=from.split('.'),x={id,slot,label:''};x.label=free(plain(slotOf(def(blockOf(st.p,id)),slot).label).slice(0,50),x);list.push(x);at=x;draw();};
  const drop=()=>{const k=list.indexOf(at);if(k<0)return;list.splice(k,1);at=list[k]||list[k-1]||null;draw(true);},move=step=>{const k=list.indexOf(at),to=k+step;if(k<0||to<0||to>=list.length)return;[list[k],list[to]]=[list[to],list[k]];draw();};
  const retype=()=>{
   const x=at,cell=rowsBox.children[list.indexOf(x)]?.querySelector('.slot');if(!cell||cell.firstElementChild)return;const box=h('input',{type:'text',maxlength:60,'aria-label':'Slot name',spellcheck:false,autocomplete:'off'});box.value=x.label;cell.replaceChildren(box);box.focus();box.select();let done=false;
   const end=(keep,focus)=>{if(done)return;done=true;const name=box.value.trim();if(keep&&name)x.label=free(name,x);draw(focus);};on(box,'blur',()=>end(true));on(box,'keydown',e=>{e.stopPropagation();if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();end(e.key==='Enter',true);}});};
  on(tree,'dblclick',e=>{if(e.target.closest('.row')?.dataset.from)put();});tree.addEventListener('keydown',e=>{const key=e.target.dataset?.from;if(e.key==='Enter'&&key){e.preventDefault();e.stopImmediatePropagation();choose(key);put();}},true);
  on(rowsBox,'dblclick',e=>{if(e.target.closest('.slot'))retype();});on(rowsBox,'keydown',e=>{const k=list.indexOf(at),step={ArrowUp:-1,ArrowDown:1}[e.key];if(step){e.preventDefault();if(e.altKey){move(step);draw(true);}else{at=list[Math.max(0,Math.min(list.length-1,k+step))];draw(true);}}else if(e.key==='Delete'){e.preventDefault();drop();}else if(e.key==='F2'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='r')){e.preventDefault();retype();}});
  drawTree();draw();
  const ok=await dialog({title:'Composite Editor',wide:'composite',body:[h('p',{class:'dim'},'Show slots of the blocks inside '+f.name+' on the folder itself.'),h('div',{class:'comp'},h('div',{class:'comp-side'},h('div',{class:'comp-bar'},add),tree),h('div',{class:'comp-main'},h('div',{class:'comp-bar'},reverse,rename,remove,h('span',{class:'gap'}),up,down),h('div',{class:'comp-head','aria-hidden':'true'},h('span',{},'Direction'),h('span',{},'Slot'),h('span',{},'Ord')),rowsBox))],focus:tree.querySelector('[data-from]')||tree.children[1]});
  if(ok)edit(p=>{blockOf(p,f.id).expose=list.map(x=>[x.id,x.slot,x.label]);});
 }

 // ---- Links ----
 // What a new link does, when that isn't obvious.
 function linkNote(from,to){
  const x=blockOf(st.p,from[0]),y=blockOf(st.p,to[0]),a=slotOf(def(x),from[1]),b=slotOf(def(y),to[1]),p=params(y),terminal=def(y).physical&&to[1]==='in';
  if(terminal&&y.type==='UioTerminal'&&(p.typePar===0||p.typePar===2))return 'Linked, but '+y.name+' is set up as an input, so In does nothing.';
  if(terminal&&a.t==='b'&&(y.type==='AoTerminal'||p.typePar===3))return 'Linked. '+y.name+' works in percent, so true gives only 1 %. For 100 %, put a BinaryToNumeric between them and set its Value True Par to 100.';
  return a.t!==b.t&&(a.t==='b'||b.t==='b')?a.t==='b'?'Linked. true counts as 1 and false as 0.':'Linked. Any number except 0 counts as true.':'';
 }
 function link(from,to){const ok=edit(p=>SimEngine.addLink(LIB,p,from,to)),note=ok&&linkNote(from,to);if(note)toast(note);return ok;}
 // Pick one output and one input. Folders offer their composite slots.
 async function linkDialog(a,b,preset={}){
  const side=(x,k)=>def(x).folder?(x.expose||[]).map(([id,slot,label])=>({ref:[id,slot],s:slotOf(def(blockOf(st.p,id)),slot),label})).filter(e=>e.s?.k===k):def(x).slots.filter(s=>s.k===k&&!s.noLink).map(s=>({ref:[x.id,s.id],s,label:s.label}));
  const outs=side(a,'out'),ins=side(b,'in');if(!outs.length||!ins.length){toast(!outs.length?a.name+' has no output to link.':b.name+' has no input to link.'+(def(b).folder?' Use Composite to show one.':''),true);return;}
  const pick=(list,want,name,other)=>{const box=h('div',{class:'pick',role:'radiogroup','aria-label':name});for(const e of list){const taken=other&&st.p.links.some(l=>l.to[0]===e.ref[0]&&l.to[1]===e.ref[1]),r=h('input',{type:'radio',name,disabled:taken});r.entry=e;r.checked=!taken&&want===e.ref[1];box.append(h('label',{},r,h('i',{class:'dash t-'+e.s.t}),e.label,taken?h('span',{class:'dim'},'linked'):null));}if(!box.querySelector(':checked')&&!want){const first=box.querySelector('input');if(first&&!first.disabled)first.checked=true;}return box;};
  const left=pick(outs,preset.out,'Source',false),right=pick(ins,preset.in,'Target',true);
  const ok=await dialog({title:'Link',wide:true,body:[h('div',{class:'linker'},h('div',{},h('b',{},a.name),h('span',{class:'dim'},'Source'),left),h('div',{},h('b',{},b.name),h('span',{class:'dim'},'Target'),right))],buttons:[['OK',()=>left.querySelector(':checked')&&right.querySelector(':checked')?true:(toast(left.querySelector(':checked')&&ins[0]&&st.p.links.some(l=>l.to[0]===ins[0].ref[0]&&l.to[1]===ins[0].ref[1])?ins[0].label+' of '+b.name+' already has a link. Delete that link first, or pick another target slot.':'Pick one source and one target slot.',true),undefined)],['Cancel',false]],focus:right.querySelector(':checked')||right.querySelector('input:not(:disabled)')||undefined});
  if(ok)link(left.querySelector(':checked').entry.ref,right.querySelector(':checked').entry.ref);
 }

 // ---- Wire sheet ----
 let geo=new Map(),ends=new Map(),cells=[],routes=new Map(),routeKey='',wires=[];
 // What a sheet with fixed contents shows: IRM Program its parts, Alarms nothing. The notification classes are on the property sheet of Alarms.
 const fixed=()=>st.sheet==='alarms'?[]
  :[{id:'manager',name:'Control Manager',label:'Irm Control Manager',x:30,y:30,w:8*G,art:icon('check','bd'),rows:[],open:()=>visit('prop','manager')},...LIB.sheets.map((s,k)=>({id:s.id,name:s.label,label:'Irm Folder',x:30,y:150+k*75,w:W,art:icon('folder','bd'),rows:[['Execution','0']],note:s.note,open:()=>show_(s.id)}))];
 function textSize(b){const lines=String(get(b,'text')||'Text').split('\n'),size=get(b,'size')||14;return [Math.max(4,Math.ceil(Math.max(...lines.map(l=>l.length))*size*0.62/G)+1)*G,Math.max(2,Math.ceil(lines.length*size*1.35/G)+1)*G];}
 function renderSheet(){
  const layer=$('blocks'),held=layer.contains(document.activeElement)?document.activeElement.dataset.id:'';geo=new Map();ends=new Map();cells=[];const list=[];
  if(shut(st.sheet))for(const f of fixed()){
   geo.set(f.id,{x:f.x,y:f.y,w:f.w,h:45+f.rows.length*G});
   const el=h('div',{class:'blk',tabindex:0,role:'button','aria-label':f.name+', open','data-id':f.id,ondblclick:f.open,onkeydown:e=>{if(e.key==='Enter'){e.preventDefault();f.open();}else if(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey)){e.preventDefault();const r=e.currentTarget.getBoundingClientRect();nodeMenu(f.id,r.left+30,r.top+30,e.currentTarget);}},onclick:()=>{if(small())f.open();}},h('div',{class:'bh'},h('b',{},f.name),h('span',{},f.label),f.art),f.rows.map(([l,v])=>h('div',{class:'br'},h('span',{class:'l'},l),h('span',{class:'v'},v))),h('div',{class:'bf'}));
   if(f.w!==W)el.style.width=f.w+'px';put(el,f);list.push(el);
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
    else{const key=r.block.id+'.'+r.slot.id;if(!r.slot.noLink){row.dataset.slot=key;ends.set(key,{host:b.id,k,side:r.slot.k,inner:r.block.id!==b.id});}else row.classList.remove('out','in');cells.push([v,r.block,r.slot,'']);if(def(r.block).negates?.(params(r.block),r.slot.id))row.classList.add('neg');}
    el.append(row);
   });
   el.append(h('div',{class:'bf',title:b.note||null},b.note||''));
   geo.set(b.id,{x:b.x,y:b.y,w:b.w||W,h:45+rs.length*G});put(el,b);if(b.w)el.style.width=b.w+'px';list.push(el);
  }
  layer.replaceChildren(...list);layout();drawWires();paint();values(true);
  if(held||busy_===2){drawing=true;const to=st.sel.size&&!st.sel.has(held)?[...st.sel][0]:held;if(geo.has(to))focusBlock(to);else $('canvas').focus({preventScroll:true});drawing=false;}
 }
 const put=(el,at)=>{el.style.left=at.x+'px';el.style.top=at.y+'px';};
 let drawing=false,busy_=0;
 const focusBlock=id=>[...$('blocks').children].find(e=>e.dataset.id===id)?.focus({preventScroll:true});
 // The canvas is 120 by 120 squares, grows with the blocks, and is never smaller than the window. Whether a scroll bar is needed
 // follows from the size of the window alone. If it depended on the bars, they could turn each other on and off forever.
 let size=[900,600];
 function layout(){
  if(st.view!=='sheet')return;const s=$('scroll'),z=st.zoom,view=s.getBoundingClientRect(),W0=Math.floor(view.width),H0=Math.floor(view.height);if(!W0||!H0)return;
  let w=120*G,hh=120*G;for(const g of geo.values()){w=Math.max(w,g.x+g.w+240);hh=Math.max(hh,g.y+g.h+240);}w=Math.ceil(w*z);hh=Math.ceil(hh*z);
  const bar=barSize();let down=hh>H0;const across=w>W0-(down?bar:0);down=down||hh>H0-(across?bar:0);
  const room=[Math.max(w,W0-(down?bar:0)),Math.max(hh,H0-(across?bar:0))];size=room.map(v=>Math.ceil(v/z));
  s.style.overflowX=across?'scroll':'hidden';s.style.overflowY=down?'scroll':'hidden';$('sizer').style.width=room[0]+'px';$('sizer').style.height=room[1]+'px';
  const c=$('canvas');c.style.width=size[0]+'px';c.style.height=size[1]+'px';c.style.transform='scale('+z+')';$('wires').setAttribute('viewBox','0 0 '+size.join(' '));$('wires').setAttribute('width',size[0]);$('wires').setAttribute('height',size[1]);overview();
 }
 // How wide this browser draws a scroll bar: 0 on a phone.
 function barSize(){if(barSize.px===undefined){const b=h('div',{class:'bar-test'});document.body.append(b);barSize.px=b.offsetWidth-b.clientWidth;b.remove();}return barSize.px;}
 const spot=(e,side)=>{const g=geo.get(e.host);return [side==='out'?g.x+g.w:g.x,g.y+30+e.k*G+G/2];};
 function collect(){
  wires=[];const knobs=[];
  const within=(host,id)=>blockOf(st.p,host)?.expose&&inside(st.p,host).includes(id);
  for(const l of st.p.links){const a=ends.get(l.from.join('.')),b=ends.get(l.to.join('.'));
   if(a&&b){if(a.host!==b.host)wires.push({l,a,b,id:l.to.join('.')});}
   else if(a&&!within(a.host,l.to[0]))knobs.push({l,e:a,side:'out',other:l.to});else if(b&&!within(b.host,l.from[0]))knobs.push({l,e:b,side:'in',other:l.from});}
  // A composite slot is linked to its block inside the folder. That shows as a mark on the other side of the row.
  for(const [key,e]of ends)if(e.inner)knobs.push({e,side:e.side==='out'?'in':'out',other:key.split('.')});
  return knobs;
 }
 function drawWires(quick){
  const knobs=collect(),list=wires.map(w=>{const [x1,y1]=spot(w.a,'out'),[x2,y2]=spot(w.b,'in');return {id:w.id,source:w.l.from.join('.'),x1,y1,x2,y2};});
  const boxes=[...geo].map(([id,g])=>({x:g.x,y:g.y,w:g.w,h:g.h})),key=JSON.stringify([boxes,list]);
  if(quick){for(const w of list){const old=routes.get(w.id),e=old&&[old[0],old[old.length-1]];if(!old||e[0][0]!==w.x1||e[0][1]!==w.y1||e[1][0]!==w.x2||e[1][1]!==w.y2){const m=Math.max(w.x1+G/2,Math.round((w.x1+w.x2)/2/G)*G+G/2);routes.set(w.id,WireRouter.squeeze([[w.x1,w.y1],[m,w.y1],[m,w.y2],[w.x2,w.y2]]));}}routeKey='';}
  else if(key!==routeKey){routes=WireRouter.route(boxes,list);routeKey=key;}
  const svg=$('wires'),parts=[];
  for(const w of wires){const d=WireRouter.draw(routes.get(w.id)),g=make('g',{class:'wire'}),t=make('title',{}),end=([id,slot])=>{const b=blockOf(st.p,id);return b.name+'.'+slotOf(def(b),slot).label;};t.textContent=end(w.l.from)+' to '+end(w.l.to);g.append(t);g.wire=w.l;g.hosts=[w.a.host,w.b.host];g.says=end(w.l.from)+' → '+end(w.l.to);for(const c of ['w1','w2','w3','hit'])g.append(make('path',{d,class:c}));parts.push(g);}
  const count=new Map();
  for(const k of knobs){const key2=k.side+k.e.host+k.e.k;if(count.has(key2)){count.get(key2).others.push(k);continue;}const [x,y]=spot(k.e,k.side),out=k.side==='out',g=make('g',{class:'knob',tabindex:0,role:'button'});g.append(make('path',{d:out?`M${x} ${y}h7`:`M${x} ${y}h-7`,class:'stub'}),make('rect',{x:out?x+5:x-12,y:y-3.5,width:7,height:7,rx:2.5}),make('rect',{x:out?x:x-14,y:y-7,width:14,height:14,class:'hit'}));g.others=[k];count.set(key2,g);parts.push(g);}
  for(const g of count.values()){const names=g.others.map(k=>{const b=blockOf(st.p,k.other[0]);return title(b.sheet)+' / '+b.name+' / '+slotOf(def(b),k.other[1]).label;}),t=make('title',{});t.textContent=names.join('\n');g.append(t);g.says=names.join(', ');g.setAttribute('aria-label','Linked to '+names.join(', ')+'. Go there');}
  svg.replaceChildren(...parts);paintWires();
 }
 function paint(){
  for(const el of $('blocks').children){const sel=st.sel.has(el.dataset.id);el.classList.toggle('sel',sel);if(sel)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current');}paintWires();grips();tools_();overview();status();
 }
 // Every link of a selected block is red and lies on top of the others, so it can be followed across the sheet.
 function paintWires(){
  const svg=$('wires'),top=[];for(const g of svg.children){const on=g.wire?lit(g.wire)||g.hosts.some(id=>st.sel.has(id)):g.others.some(k=>st.sel.has(k.e.host));g.classList.toggle('sel',on);if(on&&g.wire)top.push(g);}
  const knobs=[...svg.children].find(g=>!g.wire)||null;for(const g of top)svg.insertBefore(g,knobs);
 }
 function jump(k){const b=blockOf(st.p,k.other[0]);show_(b.sheet,b.id);}
 function clickKnob(g,e){if(g.others.length===1)jump(g.others[0]);else menu(e.clientX||200,e.clientY||200,[{head:'Go to'},...g.others.map(k=>{const b=blockOf(st.p,k.other[0]);return {label:title(b.sheet)+' / '+b.name,run:()=>jump(k)};})]);}

 // Live values from the simulated controller, written only when the text changes.
 function values(force){
  if(st.view!=='sheet')return;
  for(const c of cells){const [el,b,s,old]=c,v=s.k==='out'?ctl.output(b.id,s.id):ctl.input(b.id,s.id),cell=ctl.cells.get(b.id);let text=s.id==='state'&&v===null?s.opts[0][1]:show(s,v,cell?ctl.params(cell):params(b));
   if(cell?.live&&v!==null&&(s.id==='pv'||s.id==='out')&&'oos'in cell.live){if(cell.live.oos)text=text.replace('{ok}','{oos}');else if(cell.live.prio&&cell.live.prio[8]!==undefined&&cell.live.prio[8]!==null)text=text.replace('{ok}','{overridden}');}
   if(!force&&text===old)continue;c[3]=text;el.textContent=text;el.className='v'+(text.includes('{overridden}')?' ov':text.includes('{oos}')?' oos':'');}
 }

 // The bar at the bottom: the path of the block under the mouse, or both ends of the link.
 const escape_=t=>t.replace(/[^A-Za-z0-9_]/g,c=>'$'+c.charCodeAt(0).toString(16).padStart(2,'0')).replace(/^\d/,c=>'$'+c.charCodeAt(0).toString(16));
 function hint(e){
  const at=e?.target.closest?.('#canvas')&&e.target.closest('.wire,.knob,.blk'),box=$('hint');let text='';
  if(at?.says)text=at.says;else if(at?.dataset?.id){const n=node(at.dataset.id);if(n)text=chain(n.id).slice(2).map(o=>'/'+escape_(o.label)).join('')+(n.b?' h:'+(+n.id.slice(1)).toString(16):'')+' ['+(n.b?def(n.b).label:n.id==='manager'?'Irm Control Manager':'Irm Folder')+']';}
  if(box.textContent!==text)box.textContent=text;
 }

 function overview(){
  const box=$('overview');box.hidden=!st.panes.overview||st.view!=='sheet'||small();if(box.hidden)return;const s=$('scroll'),[w,hh]=size,k=Math.min(1/12,s.clientWidth*.4/w,s.clientHeight*.6/hh),svg=box.firstElementChild;
  svg.setAttribute('viewBox',`0 0 ${w} ${hh}`);svg.setAttribute('width',Math.round(w*k));svg.setAttribute('height',Math.round(hh*k));
  svg.replaceChildren(make('rect',{x:s.scrollLeft/st.zoom,y:s.scrollTop/st.zoom,width:Math.min(w,s.clientWidth/st.zoom),height:Math.min(hh,s.clientHeight/st.zoom),class:'seen'}),...wires.map(x=>make('path',{d:'M'+(routes.get(x.id)||[[0,0]]).map(p=>p.join(' ')).join('L'),class:'ow'})),...[...geo.values()].map(g=>make('rect',{x:g.x,y:g.y,width:g.w,height:g.h,class:g.text?'ot':'ob'})));
 }
 function setZoom(z,center){const s=$('scroll'),old=st.zoom,[cx,cy]=center||[s.clientWidth/2,s.clientHeight/2];st.zoom=Math.max(0.3,Math.min(2,Math.abs(z-1)<0.06?1:z));const x=(s.scrollLeft+cx)/old,y=(s.scrollTop+cy)/old;layout();s.scrollLeft=x*st.zoom-cx;s.scrollTop=y*st.zoom-cy;overview();save();}
 function fit(){let w=0,hh=0;for(const g of geo.values()){w=Math.max(w,g.x+g.w+30);hh=Math.max(hh,g.y+g.h+30);}if(!w)return;const s=$('scroll');setZoom(Math.min(1,s.clientWidth/w,s.clientHeight/hh));s.scrollLeft=s.scrollTop=0;}
 const point=e=>{const r=$('canvas').getBoundingClientRect();return [(e.clientX-r.left)/st.zoom,(e.clientY-r.top)/st.zoom];};

 // Mouse and touch on the sheet: select, move, draw links, frame a group. Ctrl, Shift or the Mac's Cmd key adds to the selection or takes away from it, anywhere on a block. On a Mac, Ctrl+click is the right-click.
 const MAC=/^(Mac|iPhone|iPad)/.test(navigator.platform||''),adds=e=>e.shiftKey||e.metaKey||(e.ctrlKey&&!MAC);
 function sheetInput(){
  const s=$('scroll'),canvas=$('canvas');
  on(s,'scroll',()=>{overview();},{passive:true});on(document,'pointerover',e=>{if(e.pointerType==='mouse')hint(e);});
  on(s,'wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();const r=s.getBoundingClientRect();setZoom(st.zoom*(e.deltaY<0?1.12:1/1.12),[e.clientX-r.left,e.clientY-r.top]);}},{passive:false});
  on(canvas,'pointerdown',e=>{
   if(shut(st.sheet))return;
   if(e.button===1){e.preventDefault();pan(e);return;}if(e.button)return;
   if(MAC&&e.ctrlKey)return;const knob=e.target.closest('.knob'),wire=e.target.closest('.wire'),el=e.target.closest('.blk'),row=e.target.closest('[data-slot]'),grip=e.target.closest('.grip'),add=adds(e);
   if(grip){stretch(e,grip.dataset.id,grip.dataset.side);return;}if(knob){clickKnob(knob,e);return;}
   if(wire){const l=wire.wire;if(!add){st.sel.clear();st.wires=[l];}else st.wires=lit(l)?st.wires.filter(w=>!same(w,l)):[...st.wires,l];paint();canvas.focus({preventScroll:true});return;}
   if(!el){if(e.pointerType!=='touch')frame(e);else{st.sel.clear();st.wires=[];paint();}return;}
   const id=el.dataset.id,touch=e.pointerType==='touch',was=st.sel.has(id);
   if(add){if(!was){st.sel.add(id);paint();}move(e,id,was,true);return;}
   if(row&&(!touch||was)){if(!was)pickOne(id,e);drawLink(e,row,was);return;}
   if(!was)pickOne(id,e);if(touch&&!was)return;move(e,id,was);
  });
  on(canvas,'dblclick',e=>{const el=e.target.closest('.blk'),b=el&&blockOf(st.p,el.dataset.id);if(b)openBlock(b);});
  on(canvas,'contextmenu',e=>{
   e.preventDefault();const el=e.target.closest('.blk'),wire=e.target.closest('.wire');if(shut(st.sheet)){if(el)nodeMenu(el.dataset.id,e.clientX,e.clientY,el);else sheetMenu(e.clientX,e.clientY);return;}
   const knob=e.target.closest('.knob');if(knob){
    const cut=list=>dropLinks(l=>list.some(k=>k.l&&same(k.l,l))),of=k=>{const o=blockOf(st.p,k.other[0]);return {name:title(o.sheet)+' / '+o.name,go:{label:'Go To '+o.name,run:()=>jump(k)}};};
    menu(e.clientX,e.clientY,knob.others.length===1?[{head:'Link with '+of(knob.others[0]).name},of(knob.others[0]).go,{label:'Delete Link',icon:'delete',run:()=>cut(knob.others)}]:[{head:plural(knob.others.length,'link')},...knob.others.map(k=>({label:of(k).name,sub:[of(k).go,{label:'Delete Link',icon:'delete',run:()=>cut([k])}]})),'-',{label:'Delete Links',icon:'delete',run:()=>cut(knob.others)}]);return;}
   if(wire&&st.wires.length>1&&lit(wire.wire)){menu(e.clientX,e.clientY,[{head:plural(st.wires.length,'link')},{label:'Delete Links',icon:'delete',run:()=>dropLinks(lit)}]);return;}
   if(wire){st.wires=[wire.wire];st.sel.clear();paint();const l=wire.wire,a=blockOf(st.p,l.from[0]),b=blockOf(st.p,l.to[0]);menu(e.clientX,e.clientY,[{head:a.name+' '+slotOf(def(a),l.from[1]).label+' to '+b.name+' '+slotOf(def(b),l.to[1]).label},{label:'Go To '+a.name,run:()=>show_(a.sheet,a.id)},{label:'Go To '+b.name,run:()=>show_(b.sheet,b.id)},{label:'Delete Link',icon:'delete',key:'Delete',run:removeSelected}]);return;}
   if(el){const b=blockOf(st.p,el.dataset.id);if(!st.sel.has(b.id))pickOne(b.id);nodeMenu(b.id,e.clientX,e.clientY,el,{at:def(b).folder?null:point(e).map(v=>Math.floor(v/G)*G)});return;}
   sheetMenu(e.clientX,e.clientY,point(e).map(v=>Math.floor(v/G)*G));
  });
  on(canvas,'keydown',e=>{
   if(shut(st.sheet))return;const el=document.activeElement.closest?.('.blk'),b=el&&blockOf(st.p,el.dataset.id),knob=document.activeElement.closest?.('.knob');
   if(knob&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const r=knob.getBoundingClientRect();clickKnob(knob,{clientX:r.left,clientY:r.bottom});return;}
   const step={ArrowLeft:[-G,0],ArrowRight:[G,0],ArrowUp:[0,-G],ArrowDown:[0,G]}[e.key];
   if(step&&!e.ctrlKey&&!e.metaKey){if(b&&!st.sel.size)pickOne(b.id);const list=selected();if(!list.length)return;e.preventDefault();const dx=Math.max(step[0],-Math.min(...list.map(x=>x.x))),dy=Math.max(step[1],-Math.min(...list.map(x=>x.y)));edit(p=>{for(const x of list){const y=blockOf(p,x.id);y.x+=dx;y.y+=dy;}});}
   else if(!b)return;else if(e.key==='Enter'){e.preventDefault();openBlock(b);}else if(e.key===' '){e.preventDefault();if(st.sel.has(b.id)&&st.holding)st.sel.delete(b.id);else st.sel.add(b.id);st.holding=st.sel.size>0;paint();}
   else if(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey)){e.preventDefault();if(!st.sel.has(b.id))pickOne(b.id);const r=el.getBoundingClientRect();nodeMenu(b.id,r.left+30,r.top+30,el);}
  });
  on(canvas,'focusin',e=>{const el=e.target.closest('.blk');if(el&&!drawing&&!(st.holding&&st.sel.size)&&!shut(st.sheet)&&e.target.matches(':focus-visible')&&!st.sel.has(el.dataset.id)){pickOne(el.dataset.id);reveal(el.dataset.id);}});
  on($('overview'),'pointerdown',e=>{const svg=$('overview').firstElementChild,to=x=>{const r=svg.getBoundingClientRect();s.scrollLeft=(x.clientX-r.left)/r.width*size[0]*st.zoom-s.clientWidth/2;s.scrollTop=(x.clientY-r.top)/r.height*size[1]*st.zoom-s.clientHeight/2;};e.preventDefault();to(e);track(e,to);});
  new ResizeObserver(()=>layout()).observe($('sheet-view'));
 }
 // A selected block shows a handle on each side of its title. Dragging one makes the block wider or narrower.
 function grips(){
  const list=[];if(!shut(st.sheet))for(const id of st.sel){const g=geo.get(id);if(!g||g.text)continue;for(const side of ['in','out']){const el=h('i',{class:'grip '+side,'data-id':id,'data-side':side});put(el,{x:side==='in'?g.x:g.x+g.w,y:g.y});list.push(el);}}
  $('grips').replaceChildren(...list);
 }
 const NARROW=6*G,WIDE=40*G;
 function stretch(e,id,side){
  e.preventDefault();const g=geo.get(id),el=[...$('blocks').children].find(n=>n.dataset.id===id),[x0]=point(e),x1=g.x,w1=g.w;
  track(e,m=>{edge(m);const d=Math.round((point(m)[0]-x0)/G)*G;if(side==='out')g.w=Math.max(NARROW,Math.min(WIDE,w1+d));else{g.x=Math.max(0,x1+w1-WIDE,Math.min(x1+w1-NARROW,x1+d));g.w=x1+w1-g.x;}put(el,g);el.style.width=g.w+'px';drawWires(true);grips();overview();},
  (u,cancel)=>{const {x,w}=g;if(cancel||(x===x1&&w===w1)){renderSheet();return;}edit(p=>{const b=blockOf(p,id);b.x=x;if(w===W)delete b.w;else b.w=w;});});
 }
 function pickOne(id){st.holding=false;st.sel=new Set([id]);st.wires=[];paint();}
 // Follows the mouse until the button is up. Escape cancels; other keys and the right-click menu wait until then.
 function track(e,move,end=()=>{}){
  const m=x=>{if(x.pointerId===e.pointerId)move(x);},u=x=>{if(x.pointerId===e.pointerId)stop(x,x.type==='pointercancel');},
   k=x=>{if(/^(Control|Shift|Alt|Meta)$/.test(x.key))return;x.preventDefault();x.stopPropagation();if(x.key==='Escape')stop(x,true);},c=x=>{x.preventDefault();x.stopPropagation();},
   list=[['pointermove',m],['pointerup',u],['pointercancel',u],['keydown',k,true],['contextmenu',c,true]],stop=(x,off)=>{for(const l of list)removeEventListener(...l);end(x,off);};
  for(const l of list)addEventListener(...l);
 }
 function pan(e){const s=$('scroll'),x=s.scrollLeft+e.clientX,y=s.scrollTop+e.clientY;track(e,m=>{s.scrollLeft=x-m.clientX;s.scrollTop=y-m.clientY;});}
 function edge(e){const s=$('scroll'),r=s.getBoundingClientRect(),near=26;if(e.clientX>r.right-near)s.scrollLeft+=12;else if(e.clientX<r.left+near)s.scrollLeft-=12;if(e.clientY>r.bottom-near)s.scrollTop+=12;else if(e.clientY<r.top+near)s.scrollTop-=12;}
 function move(e,id,was,add){
  const [x0,y0]=point(e),start=new Map(selected().map(b=>[b.id,[b.x,b.y]])),minX=Math.min(...[...start.values()].map(v=>v[0])),minY=Math.min(...[...start.values()].map(v=>v[1]));let dx=0,dy=0,moved=false;
  track(e,m=>{const [x,y]=point(m);if(!moved&&Math.hypot(x-x0,y-y0)<4)return;moved=true;edge(m);const nx=Math.max(-minX,Math.round((x-x0)/G)*G),ny=Math.max(-minY,Math.round((y-y0)/G)*G);if(nx===dx&&ny===dy)return;dx=nx;dy=ny;
   for(const [k,[a,b]]of start){const g=geo.get(k),el=[...$('blocks').children].find(n=>n.dataset.id===k);g.x=a+dx;g.y=b+dy;put(el,g);}drawWires(true);grips();overview();},
  (u,cancel)=>{if(cancel){renderSheet();return;}if(!moved){if(add){if(was){st.sel.delete(id);paint();}}else if(was&&(st.sel.size>1||st.wires.length))pickOne(id);return;}if(!dx&&!dy){renderSheet();return;}edit(p=>{for(const [k,[a,b]]of start){const x=blockOf(p,k);x.x=a+dx;x.y=b+dy;}});});
 }
 function frame(e){
  const [x0,y0]=point(e),keep=adds(e)?new Set(st.sel):new Set(),box=$('frame');st.sel=new Set(keep);if(!adds(e))st.wires=[];paint();$('canvas').focus({preventScroll:true});
  track(e,m=>{edge(m);const [x,y]=point(m),a=Math.min(x,x0),b=Math.min(y,y0),w=Math.abs(x-x0),hh=Math.abs(y-y0);box.hidden=false;box.style.left=a+'px';box.style.top=b+'px';box.style.width=w+'px';box.style.height=hh+'px';st.sel=new Set(keep);for(const [id,g]of geo)if(g.x<a+w&&g.x+g.w>a&&g.y<b+hh&&g.y+g.h>b)st.sel.add(id);for(const el of $('blocks').children)el.classList.toggle('sel',st.sel.has(el.dataset.id));paintWires();grips();},(u,cancel)=>{box.hidden=true;if(cancel)st.sel=new Set(keep);paint();renderNav();});
 }
 function drawLink(e,row,was){
  const key=row.dataset.slot,from=ends.get(key),[x1,y1]=spot(from,from.side),line=$('rubber'),start=point(e);let live=false,over=null;
  const target=m=>document.elementFromPoint(m.clientX,m.clientY)?.closest?.('.blk');
  const mark=el=>{if(over!==el){over?.classList.remove('over');over=el;over?.classList.add('over');}};
  track(e,m=>{const [x,y]=point(m);if(!live&&Math.hypot(x-start[0],y-start[1])<5)return;live=true;edge(m);line.removeAttribute('hidden');line.setAttribute('d',`M${x1} ${y1}L${x} ${y}`);const el=document.elementFromPoint(m.clientX,m.clientY),r=el?.closest?.('[data-slot]'),b=target(m);mark(r&&r!==row?r:b&&b.dataset.id!==from.host?b:null);},
  (u,cancel)=>{line.setAttribute('hidden','');mark(null);if(!live&&!cancel&&was&&(st.sel.size>1||st.wires.length))pickOne(from.host);if(!live||cancel)return;const el=document.elementFromPoint(u.clientX,u.clientY),r=el?.closest?.('[data-slot]'),b=target(u);
   if(!b||b.dataset.id===from.host||!blockOf(st.p,b.dataset.id))return;const a=key.split('.');
   if(r){const other=ends.get(r.dataset.slot);if(other.side===from.side){toast(from.side==='out'?'Drop the link on an input.':'Drop the link on an output.',true);return;}const c=r.dataset.slot.split('.');if(from.side==='out')link(a,c);else link(c,a);return;}
   const host=blockOf(st.p,from.host),other=blockOf(st.p,b.dataset.id);if(from.side==='out')linkDialog(host,other,{out:a[1]});else linkDialog(other,host,{in:a[1]});});
 }

 const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],two=n=>String(n).padStart(2,'0');
 const clockText=t=>{const d=new Date(t),hh=d.getUTCHours();return DAYS[d.getUTCDay()]+' '+(hh%12||12)+':'+two(d.getUTCMinutes())+':'+two(d.getUTCSeconds())+(hh<12?' AM':' PM');};
 const stamp=t=>new Date(t).toISOString().slice(0,10)+', '+clockText(t);
 const duration=s=>{const hh=Math.floor(s/3600),m=Math.floor(s/60)%60;return (hh?hh+' h ':'')+m+' min '+Math.floor(s%60)+' s';};
 async function setClock(){const input=h('input',{type:'datetime-local',id:'ask-clock',step:60});input.value=new Date(ctl.clock).toISOString().slice(0,16);const ok=await dialog({title:'Set Controller Clock',body:[h('label',{for:'ask-clock'},'Date and time in the controller'),input],focus:input});if(ok&&input.value){const t=Date.parse(input.value+':00Z');if(Number.isFinite(t)){ctl.clock=t;tick(true);}}}

 // ---- Files ----
 function saveCopy(){const blob=new Blob([JSON.stringify(st.p,null,1)],{type:'application/json'}),a=h('a',{href:URL.createObjectURL(blob),download:(st.p.title.replace(/[^\w -]+/g,'').trim().replace(/\s+/g,'-').toLowerCase()||'irm-program')+'.irm-sim.json'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Saved as '+a.download);}
 async function openFile(e){const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>2e6){toast(LIB.messages.badFile,true);return;}let program;try{program=SimEngine.sanitize(LIB,JSON.parse(await f.text()));}catch{toast(LIB.messages.badFile,true);return;}replace('Open A Copy',()=>{open(program);toast(program.title+' opened. Teach it to run it.');});}

 // ---- Quick search: blocks in the program, palette blocks and help pages ----
 const plain=t=>t.toLowerCase().replace(/[^a-z0-9]/g,'');
 function find(){
  const box=$('found'),q=plain($('find').value);if(!q){box.hidden=true;return;}const hits=[];
  for(const b of st.p.blocks)if(!def(b).textBlock&&plain(b.name).includes(q))hits.push([plain(b.name)===q?-1:plain(b.name).startsWith(q)?0:2,blockIcon(b),b.name,title(b.sheet),()=>show_(b.sheet,b.id)]);
  for(const id of ['manager','device',ROOT,...IrmMenus.STATION.map(d=>d.id),...LIB.sheets.map(s=>s.id),...IrmMenus.deviceOf(st.p.model).map(d=>d.id),...points().map(p=>p.id)]){const n=node(id);if(plain(n.label).includes(q))hits.push([plain(n.label)===q?-0.8:plain(n.label).startsWith(q)?0.5:2.5,n.art(),n.label,n.p?'Points':'Nav tree',()=>openNode(n)]);}
  for(const m of IrmModels.presets)if(plain(m.label).includes(q)||(q.length>2&&('presetpoints'.startsWith(q)||'onboardio'.startsWith(q)))||plain(m.model).includes(q))hits.push([2.8,icon('onboard'),m.label,'Palette',()=>openPalette(ONBOARD)]);
  for(const m of IrmPrograms.presets)if(plain(m.label).includes(q)||plain('preset programs '+m.about).includes(q))hits.push([plain(m.label).startsWith(q)?-0.6:plain(m.label).includes(q)?1.5:3.5,icon('folder'),m.label,'Preset Programs',()=>openPrograms(m.id)]);
  for(const [cat,types]of LIB.palette)for(const t of types||[cat]){const d=LIB.blocks[t],label=d?.label||IrmHelp.later[t][0];if(plain(t).includes(q)||plain(label).includes(q))hits.push([plain(t)===q||plain(label)===q?-0.5:plain(t).startsWith(q)?1:3,d?d.folder?icon(folderArt(d)):badge(d.icon):badge('text','off'),label,'Block and Help page',()=>{if(types)openPalette(cat,t);openHelp(t);},t]);}
  for(const [id,label,text]of IrmHelp.topics)if(plain(label+text.join(' ')).includes(q))hits.push([plain(label).startsWith(q)?-0.7:plain(label).includes(q)?0.7:4,icon('help'),label,'Help',()=>openHelp('#'+id)]);
  if(q.length>3)for(const [t,page]of Object.entries(IrmHelp.pages)){const d=LIB.blocks[t];if(d&&!hits.some(x=>x[5]===t)&&plain([d.help,...page[1],page[2]||''].join(' ')).includes(q))hits.push([5,d.folder?icon(folderArt(d)):badge(d.icon),d.label,'In its Help page',()=>openHelp(t),t]);}
  hits.sort((a,b)=>a[0]-b[0]);box.replaceChildren(...(hits.length?hits.slice(0,12).map((x,k)=>h('button',{type:'button',role:'option','aria-selected':String(!k),class:k?'':'on',onclick:()=>{box.hidden=true;$('find').value='';x[4]();}},x[1],h('span',{},x[2]),h('span',{class:'dim'},x[3]))):[h('p',{class:'dim'},'Nothing found. Try a block name such as Pid or TimeDelay.')]));box.hidden=false;
 }
 function findKeys(e){const list=[...$('found').querySelectorAll('button')],k=list.findIndex(b=>b.classList.contains('on'));if(e.key==='Enter'){list[Math.max(0,k)]?.click();}else if(e.key==='Escape'){$('found').hidden=true;e.target.value='';}else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&list.length){e.preventDefault();list[k]?.classList.remove('on');const n=list[(k+(e.key==='ArrowDown'?1:-1)+list.length)%list.length];n.classList.add('on');n.scrollIntoView({block:'nearest'});}}

 // ---- The keyboard anywhere on the page ----
 on(document,'keydown',e=>{
  if($('dialog').open||!$('menu').hidden)return;const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&e.target.type!=='checkbox'&&e.target.type!=='range',mod=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
  if(e.key==='F1'){e.preventDefault();openHelp(helpOn());return;}
  if(mod&&k==='f'){e.preventDefault();$('find').focus();return;}if(mod&&k==='s'){e.preventDefault();if(IrmViews.dirty())IrmViews.save();else saveCopy();return;}
  if(typing)return;
  const run=mod?{z:e.shiftKey?redo:undo,y:redo,c:()=>copy(),x:cut,v:()=>paste(),d:()=>duplicate(),a:selectAll,r:st.view==='sheet'&&!e.shiftKey&&selected().length===1?()=>rename(selected()[0]):null,'=':()=>setZoom(st.zoom*1.2),'+':()=>setZoom(st.zoom*1.2),'-':()=>setZoom(st.zoom/1.2),0:()=>setZoom(1)}[k]:{delete:removeSelected,backspace:removeSelected,f2:()=>{const b=selected()[0];if(b)rename(b);},escape:()=>{st.holding=false;st.sel.clear();st.wires=[];paint();}}[k];
  if(run&&(st.view==='sheet'||['z','y'].includes(k))){if(mod&&k==='c'&&String(getSelection()))return;e.preventDefault();run();}
 });

 // ---- Drawing the page ----
 function tools_(){for(const t of tools)if(t){const b=$('toolbar').querySelector('[data-tool="'+t[0]+'"]');if(/^zoom|^unlink|^overview/.test(t[0]))b.hidden=st.view!=='sheet';if(t[3])b.disabled=!t[3]();if(t[4])b.setAttribute('aria-pressed',String(t[4]()));}}
 // Nothing was taught yet: the tool can’t compare the two programs. After Clear Controller it knows that the controller is empty.
 const emptyState=()=>st.taughtAt?'Controller is empty':'Unknown';
 function status(){
  const n=st.diff.changed.size,m=st.diff.removed,box=$('state'),empty=!ctl.program.blocks.length,text=empty?emptyState():inSync()?'Device online, In Sync':'Out Of Sync: '+[n?plural(n,'block')+' changed':'',m?plural(m,'block')+' deleted':''].filter(Boolean).join(', ');
  if(box.dataset.text!==text+inSync()){box.dataset.text=text+inSync();box.replaceChildren(!empty&&inSync()?icon('check'):warn('sync'),text);box.className=!empty&&inSync()?'good':'out';box.title=empty?'There is no program in the controller. Right-click IRM Program in the Nav tree, Actions, Teach To Controller.':'';}
  $('teach-mode').value=st.p.teach||'demand';$('saved').textContent=storage?used?'Saved in this browser':'':'This browser blocks saving. Use File, Save A Copy.';$('program-name').textContent=st.p.title;
 }
 const VIEW={sheet:'Irm Wiresheet',points:'Hon Bacnet Point Manager',terminals:'Terminal Assignment View',prop:'AX Property Sheet',note:'AX Property Sheet'};
 function locator(){
  $('locator').replaceChildren(...chain(here()).map(n=>h(n.kind==='plain'||n.kind==='network'?'span':'button',n.kind==='plain'||n.kind==='network'?{}:{type:'button',onclick:()=>openNode(n)},n.label)));$('locator').scrollLeft=1e4;$('view').querySelector('span').textContent=VIEW[st.view];
 }
 // The tabs above the sheet, one for each open page.
 function drawPages(){
  keepPage();$('pages').replaceChildren(...st.pages.map((q,k)=>{const n=node(q.view==='sheet'?q.sheet:q.view==='points'?q.focus||'points':q.view==='terminals'?'device':q.focus==='notify'?'alarms':q.focus),b=h('button',{type:'button',class:'doc-tab',role:'tab','aria-selected':String(k===st.page),tabindex:k===st.page?0:-1,title:chain(n.id).slice(4).map(o=>o.label).join(' / ')+', '+VIEW[q.view],onclick:()=>toPage(k)},n.art(),h('span',{},n.label));
   on(b,'contextmenu',e=>{e.preventDefault();menu(e.clientX,e.clientY,pageItems(k),b);});on(b,'mousedown',e=>{if(e.button===1)e.preventDefault();});on(b,'auxclick',e=>{if(e.button===1)closePage(k);});return b;}));
  $('close-tab').disabled=st.pages.length<2;$('pages').children[st.page].scrollIntoView({block:'nearest',inline:'nearest'});
 }
 function render(){
  const flat=st.view!=='sheet';$('sheet-view').hidden=flat;document.querySelector('.state-row').hidden=flat;$('prop').hidden=!flat;$('sheet-tab').textContent=!flat?'Wire Sheet':st.view==='prop'||st.view==='note'?'Property Sheet':st.view==='points'?'Bacnet Point Manager':'Terminal Assignment';
  for(const [name,view]of [['Wire Sheet','sheet'],['Manager','points']])$('menubar').querySelector('[data-menu="'+name+'"]').hidden=st.view!==view;
  drawPages();locator();renderNav();if(flat)IrmViews.render(IrmViews.dirty());else{const at=st.scroll[st.sheet]||[0,0],s=$('scroll'),key=st.pages[st.page].id+st.sheet,moved=s.dataset.sheet!==key;renderSheet();if(moved){s.dataset.sheet=key;s.scrollLeft=at[0];s.scrollTop=at[1];overview();}}
  tools_();status();IrmPanel.render();
 }
 const refresh=()=>{if(st.view!=='sheet'&&!IrmViews.dirty())IrmViews.render(true);};

 // ---- Running ----
 function toggleRun(){st.run=!st.run;IrmPanel.render();}
 let last=performance.now(),owed=0;
 function tick(now){
  const t=performance.now();owed+=st.run?(t-last)/1000*st.speed/LIB.cycle:0;last=t;let n=Math.min(Math.floor(owed),st.speed*8);if(owed-n>st.speed*8)owed=n;owed-=n;if(now===true&&!n&&st.run)n=1;
  for(let k=0;k<n;k++){ctl.step();station.tick(points());}
  if(!n&&now!==true)return;
  if(st.view==='sheet')values();else IrmViews.tick();IrmPanel.live();
 }

 const showTab=tab=>{st.tab=tab;IrmPanel.render();save();},openHelp=page=>{st.help=page;st.tab='help';if(!st.panes.practice){st.panes.practice=true;layoutPanes();}IrmPanel.render();$('panel').scrollTop=0;if(small())phone('tool');};
 const shared={st,ctl,bench,station,LIB,h,$,icon,artOf,badge,get,params,def,edit,inSync,openHelp,toggleRun,setClock,tick:()=>tick(true),save,show:show_,visit,clockText,stamp,duration,blockIcon,folderArt,toast,dialog,ask,device,openPalette,menuOf:(id,x,y)=>nodeMenu(id,x,y,null,{tree:true}),removePoints,actions:p=>IrmViews.actions(p),valueText:(p,v)=>IrmViews.value(p,v),wrote:(p,text)=>{if(p)IrmViews.wrote(p,text);else{IrmPanel.render();refresh();}}};
 IrmViews.start(shared);IrmPanel.start(shared);

 // ---- Start ----
 buildChrome();sheetInput();treeKeys($('nav-tree'));treeKeys($('palette-tree'));renderPalette();
 const old=restore();let opened=false;
 if(old?.program)try{
  const p=SimEngine.sanitize(LIB,old.program),taught=old.taught?.blocks?.length?SimEngine.sanitize(LIB,{...old.taught,tool:LIB.id}):null,v=old.view||{};
  for(const k of Object.keys(st.panes))if(typeof v.panes?.[k]==='boolean')st.panes[k]=v.panes[k];if(['help','points'].includes(v.tab))st.tab=v.tab;if(v.tool==='points')st.tab='points';st.files=readFiles(old.files);st.marks=readMarks(old.marks);if(Array.isArray(v.jars)){st.jars=Object.keys(jars()).filter(j=>v.jars.includes(j));st.jar=st.jars.includes(v.jar)?v.jar:st.jars[0]||'';}else if(v.jar==='presets')st.jar='presets';renderPalette();
  used=true;open(p,{taught,keep:true});for(const [id,pv]of Array.isArray(old.values)?old.values.slice(0,400):[]){const c=ctl.cells.get(id);if(c&&VALUE.test(c.block.type)&&typeof pv==='number'&&Number.isFinite(pv))c.live.pv=pv;}st.mine=old.mine!==false;bench.load(old.hand);bench.reset();station.load(old.live,points());station.again(points());
  if(old.snap?.program)try{st.snap={program:SimEngine.sanitize(LIB,old.snap.program),at:+old.snap.at||ctl.clock};}catch{}
  // Older saves had one page.
  const pages=(Array.isArray(v.pages)?v.pages.slice(0,60):[{sheet:v.sheet,view:'sheet',focus:'',zoom:v.zoom}]).map(q=>({id:++pageId,sheet:title(q?.sheet)?q.sheet:'periodic',view:Object.hasOwn(VIEW,q?.view)?q.view:'sheet',focus:typeof q?.focus==='string'?q.focus:'',zoom:q?.zoom>=0.3&&q.zoom<=2?q.zoom:1,scroll:{},trail:[],at:-1,sel:new Set()})).filter(q=>stands(q)&&(q.view!=='note'||q.focus==='notify'||!!IrmMenus.noteOf(q.focus)));
  if(pages.length){st.pages=pages;const k=Math.max(0,Math.min(pages.length-1,Math.round(v.page)||0));st.page=k;for(const f of PAGE)st[f]=pages[k][f];grow(here());remember();}
  opened=true;
 }catch{opened=false;}
 if(!opened)open(IrmPrograms.empty());
 layoutPanes();phone('sheet');render();
 setInterval(tick,250);ready=true;on(window,'pagehide',()=>{if(waiting)try{localStorage.setItem(KEY,record());}catch{}});
})();

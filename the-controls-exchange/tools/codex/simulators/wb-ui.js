// The window of the simulators that look like Niagara Workbench: Nav tree, palette, tabs, wire sheet, clipboard, undo, search, files and saved work.
// A tool gives its library, its tree, menus, toolbar, palettes, views and side tabs. See spy-ui.js for the first one.
// A tool must return: lib, key (storage), ext (file), top and home (tree ids), sheetHome, sheetView, look {G,W,exec}, tabs, jars, menubar, tools, viewItems(n),
// views {id:{label,node,render,dirty,save,tick}}, node(id), kids(n), openNode(n,ctrl), menu(n,o), record(), restore(), empty(), fresh(), openBlock(b),
// typeLabel(b), blockIcon(b,cls), typeIcon(type), text(b,slot,still), status(), side(), tick(dt), find(push), findHint.
// It may add: caption(), locked(), changed(), opened(), compare(), block(b), mark(b), negated(b,slot), fill, added, afterAdd, copied, pasted, removed, linked, drop, refused.
const Workbench=make=>{
 const {clone,blockOf,rows,slotOf,show,showParam,inside}=SimEngine,{make:draw,badge,warn}=SimIcons,{$,on,h,icon,plural,small,natural,toast,dialog,ask,menu,closeMenu,treeRow,fillTree,plain}=Wb;
 const THEME='controls-exchange-theme-v1',VERSION=1;
 // Each tab above the wire sheet is a page with its own place, history, zoom and selection. The open page lives in `st` itself.
 const PAGE=['sheet','view','focus','zoom','scroll','trail','at','sel'];
 const st={p:null,past:[],next:[],sheet:'',view:'sheet',focus:'',sel:new Set(),wire:null,mark:null,clip:null,zoom:1,scroll:{},at:-1,trail:[],pages:[{id:1}],page:0,jar:'',tab:'io',help:'',root:'',nav:new Set(),pal:new Set(),panes:{nav:true,palette:true,practice:true,overview:true},faults:new Map(),mine:false};
 const wb={st};let T=null;
 const def=b=>T.lib.blocks[b.type],isSheet=id=>T.lib.sheets.some(s=>s.id===id),isText=b=>!!def(b).textBlock;
 const title=id=>T.lib.sheets.find(s=>s.id===id)?.label||(def(blockOf(st.p,id)||{type:''})?.folder?blockOf(st.p,id).name:'');
 const get=(b,id)=>Object.hasOwn(b.params,id)?b.params[id]:slotOf(def(b),id)?.def;
 const params=b=>{const p={};for(const s of def(b).slots)if(s.k==='par')p[s.id]=get(b,s.id);return p;};
 const look=()=>T.look;

 // ---- Saved work: this browser only. Opening the page writes nothing: `used` turns on with the visitor's first change. ----
 let saveTimer=0,storage=true,ready=false,used=false,waiting=false;
 const record=()=>{keepPage();return JSON.stringify({v:VERSION,mine:st.mine,program:st.p,tool:T.record?.(),view:{pages:st.pages.map(({sheet,view,focus,zoom})=>({sheet,view,focus,zoom})),page:st.page,tab:st.tab,jar:st.jar,panes:st.panes}});};
 const store=()=>{try{localStorage.setItem(T.key,record());storage=true;}catch{storage=false;}};
 function save(){if(!ready)return;used=waiting=true;clearTimeout(saveTimer);saveTimer=setTimeout(()=>{waiting=false;store();status();},300);}
 function erase(){return replace('Erase Saved Work',()=>{T.erase?.();open(T.empty());st.tab=T.tabs[0][0];clearTimeout(saveTimer);used=waiting=false;try{localStorage.removeItem(T.key);}catch{}render();toast('Your saved work is gone from this browser.');},'This removes your program and the simulator’s settings from this browser. Save a copy first if you want to keep it.','Erase');}
 function restore(){try{return JSON.parse(localStorage.getItem(T.key)||'null');}catch{return null;}}

 // ---- Changing the program ----
 // layout: only the place of a block changes, which stays possible while a tool runs its program.
 function edit(fn,{layout=false,free=false}={}){
  const why=!layout&&!free&&T.locked?.();if(why){toast(why,true);return false;}
  const before=JSON.stringify(st.p);
  try{fn(st.p);}catch(e){st.p=JSON.parse(before);toast(e.message,true);return false;}
  if(JSON.stringify(st.p)===before)return true;
  st.past.push(before);if(st.past.length>80)st.past.shift();st.next=[];st.mine=true;changed(layout);return true;
 }
 const viewOf=q=>T.views[q.view];
 const stands=q=>q.view==='sheet'?!!title(q.sheet):!!viewOf(q)&&!!node(viewOf(q).node(q.focus));
 function changed(layout=false){
  for(const id of [...st.sel])if(!blockOf(st.p,id))st.sel.delete(id);
  if(st.wire&&!st.p.links.some(l=>same(l,st.wire)))st.wire=null;
  if(st.mark&&!blockOf(st.p,st.mark))st.mark=null;if(st.root&&!node(st.root))st.root='';
  if(!title(st.sheet))st.sheet=T.home;if(!stands(st)){viewOf(st)?.drop?.();st.view='sheet';st.focus='';}
  const now=st.pages[st.page];st.pages=st.pages.filter(q=>q===now||stands(q));st.page=st.pages.indexOf(now);for(const q of st.pages)if(q!==now&&!title(q.sheet))q.sheet=T.home;
  T.changed?.(layout);compare();render();save();
 }
 function compare(){st.faults=T.lib.faults?T.lib.faults(st.p):new Map();T.compare?.();}
 const same=(a,b)=>a.from[0]===b.from[0]&&a.from[1]===b.from[1]&&a.to[0]===b.to[0]&&a.to[1]===b.to[1];
 const swap=(from,to)=>{const why=T.locked?.();if(why){toast(why,true);return;}if(!from.length)return;to.push(JSON.stringify(st.p));st.p=JSON.parse(from.pop());changed();};
 const undo=()=>swap(st.past,st.next),redo=()=>swap(st.next,st.past);
 function open(program,{keep=false}={}){
  st.p=program;st.mine=false;st.past=[];st.next=[];st.wire=null;st.mark=null;st.root='';st.pages=[{id:++pageId}];st.page=0;Object.assign(st,{sheet:T.home,view:'sheet',focus:'',scroll:{},trail:[],at:-1,sel:new Set()});
  T.opened?.(keep);remember();compare();render();save();
 }
 async function replace(name,then,text='This replaces the program you have open. Save a copy first if you want to keep it.',yes='Replace'){
  if(st.mine||yes==='Erase'){const go=await dialog({title:name,body:[h('p',{},text)],buttons:[[yes,true],['Save A Copy','save'],['Cancel',false]]});if(go==='save'){saveCopy();return;}if(!go)return;}
  then();
 }

 // ---- Toolbar and panes ----
 const toSearch=()=>{$('find').focus();$('find').select();};
 const canPaste=()=>!!st.clip&&st.view==='sheet'&&!T.locked?.();
 const some=()=>st.sel.size>0&&st.view==='sheet';
 function editItems(){return [{label:'Cut',icon:'cut',key:'Ctrl+X',off:!some(),run:cut},{label:'Copy',icon:'copy',key:'Ctrl+C',off:!some(),run:()=>copy()},{label:'Paste',icon:'paste',key:'Ctrl+V',off:!canPaste(),run:()=>paste()},{label:'Duplicate',icon:'duplicate',key:'Ctrl+D',off:!some(),run:()=>duplicate()},{label:'Delete',icon:'delete',key:'Del',off:!some()&&!st.wire,run:removeSelected}];}
 // The buttons and menus every tool shares. A tool picks from them by name and adds its own.
 const std={
  back:['back','Back',()=>go(-1),()=>st.at>0],forward:['forward','Forward',()=>go(1),()=>st.at<st.trail.length-1],up:['up','Up one level',()=>openNode(node(node(here()).up)),()=>!!node(node(here())?.up)&&node(node(here()).up).kind!=='plain'],
  panes:['panes','Show or hide the side panes',e=>Wb.below(e,windowItems())],home:['home','Home',()=>go_(T.home)],refresh:['refresh','Refresh',()=>render()],
  fresh:['fresh','New program',()=>T.fresh()],open:['open','Open a copy',()=>$('file').click()],save:['save','Save a copy as a file',()=>saveCopy()],
  cut:['cut','Cut',()=>cut(),some],copy:['copy','Copy',()=>copy(),some],paste:['paste','Paste',()=>paste(),canPaste],duplicate:['duplicate','Duplicate',()=>duplicate(),some],delete:['delete','Delete',()=>removeSelected(),()=>some()||(st.view==='sheet'&&!!st.wire)],
  undo:['undo','Undo',undo,()=>st.past.length&&!T.locked?.()],redo:['redo','Redo',redo,()=>st.next.length&&!T.locked?.()],
  zoomin:['zoomin','Zoom in',()=>setZoom(st.zoom*1.2)],zoomout:['zoomout','Zoom out',()=>setZoom(st.zoom/1.2)],zoom:['zoom','Reset zoom',()=>setZoom(1)],unlink:['unlink','Delete links of the selected blocks',()=>unlink(),()=>canUnlink()],overview:['overview','Wire sheet overview',()=>togglePane('overview'),null,()=>st.panes.overview]
 };
 const windowItems=()=>[...[['nav','Nav'],['palette','Palette'],['practice','Simulator'],['overview','Wire Sheet Overview']].map(([id,label])=>({label,checked:st.panes[id],run:()=>togglePane(id)})),'-',{label:'Dark Mode',checked:document.documentElement.dataset.theme==='dark',run:toggleTheme}];
 const menus={
  file:()=>[{label:'New Program…',icon:'fresh',run:()=>T.fresh()},{label:'Open A Copy…',icon:'open',run:()=>$('file').click()},{label:'Save A Copy',icon:'save',key:'Ctrl+S',run:saveCopy},{label:'Rename Program…',run:renameProgram},'-',...pageItems(st.page),'-',{label:'Erase Saved Work…',off:!used,run:erase}],
  edit:()=>[{label:'Undo',icon:'undo',key:'Ctrl+Z',off:!st.past.length||!!T.locked?.(),run:undo},{label:'Redo',icon:'redo',key:'Ctrl+Y',off:!st.next.length||!!T.locked?.(),run:redo},'-',...editItems(),'-',{label:'Select All',key:'Ctrl+A',off:st.view!=='sheet',run:selectAll}],
  search:()=>[{label:'Find A Block Or Help Page',icon:'search',key:'Ctrl+F',run:toSearch}],window:windowItems,
  sheet:()=>[{label:'Zoom In',icon:'zoomin',key:'Ctrl++',run:()=>setZoom(st.zoom*1.2)},{label:'Zoom Out',icon:'zoomout',key:'Ctrl+-',run:()=>setZoom(st.zoom/1.2)},{label:'Reset Zoom',icon:'zoom',key:'Ctrl+0',run:()=>setZoom(1)},{label:'Fit To Window',run:fit},'-',{label:'Delete Links',icon:'unlink',off:!canUnlink(),run:unlink},{label:'Arrange',off:!sheetBlocks(st.sheet).length||st.view!=='sheet',run:arrange},{label:'Reorder…',off:!ordered(st.sheet).length||!!T.locked?.(),run:()=>reorderDialog(st.sheet)}]
 };
 function buildChrome(){
  Wb.menubar(T.menubar);Wb.menuKeys();Wb.longPress('.row,.blk,.wire,#canvas,.doc-tab,[data-menu-row]');
  $('toolbar').append(...T.tools.map(t=>t?h('button',{type:'button',class:'tool','aria-label':t[1],title:t[1],'data-tool':t[0],onclick:t[2]},t[5]?.()||icon(t[0])):h('span',{class:'gap'})));
  for(const b of document.querySelectorAll('[data-close]'))on(b,'click',()=>togglePane(b.dataset.close));
  for(const b of document.querySelectorAll('[data-pane-go]'))on(b,'click',()=>phone(b.dataset.paneGo));
  Wb.splitter($('split-left'),'--left',{size:()=>$('left'),done:layout});Wb.splitter($('split-right'),'--right',{size:()=>$('right'),sign:-1,done:layout});Wb.splitter($('split-nav'),'--nav',{size:()=>$('nav-pane'),vertical:true,min:120,max:()=>innerHeight-340,done:layout});
  on($('theme'),'click',toggleTheme);
  $('palette-pick').replaceChildren(...T.jars.map(j=>h('option',{value:j.id},j.label)));on($('palette-pick'),'change',e=>{showJar(e.target.value);save();});on($('file'),'change',openFile);on($('find'),'input',find);on($('find'),'focus',find);on($('find'),'keydown',findKeys);
  on($('view'),'click',e=>Wb.below(e,T.viewItems(node(here()))));on($('close-tab'),'click',()=>closePage(st.page));
  $('tabs').replaceChildren(...T.tabs.map(([id,label])=>h('button',{type:'button',role:'tab',id:'tab-'+id,'data-tab':id,'aria-controls':'panel',onclick:()=>showTab(id)},label)));
  for(const list of ['tabs','pages'])on($(list),'keydown',e=>{const all=[...$(list).children],k=all.indexOf(document.activeElement);if(k>=0&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){const to=(k+(e.key==='ArrowRight'?1:-1)+all.length)%all.length;all[to].click();$(list).children[to].focus();}});
 }
 function toggleTheme(){const dark=document.documentElement.dataset.theme!=='dark';if(dark)document.documentElement.dataset.theme='dark';else delete document.documentElement.dataset.theme;try{if(dark)localStorage.setItem(THEME,'dark');else localStorage.removeItem(THEME);}catch{}render();}
 function togglePane(id){st.panes[id]=!st.panes[id];layoutPanes();render();save();}
 function layoutPanes(){const a=$('app');a.classList.toggle('no-nav',!st.panes.nav);a.classList.toggle('no-palette',!st.panes.palette);a.classList.toggle('no-left',!st.panes.nav&&!st.panes.palette);a.classList.toggle('no-right',!st.panes.practice);}
 function phone(pane){$('app').dataset.pane=pane;$('app').classList.toggle('on-sheet',pane==='sheet');for(const b of document.querySelectorAll('[data-pane-go]'))b.setAttribute('aria-current',String(b.dataset.paneGo===pane));if(pane==='sheet'){layout();if(!phone.fitted){phone.fitted=true;fit();}}}

 // ---- Moving around. Ctrl+click (Cmd on a Mac) or a middle click opens what it points at in a new tab. ----
 let ctrl=false,pageId=1;for(const t of ['pointerdown','click','dblclick','auxclick','keydown'])on(document,t,e=>{ctrl=t==='auxclick'?e.button===1:(t!=='keydown'||e.key==='Enter')&&(e.ctrlKey||e.metaKey);},true);
 const place=()=>({sheet:st.sheet,view:st.view,focus:st.focus});
 const keepScroll=()=>{if(st.view==='sheet')st.scroll[st.sheet]=[$('scroll').scrollLeft,$('scroll').scrollTop];};
 function keepPage(){for(const k of PAGE)st.pages[st.page][k]=st[k];}
 function newPage(){keepScroll();keepPage();st.pages.splice(++st.page,0,{id:++pageId});Object.assign(st,{scroll:{...st.scroll},trail:[],at:-1,sel:new Set(),wire:null});}
 function loadPage(k){st.page=k;for(const f of PAGE)st[f]=st.pages[k][f];st.wire=null;for(const id of [...st.sel])if(blockOf(st.p,id)?.sheet!==st.sheet)st.sel.delete(id);render();save();}
 function toPage(k){if(k===st.page||!leaveDraft(()=>toPage(k)))return;keepScroll();keepPage();loadPage(k);}
 function closePage(k){
  if(st.pages.length<2)return;if(k===st.page&&!leaveDraft(()=>closePage(k)))return;
  if(k===st.page){st.pages.splice(k,1);loadPage(Math.min(k,st.pages.length-1));}else{st.pages.splice(k,1);if(k<st.page)st.page--;render();save();}
 }
 function closeOthers(k){if(!leaveDraft(()=>closeOthers(k)))return;keepScroll();keepPage();st.pages=[st.pages[k]];loadPage(0);}
 function anotherPage(){if(!leaveDraft(anotherPage))return;newPage();remember();render();save();}
 function pageItems(k){return [{label:'New Tab',run:anotherPage},{label:'Close Tab',off:st.pages.length<2,run:()=>closePage(k)},{label:'Close Other Tabs',off:st.pages.length<2,run:()=>closeOthers(k)}];}
 function remember(){const now=place(),last=st.trail[st.at];if(last&&last.sheet===now.sheet&&last.view===now.view&&last.focus===now.focus)return;st.trail=st.trail.slice(0,st.at+1).slice(-40);st.trail.push(now);st.at=st.trail.length-1;}
 function go(step){const to=st.trail[st.at+step];if(!to||!leaveDraft(()=>go(step)))return;keepScroll();st.at+=step;if(!stands(to)||!title(to.sheet)){go(step);return;}Object.assign(st,to);st.sel=new Set();st.wire=null;render();save();}
 // Open a sheet or folder, and optionally point at one block on it.
 function go_(sheet,block,tab=ctrl){
  if(!leaveDraft(()=>go_(sheet,block,tab)))return;
  ctrl=false;keepScroll();if(tab)newPage();st.sheet=sheet;st.view='sheet';st.focus='';st.sel=new Set(block?[block]:[]);st.wire=null;grow(sheet);
  remember();render();if(block)reveal(block);if(small())phone('sheet');save();
 }
 // Open a view that isn't a wire sheet.
 function visit(view,focus='',tab=ctrl){
  if(!leaveDraft(()=>visit(view,focus,tab)))return;ctrl=false;keepScroll();if(tab)newPage();st.view=view;st.focus=focus;grow(here());remember();render();if(small())phone('sheet');save();
 }
 function openBlock(b){if(isText(b))editText(b);else if(T.openBlock?.(b))return;else if(def(b).folder)go_(b.id);}
 function leaveDraft(then){
  const v=viewOf(st);if(st.view==='sheet'||!v?.dirty?.())return true;
  dialog({title:'Save changes?',body:[h('p',{},'You changed '+(node(here())?.label||'this page')+' but didn’t save it.')],buttons:[['Save','save'],['Don’t Save','drop'],['Cancel',false]]}).then(a=>{if(!a||(a==='save'&&v.save()===false))return;v.drop();then();});return false;
 }
 function reveal(id){
  const g=geo.get(id);if(!g)return;const s=$('scroll'),z=st.zoom;
  if(g.x*z<s.scrollLeft+20||(g.x+g.w)*z>s.scrollLeft+s.clientWidth-20)s.scrollLeft=Math.max(0,(g.x+g.w/2)*z-s.clientWidth/2);
  if(g.y*z<s.scrollTop+20||(g.y+g.h)*z>s.scrollTop+s.clientHeight-20)s.scrollTop=Math.max(0,(g.y+g.h/2)*z-s.clientHeight/2);
 }

 // ---- Every object of the tree: {id, kind, label, art, up, tip, b} ----
 function node(id){
  if(!id)return null;const own=T.node(id);if(own)return {id,...own};
  const s=T.lib.sheets.find(o=>o.id===id);if(s)return {id,kind:'sheet',label:s.label,art:()=>icon('folder'),up:T.sheetHome};
  const b=blockOf(st.p,id);return b?{id,b,kind:def(b).folder?'folder':isText(b)?'text':'block',label:b.name||'Text',art:()=>isText(b)?icon('text'):T.blockIcon(b),up:b.sheet,tip:T.typeLabel(b)}:null;
 }
 function kids(n){
  const own=T.kids(n);if(own)return own;if(n.kind!=='sheet'&&n.kind!=='folder')return [];
  return sheetBlocks(n.id).filter(b=>!isText(b)).sort((a,b)=>(a.exec||0)-(b.exec||0)||a.y-b.y).map(b=>b.id);
 }
 const here=()=>st.view==='sheet'?st.sheet:viewOf(st).node(st.focus);
 const chain=id=>{const list=[];for(let n=node(id);n;n=node(n.up))list.unshift(n);return list;};
 const grow=id=>{for(const n of chain(id).slice(0,-1))st.nav.add(n.id);};
 const flip=id=>{if(st.nav.has(id))st.nav.delete(id);else st.nav.add(id);renderNav();};
 function openNode(n){if(!n)return;const {id,kind,b}=n;if(T.openNode?.(n,ctrl))return;if(kind==='plain')flip(id);else if(kind==='sheet'||kind==='folder')go_(id);else if(b)go_(b.sheet,id);}
 // The right-click menu never changes the open page by itself.
 function nodeMenu(id,x,y,back,{tree=false,at=null}={}){const n=node(id);if(!n)return;menu(x,y,T.menu(n,{many:!tree&&!!n.b&&st.sel.size>1&&st.sel.has(id),at,tree}),back);}
 // Cut, copy, paste and the rest for one object, ready for a tool's menu.
 function clipItems(n,{many=false,at=null}={}){
  const {id,b,kind}=n,ids=many?[...st.sel]:[id],into=kind==='sheet'||kind==='folder'?id:b?b.sheet:'',shut=T.locked?.()||'',fixed=b?'':'This can’t be changed.';
  return {Cut:{label:'Cut',icon:'cut',key:'Ctrl+X',off:!!shut||!b,tip:shut||fixed,run:()=>{copy(ids);remove(ids);}},Copy:{label:'Copy',icon:'copy',key:'Ctrl+C',off:!b,tip:fixed,run:()=>copy(ids)},Paste:{label:'Paste',icon:'paste',key:'Ctrl+V',off:!!shut||!st.clip||!into,tip:shut||(st.clip?'':'Copy a block first.'),run:()=>paste(at,into)},'Paste Special':{label:'Paste Special…',off:!!shut||!st.clip||!into,tip:shut||(st.clip?'':'Copy a block first.'),run:()=>pasteSpecial(at,into)},
   Duplicate:{label:'Duplicate',icon:'duplicate',key:'Ctrl+D',off:!!shut||!b,tip:shut||fixed,run:()=>duplicate(ids)},Delete:{label:'Delete',icon:'delete',key:'Del',off:!!shut||!b,tip:shut||fixed,run:()=>remove(ids)},Rename:{label:'Rename',key:'F2',off:!!shut||!b||many||isText(b),tip:shut||fixed,run:()=>rename(b)}};
 }
 function linkItems(n,{many=false}={}){
  const {id,b}=n;if(!b||isText(b))return [];const mark=st.mark&&st.mark!==id?blockOf(st.p,st.mark):null,shut=T.locked?.()||'',off=!!shut||many||!mark,tip=shut||(mark?'':'Choose Link Mark on another block first.'),name=mark?' “'+mark.name+'”':'';
  return [{label:'Link Mark',off:many||!!shut,run:()=>{st.mark=id;toast('“'+b.name+'” is marked. Right-click another block, here or in the Nav tree, and choose Link From or Link To.');}},{label:'Link From'+name,off,tip,run:()=>linkDialog(mark,b)},{label:'Link To'+name,off,tip,run:()=>linkDialog(b,mark)}];
 }

 // ---- Nav tree and palette ----
 function renderNav(){
  const list=[],now=here(),branch=(id,level)=>{
   const n=node(id);if(!n)return;const under=kids(n),isOpen=st.nav.has(id);
   list.push(treeRow({level,label:n.label,art:n.art(id),title:n.tip,run:()=>openNode(n),selected:now===id,open:under.length?isOpen:undefined,twist:under.length?()=>flip(id):null,data:{'data-key':id},menuFor:(x,y,row)=>nodeMenu(id,x,y,row,{tree:true})}));
   if(under.length&&isOpen)for(const k of under)branch(k,level+1);
  };
  if(st.root)list.push(treeRow({level:0,label:'Back to '+node(T.top).label,art:icon('back'),run:()=>{st.root='';renderNav();},data:{'data-key':'nav-back'}}));
  branch(st.root||T.top,0);fillTree($('nav-tree'),list);
 }
 // A palette row: {key, label, art, kids} for a folder, {key, label, art, type, add, help} for something to drag.
 function renderPalette(){
  const jar=T.jars.find(j=>j.id===st.jar)||T.jars[0],list=[];st.jar=jar.id;$('palette-pick').value=jar.id;
  const put=(r,level)=>{
   const full=jar.id+'/'+r.key;
   if(r.kids){const isOpen=st.pal.has(full),turn=()=>{if(st.pal.has(full))st.pal.delete(full);else st.pal.add(full);renderPalette();};list.push(treeRow({level,label:r.label,art:r.art(),title:r.title,open:isOpen,twist:turn,run:turn,data:{'data-key':full},menuFor:r.menu?(x,y,row)=>menu(x,y,r.menu(),row):null}));if(isOpen)for(const k of r.kids())put(k,level+1);return;}
   const row=treeRow({level,label:r.label,art:r.art(),title:r.title,dim:r.dim,data:{'data-key':full,...(r.type?{'data-type':r.type}:{})},run:()=>r.run?.(),menuFor:(x,y,el)=>menu(x,y,r.menu?r.menu():[r.type?{label:'Add To Wire Sheet',off:!!T.locked?.(),run:()=>addFromPalette(r.type)}:null,r.help?{label:'Help',icon:'help',run:r.help}:null],el)});
   if(r.type){on(row,'dblclick',()=>addFromPalette(r.type));on(row,'pointerdown',e=>dragFromPalette(e,r.type,row));row.append(h('button',{type:'button',class:'add',tabindex:'-1','aria-label':'Add '+r.label+' to the wire sheet',onclick:e=>{e.stopPropagation();addFromPalette(r.type);}},'+'));}
   list.push(row);
  };
  for(const r of jar.rows())put(r,0);fillTree($('palette-tree'),list.length?list:[treeRow({level:0,label:jar.none||'Empty',art:null,dim:true,run:()=>{},data:{'data-key':'none'}})]);
 }
 function showJar(jar){st.jar=jar;$('palette-tree').scrollTop=0;renderPalette();}
 // Open the palette at a row, given the keys on the way to it.
 function openPalette(jar,...keys){
  st.jar=jar;for(const k of keys.slice(0,-1))st.pal.add(jar+'/'+k);if(!st.panes.palette){st.panes.palette=true;layoutPanes();}renderPalette();
  const row=[...$('palette-tree').children].find(r=>r.dataset.key===jar+'/'+keys.at(-1));row?.scrollIntoView({block:'nearest'});return row;
 }
 const sheetBlocks=sheet=>st.p.blocks.filter(b=>b.sheet===sheet);
 const ordered=sheet=>sheetBlocks(sheet).filter(b=>b.exec).sort((a,b)=>a.exec-b.exec);

 // ---- Adding blocks ----
 const special=type=>type.includes(':');
 const refused=(type,sheet)=>T.locked?.()||(special(type)?T.refused(type,sheet):SimEngine.placement(T.lib,st.p,type,sheet));
 function dragFromPalette(e,type,row){
  if(e.button||e.pointerType==='touch'||e.target.closest('.add'))return;const x0=e.clientX,y0=e.clientY;let ghost=null;
  const onSheet=x=>{const r=$('scroll').getBoundingClientRect();return st.view==='sheet'&&x.clientX>r.left&&x.clientX<r.right&&x.clientY>r.top&&x.clientY<r.bottom;};
  const under=x=>{const id=document.elementFromPoint(x.clientX,x.clientY)?.closest?.('#nav-tree .row')?.dataset.key,n=id&&node(id);return n?T.dropTarget?.(n,type)||(['sheet','folder'].includes(n.kind)?id:''):'';},target=x=>onSheet(x)?st.sheet:under(x);
  const move=x=>{if(!ghost&&Math.hypot(x.clientX-x0,x.clientY-y0)>5){ghost=h('div',{class:'ghost'},h('b',{},row.querySelector('.name').textContent));document.body.append(ghost);document.body.classList.add('dragging');}if(ghost){ghost.style.left=x.clientX+8+'px';ghost.style.top=x.clientY+8+'px';const to=target(x);ghost.classList.toggle('ok',!!to&&!refused(type,to));}};
  track(e,move,(x,cancel)=>{if(!ghost)return;ghost.remove();document.body.classList.remove('dragging');if(cancel)return;const to=target(x);if(to)place_(type,to,onSheet(x)?point(x).map(v=>Math.floor(v/look().G)*look().G):null);});
  row.focus({preventScroll:true});e.preventDefault();
 }
 const tall=type=>special(type)?T.tall?.(type)||8:6+(T.lib.blocks[type].slots?.filter(x=>x.on||x.row).length||2)+3;
 // The first free place in view, or below everything on a sheet that isn't open.
 function freeSpot(type,sheet){
  const {G,W}=look();if(st.view!=='sheet'||st.sheet!==sheet){const list=sheetBlocks(sheet);return [2*G,list.length?Math.max(...list.map(b=>b.y+(5+rows(T.lib,st.p,b).length)*G)):2*G];}
  const s=$('scroll'),z=st.zoom;let x=Math.ceil(s.scrollLeft/z/G+2)*G,y=Math.ceil(s.scrollTop/z/G+2)*G;const x0=x,right=Math.max(x0+W,(s.scrollLeft+s.clientWidth)/z-W-30);
  const free=()=>![...geo.values()].some(g=>x<g.x+g.w+30&&x+W+30>g.x&&y<g.y+g.h+15&&y+tall(type)*G>g.y);
  for(let k=0;k<9999&&!free();k++){x+=G;if(x>right){x=x0;y+=G;}}return [x,y];
 }
 function addFromPalette(type){if(st.view!=='sheet'){go_(st.sheet,'',false);if(st.view!=='sheet')return;}place_(type,st.sheet);}
 function place_(type,sheet,at){const why=refused(type,sheet);if(why){toast(why,true);return;}if(small()&&sheet===st.sheet)phone('sheet');const spot=at||freeSpot(type,sheet);if(special(type))T.drop(type,sheet,spot);else add(type,...spot,sheet);}
 async function add(type,x,y,sheet=st.sheet){
  if(st.p.blocks.length>=T.lib.maxBlocks){toast('This practice program holds '+T.lib.maxBlocks+' blocks.',true);return;}
  const d=T.lib.blocks[type],shown=st.view==='sheet'&&st.sheet===sheet,pick=b=>{if(shown)st.sel=new Set([b.id]);else grow(b.id);};
  if(d.textBlock){const text=await ask('Text block','Text','',{max:200,rows:3});if(!text)return;edit(p=>pick(SimEngine.addBlock(T.lib,p,type,sheet,x,y,'',{text})));return;}
  const name=await askName(SimEngine.uniqueName(st.p,d.name,sheet),d);if(!name)return;let made;
  if(!edit(p=>{const extra=T.fill?.(p,type)||{};made=SimEngine.addBlock(T.lib,p,type,sheet,x,y,name,extra);pick(made);st.wire=null;T.added?.(p,made);}))return;
  if(shown)focusBlock(made.id);T.afterAdd?.(made);return made;
 }
 // The small Name window of Workbench.
 const askName=async(value)=>{const input=h('input',{type:'text',maxlength:60,id:'ask-name','aria-label':'Name',autocomplete:'off',spellcheck:'false'});input.value=value;const ok=await dialog({title:'Name',body:[h('div',{class:'q-row'},h('span',{class:'q-art','aria-hidden':'true'},'?'),input)],focus:input});return ok?input.value.trim():null;};
 async function editText(b){const text=await ask('Text block','Text',get(b,'text'),{max:200,rows:3});if(text!==null)edit(p=>{blockOf(p,b.id).params.text=text;});}
 // Put a ready-made folder or a group of blocks on a sheet: fill(program) returns the ids of what it added.
 function insert(sheet,fill){const shown=st.view==='sheet'&&st.sheet===sheet;let made=[];if(!edit(p=>{made=fill(p);if(p.blocks.length>T.lib.maxBlocks)throw Error('This practice program holds '+T.lib.maxBlocks+' blocks.');if(shown)st.sel=new Set(made);else grow(made[0]);st.wire=null;}))return null;if(shown)focusBlock(made[0]);return made;}

 // ---- Cut, copy, paste, delete ----
 const selected=()=>[...st.sel].map(id=>blockOf(st.p,id)).filter(Boolean);
 const clipOf=list=>{const top=list.map(id=>blockOf(st.p,id)).filter(Boolean),ids=new Set(top.flatMap(b=>inside(st.p,b.id)));return clone({top:top.map(b=>b.id),blocks:st.p.blocks.filter(b=>ids.has(b.id)),links:st.p.links.filter(l=>ids.has(l.from[0])&&ids.has(l.to[0]))});};
 function copy(list=[...st.sel]){if(!list.some(id=>blockOf(st.p,id)))return;st.clip=clipOf(list);tools_();toast(plural(st.clip.top.length,'block')+' copied.');}
 function cut(){if(T.locked?.()){toast(T.locked(),true);return;}copy();removeSelected();}
 // Copies the blocks of a clip into the program and returns the ids of the ones on top.
 function pour(p,c,sheet,{dx=0,dy=0}={}){
  const map=new Map(),fresh=[];if(p.blocks.length+c.blocks.length>T.lib.maxBlocks)throw Error('This practice program holds '+T.lib.maxBlocks+' blocks.');
  const order=[],wait=[...c.blocks];while(wait.length){const n=wait.findIndex(b=>c.top.includes(b.id)||order.some(o=>o.id===b.sheet));if(n<0)break;order.push(...wait.splice(n,1));}
  for(const b of order){const top=c.top.includes(b.id),n=SimEngine.addBlock(T.lib,p,b.type,top?sheet:map.get(b.sheet),top?Math.max(0,b.x+dx):b.x,top?Math.max(0,b.y+dy):b.y,b.name,T.copied?T.copied(b):b.params);map.set(b.id,n.id);if(b.note)n.note=b.note;if(b.vis)n.vis={...b.vis};if(!top)n.exec=b.exec;if(top)fresh.push(n.id);}
  for(const b of c.blocks)if(b.expose)blockOf(p,map.get(b.id)).expose=b.expose.filter(x=>map.has(x[0])).map(x=>[map.get(x[0]),x[1],x[2]]);
  for(const l of c.links)p.links.push({from:[map.get(l.from[0]),l.from[1]],to:[map.get(l.to[0]),l.to[1]]});return fresh;
 }
 function paste(at,sheet=st.sheet,times=1){
  const c=st.clip;if(!c)return;const shown=st.view==='sheet'&&st.sheet===sheet,all=[],{G}=look();fresh=shown&&!$('left').contains(document.activeElement);
  const ok=edit(p=>{for(let k=0;k<times;k++){
   const tops=c.blocks.filter(b=>c.top.includes(b.id)),x0=Math.min(...tops.map(b=>b.x)),y0=Math.min(...tops.map(b=>b.y));
   let dx=at?at[0]-x0+k*2*G:2*G,dy=at?at[1]-y0+k*2*G:2*G;if(!at&&shown){const s=$('scroll'),z=st.zoom,l=s.scrollLeft/z,t=s.scrollTop/z;if(x0+dx<l||y0+dy<t||x0+dx+G*4>l+s.clientWidth/z||y0+dy+G*3>t+s.clientHeight/z){dx=Math.ceil(l/G)*G+2*G-x0;dy=Math.ceil(t/G)*G+2*G-y0;}}if(!at)while(tops.some(b=>p.blocks.some(o=>o.sheet===sheet&&o.x===b.x+dx&&o.y===b.y+dy))){dx+=G;dy+=G;}
   all.push(...pour(p,c,sheet,{dx,dy}));}
   if(shown)st.sel=new Set(all);
  });
  fresh=false;if(!ok)return;const note=T.pasted?.(all)||'';if(!shown||note||times>1)toast(plural(all.length,'block')+' pasted into '+title(sheet)+'.'+(note?' '+note:''));
 }
 async function pasteSpecial(at,sheet){const n=Wb.numberBox(1,{lo:1,hi:50,whole:true,id:'ask-copies'});let count;if(await dialog({title:'Paste Special',body:[h('label',{for:'ask-copies'},'Number of copies'),n.el],buttons:[['OK',()=>(count=n.read())===undefined?undefined:true],['Cancel',false]],focus:n.el}))paste(at,sheet,count);}
 function duplicate(ids=[...st.sel]){const keep=st.clip,first=blockOf(st.p,ids[0]);if(!first)return;st.clip=clipOf(ids);paste(null,first.sheet);st.clip=keep;tools_();}
 const remove=ids=>{if(edit(p=>{SimEngine.removeBlocks(p,ids);T.removed?.(p);}))$('canvas').focus({preventScroll:true});};
 function removeSelected(){if(st.view!=='sheet')return;if(st.wire){const w=st.wire;edit(p=>{p.links=p.links.filter(l=>!same(l,w));});return;}if(st.sel.size)remove([...st.sel]);}
 function canUnlink(){return st.view==='sheet'&&!T.locked?.()&&(!!st.wire||!!st.p?.links.some(l=>st.sel.has(l.from[0])||st.sel.has(l.to[0])));}
 function unlink(){if(st.wire)return removeSelected();edit(p=>{p.links=p.links.filter(l=>!st.sel.has(l.from[0])&&!st.sel.has(l.to[0]));});}
 function selectAll(){if(st.view!=='sheet')return;st.sel=new Set(sheetBlocks(st.sheet).map(b=>b.id));st.wire=null;paint();$('canvas').focus({preventScroll:true});}
 // Arrange: columns from left to right, each block one column after the blocks that feed it.
 function arrange(){
  const {G,W}=look(),list=sheetBlocks(st.sheet).filter(b=>!isText(b));if(!list.length)return;const host=new Map(list.flatMap(b=>inside(st.p,b.id).map(k=>[k,b.id]))),col=new Map(list.map(b=>[b.id,0]));
  const feeds=st.p.links.map(l=>[host.get(l.from[0]),host.get(l.to[0])]).filter(([a,b])=>a&&b&&a!==b);
  for(let turn=0;turn<Math.min(12,list.length);turn++)for(const [a,b]of feeds)if(col.get(b)<=col.get(a)&&col.get(a)<11)col.set(b,col.get(a)+1);
  // An input goes right in front of the first block that uses it.
  for(const b of list)if(!feeds.some(([,x])=>x===b.id)){const next=feeds.filter(([x])=>x===b.id).map(([,x])=>col.get(x));if(next.length)col.set(b.id,Math.max(0,Math.min(...next)-1));}
  const spots=new Map(),mid=b=>{const l=feeds.filter(([,x])=>x===b.id).map(([a])=>spots.get(a)?.[1]).filter(v=>v!==undefined);return l.length?l.reduce((a,c)=>a+c,0)/l.length:b.y;};
  for(let c=0;c<=Math.max(...col.values());c++){let y=2*G;for(const b of list.filter(x=>col.get(x.id)===c).sort((p,q)=>mid(p)-mid(q)||p.y-q.y)){spots.set(b.id,[2*G+c*(W+6*G),y]);y+=(geo.get(b.id)?.h||6*G)+G;y=Math.ceil(y/G)*G;}}
  edit(p=>{for(const [id,[x,y]]of spots){const b=blockOf(p,id);b.x=x;b.y=y;}},{layout:true});
 }

 // ---- Names, order, slots ----
 async function rename(b){const name=await ask('Rename','Name',b.name);if(name&&name!==b.name){if(st.p.blocks.some(o=>o!==b&&o.sheet===b.sheet&&o.name===name)){toast('This sheet already has a block named '+name+'.',true);return;}edit(p=>{blockOf(p,b.id).name=name;});}}
 async function annotate(b){const note=await ask('Annotation','Note shown in the yellow bar of '+b.name,b.note||'',{max:200});if(note!==null)edit(p=>{const x=blockOf(p,b.id);if(note)x.note=note;else delete x.note;},{free:true});}
 async function renameProgram(){const name=await ask('Rename Program','Program name',st.p.title,{max:80});if(name)edit(p=>{p.title=name;},{free:true});}
 // The Reorder window. Its order is the execution order: the controller runs the blocks from top to bottom.
 async function reorderList(name,list,{note=()=>'',at=list[0]?.key,sorts=true}={}){
  const first=[...list],box=Wb.pickList(name,[...list],{sel:new Set([at]),many:true}),sel=box.sel,hint=h('p',{class:'dim reorder-note',role:'status'}),put=next=>{box.set(next);box.draw();hint.textContent=note(next);};
  const move=step=>{const l=[...box.list],n=l.length;
   if(step<0){for(let k=1;k<n;k++)if(sel.has(l[k].key)&&!sel.has(l[k-1].key))[l[k-1],l[k]]=[l[k],l[k-1]];}
   else for(let k=n-2;k>=0;k--)if(sel.has(l[k].key)&&!sel.has(l[k+1].key))[l[k+1],l[k]]=[l[k],l[k+1]];
   put(l);};
  on(box.el,'keydown',e=>{const step={ArrowUp:-1,ArrowDown:1}[e.key];if(step&&e.altKey){move(step);box.draw(true);}});
  const button=(label,run,cls)=>h('button',{type:'button',class:cls||null,onclick:run},label),sort=by=>()=>put([...box.list].sort(by));hint.textContent=note(list);
  const ok=await dialog({title:name,wide:'reorder',body:[h('div',{class:'reorder-body'},box.el,h('div',{class:'reorder-tools'},button('Move Up',()=>move(-1),'up'),button('Move Down',()=>move(1),'down'),sorts?[button('Sort by Name',sort(natural)),button('Sort by Type',sort((a,b)=>a.type.localeCompare(b.type)||natural(a,b))),button('Sort by Position',sort((a,b)=>a.x-b.x||a.y-b.y))]:null,button('Reset',()=>put([...first])))),hint],focus:box.el.querySelector('[tabindex="0"]')});
  return ok?box.list.map(i=>i.key):null;
 }
 async function reorderDialog(id,at){
  const blocks=ordered(id);if(!blocks.length)return;const why=T.locked?.();if(why){toast(why,true);return;}const host=new Map(blocks.flatMap(b=>inside(st.p,b.id).map(k=>[k,b.id])));
  // A block that runs before the block that feeds it works with the value of the cycle before.
  const note=list=>{const spot=new Map(list.map((i,k)=>[i.key,k])),late=new Set();for(const l of st.p.links){const a=host.get(l.from[0]),b=host.get(l.to[0]);if(a&&b&&a!==b&&spot.get(a)>spot.get(b))late.add(b);}
   const names=list.filter(i=>late.has(i.key)).map(i=>i.name);return !names.length?'Runs from top to bottom. Every block runs after the blocks that feed it.':'Runs from top to bottom. '+(names.length===1?names[0]+' runs before a block that feeds it, so it uses':names.slice(0,4).join(', ')+(names.length>4?' and '+(names.length-4)+' more':'')+' run before a block that feeds them, so they use')+' the value of the last cycle.';};
  const keys=await reorderList('Reorder '+node(id).label,blocks.map(b=>({key:b.id,name:b.name,type:T.typeLabel(b),x:b.x,y:b.y,art:()=>T.blockIcon(b)})),{note,at:at||blocks[0].id,sorts:T.sorts!==false});
  if(keys)edit(p=>keys.forEach((k,n)=>SimEngine.reorder(p,k,n+1)));
 }
 // Pin Slots: a pin on the left of each slot. Slots with a link always show.
 async function slotsDialog(b){
  const d=def(b),open=new Set(rows(T.lib,st.p,b).filter(r=>r.slot&&r.slot.k!=='par').map(r=>r.slot.id)),pinned=id=>st.p.links.some(l=>(l.to[0]===b.id&&l.to[1]===id)||(l.from[0]===b.id&&l.from[1]===id));
  const checks=d.slots.filter(s=>s.k!=='par'&&(!s.shown||s.shown(params(b)))&&!s.quiet).map(s=>{const box=h('input',{type:'checkbox',disabled:pinned(s.id)});box.checked=open.has(s.id);return [s,box];});
  const ok=await dialog({title:'Pin Slots',body:[h('p',{class:'pin-name'},T.blockIcon(b),h('b',{},b.name)),h('div',{class:'pins'},checks.map(([s,box])=>h('label',{class:s.k+(s.act?' act':'')},box,h('i',{class:'pin','aria-hidden':'true'}),s.label))),h('p',{class:'dim'},'A pinned slot shows on the wire sheet. A linked slot always shows.')]});
  if(ok)edit(p=>{const x=blockOf(p,b.id);for(const [s,box]of checks){if(box.disabled)continue;if(box.checked===!!s.on){if(x.vis)delete x.vis[s.id];}else(x.vis??={})[s.id]=box.checked?1:0;}if(x.vis&&!Object.keys(x.vis).length)delete x.vis;},{layout:true});
 }
 // Composite: slots of blocks inside a folder that show on the folder itself.
 async function compositeDialog(f){
  const list=inside(st.p,f.id).slice(1).map(id=>blockOf(st.p,id)).filter(b=>b&&def(b).slots.some(s=>s.k!=='par')&&!isText(b));
  if(!list.length){toast('Put blocks in the folder first. Then you can show their slots on it.',true);return;}
  const checks=[],groups=list.map(b=>h('fieldset',{},h('legend',{},b.name),h('div',{class:'checks'},def(b).slots.filter(s=>s.k!=='par'&&!s.noLink&&(!s.shown||s.shown(params(b)))).map(s=>{const now=f.expose.find(x=>x[0]===b.id&&x[1]===s.id),box=h('input',{type:'checkbox'});box.checked=!!now;checks.push([b,s,box,now]);return h('label',{class:'k-'+s.k},box,s.label+(def(b).pass?s.k==='in'?' (in)':' (out)':''));}))));
  const ok=await dialog({title:'Composite',wide:true,body:[h('p',{class:'dim'},'Choose the slots of the inner blocks to show on '+f.name+'. A link to a composite slot goes to the real block.'),...groups]});
  if(ok)edit(p=>{const names=new Set();blockOf(p,f.id).expose=checks.filter(([,,box])=>box.checked).map(([b,s,,now])=>{let label=now?.[2]||(T.plainSlot?.(b,s)||/^(Out|OUTPUT|Y|Present Value)$/.test(s.label)&&s.k==='out'?b.name:b.name+' '+s.label);const base=label;let n=2;while(names.has(label+s.k))label=base+' '+n++;names.add(label+s.k);return [b.id,s.id,label];}).sort((a,b)=>(slotOf(def(blockOf(p,a[0])),a[1]).k==='out'?1:0)-(slotOf(def(blockOf(p,b[0])),b[1]).k==='out'?1:0));});
 }

 // ---- Links ----
 function link(from,to){return edit(p=>{SimEngine.addLink(T.lib,p,from,to);T.linked?.(p,from,to);});}
 // Pick one output and one input. Folders offer their composite slots.
 async function linkDialog(a,b,preset={}){
  const side=(x,k)=>[...(x.expose||[]).map(([id,slot,label])=>({ref:[id,slot],s:slotOf(def(blockOf(st.p,id)),slot),label})).filter(e=>e.s?.k===k),...def(x).slots.filter(s=>s.k===k&&!s.noLink&&(!s.shown||s.shown(params(x)))).map(s=>({ref:[x.id,s.id],s,label:s.label}))];
  const outs=side(a,'out'),ins=side(b,'in');if(!outs.length||!ins.length){toast(!outs.length?a.name+' has no output to link.':b.name+' has no input to link.'+(def(b).folder?' Use Composite to show one.':''),true);return;}
  const pick=(list,want,name,other)=>{const box=h('div',{class:'pick',role:'radiogroup','aria-label':name});for(const e of list){const taken=other&&!T.lib.fanIn?.(blockOf(st.p,e.ref[0]),e.ref[1])&&st.p.links.some(l=>l.to[0]===e.ref[0]&&l.to[1]===e.ref[1]),r=h('input',{type:'radio',name,disabled:taken});r.entry=e;r.checked=!taken&&want===e.ref[1];box.append(h('label',{class:e.s.act?'act':null},r,e.label,taken?h('span',{class:'dim'},'linked'):null));}if(!box.querySelector(':checked')&&!want){const first=box.querySelector('input:not(:disabled)');if(first)first.checked=true;}return box;};
  const left=pick(outs,preset.out,'Source',false),right=pick(ins,preset.in,'Target',true);
  const ok=await dialog({title:'Link',wide:true,body:[h('div',{class:'linker'},h('div',{},h('b',{},a.name),h('span',{class:'dim'},'Source'),left),h('div',{},h('b',{},b.name),h('span',{class:'dim'},'Target'),right))],buttons:[['OK',()=>left.querySelector(':checked')&&right.querySelector(':checked')?true:(toast('Pick one source and one target slot.',true),undefined)],['Cancel',false]],focus:right.querySelector(':checked')||right.querySelector('input:not(:disabled)')||undefined});
  if(ok)link(left.querySelector(':checked').entry.ref,right.querySelector(':checked').entry.ref);
 }

 // ---- Wire sheet ----
 // geo: place and size of every block. ends: "block.slot" -> {host, side, dx, dy}, where its links start or end.
 let geo=new Map(),ends=new Map(),cells=[],routes=new Map(),routeKey='',wires=[];
 function textSize(b){const {G}=look(),lines=String(get(b,'text')||'Text').split('\n'),size=get(b,'size')||14;return [Math.max(4,Math.ceil(Math.max(...lines.map(l=>l.length))*size*0.62/G)+1)*G,Math.max(2,Math.ceil(lines.length*size*1.35/G)+1)*G];}
 function renderSheet(){
  const layer=$('blocks'),held=layer.contains(document.activeElement)?document.activeElement.dataset.id:'',{G,W}=look();geo=new Map();ends=new Map();cells=[];const list=[];
  for(const b of sheetBlocks(st.sheet)){
   const d=def(b);
   if(isText(b)){const [w,hh]=textSize(b);geo.set(b.id,{x:b.x,y:b.y,w,h:hh,text:true});const el=h('div',{class:'blk txt',tabindex:0,role:'group','aria-label':'Text: '+get(b,'text'),'data-id':b.id},get(b,'text'));el.style.fontSize=(get(b,'size')||14)+'px';el.style.width=w+'px';el.style.height=hh+'px';put(el,b);list.push(el);continue;}
   if(T.block){const made=T.block(b);geo.set(b.id,{x:b.x,y:b.y,w:made.w,h:made.h});for(const [key,side,dx,dy]of made.ends)ends.set(key,{host:b.id,side,dx,dy});for(const c of made.cells||[])cells.push([c[0],c[1],c[2],'']);made.el.dataset.id=b.id;put(made.el,b);list.push(made.el);continue;}
   const rs=rows(T.lib,st.p,b),fault=st.faults.get(b.id),mark=T.mark?.(b),label=T.typeLabel(b);
   const el=h('div',{class:'blk',tabindex:0,role:'group','aria-label':b.name+', '+label+(mark?', '+mark.text:'')+(fault?', '+fault:''),'data-id':b.id},h('div',{class:'bh'},h('b',{title:b.name},b.name),h('span',{},label),fault?warn('fault'):mark?warn(mark.kind):T.blockIcon(b,'bd')));
   if(W!==180)el.style.width=W+'px';if(fault)el.title=fault;
   rs.forEach((r,k)=>{
    const v=h('span',{class:'v'}),row=h('div',{class:'br'+(r.slot&&r.slot.k!=='par'?' '+r.slot.k+(r.slot.act?' act':''):'')},h('span',{class:'l'},r.exec?look().exec:r.label),v);
    if(r.exec)v.textContent=b.exec;else if(r.slot.k==='par')v.textContent=showParam(r.slot,get(r.block,r.slot.id),params(r.block));
    else{const key=r.block.id+'.'+r.slot.id;if(!r.slot.noLink){row.dataset.slot=key;ends.set(key,{host:b.id,side:r.slot.k,dx:r.slot.k==='out'?W:0,dy:30+k*G+G/2});
      // A Pass Thru row takes a link on its left side and gives one on its right side.
      if(r.slot.both)ends.set(r.block.id+'.'+r.slot.both,{host:b.id,side:'out',dx:W,dy:30+k*G+G/2});}
     else row.classList.remove('out','in');cells.push([v,r.block,r.slot,'']);if(T.negated?.(r.block,r.slot.id))row.classList.add('neg');}
    el.append(row);
   });
   el.append(h('div',{class:'bf',title:b.note||null},b.note||''));
   geo.set(b.id,{x:b.x,y:b.y,w:W,h:45+rs.length*G});put(el,b);list.push(el);
  }
  layer.replaceChildren(...list);layout();drawWires();paint();values(true);
  if(held||fresh){drawing=true;const to=st.sel.size&&!st.sel.has(held)?[...st.sel][0]:held;if(geo.has(to))focusBlock(to);else $('canvas').focus({preventScroll:true});drawing=false;}
 }
 const put=(el,at)=>{el.style.left=at.x+'px';el.style.top=at.y+'px';};
 let drawing=false,fresh=false,holding=false;
 const focusBlock=id=>[...$('blocks').children].find(e=>e.dataset.id===id)?.focus({preventScroll:true});
 // The canvas is as big as the blocks plus some room, and never smaller than the window. Whether a scroll bar is needed
 // follows from the size of the window alone. If it depended on the bars, they could turn each other on and off forever.
 let size=[900,600];
 function layout(){
  if(st.view!=='sheet')return;const s=$('scroll'),z=st.zoom,view=s.getBoundingClientRect(),W0=Math.floor(view.width),H0=Math.floor(view.height);if(!W0||!H0)return;
  let w=0,hh=0;for(const g of geo.values()){w=Math.max(w,g.x+g.w+240);hh=Math.max(hh,g.y+g.h+240);}w=Math.ceil(w*z);hh=Math.ceil(hh*z);
  const bar=barSize();let down=hh>H0;const across=w>W0-(down?bar:0);down=down||hh>H0-(across?bar:0);
  const room=[Math.max(w,W0-(down?bar:0)),Math.max(hh,H0-(across?bar:0))];size=room.map(v=>Math.ceil(v/z));
  s.style.overflowX=across?'scroll':'hidden';s.style.overflowY=down?'scroll':'hidden';$('sizer').style.width=room[0]+'px';$('sizer').style.height=room[1]+'px';
  const c=$('canvas');c.style.width=size[0]+'px';c.style.height=size[1]+'px';c.style.transform='scale('+z+')';$('wires').setAttribute('viewBox','0 0 '+size.join(' '));$('wires').setAttribute('width',size[0]);$('wires').setAttribute('height',size[1]);overview();
 }
 // How wide this browser draws a scroll bar: 0 on a phone.
 function barSize(){if(barSize.px===undefined){const b=h('div',{class:'bar-test'});document.body.append(b);barSize.px=b.offsetWidth-b.clientWidth;b.remove();}return barSize.px;}
 const spot=e=>{const g=geo.get(e.host);return [g.x+e.dx,g.y+e.dy];};
 function collect(){
  wires=[];const knobs=[],within=(host,id)=>blockOf(st.p,host)?.expose&&inside(st.p,host).includes(id);
  for(const l of st.p.links){const a=ends.get(l.from.join('.')),b=ends.get(l.to.join('.'));
   if(a&&b){if(a.host!==b.host)wires.push({l,a,b,id:l.to.join('.')+(T.lib.fanIn?.(blockOf(st.p,l.to[0]),l.to[1])?'<'+l.from.join('.'):'')});}
   else if(a&&!within(a.host,l.to[0]))knobs.push({l,e:a,side:'out',other:l.to});else if(b&&!within(b.host,l.from[0]))knobs.push({l,e:b,side:'in',other:l.from});}
  return knobs;
 }
 const slotName=([id,slot])=>{const b=blockOf(st.p,id);return b.name+'.'+slotOf(def(b),slot).label;};
 function drawWires(quick){
  const {G}=look(),knobs=collect(),list=wires.map(w=>{const [x1,y1]=spot(w.a),[x2,y2]=spot(w.b);return {id:w.id,source:w.l.from.join('.'),x1,y1,x2,y2};});
  const boxes=[...geo].map(([id,g])=>({x:g.x,y:g.y,w:g.w,h:g.h})),key=JSON.stringify([boxes,list]);
  if(quick){for(const w of list){const old=routes.get(w.id),e=old&&[old[0],old[old.length-1]];if(!old||e[0][0]!==w.x1||e[0][1]!==w.y1||e[1][0]!==w.x2||e[1][1]!==w.y2){const m=Math.max(w.x1+G/2,Math.round((w.x1+w.x2)/2/G)*G+G/2);routes.set(w.id,WireRouter.squeeze([[w.x1,w.y1],[m,w.y1],[m,w.y2],[w.x2,w.y2]]));}}routeKey='';}
  else if(key!==routeKey){routes=WireRouter.route(boxes,list,G);routeKey=key;}
  const svg=$('wires'),parts=[];
  for(const w of wires){const d=WireRouter.draw(routes.get(w.id)),g=draw('g',{class:'wire'}),t=draw('title',{});t.textContent=slotName(w.l.from)+' to '+slotName(w.l.to);g.append(t);g.wire=w.l;g.hosts=[w.a.host,w.b.host];for(const c of ['w1','w2','w3','hit'])g.append(draw('path',{d,class:c}));parts.push(g);}
  const count=new Map();
  for(const k of knobs){const key2=k.side+k.e.host+k.e.dy;if(count.has(key2)){count.get(key2).others.push(k);continue;}const [x,y]=spot(k.e),out=k.side==='out',g=draw('g',{class:'knob',tabindex:0,role:'button'});g.append(draw('path',{d:out?`M${x} ${y}h7`:`M${x} ${y}h-7`,class:'stub'}),draw('rect',{x:out?x+5:x-12,y:y-3.5,width:7,height:7,rx:2.5}),draw('rect',{x:out?x:x-14,y:y-7,width:14,height:14,class:'hit'}));g.others=[k];count.set(key2,g);parts.push(g);}
  for(const g of count.values()){const names=g.others.map(k=>{const b=blockOf(st.p,k.other[0]);return title(b.sheet)+' / '+b.name+' / '+slotOf(def(b),k.other[1]).label;}),t=draw('title',{});t.textContent=names.join('\n');g.append(t);g.setAttribute('aria-label','Linked to '+names.join(', ')+'. Go there');}
  svg.replaceChildren(...parts);paintWires();
 }
 function paint(){for(const el of $('blocks').children)el.classList.toggle('sel',st.sel.has(el.dataset.id));paintWires();tools_();overview();status();T.selected?.();}
 // Every link of a selected block is red and lies on top of the others, so it can be followed across the sheet.
 function paintWires(){
  const svg=$('wires'),top=[];for(const g of svg.children){const on=g.wire?(!!st.wire&&same(g.wire,st.wire))||g.hosts.some(id=>st.sel.has(id)):g.others.some(k=>st.sel.has(k.e.host));g.classList.toggle('sel',on);if(on&&g.wire)top.push(g);}
  const knobs=[...svg.children].find(g=>!g.wire)||null;for(const g of top)svg.insertBefore(g,knobs);
 }
 function jump(k){const b=blockOf(st.p,k.other[0]);go_(b.sheet,b.id);}
 function clickKnob(g,e){if(g.others.length===1)jump(g.others[0]);else menu(e.clientX||200,e.clientY||200,[{head:'Go to'},...g.others.map(k=>{const b=blockOf(st.p,k.other[0]);return {label:title(b.sheet)+' / '+b.name,run:()=>jump(k)};})]);}
 // Values are written only when the text changes. T.text gives the text and how to color it.
 function values(force){
  if(st.view!=='sheet')return;
  for(const c of cells){const [el,b,s,old]=c,r=T.text(b,s),text=typeof r==='string'?r:r.text,cls=typeof r==='string'?'':r.cls||'';if(!force&&text+cls===old)continue;c[3]=text+cls;el.textContent=text;el.className='v'+(cls?' '+cls:'');}
  T.painted?.();
 }
 function overview(){
  const box=$('overview');box.hidden=!st.panes.overview||st.view!=='sheet'||small();if(box.hidden)return;const s=$('scroll'),[w,hh]=size,k=Math.min(140/w,150/hh),svg=box.firstElementChild;
  svg.setAttribute('viewBox',`0 0 ${w} ${hh}`);svg.setAttribute('width',Math.round(w*k));svg.setAttribute('height',Math.round(hh*k));
  svg.replaceChildren(draw('rect',{x:s.scrollLeft/st.zoom,y:s.scrollTop/st.zoom,width:Math.min(w,s.clientWidth/st.zoom),height:Math.min(hh,s.clientHeight/st.zoom),class:'seen'}),...wires.map(x=>draw('path',{d:'M'+(routes.get(x.id)||[[0,0]]).map(p=>p.join(' ')).join('L'),class:'ow'})),...[...geo.values()].map(g=>draw('rect',{x:g.x,y:g.y,width:g.w,height:g.h,class:g.text?'ot':'ob'})));
 }
 function setZoom(z,center){const s=$('scroll'),old=st.zoom,[cx,cy]=center||[s.clientWidth/2,s.clientHeight/2];st.zoom=Math.max(0.3,Math.min(2,Math.abs(z-1)<0.06?1:z));const x=(s.scrollLeft+cx)/old,y=(s.scrollTop+cy)/old;layout();s.scrollLeft=x*st.zoom-cx;s.scrollTop=y*st.zoom-cy;overview();save();}
 function fit(){let w=0,hh=0;for(const g of geo.values()){w=Math.max(w,g.x+g.w+30);hh=Math.max(hh,g.y+g.h+30);}if(!w)return;const s=$('scroll');setZoom(Math.min(1,s.clientWidth/w,s.clientHeight/hh));s.scrollLeft=s.scrollTop=0;}
 const point=e=>{const r=$('canvas').getBoundingClientRect();return [(e.clientX-r.left)/st.zoom,(e.clientY-r.top)/st.zoom];};
 const snap=e=>point(e).map(v=>Math.floor(v/look().G)*look().G);

 // Mouse and touch on the sheet: select, move, draw links, frame a group.
 function sheetInput(){
  const s=$('scroll'),canvas=$('canvas');
  on(s,'scroll',()=>{overview();},{passive:true});
  on(s,'wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();const r=s.getBoundingClientRect();setZoom(st.zoom*(e.deltaY<0?1.12:1/1.12),[e.clientX-r.left,e.clientY-r.top]);}},{passive:false});
  on(canvas,'pointerdown',e=>{
   if(e.button===1){e.preventDefault();pan(e);return;}if(e.button)return;
   const knob=e.target.closest('.knob'),wire=e.target.closest('.wire'),el=e.target.closest('.blk'),row=e.target.closest('[data-slot]');
   if(knob){clickKnob(knob,e);return;}
   if(wire){st.wire=wire.wire;st.sel.clear();paint();canvas.focus({preventScroll:true});return;}
   if(!el){if(e.pointerType!=='touch')frame(e);else{st.sel.clear();st.wire=null;paint();}return;}
   const id=el.dataset.id,touch=e.pointerType==='touch',was=st.sel.has(id);
   if(MAC&&e.ctrlKey)return;if(adds(e)){st.wire=null;if(!was)st.sel.add(id);paint();move(e,id,was,true);return;}
   if(row&&(!touch||was)&&!T.locked?.()){if(!was)pickOne(id);drawLink(e,row,was);return;}
   if(!was)pickOne(id);if(touch&&!was)return;move(e,id,was);
  });
  on(canvas,'dblclick',e=>{const el=e.target.closest('.blk'),b=el&&blockOf(st.p,el.dataset.id);if(b)openBlock(b);});
  on(canvas,'contextmenu',e=>{
   e.preventDefault();const el=e.target.closest('.blk'),wire=e.target.closest('.wire');
   if(wire){st.wire=wire.wire;st.sel.clear();paint();const l=wire.wire,a=blockOf(st.p,l.from[0]),b=blockOf(st.p,l.to[0]);menu(e.clientX,e.clientY,[{head:slotName(l.from)+' to '+slotName(l.to)},{label:'Go To '+a.name,run:()=>go_(a.sheet,a.id)},{label:'Go To '+b.name,run:()=>go_(b.sheet,b.id)},{label:'Delete Link',icon:'delete',key:'Del',off:!!T.locked?.(),run:removeSelected}]);return;}
   if(el){const b=blockOf(st.p,el.dataset.id);if(!st.sel.has(b.id))pickOne(b.id);nodeMenu(b.id,e.clientX,e.clientY,el,{at:def(b).folder?null:snap(e)});return;}
   nodeMenu(st.sheet,e.clientX,e.clientY,canvas,{at:snap(e)});
  });
  on(canvas,'keydown',e=>{
   const {G}=look(),el=document.activeElement.closest?.('.blk'),b=el&&blockOf(st.p,el.dataset.id),knob=document.activeElement.closest?.('.knob');
   if(knob&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const r=knob.getBoundingClientRect();clickKnob(knob,{clientX:r.left,clientY:r.bottom});return;}
   const step={ArrowLeft:[-G,0],ArrowRight:[G,0],ArrowUp:[0,-G],ArrowDown:[0,G]}[e.key];
   if(step&&!e.ctrlKey&&!e.metaKey){if(b&&!st.sel.size)pickOne(b.id);const list=selected();if(!list.length)return;e.preventDefault();const dx=Math.max(step[0],-Math.min(...list.map(x=>x.x))),dy=Math.max(step[1],-Math.min(...list.map(x=>x.y)));edit(p=>{for(const x of list){const y=blockOf(p,x.id);y.x+=dx;y.y+=dy;}},{layout:true});}
   else if(!b)return;else if(e.key==='Enter'){e.preventDefault();openBlock(b);}else if(e.key===' '){e.preventDefault();if(st.sel.has(b.id)&&holding)st.sel.delete(b.id);else st.sel.add(b.id);holding=st.sel.size>0;paint();}
   else if(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey)){e.preventDefault();if(!st.sel.has(b.id))pickOne(b.id);const r=el.getBoundingClientRect();nodeMenu(b.id,r.left+30,r.top+30,el);}
  });
  on(canvas,'focusin',e=>{const el=e.target.closest('.blk');if(el&&!drawing&&!(holding&&st.sel.size)&&e.target.matches(':focus-visible')&&!st.sel.has(el.dataset.id)){pickOne(el.dataset.id);reveal(el.dataset.id);}});
  on($('overview'),'pointerdown',e=>{const svg=$('overview').firstElementChild,to=x=>{const r=svg.getBoundingClientRect();s.scrollLeft=(x.clientX-r.left)/r.width*size[0]*st.zoom-s.clientWidth/2;s.scrollTop=(x.clientY-r.top)/r.height*size[1]*st.zoom-s.clientHeight/2;};e.preventDefault();to(e);track(e,to);});
  new ResizeObserver(()=>layout()).observe($('sheet-view'));
 }
 // Ctrl, Shift or the Mac's Cmd key adds a block to the selection or takes it out, anywhere on the block. On a Mac, Ctrl+click is the right-click.
 const MAC=/^(Mac|iPhone|iPad)/.test(navigator.platform||''),adds=e=>e.shiftKey||e.metaKey||(e.ctrlKey&&!MAC);
 function pickOne(id){holding=false;st.sel=new Set([id]);st.wire=null;paint();}
 function pan(e){const s=$('scroll'),x=s.scrollLeft+e.clientX,y=s.scrollTop+e.clientY;track(e,m=>{s.scrollLeft=x-m.clientX;s.scrollTop=y-m.clientY;});}
 function edge(e){const s=$('scroll'),r=s.getBoundingClientRect(),near=26;if(e.clientX>r.right-near)s.scrollLeft+=12;else if(e.clientX<r.left+near)s.scrollLeft-=12;if(e.clientY>r.bottom-near)s.scrollTop+=12;else if(e.clientY<r.top+near)s.scrollTop-=12;}
 // Follows the mouse until the button is up. Escape cancels; other keys and the right-click menu wait until then.
 function track(e,move,end=()=>{}){
  const m=x=>{if(x.pointerId===e.pointerId)move(x);},u=x=>{if(x.pointerId===e.pointerId)stop(x,x.type==='pointercancel');},
   k=x=>{if(/^(Control|Shift|Alt|Meta)$/.test(x.key))return;x.preventDefault();x.stopPropagation();if(x.key==='Escape')stop(x,true);},c=x=>{x.preventDefault();x.stopPropagation();},
   list=[['pointermove',m],['pointerup',u],['pointercancel',u],['keydown',k,true],['contextmenu',c,true]],stop=(x,off)=>{for(const l of list)removeEventListener(...l);end(x,off);};
  for(const l of list)addEventListener(...l);
 }
 function move(e,id,was,add){
  const {G}=look(),[x0,y0]=point(e),start=new Map(selected().map(b=>[b.id,[b.x,b.y]])),minX=Math.min(...[...start.values()].map(v=>v[0])),minY=Math.min(...[...start.values()].map(v=>v[1]));let dx=0,dy=0,moved=false;
  track(e,m=>{const [x,y]=point(m);if(!moved&&Math.hypot(x-x0,y-y0)<4)return;moved=true;edge(m);const nx=Math.max(-minX,Math.round((x-x0)/G)*G),ny=Math.max(-minY,Math.round((y-y0)/G)*G);if(nx===dx&&ny===dy)return;dx=nx;dy=ny;
   for(const [k,[a,b]]of start){const g=geo.get(k),el=[...$('blocks').children].find(n=>n.dataset.id===k);g.x=a+dx;g.y=b+dy;put(el,g);}drawWires(true);overview();},
  (u,cancel)=>{if(cancel){renderSheet();return;}if(!moved){if(add){if(was){st.sel.delete(id);paint();}}else if(was&&st.sel.size>1)pickOne(id);return;}if(cancel||(!dx&&!dy)){renderSheet();return;}edit(p=>{for(const [k,[a,b]]of start){const x=blockOf(p,k);x.x=a+dx;x.y=b+dy;}},{layout:true});});
 }
 function frame(e){
  const [x0,y0]=point(e),keep=adds(e)?new Set(st.sel):new Set(),box=$('frame');st.sel=new Set(keep);st.wire=null;paint();$('canvas').focus({preventScroll:true});
  track(e,m=>{edge(m);const [x,y]=point(m),a=Math.min(x,x0),b=Math.min(y,y0),w=Math.abs(x-x0),hh=Math.abs(y-y0);box.hidden=false;box.style.left=a+'px';box.style.top=b+'px';box.style.width=w+'px';box.style.height=hh+'px';st.sel=new Set(keep);for(const [id,g]of geo)if(g.x<a+w&&g.x+g.w>a&&g.y<b+hh&&g.y+g.h>b)st.sel.add(id);for(const el of $('blocks').children)el.classList.toggle('sel',st.sel.has(el.dataset.id));paintWires();},(u,cancel)=>{box.hidden=true;if(cancel)st.sel=new Set(keep);paint();renderNav();});
 }
 function drawLink(e,row,was){
  const key=row.dataset.slot,twin=slotOf(def(blockOf(st.p,key.split('.')[0])),key.slice(key.indexOf('.')+1))?.both,start=point(e),box=row.getBoundingClientRect();
  // On a Pass Thru row the right half starts a link and the left half ends one.
  const cut=k=>[k.slice(0,k.indexOf('.')),k.slice(k.indexOf('.')+1)],mine=twin&&e.clientX>box.left+box.width/2?cut(key)[0]+'.'+twin:key,from=ends.get(mine),[x1,y1]=spot(from),line=$('rubber');let live=false,over=null;
  const mark=el=>{if(over!==el){over?.classList.remove('over');over=el;over?.classList.add('over');}},target=m=>document.elementFromPoint(m.clientX,m.clientY)?.closest?.('.blk');
  track(e,m=>{const [x,y]=point(m);if(!live&&Math.hypot(x-start[0],y-start[1])<5)return;live=true;edge(m);line.removeAttribute('hidden');line.setAttribute('d',`M${x1} ${y1}L${x} ${y}`);const r=document.elementFromPoint(m.clientX,m.clientY)?.closest?.('[data-slot]'),b=target(m);mark(r&&r!==row?r:b&&b.dataset.id!==from.host?b:null);},
  (u,cancel)=>{line.setAttribute('hidden','');mark(null);if(!live&&!cancel&&was&&st.sel.size>1)pickOne(from.host);if(!live||cancel)return;const r=document.elementFromPoint(u.clientX,u.clientY)?.closest?.('[data-slot]'),b=target(u);
   if(!b||b.dataset.id===from.host||!blockOf(st.p,b.dataset.id))return;const a=cut(mine);
   if(r){let c=cut(r.dataset.slot);const both=slotOf(def(blockOf(st.p,c[0])),c[1]).both;if(both&&from.side==='in')c=[c[0],both];const other=ends.get(c.join('.'));if(other.side===from.side){toast(from.side==='out'?'Drop the link on an input.':'Drop the link on an output.',true);return;}if(from.side==='out')link(a,c);else link(c,a);return;}
   const host=blockOf(st.p,from.host),other=blockOf(st.p,b.dataset.id);if(from.side==='out')linkDialog(host,other,{out:a[1]});else linkDialog(other,host,{in:a[1]});});
 }

 // ---- Files ----
 function saveCopy(){const name=(st.p.title.replace(/[^\w -]+/g,'').trim().replace(/\s+/g,'-').toLowerCase()||'program')+T.ext;Wb.download(name,JSON.stringify(st.p,null,1));toast('Saved as '+name);}
 async function openFile(e){const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>2e6){toast(T.lib.messages.badFile,true);return;}let program;try{program=SimEngine.sanitize(T.lib,JSON.parse(await f.text()));}catch{toast(T.lib.messages.badFile,true);return;}replace('Open A Copy',()=>{open(program);toast(program.title+' opened.'+(T.openedNote||''));});}

 // ---- Quick search: blocks in the program, the tree, palettes and help pages ----
 function find(){
  const box=$('found'),q=plain($('find').value);if(!q){box.hidden=true;return;}const hits=[],push=(label,art,where,run,{also='',rank=0}={})=>{const l=plain(label),at=l===q?0:l.startsWith(q)?1:l.includes(q)?2:plain(also).includes(q)?3:-1;if(at>=0)hits.push([at+rank,art,label,where,run]);};
  for(const b of st.p.blocks)if(!isText(b))push(b.name,()=>T.blockIcon(b),title(b.sheet),()=>go_(b.sheet,b.id),{rank:-0.5});
  T.find(push);hits.sort((a,b)=>a[0]-b[0]);
  box.replaceChildren(...(hits.length?hits.slice(0,12).map((x,k)=>h('button',{type:'button',role:'option','aria-selected':String(!k),class:k?'':'on',onclick:()=>{box.hidden=true;$('find').value='';x[4]();}},x[1](),h('span',{},x[2]),h('span',{class:'dim'},x[3]))):[h('p',{class:'dim'},'Nothing found. '+T.findHint)]));box.hidden=false;
 }
 function findKeys(e){const list=[...$('found').querySelectorAll('button')],k=list.findIndex(b=>b.classList.contains('on'));if(e.key==='Enter'){list[Math.max(0,k)]?.click();}else if(e.key==='Escape'){$('found').hidden=true;e.target.value='';}else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&list.length){e.preventDefault();list[k]?.classList.remove('on');const n=list[(k+(e.key==='ArrowDown'?1:-1)+list.length)%list.length];n.classList.add('on');n.scrollIntoView({block:'nearest'});}}

 on(document,'keydown',e=>{
  if(Wb.busy()||!$('menu').hidden)return;const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&e.target.type!=='checkbox'&&e.target.type!=='range',mod=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
  if(e.key==='F1'){e.preventDefault();const b=selected()[0];openHelp(b&&!isText(b)?b.type:'');return;}
  if(mod&&k==='f'){e.preventDefault();toSearch();return;}if(mod&&k==='s'){e.preventDefault();if(st.view!=='sheet'&&viewOf(st).dirty?.())viewOf(st).save();else saveCopy();return;}
  if(typing)return;
  const run=mod?{z:e.shiftKey?redo:undo,y:redo,c:()=>copy(),x:cut,v:()=>paste(),d:()=>duplicate(),a:selectAll,'=':()=>setZoom(st.zoom*1.2),'+':()=>setZoom(st.zoom*1.2),'-':()=>setZoom(st.zoom/1.2),0:()=>setZoom(1)}[k]:{delete:removeSelected,backspace:removeSelected,f2:()=>{const b=selected()[0];if(b&&!isText(b))rename(b);},escape:()=>{holding=false;st.sel.clear();st.wire=null;paint();}}[k];
  if(run&&(st.view==='sheet'||['z','y'].includes(k))){if(mod&&k==='c'&&String(getSelection()))return;e.preventDefault();run();}
 });

 // ---- Drawing the page ----
 function tools_(){for(const t of T.tools)if(t){const b=$('toolbar').querySelector('[data-tool="'+t[0]+'"]');if(t[3])b.disabled=!t[3]();if(t[4])b.setAttribute('aria-pressed',String(!!t[4]()));}}
 function status(){if(!T||!st.p)return;T.status?.();$('saved').textContent=storage?used?'Saved in this browser':'':'This browser blocks saving. Use File, Save A Copy.';$('program-name').textContent=T.caption?.()||st.p.title;}
 const viewLabel=q=>q.view==='sheet'?T.sheetView:viewOf(q).label;
 function locator(){
  $('locator').replaceChildren(...chain(here()).map(n=>h(n.kind==='plain'?'span':'button',n.kind==='plain'?{}:{type:'button',onclick:()=>openNode(n)},n.label)));$('locator').scrollLeft=1e4;$('view').querySelector('span').textContent=viewLabel(st);
 }
 function drawPages(){
  keepPage();$('pages').replaceChildren(...st.pages.map((q,k)=>{const n=node(q.view==='sheet'?q.sheet:viewOf(q).node(q.focus)),b=h('button',{type:'button',class:'doc-tab',role:'tab','aria-selected':String(k===st.page),tabindex:k===st.page?0:-1,title:chain(n.id).filter(o=>o.kind!=='plain').map(o=>o.label).join(' / ')+', '+viewLabel(q),onclick:()=>toPage(k)},n.art(),h('span',{},n.label));
   on(b,'contextmenu',e=>{e.preventDefault();menu(e.clientX,e.clientY,pageItems(k),b);});on(b,'mousedown',e=>{if(e.button===1)e.preventDefault();});on(b,'auxclick',e=>{if(e.button===1)closePage(k);});return b;}));
  $('close-tab').hidden=st.pages.length<2;$('pages').children[st.page].scrollIntoView({block:'nearest',inline:'nearest'});
 }
 let shown='';
 function render(){
  const flat=st.view!=='sheet';$('sheet-view').hidden=flat;$('prop').hidden=!flat;$('sheet-tab').textContent=viewLabel(st);
  for(const [name,,when]of T.menubar)if(when)$('menubar').querySelector('[data-menu="'+name+'"]').hidden=!when();
  drawPages();locator();renderNav();renderPalette();
  if(flat){const v=viewOf(st),key=st.pages[st.page].id+st.view+st.focus;v.render($('prop'),st.focus,key===shown);shown=key;}
  else{shown='';const at=st.scroll[st.sheet]||[0,0],s=$('scroll'),key=st.pages[st.page].id+st.sheet,moved=s.dataset.sheet!==key;renderSheet();if(moved){s.dataset.sheet=key;s.scrollLeft=at[0];s.scrollTop=at[1];overview();}}
  tools_();status();side();
 }
 // The tabs on the right.
 function side(){for(const b of $('tabs').children){const on=b.dataset.tab===st.tab;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;}$('panel').setAttribute('aria-labelledby','tab-'+st.tab);T.side();}
 const showTab=tab=>{st.tab=tab;side();save();};
 function openHelp(page){st.help=page;st.tab='help';if(!st.panes.practice){st.panes.practice=true;layoutPanes();}side();$('panel').scrollTop=0;if(small())phone('tool');}
 let last=performance.now();
 // now=true: something changed by hand, so show it at once.
 function tick(now){const t=performance.now(),gone=(t-last)/1000;last=t;if(!T.tick(gone,now===true)&&now!==true)return;if(st.view==='sheet')values();else viewOf(st).tick?.();T.sideLive?.();}

 Object.assign(wb,{def,get,params,title,isSheet,edit,open,replace,erase,save,std,menus,editItems,node,kids,here,chain,grow,openNode,nodeMenu,clipItems,linkItems,go:go_,visit,openBlock,ordered,sheetBlocks,add,insert,pour,clipOf,copy,paste,remove,removeSelected,selectAll,unlink,canUnlink,arrange,rename,annotate,renameProgram,reorderDialog,slotsDialog,compositeDialog,link,linkDialog,openPalette,showJar,renderPalette,renderNav,refused,askName,toSearch,saveCopy,render,renderSheet,values,side,showTab,openHelp,tick:()=>tick(true),tools_,status,fit,setZoom,layout,phone,togglePane,layoutPanes,selected,compare,changed,special,pageItems,reveal,focusBlock,cells:()=>cells});
 T=make(wb);wb.T=T;st.sheet=T.home;st.jar=T.jars[0].id;st.tab=T.tabs[0][0];for(const id of T.openAtStart||[])st.nav.add(id);
 buildChrome();sheetInput();
 Wb.treeKeys($('nav-tree'),(e,row)=>{if(e.key!=='Delete'&&e.key!=='F2')return false;const n=node(row.dataset.key),a=n?.b&&clipItems(n)[e.key==='F2'?'Rename':'Delete'];if(a&&!a.off)a.run();return true;});
 Wb.treeKeys($('palette-tree'),(e,row)=>{if((e.key==='Enter'||e.key===' ')&&row.dataset.type){addFromPalette(row.dataset.type);return true;}return false;});

 // ---- Start ----
 const old=restore();let opened=false;
 if(old?.program)try{
  const p=SimEngine.sanitize(T.lib,old.program),v=old.view||{};
  for(const k of Object.keys(st.panes))if(typeof v.panes?.[k]==='boolean')st.panes[k]=v.panes[k];if(T.tabs.some(([id])=>id===v.tab))st.tab=v.tab;if(T.jars.some(j=>j.id===v.jar))st.jar=v.jar;
  used=true;T.restore?.(old.tool||{},p);open(p,{keep:true});st.mine=old.mine!==false;
  const pages=(Array.isArray(v.pages)?v.pages.slice(0,60):[]).map(q=>({id:++pageId,sheet:title(q?.sheet)?q.sheet:T.home,view:q?.view==='sheet'||Object.hasOwn(T.views,q?.view)?q.view:'sheet',focus:typeof q?.focus==='string'?q.focus:'',zoom:q?.zoom>=0.3&&q.zoom<=2?q.zoom:1,scroll:{},trail:[],at:-1,sel:new Set()})).filter(stands);
  if(pages.length){st.pages=pages;const k=Math.max(0,Math.min(pages.length-1,Math.round(v.page)||0));st.page=k;for(const f of PAGE)st[f]=pages[k][f];grow(here());remember();}
  opened=true;
 }catch(e){opened=false;}
 if(!opened)open(T.empty());
 layoutPanes();phone('sheet');render();
 setInterval(tick,250);ready=true;on(window,'pagehide',()=>{if(waiting)store();});
 return wb;
};

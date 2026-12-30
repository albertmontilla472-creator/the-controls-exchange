// Shared pieces of the simulators that look like Niagara Workbench: building elements, dialogs, menus, messages, dividers, tree rows and long press.
const Wb=(()=>{
 const $=id=>document.getElementById(id),on=(el,type,fn,opts)=>el.addEventListener(type,fn,opts),{icon}=SimIcons;
 function h(tag,attrs={},...kids){
  const e=document.createElement(tag);
  for(const [k,v]of Object.entries(attrs)){if(v===null||v===undefined||v===false)continue;if(k==='class')e.className=v;else if(k.startsWith('on'))on(e,k.slice(2),v);else if(k in e&&typeof v!=='string')e[k]=v;else e.setAttribute(k,v===true?'':v);}
  e.append(...kids.flat(3).filter(x=>x!==null&&x!==undefined&&x!==false));return e;
 }
 const plural=(n,word)=>n+' '+word+(n===1?'':'s'),small=()=>matchMedia('(max-width:820px)').matches,natural=(a,b)=>a.name.localeCompare(b.name,'en',{numeric:true});
 // a window lies above the whole page, so while one is open the message stands inside it
 function toast(text,bad=false){const t=toast.el??=$('toast'),d=[...document.querySelectorAll('dialog[open]')].at(-1),home=d||document.body;if(t.parentNode!==home){home.append(t);d?.addEventListener('close',()=>{if(d.contains(t))document.body.append(t);},{once:true,capture:true});}t.textContent=text;t.className=bad?'bad':'';t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>{t.hidden=true;},bad?6000:3200);}

 // ---- Windows ----
 // A window can open on top of another one. buttons and left hold [label, value]; a value may be a function: undefined keeps the window open.
 let count=0;
 function dialog({title,body,buttons=[['OK',true],['Cancel',false]],left=[],focus,wide,art,stay}){
  return new Promise(done=>{
   const id='dlg-'+(++count),box=h('dialog',{'aria-labelledby':id,class:wide===true?'wide':wide||null});let answer=false;const back=document.activeElement;
   const press=value=>{const v=typeof value==='function'?value(box):value;if(v===undefined)return;answer=v;box.close();};
   const make=(list,main)=>list.map(([label,value],k)=>h('button',{type:'button',class:main&&!k?'main':'',onclick:()=>press(value)},label)),bar=h('div',{class:'dlg-bar'},make(left),left.length?h('span',{class:'grow'}):null,make(buttons,true));
   box.append(h('div',{class:'dlg-head'},h('b',{id},title),h('button',{type:'button',class:'tool','aria-label':'Close',onclick:()=>{if(!stay?.())box.close();}},icon('close'))),h('div',{class:'dlg-body'+(art?' with-art':'')},art||null,art?h('div',{class:'dlg-in'},body):body),bar);
   on(box,'keydown',e=>{if(e.key==='Enter'&&/^(INPUT|SELECT)$/.test(e.target.tagName)&&!e.defaultPrevented){e.preventDefault();bar.querySelector('.main').click();}});
   on(box.firstChild,'pointerdown',e=>{if(e.target.closest('button'))return;const r=box.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;e.preventDefault();track(e,m=>{box.style.margin='0';box.style.left=Math.max(0,Math.min(innerWidth-60,m.clientX-dx))+'px';box.style.top=Math.max(0,Math.min(innerHeight-40,m.clientY-dy))+'px';});});
   if(stay)on(box,'cancel',e=>{if(stay())e.preventDefault();});
   on(box,'close',()=>{box.remove();if(back?.isConnected)back.focus({preventScroll:true});done(answer);},{once:true});
   document.body.append(box);box.showModal();const f=typeof focus==='string'?box.querySelector(focus):focus||bar.querySelector('.main');f?.focus();if(f?.type==='text'||f?.type==='number')f.select();
  });
 }
 const busy=()=>!!document.querySelector('dialog[open]');
 const say=(title,...lines)=>dialog({title,body:lines.map(l=>typeof l==='string'?h('p',{},l):l),buttons:[['OK',true]]});
 const sure=(title,text,yes='OK',no='Cancel')=>dialog({title,body:[text].flat().map(t=>typeof t==='string'?h('p',{},t):t),buttons:[[yes,true],[no,false]]});
 async function ask(title,label,value,{note='',max=60,rows=0,art}={}){
  const input=rows?h('textarea',{rows,maxlength:max,id:'ask'}):h('input',{type:'text',maxlength:max,id:'ask',autocomplete:'off',spellcheck:'false'});input.value=value;
  const ok=await dialog({title,art,body:[h('label',{for:'ask'},label),input,note?h('p',{class:'dim'},note):null].filter(Boolean),focus:input});return ok?input.value.trim():null;
 }
 // Fields of a window. Each has el, input and read(); read() marks a wrong entry and gives undefined.
 const choice=(list,value,change,attrs={})=>{const s=h('select',attrs,list.map(o=>{const [v,l]=Array.isArray(o)?o:[o,o];return h('option',{value:String(v)},l);}));s.value=String(value);if(change)on(s,'change',()=>change(s.value));return s;};
 function numberBox(value,{lo=-Infinity,hi=Infinity,whole=false,nan=false,change,...attrs}={}){
  const el=h('input',{type:'text',inputmode:'decimal',class:'num',autocomplete:'off',spellcheck:'false',...attrs});el.value=value===null||value===undefined?'':String(+Number(value).toPrecision(9));
  const read=()=>{const t=el.value.trim().replace(',','.');el.removeAttribute('aria-invalid');if(t===''&&nan)return null;const v=Number(t);if(t===''||!Number.isFinite(v)||v<lo||v>hi||(whole&&!Number.isInteger(v))){el.setAttribute('aria-invalid','true');el.focus();toast(!Number.isFinite(v)||t===''?'Type a number.':whole&&!Number.isInteger(v)?'Type a whole number.':'Type a number '+(lo>-1e30&&hi<1e30?'from '+lo+' to '+hi:lo>-1e30?'of '+lo+' or more':'of '+hi+' or less')+'.',true);return undefined;}return v;};
  if(change)on(el,'change',()=>{const v=read();if(v!==undefined)change(v);});return {el,read};
 }
 const check=(label,value,change,attrs={})=>{const box=h('input',{type:'checkbox',...attrs});box.checked=!!value;if(change)on(box,'change',()=>change(box.checked));return h('label',{class:'tick'},box,label);};
 const radios=(name,list,value,change)=>list.map(([v,l,off])=>{const r=h('input',{type:'radio',name,value:String(v),disabled:!!off});r.checked=String(v)===String(value);on(r,'change',()=>change(v));return h('label',{class:'tick'},r,l);});
 const line=(label,...what)=>{const id='f'+(++count),first=what[0]?.el||what[0];if(first&&/^(INPUT|SELECT|TEXTAREA)$/.test(first.tagName)&&!first.id)first.id=id;return [h('label',{for:first?.id||null},label),h('span',{class:'got'},what.map(w=>w?.el||w))];};
 const lines=(...rows)=>h('div',{class:'lines'},rows.flat());
 const group=(title,...kids)=>h('fieldset',{class:'box'},h('legend',{},title),...kids);

 // ---- Menus: the menu bar and every right-click menu ----
 // Item: {label, icon, key, run, off, tip, checked, sub, head, stay} or '-'. An item with nothing to run is gray.
 let menuBack=null,menuItems=[],subFrom=null,hover=0;
 const tidy=list=>{const out=[];for(const i of list)if(i&&(i!=='-'||(out.length&&out.at(-1)!=='-')))out.push(i);while(out.at(-1)==='-')out.pop();return out;};
 function fill(m,items){
  m.replaceChildren(...tidy(items).map(i=>{
   if(i==='-')return h('hr');if(i.head)return h('div',{class:'menu-head',role:'presentation'},i.head);
   const off=!!i.off||(i.sub?!i.sub.length:!i.run),b=h('button',{type:'button',role:i.checked===undefined?'menuitem':'menuitemcheckbox','aria-checked':i.checked===undefined?null:String(i.checked),'aria-haspopup':i.sub?'menu':null,'aria-expanded':i.sub?'false':null,class:i.sub?'more':null,disabled:off,title:i.tip||null},h('span',{class:'mi'},i.checked?icon('check'):i.icon?(typeof i.icon==='string'?icon(i.icon):i.icon):''),h('span',{},i.label),i.key?h('kbd',{},i.key):null);
   on(b,'click',()=>{if(i.sub)openSub(b,i,true);else if(i.stay)i.run();else{closeMenu(true);i.run();}});
   if(m.id==='menu')on(b,'pointerenter',e=>{if(e.pointerType!=='mouse'||small())return;clearTimeout(hover);hover=setTimeout(()=>{if(i.sub&&!off)openSub(b,i);else closeSub();},120);});
   return b;}));
 }
 function menu(x,y,items,back){
  closeMenu();const m=$('menu');menuBack=back||document.activeElement;menuItems=items;fill(m,items);
  m.hidden=false;const r=m.getBoundingClientRect();m.style.left=Math.max(4,Math.min(x,innerWidth-r.width-4))+'px';m.style.top=Math.max(4,Math.min(y,innerHeight-r.height-4))+'px';m.scrollTop=0;
  m.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
 }
 // A submenu opens to the right. A phone has no room for that, so there it takes the place of the menu.
 function openSub(b,i,focus){
  if(small()){fill($('menu'),[{label:i.label,icon:'back',stay:true,run:()=>{fill($('menu'),menuItems);$('menu').querySelector('button:not(:disabled)')?.focus();}},'-',...i.sub]);$('menu').scrollTop=0;return;}
  const m=$('submenu');closeSub();subFrom=b;b.setAttribute('aria-expanded','true');fill(m,i.sub);m.hidden=false;const r=b.getBoundingClientRect(),s=m.getBoundingClientRect();
  m.style.left=(r.right-3+s.width>innerWidth-4?Math.max(4,r.left-s.width+3):r.right-3)+'px';m.style.top=Math.max(4,Math.min(r.top-5,innerHeight-s.height-4))+'px';m.scrollTop=0;if(focus)m.querySelector('button:not(:disabled)')?.focus();
 }
 function closeSub(refocus){const m=$('submenu');if(m.hidden)return;m.hidden=true;subFrom?.setAttribute('aria-expanded','false');if(refocus)subFrom?.focus();subFrom=null;}
 function closeMenu(refocus){clearTimeout(hover);closeSub();const m=$('menu');if(m.hidden)return;m.hidden=true;for(const b of document.querySelectorAll('#menubar [aria-expanded=true]'))b.setAttribute('aria-expanded','false');if(refocus&&menuBack?.isConnected)menuBack.focus({preventScroll:true});}
 const below=(e,items)=>{const b=e.currentTarget,r=b.getBoundingClientRect();menu(r.left,r.bottom,items,b);};
 function menubar(list){
  $('menubar').replaceChildren(...list.map(([name,items])=>h('button',{type:'button','aria-haspopup':'menu','aria-expanded':'false','data-menu':name,onclick:e=>{const b=e.currentTarget,was=b.getAttribute('aria-expanded')==='true';closeMenu();if(was)return;const r=b.getBoundingClientRect();menu(r.left,r.bottom+2,items(),b);b.setAttribute('aria-expanded','true');},onpointerenter:e=>{if(!$('menu').hidden&&menuBack?.closest?.('#menubar')&&menuBack!==e.currentTarget)e.currentTarget.click();}},name)));
 }
 function menuKeys(){
  for(const id of ['menu','submenu'])on($(id),'keydown',e=>{
   const list=[...$(id).querySelectorAll('button:not(:disabled)')],now=document.activeElement,k=list.indexOf(now),child=id==='submenu';
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();list[(k+(e.key==='ArrowDown'?1:-1)+list.length)%list.length]?.focus();}
   else if(child&&(e.key==='Escape'||e.key==='ArrowLeft')){e.preventDefault();closeSub(true);}
   else if(e.key==='Escape'||e.key==='Tab'){e.preventDefault();closeMenu(true);}
   else if(e.key==='ArrowRight'&&now.getAttribute('aria-haspopup')){e.preventDefault();now.click();}
   else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&menuBack?.closest?.('#menubar')){const all=[...$('menubar').querySelectorAll('button[aria-haspopup]:not([hidden])')];all[(all.indexOf(menuBack)+(e.key==='ArrowRight'?1:-1)+all.length)%all.length].click();}
   else if(e.key.length===1){const next=[...list.slice(k+1),...list.slice(0,k+1)].find(b=>b.children[1].textContent.toLowerCase().startsWith(e.key.toLowerCase()));if(next)next.focus();}
   e.stopPropagation();
  });
  on($('submenu'),'pointerenter',()=>clearTimeout(hover));for(const id of ['menu','submenu'])on($(id),'contextmenu',e=>e.preventDefault());
  on(document,'pointerdown',e=>{if(!e.target.closest('#menu,#submenu,#menubar'))closeMenu();if(!e.target.closest('.find'))$('found').hidden=true;},true);
 }
 // Press and hold is the right-click of a phone. Android sends the menu event itself, an iPhone doesn't.
 function longPress(where){
  let press=0,held=false;const letGo=()=>clearTimeout(press);
  on(document,'touchstart',e=>{letGo();held=false;const p=e.touches[0],to=e.target.closest?.(where);if(e.touches.length!==1||!to)return;press=setTimeout(()=>{held=true;to.dispatchEvent(new MouseEvent('contextmenu',{clientX:p.clientX,clientY:p.clientY,bubbles:true,cancelable:true}));},560);},{passive:true});
  for(const t of ['touchmove','touchcancel','contextmenu'])on(document,t,letGo,{passive:true});on(document,'touchend',e=>{letGo();if(held&&e.cancelable)e.preventDefault();held=false;},{passive:false});
 }

 function track(e,move,end=()=>{}){const m=x=>{if(x.pointerId===e.pointerId)move(x);},u=x=>{if(x.pointerId!==e.pointerId)return;removeEventListener('pointermove',m);removeEventListener('pointerup',u);removeEventListener('pointercancel',u);end(x,x.type==='pointercancel');};on(window,'pointermove',m);on(window,'pointerup',u);on(window,'pointercancel',u);}
 function splitter(el,name,{size,vertical,sign=1,min=200,max=()=>480,done}){
  const read=()=>vertical?size().offsetHeight:size().offsetWidth,top=()=>Math.max(min,max()),tell=()=>{for(const [k,v]of [['min',min],['max',top()],['now',Math.min(top(),Math.max(min,read()))]])el.setAttribute('aria-value'+k,String(Math.round(v)));};
  const set=v=>{$('app').style.setProperty(name,Math.max(min,Math.min(top(),v))+'px');tell();done();};tell();on(el,'focus',tell);
  on(el,'pointerdown',e=>{e.preventDefault();const from=vertical?e.clientY:e.clientX,was=read();track(e,x=>set(was+sign*((vertical?x.clientY:x.clientX)-from)));});
  on(el,'keydown',e=>{const d={ArrowLeft:-16,ArrowRight:16,ArrowUp:-16,ArrowDown:16}[e.key];if(d){e.preventDefault();set(read()+sign*d);}});
 }

 // ---- Trees ----
 function treeRow({level,open,label,art,selected,dim,run,twist,data,menuFor,title}){
  const row=h('div',{class:'row'+(selected?' on':'')+(dim?' dim':''),role:'treeitem',tabindex:'-1','aria-level':level+1,'aria-selected':String(!!selected),'aria-expanded':open===undefined?null:String(open),title:title||null,...data},
   h('span',{class:'twist'+(open===undefined?' none':open?' open':'')}),art,h('span',{class:'name'},label));
  row.style.setProperty('--level',level);
  on(row,'click',e=>{if(twist&&e.target.closest('.twist'))twist();else run(e);});if(twist)on(row,'dblclick',e=>{if(!e.target.closest('.twist')&&row.getAttribute('aria-expanded')==='false')twist();});
  on(row,'mousedown',e=>{if(e.button===1)e.preventDefault();});on(row,'auxclick',e=>{if(e.button===1)run(e);});
  row.twist=twist;row.isOpen=open;row.run=run;if(menuFor)on(row,'contextmenu',e=>{e.preventDefault();row.focus({preventScroll:true});menuFor(e.clientX,e.clientY,row);});
  return row;
 }
 function treeKeys(tree,extra=()=>false){
  on(tree,'keydown',e=>{
   const list=[...tree.querySelectorAll('[role=treeitem]')],k=list.indexOf(document.activeElement);if(k<0)return;const row=list[k];
   const to={ArrowDown:k+1,ArrowUp:k-1,Home:0,End:list.length-1}[e.key];
   if(to!==undefined){e.preventDefault();list[Math.max(0,Math.min(list.length-1,to))].focus();return;}
   if((e.key==='ArrowRight'&&row.isOpen===false)||(e.key==='ArrowLeft'&&row.isOpen)){e.preventDefault();const key=row.dataset.key;row.twist();[...tree.querySelectorAll('[role=treeitem]')].find(r=>r.dataset.key===key)?.focus();}
   else if(e.key==='ArrowLeft'){e.preventDefault();for(let n=k-1;n>=0;n--)if(+list[n].getAttribute('aria-level')<+row.getAttribute('aria-level')){list[n].focus();break;}}
   else if(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey)){e.preventDefault();const r=row.getBoundingClientRect();row.dispatchEvent(new MouseEvent('contextmenu',{clientX:r.left+40,clientY:r.bottom,bubbles:true}));}
   else if(extra(e,row)){e.preventDefault();e.stopPropagation();}
   else if(e.key==='Enter'||e.key===' '){e.preventDefault();row.run(e);}
  });
  on(tree,'focusin',e=>{if(e.target.getAttribute('role')==='treeitem')for(const r of tree.querySelectorAll('[tabindex="0"]'))if(r!==e.target)r.tabIndex=-1;e.target.tabIndex=0;});
 }
 function fillTree(tree,list){const old=tree.scrollTop,held=tree.contains(document.activeElement)?document.activeElement.dataset.key:'';tree.replaceChildren(...list);tree.scrollTop=old;const first=list.find(r=>r.classList.contains('on'))||list[0];if(first)first.tabIndex=0;if(held)list.find(r=>r.dataset.key===held)?.focus({preventScroll:true});}

 // A list to pick rows from: one, or several with Ctrl and Shift. items: [{key, cells or name, art}]. Used by Reorder, Select Points and the tables of views.
 function pickList(label,items,{sel=new Set(),many=false,change=()=>{},open=()=>{},cls='reorder-list'}={}){
  let list=items,last=[...sel][0]??items[0]?.key;const box=h('div',{class:cls,role:'listbox','aria-label':label,'aria-multiselectable':many?'true':null,tabindex:items.length?null:0});
  const draw=focus=>{const top=box.scrollTop;if(!list.some(i=>i.key===last))last=list[0]?.key;box.replaceChildren(...list.map(i=>h('div',{class:'reorder-row',role:'option',tabindex:i.key===last?0:-1,'aria-selected':String(sel.has(i.key)),'data-key':i.key},i.art?.()||null,h('span',{},i.name))));box.scrollTop=top;const row=[...box.children].find(r=>r.dataset.key===String(last));if(focus)row?.focus({preventScroll:true});if(focus!==false)row?.scrollIntoView({block:'nearest'});};
  const choose=(key,e)=>{if(many&&e.shiftKey){const [a,b]=[list.findIndex(i=>i.key===last),list.findIndex(i=>i.key===key)].sort((p,q)=>p-q);sel.clear();for(let k=a;k<=b;k++)sel.add(list[k].key);}else if(many&&(e.ctrlKey||e.metaKey)){if(sel.has(key))sel.delete(key);else sel.add(key);last=key;}else{sel.clear();sel.add(key);last=key;}draw(true);change();};
  on(box,'click',e=>{const row=e.target.closest('.reorder-row');if(row)choose(row.dataset.key,e);});on(box,'dblclick',e=>{const row=e.target.closest('.reorder-row');if(row)open(row.dataset.key);});
  on(box,'keydown',e=>{const k=list.findIndex(i=>i.key===last),step={ArrowUp:-1,ArrowDown:1}[e.key];if(e.key==='Enter'){e.preventDefault();e.stopPropagation();open(last);return;}if(!step||!list.length)return;e.preventDefault();if(e.altKey)return;choose(list[Math.max(0,Math.min(list.length-1,k+step))].key,{shiftKey:false});});
  draw(false);return {el:box,sel,draw,get list(){return list;},set(next){list=next;for(const k of [...sel])if(!list.some(i=>i.key===k))sel.delete(k);draw(false);}};
 }
 // Two list boxes with arrows between them are built from pickList by the tools.

 const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],two=n=>String(n).padStart(2,'0');
 const clockText=t=>{const d=new Date(t),hh=d.getUTCHours();return DAYS[d.getUTCDay()]+' '+(hh%12||12)+':'+two(d.getUTCMinutes())+':'+two(d.getUTCSeconds())+(hh<12?' AM':' PM');};
 const plain=t=>String(t).toLowerCase().replace(/[^a-z0-9]/g,'');
 function download(name,data){const a=h('a',{href:URL.createObjectURL(new Blob([data],{type:'application/json'})),download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
 return {$,on,h,icon,plural,small,natural,toast,dialog,busy,say,sure,ask,choice,numberBox,check,radios,line,lines,group,menu,menubar,menuKeys,below,closeMenu,longPress,track,splitter,treeRow,treeKeys,fillTree,pickList,DAYS,two,clockText,plain,download};
})();

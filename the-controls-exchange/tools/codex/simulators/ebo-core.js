// Shared pieces of the EBO simulator's windows: building elements, menus, dialogs, messages, dividers and long press.
const Ui=(()=>{
 const $=id=>document.getElementById(id),{icon}=EboIcons;
 function h(tag,at={},...kids){
  const n=document.createElement(tag);
  for(const [k,v]of Object.entries(at)){if(v===undefined||v===null||v===false)continue;if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else if(k==='class')n.className=v;else if(k==='value')n.value=v;else if(k==='checked'||k==='disabled'||k==='selected'||k==='hidden')n[k]=!!v;else n.setAttribute(k,v===true?'':v);}
  for(const k of kids.flat(3))if(k!==null&&k!==undefined&&k!==false)n.append(k);return n;
 }
 const small=()=>matchMedia('(max-width:820px)').matches;
 // a window lies above the whole page, so while one is open the message stands inside it
 function toast(text,bad=false){const t=toast.el??=$('toast'),d=[...document.querySelectorAll('dialog[open]')].at(-1),home=d||document.body;if(t.parentNode!==home){home.append(t);d?.addEventListener('close',()=>{if(d.contains(t))document.body.append(t);},{once:true,capture:true});}t.textContent=text;t.className=bad?'bad':'';t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>{t.hidden=true;},bad?6000:3200);}
 // ---- Dialogs. A button's run() can return false to keep the dialog open.
 let after=null;
 function dialog({title,body,buttons,cls='',focus,done}){
  const d=$('dialog'),back=document.activeElement;if(d.open)d.close();
  const close=()=>{d.close();};
  const list=buttons||[{label:'OK',main:true}],form=h('form',{method:'dialog',onsubmit:e=>{e.preventDefault();list.find(b=>b.main)&&press(list.find(b=>b.main));}},h('div',{class:'dlg-body'},body),h('div',{class:'dlg-bar'},list.map(b=>h('button',{type:b.main?'submit':'button',class:b.main?'main':'',onclick:b.main?undefined:()=>press(b)},b.label))));
  function press(b){if(b.run&&b.run()===false)return;if(d.contains(form))close();}
  d.className=cls;d.replaceChildren(h('div',{class:'dlg-head'},h('h2',{id:'dlg-title'},title),h('button',{type:'button',class:'x','aria-label':'Close',title:'Close',onclick:close},icon('close'))),form);
  after=()=>{done?.();if(back?.isConnected&&!d.open)back.focus({preventScroll:true});};
  d.showModal();const f=focus&&form.querySelector(focus)||form.querySelector('input:not([type=checkbox]),select,textarea')||form.querySelector('button.main');f?.focus();if(f?.select&&f.type!=='checkbox')f.select();return d;
 }
 const say=(title,...lines)=>dialog({title,body:lines.map(l=>typeof l==='string'?h('p',{},l):l)});
 const ask=(title,label,value,run)=>dialog({title,body:h('label',{class:'field'},h('span',{},label),h('input',{id:'ask',type:'text',value,maxlength:60,autocomplete:'off'})),buttons:[{label:'OK',main:true,run:()=>run($('ask').value.trim())},{label:'Cancel'}]});
 const sure=(title,text,label,run)=>dialog({title,body:[text].flat().map(t=>h('p',{},t)),buttons:[{label,main:true,run},{label:'Cancel'}],focus:'button.main'});
 const field=(label,input,hint)=>h('label',{class:'field'},h('span',{},label),input,hint&&h('small',{},hint));
 const check=(label,on,change,o={})=>h('label',{class:'check'},h('input',{type:'checkbox',checked:on,...o,onchange:e=>change?.(e.target.checked)}),label);
 const pick=(list,value,change,o={})=>h('select',{...o,onchange:e=>change?.(e.target.value)},list.map(([v,l])=>h('option',{value:v,selected:String(v)===String(value)},l)));
 // ---- Menus
 let origin=null,parent=null,timer=0;
 function fill(box,items,sub){
  box.replaceChildren(...items.filter((it,k)=>it&&!(it==='-'&&(k===items.length-1||!k||items[k-1]==='-'))).map(it=>{
   if(it==='-')return h('div',{class:'line',role:'separator'});if(it.head)return h('div',{class:'mhead'},it.head);
   const b=h('button',{type:'button',role:it.on===undefined?'menuitem':'menuitemcheckbox','aria-checked':it.on===undefined?undefined:String(!!it.on),'aria-haspopup':it.sub?'menu':undefined,disabled:it.off,title:it.tip,tabindex:'-1',class:it.on?'ticked':''},h('span',{class:'mi'},it.on?icon('check'):it.icon?icon(it.icon):null),h('span',{class:'ml'},it.label),h('span',{class:'mk'},it.sub?'▸':it.key||''));
   if(it.sub){const open=focus=>openSub(b,it.sub,focus);b.addEventListener('click',()=>open(true));b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(timer);timer=setTimeout(()=>open(false),140);}});b.openSub=open;}
   else{b.addEventListener('click',()=>{const f=it.run;closeMenu(true);f?.();});if(!sub)b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(timer);timer=setTimeout(closeSub,200);}});}
   return b;
  }));
 }
 const place=(box,x,y)=>{box.hidden=false;box.style.left='0px';box.style.top='0px';const r=box.getBoundingClientRect();box.style.left=Math.max(4,Math.min(x,innerWidth-r.width-4))+'px';box.style.top=Math.max(4,Math.min(y,innerHeight-r.height-4))+'px';};
 function menu(x,y,items,back){closeMenu();origin=back||document.activeElement;const m=$('menu');fill(m,items);place(m,x,y);m.querySelector('button:not(:disabled)')?.focus({preventScroll:true});}
 function openSub(b,items,focus){clearTimeout(timer);const m=$('submenu');if(parent!==b){closeSub();parent=b;b.setAttribute('aria-expanded','true');fill(m,items,true);const r=b.getBoundingClientRect();m.hidden=false;const w=m.offsetWidth;place(m,r.right+w>innerWidth-4&&!small()?r.left-w:Math.min(r.right-2,innerWidth-w-4),r.top-5);}if(focus)m.querySelector('button:not(:disabled)')?.focus({preventScroll:true});}
 function closeSub(focus){const m=$('submenu');if(m.hidden)return;m.hidden=true;parent?.setAttribute('aria-expanded','false');if(focus===true)parent?.focus();parent=null;}
 function closeMenu(focus){clearTimeout(timer);closeSub();const m=$('menu');if(m.hidden)return;m.hidden=true;document.querySelectorAll('[data-menu][aria-expanded=true]').forEach(b=>b.setAttribute('aria-expanded','false'));if(focus&&origin?.isConnected)origin.focus({preventScroll:true});}
 const below=(b,items)=>{const r=b.getBoundingClientRect(),open=b.getAttribute('aria-expanded')==='true';closeMenu();if(open)return;menu(r.left,r.bottom+1,items,b);b.setAttribute('aria-expanded','true');};
 function menubar(box,list){
  box.replaceChildren(...list.map(([name,items],k)=>h('button',{type:'button','data-menu':name,'aria-haspopup':'menu','aria-expanded':'false',onclick:e=>below(e.currentTarget,items()),onpointerenter:e=>{const open=box.querySelector('[aria-expanded=true]');if(open&&open!==e.currentTarget&&e.pointerType==='mouse')below(e.currentTarget,items());},onkeydown:e=>{const all=[...box.children],to=e.key==='ArrowRight'?k+1:e.key==='ArrowLeft'?k-1:null;if(to!==null){e.preventDefault();all[(to+all.length)%all.length].focus();}else if(e.key==='ArrowDown'){e.preventDefault();below(e.currentTarget,items());}}},name)));
 }
 function menuKeys(e){
  const inSub=$('submenu').contains(document.activeElement),box=inSub?$('submenu'):$('menu'),all=[...box.querySelectorAll('button:not(:disabled)')],k=all.indexOf(document.activeElement);
  const go=n=>{e.preventDefault();all[(n+all.length)%all.length]?.focus();};
  if(e.key==='ArrowDown')go(k+1);else if(e.key==='ArrowUp')go(k<0?-1:k-1);else if(e.key==='Home')go(0);else if(e.key==='End')go(-1);
  else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();inSub?closeSub(true):closeMenu(true);}else if(e.key==='Tab')closeMenu();
  else if(e.key==='ArrowRight'){const b=document.activeElement;if(b?.openSub){e.preventDefault();b.openSub(true);}else step(1);}else if(e.key==='ArrowLeft'){if(inSub){e.preventDefault();closeSub(true);}else step(-1);}
  else if(e.key.length===1&&/\S/.test(e.key)){const hit=[...all.slice(k+1),...all.slice(0,k+1)].find(b=>b.querySelector('.ml').textContent.toLowerCase().startsWith(e.key.toLowerCase()));if(hit){e.preventDefault();hit.focus();}}
  function step(n){const open=document.querySelector('[data-menu][aria-expanded=true]');if(!open)return;e.preventDefault();const bar=[...open.parentNode.children],next=bar[(bar.indexOf(open)+n+bar.length)%bar.length];next.click();}
 }
 // Right-click with a mouse, or a long press on a touch screen. The handler gets the place and the element that was pressed.
 function context(box,open){
  box.addEventListener('contextmenu',e=>{e.preventDefault();if(context.held){context.held=false;return;}open(e.clientX,e.clientY,e.target);});
  let t=0,at=null;const stop=()=>{clearTimeout(t);at=null;};
  box.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;at=[e.clientX,e.clientY];const target=e.target;t=setTimeout(()=>{if(!at)return;context.held=true;context.fired=Date.now();open(at[0],at[1],target);setTimeout(()=>{context.held=false;},900);},520);});
  box.addEventListener('pointermove',e=>{if(at&&Math.hypot(e.clientX-at[0],e.clientY-at[1])>9)stop();});for(const n of ['pointerup','pointercancel'])box.addEventListener(n,stop);
 }
 // Double-click that still works when the first click redraws what was clicked. key(target) names the thing under the pointer.
 function double(box,key,run){let last={};box.addEventListener('pointerdown',e=>{if(e.button)return;const k=key(e.target),same=k&&k===last.k&&e.timeStamp-last.t<480&&Math.hypot(e.clientX-last.x,e.clientY-last.y)<8;last=same?{}:{k,t:e.timeStamp,x:e.clientX,y:e.clientY};if(same)addEventListener('pointerup',()=>setTimeout(()=>run(k)),{once:true});});}
 // One open tab: its button, and a cross for the mouse. The arrow keys move between tabs, Delete closes one.
 function tab(name,ic,on,open,close,strip,k){
  const keys=e=>{const all=[...$(strip).querySelectorAll('[role=tab]')],to=all[k+({ArrowRight:1,ArrowLeft:-1}[e.key]||0)];if(e.key==='Delete'){e.preventDefault();close();}else if(to&&to!==all[k]){e.preventDefault();to.click();}else return;$(strip).querySelector('[aria-selected=true]')?.focus();};
  return h('div',{class:'wtab'+(on?' on':''),role:'presentation'},h('button',{type:'button',role:'tab','aria-selected':String(on),'aria-keyshortcuts':'Delete',tabindex:on?'0':'-1',onclick:open,onkeydown:keys,onauxclick:e=>{if(e.button===1){e.preventDefault();close();}}},icon(ic),name),h('span',{class:'x','aria-hidden':'true',title:'Close',onclick:close},icon('close')));
 }
 const justHeld=()=>Date.now()-(context.fired||0)<700;
 function track(e,move,end=()=>{}){const m=x=>{if(x.pointerId===e.pointerId)move(x);},u=x=>{if(x.pointerId!==e.pointerId)return;removeEventListener('pointermove',m);removeEventListener('pointerup',u);removeEventListener('pointercancel',u);end(x);};addEventListener('pointermove',m);addEventListener('pointerup',u);addEventListener('pointercancel',u);}
 // A divider changes a CSS length on :root. sign: 1 grows when dragged right or down.
 function splitter(bar,name,{min,max,sign=1,down=false,done}){
  const root=document.documentElement,get=()=>parseFloat(getComputedStyle(root).getPropertyValue(name)),put=v=>{const m=typeof max==='function'?max():max;root.style.setProperty(name,Math.round(Math.max(min,Math.min(m,v)))+'px');say();},say=()=>{const v=Math.round(get());if(Number.isFinite(v)){bar.setAttribute('aria-valuenow',v);bar.setAttribute('aria-valuemin',min);bar.setAttribute('aria-valuetext',v+' pixels');}};say();
  bar.addEventListener('pointerdown',e=>{e.preventDefault();const from=get(),at=down?e.clientY:e.clientX;track(e,x=>{put(from+((down?x.clientY:x.clientX)-at)*sign);done?.(false);},()=>done?.(true));});
  bar.addEventListener('keydown',e=>{const k={ArrowLeft:-16,ArrowUp:-16,ArrowRight:16,ArrowDown:16}[e.key];if(!k)return;e.preventDefault();put(get()+k*sign);done?.(true);});
 }
 function download(name,data,type='application/json'){const a=h('a',{href:URL.createObjectURL(new Blob([data],{type})),download:name.replace(/[^\w .()-]+/g,'_')});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
 function openFile(run){const f=$('file');f.value='';f.onchange=()=>{const x=f.files[0];if(!x)return;if(x.size>4e6)return toast('That file is too large.',true);x.text().then(t=>{let v;try{v=JSON.parse(t);}catch{return toast('That file is not a practice file from this simulator.',true);}run(v,x.name);});};f.click();}
 function init(){
  $('dialog').addEventListener('close',()=>{const f=after;after=null;f?.();});
  $('dialog').addEventListener('pointerdown',e=>{if(!e.target.closest('.dlg-head')||e.target.closest('button'))return;const d=$('dialog'),r=d.getBoundingClientRect();e.preventDefault();const dx=e.clientX-r.left,dy=e.clientY-r.top;track(e,m=>{d.style.margin='0';d.style.left=Math.max(0,Math.min(innerWidth-60,m.clientX-dx))+'px';d.style.top=Math.max(0,Math.min(innerHeight-40,m.clientY-dy))+'px';},()=>{});});
  $('dialog').addEventListener('close',()=>{for(const k of ['margin','left','top'])$('dialog').style[k]='';});
  addEventListener('pointerdown',e=>{if(!$('menu').hidden&&!e.target.closest('#menu,#submenu,[data-menu]'))closeMenu();},true);
  for(const id of ['menu','submenu']){$(id).addEventListener('keydown',menuKeys);$(id).addEventListener('contextmenu',e=>e.preventDefault());}
  addEventListener('resize',()=>closeMenu());addEventListener('blur',()=>closeMenu());
 }
 return {$,h,icon,small,toast,dialog,say,ask,sure,field,check,pick,menu,closeMenu,below,menubar,context,double,tab,justHeld,track,splitter,download,openFile,init};
})();

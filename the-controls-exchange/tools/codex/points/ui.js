const $=id=>document.getElementById(id),ids=Systems.map(s=>s.id),state=Object.fromEntries(Systems.map(s=>[s.id,{on:Points.start(s),front:s.prefix,about:['','','']}]));
let now=ids[0],timer=0,chosen='',check=false;
const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// ---- what was found (edition 6.66): kept in this browser only, one sheet per system and equipment name. Since 6.68 with [project, date, checked by]
const KEY='controls-exchange-checkout-v1',text=(v,n)=>typeof v==='string'?v.replace(/\s+/g,' ').slice(0,n):'',full=row=>row[0]!==''||!!row[1]||!!row[2],SHEET=new RegExp('^('+ids.join('|')+')[|][A-Za-z0-9_.-]{0,32}$'),DAY=/^\d{4}-\d\d-\d\d$/;
let who=['',''];   // project and tester as they were typed last: a new sheet begins with them
function read(){
 const sheets={};let raw;try{raw=JSON.parse(localStorage.getItem(KEY))}catch{}
 const last=Array.isArray(raw?.who)?raw.who:[];who=[text(last[0],60),text(last[1],60)];
 for(const [name,x]of Object.entries(raw?.sheets||{})){if(!SHEET.test(name)||!x||typeof x!=='object')continue;const rows={};for(const [key,row]of Object.entries(x.rows||{}))if(/^[A-Za-z0-9_]{1,24}[/](AI|BI|AO|BO)$/.test(key)&&Array.isArray(row)){const clean=[row[0]===1||row[0]===0?row[0]:'',text(row[1],80),text(row[2],500)];if(full(clean))rows[key]=clean;}
  const about=Array.isArray(x.about)?x.about:[];
  if(Object.keys(rows).length)sheets[name]={t:Number(x.t)||0,on:Array.isArray(x.on)?x.on.filter(o=>typeof o==='string'):null,about:[text(about[0],60),DAY.test(about[1])?about[1]:'',text(about[2],60)],rows};}
 return sheets;
}
let sheets=read(),kept=true;
const nameOf=id=>id+'|'+state[id].front,mineOf=id=>sheets[nameOf(id)];
// another tab may have written in between, so every change starts from what is stored now
function keep(change){if(kept)sheets=read();change(sheets);const known=who.some(Boolean);try{Object.keys(sheets).length||known?localStorage.setItem(KEY,JSON.stringify({v:1,sheets,...(known?{who}:{})})):localStorage.removeItem(KEY);kept=true;}catch{kept=false;}}
function options(id,saved=mineOf(id)?.on){if(!saved)return;const s=system(id);state[id].on=new Set(s.options.map(o=>o[0]).filter(o=>saved.includes(o)));for(const c of box(id).querySelectorAll('[data-option]'))c.checked=state[id].on.has(c.dataset.option);}
// project, date and tester of the sheet that is open
function about(id){const mine=mineOf(id),old=sheets[from]?.about;state[id].about=mine?[...mine.about]:[old?.[0]||who[0],'',old?.[2]||who[1]];for(const f of box(id).querySelectorAll('[data-about]'))f.value=state[id].about[f.dataset.about];}
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10);},day=v=>v?new Date(v+'T12:00').toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}):'';
const tally=(id,rows)=>{const keys=Points.places(system(id),state[id].on).flatMap(p=>p.rows.map(r=>r[1]+'/'+r[2])),done=keys.map(k=>rows?.[k]?.[0]);return {all:keys.length,good:done.filter(x=>x===1).length,bad:done.filter(x=>x===0).length};};
let from='',sure=0,asked=0,begun=null;
function status(id){
 const root=box(id),mine=mineOf(id),n=tally(id,mine?.rows),done=n.good+n.bad,front=state[id].front,bars=root.querySelectorAll('.line i'),result=`${done} of ${n.all} points tested${n.bad?`, ${n.bad} failed`:''}`;
 root.querySelector('.progress').textContent=!kept?'This browser does not keep entries, so print or copy the sheet before you close the page.':mine?`${front||'Without a name'}: ${result}. Saved in this browser only. To take it to another device, print it as a PDF or copy it for Excel.`:'Fill it in here or print it. Your entries stay in this browser, so print or copy the sheet when you are done.';
 bars[0].style.width=n.good/n.all*100+'%';bars[1].style.width=n.bad/n.all*100+'%';root.querySelector('.line').hidden=!mine;
 // the sheets of this system first, then those of the others with the kind of equipment behind the name
 const own=x=>x.startsWith(id+'|'),all=Object.keys(sheets).sort((a,b)=>own(b)-own(a)||a.localeCompare(b,'en',{numeric:true})),label=x=>esc(x.split('|')[1]||'Without a name'),old=from&&from!==nameOf(id)&&sheets[from]&&!mine&&own(from)?from:'';
 const list=(open,kind)=>all.map(x=>`<button type="button" data-sheet="${esc(x)}"${x===open?' aria-current="true"':''}>${label(x)}${kind||!own(x)?` <span>${esc(system(x.split('|')[0]).name)}</span>`:''}</button>`).join('');
 root.querySelector('.fresh').textContent=old?`New sheet ${front||'without a name'}. ${old.split('|')[1]||'The one without a name'} is kept.`:'';
 root.querySelector('.sheets').innerHTML=(old&&front?`<button type="button" data-rename="${esc(old)}">Rename ${label(old)} to ${esc(front)}</button>`:'')+(all.length>1||all.length&&!mine?'<span>Your sheets</span>'+list(nameOf(id)):'');
 all.sort((a,b)=>sheets[b].t-sheets[a].t);$('mine').innerHTML=all.length?'<span>Your checkout sheets</span>'+list('',true):'';
 root.querySelector('.clear').innerHTML=mine?`<button type="button" data-clear${sure?' class="sure"':''}>${sure?'Clear '+label(nameOf(id))+' for good':'Clear this sheet'}</button>`:'';
 // the same on paper
 const unit=front?': '+front:'';root.querySelector('.unit').textContent=unit;root.querySelector('.which').textContent=system(id).name+unit;
 [...state[id].about.map((v,i)=>i===1?day(v):v),mine?result:''].forEach((v,i)=>{const x=root.querySelectorAll('.paper b')[i];x.textContent=v;x.parentElement.classList.toggle('is-filled',!!v);});
}
function pick(id,name){from='';state[id].front=name;box(id).querySelector('[data-front]').value=name;options(id);about(id);draw(id);}
// A long value or note takes the lines it needs. Older browsers get the height from here.
const grows=CSS.supports('field-sizing','content'),grow=root=>{if(!grows)for(const f of root.querySelectorAll('.result textarea')){f.style.height='auto';if(f.scrollHeight)f.style.height=f.scrollHeight+2+'px';}};
const box=id=>$('system-'+id),system=id=>Systems.find(s=>s.id===id);
function draw(id){
 const s=system(id),mine=state[id],list=Points.places(s,mine.on),n=Points.count(list),root=box(id);
 root.querySelector('tbody').outerHTML=Table(s,list,mine.front,check,mineOf(id)?.rows);status(id);
 const marks=root.querySelector('.marks'),old=new Map([...marks.children].map(m=>[m.dataset.place,m]));
 list.forEach((p,i)=>{if(p.x==null)return;let m=old.get(p.id);old.delete(p.id);if(!m){m=document.createElement('a');m.className='mark is-new';m.dataset.place=p.id;requestAnimationFrame(()=>requestAnimationFrame(()=>m.classList.remove('is-new')));}
  m.href='#'+id+(check?'/checkout':'')+'/'+p.id;m.innerHTML=(i+1)+'<span class="sr-only"> '+esc(p.name)+'</span>';m.title=p.name;marks.append(m);});
 for(const m of old.values())m.remove();
 for(const k of ['AI','BI','AO','BO'])root.querySelector('[data-count="'+k+'"]').textContent=n[k];
 root.querySelector('[data-count="all"]').textContent=n.AI+n.BI+n.AO+n.BO;grow(root);
}
function light(id,place){for(const m of box(id).querySelectorAll('.is-on'))m.classList.remove('is-on');if(place)for(const m of box(id).querySelectorAll('[data-place="'+place+'"]'))m.classList.add('is-on');}
// The points list or the checkout sheet: the same points, other columns.
function show(on){
 if(on===check)return;check=on;document.documentElement.classList.toggle('checking',on);
 for(const id of ids){const root=box(id);root.querySelector('[name="view-'+id+'"][value="'+(on?'check':'list')+'"]').checked=true;root.querySelector('thead').innerHTML=Heads[on?1:0];draw(id);if(id===now)light(id,chosen);}
 for(const x of document.querySelectorAll('[data-in]'))x.hidden=(x.dataset.in==='check')!==on;
}
const address=()=>history.replaceState(null,'','#'+now+(check?'/checkout':''));
function open(id){
 if(id!==now){clearTimeout(sure);sure=0;}
 now=id;document.documentElement.dataset.list=id;for(const x of ids)box(x).hidden=x!==id;const r=document.querySelector('.pick input[value="'+id+'"]');if(r)r.checked=true;
 if(!mineOf(id)){const day=state[id].about[1];about(id);if(day){state[id].about[1]=day;box(id).querySelector('[data-about="1"]').value=day;}}status(id);grow(box(id));
}
function go(){
 // #ahu, #ahu/oat, #ahu/checkout or #ahu/checkout/oat
 const parts=location.hash.slice(1).split('/'),sheet=parts.includes('checkout');let [id,place='']=parts.filter(p=>p!=='checkout');if(sheet&&!id)id=now;if(!ids.includes(id))return;open(id);if(sheet)show(true);else if(!place)show(false);chosen=place||'';light(id,chosen);if(sheet&&!place)requestAnimationFrame(()=>box(id).querySelector('.top').nextElementSibling.scrollIntoView({block:'start'}));
 // a link to a place that only some units have switches its option on
 const extra=place&&system(id).places.find(p=>p.id===place);if(extra&&!box(id).querySelector('tr[data-place="'+place+'"]')){const option=extra.rows.map(r=>r[6]).find(Boolean);if(option){options(id,[...state[id].on,option]);draw(id);light(id,chosen);}}
 if(place){const row=document.querySelector('#system-'+id+' tr[data-place="'+place+'"]');if(row){row.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});const cell=row.querySelector('th');cell.tabIndex=-1;cell.focus({preventScroll:true});}}
}
function say(text){$('say').textContent=text;clearTimeout(timer);timer=setTimeout(()=>{$('say').textContent='';},6000);}
document.addEventListener('change',event=>{
 const t=event.target;
 if(t.name==='system'){open(t.value);address();}
 if(t.name.startsWith('view-')){show(t.value==='check');address();}
 if(t.dataset.option){const on=state[now].on;t.checked?on.add(t.dataset.option):on.delete(t.dataset.option);if(mineOf(now))keep(all=>{if(all[nameOf(now)])Object.assign(all[nameOf(now)],{on:[...on],t:Date.now()});});draw(now);}
});
document.addEventListener('input',event=>{const t=event.target;if(t.matches('[data-front]')){
  // VAV-1/2 and VAV 12 get a dash, so that they do not become the sheet of VAV-12 or VAV12. What stands in the box is the name of the sheet.
  const name=t.value.trim().replace(/[^A-Za-z0-9_.-]+/g,'-').replace(/^-+/,'').slice(0,32);if(name!==t.value.trim()){const at=t.selectionStart;t.value=name;t.setSelectionRange(at,at);}
  // A date that was typed before the first result belongs to this visit, so it stays while the name is typed.
  const day=mineOf(now)?'':state[now].about[1];state[now].front=name;sure=0;options(now,mineOf(now)?.on||begun);about(now);if(day&&!mineOf(now)){state[now].about[1]=day;box(now).querySelector('[data-about="1"]').value=day;}draw(now);}
 if(t.dataset.about){const i=Number(t.dataset.about),v=i===1?t.value:text(t.value,60).trim();state[now].about[i]=v;keep(all=>{if(i!==1)who[i&&1]=v;const sheet=all[nameOf(now)];if(sheet)Object.assign(sheet,{about:[...state[now].about],t:Date.now()});});status(now);}
 if(t.dataset.found){const row=enter(t.closest('.result'),Number(t.dataset.found),text(t.value,t.maxLength).trim());if(row)t.closest('.result').classList.toggle('is-open',full(row)||t.dataset.found==='2');if(!grows)grow(t.closest('tr'));}});
// The sheet that was open when somebody began to change the name is the one that can be renamed, also when the letters pass other sheets on the way.
document.addEventListener('focusin',event=>{if(event.target.matches('[data-front]')){if(mineOf(now))from=nameOf(now);begun=[...state[now].on];}});
document.addEventListener('focusout',event=>{if(event.target.matches('[data-front]'))event.target.value=state[now].front;});
document.addEventListener('keydown',event=>{if(event.key==='Enter'&&event.target.matches('.result textarea')){event.preventDefault();event.target.blur();}});
// one entry: [passed, value, note], and the same text in the cells for the paper
function enter(cell,at,value){
 const seen=cell.getBoundingClientRect().top;
 const key=cell.dataset.key,name=nameOf(now),row=[...(mineOf(now)?.rows[key]||['','',''])];row[at]=value;
 if(!mineOf(now)&&full(row)&&!state[now].about[1]){state[now].about[1]=today();box(now).querySelector('[data-about="1"]').value=state[now].about[1];}
 keep(all=>{const sheet=all[name]||(all[name]={rows:{}});Object.assign(sheet,{t:Date.now(),on:[...state[now].on],about:[...state[now].about]});if(full(row))sheet.rows[key]=row;else delete sheet.rows[key];if(!Object.keys(sheet.rows).length)delete all[name];});
 const cells=[...cell.parentElement.querySelectorAll('.fill')];cells[0].textContent=row[1];cells[1].textContent={1:'Passed',0:'Failed'}[row[0]]||'';cells[1].classList.toggle('is-bad',row[0]===0);cells[2].textContent=row[2];sure=0;status(now);const by=cell.getBoundingClientRect().top-seen;if(Math.abs(by)>1)scrollBy(0,by);return row;
}
document.addEventListener('click',event=>{
 const mark=event.target.closest('.mark');if(mark&&location.hash===mark.getAttribute('href')){event.preventDefault();go();}
 const ok=event.target.closest('[data-ok]');if(ok){const cell=ok.closest('.result'),same=ok.getAttribute('aria-pressed')==='true',row=enter(cell,0,same?'':Number(ok.dataset.ok));for(const b of cell.querySelectorAll('[data-ok]'))b.setAttribute('aria-pressed',String(b===ok&&!same));cell.classList.toggle('is-open',full(row));const n=tally(now,mineOf(now)?.rows);say(n.good+n.bad+' of '+n.all+' points tested');}
 const other=event.target.closest('[data-sheet]');if(other){
  const [id,front]=other.dataset.sheet.split('|'),row=other.closest('.system .sheets'),y=row?.getBoundingClientRect().top;
  keep(all=>{if(all[other.dataset.sheet])all[other.dataset.sheet].t=Date.now();});sure=0;pick(id,front);open(id);show(true);address();
  // the row of sheets stays where the finger is, also when the next picture is higher
  if(row)scrollBy({top:box(id).querySelector('.sheets').getBoundingClientRect().top-y,behavior:'instant'});else box(id).querySelector('.which').scrollIntoView({block:'start'});
  (box(id).querySelector('.sheets [aria-current]')||box(id).querySelector('[data-front]')).focus({preventScroll:true});}
 const rename=event.target.closest('[data-rename]');if(rename){const old=rename.dataset.rename,name=nameOf(now);keep(all=>{if(all[old]&&!all[name]){all[name]={...all[old],t:Date.now()};delete all[old];}});pick(now,state[now].front);say('Renamed.');box(now).querySelector('[data-clear]')?.focus();}
 // the second tap of a double tap does not count
 if(event.target.closest('[data-clear]')&&!(sure&&Date.now()-asked<700)){if(sure){const name=nameOf(now);clearTimeout(sure);sure=0;keep(all=>{delete all[name];if(!Object.keys(all).length)who=['',''];});from='';about(now);draw(now);say('The sheet is empty again.');box(now).querySelector('[data-front]').focus({preventScroll:true});}else{asked=Date.now();sure=setTimeout(()=>{sure=0;status(now);},6000);status(now);box(now).querySelector('[data-clear]').focus();}}
 if(event.target.closest('[data-print]'))print();
 if(event.target.closest('[data-copy]')){
  const s=system(now),mine=state[now],tests=Checks[s.id],n=tally(now,mineOf(now)?.rows),grid=[...(check?[['Checkout sheet',s.name+(mine.front?': '+mine.front:'')],['Project',mine.about[0]],['Date',day(mine.about[1])],['Checked by',mine.about[2]],['Tested',mineOf(now)?`${n.good+n.bad} of ${n.all} points${n.bad?`, ${n.bad} failed`:''}`:''],['']]:[]),['No.','Place','Point','Name','Type',...(check?['How to test it','Passes when','Value found','Result','Notes']:['Signal','What it is for'])],...Points.places(s,mine.on).flatMap((p,i)=>p.rows.map(r=>{const t=tests[r[1]+'/'+r[2]]||tests[r[1]];return [i+1,p.name,r[0],Points.name(mine.front,r[1]),r[2],...(check?[t[0]+(t[2]?' Stops equipment.':''),t[1],...(row=>[row[1],{1:'Passed',0:'Failed'}[row[0]]||'',row[2]])(mineOf(now)?.rows[r[1]+'/'+r[2]]||['','',''])]:[r[3],r[5]])];}))];
  // Excel would turn 4-20 into a date and =ON into an error. So it also gets a table that says "this is text", and only plain numbers stay numbers.
  const text=grid.map(r=>r.map(v=>String(v).startsWith('"')?'"'+String(v).replace(/"/g,'""')+'"':v).join('\t')).join('\n'),html='<meta charset="utf-8"><table>'+grid.map(r=>'<tr>'+r.map(v=>/^-?\d{1,9}(\.\d+)?$/.test(v)?`<td>${v}</td>`:`<td sdnum="1033;0;@" style='mso-number-format:"\\@"'>${esc(v)}</td>`).join('')+'</tr>').join('')+'</table>';
  const old=()=>{const area=document.createElement('textarea'),both=e=>{e.preventDefault();e.clipboardData.setData('text/plain',text);e.clipboardData.setData('text/html',html);};area.value=text;area.className='sr-only';document.body.append(area);area.select();document.addEventListener('copy',both,true);const ok=document.execCommand('copy');document.removeEventListener('copy',both,true);area.remove();button.focus({preventScroll:true});return ok;};
  const button=event.target.closest('button'),done=ok=>{button.style.minWidth=button.offsetWidth+'px';button.textContent=ok?'Copied':'Copy by hand';setTimeout(()=>{button.textContent='Copy for Excel';},2400);say(ok?'Copied. Paste it into Excel or another spreadsheet.':'The browser did not allow it. Mark the table and copy it by hand.');};
  if(old())done(true);else if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(()=>done(true),()=>done(false));else done(false);
 }
});
for(const type of ['pointerover','focusin'])document.addEventListener(type,event=>{const at=event.target.closest?.('tr[data-place],.mark');if(at)light(now,at.dataset.place);else if(type==='pointerover')light(now,chosen);});
// paper is white, also when the page is dark
// and the file gets the name of the equipment
let dark=false,title=document.title;addEventListener('beforeprint',()=>{const d=document.documentElement;document.title=(state[now].front||system(now).name)+(check?' checkout':' points list');dark=d.dataset.theme==='dark';if(dark)d.removeAttribute('data-theme');});addEventListener('afterprint',()=>{document.title=title;if(dark)document.documentElement.setAttribute('data-theme','dark');});
// the sheet that was used last is the one that opens
for(const id of ids){const last=Object.keys(sheets).filter(x=>x.startsWith(id+'|')).sort((a,b)=>sheets[b].t-sheets[a].t)[0];last?pick(id,last.split('|')[1]):about(id);}
addEventListener('resize',()=>grow(box(now)));
addEventListener('storage',event=>{if(event.key===KEY||event.key===null){const busy=document.activeElement?.matches('.result textarea,[data-about]');sheets=read();if(busy)status(now);else{about(now);draw(now);}}});
addEventListener('hashchange',go);go();

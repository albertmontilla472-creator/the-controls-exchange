const $=id=>document.getElementById(id),ids=Systems.map(s=>s.id),state=Object.fromEntries(Systems.map(s=>[s.id,{on:Points.start(s),front:s.prefix}]));
let now=ids[0],timer=0,chosen='',check=false;
const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// ---- what was found (edition 6.66): kept in this browser only, one sheet per system and name in front
const KEY='controls-exchange-checkout-v1',text=(v,n)=>typeof v==='string'?v.replace(/\s+/g,' ').slice(0,n):'',full=row=>row[0]!==''||!!row[1]||!!row[2],SHEET=new RegExp('^('+ids.join('|')+')[|][A-Za-z0-9_.-]{0,16}$');
function read(){
 const sheets={};let raw;try{raw=JSON.parse(localStorage.getItem(KEY))}catch{}
 for(const [name,x]of Object.entries(raw?.sheets||{})){if(!SHEET.test(name)||!x||typeof x!=='object')continue;const rows={};for(const [key,row]of Object.entries(x.rows||{}))if(/^[A-Za-z0-9_]{1,24}[/](AI|BI|AO|BO)$/.test(key)&&Array.isArray(row)){const clean=[row[0]===1||row[0]===0?row[0]:'',text(row[1],40),text(row[2],200)];if(full(clean))rows[key]=clean;}
  if(Object.keys(rows).length)sheets[name]={t:Number(x.t)||0,on:Array.isArray(x.on)?x.on.filter(o=>typeof o==='string'):null,rows};}
 return sheets;
}
let sheets=read(),kept=true;
const nameOf=id=>id+'|'+state[id].front,mineOf=id=>sheets[nameOf(id)];
// another tab may have written in between, so every change starts from what is stored now
function keep(change){if(kept)sheets=read();change(sheets);try{Object.keys(sheets).length?localStorage.setItem(KEY,JSON.stringify({v:1,sheets})):localStorage.removeItem(KEY);kept=true;}catch{kept=false;}}
function options(id){const saved=mineOf(id)?.on;if(!saved)return;const s=system(id);state[id].on=new Set(s.options.map(o=>o[0]).filter(o=>saved.includes(o)));for(const c of box(id).querySelectorAll('[data-option]'))c.checked=state[id].on.has(c.dataset.option);}
const tally=(id,rows)=>{const keys=Points.places(system(id),state[id].on).flatMap(p=>p.rows.map(r=>r[1]+'/'+r[2])),done=keys.map(k=>rows?.[k]?.[0]);return {all:keys.length,good:done.filter(x=>x===1).length,bad:done.filter(x=>x===0).length};};
let from='',sure=0;
function status(id){
 const root=box(id),mine=mineOf(id),n=tally(id,mine?.rows),done=n.good+n.bad,name=state[id].front||'without a name',bars=root.querySelectorAll('.line i');
 root.querySelector('.progress').textContent=!kept?'This browser does not keep entries, so print or copy the sheet before you close the page.':mine?`${name}: ${done} of ${n.all} points tested${n.bad?`, ${n.bad} failed`:''}. Saved in this browser only, so print or copy the sheet when you are done.`:'Fill it in here or print it. Your entries stay in this browser, so print or copy the sheet when you are done.';
 bars[0].style.width=n.good/n.all*100+'%';bars[1].style.width=n.bad/n.all*100+'%';root.querySelector('.line').hidden=!mine;
 const others=Object.keys(sheets).filter(x=>x.startsWith(id+'|')).sort(),label=x=>esc(x.split('|')[1]||'Without a name'),old=from&&from!==nameOf(id)&&sheets[from]&&!mine&&from.startsWith(id+'|')?from:'';
 root.querySelector('.sheets').innerHTML=(others.length>1||others.length&&!mine?'<span>Your sheets</span>'+others.map(x=>`<button type="button" data-sheet="${esc(x)}"${x===nameOf(id)?' aria-current="true"':''}>${label(x)}</button>`).join(''):'')+(old&&state[id].front?`<button type="button" data-rename="${esc(old)}">Rename ${label(old)} to ${esc(state[id].front)}</button>`:'')+(mine?`<button type="button" data-clear${sure?' class="sure"':''}>${sure?'Clear '+label(nameOf(id))+' for good':'Clear this sheet'}</button>`:'');
}
function pick(id,name){state[id].front=name;box(id).querySelector('[data-front]').value=name;options(id);draw(id);}
const box=id=>$('system-'+id),system=id=>Systems.find(s=>s.id===id);
function draw(id){
 const s=system(id),mine=state[id],list=Points.places(s,mine.on),n=Points.count(list),root=box(id);
 root.querySelector('tbody').outerHTML=Table(s,list,mine.front,check,mineOf(id)?.rows);status(id);
 const marks=root.querySelector('.marks'),old=new Map([...marks.children].map(m=>[m.dataset.place,m]));
 list.forEach((p,i)=>{if(p.x==null)return;let m=old.get(p.id);old.delete(p.id);if(!m){m=document.createElement('a');m.className='mark is-new';m.dataset.place=p.id;m.href='#'+id+'/'+p.id;requestAnimationFrame(()=>requestAnimationFrame(()=>m.classList.remove('is-new')));}
  m.innerHTML=(i+1)+'<span class="sr-only"> '+esc(p.name)+'</span>';m.title=p.name;marks.append(m);});
 for(const m of old.values())m.remove();
 for(const k of ['AI','BI','AO','BO'])root.querySelector('[data-count="'+k+'"]').textContent=n[k];
 root.querySelector('[data-count="all"]').textContent=n.AI+n.BI+n.AO+n.BO;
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
 now=id;for(const x of ids)box(x).hidden=x!==id;const r=document.querySelector('.pick input[value="'+id+'"]');if(r)r.checked=true;
}
function go(){
 // #ahu, #ahu/oat, #ahu/checkout or #ahu/checkout/oat
 const parts=location.hash.slice(1).split('/'),sheet=parts.includes('checkout');let [id,place='']=parts.filter(p=>p!=='checkout');if(sheet&&!id)id=now;if(!ids.includes(id))return;open(id);if(sheet)show(true);else if(!place)show(false);chosen=place||'';light(id,chosen);if(sheet&&!place)requestAnimationFrame(()=>box(id).querySelector('.top').nextElementSibling.scrollIntoView({block:'start'}));
 if(place){const row=document.querySelector('#system-'+id+' tr[data-place="'+place+'"]');if(row){row.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});const cell=row.querySelector('th');cell.tabIndex=-1;cell.focus({preventScroll:true});}}
}
function say(text){$('say').textContent=text;clearTimeout(timer);timer=setTimeout(()=>{$('say').textContent='';},6000);}
document.addEventListener('change',event=>{
 const t=event.target;
 if(t.name==='system'){open(t.value);address();}
 if(t.name.startsWith('view-')){show(t.value==='check');address();}
 if(t.dataset.option){const on=state[now].on;t.checked?on.add(t.dataset.option):on.delete(t.dataset.option);if(mineOf(now))keep(all=>{if(all[nameOf(now)])Object.assign(all[nameOf(now)],{on:[...on],t:Date.now()});});draw(now);}
});
document.addEventListener('input',event=>{const t=event.target;if(t.matches('[data-front]')){if(mineOf(now))from=nameOf(now);state[now].front=t.value.trim().replace(/[^A-Za-z0-9_.-]+/g,'').slice(0,16);sure=0;options(now);draw(now);}
 if(t.dataset.found){const row=enter(t.closest('.result'),Number(t.dataset.found),text(t.value,t.maxLength).trim());if(row)t.closest('.result').classList.toggle('is-open',full(row)||t.dataset.found==='2');}});
// one entry: [passed, value, note], and the same text in the cells for the paper
function enter(cell,at,value){
 const key=cell.dataset.key,name=nameOf(now),row=[...(mineOf(now)?.rows[key]||['','',''])];row[at]=value;
 keep(all=>{const sheet=all[name]||(all[name]={rows:{}});sheet.t=Date.now();sheet.on=[...state[now].on];if(full(row))sheet.rows[key]=row;else delete sheet.rows[key];if(!Object.keys(sheet.rows).length)delete all[name];});
 const cells=[...cell.parentElement.querySelectorAll('.fill')];cells[0].textContent=row[1];cells[1].textContent={1:'Yes',0:'No'}[row[0]]||'';cells[2].textContent=row[2];sure=0;status(now);return row;
}
document.addEventListener('click',event=>{
 const mark=event.target.closest('.mark');if(mark&&location.hash===mark.getAttribute('href')){event.preventDefault();go();}
 const ok=event.target.closest('[data-ok]');if(ok){const cell=ok.closest('.result'),same=ok.getAttribute('aria-pressed')==='true',row=enter(cell,0,same?'':Number(ok.dataset.ok));for(const b of cell.querySelectorAll('[data-ok]'))b.setAttribute('aria-pressed',String(b===ok&&!same));cell.classList.toggle('is-open',full(row));const n=tally(now,mineOf(now)?.rows);say(n.good+n.bad+' of '+n.all+' points tested');}
 const other=event.target.closest('[data-sheet]');if(other){keep(all=>{if(all[other.dataset.sheet])all[other.dataset.sheet].t=Date.now();});pick(now,other.dataset.sheet.split('|')[1]);box(now).querySelector('[aria-current]')?.focus();}
 const rename=event.target.closest('[data-rename]');if(rename){const old=rename.dataset.rename,name=nameOf(now);keep(all=>{if(all[old]&&!all[name]){all[name]={...all[old],t:Date.now()};delete all[old];}});from='';pick(now,state[now].front);say('Renamed.');box(now).querySelector('[data-clear]')?.focus();}
 if(event.target.closest('[data-clear]')){if(sure){const name=nameOf(now);clearTimeout(sure);sure=0;keep(all=>{delete all[name];});from='';draw(now);say('The sheet is empty again.');box(now).querySelector('[data-front]').focus({preventScroll:true});}else{sure=setTimeout(()=>{sure=0;status(now);},6000);status(now);box(now).querySelector('[data-clear]').focus();}}
 if(event.target.closest('[data-print]'))print();
 if(event.target.closest('[data-copy]')){
  const s=system(now),mine=state[now],tests=Checks[s.id],text=[['No.','Place','Point','Name','Type',...(check?['How to test it','Good when','Value found','Passed','Notes']:['Signal','What it is for'])].join('\t'),...Points.places(s,mine.on).flatMap((p,i)=>p.rows.map(r=>{const t=tests[r[1]+'/'+r[2]]||tests[r[1]];return [i+1,p.name,r[0],Points.name(mine.front,r[1]),r[2],...(check?[t[0]+(t[2]?' Stops equipment.':''),t[1],...(row=>[row[1],{1:'Yes',0:'No'}[row[0]]||'',row[2]])(mineOf(now)?.rows[r[1]+'/'+r[2]]||['','',''])]:[r[3],r[5]])].join('\t');}))].join('\n');
  const old=()=>{const area=document.createElement('textarea');area.value=text;area.className='sr-only';document.body.append(area);area.select();const ok=document.execCommand('copy');area.remove();button.focus();return ok;};
  const button=event.target.closest('button'),done=ok=>{button.style.minWidth=button.offsetWidth+'px';button.textContent=ok?'Copied':'Copy by hand';setTimeout(()=>{button.textContent='Copy for Excel';},2400);say(ok?'Copied. Paste it into Excel or another spreadsheet.':'The browser did not allow it. Mark the table and copy it by hand.');};
  navigator.clipboard?.writeText?navigator.clipboard.writeText(text).then(()=>done(true),()=>done(old())):done(old());
 }
});
for(const type of ['pointerover','focusin'])document.addEventListener(type,event=>{const at=event.target.closest?.('tr[data-place],.mark');if(at)light(now,at.dataset.place);else if(type==='pointerover')light(now,chosen);});
// paper is white, also when the page is dark
let dark=false;addEventListener('beforeprint',()=>{const d=document.documentElement;dark=d.dataset.theme==='dark';if(dark)d.removeAttribute('data-theme');});addEventListener('afterprint',()=>{if(dark)document.documentElement.setAttribute('data-theme','dark');});
// the sheet that was used last is the one that opens
for(const id of ids){const last=Object.keys(sheets).filter(x=>x.startsWith(id+'|')).sort((a,b)=>sheets[b].t-sheets[a].t)[0];if(last)pick(id,last.split('|')[1]);}
addEventListener('storage',event=>{if(event.key===KEY||event.key===null){const busy=document.activeElement?.matches('.result input');sheets=read();busy?status(now):draw(now);}});
addEventListener('hashchange',go);go();

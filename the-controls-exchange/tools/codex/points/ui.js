const $=id=>document.getElementById(id),ids=Systems.map(s=>s.id),state=Object.fromEntries(Systems.map(s=>[s.id,{on:Points.start(s),front:s.prefix}]));
let now=ids[0],timer=0,chosen='',check=false;
const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const box=id=>$('system-'+id),system=id=>Systems.find(s=>s.id===id);
function draw(id){
 const s=system(id),mine=state[id],list=Points.places(s,mine.on),n=Points.count(list),root=box(id);
 root.querySelector('tbody').outerHTML=Table(s,list,mine.front,check);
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
 if(t.dataset.option){const on=state[now].on;t.checked?on.add(t.dataset.option):on.delete(t.dataset.option);draw(now);}
});
document.addEventListener('input',event=>{const t=event.target;if(t.matches('[data-front]')){state[now].front=t.value.trim().replace(/[^A-Za-z0-9_.-]+/g,'').slice(0,16);draw(now);}});
document.addEventListener('click',event=>{
 const mark=event.target.closest('.mark');if(mark&&location.hash===mark.getAttribute('href')){event.preventDefault();go();}
 if(event.target.closest('[data-print]'))print();
 if(event.target.closest('[data-copy]')){
  const s=system(now),mine=state[now],tests=Checks[s.id],text=[['No.','Place','Point','Name','Type',...(check?['How to test it','Good when','Value found','Passed','Notes']:['Signal','What it is for'])].join('\t'),...Points.places(s,mine.on).flatMap((p,i)=>p.rows.map(r=>{const t=tests[r[1]+'/'+r[2]]||tests[r[1]];return [i+1,p.name,r[0],Points.name(mine.front,r[1]),r[2],...(check?[t[0]+(t[2]?' Stops equipment.':''),t[1],'','','']:[r[3],r[5]])].join('\t');}))].join('\n');
  const old=()=>{const area=document.createElement('textarea');area.value=text;area.className='sr-only';document.body.append(area);area.select();const ok=document.execCommand('copy');area.remove();button.focus();return ok;};
  const button=event.target.closest('button'),done=ok=>{button.style.minWidth=button.offsetWidth+'px';button.textContent=ok?'Copied':'Copy by hand';setTimeout(()=>{button.textContent='Copy for Excel';},2400);say(ok?'Copied. Paste it into Excel or another spreadsheet.':'The browser did not allow it. Mark the table and copy it by hand.');};
  navigator.clipboard?.writeText?navigator.clipboard.writeText(text).then(()=>done(true),()=>done(old())):done(old());
 }
});
for(const type of ['pointerover','focusin'])document.addEventListener(type,event=>{const at=event.target.closest?.('tr[data-place],.mark');if(at)light(now,at.dataset.place);else if(type==='pointerover')light(now,chosen);});
// paper is white, also when the page is dark
let dark=false;addEventListener('beforeprint',()=>{const d=document.documentElement;dark=d.dataset.theme==='dark';if(dark)d.removeAttribute('data-theme');});addEventListener('afterprint',()=>{if(dark)document.documentElement.setAttribute('data-theme','dark');});
addEventListener('hashchange',go);go();

// The page: opens a sentence, lights up its devices and shows its points and its test. The texts are in sequences.mjs.
const $=id=>document.getElementById(id),esc=Marker.esc,phone=matchMedia('(max-width:859px)'),still=matchMedia('(prefers-reduced-motion:reduce)'),side=$('side'),detail=$('detail');
const lines=Reader.flatMap(s=>s.parts.flatMap(p=>p.lines.map(l=>({...l,key:s.id+'/'+l.id,system:s})))),find=key=>lines.find(l=>l.key===key),link=key=>document.querySelector('[data-line="'+key+'"]');
let now='ahu',chosen='',timer=0;
const small=t=>t[0].toLowerCase()+t.slice(1),nameOf=s=>s.id==='vav'?'VAV box':small(s.name);
// ---- the devices of one sentence, numbered in the order of the sentence
function devices(l){const list=[];for(const p of l.points)if(p.x!=null&&!list.some(d=>d.place===p.place))list.push(p);return list;}
function light(place){for(const m of detail.querySelectorAll('.is-on'))m.classList.remove('is-on');if(place)for(const m of detail.querySelectorAll('[data-place="'+place+'"]'))m.classList.add('is-on');}
function picture(l){
 const list=devices(l),s=l.system,ratio=1000/s.h;for(const img of $('scene').querySelectorAll('[data-scene]'))img.hidden=img.dataset.scene!==s.id;
 // the whole system fades, and the devices of the sentence keep their color
 const base=$('scene').querySelector('[data-scene="'+s.id+'"]'),lit=$('lit'),light=list.map(p=>`radial-gradient(ellipse 11% ${(11*ratio).toFixed(1)}% at ${p.x}% ${p.y}%,#000 62%,transparent 100%)`).join(',');
 if(lit.dataset.of!==s.id){lit.dataset.of=s.id;lit.sizes=base.sizes;lit.srcset=base.srcset;lit.src=base.getAttribute('src');}lit.style.maskImage=light;lit.style.webkitMaskImage=light;
 $('marks').replaceChildren(...list.map((p,i)=>{const a=document.createElement('a');a.className='mark';a.dataset.place=p.place;a.href=`index.html#${s.link}/${p.part}`;a.title=p.where+': open it in 3D';a.style.animationDelay=i*70+'ms';a.innerHTML=`${i+1}<span class="sr-only"> ${esc(p.where)}, open it in 3D</span>`;return a;}));
 spread(list);return list;
}
// Neighbors move apart a little, so that every number can be read and tapped.
function spread(list){
 const w=$('scene').clientWidth||620,h=w*Number(find(chosen).system.h)/1000,gap=phone.matches?34:30,half=gap/2-1,at=list.map(p=>[p.x/100*w,p.y/100*h]),keep=(v,most)=>Math.min(most-half,Math.max(half,v));
 for(let round=0;round<60;round++){
  for(let i=0;i<at.length;i++)for(let k=i+1;k<at.length;k++){const dx=at[k][0]-at[i][0],dy=at[k][1]-at[i][1],d=Math.hypot(dx,dy)||1,push=(gap-d)/2;if(push<=0)continue;at[i][0]-=dx/d*push;at[i][1]-=dy/d*push;at[k][0]+=dx/d*push;at[k][1]+=dy/d*push;}
  for(const p of at){p[0]=keep(p[0],w);p[1]=keep(p[1],h);}
 }
 [...$('marks').children].forEach((m,i)=>{m.style.left=(at[i][0]/w*100).toFixed(2)+'%';m.style.top=(at[i][1]/h*100).toFixed(2)+'%';});
}
function fill(l){
 const s=l.system,list=picture(l),number=p=>{const n=list.findIndex(d=>d.place===p.place);return n<0?'':n+1;};
 closeWords();const said=Marks[s.id+'/'+l.id],put=(id,i,text)=>{if(said)$(id).innerHTML=said[i];else $(id).textContent=text;};
 $('line-name').textContent=l.name;put('line-plain',0,l.plain);
 $('line-points').innerHTML=l.points.map(p=>`<li data-place="${p.place}"><b class="no${number(p)?'':' off'}">${number(p)||''}</b><span class="what">${esc(p.what)}<small>${esc(s.prefix?s.prefix+'_'+p.name:p.name)}</small></span><span class="kind ${p.kind[1]==='I'?'in':'out'}">${p.kind}</span>${p.wire?`<a href="wiring-diagrams.html#${p.wire}">${esc(p.signal)}</a>`:`<span class="signal">${esc(p.signal)}</span>`}</li>`).join('');
 put('line-test',1,l.test);$('line-stops').hidden=!l.stop;put('line-good',2,l.good);
 $('line-wrong').hidden=!l.wrong.length;$('line-wrong').lastElementChild.innerHTML=l.wrong.map(([text,to])=>`<a href="${to}">${esc(text)}</a>`).join('');
 const own=lines.filter(x=>x.system===s),after=own[(own.indexOf(l)+1)%own.length];$('line-next').href='#'+after.key;$('line-next').textContent='Next: '+after.name;$('line-list').href='points-list.html#'+s.id;$('line-list').textContent='All points of the '+nameOf(s);
}
// On a phone the answer opens below the sentence. On a wide screen it stays next to the text: a new answer starts at its heading, and a long one moves along when the page is scrolled.
let top=14,hold=0,before=scrollY;
addEventListener('scroll',()=>{const step=scrollY-before;before=scrollY;if(phone.matches||performance.now()<hold)return;top=Math.min(14,Math.max(Math.min(14,innerHeight-side.offsetHeight-14),top-step));side.style.top=top+'px';},{passive:true});
for(const type of ['wheel','touchmove','keydown'])addEventListener(type,()=>{hold=0;},{passive:true});
function settle(){
 const at=chosen&&link(chosen);if(phone.matches&&at){if(detail.parentElement!==at.parentElement)at.after(detail);side.style.top=side.parentElement.style.minHeight='';}
 else{if(detail.parentElement!==side)side.append(detail);top=14;side.style.top='14px';}
}
// Next to one of the last sentences the explanation needs more room than the text has left. Without it, its heading would stand above the screen.
function room(at){const desk=side.parentElement,need=Math.max(0,at)+14+side.offsetHeight-(desk.getBoundingClientRect().top+scrollY);desk.style.minHeight=need>$('spec-'+now).closest('.paper').offsetHeight?Math.round(need)+'px':'';}
function show(id){now=id;for(const s of Reader)$('spec-'+s.id).hidden=s.id!==id;const r=document.querySelector('.pick input[value="'+id+'"]');if(r)r.checked=true;}
function choose(key){
 chosen=key;for(const a of document.querySelectorAll('[data-line]'))a.toggleAttribute('aria-current',false);
 if(!key){detail.hidden=true;side.append(detail);return;}
 link(key).setAttribute('aria-current','true');detail.hidden=false;settle();fill(find(key));settle();
}
function go(first){
 const [id='',line='']=location.hash.slice(1).split('/'),s=Reader.find(x=>x.id===id);if(!s&&!first&&id)return;show(s?s.id:first?now:Reader[0].id);
 const key=now+'/'+line,known=find(key);choose(known?key:phone.matches?'':now+'/'+Reader.find(x=>x.id===now).parts[0].lines[0].id);
 if(!known)return;const a=link(key),box=a.getBoundingClientRect();if(phone.matches)a.scrollIntoView({block:'start',behavior:first||still.matches?'auto':'smooth'});else{const out=box.top<0||box.bottom>innerHeight,middle=(box.top+box.bottom-innerHeight)/2;room(scrollY+(out?middle:0));if(out){hold=performance.now()+(first||still.matches?80:700);a.scrollIntoView({block:'center',behavior:first||still.matches?'auto':'smooth'});}}
 if(!first)say(known.name+'. '+known.plain);
}
function say(text){$('say').textContent=text;clearTimeout(timer);timer=setTimeout(()=>{$('say').textContent='';},8000);}
document.addEventListener('change',event=>{const t=event.target;if(t.name==='system'){history.pushState(null,'','#'+t.value);dispatchEvent(new Event('cx-place'));go();}if(t.id==='marking')document.body.classList.toggle('unmarked',!t.checked);});
document.addEventListener('click',event=>{
 const a=event.target.closest('[data-line]');if(a&&phone.matches&&a.dataset.line===chosen){event.preventDefault();history.replaceState(null,'','#'+now);choose('');return;}
 if(event.target.closest('[data-print]'))print();
 const button=event.target.closest('[data-copy]');if(!button)return;
 const s=Reader.find(x=>x.id===now),text=[s.name+', sequence of operation',...s.parts.flatMap(p=>['',p.title,...p.lines.map((l,i)=>i+1+'. '+l.t)]),'','The numbers are examples.'].join('\n');
 const old=()=>{const area=document.createElement('textarea');area.value=text;area.className='sr-only';document.body.append(area);area.select();const ok=document.execCommand('copy');area.remove();button.focus();return ok;};
 const done=ok=>{button.style.minWidth=button.offsetWidth+'px';button.textContent=ok?'Copied':'Copy by hand';setTimeout(()=>{button.textContent='Copy the text';},2400);say(ok?'Copied.':'The browser did not allow it. Mark the text and copy it by hand.');};
 navigator.clipboard?.writeText?navigator.clipboard.writeText(text).then(()=>done(true),()=>done(old())):done(old());
});
// the arrow keys walk through the sentences
document.addEventListener('keydown',event=>{
 const a=event.target.closest?.('[data-line]');if(!a||event.altKey||event.ctrlKey||event.metaKey||!['ArrowDown','ArrowUp'].includes(event.key))return;const all=[...$('spec-'+now).querySelectorAll('[data-line]')],to=all[all.indexOf(a)+(event.key==='ArrowDown'?1:-1)];if(!to)return;event.preventDefault();to.focus();if(!phone.matches)location.hash=to.dataset.line;
});
for(const type of ['pointerover','focusin'])document.addEventListener(type,event=>{const at=event.target.closest?.('#line-points li,.mark');light(at?.dataset.place);});
// ---- the test sheet is made when somebody prints
let dark=false;
addEventListener('beforeprint',()=>{
 const s=Reader.find(x=>x.id===now),d=document.documentElement;
 $('sheet').innerHTML=`<h2>${esc(s.name)}: test of the sequence</h2><p class="who"><span>Project</span><span>System</span><span>Date</span><span>Tested by</span></p><ol>${Before.map(t=>`<li>${esc(t)}</li>`).join('')}</ol><table><thead><tr><th>Sentence</th><th>How to test it</th><th>Passes when</th><th>OK</th><th>Notes</th></tr></thead>${s.parts.map(p=>`<tbody><tr class="part"><th colspan="5">${esc(p.title)}</th></tr>${p.lines.map(l=>`<tr><td>${esc(l.t)}</td><td>${esc(l.test)}${l.stop?' <b>Stops or starts a machine.</b>':''}</td><td>${esc(l.good)}</td><td></td><td></td></tr>`).join('')}</tbody>`).join('')}</table>`;
 dark=d.dataset.theme==='dark';if(dark)d.removeAttribute('data-theme');
});
addEventListener('afterprint',()=>{if(dark)document.documentElement.setAttribute('data-theme','dark');});
phone.addEventListener('change',()=>{if(!chosen&&!phone.matches)choose(now+'/'+Reader.find(x=>x.id===now).parts[0].lines[0].id);settle();});addEventListener('resize',()=>{settle();if(chosen)spread(devices(find(chosen)));});new ResizeObserver(settle).observe(detail);
addEventListener('hashchange',()=>go());go(true);

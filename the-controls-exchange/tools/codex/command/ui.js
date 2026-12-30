// The page: puts the cards into the rack, turns the fan and answers the buttons. The rules are in rack.js, the cases in cases.mjs.
const $=id=>document.getElementById(id),still=matchMedia('(prefers-reduced-motion:reduce)'),phone=matchMedia('(max-width:859px)'),IDS=Object.keys(CASES);
let id='',s=null,paused=false,rate=0,wrote=0;
const rows=[...document.querySelectorAll('#slots>li')],blades=$('blades'),spin=still.matches?null:blades.animate([{transform:'rotate(0deg)'},{transform:'rotate(-360deg)'}],{duration:760,iterations:Infinity});if(spin)spin.playbackRate=0;
const cardOf=n=>rows[n-1].querySelector('.card');
function card(n,c){
 const b=document.createElement('button');b.type='button';b.className='card '+c.by;b.dataset.v=c.v;b.innerHTML='<span class="paper"><img src="icons/command-cards.webp" alt=""><span></span><b></b></span>';const paper=b.firstChild.children;paper[1].textContent=Rack.WRITERS[c.by].name;paper[2].textContent=Rack.word(c.v);
 const own=c.by==='clock';b.disabled=own;b.setAttribute('aria-label',`Slot ${n}: ${Rack.the(c.by)} says ${Rack.word(c.v)}.${own?'':' Take this card out.'}`);b.title=own?'The controller takes this card out by itself.':'Take this card out';
 b.addEventListener('click',()=>{const by=c.by;Rack.empty(s,n);wrote=0;draw();speak(`Slot ${n} is empty. `+(Rack.WRITERS[by].again?`${Rack.the(by).replace(/^t/,'T')} writes again soon. `:'')+Rack.says(s));rows[n-1].tabIndex=-1;rows[n-1].focus({preventScroll:true});});return b;
}
function draw(){
 const top=Rack.top(s),run=Rack.runs(s);
 for(let n=1;n<=16;n++){
  const c=s.slots[n],old=cardOf(n),row=rows[n-1];row.classList.toggle('wins',n===top);
  if(old&&(!c||old.dataset.v!==String(c.v)||!old.classList.contains(c.by))){old.classList.remove('card');old.disabled=true;if(still.matches)old.remove();else old.animate([{transform:'none',opacity:1},{transform:'translateY(-70%)',opacity:0}],{duration:150,easing:'ease-in',fill:'forwards'}).finished.then(()=>old.remove(),()=>old.remove());}
  if(c&&!cardOf(n)){const b=card(n,c);row.append(b);if(!still.matches&&document.body.classList.contains('ready'))b.animate([{transform:'translateY(-70%)',opacity:0},{transform:'none',opacity:1}],{duration:200,easing:'cubic-bezier(.2,.7,.3,1)'});}
 }
 $('machine').classList.toggle('runs',Boolean(run));$('machine').dataset.starter=s.starter;$('fan-state').textContent=run?'The fan runs':'The fan stands still';
 for(const b of document.querySelectorAll('.pos'))b.setAttribute('aria-pressed',b.dataset.starter===s.starter);
 for(const b of document.querySelectorAll('[data-write]')){const [by,v]=b.dataset.write.split(' ');b.setAttribute('aria-pressed',String(s.want[by]??null)===v);}
 for(const p of document.querySelectorAll('[data-slot]'))p.value=s.at[p.dataset.slot];
 for(const b of document.querySelectorAll('[name="fallback"]'))b.checked=Number(b.value)===s.fallback;$('away').checked=s.away;
 $('says').textContent=Rack.says(s)+(s.left?` The minimum time ends in ${s.left} s.`:'');
 $('raw-value').textContent=Rack.value(s)?'active':'inactive';$('raw-list').textContent=s.slots.slice(1).map(c=>c?c.v?'active':'inactive':'Null').join(', ');$('raw-default').textContent=s.fallback?'active':'inactive';$('raw-away').textContent=s.away?'true':'false';
 $('pause').hidden=still.matches||!(paused||run||moves());
}
const moves=()=>{const again=Rack.ORDER.filter(k=>Rack.WRITERS[k].again&&(s.want[k]??null)!==null);return again.some((k,i)=>again.some((q,j)=>j>i&&s.at[k]===s.at[q]));};
function speak(text){$('spoken').textContent='';requestAnimationFrame(()=>{$('spoken').textContent=text;});}
function after(){wrote=0;draw();speak(Rack.says(s));}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');if(!b||!s)return;
 if(b.dataset.write){const [by,v]=b.dataset.write.split(' ');Rack.put(s,by,v==='null'?null:Number(v));after();}
 else if(b.dataset.starter){s.starter=b.dataset.starter;after();}
 else if(b.id==='knob'){s.starter={hand:'off',off:'auto',auto:'hand'}[s.starter];after();}
 else if(b.id==='do-restart'){Rack.restart(s);draw();speak('The controller starts again. '+Rack.says(s));}
 else if(b.id==='again'){begin();speak(Rack.says(s));}
 else if(b.id==='pause'){paused=!paused;b.textContent=paused?'Move again':'Pause';}
});
document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.slot){Rack.move(s,t.dataset.slot,Number(t.value));after();}else if(t.name==='fallback'){s.fallback=Number(t.value);if(!s.away)s.held=Rack.value(s);after();}else if(t.id==='away'){s.away=t.checked;if(!s.away)s.held=Rack.value(s);after();}});
// one clock for everything that repeats: a round of the programs every 2.4 seconds, the minimum time every second
let ticks=0;setInterval(()=>{if(!s||document.hidden||paused)return;ticks++;let news=false;if(ticks%5===0)news=Rack.second(s);if(ticks%12===0&&Rack.round(s))news=true;if(news)draw();},200);
let last=performance.now();if(spin){const go=now=>{const dt=Math.min(.1,(now-last)/1000),want=s&&!paused&&Rack.runs(s)?1:0;last=now;if(rate!==want){rate=Math.abs(want-rate)<.01?want:rate+(want-rate)*Math.min(1,dt*(want?3.2:1.9));spin.playbackRate=rate;}requestAnimationFrame(go);};requestAnimationFrame(go);}
// ---- one case at a time; the address of the page names it, so it can be shared
function begin(){const c=CASES[id];s=Rack.make();s.hold=c.hold||0;s.fallback=c.fallback||0;if(c.starter)s.starter=c.starter;for(const [k,v]of Object.entries(c.at||{}))s.at[k]=v;for(const [k,v]of c.set||[])Rack.put(s,k,v);if(c.away){s.away=true;for(const [k,v]of c.then||[])Rack.put(s,k,v);}for(const li of document.querySelectorAll('[data-writer]'))li.hidden=!c.who.includes(li.dataset.writer);for(const n of document.querySelectorAll('[data-extra]'))n.hidden=!(c.extra||[]).includes(n.dataset.extra);$('more').hidden=!(c.extra||[]).length;draw();}
function show(focus){
 const asked=location.hash.slice(1),k=IDS.includes(asked)?asked:phone.matches?'':IDS[0];document.body.classList.toggle('at-list',!k);
 for(const q of document.querySelectorAll('.case'))q.hidden=q.id!=='case-'+k;for(const l of document.querySelectorAll('[data-go]')){if(l.dataset.go===k)l.setAttribute('aria-current','page');else l.removeAttribute('aria-current');}
 document.title=(k?$('title-'+k).textContent+', BACnet priorities':'Who is in command? The sixteen priorities of a BACnet output')+' | The Controls Exchange';id=k;
 if(k){document.body.classList.remove('ready');$('case-'+k).querySelector('.slot').append($('view'));begin();void $('view').offsetWidth;document.body.classList.add('ready');const i=IDS.indexOf(k),to=IDS[(i+1)%IDS.length];$('next').href='#'+to;$('next').textContent='Next: '+$('title-'+to).textContent;}
 if(focus){if(phone.matches)scrollTo(0,0);else if(k&&$('case-'+k).getBoundingClientRect().top<0)scrollTo(0,scrollY+$('case-'+k).getBoundingClientRect().top-24);if(k)$('case-'+k).focus({preventScroll:true});}
}
addEventListener('hashchange',()=>show(true));phone.addEventListener('change',()=>{if(!matchMedia('print').matches&&document.body.classList.contains('at-list'))show();});
document.querySelector('[data-skip]').addEventListener('click',ev=>{ev.preventDefault();const goal=id?$('case-'+id):$('case-list');goal.focus();goal.scrollIntoView();});
show();

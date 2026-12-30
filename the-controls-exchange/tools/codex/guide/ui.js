// One question after the other. Yes goes on, the first no is the cause. Without this script the page shows every question with its answer.
const $=id=>document.getElementById(id),root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)'),problems=[...document.querySelectorAll('.problem')],start=$('start'),state=new Map(problems.map(p=>[p.dataset.id,{at:0,no:false}]));
let now='';
// The answers stay with the page in the history of the browser, so that Back from a trainer or a wiring diagram returns to the same question.
const kept=history.state?.answers;if(kept)for(const [id,mine]of state){const old=kept[id];if(Array.isArray(old)){const last=document.getElementById(id).querySelectorAll('.step').length;mine.at=Math.min(last,Math.max(0,Math.trunc(old[0])||0));mine.no=mine.at<last&&old[1]===true;}}
const keep=()=>{const answers={};for(const [id,mine]of state)if(mine.at||mine.no)answers[id]=[mine.at,mine.no];history.replaceState({...history.state,answers},'');};
const steps=box=>[...box.querySelectorAll('.step')];
// The picture moves to the place of the question. The ring marks it.
function look(box,step){
 const [scene,part]=step.dataset.at.split('/'),s=Places[scene][part];if(!s)return;const view=box.querySelector('.view'),link=box.querySelector('.place');
 for(const frame of box.querySelectorAll('.frame')){const on=frame.dataset.scene===scene;frame.classList.toggle('is-on',on);if(!on)continue;
  const ratio=frame.dataset.ratio,zoom=1.7,w=Math.max(s.w,3.4)+1.2,h=Math.max(s.h,3.4*ratio)+1.2*ratio,cx=Math.min(100-w/2-.4,Math.max(w/2+.4,s.x+s.w/2)),cy=Math.min(100-h/2-.6,Math.max(h/2+.6,s.y+s.h/2)),z=Math.min(zoom,88/w,88/h),shift=c=>Math.min(0,Math.max(100-100*z,50-c*z));
  frame.style.transform='translate('+shift(cx)+'%,'+shift(cy)+'%) scale('+z+')';
  const ring=frame.querySelector('.ring');Object.assign(ring.style,{left:cx-w/2+'%',top:cy-h/2+'%',width:w+'%',height:h+'%',borderWidth:3/z+'px'});}
 view.style.setProperty('--ratio',step.dataset.ratio||'');link.textContent=s.name+' in 3D';link.href='index.html#'+Links[scene]+'/'+part;
}
function draw(id,move){
 closeWords();
 const box=$(id),{at,no}=state.get(id),list=steps(box),end=box.querySelector('.end');
 list.forEach((step,i)=>{
  step.classList.toggle('is-past',i<at);step.classList.toggle('is-now',i===at);step.classList.toggle('is-later',i>at);
  for(const part of step.querySelectorAll('.how,.answers'))part.hidden=i!==at;step.querySelector('.cause').hidden=i!==at||!no;
  const [yes,not]=step.querySelectorAll('.answers button');yes.setAttribute('aria-pressed','false');not.setAttribute('aria-pressed',String(i===at&&no));
  const back=step.querySelector('.back');back.hidden=i>=at;
 });
 end.hidden=at<list.length;box.querySelector('[data-again]').hidden=!at&&!no;look(box,list[Math.min(at,list.length-1)]);
 if(move){const target=at<list.length?(no?list[at].querySelector('.cause h4'):list[at].querySelector('h3')):end.querySelector('h3');target.tabIndex=-1;target.focus({preventScroll:true});const r=target.closest('.step,.end').getBoundingClientRect(),floor=innerHeight-24,roof=innerWidth<860&&innerHeight>560?box.querySelector('.view').getBoundingClientRect().bottom+8:8;
  if(r.bottom>floor||r.top<roof)scrollBy({top:r.top<roof?r.top-roof:Math.min(r.bottom-floor,r.top-roof),behavior:calm.matches?'auto':'smooth'});}
}
function show(){
 const id=location.hash.slice(1),known=state.has(id);now=known?id:'';start.hidden=known;for(const p of problems)p.hidden=p.dataset.id!==now;$('lead').hidden=known;
 document.title=(known?$(id).querySelector('h2').textContent+' | ':'')+Title;
 if(known){for(const img of $(id).querySelectorAll('img[loading]'))img.removeAttribute('loading');draw(id);}
}
document.addEventListener('click',event=>{
 const skip=event.target.closest('.skip-link');if(skip){event.preventDefault();const goal=$('main');goal.tabIndex=-1;goal.focus();return;}
 const button=event.target.closest('button');if(!button||!now)return;const mine=state.get(now),list=steps($(now)),step=button.closest('.step'),i=list.indexOf(step);
 if(button.matches('[data-print]')){print();return;}
 if(button.matches('[data-again]')){mine.at=0;mine.no=false;}
 else if(button.matches('.back')){mine.at=i;mine.no=false;}
 else if(button.dataset.answer==='no'){mine.no=!mine.no;}
 else if(button.dataset.answer==='yes'){mine.at=i+1;mine.no=false;}
 else return;
 keep();draw(now,true);
});
addEventListener('hashchange',()=>{const before=now;keep();show();const title=now?$(now).querySelector('h2'):$(before?'link-'+before:'start');scrollTo(0,0);if(title){if(now)title.tabIndex=-1;title.focus({preventScroll:!!now});}});
// paper is white, also when the page is dark, and it shows every question
let dark=false;addEventListener('beforeprint',()=>{dark=root.dataset.theme==='dark';if(dark)root.removeAttribute('data-theme');});addEventListener('afterprint',()=>{if(dark)root.setAttribute('data-theme','dark');});
root.classList.add('is-live');show();

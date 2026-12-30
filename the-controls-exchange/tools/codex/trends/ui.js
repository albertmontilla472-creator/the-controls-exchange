// Draws the curves. Two pictures of the same hours: with the fault, and how it should look. The lines bend from one to the other.
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg',still=matchMedia('(prefers-reduced-motion:reduce)'),phone=matchMedia('(max-width:859px)');
const el=(tag,at={},...kids)=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(at))n.setAttribute(k,v);n.append(...kids);return n;},tag=(name,cls,text)=>{const n=document.createElement(name);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const clock=(h,days)=>{const m=Math.round(h*60),day=Math.floor(m/1440),q=m%1440,hh=Math.floor(q/60),mm=q%60;return (days&&day?'next day ':'')+((hh+11)%12+1)+(mm||!days?':'+String(mm).padStart(2,'0'):'')+(hh<12?' am':' pm');};
const num=(v,d)=>v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','−');
let id='',mix=1,want=1,frame=0,at=null,geo=null;
const pattern=()=>Shapes.of(id),value=(l,i)=>l.good[i]+(l.bad[i]-l.good[i])*mix,shown=(l,i)=>(want?l.bad:l.good)[i];
const reading=(p,l,i)=>l.state?l.state[shown(l,i)>.5?1:0]:num(shown(l,i),p.digits??(p.hi-p.lo>300?0:p.unit==='°F'?1:0))+' '+p.unit;
const stepsOf=span=>span<=2.1?.25:span<=4?.5:span<=6?1:span<=10?2:span<=16?3:span<=24?6:12;
function draw(){
 const box=$('trend-chart'),w=Math.round(box.clientWidth);if(!w||!id)return;const p=pattern(),left=46,right=14,t=p.t,a=t[0],b=t.at(-1),x=h=>left+(h-a)/(b-a)*(w-left-right);let y=0;const kids=[];geo={left,right,w,a,b,x,panes:[]};
 // the names stand above their picture, in two rows when the phone is too narrow for one
 const rowsOf=q=>Math.ceil(q.lines.reduce((s,l)=>s+l.name.length*6.9+(phone.matches?100:122),0)/w)*20;
 p.panes.forEach((q,n)=>{const h=q.low?54:p.tall?270:n?120:190,names=y,top=y+rowsOf(q)+12,yy=v=>top+h-(v-q.lo)/(q.hi-q.lo)*h,g=el('g',{});
  if(q.low)g.append(el('line',{x1:left,x2:w-right,y1:top+h+4,y2:top+h+4,class:'grid'}));
  for(const v of q.ticks){g.append(el('line',{x1:left,x2:w-right,y1:yy(v),y2:yy(v),class:'grid'}),el('text',{x:left-8,y:yy(v)+4,class:'tick','text-anchor':'end'},num(v,q.digits&&q.hi<5?1:0)));}
  const lines=q.lines.map(l=>{const line=el('path',{class:'line '+l.color});g.append(line);const dots=l.dots?el('path',{class:'dots '+l.color}):null;if(dots)g.append(dots);return {l,line,dots};});
  // the lines that matter lie on top
  [...lines].reverse().forEach(o=>{if(!'sg'.includes(o.l.color)){g.append(o.line);if(o.dots)g.append(o.dots);}});
  geo.panes.push({q,top,h,yy,lines,names});kids.push(g);y=top+h+(q.low?8:4);if(n<p.panes.length-1)y+=18;});
 const step=stepsOf(b-a),each=Math.max(1,Math.ceil(((b-a)/step+1)*(w<520?84:62)/(w-left-right)));let n=0;for(let h=Math.ceil(a/step)*step;h<=b+.001;h+=step,n++){if(n%each)continue;const tx=x(h);kids.push(el('text',{x:Math.min(w-right-18,Math.max(left+12,tx)),y:y+17,class:'tick','text-anchor':'middle'},p.days?clock(h%24):clock(h)));}
 const cross=el('g',{class:'cross'}),mark=el('g',{class:'mark'});geo.cross=cross;geo.mark=mark;geo.bottom=y;kids.push(mark,cross);
 const svg=el('svg',{width:w,height:y+24,viewBox:`0 0 ${w} ${y+24}`,'aria-hidden':'true'},...kids);box.replaceChildren(svg,...p.panes.map((q,i)=>{const row=tag('p','names');row.style.top=geo.panes[i].names+'px';for(const l of q.lines){const s=tag('span','name '+l.color),v=tag('b');s.append(tag('i'),l.state?l.name:l.name+', '+q.unit,v);row.append(s);geo.panes[i].lines.find(o=>o.l===l).read=v;}return row;}));
 paint();
}
function paint(){
 if(!geo)return;const p=pattern(),t=p.t;
 for(const o of geo.panes)for(const {l,line,dots} of o.lines){let d='',last=null;for(let i=0;i<t.length;i++){const X=geo.x(t[i]).toFixed(1),Y=o.yy(Math.max(o.q.lo,Math.min(o.q.hi,value(l,i)))).toFixed(1);d+=(i?(l.sharp||l.state?'H'+X+'V':'L'+X+' '):'M'+X+' ')+Y;last=Y;}line.setAttribute('d',d);
  if(dots){const list=l.dots[mix>.5?1:0];dots.setAttribute('d',list.map(i=>`M${geo.x(t[i]).toFixed(1)} ${o.yy(value(l,i)).toFixed(1)}h0`).join(''));}}
 const [n,h,text,which=0]=p.mark,o=geo.panes[n],i=t.findIndex(v=>v>=h),l=o.lines[which].l,X=geo.x(t[i]),Y=o.yy(value(l,i)),up=Y-o.top>o.h*.42,wide=text.length*6.8+18,tx=Math.max(Math.min(geo.left+4,geo.w-geo.right-wide),2,Math.min(geo.w-geo.right-wide,X-wide/2)),ty=up?Math.max(o.top+2,Y-58):Math.min(o.top+o.h-28,Y+34);
 geo.mark.style.opacity=mix;geo.mark.replaceChildren(el('line',{x1:X,x2:X,y1:up?ty+26:ty,y2:up?Y-9:Y+9,class:'pin'}),el('circle',{cx:X,cy:Y,r:8,class:'ring'}),el('rect',{x:tx,y:ty,width:wide,height:26,rx:3,class:'tag'}),el('text',{x:tx+wide/2,y:ty+17.5,'text-anchor':'middle',class:'tagtext'},text));
 read();
}
function read(){
 if(!geo)return;const p=pattern(),t=p.t,on=at!==null;geo.cross.replaceChildren();
 if(on){const X=geo.x(t[at]);geo.cross.append(el('line',{x1:X,x2:X,y1:geo.panes[0].top,y2:geo.bottom,class:'hair'}));for(const o of geo.panes)for(const {l} of o.lines)geo.cross.append(el('circle',{cx:X,cy:o.yy(Math.max(o.q.lo,Math.min(o.q.hi,shown(l,at)))),r:4,class:'at '+l.color}));const label=clock(t[at],p.days),wide=label.length*7+14,x0=Math.max(geo.left,Math.min(geo.w-geo.right-wide,X-wide/2));geo.cross.append(el('rect',{x:x0,y:geo.bottom+3,width:wide,height:20,rx:3,class:'when'}),el('text',{x:x0+wide/2,y:geo.bottom+17,'text-anchor':'middle',class:'whentext'},label));}
 for(const o of geo.panes)for(const {l,read:r} of o.lines)r.textContent=on?reading(o.q,l,at):'';
 const line=$('trend-chart');line.setAttribute('aria-valuenow',on?at:0);line.setAttribute('aria-valuetext',on?clock(t[at],p.days)+': '+p.panes.flatMap(q=>q.lines.map(l=>l.name+' '+reading(q,l,at))).join(', '):'Use the arrow keys to read the values');
}
function table(){
 const p=pattern(),t=p.t,head=tag('tr'),body=tag('tbody'),cols=p.panes.flatMap(q=>q.lines.map(l=>[q,l]));for(const name of ['Time',...cols.map(([,l])=>l.name)]){const th=tag('th','',name);th.scope='col';head.append(th);}
 for(let k=0;k<=12;k++){const i=Math.round((t.length-1)*k/12),tr=tag('tr'),th=tag('th','',clock(t[i],p.days));th.scope='row';tr.append(th,...cols.map(([q,l])=>tag('td','',reading(q,l,i))));body.append(tr);}
 const top=tag('thead');top.append(head);$('trend-table').replaceChildren(top,body);
}
function turn(to,fast){
 want=to;const from=mix,start=performance.now();cancelAnimationFrame(frame);$('trend-says').textContent=document.querySelector(`#pattern-${id} [data-${to?'see':'good'}]`).textContent;table();
 if(fast||still.matches){mix=to;paint();return;}
 const go=now=>{const k=Math.min(1,(now-start)/260),s=1-(1-k)**3;mix=from+(to-from)*s;paint();if(k<1)frame=requestAnimationFrame(go);};frame=requestAnimationFrame(go);
}
// ---- one pattern at a time; the address of the page names it, so it can be shared
const IDS=[...document.querySelectorAll('.pattern')].map(s=>s.id.slice(8));
function show(focus){
 const asked=location.hash.slice(1),k=IDS.includes(asked)?asked:phone.matches?'':'hunting';document.body.classList.toggle('at-list',!k);
 for(const s of document.querySelectorAll('.pattern'))s.hidden=s.id!=='pattern-'+k;for(const l of document.querySelectorAll('[data-go]')){if(l.dataset.go===k)l.setAttribute('aria-current','page');else l.removeAttribute('aria-current');}
 document.title=(k?$('title-'+k).textContent+', a trend pattern':'Trend patterns: what a fault looks like in a trend')+' | The Controls Exchange';id=k;at=null;geo=null;
 if(k){$('pattern-'+k).querySelector('.slot').append($('trend-view'));const p=pattern();$('trend-chart').setAttribute('aria-valuemax',p.t.length-1);$('trend-chart').setAttribute('aria-label','Trend: '+$('title-'+k).textContent);document.querySelector('input[name="trend-run"][value="1"]').checked=true;turn(1,true);draw();const i=IDS.indexOf(k);$('trend-next').href='#'+IDS[(i+1)%IDS.length];$('trend-next').textContent='Next: '+$('title-'+IDS[(i+1)%IDS.length]).textContent;}
 if(focus){if(phone.matches)scrollTo(0,0);else if(k&&$('pattern-'+k).getBoundingClientRect().top<0)scrollTo(0,scrollY+$('pattern-'+k).getBoundingClientRect().top-24);if(k)$('pattern-'+k).focus({preventScroll:true});}
}
const chart=$('trend-chart'),point=ev=>{if(!geo)return;const x=ev.clientX-chart.getBoundingClientRect().left,t=pattern().t,h=geo.a+(x-geo.left)/(geo.w-geo.left-geo.right)*(geo.b-geo.a);at=Math.max(0,Math.min(t.length-1,Math.round((h-geo.a)/(geo.b-geo.a)*(t.length-1))));read();};
chart.addEventListener('pointermove',point);chart.addEventListener('pointerdown',point);chart.addEventListener('pointerleave',()=>{if(document.activeElement!==chart){at=null;read();}});chart.addEventListener('blur',()=>{at=null;read();});
chart.addEventListener('keydown',ev=>{const n=pattern().t.length-1,big=Math.max(1,Math.round(n/24)),to={ArrowRight:big,ArrowUp:big,ArrowLeft:-big,ArrowDown:-big}[ev.key];if(to)at=Math.max(0,Math.min(n,(at??0)+to));else if(ev.key==='Home')at=0;else if(ev.key==='End')at=n;else if(ev.key==='Escape')at=null;else return;ev.preventDefault();read();});
for(const r of document.querySelectorAll('input[name="trend-run"]'))r.addEventListener('change',()=>turn(Number(r.value)));
addEventListener('hashchange',()=>show(true));phone.addEventListener('change',()=>{if(matchMedia('print').matches)return;if(document.body.classList.contains('at-list'))show();else draw();});
document.querySelector('[data-skip]').addEventListener('click',ev=>{ev.preventDefault();$(id?'pattern-'+id:'trend-list').focus();});
new ResizeObserver(draw).observe($('trend-work'));
show();

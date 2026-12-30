const KEY='controls-exchange-visits-key',OUT='umami.disabled',COUNT='controls-exchange-visits-count-me',$=id=>document.getElementById(id),store={get(k){try{return localStorage.getItem(k)||'';}catch(e){return '';}},set(k,v){try{v?localStorage.setItem(k,v):localStorage.removeItem(k);}catch(e){}}};
const DAY=864e5,wait=ms=>new Promise(ok=>setTimeout(ok,ms)),number=n=>n.toLocaleString('en-US'),visits=n=>number(n)+(n===1?' visit':' visits');
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),midnight=(back=0,from=new Date())=>new Date(from.getFullYear(),from.getMonth(),from.getDate()-back),dayOf=text=>{const [y,m,d]=text.split('-').map(Number);return new Date(y,m-1,d);};
const say=(d,o)=>d.toLocaleDateString('en-US',o),hourName=h=>(h%12||12)+(h<12?' AM':' PM');
const MARKS=['visit',...Array.from({length:Slots},(_,i)=>'now-'+i)].join(',');
let key='',days=new Map(),range='month',bars=[],chosen=-1,running=false,lastAll=0,line=Promise.resolve();
// One question after the other. GoatCounter allows four in a second.
function ask(path,query){const job=line.then(async()=>{for(let n=0;;n++){const r=await fetch(Api+path+'?'+new URLSearchParams(query),{headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer'});await wait(270);if(r.status===429&&n<4){await wait(1200);continue;}if(!r.ok){const e=new Error('status '+r.status);e.status=r.status;throw e;}return r.json();}});line=job.catch(()=>{});return job;}
const span=(a,b)=>({start:a.toISOString(),end:b.toISOString()}),only=names=>({path_by_name:'true',include_paths:names}),endOfDay=()=>new Date(midnight(-1).getTime()-1000);
const put=(id,n)=>{const e=$(id),text=number(n);if(e.textContent!==text)e.textContent=text;};
// ---- the screen: how many now, and the last hour in steps of five minutes ----
function people(counts){const last=counts.slice(-2),n=Math.max(0,...last),max=Math.max(3,...counts),w=264/(counts.length-1);$('now-number').textContent=number(n);
 // The newest five minutes have only begun, so the line ends with the number shown.
 const line=[...counts.slice(0,-1),n].map((c,i)=>(i*w).toFixed(1)+' '+(42-38*c/max).toFixed(1)).join('L');$('hour').querySelector('.edge').setAttribute('d','M'+line);$('hour').querySelector('.fill').setAttribute('d','M'+line+'V44H0z');}
// ---- numbers ----
function sums(){const get=back=>days.get(iso(midnight(back)))?.daily||0,add=n=>{let s=0;for(let i=0;i<n;i++)s+=get(i);return s;};put('today',get(0));put('yesterday',get(1));put('week',add(7));put('month',add(30));put('all',[...days.values()].reduce((s,d)=>s+d.daily,0));}
const keep=list=>{for(const d of list||[])if(d.day>=First)days.set(d.day,{daily:d.daily,hourly:d.hourly||[]});};
function parts(){const now=new Date(),out=[];
 if(range==='day'){const h=days.get(iso(now))?.hourly||[];for(let i=0;i<24;i++)out.push({n:h[i]||0,tick:i%6===0?hourName(i):'',name:hourName(i)+' to '+hourName((i+1)%24),open:i===now.getHours(),later:i>now.getHours()});}
 if(range==='month')for(let i=29;i>=0;i--){const d=midnight(i);out.push({n:days.get(iso(d))?.daily||0,tick:(29-i)%7===1?say(d,{month:'short',day:'numeric'}):'',name:say(d,{weekday:'long',month:'long',day:'numeric'}),open:!i});}
 if(range==='half')for(let w=25;w>=0;w--){const a=midnight(w*7+6),b=midnight(w*7);let n=0;for(let i=0;i<7;i++)n+=days.get(iso(midnight(w*7+i)))?.daily||0;out.push({n,tick:(25-w)%5===0?say(a,{month:'short',day:'numeric'}):'',name:say(a,{month:'short',day:'numeric'})+' to '+say(b,{month:'short',day:'numeric'}),open:!w});}
 if(range==='year')for(let i=11;i>=0;i--){const a=new Date(now.getFullYear(),now.getMonth()-i,1),m=iso(a).slice(0,7);let n=0;for(const [day,d]of days)if(day.startsWith(m))n+=d.daily;out.push({n,tick:say(a,{month:'short'}),name:say(a,{month:'long',year:'numeric'}),open:!i});}
 return out;}
const START={day:()=>midnight(),month:()=>midnight(29),half:()=>midnight(181),year:()=>new Date(new Date().getFullYear(),new Date().getMonth()-11,1)};
// ---- the chart ----
const SVG='http://www.w3.org/2000/svg',el=(name,attrs,text)=>{const e=document.createElementNS(SVG,name);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!==undefined)e.textContent=text;return e;};
function draw(){const svg=$('chart'),W=Math.max(280,svg.clientWidth),H=svg.clientHeight||230,L=34,B=24,T=10;bars=parts();svg.replaceChildren();svg.setAttribute('viewBox','0 0 '+W+' '+H);
 const top=Math.max(4,...bars.map(b=>b.n)),unit=10**Math.floor(Math.log10(top/2)),step=Math.max(1,[1,2,5,10].map(m=>m*unit).find(s=>top/s<=4)),max=Math.ceil(top/step)*step,y=n=>T+(H-T-B)*(1-n/max),w=(W-L)/bars.length,gap=w>12?3:1.5;
 for(let v=0;v<=max;v+=step){svg.append(el('line',{x1:L,x2:W,y1:y(v),y2:y(v),class:v?'grid':'base'}),el('text',{x:L-8,y:y(v)+4,'text-anchor':'end'},number(v)));}
 bars.forEach((b,i)=>{const x=L+i*w+gap/2,h=y(0)-y(b.n),r=Math.min(3,h,(w-gap)/2);if(b.n)svg.append(el('path',{class:'bar'+(b.open?' open':''),'data-i':i,d:`M${x} ${y(0)}V${y(b.n)+r}q0 ${-r} ${r} ${-r}H${x+w-gap-r}q${r} 0 ${r} ${r}V${y(0)}z`}));if(b.tick)svg.append(el('text',{x:Math.min(L+i*w+w/2,W-22),y:H-6,'text-anchor':'middle'},b.tick));});
 if(chosen>=bars.length)chosen=-1;tell();
 const total=bars.reduce((s,b)=>s+b.n,0);svg.setAttribute('aria-label','Visits, '+total+' in total. Use the left and right arrow keys to read each bar.');
 $('table-body').replaceChildren(...bars.filter(b=>!b.later).reverse().map(b=>{const tr=document.createElement('tr');for(const t of [b.name,number(b.n)]){const td=document.createElement('td');td.textContent=t;tr.append(td);}return tr;}));}
function tell(){const b=bars[chosen];$('chart').querySelectorAll('.bar').forEach(p=>p.classList.toggle('on',+p.dataset.i===chosen));$('readout').textContent=b?b.name+': '+visits(b.n)+(b.open?' so far':''):visits(bars.reduce((s,b)=>s+b.n,0))+' '+{day:'today',month:'in 30 days',half:'in six months',year:'in twelve months'}[range];}
const pick=e=>{const r=$('chart').getBoundingClientRect(),x=(e.clientX-r.left)-34;chosen=x<0?-1:Math.min(bars.length-1,Math.floor(x/(r.width-34)*bars.length));tell();};
// ---- the lists ----
const WORDS={mstp:'MS/TP',vav:'VAV',fcu:'FCU',bas:'BAS',bacnet:'BACnet',hvac:'HVAC',io:'I/O',ip:'IP',lon:'LON',jci:'JCI','3d':'3D'};   // also in visits-report.py
const pretty=path=>{const s=path.replace(/^\/(folder\/)?/,'').replace(/^(track|programming|service|protocol|general-bas)-/,'').replace(/\.html$/,'').replace(/-/g,' ').replace(/\b\w+\b/g,w=>WORDS[w]||w);return s?s[0].toUpperCase()+s.slice(1):'Home';};
function list(id,rows,empty){const max=Math.max(1,...rows.map(r=>r[1]));$(id).replaceChildren(...(rows.length?rows:[[empty]]).map(([name,n])=>{const li=document.createElement('li');if(n===undefined){li.textContent=name;li.className='none';return li;}const a=document.createElement('span'),b=document.createElement('b'),m=document.createElement('i');a.textContent=name;b.textContent=number(n);m.style.width=(100*n/max).toFixed(1)+'%';li.append(a,b,m);return li;}));}
async function lists(){const at=range,when=span(START[at](),endOfDay()),named=s=>s.stats.filter(x=>x.count).map(x=>[x.name||'Not known',x.count]);
 const pages=await ask('stats/hits',{...when,limit:'10',path_by_name:'true',exclude_paths:MARKS}),refs=await ask('stats/toprefs',{...when,limit:'8',...only('visit')}),lands=await ask('stats/locations',{...when,limit:'8',...only('visit')}),systems=await ask('stats/systems',{...when,limit:'8',...only('visit')});
 if(at!==range)return;
 list('pages',pages.hits.filter(h=>!h.event&&h.count&&h.path!=='/test-page').map(h=>[h.title||pretty(h.path),h.count]),'Nothing opened in this time.');
 list('refs',refs.stats.filter(x=>x.count).map(x=>[x.name.replace(/^(https?:\/\/)?(www\.)?/,'').replace(/\/$/,'')||'Typed the address, a saved link or an app',x.count]),'Nobody came in this time.');
 list('lands',named(lands),'Nobody came in this time.');list('systems',named(systems),'Nobody came in this time.');}
// ---- fresh numbers ----
async function live(){const now=new Date(),slot=Math.floor(now/60000/Minutes)%Slots,names=Array.from({length:60/Minutes+1},(_,i)=>'now-'+(slot+Slots-60/Minutes+i)%Slots),a=new Date(now-65*60000);a.setMinutes(0,0,0);const b=new Date(now);b.setMinutes(59,59,0);
 const h=await ask('stats/hits',{...span(a,b),limit:'20',...only(names.join(','))}),found=new Map(h.hits.map(x=>[x.path,x.count]));people(names.map(x=>found.get(x)||0));
 keep((await ask('stats/total',{...span(midnight(),endOfDay()),...only('visit')})).stats);}
async function refresh(all){if(running||!key)return;running=true;const asked=key;$('board').setAttribute('aria-busy','true');
 try{if(all||Date.now()-lastAll>3e5){keep((await ask('stats/total',{...span(dayOf(First),endOfDay()),...only('visit')})).stats);lastAll=Date.now();sums();draw();await live();sums();draw();await lists();}else{await live();sums();draw();}
  if(key!==asked)return;
  $('door').hidden=true;$('board').hidden=false;$('status').textContent='Updated at '+new Date().toLocaleTimeString('en-US')+'. This page asks for new numbers every 20 seconds.';$('status').classList.remove('bad');draw();
  if(store.get(KEY)!==key)store.set(KEY,key);
  // The browser with the key belongs to the maintainer, so it is not counted, unless he says so with the switch.
  if(!store.get(COUNT)&&!store.get(OUT)){store.set(OUT,'1');outs();}
 }catch(error){if(key!==asked)return;const wrong=error.status===401||error.status===403,text=wrong?'GoatCounter did not accept this key. Copy it again, and check that the key may read statistics.':'GoatCounter did not answer. Check the internet connection. An ad blocker can stop it too.';
  if(wrong||$('board').hidden){if(wrong){key='';store.set(KEY,'');}$('board').hidden=true;$('door').hidden=false;$('door-error').textContent=text;}else{$('status').textContent=text+' The numbers above are the last ones that arrived.';$('status').classList.add('bad');}}
 finally{running=false;$('board').removeAttribute('aria-busy');}}
// ---- controls ----
const enter=()=>{const v=$('key').value.trim();$('door-error').textContent=v?'Asking for the numbers.':'Paste the key first.';if(v){key=v;$('key').value='';refresh(true);}};
$('open').addEventListener('click',enter);$('key').addEventListener('keydown',e=>{if(e.key==='Enter')enter();});
$('forget').addEventListener('click',()=>{key='';store.set(KEY,'');days.clear();$('board').hidden=true;$('door').hidden=false;$('door-error').textContent='The key is removed from this browser.';$('key').focus();});
$('ranges').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;range=b.dataset.range;chosen=-1;for(const o of $('ranges').children)o.setAttribute('aria-pressed',o===b);draw();const go=()=>running?setTimeout(go,200):lists().catch(()=>{});go();});
const chart=$('chart');chart.addEventListener('pointermove',pick);chart.addEventListener('pointerdown',pick);chart.addEventListener('pointerleave',()=>{chosen=-1;tell();});chart.addEventListener('blur',()=>{chosen=-1;tell();});
chart.addEventListener('keydown',e=>{const s={ArrowLeft:-1,ArrowRight:1}[e.key];if(!s)return;e.preventDefault();chosen=chosen<0?(s>0?0:bars.length-1):Math.min(bars.length-1,Math.max(0,chosen+s));tell();});
const boxes=[$('out'),$('door-out')],outs=()=>boxes.forEach(x=>x.checked=!!store.get(OUT));outs();for(const x of boxes)x.addEventListener('change',()=>{store.set(OUT,x.checked?'1':'');store.set(COUNT,x.checked?'':'1');outs();});
new ResizeObserver(()=>{if(!$('board').hidden)draw();}).observe(chart);
setInterval(()=>{if(document.visibilityState==='visible')refresh();},20000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refresh();});
key=store.get(KEY);if(key)refresh(true);else $('door').hidden=false;

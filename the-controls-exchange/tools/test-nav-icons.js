// Edition 6.26: the small 3D icons of the Nav tree, the folders and the menus: right picture, one movement each, manufacturers' marks stand still.
// Usage: NODE_PATH=$(npm root -g) node the-controls-exchange/tools/test-nav-icons.js
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),types={'.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);s.end();return;}s.writeHead(200,{'content-type':types[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(s);});
let good=0,bad=0;const check=(name,ok,note='')=>{if(ok)good++;else{bad++;console.log('FAIL',name,note);}};
const STANDS=['release','calendar']; // the page itself draws the hands of the watch and today's date
(async()=>{
 const {ICON_ART}=await import(path.join(__dirname,'codex/icons.mjs'));
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/`,browser=await chromium.launch();
 const open=async(options={},page='index.html')=>{const c=await browser.newContext({viewport:{width:1440,height:900},...options}),p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>check('no page error',false,e.message));p.on('console',m=>{if(m.type()==='error')check('no console error',false,m.text());});await p.goto(base+page);await p.waitForTimeout(300);return p;};
 const jobs=[
 async()=>{ // the pictures themselves
  const p=await open(),art=await p.evaluate(()=>JSON.parse(document.documentElement.innerHTML.match(/const iconArt=(\{.*?\});\n/)?.[1].replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')||'{}')).catch(()=>({}));
  const names=Object.keys(art).filter(n=>art[n].includes('class="i3"'));check('about a hundred icons',names.length>=105,names.length);
  const place=n=>{const m=art[n].match(/href="icons\/nav-icons\.webp" x="(-[\d.]+)" y="(-[\d.]+)" width="(\d+)" height="(\d+)"/);return m?Math.floor(-m[1]/17)+11*Math.floor(-m[2]/17):-1;},at=Object.fromEntries(names.map(n=>[n,place(n)]));
  check('every icon has its own place',new Set(Object.values(at)).size===names.length&&!Object.values(at).includes(-1));
  check('workbench and collection pages use the same',Object.keys(ICON_ART).every(n=>!at.hasOwnProperty(n)||n==='release'||ICON_ART[n]===art[n]));
  const result=await p.evaluate(async({at,sheets})=>{
   const load=async src=>{const i=new Image();i.src=src;await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);return g;};
   const rest=await load('icons/nav-icons.webp'),moves=[];for(let k=1;k<=sheets;k++)moves.push(await load(`icons/nav-icons-${k}.webp`));
   const cell=(g,x,y)=>g.getImageData(x*68+2,y*68+2,64,64).data,shown=d=>{let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>60)n++;return n/4096;},apart=(a,b)=>{let s=0;for(let i=0;i<a.length;i+=4)s+=Math.abs(a[i]*a[i+3]-b[i]*b[i+3])/255+Math.abs(a[i+1]*a[i+3]-b[i+1]*b[i+3])/255+Math.abs(a[i+3]-b[i+3]);return s/4096;},edge=d=>{let n=0;for(let i=0;i<64;i++)for(const q of [i,63*64+i,i*64,i*64+63])if(d[q*4+3]>70)n++;return n;};
   const out={};for(const [name,n] of Object.entries(at)){const r=cell(rest,n%11,Math.floor(n/11)),g=moves[Math.floor(n/20)],f=[...Array(12)].map((_,k)=>cell(g,n%20,k));out[name]={shown:shown(r),same:apart(r,f[0]),moves:Math.max(...f.slice(1).map(q=>apart(f[0],q))),empty:f.some(q=>shown(q)<.05),edge:edge(r)};}return out;},{at,sheets:Math.ceil(names.length/20)});
  for(const [n,r] of Object.entries(result)){check(n+' is there',r.shown>.12&&!r.empty,JSON.stringify(r));check(n+' starts where it rests',r.same<9,r.same);check(n+' has room around it',r.edge<4,r.edge);if(!STANDS.includes(n))check(n+' moves',r.moves>1.2,r.moves);}
  await p.context().close();
 },
 async()=>{ // the tree
  const p=await open();await p.locator('#home-panel-pause').click();await p.mouse.move(720,890);
  check('the first levels are 3D',await p.evaluate(()=>[...document.querySelectorAll('#track-nav .wb-icon')].filter(n=>n.checkVisibility()).every(n=>n.querySelector('svg.i3>image'))));
  const size=await p.locator('#track-nav [data-folder=config] .wb-icon svg').first().evaluate(n=>[n.clientWidth||n.getBoundingClientRect().width,getComputedStyle(n).overflow]);check('18 pixels and cut to its own picture',Math.round(size[0])===18&&size[1]==='hidden',size.join());
  const row=p.locator('#track-nav [data-folder=config]').first(),state=()=>row.evaluate(n=>{const i=n.querySelectorAll('.i3>image');return {n:i.length,href:i[1]?.getAttribute('href'),run:i[1]?.getAnimations().length||0,rest:i[0].style.visibility};});
  await row.hover();await p.mouse.move(720,890);await p.waitForTimeout(1250);/* the first hover can scroll the pane, and nothing moves right after scrolling */await row.hover();await p.waitForFunction(()=>document.querySelector('#track-nav [data-folder=config] .i3>image+image')?.getAnimations().length).catch(()=>{});let s=await state();check('it moves under the mouse',s.n===2&&s.href==='icons/nav-icons-1.webp'&&s.run===1&&s.rest==='hidden',JSON.stringify(s));await p.waitForTimeout(1200);s=await state();check('and rests as before',s.n===1&&!s.rest,JSON.stringify(s));
  await p.evaluate(()=>{window.moved=[];new MutationObserver(list=>{for(const m of list)if(m.target.classList?.contains('is-live')&&!/\bis-live\b/.test(m.oldValue||''))window.moved.push(m.target.dataset.icon);}).observe(document.querySelector('#track-nav'),{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});});
  await p.locator('#track-nav [data-folder=config] [data-disclosure], #track-nav [data-disclosure=config]').first().click();await p.waitForTimeout(900);let moved=await p.evaluate(()=>window.moved);check('a click that opens a branch moves the icons in it',['services','drivers','program','bas','document'].every(n=>moved.includes(n)),moved.join());
  await p.mouse.move(720,890);await p.waitForTimeout(1200);await p.evaluate(()=>{window.moved.length=0;document.querySelector('#track-nav details[data-branch=platform]').open=true;});await p.waitForTimeout(700);check('opening without a click is still',(await p.evaluate(()=>window.moved.join()))==='');
  for(const id of ['drivers','honeywell']){await p.evaluate(i=>{document.querySelector(`#track-nav details[data-branch="${i}"]`).open=true;},id);await p.waitForTimeout(150);}const mark=p.locator('#track-nav .wb-icon[data-icon=honeywell]').first();await mark.scrollIntoViewIfNeeded();await mark.hover();await p.mouse.move(720,890);await p.waitForTimeout(300);await mark.hover();await p.waitForTimeout(250);check("a manufacturer's mark stands still",!(await mark.evaluate(n=>n.classList.contains('is-live'))));
  await p.context().close();
 },
 async()=>{ // less motion, dark, phone, Home, collection pages
  const q=await open({reducedMotion:'reduce'});await q.locator('#track-nav [data-folder=config]').first().hover();await q.waitForTimeout(300);check('nothing with less motion',await q.locator('.i3>image+image').count()===0);await q.context().close();
  const p=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true},'index.html#library/general-bas');const first=p.locator('#folder-container .folder-row').nth(1);await first.scrollIntoViewIfNeeded();check('folder rows on a phone',await first.locator('svg.i3').count()===1);check('no sideways scrolling',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.context().close();
  const h=await open();await h.evaluate(()=>{window.moved=new Set();new MutationObserver(list=>{for(const m of list)if(m.target.classList?.contains('is-live'))window.moved.add(m.target.closest('#track-nav')?'tree':'home');}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});});await h.waitForFunction(()=>window.moved.has('tree')&&window.moved.has('home'),null,{timeout:12000}).catch(()=>{});check('on Home the tree and the simulators take turns',await h.evaluate(()=>window.moved.size===2));
  await h.locator('#home-panel-pause').click();await h.waitForTimeout(1200);await h.evaluate(()=>window.moved.clear());await h.waitForTimeout(3800);check('the pause button stops them',await h.evaluate(()=>window.moved.size===0));await h.context().close();
  const c=await open({},'collections.html');const card=c.locator('article').first();await c.mouse.move(5,5);await card.hover();await c.waitForFunction(()=>document.querySelector('.i3>image+image')?.getAnimations().length).catch(()=>{});check('collection pages move them too',await c.locator('.i3>image+image').count()===1);await c.waitForTimeout(1200);check('and let them rest',await c.locator('.i3>image+image').count()===0);await c.context().close();
 }];
 await Promise.all(jobs.map(j=>j().catch(e=>check('test runs',false,e.message.split('\n').slice(0,2).join(' ')))));await browser.close();server.close();console.log(`Nav icons: ${good} passed, ${bad} failed`);process.exit(bad?1:0);
})();

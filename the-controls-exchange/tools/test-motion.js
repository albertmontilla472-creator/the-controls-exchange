// Edition 6.1: icons that move, today's date, the clock, the saved star, the status lamp, the address and the collection pages.
// Usage: NODE_PATH=$(npm root -g) node the-controls-exchange/tools/test-motion.js
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),types={'.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/^\/the-controls-exchange\/icons\//,'/icons/'));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);s.end();return;}s.writeHead(200,{'content-type':types[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(s);});
let good=0,bad=0;const check=(name,ok,note='')=>{if(ok)good++;else{bad++;console.log('FAIL',name,note);}};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/`,browser=await chromium.launch();
 const open=async(options={},page='index.html')=>{const c=await browser.newContext({viewport:{width:1440,height:900},...options}),p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>check('no page error',false,e.message));p.on('console',m=>{if(m.type()==='error')check('no console error',false,m.text());});await p.goto(base+page);await p.reload();await p.waitForTimeout(350);return p;};
 const live=l=>l.evaluate(n=>n.classList.contains('is-live')||!!n.querySelector('.is-live')),running=l=>l.evaluate(n=>n.getAnimations({subtree:true}).filter(a=>/^i-/.test(a.animationName||a.id||'')).length);
 const jobs=[
 async()=>{ // icons answer the pointer, once, in every place
  const p=await open();await p.locator('#home-panel-pause').click();
  for(const [name,selector]of [['palette row','.nav-item[href="#news"]'],['Nav tree row','#track-nav [data-folder=config]'],['Home card','[data-home-folder=communication-protocols]'],['simulator button','.home-sim >> nth=2'],['toolbar','#nav-home'],['search field','.quick-find-field']]){
   const l=p.locator(selector).first();await p.mouse.move(720,890);await l.hover();await p.mouse.move(720,890);await p.waitForTimeout(1250);await l.hover();await p.waitForTimeout(150);check(name+' moves',await live(l)&&await running(l)>0);await p.waitForTimeout(1150);check(name+' comes to rest',!await live(l));
  }
  const leaf=await p.evaluate(()=>{const icon=document.createElement('span');icon.className='wb-icon is-live';icon.innerHTML='<svg viewBox="0 0 16 16"><g class="i-leaf"><path d="M0 0"/></g></svg>';document.body.append(icon);const o=getComputedStyle(icon.querySelector('g')).transformOrigin;icon.remove();return o;});check('the page of the calendar turns at its binding',leaf==='8px 5.8px',leaf);
  await p.mouse.move(100,300);await p.mouse.wheel(0,200);await p.waitForTimeout(60);
  await p.context().close();
 },
 async()=>{ // date and time
  const p=await open({timezoneId:'America/New_York'});const now=await p.evaluate(()=>{const n=new Date(),s=document.documentElement.style;return {day:n.getDate(),h:n.getHours()%12*30+n.getMinutes()/2,m:n.getMinutes()*6,hour:parseFloat(s.getPropertyValue('--cx-hour')),minute:parseFloat(s.getPropertyValue('--cx-minute')),digits:[...document.querySelectorAll('.nav-item[href="#events"] .i-day path')].map(x=>x.getAttribute('d'))};});
  check('minute hand',Math.abs(now.minute-now.m)<=6||now.m===0);check('hour hand',Math.abs(now.hour-now.h)<=1);check('two digits on the calendar',now.digits.length===2);
  await p.locator('.nav-item[href="#events"]').click();await p.waitForTimeout(200);const again=await p.evaluate(()=>[...document.querySelectorAll('#workspace-icon .i-day path')].map(x=>x.getAttribute('d')));check('the page heading shows the same date',again.join()===now.digits.join());
  check('icon art stays out of the text',(await p.locator('.nav-item[href="#events"]').textContent()).trim()==='BAS coming up');
  await p.mouse.move(700,890);await p.waitForTimeout(1200);await p.evaluate(()=>{window.padMoves=[];document.addEventListener('animationstart',e=>{if(e.target===document.querySelector('.event-row .event-date'))window.padMoves.push(e.animationName);});});await p.locator('.event-row').first().hover();await p.waitForTimeout(600);check('the calendar page of a date lifts once',(await p.evaluate(()=>window.padMoves.join()))==='pad-lift',await p.evaluate(()=>window.padMoves.join()));await p.context().close();
 },
 async()=>{ // opening a page
  const p=await open();await p.locator('#home-panel-pause').click();await p.evaluate(()=>{window.seen=[];const f=Element.prototype.animate;Element.prototype.animate=function(k,o){window.seen.push(this.id||String(this.getAttribute('class')));return f.call(this,k,o);};});
  await p.locator('#track-nav [data-folder=config] [data-disclosure], #track-nav [data-disclosure=config]').first().click();await p.waitForTimeout(300);await p.locator('#track-nav [data-folder=services]').first().click();await p.waitForTimeout(120);
  check('heading icon plays',await live(p.locator('#workspace-icon')));const seen=await p.evaluate(()=>window.seen);check('status lamp blinks',seen.includes('status-dot'));check('address is written',seen.includes('nav-address'));
  await p.waitForTimeout(1300);check('address is whole again',await p.locator('#nav-address').evaluate(n=>getComputedStyle(n).clipPath==='none'));check('nothing keeps moving',await p.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length)===0);
  await p.evaluate(()=>{window.seen=[];});await p.locator('#track-nav [data-folder=drivers]').first().focus();await p.keyboard.press('Enter');await p.waitForTimeout(150);check('the keyboard opens pages without motion',(await p.evaluate(()=>window.seen)).length===0&&!await live(p.locator('#workspace-icon')));await p.context().close();
 },
 async()=>{ // saving throws a star
  const p=await open({},'index.html#library/track-spyder');await p.locator('[data-select]').first().click();await p.waitForTimeout(300);check('Properties opens',await p.locator('#inspector').isVisible());
  const right=()=>p.evaluate(()=>{const s=document.querySelector('.cx-star'),a=document.getElementById('learning-palette-body').getBoundingClientRect();if(!s)return 'no star';const f=s.getAnimations()[0];f.pause();f.currentTime=559;const r=s.getBoundingClientRect(),ok=r.left>=a.left-2&&r.right<=a.right+2&&r.bottom<=a.bottom+4;f.play();return ok?'':JSON.stringify([r.x,r.y,a.x,a.y,a.bottom]);});
  await p.locator('#learning-palette-body').evaluate(n=>n.scrollTop=0);await p.locator('#inspector [data-save]').click();await p.waitForTimeout(60);const low=await right();check('the star flies into the palette when Saved lessons is below the edge',low==='',low);await p.waitForTimeout(700);await p.locator('#inspector [data-save]').click();
  await p.locator('.nav-item[href="#saved"]').scrollIntoViewIfNeeded();await p.locator('#inspector [data-save]').click();await p.waitForTimeout(120);check('a star flies',await p.locator('.cx-star').count()===1);await p.waitForTimeout(650);check('the star is gone',await p.locator('.cx-star').count()===0);
  check('the count went up',await p.locator('#saved-count').textContent()==='1');check('Saved lessons answers',await live(p.locator('.nav-item[href="#saved"]')));await p.locator('#inspector [data-save]').click();await p.waitForTimeout(120);check('no star when it is removed',await p.locator('.cx-star').count()===0&&await p.locator('#saved-count').textContent()==='0');
  await p.locator('#inspector-toggle').click();await p.waitForTimeout(400);check('back to the list',await p.locator('#library-panel').isVisible());check('subfolders are open right away',await p.locator('#folder-browser').evaluate(n=>n.open));await p.locator('#folder-browser>summary').click();await p.waitForTimeout(350);check('subfolders fold away',await p.locator('#folder-browser').evaluate(n=>!n.open));await p.locator('#folder-browser>summary').click();await p.waitForTimeout(350);check('subfolders open fully',await p.locator('#folder-browser').evaluate(n=>n.open&&n.style.height===''&&n.getAnimations().length===0));await p.context().close();
 },
 async()=>{ // the simulators take turns while the panel runs
  const p=await open();const turn=()=>p.evaluate(()=>new Promise(r=>{const seen=new Set(),id=setInterval(()=>document.querySelectorAll('.home-sims .is-live').forEach(n=>seen.add(n.dataset.icon)),60);setTimeout(()=>{clearInterval(id);r([...seen]);},7400);}));
  const first=await turn();check('simulator buttons take turns',first.length>=1&&first.length<=3,first.join());await p.locator('#home-panel-pause').click();await p.mouse.move(700,890);await p.waitForTimeout(1200);check('the pause button stops them',(await turn()).length===0);await p.context().close();
 },
 async()=>{ // the programming icons of Program Simulators play one after another when the folder opens, and again when pointed at
  const p=await open();const seen=await p.evaluate(()=>new Promise(r=>{location.hash='#library/program-simulators';const order=[],t0=performance.now(),id=setInterval(()=>{document.querySelectorAll('.folder-row .is-live').forEach(n=>{if(!order.includes(n.dataset.icon))order.push(n.dataset.icon);});if(order.length>=7||performance.now()-t0>9000){clearInterval(id);r(order);}},30);}));
  const rows=await p.locator('.folder-row .wb-icon').evaluateAll(l=>l.map(n=>n.dataset.icon));check('seven different programming icons',rows.length===7&&new Set(rows).size===7&&rows.every(k=>k.startsWith('prog-')),rows.join());check('they play in order',seen.join()===rows.join(),seen.join());
  await p.waitForTimeout(1400);check('and rest',await p.locator('.folder-row .is-live').count()===0);const row=p.locator('.folder-row').nth(3);await row.hover();await p.waitForTimeout(150);check('a brand icon moves when pointed at',await live(row));
  const q=await open({reducedMotion:'reduce'},'index.html#library/program-simulators');await q.waitForTimeout(1200);check('they rest with less motion',await q.locator('.is-live').count()===0);await q.context().close();await p.context().close();
 },
 async()=>{ // less motion
  const p=await open({reducedMotion:'reduce'},'index.html#library/track-spyder');await p.locator('.nav-item[href="#news"]').hover();await p.waitForTimeout(150);check('icons rest with less motion',await p.locator('.is-live').count()===0);
  await p.locator('[data-select]').first().click();await p.locator('#inspector [data-save]').click();await p.waitForTimeout(100);check('no star with less motion',await p.locator('.cx-star').count()===0&&await p.locator('#saved-count').textContent()==='1');check('the clock still shows the time',await p.evaluate(()=>!!document.documentElement.style.getPropertyValue('--cx-hour')));await p.context().close();
 },
 async()=>{ // phone
  const p=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await p.locator('[data-home-folder=plc]').scrollIntoViewIfNeeded();await p.locator('[data-home-folder=plc]').tap();await p.waitForTimeout(420);check('a tap opens the page and its icon answers',await live(p.locator('#workspace-icon')));await p.context().close();
  const q=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true},'index.html#library/track-spyder');await q.locator('[data-select]').first().tap();await q.locator('#inspector [data-save]').tap();await q.waitForTimeout(100);check('the star rises on a phone',await q.locator('.cx-star').count()===1);await q.waitForTimeout(600);check('and leaves',await q.locator('.cx-star').count()===0);check('no sideways scrolling',await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await q.context().close();
 },
 async()=>{ // collection pages
  const p=await open({},'niagara-4.html');const row=p.locator('.resource',{has:p.locator('.wb-icon-document')}).first();await row.scrollIntoViewIfNeeded();await p.mouse.move(5,5);await p.waitForTimeout(100);await row.hover();await p.waitForTimeout(150);check('collection page icon moves',await live(row));await p.waitForTimeout(1200);check('and rests',!await live(row));await p.context().close();
  const q=await open({reducedMotion:'reduce'},'collections.html');await q.locator('article').first().hover();await q.waitForTimeout(150);check('collection pages respect less motion',await q.locator('.is-live').count()===0);await q.context().close();
 },
 async()=>{ // every icon fits its slot
  for(const [name,options]of [['desktop',{}],['phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}]]){const p=await open(options);for(const page of ['library/home','library/services','library/track-spyder','events/events','software/downloads','library/program-simulators']){await p.evaluate(h=>{location.hash=h;},page);await p.waitForTimeout(120);
   const cut=await p.evaluate(()=>[...document.querySelectorAll('.wb-icon')].filter(i=>{const s=i.firstElementChild;if(!s||!i.checkVisibility()||getComputedStyle(i).overflow==='visible')return false;const a=i.getBoundingClientRect(),r=s.getBoundingClientRect();return Math.max(a.left-r.left,r.right-a.right,a.top-r.top,r.bottom-a.bottom)>.6;}).map(i=>i.dataset.icon+' in '+i.parentElement.className));check('no icon is cut off, '+name+' '+page,cut.length===0,cut.join());}await p.context().close();}
 },
 async()=>{ // the page for a wrong address
  const p=await open({},'404.html');check('the object of the wrong address moves once',await p.locator('.lost img').evaluate(n=>getComputedStyle(n).animationName+n.naturalWidth)==='cx-try384');await p.context().close();
  const q=await open({reducedMotion:'reduce'},'404.html');check('and rests with less motion',await q.locator('.lost img').evaluate(n=>getComputedStyle(n).animationName)==='none');await q.context().close();
 }];
 await Promise.all(jobs.map(async job=>{try{await job();}catch(e){check('test ran',false,e.message.split('\n').slice(0,3).join(' '));}}));
 console.log(good+' passed, '+bad+' failed');await browser.close();server.close();process.exit(bad?1:0);
})();

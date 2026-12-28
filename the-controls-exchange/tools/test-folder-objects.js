// Edition 6.24: the main folders show their icon as a real object. Checks which folders have one, the movement, phones, dark mode, and visitors who use the keyboard or ask for less motion.
// Usage: NODE_PATH=$(npm root -g) node the-controls-exchange/tools/test-folder-objects.js
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),types={'.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);s.end();return;}s.writeHead(200,{'content-type':types[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(s);});
let good=0,bad=0;const check=(name,ok,note='')=>{if(ok)good++;else{bad++;console.log('FAIL',name,note);}};
const WITH={host:'host',platform:'platform',station:'station',config:'config',services:'services',drivers:'drivers',programming:'programming','general-bas':'building','general-bas-projects':'projects','general-bas-labs':'labs','controls-standard':'standard','program-simulators':'simulators',files:'files'};
const WITHOUT=['home','honeywell','general-bas-wiring','general-bas-networks','general-bas-sequences','general-bas-3d','protocol-bacnet-mstp','service-alarms'];
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/index.html`,browser=await chromium.launch();
 const open=async(options={},hash='#library/general-bas-wiring',theme='light')=>{
  const c=await browser.newContext({viewport:{width:1440,height:900},...options}),p=await c.newPage();p.asked=[];p.setDefaultTimeout(8000);p.on('request',r=>p.asked.push(r.url()));p.on('pageerror',e=>check('no page error',false,e.message));p.on('console',m=>{if(m.type()==='error')check('no console error',false,m.text());});
  await p.addInitScript(t=>{localStorage.setItem('controls-exchange-theme-v1',t);window.moves=[];const f=Element.prototype.animate;Element.prototype.animate=function(k,o){if(this.classList?.contains('object-steps'))window.moves.push(o.direction||'once');return f.call(this,k,o);};},theme);
  await p.goto(base+hash);await p.waitForTimeout(700);return p;};
 const moves=p=>p.evaluate(()=>window.moves.join()),reset=p=>p.evaluate(()=>{window.moves=[];});
 const go=async(p,id)=>{await p.evaluate(h=>{location.hash=h;},(id==='programming'?'programming/':'library/')+id);await p.waitForFunction(([id,name])=>{const b=document.querySelector('#folder-object'),i=b.querySelector('img');return (name?!b.hidden&&i?.getAttribute('src')===`icons/folder-${name}.webp`&&i.complete&&i.naturalWidth:b.hidden);},[id,WITH[id]||'']).catch(()=>{});await p.waitForTimeout(80);};
 const rests=p=>p.evaluate(()=>{const s=document.querySelector('.object-steps'),b=s?.parentElement;if(!b)return null;const r=s.getBoundingClientRect(),q=b.getBoundingClientRect();return {step:Math.round((q.top-r.top)/q.height*100)/100,moving:s.getAnimations().length,w:Math.round(q.width),h:Math.round(q.height)};});
 const jobs=[
 async()=>{ // every main folder has its own, and only those
  const p=await open();
  for(const [id,name] of Object.entries(WITH)){await go(p,id);const m=await p.evaluate(()=>{const b=document.querySelector('#folder-object'),i=b.querySelector('img');return {src:i?.getAttribute('src'),n:b.children.length,w:i?.naturalWidth,h:i?.naturalHeight,seen:!!b.offsetParent,alt:i?.alt,hidden:b.getAttribute('aria-hidden')};});
   check(id+' shows its object',m.seen&&m.n===1&&m.src===`icons/folder-${name}.webp`&&m.w===288&&m.h===3072,JSON.stringify(m));check(id+': hidden from screen readers',m.alt===''&&m.hidden==='true');const r=await rests(p);check(id+' rests on its last step',r?.step===15&&r.moving===0,JSON.stringify(r));}
  for(const id of WITHOUT){await go(p,id);check(id+' has none',await p.evaluate(()=>{const b=document.querySelector('#folder-object');return b.hidden&&!b.children.length;}));}
  check('no movement without a click',await moves(p)==='',await moves(p));await p.context().close();
 },
 async()=>{ // a click, the mouse, the keyboard
  const p=await open();check('a page without one loads none',!p.asked.some(u=>/icons\/folder-/.test(u)));
  await p.locator('#track-nav [data-folder=config]').first().click();let half;for(let i=0;i<60;i++){half=await rests(p);if(half?.moving===1&&half.step>0)break;await p.waitForTimeout(25);}check('the drawer is on its way',half?.moving===1&&half.step>0&&half.step<15,JSON.stringify(half));await p.waitForTimeout(1000);check('it moves once',await moves(p)==='once',await moves(p));check('and rests on the last step',(await rests(p)).step===15&&(await rests(p)).moving===0);
  check('only its own picture is loaded',p.asked.filter(u=>/icons\/folder-/.test(u)).length===1);
  await reset(p);await p.locator('#folder-object').hover();await p.waitForTimeout(200);check('the mouse moves it there and back',await moves(p)==='alternate-reverse');await p.waitForTimeout(1500);check('and it stops again',(await rests(p)).step===15&&(await rests(p)).moving===0);
  await reset(p);await p.locator('.folder-row[data-folder=services]').focus();await p.keyboard.press('Enter');await p.waitForTimeout(500);check('the keyboard opens the page',await p.locator('#workspace-title').textContent()==='Services');check('nothing moves for the keyboard',await moves(p)==='',await moves(p));check('at rest right away',(await rests(p)).step===15);
  for(const id of ['config','drivers','services','config'])await p.locator(`#track-nav [data-folder=${id}]`).first().click();await p.waitForTimeout(1300);check('fast clicks end with the right one',await p.evaluate(()=>document.querySelector('#folder-object img').getAttribute('src'))==='icons/folder-config.webp'&&(await rests(p)).step===15);
  check('no tab stop',await p.evaluate(()=>!document.querySelector('#folder-object').matches('[tabindex],button,a')));await p.context().close();
 },
 async()=>{ // less motion
  const p=await open({reducedMotion:'reduce'});await p.locator('#track-nav [data-folder=config]').first().click();await p.waitForTimeout(400);await p.locator('#folder-object').hover();await p.waitForTimeout(300);check('less motion: nothing moves',await moves(p)==='');check('less motion: the object is there at rest',(await rests(p)).step===15);await p.context().close();
 },
 async()=>{ // the text and the list keep their place at every width, light and dark
  for(const [width,height,theme] of [[1920,1000,'light'],[1440,900,'dark'],[1000,800,'light'],[820,900,'dark'],[651,800,'light'],[430,900,'dark'],[390,844,'light'],[320,640,'dark']]){
   const p=await open({viewport:{width,height}},'#library/config',theme);
   for(const id of ['config','services','program-simulators']){await go(p,id);const m=await p.evaluate(()=>{const r=n=>n.getBoundingClientRect(),o=r(document.querySelector('#folder-object')),t=r(document.querySelector('#folder-intro')),c=r(document.querySelector('#result-count')),h=r(document.querySelector('.folder-heading')),b=r(document.querySelector('#folder-browser'));const over=(a,z)=>a.left<z.right-1&&z.left<a.right-1&&a.top<z.bottom-1&&z.top<a.bottom-1;return {ot:over(o,t),oc:over(o,c),tc:over(t,c),below:b.top>=h.bottom-1,wide:document.documentElement.scrollWidth-innerWidth,ow:Math.round(o.width),oh:Math.round(o.height),hh:Math.round(h.height),th:Math.round(innerWidth>650?Math.max(t.height,c.height):t.height+c.height)};});
    check(`${width} ${id}: nothing overlaps`,!m.ot&&!m.oc&&!m.tc&&m.below&&m.wide<=0,JSON.stringify(m));check(`${width} ${id}: compact`,m.oh<=(width>650?109:65)&&m.hh<=Math.max(m.oh,m.th)+6,JSON.stringify(m));}
   await p.context().close();}
 },
 async()=>{ // the places with nothing to show
  const empty=p=>p.evaluate(()=>{const b=document.querySelector('#empty-object'),i=b.querySelector('img'),s=b.querySelector('.object-steps'),r=b.getBoundingClientRect(),q=s?.getBoundingClientRect();return {src:(i?.getAttribute('src')||'').replace(/^icons\/empty-|\.webp$/g,''),there:!!i?.naturalWidth,seen:!!b.offsetParent,step:q?Math.round((r.top-q.top)/r.height*100)/100:-1,w:Math.round(r.width),alt:i?.alt,wide:document.documentElement.scrollWidth-innerWidth,under:!q||document.querySelector('#empty h2').getBoundingClientRect().top>=r.bottom-1};});
  const shown=(p,name)=>p.waitForFunction(n=>{const i=document.querySelector('#empty-object img');return n?i?.getAttribute('src')===`icons/empty-${n}.webp`&&i.complete&&i.naturalWidth:!i;},name).catch(()=>{});
  await Promise.all([[{},'light'],[{viewport:{width:390,height:844},isMobile:true,hasTouch:true},'dark']].map(async([options,theme])=>{
   const p=await open(options,'#library/services',theme),at=theme+' ';
   check(at+'a page with resources has none',!(await empty(p)).seen);await p.locator('#search').fill('zzqqxx');await shown(p,'nothing');await p.waitForTimeout(250);let m=await empty(p);check(at+'search without a result',m.src==='nothing'&&m.there&&m.seen&&m.alt===''&&m.wide<=0&&m.under,JSON.stringify(m));
   await p.locator('#search').fill('alarm');await shown(p,'');check(at+'it leaves when there is a result',!(await empty(p)).seen);
   for(const [hash,name] of [['saved/home','saved'],['notes/home','notes']]){await p.evaluate(h=>{location.hash=h;},hash);await shown(p,name);await p.waitForTimeout(1500);m=await empty(p);check(at+name+' without an entry',m.src===name&&m.there&&m.seen&&m.step===15&&m.under&&m.wide<=0,JSON.stringify(m));}
   await p.context().close();}));
 }];
 await Promise.all(jobs.map(j=>j().catch(e=>check('test runs',false,e.message.split('\n')[0]))));await browser.close();server.close();console.log(`Folder objects: ${good} passed, ${bad} failed`);process.exit(bad?1:0);
})();

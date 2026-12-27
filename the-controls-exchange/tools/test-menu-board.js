// Edition 6.22: the red band is a circuit board. Checks the lanes, the signals, the lamps, phones, the other looks and visitors who ask for less motion.
// Usage: NODE_PATH=$(npm root -g) node the-controls-exchange/tools/test-menu-board.js
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),types={'.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);s.end();return;}s.writeHead(200,{'content-type':types[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(s);});
let good=0,bad=0;const check=(name,ok,note='')=>{if(ok)good++;else{bad++;console.log('FAIL',name,note);}};
// a few pages at a time, so that the timing stays right
const pool=async(list,size,run)=>{const rest=[...list];await Promise.all(Array.from({length:size},async()=>{while(rest.length)await run(rest.shift());}));};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/index.html`,browser=await chromium.launch();
 const open=async(options={},hash='#library/drivers',look='')=>{const c=await browser.newContext({viewport:{width:1440,height:900},...options}),p=await c.newPage(),asked=[];p.setDefaultTimeout(8000);p.on('request',r=>asked.push(r.url()));p.on('pageerror',e=>check('no page error',false,e.message));p.on('console',m=>{if(m.type()==='error')check('no console error',false,m.text());});if(look)await p.addInitScript(l=>localStorage.setItem('controls-exchange-look-v1',l),look);
  // counts every signal and every lamp that comes on
  await p.addInitScript(()=>{window.signals=0;window.lamps=[];const f=Element.prototype.animate;Element.prototype.animate=function(k,o){if(this.closest?.('.menu-board-signals'))window.signals++;return f.call(this,k,o);};addEventListener('DOMContentLoaded',()=>{for(const name of ['tx','rx'])new MutationObserver(()=>{const on=document.querySelector('.is-'+name+'.menu-board-lamp').classList.contains('is-on');if(on)window.lamps.push(name);}).observe(document.querySelector('.is-'+name+'.menu-board-lamp'),{attributes:true});});});
  await p.goto(base+hash);await p.waitForTimeout(900);p.asked=asked;return p;};
 const count=p=>p.evaluate(()=>[window.signals,window.lamps.join()]);const reset=p=>p.evaluate(()=>{window.signals=0;window.lamps=[];});
 const jobs=[
 async()=>{ // menus, pages and the keyboard
  const p=await open();check('five lanes',await p.locator('.menu-board-lanes path').count()===10);check('hidden from screen readers',await p.locator('#menu-board').getAttribute('aria-hidden')==='true');
  check('nothing moves by itself',(await count(p))[0]===0);
  await p.locator('#workbench-menu summary').nth(2).click();await p.waitForTimeout(1100);let n=await count(p);check('a menu sends one signal on its lane',n[0]===3,n);check('the RX lamp blinks when it arrives',n[1]==='rx,rx',n[1]);check('the menu is open',await p.locator('#workbench-menu details').nth(2).evaluate(d=>d.open));
  await reset(p);await p.locator('#workbench-menu summary').nth(2).click();await p.waitForTimeout(300);check('closing a menu sends nothing',(await count(p))[0]===0);
  await reset(p);await p.locator('#track-nav [data-folder=config]').first().click();await p.waitForTimeout(1500);n=await count(p);check('a page uses all five lanes',n[0]===15,n);check('RX and then TX',n[1]==='rx,rx,tx,tx',n[1]);check('signals are removed',await p.locator('.menu-board-signals g path').count()===0);check('both lamps are off again',await p.locator('.menu-board-lamp.is-on').count()===0);
  await reset(p);await p.locator('#workbench-menu summary').first().focus();await p.keyboard.press('Enter');await p.waitForTimeout(300);check('the keyboard sends nothing',(await count(p))[0]===0);check('the keyboard still opens the menu',await p.locator('#workbench-menu details').first().evaluate(d=>d.open));
  await p.keyboard.press('Escape');await reset(p);await p.evaluate(()=>{for(let i=0;i<6;i++)document.querySelectorAll('#track-nav [data-folder]')[i%3];});for(const f of ['services','config','services','config'])await p.locator(`#track-nav [data-folder=${f}]`).first().click();await p.waitForTimeout(50);check('quick clicks do not pile up',await p.locator('.menu-board-signals g path').count()<=15);
  await p.context().close();
 },
 async()=>{ // nothing on the board covers a menu, at any width
  await pool([[1920,900],[1440,900],[1200,800],[1199,800],[1024,768],[820,900],[651,800],[600,800],[430,900],[390,844],[360,740],[320,640]],3,async([width,height])=>{const p=await open({viewport:{width,height}});
   const m=await p.evaluate(()=>{const r=n=>n.getBoundingClientRect(),bar=r(document.querySelector('#workbench-menu')),range=document.createRange();range.selectNodeContents([...document.querySelectorAll('#workbench-menu summary')].pop());const parts=r(document.querySelector('.menu-board-parts')),board=document.querySelector('#menu-board');const names=[...document.querySelectorAll('#workbench-menu summary')].map(n=>{const b=r(n);return document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)===n;});return {help:range.getBoundingClientRect().right,parts:parts.left+(board.classList.contains('is-small')?0:parts.width*.14),wide:document.documentElement.scrollWidth-innerWidth,names,red:getComputedStyle(document.querySelector('#workbench-menu')).backgroundColor,height:bar.height,lanes:document.querySelector('.menu-board-lanes').getAttribute('viewBox').split(' ')[2]*bar.height/30-bar.width};});
   check(width+': the parts stay clear of the menus',m.parts>=m.help+4,JSON.stringify(m));check(width+': every menu can be clicked',m.names.every(Boolean));check(width+': no sideways scrolling',m.wide<=0,m.wide);check(width+': the band is the red of the picture',m.red==='rgb(225, 47, 35)',m.red);check(width+': lanes fill the band',Math.abs(m.lanes)<1,m.lanes);await p.context().close();});
 },
 async()=>{ // Home: the lamps follow the control panel and stop with its pause button
  const p=await open({},'#library/home');await p.waitForTimeout(6000);let n=await count(p);check('the lamps follow the network on Home',n[1].includes('tx')&&n[1].includes('rx'),n[1]);check('the lanes stay still',n[0]===0,n[0]);
  await p.locator('#home-panel-pause').click();await p.waitForTimeout(200);check('pause turns both lamps off',await p.locator('.menu-board-lamp.is-on').count()===0);await reset(p);await p.waitForTimeout(2500);check('paused: nothing moves',(await count(p)).join()==='0,',(await count(p)).join());
  await p.locator('#home-panel-pause').click();await p.waitForTimeout(1500);await p.locator('.home-system-node').first().click();await p.waitForTimeout(1700);check('away from Home the lamps are off',await p.locator('.menu-board-lamp.is-on').count()===0);await reset(p);await p.waitForTimeout(1500);check('away from Home nothing moves by itself',(await count(p)).join()==='0,');await p.context().close();
 },
 async()=>{ // a lamp that comes on changes nothing but itself
  for(const options of [{},{viewport:{width:390,height:844}},{viewport:{width:320,height:640}}]){const p=await open({deviceScaleFactor:2,...options});
   const box=await p.locator('#workbench-menu').boundingBox(),unit=box.height/31.061,clip={x:box.x+box.width-54*unit,y:box.y,width:54*unit,height:box.height},shot=async()=>(await p.screenshot({clip})).toString('base64');
   const off=await shot();for(const [name,from,to]of [['tx',11.5,21.5],['rx',20,31]]){await p.evaluate(n=>document.querySelector('.menu-board-lamp.is-'+n).classList.add('is-on'),name);const on=await shot();await p.evaluate(n=>document.querySelector('.menu-board-lamp.is-'+n).classList.remove('is-on'),name);
    const area=await p.evaluate(async([a,b])=>{const read=async d=>{const i=await createImageBitmap(new Blob([Uint8Array.from(atob(d),c=>c.charCodeAt(0))],{type:'image/png'})),c=new OffscreenCanvas(i.width,i.height),x=c.getContext('2d');x.drawImage(i,0,0);return x.getImageData(0,0,i.width,i.height);};const A=await read(a),B=await read(b),r=[1e9,1e9,-1,-1];for(let y=0;y<A.height;y++)for(let x=0;x<A.width;x++){const k=(y*A.width+x)*4;if(Math.abs(A.data[k]-B.data[k])+Math.abs(A.data[k+1]-B.data[k+1])+Math.abs(A.data[k+2]-B.data[k+2])>45){r[0]=Math.min(r[0],x);r[1]=Math.min(r[1],y);r[2]=Math.max(r[2],x);r[3]=Math.max(r[3],y);}}return r.map(v=>v/A.height*31.061);},[off,on]);
    const [x0,y0,x1,y1]=area,x=196;check(name+' lights only its own lamp at '+box.width+' px',x1>0&&x0+x>=209.5&&x1+x<=224&&y0>=from&&y1<=to,area.map(v=>v.toFixed(1)).join());}
   await p.context().close();}
 },
 async()=>{ // less motion
  const p=await open({reducedMotion:'reduce'});await p.locator('#workbench-menu summary').nth(1).click();await p.locator('#track-nav [data-folder=config]').first().click();await p.waitForTimeout(900);check('no signal and no lamp with reduced motion',(await count(p)).join()==='0,');check('the board is still there',await p.locator('.menu-board-lanes path').count()===10);await p.context().close();
 },
 async()=>{ // the other looks keep their bar and never load the picture
  await pool(['lucid','zebra','distech','nordomatic'],2,async look=>{const p=await open({},'#library/drivers',look);await p.locator('#track-nav [data-folder=config]').first().click();await p.waitForTimeout(500);check(look+': no board',!await p.locator('#menu-board').isVisible());check(look+': no signal',(await count(p))[0]===0);check(look+': the picture is not loaded',!p.asked.some(u=>u.includes('menu-board')));await p.context().close();});
  const p=await open({},'#library/drivers','lucid');await p.evaluate(()=>document.documentElement.removeAttribute('data-look'));await p.waitForTimeout(300);check('the board appears when the look changes',await p.locator('.menu-board-lanes path').count()===10&&await p.locator('#menu-board').isVisible());await p.context().close();
 },
 async()=>{ // touch
  const p=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await p.locator('#workbench-menu summary').nth(3).tap();await p.waitForTimeout(700);const n=await count(p);check('a tap sends a signal on the phone',n[0]===3&&n[1].startsWith('rx'),n.join());await p.context().close();
 }];
 await pool(jobs,2,j=>j().catch(e=>check('finishes',false,e.message.slice(0,200))));
 await browser.close();server.close();console.log(`menu board: ${good} checks passed, ${bad} failed`);process.exit(bad?1:0);
})();

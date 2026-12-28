// Edition 6.39: two signal lines cross in the menu bar like the X of the logo, and the switch for dark mode is a small sky where the sun turns into the moon. Checks the drawing in every look, the signals, phones, the keyboard and visitors who ask for less motion.
// Usage: NODE_PATH=$(npm root -g) node the-controls-exchange/tools/test-menu-signals.js
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),types={'.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((q,s)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);s.end();return;}s.writeHead(200,{'content-type':types[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(s);});
let good=0,bad=0;const check=(name,ok,note='')=>{if(ok)good++;else{bad++;console.log('FAIL',name,note);}};
// a few pages at a time, so that the timing stays right
const pool=async(list,size,run)=>{const rest=[...list];await Promise.all(Array.from({length:size},async()=>{while(rest.length)await run(rest.shift());}));};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/index.html`,browser=await chromium.launch();
 const open=async(options={},hash='#library/drivers',look='',mode='')=>{const c=await browser.newContext({viewport:{width:1440,height:900},...options}),p=await c.newPage(),asked=[];p.setDefaultTimeout(8000);p.on('request',r=>asked.push(r.url()));p.on('pageerror',e=>check('no page error',false,e.message));
  await p.addInitScript(([l,m])=>{if(l&&!localStorage.getItem('controls-exchange-look-v1'))localStorage.setItem('controls-exchange-look-v1',l);if(m&&!localStorage.getItem('controls-exchange-theme-v1'))localStorage.setItem('controls-exchange-theme-v1',m);
   window.signals=0;const f=Element.prototype.animate;Element.prototype.animate=function(k,o){if(this.classList.contains('menu-signals-run'))window.signals++;return f.call(this,k,o);};},[look,mode]);
  await p.goto(base+hash,{timeout:30000});await p.waitForTimeout(700);p.asked=asked;return p;};
 const count=p=>p.evaluate(()=>window.signals),reset=p=>p.evaluate(()=>{window.signals=0;}),menu=(p,n)=>p.locator('#workbench-menu summary').nth(n);
 const jobs=[
 async()=>{ // menus, pages and the keyboard
  const p=await open();check('two lines and a C',await p.locator('.menu-signals-line').count()===2&&await p.locator('.menu-signals-c').count()===1);check('hidden from screen readers',await p.locator('#menu-signals').getAttribute('aria-hidden')==='true');
  check('nothing moves by itself',await count(p)===0);await menu(p,2).click();await p.waitForTimeout(150);check('a menu sends one signal along both lines',await count(p)===2,await count(p));check('the menu is open',await p.locator('#workbench-menu details').nth(2).evaluate(d=>d.open));
  await p.waitForTimeout(1000);check('signals are removed',await p.locator('.menu-signals-run').count()===0);
  await reset(p);await menu(p,2).click();await p.waitForTimeout(150);check('closing a menu sends nothing',await count(p)===0);
  await reset(p);await p.locator('#track-nav [data-folder=config]').first().click();await p.waitForTimeout(500);check('a new page sends a signal',await count(p)===2,await count(p));
  await reset(p);await menu(p,0).focus();await p.keyboard.press('Enter');await p.waitForTimeout(200);check('the keyboard sends nothing',await count(p)===0);check('the keyboard still opens the menu',await p.locator('#workbench-menu details').first().evaluate(d=>d.open));
  await p.keyboard.press('Escape');for(const f of ['services','config','services','config'])await p.locator(`#track-nav [data-folder=${f}]`).first().click();await p.waitForTimeout(1500);check('fast clicks leave nothing behind',await p.locator('.menu-signals-run').count()===0);
  check('no picture of the old board',!p.asked.some(u=>u.includes('menu-board')));await p.context().close();
 },
 async()=>{ // the drawing stays clear of the menus, at any width
  await pool([[1920,900],[1440,900],[1200,800],[1024,768],[820,900],[651,800],[600,800],[430,900],[390,844],[360,740],[320,640]],3,async([width,height])=>{for(const look of width<=430?['','indigo']:['']){const p=await open({viewport:{width,height}},'#library/drivers',look);
   if(await p.evaluate(()=>document.querySelector('.menu-signals svg').hasAttribute('hidden'))){check(width+' '+look+': plain only where there is no room',width===320&&look==='indigo');await menu(p,1).click();await p.waitForTimeout(100);check(width+': a plain bar sends nothing',await count(p)===0);await p.context().close();continue;}
   const m=await p.evaluate(()=>{const r=n=>n.getBoundingClientRect(),range=document.createRange(),names=[...document.querySelectorAll('#workbench-menu summary')];range.selectNodeContents(names[names.length-1]);const line=r(document.querySelector('.menu-signals-line')),box=r(document.querySelector('#menu-signals')),d=document.querySelector('.menu-signals-line').getAttribute('d'),unit=box.width/document.querySelector('.menu-signals svg').viewBox.baseVal.width,cross=box.left+(+d.match(/H([\d.]+)l17/)[1]+8.5)*unit;
    return {help:range.getBoundingClientRect().right,line:line.left,c:r(document.querySelector('.menu-signals-c')).left,cross,right:box.right,names:names.map(n=>{const q=r(n);return document.elementFromPoint(q.left+q.width/2,q.top+q.height/2)===n;}),wide:document.documentElement.scrollWidth-innerWidth};}),at=width+' '+(look||'cx');
   check(at+': the drawing stays clear of the menus',Math.min(m.c,m.line)>=m.help+3,JSON.stringify(m));check(at+': the X is inside the bar',m.right-m.cross>=9&&m.cross-m.help>=20,JSON.stringify(m));check(at+': every menu can be clicked',m.names.every(Boolean));check(at+': no sideways scrolling',m.wide<=0,m.wide);await p.context().close();}});
 },
 async()=>{ // less motion
  const p=await open({reducedMotion:'reduce'});await menu(p,1).click();await p.locator('#track-nav [data-folder=config]').first().click();await p.waitForTimeout(500);check('no signal with less motion',await count(p)===0);check('the drawing is still there',await p.locator('.menu-signals-line').first().getAttribute('d')!==null);
  await p.locator('.titlebar .mode-switch').click();await p.waitForTimeout(60);check('the sun is the moon at once with less motion',await p.evaluate(()=>getComputedStyle(document.querySelector('.sky-moon')).opacity==='1'&&!document.querySelector('.sky').getAnimations({subtree:true}).length));await p.context().close();
 },
 async()=>{ // the same drawing in every look, in the colors of the look
  const BARS={'':['rgb(225, 47, 35)','rgb(225, 47, 35)'],lucid:['rgb(235, 233, 216)','rgb(46, 45, 38)'],zebra:['rgb(243, 243, 243)','rgb(37, 37, 37)'],distech:['rgb(46, 55, 72)','rgb(10, 23, 47)'],indigo:['rgb(37, 13, 97)','rgb(28, 11, 74)']},cases=Object.keys(BARS).flatMap(l=>[[l,'light'],[l,'dark']]);
  const light=c=>{const v=c.map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;});return .2126*v[0]+.7152*v[1]+.0722*v[2];},contrast=(a,b)=>{const [x,y]=[light(a),light(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05);},rgb=s=>s.match(/\d+(\.\d+)?/g).slice(0,3).map(Number);
  await pool(cases,3,async([look,mode])=>{const p=await open({},'#library/drivers',look,mode),here=(look||'cx')+' '+mode;
   const m=await p.evaluate(()=>{const css=(q,k)=>getComputedStyle(document.querySelector(q))[k],bar=document.querySelector('#workbench-menu'),run=document.createElementNS('http://www.w3.org/2000/svg','path');run.setAttribute('class','menu-signals-run');document.querySelector('.menu-signals svg').append(run);const signal=getComputedStyle(run).stroke;run.remove();return {bar:getComputedStyle(bar).backgroundColor,line:css('.menu-signals stop:last-of-type','stopColor'),c:css('.menu-signals-c','stroke'),signal,shape:document.querySelector('.menu-signals-line').getAttribute('d').replace(/[\d.]+/g,'#'),size:css('.menu-signals-line','strokeWidth'),name:css('#workbench-menu summary','color')};});
   check(here+': the bar keeps its color',m.bar===BARS[look][mode==='dark'?1:0],m.bar);check(here+': the same drawing',m.shape==='M# #H#l# #H#'&&m.size==='2.2px',m.shape+m.size);const bar=rgb(m.bar);
   check(here+': the lines can be seen',contrast(rgb(m.line),bar)>=1.9,contrast(rgb(m.line),bar).toFixed(2)+m.line);check(here+': the C is quieter than the lines',contrast(rgb(m.c),bar)>=1.12,contrast(rgb(m.c),bar).toFixed(2));check(here+': a signal is stronger than the lines',contrast(rgb(m.signal),bar)>contrast(rgb(m.line),bar)+.8,m.signal);
   check(here+': the names stay easy to read',contrast(rgb(m.name),bar)>=4.5,contrast(rgb(m.name),bar).toFixed(2));await menu(p,1).click();await p.waitForTimeout(150);check(here+': a menu sends a signal',await count(p)===2);await p.context().close();});
 },
 async()=>{ // a choice that was saved under the old name of Indigo
  for(const mode of ['light','dark']){const p=await open({},'#library/drivers','old-name',mode);check('an old saved choice opens as Indigo',(await p.evaluate(()=>[document.documentElement.dataset.look,localStorage.getItem('controls-exchange-look-v1'),document.querySelector('#theme-dialog input[name="cx-look"]:checked')?.value])).join()==='indigo,indigo,indigo');await p.context().close();}
 },
 async()=>{ // touch
  const p=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await menu(p,3).tap();await p.waitForTimeout(150);check('a tap sends a signal on the phone',await count(p)===2);const b=await p.locator('.titlebar .mode-switch').boundingBox();check('the switch is large enough for a finger',b.height>=26&&b.width>=60,JSON.stringify(b));await p.context().close();
 },
 async()=>{ // the sun and the moon
  for(const look of ['','lucid']){const p=await open({},'#library/drivers',look),knob=p.locator('.titlebar .mode-switch'),sky=()=>p.evaluate(()=>{const v=(q,k)=>getComputedStyle(document.querySelector('.sky '+q))[k];return {x:new DOMMatrix(v('.sky-disc','transform')).e,moon:+v('.sky-moon','opacity'),night:+v('.sky-dark','opacity'),star:+v('.sky-star.is-4','opacity'),cloud:+v('.sky-cloud','opacity'),moves:document.querySelector('.sky').getAnimations({subtree:true}).length};});
   const pressed=()=>knob.getAttribute('aria-pressed'),day=s=>s.x<12&&s.moon===0&&s.night===0&&s.star===0&&s.cloud===1,night=s=>s.x>32&&s.moon===1&&s.night===1&&s.star===1&&s.cloud===0;
   let s=await sky();check('it starts as a day',day(s)&&s.moves===0&&await pressed()==='false',JSON.stringify(s));check('its name for screen readers',await knob.getAttribute('aria-label')==='Dark mode'&&await p.locator('.sky').getAttribute('aria-hidden')==='true');
   const box=await p.locator('.titlebar').boundingBox(),k=await p.locator('.sky').boundingBox();check('it fits in the title row',k.y>=box.y-.5&&k.y+k.height<=box.y+box.height+.5,JSON.stringify([box,k]));
   await knob.click();await p.waitForTimeout(120);s=await sky();check('the sun moves while it turns into the moon',s.moves>8,JSON.stringify(s));await p.waitForTimeout(1300);s=await sky();check('a click turns it into a night',night(s)&&s.moves===0&&await pressed()==='true',JSON.stringify(s));check('the page is dark',await p.evaluate(()=>document.documentElement.dataset.theme)==='dark');
   await p.reload();await p.waitForTimeout(150);s=await sky();check('a dark page opens with the moon and nothing moves',night(s)&&s.moves===0,JSON.stringify(s));await p.waitForTimeout(500);await knob.focus();await p.keyboard.press('Space');await p.waitForTimeout(1200);s=await sky();check('the keyboard turns it back into a day',day(s)&&await pressed()==='false',JSON.stringify(s));await p.context().close();}
 }];
 await pool(jobs,3,j=>j().catch(e=>check('finishes',false,e.message.slice(0,200))));
 await browser.close();server.close();console.log(`menu signals, sun and moon: ${good} checks passed, ${bad} failed`);process.exit(bad?1:0);
})();

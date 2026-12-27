// Shared browser harness for the simulators built on wb-ui.js: opens the page, drives it like a person would, and counts the checks.
// Set CONTROLS_EXCHANGE_AXE to a local axe.min.js to add the accessibility checks. Needs Playwright, as smoke-test.js does.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
module.exports=async function run({file,key,home,flows,name,ready='#nav-tree .row',extra=()=>({})}){
 file=path.resolve(process.argv[2]||path.join(__dirname,'../../../..',file));const shots=process.argv[3],only=process.argv[4],esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 let failed=0,passed=0;const say=(ok,text)=>{if(ok)passed++;else{failed++;console.log('FAIL '+text);}};
 const exe=process.env.CONTROLS_EXCHANGE_CHROMIUM_PATH,browser=await chromium.launch(exe?{executablePath:exe}:{}),url=await require('./serve-page.js')(file);
 async function open(name,opts={}){
  const context=await browser.newContext({viewport:{width:1440,height:900},...opts}),p=await context.newPage();p.setDefaultTimeout(6000);
  p.on('pageerror',e=>say(false,name+' page error: '+(e.stack||e.message)));p.on('console',m=>{if(m.type()==='error')say(false,name+' console: '+m.text());});
  await p.goto(url);await p.waitForSelector(ready,{state:'attached'});await p.click('#unofficial button');
  const t={p,context,home,
   blk:n=>p.locator('#blocks .blk').filter({has:p.locator('.bh b',{hasText:new RegExp('^'+esc(n)+'$')})}),
   row:(n,l)=>t.blk(n).locator('.br').filter({has:p.locator('.l',{hasText:new RegExp('^'+esc(l)+'$')})}),
   val:async(n,l)=>(await t.row(n,l).locator('.v').textContent()),
   item:(list,name)=>p.locator(list+' button').filter({has:p.locator('span:nth-child(2)',{hasText:typeof name==='string'?new RegExp('^'+esc(name)+'$'):name})}).first(),
   menu:async(top,...names)=>{await p.locator('#menubar button',{hasText:new RegExp('^'+top+'$')}).click();await p.waitForTimeout(30);for(const [k,n]of names.entries())await t.item(k?'#submenu':'#menu',n).click();},
   // Right-click something and choose an entry: choose(place,'Actions','Override')
   choose:async(at,...names)=>{await at.click({button:'right',position:{x:40,y:8}});for(const [k,n]of names.entries())await t.item(k?'#submenu':'#menu',n).click();},
   offered:async at=>{await at.click({button:'right',position:{x:40,y:8}});const list=await p.locator('#menu button').evaluateAll(l=>l.map(b=>[b.children[1].textContent,!b.disabled]));await p.keyboard.press('Escape');return Object.fromEntries(list);},
   pick:async(n,...names)=>t.choose(t.blk(n).locator('.bh'),...names),tree:k=>p.locator('#nav-tree .row').filter({has:p.locator('.name',{hasText:new RegExp('^'+esc(k)+'$')})}).last(),twist:async k=>t.tree(k).locator('.twist').click(),nav:async n=>{await t.tree(n).click();},
   tabs:()=>p.locator('#pages .doc-tab').allTextContents(),sheet:()=>p.locator('#pages [aria-selected=true]').textContent(),tool:id=>p.locator('[data-tool='+id+']'),state:()=>p.locator('#state').innerText(),
   drag:async(a,b,off)=>{const x=await a.boundingBox(),y=b.boundingBox?await b.boundingBox():b,to=[y.x+(y.width||0)/2,y.y+(y.height||0)/2];await p.mouse.move(x.x+(off?.[0]??x.width/2),x.y+(off?.[1]??x.height/2));await p.mouse.down();await p.mouse.move((x.x+to[0])/2,(x.y+to[1])/2,{steps:3});await p.mouse.move(to[0],to[1],{steps:5});await p.mouse.up();},
   link:async(a,out,b,into)=>{await t.drag(t.row(a,out),t.row(b,into));await p.waitForTimeout(40);},
   toast:()=>p.locator('#toast').textContent(),saved:async()=>{await p.waitForTimeout(380);return p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);},
   file:async(data,first)=>{await p.setInputFiles('#file',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(typeof data==='string'?data:JSON.stringify(data))});if(first)await t.press(first);await p.waitForTimeout(120);},
   bare:async()=>await p.locator('#blocks .blk').count()===0&&(await p.locator('#sheet-view').innerText()).trim()===''&&await p.locator('#sheet-view button').count()===0,
   box:()=>p.locator('dialog[open]').last(),field:l=>t.box().getByLabel(l,{exact:true}),press:async b=>{await p.waitForSelector('dialog[open]');await t.box().locator('button').filter({hasText:new RegExp('^'+esc(b)+'$')}).click();await p.waitForTimeout(50);},
   closed:async()=>{await p.waitForFunction(()=>!document.querySelector('dialog[open]'));await p.waitForTimeout(50);},
   answer:async(text,button='OK')=>{await p.waitForSelector('dialog[open]');if(text!==undefined&&text!==null)await p.fill('#ask,#ask-name',text);await t.press(button);await t.closed();},
   // Opens every folder of the palette until the row is there.
   find:async type=>{const r=p.locator('#palette-tree .row[data-type="'+type+'"]');if(!await r.count())for(const c of (await p.locator('#palette-tree .row[aria-expanded=false] .twist').all()).reverse())await c.click();await r.first().scrollIntoViewIfNeeded();return r.first();},
   add:async(type,name,at)=>{const r=await t.find(type);if(at){const s=await p.locator('#scroll').boundingBox();await t.drag(r,{x:s.x+at[0],y:s.y+at[1]},[50,8]);}else await r.dblclick();if(name!==false)await t.answer(name);},
   out:async n=>(await p.locator('.io').filter({has:p.locator('.link-to',{hasText:new RegExp('^'+esc(n)+'$')})}).locator('output').textContent()),io:n=>p.locator('.io').filter({has:p.locator('.link-to',{hasText:new RegExp('^'+esc(n)+'$')})}),
   wires:()=>p.locator('#wires .wire').count(),shot:async n=>{if(shots)await p.screenshot({path:path.join(shots,n+'.png')});}};
  return Object.assign(t,extra(t,p));
 }
 // Accessibility: visit(t,run) opens the places to look at and calls run(name) at each of them, in light and in dark.
 async function access(visit){
  const axe=process.env.CONTROLS_EXCHANGE_AXE;if(!axe)return console.log('note accessibility checks skipped (CONTROLS_EXCHANGE_AXE is not set)');const source=fs.readFileSync(axe,'utf8');
  await Promise.all([false,true].map(async dark=>{const t=await open('access',{bypassCSP:true}),{p}=t;if(dark)await p.click('#theme');
   await visit(t,async n=>{await p.evaluate(source);const v=await p.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']}).then(r=>r.violations.map(x=>x.id+' ('+x.nodes.length+'): '+x.nodes[0].html.slice(0,140)+' '+(x.nodes[0].any[0]?.message||''))));say(!v.length,(dark?'dark ':'light ')+n+': '+v.join(' | '));});}));
 }
 await Promise.all(Object.entries(flows({open,say,access})).filter(([n])=>!only||only.split(',').includes(n)).map(async([n,f])=>{try{await f();}catch(e){say(false,n+' stopped: '+e.message.split('\n').slice(0,4).join(' ')+' '+(e.stack.match(/test-[\w-]+\.js:\d+/)||''));}}));
 await browser.close();console.log(`${passed} ${name} simulator checks passed${failed?', '+failed+' failed':''}`);process.exitCode=failed?1:0;
};

// Tests the names of the simulators and the notice that opens with them (edition 6.2), on every simulator page, desktop and phone, light and dark. About 20 seconds.
// node test-notice.js [picture folder]. Set CONTROLS_EXCHANGE_AXE to a local axe.min.js to add the accessibility checks.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),ROOT=path.join(__dirname,'../../../..'),shots=process.argv[2];
(async()=>{
 const {SIMULATORS,simulatorName,simulatorLine}=await import('./notice.mjs'),FILES={irm:'honeywell-irm',spyder:'honeywell-spyder',qronox:'honeywell-qronox',ebo:'schneider-ebo',kit:'niagara-kitcontrol',snap:'carrier-snap',cct:'jci-cct',gfx:'distech-gfx',ppcl:'siemens-ppcl'};
 let passed=0,failed=0;const say=(ok,text)=>{if(ok)passed++;else{failed++;console.log('FAIL '+text);}},axe=process.env.CONTROLS_EXCHANGE_AXE,exe=process.env.CONTROLS_EXCHANGE_CHROMIUM_PATH,browser=await chromium.launch(exe?{executablePath:exe}:{});
 say(Object.keys(SIMULATORS).join()===Object.keys(FILES).join(),'every simulator has a page here');
 const one=async id=>{const file=path.join(ROOT,FILES[id]+'-simulator.html'),url=await require('./serve-page.js')(file),name=simulatorName(id),makers=SIMULATORS[id].makers;
  for(const [kind,options,dark]of [['desktop',{viewport:{width:1440,height:900}},false],['phone',{viewport:{width:360,height:740},isMobile:true,hasTouch:true,colorScheme:'dark'},true]]){
   const at=id+' '+kind+': ',c=await browser.newContext(options),p=await c.newPage();p.setDefaultTimeout(6000);if(dark)await p.addInitScript(()=>localStorage.setItem('controls-exchange-theme-v1','dark'));
   p.on('pageerror',e=>say(false,at+'page error: '+e.message));p.on('console',m=>{if(m.type()==='error')say(false,at+'console: '+m.text());});
   const box=p.locator('#unofficial'),shut=()=>p.evaluate(()=>!document.getElementById('unofficial')&&!document.querySelector('dialog[open]'));
   await p.goto(url);await p.waitForTimeout(350);say(await box.isVisible(),at+'the notice opens');say(await box.locator('h2').textContent()===name,at+'the notice has the full name');
   say((await p.title()).endsWith(name+' | The Controls Exchange'),at+'the tab has the full name: '+await p.title());const text=await box.innerText();
   say(makers.split(' or ').every(m=>text.includes(m))&&/did not make or approve this page/.test(text)&&/never connects to a real controller/.test(text),at+'the notice says who did not make it');
   say(await p.locator('h1 .long').textContent()===name&&await p.locator('header p').textContent()===simulatorLine(id),at+'the header says it too');say(await p.evaluate(()=>document.activeElement.textContent)==='Start practicing',at+'the button has the focus');
   const r=await box.boundingBox(),v=p.viewportSize();say(r.x>=0&&r.y>=0&&r.x+r.width<=v.width&&r.y+r.height<=v.height,at+'the notice fits');if(kind==='phone')say((await box.locator('button').boundingBox()).height>=44,at+'the button is big enough');
   if(axe){await p.evaluate(fs.readFileSync(axe,'utf8'));const bad=await p.evaluate(()=>axe.run('#unofficial',{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']}).then(r=>r.violations.map(x=>x.id+' '+x.nodes[0].html.slice(0,90))));say(!bad.length,at+'accessibility: '+bad.join('; '));}
   if(shots)await p.screenshot({path:path.join(shots,id+'-'+kind+'.png')});
   const before=await p.evaluate(()=>JSON.stringify(localStorage));await p.keyboard.press('Delete');say(await box.isVisible(),at+'other keys leave it open');
   if(kind==='desktop')await p.keyboard.press('Escape');else await box.locator('button').tap();await p.waitForTimeout(80);say(await shut(),at+'it closes');say(await p.evaluate(()=>JSON.stringify(localStorage))===before,at+'it stores nothing');
   const h=p.locator('h1');say(await h.isVisible()&&(await h.innerText()).endsWith('(unofficial)')&&await h.evaluate(e=>e.scrollWidth<=e.clientWidth+1),at+'the name stays in the header: '+await h.innerText());
   await p.reload();await p.waitForTimeout(200);say(await shut(),at+'a reload does not open it again');await p.goto(url+'?again');await p.waitForTimeout(200);say(await box.isVisible(),at+'the next visit opens it');await c.close();
  }};
 const ids=Object.keys(FILES);for(let k=0;k<ids.length;k+=3)await Promise.all(ids.slice(k,k+3).map(id=>one(id).catch(e=>say(false,id+' stopped: '+e.message.split('\n')[0]))));
 await browser.close();console.log(passed+' checks passed, '+failed+' failed');process.exit(failed?1:0);
})();

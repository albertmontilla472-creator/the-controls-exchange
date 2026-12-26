#!/usr/bin/env node
// Drives the Spyder simulator in headless Chromium the way a person would.
//   node the-controls-exchange/tools/codex/simulators/test-spy-ui.js [path-to-html] [screenshot-dir] [flow,flow]
const fs=require('fs'),path=require('path');
const lib=new Function(['engine.js','spy-models.js','spy-blocks.js','spy-programs.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n')+';return {SimEngine,SPY,SpyPrograms}')();
// A small cooling loop to open as a file.
function cooling(model='PUB6438S'){const {SimEngine:E,SPY}=lib,p={tool:SPY.id,v:1,title:'Cooling',model,seq:0,blocks:[],links:[]},add=(t,x,y,n,v)=>E.addBlock(SPY,p,t,'control',x*15,y*15,n,v),a=add('ModulatingInput',2,2,'RoomTemp'),s=add('NetworkSetpoint',2,9,'RoomSetpoint',{value:72}),c=add('Pid',20,2,'CoolingLoop',{trPar:4,intgTimePar:0}),v=add('ModulatingOutput',38,2,'Valve'),l=(x,o,y,i)=>E.addLink(SPY,p,[x.id,o],[y.id,i]);for(const b of [a,v])SPY.assign(p,b);l(a,'Out',c,'sensor');l(s,'Out',c,'setPt');l(c,'OUTPUT',v,'in');return p;}
require('./wb-test.js')({file:'honeywell-spyder-simulator.html',key:'controls-exchange-spyder-sim-v1',home:'ControlProgram',name:'Spyder',flows:({open,say,access})=>({
 // Build a loop by hand, set it up, simulate, force, watch, stop, download, debug
 async build(){
  const t=await open('build'),{p}=t;say(await t.bare(),'a new program is empty');say(/Engineering Mode/.test(await t.state()),'starts in Engineering Mode');
  await t.add('ModulatingInput','RoomTemp',[40,40]);say(await t.blk('RoomTemp').count()===1,'a point dropped from the palette');await t.add('Pid','CoolingLoop',[330,40]);await t.add('ModulatingOutput','Valve',[600,280]);await t.shot('built');
  await t.link('RoomTemp','Out','CoolingLoop','sensor');await t.link('CoolingLoop','OUTPUT','Valve','in');say(await t.wires()===2,'two links');say(/@ def/.test(await t.val('CoolingLoop','sensor')),'a linked row ends in @ def: '+await t.val('CoolingLoop','sensor'));
  await t.blk('CoolingLoop').locator('.bh').dblclick();await p.waitForSelector('dialog[open]');await t.shot('conf-pid');
  await t.field('setPt input type').selectOption('k');await t.field('setPt value').fill('72');await t.field('tr value').fill('4');await t.press('OK');await t.closed();say(await t.val('CoolingLoop','setPt')==='72.000000 {ok}','a constant setpoint: '+await t.val('CoolingLoop','setPt'));
  await t.blk('RoomTemp').locator('.bh').dblclick();await p.waitForSelector('dialog[open]');await t.shot('conf-in');await t.press('Advanced');await t.shot('conf-adv');say((await t.field('Object Name').inputValue())==='AI_RoomTemp','object name');await t.press('Cancel');await t.press('Sensor Limits');await t.shot('conf-lim');await t.press('Cancel');await t.press('Cancel');await t.closed();
  await t.blk('Valve').locator('.bh').dblclick();await p.waitForSelector('dialog[open]');await t.shot('conf-out');await t.press('Cancel');await t.closed();
  await t.tool('simulate').click();await p.waitForTimeout(700);say(/Simulation Mode/.test(await t.state()),'Simulation Mode');const v=await t.val('CoolingLoop','sensor');say(v==='72.000000 {ok} @ def','live value: '+v);
  await p.locator('.io input[type=number]').first().fill('74');await p.waitForTimeout(400);say(parseFloat(await t.val('CoolingLoop','OUTPUT'))>=50,'the loop reacts: '+await t.val('CoolingLoop','OUTPUT'));say(/^(50|5\d|[6-9]\d|100)/.test(await t.out('Valve')),'the output on the I/O tab: '+await t.out('Valve'));await t.shot('simulating');
  await t.blk('CoolingLoop').locator('.bh').click();await p.keyboard.press('Delete');say(/can’t be changed while it runs/.test(await t.toast())&&await t.blk('CoolingLoop').count()===1,'nothing can be deleted while it runs');
  await t.tool('force').click();await p.waitForSelector('dialog[open]');await t.shot('force');await t.field('CoolingLoop.OUTPUT mode').selectOption('o');await t.field('CoolingLoop.OUTPUT value').fill('25');await t.press('OK');await t.closed();await p.waitForTimeout(300);say(await t.val('CoolingLoop','OUTPUT')==='25.000000 {overridden} @ 8','an overridden output: '+await t.val('CoolingLoop','OUTPUT'));await t.shot('forced');
  await t.tool('points').click();await p.waitForSelector('dialog[open]');await t.shot('points');await t.box().locator('[role=option]',{hasText:'CoolingLoop.OUTPUT'}).click();await t.box().locator('button[aria-label="Add the selected points"]').click();await t.press('OK');await t.closed();await p.waitForTimeout(200);say(/CoolingLoop\s*OUTPUT\s*25/.test(await p.locator('#dock').innerText()),'the Watch Window: '+(await p.locator('#dock').innerText()).replace(/\s+/g,' '));await t.shot('watch');
  await t.tool('stop').click();await p.waitForSelector('dialog[open]');say(/Cleaning of Overridden Values/.test(await t.box().innerText()),'asks about overridden values');await t.press('Yes');await t.closed();say(/Engineering Mode/.test(await t.state()),'back in Engineering Mode');
  await t.tool('debug').click();await t.press('Spyder Download…');await p.waitForTimeout(100);await t.shot('download');await t.press('OK');await p.waitForFunction(()=>/Successful/.test(document.querySelector('dialog[open]')?.innerText||''));await t.shot('downloaded');await t.press('Close');await t.closed();
  await t.tool('debug').click();await p.waitForTimeout(300);say(/OnlineDebugging Mode/.test(await t.state()),'online debugging');say(/{ok}/.test(await t.val('CoolingLoop','sensor')),'live values of the controller');await t.shot('debug');await t.tool('stop').click();say(/Engineering Mode/.test(await t.state()),'stop');
 },
 async views(){
  const t=await open('views'),{p}=t;await t.file(cooling());say(await t.blk('Valve').count()===1,'opens a saved program');
  await t.tree('BACnetSpyder').dblclick();await p.waitForTimeout(150);await t.shot('summary');say(/PUB6438S/.test(await p.locator('#prop').innerText()),'the summary view');
  for(const [n,s]of [['Terminal Assignment View','terminals'],['Error View','errors'],['Details','details']]){await t.choose(t.tree('BACnetSpyder'),'Views',n);await p.waitForTimeout(100);await t.shot(s);}
  for(const [n,s]of [['Resource Usage','usage'],['Object Configuration View','objects'],['Details','details2']]){await t.choose(t.tree('ControlProgram'),'Views',n);await p.waitForTimeout(100);await t.shot(s);}
  await t.nav('ControlProgram');for(const [n,b]of [['Schedule','Schedule'],['ConventionalWallModule','Wall'],['SBusWallModule','Zio']]){await t.add(n,b);await t.blk(b).locator('.bh').dblclick();await p.waitForSelector('dialog[open]');await t.shot('conf-'+b);if(n==='Schedule'){await t.box().locator('button[role=tab]',{hasText:'Holidays'}).click();await t.press('Load US Holidays');await t.shot('holidays');}await t.press('Cancel');await t.closed();}
  await t.tool('setup').click();await p.waitForSelector('dialog[open]');await t.shot('setup');await t.press('Cancel');await t.closed();await t.tool('validate').click();await p.waitForSelector('dialog[open]');await t.shot('validate');await t.press('OK');await t.closed();
  await t.choose(t.tree('BacnetNetwork'),'New','LonSpyder…');await p.waitForSelector('dialog[open]');await t.shot('newdevice');await t.press('OK');await p.waitForTimeout(50);await t.press('Replace');await t.closed();say(await t.tree('LonNetwork').count()===1&&await t.bare(),'a new Lon Spyder');
  await t.tree('LonSpyder').click({button:'right',position:{x:40,y:8}});await t.shot('devmenu');await p.keyboard.press('Escape');await p.click('#tab-help');await t.shot('helphome');
  for(const [k,w]of ['pid','cycler','modulatinginput','schedule'].entries()){await p.fill('#find',w);await p.waitForTimeout(80);if(!k)await t.shot('find');await p.keyboard.press('Enter');await p.waitForTimeout(80);await t.shot('help-'+w);}
 },
 async library(){
  const t=await open('library'),{p}=t;await p.selectOption('#palette-pick','lib');await p.waitForTimeout(80);
  const names=await p.locator('#palette-tree .name').allTextContents();say(['Device(s)','Application(s)','SBus_WM_Config(s)'].every(n=>names.includes(n)),'the library folders: '+names.join(', '));
  await t.add('lib:vav',false,[60,60]);await p.waitForTimeout(150);say(await t.blk('VAV Reheat').count()===1,'the application lands closed on the wire sheet');await t.shot('lib-dropped');
  await t.blk('VAV Reheat').locator('.bh').dblclick();await p.waitForTimeout(150);say(await t.blk('CoolingLoop').count()===1,'double-click opens it');await t.shot('vav');
  await p.keyboard.press('Control+Home').catch(()=>{});await t.tool('simulate').click();await p.waitForTimeout(500);await t.shot('vav-sim');say((await p.locator('.v').allTextContents()).every(v=>!/undefined|NaN|\[object/.test(v)),'no broken values');
  const clipped=await p.evaluate(()=>[...document.querySelectorAll('#blocks .br .v')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent));say(!clipped.length,'no value is cut: '+clipped.join(', '));
  await t.tool('stop').click();await t.nav('ControlProgram');await t.choose(t.tree('VAV Reheat'),'Save To Library…');await t.answer('My VAV');say(await p.locator('#palette-tree .name',{hasText:/^My VAV$/}).count()===1,'saved to the library');
  await t.choose(t.tree('ControlProgram'),'Load From Library…');await p.waitForSelector('dialog[open]');await t.shot('load');await t.box().locator('[role=option]',{hasText:'Fan Proof Alarm'}).click();await t.press('OK');await t.closed();say(await t.blk('Fan Proof Alarm').count()===1,'a macro from Load From Library');
  await t.blk('Fan Proof Alarm').locator('.bh').click({button:'right'});await t.shot('macromenu');await p.keyboard.press('Escape');
  const saved=await t.saved();say(saved&&JSON.stringify(saved).includes('My VAV'),'the library is kept in the browser');await p.reload();await p.waitForSelector('#nav-tree .row');await p.waitForTimeout(150);say(await t.blk('VAV Reheat').count()===1&&await t.blk('Fan Proof Alarm').count()===1,'the program is back after a reload');
 },
 async edit(){
  const t=await open('edit'),{p}=t;await t.file(cooling());
  await t.blk('CoolingLoop').locator('.bh').click();await p.keyboard.press('Control+c');await p.keyboard.press('Control+v');await p.waitForTimeout(80);say(await t.blk('CoolingLoop1').count()===1,'copy and paste: '+(await p.locator('#blocks .bh b').allTextContents()).join(', '));
  await p.keyboard.press('Control+z');await p.waitForTimeout(60);say(await t.blk('CoolingLoop1').count()===0,'undo');await p.keyboard.press('Control+y');await p.waitForTimeout(60);say(await t.blk('CoolingLoop1').count()===1,'redo');
  await t.blk('CoolingLoop1').locator('.bh').click();await p.keyboard.press('Delete');await p.waitForTimeout(60);say(await t.blk('CoolingLoop1').count()===0,'delete');
  await t.blk('Valve').locator('.bh').click({button:'right'});await t.shot('pointmenu');await p.keyboard.press('Escape');say(await t.sheet()==='ControlProgram'||/ControlProgram/.test(await t.sheet()),'a right-click stays on the sheet');
  const w=await t.wires();await p.locator('#wires .wire .hit').first().dispatchEvent('pointerdown',{button:0,bubbles:true});await p.keyboard.press('Delete');await p.waitForTimeout(60);say(await t.wires()===w-1,'a wire can be deleted');await p.keyboard.press('Control+z');
  await t.choose(t.tree('ControlProgram'),'Reorder…');await p.waitForSelector('dialog[open]');await t.shot('reorder');await p.keyboard.press('Escape');await t.closed();
  // Every type can be placed, opened in its window and closed again
  await p.selectOption('#palette-pick','lib');await p.selectOption('#palette-pick',await p.locator('#palette-pick option').first().getAttribute('value'));const types=Object.entries(lib.SPY.blocks).filter(([,b])=>!b.hidden).map(([k])=>k);let opened=0;
  await t.find('Cycler');const listed=await p.locator('#palette-tree .row[data-type]').evaluateAll(l=>l.map(r=>r.dataset.type));
  for(const type of listed){const r=p.locator('#palette-tree .row[data-type="'+type+'"]');await r.scrollIntoViewIfNeeded();await r.dblclick();await p.waitForTimeout(20);if(await p.locator('#ask-name').count()){const n=await p.locator('#ask-name').inputValue();await t.press('OK');await t.closed();const b=t.blk(n);if(!await b.count()){say(false,type+' is not on the sheet');continue;}if(lib.SPY.blocks[type]?.folder||lib.SPY.blocks[type]?.pass){opened++;continue;}await b.locator('.bh').dblclick();await p.waitForTimeout(20);if(!await p.locator('dialog[open]').count()){say(false,type+' has no window');continue;}say(!/undefined|\[object|NaN/.test(await t.box().innerText()),type+' window text');await p.keyboard.press('Escape');await t.closed();opened++;}else{await p.keyboard.press('Escape');if(await p.locator('dialog[open]').count())await t.closed();}}
  say(opened>=50,'blocks opened: '+opened+' of '+listed.length+' in the palette, '+types.length+' types');
  await t.tool('simulate').click();await p.waitForTimeout(500);say(/Simulation Mode/.test(await t.state()),'every block at once simulates');say(!/undefined|\[object|NaN/.test(await p.locator('#blocks').innerText()),'values of every block');await t.shot('all');
 },
 async field(){
  const t=await open('field'),{p}=t;await t.file(cooling());const down=async()=>{await t.choose(t.tree('BACnetSpyder'),'Spyder Download…');await t.press('OK');await p.waitForFunction(()=>/Successful/.test(document.querySelector('dialog[open]')?.innerText||''));await t.press('Close');await t.closed();};
  await down();await t.tree('BACnetSpyder').dblclick();say(/Download Successful/.test(await p.locator('#prop').innerText()),'download status');
  await t.choose(t.tree('BACnetSpyder'),'Normal Mode');say(/Normal Mode/.test(await t.state()),'Normal Mode');await p.waitForTimeout(100);await t.shot('normal');
  await t.twist('BACnetSpyder').catch(()=>{});await t.shot('normal2');
  await t.choose(t.tree('BACnetSpyder'),'Actions','Calibrate Sensors…');await p.waitForSelector('dialog[open]');await t.shot('calibrate');await p.keyboard.press('Escape');await t.closed();
  await t.choose(t.tree('BACnetSpyder'),'Actions','Diagnose Outputs…');await p.waitForSelector('dialog[open]');await t.shot('diagnose');await p.keyboard.press('Escape');await t.closed();
  await t.choose(t.tree('BACnetSpyder'),'Actions','Set Time…');await p.waitForSelector('dialog[open]');await t.shot('settime');await p.keyboard.press('Escape');await t.closed();
  await t.choose(t.tree('BACnetSpyder'),'Engineering Mode');await t.choose(t.tree('BACnetSpyder'),'Views','Error View');await p.waitForTimeout(80);await t.shot('errorview');
  await t.nav('ControlProgram');await t.blk('CoolingLoop').locator('.bh').click();await p.keyboard.press('Delete');say(await t.blk('CoolingLoop').count()===0,'deleted on the wire sheet');await t.choose(t.tree('BACnetSpyder'),'LearnLogic');await t.press('Replace');await p.waitForTimeout(150);say(await t.blk('CoolingLoop').count()===1,'LearnLogic brings the program back');
 },
 async phone(){
  const t=await open('phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}),{p}=t;await t.file(cooling());await p.waitForTimeout(150);await t.shot('phone');
  const wide=await p.evaluate(()=>document.documentElement.scrollWidth);say(wide<=390,'no sideways scrolling: '+wide);
  for(const [k,b]of (await p.locator('#phone button').all()).entries()){await b.tap();await p.waitForTimeout(150);await t.shot('phone-'+k);}
  say(await p.locator('#phone button').count()===4,'four places on a phone');
 },
 access:()=>access(async(t,run)=>{const {p}=t;await run('start');await t.file(cooling());await run('program');await t.blk('CoolingLoop').locator('.bh').dblclick();await p.waitForSelector('dialog[open]');await run('configure');await p.keyboard.press('Escape');await t.closed();await t.blk('RoomTemp').locator('.bh').dblclick();await p.waitForSelector('dialog[open]');await run('configure point');await p.keyboard.press('Escape');await t.closed();
  await t.tool('simulate').click();await p.waitForTimeout(200);await run('simulation');await t.tool('force').click();await p.waitForSelector('dialog[open]');await run('force');await p.keyboard.press('Escape');await t.closed();await t.tool('stop').click();await t.nav('BACnetSpyder');for(const v of ['Terminal Assignment View','Error View','Details']){await run(v);await t.choose(t.tree('BACnetSpyder'),'Views',v);}
  for(const v of ['Resource Usage','Object Configuration View']){await t.choose(t.tree('ControlProgram'),'Views',v);await p.waitForTimeout(60);await run(v);}await t.nav('ControlProgram');await p.fill('#find','stager');await p.keyboard.press('Enter');await p.waitForTimeout(80);await run('help page');await p.click('#tab-help');await t.add('Schedule','Sched');await t.blk('Sched').locator('.bh').dblclick();await p.waitForSelector('dialog[open]');await run('schedule');})
})});

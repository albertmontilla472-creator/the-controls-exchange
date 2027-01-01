#!/usr/bin/env node
// Drives the KitControl simulator in headless Chromium the way a person would.
//   node the-controls-exchange/tools/codex/simulators/test-kit-ui.js [path-to-html] [screenshot-dir] [flow,flow]
const KEY='controls-exchange-kitcontrol-sim-v1',PALETTE={kit:'kitControl',control:'control',schedule:'schedule',baja:'baja',examples:'Examples'};
require('./wb-test.js')({file:'niagara-kitcontrol-simulator.html',key:KEY,home:'Logic',name:'KitControl',flows:({open,say,access})=>{
 const jar=(t,id)=>t.p.locator('#palette-pick').selectOption(id),wait=(t,ms=120)=>t.p.waitForTimeout(ms),show=(got,want,name)=>say(want instanceof RegExp?want.test(got):got===want,name+': '+got);
 // Drops an example on the sheet and goes inside.
 const example=async(t,name)=>{await jar(t,'examples');await t.p.locator('#palette-tree .row').filter({hasText:name}).first().dblclick();await wait(t,200);await t.blk(name).locator('.bh').dblclick({position:{x:40,y:8}});await wait(t,200);};
 const put=async(t,l,v)=>{const f=t.p.locator('#prop').getByLabel(l,{exact:true});if(await f.evaluate(e=>e.tagName)==='SELECT')await f.selectOption(v);else await f.fill(v);};
 return {
 // A thermostat, built by hand
 async build(){
  const t=await open('build'),{p}=t;say(await t.bare(),'a new program is empty');show(await p.locator('#panel').innerText(),/no points yet/,'the I/O tab helps to start');
  await jar(t,'control');await t.add('NumericPoint','SpaceTemp',[40,40]);await t.add('BooleanWritable','CoolingCall',[570,240]);await jar(t,'kit');await t.add('Tstat','CoolStat',[320,40]);say(await t.blk('CoolStat').count()===1,'a block dropped from the palette');
  await t.link('SpaceTemp','Out','CoolStat','Cv');await t.link('CoolStat','Out','CoolingCall','In16');say(await t.wires()===2,'two links');
  // A selected block lights up all its links, and Ctrl+click adds a block anywhere on it
  {const lit=()=>p.locator('#wires .wire.sel').count(),chosen=()=>p.locator('#blocks .blk.sel').count();await t.blk('CoolStat').locator('.bh').click();say(await lit()===2,'a selected block lights up its links: '+await lit());const next=async()=>t.blk(await p.locator('#blocks .blk:not(.sel) .bh b').first().textContent()).locator('[data-slot]').first();await p.keyboard.down('Control');await (await next()).click();const two=await chosen(),last=await next();await last.click();const three=await chosen();await last.click();await p.keyboard.up('Control');say(two===2&&three===3&&await chosen()===2,'Ctrl+click on a slot adds a block and takes it out again: '+[two,three,await chosen()]);await p.keyboard.press('Escape');say(await lit()===0,'Escape clears it');}
  show(await t.val('CoolStat','Out'),'- {null}','a Tstat without a setpoint');
  await t.blk('CoolStat').locator('.bh').dblclick({position:{x:40,y:8}});await wait(t);say(await t.sheet()==='CoolStat','double-click opens the Property Sheet');await t.shot('props');
  say(await p.locator('#prop').getByLabel('Sp',{exact:true}).isDisabled(),'an empty input is null');await p.locator('#prop').getByLabel('Sp null').uncheck();await put(t,'Sp','75');await p.locator('#prop').getByLabel('Diff null').isChecked().then(v=>v&&p.locator('#prop').getByLabel('Diff null').uncheck());await put(t,'Diff','2');
  await p.locator('#prop button',{hasText:'Save'}).click();await wait(t);say(await p.locator('#prop button',{hasText:'Save'}).isDisabled(),'Save is done');await t.tree('Logic').dblclick();await wait(t);
  show(await t.val('CoolStat','Out'),'false {ok}','72 °F is cool enough');show(await t.val('CoolingCall','Out'),'false {ok} @ 16','the link arrives at In16');
  await t.io('SpaceTemp').locator('input[type=number]').fill('77');await wait(t,250);show(await t.val('CoolingCall','Out'),'true {ok} @ 16','77 °F calls for cooling');show(await t.out('CoolingCall'),'true {ok} @ 16','the I/O tab shows it too');
  await t.io('SpaceTemp').locator('select').selectOption('fault');await wait(t);show(await t.val('CoolStat','Out'),'- {null}','a broken sensor gives null');say(await t.row('SpaceTemp','Out').locator('.st-fault').count()===1,'fault has its color');await t.shot('fault');
  await t.io('SpaceTemp').locator('select').selectOption('ok');await p.keyboard.press('Escape');await t.tool('undo').click();await wait(t);const s=await t.saved();say(s.programs||s.program||JSON.stringify(s).includes('SpaceTemp'),'saved in the browser');
  await p.reload();await p.waitForSelector('#nav-tree .row');await wait(t,200);show(await t.val('SpaceTemp','Out'),/^77/,'the sensor value comes back');
 },
 // Priority levels, actions, timed overrides
 async points(){
  const t=await open('points'),{p}=t;await jar(t,'control');await t.add('NumericWritable','Damper',[40,40]);await t.add('BooleanWritable','Fan',[340,40]);
  await t.pick('Damper','Actions','Set');await t.answer(null,'Cancel');await t.pick('Damper','Actions','Set');await p.waitForSelector('dialog[open]');await t.field('Value').fill('20');await t.press('OK');await t.closed();show(await t.val('Damper','Out'),'20.0 {ok} @ def','Set writes Fallback');
  await t.pick('Damper','Actions','Override');await p.waitForSelector('dialog[open]');await t.shot('override');await t.field('Override Value').fill('100');await t.field('Override Duration').selectOption('60');await t.press('OK');await t.closed();show(await t.val('Damper','Out'),'100.0 {overridden} @ 8','an override');say(await t.row('Damper','Out').locator('.st-overridden').count()===1,'overridden has its color');show(await t.io('Damper').innerText(),/In8 is in control until/,'the end of the override');
  await t.pick('Damper','Actions','Emergency Override');await p.waitForSelector('dialog[open]');await t.field('Value').fill('0');await t.press('OK');await t.closed();show(await t.val('Damper','Out'),/@ 1$/,'an emergency beats it');await t.pick('Damper','Actions','Emergency Auto');await wait(t);show(await t.val('Damper','Out'),/@ 8$/,'back to the override');
  await p.locator('#speeds button',{hasText:'60x'}).click();await wait(t,1500);show(await t.val('Damper','Out'),'20.0 {ok} @ def','a timed override ends by itself');
  await t.pick('Fan','Actions','Active');await t.press('OK');await t.closed();show(await t.val('Fan','Out'),'true {overridden} @ 8','Active');await t.io('Fan').locator('button',{hasText:'Actions'}).click();await t.item('#menu','Auto').click();await wait(t);show(await t.val('Fan','Out'),'- {null} @ def','Auto from the I/O tab');
  await t.blk('Damper').locator('.bh').dblclick({position:{x:40,y:8}});await wait(t);await p.locator('#prop button[title="Config Facets"]').click();await p.waitForSelector('dialog[open]');await t.shot('facets');await t.field('Units').selectOption('%');await t.field('Precision').fill('0');await t.press('OK');await t.closed();await p.locator('#prop button',{hasText:'Save'}).click();await wait(t);show(await p.locator('#prop .pr',{hasText:/^Out/}).first().innerText(),/20 % {ok} @ def/,'facets');
  await put(t,'Fallback','35');await t.tree('Logic').dblclick();await p.waitForSelector('dialog[open]');await t.shot('unsaved');await t.press('Save');await t.closed();show(await t.val('Damper','Out'),'35 % {ok} @ def','asks to save first');
  const o=await t.offered(t.blk('Damper').locator('.bh'));say(['Views','Actions','Edit Tags','Copy','Link Mark','Relation Mark','Rename','Reorder…','Composite…','Export','Pin Slots…'].every(n=>n in o),'the right-click menu: '+Object.keys(o).join(', '));say(!o['Edit Tags']&&!o['Relation Mark']&&o['Pin Slots…'],'what does nothing here is grey');
  await t.pick('Damper','Pin Slots…');await p.waitForSelector('dialog[open]');await t.shot('pins');await t.press('Cancel');await t.closed();
  await jar(t,'control');await t.add('DailyTrigger','Midnight',[40,300]);await t.pick('Midnight','Link Mark');await t.pick('Damper',/^Link From/);await p.waitForSelector('dialog[open]');await t.shot('link');await t.box().locator('.pick').first().locator('label',{hasText:'Fire Trigger'}).click();await t.box().locator('.pick').last().locator('label.act',{hasText:/^Auto/}).click();await t.press('OK');await t.closed();say(await t.wires()===1,'a trigger linked to an action');await t.shot('trigger');
  await t.pick('Damper','Actions','Override');await t.press('OK');await t.closed();show(await t.val('Damper','Out'),/@ 8$/,'overridden');await t.pick('Midnight','Actions','Fire');await wait(t);show(await t.val('Damper','Out'),'35 % {ok} @ def','the trigger puts it back');
 },
 // The Weekly Scheduler
 async schedule(){
  const t=await open('schedule'),{p}=t;await jar(t,'schedule');await t.add('BooleanSchedule','Occupancy',[40,40]);await t.blk('Occupancy').locator('.bh').dblclick({position:{x:40,y:8}});await wait(t);show(await p.locator('#sheet-tab').innerText(),'Weekly Scheduler','double-click opens the schedule');
  const col=p.locator('.wk-col').nth(1),at=async h=>{const r=await col.boundingBox();return [r.x+r.width/2,r.y+r.height*h/24];},drag=async(a,b)=>{const [x,y]=await at(a),[,z]=await at(b);await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,(y+z)/2,{steps:3});await p.mouse.move(x,z,{steps:3});await p.mouse.up();};
  await drag(8.05,17);await wait(t);say(await p.locator('.wk-ev').count()===1,'an event drawn on Monday');show(await p.getByLabel('Event Start').inputValue(),'08:00','its start');show(await p.getByLabel('Event Finish').inputValue(),'17:00','its finish');await p.getByLabel('Event Start').fill('07:30');await wait(t);
  await p.locator('.wk-ev').click({button:'right'});await t.shot('schedule-menu');await t.item('#menu','Apply M-F').click();await wait(t);say(await p.locator('.wk-ev').count()===5,'Apply M-F');await t.shot('schedule');await p.locator('#prop button',{hasText:'Save'}).click();await wait(t);
  await p.locator('#prop [role=tab]',{hasText:'Properties'}).click();await wait(t);await t.shot('schedule-props');await p.locator('#prop').getByLabel('null',{exact:true}).uncheck();await p.locator('#prop').getByLabel('Default Output').selectOption('0');
  await p.locator('#prop [role=tab]',{hasText:'Special Events'}).click();await p.locator('#prop button',{hasText:/^Add$/}).click();await p.waitForSelector('dialog[open]');await t.shot('special-add');await t.field('Name').fill('Holiday');await t.field('Date').fill('2027-01-12');await t.press('OK');await t.closed();show(await p.locator('.wk-list').innerText(),/Holiday: Tue 12 Jan 2027/,'a special event');
  const h=p.locator('.wk-col').first(),r=await h.boundingBox();await h.click({button:'right',position:{x:r.width/2,y:80}});await t.item('#menu','All Day Event').click();await wait(t);await p.getByLabel('Event Output').selectOption('0');await t.shot('special');await p.locator('#prop button',{hasText:'Save'}).click();await wait(t);
  await p.locator('#prop [role=tab]',{hasText:'Summary'}).click();await p.locator('#prop').getByLabel('Day',{exact:true}).fill('2027-01-12');await wait(t);await t.shot('summary');show((await p.locator('#prop table').innerText()).replace(/\s+/g,' '),/12:00 AM false Special Event: Holiday/,'the summary of a holiday');
  await t.tree('Logic').dblclick();await wait(t);show(await t.val('Occupancy','Out'),'true {ok}','Monday 8:00 is occupied');
  await p.locator('#clock').click();await p.waitForSelector('dialog[open]');await t.shot('clock');await t.field('Date').fill('2027-01-12');await t.field('Time').fill('10:00:00');await t.press('OK');await t.closed();await wait(t);show(await t.val('Occupancy','Out'),'false {ok}','the holiday is not');
 },
 // Extensions, folders, composites
 async inside(){
  const t=await open('inside'),{p}=t;await example(t,'Lead Lag Pumps');say(await t.wires()===3,'the example has its links: '+await t.wires());await t.io('PumpCall').locator('select').selectOption('1');await wait(t);show(await t.val('Pump1','Out'),/^On/,'pump 1 starts');await t.shot('leadlag');
  await t.pick('Pump1','Views','Wire Sheet');await wait(t);say(await t.blk('Runtime').count()===1,'the extension is inside the point');await jar(t,'control');await t.add('OutOfRangeAlarmExt',false,[300,200]);await wait(t);say(await t.blk('OutOfRangeAlarmExt').count()===0,'a numeric extension does not fit a Boolean point: '+await t.toast());
  await jar(t,'kit');await t.add('ElapsedActiveTimeAlarmExt','Service',[300,40]);say(await t.blk('Service').count()===1,'a run time alarm fits');await t.shot('ext');
  await t.tree('Logic').dblclick();await wait(t);await t.pick('Lead Lag Pumps','Composite…');await p.waitForSelector('dialog[open]');await t.shot('composite');await t.press('Cancel');await t.closed();
  await t.pick('Lead Lag Pumps','Duplicate');await wait(t);say(await p.locator('#blocks .blk').count()===2,'a copy of the folder');await t.tool('undo').click();await wait(t);say(await p.locator('#blocks .blk').count()===1,'undo');
  const from=t.sheet();await t.tree('Lead Lag Pumps').click({button:'right'});await p.keyboard.press('Escape');say(await t.sheet()===await from,'a right-click does not move the main view');
  // Two blocks that chase each other
  await jar(t,'kit');await t.add('Not','A',[40,200]);await t.add('Not','B',[340,200]);await t.link('A','Out','B','In');await t.link('B','Out','A','In');await wait(t);await t.shot('loop');
 },
 // Every example runs
 async examples(){
  const t=await open('examples'),{p}=t;await jar(t,'examples');const names=await p.locator('#palette-tree .row .name').allTextContents();say(names.length===14,'examples: '+names.length);
  for(const n of names){await jar(t,'examples');await p.locator('#palette-tree .row').filter({hasText:n}).first().dblclick();await wait(t,60);}
  for(const n of names){await t.tree(n).dblclick();await wait(t,120);await t.shot('ex-'+n.toLowerCase().replace(/ /g,'-'));const cross=await p.evaluate(()=>{const r=[...document.querySelectorAll('#blocks .blk')].map(e=>[e.offsetLeft,e.offsetTop,e.offsetWidth,e.offsetHeight]);return r.some((a,i)=>r.some((b,k)=>k>i&&a[0]<b[0]+b[2]&&b[0]<a[0]+a[2]&&a[1]<b[1]+b[3]&&b[1]<a[1]+a[3]));});say(!cross,n+': no blocks on top of each other');}
  await t.tree('Cooling Loop').dblclick();await t.io('SpaceTemp').locator('input[type=number]').fill('90');await wait(t,700);show(await t.val('ChwValve','Out'),/^100\.0 % {ok}/,'the loop opens the valve');
 },
 // Help, search, icons of every block
 async help(){
  const t=await open('help'),{p}=t;await p.locator('#tabs [role=tab]',{hasText:'Help'}).click();await t.shot('help');await p.locator('#panel summary',{hasText:'HVAC'}).click();await p.locator('#panel .help-link',{hasText:'LoopPoint'}).click();await wait(t);show(await p.locator('#panel').innerText(),/Worked example/,'a Help page');await t.shot('help-loop');
  for(const [q,hit]of [['pid','LoopPoint'],['thermostat','Tstat'],['ms/tp',''],['override','StatusDemux'],['occupancy','BooleanSchedule'],['lead lag','Lead Lag Pumps']]){await p.locator('#find').fill(q);await wait(t,60);const l=await p.locator('#found').innerText();if(hit)say(l.includes(hit),'search '+q+': '+l.replace(/\s+/g,' ').slice(0,90));}
  await p.locator('#find').fill('');for(const j of ['kit','control','schedule','baja']){await jar(t,j);for(const c of (await p.locator('#palette-tree .row[aria-expanded=false] .twist').all()).reverse())await c.click();await t.shot('pal-'+j);if(j==='kit'){await p.locator('#palette-tree').evaluate(e=>{(e.scrollHeight>e.clientHeight?e:e.parentElement).scrollTop=1200;});await t.shot('pal-kit2');}}
 },
 async access(){
  await access(async(t,run)=>{const {p}=t;await run('empty');await example(t,'Cooling Loop');await run('wire sheet');await t.blk('CoolingLoop').locator('.bh').dblclick({position:{x:40,y:8}});await wait(t);await run('property sheet');await p.locator('#prop button[title="Config Facets"]').first().click();await p.waitForSelector('dialog[open]');await run('facets');await t.press('Cancel');await t.closed();
   await p.locator('#tabs [role=tab]',{hasText:'Help'}).click();await wait(t);await run('help');await t.tree('Logic').dblclick();await wait(t);await example(t,'Occupied Setpoint');await t.blk('Occupancy').locator('.bh').dblclick({position:{x:40,y:8}});await wait(t);await p.locator('.wk-ev').first().click();await run('schedule');await t.shot('dark-schedule');await p.locator('#prop [role=tab]',{hasText:'Special Events'}).click();await wait(t);await run('special events');await p.locator('#prop [role=tab]',{hasText:'Properties'}).click();await wait(t);await run('schedule properties');});
 },
 async phone(){
  const t=await open('phone',{viewport:{width:390,height:844},hasTouch:true,isMobile:true}),{p}=t;await t.shot('phone-start');await p.locator('#phone button',{hasText:/Palette|Blocks/}).tap();await wait(t);await jar(t,'examples');await t.shot('phone-palette');await p.locator('#palette-tree .row').filter({hasText:'Cooling Loop'}).first().dblclick();await wait(t,250);
  await p.locator('#phone button').first().tap();await wait(t);await t.shot('phone-nav');await t.tree('Cooling Loop').click();await wait(t,300);await t.shot('phone-sheet');say(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no sideways scroll');
  await p.locator('#phone button').last().tap();await wait(t,200);await t.shot('phone-io');
 }
};}});

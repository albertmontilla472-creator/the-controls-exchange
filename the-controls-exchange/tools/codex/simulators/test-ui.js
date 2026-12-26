#!/usr/bin/env node
// Drives the IRM simulator in headless Chromium the way a person would: mouse, keyboard, phone, files and saved work.
//   node the-controls-exchange/tools/codex/simulators/test-ui.js [path-to-html] [screenshot-dir]
// Set CONTROLS_EXCHANGE_AXE to a local axe.min.js to add the accessibility checks. Needs Playwright, as smoke-test.js does.
const fs=require('fs'),path=require('path'),os=require('os'),{chromium}=require('playwright');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../../../../honeywell-irm-simulator.html')),shots=process.argv[3],KEY='controls-exchange-irm-sim-v1';
let failed=0,passed=0;const say=(ok,text)=>{if(ok)passed++;else{failed++;console.log('FAIL '+text);}};
(async()=>{
 const exe=process.env.CONTROLS_EXCHANGE_CHROMIUM_PATH,browser=await chromium.launch(exe?{executablePath:exe}:{});
 async function open(name,opts={}){
  const context=await browser.newContext({viewport:{width:1440,height:900},...opts}),p=await context.newPage();
  p.on('pageerror',e=>say(false,name+' page error: '+(e.stack||e.message)));p.on('console',m=>{if(m.type()==='error')say(false,name+' console: '+m.text());});
  await p.goto('file://'+file);await p.waitForSelector('#blocks .blk',{state:'attached'});
  const t={p,context,
   blk:n=>p.locator('#blocks .blk').filter({has:p.locator('.bh b',{hasText:new RegExp('^'+n+'$')})}),
   row:(n,l)=>t.blk(n).locator('.br').filter({has:p.locator('.l',{hasText:new RegExp('^'+l+'$')})}),
   val:async(n,l)=>(await t.row(n,l).locator('.v').textContent()),
   menu:async(top,item)=>{await p.locator('#menubar button',{hasText:new RegExp('^'+top+'$')}).click();await p.locator('#menu button',{hasText:item}).first().click();},
   pick:async(n,item)=>{await t.blk(n).locator('.bh').click({button:'right',position:{x:40,y:8}});await p.locator('#menu button',{hasText:item}).first().click();},
   nav:async n=>{await p.locator('#nav-tree .row').filter({has:p.locator('.name',{hasText:new RegExp('^'+n+'$')})}).first().click();},
   drag:async(a,b,off)=>{const x=await a.boundingBox(),y=b.boundingBox?await b.boundingBox():b,to=[y.x+(y.width||0)/2,y.y+(y.height||0)/2];await p.mouse.move(x.x+(off?.[0]??x.width/2),x.y+(off?.[1]??x.height/2));await p.mouse.down();await p.mouse.move((x.x+to[0])/2,(x.y+to[1])/2,{steps:3});await p.mouse.move(to[0],to[1],{steps:5});await p.mouse.up();},
   toast:()=>p.locator('#toast').textContent(),saved:async()=>{await p.waitForTimeout(380);return p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);},
   dialogText:async(text,button='OK')=>{await p.waitForSelector('dialog[open]');if(text!==undefined)await p.fill('#ask',text);await p.locator('dialog button',{hasText:new RegExp('^'+button+'$')}).click();await t.closed();},
   closed:async()=>{await p.waitForFunction(()=>!document.querySelector('dialog[open]'));await p.waitForTimeout(50);},
   add:async(type,name)=>{await p.fill('#find','');await p.evaluate(()=>0);const r=p.locator('#palette-tree .row[data-type='+type+']');if(!await r.count()){for(const c of await p.locator('#palette-tree .row[aria-expanded=false] .twist').all().then(l=>l.reverse()))await c.click();}await r.scrollIntoViewIfNeeded();await r.dblclick();await t.dialogText(name);},
   wires:()=>p.locator('#wires .wire').count(),shot:async n=>{if(shots)await p.screenshot({path:path.join(shots,n+'.png')});}};
  return t;
 }
 const flows={
  async exercise(){
   const t=await open('exercise'),{p}=t,done=()=>p.locator('.steps .done').count(),step=async n=>{await p.waitForTimeout(120);say(await done()===n,`exercise step ${n}, got ${await done()}`);};
   await p.locator('#palette-tree .row',{hasText:'ControlLoop'}).locator('.twist').click();const r=p.locator('#palette-tree .row[data-type=Pid]');await r.scrollIntoViewIfNeeded();const s=await p.locator('#scroll').boundingBox();
   await t.drag(r,{x:s.x+290,y:s.y+65});await t.dialogText();await step(1);
   await t.drag(t.row('RoomTemp','Out'),t.row('Pid','Controlled Value'));await step(2);await t.drag(t.row('Pid','Setpoint'),t.row('RoomSetpoint','Out'));await step(3);
   await t.drag(t.row('Pid','Out'),t.blk('DamperCmd').locator('.bh'));await p.waitForSelector('dialog[open]');await p.locator('dialog label',{hasText:'In15'}).click();await p.locator('dialog .main').click();await t.closed();await step(4);
   await t.blk('Pid').locator('.bh').dblclick();await p.fill('#f-bandPar','4');await p.fill('#f-tiPar','600');await p.click('#prop-save');await step(5);await p.click('#teach');await step(6);
   await p.click('#speeds [data-speed="60"]');await p.waitForFunction(()=>document.querySelectorAll('.steps .done').length>=7,null,{timeout:50000}).catch(()=>{});await step(7);
   await p.click('#tab-zone');await p.locator('#z-load').evaluate(e=>{e.value=10000;e.dispatchEvent(new Event('input'));});await p.click('#tab-exercise');
   await p.waitForFunction(()=>document.querySelectorAll('.steps .done').length>=8,null,{timeout:50000}).catch(()=>{});await step(8);await t.shot('exercise');
  },
  async editing(){
   const t=await open('editing'),{p}=t;await t.menu('File','Room cooling');await t.blk('CoolingPid').waitFor();say(await t.wires()===3,'three links on the sheet');
   await t.blk('CoolingPid').locator('.bh').click();await p.keyboard.press('Control+d');say(await t.blk('CoolingPid1').count()===1,'duplicate gets a new name');say(await t.wires()===3,'a duplicate has no outside links');
   await p.keyboard.press('Delete');say(await t.blk('CoolingPid1').count()===0,'delete');await p.keyboard.press('Control+z');say(await t.blk('CoolingPid1').count()===1,'undo');await p.keyboard.press('Control+y');say(await t.blk('CoolingPid1').count()===0,'redo');
   await p.keyboard.press('Control+a');await p.keyboard.press('Control+c');await t.nav('Event program');await p.keyboard.press('Control+v');say(await p.locator('#blocks .blk').count()===4&&await t.wires()===3,'paste keeps the links inside the group');
   await p.keyboard.press('Control+z');say(await p.locator('#blocks .blk').count()===0,'undo the paste');say(await p.locator('#empty').isVisible(),'an empty sheet says what to do');
   await t.nav('Periodic program');await t.drag(t.row('RoomTemp','Out'),t.row('CoolingPid','Setpoint'));say(/already has a link/.test(await t.toast()),'a second link to an input is refused');
   await t.drag(t.row('RoomTemp','Out'),t.row('RoomSetpoint','Out'));say(/Drop the link on an input/.test(await t.toast()),'output to output is refused');
   const at=await t.blk('CoolingPid').boundingBox();await t.drag(t.blk('CoolingPid').locator('.bh'),{x:at.x+90+45,y:at.y+15+200});const now=await t.blk('CoolingPid').boundingBox();say(Math.abs(now.x-at.x-45)<1&&Math.abs((now.y-at.y)%15)<0.6&&now.y>at.y+150,'a block moves on the grid');say(await p.locator('#state.good').count()===1,'moving a block does not need a teach');await p.keyboard.press('Control+z');
   await p.locator('#wires .wire .hit').first().dispatchEvent('pointerdown',{button:0,bubbles:true});await p.keyboard.press('Delete');say(await t.wires()===2,'a selected link can be deleted');say(/Out Of Sync/.test(await p.textContent('#state')),'and the program is out of sync');say(await p.locator('.bd-sync').count()>1,'changed blocks show the yellow triangle');await p.keyboard.press('Control+z');say(await p.locator('#state.good').count()===1,'undo brings it back in sync');
   await t.pick('CoolingPid','Rename');await t.dialogText('<img src=x onerror=alert(1)>');say(await p.locator('#blocks img').count()===0&&/<img/.test(await p.textContent('#blocks')),'a name is only text');await p.keyboard.press('Control+z');
   await t.pick('CoolingPid','Reorder');await p.fill('#ask-order','1');await p.keyboard.press('Enter');await t.closed();say(await t.val('CoolingPid','Execution')==='1','reorder');say(await t.val('DamperCmd','Execution')==='4','the others move over');
   await t.pick('CoolingPid','Pin Slots');await p.locator('dialog label',{hasText:/^Integral Time$/}).click();await p.locator('dialog .main').click();await t.closed();say(await t.row('CoolingPid','Integral Time').count()===1,'pin a slot');
   await t.pick('CoolingPid','Annotation');await t.dialogText('Watch this one');say(/Watch this one/.test(await t.blk('CoolingPid').locator('.bf').textContent()),'annotation in the yellow bar');
   // A folder with composite slots
   await t.add('IrmFolder','Logic');await t.blk('Logic').locator('.bh').dblclick();await t.add('Add','Sum');await t.pick('Sum','Help');say(/Add/.test(await p.locator('#panel h2').first().textContent()),'Help opens for the block');
   await t.nav('Periodic program');await t.pick('Logic','Composite');await p.locator('dialog label',{hasText:/^Out$/}).click();await p.locator('dialog label',{hasText:/^In A$/}).click();await p.locator('dialog .main').click();await t.closed();say(await t.row('Logic','Sum').count()===1&&await t.row('Logic','Sum In A').count()===1,'composite slots show on the folder');
   await t.drag(t.row('RoomTemp','Out'),t.row('Logic','Sum In A'));say(await t.wires()===4,'link to a composite slot');await p.click('#teach');await p.waitForTimeout(900);say(/^7\d\.\d\d {ok}$/.test(await t.val('Logic','Sum')),'the folder runs its blocks: '+await t.val('Logic','Sum'));
   await t.blk('Logic').locator('.bh').dblclick();await p.locator('#wires .knob').first().dispatchEvent('pointerdown',{button:0,bubbles:true});await p.waitForTimeout(100);say(await t.blk('RoomTemp').count()===1,'a knob jumps to the other end');
   await t.nav('On board IO');await p.fill('#find','');const r=p.locator('#palette-tree .row[data-type=Add]');await r.dblclick();say(/Only physical points/.test(await t.toast()),'logic is refused on On board IO');
   await p.selectOption('#teach-mode','immediate');await t.nav('Periodic program');await t.blk('CoolingPid').locator('.bh').click();await p.keyboard.press('Delete');say(await p.locator('#state.good').count()===1,'Immediate teaches every change');
  },
  async settings(){
   const t=await open('settings'),{p}=t;await p.waitForTimeout(500);say(await p.evaluate(()=>localStorage.length)===0,'opening the page stores nothing');await t.menu('File','Room cooling');await t.pick('CoolingPid','Property Sheet');await p.fill('#f-bandPar','abc');await p.click('#prop-save');say(/needs a number/.test(await t.toast())&&await p.getAttribute('#f-bandPar','aria-invalid')==='true','text in a number field is refused');
   await p.fill('#f-bandPar','2,5');await t.nav('Periodic program');await p.waitForSelector('dialog[open]');await p.locator('dialog button',{hasText:/^Save$/}).click();await t.closed();await t.blk('CoolingPid').waitFor();let s=await t.saved();say(s.program.blocks.find(b=>b.name==='CoolingPid').params.bandPar===2.5,'unsaved settings are offered and saved');
   await p.click('#teach');await p.waitForTimeout(600);
   // Overrides and out of service
   await t.pick('DamperCmd','Override At Priority 8');await p.fill('#ask-value','35');await p.locator('dialog .main').click();await t.closed();await p.waitForTimeout(150);say(await t.val('DamperCmd','Present Value')==='35.00 {overridden}','override wins: '+await t.val('DamperCmd','Present Value'));say(await t.val('DamperCmd','Status Flags')==='4 {ok}','status flags 4');
   await t.pick('DamperCmd','Release Override');await p.waitForTimeout(700);say(/^\d+\.\d\d {ok}$/.test(await t.val('DamperCmd','Present Value'))&&!/^35/.test(await t.val('DamperCmd','Present Value')),'release');
   await t.pick('RoomTemp','Out Of Service');await t.pick('RoomTemp','Set Present Value');await p.fill('#ask-value','60');await p.keyboard.press('Enter');await p.waitForTimeout(700);say(await t.val('RoomTemp','Out')==='60.00 {oos}','out of service takes a test value: '+await t.val('RoomTemp','Out'));say(/^-?\d/.test(await t.val('CoolingPid','Out'))&&parseFloat(await t.val('CoolingPid','Out'))<=0,'and the Pid closes the damper');
   await t.pick('RoomSetpoint','Set Present Value');await p.fill('#ask-value','70');await p.keyboard.press('Enter');await p.waitForTimeout(600);await t.pick('CoolingPid','Rename');await t.dialogText('RoomPid');await p.click('#teach');await p.waitForSelector('dialog[open]');await p.locator('dialog button',{hasText:'Keep'}).click();await p.waitForTimeout(700);say(await t.val('RoomSetpoint','Out')==='70.00 {ok}','a normal teach can keep the operator value');
   await t.menu('Tools','Teach Full Application');await p.waitForTimeout(700);say(await t.val('RoomSetpoint','Out')==='72.00 {ok}','a full teach goes back to the default');
   // Saved work, files
   s=await t.saved();await p.reload();await t.blk('RoomPid').waitFor();await p.waitForTimeout(700);say(await p.locator('#state.good').count()===1,'work is back after a reload');
   await t.menu('File','VAV with airflow');await p.waitForSelector('dialog[open]');await p.keyboard.press('Escape');await t.closed();say(await t.blk('RoomPid').count()===1,'your own program is never replaced without asking');
   const [down]=await Promise.all([p.waitForEvent('download'),p.keyboard.press('Control+s')]),copy=path.join(os.tmpdir(),'irm-sim-'+process.pid+'.json');await down.saveAs(copy);await t.menu('File','Unitary controller');await p.locator('dialog button',{hasText:/^Replace$/}).click();await t.closed();await t.nav('On board IO');say(await p.locator('#blocks .blk').count()===25,'the unitary controller has 25 terminals');
   await p.setInputFiles('#file',copy);await t.blk('RoomPid').waitFor();say(true,'a saved copy opens');fs.writeFileSync(copy,'{"tool":"x"}');await p.setInputFiles('#file',copy);await p.waitForTimeout(150);say(/isn’t a program/.test(await t.toast()),'another file is refused');fs.unlinkSync(copy);
   await p.locator('#nav-tree .row',{hasText:'Control Manager'}).click();say(/In Sync|Out Of Sync/.test(await p.textContent('#prop')),'Control Manager');await t.shot('manager');
   await t.menu('File','Erase Saved Work');await p.locator('dialog button',{hasText:/^Erase$/}).click();await t.closed();await p.waitForTimeout(400);say(await p.evaluate(()=>localStorage.length)===0,'erase removes the saved work');await p.reload();await p.waitForTimeout(400);say(/Cool a room/.test(await p.textContent('#panel'))&&await p.evaluate(()=>localStorage.length)===0,'and a reload starts fresh');
  },
  async byHand(){
   const t=await open('byHand'),{p}=t;await t.menu('File','Unitary controller');await t.nav('On board IO');await t.blk('UIO_1').locator('.bh').dblclick();await p.selectOption('#f-typePar','2');await p.selectOption('#f-charPar','33');await p.click('#prop-save');await p.click('#teach');await p.click('#tab-io');
   say(/UIO-1/.test(await p.textContent('#panel')),'the terminal is listed');await p.locator('.io',{hasText:'UIO-1'}).locator('input[type=checkbox]').check();await p.locator('.io',{hasText:'UIO-1'}).locator('input[type=number]').fill('81.5');await p.waitForTimeout(700);say(/81\.5 °F/.test(await p.locator('.io',{hasText:'UIO-1'}).locator('output').textContent()),'a hand value reaches the terminal');await t.nav('On board IO');say(await t.val('UIO_1','Out')==='81.50 {ok}','and the wire sheet: '+await t.val('UIO_1','Out'));
   await t.blk('UIO_2').locator('.bh').dblclick();await p.selectOption('#f-pin',{label:'UIO-1'});await p.click('#prop-save');await p.click('#teach');await p.waitForSelector('dialog[open]');say(/used more than once/.test(await p.textContent('dialog')),'two terminals on one pin stop the teach');await p.keyboard.press('Escape');await t.shot('io');
   for(const page of ['Pid','FlowControl','SetTemperatureMode','BlindA'].map(x=>x.toLowerCase())){await p.fill('#find',page);await p.keyboard.press('Enter');say(await p.locator('#panel h2').count()>0&&await p.locator('#panel a[href*="honeywell.com"]').count()===1,'help page '+page);say((await p.locator('#panel h2').first().textContent()).replace(/[^a-z]/gi,'').toLowerCase()===page,'search for '+page+' opens its own page, got '+await p.locator('#panel h2').first().textContent());}
   await p.click('#tab-zone');say(/No room on this controller/.test(await p.textContent('#panel')),'the unitary model points to I/O');
  },
  async keyboard(){
   const t=await open('keyboard'),{p}=t,row=n=>p.locator('#palette-tree .row[data-key="'+n+'"]');await row('cat-Logic').focus();await p.keyboard.press('ArrowRight');say(await row('p-And').count()===1,'arrow opens a palette folder');await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.waitForSelector('dialog[open]');await p.keyboard.press('Enter');await p.waitForTimeout(80);say(await t.blk('And').count()===1,'Enter adds the block');
   say(await p.evaluate(()=>document.activeElement.querySelector('.bh b')?.textContent)==='And','the new block has focus');const a=await t.blk('And').boundingBox();await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowDown');const b=await t.blk('And').boundingBox();say(b.x-a.x===15&&b.y-a.y===15,'arrows move the block');
   await p.keyboard.press('Shift+F10');say(await p.locator('#menu').isVisible(),'the block menu opens');await p.keyboard.press('l');await p.keyboard.press('Enter');say(/is marked/.test(await t.toast()),'Link Mark');
   await t.blk('DamperCmd').focus();await p.keyboard.press('Shift+F10');await p.locator('#menu button',{hasText:'Link From'}).focus();await p.keyboard.press('Enter');await p.waitForSelector('dialog[open]');await p.locator('dialog .main').focus();await p.keyboard.press('Enter');await p.waitForTimeout(80);say(await t.wires()===1&&/true counts as 1/.test(await t.toast()),'Link From makes the link');
   await p.keyboard.press('F2');await p.waitForTimeout(60);if(await p.locator('dialog[open]').count())await p.keyboard.press('Escape');await p.locator('#menubar button').first().focus();await p.keyboard.press('Enter');await p.keyboard.press('ArrowRight');say(await p.locator('#menubar button[aria-expanded=true]').textContent()==='Edit','arrows move along the menu bar');await p.keyboard.press('Escape');say(await p.locator('#menu').isHidden(),'Escape closes a menu');
  },
  async phone(){
   const t=await open('phone',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}),{p}=t,go=n=>p.locator('[data-pane-go='+n+']').tap();await t.shot('phone-practice');
   for(const n of ['nav','palette','sheet','zone']){await go(n);await p.waitForTimeout(80);say(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no sideways scroll on '+n);await t.shot('phone-'+n);}
   await p.locator('#tab-exercise').tap();await p.locator('#panel button',{hasText:'Show the finished program'}).tap();await go('sheet');await p.waitForTimeout(700);say(await t.wires()===3,'an example opens');await t.shot('phone-example');
   await go('palette');await p.locator('#palette-tree .row',{hasText:'Logic'}).first().tap();await p.locator('#palette-tree .row[data-type=And] .add').tap();await p.waitForSelector('dialog[open]');await t.shot('phone-dialog');await p.locator('dialog .main').tap();await t.closed();await p.waitForTimeout(100);say(await p.getAttribute('#app','data-pane')==='sheet'&&await t.blk('And').count()===1,'the plus button adds a block');
   await t.blk('And').tap();await p.waitForTimeout(60);say(await t.blk('And').evaluate(e=>e.classList.contains('sel')),'a tap selects');
  },
  async access(){
   const axe=process.env.CONTROLS_EXCHANGE_AXE;if(!axe)return console.log('note accessibility checks skipped (CONTROLS_EXCHANGE_AXE is not set)');const source=fs.readFileSync(axe,'utf8');
   for(const dark of [false,true]){const t=await open('access',{bypassCSP:true}),{p}=t;if(dark)await p.click('#theme');
    const run=async n=>{await p.evaluate(source);const v=await p.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']}).then(r=>r.violations.map(x=>x.id+' ('+x.nodes.length+'): '+x.nodes[0].html.slice(0,140)+' '+(x.nodes[0].any[0]?.message||''))));say(!v.length,(dark?'dark ':'light ')+n+': '+v.join(' | '));};
    await run('exercise');await t.menu('File','VAV with airflow');await p.waitForTimeout(600);await run('zone');await p.click('#tab-io');await run('io');await p.fill('#find','stager');await p.keyboard.press('Enter');await run('help');await t.nav('Cooling');await t.blk('CoolingPid').locator('.bh').dblclick();await run('property sheet');await p.locator('#menubar button').first().click();await run('menu');await p.keyboard.press('Escape');}
  }};
 await Promise.all(Object.entries(flows).map(async([n,f])=>{try{await f();}catch(e){say(false,n+' stopped: '+e.message.split('\n').slice(0,3).join(' '));}}));
 await browser.close();console.log(`${passed} simulator checks passed${failed?', '+failed+' failed':''}`);process.exitCode=failed?1:0;
})();

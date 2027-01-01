// The Spyder tool: its Nav tree, menus, toolbar and modes (Engineering, Normal, Simulation, Online Debugging), and the practice controller that runs what you download.
Workbench(wb=>{
 const LIB=SPY,{h,icon,toast,sure,plural,ask}=Wb,{blockOf,slotOf,clone}=SimEngine,{of:modelOf}=SpyModels,st=wb.st,art=SpyIcons.icon,B=LIB.blocks;
 const FIRST={speed:'fast',kind:'cont',h:0,m:10,s:0,steps:60,startOn:false,start:null};
 const x={mode:'eng',running:false,ended:false,setup:{...FIRST},force:{},bench:{},library:[],watchOpen:false,sim:null,field:null,art:b=>art(B[b.type].icon),typeArt:t=>art(B[t].icon)};
 const plant=force=>({read:id=>{const c=x.sim?.cells.get(id)||x.field.ctl?.cells.get(id),b=c?.block||blockOf(st.p,id);return b?x.bench[id]??=SpyBench.first(b):null;},force:(id,slot)=>force()[id+'.'+slot]});
 const newField=()=>{x.field={program:null,ctl:null,force:{},status:'Validation Pending',print:'',changed:false,run:true,speed:1,stamp:0};x.field.ctl=new SimEngine.Controller(LIB,plant(()=>x.field.force));};newField();
 const lon=()=>SpyObjects.lon(st.p),net=()=>lon()?'LonNetwork':'BacnetNetwork';let acc=0,simAcc=0,left=0;
 Object.assign(x,{
  device:()=>st.p.device||(lon()?'LonSpyder':'BACnetSpyder'),busy:()=>x.mode==='sim'||x.mode==='debug',modeName:()=>({eng:'Engineering Mode',normal:'Normal Mode',sim:'Simulation Mode',debug:'OnlineDebugging Mode'}[x.mode]),
  locked:()=>x.busy()?'The program can’t be changed while it runs. Press Stop in the toolbar first.':x.mode==='normal'?'Right-click '+x.device()+' in the Nav tree and choose Engineering Mode first.':'',
  controller:()=>x.mode==='sim'?x.sim:x.field.program?x.field.ctl:null,clock:()=>x.field.ctl.clock,fullParams:b=>{const p={};for(const s of B[b.type].slots)if(s.k==='par')p[s.id]=Object.hasOwn(b.params,s.id)?b.params[s.id]:s.def;return p;},
  path:b=>'ControlProgram/'+wb.chain(b.id).filter(n=>n.b).map(n=>n.label).join('/'),objects:{of:(b,d)=>SpyObjects.of(st.p,b,d),list:SpyObjects.list},
  watchPart(w){const k=w.indexOf('.'),b=blockOf(st.p,w.slice(0,k)),s=b&&slotOf(B[b.type],w.slice(k+1));return s?[b,s.id]:null;},
  // A value the way a point shows it: with its unit, or the name of an enum value.
  pointValue(b,v){if(v===null||v===undefined||Number.isNaN(v))return 'nan';const p=x.fullParams(b),u=SpyModels.unit(p.cat,p.unit),e=x.dialogs.enumOf(p)?.find(([n])=>n===v);return e?e[1]:v.toFixed(u[2])+(u[1]?' '+u[1]:'');}
 });
 x.dialogs=SpyDialogs(wb,x);
 const views=SpyViews(wb,x);

 // ---- The downloaded program ----
 const shape=(p,values=true)=>JSON.stringify([p.model,values?p.setpoints||null:0,p.blocks.map(b=>[b.id,b.type,b.name,b.sheet,b.exec,values?Object.entries(b.params).sort():0]),p.links.map(l=>l.from.join('.')+'>'+l.to.join('.')).sort()]);
 x.sameShape=()=>!!x.field.program&&shape(x.field.program,false)===shape(st.p,false);
 const refreshStatus=()=>{x.field.status=x.field.print&&shape(st.p)===x.field.print?'Download Successful':'Validation Pending';};
 x.fieldStep=()=>{if(x.field.program)stepOn(x.field.ctl);};
 x.download=async kind=>{
  const box=h('p',{role:'status'},'Compilation Pending'),bar=h('progress',{max:1,value:0,'aria-label':'Download'});x.field.status='Compilation Pending';let go=true;
  const shown=Wb.dialog({title:'Spyder Download',body:[box,h('div',{class:'line'},bar)],buttons:[['Close',true]]}).then(()=>{go=false;});
  for(let k=1;k<=8;k++){await new Promise(r=>setTimeout(r,70));if(k===3){x.field.status='Download Pending';box.textContent='Download Pending, '+(kind==='quick'?'parameters only':'full download');}bar.value=k/8;}
  const f=x.field;f.program=clone(st.p);f.print=shape(st.p);f.changed=false;f.stamp++;if(kind!=='quick'){for(const k of Object.keys(f.force))if(!blockOf(st.p,k.split('.')[0]))delete f.force[k];}f.ctl.load(f.program);f.run=true;for(let k=0;k<2;k++)stepOn(f.ctl);f.status='Download Successful';
  const lost=st.p.blocks.filter(b=>B[b.type].hw&&!b.params.pin);box.textContent='Download Successful.'+(lost.length?' '+plural(lost.length,'point')+' without a terminal is not used by the controller: '+lost.map(b=>b.name).join(', ')+'.':'');bar.parentElement.hidden=true;wb.render();wb.save();if(go)await shown;
 };
 // Values written over the network: into the running simulation, or into the practice controller and what it has stored.
 x.write=(id,param,v)=>{const list=x.mode==='sim'?[x.sim.program]:x.field.program?[x.field.ctl.program,x.field.program]:[];for(const p of list){const b=blockOf(p,id);if(b)b.params[param]=v;}if(!list.length&&param==='value')wb.edit(p=>{blockOf(p,id).params.value=v;},{free:true});if(list.length&&x.mode!=='sim'&&param==='value')x.field.changed=x.field.program&&shape(x.field.program)!==x.field.print;};
 x.sync=async()=>{if(!x.field.program)return;if(!await sure('Sync From Field Device to Wiresheet','This copies the setpoints and the schedule of the controller to the wire sheet.'))return;const f=x.field.program;let n=0;wb.edit(p=>{for(const b of p.blocks){const o=blockOf(f,b.id);if(!o||o.type!==b.type)continue;for(const k of b.type==='NetworkSetpoint'?['value']:b.type==='Schedule'?['events','holidays']:[])if(Object.hasOwn(o.params,k)&&o.params[k]!==b.params[k]){b.params[k]=o.params[k];n++;}}});x.field.changed=false;toast(n?plural(n,'value')+' copied from the controller.':'The wire sheet already has the same values.');};
 x.learn=()=>{const f=x.field.program;if(!f)return;wb.replace('LearnLogic',()=>{const p=clone(f);p.title=st.p.title;wb.edit(q=>{for(const k of Object.keys(q))delete q[k];Object.assign(q,p);});toast('The program in the controller is on the wire sheet.');},'This replaces the wire sheet with the program that runs in the controller.');};

 // ---- Modes ----
 // Daylight savings: the clock jumps at 2:00 on the days of the Controller Summary View.
 const nthSunday=(y,m,n)=>{const first=1+(7-new Date(Date.UTC(y,m-1,1)).getUTCDay())%7,last=new Date(Date.UTC(y,m,0)).getUTCDate();let d=first+(n-1)*7;while(d>last)d-=7;return Date.UTC(y,m-1,d,2);};
 function stepOn(c){const was=c.clock,t=c.program.dst||{on:true,sm:3,sd:2,em:11,ed:1};c.step();if(!t.on)return;const y=new Date(was).getUTCFullYear(),spring=nthSunday(y,t.sm,t.sd),fall=nthSunday(y,t.em,t.ed);if(was<spring&&c.clock>=spring)c.clock+=36e5;else if(was<fall&&c.clock>=fall&&c.fell!==y){c.clock-=36e5;c.fell=y;}}
 x.setMode=mode=>{
  if(x.busy())return;x.mode=mode;if(mode==='normal'){const now=st.pages[st.page];st.pages=st.pages.filter(q=>q===now||q.view!=='sheet');st.page=st.pages.indexOf(now);wb.visit('summary','',false);}else if(st.view==='summary')wb.render();else wb.go('control','',false);wb.save();toast(x.modeName()+'.');
 };
 x.simulate=()=>{
  if(x.mode==='debug'){leave(()=>x.simulate());return;}if(x.mode==='normal'){toast(x.locked(),true);return;}if(!st.p.blocks.length){toast('Put something on the wire sheet first.',true);return;}
  const again=x.mode==='sim',s=x.setup;x.sim=new SimEngine.Controller(LIB,plant(()=>x.force));x.sim.stamp=Date.now();x.sim.clock=s.startOn&&s.start?s.start:x.field.ctl.clock;x.sim.load(st.p);x.mode='sim';begin();stepOn(x.sim);left--;if(!again)st.sel.clear();if(st.view!=='sheet')wb.go('control','',false);wb.render();
 };
 const begin=()=>{const s=x.setup;x.running=true;x.ended=false;simAcc=0;left=s.kind==='time'?s.h*3600+s.m*60+s.s:s.kind==='step'?s.steps:Infinity;};
 x.restart=why=>{if(x.mode!=='sim')return;x.simulate();toast(why);};
 x.debug=async()=>{
  if(x.mode==='sim'){leave(()=>x.debug());return;}if(x.mode==='normal'){toast(x.locked(),true);return;}
  if(x.field.status!=='Download Successful'){if(await sure('Online Debugging',x.field.program?'The program in the controller is not the one on the wire sheet. Download it first.':'The controller has no program yet. Download it first.','Spyder Download…'))x.dialogs.download();return;}
  x.mode='debug';x.running=true;x.field.run=true;st.sel.clear();x.forced();if(st.view!=='sheet')wb.go('control','',false);wb.render();
 };
 // Leaving a running mode asks what to do with overridden values. Values entered with Set stay either way.
 async function leave(then){
  const over=Object.entries(x.force).filter(([,f])=>f.e!==undefined||f.o!==undefined||f.w);
  if(over.length){const a=await Wb.dialog({title:'Cleaning of Overridden Values',body:[h('p',{},'Do you want to remove the overridden values? Values you entered with Set stay.'),h('p',{class:'dim'},over.map(([k])=>{const [b,s]=x.watchPart(k)||[];return b?b.name+(B[b.type].point?'':'.'+s):'';}).filter(Boolean).join(', '))],buttons:[['Yes','yes'],['No','no'],['Cancel',false]]});if(!a)return;
   if(a==='yes')for(const [k,f]of over){delete f.e;delete f.o;delete f.w;if(!Object.keys(f).length)delete x.force[k];}
   else for(const [k,f]of over){const b=blockOf(st.p,k.split('.')[0]),v=f.e??f.o;if(b?.type==='NetworkSetpoint'&&v!==undefined){x.mode='eng';wb.edit(p=>{blockOf(p,b.id).params.value=v;},{free:true});delete x.force[k];}}}
  if(x.mode==='debug'||x.field.program)pushForce();x.mode='eng';x.running=false;x.sim=null;wb.render();wb.save();then?.();
 }
 x.stop=()=>leave();
 const pushForce=()=>{for(const b of st.p.blocks)if(B[b.type].soft&&b.type!=='Constant'){const k=b.id+'.Out';if(x.force[k])x.field.force[k]={...x.force[k]};else delete x.field.force[k];}};
 x.forced=()=>{if(x.mode==='debug')pushForce();wb.save();wb.tick();wb.render();};
 x.clearForce=()=>{x.force={};if(x.mode==='debug')pushForce();};
 x.pause=()=>{x.running=false;if(x.mode==='debug')x.field.run=false;wb.render();};
 x.resume=()=>{if(x.ended)begin();x.running=true;if(x.mode==='debug')x.field.run=true;wb.render();};

 // ---- Validate and compile ----
 x.validate=()=>{const list=LIB.check(st.p),bad=list.some(f=>f.level==='error');if(x.field.status!=='Download Successful')x.field.status=bad?'Validation Error':'Compilation Pending';wb.render();return x.dialogs.results(bad?'Validation Error':'Validate',list);};
 x.compile=()=>{const list=LIB.check(st.p),bad=list.filter(f=>f.level==='error');if(x.field.status!=='Download Successful')x.field.status=bad.length?'Validation Error':'Download Pending';wb.render();return bad.length?x.dialogs.results('Validation Error',list):Wb.say('Compile','The program compiles without errors. Choose Spyder Download to send it to the controller.');};

 // ---- Library: ready-made applications and macros, and your own ----
 const item=type=>{const id=type.slice(4);return SpyPrograms.list.find(i=>i.id===id)||x.library.find(i=>i.id===id);};
 function putItem(i,sheet,[px,py]){
  const clip=i.clip||SpyPrograms.clip(i,st.p.model),t=clip.blocks.find(b=>b.id===clip.top[0]).type,folder=clip.top.length===1&&(B[t].folder||t==='SBusWallModule');
  const ids=wb.insert(sheet,p=>{if(folder){const b=clip.blocks.find(q=>q.id===clip.top[0]);return wb.pour(p,clip,sheet,{dx:px-b.x,dy:py-b.y});}const f=SimEngine.addBlock(LIB,p,i.kind,sheet,px,py,i.name);wb.pour(p,clip,f.id);return [f.id];});
  if(!ids)return;const lost=SimEngine.inside(st.p,ids[0]).map(id=>blockOf(st.p,id)).filter(b=>B[b.type].hw&&!b.params.pin).length;toast(lost?plural(lost,'point')+' without a terminal. '+st.p.model+' has no free ones left.':i.name+' added. Double-click it to see the logic.',!!lost);
 }
 async function saveItem(b){const name=await ask('Save To Library','Name',b?b.name:st.p.title);if(!name)return;const clip=wb.clipOf(b?[b.id]:wb.sheetBlocks('control').map(q=>q.id));if(!clip.top.length){toast('The program is empty.',true);return;}for(const q of clip.blocks){delete q.oid;q.params=T.copied(q);}x.library=x.library.filter(i=>i.name!==name);keepItem({name,kind:b?b.type:'Application',clip});}
 function keepItem(i){x.library.push({id:'my'+Date.now().toString(36),help:'Saved by you.',...i});if(x.library.length>30)x.library.shift();wb.save();wb.renderPalette();toast(i.name+' is in the Spyder Library.');}
 async function saveDevice(){const name=await ask('Save To Library','Name',x.device());if(!name)return;x.library=x.library.filter(i=>i.name!==name);const program=clone(st.p);program.device=name;keepItem({name,kind:'Device',program});}
 async function loadDevice(i){if(!st.p.blocks.length||await sure('Load '+i.name,'The practice station has one Spyder. This replaces it and its program.','Replace'))wb.open(clone(i.program));}
 const itemArt=i=>art({Macro:'macro',Device:lon()?'spyderlon':'spyder',SBusWallModule:'sbus'}[i.kind]||'application'),FOLDER=[['Device(s)',i=>i.kind==='Device'],['Application(s)',i=>i.kind==='Application'||i.kind==='Macro'],['SBus_WM_Config(s)',i=>i.kind==='SBusWallModule']],shelf=i=>FOLDER.find(([,f])=>f(i))[0];
 async function loadItem(sheet,macro){
  const all=[...SpyPrograms.list,...x.library].filter(i=>i.clip||i.make).filter(i=>!macro||i.kind==='Macro');let key=all[0].id;const text=h('p',{class:'dim'},all[0].help),box=Wb.pickList('Items in the library',all.map(i=>({key:i.id,name:i.name,art:()=>itemArt(i)})),{sel:new Set([key]),change:()=>{key=[...box.sel][0];text.textContent=all.find(i=>i.id===key).help;}});
  if(await Wb.dialog({title:'Load From Library',body:[box.el,text],focus:box.el.querySelector('[tabindex="0"]')})){const list=wb.sheetBlocks(sheet),low=list.length?Math.max(...list.map(b=>b.y))+150:30;putItem(all.find(i=>i.id===key),sheet,[30,low]);}
 }

 // ---- New device ----
 async function fresh(bus=modelOf(st.p?.model).bus){
  const name=h('input',{type:'text',maxlength:40,spellcheck:'false',autocomplete:'off'}),about=h('p',{class:'dim'});let model;const draw=()=>{const list=SpyModels.models.filter(m=>m.bus===bus);model=list[0].id;pick.replaceChildren(...list.map(m=>h('option',{value:m.id},m.id)));about.textContent=modelOf(model).about;if(!name.dataset.own)name.value=bus==='lon'?'LonSpyder':'BACnetSpyder';},pick=h('select',{onchange:()=>{model=pick.value;about.textContent=modelOf(model).about;}}),busPick=Wb.choice([['bacnet','BACnetSpyder'],['lon','LonSpyder']],bus,v=>{bus=v;draw();});
  Wb.on(name,'input',()=>{name.dataset.own='1';});draw();
  if(!await Wb.dialog({title:'New Spyder',body:[Wb.lines(Wb.line('Device',busPick),Wb.line('Device Name',name),Wb.line('Device Model',pick)),about],buttons:[['OK',()=>name.value.trim()?true:undefined],['Cancel',false]],focus:name}))return;
  if(st.p.blocks.length&&!await sure('New Spyder','The practice station has one Spyder. This replaces it and its program. Save a copy first if you want to keep it.','Replace'))return;
  const p=T.empty();p.model=model;p.device=name.value.trim();p.title=p.device;wb.open(p);
 }

 // ---- What the wire sheet shows ----
 const six=v=>v===null||v===undefined||Number.isNaN(v)?'- {null}':v.toFixed(6)+' {ok}',linked=(b,id)=>st.p.links.some(l=>l.to[0]===b.id&&l.to[1]===id);
 const HOW={1:' {overridden} @ 1',8:' {overridden} @ 8',9:' {ok} @ 9',def:' {ok} @ def'};
 function text(b,s,still){
  const d=B[b.type],c=still||x.mode==='eng'||x.mode==='normal'?null:x.controller()?.cells.get(b.id);
  if(d.point){
   if(!c){const v=d.soft&&d.side==='in'?wb.get(b,'value'):null;return v===null||v===undefined?'- {null}'+(still?'':' @ def'):x.pointValue(b,v)+' {ok} @ def';}
   const v=s.id==='in'?c.s.value:c.o.Out,how=c.s.how||'def';return {text:v===null||v===undefined?'- {null} @ '+how:x.pointValue(b,v)+HOW[how],cls:how==='1'||how==='8'?'ov':''};
  }
  if(d.pass)return c?six(c.i.Pass)+' @ def':'- {null}'+(!still&&linked(b,'Pass')?' @ def':'');
  if(s.k==='in'){const on=!still&&linked(b,s.id);if(on)return (c?six(c.i[s.id]):'- {null}')+' @ def';return six(wb.get(b,s.id+'Par'));}
  if(!c)return '- {null}';const o=c.s.over;if(o)return o[s.id]?{text:(o[s.id][0]===null?'nan':o[s.id][0].toFixed(6))+' {overridden} @ '+o[s.id][1],cls:'ov'}:{text:'- {null}',cls:'dead'};return six(c.o[s.id]);
 }
 // Watch Window, below the wire sheet.
 let watched=[];
 x.dock=()=>{const box=Wb.$('dock'),list=(st.p.watch||[]).filter(w=>x.watchPart(w));box.hidden=!x.watchOpen;if(!x.watchOpen)return;watched=[];
  box.replaceChildren(h('div',{class:'mgr-head'},h('h3',{},'Watch Window'),h('span',{},h('button',{type:'button',class:'tool','aria-label':'Select Points',title:'Select Points',onclick:x.dialogs.selectPoints},art('points')),h('button',{type:'button',class:'tool','aria-label':'Close the Watch Window',title:'Close',onclick:()=>{x.watchOpen=false;x.dock();wb.layout();wb.save();}},icon('close')))),h('div',{class:'mgr-scroll',tabindex:0},h('table',{class:'mgr'},h('thead',{},h('tr',{},['FunctionBlock','PointName','Value'].map(t=>h('th',{scope:'col'},t)))),h('tbody',{},list.length?list.map(w=>{const [b,s]=x.watchPart(w),v=h('td',{});watched.push([v,b,slotOf(B[b.type],s),w]);return h('tr',{},h('td',{},b.name),h('td',{},s),v);}):[h('tr',{},h('td',{colspan:'3',class:'dim'},'No points yet. Press Select Points in the toolbar.'))]))));paintWatch();wb.layout();};
 const paintWatch=()=>{for(const [el,b,s]of watched){const t=text(b,s),v=typeof t==='string'?t:t.text;if(el.textContent!==v)el.textContent=v;}};

 // ---- Menus ----
 const BY={summary:'Controller Summary View',terminals:'Terminal Assignment View',errors:'Error View',details:'Details',usage:'Resource Usage'},plain=l=>({label:l}),AX=['AX Property Sheet'],SHEETS=['Property Sheet','Category Sheet','AX Slot Sheet','Relation Sheet'].map(plain),guide=t=>({label:'Guide Help',key:'F1',run:()=>wb.openHelp(t)});
 const see=(v,focus='')=>({label:BY[v]||views[v].label,checked:st.view===v&&(st.focus||'')===focus?true:undefined,run:()=>wb.visit(v,focus)});
 function viewItems(n){
  if(!n)return [];if(n.id==='device')return [see('summary'),see('terminals'),...(x.mode==='normal'?[]:[see('errors')]),see('details','device'),plain('Flow Balancing View'),...(lon()?[plain('Nv Manager'),plain('Nc Manager')]:[]),...AX.map(plain),plain('Wire Sheet'),...SHEETS,'-',plain('New View'),'-',guide('#device'),plain('Bajadoc Help')];
  if(n.id==='control')return [{label:'Wire Sheet',checked:st.view==='sheet'&&st.sheet==='control'?true:undefined,run:()=>wb.go('control')},see('details','control'),see('usage'),{...see('network'),label:views.network.label},...AX.map(plain)];
  if(n.kind==='folder')return [{label:'Wire Sheet',checked:st.view==='sheet'&&st.sheet===n.id?true:undefined,run:()=>wb.go(n.id)},see('details',n.id)];
  return [...AX.map(plain),...SHEETS];
 }
 const TAGS=['Edit Tags','Make Template'].map(plain),RELATE=['Relation Mark','Relate From','Relate To'].map(plain),shut=()=>x.locked()||'';
 function act(e,mode,label){return {label:label||x.dialogs.MODES[mode],run:async()=>{const v=mode==='E'||mode==='a'||mode==='S'?null:await numberFor(e,x.dialogs.MODES[mode]);if(v===undefined)return;x.dialogs.applyForce(e,mode,v);x.forced();}};}
 async function numberFor(e,title){const list=B[e.b.type].point?x.dialogs.enumOf(wb.params(e.b)):null,now=wb.get(e.b,'value')??0,u=SpyModels.unit(wb.get(e.b,'cat')??0,wb.get(e.b,'unit')??0);if(list?.length){const s=Wb.choice(list,now);return await Wb.dialog({title,body:Wb.lines(Wb.line(e.b.name,s))})?+s.value:undefined;}const f=Wb.numberBox(now,{nan:true});let v;return await Wb.dialog({title,body:Wb.lines(Wb.line(e.b.name,f,u[1])),buttons:[['OK',()=>(v=f.read())===undefined?undefined:true],['Cancel',false]],focus:f.el})?v:undefined;}
 function sheetMenu(c){return [c.Cut,c.Copy,c.Paste,c['Paste Special'],c.Duplicate,c.Delete,'-',{label:'Delete Links',icon:'unlink',off:!wb.canUnlink(),run:wb.unlink},{label:'Arrange',off:!wb.sheetBlocks(st.sheet).length,run:wb.arrange},{label:'Select All',key:'Ctrl+A',run:wb.selectAll},{label:'Reorder…',off:!wb.ordered(st.sheet).length||!!shut(),run:()=>wb.reorderDialog(st.sheet)},'-',{label:'Debug',icon:art('bug'),off:x.mode==='debug',run:x.debug},{label:'Simulate',icon:art('camera'),off:x.mode==='sim',run:x.simulate},{label:'Watch Window',checked:x.watchOpen,run:()=>{x.watchOpen=!x.watchOpen;x.dock();wb.layout();wb.save();}}];}
 function menu(n,o){
  const {id,kind,b}=n,c=wb.clipItems(n,o),no=shut();
  if(!o.tree&&!b&&(kind==='sheet'||kind==='folder')){const some=st.sel.size>0,own=[...st.sel],of=(l,run)=>({...c[l],off:!some||(!!no&&l!=='Copy'),tip:no&&l!=='Copy'?no:some?'':'Select a block first.',run});return sheetMenu({...c,Cut:of('Cut',()=>{wb.copy(own);wb.remove(own);}),Copy:of('Copy',()=>wb.copy(own)),Duplicate:of('Duplicate',()=>wb.removeSelected&&wb.paste&&(wb.copy(own),wb.paste())),Delete:of('Delete',()=>wb.remove(own))});}
  if(id==='device'){const eng=x.mode==='eng',busy=x.busy();return [{label:'Views',sub:viewItems(n)},{label:'Actions',sub:[{label:'Calibrate Sensors…',off:busy,run:x.dialogs.calibrate},{label:'Diagnose Outputs…',off:busy,run:x.dialogs.diagnose},{label:lon()?'Set Mode to Auto':'Set Outputs to Auto',off:!Object.keys(x.field.force).some(k=>k.endsWith('.in')),run:()=>{for(const k of Object.keys(x.field.force))if(k.endsWith('.in'))delete x.field.force[k];x.fieldStep();wb.save();wb.tick();toast('Every output follows the program again.');}},{label:'Set Time…',run:x.dialogs.setTime}]},'-',{label:'Engineering Mode',off:eng||busy,run:()=>x.setMode('eng')},{label:'Normal Mode',off:!eng,run:()=>x.setMode('normal')},'-',{label:'Spyder Download…',off:busy,run:x.dialogs.download},{label:'Compile',off:!eng,run:x.compile},{label:'Sync From Field Device to Wiresheet',off:!eng||lon()||!x.field.program,run:x.sync},plain('Sync From DB Device to Wiresheet'),{label:'LearnLogic',off:!eng||lon()||!x.field.program,run:x.learn},'-',{label:'Save To Library…',run:saveDevice},plain('New'),'-',...TAGS,'-',plain('Cut'),plain('Copy'),plain('Paste'),plain('Delete'),'-',{label:'Rename…',off:!!no,run:async()=>{const t=await ask('Rename','Device Name',x.device(),{max:40});if(t)wb.edit(p=>{p.device=t;});}}];}
  if(id==='control')return [{label:'Views',sub:viewItems(n)},{label:'Load From Library…',off:!!no,tip:no,run:()=>loadItem('control')},{label:'Save To Library…',off:!st.p.blocks.length,run:()=>saveItem()},{label:'Reset All Forced Values',off:!Object.keys(x.force).length,run:()=>{x.clearForce();x.forced();toast('All forced values are cleared.');}},{label:'Clear Selected Points',off:!st.p.watch?.length,run:()=>{wb.edit(p=>{p.watch=[];},{free:true});x.dock();}},'-',...TAGS,'-',plain('Copy'),c.Paste,c['Paste Special'],'-',...RELATE,'-',plain('Set Display Name'),{label:'Reorder…',off:!wb.ordered('control').length||!!no,run:()=>wb.reorderDialog('control')},'-',{label:'Export…',icon:'save',run:wb.saveCopy}];
  if(id==='network')return [{label:'Views',sub:[...AX.map(plain),...SHEETS]},{label:'New',sub:[{label:'BACnetSpyder…',icon:art('spyder'),off:!!no,run:()=>fresh('bacnet')},{label:'LonSpyder…',icon:art('spyderlon'),off:!!no,run:()=>fresh('lon')}]},'-',{label:st.nav.has(id)?'Collapse Tree Node':'Expand Tree Node',run:()=>{if(st.nav.has(id))st.nav.delete(id);else st.nav.add(id);wb.renderNav();}}];
  if(!b)return [{label:'Views',sub:SHEETS},'-',{label:st.nav.has(id)?'Collapse Tree Node':'Expand Tree Node',off:!wb.kids(n).length,run:()=>{if(st.nav.has(id))st.nav.delete(id);else st.nav.add(id);wb.renderNav();}}];
  const d=B[b.type],many=o.many,force=x.dialogs.forceable().find(e=>e.b.id===b.id),f=force&&d.point?x.dialogs.modesFor(force).filter(m=>['e','E','o','a','s'].includes(m)):[],first=d.folder?[{label:'Views',sub:viewItems(n)},{label:'Load From Library…',off:!!no,tip:no,run:()=>loadItem(b.id,b.type==='Macro')},{label:'Save To Library…',run:()=>saveItem(b)}]:[{label:d.pass?'Rename…':'Configure Properties…',icon:'pencil',off:many||(d.pass&&!!no),run:()=>x.dialogs.configure(b)}];
  return [...first,...(f.length?[{label:'Actions',sub:f.map(m=>act(force,m))}]:[]),...(d.folder||d.pass?[]:[{label:'Force Values…',icon:art('force'),off:!force,tip:force?'':d.soft&&b.type!=='Constant'?'Network Outputs can’t be forced.':'Can be forced only while you simulate.',run:()=>x.dialogs.force(b.id)}]),{label:'Pin Slots…',off:many||d.pass||(d.folder&&!0),run:()=>wb.slotsDialog(b)},...(b.type==='SBusWallModule'?[{label:'Save To Library…',off:many,run:()=>saveItem(b)}]:[]),...(d.folder?[{label:'Composite…',off:many||!!no,tip:no,run:()=>wb.compositeDialog(b)}]:[]),'-',plain('Edit Tags'),'-',c.Cut,c.Copy,c.Paste,c['Paste Special'],c.Duplicate,c.Delete,'-',...wb.linkItems(n,o),'-',c.Rename,{label:'Annotation…',off:many,run:()=>wb.annotate(b)},{label:'Reorder…',off:!b.exec||!!no,run:()=>wb.reorderDialog(b.sheet,b.id)},'-',{label:'Help',icon:'help',key:'F1',run:()=>wb.openHelp(b.type)}];
 }

 // ---- The parts of the window ----
 const V={station:['Practice station','station',''],stconfig:['Config','config','station'],drivers:['Drivers','drivers','stconfig'],network:['','network','drivers'],local:['','device','network'],device:['','','network']};
 const tb=(name,id,label,run,on,pressed)=>[name,label,run,on,pressed,()=>art(id)],running=()=>x.busy()&&x.running;
 const s=wb.std,m=wb.menus;
 const T={
  lib:LIB,key:'controls-exchange-spyder-sim-v1',ext:'.spyder.json',top:'station',home:'control',sheetHome:'device',sheetView:'Wire Sheet',look:{G:15,W:225,exec:'ExecutionOrder'},caption:()=>x.device()+', '+st.p.model,sorts:false,tabs:[['io','I/O'],['help','Help']],openAtStart:['station','stconfig','drivers','network','device','control'],
  empty:()=>({tool:LIB.id,v:1,title:'BACnetSpyder',model:SpyModels.models[0].id,seq:0,blocks:[],links:[]}),fresh,
  node(id){if(id==='control')return x.mode==='normal'&&false?null:{kind:'sheet',label:'ControlProgram',art:()=>art('cubes'),up:'device'};const v=V[id];return v?{kind:id==='device'?'device':'plain',label:id==='network'?net():id==='local'?lon()?'Local Lon Device':'Local Device':id==='device'?x.device():v[0],art:slot=>id==='device'?art(lon()?'spyderlon':'spyder'):v[1]==='network'||v[1]==='device'?icon(v[1]):OwnIcons.art(v[1],slot),up:v[2],tip:id==='device'?st.p.model+', '+x.field.status:''}:null;},
  kids(n){return {station:['stconfig'],stconfig:['drivers'],drivers:['network'],network:['local','device'],local:[],device:x.mode==='normal'?[]:['control']}[n.id]||null;},
  openNode(n){if(n.id==='device'){wb.visit('summary');return true;}return false;},openBlock(b){if(B[b.type].folder)return false;x.dialogs.configure(b);return true;},
  menu,viewItems,views,locked:x.locked,mark:()=>null,typeLabel:b=>B[b.type].label,blockIcon:(b,cls)=>art(B[b.type].icon,cls),typeIcon:t=>art(B[t].icon),negated:(b,id)=>!!wb.get(b,id+'Neg'),text,painted:paintWatch,plainSlot:(b,s)=>B[b.type].pass||B[b.type].point,
  copied(b){const p={...b.params};for(const k of ['pin','pin2','instance','objName','nvName'])delete p[k];return p;},pasted:ids=>ids.flatMap(id=>SimEngine.inside(st.p,id)).some(id=>{const b=blockOf(st.p,id);return B[b.type].hw&&!b.params.pin;})?LIB.messages.noPins:'',removed:p=>LIB.refit(p),
  afterAdd(b){if(B[b.type].hw&&!b.params.pin)toast(LIB.messages.noPins,true);else if(b.type==='SBusWallModule'&&!modelOf(st.p.model).sbus)toast(st.p.model+' has no S-Bus. You can simulate the wall module, but not download it.',true);},
  changed(layout){if(layout)return;SpyObjects.settle(st.p);refreshStatus();for(const k of Object.keys(x.force))if(!x.watchPart(k))delete x.force[k];if(st.p.watch)st.p.watch=st.p.watch.filter(w=>x.watchPart(w));if(x.watchOpen)x.dock();},
  opened(keep){if(!keep){x.force={};x.bench={};x.mode='eng';x.sim=null;x.running=false;x.watchOpen=false;newField();}SpyObjects.settle(st.p);x.dock();if(keep&&x.field.program)refreshStatus();},
  erase(){x.library=[];x.setup={...FIRST};},
  record:()=>({setup:x.setup,force:x.force,bench:x.bench,library:x.library,watch:x.watchOpen,normal:x.mode==='normal',field:x.field.program?{program:x.field.program,force:x.field.force,clock:x.field.ctl.clock,speed:x.field.speed,print:x.field.print}:null}),
  restore(t,p){
   const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},num=v=>Number.isFinite(v),forces=v=>{const o={};for(const [k,f]of Object.entries(obj(v)).slice(0,400)){if(!/^b\d+\.[\w.]{1,40}$/.test(k))continue;const g={};for(const q of ['e','o','s'])if(num(f?.[q])||f?.[q]===null)g[q]=f[q];if(f?.w&&['sine','cosine','range'].includes(f.w.kind)&&num(f.w.lo)&&num(f.w.hi))g.w={kind:f.w.kind,lo:f.w.lo,hi:f.w.hi};if(Object.keys(g).length)o[k]=g;}return o;};
   x.force=forces(t.force);for(const [k,e]of Object.entries(obj(t.bench)).slice(0,500))if(/^b\d+$/.test(k)&&e&&(num(e.v)||e.v===null)){const o={v:e.v};for(const q of ['temp','hum','co2','sp','occ','fan'])if(num(e[q]))o[q]=e[q];if(['open','short','lost','offline'].includes(e.st))o.st=e.st;const b=blockOf(p,k);if(b&&B[b.type].side!=='out')x.bench[k]={...SpyBench.first(b),...o};}
   const s0=obj(t.setup);if(['fast','real'].includes(s0.speed)&&['time','cont','step'].includes(s0.kind)&&['h','m','s','steps'].every(k=>num(s0[k])))x.setup={...FIRST,...s0,startOn:!!s0.startOn&&num(s0.start)};x.watchOpen=!!t.watch;if(t.normal)x.mode='normal';
   for(const i of Array.isArray(t.library)?t.library.slice(0,30):[])try{if(!['Macro','Application','SBusWallModule','Device'].includes(i.kind)||typeof i.name!=='string')continue;if(i.kind==='Device'){x.library.push({id:'my'+x.library.length+Date.now().toString(36),name:i.name.slice(0,60),kind:'Device',help:'Saved by you.',program:SimEngine.sanitize(LIB,i.program)});continue;}const q=SimEngine.sanitize(LIB,{tool:LIB.id,title:i.name,blocks:i.clip.blocks.map(b=>i.clip.top.includes(b.id)?{...b,sheet:'control'}:b),links:i.clip.links});x.library.push({id:'my'+x.library.length+Date.now().toString(36),name:i.name.slice(0,60),kind:i.kind,help:'Saved by you.',clip:{top:q.blocks.filter(b=>b.sheet==='control').map(b=>b.id),blocks:q.blocks,links:q.links}});}catch{}
   const f=t.field;if(f?.program)try{x.field.program=SimEngine.sanitize(LIB,f.program);SpyObjects.settle(x.field.program);x.field.force=forces(f.force);x.field.print=typeof f.print==='string'?f.print:'';if([1,10,60].includes(f.speed))x.field.speed=f.speed;x.field.ctl.load(x.field.program);if(num(f.clock)&&f.clock>0&&f.clock<4e12)x.field.ctl.clock=f.clock;stepOn(x.field.ctl);}catch{x.field.program=null;}
  },
  tick(dt){
   let moved=false;const f=x.field;if(f.program&&f.run){acc=Math.min(acc+dt*f.speed,240);while(acc>=1){acc--;stepOn(f.ctl);moved=true;}}
   if(x.mode==='sim'&&x.running){simAcc=Math.min(simAcc+dt*(x.setup.speed==='fast'?160:1),400);while(simAcc>=1&&left>0){simAcc--;left--;stepOn(x.sim);moved=true;}if(left<=0){x.running=false;x.ended=true;wb.tools_();status();wb.side();toast('The simulation has finished. Press Resume to run it again from here, or Stop.');}}
   return moved;
  },
  status(){status();},
  // ---- Palette ----
  jars:[{id:'tool',label:'honeywellSpyderTool',rows:()=>LIB.palette.map(([c,types])=>types?{key:c,label:c,art:()=>art('cat'),kids:()=>types.map(t=>({key:t,label:t,art:()=>art(B[t].icon),type:t,title:B[t].help,help:()=>wb.openHelp(t)}))}:{key:c,label:c,art:()=>art(c==='LonSpyder'?'spyderlon':'spyder'),type:c==='LonSpyder'?'dev:lon':'dev:bacnet',title:'Drag it onto '+net()+' to start a new controller.',help:()=>wb.openHelp('#device')})},
   {id:'lib',label:'Spyder Library',rows:()=>FOLDER.map(([label,own])=>({key:label,label,art:()=>art('lib'),kids:()=>[...SpyPrograms.list,...x.library].filter(own).map(i=>({key:i.id,label:i.name,art:()=>itemArt(i),type:'lib:'+i.id,title:i.help,menu:()=>[i.program?{label:'Load…',off:!!shut(),run:()=>loadDevice(i)}:{label:'Add To Wire Sheet',off:!!shut(),run:()=>{if(st.view!=='sheet')wb.go('control','',false);putItem(i,st.sheet,[30,30+wb.sheetBlocks(st.sheet).length*90]);}},i.make?{label:'About',icon:'help',run:()=>Wb.say(i.name,i.help)}:{label:'Delete',icon:'delete',run:()=>{x.library=x.library.filter(q=>q!==i);wb.save();wb.renderPalette();}}]}))}))}],
  dropTarget:(n,type)=>type.startsWith('dev:')||item(type)?.program?n.id==='network'?'network':'':'',
  refused(type,sheet){if(type.startsWith('dev:'))return '';const i=item(type);return i.program?'':SimEngine.placement(LIB,st.p,i.kind,sheet);},tall:()=>6,
  drop(type,sheet,at){if(type.startsWith('dev:'))fresh(type.slice(4));else if(item(type).program)loadDevice(item(type));else putItem(item(type),sheet,at);},
  // ---- Toolbar and menu bar ----
  tools:[s.back,s.forward,s.up,s.home,s.refresh,null,s.fresh,s.open,s.save,null,s.cut,s.copy,s.paste,s.duplicate,s.delete,s.undo,s.redo,null,s.zoomin,s.zoomout,s.zoom,s.overview,null,
   tb('debug','bug','Debug: Online Debugging',()=>x.debug(),()=>x.mode!=='debug'),tb('simulate','camera','Simulate: Offline Simulation',()=>x.simulate(),()=>x.mode!=='sim'),tb('setup','camset','Simulation Setup',()=>x.dialogs.simulationSetup(),()=>x.mode!=='debug'),tb('force','force','Force Values',()=>x.dialogs.force(),()=>x.mode!=='normal'),tb('points','points','Select Points',()=>x.dialogs.selectPoints(),()=>x.mode!=='normal'),tb('stop','stopred','Stop',()=>x.stop(),x.busy),tb('pause','pauseblue','Pause',()=>x.pause(),running),tb('resume','playgreen','Resume',()=>x.resume(),()=>x.busy()&&!x.running),null,
   tb('validate','validate','Validate',()=>x.validate(),()=>x.mode!=='normal'),['job','Job: '+'download status',()=>wb.visit('summary'),null,null,()=>art('job')]],
  menubar:[['File',m.file],['Edit',m.edit],['Search',m.search],['Tools',()=>['Options','-','Alarm Portal','Certificate Management','Certificate Signer Tool','Driver Upgrade Tool','Lexicon Tool'].map(t=>t==='-'?t:plain(t))],['Window',()=>[{label:'Side Bars',sub:[{label:'Nav',checked:st.panes.nav,run:()=>wb.togglePane('nav')},{label:'Palette',checked:st.panes.palette&&st.jar==='tool',run:()=>{if(!st.panes.palette)wb.togglePane('palette');wb.showJar('tool');}},{label:'Spyder Library',checked:st.panes.palette&&st.jar==='lib',run:()=>{if(!st.panes.palette)wb.togglePane('palette');wb.openPalette('lib','Application(s)','Application(s)');}},{label:'Simulator',checked:st.panes.practice,run:()=>wb.togglePane('practice')}]},...m.window().slice(3)]],
   ['Wire Sheet',()=>[...m.sheet(),'-',{label:'Debug',icon:art('bug'),off:x.mode==='debug',run:x.debug},{label:'Simulate',icon:art('camera'),off:x.mode==='sim',run:x.simulate},{label:'Watch Window',checked:x.watchOpen,run:()=>{x.watchOpen=!x.watchOpen;x.dock();wb.layout();wb.save();}}],()=>st.view==='sheet'],['Help',()=>[{label:'Help Contents',icon:'help',key:'F1',run:()=>wb.openHelp('')},...SpyHelp.topics.slice(0,4).map(([id,l])=>({label:l,run:()=>wb.openHelp('#'+id)}))]]],
  findHint:'Try PID, wall module or schedule.',
  find(push){
   for(const [c,types]of LIB.palette)if(types)for(const t of types)push(t,()=>art(B[t].icon),c,()=>{wb.openPalette('tool',c,t);wb.openHelp(t);},{also:B[t].label+' '+(SpyHelp.words[t]||'')});
   for(const i of [...SpyPrograms.list,...x.library])push(i.name,()=>itemArt(i),'Spyder Library',()=>{wb.openPalette('lib',shelf(i),i.id);if(Wb.small())wb.phone('palette');},{also:i.help});
   for(const [id,l]of SpyHelp.topics)push(l,()=>icon('help'),'Help',()=>wb.openHelp('#'+id),{also:SpyHelp.words['#'+id]||'',rank:0.5});for(const v of Object.keys(views))push(views[v].label,()=>icon('config'),x.device(),()=>wb.visit(v),{rank:0.4});
   for(const o of SpyModels.models)push(o.id,()=>art(o.bus==='lon'?'spyderlon':'spyder'),o.family,()=>wb.visit('summary'),{rank:0.6});
  },
  side:()=>pane.render(),sideLive:()=>pane.tick()
 };
 function status(){
  const e=Wb.$('state'),run=x.busy();e.replaceChildren(art('mode'),h('b',{},x.modeName()),...(run?[h('span',{class:'hint'},'Press Stop in the toolbar to go back to Engineering Mode'+(x.ended?'. The simulation has finished.':x.running?'.':'. Paused.'))]:[]));
  const job=document.querySelector('[data-tool=job]');if(job){const l='Download Status: '+x.field.status;job.title=l;job.setAttribute('aria-label',l);job.replaceChildren(art(x.field.status==='Download Successful'?'job':'jobbad'));}
 }
 const run={pause:'Pause',start:'Run',on:()=>x.mode==='sim'?x.running:x.field.run,off:()=>x.mode!=='sim'&&!x.field.program,toggle(){if(x.mode==='sim'){if(x.running)x.pause();else x.resume();}else{x.field.run=!x.field.run;if(x.mode==='debug'){x.running=x.field.run;wb.render();}}},speed:()=>x.mode==='sim'?1:x.field.speed,pick(n){x.field.speed=n;x.field.run=true;wb.save();},fixed:()=>x.mode==='sim'?x.setup.speed==='fast'?'The simulation runs as fast as possible. Change it in Simulation Setup.':'The simulation runs one loop per second. Change it in Simulation Setup.':'',
  clock:()=>x.mode==='sim'?x.sim.clock:x.field.ctl.clock,async setClock(){const c=x.mode==='sim'?x.sim:x.field.ctl,at=await x.dialogs.clockDialog('Set Time',c.clock);if(at!==null){c.clock=at;wb.save();wb.tick();}}};
 const pane=WbSide(wb,{lib:LIB,run,help:SpyHelp,tabs:{io:{key:()=>io.key(),make:()=>io.make()}},isLogic:()=>false}),io=SpySide(wb,x,pane);pane.start();
 return T;
});

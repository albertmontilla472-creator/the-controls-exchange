// The KitControl tool: a practice station that is always running, with its Nav tree, right-click menus, palettes and views.
Workbench(wb=>{
 const LIB=KIT,B=LIB.blocks,{icon,toast}=Wb,{blockOf,slotOf}=SimEngine,{F}=KitEngine,st=wb.st,art=KitIcons.icon,SPEEDS=[1,10,60];
 const x={bench:{},run:true,speed:1,stamp:0,station:null};let acc=0,kept=false,loop='';
 const read=id=>{const b=blockOf(st.p,id);return b&&B[b.type].reads?KitBench.send(b,x.bench[id]??=KitBench.first(b)):null;};
 const start=()=>{x.station=new KitEngine.Station(LIB,read);x.station.kept=(id,k,v)=>{const b=blockOf(st.p,id);if(b){b.params[k]=v;kept=true;}};};start();

 // ---- How a value looks ----
 x.facetsFor=KitEngine.facetsFor;
 const CLS=[['disabled',F.disabled],['fault',F.fault],['down',F.down],['alarm',F.alarm|F.unackedAlarm],['stale',F.stale],['overridden',F.overridden]];
 function say(v,s,d,p){const text=KitEngine.text(v,s,d,p),hit=text&&!s.plain&&s.t!=='d'&&s.t!=='a'&&CLS.find(([,f])=>v.f&f);return hit?{text,cls:'st-'+hit[0]}:text;}
 // Text and color of a slot of a running block.
 x.show=(c,id,side='o')=>c?say(c[side][id],slotOf(c.def,id),c.def,c.p):'';x.say=(c,id)=>{const t=x.show(c,id);return typeof t==='string'?t:t.text;};
 function text(b,s,still){
  const d=B[b.type],c=still?null:x.station.cells.get(b.id),p=c?.p||wb.params(b);if(c)return say(s.k==='out'?c.o[s.id]:c.i[s.id],s,d,p);
  const v=s.k==='in'?p['='+s.id]:s.first?s.first(p):null;return say(v===null||v===undefined||(s.t==='s'&&!s.plain&&!v)?KitEngine.NULL(s.t):{v,f:0,r:s.opts},s,d,p);
 }

 // ---- Actions ----
 x.command=(id,action,v,sec)=>{x.station.act(id,action,v,sec);wb.save();wb.tick();};
 const order=s=>s.lv?0:1;
 x.actions=b=>b?B[b.type].slots.filter(s=>s.act).sort((a,c)=>order(a)-order(c)).map(s=>({label:s.label,run:async()=>{const a=await x.ask(b,s);if(a)x.command(b.id,s.id,a.v,a.sec);}})):[];
 const views=KitViews(wb,x);

 // ---- Menus ----
 const plain=l=>({label:l}),see=(v,id)=>({label:views[v].label,checked:st.view===v&&st.focus===id?true:undefined,run:()=>wb.visit(v,id)}),sheet=id=>({label:'Wire Sheet',checked:st.view==='sheet'&&st.sheet===id?true:undefined,run:()=>wb.go(id)}),REST=['AX Property Sheet','AX Slot Sheet','Category Sheet','Slot Sheet','Relation Sheet'].map(plain);
 function viewItems(n){if(!n)return [];const {b,id}=n;if(id==='logic'||(b&&B[b.type].pure))return [sheet(id),plain('Property Sheet'),...REST];if(!b)return [plain('Property Sheet'),...REST];return [...(B[b.type].plan?[see('schedule',id)]:[]),see('props',id),...(B[b.type].holds?[sheet(id)]:[plain('Wire Sheet')]),...REST];}
 const TAGS=['Edit Tags','Make Template'],RELATE=['Relation Mark','Relate From','Relate To'],NEW=['Folder','BooleanWritable','NumericWritable','EnumWritable','StringWritable','TextBlock'];
 const make=(id,at)=>({label:'New',sub:NEW.map(t=>({label:B[t].name==='Text'?'TextBlock':t,icon:art(t),off:!!wb.refused(t,id),run:()=>{if(st.view!=='sheet'||st.sheet!==id)wb.go(id,'',false);const s=Wb.$('scroll'),z=st.zoom;wb.add(t,...(at||[Math.ceil(s.scrollLeft/z/15+2)*15,Math.ceil(s.scrollTop/z/15+2)*15]),id);}}))});
 function menu(n,o){
  const {id,kind,b}=n,c=wb.clipItems(n,o),flip={label:st.nav.has(id)?'Collapse Tree Node':'Expand Tree Node',run:()=>{if(st.nav.has(id))st.nav.delete(id);else st.nav.add(id);wb.renderNav();}};
  if(kind==='plain')return [{label:'Views',sub:viewItems(n)},'-',flip];
  // The empty part of a wire sheet
  if(!o.tree&&(kind==='sheet'||(b&&st.view==='sheet'&&st.sheet===id))){const own=[...st.sel],some=own.length>0,of=(l,run)=>({...c[l],off:!some,tip:some?'':'Select a block first.',run});return [make(id,o.at),'-',of('Cut',()=>{wb.copy(own);wb.remove(own);}),of('Copy',()=>wb.copy(own)),c.Paste,c['Paste Special'],of('Duplicate',()=>{wb.copy(own);wb.paste();}),of('Delete',()=>wb.remove(own)),'-',{label:'Delete Links',icon:'unlink',off:!wb.canUnlink(),run:wb.unlink},{label:'Arrange',off:!wb.sheetBlocks(id).length,run:wb.arrange},{label:'Select All',key:'Ctrl+A',run:wb.selectAll},{label:'Reorder…',off:!wb.ordered(id).length,run:()=>wb.reorderDialog(id)},...(b&&B[b.type].folder?[{label:'Composite…',run:()=>wb.compositeDialog(b)}]:[])];}
  if(kind==='sheet')return [{label:'Views',sub:viewItems(n)},plain('Actions'),make(id),'-',...TAGS.map(plain),'-',plain('Cut'),plain('Copy'),c.Paste,c['Paste Special'],plain('Duplicate'),plain('Delete'),'-',plain('Find'),'-',...['Link Mark','Link From','Link To'].map(plain),'-',...RELATE.map(plain),'-',plain('Rename'),plain('Set Display Name'),{label:'Reorder…',off:!wb.ordered(id).length,run:()=>wb.reorderDialog(id)},plain('Composite'),'-',{label:'Export…',icon:'save',run:wb.saveCopy},'-',plain('Pin Slots')];
  const d=B[b.type],many=o.many;if(d.textBlock)return [{label:'Edit Text…',icon:'pencil',run:()=>wb.openBlock(b)},'-',c.Cut,c.Copy,c.Paste,c.Duplicate,c.Delete];
  return [{label:'Views',sub:many?[]:viewItems(n)},{label:'Actions',sub:many?[]:x.actions(b)},...(o.tree&&d.pure?[make(id)]:[]),'-',...TAGS.map(plain),'-',c.Cut,c.Copy,c.Paste,c['Paste Special'],c.Duplicate,c.Delete,'-',plain('Find'),'-',...wb.linkItems(n,o),'-',...RELATE.map(plain),'-',c.Rename,plain('Set Display Name'),{label:'Reorder…',off:!b.exec,run:()=>wb.reorderDialog(b.sheet,b.id)},{label:'Composite…',off:many||!d.folder,run:()=>wb.compositeDialog(b)},'-',plain('Export'),'-',{label:'Pin Slots…',off:many||!d.slots.some(s=>s.k!=='par'),run:()=>wb.slotsDialog(b)},'-',{label:'Help',icon:'help',key:'F1',run:()=>wb.openHelp(b.type)}];
 }

 // ---- Examples ----
 const example=t=>KitPrograms.list.find(i=>i.id===t.slice(3));
 function drop(i,sheet,[px,py]){const clip=KitPrograms.clip(i),b=clip.blocks[0],ids=wb.insert(sheet,p=>wb.pour(p,clip,sheet,{dx:px-b.x,dy:py-b.y}));if(ids)toast(i.name+' added. Double-click it to see the logic.');}

 // ---- The parts of the window ----
 const V={station:['Practice station','station',''],stconfig:['Config','config','station']},s=wb.std,m=wb.menus;
 const type=t=>({key:t,label:B[t].name==='Text'?'TextBlock':t,art:()=>art(t),type:t,title:B[t].help,help:()=>wb.openHelp(t)}),cat=([c,types])=>({key:c,label:c,art:()=>art('cat'),kids:()=>types.map(type)});
 const WHERE=new Map([...LIB.kit.flatMap(([c,l])=>l.map(t=>[t,['kit',c,t]])),...LIB.control.flatMap(([c,l])=>l.map(t=>[t,['control',c,t]])),...LIB.schedules.map(t=>[t,['schedule',t]]),...LIB.baja.map(t=>[t,['baja',t]])]);
 const T={
  lib:LIB,key:'controls-exchange-kitcontrol-sim-v1',ext:'.kitcontrol.json',top:'station',home:'logic',sheetHome:'stconfig',sheetView:'Wire Sheet',look:{G:15,W:210,exec:''},sorts:true,tabs:[['io','I/O'],['help','Help']],openAtStart:['station','stconfig','logic'],
  empty:()=>({tool:LIB.id,v:1,title:'Practice program',seq:0,blocks:[],links:[]}),fresh:()=>wb.replace('New Program',()=>wb.open(T.empty())),
  node(id){const v=V[id];return v?{kind:'plain',label:v[0],art:slot=>OwnIcons.art(v[1],slot),up:v[2]}:id==='logic'?{kind:'sheet',label:'Logic',art:()=>art('Folder'),up:'stconfig'}:null;},
  kids:n=>({station:['stconfig'],stconfig:['logic']}[n.id]||null),
  openNode(n){if(n.b&&!B[n.b.type].pure){wb.visit(B[n.b.type].plan?'schedule':'props',n.id);return true;}return false;},openBlock(b){if(B[b.type].pure)return false;wb.visit(B[b.type].plan?'schedule':'props',b.id);return true;},
  menu,viewItems,views,typeLabel:b=>B[b.type].label,blockIcon:(b,cls)=>art(b.type,cls),typeIcon:t=>art(t),text,plainSlot:(b,q)=>q.id==='out',
  changed(layout){if(!layout)x.station.load(st.p);},
  opened(keep){if(!keep){x.bench={};x.run=true;x.speed=1;start();}x.station.load(st.p);x.stamp++;loop='';},
  erase(){x.bench={};},
  record:()=>({bench:x.bench,over:x.station.over,clock:x.station.clock,speed:x.speed,run:x.run}),
  restore(t,p){
   const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},good=v=>Number.isFinite(v)||typeof v==='string'&&v.length<=200;
   for(const [k,e]of Object.entries(obj(t.bench)).slice(0,400)){const b=blockOf(p,k);if(b&&B[b.type].reads&&e&&good(e.v)&&(typeof e.v==='string')===(B[b.type].reads==='s'))x.bench[k]={v:e.v,st:Object.hasOwn(KitBench.FLAG,e.st)?e.st:'ok'};}
   for(const [k,o]of Object.entries(obj(t.over)).slice(0,400)){const b=blockOf(p,k),y={};if(!b||!B[b.type].writable)continue;for(const lv of [1,8]){const e=obj(o)[lv];if(e&&good(e.v)&&(typeof e.v==='string')===(B[b.type].writable==='s'))y[lv]={v:e.v,...(lv===8&&Number.isFinite(e.until)?{until:e.until}:{})};}if(Object.keys(y).length)x.station.over[k]=y;}
   if(Number.isFinite(t.clock)&&t.clock>0&&t.clock<4e12)x.station.clock=t.clock;if(SPEEDS.includes(t.speed))x.speed=t.speed;x.run=t.run!==false;
  },
  tick(dt){
   let moved=false;if(x.run){acc=Math.min(acc+dt*x.speed,60);while(acc>=KitEngine.QUANTUM){acc-=KitEngine.QUANTUM;x.station.step();moved=true;}}
   if(kept){kept=false;wb.save();}if(x.station.stuck!==loop){loop=x.station.stuck;status();}return moved;
  },
  status,
  jars:[{id:'kit',label:'kitControl',rows:()=>LIB.kit.map(cat)},{id:'control',label:'control',rows:()=>LIB.control.map(cat)},{id:'schedule',label:'schedule',rows:()=>LIB.schedules.map(type)},{id:'baja',label:'baja',rows:()=>LIB.baja.map(type)},
   {id:'examples',label:'Examples',rows:()=>KitPrograms.list.map(i=>({key:i.id,label:i.name,art:()=>art('example'),type:'ex:'+i.id,title:i.help,menu:()=>[{label:'Add To Wire Sheet',run:()=>drop(i,st.view==='sheet'?st.sheet:'logic',[30,30+wb.sheetBlocks(st.sheet).length*60])},{label:'About',icon:'help',run:()=>Wb.say(i.name,i.help)}]}))}],
  refused:(t,sheet)=>SimEngine.placement(LIB,st.p,'Folder',sheet),tall:()=>5,drop:(t,sheet,at)=>drop(example(t),sheet,at),
  tools:[s.back,s.forward,s.up,s.home,s.refresh,null,s.fresh,s.open,s.save,null,s.cut,s.copy,s.paste,s.duplicate,s.delete,s.undo,s.redo,null,s.unlink,null,s.zoomin,s.zoomout,s.zoom,s.overview],
  menubar:[['File',m.file],['Edit',m.edit],['Search',m.search],['Tools',()=>['Options','-','Alarm Portal','Certificate Management','Color Chooser','Lexicon Tool','Resource Estimator','Todo List'].map(t=>t==='-'?t:plain(t))],
   ['Window',()=>[{label:'Side Bars',sub:[{label:'Nav',checked:st.panes.nav,run:()=>wb.togglePane('nav')},{label:'Palette',checked:st.panes.palette,run:()=>wb.togglePane('palette')},{label:'Simulator',checked:st.panes.practice,run:()=>wb.togglePane('practice')}]},...m.window().slice(3)]],['Wire Sheet',m.sheet,()=>st.view==='sheet'],
   ['Help',()=>[{label:'Help Contents',icon:'help',key:'F1',run:()=>wb.openHelp('')},...KitHelp.topics.slice(0,5).map(([id,l])=>({label:l,run:()=>wb.openHelp('#'+id)}))]]],
  findHint:'Try loop, tstat or schedule.',
  find(push){
   for(const [t,way]of WHERE)push(t==='TextBlock'?'TextBlock':t,()=>art(t),{kit:'kitControl, '+way[1],control:'control, '+way[1],schedule:'schedule',baja:'baja'}[way[0]],()=>{wb.openPalette(...way);wb.openHelp(t);},{also:B[t].label+' '+(KitHelp.words[t]||'')});
   for(const i of KitPrograms.list)push(i.name,()=>art('example'),'Examples',()=>{wb.openPalette('examples',i.id);if(Wb.small())wb.phone('palette');},{also:i.help,rank:0.3});
   for(const [id,l]of KitHelp.topics)push(l,()=>icon('help'),'Help',()=>wb.openHelp('#'+id),{also:KitHelp.words['#'+id]||'',rank:0.5});
  },
  side:()=>pane.render(),sideLive:()=>pane.tick()
 };
 function status(){const e=Wb.$('state'),bad=x.station?.stuck;e.parentElement.hidden=!bad;e.className='out';e.replaceChildren(bad?'These blocks feed each other without an end: '+bad+'. Remove one link, or put a BooleanDelay in the loop.':'');}
 const run={pause:'Pause the station',start:'Run the station',on:()=>x.run,toggle(){x.run=!x.run;wb.save();},speed:()=>x.speed,pick(n){x.speed=n;x.run=true;wb.save();},clock:()=>x.station.clock,async setClock(){const at=await x.clockDialog();if(at!==null){x.station.setClock(at);wb.save();wb.tick();}}};
 const pane=WbSide(wb,{lib:LIB,run,help:KitHelp,runExample:KitHelp.runExample,cellText:KitHelp.cellText,tabs:{io:{key:()=>io.key(),make:()=>io.make()}}}),io=KitSide(wb,x,pane);pane.start();
 return T;
});

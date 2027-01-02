// Everything the middle of the page shows besides the wire sheet: property sheets, the Point Manager, Terminal Assignment and the notes about parts that aren't simulated.
const IrmViews=(()=>{
 const S=IrmStation,{number,showParam,show,slotOf,options,blockOf}=SimEngine;
 let x,h,$,live=[],fields=[],apply=null,draft=false,shown='';
 const flipped=new Set(),valid=v=>v!==null&&v!==undefined&&!Number.isNaN(v);
 const start=ctx=>{x=ctx;h=x.h;$=x.$;};

 // ---- Pieces ----
 // One editor for a setting: a list, a text or a number that also takes nan and inf.
 function field(s,value,p,id){
  if(s.t==='b'){const input=h('select',{id},h('option',{value:'0'},s.text?.[0]||'false'),h('option',{value:'1'},s.text?.[1]||'true'),s.nan?h('option',{value:''},'nan'):null);input.value=value===null||value===undefined?(s.nan?'':'0'):value?'1':'0';const el=h('span',{class:'flag'},input),say=()=>{el.dataset.on=String(input.value==='1');};say();input.addEventListener('input',say);return {el,input,read:()=>input.value===''?null:+input.value};}
  if(s.t==='e'){const opts=s.list||options(s,p);if(opts.length){const input=h('select',{id},opts.map(([n,l])=>h('option',{value:String(n)},l)));input.value=String(value??opts[0][0]);if(input.selectedIndex<0)input.selectedIndex=0;return {el:input,input,read:()=>+input.value};}}
  if(s.t==='s'){const input=h('input',{type:'text',id,maxlength:s.max||200,autocomplete:'off'});input.value=value||'';return {el:input,input,read:()=>input.value.trim()};}
  const input=h('input',{type:'text',id,autocomplete:'off',spellcheck:'false',class:'num'});input.value=value===null||value===undefined?'nan':value===Infinity?'+inf':value===-Infinity?'-inf':String(value);
  const read=()=>{
   const t=input.value.trim().toLowerCase().replace(',','.');let v;if(t===''||t==='nan'||t==='null')v=null;else if(/^\+?inf$/.test(t))v=Infinity;else if(t==='-inf')v=-Infinity;else v=Number(t);
   const low=s.min??(s.unit==='s'?0:undefined),range=v!==null&&((low!==undefined&&v<low)||(s.max!==undefined&&v>s.max)),bad=Number.isNaN(v)||range||(!s.free&&v!==null&&!Number.isFinite(v)&&v!==s.def)||(!s.free&&v===null&&!s.nan);input.setAttribute('aria-invalid',String(bad));
   if(bad){input.focus();x.toast(range?s.label+(s.max===undefined?' takes '+low+' or more.':low===undefined?' takes '+s.max+' or less.':' takes '+low+' to '+s.max+'.'):s.label+' needs a number'+(s.nan?', or nan for no value.':'.'),true);return undefined;}return v;};
  return {el:h('span',{class:'with-unit'},input,s.unit?h('span',{class:'dim'},s.unit):null),input,read};
 }
 const cube=()=>x.icon('cube'),dash=t=>h('i',{class:'dash t-'+t});
 // A read-only box. A function gives a live value.
 const ro=(value,cls='')=>{const e=h('span',{class:'ro '+cls});if(typeof value==='function')live.push([e,value]);else e.textContent=value;return e;};
 // A yes/no value with the red or green dot in front.
 const dot=(good,text)=>{const e=h('span',{class:'ro dot'});live.push([e,()=>{const on=good();if(e.dataset.on!==String(on))e.dataset.on=on;return text(on);}]);return e;};
 const row=(art,label,value,{note,cls='',id}={})=>h('div',{class:'pr '+cls},h('span',{class:'tw'}),art,h(id?'label':'span',{for:id,class:'pl'},label),h('div',{class:'pv'},value,note?h('span',{class:'dim'},note):null));
 const top=(art,name,type)=>h('div',{class:'pr top'},art,h('b',{},name),h('span',{class:'dim'},'('+type+')'));
 // The longest name in a list of rows decides where the values start.
 const line=box=>{if(!box?.offsetWidth)return;box.style.setProperty('--names','max-content');box.style.setProperty('--names',Math.ceil(Math.max(0,...[...box.children].map(r=>(r.classList.contains('group')?r.firstElementChild:r).querySelector(':scope>.pl')?.getBoundingClientRect().width||0)))+'px');};
 // A row that opens and closes, with its value repeated on the right.
 function group(key,art,label,value,kids,open=true){
  const now=()=>flipped.has(key)?!open:open,body=h('div',{class:'kids'},kids),tw=h('button',{type:'button',class:'tw','aria-label':label+' details'}),head=h('div',{class:'pr grp'},tw,art,h('span',{class:'pl'},label),h('div',{class:'pv'},value)),set=()=>{body.hidden=!now();tw.setAttribute('aria-expanded',String(now()));line(body);};
  head.addEventListener('click',e=>{if(e.target.closest('a,select,input,.link-to'))return;if(flipped.has(key))flipped.delete(key);else flipped.add(key);set();});set();return h('div',{class:'group'},head,body);
 }
 const later=(key,label,value,text='Not simulated.',art=cube())=>group(key,art,label,h('span',{},value||label),[h('p',{class:'dim'},text)],false);
 const touch=()=>{draft=true;const b=$('prop-save');if(b)b.disabled=false;};
 const use=(key,f)=>{fields.push([key,f]);f.input.addEventListener('input',touch);f.input.addEventListener('change',touch);return f.el;};
 const input=(key,s,value,p={})=>use(key,field({label:key,...s},value,p,'f-'+key));
 // The body of a property sheet and its Refresh and Save buttons.
 function sheet(list,onSave,extra=[]){
  apply=onSave;const body=h('div',{class:'prop-body'},list);body.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&draft)save();});
  return [body,h('div',{class:'prop-bar'},h('button',{type:'button',onclick:()=>{draft=false;render(true);}},x.icon('refresh'),'Refresh'),onSave?h('button',{type:'button',id:'prop-save',disabled:!draft,onclick:save},x.icon('save'),'Save'):null,...extra)];
 }
 function save(){
  if(!apply)return true;const next={};for(const [key,f]of fields){const v=f.read();if(v===undefined)return false;next[key]=v;}
  draft=false;const ok=apply(next)!==false;if(!ok)draft=true;else render(true);return ok;
 }

 // ---- Property sheet of a block ----
 const facets=(s,p)=>s.t==='e'?'range={'+options(s,p).map(([n,l])=>l+'='+n).join(',')+'},default='+showParam(s,s.def,p):s.t==='b'?'trueText='+(s.text?.[1]||'true')+',falseText='+(s.text?.[0]||'false')+',default='+showParam(s,s.def,p):'min='+(s.min??(s.unit==='s'?'0.0':'-inf'))+',max='+(s.max??'+inf')+',default='+number(s.def,s.dec??2);
 const flash=b=>(b.name===x.def(b).name?0:b.name.length)+(b.note||'').length+(b.expose||[]).reduce((n,e)=>n+e[2].length,0);
 function links(b,s){return x.st.p.links.filter(l=>s.k==='in'?l.to[0]===b.id&&l.to[1]===s.id:l.from[0]===b.id&&l.from[1]===s.id).map(l=>{const o=blockOf(x.st.p,(s.k==='in'?l.from:l.to)[0]);return h('button',{type:'button',class:'link-to',onclick:()=>x.show(o.sheet,o.id)},(s.k==='in'?'from ':'to ')+o.name);});}
 // Only pins the selected controller has, with the terminal that uses each one.
 function pins(b,s,p){
  const m=IrmModels.of(x.st.p.model),by=new Map(x.st.p.blocks.filter(o=>o!==b&&x.LIB.PINS[o.type]).map(o=>[x.LIB.pinName(o.type,x.get(o,'pin')),o.name]));
  return {...s,list:options(s,p).filter(([n,l])=>!n||m.has(l)||n===p.pin).map(([n,l])=>[n,l+(n&&!m.has(l)?' (not on '+m.label+')':by.has(l)?' ('+by.get(l)+')':'')])};
 }
 function blockPage(b){
  const d=x.def(b),p=x.params(b),fault=x.st.faults.get(b.id),list=[top(x.blockIcon(b),b.name,d.label)],pars=d.slots.filter(s=>s.k==='par'&&(!s.old||Object.hasOwn(b.params,s.id))&&(!s.when||s.when(p))),io=x.LIB.PINS[b.type]||b.type==='FlowSensor'||b.type==='ActuatorPositionFeedback'||b.type==='ServicePinTerminal';
  const text=s=>()=>{const c=x.ctl.cells.get(b.id);return show(s,s.k==='out'?x.ctl.output(b.id,s.id):x.ctl.input(b.id,s.id),c?x.ctl.params(c):p);};
  if(io)list.push(row(cube(),'Fault Cause',ro(fault||'',fault?'bad-text':'')));
  if(b.exec)list.push(row(cube(),'Execution',ro(String(b.exec),'short')));
  list.push(row(cube(),'Function Block Name/Annotation/Composite Flash Memory Usage',ro(String(flash(b)),'short'),{note:'B [0 - 900]'}));
  const about=pars.find(s=>s.id==='description');if(about){const f=field(about,p.description,p,'f-description');use('description',f);list.push(row(cube(),about.label,f.el,{id:'f-description'}));}
  for(const s of d.slots.filter(s=>s.k!=='par'))list.push(row(s.plain&&!s.tone?cube():dash(s.tone||s.t),s.label,[ro(text(s)),...links(b,s)]));
  const editor=(s,label=s.label)=>{const f=field({...(s.id==='pin'?pins(b,s,p):s),label:s.label},p[s.id],p,'f-'+s.id);use(s.id,f);return {f,line:row(cube(),label,f.el,{id:'f-'+s.id,note:s.unit&&s.unit!=='%'||s.max!==undefined?'['+(s.min??'0.0')+' - '+(s.max??'+inf')+']':''})};};
  const by=new Map();for(const s of pars)if(s.group)by.set(s.group,[...(by.get(s.group)||[]),s]);
  for(const s of pars){
   if(s===about)continue;
   if(s.quiet){list.push(s.id==='oid'?later(b.type+s.id,s.label,String(b.oid),'The number of the '+S.objectOf(b).type+' object on the network. This simulator hands them out in order.',x.icon('gear')):later(b.type+s.id,s.label,s.def,'This setting has no effect in the simulator.',x.icon('gear')));continue;}
   if(s.fixed){list.push(row(cube(),s.label,ro(showParam(s,p[s.id],p))));continue;}
   if(s.group){if(by.get(s.group)?.[0]===s)list.push(group(b.type+s.group,x.icon('gear'),s.group,h('span',{},s.group),by.get(s.group).map(o=>editor(o).line)));continue;}
   if(s.id==='pin'||s.t==='s'){list.push(editor(s).line);continue;}
   const {f,line}=editor(s),now=h('span',{},showParam(s,p[s.id],p)),say=()=>{const v=f.input.value;now.textContent=f.input.tagName==='SELECT'?f.input.selectedOptions[0]?.textContent||'':v+(s.unit?' '+s.unit:'');},fact=ro(facets(s,p),'facets');fact.title=fact.textContent;f.input.addEventListener('input',say);
   list.push(group(b.type+s.id,x.icon('gear'),s.label,now,[row(cube(),'Value Facets',fact),row(cube(),'Master Sync Enabled',h('span',{class:'ro dot','data-on':'true',title:'Master Sync isn’t simulated.'},'true')),line]));
   // The choices of some settings depend on another one, such as the characteristic of a UIO terminal.
   if(s.resets)f.input.addEventListener('change',()=>{const k=fields.findIndex(([id])=>id===s.resets),to=slotOf(d,s.resets),next={...p,[s.id]:f.read()},opts=options(to,next),fresh=field(to,opts.find(([n])=>n>=0)?.[0]??opts[0][0],next,'f-'+to.id);fresh.input.addEventListener('input',touch);fresh.input.addEventListener('input',()=>fresh.input.closest('.group').querySelector('.grp .pv').replaceChildren(fresh.input.selectedOptions[0].textContent));fields[k][1].el.replaceWith(fresh.el);fields[k]=[to.id,fresh];fresh.input.closest('.group').querySelector('.grp .pv').replaceChildren(fresh.input.selectedOptions[0].textContent);fresh.input.closest('.group').querySelector('.facets').textContent=facets(to,next);});
  }
  if(d.folder){const all=x.st.p.blocks.filter(o=>o.sheet===b.id);list.push(row(cube(),'SubFolder Count',ro(String(all.filter(o=>x.def(o).sub).length),'short')),row(cube(),'Function Block Count',ro(String(all.filter(o=>!x.def(o).folder&&!x.def(o).textBlock).length),'short')));}
  if(d.folder)for(const [art,label,value,go]of sheetList(b.id))list.push(h('div',{class:'pr'},h('span',{class:'tw'}),art,h('button',{type:'button',class:'pl link-to',onclick:go},label),h('div',{class:'pv'},value)));
  if(!io&&!d.folder&&b.type!=='RefOut')list.push(later(b.type+'save','Out Save','Out Save Fields',/^Bacnet\w+Value$/.test(b.type)?'After a restart this block keeps the last written value.':'Out Save isn’t simulated. After a restart the outputs start over.',x.icon('gear')));
  return sheet(list,pars.some(s=>!s.fixed&&!s.quiet)?next=>{const ok=x.edit(q=>{const at=blockOf(q,b.id);for(const [id,v]of Object.entries(next)){if(v===slotOf(d,id).def)delete at.params[id];else at.params[id]=v;}});if(ok)x.toast('Saved.'+(x.inSync()?'':' Teach the program to use it in the controller.'));return ok;}:null);
 }

 // ---- Control Manager ----
 const size=kb=>kb>=1024?(kb/1024).toFixed(2)+' MB':kb+' KB';
 // Three lamps, the lit one says how full the memory is.
 const lamps=share=>{const at=share>0.9?0:share>0.8?1:2;return h('span',{class:'lamps','aria-hidden':'true'},[0,1,2].map(k=>h('i',{class:k===at?'on-'+['bad','warn','good'][at]:''})));};
 function sync(){const p=x.st.p.blocks.length,c=x.ctl.program.blocks.length;return !p&&!c?'Controller and Project empty':!c?'Controller is empty':!p?'Project is empty':x.inSync()?'In Sync':'Project has modifications';}
 const compatible=()=>![...x.st.faults.values()].some(why=>/ has no /.test(why));
 function managerPage(){
  const {st}=x,p=st.p,m=IrmModels.of(p.model),folders=4+p.blocks.filter(b=>x.def(b).folder&&!x.def(b).sub).length,share=folders*8/m.memory,names=p.blocks.reduce((n,b)=>n+flash(b),0),count=(label,n)=>row(cube(),label,ro(String(n),'short')),fixed=(label,value,note)=>row(cube(),label,ro(value),{note});
  const text=(key,label,max)=>row(cube(),label,input(key,{t:'s',max,label},p[key]||''),{id:'f-'+key}),modelBox=h('select',{id:'f-model'},x.LIB.models.map(o=>h('option',{value:o.id},o.id))),about=h('span',{class:'dim'},m.unsure?'':m.about);modelBox.value=p.model;
  modelBox.addEventListener('change',()=>{const o=IrmModels.of(modelBox.value);about.textContent=o.unsure?'':o.about;});use('model',{el:modelBox,input:modelBox,read:()=>modelBox.value});
  const teaching=h('select',{id:'f-teach'},h('option',{value:'demand'},'On Demand'),h('option',{value:'immediate'},'Immediate'));teaching.value=p.teach||'demand';use('teach',{el:teaching,input:teaching,read:()=>teaching.value});
  return sheet([top(x.icon('manager'),'Control Manager','Irm Control Manager'),text('author','Author',60),text('description','Description',200),row(cube(),'Device Model Name',[modelBox,about],{id:'f-model'}),text('appType','Application Type',60),
   group('m-details',cube(),'Application Details',h('span',{},'Application Details'),[row(cube(),'Program Name',input('title',{t:'s',max:80,label:'Program Name'},p.title),{id:'f-title'})],false),
   fixed('Function Block Family','IrmControl'),fixed('Function Block Version','2.0.0.0'),count('Number Of Folders',folders),count('Number Of Function Blocks',p.blocks.filter(b=>!x.def(b).folder&&!x.def(b).textBlock).length),count('Number Of Links',p.links.length),count('Number Of Out Save Enabled Properties',0),
   h('div',{class:'pr mem'},h('span',{class:'tw'}),cube(),h('span',{class:'pl'},'Memory Usage'),h('div',{class:'pv'},h('span',{},'DDC Memory:'),lamps(share),h('span',{},Math.round(share*100)+'% of '+size(m.memory)),h('span',{},'Function Block Name/IRM Folder Name/Annotation/ SubFolder Count/Composite Flash Memory Usage:'),lamps(names/65536),h('span',{},(names/1024).toFixed(1)+' KB Consumed'))),
   row(cube(),'Wizard Meta Data Memory Consumption',ro('0.00','short'),{note:'%'}),later('m-flash','Flash Memory Exceeded FBs & IRM Folders','',p.blocks.some(b=>flash(b)>900)?'':'None.'),
   fixed('Controller Hardware Features',m.about,m.unsure?'Honeywell’s public sheets don’t list this model. It works like the RS4N here.':''),row(cube(),'Hardware Compatibility',dot(compatible,on=>on?'Yes':'No')),
   fixed('Controller Connection','Bacnet'),row(cube(),'Teaching Mode',teaching,{id:'f-teach'}),fixed('Measurement Type','Imperial'),fixed('Air Flow Unit','Cubic Feet Per Minute'),fixed('Drop Of Bacnet Output','Create Ref Output'),fixed('Drop Of Bacnet Value','Create Ref Input'),
   row(cube(),'Is Synchronized',dot(x.inSync,on=>on?'Yes':'No')),fixed('Synchronization Status',sync),fixed('Last Program Change',()=>st.changedAt?x.stamp(st.changedAt):''),fixed('Last Commissioned',()=>st.taughtAt?x.stamp(st.taughtAt):x.ctl.program.blocks.length?'Earlier visit':''),
   later('m-sylk','Sylk Details'),later('m-modbus','Modbus Details'),later('m-sensor','Custom Sensor Config Details'),later('m-dst','Day Light Savings','Daylight Saving Settings'),later('m-config','Application Details Config','General application'),later('m-balance','Global Balancing Object')],
   next=>{
    const before=p.model;let result={moved:[],lost:[]};
    const ok=x.edit(q=>{for(const key of ['author','description','appType'])if(next[key])q[key]=next[key];else delete q[key];q.title=next.title||q.title;if(next.teach==='immediate')q.teach='immediate';else delete q.teach;if(next.model!==q.model){q.model=next.model;result=IrmModels.migrate(q);}});
    if(ok&&next.model!==before)modelChanged(result);else if(ok)x.toast('Saved.');return ok;
   });
 }
 function modelChanged({moved,lost}){
  const m=IrmModels.of(x.st.p.model),preset=IrmModels.presetFor(m.id),empty=!x.st.p.blocks.some(b=>b.sheet==='io');
  if(empty){x.toast('Device Model Name is '+m.id+'.'+(preset?' Now drag '+preset.label+' from the palette onto On board IO.':''));return;}
  if(!moved.length&&!lost.length){x.toast('Device Model Name is '+m.id+'. Every terminal fits.');return;}
  x.dialog({title:'Migrate Onboard Io',body:[h('p',{},'Device Model Name is now '+m.id+'.'),moved.length?h('p',{},'Moved: '+moved.join(', ')+'.'):null,lost.length?h('p',{},m.id+' has no free terminal for: '+lost.join(', ')+'. They stay on On board IO without a pin.'):null].filter(Boolean),buttons:[['OK',true]]});
 }

 // ---- The controller and the IRM Program ----
 function devicePage(){
  const {st,ctl}=x,p=st.p,m=IrmModels.of((ctl.program.blocks.length&&ctl.program.model)||p.model),name=p.device||'IRM_1',text=(label,value,note)=>row(cube(),label,ro(value),{note}),flag=(label,on,yes='true',no='false')=>row(cube(),label,h('span',{class:'ro dot','data-on':String(on)},on?yes:no));
  const has=IrmMenus.deviceOf(p.model),cut=has.findIndex(d=>d.id==='config')+1,link=d=>h('div',{class:'pr'},h('span',{class:'tw'}),x.artOf(d),h('button',{type:'button',class:'pl link-to',onclick:()=>d.id==='points'?x.visit('points',''):x.visit('note',d.id)},d.label),h('div',{class:'pv'},h('span',{},d.type)));
  return sheet([top(x.icon('device'),name,'Irm Bacnet Device'),text('Status','{ok}'),flag('Enabled',true),text('Fault Cause',''),
   group('d-health',cube(),'Health',h('span',{},'Ok'),[text('Running For',()=>x.duration(ctl.time)),text('Periodic Cycles',()=>String(ctl.tick)),text('Controller Clock',()=>x.stamp(ctl.clock))],false),
   ...has.slice(0,cut).map(link),
   flag('Use Cov',false),row(cube(),'Device Label',input('device',{t:'s',max:40,label:'Device Label'},name),{id:'f-device'}),text('Irm Family','IrmControl 2.0.0.0'),text('Irm Program Name','IRM Program'),text('Irm Application Type',p.appType||''),
   flag('Communication Status',true,'Online'),text('Irm Synch Status',sync),text('Irm Last Change',()=>st.changedAt?x.stamp(st.changedAt):''),text('Irm Master Sync','None'),text('Application Status',()=>ctl.program.blocks.length?'Application teach is success and running':'No application in the controller'),text('Device Model Name',m.id,m.unsure?'':m.about),
   ...has.slice(cut).map(link),h('div',{class:'pr'},h('span',{class:'tw'}),x.icon('program'),h('button',{type:'button',class:'pl link-to',onclick:()=>x.show('program')},'IRM Program'),h('div',{class:'pv'},h('span',{},'Irm Program')))],
   next=>x.edit(q=>{if(next.device&&next.device!=='IRM_1')q.device=next.device;else delete q.device;}));
 }
 function programPage(){
  const p=x.st.p;return sheet([top(x.icon('program'),'IRM Program','Irm Program'),row(cube(),'Program Name',input('title',{t:'s',max:80,label:'Program Name'},p.title),{id:'f-title'}),
   h('div',{class:'pr'},h('span',{class:'tw'}),x.icon('manager'),h('button',{type:'button',class:'pl link-to',onclick:()=>x.visit('prop','manager')},'Control Manager'),h('div',{class:'pv'},h('span',{},'Irm Control Manager'))),
   ...x.LIB.sheets.map(s=>h('div',{class:'pr'},h('span',{class:'tw'}),x.icon('folder'),h('button',{type:'button',class:'pl link-to',onclick:()=>x.show(s.id)},s.label),h('div',{class:'pv'},h('span',{},'Irm Folder')))) ],next=>x.edit(q=>{q.title=next.title||q.title;}));
 }
 // Sheets, point folders and the Points folder: what is in them.
 function listPage(id,name,type,list){
  return sheet([top(x.icon(type==='Irm Folder'?'folder':'pfolder'),name,type),...list.map(([art,label,value,go])=>h('div',{class:'pr'},h('span',{class:'tw'}),art,h('button',{type:'button',class:'pl link-to',onclick:go},label),h('div',{class:'pv'},value))),list.length?null:h('p',{class:'about dim'},'Nothing in here yet.')].filter(Boolean),null);
 }
 const sheetList=id=>x.st.p.blocks.filter(b=>b.sheet===id&&!x.def(b).textBlock).sort((a,b)=>(a.exec||0)-(b.exec||0)||a.name.localeCompare(b.name,'en',{numeric:true})).map(b=>[x.blockIcon(b),b.name,[h('span',{},x.def(b).label),b.exec?h('span',{class:'dim'},'Execution '+b.exec):null],()=>x.visit('prop',b.id)]);
 const pointList=folder=>S.inFolder(x.st.p,folder).map(p=>p.kind==='folder'?[x.icon('pfolder'),p.name,h('span',{},'Bacnet Point Folder'),()=>x.visit('points',p.id)]:[x.badge(p.t.toUpperCase()),p.name,ro(()=>x.station.text(p),'plain'),()=>x.visit('prop',p.id)]);
 function notePage(id){
  if(id==='notify')return sheet([top(x.icon('bell'),'Notification classes','Bacnet Notification Class'),h('p',{class:'about'},'The controller has four notification classes. Each one sets the priority of an alarm, whether someone must acknowledge it and who gets it.'),h('p',{class:'about dim'},'Alarm routing isn’t simulated. The Alarm block in DataFunction does run.')],null);
  const d=IrmMenus.noteOf(id);return sheet([top(x.artOf(d),d.label,d.type),h('p',{class:'about'},d.note),h('p',{class:'about dim'},'Not simulated. Points, IRM Program and Control Manager work.')],null);
 }

 // ---- Terminal Assignment View ----
 function terminalsPage(){
  const {st,LIB}=x,m=IrmModels.of(st.p.model),kinds=Object.entries(m.pins).filter(([k])=>k!=='AC'),io=st.p.blocks.filter(b=>LIB.PINS[b.type]),pinOf=b=>LIB.pinName(b.type,x.get(b,'pin'));
  const body=kinds.flatMap(([k,n])=>Array.from({length:n},(_,i)=>k+'-'+(i+1))).map(pin=>{
   const box=h('select',{'aria-label':'Point on '+pin},h('option',{value:''},'Unassigned'),io.filter(b=>LIB.PINS[b.type].includes(pin)).map(b=>h('option',{value:b.id},b.name+(pinOf(b)&&pinOf(b)!==pin?' ('+pinOf(b)+')':''))));const now=io.find(b=>pinOf(b)===pin);box.value=now?.id||'';
   box.addEventListener('change',()=>x.edit(q=>{const put=(id,to)=>{const b=id&&blockOf(q,id);if(!b)return;const at=LIB.PINS[b.type].indexOf(to)+1;if(at)b.params.pin=at;else delete b.params.pin;},next=box.value&&blockOf(q,box.value),old=next?LIB.pinName(next.type,next.params.pin||0):'';put(box.value,pin);if(now)put(now.id,old);}));
   return h('tr',{},h('th',{scope:'row'},pin),h('td',{},box),h('td',{},now?x.def(now).label:''),h('td',{},now?ro(()=>show(slotOf(x.def(now),'out'),x.ctl.output(now.id,'out')),'plain'):''));
  }),free=io.filter(b=>!m.has(pinOf(b)));
  return sheet([top(x.icon('device'),m.id,m.about||'No terminals'),body.length?h('table',{class:'mgr'},h('thead',{},h('tr',{},['Terminal','Assigned To','Type','Out'].map(t=>h('th',{scope:'col'},t)))),h('tbody',{},body)):h('p',{class:'about'},m.id==='Unknown'?'Pick a Device Model Name in Control Manager first.':'This controller has no terminals of its own.'),
   free.length?h('p',{class:'about'},h('b',{},'Without a terminal: '),free.map(b=>b.name).join(', ')):null].filter(Boolean),null,[h('button',{type:'button',onclick:()=>x.show('io')},x.icon('folder'),'On board IO')]);
 }

 // ---- Points: the Hon Bacnet Point Manager ----
 const mgr={found:null,job:0,at:0,pick:new Set(),sel:new Set(),open:new Set(),last:'',tools:[]};
 function forget(){mgr.found=null;clearInterval(mgr.job);mgr.job=0;mgr.pick.clear();mgr.sel.clear();mgr.open.clear();}
 function discover(){
  clearInterval(mgr.job);mgr.found=[];mgr.pick.clear();mgr.at=0;const all=S.discover(x.ctl),total=Math.max(1,all.length);
  mgr.job=setInterval(()=>{mgr.at=Math.min(1,mgr.at+0.12);mgr.found=all.slice(0,Math.floor(mgr.at*total));if(mgr.at>=1){mgr.found=all;clearInterval(mgr.job);mgr.job=0;x.toast(all.length?plural(all.length,'BACnet object')+' found in '+x.device()+'.':'Discover found no BACnet objects.');}if(x.st.view==='points')render(true);},90);render(true);
 }
 const plural=(n,word)=>n+' '+word+(n===1?'':'s');
 const known=(object,prop)=>S.points(x.st.p).some(p=>p.object===object&&p.prop===prop);
 // The lines of the Discovered table: an object, and its Out Of Service property when it is opened.
 const lines=()=>(mgr.found||[]).flatMap(o=>[{...o,prop:'presentValue',key:o.object+'/presentValue'},...(mgr.open.has(o.object)?[{...o,prop:'outOfService',t:'b',child:true,key:o.object+'/outOfService',name:o.name+'_OutOfService'}]:[])]);
 const asPoint=(o,folder)=>({name:o.name,folder,object:o.object,prop:o.prop,t:o.t,w:o.prop==='outOfService'||S.TYPE[o.type].role!=='input'?1:0,...(o.description?{description:o.description}:{})});
 function table(name,heads,rows,set,empty){
  const body=h('tbody',{},rows.map(r=>{
   const tr=h('tr',{tabindex:'-1','aria-selected':String(set.has(r.key)),'data-key':r.key,class:r.cls||null},r.cells.map((c,k)=>h('td',{},c)));
   tr.addEventListener('click',e=>{if(e.target.closest('button'))return;pick(set,rows,r.key,e);});tr.addEventListener('dblclick',()=>r.open?.());
   if(r.menu)tr.addEventListener('contextmenu',e=>{e.preventDefault();if(!set.has(r.key)){set.clear();set.add(r.key);render(true);}r.menu(e.clientX,e.clientY);});
   tr.addEventListener('keydown',e=>{const all=[...body.children],k=all.indexOf(tr),to={ArrowDown:k+1,ArrowUp:k-1,Home:0,End:all.length-1}[e.key];if(e.target!==tr)return;
    if(to!==undefined){e.preventDefault();const next=all[Math.max(0,Math.min(all.length-1,to))];next.focus();}else if(e.key===' '){e.preventDefault();pick(set,rows,r.key,{ctrlKey:true});}else if(e.key==='Enter'){e.preventDefault();r.open?.();}
    else if(e.key==='Delete'&&set===mgr.sel){e.preventDefault();x.removePoints(chosen(r.key));}
    else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='a'){e.preventDefault();e.stopPropagation();for(const o of rows)set.add(o.key);render(true);}
    else if(r.menu&&(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey))){e.preventDefault();const b=tr.getBoundingClientRect();if(!set.has(r.key)){set.clear();set.add(r.key);}r.menu(b.left+40,b.bottom);}});return tr;}));
  const first=[...body.children].find(t=>t.dataset.key===mgr.last)||body.children[0];if(first)first.tabIndex=0;
  return h('section',{class:'mgr-pane'},h('div',{class:'mgr-head'},h('h3',{},name),h('span',{class:'dim'},plural(rows.length,'object'))),h('div',{class:'mgr-scroll'},h('table',{class:'mgr rows',role:'grid','aria-label':name,'aria-multiselectable':'true'},h('thead',{},h('tr',{},heads.map(t=>h('th',{scope:'col'},t)))),body),rows.length?null:h('p',{class:'about dim'},empty)));
 }
 // The points a menu acts on: all selected ones when the clicked point is one of them.
 const chosen=id=>x.st.view==='points'&&mgr.sel.has(id)?[...mgr.sel]:[id];
 function pick(set,rows,key,e){
  if(e.shiftKey&&rows.some(r=>r.key===mgr.last)){const [a,b]=[rows.findIndex(r=>r.key===mgr.last),rows.findIndex(r=>r.key===key)].sort((p,q)=>p-q);for(let k=a;k<=b;k++)set.add(rows[k].key);}
  else if(e.ctrlKey||e.metaKey||e.pointerType==='touch'||matchMedia('(pointer:coarse)').matches){if(set.has(key))set.delete(key);else set.add(key);mgr.last=key;}
  else{set.clear();set.add(key);mgr.last=key;}
  render(true);[...$('prop').querySelectorAll('tr[data-key]')].find(t=>t.dataset.key===key)?.focus({preventScroll:true});
 }
 function pointsPage(folder){
  const {st}=x,list=S.inFolder(st.p,folder).sort((a,b)=>(a.kind==='folder'?0:1)-(b.kind==='folder'?0:1));
  for(const id of [...mgr.sel])if(!list.some(p=>p.id===id))mgr.sel.delete(id);
  const db=list.map(p=>p.kind==='folder'?{key:p.id,open:()=>x.visit('points',p.id),menu:(a,b)=>x.menuOf(p.id,a,b),cells:[h('span',{class:'cell'},x.icon('pfolder'),p.name),'BacnetPointFolder:'+p.name,'','','','','',p.description||'-']}
   :{key:p.id,open:()=>x.visit('prop',p.id),menu:(a,b)=>x.menuOf(p.id,a,b),cells:[h('span',{class:'cell'},x.badge(p.t.toUpperCase()),p.name),ro(()=>x.station.text(p),'plain'),p.object,S.PROPS[p.prop],'',ro(()=>x.station.read(p).ok?'ok':'fault','plain'),ro(()=>!p.w?'readonly':!x.station.read(p).ok?'fault':'ok','plain'),p.description||'']});
  const found=lines(),waiting=st.p.blocks.filter(b=>S.OBJECTS[b.type]&&!x.ctl.program.blocks.some(o=>o.id===b.id)).length;
  const rows=found.map(o=>({key:o.key,cls:known(o.object,o.prop)?'known':'',open:()=>addDialog([o]),cells:[h('span',{class:'cell'+(o.child?' child':'')},o.child?null:h('button',{type:'button',class:'tw','aria-expanded':String(mgr.open.has(o.object)),'aria-label':'Properties of '+o.name,onclick:()=>{if(mgr.open.has(o.object))mgr.open.delete(o.object);else mgr.open.add(o.object);render(true);}}),x.badge(o.t.toUpperCase()),o.child?'Out Of Service':o.name),o.object,S.PROPS[o.prop],'',ro(()=>{const r=x.station.read(o);return r.v===null?'-':o.t==='b'?(r.v?'true':'false'):number(r.v,o.t==='e'?0:2);},'plain'),o.description]}));
  const pickable=found.filter(o=>mgr.pick.has(o.key)),points=list.filter(p=>mgr.sel.has(p.id)),one=points.length===1&&points[0].kind!=='folder'&&pickable.length===1;
  apply=null;const body=h('div',{class:'mgr-body'+(mgr.found?' two':'')},
   mgr.found?h('div',{class:'job'},h('span',{},'Bacnet Discover Points'),h('progress',{max:1,value:mgr.job?mgr.at:1,'aria-label':'Discover progress'}),h('span',{class:'dim'},mgr.job?'':'Success')):null,
   mgr.found?table('Discovered',['Object Name','Object ID','Property ID','Index','Value','Description'],rows,mgr.pick,mgr.job?'':!x.ctl.program.blocks.length?'The controller has no program yet. Right-click IRM Program and choose Actions, Teach To Controller. Then press Discover again.':'This controller’s program has no BACnet objects.'+(waiting?' '+plural(waiting,'BACnet block')+' on your wire sheet '+(waiting===1?'isn’t':'aren’t')+' taught yet.':' Add blocks from BacnetObjects, teach the program and press Discover again.')):null,
   table('Database',['Name','Out','Object ID','Property ID','Index','Read','Write','Description'],db,mgr.sel,mgr.found?'Select objects above and press Add.':folder?'This folder is empty.':'No points yet. Press Discover to read the BACnet objects of '+x.device()+'.'));
  const run=[['newfolder','New Folder',()=>newFolder(folder),true],['fresh','New',()=>newPoint(folder),true],['pencil','Edit',()=>editPoints(points),points.length>0],['discover','Discover',discover,!mgr.job],['stop','Cancel',()=>{clearInterval(mgr.job);mgr.job=0;render(true);},!!mgr.job],['plus','Add',()=>addDialog(pickable),pickable.length>0&&!mgr.job],['match','Match',()=>match(points[0],pickable[0]),one],['tag','TagIt',()=>{},false]];
  mgr.tools=run.map(([icon,label,fn,on])=>({icon,label,run:fn,on}));
  return [body,h('div',{class:'prop-bar'},mgr.tools.map(t=>h('button',{type:'button',disabled:!t.on,title:t.label==='TagIt'?'Not simulated':null,onclick:t.run},x.icon(t.icon),t.label)))];
 }

 async function newFolder(folder){const name=await x.ask('New Folder','Name','Folder');if(name)x.edit(p=>{S.addPoint(p,{name,folder,kind:'folder'});});}
 const folderBox=(now,skip=new Set())=>{const list=S.points(x.st.p).filter(p=>p.kind==='folder'&&!skip.has(p.id)),path=p=>(p.folder?path(S.pointOf(x.st.p,p.folder))+' / ':'')+p.name,box=h('select',{id:'pt-folder'},h('option',{value:''},'Points'),list.map(p=>h('option',{value:p.id},path(p))));box.value=now;return box;};
 const typeBox=(t,w,may)=>{const kind={n:'Numeric',b:'Boolean',e:'Enum'}[t],box=h('select',{'aria-label':'Type'},may?h('option',{value:'1'},kind+' Writable'):null,h('option',{value:'0'},kind+' Point'));box.value=may&&w?'1':'0';return box;};
 // Every selected object with its name and type, as the tool asks before it adds them.
 async function addDialog(list){
  const made=list.map(o=>{const p=asPoint(o,''),name=h('input',{type:'text',maxlength:60,'aria-label':'Name of '+o.object,autocomplete:'off',spellcheck:'false'});name.value=p.name;return {p,name,type:typeBox(p.t,p.w,p.w)};}),box=folderBox(x.st.view==='points'?x.st.focus:'');
  const ok=await x.dialog({title:'Add',wide:true,body:[h('div',{class:'mgr-scroll'},h('table',{class:'mgr'},h('thead',{},h('tr',{},['Name','Type','Object ID','Property ID'].map(t=>h('th',{scope:'col'},t)))),h('tbody',{},made.map(m=>h('tr',{},h('td',{},m.name),h('td',{},m.type),h('td',{},m.p.object),h('td',{},S.PROPS[m.p.prop])))))),h('div',{class:'line'},h('label',{for:'pt-folder'},'Add to'),box)],focus:made[0].name});
  if(!ok)return;const folder=box.value;if(x.edit(p=>{for(const m of made)S.addPoint(p,{...m.p,folder,name:m.name.value.trim()||m.p.name,w:+m.type.value});})){mgr.pick.clear();x.toast(plural(made.length,'point')+' added to '+(folder?S.pointOf(x.st.p,folder).name:'Points')+'.');render(true);}
 }
 async function newPoint(folder){
  const name=h('input',{type:'text',id:'np-name',maxlength:60,autocomplete:'off'}),type=h('select',{id:'np-type'},Object.keys(S.TYPE).map(t=>h('option',{value:t},t))),n=h('input',{type:'number',id:'np-n',min:1,max:4194302,step:1});name.value='Point';n.value=1;type.value='analogValue';
  const ok=await x.dialog({title:'New',body:[h('div',{class:'lines'},h('label',{for:'np-name'},'Name'),name,h('label',{for:'np-type'},'Object type'),type,h('label',{for:'np-n'},'Object instance'),n)],focus:name});if(!ok)return;const t=S.TYPE[type.value];
  x.edit(p=>{S.addPoint(p,{name:name.value.trim()||'Point',folder,object:type.value+':'+Math.max(1,Math.round(+n.value||1)),prop:'presentValue',t:t.t,w:t.role==='input'?0:1});});
 }
 async function editPoints(list){
  const skip=new Set(list.filter(p=>p.kind==='folder').map(p=>p.id));for(let k=0;k<6;k++)for(const p of S.points(x.st.p))if(skip.has(p.folder))skip.add(p.id);
  const made=list.map(p=>{const name=h('input',{type:'text',maxlength:60,'aria-label':'Name of '+(p.object||p.name),autocomplete:'off',spellcheck:'false'});name.value=p.name;return {p,name,type:p.kind==='folder'?null:typeBox(p.t,p.w,p.prop==='outOfService'||S.TYPE[p.object.split(':')[0]].role!=='input')};}),box=folderBox(list[0].folder,skip);
  const ok=await x.dialog({title:'Edit',wide:true,body:[h('div',{class:'mgr-scroll'},h('table',{class:'mgr'},h('thead',{},h('tr',{},['Name','Type','Object ID'].map(t=>h('th',{scope:'col'},t)))),h('tbody',{},made.map(m=>h('tr',{},h('td',{},m.name),h('td',{},m.type||'Bacnet Point Folder'),h('td',{},m.p.object||'')))))),h('div',{class:'line'},h('label',{for:'pt-folder'},'Folder'),box)],focus:made[0].name});
  if(ok)x.edit(q=>{for(const m of made){const at=S.pointOf(q,m.p.id);at.name=m.name.value.trim()||at.name;at.folder=box.value;if(m.type)at.w=+m.type.value;}});
 }
 function match(point,o){if(x.edit(p=>{const at=S.pointOf(p,point.id),next=asPoint(o,at.folder);Object.assign(at,{object:next.object,prop:next.prop,t:next.t,w:next.w});})){mgr.pick.clear();x.toast(point.name+' now reads '+o.object+'.');render(true);}}

 // ---- A point: its actions and its property sheet ----
 const slotFor=(p,label)=>p.t==='b'?{t:'b',label}:{t:'n',label,dec:p.t==='e'?0:2,...(p.t==='e'?{min:0,max:65535}:{})};
 const TIMES=[[0,'Permanent'],[60,'1 Minute'],[900,'15 Minutes'],[1800,'30 Minutes'],[3600,'1 Hour'],[7200,'2 Hours'],[14400,'4 Hours']];
 const wrote=(p,text)=>{x.tick();x.save();const why=x.station.blocked(p);x.toast(why?p.name+': '+why:p.name+' '+text+'.',!!why);x.wrote();};
 async function command(p,title,n){
  const now=x.station.read(p).v,f=field(slotFor(p,'Value'),now??(p.t==='n'?0:p.t==='e'?1:0),{},'cmd'),time=n===8?h('select',{id:'cmd-time'},TIMES.map(([v,l])=>h('option',{value:v},l))):null;let v;
  const ok=await x.dialog({title:title+': '+p.name,body:[h('div',{class:'lines'},h('label',{for:'cmd'},'Value'),f.el,time?h('label',{for:'cmd-time'},'Duration'):null,time)],buttons:[['OK',()=>{v=f.read();return v===undefined?undefined:true;}],['Cancel',false]],focus:f.input});if(!ok)return;
  if(n===8)x.station.override(p,v,+time.value);else x.station.put(p,n,v);wrote(p,(n===17?'set to ':'overridden to ')+value(p,v));
 }
 const value=(p,v)=>p.t==='b'?(v?'true':'false'):number(v,p.t==='e'?0:2);
 const put=(p,n,v,text)=>()=>{x.station.put(p,n,v);wrote(p,text);};
 function service(p,on){const c=x.station.cell(p);if(!c)return;x.station.serve(c,on);if(!on)x.station.apply(p);wrote(p,on?'is Out Of Service':'is back in service');}
 async function present(p){const c=x.station.cell(p),f=field(slotFor(p,'Present Value'),c.live.pv??0,{},'cmd');let v;const ok=await x.dialog({title:'Set Present Value: '+p.name,body:[h('div',{class:'lines'},h('label',{for:'cmd'},'Value'),f.el)],buttons:[['OK',()=>{v=f.read();return v===undefined?undefined:true;}],['Cancel',false]],focus:f.input});if(ok){c.live.pv=v;wrote(p,'set to '+value(p,v));}}
 // Name, ability and check mark of each action, in the order the station offers them.
 function actions(p){
  const c=x.station.cell(p),list=[],may=!!c;
  if(p.w)list.push(...(p.t==='b'?[['Emergency Active',put(p,1,1,'is in emergency, true')],['Emergency Inactive',put(p,1,0,'is in emergency, false')],['Emergency Auto',put(p,1,null,'left the emergency level')],['Active',put(p,8,1,'overridden to true')],['Inactive',put(p,8,0,'overridden to false')],['Auto',put(p,8,null,'is back to auto')],['Set',()=>command(p,'Set',17)]]
   :[['Emergency Override',()=>command(p,'Emergency Override',1)],['Emergency Auto',put(p,1,null,'left the emergency level')],['Override',()=>command(p,'Override',8)],['Auto',put(p,8,null,'is back to auto')],['Set',()=>command(p,'Set',17)]]));
  if(p.prop==='presentValue'){if(!p.w)list.push(['Set Present Value',c?.live.oos?()=>present(p):null]);list.push(['Out Of Service',()=>service(p,!c.live.oos),!!c?.live.oos]);}
  return list.map(([label,run,checked])=>({label,run:may?run:null,checked,tip:may?(run?'':'Switch on Out Of Service first.'):'The controller has no '+p.object+'.'}));
 }
 const DATA={n:'REAL',b:'ENUMERATED',e:'UNSIGNED'};
 function pointPage(p){
  const st=x.station,s=st.state(p.id),text=(label,v,note)=>row(cube(),label,ro(v),{note}),list=[top(x.badge(p.t.toUpperCase()),p.name,S.kindLabel(p)),text('Facets',p.t==='b'?'trueText=true,falseText=false':p.t==='e'?'range={}':'units=null,precision=2,min=-inf,max=+inf'),
   group('pt-ext',cube(),'Proxy Ext',ro(()=>p.object+' '+S.PROPS[p.prop]+(st.read(p).ok?' {ok}':' {fault}'),'plain'),[text('Status',()=>st.read(p).ok?'{ok}':'{fault}'),text('Fault Cause',()=>st.read(p).why||''),text('Read Value',()=>{const r=st.read(p);return r.v===null?'- {null}':value(p,r.v)+' {ok}';}),text('Write Value',()=>{const n=st.level(p);return n?value(p,n===17?s.fallback:s.in[n])+' {ok}':'- {null}';}),text('Object Id',p.object),text('Property Id',S.PROPS[p.prop]),text('Property Array Index','-1'),text('Data Type',DATA[p.t]),text('Read Status',()=>st.read(p).ok?'ok':'unknownObject'),text('Write Status',()=>!p.w?'readonly':st.read(p).ok?'ok':'unknownObject')],false),
   row(dash(p.t),'Out',ro(()=>st.text(p)))];
  if(!p.w)return sheet(list,null,actions(p).map(a=>h('button',{type:'button',disabled:!a.run,'aria-pressed':a.checked===undefined?null:String(a.checked),onclick:()=>a.run()},a.label)));
  // In1 to In16 and Fallback. In1 and In8 belong to the emergency and override actions.
  const level=(n,label)=>{
   const now=n===17?s.fallback:s.in[n],id='f-in'+n;if(n===1||n===8)return row(dash(p.t),label,ro(()=>{const v=s.in[n];return valid(v)?value(p,v)+' {ok}':'- {null}';}),{note:n===1?'Emergency actions':'Override actions'});
   const f=field(slotFor(p,label),valid(now)?now:p.t==='n'?0:p.t==='e'?1:0,{},id),off=h('input',{type:'checkbox','aria-label':label+' null'});off.checked=!valid(now);f.input.disabled=off.checked;off.addEventListener('change',()=>{f.input.disabled=off.checked;touch();if(!off.checked)f.input.focus();});
   use('in'+n,{el:f.el,input:f.input,read:()=>off.checked?null:f.read()});return row(dash(p.t),label,[h('label',{class:'null'},off,'null'),f.el],{id});};
  for(let n=1;n<=16;n++)list.push(level(n,'In'+n));list.push(level(17,'Fallback'),text('Override Expiration',()=>s.until?x.stamp(s.until):'null'));
  return sheet(list,next=>{for(const [key,v]of Object.entries(next)){const n=+key.slice(2),now=n===17?s.fallback:s.in[n];if((valid(now)?now:null)!==v)st.put(p,n,v);}wrote(p,'saved');});
 }

 // ---- Drawing ----
 function render(keep=false){
  const {st}=x,box=$('prop'),key=st.view+st.focus,scroll=keep||key===shown?box.firstElementChild?.scrollTop||0:0;if(key!==shown){draft=false;shown=key;}
  live=[];fields=[];apply=null;const point=S.pointOf(st.p,st.focus),isSheet=x.LIB.sheets.find(s=>s.id===st.focus);
  const kids=st.view==='points'?pointsPage(st.focus):st.view==='terminals'?terminalsPage():st.view==='note'?notePage(st.focus):st.focus==='manager'?managerPage():st.focus==='device'?devicePage():st.focus==='program'?programPage():st.focus==='points'?listPage('points','Points','Bacnet Point Device Ext',pointList('')):point?.kind==='folder'?listPage(point.id,point.name,'Bacnet Point Folder',pointList(point.id)):isSheet?listPage(st.focus,isSheet.label,'Irm Folder',st.focus==='alarms'?[1,2,3,4].map(n=>[x.icon('bell'),'NotificationClass'+n,h('span',{},'Bacnet Notification Class'),()=>x.visit('note','notify')]):sheetList(st.focus)):point?pointPage(point):blockPage(blockOf(st.p,st.focus));
  box.replaceChildren(...kids);for(const g of box.querySelectorAll('.prop-body,.kids'))line(g);box.firstElementChild.scrollTop=scroll;tick();
 }
 function tick(){for(const [e,fn]of live){const t=fn();if(e.textContent!==t)e.textContent=t;}}
 return {start,field,render,tick,save,actions,command,discover,newFolder,forget,sync,compatible,value,wrote,modelChanged,service,dirty:()=>draft,drop:()=>{draft=false;},chosen,managerTools:()=>mgr.tools};
})();

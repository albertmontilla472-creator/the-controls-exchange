// The network objects of a program, and the views of the Spyder tool besides the wire sheet: controller summary, terminals, errors, details, resource usage, NVs or objects.
const SpyObjects=(()=>{
 const B=SPY.blocks,PRE={ModulatingInput:['AI','AI_','Analog Input'],BinaryInput:['BI','BI_','Binary Input'],ModulatingOutput:['AO','AO_','Analog Output'],BinaryOutput:['BO','BO_','Binary Output'],NetworkInput:['AV','AV_','Analog Value'],NetworkSetpoint:['AV','AV_','Analog Value'],NetworkOutput:['AV','AV_','Analog Value']};
 const NV={NetworkInput:['NVI','nvi'],NetworkSetpoint:['NCI','nci'],NetworkOutput:['NVO','nvo']};
 const SNVT={Temperature:['SNVT_temp_p','tempP'],'Differential Temperature':['SNVT_temp_diff_p','tempDiffP'],Percentage:['SNVT_lev_percent','percent'],Pressure:['SNVT_press_p','pressP'],'Volumetric Flow':['SNVT_flow','flow'],Concentration:['SNVT_ppm','ppm'],Time:['SNVT_time_sec','sec'],Power:['SNVT_power','power'],Resistance:['SNVT_res','res'],'Electric Potential':['SNVT_volt','volt'],'Electric Current':['SNVT_amp','amp'],Enthalpy:['SNVT_enthalpy','enthalpy']};
 const lon=p=>SpyModels.of(p.model).bus==='lon',clean=n=>n.replace(/[^\w]/g,''),param=(b,id)=>Object.hasOwn(b.params,id)?b.params[id]:B[b.type].slots.find(s=>s.id===id)?.def;
 const field=(cat,u)=>SpyModels.units[cat][0]==='Unit-less'&&SpyModels.unit(cat,u)[0]==='Occupancy'?['SNVT_occupancy','occupancy']:SNVT[SpyModels.units[cat][0]]||['SNVT_count_inc_f','value'];
 // Every point keeps the object instance it was given when it was made.
 function settle(p){const taken={};for(const b of p.blocks){const k=PRE[b.type]?.[0];if(k&&Number.isInteger(b.params.instance))(taken[k]??=new Set()).add(b.params.instance);}for(const b of p.blocks){const k=PRE[b.type]?.[0];if(!k||Number.isInteger(b.params.instance))continue;let n=k==='AV'?101:1;const set=taken[k]??=new Set();while(set.has(n))n++;set.add(n);b.params.instance=n;}}
 function auto(p,b,name=b.name,type=b.type){if(lon(p)){const stem=(NV[type]?.[1]||'')+clean(name);return stem.slice(0,16);}return PRE[type][1]+clean(name);}
 function list(p){
  const out=[],l=lon(p);
  if(l)out.push({name:'nciUICalOffset',type:'NCI',fixed:true},{name:'nviTimeSet',type:'NVI',fixed:true},{name:'nvoTime',type:'NVO',fixed:true});else out.push({name:'DEV_DeviceObject',type:'DEV',fixed:true,instance:99},{name:'AV_UICalOffset1',type:'AV',instance:100,fixed:true});
  const used=new Set(out.map(o=>o.name));
  for(const b of p.blocks){const d=B[b.type];if(!d.point||b.type==='Constant'||(l&&d.hw))continue;const own=param(b,l?'nvName':'objName');let name=own||auto(p,b);if(!own){const base=name;let n=1;while(used.has(name))name=(l?base.slice(0,16-String(n).length):base)+n++;}used.add(name);const [snvt,f]=field(param(b,'cat')??0,param(b,'unit')??0);
   out.push({name,type:l?NV[b.type][0]:PRE[b.type][0],block:b.id,instance:param(b,'instance'),field:l?f:'PresentValue',snvt,rate:param(b,'updateRate'),fail:param(b,'failDetect'),gpu:param(b,'gpu'),beat:param(b,'heartbeat'),prio:param(b,'priority')});}
  for(const v of p.nvs||[])if(!used.has(v.name))out.push({name:v.name,type:l?v.type:'AV',use:v.type,free:true,field:l?'value':'PresentValue'});
  return out;
 }
 // The object a point has, or would have with the settings of an open window.
 function of(p,b,d){const l=lon(p),type=d?.type||b.type,name=d?.name||b.name,now=list(p).find(o=>o.block===b.id),same=type===b.type&&name===b.name,[snvt,f]=field(d?.p.cat??0,d?.p.unit??0),k=l?NV[type]?.[0]:PRE[type]?.[0];return {name:same&&now?now.name:auto(p,b,name,type),auto:auto(p,b,name,type),type:k,long:PRE[type]?.[2],instance:now?.type===k?now.instance:null,field:l?f:'PresentValue',snvt};}
 return {list,of,settle,lon,USE:{NVI:'NetworkInput',NCI:'NetworkSetpoint',NVO:'NetworkOutput'}};
})();

const SpyViews=(wb,x)=>{
 const {h,on,choice,numberBox,check,line,lines,group,toast,dialog,plural}=Wb,{blockOf}=SimEngine,LIB=SPY,st=wb.st;
 const pane=(box,same,body,...buttons)=>{const old=same?box.querySelector('.view-body')?.scrollTop||0:0,inner=h('div',{class:'view-body',tabindex:0},body);box.replaceChildren(inner,...(buttons.length?[h('div',{class:'prop-bar'},buttons)]:[]));inner.scrollTop=old;};
 const button=(label,run,off,main)=>h('button',{type:'button',disabled:!!off,class:main?'main':null,onclick:run},label);
 const free=()=>x.mode==='eng';let draft=null;
 // A view with Save and Cancel works on a draft of its values.
 const drafts=(key,make)=>{if(draft?.key!==key)draft={key,v:make(),old:null};draft.old??=JSON.stringify(draft.v);return draft.v;};
 const dirty=()=>!!draft&&JSON.stringify(draft.v)!==draft.old,drop=()=>{draft=null;};
 const bars=()=>{const box=document.querySelector('#prop .prop-bar');if(!box)return;for(const b of box.querySelectorAll('[data-save]'))b.disabled=!dirty();};
 const saver=(save,extra=[])=>{const s=button('Save',()=>{if(save()!==false){drop();wb.render();}},true,true),c=button('Cancel',()=>{drop();wb.render();},true);s.dataset.save=c.dataset.save='';return [...extra,s,c];};

 // ---- Controller Summary View ----
 const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'],SUN=['First Sunday','Second Sunday','Third Sunday','Fourth Sunday','Last Sunday'];
 const summary={label:'Controller Summary View',node:()=>'device',dirty,drop,
  save(){const v=draft.v,name=v.device.trim();if(!name){toast('Type a device name.',true);return false;}let lost=[];if(!wb.edit(p=>{p.device=name;p.dst=v.dst;if(v.model!==p.model){lost=LIB.setModel(p,v.model);for(const b of p.blocks)if(b.params)delete b.params.instanceOld;}}))return false;if(lost.length)toast(plural(lost.length,'point')+' lost the terminal, because '+v.model+' has fewer of them.',true);else toast('Saved.');},
  render(box,_,same){
   const v=drafts('summary',()=>({device:x.device(),model:st.p.model,dst:st.p.dst?{...st.p.dst}:{on:true,sm:3,sd:2,em:11,ed:1}})),m=SpyModels.of(v.model),edit=free(),name=h('input',{type:'text',maxlength:40,disabled:!edit,spellcheck:'false'});name.value=v.device;on(name,'input',()=>{v.device=name.value;bars();});
   const pick=(k,list,base)=>choice(list.map((t,i)=>[i+base,t]),v.dst[k],n=>{v.dst[k]=+n;bars();},{disabled:!edit||!v.dst.on}),lon=m.bus==='lon';
   const rate=(label,text,ids,key,def)=>group(label,h('div',{class:'line'},h('span',{},text),h('b',{},(st.p[key]??def)+' s'),button('Set…',async()=>{const f=numberBox(st.p[key]??def,{lo:0,hi:3600,whole:true});let n;if(await dialog({title:label,body:lines(line('Seconds',f,'0 to 3600')),buttons:[['OK',()=>(n=f.read())===undefined?undefined:true],['Cancel',false]],focus:f.el}))wb.edit(p=>{p[key]=n;for(const b of p.blocks)for(const id of ids)if(LIB.blocks[b.type].slots.some(s=>s.id===id))b.params[id]=n;});},!edit)));
   pane(box,same,[group('Controller Details',lines(line('Device Name',name),line('Device Model',choice(SpyModels.models.filter(o=>o.bus===m.bus).map(o=>[o.id,o.id]),v.model,n=>{v.model=n;wb.render();bars();},{disabled:!edit})),line('Model Description',h('span',{},m.about)),line('Download Status',h('span',{class:'status-line'},x.field.status)))),
    ...(lon?[]:[rate('Global Update Rate','How often the controller expects an update from the source',['updateRate'],'rate',60),rate('Global Send HeartBeat','How often the controller sends its values out',['heartbeat'],'beat',60)]),
    group('Daylight Savings',check('Enable Daylight Savings',v.dst.on,n=>{v.dst.on=n;wb.render();bars();},{disabled:!edit}),lines(line('Start Month',pick('sm',MONTHS,1)),line('Start Day',pick('sd',SUN,1)),line('End Month',pick('em',MONTHS,1)),line('End Day',pick('ed',SUN,1))))],
    ...saver(summary.save,[button(x.mode==='normal'?'Engineering Mode':'Normal Mode',()=>x.setMode(x.mode==='normal'?'eng':'normal'),x.busy())]));bars();
  },tick(){const s=document.querySelector('#prop .status-line');if(s&&s.textContent!==x.field.status)s.textContent=x.field.status;}};

 // ---- Terminal Assignment View ----
 const hw=()=>st.p.blocks.filter(b=>LIB.blocks[b.type].hw&&b.params.pin!==undefined);
 const terminals={label:'Terminal Assignment View',node:()=>'device',dirty,drop,
  save(){const v=draft.v;wb.edit(p=>{for(const b of p.blocks)if(LIB.blocks[b.type].hw&&!['SYLK','PRESSURE'].includes(b.params.pin))b.params.pin=b.params.pin2='';for(const [pin,key]of Object.entries(v))if(key){const [id,k]=key.split('.'),b=blockOf(p,id);if(b)b.params[k]=pin;}for(const b of p.blocks)if(b.type==='ModulatingOutput'&&b.params.type===1&&(!b.params.pin||!b.params.pin2))b.params.pin=b.params.pin2='';});const left=hw().filter(b=>!b.params.pin);toast(left.length?plural(left.length,'point')+' without a terminal: '+left.map(b=>b.name).join(', ')+'.':'Terminals saved.',!!left.length);},
  render(box,_,same){
   const pins=SpyModels.pins(st.p.model),edit=free(),v=drafts('terminals',()=>{const o={};for(const b of hw())for(const k of ['pin','pin2'])if(b.params[k]&&!['SYLK','PRESSURE'].includes(b.params[k]))o[b.params[k]]=b.id+'.'+k;return o;});
   const row=pin=>{const list=[['','']];for(const b of hw())if(LIB.choices(st.p,b).includes(pin)){if(b.params.type===1&&b.type==='ModulatingOutput')list.push([b.id+'.pin',b.name+' (Open)'],[b.id+'.pin2',b.name+' (Close)']);else list.push([b.id+'.pin',b.name]);}
    return line(pin,choice(list,v[pin]||'',key=>{for(const k of Object.keys(v))if(v[k]===key)delete v[k];if(key)v[pin]=key;else delete v[pin];wb.render();bars();},{disabled:!edit}));};
   const parts=[['Universal Inputs',pins.ui],['Digital Inputs',pins.di],['Analog Outputs',pins.ao],['Digital Outputs',pins.do]].filter(([,l])=>l.length),lost=hw().filter(b=>!Object.values(v).some(k=>k.startsWith(b.id+'.'))&&!['SYLK','PRESSURE','ACTUATOR'].includes(b.params.pin));
   pane(box,same,[...(parts.length?parts.map(([t,l])=>group(t,lines(l.map(row)))):[h('p',{},st.p.model+' has no terminals for points. It has only the built-in actuator and airflow sensor.')]),...(lost.length?[h('p',{class:'note'},'Without a terminal: '+lost.map(b=>b.name).join(', '))]:[])],...saver(terminals.save));bars();
  }};

 // ---- Error View: what the controller reports, read again with Refresh ----
 let read=null,auto=0,seconds=30,next=0;
 const errors={label:'Error View',node:()=>'device',drop(){read=null;},
  render(box,_,same){
   if(!same||!read)errors.read();const table=(title,list)=>[h('h3',{},title),list.length?h('table',{class:'mgr'},h('tbody',{},list.map(([n,bad])=>h('tr',{},h('td',{},n),h('td',{class:bad?'bad-text':null},bad?'ALARM':'NORMAL'))))):h('p',{class:'dim'},'Nothing to report.')];
   pane(box,same,!x.field.program?[h('p',{},'The controller has no program yet. Right-click the device and choose Spyder Download.')]:read.flatMap(([t,l])=>table(t,l)),button('Refresh',()=>{errors.read();wb.render();},!x.field.program,true),h('span',{class:'tick'},check('Enable auto alarm refresh',auto,async v=>{if(!v){auto=0;return;}const f=numberBox(seconds,{lo:1,hi:3600,whole:true});let n;if(await dialog({title:'Honeywell Spyder',body:lines(line('Auto alarm refresh rate',f,'s')),buttons:[['OK',()=>(n=f.read())===undefined?undefined:true],['Cancel',false]],focus:f.el})){seconds=n;auto=1;next=Date.now()+n*1000;}wb.render();})));
  },
  read(){const c=x.field.ctl,of=f=>c.program.blocks.filter(f),out=(b,s)=>c.output(b.id,s),sbus=of(b=>b.type==='SBusWallModule');
   read=[['Sensor Alarms',of(b=>b.type==='ModulatingInput'&&b.params.pin).map(b=>[b.params.pin+', '+b.name,out(b,'Out')===null])],['Invalid Configuration Alarms',[['InvalidConfig',false]]],['Network Communication Alarms',of(b=>b.type==='NetworkInput'&&b.params.failDetect).map(b=>[SpyObjects.list(c.program).find(o=>o.block===b.id)?.name||b.name,out(b,'Out')===null])],['Control Alarms',of(b=>b.type==='Alarm').map(b=>[b.name,out(b,'ALARM_STATUS')===1])],...(sbus.length?[['S-BUS WM Communication Alarms',sbus.map(b=>[b.name,out(b,'Sensors.ROOMTEMP')===null])]]:[]),['Control Execution Alarm',[['ExecutionError',false]]]];},
  tick(){if(auto&&Date.now()>next){next=Date.now()+seconds*1000;errors.read();wb.render();}}};

 // ---- Details ----
 const details={label:'Details',node:f=>f||'control',dirty,drop,
  save(){const v=draft.v,f=st.focus;if(f&&f!=='control'&&f!=='device')return wb.edit(p=>{const b=blockOf(p,f);if(v.text)b.note=v.text;else delete b.note;});return wb.edit(p=>{p.kind=v.kind;p.desc=v.text;});},
  render(box,f,same){
   const b=blockOf(st.p,f),v=drafts('details'+f,()=>b?{text:b.note||''}:{kind:st.p.kind||'Custom Application',text:st.p.desc||''}),edit=free(),ro=t=>{const i=h('input',{type:'text',disabled:true});i.value=t;return i;},text=h('textarea',{rows:5,maxlength:b?200:600,disabled:!edit,'aria-label':'Description'});text.value=v.text;on(text,'input',()=>{v.text=text.value;bars();});
   const kind=b?ro(b.type):h('input',{type:'text',maxlength:60,disabled:!edit});if(!b){kind.value=v.kind;on(kind,'input',()=>{v.kind=kind.value;bars();});}
   pane(box,same,lines(line('Name',ro(b?b.name:f==='device'?x.device():st.p.title)),line('Type',kind),line('Version',ro('1')),line('Description',text)),...saver(details.save));bars();
  }};

 // ---- Resource Usage: only what the tool really counts ----
 const usage={label:'Resource Usage',node:()=>'control',render(box,_,same){
   const u=LIB.usage(st.p),m=SpyModels.of(st.p.model),lon=m.bus==='lon',phys=['ui','di','ao','do'].reduce((a,k)=>[a[0]+u[k][0],a[1]+u[k][1]],[0,0]),kinds=new Map();for(const b of st.p.blocks)if(!LIB.blocks[b.type].point&&!LIB.blocks[b.type].folder&&!LIB.blocks[b.type].pass)kinds.set(b.type,(kinds.get(b.type)||0)+1);
   const bar=(label,[n,max])=>{const i=h('i');i.style.setProperty('--full',max?Math.min(100,n/max*100):0);return h('div',{class:'bar'+(max&&n>max?' over':'')},label,i,h('span',{},max?n+' of '+max:String(n)));};
   pane(box,same,[group('Controller Details',lines(line('Device Model',h('b',{},st.p.model)))),h('h3',{},'Control Program Resource Usage'),h('div',{class:'bars'},bar('Function blocks',u.fb),...(m.nv?[bar('Network Variables',u.nv)]:[]),bar('Universal inputs',u.ui),bar('Digital inputs',u.di),bar('Analog outputs',u.ao),bar('Digital outputs',u.do)),
    h('h3',{},'Blocks Usage'),h('table',{class:'mgr'},h('thead',{},h('tr',{},['Block Type','Maximum available','Used'].map(t=>h('th',{scope:'col'},t)))),h('tbody',{},[['Function blocks',u.fb[1],u.fb[0]],[lon?'Network Variables':'Bacnet Object Count',m.nv||'NA',SpyObjects.list(st.p).length],['Physical Inputs/Outputs',phys[1],phys[0]]].map(r=>h('tr',{},r.map(c=>h('td',{},String(c))))))),
    ...(kinds.size?[h('h3',{},'Resource usage details'),h('table',{class:'mgr'},h('tbody',{},[...kinds].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([t,n])=>h('tr',{},h('td',{},h('span',{class:'cell'},x.typeArt(t),LIB.blocks[t].label)),h('td',{},String(n))))))]:[])]);
  }};

 // ---- NV Configuration View and Object Configuration View ----
 const pick={top:new Set(),low:new Set()};let fixed=true;
 const network={get label(){return SpyObjects.lon(st.p)?'NV Configuration View':'Object Configuration View';},node:()=>'control',drop(){pick.top.clear();pick.low.clear();},
  render(box,_,same){
   const lon=SpyObjects.lon(st.p),all=SpyObjects.list(st.p),list=all.filter(o=>fixed||!o.fixed),edit=free(),home='slot:/Drivers/'+(lon?'LonNetwork':'BacnetNetwork')+'/'+x.device()+'/ControlProgram',points=st.p.blocks.filter(b=>LIB.blocks[b.type].point&&(!lon||!LIB.blocks[b.type].hw)),where=b=>home+(b?wb.chain(b.sheet).filter(n=>n.b).map(n=>'/'+n.label).join(''):'');
   const keep=[...box.querySelectorAll('.mgr-scroll')].map(e=>e.scrollTop),word=lon?'NV':'Object',art=o=>x.typeArt(o.block?blockOf(st.p,o.block).type:{NVI:'NetworkInput',NCI:'NetworkSetpoint',NVO:'NetworkOutput'}[o.use||o.type]||'NetworkSetpoint');
   const table=(heads,rows,set,open)=>{const body=h('tbody',{},rows.map((r,i)=>h('tr',{tabindex:i?-1:0,'aria-selected':String(set.has(r.key)),'data-key':r.key},r.cells.map((c,k)=>h('td',{},k?String(c??'NA'):h('span',{class:'cell'},r.art,c))))));
    on(body,'click',e=>{const k=e.target.closest('tr')?.dataset.key;if(!k)return;if(e.ctrlKey||e.metaKey){if(set.has(k))set.delete(k);else set.add(k);}else{set.clear();set.add(k);}network.render(box,'',true);});on(body,'dblclick',e=>{const k=e.target.closest('tr')?.dataset.key;if(k)open(k);});
    on(body,'keydown',e=>{const tr=e.target.closest('tr'),to=e.key==='ArrowDown'?tr.nextSibling:e.key==='ArrowUp'?tr.previousSibling:null;if(to){e.preventDefault();to.focus();}else if(e.key===' '||e.key==='Enter'){e.preventDefault();tr.click();box.querySelector('tr[data-key="'+CSS.escape(tr.dataset.key)+'"]')?.focus();}});return h('div',{class:'mgr-scroll'},h('table',{class:'mgr rows'},h('thead',{},h('tr',{},heads.map(t=>h('th',{scope:'col'},t)))),body));};
   const topRows=list.map(o=>({key:o.name,art:art(o),cells:lon?[o.name,o.type,o.fixed?'Fixed_Dropable':'Custom',home,o.type==='NVI'&&!o.fixed?(o.fail?'True':'False'):'NA',o.type==='NVO'?(o.gpu||o.fixed?'True':'False'):'NA']:[o.name,o.type,o.fixed?'Fixed_Dropable':'Custom',home,o.instance??'',o.rate,o.beat,o.prio]}));
   const lowRows=points.map(b=>{const o=all.find(q=>q.block===b.id);return {key:b.id,art:x.typeArt(b.type),cells:[b.name,o?o.name+'.'+o.field:'',where(b)]};});for(const k of pick.top)if(!list.some(o=>o.name===k))pick.top.delete(k);for(const k of pick.low)if(!points.some(b=>b.id===k))pick.low.delete(k);
   const chosen=all.filter(o=>pick.top.has(o.name)),mine=chosen.filter(o=>o.free),one=chosen.length===1&&chosen[0].block?blockOf(st.p,chosen[0].block):null,low=[...pick.low];
   box.replaceChildren(h('div',{class:'mgr-body two'},h('div',{class:'mgr-pane'},h('div',{class:'mgr-head'},h('h3',{},lon?'NVs':'Objects')),table(lon?['Name','Type','Category','NV Container','Fail Detect','Guaranteed Periodic Refresh']:['Name','Type','Category','Object Container','Object Instance','Update Rate','Send Heartbeat','Logic Command Priority'],topRows,pick.top,k=>{const o=all.find(q=>q.name===k);if(o?.block)x.dialogs.configure(blockOf(st.p,o.block));}),
     h('div',{class:'prop-bar'},button('Add '+word,()=>add(lon),!edit),button('Edit '+word,()=>x.dialogs.configure(one),!edit||!one),button('Delete '+word,()=>remove(chosen),!edit||!chosen.length||chosen.some(o=>o.fixed)),button('Show on wiresheet as Points',()=>show(mine),!edit||!mine.length||mine.length!==chosen.length),button((fixed?'Hide':'Show')+' Mandatory and Fixed '+word+'s',()=>{fixed=!fixed;network.render(box,'',true);}))),
    h('div',{class:'mgr-pane'},h('div',{class:'mgr-head'},h('h3',{},(lon?'Software ':'')+'Points available on wiresheet')),table(['Point Name',lon?'NV Name.Field Name':'Object Name.Field Name','Point Container'],lowRows,pick.low,k=>x.dialogs.configure(blockOf(st.p,k))),h('div',{class:'prop-bar'},button('Edit Point',()=>x.dialogs.configure(blockOf(st.p,low[0])),!edit||low.length!==1),button('Remove points from wiresheet',()=>{wb.edit(p=>{SimEngine.removeBlocks(p,low);LIB.refit(p);});},!edit||!low.length)))));
   if(same)box.querySelectorAll('.mgr-scroll').forEach((e,k)=>{e.scrollTop=keep[k]||0;});
  }};
 async function add(lon){
  const name=h('input',{type:'text',maxlength:lon?16:40,spellcheck:'false',autocomplete:'off'});let type='NVI';name.value=lon?'nvi':'AV_';
  if(!await dialog({title:lon?'Add NV':'Add Object',body:lines(line(lon?'Nv Name':'Object Name',name),line(lon?'NV type':'Use as',choice(lon?[['NVI','NVI (network input)'],['NCI','NCI (setpoint)'],['NVO','NVO (network output)']]:[['NVI','AV, network input'],['NCI','AV, network setpoint'],['NVO','AV, network output']],type,v=>{type=v;}))),buttons:[['OK',()=>{const n=name.value.trim();if(!/^\w{3,40}$/.test(n)){toast('Use at least three letters, numbers or _.',true);return undefined;}if(SpyObjects.list(st.p).some(o=>o.name===n)){toast(n+' already exists.',true);return undefined;}return true;}],['Cancel',false]],focus:name}))return;
  wb.edit(p=>{(p.nvs??=[]).push({name:name.value.trim(),type});});
 }
 function remove(list){if(list.some(o=>o.block)){toast('A point on the wire sheet uses '+list.find(o=>o.block).name+'. Remove the point from the wiresheet first.',true);return;}wb.edit(p=>{p.nvs=p.nvs.filter(v=>!list.some(o=>o.name===v.name));});}
 function show(list){const lon=SpyObjects.lon(st.p);wb.edit(p=>{const low=Math.max(0,...p.blocks.filter(b=>b.sheet==='control').map(b=>b.y+90));list.forEach((o,k)=>{SimEngine.addBlock(LIB,p,SpyObjects.USE[o.use],'control',30,(low?low+15:30)+k*90,o.name.replace(/^(nvi|nci|nvo|AV_)/,'')||o.name,{[lon?'nvName':'objName']:o.name});});p.nvs=p.nvs.filter(v=>!list.some(o=>o.name===v.name));});toast(plural(list.length,'point')+' added to the wire sheet.');}
 return {summary,terminals,errors,details,usage,network};
};

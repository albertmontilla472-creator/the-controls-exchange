// The windows of the Spyder simulator: properties of blocks and points, forced values, watch points, simulation settings, schedule, wall modules, calibration, download.
// Laid out after Honeywell's public guide, in our own words. x is the tool in spy-ui.js.
const SpyDialogs=(wb,x)=>{
 const {h,on,dialog,ask,toast,choice,numberBox,check,radios,line,lines,group,pickList,two}=Wb,{blockOf,slotOf}=SimEngine,{sensors,units,unit,catOf}=SpyModels,LIB=SPY,st=wb.st;
 const help=(page,box)=>[['Help',b=>{b.close();wb.openHelp(page);}]],shut=()=>!!x.locked(),full=b=>({...wb.params(b)});
 // While a program runs its settings can be read, not changed.
 const frozen=body=>{for(const e of [body].flat().flatMap(n=>[...n.querySelectorAll('input,select,button')]))e.disabled=true;return h('p',{class:'note'},x.locked());};

 // ---- Points ----
 const INPUTS=[['ModulatingInput','Modulating Input'],['BinaryInput','Binary Input'],['Constant','Constant'],['NetworkInput','Network Input'],['NetworkSetpoint','Network Setpoint']],OUTPUTS=[['ModulatingOutput','Modulating Output'],['BinaryOutput','Binary Output'],['NetworkOutput','Network Output']];
 const enumText=t=>String(t||'').split(';').map(e=>/^\s*(\d{1,3})\s*=\s*(.{1,30})$/.exec(e)).filter(Boolean).map(m=>[Number(m[1]),m[2].trim()]);
 const enumOf=p=>{const u=unit(p.cat,p.unit);return u[0]==='Custom'?enumText(p.custom):u[3];};
 const limitsOf=(type,cat,u)=>{const s=sensors[type];if(LIB.isTemp(cat))return [-50,300].map(v=>u===0?v:LIB.fromC(LIB.toC(v,0),u)).map(v=>Math.round(v*10)/10);if(s.out)return [...s.out];return [0,100];};
 const catSelect=(p,draw,fixed)=>choice(units.map((u,i)=>[i,u[0]]),p.cat,v=>{p.cat=+v;p.unit=0;draw();},{disabled:fixed});
 const unitSelect=(p,draw)=>choice(units[p.cat][1].map((u,i)=>[i,u[0]]),p.unit,v=>{const old=p.unit;p.unit=+v;if(LIB.isTemp(p.cat))for(const k of ['low','high','value'])if(typeof p[k]==='number')p[k]=Math.round(LIB.fromC(LIB.toC(p[k],old),p.unit)*100)/100;draw();});
 async function configurePoint(b){
  const d={name:b.name,type:b.type,p:full(b)},body=h('div',{}),reads=[],num=(id,o={})=>{const f=numberBox(d.p[id],{nan:!!o.nan,...o,disabled:!!o.off});if(!o.off)reads.push(()=>{const v=f.read();if(v===undefined)return false;d.p[id]=v;return true;});return f;};
  const take=()=>reads.every(f=>f());
  const advanced=()=>{if(take())advancedPoint(b,d);},limits=()=>{if(take())sensorLimits(d);};
  const name=h('input',{type:'text',maxlength:60,autocomplete:'off',spellcheck:'false'});name.value=b.name;
  const draw=()=>{
   reads.length=0;const p=d.p,out=LIB.blocks[d.type].side==='out',kinds=out?OUTPUTS:INPUTS,rows=[...line('Point Name',name),...line('Point Type',choice(kinds,d.type,v=>{convert(v);draw();}))],more=[];
   const convert=v=>{const keep={cat:p.cat,unit:p.unit,custom:p.custom,value:p.value};d.type=v;d.p={};for(const s of LIB.blocks[v].slots)if(s.k==='par')d.p[s.id]=s.def;if(LIB.blocks[v].soft)Object.assign(d.p,{cat:keep.cat??0,unit:keep.unit??0,custom:keep.custom||''});if(typeof keep.value==='number'&&'value' in d.p)d.p.value=keep.value;};
   if(d.type==='BinaryInput'){more.push(h('div',{class:'pair'},group('Input Type',radios('btype',[[0,'Maintained'],[1,'Momentary']],p.momentary,v=>{p.momentary=v;})),group('Input State',radios('bstate',[[0,'Normally Open'],[1,'Normally Closed']],p.closed,v=>{p.closed=v;}))));}
   else if(d.type==='ModulatingInput'){
    const s=sensors[p.type],m=SpyModels.of(st.p.model);
    rows.push(...line('Type',choice(sensors.map((o,i)=>[i,o.label]).filter(([i])=>i===p.type||((!sensors[i].flow||m.flow)&&(!sensors[i].count||/Micro|Relay/.test(m.family)))),p.type,v=>{const n=sensors[+v];p.type=+v;if(n.cat){p.cat=catOf(n.cat);p.unit=0;}else if(LIB.isTemp(p.cat)){p.cat=catOf('Percentage');p.unit=0;}if(n.edit){[p.inLow,p.inHigh]=n.in;[p.outLow,p.outHigh]=n.out;}[p.low,p.high]=limitsOf(p.type,p.cat,p.unit);if(n.table&&!p.table)p.table='0:0;10000:100';draw();})),...line('Data Category',catSelect(p,draw,!!s.cat)),...line('DataType',unitSelect(p,draw)));
    const u=unit(p.cat,p.unit)[1],sig=s.sig==='ohms'?'ohms':s.sig==='volts'?'V':s.sig;
    if(s.table){const pts=LIB.table(p.table);while(pts.length<10)pts.push([null,null]);const boxes=pts.map(([a,c],k)=>[numberBox(a,{nan:true,'aria-label':'Point '+(k+1)+' ohms'}),numberBox(c,{nan:true,'aria-label':'Point '+(k+1)+' value'})]);
     reads.push(()=>{const list=[];for(const [a,c]of boxes){const v=[a.read(),c.read()];if(v.includes(undefined))return false;if(v[0]!==null&&v[1]!==null)list.push(v.join(':'));}if(list.length<2){toast('A custom sensor needs at least two points.',true);return false;}p.table=list.join(';');return true;});
     more.push(group('Custom Sensor Configuration',h('table',{class:'conf'},h('thead',{},h('tr',{},h('th',{},'Point'),h('th',{},'Input, ohms'),h('th',{},'Output'+(u?', '+u:'')))),h('tbody',{},boxes.map(([a,c],k)=>h('tr',{},h('td',{},String(k+1)),h('td',{},a.el),h('td',{},c.el)))))));}
    else if(s.edit)more.push(group('Input State',h('div',{class:'pair'},lines(line('Input Low',num('inLow'),sig),line('Input High',num('inHigh'),sig)),lines(line('Output Low',num('outLow'),u),line('Output High',num('outHigh'),u)))));
    else if(s.in&&!s.count)more.push(group('Input State',h('div',{class:'pair'},lines(line('Input Low',numberBox(s.in[0],{disabled:true}),sig),line('Input High',numberBox(s.in[1],{disabled:true}),sig)),lines(line('Output Low',numberBox(s.out[0],{disabled:true}),s.unit||''),line('Output High',numberBox(s.out[1],{disabled:true}),s.unit||'')))));
   }else if(d.type==='ModulatingOutput'){
    const m=SpyModels.of(st.p.model),t=p.type,floating=t===1||t===3,sync=[[0,'None'],[1,'Sync Open'],[2,'Sync Closed']];
    const io=(id,o)=>num(id,o);
    rows.push(...line('Type',choice([[0,'Analog'],[1,'Floating'],[2,'PWM'],...(m.act||t===3?[[3,'Actuator']]:[]),[4,'FixedSylkOutput']],t,v=>{p.type=+v;draw();})),...line('Analog Type',choice([[0,'Volts'],[1,'Amps']],p.amps,v=>{p.amps=+v;[p.zero,p.full]=p.amps?[0,20]:[0,10];draw();},{disabled:t!==0})));
    const au=p.amps?'mA':'V',top=p.amps?22:11;
    more.push(h('div',{class:'pair'},group('Output Values',lines(line('Zero Percent',io('zero',{off:t!==0,lo:0,hi:top}),au),line('Full Percent',io('full',{off:t!==0,lo:0,hi:top}),au))),group('PWM Configuration',lines(line('Period',io('period',{off:t!==2,lo:0.1,hi:3276.7}),'s'),line('Zero Time',io('zeroTime',{off:t!==2,lo:0,hi:3276.7}),'s'),line('FullTime',io('fullTime',{off:t!==2,lo:0,hi:3276.7}),'s')))),
     group('FloatingMotorConfiguration',h('div',{class:'pair'},lines(line('TravelTime',io('travel',{off:!floating,lo:1,hi:32767}),'s'),line('AutoSyncType',choice(sync,p.sync,v=>{p.sync=+v;draw();},{disabled:!floating})),line('AutoSyncInterval',io('syncEvery',{off:!floating||!p.sync,lo:0,hi:255,whole:true}),'hrs'),line('PowerupSyncType',choice(sync,p.powerSync,v=>{p.powerSync=+v;},{disabled:!floating})),line('PowerupDelay',io('powerDelay',{off:!floating,lo:0,hi:3276}),'s')),h('div',{},h('b',{},'MotorAction'),radios('motor',[[0,'Direct',!floating],[1,'Reverse',!floating]],p.reverse,v=>{p.reverse=v;})))));
   }else if(LIB.blocks[d.type].soft){
    const u=unit(p.cat,p.unit),list=enumOf(p);
    rows.push(...line('Point Category',catSelect(p,draw)),...line('Unit to be used within Logic',unitSelect(p,draw),u[0]==='Custom'?h('button',{type:'button',class:'tool','aria-label':'Edit the enum values',title:'Edit the enum values',onclick:async()=>{const t=await ask('Custom Enum','One value per line, such as 0=Off',enumText(p.custom).map(e=>e.join('=')).join('\n'),{rows:6,max:200});if(t!==null){p.custom=enumText(t.replace(/\n/g,';')).map(e=>e.join('=')).join(';');draw();}}},'»'):null));
    if('value' in p)rows.push(...line(d.type==='NetworkInput'?'Value':'Value',...(list?.length?[choice([...list,...(list.some(([v])=>v===p.value)?[]:[[p.value??'',p.value===null?'':String(p.value)]])],p.value??'',v=>{p.value=v===''?null:+v;})]:[num('value',{nan:true}),u[1]])));
   }
   body.replaceChildren(lines(rows),...more);foot();
  };
  // Advanced and Sensor Limits come and go with the point type.
  const left=h('div',{class:'buttons'});const foot=()=>left.replaceChildren(...(d.type!=='Constant'?[h('button',{type:'button',onclick:advanced},'Advanced')]:[]),...(d.type==='ModulatingInput'&&sensors[d.p.type].sig!=='sylk'?[h('button',{type:'button',onclick:limits},'Sensor Limits')]:[]));
  draw();const why=shut()?frozen(body):null;
  const ok=await dialog({title:'Configure Properties',wide:'mid',body:[why,body,h('div',{class:'under'},left)].filter(Boolean),left:help(b.type),buttons:why?[['Close',false]]:[['OK',()=>{
   const n=name.value.trim();if(!n){toast('Type a point name.',true);return undefined;}if(st.p.blocks.some(o=>o!==blockOf(st.p,b.id)&&(o.sheet===b.sheet||(LIB.blocks[o.type].point&&o.type!=='Constant'&&d.type!=='Constant'))&&o.name===n)){toast('There is already a point named '+n+'.',true);return undefined;}
   if(!take())return undefined;if(d.type==='Constant'&&st.p.links.some(l=>l.from[0]===b.id&&blockOf(st.p,l.to[0]).type==='PriorityOverride')){toast('A constant can’t be linked to a Priority Override input.',true);return undefined;}
   d.name=n;return true;}],['Cancel',false]],focus:why?undefined:name});
  if(!ok)return;let free;
  wb.edit(p=>{const y=blockOf(p,b.id);y.name=d.name;y.type=d.type;y.params={};for(const s of LIB.blocks[d.type].slots)if(s.k==='par'&&d.p[s.id]!==s.def)y.params[s.id]=d.p[s.id];if(LIB.blocks[d.type].hw){y.params.pin=d.p.pin||'';y.params.pin2=d.p.pin2||'';free=!LIB.assign(p,y);}LIB.refit(p);});
  if(free)toast(LIB.messages.noPins,true);
 }
 async function sensorLimits(d){
  const p=d.p,u=unit(p.cat,p.unit)[1],lo=numberBox(p.low,{nan:true}),hi=numberBox(p.high,{nan:true});let outside=p.outside;
  await dialog({title:'Sensor Limits',body:[lines(line('Low Limit',lo,u),line('High Limit',hi,u)),group('Sensor Readings Outside Limit',radios('outside',[[0,'Value is INVALID outside High Limit and Low Limit'],[1,'Clamp Value as High and Low Limits']],outside,v=>{outside=v;}))],buttons:[['OK',()=>{const a=lo.read(),c=hi.read();if(a===undefined||c===undefined)return undefined;if(a!==null&&c!==null&&a>=c){toast('The high limit must be above the low limit.',true);return undefined;}Object.assign(p,{low:a,high:c,outside});return true;}],['Cancel',false]],focus:lo.el});
 }
 // The network side of a point: a BACnet object, or an NV on LonWorks.
 async function advancedPoint(b,d){
  const p=d.p,lon=SpyModels.of(st.p.model).bus==='lon',o=x.objects.of(b,d),num=(id,q)=>numberBox(p[id],q),has=id=>id in p,boxes=[],nameId=lon?'nvName':'objName',name=h('input',{type:'text',maxlength:lon?16:40,spellcheck:'false',autocomplete:'off'});name.value=p[nameId]||o.name;
  const number=(id,q)=>{const f=num(id,q);boxes.push([id,f]);return f;};let gpu=p.gpu,fail=p.failDetect;const rows=[];
  if(lon&&LIB.blocks[d.type].hw){await Wb.say('Advanced','A physical point has no network variable of its own on a Lon Spyder. Link it to a Network Output to send its value out.');return;}
  if(lon){rows.push(line('Nv Name',name),line('NV type',h('span',{},o.type)),line('Field Name',h('span',{},o.field)),line('Network Data Type',h('span',{},o.snvt)),line('Data Category',h('span',{},units[p.cat][0])));}
  else{const inst=numberBox(p.instance??o.instance,{lo:0,hi:4194302,whole:true});boxes.push(['instance',inst]);rows.push(line('Object Name',name),line('Field Name',h('span',{},'PresentValue')),line('Object Type',h('span',{},o.long)),line('Object Instance',inst));if(has('interval'))rows.push(line('Update Interval',number('interval',{lo:0,hi:15,whole:true}),'s'));}
  if(has('delta'))rows.push(line(lon?'Significant Event Notification':'Sen Delta',number('delta',{lo:0})));if(has('relinquish'))rows.push(line('Relinquish Default',number('relinquish',{})),line('Logic Command Priority',number('priority',{lo:1,hi:16,whole:true})));
  const extra=[];if(has('gpu'))extra.push(lon?check('Guaranteed Periodic Refresh',gpu,v=>{gpu=v?1:0;}):h('div',{class:'line two-up'},check('GPU',gpu,v=>{gpu=v?1:0;}),'Send Heart Beat',number('heartbeat',{lo:0,hi:3600,whole:true}).el,'s'));if(has('failDetect'))extra.push(h('div',{class:'line'},check('Fail Detect',fail,v=>{fail=v?1:0;}),'Update Rate',number('updateRate',{lo:0,hi:3600,whole:true}).el,'s'));
  await dialog({title:'Advanced ('+(OUTPUTS.concat(INPUTS).find(([t])=>t===d.type)[1])+')',body:[group(lon?'NV Composition':'Object Composition',lines(...rows),...extra)],left:help('#network'),buttons:[['OK',()=>{
   const n=name.value.trim();if(!/^[\w .-]+$/.test(n)){toast('Use letters, numbers, spaces and _ in the name.',true);return undefined;}
   if(x.objects.list(st.p).some(q=>q.block!==b.id&&q.name===n)){toast('The name '+n+' is already used.',true);return undefined;}
   const read=boxes.map(([id,f])=>[id,f.read()]);if(read.some(([,v])=>v===undefined))return undefined;const inst=read.find(([id])=>id==='instance')?.[1];
   if(inst!==undefined&&x.objects.list(st.p).some(q=>q.block!==b.id&&q.type===o.type&&q.instance===inst)){toast(o.type+' '+inst+' is already used.',true);return undefined;}
   for(const [id,v]of read)p[id]=id==='instance'&&v===o.instance?p.instance??null:v;p[nameId]=n===o.auto?'':n;if(has('gpu'))p.gpu=gpu;if(has('failDetect'))p.failDetect=fail;return true;}],['Cancel',false]],focus:name});
 }

 // ---- Function blocks: a table of every input and output, plus the settings of the block ----
 async function configureBlock(b){
  const d=LIB.blocks[b.type],p=full(b),name=h('input',{type:'text',maxlength:60,autocomplete:'off',spellcheck:'false'}),checks=[],linked=id=>st.p.links.some(l=>l.to[0]===b.id&&l.to[1]===id),cut=new Set(),shownFor=()=>s=>!s.shown||s.shown(p);name.value=b.name;
  const tableBox=h('div',{class:'conf-box'}),confBox=h('div',{});
  const draw=()=>{
   checks.length=0;
   tableBox.replaceChildren(h('table',{class:'conf'},h('thead',{},h('tr',{},['Property Name','Property Type','Input Type','Property Value','Units','Negate','Property Description'].map(t=>h('th',{scope:'col'},t)))),h('tbody',{},d.slots.filter(s=>s.k!=='par'&&shownFor()(s)).map(s=>{
    if(s.k==='out'){const neg=d.slots.find(q=>q.set&&q.negates&&(q.id==='negate'||q.id==='neg'+s.id.replace(/^OUTPUT/,'')));return h('tr',{},h('td',{},s.label),h('td',{},'Out'),h('td',{}),h('td',{}),h('td',{},s.unit||''),h('td',{},neg?check('',p[neg.id],v=>{p[neg.id]=v?1:0;},{'aria-label':'Negate '+s.label}):''),h('td',{},SpyHelp.slot(b.type,s.id)));}
    const par=slotOf(d,s.id+'Par'),live=linked(s.id)&&!cut.has(s.id),how=live?'c':p[par.id]===null||p[par.id]===undefined?'u':'k',value=s.opts?choice([...(how==='k'?[]:[['','']]),...s.opts],how==='k'?p[par.id]:'',v=>{p[par.id]=v===''?null:+v;draw();},{'aria-label':s.label+' value',disabled:live}):null,box=s.opts?null:numberBox(p[par.id],{nan:true,'aria-label':s.label+' value',disabled:how!=='k',change:v=>{p[par.id]=v;}});
    if(box&&how==='k')checks.push(()=>{const v=box.read();if(v===undefined)return false;p[par.id]=v;return true;});
    const neg=slotOf(d,s.id+'Neg');
    return h('tr',{},h('td',{},s.label),h('td',{},'In'),h('td',{},choice([['u','Unconnected'],['k','Constant'],...(linked(s.id)?[['c','Connected']]:[])],how,v=>{if(v==='c')cut.delete(s.id);else if(linked(s.id))cut.add(s.id);if(v!=='c')p[par.id]=v==='k'?par.def??s.opts?.[0]?.[0]??0:null;draw();},{'aria-label':s.label+' input type'})),h('td',{},value||box.el),h('td',{},s.unit||''),h('td',{},neg?check('',p[neg.id],v=>{p[neg.id]=v?1:0;},{'aria-label':'Negate '+s.label}):''),h('td',{},SpyHelp.slot(b.type,s.id)));
   }))));
   const rows=d.slots.filter(s=>s.set&&!(s.negates)),sp=b.type==='TemperatureSetpointCalculator'&&p.type===0;
   confBox.replaceChildren(...(rows.length?[group('Block Configuration',lines(rows.map(s=>{if(s.t==='b')return line('',check(s.label,p[s.id],v=>{p[s.id]=v?1:0;}));if(s.opts)return line(s.label,choice(s.opts,p[s.id],v=>{p[s.id]=+v;draw();}));const f=numberBox(p[s.id],{lo:s.lo??-Infinity,hi:s.hi??Infinity,whole:s.dec===0&&s.id==='maxStgs'});checks.push(()=>{const v=f.read();if(v===undefined)return false;p[s.id]=v;return true;});if(s.id==='maxStgs')on(f.el,'change',()=>{const v=f.read();if(v!==undefined){p.maxStgs=v;draw();}});return line(s.label,f,s.unit||'');})))]:[]),
    ...(sp?[group('Setpoints of the controller',h('div',{class:'pair'},...[['Cool',0],['Heat',3]].map(([t,k])=>lines(['Occupied','Standby','Unoccupied'].map((n,i)=>{const f=numberBox(points[k+i],{lo:-50,hi:200});checks.push(()=>{const v=f.read();if(v===undefined)return false;points[k+i]=v;return true;});return line(n+' '+t,f,'°F');})))))]:[]));
  };
  const points=[...(st.p.setpoints||[74,76,85,70,68,55])];draw();const body=[h('div',{class:'pair'},lines(line('Block Name',name)),lines(line('Block Type',h('span',{},d.label)))),confBox,tableBox],why=shut()?frozen(body):null;
  const ok=await dialog({title:'Configure Properties',wide:'big',body:[why,...body].filter(Boolean),left:help(b.type),buttons:why?[['Close',false]]:[['OK',()=>{const n=name.value.trim();if(!n){toast('Type a block name.',true);return undefined;}if(st.p.blocks.some(o=>o.id!==b.id&&o.sheet===b.sheet&&o.name===n)){toast('There is already a block named '+n+'.',true);return undefined;}return checks.every(f=>f())?true:undefined;}],['Cancel',false]],focus:why?undefined:name});
  if(!ok)return;
  wb.edit(q=>{const y=blockOf(q,b.id);y.name=name.value.trim();for(const s of d.slots)if(s.k==='par'){if(p[s.id]===s.def)delete y.params[s.id];else y.params[s.id]=p[s.id];}
   const hidden=new Set(d.slots.filter(s=>s.k!=='par'&&s.shown&&!s.shown(p)).map(s=>s.id));q.links=q.links.filter(l=>!(l.to[0]===b.id&&(cut.has(l.to[1])||hidden.has(l.to[1])))&&!(l.from[0]===b.id&&hidden.has(l.from[1])));if(b.type==='TemperatureSetpointCalculator'&&p.type===0)q.setpoints=points;});
 }

 // ---- Schedule: four events a day and ten holidays ----
 const STATES=[[255,'Unconfigured'],[0,'Occupied'],[3,'Standby'],[1,'Unoccupied']],DAY=['Sun','Mon','Tue','Wed','Thu','Fri','Sat','Hol'],LONG=[...Wb.DAYS,'Holiday'],MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
 const time=m=>two(Math.floor(m/60))+':'+two(m%60);
 // One bar for a day. What the day before ended with runs until the first event.
 function dayBar(days,k){const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 1440 10');svg.setAttribute('preserveAspectRatio','none');let now=null;if(k<7)for(let n=1;n<=7&&now===null;n++){const d=days[(k-n+7)%7];if(d.length)now=d.at(-1)[1];}
  const put=(a,b,s)=>{if(b<=a)return;const r=document.createElementNS(NS,'rect');for(const [q,v]of Object.entries({x:a,y:0,width:b-a,height:10,class:'s-'+(s===null?'none':s)}))r.setAttribute(q,v);svg.append(r);};let at=0;for(const [m,s]of days[k]){put(at,m,now);at=m;now=s;}put(at,1440,now);return svg;}
 const US=['1-1+1','5-W15+1','7-4+1','9-W11+1','11-W44+2','12-24+3'];
 const holidayText=t=>{const a=/^(\d+)-(?:(\d+)|W(\d)(\d))\+(\d+)$/.exec(t);return (a[2]?MONTHS[a[1]-1]+' '+a[2]:['First','Second','Third','Fourth','Last'][a[4]-1]+' '+Wb.DAYS[a[3]]+' of '+MONTHS[a[1]-1])+', '+a[5]+(a[5]==='1'?' day':' days');};
 async function schedule(b){
  const p=full(b),days=LIB.dayEvents(p.events),hol=String(p.holidays||'').split(',').filter(Boolean);let day=1,tab='s',copied=null;const box=h('div',{});
  const week=()=>{
   const list=h('div',{class:'week',role:'listbox','aria-label':'Schedule Summary'},DAY.map((n,k)=>{const r=h('div',{class:'day',role:'option',tabindex:k===day?0:-1,'aria-selected':String(k===day)},n,dayBar(days,k));const go=()=>{if(k===day||schedule.apply()){day=k;draw();}};on(r,'click',go);on(r,'contextmenu',e=>{e.preventDefault();go();});return r;}));
   on(list,'keydown',e=>{const s={ArrowUp:-1,ArrowDown:1}[e.key];if(s){e.preventDefault();if(!schedule.apply())return;day=Math.max(0,Math.min(7,day+s));draw();box.querySelector('.day[tabindex="0"]').focus();}});
   const rows=[0,1,2,3].map(k=>{const e=days[day][k],s=choice(STATES,e?e[1]:255,null,{'aria-label':'Event'+(k+1)+' state'}),t=h('input',{type:'time','aria-label':'Event'+(k+1)+' time'});t.value=e?time(e[0]):'';on(s,'change',()=>{if(s.value!=='255'&&!t.value)t.value=['08:00','18:00','12:00','22:00'][k];});return [s,t,h('div',{class:'event'},h('span',{},'Event'+(k+1)),s,t)];});
   const apply=()=>{const list=[];for(const [s,t]of rows){if(s.value==='255')continue;const m=/^(\d\d):(\d\d)/.exec(t.value);if(!m){t.setAttribute('aria-invalid','true');t.focus();toast('Pick a time for every event.',true);return false;}list.push([+m[1]*60+ +m[2],+s.value]);}list.sort((a,c)=>a[0]-c[0]);if(list.some((e,k)=>k&&e[0]===list[k-1][0])){toast('Two events have the same time.',true);return false;}days[day]=list;return true;};
   schedule.apply=apply;const btn=(l,f,off)=>h('button',{type:'button',disabled:!!off,onclick:f},l);
   return [h('b',{},'Schedule Summary'),h('div',{class:'hours'},['00:00','06:00','12:00','18:00','24:00'].map(t=>h('span',{},t))),list,h('p',{class:'legend'},[['none','No Event'],[0,'Occupied'],[1,'Unoccupied'],[3,'Standby']].map(([c,t])=>h('span',{},h('i',{class:'s-'+c}),t))),
    group('Events for '+LONG[day],rows.map(r=>r[2]),h('div',{class:'buttons'},btn('Apply Event',()=>{if(apply())draw();}),btn('Copy',()=>{if(apply()){copied=[...days[day].map(e=>[...e])];draw();}}),btn('Paste',()=>{days[day]=copied.map(e=>[...e]);draw();},!copied),btn('Delete',()=>{days[day]=[];draw();})))];
  };
  const holidays=()=>{
   schedule.apply=()=>true;let kind=0;const month=choice(MONTHS.map((m,i)=>[i+1,m]),1),date=choice(Array.from({length:31},(_,i)=>[i+1,i+1]),1),nth=choice([[1,'First'],[2,'Second'],[3,'Third'],[4,'Fourth'],[5,'Last']],1),wd=choice(Wb.DAYS.map((n,i)=>[i,n]),1),dur=numberBox(1,{lo:1,hi:255,whole:true}),pick=pickList('Holiday List',hol.map((t,k)=>({key:String(k),name:holidayText(t)})),{sel:new Set()});
   const dateRow=line('Date',date),dayRow=line('Day',nth,wd),flip=()=>{for(const e of dateRow)e.hidden=kind===1;for(const e of dayRow)e.hidden=kind===0;};
   const kinds=radios('hk',[[0,'Specific date for every year'],[1,'Weekday/Month for every year']],0,v=>{kind=v;flip();});flip();
   const add=t=>{if(hol.length>=10){toast('The list holds ten holidays.',true);return;}if(!hol.includes(t))hol.push(t);};
   return [h('div',{class:'stack'},kinds),lines(line('Month',month),dateRow,dayRow,line('Duration',dur,'days')),h('div',{class:'moves'},h('button',{type:'button',onclick:()=>{const n=dur.read();if(n===undefined)return;add(month.value+'-'+(kind?'W'+wd.value+nth.value:date.value)+'+'+n);draw();}},'Add >>'),h('button',{type:'button',onclick:()=>{const k=[...pick.sel][0];if(k!==undefined){hol.splice(+k,1);draw();}}},'<< Remove')),h('b',{},'Holiday List'),pick.el,h('div',{class:'buttons'},h('button',{type:'button',onclick:()=>{for(const t of US)add(t);draw();}},'Load US Holidays'))];
  };
  const draw=()=>box.replaceChildren(h('div',{class:'seg',role:'tablist'},[['s','Scheduling'],['h','Holidays']].map(([k,l])=>h('button',{type:'button',role:'tab','aria-selected':String(tab===k),onclick:()=>{if(schedule.apply()){tab=k;draw();}}},l))),...(tab==='s'?week():holidays()));
  schedule.apply=()=>true;draw();
  if(await dialog({title:'Configure Schedule Block',wide:'mid',body:box,left:help('Schedule'),buttons:[['Ok',()=>schedule.apply()?true:undefined],['Cancel',false]]})){
   const events=days.map(d=>d.map(([m,s])=>s+'@'+m).join(',')).join('/');wb.edit(q=>{const y=blockOf(q,b.id);y.params.events=events==='///////'?'':events;y.params.holidays=hol.join(',');},{free:true});x.restart('The schedule changed, so the simulation starts over.');}
 }
 // ---- Wall modules ----
 async function wallModule(b){
  const p=full(b),name=h('input',{type:'text',maxlength:60});name.value=b.name;const mins=numberBox(p.minutes,{lo:0,hi:1080,whole:true});
  const body=[lines(line('Block Name',name),line('Block Type',h('span',{},'Conventional Wall Module')),line('Select Model',choice([['a','T7770s and TR20 Series']],'a')),line('Override Type',choice([[0,'NORMAL_OVERRIDE'],[1,'BYPASS_ONLY_OVERRIDE'],[2,'OVERRIDE_DISABLED']],p.type,v=>{p.type=+v;}))),group('Bypass Time Source',radios('bts',[[0,'Fixed Parameter'],[1,'Variable Input']],p.source,v=>{p.source=v;mins.el.disabled=v===1;}),lines(line('Time In Minutes',mins,'0 to 1080')))];mins.el.disabled=p.source===1;const why=shut()?frozen(body):null;
  if(await dialog({title:'Conventional Wall Module',wide:'mid',body:[why,...body].filter(Boolean),left:help(b.type),buttons:why?[['Close',false]]:[['Finish',()=>{const v=p.source?p.minutes:mins.read();if(v===undefined||!name.value.trim())return undefined;p.minutes=v;return true;}],['Cancel',false]]}))wb.edit(q=>{const y=blockOf(q,b.id);y.name=name.value.trim();Object.assign(y.params,{type:p.type,source:p.source,minutes:p.minutes});});
 }
 async function sbus(b){
  const p=full(b),name=h('input',{type:'text',maxlength:60});name.value=b.name;const addr=numberBox(p.address,{lo:1,hi:15,whole:true}),off=numberBox(p.offset,{lo:-10,hi:10}),box=(id,l)=>h('div',{},check(l,p[id],v=>{p[id]=v?1:0;}));
  const body=[lines(line('Block Name',name),line('Select Model',choice(LIB.blocks.SBusWallModule.slots.find(s=>s.id==='model').opts,p.model,v=>{p.model=+v;if(+v===2)addr.el.value='1';})),line('Address',addr,'1 to 15, one for each wall module')),group('Sensors',h('div',{},check('Temperature',1,null,{disabled:true})),box('humidity','Humidity'),box('co2','CO2'),lines(line('Temperature offset',off,'°F'))),group('Tenant',box('setpoint','Room setpoint (ROOMSP)'),box('occ','Occupancy override (OCC_OVRD)'),box('fan','Fan command (FAN_CMD)'))],why=shut()?frozen(body):null;
  if(await dialog({title:'S-Bus Wall Module',wide:'mid',body:[why,...body].filter(Boolean),left:help(b.type),buttons:why?[['Close',false]]:[['Finish',()=>{const a=addr.read(),o=off.read();if(a===undefined||o===undefined||!name.value.trim())return undefined;Object.assign(p,{address:a,offset:o});return true;}],['Cancel',false]]}))wb.edit(q=>{const y=blockOf(q,b.id);y.name=name.value.trim();for(const k of ['model','address','humidity','co2','setpoint','occ','fan','offset'])y.params[k]=p[k];const gone=new Set(LIB.blocks.SBusWallModule.slots.filter(s=>s.shown&&!s.shown(y.params)).map(s=>s.id));q.links=q.links.filter(l=>!(l.from[0]===b.id&&gone.has(l.from[1])));});
 }
 function configure(b){
  const t=b.type;if(LIB.blocks[t].point)return configurePoint(b);if(t==='Schedule')return schedule(b);if(t==='ConventionalWallModule')return wallModule(b);if(t==='SBusWallModule')return sbus(b);if(LIB.blocks[t].folder)return wb.go(b.id);if(t==='PassThru')return wb.rename(b);return configureBlock(b);
 }

 // ---- Forcing values ----
 // Which outputs and points can be forced now: software points always, everything else in a simulation.
 const forceable=()=>{const sim=x.mode==='sim';return st.p.blocks.flatMap(b=>{const d=LIB.blocks[b.type];if(d.folder||d.pass)return [];if(d.point)return b.type==='NetworkOutput'||(!sim&&(d.hw||b.type==='Constant'))?[]:[{b,slot:d.side==='out'?'in':'Out'}];if(!sim)return [];return d.slots.filter(s=>s.k==='out'&&(!s.shown||s.shown(wb.params(b)))).map(s=>({b,slot:s.id}));});};
 const MODES={e:'Emergency Override',E:'Emergency Auto',o:'Override',a:'Auto',s:'Set',S:'Clear Set',sine:'Sine',cosine:'Cosine',range:'Range',W:'Clear Sine/Cos/Range'};
 const modesFor=e=>{const sim=x.mode==='sim',t=e.b.type;return ['e','E','o','a',...(t==='NetworkInput'||t==='NetworkSetpoint'?['s']:[]),...(t==='NetworkInput'?['S']:[]),...(sim?['sine','cosine','range','W']:[])];};
 const active=(f,b)=>f?.e!==undefined?'e':f?.o!==undefined?'o':f?.w?f.w.kind:f?.s!==undefined?'s':b.type==='NetworkSetpoint'?'s':'a';
 function applyForce(e,mode,v,lo,hi){
  const key=e.b.id+'.'+e.slot,f={...x.force[key]};
  if(mode==='e')f.e=v;else if(mode==='E')delete f.e;else if(mode==='o')f.o=v;else if(mode==='a')delete f.o;else if(mode==='S')delete f.s;else if(mode==='W')delete f.w;
  else if(mode==='s'){if(e.b.type==='NetworkSetpoint'){wb.edit(p=>{blockOf(p,e.b.id).params.value=v;},{free:true});x.write(e.b.id,'value',v);delete f.o;}else f.s=v;}else f.w={kind:mode,lo,hi};
  if(Object.keys(f).length)x.force[key]=f;else delete x.force[key];
 }
 const nowValue=e=>{const c=x.controller();if(!c?.cells.has(e.b.id))return wb.get(e.b,'value')??0;return e.slot==='in'?c.cells.get(e.b.id).s.value??0:c.output(e.b.id,e.slot);};
 async function force(only){
  const list=forceable().filter(e=>!only||e.b.id===only);if(!list.length){toast(only?'This point can’t be forced in '+x.modeName()+'.':'There is nothing to force. Add a Network Input or Network Setpoint first.',true);return;}
  const path=h('p',{class:'dim'}),rows=list.map(e=>{
   const label=LIB.blocks[e.b.type].point?e.b.name:e.b.name+'.'+e.slot,f=x.force[e.b.id+'.'+e.slot],p=wb.params(e.b),u=LIB.blocks[e.b.type].point?unit(p.cat,p.unit):null,start=active(f,e.b),v=start==='e'?f.e:start==='o'?f.o:start==='s'?f?.s??p.value:nowValue(e),mode=choice(modesFor(e).map(m=>[m,MODES[m]]),start,null,{'aria-label':label+' mode'}),value=numberBox(v===null||v===undefined||!Number.isFinite(v)?null:Math.round(v*1e4)/1e4,{nan:true,'aria-label':label+' value'}),lo=numberBox(f?.w?.lo??0,{'aria-label':label+' lower range'}),hi=numberBox(f?.w?.hi??100,{'aria-label':label+' upper range'});let touched=false;
   const turn=()=>{const m=mode.value,wave=['sine','cosine','range'].includes(m);value.el.disabled=!['e','o','s'].includes(m);lo.el.disabled=hi.el.disabled=!wave;};turn();on(mode,'change',()=>{touched=true;turn();});for(const i of [value.el,lo.el,hi.el])on(i,'input',()=>{touched=true;});
   const tr=h('tr',{},h('td',{},label),h('td',{},mode),h('td',{},u?u[0]:slotOf(LIB.blocks[e.b.type],e.slot).unit||''),h('td',{},value.el),h('td',{},lo.el),h('td',{},hi.el));on(tr,'focusin',()=>{path.textContent='Selected point path: '+x.path(e.b)+(LIB.blocks[e.b.type].point?'':'.'+e.slot);});
   return {e,mode,value,lo,hi,tr,get touched(){return touched;}};});
  let clear=false;
  const ok=await dialog({title:'Force Values',wide:'big',body:[h('p',{class:'dim'},'Text or an empty value makes the point invalid (nan).'),h('div',{class:'conf-box'},h('table',{class:'conf force'},h('thead',{},h('tr',{},['Input Point Name','Mode','Units','Value','Lower Range','Upper Range'].map(t=>h('th',{scope:'col'},t)))),h('tbody',{},rows.map(r=>r.tr)))),path],left:[...help('#force'),['Clear All',()=>{clear=true;return true;}]],
   buttons:[['OK',()=>{const plan=[];for(const r of rows){if(!r.touched)continue;const m=r.mode.value;let v,lo,hi;if(['e','o','s'].includes(m)){const t=r.value.el.value.trim().replace(',','.');v=t===''||!Number.isFinite(Number(t))?null:Number(t);const p=wb.params(r.e.b);if(r.e.b.type==='ModulatingInput'&&v!==null&&((p.low!==null&&v<p.low)||(p.high!==null&&v>p.high)))v=null;}else if(['sine','cosine','range'].includes(m)){lo=r.lo.read();hi=r.hi.read();if(lo===undefined||hi===undefined)return undefined;if(lo>=hi){toast('The upper range must be above the lower range.',true);return undefined;}}plan.push([r.e,m,v,lo,hi]);}for(const a of plan)applyForce(...a);return true;}],['Cancel',false]],focus:rows[0].mode});
  if(!ok)return;if(clear)x.clearForce();x.forced();
 }
 // ---- Watch points ----
 async function selectPoints(){
  const outs=b=>LIB.blocks[b.type].slots.filter(s=>s.k==='out'&&(!s.shown||s.shown(wb.params(b)))).map(s=>s.id),usable=st.p.blocks.filter(b=>!LIB.blocks[b.type].folder&&!LIB.blocks[b.type].pass),slots=b=>LIB.blocks[b.type].side==='out'?['in']:outs(b);
  let chosen=(st.p.watch||[]).filter(w=>x.watchPart(w)),block='all';const label=w=>{const [b,s]=x.watchPart(w);return b.name+'.'+s;},all=b=>slots(b).map(s=>b.id+'.'+s);
  const path=h('p',{class:'dim'}),left=pickList('Select Function Block',[{key:'all',name:'All'},...usable.map(b=>({key:b.id,name:b.name,art:()=>x.art(b)}))],{sel:new Set(['all']),change:()=>{block=[...left.sel][0];mid.sel.clear();mid.set(options());}});
  const options=()=>(block==='all'?usable.flatMap(all):all(blockOf(st.p,block))).filter(w=>!chosen.includes(w)).map(w=>({key:w,name:block==='all'?label(w):x.watchPart(w)[1]}));
  const tell=l=>()=>{const w=[...l.sel].at(-1);path.textContent=w?'Selected Point Path: '+x.path(x.watchPart(w)[0])+'.'+x.watchPart(w)[1]:'';},put=list=>{chosen=[...chosen,...list.filter(w=>!chosen.includes(w))].slice(0,60);redraw();},drop=list=>{chosen=chosen.filter(w=>!list.includes(w));redraw();};
  const mid=pickList('Select Output Point',options(),{many:true,change:()=>tell(mid)(),open:k=>put([k])}),right=pickList('PointName',[],{many:true,change:()=>tell(right)(),open:k=>drop([k])}),redraw=()=>{mid.set(options());right.set(chosen.map(w=>({key:w,name:label(w)})));};redraw();
  const ok=await dialog({title:'Select points for Watch Window',wide:'big',body:[h('div',{class:'picks'},h('div',{},h('b',{},'Select Function Block'),left.el),h('div',{},h('b',{},'Select Output Point'),mid.el),h('div',{},h('b',{},'PointName'),right.el)),h('div',{class:'moves'},h('button',{type:'button','aria-label':'Add the selected points',onclick:()=>put([...mid.sel])},'→'),h('button',{type:'button','aria-label':'Remove the selected points',onclick:()=>drop([...right.sel])},'←')),path,h('p',{class:'dim'},'Up to 60 points. On a real network many watched points slow the controller down.')],left:help('#watch')});
  if(ok){wb.edit(p=>{p.watch=chosen;},{free:true});x.watchOpen=chosen.length>0;x.dock();}
 }
 // ---- Simulation Settings ----
 async function simulationSetup(){
  const s={...x.setup},num=(id,q)=>numberBox(s[id],{whole:true,lo:0,...q}),hh=num('h',{hi:999,'aria-label':'Hours'}),mm=num('m',{hi:59,'aria-label':'Mins'}),ss=num('s',{hi:59,'aria-label':'Secs'}),steps=num('steps',{lo:1,hi:100000,'aria-label':'Number of steps'}),date=h('input',{type:'date','aria-label':'Start date'}),clock=h('input',{type:'time','aria-label':'Start time'}),t=new Date(s.start??x.clock());date.value=t.toISOString().slice(0,10);clock.value=t.toISOString().slice(11,16);
  const turn=()=>{for(const f of [hh,mm,ss])f.el.disabled=s.kind!=='time';steps.el.disabled=s.kind!=='step';date.disabled=clock.disabled=!s.startOn;};
  const body=[group('Simulation Speed',radios('ss',[['fast','Simulate As Fast As Possible'],['real','Simulate at the speed of controller (1 second per loop)']],s.speed,v=>{s.speed=v;})),
   group('Simulation Settings',h('div',{class:'line'},radios('sk',[['time','Time Simulation']],s.kind,v=>{s.kind=v;turn();}),'Hours',hh.el,'Mins',mm.el,'Secs',ss.el),h('div',{class:'line'},radios('sk',[['cont','Continuous Simulation']],s.kind,v=>{s.kind=v;turn();})),h('div',{class:'line'},radios('sk',[['step','Step Simulation']],s.kind,v=>{s.kind=v;turn();}),'Number Of Steps',steps.el)),
   h('div',{class:'line'},check('Set Start Time As',s.startOn,v=>{s.startOn=v;turn();}),date,clock)];turn();
  const ok=await dialog({title:'Simulation Settings',wide:'mid',body,left:help('#simulate'),buttons:[['OK',()=>{for(const [k,f]of [['h',hh],['m',mm],['s',ss],['steps',steps]]){if(f.el.disabled)continue;const v=f.read();if(v===undefined)return undefined;s[k]=v;}if(s.kind==='time'&&!(s.h||s.m||s.s)){toast('Set how long the simulation runs.',true);return undefined;}if(s.startOn){const at=Date.parse(date.value+'T'+clock.value+':00Z');if(!Number.isFinite(at)){toast('Pick a start date and time.',true);return undefined;}s.start=at;}return true;}],['Cancel',false]]});
  if(!ok||JSON.stringify(s)===JSON.stringify(x.setup))return;
  if(x.mode==='sim'&&!await Wb.sure('Simulation Type Change Confirmation','Changing these settings starts the simulation over. Do you want to continue?','Yes','No'))return;
  x.setup=s;wb.save();if(x.mode==='sim')x.simulate();
 }
 // ---- Download ----
 async function download(){
  let kind='full';const quick=!!x.field.program&&x.sameShape();
  if(!await dialog({title:'Spyder Download',body:group('Spyder Download Parameters',radios('dl',[['full','Full Download'],['quick','Parameters Only Download (Quick)',!quick]],'full',v=>{kind=v;}).map(r=>h('div',{},r))),left:help('#download')}))return;
  const found=LIB.check(st.p),bad=found.filter(f=>f.level==='error');if(bad.length){x.field.status='Validation Error';wb.render();results('Validation Error',found);return;}
  if(x.field.program&&x.field.changed&&!await Wb.sure('Spyder Download','A network setpoint or schedule change has occurred since the last download. The download replaces it with the values on the wire sheet. Continue?','Yes','No'))return;
  await x.download(kind);
 }
 function results(title,list){
  const icon=f=>SimIcons.warn(f.level==='error'?'fault':'sync'),rows=list.map(f=>h('li',{},icon(f),h('span',{},f.text),f.block?h('button',{type:'button',class:'link-to',onclick:e=>{e.target.closest('dialog').close();const b=blockOf(st.p,f.block);if(b)wb.go(b.sheet,b.id,false);}},'Go to'):null));
  return dialog({title,wide:'mid',body:list.length?h('ul',{class:'check-list'},rows):h('p',{},'No errors and no warnings.'),left:help('#download'),buttons:[['OK',true]]});
 }
 // ---- Actions of the device ----
 async function calibrate(){
  const c=x.field.ctl,list=c.program.blocks.filter(b=>b.type==='ModulatingInput'&&!['pulses/hr','pulses/s','sylk'].includes(sensors[b.params.type??5].sig));if(!list.length){Wb.say('Calibrate Sensors','No sensors configured. Download a program with a modulating input first.');return;}
  const rows=list.map(b=>{const p=c.params(c.cells.get(b.id)),u=unit(p.cat,p.unit),v=()=>c.output(b.id,'Out'),actual=h('td',{}),off=h('td',{}),edit=numberBox(null,{nan:true,'aria-label':'Edit value for '+b.name});const show=()=>{const now=v();actual.textContent=now===null?'nan':now.toFixed(2)+' '+u[1];off.textContent=(c.cells.get(b.id).block.params.offset||0).toFixed(2);};show();
   return {b,edit,show,v,tr:h('tr',{},h('td',{},b.name),h('td',{},sensors[p.type].label),actual,h('td',{},edit.el),off)};});
  const go=()=>{for(const r of rows){const t=r.edit.read(),now=r.v();if(t===null||t===undefined||now===null)continue;const old=c.cells.get(r.b.id).block.params.offset||0,next=Math.round((old+t-now)*100)/100;x.write(r.b.id,'offset',next);const mine=blockOf(st.p,r.b.id);if(mine)wb.edit(p=>{blockOf(p,r.b.id).params.offset=next;},{free:true});r.edit.el.value='';}x.fieldStep();for(const r of rows)r.show();};
  await dialog({title:'Calibrate Sensors',wide:'mid',body:[h('p',{class:'dim'},'Type what a trusted thermometer or meter reads in Edit Value. Calibrate stores the difference as the offset of the sensor.'),h('div',{class:'conf-box'},h('table',{class:'conf'},h('thead',{},h('tr',{},['Name','Sensor Type','Actual Value','Edit Value','Offset'].map(t=>h('th',{scope:'col'},t)))),h('tbody',{},rows.map(r=>r.tr))))],left:help('#actions'),buttons:[['Calibrate',()=>{go();return undefined;}],['Refresh',()=>{for(const r of rows)r.show();return undefined;}],['Close',true]]});wb.tick();
 }
 async function diagnose(){
  const c=x.field.ctl,list=c.program.blocks.filter(b=>LIB.blocks[b.type].hw&&LIB.blocks[b.type].side==='out');if(!list.length){Wb.say('Diagnose Outputs','No outputs configured. Download a program with a physical output first.');return;}
  const rows=list.map(b=>{const bin=b.type==='BinaryOutput',key=b.id+'.in',f=x.field.force[key],cell=()=>c.cells.get(b.id),now=h('td',{}),edit=bin?choice([[0,'False'],[1,'True']],f?.o?1:0,null,{'aria-label':'Edit value for '+b.name}):numberBox(f?.o??0,{lo:0,hi:100,'aria-label':'Edit value for '+b.name}),man=h('input',{type:'checkbox','aria-label':'Manual mode for '+b.name});man.checked=f?.o!==undefined;const show=()=>{const v=cell().s.value;now.textContent=v===null||v===undefined?'nan':bin?v?'True':'False':v.toFixed(1)+' %';};show();return {b,key,edit,bin,man,show,tr:h('tr',{},h('td',{},b.name),h('td',{},b.params.pin||'none'),now,h('td',{},edit.el||edit),h('td',{},man))};});
  const set=()=>{for(const r of rows){const v=r.bin?+r.edit.value:r.edit.read();if(v===undefined)return;const f={...x.field.force[r.key]};if(r.man.checked)f.o=v;else delete f.o;if(Object.keys(f).length)x.field.force[r.key]=f;else delete x.field.force[r.key];}x.fieldStep();for(const r of rows)r.show();wb.save();toast('Written to the controller at priority 8.');};
  await dialog({title:'Diagnose Outputs',wide:'mid',body:[h('p',{class:'dim'},'Tick Enable Manual Mode, type a value and press Set. The output stays in manual until you clear the box or choose Set Outputs to Auto.'),h('div',{class:'conf-box'},h('table',{class:'conf'},h('thead',{},h('tr',{},['Name','Terminal','Actual Value','Edit Value','Enable Manual Mode'].map(t=>h('th',{scope:'col'},t)))),h('tbody',{},rows.map(r=>r.tr))))],left:help('#actions'),buttons:[['Set',()=>{set();return undefined;}],['Refresh',()=>{for(const r of rows)r.show();return undefined;}],['Close',true]]});wb.tick();
 }
 async function setTime(){const at=await clockDialog('Set Time',x.field.ctl.clock);if(at!==null){x.field.ctl.clock=at;wb.tick();wb.save();toast('The controller’s clock is set.');}}
 async function clockDialog(title,now){const t=new Date(now).toISOString(),d=h('input',{type:'date','aria-label':'Date'}),c=h('input',{type:'time','aria-label':'Time'});d.value=t.slice(0,10);c.value=t.slice(11,16);let at=null;const ok=await dialog({title,body:lines(line('Date',d),line('Time',c)),buttons:[['OK',()=>{at=Date.parse(d.value+'T'+c.value+':00Z');if(!Number.isFinite(at)){toast('Pick a date and a time.',true);return undefined;}return true;}],['Cancel',false]]});return ok?at:null;}
 return {configure,force,forceable,applyForce,active,MODES,modesFor,selectPoints,simulationSetup,download,results,calibrate,diagnose,setTime,clockDialog,enumOf,dayBar};
};

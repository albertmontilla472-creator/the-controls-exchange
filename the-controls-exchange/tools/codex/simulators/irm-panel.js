// The right side of the IRM simulator: the controller's I/O, the BACnet points of the station and the Help pages.
const IrmPanel=(()=>{
 let x,h,$,parts=[],shown='';
 const f=(v,d=1)=>v===null||v===undefined||!Number.isFinite(v)?'--':v.toFixed(d);
 const live=(el,fn)=>{parts.push([el,fn]);return el;};

 function start(ctx){
  x=ctx;h=x.h;$=x.$;
  $('run').addEventListener('click',x.toggleRun);
  for(const b of $('speeds').children)b.addEventListener('click',()=>{x.st.speed=+b.dataset.speed;x.st.run=true;render();});
  $('clock').addEventListener('click',x.setClock);
 }
 function render(){
  const {st}=x,points=st.tab==='points';$('run').replaceChildren(x.icon(st.run?'pause':'run'));$('run').setAttribute('aria-label',st.run?'Pause controller':'Run controller');$('run').title=st.run?'Pause controller':'Run controller';
  for(const b of $('speeds').children)b.setAttribute('aria-pressed',String(+b.dataset.speed===st.speed));
  for(const b of $('tabs').children){const on=b.dataset.tab===st.tab;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;}
  $('panel').setAttribute('aria-labelledby','tab-'+st.tab);
  const key=points?'points:'+JSON.stringify(st.p.points||[])+[...x.ctl.cells.values()].map(c=>c.live?.oos?c.block.id:'').join('')+x.ctl.program.blocks.length:st.tab==='help'?'help:'+st.help:'io:'+JSON.stringify(st.p.blocks.filter(b=>x.def(b).physical).map(b=>[b.id,b.name,b.params]))+st.p.model+x.ctl.program.blocks.length+'.'+x.bench.loads;
  if(key!==shown){const same=shown.split(':')[0]===key.split(':')[0]&&st.tab!=='help',top=$('panel').scrollTop;shown=key;parts=[];$('panel').replaceChildren(...(points?pointsTab:st.tab==='help'?helpTab:ioTab)());$('panel').scrollTop=same?top:0;}
  tick();
 }

 // ---- Simulator, I/O: every terminal the program uses. Inputs are set here, outputs are shown. ----
 const charOf=(b,p)=>b.type==='UioTerminal'?p.charPar:p.characteristic;
 const kindOf=(b,p)=>b.type==='BiTerminal'||(b.type==='UioTerminal'?p.typePar===0:charOf(b,p)>=100)?'contact':IrmBench.kindOf(charOf(b,p));
 function pinButton(){const b=h('button',{type:'button',class:'hold'},'Hold to press the Service Pin');const set=v=>()=>{x.bench.servicePin=v;b.classList.toggle('down',v);x.tick();};b.addEventListener('pointerdown',set(true));for(const e of ['pointerup','pointerleave','pointercancel','blur'])b.addEventListener(e,()=>{if(x.bench.servicePin)set(false)();});b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)set(true)();});b.addEventListener('keyup',set(false));return b;}
 // A number box and a slider for the same value.
 function dial(pin,kind,[lo,hi],step,unit,wide){
  const by=x.bench.at(pin,kind),n=h('input',{type:'number',min:wide?.[0]??lo,max:wide?.[1]??hi,step,'aria-label':pin+' value in '+unit}),r=h('input',{type:'range',min:lo,max:hi,step,'aria-label':pin+' slider'});n.value=r.value=by.value;
  const set=(v,from)=>{if(v===''||!Number.isFinite(+v))return;const now=x.bench.set(pin,kind,{value:+v});(from===n?r:n).value=now.value;x.save();x.tick();};n.addEventListener('input',()=>set(n.value,n));n.addEventListener('change',()=>{n.value=x.bench.at(pin,kind).value;});r.addEventListener('input',()=>set(r.value,r));return [h('span',{class:'with-unit'},n,unit),r];
 }
 function ioTab(){
  const {st,LIB,bench,ctl}=x,on=type=>st.p.blocks.filter(b=>b.type===type),list=st.p.blocks.filter(b=>LIB.PINS[b.type]).map(b=>({b,p:x.params(b),pin:LIB.pinName(b.type,x.get(b,'pin'))})).filter(e=>e.pin).sort((a,b)=>a.pin.localeCompare(b.pin,'en',{numeric:true}));
  const head=(name,b,value)=>h('div',{class:'io-top'},h('b',{},name),h('button',{type:'button',class:'link-to',onclick:()=>x.show('io',b.id)},b.name),value);
  const card=e=>{
   const {b,p,pin}=e,input=!!x.def(b).input?.(p),kind=kindOf(b,p),slot=SimEngine.slotOf(x.def(b),b.type==='UioTerminal'?'charPar':'characteristic'),how=SimEngine.showParam(slot,charOf(b,p),p),pulse=/Counter/.test(how);
   const value=live(h('output',{}),()=>{if(!ctl.cells.has(b.id))return 'not taught';const v=ctl.output(b.id,'out');if(v===null)return input?'no value':'off';if(v===Infinity)return 'open, +inf';if(v===-Infinity)return 'shorted, -inf';if((kind==='contact'&&!pulse)||b.type==='BoTerminal'||p.typePar===1)return v?'true':'false';if(pulse)return f(v,0)+(v===1?' pulse':' pulses');return f(v,kind==='ohms'?0:undefined)+(kind==='temp'?' °F':kind==='ohms'?' mΩ':' %')+(input||bench.out[pin]===undefined?'':', '+f(bench.out[pin])+(/20 mA$/.test(how)?' mA':' V'));});
   const box=h('div',{class:'io'},head(pin,b,value),b.type==='BoTerminal'?null:h('p',{class:'dim'},how));if(!input)return box;
   if(kind==='contact'){const s=h('select',{'aria-label':pin+' contact'},h('option',{value:'0'},'Contact open'),h('option',{value:'1'},'Contact closed'));s.value=bench.at(pin,kind).value?'1':'0';s.addEventListener('change',()=>{bench.set(pin,kind,{value:+s.value});x.save();x.tick();});box.append(h('div',{class:'hand'},s,pulse?h('button',{type:'button',onclick:()=>{if(s.disabled)return;s.disabled=true;const was=x.ctl.time,put=v=>{bench.set(pin,kind,{value:v});s.value=String(v);x.tick();};put(1);const wait=setInterval(()=>{if(x.ctl.time-was<1&&x.ctl.time>=was&&st.run)return;clearInterval(wait);put(0);s.disabled=false;x.save();},60);}},'Send a pulse'):null));}
   else{
    const row=h('div',{class:'hand'},...{temp:()=>dial(pin,'temp',[30,130],1,'°F',[-40,250]),knob:()=>dial(pin,'knob',[0,100],1,'%'),volts:()=>dial(pin,'volts',[0,10],0.1,'V'),amps:()=>dial(pin,'amps',[0,20],0.1,'mA'),ohms:()=>dial(pin,'ohms',[0,1000],1,'Ω',[0,10000])}[kind]());
    if(kind==='temp'){const s=h('select',{'aria-label':pin+' sensor'},[['good','Sensor good'],['open','Sensor open'],['short','Sensor shorted']].map(([v,l])=>h('option',{value:v},l)));s.value=bench.at(pin,kind).state||'good';s.addEventListener('change',()=>{bench.set(pin,kind,{state:s.value});x.save();x.tick();});row.append(s);}
    box.append(row);
   }
   return box;
  };
  const set=e=>charOf(e.b,e.p)!==-1&&!(e.b.type==='UioTerminal'&&e.p.typePar===-1),isIn=e=>!!x.def(e.b).input?.(e.p),ins=list.filter(e=>set(e)&&isIn(e)).map(card),outs=list.filter(e=>set(e)&&!isIn(e)).map(card),free=list.filter(e=>!set(e));
  for(const b of on('FlowSensor'))ins.push(h('div',{class:'io'},head('Flow',b,live(h('output',{}),()=>ctl.cells.has(b.id)?f(ctl.output(b.id,'flow'),0)+' CFM':'not taught')),h('p',{class:'dim'},'Built-in airflow sensor'),h('div',{class:'hand'},...dial('FLOW','flow',[0,2000],10,'CFM',[0,5000]))));
  for(const b of on('ActuatorPositionFeedback'))outs.push(h('div',{class:'io'},head('Actuator',b,live(h('output',{}),()=>f(bench.damper(),0)+' %')),h('p',{class:'dim'},'Built-in damper actuator, driven by a Floating block on AC1 and AC2')));
  if(!list.length&&!ins.length&&!outs.length)return [h('h2',{},'I/O'),h('p',{},'On board IO is empty, so there is nothing to simulate yet.'),h('ol',{},h('li',{},'Open Control Manager and pick the Device Model Name.'),h('li',{},'In the palette, open PhysicalPoints and Onboard IO Package.'),h('li',{},'Drag the preset of your controller onto On board IO, in the Nav tree under IRM Program. The plus sign next to it does the same.')),h('div',{class:'buttons'},h('button',{type:'button',class:'main',onclick:()=>x.visit('prop','manager')},'Control Manager'),h('button',{type:'button',onclick:()=>x.openPalette('Onboard IO Package')},'Onboard IO Package'))];
  const none=text=>[h('p',{class:'dim'},text)];
  return [h('h2',{},'Inputs'),...(ins.length?ins:none('No terminal is set up as an input. Choose In Type Par and In Characteristic Par in a terminal’s property sheet, for example AnalogInput and NTC20K for a room sensor.')),h('h2',{},'Outputs'),...(outs.length?outs:none('No outputs yet.')),...(free.length?[h('h2',{},'Not set up'),h('div',{class:'free'},free.map(e=>h('button',{type:'button',class:'link-to',onclick:()=>x.visit('prop',e.b.id)},e.pin+(e.b.name.replace(/[^A-Za-z0-9]/g,'')===e.pin.replace('-','')?'':', '+e.b.name))))]:[]),...(on('ServicePinTerminal').length?[pinButton()]:[])];
 }

 // ---- BACnet Points: read and write the points you added ----
 function pointsTab(){
  const {st,station,ctl}=x,S=IrmStation,list=S.points(st.p).filter(p=>p.object),path=p=>{const names=[];for(let at=p.folder;at;at=S.pointOf(st.p,at)?.folder)names.unshift(S.pointOf(st.p,at)?.name);return names.filter(Boolean).join(' / ');};
  const open=(label,main)=>h('button',{type:'button',class:main?'main':'',onclick:()=>{x.visit('points','');if(main)IrmViews.discover();}},x.icon(main?'discover':'points'),label);
  if(!list.length)return [h('h2',{},'BACnet Points'),h('p',{},ctl.program.blocks.length?'Discover reads the BACnet objects of the program in '+x.device()+'. Add the ones you want, then read and override them here.':'The controller has no program yet. Right-click IRM Program and choose Actions, Teach To Controller. Then Discover finds its BACnet objects.'),h('div',{class:'buttons'},open('Discover',true))];
  const card=p=>{
   const act=x.actions(p),by=name=>act.find(a=>a.label===name),button=(label,name=label)=>{const a=by(name);return a?h('button',{type:'button',disabled:!a.run,title:a.tip||null,'aria-label':label+' '+p.name,onclick:()=>a.run()},label):null;};
   const kids=[];if(p.w&&p.t==='b')kids.push(button('Active'),button('Inactive'),button('Auto'));
   else if(p.w){const n=h('input',{type:'text',inputmode:'decimal',class:'num','aria-label':'Value for '+p.name,placeholder:'Value',autocomplete:'off'}),go=()=>{const v=Number(n.value.trim().replace(',','.'));if(n.value.trim()===''||!Number.isFinite(v)){n.setAttribute('aria-invalid','true');n.focus();x.toast('Type a number to override '+p.name+'.',true);return;}n.removeAttribute('aria-invalid');station.override(p,p.t==='e'?Math.round(v):v);n.value='';x.wrote(p,'overridden to '+x.valueText(p,v));};n.addEventListener('keydown',e=>{if(e.key==='Enter')go();});kids.push(n,h('button',{type:'button',disabled:!station.cell(p),'aria-label':'Override '+p.name,onclick:go},'Override'),button('Auto'));}
   else kids.push(button('Set Present Value…','Set Present Value'));
   const c=station.cell(p);if(c&&p.prop==='presentValue'){const box=h('input',{type:'checkbox'});box.checked=!!c.live.oos;box.addEventListener('change',()=>IrmViews.service(p,box.checked));kids.push(h('label',{},box,'Out Of Service'));}
   return h('div',{class:'io'},h('div',{class:'io-top'},h('button',{type:'button',class:'link-to',onclick:()=>x.visit('prop',p.id)},p.name),live(h('output',{}),()=>station.text(p))),h('p',{class:'dim'},[path(p),p.object].filter(Boolean).join(', ')),h('div',{class:'hand'},kids));
  };
  return [h('h2',{},'BACnet Points'),...list.map(card),h('div',{class:'buttons'},open('Point Manager'))];
 }

 // ---- Help ----
 function helpTab(){
  const {st,LIB}=x,go=(page,label,art)=>h('button',{type:'button',class:'help-link',onclick:()=>x.openHelp(page)},art,h('span',{},label)),page=st.help,source=n=>h('p',{class:'dim'},h('a',{href:IrmHelp.url+(n?'#page='+n:''),target:'_blank',rel:'noopener noreferrer'},n?'Honeywell’s block guide, page '+n:'Honeywell’s block guide'),' (PDF, opens in a new tab)');
  const back=h('button',{type:'button',class:'help-link back',onclick:()=>x.openHelp('')},x.icon('back'),h('span',{},'All help pages')),name=t=>LIB.blocks[t]?.label||IrmHelp.later[t][0];
  if(!page)return [h('h2',{},'Help'),...IrmHelp.topics.map(([id,label])=>go('#'+id,label,x.icon('help'))),...LIB.palette.map(([cat,types])=>types?h('details',{},h('summary',{},cat),types.map(t=>go(t,name(t),LIB.blocks[t]?x.badge(LIB.blocks[t].icon):x.badge('text','off')))):go(cat,name(cat),x.icon(LIB.blocks[cat]?LIB.blocks[cat].folder?x.folderArt(LIB.blocks[cat]):'text':IrmHelp.later[cat][4]))),source()];
  if(page[0]==='#'){const [,label,text]=IrmHelp.topics.find(t=>'#'+t[0]===page)||IrmHelp.topics[0];return [back,h('h2',{},label),...text.map(p=>h('p',{},p))];}
  const d=LIB.blocks[page];if(!d){const [label,n,text]=IrmHelp.later[page]||['Help',1,''];return [back,h('h2',{},label),h('p',{class:'note'},IrmHelp.later[page]?.[4]?'It is in the palette of the tool. This simulator already has one.':'Not simulated yet. You can read about it, but not place it.'),h('p',{},text),n?source(n):null].filter(Boolean);}
  const [n,behavior,note]=IrmHelp.pages[page],pars=d.slots.filter(s=>s.k==='par'&&s.id!=='description'&&!s.quiet&&!s.old),twin=new Set(pars.filter(s=>s.id.endsWith('Par')).map(s=>s.id.slice(0,-3)));
  const table=(title,list,cell)=>list.length?[h('h3',{},title),h('table',{},h('tbody',{},list.map(s=>h('tr',{},h('th',{scope:'row'},h('i',{class:'dash t-'+(s.tone||s.t)}),s.label),h('td',{},cell(s))))))]:[];
  const what=s=>s.t==='b'?(s.text?s.text.join(' or '):'true or false'):s.t==='e'?(Array.isArray(s.opts)&&s.opts.length?s.opts.map(([v,l])=>v+' '+l).join(', '):'a choice'):s.t==='s'?'text':'number'+(s.unit?' in '+s.unit:''),first=s=>s.t==='e'&&!Array.isArray(s.opts)?'':SimEngine.showParam(s,s.def,{});
  return [back,h('h2',{},d.folder||d.textBlock?x.icon(d.folder?x.folderArt(d):'text'):x.badge(d.icon),d.label),h('p',{},d.help),behavior.length?h('ul',{},behavior.map(t=>h('li',{},t))):null,note?h('div',{class:'note'},h('b',{},'In this simulator'),h('p',{},note)):null,
   ...table('Outputs',d.slots.filter(s=>s.k==='out'),what),...table('Inputs',d.slots.filter(s=>s.k==='in'),s=>what(s)+(twin.has(s.id)?'. Uses '+s.label+' Par when null':'')+(s.on?'':'. Hidden until linked or pinned')),
   ...table('Settings',pars,s=>s.id==='pin'?'a terminal of the controller':s.t==='e'&&Array.isArray(s.opts)&&s.opts.length>2?[what(s),h('br'),'Starts at '+first(s)]:first(s)==='nan'?'Not set (nan)':first(s)?'Starts at '+first(s):what(s)),source(n)].filter(Boolean);
 }

 function tick(){$('clock').textContent=x.clockText(x.ctl.clock);for(const [el,fn]of parts){const t=fn();if(el.textContent!==t)el.textContent=t;}}
 return {start,render,live:tick};
})();

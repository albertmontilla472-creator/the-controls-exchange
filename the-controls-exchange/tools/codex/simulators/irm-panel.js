// The right side of the IRM simulator: the practice zone, the controller's terminals, the exercise and the Help pages.
const IrmPanel=(()=>{
 let x,h,$,parts={},shown='';
 const KINDS={room:'temp'};
 const f=(v,d=1)=>v===null||v===undefined||!Number.isFinite(v)?'--':v.toFixed(d);
 const zoneOn=()=>Object.keys(x.zone.wiring).length>0;

 function start(ctx){
  x=ctx;h=x.h;$=x.$;
  $('run').addEventListener('click',x.toggleRun);
  for(const b of $('speeds').children)b.addEventListener('click',()=>{x.st.speed=+b.dataset.speed;x.st.run=true;render();});
  $('clock').addEventListener('click',x.setClock);
 }
 function render(){
  const {st}=x;$('run').replaceChildren(x.icon(st.run?'pause':'run'));$('run').setAttribute('aria-label',st.run?'Pause controller':'Run controller');$('run').title=st.run?'Pause controller':'Run controller';
  for(const b of $('speeds').children)b.setAttribute('aria-pressed',String(+b.dataset.speed===st.speed));
  for(const b of $('tabs').children){const on=b.dataset.tab===st.tab;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;}
  $('panel').setAttribute('aria-labelledby','tab-'+st.tab);
  const key=st.tab==='help'?'help:'+st.help:st.tab==='io'?'io:'+JSON.stringify(st.p.blocks.filter(b=>x.def(b).physical).map(b=>[b.id,b.name,b.params]))+Object.keys(x.zone.hand).join()+st.p.model:st.tab==='exercise'?'ex:'+!!st.ex+(st.ex?.at??''):'zone:'+st.p.model+x.zone.set.heat;
  if(key!==shown){const same=shown.split(':')[0]===key.split(':')[0]&&st.tab!=='help',top=$('panel').scrollTop;shown=key;parts={};$('panel').replaceChildren(...{zone:zoneTab,io:ioTab,exercise:exerciseTab,help:helpTab}[st.tab]());$('panel').scrollTop=same?top:0;}
  live();
 }

 // ---- Zone ----
 const slider=(id,label,min,max,step,unit,text)=>{
  const {zone}=x,input=h('input',{type:'range',id:'z-'+id,min,max,step}),value=h('output',{for:'z-'+id});const put=()=>{value.textContent=(text||(v=>v.toLocaleString('en-US')+' '+unit))(zone.set[id]);};
  input.value=zone.set[id];put();input.addEventListener('input',()=>{zone.set[id]=+input.value;put();x.save();});return h('div',{class:'field'},h('label',{for:'z-'+id},label),value,input);
 };
 const choice=(id,label,opts)=>{const {zone}=x,input=h('select',{id:'z-'+id},opts.map(([v,l])=>h('option',{value:v},l)));input.value=String(zone.set[id]);input.addEventListener('change',()=>{zone.set[id]=typeof zone.set[id]==='boolean'?input.value==='true':input.value;x.save();render();});return h('div',{class:'field pickone'},h('label',{for:'z-'+id},label),input);};
 function pinButton(){const b=h('button',{type:'button',class:'hold'},'Hold to press the Service Pin');const set=v=>()=>{x.zone.servicePin=v;b.classList.toggle('down',v);x.tick();};b.addEventListener('pointerdown',set(true));for(const e of ['pointerup','pointerleave','pointercancel','blur'])b.addEventListener(e,()=>{if(x.zone.servicePin)set(false)();});b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)set(true)();});b.addEventListener('keyup',set(false));return b;}
 function zoneTab(){
  if(!zoneOn())return [h('h2',{},'No room on this controller'),h('p',{},'The practice room is wired to the VAV controllers. On the unitary controller you set every input by hand on the I/O tab and watch the outputs there.'),h('button',{type:'button',onclick:()=>x.showTab('io')},'Open I/O'),pinButton()];
  parts.scene=scene();parts.room=chart('Room temperature','°F',1,p=>p.room);parts.cfm=chart('Airflow','CFM',0,p=>p.cfm);
  return [parts.scene.el,
   h('div',{class:'fields'},slider('load','Heat gain in the room',-12000,12000,500,'BTU/h'),slider('supply','Supply air from the AHU',50,95,1,'°F'),slider('static','Duct pressure',0,2,0.1,'inWC',v=>v.toFixed(1)+' inWC'),slider('knob','Setpoint knob',0,100,1,'%'),
    choice('occupied','Someone in the room',[['true','Yes'],['false','No']]),choice('sensor','Room sensor',[['good','Good'],['open','Open (wire broken)'],['short','Shorted']]),choice('heat','Reheat',[['water','Hot water valve, 0 to 10 V'],['floating','Hot water valve, floating'],['electric','Electric, two stages']])),
   parts.room.el,parts.cfm.el,h('div',{class:'buttons'},pinButton(),h('button',{type:'button',onclick:()=>{x.zone.reset();x.toast('The room is back at 76 °F.');x.tick();}},'Reset the room'))];
 }
 // The VAV box and the room, drawn once and then moved by the live values.
 function scene(){
  const m=x.make,svg=m('svg',{viewBox:'0 0 320 178',class:'scene',role:'img','aria-label':'VAV box and room'}),text=(tx,ty,cls,anchor='start')=>{const t=m('text',{x:tx,y:ty,class:cls,'text-anchor':anchor});svg.append(t);return t;};
  svg.append(m('path',{d:'M4 20h148v34H4z',class:'duct'}),m('path',{d:'M34 10h84v54H34z',class:'box'}),m('path',{d:'M152 20h40a10 10 0 0 1 10 10v44h-34V54h-16z',class:'duct'}),m('path',{d:'M160 74h50v6h-50z',class:'grille'}),m('path',{d:'M126 80h188v92H126z',class:'room'}));
  const tint=m('path',{d:'M127 81h186v90H127z',class:'tint'}),blade=m('path',{d:'M56 21v32',class:'blade'}),coil=m('path',{d:'M88 18v38M94 18v38M100 18v38M106 18v38',class:'coil'}),air=m('g',{class:'air'});for(const [ax,ay]of [[166,86],[185,88],[204,86]])air.append(m('path',{d:`M${ax} ${ay}v20M${ax-4} ${ay+15}l4 6 4-6`}));
  const person=m('g',{class:'person'});person.append(m('circle',{cx:288,cy:122,r:7}),m('path',{d:'M276 166v-20a12 12 0 0 1 24 0v20z'}));
  svg.append(tint,m('circle',{cx:56,cy:37,r:2.6,class:'hub'}),blade,coil,air,person,m('path',{d:'M126 172h188',class:'floor'}));
  const out={supply:text(1,15,'s'),box:text(76,76,'s','middle'),duct:text(214,34,'s'),ductT:text(214,48,'b'),room:text(140,136,'big'),sub:text(140,154,'s')};
  out.duct.textContent='Discharge air';
  return {el:svg,live(){const z=x.zone,g=z.set;blade.setAttribute('transform',`rotate(${f(90*z.pos/100,1)} 56 37)`);coil.setAttribute('class','coil'+(z.valve>3||z.stages?' on':''));air.setAttribute('opacity',Math.min(1,z.cfm/500).toFixed(2));person.setAttribute('visibility',g.occupied?'visible':'hidden');
   tint.setAttribute('fill',z.room>74?'#d9482b':'#2f79c4');tint.setAttribute('fill-opacity',Math.min(0.22,Math.abs(z.room-74)*0.03).toFixed(3));
   out.supply.textContent=g.supply+' °F';out.box.textContent='Damper '+f(z.pos,0)+' %'+(g.heat==='electric'?', heat stage '+z.stages:', reheat '+f(z.valve,0)+' %');out.ductT.textContent=f(z.duct)+' °F, '+f(z.cfm,0)+' CFM';out.room.textContent=f(z.room)+' °F';out.sub.textContent=g.sensor==='good'?'Room':'Room, sensor '+(g.sensor==='open'?'open':'shorted');}};
 }
 // One line over the last 30 minutes, with a crosshair on hover.
 function chart(name,unit,dec,pick){
  const m=x.make,W=300,H=92,L=34,R=8,T=8,B=16,svg=m('svg',{viewBox:`0 0 ${W} ${H}`,class:'chart',role:'img'}),grid=m('g',{class:'grid'}),line=m('path',{class:'line'}),dot=m('circle',{r:4,class:'dot'}),cross=m('path',{class:'cross'}),mark=m('circle',{r:4,class:'dot'}),tip=h('div',{class:'tip',hidden:true}),now=h('output',{});
  svg.append(grid,line,dot,cross,mark);cross.setAttribute('visibility','hidden');mark.setAttribute('visibility','hidden');const el=h('figure',{class:'trend'},h('figcaption',{},name,now),h('div',{class:'plot'},svg,tip));let at=null,scale=null;
  const steps=[1,2,5,10,20,50,100,200,500];
  function draw(){
   const all=x.zone.trend,end=x.zone.time,data=all.filter(p=>p.t>=end-1800),vals=data.map(pick);let lo=Math.min(...vals),hi=Math.max(...vals);const least=dec?2:100;if(hi-lo<least){const mid=(hi+lo)/2;lo=mid-least/2;hi=mid+least/2;}
   const step=steps.find(s=>(hi-lo)/s<=3)||1000;lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;if(!dec&&lo<0){hi-=lo;lo=0;}
   const X=t=>L+(t-(end-1800))/1800*(W-L-R),Y=v=>T+(hi-v)/(hi-lo)*(H-T-B);scale={X,Y,data};
   grid.replaceChildren();for(let v=lo;v<=hi+1e-9;v+=step){const t=m('text',{x:L-5,y:Y(v)+3,'text-anchor':'end'});t.textContent=v.toLocaleString('en-US');grid.append(m('path',{d:`M${L} ${Y(v)}H${W-R}`}),t);}
   for(const [k,label,anchor]of [[0,'30 min ago','start'],[1,'now','end']]){const t=m('text',{x:k?W-R:L,y:H-3,'text-anchor':anchor});t.textContent=label;grid.append(t);}
   line.setAttribute('d',data.map((p,k)=>(k?'L':'M')+X(p.t).toFixed(1)+' '+Y(pick(p)).toFixed(1)).join(''));const last=data[data.length-1];if(last){dot.setAttribute('cx',X(last.t));dot.setAttribute('cy',Y(pick(last)));}
   now.textContent=last?f(pick(last),dec)+' '+unit:'';svg.setAttribute('aria-label',name+' over the last 30 minutes: now '+f(vals[vals.length-1],dec)+', lowest '+f(Math.min(...vals),dec)+', highest '+f(Math.max(...vals),dec)+' '+unit);hover();
  }
  function hover(){
   const on=at!==null&&scale?.data.length;for(const e of [cross,mark])e.setAttribute('visibility',on?'visible':'hidden');tip.hidden=!on;if(!on)return;
   const p=scale.data.reduce((a,b)=>Math.abs(scale.X(b.t)-at)<Math.abs(scale.X(a.t)-at)?b:a),px=scale.X(p.t);cross.setAttribute('d',`M${px} ${T}V${H-B}`);mark.setAttribute('cx',px);mark.setAttribute('cy',scale.Y(pick(p)));const ago=Math.round((x.zone.time-p.t)/60);tip.textContent=f(pick(p),dec)+' '+unit+', '+(ago?ago+' min ago':'now');tip.style.left=Math.max(20,Math.min(80,px/W*100))+'%';
  }
  svg.addEventListener('pointermove',e=>{const r=svg.getBoundingClientRect();at=(e.clientX-r.left)/r.width*W;hover();});svg.addEventListener('pointerleave',()=>{at=null;hover();});
  return {el,live:draw};
 }

 // ---- I/O: every terminal, what is wired to it, and inputs you can set by hand ----
 const kindOf=(b,p)=>{const k=b.type==='UioTerminal'?p.charPar:p.characteristic;if(b.type==='BiTerminal'||p.typePar===0||k>=100)return 'contact';if(k===1||k===3)return 'volts';if(k===38)return 'knob';return [32,33,36,40].includes(k)?'temp':'';};
 function ioTab(){
  const {st,LIB,zone,ctl}=x,list=st.p.blocks.filter(b=>LIB.PINS[b.type]).map(b=>({b,p:x.params(b),pin:LIB.pinName(b.type,x.get(b,'pin'))})).filter(e=>e.pin).sort((a,b)=>a.pin.localeCompare(b.pin,'en',{numeric:true}));parts.io=[];
  const card=e=>{
   const {b,p,pin}=e,wired=VavZone.DEVICES[zone.wiring[pin]],input=!!x.def(b).input?.(p),kind=input?kindOf(b,p):'',value=h('output',{}),by=zone.hand[pin];
   parts.io.push([value,()=>{const v=ctl.output(b.id,'out');if(!ctl.cells.has(b.id))return 'not taught';if(v===null)return input||p.typePar===-1?'no value':'off';if(v===Infinity)return 'open, +inf';if(v===-Infinity)return 'shorted, -inf';if(kind==='contact'||b.type==='BoTerminal'||p.typePar===1)return v?'true':'false';return f(v)+(kind==='temp'?' °F':' %');}]);
   const box=h('div',{class:'io'},h('div',{class:'io-top'},h('b',{},pin),h('button',{type:'button',class:'link-to',onclick:()=>x.show('io',b.id)},b.name),value),h('p',{class:'dim'},wired?wired[0]+'. '+wired[1]+'.':zoneOn()?'Nothing wired in the practice room.':input?'':''));
   if(kind){
    const toggle=h('input',{type:'checkbox',id:'h-'+pin});toggle.checked=!!by;toggle.addEventListener('change',()=>{if(toggle.checked)zone.hand[pin]={kind,value:{temp:72,knob:50,volts:5,contact:0}[kind],curve:b.type==='UioTerminal'?p.charPar:p.characteristic};else delete zone.hand[pin];x.save();render();x.tick();});
    const row=h('div',{class:'hand'},h('label',{},toggle,'Set by hand'));
    if(by){by.kind=kind;by.curve=b.type==='UioTerminal'?p.charPar:p.characteristic;
     if(kind==='contact'){const s=h('select',{'aria-label':pin+' contact'},h('option',{value:'0'},'Contact open'),h('option',{value:'1'},'Contact closed'));s.value=by.value?'1':'0';s.addEventListener('change',()=>{by.value=+s.value;x.save();x.tick();});row.append(s);}
     else{const [lo,hi,step,unit]={temp:[-40,250,1,'°F'],knob:[0,100,1,'%'],volts:[0,10,0.1,'V']}[kind],n=h('input',{type:'number',min:lo,max:hi,step,'aria-label':pin+' value in '+unit}),r=h('input',{type:'range',min:kind==='temp'?30:lo,max:kind==='temp'?130:hi,step,'aria-label':pin+' slider'});by.value=Math.max(lo,Math.min(hi,by.value));n.value=r.value=by.value;const set=(v,from)=>{if(v===''||!Number.isFinite(+v))return;by.value=Math.max(lo,Math.min(hi,+v));(from===n?r:n).value=by.value;x.save();x.tick();};n.addEventListener('input',()=>set(n.value,n));r.addEventListener('input',()=>set(r.value,r));row.append(h('span',{class:'with-unit'},n,unit),r);}
    }
    box.append(row);
   }else if(input)box.append(h('p',{class:'dim'},'Set its characteristic first. Then you can feed it a value here.'));
   return box;
  };
  const isIn=e=>!!x.def(e.b).input?.(e.p),used=e=>!(e.b.type==='UioTerminal'?e.p.typePar===-1:/^(Ui|Ao|Bi)Terminal$/.test(e.b.type)&&e.p.characteristic===-1),ins=list.filter(e=>isIn(e)&&used(e)),outs=list.filter(e=>!isIn(e)&&used(e)),free=list.filter(e=>!used(e));
  return [h('p',{class:'dim'},'The simulator feeds these inputs to your program and shows what your outputs do. Set an input by hand to test how the logic reacts.'),h('h2',{},'Inputs'),...(ins.length?ins.map(card):[h('p',{},'No terminal is set up as an input yet. Open On board IO and choose In Type Par and In Characteristic Par in a terminal’s property sheet.')]),h('h2',{},'Outputs'),...(outs.length?outs.map(card):[h('p',{},'No outputs yet.')]),...(free.length?[h('h2',{},'Not set up'),h('div',{class:'free'},free.map(e=>h('button',{type:'button',class:'link-to',onclick:()=>x.show('io',e.b.id)},e.b.name+(zoneOn()&&VavZone.DEVICES[zone.wiring[e.pin]]?', wired to '+VavZone.DEVICES[zone.wiring[e.pin]][0].toLowerCase():''))))]:[]),pinButton()];
 }

 // ---- Exercise ----
 function exerciseTab(){
  const e=IrmPrograms.exercise,{st}=x;
  if(!st.ex)return [h('h2',{},e.title),h('p',{},e.intro),h('button',{type:'button',class:'main',onclick:x.startExercise},'Start the exercise'),h('h2',{},'Finished examples'),...IrmPrograms.examples.map(k=>h('div',{class:'example'},h('p',{},h('b',{},k.label),h('br'),k.about),h('button',{type:'button',onclick:()=>x.openExample(k)},'Open')))];
  const done=st.ex.at>=e.steps.length;parts.hold=h('span',{class:'held'});
  return [h('h2',{},e.title),h('p',{},e.intro),h('ol',{class:'steps'},e.steps.map((s,k)=>h('li',{class:k<st.ex.at?'done':k===st.ex.at?'now':'',"aria-current":k===st.ex.at?'step':null},h('span',{class:'tick'},k<st.ex.at?x.icon('check'):String(k+1)),h('div',{},s.text,k===st.ex.at&&s.hold?parts.hold:null)))),
   done?h('p',{class:'well'},h('b',{},'You closed the loop.'),' The Pid now holds the room by itself. Next, try a broken sensor on the Zone tab and see what your program does.'):null,h('div',{class:'buttons'},h('button',{type:'button',onclick:()=>x.openExample(IrmPrograms.examples[done?1:0])},done?'Open the VAV example':'Show the finished program'),h('button',{type:'button',onclick:x.startExercise},'Start over'))].filter(Boolean);
 }
 // Called after every controller cycle, so a hold is measured in controller time.
 function step(sec=0){
  const {st,ctl,zone}=x;if(!st.ex)return;const s=IrmPrograms.exercise.steps[st.ex.at];if(!s)return;
  const ok=s.done({p:st.p,c:ctl,z:zone,inSync:x.inSync()});if(!ok)st.ex.held=0;else if(s.hold&&(st.ex.held+=sec)<s.hold)return;if(ok){st.ex={at:st.ex.at+1,held:0};x.save();if(st.tab==='exercise')render();}
 }

 // ---- Help ----
 function helpTab(){
  const {st,LIB}=x,go=(page,label,art)=>h('button',{type:'button',class:'help-link',onclick:()=>x.openHelp(page)},art,h('span',{},label)),page=st.help,source=n=>h('p',{class:'dim'},h('a',{href:IrmHelp.url+(n?'#page='+n:''),target:'_blank',rel:'noopener noreferrer'},n?'Honeywell’s block guide, page '+n:'Honeywell’s block guide'),' (PDF, opens in a new tab)');
  const back=h('button',{type:'button',class:'help-link back',onclick:()=>x.openHelp('')},x.icon('back'),h('span',{},'All help pages'));
  if(!page)return [h('h2',{},'Help'),...IrmHelp.topics.map(([id,label])=>go('#'+id,label,x.icon('help'))),...LIB.palette.map(([cat,types])=>types?h('details',{},h('summary',{},cat),types.map(t=>go(t,LIB.blocks[t]?.label||IrmHelp.later[t][0],LIB.blocks[t]?x.badge(LIB.blocks[t].icon):x.badge('text','off')))):go(cat,LIB.blocks[cat].label,x.icon(LIB.blocks[cat].folder?'folder':'text'))),source()];
  if(page[0]==='#'){const [,label,text]=IrmHelp.topics.find(t=>'#'+t[0]===page)||IrmHelp.topics[0];return [back,h('h2',{},label),...text.map(p=>h('p',{},p)),page==='#start'?h('button',{type:'button',class:'main',onclick:x.startExercise},'Start the exercise'):null].filter(Boolean);}
  const d=LIB.blocks[page];if(!d){const [label,n,text]=IrmHelp.later[page]||['Help',1,''];return [back,h('h2',{},label),h('p',{class:'note'},'Not simulated yet. You can read about it, but not place it.'),h('p',{},text),source(n)];}
  const [n,behavior,note]=IrmHelp.pages[page],pars=d.slots.filter(s=>s.k==='par'&&s.id!=='description'),twin=new Set(pars.filter(s=>s.id.endsWith('Par')).map(s=>s.id.slice(0,-3)));
  const table=(name,list,cell)=>list.length?[h('h3',{},name),h('table',{},h('tbody',{},list.map(s=>h('tr',{},h('th',{scope:'row'},h('i',{class:'dash t-'+s.t}),s.label),h('td',{},cell(s))))))]:[];
  const what=s=>s.t==='b'?'true or false':s.t==='e'?(Array.isArray(s.opts)&&s.opts.length?s.opts.map(([v,l])=>v+' '+l).join(', '):'a choice'):s.t==='s'?'text':'number'+(s.unit?' in '+s.unit:''),start=s=>s.t==='e'&&!Array.isArray(s.opts)?'':SimEngine.showParam(s,s.def,{});
  return [back,h('h2',{},d.folder||d.textBlock?x.icon(d.folder?'folder':'text'):x.badge(d.icon),d.label),h('p',{},d.help),behavior.length?h('ul',{},behavior.map(t=>h('li',{},t))):null,note?h('div',{class:'note'},h('b',{},'In this simulator'),h('p',{},note)):null,
   ...table('Outputs',d.slots.filter(s=>s.k==='out'),what),...table('Inputs',d.slots.filter(s=>s.k==='in'),s=>what(s)+(twin.has(s.id)?'. Uses '+s.label+' Par when null':'')+(s.on?'':'. Hidden until linked or pinned')),
   ...table('Settings',pars,s=>s.t==='e'&&Array.isArray(s.opts)&&s.opts.length>2?[what(s),h('br'),'Starts at '+start(s)]:start(s)==='nan'?'Not set (nan)':start(s)?'Starts at '+start(s):what(s)),source(n)].filter(Boolean);
 }

 function live(){
  const {st,ctl}=x;$('clock').textContent=x.clockText(ctl.clock);
  parts.scene?.live();parts.room?.live();parts.cfm?.live();for(const [el,fn]of parts.io||[]){const t=fn();if(el.textContent!==t)el.textContent=t;}
  if(parts.hold&&st.ex){const s=IrmPrograms.exercise.steps[st.ex.at],t=s?.hold?` ${Math.floor(st.ex.held/60)} of ${s.hold/60} minutes.`:'';if(parts.hold.textContent!==t)parts.hold.textContent=t;}
 }
 return {start,render,step,live};
})();

// The Simulator pane on the right, shared by the simulators built on wb-ui.js: run, speed and clock, the I/O tab of the tool, and the Help tab.
// Help pages show the block itself, its slots, and a worked example that the block calculates while you read.
const WbSide=(wb,o)=>{
 const {$,h,on,icon,small}=Wb,LIB=o.lib;let parts=[],shown='';
 const live=(el,fn)=>{parts.push([el,fn]);return el;};
 function start(){
  on($('run'),'click',()=>{o.run.toggle();render();});for(const b of $('speeds').children)on(b,'click',()=>{o.run.pick(+b.dataset.speed);render();});on($('clock'),'click',()=>o.run.setClock());
 }
 function render(){
  const r=o.run,label=r.on()?r.pause:r.start,tab=wb.st.tab,help=tab==='help';$('run').replaceChildren(icon(r.on()?'pause':'run'));$('run').setAttribute('aria-label',label);$('run').title=label;$('run').disabled=!!r.off?.();
  for(const b of $('speeds').children){b.setAttribute('aria-pressed',String(+b.dataset.speed===r.speed()));b.disabled=!!r.fixed?.();}$('speeds').title=r.fixed?.()||'';
  const key=help?'help:'+wb.st.help:tab+':'+o.tabs[tab].key();
  if(key!==shown){const same=shown.split(':')[0]===key.split(':')[0]&&!help,top=$('panel').scrollTop;shown=key;parts=[];$('panel').replaceChildren(...(help?helpTab():o.tabs[tab].make()).flat().filter(Boolean));$('panel').scrollTop=same?top:0;}
  tick();
 }
 function tick(){$('clock').textContent=Wb.clockText(o.run.clock());for(const [el,fn]of parts){const t=fn();if(el.textContent!==t)el.textContent=t;}}
 // A number box and a slider for the same value.
 function dial(name,unit,value,[lo,hi],step,set,wide){
  const n=h('input',{type:'number',min:wide?.[0]??lo,max:wide?.[1]??hi,step:'any','aria-label':name+(unit?' in '+unit:'')}),r=h('input',{type:'range',min:lo,max:hi,step,'aria-label':name+' slider'}),round=v=>String(Math.round(v*1000)/1000);n.value=round(value);r.value=value;
  const put=(v,from)=>{if(v===''||!Number.isFinite(+v))return;const x=Math.max(wide?.[0]??lo,Math.min(wide?.[1]??hi,+v));(from===n?r:n).value=round(x);set(x);};on(n,'input',()=>put(n.value,n));on(n,'change',()=>{const v=+n.value;n.value=round(Math.max(wide?.[0]??lo,Math.min(wide?.[1]??hi,Number.isFinite(v)?v:value)));});on(r,'input',()=>put(r.value,r));
  return [h('span',{class:'with-unit'},n,unit),r];
 }
 const pick=(name,list,value,set)=>{const s=Wb.choice(list,value,v=>set(v),{'aria-label':name});return s;};
 const hold=(label,set)=>{const b=h('button',{type:'button',class:'hold'},label),put=v=>()=>{b.classList.toggle('down',v);set(v);};on(b,'pointerdown',put(true));for(const e of ['pointerup','pointerleave','pointercancel','blur'])on(b,e,()=>{if(b.classList.contains('down'))put(false)();});on(b,'keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)put(true)();});on(b,'keyup',put(false));return b;};
 const card=(name,link,go,value,...more)=>h('div',{class:'io'},h('div',{class:'io-top'},name?h('b',{},name):null,h('button',{type:'button',class:'link-to',onclick:go},link),value||null),...more);

 // ---- Help ----
 // Runs a block by itself with the rows of an example, and gives the outputs after every row.
 function runExample(type,ex){
  let now=null;const c=new SimEngine.Controller(LIB,ex.read?{read:()=>now,force:()=>undefined}:ex.plant||null),d=LIB.blocks[type],feed={def:{slots:[]},block:{id:'x'},o:{},i:{},s:{},src:{}},b={id:'b1',type,name:type,sheet:LIB.sheets[0].id,x:0,y:0,exec:1,params:{...ex.p}};if(d.folder)b.expose=[];
  c.clock=ex.clock??LIB.clock??0;c.load({tool:LIB.id,v:1,seq:1,blocks:[b],links:[],...ex.program});c.cells.set('x',feed);const cell=c.cells.get('b1');for(const id of ex.in)cell.src[id]=['x',id];
  const outs=(ex.out||d.slots.filter(s=>s.k==='out'&&(!s.shown||s.shown(c.params(cell)))).map(s=>s.id)),n=Math.max(1,Math.round((ex.dt||LIB.cycle)/LIB.cycle));
  return {outs,rows:ex.rows.map(row=>{ex.in.forEach((id,k)=>{feed.o[id]=row[k];});if(ex.at)c.clock=ex.at(row);if(ex.read)now=ex.read(row);for(let k=0;k<n;k++)c.step();return [...outs.map(id=>cell.o[id]??null),...(ex.show||[]).map(([,f])=>f(cell))];})};
 }
 const cellText=o.cellText||((v,s,p)=>v===null||v===undefined?'nan':s?.opts&&SimEngine.options(s,p).length?SimEngine.options(s,p).find(([n])=>n===v)?.[1]??String(v):s?.t==='b'||(s&&o.isLogic?.(s))?v?'true':'false':typeof v==='string'?v:String(Math.round(v*100)/100));
 function example(type,ex){
  const d=LIB.blocks[type],{outs,rows}=(o.runExample||runExample)(type,ex),slot=id=>d.slots.find(s=>s.id===id),timed=ex.dt>LIB.cycle||ex.time,dt=ex.dt||LIB.cycle,when=s=>s<60?s+' s':s%3600===0?s/3600+' h':s%60===0?s/60+' min':Math.floor(s/60)+' min '+s%60+' s';
  return [h('h3',{},'Worked example'),h('p',{},ex.text),h('div',{class:'ex-box'},h('table',{class:'ex'},h('thead',{},h('tr',{},[...(timed?['After']:[]),...(ex.col?[ex.col[0]]:[]),...ex.in.map(id=>slot(id).label),...outs.map(id=>slot(id).label),...(ex.show||[]).map(([l])=>l)].map(t=>h('th',{scope:'col'},t)))),h('tbody',{},rows.map((r,k)=>h('tr',{},timed?h('td',{},when((k+1)*dt)):null,ex.col?h('td',{},ex.col[1](ex.rows[k])):null,ex.in.map((id,i)=>h('td',{},cellText(ex.rows[k][i],slot(id),ex.p||{}))),r.map((v,i)=>h('td',{class:'res'},cellText(v,outs[i]&&slot(outs[i]),ex.p||{}))))))))];
 }
 // The block as it lands on the wire sheet.
 function face(type){
  if(wb.T.face)return wb.T.face(type);const d=LIB.blocks[type],b={id:'b0',type,name:d.name,sheet:'',params:{},exec:1,expose:d.folder?[]:undefined},rs=SimEngine.rows(LIB,{links:[],blocks:[]},b),el=h('div',{class:'blk'},h('div',{class:'bh'},h('b',{},d.name),h('span',{},wb.T.typeLabel(b)),wb.T.blockIcon(b,'bd')),rs.map(r=>{const v=h('span',{class:'v'});if(r.exec)v.textContent='1';else if(r.slot.k==='par')v.textContent=SimEngine.showParam(r.slot,wb.get(b,r.slot.id),{});else{const t=wb.T.text(b,r.slot,true);v.textContent=typeof t==='string'?t:t.text;}return h('div',{class:'br'},h('span',{class:'l'},r.exec?wb.T.look.exec:r.label),v);}),h('div',{class:'bf'}));
  if(wb.T.look.W!==180)el.style.width=wb.T.look.W+'px';return h('div',{class:'face','aria-hidden':'true'},el);
 }
 function helpTab(){
  const page=wb.st.help,H=o.help,go=(p,label,art)=>h('button',{type:'button',class:'help-link',onclick:()=>wb.openHelp(p)},art,h('span',{},label)),art=t=>wb.T.typeIcon(t),back=h('button',{type:'button',class:'help-link back',onclick:()=>wb.openHelp('')},icon('back'),h('span',{},'All help pages'));
  if(!page||(page[0]!=='#'&&!LIB.blocks[page]))return [h('h2',{},'Help'),...H.topics.map(([id,label])=>go('#'+id,label,icon('help'))),...LIB.palette.filter(([,t])=>t).map(([cat,types])=>h('details',{},h('summary',{},cat),types.map(t=>go(t,H.name?.(t)||LIB.blocks[t].label,art(t))))),H.source()];
  if(page[0]==='#'){const t=H.topics.find(q=>'#'+q[0]===page)||H.topics[0];return [back,h('h2',{},t[1]),...t[2].map(p=>typeof p==='string'?h('p',{},p):Array.isArray(p)?h('ol',{},p.map(l=>h('li',{},l))):p())];}
  const d=LIB.blocks[page],{points=[],note,example:ex,more=[],source}=H.page(page);
  const table=(title,list)=>list.length?[h('h3',{},title),h('table',{},h('tbody',{},list.map(([name,text])=>h('tr',{},h('th',{scope:'row'},name),h('td',{},text)))))]:[];
  return [back,h('h2',{},art(page),H.name?.(page)||d.label),h('p',{},d.help),face(page),points.length?h('ul',{},points.map(t=>h('li',{},t))):null,note?h('div',{class:'note'},h('b',{},'In this simulator'),h('p',{},note)):null,...(ex?[ex].flat().flatMap(e=>example(page,e)):[]),...table('Outputs',H.slots(page,'out')),...table('Inputs',H.slots(page,'in')),...table('Settings',H.slots(page,'par')),...more,H.source(source)];
 }
 return {start,render,tick,live,dial,pick,hold,card,runExample,reset(){shown='';}};
};

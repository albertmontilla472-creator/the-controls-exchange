// The Simulator pane on the right: runs the server's clock, sets the inputs and shows the Help.
const Side=(()=>{
 const {$,h,icon}=Ui,P=EboProgram,{POINTS,channels}=EboStation;let tab='io',topic='',query='',sig='';
 const A=()=>App.A;
 function io(){
  const mods=A().st.objs.filter(x=>x.kind==='module'),out=[];
  for(const m of mods){const pts=A().kids(m.id).filter(x=>x.kind==='point').sort((a,b)=>channels(m.model).findIndex(c=>c.ch===a.ch)-channels(m.model).findIndex(c=>c.ch===b.ch));out.push(h('h3',{},m.name,h('span',{},m.model)),...(pts.length?pts.map(card):[h('p',{class:'dim'},'No points on this module.')]));}
  return out.length?out:[h('p',{class:'dim'},'No points yet. In WorkStation, right-click IO Bus, choose New and add an IO module.')];
 }
 function card(x){
  const d=POINTS[x.type],name=h('button',{type:'button',class:'plain obj',title:A().path(x.id),onclick:()=>{App.show('ws');Ws.show(x.id);}},x.name),top=h('div',{class:'iotop'},h('b',{},x.ch),name,h('output',{class:'live','data-io':x.id})),box=h('div',{class:'io'},top);
  if(d.out)return box;
  if(d.bin){box.append(h('button',{type:'button',class:'sw',role:'switch','aria-checked':String(!!x.v),'aria-label':x.name,onclick:e=>{x.v=x.v?0:1;e.currentTarget.setAttribute('aria-checked',String(!!x.v));e.currentTarget.lastChild.textContent=x.v?'Closed':'Open';App.save();tick();}},h('i',{}),h('span',{},x.v?'Closed':'Open')));return box;}
  const lo=x.min??d.min,hi=x.max??d.max,step=hi-lo>500?10:hi-lo>20?0.5:0.1,n=h('input',{type:'text',inputmode:'decimal','aria-label':x.name+' value',value:P.show(x.v,'R',3)}),r=h('input',{type:'range',min:lo,max:hi,step,value:x.v,'aria-label':x.name+' slider'});
  const set=(v,from)=>{if(String(v).trim()===''||!Number.isFinite(+v)){if(from===n)n.value=P.show(x.v,'R',3);return;}x.v=+v;if(from!==n)n.value=P.show(x.v,'R',3);if(from!==r)r.value=x.v;App.save();tick();};n.addEventListener('change',()=>set(n.value,n));r.addEventListener('input',()=>set(r.value,r));
  box.append(h('div',{class:'dial'},r,n,h('span',{class:'dim'},x.unit||'')));return box;
 }
 function help(){
  if(topic)return [h('button',{type:'button',class:'plain backto',onclick:()=>{topic='';render();$('side-find')?.focus();}},icon('up'),'All topics'),h('article',{class:'topic'},EboHelp.page(topic))];
  const box=h('div',{class:'topics'}),draw=()=>{const list=EboHelp.find(query),groups=query.trim()?[['',list]]:[...new Set(list.map(q=>q.group))].map(g=>[g,list.filter(q=>q.group===g)]);box.replaceChildren(...(list.length?groups.flatMap(([g,l])=>[g?h('h3',{},g):null,...l.map(q=>h('button',{type:'button',class:'plain topicrow',onclick:()=>open(q.id)},h('b',{},q.title),q.sub?h('span',{},q.sub):null))]).filter(Boolean):[h('p',{class:'dim'},'Nothing found for “'+query+'”.')]));};draw();
  return [h('input',{type:'search',id:'side-find',placeholder:'Search the Help','aria-label':'Search the Help',value:query,oninput:e=>{query=e.target.value;draw();}}),box];
 }
 function open(id){tab='help';topic=EboHelp.get(id)?id:'ws';render();$('side-body').scrollTop=0;App.save();}
 function render(){
  $('side-tabs').querySelectorAll('[role=tab]').forEach(b=>{const on=b.dataset.tab===tab;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;});$('side-body').setAttribute('aria-labelledby','side-'+tab);
  const body=$('side-body'),key=tab==='io'?'io'+JSON.stringify(A().st.objs.filter(x=>x.kind==='module'||x.kind==='point').map(x=>[x.id,x.name,x.type,x.ch,x.min,x.max,x.unit,x.model])):'help'+topic,same=key===sig,top=body.scrollTop;if(same&&tab==='io'){tick();return;}sig=key;body.replaceChildren(...(tab==='io'?io():help()));body.scrollTop=same||tab==='io'?top:0;bar();tick();
 }
 function bar(){const r=App.clock.run;$('side-run').replaceChildren(icon(r?'pause':'go'));$('side-run').setAttribute('aria-label',r?'Pause the server':'Run the server');$('side-run').title=r?'Pause the server':'Run the server';$('side-speeds').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.speed===App.clock.speed)));}
 function tick(){
  const t=new Date(A().st.clock).toLocaleString('en-US',{weekday:'short',hour:'numeric',minute:'2-digit',second:'2-digit'});if($('side-clock').textContent!==t)$('side-clock').textContent=t;if(tab!=='io')return;
  for(const n of $('side-body').querySelectorAll('[data-io]')){const x=A().get(n.dataset.io);if(!x)continue;const v=Ws.shown(x.id)+(x.forced?' (forced)':'');if(n.textContent!==v)n.textContent=v;n.classList.toggle('forced',!!x.forced);}
 }
 function build(){
  $('side').append(h('div',{class:'phead'},h('h2',{},'Simulator'),h('button',{type:'button',class:'x','aria-label':'Close the Simulator pane',title:'Close',onclick:()=>App.toggleSide(false)},icon('close'))),h('div',{class:'srow'},h('button',{type:'button',class:'tb',id:'side-run',onclick:()=>{App.clock.run=!App.clock.run;bar();App.save();}}),h('div',{id:'side-speeds',role:'group','aria-label':'Speed'},[1,10,60].map(n=>h('button',{type:'button','data-speed':n,onclick:()=>{App.clock.speed=n;App.clock.run=true;bar();App.save();}},n+'x'))),h('button',{type:'button',id:'side-clock',class:'plain',title:'Set the date and time',onclick:()=>App.setClock()})),
   h('div',{id:'side-tabs',role:'tablist','aria-label':'Simulator'},[['io','I/O'],['help','Help']].map(([k,l])=>h('button',{type:'button',role:'tab',id:'side-'+k,'data-tab':k,'aria-controls':'side-body',onclick:()=>{if(tab===k&&k==='help')topic='';tab=k;render();App.save();},onkeydown:e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();tab=k==='io'?'help':'io';render();$('side-'+tab).focus();}}},l))),h('div',{id:'side-body',role:'tabpanel',tabindex:'0'}));
 }
 return {build,render,tick,open,state:()=>({tab,topic}),restore:s=>{tab=s?.tab==='help'?'help':'io';topic=EboHelp.get(s?.topic)?s.topic:'';sig='';}};
})();

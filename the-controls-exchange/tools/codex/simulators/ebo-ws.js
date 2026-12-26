// The WorkStation window: System Tree, work area with tabs, and the Alarms, Events and Watch panes.
const Ws=(()=>{
 const {$,h,icon}=Ui,P=EboProgram,St=EboStation,{T}=EboBlocks,DAYS=['','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 let sel='server',open=new Set(['server','iobus']),tabs=[],cur=null,trail=[],at=-1,filter='',pane='alarms',quick='',clip=null,treeOn=true,paneOn=true,drag='';
 const A=()=>App.A,get=id=>A().get(id),isProg=x=>x.kind==='fb'||x.kind==='script'||x.kind==='func',canBind=x=>isProg(x)||x.kind==='alarm';
 const iconOf=x=>x.kind==='point'||x.kind==='value'?x.type:x.kind,CAN=x=>['server','folder'].includes(x.kind);
 const shown=(p,v=A().read(p))=>{if(v===undefined||v===null)return '';const t=A().type(p),x=get(p.split('|')[0]);if(typeof v==='string')return v;if(t==='B')return x.kind==='point'||x.kind==='value'||x.kind==='schedule'?v?'On':'Off':v?'True':'False';return P.show(v,t)+(A().unitOf(p)?' '+A().unitOf(p):'');};
 // ---- System Tree
 const order={system:0,tasks:0,templates:1,task:1,iobus:1,module:2,folder:3};
 const sorted=x=>[...A().kids(x.id)].sort((a,b)=>(order[a.kind]??4)-(order[b.kind]??4)||(a.kind==='point'&&b.kind==='point'?ord(a)-ord(b):0)||a.name.localeCompare(b.name,'en',{numeric:true}));
 const ord=p=>St.channels(get(p.parent).model).findIndex(c=>c.ch===p.ch);
 function tree(){
  const box=$('ws-tree'),rows=[],q=filter.trim().toLowerCase(),keep=new Set();
  if(q)for(const x of A().st.objs)if(x.name.toLowerCase().includes(q)){let y=x;while(y){keep.add(y.id);y=get(y.parent);}}
  const walk=(x,level)=>{if(q&&!keep.has(x.id))return;const kids=sorted(x),isOpen=q?true:open.has(x.id);rows.push(row(x,level,kids.length,isOpen));if(kids.length&&isOpen)kids.forEach(k=>walk(k,level+1));};walk(get('server'),1);
  const focus=box.contains(document.activeElement);box.replaceChildren(...(rows.length?rows:[h('p',{class:'dim pad'},'No object has that name.')]));if(focus)box.querySelector('[data-id="'+sel+'"]')?.focus({preventScroll:true});
 }
 function row(x,level,n,isOpen){
  const on=x.id===sel;return h('div',{class:'trow l'+Math.min(level,8)+(on?' on':'')+(['system','tasks','task','iobus'].includes(x.kind)?' sys':''),role:'treeitem','aria-level':level,'aria-selected':String(on),'aria-expanded':n?String(isOpen):undefined,tabindex:on?'0':'-1','data-id':x.id,draggable:St.FIXED.includes(x.kind)&&!['server','iobus','task'].includes(x.kind)?undefined:'true'},h('span',{class:'tw','data-twist':n?x.id:undefined},n?isOpen?'▾':'▸':''),icon(iconOf(x)),h('span',{class:'tn'},x.name));
 }
 const reveal=id=>{let x=get(get(id)?.parent);while(x){open.add(x.id);x=get(x.parent);}};
 function select(id,quiet){if(!get(id))return;sel=id;if(!quiet){reveal(id);tree();address();}App.save();}
 // ---- Tabs in the work area. kind 'obj' shows an object, 'bind' its bindings.
 const key=(id,kind='obj')=>id+'/'+kind;
 function show(id,o={}){
  const x=get(id);if(!x)return;if(x.kind==='func'&&!o.kind){select(id);return App.edit(id);}
  select(id);const k=key(id,o.kind);let t=tabs.find(q=>q.key===k);
  if(!t){t={key:k,id,kind:o.kind||'obj',sub:x.kind==='fb'?'graph':'vars'};const same=!o.fresh&&!o.kind&&cur&&cur.kind==='obj'?tabs.indexOf(cur):-1;if(same>=0)tabs[same]=t;else tabs.push(t);}
  if(!(o.back)){trail=trail.slice(0,at+1);if(trail[at]!==k){trail.push(k);at=trail.length-1;}}
  if(!o.behind){cur=t;}else if(!cur)cur=t;work();App.save();if(Ui.small()&&!o.behind)App.pane('work');
 }
 function closeTab(t){if(t.dirty)return Ui.sure('Edit Bindings','Close without saving the changes to the bindings of '+get(t.id).name+'?','Close',()=>{t.dirty=false;closeTab(t);});const k=tabs.indexOf(t);tabs.splice(k,1);if(cur===t)cur=tabs[Math.min(k,tabs.length-1)]||null;work();App.save();}
 const go=n=>{for(let k=at+n;trail[k];k+=n){const [id,kind]=trail[k].split('/');if(get(id)){at=k;return show(id,{kind:kind==='obj'?undefined:kind,back:true});}}};
 function address(){
  const x=get(cur?.id||sel)||get('server'),path=[];let y=x;while(y){path.unshift(y);y=get(y.parent);}
  $('ws-crumbs').replaceChildren(...path.flatMap((p,k)=>[k?h('span',{'aria-hidden':'true'},'/'):null,h('button',{type:'button',onclick:()=>show(p.id)},p.name)]).filter(Boolean));
  $('ws-back').disabled=at<=0;$('ws-fwd').disabled=at>=trail.length-1;
 }
 function work(){
  tabs=tabs.filter(t=>get(t.id));if(cur&&!tabs.includes(cur))cur=tabs[0]||null;
  $('ws-tabs').replaceChildren(...tabs.map((t,k)=>{const x=get(t.id);return Ui.tab(x.name+(t.kind==='bind'?' - Bindings':'')+(t.dirty?' *':''),t.kind==='bind'?'binding':iconOf(x),t===cur,()=>{cur=t;sel=t.id;reveal(t.id);tree();work();App.save();},()=>closeTab(t),'ws-tabs',k);}));
  const box=$('ws-view');box.className=cur?'v-'+(cur.kind==='bind'?'bind':get(cur.id).kind):'';box.replaceChildren();if(!cur){box.append(h('p',{class:'dim pad'},'Double-click an object in the System Tree to open it.'));address();return;}
  const x=get(cur.id);if(cur.kind==='bind')Bind.view(box,x,cur);else if(x.kind==='alarm')Bind.alarm(box,x);else if(x.kind==='template')Bind.template(box,x);else if(x.kind==='fb'||x.kind==='script')program(box,x,cur);else if(x.kind==='schedule')schedule(box,x);else if(x.kind==='point'||x.kind==='value')value(box,x);else if(x.kind==='task')task(box,x);else list(box,x);
  address();refresh();
 }
 // ---- Views
 const live=p=>h('span',{class:'live','data-live':p}),table=(heads,rows,empty)=>h('div',{class:'scrollx fill',tabindex:'0',role:'group','aria-label':heads[0]+' table'},h('table',{class:'grid'},h('thead',{},h('tr',{},heads.map(t=>h('th',{scope:'col'},t)))),h('tbody',{},rows.length?rows:h('tr',{},h('td',{colspan:heads.length,class:'dim'},empty)))));
 const link=(x,o)=>h('button',{type:'button',class:'plain obj','data-id':x.id,onclick:e=>show(x.id,{fresh:e.ctrlKey||e.metaKey,behind:e.ctrlKey||e.metaKey,...o})},icon(iconOf(x)),x.name);
 const hasValue=x=>['point','value','schedule'].includes(x.kind);
 function list(box,x){
  const kids=sorted(x);
  if(x.kind==='module'){const all=St.channels(x.model);box.append(table(['Channel','Name','Type','Value','Status'],all.map(c=>{const p=kids.find(k=>k.ch===c.ch);return h('tr',{'data-id':p?.id},h('td',{},c.ch),h('td',{},p?link(p):h('button',{type:'button',class:'plain',onclick:()=>addPoint(x,c.ch)},'Add a point')),h('td',{},p?A().typeName(p):''),h('td',{},p?live(p.id):''),h('td',{},p?.forced?'Forced':p?'Online':''));})));return;}
  box.append(table(['Name','Type','Value','Description'],kids.map(k=>h('tr',{'data-id':k.id},h('td',{},link(k)),h('td',{},A().typeName(k)),h('td',{},hasValue(k)?live(k.id):k.kind==='script'?h('span',{'data-status':k.id}):k.kind==='alarm'?h('span',{'data-alarm':k.id}):''),h('td',{},k.desc||k.text&&k.kind==='alarm'&&k.text||''))),x.kind==='templates'?'No templates yet. Right-click Binding Templates and choose New.':'This folder is empty. Right-click it and choose New.'));
 }
 function program(box,x,t){
  const names=x.kind==='fb'?[['vars','Variables'],['graph','Graphics Viewer']]:[['vars','Variables'],['props','Properties']];if(!names.some(n=>n[0]===t.sub))t.sub='vars';
  const body=h('div',{class:'inner',role:'tabpanel',id:'ws-inner'});
  box.append(h('div',{class:'itabs'},h('div',{class:'tabset',role:'tablist','aria-label':x.name},names.map(([k,l])=>h('button',{type:'button',role:'tab','aria-selected':String(t.sub===k),'aria-controls':'ws-inner',tabindex:t.sub===k?'0':'-1',onclick:()=>{t.sub=k;work();App.save();$('ws-view').querySelector('.itabs [aria-selected=true]')?.focus();},onkeydown:tabKeys},l))),h('span',{class:'grow'}),h('button',{type:'button',class:'tb',onclick:()=>App.edit(x.id),title:'Open the editor'},icon(x.kind),h('span',{},'Edit')),h('button',{type:'button',class:'tb',onclick:()=>show(x.id,{kind:'bind'}),title:'Edit bindings'},icon('binding'),h('span',{},'Edit bindings'))),body);
  if(t.sub==='graph')return viewer(body,x,t);
  if(t.sub==='props')return void body.append(h('dl',{class:'facts','data-facts':x.id}));
  const all=A().signals(x),word={in:'Input',out:'Output',pub:'Public',func:'Function'};
  body.append(table(['Name','Kind','Value','Type','Binding'],all.map(s=>{const p=x.id+'|'+s.key,b=x.binds[s.key];return h('tr',{'data-path':p},h('td',{},s.name),h('td',{},word[s.dir]),h('td',{},s.dir==='func'?'':h('button',{type:'button',class:'plain',onclick:()=>changeValue(x,s),title:'Change value'},live(p))),h('td',{},{B:'Binary',I:'Integer',R:x.kind==='fb'?'Real':'Numeric',S:'String',D:'DateTime',F:'Function'}[s.t]||'Analog'),h('td',{},b?A().label(b)+(A().readOnly(x,s.key)?' (read only, another program writes it)':''):s.dir==='pub'&&x.kind==='fb'?'':h('span',{class:'dim'},'Not bound')));}),x.kind==='fb'?'No inputs, outputs or public signals yet. Add them in the Function Block Editor.':'No inputs, outputs or public variables yet. Declare them in the Script Editor.'));
 }
 const tabKeys=e=>{const all=[...e.currentTarget.parentNode.querySelectorAll('[role=tab]')],k=all.indexOf(e.currentTarget)+({ArrowRight:1,ArrowLeft:-1}[e.key]||0);if(all[k]&&all[k]!==e.currentTarget){e.preventDefault();all[k].click();}};
 function viewer(body,x,t){
  const svg=EboDraw.el('svg',{id:'gv-svg',role:'img','aria-label':'Live diagram of '+x.name}),scroll=h('div',{id:'gv',tabindex:'0'},svg),z=n=>{t.zoom=Math.max(0.3,Math.min(3,(t.zoom||1)*n));graph();App.save();};
  const up=()=>{t.page=P.get(prog(x),t.page)?.page||'';graph();};
  body.append(h('div',{class:'gbar'},h('button',{type:'button',class:'tb',title:'Zoom in','aria-label':'Zoom in',onclick:()=>z(1.25)},icon('zoomin')),h('button',{type:'button',class:'tb',title:'Zoom out','aria-label':'Zoom out',onclick:()=>z(1/1.25)},icon('zoomout')),h('button',{type:'button',class:'tb',title:'Zoom to fit','aria-label':'Zoom to fit',onclick:()=>{const s=$('gv');t.zoom=Math.max(0.3,Math.min(3,Math.min(s.clientWidth/(graph.w+40),s.clientHeight/(graph.h+40))/1.15));graph();App.save();}},icon('zoomfit')),h('button',{type:'button',class:'tb',title:'Print','aria-label':'Print',onclick:()=>print()},icon('print')),h('button',{type:'button',class:'tb',id:'gv-up',onclick:up},icon('up'),h('span',{},'Up')),h('span',{class:'dim',id:'gv-note'})),scroll);
  Ui.double(svg,n=>n.closest('[data-id]')?.dataset.id,id=>{const b=P.get(prog(x),id);if(!b)return;if(T[b.type].hfb){t.page=b.id;graph();}else if(T[b.type].pv||T[b.type].ext==='in'){const s=A().signals(x).find(q=>q.key===b.id);if(s)changeValue(x,s);}});
  scroll.addEventListener('pointerdown',e=>{if(e.button)return;const sx=scroll.scrollLeft+e.clientX,sy=scroll.scrollTop+e.clientY;if(e.pointerType==='touch')return;Ui.track(e,m=>scroll.scrollTo(sx-m.clientX,sy-m.clientY));});
  requestAnimationFrame(graph);
 }
 const prog=x=>A().st.run.get(x.id)?.prog||x.prog;
 function graph(){
  const svg=$('gv-svg');if(!svg||!cur)return;const x=get(cur.id),r=A().st.run.get(x.id),p=prog(x);if(cur.page&&!P.get(p,cur.page))cur.page='';
  const v=EboDraw.draw(svg,p,cur.page||'',{mode:'live',val:r?.rt?id=>r.rt.val.get(id):undefined}),z=(cur.zoom||1)*1.15,s=$('gv'),w=Math.max(v.w+40,s.clientWidth/z),hh=Math.max(v.h+40,s.clientHeight/z);graph.w=v.w;graph.h=v.h;
  svg.setAttribute('width',Math.floor(w*z));svg.setAttribute('height',Math.floor(hh*z));svg.setAttribute('viewBox','0 0 '+Math.floor(w*z)/z+' '+Math.floor(hh*z)/z);$('gv-up').hidden=!cur.page;$('gv-note').textContent=r?.errors?.length?'This program has errors and is not running.':p.blocks.length?'':'The program is empty. Use Edit to open the Function Block Editor.';
 }
 function value(box,x){
  const bin=x.kind==='point'?St.POINTS[x.type].bin:x.type==='digital',f=h('div',{class:'form'}),d=x.kind==='point'?St.POINTS[x.type]:{},editable=x.kind==='value',input=()=>bin?Ui.pick([[0,'Off'],[1,'On']],raw()?1:0,v=>set(+v),{id:'v-in'}):h('input',{type:'text',id:'v-in',inputmode:'decimal',value:P.show(raw()??0,'R',6),onchange:e=>set(e.target.value)}),raw=()=>x.forced?x.fv:A().raw(x.id);
  const set=v=>{if(!Number.isFinite(+v)||String(v).trim()==='')return Ui.toast('Type a number.',true);if(x.forced){A().force(x.id,+v);}else A().write(x.id,+v,'hand');App.changed();work();};
  f.append(h('div',{class:'big'},live(x.id)),h('p',{class:'dim','data-writer':x.id}));
  if(editable||x.forced)f.append(Ui.field(x.forced?'Forced value':'Value',input()));else if(x.kind==='point'&&!d.out)f.append(h('p',{class:'dim'},'The value comes from the terminal. Set it in the Simulator pane, on the I/O tab.'));
  if(x.kind!=='schedule')f.append(Ui.check('Forced',x.forced,v=>{v?A().force(x.id,A().read(x.id)??0):A().unforce(x.id);App.changed();work();tree();}));
  if(!bin)f.append(Ui.field('Unit',h('input',{type:'text',value:x.unit||'',maxlength:20,onchange:e=>{x.unit=e.target.value.trim();App.changed();work();}})));
  if(x.kind==='point'&&!bin)f.append(h('div',{class:'cols'},...['min','max'].map(k=>Ui.field(k==='min'?'Lowest value':'Highest value',h('input',{type:'text',inputmode:'decimal',value:x[k]??d[k]??0,onchange:e=>{const n=+e.target.value;if(!Number.isFinite(n))return;x[k]=n;App.changed();}})))));
  f.append(h('dl',{class:'facts'},...[['Type',A().typeName(x)],x.kind==='point'?['Channel',x.ch]:null,x.kind==='point'&&d.out?['Requested value',live(x.id+'|req')]:null,['Path',A().path(x.id)],['Used by',A().users([x.id]).map(u=>u.name).join(', ')||'Nothing yet']].filter(Boolean).flatMap(([a,b])=>[h('dt',{},a),h('dd',{},b)])));box.append(f);
 }
 function schedule(box,x){
  const mins=t=>{const [a,b]=t.split(':');return a*60+ +b;},grid=h('div',{class:'week',role:'group','aria-label':'Weekly schedule'});
  for(let d=1;d<8;d++){const r=x.week.find(w=>w.day===d),on=r&&r.on!==r.off;grid.append(h('button',{type:'button',class:'day',onclick:()=>editDay(x,d),'aria-label':DAYS[d]+': '+(on?'on from '+r.on+' to '+r.off:'off all day')},h('b',{},DAYS[d].slice(0,3)),EboDraw.el('svg',{viewBox:'0 0 24 100',preserveAspectRatio:'none','aria-hidden':'true'},on?EboDraw.el('rect',{x:0,width:24,y:mins(r.on)/14.4,height:(mins(r.off)-mins(r.on))/14.4}):null),h('span',{},on?r.on+' to '+r.off:'Off')));}
  box.append(h('div',{class:'form wide'},h('div',{class:'big'},live(x.id)),h('p',{class:'dim'},h('span',{},'Minutes left: '),live(x.id+'|left')),grid,h('p',{class:'dim'},'Click a day to change its hours. TSCHI blocks bind to “Minutes left”: above zero while on, below zero while off.')));
 }
 function editDay(x,d){
  const r=x.week.find(w=>w.day===d);let on=!!r&&r.on!==r.off,all=false;const a=h('input',{type:'time',value:r?.on||'07:00'}),b=h('input',{type:'time',value:r?.off||'18:00'});
  Ui.dialog({title:DAYS[d],body:[Ui.check('On during the day',on,v=>on=v),h('div',{class:'cols'},Ui.field('On',a),Ui.field('Off',b)),Ui.check('Use these hours Monday to Friday',false,v=>all=v)],focus:'input[type=time]',buttons:[{label:'OK',main:true,run:()=>{if(on&&!(a.value&&b.value&&a.value<b.value)){Ui.toast('The off time must come after the on time.',true);return false;}for(const k of all?[1,2,3,4,5]:[d]){x.week=x.week.filter(w=>w.day!==k);if(on)x.week.push({day:k,on:a.value,off:b.value});}App.changed();work();}},{label:'Cancel'}]});
 }
 function task(box,x){
  const all=A().plan().list.filter(p=>p.task===x.id);
  box.append(h('div',{class:'form'},h('dl',{class:'facts'},h('dt',{},'Interval time'),h('dd',{},x.ms+' ms'))),table(['Order','Program','Execution precedence','Kind'],all.map((p,k)=>h('tr',{'data-id':p.id},h('td',{class:'num'},k+1),h('td',{},link(p)),h('td',{},p.prec),h('td',{},A().typeName(p)))),'No program is attached to this task.'));
 }
 // ---- Dialogs
 function changeValue(x,s){
  const p=x.id+'|'+s.key,r=A().st.run.get(x.id);if(!r?.rt)return Ui.toast(x.name+' is not running.',true);if(x.binds[s.key]&&s.dir!=='out')return Ui.toast(s.name+' is bound to '+A().label(x.binds[s.key])+'. Change the value there.',true);if(s.dir==='out')return Ui.toast(s.name+' is an output. The program works it out.',true);if(s.dir==='pub'&&x.kind==='fb'&&!s.rw)return Ui.toast(s.name+' is public to read only.',true);
  const now=x.kind==='fb'&&s.dir==='in'?x.hand?.[s.key]??0:A().read(p),f=s.t==='B'?Ui.pick([[0,'False'],[1,'True']],now?1:0,null,{id:'cv'}):h('input',{type:'text',id:'cv',value:typeof now==='string'?now:P.show(now??0,'R',6)});
  Ui.dialog({title:'Change Value',body:Ui.field(s.name,f),buttons:[{label:'OK',main:true,run:()=>{let v=f.value;if(s.t!=='S'){v=Number(v);if(!Number.isFinite(v)||f.value.trim()===''){Ui.toast('Type a number.',true);return false;}}if(x.kind==='fb'&&s.dir==='in')(x.hand??={})[s.key]=v;else if(x.kind==='script'&&s.dir==='in')r.rt.vars.set(s.key,v);else A().write(p,v);App.changed();refresh();}},{label:'Cancel'}]});
 }
 // The Create Object window: what to create on the left, its settings on the right.
 const NEW={folder:['Folder','folder'],value:['Value','analog'],schedule:['Schedule','schedule'],fb:['Function Block Program','fb'],script:['Script Program','script'],func:['Script Function','func'],module:['IO Module','module'],point:['Point','ti'],alarm:['Alarm','alarm'],template:['Binding Template','template']};
 function create(parent,kind){
  if(kind==='point')return addPoint(get(parent));if(kind==='module')return addModule(parent);if(kind==='template')return Bind.wizard(parent);
  const name=h('input',{type:'text',id:'n-name',maxlength:60,value:A().freeName(parent,NEW[kind][0])}),desc=h('input',{type:'text',maxlength:120}),error=h('p',{class:'error',role:'alert'}),parts=[Ui.field('Name',name),Ui.field('Description',desc)];
  let type=null,task=null,flow=null,tpl=null;if(kind==='value')parts.push(Ui.field('Type',type=Ui.pick(Object.entries(St.VALUES).map(([k,v])=>[k,v.name]),'analog')));if(kind==='alarm')parts.push(Ui.field('Type',type=Ui.pick(Object.entries(St.ALARMS),'cos')));
  const samples={fb:EboPrograms.BLOCKS,script:EboPrograms.SCRIPTS,func:EboPrograms.FUNCS}[kind];
  if(samples){const about=h('small',{});tpl=Ui.pick([['','Empty'],...samples.map((s,k)=>[k,s.name])],'',v=>{about.textContent=v===''?'':samples[v].about;if(v!==''&&!name.dataset.typed)name.value=A().freeName(parent,samples[v].name);});name.addEventListener('input',()=>name.dataset.typed='1');parts.push(h('label',{class:'field'},h('span',{},'Template'),tpl,about));}
  if(kind==='fb'||kind==='script')parts.push(Ui.field('Task',task=Ui.pick(taskList(),'t3')));if(kind==='script')parts.push(Ui.field('Flow type',flow=Ui.pick([['Looping','Looping'],['Fallthru','Fallthru']],'Looping')));
  Ui.dialog({title:'Create Object: '+NEW[kind][0],body:[...parts,error],focus:'#n-name',buttons:[{label:'Create',main:true,run:()=>{const why=nameError(name.value);if(why){error.textContent=why;return false;}const s=tpl&&tpl.value!==''?samples[tpl.value]:null,o={desc:desc.value.trim()||undefined};if(type)o.type=type.value;if(task)o.task=task.value;if(flow)o.flow=flow.value;if(s){if(kind==='fb')o.prog=s.make();else o.text=s.text;if(s.initial){o.initial={...s.initial};o.apply=true;}}
   const x=A().add(kind,parent,name.value.trim(),o);open.add(parent);App.changed();setTimeout(()=>{if(kind==='folder'){select(x.id);work();}else if(isProg(x)&&!s)App.edit(x.id);else show(x.id,{fresh:true,kind:kind==='alarm'?'bind':undefined});});}},{label:'Cancel'}]});
 }
 const nameError=v=>!v.trim()?'Type a name.':/[\/\\:*?"<>|]/.test(v)?'A name can’t have / \\ : * ? " < > |':'',taskList=()=>St.TASKS.map((ms,k)=>['t'+(k+1),'Task '+(k+1)+' ('+ms+' ms)']);
 function addModule(parent){
  const model=Ui.pick(Object.keys(St.MODULES).map(m=>[m,m]),'UI-16',v=>{if(!name.dataset.typed)name.value=A().freeName(parent,v);}),name=h('input',{type:'text',id:'n-name',maxlength:60,value:A().freeName(parent,'UI-16'),oninput:()=>name.dataset.typed='1'});let points=true;
  Ui.dialog({title:'Create Object: IO Module',body:[Ui.field('Module type',model),Ui.field('Name',name),Ui.check('Create a point on every channel',true,v=>points=v)],focus:'select',buttons:[{label:'Create',main:true,run:()=>{const why=nameError(name.value);if(why){Ui.toast(why,true);return false;}const m=A().add('module',parent,name.value.trim(),{model:model.value});if(points)for(const c of St.channels(model.value))A().add('point',m.id,c.ch+' '+St.POINTS[c.types[0]].name,{type:c.types[0],ch:c.ch});A().event('Create',A().path(m.id),model.value);open.add(m.id);App.changed();setTimeout(()=>show(m.id,{fresh:true}));}},{label:'Cancel'}]});
 }
 function addPoint(m,ch){
  const used=new Set(A().kids(m.id).map(p=>p.ch)),free=St.channels(m.model).filter(c=>!used.has(c.ch));if(!free.length)return Ui.toast('Every channel of '+m.name+' has a point.',true);
  const name=h('input',{type:'text',id:'n-name',maxlength:60}),type=h('select',{onchange:()=>named()}),chan=Ui.pick(free.map(c=>[c.ch,c.ch]),ch||free[0].ch,()=>fill()),named=()=>{if(!name.dataset.typed)name.value=A().freeName(m.id,chan.value+' '+St.POINTS[type.value].name);},fill=()=>{type.replaceChildren(...free.find(c=>c.ch===chan.value).types.map(t=>h('option',{value:t},St.POINTS[t].name)));named();};name.addEventListener('input',()=>name.dataset.typed='1');fill();
  Ui.dialog({title:'Create Object: Point',body:[Ui.field('Channel',chan),Ui.field('Type',type),Ui.field('Name',name)],focus:'#n-name',buttons:[{label:'Create',main:true,run:()=>{const why=nameError(name.value);if(why){Ui.toast(why,true);return false;}A().add('point',m.id,name.value.trim(),{type:type.value,ch:chan.value});open.add(m.id);App.changed();}},{label:'Cancel'}]});
 }
 function properties(x){
  const prog=x.kind==='fb'||x.kind==='script',name=h('input',{type:'text',id:'n-name',maxlength:60,value:x.name,disabled:St.FIXED.includes(x.kind)&&x.kind!=='server'}),desc=h('input',{type:'text',maxlength:120,value:x.desc||''}),task=prog&&Ui.pick(taskList(),x.task),prec=prog&&h('input',{type:'text',inputmode:'numeric',value:x.prec}),flow=x.kind==='script'&&Ui.pick([['Looping','Looping'],['Fallthru','Fallthru']],x.flow);let on=x.on!==false;
  Ui.dialog({title:'Properties: '+x.name,body:[h('div',{class:'cols'},h('fieldset',{},h('legend',{},'General'),Ui.field('Name',name),Ui.field('Description',desc),h('dl',{class:'facts'},h('dt',{},'Type'),h('dd',{},A().typeName(x)),h('dt',{},'Path'),h('dd',{},A().path(x.id)))),prog&&h('fieldset',{},h('legend',{},'Program'),Ui.check('Enabled',on,v=>on=v),Ui.field('Task',task),Ui.field('Execution precedence',prec,'Lower numbers run first.'),flow&&Ui.field('Flow type',flow)))],focus:'input:not(:disabled)',buttons:[{label:'OK',main:true,run:()=>{const why=nameError(name.value);if(why){Ui.toast(why,true);return false;}if(prog&&!/^\d{1,5}$/.test(prec.value.trim())){Ui.toast('Execution precedence is a whole number.',true);return false;}if(name.value.trim()!==x.name)A().rename(x.id,name.value);x.desc=desc.value.trim()||undefined;if(prog){const f=flow&&flow.value!==x.flow;Object.assign(x,{task:task.value,prec:+prec.value,on},flow?{flow:flow.value}:{});A().st.order=null;if(f)A().load(x);}App.changed();App.renamed();work();}},{label:'Cancel'}]});
 }
 const rename=x=>Ui.ask('Rename','Name',x.name,v=>{const why=nameError(v);if(why){Ui.toast(why,true);return false;}A().rename(x.id,v);App.changed();App.renamed();work();});
 function remove(x){const all=A().under(x.id),used=A().users(all).map(u=>u.name);Ui.sure('Delete','Delete '+x.name+(all.length>1?' and the '+(all.length-1)+' objects in it':'')+'?'+(used.length?' It is used by '+used.join(', ')+', which will lose the binding.':''),'Delete',()=>{for(const id of all)App.drop(id);sel=x.parent;A().remove(x.id);App.changed();work();});}
 function exportIt(x){Ui.download(x.name+'.json',JSON.stringify({kind:'ebo-objects',objs:A().copy(x.id)},null,1));}
 function importTo(x){Ui.openFile(v=>{try{const list=App.cleanObjects(v?.objs,true);if((list[0].kind==='template')!==(x.kind==='templates'))throw Error('Import binding templates into the Binding Templates folder.');if(list[0].kind==='point'||list[0].kind==='module'&&x.kind!=='iobus')throw Error('Import a module into the IO Bus.');if(list[0].kind!=='module'&&x.kind==='iobus')throw Error('Only IO modules go in the IO Bus.');const n=A().paste(list,x.id);open.add(x.id);App.changed();show(n.id,{fresh:true});}catch(e){Ui.toast(e.message,true);}});}
 const canPaste=x=>clip&&(clip[0].kind==='template'?x.kind==='templates':clip[0].kind==='module'?x.kind==='iobus':clip[0].kind!=='point'&&CAN(x));
 const paste=x=>{if(!canPaste(x))return;const n=A().paste(P.clone(clip),x.id);open.add(x.id);App.changed();select(n.id);work();};
 function force(x){if(x.forced){A().unforce(x.id);App.changed();work();return;}const bin=A().type(x.id)==='B',f=bin?Ui.pick([[0,'Off'],[1,'On']],A().read(x.id)?1:0):h('input',{type:'text',inputmode:'decimal',value:P.show(A().read(x.id)??0,'R',6)});Ui.dialog({title:'Force: '+x.name,body:[h('p',{},'The forced value replaces the real one until you unforce it.'),Ui.field('Value',f)],buttons:[{label:'Force',main:true,run:()=>{if(!Number.isFinite(+f.value)||f.value===''){Ui.toast('Type a number.',true);return false;}A().force(x.id,+f.value);App.changed();work();}},{label:'Cancel'}]});}
 const canWatch=p=>{const [id,k]=p.split('|'),x=get(id);return !!x&&(!!k||hasValue(x));};
 function watch(p){p=p.replace(/\|val$/,'');const w=A().st.watch;if(!w.includes(p))w.push(p);pane='watch';paneOn=true;layout();App.save();}
 // ---- Menus
 function newMenu(x){const n=(kind,label=NEW[kind][0])=>({label:label+'…',icon:NEW[kind][1],run:()=>create(x.id,kind)});return x.kind==='iobus'?[n('module')]:x.kind==='module'?[n('point')]:x.kind==='templates'?[n('template')]:CAN(x)?[n('folder'),'-',n('fb'),n('script'),n('func'),'-',n('value'),n('schedule'),n('alarm')]:[];}
 function objectMenu(x){
  const fixed=St.FIXED.includes(x.kind),news=newMenu(x);
  return [{label:'Open',icon:iconOf(x),off:x.kind==='func',run:()=>show(x.id)},{label:'Open in New Tab',key:'Ctrl+Click',off:x.kind==='func',run:()=>show(x.id,{fresh:true})},isProg(x)?{label:'Edit',icon:x.kind,run:()=>App.edit(x.id)}:null,canBind(x)?{label:'Edit Bindings',icon:'binding',run:()=>show(x.id,{kind:'bind',fresh:true})}:null,'-',news.length?{label:'New',icon:'new',sub:news}:null,x.kind==='fb'||x.kind==='script'?{label:'Restart Program',icon:'refresh',run:()=>{A().restart(x);App.changed();work();}}:null,hasValue(x)?{label:x.forced?'Unforce':'Force…',icon:'force',run:()=>force(x)}:null,hasValue(x)?{label:'Add to Watch',run:()=>watch(x.id)}:null,'-',
   {label:'Copy',icon:'copy',key:'Ctrl+C',off:fixed,run:()=>{clip=A().copy(x.id);}},{label:'Paste',icon:'paste',key:'Ctrl+V',off:!canPaste(x),run:()=>paste(x)},fixed||x.kind==='point'?null:{label:'Duplicate',run:()=>{const n=A().paste(A().copy(x.id),x.parent);App.changed();select(n.id);work();}},{label:'Delete',icon:'delete',key:'Del',off:fixed,run:()=>remove(x)},{label:'Rename…',key:'F2',off:fixed&&x.kind!=='server',run:()=>rename(x)},'-',CAN(x)||['iobus','templates'].includes(x.kind)?{label:'Import…',run:()=>importTo(x)}:null,{label:'Export…',off:fixed||x.kind==='point',run:()=>exportIt(x)},'-',{label:'Properties…',icon:'props',run:()=>properties(x)}];
 }
 const MENUS=[
  ['File',()=>{const x=get(sel),n=newMenu(CAN(x)||['iobus','module','templates'].includes(x.kind)?x:get(x.parent));return [{label:'New',icon:'new',sub:n.length?n:[{label:'Choose a folder first',off:true}]},'-',{label:'Import…',off:!CAN(x)&&!['iobus','templates'].includes(x.kind),run:()=>importTo(x)},{label:'Export…',off:St.FIXED.includes(x.kind)||x.kind==='point',run:()=>exportIt(x)},'-',{label:'Back Up Server…',icon:'save',run:()=>App.backup()},{label:'Restore Server…',icon:'open',run:()=>App.restore()},{label:'Erase Saved Work…',run:()=>App.erase()},'-',{label:'Print',icon:'print',run:()=>print()},{label:'Properties…',icon:'props',run:()=>properties(x)}];}],
  ['Edit',()=>{const x=get(sel);return objectMenu(x).filter(i=>i==='-'||i&&['Copy','Paste','Duplicate','Delete','Rename…'].includes(i.label));}],
  ['View',()=>[{label:'System Tree',on:treeOn,run:()=>{treeOn=!treeOn;layout();App.save();}},{label:'Alarms, Events and Watch',on:paneOn,run:()=>{paneOn=!paneOn;layout();App.save();}},{label:'Simulator',on:App.side,run:()=>App.toggleSide()},'-',{label:'Refresh',icon:'refresh',key:'F5',run:()=>{tree();work();}}]],
  ['Actions',()=>{const x=get(sel);return canBind(x)?objectMenu(x).filter(i=>i&&['Edit','Edit Bindings','Restart Program'].includes(i.label)):hasValue(x)?objectMenu(x).filter(i=>i&&/^(Force|Unforce|Add to)/.test(i.label)):[{label:'Choose a program, alarm, point or value first',off:true}];}],
  ['Window',()=>[...tabs.map(t=>({label:get(t.id).name+(t.kind==='bind'?' - Bindings':''),on:t===cur,run:()=>{cur=t;work();}})),tabs.length?'-':null,{label:'Close All Tabs',off:!tabs.length,run:()=>{if(tabs.some(t=>t.dirty))return Ui.toast('Save the bindings first.',true);tabs=[];cur=null;work();}}]],
  ['Tools',()=>[{label:'Set Date and Time…',run:()=>App.setClock()},'-',{label:'Start Over with the Example Server…',run:()=>App.startOver(true)},{label:'Start Over with an Empty Server…',run:()=>App.startOver(false)}]],
  ['Help',()=>[{label:'Help',icon:'help',key:'F1',run:()=>App.help('ws')},{label:'About WorkStation',run:()=>App.about()}]]];
 function toolbar(){
  const b=(ic,label,run,off)=>h('button',{type:'button',class:'tb',title:label,'aria-label':label,disabled:off,onclick:run},icon(ic)),x=()=>get(sel);
  $('ws-tools').replaceChildren(h('button',{type:'button',class:'tb',title:'New object','aria-label':'New object','aria-haspopup':'menu',onclick:e=>{const r=e.currentTarget.getBoundingClientRect(),y=x(),n=newMenu(CAN(y)||['iobus','module','templates'].includes(y.kind)?y:get(y.parent));Ui.menu(r.left,r.bottom+1,n.length?n:[{label:'Choose a folder first',off:true}],e.currentTarget);}},icon('new')),b('delete','Delete',()=>{if(!St.FIXED.includes(x().kind))remove(x());}),h('i',{class:'bar'}),b('copy','Copy',()=>{if(!St.FIXED.includes(x().kind))clip=A().copy(sel);}),b('paste','Paste',()=>paste(x())),h('i',{class:'bar'}),b('props','Properties',()=>properties(x())),b('refresh','Refresh',()=>{tree();work();}),b('help','Help',()=>App.help('ws')));
 }
 // ---- Alarms, Events, Watch
 const time=t=>new Date(t).toLocaleString('en-US',{dateStyle:'short',timeStyle:'medium'});
 function lower(){
  const st=A().st,box=$('ws-lower'),q=quick.trim().toLowerCase(),has=(...s)=>!q||s.some(v=>String(v).toLowerCase().includes(q));
  $('ws-ltabs').querySelectorAll('[role=tab]').forEach(b=>{const on=b.dataset.pane===pane;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;});
  const sig=pane+q+(pane==='alarms'?JSON.stringify(st.alarms):pane==='events'?st.events.length+'|'+(st.events[0]?.time||'')+(st.events[0]?.source||''):st.watch.join());if(sig===lower.sig&&box.childNodes.length)return;lower.sig=sig;const top=box.scrollTop;
  if(pane==='alarms')box.replaceChildren(table(['State','Count','Priority','Triggered','Name','Source','Text',''],st.alarms.filter(a=>has(a.name,a.source,a.text,a.state)).map(a=>h('tr',{class:'al '+a.state},h('td',{},h('span',{class:'cellicon'},icon(a.state==='Alarm'?'bellred':a.state==='Reset'?'bellgreen':'bell'),a.state)),h('td',{class:'num'},a.count),h('td',{class:'num'},a.priority),h('td',{},time(a.time)),h('td',{},a.name),h('td',{},a.source),h('td',{},a.text),h('td',{},a.state==='Acknowledged'?'':h('button',{type:'button',class:'plain',onclick:()=>{A().acknowledge(a.key);App.changed();}},'Acknowledge')))),'No alarms.'));
  else if(pane==='events')box.replaceChildren(table(['Date and time','Type','Source','Text'],st.events.filter(e=>has(e.type,e.source,e.text)).map(e=>h('tr',{},h('td',{},time(e.time)),h('td',{},e.type),h('td',{},e.source),h('td',{},e.text))),'No events yet.'));
  else box.replaceChildren(table(['Name','Value',''],st.watch.filter(w=>has(A().label(w))).map(w=>h('tr',{'data-id':w},h('td',{},A().label(w)),h('td',{},live(w)),h('td',{},h('button',{type:'button',class:'plain',onclick:()=>{st.watch=st.watch.filter(v=>v!==w);App.save();lower();}},'Remove')))),'Drag a value here from the System Tree, or right-click it and choose Add to Watch.'));
  box.scrollTop=top;
 }
 function layout(){$('win-ws').classList.toggle('no-tree',!treeOn);$('win-ws').classList.toggle('no-lower',!paneOn);lower();refresh();}
 // Values that change while the server runs.
 function refresh(){
  if(App.win!=='ws')return;lower();
  for(const n of $('win-ws').querySelectorAll('[data-live]')){const p=n.dataset.live,x=get(p.split('|')[0]),v=x?shown(p):'';if(n.textContent!==v)n.textContent=v;n.classList.toggle('forced',!!x?.forced&&!p.includes('|'));}
  for(const n of $('win-ws').querySelectorAll('[data-status]')){const r=A().st.run.get(n.dataset.status),v=r?.rt?r.rt.status:'Has errors';if(n.textContent!==v)n.textContent=v;}
  for(const n of $('win-ws').querySelectorAll('[data-alarm]')){const x=get(n.dataset.alarm),v=x?Bind.alarmWord(x):'';if(n.textContent!==v){n.textContent=v;n.classList.toggle('bad',v==='Alarm');}}
  for(const n of $('win-ws').querySelectorAll('[data-facts]')){const x=get(n.dataset.facts),f=scriptFacts(x),s=JSON.stringify(f);if(n.dataset.sig!==s){n.dataset.sig=s;n.replaceChildren(...f.flatMap(([a,b])=>[h('dt',{},a),h('dd',{},b)]));}}
  for(const n of $('win-ws').querySelectorAll('[data-writer]')){const w=A().plan().writes.get(n.dataset.writer),v=w?'Written by '+get(w).name:'';if(n.textContent!==v)n.textContent=v;}
  if($('gv-svg')&&cur&&!graph.busy){graph.busy=true;requestAnimationFrame(()=>{graph.busy=false;graph();});}
 }
 function scriptFacts(x){const r=A().st.run.get(x.id),t=r?.rt,s=t?Math.max(0,Math.floor((A().st.clock-t.since)/1000)):0;return [['Compilation valid',r?.code?.ok?'True':'False'],['Status',t?x.on===false?'Disabled':t.status:'Not running'],['Current line',t?r.code.sections[t.section].name||'(first line)':''],['Line start time',t?time(t.since):''],['TS',s],['TM',Math.floor(s/60)],['TH',Math.floor(s/3600)],['TD',Math.floor(s/86400)],['Scan',t?P.show(t.scan||0,'R'):''],['Error',t?.error||''],['Task',get(x.task)?.name||''],['Execution precedence',x.prec],['Flow type',x.flow]];}
 // ---- Keyboard and mouse
 function treeKeys(e){
  const x=get(sel),rows=[...$('ws-tree').querySelectorAll('.trow')],k=rows.findIndex(r=>r.dataset.id===sel),to=n=>{e.preventDefault();const r=rows[Math.max(0,Math.min(rows.length-1,n))];if(r){select(r.dataset.id);$('ws-tree').querySelector('[data-id="'+sel+'"]')?.focus();$('ws-tree').querySelector('[data-id="'+sel+'"]')?.scrollIntoView({block:'nearest'});}};
  if(e.key==='ArrowDown')to(k+1);else if(e.key==='ArrowUp')to(k-1);else if(e.key==='Home')to(0);else if(e.key==='End')to(rows.length-1);
  else if(e.key==='ArrowRight'){e.preventDefault();if(A().kids(sel).length&&!open.has(sel)){open.add(sel);tree();App.save();}else to(k+1);}else if(e.key==='ArrowLeft'){e.preventDefault();if(open.has(sel)&&A().kids(sel).length){open.delete(sel);tree();App.save();}else if(x.parent){select(x.parent);$('ws-tree').querySelector('[data-id="'+sel+'"]')?.focus();}}
  else if(e.key==='Enter'){e.preventDefault();show(sel,{fresh:e.ctrlKey});}else if(e.key==='F2'){e.preventDefault();if(!St.FIXED.includes(x.kind))rename(x);}else if(e.key==='Delete'){e.preventDefault();if(!St.FIXED.includes(x.kind))remove(x);}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='c'&&!St.FIXED.includes(x.kind)){e.preventDefault();clip=A().copy(sel);}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='v'){e.preventDefault();paste(x);}
  else if(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10')){e.preventDefault();const r=e.target.getBoundingClientRect();Ui.menu(r.left+40,r.bottom,objectMenu(x),e.target);}
 }
 function build(){
  $('win-ws').append(h('div',{class:'wsbar'},icon('server'),h('h2',{id:'ws-title'}),h('span',{class:'grow'}),h('span',{class:'conn'},'Connected to: ',h('b',{id:'ws-conn'}))),h('nav',{id:'ws-menu',class:'mbar','aria-label':'WorkStation menu'}),h('div',{id:'ws-tools',role:'toolbar','aria-label':'Tools'}),
   h('div',{class:'addr'},h('button',{type:'button',id:'ws-back',title:'Back','aria-label':'Back',onclick:()=>go(-1)},icon('back')),h('button',{type:'button',id:'ws-fwd',title:'Forward','aria-label':'Forward',onclick:()=>go(1)},icon('forward')),h('nav',{id:'ws-crumbs','aria-label':'Address'})),
   h('div',{id:'ws-main'},h('section',{id:'ws-left','aria-label':'System Tree'},h('div',{class:'phead'},h('h3',{},'System Tree')),h('input',{type:'search',id:'ws-filter',placeholder:'Filter','aria-label':'Filter the System Tree',oninput:e=>{filter=e.target.value;tree();}}),h('div',{id:'ws-tree',role:'tree','aria-label':'System Tree'})),h('div',{class:'split',id:'ws-split',role:'separator','aria-orientation':'vertical','aria-label':'Resize the System Tree',tabindex:'0'}),
    h('div',{id:'ws-right'},h('div',{id:'ws-tabs',role:'tablist','aria-label':'Open tabs'}),h('section',{id:'ws-view','aria-label':'Work area'}),h('div',{class:'split flat',id:'ws-hsplit',role:'separator','aria-orientation':'horizontal','aria-label':'Resize the lower panes',tabindex:'0'}),h('section',{id:'ws-bottom','aria-label':'Alarms, Events and Watch'},h('div',{class:'lbar'},h('div',{id:'ws-ltabs',role:'tablist','aria-label':'Lower panes'},[['alarms','Alarms','bell'],['events','Events','file'],['watch','Watch','find']].map(([k,l,i])=>h('button',{type:'button',role:'tab','data-pane':k,'aria-controls':'ws-lower',onclick:()=>{pane=k;lower.sig='';lower();refresh();App.save();},onkeydown:tabKeys},icon(i),l))),h('span',{class:'grow'}),h('input',{type:'search',id:'ws-quick',placeholder:'Quick filter','aria-label':'Quick filter',oninput:e=>{quick=e.target.value;lower();}})),h('div',{id:'ws-lower',role:'tabpanel',tabindex:'0'})))));
  Ui.menubar($('ws-menu'),MENUS);toolbar();const t=$('ws-tree');
  t.addEventListener('click',e=>{const tw=e.target.closest('[data-twist]');if(tw){const id=tw.dataset.twist;open.has(id)?open.delete(id):open.add(id);tree();App.save();return;}const r=e.target.closest('.trow');if(!r||Ui.justHeld())return;const again=sel===r.dataset.id,id=r.dataset.id;if(e.ctrlKey||e.metaKey){show(id,{fresh:true,behind:true});return;}select(id);t.querySelector('[data-id="'+id+'"]')?.focus({preventScroll:true});if(matchMedia('(pointer:coarse)').matches&&again)show(id);});
  Ui.double(t,n=>n.closest('[data-twist]')?'':n.closest('.trow')?.dataset.id,id=>show(id));t.addEventListener('auxclick',e=>{const r=e.target.closest('.trow');if(r&&e.button===1){e.preventDefault();show(r.dataset.id,{fresh:true,behind:true});}});t.addEventListener('keydown',treeKeys);
  t.addEventListener('dragstart',e=>{const r=e.target.closest('.trow');if(r){drag=r.dataset.id;e.dataTransfer.setData('text/plain',get(drag).name);}});t.addEventListener('dragend',()=>drag='');
  Ui.context(t,(x,y,n)=>{const r=n.closest('.trow');if(!r)return;select(r.dataset.id);Ui.menu(x,y,objectMenu(get(sel)),t.querySelector('[data-id="'+sel+'"]'));});
  Ui.context($('ws-view'),(x,y,n)=>{const r=n.closest('tr[data-path]'),o=n.closest('[data-id]');if(r){const p=r.dataset.path,[id,key]=p.split('|'),s=A().signals(get(id)).find(q=>q.key===key);return Ui.menu(x,y,[{label:'Change Value…',off:s.dir==='func',run:()=>changeValue(get(id),s)},{label:'Add to Watch',off:s.dir==='func',run:()=>watch(p)},get(id).binds[key]?{label:'Go to the Bound Value',run:()=>show(get(id).binds[key].split('|')[0])}:null,{label:'Edit Bindings',icon:'binding',run:()=>show(id,{kind:'bind',fresh:true})}]);}if(cur?.kind==='bind')return;const g=n.closest('#gv');if(g)return Ui.menu(x,y,[{label:'Edit',icon:'fb',run:()=>App.edit(cur.id)},{label:'Edit Bindings',icon:'binding',run:()=>show(cur.id,{kind:'bind',fresh:true})}],g);const at=get(o?.dataset.id)||get(cur?.id);if(at){if(o)select(at.id);Ui.menu(x,y,objectMenu(at));}});
  $('ws-lower').addEventListener('dragover',e=>{if(pane==='watch'&&canWatch(drag))e.preventDefault();});$('ws-lower').addEventListener('drop',e=>{if(pane!=='watch'||!canWatch(drag))return;e.preventDefault();watch(drag);lower.sig='';lower();refresh();});
  Ui.splitter($('ws-split'),'--tree',{min:150,max:()=>innerWidth-360,done:d=>d&&App.save()});Ui.splitter($('ws-hsplit'),'--lower',{min:70,max:()=>innerHeight-330,sign:-1,down:true,done:d=>d&&App.save()});
  new ResizeObserver(()=>{if(App.win==='ws')graph();}).observe($('ws-view'));
 }
 function render(){const s=get('server').name;$('ws-title').textContent=s+' - Building Operation WorkStation';$('ws-conn').textContent=s;tree();work();layout();}
 const state=()=>({sel,open:[...open],tabs:tabs.map(t=>({id:t.id,kind:t.kind,sub:t.sub,zoom:t.zoom})),cur:cur?.key,pane,treeOn,paneOn});
 function restore(s,first){
  sel=get(s?.sel)?s.sel:'server';open=new Set((Array.isArray(s?.open)?s.open:first||['server','iobus']).filter(get));tabs=[];cur=null;trail=[];at=-1;pane=['alarms','events','watch'].includes(s?.pane)?s.pane:'alarms';treeOn=s?.treeOn!==false;paneOn=s?.paneOn!==false;
  for(const t of Array.isArray(s?.tabs)?s.tabs.slice(0,30):[]){const x=get(t?.id);if(x&&(t.kind!=='bind'||canBind(x))&&!(x.kind==='func'&&t.kind!=='bind'))tabs.push({key:key(x.id,t.kind==='bind'?'bind':undefined),id:x.id,kind:t.kind==='bind'?'bind':'obj',sub:t.sub,zoom:Math.max(0.3,Math.min(3,+t.zoom||1))});}cur=tabs.find(t=>t.key===s?.cur)||tabs[0]||null;
 }
 return {build,render,refresh,show,select,state,restore,tree,work,shown,iconOf,sorted,watch,scriptFacts,taskList,get sel(){return sel;},get drag(){return drag;},set drag(v){drag=v;}};
})();

// The right side of the Snap simulator: Property Editor, I/O, the i-Vu page of the program, and Help.
const SnapProps=(()=>{
 const {$,h,on,icon,choice,numberBox}=Wb,{S,doc,change}=SnapState,G=SnapEngine,L=SNAP,D=SnapDraw;
 let ui=null,shown='',parts=[],page={tab:'',ivu:'props'};
 const prog=()=>doc().prog,get=id=>G.get(prog(),id),T=i=>L.types[i.t],P=i=>G.params(L,i),sim=()=>ui.sim.on?ui.sim.s:null,cell=i=>sim()?.count?sim().cells.get(i.id):null;
 const live=(el,fn)=>{parts.push([el,fn]);return el;},units=u=>u?' '+u:'',onOff=(p,v)=>({yesno:['No','Yes'],occ:['Unoccupied','Occupied'],open:['Closed','Open'],alarm:['Normal','Alarm'],run:['Stopped','Running']}[p.text]||['Off','On'])[v?1:0];
 // Writes a setting. A value equal to the default is not stored.
 function set(i,f,v,merge=''){change(p=>{const x=G.get(p,i.id);if(v===f.def)delete x.p[f.id];else x.p[f.id]=v;G.prune(L,p,x);},merge||'set:'+i.id+':'+f.id);}
 function setSim(i,f,v){change(p=>{(p.sim[i.id]??={})[f.id]=v;},'sim:'+i.id+':'+f.id);}
 // ---- One field ----
 function timeBox(value,f,put){
  const mins=f.t==='hm',text=mins?D.hm(value):D.mm(value),el=h('input',{type:'text',class:'num',autocomplete:'off',spellcheck:'false'});el.value=text;
  on(el,'change',()=>{const m=/^(?:(\d+):)?(\d+)(?::(\d{1,2}))?$/.exec(el.value.trim()),n=el.value.trim().split(':').map(Number);let v=NaN;if(m&&n.every(Number.isFinite))v=mins?n.length===1?n[0]*60:n[0]*60+n[1]:n.length===1?n[0]:n.length===2?n[0]*60+n[1]:n[0]*3600+n[1]*60+n[2];const bad=!Number.isFinite(v)||v<(f.lo??0)||v>(f.hi??1e7);if(bad){el.setAttribute('aria-invalid','true');Wb.toast(mins?'Type a time such as 7:30.':'Type minutes and seconds, such as 5:00.',true);return;}el.removeAttribute('aria-invalid');el.value=mins?D.hm(v):D.mm(v);put(v);});return el;
 }
 function control(f,value,put,name){
  if(f.t==='b')return Wb.check(f.label,value,put);
  if(f.t==='e')return choice(f.opts,value,v=>put(f.opts.find(([k])=>String(k)===v)[0]),{'aria-label':name||f.label});
  if(f.t==='n')return numberBox(value,{lo:f.lo,hi:f.hi,whole:f.whole,change:put,'aria-label':name||f.label}).el;
  if(f.t==='ms'||f.t==='hm'){const e=timeBox(value,f,put);e.setAttribute('aria-label',name||f.label);return e;}
  const e=f.rows?h('textarea',{rows:f.rows,maxlength:f.max||300,'aria-label':name||f.label,spellcheck:'false'}):h('input',{type:'text',maxlength:f.max||60,'aria-label':name||f.label,autocomplete:'off',spellcheck:'false'});e.value=value;on(e,'change',()=>put(e.value));return e;
 }
 // The program of an OCL microblock, with line numbers. Its nibs follow the last text without an error.
 function codeBox(i,f){
  const e=h('textarea',{rows:f.rows,maxlength:f.max,wrap:'off','aria-label':f.label,'data-f':f.id,spellcheck:'false',autocapitalize:'off'}),nums=h('div',{class:'code-nums','aria-hidden':'true'}),bad=h('p',{class:'code-bad',role:'status'});
  const look=()=>{const r=SnapOcl.read(e.value).error;bad.textContent=r?'Line '+r.line+': '+r.text:'';e.classList.toggle('odd',!!r);nums.replaceChildren(...e.value.split('\n').map((_,k)=>h('span',{class:r?.line===k+1?'bad':''},String(k+1))));nums.scrollTop=e.scrollTop;};
  e.value=P(i)[f.id];on(e,'input',look);on(e,'scroll',()=>{nums.scrollTop=e.scrollTop;});on(e,'change',()=>{const v=e.value;change(p=>{const x=G.get(p,i.id);if(v===f.def)delete x.p[f.id];else x.p[f.id]=v;if(!SnapOcl.read(v).error)x.p.good=v;G.prune(L,p,x);});});look();
  return h('div',{class:'pe-row tall'},h('span',{class:'pe-label'},f.label),h('div',{class:'code'},nums,e),bad);
 }
 const row=(label,el,cls='')=>h('div',{class:'pe-row '+cls},h('span',{class:'pe-label'},label),h('span',{class:'pe-value'},el)),bare=(el,cls='')=>h('div',{class:'pe-row one '+cls},el);
 const field=(i,f)=>{if(f.code)return codeBox(i,f);const el=control(f,P(i)[f.id],v=>set(i,f,v)),box=el.matches?.('input,select,textarea')?el:el.querySelector('input');box.dataset.f=f.id;return f.t==='b'?bare(el):f.rows||f.wide?h('div',{class:'pe-row tall'},h('span',{class:'pe-label'},f.label),el):row(f.label,el);};
 const visible=(i,tab)=>{const p=P(i);return (T(i).par||[]).filter(f=>(f.tab||'')===tab&&!f.hide&&(!f.when||f.when(p)));};
 function grouped(i,list){const out=[];let g='';for(const f of list){if((f.group||'')!==g){g=f.group||'';if(g)out.push(h('h3',{class:'pe-group'},g));}out.push(field(i,f));}return out;}
 // ---- Values set by hand while simulating ----
 const days=(i,list)=>h('div',{class:'days',role:'group','aria-label':i.name+' days'},list.map(f=>{const b=h('button',{type:'button','aria-pressed':String(!!G.simOf(L,prog(),i)[f.id]),title:f.label},f.label.slice(0,2));on(b,'click',()=>{const v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(v));setSim(i,f,v);});return b;})),isDay=f=>/^d\d$/.test(f.id)&&L.WEEK.includes(f.label);
 function simFields(i,short){
  const d=T(i),all=G.call(d.sim,P(i)).filter(f=>!f.when||f.when(G.simOf(L,prog(),i))),week=all.filter(isDay),list=all.filter(f=>!isDay(f)),out=[];
  if(!short){for(const f of list){const v=G.simOf(L,prog(),i)[f.id];if(f.t==='n'&&f.range){out.push(row(f.label+(f.unit?' ('+f.unit+')':''),dial(f,v,x=>setSim(i,f,x),i.name)));continue;}const el=control(f,v,x=>setSim(i,f,x),i.name+' '+f.label);out.push(f.t==='b'?bare(el):row(f.label,el));}}
  else for(const f of list){const v=G.simOf(L,prog(),i)[f.id],one=list.length===1||(list.length===2&&f===list[0]&&list[1].id==='ok');if(f.t==='n'&&f.range)out.push(h('div',{class:'io-line'},one?null:h('span',{class:'pe-label'},f.label),dial(f,v,x=>setSim(i,f,x),i.name)));else if(f.t==='e')out.push(h('div',{class:'io-line'},one?null:h('span',{class:'pe-label'},f.label),seg(f,v,x=>setSim(i,f,x),i.name)));else{const el=control(f,v,x=>setSim(i,f,x),i.name+' '+f.label);out.push(h('div',{class:'io-line'},f.t==='b'?el:[h('span',{class:'pe-label'},f.label),el]));}}
  if(week.length)out.splice(1,0,h('div',{class:'io-line'},days(i,week)));
  const cmds=G.call(d.cmds,P(i));if(cmds.length)out.push(h('div',{class:'buttons io-line'},cmds.map(([k,l])=>h('button',{type:'button',disabled:!sim(),title:sim()?null:'Start the simulator first',onclick:()=>{sim().command(i.id,k);ui.note('“'+l+'” takes effect at the next calculation.');}},l))));
  return out;
 }
 function dial(f,value,put,name){const [a,b]=f.range,step=b-a<=20?0.1:b-a<=200?0.5:10,n=h('input',{type:'number',step:'any','aria-label':name+' '+f.label}),r=h('input',{type:'range',min:a,max:b,step,'aria-label':name+' '+f.label+' slider'}),t=v=>String(Math.round(v*100)/100);n.value=t(value);r.value=value;on(r,'input',()=>{n.value=t(+r.value);put(+r.value);});on(n,'change',()=>{const v=Number(n.value);if(n.value===''||!Number.isFinite(v)){n.value=t(+r.value);return;}const x=Math.max(f.lo??-1e6,Math.min(f.hi??1e6,v));n.value=t(x);r.value=x;put(x);});return h('span',{class:'dial'},n,r);}
 function seg(f,value,put,name){const box=h('span',{class:'segs',role:'group','aria-label':name+' '+f.label});for(const [v,l]of f.opts){const b=h('button',{type:'button','aria-pressed':String(v===value)},l);on(b,'click',()=>{for(const x of box.children)x.setAttribute('aria-pressed',String(x===b));put(v);});box.append(b);}return box;}
 // What a microblock shows right now, in words.
 function reading(i){
  const c=cell(i),d=T(i),p=P(i);if(!c)return sim()?'?':'';const o=c.o,u=units(p.unit);
  const s=c.s,hue=n=>(L.COLORS.find(([k])=>k===n)?.[1]||'no color').split(':')[0],round=v=>D.num(Math.round(v*100)/100);
  switch(i.t){
   case 'sysvar':return G.show(o.out,'a');case 'airflow':return Math.round(o.flow)+' cfm, damper '+Math.round(o.pos)+' %';case 'airpd':return 'damper '+Math.round(o.pos)+' %';case 'bypass':return round(o.duct)+' in/wc, damper '+Math.round(o.pos)+' %';
   case 'timeclock':case 'csched':case 'cschedo':return (o.occ?'Occupied':'Unoccupied')+(o.for>=9999?'':', '+D.num(Math.round(o.for))+' min left');case 'setcolorif':return o.pv?hue(o.pv):'Off';case 'setcolor':return hue(o.out);
   case 'rs':case 'rsf':return D.num(o.zt)+u;case 'tlo':return round(o.out)+' min';case 'binder':return o.alarm?'Sensor lost':'OK';case 'ccn':return o.comm?'Communicating':'No communication';case 'ctext':return s.text||'no text';
   case 'msclock':case 'bmsvs':return stateText(p.names,o.pv);case 'bmsvp':return stateText(p.names,o.out);case 'mtext':return stateText(p.lines,o.pv);case 'tsta':return D.hm(Math.max(0,o.pv));case 'tpar':case 'tcon':return D.hm(o.out);
   case 'zonec':return 'cooling '+round(o.clg)+' %, heating '+round(o.htg)+' %';case 'lead':return o.o1?'Unit 1 runs':o.o2?'Unit 2 runs':'Off';case 'ocl':return d.outs(p).map(([k,t])=>k+' '+G.show(o[k],t)).join(', ')||'no outputs';case 'alarm':case 'calarm':return s.state||'Normal';}
  if(d.look==='setpt')return hue(o.color);if(o.hours!==undefined)return D.num(o.hours)+' h';if(/^(log|trg)$/.test(d.look))return (s.log?.length||0)+' samples';
  const v=o.pv!==undefined?o.pv:o.out??o.day,k=(d.look==='pid'?'a':o.pv!==undefined?G.call(d.ins,p)[0]?.[1]:G.call(d.outs,p)[0]?.[1]);return k==='b'?onOff(p,v):D.num(v)+u;
 }
 const stateText=(list,n)=>{const t=String(list).split('\n')[n-1];return t?n+': '+t:String(n);};
 function notes(i){const c=cell(i);if(!c)return '';const p=P(i),d=T(i),v=c.o.pv??c.o.out,out=[];if(d.signal){const s=d.signal(v,p,c.s);if(s)out.push(s);}if(p.lock)out.push('locked');if(c.s.note)out.push(c.s.note);if(c.warn)out.push(c.warn);if(c.s.state&&c.s.state!=='Normal'&&!/alarm$/.test(i.t))out.push('alarm: '+c.s.state);return out.join(', ');}
 // ---- Property Editor ----
 const NAMES={'':'Properties',Rnet:'Rnet',Trends:'Trends',Alarms:'Alarms',Optional:'Optional',sim:'Simulation'};
 const tabsOf=i=>[...['','Rnet','Trends','Alarms','Optional'].filter(t=>t===''||(T(i).par||[]).some(f=>f.tab===t)),...(ui.sim.on&&(T(i).run)?['sim']:[])];
 function editor(){
  const V=SnapBoard.V,ids=SnapBoard.items(),w=SnapBoard.wires();
  if(ids.length>1)return [h('h2',{},ids.length+' objects are selected'),h('p',{},'Select one to see its properties. The Common Properties Editor changes many at once.'),h('div',{class:'buttons'},h('button',{type:'button',onclick:()=>ui.common()},SnapDialogs.table(),'Common Properties Editor'))];
  if(!ids.length&&w.length){const n=V.built.of(w[0]),s=n?.sources[0],k=G.kindOf(n);return [h('h2',{},k==='b'?'Binary wire':k==='a'?'Analog wire':'Wire'),row('Type',h('span',{},k==='b'?'Binary, drawn dashed':k==='a'?'Analog, drawn solid':'Not known yet')),row('Source',s?h('button',{type:'button',class:'link-to',onclick:()=>SnapBoard.show(s.item.id)},s.item.name):h('span',{class:'dim'},'none')),row('Feeds',h('span',{},String(n?.sinks.length||0)+(n?.sinks.length===1?' input':' inputs'))),ui.sim.on?row('Value',live(h('b',{class:'num-text'}),()=>sim().count?G.show(sim().ofNet(w[0]),k):'?')):null];}
  if(!ids.length){const p=prog();return [h('h2',{},'Control program'),row('Name',h('span',{},p.name)),row('Controller type',choice(L.ctypes,p.ctype,v=>change(x=>{x.ctype=v;}),{'aria-label':'Controller type'})),row('Microblocks',h('span',{},String(p.items.filter(i=>!L.types[i.t].figure&&!L.types[i.t].label).length))),h('p',{class:'dim'},p.items.length?'Click a microblock to see its properties.':'Pick a microblock in the palette, then click the workspace.')];}
  const i=get(ids[0]),d=T(i),tabs=tabsOf(i);if(!tabs.includes(page.tab))page.tab=ui.sim.on&&tabs.includes('sim')&&(G.call(d.sim,P(i)).length||d.cmds)?'sim':'';
  const face=h('div',{class:'pe-face','aria-hidden':'true'});face.innerHTML=D.picture(prog(),i);const top=[h('div',{class:'pe-top'},h('h2',{},d.name),d.figure?null:h('button',{type:'button',class:'tool','aria-label':'Help for '+d.name,title:'Help',onclick:()=>ui.help(i.t)},icon('help'))),d.figure?null:face];
  if(tabs.length>1)top.push(h('div',{class:'pe-tabs',role:'tablist','aria-label':'Properties of '+(i.name||d.name)},tabs.map(t=>h('button',{type:'button',role:'tab','aria-selected':String(t===page.tab),tabindex:t===page.tab?0:-1,onclick:()=>{page.tab=t;render();$('panel').querySelector('.pe-tabs [aria-selected=true]')?.focus();}},NAMES[t]))));
  if(page.tab==='sim'){const list=simFields(i),k=G.pins(L,prog(),i);return [...top,...list,list.length?null:h('p',{class:'dim'},'Nothing to set by hand here. The value comes from the wires.'),h('h3',{class:'pe-group'},'Values now'),...k.map(q=>row((q.k==='in'?'Input ':'Output ')+(q.label||(q.k==='in'?'in':'out')),live(h('span',{class:'num-text'}),()=>sim()?.count?G.show(sim().value(i.id,q.id),q.t||'a'):'?'))),live(h('p',{class:'dim'}),()=>[reading(i),notes(i)].filter(Boolean).join(', '))];}
  const body=grouped(i,visible(i,page.tab));if(page.tab)return [...top,...body,page.tab==='Optional'?h('p',{class:'dim'},'Each one adds a nib to the microblock.'):null];
  if(d.label){const old=i.p.text||'',n=prog().items.filter(x=>x.page===i.page&&x.t==='label'&&x.id!==i.id&&(x.p.text||'')===old).length;if(old&&n)body.push(bare(Wb.check('Rename all labels named “'+old+'”',page.all===i.id,v=>{page.all=v?i.id:'';})));const t=body[1].querySelector('input');t.replaceWith(rename(i,old));}
  if(d.figure||d.label)return [...top,...body];
  const text=(label,id,value,max,done)=>{const e=h('input',{type:'text',maxlength:max,'aria-label':label,'data-f':'='+id,autocomplete:'off',spellcheck:'false'});e.value=value;on(e,'change',()=>done(e.value.trim(),e));return row(label,e);};
  const names=[text('Display Name','name',i.name,60,(v,e)=>{if(!v){e.value=i.name;return;}change(p=>{const x=G.get(p,i.id),auto=G.refName({items:p.items},x.name,x.id)===x.ref||x.ref.replace(/_\d+$/,'')===G.refName({items:[]},x.name);x.name=v;if(auto)x.ref=G.refName(p,v,x.id);});}),text('Reference Name','ref',i.ref,28,(v,e)=>{const n=v.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'');if(!/^[a-z]/.test(n)){Wb.toast('A reference name starts with a letter.',true);e.value=i.ref;return;}change(p=>{G.get(p,i.id).ref=n;});}),text('Description','desc',i.desc||'',200,v=>change(p=>{const x=G.get(p,i.id);if(v)x.desc=v;else delete x.desc;}))];
  const inside=d.custom?h('div',{class:'buttons'},h('button',{type:'button',onclick:()=>SnapBoard.go(i.id)},'Step Inside Custom Microblock')):null;return [...top,...names,...body,inside];
 }
 function rename(i,old){const e=h('input',{type:'text',maxlength:24,'aria-label':'Label Text','data-f':'text',autocomplete:'off',spellcheck:'false'});e.value=old;on(e,'change',()=>{const v=e.value.trim(),all=page.all===i.id;change(p=>{for(const x of p.items)if(x.t==='label'&&(x.id===i.id||(all&&old&&x.page===i.page&&x.p.text===old)))x.p.text=v;});page.all='';});return e;}
 // ---- I/O ----
 const card=(i,...more)=>h('div',{class:'io'},h('div',{class:'io-top'},h('b',{},T(i).tag||'MB'),h('button',{type:'button',class:'link-to',onclick:()=>SnapBoard.show(i.id)},i.name),live(h('output',{}),()=>reading(i))),...more,live(h('p',{class:'dim'}),()=>notes(i)));
 function io(){
  const all=prog().items.filter(i=>T(i).run),clocks=all.filter(i=>/^(clock|flow)$/.test(T(i).look)),ins=all.filter(i=>!clocks.includes(i)&&(G.call(T(i).sim,P(i)).length||T(i).look==='par'||/^(tlo|calarm)$/.test(i.t))),set1=all.filter(i=>T(i).look==='par'&&!T(i).net),outs=all.filter(i=>/^(point|net|sys|stat)$/.test(T(i).look)&&G.call(T(i).ins,P(i)).length&&!/^rsf?$/.test(i.t)||T(i).look==='setpt'||i.t==='alarm'),s=prog().setup;
  if(!all.length)return [h('h2',{},'I/O'),h('p',{},'Your program has no microblocks yet. Pick one in the palette, then click the workspace.')];
  const top=ui.sim.on?[]:[h('div',{class:'note'},h('p',{},'Start the simulator to see values.'),h('div',{class:'buttons'},h('button',{type:'button',class:'main',onclick:()=>ui.simulate()},icon('run'),'Simulate')))],used=all.some(i=>i.t==='sysstat'||/^(net|cpt|ccn|agg)$/.test(T(i).look));
  return [...top,clocks.length||ins.length?h('h2',{},'Inputs'):null,...clocks.map(i=>card(i,...simFields(i,true))),...ins.filter(i=>!set1.includes(i)).map(i=>card(i,...simFields(i,true))),...set1.map(i=>card(i,parameter(i))),used?[h('h2',{},'Network'),h('div',{class:'io-line'},Wb.check('Communications Ok',s.comm,v=>change(p=>{p.setup.comm=v;})))]:null,outs.length?h('h2',{},'Outputs and status'):null,...outs.map(i=>card(i))];
 }
 const parameter=i=>{const f=T(i).par.find(x=>x.id==='v');return h('div',{class:'io-line'},f.t==='e'?seg(f,P(i).v,v=>set(i,f,v),i.name):control(f,P(i).v,v=>set(i,f,v),i.name));};
 // ---- The page that i-Vu makes from the program ----
 function ivu(){
  const tab=(k,l)=>h('button',{type:'button','aria-pressed':String(page.ivu===k),onclick:()=>{page.ivu=k;render();}},l),head=[h('div',{class:'segs ivu-tabs',role:'group','aria-label':'Page'},tab('props','Properties'),tab('alarms','Alarms'),tab('trends','Trends'))];
  return [...head,...(page.ivu==='alarms'?alarms():page.ivu==='trends'?trends():properties())];
 }
 const line=(i,...what)=>h('div',{class:'ivu-row'+(P(i).lock?' locked':'')},h('span',{},i.name),h('span',{class:'ivu-v'},...what)),value=(i,f)=>live(h('b',{class:'num-text'}),f||(()=>sim()?reading(i):'?'));
 function properties(){
  const out=[];for(const i of prog().items){
   const d=T(i),p=P(i);if(!d.page||p.show===false||(i.page&&!d.net))continue;const f=(d.par||[]).find(x=>x.id==='v');
   if(d.page==='x'){out.push(p.kind==='line'?h('hr'):h('p',{class:'ivu-text'},h(p.kind==='bold'?'b':'span',{},p.text||'')));continue;}
   if(d.page==='e'){out.push(line(i,p.edit===false?value(i,()=>i.t==='bpar'||i.t==='bbvp'?onOff(p,P(i).v):i.t==='tpar'?D.hm(P(i).v):i.t==='bmsvp'?stateText(p.names,P(i).v):D.num(P(i).v)+units(p.unit)):i.t==='bpar'||i.t==='bbvp'?choice([[0,onOff(p,0)],[1,onOff(p,1)]],p.v,v=>set(i,f,+v),{'aria-label':i.name}):i.t==='bmsvp'?choice(p.names.split('\n').map((t,k)=>[k+1,t]),p.v,v=>set(i,f,+v),{'aria-label':i.name}):[control(f,p.v,v=>set(i,f,v),i.name),p.unit?h('span',{class:'dim'},p.unit):null]));continue;}
   if(d.page==='n'){out.push(line(i,h('b',{},p.text)));continue;}
   if(d.page==='k'){const r=d.read(p);out.push(h('div',{class:'ivu-box'},h('b',{},i.name),r.texts.map(([v,t])=>{const cut=t.replace(/\$([a-z]\w*)[^$]*\$/gi,'$$$1$$').split('$');return h('p',{},cut.map((x,k)=>k%2?live(h('b',{class:'num-text'}),()=>{const m=cell(i)?.s.mem?.v,q=x.toUpperCase();return D.num(Math.round((m?.[q]??r.par[q]??0)*100)/100);}):x));})));continue;}
   if(d.page==='l'){const [a,b]=[d.par.find(x=>x.id==='on'),f];out.push(line(i,Wb.check('Lock',p.on,v=>set(i,a,v)),p.on?control(b,p.v,v=>set(i,b,v),i.name+' locked at'):value(i)));continue;}
   if(d.page==='s'){out.push(setpoints(i));continue;}
   if(d.page==='o'){out.push(h('div',{class:'ivu-box'},h('b',{},i.name),live(h('p',{}),()=>{const c=cell(i);return c?(c.o.occ?'Occupied':'Unoccupied')+(c.o.for>=9999?'':' for '+Math.floor(c.o.for/60)+' h '+Math.floor(c.o.for%60)+' min')+(c.o.ovr?', override':''):'Schedule category: '+p.cat;})));continue;}
   if(d.page==='f'){out.push(h('div',{class:'ivu-box'},h('b',{},i.name),live(h('p',{}),()=>{const c=cell(i);return c?'Airflow '+Math.round(c.o.flow)+' cfm, setpoint '+Math.round(c.o.sp)+' cfm, damper '+Math.round(c.o.pos)+' %':'Cooling Max '+p.cmax+' cfm, Occupied Min '+p.omin+' cfm';})));continue;}
   out.push(line(i,value(i),(d.par||[]).some(x=>x.id==='lock')?Wb.check('Lock',p.lock,v=>set(i,d.par.find(x=>x.id==='lock'),v)):null,p.lock?control(d.par.find(x=>x.id==='lockv'),p.lockv,v=>set(i,d.par.find(x=>x.id==='lockv'),v),i.name+' locked at'):null));
  }
  return out.length?[h('p',{class:'dim'},'What operators would see in i-Vu or WebCTRL. Change the order with Reorder, Edit Order.'),h('div',{class:'ivu'},out)]:[h('p',{},'Nothing on the page yet. Points, parameters, statuses and setpoints appear here.')];
 }
 // Setpoints with the color bands around them, for occupied and unoccupied.
 function setpoints(i){
  const p=P(i),f=id=>T(i).par.find(x=>x.id===id),lo=Math.min(p.uh,p.hs)-p.lbl-p.dbl-3,hi=Math.max(p.uc,p.cs)+p.yel+p.org+3,W=280,x=v=>Math.round((v-lo)/(hi-lo)*W),col=n=>L.COLORS.find(([k])=>k===n)[2];
  const bar=(ht,cl,mid,y,free=0)=>{const e=[lo,ht-p.lbl-p.dbl,ht-p.lbl,ht,Math.max(ht,cl-free),cl,cl+p.yel,cl+p.yel+p.org,hi],c=[2,3,4,mid,6,7,8,9];return c.map((n,k)=>e[k+1]>e[k]?`<rect x="${x(e[k])}" y="${y}" width="${x(e[k+1])-x(e[k])}" height="13" fill="${col(n)}"/>`:'').join('')+[ht,cl].map(v=>`<text x="${x(v)}" y="${y+25}" text-anchor="middle">${D.num(v)}</text>`).join('');};
  const g=h('div',{class:'sp-graph',role:'img','aria-label':`Occupied ${p.hs} to ${p.cs}, unoccupied ${p.uh} to ${p.uc}`});g.innerHTML=`<svg viewBox="-12 0 ${W+24} 76"><g>${bar(p.hs,p.cs,5,10,p.free)}${bar(p.uh,p.uc,1,46)}</g><path class="sp-now" d="M0 0"/></svg>`;const now=g.querySelector('.sp-now');
  parts.push([{get textContent(){return now.getAttribute('d');},set textContent(v){now.setAttribute('d',v);}},()=>{const c=cell(i);if(!c)return 'M0 0';const q=Math.max(0,Math.min(W,x(c.i.zone)));return `M${q} 8v17M${q-4} 2h8l-4 6zM${q} 44v17`;}]);
  const n=id=>control(f(id),p[id],v=>set(i,f(id),v),f(id).label);
  return h('div',{class:'ivu-box'},h('b',{},i.name),live(h('p',{}),()=>{const c=cell(i);return c?'Zone '+D.num(c.i.zone)+', heating '+D.num(c.o.ht)+', cooling '+D.num(c.o.cl)+': '+reading(i):'Occupied and unoccupied setpoints';}),g,h('div',{class:'sp-table'},h('span',{}),h('span',{class:'dim'},'Heating'),h('span',{class:'dim'},'Cooling'),h('span',{},'Occupied'),n('hs'),n('cs'),h('span',{},'Unoccupied'),n('uh'),n('uc')));
 }
 function alarms(){
  const list=h('div',{class:'alarms'});let seen=-1;parts.push([{textContent:''},()=>{const l=sim()?.log||[];if(l.length+':'+(l[0]?.clock||0)!==seen){seen=l.length+':'+(l[0]?.clock||0);list.replaceChildren(...(l.length?l.map(a=>h('div',{class:'alarm-row'+(a.state==='Normal'?'':' bad')},h('span',{class:'dim'},Wb.clockText(a.clock)),h('button',{type:'button',class:'link-to',onclick:()=>SnapBoard.show(a.id)},a.name),h('b',{},a.state),h('span',{class:'t'},a.text))):[h('p',{},sim()?'No alarms yet.':'Start the simulator. Alarms of Alarm microblocks and of points with an alarm appear here.')]));}return '';}]);return [list];
 }
 function trends(){
  const list=prog().items.filter(i=>/^(log|trg)$/.test(T(i).look)||P(i).trOn);if(!list.length)return [h('p',{},'No trends yet. Use a Trend microblock, or turn on the trend of a point on its Trends tab.')];
  return list.map(i=>{const d=T(i),bin=(G.call(d.outs,P(i))[0]||G.call(d.ins,P(i))[0])[1]==='b',box=h('div',{class:'trend'}),note=h('p',{class:'dim'});let key='';parts.push([{textContent:''},()=>{const l=cell(i)?.s.log||[],k=l.length+':'+(l.at(-1)?.[0]||0);if(k!==key||!box.firstChild){key=k;box.innerHTML=chart(l,bin);note.textContent=l.length?l.length+' samples, last '+(bin?onOff(P(i),l.at(-1)[1]):D.num(l.at(-1)[1]))+' at '+Wb.clockText(l.at(-1)[0]).replace(/^\w+ /,''):'No samples yet.';}return '';}]);
   on(box,'pointermove',e=>{const l=cell(i)?.s.log;if(!l?.length)return;const r=box.getBoundingClientRect(),a=l[0][0],b=l.at(-1)[0]||a+1,t=a+(e.clientX-r.left-r.width*36/300)/(r.width*258/300)*(b-a),q=l.reduce((m,s)=>Math.abs(s[0]-t)<Math.abs(m[0]-t)?s:m);note.textContent=(bin?onOff(P(i),q[1]):D.num(q[1])+units(P(i).unit))+' at '+Wb.clockText(q[0]).replace(/^\w+ /,'');});on(box,'pointerleave',()=>{key='';});
   return h('div',{class:'ivu-box'},h('b',{},i.name),box,note);});
 }
 function chart(l,bin){
  const X=36,W=258,Y=6,H=72;if(!l.length)return `<svg viewBox="0 0 300 96"><rect class="plot" x="${X}" y="${Y}" width="${W}" height="${H}"/></svg>`;
  let lo=bin?0:Math.min(...l.map(q=>q[1])),hi=bin?1:Math.max(...l.map(q=>q[1]));const real=[lo,hi];if(!bin){const pad=Math.max((hi-lo)*0.12,0.5);lo-=pad;hi+=pad;}const a=l[0][0],b=Math.max(a+1,l.at(-1)[0]),x=t=>(X+(t-a)/(b-a)*W).toFixed(1),y=v=>(Y+H-4-(v-lo)/(hi-lo)*(H-8)).toFixed(1),time=t=>{const d=new Date(t);return d.getUTCHours()+':'+Wb.two(d.getUTCMinutes());};
  const d=l.map((q,k)=>(k?bin?`H${x(q[0])}V`:`L${x(q[0])} `:`M${x(q[0])} `)+y(q[1])).join('');return `<svg viewBox="0 0 300 96"><rect class="plot" x="${X}" y="${Y}" width="${W}" height="${H}"/><path class="trace" d="${d}"/>${bin?`<text x="${X-4}" y="${+y(1)+4}" text-anchor="end">On</text><text x="${X-4}" y="${+y(0)+1}" text-anchor="end">Off</text>`:[...new Set(real)].map(v=>`<text x="${X-4}" y="${+y(v)+3.5}" text-anchor="end">${D.num(Math.round(v*10)/10)}</text>`).join('')}<text x="${X}" y="92">${time(a)}</text><text x="${X+W}" y="92" text-anchor="end">${time(b)}</text></svg>`;
 }
 // ---- Help ----
 function help(){
  const H=SnapHelp,go=(p,label,art)=>h('button',{type:'button',class:'help-link',onclick:()=>ui.help(p)},art||null,h('span',{},label)),chip=t=>{const c=h('span',{class:'chip','aria-hidden':'true'});c.innerHTML=D.tile(t);return c;},back=h('button',{type:'button',class:'help-link back',onclick:()=>ui.help('')},icon('back'),h('span',{},'All help pages')),t=S.opt.help;
  const fams=[...L.families,['Custom microblocks',['custom','cia','cib','coa','cob']],['Drawing tools',['label','note']]];
  if(!t||(t[0]==='#'?!H.topics.some(q=>'#'+q[0]===t):!H.PAGE[t]))return [h('h2',{},'Help'),...H.topics.map(([id,l])=>go('#'+id,l,icon('help'))),...fams.map(([f,list])=>h('details',{},h('summary',{},f),list.map(q=>go(q,L.types[q].name,chip(q)))))];
  if(t[0]==='#'){const q=H.topics.find(x=>'#'+x[0]===t);return [back,h('h2',{},q[1]),...q[2].map(p=>typeof p==='string'?h('p',{},p):Array.isArray(p)?h(/^(first)$/.test(q[0])?'ol':'ul',{},p.map(l=>h('li',{},l))):p())];}
  const [src,what,points,ex,pins,sets]=H.PAGE[t],d=L.types[t],full=d.code?{src:H.OCL}:Object.fromEntries((d.par||[]).filter(f=>f.tab==='Optional').map(f=>[f.id,true])),pr=G.blank(L),it=G.add(L,pr,t,0,0,'',full),list=d.custom||d.label||d.port?[]:G.pins(L,pr,it),w=H.words(pins),sw=H.words(sets),face=h('div',{class:'help-face','aria-hidden':'true'});face.innerHTML=D.face(t);
  const table=(title,rows)=>rows.length?[h('h3',{},title),h('table',{},h('tbody',{},rows.map(([a,b])=>h('tr',{},h('th',{scope:'row'},a),h('td',{},b)))))]:[],kind=q=>q.t==='b'?'Binary. ':'Analog. ';
  const example=()=>{if(!ex)return [];const r=H.run(t,ex),when=s=>s%3600===0?s/3600+' h':s%60===0?s/60+' min':s<60?s+' s':Math.floor(s/60)+' min '+s%60+' s';return [h('h3',{},'Worked example'),ex.t?h('p',{},ex.t):null,h('div',{class:'ex-box'},h('table',{class:'ex'},h('thead',{},h('tr',{},[...(r.time?['After']:[]),...r.head,...r.outs].map(x=>h('th',{scope:'col'},x)))),h('tbody',{},r.rows.map((q,k)=>h('tr',{},r.time?h('td',{},when((k+1)*r.dt)):null,q.in.map(v=>h('td',{},v)),q.out.map(v=>h('td',{class:'res'},v)))))))];};
  const set2=(d.par||[]).filter(f=>f.tab!=='Optional'&&!f.hide&&!/^(tr|al)[A-Z]/.test(f.id)),def=f=>f.t==='b'?f.def?'Yes':'No':f.t==='e'?f.opts.find(([k])=>k===f.def)[1]:f.t==='ms'?D.mm(f.def):f.t==='hm'?D.hm(f.def):f.t==='n'?D.num(f.def):String(f.def).split('\n').join(', '),extra=[(d.par||[]).some(f=>f.id==='trOn')?'It can keep a trend log.':'',(d.par||[]).some(f=>f.id==='alOn')?'It can send an alarm.':''].filter(Boolean).join(' ');
  return [back,h('h2',{},d.name),h('p',{},what),face,points.length||extra?h('ul',{},[...points,...(extra?[extra+' See its Trends and Alarms tabs.']:[])].map(x=>h('li',{},x))):null,...example(),...table('Outputs',list.filter(q=>q.k==='out').map(q=>[q.label||'out',kind(q)+(w[q.id]||H.PIN[q.id]||'')])),...table('Inputs',list.filter(q=>q.k==='in').map(q=>[q.label||'in',kind(q)+(w[q.id]||H.PIN[q.id]||'')])),...table('Properties',set2.map(f=>[f.label,[sw[f.id]||H.SET[f.id]||'',def(f)!==''?'Default: '+def(f)+'.':''].map(x=>x&&!/[.]$/.test(x)?x+'.':x).filter(Boolean).join(' ')])),h('p',{class:'dim src'},H.SRC[src],' ',h('button',{type:'button',class:'link-to',onclick:()=>ui.help('#about')},'About the sources'))];
 }
 // ---- The pane itself ----
 const TABS=[['props','Property Editor',editor],['io','I/O',io],['ivu','i-Vu Page',ivu],['help','Help',help]];
 function key(){
  const t=S.opt.tab,p=prog(),run=ui.sim.on;if(t==='help')return 'help:'+S.opt.help;if(t==='io')return 'io:'+run+JSON.stringify([p.items.map(i=>[i.id,i.t,i.name,i.p.unit,i.p.text,i.p.lock,p.sim[i.id]?.mode,T(i).run?G.call(T(i).sim,P(i)).map(f=>f.id+f.label+f.range):0]),p.metric,S.cur]);
  if(t==='ivu')return 'ivu:'+page.ivu+run+S.cur+JSON.stringify(p.items.map(i=>[i.id,i.name,i.p]));const ids=[...SnapBoard.V.sel];if(ids.length!==1||ids[0][0]!=='m')return 'props:'+S.cur+run+(ids.length>1?ids.length:ids[0]||'none')+(ids.length?JSON.stringify(p.wires.length):p.name+p.ctype+p.items.length+doc().file);
  const i=get(ids[0]),tabs=tabsOf(i),tab=tabs.includes(page.tab)?page.tab:'?';return 'props:'+S.cur+run+i.id+tab+visible(i,tab==='?'||tab==='sim'?'':tab).map(f=>f.id).join()+G.call(T(i).sim,P(i)).map(f=>f.id+f.unit).join()+JSON.stringify([i.name,i.ref,i.desc,i.p.text,G.simOf(L,p,i).mode]);
 }
 function render(){
  const t=TABS.find(([k])=>k===S.opt.tab)||TABS[0],k=key(),values=JSON.stringify(t[0]==='props'&&SnapBoard.items().length===1?[get(SnapBoard.items()[0]).p,page.tab==='sim'?prog().sim[SnapBoard.items()[0]]:0]:t[0]==='io'?[prog().sim,prog().setup]:'');
  for(const b of $('tabs').children){b.setAttribute('aria-selected',String(b.dataset.tab===t[0]));b.tabIndex=b.dataset.tab===t[0]?0:-1;}
  const mine=$('panel').contains(document.activeElement);if(k!==shown||(values!==render.values&&!mine)){const f=mine?document.activeElement.dataset.f:'',same=k.split(':')[0]===shown.split(':')[0]&&t[0]!=='help',top=$('panel').scrollTop;shown=k;parts=[];$('panel').replaceChildren(...t[2]().flat(3).filter(Boolean));$('panel').scrollTop=same?top:0;if(f)$('panel').querySelector(`[data-f="${f}"]`)?.focus();}render.values=values;tick();
 }
 function tick(){for(const [el,fn]of parts){const t=fn();if(el.textContent!==t)el.textContent=t;}}
 function start(app){ui=app;$('tabs').replaceChildren(...TABS.map(([k,l])=>h('button',{type:'button',role:'tab',id:'tab-'+k,'data-tab':k,'aria-controls':'panel',onclick:()=>{S.opt.tab=k;ui.refresh();}},l)));on($('tabs'),'keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;const n=TABS.findIndex(([k])=>k===S.opt.tab);S.opt.tab=TABS[(n+d+TABS.length)%TABS.length][0];ui.refresh();$('tab-'+S.opt.tab).focus();});}
 return {start,render,tick,control,set,reading,onOff,reset(){shown='';},focus(){const f=$('panel').querySelector('textarea,[data-f="text"],[data-f="=name"]');f?.focus();f?.select?.();},page};
})();

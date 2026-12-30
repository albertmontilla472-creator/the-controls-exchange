// Point Commander, the lists behind the status buttons, the Point Editor and the HMI Terminal.
const PpclPoints=(()=>{
 const {$,on,h,dialog,two}=Wb,{pic}=PpclIcons,E=PpclEngine,L=PpclLang,A=PpclAssist,{S}=PpclState,{btn}=A;let ui=null;
 const stamp=t=>{const d=new Date(t);return two(d.getUTCMonth()+1)+'/'+two(d.getUTCDate())+'/'+d.getUTCFullYear()+' '+two(d.getUTCHours())+':'+two(d.getUTCMinutes())+':'+two(d.getUTCSeconds());};
 const EVENT={HIGH:'High Limit',LOW:'Low Limit',PROOF:'Offnormal, no proof',ALARM:'Offnormal'},event=p=>EVENT[S.sim.rt(p).alarm]||'Normal';
 let live=null;// what an open window shows again every quarter of a second
 // ---- Point Commander ----
 function commander(dev,p){
  const sim=S.sim,st=E.statesOf(p),input=E.isInput(p),slots=[8,9,10,11,12,13,14,15,16];
  const value=st?Wb.choice([...st.map((x,i)=>[i,x]),...(input?[]:[['N','NULL']])],Math.round(sim.value(p)),null,{'aria-label':'Present Value'}):h('input',{type:'text',inputmode:'decimal',class:'num',autocomplete:'off','aria-label':'Present Value',value:sim.text(p)});
  const now=h('b',{class:'pv'}),at=Wb.choice(slots,8,null,{'aria-label':'Priority'}),rel=h('b'),ev=h('b'),evArt=h('span'),off=h('input',{type:'checkbox',id:'cm-off'}),tot=h('output'),totAt=h('b'),say=h('b',{class:'feed',role:'status'}),flags=[['In-Alarm',()=>!!sim.rt(p).alarm],['Fault',()=>p.failed],['Overridden',()=>p.hand!==null&&p.hand!==undefined],['Out Of Service',()=>p.oos]].map(([l,f])=>{const c=h('input',{type:'checkbox',disabled:true});return [f,c,h('label',{class:'tick'},c,l)];});
  const ladder=h('table',{class:'ladder'}),adv=h('div',{class:'adv',hidden:true},ladder),unit=st?'':p.units;
  const draw=()=>{
   now.textContent=sim.withUnits(p);const s=sim.slotOf(p);rel.textContent=p.failed?'Unreliable Other':'No Fault Detected';ev.textContent=event(p);evArt.replaceChildren(pic(sim.rt(p).alarm?'bad':'ok'));if(document.activeElement!==off)off.checked=p.oos;tot.textContent=sim.totalOf(p).toFixed(p.tot==='Hours'||p.tot==='Minutes'?3:0);totAt.textContent=stamp(sim.rt(p).resetAt||PpclPrograms.START);for(const [f,c]of flags)c.checked=!!f();
   if(!adv.hidden)ladder.replaceChildren(...Array.from({length:16},(_,k)=>k+1).map(k=>h('tr',{class:s===k?'on':null},h('th',{scope:'row'},k+({8:' @OPER',10:' @SMOKE',12:' @EMER',14:' @PDL',16:' @NONE'}[k]||'')),h('td',{},p.slots?.[k]===undefined?'NULL':sim.text(p,p.slots[k])))),h('tr',{class:s===17?'on':null},h('th',{scope:'row'},'Relinquish Default'),h('td',{},sim.text(p,p.def))));
  };
  const feed=(no,ok='Success!')=>{say.textContent=no||ok;say.className='feed'+(no?' no':'');draw();ui.live(true);PpclState.store();};
  const go=()=>{const t=st?value.value:value.value.trim();if(/^n(ull)?$/i.test(t)){if(!input){sim.release(p,+at.value);feed('','Released');}return;}const v=st?+t:t===''?NaN:Number(t.replace(',','.'));feed(sim.command(p,v,+at.value));};
  on(off,'change',()=>{if(off.checked){p.oosv=sim.value(p);p.oos=true;}else p.oos=false;lock();feed('',off.checked?'Out of service':'In service');});
  const cmd=btn('Command',go),lock=()=>{cmd.disabled=input&&!p.oos;value.disabled=cmd.disabled;at.disabled=input;};lock();
  const more=btn('Advanced',()=>{adv.hidden=!adv.hidden;more.textContent=adv.hidden?'Advanced':'Basic';draw();});
  const body=h('div',{class:'cmd'},h('div',{class:'cmd-side'},h('b',{},'Object Name:'),h('p',{},p.name),h('b',{},'Description:'),h('p',{class:'desc'},p.desc||'')),
   h('div',{class:'cmd-main'},h('div',{class:'cr'},h('span',{},'Present Value:'),h('span',{class:'cv'},value,unit?h('span',{},unit):null,input?null:h('span',{},'@'),input?null:at)),h('div',{class:'cr'},h('span',{},'Value now:'),now),h('div',{class:'cr'},h('span',{},'Reliability:'),rel),h('div',{class:'cr'},h('span',{},'Event State:'),h('span',{class:'cv'},evArt,ev)),h('div',{class:'cr'},h('label',{for:'cm-off'},'Disabled:'),off),p.tot&&p.tot!=='None'?h('div',{class:'cr'},h('span',{},'Totalized Value:'),h('span',{class:'cv'},tot,h('span',{class:'dim'},{Seconds:'seconds',Minutes:'minutes',Hours:'hours'}[p.tot]+', since'),totAt)):null,adv,h('div',{class:'cmd-flags'},flags.map(f=>f[2]))),
   h('div',{class:'cmd-foot'},h('span',{},'Feedback: ',say),h('span',{class:'grow'}),more,cmd));
  on(body,'keydown',e=>{if(e.key==='Enter'&&(e.target===value||e.target===at)){e.preventDefault();e.stopPropagation();if(!cmd.disabled)go();}});
  draw();live=draw;return dialog({title:'Commanding: '+p.name+' ('+E.objectOf(p)+') - '+E.identify(p),wide:'black',body,buttons:[['Close',false]],focus:cmd.disabled?off:value}).then(()=>{live=null;ui.live(true);});
 }
 // ---- Status buttons ----
 const LISTS={
  alarms:['Alarms',()=>S.sim.alarms()],unack:['Unacknowledged Alarms',()=>S.sim.alarms().filter(x=>!S.sim.rt(x.p).ack)],faults:['Faults',()=>every(p=>p.failed)],oos:['Out Of Service',()=>every(p=>p.oos)],
  devices:['Device Failures',()=>PpclState.project().devices.filter(d=>d.failed).map(d=>({dev:d}))]
 };
 const every=f=>PpclState.project().devices.flatMap(d=>d.points.filter(f).map(p=>({p,dev:d})));
 const count=k=>LISTS[k][1]().length+(k==='devices'?PpclState.project().failedNodes.length:0);
 function list(k){
  const [title,get]=LISTS[k],alarm=k==='alarms'||k==='unack',table=h('tbody'),ackAll=[];
  const draw=()=>{const rows=get();const key=rows.map(x=>(x.p?.name||'')+x.dev.id+(x.p?S.sim.withUnits(x.p)+event(x.p)+S.sim.rt(x.p).ack:'')).join('|')+PpclState.project().failedNodes.join();if(table.key===key)return;table.key=key;
   const out=rows.map(({p,dev})=>p?h('tr',{},h('th',{scope:'row'},h('button',{type:'button',class:'lnk',onclick:()=>commander(dev,p)},p.name)),h('td',{},p.desc),h('td',{},dev.id),h('td',{},S.sim.withUnits(p)),h('td',{},event(p)),alarm?h('td',{},stamp(S.sim.rt(p).alarmAt||PpclState.project().clock)):null,alarm?h('td',{},S.sim.rt(p).ack?'Acknowledged':btn('Acknowledge',()=>{S.sim.rt(p).ack=true;table.key='';draw();ui.live(true);})):null):h('tr',{},h('th',{scope:'row'},dev.id),h('td',{colspan:'4'},'The controller doesn\u2019t answer')));
   if(k==='devices')for(const n of PpclState.project().failedNodes)out.push(h('tr',{},h('th',{scope:'row'},'Node '+n),h('td',{colspan:'4'},'The panel doesn\u2019t answer')));table.replaceChildren(...(out.length?out:[h('tr',{},h('td',{colspan:'7',class:'dim'},'Nothing here.'))]));};
  draw();live=draw;void ackAll;return dialog({title,wide:'black wide',body:h('div',{class:'grid-box'},h('table',{class:'grid'},h('thead',{},h('tr',{},['Object Name','Description','Device','Value',k==='devices'?'':'Event State',...(alarm?['Time','']:[])].map(x=>h('th',{},x)))),table)),buttons:[['Close',false]]}).then(()=>{live=null;ui.live(true);});
 }
 // ---- Point Editor ----
 const KINDS=[['Analog Physical (AI, AO)',false,['LAI','LAO','LPACI']],['Analog Virtual (AV)',true,['LAI','LAO','LPACI']],['Binary Physical (BI, BO)',false,['LDI','LDO','L2SL','L2SP']],['Binary Virtual (BV)',true,['LDI','LDO']],['Multistate (MO)',false,['LFSSL','LFSSP','LOOAL','LOOAP']],['Enumerated (MV)',true,['LENUM']]];
 const UNITS=['','%','A','BTU','CFM','DEG C','DEG F','GPM','HRS','HZ','IN WG','KW','KWH','MIN','PCT','PCT RH','PPM','PSI','SEC','TONS','V'];
 let form=null;const chosen=new Set();
 // Changes of a point are not lost when another one is chosen: the editor asks, as the program editor does.
 async function leave(){if(!form?.changed?.())return true;const a=await A.slate('Confirm changes',['Apply current changes to '+form.p.name+'?'],[['Yes','yes'],['No','no']]);if(!a)return false;if(a==='yes')form.save();return true;}
 function used(dev,name){const out=[];for(const d of PpclState.project().devices)for(const g of d.programs)if(S.sim.rp(g).lines.some(l=>l.refs?.some(r=>r.k==='pt'&&(d===dev?r.v===name:r.v===dev.id+':'+name))))out.push(g.name);return out;}
 function editor(){
  const dev=S.sim.device(S.opt.pdev)||S.sim.panel(),ptec=dev.kind==='ptec',p=dev.points.find(x=>x.name===S.point)||null,box=$('view-points');for(const n of [...chosen])if(!dev.points.some(x=>x.name===n))chosen.delete(n);if(form&&form.p!==p)form=null;
  const rows=[...dev.points].sort(Wb.natural).map(x=>{const c=h('input',{type:'checkbox','aria-label':'Mark '+x.name,disabled:ptec});c.checked=chosen.has(x.name);on(c,'change',()=>{if(c.checked)chosen.add(x.name);else chosen.delete(x.name);minus.disabled=!chosen.size;});return h('div',{class:'pl'+(x===p?' on':'')},c,h('button',{type:'button','aria-current':x===p?'true':null,onclick:async()=>{if(x===p||!await leave())return;S.point=x.name;form=null;editor();PpclState.store();}},pic(ui.artOf(x)),h('span',{},x.name)));});
  const minus=btn('\u2212',async()=>{const names=[...chosen],inUse=names.filter(n=>used(dev,n).length);if(!await A.slate('Delete Points',['Delete '+Wb.plural(names.length,'point')+'?',...(inUse.length?['Used in programs: '+inUse.join(', ')+'. Those lines become unresolved.']:[])]))return;dev.points=dev.points.filter(x=>!chosen.has(x.name));chosen.clear();S.point='';form=null;S.sim.refresh();ui.refresh();PpclState.store();},{'aria-label':'Delete the marked points',disabled:!chosen.size});
  const plus=btn('+',e=>create(e.currentTarget,dev),{'aria-label':'New point',disabled:ptec});const keep=box.querySelector('.pls')?.scrollTop||0;
  const dsel=Wb.choice(PpclState.project().devices.map(d=>[d.id,d.id]),dev.id,async v=>{if(!await leave())return editor();S.opt.pdev=v;S.point='';form=null;chosen.clear();editor();PpclState.store();},{'aria-label':'Device'});
  box.replaceChildren(h('div',{class:'pe-left'},h('div',{class:'pe-dev'},dsel),h('div',{class:'pls'},rows),h('div',{class:'pm'},plus,minus)),h('div',{class:'pe-form'},p?draw(dev,p,ptec):[h('h2',{},'Point Editor'),h('p',{class:'dim'},ptec?'The points of a PTEC come with its application.':'Select a point, or press + for a new one.')]));box.querySelector('.pls').scrollTop=keep;
 }
 function create(anchor,dev){
  const name=h('input',{type:'text',maxlength:30,autocomplete:'off',spellcheck:'false'}),type=h('select',{},KINDS.map(([l],i)=>h('option',{value:i},l)));
  const go=()=>{const n=name.value.trim(),no=dev.points.some(p=>p.name===n)?n+' is there already.':L.badName(n);if(no){name.setAttribute('aria-invalid','true');Wb.toast(no,true);return;}const [,virt,types]=KINDS[+type.value],p=E.newPoint(dev,{name:n,type:types[+type.value===1?1:0],virt,...(types[0]==='LENUM'?{states:['OFF','LOW','HIGH'],dec:0}:{}),...(/^LD|^L2|^LF|^LO/.test(types[0])?{dec:0}:{})});dev.points.push(p);A.close();S.point=n;form=null;S.sim.refresh();ui.refresh();PpclState.store();};
  A.callout(anchor,[A.field('Point Name:',name,true),A.field('Point type:',type),h('div',{class:'cb'},btn('Create',go))],{label:'New point'});on(name,'keydown',e=>{if(e.key==='Enter')go();});
 }
 function draw(dev,p,ptec){
  form??={p,d:{...p,states:p.states?[...p.states]:undefined}};const d=form.d,T=E.TYPES[d.type],kind=KINDS.find(([,v,t])=>v===!!p.virt&&t.includes(p.type))||KINDS[0],title=h('h2'),changed=()=>JSON.stringify(d)!==JSON.stringify({...p,states:p.states?[...p.states]:undefined});
  const sync=()=>{title.textContent='('+E.objectOf(d)+') '+(p.virt?'Virtual ':'Physical ')+d.type;const c=changed();rev.disabled=sav.disabled=!c||ptec;};
  const row=(l,e,o={})=>{const x=e.el||e;x.id=x.id||'pf-'+l.replace(/\W/g,'');return h('div',{class:'fr'+(o.gray?' gray':'')},h('label',{for:x.id},l+':',o.star?h('em',{'aria-hidden':'true'},'*'):null),h('span',{},x,o.after||null));};
  const gray=(l,v)=>row(l,h('input',{type:'text',value:v,disabled:true}),{gray:true}),text=(k,max)=>{const e=h('input',{type:'text',maxlength:max,value:d[k]||'',autocomplete:'off',disabled:ptec});on(e,'input',()=>{d[k]=e.value;sync();});return e;};
  const number=(k,o={})=>{const n=Wb.numberBox(d[k],{nan:o.nan,lo:o.lo,hi:o.hi,whole:o.whole,change:v=>{if(v===null)delete d[k];else d[k]=v;sync();}});n.el.disabled=ptec;return n.el;},tick=(l,k,id)=>{const c=h('input',{type:'checkbox',disabled:ptec});c.checked=!!d[k];on(c,'change',()=>{if(c.checked)d[k]=true;else d[k]=k==='alm'?false:undefined;if(d[k]===undefined)delete d[k];sync();if(k==='alm')editor();});return h('label',{class:'tick',id},c,l);};
  const st=E.statesOf(d),defs=st?Wb.choice(st.map((x,i)=>[i,x]),d.def??0,v=>{d.def=+v;sync();},{disabled:ptec}):number('def');
  const rev=btn('Revert',()=>{form=null;editor();}),sav=btn('Save',()=>{
   const old=p.type;for(const k of Object.keys(p))if(!(k in d))delete p[k];Object.assign(p,d);if(old!==p.type){const same=dev.points.filter(q=>q!==p&&E.objectOf(q)===E.objectOf(p)).map(q=>q.inst);let n=1;while(same.includes(n))n++;p.inst=n;p.slots={};p.hand=null;if(p.type!=='LENUM')delete p.states;}form=null;S.sim.refresh();ui.refresh();PpclState.store();Wb.toast(p.name+' is saved.');});
  form.changed=()=>!ptec&&changed();form.save=()=>sav.click();
  const out=[title,kind[2].length>1&&!ptec?h('div',{class:'types',role:'radiogroup','aria-label':'Logical type'},Wb.radios('ptype',kind[2].map(t=>[t,t]),d.type,v=>{d.type=v;d.def=0;editor();})):null,
   row('Object Name',h('input',{type:'text',value:p.name,disabled:true}),{star:true,gray:true}),gray('Object Identifier',E.identify(p)),row('Description',text('desc',30)),
   p.virt?null:gray('Address (FLN/Drop/Point)',(d.addr||[0,0,0]).join(' / ')),
   T.ana&&!d.states?row('Engineering Units',Wb.choice([...new Set([...UNITS,d.units||''])].map(u=>[u,u||'(none)']),d.units||'',v=>{d.units=v;sync();},{disabled:ptec})):null,T.ana&&!d.states?gray('Data Type','Float'):null,T.ana&&!d.states?row('Decimal Places',number('dec',{lo:0,hi:6,whole:true})):null,
   d.type==='LENUM'?row('State Text Table',(()=>{const e=h('input',{type:'text',value:(d.states||[]).join(', '),maxlength:200});on(e,'change',()=>{const v=e.value.split(',').map(x=>x.trim()).filter(Boolean).slice(0,20);if(v.length>1){d.states=v;d.def=Math.min(d.def||0,v.length-1);}else Wb.toast('Type two or more states with commas between them.',true);editor();});return e;})()):st?gray('State Text Table',st.join(' / ')):null,
   row('Totalization Rate',Wb.choice(['None','Seconds','Minutes','Hours'],d.tot||'None',v=>{d.tot=v;sync();},{disabled:ptec})),T.input&&!p.virt?null:row('Relinquish Default',defs),
   h('div',{class:'alm'},tick('Alarmable','alm','pf-alm')),d.alm?[T.ana&&!d.states?[row('High Alarm Limit',number('hi',{nan:true})),row('Low Alarm Limit',number('lo',{nan:true})),row('Deadband',number('band',{lo:0,nan:true}))]:T.proof?null:row('Alarm Value',Wb.choice(st.map((x,i)=>[i,x]),d.almAt??1,v=>{d.almAt=+v;sync();},{disabled:ptec})),row('Time Delay (secs)',number('dly',{lo:0,nan:true,whole:true})),h('div',{class:'alm2'},tick('Count in ALMCT2','cnt2'))]:null,
   h('div',{class:'pf-foot'},rev,sav)];sync();return out;
 }
 // ---- HMI Terminal ----
 let term=null;
 function terminal(){
  if(term?.sim!==S.sim){const t=PpclTerm.open(S.sim,()=>{Ed2();ui.refresh();PpclState.store();});term={sim:S.sim,t};t.start();}
  const box=$('view-term');if(!box.firstChild){
   const out=h('div',{class:'t-out'}),ask=h('span',{class:'t-ask'}),input=h('input',{type:'text',class:'t-in','aria-label':'Terminal input',autocomplete:'off',autocapitalize:'off',spellcheck:'false',maxlength:200});box.append(h('div',{class:'t-screen'},out,h('div',{class:'t-line'},ask,input)));
   on(box,'click',()=>{if(!String(getSelection()))input.focus({preventScroll:true});});
   on(input,'input',()=>{const t=term.t;if(t.on&&!t.ask&&input.value){const c=input.value.slice(-1);input.value='';if(t.key(c))show();}});
   on(input,'keydown',e=>{if(e.key==='Enter'){e.preventDefault();const v=input.value;input.value='';term.t.enter(v);show();}else if(e.key==='Escape'){e.preventDefault();input.value='';term.t.quit();show();}});
  }show();
 }
 const Ed2=()=>{if(S.draft===null)PpclEdit.load();};
 function show(){const box=$('view-term'),t=term.t,out=box.querySelector('.t-out'),input=box.querySelector('.t-in');out.textContent=t.out.join('\n');box.querySelector('.t-ask').textContent=t.prompt();if(t.ask&&!input.value)input.value=t.ask.value||'';const s=box.firstChild;s.scrollTop=s.scrollHeight;if(!Wb.small())input.focus({preventScroll:true});}
 // OIP types keys on a session of its own. What it did shows on the screen.
 function oip(dev,g,keys){const lines=PpclTerm.keys(S.sim,keys);if(term?.sim===S.sim){term.t.say('*** OIP from '+g.name+' ***',...lines.slice(3),'');if(S.opt.view==='term')show();}ui.live(true);}
 return {start(link){ui=link;},commander,list,count,editor,terminal,oip,tick:()=>live?.(),used,event,stamp,LISTS};
})();

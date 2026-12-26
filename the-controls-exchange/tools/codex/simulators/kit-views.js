// The Property Sheet of the KitControl simulator, with Config Facets, and the fields it shares with the other windows.
const KitViews=(wb,x)=>{
 const {h,on,icon,choice,numberBox,check,line,lines,dialog,toast}=Wb,{blockOf,slotOf}=SimEngine,LIB=KIT,B=LIB.blocks,st=wb.st,{F,ORDER}=KitEngine;
 let draft=null,live=[];
 // A duration as hours, minutes and seconds.
 function durationBox(sec,change){
  const all=[Math.floor(sec/3600),Math.floor(sec%3600/60),Math.round(sec%60*1000)/1000].map((v,k)=>numberBox(v,{lo:0,hi:k?59.999:99999,whole:k<2,change:()=>send(),'aria-label':['Hours','Minutes','Seconds'][k]})),read=()=>{const v=all.map(b=>b.read());return v.includes(undefined)?undefined:v[0]*3600+v[1]*60+v[2];},send=()=>{const v=read();if(v!==undefined)change?.(v);};
  return {el:h('span',{class:'span-box'},all.map((b,k)=>[b.el,h('span',{},['h','m','s'][k])])),main:all[0].el,read};
 }
 const timeBox=(m,change)=>{const i=h('input',{type:'time'});i.value=Wb.two(Math.floor(m/60))+':'+Wb.two(m%60);on(i,'change',()=>{const [a,b]=i.value.split(':').map(Number);if(Number.isFinite(a))change(a*60+b);});return {el:i,main:i};};
 // The field for a value of type t, with the names from the facets. change gets every valid value.
 x.valueField=(t,v,p={},change)=>{
  if(t==='b'){const s=choice([[1,p.trueText||'true'],[0,p.falseText||'false']],v?1:0,n=>change?.(+n));return {el:s,main:s,read:()=>+s.value};}
  if(t==='e'){const r=p.opts||LIB.range(p.range);if(r.length){const s=choice(r.some(([n])=>n===v)?r:[[v,String(v)],...r],v,n=>change?.(+n));return {el:s,main:s,read:()=>+s.value};}}
  if(t==='s'){const i=h('input',{type:'text',maxlength:p.max||120,spellcheck:'false',autocomplete:'off'});i.value=v??'';if(change)on(i,'change',()=>change(i.value));return {el:i,main:i,read:()=>i.value};}
  if(t==='d')return durationBox(v||0,change);
  const f=numberBox(v,{whole:t==='e',change,lo:p.min,hi:p.max});return {el:p.units?h('span',{class:'with-unit'},f.el,p.units):f.el,main:f.el,read:f.read};
 };
 const facetsOf=(d,n=1)=>d.slots.filter(s=>s.facet===n);
 x.facetText=(p,d,n=1)=>facetsOf(d,n).map(s=>{const id=s.label.replace(/ /g,''),v=p[s.id];return id[0].toLowerCase()+id.slice(1)+'='+(v===null||v===''?/^Min/.test(s.label)?'-inf':/^Max/.test(s.label)?'+inf':'null':s.id==='range'?'{'+LIB.range(v).map(([k,t])=>t+'='+k).join(',')+'}':v);}).join(',');
 // Config Facets: one row per facet with its key, type and value. An enum range is a list of numbers and names.
 x.facetDialog=async(d,p,n=1)=>{
  const list=facetsOf(d,n),read={},rows=list.map(s=>{
   if(s.id==='range'){const items=LIB.range(p.range),box=h('div',{class:'range-box'}),draw=()=>box.replaceChildren(...items.map((it,k)=>{const a=numberBox(it[0],{whole:true,change:v=>{it[0]=v;},'aria-label':'Ordinal '+(k+1)}),t=h('input',{type:'text',maxlength:24,'aria-label':'Tag '+(k+1)});t.value=it[1];on(t,'input',()=>{it[1]=t.value.replace(/[,=]/g,'');});return h('span',{},a.el,t,h('button',{type:'button',class:'tool','aria-label':'Remove '+it[1],onclick:()=>{items.splice(k,1);draw();}},icon('close')));}),h('button',{type:'button',class:'small-button',onclick:()=>{items.push([items.length?Math.max(...items.map(i=>i[0]))+1:0,'']);draw();box.querySelector('span:last-of-type input[type=text]:last-of-type')?.focus();}},'Add'));draw();read.range=()=>items.filter(i=>i[1].trim()).map(i=>i[0]+'='+i[1].trim()).join(', ');return [s,'EnumRange',box];}
   if(/units$/.test(s.id)){const u=LIB.units,e=choice([...(u.includes(p[s.id])?[]:[[p[s.id],p[s.id]]]),...u.map(v=>[v,v||'null'])],p[s.id]);read[s.id]=()=>e.value;return [s,'Unit',e];}
   if(s.t==='s'){const e=h('input',{type:'text',maxlength:s.max});e.value=p[s.id];read[s.id]=()=>e.value.trim();return [s,'String',e];}
   const f=numberBox(p[s.id],{nan:!!s.nan,lo:s.min,hi:s.max,whole:!!s.whole});read[s.id]=f.read;return [s,s.whole?'Integer':'Double',f.el];});
  let out=null;for(const [s,,e]of rows)if('setAttribute'in e&&s.id!=='range')e.setAttribute('aria-label',s.label);
  const ok=await dialog({title:'Config Facets',wide:'mid',body:[h('table',{class:'conf facet-table'},h('thead',{},h('tr',{},['Key','Type','Value'].map(t=>h('th',{scope:'col'},t)))),h('tbody',{},rows.map(([s,t,e])=>h('tr',{},h('td',{},s.label[0].toLowerCase()+s.label.slice(1).replace(/ /g,'')),h('td',{},t),h('td',{},e)))))],buttons:[['OK',()=>{const o={};for(const s of list){const v=read[s.id]();if(v===undefined)return undefined;o[s.id]=v;}out=o;return true;}],['Cancel',false]]});return ok?out:null;
 };

 // ---- Property Sheet ----
 const val=(b,id)=>draft.v&&Object.hasOwn(draft.v,id)?draft.v[id]:wb.get(b,id);
 const dirty=()=>!!draft&&!!blockOf(st.p,draft.id)&&Object.entries(draft.v).some(([k,v])=>v!==wb.get(blockOf(st.p,draft.id),k));
 const bars=()=>{const s=document.querySelector('#prop [data-save]');if(s)s.disabled=!dirty();},put=(id,v)=>{draft.v[id]=v;bars();};
 function render(box,id,same){
  if(draft?.id!==id)draft={id,v:{}};const b=blockOf(st.p,id),d=B[b.type],old=same?box.querySelector('.prop-body')?.scrollTop||0:0,links=st.p.links.filter(l=>l.to[0]===id),again=()=>render(box,id,true);live=[];
  const p={};for(const s of d.slots)if(s.k==='par')p[s.id]=val(b,s.id);
  const row=(t,label,...more)=>{const f=more.flat().find(e=>e instanceof Element&&/^(INPUT|SELECT)$/.test(e.tagName)&&e.type!=='checkbox');if(f&&!f.getAttribute('aria-label'))f.setAttribute('aria-label',label);return h('div',{class:'pr'},h('i',{class:'dash t-'+t,'aria-hidden':'true'}),h('span',{class:'pl'},label),h('div',{class:'pv'},more));},ro=fn=>{const e=h('span',{class:'ro'});live.push([e,fn]);return e;};
  const cell=()=>x.station.cells.get(id),facet=n=>{const f=h('span',{class:'ro facets'},x.facetText(p,d,n));return row('s',n===1?'Facets':'Input Facets',f,h('button',{type:'button',class:'small-button','aria-label':'Config Facets',title:'Config Facets',onclick:async()=>{const o=await x.facetDialog(d,p,n);if(o){Object.assign(draft.v,o);again();bars();}}},'>>'));};
  const input=s=>{
   const key='='+s.id,from=links.find(l=>l.to[1]===s.id),fp=x.facetsFor(d,s,p);
   if(from){const a=blockOf(st.p,from.from[0]);return row(s.t,s.label,ro(()=>x.show(cell(),s.id,'i')),h('button',{type:'button',class:'link-to',title:'Go to the block that feeds this slot',onclick:()=>wb.go(a.sheet,a.id)},a.name+'.'+slotOf(B[a.type],from.from[1]).label));}
   const v=p[key],empty=v===null||(s.t==='s'&&!s.plain&&v===''),f=x.valueField(s.t,empty?s.t==='e'&&s.opts?s.opts[0][0]:s.t==='s'?'':0:v,{...fp,opts:s.opts},n=>put(key,n));f.main.setAttribute('aria-label',s.label);if(s.t==='d')f.main.setAttribute('aria-label',s.label+' hours');
   if(s.plain)return row(s.t,s.label,f.el);if(s.t==='a')return row('s',s.label,ro(()=>x.show(cell(),s.id,'i')));
   f.main.disabled=empty&&s.t!=='s';return row(s.t,s.label,s.t==='s'?null:h('span',{class:'null'},check('null',empty,on=>{put(key,on?null:s.t==='e'&&s.opts?s.opts[0][0]:0);again();},{'aria-label':s.label+' null'})),f.el);
  };
  const par=s=>{
   const v=p[s.id],set=n=>{put(s.id,n);if(d.slots.some(q=>q.shown))again();};
   if(s.flags)return row('s',s.label,h('span',{class:'flag-list'},ORDER.map(n=>check(n,v&F[n],on=>{put(s.id,on?(val(b,s.id)|F[n]):val(b,s.id)&~F[n]);}))));if(s.days)return row('s',s.label,h('span',{class:'flag-list'},LIB.days.map((n,k)=>check(n,v>>k&1,on=>put(s.id,on?val(b,s.id)|1<<k:val(b,s.id)&~(1<<k))))));
   if(s.clock){const f=timeBox(v,set);f.el.setAttribute('aria-label',s.label);return row('n',s.label,f.el);}if(s.t==='d'){const f=durationBox(v,n=>n>=(s.min||0)?set(n):toast(s.label+' is at least '+LIB.span(s.min)+'.',true));f.main.setAttribute('aria-label',s.label+' hours');return row('n',s.label,f.el);}
   const f=x.valueField(s.t,v,{opts:s.opts,min:s.min,max:s.max,units:s.unit},set);f.main.setAttribute('aria-label',s.label);return row(s.t,s.label,f.el);
  };
  const seen=s=>!s.shown||s.shown(p),rows=[facetsOf(d).length?facet(1):null,facetsOf(d,2).length?facet(2):null,d.point&&d.reads?row('s','Proxy Ext',h('span',{class:'ro'},'null')):null];
  for(const s of d.slots){if(s.facet||s.hide||s.of||s.act||s.t==='topic'||!seen(s))continue;rows.push(s.k==='out'?row(s.t,s.label,ro(()=>x.show(cell(),s.id))):s.k==='in'?input(s):par(s));}
  if(d.plan)rows.push(row('s','Schedule',h('button',{type:'button',class:'link-to',onclick:()=>wb.visit('schedule',id)},'Weekly Scheduler')));
  const inner=wb.sheetBlocks(id),kids=inner.length?inner.map(k=>h('div',{class:'pr'},wb.T.blockIcon(k),h('button',{type:'button',class:'link-to pl',onclick:()=>wb.openBlock(k)},k.name),h('span',{class:'dim'},B[k.type].label))):[];
  const acts=x.actions(b),save=h('button',{type:'button',class:'main','data-save':'',disabled:!dirty(),onclick:()=>{if(store()!==false)wb.render();}},icon('save'),'Save');
  box.replaceChildren(h('div',{class:'prop-body',tabindex:0},h('div',{class:'pr top'},wb.T.blockIcon(b),h('b',{},b.name),h('span',{class:'dim'},d.label),acts.length?h('button',{type:'button',class:'small-button',onclick:e=>Wb.below(e,acts)},'Actions'):null),h('div',{class:'kids'},rows,kids),st.faults.get(id)?h('p',{class:'bad-text about'},st.faults.get(id)):null),h('div',{class:'prop-bar'},h('button',{type:'button',onclick:()=>{draft=null;wb.render();}},icon('refresh'),'Refresh'),save));
  box.querySelector('.prop-body').scrollTop=old;tick();
 }
 function tick(){for(const [e,fn]of live){const r=fn(),t=typeof r==='string'?r:r.text,c='ro'+(r.cls?' v '+r.cls:'');if(e.textContent!==t)e.textContent=t;if(e.className!==c)e.className=c;}}
 function store(){const {id,v}=draft;if(document.querySelector('#prop [aria-invalid=true]')){toast('Correct the field with the red frame first.',true);return false;}draft=null;return wb.edit(p=>{Object.assign(blockOf(p,id).params,v);});}

 // Date and time of the station.
 x.clockDialog=async()=>{const t=new Date(x.station.clock).toISOString(),day=h('input',{type:'date'}),time=h('input',{type:'time',step:'1'});day.value=t.slice(0,10);time.value=t.slice(11,19);let out;const ok=await dialog({title:'Set Time',body:[lines(line('Date',day),line('Time',time)),h('p',{class:'dim'},'Schedules, triggers and timed overrides follow this clock.')],buttons:[['OK',()=>{out=Date.parse(day.value+'T'+(time.value.length===5?time.value+':00':time.value)+'Z');return Number.isFinite(out)&&out>0&&out<4e12?true:(toast('Pick a date and a time.',true),undefined);}],['Cancel',false]],focus:time});return ok?out:null;};

 const LENGTH=[[0,'Permanent'],[60,'1 Minute'],[900,'15 Minutes'],[1800,'30 Minutes'],[3600,'1 Hour'],[7200,'2 Hours'],[10800,'3 Hours'],[-1,'Custom']];
 // What an action asks for before it runs: a value, how long an override lasts, or nothing.
 x.ask=async(b,s)=>{
  const d=B[b.type],p=wb.params(b),lasts=s.lv?.[0]===8&&s.lv.length>1,value=!!s.arg;if(!value&&!lasts)return {};const cell=x.station.cells.get(b.id),now=s.lv&&!s.lv[0]?p['=fallback']:d.slots.some(q=>q.id==='value')?p.value:cell?.o.out?.v,f=value?x.valueField(s.arg,s.arg==='s'?now??'':Number.isFinite(now)?now:0,p):null;
  const custom=durationBox(300),pick=choice(LENGTH,0,v=>{own.hidden=v!=='-1';}),own=h('div',{},lines(line('Custom',custom.el)));own.hidden=true;let out;
  const ok=await dialog({title:s.label,body:[lines(...(f?[line(lasts?'Override Value':'Value',f.el)]:[]),...(lasts?[line('Override Duration',pick)]:[])),lasts?own:null].filter(Boolean),buttons:[['OK',()=>{const v=f?.read(),sec=lasts?+pick.value===-1?custom.read():+pick.value:0;if((f&&v===undefined)||sec===undefined)return undefined;out={v,sec};return true;}],['Cancel',false]],focus:f?.main});return ok?out:null;
 };
 return {props:{label:'Property Sheet',node:f=>f,render,dirty,save:()=>store(),drop(){draft=null;},tick},schedule:KitSchedule(wb,x)};
};

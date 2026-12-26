// The PPCL simulator page: header, navigation, PPCL Editor and the clock that runs the panel.
{
 const {$,on,h,small}=Wb,{pic}=PpclIcons,E=PpclEngine,L=PpclLang,Ed=PpclEdit,A=PpclAssist,Q=PpclPoints,R=PpclRight,{S}=PpclState,app=$('app');
 const device=()=>PpclState.device(),program=()=>PpclState.program(),ptec=()=>device()?.kind==='ptec';
 const artOf=p=>E.statesOf(p)?(E.statesOf(p).length>2?'multi':'dig'):'ana';
 const DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
 const clockText=()=>{const d=S.sim.clock(),hh=d.getUTCHours();return Wb.two(d.getUTCMonth()+1)+'/'+Wb.two(d.getUTCDate())+'/'+d.getUTCFullYear()+' '+DAY[d.getUTCDay()]+' '+(hh%12||12)+':'+Wb.two(d.getUTCMinutes())+':'+Wb.two(d.getUTCSeconds())+(hh<12?' AM':' PM');};
 const pane=id=>{app.dataset.pane=id;for(const b of $('phone').children)b.setAttribute('aria-current',String(b.dataset.paneGo===id));if(id==='code')requestAnimationFrame(()=>{Ed.size();Ed.cursor();});if(id==='io'||id==='help'){S.opt.right=id==='io'?'io':S.opt.right==='examples'?'examples':'help';R.show(true);}};
 const go=(v,p='code')=>{if(!S.opt.views.includes(v))S.opt.views.push(v);S.opt.view=v;refresh();pane(p);PpclState.store();};

 // ---- Status buttons ----
 const STATUS=[['alarms','Alarms'],['unack','Unack'],['faults','Faults'],['oos','Out Of Service'],['devices','Device Failures']],lamps={};
 function lampsNow(){for(const [k]of STATUS){const n=Q.count(k),b=lamps[k],t=n?String(n):'';if(b.n.textContent!==t){b.n.textContent=t;b.n.hidden=!n;b.el.classList.toggle('hot',!!n);}}}

 // ---- Device/Points ----
 const TYPES=[['AI','Analog Input'],['AO','Analog Output'],['AV','Analog Value'],['BI','Binary Input'],['BO','Binary Output'],['BV','Binary Value'],['MO','Multistate Output'],['MV','Multistate Value']];
 let filter='';
 function nav(){
  const out=[],open=(k,d)=>filter?true:S.opt.shut[k]===undefined?d:!S.opt.shut[k],f=filter.toLowerCase(),row=(level,label,art,o={})=>Wb.treeRow({level,label,art:pic(art),run:()=>{},...o});
  const folder=(level,key,label,art,d,more={})=>{const o=open(key,d),flip=()=>{S.opt.shut[key]=o;nav();PpclState.store();};out.push(row(level,label,art,{open:o,run:flip,twist:flip,data:{'data-key':key},...more}));return o;};
  const list=(level,dev)=>{for(const [t,name]of TYPES){const ps=dev.points.filter(p=>E.objectOf(p)===t&&(!f||(p.name+' '+p.type+' '+name+' '+p.desc).toLowerCase().includes(f))).sort(Wb.natural);if(!ps.length)continue;if(folder(level,dev.id+t,name,'local',false))for(const p of ps){const key=dev.id+':'+p.name,r=row(level+1,p.name,artOf(p),{data:{'data-key':key,'data-point':p.name},title:p.name+(p.desc?' - '+p.desc:''),selected:S.sel===key,run:()=>{S.sel=key;for(const x of $('nav').querySelectorAll('.row.on')){x.classList.remove('on');x.setAttribute('aria-selected','false');}r.classList.add('on');r.setAttribute('aria-selected','true');},menuFor:(x,y,b)=>Wb.menu(x,y,pointMenu(dev,p),b)});r.append(h('button',{type:'button',class:'go',tabindex:-1,'aria-label':'Command '+p.name,title:'Command',onclick:e=>{e.stopPropagation();Q.commander(dev,p);}},pic('command')));on(r,'dblclick',()=>Q.commander(dev,p));r.draggable=true;on(r,'dragstart',e=>e.dataTransfer.setData('text/plain',L.quote((dev===device()?'':dev.id+':')+p.name,ptec())));out.push(r);}}};
  const pan=S.sim.panel(),fresh=dev=>({menuFor:(x,y,b)=>Wb.menu(x,y,[{label:'Open PPCL programs',run:()=>{openDevice(dev);go('ppcl');}},{label:'Point Editor',run:()=>{S.opt.pdev=dev.id;S.point='';go('points');}}],b)});
  if(folder(0,pan.id,pan.id+' ['+pan.inst+']','panel',true,fresh(pan))){if(folder(1,'local','Local','local',true))list(2,pan);if(folder(1,'fln1','FLN 1','fln',true))for(const d of PpclState.project().devices.slice(1))if(folder(2,d.id,d.id+' ['+d.inst+']','ptec',false,fresh(d)))list(3,d);}
  Wb.fillTree($('nav'),out);
 }
 const pointMenu=(dev,p)=>[{label:'Command\u2026',run:()=>Q.commander(dev,p)},{label:'Point Editor',run:()=>editPoint(p,dev)},'-',{label:'Put the name in the program',off:!program(),run:()=>{go('ppcl');Ed.type(L.quote((dev===device()?'':dev.id+':')+p.name,ptec()));}}];
 const editPoint=(p,dev=PpclState.project().devices.find(d=>d.points.includes(p)))=>{S.opt.pdev=dev.id;S.point=p.name;go('points');};
 function accordion(){for(const b of document.querySelectorAll('#side .bar'))if(b.dataset.nav){const o=S.opt.nav===b.dataset.nav;b.setAttribute('aria-expanded',String(o));b.classList.toggle('dark',o);$('sec-'+b.dataset.nav).hidden=!o;}}

 // ---- Center tabs ----
 const VIEWS={ppcl:['PPCL Editor','program'],points:['Point Editor','ana'],term:['HMI Terminal','terminal']};
 function tabs(){
  $('views').replaceChildren(...S.opt.views.map(v=>h('div',{class:'vt'+(v===S.opt.view?' on':'')},h('button',{type:'button',id:'vt-'+v,'aria-current':v===S.opt.view?'true':null,onclick:()=>go(v)},pic(VIEWS[v][1]),VIEWS[v][0]),h('button',{type:'button',class:'x','aria-label':'Close '+VIEWS[v][0],onclick:()=>{const k=S.opt.views.indexOf(v);S.opt.views.splice(k,1);if(S.opt.view===v)S.opt.view=S.opt.views[Math.max(0,k-1)]||'';refresh();PpclState.store();}},'\u00d7'))));
  for(const v of Object.keys(VIEWS))$('view-'+v).hidden=v!==S.opt.view;$('no-view').hidden=!!S.opt.view;
 }

 // ---- Programs ----
 // Asks about unsaved changes. Gives false when the visitor wants to stay.
 async function settle(){
  if(!Ed.dirty()){S.draft=null;return true;}const a=await A.slate('Confirm changes',['Apply current changes?'],[['Yes','yes'],['No','no']]);if(!a)return false;if(a==='yes')return save();S.draft=null;return true;
 }
 async function openDevice(d){if(d===device()&&S.opt.tree===false)return;if(!await settle())return;S.dev=d.id;S.prog=d.programs[0]?.name||'';S.draft=null;S.picked.clear();S.watch.clear();Ed.load();refresh();PpclState.store();arm();}
 async function openProgram(name,dev){if(name===S.prog&&(!dev||dev===device()))return true;if(!await settle())return false;if(dev)S.dev=dev.id;S.prog=name;S.draft=null;S.watch.clear();Ed.load();$('code-box').scrollTo(0,0);refresh();PpclState.store();arm();return true;}
 function deviceTree(){
  const sel=$('dev-head');sel.querySelector('span').textContent=S.dev||'Select a device.';sel.setAttribute('aria-expanded',String(S.opt.tree));$('dev-tree').hidden=!S.opt.tree;const shut=!!S.opt.shut['e fln'],row=(d,level)=>{const r=Wb.treeRow({level,label:d.id,art:pic(d.kind==='ptec'?'ptec':'panel'),selected:d.id===S.dev,run:()=>openDevice(d),data:{'data-key':d.id}});r.append(h('span',{class:'fr-i',title:'Refresh'},pic('fresh')));return r;};
  const flip=()=>{S.opt.shut['e fln']=!shut;deviceTree();PpclState.store();},ds=PpclState.project().devices;Wb.fillTree($('dev-tree'),[row(ds[0],0),Wb.treeRow({level:0,label:'MSTP FLN 1',art:pic('fln'),open:!shut,twist:flip,run:flip,data:{'data-key':'fln'}}),...(shut?[]:ds.slice(1).map(d=>row(d,1)))]);
  const d=device();$('progs').replaceChildren(...(d?.programs||[]).map(g=>{const c=h('input',{type:'checkbox','aria-label':'Mark '+g.name});c.checked=S.picked.has(g.name);on(c,'change',()=>{if(c.checked)S.picked.add(g.name);else S.picked.delete(g.name);$('prog-del').disabled=!S.picked.size;});return h('div',{class:'pl'+(g.name===S.prog?' on':'')},c,h('button',{type:'button','aria-current':g.name===S.prog?'true':null,'data-prog':g.name,onclick:async()=>{await openProgram(g.name);if(small())side(false);}},pic('program'),h('span',{},g.name)));}));
  $('prog-add').disabled=!d||(d.kind==='ptec'&&d.programs.length>0);$('prog-del').disabled=!S.picked.size;
 }
 async function addProgram(name,priority){const d=device();let g=d.programs.find(x=>x.name===name);if(g){g.priority=priority;S.sim.refresh();}else{g={name,priority,lines:[]};}if(!await openProgram(S.prog===name?name:S.prog))return;if(!d.programs.includes(g)){if(!await settle())return;d.programs.push(g);S.sim.refresh();S.prog='';S.draft=null;}await openProgram(name);refresh();PpclState.store();if(!small())Ed.area.focus();}
 async function removePrograms(){const d=device(),names=[...S.picked];if(!names.length||!await A.slate('Delete Programs',['Delete '+names.join(', ')+'?']))return;d.programs=d.programs.filter(g=>!S.picked.has(g.name));S.picked.clear();if(!program()){S.draft=null;S.prog=d.programs[0]?.name||'';}Ed.load();refresh();PpclState.store();}
 // Saves the text into the device. Lines with errors get lost, so it asks first.
 async function save(){
  const d=device(),g=program();if(!g)return false;if(Ed.V.read.errors.length&&!await A.slate('Save Program',['This program has '+Wb.plural(Ed.V.read.errors.length,'error')+'.','Lines with errors are not saved.','No keeps the text here, so you can correct it.','Save anyway?']))return false;
  const r=S.sim.save(d,g,Ed.text);S.draft=null;Ed.load();refresh();PpclState.store();Wb.toast(r.lost.length?Wb.plural(r.lost.length,'line')+' with errors '+(r.lost.length===1?'was':'were')+' not saved.':r.off&&!ptec()?'Saved. '+Wb.plural(r.off,'line')+' '+(r.off===1?'is':'are')+' disabled. Press Enable to run '+(r.off===1?'it.':'them.'):'Saved.');return true;
 }
 function lines(what,a,b){
  const g=program();if(!g)return;if(what==='Delete'){if(Ed.dirty())return Wb.toast('Save your changes first.',true);const n=g.lines.length;g.lines=g.lines.filter(l=>l.n<a||l.n>b);S.sim.refresh();S.draft=null;Ed.load();Wb.toast(Wb.plural(n-g.lines.length,'line')+' deleted.');}
  else{const n=S.sim.enable(g,what==='Enable',a,b);Ed.paint();Wb.toast(Wb.plural(n,'line')+' '+(what==='Enable'?'enabled.':'disabled.'));if(what==='Enable'&&!S.on){S.on=true;}}refresh();PpclState.store();
 }
 async function reload(){if(Ed.dirty()&&!await A.slate('Refresh',['Your changes since the last save are lost.','Go on?']))return;S.draft=null;Ed.load();refresh();PpclState.store();}
 function exportFile(){const g=program(),a=h('a',{href:URL.createObjectURL(new Blob([Ed.text.replace(/\n/g,'\r\n')+'\r\n'],{type:'text/plain'})),download:g.name.replace(/[^\w.-]+/g,'_').replace(/\.(PGM|PCL)$/i,'')+'.pcl'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
 async function importFile(e){const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>2e6)return Wb.toast('This file is too large.',true);const t=L.clean(await f.text());if(Ed.text.trim()&&!await A.slate('Import',['The text of this program is replaced by '+f.name+'.','Go on?']))return;Ed.put(t.split('\n').map(l=>l.replace(/^(\d+) /,'$1\t')).join('\n'));Wb.toast('Read '+f.name+'. Press Save to put it in the device.');}
 function print(){const g=program();$('print').replaceChildren(h('h1',{},g.name),h('p',{},S.dev+', '+clockText()),h('pre',{},Ed.text));window.print();}

 // ---- Referenced Points and Commands ----
 let refs=[],refAt=0;
 function left(){
  for(const k of ['refs','cmds']){const o=S.opt.left===k;$('bar-'+k).setAttribute('aria-expanded',String(o));$('bar-'+k).classList.toggle('dark',o);$('box-'+k).hidden=!o;}
  if(S.opt.left==='refs')references();else commands();
 }
 function references(){
  const d=device(),g=program(),seen=new Map();if(g)for(const l of Ed.V.read.lines)for(const r of l.refs||[]){const k=r.k+r.v;if(!seen.has(k))seen.set(k,r);}
  const key=[...seen.keys()].join('|')+S.dev+S.prog;if($('box-refs').dataset.key===key){values(true);return;}$('box-refs').dataset.key=key;
  refs=[...seen.values()].map(r=>{const v=S.sim.peek(d,g,r),val=h('output'),c=h('input',{type:'checkbox'}),id=r.v;c.checked=S.watch.has(id);on(c,'change',()=>{if(c.checked)S.watch.add(id);else S.watch.delete(id);values(true);});const row=h('div',{class:'ref'},h('label',{},c,pic({ana:'ana',dig:'dig',multi:'multi',time:'time',tec:'tec'}[v.kind]||'ana'),h('span',{},r.v)),val);if(v.p){on(row,'dblclick',()=>Q.commander(v.dev,v.p));on(row,'contextmenu',e=>{e.preventDefault();Wb.menu(e.clientX,e.clientY,pointMenu(v.dev,v.p),c);});}return {r,val,id,row};});
  $('box-refs').replaceChildren(...refs.map(x=>x.row));values(true);
 }
 function values(now){const t=performance.now();if(!now&&t-refAt<S.opt.rate*1000)return;refAt=t;const d=device(),g=program();if(!g)return;for(const x of refs){const v=S.watch.has(x.id)?S.sim.peek(d,g,x.r).text:'';if(x.val.textContent!==v)x.val.textContent=v;}}
 function commands(){
  const out=[];for(const [n,ks]of A.statements()){const key='c '+n,o=S.opt.shut[key]===false,flip=()=>{S.opt.shut[key]=o;commands();PpclState.store();};out.push(Wb.treeRow({level:0,label:n,art:null,open:o,run:flip,twist:flip,data:{'data-key':key}}));
   if(o)for(const k of ks){const r=Wb.treeRow({level:1,label:k==='IF'?'IF/THEN/ELSE':k,art:null,run:()=>{},title:PpclHelp.PAGE[k]?.say,data:{'data-key':'k '+k},menuFor:(x,y,b)=>Wb.menu(x,y,[{label:'Put it in the program',off:!program(),run:()=>insert(k)},{label:'Fill in a form\u2026',off:!program(),run:()=>{go('ppcl');A.form($('bubble'),n,k,true);}},{label:'Help',run:()=>R.help(k)}],b)});on(r,'dblclick',()=>insert(k));on(r,'keydown',e=>{if(e.key==='Enter')insert(k);});r.draggable=true;on(r,'dragstart',e=>{e.dataTransfer.setData('text/ppcl',k);e.dataTransfer.setData('text/plain',k);});out.push(r);}}
  Wb.fillTree($('box-cmds'),out);
 }
 // Puts the bare statement into the current line, with the cursor between the parentheses.
 function insert(k){
  if(!program())return Wb.toast('Open a program first.',true);const l=Ed.current(),empty=!l||l.kind==='empty'||(l.n!==null&&!l.body);const t=k==='IF'?'IF() THEN ':/^(GOTO|GOSUB)$/.test(k)?k+' ':k==='RETURN'||k==='.ROOT.'?k:k+'()',ta=Ed.area;
  if(empty)Ed.statement(t);else{const inline=/^(IF|C)\b/.test(l.body)||L.ARITH.includes(k)||/THEN\s*$|ELSE\s*$/.test(l.text);if(inline)Ed.type(t);else{const row=Ed.V.row;Ed.go(row+1,l.text.length+1);const n=Ed.number(row);Ed.type('\n'+(n||'')+'\t'+t);Ed.reveal();}}
  const p=t.indexOf('()');if(p>=0){const at=ta.selectionStart-(t.length-p-1);ta.setSelectionRange(at,at);Ed.cursor();}ta.focus();
 }

 // ---- Buttons and tables of the editor ----
 function buttons(){
  const g=program(),has=!!g?.lines.length,d=Ed.dirty();$('now').textContent=g?'Now editing '+g.name+' on '+S.dev:S.dev?'No program is open.':'Select a device and a program.';$('prio').value=g?.priority??'';
  for(const [id,off]of [['refresh',!g],['enable',!has],['disable',!has],['delete',!has],['trace',!has],['import',!g],['export',!Ed.text.trim()],['print',!Ed.text.trim()],['find',!Ed.text.trim()]])$('btn-'+id).disabled=off;$('btn-save').disabled=!d;
  const errs=Ed.V.read.errors,rows=errs.map(e=>h('tr',{tabindex:0,onclick:()=>Ed.go(e.row,e.col),onkeydown:k=>{if(k.key==='Enter')Ed.go(e.row,e.col);}},h('td',{},e.n??''),h('td',{},e.text),h('td',{},'['+e.row+':'+e.col+']')));while(rows.length<4)rows.push(h('tr',{class:'blank'},h('td',{}),h('td',{}),h('td',{})));$('errors').replaceChildren(...rows);
  document.title=(g?g.name+(d?' *':'')+' | ':'')+'PPCL Simulator | The Controls Exchange';
 }
 // The command list opens by itself on the first line of a new program.
 let armed=0;function arm(){clearTimeout(armed);if(!S.opt.assist||small()||S.opt.view!=='ppcl')return;armed=setTimeout(()=>{if(program()&&!Ed.text&&!A.isOpen()&&!Wb.busy()&&document.activeElement===Ed.area)A.assist();},S.opt.wait*1000);}
 function edited(){clearTimeout(armed);buttons();left();if(S.opt.right==='io')R.show();PpclState.store();}
 function codeMenu(x,y,w){
  const ta=Ed.area,d=device(),g=program(),f=w?.k==='pt'&&!w.far?S.sim.find(d,w.v):null,sel=ta.selectionStart!==ta.selectionEnd,line=Ed.current();
  Wb.menu(x,y,[...(f?.p?[{label:'Command '+w.v+'\u2026',run:()=>Q.commander(f.dev,f.p)},{label:'Point Editor',run:()=>editPoint(f.p,f.dev)},'-']:w?.k==='pt'&&!w.far&&!f?[{label:'Make the point '+w.v,off:ptec(),run:()=>makePoint(w.v)},'-']:[]),
   {label:'Cut',key:'Ctrl+X',off:!sel,run:()=>{ta.focus();document.execCommand('cut');}},{label:'Copy',key:'Ctrl+C',off:!sel,run:()=>{ta.focus();document.execCommand('copy');}},{label:'Paste',key:'Ctrl+V',off:!navigator.clipboard?.readText,run:async()=>{try{Ed.type(await navigator.clipboard.readText());}catch{Wb.toast('Press Ctrl+V to paste.');}}},{label:'Select All',key:'Ctrl+A',run:()=>{ta.focus();ta.select();}},'-',
   {label:'Make it a comment',off:!g||!line||line.kind==='comment',run:()=>Ed.comment(true)},{label:'Remove the comment mark',off:line?.kind!=='comment',run:()=>Ed.comment(false)},'-',{label:'PPCL Assist',off:!g,run:()=>A.assist()},{label:'Help',run:()=>{const m=/^\s*\d+\s+([A-Z]+)/i.exec(line?.text||''),k=m?.[1].toUpperCase();R.help(PpclHelp.PAGE[k]?k:'');}}],ta);
 }
 function makePoint(name){const d=device();if(L.badName(name)){Wb.toast(L.badName(name),true);return;}const p=E.newPoint(d,{name,type:'LAO',virt:true});d.points.push(p);S.sim.refresh();editPoint(p,d);}

 // ---- Examples ----
 async function example(id){if(!await settle())return;const {dev,g}=PpclPrograms.load(S.sim,id);S.dev=dev.id;S.prog=g.name;S.draft=null;S.watch.clear();S.picked.clear();S.opt.right='examples';if(!S.opt.views.includes('ppcl'))S.opt.views.push('ppcl');S.opt.view='ppcl';S.on=true;Ed.load();$('code-box').scrollTo(0,0);refresh();R.show(true);$('panel').scrollTop=0;PpclState.store();if(small())pane('code');Wb.toast(g.name+' is loaded and running.');}
 // Opens a Help example as a program of its own.
 async function tryOut(k,x){
  if(!await settle())return;const dev=S.sim.device(x.dev||S.sim.panel().id);for(const t of [x.pts,x.pts2])if(t)for(const p of PpclPrograms.list(t)){const was=dev.points.find(q=>q.name===p.name);if(!was)dev.points.push(E.newPoint(dev,p));else if(E.isInput(was)&&E.isInput(p))was.in=p.in??was.in;}
  const name=dev.kind==='ptec'?'PPCL.PGM':k.replace(/[^A-Z]/g,'')||'EQUAL',full=dev.kind==='ptec'?name:name+'.PGM';let g=dev.programs.find(q=>q.name===full);if(g&&!g.sample){Wb.toast(full+' is there already. Rename or delete it first.',true);return;}if(!g){g={name:full,priority:dev.kind==='ptec'?15:16,lines:[]};dev.programs.push(g);}
  S.sim.refresh();S.sim.save(dev,g,x.code);S.sim.enable(g,true);S.sim.clearTrace(g);g.sample=S.sim.source(g);if(x.clock)PpclState.project().clock=Date.UTC(2026,5,14+x.clock[0],x.clock[1],x.clock[2]);S.dev=dev.id;S.prog=g.name;S.draft=null;S.watch.clear();S.on=true;if(!S.opt.views.includes('ppcl'))S.opt.views.push('ppcl');S.opt.view='ppcl';Ed.load();refresh();PpclState.store();if(small())pane('code');Wb.toast(g.name+' is loaded and running.');
 }

 // ---- Setup ----
 async function setup(){
  const rate=Wb.numberBox(S.opt.rate,{lo:1,hi:120,whole:true});
  const ok=await Wb.dialog({title:'Setup',wide:'gray',body:[Wb.lines(Wb.line('Data Refresh Rate (seconds)',rate)),h('p',{class:'dim'},'How often the checked Referenced Points show a new value.')],left:[['Start over\u2026',async()=>{if(await A.slate('Start over',['All programs, points and settings of this simulator are deleted.','Go on?'])){document.querySelector('dialog[open]')?.close();PpclState.erase();wire();Ed.load();refresh();pane('code');}return undefined;}]],buttons:[['OK',()=>{const v=rate.read();if(v===undefined)return undefined;S.opt.rate=v;return true;}],['Cancel',false]]});if(ok)PpclState.store();
 }

 // ---- Everything together ----
 function live(now){if(now){Ed.letters();values(true);lampsNow();R.tick();Q.tick();}else{Ed.letters();values();lampsNow();R.tick();Q.tick();}const t=clockText();if($('date').textContent!==t)$('date').textContent=t;}
 function refresh(){accordion();nav();tabs();deviceTree();if(S.opt.view==='ppcl'){Ed.paint();buttons();left();Ed.cursor();}else if(S.opt.view==='points')Q.editor();else if(S.opt.view==='term')Q.terminal();R.show();live(true);}
 function side(o){$('view-ppcl').classList.toggle('side',o);$('btn-side').setAttribute('aria-expanded',String(o));}
 const wire=()=>{S.sim.onOip=(d,g,keys)=>Q.oip(d,g,keys);};
 let was=0;function tick(t){const dt=was?Math.min(1,(t-was)/1000):0;was=t;if(S.on&&dt>0){S.sim.advance(dt*S.opt.speed);PpclState.store(1500);}live();}

 PpclState.load();wire();
 const link={edited,assist:()=>A.assist(),insert,codeMenu,moved:()=>{},live,lines,addProgram,help:R.help,artOf,refresh,commander:(p,d=PpclState.project().devices.find(x=>x.points.includes(p)))=>Q.commander(d,p),editPoint:p=>editPoint(p),clockText,example,tryOut,pane};
 Ed.start(link);A.start(link);Q.start(link);R.start(link);Wb.menuKeys();Wb.longPress('.row,.ref');
 $('lamps').replaceChildren(...STATUS.map(([k,l])=>{const n=h('span',{class:'n',hidden:true}),el=h('button',{type:'button','data-status':k,onclick:()=>Q.list(k)},h('i',{'aria-hidden':'true'}),l,n);lamps[k]={el,n};return el;}));
 for(const b of document.querySelectorAll('#side .bar[data-nav]'))on(b,'click',()=>{S.opt.nav=S.opt.nav===b.dataset.nav?'':b.dataset.nav;accordion();PpclState.store();});
 for(const b of document.querySelectorAll('[data-open]'))on(b,'click',()=>go(b.dataset.open));for(const k of ['refs','cmds'])on($('bar-'+k),'click',()=>{S.opt.left=S.opt.left===k?(k==='refs'?'cmds':'refs'):k;left();PpclState.store();});
 on($('nav-find'),'input',e=>{filter=e.target.value.trim();nav();});on($('dev-head'),'click',()=>{S.opt.tree=!S.opt.tree;deviceTree();PpclState.store();});on($('prog-add'),'click',e=>A.newProgram(e.currentTarget));on($('prog-del'),'click',removePrograms);
 for(const [id,f]of [['refresh',reload],['trace',()=>{S.sim.clearTrace(program());live(true);}],['import',()=>$('file').click()],['export',exportFile],['print',print],['find',()=>A.find()],['settings',()=>A.settings()],['save',save],['side',()=>side(!$('view-ppcl').classList.contains('side'))]])on($('btn-'+id),'click',f);
 // PTEC: the whole program at once. Panel: a window asks for the lines.
 for(const w of ['Enable','Disable','Delete'])on($('btn-'+w.toLowerCase()),'click',e=>{if(ptec()&&w!=='Delete')lines(w,1,32767);else A.linesBox(e.currentTarget,w);});
 on($('prog-find'),'input',e=>{Ed.V.query=e.target.value.trim();Ed.paint();});on($('prog-find'),'keydown',e=>{if(e.key!=='Enter'||!Ed.V.query)return;const t=Ed.text.toLowerCase(),q=Ed.V.query.toLowerCase();let k=t.indexOf(q,Ed.area.selectionEnd);if(k<0)k=t.indexOf(q);if(k<0)return Wb.toast('Nothing found.');const row=t.slice(0,k).split('\n').length,col=k-t.lastIndexOf('\n',k-1);Ed.go(row,col,col+q.length);e.target.focus({preventScroll:true});});
 on($('setup'),'click',setup);on($('file'),'change',importFile);on(Ed.area,'focus',arm);on(Ed.area,'keydown',()=>clearTimeout(armed));Wb.treeKeys($('nav'),(e,row)=>{if(e.key==='Enter'&&row.dataset.point){row.dispatchEvent(new MouseEvent('dblclick'));return true;}return false;});Wb.treeKeys($('dev-tree'));Wb.treeKeys($('box-cmds'));
 for(const [v,k,box,el,o]of [['--w1','w1','side','split-1',{sign:1,min:150,max:()=>420}],['--w2','w2','ed-left','split-2',{sign:1,min:130,max:()=>360}],['--w3','w3','ed-refs','split-3',{sign:1,min:110,max:()=>360}],['--w4','w4','right','split-4',{sign:-1,min:250,max:()=>Math.max(260,Math.min(700,innerWidth-700))}],['--low','low','err-box','split-5',{sign:-1,min:50,vertical:true,max:()=>Math.max(80,innerHeight-420)}]]){app.style.setProperty(v,S.opt[k]+'px');Wb.splitter($(el),v,{...o,size:()=>$(box),done:()=>{S.opt[k]=o.vertical?$(box).offsetHeight:$(box).offsetWidth;Ed.size();PpclState.store();}});}
 on(document,'keydown',e=>{if(Wb.busy()||!$('menu').hidden)return;const c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase(),go2=f=>{e.preventDefault();f();};if(c&&k==='s')return go2(()=>{if(S.opt.view==='ppcl'&&Ed.dirty())save();});if(S.opt.view!=='ppcl')return;if(c&&k==='f'&&Ed.text.trim())return go2(()=>A.find());if(e.key==='F1')return go2(()=>{const m=/^\s*\d+\s+([A-Z]+)/i.exec(Ed.current()?.text||''),x=m?.[1].toUpperCase();R.help(PpclHelp.PAGE[x]?x:'');});});
 for(const b of $('phone').children)on(b,'click',()=>pane(b.dataset.paneGo));
 on($('theme'),'click',()=>{const r=document.documentElement,dark=r.dataset.theme!=='dark',k='controls-exchange-theme-v1';if(dark)r.dataset.theme='dark';else delete r.dataset.theme;try{if(dark)localStorage.setItem(k,'dark');else localStorage.removeItem(k);}catch{}});
 on(window,'pagehide',PpclState.now);on(window,'resize',()=>{A.close();Ed.size();Ed.cursor();});on(document,'visibilitychange',()=>{was=0;});
 pane('code');Ed.load();refresh();setInterval(()=>{if(!document.hidden)tick(performance.now());},200);
}

// Callouts, the command list, the PPCL Assist form and the windows of the PPCL Editor.
const PpclAssist=(()=>{
 const {$,on,h,dialog}=Wb,{pic}=PpclIcons,L=PpclLang,{S}=PpclState,Ed=PpclEdit;let ui=null,open=null;
 // ---- Callouts: white boxes with a pointer ----
 function close(){if(!open)return;const {el,back}=open;open=null;el.remove();if(back?.isConnected&&!$('app').contains(document.activeElement))back.focus({preventScroll:true});}
 function callout(anchor,body,{cls='',label='',focus,side='below'}={}){
  close();const el=h('div',{class:'callout '+cls,role:'dialog','aria-label':label},body),tail=h('i',{class:'tail'});el.append(tail);document.body.append(el);open={el,back:document.activeElement};place(anchor,side);
  on(el,'keydown',e=>{if(e.key==='Escape'){e.stopPropagation();const b=open?.back;close();b?.focus({preventScroll:true});}});(focus?el.querySelector(focus):el.querySelector('input,select,button'))?.focus({preventScroll:true});return el;
 }
 function place(anchor,side){
  const {el}=open,tail=el.querySelector('.tail'),r=anchor.getBoundingClientRect(),b=el.getBoundingClientRect();let x,y;
  if(side==='right'&&r.right+14+b.width<innerWidth-6){x=r.right+13;y=Math.max(6,Math.min(r.top-26,innerHeight-b.height-8));tail.className='tail left';tail.style.top=Math.max(10,Math.min(b.height-24,r.top+r.height/2-y-7))+'px';}
  else{x=Math.max(6,Math.min(r.left+r.width/2-60,innerWidth-b.width-6));const up=r.bottom+13+b.height>innerHeight-6&&r.top-13-b.height>6;y=up?r.top-13-b.height:Math.max(6,Math.min(r.bottom+13,innerHeight-b.height-6));tail.className='tail '+(up?'down':'up');tail.style.left=Math.max(12,Math.min(b.width-28,r.left+r.width/2-x-7))+'px';}
  el.style.left=x+'px';el.style.top=y+'px';
 }
 const btn=(label,run,attrs={})=>h('button',{type:'button',class:'b',onclick:run,...attrs},label);
 const field=(label,input,star)=>h('label',{class:'cf'},h('span',{},label,star?h('em',{'aria-hidden':'true'},'*'):null),input);
 // ---- Black message boxes ----
 const slate=(title,lines,buttons=[['Yes',true],['No',false]])=>dialog({title,wide:'slate',body:h('div',{class:'slate-in'},pic('warn'),h('div',{},lines.map(t=>h('p',{},t)))),buttons});
 // ---- Lines: Enable, Disable and Delete ----
 function linesBox(anchor,what){
  const g=PpclState.program(),a=h('input',{type:'text',value:'*',inputmode:'numeric',autocomplete:'off'}),b=h('input',{type:'text',value:'*',inputmode:'numeric',autocomplete:'off'}),num=(e,d)=>{const t=e.value.trim();if(t===''||t==='*')return d;const n=Number(t);if(!Number.isInteger(n)||n<1||n>32767){e.setAttribute('aria-invalid','true');e.focus();Wb.toast('Type a line number or *.',true);return null;}return n;};
  const go=()=>{for(const e of [a,b])e.removeAttribute('aria-invalid');const x=num(a,1),y=x===null?null:num(b,32767);if(x===null||y===null)return;close();ui.lines(what,Math.min(x,y),Math.max(x,y));};
  const el=callout(anchor,[h('b',{class:'ct'},what+' Lines'),field('First Line:',a),field('Last Line:',b),h('div',{class:'cb'},btn(what,go))],{label:what+' Lines'});for(const e of [a,b])on(e,'keydown',k=>{if(k.key==='Enter')go();});a.select();return g&&el;
 }
 // ---- Command list ----
 const statements=()=>Object.entries(L.menuOf(PpclState.device()?.kind==='ptec'));
 function categories(anchor){
  const list=statements();callout(anchor,[h('b',{class:'ct'},'Command Selection'),h('div',{class:'cats'},list.map(([name,ks])=>h('button',{type:'button',onclick:()=>form(anchor,name,ks[0],true)},h('span',{},name),h('i',{'aria-hidden':'true'},'\u25b6'))))],{cls:'cat-box',label:'Command Selection',side:'right'});
 }
 // The fields of a statement, taken from its syntax: [{name, label, tip, code, need}].
 const NAMES={pt:'Point',line:'Line',name:'Name',x:'X',y:'Y',month:'Month',day:'Day',sp:'Setpoint',time:'Time',kw:'kW',tgt:'Target',meter:'Meter',def:'Default',s:'First line',e:'Last line',t:'Turns',prior:'Priority',pv:'Process variable',cv:'Controlled variable',pg:'Proportional gain',ig:'Integral gain',dg:'Derivative gain',st:'Sample time',lo:'Low limit',hi:'High limit',recmd:'Command again',minon:'Minimum on',minoff:'Minimum off',maxoff:'Maximum off',exceed:'Exceeded point',totkw:'Total kW',hist:'History',calc:'Calculation time',abbrev:'Abbreviation',value:'Value','"text"':'Text','"keys"':'Keys',mo:'Monday',tu:'Tuesday',we:'Wednesday',th:'Thursday',fr:'Friday',sa:'Saturday',su:'Sunday'};
 const nice=n=>{const m=/^([a-z]+)(\d+)$/i.exec(n);return m&&NAMES[m[1]]?NAMES[m[1]]+' '+m[2]:NAMES[n]||n[0].toUpperCase()+n.slice(1);};
 function fields(k){
  const s=L.STATEMENTS[k],help=PpclHelp.PAGE[k],codes=(s?.args||'num').split(' ').filter(c=>c&&c!=='@');
  if(k==='IF')return [{name:'condition',code:'test',need:true},{name:'then',label:'THEN',code:'cmd',need:true},{name:'else',label:'ELSE',code:'cmd'}].map(f=>({label:nice(f.name),tip:{condition:'Something that is true or false, such as OAT .GT. 60',then:'The statement to run when it is true',else:'The statement to run when it is false'}[f.name],...f}));
  if(k==='GOTO')return [{name:'line',label:'Line',tip:'The line number to go to',code:'line',need:true}];if(k==='RETURN'||s?.args==='any')return s?.args==='any'?[{name:'arguments',label:'Arguments',tip:'The simulator doesn\u2019t run this statement',code:'free',need:true}]:[];
  if(k==='SAMPLE')return [{name:'seconds',label:'Seconds',tip:'The time between two runs',code:'num',need:true},{name:'statement',label:'Statement',tip:'The statement to run',code:'cmd',need:true}];
  if(k==='.ROOT.')return [{name:'value',label:'Value',tip:'A number, a point or a calculation',code:'num',need:true},{name:'root',label:'Root',tip:'2 for the square root, 3 for the third root',code:'num',need:true}];if(!s)return [{name:'value',label:'Value',tip:'A number, a point or a calculation',code:'num',need:true}];
  const f=help.form.find(x=>!x.includes('@prior'))||help.form[0],list=k==='GOSUB'?['line','pt1','\u2026','pt15']:f.slice(f.indexOf('(')+1,-1).split(','),dot=list.indexOf('\u2026');let names=list;
  if(dot>=0){const pre=x=>x.replace(/\d+$/,''),after=list.slice(dot+1),head=list.slice(0,dot);let group=[...new Set(after.map(pre))],count=+(/\d+$/.exec(after.at(-1)||'')||[8])[0];if(!after.length){group=[];for(let i=head.length-1;i>=0&&/\d$/.test(head[i]);i--)if(!group.includes(pre(head[i])))group.unshift(pre(head[i]));if(k==='PDLMTR')count=5;}const fixed=head.filter(x=>!(group.includes(pre(x))&&/\d$/.test(x)));names=[...fixed];for(let n=1;n<=count;n++)names.push(...group.map(g=>g+n));}
  const tipOf=n=>{const p=n.replace(/\d+$/,'');for(const [a,t]of help.args){const parts=a.split(/ \u2026 |, /);if(parts.includes(n)||parts.some(x=>x.replace(/\d+$/,'')===p&&/\d$/.test(x)&&/\d$/.test(n)))return t;}return k==='TODMOD'?help.args[0][1]:k==='HOLIDA'?help.args[0][1]:'';};
  const spread=[];for(const c of codes){const m=/^(\w+)\*/.exec(c);spread.push(m?m[1]:c);}
  return names.map((n,i)=>{let code=spread[Math.min(i,spread.length-1)];if(code==='pairs')code=k==='HOLIDA'?'int':'num';if(code==='meter')code='num';if(code==='setp')code=/^time/.test(n)?'time':'num';if(k==='DEFINE')code=i?'text':'name';if(n==='0')code='zero';const first=dot<0||i<=names.findIndex(x=>/\d$/.test(x))+(/^(TABLE|HOLIDA|PDLMTR|PDLSET|PDLDPG)$/.test(k)?(k==='TABLE'?3:1):0);return {name:n,label:n==='0'?'Always 0':nice(n),tip:tipOf(n),code,need:k==='GOSUB'?i===0:/^INT/.test(k)?i<2:s.args.includes('*')&&/\d$/.test(n)?/[^\d]1$/.test(n)||(k==='TODSET'&&!/^pt/.test(n)):first};});
 }
 const POINTY=new Set(['dig','off','ana','fss','ooa','pt','eq','num','out']);
 const fits=(code,p)=>!L.FITS[code]||L.FITS[code].test(p.type);
 // The statement of the current line as [name, values], when the form can show it.
 function parse(text){const m=/^([A-Z=]+)\s*\((.*)\)$/i.exec(text.trim());if(!m||!L.STATEMENTS[m[1].toUpperCase()])return null;const out=[];let deep=0,q=false,w='';for(const c of m[2]){if(c==='"')q=!q;if(!q&&c==='(')deep++;if(!q&&c===')')deep--;if(deep<0)return null;if(c===','&&!deep&&!q){out.push(w.trim());w='';}else w+=c;}out.push(w.trim());const k=m[1].toUpperCase();return /^(IF|SAMPLE|GOTO|GOSUB)$/.test(k)?null:[k,out];}
 function form(anchor,cat,key,fresh){
  const ptec=PpclState.device()?.kind==='ptec',list=statements().find(([n])=>n===cat)?.[1]||[key],line=Ed.current(),was=!fresh&&line?.kind==='code'?parse(line.body):null;let k=was?was[0]:key,vals={},prior='',inputs=[];if(was&&was[1][0]?.startsWith('@'))prior=was[1].shift().toUpperCase();
  const out=h('output',{class:'made'}),apply=btn('Apply',()=>{const t=text();close();if(L.STATEMENTS[k])Ed.statement(t);else Ed.type(t);}),note=h('p',{class:'about'}),tip=h('p',{class:'tipline'}),args=h('div',{class:'args'});
  const pick=h('select',{'aria-label':'Statement'},list.map(x=>h('option',{value:x},x==='IF'?'IF/THEN/ELSE':x)));if(!list.includes(k))pick.prepend(h('option',{value:k},k));pick.value=k;on(pick,'change',()=>{k=pick.value;vals={};prior='';build();});
  const filled=()=>inputs.map(([f,e])=>[f,e.value.trim()]);
  function text(){
   const v=filled();if(k==='IF')return 'IF('+v[0][1]+') THEN '+v[1][1]+(v[2][1]?' ELSE '+v[2][1]:'');if(k==='GOTO')return 'GOTO '+v[0][1];if(k==='RETURN')return k;if(k==='.ROOT.')return v[0][1]+' .ROOT. '+v[1][1];if(k==='SAMPLE')return 'SAMPLE('+v[0][1]+') '+v[1][1];
   let last=-1;v.forEach(([f,x],i)=>{if(x)last=i;});const use=v.slice(0,last+1).map(([f,x])=>f.code==='text'&&x&&!/^".*"$/.test(x)?'"'+x+'"':x);if(k==='GOSUB')return 'GOSUB '+use[0]+(use.length>1?' '+use.slice(1).join(','):'');const a=[...(prior?[prior]:[]),...use];return a.length?k+'('+a.join(',')+')':k;
  }
  function update(){out.textContent=text();apply.disabled=!filled().every(([f,x])=>!f.need||x);}
  function build(){
   inputs=[];const s=L.STATEMENTS[k],fs=fields(k);note.textContent=PpclHelp.PAGE[k]?.say||'';tip.textContent='';const rows=[];
   if(s?.args.startsWith('@')){const p=h('select',{},['-DEFAULT-','@EMER','@NONE','@OPER','@PDL','@SMOKE'].map(x=>h('option',{value:x[0]==='@'?x:''},x)));p.value=prior;on(p,'change',()=>{prior=p.value;update();});rows.push(field('Priority',p));}
   fs.forEach((f,i)=>{
    let e;const start=was&&was[0]===k?was[1][i]||'':k==='PDL'&&i>5?'0':'';const sel=o=>h('select',{},o.map(([v,l])=>h('option',{value:v},l)));
    if(f.code==='mode')e=sel([['11','11  ON after ON'],['10','10  OFF after ON'],['01','01  ON after OFF'],['00','00  OFF after OFF']]);else if(f.code==='ltype')e=sel([['0','0  Direct acting'],['128','128  Reverse acting']]);else if(f.code==='dtype')e=sel([['0','0  Cooling'],['1','1  Heating']]);else e=h('input',{type:'text',autocomplete:'off',spellcheck:'false',value:f.code==='zero'?'0':start,readOnly:f.code==='zero'});if(e.tagName==='SELECT'&&start)e.value=start;
    on(e,'input',update);on(e,'change',update);on(e,'focus',()=>{tip.textContent=f.tip;});
    if(POINTY.has(f.code))on(e,'change',()=>{const t=e.value.trim();if(PpclState.device().points.some(p=>p.name===t))e.value=L.quote(t,ptec);update();});
    const box=POINTY.has(f.code)?h('span',{class:'combo'},e,h('button',{type:'button',class:'drop','aria-label':'Choose a point for '+f.label,onclick:ev=>points(ev.currentTarget,f.code,n=>{e.value=n;update();e.focus();})},'\u25be')):e;inputs.push([f,e]);rows.push(h('div',{class:'cf'},h('label',{for:(e.id='as'+i)},f.label,f.need?h('em',{'aria-hidden':'true'},'*'):null),box));
   });args.replaceChildren(...rows);args.scrollTop=0;update();if(open)place(anchor,'right');
  }
  callout(anchor,[btn('Show categories\u2026',()=>categories(anchor)),pick,note,h('button',{type:'button',class:'more-link',onclick:()=>ui.help(k)},'MORE\u2026'),h('fieldset',{},h('legend',{},'Statement Arguments'),args),tip,h('fieldset',{class:'fs2'},h('legend',{},'Formatted Statement'),out),h('div',{class:'cb'},apply,btn('Cancel',close))],{cls:'assist',label:'PPCL Assist',side:'right',focus:'select'});build();
 }
 // The point tree of a field.
 let treeBox=null;const closeTree=()=>{treeBox?.remove();treeBox=null;};
 function points(anchor,code,done){
  if(treeBox){closeTree();return;}const d=PpclState.device(),openKeys=new Set([d.id,'local']);treeBox=h('div',{class:'pt-tree',role:'tree','aria-label':'Points'});
  const row=(level,label,art,o={})=>Wb.treeRow({level,label,art:pic(art),run:()=>{},...o});
  const draw=()=>{
   const out=[];const folder=(level,key,label,art)=>{const isOpen=openKeys.has(key),flip=()=>{if(isOpen)openKeys.delete(key);else openKeys.add(key);draw();};out.push(row(level,label,art,{open:isOpen,run:flip,twist:flip,data:{'data-key':key}}));return isOpen;},pts=(level,dev,pre)=>{for(const p of [...dev.points].sort(Wb.natural))if(fits(code,p))out.push(row(level,p.name,ui.artOf(p),{title:p.desc,run:()=>{closeTree();done(L.quote(pre+p.name,d.kind==='ptec'));}}));};
   if(code==='eq'){for(const t of PpclState.project().devices)if(t.kind==='ptec')out.push(row(0,t.id,'tec',{run:()=>{closeTree();done(L.quote(t.id));}}));}
   else if(folder(0,d.id,d.id,d.kind==='ptec'?'ptec':'panel')){if(folder(1,'local','Local','local'))pts(2,d,'');if(code==='num'||code==='out')if(folder(1,'res','ResidentPoint','local'))for(const n of d.kind==='ptec'?['$LOC1','$LOC2','$LOC3','$LOC4','SECNDS','SECND1']:['$ARG1','$BATT','$LOC1','$LOC2','$LOC3','$PDL','ALMCNT','ALMCT2','CRTIME','DAY','DAYOFM','LINK','MONTH','SECND1','SECND2','SECND3','SECNDS','TIME'])out.push(row(2,n,/^(CRTIME|DAY|DAYOFM|MONTH|TIME)$/.test(n)?'time':'ana',{run:()=>{closeTree();done(n);}}));if(d.kind==='panel')for(const t of PpclState.project().devices)if(t.kind==='ptec'&&folder(1,t.id,t.id,'ptec'))pts(2,t,t.id+':');}
   Wb.fillTree(treeBox,out);};
  document.body.append(treeBox);draw();const r=anchor.parentNode.getBoundingClientRect(),up=r.bottom+230>innerHeight;treeBox.style.width=Math.max(210,r.width)+'px';treeBox.style.left=Math.min(r.left,innerWidth-Math.max(210,r.width)-6)+'px';if(up)treeBox.style.bottom=(innerHeight-r.top+1)+'px';else treeBox.style.top=(r.bottom+1)+'px';
  Wb.treeKeys(treeBox,e=>{if(e.key==='Escape'){closeTree();anchor.focus();return true;}return false;});on(treeBox,'keydown',e=>{if(e.key==='Escape')e.stopPropagation();});treeBox.querySelector('[tabindex="0"]')?.focus();
 }
 // The speech bubble: categories for an empty line, the filled-in form for a statement.
 function assist(){const line=Ed.current(),was=line?.kind==='code'?parse(line.body):null,a=$('bubble');if(was){const cat=statements().find(([,ks])=>ks.includes(was[0]));if(cat){form(a,cat[0],was[0]);return;}}categories(a);}
 // ---- New program ----
 function newProgram(anchor){
  const d=PpclState.device(),ptec=d.kind==='ptec',name=h('input',{type:'text',maxlength:ptec?12:30,autocomplete:'off',spellcheck:'false',value:ptec?'PPCL.PGM':'',disabled:ptec}),prio=h('input',{type:'number',min:1,max:16,value:ptec?15:16,disabled:ptec});
  const go=()=>{const n=name.value.trim(),no=d.programs.some(g=>g.name===n)?ptec?'':n+' is there already.':L.badName(n),p=+prio.value;if(no||!Number.isInteger(p)||p<1||p>16){(no?name:prio).setAttribute('aria-invalid','true');Wb.toast(no||'The priority goes from 1 to 16.',true);return;}close();ui.addProgram(n,p);};
  callout(anchor,[field('PPCL Name:',name,true),field('Priority:',prio),h('div',{class:'cb'},btn('Create',go))],{label:'New PPCL program',side:'below',focus:ptec?'button':'input'});for(const e of [name,prio])on(e,'keydown',k=>{if(k.key==='Enter')go();});
 }
 // ---- Find/Replace: a small window that stays open ----
 function find(){
  if($('find-box')){$('find-what').select();return;}const a=h('input',{type:'text',id:'find-what',autocomplete:'off',spellcheck:'false'}),b=h('input',{type:'text',id:'find-with',autocomplete:'off',spellcheck:'false'}),sel=Ed.area.value.slice(Ed.area.selectionStart,Ed.area.selectionEnd);if(sel&&!sel.includes('\n'))a.value=sel;
  const next=()=>{const q=a.value.toLowerCase(),t=Ed.text.toLowerCase();if(!q)return false;let k=t.indexOf(q,Ed.area.selectionEnd);if(k<0)k=t.indexOf(q);if(k<0){Wb.toast('\u201c'+a.value+'\u201d isn\u2019t in this program.');return false;}const row=t.slice(0,k).split('\n').length,col=k-t.lastIndexOf('\n',k-1);Ed.go(row,col,col+q.length);return true;};
  const swap=()=>{const ta=Ed.area;if(a.value&&ta.value.slice(ta.selectionStart,ta.selectionEnd).toLowerCase()===a.value.toLowerCase()){const at=ta.selectionStart;Ed.type(b.value);ta.setSelectionRange(at+b.value.length,at+b.value.length);}next();};
  const shut=()=>{box.remove();Ed.area.focus();},box=h('div',{class:'float',id:'find-box',role:'dialog','aria-label':'Find/Replace'},h('div',{class:'fl-head'},h('b',{},'Find/Replace'),h('button',{type:'button',class:'fx','aria-label':'Close',onclick:shut},'\u00d7')),h('div',{class:'fl-in'},field('Find:',a),field('Replace:',b),h('div',{class:'cb'},btn('Find Next',next),btn('Replace',swap),btn('Cancel',shut))));
  document.body.append(box);const r=$('btn-find').getBoundingClientRect(),w=box.offsetWidth;box.style.left=Math.max(6,Math.min(r.right-w,innerWidth-w-6))+'px';box.style.top=Math.min(r.bottom+8,innerHeight-box.offsetHeight-8)+'px';
  on(box,'keydown',e=>{if(e.key==='Escape')shut();else if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();next();(e.target).focus();}});on(box.firstChild,'pointerdown',e=>{if(e.target.closest('button'))return;const q=box.getBoundingClientRect(),dx=e.clientX-q.left,dy=e.clientY-q.top;e.preventDefault();Wb.track(e,m=>{box.style.left=Math.max(0,Math.min(innerWidth-80,m.clientX-dx))+'px';box.style.top=Math.max(0,Math.min(innerHeight-40,m.clientY-dy))+'px';});});a.focus();a.select();
 }
 // ---- Settings ----
 function settings(){
  const o=S.opt,css=getComputedStyle($('code')),made={},hex=v=>{const m=/rgba?\((\d+), (\d+), (\d+)/.exec(v);return m?'#'+m.slice(1,4).map(x=>(+x).toString(16).padStart(2,'0')).join(''):v.trim();};
  const real=k=>{if(o.colors[k])return o.colors[k];const e=h('i',{});e.style.color='var(--c-'+k+')';$('code').append(e);const c=hex(getComputedStyle(e).color);e.remove();return c;};
  const size=Wb.numberBox(o.size,{lo:10,hi:120,whole:true}),step=Wb.numberBox(o.step,{lo:1,hi:1000,whole:true}),wait=Wb.numberBox(o.wait,{lo:3,hi:120,whole:true}),assistOn=h('input',{type:'checkbox'});assistOn.checked=o.assist;
  for(const [k,l]of PpclState.COLORS)made[k]=h('input',{type:'color',value:real(k),'aria-label':l});let touched=new Set();for(const [k]of PpclState.COLORS)on(made[k],'input',()=>touched.add(k));
  const row=(l,e)=>h('div',{class:'set-row'},h('label',{for:(e.el||e).id||((e.el||e).id='set'+l.replace(/\W/g,''))},l+':'),e.el||e),paneA=h('div',{class:'set-pane'},row('Default Text Color',made.text),row('Default Text Size',size),PpclState.COLORS.slice(1).map(([k,l])=>row(l,made[k]))),paneB=h('div',{class:'set-pane',hidden:true},row('Line Increment',step),row('Assist Pop-up Enable',assistOn),row('Assist Pop-up Timeout (secs)',wait));
  const tab=(l,k)=>h('button',{type:'button',role:'tab','aria-selected':String(!k),onclick:e=>{for(const b of e.currentTarget.parentNode.children)b.setAttribute('aria-selected',String(b===e.currentTarget));paneA.hidden=k!==0;paneB.hidden=k!==1;}},l);
  const apply=()=>{const a=size.read(),b=step.read(),c=wait.read();if([a,b,c].includes(undefined))return undefined;Object.assign(o,{size:a,step:b,wait:c,assist:assistOn.checked});for(const k of touched)o.colors[k]=made[k].value;Ed.size();Ed.paint();Ed.cursor();PpclState.store();return true;};
  const reset=()=>{o.colors={};touched=new Set();for(const [k]of PpclState.COLORS){$('code').style.removeProperty('--c-'+k);made[k].value=real(k);}size.el.value=PpclState.OPT.size;step.el.value=PpclState.OPT.step;wait.el.value=PpclState.OPT.wait;assistOn.checked=true;};void css;
  return dialog({title:'Editor Settings',wide:'gray settings',body:h('div',{class:'set'},h('div',{class:'set-tabs',role:'tablist','aria-label':'Settings'},tab('Formatting',0),tab('Editor',1)),paneA,paneB),left:[['Reset to default',()=>{reset();}]],buttons:[['Apply',()=>{apply();}],['OK',apply],['Close',false]]});
 }
 function start(link){ui=link;on(document,'pointerdown',e=>{if(treeBox&&!treeBox.contains(e.target)&&!e.target.closest('.drop'))closeTree();if(open&&!open.el.contains(e.target)&&!treeBox?.contains(e.target)&&!e.target.closest('dialog'))close();},true);}
 return {start,callout,close,slate,linesBox,categories,form,fields,assist,newProgram,find,settings,btn,field,statements,isOpen:()=>!!open};
})();

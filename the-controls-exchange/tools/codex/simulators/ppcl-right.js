// The right side: I/O of the open program, example programs and Help.
const PpclRight=(()=>{
 const {$,on,h,two}=Wb,{pic}=PpclIcons,E=PpclEngine,L=PpclLang,H=PpclHelp,P=PpclPrograms,{S}=PpclState;let ui=null,cards=[],shown='';
 const link=(label,run,art)=>h('button',{type:'button',class:'hl',onclick:run},art?pic(art):null,h('span',{},label));
 // **bold** in the texts
 const rich=t=>t.split('**').map((x,i)=>i%2?h('b',{},x):x);
 // ---- I/O ----
 const RANGE={'DEG F':[0,120],'DEG C':[-20,50],PCT:[0,100],'%':[0,100],'PCT RH':[0,100],'IN WG':[0,5],PSI:[0,60],GPM:[0,500],CFM:[0,3000],KW:[0,1000],PPM:[0,2000]};
 // Points that the lines of a program write to.
 function writes(g){
  const out=new Set(),add=x=>{if(x?.k==='pt')out.add(x.v);},walk=n=>{if(!n||typeof n!=='object')return;const a=n.args||[];if(n.k==='=')add(n.to);else if(['ON','OFF','FAST','SLOW','AUTO','RELEAS'].includes(n.k)||/^EM(ON|OFF|FAST|SLOW|AUTO)$/.test(n.k))a.forEach(add);else if(/^(EM)?SET$/.test(n.k))a.slice(1).forEach(add);else if(['MIN','MAX','TIMAVG'].includes(n.k))add(a[0]);else if(n.k==='TABLE')add(a[1]);else if(n.k==='LOOP'||n.k==='WAIT')add(a[2]);else if(['DBSWIT','TOD'].includes(n.k))a.slice(4).forEach(add);else if(n.k==='TODSET')a.slice(6).forEach(add);else if(n.k==='GOSUB')a.forEach(add);else if(n.k==='PDL'){add(a[1]);}else if(n.k==='PDLSET')add(a[1]);else if(n.k==='PDLDPG')a.slice(1).forEach(add);else if(n.k==='PDLDAT')add(a[0]);for(const k of ['then','other','run'])walk(n[k]);};
  for(const l of g?S.sim.rp(g).lines:[])walk(l.node);return out;
 }
 // The points that the open program uses, in the order of the program.
 function points(){
  const d=PpclState.device(),g=PpclState.program(),out=[],seen=new Set();if(!d)return out;const add=(p,dev)=>{if(p&&!seen.has(p)){seen.add(p);out.push({p,dev});}};
  if(g)for(const l of PpclEdit.V.read.lines)for(const r of l.refs||[])if(r.k==='pt'&&!r.far){const f=S.sim.find(d,r.v);if(f?.p)add(f.p,f.dev);else if(f?.tec)for(const n of ['DAY.NGT'])add(f.tec.points.find(p=>p.name===n),f.tec);}
  if(S.opt.all)for(const p of [...d.points].sort(Wb.natural))add(p,d);return out;
 }
 const segs=(label,list,get,set)=>{const box=h('span',{class:'segs',role:'group','aria-label':label},list.map(([v,l])=>h('button',{type:'button','data-v':v,onclick:()=>{set(v);tick();ui.live(true);PpclState.store();}},l)));box.show=()=>{const v=String(get());for(const b of box.children){const now=String(b.dataset.v===v);if(b.getAttribute('aria-pressed')!==now)b.setAttribute('aria-pressed',now);}};box.show();return box;};
 function extras(p){
  const T=E.TYPES[p.type],st=E.statesOf(p),set=f=>()=>{f();tick();ui.live(true);PpclState.store();},out=[];
  if(!E.isInput(p)&&!p.virt){out.push({head:'Switch on the module'},{label:'Auto',checked:p.hand===null,run:set(()=>{p.hand=null;})});for(const [v,l]of st?st.map((x,i)=>[i,x]):[[0,'0 %'],[50,'50 %'],[100,'100 %']])out.push({label:'Hand, '+l,checked:p.hand===v,run:set(()=>{p.hand=v;})});}
  if(T.proof)out.push({head:'Proof'},...[['auto','Follows the command'],['on','Always made'],['off','Never made']].map(([v,l])=>({label:l,checked:(p.proof||'auto')===v,run:set(()=>{p.proof=v;})})));
  out.push('-',{label:'Point failed',checked:!!p.failed,run:set(()=>{p.failed=!p.failed;})},'-',{label:'Command\u2026',run:()=>ui.commander(p)},{label:'Point Editor',run:()=>ui.editPoint(p)});return out;
 }
 function card({p,dev},w){
  const input=E.isInput(p),st=E.statesOf(p),val=h('output'),note=h('span',{class:'nt'}),away=dev!==PpclState.device();let ctl=null,sync=()=>{};
  const put=input?v=>{p.in=v;}:v=>S.sim.command(p,v,16),hold=!input&&p.virt&&!w.has(p.name);
  if(input||hold){
   if(st){const s=segs(p.name,st.map((x,i)=>[i,x]),()=>S.sim.value(p),v=>put(+v));ctl=s;sync=s.show;}
   else{const [a,b]=RANGE[p.units]||[0,100],v=S.sim.value(p),lo=Math.min(a,Math.floor(v)),hi=Math.max(b,Math.ceil(v)),step=p.dec===0?1:p.units==='IN WG'?0.05:0.5,r=h('input',{type:'range',min:lo,max:hi,step,'aria-label':p.name}),n=h('input',{type:'text',inputmode:'decimal',class:'num','aria-label':p.name+' value'});
    const set=x=>{put(x);val.textContent=S.sim.withUnits(p);ui.live(true);PpclState.store();};on(r,'input',()=>{set(+r.value);n.value=S.sim.text(p);});on(n,'change',()=>{const x=Number(n.value.trim().replace(',','.'));if(n.value.trim()===''||!Number.isFinite(x)){n.value=S.sim.text(p);Wb.toast('Type a number.',true);return;}r.min=Math.min(a,Math.floor(x));r.max=Math.max(b,Math.ceil(x));set(x);r.value=x;});on(n,'focus',()=>n.select());
    ctl=h('span',{class:'dial'},r,n);sync=()=>{const x=S.sim.value(p);if(document.activeElement!==r&&+r.value!==x)r.value=x;if(document.activeElement!==n){const t=S.sim.text(p);if(n.value!==t)n.value=t;}};}
  }
  const more=h('button',{type:'button',class:'dots','aria-label':'More for '+p.name,'aria-haspopup':'menu',onclick:e=>Wb.below(e,extras(p))},'\u22ef'),name=(away?dev.id+':':'')+p.name;
  const row=h('div',{class:'iop','data-point':p.name},h('div',{class:'iot'},pic(ui.artOf(p)),h('button',{type:'button',class:'ion',title:'Command '+name,onclick:()=>ui.commander(p)},name),val,more),h('div',{class:'iod'},h('span',{},p.desc),note),ctl);
  const draw=()=>{const t=S.sim.withUnits(p);if(val.textContent!==t)val.textContent=t;const r=S.sim.rt(p),s=S.sim.slotOf(p),bits=[];if(p.failed)bits.push('failed');if(p.oos)bits.push('out of service');if(p.hand!==null&&p.hand!==undefined)bits.push('HAND');if(E.TYPES[p.type].proof)bits.push(r.proof?'proof made':'no proof');if(r.alarm)bits.push('alarm');if(!input)bits.push(s===17?'default':'@ '+s);const x=bits.join(', ');if(note.textContent!==x)note.textContent=x;note.classList.toggle('red',!!(r.alarm||p.failed));sync();};draw();return {row,draw};
 }
 function io(){
  const pr=PpclState.project(),g=PpclState.program(),list=points(),w=writes(g),clock=h('button',{type:'button',id:'clock',title:'Set the clock of the panel',onclick:setClock}),run=h('button',{type:'button',class:'b ic-b',id:'run',onclick:()=>{S.on=!S.on;ui.live(true);show(true);}},S.on?'Pause':'Run');
  const speed=segs('Speed',[[1,'\u00d71'],[10,'\u00d710'],[60,'\u00d760']],()=>S.opt.speed,v=>{S.opt.speed=+v;}),step=h('button',{type:'button',class:'b',id:'step',disabled:S.on||!g?.lines.some(l=>l.on),title:'Runs one line of the open program',onclick:()=>{S.sim.line(PpclState.device(),g);S.sim.power;ui.live(true);const n=S.sim.rp(g).now;if(n)PpclEdit.goLine(n);}},'Step');
  const batt=Wb.choice([[100,'OK'],[50,'LOW'],[0,'DEAD']],pr.battery,v=>{pr.battery=+v;ui.live(true);PpclState.store();},{'aria-label':'Battery'}),chk=(label,get,set)=>{const c=h('input',{type:'checkbox'});c.checked=get();on(c,'change',()=>{set(c.checked);ui.live(true);PpclState.store();});return h('label',{class:'tick'},c,label);};
  cards=list.map(x=>card(x,w));const all=chk('All points of '+(S.dev||'the device'),()=>S.opt.all,v=>{S.opt.all=v;show(true);});
  $('panel').replaceChildren(h('div',{class:'io-bar'},run,step,speed),h('div',{class:'io-bar'},clock),h('div',{class:'io-bar wrap'},h('label',{class:'tick'},'Battery',batt),chk('Network',()=>pr.link!==false,v=>{pr.link=v;}),chk('Node 2',()=>!pr.failedNodes.includes(2),v=>{pr.failedNodes=pr.failedNodes.filter(n=>n!==2);if(!v)pr.failedNodes.push(2);}),h('button',{type:'button',class:'b',id:'power',title:'Turns the panel off and on. Commands stay, programs start at the top.',onclick:()=>{S.sim.power();ui.live(true);Wb.toast('The panel has restarted.');}},'Power cycle')),
   h('div',{class:'iolist'},cards.map(c=>c.row),list.length?null:h('p',{class:'dim'},g?'The points of the program show up here.':'Open a program to see its points here.')),h('div',{class:'io-all'},all));tick();
 }
 function tick(){if(S.opt.right!=='io')return;const c=$('clock');if(c){const t=ui.clockText();if(c.textContent!==t)c.textContent=t;}for(const x of cards)x.draw();}
 async function setClock(){
  const d=new Date(PpclState.project().clock),date=h('input',{type:'date',id:'ck-d',value:d.toISOString().slice(0,10)}),time=h('input',{type:'time',id:'ck-t',value:two(d.getUTCHours())+':'+two(d.getUTCMinutes())});
  const ok=await Wb.dialog({title:'Date and Time',wide:'gray',body:Wb.lines(Wb.line('Date',date),Wb.line('Time',time)),focus:time});if(!ok||!date.value||!time.value)return;const t=Date.parse(date.value+'T'+time.value+':00Z');if(Number.isFinite(t)){PpclState.project().clock=t;ui.live(true);PpclState.store();}
 }
 // ---- Examples ----
 function examples(){
  const now=P.EX.find(e=>PpclState.program()?.name===e.name&&PpclState.program()?.sample),out=[];
  if(now)out.push(h('section',{class:'try'},h('h2',{},now.title),h('p',{},now.t),h('h3',{},'Try this'),h('ol',{},now.look.map(t=>h('li',{},t)))));else out.push(h('p',{},'Finished programs to run and take apart. Each one opens as a program of its own. Yours stay.'));
  for(const g of P.GROUPS)out.push(h('h3',{},g),...P.EX.filter(e=>e.g===g).map(e=>h('button',{type:'button',class:'exb','aria-current':e===now?'true':null,'data-ex':e.id,onclick:()=>ui.example(e.id)},h('b',{},e.title),h('span',{},e.t))));
  $('panel').replaceChildren(...out);
 }
 // ---- Help ----
 // Code of an example with the colors of the editor.
 const code=text=>h('pre',{class:'hcode',tabindex:0},L.read(text,{}).lines.map(l=>{const f={...l,err:null};return h('div',{},L.paint(f).map(p=>p.c?h('span',{class:'c-'+p.c},p.t):p.t));}));
 function sample(x,k,i){
  const r=H.run(x),head=x.quiet||x.clock?r.head:r.head;return h('section',{class:'hx'},x.note?h('p',{},x.note):null,code(x.code),h('div',{class:'ex-box',tabindex:0,role:'region','aria-label':'Results'},h('table',{class:'ex'},h('thead',{},h('tr',{},head.map(t=>h('th',{},t)))),h('tbody',{},r.rows.map(q=>h('tr',{},q.map((v,n)=>h('td',{},n?v:String(v)))))))),h('button',{type:'button',class:'b',onclick:()=>ui.tryOut(k,x)},'Open in the editor'));
 }
 function page(id){
  const back=link('All Help pages',()=>help(''));
  if(id[0]==='#'){const t=H.TOPIC.find(x=>'#'+x.id===id);if(!t)return null;return [back,h('h2',{},t.title),h('p',{},t.say),h('ul',{},t.body.map(x=>h('li',{},rich(x)))),t.id==='limits'?h('ul',{class:'srcs'},[['PPCL Editor and Field Panel Web Server guide',H.DOCS.guide],['Point types and terminal guide',H.DOCS.panel],['PPCL introduction of Mt. San Antonio College',H.DOCS.deck],['PPCL User\u2019s Manual at Siemens',H.DOCS.manual]].map(([l,u])=>h('li',{},h('a',{href:u,target:'_blank',rel:'noopener noreferrer'},l)))):null];}
  const p=H.PAGE[id];if(!p)return null;const s=L.STATEMENTS[id],see=p.ex.find(x=>x.see)?.see,ex=p.ex.filter(x=>!x.see);
  return [back,h('h2',{},id==='IF'?'IF/THEN/ELSE':id),h('p',{},p.say),h('pre',{class:'hform',tabindex:0},p.form.join('\n').replace(/,/g,',\u200b')),p.args.length?h('table',{class:'hargs'},h('tbody',{},p.args.map(([a,t])=>h('tr',{},h('th',{scope:'row'},a),h('td',{},t))))):null,p.rules.length?h('ul',{},p.rules.map(x=>h('li',{},rich(x)))):null,s?.sim==='model'?h('p',{class:'made-note'},H.MADE):null,ex.length?h('h3',{},ex.length>1?'Examples':'Example'):null,ex.map((x,i)=>sample(x,id,i)),see?h('p',{},'The example is on the page of ',link(see,()=>help(see)),'.'):null,s&&!L.PTEC_OK.has(id)?h('p',{class:'dim'},'Not for PTEC programs.'):null,h('p',{class:'src'},'More: ',h('a',{href:H.DOCS.manual,target:'_blank',rel:'noopener noreferrer'},'PPCL User\u2019s Manual at Siemens'))];
 }
 function index(){
  const q=h('input',{type:'search',id:'hfind',placeholder:'Search Help and examples','aria-label':'Search Help and examples',autocomplete:'off',spellcheck:'false'}),box=h('div',{id:'hres'}),TOPICS=['start','scan','flags','names','ops','status','resident','locals','priority','types','ptec','terminal','limits'];
  const draw=()=>{const hits=q.value.trim()?H.search(q.value).slice(0,30):null;box.replaceChildren(...(hits?(hits.length?hits.map(x=>h('button',{type:'button',class:'hit',onclick:()=>x.kind==='example'?ui.example(x.id):help(x.kind==='topic'?'#'+x.id:x.id)},pic(x.kind==='example'?'examples':x.kind==='topic'?'help':'program'),h('span',{},h('b',{},x.label),h('small',{},x.note)))):[h('p',{class:'dim'},'Nothing found. Try a word such as delay, priority or alarm.')]):[
   h('h3',{},'The basics'),...TOPICS.map(id=>H.TOPIC.find(t=>t.id===id)).map(t=>link(t.title,()=>help('#'+t.id))),h('h3',{},'Statements'),...Object.entries(L.menuOf(false)).map(([n,ks])=>h('details',{open:S.opt.shut['h '+n]===false},h('summary',{onclick:()=>{setTimeout(()=>{S.opt.shut['h '+n]=!S.opt.shut['h '+n]===false;PpclState.store();});}},n),ks.map(k=>link(k==='IF'?'IF/THEN/ELSE':k,()=>help(k))))),h('details',{},h('summary',{},'Not in the command menu'),['=','TOTAL','INSERVICE','OUTOFSERVICE'].filter(k=>!Object.entries(L.menuOf(false)).some(([,ks])=>ks.includes(k))).map(k=>link(k,()=>help(k))))]));};
  on(q,'input',draw);on(q,'keydown',e=>{if(e.key==='Enter')box.querySelector('button')?.click();else if(e.key==='Escape'){q.value='';draw();}});draw();return [q,box];
 }
 function help(id){S.opt.help=id;S.opt.right='help';show(true);$('panel').scrollTop=0;PpclState.store();if(Wb.small())ui.pane('help');}
 // ---- Tabs ----
 function show(force){
  const t=S.opt.right,g=PpclState.program(),key=t==='io'?[t,S.dev,S.prog,S.opt.all,S.on,points().map(x=>x.p.name).join(),[...writes(g)].join()].join('|'):t==='examples'?t+S.prog+!!g?.sample:t+S.opt.help;if(!force&&key===shown)return;const same=key.split('|')[0]===shown.split('|')[0],top=$('panel').scrollTop;shown=key;
  $('tabs').replaceChildren(...[['io','I/O','io'],['examples','Examples','examples'],['help','Help','help']].map(([id,l,a])=>h('button',{type:'button',role:'tab',id:'tab-'+id,'aria-selected':String(id===t),'aria-controls':'panel',tabindex:id===t?0:-1,onclick:()=>{S.opt.right=id;show(true);$('panel').scrollTop=0;PpclState.store();}},pic(a),h('span',{},l))));$('panel').setAttribute('aria-label',{io:'I/O',examples:'Examples',help:'Help'}[t]);
  if(t==='io')io();else if(t==='examples')examples();else $('panel').replaceChildren(...(page(S.opt.help)||index()).flat(3).filter(Boolean));$('panel').scrollTop=same?top:0;
 }
 function start(l){ui=l;on($('tabs'),'keydown',e=>{const b=[...$('tabs').children],k=b.indexOf(document.activeElement),d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d||k<0)return;e.preventDefault();const n=(k+d+b.length)%b.length;b[n].click();$('tabs').children[n].focus();});}
 return {start,show,tick,help,points,writes};
})();

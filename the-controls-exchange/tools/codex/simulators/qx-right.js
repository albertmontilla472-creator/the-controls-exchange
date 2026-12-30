// The right side: the inputs and outputs of the controller, example projects and Help.
const QxRight=(()=>{
 const {$,on,h}=Wb,{S}=QxState,{pic}=QxIcons,H=QxHelp,Io=QxIo,NS='http://www.w3.org/2000/svg';let ui=null,cards=[],shown='';
 const s=(t,a={},...k)=>{const e=document.createElementNS(NS,t);for(const [n,v]of Object.entries(a))if(v!==null&&v!==undefined)e.setAttribute(n,v);e.append(...k.filter(x=>x!==null&&x!==undefined));return e;};
 const link=(label,run,art)=>h('button',{type:'button',class:'hl',onclick:run},art?pic(art):null,h('span',{},label));
 // **bold** in the texts
 const rich=t=>String(t).split('**').map((x,i)=>i%2?h('b',{},x):x);
 const put=(e,k,v)=>{if(e.dataset[k]!==String(v))e.dataset[k]=v;},say=(e,t)=>{if(e.textContent!==t)e.textContent=t;},num=(v,d)=>Number(v).toFixed(d).replace(/^-0(\.0+)?$/,m=>m.slice(1));
 // ---- I/O ----
 const P=()=>S.plc;
 function face(){// Front of the controller with its lamps and the switch
  const led=(id,y,l)=>[s('circle',{class:'led',id:'led-'+id,cx:14,cy:y,r:3.2}),s('text',{x:22,y:y+3.2},l)],g=s('svg',{viewBox:'0 0 132 74',width:132,height:74,class:'plc','aria-hidden':'true'},s('rect',{class:'plc-b',x:.5,y:.5,width:131,height:73,rx:3}),s('path',{class:'plc-s',d:'M64.5 6v62M80.5 6v62M96.5 6v62M112.5 6v62M64.5 6h61v62h-61'}),...led('pwr',14,'Power'),...led('run',28,'Run/Halt'),...led('err',42,'Error'),...led('usr',56,'User'));
  const mods=S.prj.racks[0].slots;mods.forEach((m,i)=>{if(m)g.append(s('rect',{class:'plc-m '+Io.MODS[m.mod].kind,x:66+i*16,y:8,width:13,height:58}),s('text',{class:'plc-t',x:72.5+i*16,y:37,transform:`rotate(-90 ${72.5+i*16} 37)`,'text-anchor':'middle'},m.mod));});return g;
 }
 function channel(c){
  const v=c.s.ch[c.c],m=c.m,name=v.v?v.v.replace(/^Application\./i,''):'not mapped',row=h('div',{class:'ch'+(v.v?'':' off'),'data-ch':c.key}),label=h('span',{class:'ch-n'},h('b',{},name),h('small',{},v.note||(m.kind==='ai'?v.mode||m.start:''))),addr=h('code',{},c.addr.replace('%','')),io=P().io,set=x=>{io.set(c.key,x);draw();QxState.store();};let draw=()=>{};
  const val=()=>io.get(c.key)??Io.start(c);
  if(m.kind==='di'){
   const sw=h('button',{type:'button',class:'sw',role:'switch','aria-label':name+' '+c.addr,onclick:()=>set(!val())},h('i',{})),pb=h('button',{type:'button',class:'pb','aria-label':'Push button for '+name,title:'Push button: changes the input while you hold it'}),led=h('i',{class:'lamp'});let back=null;
   const down=e=>{e.preventDefault();if(back!==null)return;back=!!val();set(!back);},up=()=>{if(back===null)return;const b=back;back=null;set(b);};on(pb,'pointerdown',e=>{pb.setPointerCapture?.(e.pointerId);down(e);});for(const n of ['pointerup','pointercancel','blur'])on(pb,n,up);on(pb,'keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)down(e);});on(pb,'keyup',up);
   row.append(led,label,addr,pb,sw);draw=()=>{const x=!!val();if(sw.getAttribute('aria-checked')!==String(x))sw.setAttribute('aria-checked',String(x));put(led,'on',x);};
  }else if(m.kind==='do'){const led=h('i',{class:'lamp big'}),t=h('output',{'aria-label':name});row.append(led,label,addr,t);draw=()=>{const x=!!P().outRaw(c);put(led,'on',x);say(t,x?'ON':'OFF');};}
  else if(m.kind==='ai'){
   const d=Io.mode(c.s,c.c),[unit,lo,hi,stp]=d,dec=stp<.1?2:stp<1?1:0,rng=/°C/.test(unit)?[Math.max(lo,-30),Math.min(hi,/^(Pt|Ni)/.test(v.mode||'')&&/supply|water|heat/i.test(v.note)?100:60)]:[lo,hi],r=h('input',{type:'range',min:rng[0],max:rng[1],step:stp,'aria-label':name}),n=h('input',{type:'text',inputmode:'decimal',class:'num','aria-label':name+' in '+unit}),raw=h('small',{class:'raw'}),res=/^(Pt|Ni)/.test(v.mode||m.start);
   const want=x=>set(Math.max(lo,Math.min(hi,x)));on(r,'input',()=>want(+r.value));on(n,'change',()=>{const x=Number(n.value.trim().replace(',','.'));if(n.value.trim()===''||!Number.isFinite(x)){Wb.toast('Type a number.',true);n.value='';return draw();}if(x<+r.min)r.min=Math.max(lo,Math.floor(x));if(x>+r.max)r.max=Math.min(hi,Math.ceil(x));want(x);});on(n,'focus',()=>n.select());on(n,'keydown',e=>{if(e.key==='Enter')n.blur();});
   const wire=k=>()=>{if(k)v.wire=k;else delete v.wire;draw();QxState.store();};
   const more=res?h('button',{type:'button',class:'dots','aria-label':'Sensor wire of '+name,'aria-haspopup':'menu',onclick:e=>Wb.below(e,[{head:'Sensor wire'},{label:'Connected',checked:!v.wire,run:wire('')},{label:'Broken',checked:v.wire==='open',run:wire('open')},{label:'Short circuit',checked:v.wire==='short',run:wire('short')}])},'\u22ef'):null;
   row.classList.add('ana');row.append(h('div',{class:'ch-1'},label,addr,more||''),h('div',{class:'ch-2'},r,n,h('span',{class:'un'},unit)),raw);draw=()=>{const x=val();if(document.activeElement!==r&&+r.value!==x){if(x<+r.min)r.min=Math.floor(x);if(x>+r.max)r.max=Math.ceil(x);r.value=x;}if(document.activeElement!==n){const t=num(x,dec);if(n.value!==t)n.value=t;}say(raw,(v.wire?v.wire==='open'?'Wire broken, ':'Short circuit, ':'')+'value for the program '+Io.raw(c,x));};
  }else{const bar=h('i',{}),t=h('output',{'aria-label':name}),raw=h('small',{class:'raw'});row.classList.add('ana');row.append(h('div',{class:'ch-1'},label,addr),h('div',{class:'ch-2'},h('span',{class:'meter'},bar),t),raw);draw=()=>{const x=P().outRaw(c),o=Io.volts(c,x),[lo,hi]=m.modes?m.modes[v.mode||m.start].slice(1):[m.lo,m.hi],k=(o.v-lo)/(hi-lo)*100;bar.style.width=Math.max(0,Math.min(100,k))+'%';say(t,num(o.v,2)+' '+o.unit);say(raw,'value of the program '+x+(lo===0?', '+num(k,0)+' %':''));};}
  draw();return {row,draw};
 }
 function io(){
  const p=P(),ch=Io.channels(S.prj),mods=[];for(const c of ch)if(mods.at(-1)?.s!==c.s)mods.push({s:c.s,list:[c]});else mods.at(-1).list.push(c);cards=[];
  const speed=Wb.choice([['1','1x'],['10','10x'],['60','60x']],String(S.opt.speed),v=>{S.opt.speed=+v;QxState.store();},{id:'speed','aria-label':'Speed of the controller'}),state=h('div',{class:'plc-n'},h('b',{id:'plc-state'}),h('span',{id:'plc-app'}),h('span',{id:'plc-time'}));
  const all=Wb.check('Show channels without a variable',!!S.opt.allCh,v=>{S.opt.allCh=v;show(true);});
  const list=mods.map(m=>{const M=Io.MODS[m.s.mod],l=m.list.filter(c=>S.opt.allCh||c.s.ch[c.c].v).map(channel);cards.push(...l);return h('section',{class:'mod '+M.kind},h('button',{type:'button',class:'mod-h',title:'Open the module',onclick:()=>{const c=m.list[0];ui.open('m:'+c.rack+'.'+c.slot);}},pic(M.kind),h('b',{},m.s.name),h('span',{},M.order)),l.length?l.map(c=>c.row):h('p',{class:'dim'},'No variable is mapped. Open the module and write one beside a channel.'));});
  $('panel').replaceChildren(h('div',{class:'plc-box'},face(),state),h('div',{class:'io-bar'},h('label',{},'Speed ',speed),h('button',{type:'button',class:'b',id:'power',title:'Switches the controller off and on',onclick:()=>{P().powerCycle();ui.refresh();ui.mode();Wb.toast('The controller has restarted.');}},'Power cycle')),
   mods.length?h('div',{class:'mods'},list):h('div',{class:'mods'},h('p',{},'There is no I/O module yet.'),h('p',{class:'dim'},'Double-click an <Empty> slot under Baseboard > Slots in the tree and plug one, for example a PCD3.E110 with 8 inputs.'),h('button',{type:'button',class:'b',onclick:()=>QxDevice.plug(0,0)},'Plug a module')),mods.length?h('div',{class:'io-all'},all):'');tick();
 }
 function tick(){
  if(S.opt.right!=='io'||!$('plc-state'))return;const p=P(),st=p.app?p.state:'none',blink=(S.wink||0)>performance.now()&&Math.floor(performance.now()/250)%2;put($('led-pwr'),'on','g');put($('led-run'),'on',st==='run'?'g':st==='halt'?'y':'');put($('led-err'),'on',st==='exception'?'r':'');put($('led-usr'),'on',blink||p.led?'y':'');
  say($('plc-state'),{run:'RUN',stop:'STOP',halt:'HALT',exception:'EXCEPTION',none:'No application'}[st]);put($('plc-state'),'st',st);say($('plc-app'),p.app?'Application loaded':'Press Login to load the project.');const t=Math.floor((p.app?p.ms:0)/1e3);say($('plc-time'),p.app?'Up '+[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(Wb.two).join(':'):'');for(const c of cards)c.draw();
 }
 // ---- Examples ----
 function examples(){
  const now=QxPrograms.LIST.find(x=>x.title===S.prj.info.title&&S.prj.info.author==='The Controls Exchange'),out=[];
  if(now)out.push(h('section',{class:'try'},h('h2',{},now.title),h('p',{},now.text),h('h3',{},'Try this'),h('ol',{},['Press **Login** and then **Start**. Open **I/O**.',...now.try].map(t=>h('li',{},rich(t))))),h('h3',{},'All examples'));else out.push(h('p',{},'Finished projects to run and take apart. The open project is replaced. Save it to a file first if you want to keep it.'));
  for(const x of QxPrograms.LIST)out.push(h('button',{type:'button',class:'exb','aria-current':x===now?'true':null,'data-ex':x.id,onclick:()=>ui.example(x.id)},h('b',{},x.title,h('i',{},x.lang)),h('span',{},x.text)));$('panel').replaceChildren(...out);
 }
 // ---- Help ----
 // The picture of a block with all of its pins
 function block(name){return A_(()=>{const d=QxLib.FB[name.toUpperCase()]||QxLib.FN[name.toUpperCase()],G=QxGraph,b=G.box(d?.name||name,d?.kind==='fb'?'fb'+d.name[0]+d.name.slice(1).toLowerCase().replace(/_(.)/g,(m,c)=>c.toUpperCase()):'',{},{},{count:2,def:d});return QxNets.picture({id:'h',name:'Help',lang:'FBD',bare:true,nets:[G.net(b,[])]});});}
 const A_=run=>QxAssist.libOnly(run);
 const code=t=>{const e=QxText.paintText(t.replace(/\n$/,''));e.tabIndex=0;return e;};
 function pins(name){
  const d=QxLib.FB[name.toUpperCase()]||QxLib.FN[name.toUpperCase()];if(!d)return null;const row=(n,t,x)=>h('tr',{},h('th',{scope:'row'},n),h('td',{},t),h('td',{},x||'')),of=k=>d.vars.filter(v=>v.kind===k).map(v=>row(v.name,v.typeName||v.type.name,(v.note||'')+(v.kind==='input'&&v.init!==undefined&&v.initText?' Start value '+v.initText+'.':''))),part=(t,l)=>l.length?[h('tr',{class:'sub'},h('th',{colspan:3,scope:'colgroup'},t)),...l]:[];
  return h('table',{class:'pins'},h('tbody',{},part('Inputs',of('input')),part('In and out',of('inout')),part('Outputs',d.kind==='function'?[row(d.name,d.ret.name,'The result')]:of('output'))));
 }
 // Signals of an example over time. The curves come from running it.
 function chart(p){
  const w=H.wave(p),L=88,W=246,row=30,ht=w.sig.length*row+20,x=i=>L+i/(w.sig[0].v.length-1)*W,g=s('svg',{viewBox:`0 0 ${L+W+8} ${ht}`,class:'wave',role:'img','aria-label':'Signals over '+w.s+' seconds'}),stepT=[1,2,5,10,20].find(q=>w.s/q<=8);for(let t=0;t<=w.s;t+=stepT)g.append(s('path',{class:'wg',d:`M${L+t/w.s*W} 4V${ht-16}`}),s('text',{class:'wt',x:L+t/w.s*W,y:ht-4,'text-anchor':'middle'},t+(t+stepT>w.s?' s':'')));
  w.sig.forEach((q,k)=>{const y0=k*row+24,hi=18,mn=q.bool?0:Math.min(...q.v,0),mx=q.bool?1:Math.max(...q.v,mn+1),y=v=>y0-(v-mn)/(mx-mn)*hi;let d='M'+x(0)+' '+y(q.v[0]),last=q.v[0];q.v.forEach((v,i)=>{if(v===last)return;d+=q.bool||Number.isInteger(v)&&Math.abs(v-last)===1&&mx<20?`H${x(i).toFixed(1)}V${y(v).toFixed(1)}`:`L${x(i-1).toFixed(1)} ${y(last).toFixed(1)}L${x(i).toFixed(1)} ${y(v).toFixed(1)}`;last=v;});d+='H'+x(q.v.length-1);if(q.bool)g.append(s('path',{class:'wf',d:d+'V'+y0+'H'+x(0)+'z'}));g.append(s('path',{class:'wl'+(q.bool?'':' an'),d}),s('text',{class:'wn',x:L-6,y:y0-5,'text-anchor':'end'},q.e.replace(/^(fb\w+)\./,'$1.')));});return g;
 }
 const doing=set=>set==='power'?'Power cycle':set?Object.entries(set).map(([k,v])=>k+' := '+(typeof v==='boolean'?String(v).toUpperCase():v)).join(', '):'';
 function sample(p){
  const x=p.ex,lang=x.lang||'ST',box=h('section',{class:'hx'},h('h3',{},'Example: '+x.title)),pr=A_(()=>H.project(p)),main=pr.pous[0];box.append(code(main.decl.replace(/^PROGRAM.*\n/,'')));if(lang==='ST')box.append(code(x.code));else A_(()=>box.append(h('div',{class:'hpic',tabindex:0,role:'region','aria-label':'Program'},lang==='CFC'?QxCfc.picture(main.cfc):lang==='SFC'?QxSfc.picture(main.sfc):QxNets.picture({...main,wide:300}))));
  for(const o of pr.pous.slice(1))box.append(h('h4',{},o.name),...(o.kind==='action'?[]:[code(o.decl)]),...(o.body?[code(o.body)]:[]));
  if(x.do?.length)box.append(h('table',{class:'ex'},h('thead',{},h('tr',{},h('th',{},'You do'),h('th',{},'You see'))),h('tbody',{},x.do.map(([set,sec,see,note])=>{const w=sec>=.5?(set?', ':'')+(set?'after ':'After ')+(sec>=1?Math.round(sec*10)/10:sec)+' s':'';return h('tr',{},h('td',{},(doing(set)||(w?'':'Start'))+w),h('td',{},Object.entries(see).map(([k,v])=>h('div',{},k+' = '+v.replace(/^~/,'about '))),note?h('small',{},note):null));}))));
  if(x.wave)box.append(chart(p));box.append(h('button',{type:'button',class:'b',onclick:()=>ui.tryOut(()=>H.project(p))},'Open in the editor'));return box;
 }
 const table=p=>h('table',{class:'hargs'+(p.head?' cols':'')},p.head?h('thead',{},h('tr',{},p.head.map(t=>h('th',{scope:'col'},t)))):null,h('tbody',{},p.table.map(r=>h('tr',{},r.map((t,i)=>h(i?'td':'th',i?{}:{scope:'row'},rich(t)))))));
 function page(id){
  const p=H.get(id);if(!p)return null;const d=p.box&&(QxLib.FB[p.box.toUpperCase()]||QxLib.FN[p.box.toUpperCase()]);
  return [link('All Help pages',()=>help(''),'help'),h('h2',{},p.title),d?h('p',{class:'dim'},(d.kind==='fb'?'Function block':'Function')+' of the library '+d.lib):null,h('p',{},rich(p.say)),p.box?h('div',{class:'hpic'},block(p.box)):null,p.form?h('div',{class:'hform'},code(p.form)):null,d?pins(p.box):null,p.list?h('ul',{},p.list.map(t=>h('li',{},rich(t)))):null,p.table?table(p):null,p.more?.map(t=>h('p',{},rich(t))),p.ex?sample(p):null,p.tips?h('div',{class:'tip'},h('h3',{},'Watch out'),p.tips.map(t=>h('p',{},rich(t)))):null,p.see?[h('h3',{},'See also'),h('div',{class:'also'},p.see.map(i=>link(H.get(i).title,()=>help(i))))]:null,p.links?[h('h3',{},'Original sources'),h('ul',{},p.links.map(([t,u])=>h('li',{},h('a',{href:u,target:'_blank',rel:'noopener noreferrer'},t))))]:null];
 }
 function index(focus){
  const q=h('input',{type:'search',id:'hfind',placeholder:'Search Help and examples','aria-label':'Search Help and examples',autocomplete:'off',spellcheck:'false'}),box=h('div',{id:'hres'}),open=()=>S.opt.hopen||(S.opt.hopen=['Working with the tool']);
  const draw=()=>{const t=q.value.trim(),w=t.toLowerCase(),ex=t?QxPrograms.LIST.filter(x=>(x.title+' '+x.text+' '+x.lang).toLowerCase().includes(w)):[],hits=t?H.find(t).slice(0,24):null;box.replaceChildren(...(hits?hits.length+ex.length?[...hits.map(p=>h('button',{type:'button',class:'hit',onclick:()=>help(p.id)},h('b',{},p.title),h('small',{},p.say.replace(/\*\*/g,'')))),...ex.map(x=>h('button',{type:'button',class:'hit',onclick:()=>ui.example(x.id)},h('b',{},'Example: '+x.title),h('small',{},x.text)))]:[h('p',{class:'dim'},'Nothing found. Try a word such as delay, scale or alarm.')]:H.TREE.map(([g,ids])=>{const d=h('details',{open:open().includes(g)||null},h('summary',{},g),ids.map(i=>link(H.P.get(i).title,()=>help(i))));on(d,'toggle',()=>{const l=open().filter(x=>x!==g);if(d.open)l.push(g);S.opt.hopen=l;QxState.store();});return d;})));};
  on(q,'input',draw);on(q,'keydown',e=>{if(e.key==='Enter')box.querySelector('button')?.click();else if(e.key==='Escape'){q.value='';draw();}});draw();if(focus)setTimeout(()=>q.focus());return [q,box];
 }
 const help=id=>ui.help(id);
 // ---- Tabs ----
 function show(force,find){
  const t=S.opt.right,key=t==='help'?t+S.opt.help:t;if(!force&&key===shown)return;const same=key===shown,top=$('panel').scrollTop;shown=key;
  $('right-tabs').replaceChildren(...[['io','I/O','io'],['examples','Examples','examples'],['help','Help','help']].map(([id,l,a])=>h('button',{type:'button',role:'tab',id:'tab-'+id,'aria-selected':String(id===t),'aria-controls':'panel',tabindex:id===t?0:-1,onclick:()=>{S.opt.right=id;show(true);QxState.store();}},pic(a),h('span',{},l))));$('panel').setAttribute('aria-labelledby','tab-'+t);
  if(t==='io')io();else if(t==='examples')examples();else $('panel').replaceChildren(...((S.opt.help&&page(S.opt.help))||index(find)).flat(3).filter(Boolean));$('panel').scrollTop=same?top:0;
 }
 // After a change of the project: the channels may be others.
 let sig='';const changed=()=>{const k=JSON.stringify([S.prj.racks,S.prj.name,S.opt.allCh]);if(k!==sig){sig=k;if(S.opt.right!=='help'){const a=document.activeElement;if(!(a?.closest?.('#panel')&&a.matches('input,select,textarea')))show(true);}}tick();};
 function attach(x){ui=x;on($('right-tabs'),'keydown',e=>{const b=[...$('right-tabs').children],k=b.indexOf(document.activeElement),d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d||k<0)return;e.preventDefault();const n=(k+d+b.length)%b.length;b[n].click();$('right-tabs').children[n].focus();});}
 return {attach,show,tick,changed};
})();

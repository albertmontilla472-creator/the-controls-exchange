// The Function Block Editor window: edit mode, and simulation mode with input buttons, stepping and recorders.
const Fbe=(()=>{
 const {$,h,icon}=Ui,P=EboProgram,{T}=EboBlocks,Draw=EboDraw,NORMAL=1.3,LANES=6,KEEP=400;
 const list=[];let cur=null,view=null,clip=null,timer=0,linkFrom=null,spot=null;
 const obj=()=>App.A.get(cur.id),get=id=>P.get(cur.prog,id),sim=()=>cur?.sim||null,chosen=()=>[...cur.sel].map(get).filter(Boolean);
 const UNITS=['°F','°C','%','%RH','V','mA','Ω','cfm','fpm','inWC','Pa','psi','gpm','ppm','Hz','kW','kWh','Btu/lb','min','h','s'];
 const COLORS=[['black','Black'],['red','Red'],['blue','Blue'],['green','Green'],['orange','Orange'],['violet','Violet']];
 // ---- Windows
 function open(id,draft){
  let e=list.find(x=>x.id===id);
  if(!e){const o=App.A.get(id);e={id,prog:draft||P.clone(o.prog),page:'',sel:new Set(),wire:null,zoom:1,scroll:{},past:[],next:[],dirty:!!draft,sim:null,ortho:true,bw:false,onlyPublic:false,values:true,tree:false,status:true};list.push(e);}
  show(e);
 }
 function show(e){if(cur&&cur!==e){keep();stop();}cur=e;App.show('fbe');render();requestAnimationFrame(()=>{const s=cur?.scroll[cur.page]||[0,0];$('fbe-scroll').scrollTo(s[0],s[1]);});}
 const keep=()=>{if(cur)cur.scroll[cur.page]=[$('fbe-scroll').scrollLeft,$('fbe-scroll').scrollTop];};
 function close(e=cur,force){
  if(!e)return;if(e.dirty&&!force){show(e);return Ui.dialog({title:'Function Block Editor',body:h('p',{},'Save the changes to '+obj().name+'?'),buttons:[{label:'Yes',main:true,run:()=>{setTimeout(()=>{if(save())close(e,true);});}},{label:'No',run:()=>{setTimeout(()=>close(e,true));}},{label:'Cancel'}],focus:'button.main'});}
  stop();const k=list.indexOf(e);list.splice(k,1);if(cur===e){cur=null;App.show('ws');}App.windows();App.save();
 }
 const drop=id=>{const e=list.find(x=>x.id===id);if(e)close(e,true);};
 // ---- Editing
 function edit(run,quiet){
  const was=JSON.stringify(cur.prog);try{run(cur.prog);}catch(e){cur.prog=JSON.parse(was);Ui.toast(e.message,true);redraw();return false;}
  const lost=P.tidy(cur.prog);if(JSON.stringify(cur.prog)===was)return true;
  cur.past.push(was);if(cur.past.length>80)cur.past.shift();cur.next=[];touched();if(lost&&!quiet)Ui.toast(lost===1?'One connection was removed, because its input is gone.':lost+' connections were removed, because their inputs are gone.');return true;
 }
 function touched(){cur.dirty=true;for(const id of [...cur.sel])if(!get(id))cur.sel.delete(id);if(cur.page&&!get(cur.page))cur.page='';if(cur.wire&&!cur.prog.wires.some(w=>w.id===cur.wire))cur.wire=null;redraw();title();App.save();}
 const undo=()=>{if(!cur.past.length||sim())return;cur.next.push(JSON.stringify(cur.prog));cur.prog=JSON.parse(cur.past.pop());touched();},redo=()=>{if(!cur.next.length||sim())return;cur.past.push(JSON.stringify(cur.prog));cur.prog=JSON.parse(cur.next.pop());touched();};
 function save(){
  const done=P.compile(cur.prog);if(done.errors.length){errors(done.errors,'The program was not saved.');return false;}
  App.A.save(obj(),{prog:P.clone(cur.prog)});cur.dirty=false;title();App.changed();Ui.toast(obj().name+' saved to Server 1. The new version is running.');return true;
 }
 function errors(list,what){
  const go=e=>{$('dialog').close();if(!e.id)return;keep();cur.page=e.page;cur.sel=new Set([e.id]);redraw();center([e.id]);};
  Ui.dialog({title:'Compile',cls:'wide',body:[h('p',{},what+' '+(list.length===1?'One error was found:':list.length+' errors were found:')),h('ul',{class:'errors'},list.slice(0,60).map(e=>h('li',{},h('button',{type:'button',class:'plain',onclick:()=>go(e)},e.text))))],buttons:[{label:'Close',main:true}],focus:'.errors button'});
 }
 const snap=v=>Math.max(0,Draw.five(v));
 function put(type,o={}){const at=spot||middle();spot=null;let made=null;edit(p=>{made=P.add(p,type,snap(at[0]),snap(at[1]),cur.page,o);});if(made){cur.sel=new Set([made.id]);cur.wire=null;redraw();}return made;}
 function middle(){const s=$('fbe-scroll'),z=scale();return [(s.scrollLeft+s.clientWidth/2)/z-30,(s.scrollTop+s.clientHeight/2)/z-20];}
 function removeSel(){if(sim())return;if(cur.wire){const id=cur.wire;edit(p=>{p.wires=p.wires.filter(w=>w.id!==id);});return;}if(cur.sel.size)edit(p=>P.remove(p,[...cur.sel]));}
 function copy(){if(!cur.sel.size)return;clip=P.pick(cur.prog,[...cur.sel]);clip.times=0;}
 function paste(at){
  if(!clip||sim())return;const first=clip.blocks.filter(b=>clip.top.includes(b.id)),n=++clip.times,x=at?at[0]:Math.min(...first.map(b=>b.x))+n*20,y=at?at[1]:Math.min(...first.map(b=>b.y))+n*20;let ids=[];
  if(edit(p=>{ids=P.insert(p,clip,snap(x),snap(y),cur.page);})){cur.sel=new Set(ids);redraw();}
 }
 // An example from the Help goes into the program that is open.
 function useExample(prog){if(!cur)return Ui.toast('Open a program in the Function Block Editor first.',true);if(sim())return Ui.toast('Leave the simulation mode first: Options, Edit.',true);show(cur);if(Ui.small())App.pane('work');const low=P.on(cur.prog,cur.page).reduce((m,b)=>Math.max(m,b.y+Draw.shape(cur.prog,b).h),0);insertMacro({part:P.pick(prog,P.on(prog,'').map(b=>b.id))},[40,low+45]);}
 function insertMacro(m,at){let ids=[];if(edit(p=>{ids=P.insert(p,m.part,snap(at[0]),snap(at[1]),cur.page);})){cur.sel=new Set(ids);redraw();center(ids);}}
 const nudge=(dx,dy)=>edit(p=>{for(const id of cur.sel){const b=P.get(p,id);b.x=snap(b.x+dx);b.y=snap(b.y+dy);}});
 // ---- Moving around
 const scale=()=>cur.zoom*NORMAL;
 function zoom(z,at){const s=$('fbe-scroll'),old=scale(),[cx,cy]=at||[s.clientWidth/2,s.clientHeight/2],x=(s.scrollLeft+cx)/old,y=(s.scrollTop+cy)/old;cur.zoom=Math.max(0.2,Math.min(3,z));size();s.scrollTo(x*scale()-cx,y*scale()-cy);App.save();}
 function center(ids){const g=ids.map(id=>[get(id),view.geo.get(id)]).filter(([b,g])=>b&&g);if(!g.length)return;const s=$('fbe-scroll'),z=scale(),x1=Math.min(...g.map(([b])=>b.x)),y1=Math.min(...g.map(([b])=>b.y)),x2=Math.max(...g.map(([b,q])=>b.x+q.w)),y2=Math.max(...g.map(([b,q])=>b.y+q.h));s.scrollTo((x1+x2)/2*z-s.clientWidth/2,(y1+y2)/2*z-s.clientHeight/2);}
 function toPage(id){keep();cur.page=id;cur.sel=new Set();cur.wire=null;redraw();const s=cur.scroll[id]||[0,0];$('fbe-scroll').scrollTo(s[0],s[1]);tree();}
 // ---- Dialogs
 function blockDialog(b,isNew){
  const d=T[b.type],hint=q=>[q.label+(q.unit?' ('+q.unit+')':''),q.note].filter(Boolean).join('. ');if(d.text)return textDialog(b);if(d.box)return;
  const inputs={},params=d.params.map(q=>Ui.field(q.id,inputs[q.id]=q.opts?Ui.pick(typeof b.p[q.id]==='string'?[...q.opts,[b.p[q.id],b.p[q.id]]]:q.opts,b.p[q.id]):h('input',{type:'text',value:String(b.p[q.id]),list:q.text?undefined:'fbe-consts',maxlength:q.text?2000:20,'data-param':q.id}),hint(q)));
  const ident=h('input',{type:'text',id:'b-ident',value:b.ident||'',maxlength:20,autocomplete:'off',spellcheck:'false'}),desc=h('input',{type:'text',value:b.desc||'',maxlength:120}),unit=h('input',{type:'text',value:b.unit||'',list:'fbe-units',maxlength:20}),error=h('p',{class:'error',role:'alert'}),flags={pub:!!b.pub,rw:!!b.rw,backup:b.backup!==false};
  const text=d.expr&&h('textarea',{id:'b-expr',rows:4,maxlength:600,spellcheck:'false',value:b.expr||''});
  const signal=!d.op||d.constant,body=[h('p',{class:'lead'},h('b',{},b.type),' ',d.name),d.expr&&Ui.field('Expression',text,'Uppercase names are analog inputs, lowercase names are binary inputs.'),
   h('div',{class:'cols'},h('fieldset',{},h('legend',{},'General'),Ui.field('Identifier',ident),Ui.field('Description',desc),signal&&!d.hfb&&b.type!=='ALARM'&&Ui.field('Unit',unit),!d.hfb&&!d.gate&&!d.ext&&Ui.check('Public',flags.pub,v=>flags.pub=v),d.pv&&Ui.check('R/W',flags.rw,v=>flags.rw=v),d.pv&&Ui.check('Backup',flags.backup,v=>flags.backup=v)),params.length?h('fieldset',{class:d.params.length>6?'many':''},h('legend',{},'Parameters'),params):null),
   h('datalist',{id:'fbe-consts'},cur.prog.consts.map(c=>h('option',{value:c.name}))),h('datalist',{id:'fbe-units'},UNITS.map(u=>h('option',{value:u}))),error];
  Ui.dialog({title:'Edit Block',cls:d.params.length>6?'wide':'',body,focus:d.expr?'#b-expr':d.constant?'[data-param]':'#b-ident',buttons:[{label:'OK',main:true,run:apply},{label:'Cancel',run:()=>{if(isNew)setTimeout(()=>undoNew(b.id));}},!sim()&&{label:'Help on This Block',run:()=>{App.help(helpId(b.type));}}].filter(Boolean)});
  function apply(){
   const name=ident.value.trim(),bad=text=>{error.textContent=text;return false;};
   if(name){const why=P.nameProblem(name);if(why)return bad('The identifier '+why+'.');}else if(d.ext||d.gate||d.hfb||flags.pub)return bad('This block needs an identifier.');
   const values={};for(const q of d.params){const raw=inputs[q.id].value.trim();if(q.text){const why=d.check?.({[q.id]:raw});if(why)return bad(why);values[q.id]=raw;continue;}const v=raw===''?NaN:Number(raw);if(Number.isFinite(v)){if(q.min!==undefined&&v<q.min)return bad(q.id+' can’t be less than '+q.min+'.');if(q.max!==undefined&&v>q.max)return bad(q.id+' can’t be more than '+q.max+'.');values[q.id]=q.whole?Math.round(v):v;}else if(cur.prog.consts.some(c=>c.name===raw))values[q.id]=raw;else return bad(q.id+' needs a number or the name of a constant.');}
   if(d.expr){const e=EboExpr.parse(text.value);if(e.error)return bad(e.error);}
   edit(p=>{const c=P.get(p,b.id);Object.assign(c,{ident:name||undefined,desc:desc.value.trim()||undefined,unit:unit.value.trim()||undefined,p:values});if(!d.ext&&!d.gate&&!d.hfb)c.pub=flags.pub||undefined;if(d.pv){c.rw=flags.rw;c.backup=flags.backup?undefined:false;}if(d.expr)c.expr=text.value.replace(/\s+/g,' ').trim();});
   if(isNew){const last=cur.past.pop();if(cur.past.length)cur.past[cur.past.length-1]=cur.past[cur.past.length-1]||last;}
  }
 }
 const undoNew=id=>{if(get(id)){undo();cur.next=[];}};
 function textDialog(b,isNew){
  const box=h('textarea',{rows:4,maxlength:2000,value:b.text}),size=Ui.pick([8,10,12,14,18,24].map(v=>[v,v]),b.size),color=Ui.pick(COLORS,b.color||'black');let bold=!!b.bold;
  Ui.dialog({title:'Comment',body:[Ui.field('Text',box),h('div',{class:'cols'},Ui.field('Size',size),Ui.field('Color',color)),Ui.check('Bold',bold,v=>bold=v)],buttons:[{label:'OK',main:true,run:()=>{if(!box.value.trim())return false;edit(p=>Object.assign(P.get(p,b.id),{text:box.value.replace(/\s+$/,''),size:+size.value,color:color.value,bold:bold||undefined}));}},{label:'Cancel',run:()=>{if(isNew)setTimeout(()=>undoNew(b.id));}}],focus:'textarea'});
 }
 // The list of simple blocks or operators, by category.
 function chooser(title,types,then){
  const find=h('input',{type:'search',placeholder:'Type a name','aria-label':'Find a block',oninput:draw}),box=h('div',{class:'picker',role:'listbox','aria-label':title,tabindex:'0',onkeydown:keys});let on=null;
  const pickIt=()=>{if(!on)return false;setTimeout(()=>then(on));};
  Ui.dialog({title,cls:'pick',body:[find,box],focus:'input',buttons:[{label:'OK',main:true,run:pickIt},{label:'Cancel'},{label:'Help',run:()=>{if(on)App.help(helpId(on));return false;}}]});
  find.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp')keys(e);});draw();
  function draw(){const q=find.value.trim().toLowerCase(),hit=types.filter(t=>!q||(t.type+' '+t.name+' '+(t.op||'')).toLowerCase().includes(q)),cats=[...new Set(hit.map(t=>t.cat))];if(!hit.some(t=>t.type===on))on=q?hit[0]?.type:on&&hit.some(t=>t.type===on)?on:hit[0]?.type;
   box.replaceChildren(...cats.flatMap(c=>[types.length>20?h('div',{class:'pcat',role:'presentation'},c):null,...hit.filter(t=>t.cat===c).map(t=>h('div',{class:'prow'+(t.type===on?' on':''),role:'option',id:'pk-'+t.type,'aria-selected':String(t.type===on),onclick:()=>{on=t.type;mark();},ondblclick:()=>{on=t.type;pickIt();$('dialog').close();}},h('b',{},t.constant||t.type.startsWith('MUX')||t.round?t.name:t.type),h('span',{},t.constant||t.type.startsWith('MUX')||t.round?(t.op==='const'||t.op==='mux'?'':t.op):t.name)))]).filter(Boolean));mark();}
  function mark(){for(const r of box.querySelectorAll('.prow')){const sel=r.id==='pk-'+on;r.classList.toggle('on',sel);r.setAttribute('aria-selected',String(sel));if(sel)r.scrollIntoView({block:'nearest'});}box.setAttribute('aria-activedescendant',on?'pk-'+on:'');}
  function keys(e){const all=[...box.querySelectorAll('.prow')].map(r=>r.id.slice(3)),k=all.indexOf(on),n={ArrowDown:k+1,ArrowUp:k-1,Home:0,End:all.length-1}[e.key];if(n===undefined)return;e.preventDefault();on=all[Math.max(0,Math.min(all.length-1,n))];mark();}
 }
 const helpId=type=>T[type].text||T[type].box||T[type].gate||T[type].hfb?{HFB:'hfb',HFAI:'hfb',HFAO:'hfb',HFDI:'hfb',HFDO:'hfb',TEXT:'fb-draw',BOX:'fb-draw'}[type]:'b-'+type;
 const place=type=>{const b=put(type);if(b&&(T[type].constant||T[type].expr))blockDialog(b,true);};
 function newText(){const b=put('TEXT');if(b)textDialog(b,true);}
 function newHfb(){Ui.ask('Hierarchical Function Block','Identifier',P.freeName(cur.prog,'HFB1',cur.page),v=>{const why=!v?'needs a name':P.nameProblem(v);if(why){Ui.toast('The identifier '+why+'.',true);return false;}put('HFB',{ident:v});});}
 function macros(){
  const at=spot||middle();spot=null;let on=null;const box=h('div',{class:'picker tall'}),info=h('div',{class:'about'},h('p',{class:'dim'},'Choose a macro.'));
  const draw=()=>{const mine=App.macros,groups=[...EboPrograms.macros(),...(mine.length?[{name:'User Library',list:mine.map(m=>({...m,mine:true}))}]:[])];box.replaceChildren(...groups.flatMap(g=>[h('div',{class:'pcat'},icon('folder'),g.name),...g.list.map(m=>h('button',{type:'button',class:'prow'+(on?.id===m.id?' on':''),'aria-pressed':String(on?.id===m.id),onclick:()=>{on=m;draw();info.replaceChildren(h('h3',{},m.name),h('p',{},m.about||''),...(m.mine?[h('button',{type:'button',onclick:()=>{App.macros=App.macros.filter(x=>x.id!==m.id);App.save();on=null;draw();info.replaceChildren();}},'Delete This Macro')]:[]));},ondblclick:()=>{on=m;$('dialog').close();insertMacro(m,at);}},icon('fb'),h('b',{},m.name)))]));};draw();
  Ui.dialog({title:'Load Macro',cls:'wide',body:h('div',{class:'macro'},box,info),buttons:[{label:'Open',main:true,run:()=>{if(!on)return false;setTimeout(()=>insertMacro(on,at));}},{label:'Cancel'}],focus:'.picker button'});
 }
 function saveMacro(){const part=P.pick(cur.prog,[...cur.sel]);Ui.ask('Save as Macro','Name','My macro',v=>{if(!v)return false;App.macros=[...App.macros.filter(m=>m.name!==v),{id:'m'+Date.now(),name:v,about:'',part}];App.save();Ui.toast(v+' is in Load Macro, under User Library.');});}
 function constants(){
  const box=h('tbody'),draw=()=>box.replaceChildren(...(cur.prog.consts.length?cur.prog.consts.map(c=>h('tr',{},h('td',{},c.name),h('td',{class:'num'},c.value),h('td',{},c.unit||''),h('td',{},c.desc||''),sim()?null:h('td',{},h('button',{type:'button',class:'plain',onclick:()=>one(c)},'Edit'),' ',h('button',{type:'button',class:'plain',onclick:()=>{const used=cur.prog.blocks.filter(b=>Object.values(b.p).includes(c.name));if(used.length)return Ui.toast(c.name+' is used by '+used.map(P.title).slice(0,3).join(', ')+'.',true);edit(p=>{p.consts=p.consts.filter(x=>x.name!==c.name);});draw();}},'Delete')))):[h('tr',{},h('td',{colspan:'5',class:'dim'},'No constants. Any parameter can use a constant by its name.'))]));
  const one=c=>{const f={name:h('input',{type:'text',value:c?.name||'',maxlength:20}),value:h('input',{type:'text',inputmode:'decimal',value:c?.value??''}),unit:h('input',{type:'text',value:c?.unit||'',maxlength:20}),desc:h('input',{type:'text',value:c?.desc||'',maxlength:120})},error=h('p',{class:'error',role:'alert'});
   Ui.dialog({title:c?'Edit Constant':'New Constant',body:[Ui.field('Identifier',f.name),Ui.field('Value',f.value),Ui.field('Unit',f.unit),Ui.field('Description',f.desc),error],done:()=>setTimeout(constants),buttons:[{label:'OK',main:true,run:()=>{const n=f.name.value.trim(),why=!n?'needs a name':P.nameProblem(n),v=Number(f.value.value);if(why){error.textContent='The identifier '+why+'.';return false;}if(f.value.value.trim()===''||!Number.isFinite(v)){error.textContent='The value needs a number.';return false;}if(cur.prog.consts.some(x=>x!==c&&x.name.toLowerCase()===n.toLowerCase())){error.textContent='There is already a constant with this name.';return false;}
    edit(p=>{const x={name:n,value:v,unit:f.unit.value.trim(),desc:f.desc.value.trim()},k=p.consts.findIndex(q=>q.name===c?.name);if(k<0)p.consts.push(x);else{p.consts[k]=x;for(const b of p.blocks)for(const q of Object.keys(b.p))if(b.p[q]===c.name)b.p[q]=n;}p.consts.sort((a,b)=>a.name<b.name?-1:1);});}},{label:'Cancel'}]});};
  draw();Ui.dialog({title:'Constants Table',cls:'wide',body:h('div',{class:'scrollx'},h('table',{class:'grid'},h('thead',{},h('tr',{},['Identifier','Value','Unit','Description'].map(t=>h('th',{scope:'col'},t)),sim()?null:h('th',{scope:'col'},h('span',{class:'vh'},'Actions')))),box)),buttons:[{label:'Close',main:true},!sim()&&{label:'New…',run:()=>{setTimeout(()=>one(null));}}].filter(Boolean),focus:'button.main'});
 }
 function signals(){
  const all=[...P.externals(cur.prog,'in'),...P.externals(cur.prog,'out'),...P.publics(cur.prog)];
  Ui.dialog({title:'Public Signal Table',cls:'wide',body:h('div',{class:'scrollx'},h('table',{class:'grid'},h('thead',{},h('tr',{},['Identifier','Block','Type','R/W','Unit','Description'].map(t=>h('th',{scope:'col'},t)))),h('tbody',{},all.length?all.map(b=>h('tr',{},h('td',{},b.ident||''),h('td',{},b.type),h('td',{},P.WORD[P.typeOf(cur.prog,b.id)]),h('td',{},b.rw||T[b.type].ext==='in'?'Yes':'No'),h('td',{},b.unit||''),h('td',{},b.desc||''))):h('tr',{},h('td',{colspan:'6',class:'dim'},'No public signals yet.'))))),buttons:[{label:'Close',main:true}]});
 }
 function search(){Ui.ask('Search','Find an identifier, block type or text','',v=>{if(!v)return false;const q=v.toLowerCase(),hit=cur.prog.blocks.filter(b=>[b.ident,b.type,b.desc,b.expr,b.text].some(s=>s?.toLowerCase().includes(q)));if(!hit.length){Ui.toast('“'+v+'” was not found.',true);return false;}const last=search.last===v?search.at+1:0,b=hit[last%hit.length];search.last=v;search.at=last%hit.length;setTimeout(()=>{if(b.page!==cur.page)toPage(b.page);cur.sel=new Set([b.id]);redraw();center([b.id]);Ui.toast((search.at+1)+' of '+hit.length+' for “'+v+'”. Search again for the next one.');});});if(search.last){$('ask').value=search.last;$('ask').select();}}
 function replace(){
  const a=h('input',{type:'text',id:'r-a',maxlength:60}),b=h('input',{type:'text',maxlength:60});
  Ui.dialog({title:'Replace',body:[Ui.field('Find in identifiers and expressions',a),Ui.field('Replace with',b)],buttons:[{label:'Replace All',main:true,run:()=>{const from=a.value,to=b.value;if(!from)return false;let n=0,why='';edit(p=>{for(const x of p.blocks){if(x.ident?.includes(from)){const v=x.ident.split(from).join(to);if(P.nameProblem(v)){why=v;continue;}x.ident=v;n++;}if(x.expr?.includes(from)){x.expr=x.expr.split(from).join(to);n++;}}});Ui.toast(why?'“'+why+'” '+P.nameProblem(why)+'.':n?n+(n===1?' place':' places')+' changed.':'“'+from+'” was not found.',!!why||!n);}},{label:'Cancel'}]});
 }
 function connect(b){
  const outs=P.outputs(cur.prog,b);if(!outs.length)return Ui.toast(P.title(b)+' has no output to connect.',true);
  const from=Ui.pick(outs.map(o=>[o.id,o.name||'Output']),''),to=h('select',{id:'c-to'}),fill=()=>to.replaceChildren(...P.on(cur.prog,cur.page).flatMap(c=>P.inputs(cur.prog,c).filter(i=>!P.linkProblem(cur.prog,b.id,from.value,c.id,i.id)).map(i=>h('option',{value:c.id+'|'+i.id},P.title(c)+(i.id==='in'?'':', '+(i.name||i.id))+(P.wireTo(cur.prog,c.id,i.id)?' (replaces)':'')))));from.onchange=fill;fill();
  if(!to.children.length)return Ui.toast('No input in this diagram takes this signal.',true);
  Ui.dialog({title:'Connect',body:[h('p',{},'From '+P.title(b)),outs.length>1&&Ui.field('Output',from),Ui.field('To input',to)],focus:'#c-to',buttons:[{label:'Connect',main:true,run:()=>{const [id,port]=to.value.split('|');edit(p=>P.link(p,b.id,from.value,id,port));}},{label:'Cancel'}]});
 }
 function clockDialog(){
  const d=new Date(sim()?sim().now:cur.now||App.A.st.clock),two=v=>String(v).padStart(2,'0'),date=h('input',{type:'date',id:'fd',value:d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())}),time=h('input',{type:'time',step:1,value:two(d.getHours())+':'+two(d.getMinutes())+':'+two(d.getSeconds())});
  Ui.dialog({title:'Set Date and Time',body:[h('p',{},'Used by the simulation in this window.'),Ui.field('Date',date),Ui.field('Time',time)],buttons:[{label:'OK',main:true,run:()=>{const v=new Date(date.value+'T'+(time.value||'00:00')).getTime();if(!Number.isFinite(v))return false;cur.now=v;if(sim())sim().now=v;status();}},{label:'Cancel'}]});
 }
 // ---- Menus
 const toggle=(label,key,o={})=>({label,on:!!cur[key],run:()=>{cur[key]=!cur[key];render();App.save();},...o});
 const zooms=()=>[{label:'Zoom In',key:'Ctrl++',run:()=>zoom(cur.zoom*1.25)},{label:'Zoom Out',key:'Ctrl+−',run:()=>zoom(cur.zoom/1.25)},{label:'Normal',key:'Ctrl+0',run:()=>zoom(1)},'-',...[2,3,4].map(n=>({label:'Zoom Out '+n+'00%',run:()=>zoom(1/n)}))];
 const MENUS=[
  ['File',()=>sim()?[{label:'Print',icon:'print',run:()=>print()},'-',{label:'Exit',run:()=>close()}]:[{label:'Save',icon:'save',key:'Ctrl+S',run:save},'-',{label:'Import…',run:importFile},{label:'Export…',run:()=>Ui.download(obj().name+'.json',JSON.stringify({kind:'ebo-function-block',prog:cur.prog},null,1))},'-',{label:'Print',icon:'print',run:()=>print()},'-',{label:'Exit',run:()=>close()}]],
  ['Edit',()=>[{label:'Undo',icon:'undo',key:'Ctrl+Z',off:!cur.past.length,run:undo},'-',{label:'Copy to Clipboard',off:!cur.prog.blocks.length,run:picture},{label:'Copy',icon:'copy',key:'Ctrl+C',off:!cur.sel.size,run:copy},{label:'Paste',icon:'paste',key:'Ctrl+V',off:!clip,run:()=>paste()},{label:'Delete',icon:'delete',key:'Del',off:!cur.sel.size&&!cur.wire,run:removeSel},{label:'Select All',key:'Ctrl+A',run:selectAll},'-',{label:'Search…',key:'Ctrl+F',run:search},{label:'Replace…',key:'Ctrl+H',run:replace},'-',{label:'Center Selection',off:!cur.sel.size,run:()=>center([...cur.sel])},{label:'Unmark All Connections',off:!cur.prog.wires.some(w=>w.mark),run:()=>edit(p=>{for(const w of p.wires)delete w.mark;})}]],
  ['Preferences',()=>[toggle('View Only Public Identifier','onlyPublic'),sim()?toggle('View Signal Values','values'):null,toggle('Show Status Bar','status'),sim()?null:toggle('Orthogonal Connections','ortho'),sim()?null:toggle('Black and White','bw')]],
  ['Options',()=>[sim()?{label:'Edit',run:toEdit}:{label:'Simulate',key:'F5',run:toSim},'-',{label:'Set Date and Time…',run:clockDialog},sim()?{label:'Skip Constants',on:cur.skip,run:()=>{cur.skip=!cur.skip;simbar();}}:null,'-',{label:'Constants Table…',run:constants},{label:'Public Signal Table…',run:signals},'-',toggle('Show HFB Navigation Tree','tree')]],
  ['Zoom',zooms],
  ['Commands',()=>[{label:'Reset',run:reset},{label:'Step',key:'F10',run:stepOne},{label:'Execute n Times…',run:times},'-',{label:'Sampling…',run:sampling}]],
  ['Tools',()=>[{label:'Redraw Screen',run:render}]],
  ['Help',()=>[{label:'Online Help',icon:'help',key:'F1',run:()=>App.help('fbe')},{label:'About Function Block Editor',run:()=>App.about()}]]];
 function emptyMenu(at){
  spot=at;const n=(label,o)=>({label,...o});
  return [n('Simple Block…',{icon:'fb',run:()=>chooser('Simple Block',EboBlocks.simple,place)}),n('Expression Block',{sub:EboBlocks.exprs.map(t=>({label:t.type+'  '+t.name,run:()=>place(t.type)}))}),n('Operator…',{run:()=>chooser('Operator',EboBlocks.ops,place)}),n('Hierarchical Function Block…',{run:newHfb}),cur.page?n('HFB I/O',{sub:['HFAI','HFAO','HFDI','HFDO'].map(t=>({label:t+'  '+T[t].name,run:()=>place(t)}))}):null,'-',n('Comment…',{run:newText}),n('Border',{run:()=>put('BOX')}),'-',n('Load Macro…',{icon:'folder',run:macros}),n('Paste',{icon:'paste',key:'Ctrl+V',off:!clip,run:()=>paste(at)}),cur.page?'-':null,cur.page?n('Compress HFB',{run:()=>toPage(get(cur.page).page)}):null];
 }
 function blockMenu(b){
  const d=T[b.type],many=cur.sel.size>1;
  if(sim())return [d.hfb?{label:'Expand HFB',run:()=>toPage(b.id)}:null,d.pv||d.ext==='in'?{label:'Modify…',run:()=>modify(b)}:null,!d.hfb&&!d.text&&!d.box?{label:'Record',sub:[...Array(LANES).keys()].map(k=>({label:'Recorder '+(k+1)+(sim().trend[k]?'  '+laneName(sim().trend[k]):''),run:()=>record(k,b.id)}))}:null,d.text||d.box?null:'-',{label:'Help on This Block',icon:'help',run:()=>App.help(helpId(b.type))}];
  return [many?null:{label:'Edit…',key:'Enter',off:d.box,run:()=>blockDialog(b)},d.hfb&&!many?{label:'Expand HFB',run:()=>toPage(b.id)}:null,many||!P.outputs(cur.prog,b).length?null:{label:'Connect…',key:'C',run:()=>connect(b)},'-',!many&&!d.ext&&!d.gate&&!d.hfb&&!d.text&&!d.box?{label:'Public',on:!!b.pub,run:()=>{if(!b.pub&&!b.ident)return blockDialog(b);edit(p=>{const c=P.get(p,b.id);c.pub=!c.pub||undefined;});}}:null,!many&&d.pv?{label:'R/W',on:!!b.rw,run:()=>edit(p=>{const c=P.get(p,b.id);c.rw=!c.rw;})}:null,'-',{label:'Copy',icon:'copy',key:'Ctrl+C',run:copy},{label:'Delete',icon:'delete',key:'Del',run:removeSel},'-',{label:'Save as Macro…',run:saveMacro},{label:'Help on This Block',icon:'help',run:()=>App.help(helpId(b.type))}];
 }
 const wireMenu=w=>[{label:'Mark Connection',on:!!w.mark,run:()=>edit(p=>{const x=p.wires.find(q=>q.id===w.id);x.mark=!x.mark||undefined;})},{label:'Color',sub:COLORS.map(([v,l])=>({label:l,on:(w.color||'black')===v,run:()=>edit(p=>{p.wires.find(q=>q.id===w.id).color=v==='black'?undefined:v;})}))},'-',{label:'Delete',icon:'delete',key:'Del',run:removeSel}];
 function selectAll(){cur.sel=new Set(P.on(cur.prog,cur.page).map(b=>b.id));cur.wire=null;redraw();}
 function importFile(){Ui.openFile(v=>{let p;try{p=P.clean(v?.prog||v);}catch(e){return Ui.toast(e.message,true);}edit(q=>{const name=q.name;Object.assign(q,p,{name});});cur.page='';cur.sel=new Set();redraw();Ui.toast('Imported. Save sends it to Server 1.');});}
 // Copies the diagram as a picture, like the real command.
 async function picture(){
  try{const svg=$('fbe-svg').cloneNode(true),live=[...$('fbe-svg').querySelectorAll('*')],copy=[...svg.querySelectorAll('*')];live.forEach((n,k)=>{const c=getComputedStyle(n);for(const q of ['fill','stroke','stroke-width','stroke-dasharray','font-family','font-size','font-weight','font-style','text-anchor'])copy[k].setAttribute(q,c.getPropertyValue(q));});
   const w=view.w+30,hh=view.h+30;svg.setAttribute('viewBox','0 0 '+w+' '+hh);svg.setAttribute('width',w*2);svg.setAttribute('height',hh*2);svg.setAttribute('xmlns','http://www.w3.org/2000/svg');const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));await img.decode();const c=h('canvas',{width:w*2,height:hh*2}),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0);const blob=await new Promise(r=>c.toBlob(r));await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);Ui.toast('The diagram is on the clipboard as a picture.');}catch{Ui.toast('This browser doesn’t let pages copy pictures.',true);}
 }
 // ---- Simulation mode
 function toSim(){
  if(sim())return;const done=P.compile(cur.prog);if(done.errors.length)return errors(done.errors,'The program can’t be simulated yet.');
  if(!P.externals(cur.prog,'in').length&&!done.order.length)return Ui.toast('The diagram has no blocks to simulate.',true);
  const old=cur.kept||{};cur.sim={rt:P.start(P.clone(cur.prog),done),inputs:new Map(P.externals(cur.prog,'in').map(b=>[b.id,old.inputs?.get(b.id)||{v:0,kind:'const',min:0,max:100,period:60}])),trend:(old.trend||Array(LANES).fill(null)).map(t=>t&&P.get(cur.prog,t.id)?{...t,data:[]}:null),now:cur.now||App.A.st.clock,on:false,every:old.every||1,mark:null,dt:(App.A.get(obj().task)?.ms||1000)/1000};
  cur.sel=new Set();cur.wire=null;linkFrom=null;render();
 }
 function toEdit(){stop();cur.kept={inputs:sim().inputs,trend:sim().trend,every:sim().every};cur.sim=null;render();}
 const stop=()=>{clearInterval(timer);timer=0;if(cur?.sim)cur.sim.on=false;};
 function execute(){const s=sim();if(s.on){stop();}else{s.on=true;s.mark=null;timer=setInterval(()=>{if(document.hidden)return;cycle();refresh();},70);}simbar();redraw();}
 const signal=(s,i)=>{if(i.kind==='const')return i.v;const t=s.rt.cycle*s.dt/i.period%1,a=i.min,b=i.max;return i.kind==='sine'?a+(b-a)*(1-Math.cos(t*2*Math.PI))/2:i.kind==='ramp'?a+(b-a)*(t<0.5?t*2:2-t*2):t<0.5?b:a;};
 const about=s=>({dt:s.dt,now:s.now,ext:b=>{const v=signal(s,s.inputs.get(b.id));return b.type==='BI'?v?1:0:v;}});
 const sample=s=>{s.now+=s.dt*1000;if(s.rt.cycle%s.every)return;for(const t of s.trend)if(t){t.data.push(s.rt.val.get(t.id)??0);if(t.data.length>KEEP)t.data.shift();}};
 function cycle(){const s=sim();P.step(s.rt,about(s));sample(s);}
 function stepOne(){
  const s=sim();if(!s)return;if(s.on){stop();}const {rt}=s;let id=null;
  if(!rt.order.length)return;
  do{id=rt.order[rt.at++];P.one(rt,id,about(s));}while(cur.skip&&T[P.get(rt.p,id).type].constant&&rt.at<rt.order.length);
  if(rt.at>=rt.order.length){P.finish(rt);sample(s);}
  s.mark=id;simbar();redraw();refresh();
 }
 function reset(){const s=sim();stop();s.rt=P.start(s.rt.p,{errors:[],order:s.rt.order,info:s.rt.info});s.mark=null;for(const t of s.trend)if(t)t.data=[];simbar();redraw();refresh();}
 const times=()=>Ui.ask('Execute n Times','Number of cycles',String(times.n||10),v=>{const n=Math.trunc(+v);if(!(n>0&&n<=20000)){Ui.toast('Type a number from 1 to 20000.',true);return false;}times.n=n;stop();sim().mark=null;for(let k=0;k<n;k++)cycle();simbar();redraw();refresh();});
 const sampling=()=>Ui.ask('Sampling','Record a value every … cycles',String(sim().every),v=>{const n=Math.trunc(+v);if(!(n>0&&n<=1000)){Ui.toast('Type a number from 1 to 1000.',true);return false;}sim().every=n;for(const t of sim().trend)if(t)t.data=[];refresh();});
 function inputDialog(b){
  const s=sim(),i=s.inputs.get(b.id),bin=b.type==='BI',v=bin?Ui.pick([[0,'0'],[1,'1']],i.v?1:0):h('input',{type:'text',inputmode:'decimal',value:i.v}),kind=Ui.pick(bin?[['const','Constant'],['square','Square wave']]:[['const','Constant'],['sine','Sine wave'],['ramp','Up and down'],['square','Square wave']],i.kind,()=>paint()),num=x=>h('input',{type:'text',inputmode:'decimal',value:x}),lo=num(i.min),hi=num(i.max),per=num(i.period),A=Ui.field('Value',v),B=h('div',{class:'cols'},bin?null:Ui.field('Lowest',lo),bin?null:Ui.field('Highest',hi),Ui.field('Period (s)',per)),paint=()=>{A.hidden=kind.value!=='const';B.hidden=kind.value==='const';};paint();
  Ui.dialog({title:'Input: '+b.ident,body:[Ui.field('Signal',kind),A,B],focus:i.kind==='const'?(bin?'label:nth-child(2) select':'label:nth-child(2) input'):'select',buttons:[{label:'OK',main:true,run:()=>{const n=[bin?+v.value:+v.value,+lo.value,+hi.value,+per.value];if(n.some(x=>!Number.isFinite(x))||n[3]<=0){Ui.toast('Use numbers, and a period above 0.',true);return false;}Object.assign(i,{kind:kind.value,v:n[0],min:bin?0:n[1],max:bin?1:n[2],period:n[3]});inputs();}},{label:'Cancel'}]});
 }
 function modify(b){if(T[b.type].ext==='in')return inputDialog(b);const s=sim();Ui.ask('Modify: '+(b.ident||b.type),'Value',P.show(s.rt.val.get(b.id)??P.param(s.rt.p,b,T[b.type].params[0]),P.typeOf(s.rt.p,b.id),6),v=>{if(v===''||!Number.isFinite(+v)){Ui.toast('Type a number.',true);return false;}P.write(s.rt,b.id,+v);refresh();});}
 const laneName=t=>{const b=P.get(cur.sim.rt.p,t.id);return b.ident||b.type;};
 const record=(k,id)=>{sim().trend[k]={id,data:[],min:'',max:''};trend();};
 function laneMenu(k){const s=sim(),t=s.trend[k],can=P.on(s.rt.p,cur.page).filter(b=>!T[b.type].text&&!T[b.type].box&&!T[b.type].hfb&&!T[b.type].constant);return [{head:'Recorder '+(k+1)},{label:'Record',sub:can.map(b=>({label:(b.ident||b.type)+(b.ident?'  '+b.type:''),on:t?.id===b.id,run:()=>record(k,b.id)}))},{label:'Scale…',off:!t,run:()=>laneScale(k)},{label:'Clear',off:!t,run:()=>{t.data=[];refresh();}},{label:'Stop Recording',off:!t,run:()=>{s.trend[k]=null;trend();}}];}
 function laneScale(k){const t=sim().trend[k],lo=h('input',{type:'text',inputmode:'decimal',value:t.min}),hi=h('input',{type:'text',inputmode:'decimal',value:t.max});Ui.dialog({title:'Scale: '+laneName(t),body:[h('p',{},'Leave both empty to follow the signal.'),h('div',{class:'cols'},Ui.field('Lowest',lo),Ui.field('Highest',hi))],buttons:[{label:'OK',main:true,run:()=>{const a=lo.value.trim(),b=hi.value.trim();if((a!==''||b!=='')&&!(a!==''&&b!==''&&+a<+b)){Ui.toast('The highest value must be above the lowest.',true);return false;}t.min=a===''?'':+a;t.max=b===''?'':+b;refresh();}},{label:'Cancel'}]});}
 function simbar(){const s=sim(),bar=$('fbe-simbar');bar.hidden=!s;if(!s)return;const b=$('fbe-exec');b.classList.toggle('down',s.on);b.setAttribute('aria-pressed',String(s.on));const c=$('fbe-skip');c.classList.toggle('down',!!cur.skip);c.setAttribute('aria-pressed',String(!!cur.skip));$('fbe-cycle').textContent=s.rt.cycle;}
 function inputs(){
  const box=$('fbe-inputs'),s=sim();box.hidden=!s;if(!s)return;
  box.replaceChildren(...P.externals(s.rt.p,'in').map(b=>{const i=s.inputs.get(b.id),bin=b.type==='BI',on=bin&&i.kind==='const'&&i.v;return h('button',{type:'button',class:'inp'+(on?' down':''),'aria-pressed':bin?String(!!on):undefined,title:b.ident+(b.desc?': '+b.desc:'')+(bin?'. Click to switch it, right-click for more.':'. Click to set it.'),'data-in':b.id,onclick:()=>{if(Ui.justHeld())return;if(!bin||i.kind!=='const')return inputDialog(b);i.v=i.v?0:1;inputs();$('fbe-inputs').querySelector('[data-in="'+b.id+'"]')?.focus();}},symbol(bin,on),h('span',{},b.ident));}));
 }
 // A switch for a binary input, a variable resistor for an analog one.
 const symbol=(bin,on)=>{const {el}=Draw;return el('svg',{viewBox:'0 0 40 18','aria-hidden':'true'},el('path',{d:'M3 9h2M5 9v5M2.5 14h5M3.5 16h3'+(bin?on?'M5 9H15M25 9H37M15 9H25':'M5 9H15M25 9H37M15 9L24 3':'M5 9H13M27 9H37M13 6h14v6H13zM14 16 27 2M27 2l-4 .8M27 2l-1 4')}),bin?el('path',{class:'dotty',d:'M14 9a1 1 0 1 0 2 0 1 1 0 1 0-2 0M24 9a1 1 0 1 0 2 0 1 1 0 1 0-2 0'}):null);};
 function trend(){
  const s=sim(),box=$('fbe-trend');box.hidden=$('fbe-split').hidden=!s;if(!s)return;
  $('fbe-boxes').replaceChildren(...s.trend.map((t,k)=>h('button',{type:'button',class:'rec t'+(k+1),'data-lane':k,title:t?laneName(t)+'. Click to modify, right-click for the recording settings.':'Recorder '+(k+1)+' is empty. Right-click to choose a signal.',onclick:e=>{if(Ui.justHeld())return;const b=t&&P.get(s.rt.p,t.id);if(b&&(T[b.type].pv||T[b.type].ext==='in'))modify(b);else if(t)laneScale(k);else{const r=e.currentTarget.getBoundingClientRect();Ui.menu(r.left,r.bottom,laneMenu(k),e.currentTarget);}}},h('span',{},t?laneName(t):''),h('b',{},''))));refresh();
 }
 function lanes(){
  const s=sim(),svg=$('fbe-lanes');if(!s)return;const {el}=Draw,W=Math.max(80,svg.clientWidth),H=Math.max(24,svg.clientHeight/LANES);svg.setAttribute('viewBox','0 0 '+W+' '+Math.round(H*LANES));
  svg.replaceChildren(...s.trend.flatMap((t,k)=>{
   const y=k*H,base=el('path',{class:'dash',d:`M12 ${y+H-8}H${W}`});if(!t||!t.data.length)return [base];
   let a=t.min,b=t.max;if(a===''){a=Math.min(...t.data);b=Math.max(...t.data);if(a===b){a-=a===0?0:Math.abs(a)*0.1;b+=b===0?1:Math.abs(b)*0.1;}}
   const x=n=>14+n*(W-16)/(KEEP-1),v=q=>y+H-8-(Math.max(a,Math.min(b,q))-a)/((b-a)||1)*(H-24),type=P.typeOf(s.rt.p,t.id),step=type!=='R';let d='';t.data.forEach((q,n)=>{d+=(n?step?`H${x(n).toFixed(1)}V`:'L'+x(n).toFixed(1)+' ':'M'+x(n).toFixed(1)+' ')+v(q).toFixed(1);});
   return [base,el('path',{class:'curve t'+(k+1),d}),el('text',{class:'scale',x:16,y:y+10},P.show(b,'R')),el('text',{class:'scale',x:16,y:y+H-11},P.show(a,'R'))];
  }),el('path',{class:'axis',d:`M12 4V${LANES*H-8}`}));
 }
 // What changes with every cycle: values in the blocks, the counter and the recorders.
 function refresh(){
  const s=sim();if(!s)return;$('fbe-cycle').textContent=s.rt.cycle;redraw();lanes();
  $('fbe-boxes').querySelectorAll('[data-lane]').forEach((b,k)=>{const t=s.trend[k];b.lastChild.textContent=t?P.show(s.rt.val.get(t.id),P.typeOf(s.rt.p,t.id)):'';});
 }
 // ---- Drawing
 function redraw(quick){
  if(!cur)return;const s=sim(),p=s?s.rt.p:cur.prog;let mark=s?.mark;if(mark){let b=P.get(p,mark),n=0;while(b&&b.page!==cur.page&&n++<20)b=P.get(p,b.page);mark=b?.id;}
  view=Draw.draw($('fbe-svg'),p,cur.page,{mode:s?'sim':'edit',sel:cur.sel,wire:cur.wire,ortho:cur.ortho,onlyPublic:cur.onlyPublic,quick,now:mark,val:s&&cur.values?id=>s.rt.val.get(id):undefined});
  for(const w of p.wires)if(w.mark)$('fbe-svg').querySelector('[data-wire="'+w.id+'"]')?.classList.add('mark');
  $('fbe-svg').classList.toggle('bw',cur.bw);size();
 }
 function size(){const s=$('fbe-scroll'),z=scale(),svg=$('fbe-svg'),w=Math.max(view.w+200,s.clientWidth/z),hh=Math.max(view.h+160,s.clientHeight/z);svg.setAttribute('width',Math.floor(w*z));svg.setAttribute('height',Math.floor(hh*z));svg.setAttribute('viewBox','0 0 '+Math.floor(w*z)/z+' '+Math.floor(hh*z)/z);}
 function title(){if(!cur)return;const o=obj();$('fbe-title').textContent=o.name+(cur.page?' / '+get(cur.page).ident:'')+' - Building Operation Function Block Editor'+(cur.dirty?' *':'');App.windows();}
 function status(){$('fbe-status').hidden=!cur.status;const s=sim();$('fbe-date').textContent=s?new Date(s.now).toLocaleString('en-US',{dateStyle:'short',timeStyle:'medium'}):'';$('fbe-count').textContent=s?'':P.on(cur.prog,cur.page).filter(b=>!T[b.type].text&&!T[b.type].box).length+' blocks';}
 function tree(){
  const box=$('fbe-tree');box.hidden=!cur.tree;if(!cur.tree)return;const p=cur.sim?.rt.p||cur.prog,rows=[],walk=(page,level)=>{for(const b of P.on(p,page).filter(b=>T[b.type].hfb).sort((a,b)=>a.ident<b.ident?-1:1)){rows.push([b.id,b.ident,level]);walk(b.id,level+1);}};rows.push(['',obj().name,0]);walk('',1);
  box.replaceChildren(h('h3',{},'HFB Navigation Tree'),...rows.map(([id,name,level])=>{const b=h('button',{type:'button','aria-current':id===cur.page?'true':undefined,class:'l'+Math.min(level,6),onclick:()=>toPage(id)},icon(level?'page':'fb'),name);return b;}));
 }
 function render(){if(!cur)return;const s=sim();$('win-fbe').classList.toggle('sim',!!s);Ui.menubar($('fbe-menu'),MENUS.filter(([n])=>s?n!=='Edit':n!=='Commands'));title();simbar();inputs();trend();tree();redraw();lanes();status();$('fbe-svg').setAttribute('aria-label',(s?'Simulation of ':'Diagram of ')+obj().name);}
 // ---- Mouse, touch and keyboard
 const point=e=>{const r=$('fbe-svg').getBoundingClientRect(),z=scale();return [(e.clientX-r.left)/z,(e.clientY-r.top)/z];};
 const hitIn=(e)=>{const n=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.dataset?.in!==undefined&&x.closest('#fbe-svg'));if(n)return [n.closest('[data-id]').dataset.id,n.dataset.in];const [x,y]=point(e);let best=null,far=14;for(const [id,g]of view.geo){const b=get(id);for(const i of g.ins){const d=Math.hypot(b.x+i.x-x,b.y+i.y-y);if(d<far){far=d;best=[id,i.id];}}}return best;};
 const joinTo=(to)=>{const f=linkFrom;linkFrom=null;$('fbe-rubber').hidden=true;if(to)edit(p=>P.link(p,f[0],f[1],to[0],to[1]));redraw();};
 function rubber(e){const [x,y]=point(e),b=get(linkFrom[0]),o=view.geo.get(linkFrom[0]).outs.find(q=>q.id===linkFrom[1]),z=scale(),s=$('fbe-rubber');s.hidden=false;s.setAttribute('width',$('fbe-svg').getAttribute('width'));s.setAttribute('height',$('fbe-svg').getAttribute('height'));s.firstChild.setAttribute('d',`M${(b.x+o.x)*z} ${(b.y+o.y)*z}L${x*z} ${y*z}`);const to=hitIn(e),why=to&&P.linkProblem(cur.prog,linkFrom[0],linkFrom[1],to[0],to[1]);s.setAttribute('class',to?why?'no':'yes':'');}
 function down(e){
  if(!cur||e.button>1)return;$('fbe-svg').focus({preventScroll:true});const t=e.target,out=t.dataset?.out,g=t.closest('[data-id]'),w=t.closest('[data-wire]');
  if(e.button===1||(!g&&!w&&e.pointerType==='touch'&&!linkFrom)){e.preventDefault();const s=$('fbe-scroll'),x=s.scrollLeft+e.clientX,y=s.scrollTop+e.clientY;let moved=false;Ui.track(e,m=>{if(Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)>4)moved=true;s.scrollTo(x-m.clientX,y-m.clientY);},()=>{if(!moved&&!Ui.justHeld()){cur.sel=new Set();cur.wire=null;redraw();}});return;}
  if(sim()){cur.sel=new Set(g?[g.dataset.id]:[]);redraw();return;}
  if(linkFrom){e.preventDefault();return joinTo(hitIn(e));}
  if(out!==undefined){e.preventDefault();linkFrom=[g.dataset.id,out];rubber(e);let moved=false;Ui.track(e,m=>{if(Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)>6)moved=true;if(linkFrom)rubber(m);},m=>{if(!linkFrom||!moved)return;joinTo(hitIn(m));});return;}
  const grip=t.dataset?.grip;
  if(grip){const was=JSON.stringify(cur.prog),b=get(grip),[x0,y0]=point(e),w0=b.w,h0=b.h;Ui.track(e,m=>{const [x,y]=point(m);b.w=Math.max(30,snap(w0+x-x0));b.h=Math.max(30,snap(h0+y-y0));redraw(true);},()=>commit(was));return;}
  if(g){
   const id=g.dataset.id;cur.wire=null;if(e.ctrlKey||e.metaKey||e.shiftKey){cur.sel.has(id)?cur.sel.delete(id):cur.sel.add(id);redraw();return;}
   if(!cur.sel.has(id))cur.sel=new Set([id]);redraw();
   const [x0,y0]=point(e),was=JSON.stringify(cur.prog),from=chosen().map(b=>[b.id,b.x,b.y]),left=Math.min(...from.map(f=>f[1])),top=Math.min(...from.map(f=>f[2]));let moved=false;
   Ui.track(e,m=>{if(Ui.justHeld())return;const [x,y]=point(m);if(!moved&&Math.hypot(x-x0,y-y0)<4)return;moved=true;const dx=Math.max(-left,Draw.five(x-x0)),dy=Math.max(-top,Draw.five(y-y0));for(const [i,bx,by]of from){const b=get(i);if(b){b.x=bx+dx;b.y=by+dy;}}redraw(true);edge(m);},()=>{if(moved)commit(was);});return;
  }
  if(w){cur.wire=w.dataset.wire;cur.sel=new Set();redraw();return;}
  const [x0,y0]=point(e),keepSel=e.shiftKey||e.ctrlKey?new Set(cur.sel):new Set(),f=$('fbe-frame'),z=scale();cur.sel=keepSel;cur.wire=null;redraw();
  Ui.track(e,m=>{const [x,y]=point(m),a=Math.min(x,x0),b=Math.min(y,y0),ww=Math.abs(x-x0),hh=Math.abs(y-y0);f.hidden=false;f.style.left=a*z+'px';f.style.top=b*z+'px';f.style.width=ww*z+'px';f.style.height=hh*z+'px';cur.sel=new Set(keepSel);for(const [id,g]of view.geo){const q=get(id);if(q&&q.x<a+ww&&q.x+g.w>a&&q.y<b+hh&&q.y+g.h>b&&(!T[q.type].box||(q.x>=a&&q.y>=b&&q.x+g.w<=a+ww&&q.y+g.h<=b+hh)))cur.sel.add(id);}edge(m);},()=>{f.hidden=true;redraw();});
 }
 const commit=was=>{if(JSON.stringify(cur.prog)===was)return redraw();cur.past.push(was);cur.next=[];touched();};
 function edge(e){const s=$('fbe-scroll'),r=s.getBoundingClientRect(),n=22;if(e.clientX>r.right-n)s.scrollLeft+=10;else if(e.clientX<r.left+n)s.scrollLeft-=10;if(e.clientY>r.bottom-n)s.scrollTop+=10;else if(e.clientY<r.top+n)s.scrollTop-=10;}
 function context(x,y,target){
  const fake={clientX:x,clientY:y},g=target.closest?.('[data-id]'),w=target.closest?.('[data-wire]');linkFrom=null;$('fbe-rubber').hidden=true;
  if(g){const id=g.dataset.id;if(!cur.sel.has(id)){cur.sel=new Set([id]);}cur.wire=null;redraw();return Ui.menu(x,y,blockMenu(get(id)),$('fbe-svg'));}
  if(sim())return Ui.menu(x,y,[cur.page?{label:'Compress HFB',run:()=>toPage(get(cur.page).page)}:null,{label:'Edit',run:toEdit}],$('fbe-svg'));
  if(w){cur.wire=w.dataset.wire;cur.sel=new Set();redraw();return Ui.menu(x,y,wireMenu(cur.prog.wires.find(q=>q.id===cur.wire)),$('fbe-svg'));}
  Ui.menu(x,y,emptyMenu(point(fake)),$('fbe-svg'));
 }
 function double(id){const b=get(id);if(!b||$('dialog').open)return;if(T[b.type].hfb)return toPage(b.id);if(sim()){if(T[b.type].pv||T[b.type].ext==='in')modify(b);return;}blockDialog(b);}
 function keys(e){
  if(App.win!=='fbe'||!cur||$('dialog').open||!$('menu').hidden||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;const mod=e.ctrlKey||e.metaKey,k=e.key.toLowerCase(),on=e.target===$('fbe-svg')||e.target===document.body,run=f=>{e.preventDefault();f();};
  if(mod&&k==='s'&&!sim())return run(save);if(mod&&(k==='='||k==='+'))return run(()=>zoom(cur.zoom*1.25));if(mod&&k==='-')return run(()=>zoom(cur.zoom/1.25));if(mod&&k==='0')return run(()=>zoom(1));
  if(e.key==='F5')return run(()=>sim()?toEdit():toSim());if(sim()){if(e.key==='F10')run(stepOne);return;}
  if(mod&&k==='z')return run(e.shiftKey?redo:undo);if(mod&&k==='y')return run(redo);if(mod&&k==='f')return run(search);if(mod&&k==='h')return run(replace);if(!on)return;
  if(mod&&k==='c')return run(copy);if(mod&&k==='x')return run(()=>{copy();removeSel();});if(mod&&k==='v')return run(()=>paste());if(mod&&k==='a')return run(selectAll);
  if(e.key==='Delete'||e.key==='Backspace')return run(removeSel);if(e.key==='Escape'){linkFrom=null;$('fbe-rubber').hidden=true;cur.sel=new Set();cur.wire=null;return redraw();}
  const one=cur.sel.size===1?chosen()[0]:null;if(e.key==='Enter'&&one)return run(()=>T[one.type].hfb?toPage(one.id):blockDialog(one));if(k==='c'&&one&&!mod)return run(()=>connect(one));
  const d={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k];
  if(d&&(mod||!cur.sel.size))return run(()=>{const all=P.on(cur.prog,cur.page).filter(b=>!T[b.type].text&&!T[b.type].box),from=chosen()[0];if(!all.length)return;let best=from?null:all[0],far=1e9;if(from)for(const b of all){const x=b.x-from.x,y=b.y-from.y,f=x*d[0]+y*d[1],s=Math.abs(x*d[1])+Math.abs(y*d[0]);if(b!==from&&f>0&&f+s*2<far){far=f+s*2;best=b;}}if(best){cur.sel=new Set([best.id]);redraw();center([best.id]);$('fbe-say').textContent=P.title(best);}});
  if(d&&cur.sel.size)return run(()=>nudge(d[0]*(e.shiftKey?20:5),d[1]*(e.shiftKey?20:5)));
  if(e.key==='ContextMenu'||(e.key==='F10'&&e.shiftKey))return run(()=>{const s=$('fbe-svg').getBoundingClientRect(),b=chosen()[0],z=scale(),sc=$('fbe-scroll').getBoundingClientRect(),x=b?s.left+(b.x+20)*z:sc.left+sc.width/3,y=b?s.top+(b.y+20)*z:sc.top+sc.height/3;if(b)Ui.menu(x,y,blockMenu(b),$('fbe-svg'));else Ui.menu(x,y,emptyMenu([(x-s.left)/z,(y-s.top)/z]),$('fbe-svg'));});
 }
 function build(){
  const btn=(id,label,run)=>h('button',{type:'button',id,class:'raised','aria-pressed':'false',onclick:run},label);
  $('win-fbe').append(h('div',{class:'wbar'},icon('fb'),h('h2',{id:'fbe-title'}),h('button',{type:'button',class:'x','aria-label':'Close the editor',title:'Close',onclick:()=>close()},icon('close'))),h('nav',{id:'fbe-menu',class:'mbar','aria-label':'Function Block Editor menu'}),
   h('div',{id:'fbe-simbar',hidden:true},btn('fbe-exec','Execute',execute),btn('fbe-step','Step',stepOne),btn('fbe-skip','Skip Const',()=>{cur.skip=!cur.skip;simbar();}),h('span',{class:'sunk'},'OFFLINE'),h('span',{class:'cyc'},h('b',{},'Cycle:'),h('span',{class:'sunk',id:'fbe-cycle'},'0'),h('button',{type:'button',class:'rst',title:'Reset the cycle counter',onclick:()=>{sim().rt.cycle=0;refresh();}},h('i',{}),'RST'))),
   h('div',{id:'fbe-main'},h('div',{id:'fbe-tree',hidden:true}),h('div',{id:'fbe-inputs',hidden:true,role:'group','aria-label':'Inputs'}),h('div',{id:'fbe-scroll',tabindex:'-1'},h('div',{id:'fbe-canvas'},Draw.el('svg',{id:'fbe-svg',tabindex:'0',role:'application'}),h('div',{id:'fbe-frame',hidden:true}))),h('div',{class:'split',id:'fbe-split',role:'separator','aria-orientation':'vertical','aria-label':'Resize the recorders',tabindex:'0',hidden:true}),h('div',{id:'fbe-trend',hidden:true,role:'group','aria-label':'Recorders'},h('div',{id:'fbe-boxes'}))),
   h('div',{id:'fbe-status',class:'sbar'},h('span',{},'Press F1 for help'),h('span',{class:'cell',id:'fbe-date'}),h('span',{class:'cell',id:'fbe-count'}),h('span',{class:'cell',id:'fbe-pos'},'0, 0')),h('div',{id:'fbe-say',class:'vh','aria-live':'polite'}));
  const line=Draw.el('svg',{id:'fbe-rubber','aria-hidden':'true'},Draw.el('path'));line.hidden=true;$('fbe-canvas').append(line);$('fbe-trend').append(Draw.el('svg',{id:'fbe-lanes',viewBox:'0 0 600 600','aria-hidden':'true'}));
  const svg=$('fbe-svg');svg.addEventListener('pointerdown',down);Ui.double(svg,t=>t.dataset?.out!==undefined||t.dataset?.grip?'':t.closest('[data-id]')?.dataset.id,double);svg.addEventListener('pointermove',e=>{const [x,y]=point(e);$('fbe-pos').textContent=Math.max(0,Math.round(x))+', '+Math.max(0,Math.round(y));if(linkFrom)rubber(e);});
  Ui.context(svg,context);Ui.context($('fbe-inputs'),(x,y,t)=>{const b=t.closest('[data-in]');if(b)inputDialog(P.get(sim().rt.p,b.dataset.in));});Ui.context($('fbe-boxes'),(x,y,t)=>{const b=t.closest('[data-lane]');if(b)Ui.menu(x,y,laneMenu(+b.dataset.lane),b);});
  $('fbe-scroll').addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();const r=$('fbe-scroll').getBoundingClientRect();zoom(cur.zoom*(e.deltaY<0?1.1:1/1.1),[e.clientX-r.left,e.clientY-r.top]);},{passive:false});
  Ui.splitter($('fbe-split'),'--trend',{min:140,max:()=>$('fbe-main').clientWidth-240,sign:-1,done:()=>size()});
  new ResizeObserver(()=>{if(cur&&App.win==='fbe'&&view)size();}).observe($('fbe-scroll'));addEventListener('keydown',keys);
 }
 const drafts=()=>list.map(e=>({id:e.id,prog:e.dirty?e.prog:undefined,zoom:e.zoom,ortho:e.ortho,bw:e.bw,onlyPublic:e.onlyPublic,tree:e.tree}));
 function restore(saved){for(const d of saved||[]){const o=App.A.get(d?.id);if(o?.kind!=='fb')continue;let prog=null;try{prog=d.prog?P.clean(d.prog):null;}catch{/* a broken draft falls back to the saved program */}list.push({id:o.id,prog:prog||P.clone(o.prog),page:'',sel:new Set(),wire:null,scroll:{},past:[],next:[],dirty:!!prog,sim:null,ortho:d.ortho!==false,bw:!!d.bw,onlyPublic:!!d.onlyPublic,tree:!!d.tree,values:true,status:true,zoom:Math.max(0.2,Math.min(3,+d.zoom||1))});}}
 return {build,open,show,close,drop,render,redraw,save,drafts,restore,insertMacro,useExample,helpId,get list(){return list;},get cur(){return cur;},renamed:()=>{if(cur)title();}};
})();

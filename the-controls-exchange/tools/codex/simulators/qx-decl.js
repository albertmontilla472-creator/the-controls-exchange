// Declarations as a table, and the table with the values of an object while online. The watch lists use the same rows.
const QxDecl=(()=>{
 const {h,on}=Wb,{S}=QxState,{pic}=QxIcons,O=QxOnline,A=QxAssist,X=QxTypes,up=s=>String(s).toUpperCase();let ui=null;const attach=x=>{ui=x;};
 const KIND={input:'VAR_INPUT',output:'VAR_OUTPUT',inout:'VAR_IN_OUT',temp:'VAR_TEMP',stat:'VAR_STAT',global:'VAR_GLOBAL',local:'VAR'},ART={input:'vin',output:'vout',inout:'vio'};
 const where=v=>v.addr?'%'+v.addr.area+(v.addr.size==='X'?'X':v.addr.size)+v.addr.at:'';
 // ---- Offline ----
 function table(o){
  const el=h('div',{class:'dt-box'}),bar=h('div',{class:'dt-bar'}),box=h('div',{class:'scroll'});el.append(bar,box);let at=-1;
  const LINE=/^(\s*)([A-Za-z_]\w*)\s*(?:AT\s+(%\S+)\s*)?:\s*([^;:=]+?(?::=.*?)?)\s*;[ \t]*(?:\/\/\s*(.*))?$/;
  const rows=()=>(QxParse.decl(o.decl).vars||[]).filter(v=>v.kind!=='ret');
  const plain=v=>{const l=o.decl.split('\n')[v.row-1]||'',m=LINE.exec(l);return m&&up(m[2])===v.key?m:null;};
  async function edit(v){const m=plain(v);if(!m){Wb.toast('Change this declaration in the text view.',true);return;}
   const [,ty,ini='']=/^(.*?)\s*(?::=\s*(.*))?$/.exec(m[4]),f=(t,max=200)=>{const i=h('input',{type:'text',maxlength:max,autocomplete:'off',spellcheck:'false'});i.value=t;return i;},nm=f(v.name,60),t=f(ty,120),i=f(ini),ad=f(m[3]||'',20),note=f(m[5]||'');
   const ok=await Wb.dialog({title:'Edit Declaration',wide:'mid',focus:nm,body:[Wb.lines(Wb.line('Scope:',KIND[v.kind]||'VAR'),Wb.line('Name:',nm),Wb.line('Type:',t,h('button',{type:'button',class:'dots','aria-label':'Choose a type',onclick:async()=>{const r=await A.assistant({o,want:'type'});if(r)t.value=r.text;}},'>')),Wb.line('Initialization:',i),Wb.line('Address:',ad),Wb.line('Comment:',note))],buttons:[['OK',()=>{const l=nm.value.trim()+(ad.value.trim()?' AT '+ad.value.trim():'')+' : '+t.value.trim()+(i.value.trim()?' := '+i.value.trim():'')+';',d=QxParse.decl('VAR\n'+l+'\nEND_VAR');if(d.errs.length||d.vars.length!==1){Wb.toast(d.errs[0]?.text||'Check the entries.',true);return undefined;}return {l:m[1]+l+(note.value.trim()?' // '+note.value.trim():'')};}],['Cancel',null]]});
   if(ok)QxState.change(()=>{const r=o.decl.split('\n');r[v.row-1]=ok.l;o.decl=r.join('\n');});}
  const drop=v=>{if(!plain(v))return Wb.toast('Change this declaration in the text view.',true);QxState.change(()=>{const r=o.decl.split('\n');r.splice(v.row-1,1);o.decl=r.join('\n');});};
  const move=(v,d)=>{const r=o.decl.split('\n'),i=v.row-1,j=i+d;if(!LINE.test(r[j]||''))return;QxState.change(()=>{[r[i],r[j]]=[r[j],r[i]];o.decl=r.join('\n');});at+=d;paint();};
  function paint(){
   const vs=rows(),off=S.online,cur=()=>vs[at],b=(label,icon,run,dis)=>h('button',{type:'button',class:'tool','aria-label':label,title:label,disabled:off||!!dis,onclick:run},pic(icon));if(at>=vs.length)at=vs.length-1;
   bar.replaceChildren(b('Insert','plus',()=>A.autoDeclare(o)),b('Edit','edit',()=>edit(cur()),at<0),b('Move up','up',()=>move(cur(),-1),at<0),b('Move down','down',()=>move(cur(),1),at<0),b('Delete','delete',()=>drop(cur()),at<0));
   box.replaceChildren(h('table',{class:'grid'},h('thead',{},h('tr',{},['','Scope','Name','Address','Data type','Initialization','Comment','Attributes'].map((t,i)=>h('th',{scope:i?'col':null},t)))),h('tbody',{},vs.map((v,i)=>h('tr',{tabindex:i===Math.max(0,at)?0:-1,'aria-selected':String(i===at),onclick:()=>{at=i;paint();},ondblclick:()=>edit(v),onkeydown:e=>{const d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();at=Math.max(0,Math.min(vs.length-1,i+d));paint();box.querySelectorAll('tbody tr')[at].focus();}else if(e.key==='Enter'){e.preventDefault();edit(v);}else if(e.key==='Delete'&&!off){e.preventDefault();at=i;drop(v);}}},
    h('td',{class:'n'},String(i+1)),h('td',{},h('span',{class:'cell'},pic(ART[v.kind]||'v'),(KIND[v.kind]||'VAR')+(v.constant?' CONSTANT':v.persistent?' PERSISTENT':v.retain?' RETAIN':''))),h('td',{},v.name),h('td',{},where(v)),h('td',{},typeText(v)),h('td',{},initText(v)),h('td',{},v.note||''),h('td',{},''))))));
   if(!vs.length)box.append(h('p',{class:'dim pad'},'No variables yet.'));
  }
  const source=v=>{const l=o.decl.split('\n')[v.row-1]||'';return LINE.exec(l);};
  const typeText=v=>{const m=source(v);return m?m[4].replace(/\s*:=.*$/,''):'';},initText=v=>{const m=source(v);return m&&/:=/.test(m[4])?m[4].replace(/^.*?:=\s*/,''):'';};
  return {el,paint,tick(){}};
 }
 // ---- Rows with values ----
 // roots(): [{path, n, note, addr, name, art, bad}]. Structures, blocks and arrays open like a tree.
 function values(roots,{cols=['Expression','Type','Value','Prepared value','Address','Comment'],edit=null,open=new Set(),label='Values',menuFor=null}={}){
  const box=h('div',{class:'scroll vals',role:'region','aria-label':label,tabindex:0}),E={el:box,at:-1};let list=[],key='';
  const kids=r=>{const t=r.n?.t;if(!t)return [];const sub=(name,p,note,art)=>{const n=O.node(p);return {name,path:p,n,note,art:art||'v'};};if(t.kind==='struct')return t.fields.map(f=>sub(f.name,r.path+'.'+f.name,f.note));if(t.kind==='fb'){const D=t.def;O.app().kit.prepare(D);const all=[];for(let d=D;d;d=d.base)all.unshift(...(d.vars||[]));return [...new Map(all.filter(v=>v.kind!=='temp'&&v.kind!=='ret'&&!(D.native&&v.kind==='local'&&!v.note&&false)).map(v=>[v.key,v])).values()].map(v=>sub(v.name,r.path+'.'+v.name,v.note,ART[v.kind]));}if(t.kind==='array'){const [lo,hi]=t.dims[0],out=[];if(t.dims.length===1)for(let i=lo;i<=Math.min(hi,lo+199);i++)out.push(sub('['+i+']',r.path+'['+i+']',''));else for(let i=lo;i<=Math.min(hi,lo+30);i++)for(let j=t.dims[1][0];j<=Math.min(t.dims[1][1],t.dims[1][0]+30);j++)out.push(sub('['+i+','+j+']',r.path+'['+i+','+j+']',''));return out;}return [];};
  const has=n=>n?.t&&['struct','fb','array'].includes(n.t.kind);
  function flat(){const out=[];const go=(rs,d)=>{for(const r of rs){out.push({...r,d});if(has(r.n)&&open.has(r.path)&&d<9)go(kids(r),d+1);}};go(roots(),0);return out;}
  const COL={
   Expression:(r)=>{const x=has(r.n)&&!r.bad,b=x?h('button',{type:'button',class:'tw','aria-expanded':String(open.has(r.path)),'aria-label':(open.has(r.path)?'Close ':'Open ')+r.name,onclick:e=>{e.stopPropagation();if(open.has(r.path))open.delete(r.path);else open.add(r.path);paint(true);}}):h('span',{class:'tw'}),c=h('td',{},h('span',{class:'cell'},b,pic(r.art||'v'),r.d||!edit?h('span',{},r.name):h('span',{class:'ex'},r.name)));c.firstChild.style.paddingLeft=(r.d*15)+'px';return c;},
   Application:()=>h('td',{},'Device.Application'),Type:r=>h('td',{class:r.bad?'bad-text':''},r.bad||r.n?.t?.name||''),
   Value:r=>{if(!r.n||r.bad||!X.isElem(r.n.t))return h('td',{});const c=h('td',{class:'v'});c.show=()=>{if(!S.online){if(c.k!==''){c.k='';c.textContent='';}return;}const v=O.safe(r.n,{}),b=X.base(r.n.t).kind==='bool',f=S.plc.force.has(r.path),t=O.show(v,r.n.t),k=t+f;if(c.k===k)return;c.k=k;c.replaceChildren(f?h('span',{class:'forced-mark',title:'Forced'},'F'):'',h('span',{class:b?v?'t':'f':''},t));};return c;},
   'Prepared value':r=>{if(!r.n||r.bad||!X.isElem(r.n.t))return h('td',{});const c=h('td',{class:'prep'+(O.canWrite(r.n)?'':' no')});c.show=()=>{const p=S.prepared.get(r.path),t=p?O.show(p.v,r.n.t):'';if(c.textContent!==t)c.textContent=t;};if(O.canWrite(r.n)){c.tabIndex=0;on(c,'click',()=>typeIn(c,r));on(c,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();typeIn(c,r);}});c.setAttribute('role','button');c.setAttribute('aria-label','Prepared value of '+r.path);}return c;},
   Address:r=>h('td',{},r.addr||''),Comment:r=>h('td',{class:'cm'},r.note||''),
  };
  // A click on the prepared value: BOOL steps through its values, everything else is typed.
  function typeIn(c,r){if(!S.online)return Wb.toast('Log in first.',true);if(c.querySelector('input'))return;if(X.base(r.n.t).kind==='bool'){O.flip(r.path);tick();return;}const i=h('input',{type:'text',autocomplete:'off',spellcheck:'false',maxlength:260,'aria-label':'New value of '+r.path}),show=c.show;c.show=null;const old=S.prepared.get(r.path);i.value=old?O.show(old.v,r.n.t):'';c.replaceChildren(i);i.focus();let done=false;const end=ok=>{if(done)return;done=true;const t=i.value.trim();c.show=show;c.textContent='';if(ok){if(!t)O.prepare(r.path,undefined);else{const v=X.parse(t,r.n.t);if(v.err)Wb.toast(v.err,true);else O.prepare(r.path,v.v);}}tick();};on(i,'keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();end(true);c.focus({preventScroll:true});}else if(e.key==='Escape'){e.preventDefault();end(false);c.focus({preventScroll:true});}});on(i,'blur',()=>end(true));}
  function paint(force){
   list=flat();const k=list.map(r=>r.path+':'+(r.n?.t?.name||r.bad||'')+':'+open.has(r.path)).join('|')+S.plc.version+S.online;if(k===key&&!force)return tick();key=k;const top=box.scrollTop,held=box.contains(document.activeElement)&&document.activeElement.className==='tw'?[...box.querySelectorAll('.tw')].indexOf(document.activeElement):-1;
   box.replaceChildren(h('table',{class:'grid'},h('thead',{},h('tr',{},cols.map(c=>h('th',{scope:'col'},c)))),h('tbody',{},list.map((r,i)=>{const tr=h('tr',{'aria-selected':edit?String(i===E.at):null},cols.map(c=>COL[c](r)));tr.item=r;if(edit&&!r.d){const x=tr.querySelector('.ex')||tr.firstChild;on(tr,'click',()=>{E.at=i;for(const q of tr.parentNode.children)q.setAttribute('aria-selected',String(q===tr));});on(x,'dblclick',()=>edit(r));}if(menuFor)on(tr,'contextmenu',e=>{e.preventDefault();Wb.menu(e.clientX,e.clientY,menuFor(r),box);});return tr;}))));box.scrollTop=top;if(held>=0)box.querySelectorAll('.tw')[held]?.focus({preventScroll:true});E.last?.(box.querySelector('tbody'));tick();
  }
  const tick=()=>{for(const c of box.querySelectorAll('td'))c.show?.();};return Object.assign(E,{paint,tick,get list(){return list;}});
 }
 // Table above the code while online
 function online(o){const open=new Set();const roots=()=>{const fr=O.frame(o),D=fr?.D||O.defOf(O.app(),o.id);if(!D)return [];const vs=[];for(let d=D.kind==='action'?D.owner:D;d;d=d.base)vs.unshift(...(d.vars||[]).filter(v=>v.kind!=='ret'));return vs.map(v=>{const p=fr?.path&&!(fr.halted&&D.kind==='function')?fr.path+'.'+v.name:null;let n=p?O.node(p):null;if(!p&&fr?.halted){const k=v.key;n={t:v.type,get:()=>O.frame(o)?.f?.[k]};}return {name:v.name,path:p||D.name+'.'+v.name,n:n||{t:v.type,get:()=>undefined},addr:where(v),note:v.note,art:ART[v.kind]};});};return values(roots,{open,label:'Variables of '+o.name});}
 return {attach,table,values,online,KIND,ART};
})();

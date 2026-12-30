// Searching the project: Find and Replace, the Cross Reference List and jumping to a place.
const QxFind=(()=>{
 const {h,on,$}=Wb,{S}=QxState,{pic}=QxIcons,G=QxGraph,up=t=>String(t).toUpperCase();let ui=null;const attach=x=>{ui=x;};
 // All texts of an object: {part,row,text,el,where,get,set}. Text parts give one entry per line.
 function texts(o){
  const out=[];const code=(part,t)=>t.split('\n').forEach((l,i)=>out.push({o,part,row:i+1,text:l,where:'Line '+(i+1)+(part==='decl'?' (Decl)':' (Impl)')}));if(o.decl)code('decl',o.decl);
  const put=(el,where,ref,key,use)=>{if(ref[key])out.push({o,part:'body',el,text:ref[key],where:where+' (Impl)',ref,key,use});};
  if(o.lang==='ST'&&o.body!==undefined)code('body',o.body);
  else if(o.nets)o.nets.forEach((n,i)=>{const w='Network '+(i+1);put(n.id,w,n,'title');put(n.id,w,n,'note');put(n.id,w,n,'label');const go=x=>{if(!x)return;if(x.k==='v')put(x.id,w,x,'t','r');else if(x.list)x.list.forEach(go);else if(x.k==='b'){put(x.id,w,x,'inst','c');put(x.id,w,x,'n','c');if(x.code)put(x.id,w,x,'code');x.in.forEach(p=>go(p.x));x.out.forEach(p=>p.to.forEach(c=>put(c.id,w,c,'t','w')));}};go(n.x);n.to.forEach(c=>put(c.id,w,c,'t','w'));if(n.end)put(n.id,w,n.end,'t');});
  else if(o.cfc)for(const e of o.cfc.els){const w={in:'Input',out:'Output',box:'Box',jump:'Jump',label:'Label',note:'Comment',mark:'Connection mark',sink:'Connection mark',return:'Return'}[e.k];if(e.k==='box'){put(e.id,w,e,'inst','c');put(e.id,w,e,'n','c');}else put(e.id,w,e,'t',e.k==='in'?'r':e.k==='out'?'w':'');}
  else if(o.sfc){const go=q=>{for(const e of q){if(e.k==='step'){const w='Step '+e.n;put(e.id,w,e,'n');for(const [i,a]of(e.acts||[]).entries())put(e.id+'/'+i,w,a,'n','w');}else if(e.k==='tr')put(e.id,'Transition',e,'t','r');else if(e.k==='jump')put(e.id,'Jump',e,'to');if(e.list)e.list.forEach(go);}};go(o.sfc);}
  return out;
 }
 const everything=scope=>S.prj.pous.filter(p=>!scope||p.id===scope).flatMap(texts);
 function search(q,{caseOn=false,word=false,scope=''}={}){
  if(!q)return [];const rx=new RegExp((word?'\\b':'')+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+(word?'\\b':''),caseOn?'g':'gi'),out=[];for(const t of everything(scope)){rx.lastIndex=0;let m;while((m=rx.exec(t.text))&&out.length<2000)out.push({...t,col:m.index+1,len:m[0].length});}return out;
 }
 // ---- Find and Replace ---- a small window that stays open over the editor
 let win=null,list=[],at=-1,last={q:'',by:'',caseOn:false,word:false,all:true};
 const scope=()=>last.all?'':/^p:/.test(S.opt.tab)?S.opt.tab.slice(2):'none';
 function next(d=1){if(!last.q)return open();list=search(last.q,{...last,scope:scope()});if(!list.length){at=-1;return Wb.toast("'"+last.q+"' was not found.");}at=((at+d)%list.length+list.length)%list.length;show(list[at]);tell();}
 const tell=()=>{const p=win?.querySelector('.fd-n');if(p)p.textContent=list.length?(at+1)+' of '+list.length:'';};
 const show=f=>ui.goto({obj:f.o.id,part:f.part,row:f.row,col:f.col,len:f.len,el:f.el});
 function put(f,by=last.by){if(f.ref){f.ref[f.key]=f.text.slice(0,f.col-1)+by+f.text.slice(f.col-1+f.len);}else{const k=f.part==='decl'?'decl':'body',r=f.o[k].split('\n');r[f.row-1]=r[f.row-1].slice(0,f.col-1)+by+r[f.row-1].slice(f.col-1+f.len);f.o[k]=r.join('\n');}}
 function replace(){if(S.online)return Wb.toast('Log out to change the program.',true);const f=list[at];if(!f)return next();const now=search(last.q,{...last,scope:scope()}),same=now.find(x=>x.o===f.o&&x.part===f.part&&x.row===f.row&&x.el===f.el&&x.key===f.key&&x.col===f.col);if(!same){at=-1;return next();}QxState.change(()=>put(same));at--;next();}
 // A new name of an object goes to every place that uses it: calls, types, mapped channels and the watch lists. An object with a variable of the same name is left alone.
 function moved(was,now){
  const own=o=>new RegExp('(^|[\\s,;])'+was+'\\s*(,[^;:]*)?:(?!=)','i').test(o.decl||''),rx=new RegExp('(^|[^\\w.])((?:Application\\.)?)'+was+'(?=\\.)','gi'),at=t=>typeof t==='string'?t.replace(rx,(m,a,b)=>a+b+now):t;
  for(const f of search(was,{word:true}).reverse())if(!own(f.o)&&f.text[f.col-2]!=='.')put(f.ref?{...f,text:f.ref[f.key]}:f,now);
  for(const r of S.prj.racks)for(const m of r.slots)for(const c of m?.ch||[])c.v=at(c.v);S.opt.watch=S.opt.watch.map(l=>l.map(at));
 }
 function replaceAll(){if(S.online)return Wb.toast('Log out to change the program.',true);const all=search(last.q,{...last,scope:scope()});if(!all.length)return Wb.toast("'"+last.q+"' was not found.");QxState.change(()=>{for(const f of [...all].reverse()){const t=f.ref?{...f,text:f.ref[f.key]}:f;put(t);}});list=[];at=-1;tell();Wb.toast(all.length===1?'1 place replaced.':all.length+' places replaced.');}
 function findAll(){const all=search(last.q,{...last,scope:scope()});QxOnline.note([{lvl:'info',text:"Find All '"+last.q+"'"},...all.map(f=>({lvl:'info',text:f.text.trim(),obj:f.o.id,part:f.part,row:f.row,col:f.col,len:f.len,el:f.el,name:f.o.name,where:f.where})),{lvl:'info',text:all.length+' matches'}],'Find');ui.low('messages');}
 function open(rep=false,q){
  close();const sel=q??window.getSelection()?.toString().trim().split('\n')[0]??'';if(sel&&sel.length<80)last.q=sel;list=[];at=-1;
  const find=h('input',{type:'text',autocomplete:'off',spellcheck:'false','aria-label':'Find what'}),by=h('input',{type:'text',autocomplete:'off',spellcheck:'false','aria-label':'Replace with'});find.value=last.q;by.value=last.by;on(find,'input',()=>{last.q=find.value;list=[];at=-1;tell();});on(by,'input',()=>{last.by=by.value;});
  const b=(l,run)=>h('button',{type:'button',onclick:run},l);
  win=h('div',{id:'finder',role:'dialog','aria-label':rep?'Replace':'Find',class:'win'},h('div',{class:'win-h'},pic(rep?'replace':'find'),rep?'Replace':'Find',h('button',{type:'button',class:'x','aria-label':'Close',onclick:close},'\u00d7')),h('div',{class:'win-b'},h('div',{class:'fd-f'},h('label',{},h('span',{},'Find what:'),find),rep?h('label',{},h('span',{},'Replace with:'),by):null,h('div',{class:'fd-o'},Wb.check('Match case',last.caseOn,v=>{last.caseOn=v;}),Wb.check('Match whole word',last.word,v=>{last.word=v;})),h('label',{},h('span',{},'Search:'),Wb.choice([['all','Entire project'],['one','Active editor']],last.all?'all':'one',v=>{last.all=v==='all';})),h('span',{class:'fd-n','aria-live':'polite'})),h('div',{class:'fd-b'},b('Find Next',()=>next(1)),b('Find All',findAll),rep?b('Replace',replace):null,rep?b('Replace All',replaceAll):null,b('Close',close))));
  document.body.append(win);on(win,'keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();next(e.shiftKey?-1:1);find.focus();}if(e.key==='Escape'){e.preventDefault();close();}e.stopPropagation();});on(win.firstChild,'pointerdown',e=>{if(e.target.closest('button'))return;const r=win.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;Wb.track(e,x=>{win.style.left=Math.max(0,Math.min(innerWidth-80,x.clientX-dx))+'px';win.style.top=Math.max(0,Math.min(innerHeight-40,x.clientY-dy))+'px';win.style.right='auto';});});find.focus();find.select();
 }
 function close(){win?.remove();win=null;}
 // ---- Cross Reference List ----
 let name='',refs=[];
 function lookup(n){
  name=n.trim();refs=[];if(!name)return;const key=up(name.split('.').pop()),app=QxOnline.offline();
  for(const o of S.prj.pous){
   const D=QxOnline.defOf(app,o.id),own=D?.kind==='action'?D.owner:D,local=own?.byKey?.get(key),type=v=>v?.type?.name||'';
   for(const t of texts(o)){
    if(t.ref&&!t.use)continue;const toks=[];const rx=/[A-Za-z_]\w*/g;let m;const clean=t.ref?t.text:t.text.replace(/\/\/.*$/,x=>' '.repeat(x.length)).replace(/'(?:\$.|[^'$])*'/g,x=>' '.repeat(x.length)).replace(/\(\*.*?\*\)/g,x=>' '.repeat(x.length));while((m=rx.exec(clean)))if(up(m[0])===key)toks.push(m);
    for(const k of toks){const before=clean.slice(0,k.index),after=clean.slice(k.index+k[0].length),dot=/\.\s*$/.test(before);let access=t.part==='decl'?'Declaration':t.use==='w'?'Write':t.use==='c'?'Call':t.use==='r'?'Read':/^\s*(\[[^\]]*\])?\s*(\.\w+)*\s*(:=|S=|R=|REF=)/.test(after)&&/(^|[;:]|\b(THEN|ELSE|DO|REPEAT|OF))\s*(\w+\.)*$/i.test(before)?'Write':/^\s*\(/.test(after)?'Call':/=>\s*(\w+\.)*$/.test(before)?'Write':'Read';if(t.part==='decl'&&!/^\s*(,\s*\w+\s*)*(AT\b[^:]*)?:(?!=)/i.test(after))access='Read';if(dot&&/=>|:=/.test(after.slice(0,3))&&access==='Read')access='Write';refs.push({...t,col:k.index+1,len:k[0].length,access,type:type(local)||type(app.gvls.flatMap(g=>g.vars).find(v=>v.key===key)),note:local?.note||''});}
   }}
  for(const c of QxIo.channels(S.prj)){const v=c.s.ch[c.c].v.trim();if(v&&up(v.split('.').pop())===key)refs.push({o:{name:c.s.name,id:''},tab:'m:'+c.rack+'.'+c.slot,where:c.name+' '+c.addr,access:c.inn?'Write':'Read',type:c.type.name,note:''});}
 }
 function cross(n){lookup(n);ui.low('cross');}
 return {moved,attach,texts,search,open,close,next,cross,lookup,get refs(){return refs;},get name(){return name;},get query(){return last.q;},set query(q){last.q=q;}};
})();

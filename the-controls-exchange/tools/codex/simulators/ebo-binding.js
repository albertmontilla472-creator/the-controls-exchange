// Bindings: what may be bound to what, finding a value by its path, and binding templates that match many names at once.
// A signal comes from A.signals(x). A path is 'id' (a value), 'id|req' (the Requested value of an output point), 'id|left' or 'id|key'.
const EboBinding=(()=>{
 const {POINTS}=EboStation,hasValue=o=>['point','value','schedule'].includes(o.kind),isOut=o=>o.kind==='point'&&!!POINTS[o.type].out,writes=(s,x)=>s.dir==='out'||s.dir==='pub'&&x.kind==='script';
 const DEFAULT={id:'default',name:'Default name matching',desc:'Match according to name strings',rules:[{sel:'{id}',cand:'{id}/Value'},{sel:'{id}',cand:'{id}'}]};
 // Dropping an object picks its property: an output takes Requested value of an output point, everything else takes Value.
 const choose=(A,x,s,p)=>{const [id,k]=p.split('|'),o=A.get(id);if(!o)return p;if(k==='val')return isOut(o)&&s.dir==='out'?p:id;if(!k&&isOut(o)&&writes(s,x))return id+'|req';if(!k&&o.kind==='schedule'&&s.type==='TSCHI')return id+'|left';return p;};
 // Why a signal can't take a path. '' when it can.
 function problem(A,x,s,p){
  const [id,k]=p.split('|'),o=A.get(id);if(!o)return 'That object is gone.';
  if(s.dir==='task')return o.kind==='task'?'':'Choose a task from System, Tasks.';if(s.dir==='func')return o.kind==='func'?'':'Bind a Script Function here.';
  if(o.kind==='func')return 'A function can only be bound to a Function variable.';if(o.id===x.id)return 'A program can’t be bound to itself.';
  if(!k&&!hasValue(o))return 'Choose a value, not '+(o.kind==='folder'?'a folder':'“'+o.name+'”')+'.';
  if(s.type==='TSCHI')return o.kind==='schedule'&&k==='left'?'':'TSCHI takes “Minutes left” of a schedule.';
  if(s.dir!=='out')return '';
  if(o.kind==='schedule')return 'A program can’t write a schedule.';if(o.kind==='point'&&!isOut(o))return 'An input point can’t be written.';if(isOut(o)&&k!=='req')return 'An output writes to Requested value.';
  return hasValue(o)?'':'Bind the output to a value or to an output point.';
 }
 // Who already writes a value. Only one program can.
 const writer=(A,x,s,p)=>writes(s,x)?A.st.objs.find(o=>o.id!==x.id&&(o.kind==='fb'||o.kind==='script')&&A.signals(o).some(q=>writes(q,o)&&o.binds[q.key]===p))||null:null;
 // Every value under an object, with the names on the way there.
 function values(A,root,skip){
  const out=[],walk=(o,names)=>{
   if(o.id===skip)return;const at=[...names,o.name],put=(p,...more)=>out.push({p,path:[...at,...more]});
   if(o.kind==='point'){put(o.id,'Value');if(isOut(o))put(o.id+'|req','RequestedValue');}else if(o.kind==='value')put(o.id,'Value');else if(o.kind==='schedule'){put(o.id,'Value');put(o.id+'|left','Minutes left');}else if(o.kind==='func'||o.kind==='task')put(o.id);
   else if(o.kind==='fb'||o.kind==='script')for(const s of A.signals(o))if(s.dir!=='in'&&s.dir!=='func')put(o.id+'|'+s.key,s.name);
   for(const k of A.kids(o.id))walk(k,at);
  };walk(A.get(root),[]);return out;
 }
 // ---- Patterns. {name} stands for any text without a slash. The same name means the same text in both columns.
 const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 function part(text,known,names){let out='';for(const bit of text.split(/(\{\w+\})/)){const m=/^\{(\w+)\}$/.exec(bit),k=m?.[1].toLowerCase();if(!m)out+=esc(bit);else if(known[k]!==undefined)out+=esc(known[k]);else if(names.includes(k))out+='\\k<'+k+'>';else{names.push(k);out+='(?<'+k+'>[^/]+?)';}}return out;}
 const ruleProblem=r=>[['Selected object',r.sel],['Binding candidate',r.cand]].map(([n,v])=>!v.trim()?n+' is empty.':/[{}]/.test(v.replace(/\{[A-Za-z_]\w*\}/g,''))?n+' needs a word between { and }.':'').find(Boolean)||(r.sel.includes('/')?'Selected object is a name, so it has no slash.':'');
 function match(rule,name,path){
  const a=new RegExp('^'+part(rule.sel.trim(),{},[])+'$','i').exec(name);if(!a)return false;const known={};for(const [k,v]of Object.entries(a.groups||{}))known[k]=v;
  const want=rule.cand.trim().replace(/^\/+|\/+$/g,'').split('/');if(want.length>path.length)return false;const names=[];
  return new RegExp('^'+want.map(w=>part(w.trim(),known,names)).join('/')+'$','i').test(path.slice(-want.length).join('/'));
 }
 const suits=(tpl,x)=>!tpl.types||tpl.types==='all'||tpl.types===x.kind;
 // What a template would bind: for every signal the first rule that finds a value it can take.
 function apply(A,x,signals,tpl,root){
  const all=values(A,root,x.id),out=[];
  for(const s of signals){let hit=null,more=0;for(const r of tpl.rules){if(ruleProblem(r))continue;const got=all.filter(v=>match(r,s.name,v.path)&&!problem(A,x,s,v.p));if(got.length){hit=got[0];more=got.length-1;break;}}if(hit)out.push({key:s.key,name:s.name,p:hit.p,more});}
  return out;
 }
 // Finds the value a typed path means. The property can be left out.
 function find(A,x,s,text){
  const want=text.trim().replace(/^~?\/*/,'/').toLowerCase().replace(/\/requested value$/,'/requestedvalue');if(want==='/')return '';const server='/'+A.get('server').name.toLowerCase()+'/';
  for(const v of values(A,'server',x.id)){const full=('/'+v.path.join('/')).toLowerCase();if(full===want||full===server+want.slice(1))return v.p;}
  for(const v of values(A,'server',x.id)){const full=('/'+v.path.slice(0,-1).join('/')).toLowerCase(),id=v.p.split('|')[0];if((full===want||full===server+want.slice(1))&&hasValue(A.get(id)))return choose(A,x,s,id);}
  return '';
 }
 return {DEFAULT,hasValue,isOut,choose,problem,writer,values,ruleProblem,match,suits,apply,find};
})();

// The open system, saved systems, options and Undo of the CCT simulator, and the path of the shown logic. Everything stays in the browser.
const CCTState=(()=>{
 const G=CCTEngine,T=CCT.types,PV=G.PV,KEY='controls-exchange-cct-sim-v1',CATS=['net','in','misc','netout','out','miscout'],MODS=['sp','gen','ctl'];
 // mode: 'config' or 'sim'. sel: chosen items of the Control tab. path: the shown logic. at: chosen state of a hybrid. pick: chosen blocks of the drawing.
 const S={sys:null,file:'',dirty:false,files:{},custom:[],undo:[],redo:[],merge:'',mode:'config',sim:null,before:'',sel:new Set(),path:'',at:{},pick:new Set(),wire:'',hint:new Set(),breaks:[],
  opt:{tab:'control',feat:'params',freeze:true,freezeCon:false,hideLV:false,hideFlags:false,involve:true,hot:true,speed:10,rate:1,fade:3,dock:'io',help:'',right:320,low:300,left:250,cols:[],full:'',bar:true}};
 let tell=()=>{},timer=0,last='';const fresh=JSON.stringify(S.opt),blank=(name='')=>({name,kind:'custom',sel:{},blocks:[],wires:[],tables:[],cols:[]});
 // ---- Checking what comes from a file or from the browser's memory ----
 const num=(v,d=0)=>typeof v==='number'&&Number.isFinite(v)?v:d,str=(v,n=120)=>typeof v==='string'?v.slice(0,n):'',own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),bad=/^(__proto__|constructor|prototype)$/;
 const map=(o,f,n=80)=>{const out={};if(o&&typeof o==='object'&&!Array.isArray(o))for(const k of Object.keys(o).slice(0,n)){if(bad.test(k)||k.length>80)continue;const v=f(o[k],k);if(v!==undefined)out[k]=v;}return Object.keys(out).length?out:undefined;};
 const plainValue=(v,deep=0)=>typeof v==='number'?(Number.isFinite(v)?v:undefined):typeof v==='boolean'?v:typeof v==='string'?v.slice(0,2000):Array.isArray(v)&&deep<4?v.slice(0,200).map(x=>plainValue(x,deep+1)).filter(x=>x!==undefined):v&&typeof v==='object'&&deep<3?map(v,x=>plainValue(x,deep+1)):undefined;
 const setName=s=>typeof s==='string'&&own(CCT.sets,s)?s:undefined;
 let left=0;
 function block(b,deep){
  if(!b||typeof b!=='object'||!/^[a-z]{1,2}\d{1,6}$/.test(b.id)||!own(T,b.t)||b.t==='state'||deep>9||--left<0)return null;
  const t=T[b.t],o={id:b.id,t:b.t},put=(k,v)=>{if(v!==undefined&&v!==''&&v!==null)o[k]=v;},value=v=>typeof v==='boolean'?v:typeof v==='number'&&Number.isFinite(v)?v:undefined;
  for(const k of ['name','std','desc','u','def','sn','lib'])put(k,str(b[k],k==='name'?80:60));for(const k of ['x','y'])put(k,b[k]===undefined?undefined:Math.max(-20000,Math.min(60000,num(b[k]))));if(t.text)o.text=str(b.text,400);
  if(CATS.includes(b.cat)||MODS.includes(b.cat))o.cat=b.cat;if(t.point){o.k='bef'.includes(b.k)&&b.k?b.k[0]:'f';if(!o.cat)o.cat=t.point==='in'?'in':'out';}put('s',setName(b.s));put('d',value(b.d));if(Number.isInteger(b.n)&&b.n>0&&b.n<=20)o.n=b.n;
  for(const k of ['sensor','locked'])if(b[k])o[k]=true;if(Array.isArray(b.hw)&&b.hw.length===2)o.hw=b.hw.map(x=>str(x,40));put('track',/^p\d+$/.test(b.track)?b.track:undefined);
  if(b.ex===false)o.ex=false;else put('ex',map(b.ex,v=>typeof v==='boolean'?v:undefined));put('v',map(b.v,value));put('sets',map(b.sets,setName));put('units',map(b.units,v=>str(v,20)||undefined));put('bac',map(b.bac,v=>typeof v==='boolean'?v:undefined));put('prec',map(b.prec,v=>Number.isInteger(v)&&v>=0&&v<=6?v:undefined));put('dt',map(b.dt,v=>['b','e','f'].includes(v)?v:undefined));put('auto',map(b.auto,v=>v===true||undefined));put('p',map(b.p,v=>plainValue(v)));
  if(b.t==='activity')Object.assign(o,group(b,deep+1));
  if(b.t==='hybrid'){const set=CCT.sets[o.s]?.[1];if(!set)return null;o.io=(Array.isArray(b.io)?b.io:[]).map(x=>block(x,deep+1)).filter(x=>x&&T[x.t].edge);const at=b.stateAt||{};o.stateAt={x:num(at.x,900),y:num(at.y,24)};o.event=group(b.event,deep+1,o.io,o.s);o.states=set.map((_,k)=>group(b.states?.[k],deep+1,o.io));}
  return o;
 }
 function group(g,deep,io=[],state=''){const blocks=(Array.isArray(g?.blocks)?g.blocks:[]).map(b=>block(b,deep)).filter(b=>b&&!T[b.t].point&&!(io.length&&T[b.t].edge));return {blocks,wires:wires(g?.wires,[...io,...blocks,...(state?[{id:'State',t:'state',s:state}]:[])])};}
 function wires(list,blocks){const by=new Map(blocks.map(b=>[b.id,b])),taken=new Set(),out=[];for(const w of Array.isArray(list)?list:[]){const a=by.get(w?.f?.[0]),z=by.get(w?.t?.[0]);if(!a||!z||!/^[a-z]{1,2}\d{1,6}$/.test(w.id))continue;const p=G.portOf(a,w.f[1],'out'),q=G.portOf(z,w.t[1],'in'),key=w.t.join('|');if(!p||!q||p.t!==q.t||taken.has(key))continue;taken.add(key);const n={id:w.id,f:[w.f[0],w.f[1]],t:[w.t[0],w.t[1]]};if(w.hide)n.hide=true;if(typeof w.tag==='string'&&w.tag)n.tag=w.tag.slice(0,24);out.push(n);}return out;}
 function clean(raw){
  if(!raw||typeof raw!=='object'||!Array.isArray(raw.blocks))throw Error('This file has no control system in it.');left=2500;const sys=blank(str(raw.name,60)||'System');sys.kind=CCTSystems.kindOf(raw.kind)?raw.kind:'custom';sys.sel=map(raw.sel,v=>v===true||undefined)||{};
  const seen=new Set();sys.blocks=raw.blocks.map(b=>block(b,0)).filter(b=>b&&!seen.has(b.id)&&seen.add(b.id)&&(T[b.t].point||MODS.includes(b.cat)));sys.wires=wires(raw.wires,sys.blocks);const by=new Map(sys.blocks.map(b=>[b.id,b]));
  for(const b of sys.blocks)if(b.track&&by.get(b.track)?.t!=='pout')delete b.track;
  sys.cols=(Array.isArray(raw.cols)?raw.cols:[]).filter(c=>by.has(c?.m)&&G.portOf(by.get(c.m),c.port,'in')).map(c=>({m:c.m,port:c.port,...(c.name?{name:str(c.name)}:{})}));
  for(const t of Array.isArray(raw.tables)?raw.tables:[]){const b=by.get(t?.src?.[0]),p=b&&G.portOf(b,t.src[1],'out');if(!p||p.t==='f'||!/^t\d+$/.test(t.id))continue;const n=statesOf(p).length,cells={};for(const c of sys.cols){const q=G.portOf(by.get(c.m),c.port,'in'),k=statesOf(q).length,row=t.cells?.[c.m];cells[c.m]=Array.from({length:n},(_,j)=>{const v=row?.[j];return v==='X'?'X':q.t==='b'&&typeof v==='boolean'?v:q.t==='e'&&Number.isInteger(v)&&v>=0&&v<k?v:'*';});}sys.tables.push({id:t.id,...(t.name?{name:str(t.name)}:{}),src:[t.src[0],t.src[1]],cells});}
  if(raw.hw&&typeof raw.hw==='object')sys.hw={model:str(raw.hw.model,30),name:str(raw.hw.name,60),at:map(raw.hw.at,v=>str(v,20)||undefined)||{}};if(raw.job)sys.job=map(raw.job,v=>str(v,400)||undefined);return sys;
 }
 const statesOf=p=>p?.t==='b'?['False','True']:CCT.sets[p?.set]?.[1]||[];
 // ---- Changes ----
 // Every change goes through here, so that Undo knows it. Changes with the same merge key in a row count as one.
 function change(fn,merge=''){const was=JSON.stringify(S.sys),r=fn(S.sys);commit(was,merge);return r;}
 function commit(was,merge=''){if(JSON.stringify(S.sys)===was)return false;if(S.mode==='sim'){S.sim?.fresh();tell('sys');return true;}if(!merge||S.merge!==merge){S.undo.push(was);if(S.undo.length>80)S.undo.shift();}S.merge=merge;S.redo=[];S.dirty=true;tell('sys');return true;}
 function back(from,to){if(S.mode==='sim'||!S.sys||!S[from].length)return;S[to].push(JSON.stringify(S.sys));S.sys=JSON.parse(S[from].pop());S.merge='';S.dirty=true;tidy();tell('sys');}
 function open(sys,{file='',dirty=false}={}){Object.assign(S,{sys,file,dirty,undo:[],redo:[],merge:'',mode:'config',sim:null,before:'',sel:new Set(),path:'',at:{},pick:new Set(),wire:'',hint:new Set(),breaks:[]});tell('open');}
 // Selections that point at something that is gone.
 function tidy(){const ids=new Set(S.sys?.blocks.map(b=>b.id));for(const k of [...S.sel])if(!ids.has(k))S.sel.delete(k);if(S.path&&!scope())S.path='';const s=scope(),here=new Set(s?.draw.map(b=>b.id));for(const k of [...S.pick])if(!here.has(k))S.pick.delete(k);if(!s?.wires.some(w=>w.id===S.wire))S.wire='';}
 // ---- Where the shown logic is ----
 // '' or a category shows the connections of the modules. 'm12' shows a module, 'm12/3.b40' a container in state 3 of a hybrid, 'm12/b40' one in an activity.
 const step=s=>{const m=/^(?:(e|\d+)\.)?([a-z]+\d+)$/.exec(s);return m?{sec:m[1],id:m[2]}:null;};
 function boxOf(path){const steps=path.split('/');let b=S.sys?.blocks.find(x=>x.id===steps[0]);for(const s of steps.slice(1)){const q=step(s),part=!b?null:q.sec===undefined?b:q.sec==='e'?b.event:b.states?.[q.sec];b=part?.blocks?.find(x=>x.id===q.id);}return b&&G.isBox(b)?b:null;}
 const stateAt=path=>{const b=boxOf(path);if(b?.t!=='hybrid')return null;const k=S.at[path];if(k==='e'||b.states[k])return k;return S.mode==='sim'?rtOf(path)?.state??'e':'e';};
 function scope(path=S.path){
  if(!S.sys)return null;if(path===''||MODS.includes(path)){let blocks=S.sys.blocks,w=S.sys.wires;if(path){blocks=blocks.filter(b=>b.cat===path);const ids=new Set(blocks.map(b=>b.id));w=w.filter(x=>ids.has(x.f[0])&&ids.has(x.t[0]));}return {top:true,path,blocks,wires:w,draw:blocks};}
  const b=boxOf(path);if(!b)return null;if(b.t==='activity')return {b,path,state:null,blocks:b.blocks,wires:b.wires,draw:b.blocks};
  const state=stateAt(path),sec=state==='e'?b.event:b.states[state];return {b,path,state,blocks:sec.blocks,wires:sec.wires,draw:[...b.io,...sec.blocks,{id:'State',t:'state',s:b.s,x:b.stateAt.x,y:b.stateAt.y}]};
 }
 const child=(s,id)=>s.top?id:s.path+'/'+(s.b.t==='hybrid'?s.state+'.':'')+id;
 // What runs there now.
 function rtOf(path){if(!S.sim)return null;const steps=path.split('/');let r=S.sim.rt.b[steps[0]];for(const s of steps.slice(1)){const q=step(s);r=(q.sec===undefined?r?.sub:q.sec==='e'?r?.event:r?.secs?.[q.sec])?.b[q.id];}return r;}
 let seen={};
 function rtIn(s=scope()){if(!S.sim||!s)return null;if(s.top)return {rt:S.sim.rt,live:true};const r=rtOf(s.path);if(!r)return null;if(s.b.t==='activity')return {rt:r.sub,live:true,r};if(s.state==='e')return {rt:r.event,live:true,r};if(s.state===r.state)return {rt:r.secs?.[s.state],live:true,r};const key=s.path+'|'+s.state+'|'+S.sim.pass;if(seen.key!==key)seen={key,rt:S.sim.peek(s.b,s.state,r)};return {rt:seen.rt,live:false,r};}
 const names=path=>{if(!path)return ['Control View Connections'];if(MODS.includes(path))return [{sp:'Setpoint/Miscellaneous',gen:'State Generation',ctl:'Output Control'}[path]];const steps=path.split('/');return steps.map((_,k)=>{const b=boxOf(steps.slice(0,k+1).join('/'));return b?G.labelOf(b):'?';});};
 // All containers below a block, for the tree: [path, block, section].
 function inside(path,b){const parts=b.t==='activity'?[['',b.blocks]]:[['e.',b.event.blocks],...b.states.map((s,k)=>[k+'.',s.blocks])];return parts.flatMap(([sec,list])=>list.filter(G.isBox).map(x=>[path+'/'+sec+x.id,x,sec]));}
 // A number that no block, line or table of this system has.
 function nextId(sys=S.sys){let n=0;const go=b=>{n=Math.max(n,+/\d+$/.exec(b.id)?.[0]||0);for(const p of [b,b.event,...(b.states||[])])if(p){for(const x of p.blocks||[])go(x);for(const w of p.wires||[])n=Math.max(n,+/\d+$/.exec(w.id)?.[0]||0);}for(const x of b.io||[])go(x);};go({id:'x0',blocks:sys.blocks,wires:sys.wires});for(const t of sys.tables)n=Math.max(n,+/\d+$/.exec(t.id)[0]);return n+1;}
 // Deep copy with new ids inside. Blocks of a module only need ids that are new in that module, but a new one everywhere is simpler.
 function copy(b,n){const o=JSON.parse(JSON.stringify(b)),ids=new Map();const give=x=>{const id=/^[a-z]+/.exec(x.id)[0]+n++;ids.set(x.id,id);x.id=id;},go=x=>{give(x);for(const y of x.io||[])give(y);for(const p of [x,x.event,...(x.states||[])])if(p){for(const y of p.blocks||[])go(y);for(const w of p.wires||[]){w.id='w'+n++;for(const e of [w.f,w.t])e[0]=ids.get(e[0])||e[0];}}};go(o);return {b:o,next:n};}
 // ---- Memory ----
 function store(){clearTimeout(timer);timer=setTimeout(now,280);}
 const optNow=()=>({...S.opt,cols:S.opt.cols.slice(0,4)}),all=()=>JSON.stringify({v:1,sys:S.mode==='sim'&&S.before?JSON.parse(S.before):S.sys,file:S.file,dirty:S.dirty,files:S.files,custom:S.custom,opt:optNow()});
 function now(){const text=all();if(text===last)return;try{localStorage.setItem(KEY,text);last=text;}catch{Wb.toast('The browser has no room left to save. Use File, Save a Copy.',true);}}
 function erase(){clearTimeout(timer);Object.assign(S,{files:{},custom:[]});Object.assign(S.opt,JSON.parse(fresh));open(sample(),{});clearTimeout(timer);try{localStorage.removeItem(KEY);}catch{}last=all();}
 const sample=()=>place(CCTSystems.build('vav','VAV Single Duct'));
 // Places for the connection drawing of a system that has none yet.
 function place(sys){if(sys.blocks.length&&sys.blocks.some(b=>b.x===undefined))CCTBuild.layout(sys.blocks,sys.wires);return sys;}
 function load(){
  let raw=null;try{raw=JSON.parse(localStorage.getItem(KEY));}catch{}const good=x=>{try{return place(clean(x));}catch{return null;}};
  if(raw&&typeof raw==='object'){
   for(const [n,f]of Object.entries(raw.files||{}).slice(0,200)){const s=good(f?.sys);if(s&&!bad.test(n))S.files[n.slice(0,60)]={sys:s,at:num(f.at)};}
   for(const c of Array.isArray(raw.custom)?raw.custom.slice(0,60):[]){left=2500;const b=block(c?.b,0);if(b&&typeof c.name==='string')S.custom.push({name:c.name.slice(0,60),b});}
   const o=raw.opt||{},d=JSON.parse(fresh);for(const k in d)if(typeof o[k]===typeof d[k]&&(typeof d[k]!=='number'||Number.isFinite(o[k])))S.opt[k]=typeof d[k]==='string'?str(o[k],60):o[k];
   const one=(k,list)=>{if(!list.includes(S.opt[k]))S.opt[k]=d[k];},span=(k,a,z)=>{S.opt[k]=Math.max(a,Math.min(z,S.opt[k]));};one('tab',['control','logic']);one('feat',['params','cons','states','exposed']);one('dock',['io','help','']);one('full',['','app','feat']);span('speed',1,10);span('rate',1,60);span('fade',1,10);span('right',240,900);span('low',90,900);span('left',160,600);S.opt.cols=Array.isArray(S.opt.cols)?S.opt.cols.slice(0,4).map(x=>Math.max(110,Math.min(900,num(x,220)))):[];
   const s=raw.sys===null?null:good(raw.sys);if(s||raw.sys===null){open(s,{file:str(raw.file,60),dirty:!!raw.dirty});last=all();return;}
  }
  open(sample());last=all();
 }
 return {S,KEY,CATS,MODS,clean,change,commit,open,undo:()=>back('undo','redo'),redo:()=>back('redo','undo'),tidy,scope,child,boxOf,stateAt,rtOf,rtIn,names,inside,nextId,copy,statesOf,store,now,load,erase,place,blank,listen(f){tell=f;}};
})();

// The open project, saved projects, the code library and options of the gfx simulator. Everything stays in the browser.
const GfxState=(()=>{
 const G=GfxEngine,L=GFX,KEY='controls-exchange-gfx-sim-v1',S={prog:null,dirty:false,file:'',tabs:[],cur:'',undo:[],redo:[],merge:'',files:{},codes:[],watch:[],sent:'',clip:null,opt:{zoom:125,tab:'props',help:'',side:'tool',low:'errors',lowOpen:true,right:316,left:222,down:150,auto:'next',round:true,grid:true,map:true,az:false,shut:{},ribbon:'home',speed:1}};
 const ZOOMS=[50,75,100,125,150,200],RIGHT=['props','explorer','io','help'],LOW=['output','stats','resources','search','errors','watch'],SPEEDS=[1,10,60];
 let tell=()=>{},timer=0,last='';const fresh=JSON.stringify(S.opt);
 function take(prog,{file='',dirty=false,tabs,cur}={}){Object.assign(S,{prog,file,dirty,undo:[],redo:[],merge:'',watch:[],sent:''});S.tabs=(tabs||[prog.pages[0].id]).filter(id=>G.isPage(prog,id));if(!S.tabs.length)S.tabs=[prog.pages[0].id];S.cur=S.tabs.includes(cur)?cur:S.tabs[0];}
 function open(prog,more){take(prog,more);tell('doc');}
 // Every change goes through here, so that Undo knows it. Changes with the same merge key in a row count as one.
 function change(fn,merge=''){const was=JSON.stringify(S.prog),r=fn(S.prog);commit(was,merge);return r;}
 function commit(was,merge=''){if(JSON.stringify(S.prog)===was)return false;if(!merge||S.merge!==merge){S.undo.push(was);if(S.undo.length>150)S.undo.shift();}S.merge=merge;S.redo=[];S.dirty=true;fit();tell('prog');return true;}
 function back(from,to){if(!S[from].length)return;S[to].push(JSON.stringify(S.prog));S.prog=JSON.parse(S[from].pop());S.merge='';S.dirty=true;fit();tell('prog');}
 // A tab whose sheet is gone closes.
 function fit(){S.tabs=S.tabs.filter(id=>G.isPage(S.prog,id));if(!S.tabs.length)S.tabs=[S.prog.pages[0].id];if(!S.tabs.includes(S.cur))S.cur=S.tabs.at(-1);S.watch=S.watch.filter(w=>G.get(S.prog,w.i));}
 // The values of the I/O pane belong to the project, but they are no edits: Undo leaves them alone.
 function live(fn){const r=fn(S.prog.sim);store();return r;}
 function store(){clearTimeout(timer);timer=setTimeout(now,280);}
 const all=()=>JSON.stringify({v:1,prog:S.prog,dirty:S.dirty,file:S.file,tabs:S.tabs,cur:S.cur,watch:S.watch,sent:S.sent,files:S.files,codes:S.codes,opt:S.opt});
 function erase(){clearTimeout(timer);Object.assign(S,{files:{},codes:[],clip:null});Object.assign(S.opt,JSON.parse(fresh));open(G.blank(L));clearTimeout(timer);try{localStorage.removeItem(KEY);}catch{}last=all();}
 // Opening the page writes nothing: only a change is written.
 function now(){const text=all();if(text===last)return;try{localStorage.setItem(KEY,text);last=text;}catch{Wb.toast('The browser has no room left to save. Use File, Save a Copy.',true);}}
 const good=p=>{try{return G.sanitize(L,p);}catch{return null;}};
 // A piece of code: what is in the code library, or in an exported file.
 function code(raw){try{const p=G.sanitize(L,{tool:L.id,pages:[{id:'s1',name:'x'}],items:raw.items.map(i=>({...i,page:i.page||'s1'})),links:raw.links,res:raw.res,sim:raw.sim}),ids=p.items.filter(i=>i.page==='s1').map(i=>i.id);return ids.length?G.cut(L,p,ids):null;}catch{return null;}}
 function load(){
  let raw=null;try{raw=JSON.parse(localStorage.getItem(KEY));}catch{}
  if(raw&&typeof raw==='object'){
   const p=good(raw.prog);if(p)take(p,{file:typeof raw.file==='string'?raw.file.slice(0,60):'',dirty:!!raw.dirty,tabs:Array.isArray(raw.tabs)?raw.tabs.slice(0,40):undefined,cur:raw.cur});
   for(const [n,f]of Object.entries(raw.files||{}).slice(0,300)){const q=good(f?.prog);if(q)S.files[n.slice(0,60)]={prog:q,at:+f.at||0};}
   for(const c of Array.isArray(raw.codes)?raw.codes.slice(0,200):[]){const q=code(c?.clip||{});if(q&&typeof c.name==='string')S.codes.push({name:c.name.slice(0,60),desc:String(c.desc||'').slice(0,200),clip:q});}
   if(p&&Array.isArray(raw.watch))S.watch=raw.watch.slice(0,60).filter(w=>G.get(p,w?.i)&&typeof w.p==='string').map(w=>({i:w.i,p:w.p}));if(p&&typeof raw.sent==='string'&&raw.sent)S.sent=raw.sent;
   const o=raw.opt||{},one=(k,list)=>{if(list.includes(o[k]))S.opt[k]=o[k];};one('zoom',ZOOMS);one('tab',RIGHT);one('side',['tool','code']);one('low',LOW);one('auto',['next','same']);one('ribbon',['home','drawing','view','tools']);one('speed',SPEEDS);for(const k of ['lowOpen','round','grid','map','az'])if(typeof o[k]==='boolean')S.opt[k]=o[k];if(typeof o.help==='string')S.opt.help=o.help.slice(0,40);for(const [k,a,b]of [['right',250,900],['left',180,480],['down',90,600]])if(o[k]>=a&&o[k]<=b)S.opt[k]=o[k];if(o.shut&&typeof o.shut==='object')S.opt.shut=Object.fromEntries(Object.entries(o.shut).slice(0,60).filter(([,v])=>v===true||v===false));
  }
  if(!S.prog)take(G.blank(L));last=all();
 }
 const freeName=base=>{let n=1;while(S.files[base+n]||S.prog?.name===base+n)n++;return base+n;};
 return {S,KEY,ZOOMS,SPEEDS,open,take,change,commit,live,undo:()=>back('undo','redo'),redo:()=>back('redo','undo'),store,now,erase,load,code,good,freeName,listen(f){tell=f;}};
})();

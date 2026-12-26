// Open programs, saved programs, favorites and options of the Snap simulator. Everything stays in the browser.
const SnapState=(()=>{
 const G=SnapEngine,L=SNAP,KEY='controls-exchange-snap-sim-v1',S={docs:[],cur:0,files:{},favs:[],clip:null,opt:{zoom:200,grid:false,fig:true,dock:true,fam:1,tab:'props',help:'',right:340}};
 let tell=()=>{},timer=0,last='';const fresh=JSON.stringify(S.opt);
 const doc=()=>S.docs[S.cur],make=(prog,more={})=>({prog,dirty:false,file:'',undo:[],redo:[],page:'',x:0,y:0,merge:'',...more});
 const free=(base='Untitled')=>{const names=new Set([...S.docs.map(d=>d.prog.name),...Object.keys(S.files)]);let n=1;while(names.has(base+' '+n))n++;return base+' '+n;};
 function open(prog,more){S.docs.push(make(prog,more));S.cur=S.docs.length-1;tell('doc');}
 // Every change goes through here, so that Undo knows it. Changes with the same merge key in a row count as one.
 function change(fn,merge=''){const d=doc(),was=JSON.stringify(d.prog),r=fn(d.prog);commit(was,merge);return r;}
 function commit(was,merge=''){const d=doc();if(JSON.stringify(d.prog)===was)return false;if(!merge||d.merge!==merge){d.undo.push(was);if(d.undo.length>150)d.undo.shift();}d.merge=merge;d.redo=[];d.dirty=true;tell('prog');return true;}
 function back(from,to){const d=doc();if(!d[from].length)return;d[to].push(JSON.stringify(d.prog));d.prog=JSON.parse(d[from].pop());d.merge='';d.dirty=true;if(d.page&&!G.get(d.prog,d.page))d.page='';tell('prog');}
 function store(){clearTimeout(timer);timer=setTimeout(now,280);}
 // Opening the page writes nothing: only a change is written.
 const all=()=>JSON.stringify({v:2,cur:S.cur,docs:S.docs.map(d=>({prog:d.prog,dirty:d.dirty,file:d.file})),files:S.files,favs:S.favs,opt:S.opt});
 function erase(){clearTimeout(timer);Object.assign(S,{docs:[make(G.blank(L,'Untitled 1'))],cur:0,files:{},favs:[],clip:null});Object.assign(S.opt,JSON.parse(fresh));tell('doc');clearTimeout(timer);try{localStorage.removeItem(KEY);}catch{}last=all();}
 function now(){const text=all();if(text===last)return;try{localStorage.setItem(KEY,text);last=text;}catch{Wb.toast('The browser has no room left to save. Use File, Save a Copy.',true);}}
 function load(){
  let raw=null;try{raw=JSON.parse(localStorage.getItem(KEY));}catch{}
  const good=p=>{try{return G.sanitize(L,p);}catch{return null;}};
  if(raw&&typeof raw==='object'){
   for(const d of Array.isArray(raw.docs)?raw.docs.slice(0,30):[]){const p=good(d?.prog);if(p)S.docs.push(make(p,{dirty:!!d.dirty,file:typeof d.file==='string'?d.file:''}));}
   for(const [n,f]of Object.entries(raw.files||{}).slice(0,300)){const p=good(f?.prog);if(p)S.files[n.slice(0,60)]={prog:p,at:+f.at||0};}
   for(const f of Array.isArray(raw.favs)?raw.favs.slice(0,100):[]){const c=symbol(f?.clip,raw.v);if(c&&typeof f.name==='string')S.favs.push({name:f.name.slice(0,60),desc:String(f.desc||'').slice(0,200),clip:c});}
   const o=raw.opt||{};if(raw.v>1){if([50,100,150,200,300].includes(o.zoom))S.opt.zoom=o.zoom;if(typeof o.grid==='boolean')S.opt.grid=o.grid;if(L.families[o.fam])S.opt.fam=o.fam;}for(const k of ['fig','dock'])if(typeof o[k]==='boolean')S.opt[k]=o[k];if(['props','io','ivu','help'].includes(o.tab))S.opt.tab=o.tab;if(typeof o.help==='string')S.opt.help=o.help.slice(0,40);if(o.right>=260&&o.right<=900)S.opt.right=o.right;
   S.cur=Math.max(0,Math.min(S.docs.length-1,Number.isInteger(raw.cur)?raw.cur:0));
  }
  if(!S.docs.length)S.docs.push(make(G.blank(L,'Untitled 1')));
  last=all();
 }
 // A symbol is a piece of a program: a favorite, an exported file, or what is on the clipboard.
 function symbol(raw,v=1){try{const p=G.sanitize(L,{tool:'snap',v,items:raw.items,wires:raw.wires,sim:raw.sim}),ids=p.items.filter(i=>!i.page).map(i=>i.id);return ids.length?G.pick(p,ids):null;}catch{return null;}}
 return {S,KEY,doc,make,free,open,change,commit,undo:()=>back('undo','redo'),redo:()=>back('redo','undo'),store,now,erase,load,symbol,listen(f){tell=f;}};
})();

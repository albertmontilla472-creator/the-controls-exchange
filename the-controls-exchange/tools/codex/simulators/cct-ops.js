// Everything that changes a system: add, connect, rename, delete, copy, tables, ports and hardware. No drawing here, so that it can be tested alone.
const CCTOps=(()=>{
 const G=CCTEngine,T=CCT.types,B=CCTBuild,PV=G.PV,X=CCTState,{S}=X,{isIn,isOut,isTag}=B;
 const free=(names,base)=>{if(!names.has(base))return base;const m=/^(.*?)(?: (\d+))?$/.exec(base);let n=(+m[2]||1)+1;while(names.has(m[1]+' '+n))n++;return m[1]+' '+n;};
 const topNames=()=>new Set(S.sys.blocks.map(G.labelOf)),ioOf=b=>b.t==='hybrid'?b.io:b.blocks,edges=b=>ioOf(b).filter(x=>T[x.t].edge),all=(b=null)=>{const out=[],go=(list,box)=>{for(const x of list){out.push([x,box]);if(G.isBox(x))for(const p of [x,x.event,...(x.states||[])])if(p)go(p.blocks||[],x);for(const e of x.io||[])out.push([e,x]);}};go(b?[b]:S.sys.blocks,null);return out;};
 // The block that holds this drawing's box, with the lines around it.
 function around(path){const cut=path.lastIndexOf('/');if(cut<0)return {b:S.sys.blocks.find(b=>b.id===path),blocks:S.sys.blocks,wires:S.sys.wires,top:true};const up=path.slice(0,cut),m=/^(?:(e|\d+)\.)?(\w+)$/.exec(path.slice(cut+1)),box=X.boxOf(up),sec=m[1]===undefined?box:m[1]==='e'?box.event:box.states[m[1]];return {b:sec.blocks.find(x=>x.id===m[2]),blocks:sec.blocks,wires:sec.wires};}
 // Lines, tables and columns whose port is gone go too.
 function repair(sys=S.sys){
  const fix=(blocks,wires)=>{const by=new Map(blocks.map(b=>[b.id,b]));return wires.filter(w=>{const a=by.get(w.f[0]),z=by.get(w.t[0]),p=a&&G.portOf(a,w.f[1],'out'),q=z&&G.portOf(z,w.t[1],'in');return p&&q&&p.t===q.t;});};
  const go=b=>{if(b.t==='activity'){b.wires=fix(b.blocks,b.wires);b.blocks.forEach(go);}if(b.t==='hybrid'){b.event.wires=fix([...b.io,...b.event.blocks,{id:'State',t:'state',s:b.s}],b.event.wires);b.event.blocks.forEach(go);for(const s of b.states){s.wires=fix([...b.io,...s.blocks],s.wires);s.blocks.forEach(go);}}};
  sys.blocks.forEach(go);sys.wires=fix(sys.blocks,sys.wires);const by=new Map(sys.blocks.map(b=>[b.id,b]));for(const b of sys.blocks)if(b.track&&!by.has(b.track))delete b.track;
  sys.cols=sys.cols.filter(c=>by.has(c.m)&&G.portOf(by.get(c.m),c.port,'in'));sys.tables=sys.tables.filter(t=>by.has(t.src[0])&&G.portOf(by.get(t.src[0]),t.src[1],'out'));for(const t of sys.tables)for(const m of Object.keys(t.cells))if(!sys.cols.some(c=>c.m===m))delete t.cells[m];
  for(const b of sys.blocks)if(b.auto)for(const p of Object.keys(b.auto))if(!sys.cols.some(c=>c.m===b.id&&c.port===p)){delete b.auto[p];if(!Object.keys(b.auto).length)delete b.auto;}
 }
 // ---- Connections ----
 // An Enum port without a set takes the set of its new partner. A block that passes a value on gives the set to all its ports of that kind.
 function adopt(b,port,set){const t=T[b.t];if(isTag(b)){b.s=set;return;}(b.sets||={})[port]=set;if(t.pass)for(const n of t.pass)b.sets[n]=set;if(t.pair)for(const n of ['Input 1','Input 2'])b.sets[n]=set;if(t.mux&&/^I\d/.test(port))for(const p of [...G.insOf(b),...G.outsOf(b)])if(p.t==='e'&&(/^I\d/.test(p.name)||p.name===PV)&&!p.set)b.sets[p.name]=set;}
 const kind={b:'Boolean',e:'Enum',f:'Float'};
 // Why two ports cannot be connected, or an empty text.
 function why(s,f,t){
  const a=s.draw.find(b=>b.id===f[0]),z=s.draw.find(b=>b.id===t[0]);if(!a||!z)return 'Choose an output and an input.';const p=G.portOf(a,f[1],'out'),q=G.portOf(z,t[1],'in');if(!p||!q)return 'Choose an output and an input.';
  if(t[0]==='State'&&s.state!=='e')return 'The state is chosen in the event logic. Select the header of the state table first.';if(a===z)return 'A block cannot feed itself. Use a Last Value block between them.';if(z.auto?.[t[1]])return 'The State Tables drive this input.';if(s.wires.some(w=>w.t[0]===t[0]&&w.t[1]===t[1]))return 'This input has a connection already. Break it first.';
  if(p.t!==q.t&&!helper(a,z,p,q))return `The data types do not match: ${kind[p.t]} to ${kind[q.t]}.`;return '';
 }
 // Between an Activity Input and an Activity Output the tool adds the translation itself: Boolean to Enum, or an Enum with two states to Boolean.
 const helper=(a,z,p,q)=>!T[a.t].point&&!T[z.t].point&&isIn(a)&&isOut(z)&&((p.t==='b'&&q.t==='e')||(p.t==='e'&&q.t==='b'&&CCT.sets[p.set]?.[1].length===2));
 function connect(s,f,t){
  const no=why(s,f,t);if(no)return no;const a=s.draw.find(b=>b.id===f[0]),z=s.draw.find(b=>b.id===t[0]),p=G.portOf(a,f[1],'out'),q=G.portOf(z,t[1],'in');let n=X.nextId();
  const line=(f,t)=>{const w={id:'w'+n++,f,t};s.wires.push(w);if(s.top){S.sys.wires.includes(w)||S.sys.wires.push(w);}return w;};
  if(p.t!==q.t){const up=p.t==='b',b={id:'b'+n++,t:up?'b2e':'e2b',x:Math.round((a.x+z.x)/2),y:Math.round((a.y+z.y)/2),sets:up?(q.set?{State:q.set}:{}):{I1:p.set},p:{rows:[{c:[0],o:up?0:false},{c:[1],o:up?1:true}]}};s.blocks.push(b);line(f,[b.id,'I1']);line([b.id,'State'],t);return '';}
  if(p.t==='e'){if(p.set&&!q.set&&z.t!=='state')adopt(z,t[1],p.set);else if(!p.set&&q.set)adopt(a,f[1],q.set);}
  const w=line(f,t);if(far(s,a,z))w.hide=true;return '';
 }
 // A line that is long or goes back is drawn as a numbered mark.
 const far=(s,a,z)=>{if(a.x===undefined||z.x===undefined)return false;const d=z.x-a.x-B.sizeOf(a)[0];return d<16||d>620;};
 // ---- Add ----
 const place=(b,x,y)=>{b.x=Math.round(x/6)*6;b.y=Math.round(y/6)*6;return b;};
 // Default rows of a new table, as in the tool: off, on.
 function starter(b){const t=T[b.t];if(!t.table)return;const rows={b2e:[{c:[0],o:0},{c:[1],o:1}],e2b:[{c:[0],o:false},{c:[1],o:true}],chb:[{c:[1,'*'],o:true},{c:['*','*'],o:false}],che:[{c:[1,1],o:1},{c:['*','*'],o:0}]}[b.t];b.p={...b.p,rows};if(b.t==='che'){b.sets={...b.sets,I1:'onoff',State:'onoff'};b.dt={...b.dt,I2:'b'};}else if(b.t==='chb')b.sets={...b.sets,I1:'onoff',I2:'onoff'};else b.sets={...b.sets,[b.t==='b2e'?'State':'I1']:'onoff'};}
 function insert(s,type,x,y,{set,name}={}){
  const t=T[type],id=(t.point?'p':'b')+X.nextId(),b={id,t:type};place(b,x,y);
  if(t.edge){const used=new Set(edges(s.b).map(e=>e.name));b.name=free(used,name||t.name);if(t.t==='e')b.s=set||'onoff';ioOf(s.b).push(b);return b;}
  if(type==='text')b.text=name||'Text';if(type==='activity')Object.assign(b,{name:name||'Activity',blocks:[],wires:[]});if(type==='hybrid')Object.assign(b,{name:name||'Hybrid Activity',s:set||'onoff',io:[],stateAt:{x:900,y:24},event:{blocks:[],wires:[]},states:CCT.sets[set||'onoff'][1].map(()=>({blocks:[],wires:[]}))});
  starter(b);if(t.constant&&t.outs[0].t==='e')b.sets={[PV]:set||'onoff'};s.blocks.push(b);return b;
 }
 function dropIn(s,b,x,y){const c=X.copy(b,X.nextId()).b;delete c.cat;delete c.lib;place(c,x,y);s.blocks.push(c);return c;}
 function addModule(cat,lib,name=''){const m=CCTModules.list[lib],id=X.nextId(),b=CCTModules.make(lib,'m'+id,{name:free(topNames(),name||m.name)}),c=X.copy(b,id+1).b;c.id='m'+id;c.cat=cat;S.sys.blocks.push(spot(c));return c;}
 function addBox(cat,type,{name='',set='onoff',b=null}={}){const id=X.nextId();let c;if(b){c=X.copy(b,id+1).b;c.id='m'+id;delete c.auto;}else c=type==='activity'?{id:'m'+id,t:'activity',blocks:[],wires:[]}:{id:'m'+id,t:'hybrid',s:set,io:[],stateAt:{x:900,y:24},event:{blocks:[],wires:[]},states:CCT.sets[set][1].map(()=>({blocks:[],wires:[]}))};c.name=free(topNames(),name||b?.name||(type==='activity'?'Activity':'Hybrid Activity'));c.cat=cat;S.sys.blocks.push(spot(c));return c;}
 function addPoint(cat,def,name=''){const out=/out$/.test(cat),b={id:'p'+X.nextId(),t:out?'pout':'pin',cat,name:free(topNames(),name||def.name),desc:def.desc||'',k:def.k,d:def.d??(def.k==='b'?false:0)};if(def.s)b.s=def.s;if(def.u)b.u=def.u;if(def.hw)b.hw=[...def.hw];if(def.sensor)b.sensor=true;S.sys.blocks.push(spot(b));return b;}
 // A new module goes under the drawing of the connections, in the column of its kind.
 function spot(b){const near=S.sys.blocks.filter(x=>x!==b&&x.cat===b.cat&&x.x!==undefined),list=S.sys.blocks.filter(x=>x!==b&&x.x!==undefined),col={net:0,in:0,misc:0,sp:1,gen:2,ctl:3,netout:4,out:4,miscout:4}[b.cat]??1,x=near.length?Math.max(...near.map(q=>q.x)):30+col*300;b.x=x;b.y=24;const [w,h]=B.sizeOf(b);const hits=()=>list.find(q=>{const [a,c]=B.sizeOf(q);return b.x<q.x+a+20&&b.x+w+20>q.x&&b.y<q.y+c+16&&b.y+h+16>q.y;});for(let q=hits();q;q=hits())b.y=q.y+B.sizeOf(q)[1]+24;return b;}
 // ---- Remove, copy, rename ----
 function remove(s,ids,wire=''){
  const gone=new Set(ids);if(wire){const drop=list=>{const k=list.findIndex(w=>w.id===wire);if(k>=0)list.splice(k,1);};drop(s.wires);if(s.top)drop(S.sys.wires);}
  if(!gone.size)return;const strip=list=>{for(let k=list.length-1;k>=0;k--)if(gone.has(list[k].id))list.splice(k,1);};
  if(s.top){strip(S.sys.blocks);S.sys.tables=S.sys.tables.filter(t=>!gone.has(t.src[0]));for(const id of gone)S.sel.delete(id);}else{strip(s.blocks);if(s.b.t==='hybrid')strip(s.b.io);}
  repair();
 }
 // What is on the clipboard: copies of blocks and of the lines between them.
 let clip=null;
 function take(s,ids){const pick=s.draw.filter(b=>ids.has(b.id)&&b.t!=='state'&&!T[b.t].point&&!s.top);if(!pick.length)return false;const has=new Set(pick.map(b=>b.id));clip=JSON.stringify({blocks:pick,wires:s.wires.filter(w=>has.has(w.f[0])&&has.has(w.t[0]))});return true;}
 function paste(s,dx=30,dy=30){
  if(!clip||s.top)return [];const {blocks,wires}=JSON.parse(clip),ids=new Map(),out=[];let n=X.nextId();
  for(const b of blocks){const r=X.copy(b,n);n=r.next;ids.set(b.id,r.b.id);place(r.b,(b.x||0)+dx,(b.y||0)+dy);const t=T[b.t];if(t.edge){const used=new Set(edges(s.b).map(e=>e.name));r.b.name=free(used,b.name+' (Copy)');ioOf(s.b).push(r.b);}else{if(!t.text)r.b.name=G.labelOf(b)+' (Copy)';s.blocks.push(r.b);}out.push(r.b.id);}
  for(const w of wires)s.wires.push({...w,id:'w'+n++,f:[ids.get(w.f[0]),w.f[1]],t:[ids.get(w.t[0]),w.t[1]]});return out;
 }
 // The name of an Activity Input or Output is also the name of a port of its box, so the lines outside follow.
 function rename(s,b,name){
  name=name.trim().slice(0,80);if(!T[b.t].edge||s.top){if(s.top||T[b.t].point){b.name=name&&name!==G.labelOf(b)?free(topNames(),name):name?b.name:T[b.t].point?b.name:undefined;if(!b.name)delete b.name;}else if(name)b.name=name;else if(!G.isBox(b))delete b.name;return;}
  const old=b.name,side=isIn(b)?'in':'out',used=new Set(edges(s.b).filter(e=>e!==b).map(e=>e.name));name=free(used,name||T[b.t].name);if(name===old)return;b.name=name;const up=around(s.path);for(const w of up.wires){if(side==='in'&&w.t[0]===up.b.id&&w.t[1]===old)w.t[1]=name;if(side==='out'&&w.f[0]===up.b.id&&w.f[1]===old)w.f[1]=name;}
  for(const k of ['v','sets','units','ex','auto'])if(up.b[k]&&old in up.b[k]){up.b[k][name]=up.b[k][old];delete up.b[k][old];}if(s.b.def===old)s.b.def=name;if(up.top){for(const c of S.sys.cols)if(side==='in'&&c.m===up.b.id&&c.port===old)c.port=name;for(const t of S.sys.tables)if(side==='out'&&t.src[0]===up.b.id&&t.src[1]===old)t.src[1]=name;}
 }
 // ---- Values, ports, units ----
 function setValue(b,port,v,side='in'){if(isTag(b)||T[b.t].point){b.d=v;return;}if(G.isBox(b)){const e=edges(b).find(e=>e.name===port&&(side==='in'?isIn(e):isOut(e)));if(e)e.d=v;return;}(b.v||={})[port]=v;}
 function setUnit(b,port,u){if(isTag(b)||T[b.t].point){b.u=u;return;}if(G.isBox(b)){const e=edges(b).find(e=>e.name===port);if(e)e.u=u;return;}(b.units||={})[port]=u;}
 function setSet(b,port,s){if(isTag(b)||T[b.t].point){b.s=s;if(!CCT.sets[s][1][b.d])b.d=0;return;}if(G.isBox(b)){const e=edges(b).find(e=>e.name===port);if(e)e.s=s;return;}adopt(b,port,s);const p=G.portOf(b,port,'in')||G.portOf(b,port,'out');if(b.v&&typeof b.v[port]==='number'&&!CCT.sets[s][1][b.v[port]])b.v[port]=0;if(T[b.t].table)b.p.rows=b.p.rows.filter(r=>G.insOf(b).filter(q=>/^I\d+$/.test(q.name)).every((q,k)=>{const c=r.c[k],n=c==='*'||c===undefined?0:+String(c).replace('!','');return n<X.statesOf(q).length;})&&(port!=='State'||typeof r.o==='boolean'||r.o<X.statesOf(p).length));}
 function setPrec(b,port,n){if(isTag(b)||T[b.t].point)b.prec={[PV]:n};else if(G.isBox(b)){const e=edges(b).find(e=>e.name===port);if(e)e.prec={[PV]:n};}else (b.prec||={})[port]=n;}
 // Which ports a supervisory system sees. Ports with a short name are exposed from the start.
 const isBac=(b,p)=>b.bac?.[p.name]??!!p.std,bacnet=(b,port,on)=>{(b.bac||={})[port]=on;};
 function expose(b,port,on){if(G.isBox(b)){const e=edges(b).find(e=>e.name===port);if(e){if(on)delete e.ex;else e.ex=false;}return;}(b.ex||={})[port]=on;}
 // The enumeration set of a hybrid. Returns the names of states that would lose their logic.
 function restate(b,set,force=false){const now=CCT.sets[b.s][1],next=CCT.sets[set][1],lost=b.states.map((s,k)=>k>=next.length&&(s.blocks.length||s.wires.length)?now[k]:'').filter(Boolean);if(lost.length&&!force)return lost;b.s=set;b.states=next.map((_,k)=>b.states[k]||{blocks:[],wires:[]});return [];}
 const canGrow=b=>!!T[b.t]?.grow;
 // The same on a copy in the Details window, which is not part of the system yet.
 function resize2(b,n){const g=T[b.t].grow;b.n=Math.max(g.min||1,Math.min(g.max||20,n));if(T[b.t].table)for(const r of b.p?.rows||[]){r.c.length=Math.min(r.c.length,b.n);while(r.c.length<b.n)r.c.push('*');}}
 const PMAPS=['v','sets','units','dt','ex','bac','prec'];
 function swapPorts(b,s,i,j){const a='I'+i,z='I'+j;for(const k of PMAPS)if(b[k]){const m=b[k],x=m[a],y=m[z];if(y===undefined)delete m[a];else m[a]=y;if(x===undefined)delete m[z];else m[z]=x;}for(const r of b.p?.rows||[])[r.c[i-1],r.c[j-1]]=[r.c[j-1]??'*',r.c[i-1]??'*'];if(b.p?.map)b.p.map=b.p.map.map(v=>v===i?j:v===j?i:v);for(const w of s.wires)if(w.t[0]===b.id){if(w.t[1]===a)w.t[1]=z;else if(w.t[1]===z)w.t[1]=a;}}
 function dropPort(b,s,i){const n=b.n||T[b.t].grow.min||1;for(let k=s.wires.length-1;k>=0;k--)if(s.wires[k].t[0]===b.id&&s.wires[k].t[1]==='I'+i)s.wires.splice(k,1);for(let k=i;k<n;k++)swapPorts(b,s,k,k+1);for(const k of PMAPS)if(b[k])delete b[k]['I'+n];for(const r of b.p?.rows||[])r.c.length=Math.min(r.c.length,n-1);if(b.p?.map)b.p.map=b.p.map.map(v=>v===n?0:v);b.n=n-1;}
 function resize(b,n){const g=T[b.t].grow;b.n=Math.max(g.min||1,Math.min(g.max||20,n));for(const k of ['v','sets','units','dt','ex'])if(b[k])for(const p of Object.keys(b[k]))if(/^I\d+$/.test(p)&&+p.slice(1)>b.n)delete b[k][p];if(T[b.t].table)for(const r of b.p?.rows||[]){r.c.length=Math.min(r.c.length,b.n);while(r.c.length<b.n)r.c.push('*');}repair();}
 // ---- State tables ----
 const tableName=t=>{const b=S.sys.blocks.find(x=>x.id===t.src[0]);return t.name||(b?G.labelOf(b)+(T[b.t].point?'':'.'+t.src[1]):'?');},colName=c=>{const b=S.sys.blocks.find(x=>x.id===c.m);return c.name||(b?G.labelOf(b)+(T[b.t].point?'':'.'+c.port):'?');};
 function addTable(src,name='',at=S.sys.tables.length){const b=S.sys.blocks.find(x=>x.id===src[0]),n=X.statesOf(G.portOf(b,src[1],'out')).length,t={id:'t'+X.nextId(),src,cells:{}};if(name)t.name=name;for(const c of S.sys.cols)t.cells[c.m]=Array(n).fill('*');S.sys.tables.splice(at,0,t);return t;}
 function addCol(m,port,name=''){const b=S.sys.blocks.find(x=>x.id===m);S.sys.cols.push({m,port,...(name?{name}:{})});(b.auto||={})[port]=true;S.sys.wires=S.sys.wires.filter(w=>!(w.t[0]===m&&w.t[1]===port));for(const t of S.sys.tables){const src=S.sys.blocks.find(x=>x.id===t.src[0]);t.cells[m]=Array(X.statesOf(G.portOf(src,t.src[1],'out')).length).fill('*');}}
 function dropCol(k){const c=S.sys.cols.splice(k,1)[0],b=S.sys.blocks.find(x=>x.id===c.m);for(const t of S.sys.tables)delete t.cells[c.m];if(b?.auto){delete b.auto[c.port];if(!Object.keys(b.auto).length)delete b.auto;}}
 // Columns with a state that no table settles.
 const openCols=()=>S.sys.cols.filter(c=>!S.sys.tables.some(t=>(t.cells[c.m]||[]).every(v=>v!=='*')));
 // ---- Involvement: what an output depends on ----
 function involved(ids){const seen=new Set(ids),todo=[...ids],w=S.sys.wires;while(todo.length){const id=todo.pop(),add=k=>{if(!seen.has(k)){seen.add(k);todo.push(k);}};for(const x of w)if(x.t[0]===id)add(x.f[0]);const b=S.sys.blocks.find(x=>x.id===id);if(b?.track)add(b.track);if(b?.auto&&S.sys.cols.some(c=>c.m===id)){const got=S.mode==='sim'&&S.sim?.pick[id];if(got){add(S.sys.tables.find(t=>t.id===got.table)?.src[0]);}else for(const t of S.sys.tables)if((t.cells[id]||[]).some(v=>v!=='*'))add(t.src[0]);}}seen.delete(undefined);return seen;}
 // ---- Controller ----
 // Slots by type, from the maker's public catalog pages. U = universal, C = configurable.
 const MODELS=[
  {id:'MS-FEC1611-0',kind:'Field Equipment Controller',for:['fc','ahu','custom'],slots:{UI:2,BI:1,BO:3,CO:4},max:[3000,7000]},
  {id:'MS-FEC2611-0',kind:'Field Equipment Controller',for:['fc','ahu','custom'],slots:{UI:6,BI:2,BO:3,AO:2,CO:4},max:[3000,7000]},
  {id:'MS-FAC2611-0',kind:'Advanced Application Field Equipment Controller',for:['fc','ahu','custom'],slots:{UI:6,BI:2,BO:3,AO:2,CO:4},max:[3000,7000]},
  {id:'M4-CGM04060-0',kind:'General Purpose Application Controller',for:['fc','ahu','custom'],slots:{UI:3,BI:1,CO:4,BO:2},max:[3000,7000]},
  {id:'M4-CGM09090-0',kind:'General Purpose Application Controller',for:['fc','ahu','custom'],slots:{UI:7,BI:2,CO:4,AO:2,BO:3},max:[6000,14000]},
  {id:'MS-VMA1630-0',kind:'VAV Box Controller',for:['vav','custom'],slots:{UI:3,BO:3,CO:2,VP:1,ACT:1},max:[3000,7000]},
  {id:'M4-CVM03050-0',kind:'VAV Box Controller',for:['vav','custom'],slots:{UI:3,CO:2,BO:3,VP:1,ACT:1},max:[3000,7000]}];
 const model=id=>MODELS.find(m=>m.id===id);
 const need=b=>!b.hw||b.hw[0]==='SA'?null:/Velocity/.test(b.hw[1])?['VP']:/Stepper/.test(b.hw[1])?['ACT']:{UI:['UI'],AI:['AI','UI'],BI:['BI','UI'],AO:['AO','CO'],BO:['BO','CO'],PAO:['PAO'],RO:['RO']}[b.hw[0]]||[b.hw[0]];
 // Points take the slots one after another: the special slot first, then a universal or configurable one.
 function assign(sys=S.sys,m=model(sys.hw?.model)){
  const pts=sys.blocks.filter(b=>T[b.t].point&&['in','out'].includes(b.cat)&&need(b)),left=m?{...m.slots}:{},count={},out=[],lost=[],fixed=sys.hw?.at||{},taken=new Set(Object.values(fixed));
  const spots=m?Object.entries(m.slots).flatMap(([k,n])=>Array.from({length:n},(_,j)=>k==='VP'?'Integrated VP':k==='ACT'?'Integrated Actuator':k+'-'+(j+1))):[];const kindOf=s=>s==='Integrated VP'?'VP':s==='Integrated Actuator'?'ACT':s.split('-')[0],used=new Set();
  for(const b of pts)if(spots.includes(fixed[b.id])&&need(b).includes(kindOf(fixed[b.id]))&&!used.has(fixed[b.id])){used.add(fixed[b.id]);out.push([b,fixed[b.id]]);}
  for(const b of pts){if(out.some(o=>o[0]===b))continue;let s;if(b.hw[0]==='PAO'&&!/Stepper/.test(b.hw[1])){const two=spots.filter(q=>!used.has(q)&&['BO','CO'].includes(kindOf(q))).slice(0,2);if(two.length===2){two.forEach(q=>used.add(q));out.push([b,two.join(' and ')]);continue;}}else for(const k of need(b)){s=spots.find(q=>!used.has(q)&&kindOf(q)===k);if(s)break;}if(s){used.add(s);out.push([b,s]);}else lost.push(b);}
  for(const [b,s]of out)count[b.id]=s;return {pts,out,lost,spots,used,kindOf,at:count,left};
 }
 // The share of the controller's object memory. Every module, block, line and table counts as one object or more.
 function capacity(){if(!S.sys)return 0;let n=60;for(const [b]of all())n+=T[b.t].box?6:T[b.t].point?8:3;for(const t of S.sys.tables)n+=4+Object.keys(t.cells).length;const m=model(S.sys.hw?.model);return Math.min(999,Math.round(n/(m?.max[0]||3000)*100));}
 return {free,ioOf,edges,all,around,repair,adopt,why,connect,insert,dropIn,addModule,addBox,addPoint,remove,take,paste,hasClip:()=>!!clip,rename,setValue,setUnit,setSet,setPrec,isBac,bacnet,expose,restate,canGrow,resize,resize2,swapPorts,dropPort,tableName,colName,addTable,addCol,dropCol,openCols,involved,MODELS,model,need,assign,capacity,place,far,spot,kind};
})();

// The Logic tab: Activities tree, block palette and the logic diagram with its tools.
const CCTLogic=(()=>{
 const {$,h,on,toast,menu,track,plain,treeRow}=Wb,{ci}=CCTIcons,G=CCTEngine,T=CCT.types,B=CCTBuild,D=CCTDraw,O=CCTOps,X=CCTState,{S}=X,{isIn,isOut,isTag}=B,PV=G.PV;
 const V={view:{},tool:'select',link:null,arm:null,trace:false,open:new Set(['root','sp','gen','ctl']),pOpen:new Set(['pal']),filter:'',plan:null,key:'',moved:false,space:false},FOLDERS=['Activity Inputs','Activity Outputs',...CCT.folders];
 // The rest of the window fills these in.
 const act={refresh(){},note(){},details(){},moduleMenu(){return [];},help(){},command(){},wizard(){},rename(){},ports(){},clone(){},element(){},exportBox(){},insertLogic(){},finder(){},label(){},pane(){},linkPick(){}};
 const running=()=>S.mode==='sim',edit=()=>S.mode==='config',find=(s,id)=>s?.draw.find(b=>b.id===id);
 // ---- What the diagram shows ----
 function value(s,live,w){
  const a=find(s,w.f[0]),z=find(s,w.t[0]),r=live.rt?.b[w.f[0]],o=r?.o[w.f[1]];if(!a||!o)return '';const p=G.portOf(a,w.f[1],'out'),text=(v,ok=true)=>G.show(v,p)+(p.unit==='%'?'%':'')+(ok?'':' ?'),raw=r.raw?.[w.f[1]];
  if(!live.live){const now=z&&isOut(z)&&!T[z.t].point?live.r?.o[z.name]:null;return text(o.v,o.ok)+(now?' , '+text(now.v,now.ok):'');}
  return S.sim.test[key(s,a)]?.[w.f[1]]!==undefined&&raw!==undefined?text(raw)+' , '+text(o.v):text(o.v,o.ok);
 }
 // The name under which the running system keeps a command for this block.
 const key=(s,b)=>s.top?b.id:s.path.split('/')[0]+'/'+b.id;
 // The part of the drawing that belongs to the chosen block: lines in and out, with the blocks at their ends.
 function traced(s){if(!V.trace||!S.pick.size)return null;const out=new Set();for(const w of s.wires)if(S.pick.has(w.f[0])||S.pick.has(w.t[0])){out.add(w.id);out.add(w.f[0]);out.add(w.t[0]);}return out;}
 function model(s){const live=X.rtIn(s),l=V.link;return {blocks:s.draw,wires:s.wires,sel:S.pick,wsel:S.wire,def:s.b?.def,state:s.state,stateName:s.b?.sn||'State',active:s.b?.t==='hybrid'&&S.sim?X.rtOf(s.path)?.state:undefined,trace:traced(s),noFlags:S.opt.hideFlags,value:live?w=>value(s,live,w):null,green:l?(b,p,side)=>side!==l.side&&b.id!==l.id&&!(l.side==='o'?O.why(s,[l.id,l.port],[b.id,p]):O.why(s,[b.id,p],[l.id,l.port])):null};}
 function draw(){
  const s=X.scope(),world=$('world');if(!s||S.opt.tab!=='logic'){return;}V.key=s.path+'|'+s.state;V.plan=D.plan({blocks:s.draw,wires:s.wires});
  const m=model(s);world.innerHTML=D.diagram(m,V.plan||D.plan(m));if(!V.view[s.path])fit(false);turn();$('board').classList.toggle('wand',!!V.link);$('board').classList.toggle('panning',V.tool==='pan');$('board').classList.toggle('arming',!!V.arm);
  $('board').setAttribute('aria-label','Logic diagram: '+X.names(s.path).join(', ')+(s.state===null||s.state===undefined?'':', '+(s.state==='e'?'event logic':'state '+CCT.sets[s.b.s][1][s.state]))+'. '+Wb.plural(s.draw.filter(b=>b.t!=='state').length,'block'));$('board-empty').textContent=s.top?'Add modules and points on the Control tab. Their connections show here.':'Drag a block from the palette, or click it and then click here.';$('board-empty').hidden=s.draw.some(b=>b.t!=='state')||(s.b?.t==='hybrid');
 }
 // While the system runs only the texts change, unless the shown state does.
 function tick(){if(S.opt.tab!=='logic')return;const s=X.scope();if(!s)return;if(V.key!==s.path+'|'+s.state||(s.b?.t==='hybrid'&&V.active!==X.rtOf(s.path)?.state)){V.active=s.b?.t==='hybrid'?X.rtOf(s.path)?.state:undefined;draw();tools();return;}const g=$('world').querySelector('.vals');if(g)g.innerHTML=D.vals(model(s),V.plan);}
 // ---- Zoom and move ----
 const view=()=>V.view[S.path]||{x:20,y:20,k:1},turn=()=>{const v=view();for(const id of ['world','rubber','frame'])$(id).setAttribute('transform',`translate(${v.x.toFixed(1)} ${v.y.toFixed(1)}) scale(${v.k.toFixed(4)})`);$('zoom').textContent=Math.round(v.k*100)+'%';},size=()=>{const r=$('board').getBoundingClientRect();return [r.width||900,r.height||400];};
 function fit(show=true,how='all'){const s=X.scope();if(!s)return;const [x,y,w,H]=D.box(s.draw),[a,b]=size(),pad=16,right=44,kw=(a-pad-right)/w,kh=(b-pad*2)/H,k=Math.max(.12,Math.min(show?1.6:1,how==='w'?kw:how==='h'?kh:show?Math.min(kw,kh):Math.max(.5,Math.min(kw,kh))));V.view[s.path]={x:pad-x*k+Math.max(0,how==='all'&&show?(a-pad-right-w*k)/2:0),y:pad-y*k,k};if(show)turn();}
 function zoom(f,cx,cy){const v=view(),[a,b]=size(),x=cx??a/2,y=cy??b/2,k=Math.max(.12,Math.min(4,v.k*f));V.view[S.path]={x:x-(x-v.x)*k/v.k,y:y-(y-v.y)*k/v.k,k};turn();}
 const move=(dx,dy)=>{const v=view();V.view[S.path]={...v,x:v.x+dx,y:v.y+dy};turn();},spot=e=>{const r=$('board').getBoundingClientRect(),v=view();return [(e.clientX-r.left-v.x)/v.k,(e.clientY-r.top-v.y)/v.k];};
 // Brings a block into view when a tree or a table chose it.
 function reveal(id){const s=X.scope(),b=find(s,id);if(!b)return;const v=view(),[a,c]=size(),[w,H]=B.sizeOf(b),x=v.x+b.x*v.k,y=v.y+b.y*v.k;if(x<10||y<10||x+w*v.k>a-50||y+H*v.k>c-10){V.view[S.path]={k:v.k,x:a/2-(b.x+w/2)*v.k,y:c/2-(b.y+H/2)*v.k};turn();}}
 function go(path,pick){if(!X.scope(path))return;const same=S.path===path;S.path=path;if(!same){S.pick.clear();S.wire='';V.link=null;V.arm=null;}if(pick){S.pick.clear();S.pick.add(pick);}for(let k=path.lastIndexOf('/');k>0;k=path.lastIndexOf('/',k-1))V.open.add(path.slice(0,k));const top=S.sys.blocks.find(b=>b.id===path.split('/')[0]);if(top?.cat)V.open.add(top.cat);act.refresh();$('acts').querySelector('.row.on')?.scrollIntoView({block:'nearest'});if(pick)reveal(pick);}
 const drop=()=>{V.link=null;V.arm=null;$('rubber').setAttribute('d','');};
 // ---- Changing things ----
 function insert(arm,x,y){
  const s=X.scope();if(!edit()||!s||s.top)return;V.arm=null;let b;const make=(more={})=>{X.change(()=>{b=arm.b?O.dropIn(s,arm.b,x,y):O.insert(s,arm.t,x,y,more);const [w,H]=B.sizeOf(b);O.place(b,x-w/2,y-Math.min(H/2,30));});S.pick=new Set([b.id]);S.wire='';act.refresh();act.note(G.labelOf(b)+' added.');};
  if(arm.t==='hybrid'||(!arm.b&&(arm.t==='conste'||arm.t==='ine'||arm.t==='oute')))act.finder(arm.t==='hybrid'?'Which states does the hybrid have?':'Which enumeration set?','onoff').then(set=>{if(set)make({set});else act.refresh();});
  else if(arm.t==='text')Wb.ask('Text','Text',' ',{rows:4,max:400}).then(t=>{if(t)make({name:t});else act.refresh();});else make();
 }
 function connect(id,port,side){
  const s=X.scope(),l=V.link;if(!l){V.link={id,port,side};const b=find(s,id);act.note('Connecting '+G.labelOf(b)+', '+port+'. Click a green port, or press Esc.');draw();return;}
  drop();if(l.id===id&&l.port===port){act.note('');draw();return;}if(l.side===side){V.link={id,port,side};draw();return;}
  const [f,t]=l.side==='o'?[[l.id,l.port],[id,port]]:[[id,port],[l.id,l.port]];const no=O.why(s,f,t);if(no){toast(no,true);draw();return;}X.change(()=>O.connect(s,f,t));act.note('Connected.');act.refresh();
 }
 async function remove(){
  const s=X.scope();if(!edit()||!s)return;if(S.wire){const w=S.wire;S.wire='';X.change(()=>O.remove(s,[],w));act.note('Connection deleted.');act.refresh();return;}const ids=[...S.pick].filter(id=>id!=='State');if(!ids.length)return;
  const names=ids.map(id=>G.labelOf(find(s,id)));if(!await Wb.sure('Confirm',ids.length===1?`Delete ${names[0]}?`:`Delete these ${ids.length} blocks?`,'Yes','No'))return;S.pick.clear();X.change(()=>O.remove(s,ids));X.tidy();act.refresh();
 }
 const copy=()=>{const s=X.scope();if(O.take(s,S.pick)){toast(S.pick.size===1?'Copied.':S.pick.size+' blocks copied.');}},paste=(dx,dy)=>{const s=X.scope();if(!edit()||!O.hasClip()||s.top)return;let ids=[];X.change(()=>{ids=O.paste(s,dx,dy);});S.pick=new Set(ids);S.wire='';act.refresh();},duplicate=()=>{copy();paste();};
 function align(how){const s=X.scope(),list=s.draw.filter(b=>S.pick.has(b.id));if(list.length<2)return;X.change(()=>{const first=list[0],[w,H]=B.sizeOf(first);for(const b of list.slice(1)){const [a,c]=B.sizeOf(b);if(how==='left')b.x=first.x;if(how==='right')b.x=first.x+w-a;if(how==='center')b.x=first.x+(w-a)/2;if(how==='top')b.y=first.y;if(how==='bottom')b.y=first.y+H-c;if(how==='middle')b.y=first.y+(H-c)/2;}});act.refresh();}
 const alignMenu=()=>{const off=!edit()||S.pick.size<2,i=(label,how)=>({label,run:off?undefined:()=>align(how)});return [i('Left','left'),i('Horizontal Center','center'),i('Right','right'),i('Top','top'),i('Vertical Center','middle'),i('Bottom','bottom')];};
 // ---- Menus ----
 function blockMenu(b){
  const s=X.scope(),cfg=edit(),gray=f=>cfg?f:undefined;if(s.top)return act.moduleMenu(b);if(b.t==='state')return [{label:'Change States…',run:gray(()=>act.details(b,s))}];const box=G.isBox(b),tag=isTag(b),text=T[b.t].text;
  return [{label:'View',sub:[{label:'Details…',run:text?undefined:()=>act.details(b,s)},{label:'Logic',run:box?()=>go(X.child(s,b.id)):undefined}]},{label:'Help',icon:'help',run:()=>act.help(b)},'-',{label:'Commands…',run:running()&&!text?()=>act.command(b,s):undefined},{label:'Expose Ports',sub:[{label:'For Connection…',run:gray(tag||text?undefined:()=>act.ports(b,s,'con'))},{label:'For BACnet…',run:gray(tag||text?undefined:()=>act.ports(b,s,'bac'))}]},'-',{label:'Rename…',key:'F2',run:gray(()=>act.rename(b,s))},{label:'Delete',key:'Del',run:gray(remove)},{label:'Duplicate',key:'Ctrl+D',run:gray(duplicate)},{label:'Copy',key:'Ctrl+C',run:gray(copy)},{label:'Paste',key:'Ctrl+V',run:gray(O.hasClip()?()=>paste():undefined)},{label:'Align',sub:alignMenu()},{label:'Clone Ports…',run:gray(O.canGrow(b)?()=>act.clone(b,s):undefined)},'-',{label:'Select Default Element…',run:gray(tag||text?undefined:()=>act.element(b))},{label:'Export Module…',run:gray(box?()=>act.exportBox(b):undefined)},{label:'Insert Logic…',run:gray(box?()=>act.insertLogic(b):undefined)}];
 }
 function wireMenu(id){const s=X.scope(),w=s.wires.find(x=>x.id===id),g=s.wires.filter(x=>x.f[0]===w.f[0]&&x.f[1]===w.f[1]),cfg=edit()&&true,set=v=>X.change(()=>{for(const x of v.all?g:[w])if(v.hide)x.hide=true;else delete x.hide;});return [{label:'Hide',run:cfg&&!w.hide?()=>{set({hide:true});act.refresh();}:undefined},{label:'Unhide',run:cfg&&w.hide?()=>{set({hide:false});act.refresh();}:undefined},{label:'Hidden Edge Label…',run:cfg&&w.hide?()=>act.label(w,g):undefined},'-',{label:'Delete',key:'Del',run:cfg?remove:undefined}];}
 const boardMenu=(x,y)=>{const s=X.scope(),cfg=edit()&&!s.top;return [{label:'Paste',key:'Ctrl+V',run:cfg&&O.hasClip()?()=>paste():undefined},{label:'Launch Wizard…',run:cfg?()=>act.wizard(x,y):undefined},{label:'Insert Logic…',run:cfg?()=>act.insertLogic(s.b):undefined},'-',{label:'Align',sub:alignMenu()},{label:'Fit to Window',key:'Ctrl+F',run:()=>fit()},{label:'Fit to Width',key:'Ctrl+H',run:()=>fit(true,'w')},{label:'Fit to Height',key:'Ctrl+E',run:()=>fit(true,'h')}];};
 // ---- Mouse, pen and touch ----
 const portAt=el=>{const p=el?.closest?.('[data-port]');return p?{id:p.closest('.cb').dataset.id,port:p.dataset.port,side:p.dataset.side}:null;};
 const fingers=new Map();let pinch=null;
 function down(e){
  const board=$('board');board.focus({preventScroll:true});if(e.pointerType==='touch'){fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size===2){pinch=gap();V.cancel?.();return;}}
  if(e.button===2||fingers.size>1)return;const s=X.scope();if(!s)return;const x0=e.clientX,y0=e.clientY,[wx,wy]=spot(e),port=portAt(e.target),blk=e.target.closest('.cb'),state=e.target.closest('[data-state]'),wire=e.target.closest('[data-wire]');let moved=false,dead=false;V.cancel=()=>{dead=true;};
  const far=m=>{moved||=Math.hypot(m.clientX-x0,m.clientY-y0)>(e.pointerType==='touch'?9:4);return moved&&!dead&&fingers.size<2;};
  const pan=()=>{let lx=x0,ly=y0;track(e,m=>{if(!far(m))return;move(m.clientX-lx,m.clientY-ly);lx=m.clientX;ly=m.clientY;},()=>{if(!moved&&!dead&&e.button===0){if(V.link||V.arm){drop();act.note('');}S.pick.clear();S.wire='';act.refresh();}});};
  if(e.button===1||V.tool==='pan'||V.space){e.preventDefault();pan();return;}
  if(V.arm){track(e,far,u=>{if(!moved&&!dead)insert(V.arm,...spot(u));});return;}
  if(port&&edit()&&(V.tool==='connect'||V.link||e.target.classList.contains('tip')||!isTag(find(s,port.id)))){
   track(e,m=>{if(!far(m))return;if(!V.link){V.link=port;draw();}rubber(m);},u=>{if(dead)return;if(!moved){connect(port.id,port.port,port.side);return;}const to=portAt(document.elementFromPoint(u.clientX,u.clientY));$('rubber').setAttribute('d','');if(to&&(to.id!==port.id||to.port!==port.port))connect(to.id,to.port,to.side);else{drop();draw();}});return;}
  if(state){const id=state.dataset.state,p=S.path;if(e.shiftKey||!edit()){pickState(p,id);return;}drag(e,s,'State',far,()=>pickState(p,id));return;}
  if(wire&&!V.link){S.wire=wire.dataset.wire;S.pick.clear();act.refresh();return;}
  if(blk&&!V.link){const id=blk.dataset.id,many=e.ctrlKey||e.metaKey||e.shiftKey;if(many){if(S.pick.has(id))S.pick.delete(id);else S.pick.add(id);S.wire='';act.refresh();return;}const only=S.pick.has(id)&&S.pick.size>1;if(!S.pick.has(id)){S.pick=new Set([id]);S.wire='';act.refresh();}else S.wire='';drag(e,s,id,far,()=>{if(only){S.pick=new Set([id]);act.refresh();}});return;}
  if(e.pointerType==='touch'||V.link){pan();return;}
  // A frame around several blocks.
  track(e,m=>{if(!far(m))return;const [a,b]=spot(m);$('frame').setAttribute('d',`M${wx} ${wy}H${a}V${b}H${wx}Z`);},u=>{$('frame').setAttribute('d','');if(!moved||dead){S.pick.clear();S.wire='';act.refresh();return;}const [a,b]=spot(u),[x1,x2]=[wx,a].sort((p,q)=>p-q),[y1,y2]=[wy,b].sort((p,q)=>p-q);S.pick=new Set(s.draw.filter(q=>{const [w,H]=B.sizeOf(q);return q.t!=='state'&&q.x>=x1&&q.y>=y1&&q.x+w<=x2&&q.y+H<=y2;}).map(q=>q.id));S.wire='';act.refresh();});
 }
 function drag(e,s,id,far,click){
  const ids=id==='State'?['State']:[...S.pick],list=ids.map(i=>find(s,i)).filter(Boolean),from=list.map(b=>[b.x,b.y]),k=view().k,ok=edit()&&(s.top?s.path==='':true),was=JSON.stringify(S.sys);let moved=false;
  track(e,m=>{if(!far(m)||!ok)return;moved=true;const dx=Math.round((m.clientX-e.clientX)/k/6)*6,dy=Math.round((m.clientY-e.clientY)/k/6)*6;list.forEach((b,j)=>{b.x=from[j][0]+dx;b.y=from[j][1]+dy;if(b.t==='state')s.b.stateAt={x:b.x,y:b.y};});draw();},()=>{if(moved){X.commit(was);act.refresh();}else if(!far({clientX:e.clientX,clientY:e.clientY}))click();});
 }
 function pickState(path,id){S.at[path]=id==='e'?'e':+id;S.pick.clear();S.wire='';V.link=null;act.refresh();const b=X.boxOf(path);act.note(id==='e'?'Event logic: it chooses the state.':'State '+CCT.sets[b.s][1][+id]+': this logic runs while the state is active.');}
 function rubber(m){const l=V.link,s=X.scope(),b=find(s,l?.id);if(!b)return;const [x,y]=D.at(b,l.port,l.side==='i'),[a,c]=spot(m);$('rubber').setAttribute('d',`M${x} ${y}L${a} ${c}`);}
 const gap=()=>{const [a,b]=[...fingers.values()];return {d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2};};
 function hover(e){
  const tip=$('tip'),p=portAt(e.target),s=X.scope();if(V.link&&!e.buttons)rubber(e);const w=e.target.closest?.('[data-wire]');if(!s||(!p&&!w)||e.buttons){tip.hidden=true;return;}let lines=[];const live=X.rtIn(s);
  if(p){const b=find(s,p.id),q=b&&G.portOf(b,p.port,p.side==='i'?'in':'out');if(!q)return;const v=p.side==='i'?live?.rt?.b[b.id]?.i?.[q.name]:live?.rt?.b[b.id]?.o[q.name]?.v;lines=[q.name+(q.std?' ('+q.std+')':''),O.kind[q.t]+(q.t==='e'&&CCT.sets[q.set]?', '+CCT.sets[q.set][0]:'')+(v!==undefined?', now '+G.show(v,q,true):'')+(p.side==='i'?', default '+G.show(q.d,q,true):'')];if(V.link&&V.link.side!==p.side){const no=V.link.side==='o'?O.why(s,[V.link.id,V.link.port],[p.id,p.port]):O.why(s,[p.id,p.port],[V.link.id,V.link.port]);if(no)lines.push(no);}}
  else{const c=s.wires.find(x=>x.id===w.dataset.wire),a=c&&find(s,c.f[0]),z=c&&find(s,c.t[0]);if(!a||!z)return;lines=[G.labelOf(a)+(isTag(a)?'':', '+c.f[1])+' to '+G.labelOf(z)+(isTag(z)||z.t==='state'?'':', '+c.t[1])];if(live)lines.push(value(s,live,c));}
  tip.replaceChildren(...lines.filter(Boolean).map((t,k)=>h('div',{class:k?'':'first'},t)));tip.hidden=false;const r=tip.getBoundingClientRect();tip.style.left=Math.max(4,Math.min(innerWidth-r.width-6,e.clientX+14))+'px';tip.style.top=(e.clientY+20+r.height>innerHeight?e.clientY-r.height-10:e.clientY+18)+'px';
 }
 function context(e){
  e.preventDefault();const s=X.scope();if(!s)return;$('tip').hidden=true;const blk=e.target.closest('.cb'),w=e.target.closest('[data-wire]');if(V.link||V.arm){drop();draw();}
  if(w){S.wire=w.dataset.wire;S.pick.clear();act.refresh();menu(e.clientX,e.clientY,wireMenu(S.wire),$('board'));return;}
  if(blk){const b=find(s,blk.dataset.id);if(b.t!=='state'&&!S.pick.has(b.id)){S.pick=new Set([b.id]);S.wire='';act.refresh();}menu(e.clientX,e.clientY,blockMenu(b),$('board'));return;}
  const [x,y]=spot(e);menu(e.clientX,e.clientY,boardMenu(x,y),$('board'));
 }
 function openBlock(b,s){if(!b||b.t==='state')return;if(G.isBox(b))go(X.child(s,b.id));else if(T[b.t].text){if(edit())act.rename(b,s);}else act.details(b,s);}
 function keys(e){
  const s=X.scope();if(!s||e.target!==$('board'))return;const ctrl=e.ctrlKey||e.metaKey,k=e.key,list=s.draw.filter(b=>b.t!=='state'),one=S.pick.size===1?find(s,[...S.pick][0]):null;let done=true;
  if(k==='Escape'){if(V.link||V.arm){drop();act.note('');draw();}else{S.pick.clear();S.wire='';act.refresh();}}
  else if(k==='Delete'||k==='Backspace')remove();
  else if(ctrl&&/^[cxvdafhe]$/i.test(k)){const c=k.toLowerCase();if(c==='c')copy();else if(c==='x'){if(edit()&&O.take(s,S.pick))X.change(()=>O.remove(s,[...S.pick])),S.pick.clear(),act.refresh();}else if(c==='v')paste();else if(c==='d')duplicate();else if(c==='a'){S.pick=new Set(list.map(b=>b.id));act.refresh();}else fit(true,{f:'all',h:'w',e:'h'}[c]);}
  else if(k==='F2'&&one&&edit())act.rename(one,s);else if(k==='Enter'&&one)openBlock(one,s);
  else if((k==='.'||k===',')&&list.length){const at=list.findIndex(b=>S.pick.has(b.id)),n=list[(at+(k==='.'?1:-1)+list.length)%list.length];S.pick=new Set([n.id]);S.wire='';act.refresh();reveal(n.id);act.note(G.labelOf(n));}
  else if(k==='+'||k==='=')zoom(1.2);else if(k==='-')zoom(1/1.2);
  else if(/^Arrow/.test(k)){const d={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[k];if(e.altKey&&S.pick.size&&edit()&&(!s.top||s.path==='')){X.change(()=>{for(const b of s.draw)if(S.pick.has(b.id)){b.x-=d[0]*6;b.y-=d[1]*6;}},'nudge');act.refresh();}else move(d[0]*60,d[1]*60);}
  else if(k==='ContextMenu'||(k==='F10'&&e.shiftKey)){const r=$('board').getBoundingClientRect(),v=view();if(one)menu(r.left+v.x+(one.x+40)*v.k,r.top+v.y+(one.y+20)*v.k,blockMenu(one),$('board'));else menu(r.left+80,r.top+60,S.wire?wireMenu(S.wire):boardMenu(200,120),$('board'));}
  else done=false;if(done){e.preventDefault();e.stopPropagation();}
 }
 // ---- Tree and palette ----
 function tree(){
  const rows=[],row=o=>rows.push(treeRow(o)),toggle=k=>()=>{if(V.open.has(k))V.open.delete(k);else V.open.add(k);tree();};
  row({level:0,open:V.open.has('root'),label:'Activities',art:ci('folder'),data:{'data-key':'root'},run:toggle('root'),twist:toggle('root')});
  if(V.open.has('root')&&S.sys){row({level:1,label:'Control View Connections',art:ci('page'),selected:S.path==='',data:{'data-key':'con'},run:()=>go('')});
   for(const [c,name]of [['sp','Setpoint/Miscellaneous'],['gen','State Generation'],['ctl','Output Control']]){row({level:1,open:V.open.has(c),label:name,art:ci('folder'),selected:S.path===c,data:{'data-key':c},run:()=>go(c),twist:toggle(c)});if(!V.open.has(c))continue;
    for(const b of S.sys.blocks.filter(b=>b.cat===c&&G.isBox(b)).sort((a,b)=>G.labelOf(a).localeCompare(G.labelOf(b),'en',{numeric:true}))){const down=(path,x,level)=>{const kids=X.inside(path,x),open=V.open.has(path);row({level,open:kids.length?open:undefined,label:G.labelOf(x),art:null,selected:S.path===path,data:{'data-key':path},run:()=>go(path),twist:kids.length?toggle(path):undefined,menuFor:(x0,y0)=>menu(x0,y0,level===2?act.moduleMenu(b):[{label:'View Logic',run:()=>go(path)},{label:'Help',icon:'help',run:()=>act.help(x)}])});if(kids.length&&open)for(const [p,k]of kids)down(p,k,level+1);};down(b.id,b,2);}}}
  Wb.fillTree($('acts'),rows);
 }
 const words={gt:'greater than > bigger',lt:'less than < smaller',ge:'greater equal >=',le:'less equal <=',eqf:'= equals',add:'+ sum plus',subtract:'- minus difference',multiply:'x times product',divide:'/ quotient',avg:'average mean',max:'highest maximum',min:'lowest minimum',pid:'loop control p+i',pvdc:'vav damper flow loop',timer:'on delay off delay minimum on minimum off pulse',latch:'hold sample',che:'table priority enum',chb:'table priority boolean',rate:'ramp',lineseg:'reset schedule table',lead:'compensator valve',activity:'folder group',hybrid:'state machine states',execstat:'power up restart',negate:'inverse sign',msc:'stages'};
 function palette(){
  const s=X.scope(),off=!s||s.top;$('pal-box').hidden=off;$('split-pal').hidden=off;if(off)return;const q=plain(V.filter),rows=[],row=o=>rows.push(treeRow(o)),toggle=k=>()=>{if(V.pOpen.has(k))V.pOpen.delete(k);else V.pOpen.add(k);palette();},open=V.pOpen.has('pal')||q;
  row({level:0,open:!!open,label:'Palette',art:ci('folder'),data:{'data-key':'pal'},run:toggle('pal'),twist:toggle('pal')});
  if(open){const item=(level,label,k,make,help)=>{row({level,label,art:null,dim:!edit(),selected:V.arm&&V.arm.k===k,data:{'data-key':k,'data-type':k},run:()=>arm({k,...make()}),title:edit()?'Drag it to the diagram, or click it and then click the diagram':'Go back to Configure to add blocks',menuFor:(x,y)=>menu(x,y,[{label:'Place',run:edit()?()=>arm({k,...make()}):undefined},{label:'Help',icon:'help',run:help}])});grab(rows.at(-1),()=>({k,...make()}));};
   if(!q)row({level:1,label:'Launch Wizard',art:null,data:{'data-key':'wiz'},run:()=>{if(edit())act.wizard();}});if(!q||plain('Text').includes(q))item(1,'Text','text',()=>({t:'text'}),()=>act.help({t:'text'}));
   for(const f of [...FOLDERS,...(S.custom.length?['Custom']:[])]){const list=f==='Custom'?S.custom.map((c,k)=>({id:'custom'+k,name:c.name,b:c.b})):Object.values(T).filter(t=>t.folder===f),fit=q?list.filter(t=>plain(t.name+' '+(words[t.id]||'')+(plain(f).startsWith(q)?f:'')).includes(q)||(words[t.id]||'').includes(V.filter.trim().toLowerCase())):list;if(!fit.length)continue;const o=V.pOpen.has(f)||!!q;row({level:1,open:o,label:f,art:ci('folder'),data:{'data-key':'f:'+f},run:toggle(f),twist:toggle(f)});if(o)for(const t of fit)item(2,t.name,t.id,()=>t.b?{b:t.b}:{t:t.id},()=>act.help(t.b||{t:t.id}));}
   if(rows.length===1)rows.push(h('p',{class:'none'},'No block has this name.'));}
  const real=rows.filter(r=>r.dataset?.key);Wb.fillTree($('pal'),real);if(rows.length!==real.length)$('pal').append(rows.at(-1));
 }
 function arm(a){if(!edit()){toast('Click Configure first. Blocks cannot be added while the system runs.',true);return;}V.arm=a;V.link=null;palette();draw();act.pane('app');act.note('Click the diagram to place '+(a.b?G.labelOf(a.b):T[a.t].name)+'.');}
 // A palette row can be dragged to the diagram.
 function grab(row,make){let go=false;on(row,'click',c=>{if(go){go=false;c.stopImmediatePropagation();}},{capture:true});on(row,'pointerdown',e=>{go=false;if(e.button||e.pointerType!=='mouse'||!edit())return;const x=e.clientX,y=e.clientY;track(e,m=>{if(!go&&Math.hypot(m.clientX-x,m.clientY-y)>7){go=true;V.arm=make();draw();}},(u,lost)=>{if(!go)return;const r=$('board').getBoundingClientRect(),a=V.arm;V.arm=null;if(!lost&&a&&u.clientX>r.left&&u.clientX<r.right&&u.clientY>r.top&&u.clientY<r.bottom)insert(a,...spot(u));else act.refresh();});});}
 function tools(){
  const s=X.scope(),cfg=edit()&&!!s;for(const b of $('strip').querySelectorAll('[data-pick]'))b.setAttribute('aria-pressed',String(b.dataset.pick===(V.link?'connect':V.tool)));$('strip').querySelector('[data-pick=connect]').disabled=!cfg;$('l-def').disabled=!cfg||s.top;$('l-export').disabled=!cfg||s.top;$('l-trace').setAttribute('aria-pressed',String(V.trace));$('l-freeze').checked=S.opt.freeze;
  const names=X.names(S.path),steps=S.path.split('/');$('crumb').replaceChildren(...names.map((n,k)=>k<names.length-1?h('button',{type:'button',onclick:()=>go(steps.slice(0,k+1).join('/'))},n):h('span',{},n+(s?.b?.t==='hybrid'?': '+(s.state==='e'?'choosing the state':CCT.sets[s.b.s][1][s.state])+(running()&&s.state!==X.rtOf(s.path)?.state&&s.state!=='e'?' (not active)':''):''))));
 }
 function render(){if(S.opt.tab!=='logic')return;tree();palette();draw();tools();}
 function setup(){
  const board=$('board');on(board,'pointerdown',down);on(board,'pointermove',hover);on(board,'pointerleave',()=>{$('tip').hidden=true;});on(board,'contextmenu',context);on(board,'keydown',keys);
  // Two short presses on the same spot open a block. The first press draws again, so the browser's own double-click gets lost.
  let press=null,last=null;on(board,'pointerdown',e=>{press=e.button?null:[e.clientX,e.clientY];});on(window,'pointerup',e=>{const p=press,near=q=>q&&Math.hypot(q[0]-e.clientX,q[1]-e.clientY)<6;press=null;if(!near(p)){last=null;return;}if(near(last)&&e.timeStamp-last[2]<450){last=null;const t=document.elementFromPoint(e.clientX,e.clientY);if(t&&board.contains(t))twice(t);}else last=[e.clientX,e.clientY,e.timeStamp];});
  function twice(t){const s=X.scope();if(!s||V.tool==='pan')return;const w=t.closest('.pill'),b=t.closest('.cb');drop();if(w&&edit()){const x=s.wires.find(q=>q.id===w.dataset.wire);act.label(x,s.wires.filter(q=>q.f[0]===x.f[0]&&q.f[1]===x.f[1]));}else if(b)openBlock(find(s,b.dataset.id),s);}
  on(board,'wheel',e=>{e.preventDefault();const r=board.getBoundingClientRect(),d=e.deltaMode===1?e.deltaY*32:e.deltaY,dx=e.deltaMode===1?e.deltaX*32:e.deltaX;if(e.ctrlKey||e.metaKey)zoom(Math.exp(-d*.0022),e.clientX-r.left,e.clientY-r.top);else if(e.shiftKey)move(-(d||dx),0);else move(-dx,-d);},{passive:false});
  on(window,'pointermove',e=>{if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size===2&&pinch){const n=gap(),r=board.getBoundingClientRect();move(n.x-pinch.x,n.y-pinch.y);if(pinch.d>10)zoom(n.d/pinch.d,n.x-r.left,n.y-r.top);pinch=n;}});for(const t of ['pointerup','pointercancel'])on(window,t,e=>{fingers.delete(e.pointerId);if(fingers.size<2)pinch=null;});
  on(board,'keydown',e=>{if(e.key===' '&&!e.repeat){V.space=true;e.preventDefault();}});on(window,'keyup',e=>{if(e.key===' ')V.space=false;});
  Wb.treeKeys($('acts'));Wb.treeKeys($('pal'));const f=$('pal-find');on(f,'input',()=>{V.filter=f.value;palette();});on(f,'keydown',e=>{if(e.key==='Escape'){f.value=V.filter='';palette();}else if(e.key==='ArrowDown'){e.preventDefault();$('pal').querySelector('[role=treeitem]')?.focus();}});
 }
 return {V,act,render,draw,tick,tree,palette,go,fit,zoom,reveal,remove,copy,paste,duplicate,insert,arm,setup,openBlock,blockMenu,key,tools,drop,spot,view,pickState};
})();

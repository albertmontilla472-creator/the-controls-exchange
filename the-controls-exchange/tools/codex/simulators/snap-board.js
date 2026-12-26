// The workspace of the Snap simulator: drawing, selecting, moving, wiring, placing, and the live values while simulating.
const SnapBoard=(()=>{
 const {$,h,on,track,toast,menu}=Wb,{S,doc,change,commit}=SnapState,G=SnapEngine,L=SNAP,D=SnapDraw,U=8,HUES=['#ff5bd0','#4fd6ff','#ffa62b','#8dff5b','#c08bff','#ffee58'];
 const V={sel:new Set(),arm:null,hl:null,built:null,errs:[],paths:new Map(),busy:false};let ui=null,z=1,W=0,H=0,pend=0,over='';
 const prog=()=>doc().prog,page=()=>doc().page,here=()=>prog().items.filter(i=>i.page===page()),live=()=>ui.sim.on,snap=v=>Math.round(v/U)*U,items=()=>[...V.sel].filter(id=>id[0]==='m'&&G.get(prog(),id)),wires=()=>[...V.sel].filter(id=>id[0]==='w'),wireOf=id=>prog().wires.find(w=>w.id===id);
 const at=e=>{const r=$('board').getBoundingClientRect();return {x:(e.clientX-r.left)/z,y:(e.clientY-r.top)/z};};
 // ---- Drawing ----
 function render(){
  const p=prog(),pg=page(),run=live(),held=$('board').contains(document.activeElement)?document.activeElement.dataset.id:'';z=S.opt.zoom/100;
  V.built=run?ui.sim.s.map.nets:G.nets(L,p);V.errs=run?[]:G.errors(L,p,V.built);for(const id of [...V.sel])if(id[0]==='m'?G.get(p,id)?.page!==pg:wireOf(id)?.page!==pg)V.sel.delete(id);
  const red=new Map(),wrong=new Set(),badWire=new Set();for(const e of V.errs){if(e.code==='U'&&e.pin){if(!red.has(e.id))red.set(e.id,new Set());red.get(e.id).add(e.pin);}else if(!e.wire)wrong.add(e.id);if(/[SM]/.test(e.code)&&e.pin)for(const w of V.built.of(e.id+'.'+e.pin)?.wires||[])badWire.add(w.id);}
  const list=here(),opt=i=>({sel:V.sel.has(i.id),bad:red.get(i.id),wrong:wrong.has(i.id),sim:run,odd:run&&lockedIn(i)});let w=0,ht=0;for(const i of list){const b=D.box(p,i);w=Math.max(w,i.x+Math.max(0,b.w));ht=Math.max(ht,i.y+Math.max(0,b.h));}
  const s=$('scroll');W=Math.max(w+160,Math.floor(s.clientWidth/z));H=Math.max(ht+120,Math.floor(s.clientHeight/z));const b=$('board');b.setAttribute('width',W*z);b.setAttribute('height',H*z);b.setAttribute('viewBox',`0 0 ${W} ${H}`);b.classList.toggle('live',run);$('dots').setAttribute('visibility',S.opt.grid?'visible':'hidden');
  V.paths=D.paths(p,pg,V.built);const glow=new Map();if(V.hl)for(const q of V.hl)for(const x of V.built.of(q.id)?.wires||[])glow.set(x.id,q.color);
  $('figs').innerHTML=list.filter(i=>L.types[i.t].figure).map(i=>D.draw(p,i,opt(i))).join('');
  $('wires').innerHTML=p.wires.filter(x=>x.page===pg).map(x=>{const d=D.line(V.paths.get(x.id)),k=G.kindOf(V.built.of(x.id)),hue=glow.get(x.id);return `<g class="w${V.sel.has(x.id)?' sel':''}${badWire.has(x.id)?' bad':''}" data-wire="${x.id}"><path class="line ${k||'n'}${hue?' hl':''}" d="${d}"${hue?` stroke="${hue}"`:''}/><path class="fat" d="${d}"/>${run?'':['a','z'].map(e=>G.isPin(x[e])?'':`<circle class="loose" data-end="${e}" cx="${x[e].x+0.5}" cy="${x[e].y+0.5}" r="3"/>`).join('')+(V.sel.has(x.id)&&x.pts?x.pts.map((q,n)=>`<rect class="joint" data-joint="${n}" x="${q[0]-2}" y="${q[1]-2}" width="5" height="5"/>`).join(''):'')}</g>`;}).join('')+D.joints(p,pg,V.built,V.paths).map(([x,y])=>`<rect class="tie" x="${x-1}" y="${y-1}" width="3" height="3"/>`).join('');
  $('blocks').innerHTML=list.filter(i=>!L.types[i.t].figure).map(i=>D.draw(p,i,opt(i))).join('');if(held)$('blocks').querySelector(`[data-id="${held}"]`)?.focus({preventScroll:true});
  crumbs();ghost();if(run)values();
 }
 const soon=()=>{if(!pend)pend=requestAnimationFrame(()=>{pend=0;render();});},lockedIn=i=>{const p=G.params(L,i);return !!(p.lock||p.lsp||p.lpos||((i.t==='block'||i.t==='alock')&&p.on));};
 // The way back out of a custom microblock.
 function crumbs(){const c=$('crumbs'),list=[];for(let id=page();id;id=G.get(prog(),id).page)list.unshift(id);c.hidden=!list.length;const key=list.join()+list.map(id=>G.get(prog(),id).name).join();if(c.dataset.key===key)return;c.dataset.key=key;c.replaceChildren(h('button',{type:'button',onclick:()=>go('')},'Control Program'),...list.map((id,k)=>k===list.length-1?h('b',{},G.get(prog(),id).name):h('button',{type:'button',onclick:()=>go(id)},G.get(prog(),id).name)));}
 function go(id){doc().page=id;V.sel.clear();V.arm=null;ui.refresh();$('scroll').scrollTo(0,0);}
 function select(ids=[],add){if(!add)V.sel.clear();for(const id of ids)V.sel.add(id);ui.refresh();}
 // Shows an item in the middle of the workspace, inside its custom microblock when it has to.
 function show(id){const i=id[0]==='w'?wireOf(id):G.get(prog(),id);if(!i)return;if(i.page!==page()){doc().page=i.page;}V.arm=null;V.sel.clear();V.sel.add(id);ui.refresh();ui.pane('sheet');const p=id[0]==='w'?V.paths.get(id)?.[0]||[0,0]:[i.x+30,i.y+12],s=$('scroll');s.scrollTo(p[0]*z-s.clientWidth/2,p[1]*z-s.clientHeight/2);}
 // ---- Live values ----
 function values(){
  const s=ui.sim.s;if(!s)return;
  for(const t of $('blocks').querySelectorAll('.val')){const [id,pin]=t.dataset.val.split('.'),i=G.get(prog(),id),v=pin==='pv'?s.cells.get(id)?.o.pv:s.value(id,pin),k=pin==='pv'?L.types[i.t].ins?.[0]?.[1]||'a':G.kindAt(s,id+'.'+pin),text=s.count?G.show(v,L.types[i.t].custom||L.types[i.t].port?k:pin==='pv'?i.t==='alarm'||i.t==='setcolorif'?'':typeName(i,'in',k):typeName(i,pin,k)):'?';const say=i.t==='alarm'?s.count?s.cells.get(id).s.state==='Normal'?'':s.cells.get(id).s.state||'':'':text;if(t.textContent!==say)t.textContent=say;}
  for(const b of $('blocks').querySelectorAll('.hue')){const v=s.cells.get(b.closest('.mb').dataset.id)?.o.color;b.style.fill=v?L.COLORS.find(([n])=>n===v)?.[2]||'':'';}
  for(const g of $('blocks').querySelectorAll('.k-sw'))g.classList.toggle('on',!!s.cells.get(g.dataset.id)?.i.sw);
  for(const g of $('blocks').querySelectorAll('.k-alarm')){const c=s.cells.get(g.dataset.id);g.querySelector('.sq').classList.toggle('hot',!!c?.o.pv);}
  for(const g of $('blocks').querySelectorAll('.mb')){const c=s.cells.get(g.dataset.id);g.classList.toggle('warned',!!(c&&(c.warn||c.s.err||(c.s.state&&!/^(Normal|Disabled)$/.test(c.s.state)))));}
 }
 const typeName=(i,pin,k)=>{const d=L.types[i.t],p=G.params(L,i),q=[...G.call(d.outs,p),...G.call(d.ins,p)].find(x=>x[0]===pin);return q?.[1]||k;};
 // ---- Finding things under the pointer ----
 function nearPin(x,y,r,not){let best=null,d=r;for(const i of here())if(!L.types[i.t].figure)for(const q of Object.values(D.box(prog(),i).pins)){if(not&&not.i===i.id&&not.p===q.id)continue;const e=Math.hypot(i.x+q.x+(q.side==='l'?1:-1)-x,i.y+q.y-y);if(e<d){d=e;best={i:i.id,p:q.id,x:i.x+q.x,y:i.y+q.y};}}return best;}
 // Joining a wire means joining the microblock that feeds it.
 function joinWire(id){const n=V.built.of(id),q=[...n.sources,...n.through,...n.sinks].find(q=>q.item.page===page());return q?{i:q.item.id,p:q.pin.id}:null;}
 const under=(e,what)=>document.elementsFromPoint(e.clientX,e.clientY).map(x=>x.closest?.(what)).find(Boolean);
 // ---- Wiring ----
 function startWire(e,from,old){
  const p=prog(),was=JSON.stringify(p),a=G.isPin(from)?D.spot(p,from):from,turns=[];let to=at(e),hit=null,moved=false;V.busy=true;
  const draw=()=>{const end=hit||to,pts=D.legs([[a.x,a.y],...turns,[end.x,end.y]]);$('over').innerHTML=`<path class="rubber" d="${D.line(pts)}"/>${hit?`<circle class="ring" cx="${hit.x}" cy="${hit.y+0.5}" r="4"/>`:''}`;};
  track(e,ev=>{to=at(ev);if(ev.button===2&&ev.buttons&2){turns.push([snap(to.x),snap(to.y-4)+4]);return draw();}if(!moved&&Math.hypot(to.x-a.x,to.y-a.y)<5)return;moved=true;hit=ev.ctrlKey?null:nearPin(to.x,to.y,ev.pointerType==='touch'?14:8,G.isPin(from)?from:null);if(!hit&&!ev.ctrlKey){const w=under(ev,'[data-wire]');if(w&&w.dataset.wire!==old?.w.id){const j=joinWire(w.dataset.wire);if(j&&!(j.i===from.i&&j.p===from.p))hit={...j,x:snap(to.x),y:to.y};}}draw();},(ev,lost)=>{
   $('over').innerHTML='';setTimeout(()=>{V.busy=false;},0);if(lost)return render();if(!moved){if(G.isPin(from))select([from.i]);else if(old)select([old.w.id]);return;}
   const end=hit?{i:hit.i,p:hit.p}:{x:Math.max(0,snap(to.x)),y:Math.max(4,snap(to.y-4)+4)};
   if(old){const w=wireOf(old.w.id),other=w[old.end==='a'?'z':'a'];if(G.isPin(end)&&G.isPin(other)&&end.i===other.i&&end.p===other.p)return render();w[old.end]=end;V.sel.clear();V.sel.add(w.id);}
   else{const w=G.wire(p,from,end,page(),turns.length?{pts:turns}:{});if(!w){toast('These two are already connected.');return render();}V.sel.clear();V.sel.add(w.id);}
   commit(was);if(!V.arm?.keep&&V.arm?.t==='wire')disarm();ui.note(hit?'':'The wire ends in empty space. Drag its red end to a nib.');
  });
 }
 // ---- Moving ----
 function startMove(e,id,solo){
  const p=prog(),was=JSON.stringify(p),from=at(e),ids=V.sel.has(id)?items():[id],set=new Set(ids),start=new Map(ids.map(k=>{const i=G.get(p,k);return [k,[i.x,i.y]];})),fine=ids.every(k=>L.types[G.get(p,k).t].figure)&&!S.opt.fig,step=fine?1:U,pts=p.wires.filter(w=>w.pts&&G.isPin(w.a)&&G.isPin(w.z)&&set.has(w.a.i)&&set.has(w.z.i)).map(w=>[w,G.clone(w.pts)]),minX=Math.min(...[...start.values()].map(v=>v[0])),minY=Math.min(...[...start.values()].map(v=>v[1]));let moved=false,cut=e.ctrlKey||e.metaKey;
  track(e,ev=>{const q=at(ev);let dx=q.x-from.x,dy=q.y-from.y;if(!moved&&Math.hypot(dx,dy)*z<4)return;
   if(!moved){moved=true;V.busy=true;if(!V.sel.has(id)){V.sel.clear();V.sel.add(id);}if(cut)for(const w of p.wires)for(const k of ['a','z']){const o=w[k==='a'?'z':'a'];if(G.isPin(w[k])&&set.has(w[k].i)&&!(G.isPin(o)&&set.has(o.i))){const s=D.spot(p,w[k]);w[k]={x:s.x,y:s.y};}}}
   dx=Math.max(-minX,Math.round(dx/step)*step);dy=Math.max(-minY,Math.round(dy/step)*step);for(const [k,[x,y]]of start)Object.assign(G.get(p,k),{x:x+dx,y:y+dy});for(const [w,old]of pts)w.pts=old.map(([x,y])=>[x+dx,y+dy]);soon();
  },(ev,lost)=>{setTimeout(()=>{V.busy=false;},0);if(!moved){if(solo)solo();return;}if(lost){Object.assign(doc(),{prog:JSON.parse(was)});return render();}commit(was);});
 }
 function startSize(e,id,grip){const p=prog(),was=JSON.stringify(p),i=G.get(p,id),from=at(e),{x,y}=i,{w,h:t}=G.params(L,i),r=x+w,b=y+t,step=S.opt.fig?U:1;track(e,ev=>{const q=at(ev),dx=Math.round((q.x-from.x)/step)*step,dy=Math.round((q.y-from.y)/step)*step,line=i.t==='line';let x1=x,y1=y,x2=r,y2=b;if((grip[1]==='w')===(w>=0))x1+=dx;else x2+=dx;if((grip[0]==='n')===(t>=0))y1+=dy;else y2+=dy;if(!line){if(x2-x1<8||y2-y1<8)return;}i.x=Math.max(0,x1);i.y=Math.max(0,y1);i.p.w=x2-i.x;i.p.h=y2-i.y;soon();},()=>commit(was));}
 function startJoint(e,id,n){const p=prog(),was=JSON.stringify(p),w=wireOf(id);track(e,ev=>{const q=at(ev);w.pts[n]=[Math.max(0,snap(q.x)),Math.max(4,snap(q.y-4)+4)];soon();},()=>commit(was));}
 function startFrame(e){
  const a=at(e),keep=e.shiftKey||e.ctrlKey?[...V.sel]:[];let b=null;
  track(e,ev=>{b=at(ev);const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y),w=Math.abs(a.x-b.x),t=Math.abs(a.y-b.y);$('over').innerHTML=`<rect class="frame" x="${x}" y="${y}" width="${w}" height="${t}"/>`;},()=>{$('over').innerHTML='';if(!b||Math.hypot(a.x-b.x,a.y-b.y)<4)return select(keep);const [x1,x2]=[a.x,b.x].sort((p,q)=>p-q),[y1,y2]=[a.y,b.y].sort((p,q)=>p-q);select([...keep,...here().filter(i=>{const q=D.box(prog(),i),l=Math.min(i.x,i.x+q.w),t=Math.min(i.y,i.y+q.h);return L.types[i.t].figure?l>=x1&&l+Math.abs(q.w)<=x2&&t>=y1&&t+Math.abs(q.h)<=y2:l<x2&&l+q.w>x1&&t<y2&&t+q.h>y1;}).map(i=>i.id)]);});
 }
 // ---- Placing ----
 function arm(what){if(live())return toast('Close the simulator to change the drawing.',true);V.arm=what;over='';ui.pane('sheet');ui.refresh();ui.note(what.t==='wire'?'Drag from a nib to another nib. Esc ends it.':what.t==='label'?'Click the workspace to place the label. O: output label, I: input label.':'Click the workspace to place '+(what.name||L.types[what.t].name)+'. Hold Shift to place more. Esc ends it.');}
 function disarm(){if(!V.arm)return;V.arm=null;$('over').innerHTML='';over='';ui.note('');ui.refresh();}
 let mouse=null;
 const size=a=>{if(a.clip){const top=a.clip.items.filter(i=>!i.page),x=Math.min(...top.map(i=>i.x)),y=Math.min(...top.map(i=>i.y));return {w:Math.max(...top.map(i=>i.x+80))-x,h:Math.max(...top.map(i=>i.y+24))-y};}const p=G.blank(L);return D.box(p,G.add(L,p,a.t,0,0,'',a.p||{}));};
 const spotFor=(a,q)=>{const b=size(a);return a.clip?[snap(q.x),snap(q.y)]:[Math.max(0,snap(q.x-Math.min(b.w,160)/2)),Math.max(0,snap(q.y-b.h/2))];};
 function ghost(){const a=V.arm,o=$('over');if(!a||a.t==='wire'||!mouse||L.types[a.t]?.figure){if(over){o.innerHTML='';over='';}return;}const [x,y]=spotFor(a,mouse),key=x+','+y+(a.p?.dir||'');if(key===over&&o.firstChild)return;over=key;if(a.clip){const b=size(a);o.innerHTML=`<rect class="frame" x="${x}" y="${y}" width="${b.w}" height="${b.h}"/>`;return;}const p=G.blank(L),i=G.add(L,p,a.t,x,y,'',a.p||{});o.innerHTML='<g class="ghosted">'+D.draw(p,i,{still:true})+'</g>';}
 function place(a,q,keep,sizeTo){
  let made=null;change(p=>{
   if(a.clip){made=G.pour(L,p,a.clip,snap(q.x),snap(q.y),page());return;}
   const d=L.types[a.t];let [x,y]=d.figure?[q.x,q.y].map(v=>S.opt.fig?snap(v):Math.round(v)):spotFor(a,q),more={...a.p};if(sizeTo)Object.assign(more,sizeTo);made=[G.add(L,p,a.t,x,y,page(),more).id];
   const i=G.get(p,made[0]);if(d.io&&!d.custom){const used=new Set(p.items.filter(o=>o.id!==i.id&&L.types[o.t].io===d.io).map(o=>G.params(L,o).num));let n=1;while(used.has(n))n++;i.p.num=n;if(a.t==='motor'){let m=n+1;while(used.has(m))m++;i.p.num2=m;}}
   const cat=G.params(L,i).cat;if(cat){const cats=new Set(p.items.filter(o=>o.id!==i.id).map(o=>G.params(L,o).cat));if(cats.has(cat)){let n=2;while(cats.has(cat+' '+n))n++;i.p.cat=cat+' '+n;}}
  });
  V.sel=new Set(made);if(keep)V.arm.keep=true;else V.arm=null;over='';$('over').innerHTML='';ui.refresh();if(!keep){ui.note('');if(!Wb.small())ui.edit(a.t==='label'||a.t==='note');}
  return made;
 }
 function drawFigure(e,a){const q=at(e),s=v=>S.opt.fig?snap(v):Math.round(v),x=s(q.x),y=s(q.y);let m=null;track(e,ev=>{const p=at(ev);let w=s(p.x)-x,t=s(p.y)-y;if(ev.ctrlKey){const n=Math.max(Math.abs(w),Math.abs(t));w=n*Math.sign(w||1);t=n*Math.sign(t||1);}m={w,h:t};$('over').innerHTML=a.t==='line'?`<path class="rubber" d="M${x} ${y}l${w} ${t}"/>`:`<rect class="frame" x="${Math.min(x,x+w)}" y="${Math.min(y,y+t)}" width="${Math.abs(w)}" height="${Math.abs(t)}"/>`;},ev=>{let to=null,o={x,y};if(m&&(Math.abs(m.w)>7||Math.abs(m.h)>7)){if(a.t==='line')to=m;else{o={x:Math.min(x,x+m.w),y:Math.min(y,y+m.h)};to={w:Math.max(8,Math.abs(m.w)),h:Math.max(8,Math.abs(m.h))};}}place(a,o,ev.shiftKey,to);});}
 // ---- Pointer ----
 function down(e){
  if(e.button!==0)return;const q=at(e),item=e.target.closest('.mb'),wire=e.target.closest('[data-wire]'),grab=e.target.closest('.grab');$('scroll').focus({preventScroll:true});ui.closeAll();
  if(V.arm){e.preventDefault();const a=V.arm;if(a.t==='wire'){const n=nearPin(q.x,q.y,12);V.arm.keep=e.shiftKey;return startWire(e,n?{i:n.i,p:n.p}:{x:snap(q.x),y:snap(q.y-4)+4});}if(L.types[a.t]?.figure&&a.t!=='note')return drawFigure(e,a);if(e.pointerType!=='mouse'){const move=[e.clientX,e.clientY];return track(e,()=>{},ev=>{if(Math.hypot(ev.clientX-move[0],ev.clientY-move[1])<10&&V.arm)place(a,q,false);});}place(a,q,e.shiftKey);return;}
  if(!live()){
   if(wire&&e.target.dataset.end){e.preventDefault();const w=wireOf(wire.dataset.wire),k=e.target.dataset.end;return startWire(e,w[k==='a'?'z':'a'],{w,end:k});}
   if(e.target.dataset.joint!==undefined&&wire){e.preventDefault();return startJoint(e,wire.dataset.wire,+e.target.dataset.joint);}
   if(e.target.dataset.grip&&item&&e.target.classList.contains('size')){e.preventDefault();return startSize(e,item.dataset.id,e.target.dataset.grip);}
   if(grab&&item){e.preventDefault();return startWire(e,{i:item.dataset.id,p:grab.dataset.pin});}
   if(e.pointerType==='touch'){const n=nearPin(q.x,q.y,7);if(n&&(item||wire)){e.preventDefault();return startWire(e,{i:n.i,p:n.p});}}
  }
  if(item){
   const id=item.dataset.id,add=e.shiftKey||e.ctrlKey||e.metaKey;if(e.pointerType==='mouse')e.preventDefault();item.focus?.({preventScroll:true});
   const pick=()=>{if(add){if(V.sel.has(id))V.sel.delete(id);else V.sel.add(id);ui.refresh();}else select([id]);};
   if(live()){pick();return;}
   // A finger scrolls the workspace. It moves a microblock only after a tap has selected it.
   if(e.pointerType==='touch'&&!V.sel.has(id)){const from=[e.clientX,e.clientY];track(e,()=>{},(ev,lost)=>{if(!lost&&Math.hypot(ev.clientX-from[0],ev.clientY-from[1])<9)pick();});return;}if(!add&&!V.sel.has(id))select([id]);return startMove(e,id,add?pick:()=>{if(V.sel.size>1)select([id]);});
  }
  if(wire){const id=wire.dataset.wire;if(V.hl&&!V.hl.some(x=>V.built.of(x.id)===V.built.of(id))){V.hl.push({id,color:HUES[V.hl.length%HUES.length]});glowBox();}if(e.pointerType!=='mouse'&&live())tip(e);return select([id],e.shiftKey||e.ctrlKey);}
  if(e.pointerType==='touch'){const move=[e.clientX,e.clientY];track(e,()=>{},(ev,lost)=>{if(!lost&&Math.hypot(ev.clientX-move[0],ev.clientY-move[1])<8)select([]);});return;}
  startFrame(e);
 }
 // The small box that follows the pointer: names of a microblock, or the value on a wire.
 let tipAt=0;
 function tip(e){
  clearTimeout(tipAt);const t=$('tip'),item=e.target.closest?.('.mb'),wire=e.target.closest?.('[data-wire]');if(V.busy||V.arm||(!item&&!wire)){t.hidden=true;return;}
  const put=()=>{const rows=[];if(wire){if(!live()){t.hidden=true;return;}const n=V.built.of(wire.dataset.wire),v=ui.sim.s.ofNet(wire.dataset.wire);rows.push('Value: '+(ui.sim.s.count?G.show(v,G.kindOf(n)):'?'));}else{const i=G.get(prog(),item.dataset.id),d=i&&L.types[i.t];if(!i||d.figure){t.hidden=true;return;}rows.push(d.name,...(d.label?[]:['Reference Name: '+i.ref,'Display Name: '+i.name]));const c=live()&&ui.sim.s.cells.get(i.id);if(d.label&&live())rows.push('Value: '+G.show(ui.sim.s.ofNet(i.id+'.x'),G.kindOf(V.built.of(i.id+'.x'))));if(c)for(const m of [c.warn,c.s.note])if(m)rows.push(m);if(!live())for(const x of V.errs)if(x.id===i.id)rows.push(x.text);}
   t.replaceChildren(...rows.map((r,k)=>h('div',{class:k?'':'first'},r)));t.hidden=false;const r=t.getBoundingClientRect();t.style.left=Math.min(e.clientX+14,innerWidth-r.width-6)+'px';t.style.top=(e.clientY+18+r.height>innerHeight?e.clientY-r.height-10:e.clientY+18)+'px';};
  if(live()&&wire)put();else{t.hidden=true;tipAt=setTimeout(put,450);}
 }
 // ---- What the menus do ----
 function remove(){const i=items(),w=wires();if(!i.length&&!w.length)return;change(p=>G.remove(p,i,w));V.sel.clear();ui.refresh();}
 function copy(cut){const i=items();if(!i.length)return toast('Select microblocks first.');S.clip=G.pick(prog(),i);if(cut)remove();else ui.refresh();}
 function paste(q){const c=S.clip;if(!c)return;if(!page()&&c.items.every(i=>i.page||L.types[i.t].port))return toast('Custom inputs and outputs only work inside a custom microblock.',true);const s=$('scroll'),top=c.items.filter(i=>!i.page),x=Math.min(...top.map(i=>i.x)),y=Math.min(...top.map(i=>i.y)),to=q||{x:x+16,y:y+16};const taken=(a,b)=>here().some(i=>i.x===a&&i.y===b);while(!q&&taken(to.x,to.y)){to.x+=16;to.y+=16;}let ids;change(p=>{ids=G.pour(L,p,page()?c:{...c,items:c.items.filter(i=>i.page||!L.types[i.t].port)},snap(to.x),snap(to.y),page());});select(ids);const r={x:to.x*z,y:to.y*z};if(r.x<s.scrollLeft||r.y<s.scrollTop||r.x>s.scrollLeft+s.clientWidth-60||r.y>s.scrollTop+s.clientHeight-40)s.scrollTo(r.x-60,r.y-60);}
 function nudge(dx,dy){const ids=items();if(!ids.length)return;change(p=>{const l=ids.map(id=>G.get(p,id));dx=Math.max(dx,-Math.min(...l.map(i=>i.x)));dy=Math.max(dy,-Math.min(...l.map(i=>i.y)));for(const i of l){i.x+=dx;i.y+=dy;}},'nudge');}
 function order(id,how){change(p=>{const f=p.items.filter(i=>L.types[i.t].figure&&i.page===page()),k=f.findIndex(i=>i.id===id),to=how==='front'?f.length-1:how==='back'?0:Math.max(0,Math.min(f.length-1,k+(how==='up'?1:-1)));if(k<0||k===to)return;const [m]=f.splice(k,1);f.splice(to,0,m);let n=0;p.items=p.items.map(i=>L.types[i.t].figure&&i.page===page()?f[n++]:i);});}
 // Joints: corners of a wire that stay where you put them.
 function along(pts,x,y){let best=[1e9,0],sum=0;for(let k=1;k<pts.length;k++){const [a,b]=[pts[k-1],pts[k]],len=Math.hypot(b[0]-a[0],b[1]-a[1]),t=len?Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/len/len)):0,d=Math.hypot(a[0]+t*(b[0]-a[0])-x,a[1]+t*(b[1]-a[1])-y);if(d<best[0])best=[d,sum+t*len];sum+=len;}return best[1];}
 function addJoint(id,q){const path=V.paths.get(id);change(p=>{const w=p.wires.find(x=>x.id===id),a=D.spot(p,w.a),turned=path[0][0]!==a.x||path[0][1]!==a.y,way=turned?[...path].reverse():path,n=[snap(q.x),snap(q.y-4)+4];w.pts=[...(w.pts||[]),n].sort((r,s)=>along(way,...r)-along(way,...s));});select([id]);}
 function dropJoint(id,q){change(p=>{const w=p.wires.find(x=>x.id===id);if(!w.pts)return;const k=w.pts.map((r,n)=>[Math.hypot(r[0]-q.x,r[1]-q.y),n]).sort((a,b)=>a[0]-b[0])[0][1];w.pts.splice(k,1);if(!w.pts.length)delete w.pts;});select([id]);}
 function source(key){const n=V.built.of(key),s=n?.sources[0];if(!s)return toast('Nothing feeds this wire yet.');show(s.item.id);}
 function highlight(id){V.hl=[{id,color:HUES[0]}];glowBox();render();ui.note('Click more wires to give each one its own color.');}
 function glowBox(){const b=$('glow');b.hidden=!V.hl;if(!V.hl)return;const name=x=>V.built.of(x.id)?.sources[0]?.item.name||'Wire';b.replaceChildren(h('div',{class:'pane-head'},h('h2',{},'Highlight Connections')),...V.hl.map(x=>{const s=h('i',{class:'swatch'});s.style.background=x.color;return h('div',{class:'glow-row'},s,h('span',{},name(x)),h('button',{type:'button',onclick:()=>{x.color=HUES[(HUES.indexOf(x.color)+1)%HUES.length];glowBox();render();}},'Change Color'));}),h('div',{class:'buttons'},h('button',{type:'button',onclick:()=>{V.hl=null;glowBox();render();ui.note('');}},'Clear Highlight')));}
 function context(e){
  e.preventDefault();if(V.busy)return;$('tip').hidden=true;if(V.arm)return disarm();const q=at(e),item=e.target.closest('.mb'),wire=e.target.closest('[data-wire]'),run=live(),edit=f=>run?undefined:f;
  if(item){
   const id=item.dataset.id,i=G.get(prog(),id),d=L.types[i.t];if(!V.sel.has(id)){V.sel.clear();V.sel.add(id);ui.refresh();}const many=items().length>1;
   return menu(e.clientX,e.clientY,[d.custom&&!many?{label:'Step Inside Custom Microblock',icon:'forward',run:()=>go(id)}:null,'-',{label:'Cut',icon:'cut',key:'Ctrl+X',run:edit(()=>copy(true))},{label:'Copy',icon:'copy',key:'Ctrl+C',run:edit(()=>copy())},{label:'Delete',icon:'delete',key:'Del',run:edit(remove)},'-',d.label&&!many?{label:'Find Label Usages',icon:'search',run:()=>ui.usages(i)}:null,d.label&&!many?{label:'Go To Source',run:()=>source(id+'.x')}:null,d.figure&&!many?{label:'Order',sub:[['Bring to Front','front'],['Bring Forward','up'],['Send Backward','down'],['Send to Back','back']].map(([label,k])=>({label,run:edit(()=>order(id,k))}))}:null,'-',{label:'Add to Favorites…',run:edit(()=>ui.addFavorite(items()))},{label:'Export Symbol…',run:edit(()=>ui.exportSymbol(items()))},many||d.figure||d.label?null:{label:'Select Properties For Graphics…',tip:'Not in this simulator'},'-',many?null:{label:'Properties',run:()=>ui.edit(false,true)},many||d.figure?null:{label:'Help',icon:'help',key:'F1',run:()=>ui.help(i.t)}]);
  }
  if(wire){const id=wire.dataset.wire,w=wireOf(id);if(!V.sel.has(id)){V.sel.clear();V.sel.add(id);ui.refresh();}return menu(e.clientX,e.clientY,[{label:'Edit Shape',sub:[{label:'Add Joint',run:edit(()=>addJoint(id,q))},{label:'Remove Joint',run:w.pts?edit(()=>dropJoint(id,q)):undefined}]},{label:'Highlight Connections',run:()=>highlight(id)},{label:'Go To Source',run:()=>source(id)},'-',{label:'Delete',icon:'delete',key:'Del',run:edit(remove)}]);}
  menu(e.clientX,e.clientY,[page()?{label:'Control Program',icon:'back',run:()=>go('')}:null,'-',{label:'Paste',icon:'paste',key:'Ctrl+V',run:S.clip?edit(()=>paste(q)):undefined},{label:'Select All',key:'Ctrl+A',run:()=>select(here().map(i=>i.id))}]);
 }
 function zoom(to,e){const s=$('scroll'),r=s.getBoundingClientRect(),cx=e?e.clientX-r.left:s.clientWidth/2,cy=e?e.clientY-r.top:s.clientHeight/2,x=(s.scrollLeft+cx)/z,y=(s.scrollTop+cy)/z;S.opt.zoom=to;ui.refresh();s.scrollTo(x*z-cx,y*z-cy);}
 const ZOOMS=[50,100,150,200,300];
 function start(app){
  ui=app;const s=$('scroll'),b=$('board');on(b,'pointerdown',down);on(b,'contextmenu',context);
  on(b,'pointermove',e=>{const q=at(e);if(e.pointerType==='mouse'){mouse=q;$('cursor').textContent=`(${Math.round(q.x)},${Math.round(q.y)})`;if(V.arm)ghost();tip(e);}});on(b,'pointerleave',()=>{mouse=null;clearTimeout(tipAt);$('tip').hidden=true;$('cursor').textContent='(--,--)';ghost();});
  on(b,'touchstart',e=>{if(e.touches.length!==1||live())return;const q=at(e.touches[0]),g=e.target.closest('.grab,.loose,.joint,.size,.mb.sel')||(e.target.closest('.mb,[data-wire]')&&nearPin(q.x,q.y,7))||(V.arm&&(V.arm.t==='wire'||(L.types[V.arm.t]?.figure&&V.arm.t!=='note')));if(g&&e.cancelable)e.preventDefault();},{passive:false});
  on(b,'dblclick',e=>{if(e.target.closest('.mb'))ui.edit(false,true);});
  on(s,'wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();const k=ZOOMS.indexOf(S.opt.zoom)+(e.deltaY<0?1:-1);if(ZOOMS[k])zoom(ZOOMS[k],e);},{passive:false});
  on(b,'focusin',e=>{const g=e.target.closest?.('.mb');if(g&&g.matches(':focus-visible')&&!V.busy&&!V.sel.has(g.dataset.id))select([g.dataset.id]);});
  let w=0,t=0;new ResizeObserver(()=>{if(s.clientWidth===w&&s.clientHeight===t)return;w=s.clientWidth;t=s.clientHeight;if(w)soon();}).observe(s);
 }
 return {V,start,render,values,select,show,go,arm,disarm,place,remove,copy,paste,nudge,order,items,wires,here,zoom,ZOOMS,at,get mouse(){return mouse;},all:()=>select(here().map(i=>i.id)),glowBox};
})();

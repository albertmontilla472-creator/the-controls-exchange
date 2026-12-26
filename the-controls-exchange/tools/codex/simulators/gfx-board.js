// The programming sheet of the gfx simulator: drawing, selecting, moving, linking, placing, and the live values while debugging.
const GfxBoard=(()=>{
 const {$,h,on,track,toast,menu}=Wb,{S,change,commit}=GfxState,G=GfxEngine,L=GFX,D=GfxDraw,U=12;
 const V={sel:new Set(),arm:null,paths:new Map(),busy:false,quiet:false,boxes:new Map(),shown:false};let ui=null,z=1,W=0,H=0,pend=0,over='',mouse=null,facets=null;
 const prog=()=>S.prog,here=()=>prog().items.filter(i=>i.page===S.cur),live=()=>ui.run.on,snap=v=>Math.round(v/U)*U,isLink=id=>id[0]==='l',items=()=>[...V.sel].filter(id=>!isLink(id)&&G.get(prog(),id)),links=()=>[...V.sel].filter(isLink),linkOf=id=>prog().links.find(l=>l.id===id);
 const at=e=>{const r=$('board').getBoundingClientRect();return {x:(e.clientX-r.left)/z,y:(e.clientY-r.top)/z};};
 // Focus that the code sets selects nothing. Only the Tab key does.
 const focus=g=>{V.quiet=true;g?.focus?.({preventScroll:true});V.quiet=false;};
 // ---- Drawing ----
 function render(quick){
  const p=prog(),run=live(),held=$('board').contains(document.activeElement)?document.activeElement.dataset.id:'';z=S.opt.zoom/100;facets=null;
  for(const id of [...V.sel])if(isLink(id)?G.get(p,linkOf(id)?.a.i)?.page!==S.cur:G.get(p,id)?.page!==S.cur)V.sel.delete(id);
  const list=here(),first=[...V.sel].filter(id=>!isLink(id)).at(-1),into=new Set(p.links.map(l=>l.z.i+'.'+l.z.p));let w=0,t=0;V.boxes=new Map(list.map(i=>[i.id,D.box(p,i)]));for(const i of list){const b=V.boxes.get(i.id);w=Math.max(w,i.x+b.w);t=Math.max(t,i.y+b.h);}
  W=Math.max(1584,Math.ceil((w+240)/528)*528);H=Math.max(1056,Math.ceil((t+144)/264)*264);const b=$('board');b.setAttribute('width',W*z);b.setAttribute('height',H*z);b.setAttribute('viewBox',`0 0 ${W} ${H}`);b.classList.toggle('live',run);$('dots').setAttribute('visibility',S.opt.grid?'visible':'hidden');
  V.paths=D.paths(p,S.cur,quick?V.paths:null);
  $('wires').innerHTML=[...V.paths].map(([id,pts])=>{const d=D.line(pts);return `<g class="w${V.sel.has(id)?' on':''}" data-link="${id}"><path class="line" d="${d}"/><path class="fat" d="${d}"/></g>`;}).join('');
  const text=i=>L.types[i.t].bare==='text'?0:1,shown=run||V.shown;$('blocks').innerHTML=[...list].sort((a,c)=>text(a)-text(c)).map(i=>D.draw(p,i,{sel:V.sel.has(i.id)?i.id===first?'first':'more':'',run:shown,red:new Set(Object.values(V.boxes.get(i.id).pins).filter(q=>q.side==='in'&&q.req&&!into.has(i.id+'.'+q.id)).map(q=>q.id))})).join('');
  if(held){const one=items();focus($('blocks').querySelector(`[data-id="${one.length&&!V.sel.has(held)?one.at(-1):held}"]`));}ghost();if(shown)values();overview();
 }
 const soon=()=>{if(!pend)pend=requestAnimationFrame(()=>{pend=0;render(true);});};
 function go(id,sel=[]){if(!G.isPage(prog(),id))return;if(!S.tabs.includes(id))S.tabs.push(id);const same=S.cur===id;S.cur=id;V.sel=new Set(sel);V.arm=null;ui.refresh();if(!same&&!sel.length)$('scroll').scrollTo(0,0);}
 function select(ids=[],add){const was=[...V.sel].join();if(!add)V.sel.clear();for(const id of ids){V.sel.delete(id);V.sel.add(id);}if([...V.sel].join()!==was)ui.refresh();}
 // Shows a block in the middle of the sheet, and opens its page when it has to.
 function show(id){const l=isLink(id)?linkOf(id):null,i=G.get(prog(),l?l.a.i:id);if(!i)return;go(i.page,[id]);ui.pane('sheet');const b=D.box(prog(),i),s=$('scroll');s.scrollTo((i.x+b.w/2)*z-s.clientWidth/2,(i.y+b.h/2)*z-s.clientHeight/2);}
 // ---- Live values ----
 function values(){
  const s=ui.run.sim;if(!s)return;const page=S.cur,f=s.facets;
  for(const t of $('blocks').querySelectorAll('.g-val')){const id=t.closest('.g-b').dataset.id,p=t.dataset.val,v=s.byId.has(id)&&s.cell(id)?G.show(s.out(id,p),f.of(id,p),S.opt.round):'';if(t.textContent!==v)t.textContent=v;}
  for(const t of $('blocks').querySelectorAll('[data-mon]')){const id=t.closest('.g-b').dataset.id,c=s.cell(id),v=c?D.clip(G.show(c.s.v,f.input(id,'Input'),S.opt.round),V.boxes.get(id).w-6):'';if(t.textContent!==v)t.textContent=v;}
  const own=G.get(prog(),page),idle=live()&&own&&s.ran.get(page)!==s.count;$('idle').hidden=!idle;
 }
 function clearValues(){V.shown=false;render();$('idle').hidden=true;}
 // ---- Overview in the corner ----
 function overview(){
  const m=$('overview'),s=$('scroll');m.hidden=!S.opt.map||Wb.small()||!here().length||(W*z<=s.clientWidth&&H*z<=s.clientHeight);if(m.hidden)return;const k=Math.min(150/W,100/H);m.setAttribute('width',W*k);m.setAttribute('height',H*k);m.setAttribute('viewBox',`0 0 ${W} ${H}`);
  m.innerHTML=`<rect class="ov-page" width="${W}" height="${H}"/>`+here().map(i=>{const b=V.boxes.get(i.id),d=L.types[i.t],[f]=D.HUES[d.look]||D.HUES.tool;return `<rect x="${i.x}" y="${i.y}" width="${b.w}" height="${Math.max(18,b.h)}" fill="${d.look==='const'?'#c4c4c4':f}"/>`;}).join('')+`<rect id="seen" class="ov-seen"/>`;seen();
 }
 function seen(){const r=$('seen'),s=$('scroll');if(!r)return;for(const [k,v]of [['x',s.scrollLeft/z],['y',s.scrollTop/z],['width',Math.min(W,s.clientWidth/z)],['height',Math.min(H,s.clientHeight/z)]])r.setAttribute(k,v);}
 // ---- Finding a port under the pointer ----
 function nearPort(x,y,r,side,not){let best=null,d=r;for(const i of here())for(const q of Object.values(V.boxes.get(i.id)?.pins||{})){if((side&&q.side!==side)||not===i.id)continue;const px=i.x+q.x,py=i.y+q.y,dx=Math.max(0,q.side==='in'?px-x:x-px)+Math.max(0,(q.side==='in'?x-px:px-x)-10),e=Math.hypot(dx,y-py);if(e<d){d=e;best={i:i.id,p:q.id,side:q.side,x:px,y:py};}}return best;}
 // Dropping a link on a block takes its first free port.
 function freePort(x,y,side,not){for(const i of here()){const b=V.boxes.get(i.id);if(i.id===not||x<i.x||y<i.y||x>i.x+b.w||y>i.y+b.h)continue;const all=Object.values(b.pins).filter(q=>q.side===side),q=side==='in'?all.find(q=>!G.linked(prog(),i.id,q.id,'in'))||null:all[0];if(q)return {i:i.id,p:q.id,side,x:i.x+q.x,y:i.y+q.y};}return null;}
 // ---- Linking ----
 function startLink(e,from){
  const p=prog(),was=JSON.stringify(p),touch=e.pointerType==='touch',old=from.side==='in'?p.links.find(l=>l.z.i===from.i&&l.z.p===from.p):null,a=old?{...old.a,side:'out',...D.spot(p,old.a.i,old.a.p,'out')}:from,want=a.side==='out'?'in':'out';let hit=null,moved=false;V.busy=true;
  const at0=at(e);track(e,ev=>{const q=at(ev);if(!moved&&Math.hypot(q.x-at0.x,q.y-at0.y)*z<4)return;if(!moved&&old)$('wires').querySelector(`[data-link="${old.id}"]`)?.classList.add('gone');moved=true;hit=nearPort(q.x,q.y,touch?15:9,want,a.i)||freePort(q.x,q.y,want,a.i);const end=hit||q,pts=a.side==='out'?D.plainPath({x1:a.x,y1:a.y,x2:end.x,y2:end.y}):D.plainPath({x1:end.x,y1:end.y,x2:a.x,y2:a.y});$('over').innerHTML=`<path class="rubber" d="${D.line(pts)}"/>${hit?`<rect class="ring" x="${hit.x-5}" y="${hit.y-5}" width="10" height="10"/>`:''}`;},(ev,lost)=>{
   $('over').innerHTML='';setTimeout(()=>{V.busy=false;},0);if(lost)return render();if(!moved)return select(old?[old.id]:[from.i],ev.shiftKey||ev.ctrlKey);
   if(!hit){if(old){p.links=p.links.filter(l=>l!==old);V.sel.clear();return commit(was)||render();}render();return;}
   const [src,dst]=a.side==='out'?[a,hit]:[hit,a];if(old&&(old.z.i!==dst.i||old.z.p!==dst.p))p.links=p.links.filter(l=>l!==old);const l=G.link(L,p,{i:src.i,p:src.p},{i:dst.i,p:dst.p});V.sel=new Set(l?[l.id]:[]);commit(was)||ui.refresh();});
 }
 // ---- Moving ----
 function startMove(e,id,solo){
  const p=prog(),was=JSON.stringify(p),from=at(e),ids=V.sel.has(id)?items():[id],start=ids.map(k=>{const i=G.get(p,k);return [i,i.x,i.y];}),minX=Math.min(...start.map(v=>v[1])),minY=Math.min(...start.map(v=>v[2]));let moved=false;
  track(e,ev=>{const q=at(ev);let dx=q.x-from.x,dy=q.y-from.y;if(!moved&&Math.hypot(dx,dy)*z<4)return;if(!moved){moved=true;V.busy=true;if(!V.sel.has(id)){V.sel.clear();V.sel.add(id);}}dx=Math.max(-minX,snap(dx));dy=Math.max(-minY,snap(dy));for(const [i,x,y]of start){i.x=x+dx;i.y=y+dy;}soon();},(ev,lost)=>{setTimeout(()=>{V.busy=false;},0);if(!moved){solo?.();return;}cancelAnimationFrame(pend);pend=0;if(lost){S.prog=JSON.parse(was);return ui.refresh();}commit(was)||render();});
 }
 function startFrame(e){
  const a=at(e),keep=e.shiftKey||e.ctrlKey?[...V.sel]:[];let b=null;
  track(e,ev=>{b=at(ev);$('over').innerHTML=`<rect class="frame" x="${Math.min(a.x,b.x)}" y="${Math.min(a.y,b.y)}" width="${Math.abs(a.x-b.x)}" height="${Math.abs(a.y-b.y)}"/>`;},()=>{$('over').innerHTML='';if(!b||Math.hypot(a.x-b.x,a.y-b.y)<4)return select(keep);const [x1,x2]=[a.x,b.x].sort((p,q)=>p-q),[y1,y2]=[a.y,b.y].sort((p,q)=>p-q);select([...keep,...here().filter(i=>{const q=V.boxes.get(i.id);return i.x<x2&&i.x+q.w>x1&&i.y<y2&&i.y+q.h>y1&&(L.types[i.t].bare!=='text'||(i.x>=x1&&i.x+q.w<=x2));}).map(i=>i.id)]);});
 }
 // ---- Placing ----
 function arm(what){if(live())return toast('Stop debugging to change the code.',true);V.arm=what;over='';ui.pane('sheet');ui.refresh();ui.note('Click the sheet to place '+(what.name||L.types[what.t].name)+'. Hold Shift to place more. Esc ends it.');}
 function disarm(){if(!V.arm)return;V.arm=null;$('over').innerHTML='';over='';ui.note('');ui.refresh();}
 const size=a=>{if(a.clip){const top=a.clip.items.filter(i=>!i.page),x=Math.min(...top.map(i=>i.x)),y=Math.min(...top.map(i=>i.y));return {w:Math.max(...top.map(i=>i.x+120))-x,h:Math.max(...top.map(i=>i.y+48))-y};}const p=G.blank(L);return D.box(p,G.add(L,p,a.t,0,0,'s1',a.more||{}));};
 const spotFor=(a,q)=>{const b=size(a);return a.clip?[Math.max(0,snap(q.x)),Math.max(0,snap(q.y))]:[Math.max(0,snap(q.x-b.w/2)),Math.max(0,snap(q.y-Math.min(b.h,24)/2))];};
 function ghost(){const a=V.arm,o=$('over');if(!a||!mouse){if(over){o.innerHTML='';over='';}return;}const [x,y]=spotFor(a,mouse),key=x+','+y;if(key===over&&o.firstChild)return;over=key;if(a.clip){const b=size(a);o.innerHTML=`<rect class="frame" x="${x}" y="${y}" width="${b.w}" height="${b.h}"/>`;return;}const p=G.blank(L),i=G.add(L,p,a.t,x,y,'s1',a.more||{});o.innerHTML='<g class="ghosted">'+D.draw(p,i,{still:true})+'</g>';}
 const inCustom=()=>!!G.get(prog(),S.cur),inLoop=()=>{for(let i=G.get(prog(),S.cur);i;i=G.get(prog(),i.page))if(i.t==='for')return true;return false;};
 function place(a,q,keep){
  if(!a.clip){if(/^exp/.test(a.t)&&!inCustom()){disarm();return toast(L.types[a.t].name+' works only inside a custom block. Double-click the custom block to open it.',true);}if(a.t==='loopinfo'&&!inLoop()){disarm();return toast('Loop Info works only inside a For Loop.',true);}}
  let made=[];change(p=>{made=a.clip?G.pour(L,p,a.clip,...spotFor(a,q),S.cur,a.auto||'next'):[G.add(L,p,a.t,...spotFor(a,q),S.cur,a.more||{}).id];});V.sel=new Set(made);if(!keep)V.arm=null;over='';$('over').innerHTML='';ui.refresh();if(!keep){ui.note('');const i=G.get(prog(),made[0]);if(!a.clip&&i.t==='ref')ui.dialogs.chooseHub(i.id);}return made;
 }
 // ---- Pointer ----
 function down(e){
  if(e.button!==0)return;const q=at(e),item=e.target.closest('.g-b'),wire=e.target.closest('[data-link]'),port=e.target.closest('.g-port'),touch=e.pointerType==='touch';$('scroll').focus({preventScroll:true});ui.closeAll();
  if(V.arm){e.preventDefault();const a=V.arm;if(e.pointerType!=='mouse'){const move=[e.clientX,e.clientY];return track(e,()=>{},ev=>{if(Math.hypot(ev.clientX-move[0],ev.clientY-move[1])<10&&V.arm)place(a,q,false);});}place(a,q,e.shiftKey);return;}
  if(!live()){const n=port?{i:item.dataset.id,p:port.dataset.port,side:port.dataset.side,...D.spot(prog(),item.dataset.id,port.dataset.port,port.dataset.side)}:touch?nearPort(q.x,q.y,9):null;if(n){e.preventDefault();return startLink(e,n);}}
  if(item){
   const id=item.dataset.id,add=e.shiftKey||e.ctrlKey||e.metaKey;if(e.pointerType==='mouse')e.preventDefault();focus(item);const pick=()=>{if(add){if(V.sel.has(id))V.sel.delete(id);else V.sel.add(id);ui.refresh();}else select([id]);};
   if(live()){pick();return;}
   // A finger scrolls the sheet. It moves a block only after a tap has selected it.
   if(touch&&!V.sel.has(id)){const from=[e.clientX,e.clientY];track(e,()=>{},(ev,lost)=>{if(!lost&&Math.hypot(ev.clientX-from[0],ev.clientY-from[1])<9)pick();});return;}if(!add&&!V.sel.has(id))select([id]);return startMove(e,id,add?pick:()=>{if(V.sel.size>1)select([id]);});
  }
  if(wire)return select([wire.dataset.link],e.shiftKey||e.ctrlKey);
  if(touch){const move=[e.clientX,e.clientY];track(e,()=>{},(ev,lost)=>{if(!lost&&Math.hypot(ev.clientX-move[0],ev.clientY-move[1])<8)select([]);});return;}startFrame(e);
 }
 // The box that follows the pointer: what a block is, what a link carries.
 let tipAt=0;
 function tip(e){
  clearTimeout(tipAt);const t=$('tip'),item=e.target.closest?.('.g-b'),wire=e.target.closest?.('[data-link]'),port=e.target.closest?.('.g-port');if(V.busy||V.arm||(!item&&!wire)){t.hidden=true;return;}t.hidden=true;
  tipAt=setTimeout(()=>{const p=prog(),rows=[],s=ui.run.sim,on=live()||V.shown,val=(id,q)=>on&&s?.cell(id)?' = '+G.show(s.out(id,q),s.facets.of(id,q),false):'';
   if(wire){const l=linkOf(wire.dataset.link);if(!l)return;const nm=(q,side)=>{const i=G.get(p,q.i);return (G.nameOf(L,p,i)||L.types[i.t].name)+'.'+(G.ports(L,p,i)[side].find(x=>x.id===q.p)?.name||q.p);};rows.push(nm(l.a,'outs')+val(l.a.i,l.a.p),'to '+nm(l.z,'ins'));}
   else{const i=G.get(p,item.dataset.id);if(!i)return;const d=L.types[i.t];if(d.bare==='text')return;if(port){const side=port.dataset.side,q=V.boxes.get(i.id).pins[side+':'+port.dataset.port];rows.push(q.name+(side==='out'?val(i.id,q.id):''),side==='in'?q.req?'Input, needs a link':'Input, can stay empty':'Output');}else{rows.push(G.nameOf(L,p,i)||d.name,d.res?L.res[d.res].name+' '+i.n:d.name);const say=i.desc||(d.res?G.resource(L,p,d.res,i.n).desc:'');if(say)rows.push(say);}if(!live())for(const x of ui.errors())if(x.id===i.id)rows.push(x.text);}
   t.replaceChildren(...rows.map((r,k)=>h('div',{class:k?'':'first'},r)));t.hidden=false;const r=t.getBoundingClientRect();t.style.left=Math.min(e.clientX+14,innerWidth-r.width-6)+'px';t.style.top=(e.clientY+18+r.height>innerHeight?e.clientY-r.height-10:e.clientY+18)+'px';},420);
 }
 // ---- What the ribbon and the menus do ----
 function remove(){const i=items(),l=links();if(!i.length&&!l.length)return;change(p=>G.remove(L,p,i,l));V.sel.clear();ui.refresh();}
 function copy(cut){const i=items();if(!i.length)return toast('Select blocks first.');S.clip=G.cut(L,prog(),i);if(cut)remove();else ui.refresh();}
 const legal=c=>inCustom()?c:{...c,items:c.items.filter(i=>i.page||!/^exp/.test(i.t))};
 function paste(q,clip=S.clip,auto=S.opt.auto){
  if(!clip)return;const c=legal(clip);if(!c.items.some(i=>!i.page))return toast('Exported inputs and outputs work only inside a custom block.',true);const top=c.items.filter(i=>!i.page),to=q?{x:q.x,y:q.y}:{x:Math.min(...top.map(i=>i.x))+U,y:Math.min(...top.map(i=>i.y))+U},taken=(a,b)=>here().some(i=>i.x===a&&i.y===b);while(!q&&taken(to.x,to.y)){to.x+=U;to.y+=U;}
  let ids;change(p=>{ids=G.pour(L,p,c,Math.max(0,snap(to.x)),Math.max(0,snap(to.y)),S.cur,auto);});select(ids);const s=$('scroll'),r={x:to.x*z,y:to.y*z};if(r.x<s.scrollLeft||r.y<s.scrollTop||r.x>s.scrollLeft+s.clientWidth-60||r.y>s.scrollTop+s.clientHeight-40)s.scrollTo(r.x-60,r.y-60);
 }
 function duplicate(){const i=items();if(i.length)paste(null,G.cut(L,prog(),i));}
 function nudge(dx,dy){const ids=items();if(!ids.length)return;change(p=>{const l=ids.map(id=>G.get(p,id));dx=Math.max(dx,-Math.min(...l.map(i=>i.x)));dy=Math.max(dy,-Math.min(...l.map(i=>i.y)));for(const i of l){i.x+=dx;i.y+=dy;}},'nudge');}
 // The block selected last (red) stays where it is. The others follow it.
 function align(how){const ids=items();if(ids.length<2)return;change(p=>{const l=ids.map(id=>({i:G.get(p,id),b:D.box(p,G.get(p,id))})),m=l.at(-1);if(how==='width'){for(const x of l)if(!x.b.flat||L.types[x.i.t].bare!=='text')x.i.w=m.b.w;return;}if(how==='across'||how==='down'){const [k,s]=how==='across'?['x','w']:['y','h'],o=[...l].sort((a,b)=>a.i[k]-b.i[k]),free=o.at(-1).i[k]+o.at(-1).b[s]-o[0].i[k]-o.reduce((n,x)=>n+x.b[s],0),gap=free/(o.length-1);let n=o[0].i[k];for(const x of o){x.i[k]=Math.max(0,snap(n));n+=x.b[s]+gap;}return;}for(const {i,b}of l){if(how==='left')i.x=m.i.x;if(how==='right')i.x=Math.max(0,m.i.x+m.b.w-b.w);if(how==='center')i.x=Math.max(0,snap(m.i.x+m.b.w/2-b.w/2));if(how==='top')i.y=m.i.y;if(how==='bottom')i.y=Math.max(0,m.i.y+m.b.h-b.h);if(how==='middle')i.y=Math.max(0,snap(m.i.y+m.b.h/2-b.h/2));}});}
 function autolink(){const ids=items();if(ids.length<2)return toast('Select two or more blocks first.');let n=0;change(p=>{n=G.autolink(L,p,ids);});toast(n?Wb.plural(n,'link')+' made.':'No free ports face each other.');}
 function encapsulate(t='custom'){const ids=items();if(!ids.length)return toast('Select blocks first.');let b;change(p=>{b=G.encapsulate(L,p,ids,t);});if(b)select([b.id]);}
 function fold(ids,flat){change(p=>{for(const id of ids){const i=G.get(p,id);if(L.types[i.t].flat===true){if(flat)i.flat=true;else delete i.flat;}}});}
 function ports(id,p,v){change(q=>{const i=G.get(q,id),{ins,outs}=G.ports(L,q,i),x=[...ins,...outs].find(k=>k.id===p);i.vis??={};if(v===!x.hid)delete i.vis[p];else i.vis[p]=v;if(!Object.keys(i.vis).length)delete i.vis;});}
 const folds=i=>L.types[i.t].flat===true;
 function open(id){
  const i=G.get(prog(),id),d=L.types[i?.t];if(!i)return;const Q=ui.dialogs;if(d.custom)return go(i.id);if(d.ref==='get')return G.get(prog(),i.p.to)?show(i.p.to):live()?null:Q.chooseHub(id);if(d.ref==='set')return Q.references(id);if(i.t==='trend')return Q.trend(id);if(live()&&d.res&&['av','bv','msv','ho','iv','hi','nv','sch'].includes(d.res)&&i.t!=='sch')return Q.override(d.res,i.n);if(d.res==='ic')return live()?null:Q.constant(id);if(d.res)return Q.config(d.res,i.n);if(d.bare==='text')return live()?null:Q.words(id);ui.edit(!live());
 }
 function context(e){
  e.preventDefault();if(V.busy)return;$('tip').hidden=true;if(V.arm)return disarm();const q=at(e),item=e.target.closest('.g-b'),wire=e.target.closest('[data-link]'),run=live(),edit=f=>run?undefined:f,Q=ui.dialogs,p=prog();
  if(item){
   const id=item.dataset.id,i=G.get(p,id),d=L.types[i.t];if(!V.sel.has(id))select([id]);const ids=items(),many=ids.length>1,all=G.ports(L,p,i),opt=[...all.ins,...all.outs].filter(x=>x.hid||(!x.req&&!x.own));
   return menu(e.clientX,e.clientY,[!many&&d.custom?{label:'Open',icon:'open',run:()=>go(id)}:null,!many&&d.ref==='get'?{label:'Go To Reference Hub',run:G.get(p,i.p.to)?()=>show(i.p.to):undefined}:null,!many&&d.ref==='get'?{label:'Choose Reference Hub…',run:edit(()=>Q.chooseHub(id))}:null,!many&&d.ref==='set'?{label:'Find References…',icon:'search',run:()=>Q.references(id)}:null,!many&&i.t==='trend'?{label:'Show Chart…',run:()=>Q.trend(id)}:null,!many&&run&&d.res&&Q.canOverride(d.res)?{label:'Override…',run:()=>Q.override(d.res,i.n)}:null,!many&&run&&d.res&&Q.canOverride(d.res)?{label:'Release Override',run:ui.run.sim.held(d.res,i.n)?()=>Q.release(d.res,i.n):undefined}:null,'-',{label:'Cut',icon:'cut',key:'Ctrl+X',run:edit(()=>copy(true))},{label:'Copy',icon:'copy',key:'Ctrl+C',run:()=>copy()},{label:'Duplicate',key:'Ctrl+D',run:edit(duplicate)},{label:'Delete',icon:'delete',key:'Del',run:edit(remove)},'-',{label:'Autolink',run:many?edit(autolink):undefined,tip:many?null:'Select two or more blocks'},{label:'Encapsulate',sub:[['Custom Block','custom'],['Conditional Custom Block','cond'],['For Loop','for']].map(([label,t])=>({label,run:edit(()=>encapsulate(t))}))},ids.some(k=>folds(G.get(p,k)))?{label:'Collapsed',checked:!!i.flat,run:edit(()=>fold(ids,!i.flat))}:null,!many&&opt.length&&!D.flatOf(i)?{label:'Show Ports',sub:opt.map(x=>({label:x.name,checked:G.shown(p,i,x),run:edit(G.linked(p,i.id,x.id,x.side)?undefined:()=>ports(id,x.id,!G.shown(p,i,x)))}))}:null,'-',!many&&all.outs.length?{label:'Add To Watch List',run:()=>ui.watch(id)}:null,{label:'Save To Code Library…',run:edit(()=>Q.saveCode(ids))},'-',!many&&d.res?{label:'Configure…',icon:'gear',run:()=>Q.config(d.res,i.n)}:null,{label:'Properties',run:()=>ui.edit(false,true)},!many?{label:'Help',icon:'help',key:'F1',run:()=>ui.help(i.t)}:null]);
  }
  if(wire){const id=wire.dataset.link,l=linkOf(id);if(!V.sel.has(id))select([id]);return menu(e.clientX,e.clientY,[{label:'Go To Source',run:()=>show(l.a.i)},{label:'Go To Destination',run:()=>show(l.z.i)},{label:'Replace With References',run:edit(()=>refer(id))},{label:'Add To Watch List',run:()=>ui.watch(l.a.i,l.a.p)},'-',{label:'Delete',icon:'delete',key:'Del',run:edit(remove)}]);}
  menu(e.clientX,e.clientY,[{label:'Paste',icon:'paste',key:'Ctrl+V',run:S.clip?edit(()=>paste(q)):undefined},{label:'Select All',key:'Ctrl+A',run:()=>select(here().map(i=>i.id))},'-',{label:'Add',sub:[['Monitor','monitor'],['Internal Constant','ic'],['Reference','ref'],['Reference Hub','hub'],['Text','text'],['Custom Block','custom']].map(([label,t])=>({label,run:edit(()=>place({t},q))}))},'-',{label:'Properties',run:()=>{select([]);ui.edit(false,true);}}]);
 }
 // A long link becomes a hub next to its source and a reference next to its destination.
 function refer(id){let made=null;change(p=>{const l=p.links.find(x=>x.id===id),a=G.get(p,l.a.i),z=G.get(p,l.z.i),s=D.spot(p,a.id,l.a.p,'out'),t=D.spot(p,z.id,l.z.p,'in');let hub=p.links.map(x=>x.a.i===l.a.i&&x.a.p===l.a.p?G.get(p,x.z.i):null).find(i=>i?.t==='hub');if(!hub){const nm=L.types[a.t].res?G.nameOf(L,p,a):a.name&&a.name!==L.types[a.t].name?a.name:G.nameOf(L,p,z)+'_'+(G.ports(L,p,z).ins.find(q=>q.id===l.z.p)?.name||'');hub=G.add(L,p,'hub',s.x+U*3,s.y-6,a.page,{name:nm.slice(0,40)});const same=p.items.filter(i=>i.t==='hub'&&i!==hub).map(i=>i.name);if(same.includes(hub.name)){let n=2;while(same.includes(hub.name+' '+n))n++;hub.name+=' '+n;}G.link(L,p,l.a,{i:hub.id,p:'Input'});}const r=G.add(L,p,'ref',Math.max(0,t.x-U*12),t.y-6,z.page,{p:{to:hub.id}});G.link(L,p,{i:r.id,p:'Output'},l.z);made=[hub.id,r.id];});select(made);}
 function zoom(to,e){const s=$('scroll'),r=s.getBoundingClientRect(),cx=e?e.clientX-r.left:s.clientWidth/2,cy=e?e.clientY-r.top:s.clientHeight/2,x=(s.scrollLeft+cx)/z,y=(s.scrollTop+cy)/z;S.opt.zoom=to;ui.refresh();s.scrollTo(x*z-cx,y*z-cy);}
 const step=(d,e)=>{const k=GfxState.ZOOMS.indexOf(S.opt.zoom)+d;if(GfxState.ZOOMS[k])zoom(GfxState.ZOOMS[k],e);};
 function start(app){
  ui=app;const s=$('scroll'),b=$('board'),m=$('overview');on(b,'pointerdown',down);on(s,'pointerdown',e=>{const r=s.getBoundingClientRect();if(e.target===s&&e.pointerType==='mouse'&&e.button===0&&!V.arm&&e.clientX-r.left<s.clientWidth&&e.clientY-r.top<s.clientHeight)startFrame(e);});on(b,'contextmenu',context);on(b,'dblclick',e=>{const g=e.target.closest('.g-b');if(g&&!e.target.closest('.g-port'))open(g.dataset.id);});
  on(b,'pointermove',e=>{const q=at(e);if(e.pointerType==='mouse'){mouse=q;if(V.arm)ghost();tip(e);}});on(b,'pointerleave',()=>{mouse=null;clearTimeout(tipAt);$('tip').hidden=true;ghost();});
  on(b,'touchstart',e=>{if(e.touches.length!==1||live())return;const q=at(e.touches[0]),g=e.target.closest('.g-b.on')||nearPort(q.x,q.y,9);if(g&&!V.arm&&e.cancelable)e.preventDefault();},{passive:false});
  on(s,'wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();step(e.deltaY<0?1:-1,e);},{passive:false});on(s,'scroll',seen,{passive:true});
  on(m,'pointerdown',e=>{e.preventDefault();const go=x=>{const r=m.getBoundingClientRect();s.scrollTo((x.clientX-r.left)/r.width*W*z-s.clientWidth/2,(x.clientY-r.top)/r.height*H*z-s.clientHeight/2);};go(e);track(e,go);});
  on(b,'focusin',e=>{const g=e.target.closest?.('.g-b');if(g&&g.matches(':focus-visible')&&!V.busy&&!V.quiet&&!V.sel.has(g.dataset.id))select([g.dataset.id]);});
  let w=0,t=0;new ResizeObserver(()=>{if(s.clientWidth===w&&s.clientHeight===t)return;w=s.clientWidth;t=s.clientHeight;if(w)overview();}).observe(s);
 }
 function fit(){const l=here();if(!l.length)return zoom(125);const s=$('scroll'),x=Math.max(...l.map(i=>i.x+D.box(prog(),i).w)),y=Math.max(...l.map(i=>i.y+D.box(prog(),i).h)),k=Math.min(s.clientWidth/(x+24),s.clientHeight/(y+24))*100;zoom([...GfxState.ZOOMS].reverse().find(v=>v<=k)||50);s.scrollTo(0,0);}
 return {V,start,render,values,clearValues,select,show,go,open,arm,disarm,place,remove,copy,paste,duplicate,nudge,align,autolink,encapsulate,fold,ports,refer,items,links,here,zoom,step,fit,at,all:()=>select(here().map(i=>i.id)),isLink,linkOf,inCustom,inLoop};
})();

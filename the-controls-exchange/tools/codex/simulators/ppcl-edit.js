// The program pane of the PPCL Editor: status letters, assist bubble, colored text, value pop-up and automatic line numbers.
const PpclEdit=(()=>{
 const {$,on,h}=Wb,{pic}=PpclIcons,L=PpclLang,{S}=PpclState,TAB=8;
 const V={read:{lines:[],errors:[]},text:'',query:'',row:0,col:0,cw:8,lh:19,hold:0};let ui=null,ta,pre,gut,box,code,tip;
 // ---- Text ----
 const saved=()=>{const g=PpclState.program();return g?g.lines.map(l=>l.n+'\t'+l.text).join('\n'):'';};
 const dirty=()=>S.draft!==null&&S.draft!==saved();
 function read(){const d=PpclState.device();V.read=d?S.sim.read(d,V.text):{lines:[],errors:[]};}
 function load(){V.text=S.draft??saved();ta.value=V.text;ta.readOnly=!PpclState.program();read();paint();cursor();}
 function changed(){const t=ta.value;if(t===V.text)return;V.text=t;S.draft=t===saved()?null:t;read();paint();cursor();ui.edited();}
 // Puts text at the selection and keeps the Undo of the browser.
 function type(text,a=ta.selectionStart,b=ta.selectionEnd){ta.focus();ta.setSelectionRange(a,b);let done=false;try{done=document.execCommand(text===''?'delete':'insertText',false,text);}catch{}if(!done||ta.value.slice(a,a+text.length)!==text)ta.setRangeText(text,a,b,'end');changed();}
 function put(text){ta.value=text;ta.setSelectionRange(0,0);changed();box.scrollTo(0,0);}
 // ---- Painting ----
 function paint(){
  const g=PpclState.program(),old=new Map((g?.lines||[]).map(l=>[l.n,l])),q=V.query.toLowerCase();
  pre.replaceChildren(...V.read.lines.map((l,row)=>{
   const was=old.get(l.n),off=was?!was.on:false,line=h('div',{class:'ln'}),inner=h('span',{class:off&&l.kind!=='empty'?'off':null});let parts=L.paint(l);if(!l.text)parts=[{c:'',t:'\u200b'}];
   if(q&&l.text.toLowerCase().includes(q)){const cuts=[];let k=-1;while((k=l.text.toLowerCase().indexOf(q,k+1))>=0)cuts.push([k,k+q.length]);const next=[];let at=0;for(const p of parts){let i=0;while(i<p.t.length){const pos=at+i,hit=cuts.find(c=>pos>=c[0]&&pos<c[1]),end=hit?hit[1]:Math.min(...cuts.filter(c=>c[0]>pos).map(c=>c[0]),at+p.t.length),take=Math.min(p.t.length-i,end-pos);next.push({c:p.c,t:p.t.slice(i,i+take),hit:!!hit});i+=take;}at+=p.t.length;}parts=next;}
   inner.append(...parts.map(p=>{const e=p.c?h('span',{class:'c-'+p.c},p.t):document.createTextNode(p.t);return p.hit?h('mark',{},e):e;}));line.append(inner);return line;}));
  gut.replaceChildren(...V.read.lines.map((l,row)=>h('div',{class:'gl','data-row':row},h('span',{class:'fl'}))));size();letters();
 }
 // Status letters. Only what changed is written, so nothing flickers.
 function letters(){
  const g=PpclState.program();if(!g)return;const rows=gut.children,r=S.sim.rp(g),old=new Map(g.lines.map(l=>[l.n,l.text]));
  V.read.lines.forEach((l,k)=>{const e=rows[k]?.firstChild;if(!e)return;const same=l.n!==null&&old.has(l.n)&&!l.err&&L.clean(L.capitals(l))===old.get(l.n),f=same?S.sim.flags(g,l.n):l.unres?.length?['','','U','']:['','','',''],t=f.map(x=>x||'\u00a0').join('');if(e.textContent!==t){e.textContent=t;e.classList.toggle('fail',f[3]==='F');}const why=f[3]==='F'?r.fail.get(l.n)||'':l.unres?.length?l.unres.join(', ')+' doesn\u2019t exist':'';if((e.title||'')!==why)e.title=why;const now=!S.on&&r.now===l.n&&same;if(rows[k].classList.contains('now')!==now)rows[k].classList.toggle('now',now);});
 }
 const width=t=>{let c=0;for(const x of t)c=x==='\t'?(Math.floor(c/TAB)+1)*TAB:c+1;return c;};
 function size(){
  code.style.setProperty('--size',S.opt.size+'px');V.lh=Math.round(S.opt.size*1.36);code.style.setProperty('--lh',V.lh+'px');const probe=$('probe');V.cw=probe.getBoundingClientRect().width/40||8;
  let w=0;for(const l of V.read.lines)w=Math.max(w,width(l.text));const n=Math.max(1,V.read.lines.length);ta.style.width=pre.style.width='max(100%, '+Math.ceil((w+4)*V.cw)+'px)';ta.style.height=pre.style.height='max(100%, '+(n*V.lh+8)+'px)';
  for(const [k]of PpclState.COLORS){const v=S.opt.colors[k];if(v)code.style.setProperty('--c-'+k,v);else code.style.removeProperty('--c-'+k);}
 }
 // ---- Cursor ----
 function cursor(){
  const before=ta.value.slice(0,ta.selectionStart),row=before.split('\n').length-1,col=before.length-before.lastIndexOf('\n')-1;V.col=col;$('rowcol').textContent=(row+1)+':'+(col+1);
  if(row!==V.row||!$('bubble').isConnected){V.row=row;ui.moved?.();}const b=$('bubble');b.hidden=!PpclState.program();b.style.top=(4+V.row*V.lh+(V.lh-18)/2)+'px';
 }
 // Scrolls just far enough to see the cursor.
 function reveal(){const line=ta.value.slice(0,ta.selectionStart).split('\n'),y=4+(line.length-1)*V.lh,x=width(line.at(-1))*V.cw,left=gut.parentNode.offsetWidth;if(y<box.scrollTop)box.scrollTop=y-4;else if(y+V.lh>box.scrollTop+box.clientHeight)box.scrollTop=y+V.lh-box.clientHeight+6;if(x+left+V.cw*2>box.scrollLeft+box.clientWidth)box.scrollLeft=x+left+V.cw*4-box.clientWidth;else if(x<box.scrollLeft)box.scrollLeft=Math.max(0,x-V.cw*4);}
 // Shows a place of the program: row and column count from 1.
 function go(row,col=1,to=col){const lines=ta.value.split('\n'),k=Math.min(lines.length,Math.max(1,row))-1,at=lines.slice(0,k).reduce((n,l)=>n+l.length+1,0);ta.focus({preventScroll:true});ta.setSelectionRange(at+col-1,at+to-1);cursor();reveal();}
 const goLine=n=>{const k=V.read.lines.findIndex(l=>l.n===n);if(k>=0)go(k+1,1);};
 const current=()=>V.read.lines[V.row]||null;
 // The next free line number below a row.
 function number(row){const ls=V.read.lines,step=S.opt.step;let was=0,next=Infinity;for(let k=Math.min(row,ls.length-1);k>=0;k--)if(ls[k].n!==null&&ls[k].n!==undefined){was=ls[k].n;break;}for(let k=row+1;k<ls.length;k++)if(ls[k].n){next=ls[k].n;break;}const n=was+step;if(n<next)return Math.min(32767,n);const mid=Math.floor((was+next)/2);return mid>was&&mid<next?mid:null;}
 function enter(e){
  const l=current(),a=ta.selectionStart;if(!l||l.n===null||a!==ta.selectionEnd)return;const start=ta.value.lastIndexOf('\n',a-1)+1,num=/^\s*\d+/.exec(l.text);if(!num||a-start<num[0].length)return;e.preventDefault();const n=number(V.row);type('\n'+(n?n+'\t':''));reveal();
 }
 // Replaces the statement of the current line, or gives an empty line its number.
 function statement(text){
  const l=current(),lines=ta.value.split('\n'),at=lines.slice(0,V.row).reduce((n,x)=>n+x.length+1,0),raw=l?.text||'',num=/^\s*\d+/.exec(raw),n=num?num[0].trim():number(V.row-1);type((n||'')+'\t'+text,at,at+raw.length);reveal();
 }
 function comment(add){const a=ta.value.lastIndexOf('\n',ta.selectionStart-1)+1,end=ta.value.indexOf('\n',Math.max(ta.selectionStart,ta.selectionEnd-1)),b=end<0?ta.value.length:end,text=ta.value.slice(a,b).split('\n').map(t=>add?t.replace(/^(\s*\d+\s+)(?!C(\s|$))/,'$1C '):t.replace(/^(\s*\d+\s+)C\s/,'$1')).join('\n');type(text,a,b);ta.setSelectionRange(a,a+text.length);}
 // ---- Value pop-up ----
 // The character under the pointer: {line, col}.
 function under(e){const r=pre.getBoundingClientRect(),row=Math.floor((e.clientY-r.top-4)/V.lh),l=V.read.lines[row];if(!l)return null;const want=(e.clientX-r.left-6)/V.cw;let c=0;for(let i=0;i<l.text.length;i++){const w=l.text[i]==='\t'?(Math.floor(c/TAB)+1)*TAB-c:1;if(want<c+w&&want>=c)return {l,col:i,row};c+=w;}return null;}
 function show(e){
  const at=under(e);if(!at){hide();return;}const g=PpclState.program(),d=PpclState.device(),{l,col}=at;let lines=null;
  const loop=/\bLOOP\b/i.exec(l.text);if(loop&&l.kind==='code'&&col>=loop.index&&col<loop.index+4){const s=S.sim.loopOf(g,l.n);if(s)lines=['Error '+s.err.toFixed(2),'Proportional '+s.P.toFixed(2),'Integral '+s.I.toFixed(2),'Derivative '+s.D.toFixed(2),'Bias '+s.bias.toFixed(2)];}
  if(!lines){const w=L.wordAt(l,col);if(!w){hide();return;}const v=S.sim.peek(d,g,w);lines=[w.v,v.text==='Pending'?'This point doesn\u2019t exist':v.text];if(v.p){const s=S.sim.slotOf(v.p);if(s)lines[1]+=s===17?'  (Relinquish Default)':'  @ '+s;if(v.p.desc)lines.push(v.p.desc);}}
  if(lines[0]===l.err?.text){hide();return;}tip.replaceChildren(...lines.map(t=>h('div',{},t)));tip.hidden=false;const r=tip.getBoundingClientRect();tip.style.left=Math.max(4,Math.min(e.clientX+10,innerWidth-r.width-6))+'px';tip.style.top=(e.clientY+20+r.height>innerHeight?e.clientY-r.height-8:e.clientY+18)+'px';
 }
 function hide(){clearTimeout(V.hold);if(tip)tip.hidden=true;}
 function start(link){
  ui=link;ta=$('source');pre=$('paint');gut=$('gutter');box=$('code-box');code=$('code');tip=$('tip');
  on(ta,'input',()=>{hide();changed();reveal();});for(const t of ['keyup','click','focus','select'])on(ta,t,cursor);on(document,'selectionchange',()=>{if(document.activeElement===ta)cursor();});
  on(ta,'keydown',e=>{hide();if(e.key==='Enter'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey)enter(e);else if((e.key==='Tab'||e.key===' ')&&!e.shiftKey&&!e.ctrlKey&&/^\s*\d+$/.test(ta.value.slice(ta.value.lastIndexOf('\n',ta.selectionStart-1)+1,ta.selectionStart))){e.preventDefault();type('\t');}else if(/^(Arrow|Page|Home|End)/.test(e.key))requestAnimationFrame(reveal);});
  on(ta,'mousemove',e=>{hide();V.hold=setTimeout(()=>show(e),350);});on(ta,'mouseleave',hide);on(box,'scroll',hide);
  on(ta,'contextmenu',e=>{e.preventDefault();hide();const at=under(e),w=at&&L.wordAt(at.l,at.col);if(at&&ta.selectionStart===ta.selectionEnd)go(at.row+1,Math.min(at.col,at.l.text.length)+1);ui.codeMenu(e.clientX,e.clientY,w);});
  on(ta,'dblclick',e=>{const at=under(e),w=at&&L.wordAt(at.l,at.col);if(w&&at)go(at.row+1,w.a+1,w.b+1);});
  on(ta,'dragover',e=>e.preventDefault());on(ta,'drop',e=>{const t=e.dataTransfer?.getData('text/ppcl');if(!t)return;e.preventDefault();const at=under(e);if(at)go(at.row+1,at.l.text.length+1);ui.insert(t);});
  on($('bubble'),'click',()=>ui.assist());on($('gutter'),'click',e=>{const row=e.target.closest('.gl');if(row)go(+row.dataset.row+1,1);});
 }
 return {V,start,load,paint,letters,size,cursor,go,goLine,current,type,put,statement,comment,number,dirty,saved,reveal,get text(){return V.text;},get area(){return ta;}};
})();

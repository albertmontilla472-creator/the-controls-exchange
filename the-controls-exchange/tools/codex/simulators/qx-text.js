// The text editor: declarations and Structured Text with colors, line numbers, error marks, list of components and live values.
const QxText=(()=>{
 const {$,on,h}=Wb,{S}=QxState,{pic}=QxIcons,P=QxParse,O=QxOnline,TAB=4;let ui=null;const attach=x=>{ui=x;};
 const WORDS=new Set([...P.KEY]),up=s=>String(s).toUpperCase();
 // ---- Colors: k keyword, n number, s string, c comment, p pragma, o operator ----
 const RX=/(\/\/[^\n]*)|('(?:\$[^\n]|[^'$\n])*'?|"(?:\$[^\n]|[^"$\n])*"?)|((?:T|TIME|LTIME|LT|D|DATE|TOD|TIME_OF_DAY|DT|DATE_AND_TIME)#[\w.:-]+|(?:[A-Z]+#)?(?:2|8|16)#[0-9A-F_]+|\b\d[\d_]*(?:\.(?!\.)\d[\d_]*)?(?:E[+-]?\d+)?)|(%[IQM][XBWDL]?[\d.*]+)|([A-Za-z_]\w*)|(:=|=>|<=|>=|<>|\.\.|[-+*/()[\],;:.^&<>=#])/gi;
 const STR=/'(?:\$[^\n]|[^'$\n])*'?|"(?:\$[^\n]|[^"$\n])*"?/y;
 function tokens(text){// [{c,t}] over the whole text; block comments and pragmas may span lines
  const out=[];let i=0;const put=(c,t)=>{if(t)out.push({c,t});};
  while(i<text.length){
   const a=text.indexOf('(*',i),b=text.indexOf('{',i);let next=text.length,kind='';for(const [k,p]of [['c',a],['p',b]])if(p>=0&&p<next){next=p;kind=k;}
   const part=text.slice(i,next);RX.lastIndex=0;let m,at=0,cut=-1;while((m=RX.exec(part))){if(m.index>at)put('',part.slice(at,m.index));at=m.index+m[0].length;
     if(m[1]){const nl=text.indexOf('\n',i+m.index),e=nl<0?text.length:nl;put('c',text.slice(i+m.index,e));cut=e;break;}if(m[2]){STR.lastIndex=i+m.index;const x=STR.exec(text)[0],z=i+m.index+x.length;put('s',x);if(z>next){cut=z;break;}}
     else if(m[3])put('n',m[0]);else if(m[4])put('a',m[0]);else if(m[5]){const u=up(m[5]);put(WORDS.has(u)||P.TYPES.has(u)||P.OPS.has(u)||/^(\w+_)?TO_\w+$/.test(u)&&QxGraph.isConv(u)?'k':'',m[5]);}else put('o',m[0]);}
   if(cut>=0){i=cut;continue;}if(at<part.length)put('',part.slice(at));i=next;if(!kind)break;
   let j=i,deep=0;if(kind==='p'){j=text.indexOf('}',i);j=j<0?text.length:j+1;}else do{if(text.startsWith('(*',j)){deep++;j+=2;}else if(text.startsWith('*)',j)){deep--;j+=2;}else j++;}while(deep&&j<text.length);put(kind,text.slice(i,j));i=j;
  }return out;
 }
 const lines=text=>{const rows=[[]];for(const t of tokens(text)){const q=t.t.split('\n');q.forEach((x,k)=>{if(k)rows.push([]);if(x)rows.at(-1).push({c:t.c,t:x});});}return rows;};
 const width=t=>{let c=0;for(const x of t)c=x==='\t'?(Math.floor(c/TAB)+1)*TAB:c+1;return c;};

 // ---- One editor ----
 // o: object of the project, part: 'decl' or 'body'
 function create(o,part,{label}={}){
  const E={o,part,row:0},read=()=>part==='decl'?o.decl:o.body,live=()=>S.online&&part==='body';
  const ta=h('textarea',{'aria-label':label,wrap:'off',spellcheck:'false',autocapitalize:'off',autocomplete:'off'}),pre=h('div',{class:'te-paint'}),gut=h('div',{class:'te-gut'}),text=h('div',{class:'te-text'},pre,ta),inn=h('div',{class:'te-in'},gut,text),box=h('div',{class:'te-box'},inn),el=h('div',{class:'te','data-part':part},box);
  ta.setAttribute('autocorrect','off');E.el=el;E.ta=ta;let seen=null,errs=[],rows=[];
  const lh=()=>parseFloat(getComputedStyle(el).lineHeight)||17,probe=h('span',{class:'te-probe','aria-hidden':'true'},'0'.repeat(40));el.append(probe);const cw=()=>probe.getBoundingClientRect().width/40||8;
  const value=()=>ta.value;
  function load(){const t=read()||'';if(ta.value!==t){const a=ta.selectionStart,b=ta.selectionEnd;ta.value=t;ta.setSelectionRange(Math.min(a,t.length),Math.min(b,t.length));}ta.readOnly=S.online;paint();}
  // Marks under words with an error
  function errors(){const app=O.offline();errs=S.online?[]:app.msgs.filter(m=>m.obj===o.id&&(m.part==='decl')===(part==='decl')&&m.lvl==='error'&&m.row);}
  function row(parts,k){
   const line=h('div',{class:'ln'});let col=0;const bad=errs.filter(e=>e.row===k+1).map(e=>[e.col-1,Math.max(e.col,e.col-1+(e.len||1)),e.text]),total=parts.reduce((n,p)=>n+p.t.length,0);
   for(const p of parts){let i=0;while(i<p.t.length){const at=col+i,hit=bad.find(b=>at>=b[0]&&at<b[1]),end=Math.min(col+p.t.length,hit?hit[1]:Math.min(...bad.filter(b=>b[0]>at).map(b=>b[0]),Infinity)),t=p.t.slice(i,end-col);line.append(hit?h('span',{class:(p.c?'c-'+p.c+' ':'')+'bad'},t):p.c?h('span',{class:'c-'+p.c},t):t);i+=t.length;}col+=p.t.length;}
   for(const b of bad)if(b[0]>=total){line.append(h('span',{class:'bad'},' '));break;}if(!line.firstChild)line.append('\u200b');return line;
  }
  function paint(){
   if(live())return paintLive();el.classList.remove('live');errors();rows=lines(value());seen=null;pre.replaceChildren(...rows.map(row));gutter(rows.length);size(value());cursor();
  }
  function size(t){let w=0;for(const l of t.split('\n'))w=Math.max(w,width(l));ta.style.width=pre.style.width='max(100%, '+Math.ceil((w+3)*cw())+'px)';}
  function gutter(n){
   const st=S.online&&part==='body'?O.stops(o):null,by=new Map();if(st)for(const [k,p]of st)if(!by.has(p.row))by.set(p.row,k);const app=O.offline(),err=new Set(errs.map(e=>e.row));void app;
   gut.replaceChildren(...Array.from({length:n},(_,k)=>{const key=by.get(k+1),g=h('div',{class:'gl'+(err.has(k+1)?' err':''),'data-row':k},h('span',{class:'no'},String(k+1)));if(st)g.append(key?h('button',{type:'button',class:'dot','data-key':key,tabindex:-1,'aria-label':'Breakpoint, line '+(k+1),title:'Toggle breakpoint',onclick:()=>O.toggle(o,key)}):h('span',{class:'dot none'}));return g;}));
  }
  // ---- Live values ----
  function paintLive(){
   el.classList.add('live');const fr=O.frame(o),D=fr?.D||O.defOf(O.app(),o.id),t=value(),rs=lines(t),key=t+'|'+S.plc.version+'|'+(fr?.path||'')+'|'+!!fr?.halted;if(seen===key)return tick();seen=key;rows=rs;const starts=[0];for(let i=0;i<t.length;i++)if(t[i]==='\n')starts.push(i+1);
   const marks=new Map();if(fr)for(const m of D.marks||[]){const r=m.row-1;if(!marks.has(r))marks.set(r,[]);marks.get(r).push([m.b-starts[r],m]);}
   pre.replaceChildren(...rs.map((parts,k)=>{const line=h('div',{class:'ln'}),ms=(marks.get(k)||[]).sort((a,b)=>a[0]-b[0]);let col=0;for(const p of parts){let i=0;while(i<p.t.length){const at=col+i,m=ms.find(q=>q[0]>at&&q[0]<=col+p.t.length),end=m?m[0]-col:p.t.length,x=p.t.slice(i,end);line.append(p.c?h('span',{class:'c-'+p.c},x):x);i=end;if(m){ms.splice(ms.indexOf(m),1);line.append(O.cell(O.absolute(m[1].text,fr),m[1].n,()=>O.frame(o)?.f||{}));}}col+=p.t.length;}if(!line.firstChild)line.append('\u200b');return line;}));
   pre.lastChild?.append(h('span',{class:'ret-mark'},'RETURN'));gutter(rs.length);ta.style.width='0';pre.style.width='max-content';tick();
  }
  function tick(){
   if(!live())return;O.tickAll(pre);const st=O.stops(o),at=O.here(),fl=O.flowed(),bad=S.plc.state==='exception';for(const [k,g]of [...gut.children].entries()){const d=g.querySelector('button.dot'),key=d?.dataset.key,line=pre.children[k];if(d)d.className='dot '+O.mark(key);const now=!!key&&[...st].some(([q,p])=>p.row===k+1&&q===at);line.classList.toggle('here',now&&!bad);line.classList.toggle('boom',now&&bad);line.classList.toggle('bp',!!key&&O.mark(key)==='bp');line.classList.toggle('flow',!!fl&&!!key&&[...st].some(([q,p])=>p.row===k+1&&fl.has(q)));}
  }
  // ---- Cursor ----
  const place=(i=ta.selectionStart)=>{const b=ta.value.slice(0,i),r=b.split('\n').length-1;return {row:r,col:b.length-b.lastIndexOf('\n')-1};};
  function cursor(){const p=place();E.row=p.row;for(const [k,g]of [...gut.children].entries()){g.classList.toggle('cur',k===p.row);pre.children[k]?.classList.toggle('cur',k===p.row);}if(document.activeElement===ta)ui.place(p.row+1,width(ta.value.split('\n')[p.row].slice(0,p.col))+1,p.col+1);}
  function reveal(){const p=place(),l=lh(),y=p.row*l,x=width(ta.value.split('\n')[p.row].slice(0,p.col))*cw(),left=gut.offsetWidth;if(y<box.scrollTop)box.scrollTop=y;else if(y+l*1.5>box.scrollTop+box.clientHeight)box.scrollTop=y+l*1.5-box.clientHeight;if(x+left+cw()*2>box.scrollLeft+box.clientWidth)box.scrollLeft=x+left+cw()*4-box.clientWidth;else if(x<box.scrollLeft)box.scrollLeft=Math.max(0,x-cw()*4);}
  const spot=(i=ta.selectionStart)=>{const p=place(i),r=text.getBoundingClientRect();return {x:r.left+width(ta.value.split('\n')[p.row].slice(0,p.col))*cw(),y:r.top+p.row*lh(),h:lh()};};
  function go(r,c=1,len=0){const ls=ta.value.split('\n'),k=Math.min(ls.length,Math.max(1,r))-1,at=ls.slice(0,k).reduce((n,l)=>n+l.length+1,0)+Math.max(0,c-1);if(live()){box.scrollTop=Math.max(0,k*lh()-box.clientHeight/2);return;}ta.focus({preventScroll:true});ta.setSelectionRange(Math.min(at,ta.value.length),Math.min(at+len,ta.value.length));cursor();reveal();}
  // ---- Typing ----
  function changed(){const t=ta.value;if(t===read())return;QxState.change(()=>{if(part==='decl')o.decl=t;else o.body=t;},'type '+o.id+part);rename();}
  // The name in the first line of a declaration is the name of the object.
  function rename(){if(part!=='decl')return;const m=/^\s*(?:\{[^}]*\}\s*)*(?:PROGRAM|FUNCTION_BLOCK|FUNCTION|METHOD|TYPE)\s+(?:(?:PUBLIC|PRIVATE|PROTECTED|INTERNAL|ABSTRACT|FINAL)\s+)*([A-Za-z_]\w*)/i.exec(o.decl);if(m&&m[1]!==o.name&&QxState.WORD.test(m[1])&&!WORDS.has(up(m[1]))&&!S.prj.pous.some(p=>p!==o&&up(p.name)===up(m[1])&&p.parent===o.parent)){for(const t of S.prj.tasks)for(const c of t.calls)if(o.kind==='program'&&up(c.n)===up(o.name))c.n=m[1];o.name=m[1];ui.names();}}
  function type(t,a=ta.selectionStart,b=ta.selectionEnd){ta.focus({preventScroll:true});ta.setSelectionRange(a,b);let done=false;try{done=document.execCommand(t===''?'delete':'insertText',false,t);}catch{}if(!done||ta.value.slice(a,a+t.length)!==t)ta.setRangeText(t,a,b,'end');changed();paint();reveal();}
  const wordAt=()=>{const i=ta.selectionStart,a=/[\w]*$/.exec(ta.value.slice(0,i))[0],b=ta.selectionEnd>i?'':/^\w*/.exec(ta.value.slice(i))[0];return {a:i-a.length,b:i+b.length,t:a+b,left:a};};
  function rowsOf(run){const s=ta.selectionStart,e=ta.selectionEnd,a=ta.value.lastIndexOf('\n',s-1)+1,z=ta.value.indexOf('\n',e>s?e-1:e),b=z<0?ta.value.length:z,old=ta.value.slice(a,b),neu=old.split('\n').map(run).join('\n');if(neu===old)return;type(neu,a,b);ta.setSelectionRange(a,a+neu.length);}
  const comment=add=>rowsOf(l=>add?'//'+l:l.replace(/^(\s*)\/\//,'$1'));
  on(ta,'input',()=>{changed();paint();suggest();});on(ta,'scroll',()=>{if(ta.scrollTop||ta.scrollLeft){ta.scrollTop=0;ta.scrollLeft=0;}});
  for(const e of ['keyup','click','focus','select'])on(ta,e,()=>{cursor();if(document.activeElement===ta)ui.focus(E);});on(ta,'blur',()=>{setTimeout(()=>{if(document.activeElement!==ta)hide();},120);});
  let escape=false;
  on(ta,'keydown',e=>{
   if(list){const n=list.items.length;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();choose((list.at+(e.key==='ArrowDown'?1:-1)+n)%n);return;}if(e.key==='PageDown'||e.key==='PageUp'){e.preventDefault();choose(Math.max(0,Math.min(n-1,list.at+(e.key==='PageDown'?8:-8))));return;}if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();take();return;}if(e.key==='Escape'){e.preventDefault();e.stopPropagation();hide();return;}}
   if(ta.readOnly)return;if(e.key==='Escape'){escape=true;return;}
   if(e.key==='Tab'&&!escape&&!e.ctrlKey&&!e.altKey){e.preventDefault();const many=ta.value.slice(ta.selectionStart,ta.selectionEnd).includes('\n');if(many||e.shiftKey)rowsOf(l=>e.shiftKey?l.replace(/^(\t| {1,4})/,''):l?'\t'+l:l);else type('\t');return;}
   if(e.key==='Enter'&&!e.ctrlKey&&!e.isComposing){e.preventDefault();const i=ta.selectionStart,line=ta.value.slice(ta.value.lastIndexOf('\n',i-1)+1,i),ind=/^[\t ]*/.exec(line)[0],more=/\b(THEN|DO|ELSE|OF|REPEAT|VAR|VAR_\w+|STRUCT)\s*$/i.test(line)&&!/\/\//.test(line)&&!(/\bOF\s*$/i.test(line)&&!/\bCASE\b/i.test(line));type('\n'+ind+(more?'\t':''));}
   if(e.ctrlKey&&(e.key===' '||e.code==='Space')){e.preventDefault();suggest(true);}
   escape=false;
  });
  on(ta,'contextmenu',e=>{if(e.shiftKey)return;e.preventDefault();ui.focus(E);Wb.menu(e.clientX,e.clientY,ui.textMenu(E),ta);});on(pre,'contextmenu',e=>{e.preventDefault();const v=e.target.closest('.val');ui.focus(E);Wb.menu(e.clientX,e.clientY,v?ui.valueMenu(v.path):ui.textMenu(E),ta);});on(pre,'click',e=>{const v=e.target.closest('.val'),l=e.target.closest('.ln');if(l){E.row=[...pre.children].indexOf(l);ui.place(E.row+1,1,1);}ui.focus(E);if(v)O.press(v.path);});
  on(text,'mousemove',e=>{if(e.buttons)return;const r=text.getBoundingClientRect(),k=Math.floor((e.clientY-r.top)/lh()),c=(e.clientX-r.left)/cw();const l=ta.value.split('\n')[k];const m=errs.find(q=>q.row===k+1&&c>=width((l||'').slice(0,q.col-1))-.3&&c<=width((l||'').slice(0,q.col-1+(q.len||1)))+.6);const t=m?m.text:'';if(ta.title!==t)ta.title=t;});

  // ---- List of components ----
  let list=null;const hide=()=>{if(!list)return;list=null;$('pick').hidden=true;};
  function suggest(force=false){
   if(ta.selectionStart!==ta.selectionEnd)return hide();const w=wordAt(),before=ta.value.slice(0,w.a),line=before.slice(before.lastIndexOf('\n')+1);if(/\/\//.test(line)||/^\d/.test(w.left))return hide();
   const dot=/([A-Za-z_][\w.^]*(?:\[[^\]\n]*\][\w.^]*)*)\.$/.exec(before),after=/:\s*(?:(?:ARRAY\s*\[[^\]]*\]\s*OF|POINTER\s+TO|REFERENCE\s+TO)\s+)?$/i.test(line)&&part==='decl';if(!dot&&!force&&(w.left.length<2||!S.opt.auto))return hide();
   const items=dot?members(dot[1]):after?QxAssist.typeNames():part==='decl'?after||force?QxAssist.typeNames().concat(words(['VAR','VAR_INPUT','VAR_OUTPUT','VAR_IN_OUT','VAR_TEMP','END_VAR','CONSTANT','RETAIN','PERSISTENT'])):[]:QxAssist.names(o),q=up(w.left),score=i=>{const n=up(i.n);return n.startsWith(q)?0:n.includes(q)?1:9;};
   const fit=items.filter(i=>score(i)<9).sort((a,b)=>score(a)-score(b)||a.n.localeCompare(b.n,'en',{numeric:true}));if(!fit.length||fit.length===1&&up(fit[0].n)===q&&!dot)return hide();
   list={items:fit.slice(0,200),at:0,a:w.a};draw();
  }
  const words=l=>l.map(n=>({n,art:'key',t:'Keyword'}));
  const members=x=>{const app=O.offline(),D=O.defOf(app,o.id),n=app.eval(x,D);if(n)return QxAssist.membersOf(n.t);const g=app.gvls.find(g=>g.key===up(x));if(g)return g.vars.map(QxAssist.varItem);const t=app.types.get(up(x));if(t?.decl.values)return t.decl.values.map(v=>({n:v.n,art:'v',t:t.name}));const l=Object.keys(QxLib.LIBS).find(l=>up(l)===up(x));return l?Object.values(QxLib.LIBS[l]).map(QxAssist.defItem):[];};
  function draw(){const p=$('pick'),s=spot(list.a);p.replaceChildren(...list.items.map((i,k)=>h('div',{role:'option','aria-selected':String(k===list.at),onpointerdown:e=>{e.preventDefault();list.at=k;take();}},pic(i.art),h('span',{},i.n),h('i',{},i.t||''))));p.hidden=false;const r=p.getBoundingClientRect();p.style.left=Math.max(4,Math.min(innerWidth-r.width-4,s.x-22))+'px';p.style.top=(s.y+s.h+r.height>innerHeight-4&&s.y>r.height?s.y-r.height-2:s.y+s.h+2)+'px';p.children[list.at]?.scrollIntoView({block:'nearest'});}
  const choose=k=>{const p=$('pick');p.children[list.at]?.setAttribute('aria-selected','false');list.at=k;p.children[k]?.setAttribute('aria-selected','true');p.children[k]?.scrollIntoView({block:'nearest'});};
  function take(){const i=list.items[list.at],w=wordAt(),a=list.a;hide();type(i.n,a,Math.max(a,w.b));}
  Object.assign(E,{load,paint,tick,go,type,cursor,reveal,wordAt,comment,suggest,place,get text(){return ta.value;},focus:()=>{if(!live())ta.focus({preventScroll:true});}});return E;
 }
 // Colored text for Help and examples
 const paintText=t=>h('pre',{class:'st'},lines(t).flatMap((r,k)=>[k?'\n':null,...r.map(p=>p.c?h('span',{class:'c-'+p.c},p.t):p.t)]));
 return {attach,create,tokens,lines,paintText,width};
})();

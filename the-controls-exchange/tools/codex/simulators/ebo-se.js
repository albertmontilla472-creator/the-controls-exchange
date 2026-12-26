// The Script Editor window: ribbon, code with line numbers and colors, Check, the debugger, and the Properties, Library and Clipboard panes.
const Se=(()=>{
 const {$,h,icon}=Ui,S=EboScript,P=EboProgram,ROW=18;
 const list=[];let cur=null,low='check',right='props',ptab='basic',clips=[],rightOn=true,lowOn=true,binds=false,search='',word=null,drag=null;
 const A=()=>App.A,obj=(e=cur)=>A().get(e.id),run=()=>cur&&A().st.run.get(cur.id),dbg=()=>run()?.rt?.debug||null,kind=(e=cur)=>obj(e).kind==='func'?'function':'program';
 // ---- Documents. Each keeps its own text box, so Undo works after switching tabs.
 function open(id,draft){
  let e=list.find(x=>x.id===id);
  if(!e){const x=A().get(id);e={id,saved:x.text,trace:false};e.ta=h('textarea',{class:'code',spellcheck:'false',autocapitalize:'off',autocomplete:'off',wrap:'off','aria-label':'Script text of '+x.name,value:draft??x.text});e.ta.addEventListener('input',()=>{typed();complete();});e.ta.addEventListener('keydown',keys);for(const n of ['keyup','click','focus'])e.ta.addEventListener(n,caret);e.ta.addEventListener('copy',()=>keepClip(e.ta));e.ta.addEventListener('cut',()=>keepClip(e.ta));e.ta.addEventListener('blur',()=>setTimeout(hideWords,150));list.push(e);}
  show(e);
 }
 const dirty=e=>e.ta.value!==e.saved;
 function show(e){if(cur&&cur!==e)cur.scroll=[$('se-scroll').scrollLeft,$('se-scroll').scrollTop];cur=e;App.show('se');render();const s=cur.scroll||[0,0];$('se-scroll').scrollTo(s[0],s[1]);if(!Ui.small())cur.ta.focus({preventScroll:true});}
 function close(e=cur,force){
  if(!e)return;if(dirty(e)&&!force){show(e);return Ui.dialog({title:'Script Editor',body:h('p',{},'Save the changes to '+obj(e).name+'?'),buttons:[{label:'Yes',main:true,run:()=>{save();setTimeout(()=>close(e,true));}},{label:'No',run:()=>{setTimeout(()=>close(e,true));}},{label:'Cancel'}],focus:'button.main'});}
  const r=A().st.run.get(e.id);if(r?.rt?.debug)stopDebug(r);const k=list.indexOf(e);list.splice(k,1);if(cur===e){cur=null;$('se-text').replaceChildren();if(list.length)show(list[Math.min(k,list.length-1)]);else App.show('ws');}App.windows();App.save();
 }
 const drop=id=>{const e=list.find(x=>x.id===id);if(e)close(e,true);};
 function save(e=cur){
  const ok=A().save(obj(e),{text:e.ta.value}),good=S.compile(e.ta.value,kind(e)).ok;e.saved=e.ta.value;App.changed();render();
  Ui.toast(good?obj(e).name+' saved to Server 1.'+(obj(e).kind==='func'?'':ok?' The new version is running.':''):obj(e).name+' is saved, but it has errors and does not run.',!good);if(!good){low='check';lowOn=true;check(true);}return good;
 }
 // ---- Text
 const lineAt=(e,pos)=>{const before=e.ta.value.slice(0,pos).split('\n');return [before.length,before[before.length-1].length+1];};
 const startOf=(e,line)=>e.ta.value.split('\n').slice(0,line-1).reduce((n,l)=>n+l.length+1,0);
 function typed(){cur.errors=null;paint();title();App.save();}
 // Types text the way a person would, so the browser's own Undo takes it back.
 function insert(text,from,to){const t=cur.ta;t.focus();if(from!==undefined)t.setSelectionRange(from,to);if(!document.execCommand('insertText',false,text)){t.setRangeText(text,t.selectionStart,t.selectionEnd,'end');typed();}caret();}
 function paint(){
  const text=cur.ta.value,rows=text.split('\n'),spans=S.paint(text),d=dbg(),at=d?.paused?d.at:0,seen=cur.trace&&d&&!d.paused?run().lines:null,bad=new Map((cur.errors||[]).map(e=>[e.line,e.text]));
  const code=h('pre',{class:'paint','aria-hidden':'true'}),nums=h('div',{class:'nums','aria-hidden':'true'});let wide=20;
  rows.forEach((r,k)=>{const n=k+1,line=h('div',{class:'ln'+(n===at?' at':'')+(seen?.has(n)?' seen':'')+(bad.has(n)?' bad':'')+(cur.found?.line===n?' found':'')});let pos=0;for(const [a,len,c]of spans[k]||[]){if(a>pos)line.append(r.slice(pos,a));line.append(h('span',{class:'s-'+c},r.slice(a,a+len)));pos=a+len;}line.append(r.slice(pos)||(pos?'':' '));code.append(line);nums.append(h('div',{class:(n===at?'at':'')+(bad.has(n)?' bad':''),title:bad.get(n)},n));wide=Math.max(wide,r.length);});
  const box=$('se-text');box.style.width='max(100%, calc('+(wide+4)+'ch + '+(String(rows.length).length+3)+'ch))';box.style.height='max(100%, '+(rows.length*ROW+60)+'px)';
  if(box.lastChild!==cur.ta)box.replaceChildren(nums,code,cur.ta);else{box.children[0].replaceWith(nums);box.children[1].replaceWith(code);}
 }
 function caret(){if(!cur)return;const [l,c]=lineAt(cur,cur.ta.selectionStart);$('se-ln').textContent='Ln '+l;$('se-col').textContent='Col '+c;}
 function goTo(line,col=1,len=0){const p=startOf(cur,line)+col-1;cur.ta.focus({preventScroll:true});cur.ta.setSelectionRange(p,p+len);toLine(line);caret();}
 const toLine=line=>{const s=$('se-scroll'),y=(line-1)*ROW;if(y<s.scrollTop+ROW||y>s.scrollTop+s.clientHeight-ROW*3)s.scrollTop=Math.max(0,y-s.clientHeight/3);};
 function keys(e){
  const t=cur.ta,mod=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
  if(!$('se-words').hidden){const all=[...$('se-words').children],n=all.findIndex(x=>x.classList.contains('on'));if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();all[n].classList.remove('on');const m=all[(n+(e.key==='ArrowDown'?1:-1)+all.length)%all.length];m.classList.add('on');m.scrollIntoView({block:'nearest'});return;}if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();return useWord(all[n].textContent);}if(e.key==='Escape'){e.preventDefault();e.stopPropagation();return hideWords();}}
  if(mod&&e.key===' '){e.preventDefault();return complete(true);}
  if(e.key==='Tab'&&!mod){e.preventDefault();const a=t.selectionStart,b=t.selectionEnd,from=t.value.lastIndexOf('\n',a-1)+1,part=t.value.slice(from,b);if(part.includes('\n')||e.shiftKey){const next=part.split('\n').map(l=>e.shiftKey?l.replace(/^ {1,2}/,''):'  '+l).join('\n');if(next!==part){insert(next,from,b);t.setSelectionRange(from,from+next.length);}}else insert('  ');return;}
  if(e.key==='Enter'&&!mod){e.preventDefault();const from=t.value.lastIndexOf('\n',t.selectionStart-1)+1,l=t.value.slice(from,t.selectionStart),pad=/^ */.exec(l)[0];insert('\n'+pad+(/\b(then|else|repeat)\s*$/i.test(l)||/^\s*(line|while|for|case)\b/i.test(l)?'  ':''));return;}
  if(mod&&k==='f'){e.preventDefault();find();}
 }
 // Word completion: Script words and the variables of this program.
 function complete(asked){
  const t=cur.ta,left=t.value.slice(0,t.selectionStart),row=left.slice(left.lastIndexOf('\n')+1),m=/[A-Za-z_]\w*$/.exec(row);if(/'/.test(row.replace(/"[^"]*"/g,''))||(!asked&&(!m||m[0].length<2))||t.selectionStart!==t.selectionEnd)return hideWords();
  const w=(m?.[0]||'').toLowerCase(),vars=[...S.compile(t.value,kind()).vars.values()].map(v=>v.name),all=[...new Set([...vars,...S.WORDS])].filter(x=>x.toLowerCase().startsWith(w)&&x.toLowerCase()!==w).slice(0,30);if(!all.length)return hideWords();
  word=m?.[0]||'';const box=$('se-words'),[l,c]=lineAt(cur,t.selectionStart),r=$('se-text').getBoundingClientRect(),cw=ch(),x=r.left+parseFloat(getComputedStyle(t).paddingLeft)+(c-1-word.length)*cw,y=r.top+l*ROW+4;
  box.replaceChildren(...all.map((v,k)=>h('div',{class:(k?'':'on')+(vars.includes(v)?' var':''),role:'option',onpointerdown:e=>{e.preventDefault();useWord(v);}},v)));box.hidden=false;box.style.left=Math.max(4,Math.min(x,innerWidth-box.offsetWidth-6))+'px';box.style.top=(y+box.offsetHeight>innerHeight?y-ROW-box.offsetHeight-6:y)+'px';
 }
 const ch=()=>{const n=h('span',{class:'code probe'},'0'.repeat(50));$('se-text').append(n);const w=n.getBoundingClientRect().width/50;n.remove();return w;};
 const hideWords=()=>{$('se-words').hidden=true;};
 function useWord(v){const p=cur.ta.selectionStart;hideWords();insert(v,p-word.length,p);}
 // ---- Check and Find
 function check(quiet){const c=S.compile(cur.ta.value,kind());cur.errors=c.errors;cur.warnings=c.warnings;cur.checked=true;low='check';lowOn=true;paint();lower();title();if(!quiet)Ui.toast(c.ok?'No errors'+(c.warnings.length?', '+c.warnings.length+(c.warnings.length>1?' warnings':' warning'):'')+'.':c.errors.length+(c.errors.length>1?' errors':' error')+'.',!c.ok);return c.ok;}
 function find(){
  const a=h('input',{type:'text',id:'f-a',value:cur.ta.value.slice(cur.ta.selectionStart,cur.ta.selectionEnd).split('\n')[0]||search}),b=h('input',{type:'text'});
  const next=()=>{const q=search=a.value;if(!q)return false;const t=cur.ta.value.toLowerCase(),from=cur.ta.selectionEnd;let p=t.indexOf(q.toLowerCase(),from);if(p<0)p=t.indexOf(q.toLowerCase());if(p<0){Ui.toast('“'+q+'” was not found.',true);return false;}const [l,c]=lineAt(cur,p);cur.ta.setSelectionRange(p,p+q.length);cur.found={line:l};paint();toLine(l);caret();$('se-found').textContent='Line '+l+', column '+c;return false;};
  Ui.dialog({title:'Find and Replace',body:[Ui.field('Find',a),Ui.field('Replace with',b),h('p',{id:'se-found',class:'dim',role:'status'})],done:()=>{if(cur){cur.found=null;paint();cur.ta.focus({preventScroll:true});}},buttons:[{label:'Find Next',main:true,run:next},{label:'Replace All',run:()=>{const q=a.value;if(!q)return false;const re=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),n=(cur.ta.value.match(re)||[]).length;if(!n){Ui.toast('“'+q+'” was not found.',true);return false;}const text=cur.ta.value.replace(re,()=>b.value);setTimeout(()=>{insert(text,0,cur.ta.value.length);Ui.toast(n+(n===1?' place':' places')+' changed.');});}},{label:'Close'}]});
 }
 // ---- Debugger. It works on the program that runs in the server, with its real bindings.
 function start(){
  if(kind()==='function')return Ui.toast('A function runs inside the program that calls it. Debug that program.',true);
  if(dbg()){stopDebug(run());return render();}
  if(!check(true))return Ui.toast('Fix the errors before you start the debugger.',true);if(dirty(cur))save();
  const x=obj();if(x.on===false)return Ui.toast(x.name+' is disabled. Enable it in its properties.',true);A().load(x,false);const r=run();r.rt.debug={paused:true,steps:0,at:0};r.lines=new Set();let seen=-1;r.trace=l=>{if(r.cycles!==seen){seen=r.cycles;r.lines=new Set();}r.lines.add(l);};r.stopped=l=>{r.rt.debug.at=l;Ui.toast('Stopped at line '+l+'.');render();};
  low='local';lowOn=true;step();render();
 }
 function stopDebug(r){r.rt.debug=null;r.trace=r.stopped=undefined;r.lines=null;}
 function step(){
  const d=dbg();if(!d)return start();const r=run();d.paused=true;const before=r.rt.scans+'|'+r.rt.section;
  for(let n=0;n<4;n++){d.steps=1;A().runNow(cur.id);if(['Halted','Idle','Waiting'].includes(r.rt.status)||!d.steps)break;}
  d.steps=0;if(r.rt.status==='Waiting')Ui.toast('Waiting for '+Math.ceil((r.rt.until-A().st.clock)/1000)+' s more.');else if(r.rt.status==='Idle')Ui.toast('The program has reached its end.');else if(r.rt.status==='Halted')Ui.toast('Halted: '+r.rt.error+'.',true);else if(d.at)toLine(d.at);
  if(before!==r.rt.scans+'|'+r.rt.section)props();paint();refresh();
 }
 function go(){const d=dbg();if(!d)return start();d.paused=!d.paused;d.steps=0;if(d.paused)step();render();}
 // ---- Panes
 const live=(k,p)=>h('span',{class:'live','data-se':k,'data-p':p});
 function lower(){
  const box=$('se-lower'),c=S.compile(cur.ta.value,kind()),x=obj(),tabs=[['check','Check'],['vars','Binding Variables'],...(kind()==='program'?[['local','Local Variables']]:[])];if(!tabs.some(t=>t[0]===low))low='check';
  $('se-ltabs').replaceChildren(...tabs.map(([k,l])=>h('button',{type:'button',role:'tab','aria-selected':String(k===low),'aria-controls':'se-lower',tabindex:k===low?'0':'-1',onclick:()=>{low=k;lower();App.save();},onkeydown:arrows},l)));
  const table=(heads,rows,empty)=>h('table',{class:'grid'},h('thead',{},h('tr',{},heads.map(t=>h('th',{scope:'col'},t)))),h('tbody',{},rows.length?rows:h('tr',{},h('td',{colspan:heads.length,class:'dim'},empty)))),word={N:'Numeric',S:'String',D:'DateTime',F:'Function',A:'Argument'};
  if(low==='check'){const all=[...(cur.errors||[]).map(e=>['Error',e]),...(cur.errors?cur.warnings||[]:[]).map(e=>['Warning',e])];box.replaceChildren(table(['Kind','Description','Line','Col'],all.map(([k,e])=>h('tr',{class:k},h('td',{},k),h('td',{},h('button',{type:'button',class:'plain',onclick:()=>goTo(e.line,e.col,e.len)},e.text)),h('td',{class:'num'},e.line),h('td',{class:'num'},e.col))),cur.errors?'No errors found.':'Press Check to look for errors.'));}
  else if(low==='vars'){const rows=[...c.vars.entries()].filter(([,v])=>v.qual||v.type==='F');box.replaceChildren(table(['Name','Value','Type','Unit','Initial Value','Binding'],rows.map(([k,v])=>{const b=x.binds[k];return h('tr',{},h('td',{},v.name),h('td',{},v.type==='F'?'':v.qual!=='Output'&&!b?h('button',{type:'button',class:'plain',title:'Change value',onclick:()=>setVar(k,v)},live('var',k)):live('var',k)),h('td',{},(v.qual?word[v.type]+' '+v.qual:word[v.type])),h('td',{},b?A().unitOf(b):''),h('td',{},v.type==='N'&&v.qual!=='Input'&&kind()==='program'?h('input',{type:'text',class:'cell',inputmode:'decimal',value:x.initial?.[k]??'','aria-label':'Initial value of '+v.name,onchange:e=>{const s=e.target.value.trim();if(s!==''&&!Number.isFinite(+s)){e.target.value=x.initial?.[k]??'';return Ui.toast('Type a number.',true);}x.initial??={};if(s==='')delete x.initial[k];else x.initial[k]=+s;App.changed();}}):''),h('td',{},h('button',{type:'button',class:'plain'+(b?'':' dim'),onclick:()=>App.bind(x.id)},b?A().label(b):'Not bound')));}),'Declare an Input, an Output, a Public variable or a Function to see it here.'));}
  else{const rows=[...c.vars.entries()].filter(([,v])=>v.type!=='F');box.replaceChildren(table(['Name','Value','Type'],rows.map(([k,v])=>h('tr',{},h('td',{},v.name+(v.size?'['+v.size+']':'')),h('td',{},live('var',k)),h('td',{},word[v.type]+(v.qual?' '+v.qual:'')))),'No variables.'));}
  refresh();
 }
 function setVar(k,v){const r=run();if(!r?.rt)return Ui.toast('The program is not running. Save it first.',true);const now=r.rt.vars.get(k);Ui.ask('Change Value',v.name,typeof now==='string'?now:P.show(now??0,'R',6),s=>{if(v.type!=='S'&&(s===''||!Number.isFinite(+s))){Ui.toast('Type a number.',true);return false;}r.rt.vars.set(k,v.type==='S'?s:+s);refresh();});}
 const arrows=e=>{const all=[...e.currentTarget.parentNode.children],k=all.indexOf(e.currentTarget)+({ArrowRight:1,ArrowLeft:-1}[e.key]||0),bar=e.currentTarget.parentNode;if(all[k]&&all[k]!==e.currentTarget){e.preventDefault();all[k].click();bar.querySelector('[aria-selected=true]')?.focus();}};
 function props(){
  const box=$('se-side'),x=obj();$('se-rtabs').replaceChildren(...[['props','Properties'],['library','Library'],['clip','Clipboard']].map(([k,l])=>h('button',{type:'button',role:'tab','aria-selected':String(k===right),'aria-controls':'se-side',tabindex:k===right?'0':'-1',onclick:()=>{right=k;props();App.save();},onkeydown:arrows},l)));
  if(right==='library'){box.replaceChildren(h('div',{class:'lib'},EboPrograms.LIBRARY.map(([g,items])=>h('details',{open:cur.lib?.has(g),ontoggle:e=>{cur.lib??=new Set();e.target.open?cur.lib.add(g):cur.lib.delete(g);}},h('summary',{},icon('folder'),g),items.map(([n,text,k])=>h('button',{type:'button',class:'plain litem',title:'Double-click to insert',ondblclick:()=>useLib(n,text,k),onclick:()=>{if(matchMedia('(pointer:coarse)').matches)useLib(n,text,k);},onkeydown:e=>{if(e.key==='Enter'){e.preventDefault();useLib(n,text,k);}}},icon(k==='function'?'func':k?'script':'file'),n))))),h('p',{class:'dim pad'},'Double-click to insert at the cursor.'));return;}
  if(right==='clip'){box.replaceChildren(h('div',{class:'lib'},clips.length?clips.map(t=>h('button',{type:'button',class:'plain clipitem',onclick:()=>insert(t)},t.length>160?t.slice(0,160)+'…':t)):h('p',{class:'dim pad'},'Text you copy or cut in the editor is kept here. Click it to insert it.')));return;}
  const tabs=[['basic','Basic'],['Input','Inputs'],['Output','Outputs'],['refs','References']];const inner=h('div',{class:'pbody'});
  box.replaceChildren(h('div',{class:'itabs',role:'tablist','aria-label':'Properties'},tabs.map(([k,l])=>h('button',{type:'button',role:'tab','aria-selected':String(k===ptab),tabindex:k===ptab?'0':'-1',onclick:()=>{ptab=k;props();},onkeydown:arrows},l))),inner);
  if(ptab==='basic'){
   inner.append(h('h4',{},'General Information'),h('dl',{class:'facts'},h('dt',{},'Name'),h('dd',{},x.name),h('dt',{},'Type'),h('dd',{},A().typeName(x)),h('dt',{},'Description'),h('dd',{},x.desc||'')));if(kind()==='function')return;
   inner.append(...[h('h4',{},'Status Information'),h('dl',{class:'facts',id:'se-facts'}),h('h4',{},'Configuration Settings'),Ui.check('Enabled',x.on!==false,v=>{x.on=v;App.changed();}),Ui.field('Task',Ui.pick(Ws.taskList(),x.task,v=>{x.task=v;A().st.order=null;App.changed();})),Ui.field('Execution precedence',h('input',{type:'text',inputmode:'numeric',value:x.prec,onchange:e=>{if(!/^\d{1,5}$/.test(e.target.value.trim())){e.target.value=x.prec;return Ui.toast('Execution precedence is a whole number.',true);}x.prec=+e.target.value;A().st.order=null;App.changed();}})),Ui.field('Flow type',Ui.pick([['Looping','Looping'],['Fallthru','Fallthru']],x.flow,v=>{x.flow=v;A().load(x);App.changed();render();})),x.flow==='Fallthru'?Ui.field('Trigger',Ui.pick([['','None, runs once'],...A().st.objs.filter(o=>['point','value','schedule'].includes(o.kind)&&A().type(o.id)==='B').map(o=>[o.id,A().path(o.id)])],x.trigger||'',v=>{if(v)x.trigger=v;else delete x.trigger;App.changed();}),'Turning on starts the program again.'):null,Ui.check('Apply initial value',!!x.apply,v=>{x.apply=v;App.changed();})].filter(Boolean));}
  else if(ptab==='refs'){const u=A().users([x.id]);inner.append(h('ul',{class:'refs'},u.length?u.map(o=>h('li',{},A().path(o.id))):h('li',{class:'dim'},'Nothing refers to this program.')));}
  else{const s=A().signals(x).filter(q=>q.dir===(ptab==='Input'?'in':'out'));inner.append(h('dl',{class:'facts'},s.length?s.flatMap(q=>[h('dt',{},q.name),h('dd',{},x.binds[q.key]?A().label(x.binds[q.key]):'Not bound')]):h('dt',{class:'dim'},'None')),h('button',{type:'button',onclick:()=>App.bind(x.id)},'Edit Bindings'));}
  refresh();
 }
 function useLib(n,text,k){if(k&&k!==kind())return Ui.toast(n+' belongs in a Script '+(k==='function'?'Function':'Program')+'.',true);if(k&&cur.ta.value.trim())return Ui.sure('Library','Replace the text of '+obj().name+' with “'+n+'”?','Replace',()=>setTimeout(()=>insert(text,0,cur.ta.value.length)));if(k)return insert(text,0,cur.ta.value.length);const l=cur.ta.value.slice(cur.ta.value.lastIndexOf('\n',cur.ta.selectionStart-1)+1,cur.ta.selectionStart),pad=/^ *$/.test(l)?l:'';insert(text.split('\n').join('\n'+pad));}
 function keepClip(t){const s=t.value.slice(t.selectionStart,t.selectionEnd);if(s.trim()){clips=[s,...clips.filter(c=>c!==s)].slice(0,12);if(right==='clip')props();}}
 // Script Bindings: the server's values. Taking one declares a variable for it and binds it.
 function bindings(){
  const box=$('se-binds');box.hidden=!binds;$('se-bstrip').setAttribute('aria-expanded',String(binds));if(!binds)return;const rows=[],walk=(x,level)=>{const kids=A().kids(x.id).filter(k=>['folder','module','iobus','point','value','schedule','func'].includes(k.kind));if(!kids.length&&['folder','module','iobus'].includes(x.kind))return;const can=['point','value','schedule','func'].includes(x.kind);rows.push(h(can?'button':'div',{type:can?'button':undefined,class:'trow l'+level+(can?' can':''),title:can?'Double-click to declare and bind':undefined,ondblclick:can?()=>declare(x):undefined,onclick:can?()=>{if(matchMedia('(pointer:coarse)').matches)declare(x);}:undefined,onkeydown:can?e=>{if(e.key==='Enter'){e.preventDefault();declare(x);}}:undefined},icon(Ws.iconOf(x)),h('span',{class:'tn'},x.name)));kids.forEach(k=>walk(k,Math.min(level+1,8)));};walk(A().get('server'),1);
  box.replaceChildren(h('div',{class:'phead'},h('h3',{},'Script Bindings')),h('div',{class:'btree'},rows),h('p',{class:'dim pad'},'Double-click a value to declare a variable that is bound to it.'));
 }
 function declare(o){
  const x=obj();let name=o.name.replace(/[^A-Za-z0-9_]+(.)?/g,(m,c)=>c?c.toUpperCase():'').replace(/^[^A-Za-z]+/,'')||'Value';const out=o.kind==='point'&&EboStation.POINTS[o.type].out,add=w=>{const c=S.compile(cur.ta.value,kind());let n=name,k=2;while(c.vars.has(n.toLowerCase())||S.SYS.includes(n.toLowerCase())||S.FN.includes(n.toLowerCase())||S.CONST.includes(n.toLowerCase()))n=name+k++;const text=cur.ta.value,rows=text.split('\n');let at=0;rows.forEach((r,q)=>{if(/^\s*(numeric|string|datetime|function|arg)\b/i.test(r)||(!at&&/^\s*'/.test(r)&&q===at))at=q+1;});const pos=startOf(cur,at+1),line=w+' '+n;if(pos>text.length)insert('\n'+line,text.length,text.length);else insert(line+'\n',pos,pos);x.binds[n.toLowerCase()]=o.id;App.changed();lower();props();};
  if(o.kind==='func')return add('Function');if(out)return add('Numeric Output');if(o.kind==='value')return Ui.dialog({title:'Declare '+o.name,body:h('p',{},'Does the program read this value or write it?'),buttons:[{label:'Input',main:true,run:()=>{setTimeout(()=>add('Numeric Input'));}},{label:'Output',run:()=>{setTimeout(()=>add('Numeric Output'));}},{label:'Cancel'}],focus:'button.main'});add('Numeric Input');
 }
 // ---- Ribbon
 function ribbon(){
  const d=dbg(),big=(ic,label,run,o={})=>h('button',{type:'button',class:'rb'+(o.on?' on':''),disabled:o.off,title:label+(o.key?' ('+o.key+')':''),'aria-pressed':o.on===undefined?undefined:String(o.on),onclick:run},icon(ic),h('span',{},label)),group=(n,...b)=>h('div',{class:'rgroup',role:'group','aria-label':n},h('div',{class:'rbtns'},b),h('div',{class:'rname'},n)),copy=cut=>{cur.ta.focus();document.execCommand(cut?'cut':'copy');};
  $('se-ribbon').replaceChildren(
   group('File',big('open','Open',e=>{const r=e.currentTarget.getBoundingClientRect(),all=A().st.objs.filter(x=>x.kind==='script'||x.kind==='func');Ui.menu(r.left,r.bottom,all.map(x=>({label:A().path(x.id),icon:x.kind,on:list.some(q=>q.id===x.id)||undefined,run:()=>open(x.id)})),e.currentTarget);}),big('save','Save',()=>save(),{key:'Ctrl+S',off:!dirty(cur)}),big('print','Print',()=>print())),
   group('Edit',big('cut','Cut',()=>copy(true)),big('copy','Copy',()=>copy()),big('paste','Paste',()=>navigator.clipboard?.readText?navigator.clipboard.readText().then(t=>insert(t)).catch(()=>clips[0]?insert(clips[0]):Ui.toast('Press Ctrl+V to paste.')):clips[0]&&insert(clips[0]))),
   group('View',big('window','Window',e=>{const r=e.currentTarget.getBoundingClientRect();Ui.menu(r.left,r.bottom,[{label:'Properties, Library and Clipboard',on:rightOn,run:()=>{rightOn=!rightOn;layout();}},{label:'Check and Variables',on:lowOn,run:()=>{lowOn=!lowOn;layout();}},{label:'Script Bindings',on:binds,run:()=>{binds=!binds;bindings();}}],e.currentTarget);}),big('refresh','Refresh Script Bindings',()=>{bindings();lower();props();Ui.toast('Bindings refreshed.');})),
   group('Build',big('check','Check',()=>check(),{key:'F7'})),
   group('Debug',big(d?'stopbug':'bug',d?'Stop':'Start',start,{key:d?'Shift+F5':'F5',off:kind()==='function'}),big('trace','Trace On',()=>{cur.trace=!cur.trace;render();},{on:!!cur.trace,off:kind()==='function'}),big('go',d&&!d.paused?'Pause':'Go',go,{key:'F5',off:!d}),big('step','Step',step,{key:'F10',off:!d})),
   group('Find',big('find','Find',find,{key:'Ctrl+F'})),group('Help',big('help','Help',()=>App.help(helpAt()),{key:'F1'})));
 }
 const helpAt=()=>{const [l]=lineAt(cur,cur.ta.selectionStart),row=cur.ta.value.split('\n')[l-1]||'';return dbg()?'se-debug':/\b(line|goto|ts|tm|th|td)\b/i.test(row)?'se-lines':/\b(numeric|string|datetime|input|output|public|arg|function)\b/i.test(row)?'se-vars':/\b(if|while|for|repeat|select)\b/i.test(row)?'se-words':'se';};
 const title=()=>{if(!cur)return;$('se-title').textContent=obj().name+' - Script Editor'+(dirty(cur)?' *':'');$('se-tabs').replaceChildren(...list.map((e,k)=>Ui.tab(obj(e).name+(dirty(e)?' *':''),obj(e).kind,e===cur,()=>show(e),()=>close(e),'se-tabs',k)));const b=$('se-ribbon').querySelector('.rb[title^="Save"]');if(b)b.disabled=!dirty(cur);App.windows();$('se-path').textContent=A().path(cur.id);};
 function layout(){$('win-se').classList.toggle('no-right',!rightOn);$('win-se').classList.toggle('no-low',!lowOn);App.save();}
 function render(){if(!cur)return;ribbon();title();paint();lower();props();bindings();layout();caret();status();}
 function status(){const d=dbg();$('se-ready').textContent=d?d.paused?'Debugging, paused':'Debugging, running':'Ready';}
 // Values that change while the program runs.
 function refresh(){
  if(!cur||App.win!=='se')return;const r=run(),t=r?.rt;
  for(const n of $('win-se').querySelectorAll('[data-se]')){const v=t?.vars.get(n.dataset.p),b=obj().binds[n.dataset.p],d=t&&r.code.vars.get(n.dataset.p),x=v===undefined?b&&d?.qual==='Input'?A().read(b):undefined:v,s=x===undefined||x===null?'':Array.isArray(x)?x.map(q=>typeof q==='number'?P.show(q,'R'):q).join(', '):typeof x==='string'?x:d?.type==='D'&&x?new Date(x).toLocaleString('en-US'):P.show(x,'R',4);if(n.textContent!==s)n.textContent=s;}
  const f=$('se-facts');if(f){const all=Ws.scriptFacts(obj()).filter(([k])=>!['Task','Execution precedence','Flow type'].includes(k)),s=JSON.stringify(all);if(f.dataset.sig!==s){f.dataset.sig=s;f.replaceChildren(...all.flatMap(([a,b])=>[h('dt',{},a),h('dd',{},b)]));}}
  if(cur.trace&&t?.debug&&!t.debug.paused){const s=[...(r.lines||[])].join();if(s!==cur.seen){cur.seen=s;paint();}}status();
 }
 function build(){
  $('win-se').append(h('div',{class:'wbar'},icon('script'),h('h2',{id:'se-title'}),h('button',{type:'button',class:'x','aria-label':'Close the Script Editor',title:'Close',onclick:()=>closeAll()},icon('close'))),h('div',{class:'rtab'},h('span',{},'Home')),h('div',{id:'se-ribbon',role:'toolbar','aria-label':'Home'}),
   h('div',{id:'se-main'},h('button',{type:'button',id:'se-bstrip','aria-expanded':'false','aria-controls':'se-binds',onclick:()=>{binds=!binds;bindings();}},h('span',{},'Script Bindings')),h('section',{id:'se-binds','aria-label':'Script Bindings',hidden:true}),
    h('div',{id:'se-center'},h('div',{id:'se-tabs',role:'tablist','aria-label':'Open scripts'}),h('div',{id:'se-scroll',tabindex:'-1'},h('div',{id:'se-text'})),h('div',{class:'split flat',id:'se-hsplit',role:'separator','aria-orientation':'horizontal','aria-label':'Resize the lower pane',tabindex:'0'}),h('section',{id:'se-bottom','aria-label':'Check and variables'},h('div',{id:'se-ltabs',role:'tablist','aria-label':'Lower panes'}),h('div',{id:'se-lower',role:'tabpanel',tabindex:'0'}))),
    h('div',{class:'split',id:'se-split',role:'separator','aria-orientation':'vertical','aria-label':'Resize the right pane',tabindex:'0'}),h('section',{id:'se-right','aria-label':'Properties, Library and Clipboard'},h('div',{id:'se-rtabs',role:'tablist','aria-label':'Right panes'}),h('div',{id:'se-side',role:'tabpanel',tabindex:'0'}))),
   h('div',{class:'sbar'},h('span',{id:'se-ready',role:'status'},'Ready'),h('span',{class:'cell grow',id:'se-path'}),h('span',{class:'cell',id:'se-ln'}),h('span',{class:'cell',id:'se-col'}),h('span',{class:'cell'},'Insert')),h('div',{id:'se-words',role:'listbox','aria-label':'Word completion',hidden:true}));
  Ui.splitter($('se-hsplit'),'--selow',{min:70,max:()=>innerHeight-340,sign:-1,down:true,done:d=>d&&App.save()});Ui.splitter($('se-split'),'--seright',{min:180,max:()=>innerWidth-420,sign:-1,done:d=>d&&App.save()});
  $('se-scroll').addEventListener('scroll',hideWords);$('se-scroll').addEventListener('pointerdown',e=>{if(e.target===$('se-scroll')||e.target.classList.contains('nums')){}});
  Ui.context($('se-scroll'),(x,y)=>{Ui.menu(x,y,[{label:'Cut',icon:'cut',key:'Ctrl+X',run:()=>{cur.ta.focus();document.execCommand('cut');}},{label:'Copy',icon:'copy',key:'Ctrl+C',run:()=>{cur.ta.focus();document.execCommand('copy');}},{label:'Paste',icon:'paste',key:'Ctrl+V',run:()=>navigator.clipboard?.readText?.().then(t=>insert(t)).catch(()=>clips[0]?insert(clips[0]):Ui.toast('Press Ctrl+V to paste.'))},{label:'Select All',key:'Ctrl+A',run:()=>{cur.ta.focus();cur.ta.select();}},'-',{label:'Comment Lines',run:()=>lines(true)},{label:'Uncomment Lines',run:()=>lines(false)},'-',{label:'Check',icon:'check',key:'F7',run:()=>check()},{label:'Find…',icon:'find',key:'Ctrl+F',run:find}],cur.ta);});
  addEventListener('keydown',e=>{if(App.win!=='se'||!cur||$('dialog').open)return;const mod=e.ctrlKey||e.metaKey,go2=f=>{e.preventDefault();f();};if(mod&&e.key.toLowerCase()==='s')return go2(()=>save());if(e.key==='F7')return go2(()=>check());if(e.key==='F10'&&!e.shiftKey)return go2(step);if(e.key==='F5'&&kind()==='program')return go2(()=>e.shiftKey?dbg()&&start():dbg()?go():start());});
 }
 const lines=on=>{const t=cur.ta,a=t.value.lastIndexOf('\n',t.selectionStart-1)+1;let b=t.value.indexOf('\n',t.selectionEnd);if(b<0)b=t.value.length;const next=t.value.slice(a,b).split('\n').map(l=>on?"'"+l:l.replace(/^(\s*)'/,'$1')).join('\n');insert(next,a,b);t.setSelectionRange(a,a+next.length);};
 function closeAll(){const e=list.find(dirty);if(e)return close(e);while(list.length)close(list[0],true);}
 const drafts=()=>list.map(e=>({id:e.id,text:dirty(e)?e.ta.value:undefined}));
 const state=()=>({low,right,rightOn,lowOn,cur:cur?.id});
 function restore(saved,s){low=['check','vars','local'].includes(s?.low)?s.low:'check';right=['props','library','clip'].includes(s?.right)?s.right:'props';rightOn=s?.rightOn!==false;lowOn=s?.lowOn!==false;const win=App.win;for(const d of saved||[]){const o=A().get(d?.id);if(o?.kind==='script'||o?.kind==='func'){App.quiet=true;open(o.id,typeof d.text==='string'?d.text.slice(0,200000):undefined);App.quiet=false;}}const c=list.find(e=>e.id===s?.cur);if(c)cur=c;return win;}
 return {build,open,show,close,closeAll,drop,render,refresh,drafts,state,restore,helpAt,check,get list(){return list;},get cur(){return cur;},renamed:()=>{if(cur){title();props();}}};
})();

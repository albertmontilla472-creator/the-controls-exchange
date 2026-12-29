// With the same match, a trainer or folder stands before a word and a single problem.
const Rank=Kinds.map(([kind])=>kind==='3D trainer'?0:/^(Folder|Page)/.test(kind)?1:kind==='BAS word'?2:/ in 3D$/.test(kind)?4:3);
// A short word has to stand at the beginning of a word: "rtu" is not in "virtual".
const Normal=normalizeControlsSearch,Matches=(text,term)=>term.length<4?text.split(/[^a-z0-9.]+/).some(word=>word.startsWith(term)):controlsTermMatches(text,term);
function start(){
 const box=document.querySelector('.site-find');if(!box)return;
 const field=box.querySelector('input'),list=box.querySelector('[role=listbox]'),open=box.querySelector('.find-open'),bar=box.closest('.brand-bar');let hits=[],active=-1,keys=null;
 const small=()=>getComputedStyle(open).display!=='none';
 const close=()=>{list.hidden=true;active=-1;field.setAttribute('aria-expanded','false');field.removeAttribute('aria-activedescendant');};
 const fold=on=>{bar.classList.toggle('is-finding',on);open.setAttribute('aria-expanded',on);if(on)field.focus();else close();};
 // Everything that is typed goes only into the address of the main page of this site, where the full search is.
 const all=()=>'index.html#search/'+encodeURIComponent(field.value.trim().slice(0,80));
 const find=words=>{const query=Normal(words),terms=query.split(' ').filter(Boolean);if(!terms.length)return [];keys??=Names.map(([name,,,also])=>{const own=Normal(name);return [own,own+' '+Normal(also||'')];});
  return Names.map((x,i)=>{const [own,every]=keys[i];if(!terms.every(term=>Matches(every,term)))return null;return [own===query?0:own.startsWith(query)?1:terms.every(term=>own.split(' ').includes(term))?2:terms.every(term=>own.includes(term))?3:5,x[1],own.length,x];}).filter(Boolean).sort((a,b)=>a[0]-b[0]||Rank[a[1]]-Rank[b[1]]||a[2]-b[2]).slice(0,7).map(hit=>hit[3]);};
 const mark=n=>{active=n;[...list.children].forEach((row,i)=>row.setAttribute('aria-selected',i===n));if(n<0)field.removeAttribute('aria-activedescendant');else{field.setAttribute('aria-activedescendant',list.children[n].id);list.children[n].scrollIntoView({block:'nearest'});}};
 const show=()=>{const words=field.value.trim();if(!words){close();list.replaceChildren();return;}const found=find(words);hits=[...found.map(([name,kind,to])=>[name,Kinds[kind][0],Kinds[kind][1]+to]),[(found.length?'Search':'No name fits. Search')+' all lessons for “'+words.slice(0,40)+'”','',all()]];
  list.replaceChildren(...hits.map(([name,kind,to],i)=>{const row=document.createElement('a');row.id='site-find-'+i;row.href=to;row.tabIndex=-1;row.setAttribute('role','option');row.setAttribute('aria-selected','false');const strong=document.createElement('strong');strong.textContent=name;row.append(strong);if(kind){const small=document.createElement('small');small.textContent=kind;row.append(small);}else row.className='find-all';return row;}));
  list.hidden=false;active=-1;field.setAttribute('aria-expanded','true');field.removeAttribute('aria-activedescendant');};
 field.addEventListener('input',show);field.addEventListener('focus',()=>{if(field.value.trim())show();});
 field.addEventListener('keydown',event=>{
  if(event.key==='ArrowDown'||event.key==='ArrowUp'){if(list.hidden)show();if(list.hidden)return;event.preventDefault();const n=list.children.length;mark(event.key==='ArrowDown'?(active+1)%n:(active<=0?n:active)-1);}
  else if(event.key==='Enter'&&field.value.trim()){event.preventDefault();location.href=active>=0?list.children[active].href:all();}
  else if(event.key==='Escape'){event.preventDefault();if(!list.hidden)close();else if(small()){fold(false);open.focus();}else field.value='';}
 });
 list.addEventListener('mousedown',event=>event.preventDefault());
 list.addEventListener('click',event=>{if(event.target.closest('a')&&!event.ctrlKey&&!event.metaKey){close();if(small())fold(false);}});
 box.addEventListener('focusout',event=>{if(!box.contains(event.relatedTarget))close();});
 open.addEventListener('click',()=>fold(!bar.classList.contains('is-finding')));
 addEventListener('keydown',event=>{if(event.key!=='/'||event.ctrlKey||event.metaKey||event.altKey||event.defaultPrevented||event.target.closest?.('input,textarea,select,[contenteditable],dialog'))return;event.preventDefault();if(small())fold(true);field.focus();field.select();});
}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',start);else start();

// One field for everything: a word filters the list, and a point name is read piece by piece. Nothing is saved or sent.
const $=id=>document.getElementById('words-'+id),ask=$('ask'),list=$('list'),group=$('group'),plain=text=>text.toLowerCase().replace(/[^a-z0-9]/g,'');
const words=[...list.querySelectorAll('.word')].map(node=>({node,group:node.dataset.group,keys:node.dataset.keys.split(' '),full:((node.querySelector('b')?.textContent||'')+(node.dataset.also?' '+node.dataset.also:'')).toLowerCase(),text:node.querySelector('p').textContent.replace(/\u00a0/g,' ').toLowerCase()}));
const byKey=new Map();for(const w of words)for(const key of w.keys)if(!byKey.has(key))byKey.set(key,w);
const wordOf=piece=>byKey.get(plain(piece.text))||(piece.id&&byKey.get(plain(piece.id)))||null,EXAMPLE='AHU1_SaTmpSp';
const make=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text)node.textContent=text;return node;};
function showReading(name,example){
 const r=Reader.read(name);$('for').textContent=example?'For example':'';$('for').hidden=!example;
 $('pieces').replaceChildren(...r.pieces.map(p=>{const w=p.known&&p.role!=='#'?wordOf(p):null,node=make(w?'a':'span','piece'+(p.known?'':' is-unknown'));if(w)node.href='#'+w.node.id;node.append(make('b','',p.text),make('i'),make('small','',p.known?p.name+(p.also?' or '+p.also:''):'name or place?'));return node;}));
 if($('sentence').textContent!==r.sentence)$('sentence').textContent=r.sentence;$('kind').textContent=r.kind;
 const place=$('place');place.hidden=!r.spot;if(!r.spot)return;
 const [id,part]=r.spot,s=SPOTS[id][part];for(const scene of place.querySelectorAll('.scene')){const on=scene.dataset.scene===id;scene.hidden=!on;if(!on)continue;
  const ring=scene.querySelector('.ring'),img=scene.querySelector('img'),ratio=img.width/img.height||2,w=Math.max(s.w,4)+1.4,h=Math.max(s.h,4*ratio)+1.4*ratio,x=Math.min(99-w,Math.max(1,s.x+s.w/2-w/2)),y=Math.min(98-h,Math.max(2,s.y+s.h/2-h/2));Object.assign(ring.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
  $('caption').textContent=scene.dataset.name+': '+s.name;$('open').href='index.html#'+scene.dataset.link+'/'+part;$('open').setAttribute('aria-label','Open the '+scene.dataset.name.toLowerCase()+' in 3D at this part: '+s.name);}
}
function look(){
 const typed=ask.value.trim(),low=typed.toLowerCase(),key=plain(typed),topic=group.value,r=typed?Reader.read(typed):null,exact=byKey.get(key),named=r&&r.known&&!r.pieces.every(p=>p.role==='#');
 // a single known word is a word, not a point name, unless the reader knows where it sits
 const reading=!typed||named&&(r.known-r.unknown*2>0||r.known>1);$('reading').hidden=!reading;if(reading)showReading(typed||EXAMPLE,!typed);
 let found;
 if(!key)found=words;else{
  const pieces=named&&r.pieces.filter(p=>p.role!=='#').length>1&&!exact?[...new Set(r.pieces.map(wordOf).filter(Boolean))]:[];
  const rank=w=>w.keys.includes(key)||w.full===low?0:w.keys.some(k=>k.startsWith(key))?1:w.full.startsWith(low)||key.length>3&&plain(w.full).startsWith(key)?2:low.length>2&&w.full.includes(' '+low)?3:key.length>3&&(' '+w.text).includes(' '+low)?4:9;
  const whole=words.filter(w=>rank(w)<4);found=/\s/.test(typed)&&whole.length?whole:pieces.length?pieces:words.filter(w=>rank(w)<9);
 }
 found=found.filter(w=>!topic||w.group===topic);const set=new Set(found);
 for(const w of words)w.node.hidden=!set.has(w);for(const section of list.querySelectorAll('.letter'))section.hidden=!section.querySelector('.word:not([hidden])');
 list.classList.toggle('is-filtered',!!key);$('title').textContent=!key&&!topic?words.length+' words':found.length===1?'1 word':found.length+' words';$('title').hidden=!found.length;$('none').hidden=!!found.length||!!named&&reading;
}
ask.addEventListener('input',look);group.addEventListener('change',look);
// The typed name goes into the history first, so that Back returns to it.
$('pieces').addEventListener('click',event=>{if(event.target.closest('a')&&ask.value.trim())history.replaceState(null,'','#name='+encodeURIComponent(ask.value.trim().slice(0,60)));});
document.querySelector('.try').addEventListener('click',event=>{const name=event.target.dataset?.try;if(name){ask.value=name;look();}});
// A link to a word, such as #cov, opens the whole list at that word. A link such as #name=ZN-T reads the name.
function go(){const hash=decodeURIComponent(location.hash.slice(1));if(hash.startsWith('name=')){ask.value=hash.slice(5,65);look();return;}if(hash&&words.some(w=>w.node.id===hash)&&(ask.value||group.value)){ask.value='';group.value='';look();}const node=hash&&document.getElementById(hash);if(node)node.scrollIntoView({block:node.matches('.word')?'center':'start'});}
addEventListener('hashchange',()=>{try{go();}catch{}});look();try{go();}catch{}

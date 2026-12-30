// Two brands side by side, one job in all brands, or a word looked up in all of them. Nothing is saved or sent.
const $=id=>document.getElementById('brands-'+id),know=$('know'),work=$('work'),ask=$('ask'),{brands,rows,cells,traps}=BRANDS;
const make=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text)node.textContent=text;return node;};
const brandOf=id=>brands.find(b=>b.id===id),plain=text=>text.toLowerCase().replace(/[^a-z0-9+]/g,'');
let job='';
function cell(brand,row){
 const td=make('td'),c=cells[brand][row];td.dataset.brand=brandOf(brand).name;
 if(!c){td.append(make('span','open','No public source found yet'));return td;}
 td.append(make('span','is',c.v));if(c.d)td.append(make('p','',c.d));
 if(!c.s){td.append(make('span','src','Source: '+c.t));return td;}
 const a=make('a','src','Source: '+c.t);a.href=c.s;a.target='_blank';a.rel='noopener noreferrer';a.append(make('span','sr-only',' (opens in a new tab)'));td.append(a);return td;
}
function head(names){const tr=make('tr');for(const name of names){const th=make('th','',name);th.scope='col';tr.append(th);}$('head').replaceChildren(tr);}
function draw(){
 const table=$('table'),[a,b]=[know.value,work.value];table.classList.toggle('is-list',!!job);$('pick').hidden=$('about').hidden=!!job;$('back').hidden=!job;
 if(job){
  const row=rows.find(r=>r.id===job);$('caption').textContent=row.name+' in every brand';$('caption').className='';head(['Brand','What it is called']);
  $('body').replaceChildren(...brands.map(x=>{const tr=make('tr'),th=make('th');th.scope='row';th.append(make('b','',x.name),x.maker);tr.append(th,cell(x.id,job));return tr;}));
 }else{
  $('caption').textContent=brandOf(a).name+' and '+brandOf(b).name;$('caption').className='sr-only';head(['The job',brandOf(a).name,brandOf(b).name]);
  $('body').replaceChildren(...rows.map(r=>{const tr=make('tr'),th=make('th'),more=make('button','job-all','In every brand');tr.id='row-'+r.id;th.scope='row';more.type='button';more.dataset.job=r.id;more.setAttribute('aria-label',r.name+' in every brand');th.append(make('b','',r.name),make('span','',r.ask),make('br'),more);
   const same=cells[a][r.id]&&cells[b][r.id]&&plain(cells[a][r.id].v)===plain(cells[b][r.id].v);tr.className=same?'is-same':'';tr.append(th,cell(a,r.id),cell(b,r.id));return tr;}));
  $('about').replaceChildren(...(a===b?[a]:[a,b]).map(id=>{const p=make('p');p.append(make('b','',brandOf(id).name+'. '),brandOf(id).note);return p;}));
 }
 const fit=job?[]:traps.filter(t=>a!==b&&(t.of===a||t.of===b)&&(!t.with||t.with.includes(t.of===a?b:a)));$('traps').hidden=!fit.length;$('trap-list').replaceChildren(...fit.map(t=>make('li','',t.text)));
}
const place=()=>job?'#'+job:'#'+know.value+'/'+work.value,note=()=>history.pushState(null,'',place());
for(const box of [know,work])box.addEventListener('change',()=>{draw();history.replaceState(null,'',place());});
$('swap').addEventListener('click',()=>{[know.value,work.value]=[work.value,know.value];$('swap').classList.toggle('is-turned');draw();history.replaceState(null,'',place());});
$('body').addEventListener('click',event=>{const id=event.target.dataset?.job;if(!id)return;job=id;draw();note();$('caption').focus({preventScroll:true});$('back').scrollIntoView({block:'start'});});
$('back').addEventListener('click',()=>{const from=job;job='';draw();note();const row=document.getElementById('row-'+from);row?.scrollIntoView({block:'center'});row?.querySelector('button').focus({preventScroll:true});});
function look(){
 const typed=plain(ask.value),hits=[];
 if(typed.length>1)for(const b of brands)for(const r of rows){const c=cells[b.id][r.id];if(!c)continue;const words=plain(c.v),rank=words===typed?0:words.startsWith(typed)?1:words.includes(typed)?2:plain(c.d||'').includes(typed)&&typed.length>3?3:9;if(rank<9)hits.push([rank,b,r,c]);}
 hits.sort((x,y)=>x[0]-y[0]);$('hits').replaceChildren(...hits.slice(0,12).map(([,b,r,c])=>{const li=make('li'),go=make('button','','Show it next to another brand');go.type='button';go.dataset.go=b.id+'/'+r.id;go.setAttribute('aria-label',c.v+' in '+b.name+': show it next to another brand');li.append(make('b','',c.v),make('span','',', '+b.name+': '+r.name.toLowerCase()+'. '),go);return li;}));
 $('said').textContent=typed.length<2?'':hits.length>12?'The first 12 of '+hits.length:hits.length?'':'No brand on this page uses that word.';
}
ask.addEventListener('input',look);
$('hits').addEventListener('click',event=>{const go=event.target.dataset?.go;if(!go)return;const [brand,row]=go.split('/');job='';if(work.value===brand)work.value=know.value;know.value=brand;if(work.value===brand)work.value=brands.find(b=>b.id!==brand).id;draw();note();const tr=document.getElementById('row-'+row);tr.scrollIntoView({block:'center'});tr.querySelector('button').focus({preventScroll:true});});
// #niagara/ebo opens two brands, #override opens one job in every brand, #find=EIKON looks a word up
function go(){
 const hash=decodeURIComponent(location.hash.slice(1)),[a,b]=hash.split('/');job='';
 if(hash.startsWith('find=')){ask.value=hash.slice(5,65);look();draw();ask.scrollIntoView({block:'center'});return;}
 if(rows.some(r=>r.id===hash))job=hash;else{if(brandOf(a))know.value=a;if(brandOf(b))work.value=b;if(brandOf(a)&&!b&&work.value===a)work.value=brands.find(x=>x.id!==a).id;}
 draw();
}
document.querySelector('.skip-link').addEventListener('click',event=>{event.preventDefault();const goal=document.querySelector(event.currentTarget.getAttribute('href'));goal.tabIndex=-1;goal.focus();goal.scrollIntoView();});
addEventListener('hashchange',()=>{try{go();}catch{}});addEventListener('popstate',()=>{try{go();}catch{}});try{go();}catch{draw();}

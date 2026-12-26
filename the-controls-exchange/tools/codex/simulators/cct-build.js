// Turns the short text of a library module into blocks and connections, and lays the drawing out in columns.
const CCTBuild=(()=>{
 const T=CCT.types,G=CCTEngine;
 // in A:f=70 deg F; B:b          Activity Inputs                  out X:f=0 %; Y:e<status>      Activity Outputs
 // a = gt(A, 5; Differential=2)  a block with its inputs          X <- a.Port                    a connection to an output
 //   | 1, *, !2 > 3              a row of the command table       d = hybrid<set>(Mode) "Name" { event: ... state Off: ... }
 function build(text,seed=1){
  let id=seed;const lines=text.split('\n').map(l=>l.replace(/\s+$/,'')).filter(l=>l.trim()&&!l.trim().startsWith('#')).map(l=>({ind:/^ */.exec(l)[0].length,s:l.trim()}));let at=0;
  const next=()=>'b'+id++;
  function edges(s,side){return s.split(/;\s*/).filter(Boolean).map(q=>{const m=/^(-)?(.+?):([fbe])(?:<(\w+)>)?(?:=([^ ]*)(?: (.*))?)?$/.exec(q.trim());if(!m)throw Error('Port: '+q);let [,hide,long,t,set,d,u]=m;if(t==='e'&&u){d+=' '+u;u='';}const [name,std]=long.split('~'),b={id:next(),t:side+t,name};if(std)b.std=std;if(set)b.s=set;if(u)b.u=u;if(d!==undefined){const S=set&&CCT.sets[set]?.[1],k=S?S.indexOf(d):-1;if(S&&k<0)throw Error(`State ${d} of ${name}`);b.d=t==='b'?d==='true':k>=0?k:+d;}if(hide)b.ex=false;return b;});}
  function body(scope,stop){// scope: {blocks,wires,names}. Reads lines up to the closing brace or a section label.
   for(;at<lines.length;at++){
    const {s}=lines[at];if(stop(s))return;let m;
    if((m=/^in (.+)$/.exec(s))){for(const b of edges(m[1],'in')){scope.edge.push(b);scope.names[b.name]=[b.id,'Present Value'];if(b.std&&!scope.names[b.std])scope.names[b.std]=[b.id,'Present Value'];scope.port[b.name]=b;}continue;}
    if((m=/^out (.+)$/.exec(s))){for(const b of edges(m[1],'out')){scope.edge.push(b);scope.outs[b.name]=b;if(b.std)scope.outs[b.std]=b;for(const n of [b.name,b.std])if(n&&!scope.names[n])scope.names[n]=[b.id,'Present Value'];}continue;}
    if((m=/^main (.+)$/.exec(s))){scope.main=m[1];continue;}
    if((m=/^\| (.+)$/.exec(s))){row(scope,scope.lastBlock,m[1]);continue;}
    if((m=/^expr (.+)$/.exec(s))){scope.lastBlock.p={...scope.lastBlock.p,expr:m[1]};continue;}
    if((m=/^(.+?) <- (.+)$/.exec(s))){const dot=m[1].indexOf('.'),far=dot>0&&!scope.outs[m[1]]&&scope.names[m[1].slice(0,dot)];if(far){const b=scope.blocks.find(x=>x.id===far[0]),port=m[1].slice(dot+1),p=G.insOf(b).find(p=>p.name===port);if(!p)throw Error('No input '+m[1]);if(!p.ex)(b.ex||={})[port]=true;wire(scope,m[2],[b.id,port],b);continue;}const o=m[1]==='State'&&scope.hybrid?{id:'State',t:'state'}:scope.outs[m[1]];if(!o)throw Error('No output '+m[1]);wire(scope,m[2],[o.id,m[1]==='State'&&scope.hybrid?'State':'Input'],o);continue;}
    if((m=/^(\w+) = (hybrid<(\w+)>|activity)(?:\((.*?)\))? "(.+?)" \{$/.exec(s))){nested(scope,m);continue;}
    if((m=/^(\w+) = (\w+)(?:<(\w+)>)?\((.*)\)(?: "(.+)")?$/.exec(s))){call(scope,m);continue;}
    throw Error('Line: '+s);
   }
  }
  function find(scope,a){a=a.trim();const n=scope.names[a];if(n)return n[1]?n:[n[0],G.mainOf(scope.blocks.find(b=>b.id===n[0])).name];const k=a.indexOf('.');if(k>0&&scope.names[a.slice(0,k)])return [scope.names[a.slice(0,k)][0],a.slice(k+1)];return null;}
  function lit(a,p){a=a.trim();if(p.t==='b'){if(a!=='true'&&a!=='false')throw Error(`Value ${a} for ${p.name}`);return a==='true';}if(p.t==='e'){const k=(CCT.sets[p.set]?.[1]||[]).indexOf(a);if(k>=0)return k;}if(!Number.isFinite(+a))throw Error(`Value ${a} for ${p.name}`);return +a;}
  function wire(scope,a,to,block){
   const want=to[1]==='Input'||to[1]==='State'?'':G.insOf(block).find(p=>p.name===to[1])?.set,f=want&&CCT.sets[want][1].includes(a.trim())?null:(to[1]==='Input'||to[1]==='State')&&CCT.sets[block.s||scope.set]?.[1].includes(a.trim())&&!scope.names[a.trim()]?null:find(scope,a);if(f){show(scope,f);scope.wires.push({id:'w'+id++,f,t:to});return;}
   if(T[block.t]?.edge||block.t==='state'){const t=block.t==='state'?'e':T[block.t].t,c={id:next(),t:'const'+t,v:{}},set=block.s||scope.set||'';if(set)c.sets={'Present Value':set};if(block.u)c.units={'Present Value':block.u};c.v['Present Value']=lit(a,{t,set,name:'constant'});scope.blocks.push(c);scope.wires.push({id:'w'+id++,f:[c.id,'Present Value'],t:to});return;}
   const p=G.insOf(block).find(p=>p.name===to[1]);if(!p)throw Error(`No input ${to[1]} on ${block.t}`);(block.v||={})[to[1]]=lit(a,p);
  }
  function show(scope,f){const b=scope.blocks.find(x=>x.id===f[0]),p=b&&!T[b.t].edge&&G.outsOf(b).find(p=>p.name===f[1]);if(b&&!T[b.t].edge&&!p)throw Error(`No output ${f[1]} on ${b.name||b.t}`);if(p&&!p.ex)(b.ex||={})[f[1]]=true;}
  const setOf=(scope,f)=>{const b=[...scope.edge,...scope.blocks].find(x=>x.id===f[0]);return b?G.outsOf(b).find(p=>p.name===f[1]):null;};
  function call(scope,[,ref,type,set,args,name]){
   const t=T[type];if(!t)throw Error('No block type '+type);const b={id:next(),t:type};if(name)b.name=name;scope.blocks.push(b);scope.names[ref]=[b.id,null];scope.lastBlock=b;
   if(set)for(const p of t.outs)if(p.t==='e'&&!p.set)(b.sets||={})[p.name]=set;
   const [pos,named]=[args.split(';')[0],args.split(';').slice(1)].map((x,k)=>k?x:x.split(',').map(a=>a.trim()).filter(Boolean)),exposed=()=>G.insOf(b).filter(p=>p.ex);
   const inputs=[];// [port, argument]
   if(t.mux){inputs.push(['Mode',pos[0]]);const map=[],src=find(scope,pos[0]),mode=src&&setOf(scope,src),states=mode?.t==='b'?['False','True']:CCT.sets[mode?.set]?.[1]||[];let n=0,other=0;for(const q of named){const k=q.indexOf('='),keys=q.slice(0,k).trim(),a=q.slice(k+1).trim();n++;if(n>2)b.n=n;inputs.push(['I'+n,a]);if(keys==='other')other=n;else for(const s of keys.split('|')){const j=states.indexOf(s.trim());if(j<0)throw Error(`State ${s} of ${pos[0]}`);map[j]=n;}}b.p={map:states.map((_,j)=>map[j]||0),other};if(set)for(const p of G.insOf(b))if(p.t==='e'&&/^I\d/.test(p.name))(b.sets||={})[p.name]=set;}
   else if(t.grow){pos.forEach((a,k)=>{if(k+1>t.grow.min)b.n=k+1;if(t.grow.mixed){const f=find(scope,a),q=f&&setOf(scope,f);if(q){const base=G.insOf(b).find(p=>p.name==='I'+(k+1));if(base.t!==q.t)(b.dt||={})['I'+(k+1)]=q.t;if(q.set)(b.sets||={})['I'+(k+1)]=q.set;}}inputs.push(['I'+(k+1),a]);});}
   else pos.forEach((a,k)=>{const p=exposed()[k];if(!p)throw Error(`Too many inputs on ${ref}`);inputs.push([p.name,a]);});
   if(!t.mux)for(const q of named){const k=q.indexOf('='),n=q.slice(0,k).trim(),a=q.slice(k+1).trim(),prop=t.props.find(p=>p.name===n)||(t.points&&/ Points$/.test(n)?{t:'a'}:null);if(prop){(b.p||={})[{'Input Points':'xs','Output Points':'ys'}[n]||n]=prop.t==='a'||prop.t==='l'?a.split('/').map(Number):lit(a,prop);continue;}inputs.push([n,a]);}
   for(const [port,a]of inputs){if(a==='-'||a===undefined)continue;const p=G.insOf(b).find(p=>p.name===port),f=p?.t==='e'&&CCT.sets[p.set]?.[1].includes(a)?null:find(scope,a),q=f&&setOf(scope,f);if(!p)throw Error(`No input ${port} on ${type}`);if(q&&q.t!==p.t)throw Error(`${ref}.${port} takes ${p.t}, ${a} is ${q.t}`);if(q?.set&&p.t==='e'&&!p.set)adopt(b,t,port,q.set);if(q?.unit&&p.t==='f'&&!p.unit)(b.units||={})[port]=q.unit;if(!p.ex)(b.ex||={})[port]=!!f;wire(scope,a,[b.id,port],b);}
   for(const p of G.outsOf(b))if(p.t==='f'&&!p.unit&&['Math','Statistical','Timing','Selection','Boolean'].includes(t.folder)&&p.name==='Present Value'){const u=Object.entries(b.units||{}).find(([k])=>k!=='Mode')?.[1];if(u&&!/exp|log|sqrt|power/.test(type))b.units[p.name]=u;}
  }
  function adopt(b,t,port,set){(b.sets||={})[port]=set;if(t.pass)for(const n of t.pass)b.sets[n]=set;if(t.pair)for(const n of ['Input 1','Input 2'])b.sets[n]=set;}
  function row(scope,b,s){// "Off | Hold, *, !Low > State": names of states, * for any, ! for not.
   const [left,out]=s.split('>').map(x=>x.trim()),cells=left.split(',').map(x=>x.trim()),ins=G.insOf(b),o=G.outsOf(b)[0],one=(c,k)=>{if(c==='*')return '*';const no=c[0]==='!',p=ins[k];if(!p)throw Error('Row: '+s);const v=p.t==='b'?({True:1,False:0})[no?c.slice(1):c]:(CCT.sets[p.set]?.[1]||[]).indexOf(no?c.slice(1):c);if(v===undefined||v<0)throw Error(`Row ${s}: ${c}`);return no?'!'+v:v;};
   (b.p||={}).rows||=[];b.p.rows.push({c:cells.map(one),o:o.t==='b'?out==='True':lit(out,o)});
  }
  function nested(scope,[,ref,kind,set,args,name]){
   const b=kind==='activity'?{id:next(),t:'activity',name,blocks:[],wires:[]}:{id:next(),t:'hybrid',name,s:set,io:[],event:{blocks:[],wires:[]},states:CCT.sets[set][1].map(()=>({blocks:[],wires:[]}))};
   scope.blocks.push(b);scope.names[ref]=[b.id,null];at++;const inside=read(b);if(lines[at]?.s!=='}')throw Error('Missing } for '+name);
   const over=Object.fromEntries((args||'').split(/[;,]/).filter(q=>q.includes('=')).map(q=>[q.slice(0,q.indexOf('=')).trim(),q.slice(q.indexOf('=')+1).trim()]));
   for(const e of inside.edge)if(G.edgeType(e)==='in'){const a=over[e.name]||e.name,f=find(scope,a);if(f){show(scope,f);scope.wires.push({id:'w'+id++,f,t:[b.id,e.name]});}else if(over[e.name])e.d=lit(a,{t:T[e.t].t,set:e.s,name:e.name});}
  }
  function read(b){
   const top={edge:[],outs:{},names:{},port:{}},done=()=>s=>s==='}'||/^(event|state .+):$/.test(s);
   const scope=(blocks,wires,more={})=>({...top,blocks,wires,names:{...top.names},...more});
   if(b.t==='activity'){const s=scope(b.blocks,b.wires);s.names=top.names;body(s,done());b.blocks.unshift(...top.edge);top.main=s.main;}
   else{const s0=scope([],[]);s0.names=top.names;body(s0,done());if(s0.blocks.length)throw Error('Blocks before event: in '+b.name);b.io.push(...top.edge);top.main=s0.main;
    while(at<lines.length&&lines[at].s!=='}'){const label=lines[at].s;at++;if(label==='event:'){body(scope(b.event.blocks,b.event.wires,{hybrid:true,set:b.s}),done());continue;}
     const names=/^state (.+):$/.exec(label)[1].split('|').map(x=>x.trim()),from=at;for(const n of names){const k=CCT.sets[b.s][1].indexOf(n);if(k<0)throw Error(`State ${n} of ${b.s}`);at=from;body(scope(b.states[k].blocks,b.states[k].wires),done());}}}
   if(top.main)b.def=top.main;return top;
  }
  const hyb=/^hybrid<(\w+)>(?: (\S+))?$/.exec(lines[0].s),b=hyb?{t:'hybrid',s:hyb[1],...(hyb[2]?{sn:hyb[2]}:{}),io:[],event:{blocks:[],wires:[]},states:CCT.sets[hyb[1]][1].map(()=>({blocks:[],wires:[]}))}:{t:'activity',blocks:[],wires:[]};if(hyb)at=1;
  read(b);if(at<lines.length)throw Error('Left over: '+lines[at].s);finish(b);return b;
 }
 // ---- Layout ----
 const SIZE={edgeW:175,edgeH:27,gap:104,w:126,head:20,pitch:17,tail:21,row:23};
 const isIn=b=>T[b.t]?.edge==='in'||T[b.t]?.point==='in',isOut=b=>T[b.t]?.edge==='out'||T[b.t]?.point==='out',isTag=b=>isIn(b)||isOut(b);
 const portsOf=b=>({i:G.insOf(b).filter(p=>p.ex),o:G.outsOf(b).filter(p=>p.ex)});
 function sizeOf(b){if(isTag(b))return [SIZE.edgeW,SIZE.edgeH];if(b.t==='text'){const l=(b.text||'').split('\n');return [Math.max(40,...l.map(x=>x.length*8.4)),l.length*20+6];}if(b.t==='state')return [SIZE.edgeW,SIZE.row*(1+(CCT.sets[b.s]?.[1].length||2))];const p=portsOf(b);return [SIZE.w,SIZE.head+Math.max(1,p.i.length,p.o.length)*SIZE.pitch+SIZE.tail];}
 // Columns by the longest way from the Activity Inputs. Inside a column, blocks sit as near as they can to the blocks they connect to.
 // pins: places that stay as they are, {id: [x, y]}.
 function layout(blocks,wires,pins){
  const by=new Map(blocks.map(b=>[b.id,b])),links=wires.filter(w=>by.has(w.f[0])&&by.has(w.t[0])),depth=new Map(),busy=new Set();
  const deep=id=>{if(depth.has(id))return depth.get(id);if(busy.has(id))return 0;busy.add(id);let d=0;for(const w of links)if(w.t[0]===id&&!isIn(by.get(w.f[0])))d=Math.max(d,deep(w.f[0])+1);busy.delete(id);depth.set(id,d);return d;};
  const work=blocks.filter(b=>!isIn(b)&&!isOut(b)),cols=[];for(const b of work)deep(b.id);
  // A block without sources sits right before its first user.
  for(const b of [...work].reverse())if(!links.some(w=>w.t[0]===b.id&&!isIn(by.get(w.f[0])))){const users=links.filter(w=>w.f[0]===b.id&&depth.has(w.t[0])).map(w=>depth.get(w.t[0]));if(users.length&&!links.some(w=>w.t[0]===b.id))depth.set(b.id,Math.max(0,Math.min(...users)-1));}
  for(const b of work)(cols[depth.get(b.id)]||=[]).push(b);const all=[blocks.filter(isIn),...cols.filter(Boolean),blocks.filter(isOut)].filter(c=>c.length),pos=new Map();
  const place=c=>{let y=20;for(const b of c){const [,h]=sizeOf(b);pos.set(b.id,y+h/2);y+=h+(isTag(b)?9:26);}};all.forEach(place);const stay=c=>pins&&pins[c[0].id];if(pins)for(const b of blocks)if(pins[b.id])pos.set(b.id,pins[b.id][1]+sizeOf(b)[1]/2);
  const mid=(b,left)=>{const l=links.filter(w=>(left?w.t[0]:w.f[0])===b.id).map(w=>pos.get(left?w.f[0]:w.t[0])).filter(v=>v!==undefined);return l.length?l.reduce((a,x)=>a+x,0)/l.length:pos.get(b.id);};
  for(let turn=0;turn<6;turn++){const left=turn%2===0;for(const c of left?all:[...all].reverse()){if(stay(c))continue;if(c===all[0]&&isIn(c[0])&&turn<5)continue;const key=new Map(c.map(b=>[b.id,mid(b,left)]));c.sort((a,b)=>key.get(a.id)-key.get(b.id));place(c);}}
  // Settle: move each block toward its partners without touching the neighbors.
  const top=new Map();for(const c of all)for(const b of c)top.set(b.id,pos.get(b.id)-sizeOf(b)[1]/2);
  for(let turn=0;turn<8;turn++)for(const c of all){if(stay(c))continue;const want=c.map(b=>{const l=links.filter(w=>w.f[0]===b.id||w.t[0]===b.id).map(w=>{const me=w.f[0]===b.id,o=by.get(me?w.t[0]:w.f[0]);return top.get(o.id)+dy(o,me?w.t[1]:w.f[1],me)-dy(b,me?w.f[1]:w.t[1],!me);});return l.length?l.reduce((a,x)=>a+x,0)/l.length:top.get(b.id);});let y=20;c.forEach((b,k)=>{const h=sizeOf(b)[1],after=c.slice(k+1).reduce((a,x)=>a+sizeOf(x)[1]+8,0);top.set(b.id,Math.max(y,want[k]));y=top.get(b.id)+h+(isTag(b)?9:26);});}
  if(!pins){const list=blocks.map(b=>[top.get(b.id),b]).sort((a,b)=>a[0]-b[0]);let end=list[0]?.[0]??0,cut=0;for(const [y,b]of list){if(y-end>44)cut+=y-end-44;end=Math.max(end,y+sizeOf(b)[1]);top.set(b.id,y-cut);}}
  const low=pins?24:Math.min(...blocks.map(b=>top.get(b.id)));let x=30;const room=c=>Math.max(...c.map(b=>sizeOf(b)[0]));all.forEach((c,k)=>{const w=room(c);for(const b of c){b.x=Math.round((x+(w-sizeOf(b)[0])/2)/6)*6;b.y=Math.round(top.get(b.id)-low+24);}const next=all[k+1]||[],n=links.filter(l=>c.some(b=>b.id===l.f[0])&&next.some(b=>b.id===l.t[0])).length;x+=w+SIZE.gap+Math.min(SIZE.gap*.7,n*7);});
  // Long connections become numbered marks, as in the tool.
  const col=new Map();all.forEach((c,k)=>c.forEach(b=>col.set(b.id,k)));for(const w of links){const far=col.get(w.t[0])-col.get(w.f[0]);delete w.hide;if(far>1||far<=0)w.hide=true;}
 }
 // Vertical place of a port inside its block. The side with fewer ports spreads over the height of the other side.
 function dy(b,port,input){if(isTag(b))return SIZE.edgeH/2;if(b.t==='state')return sizeOf(b)[1]/2;const p=portsOf(b),list=input?p.i:p.o,n=list.length,m=Math.max(1,p.i.length,p.o.length),k=Math.max(0,list.findIndex(q=>q.name===port));return SIZE.head+(n===m?(k+.5)*SIZE.pitch:m*SIZE.pitch*(k+1)/(n+1));}
 function finish(b){
  if(b.t==='activity'){layout(b.blocks,b.wires);b.blocks.filter(G.isBox).forEach(finish);}
  else if(b.t==='hybrid'){// Inputs on the left, the state table at the top right, outputs under it. The logic of each state sits between them.
   const ins=b.io.filter(isIn),outs=b.io.filter(isOut),table={id:'State',t:'state',s:b.s},pins={},low=24+sizeOf(table)[1]+34;ins.forEach((x,k)=>{x.x=30;x.y=24+k*36;pins[x.id]=[x.x,x.y];});outs.forEach((x,k)=>{x.y=low+k*36;pins[x.id]=[0,x.y];});pins.State=[0,24];let far=318;
   const parts=[[b.event.blocks,b.event.wires,true],...b.states.map(s=>[s.blocks,s.wires,false])];
   for(const [blocks,wires,ev]of parts){layout([...ins.map(x=>({...x})),...blocks,...(ev?[{...table}]:outs.map(x=>({...x})))],wires,pins);if(blocks.length){const dx=318-Math.min(...blocks.map(x=>x.x));for(const x of blocks){x.x+=dx;far=Math.max(far,x.x+sizeOf(x)[0]);}}blocks.filter(G.isBox).forEach(finish);}
   for(const x of outs)x.x=far+130;b.stateAt={x:far+130,y:24};}
 }
 return {build,layout,finish,sizeOf,portsOf,dy,isIn,isOut,isTag,SIZE};
})();

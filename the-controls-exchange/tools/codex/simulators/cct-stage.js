// The two staging blocks of the CCT simulator: the Multistage Controller (MSC 01 to MSC 12) and the sequencers.
(()=>{
 const two=n=>String(n).padStart(2,'0'),each=(n,f)=>Array.from({length:n},(_,k)=>f(k+1)).join(';'),fill=(n,v)=>Array(n).fill(v).join(',');
 const less=(a,b)=>{for(let k=0;k<Math.max(a.length,b.length);k++)if((a[k]??1e9)!==(b[k]??1e9))return (a[k]??1e9)<(b[k]??1e9);return false;};
 // ---- Multistage Controller ----
 function msc(b,io){
  const n=b.devices||CCT.types[b.t].devices,s=io.st,T=io.t,cap=io.list('Device Capacity',n,1),pulsable=io.list('Device Pulsable',n,1),firstOf=io.list('Device First Of',n,1);
  const on=[],run=[];for(let k=0;k<n;k++){on.push(io.v(`Device ${k+1} Enable`));run.push(io.v(`Device ${k+1} Runtime`));}
  if(!s.out)Object.assign(s,{out:Array(n).fill(false),mask:0,on:Array(n).fill(-1e9),off:Array(n).fill(-1e9),step:0,pulse:-1,pin:false});
  const lead=Array.from({length:n},(_,k)=>k);for(let k=0;k<n;k++)for(let j=1;j<firstOf[k]&&k+j<n;j++)if(lead[k]===k)lead[k+j]=k;
  const key=JSON.stringify([cap,firstOf,on]);if(s.key!==key){s.key=key;s.combos=new Map();for(let m=0;m<1<<n;m++){let good=true,c=0;for(let k=0;k<n&&good;k++)if(m>>k&1){if(!on[k]||!(m>>lead[k]&1))good=false;c+=cap[k];}if(good){c=Math.round(c*1000)/1000;s.combos.has(c)?s.combos.get(c).push(m):s.combos.set(c,[m]);}}s.list=[...s.combos.keys()].sort((a,b)=>a-b);s.step=Math.min(s.step,s.list.length-1);s.fresh=true;}
  const total=s.list[s.list.length-1],every=cap.reduce((a,x)=>a+x,0),stop=io.v('Instant Shutdown'),want=stop?0:CCT.clamp(io.v('Input'),0,100)/100*total,zone=io.v('Staging Hysteresis')/100*Math.min(...cap.filter((_,k)=>on[k]),every);
  if(s.list.length>50)io.mark('Inconsistent Inputs');
  const was=s.step;while(s.step<s.list.length-1&&want>=s.list[s.step+1]+(s.step+1===s.list.length-1?0:zone/2))s.step++;while(s.step>0&&want<s.list[s.step]-zone/2)s.step--;
  const turn=io.v('Rotate Now')&&!s.rot;s.rot=io.v('Rotate Now');if(stop)s.step=0;
  const base=s.list[s.step],next=s.list[s.step+1];
  if(s.step!==was||s.fresh||turn||s.gone){
   s.fresh=false;let best=null;for(const m of s.combos.get(base)){let change=0;const used=[];for(let k=0;k<n;k++){const x=!!(m>>k&1);if(x!==!!(s.mask>>k&1))change++;if(x)used.push(k);}
    // The device that pulses has to be off in this combination.
    let p=-1;if(next!==undefined)for(let k=0;k<n;k++)if(!(m>>k&1)&&on[k]&&pulsable[k]&&(lead[k]===k||m>>lead[k]&1)&&(cap[k]>=next-base-1e-9)&&(p<0||cap[k]<cap[p]||cap[k]===cap[p]&&run[k]<run[p]))p=k;
    const cand={m,p,rank:[turn?0:0,p<0?1e6:cap[p],turn?0:change,...used.map(k=>run[k]).sort((a,b)=>a-b),1e7,...used]};if(!best||less(cand.rank,best.rank))best=cand;}
   s.mask=best.m;if(s.pulse!==best.p){s.pulse=best.p;s.pt=T;s.pin=false;}
  }
  const p=s.pulse,vern=stop||next===undefined?(base>=total&&total>0?100:0):CCT.clamp((want-base)/(p<0?next-base:cap[p])*100,0,100),d=vern/100,minOn=io.v('Min On Time'),minOff=io.v('Min Off Time');
  // The pulse train: never shorter than the minimum times, and no longer than those times need.
  if(p>=0){if(d<=0)s.pin=false;else{const cyc=Math.max(minOn/d,minOff/Math.max(1e-6,1-d),4),onT=cyc*d,offT=cyc-onT;if(d>=.999)s.pin=true;else if(s.pt===undefined||!s.live){s.pin=true;s.pt=T;}else if(s.pin&&T-s.pt>=onT){s.pin=false;s.pt=T;}else if(!s.pin&&T-s.pt>=offT){s.pin=true;s.pt=T;}io.prop('On Pulse',onT);io.prop('Off Pulse',offT);}s.live=d>0;}else s.live=false;
  const invert=io.v('Invert Stage'),goal=[];for(let k=0;k<n;k++){let x=!!(s.mask>>k&1)||(k===p&&s.pin);if(invert&&lead[k]!==k)x=goal[lead[k]]&&!x;goal.push(x&&on[k]);}
  for(let k=0;k<n;k++){const x=goal[k],now=s.out[k];if(x===now)continue;const force=stop||!on[k]||turn;if(!force&&(x?T-s.off[k]<minOff:T-s.on[k]<minOn))continue;s.out[k]=x;(x?s.on:s.off)[k]=T;}
  s.gone=on.some((x,k)=>!x&&(s.mask>>k&1));
  const count=s.out.filter(Boolean).length;s.out.forEach((x,k)=>io.out(x?1:0,`Device ${k+1} Out`));io.out(count,'Active Stage Count');io.out(Math.max(...cap.map((c,k)=>on[k]?c:0))/every,'Max Capacity Fraction');io.out(vern,'Vernier');
  io.out(io.v('Percent Request Mode')===1?(count?Math.max(io.v('Input'),io.v('Min Percent Request')):0):io.v('Input'),'Percent Request');
  io.prop('Capacity List',s.list.join(', '));io.prop('Requested Capacity',want);io.prop('On Capacity',s.out.reduce((a,x,k)=>a+(x?cap[k]:0),0));io.prop('Pulsed Device',p<0?'None':'Device '+(p+1));io.prop('Percent Capacity Enabled',100*total/every);io.prop('Timer Status',s.out.map((x,k)=>x?T-s.on[k]<minOn:T-s.off[k]<minOff).map(x=>x?'True':'False').join(', '));
 }
 for(let n=1;n<=12;n++)CCT.add('msc'+two(n),'MSC '+two(n),'Multi-State Controller',`Input:f+=0 %;Process Variable:f+;Process Time Constant:f+=720 Seconds;PMAC Period:f+=24 Seconds;Control Band:f-=16;Min On Time:f+=240 Seconds;Min Off Time:f+=120 Seconds;Instant Shutdown:b+;Rotate Now:b-;Invert Stage:b-;Percent Request Mode:e<request>-;Min Percent Request:f-=1 %;Staging Hysteresis:f-=1 %;${each(n,k=>`Device ${k} Enable:b-=true`)};${each(n,k=>`Device ${k} Runtime:f-`)}`,`${each(n,k=>`Device ${k} Out:e<onoff>+`)};Percent Request:f+=0 %;Max Capacity Fraction:f+=1;Vernier:f-=0 %;Active Stage Count:f-`,msc,{devices:n,main:'Device 1 Out',props:`Device Capacity:a-=${fill(n,1)};Device Pulsable:l-=${fill(n,1)};Device First Of:a-=${fill(n,1)}`,model:true,long:'Multistage Controller'});
 // ---- Sequencer ----
 function seq(b,io){
  const n=CCT.stages(b),s=io.st,T=io.t,mode=io.p('Mode',0),pro=io.p('Proactive',false),stab=io.p('Stabilize Timing',false),inv=io.p('Invert Stages in Sets',false),firstOf=io.list('Device First Of',n,1),cap=io.list('Device Capacity',n,1),dif=io.list('Differential',n,1);
  const en=[],rt=[],ct=[];for(let k=0;k<n;k++){en.push(io.v(`Device ${k+1} Enable`));rt.push(io.v(`Device ${k+1} Runtime`));ct.push(io.v(`Device ${k+1} Start Count`));}
  if(!s.out)Object.assign(s,{out:Array(n).fill(false),on:Array(n).fill(-1e9),off:Array(n).fill(-1e9),stage:0,upAt:-1e9,downAt:-1e9,sets:null});
  while(s.out.length<n){s.out.push(false);s.on.push(-1e9);s.off.push(-1e9);}s.out.length=n;
  const x=io.v('Input'),stop=io.v('Instant Shutdown'),minOn=io.v('Min On Time'),minOff=io.v('Min Off Time'),dOn=io.v('Interstage On Delay'),dOff=io.v('Interstage Off Delay');
  // Sets: a leading device and the stages that follow it.
  const sets=[];for(let k=0;k<n;){const c=mode===4?n:Math.max(1,Math.min(n-k,firstOf[k]||1));sets.push(Array.from({length:c},(_,j)=>k+j));k+=c;}
  const rank=[...sets].sort((a,q)=>{const p=a[0],r=q[0];return mode===2?rt[p]-rt[r]||ct[p]-ct[r]||p-r:mode===3?ct[p]-ct[r]||rt[p]-rt[r]||p-r:p-r;});
  const live=set=>s.out[set[0]];
  if(mode===1){// First on, first off: a set that stops goes to the end of the line.
   const known=new Set(sets.map(q=>q[0]));s.line=(s.line||[]).filter(k=>known.has(k));for(const q of sets)if(!s.line.includes(q[0]))s.line.push(q[0]);rank.sort((a,q)=>s.line.indexOf(a[0])-s.line.indexOf(q[0]));}
  const actives=rank.filter(live),idle=rank.filter(q=>!live(q)&&en[q[0]]);
  const flow=mode===1?[...actives,...idle]:mode===0?rank.filter(q=>en[q[0]]):[...actives.sort((a,q)=>s.on[a[0]]-s.on[q[0]]||a[0]-q[0]),...idle];
  // Every step of the sequence is one more stage: set by set, stage by stage.
  const steps=[];for(const q of flow)for(const k of q)if(en[k])steps.push(k);
  let make=io.list('Make Limit',n,0),brk=io.list('Break Limit',n,0);const calcs=io.p('Calculate Make-Break Limits',true);
  if(calcs){const all=cap.reduce((a,c)=>a+c,0)||1;let sum=0;make=[];brk=[];const pct=k=>cap[k]/all*100;steps.forEach((k,j)=>{if(pro){make.push(sum);brk.push(sum-dif[k]);sum+=pct(k);}else{sum+=pct(k);make.push(sum);brk.push(sum-dif[k]);}});if(!pro)make=make.map((m,j)=>j===make.length-1?Math.min(m,100):m);}
  else if(pro){make=[-1,...make];brk=[-2,...brk];}
  const set=(k,v)=>{if(s.out[k]===v)return;s.out[k]=v;(v?s.on:s.off)[k]=T;};
  let state='Normal';
  if(stop){for(let k=0;k<n;k++)set(k,false);s.stage=0;s.done=0;s.upAt=-1e9;s.downAt=-1e9;s.line=s.line||[];state='Deactivated - Instant Shutdown';}
  else if(mode===4){// Binary code: the combination that fits, straight away, with one delay between changes.
   const all=cap.reduce((a,c)=>a+c,0),need=x/100*all;let best=0,sum=0;for(let m=0;m<1<<n;m++){let c=0,okay=true;for(let k=0;k<n;k++)if(m>>k&1){c+=cap[k];if(!en[k])okay=false;}if(okay&&c<=need+1e-9&&c>sum){sum=c;best=m;}}
   const now=s.out.reduce((m,v,k)=>m|(v?1<<k:0),0);if(best!==now&&T-Math.max(s.upAt,s.downAt)>=(best>now?dOn:dOff)&&s.out.every((v,k)=>{const w=!!(best>>k&1);return v===w||(w?T-s.off[k]>=minOff:T-s.on[k]>=minOn);})){for(let k=0;k<n;k++)set(k,!!(best>>k&1));s.upAt=s.downAt=T;}s.stage=s.out.filter(Boolean).length;s.rem=Math.max(0,x-sum/all*100);
  }else{
   for(let k=0;k<n;k++)if(!en[k]&&s.out[k])set(k,false);
   // Which stages are loaded now. With inverted sets the lead starts with the others on, and they drop out as the load grows.
   s.load=(s.load||[]).filter(k=>k<n&&en[k]);const loaded=s.load.length;
   const lims=j=>[make[Math.min(j,make.length-1)]??1e9,brk[Math.min(j,brk.length-1)]??-1e9];
   const up=loaded<steps.length&&x>=lims(loaded)[0]&&!(lims(loaded)[0]<=0&&!pro&&x<=0),down=loaded>0&&x<=lims(loaded-1)[1]&&!(pro&&loaded===1);
   s.wantUp=up?(s.wantUp??T):undefined;s.wantDown=down?(s.wantDown??T):undefined;
   const force=n=>{const v=io.v(n),was=s[n];s[n]=v;return v&&!was;},fu=force('Force Upstage'),fd=force('Force Downstage'),turn=force('Rotate Now');
   const next=()=>flow.flat().find(k=>en[k]&&!s.load.includes(k)),lastOf=()=>{if(mode===1){const q=flow.find(q=>s.load.includes(q[0]));return q&&[...q].reverse().find(k=>s.load.includes(k));}if(mode===2||mode===3){const qs=sets.filter(q=>s.load.includes(q[0])).sort((a,q)=>mode===2?rt[q[0]]-rt[a[0]]||ct[q[0]]-ct[a[0]]||q[0]-a[0]:ct[q[0]]-ct[a[0]]||rt[q[0]]-rt[a[0]]||q[0]-a[0]);const part=qs.find(q=>q.some(k=>s.load.includes(k))&&!q.every(k=>s.load.includes(k)||!en[k]));const q=part||qs[0];return q&&[...q].reverse().find(k=>s.load.includes(k));}return [...steps].reverse().find(k=>s.load.includes(k));};
   const waitUp=stab?T-(s.wantUp??T)>=dOn:T-s.upAt>=dOn,waitDown=stab?T-(s.wantDown??T)>=dOff:T-s.downAt>=dOff;
   if((up&&waitUp)||(fu&&loaded<steps.length)){const k=next();if(k!==undefined&&T-s.off[k]>=minOff){s.load.push(k);s.upAt=T;s.downAt=-1e9;s.wantUp=undefined;state='Staging Up';io.again();}}
   else if((down&&waitDown)||(fd&&loaded>0)){const k=lastOf();if(k!==undefined&&T-s.on[k]>=minOn){s.load.splice(s.load.indexOf(k),1);s.downAt=T;s.upAt=-1e9;s.wantDown=undefined;if(mode===1&&sets.some(q=>q[0]===k)){s.line=s.line.filter(q=>q!==k);s.line.push(k);}state='Staging Down';io.again();}}
   if(turn&&(mode===2||mode===3)&&loaded){const c=loaded;s.load=rank.flat().filter(k=>en[k]).slice(0,c);}
   for(const q of sets)q.forEach((k,j)=>{const me=s.load.includes(k);set(k,j&&inv?s.load.includes(q[0])&&!me:me);});
   s.stage=s.load.length;const top=loaded?lims(s.stage-1)[0]:0;s.rem=Math.max(0,x-Math.max(0,s.stage?lims(s.stage-1)[0]:0));const nextMake=s.stage<steps.length?lims(s.stage)[0]:100,base=Math.max(0,s.stage?lims(s.stage-1)[0]:0);s.ver=nextMake>base?CCT.clamp((x-base)/(nextMake-base)*100,0,100):x>0?100:0;s.next=next();s.prev=lastOf();
  }
  s.out.forEach((v,k)=>io.out(v?1:0,`Device ${k+1} Out`));io.out(s.stage,'Current Stage');io.out(s.rem||0,'Remaining');io.out(mode===4?0:s.ver||0,'Vernier');io.out(s.next===undefined?0:s.next+1,'Next Device to Start');io.out(s.prev===undefined?0:s.prev+1,'Next Device to Stop');io.prop('Operating State',state);io.prop('Sequence Order',flow.flat().map(k=>k+1).join(', '));if(calcs&&mode!==4){io.prop('Make Limit now',make.map(v=>+v.toFixed(1)).join(', '));io.prop('Break Limit now',brk.map(v=>+v.toFixed(1)).join(', '));}
 }
 const seqIns=n=>`Input:f+=0 %;Instant Shutdown:b+;Rotate Now:b-;Force Upstage:b-;Force Downstage:b-;Min On Time:f-=0 Seconds;Min Off Time:f-=0 Seconds;Interstage On Delay:f-=0 Seconds;Interstage Off Delay:f-=0 Seconds;${each(n,k=>`Device ${k} Enable:b-=true`)};${each(n,k=>`Device ${k} Runtime:f-`)};${each(n,k=>`Device ${k} Start Count:f-`)}`,seqOuts=n=>`${each(n,k=>`Device ${k} Out:e<onoff>+`)};Current Stage:f+;Vernier:f+=0 %;Remaining:f-=0 %;Next Device to Start:f-;Next Device to Stop:f-`;
 const seqProps=n=>`Mode:e<seqmode>-;Proactive:b-;Calculate Make-Break Limits:b-=true;Device Capacity:a-=${fill(n,1)};Differential:a-=${fill(n,1)};Make Limit:a-=${fill(n,0)};Break Limit:a-=${fill(n,0)};Device First Of:a-=${fill(n,1)};Invert Stages in Sets:b-;Stabilize Timing:b-`;
 CCT.stages=b=>CCT.types[b.t].devices||Math.max(1,Math.min(16,Math.round(b.p?.['Number Of Outputs']||4)));
 for(let n=1;n<=16;n++)CCT.add('seq'+two(n),'Sequencer '+two(n),'Sequencer',seqIns(n),seqOuts(n),seq,{devices:n,main:'Device 1 Out',props:seqProps(n)});
 CCT.add('gseq','Global Sequencer','Sequencer',seqIns(4),seqOuts(4),seq,{main:'Device 1 Out',props:'Number Of Outputs:f-=4;'+seqProps(4),shape:b=>[seqIns(CCT.stages(b)),seqOuts(CCT.stages(b))]});
})();

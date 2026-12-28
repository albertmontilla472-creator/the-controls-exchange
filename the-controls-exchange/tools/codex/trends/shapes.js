// The curves of the trend patterns. Every pattern has a healthy and a faulty run, both worked out here with small models of a coil, a room or a plant.
const Shapes=(()=>{
 const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v)),bump=(h,mid,wide)=>Math.exp(-(((h-mid)/wide)**2)),step=(h,at,wide=.05)=>1/(1+Math.exp(-(h-at)/wide));
 // the same "random" ripple on every visit, so the curves can be checked
 const ripple=(seed,n,size,slow=1)=>{let s=seed,v=0;return Array.from({length:n},()=>{s=s*16807%2147483647;v+=((s/2147483647-.5)*2*size*Math.sqrt(slow)-v)/slow;return v;});};
 const hours=(from,to,n)=>Array.from({length:n},(_,i)=>from+(to-from)*i/(n-1));
 // the hour of the highest value near a given hour
 const peak=(t,v,h,near=.12)=>t[t.reduce((best,x,i)=>Math.abs(x-h)<=near&&(best<0||v[i]>v[best])?i:best,-1)];
 // a PI loop on a coil: dead time, a slow sensor and a valve that needs 90 seconds for its way
 function loop({t,sp,coil,kp,ti,dead=25,tau=50,first=0,on=()=>true,rest=0,wound=0,start=null}){
  const dt=5,temp=[],valve=[],past=[];let x=start??sp,pos=first,sum=wound;const every=Math.round((t[1]-t[0])*3600/dt);
  t.forEach((h,i)=>{temp.push(x);valve.push(pos*100);for(let k=0;k<every;k++){const now=h+k*dt/3600,run=on(now);past.push(pos);const old=past.length>dead/dt?past[past.length-1-dead/dt]:first,goal=run?coil(old,now):rest;x+=(goal-x)*dt/(run?tau:900);
   const err=coil(1,now)<coil(0,now)?x-sp:sp-x;if(run){const want=kp*err+sum;if(want>=0&&want<=1||want>1&&err<0||want<0&&err>0)sum+=kp*err*dt/ti;const out=clamp(kp*err+sum);pos+=clamp(out-pos,-dt/90,dt/90);}else pos=clamp(wound?1:0);}});
  return {temp,valve};
 }
 const add=(list,...more)=>list.map((v,i)=>more.reduce((s,m)=>s+m[i],v)),flat=(n,v)=>Array(n).fill(v),line=(name,color,good,bad,more={})=>({name,color,good,bad:bad||good,...more});
 const pane=(unit,lo,hi,ticks,lines,more={})=>({unit,lo,hi,ticks,lines,...more});
 const MAKE={
  hunting(){const n=241,t=hours(10,12,n),coil=(p,h)=>76-34*p+4*step(h,10.4,.01),a=loop({t,sp:55,coil,kp:.02,ti:130,first:.62,wound:.62}),b=loop({t,sp:55,coil,kp:.062,ti:150,first:.6,wound:.6,dead:150,tau:130,start:57});
   return {t,mark:[0,peak(t,b.temp,10.9),'It never settles'],panes:[pane('°F',45,70,[45,50,55,60,65,70],[line('Supply air','a',add(a.temp,ripple(7,n,.25,3)),add(b.temp,ripple(7,n,.2,3))),line('Setpoint','s',flat(n,55))]),pane('%',0,100,[0,50,100],[line('Cooling valve','a',add(a.valve,ripple(9,n,1,3)),b.valve)])]};},
  overshoot(){const n=211,t=hours(6,7.75,n),coil=p=>60+54*p,on=h=>h>=6.5,a=loop({t,sp:75,coil,kp:.006,ti:220,on,rest:66,start:66}),b=loop({t,sp:75,coil,kp:.013,ti:420,on,rest:66,start:66,first:1,wound:1.9});
   return {t,mark:[0,peak(t,b.temp,6.75,.3),'Far past the setpoint'],panes:[pane('°F',60,120,[60,80,100,120],[line('Supply air','b',add(a.temp,ripple(5,n,.3,3)),add(b.temp,ripple(5,n,.3,3))),line('Setpoint','s',flat(n,75))]),pane('%',0,100,[0,50,100],[line('Heating valve','b',a.valve,b.valve)])]};},
  behind(){const n=169,t=hours(6,20,n),mix=t.map(h=>70+13*bump(h,15,4.2)),r=ripple(3,n,.35,3),run=cap=>{const need=mix.map(m=>clamp((m-55)/cap));return {temp:mix.map((m,i)=>m-cap*need[i]+r[i]),valve:need.map((v,i)=>clamp(v*100+(v<1?r[i]*3:0),0,100))};},a=run(34),b=run(18.5);
   return {t,mark:[0,14.6,'Valve fully open, still too warm'],panes:[pane('°F',50,70,[50,55,60,65,70],[line('Supply air','a',a.temp,b.temp),line('Setpoint','s',flat(n,55))]),pane('%',0,100,[0,50,100],[line('Cooling valve','a',a.valve,b.valve)])]};},
  leak(){const n=169,t=hours(8,16,n),mix=add(t.map(h=>57+3*bump(h,14,3)),ripple(11,n,.3,4)),r=ripple(12,n,.25,4);
   return {t,mark:[0,11.6,'11 °F warmer without heating'],panes:[pane('°F',50,80,[50,60,70,80],[line('Supply air','b',mix.map((m,i)=>m+1.5+r[i]),mix.map((m,i)=>m+11.4+r[i])),line('Mixed air','a',mix)]),pane('%',0,100,[0,50,100],[line('Heating valve','b',flat(n,0))])]};},
  stuck(){const n=201,t=hours(7,17,n),sp=t.map(h=>250+520*bump(h,13.4,2.6)),r=ripple(21,n,14,3);let sum=.35;const cmd=sp.map((s,i)=>{const err=(s-310)/800;sum=clamp(sum+err*.045);return clamp(err*.5+sum)*100;});
   return {t,mark:[0,13,'More is asked, nothing happens'],panes:[pane('cfm',0,900,[0,300,600,900],[line('Airflow','a',add(sp,r),r.map(v=>310+v*.6)),line('Airflow setpoint','s',sp)]),pane('%',0,100,[0,50,100],[line('Damper command','c',sp.map((s,i)=>18+s*.085+r[i]*.05),cmd)])]};},
  both(){const n=157,t=hours(5,18,n),out=t.map(h=>26+7*bump(h,14.5,4)),r=ripple(31,n,1.2,4),r2=ripple(33,n,.3,3),run=t.map(h=>step(h,6,.06)),drop=t.map(h=>1-.35*bump(h,14.5,4));
   return {t,mark:[1,11,'Both are open'],panes:[pane('°F',20,80,[20,40,60,80],[line('Supply air','b',run.map((s,i)=>66-(1-s)*3+r2[i]*s)),line('Outside air','c',out)]),pane('%',0,100,[0,50,100],[line('Heating valve','b',run.map((s,i)=>s*(26*drop[i]+r[i])),run.map((s,i)=>s*(56*drop[i]+r[i]))),line('Cooling valve','a',flat(n,0),run.map((s,i)=>s*(41+r[i]*.6)))])]};},
  economizer(){const n=181,t=hours(8,18,n),out=t.map(h=>47+9*bump(h,15,3.6)),ret=add(t.map(h=>73+1.2*bump(h,15,3)),ripple(41,n,.12,4)),r=ripple(43,n,.3,3),share=out.map((o,i)=>clamp((ret[i]-55)/(ret[i]-o),.2,1)),cmd=share.map(s=>s*100);
   return {t,mark:[0,12.6,'Hardly any outside air comes in',1],panes:[pane('°F',40,80,[40,50,60,70,80],[line('Return air','b',ret),line('Mixed air','a',share.map((s,i)=>ret[i]-s*(ret[i]-out[i])+r[i]),out.map((o,i)=>ret[i]-.14*(ret[i]-o)+r[i])),line('Outside air','c',out)]),pane('%',0,100,[0,50,100],[line('Outside air damper command','c',cmd,flat(n,100)),line('Cooling valve','a',share.map((s,i)=>s>=1?clamp((out[i]-55)*4+r[i],0,100):0),t.map((h,i)=>clamp(44+8*bump(h,15,3)+r[i]*3,0,100)))])]};},
  pressure(){const n=181,t=hours(5,20,n),load=t.map(h=>.25+.75*bump(h,14.5,4)),run=t.map(h=>step(h,6,.05)*(1-step(h,18,.05))),r=ripple(51,n,.018,3),r2=ripple(53,n,1.4,4);
   return {t,mark:[0,9,'The same all day'],panes:[pane('in. w.c.',0,2,[0,.5,1,1.5,2],[line('Duct pressure','a',run.map((s,i)=>s*(.55+.72*load[i]+r[i])),run.map((s,i)=>s*(1.5+r[i]))),line('Setpoint','s',run.map((s,i)=>s*(.55+.72*load[i])),run.map(s=>s*1.5))],{digits:2}),pane('%',0,100,[0,50,100],[line('Most open VAV damper','c',run.map((s,i)=>s*(84+r2[i])),run.map((s,i)=>s*(27+24*load[i]+r2[i]))),line('Average of all VAV dampers','b',run.map((s,i)=>s*(56+8*load[i]+r2[i]*.6)),run.map((s,i)=>s*(13+17*load[i]+r2[i]*.6)))])]};},
  night(){const n=289,t=hours(0,48,n),on=t.map(h=>h%24>=6&&h%24<18?1:0),r=ripple(61,n,.2,4);let x=65.5;const room=on.map((o,i)=>{const goal=o?71:60;x+=(goal-x)*(o?.11:.016);return x+r[i];});
   return {t,days:true,mark:[1,26,'Day temperature at 2 in the morning'],panes:[pane('Fan',0,1,[],[line('Supply fan','c',on,flat(n,1),{state:['Off','On']})],{low:true}),pane('°F',60,75,[60,65,70,75],[line('Room','b',room,add(t.map(h=>71+.5*Math.sin(h/24*6.283-2)),r))])]};},
  cycling(){const n=361,t=hours(6,8,n),dt=20,run=(band,heat,loss)=>{let x=150-band,on=1;const temp=[],state=[];t.forEach(()=>{temp.push(x);state.push(on);x+=(on?heat:-loss)*dt/60;if(x>150+band)on=0;else if(x<150-band)on=1;});return {temp,state};},a=run(9,.62,.9),b=run(2.4,1.7,1.5),r=ripple(71,n,.12,3);
   return {t,mark:[0,6.62,'9 starts in one hour'],panes:[pane('°F',130,170,[130,140,150,160,170],[line('Hot water supply','b',add(a.temp,r),add(b.temp,r)),line('Setpoint','s',flat(n,150))]),pane('Burner',0,1,[],[line('Burner','b',a.state,b.state,{state:['Off','On']})],{low:true})]};},
  delta(){const n=169,t=hours(8,18,n),load=t.map(h=>.45+.5*bump(h,14.8,3.4)),r=ripple(81,n,.15,4),sup=r.map(v=>44+v),speed=load.map((l,i)=>clamp(l*76+12+r[i]*4,0,100));
   return {t,mark:[0,13,'Only 4 °F between the two'],panes:[pane('°F',40,60,[40,45,50,55,60],[line('Chilled water return','b',load.map((l,i)=>54.2+1.8*l+r[i]),load.map((l,i)=>47.4+1.2*l+r[i])),line('Chilled water supply','a',sup)]),pane('%',0,100,[0,50,100],[line('Pump speed','c',speed,load.map((l,i)=>clamp(82+19*l+r[i]*4,0,100)))])]};},
  wire(){const n=241,t=hours(9,15,n),room=add(t.map(h=>71.5+.8*Math.sin(h*1.7)),ripple(91,n,.15,3)),off=t.map(h=>h>12.4||[10.35,10.9,11.05,11.5,11.62,11.95,12.1].some((a,k)=>h>=a&&h<a+[.04,.03,.08,.04,.03,.12,.05][k]));
   return {t,mark:[0,13.6,'No room is that cold'],panes:[pane('°F',-40,120,[-40,0,40,80,120],[line('Room','a',room,room.map((v,i)=>off[i]?-38:v),{sharp:true})])],tall:true};},
  offset(){const n=169,t=hours(7,19,n),out=t.map(h=>33+11*bump(h,15,3.8)),ret=add(t.map(h=>72.5+1.4*bump(h,15,3.5)),ripple(101,n,.12,4)),mix=out.map((o,i)=>ret[i]-.32*(ret[i]-o)),r=ripple(103,n,.3,3);
   return {t,mark:[0,11.2,'Warmer than both, not possible'],panes:[pane('°F',30,90,[30,45,60,75,90],[line('Mixed air','a',add(mix,r),mix.map((m,i)=>m+20.5+r[i])),line('Return air','b',ret),line('Outside air','c',out)])],tall:true};},
  slow(){const real=MAKE.hunting(),v=real.panes[0].lines[0].bad,n=v.length,t=real.t,pick=every=>{const idx=[];for(let i=0;i<n;i+=every)idx.push(i);return idx;},thin=every=>t.map((h,i)=>{const a=Math.floor(i/every)*every,b=Math.min(n-1,a+every);return b===a?v[a]:v[a]+(v[b]-v[a])*(i-a)/(b-a);});
   return {t,mark:[0,peak(t,v,10.9),'The swing is real',1],panes:[pane('°F',45,70,[45,50,55,60,65,70],[line('Supply air in the trend','a',thin(2),thin(30),{dots:[pick(2),pick(30)]}),line('What really happens','g',v)])],tall:true};},
  cov(){const n=241,t=hours(8,14,n),real=add(t.map(h=>70+3.2*bump(h,12.4,2)+.5*Math.sin(h*3.1)),ripple(111,n,.05,3)),steps=inc=>{let last=real[0];return real.map(v=>Math.abs(v-last)>=inc?last=v:last);};
   return {t,mark:[0,10.6,'Nothing between the steps'],panes:[pane('°F',68,76,[68,70,72,74,76],[line('Room in the trend','a',steps(.2),steps(1.6),{sharp:true}),line('What really happens','g',real)],{digits:1})],tall:true};},
  gap(){const n=289,t=hours(0,24,n),v=add(t.map(h=>70+3*bump(h,15,3.4)+.8*Math.sin(h*1.1)+.5*Math.sin(h*2.7)),ripple(121,n,.14,3)),a=t.findIndex(h=>h>=8.6),b=t.findIndex(h=>h>=13.9),all=t.map((_,i)=>i).filter(i=>i%3===0);
   return {t,mark:[0,11.2,'No samples here'],panes:[pane('°F',66,76,[66,68,70,72,74,76],[line('Room','a',v,v.map((x,i)=>i>a&&i<b?v[a]+(v[b]-v[a])*(i-a)/(b-a):x),{dots:[all,all.filter(i=>i<=a||i>=b)]})],{digits:1})],tall:true};}
 };
 const made={};
 return {ids:Object.keys(MAKE),of:id=>made[id]??=MAKE[id](),clamp};
})();

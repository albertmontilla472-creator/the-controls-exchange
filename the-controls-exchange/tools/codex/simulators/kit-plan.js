// What a schedule holds, and what it gives at any moment. The plan is saved as text inside the block:
// w: weekly events [day 0-6, start minute, finish minute, value], s: special events in order of priority, v: Default Output, from and to: Effective Period.
const KitPlan=(()=>{
 const DAY=864e5,MIN=6e4,cache=new Map(),num=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
 const fresh=t=>({w:[],s:[],v:t==='b'?0:null,from:null,to:null,clean:1});
 const value=(v,t)=>v===null?null:t==='s'?(typeof v==='string'?v.slice(0,80):null):Number.isFinite(v)?(t==='b'?(v?1:0):t==='e'?Math.trunc(v):v):null;
 const events=(list,t,day)=>(Array.isArray(list)?list:[]).slice(0,80).filter(e=>Array.isArray(e)).map(e=>day?[e[0],e[1],e[2],value(e[3],t)]:[e[0],e[1],value(e[2],t)]).filter(e=>{const [a,b]=day?[e[1],e[2]]:e;return (!day||num(e[0],0,6))&&num(a,0,1439)&&num(b,1,1440)&&a<b;});
 // Anything odd in an opened file is dropped, so the rest of the page can trust the plan.
 function read(text,t){
  const key=t+text;if(cache.has(key))return cache.get(key);let raw={};try{raw=JSON.parse(text||'{}')||{};}catch{raw={};}
  const p=fresh(t),day=v=>Number.isInteger(v)&&Math.abs(v)<1e5?v:null;p.w=events(raw.w,t,true).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if('v'in raw)p.v=value(raw.v,t);p.from=day(raw.from);p.to=day(raw.to);p.clean=raw.clean===0?0:1;
  p.s=(Array.isArray(raw.s)?raw.s:[]).slice(0,40).map(x=>{if(!x||typeof x!=='object')return null;const o={n:typeof x.n==='string'?x.n.slice(0,40):'Event',k:x.k,e:events(x.e,t)};if(x.k==='date')o.a=day(x.a);else if(x.k==='range'){o.a=day(x.a);o.b=day(x.b);}else if(x.k==='week'){o.wd=num(x.wd,0,6)?x.wd:null;o.nth=num(x.nth,1,6)?x.nth:null;o.m=num(x.m,0,11)?x.m:null;return o;}else return null;return o.a===null||o.b===null?null:o;}).filter(Boolean);
  if(cache.size>60)cache.clear();cache.set(key,p);return p;
 }
 const write=p=>JSON.stringify({w:p.w,s:p.s,v:p.v,...(p.from!==null?{from:p.from}:{}),...(p.to!==null?{to:p.to}:{}),clean:p.clean});
 const dayOf=ms=>Math.floor(ms/DAY),date=d=>new Date(d*DAY),covers=(x,d)=>{if(x.k==='date')return d===x.a;if(x.k==='range')return d>=x.a&&d<=x.b;const t=date(d),dom=t.getUTCDate(),last=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,0)).getUTCDate();return (x.wd===null||t.getUTCDay()===x.wd)&&(x.m===null||t.getUTCMonth()===x.m)&&(x.nth===null||(x.nth===6?dom>last-7:Math.ceil(dom/7)===x.nth));};
 const active=(p,d)=>(p.from===null||d>=p.from)&&(p.to===null||d<=p.to);
 // Special events come first, in their order, then the weekly schedule, then Default Output.
 function at(p,ms){
  const d=dayOf(ms),m=Math.floor((ms-d*DAY)/MIN);if(!active(p,d))return {v:p.v,from:'Default Output'};
  for(const x of p.s)if(covers(x,d))for(const [a,b,v]of x.e)if(m>=a&&m<b)return {v,from:'Special Event: '+x.n};
  const wd=date(d).getUTCDay();for(const [q,a,b,v]of p.w)if(q===wd&&m>=a&&m<b)return {v,from:'Week: '+KIT_DAYS[wd]};return {v:p.v,from:'Default Output'};
 }
 // Every moment of a day at which something may change.
 function edges(p,d){const wd=date(d).getUTCDay(),set=new Set([0]);for(const x of p.s)if(covers(x,d))for(const [a,b]of x.e){set.add(a);set.add(b);}for(const [q,a,b]of p.w)if(q===wd){set.add(a);set.add(b);}return [...set].filter(m=>m<1440).sort((a,b)=>a-b);}
 function next(p,ms){let now=at(p,ms).v;for(let d=dayOf(ms);d<dayOf(ms)+370;d++){if(!p.w.length&&!p.s.length&&p.from===null&&p.to===null)return null;for(const m of edges(p,d)){const t=d*DAY+m*MIN;if(t<=ms)continue;const v=at(p,t).v;if(v!==now)return {at:t,v};}}return null;}
 // What the Summary tab lists for one day.
 const summary=(p,d)=>edges(p,d).map(m=>({m,...at(p,d*DAY+m*MIN)})).filter((x,k,all)=>!k||x.v!==all[k-1].v||x.from!==all[k-1].from);
 return {read,write,at,next,fresh,covers,active,dayOf,date,summary,DAY,MIN};
})();
const KIT_DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

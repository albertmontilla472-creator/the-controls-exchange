// The project, the open program, unsaved text and the options of the PPCL simulator. Everything stays in the browser.
const PpclState=(()=>{
 const E=PpclEngine,L=PpclLang,P=PpclPrograms,KEY='controls-exchange-ppcl-sim-v1';
 // Default colors belong to the theme. Only colors that the visitor changes are kept.
 const COLORS=[['text','Default Text Color'],['off','Disabled Line Background Color'],['error','Error Text Color'],['key','Statement Text Color'],['point','Point Text Color'],['comment','Comment Text Color'],['line','Line Number Text Color'],['number','Number Text Color']];
 const OPT={view:'ppcl',views:['ppcl'],right:'io',help:'',nav:'points',shut:{},tree:true,left:'refs',size:14,colors:{},step:10,assist:true,wait:3,rate:5,speed:1,all:false,w1:196,w2:176,w3:158,w4:300,low:104};
 const S={sim:null,dev:'',prog:'',draft:null,point:'',on:true,opt:structuredClone(OPT),watch:new Set(),picked:new Set()};
 let timer=0,due=0,last='';
 const project=()=>S.sim.project,device=()=>S.sim.device(S.dev)||null,program=()=>device()?.programs.find(g=>g.name===S.prog)||null;
 function take(pr){S.sim=E.create(pr);S.dev='';S.prog='';S.draft=null;S.point='';S.watch=new Set();S.picked=new Set();}
 const all=()=>JSON.stringify({v:1,project:project(),dev:S.dev,prog:S.prog,draft:S.draft,opt:S.opt});
 // The running clock asks for a save all the time, so a pending save is not pushed back.
 function store(ms=260){const at=performance.now()+ms;if(timer&&due<=at)return;clearTimeout(timer);due=at;timer=setTimeout(now,ms);}
 // The clock and the values move all the time. That alone is no reason to write.
 const sleepy=t=>t.replace(/"clock":\d+(\.\d+)?/,'');
 function now(){clearTimeout(timer);timer=0;const t=all();if(sleepy(t)===sleepy(last))return;try{localStorage.setItem(KEY,t);last=t;}catch{Wb.toast('The browser has no room left to save. Export your program to a file.',true);}}
 function erase(){clearTimeout(timer);timer=0;take(P.blank());S.opt=structuredClone(OPT);first();try{localStorage.removeItem(KEY);}catch{}last=all();}
 const str=(v,n)=>typeof v==='string'?v.slice(0,n):'',num=(v,d=0)=>Number.isFinite(v)?v:d;
 // Reads a saved project again and leaves out what doesn't fit.
 function good(raw){
  if(!raw||typeof raw!=='object'||!Array.isArray(raw.devices)||!raw.devices.length)return null;const base=P.blank(),out={...base,clock:num(raw.clock,base.clock),battery:[0,50,100].includes(raw.battery)?raw.battery:100,link:raw.link!==false,failedNodes:Array.isArray(raw.failedNodes)?raw.failedNodes.filter(n=>Number.isInteger(n)&&n>0&&n<100):[],devices:[]};
  for(const d of raw.devices.slice(0,20)){
   const kind=d?.kind==='ptec'?'ptec':'panel',like=base.devices.find(x=>x.id===d?.id);if(!like&&!str(d?.id,30))continue;const dev={...(like||{}),id:str(d.id,30),kind,num:num(d.num,1),inst:num(d.inst,1),desc:str(d.desc,60),points:[],programs:[]};if(d.fln!==undefined)dev.fln=num(d.fln,1);if(d.failed)dev.failed=true;
   for(const p of Array.isArray(d.points)?d.points.slice(0,1500):[]){
    if(!E.TYPES[p?.type]||!str(p.name,30)||dev.points.some(q=>q.name===p.name))continue;const slots={};for(const [k,v]of Object.entries(p.slots||{}))if(+k>=1&&+k<=16&&Number.isFinite(v))slots[k]=v;
    const q={name:str(p.name,30),type:p.type,virt:!!p.virt,inst:num(p.inst,0),desc:str(p.desc,40),units:str(p.units,12),dec:Math.max(0,Math.min(6,num(p.dec,2))),def:num(p.def),slots,in:num(p.in),hand:Number.isFinite(p.hand)?p.hand:null,failed:!!p.failed,oos:!!p.oos,proof:['on','off'].includes(p.proof)?p.proof:'auto',alm:!!p.alm,tot:['Seconds','Minutes','Hours'].includes(p.tot)?p.tot:'None'};
    for(const k of ['almAt','hi','lo','dly','band','oosv','a','b'])if(Number.isFinite(p[k]))q[k]=p[k];for(const k of ['cnt2','almOff'])if(p[k])q[k]=true;if(Array.isArray(p.states)&&p.states.length>1)q.states=p.states.slice(0,20).map(x=>str(String(x),20));if(Array.isArray(p.addr))q.addr=p.addr.slice(0,3).map(x=>num(x));dev.points.push(E.newPoint(dev,q));
   }
   for(const g of Array.isArray(d.programs)?d.programs.slice(0,200):[]){
    if(!str(g?.name,30)||dev.programs.some(q=>q.name===g.name))continue;const lines=[],seen=new Set();for(const l of Array.isArray(g.lines)?g.lines.slice(0,5000):[])if(Number.isInteger(l?.n)&&l.n>0&&l.n<=32767&&!seen.has(l.n)&&typeof l.text==='string'){seen.add(l.n);lines.push({n:l.n,text:l.text.slice(0,240),on:l.on===true});}lines.sort((a,b)=>a.n-b.n);
    const q={name:str(g.name,30),priority:Number.isInteger(g.priority)&&g.priority>0&&g.priority<17?g.priority:16,lines};if(g.sample)q.sample=str(g.sample,200000);dev.programs.push(q);
   }
   out.devices.push(dev);
  }
  return out.devices[0]?.kind==='panel'?out:null;
 }
 // A new visitor starts with an empty program, ready to type in.
 function first(){const d=S.sim.panel();if(!d.programs.length){d.programs.push({name:'PROGRAM1',priority:16,lines:[]});S.sim.refresh();}S.dev=d.id;S.prog=d.programs[0].name;}
 function load(){
  let raw=null;try{raw=JSON.parse(localStorage.getItem(KEY));}catch{}
  let pr=null;try{pr=good(raw?.project);}catch{}
  take(pr||P.blank());if(pr){S.dev=S.sim.device(raw.dev)?raw.dev:'';S.prog=device()?.programs.some(g=>g.name===raw.prog)?raw.prog:'';if(S.prog&&typeof raw.draft==='string')S.draft=raw.draft.slice(0,400000);}else first();
  const o=raw?.opt;if(o&&typeof o==='object'){
   const one=(k,list)=>{if(list.includes(o[k]))S.opt[k]=o[k];},between=(k,a,b)=>{if(Number.isFinite(o[k])&&o[k]>=a&&o[k]<=b)S.opt[k]=o[k];};
   if(Array.isArray(o.views))S.opt.views=['ppcl','points','term'].filter(v=>o.views.includes(v));one('view',S.opt.views);if(!S.opt.views.includes(S.opt.view))S.opt.view=S.opt.views[0]||'';one('right',['io','examples','help']);one('nav',['points','create','']);one('left',['refs','cmds']);one('speed',[1,10,60]);for(const k of ['tree','assist','all'])if(typeof o[k]==='boolean')S.opt[k]=o[k];
   between('size',10,120);between('step',1,1000);between('wait',3,120);between('rate',1,120);between('w1',150,420);between('w2',130,360);between('w3',110,360);between('w4',250,700);between('low',50,400);S.opt.help=str(o.help,60);for(const [k]of COLORS)if(/^#[0-9a-f]{6}$/i.test(o.colors?.[k]||''))S.opt.colors[k]=o.colors[k];if(o.shut&&typeof o.shut==='object')for(const [k,v]of Object.entries(o.shut).slice(0,200))S.opt.shut[k]=!!v;
  }last=all();
 }
 return {S,KEY,OPT,COLORS,project,device,program,take,good,load,store,now,erase,first};
})();

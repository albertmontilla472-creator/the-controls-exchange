// The Function Block Editor's library: every block with its inputs, parameters and behavior.
// Signal types: B binary, I integer, R real. A on an input means "analog": integer or real.
// run(x) returns the output. x.i inputs, x.p parameters, x.s the block's own memory, x.dt seconds per cycle, x.first the first cycle, x.now the clock.
// `sure:false` marks what no openly published source confirms. The Help page says so for each of them.
const EboBlocks=(()=>{
 const r=Math.fround,clamp=(v,a,b)=>Math.min(Math.max(a,b),Math.max(Math.min(a,b),v)),on=v=>v?1:0;
 const P=(id,def,label,o={})=>({id,def,label,...o}),I=(id,t,label,o={})=>({id,t,label,...o}),FLAG=[[0,'0 No'],[1,'1 Yes']];
 const smooth=(x,v)=>{const T=x.p.TimeConst;if(x.first||!(T>0))x.s.v=v;else x.s.v+=(v-x.s.v)*x.dt/(T+x.dt);return r(x.s.v);};
 const day=x=>new Date(x.now);
 const T={};
 const add=(cat,type,name,def)=>{T[type]={type,cat,name,inputs:[],params:[],...def};};

 // ---- Connections: the program's inputs and outputs -------------------------
 add('Connections','BI','Binary Input',{ext:'in',out:'B',run:x=>on(x.ext)});
 add('Connections','BO','Binary Output',{ext:'out',out:'B',inputs:[I('in','B')],run:x=>on(x.i.in)});
 add('Connections','II','Integer Input',{ext:'in',out:'I',params:[P('Mode',0,'Mode',{note:'Kept with the block. Only 0 is simulated.'})],run:x=>Math.trunc(x.ext)});
 add('Connections','IO','Integer Output',{ext:'out',out:'I',inputs:[I('in','I')],run:x=>Math.trunc(x.i.in)});
 add('Connections','PI','Pulse Input',{ext:'in',out:'R',sure:false,run:x=>{const v=x.ext,was=x.s.n??v;x.s.n=v;return r(v<was?v:v-was);}});
 add('Connections','PO','Pulse Output',{ext:'out',out:'B',sure:false,inputs:[I('in','R')],run:x=>{const s=x.s;s.owed=Math.min((s.owed||0)+clamp(x.i.in,0,1)*x.dt,3600);if(s.owed>=x.dt*0.999){s.owed-=x.dt;return 1;}return 0;}});
 add('Connections','RI','Real Input',{ext:'in',out:'R',params:[P('TimeConst',0,'Filter time constant',{unit:'s',min:0})],run:x=>smooth(x,x.ext)});
 add('Connections','RO','Real Output',{ext:'out',out:'R',inputs:[I('in','R')],run:x=>r(x.i.in)});

 // ---- Signal sources -------------------------------------------------------
 for(const [k,n,f]of [['PVB','Binary value parameter',on],['PVI','Integer value parameter',Math.trunc],['PVR','Real value parameter',r]])add('Signal Sources',k,n,{pv:true,out:k[2],params:[P('InitValue',0,'Value after a restart')],run:x=>{if(x.s.v===undefined)x.s.v=f(x.p.InitValue);return x.s.v;}});
 add('Signal Sources','TSCHI','Time schedule input',{ext:'in',out:'I',run:x=>Math.trunc(x.ext)});
 add('System Variables','DATE','Day of the month',{out:'I',run:x=>day(x).getDate()});
 for(const [k,n,f]of [['HOUR','Hour, 0 to 23',d=>d.getHours()],['MINUTE','Minute, 0 to 59',d=>d.getMinutes()],['MONTH','Month, 1 to 12',d=>d.getMonth()+1],['SECOND','Second, 0 to 59',d=>d.getSeconds()]])add('System Variables',k,n,{out:'I',sure:false,run:x=>f(day(x))});
 add('System Variables','WDAY','Day of the week, Monday is 1',{out:'I',run:x=>day(x).getDay()||7});
 add('System Variables','NCYC','Program cycle number',{out:'I',run:x=>x.cycle});

 // ---- Logic ----------------------------------------------------------------
 add('Logical Functions','HYST','Binary hysteresis',{out:'B',inputs:[I('in','A')],params:[P('Activate',1,'Turns on at'),P('Deactivate',0,'Turns off at')],run:x=>{const v=x.i.in,a=x.p.Activate,d=x.p.Deactivate;if(x.s.v===undefined)x.s.v=0;if(a>=d){if(v>=a)x.s.v=1;else if(v<=d)x.s.v=0;}else if(v<=a)x.s.v=1;else if(v>=d)x.s.v=0;return x.s.v;}});
 add('Logical Functions','SR','Set-reset latch',{out:'B',inputs:[I('s','B','Set'),I('r','B','Reset')],params:[P('InitValue',0,'Value after a restart',{opts:FLAG})],run:x=>{if(x.s.v===undefined)x.s.v=on(x.p.InitValue);if(x.i.r)x.s.v=0;else if(x.i.s)x.s.v=1;return x.s.v;}});
 add('Logical Functions','TRIG','Trigger, one cycle on a change',{out:'B',inputs:[I('in','B')],params:[P('Mode',0,'Which change',{opts:[[0,'0 Off to on'],[1,'1 On to off'],[2,'2 Both']]})],run:x=>{const v=on(x.i.in),was=x.s.v??v;x.s.v=v;const up=v&&!was,down=!v&&was;return on(x.p.Mode===1?down:x.p.Mode===2?up||down:up);}});

 // ---- Non-linear -----------------------------------------------------------
 add('Non-linear Functions','CURVE','Curve from (x, y) points',{out:'R',inputs:[I('in','A')],params:[P('Points','0,0 100,100','Points',{text:true})],check:p=>curve(p.Points).error,run:x=>{const {pts}=curve(x.p.Points);if(!pts.length)return 0;const v=x.i.in;if(v<=pts[0][0])return r(pts[0][1]);for(let k=1;k<pts.length;k++)if(v<=pts[k][0]){const [a,b]=pts[k-1],[c,d]=pts[k];return r(b+(d-b)*(v-a)/(c-a));}return r(pts[pts.length-1][1]);}});
 add('Non-linear Functions','MAX','Higher of two values',{out:'num',inputs:[I('a','A'),I('b','A')],run:x=>Math.max(x.i.a,x.i.b)});
 add('Non-linear Functions','MIN','Lower of two values',{out:'num',inputs:[I('a','A'),I('b','A')],run:x=>Math.min(x.i.a,x.i.b)});
 for(const [k,n,t]of [['SHB','Sample and hold, binary','B'],['SHI','Sample and hold, integer','I'],['SHR','Sample and hold, real','R']])add('Non-linear Functions',k,n,{out:t,sure:k==='SHR',inputs:[I(t==='B'?'d':'D',t==='R'?'A':t,'Value to sample'),I('c','B','Control: 1 samples, 0 holds')],params:[P('InitValue',0,'Value after a restart')],run:x=>{if(x.s.v===undefined)x.s.v=x.p.InitValue;if(x.i.c)x.s.v=x.i[t==='B'?'d':'D'];return t==='R'?r(x.s.v):x.s.v;}});

 // ---- Delays ---------------------------------------------------------------
 add('Delay Blocks','DELAY','Delay on and off',{out:'B',inputs:[I('in','B')],params:[P('DelayOn',0,'Seconds before it turns on',{unit:'s',min:0}),P('DelayOff',0,'Seconds before it turns off',{unit:'s',min:0})],run:x=>{const v=on(x.i.in),s=x.s;if(s.v===undefined){s.v=0;s.t=0;}if(v===s.v){s.t=0;return s.v;}const wait=v?x.p.DelayOn:x.p.DelayOff;if(s.t>=wait-1e-6){s.v=v;s.t=0;}else s.t+=x.dt;return s.v;}});
 for(const [k,n,t]of [['DELB','One-cycle delay, binary','B'],['DELI','One-cycle delay, integer','I'],['DELR','One-cycle delay, real','R']])add('Delay Blocks',k,n,{out:t,unit:true,inputs:[I('in',t)],run:x=>x.s.v??0});

 // ---- Accumulators ---------------------------------------------------------
 const PORTS=()=>[I('i','R','Amount to add'),I('rs','B','Reset'),I('rv','R','Value after a reset')];
 add('Accumulators','ACCUM','Accumulator',{out:'R',inputs:PORTS(),params:[P('InitValue',0,'Value after a restart')],run:x=>{x.s.v??=x.p.InitValue;x.s.v=x.i.rs?x.i.rv:x.s.v+x.i.i;return r(x.s.v);}});
 add('Accumulators','INTEG','Integral over time',{out:'R',sure:false,inputs:PORTS().map((p,k)=>k?p:I('i','R','Rate per second')),params:[P('InitValue',0,'Value after a restart')],run:x=>{x.s.v??=x.p.InitValue;x.s.v=x.i.rs?x.i.rv:x.s.v+x.i.i*x.dt;return r(x.s.v);}});
 add('Accumulators','RT','Run time',{out:'R',inputs:[I('i','B','Running'),I('rs','B','Reset')],params:[P('Unit',0,'Unit of the output',{opts:[[0,'0 Hours'],[1,'1 Minutes'],[2,'2 Seconds']],sure:false})],run:x=>{x.s.t=x.i.rs?0:(x.s.t||0)+(x.i.i?x.dt:0);return r(x.s.t/[3600,60,1][x.p.Unit]);}});

 // ---- Controllers and filters ----------------------------------------------
 const PID=[I('MV','R','Measured value'),I('SP','R','Setpoint'),I('Mod','I','Mode: 0 follow TSg, 1 control, 2 UMax, 3 UMin'),I('G','R','Gain. Positive for heating, negative for cooling'),I('Ti','R','Integral time in seconds, 0 is off'),I('Td','R','Derivative time in seconds, 0 is off'),I('DZ','R','Dead zone around the setpoint')];
 // PIDA adds each change to the tracking signal, so it can't wind up. PIDP keeps its own sum, which the tracking signal pulls back over the integral time.
 function pid(x,kind){
  const {MV,SP,Mod,G,Ti,Td,DZ,TSg}=x.i,p=x.p,s=x.s,h=Math.max(p.ControlInt,x.dt),lo=p.UMin,hi=p.UMax,e=SP-MV;
  s.t=(s.t??1e9)+x.dt;
  const seen=()=>{s.e=e;s.mv2=s.mv1??MV;s.mv1=MV;s.sp=SP;};
  if(Mod!==1){s.mode=Mod;s.t=1e9;seen();if(!(Ti>0))s.e=0;s.u=Mod===2?hi:Mod===3?lo:TSg;return s.v=r(s.u);}
  if(s.mode!==1){if(s.mode===undefined){seen();if(!(Ti>0))s.e=0;}s.mode=1;s.t=1e9;}
  if(s.t<h-1e-6)return s.v??r(clamp(TSg,lo,hi));
  s.t=0;let du=0,from=TSg;if(kind==='P'){s.u??=TSg;from=s.u+(Ti>0?Math.min(1,h/Ti)*(TSg-s.u):0);}
  if(Math.abs(e)>DZ||!DZ){
   const move=kind==='P'&&Ti>0?-(MV-s.mv1):e-s.e;
   let slope=Td>0?-Td/h*(MV-2*s.mv1+s.mv2):0;if(kind==='P'){s.d=(s.d||0)*0.7+slope*0.3;slope=s.d;}
   du=G*(move+(Ti>0?h/Ti*e:0)+slope);
  }
  if(p.StrokeTime>0){const most=Math.abs(hi-lo)*h/p.StrokeTime;du=clamp(du,-most,most);}
  if(kind==='P'||!DZ||Math.abs(e)>DZ)seen();
  s.u=from+du;return s.v=r(clamp(s.u,lo,hi));
 }
 const PIDP=[P('ControlInt',0,'Seconds between calculations, 0 is every cycle',{unit:'s',min:0}),P('UMin',0,'Lowest output'),P('UMax',100,'Highest output'),P('StrokeTime',0,'Seconds for a full stroke, 0 is no limit',{unit:'s',min:0})];
 const feedback=I('TSg','R','Tracking signal. Loop the output, or the output block, back here',{back:true});
 add('Controllers and Filters','FILT','Filter',{out:'R',inputs:[I('in','A')],params:[P('TimeConst',0,'Time constant',{unit:'s',min:0})],run:x=>smooth(x,x.i.in)});
 add('Controllers and Filters','PIDA','PID controller, analog output',{out:'R',inputs:[...PID,feedback],params:PIDP,run:x=>pid(x,'A')});
 add('Controllers and Filters','PIDP','PID controller, smooth setpoint changes',{out:'R',inputs:[...PID,feedback],params:PIDP.map(p=>({...p})),run:x=>pid(x,'P'),near:true});
 add('Controllers and Filters','PIDI','PID controller for increase/decrease actuators',{out:'R',near:true,inputs:PID.map(p=>p.id==='Mod'?I('Mod','I','Mode: 0 stop, 1 control, 2 open, 3 close'):p),params:[P('ControlInt',10,'Seconds between calculations',{unit:'s',min:0}),P('StrokeTime',120,'Seconds for a full stroke',{unit:'s',min:1})],run:x=>{
  const {MV,SP,Mod,G,Ti,Td,DZ}=x.i,p=x.p,s=x.s,h=Math.max(p.ControlInt,x.dt),e=SP-MV;s.t=(s.t??1e9)+x.dt;
  if(Mod!==1){s.t=1e9;s.e=e;s.mv2=s.mv1=MV;s.over=0;return s.v=Mod===2?1:Mod===3?-1:0;}
  if(s.t<h-1e-6)return s.v??0;s.t=0;s.e??=e;s.mv1??=MV;s.mv2??=MV;
  let du=0;if(Math.abs(e)>DZ||!DZ){du=G*(e-s.e+(Ti>0?h/Ti*e:0)-(Td>0?Td/h*(MV-2*s.mv1+s.mv2):0));s.e=e;}s.mv2=s.mv1;s.mv1=MV;
  return s.v=r(clamp(du/100*p.StrokeTime/h,-1,1));}});
 add('Controllers and Filters','SEQ','Sequencer',{out:'I',inputs:[I('In','R','0 to 100 %')],params:[P('Stages',4,'Number of stages',{min:1,max:16,whole:true}),P('Rotate',0,'First on, first off',{opts:FLAG}),P('Period',0,'Time between two stages turning on',{unit:'ms',min:0}),P('Hysteresis',0,'Moves the on (+) or off (−) points, in %')],run:x=>{
  const s=x.s,{Stages:m,Rotate,Period,Hysteresis:hy}=x.p,step=100/(m+1),at=v=>clamp(Math.floor(v/step+1e-6),0,m);
  s.on??=[];s.next??=0;s.t=(s.t??1e9)+x.dt*1000;
  const up=at(x.i.In-Math.max(0,hy)),down=at(x.i.In-Math.min(0,hy));
  while(s.on.length<up&&s.t>=Period){const pick=Rotate?s.next:[...Array(m).keys()].find(k=>!s.on.includes(k));if(pick===undefined||s.on.includes(pick))break;s.on.push(pick);s.next=(pick+1)%m;s.t=0;if(Period>0)break;}
  while(s.on.length>down)Rotate?s.on.shift():s.on.splice(s.on.indexOf(Math.max(...s.on)),1);
  return s.on.reduce((sum,k)=>sum+2**k,0);}});
 add('Controllers and Filters','OPT','Optimum start and stop',{out:'I',near:true,wide:true,inputs:[I('RoT','R','Room temperature'),I('SP','R','Setpoint'),I('OuT','R','Outdoor temperature'),I('OpI','B','Unit is running'),I('TmL','I','Minutes left, from TSCHI'),I('Mod','I','Mode: 0 no optimizing, 1 on')],
  params:[P('AutoAdjust',2,'Learns from past starts',{opts:[[0,'0 No adjustment'],[1,'1 Start times'],[2,'2 Start times and holidays']]}),P('RoomTempF',1,'Room sensor is used',{opts:FLAG}),P('OperIndicF',0,'OpI is used',{opts:FLAG}),P('StartTimeLo',105,'Early start when cold outside',{unit:'min',min:0}),P('StartTimeHi',45,'Early start when warm outside',{unit:'min',min:0}),P('HolidayComp',0,'Extra time after 48 h off',{unit:'%',min:0}),P('MaxStartTi',12,'Earliest start',{unit:'h',min:0}),P('ETol',0.5,'Close enough to the setpoint',{min:0}),P('StopLoTemp',-10,'Low outdoor temperature'),P('StopTimeLo',0,'Early stop at the low temperature',{unit:'min',min:0}),P('StopHiTemp',10,'High outdoor temperature'),P('StopTimeHi',0,'Early stop at the high temperature',{unit:'min',min:0}),P('StopTimeErr',0.5,'Allowed drift after an early stop',{min:0})],run:x=>{
  const {RoT,SP,OuT,TmL,Mod,OpI}=x.i,p=x.p,s=x.s,k=clamp((OuT-p.StopLoTemp)/((p.StopHiTemp-p.StopLoTemp)||1),0,1),line=(a,b)=>a+(b-a)*k,away=!p.RoomTempF||Math.abs(SP-RoT)>p.ETol;
  s.lo??=p.StartTimeLo;s.hi??=p.StartTimeHi;s.hol??=p.HolidayComp;s.off=(TmL>0?0:(s.off||0)+x.dt);
  if(TmL>0){
   if(s.mode===2||s.mode===1){if(s.began!==undefined&&!away){learn(x.now);}}
   const early=line(p.StopTimeLo,p.StopTimeHi);if(Mod&&early>0&&TmL<=early&&!away)s.stop=true;if(TmL>early)s.stop=false;if(s.stop&&p.RoomTempF&&Math.abs(SP-RoT)>p.ETol+p.StopTimeErr)s.stop=false;
   return s.mode=s.stop?0:1;
  }
  s.stop=false;const left=-TmL,need=Math.min(line(s.lo,s.hi)*(s.off>172800?1+s.hol/100:1),p.MaxStartTi*60);if(s.mode===1&&s.began!==undefined)learn(x.now);
  if(s.mode===2){if(s.began!==undefined&&!away)learn(x.now);return 2;}
  if(Mod&&left>0&&left<=need&&away){s.mode=2;s.began=x.now;s.long=s.off>172800;return 2;}
  s.began=undefined;return s.mode=0;
  function learn(now){const took=(now-s.began)/60000;s.began=undefined;if(!p.AutoAdjust||!p.RoomTempF||(p.OperIndicF&&!OpI))return;const was=line(s.lo,s.hi);if(s.long){if(p.AutoAdjust===2&&was>0)s.hol=clamp(s.hol+((Math.min(took,p.MaxStartTi*60)/was-1)*100-s.hol)*0.3,0,500);return;}const fix=(took-was)*0.3;s.lo=clamp(s.lo+fix*(1-k),0,p.MaxStartTi*60);s.hi=clamp(s.hi+fix*k,0,p.MaxStartTi*60);}}});
 add('Alarm','ALARM','Alarm',{out:'B',alarm:true,inputs:[I('in','B')],run:x=>on(x.i.in)});

 // ---- Expressions, operators, constants, HFB and comments ------------------
 const line=(k,n,t)=>add('Expression',k,n,{expr:true,out:t,inputs:[]});
 line('XPB','Expression with a binary result','B');line('XPI','Expression with an integer result','I');line('XPR','Expression with a real result','R');
 const two=t=>[I('a',t),I('b',t)],op=(k,n,sym,o)=>add('Operator',k,n,{op:sym,...o});
 op('AND','AND','AND',{out:'B',inputs:two('B'),run:x=>on(x.i.a&&x.i.b)});op('OR','OR','OR',{out:'B',inputs:two('B'),run:x=>on(x.i.a||x.i.b)});op('XOR','XOR','XOR',{out:'B',inputs:two('B'),run:x=>on(!x.i.a!==!x.i.b)});op('NOT','NOT','not',{out:'B',inputs:[I('a','B')],run:x=>on(!x.i.a)});
 const math=(k,n,sym,f)=>op(k,n,sym,{out:'num',round:true,inputs:two('A'),run:x=>{const v=f(x.i.a,x.i.b);return x.type==='I'?Math.trunc(v):r(v);}});
 math('ADD','Add','+',(a,b)=>a+b);math('SUB','Subtract','−',(a,b)=>a-b);math('MUL','Multiply','×',(a,b)=>a*b);math('DIV','Divide','÷',(a,b)=>b?a/b:0);
 const comp=(k,n,sym,f)=>op(k,n,sym,{out:'B',round:true,inputs:two('A'),run:x=>on(f(x.i.a,x.i.b))});
 comp('LT','Less than','<',(a,b)=>a<b);comp('GT','Greater than','>',(a,b)=>a>b);comp('LE','Less than or equal','≤',(a,b)=>a<=b);comp('GE','Greater than or equal','≥',(a,b)=>a>=b);comp('EQ','Equal','=',(a,b)=>a===b);comp('NE','Not equal','≠',(a,b)=>a!==b);
 op('MUXB','Binary multiplexer','mux',{out:'B',inputs:[I('c','B','Control',{top:true}),I('1','B','Used when the control is 1'),I('0','B','Used when the control is 0')],run:x=>x.i.c?x.i[1]:x.i[0]});
 op('MUXA','Analog multiplexer','mux',{out:'num',inputs:[I('c','B','Control',{top:true}),I('1','A','Used when the control is 1'),I('0','A','Used when the control is 0')],run:x=>x.i.c?x.i[1]:x.i[0]});
 for(const [k,n,t,f]of [['CB','Binary const','B',on],['CI','Integer const','I',Math.trunc],['CR','Real const','R',r]])op(k,n,'const',{constant:true,out:t,params:[P('Value',0,'Value',t==='B'?{opts:[[0,'0'],[1,'1']]}:{})],run:x=>f(x.p.Value)});
 add('HFB','HFB','Hierarchical function block',{hfb:true,out:null});
 for(const [k,n,t]of [['HFAI','HFB analog input','A'],['HFDI','HFB binary input','B']])add('HFB I/O',k,n,{gate:'in',out:t==='B'?'B':'num',port:t,inputs:[]});
 for(const [k,n,t]of [['HFAO','HFB analog output','A'],['HFDO','HFB binary output','B']])add('HFB I/O',k,n,{gate:'out',out:null,port:t,inputs:[I('in',t)]});
 add('Comment','TEXT','Comment',{text:true,out:null});add('Comment','BOX','Border',{box:true,out:null});

 function curve(text){
  const pts=[],parts=String(text).trim().split(/[\s;]+/).filter(Boolean);let error='';
  for(const part of parts){const m=/^(-?[\d.]+),(-?[\d.]+)$/.exec(part);if(!m||!Number.isFinite(+m[1])||!Number.isFinite(+m[2])){error='Write the points as x,y pairs, such as 0,0 50,20 100,100.';break;}pts.push([+m[1],+m[2]]);}
  if(!error&&pts.length<2)error='A curve needs two or more points.';
  if(!error)for(let k=1;k<pts.length;k++)if(pts[k][0]<=pts[k-1][0]){error='The x values must rise from one point to the next.';break;}
  return {pts:error?[]:pts,error};
 }
 const SIMPLE=['Connections','Signal Sources','System Variables','Logical Functions','Non-linear Functions','Delay Blocks','Accumulators','Controllers and Filters','Alarm'];
 return {T,SIMPLE,curve,clamp,simple:Object.values(T).filter(t=>SIMPLE.includes(t.cat)),ops:Object.values(T).filter(t=>t.cat==='Operator'),exprs:Object.values(T).filter(t=>t.expr)};
})();

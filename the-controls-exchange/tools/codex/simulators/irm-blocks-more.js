// Honeywell IRM block library, second part: the rest of the function blocks in the guide, written in our own words
// and code. Light, sunblind, wall module, Modbus, Calendar and Sylk blocks are described in irm-help.js but not simulated.
(()=>{
 const {N,B,E,out,inn,hid,par,sec,pct,whole,valid,finite,clamp,enabled,LETTERS}=IRM.kit;
 const FOUR=['A','B','C','D'];
 const rising=(c,key,v)=>{const was=c.s[key];c.s[key]=v===true;return v===true&&was===false;};
 const seconds=(id,label,def=0)=>par(id,label,N,def,sec);

 // ---- Physical points ----
 const physical={
  ServicePinTerminal:{label:'Service Pin Terminal',name:'Service Pin Terminal',cat:'PhysicalPoints',icon:'B',physical:true,noExec:true,input:()=>true,help:'True while the Service Pin button on the controller is pressed. In the simulator the button is on the I/O tab.',
   slots:[out('out','Out',B)],exec:c=>{c.o.out=!!c.plant?.servicePin;}},
  ActuatorPositionFeedback:{label:'Actuator Position Feedback',name:'ActuatorPositionFeedback',cat:'PhysicalPoints',icon:'N',physical:true,noExec:true,input:()=>true,help:'Where the built-in damper actuator really is: its angle, and its position in percent.',
   slots:[out('angle','Out Angle'),out('pos','Out Pos'),par('type','Damper Type',E,0,{opts:[[0,'Direct'],[1,'Reverse']]})],
   exec:c=>{const at=c.plant?.damper?.();if(at===undefined){c.o.angle=c.o.pos=null;return;}c.o.pos=c.p.type?100-at:at;c.o.angle=at*0.9;}}};

 // ---- BACnet references ----
 const OBJECTS=[[0,'AnalogInput'],[1,'AnalogOutput'],[2,'AnalogValue'],[3,'BinaryInput'],[4,'BinaryOutput'],[5,'BinaryValue'],[13,'MultistateInput'],[14,'MultistateOutput'],[19,'MultistateValue']];
 const network={
  RefIn:{label:'Ref In',name:'RefIn',cat:'BacnetObjects',icon:'N',help:'Reads the Present Value of a BACnet object in another device. Right-click the block and choose Set Remote Value to play the part of that device.',
   slots:[out('out','Out'),out('flags','Status Flags',N,whole),par('device','Device Instance',N,0,whole),par('object','Object Type',E,2,{opts:OBJECTS}),par('instance','Object Instance',N,0,whole),par('initial','Initial Value',N,0),par('mode','Poll Rate Mode',E,0,{opts:[[0,'COV'],[1,'Polling']]}),par('poll','Poll Rate',N,1,{unit:'min',dec:0})],
   live:()=>({oos:false,remote:null}),
   exec:c=>{const s=c.s;s.t=(s.t??Infinity)+c.dt;if(c.p.mode===0||s.t>=Math.max(1,c.p.poll)*60){s.read=c.live.remote;s.t=0;}
    if(!c.live.oos||c.o.out===undefined)c.o.out=valid(s.read)?s.read:c.p.initial;c.o.flags=c.live.oos?8:0;}},
  RefOut:{label:'Ref Out',name:'RefOut',cat:'BacnetObjects',icon:'N',help:'Writes In to a BACnet object in another device: at once when it moves by Send On Delta, and again every Send Time Interval.',
   slots:[out('flags','Status Flags',N,whole),inn('in','In'),par('device','Device Instance',N,0,whole),par('object','Object Type',E,2,{opts:OBJECTS.filter(([,l])=>!l.endsWith('Input'))}),par('instance','Object Instance',N,0,whole),par('priority','Priority',N,10,whole),par('delta','Send On Delta',N,0.5),par('initial','Initial Value',N,0),par('interval','Send Time Interval',N,5,{unit:'min',dec:0})],
   live:()=>({oos:false,sent:null,writes:0}),
   exec:c=>{const s=c.s,v=c.linked('in')?c.i.in:c.p.initial,send=()=>{c.live.sent=v;c.live.writes++;s.t=0;};s.t=(s.t||0)+c.dt;
    if(valid(v)&&!c.live.oos&&(!valid(c.live.sent)||(v!==c.live.sent&&Math.abs(v-c.live.sent)>=c.p.delta)||s.t>=Math.max(1,c.p.interval)*60))send();c.o.flags=c.live.oos?8:0;}}};

 // ---- Arithmetic ----
 const MATH=['Ident','Abs','Int','Frac','Arccos','Arcsin','Arctan','Cos','Exp','Log10','Ln','Sin','Sqrt','Tan','Round','Sign','Factorial'];
 const math={Ident:v=>v,Abs:Math.abs,Int:Math.trunc,Frac:v=>v-Math.trunc(v),Arccos:Math.acos,Arcsin:Math.asin,Arctan:Math.atan,Cos:Math.cos,Exp:Math.exp,Log10:v=>v>0?Math.log10(v):NaN,Ln:v=>v>0?Math.log(v):NaN,Sin:Math.sin,Sqrt:Math.sqrt,Tan:Math.tan,Round:Math.round,Sign:Math.sign,
  Factorial:v=>{let n=Math.trunc(v),y=1;if(n<0||n>34)return NaN;while(n>1)y*=n--;return y;}};
 const arithmetic={
  Aggregation:{label:'Aggregation',name:'Aggregation',cat:'Arithmetic',icon:'>',help:'Average, maximum or minimum of up to eight inputs. Null inputs are skipped unless Handle Inv is true; then one null input makes Out null.',
   slots:[out('out','Out'),out('count','No Of Inputs'),...LETTERS.map(l=>inn('in'+l,'In '+l)),par('inAPar','In A Par'),par('inHPar','In H Par'),par('operation','Operation',E,0,{opts:[[0,'Average'],[1,'Maximum'],[2,'Minimum']],row:'P: Operation'}),par('handleInv','Handle Inv',B,0,{row:'P: Handle Inv'})],
   exec:c=>{const all=LETTERS.map(l=>c.v('in'+l)),ok=all.filter(valid);if(!ok.length||(c.p.handleInv&&ok.length<8)){c.o.out=null;c.o.count=null;c.error(5);return;}
    c.o.out=c.p.operation===1?Math.max(...ok):c.p.operation===2?Math.min(...ok):ok.reduce((a,b)=>a+b,0)/ok.length;c.o.count=ok.length;}},
  Psychrometric:{label:'Psychrometric',name:'Psychrometric',cat:'Arithmetic',icon:'drop',help:'Works out enthalpy (BTU/lb), dewpoint (°F) or absolute humidity (g/kg) from a temperature in °F and a relative humidity in %.',
   slots:[out('out','Out'),inn('temp','Temperature'),inn('rh','Rel Humidity'),par('operation','Operation',E,0,{opts:[[0,'Enthalpy'],[1,'Dewpoint'],[2,'AbsHumidity']],row:'P: Operation'})],
   exec:c=>{const f=c.i.temp,rh=c.i.rh;if(!finite(f)||!finite(rh)||rh<=0){c.o.out=null;c.error(5);return;}
    const t=(f-32)/1.8,e=Math.min(100,rh)/100*6.112*Math.exp(17.62*t/(243.12+t)),w=0.622*e/(1013.25-e);
    if(c.p.operation===1){const g=Math.log(e/6.112);c.o.out=243.12*g/(17.62-g)*1.8+32;}else c.o.out=c.p.operation===2?w*1000:0.24*f+w*(1061+0.444*f);}},
  Exponential:{label:'Exponential',name:'Exponential',cat:'Arithmetic',icon:'pow',help:'Base raised to the power Exponent. BaseAbs drops the sign of Base when the answer would not exist, NegInvalid gives null.',
   slots:[out('out','Out'),inn('base','Base'),inn('exponent','Exponent'),par('exponentPar','Exponent Par'),par('operation','Operation',E,0,{opts:[[0,'BaseAbs'],[1,'NegInvalid']],row:'P: Operation'})],
   exec:c=>{const b=c.i.base,x=c.v('exponent');if(!finite(b)||!finite(x)){c.o.out=null;c.error(5);return;}let y=b**x;if(Number.isNaN(y)&&c.p.operation===0)y=Math.abs(b)**x;c.o.out=Number.isFinite(y)?y:null;}},
  MathOperation:{label:'Math Operation',name:'MathOperation',cat:'Arithmetic',icon:'fx',help:'One calculation on one number: absolute value, square root, rounding, logarithm, sine and more. Angles are in radians.',
   slots:[out('out','Out'),inn('in','In'),par('operation','Operation',E,0,{opts:MATH.map((m,k)=>[k,m]),row:'P: Operation'})],
   exec:c=>{if(!finite(c.i.in)){c.o.out=null;return;}const y=math[MATH[c.p.operation]](c.i.in);c.o.out=Number.isFinite(y)?y:null;}},
  Negative:{label:'Negative',name:'Negative',cat:'Arithmetic',icon:'neg',help:'Out = In with its sign turned around. Negate false passes In through unchanged.',
   slots:[out('out','Out'),inn('in','In'),inn('negate','Negate',B)],exec:c=>{c.o.out=valid(c.i.in)?(c.b('negate')===false?c.i.in:-c.i.in):null;}},
  DigitalFilter:{label:'Digital Filter',name:'DigitalFilter',cat:'Arithmetic',icon:'>',help:'Smooths a jumpy value. After one Time constant, Out has covered 63 % of a change. An open or shorted sensor passes straight through.',
   slots:[out('out','Out'),inn('in','In'),par('type','Filter Type',N,0,whole),par('time','Time',N,1,{unit:'s',dec:0}),par('init','Initialize',B,0)],
   exec:c=>{const v=c.i.in,s=c.s;if(!finite(v)){s.y=null;c.o.out=v;return;}if(s.y===undefined)s.y=c.p.init?0:v;else if(s.y===null)s.y=v;s.y+=(v-s.y)*(1-Math.exp(-c.dt/Math.max(1,c.p.time||1)));c.o.out=s.y;}},
  FlowVelocity:{label:'Flow Velocity',name:'FlowVelocity',cat:'Arithmetic',icon:'>',help:'Turns a velocity pressure into airflow. Flow = K Factor times the square root of Pressure minus Offset. Velocity = Flow divided by Area.',
   slots:[out('flow','Flow'),out('offset','Offset',N,{dec:3}),out('velocity','Velocity'),inn('pressure','Pressure',N,{dec:3}),inn('autoSet','Auto Set Offset',B),inn('clear','Clear Offset',B),inn('area','Area'),inn('k','K Factor'),par('pressurePar','Pressure Par'),par('offsetPar','Offset Par',N,0,{dec:3}),par('areaPar','Area Par'),par('kPar','K Factor Par')],
   exec:c=>{const s=c.s,p=c.v('pressure'),k=c.v('k'),a=c.v('area');if(s.offset===undefined){s.offset=c.p.offsetPar||0;s.auto=true;}
    if(rising(c,'auto',c.b('autoSet'))&&finite(p))s.offset=p;if(c.b('clear')===true)s.offset=0;c.o.offset=s.offset;
    if(!finite(p)||!finite(k)){c.o.flow=c.o.velocity=null;return;}c.o.flow=k*Math.sqrt(Math.max(0,p-s.offset));c.o.velocity=finite(a)&&a>0?c.o.flow/a:null;}},
  Encode:{label:'Encode',name:'Encode',cat:'Arithmetic',icon:'list',help:'A translation table for numbers. If In Enum equals In1 to In9, Output is the matching Out1 to Out9 and Fire is true. With no match, Output is In Enum.',
   slots:[out('output','Output'),out('fire','Fire',B),inn('enum','In Enum'),inn('disable','Disable',B),...[1,2,3,4,5,6,7,8,9].map(k=>hid('in'+k,'In'+k)),...[1,2,3,4,5,6,7,8,9].map(k=>hid('to'+k,'Out'+k)),
    ...[1,2,3,4,5,6,7,8,9].map(k=>par('in'+k+'Par','In'+k+' Par',N,null,whole)),...[1,2,3,4,5,6,7,8,9].map(k=>par('to'+k+'Par','Out'+k+' Par',N,null,whole))],
   exec:c=>{const v=c.i.enum;c.o.output=v;c.o.fire=0;if(c.b('disable')===true){c.o.fire=1;return;}if(!valid(v))return;for(let k=1;k<=9;k++)if(c.v('in'+k)===v){c.o.output=c.v('to'+k);c.o.fire=1;return;}}}};

 // ---- Bits and conversion ----
 const bitwise=(name,label,icon,result,help)=>({label,name,cat:'BitFunctions',icon,help,
  slots:[out('out','Out'),out('zero','Out Equal Zero',B),inn('enable','Enable',B),inn('in','In'),inn('mask','Mask'),par('maskPar','Mask Par',N,null,whole)],
  exec:c=>{const v=c.i.in,m=c.v('mask');if(!finite(v)||!finite(m)){c.o.out=c.o.zero=null;return;}if(!enabled(c)){c.o.out=v;c.o.zero=0;return;}c.o.out=result(Math.trunc(v)>>>0,Math.trunc(m)>>>0)>>>0;c.o.zero=c.o.out===0;}});
 const bits={
  BitAnd:bitwise('BitAnd','Bit And','&',(a,b)=>a&b,'Keeps only the bits that are 1 in both In and Mask. Use it to test one bit of a status word: Out Equal Zero is false when the bit is set.'),
  BitOr:bitwise('BitOr','Bit Or','or',(a,b)=>a|b,'Sets every bit that is 1 in In or in Mask. Use it to build a status word.'),
  NumericToBit:{label:'Numeric To Bit',name:'NumericToBit',cat:'BitFunctions',icon:'list',help:'Splits a whole number into eight on/off bits. Byte Offset picks which byte: 0 is the lowest, then 1 and 2.',
   slots:[...[0,1,2,3,4,5,6,7].map(k=>out('bit'+k,'Bit'+k,B)),out('byte','Byte'),inn('in','In'),par('offset','Byte Offset',E,0,{opts:[[0,'0'],[1,'1'],[2,'2']]})],
   exec:c=>{const v=c.i.in,byte=finite(v)?(Math.trunc(v)>>>(8*c.p.offset))&255:null;c.o.byte=byte;for(let k=0;k<8;k++)c.o['bit'+k]=byte===null?null:(byte>>k)&1;}},
  BinaryToNumeric:{label:'Binary To Numeric',name:'BinaryToNumeric',cat:'Conversion',icon:'>',help:'Gives one number for false, one for true and one for null.',
   slots:[out('out','Out'),inn('in','In',B),inn('valueFalse','Value False'),inn('valueTrue','Value True'),inn('valueNull','Value Null'),par('valueFalsePar','Value False Par',N,0),par('valueTruePar','Value True Par',N,1),par('valueNullPar','Value Null Par')],
   exec:c=>{const v=c.b('in');c.o.out=c.v(v===null?'valueNull':v?'valueTrue':'valueFalse');}}};

 // ---- Control loops ----
 const PIDA=[[1,'Off'],[2,'Direct'],[3,'Reverse'],[4,'DirectAndReverse']];
 const loops={
  PidA:{label:'Pid A',name:'PidA',cat:'ControlLoop',icon:'loop',help:'The newer PID. Watch the direction: here Direct is heating (Out rises when Controlled Value is below Setpoint) and Reverse is cooling, the opposite of the Pid block. Out stays within 0 to 100 %, or -100 to 100 % in DirectAndReverse.',
   slots:[out('out','Out'),out('aux','Aux'),inn('enable','Enable',B),inn('calculate','Calculate',E,{opts:[[0,'RemainOldOut'],[1,'CalculatePID'],[2,'CalculatePOnly']]}),inn('cv','Controlled Value'),inn('sp','Setpoint'),inn('manual','Manual'),inn('operation','Operation',E,{opts:PIDA}),inn('band','Proportional Band'),inn('ti','Integral Time'),inn('td','Derivative Time'),inn('deadband','Deadband'),inn('dbDelay','Deadband Delay'),
    par('operationPar','Operation Par',E,2,{opts:PIDA,row:'P: Operation Par'}),par('bandPar','Proportional Band Par',N,2.7),seconds('tiPar','Integral Time Par',1500),seconds('tdPar','Derivative Time Par'),par('deadbandPar','Deadband Par',N,0),seconds('dbDelayPar','Deadband Delay Par'),par('bias','Bias',N,null,pct)],
   exec:c=>{const s=c.s,op=c.v('operation'),cv=c.i.cv,sp=c.i.sp,bias=c.p.bias||0,both=op===4;if(s.i===undefined)Object.assign(s,{i:0,last:null,wait:0,since:0,op,y:0});
    c.o.aux=null;if(s.op!==op){s.op=op;s.i=0;s.last=null;}
    if(c.b('enable')===false){s.i=0;s.last=null;s.y=0;c.o.out=0;return;}
    const xpSet=Math.abs(c.v('band')||0),xp=xpSet||1,ti=c.v('ti')||0,td=c.v('td')||0,ok=finite(cv)&&finite(sp)&&op!==1;
    let err=ok?(op===3?cv-sp:sp-cv):0;const low=both?-100:0,gain=100/xp,p=xpSet&&ok?clamp(gain*err,low,100):0;
    if(finite(c.i.manual)){s.y=clamp(c.i.manual,low,100);s.i=clamp(s.y-bias-p,low,100);s.last=err;c.o.out=s.y;return;}
    if(!ok){s.i=0;s.last=null;s.y=clamp(bias,low,100);c.o.out=s.y;return;}
    s.since+=c.dt;const db=c.v('deadband')||0,delay=c.v('dbDelay')||0;
    if(Math.abs(err)<db){s.wait+=c.dt;if(delay>0&&s.wait>=delay)s.wait=0;else{s.since=0;c.o.out=s.y;return;}}else s.wait=0;
    const calc=c.i.calculate;if(calc===0){c.o.out=s.y;s.last=err;s.since=0;return;}
    let d=0;if(calc!==2){if(ti>0)s.i=clamp(s.i+gain/ti*err*s.since,low,both?100:Math.max(0,Math.min(100,100-bias-p)));else s.i=0;if(td>0&&s.last!==null)d=gain*td*(err-s.last)/s.since;}
    s.last=err;s.since=0;s.y=clamp(bias+p+s.i+d,low,100);c.o.out=s.y;}},
  StageDriver:{label:'Stage Driver',name:'StageDriver',cat:'ControlLoop',icon:'stage',help:'Turns a number of stages into separate on/off commands and shares the work between them: first in last out, first in first out, or run time equalization. Usually fed by a Stager or Cycler.',
   slots:[...Array.from({length:30},(_,k)=>out('stage'+(k+1),'Stage'+(k+1),B,{shown:p=>p.max>k})),inn('n','N Stages Active'),inn('reset','Run Time Reset'),par('max','Maximum Stages',N,1,whole),par('strategy','Lead Lag Strategy',E,0,{opts:[[0,'FirstInLastOut'],[1,'FirstInFirstOut'],[2,'RunTimeEqualization']]})],
   exec:c=>{const s=c.s,max=clamp(Math.round(c.p.max||1),1,30),want=clamp(Math.round(finite(c.i.n)?c.i.n:0),0,max);if(!s.on)Object.assign(s,{on:[],run:Array(31).fill(0),last:0});
    if(c.i.reset>=1&&c.i.reset<=30)s.run[Math.round(c.i.reset)]=0;s.on=s.on.filter(k=>k<=max);
    const off=()=>Array.from({length:max},(_,k)=>k+1).filter(k=>!s.on.includes(k));
    while(s.on.length<want){let k;const free=off();if(c.p.strategy===2)k=free.reduce((a,b)=>s.run[b]<s.run[a]?b:a);else if(c.p.strategy===1)k=free.find(n=>n>s.last)??free[0];else k=free[0];s.on.push(k);s.last=k;}
    while(s.on.length>want){let k;if(c.p.strategy===2)k=s.on.reduce((a,b)=>s.run[b]>s.run[a]?b:a);else if(c.p.strategy===1)k=s.on[0];else k=Math.max(...s.on);s.on.splice(s.on.indexOf(k),1);}
    for(const k of s.on)s.run[k]+=c.dt;for(let k=1;k<=30;k++)c.o['stage'+k]=k<=max?s.on.includes(k):null;}}};

 // ---- Comparison ----
 const orEqual=(name,label,icon,up,help)=>({label,name,cat:'Comparison',icon,help,slots:[out('out','Out',B),inn('inA','In A'),inn('inB','In B'),hid('hyst','Hyst'),par('inBPar','In B Par',N,0),par('hystPar','Hyst Par',N,0)],
  exec:c=>{const a=c.i.inA,b=c.v('inB'),h=Math.abs(c.v('hyst')||0);if(!valid(a)||!valid(b)){c.o.out=0;return;}if(up?a>=b:a<=b)c.s.r=true;else if(!h||(up?a<b-h:a>=b+h))c.s.r=false;c.o.out=!!c.s.r;}});
 const comparison={
  GreaterThanEqual:orEqual('GreaterThanEqual','Greater Than Equal','>=',true,'True when In A is equal to or above In B. With Hyst, it drops out once In A falls below In B minus Hyst.'),
  LessThanEqual:orEqual('LessThanEqual','Less Than Equal','<=',false,'True when In A is equal to or below In B. With Hyst, it drops out once In A rises to In B plus Hyst.')};

 // ---- Select and switch ----
 const both=(ids,make)=>ids.flatMap(([id,label])=>make(id,label)),pairs=(list,kind=inn)=>[...list.map(([id,label])=>kind(id,label)),...list.map(([id,label])=>par(id+'Par',label+' Par'))];
 const twin=[...FOUR.map(l=>['in'+l+'1','In '+l+'1']),...FOUR.map(l=>['in'+l+'2','In '+l+'2'])],defaults=[['default1','Default1'],['default2','Default2']];
 const select={
  BinarySelectPrio:{label:'Binary Select Prio',name:'BinarySelectPrio',cat:'Select_Switch',icon:'select',help:'Four switches in priority order. The first true Select, starting at A, decides which input goes to Out. With none true, Out is Default.',
   slots:[out('out','Out'),...FOUR.map(l=>inn('select'+l,'Select '+l,B)),...pairs([...FOUR.map(l=>['in'+l,'In '+l]),['default','Default']],hid)],
   exec:c=>{const l=FOUR.find(x=>c.b('select'+x)===true);c.o.out=c.v(l?'in'+l:'default');}},
  BinarySelectMulti:{label:'Binary Select Multi',name:'BinarySelectMulti',cat:'Select_Switch',icon:'select',help:'One Select switches two values at once, like a relay with two changeover contacts. False gives A1 and B1, true gives A2 and B2.',
   slots:[out('outA','Out A'),out('outB','Out B'),inn('select','Select',B),...pairs([['inA1','In A1'],['inA2','In A2'],['inB1','In B1'],['inB2','In B2']],hid)],
   exec:c=>{const n=c.b('select')===true?'2':'1';c.o.outA=c.v('inA'+n);c.o.outB=c.v('inB'+n);}},
  BinarySelectMultiPrio:{label:'Binary Select Multi Prio',name:'BinarySelectMultiPrio',cat:'Select_Switch',icon:'select',help:'Like Binary Select Prio, but each choice switches a pair of values to Out1 and Out2.',
   slots:[out('out1','Out1'),out('out2','Out2'),...FOUR.map(l=>inn('select'+l,'Select '+l,B)),...pairs([...twin,...defaults],hid)],
   exec:c=>{const l=FOUR.find(x=>c.b('select'+x)===true);for(const n of ['1','2'])c.o['out'+n]=c.v(l?'in'+l+n:'default'+n);}},
  ChangeSelect:{label:'Change Select',name:'ChangeSelect',cat:'Select_Switch',icon:'select',help:'Each output is true for one cycle when its input has changed since the last cycle. A change to or from null counts.',
   slots:[...FOUR.map(l=>out('out'+l,'Out '+l,B)),inn('enable','Enable',B),...FOUR.map(l=>inn('in'+l,'In '+l))],
   exec:c=>{const on=enabled(c),last=c.s.last;for(const l of FOUR)c.o['out'+l]=on&&!!last&&last[l]!==c.i['in'+l];c.s.last=Object.fromEntries(FOUR.map(l=>[l,c.i['in'+l]]));}},
  ValidSelectPrio:{label:'Valid Select Prio',name:'ValidSelectPrio',cat:'Select_Switch',icon:'select',help:'Out is the first input that has a value, starting at A. If all four are null, Out is Default. Good for a backup sensor.',
   slots:[out('out','Out'),...FOUR.map(l=>inn('in'+l,'In '+l)),hid('default','Default'),par('defaultPar','Default Par')],
   exec:c=>{const l=FOUR.find(x=>valid(c.i['in'+x]));c.o.out=l?c.i['in'+l]:c.v('default');}},
  ValidSelectMultiPrio:{label:'Valid Select Multi Prio',name:'ValidSelectMultiPrio',cat:'Select_Switch',icon:'select',help:'Out1 is the first of A1 to D1 that has a value. Out2 is the matching A2 to D2 value. If all are null, the two Default values are used.',
   slots:[out('out1','Out1'),out('out2','Out2'),...pairs([...twin,...defaults])],
   exec:c=>{const l=FOUR.find(x=>valid(c.v('in'+x+'1')));for(const n of ['1','2'])c.o['out'+n]=c.v(l?'in'+l+n:'default'+n);}}};

 // ---- Logic and timers ----
 const timing={
  Trigger:{label:'Trigger',name:'Trigger',cat:'Logic',icon:'edge',help:'Gives a pulse of one cycle when In changes: on the rising edge, the falling edge or both. Link it to Set or Reset of a flip flop.',
   slots:[out('out','Out',B),inn('in','In',B),par('operation','Operation',E,0,{opts:[[0,'RisingEdge'],[1,'FallingEdge'],[2,'RisingOrFallingEdge'],[3,'Off']],row:'P: Operation'})],
   exec:c=>{const v=c.b('in'),was=c.s.was,op=c.p.operation;c.s.was=v;if(op===3){c.o.out=0;return;}if(v===null){c.o.out=null;return;}c.o.out=was!==null&&was!==undefined&&v!==was&&(op===2||(op===0)===v);}},
  TimeRamp:{label:'Time Ramp',name:'TimeRamp',cat:'Timer',icon:'timer',help:'When Enable turns true, Out jumps to In plus Delta and then slides back to In over Duration. With Enable false, Out is In.',
   slots:[out('out','Out'),out('running','Running Time',N,{dec:1}),inn('enable','Enable',B),inn('in','In'),hid('duration','Duration'),hid('delta','Delta'),seconds('durationPar','Duration Par'),par('deltaPar','Delta Par',N,0)],
   exec:c=>{const s=c.s,v=c.i.in,d=c.v('duration')||0;if(c.b('enable')!==true){s.t=0;c.o.out=v;c.o.running=0;return;}s.t=Math.min(d,(s.t||0)+(s.go?c.dt:0));s.go=true;c.o.running=s.t;c.o.out=finite(v)&&d>0?v+(c.v('delta')||0)*(1-s.t/d):v;if(s.t===0&&d<=0)c.o.out=v;}},
  MultifunctionTimer:{label:'Multifunction Timer',name:'MultifunctionTimer',cat:'Timer',icon:'timer',help:'A clock generator: on for Time1 and off for Time2, again and again while In is true. Use it for a flashing alarm lamp or to run logic every 30 seconds.',
   slots:[out('out','Out',B),out('running','Running Time',N,{dec:1}),inn('enable','Enable',B),inn('in','In',B),hid('time1','Time1'),hid('time2','Time2'),par('operation','Operation',E,1,{opts:[[0,'Off'],[1,'ClockGeneratorStartingWithPulse'],[2,'ClockGeneratorStartingWithPause'],[3,'Pass']],row:'P: Operation'}),seconds('time1Par','Time1 Par',null),seconds('time2Par','Time2 Par',null)],
   exec:c=>{const s=c.s,v=c.b('in'),op=c.p.operation;c.o.running=0;if(!enabled(c)||op===0){s.t=undefined;c.o.out=0;return;}if(op===3){c.o.out=c.i.in;return;}
    if(v!==true){s.t=undefined;c.o.out=0;return;}const first=op===1,len=on=>Math.max(c.dt,c.v(on===first?'time1':'time2')||0);
    if(s.t===undefined){s.t=0;s.on=first;}else{s.t+=c.dt;if(s.t>=len(s.on)-1e-9){s.on=!s.on;s.t=0;}}c.o.out=s.on;c.o.running=s.t;}},
  RunTimeAccumulate:{label:'Run Time Accumulate',name:'RunTimeAccumulate',cat:'Timer',icon:'list',help:'Adds up how long Input has been true, in minutes, seconds, hours and days. Preset true sets the total to Preset Value minutes.',
   slots:[out('min','Runtime Min',N,{unit:'min'}),out('sec','Runtime Sec',N,{unit:'s',dec:0}),out('hours','Runtime Hours',N,{unit:'hr'}),out('days','Runtime Days',N,{unit:'day'}),inn('input','Input',B),inn('enable','Enable',B),inn('preset','Preset',B),inn('presetValue','Preset Value'),par('inputPar','Input Par',B),par('enablePar','Enable Par',B),par('presetPar','Preset Par',B),par('presetValuePar','Preset Value Par',N,null,{unit:'min',dec:0})],
   exec:c=>{const s=c.s;s.total=s.total||0;if(c.b('preset')===true)s.total=(c.v('presetValue')||0)*60;else if(c.b('input')===true&&enabled(c))s.total+=c.dt;c.o.sec=Math.floor(s.total);c.o.min=Math.floor(s.total/60);c.o.hours=s.total/3600;c.o.days=s.total/86400;}}};

 // ---- Date and time. The simulated controller clock starts on a Monday at 7:00. ----
 const STATES=[[0,'Occupied'],[1,'Unoccupied'],[3,'Standby'],[255,'Null']];
 const FORMATS=['Always0','Second','Minutes','MinuteSecond','Hour','HourMinute','HourMinuteSecond','Day','Month','MonthDay','Year','YearMonth','YearMonthDay','DayOfTheYear','MinutesSinceMidnight','WeekOfTheYearISO8601','WeekOfTheYearUS','DayOfTheWeekISO8601','DayOfTheWeekUS','DaylightSavingActive'].map((l,k)=>[k+1,l]);
 function stamp(d,f){
  const y=d.getUTCFullYear(),mo=d.getUTCMonth()+1,dd=d.getUTCDate(),h=d.getUTCHours(),m=d.getUTCMinutes(),s=d.getUTCSeconds(),wd=d.getUTCDay(),jan=Date.UTC(y,0,1),day=Math.floor((Date.UTC(y,mo-1,dd)-jan)/864e5)+1;
  const iso=()=>{const t=new Date(Date.UTC(y,mo-1,dd));t.setUTCDate(t.getUTCDate()+4-(t.getUTCDay()||7));return Math.ceil(((t-Date.UTC(t.getUTCFullYear(),0,1))/864e5+1)/7);};
  return [0,0,s,m,m*100+s,h,h*100+m,h*1e4+m*100+s,dd,mo,mo*100+dd,y,y*100+mo,y*1e4+mo*100+dd,day,h*60+m,iso(),Math.floor((day+new Date(jan).getUTCDay()-1)/7)+1,wd||7,wd+1,0][f]??0;
 }
 const hhmm=v=>{if(!finite(v))return null;const h=Math.floor(v/100),m=Math.round(v%100);return h<0||h>24||m<0||m>59?null:h*60+m;};
 // A week of [minute of the week, state] changes from the three day groups.
 function week(p){
  const list=[];for(let d=0;d<7;d++){const g=d<5?'wd':d===5?'sat':'sun',a=hhmm(p[g+'On']),b=hhmm(p[g+'Off']);if(a!==null&&b!==null&&b>a){list.push([d*1440+a,0],[d*1440+b,p.default]);}}return list;
 }
 const SPAN=[['sec',1],['min',60],['hr',3600],['day',86400],['month',2629800],['year',31557600]];
 const DIFF=[[0,'Always0'],...['Second','Minutes','Hours','Days','Month','Year'].map((l,k)=>[1<<k,l+'Integer']),...['Second','Minutes','Hours','Days','Month','Year'].map((l,k)=>[64+(1<<k),l+'Float'])];
 const moment=(date,time)=>{const d=finite(date)?Date.UTC(Math.floor(date/1e4),Math.floor(date/100)%100-1,date%100):0,t=finite(time)?Math.floor(time/1e4)*3600+Math.floor(time/100)%100*60+time%100:0;return d/1000+t;};
 const clock=(id,label,def)=>par(id,label,N,def,{dec:0,group:'Schedule Config'});
 const dates={
  EnumSchedule:{label:'Enum Schedule',name:'EnumSchedule',cat:'Date_Time',icon:'E',help:'A weekly occupancy schedule. Type the times as hhmm, for example 700 and 1800. Outside those times the state is Default Output. Out Time To Next counts the minutes to the next change.',
   slots:[out('current','Out Current',E,{opts:STATES}),out('next','Out Next',E,{opts:STATES}),out('toNext','Out Time To Next',N,{unit:'min',dec:0}),clock('wdOn','Mon to Fri Occupied From',700),clock('wdOff','Mon to Fri Occupied Until',1800),clock('satOn','Saturday Occupied From',null),clock('satOff','Saturday Occupied Until',null),clock('sunOn','Sunday Occupied From',null),clock('sunOff','Sunday Occupied Until',null),par('default','Default Output',E,1,{opts:STATES,group:'Schedule Config'})],
   exec:c=>{const d=c.now(),at=((d.getUTCDay()+6)%7)*1440+d.getUTCHours()*60+d.getUTCMinutes()+d.getUTCSeconds()/60,list=week(c.p);if(!list.length){c.o.current=c.o.next=c.p.default;c.o.toNext=11520;return;}
    const past=list.filter(([t])=>t<=at).pop()||list[list.length-1],next=list.find(([t])=>t>at)||[list[0][0]+10080,list[0][1]];c.o.current=past[1];c.o.next=next[1];c.o.toNext=Math.min(11520,Math.max(1,Math.ceil(next[0]-at)));}},
  CurrentDateTime:{label:'Current Date Time',name:'CurrentDateTime',cat:'Date_Time',icon:'timer',help:'The controller’s date and time as numbers, in three formats you choose. The simulated clock starts on a Monday at 7:00. Click it above the I/O tab to set it.',
   slots:[...[1,2,3].map(k=>out('out'+k,'Out'+k)),...[[1,13],[2,7],[3,15]].map(([k,d])=>par('format'+k,'Format Out '+k,E,d,{opts:FORMATS}))],exec:c=>{const d=c.now();for(const k of [1,2,3])c.o['out'+k]=stamp(d,c.p['format'+k]);}},
  DateAndTimeOperation:{label:'Date And Time Operation',name:'DateAndTimeOperation',cat:'Date_Time',icon:'timer',help:'Works out the time between two moments: Date2 and Time2 minus Date1 and Time1. Dates are yyyymmdd and times are hhmmss, as Current Date Time gives them.',
   slots:[...[1,2,3].map(k=>out('out'+k,'Out'+k)),inn('date1','Date1'),inn('time1','Time1'),inn('date2','Date2'),inn('time2','Time2'),par('operation','Operations',E,2,{opts:[[1,'Always0'],[2,'Subtract']]}),par('date2Par','Date2 Par',N,null,whole),par('time2Par','Time2 Par',N,null,whole),...[1,2,3].map(k=>par('format'+k,'Format Out '+k,E,0,{opts:DIFF}))],
   exec:c=>{const useDate=finite(c.i.date1)&&finite(c.v('date2')),useTime=finite(c.i.time1)&&finite(c.v('time2')),gap=c.p.operation===2?moment(useDate?c.v('date2'):null,useTime?c.v('time2'):null)-moment(useDate?c.i.date1:null,useTime?c.i.time1:null):0;
    for(const k of [1,2,3]){const f=c.p['format'+k],unit=SPAN.findIndex((_,n)=>(f&63)===1<<n),y=unit<0?0:gap/SPAN[unit][1];c.o['out'+k]=f&64?y:Math.trunc(y);}}}};

 // ---- Util ----
 const constant=(n,t)=>{const kind=t===B?'Boolean':'Numeric',list=LETTERS.slice(0,n);return {label:`Const${n} ${kind}`,name:`Const${n}${kind}`,cat:'Util',icon:t===B?'B':'N',help:`${n===2?'Two':'Five'} fixed ${t===B?'true or false values':'numbers'} in one block. They can only be changed in the program, not over BACnet.`,
  slots:[...list.map(l=>out('out'+l,'Out '+l,t)),...list.map(l=>par('value'+l,'Value '+l,t,0))],exec:c=>{for(const l of list)c.o['out'+l]=c.p['value'+l];}};};
 const util={
  PrevValue:{label:'Prev Value',name:'PrevValue',cat:'Util',icon:'wave',help:'Remembers the last cycle. Out Previous is the value In had one cycle ago, and Out Deviation is true for one cycle after a change.',
   slots:[out('out','Out'),out('previous','Out Previous'),out('deviation','Out Deviation',B),inn('in','In')],exec:c=>{const v=c.i.in,was=c.s.was===undefined?v:c.s.was;c.o.out=v;c.o.previous=was;c.o.deviation=was!==v;c.s.was=v;}},
  Const2Numeric:constant(2,N),Const5Numeric:constant(5,N),Const2Boolean:constant(2,B),Const5Boolean:constant(5,B),
  SavePermanent:{label:'Save Permanent',name:'SavePermanent',cat:'Util',icon:'list',help:'Keeps a value through a power failure. In is written to flash when it moves by Delta For Writing or after Forced Write Period, and Out starts at the saved value after a restart. Try it with Actions, Restart Controller on the device.',
   slots:[out('out','Out'),{...inn('enable','Enable',B),on:false},inn('in','In'),par('delta','Delta For Writing',N,0.1),par('period','Forced Write Period',N,0,{unit:'hr',dec:1}),par('writes','Max Writes Per Week',N,150,whole)],
   live:()=>({saved:null,count:0}),keep:cell=>({saved:cell.live.saved}),
   exec:c=>{const s=c.s,v=c.i.in,l=c.live;if(!s.started){s.started=true;s.week=0;s.t=0;if(c.boot&&valid(l.saved)){c.o.out=l.saved;return;}}
    c.o.out=v;s.t+=c.dt;s.week+=c.dt;if(s.week>=604800){s.week=0;l.count=0;}if(!enabled(c)||!finite(v)||l.count>=c.p.writes)return;
    const moved=valid(c.p.delta)&&(!valid(l.saved)||(v!==l.saved&&Math.abs(v-l.saved)>=c.p.delta)),due=c.p.period>0&&s.t>=c.p.period*3600;if(moved||due){l.saved=v;l.count++;s.t=0;}}},
  EvaluateBacnetStatusFlags:{label:'Evaluate Bacnet Status Flags',name:'EvaluateBacnetStatusFlags',cat:'Util',icon:'select',help:'Splits the Status Flags number of a BACnet block into In Alarm, Fault, Overridden and Out Of Service.',
   slots:[out('alarm','In Alarm',B),out('fault','Fault',B),out('overridden','Overridden',B),out('oos','Out Of Service',B),inn('in','In')],
   exec:c=>{const v=finite(c.i.in)?Math.trunc(c.i.in):null;for(const [id,bit]of [['alarm',1],['fault',2],['overridden',4],['oos',8]])c.o[id]=v===null?null:(v&bit)!==0;}},
  TextA:{label:'Text A',name:'TextA',cat:'Util',icon:'text',help:'A block that only holds a note. Right-click it and choose Actions, Annotation to write the note.',slots:[],exec:()=>{}},
  SystemA:{label:'System A',name:'SystemA',cat:'Util',icon:'gear',help:'System information: always false, always true, the unit system (1 is Imperial), or a pulse of one cycle after the controller powers up.',
   slots:[out('out','Out',N,whole),inn('in','In'),par('operation','Operation',E,0,{opts:[[0,'AlwaysOff'],[1,'AlwaysOn'],[2,'EngUnitTemperature'],[3,'PowerUp']],row:'P: Operation'})],exec:c=>{c.o.out=[0,1,1,c.boot?1:0][c.p.operation];}}};

 // ---- Outputs ----
 const DIRECTION=[[1,'Off'],[2,'Direct'],[3,'Reverse']],RELAYS=[[0,'NotConnected'],...IrmModels.PINS.BoTerminal.slice(0,8).map((l,k)=>[k+1,l]),[11,'AC1'],[12,'AC2'],...IrmModels.PINS.BoTerminal.slice(8).map((l,k)=>[l[0]==='T'?97+k:k+(l[0]==='D'?23:25),l])],relay=n=>RELAYS.find(([k])=>k===n&&n)?.[1]||'';
 const outputs={
  Floating:{label:'Floating',name:'Floating',cat:'Outputs',icon:'list',help:'Drives a three-wire actuator with an open relay and a close relay. It works out the position from the run times, and drives a little longer at the ends to stay in step. It switches its two relays directly, so they need no BO terminal.',
   relays:p=>[p.close,p.open].filter(Boolean).map(relay),
   slots:[out('pos','Out Virtual Pos',N,pct),out('status','Out Movement Status',E,{opts:[[1,'Stopped'],[2,'Opening'],[3,'Closing']],plain:true}),out('testing','Out Self Test Running',B),out('cause','Out Cause',N,whole),inn('enable','Enable',B),inn('in','In',N,pct),inn('manual','Manual',N,pct),inn('interlock','Interlock',B),inn('selfTest','Self Test Cycle'),inn('exercise','Start Exercising',B),inn('operation','Operation',E,{opts:DIRECTION}),hid('rtClose','Runtime Close'),hid('rtOpen','Runtime Open'),
    par('operationPar','Operation Par',E,2,{opts:DIRECTION}),seconds('rtClosePar','Runtime Close Par',90),seconds('rtOpenPar','Runtime Open Par',90),par('hyst','Hyst',N,1,pct),par('synchPower','Synch Power Up',B,1),par('synch','Synch Operation',E,2,{opts:[[1,'None'],[2,'Close'],[3,'Open'],[4,'OpenAndClose']]}),par('close','Motor Close Terminal',E,0,{opts:RELAYS}),par('open','Motor Open Terminal',E,0,{opts:RELAYS}),par('overrun','Synch Overrun',N,1.25)],
   exec:c=>{const s=c.s,op=c.v('operation'),rc=Math.max(1,c.v('rtClose')||90),ro=Math.max(1,c.v('rtOpen')||90),over=Math.max(1,c.p.overrun||1);let cause=0,move=0,pos=null;
    const stop=c.b('enable')===false||op===1,test=finite(c.v('selfTest'))&&c.v('selfTest')>0&&c.b('interlock')!==false;
    if(stop||test)s.ready=false;
    if(stop){cause=op===1?512:16;}
    else if(test){s.test=((s.test??0)+c.dt)%(2*c.v('selfTest'));move=s.test<c.v('selfTest')?1:-1;cause=128;}
    else{s.test=undefined;
     if(!s.ready){s.ready=true;s.moving=false;s.at='';if(c.p.synchPower){s.home=rc*over;s.pos=null;}else{s.home=0;s.pos=50;}}
     if(s.home>0){s.home-=c.dt;move=-1;cause=1;if(s.home<=0){s.pos=0;s.at='close';}}
     else{let target=finite(c.i.in)?clamp(c.i.in,0,100):0;if(finite(c.i.manual)){target=clamp(c.i.manual,0,100);cause|=32;}if(c.b('interlock')===false){target=0;cause|=64;}
      if(rising(c,'ex',c.b('exercise'))&&!s.exercise)s.exercise=s.pos<=50?100:0;
      if(s.exercise!==undefined&&s.exercise!==null){cause|=256;if(s.pos===s.exercise)s.exercise=null;else target=s.exercise;}
      // At either end the motor runs on past the calculated time, so the model and the real valve agree again.
      const end=target<2&&c.p.synch!==1&&c.p.synch!==3?'close':target>98&&c.p.synch>=3?'open':'';
      if(!end){s.at='';s.extra=0;}
      if(end&&s.at!==end){const goal=end==='close'?0:100;move=end==='close'?-1:1;if(s.pos!==goal){s.pos=clamp(s.pos+move*100/(move<0?rc:ro)*c.dt,0,100);if(s.pos===goal)s.extra=(over-1)*(move<0?rc:ro);}else{s.extra=(s.extra||(over-1)*(move<0?rc:ro))-c.dt;if(s.extra<=0){s.at=end;s.extra=0;}}cause|=move<0?4:2;}
      else if(!end){const gap=target-s.pos,rate=100/(gap<0?rc:ro)*c.dt;if(!s.moving&&Math.abs(gap)>Math.max(0.05,c.p.hyst||0))s.moving=true;if(s.moving){if(Math.abs(gap)<=rate){s.pos=target;s.moving=false;}else{move=Math.sign(gap);s.pos+=move*rate;}}}
      pos=s.pos;}}
    const opens=op===3?-move:move;c.o.pos=pos;c.o.status=move>0?2:move<0?3:1;c.o.testing=!stop&&test;c.o.cause=cause;
    if(c.p.open)c.plant?.write(relay(c.p.open),opens>0?1:0);if(c.p.close)c.plant?.write(relay(c.p.close),opens<0?1:0);}},
  Pwm:{label:'Pwm',name:'Pwm',cat:'Outputs',icon:'list',help:'Switches a relay on for part of a fixed period. With a 100 s period and In at 30 %, Out Pwm is on for 30 s and off for 70 s. Link Out Pwm to a BO terminal.',
   slots:[out('pos','Out Virtual Pos',N,pct),out('pwm','Out Pwm',B),out('testing','Out Self Test Running',B),out('cause','Out Cause',N,whole),inn('enable','Enable',B),inn('in','In',N,pct),inn('manual','Manual',N,pct),inn('interlock','Interlock',B),inn('selfTest','Self Test Cycle'),inn('exercise','Start Exercising',B),inn('operation','Operation',E,{opts:DIRECTION}),hid('period','Pwm Period'),hid('zero','Zero Time'),hid('full','Full Time'),
    par('operationPar','Operation Par',E,2,{opts:DIRECTION,row:'P: Operation Par'}),seconds('periodPar','Pwm Period Par',150),par('zeroPar','Zero Time Par',N,0,pct),par('fullPar','Full Time Par',N,100,pct)],
   exec:c=>{const s=c.s,op=c.v('operation'),period=Math.max(c.dt,c.v('period')||150),zero=c.v('zero')||0,full=c.v('full')??100;let cause=0,x=finite(c.i.in)?clamp(c.i.in,0,100):0,on=false;c.o.testing=0;
    const test=finite(c.v('selfTest'))&&c.v('selfTest')>0;
    if(op===1||c.b('enable')===false){s.t=0;c.o.pos=op===1?null:0;c.o.pwm=op===3;c.o.cause=op===1?512:16;if(op===1)c.o.pwm=0;return;}
    if(finite(c.i.manual)){x=clamp(c.i.manual,0,100);cause|=32;}
    if(c.b('interlock')===false){s.t=0;c.o.pos=0;c.o.pwm=op===3;c.o.cause=cause|64;return;}
    if(test){s.test=((s.test??0)+c.dt)%(2*c.v('selfTest'));c.o.testing=1;c.o.cause=128;on=s.test<c.v('selfTest');c.o.pos=on?100:0;c.o.pwm=on!==(op===3);return;}s.test=undefined;
    const duty=(zero+x*(full-zero)/100)/100;if(x===0&&zero===0){s.t=0;on=false;}else{s.t=s.t||0;on=s.t<duty*period-1e-9;s.t+=c.dt;if(s.t>=period-1e-9)s.t=0;}
    c.o.pos=x;c.o.pwm=on!==(op===3);c.o.cause=cause;}},
  Stg123Outp:{label:'Stg123 Outp',name:'Stg123Outp',cat:'Outputs',icon:'list',help:'Switches one to three stages from a 0 to 100 % signal. Each stage has its own On and Off point. ThreeStagesTwoOutputs makes stage 3 by turning on both outputs, for example a 500 W and a 1000 W heater.',
   slots:[out('pos','Out Virtual Pos',N,pct),out('stage','Out Stage'),out('out1','Out1',B),out('out2','Out2',B),out('out3','Out3',B),out('testing','Out Self Test Running',B),out('cause','Out Cause',N,whole),inn('enable','Enable',B),inn('in','In',N,pct),inn('timer','Enable Timer',B),inn('manual','Manual',N,pct),inn('interlock','Interlock',B),inn('selfTest','Self Test Cycle'),
    ...[1,2,3].flatMap(k=>[hid('off'+k,`Stage${k} Off`),hid('on'+k,`Stage${k} On`)]),hid('minOff','Min Off Time'),hid('minOn','Min On Time'),par('operation','Operation',E,1,{opts:[[0,'Off'],[1,'OneStageOneOutput'],[2,'TwoStagesTwoOutputs'],[3,'ThreeStagesTwoOutputs'],[4,'ThreeStagesThreeOutputs']],row:'P: Operation'}),par('mode','Mode',E,0,{opts:[[0,'OneOutpAtATime'],[1,'SeveralOutpAtATime']]}),
    ...[[1,0,5],[2,5,50],[3,50,75]].flatMap(([k,a,b])=>[par('off'+k+'Par',`Stage${k} Off Par`,N,a,pct),par('on'+k+'Par',`Stage${k} On Par`,N,b,pct)]),seconds('minOffPar','Min Off Time Par'),seconds('minOnPar','Min On Time Par')],
   exec:c=>{const s=c.s,op=c.p.operation,max=[0,1,2,3,3][op];s.n=s.n||0;let x=finite(c.i.in)?c.i.in:0,cause=0,force=null;c.o.testing=0;
    if(op===0){force=0;cause=2048;}else if(c.b('enable')===false){force=0;cause=16;}else if(c.b('interlock')===false){force=0;cause=64;}
    else if(finite(c.v('selfTest'))&&c.v('selfTest')>0){s.test=((s.test??0)+c.dt)%(2*c.v('selfTest'));force=s.test<c.v('selfTest')?max:0;cause=128;c.o.testing=1;}else{s.test=undefined;if(finite(c.i.manual)){x=c.i.manual;cause=32;}}
    s.on=(s.on??Infinity)+c.dt;s.off=(s.off??Infinity)+c.dt;
    if(force!==null)s.n=force;else{let n=Math.min(s.n,max);while(n<max&&x>c.v('on'+(n+1)))n++;while(n>0&&x<=c.v('off'+n))n--;
     const timed=c.b('timer')!==false;if(timed&&s.on<(c.v('minOn')||0))cause|=1024;else if(timed&&s.off<(c.v('minOff')||0))cause|=512;else if(n!==s.n){const next=timed&&(c.v('minOn')||c.v('minOff'))?s.n+Math.sign(n-s.n):n;if(next>s.n)s.on=0;else s.off=0;s.n=next;}}
    const n=s.n,many=c.p.mode===1;c.o.stage=n;c.o.pos=max?n*100/max:0;
    if(op===3){c.o.out1=n===1||n===3;c.o.out2=n>=2;c.o.out3=0;}else for(let k=1;k<=3;k++)c.o['out'+k]=many?n>=k:n===k;c.o.cause=cause;}}};

 // ---- Data ----
 const data={
  Alarm:{label:'Alarm',name:'Alarm',cat:'DataFunction',icon:'list',help:'Alarm Status turns true when Value stays above High Limit or below Low Limit for Preset Time. It then stays true for at least Post Time.',
   slots:[out('status','Alarm Status',B),inn('value','Value'),inn('high','High Limit'),inn('low','Low Limit'),inn('preset','Preset Time'),inn('post','Post Time'),inn('disable','Disable',B),par('highPar','High Limit Par',N,0),par('lowPar','Low Limit Par',N,0),seconds('presetPar','Preset Time Par'),seconds('postPar','Post Time Par')],
   exec:c=>{const s=c.s,v=c.i.value,h=c.v('high'),l=c.v('low');if(c.b('disable')===true||!valid(v)){s.on=false;s.t=0;c.o.status=0;return;}
    const bad=(valid(h)&&v>h)||(valid(l)&&v<l);if(!s.on){s.t=bad?(s.t||0)+c.dt:0;if(bad&&s.t>=(c.v('preset')||0)){s.on=true;s.held=0;s.t=0;}}else{s.held+=c.dt;if(!bad&&s.held>=(c.v('post')||0)){s.on=false;s.t=0;}}c.o.status=!!s.on;}},
  Counter:{label:'Counter',name:'Counter',cat:'DataFunction',icon:'list',help:'Adds Count Value each time Input goes from false to true. A negative Count Value counts down. Preset true sets the count to Preset Value.',
   slots:[out('count','Count'),inn('input','Input',B),inn('enable','Enable',B),inn('preset','Preset',B),inn('presetValue','Preset Value'),inn('countValue','Count Value'),inn('stop','Stop At Zero',B),par('inputPar','Input Par',B),par('enablePar','Enable Par',B),par('presetPar','Preset Par',B),par('presetValuePar','Preset Value Par'),par('countValuePar','Count Value Par'),par('stopPar','Stop At Zero Par',B)],
   exec:c=>{const s=c.s;s.n=s.n||0;const edge=rising(c,'last',c.b('input'));if(c.b('preset')===true)s.n=c.v('presetValue')||0;
    else if(edge&&enabled(c)){const step=c.v('countValue')??1,next=s.n+step;s.n=c.b('stop')===true&&(s.n===0&&step<0||s.n>0&&next<0||s.n<0&&next>0)?0:next;}c.o.count=s.n;}}};

 // ---- Zone arbitration ----
 const OCC=[[0,'Occupied'],[1,'Unoccupied'],[2,'Bypass'],[3,'Standby'],[255,'Null']],SCHED=OCC.filter(([n])=>n!==2);
 const state=(v,list)=>finite(v)&&list.includes(v)?v:255;
 const temps=['resetInput','reset0','reset100','resetAmount','occ','stby','unocc'],tempLabels=['Reset Input','Reset0 Pct','Reset100 Pct','Reset Amount','Occupied Setpoint','Standby Setpoint','Unoccupied Setpoint'];
 const six=[['occCool','Occ Cool Sp'],['occHeat','Occ Heat Sp'],['stbyCool','Stby Cool Sp'],['stbyHeat','Stby Heat Sp'],['unoccCool','Un Occ Cool Sp'],['unoccHeat','Un Occ Heat Sp']];
 const MODES=[[0,'Cool'],[1,'Reheat'],[2,'Heat'],[3,'EmergencyHeat'],[255,'Off']];
 const zone={
  GeneralSetpointCalculator:{label:'General Setpoint Calculator',name:'GeneralSetpointCalculator',cat:'ZoneArbitration',icon:'list',help:'Picks a setpoint by occupancy: occupied, standby or unoccupied. In occupied and bypass it can add a reset that grows with Reset Input.',
   slots:[out('eff','Eff Setpoint'),inn('state','Eff Occ Current State',E,{opts:OCC}),...temps.map((id,k)=>inn(id,tempLabels[k])),...temps.map((id,k)=>par(id+'Par',tempLabels[k]+' Par'))],
   exec:c=>{const st=state(c.i.state,[0,1,2,3]);if(st===1){c.o.eff=c.v('unocc');return;}if(st===3){c.o.eff=c.v('stby');return;}
    const sp=c.v('occ'),[x,a,b,amount]=['resetInput','reset0','reset100','resetAmount'].map(c.v);if(!valid(sp)){c.o.eff=null;return;}
    c.o.eff=sp+([x,a,b,amount].every(finite)&&a!==b?amount*clamp((x-a)/(b-a),0,1):0);}},
  OccupancyArbitrator:{label:'Occupancy Arbitrator',name:'OccupancyArbitrator',cat:'ZoneArbitration',icon:'list',help:'Decides the occupancy state from the schedule, a wall module override, a network override and an occupancy sensor. An override always beats the schedule.',
   slots:[out('eff','Eff Occ Curr State',E,{opts:OCC}),out('override','Man Ovrd State',E,{opts:OCC}),inn('schedule','Schedule Current State',E,{opts:SCHED}),inn('wall','Wall Module Ovrd',E,{opts:OCC}),inn('network','Network Man Occ',E,{opts:OCC}),inn('sensor','Occ Sensor',E,{opts:[[0,'Occupied'],[1,'Unoccupied'],[255,'Null']]}),par('wins','Net Last In Wins',E,0,{opts:[[0,'NetworkWins'],[1,'LastInWins']]}),par('sensorOp','Occ Sensor Operation',E,0,{opts:[[0,'ConferenceRoom'],[1,'UnoccupiedCleaningCrew'],[2,'UnoccupiedTenant']]})],
   exec:c=>{const s=c.s,all=[0,1,2,3],wall=state(c.i.wall,all),net=state(c.i.network,all),sched=state(c.i.schedule,[0,1,3]),sensor=state(c.i.sensor,[0,1]);
    if(s.ovrd===undefined)s.ovrd=net!==255?net:wall;else if(c.p.wins===1){if(net!==s.net)s.ovrd=net;else if(wall!==s.wall)s.ovrd=wall;}
    if(c.p.wins!==1)s.ovrd=net!==255?net:wall;s.net=net;s.wall=wall;c.o.override=s.ovrd;
    let eff;if(s.ovrd!==255)eff=s.ovrd===2&&sched===0?0:s.ovrd;else if(sched===0)eff=sensor===1?3:0;else if(sched===1)eff=sensor===0?[1,3,0][c.p.sensorOp]:1;else if(sched===3)eff=3;else eff=sensor===1?1:0;
    c.o.eff=eff;}},
  SetTemperatureMode:{label:'Set Temperature Mode',name:'SetTemperatureMode',cat:'ZoneArbitration',icon:'list',help:'Decides between cooling, reheat, heating and off from the thermostat switch, a network command, the supply air and the room temperature. Eff Sp is the cooling or heating setpoint that goes with it.',
   slots:[out('sp','Eff Sp'),out('mode','Eff Temp Mode',E,{opts:MODES}),inn('sys','Sys Switch',E,{opts:[[0,'Ss_Auto'],[1,'Ss_Cool'],[2,'Ss_Heat'],[3,'Ss_Emergency_Heat'],[255,'Ss_Off']]}),inn('cmd','Cmd Mode',E,{opts:[[0,'Cmd_Auto_Mode'],[1,'Cmd_Heat_Mode'],[2,'Cmd_Cool_Mode'],[3,'Cmd_Off_Mode'],[4,'Cmd_Emerg_Heat_Mode'],[255,'Cmd_Nul_Mode']]}),inn('supply','Supply Temp'),inn('space','Space Temp'),inn('heat','Eff Heat Sp'),inn('cool','Eff Cool Sp'),inn('auto','Allow Auto Change',B),par('autoPar','Allow Auto Change Par',B,1),par('type','Control Type',E,0,{opts:[[0,'CvAhu'],[1,'Vav']]})],
   exec:c=>{const s=c.s,cool=c.i.cool;let heat=c.i.heat;const allow=c.b('auto')!==false&&finite(heat)&&finite(cool);if(allow&&heat>cool)heat=cool;
    const cmd=finite(c.i.cmd)?c.i.cmd:255,sys=finite(c.i.sys)?c.i.sys:0,room=c.i.space,supply=c.i.supply,vav=c.p.type===1,warm=vav?1:2;let mode;
    // Cool changes to the warm mode below both setpoints, and back above both, with 1 degree in between.
    const swing=()=>{if(!finite(room))return vav?0:2;let m=s.mode===warm||(vav&&s.mode===2)?warm:0;if(allow){if(m===0&&room<heat&&room<cool-1)m=warm;else if(m===warm&&room>cool&&room>heat+1)m=0;}return m;};
    if(cmd===3)mode=255;else if(!vav){if(cmd===4)mode=3;else if(cmd===2)mode=0;else if(cmd===1||(cmd>4&&cmd<255))mode=2;else if(sys===1)mode=0;else if(sys===3)mode=3;else if(sys===255)mode=255;else if(sys===2||sys>3)mode=2;else mode=swing();}
    else if(cmd===4)mode=2;else if(cmd>4&&cmd<255)mode=0;
    else if(finite(supply))mode=supply>75?(cmd===2?0:2):supply<70?(cmd===2?0:swing()):s.mode===2?2:swing();
    else if(cmd===1)mode=2;else if(cmd===2)mode=0;else if(sys===1)mode=0;else if(sys===2||sys===3)mode=2;else if(sys===255)mode=255;else mode=swing();
    s.mode=mode;c.o.mode=mode;c.o.sp=mode===0?cool:heat;}},
  TemperatureSetpointCalculator:{label:'Temperature Setpoint Calculator',name:'TemperatureSetpointCalculator',cat:'ZoneArbitration',icon:'list',help:'Gives the heating and cooling setpoints for the current occupancy. A Setpoint below 10 works as an offset, 10 or more as the middle of the band. The ramp rates warm up or cool down the room before the next occupied time.',
   slots:[out('heat','Eff Heat Sp'),out('cool','Eff Cool Sp'),inn('state','Eff Occ Current State',E,{opts:OCC}),inn('next','Sch Next State',E,{opts:SCHED}),inn('tuncos','Sch T U N C O S',N,{unit:'min'}),inn('sp','Setpoint'),inn('heatRate','Heat Ramp Rate'),inn('coolRate','Cool Ramp Rate'),inn('override','Man Ovrd State',E,{opts:OCC}),...six.map(([id,l])=>inn(id,l)),par('heatRatePar','Heat Ramp Rate Par'),par('coolRatePar','Cool Ramp Rate Par'),...six.map(([id,l])=>par(id+'Par',l+' Par'))],
   exec:c=>{const st=state(c.i.state,[0,1,2,3]),sp=finite(c.i.sp)?c.i.sp:0,at=(h,k)=>{const a=c.v(h),b=c.v(k);if(!finite(a)||!finite(b))return [a,b];const half=(b-a)/2;return sp<10?[a+sp,b+sp]:[sp-half,sp+half];};
    const occ=at('occHeat','occCool'),stby=at('stbyHeat','stbyCool');let [h,k]=st===1?[c.v('unoccHeat'),c.v('unoccCool')]:st===3?stby:occ;
    // Recovery: before the next occupied or standby period the setpoints ramp toward it, unless someone overrode the zone.
    const next=state(c.i.next,[0,3]),left=c.i.tuncos;if(st===1&&next!==255&&finite(left)&&state(c.i.override,[0,1,2,3])===255){const [nh,nk]=next===3?stby:occ,hr=c.v('heatRate'),kr=c.v('coolRate');if(finite(hr)&&finite(nh)&&finite(h))h=Math.max(h,nh-hr*left/60);if(finite(kr)&&finite(nk)&&finite(k))k=Math.min(k,nk+kr*left/60);}
    c.o.heat=h;c.o.cool=k;}}};

 Object.assign(IRM.blocks,physical,network,arithmetic,bits,loops,comparison,select,timing,dates,util,outputs,data,zone);
})();

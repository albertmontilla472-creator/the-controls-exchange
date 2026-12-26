// IEC 61131-3 data types: ranges, wrapping, literals and how a value is written. Values are plain numbers, booleans and strings.
// TIME and TOD count milliseconds, LTIME nanoseconds, DATE and DT seconds since 1970, as in the real runtime.
const QxTypes=(()=>{
 // name: [kind, bits, signed]
 const E={BOOL:['bool',1],BIT:['bool',1],BYTE:['bits',8],WORD:['bits',16],DWORD:['bits',32],LWORD:['bits',64],SINT:['int',8,1],INT:['int',16,1],DINT:['int',32,1],LINT:['int',64,1],USINT:['int',8],UINT:['int',16],UDINT:['int',32],ULINT:['int',64],REAL:['real',32,1],LREAL:['real',64,1],STRING:['str',0],WSTRING:['str',0],TIME:['time',32],LTIME:['time',64],DATE:['date',32],TOD:['date',32],DT:['date',32]};
 const ALIAS={TIME_OF_DAY:'TOD',DATE_AND_TIME:'DT'};
 const T=Object.fromEntries(Object.entries(E).map(([n,[kind,bits,signed]])=>[n,Object.freeze({k:n,kind,bits,signed:!!signed,name:n==='TOD'?'TIME_OF_DAY':n==='DT'?'DATE_AND_TIME':n})]));
 const elem=n=>T[ALIAS[n]||n]||null,str=(n=80,wide)=>({k:wide?'WSTRING':'STRING',kind:'str',bits:0,max:n,name:(wide?'WSTRING':'STRING')+(n===80?'':'('+n+')')});
 const arr=(dims,of)=>({k:'ARRAY',kind:'array',dims,of,name:'ARRAY ['+dims.map(d=>d.join('..')).join(', ')+'] OF '+of.name});
 const ptr=(of,ref)=>({k:ref?'REFERENCE':'POINTER',kind:ref?'ref':'ptr',of,name:(ref?'REFERENCE':'POINTER')+' TO '+of.name});
 const isInt=t=>t.kind==='int'||t.kind==='enum',isBits=t=>t.kind==='bits',isReal=t=>t.kind==='real',isNum=t=>isInt(t)||isReal(t),isTime=t=>t.kind==='time',isDate=t=>t.kind==='date',isBool=t=>t.kind==='bool',isStr=t=>t.kind==='str',isElem=t=>['bool','bits','int','real','str','time','date','enum','ptr'].includes(t.kind);
 const base=t=>t.kind==='enum'?t.base||T.INT:t;
 const POW=[...Array(65)].map((_,i)=>2**i),FR=new Float32Array(1),fround=v=>{FR[0]=v;return FR[0];};
 // Fits a number into a type the way the hardware does: too large values wrap around.
 function wrap(v,t){
  t=base(t);switch(t.kind){
   case 'bool':return !!v;case 'real':return t.bits===32?fround(v):+v;case 'str':{const s=String(v);return t.max&&s.length>t.max?s.slice(0,t.max):s;}
   case 'int':case 'bits':case 'time':case 'date':{
    if(typeof v==='boolean')v=v?1:0;if(!Number.isFinite(v))return t.signed?-POW[t.bits-1]:0;v=Math.trunc(v);const lo=t.signed?-POW[t.bits-1]:0,hi=t.signed?POW[t.bits-1]-1:POW[t.bits]-1;if(v>=lo&&v<=hi)return v===0?0:v;
    if(t.bits===64)return Number(t.signed?BigInt.asIntN(64,BigInt(v)):BigInt.asUintN(64,BigInt(v)));const m=POW[t.bits];v=((v%m)+m)%m;return t.signed&&v>hi?v-m:v;}
   default:return v;}
 }
 const range=t=>{t=base(t);return t.signed?[-POW[t.bits-1],POW[t.bits-1]-1]:[0,POW[t.bits]-1];},fits=(v,t)=>{const [a,b]=range(t);return v>=a&&v<=b;};
 // Rounding of REAL_TO_INT: to the nearest whole number, .5 away from zero.
 const nearest=v=>v<0?-Math.round(-v):Math.round(v);
 // ---- Start values ----
 function zero(t){
  switch(t.kind){case 'bool':return false;case 'str':return '';case 'ptr':case 'ref':return null;case 'enum':return t.values[0]?.v??0;case 'date':case 'time':case 'int':case 'bits':case 'real':return 0;
   case 'array':{const make=k=>{const [a,b]=t.dims[k],n=b-a+1;return Array.from({length:n},()=>k+1<t.dims.length?make(k+1):zero(t.of));};return make(0);}
   case 'struct':{const o={};for(const f of t.fields)o[f.key]=zero(f.type);return o;}
   default:return null;}
 }
 const copy=v=>v===null||typeof v!=='object'?v:Array.isArray(v)?v.map(copy):v.isRef||v.pou?v:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,copy(x)]));
 // ---- Durations and dates ----
 const two=n=>String(n).padStart(2,'0');
 function duration(ms){if(!ms)return 'T#0ms';let r=Math.trunc(ms),o='';for(const [u,n]of [['d',864e5],['h',36e5],['m',6e4],['s',1e3],['ms',1]]){const q=Math.floor(r/n);if(q)o+=q+u;r-=q*n;}return 'T#'+o;}
 function longDuration(ns){if(!ns)return 'LTIME#0ns';let r=Math.trunc(ns),o='';for(const [u,n]of [['d',864e11],['h',36e11],['m',6e10],['s',1e9],['ms',1e6],['us',1e3],['ns',1]]){const q=Math.floor(r/n);if(q)o+=q+u;r-=q*n;}return 'LTIME#'+o;}
 const day=s=>{const d=new Date(s*1000);return d.getUTCFullYear()+'-'+(d.getUTCMonth()+1)+'-'+d.getUTCDate();},clock=ms=>{const s=Math.floor(ms/1000);return Math.floor(s/3600)+':'+Math.floor(s/60)%60+':'+s%60+(ms%1000?'.'+String(ms%1000).padStart(3,'0').replace(/0+$/,''):'');};
 function realText(v,bits=32){if(Number.isNaN(v))return '#NaN';if(!Number.isFinite(v))return v>0?'#Inf':'-#Inf';if(v===0)return '0';const s=bits===32?String(+v.toPrecision(7)):String(+v.toPrecision(15));return s.includes('e')?s.replace('e','E'):s;}
 // How the online view writes a value. base: 10, 2 or 16.
 function show(v,t,radix=10){
  if(v===undefined)return '???';switch(t.kind){
   case 'bool':return v?'TRUE':'FALSE';case 'real':return realText(v,t.bits);case 'str':return "'"+v+"'";case 'time':return t.bits===64?longDuration(v):duration(v);
   case 'date':return t.k==='DATE'?'D#'+day(v):t.k==='TOD'?'TOD#'+clock(v):'DT#'+day(Math.floor(v/86400)*86400)+'-'+clock((v%86400)*1000);
   case 'enum':{const e=t.values.find(e=>e.v===v);return e?e.name:String(v);}case 'ptr':return v?'16#'+(v.at||4096).toString(16).toUpperCase().padStart(8,'0'):'16#00000000';
   case 'int':case 'bits':if(radix===16)return '16#'+(v<0?v+POW[t.bits]:v).toString(16).toUpperCase().padStart(t.bits/4,'0');if(radix===2)return '2#'+(v<0?v+POW[t.bits]:v).toString(2).padStart(t.bits,'0');return String(v);default:return '';}
 }
 // ---- Literals ----
 const UNIT={d:864e5,h:36e5,m:6e4,s:1e3,ms:1,us:1e-3,ns:1e-6};
 // Text behind T# → milliseconds, or null.
 function readDuration(s){s=s.replace(/_/g,'').toLowerCase();const neg=s[0]==='-';if(neg)s=s.slice(1);if(!s)return null;let ms=0,last=9;const order=['d','h','m','s','ms','us','ns'];while(s){const m=/^(\d+(?:\.\d+)?)(ms|us|ns|d|h|m|s)/.exec(s);if(!m)return null;const k=order.indexOf(m[2]);if(last!==9&&k<=last)return null;last=k;ms+=+m[1]*UNIT[m[2]];s=s.slice(m[0].length);}return neg?-ms:ms;}
 const readDate=s=>{const m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);if(!m)return null;const t=Date.UTC(+m[1],m[2]-1,+m[3]);return new Date(t).getUTCDate()===+m[3]&&+m[2]<=12?t/1000:null;},readClock=s=>{const m=/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}(?:\.\d+)?))?$/.exec(s);if(!m||+m[1]>23||+m[2]>59||+(m[3]||0)>=60)return null;return Math.round((+m[1]*3600+m[2]*60+ +(m[3]||0))*1000);};
 // Reads what a person types as a value for a variable: Prepared value, start value of a tag. Gives {v} or {err}.
 function parse(text,t){
  const s=text.trim(),u=s.toUpperCase(),no={err:"'"+s+"' is not a value of type "+t.name+'.'};if(!s)return no;
  switch(t.kind){
   case 'bool':return /^(BOOL#)?(TRUE|1)$/.test(u)?{v:true}:/^(BOOL#)?(FALSE|0)$/.test(u)?{v:false}:no;
   case 'real':{const x=Number(u.replace(/^L?REAL#/,'').replace(/_/g,''));return Number.isFinite(x)?{v:wrap(x,t)}:no;}
   case 'str':{const q=/^'(.*)'$/.exec(s)||/^"(.*)"$/.exec(s);return {v:wrap(q?q[1]:s,t)};}
   case 'time':{const m=/^(?:L?T(?:IME)?#)?(.*)$/i.exec(s),x=readDuration(m[1]);return x===null||x<0?no:{v:wrap(t.bits===64?x*1e6:x,t)};}
   case 'date':{const m=/^(?:[A-Z_]+#)?(.*)$/i.exec(s)[1];if(t.k==='DATE'){const x=readDate(m);return x===null?no:{v:x};}if(t.k==='TOD'){const x=readClock(m);return x===null?no:{v:x};}const q=/^(\d+-\d+-\d+)-(.*)$/.exec(m),a=q&&readDate(q[1]),b=q&&readClock(q[2]);return q&&a!==null&&b!==null?{v:a+Math.floor(b/1000)}:no;}
   case 'enum':{const e=t.values.find(e=>e.name.toUpperCase()===u.split('.').pop());if(e)return {v:e.v};}// falls through to the number
   case 'int':case 'bits':{const m=/^(?:[A-Z]+#)?(?:(2|8|16)#)?(-?[0-9A-F_]+)$/.exec(u);if(!m)return no;const d=m[2].replace(/_/g,''),r=+(m[1]||10);if(!(r===10?/^-?\d+$/:r===2?/^[01]+$/:r===8?/^[0-7]+$/:/^[0-9A-F]+$/).test(d))return no;const x=parseInt(d,r);return fits(x,t)?{v:x}:{err:s+' does not fit into '+t.name+' ('+range(t).join(' to ')+').'};}
   default:return no;}
 }
 return {T,elem,str,arr,ptr,E,ALIAS,isInt,isBits,isReal,isNum,isTime,isDate,isBool,isStr,isElem,base,wrap,range,fits,nearest,zero,copy,show,duration,readDuration,readDate,readClock,parse,realText,two};
})();
if(typeof module!=='undefined')module.exports=QxTypes;

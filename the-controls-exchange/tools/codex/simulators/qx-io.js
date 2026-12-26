// PCD3 I/O modules: channels, ranges and the numbers they give the program. Source: Saia manual 27-600 and data sheet 34-009.
// A channel holds what is on the terminal in real units (V, mA, °C, on/off); raw() is the number the controller reads.
const QxIo=(()=>{
 const T=QxTypes.T,round=Math.round,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 // Resistance of the sensors
 const pt1000=t=>1000*(1+3.9083e-3*t-5.775e-7*t*t-(t<0?4.183e-12*(t-100)*t**3:0)),ni1000=t=>1000+5.485*t+6.65e-3*t*t+2.805e-8*t**4-2e-14*t**6,niLs=t=>1000*(1+4.5e-3*t+6.6e-6*t*t);
 const divider=(r,full)=>clamp(round(full*4*r/(7500+r)),0,full);
 // Input modes: [label, unit, low, high, step, raw number for a value, unit of the raw number, start]
 const M={V10:['0–10 V','V',0,10,.1],MA20:['0–20 mA','mA',0,20,.1],PT:['Pt1000','°C',-50,150,.5],NI:['Ni1000','°C',-50,150,.5]};
 const lin=(max,full)=>v=>clamp(round(v/max*full),0,full);
 const IN340={'0–10 V (V)':['V',0,10,.1,lin(10,4095),0],'0–2.5 V (V/4)':['V',0,2.5,.05,lin(2.5,4095),0],'0–20 mA (C)':['mA',0,20,.1,lin(20,4095),0],'Pt1000 (T)':['°C',-50,400,.5,t=>divider(pt1000(t),4095),21],'Ni1000 (T)':['°C',-50,200,.5,t=>divider(ni1000(t),4095),21]};
 const IN380={'Voltage ±10 V':['V',-10,10,.1,v=>round(v*1000),0,'mV'],'Current ±20 mA':['mA',-20,20,.1,v=>round(v*1000),0,'µA'],'Pt1000':['°C',-50,400,.1,t=>round(t*10),21,'0.1 °C'],'Ni1000':['°C',-50,200,.1,t=>round(t*10),21,'0.1 °C'],'Ni1000 L&S':['°C',-30,130,.1,t=>round(t*10),21,'0.1 °C'],'Resistance 0–2500 Ω':['Ω',0,2500,1,v=>round(v*10),1000,'0.1 Ω'],'Diode 0–5 V':['V',0,5,.01,v=>round(v*1000),0,'mV']};
 const one=(label,def)=>({modes:{[label]:def}});
 const AI=(n,text,modes,start,bits)=>({kind:'ai',count:n,text,modes,start,bits,type:T.INT}),AO=(n,text,unit,lo,hi,full,more)=>({kind:'ao',count:n,text,unit,lo,hi,full,type:T.INT,...more}),DI=(n,text)=>({kind:'di',count:n,text,type:T.BOOL}),DO=(n,text,more)=>({kind:'do',count:n,text,type:T.BOOL,...more});
 // [5 V, V+] = current the module takes from the bus in mA
 const MODS={
  E110:{...DI(8,'8 digital inputs 24 VDC, 8 ms'),bus:[24,0]},E160:{...DI(16,'16 digital inputs 24 VDC, 8 ms, ribbon cable'),bus:[10,0]},E165:{...DI(16,'16 digital inputs 24 VDC, 8 ms, spring terminals'),bus:[10,0]},E610:{...DI(8,'8 isolated digital inputs 24 VDC, 10 ms'),bus:[24,0]},
  A200:{...DO(4,'4 relays, make contacts, 2 A 250 VAC'),bus:[15,0]},A220:{...DO(6,'6 relays, make contacts, 2 A 250 VAC'),bus:[20,0]},A400:{...DO(8,'8 transistor outputs 0.5 A'),bus:[25,0]},A460:{...DO(16,'16 transistor outputs 0.5 A, ribbon cable'),bus:[10,0]},A465:{...DO(16,'16 transistor outputs 0.5 A, spring terminals'),bus:[10,0]},A810:{...DO(4,'4 relays with hand switches',{hand:4}),bus:[40,0]},
  W200:{...AI(8,'8 analog inputs 0–10 V, 10 bit',{'0–10 V':['V',0,10,.1,lin(10,1023),0]},'0–10 V',10),bus:[8,5]},W210:{...AI(8,'8 analog inputs 0–20 mA, 10 bit',{'0–20 mA':['mA',0,20,.1,lin(20,1023),4]},'0–20 mA',10),bus:[8,5]},
  W300:{...AI(8,'8 analog inputs 0–10 V, 12 bit',{'0–10 V':['V',0,10,.1,lin(10,4095),0]},'0–10 V',12),bus:[8,5]},W310:{...AI(8,'8 analog inputs 0–20 mA, 12 bit',{'0–20 mA':['mA',0,20,.1,lin(20,4095),4]},'0–20 mA',12),bus:[8,5]},
  W340:{...AI(8,'8 analog inputs V, mA, Pt1000 or Ni1000, 12 bit, jumper per channel',IN340,'Pt1000 (T)',12),jumper:true,bus:[8,20]},W380:{...AI(8,'8 universal analog inputs, set by software, already scaled',IN380,'Pt1000',13),bus:[25,25]},
  W400:{...AO(4,'4 analog outputs 0–10 V, 8 bit','V',0,10,255),bus:[1,30]},W600:{...AO(4,'4 analog outputs 0–10 V, 12 bit','V',0,10,4095),bus:[4,20]},W800:{...AO(4,'4 analog outputs 0–10 V, 3 with hand knobs, 10 bit','V',0,10,1023,{hand:3}),bus:[55,35]},
  W610:{...AO(4,'4 analog outputs, voltage or current, 12 bit','V',0,10,4095,{modes:{'0–10 V':['V',0,10],'±10 V':['V',-10,10],'0–20 mA':['mA',0,20]},start:'±10 V'}),bus:[110,0]}
 };
 for(const [k,m]of Object.entries(MODS)){m.k=k;m.order='PCD3.'+k;}
 const GROUPS=[['Digital inputs',['E110','E160','E165','E610']],['Digital outputs',['A200','A220','A400','A460','A465','A810']],['Analog inputs',['W200','W210','W300','W310','W340','W380']],['Analog outputs',['W400','W600','W610','W800']]];
 const SHORT={di:'DI',do:'DO',ai:'AI',ao:'AO'},isIn=m=>m.kind==='di'||m.kind==='ai';
 const module=(k,name)=>({mod:k,name:name||SHORT[MODS[k].kind]+'_'+k,ch:Array.from({length:MODS[k].count},()=>({v:'',note:'',...(MODS[k].modes?{mode:MODS[k].start}:{})}))});
 const mode=(s,i)=>{const m=MODS[s.mod];return m.modes?.[s.ch[i].mode||m.start]||null;};
 // Every channel with its address. Digital modules start on a new byte, analog channels take a word each.
 function channels(prj){
  const out=[];let I=0,Q=0;for(const [h,H]of (prj.racks||[]).entries())for(const [i,s]of H.slots.entries()){if(!s)continue;const m=MODS[s.mod],inn=isIn(m);let b=inn?I:Q;if(m.kind==='ai'||m.kind==='ao')b+=b%2;for(let c=0;c<m.count;c++)out.push({key:h+'.'+i+'.'+c,rack:h,slot:i,c,s,m,inn,area:inn?'I':'Q',byte:m.type===T.BOOL?b+(c>>3):b+c*2,bit:m.type===T.BOOL?c&7:null,addr:'%'+(inn?'I':'Q')+(m.type===T.BOOL?'X'+(b+(c>>3))+'.'+(c&7):'W'+(b/2+c)),name:SHORT[m.kind]+' '+c,type:m.type});b+=m.type===T.BOOL?Math.ceil(m.count/8):m.count*2;if(inn)I=b;else Q=b;}return out;
 }
 // Number for the program from what is on the terminal
 function raw(ch,val){const m=ch.m;if(m.kind==='di')return !!val;const d=mode(ch.s,ch.c);if(ch.s.ch[ch.c].wire==='open'&&/^(Pt|Ni)/.test(ch.s.ch[ch.c].mode||m.start))return m.k==='W340'?4095:d[4](d[2]);if(ch.s.ch[ch.c].wire==='short'&&/^(Pt|Ni)/.test(ch.s.ch[ch.c].mode||m.start))return m.k==='W340'?0:d[4](d[1]);return d[4](clamp(val,d[1],d[2]));}
 // What an output puts on the terminal
 function volts(ch,v){const m=ch.m,d=m.modes?m.modes[ch.s.ch[ch.c].mode||m.start]:[m.unit,m.lo,m.hi],n=clamp(v,0,m.full);return {v:d[1]+(d[2]-d[1])*n/m.full,unit:d[0]};}
 const start=ch=>ch.m.kind==='di'?false:ch.m.kind==='ai'?mode(ch.s,ch.c)[5]:0;
 // Load of the bus: the CPU feeds its own four slots, every C200 its own and the C100 behind it.
 function load(prj){const out=[];let cur=null;for(const H of prj.racks||[]){if(H.type!=='C100')out.push(cur={name:H.type==='CPU'?'PCD3.M6893':'PCD3.C200',max:H.type==='CPU'?[600,100]:[1500,200],use:[0,0]});for(const s of H.slots)if(s){const b=MODS[s.mod].bus;cur.use[0]+=b[0];cur.use[1]+=b[1];}}return out;}
 return {MODS,GROUPS,SHORT,module,mode,channels,raw,volts,start,load,isIn,pt1000,ni1000,niLs};
})();
if(typeof module!=='undefined')module.exports=QxIo;

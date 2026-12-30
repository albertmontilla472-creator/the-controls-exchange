// The formulas of the field calculators (edition 6.44). Pure numbers in, numbers out: tools/test-calculators.js checks them against published tables.
const Calc=(()=>{
 const toC=f=>(f-32)/1.8,toF=c=>c*1.8+32,K=273.15,round=(n,d=0)=>/e-/.test(String(n))?0:Number(Math.round(Number(n+'e'+d))+'e'+-d);
 // finds x between lo and hi with f(x)=y for a function that only rises or only falls
 const solve=(f,y,lo,hi)=>{if(!Number.isFinite(y))return NaN;const up=f(hi)>f(lo);if(y<Math.min(f(lo),f(hi))||y>Math.max(f(lo),f(hi)))return NaN;for(let i=0;i<60;i++){const m=(lo+hi)/2;if((f(m)<y)===up)lo=m;else hi=m;}return (lo+hi)/2;};
 // ---- sensors: resistance at a temperature in °C
 const steinhart=(a,b,c)=>t=>{const y=(a-1/(t+K))/c,x=Math.sqrt((b/3/c)**3+y*y/4);return Math.exp(Math.cbrt(x-y/2)-Math.cbrt(x+y/2));};
 // published points; between them ln(R) against 1/T is close to a straight line, so four neighbors give the curve
 const table=points=>{const p=points.map(([t,r])=>[1/(t+K),Math.log(r)]);return t=>{const x=1/(t+K);let i=points.findIndex(q=>q[0]>=t);i=Math.max(0,Math.min(p.length-4,(i<0?p.length:i)-2));let s=0;for(let a=i;a<i+4;a++){let k=p[a][1];for(let b=i;b<i+4;b++)if(b!==a)k*=(x-p[b][0])/(p[a][0]-p[b][0]);s+=k;}return Math.exp(s);};};
 const SENSORS=[
  {id:'10k2',name:'10K Type 2',kind:'Thermistor',at25:10000,lo:-40,hi:120,r:steinhart(1.129241e-3,2.341077e-4,8.775468e-8)},
  {id:'10k3',name:'10K Type 3',kind:'Thermistor',at25:10000,lo:-40,hi:120,r:table([[-40,239830],[-30,135230],[-20,78930],[-10,47549],[0,29490],[10,18787],[20,12268],[25,10000],[30,8196.6],[40,5593.7],[50,3893.3],[60,2759.9],[70,1990],[80,1457.9],[90,1083.95],[100,817.19],[110,624.09],[120,482.46],[130,377.23]])},
  {id:'20k',name:'20K',kind:'Thermistor',at25:20000,lo:-40,hi:120,r:table([[-40,838770],[-30,431419],[-20,228654],[-10,125331],[0,71126],[10,41776],[20,25364],[25,20000],[30,15872],[40,10175],[50,6673],[60,4473],[70,3061],[80,2137],[90,1520],[100,1099],[110,806],[120,600]])},
  {id:'pt1000',name:'Platinum 1000 Ω',kind:'RTD',lo:-40,hi:120,r:t=>1000*(1+3.9083e-3*t-5.775e-7*t*t+(t<0?-4.183e-12*(t-100)*t**3:0))},
  {id:'ni5000',name:'Nickel 1000 Ω (5000 ppm)',kind:'RTD',lo:-40,hi:120,r:t=>1000*(1+4.427e-3*t+5.172e-6*t*t+5.585e-9*t**3)},
  {id:'ni6180',name:'Nickel 1000 Ω (6180 ppm)',kind:'RTD',lo:-40,hi:120,r:t=>1000*(1+5.485e-3*t+6.65e-6*t*t+2.805e-11*t**4-2e-17*t**6)}];
 const sensor=id=>SENSORS.find(s=>s.id===id),ohms=(id,f)=>{const s=sensor(id),c=toC(f);return c<s.lo-.01||c>s.hi+.01?NaN:s.r(c);},degrees=(id,r)=>{const s=sensor(id);return toF(solve(s.r,r,s.lo,s.hi));};
 // ---- signals
 const SIGNALS=[{id:'0-10',name:'0 to 10 V',lo:0,hi:10,unit:'V'},{id:'2-10',name:'2 to 10 V',lo:2,hi:10,unit:'V'},{id:'4-20',name:'4 to 20 mA',lo:4,hi:20,unit:'mA'},{id:'0-5',name:'0 to 5 V',lo:0,hi:5,unit:'V'},{id:'1-5',name:'1 to 5 V',lo:1,hi:5,unit:'V'},{id:'0-20',name:'0 to 20 mA',lo:0,hi:20,unit:'mA'}];
 const line=(x0,x1,y0,y1)=>({scale:(y1-y0)/(x1-x0),offset:y0-x0*(y1-y0)/(x1-x0),y:x=>y0+(x-x0)*(y1-y0)/(x1-x0),x:y=>x0+(y-y0)*(x1-x0)/(y1-y0)});
 // ---- water and air
 const water={k:500,heat:(gpm,dt)=>500*gpm*dt},airFactor=ft=>1.08*(1-6.8754e-6*ft)**5.2559;
 const area=(shape,a,b)=>shape==='round'?Math.PI*a*a/4/144:a*b/144,velocity=vp=>4005*Math.sqrt(vp),velocityPressure=v=>(v/4005)**2;
 const mixed=(oa,ra,part)=>ra+(oa-ra)*part/100,share=(oa,ra,ma)=>(ma-ra)/(oa-ra)*100;
 // ---- moist air, ASHRAE Fundamentals: saturation pressure in kPa, the rest per pound of dry air
 const psat=c=>{const T=c+K;return Math.exp(c>=0?-5.8002206e3/T+1.3914993-4.8640239e-2*T+4.1764768e-5*T*T-1.4452093e-8*T**3+6.5459673*Math.log(T):-5.6745359e3/T+6.3925247-9.677843e-3*T+6.2215701e-7*T*T+2.0747825e-9*T**3-9.484024e-13*T**4+4.1635019*Math.log(T))/1000;};
 const pressure=ft=>101.325*(1-6.8754e-6*ft)**5.2559,ratio=(pw,p)=>.621945*pw/(p-pw);
 function air(f,rh,ft=0){const p=pressure(ft),pw=psat(toC(f))*rh/100,w=ratio(pw,p),h=.24*f+w*(1061+.444*f),dew=rh>0?toF(solve(psat,pw,-90,70)):NaN,wb=solve(t=>((1093-.556*t)*ratio(psat(toC(t)),p)-.24*(f-t))/(1093+.444*f-t),w,Math.min(f,-20)-60,f+.0001);return {w,grains:w*7000,h,dew,wb};}
 // ---- addresses
 const ip=text=>{const m=/^\s*(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\s*$/.exec(text);return m&&m.slice(1).every(n=>+n<256)?m.slice(1).reduce((s,n)=>s*256+ +n,0):NaN;},dotted=n=>[24,16,8,0].map(s=>Math.floor(n/2**s)%256).join('.');
 function subnet(address,bits){const size=2**(32-bits),net=Math.floor(address/size)*size;return {net,first:bits>30?net:net+1,last:bits>30?net+size-1:net+size-2,broadcast:net+size-1,hosts:bits>30?size:size-2,mask:2**32-size};}
 // ---- power: solid copper at 68 °F, 10.371 ohms for one circular mil and one foot
 const WIRE=[[22,642.5],[20,1022],[18,1624],[16,2583],[14,4107],[12,6530]].map(([awg,mils])=>({awg,ohms:10371/mils})),SIZES=[40,50,75,96,100];
 const drop=(va,feet,awg)=>{const amps=va/24;return 2*feet*WIRE.find(w=>w.awg===awg).ohms/1000*amps;};
 const laws=(from,to)=>{const k=to/from;return {flow:k,pressure:k*k,power:k**3};};
 const UNITS=[
  {id:'temperature',name:'Temperature',units:[['°F',x=>x,x=>x],['°C',x=>toF(x),x=>toC(x)],['K',x=>toF(x-K),x=>toC(x)+K]],start:72},
  {id:'difference',name:'Temperature difference',units:[['°F',1],['°C or K',1.8]],start:20},
  {id:'pressure',name:'Pressure',units:[['psi',6894.757],['in. of water',249.0889],['ft of water',2989.067],['Pa',1],['kPa',1000],['bar',100000],['in. of mercury',3386.389]],start:1},
  {id:'water',name:'Water flow',units:[['GPM',1],['L/s',15.850323],['L/min',.26417205],['m³/h',4.4028675]],start:10},
  {id:'air',name:'Airflow',units:[['CFM',1],['L/s',2.1188799],['m³/h',.58857778],['m³/s',2118.8799]],start:400},
  {id:'velocity',name:'Air velocity',units:[['ft/min',1],['m/s',196.85039],['mph',88]],start:1000},
  {id:'heat',name:'Heating and cooling',units:[['BTU/h',1],['MBH',1000],['tons',12000],['kW',3412.1416],['hp',2544.4336]],start:12000},
  {id:'length',name:'Length',units:[['in.',1],['ft',12],['mm',1/25.4],['m',39.370079]],start:12}];
 function convert(kind,index,value){const u=UNITS.find(x=>x.id===kind).units,q=u[index],base=typeof q[1]==='function'?q[1](value):value*q[1];return u.map(x=>typeof x[1]==='function'?x[2](base):base/x[1]);}
 return {toC,toF,round,solve,SENSORS,sensor,ohms,degrees,SIGNALS,line,water,airFactor,area,velocity,velocityPressure,mixed,share,air,psat,ip,dotted,subnet,WIRE,SIZES,drop,laws,UNITS,convert};
})();

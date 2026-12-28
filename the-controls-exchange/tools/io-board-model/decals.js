// Printed faces of the input and output board, drawn as SVG and saved as PNG. Units are inches times ten.
const {chromium}=require('playwright'),fs=require('fs');
const mark=(x,y,s,c,t='#e8362a')=>`<g transform="translate(${x} ${y}) scale(${s/128})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M83 25H47L23 49V79L47 103H83" stroke="${c}" stroke-width="14"/><path d="M76 47L108 79M108 47L76 79" stroke="${t}" stroke-width="11"/></g>`;
const T=(x,y,s,c,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" ${o}>${t}</text>`,mid='text-anchor="middle"',end='text-anchor="end"',b='font-weight="700"',INK='#20262b',PALE='#f1f3f4',DIM='#59636c';
const R=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const quarter=()=>{let o='';for(let i=0;i<=9;i++){const a=(-45+i*10)*Math.PI/180,q=i%3?9.7:8.8;o+=`<path d="M${12+q*Math.sin(a)} ${12-q*Math.cos(a)}L${12+11*Math.sin(a)} ${12-11*Math.cos(a)}" stroke="${INK}" stroke-width="${i%3?.28:.5}"/>`;}return o+T(3.2,3.6,2.3,INK,'0',b+' '+mid)+T(20.8,3.6,2.3,INK,'90',b+' '+mid);};

const plate=(a,b2)=>[44,8,R(0,0,44,8,INK,'rx=".7"')+T(1.8,5.4,a.length>12?3.1:3.7,PALE,a,b)+T(42.4,5.6,3.2,'#b9c1c8',b2,end)];
const wood=`<filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".004 .22" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 .52  0 0 0 0 .36  0 0 0 0 .2  0 0 0 1.5 -.62"/></filter><filter id="h" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0014 .02" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 .7  0 0 0 0 .5  0 0 0 0 .3  0 0 0 1.3 -.55"/></filter>`;
const keysOf=()=>{let o='';const rows=[14,14,13,12];rows.forEach((n,r)=>{const w=112/n;for(let i=0;i<n;i++)o+=R(i*w+.35,9+r*8.6,w-.7,7.7,'#2a2f34','rx=".9"');});[10,10,12,46,12,10,10].reduce((x,w)=>{o+=R(x+.35,43.4,w-.7,7.7,'#2a2f34','rx=".9"');return x+w+.3;},0);for(let i=0;i<14;i++)o+=R(i*8+.35,2.4,7.3,4.6,'#2a2f34','rx=".8"');return o;};
const scale=()=>{let o=R(0,0,30,66,'#f7f8f7','rx="1.4"')+T(15,4.2,2.2,INK,'IN. OF WATER',b+' '+mid);for(let i=-20;i<=20;i++){const y=36-i,k=i%10===0?4.2:i%5===0?3:1.8;o+=`<path d="M${15-k} ${y}h${2*k}" stroke="${INK}" stroke-width="${i%10?.16:.34}"/>`;if(i%10===0)o+=T(15,y-.8,2.9,INK,Math.abs(i/10),b+' '+mid);}return o+T(15,59.6,2.7,DIM,'left + right',mid);};
const D={
 dmm:[28,4,mark(0,-.3,4.6,PALE)+T(5.4,3,3,PALE,'MULTIMETER',b)],
 dial:[28,28,[['OFF',-70],['V~',-38],['V⎓',0],['Ω',38],['mA',70]].map(([t,a])=>{const q=a*Math.PI/180;return T(14+11.7*Math.sin(q),14.6-11.7*Math.cos(q),2.9,t==='V⎓'?'#ffd24a':PALE,t==='V⎓'?'V':t,b+' '+mid)+(t==='V⎓'?`<path d="M12 .2h4" stroke="#ffd24a" stroke-width=".4"/><path d="M12 1h.9M13.5 1h.9M15.1 1h.9" stroke="#ffd24a" stroke-width=".4"/>`:'');}).join('')],
 jacks:[28,3,T(5,2.4,2.2,PALE,'10 A',b+' '+mid)+T(14,2.4,2.2,PALE,'COM',b+' '+mid)+T(23,2.4,2.2,'#ff8d80','V Ω',b+' '+mid)],

 wood:[420,160,`<defs>${wood}</defs>`+R(0,0,420,160,'#dcc49a')+R(0,0,420,160,'#000','filter="url(#h)"')+R(0,0,420,160,'#000','filter="url(#g)"')],
 p0:plate('WATER TEMP.','IN 1'),p1:plate('PRESSURE','IN 2'),p2:plate('TRANSFORMER','24 VAC'),p3:plate('CURRENT SWITCH','IN 3'),p4:plate('RELAY','OUT 1'),p5:plate('DAMPER','OUT 2'),p6:plate('FAN','120 V'),
 ctl:[44,14,mark(-.4,.8,12,'#dfe4e7')+T(11.6,6.6,4.7,PALE,'CONTROLLER',b)+T(11.6,10.8,2.9,'#aab3ba','3 inputs, 2 outputs')],
 ctll:[10,12,T(1.8,2.2,2,PALE,'PWR',b)+T(1.8,6.2,2,PALE,'ALM',b)+T(1.8,10.2,2,PALE,'OUT 1',b)],
 rows:[66,3,['IN 1','IN 2','24 VAC','IN 3','OUT 1','OUT 2'].map((t,i)=>T([4.75,15.25,25.75,36.25,46.75,58.5][i],2.3,2.4,INK,t,b+' '+mid)).join('')],
 trans:[24,47,mark(.8,1.2,7.4,DIM)+T(8.2,4.8,2.6,INK,'PRESSURE',b)+T(8.6,8,2,DIM,'0 to 2 in. W.C.')+R(3,11,18,10,'#17191b','rx=".8"')+T(12,25,2,DIM,'4 to 20 mA, 2 wires',mid)+T(9,43.6,3.2,INK,'+',b+' '+mid)+T(15,43.6,3.2,INK,'−',b+' '+mid)],
 mano:[30,66,scale()],
 xf:[24,18,mark(-.2,0,7,'#dfe4e7')+T(7.4,3.4,3.1,PALE,'24 V AC',b)+T(7.4,6.2,2,'#c3cad0','40 VA, CLASS 2')],
 rel:[15,22,mark(3.6,1,7.8,'#dfe4e7')+T(7.5,12,3,PALE,'RELAY',b+' '+mid)+T(7.5,15,1.8,'#aab3ba','COIL 24 V AC',mid)+T(7.5,17.4,1.8,'#aab3ba','CONTACT 10 A',mid)],
 ctx:[20,24,T(10,3,1.9,PALE,'CURRENT SWITCH',b+' '+mid)+`<circle cx="10" cy="18" r="4" fill="none" stroke="#aeb6bd" stroke-width=".25"/>`+[[-120,'.2'],[-40,'.5'],[40,'1'],[120,'2 A']].map(([a,t])=>T(10+Math.sin(a*Math.PI/180)*5.8,18.7-Math.cos(a*Math.PI/180)*5.4,1.9,PALE,t,b+' '+mid)).join('')],
 hub:[24,24,`<circle cx="12" cy="12" r="11.8" fill="#22282d"/>`+mark(3.4,3.4,17,'#f1f3f4')],
 xfl:[24,3,T(4,2.2,1.9,PALE,'POWER',b+' '+mid)+T(16.4,2.2,1.9,PALE,'RESET',b+' '+mid)],
 act:[24,20,mark(-.2,0,7.6,'#dfe4e7')+T(7.6,3.6,2.8,PALE,'ACTUATOR',b)+T(7.8,6.6,2,'#aab3ba','0 to 10 V, 24 V AC')],quarter:[24,24,quarter().replace(/#20262b/g,'#f1f3f4')],
 tb:[14,2.4,['~','C','Y'].map((t,i)=>T(2+i*5,2,2.4,INK,t,b+' '+mid)).join('')],
 volts:[30,16,R(0,0,30,16,'#e3b21f','rx=".8"')+'<path d="M6.4 2.6L11 12H1.8z" fill="none" stroke="#17191b" stroke-width=".8"/>'+T(6.4,10.8,6,'#17191b','!',b+' '+mid)+T(12.4,7.6,5.2,'#17191b','120 V',b)+T(12.4,12,2.1,'#17191b','behind this cover')],
 beaker:[22,40,[0,1,2,3,4].map(i=>`<path d="M1 ${37-i*8}H${i%2?6:9}" stroke="#ffffff" stroke-width=".6"/>`+(i%2?'':T(10.4,38.2-i*8,3.6,'#ffffff',String(200+i*100),b))).join('')],
 keyb:[113,54,keysOf()],
};
const D2={                                                                                      // faces of the close-ups, units are tenths of an inch times ten
 zt:[90,30,T(45,10,11,INK,'IN 1',b+' '+mid)+T(32.5,26,10,INK,'1',b+' '+mid)+T(57.5,26,10,INK,'C',b+' '+mid)],
 zp:[90,30,T(45,10,11,INK,'IN 2',b+' '+mid)+T(32.5,26,10,INK,'+',b+' '+mid)+T(57.5,26,10,INK,'2',b+' '+mid)],
 zv:[90,30,T(45,10,11,INK,'24 VAC',b+' '+mid)+T(32.5,26,10,INK,'~',b+' '+mid)+T(57.5,26,10,INK,'C',b+' '+mid)],
 zs:[90,30,T(45,10,11,INK,'IN 3',b+' '+mid)+T(32.5,26,10,INK,'3',b+' '+mid)+T(57.5,26,10,INK,'C',b+' '+mid)],
 zr:[90,30,T(45,10,11,INK,'OUT 1',b+' '+mid)+T(32.5,26,10,INK,'1',b+' '+mid)+T(57.5,26,10,INK,'C',b+' '+mid)],
 zd:[90,30,T(45,10,11,INK,'OUT 2',b+' '+mid)+T(20,26,10,INK,'2',b+' '+mid)+T(45,26,10,INK,'C',b+' '+mid)+T(70,26,10,INK,'~',b+' '+mid)],
 zw:[90,30,T(45,10,11,INK,'TRANSMITTER',b+' '+mid)+T(32.5,26,10,INK,'+',b+' '+mid)+T(57.5,26,10,INK,'−',b+' '+mid)],
 za:[90,30,T(45,10,11,INK,'ACTUATOR',b+' '+mid)+T(20,26,10,INK,'~',b+' '+mid)+T(45,26,10,INK,'C',b+' '+mid)+T(70,26,10,INK,'Y',b+' '+mid)],

 zjump:[90,12,T(14,9,9,INK,'mA',b+' '+mid)+T(76,9,9,INK,'V',b+' '+mid)],
};
(async()=>{const br=await chromium.launch(),meta={};await Promise.all([...Object.entries(D).map(q=>[...q,14]),...Object.entries(D2).map(q=>[...q,6])].map(async([n,[w,h,svg],S])=>{const p=await br.newPage({viewport:{width:Math.round(w*S),height:Math.round(h*S)}});await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w*S}" height="${h*S}" viewBox="0 0 ${w} ${h}" font-family="'Liberation Sans','DejaVu Sans',Arial,sans-serif">${svg}</svg>`);await p.screenshot({path:'tex/'+n+'.png',omitBackground:true});meta[n]=[w/10,h/10];await p.close();}));fs.writeFileSync('tex/meta.json',JSON.stringify(meta));await br.close();})();

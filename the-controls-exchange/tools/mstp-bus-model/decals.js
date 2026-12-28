// Printed faces of the bus test panel, drawn as SVG and saved as PNG. Units are inches times ten.
const {chromium}=require('playwright'),fs=require('fs');
const mark=(x,y,s,c,t='#e8362a')=>`<g transform="translate(${x} ${y}) scale(${s/128})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M83 25H47L23 49V79L47 103H83" stroke="${c}" stroke-width="14"/><path d="M76 47L108 79M108 47L76 79" stroke="${t}" stroke-width="11"/></g>`;
const T=(x,y,s,c,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" ${o}>${t}</text>`,mid='text-anchor="middle"',end='text-anchor="end"',b='font-weight="700"',INK='#20262b',PALE='#f1f3f4',DIM='#59636c';
const R=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const plate=(name,mac)=>[50,8,R(0,0,50,8,INK,'rx=".7"')+T(1.8,5.7,4.5,PALE,name,b)+T(48.4,5.6,3.4,'#b9c1c8','MAC '+mac,end)];
const face=(name,sub)=>[30,8,mark(-.6,0,8,DIM)+T(7.6,4,4,INK,name,b)+T(7.6,7,2.1,DIM,sub)];
const quarter=()=>{let o='';for(let i=0;i<=9;i++){const a=(-45+i*10)*Math.PI/180,q=i%3?9.7:8.8;o+=`<path d="M${12+q*Math.sin(a)} ${12-q*Math.cos(a)}L${12+11*Math.sin(a)} ${12-11*Math.cos(a)}" stroke="${INK}" stroke-width="${i%3?.28:.5}"/>`;}return o+T(3.2,3.6,2.3,INK,'0',b+' '+mid)+T(20.8,3.6,2.3,INK,'90',b+' '+mid);};
const D={
 plate0:plate('SUPERVISOR',0),plate1:plate('AHU-1',1),plate2:plate('VAV-1',2),plate3:plate('VAV-2',3),plate4:plate('PUMP DRIVE',4),plate5:plate('POWER METER',5),
 ahu:[40,12,mark(-.4,.6,11,'#dfe4e7')+T(11.6,6.2,5.4,PALE,'AHU-1',b)+T(11.6,10,2.7,'#aab3ba','AIR HANDLER')],
 vav1:face('VAV-1','VAV CONTROLLER'),vav2:face('VAV-2','VAV CONTROLLER'),quarter:[24,24,quarter()],
 leds:[7,8,T(1.6,2,1.7,INK,'PWR',b)+T(1.6,4.9,1.7,INK,'TX',b)+T(1.6,7.8,1.7,INK,'RX',b)],ledw:[7,8,T(1.6,2,1.7,PALE,'PWR',b)+T(1.6,4.9,1.7,PALE,'TX',b)+T(1.6,7.8,1.7,PALE,'RX',b)],ledr:[22,2.4,T(2,1.9,1.9,'#aab3ba','PWR',b)+T(9.6,1.9,1.9,'#aab3ba','TX',b)+T(16.8,1.9,1.9,'#aab3ba','RX',b)],
 bus:[8,3.6,T(1,1.5,1.7,INK,'+',b+' '+mid)+T(3,1.5,1.7,INK,'−',b+' '+mid)+T(5,1.5,1.7,INK,'S',b+' '+mid)+T(3,3.3,1.5,INK,'MS/TP',b+' '+mid)],busw:[8,3.6,T(1,1.5,1.7,PALE,'+',b+' '+mid)+T(3,1.5,1.7,PALE,'−',b+' '+mid)+T(5,1.5,1.7,PALE,'S',b+' '+mid)+T(3,3.3,1.5,PALE,'MS/TP',b+' '+mid)],
 addr:[10,2,T(5,1.6,1.8,INK,'ADDRESS',b+' '+mid)],addrw:[10,2,T(5,1.6,1.8,PALE,'ADDRESS',b+' '+mid)],v24:[6,2,T(3,1.6,1.7,INK,'24 VAC',b+' '+mid)],
 io:[26,2,T(0,1.6,1.7,INK,'OUTPUTS',b)+T(26,1.6,1.7,INK,'INPUTS',b+' '+end)],iow:[56,2,T(0,1.6,1.9,'#c9d0d5','UNIVERSAL INPUTS',b)+T(56,1.6,1.9,'#c9d0d5','OUTPUTS',b+' '+end)],
 busmark:[46,8,R(0,0,46,8,'#6a3fae','rx=".6"')+T(23,5.9,5,PALE,'MS/TP BUS',b+' '+mid)],
 super:[30,4,mark(0,0,4,PALE)+T(4.6,3,2.6,PALE,'SUPERVISOR',b)],
 keys:[34,12,['HAND','OFF','AUTO'].map((t,i)=>R(i*11.6,0,10.6,5.2,['#59636c','#b3261d','#2e8b45'][i],'rx="1.2"')+T(i*11.6+5.3,3.6,2.6,'#fff',t,b+' '+mid)).join('')+[0,1,2,3].map(i=>R(i*8.8,6.8,7.6,4.6,'#c9ced1','rx="1.1"')+`<path d="${['M4.6 7.8v2.6l-2.2-1.3z','M12.6 10.3h2.8l-1.4-2.2z','M21.4 8h2.8l-1.4 2.2z','M29.6 7.8v2.6l2.2-1.3z'][i]}" fill="${INK}"/>`).join('')],
 drive:[36,9,mark(-.4,0,9,'#dfe4e7')+T(9,4.6,4.2,PALE,'PUMP DRIVE',b)+T(9,8,2.5,'#aab3ba','P-1, 3 HP, 480 V')],
 warn:[17,8,R(0,0,17,8,'#e3b21f','rx=".6"')+'<path d="M4 1.4L6.8 6.6H1.2z" fill="none" stroke="#17191b" stroke-width=".6"/>'+T(4,6,3.2,'#17191b','!',b+' '+mid)+T(8,3.8,2.2,'#17191b','WAIT',b)+T(8,6.4,2.2,'#17191b','5 MIN',b)],
 meter:[34,5,mark(-.3,-.4,6,DIM)+T(6,3.7,3.2,INK,'POWER METER',b)],mkeys:[28,4,[0,1,2,3].map(i=>R(i*7.2,0,6.2,3.6,'#59636c','rx=".8"')+T(i*7.2+3.1,2.5,1.9,'#fff',['MENU','−','+','OK'][i],b+' '+mid)).join('')],
 xfmr:[28,14,mark(-.4,0,9,DIM)+T(9,4,3.6,INK,'24 V AC',b)+T(9,7.4,2.4,DIM,'100 VA, CLASS 2')+T(0,13,2.1,INK,'POWER',b)],
 power:[13.5,8.4,T(6.75,3.4,3.2,'#ffd24a','480 V',b+' '+mid)+T(6.75,6.2,1.7,PALE,'L1 L2 L3   U V W',b+' '+mid)],v24s:[7,2.4,T(3.5,1.9,2,INK,'24 V',b+' '+mid)],v120:[7.6,2.4,T(3.8,1.9,2,INK,'120 V',b+' '+mid)],
 brk:[6,14,T(3,3.4,2.4,INK,'C6',b+' '+mid)+T(3,12.6,1.8,DIM,'ON',b+' '+mid)],
 scope:[44,9,mark(-.4,0,9,DIM)+T(9.4,4.6,4.6,INK,'SCOPE',b)+T(9.4,8.1,2.6,DIM,'100 MHz, 2 channels')],
 knobs:[44,3,T(7,2.4,2.3,DIM,'VERTICAL',b+' '+mid)+T(33,2.4,2.3,DIM,'HORIZONTAL',b+' '+mid)],chan:[44,3,T(8,2.4,2.3,'#a87600','CH 1',b+' '+mid)+T(22,2.4,2.3,'#1d78a8','CH 2',b+' '+mid)+T(36,2.4,2.3,DIM,'TRIG',b+' '+mid)],
 dmm:[28,4,mark(0,-.3,4.6,PALE)+T(5.4,3,3,PALE,'MULTIMETER',b)],dial:[28,28,[['OFF',-70],['V~',-38],['V⎓',0],['Ω',38],['mA',70]].map(([t,a])=>{const q=a*Math.PI/180;return T(14+11.7*Math.sin(q),14.6-11.7*Math.cos(q),2.9,t==='V⎓'?'#ffd24a':PALE,t==='V⎓'?'V':t,b+' '+mid)+(t==='V⎓'?`<path d="M12 .2h4" stroke="#ffd24a" stroke-width=".4"/><path d="M12 1h.9M13.5 1h.9M15.1 1h.9" stroke="#ffd24a" stroke-width=".4"/>`:'');}).join('')],
 jacks:[28,3,T(5,2.4,2.2,PALE,'mA',b+' '+mid)+T(14,2.4,2.2,PALE,'COM',b+' '+mid)+T(23,2.4,2.2,'#ff8d80','V Ω',b+' '+mid)],
 probe:[46,9,mark(-.2,.4,8,PALE)+T(8.6,4.4,3.3,PALE,'DIFFERENTIAL PROBE',b)+T(8.6,7.6,2.4,'#c9ced2','10 : 1, 100 MHz')],
 box:[60,30,R(0,0,60,30,'#f4f1ea')+mark(2,2,15,DIM)+T(18,9,6.4,INK,'BUS CABLE',b)+T(18,14.6,3.6,DIM,'22 AWG, twisted pair, shielded')+T(18,19.4,3.6,DIM,'120 ohm, purple, 1,000 ft')+R(2,23,56,4,'#6f4aa6')],
};
const D2={                                                                                      // faces of the close-up, units are tenths of an inch times ten
 zbus:[80,26,T(10,9,11,INK,'+',b+' '+mid)+T(30,9,11,INK,'−',b+' '+mid)+T(50,9,10,INK,'S',b+' '+mid)+T(30,23,9,INK,'MS/TP',b+' '+mid)],zbusw:[80,26,T(10,9,11,PALE,'+',b+' '+mid)+T(30,9,11,PALE,'−',b+' '+mid)+T(50,9,10,PALE,'S',b+' '+mid)+T(30,23,9,PALE,'MS/TP',b+' '+mid)],
 zaddr:[90,13,T(0,10,9.5,INK,'ADDRESS',b)],znum:[82,8,[1,2,4,8,16,32,64].map((n,i)=>T(5+i*10,6.5,6,INK,n,b+' '+mid)).join('')+T(75,6.5,6,INK,'–',mid)],zon:[14,8,T(0,6.6,7,PALE,'ON',b)],
 zend:[70,13,T(0,10,9.5,PALE,'BIAS ON',b)],zterm:[80,13,T(0,10,9.5,PALE,'TERM OFF',b)],zdig:[96,12,T(16,9,8,INK,'x10',b+' '+mid)+T(56,9,8,INK,'x1',b+' '+mid)],
 zrot:[30,30,(()=>{let o='<circle cx="15" cy="15" r="14.6" fill="#f6f6f4"/>';for(let i=0;i<10;i++){const a=i*36*Math.PI/180;o+=T(15+11.2*Math.sin(a),15-11.2*Math.cos(a)+2,5.4,INK,i,b+' '+mid);}return o;})()],
 zled:[24,26,T(8,8,8,INK,'TX',b)+T(8,23,8,INK,'RX',b)],zledw:[24,26,T(8,8,8,PALE,'TX',b)+T(8,23,8,PALE,'RX',b)],
};
(async()=>{const br=await chromium.launch(),meta={};await Promise.all([...Object.entries(D).map(q=>[...q,14]),...Object.entries(D2).map(q=>[...q,6])].map(async([n,[w,h,svg],S])=>{const p=await br.newPage({viewport:{width:Math.round(w*S),height:Math.round(h*S)}});await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w*S}" height="${h*S}" viewBox="0 0 ${w} ${h}" font-family="'Liberation Sans','DejaVu Sans',Arial,sans-serif">${svg}</svg>`);await p.screenshot({path:'tex/'+n+'.png',omitBackground:true});meta[n]=[w/10,h/10];await p.close();}));fs.writeFileSync('tex/meta.json',JSON.stringify(meta));await br.close();})();

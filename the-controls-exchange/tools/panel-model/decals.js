// Printed faces of the parts, drawn as SVG and saved as PNG. Units are the units of the scene.
const {chromium}=require('playwright'),fs=require('fs');
const mark=(x,y,s,c,t='#e8362a')=>`<g transform="translate(${x} ${y}) scale(${s/128})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M83 25H47L23 49V79L47 103H83" stroke="${c}" stroke-width="14"/><path d="M76 47L108 79M108 47L76 79" stroke="${t}" stroke-width="11"/></g>`;
const T=(x,y,s,c,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" ${o}>${t}</text>`,mid='text-anchor="middle"',b='font-weight="700"',m='font-weight="600"';
const R=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const nums=(x,y,n,p,s,c,from=1)=>Array.from({length:n},(_,i)=>T(x+i*p,y,s,c,from+i,mid)).join('');
const D={
// middle of the CX-9000: 80 x 26
jace:[80,26,R(0,0,80,26,'#33373b')+R(1.2,1.2,24,23.6,'#f4f5f6','rx=".6"')+mark(3.4,3.2,19.6,'#2b2f33')+T(30,12.2,5.4,'#e6e9ec','CX-9000',m+' letter-spacing=".1"')+T(30.1,16,1.75,'#a9b0b6','SUPERVISORY CONTROLLER','letter-spacing=".12"')+
 [['STAT',58.6],['BEAT',63.6],['PRI',68.6],['SEC',73.6]].map(([t,x])=>T(x,22.6,1.35,'#c2c8cd',t,mid)).join('')+T(58.6,8,1.35,'#c2c8cd','RS-485 A',mid)+T(71.1,8,1.35,'#c2c8cd','RS-485 B',mid)+[56.6,60.6,69.1,73.1].map((x,i)=>T(x,4.1,1.1,'#c2c8cd',i%2?'RX':'TX',mid)).join('')+`<path d="M53.5 10.4H77" stroke="#50565b" stroke-width=".2"/>`],
jaceTop:[80,14,R(0,0,80,14,'#2c3033')+T(11,12.4,1.5,'#b5bbc1','24 VAC/DC',mid)+T(45.5,12.4,1.5,'#b5bbc1','RS-485 A',mid)+T(62.5,12.4,1.5,'#b5bbc1','RS-485 B',mid)+['+','−','⏚'].map((t,i)=>T(41.5+i*4,10,1.5,'#b5bbc1',t,mid)+T(58.5+i*4,10,1.5,'#b5bbc1',t,mid)).join('')],
jaceBot:[80,14,R(0,0,80,14,'#2c3033')+T(34,3,1.5,'#b5bbc1','SEC',mid)+T(48,3,1.5,'#b5bbc1','PRI',mid)+T(62,3,1.5,'#b5bbc1','USB',mid)],
// CX-U24: 62 x 24
u24:[62,24,R(0,0,62,24,'#1c1e20')+R(0,0,1.7,24,'#d8362b')+mark(3.4,3.2,8,'#f0f2f3')+T(12.4,8.9,4,'#f4f5f6','CX-U24',b)+T(12.5,11.8,1.35,'#aab0b6','UNITARY CONTROLLER','letter-spacing=".08"')+['PWR','BEAT','TX','RX'].map((t,i)=>T(37+i*4.4,9.6,1.25,'#c3c8cd',t,mid)).join('')+
 `<circle cx="56.4" cy="8" r="1.35" fill="none" stroke="#8b9198" stroke-width=".25"/>`+T(56.4,11.6,1.25,'#c3c8cd','RESET',mid)+`<path d="M4 15.2H58" stroke="#3a3e42" stroke-width=".2"/>`+T(4,18,1.35,'#8f969d','24 IN / OUT')+T(4,20.4,1.35,'#8f969d','24 VAC 50/60 Hz')+[...Array(12)].map((_,i)=>R(24+i*2.9,17,1.4,3.4,i%3==0?'#e08a2a':'#5a6066','rx=".2"')).join('')],
u24row:[62,3,nums(3,2.1,20,3,1.3,'#aab0b6')],
// CX-T35: 54 x 28 around the screen
t35:[54,28,R(0,0,54,28,'#3d4854')+T(3,25.6,3.4,'#7cc4f5','CX-T35',b)+T(51,25.6,2.5,'#eceff2','BACnet MS/TP',b+' text-anchor="end"')+`<path d="M2.4 26.9H51.6" stroke="#3d9ae0" stroke-width=".4"/>`+T(4.6,3.8,1.4,'#dfe4e9','MAC',mid)+mark(45.3,1.3,5,'#eceff2')+T(49.4,9.3,1.2,'#cfd6dd','TX',mid)+T(49.4,13.1,1.2,'#cfd6dd','RX',mid)+T(49.4,16.9,1.2,'#cfd6dd','PWR',mid)],
t35row:[54,3,nums(3.2,2.2,16,3.17,1.35,'#c9d0d7')],
// CX-F18: 60 x 26
f18:[60,26,R(0,0,60,26,'#dfe2e4')+['POWER','FAULT','SA BUS','FC BUS','EOL'].map((t,i)=>T(8.2,6.6+i*3.1,1.5,'#4d545a',t)).join('')+mark(30,4.6,9.4,'#2b2f33')+T(40.4,9,2.3,'#2b2f33','CONTROLS',b)+T(40.4,11.7,2.3,'#2b2f33','EXCHANGE',b)+T(57,22.4,4.1,'#2b2f33','CX-F18',b+' text-anchor="end"')+T(5,22.6,1.35,'#6b7278','18-POINT FIELD CONTROLLER')+`<path d="M3 1.6H57" stroke="#b9bfc4" stroke-width=".2"/>`+T(10,1.2,1.1,'#5b6268','BINARY',mid)+T(27,1.2,1.1,'#5b6268','CONFIGURABLE',mid)+T(41,1.2,1.1,'#5b6268','ANALOG',mid)],
f18row:[60,3,nums(3.2,2.2,18,3.1,1.3,'#5b6268')],
xf:[31,23,R(0,0,31,23,'#f3f3f0','rx=".7"')+T(15.5,7.8,6.2,'#1f2326','24 VAC',b+' '+mid)+T(15.5,11.4,2.3,'#3f464c','75 VA  CLASS 2',m+' '+mid)+`<path d="M2.4 13.3H28.6" stroke="#b1b6ba" stroke-width=".25"/>`+T(2.6,16,1.6,'#3f464c','PRI  120 VAC  60 Hz')+T(2.6,18.4,1.6,'#3f464c','SEC  24 VAC  3.1 A')+T(2.6,20.8,1.6,'#3f464c','RESET')+`<path d="M8.6 20.3h16.4l-1.4-.9M25 20.3l-1.4.9" stroke="#3f464c" stroke-width=".3" fill="none"/>`],
cb1:[9,12,T(4.5,3.2,2.1,'#23282c','C4',b+' '+mid)+T(4.5,5.5,1.2,'#4d545a','24 VAC',mid)+R(1.6,8,5.8,2.2,'#2f6fbd','rx=".3"')+T(4.5,9.7,1.5,'#fff','CB1',b+' '+mid)],
cb2:[9,12,T(4.5,3.2,2.1,'#23282c','C4',b+' '+mid)+T(4.5,5.5,1.2,'#4d545a','24 VAC',mid)+R(1.6,8,5.8,2.2,'#2f6fbd','rx=".3"')+T(4.5,9.7,1.5,'#fff','CB2',b+' '+mid)],
// label tape
tape4:[15,4,R(0,0,15,4,'#fdfdfb','rx=".3"')+T(7.5,3,2.9,'#16191b','MAC 4',b+' '+mid)],tape9:[15,4,R(0,0,15,4,'#fdfdfb','rx=".3"')+T(7.5,3,2.9,'#16191b','MAC 9',b+' '+mid)],tape12:[17,4,R(0,0,17,4,'#fdfdfb','rx=".3"')+T(8.5,3,2.9,'#16191b','MAC 12',b+' '+mid)],tape0:[15,4,R(0,0,15,4,'#fdfdfb','rx=".3"')+T(7.5,3,2.9,'#16191b','MAC 0',b+' '+mid)],
tapebus:[30,4,R(0,0,30,4,'#fdfdfb','rx=".3"')+T(15,3,2.8,'#16191b','MS/TP TRUNK',b+' '+mid)],
...Object.fromEntries(['FAN','ZN-T','DPT','VLV','SAT'].map((w,i)=>['tag'+i,[9,5,R(0,0,9,5,'#fdfdfb')+T(4.5,3.5,i==2?2.7:3.1,'#16191b',w,b+' '+mid)]])),
strip:[132,3.4,R(0,0,132,3.4,'#fbfbf9')+nums(3,2.5,22,6,2.1,'#23282c')],
plate:[118,40,R(0,0,118,40,'#202428','rx="1.6"')+R(1.6,1.6,114.8,36.8,'none','rx="1" stroke="#747b82" stroke-width=".35"')+mark(41,1.6,37,'#f1f3f4')],
warn:[26,14,R(0,0,26,14,'#f6c51c','rx=".9"')+`<path d="M7.2 2.4L12.4 11.6H2z" fill="#17191b"/><path d="M7.6 4.6L5.9 7.6h1.5l-.7 2.7 2.2-3.5H7.5l.9-2.2z" fill="#f6c51c"/>`+T(14.4,5.6,2.1,'#17191b','120 VAC',b)+T(14.4,8.6,1.9,'#17191b','INSIDE',b)],
sheet:[80,58,R(0,0,80,58,'#fcfcfa')+R(1.6,1.6,76.8,54.8,'none','stroke="#2b3a55" stroke-width=".35"')+`<g fill="none" stroke="#2b3a55" stroke-width=".4"><path d="M10 6v44M62 6v44M10 11h14M30 11h32M10 20h9M22 20h40M10 29h20M36 29h26M10 38h9M22 38h9M34 38h28M10 47h30M46 47h16"/><circle cx="27" cy="11" r="3"/><circle cx="33" cy="29" r="3"/><circle cx="43" cy="47" r="3"/><path d="M19 17v6M22 17v6M19 35v6M22 35v6M31 35v6M34 35v6M30.6 41l3.8-6"/></g>`+R(64,40,14,16,'#fff','stroke="#2b3a55" stroke-width=".35"')+`<path d="M64 44.5h14M64 48.5h14M64 52.5h14" stroke="#2b3a55" stroke-width=".25"/>`+mark(66,39.6,5.4,'#2b2f33')+R(1.6,1.6,20,1.1,'#d8362b')]
};
(async()=>{const br=await chromium.launch(),S=20;const meta={};await Promise.all(Object.entries(D).map(async([n,[w,h,svg]])=>{const p=await br.newPage({viewport:{width:Math.round(w*S),height:Math.round(h*S)}});await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w*S}" height="${h*S}" viewBox="0 0 ${w} ${h}" font-family="'Liberation Sans',Arial,sans-serif">${svg}</svg>`);await p.screenshot({path:'tex/'+n+'.png',omitBackground:true});meta[n]=[w,h];await p.close();}));fs.writeFileSync('tex/meta.json',JSON.stringify(meta));await br.close();})();

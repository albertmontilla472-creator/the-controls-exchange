// Printed faces of the building with its network, drawn as SVG and saved as PNG. Units are the units of the scene.
const {chromium}=require('playwright'),fs=require('fs');
const mark=(x,y,s,c,t='#e8362a')=>`<g transform="translate(${x} ${y}) scale(${s/128})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M83 25H47L23 49V79L47 103H83" stroke="${c}" stroke-width="14"/><path d="M76 47L108 79M108 47L76 79" stroke="${t}" stroke-width="11"/></g>`;
const T=(x,y,s,c,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" ${o}>${t}</text>`,mid='text-anchor="middle"',end='text-anchor="end"',b='font-weight="700"',m='font-weight="600"';
const R=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const lcd=(x,y,w,h)=>R(x,y,w,h,'#0a0e10','rx="1.2"');
const A='#2368c4',B='#e07a1e',P='#6f4aa6';
const strip=(w,h,c)=>R(0,h-3.4,w,3.4,c);
const dev=(w,h,n,s,c,o='')=>[w,h,R(0,0,w,h,'#dfe3e5','rx="1.6"')+mark(3.4,3.4,11,'#2b3034')+T(16.4,9.4,n.length>9?5.1:7,'#2b3034',n,b)+T(16.4,14.4,3.1,'#69727a',s,m)+lcd(4,18,w-8,15)+strip(w,h,c)+o];
const bays=n=>Array.from({length:n},(_,i)=>R(44+i*6.6,8,5.4,20,'#2a3036','rx=".8"')+R(45+i*6.6,9.4,3.4,2.2,'#4b545c')+R(45+i*6.6,13,3.4,12.6,'#343c43')).join('');
const D={
 ahu1:dev(60,50,'AHU-1','IP CONTROLLER',B),ahu2:dev(60,50,'AHU-2','IP CONTROLLER',B),blr:dev(60,50,'BOILER-1','IP CONTROLLER',A),
 gw:dev(60,50,'BACnet ROUTER','IP TO MS/TP',A,R(38,43.2,22,6.8,P)+T(49,42,3.2,'#69727a','MS/TP',b+' '+mid)+T(16,42,3.2,'#69727a','IP',b+' '+mid)),
 drive:[50,60,R(0,0,50,60,'#2f3941','rx="1.8"')+mark(4,4,10,'#f1f3f4')+T(16,10.4,6.6,'#f1f3f4','PUMP-1',b)+T(16,15,3,'#aeb6bd','DRIVE',m)+lcd(4,19,42,15)+[0,1,2].map(i=>R(8+i*12.4,40,9.4,6.6,i==1?'#c9352b':i==2?'#2f8f3a':'#59636b','rx="1.4"')).join('')+strip(50,60,B)],
 vav1:[54,34,R(0,0,54,34,'#dfe3e5','rx="1.4"')+mark(3,3,9.4,'#2b3034')+T(14.6,8.8,6.4,'#2b3034','VAV-1',b)+T(33.8,8.8,3,'#69727a','MS/TP, MAC 1',m)+lcd(4,13,46,13)+strip(54,34,P)],
 vav2:[54,34,R(0,0,54,34,'#dfe3e5','rx="1.4"')+mark(3,3,9.4,'#2b3034')+T(14.6,8.8,6.4,'#2b3034','VAV-2',b)+T(33.8,8.8,3,'#69727a','MS/TP, MAC 2',m)+lcd(4,13,46,13)+strip(54,34,P)],
 sw2:[92,26,R(0,0,92,26,'#39434c','rx="1.2"')+T(3.6,22,7,'#f1f3f4','SWITCH 2',b)],
 sw1:[108,18,R(0,0,108,18,'#39434c','rx="1"')+mark(3,1.6,7,'#f1f3f4')+T(3,14.6,4.2,'#f1f3f4','SWITCH 1',b)],
 ipr:[108,18,R(0,0,108,18,'#8e2a22','rx="1"')+mark(3,1.6,7,'#ffffff','#ffffff')+T(13,9.4,6,'#ffffff','IP ROUTER',b)+T(79.5,6,3.4,'#ffffff','FLOOR 1',b+' '+mid)+T(97.5,6,3.4,'#ffffff','FLOOR 2',b+' '+mid)],
 srv:[108,36,R(0,0,108,36,'#262c31','rx="1.2"')+mark(3,3,9,'#f1f3f4')+T(3.4,19,5.4,'#f1f3f4','BAS',b)+T(3.4,24.6,5.4,'#f1f3f4','SERVER',b)+bays(6)+lcd(86,8,19,12)],
 patch:[108,11,R(0,0,108,11,'#23292e')+Array.from({length:16},(_,i)=>R(4.4+i*6.3,3.2,4.6,4.8,'#0c0f11','rx=".4"')+R(5.2+i*6.3,1.4,3,1.1,'#dfe3e6')).join('')],
 ups:[108,30,R(0,0,108,30,'#2c3338','rx="1.2"')+T(6,10,5,'#dfe3e6','UPS',b)+lcd(36,7,34,14)+Array.from({length:8},(_,i)=>R(78+i*3.2,7,1.5,16,'#14181b')).join('')],
 floor1:[150,11,R(0,0,150,11,A,'rx=".8"')+T(5,8.5,8.2,'#ffffff','FLOOR 1',b)+T(145,8.4,7.6,'#ffffff','192.168.10.0/24',m+' '+end)],
 floor2:[150,11,R(0,0,150,11,'#b85a0c','rx=".8"')+T(5,8.5,8.2,'#ffffff','FLOOR 2',b)+T(145,8.4,7.6,'#ffffff','192.168.20.0/24',m+' '+end)],
 riser:[10,60,`<g transform="translate(7.2 56) rotate(-90)">`+T(0,0,5,'#5a6670','TO FLOOR 2',b)+`</g>`],
 keys:[62,40,R(0,0,62,40,'#c5cbcf','rx="2"')+Array.from({length:5},(_,r)=>Array.from({length:12},(_,k)=>R(5+k*4.4,4+r*4.2,3.7,3.5,'#2b3034','rx=".5"')).join('')).join('')+R(21,27,20,10.6,'#b3babf','rx="1"')],
 lid:[64,42,R(0,0,64,42,'#22282d','rx="2.4"')+R(2.4,2.4,59.2,35.8,'#0a0e10','rx=".8"')+T(32,41,2.2,'#aeb6bd','CX TECH',b+' '+mid)],
 sky:[130,95,'<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fbfe6"/><stop offset=".75" stop-color="#dcebf6"/><stop offset="1" stop-color="#e9eef0"/></linearGradient></defs><rect width="130" height="95" fill="url(#s)"/>'+[[0,62,22,'#a9b9c6'],[20,50,17,'#9babb9'],[36,68,26,'#b3c1cc'],[60,44,20,'#93a4b3'],[79,60,24,'#a9b9c6'],[102,52,15,'#9babb9'],[116,66,16,'#b3c1cc']].map(([x,y,w,c])=>R(x,y,w,95-y,c)+Array.from({length:Math.floor((95-y)/5)-1},(_,r)=>Array.from({length:Math.floor(w/4)-1},(_,k)=>R(x+2.2+k*4,y+3+r*5,1.8,2.4,'#dfe8ee')).join('')).join('')).join('')+'<path d="M0 88q16-7 34-3t40-1 56 1v10H0z" fill="#8fae86"/>'],
 poster:[64,44,R(0,0,64,44,'#fbfbf9')+mark(17,5,30,'#2b3034')+T(32,39.6,3.6,'#5a6269','THE CONTROLS EXCHANGE',b+' '+mid+' letter-spacing=".3"')],
 ows:[58,34,R(0,0,58,34,'#10181f')+R(0,0,58,4.6,'#d52e24')+T(2.4,3.5,2.8,'#ffffff','BAS SERVER',b)+[['#2368c4',8],['#e07a1e',19]].map(([c,y])=>R(3,y,20,8,c,'rx="1"')).join('')+T(5,13.4,3.2,'#ffffff','Floor 1',b)+T(5,24.4,3.2,'#ffffff','Floor 2',b)+`<path d="M27 27V9M27 27H55" stroke="#5a6670" stroke-width=".5" fill="none"/><path d="M27 24L32 20L37 21L42 14L48 16L55 11" stroke="#4ad07a" stroke-width="1" fill="none"/><path d="M27 18L34 17L41 19L48 12L55 14" stroke="#58a8f0" stroke-width="1" fill="none"/>`],
};
(async()=>{const br=await chromium.launch(),S=14;const meta={};await Promise.all(Object.entries(D).map(async([n,[w,h,svg]])=>{const p=await br.newPage({viewport:{width:Math.round(w*S),height:Math.round(h*S)}});await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w*S}" height="${h*S}" viewBox="0 0 ${w} ${h}" font-family="'Liberation Sans',Arial,sans-serif">${svg}</svg>`);await p.screenshot({path:'tex/'+n+'.png',omitBackground:true});meta[n]=[w,h];await p.close();}));fs.writeFileSync('tex/meta.json',JSON.stringify(meta));await br.close();})();

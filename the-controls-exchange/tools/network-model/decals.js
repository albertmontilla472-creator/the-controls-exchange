// Printed faces of the building network, drawn as SVG and saved as PNG. Units are tenths of an inch.
const {chromium}=require('playwright'),fs=require('fs');
const mark=(x,y,s,c,t='#e8362a')=>`<g transform="translate(${x} ${y}) scale(${s/128})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M83 25H47L23 49V79L47 103H83" stroke="${c}" stroke-width="14"/><path d="M76 47L108 79M108 47L76 79" stroke="${t}" stroke-width="11"/></g>`;
const T=(x,y,s,c,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" ${o}>${t}</text>`,mid='text-anchor="middle"',end='text-anchor="end"',b='font-weight="700"',INK='#20262b',PALE='#f1f3f4',DIM='#59636c';
const R=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const sign=(n,net,c,up)=>[560,54,R(0,0,560,54,c,'rx="5"')+R(3,3,554,48,'none','rx="3.5" stroke="#fff" stroke-width="1.6" opacity=".75"')+`<path d="${up?'M30 14l13 22H17z':'M30 40l13-22H17z'}" fill="#fff"/>`+T(56,39,33,'#fff','FLOOR '+n,b)+T(544,39,30,'#fff',net,b+' '+end)];
const ctl=(name,sub,s=22)=>[74,52,mark(-4,0,30,'#dfe4e7')+T(2,40,s,PALE,name,b+(name.length>7?' textLength="70" lengthAdjust="spacingAndGlyphs"':''))+T(2,49.5,7.6,'#aab3ba',sub)];
const plate=(t,s='',k=19)=>[120,30,R(0,0,120,30,'#17191b','rx="2.5"')+R(1.6,1.6,116.8,26.8,'none','rx="1.6" stroke="#f1f3f4" stroke-width=".9"')+T(60,s?17.5:21.6,s?16:k,'#f6f7f7',t,b+' '+mid)+(s?T(60,26,6.6,'#c4cacf',s,mid):'')];
const band=(t,c,dir)=>[100,24,R(0,0,100,24,c)+T(dir>0?42:58,19.5,19,'#fff',t,b+' '+mid)+`<path d="${dir>0?'M80 5l14 7-14 7z':'M20 5L6 12l14 7z'}" fill="#fff"/>`];
const keysOf=()=>{let o=R(0,0,113,54,'#23282c','rx="2"');for(let r=0;r<5;r++)for(let i=0;i<14;i++)o+=r===4&&i>3&&i<9?(i===4?R(2+i*7.9,2+r*10.2,38.4,8.4,'#3b434a','rx="1.2"'):''):R(2+i*7.9,2+r*10.2,6.9,8.4,'#3b434a','rx="1.2"');return o;};
const D={
 sign1:sign(1,'192.168.10.0/24','#1f5fb0',0),sign2:sign(2,'192.168.20.0/24','#c9661a',1),
 blr:ctl('BOILER-1','CONTROLLER',17),gw:ctl('BACnet ROUTER','IP TO MS/TP',12),ahu1:ctl('AHU-1','CONTROLLER'),ahu2:ctl('AHU-2','CONTROLLER'),
 pblr:plate('BOILER-1'),pgw:plate('BACnet ROUTER','',14),pahu1:plate('AHU-1'),pahu2:plate('AHU-2'),ppump:plate('PUMP-1'),
 uahu1:[200,60,mark(0,2,56,DIM)+T(58,44,42,INK,'AHU-1',b)],uahu2:[200,60,mark(0,2,56,DIM)+T(58,44,42,INK,'AHU-2',b)],
 boiler:[110,40,mark(0,2,36,'#e4e7e9')+T(38,20,18,PALE,'B-1',b)+T(38,32,7,'#aab3ba','CONDENSING BOILER')],
 drive:[110,34,mark(0,0,32,'#dfe4e7')+T(33,15,14,PALE,'PUMP-1',b)+T(33,27,8.6,'#aab3ba','10 HP, 480 V')],
 keys:[104,34,['HAND','OFF','AUTO'].map((t,i)=>R(i*35.4,0,32.6,15,['#59636c','#b3261d','#2e8b45'][i],'rx="3"')+T(i*35.4+16.3,10.8,8.4,'#fff',t,b+' '+mid)).join('')+[0,1,2,3].map(i=>R(i*26.6,19,23.4,14,'#c9ced1','rx="3"')+`<path d="${['M14 22v8l-7-4z','M35 30h8l-4-8z','M61 22h8l-4 8z','M88 22v8l7-4z'][i]}" fill="${INK}"/>`).join('')],
 warn:[60,26,R(0,0,60,26,'#e3b21f','rx="2"')+'<path d="M13 4L22 21H4z" fill="none" stroke="#17191b" stroke-width="2"/>'+T(13,19,11,'#17191b','!',b+' '+mid)+T(27,12,8,'#17191b','DANGER',b)+T(27,21,8,'#17191b','480 V',b)],
 vav1:[96,40,mark(0,3,34,DIM)+T(34,20,17,INK,'VAV-1',b)+T(34,33,9.4,DIM,'MS/TP 1')],vav2:[96,40,mark(0,3,34,DIM)+T(34,20,17,INK,'VAV-2',b)+T(34,33,9.4,DIM,'MS/TP 2')],
 chws:band('CHWS','#1d5fae',-1),chwr:band('CHWR','#5a93cf',1),hws:band('HWS','#b3261d',1),hwr:band('HWR','#d9776f',-1),hwsd:band('HWS','#b3261d',-1),
 air:[240,50,T(4,37,31,'#1d5fae','SUPPLY AIR',b)+'<path d="M210 11l24 14-24 14z" fill="#1d5fae"/>'],
 patch:[170,34,R(0,0,170,34,'#1b1f22','rx="1.5"')+Array.from({length:12},(_,i)=>R(3.6+i*13.8,2.6,11.4,6.4,'#f4f4f1')+T(9.3+i*13.8,8,6,INK,i+1,b+' '+mid)).join('')],
 sw1:[170,34,T(2.5,30.5,9,PALE,'SWITCH 1',b)+Array.from({length:12},(_,i)=>T(9.3+i*13.8,6.4,5.4,'#b9c1c8',i+1,mid)).join('')],sw2:[170,34,T(2.5,30.5,9,PALE,'SWITCH 2',b)+Array.from({length:12},(_,i)=>T(9.3+i*13.8,6.4,5.4,'#b9c1c8',i+1,mid)).join('')],
 ipr:[170,34,mark(1,2,30,'#fff','#ffd8d4')+T(32,16,14,'#fff','IP ROUTER',b)+T(32,27,7.4,'#ffd3ce','FIREWALL ON')+T(127,7.2,5,'#fff','FLOOR 1',b+' '+mid)+T(154.8,7.2,5,'#fff','FLOOR 2',b+' '+mid)],
 srv:[120,24,mark(0,-1,24,'#dfe4e7')+T(25,11,11.5,PALE,'BAS SERVER',b)+T(25,20.5,7.4,'#aab3ba','2 POWER SUPPLIES')],
 ups:[70,24,T(1,14,14,PALE,'UPS',b)+T(1,22.5,6.8,'#aab3ba','1500 VA')],
 ply:[110,20,T(55,15,11,'#a98a5c','FIRE RETARDANT TREATED',b+' '+mid+' textLength="104" lengthAdjust="spacingAndGlyphs"')],
 paper:[90,110,R(0,0,90,110,'#f7f6f1')+R(4,4,82,102,'none','stroke="#6d767c" stroke-width="1"')+Array.from({length:7},(_,i)=>`<path d="M10 ${14+i*10}h${22+i%3*8}M${44+i%2*6} ${14+i*10}h${24+i%2*8}" stroke="#4c6f96" stroke-width="1.6"/>`+R(36+i%3*4,11+i*10,6,6,'none','stroke="#4c6f96" stroke-width="1.2"')).join('')+R(50,88,36,18,'none','stroke="#6d767c" stroke-width="1"')+T(53,98,6,INK,'WIRING',b)],
 keyb:[113,54,keysOf()],xfmr:[36,20,T(18,9,7,INK,'24 V AC',b+' '+mid)+T(18,17,5.4,DIM,'75 VA',mid)],
 sleeve:[60,16,R(0,0,60,16,'#c9281f','rx="1.4"')+T(30,11.4,9,'#fff','FIRESTOP',b+' '+mid)],
 brand:[60,14,mark(0,-1,15,PALE)+T(16,10.4,8.6,PALE,'BUILDING',b)],
};
(async()=>{const br=await chromium.launch(),meta={};await Promise.all(Object.entries(D).map(async([n,[w,h,svg]])=>{const S=w>400?3:n==='keyb'||n==='ply'?6:8,p=await br.newPage({viewport:{width:Math.round(w*S),height:Math.round(h*S)}});await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w*S}" height="${h*S}" viewBox="0 0 ${w} ${h}" font-family="'Liberation Sans','DejaVu Sans',Arial,sans-serif">${svg}</svg>`);await p.screenshot({path:'tex/'+n+'.png',omitBackground:true});meta[n]=[w/10,h/10];await p.close();}));fs.writeFileSync('tex/meta.json',JSON.stringify(meta));await br.close();console.log(Object.keys(meta).length,'faces');})();

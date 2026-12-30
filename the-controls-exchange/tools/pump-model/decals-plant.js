// Printed faces of the chilled water plant, drawn as SVG and saved as PNG. Units are inches.
const {chromium}=require('playwright'),fs=require('fs');
const mark=(x,y,s,c,t='#e8362a')=>`<g transform="translate(${x} ${y}) scale(${s/128})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M83 25H47L23 49V79L47 103H83" stroke="${c}" stroke-width="14"/><path d="M76 47L108 79M108 47L76 79" stroke="${t}" stroke-width="11"/></g>`;
const T=(x,y,s,c,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" ${o}>${t}</text>`,mid='text-anchor="middle"',b='font-weight="700"',m='font-weight="600"';
const R=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const band=(t,c,dir)=>[22,9,R(0,0,22,9,c)+T(dir>0?9.4:dir<0?12.6:11,6.5,t.length>3?5.2:5.8,'#fff',t,b+' '+mid)+(dir>0?'<path d="M21 4.5l-2.6-2v1.2H16.6v1.6h1.8v1.2z" fill="#fff"/>':dir<0?'<path d="M1 4.5l2.6-2v1.2h1.8v1.6H3.6v1.2z" fill="#fff"/>':'')];
const plate=(w,h,t,s)=>[w,h,R(0,0,w,h,'#202428','rx="1"')+R(.6,.6,w-1.2,h-1.2,'none','rx=".7" stroke="#747b82" stroke-width=".3"')+mark(1.2,h*.12,h*.76,'#f1f3f4')+T(h*.98,h*(s?.56:.68),h*(s?.44:.5),'#f1f3f4',t,b)+(s?T(h*.99,h*.82,h*.17,'#aeb6bd',s,'letter-spacing=".1"'):'')];
const dial=(s)=>{let o=`<circle cx="10" cy="10" r="9.8" fill="#fbfbf9"/>`;for(let i=0;i<=30;i++){const a=(-135+i*9)*Math.PI/180,q=i%5?7.6:6.8;o+=`<path d="M${10+Math.sin(a)*8.6} ${10-Math.cos(a)*8.6}L${10+Math.sin(a)*q} ${10-Math.cos(a)*q}" stroke="#1c2125" stroke-width="${i%5?.2:.45}"/>`;}for(let i=0;i<=6;i++){const a=(-135+i*45)*Math.PI/180;o+=T(10+Math.sin(a)*5.4,10.7-Math.cos(a)*5.4,2,'#1c2125',i*10,mid);}return o+T(10,15.6,1.6,'#1c2125','PSI',mid)+`<g transform="rotate(${s} 10 10)"><path d="M9.6 12L10 2.6 10.4 12z" fill="#b3241c"/></g><circle cx="10" cy="10" r=".9" fill="#1c2125"/>`;};
const D={
 chws:band('CHWS','#1d5fae',1),chwr:band('CHWR','#5a93cf',-1),cws:band('CWS','#176b3c',-1),cwr:band('CWR','#3f9a63',1),
 ct1:plate(40,12,'CT-1','COOLING TOWER'),ch1:plate(24,8,'CH-1','500 TONS'),ahu1:plate(26,8,'AHU-1','AIR HANDLER'),
 as1:plate(9,5,'AS-1',''),
 pgauge:[20,20,dial(-20)],
 thermo:[4,18,R(0,0,4,18,'#fbfbf9')+R(1.7,1,.6,14.6,'#dfe3e6')+R(1.8,7,.4,8.6,'#b3241c')+Array.from({length:15},(_,i)=>R(.5,1.4+i*.95,i%5?.6:1,.12,'#1c2125')+R(i%5?2.9:2.5,1.4+i*.95,i%5?.6:1,.12,'#1c2125')).join('')],
 chp:[12.4,8,R(0,0,12.4,8,'#e9ebec','rx=".4"')+mark(.3,.6,4,'#2b3034')+T(4.6,3.4,2.6,'#2b3034','CH-1',b)+T(4.6,5.4,1.2,'#5a6269','WATER CHILLER')],
 vfdt:[13,7,T(6.5,2.4,1.9,'#2b3034','CT-1 FAN',b+' '+mid)+T(6.5,4.6,1.4,'#5a6269','HAND  OFF  AUTO',mid)+`<circle cx="2.6" cy="6" r=".7" fill="#2f8f55"/><circle cx="6.5" cy="6" r=".7" fill="#b3241c"/><circle cx="10.4" cy="6" r=".7" fill="#59636c"/>`],
 vfdp:[13,7,T(6.5,2.4,1.9,'#2b3034','CHWP-1',b+' '+mid)+T(6.5,4.6,1.4,'#5a6269','HAND  OFF  AUTO',mid)+`<circle cx="2.6" cy="6" r=".7" fill="#2f8f55"/><circle cx="6.5" cy="6" r=".7" fill="#b3241c"/><circle cx="10.4" cy="6" r=".7" fill="#59636c"/>`],
 mst:[10,6,T(5,2.6,2,'#2b3034','CWP-1',b+' '+mid)+T(5,4.7,1.35,'#5a6269','STARTER',mid)],
 plc:[22,24,mark(5.5,0,11,'#2b3034')+T(11,15,3.4,'#2b3034','PLANT',b+' '+mid)+T(11,17.8,1.8,'#5a6269','CONTROLLER',mid)+R(5.6,20,10.8,3.6,'#e3b21f','rx=".3"')+T(11,22.6,2.1,'#17191b','24 VAC',b+' '+mid)]
};
(async()=>{const br=await chromium.launch(),S=24;const meta={};await Promise.all(Object.entries(D).map(async([n,[w,h,svg]])=>{const p=await br.newPage({viewport:{width:Math.round(w*S),height:Math.round(h*S)}});await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w*S}" height="${h*S}" viewBox="0 0 ${w} ${h}" font-family="'Liberation Sans',Arial,sans-serif">${svg}</svg>`);await p.screenshot({path:'tex/'+n+'.png',omitBackground:true});meta[n]=[w,h];await p.close();}));fs.writeFileSync('tex/meta.json',JSON.stringify(meta));await br.close();console.log(Object.keys(meta).length+' pictures');})();

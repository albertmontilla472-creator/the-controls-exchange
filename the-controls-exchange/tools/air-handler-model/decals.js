// Printed faces of the air handler, drawn as SVG and saved as PNG. Units are the units of the scene.
const {chromium}=require('playwright'),fs=require('fs');
const mark=(x,y,s,c,t='#e8362a')=>`<g transform="translate(${x} ${y}) scale(${s/128})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M83 25H47L23 49V79L47 103H83" stroke="${c}" stroke-width="14"/><path d="M76 47L108 79M108 47L76 79" stroke="${t}" stroke-width="11"/></g>`;
const T=(x,y,s,c,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" ${o}>${t}</text>`,mid='text-anchor="middle"',b='font-weight="700"',m='font-weight="600"';
const R=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const band=(w,t,c)=>[w,9,R(0,0,w,9,c)+T(w/2,6.6,5.6,'#fff',t,b+' '+mid)];
const D={
 plate:[86,24,R(0,0,86,24,'#202428','rx="1.4"')+R(1.2,1.2,83.6,21.6,'none','rx=".9" stroke="#747b82" stroke-width=".3"')+mark(3,2.4,19,'#f1f3f4')+T(26,13.4,9.4,'#f1f3f4','AHU-1',b)+T(26.3,18.6,3.3,'#aeb6bd','CX AIR HANDLER','letter-spacing=".2"')],
 dra:[80,16,R(0,0,80,16,'#2f8a4a','rx=".6"')+T(46,11.4,8,'#fff','RETURN AIR',b+' '+mid)+`<path d="M4 8l8-5v3h7v4h-7v3z" fill="#fff"/>`],
 dsa:[70,16,R(0,0,70,16,'#1d5fae','rx=".6"')+T(28,11.4,8,'#fff','SUPPLY AIR',b+' '+mid+' textLength="48"')+`<path d="M66 8l-6-5v3h-5v4h5v3z" fill="#fff"/>`],
 vfd:[30,46,R(0,0,30,46,'#2c3135','rx="1"')+mark(9.6,2,10.8,'#eef0f2')+R(4,14,22,12,'#0b1512','rx=".8"')+T(15,17.6,2,'#8d959b','SUPPLY FAN',mid)+['','',''].map((_,i)=>`<circle cx="${8+i*7}" cy="32" r="2.2" fill="#454c52"/>`).join('')+T(8,38,2,'#aeb6bd','HAND',mid)+T(15,38,2,'#aeb6bd','OFF',mid)+T(22,38,2,'#aeb6bd','AUTO',mid)+T(15,43,2.6,'#dfe3e6','VFD',b+' '+mid)],
 ctl:[34,44,R(0,0,34,44,'#d5d9db','rx=".8"')+mark(10,3,14,'#2b3034')+T(17,22,4,'#2b3034','AHU-1',b+' '+mid)+T(17,26,2.2,'#5a6269','CONTROLLER',mid)+R(9,33,16,5,'#f6c51c','rx=".4"')+T(17,36.6,2.6,'#17191b','24 VAC',b+' '+mid)],
 gauge:[18,18,`<circle cx="9" cy="9" r="8.8" fill="#fbfbf9"/>`+Array.from({length:11},(_,i)=>{const a=(-135+i*27)*Math.PI/180,q=i%5?6.6:5.9;return `<path d="M${9+Math.sin(a)*7.6} ${9-Math.cos(a)*7.6}L${9+Math.sin(a)*q} ${9-Math.cos(a)*q}" stroke="#1c2024" stroke-width="${i%5?.3:.55}"/>`;}).join('')+T(9,14.4,2.1,'#1c2024','IN. W.C.',mid)],
 chws:band(30,'CHWS','#1d5fae'),chwr:band(30,'CHWR','#3f86d2'),hws:band(24,'HWS','#b3271f'),hwr:band(24,'HWR','#d5574a'),
 act:[16,16,R(0,0,16,16,'#e7eaec','rx="1"')+`<circle cx="8" cy="8" r="6.4" fill="#f8f9f9" stroke="#8b949b" stroke-width=".4"/>`+T(8,3.6,2,'#2b3034','0',b+' '+mid)+T(14,8.7,2,'#2b3034','1',b+' '+mid)],
 frz:[14,12,R(0,0,14,12,'#c6cbce','rx=".6"')+T(7,4.4,2.6,'#23282c','LOW LIMIT',b+' '+mid+' textLength="12" lengthAdjust="spacingAndGlyphs"')+T(7,8,2.8,'#b3271f','38 °F',b+' '+mid)],
 smk:[20,12,R(0,0,20,12,'#eceeef','rx=".6"')+T(10,5,3.2,'#23282c','SMOKE',b+' '+mid)+T(10,9,2.4,'#5a6269','DETECTOR',mid)],
};
(async()=>{const br=await chromium.launch(),S=16;const meta={};await Promise.all(Object.entries(D).map(async([n,[w,h,svg]])=>{const p=await br.newPage({viewport:{width:Math.round(w*S),height:Math.round(h*S)}});await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w*S}" height="${h*S}" viewBox="0 0 ${w} ${h}" font-family="'Liberation Sans',Arial,sans-serif">${svg}</svg>`);await p.screenshot({path:'tex/'+n+'.png',omitBackground:true});meta[n]=[w,h];await p.close();}));fs.writeFileSync('tex/meta.json',JSON.stringify(meta));await br.close();})();

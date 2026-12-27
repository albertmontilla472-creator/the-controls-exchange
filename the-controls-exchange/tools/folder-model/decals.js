// Printed faces of the folder objects, drawn as SVG and saved as PNG.
const {chromium}=require('playwright'),fs=require('fs');
const mark=(x,y,s,c='#2b3034',t='#e8362a')=>`<g transform="translate(${x} ${y}) scale(${s/128})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M83 25H47L23 49V79L47 103H83" stroke="${c}" stroke-width="14"/><path d="M76 47L108 79M108 47L76 79" stroke="${t}" stroke-width="11"/></g>`;
const T=(x,y,s,c,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" ${o}>${t}</text>`,mid='text-anchor="middle"',b='font-weight="700"';
const R=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const block=(x,y,w,t,c,rows)=>R(x,y,w,5+rows.length*4,'#fbfcfc','rx=".8" stroke="#77818a" stroke-width=".35"')+R(x,y,w,4.4,c,'rx=".8"')+T(x+1.6,y+3.3,2.8,'#fff',t,b)+rows.map((r,i)=>T(x+1.6,y+8+i*4,2.5,'#3a444c',r)).join('');
const D={
 sheet:[60,38,R(0,0,60,38,'#e9edf0')+Array.from({length:19},(_,i)=>`<path d="M${i*3.2} 0V38M0 ${i*3.2}H60" stroke="#d4dbe0" stroke-width=".15"/>`).join('')+R(0,0,60,4,'#d0342b')+mark(.8,.3,3.4,'#fff','#fff')+`<path d="M20 14H26V22H32M20 27H29V26H32M50 23.4H58" fill="none" stroke="#2f7d46" stroke-width=".7"/>`+block(4,8,16,'Temp','#4d7a9c',['Out  72.4'])+block(4,21,16,'Setpoint','#4d7a9c',['Out  70.0'])+block(32,14,18,'Loop','#8a5a2b',['Pv','Sp','Out 38%'])],
 plate:[30,10,R(0,0,30,10,'#f6f6f2','rx=".6" stroke="#8a9299" stroke-width=".3"')+T(15,7,5,'#2b3034','CONFIG',b+' '+mid)],
 plate2:[30,10,R(0,0,30,10,'#f6f6f2','rx=".6" stroke="#8a9299" stroke-width=".3"')+T(15,7,5,'#2b3034','STATION',b+' '+mid)],
 plate3:[24,6,R(0,0,24,6,'#f6f6f2','rx=".5"')+T(12,4.5,4,'#2b3034','PDF',b+' '+mid)],
 fmark:[18,18,mark(0,0,18,'#7a5410','#c8371f')],
 sheet0:[58,46,R(0,0,58,46,'#fbfaf6')+T(5,7,3.4,'#2b3034','User guide',b)+R(5,10,46,.8,'#c0392b')],
 sheet1:[58,46,R(0,0,58,46,'#f4f8fb')+R(1.5,1.5,55,43,'none','stroke="#2c5f8a" stroke-width=".5"')+'<path d="M6 8H46M6 14H46M14 8V14M22 8l6 6M22 14l6-6" fill="none" stroke="#2c5f8a" stroke-width=".6"/>'],
 sheet2:[58,46,R(0,0,58,46,'#fbfaf6')+T(5,7,3.4,'#2b3034','Wiring',b)+[0,1,2].map(i=>R(5,10+i*3,[44,38,46][i],.8,'#9aa2a8')).join('')],
 star:[20,15,R(0,0,20,15,'#f6f6f2','rx="1" stroke="#8a9299" stroke-width=".3"')+'<path d="M10 2l1.75 3.7 4.05.5-3 2.8.8 4L10 11l-3.6 2 .8-4-3-2.8 4.05-.5z" fill="#e8a81c" stroke="#a8720c" stroke-width=".4" stroke-linejoin="round"/>'],
 card:[52,30,R(0,0,52,30,'#fbfaf6')+R(0,0,52,4,'#d0342b')+R(5,9,30,1.6,'#6d767d')+R(5,14,41,1,'#b9c0c5')+R(5,18,36,1,'#b9c0c5')],
 lines:[52,60,R(0,0,52,60,'#fcfbf7')+Array.from({length:8},(_,i)=>`<path d="M4 ${19.5+i*6.4}H48" stroke="#bcd0e2" stroke-width=".35"/>`).join('')+`<path d="M9.5 0V60" stroke="#e2a6a0" stroke-width=".3"/>`+T(11,12,4.4,'#2b3034','Takeaway',b)],
 blank:[60,48,R(0,0,60,48,'#fbfaf6')+[0,1,2,3].map(i=>{const y=5+i*11;return i===2?`<rect x="5" y="${y-1}" width="50" height="9" rx="1" fill="none" stroke="#a9b2b8" stroke-width=".5" stroke-dasharray="2 1.4"/>`:R(5,y,7,7,'#c9d2d8','rx="1"')+R(15,y+1,[30,24,0,27][i],1.8,'#7b858c')+R(15,y+4.6,[20,28,0,16][i],1.2,'#c3cacf')}).join('')],
 ctl:[40,26,R(0,0,40,26,'#e3e6e7','rx="1"')+mark(3,4,9)+T(13.4,10.4,4.6,'#2b3034','CX-9000',b)+T(3.4,18,2.5,'#5a6269','STATION')+T(3.4,22.4,2.5,'#5a6269','PORT')],
 term:[8,5,T(4,4,4,'#2b3034','1',b+' '+mid)],
 cover:[36,48,R(0,0,36,48,'#8e1f1a')+R(3,3,30,42,'none','stroke="#e9c46a" stroke-width=".5"')+mark(10,9,16,'#f3ead2','#e9c46a')+T(18,33,4,'#f3ead2','CONTROLS',b+' '+mid)+T(18,38,4,'#f3ead2','STANDARD',b+' '+mid)],
 page:[36,48,R(0,0,36,48,'#fbfaf5')+T(5,8,3.2,'#2b3034','Sequence of operation',b+' textLength="26" lengthAdjust="spacingAndGlyphs"')+Array.from({length:15},(_,i)=>R(5,12+i*2.1,[26,24,25,18,26,23,26,14,25,26,22,26,24,25,12][i],.7,'#9aa2a8')).join('')],
 plan:[70,46,R(0,0,70,46,'#f4f8fb')+R(1.5,1.5,67,43,'none','stroke="#2c5f8a" stroke-width=".4"')+`<g fill="none" stroke="#2c5f8a" stroke-width=".5"><path d="M6 14H58M6 22H58M12 14V22M20 14L26 22M20 22L26 14M32 14V22M35 14V22"/><circle cx="47" cy="18" r="3.4"/><path d="M12 22V34H32V22M52 22V34H44"/></g>`+R(48,36,18,6.6,'#fff','stroke="#2c5f8a" stroke-width=".3"')+T(57,40.6,3,'#2c5f8a','M-601',b+' '+mid)],
 meter:[20,12,R(0,0,20,12,'#b9c8b0','rx=".6"')+T(18.4,9.6,7.4,'#1f2a22','24.3','text-anchor="end" font-family="DejaVu Sans Mono,monospace" '+b)],
};
for(const n of [0,1,2,3])D['list'+n]=[36,46,R(0,0,36,46,'#fdfdfb')+T(4,7,3.6,'#2b3034','Checkout',b)+[0,1,2,3].map(i=>{const y=12+i*8;return R(4,y,5,5,'#fff','rx=".7" stroke="#59636b" stroke-width=".6"')+R(12,y+1,[18,20,15,19][i],1,'#8f989f')+R(12,y+3.2,[12,9,14,10][i],1,'#c3c9cd')+(i<=n?`<path d="M4.8 ${y+2.6}l1.6 1.8 4-5" fill="none" stroke="#1f8a46" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`:'');}).join('')];
(async()=>{const br=await chromium.launch(),S=16,meta={};await Promise.all(Object.entries(D).map(async([n,[w,h,svg]])=>{const p=await br.newPage({viewport:{width:Math.round(w*S),height:Math.round(h*S)}});await p.setContent(`<style>*{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w*S}" height="${h*S}" viewBox="0 0 ${w} ${h}" font-family="'Liberation Sans',Arial,sans-serif">${svg}</svg>`);await p.screenshot({path:'tex/'+n+'.png',omitBackground:true});meta[n]=[w,h];await p.close();}));fs.writeFileSync('tex/meta.json',JSON.stringify(meta));await br.close();})();

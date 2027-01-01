// Printed faces of the energy recovery ventilator on the roof, drawn as SVG and saved as PNG. Units are inches.
const {chromium}=require('playwright'),fs=require('fs');
const mark=(x,y,s,c,t='#e8362a')=>`<g transform="translate(${x} ${y}) scale(${s/128})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M83 25H47L23 49V79L47 103H83" stroke="${c}" stroke-width="14"/><path d="M76 47L108 79M108 47L76 79" stroke="${t}" stroke-width="11"/></g>`;
const T=(x,y,s,c,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" ${o}>${t}</text>`,mid='text-anchor="middle"',b='font-weight="700"';
const R=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const plate=(w,h,t,s)=>[w,h,R(0,0,w,h,'#202428','rx="1"')+R(.6,.6,w-1.2,h-1.2,'none','rx=".7" stroke="#747b82" stroke-width=".3"')+mark(1.2,h*.12,h*.76,'#f1f3f4')+T(h*.98,h*.56,h*.44,'#f1f3f4',t,b)+T(h*.99,h*.82,h*.17,'#c3cad0',s)];
// duct labels: a colored band with an arrow. dir 0 right, 1 up, 2 left
const HEAD=['<path d="M32.6 4.5l-4.4-3v2h-3v2h3v2z" fill="#fff"/>','<path d="M4.2 1.2l3.2 3.8H5.3v2.8H3.1V5H1z" fill="#fff"/>','<path d="M1.4 4.5l4.4-3v2h3v2h-3v2z" fill="#fff"/>','<path d="M4.2 7.8L1 4h2.1V1.2h2.2V4h2.1z" fill="#fff"/>'];
const arrow=(t,c,dir)=>[34,9,R(0,0,34,9,c,'rx=".8"')+T(dir===0?13.2:dir===2?21.4:21,6,dir===0?2.95:t.length>10?3.25:3.7,'#fff',t,b+' '+mid)+HEAD[dir]];
const chip=(x,y,w,h)=>R(x,y,w,h,'#17191b','rx=".08"')+Array.from({length:Math.floor(w/.24)},(_,i)=>R(x+.08+i*.24,y-.1,.1,.1,'#c9ced1')+R(x+.08+i*.24,y+h,.1,.1,'#c9ced1')).join('');
const row=(x,y,n,c,s=.62)=>R(x,y,n*s+.2,1.1,c,'rx=".1"')+Array.from({length:n},(_,i)=>`<circle cx="${x+.1+s/2+i*s}" cy="${y+.55}" r=".19" fill="#c3c9cc"/>`).join('');
const drive=t=>[6,9,R(0,0,6,9,'#d9dddf','rx=".3"')+R(.7,.7,4.6,2.2,'#17191b','rx=".2"')+T(3,4.1,t.length>10?.78:.85,'#2b3034',t,b+' '+mid)+[0,1,2,3,4,5].map(i=>R(.9+(i%3)*1.5,4.8+Math.floor(i/3)*1.2,1.2,.8,i===3?'#2f7d4a':i===5?'#b3241c':'#59636c','rx=".15"')).join('')+T(3,8.2,.6,'#5a6269','DRIVE',mid)];
const D={
 erv:plate(32,8,'ERV-1','ENERGY RECOVERY VENTILATOR'),
 sa:arrow('SUPPLY AIR','#1d5fae',0),ra:arrow('RETURN AIR','#3f7f57',0),
 wheel:[13,5,R(0,0,13,5,'#e9ecee','rx=".3"')+R(.25,.25,12.5,4.5,'none','rx=".2" stroke="#59636c" stroke-width=".15"')+T(6.5,2.2,1.5,'#2b3034','ENERGY WHEEL',b+' '+mid)+T(6.5,3.8,.95,'#59636c','Slides out to the front',mid)],
 warnb:[7,3.4,R(0,0,7,3.4,'#e3a21f','rx=".2"')+'<path d="M1.6 .55l1.2 2.2H.4z" fill="#17191b"/><path d="M1.45 1.1h.3v.85h-.3zM1.45 2.15h.3v.3h-.3z" fill="#e3a21f"/>'+T(4.8,1.5,.92,'#17191b','WARNING',b+' '+mid)+T(4.8,2.6,.62,'#17191b','Moving parts',mid)],
 warnv:[7,3.4,R(0,0,7,3.4,'#e3a21f','rx=".2"')+'<path d="M1.6 .55l1.2 2.2H.4z" fill="#17191b"/><path d="M1.7 1.05l-.5.85h.4l-.15.6.6-.85h-.4z" fill="#e3a21f"/>'+T(4.8,1.5,.92,'#17191b','WARNING',b+' '+mid)+T(4.8,2.6,.66,'#17191b','High voltage',mid)],
 drvs:drive('SUPPLY FAN'),drve:drive('EXHAUST FAN'),drvw:drive('WHEEL'),
 ctl:[10,7.4,R(0,0,10,7.4,'#e4e7e8','rx=".35"')+row(.5,.4,14,'#3a4147')+row(.5,5.9,14,'#2b7d4f')+R(.6,1.9,8.8,3.5,'#cfd5d8','rx=".25"')+mark(.9,2.2,2.2,'#4f545a')+T(3.4,3.2,1.05,'#2b3034','ERV-1',b)+T(3.4,4.2,.66,'#59636c','CONTROLLER')+R(7.2,2.3,1.9,2.7,'#3a4147','rx=".15"')+[0,1,2].map(i=>R(7.5,2.65+i*.75,1.3,.4,'#59636c','rx=".1"')).join('')],
 trafo:[3.4,3.4,R(0,0,3.4,3.4,'#dfe3e6','rx=".2"')+T(1.7,1.5,.75,'#2b3034','120 V',b+' '+mid)+T(1.7,2.6,.75,'#2b3034','24 V',b+' '+mid)],
 disc:[8,11,T(4,2,1.5,'#2b3034','ERV-1',b+' '+mid)+T(4,3.4,.95,'#5a6269','DISCONNECT',mid)+T(6.6,5.4,1,'#2f7d4a','ON',b+' '+mid)+T(6.6,9.6,1,'#b3241c','OFF',b+' '+mid)],
 dp:[3.6,3.6,'<circle cx="1.8" cy="1.8" r="1.75" fill="#eef0f1"/>'+T(1.8,1.7,.62,'#2b3034','PRESSURE',b+' '+mid)+T(1.8,2.5,.5,'#5a6269','0 to 2 in. w.c.',mid)],
 airf:[9,3,R(0,0,9,3,'#f3f5f5','rx=".2"')+T(5.75,1.85,.98,'#2b3034','AIR FLOW',b+' '+mid)+'<path d="M.5 1.5l1.3-.9v.55h1v.7h-1v.55z" fill="#b3241c"/>'],
 airr:[9,3,R(0,0,9,3,'#f3f5f5','rx=".2"')+T(3.25,1.85,.98,'#2b3034','AIR FLOW',b+' '+mid)+'<path d="M8.5 1.5l-1.3-.9v.55h-1v.7h1v.55z" fill="#b3241c"/>'],
 igc:[5,4,R(0,0,5,4,'#23272a','rx=".2"')+R(.3,.3,4.4,1.5,'#dfe3e6','rx=".1"')+T(2.5,1.02,.62,'#17191b','IGNITION',b+' '+mid)+T(2.5,1.62,.5,'#17191b','CONTROL',mid)+chip(.8,2.4,1.6,.7)+`<circle cx="3.9" cy="2.8" r=".22" fill="#5c2a22"/>`],
 gasl:[12,3,R(0,0,12,3,'#f2c21a')+T(5.2,2.2,2,'#17191b','GAS',b+' '+mid)+'<path d="M8 1.5l1.6-1v.6h2v.8h-2v.6z" fill="#17191b"/>'],
 comp1:[5,3.4,R(0,0,5,3.4,'#eef0f1','rx=".3"')+T(2.5,2.45,2.4,'#17191b','C1',b+' '+mid)],
 gfci:[3,4.6,R(0,0,3,4.6,'#e9ebec','rx=".3"')+R(.7,.6,1.6,3.4,'#f7f8f8','rx=".2" stroke="#aeb4b8" stroke-width=".08"')+[1.3,3.1].map(y=>R(1.05,y-.3,.14,.5,'#2b3034')+R(1.8,y-.3,.14,.5,'#2b3034')).join('')]
};
(async()=>{const br=await chromium.launch(),meta={};await Promise.all(Object.entries(D).map(async([n,[w,h,svg]])=>{const S=Math.min(90,1100/w);const p=await br.newPage({viewport:{width:Math.round(w*S),height:Math.round(h*S)}});await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w*S}" height="${h*S}" viewBox="0 0 ${w} ${h}" font-family="'Liberation Sans',Arial,sans-serif">${svg}</svg>`);await p.screenshot({path:'tex/'+n+'.png',omitBackground:true});meta[n]=[w,h];await p.close();}));fs.writeFileSync('tex/meta.json',JSON.stringify(meta));await br.close();console.log(Object.keys(meta).length,'faces');})();

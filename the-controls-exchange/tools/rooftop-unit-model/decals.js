// Printed faces of the rooftop unit, drawn as SVG and saved as PNG. Units are inches.
const {chromium}=require('playwright'),fs=require('fs');
const mark=(x,y,s,c,t='#e8362a')=>`<g transform="translate(${x} ${y}) scale(${s/128})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M83 25H47L23 49V79L47 103H83" stroke="${c}" stroke-width="14"/><path d="M76 47L108 79M108 47L76 79" stroke="${t}" stroke-width="11"/></g>`;
const T=(x,y,s,c,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" ${o}>${t}</text>`,mid='text-anchor="middle"',b='font-weight="700"';
const R=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const plate=(w,h,t,s)=>[w,h,R(0,0,w,h,'#202428','rx="1"')+R(.6,.6,w-1.2,h-1.2,'none','rx=".7" stroke="#747b82" stroke-width=".3"')+mark(1.2,h*.12,h*.76,'#f1f3f4')+T(h*.98,h*(s?.56:.68),h*(s?.44:.5),'#f1f3f4',t,b)+(s?T(h*.99,h*.82,h*.17,'#aeb6bd',s,'letter-spacing=".1"'):'')];
const arrow=(t,c,dir)=>[34,9,R(0,0,34,9,c,'rx="1"')+T(dir>0?14.2:19.6,6.05,3.9,'#fff',t,b+' '+mid)+(dir>0?'<path d="M32.6 4.5l-4-3v2h-3v2h3v2z" fill="#fff"/>':'<path d="M5 1.4l3 3.6H6v2.6H4V5H2z" fill="#fff"/>')];
const chip=(x,y,w,h)=>R(x,y,w,h,'#17191b','rx=".08"')+Array.from({length:Math.floor(w/.24)},(_,i)=>R(x+.08+i*.24,y-.1,.1,.1,'#c9ced1')+R(x+.08+i*.24,y+h,.1,.1,'#c9ced1')).join('');
const TERM=['R','C','G','Y1','Y2','W1','W2'];
const D={
 rtu:plate(26,8,'RTU-1','ROOFTOP UNIT'),
 sa:arrow('SUPPLY AIR','#1d5fae',1),ra:arrow('RETURN AIR','#3f7f57',-1),
 board:[9,11,R(0,0,9,11,'#1d6b4a','rx=".25"')+R(.12,.12,8.76,10.76,'none','rx=".2" stroke="#2f8a63" stroke-width=".08"')+Array.from({length:9},(_,i)=>`<path d="M${1+i*.8} 2.4v${3+i%3}l${i%2?.5:-.5} .5v2" fill="none" stroke="#2c8a60" stroke-width=".07"/>`).join('')
  +chip(3,4,2.6,2.6)+chip(6.4,4.2,1.7,.9)+chip(6.4,6,1.7,.9)+chip(.8,4.2,1.5,.8)+R(.5,.5,8,1.1,'#2f3539','rx=".08"')+Array.from({length:16},(_,i)=>`<circle cx="${.75+i*.5}" cy="1.05" r=".16" fill="#b8bec2"/>`).join('')+R(.5,9.4,8,1.1,'#2b7d4f','rx=".08"')+Array.from({length:16},(_,i)=>`<circle cx="${.75+i*.5}" cy="9.95" r=".16" fill="#d3d8da"/>`).join('')
  +R(.8,7.2,3.4,1.5,'#0f1b14','rx=".1"')+T(2.5,8.22,.78,'#8fe3a8','RTU-1',b+' '+mid)+T(6.8,8.4,.62,'#dff1e7','UNIT CONTROL',mid)],
 term:[9,2.6,R(0,0,9,2.6,'#2b3034','rx=".15"')+TERM.map((t,i)=>R(.25+i*1.23,.3,1.1,2,'#e9ebec','rx=".08"')+T(.8+i*1.23,1.15,.7,'#17191b',t,b+' '+mid)+`<circle cx="${.8+i*1.23}" cy="1.75" r=".32" fill="#a9aeb2"/><path d="M${.55+i*1.23} 1.75h.5" stroke="#4b5257" stroke-width=".1"/>`).join('')],
 igc:[5,4,R(0,0,5,4,'#23272a','rx=".2"')+R(.3,.3,4.4,1.5,'#dfe3e6','rx=".1"')+T(2.5,1.02,.62,'#17191b','IGNITION',b+' '+mid)+T(2.5,1.62,.5,'#17191b','CONTROL',mid)+chip(.8,2.4,1.6,.7)+`<circle cx="3.9" cy="2.8" r=".22" fill="#5c2a22"/>`],
 drive:[6,9,R(0,0,6,9,'#d9dddf','rx=".3"')+R(.7,.7,4.6,2.2,'#17191b','rx=".2"')+T(3,4.2,.85,'#2b3034','SUPPLY FAN',b+' '+mid)+[0,1,2,3,4,5].map(i=>R(.9+(i%3)*1.5,4.9+Math.floor(i/3)*1.2,1.2,.8,'#59636c','rx=".15"')).join('')+T(3,8.2,.6,'#5a6269','DRIVE',mid)],
 warnv:[7,3.4,R(0,0,7,3.4,'#e3a21f','rx=".2"')+'<path d="M1.6 .55l1.2 2.2H.4z" fill="#17191b"/><path d="M1.7 1.05l-.5.85h.4l-.15.6.6-.85h-.4z" fill="#e3a21f"/>'+T(4.8,1.5,.92,'#17191b','WARNING',b+' '+mid)+T(4.8,2.6,.66,'#17191b','High voltage',mid)],
 gasl:[12,3,R(0,0,12,3,'#f2c21a')+T(5.2,2.2,2,'#17191b','GAS',b+' '+mid)+'<path d="M8 1.5l1.6-1v.6h2v.8h-2v.6z" fill="#17191b"/>'],
 disc:[8,11,T(4,2,1.5,'#2b3034','RTU-1',b+' '+mid)+T(4,3.4,.95,'#5a6269','DISCONNECT',mid)+T(6.6,5.4,1,'#2f7d4a','ON',b+' '+mid)+T(6.6,9.6,1,'#b3241c','OFF',b+' '+mid)],
 comp1:[5,3.4,R(0,0,5,3.4,'#eef0f1','rx=".3"')+T(2.5,2.45,2.4,'#17191b','C1',b+' '+mid)],comp2:[5,3.4,R(0,0,5,3.4,'#eef0f1','rx=".3"')+T(2.5,2.45,2.4,'#17191b','C2',b+' '+mid)],
 stat:[4.6,4.6,R(0,0,4.6,4.6,'#f5f6f6','rx=".5"')+R(.5,.5,3.6,2.2,'#dfe8ec','rx=".2"')+R(.9,3.3,.9,.7,'#c3cacf','rx=".2"')+R(2.8,3.3,.9,.7,'#c3cacf','rx=".2"')],
 smk:[5,2,T(2.5,1.4,1.15,'#5a6269','SMOKE',b+' '+mid)],
 flow:[8,4,'<path d="M7.6 2L4.6 .3v1H.6v1.4h4v1z" fill="#2b3034"/>'],
 slope:[7,2,T(3.5,1.35,1.05,'#2b3034','AIR FLOW',b+' '+mid)],
 gfci:[3,4.6,R(0,0,3,4.6,'#e9ebec','rx=".3"')+R(.7,.6,1.6,3.4,'#f7f8f8','rx=".2" stroke="#aeb4b8" stroke-width=".08"')+[1.3,3.1].map(y=>R(1.05,y-.3,.14,.5,'#2b3034')+R(1.8,y-.3,.14,.5,'#2b3034')).join('')]
};
(async()=>{const br=await chromium.launch(),meta={};await Promise.all(Object.entries(D).map(async([n,[w,h,svg]])=>{const S=Math.min(90,1100/w);const p=await br.newPage({viewport:{width:Math.round(w*S),height:Math.round(h*S)}});await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w*S}" height="${h*S}" viewBox="0 0 ${w} ${h}" font-family="'Liberation Sans',Arial,sans-serif">${svg}</svg>`);await p.screenshot({path:'tex/'+n+'.png',omitBackground:true});meta[n]=[w,h];await p.close();}));fs.writeFileSync('tex/meta.json',JSON.stringify(meta));await br.close();console.log(Object.keys(meta).length+' pictures');})();

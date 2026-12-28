// Printed faces of the control loop, drawn as SVG and saved as PNG. Units are inches times ten.
const {chromium}=require('playwright'),fs=require('fs');
const mark=(x,y,s,c,t='#e8362a')=>`<g transform="translate(${x} ${y}) scale(${s/128})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M83 25H47L23 49V79L47 103H83" stroke="${c}" stroke-width="14"/><path d="M76 47L108 79M108 47L76 79" stroke="${t}" stroke-width="11"/></g>`;
const T=(x,y,s,c,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" ${o}>${t}</text>`,mid='text-anchor="middle"',b='font-weight="700"';
const R=(x,y,w,h,f,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const band=(t,c,left,ink='#fff')=>[70,27,R(0,0,70,27,c)+T(left?41:29,20,19,ink,t,b+' '+mid)+(left?`<path d="M3 13.5l8.5-6.5v4h6v5h-6v4z" fill="${ink}"/>`:`<path d="M67 13.5l-8.5-6.5v4h-6v5h6v4z" fill="${ink}"/>`)];
const dial=()=>{let o=`<circle cx="15" cy="15" r="14.8" fill="#fbfbf9"/>`;for(let i=0;i<=40;i++){const a=(-135+i*6.75)*Math.PI/180,q=i%5?11.4:10.2;o+=`<path d="M${15+q*Math.sin(a)} ${15-q*Math.cos(a)}L${15+13*Math.sin(a)} ${15-13*Math.cos(a)}" stroke="#1c2125" stroke-width="${i%5?.35:.75}"/>`;if(i%10===0)o+=T(15+7.6*Math.sin(a),15-7.6*Math.cos(a)+1.2,3.3,'#1c2125',40+i*4,mid+' '+b);}return o+T(15,20.6,2.7,'#59636c','°F',mid);};
const D={
 hws:band('HWS','#b3261d',0),hwr:band('HWR','#d98a80',1,'#2b1512'),dial:[30,30,dial()],
 act:[50,16,mark(-1,.5,15,'#eef1f3')+T(14.6,8,4,'#eef1f3','VALVE ACTUATOR',b)+T(14.6,13,3.3,'#aab3ba','0 to 10 V, 24 V AC, 90 s')],
 scale:[4.4,20,R(0,0,4.4,20,'#f3f4f4')+Array.from({length:11},(_,i)=>R(i%5?2.6:1.6,1.8+i*1.62,i%5?1.8:2.8,.35,'#20262b')).join('')],
 tcp:[74,15,R(0,0,74,15,'#20262b','rx="1.4"')+mark(1.6,1.2,12.6,'#f1f3f4')+T(17,7.2,5.6,'#f1f3f4','TCP-1',b)+T(17,12.4,3.7,'#b9c1c8','SUPPLY AIR TEMPERATURE')],
 hoa:[44,9,T(1,7,4.6,'#20262b','HAND',b)+T(43,7,4.6,'#20262b','AUTO',b+' text-anchor="end"')],
 pwr:[24,6,T(12,5,4.6,'#20262b','POWER',b+' '+mid)],alm:[24,6,T(12,5,4.6,'#20262b','ALARM',b+' '+mid)],
 volt:[40,13,R(0,0,40,13,'#e3b21f','rx=".8"')+T(20,6,5,'#17191b','CAUTION',b+' '+mid)+T(20,11,3.8,'#17191b','24 VOLTS INSIDE',mid)],
 t1:[34,20,mark(1,2.5,15,'#59636c')+T(17,14.4,12,'#20262b','T1',b)],t2:[34,20,mark(1,2.5,15,'#59636c')+T(17,14.4,12,'#20262b','T2',b)],
 door:[60,18,R(0,0,60,18,'#20262b','rx="1.2"')+T(30,8,6,'#f1f3f4','ACCESS DOOR',b+' '+mid)+T(30,14.4,4.2,'#b9c1c8','COIL AND SENSOR',mid)],
 coil:[46,13,R(0,0,46,13,'#20262b','rx="1.2"')+T(23,9.2,7,'#f1f3f4','HC-1',b+' '+mid)],
 flow:[60,15,R(0,0,60,15,'#f3f4f4','rx="1"')+T(23,10.6,8.4,'#20262b','AIR FLOW',b+' '+mid)+'<path d="M57 7.5l-6.5-5v3h-5v4h5v3z" fill="#b3261d"/>'],
};
(async()=>{const br=await chromium.launch(),S=9;const meta={};await Promise.all(Object.entries(D).map(async([n,[w,h,svg]])=>{const p=await br.newPage({viewport:{width:Math.round(w*S),height:Math.round(h*S)}});await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w*S}" height="${h*S}" viewBox="0 0 ${w} ${h}" font-family="'Liberation Sans',Arial,sans-serif">${svg}</svg>`);await p.screenshot({path:'tex/'+n+'.png',omitBackground:true});meta[n]=[w/10,h/10];await p.close();}));fs.writeFileSync('tex/meta.json',JSON.stringify(meta));await br.close();})();

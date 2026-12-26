// Draws links the way the wire sheet does: right angles on the grid, around blocks, one shared trunk for each output.
const WireRouter=(()=>{
 const G=15;
 // blocks: [{x,y,w,h}] in pixels. wires: [{id,source,x1,y1,x2,y2}] from the right edge of a block to the left edge of another.
 // Returns a Map of id -> list of [x,y] points.
 function route(blocks,wires){
  let maxX=0,maxY=0;for(const b of blocks){maxX=Math.max(maxX,b.x+b.w);maxY=Math.max(maxY,b.y+b.h);}
  const cols=Math.ceil(maxX/G)+6,rows=Math.ceil(maxY/G)+6,size=cols*rows,wall=new Uint8Array(size),lineH=new Int32Array(size),lineV=new Int32Array(size);
  for(const b of blocks)for(let r=Math.floor(b.y/G);r<Math.ceil((b.y+b.h)/G);r++)for(let c=Math.floor(b.x/G);c<Math.ceil((b.x+b.w)/G);c++)if(r>=0&&c>=0)wall[r*cols+c]=1;
  const cost=new Float32Array(size*4),from=new Int32Array(size*4),seen=new Int32Array(size*4);let stamp=0;
  const names=new Map(),result=new Map(),step=[1,-1,cols,-cols];
  const order=[...wires].sort((a,b)=>(Math.abs(a.x2-a.x1)+Math.abs(a.y2-a.y1))-(Math.abs(b.x2-b.x1)+Math.abs(b.y2-b.y1)));
  for(const w of order){
   if(!names.has(w.source))names.set(w.source,names.size+1);const me=names.get(w.source);
   const c1=Math.round(w.x1/G),r1=Math.floor(w.y1/G),c2=Math.round(w.x2/G)-1,r2=Math.floor(w.y2/G),start=r1*cols+c1,goal=r2*cols+Math.max(0,c2);
   const path=search(start,goal,c2,r2,me);
   const cells=path||[start,goal],points=[[w.x1,w.y1]];
   for(const cell of cells)points.push([(cell%cols)*G+G/2,Math.floor(cell/cols)*G+G/2]);
   points.push([w.x2,w.y2]);
   if(path)for(let k=0;k<path.length;k++){const a=path[k-1],b=path[k],n=path[k+1];if(a===undefined||n===undefined||Math.abs(b-a)===1||Math.abs(n-b)===1)lineH[b]=lineH[b]&&lineH[b]!==me?-1:me;if((a!==undefined&&Math.abs(b-a)!==1)||(n!==undefined&&Math.abs(n-b)!==1))lineV[b]=lineV[b]&&lineV[b]!==me?-1:me;}
   result.set(w.id,squeeze(path?points:[[w.x1,w.y1],[(points[1][0]),w.y1],[points[1][0],w.y2],[w.x2,w.y2]]));
  }
  return result;
  function search(start,goal,c2,r2,me){
   if(start<0||start>=size||goal<0||goal>=size)return null;
   stamp++;const heap=[],keys=[];
   const push=(key,f)=>{let k=heap.length;heap.push(f);keys.push(key);while(k){const p=(k-1)>>1;if(heap[p]<=heap[k])break;swap(p,k);k=p;}};
   const swap=(a,b)=>{const h=heap[a],y=keys[a];heap[a]=heap[b];keys[a]=keys[b];heap[b]=h;keys[b]=y;};
   const pop=()=>{const key=keys[0],h=heap.pop(),y=keys.pop();if(heap.length){heap[0]=h;keys[0]=y;let k=0;for(;;){let m=2*k+1;if(m>=heap.length)break;if(m+1<heap.length&&heap[m+1]<heap[m])m++;if(heap[k]<=heap[m])break;swap(k,m);k=m;}}return key;};
   const guess=cell=>Math.abs(cell%cols-c2)+Math.abs(Math.floor(cell/cols)-r2);
   cost[start*4]=0;seen[start*4]=stamp;from[start*4]=-1;push(start*4,guess(start));let best=-1,left=60000;
   while(heap.length&&left--){
    const key=pop(),cell=key>>2,dir=key&3,base=cost[key];
    if(cell===goal){best=key;break;}
    const col=cell%cols;
    for(let d=0;d<4;d++){
     if((d^1)===dir)continue;if(d===0&&col===cols-1||d===1&&col===0)continue;
     const next=cell+step[d];if(next<0||next>=size||(wall[next]&&next!==goal))continue;
     const along=d<2?lineH[next]:lineV[next],cross=d<2?lineV[next]:lineH[next];
     let g=base+1+(d===dir?0:4)+(along===me?-0.4:along?14:0)+(cross&&cross!==me?1.5:0);
     if(d!==dir){const turn=d<2?lineV[cell]:lineH[cell],other=d<2?lineH[cell]:lineV[cell];if((turn&&turn!==me)||(other&&other!==me))g+=10;}
     if(next===goal&&d!==0)g+=d===1?40:4;
     const at=next*4+d;if(seen[at]===stamp&&cost[at]<=g)continue;
     seen[at]=stamp;cost[at]=g;from[at]=key;push(at,g+guess(next)*0.6);
    }
   }
   if(best<0)return null;
   const path=[];for(let k=best;k>=0;k=from[k])path.push(k>>2);return path.reverse();
  }
 }
 // Drop the points in the middle of straight runs.
 function squeeze(points){
  const out=[];for(const p of points){const a=out[out.length-2],b=out[out.length-1];if(b&&b[0]===p[0]&&b[1]===p[1])continue;if(a&&((a[0]===b[0]&&b[0]===p[0])||(a[1]===b[1]&&b[1]===p[1])))out.pop();out.push(p);}
  return out;
 }
 // An SVG path with rounded corners.
 function draw(points,radius=5){
  let d='M'+points[0].join(' ');
  for(let k=1;k<points.length-1;k++){const [a,b,c]=[points[k-1],points[k],points[k+1]],toward=(p,q)=>{const len=Math.hypot(q[0]-p[0],q[1]-p[1])||1,r=Math.min(radius,len/2);return [p[0]+(q[0]-p[0])/len*r,p[1]+(q[1]-p[1])/len*r];};d+='L'+toward(b,a).join(' ')+'Q'+b.join(' ')+' '+toward(b,c).join(' ');}
  return d+'L'+points[points.length-1].join(' ');
 }
 return {route,draw,squeeze};
})();

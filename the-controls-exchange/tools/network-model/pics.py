# Turns the renders into the site's pictures: the building, and small pieces for the laptops, the loose cable and the looped patch cord.  pics.py <folder of the renders> <out folder>
import sys,json,os; import numpy as np; from PIL import Image
src,out=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'; os.makedirs(out,exist_ok=True); sc=json.load(open('out/scene-base.json')); total=0
im=lambda n:Image.open(src+n+'.png').convert('RGBA')
base=im('base'); W,H=base.size; u=W/800
def save(im,name,q=86):
    global total; p=f'{out}building-network-{name}.webp'; im.save(p,quality=q,alpha_quality=92,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
smooth=lambda t:t*t*(3-2*t); ramp=lambda n,a,b:smooth(np.clip((np.arange(n)-a)/(b-a),0,1))
FADE=(1-ramp(H,458*u,479*u))[:,None]*ramp(H,0,13*u)[:,None]*(1-ramp(W,781*u,799*u))[None,:]
def fade(im,box=None,rim=0):
    k=np.asarray(im,float).copy(); f=FADE if box is None else FADE[box[1]:box[3],box[0]:box[2]]
    if rim: h,w=k.shape[:2]; f=f*(ramp(h,0,rim)*ramp(h,h-1,h-1-rim))[:,None]*(ramp(w,0,rim)*ramp(w,w-1,w-1-rim))[None,:]
    k[...,3]*=f; return Image.fromarray(k.round().astype('uint8'),'RGBA')
b=fade(base); save(b,'2000',85); save(b.resize((1000,round(1000*H/W)),Image.LANCZOS),'1000',87); AREAS={}; A=np.asarray(base,float)[...,:3]
for n,name in (('l1','laptop-floor-1'),('l2','laptop-floor-2'),('cable','loose-cable'),('loop','patch-cable'),('loop2','patch-cable-laptop')):
    box=[round(v*u) for v in sc['areas'][n]]; q=im(n); assert abs(q.width-(box[2]-box[0]))<3 and abs(q.height-(box[3]-box[1]))<3,(n,q.size,box)
    x,y=min(((dx,dy) for dx in (-1,0,1) for dy in (-1,0,1)),key=lambda d:np.abs(np.asarray(q,float)[4:14,4:-4,:3]-A[box[1]+d[1]+4:box[1]+d[1]+14,box[0]+d[0]+4:box[0]+d[0]+q.width-4]).mean()); box=[box[0]+x,box[1]+y,box[0]+x+q.width,box[1]+y+q.height]
    e=np.abs(np.asarray(q,float)[...,:3]-A[box[1]:box[3],box[0]:box[2]]).max(2); rim=np.concatenate([e[:6].ravel(),e[-6:].ravel(),e[:,:6].ravel(),e[:,-6:].ravel()]); print(n,'shift',x,y,'rim',round(rim.mean(),1),int(rim.max()))
    AREAS[n]=[v/u for v in box]; save(fade(q,box,6),name,87)
def thin(way):
    """Only the points that the line needs: bends, and where it goes behind something"""
    pts=[way[0]]; 
    for p in way[1:]:
        if abs(p[0]-pts[-1][0])+abs(p[1]-pts[-1][1])>.12 or p[2]!=pts[-1][2]: pts.append(p)
    keep=[0]; i=0
    while i<len(pts)-1:
        j=i+1
        while j+1<len(pts) and pts[j+1][2]==pts[i+1][2] and np.hypot(pts[j+1][0]-pts[i][0],pts[j+1][1]-pts[i][1])<14:
            a,c=np.array(pts[i][:2]),np.array(pts[j+1][:2]); d=c-a; L=np.hypot(*d) or 1
            if any(abs(d[0]*(q[1]-a[1])-d[1]*(q[0]-a[0]))/L>.22 for q in pts[i+1:j+1]): break
            j+=1
        keep.append(j); i=j
    out=[[round(q,1) for q in pts[k][:2]]+[pts[k][2]] for k in keep]
    return out
WAYS={}
for n in ('base','l1','l2','loop'):
    for k,w in json.load(open(f'out/scene-{n}.json'))['ways'].items():
        if n=='base' or k not in WAYS: WAYS[k]=thin(w)
def flat(q): return [flat(p) for p in q] if isinstance(q,list) else round(q,2)
SPOT={k:flat(v) for k,v in sc['spot3'].items()}
for n in ('l1','l2'): SPOT.update({k:flat(v) for k,v in json.load(open(f'out/scene-{n}.json'))['spot3'].items() if k.startswith('lap')})
json.dump({'M':sc['M'],'areas':AREAS,'spot3':SPOT,'ways':WAYS},open('out/site.json','w'),separators=(',',':')); print('total',total,'site',os.path.getsize('out/site.json'),{k:(len(w),round(sum(p[2] for p in w)/len(w),2)) for k,w in WAYS.items()})

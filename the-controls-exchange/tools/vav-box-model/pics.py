# Turns the renders into the site's pictures: the opened box, its covers as a second picture, the damper strip, and the layers for the loose tube, the floor lamp and the sun.  pics.py <folder of the renders> <out folder>
import sys,json,os,glob,math; import numpy as np; from PIL import Image,ImageDraw,ImageFilter,ImageChops
src,out=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'; os.makedirs(out,exist_ok=True); sc=json.load(open('out/scene.json')); M=sc['M']; S3=sc['spot3']; total=0
base,closed=(Image.open(src+n+'.png').convert('RGBA') for n in ('base','closed')); W,H=base.size; u=W/800
at=lambda x,y,z:tuple(sum(a*b for a,b in zip(M[i],(x,y,z,1)))/sum(a*b for a,b in zip(M[2],(x,y,z,1)))*u for i in (0,1))
def save(im,name,q=86,aq=92):
    global total; p=f'{out}vav-box-{name}.webp'; im.save(p,quality=q,alpha_quality=aq,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
def hull(P):
    P=sorted(set(P)); c=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]); L=[]; U=[]
    for p in P:
        while len(L)>1 and c(L[-2],L[-1],p)<=0: L.pop()
        L.append(p)
    for p in P[::-1]:
        while len(U)>1 and c(U[-2],U[-1],p)<=0: U.pop()
        U.append(p)
    return L[:-1]+U[:-1]
box=lambda x0,y0,z0,x1,y1,z1:hull([at(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)])
smooth=lambda t:t*t*(3-2*t); ramp=lambda n,a,b:smooth(np.clip((np.arange(n)-a)/(b-a),0,1)); FADE=(1-ramp(W,772*u,799*u))[None,:]*(1-ramp(H,440*u,455.5*u))[:,None]
def fade(im):
    k=np.asarray(im,float).copy(); k[...,3]*=FADE; return Image.fromarray(k.round().astype('uint8'),'RGBA')
half=lambda im:im.resize((1000,round(1000*H/W)),Image.LANCZOS)
b=fade(base); save(b,'2000',84); save(half(b),'1000',86)
# ---- covers: round duct, casing with its enclosure, wrapped duct behind the coil; holes for the actuator that turns and for the dial of the valve
CY,CZ=98,78; m=Image.new('L',(W,H)); d=ImageDraw.Draw(m); cyl=lambda r,x0,x1:hull([at(x,CY+r*math.cos(math.radians(a)),CZ+r*math.sin(math.radians(a))) for x in (x0,x1) for a in range(0,360,4)])
d.polygon(cyl(36.2,130,175),fill=255); d.polygon(cyl(27.6,130,281),fill=255); d.polygon(box(274,56,60,377,140,118.6),fill=255); d.polygon(box(280.4,63.4,112,349.4,132.6,152.6),fill=255); d.polygon(box(415,55.6,38,543,140.4,119),fill=255); d.polygon(box(473,89,108,491.4,109,131),fill=255); d.polygon(box(407,60,44,420,134,112),fill=255)
m=m.filter(ImageFilter.GaussianBlur(1.2*u/2.5)); d=ImageDraw.Draw(m); XB=S3['dact'][0]; zb=CZ+25.6+6
hole=Image.new('L',(W,H)); h=ImageDraw.Draw(hole); disc=lambda x,y,z,r:[at(x+r*math.cos(a/10*math.pi),y+r*math.sin(a/10*math.pi),z) for a in range(20)]
h.polygon(hull([at(x,y,z) for x in (XB-8.4,XB+8.4) for y in (CY-30,CY+6) for z in (zb,zb+16)]+disc(XB,CY,zb+16,8.2)+disc(XB,CY,zb+23,7.2)),fill=255); x,y,z,r=S3['dialh']; h.polygon(disc(x,y,z,r*1.08),fill=255); hole=hole.filter(ImageFilter.GaussianBlur(.5*u/2.5)); m=ImageChops.subtract(m,hole)
A=np.asarray(closed,float); B=np.asarray(base,float); k=np.asarray(m,float)/255; c=A.copy(); c[...,3]=A[...,3]*k; c=fade(Image.fromarray(c.round().astype('uint8'),'RGBA')); save(c,'covers-2000',84); save(half(c),'covers-1000',86)
left=np.abs(A[...,:3]-B[...,:3]).max(2)*(A[...,3]>200)*(1-k)*FADE; Image.fromarray(np.clip(left*4,0,255).astype('uint8')).save('out/left.png'); print('outside the covers: largest difference',left.max().round(),'pixels over 24:',int((left>24).sum()))
# ---- the damper: positions from closed to open, only its region
f=[Image.open(p).convert('RGBA') for p in sorted(glob.glob('seq/dmp*.png'))]; w,h_=f[0].size; s=Image.new('RGBA',(w,h_*len(f)))
for i,im in enumerate(f): s.paste(im,(0,i*h_))
save(s,'damper',84)
# ---- layers: transparent where they do not differ from the base picture
def layer(name,lo,hi,q=84):
    x0,y0,x1,y1=[round(v*u) for v in sc['areas'][name]]; im=Image.open(src+name+'.png').convert('RGBA').crop((x0,y0,x1,y1)); a=np.asarray(im,float); b=np.asarray(base.crop((x0,y0,x1,y1)),float); diff=np.abs(a[...,:3]-b[...,:3]).max(2); k=Image.fromarray(np.clip((diff-lo)/(hi-lo)*255,0,255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.6)); a[...,3]*=np.asarray(k,float)/255; a[...,3]*=FADE[y0:y1,x0:x1]
    e=np.ones(a.shape[:2]); n=8; r=np.linspace(0,1,n); e[:n]*=r[:,None]; e[-n:]*=r[::-1][:,None]; e[:,:n]*=r[None]; e[:,-n:]*=r[::-1][None]; a[...,3]*=e; save(Image.fromarray(a.round().astype('uint8'),'RGBA'),{'loose':'tube'}.get(name,name),q)
layer('loose',14,34); layer('lamp',5,16,80); layer('sun',5,18,78)
n=lambda v:[round(q,2) for q in v]; json.dump({'M':M,'areas':sc['areas'],'spot3':{k:n(v) for k,v in S3.items() if k in ('led','tx','dialh','stat')}},open('out/site.json','w'),separators=(',',':')); print('total',total)

# Turns the renders into the site's pictures: the opened scene, its covers as a second picture, the valve whole and in its large size, and the strips of the moving plugs.  pics.py <folder of the renders> <out folder>
import sys,json,os,glob,math; import numpy as np; from PIL import Image,ImageDraw,ImageFilter,ImageChops
src,out=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'; os.makedirs(out,exist_ok=True); sc=json.load(open('out/scene-base.json')); M=sc['M']; S3=sc['spot3']; total=0
base,closed=(Image.open(src+n+'.png').convert('RGBA') for n in ('base','closed')); W,H=base.size; u=W/800
at=lambda x,y,z:tuple(sum(a*b for a,b in zip(M[i],(x,y,z,1)))/sum(a*b for a,b in zip(M[2],(x,y,z,1)))*u for i in (0,1))
def save(im,name,q=86,aq=92):
    global total; p=f'{out}control-loop-{name}.webp'; im.save(p,quality=q,alpha_quality=aq,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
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
smooth=lambda t:t*t*(3-2*t); ramp=lambda n,a,b:smooth(np.clip((np.arange(n)-a)/(b-a),0,1)); TOP=(1-ramp(H,440*u,459*u))[:,None]*ramp(H,0,9*u)[:,None]; FADE=(1-ramp(W,773*u,789*u))[None,:]*ramp(W,9*u,23*u)[None,:]*TOP; OUTER=(1-ramp(W,786*u,799*u))[None,:]*ramp(W,0,11*u)[None,:]*TOP   # the covers fade further out than the picture below them, so nothing shines through
def fade(im,F=None):
    k=np.asarray(im,float).copy(); k[...,3]*=FADE if F is None else F; return Image.fromarray(k.round().astype('uint8'),'RGBA')
half=lambda im:im.resize((1000,round(1000*H/W)),Image.LANCZOS)
b=fade(base); save(b,'2000',84); save(half(b),'1000',86)
X,Y,Z=16.4,5.6,32.6
# ---- where the valve stands, in both sizes: this part is never in the cover, the page draws it, because the stem moves and the fault needs a larger valve
V=Image.new('L',(W,H)); d=ImageDraw.Draw(V)
for q in (box(X-4.4,13.6,Z-3.2,X+4.5,19.3,Z+3.3),box(X+3,14.6,Z-1.5,X+5.3,16.9,Z+.6),box(X-2.9,Y,Z-1.5,X+2.8,15,Z+1.4),box(X-3.4,Y-4.3,Z-2.4,X+3.4,Y+4.6,Z+2.6),box(X-5.1,Y-3.7,Z-3.6,X+5.1,Y+3.7,Z+3.6),box(X-7,Y-1.9,Z-1.2,X+6.9,Y+1.9,Z+1.9)): d.polygon(q,fill=255)
grow=lambda im,n:im.filter(ImageFilter.MaxFilter(n)); hole=V.filter(ImageFilter.GaussianBlur(1.2)); wide=grow(V,9).filter(ImageFilter.GaussianBlur(1.6))
# ---- covers: the closed duct with its door, the box over the headers, the jackets
m=Image.new('L',(W,H)); d=ImageDraw.Draw(m); d.polygon(box(-24,13.1,27.2,84,29.5,29.6),fill=255); d.polygon(box(21.3,14.6,27.6,29.1,28.1,35.2),fill=255); d.polygon(box(24.7,9.2,31.6,29.3,15.2,34.8),fill=255); d.polygon(box(9.9,28.3,31.6,18.2,32.9,34.8),fill=255); d.polygon(box(-26,28.3,31.6,-.6,32.9,34.8),fill=255)
d.rectangle((0,0,W,at(30,27,28)[1]),fill=255); d.polygon([(0,0),(W,0),at(84,13.1,29.6),at(-24,13.1,29.6)],fill=255); d.rectangle((0,0,21*u,H),fill=255); d.rectangle((774*u,0,W,H),fill=255); m=m.filter(ImageFilter.GaussianBlur(1.6)); m=ImageChops.multiply(m,ImageChops.invert(hole))
needles=Image.new('L',(W,H)); d=ImageDraw.Draw(needles)                                                     # the page draws the needles of both thermometers below the covers, so their faces stay free
for k in ('ts','tr'): x,y,z,r=S3[k]; d.polygon([at(x+.98*math.cos(q*math.pi/30),y+.98*math.sin(q*math.pi/30),z) for q in range(60)],fill=255)
m=ImageChops.subtract(m,needles.filter(ImageFilter.GaussianBlur(1.2)))
# the return riser stands in front of the box: the same in both pictures, so nothing to do for it
A=np.asarray(closed,float); B=np.asarray(base,float); k=np.asarray(m,float)/255; c=A.copy(); c[...,3]=A[...,3]*k; c=fade(Image.fromarray(c.round().astype('uint8'),'RGBA'),OUTER); save(c,'covers-2000',84); save(half(c),'covers-1000',86)
left=np.abs(A[...,:3]-B[...,:3]).max(2)*(1-k)*(1-np.asarray(hole,float)/255)*FADE; Image.fromarray(np.clip(left*4,0,255).astype('uint8')).save('out/left.png'); print('outside the covers: largest difference',left.max().round(),'pixels over 24:',int((left>24).sum()))
# ---- the valve area: whole, large and cut, large and whole
x0,y0,x1,y1=V.getbbox(); x0,y0=(max(0,math.floor((v-8)/5)*5) for v in (x0,y0)); x1=min(W,math.ceil((x1+8)/5)*5); y1=min(H,math.ceil((y1+8)/5)*5); AREA=[v/u for v in (x0,y0,x1,y1)]
def patch(im,name,at0=(0,0)):
    a=np.asarray(im.crop((x0-at0[0],y0-at0[1],x1-at0[0],y1-at0[1])),float).copy(); f=np.asarray(wide.crop((x0,y0,x1,y1)),float)/255*FADE[y0:y1,x0:x1]; a[...,3]*=f; save(Image.fromarray(a.round().astype('uint8'),'RGBA'),name,84)
big=[round(v*u) for v in json.load(open('out/scene-big.json'))['areas']['big'][:2]]; patch(closed,'valve')
for n,name in (('big','valve-large-cut'),('bigc','valve-large')): im=Image.open(src+n+'.png').convert('RGBA'); assert big[0]<=x0 and big[1]<=y0 and big[0]+im.width>=x1 and big[1]+im.height>=y1,(big,im.size,(x0,y0,x1,y1)); patch(im,name,big)
# ---- plugs from closed to open
for key,name in (('trim','plug'),('btrim','plug-large')):
    f=[Image.open(p).convert('RGBA') for p in sorted(glob.glob(f'seq/{key}*.png'))]; assert len(f)==16; w,h=f[0].size; s=Image.new('RGBA',(w,h*16)); [s.paste(im,(0,i*h)) for i,im in enumerate(f)]; save(s,name,84)
S3['bplate']=json.load(open('out/scene-big.json'))['spot3']['bplate']; n=lambda v:[round(q,2) for q in v]; ar=sc['areas']
json.dump({'M':M,'areas':{'valve':AREA,'large':AREA,'largeCut':AREA,'plug':ar['trim'],'plugLarge':ar['btrim']},'spot3':{k:n(v) for k,v in S3.items() if k not in ('whip','nearh','farh')},'ways':sc['ways'],'rooms':json.load(open('out/cavity.json'))},open('out/site.json','w'),separators=(',',':')); print('total',total,'site',os.path.getsize('out/site.json'))

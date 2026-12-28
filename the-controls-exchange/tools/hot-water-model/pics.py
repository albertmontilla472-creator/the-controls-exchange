# Turns the renders into the site's pictures: the opened plant, its covers as a second picture, and the snow.  pics.py <folder of the renders> <out folder>
import sys,json,os; import numpy as np; from PIL import Image,ImageDraw,ImageFilter,ImageChops
src,out=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'; os.makedirs(out,exist_ok=True); sc=json.load(open('out/scene-base.json')); M=sc['M']; S3=sc['spot3']; total=0
base,closed,snow=(Image.open(src+n+'.png').convert('RGBA') for n in ('base','closed','snow')); W,H=base.size; u=W/800
at=lambda x,y,z:tuple(sum(a*b for a,b in zip(M[i],(x,y,z,1)))/sum(a*b for a,b in zip(M[2],(x,y,z,1)))*u for i in (0,1))
def save(im,name,q=86,aq=92):
    global total; p=f'{out}hot-plant-{name}.webp'; im.save(p,quality=q,alpha_quality=aq,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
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
def fade(im):
    """The room goes on to the right: the picture ends softly there"""
    g=Image.new('L',(W,1)); x0,x1=772*u,798*u
    for x in range(W): t=min(1,max(0,(x-x0)/(x1-x0))); g.putpixel((x,0),round(255*(1-t*t*(3-2*t))))
    im=im.copy(); im.putalpha(ImageChops.multiply(im.getchannel('A'),g.resize((W,H)))); return im
half=lambda im:im.resize((1000,round(1000*H/W)),Image.LANCZOS)
b=fade(base); save(b,'2000'); save(half(b),'1000',88)
# ---- covers: the closed picture, only where a cover is
m=Image.new('L',(W,H)); d=ImageDraw.Draw(m)
for x0 in (276,378): d.polygon(box(x0-.2,5.6,111,x0+34.2,67.4,114),fill=255)
for p,q,r,_ in sc['runs']:
    R=r+(1.5 if r>1.5 else 1)+.35; k=0 if p[0]!=q[0] else 1; lo,hi=sorted((p[k],q[k])); lo-=.8; hi+=.8
    d.polygon(box(lo,p[1]-R,p[2]-R*.2,hi,p[1]+R,p[2]+R) if k==0 else box(p[0]-R,lo,p[2]-R*.2,p[0]+R,hi,p[2]+R),fill=255)
d.polygon(box(33.2,129.9,.2,179,147,5.8),fill=255)
m=m.filter(ImageFilter.GaussianBlur(1.2*u/2.5)); A,B=(np.asarray(i,float) for i in (closed,base)); diff=np.abs(A-B).max(2); near=Image.fromarray(((diff>7)*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.6)); mask=np.asarray(m,float)/255*np.asarray(near,float)/255
c=A.copy(); c[...,3]=A[...,3]*mask; c=fade(Image.fromarray(c.round().astype('uint8'),'RGBA')); save(c,'covers-2000'); save(half(c),'covers-1000',88); print('covered',round(float((mask>.5).mean()),4))
# ---- snow: only what is white now, on both roofs and on the parapets
A=np.asarray(snow,float); diff=np.abs(A-B).max(2); line=np.zeros((H,W)); yy,xx=np.mgrid[0:H,0:W]; low=np.array([at(213,129,141),at(520,129,141)]); k=(low[1][1]-low[0][1])/(low[1][0]-low[0][0]); edge=low[0][1]+(xx-low[0][0])*k+3*u; ok=yy<edge; t=np.array(at(-13,231,141)); ok&=~((xx<low[0][0]-1)&(yy>at(-13,226,141)[1]+(xx-t[0])*k+3*u))
a=np.clip((diff-5)/16,0,1)*ok; a=np.asarray(Image.fromarray((a*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8)),float)/255*ok; s=A.copy(); s[...,3]=A[...,3]*a; s=fade(Image.fromarray(s.round().astype('uint8'),'RGBA')); bb=s.getchannel('A').point(lambda q:255 if q>9 else 0).getbbox(); bb=(int(bb[0]//u),int(bb[1]//u),int(-(-bb[2]//u)),int(-(-bb[3]//u))); s=s.crop(tuple(round(q*u) for q in bb)); save(s.resize((s.width//2,s.height//2),Image.LANCZOS),'snow',84); print('snow area',bb,'total',total)
# ---- what the page needs: camera, places, pieces of water
KEYS=['tb one']*2+['tb two']*2+['ts two']*2+['ts all']*6+['ts sys','tr sys']+['tb all']*4+['tb two','ts by']; assert len(KEYS)==len(sc['runs'])
runs=[[*k.split(),r,p[2],*[[a[:2],b_[:2]] for a,b_ in V]] for k,(p,q,r,V) in zip(KEYS,sc['runs'])]
keep=('stat','dialv','lcd1','lcd2','gas1','gas2','dial1','dial2','relief1','relief2','drip1','drip2','trap1','trap2','flue1','flue2','cpl','dialb','gauge','bas','vfd','oat','fm'); n=lambda q:round(q,2) if isinstance(q,float) else q
json.dump({'M':[[round(q,9) for q in r] for r in M],'areas':{'snow':bb},'runs':runs,'spot3':{**{k:[n(q) for q in S3[k]] for k in keep},'win':[S3['win'][0],S3['win'][1],S3['win'][2],round(S3['winx'][-1][1][0]+3,1),S3['win'][4]],'fins':[[a[0],b_[0],a[1],a[2]] for a,b_ in S3['fins']],'element':[S3['element'][0],S3['element'][3]]}},open('out/site.json','w'),separators=(',',':'))

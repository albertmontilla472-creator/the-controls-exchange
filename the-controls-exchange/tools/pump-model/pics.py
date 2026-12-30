# Turns the renders into the site's pictures: soft edges at the right and at the bottom, a strip of wheel positions, the patches for the filter, the float, the lamp and sunlight.  pics.py <out-dir>
import sys, json, os, glob
from PIL import Image, ImageChops, ImageDraw, ImageFilter
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; out=sys.argv[1]; os.makedirs(out,exist_ok=True); L=lambda n:Image.open(HERE+n).convert('RGBA'); total=0
def save(im,name,q=86,aq=92):
    global total; p=f'{out}/pump-{name}.webp'; im.save(p,quality=q,alpha_quality=aq,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
base=L('fin/base.png'); W,H=base.size; u=W/800; smooth=lambda t:t*t*(3-2*t); ramp=lambda n,a,b:smooth(np.clip((np.arange(n)-a)/(b-a),0,1))
fade=(1-ramp(W,768*u,797*u))[None,:]*(1-ramp(H,444*u,455.5*u))[:,None]
def soft(im,x0=0,y0=0):
    k=np.asarray(im,float).copy(); h,w=k.shape[:2]; k[...,3]*=fade[y0:y0+h,x0:x0+w]; return Image.fromarray(k.round().astype('uint8'),'RGBA')
sc=json.load(open(HERE+'out/scene.json')); box=lambda k:[round(q*u) for q in sc['areas'][k]]
closed=L('fin/closed.png'); assert closed.size==base.size
def sheets():
    """The covers lie above everything that moves. Where both renders are the same they turn transparent, so displays, needles, lamps and the window stay alive while the covers are on."""
    A,B=(np.asarray(i,float) for i in (base,closed)); d=Image.fromarray(np.abs(A-B)[...,:3].max(2).clip(0,255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(3))
    m=((np.asarray(d,float)-7)/18).clip(0,1)*255; M=np.array(sc['M']); pen=Image.new('L',base.size,255); draw=ImageDraw.Draw(pen)
    for key,rx,ry in [('dial0',1.8,1.8),('dial1',1.8,1.8),('dial2',1.8,1.8),('gs',3.1,3.1),('gd',3.1,3.1),('dp',4.2,2.3),('fm',4,4),('drive',9,6)]:   # dials and displays that a pointer or a number is drawn on
        x,y,z=sc['spot3'][key][:3]; ring=[M@[x+rx*np.cos(q),y+ry*np.sin(q),z,1] for q in np.linspace(0,6.283,40)]; draw.polygon([(float(p[0]/p[2]*u),float(p[1]/p[2]*u)) for p in ring],fill=0)
    m=np.minimum(m,np.asarray(pen.filter(ImageFilter.GaussianBlur(1)),float)); k=B.copy(); k[...,3]=np.minimum(k[...,3],m); return Image.fromarray(k.round().astype('uint8'),'RGBA')
for im,name in ((base,''),(sheets(),'covers-')): b=soft(im); save(b,name+'2000',84); save(b.resize((1000,round(1000*H/W)),Image.LANCZOS),name+'1000',86)
def patch(name,file,key,q,feather=0,edge=False,over=None,rim=0):
    """A patch lies above the picture. Where it equals the picture it turns transparent, so no edge can show."""
    x0,y0,x1,y1=box(key); im=L(file); im=im.crop((x0,y0,x1,y1)) if im.size==base.size else im; assert im.size==(x1-x0,y1-y0),(im.size,box(key)); a=np.asarray(im,float); c=np.asarray((over or base).crop((x0,y0,x1,y1)),float)
    d=np.abs(a-c)[...,:3].max(2); m=Image.fromarray(np.clip((d-9)*22,0,255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(feather or 1.4)); k=a.copy(); k[...,3]=np.minimum(a[...,3],np.asarray(m,float)); h,w=k.shape[:2]
    if rim: near=lambda n,first,last:(ramp(n,0,rim) if first else 1)*(ramp(n,0,rim)[::-1] if last else 1); k[...,3]*=(near(w,x0>0,x1<W-2)*np.ones(w))[None,:]*(near(h,y0>0,y1<H-2)*np.ones(h))[:,None]
    r=Image.fromarray(k.round().astype('uint8'),'RGBA'); save(soft(r,x0,y0) if edge else r,name,q)
patch('dirt','fin/dirt.png','dirt',84); patch('broken','fin/broken.png','broken',84); patch('valve','fin/valve.png','valve',84); patch('valve-covers','fin/valvec.png','valve',84,over=closed)
f=[L(os.path.relpath(p,HERE)) for p in sorted(glob.glob(HERE+'seq/turn*.png'))]; assert len(f)==8,len(f); w,h=f[0].size; s=Image.new('RGBA',(w,h*8))
for i,im in enumerate(f): s.paste(im,(0,i*h))
save(s,'turn',82); print('total',total)
# the strip shows wheel and both coupling halves at once, so its area is the box around all three; the half closed valve has one picture for each cover state
A=sc['areas']; three=[A.pop('wheel'),A.pop('near'),A.pop('far')]; A['wheel']=[min(b[0] for b in three),min(b[1] for b in three),max(b[2] for b in three),max(b[3] for b in three)]; A['shut']=A['valve']
json.dump({'M':sc['M'],'areas':{k:[round(q,3) for q in v] for k,v in sc['areas'].items()},'spot3':sc['spot3'],'runs':sc['runs']},open(HERE+'out/site.json','w'),separators=(',',':'))

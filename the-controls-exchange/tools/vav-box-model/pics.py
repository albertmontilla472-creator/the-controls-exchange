# Turns the renders into the site's pictures: soft edges at the right and at the bottom, a strip of damper positions, the patches for faults and sunlight.  pics.py <out-dir>
import sys, json, os, glob
from PIL import Image, ImageChops, ImageFilter
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; out=sys.argv[1]; os.makedirs(out,exist_ok=True); L=lambda n:Image.open(HERE+n).convert('RGBA'); total=0
def save(im,name,q=86,aq=92):
    global total; p=f'{out}/vav-box-{name}.webp'; im.save(p,quality=q,alpha_quality=aq,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
base=L('fin/base.png'); W,H=base.size; u=W/800; smooth=lambda t:t*t*(3-2*t); ramp=lambda n,a,b:smooth(np.clip((np.arange(n)-a)/(b-a),0,1))
fade=(1-ramp(W,768*u,797*u))[None,:]*(1-ramp(H,444*u,455.5*u))[:,None]
def soft(im,x0=0,y0=0):
    k=np.asarray(im,float).copy(); h,w=k.shape[:2]; k[...,3]*=fade[y0:y0+h,x0:x0+w]; return Image.fromarray(k.round().astype('uint8'),'RGBA')
b=soft(base); save(b,'2000',84); save(b.resize((1000,round(1000*H/W)),Image.LANCZOS),'1000',86)
sc=json.load(open(HERE+'out/scene-base.json')); box=lambda k:[round(q*u) for q in sc['areas'][k]]
def patch(name,file,key,q,feather=0):
    """A patch lies above the picture. Where it equals the picture it turns transparent, so no edge can show."""
    x0,y0,x1,y1=box(key); im=L(file); assert im.size==(x1-x0,y1-y0),(im.size,box(key)); a=np.asarray(im,float); c=np.asarray(base.crop((x0,y0,x1,y1)),float)
    d=np.abs(a-c)[...,:3].max(2); m=Image.fromarray(np.clip((d-5)*22,0,255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(feather or 1.4)); k=a.copy(); k[...,3]=np.minimum(a[...,3],np.asarray(m,float)); save(Image.fromarray(k.round().astype('uint8'),'RGBA'),name,q)
patch('tube','fin/loose.png','loose',86); patch('copier','fin/copier.png','copier',86); patch('sun','fin/sun.png','sun',80,3)
f=[L(os.path.relpath(p,HERE)) for p in sorted(glob.glob(HERE+'seq/dmp*.png'))]; assert len(f)==19,len(f); w,h=f[0].size; s=Image.new('RGBA',(w,h*19))
for i,im in enumerate(f): s.paste(im,(0,i*h))
save(s,'damper',80); print('total',total)
json.dump({'M':sc['M'],'areas':{k:[round(q,3) for q in v] for k,v in sc['areas'].items()},'spot3':{k:sc['spot3'][k] for k in ('dialh',)}},open(HERE+'out/site.json','w'),separators=(',',':'))

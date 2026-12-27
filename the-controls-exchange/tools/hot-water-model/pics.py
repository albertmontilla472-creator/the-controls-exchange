# Turns the renders into the site's pictures: soft edges at the right and at the bottom, and the snow as its own layer.  pics.py <out-dir>
import sys, json, os
from PIL import Image
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; out=sys.argv[1]; os.makedirs(out,exist_ok=True); L=lambda n:Image.open(HERE+n).convert('RGBA'); total=0
def save(im,name,q=86,aq=92):
    global total; p=f'{out}/hot-plant-{name}.webp'; im.save(p,quality=q,alpha_quality=aq,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
base=L('fin/base.png'); W,H=base.size; u=W/800; smooth=lambda t:t*t*(3-2*t); ramp=lambda n,a,b:smooth(np.clip((np.arange(n)-a)/(b-a),0,1))
fade=(1-ramp(W,770*u,798*u))[None,:]*(1-ramp(H,438*u,451.5*u))[:,None]; k=np.asarray(base,float).copy(); k[...,3]*=fade; b=Image.fromarray(k.round().astype('uint8'),'RGBA'); save(b,'2000',84); save(b.resize((1000,round(1000*H/W)),Image.LANCZOS),'1000',86)
# snow: only what differs from the plain picture
x0,y0,x1,y1=36,8,800,224; s=L('fin/snow.png'); box=tuple(round(q*u) for q in (x0,y0,x1,y1)); w,h=box[2]-box[0],box[3]-box[1]
s=s.crop((0,0,w,h)) if s.size[0]==w else s.crop(box); a=np.asarray(s,float); c=np.asarray(base.crop(box),float); d=np.abs(a[...,:3]*a[...,3:]/255-c[...,:3]*c[...,3:]/255).max(-1)+np.abs(a[...,3]-c[...,3])
from PIL import ImageFilter
m=Image.fromarray((np.clip((d-10)/22,0,1)*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.6)); o=a.copy(); o[...,3]*=np.asarray(m,float)/255*fade[box[1]:box[3],box[0]:box[2]]; save(Image.fromarray(o.round().astype('uint8'),'RGBA').resize((w*3//5,h*3//5),Image.LANCZOS),'snow',80)
sc=json.load(open(HERE+'out/scene-base.json')); r=lambda v:[round(q,2) for q in v]; keep={k:r(v) for k,v in sc['spot3'].items() if not k.startswith(('burn','fire','vent','ts','tank','dp')) and k!='tr'}
json.dump({'M':sc['M'],'areas':{'snow':[x0,y0,x1,y1]},'spot3':keep},open(HERE+'out/site.json','w'),separators=(',',':')); print('total',total,sorted(keep))

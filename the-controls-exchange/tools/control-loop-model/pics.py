# Turns the renders into the site's pictures: the whole room in two sizes, the open valve without its plug, and 16 positions of the plug.  pics.py <out-dir>
import sys, json, os, glob
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; out=sys.argv[1]; os.makedirs(out,exist_ok=True); L=lambda n:Image.open(HERE+n).convert('RGBA'); total=0
def save(im,name,q=86,aq=92):
    global total; p=f'{out}/control-loop-{name}.webp'; im.save(p,quality=q,alpha_quality=aq,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
base=L('fin/base.png'); W,H=base.size; save(base,'2000',84); save(base.resize((1000,round(1000*H/W)),Image.LANCZOS),'1000',86)
save(L('fin/empty.png').convert('RGB'),'valve-body',90)
f=sorted(glob.glob(HERE+'seq/trim*.png')); assert len(f)==16,len(f); w,h=Image.open(f[0]).size; s=Image.new('RGBA',(w,h*16))
for i,p in enumerate(f):
    a=Image.open(p).convert('RGBA'); a.putalpha(Image.open(p.replace('trim','mask')).convert('RGBA').getchannel('A')); s.paste(a,(0,i*h))   # only what moves, the water is drawn below it
save(s,'valve-plug',86); print('total',total)
sc=json.load(open(HERE+'out/scene-base.json')); r=lambda v:[round(q,2) for q in v]; at=lambda k:[round(q,3) for q in sc['areas'][k]]
json.dump({'M':sc['M'],'areas':{'empty':at('body'),'trim':at('trim')},'spot3':{k:r(v) for k,v in sc['spot3'].items()},'ways':{k:[r(p) for p in v] for k,v in sc['ways'].items()}},open(HERE+'out/site.json','w'),separators=(',',':'))

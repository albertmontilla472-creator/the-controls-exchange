# Turns the renders into the site's pictures: soft edge at the right, strips of damper positions, the turning wheel.  pics.py <out-dir>
import sys, json, os, glob
from PIL import Image, ImageFilter, ImageChops
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; out=sys.argv[1]; os.makedirs(out,exist_ok=True); L=lambda n:Image.open(HERE+n).convert('RGBA'); total=0
def save(im,name,q=86,aq=92):
    global total; p=f'{out}/air-handler-{name}.webp'; im.save(p,quality=q,alpha_quality=aq,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
base=L('fin/base.png'); W,H=base.size; u=W/800
a=base.getchannel('A'); g=Image.new('L',(W,1)); x0,x1=770*u,797*u
for x in range(W): t=min(1,max(0,(x-x0)/(x1-x0))); g.putpixel((x,0),round(255*(1-t*t*(3-2*t))))
a=ImageChops.multiply(a,g.resize((W,H)))
g=Image.new('L',(1,H)); y0,y1=351*u,361.5*u                          # the slab ends softly at the lower edge
for y in range(H): t=min(1,max(0,(y-y0)/(y1-y0))); g.putpixel((0,y),round(255*(1-t*t*(3-2*t))))
a=ImageChops.multiply(a,g.resize((W,H))); base.putalpha(a)
save(base,'2000',86); save(base.resize((1000,round(1000*H/W)),Image.LANCZOS),'1000',88)
p=L('fin/panels.png'); save(p,'panels-2000',86); save(p.resize((1000,round(1000*H/W)),Image.LANCZOS),'panels-1000',88)      # the closed unit, only its panels (cover.py)
def strip(name,frames,q):
    w,h=frames[0].size; s=Image.new('RGBA',(w,h*len(frames)))
    for i,f in enumerate(frames): assert f.size==(w,h); s.paste(f,(0,i*h))
    save(s,name,q)
seq=lambda k:[L(os.path.relpath(p,HERE)) for p in sorted(glob.glob(HERE+f'seq/{k}*.png'))]
for k,n in (('oa','dampers-outside'),('ra','dampers-return'),('ea','dampers-relief')): f=seq(k); assert len(f)==19,(k,len(f)); strip(n,f,80)
f=seq('wheel'); assert len(f)==8; import numpy as np
strip('wheel',f+[Image.fromarray(np.mean([np.asarray(i,float) for i in f],0).round().astype('uint8'),'RGBA')],82)
save(L('fin/dirty.png'),'filter',84); save(L('fin/nobelt.png'),'belt',84); save(L('fin/spokes.png'),'hub',90); save(L('fin/mspokes.png'),'hub-motor',90); print('total',total)
sc=json.load(open(HERE+'out/scene.json')); json.dump({'M':sc['M'],'areas':{k:[round(q,3) for q in v] for k,v in sc['areas'].items()},'spot3':{k:sc['spot3'][k] for k in ('sheave','msheave','dialh','dialc','gauge')}},open(HERE+'out/site.json','w'),separators=(',',':')); print(open(HERE+'out/site.json').read()[:900])

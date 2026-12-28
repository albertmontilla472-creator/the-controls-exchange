# crop.py <day.png> <night.png> <out folder> [cx=..] [wide=..]: same crop for both, webp in two sizes, places of the rooms
import sys,subprocess,os
from PIL import Image
a,b,out=sys.argv[1:4]; day,night=(Image.open(x).convert('RGBA') for x in (a,b)); W,H=day.size
if night.size!=day.size: night=night.resize(day.size,Image.LANCZOS)
bb=[day.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox(),night.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox()]; print(bb,W,H)
m=round(W*.006); x0=max(0,min(bb[0][0],bb[1][0])-m); y0=max(0,min(bb[0][1],bb[1][1])-m); x1=min(W,max(bb[0][2],bb[1][2])+m); y1=min(H,max(bb[0][3],bb[1][3])+m); y1-=(y1-y0)%2; x1-=(x1-x0)%2
os.makedirs(out,exist_ok=True); size=None
for n,i in (('day',day),('night',night)):
    c=i.crop((x0,y0,x1,y1))
    for w in (2200,1100):
        h=round(w*c.height/c.width); q=c.resize((w,h),Image.LANCZOS); q.save(f'{out}/building-{n}-{w}.webp','WEBP',quality=84 if w==2200 else 86,alpha_quality=90,method=6); print(n,w,h,os.path.getsize(f'{out}/building-{n}-{w}.webp')//1024,'KB')
        if w==1100: size=(w,h)
here=os.path.dirname(os.path.abspath(__file__)); subprocess.run([sys.executable,here+'/rooms.py',f'{x0/W},{y0/H},{x1/W},{y1/H}',str(size[0]),str(size[1])]+sys.argv[4:],check=True)

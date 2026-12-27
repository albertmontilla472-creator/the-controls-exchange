# cover.py <closed.png> <open.png> <out.png> <scene.json>: keeps the closed unit only where its panels are, everything else becomes transparent
import sys,json; import numpy as np; from PIL import Image,ImageDraw,ImageFilter
closed,open_=(Image.open(p).convert('RGBA') for p in sys.argv[1:3]); W,H=closed.size; u=W/800; sc=json.load(open(sys.argv[4])); M=sc['M']
at=lambda x,y,z:tuple(sum(a*b for a,b in zip(M[i],(x,y,z,1)))/sum(a*b for a,b in zip(M[2],(x,y,z,1)))*u for i in (0,1))
front=Image.new('L',(W*2,H*2)); d=ImageDraw.Draw(front); d.polygon([tuple(2*q for q in at(*p)) for p in ((0,0,152),(536,0,152),(536,170,152),(0,170,152))],fill=255)
c=at(108,96,154.8); r=9.9*u*.83; d.ellipse([2*(c[0]-r),2*(c[1]-r),2*(c[0]+r),2*(c[1]+r)],fill=0);
full=front.resize((W,H),Image.LANCZOS)
for q in ((163,163,186,181,191),(233,160,190,255,194)): d.polygon([tuple(2*k for k in at(x,y,q[2])) for x,y in ((q[0],q[1]),(q[3],q[1]),(q[3],q[4]),(q[0],q[4]))],fill=0)   # the actuators of the valves stay in front
front=np.asarray(front.resize((W,H),Image.LANCZOS),float)/255   # the gauge stays on its post
a,b=(np.asarray(i,float) for i in (closed,open_)); diff=np.abs(a-b).max(2); m=Image.fromarray(((diff>14)*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.1))
# changes outside the front belong to the panels only close to it: handles, seams, the conduit of the switch and shadows
near=full.filter(ImageFilter.MaxFilter(9)); d=ImageDraw.Draw(near); e=[at(*p) for p in ((436,168,152),(452,168,152),(452,182,146),(436,182,146))]; d.polygon(e,fill=255); d.rectangle((0,0,at(420,170,150)[0],at(108,177,150)[1]),fill=0); m=np.asarray(m,float)/255*np.asarray(near,float)/255
mask=np.maximum(front,m); gx,gy=int(c[0]),int(c[1]); yy,xx=np.mgrid[0:H,0:W]; hole=np.hypot(xx-c[0],yy-c[1])<r-1; mask[hole]=0
out=a.copy(); out[...,3]=a[...,3]*mask; Image.fromarray(out.round().astype('uint8'),'RGBA').save(sys.argv[3]); print('cover',W,H,'share',round(float((mask>.5).mean()),3))

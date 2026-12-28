# cavity.py: the water rooms of both cut valves in the plane of the cut, as polygons around the stem and the middle of the pipe (inches). Writes out/cavity.json. Runs in the environment of cast.py.
import re,json,numpy as np; from skimage.measure import find_contours,approximate_polygon
src=open('cast.py').read(); src=re.split(r'\n(?=small\()',src)[0]; exec(src); GOT={}
def done(name,s,outer,lo,G,cut,h=None): GOT[name]=(s,outer,lo,h or H)
small(True); big(True); out={}
def rooms(name,k,parts,ends):
    s,o,lo,h=GOT[name]; i=int(round((-.06-lo[2])/h)); a,b=s[:,:,i],o[:,:,i]; x=lo[0]+np.arange(a.shape[0])*h; y=lo[1]+np.arange(a.shape[1])*h; X,Y=np.meshgrid(x,y,indexing='ij'); f=np.where((a>0)&(b<0),1.,0.)
    f[(np.abs(X)<ends)&(np.abs(X)>1e9)]=0
    for x0,y0,x1,y1 in parts: f[(X>x0)&(X<x1)&(Y>y0)&(Y<y1)]=0
    f=np.pad(f,1); polys=[]
    for c in find_contours(f,.5):
        c=approximate_polygon(c,.8); 
        if len(c)<4: continue
        p=[((lo[0]+(u-1)*h)*k,(lo[1]+(w-1)*h)*k) for u,w in c]; area=abs(sum(p[i][0]*p[i-1][1]-p[i-1][0]*p[i][1] for i in range(len(p))))/2
        if area>.25*k: polys.append([[round(q,2) for q in e] for e in p[:-1]])
    print(name,[len(p) for p in polys]); return polys
out['small']=rooms('smallcut',1.22,[(-.62,1.02,.62,3),(-.86,-3,.86,-1.3),(-.68,-.34,-.5,.12),(.5,-.34,.68,.12)],9)
out['big']=rooms('bigcut',1,[(-1.05,2.2,1.05,5),(-1.4,-5,1.4,-2.5),(-1.42,-.7,-1.02,.36),(1.02,-.7,1.42,.36)],9)
json.dump(out,open('out/cavity.json','w'))

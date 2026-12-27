# Finds the parts of every cable that something hides, and writes what the page needs.  ways.py
import sys, json, math; sys.argv=[sys.argv[0],'where=1']
import net; from net import *
P0=net.PORT; a,b=P0['b0'],P0['b4']
WAYS['lp']=[[round(q,2) for q in p] for p in [(a[0],a[1],a[2]+4),(a[0]-1,a[1]-4,a[2]+12),(a[0]+3,a[1]-24,a[2]+17),((a[0]+b[0])/2,a[1]-36,a[2]+20),(b[0]-3,b[1]-24,b[2]+17),(b[0]+1,b[1]-4,b[2]+12),(b[0],b[1],b[2]+4)]]
def curve(points):                                # the same bends as in Blender and on the page
    n=len(points); get=lambda i:[2*q-w for q,w in zip(points[0],points[1])] if i<0 else [2*q-w for q,w in zip(points[-1],points[-2])] if i>=n else points[i]; length=lambda a,b:math.dist(a,b) or 1; hs=[]
    for i,p in enumerate(points):
        a,b=get(i-1),get(i+1); la,lb=length(a,p),length(p,b); t=[(b[k]-p[k])/lb+(p[k]-a[k])/la for k in range(3)]; s=math.hypot(*t)*2.5614 or 1; hs.append(([p[k]-t[k]*la/s for k in range(3)],[p[k]+t[k]*lb/s for k in range(3)]))
    out=[]
    for i in range(n-1):
        for s in range(14): q=s/14; r=1-q; out.append([r*r*r*points[i][k]+3*r*r*q*hs[i][1][k]+3*r*q*q*hs[i+1][0][k]+q*q*q*points[i+1][k] for k in range(3)])
    return out+[list(points[-1])]
dg=bpy.context.evaluated_depsgraph_get(); eye=net.o.location.copy(); SKIP=('tray','rjf','rj','scr','gls','light')
def hidden(p):
    at=v(*p); d=(eye-at).normalized(); at=at+d*(2.2*S)
    for _ in range(12):
        hit,loc,_n,_i,ob,_m=sc.ray_cast(dg,at,d)
        if not hit: return False
        if ob.type=='CURVE' or ob.name.split('.')[0] in SKIP: at=loc+d*(.3*S); continue
        return ob.name
    return False
GAPS={}
for k,pts in WAYS.items():
    c=curve(pts); h=[hidden(p) for p in c]; runs=[]; i=0
    while i<len(h):
        if h[i]:
            j=i
            while j+1<len(h) and h[j+1]: j+=1
            runs.append((i,j,sorted({str(q) for q in h[i:j+1]}))); i=j+1
        else: i+=1
    print(k,len(c),runs); GAPS[k]=[q for a,b,_ in runs for q in (a,b)]
json.dump({'ways':WAYS,'gaps':GAPS,'spot3':SPOT,'M':net.matrix(),'areas':net.AREAS},open(HERE+'out/scene-ways.json','w'))

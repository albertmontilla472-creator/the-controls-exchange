# The tall building on Home, cut open. Every measure in inches: x right, y up, z to the viewer. Machines come from the trainer models at true scale (export.py).
# base.py holds the measures, the materials and the helpers. tower.py puts everything together.
import sys,os,json; T=os.path.dirname(os.path.abspath(__file__))+'/'; sys.path.insert(0,T)
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import fittings; from fittings import *; from parts import _corner
args=dict(a.split('=') for a in sys.argv[1:]); PX=int(args.get('px',1000)); SPP=int(args.get('spp',16)); OUT=args.get('out','out/tower.png'); sc=bpy.context.scene; random.seed(3)
YAW,PITCH=15.0,-6.0; fittings.setup(closed=True,yaw=YAW,pitch=PITCH,yr=130,yt=140,spot={})
ZF,ZB,ZD=178,38,-250                                       # the cut, the back wall of the rooms, the back of the building
W=1180; SH0,SH1=400,510; EL0=1070                          # width of the building; the shaft for the pipes; the elevator shaft goes from EL0 to W
B=-206; F=[None,0,186,342,498,498,498,654,810]; FL=(1,2,3,6,7,8); ROOF=978; PH=ROOF+142      # floor heights 1 to 8, top of the roof, top of the roof of the plant room on it
CLG=108                                                    # ceiling above the floor
OCC=args.get('occ','1')=='1'; NIGHT=args.get('night','0')=='1'      # people in the building; dark outside
FC=lambda n: F[n]+{1:24,6:-6,7:-6}.get(n,0)               # ceiling height differs: the units of a floor hang on this level
for k_,v_ in dict(lamp=5 if OCC else 0,screen=1.1 if OCC else 0,people=int(OCC),skyc='#bfe0f4' if not NIGHT else '#16243d',skye=1.3 if not NIGHT else .35).items(): args.setdefault(k_,str(v_))
lvl=lambda n: B if n==0 else (ROOF if n==9 else F[n])
paint=mat('paint','#e9e9e4',.9,bump=.05,bscale=160); gypb=mat('gypb','#f1f0ec',.95); carpet=mat('carpet','#7d868c',1,bump=.7,bscale=120); tile=mat('tile','#eceae5',.95,bump=.4,bscale=130); tbar=mat('tbar','#f6f7f6',.4); wood=mat('woodt','#b98c5f',.5,bump=.06,bscale=14); walnut=mat('walnut','#6b4a33',.45,bump=.06,bscale=16)
duct=mat('duct','#b9c1c6',.36,.75,bump=.03,bscale=16); galv2=mat('galv2','#a4acb1',.42,.75); lampm=mat('lampm','#fffaf0',.5,emit=float(args.get('lamp',5))); lampe=mat('lampe','#fff1d6',.5,emit=4); whitep=mat('whitep','#f3f4f4',.4); mortar=mat('mortar','#c9bfb2',.95)
soil=mat('soil','#8d7b66',1,bump=1.2,bscale=26); soil2=mat('soil2','#7a6853',1,bump=1.2,bscale=20); pave=mat('pave','#c9c8c2',.95,bump=.4,bscale=50); grass=mat('grass','#7f9a5b',1,bump=1.4,bscale=90); parap=mat('parap','#cfd2d2',.5,.3); memb=mat('memb','#dfe1df',.9); blackm=mat('blk','#2b3035',.5)
stonef=mat('stonef','#d8d3c8',.25,bump=.02,bscale=12); frame=mat('framem','#59636b',.4,.5); glassd=mat('glassd','#9fb8c6',.06,.0,alpha=.22); sideg=mat('sideg','#47647a',.08,.55); spand=mat('spand','#8b9aa5',.3,.4); clad=mat('clad','#d5d8d8',.5,.2,bump=.03,bscale=30); block=mat('blockw','#d9d8d2',.9,bump=.15,bscale=60); fdn=mat('fdn','#b1aea7',.95,bump=.4,bscale=30)
elev=mat('elev','#c4c9cc',.25,.9); gfl=mat('gfl','#9aa1a4',.4,bump=.04,bscale=30)
MODEL={}
def bring(name,dx,dy,dz,s=1,drop=(),keep=None):
    """Objects of one trainer model, moved to their place. drop: names, with or without number; keep: test on (name, size)"""
    L={a:b for a,b,p in json.load(open(T+'blend/'+name+'.json'))}
    with bpy.data.libraries.load(T+'blend/'+name+'.blend') as (src,dst): dst.objects=src.objects
    e=bpy.data.objects.new('E_'+name,None); sc.collection.objects.link(e); e.location=v(dx,dy,dz); e.scale=(s,s,s); n=0; box=[9e9]*3+[-9e9]*3
    for o in dst.objects:
        if o is None: continue
        k=o.get('src',o.name); b=L.get(k)
        if b is None:
            if o.type=='EMPTY': sc.collection.objects.link(o); o.parent=o.parent or e
            continue
        if k in drop or k.split('.')[0] in drop or (keep and not keep(k.split('.')[0],b)): continue
        sc.collection.objects.link(o); n+=1
        if o.parent is None: o.parent=e
        for i in range(3): box[i]=min(box[i],b[i]*s+(dx,dy,dz)[i]); box[i+3]=max(box[i+3],b[i+3]*s+(dx,dy,dz)[i])
    MODEL.setdefault(name,[]).append([round(q) for q in box]); print(name,n,'objects',MODEL[name][-1],flush=True); return e
def within(x0,x1,y0=-99,y1=999,z0=-999,z1=999): return lambda k,b: b[0]>=x0 and b[3]<=x1 and b[1]>=y0 and b[4]<=y1 and b[2]>=z0 and b[5]<=z1
def deck(x0,x1,y1,z0,top,z1=ZF,th=10):
    """Slab on ribbed steel deck, cut in front. y1 = the finished floor, top = its finish"""
    y0=y1-th; P=Part('sl'); P.box(x0,y0+3,z0,x1,y1-1,z1,conc,0); P.box(x0,y1-1,z0,x1,y1,z1+.2,top,.05); x=x0
    while x<x1-.1:
        for a,b in (((x,y0+3),(x+2,y0)),((x+2,y0),(x+7,y0)),((x+7,y0),(x+9,y0+3)),((x+9,y0+3),(x+12,y0+3))): flat(P,tuple((min(q[0],x1),q[1],z) for q,z in ((a,z0),(b,z0),(b,z1),(a,z1))),galv2)
        if x+9<x1: flat(P,((x+.2,y0+3.2,z1-.1),(x+2.1,y0+.2,z1-.1),(x+6.9,y0+.2,z1-.1),(x+8.8,y0+3.2,z1-.1)),conc)
        x+=12
    for i in range(int((x1-x0)/6)): a=random.uniform(x0,x1-2); b=random.uniform(y0+3.4,y1-2.4); q=random.uniform(.4,1); P.box(a,b,z1,a+q*1.5,b+q,z1+.35,stone,.2,1)
    P.done()
def wall_back(x0,x1,y0,y1,z,m): P=Part('bk'); P.box(x0,y0,z-6,x1,y1,z,m,0); P.done()
def blockwall(x0,x1,y0,y1,z):
    """Painted block at the back of a plant room"""
    P=Part('bw'); P.box(x0,y0,z-8,x1,y1,z,block,0); y=y0; k=0
    while y<y1:
        P.box(x0,y-.2,z-.1,x1,y+.2,z+.06,joint,0); x=x0+8*(k%2)
        while x<x1: P.box(x-.2,y,z-.1,x+.2,min(y+8,y1),z+.06,joint,0); x+=16
        y+=8; k+=1
    P.done()
def partition(x,y0,y1,z0,w=5,z1=ZF):
    P=Part('pt'); P.box(x,y0,z0,x+.7,y1,z1,gypb,0); P.box(x+w-.7,y0,z0,x+w,y1,z1,gypb,0); P.box(x+.7,y0,z1-1.6,x+w-.7,y1,z1-.2,galv,.05); P.done()
def cmu(x,y0,y1,z0,w=8,z1=ZF,holes=()):
    """Block wall in section, with openings (y from, y to)"""
    P=Part('cm'); y=y0
    for a,b in sorted(holes)+[(y1,y1)]:
        if a>y+.1:
            P.box(x,y,z0,x+w,a,z1,block,0); k=y
            while k<a-.5: P.box(x+1.3,k+.6,z1-.3,x+w-1.3,min(k+7.4,a-.4),z1+.12,mat('core','#8f8e88',.95),.1); k+=8
        y=b
    P.done()
def lights(x0,x1,y,z,n,w=48,m=None):
    P=Part('lp')
    for i in range(n): c=x0+(x1-x0)*(i+.5)/n; P.box(c-w/2,y-2.6,z-6,c+w/2,y,z+6,whitep,.3); P.box(c-w/2+1,y-2.9,z-5,c+w/2-1,y-2.5,z+5,m or (lampe if i==n-1 and not OCC else lampm),.1)
    P.done()
def ceiling(x0,x1,y,holes=(),z0=ZB,z1=ZF):
    """Grid ceiling. holes: (x from, x to, z from, z to) where a cassette sits"""
    P=Part('cl'); xs=sorted({x0,x1,*[q for h in holes for q in h[:2]]})
    for a,b in zip(xs,xs[1:]):
        h=[q for q in holes if q[0]<=a and q[1]>=b]
        for c,d in ([(z0,h[0][2]),(h[0][3],z1)] if h else [(z0,z1)]):
            if d-c>.5: P.box(a,y,c,b,y+.8,d,tile,0)
    x=x0+24
    while x<x1-2: P.box(x-.5,y-.15,z0,x+.5,y,z1,tbar,0); x+=24
    P.box(x0,y-.2,z1-.6,x1,y+1.4,z1+.1,tbar,0); P.done()
def area(p,t,size,power,color='#ffffff',sy=None,group=None):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=size*S; l.size_y=(sy or size)*S; l.energy=power; l.color=lin(color)[:3]; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; o.visible_glossy=False
    if group: o.lightgroup=group
    return o
def ductbox(x0,y0,z0,x1,y1,z1,joints=48,m=None,open_=''):
    """Rectangular duct with flanged joints"""
    P=Part('dk'); m=m or duct; P.box(x0,y0,z0,x1,y1,z1,m,.3); L=(x1-x0,y1-y0,z1-z0); a=L.index(max(L[0],L[1])) if L[2]<max(L[:2]) else 2; lo,hi=((x0,x1),(y0,y1),(z0,z1))[a]; q=lo
    while q<=hi+.1:
        b=[x0-1.1,y0-1.1,z0-1.1,x1+1.1,y1+1.1,z1+1.1]; b[a]=q-.7; b[a+3]=q+.7; P.box(*b,galv,.15); q+=max(12,(hi-lo)/max(1,round((hi-lo)/joints)))
    P.done()
def spiral(pts,r,m=None):
    """Round spiral duct"""
    tube(pts,m or duct,r,r*1.7,'spi',8)
    for a,c in zip(pts,pts[1:]):
        a,c=Vector(a),Vector(c); L=(c-a).length; u=(c-a).normalized(); n=int(L//30)
        for k in range(1,n+1): band(a+u*(L*k/(n+1)),u,r,1.1,galv)

# One small building cut open, every measure in inches. All equipment comes from the trainer models at true scale (export.py); this file adds floors, walls, roof, light and camera.
# town.py px=.. spp=.. out=..  part=<block>   draft of idea B for Home
import sys,os,json; T=os.path.dirname(os.path.abspath(__file__))+'/'; sys.path.insert(0,T)
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import fittings; from fittings import *
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PX=int(args.get('px',1000)); SPP=int(args.get('spp',16)); OUT=args.get('out','out/town.png'); sc=bpy.context.scene; random.seed(3)
YAW,PITCH=float(args.get('yaw',15)),float(args.get('pitch',-6)); fittings.setup(closed=True,yaw=YAW,pitch=PITCH,yr=130,yt=140,spot={})
ZF=178                                                    # everything is cut in this plane
LW,LD,ZB=520,140,38                                       # left wing: width, depth, its back wall
F1,C1,F2,C2,TOPL=130,220,256,388,398                      # floor and ceiling of the first floor, floor and ceiling of the penthouse, top of the roof
PXO=533                                                   # the chiller wing starts here
paint=mat('paint','#e9e9e4',.9,bump=.05,bscale=160); gypb=mat('gypb','#f1f0ec',.95); carpet=mat('carpet','#7d868c',1,bump=.7,bscale=120); tile=mat('tile','#eceae5',.95,bump=.4,bscale=130); tbar=mat('tbar','#f6f7f6',.4); wood=mat('woodt','#b98c5f',.5,bump=.06,bscale=14); rubberf=mat('rubberf','#5b646b',.8); lampm=mat('lampm','#fffaf0',.4,emit=float(args.get('lamp',5))); duct=mat('duct','#bcc3c7',.36,.85,bump=.06,bscale=26); navy=mat('navy','#23282d',.45); redp=mat('redp','#d52e24',.42); whitep=mat('whitep','#f4f5f5',.42)
MODEL={}
def bring(name,dx,dy,dz,s=1,drop=(),keep=None):
    """Objects of one trainer model, moved to their place. drop: names; keep: test on (name, size)"""
    L={a:b for a,b,p in json.load(open(T+'blend/'+name+'.json'))}
    with bpy.data.libraries.load(T+'blend/'+name+'.blend') as (src,dst): dst.objects=src.objects
    e=bpy.data.objects.new('E_'+name,None); sc.collection.objects.link(e); e.location=v(dx,dy,dz); e.scale=(s,s,s); n=0; box=[9e9]*3+[-9e9]*3
    for o in dst.objects:
        if o is None: continue
        k=o.get('src',o.name); b=L.get(k)
        if b is None:
            if o.type=='EMPTY': sc.collection.objects.link(o); o.parent=o.parent or e
            continue
        if k.split('.')[0] in drop or (keep and not keep(k.split('.')[0],b)): continue
        sc.collection.objects.link(o); n+=1
        if o.parent is None: o.parent=e
        for i in range(3): box[i]=min(box[i],b[i]*s+(dx,dy,dz)[i]); box[i+3]=max(box[i+3],b[i+3]*s+(dx,dy,dz)[i])
    MODEL[name]=[round(q) for q in box]; print(name,n,'objects',MODEL[name],flush=True); return e
def brickface(P,x0,x1,y0,y1,z0,z1,side):
    """Bricks on a wall seen from its side ('x+' or 'x-') and in its cut at z1"""
    y=y0; k=0
    while y<y1-.5:
        z=z0-(k%2)*4.2
        while z<z1: P.box(x0-(.4 if side=='x-' else -.2),y+.25,max(z0,z)+.25,x1+(.4 if side=='x+' else -.2),min(y+2.7,y1),min(z1+.25,z+8.2),brick,.1,1); z+=8.4
        y+=3; k+=1
def outer(x0,x1,y0,y1,z0,side):
    """Outside wall in section: brick, insulation, block"""
    w=x1-x0; q=(lambda a,b:(x0+a*w,x0+b*w)) if side=='x-' else (lambda a,b:(x1-b*w,x1-a*w)); P=Part('ow'); a,b=q(0,.36); P.box(a,y0,z0,b,y1,ZF,mortar,0); brickface(P,a,b,y0,y1,z0,ZF,side); a,b=q(.36,.76); P.box(a,y0,z0,b,y1,ZF,iso,0); a,b=q(.76,1); P.box(a,y0,z0,b,y1,ZF,paint,0); P.done()
def deck(x0,x1,y0,y1,z0,top):
    """Slab on ribbed steel deck, cut in front; top: finish"""
    P=Part('sl'); P.box(x0,y0+3,z0,x1,y1-1,ZF,conc,0); P.box(x0,y1-1,z0,x1,y1,ZF+.2,top,.05); x=x0
    while x<x1-.1:
        for a,b in (((x,y0+3),(x+2,y0)),((x+2,y0),(x+7,y0)),((x+7,y0),(x+9,y0+3)),((x+9,y0+3),(x+12,y0+3))): flat(P,tuple((min(q[0],x1),q[1],z) for q,z in ((a,z0),(b,z0),(b,ZF),(a,ZF))),galv2)
        if x+9<x1: flat(P,((x+.2,y0+3.2,ZF-.1),(x+2.1,y0+.2,ZF-.1),(x+6.9,y0+.2,ZF-.1),(x+8.8,y0+3.2,ZF-.1)),conc)
        x+=12
    for i in range(int((x1-x0)/5)): a=random.uniform(x0,x1-2); b=random.uniform(y0+3.4,y1-2.4); q=random.uniform(.4,1); P.box(a,b,ZF,a+q*1.5,b+q,ZF+.35,stone,.2,1)
    P.done()
def wall_back(x0,x1,y0,y1,z,m): P=Part('bk'); P.box(x0,y0,z-6,x1,y1,z,m,0); P.done()
def partition(x,y0,y1,z0,w=5):
    P=Part('pt'); P.box(x,y0,z0,x+.7,y1,ZF,gypb,0); P.box(x+w-.7,y0,z0,x+w,y1,ZF,gypb,0); P.box(x+.7,y0,ZF-1.6,x+w-.7,y1,ZF-.2,galv,.05); P.done()
def lights(x0,x1,y,z,n):
    P=Part('lp'); w=48
    for i in range(n): c=x0+(x1-x0)*(i+.5)/n; P.box(c-w/2,y-2.6,z-6,c+w/2,y,z+6,whitep,.3); P.box(c-w/2+1,y-2.9,z-5,c+w/2-1,y-2.5,z+5,lampm,.1)
    P.done()
def area(p,t,size,power,color='#ffffff',sy=None,hide=True):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=size*S; l.size_y=(sy or size)*S; l.energy=power; l.color=lin(color)[:3]; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; o.visible_glossy=not hide; return o

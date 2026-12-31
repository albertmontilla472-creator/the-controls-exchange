# Energy recovery ventilator with an energy wheel, in a small mechanical room at an outside wall. Every measure in inches.
# Own design: the order of the parts and the sizes follow public drawings and guides, no product is copied.
# hang=1: the same unit below a slab, for the building on Home. Its ducts leave at both ends, none on top, and it has no base.
# erv.py pass=base|closed|frost|dirtwheel|dirtfilter|nobelt px=.. spp=.. out=..   base = doors off and ducts cut open, closed = as it stands in the room
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
from solids import *; from fittings import channel
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png'); sc=bpy.context.scene
random.seed(7); CLOSED=PASS=='closed'; SPOT={}; ONLY=args.get('only','').split('+') if args.get('only') else None
on=lambda k:ONLY is None or k in ONLY
HANG=args.get('hang')=='1'
# ---------------------------------------------------------------- measures
L,D=120,48; F,FI,M0,M1,TI,U=10,12,37,39,64,66                       # length, depth; heights: underside, floor, divider, inside top, top
XW0,XW1,WY,WZ,WR=58.6,62.8,38,24,21                                  # the wheel: its two faces, its center, its radius
C0,C1=56.4,65.4                                                      # the cassette that carries the wheel
WALL0,WALL1=-44,-32; TOP=106; BACK=-15; FRONT=60
DX=10; OAY=(13,36); OAZ=(5,43)                                       # outdoor air damper: its middle, opening in height and depth
FX0,FX1=22,26; RX0,RX1=92,96                                         # filter racks: outdoor air below, return air above
EF=(20,53.2) if HANG else (18.6,51.6); SF=(104,22.9); FZ0,FZ1=13,35; K=.8                    # both fans: middle, depth, size
# ---------------------------------------------------------------- materials
skin=mat('eskin','#c9cecf',.42,.05,bump=.03,bscale=160); skin2=mat('eskin2','#b3b9bb',.45,.05); liner=mat('eliner','#d5dadc',.42,.5,bump=.05,bscale=30); post=mat('epost','#9aa2a7',.38,.75); galv=mat('egalv','#bcc3c7',.36,.85,bump=.06,bscale=26); galv2=mat('egalv2','#a2aaaf',.4,.8,bump=.05,bscale=26); alu=mat('ealu','#d6dadc',.32,.9)
steel=mat('esteel','#b4babf',.28,1); dark=mat('edark','#0b0c0d',.8); black=mat('eblack','#1a1c1e',.5); gasket=mat('egasket','#1d2022',.85,bump=.5,bscale=200); foamb=mat('efoam','#e6d9a8',.9,bump=.3,bscale=90); housing=mat('ehousing','#b3babe',.38,.8,bump=.06,bscale=24); fanm=mat('efan','#c3cacd',.42,.5); motorm=mat('emotor','#4a5f6d',.42,.2,bump=.05,bscale=300); shaftm=mat('eshaft','#a9b0b4',.3,1); cast=mat('ecast','#3f474d',.55,.3); belt=mat('ebelt','#d2741a',.42); base_=mat('ebase','#5a646b',.5,.2)
white=mat('ewhite','#eceeed',.4); lgray=mat('elgray','#d6dadc',.42); mgray=mat('emgray','#8d959b',.5); slate=mat('eslate','#4a535b',.45); red=mat('ered','#c22a22',.4); yellow=mat('eyellow','#eec32b',.45); clear=mat('eclear','#dfe9ee',.05,trans=.92,ior=1.12); grayb=mat('egrayb','#9aa3a8',.45,.1); blue=mat('eblue','#2f6fae',.45)
card=mat('ecard','#cbbf9f',.9); mesh=mat('emesh','#aab1b5',.4,.8); media=mat('emedia','#7b6c55' if PASS=='dirtfilter' else '#e6e8e6',.95,bump=.3,bscale=300); fluff=mat('efluff','#6a5d49',1,bump=1,bscale=120)
wrap=mat('ewrap','#cdd1d4',.34,.8,bump=.5,bscale=24); wool=mat('ewool','#e2cf8e',.95,bump=.8,bscale=60); canvas=mat('ecanvas','#2c2f32',.85,bump=.3,bscale=120); wallp=mat('ewall','#d8dcdb',.92,bump=.08,bscale=120); skirt=mat('eskirt','#6d767b',.6); brick=mat('ebrick','#9c5540',.92,bump=.5,bscale=60); brick2=mat('ebrick2','#8d4a38',.92,bump=.5,bscale=60); mortar=mat('emortar','#c9c3b7',.95,bump=.3,bscale=80); block=mat('eblock','#b4b5b1',.95,bump=.5,bscale=60); rigid=mat('erigid','#d99aa0',.9,bump=.2,bscale=60); conc=mat('econc','#b9b5ad',.95,bump=.5,bscale=30); floor_=mat('efloor','#a2a8a9',.5,bump=.05,bscale=30); padm=mat('epad','#c4c1b9',.9,bump=.25,bscale=40); neo=mat('eneo','#222427',.8,bump=.2,bscale=80); louv=mat('elouv','#8a9195',.4,.6); lqt=mat('elqt','#5f686e',.55); cwire=mat('ecw','#c9ccce',.6); gwire=mat('egw','#8d9498',.55); tb=mat('etube','#cfe0e8',.2,trans=.5)
wr=mat('ewr','#b3241c',.5); wb=mat('ewb','#2458a5',.5); wy=mat('ewy','#e0b21d',.5); wk=mat('ewk','#202326',.5); wg=mat('ewg','#2f7d4a',.5); wo=mat('ewo','#d56a1c',.5); ww=mat('eww','#e6e8e8',.5)
def wheelmedia():
    """The matrix of the wheel: thin fluted layers wound up like a roll of paper"""
    c={'frost':'#eef5fb','dirtwheel':'#8c7f69'}.get(PASS,'#d8d5cb'); c2={'frost':'#c9dbe8','dirtwheel':'#51473a'}.get(PASS,'#a9a79e')
    m=bpy.data.materials.new('wheelmedia'); m.use_nodes=True; n=m.node_tree; N=lambda t:n.nodes.new(t); b=next(x for x in n.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value=.85
    tc=N('ShaderNodeTexCoord'); mp=N('ShaderNodeMapping'); mp.inputs['Location'].default_value=(0,WZ*S,-WY*S); n.links.new(tc.outputs['Object'],mp.inputs['Vector'])
    w=N('ShaderNodeTexWave'); w.wave_type='RINGS'; w.rings_direction='X'; w.inputs['Scale'].default_value=5.4; w.inputs['Distortion'].default_value=.5; w.inputs['Detail'].default_value=1; n.links.new(mp.outputs['Vector'],w.inputs['Vector'])
    t=N('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=9 if PASS in ('frost','dirtwheel') else 3; t.inputs['Detail'].default_value=5; n.links.new(tc.outputs['Object'],t.inputs['Vector'])
    k=N('ShaderNodeMath'); k.operation='MULTIPLY_ADD'; k.inputs[1].default_value=.35 if PASS in ('frost','dirtwheel') else .75; k.inputs[2].default_value=.0; n.links.new(w.outputs['Fac'],k.inputs[0]); a=N('ShaderNodeMath'); a.operation='ADD'; n.links.new(k.outputs[0],a.inputs[0]); q=N('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=.9 if PASS in ('frost','dirtwheel') else .25; n.links.new(t.outputs[0],q.inputs[0]); n.links.new(q.outputs[0],a.inputs[1])
    r=N('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=lin(c2); r.color_ramp.elements[0].position=.12; r.color_ramp.elements[1].color=lin(c); r.color_ramp.elements[1].position=.8; n.links.new(a.outputs[0],r.inputs['Fac']); n.links.new(r.outputs['Color'],b.inputs['Base Color'])
    u=N('ShaderNodeBump'); u.inputs['Strength'].default_value=.5; u.inputs['Distance'].default_value=.02; n.links.new(a.outputs[0],u.inputs['Height']); n.links.new(u.outputs['Normal'],b.inputs['Normal']); return m
matrix=wheelmedia(); spoke=mat('espoke','#dfeaf2' if PASS=='frost' else '#6f7980',.6 if PASS=='frost' else .42,.1 if PASS=='frost' else .45)
# ---------------------------------------------------------------- small helpers
def rod(P,a,b,r,m,seg=10):
    a,b=Vector(a),Vector(b); old=set(P.bm.verts); d=(b-a).length; P.cyl(0,0,0,d,r,m,axis='x',seg=seg); new=[q for q in P.bm.verts if q not in old]; bmesh.ops.transform(P.bm,matrix=Matrix.Translation(v(*a))@turn(b-a),verts=new)
def screws(pts,r=.34,axis='z',h=.2):
    P=Part('scr')
    for x,y,z in pts: P.cyl(*((x,y) if axis=='z' else (x,z) if axis=='y' else (y,z)),*((z,z+h) if axis=='z' else (y,y+h) if axis=='y' else (x,x+h)),r,steel,axis=axis,seg=6,smooth=False)
    P.done()
def plate_open(P,axis,t0,t1,a0,a1,b0,b1,holes,m,bev=0):
    """Flat sheet with rectangular openings. axis 'y': a=x,b=z; axis 'x': a=y,b=z; axis 'z': a=x,b=y. holes: (a0,a1,b0,b1), next to each other along a"""
    def bx(a,b,c,d):
        if b-a<.01 or d-c<.01: return
        if axis=='y': P.box(a,t0,c,b,t1,d,m,bev)
        elif axis=='x': P.box(t0,a,c,t1,b,d,m,bev)
        else: P.box(a,c,t0,b,d,t1,m,bev)
    x=a0
    for h0,h1,k0,k1 in sorted(holes): bx(x,h0,b0,b1); bx(h0,h1,b0,k0); bx(h0,h1,k1,b1); x=h1
    bx(x,a1,b0,b1)
def ring_sheet(P,x,y0,y1,z0,z1,cy,cz,r,m,n=72):
    """Upright sheet (its face looks along x) with a round hole"""
    C=[];Q=[]
    for i in range(n):
        a=i*math.tau/n+math.pi/4; c,s=math.cos(a),math.sin(a); k=min(((y1-cy) if c>0 else (cy-y0))/max(abs(c),1e-6),((z1-cz) if s>0 else (cz-z0))/max(abs(s),1e-6)); C.append(P.bm.verts.new(v(x,cy+r*c,cz+r*s))); Q.append(P.bm.verts.new(v(x,cy+k*c,cz+k*s)))
    P._finish([P.bm.faces.new((C[i],C[(i+1)%n],Q[(i+1)%n],Q[i])) for i in range(n)],m)
T=.25; INS=1.4
def wallpiece(P,a,b,side,ins):
    """One wall of a duct between two corners a and b (x,y) from z0 to z1; side = the outer side; sheet, insulation and foil lie on top of each other"""
    (x0,y0),(x1,y1),(z0,z1)=a,b,P.z; dx,dy=x1-x0,y1-y0; l=math.hypot(dx,dy); nx,ny=side[0],side[1]
    for m,o0,o1 in ([(galv,0,T)]+([(wrap if CLOSED else wool,T,T+INS),(wrap,T+INS,T+INS+.12)] if ins else [])):
        q=[(x0+nx*o0,y0+ny*o0),(x1+nx*o0,y1+ny*o0),(x1+nx*o1,y1+ny*o1),(x0+nx*o1,y0+ny*o1)]; A=[P.bm.verts.new(v(x,y,z0)) for x,y in q]; B=[P.bm.verts.new(v(x,y,z1)) for x,y in q]; f=[P.bm.faces.new((A[i],A[(i+1)%4],B[(i+1)%4],B[i])) for i in range(4)]+[P.bm.faces.new(A[::-1]),P.bm.faces.new(B)]; P._finish(f,m); bmesh.ops.recalc_face_normals(P.bm,faces=f)
def ductwalls(name,walls,back,z,ins,front=None):
    """walls: (a,b,side); back: outline (x,y) of the back wall; the front is only there when the picture is closed"""
    P=Part(name); e=T+INS+.12 if ins else T; P.z=(z[0]-e,z[1]+(e-.03 if CLOSED else 0)); 
    for i,w in enumerate(walls): P.z=(P.z[0]-.008*(i>0),P.z[1]+.008*(i>0)); wallpiece(P,*w,ins)       # a hair apart, because walls overlap at a corner
    P.done()
    P=Part(name+'b'); flat(P,[(x,y,z[0]) for x,y in back],galv); P.done()
    if CLOSED:
        e=T+INS+.12 if ins else T; P=Part(name+'f'); o=front or back; f=P.bm.faces.new([P.bm.verts.new(v(x,y,z[1]+e)) for x,y in o]); P._finish([f],wrap if ins else galv); ring=[(o[i],o[(i+1)%len(o)]) for i in range(len(o))]; [flat(P,[(*a,z[1]+e),(*b,z[1]+e),(*b,z[1]-.4),(*a,z[1]-.4)],wrap if ins else galv) for a,b in ring]; P.done()
CLAMPS=[]
def clamps(open_):
    P=Part('clamp'); [(rbox(P,x,y,z+.3,3.1,.85,.6,steel,90*open_,'z',.15),P.cyl(x,y,z,z+.9,.55,shaftm,seg=16)) for x,y,z in CLAMPS]; P.done()
def smallact(x,y,z,name,h=7.4,w=4,tag=True):
    """Damper actuator on the shaft of a blade, with a clamp, a scale and its cable"""
    P=Part('act'); P.box(x-w/2,y-h*.68,z,x+w/2,y+h*.32,z+2.4,lgray,.5,3); P.box(x-w*.42,y-h*.62,z+2.3,x+w*.42,y-h*.2,z+2.7,slate,.15); P.cyl(x,y,z-1.4,z+3.3,.36,shaftm,seg=16); P.cyl(x,y,z+2.3,z+2.7,1.7,black,seg=28); P.done(); CLAMPS.append((x,y,z+2.6)); SPOT[name]=(x,y,z+3.2)
# ---------------------------------------------------------------- the room
def room():
    P=Part('floor'); P.box(WALL1,-5,BACK,190,0,FRONT,conc,.1); P.box(WALL1+.05,-.12,BACK,190,.02,FRONT-.05,floor_,0); P.done()
    P=Part('wallb'); P.box(WALL1,0,BACK-5,190,TOP+6,BACK,wallp,0); P.box(WALL1,0,BACK,190,4,BACK+.5,skirt,.1); P.done()
    P=Part('pad'); P.box(-3,0,-3,L+3,3.6,D+3,padm,.5); P.done()
    hz0,hz1,hy0,hy1=OAZ[0]-2,OAZ[1]+2,OAY[0]-2,OAY[1]+2                  # the opening for the louver
    def layer(x0,x1,m,bev=0,mm=None): P=Part('wl'); plate_open(P,'x',x0,x1,-5,TOP+6,BACK-5,FRONT-6,[(hy0,hy1,hz0,hz1)],m,bev); P.done()
    layer(WALL1-5.4,WALL1-.4,block); layer(WALL1-.4,WALL1,wallp); layer(WALL1-7.6,WALL1-5.4,rigid); layer(WALL0,WALL1-8.4,mortar)
    P=Part('bricks'); y=-5; k=0
    while y<TOP+6:
        z=BACK-5-(4 if k%2 else 0)
        while z<FRONT-6:
            a,b=max(z,BACK-5),min(z+7.6,FRONT-6)
            if b-a>.6:
                parts=[(a,b)] if (y+2.25<hy0-.2 or y>hy1+.2) else [(a,min(b,hz0-.3)),(max(a,hz1+.3),b)]
                for p,q in parts:
                    if q-p>.5: P.box(WALL0-.35,y,p,WALL0+3.3,y+2.25,q+(.3 if q>=FRONT-6.01 else 0),brick if (k*7+int(z))%5 else brick2,.12,1)
            z+=8
        y+=2.65; k+=1
    P.done(); P=Part('cores'); y=-5; k=0                                 # joints of the concrete blocks where the wall is cut
    while y<TOP+6: P.box(WALL1-5.4,y,FRONT-6.3,WALL1-.4,y+.4,FRONT-5.95,mortar,0); y+=8
    P.done(); P=Part('lintel'); P.box(WALL0+.2,hy1,hz0-6,WALL0+4,hy1+.35,hz1+6,galvp,0); P.box(WALL0,hy0-1.2,hz0-.5,WALL1-.4,hy0,hz1+.5,mat('sill','#a9aca8',.9),.2); P.done()
    P=Part('louver'); x0,x1=WALL0-.6,WALL0+4.4                            # louver with storm blades, bird screen behind them
    for q in ((hy0,hy0+1.4),(hy1-1.4,hy1)): P.box(x0,q[0],hz0,x1,q[1],hz1,louv,.1)
    for q in ((hz0,hz0+1.4),(hz1-1.4,hz1)): P.box(x0,hy0,q[0],x1,hy1,q[1],louv,.1)
    y=hy0+2.2
    while y<hy1-2: rbox(P,(x0+x1)/2,y+1.2,(hz0+hz1)/2,5.4,.22,hz1-hz0-2.4,louv,38,'z',0); y+=2.9
    for i in range(24): z=hz0+2+i*(hz1-hz0-4)/23; P.box(x1+.2,hy0+1,z-.05,x1+.3,hy1-1,z+.05,mesh,0)
    for i in range(15): y=hy0+2+i*(hy1-hy0-4)/14; P.box(x1+.3,y-.05,hz0+1,x1+.4,y+.05,hz1-1,mesh,0)
    P.done(); SPOT['louver']=(WALL0,(hy0+hy1)/2,WZ)
def ducts():
    (y0,y1),(z0,z1)=OAY,OAZ; x0=WALL1-7; ductwalls('oa',[((x0,y1),(-4,y1),(0,1)),((x0,y0),(-4,y0),(0,-1))],[(x0,y0),(-4,y0),(-4,y1),(x0,y1)],(z0,z1),True,[(WALL1,y0),(-4,y0),(-4,y1),(WALL1,y1)])
    def flexconn(a,b,axis,box):                                          # canvas connector with a metal edge at both ends
        P=Part('flex'); (u0,u1),(w0,w1)=box; n=3
        for i in range(n):
            t0,t1=a+(b-a)*i/n,a+(b-a)*(i+1)/n; g=.35 if i==1 else 0
            for q in ((u0-.3-g,u0-g,w0,w1),(u1+g,u1+.3+g,w0,w1),(u0,u1,w0-.3-g,w0-g))+(((u0,u1,w1+g,w1+.3+g),) if CLOSED else ()):
                P.box(*((t0,q[0],q[2],t1,q[1],q[3]) if axis=='x' else (q[0],t0,q[2],q[1],t1,q[3])),canvas if i==1 else galv2,0)
        P.done()
    [channel((-17,.5,z),(-17,y0-3.6,z),(1,0,0)) for z in (9,40)]; channel((-17,y0-2.7,5),(-17,y0-2.7,46),(1,0,0)); P=Part('oafeet'); [P.box(-19.6,0,z-2.6,-14.4,.5,z+2.6,galvp,.1) for z in (9,40)]; P.done()
    flexconn(-4,0,'x',((y0,y1),(z0,z1)))
    # exhaust: flexible connector, damper, then wider and up
    ex0,ex1=EF[0]-13.9,EF[0]-2.6; flexconn(U,U+3.6,'y',((ex0,ex1),(12,36))); ya,yb,yc=U+3.6,U+11.6,U+19
    ductwalls('ea',[((ex0,ya),(ex0,TOP+6),(-1,0)),((ex1,ya),(ex1,yb),(1,0)),((ex1,yb),(ex1+5,yc),(.8,-.55)),((ex1+5,yc),(ex1+5,TOP+6),(1,0))],[(ex0,ya),(ex1,ya),(ex1,yb),(ex1+5,yc),(ex1+5,TOP+6),(ex0,TOP+6)],(12,36),True)
    SPOT['ead']=((ex0+ex1)/2,ya+4,36)
    # return air comes down from the rooms, bare sheet metal
    ductwalls('ra',[((100,U),(100,TOP+6),(-1,0)),((117,U),(117,TOP+6),(1,0))],[(100,U),(117,U),(117,TOP+6),(100,TOP+6)],(7,41),False)
    P=Part('raj'); [P.box(98.8,y,5.8,100,y+1.1,41.2,galv2,.05) or P.box(117,y,5.8,118.2,y+1.1,41.2,galv2,.05) for y in (U+.1,U+22)]
    if CLOSED: [P.box(98.8,y,41,118.2,y+1.1,42,galv2,.05) for y in (U+.1,U+22)]
    P.done()
    # supply air: flexible connector, elbow with turning vanes, up to the rooms
    sy0,sy1=24.6,37.4; flexconn(L,L+4,'x',((sy0,sy1),(12,36))); xa,xb,xc=L+4,L+11,L+30
    ductwalls('sa',[((xa,sy1),(xb,sy1),(0,1)),((xa,sy0),(xc,sy0),(0,-1)),((xb,sy1),(xb,TOP+6),(-1,0)),((xc,sy0),(xc,TOP+6),(1,0))],[(xa,sy0),(xc,sy0),(xc,TOP+6),(xb,TOP+6),(xb,sy1),(xa,sy1)],(12,36),True)
    P=Part('vanes')
    for i in range(1,7):
        t=i/7; x,y=xb+(xc-xb)*t,sy1+(sy0-sy1)*t; r=3.4; pts=[(x-r+r*math.sin(rad(90*j/6)),y+r-r*math.cos(rad(90*j/6))) for j in range(7)]; A=[P.bm.verts.new(v(px,py,12.2)) for px,py in pts]; B=[P.bm.verts.new(v(px,py,35.8)) for px,py in pts]; P._finish([P.bm.faces.new((A[j],A[j+1],B[j+1],B[j])) for j in range(6)],alu,True)
    P.done(); P=Part('ductleg')                                           # the elbow stands on a frame of strut
    P.done(); [channel((x,.5,z),(x,sy0-2.2,z),(0,0,1)) for x in (xb+1,xc-1) for z in (14,34)]; channel((xb-2,sy0-2.8,34),(xc+2,sy0-2.8,34),(0,0,1)); channel((xb-2,sy0-2.8,14),(xc+2,sy0-2.8,14),(0,0,1)); P=Part('feet'); [P.box(x-2.6,0,z-2.6,x+2.6,.5,z+2.6,galvp,.1) for x in (xb+1,xc-1) for z in (14,34)]; P.done()
    if CLOSED:
        e=T+INS+.2; face_at('oa',(-13.4,(y0+y1)/2,z1+e),(0,0,1),18.4); face_at('ea',(ex0+8.2,U+30,36+e),(0,0,1),13.4); face_at('ra',(108.5,U+31,41+T+.1),(0,0,1),14); face_at('sa',((xb+xc)/2,66,36+e),(0,0,1),15)
def damper(open_):
    """Both dampers: blades on shafts that lie across the air, turned together. 0 closed, 1 open"""
    (y0,y1),(z0,z1)=OAY,OAZ; n=4; p=(y1-y0)/n; P=Part('oadb')
    for i in range(n): yy=y0+p*(i+.5); s=1 if i%2 else -1; rbox(P,DX,yy,(z0+z1)/2,.28,p*.99,z1-z0-1,alu,s*90*open_,'z',0); P.cyl(DX,yy,z0-1,z1+1.2,.34,shaftm,seg=14)
    P.done(); ex0,ex1=EF[0]-13.9,EF[0]-2.6; n=2; p=(ex1-ex0)/n
    if HANG: return
    P=Part('eadb')
    for i in range(n): xx=ex0+p*(i+.5); s=1 if i%2 else -1; rbox(P,xx,U+7.4,24,p*.99,.28,23,alu,s*90*open_,'z',0); P.cyl(xx,U+7.4,11.6,37,.34,shaftm,seg=14)
    P.done()
def damperframes():
    (y0,y1),(z0,z1)=OAY,OAZ; P=Part('oadf'); plate_open(P,'x',DX-3,DX+3,FI,M0,2,46.4,[(y0,y1,z0,z1)],galv2); n=4; p=(y1-y0)/n
    for i in range(n+1): P.box(DX-.5,y0+p*i-.12,z0,DX+.5,y0+p*i+.12,z1,gasket,0) if 0<i<n else None
    P.done(); smallact(DX,y0+p*1.5,z1+1.6,'oad'); ex0,ex1=EF[0]-13.9,EF[0]-2.6; smallact(*((-6.6,46.4,38.4) if HANG else (ex0+(ex1-ex0)*.75,U+7.4,36.6)),'eada',7,3.8)
    wire([(DX+1.4,y0+p*1.5-4.8,z1+3),(DX+3,FI+1,z1+2),(DX+9,FI+.6,z1+1.4),(FX1+4,FI+.5,45.2),(C0-2,FI+.5,45.4)],gwire,.22,key='oadw')
# ---------------------------------------------------------------- the cabinet
def rail():
    P=Part('rail'); [P.box(-1.5,4.6,z,L+1.5,5.1,z+3,base_,.05) or P.box(-1.5,F-.5,z,L+1.5,F,z+3,base_,.05) or P.box(-1.5,4.6,z+(1.3 if z<20 else 1.3),L+1.5,F,z+1.8,base_,0) for z in (.6,D-3.6)]
    [P.box(x,4.6,.6,x+.5,F,D-.6,base_,0) for x in (-1.5,30,60,90,L+1)]; [P.box(x-3,3.6,z-.6,x+3,4.6,z+3.6,neo,.15) for x in (4,38,82,L-4) for z in (.6,D-3.6)]; P.done()
def cabinet():
    if not HANG: rail()
    P=Part('ecab' if HANG else 'cab'); P.box(0,F,0,L,FI-.12,D-1.6,skin,.1); P.box(2,FI-.1,2,L-2,FI,D-2,liner,0); P.box(0,F,0,L,U,1.9,skin,.1); P.box(2,FI,1.9,L-2,TI,2.05,liner,0)
    ex0,ex1=EF[0]-13.9,EF[0]-2.6
    for t0,t1,m,e in ((TI,TI+.12,liner,2),(TI+.14,U,skin,0)): plate_open(P,'y',t0,t1,e,L-e,e,D-1.7,[] if HANG else [(ex0,ex1,12,36),(100,117,7,41)],m)
    for t0,t1,m,e in ((0,1.86,skin,0),(1.88,2,liner,2)): plate_open(P,'x',t0,t1,F+e,U-e,e,D-1.7,[(OAY[0],OAY[1],*OAZ)]+([(39.6,51.4,12,36)] if HANG else []),m)
    for t0,t1,m,e in ((L-1.86,L,skin,0),(L-2,L-1.88,liner,2)): plate_open(P,'x',t0,t1,F+e,U-e,e,D-1.7,[(24.6,37.4,12,36)]+([(43,61,7,41)] if HANG else []),m)
    for a,b in ((2,C0),(C1,L-2)): P.box(a,M0,2,b,M1,D-2,liner,.05)
    P.done(); P=Part('posts')                                             # frame of aluminum sections around the doors
    for x in (0,54.6,65.6,L-1.9): P.box(x,F,D-2,x+1.9,U,D,post,.25,2)
    for y0,y1 in ((F,FI),(M0,M1),(TI,U)): [P.box(a,y0,D-2,b,y1,D-.03,post,.25,2) for a,b in ((1.9,54.6),(67.5,L-1.9))]
    for y0,y1 in ((F,FI),(TI,U)): P.box(56.5,y0,D-2,65.6,y1,D-.03,post,.25,2)
    P.done(); G=Part('gask'); [G.box(a+.5,y0-.12,D-.1,b-.5,y0+.12,D+.05,gasket,0) for a,b in ((2,54.4),(67.6,L-2)) for y0 in (FI-.6,M0+.6,M1-.6,TI+.6)]; G.done()
def filterrack(x0,x1,y0,y1,dirty):
    P=Part('rack'); [P.box(x0-.6,y,2,x1+.6,y+.9,46.2,galv2,.05) for y in (y0,y1-.9)]; P.done(); n=2; w=(46-2.4)/n; mm=media
    for i in range(n):
        a=2.2+i*w; b=a+w-.2; P=Part('fil'); [P.box(x0,q0,a,x1,q1,b,card,.05) for q0,q1 in ((y0+.9,y0+1.9),(y1-1.9,y1-.9))]; [P.box(x0,y0+.9,q0,x1,y1-.9,q1,card,.05) for q0,q1 in ((a,a+.9),(b-.9,b))]
        N=15; za,zb=a+.9,b-.9; p=(zb-za)/N
        for k in range(N):
            z=za+k*p; f=[]
            for (xa,z0),(xb,z1) in (((x0+.3,z),(x1-.3,z+p/2)),((x1-.3,z+p/2),(x0+.3,z+p))): f.append(P.bm.faces.new([P.bm.verts.new(v(*q)) for q in ((xa,y0+1.9,z0),(xb,y0+1.9,z1),(xb,y1-1.9,z1),(xa,y1-1.9,z0))]))
            P._finish(f,mm)
        for k in range(1,4): y=y0+1.9+(y1-y0-3.8)*k/4; P.box(x0+.12,y-.1,za,x0+.24,y+.1,zb,mesh,0); P.box(x1-.24,y-.1,za,x1-.12,y+.1,zb,mesh,0)
        for k in range(1,3): z=za+(zb-za)*k/3; P.box(x0+.1,y0+1.9,z-.1,x0+.22,y1-1.9,z+.1,mesh,0)
        P.done()
        if dirty:
            rnd=random.Random(3+i); Q=Part('fl')
            for _ in range(70): y,z=rnd.uniform(y0+2.4,y1-2.4),rnd.uniform(za+.5,zb-.5); r=rnd.uniform(.3,1.3); turned(Q,[(.02,x0-.05),(r*.6,x0),(r,x0+.3)],fluff,'x',y,z,9)
            Q.done()
# ---------------------------------------------------------------- the wheel in its cassette
def cassette():
    P=Part('cas'); z0,z1=2.2,45.8
    for x in (C0+.2,C1-.2): ring_sheet(P,x,FI+.1,TI-.1,z0,z1,WY,WZ,WR+.7,galv)
    for y0,y1 in ((FI,FI+1),(TI-1,TI)): P.box(C0,y0,z0,C1,y1,z1,galv2,.08)
    for a,b in ((C0,C0+1.2),(C1-1.2,C1)): P.box(a,FI,z1-1,b,TI,z1,galv2,.08)
    P.box(C0,FI,z0-.1,C1,TI,z0+.1,galv,0)
    for a,b in ((C0-.5,XW0-.45),(XW1+.45,C1+.5)): P.box(a,WY-1.5,z0,b,WY+1.5,z1,galv2,.1)
    P.done(); G=Part('seal')                                              # brush seals: a ring around the wheel and two strips across its middle
    for x0,x1 in ((XW0-.75,XW0-.12),(XW1+.12,XW1+.75)): turned(G,[(WR-.75,x0),(WR+.9,x0),(WR+.9,x1),(WR-.75,x1),(WR-.75,x0)],gasket,'x',WY,WZ,96,smooth=False)
    for a,b in ((XW0-.8,XW0-.1),(XW1+.1,XW1+.8)): [G.box(a,q0,WZ-WR+.4,b,q1,WZ+WR-.4,gasket,0) for q0,q1 in ((WY-2.2,WY-1.5),(WY+1.5,WY+2.2))]
    G.done(); B=Part('hubb'); [B.cyl(WY,WZ,*q,1.7,cast,axis='x',seg=28) for q in ((C0-1.3,C0-.4),(C1+.4,C1+1.3))]; [B.cyl(WY,WZ,*q,.6,shaftm,axis='x',seg=20) for q in ((C0-1.8,C0-1.2),(C1+1.2,C1+1.8))]; [B.cyl(WY+a,WZ+b,C0-.75,C0-.45,.32,inox,axis='x',seg=6,smooth=False) for a in (-1.05,1.05) for b in (-3,3)]; B.done()
    H=Part('pull'); [H.box(C0+3,y-2.4,z1+.6,C1-3,y+2.4,z1+1,black,.2) or H.box(C0+3,y-2.4,z1,C0+3.5,y-2,z1+.8,black,0) or H.box(C0+3,y+2,z1,C0+3.5,y+2.4,z1+.8,black,0) for y in ()]; H.done()
def wheel(turn_):
    """The rotor: rim, eight pieces of matrix, spokes, hub. turn_ in degrees"""
    W=Part('wheel'); turned(W,[(2.2,XW0+.12),(WR-.5,XW0+.12)],matrix,'x',WY,WZ,96,smooth=False); turned(W,[(WR-.5,XW1-.12),(2.2,XW1-.12)],matrix,'x',WY,WZ,96,smooth=False)
    turned(W,[(WR-.55,XW0),(WR,XW0),(WR,XW1),(WR-.55,XW1),(WR-.55,XW0)],galv if PASS!='frost' else spoke,'x',WY,WZ,120); turned(W,[(.7,XW0-.25),(2.5,XW0-.25),(2.9,XW0+.1),(2.9,XW1-.1),(2.5,XW1+.25),(.7,XW1+.25)],spoke,'x',WY,WZ,40)
    for i in range(8):
        a=turn_+i*45; rbox(W,(XW0+XW1)/2,WY+(WR+2.4)/2,WZ,XW1-XW0-.02,WR-2.6,.8,spoke,a,'x',.06,(0,WY,WZ))
        t=rad(a); [W.cyl(WY+r*math.cos(t),WZ+r*math.sin(t),XW0-.12,XW0+.05,.2,steel,axis='x',seg=6,smooth=False) for r in (4.4,WR-1.6)]
        t=rad(a+22.5); W.cyl(WY+(WR-.05)*math.cos(t),WZ+(WR-.05)*math.sin(t),(XW0+XW1)/2-1.1,(XW0+XW1)/2-.7,.5,steel,axis='x',seg=6,smooth=False) if 0 else None
    W.done()
PY,PZ,PR=17,42.4,1.5; BX=XW1-1.1
def drive_(torn):
    """Gear motor at the bottom of the cassette, its belt goes around the rim of the wheel"""
    if not torn:
        R0,R1=WR+.18,PR; d=math.hypot(PZ-WZ,PY-WY); th=math.atan2(PY-WY,PZ-WZ); g=math.acos((R0-R1)/d); pts=[]
        for i in range(97): a=th+g+(math.tau-2*g)*i/96; pts.append((WY+R0*math.sin(a),WZ+R0*math.cos(a)))
        for i in range(13): a=th-g+2*g*i/12; pts.append((PY+R1*math.sin(a),PZ+R1*math.cos(a)))
        c=bpy.data.curves.new('belt','CURVE'); c.dimensions='3D'; c.bevel_depth=.3*S; c.bevel_resolution=4; c.materials.append(belt); s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
        for p,(y,z) in zip(s.points,pts): p.co=(*v(BX,y,z),1)
        s.use_smooth=True; link(bpy.data.objects.new('belt',c))
    else: wire([(BX-.6,PY+1.9,PZ-.4),(BX+.4,PY+1.2,PZ+1.7),(BX+.6,PY-1.6,PZ+2.2),(BX-1.4,13.6,PZ+1.8),(BX-3,13.4,PZ+2.2),(BX-3.2,13.4,PZ-1),(BX-1.6,13.4,PZ-4),(BX-2.4,13.4,PZ-9),(BX-.6,13.4,PZ-14)],belt,.3,key='torn')
    M=Part('gm'); turned(M,[(.5,BX-.8),(PR+.35,BX-.8),(PR+.35,BX-.45),(PR-.15,BX),(PR+.35,BX+.45),(PR+.35,BX+.8),(.5,BX+.8)],alu,'x',PY,PZ,36); M.cyl(PY,PZ,BX-1,C1+1,.45,shaftm,axis='x',seg=16); M.box(C1-.1,PY-3,PZ-3,C1+.4,PY+4.4,PZ+3,galv2,.1); M.box(C1+.4,PY-2.4,PZ-2.4,C1+4.2,PY+2.4,PZ+2.4,cast,.4,3)
    turned(M,[(.1,C1+4),(2.3,C1+4.2),(2.5,C1+4.8),(2.5,C1+10.6),(2.2,C1+11.2),(.1,C1+11.4)],motorm,'x',PY,PZ,36); [rbox(M,C1+7.6,PY+2.55,PZ,5,.35,.14,motorm,i*18,'x',0,(0,PY,PZ)) for i in range(20)]; M.box(C1+5.6,PY+2.2,PZ-1.5,C1+9,PY+4,PZ+1.5,motorm,.25); [M.cyl(PY+a,PZ+b,C1+.3,C1+.7,.3,inox,axis='x',seg=6,smooth=False) for a in (-2.6,3.6) for b in (-2.5,2.5)]; M.done(); SPOT['gm']=(C1+7,PY,PZ+2.7); SPOT['belt']=(BX,WY-6,WZ+20.4)
    whip([(C1+9,PY+3.2,PZ),(C1+12,PY+4.6,PZ+1.6),(C1+13,PY+10,PZ+2.2),(C1+12.4,M0-2,PZ+2.2),(C1+12.4,M0+3,PZ+2.2),(C1+12.4,TI-3,PZ+2.2),(C1+12.4,TI+1,PZ+2)],.34,lqt) if 0 else whip([(C1+9,PY+3.4,PZ),(C1+11.6,PY+4.6,PZ),(C1+13,FI+1.4,PZ-4),(C1+13,FI+.6,8),(C1+13,FI+3,3.4),(C1+13,M0-1,3.2)],.34,lqt)
    # rotation sensor: it counts a target on the rim
    a=rad(46); u=Vector((0,math.cos(a),math.sin(a))); c=Vector((BX+.2,WY,WZ)); Q=Part('prox'); Q.cyl(0,0,0,3.4,.5,steel,axis='x',seg=20); Q.cyl(0,0,-.35,0,.42,wo,axis='x',seg=20); [Q.cyl(0,0,k,k+.3,.95,brs,axis='x',seg=6,smooth=False) for k in (1.1,1.8)]; Q.cyl(0,0,3.4,4.2,.36,black,axis='x',seg=14); place(Q,c+u*(WR+.75),u); q=c+u*(WR+2.2); B=Part('pbr'); B.box(q.x-.9,q.y-.12,q.z-1.4,C1-.4,q.y+.12,45,galv2,.03); B.box(C1-1.3,q.y-2,44.6,C1-1,q.y+1,45,galv2,0) ; B.done(); e=c+u*(WR+5); SPOT['prox']=tuple(e); wire([tuple(e),(e.x+1,e.y+1.6,e.z+.8),(C1-.7,e.y+2.4,44.2),(C1-.6,TI-2,44.4)],wk,.17,key='prx')
# ---------------------------------------------------------------- the two fans: housing, wheel with short blades, motor in the inlet
RI=7.4*K; WF=8.6*K
def spot2(c,ang):
    a=rad(ang); return lambda x,y:(c[0]+x*math.cos(a)-y*math.sin(a),c[1]+x*math.sin(a)+y*math.cos(a))
def blower(c,ang,out,tag):
    """Scroll housing drawn with its outlet downward, then turned by ang; out = distance from the middle to the end of the outlet"""
    T_=spot2(c,ang); P=Part('scroll'); n=60; arc=[]
    for i in range(n+1): t=i/n; ph=rad(-70-290*t); r=(10.9+6.4*t)*K; arc.append((r*math.cos(ph),r*math.sin(ph),ph))
    lip,end=arc[0],arc[-1]; V=lambda x,y,z:P.bm.verts.new(v(*T_(x,y),z))
    for z in (FZ0,FZ1):
        I=[V(RI*math.cos(p),RI*math.sin(p),z) for *_,p in arc]; O=[V(x,y,z) for x,y,_ in arc]; f=[P.bm.faces.new((I[i],I[i+1],O[i+1],O[i])) for i in range(n)]
        m=8; inn=[V(RI*math.cos(rad(-70*k/m)),RI*math.sin(rad(-70*k/m)),z) for k in range(m+1)]; f.append(P.bm.faces.new(inn+[V(x,y,z) for x,y in ((lip[0],lip[1]),(lip[0],-out),(end[0],-out),(end[0],end[1]))])); P._finish(f,housing); bmesh.ops.recalc_face_normals(P.bm,faces=f)
    sheet=[(x,y) for x,y,_ in arc]+[(end[0],-out)]; A=[V(x,y,FZ0) for x,y in sheet]; B=[V(x,y,FZ1) for x,y in sheet]; f=[P.bm.faces.new((A[i],A[i+1],B[i+1],B[i])) for i in range(len(sheet)-1)]; f.append(P.bm.faces.new([V(*q) for q in ((lip[0],lip[1],FZ0),(lip[0],-out,FZ0),(lip[0],-out,FZ1),(lip[0],lip[1],FZ1))])); P._finish(f,housing,True); P.done()
    for z in (FZ0,FZ1): wire([(*T_(x,y),z) for x,y in sheet[::3]]+[(*T_(end[0],-out),z)],galv2,.22,key='fl'); wire([(*T_(lip[0],y),z) for y in (lip[1],(lip[1]-out)/2,-out)],galv2,.22,key='fl')
    I=Part('inlet'); turned(I,[(RI+1.5,FZ1+.1),(RI+1.3,FZ1+.4),(RI+.7,FZ1+.7),(RI+.1,FZ1+.5),(RI-.3,FZ1-.4),(RI-.4,FZ1-1.4)],galv,'z',*c,64); I.done()
    M=Part('fmotor'); r=3.1; z0,z1=FZ1-7,FZ1+3.4; turned(M,[(.1,z1+.5),(r-.7,z1+.3),(r,z1-.4),(r,z0),(.6,z0)],motorm,'z',*c,40); [rbox(M,c[0],c[1]+r-.08,(z0+z1)/2-.4,.16,.5,z1-z0-1.6,motorm,i*18,'z',0,(*c,0)) for i in range(20)]; M.cyl(*c,z1+.4,z1+1,1.1,cast,seg=24)
    for a in (90,210,330): t=rad(a); rod(M,(c[0]+(r-.2)*math.cos(t),c[1]+(r-.2)*math.sin(t),z1-1.8),(c[0]+(RI+1.2)*math.cos(t),c[1]+(RI+1.2)*math.sin(t),FZ1+.6),.26,steel)
    M.done(); SPOT[tag]=(*c,z1+1.1); SPOT[tag+'r']=(*c,FZ1+.8)
def fanwheel(c,turn_):
    W=Part('fanw'); n=36; turned(W,[(WF-.3,FZ1-1.4),(WF-.3,FZ1-1.1),(WF-1.6,FZ1-1.1),(WF-1.6,FZ1-1.4)],fanm,'z',*c,64); turned(W,[(.8,(FZ0+FZ1)/2),(WF-.3,(FZ0+FZ1)/2),(WF-.3,(FZ0+FZ1)/2-.3),(.8,(FZ0+FZ1)/2-.3)],fanm,'z',*c,64)
    for i in range(n):
        a=rad(turn_)+i*math.tau/n; q=[]
        for t in range(5): u=t/4; r=WF-1.8+1.7*u; b=a+.22*u*u; q.append((c[0]+r*math.cos(b),c[1]+r*math.sin(b)))
        A=[W.bm.verts.new(v(x,y,FZ0+2)) for x,y in q]; B=[W.bm.verts.new(v(x,y,FZ1-1.3)) for x,y in q]; W._finish([W.bm.faces.new((A[j],A[j+1],B[j+1],B[j])) for j in range(4)],fanm,True)
    W.done()
def fans():
    (blower(EF,270,EF[0],'ef') if HANG else blower(EF,180,U-EF[1],'ef')); blower(SF,90,L-SF[0],'sf'); P=Part('ffeet')
    for (cx,y,x0,x1) in ((EF[0],M1,EF[0]-9,EF[0]+9),(SF[0],FI,SF[0]-9,SF[0]+9)):
        for z in (FZ0+.6,FZ1-1.8): P.box(x0,y,z,x1,y+.25,z+1.4,galv2,0); [P.box(x-.15,y,z,x+.15,y+(3.4 if y==M1 else 2.4),z+1.4,galv2,0) for x in (x0+2,x1-2)]
    P.done()
    whip([(EF[0]+2.6,EF[1]-1.6,FZ1+2),(EF[0]+7,EF[1]-6,FZ1+3.6),(EF[0]+12,M1+2,FZ1+2),(EF[0]+15,M1+.7,24),(EF[0]+16,M1+.7,5),(EF[0]+16,M1+4,3.2),(EF[0]+16,TI-2,3.2)],.36,lqt); whip([(SF[0]-2.6,SF[1]-1.6,FZ1+2),(SF[0]-8,SF[1]-7,FZ1+3),(SF[0]-13,FI+.7,FZ1-2),(SF[0]-15,FI+.7,8),(SF[0]-15.6,FI+3,3.2),(SF[0]-15.6,M0-1,3.2)],.36,lqt)
# ---------------------------------------------------------------- sensors
def sensors():
    def probe(x,y,z,up,l,name):
        P=Part('prb'); s=1 if up else -1; P.box(x-1.5,min(y,y+s*2.2),z-1.2,x+1.5,max(y,y+s*2.2),z+1.2,lgray,.3,3); P.cyl(x,z,min(y+s*2,y+s*(2+l)),max(y+s*2,y+s*(2+l)),.17,shaftm,axis='y',seg=12); P.done(); SPOT[name]=(x,y+s*1.1,z+1.3)
    probe(40,M0-1.6,34,False,7,'oat'); probe(42,M1,38,True,8,'eat'); probe(84,M1,38,True,8,'rat')
    x=73.6; way=[]                                                       # averaging sensor behind the wheel: a long copper tube on clips, because the air is not equally warm everywhere
    for i in range(6): y=FI+3+i*3.3; way+=[(x,y,6 if i%2==0 else 42),(x,y,42 if i%2==0 else 6)]
    tube(way,cop,.15,.9); P=Part('avg'); P.box(x-1.6,M0-5,41.6,x+1.6,M0-1.4,44.6,lgray,.3,3); P.box(x-.3,M0-1.5,42.8,x+.3,M0,43.4,galv2,0); P.done(); SPOT['sat']=(x,M0-3.2,44.7); wire([way[-1],(x,M0-3.6,10),(x,M0-2.8,30),(x,M0-3.2,41.8)],cop,.15,key='avgw'); C=Part('clips'); [C.box(x-.35,FI+3+i*3.3-.35,z-.5,x+.35,FI+3+i*3.3+.35,z+.5,black,.1) for i in range(6) for z in (15,33)]; C.done()
    x=79.4; way=[]                                                       # low limit: its own thin tube and a switch with a reset button
    for i in range(3): y=FI+5+i*5.6; way+=[(x,y,8 if i%2==0 else 40),(x,y,40 if i%2==0 else 8)]
    tube(way,mat('capil','#8d959b',.35,.9),.11,.9); P=Part('low'); P.box(x-1.8,M0-6.6,40.4,x+1.8,M0-1.3,43.4,white,.3,3); P.box(x-.3,M0-1.5,41.6,x+.3,M0,42.2,galv2,0); P.box(x-1.4,M0-4.4,43.3,x+1.4,M0-2.2,43.5,slate,.05); P.cyl(x,M0-5.5,43.3,43.9,.45,red,seg=20); P.done(); SPOT['low']=(x,M0-3.8,43.6)
    # two pressure transmitters on the unit: across the outdoor air filter and across the wheel
    for i,(x,a,b) in enumerate(((31,20.6,27.6),(47,54,68))):
        P=Part('dpb'); P.box(x-2.4,U,D-8,x+2.4,U+.2,D-3.6,galv2,0); P.box(x-2.4,U,D-8,x+2.4,U+5.4,D-7.7,galv2,0); P.cyl(x,U+3.1,D-7.7,D-5.6,2.05,lgray,seg=44); P.cyl(x,U+3.1,D-5.7,D-5.4,2.15,black,seg=44); P.done(); face_at('dp',(x,U+3.1,D-5.35),(0,0,1),3.7); SPOT['dp%d'%(i+1)]=(x,U+3.1,D-5.2)
        for s,q in ((-1,a),(1,b)): tube([(x+s*1,U+1.2,D-6.4),(x+s*1,U+.35,D-6.4),(q,U+.35,D-6.4),(q,U-.6,D-6.4)],tb,.17,.7)
# ---------------------------------------------------------------- controls on a frame of strut: controller, drive of the wheel, disconnect
RKX=(160,187); RKZ=22
def rack():
    for x in RKX: channel((x,.5,RKZ),(x,80,RKZ),(0,0,1)); P=Part('ft'); P.box(x-3,0,RKZ-3,x+3,.5,RKZ+3,galvp,.1); [P.cyl(x+a*2.2,RKZ+c*2.2,.5,1.2,.42,inox,axis='y',seg=6,smooth=False) for a in (-1,1) for c in (-1,1)]; P.done(); strut((x,1,RKZ),(x,36,BACK+1),1.5)
    for y in (39,50,66,76): channel((RKX[0]-1.5,y,RKZ+1.9),(RKX[1]+1.5,y,RKZ+1.9),(0,0,1))
    z=RKZ+2.9; x0,x1,y0,y1=159.4,175.4,48,77                               # enclosure of the controller
    P=Part('enc'); P.box(x0,y0,z,x1,y1,z+.3,grayb,.05); [P.box(*q,grayb,.05) for q in ((x0,y0,z,x0+.3,y1,z+6),(x1-.3,y0,z,x1,y1,z+6),(x0,y0,z,x1,y0+.3,z+6),(x0,y1-.3,z,x1,y1,z+6))]; P.done()
    if CLOSED:
        P=Part('door'); P.box(x0-.2,y0-.2,z+6,x1+.2,y1+.2,z+6.9,grayb,.4,3); P.cyl(x0+1.4,(y0+y1)/2,z+6.8,z+7.4,.7,steel,seg=20); P.box(x0+1.1,(y0+y1)/2-.15,z+7.3,x0+1.7,(y0+y1)/2+.15,z+7.7,black,0); P.done(); face_at('erv',((x0+x1)/2,y1-5,z+7),(0,0,1),11.5)
    else:
        P=Part('sub'); P.box(x0+.8,y0+.8,z+.3,x1-.8,y1-.8,z+.6,white,.05); P.box(x0+1.4,y1-12.4,z+.6,x1-1.4,y1-2.6,z+2.6,lgray,.3,3); P.done(); face_at('ctl',((x0+x1)/2,y1-7.5,z+2.7),(0,0,1),13); SPOT['ctl']=((x0+x1)/2,y1-7.5,z+2.8); SPOT['led']=(x0+4.2,y1-10.2,z+2.8)
        P=Part('tr'); P.box(x0+2,y0+3,z+.6,x0+6.4,y0+8,z+3.6,mat('etrf','#3a3f44',.5),.2); P.box(x0+2.6,y0+3.6,z+1.4,x0+5.8,y0+7.4,z+4.2,cop,.3); P.box(x0+8,y0+3.4,z+.6,x1-1.6,y0+4.4,z+1,steel,0)
        for i in range(8): P.box(x0+8.2+i*.72,y0+2.8,z+.9,x0+8.84+i*.72,y0+5.4,z+2.4,(lgray,lgray,wb,lgray,lgray,wg,lgray,lgray)[i],.06)
        P.box(x0+8.2,y0+8.6,z+.6,x0+10,y0+11.4,z+2.4,black,.12); P.box(x0+10.6,y0+8.6,z+.6,x0+12.4,y0+11.4,z+2.4,black,.12); P.done(); P=Part('dw'); P.box(x0+1.2,y0+13.2,z+.6,x1-1.2,y0+14.8,z+2.2,lgray,.05); P.done()
        for i,m in enumerate((wr,wk,wb,wy,ww,wo,wg)): a=x0+3.6+i*1.4; wire([(a,y1-12.2,z+2.4),(a+.2,y0+15.6,z+2.8),(a+.2,y0+14.6,z+2.3)],m,.1,key='pn'); wire([(x0+8.5+i*.72,y0+5.2,z+2.3),(x0+8.6+i*.75,y0+7,z+3),(x0+8.7+i*.8,y0+13,z+2.4)],m,.1,key='pn2')
    # drive of the wheel, disconnect of the unit
    P=Part('vfd'); P.box(177.6,60,z-.6,185.2,73.6,z+5,lgray,.35,3); [P.box(178.4+i*.9,60.8,z+4.9,178.8+i*.9,62,z+5.1,black,0) for i in range(7)]; P.done(); face_at('drive',(181.4,67.6,z+5.1),(0,0,1),6.6); SPOT['drive']=(181.4,70.4,z+5.2)
    P=Part('disc'); P.box(177.2,38.6,z-.6,185.6,54.6,z+4,grayb,.4,3); P.box(177.5,38.9,z+3.9,185.3,54.3,z+4.7,grayb,.3,3); P.box(185.6,45.6,z+.6,186.8,48.2,z+2.6,black,.1); P.box(186.2,46.4,z+.9,187.3,52.6,z+2.3,red,.3,3); P.done(); face_at('disc',(181.4,46.4,z+4.8),(0,0,1),7); SPOT['disc']=(181.4,49.4,z+4.9)
    face_at('warnv',(181.4,56.9,z+2),(0,0,1),5.4) if 0 else None
    # conduits: from the rack to the ceiling and along the wall to the unit
    zc=BACK+2.4; emt([(165,77,z+2.4),(165,95,z+2.4),(165,95,zc),(62,95,zc),(62,U+7,zc),(62,U+7,5),(62,U,5)],.8,7); emt([(181.4,73.6,z+2),(181.4,99,z+2),(181.4,99,zc),(72,99,zc),(72,U+10,zc),(72,U+10,9),(72,U,9)],.8,7); emt([(184.4,54.6,z+1.4),(184.4,60,z+1.4)],.7,None); emt([(188.5,40,zc),(188.5,TOP+6,zc)],.9,None) if 0 else None
    for x in (84,128): P=Part('ucl'); P.box(x-.7,92.6,BACK,x+.7,101,BACK+1,galvp,.05); P.done()
# ---------------------------------------------------------------- doors: as the unit stands in the room
def closed():
    z=D
    def door(x0,x1,y0,y1,hinge):
        P=Part('door'); P.box(x0+.2,y0+.2,z,x1-.2,y1-.2,z+1.1,skin,.35,3); P.box(x0+1.8,y0+1.8,z+1,x1-1.8,y1-1.8,z+1.35,skin,.3,2); hx,gx=(x0+.9,x1-1.9) if hinge<0 else (x1-.9,x0+1.9)
        for k in (.16,.84): y=y0+(y1-y0)*k; P.box(hx-.9,y-1.4,z+1,hx+.9,y+1.4,z+1.5,black,.1); P.cyl(hx-(.9 if hinge<0 else -.9),z+1.35,y-1.6,y+1.6,.42,black,axis='y',seg=16); P.box(gx-1,y-1.8,z+1.2,gx+1,y+1.8,z+2,black,.3,3); P.box(gx-.5,y-1.4,z+1.9,gx+.5,y+3.2,z+2.6,black,.25,3)
        P.done()
    for x0,x1,h in ((1.6,54.8,-1),(67.4,118.4,1)): door(x0,x1,F+1.6,38,h); door(x0,x1,38,U-1.6,h)
    door(55.2,67,F+1.6,U-1.6,-1)
    face_at('erv',(26,57,z+1.42),(0,0,1),29); face_at('wheel',(61.6,38,z+1.42),(0,0,1),7.4); face_at('airf',(28,18,z+1.42),(0,0,1),10) if 0 else None; face_at('warnb',(61.4,46,z+1.42),(0,0,1),5.6); face_at('warnb',(96,19,z+1.42),(0,0,1),6.4)
# ---------------------------------------------------------------- build
if on('room'): room()
if on('ducts'): ducts()
if on('unit'):
    cabinet(); damperframes(); damper(float(args.get('damper',1))); clamps(float(args.get('damper',1))); filterrack(FX0,FX1,FI,M0,PASS=='dirtfilter'); media=mat('emedia2','#dcdcd4',.95,bump=.3,bscale=300); filterrack(RX0,RX1,M1,TI,False); cassette(); wheel(float(args.get('wheel',0))); drive_(PASS=='nobelt'); fans(); fanwheel(EF,0); fanwheel(SF,0); sensors()
if on('rack'): rack()
if CLOSED: closed()
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.8))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-150,300,380),(70,40,20),170,float(args.get('key',6800)),'#fff6ea'); area((360,170,360),(90,40,20),190,float(args.get('fill',4000)),'#f1f6fb'); area((40,40,420),(70,40,20),260,float(args.get('front',3200)),sy=190)
def inner(p,t,sx,sy,e): q=area(p,t,sx,e*float(args.get('ins',1)),'#ffffff',sy); q.visible_camera=False; q.visible_glossy=False
if not CLOSED:
    for a,b,y0,y1,e in ((2,54,FI,M0,120),(2,54,M1,TI,120),(68,118,FI,M0,110),(68,118,M1,TI,110)): inner(((a+b)/2-8,(y0+y1)/2+4,D+20),((a+b)/2+6,(y0+y1)/2,30),(b-a)*.8,(y1-y0)*.8,e)
    inner((40,52,34),(58,42,24),10,18,24); inner((40,28,34),(58,32,24),10,14,24)
    inner((-22,26,66),(-18,24,20),20,20,40); inner((14,95,60),(12,92,20),14,24,40); inner((140,64,60),(141,64,20),16,60,60); inner((108,90,62),(108,88,20),14,30,40)
YAW,PITCH=float(args.get('yaw',-26)),float(args.get('pitch',9)); DIST=900; TX_,TY_,TZ_=float(args.get('cx',73.5)),float(args.get('cy',48)),18
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=rad(YAW),rad(PITCH)
o.location=v(TX_+DIST*math.sin(a)*math.cos(b),TY_+DIST*math.sin(b),TZ_+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX_,TY_,TZ_)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',446)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',238)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=7; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
box8=lambda x0,y0,z0,x1,y1,z1:[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
AREAS={'wheel':box8(XW0-.3,WY-WR-.3,WZ-WR-.3,XW1,WY+WR+.3,WZ+WR+.3),'ef':box8(EF[0]-7,EF[1]-7,30,EF[0]+7,EF[1]+7,36),'sf':box8(SF[0]-7,SF[1]-7,30,SF[0]+7,SF[1]+7,36),'oad':box8(DX-3.2,OAY[0],20,DX+3.2,OAY[1],48.6),'ead':box8(EF[0]-13.9,U+3.8,14,EF[0]-1.6,U+11.4,40.4),'filter':box8(FX0-1.4,FI,2,FX0+1,M0,46.4),'belt':box8(C0-.2,FI,2,C1+1,TI,46.4)}
def rect(n):
    q=[proj(p) for p in AREAS[n]]; k=PX/FW; f,g=(lambda t:math.floor(t*k)/k),(lambda t:math.ceil(t*k)/k); return [f(min(a[0] for a in q)-1),f(min(a[1] for a in q)-1),g(max(a[0] for a in q)+1),g(max(a[1] for a in q)+1)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def camera():
    import numpy as np
    A=[]
    for p in [(x,y,z) for x in (-40,70,180) for y in (0,50,100) for z in (0,30,60)]: q=w2c(sc,o,v(*p)); X,Y=q.x*FW,(1-q.y)*FH; h=[*p,1]; A.append([*h,0,0,0,0,*[-X*k for k in h]]); A.append([0,0,0,0,*h,*[-Y*k for k in h]])
    _,_,V=np.linalg.svd(np.array(A)); M=V[-1].reshape(3,4); return (M/M[2,3]).tolist()
if __name__=='__main__' and 'nosave' not in args: json.dump({'M':camera(),'spot3':SPOT,'areas':{n:rect(n) for n in AREAS},'frame':[FW,FH]},open(HERE+'out/scene%s.json'%('' if PX==2000 else '-draft'),'w'))
if 'area' in args: args['crop']=','.join(map(str,rect(args['area'])))
if 'crop' in args: border([float(k) for k in args['crop'].split(',')])
def drop(*names): [bpy.data.objects.remove(q,do_unlink=True) for q in list(bpy.data.objects) if q.name.split('.')[0] in names]
if 'seq' in args:
    n=args['seq']; border(rect(n)); N={'wheel':12,'ef':8,'sf':8,'oad':9,'ead':9}[n]
    for i in range(N):
        if n=='wheel': drop('wheel'); wheel(i*45/N)
        elif n in ('oad','ead'): drop('oadb','eadb','clamp'); damper(i/(N-1)); clamps(i/(N-1))
        else: drop('fanw'); q=i*10/8; fanwheel(EF,q); fanwheel(SF,-q)
        r.filepath=HERE+f'seq/{n}{i:02d}.png'; bpy.ops.render.render(write_still=True); print('DONE',n,i,flush=True)
    sys.exit(0)
import time; t=time.time(); r.filepath=os.path.join(HERE,OUT); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')

# Builds and renders the VAV box with its room, cut open. Own design; no real product is copied.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kit; from kit import *
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png')
random.seed(7); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
DMP=float(args.get('dmp',.3)); SPOT={}
# ---------------------------------------------------------------- materials
shell=mat('shell','#c9ced1',.42,bump=.04,bscale=200); cut=mat('cut','#cf2f26',.5); foam=mat('foam','#e3c065',.9,bump=.5,bscale=90); faced=mat('faced','#a3abb0',.95,bump=.3,bscale=240); deep=mat('deep','#4a5359',.9)
galv=mat('galv','#b9c0c5',.36,.85,bump=.06,bscale=26); galv2=mat('galv2','#9ea6ac',.4,.8,bump=.05,bscale=26); alu=mat('alu','#d3d8db',.3,.9); steel=mat('steel','#b4babf',.28,1); dark=mat('dark','#0b0c0d',.9); black=mat('black','#1a1c1e',.5)
copper=mat('copper','#c9784a',.26,1); brass=mat('brass','#c9a35c',.3,1); finh=mat('finh','#cdd2d5',.34,.8); conc=mat('conc','#bdb9b1',.9,bump=.3,bscale=60); concd=mat('concd','#a9a59d',.95,bump=.5,bscale=40); foil=mat('foil','#cfd4d8',.3,.95,bump=.25,bscale=40)
white=mat('white','#eceeed',.4); lgray=mat('lgray','#d6dadc',.42); mgray=mat('mgray','#8d959b',.5); slate=mat('slate','#3d4854',.45); red=mat('red','#d2322a',.4); yellow=mat('yellow','#e8b923',.45); green=mat('green','#2f8f55',.5)
tile=mat('tile','#e9e8e3',.95,bump=.5,bscale=130); tilec=mat('tilec','#cfc7b4',1,bump=.6,bscale=120); tbar=mat('tbar','#f2f3f2',.4); paint=mat('paint','#e3e6e4',.85); paint2=mat('paint2','#cfd4d3',.9); carpet=mat('carpet','#6f7f8c',1,bump=.8,bscale=320); base_=mat('base_','#4b545c',.6)
brick=mat('brick','#b5583c',.85,bump=.4,bscale=70); wood=mat('wood','#c79a6a',.5,bump=.08,bscale=20); woodd=mat('woodd','#a87d50',.55); fabric=mat('fabric','#2f3a45',.95,bump=.6,bscale=300); plastic=mat('plastic','#23282d',.45); leaf=mat('leaf','#3f8a4c',.6); leaf2=mat('leaf2','#5aa35c',.6); pot=mat('pot','#d8d3c8',.6); soil=mat('soil','#4a3a2c',1)
tubew=mat('tubew','#e6ecef',.25); tuber=mat('tuber','#d2322a',.35); lamp=mat('lamp','#fffaf0',.4,emit=2.6); glass=mat('glass','#ffffff',.05,alpha=.1); shaftm=mat('shaftm','#aeb5ba',.25,1); mug=mat('mug','#d52e24',.35)
# ---------------------------------------------------------------- helpers
def rbox(P,cx,cy,cz,sx,sy,sz,m,ang=0,axis='z',bev=.1,about=None):
    old=set(P.bm.verts); P.box(cx-sx/2,cy-sy/2,cz-sz/2,cx+sx/2,cy+sy/2,cz+sz/2,m,bev,1); new=[q for q in P.bm.verts if q not in old]
    if ang: a={'x':'X','y':'Z','z':'Y'}[axis]; sg=-1 if axis=='z' else 1; bmesh.ops.rotate(P.bm,cent=v(*(about or (cx,cy,cz))),matrix=Matrix.Rotation(math.radians(ang)*sg,3,a),verts=new)
def turn(P,pts,m,axis,c1,c2,seg=48,a0=0,a1=math.tau,smooth=True):
    """pts: (r,t); turned around a line along x (c1=y, c2=z) or along y (c1=x, c2=z)"""
    full=abs(a1-a0-math.tau)<1e-6; n=seg if full else seg+1; rings=[]
    for r,t in pts: rings.append([P.bm.verts.new(v(t,c1+r*math.cos(a0+(a1-a0)*i/seg),c2+r*math.sin(a0+(a1-a0)*i/seg)) if axis=='x' else v(c1+r*math.cos(a0+(a1-a0)*i/seg),t,c2+r*math.sin(a0+(a1-a0)*i/seg))) for i in range(n)])
    f=[P.bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i])) for a,b in zip(rings,rings[1:]) for i in range(n if full else n-1)]
    P._finish(f,m,smooth); bmesh.ops.recalc_face_normals(P.bm,faces=f)
def plate_hole(P,x,y0,y1,z0,z1,cy,cz,r,m,n=48):
    """Sheet across x with a round hole"""
    f=[]; C=[]; Q=[]
    for i in range(n):
        a=i*math.tau/n+math.pi/4; c,s=math.cos(a),math.sin(a); k=min(((y1-cy) if c>0 else (cy-y0))/max(abs(c),1e-6),((z1-cz) if s>0 else (cz-z0))/max(abs(s),1e-6)); C.append(P.bm.verts.new(v(x,cy+r*c,cz+r*s))); Q.append(P.bm.verts.new(v(x,cy+k*c,cz+k*s)))
    for i in range(n): j=(i+1)%n; f.append(P.bm.faces.new((C[i],C[j],Q[j],Q[i])))
    P._finish(f,m)
def lined(x0,y0,z0,x1,y1,z1,axis,cutside=None,flip=False):
    """Lined sheet metal: skin outside, insulation, dark facing inside. The cut side gets thin red lines."""
    P=Part('lin'); a=[x0,y0,z0]; b=[x1,y1,z1]; i='xyz'.index(axis); t=.7; s1,s2=(shell,faced) if not flip else (faced,shell)
    o1,o2=list(b),list(a); o1[i]=a[i]+t; o2[i]=b[i]-t; P.box(*a,*o1,s1,0); P.box(*o2,*b,s2,0); fa,fb=list(a),list(b); fa[i]+=t; fb[i]-=t; P.box(*fa,*fb,foam,0)
    if cutside:
        j='xyz'.index(cutside[1]); s=cutside[0]=='+'; e=b[j] if s else a[j]
        for w in ((a[i]-.15,a[i]+t+.3),(b[i]-t-.3,b[i]+.15)): q0,q1=list(a),list(b); q0[i],q1[i]=w; q0[j],q1[j]=(e-.6,e+.35) if s else (e-.35,e+.6); P.box(*q0,*q1,cut,0)
    P.done()
CX0,CX1,XD=179,274,227; D=150; CEIL=0; FLOOR=-164; TOP=158; X1=790; CY,CZ,RC=95,75,22
# ---------------------------------------------------------------- building
def building():
    P=Part('slab'); P.box(-18,TOP,0,X1,TOP+13,D,conc,.2)
    for y in (TOP,TOP+13): P.box(-18,y-.5,D-.4,X1,y+.5,D+.6,cut,0)
    for i in range(46): x=random.uniform(-14,X1-4); y=random.uniform(TOP+2,TOP+11); q=random.uniform(.5,1.6); P.box(x,y,D-.2,x+q*1.4,y+q,D+.25,concd,.2,1)
    P.done()
    P=Part('floor'); P.box(-18,FLOOR-13,0,X1,FLOOR-1,D,conc,.2); P.box(0,FLOOR-1,0,X1,FLOOR,D-.4,carpet,0)
    for y in (FLOOR-13,FLOOR-.6): P.box(-18,y-.5,D-.4,X1,y+.5,D+.6,cut,0)
    P.done()
    # back wall with a window; plenum part above the ceiling
    wx0,wx1,wy0,wy1=34,176,-128,-34; P=Part('bwall')
    for a in ((0,FLOOR,wx0,0),(wx1,FLOOR,X1,0),(wx0,FLOOR,wx1,wy0),(wx0,wy1,wx1,0)): P.box(a[0],a[1],-6,a[2],a[3],0,paint,0)
    P.box(0,0,-6,X1,TOP,0,paint2,0); P.box(0,FLOOR,0,X1,FLOOR+7,1,base_,.2)
    for x in range(75,X1,120): P.box(x-.3,2,0,x+.3,TOP,.25,mgray,0)
    P.done(); W=Part('win')
    for a in ((wx0-1,wy0-1,wx1+1,wy0+3),(wx0-1,wy1-3,wx1+1,wy1+1),(wx0-1,wy0+3,wx0+3,wy1-3),(wx1-3,wy0+3,wx1+1,wy1-3),(103,wy0+3,107,wy1-3)): W.box(a[0],a[1],-5.2,a[2],a[3],-.6,alu,0)
    W.box(wx0-5,wy0-4,-1,wx1+5,wy0-1,9,white,.6); W.done()
    g=Part('gls'); g.box(wx0+2,wy0+2,-3.2,wx1-2,wy1-2,-2.8,glass,0); g=g.done(); g.visible_shadow=False
    s=decal('sky',wx0-60,wy0-34,-46,262); s.visible_shadow=False; m=MATS['img_sky'].node_tree; b=next(n for n in m.nodes if n.type=='BSDF_PRINCIPLED'); t=next(n for n in m.nodes if n.type=='TEX_IMAGE'); m.links.new(t.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.0; b.inputs['Base Color'].default_value=(0,0,0,1); [m.links.remove(l) for l in list(m.links) if l.to_socket==b.inputs['Base Color']]
    # left wall, cut: brick, insulation, board
    P=Part('lwall'); P.box(-18,FLOOR-13,0,-9,TOP+13,D-1,concd,0); P.box(-9,FLOOR,0,-2.4,TOP,D,foam,0); P.box(-2.4,FLOOR,0,0,TOP,D,paint,0); h=11.4; n=int((TOP+13-FLOOR+13)/h)
    for i in range(n):
        y=FLOOR-13+i*h
        if i%2: P.box(-17.2,y+.4,D-1,-9.6,y+h-.4,D+.3,brick,.25,1)
        else: P.box(-17.2,y+.4,D-1,-13.6,y+h-.4,D+.3,brick,.25,1); P.box(-12.8,y+.4,D-1,-9.6,y+h-.4,D+.3,brick,.25,1)
    for x in (-18,-9,-.2): P.box(x-.4,FLOOR-13 if x<-10 else FLOOR,D-.4,x+.4,TOP+13 if x<-10 else TOP,D+.6,cut,0)
    P.done()
LX=[-50,25,100,175,250,325,400,475,550,625,700,775]; LZ=[(0,38),(38,113),(113,150)]
def ceiling():
    P=Part('tiles')
    for a,b in zip(LX,LX[1:]):
        for z0,z1 in LZ:
            if (a,z0) in ((475,38),(100,38),(250,38)): continue
            x0,x1=max(a+.8,0),min(b-.8,X1); P.box(x0,.8,z0+(.8 if z0 else 0),x1,4.6,z1-.8,tile,.1)
    P.box(0,1,D-1,X1,4.4,D-.2,tilec,0)
    for x in LX[1:]: P.box(x-.45,.4,0,x+.45,7,D-.6,tbar,0); P.box(x-1.5,-.4,0,x+1.5,.5,D-.6,tbar,0)
    for z in (38,113): P.box(0,.4,z-.45,X1,7,z+.45,tbar,0); P.box(0,-.4,z-1.5,X1,.5,z+1.5,tbar,0)
    for y in (0,4.8): P.box(0,y-.4,D-.4,X1,y+.4,D+.6,cut,0)
    P.done()
    for x in (25,175,325,475,625,700):                       # hanger wires
        wire([(x,6,38),(x,TOP,38)],steel,.22,key='hw')
    P=Part('troffer'); P.box(251.5,4,39.5,323.5,15,111.5,white,.8); P.box(252,-.3,40,323,.2,111,lamp,0); P.done()
    P=Part('grille'); 
    for i in range(13): rbox(P,103+i*5.8,1.2,75.5,.5,6,72,white,32,'z',.1)
    for a in ((101,39.4,174,42),(101,109,174,111.6),(101,39.4,103,111.6),(172,39.4,174,111.6)): P.box(a[0],-.8,a[1],a[2],3.4,a[3],white,.2)
    P.done()
# ---------------------------------------------------------------- main duct, round duct, inlet with flow cross and damper
def mainduct():
    x0,x1,y0,y1=14,92,50,138; P=Part('main'); t=.9
    P.box(x0,y0,0,x0+t,y1,D,galv,0); P.box(x0,y0,0,x1,y0+t,D,galv,0); P.box(x0,y1-t,0,x1,y1,D,galv,0); plate_hole(P,x1,y0,y1,0,D,CY,CZ,RC+4,galv); P.box(x0+.9,y0+.9,.2,x1-.9,y1-.9,.8,deep,0)
    for a in ((x0,y0),(x0,y1)): P.box(a[0]-.4,a[1]-.9,D-.4,x1+.9,a[1]+.9,D+.7,cut,0)
    for x in (x0,x1): P.box(x-.9,y0,D-.4,x+.9,y1,D+.7,cut,0)
    for z in (52,112): 
        for a in ((x0-2.4,y0-2.4,x1+2.4,y0),(x0-2.4,y1,x1+2.4,y1+2.4),(x0-2.4,y0,x0,y1),(x1,y0,x1+2.4,CY-RC-6),(x1,CY+RC+6,x1+2.4,y1)): P.box(a[0],a[1],z-1,a[2],a[3],z+1,galv2,.1)
    turn(P,[(RC+9,x1),(RC+8.4,x1+1),(RC+2,x1+14),(RC,x1+15)],galv,'x',CY,CZ); P.done()
    P=Part('trap'); P.box(x0-9,y0-6,96,x1+9,y0-2.4,100,galv2,.3)
    for x in (x0-6,x1+6): P.cyl(x,98,y0-8,TOP,.9,steel,axis='y',seg=12)
    P.done()
    P=Part('spiral'); P.cyl(CY,CZ,x1+13,CX0-1,RC,galv,axis='x',seg=56)
    for i in range(7): x=x1+20+i*9.2; turn(P,[(RC,x-.9),(RC+.8,x),(RC,x+.9)],galv2,'x',CY,CZ,56)
    turn(P,[(RC,CX0-7),(RC+1.6,CX0-6),(RC+1.6,CX0),(RC,CX0+.6)],galv2,'x',CY,CZ,56); P.done()
def inlet():
    """Inlet of the box, front half removed"""
    P=Part('collar'); h0,h1=math.pi,math.tau
    turn(P,[(RC,CX0),(RC,CX1)],galv,'x',CY,CZ,32,h0,h1); turn(P,[(RC+.8,CX0),(RC+.8,CX1)],galv,'x',CY,CZ,32,h0,h1); turn(P,[(RC-.8,CX0+.4),(RC+1,CX0+.4)],galv2,'x',CY,CZ,32,h0,h1)
    for s in (-1,1): y=CY+s*(RC+.4); P.box(CX0,y-.9,CZ-.6,CX1,y+.9,CZ+.6,cut,0)
    turn(P,[(RC-.9,CX0-.2),(RC+1.4,CX0-.2),(RC+1.4,CX0+.9),(RC-.9,CX0+.9)],cut,'x',CY,CZ,56); P.done()
    # flow cross with sensing holes, hub and two tubes
    P=Part('cross'); x=195
    P.cyl(x,CZ,CY-RC+.4,CY+RC-.4,1.5,alu,axis='y',seg=18); P.cyl(x,CY,CZ-RC+.6,CZ+RC-2,1.5,alu,seg=18); P.cyl(x,CY,CZ-3,CZ+3,3.4,alu,seg=24); P.cyl(CY,CZ,x-5,x+4,2.6,alu,axis='x',seg=20)
    for r in (7,12.5,17.5):
        for s in (-1,1): P.cyl(CY+s*r,CZ,x-1.75,x-1.2,.5,dark,axis='x',seg=10); P.cyl(x-.5,CY+s*r,CZ+1.3,CZ+1.62,.5,dark,seg=10)
    P.cyl(x-2.2,CZ,CY+RC-1,CY+RC+5,1.2,brass,axis='y',seg=14); P.cyl(x+2.6,CZ,CY+RC-1,CY+RC+5,1.2,brass,axis='y',seg=14); P.done()
def blade():
    a=math.radians(90*(1-DMP)); P=Part('dmp'); r=RC-1; n=48; m=3        # 0 = upright, closed
    old=set(P.bm.verts); P.cyl(CY,CZ,XD-.8,XD+.8,r,galv2,axis='x',seg=56); P.cyl(CY,CZ,XD-1.3,XD+1.3,r-1.4,galv,axis='x',seg=56)
    for s in (-1,1): P.box(XD+.9*s-.5,CY-3,CZ-r+2,XD+.9*s+.5,CY+3,CZ+r-2,galv2,.2)
    new=[q for q in P.bm.verts if q not in old]; bmesh.ops.rotate(P.bm,cent=v(XD,CY,CZ),matrix=Matrix.Rotation(math.radians(90*DMP),3,'Y'),verts=new)
    P.cyl(XD,CY,CZ-RC-3,CZ+RC+16,1.6,steel,seg=18); P.done()
    z=CZ+RC+2; P=Part('dact'); P.box(XD-6.5,CY-44,z+1,XD+6.5,CY-13,z+10,slate,1.3,3); P.box(XD-5.4,CY-42.6,z+10,XD+5.4,CY-22,z+10.3,lgray,.2); P.box(XD-3,CY-14,z+3,XD+3,CY+1,z+8,slate,.6); P.cyl(XD,CY,z+2.4,z+9,4.6,black,seg=32); P.box(XD-2,CY-47,z+2,XD+2,CY-44,z+6,black,.3); P.done()
    Q=Part('dcl'); rbox(Q,XD,CY+3.4,z+9.8,2,10,1.2,yellow,-90*DMP+0,'z',.3,about=(XD,CY,z+9.8)); Q.cyl(XD,CY,z+9,z+11.4,1.6,steel,seg=16); Q.done()
def tubes(loose=False):
    x=195; top=CY+RC+5
    wire([(x+2.6,top-3,CZ),(x+2.8,top+5,CZ+3),(x+16,top+13,CZ+22),(x+52,top+13,117),(303,top+4,122),(306,117.5,122.6)],tubew,1.25,key='tw')
    if not loose: wire([(x-2.2,top-3,CZ),(x-2.6,top+7,CZ+4),(x+12,top+18,CZ+24),(x+54,top+18,119),(311,top+8,123),(315,117.5,122.6)],tuber,1.25,key='tr')
    else: wire([(x-14,CY-RC-12,121),(x-12,CY-RC+2,120),(x-4,CY+6,119),(x+10,top+6,118),(x+36,top+18,119),(x+70,top+17,121),(311,top+7,123),(315,117.5,122.6)],tuber,1.25,key='trl')
# ---------------------------------------------------------------- box with lining, coil, controller
BX0,BX1,BY0,BY1,BZ0,BZ1=262,452,50,140,30,116; T=5
def boxu():
    lined(BX0,BY0,BZ0,BX1,BY0+T,BZ1,'y','+z'); lined(BX0,BY1-T,BZ0,BX1,BY1,BZ1,'y','+z',True); lined(BX0,BY0+T,BZ0,BX1,BY1-T,BZ0+T,'z')
    P=Part('ends'); plate_hole(P,BX0,BY0,BY1,BZ0,BZ1,CY,CZ,RC+.8,shell); plate_hole(P,BX0+T,BY0+T,BY1-T,BZ0+T,BZ1,CY,CZ,RC+.8,faced)
    P.box(BX0+.2,BY0+T,BZ1-1.2,BX0+T-.2,BY1-T,BZ1-.2,foam,0)
    for x in (BX0,BX0+T): P.box(x-.45,BY0,BZ1-.5,x+.45,BY1,BZ1+.4,cut,0)
    P.done()
    for a in ((BY0+T,62,BZ0+T,BZ1),(128,BY1-T,BZ0+T,BZ1),(62,128,BZ0+T,40),(62,128,108,BZ1)): lined(BX1-T,a[0],a[2],BX1,a[1],a[3],'x','+z' if a[3]==BZ1 else None,True)
    # the part of the front that stays carries the controller
    P=Part('front'); P.box(290,BY0+T,BZ1-T,358,BY1-T,BZ1-.2,foam,0); P.box(290,BY0-.4,BZ1-.2,358,BY1+.4,BZ1+.8,shell,0)
    for x in (290,358): P.box(x-.7,BY0-.5,BZ1-T,x+.7,BY1+.5,BZ1+1,cut,0)
    for x in (294,354):
        for y in (54,136): P.cyl(x,y,BZ1+.7,BZ1+1.6,1.1,steel,seg=6,smooth=False)
    P.done(); decal('plate',297,54.6,BZ1+.95,54)
    P=Part('hang')
    for x in (271,443):
        for z in (BZ0+4,BZ1-6): P.box(x-5,BY1,z-4,x+5,BY1+1.4,z+4,galv2,.2); P.cyl(x,z,BY1,TOP,.9,steel,axis='y',seg=12); P.cyl(x,z,BY1+1.4,BY1+3.4,1.8,steel,axis='y',seg=6,smooth=False)
    P.done()
def coil():
    x0,x1,y0,y1,z0,z1=396,424,59,131,37,107; P=Part('coil')
    for z in (z0-1,z1): P.box(x0-1,y0-3,z,x1+1,y1+3,z+1.4,galv,.1)
    for y in (y0-3.1,y1+.1): P.box(x0-1.3,y,z0-1.3,x1+1.3,y+3,z1+1.8,galv,.2)
    n=52; st=(z1-z0)/n
    for i in range(n): P.box(x0,y0,z0+i*st+.36,x1,y1,z0+i*st+.94,finh,0)
    P.done(); ty=8.6; U=Part('ub'); q=[[],[]]
    for r in (0,1):
        cx=x0+(r+.5)*(x1-x0)/2
        for k in range(8):
            cy=y0+4+k*ty+(ty/2 if r else 0)
            if cy<y1-2: U.cyl(cx,cy,z1+1.2,z1+2.2,2,copper,seg=14); q[r].append((cx,cy))
    U.done()
    for r in (0,1):
        for i in range(r%2,len(q[r])-1,2): (ax,ay),(bx,by)=q[r][i],q[r][i+1]; wire([(ax,ay,z1+1),(ax,ay+.4,z1+4.6),((ax+bx)/2,(ay+by)/2,z1+7.2),(bx,by-.4,z1+4.6),(bx,by,z1+1)],copper,1.55,key='u')
    H=Part('hdr')
    for x,a,b in ((403,63,126),(417,63,126)): H.cyl(x,117,a,b,3.1,copper,axis='y',seg=26); H.cyl(x,117,a-.8,a,2.7,copper,axis='y',seg=26); H.cyl(x,117,b,b+.8,2.7,copper,axis='y',seg=26)
    H.done()
def pipes():
    zf=130; wire([(403,70,117),(403,70,123),(402,70,127.6),(398,70,zf),(389,70,zf),(384.6,71,zf),(383,75,zf),(383,82,zf),(383,TOP,zf)],copper,3,key='hws'); wire([(417,118,117),(417,118,122),(417,119,127.6),(417,123.6,zf),(417,130,zf),(417,TOP,zf)],copper,3,key='hwr')
    for n,x in (('hws',383),('hwr',417)): o=decal(n,0,0,0,17); o.rotation_euler=(0,math.radians(90),0); o.location=v(x+2.7,124 if n=='hws' else 129,zf+3.3)
    x,y,z,r,big=383,98,zf,3,.95; P=Part('vlv'); P.cyl(x,z,y-10,y-6.6,r+2.2,brass,axis='y',seg=8,smooth=False); P.cyl(x,z,y+6.6,y+10,r+2.2,brass,axis='y',seg=8,smooth=False); P.cyl(x,z,y-7.6,y+7.6,r+1.4,brass,axis='y',seg=28); P.cyl(x,y,z,z+r+7,2.6,brass,seg=18); P.done()
    w=9.5*big; zz=z+r+5; A=Part('act'); A.box(x-w,y-w*.85,zz,x+w,y+w*1.35,zz+12*big,slate,1.6,3); A.done(); s=15*big; decal('act',x-s/2,y-s/2+1.2*big,zz+12*big+.15,s); SPOT['dialh']=(x,y+1.2*big,zz+12*big+.4,5*big)
def controller():
    x0,y0=303,76; P=Part('ctl'); P.box(x0,y0,BZ1,x0+42,y0+44,BZ1+9,lgray,1,3); P.box(x0+2,y0+43,BZ1+1.6,x0+40,y0+47,BZ1+7,green,.3); P.box(x0+2,y0-3,BZ1+1.6,x0+40,y0+1,BZ1+7,green,.3)
    for i in range(9): P.cyl(x0+5+i*4,BZ1+4.4,y0+46.9,y0+47.2,1,steel,axis='y',seg=10)
    P.done(); o=decal('vctl',x0+.8,y0+.6,BZ1+9.15,40.4); o.scale.z=.88 if 0 else 1
    B=Part('ports')
    for x in (306,315): B.cyl(x,122.6,116,120,1.6,brass,axis='y',seg=14); B.box(x-2.4,y0+36,BZ1+3,x+2.4,y0+41,BZ1+9.8,black,.4)
    B.done(); SPOT['led']=(x0+16.5,y0+13.8,BZ1+9.3)
    # cables: damper, valve, discharge sensor, room
    wire([(XD,CY-47,102),(XD+2,CY-54,104),(XD+22,36,112),(308,60,122),(311,72.6,121)],black,.95,key='c1'); wire([(383-7,89,140),(374,78,140),(360,66,130),(340,62,122),(335,72.6,121)],black,.95,key='c2')
# ---------------------------------------------------------------- discharge duct, flexible duct, diffuser
DX,DZ=512,75
def discharge():
    x0,x1,y0,y1,z0,z1=BX1,545,62,128,40,108; t=.9; P=Part('dis'); P.box(x0,y0,z0,x1,y1,z0+t,galv,0); P.box(x0,y1-t,z0,x1,y1,z1,galv,0); P.box(x1-t,y0,z0,x1,y1,z1,galv,0)
    for a in ((x0,z0,DX-19,z1),(DX+19,z0,x1,z1),(DX-19,z0,DX+19,DZ-19),(DX-19,DZ+19,DX+19,z1)): P.box(a[0],y0,a[1],a[2],y0+t,a[3],galv,0)
    for y in (y0,y1): P.box(x0,y-.9,z1-.4,x1+.5,y+.9,z1+.7,cut,0)
    P.box(x1-1.3,y0,z1-.4,x1+.5,y1,z1+.7,cut,0)
    for a in ((x0,y0-2.4,x0+2,y0),(x0,y1,x0+2,y1+2.4)): P.box(a[0],a[1],z0-2.4,a[2],a[3],z1+2.4,galv2,.1)
    turn(P,[(18.6,y0+1),(18.6,y0-7)],galv2,'y',DX,DZ,40); P.done()
    F=Part('flex'); pts=[]; n=11
    for i in range(n*2+1): pts.append((20.6 if i%2 else 18.4,y0-4-i*(42/(n*2))))
    turn(F,pts,foil,'y',DX,DZ,48); turn(F,[(18.8,17.5),(20.6,16.8),(20.6,14.6),(18.8,14)],mgray,'y',DX,DZ,40); F.done()
    G=Part('diff'); hw=36.4; f=[]; c=[]; q=[]; n=48
    for i in range(n): a=i*math.tau/n+math.pi/4; ca,sa=math.cos(a),math.sin(a); k=hw/max(abs(ca),abs(sa)); c.append(G.bm.verts.new(v(DX+18.4*ca,14,DZ+.5+18.4*sa))); q.append(G.bm.verts.new(v(DX+.5+k*ca,4,DZ+.5+k*sa)))
    for i in range(n): j=(i+1)%n; f.append(G.bm.faces.new((c[i],c[j],q[j],q[i])))
    G._finish(f,white); G.cyl(DX,DZ+.5,13.6,18,18.3,white,axis='y',seg=40)
    for w,y in ((36,-1),(27,-3.4),(18,-5.8),(9,-8)):
        for s in (-1,1): rbox(G,DX+.5+s*w,y+2.6,DZ+.5,.7,7,2*w+4,white,s*42,'z',0); rbox(G,DX+.5,y+2.6,DZ+.5+s*w,2*w+4,7,.7,white,s*42,'x',0)
    G.box(DX-6.5,-9.4,DZ-6.5,DX+7.5,-8.6,DZ+7.5,white,.1); G.done()
    # discharge air sensor
    P=Part('prb'); P.box(464,y1,70,474,y1+9,80,white,1.2,3); P.cyl(469,75,y1-34,y1-1,.95,shaftm,axis='y',seg=16); P.done(); wire([(464,y1+5,75),(456,y1+9,80),(440,y1+17,110),(400,y1+17,121),(350,130,122),(327,125,121)],black,.8,key='c3'); SPOT['dat']=(469,y1-28,75)
# ---------------------------------------------------------------- room
def room():
    fy=FLOOR; P=Part('desk'); P.box(196,fy+50,8,346,fy+54,66,wood,.6)
    for x in (199,339): P.box(x,fy,12,x+4,fy+50,62,woodd,.3)
    P.box(203,fy+22,10,339,fy+50,12,woodd,.2); P.done()
    P=Part('mon'); P.box(234,fy+67,24,290,fy+101,27,plastic,.8,3); P.box(258,fy+56,20,266,fy+74,23,plastic,.4); P.box(248,fy+54,14,276,fy+55.4,34,plastic,.4); P.done(); decal('screen',235.4,fy+68.4,27.1,53.2)
    P=Part('kb'); P.box(242,fy+54,44,282,fy+55.6,57,plastic,.5); P.box(288,fy+54,47,293,fy+56,56,plastic,.9)
    for r in range(4):
        for k in range(12): P.box(243.4+k*3.2,fy+55.4,45.2+r*2.9,246+k*3.2,fy+56.2,47.4+r*2.9,slate,.1)
    P.done(); P=Part('mug'); P.cyl(318,42,fy+54,fy+63,3.8,mug,axis='y',seg=28); P.cyl(318,42,fy+62.6,fy+63.1,3.2,soil,axis='y',seg=24); P.done(); wire([(321.5,fy+61,42),(325,fy+60,42),(325,fy+57,42),(321.5,fy+56,42)],mug,.7,key='mg')
    P=Part('papers'); rbox(P,216,fy+54.5,40,16,.8,21,white,9,'y',.05); rbox(P,215,fy+55.3,41,16,.6,21,white,-4,'y',.05); P.done()
    # chair
    cx,cz=262,104; P=Part('chair'); P.box(cx-17,fy+30,cz-16,cx+17,fy+35,cz+16,fabric,2.2,3); P.cyl(cx,cz,fy+7,fy+30,1.8,steel,axis='y',seg=18); P.cyl(cx,cz,fy+7,fy+17,2.8,plastic,axis='y',seg=18)
    for i in range(5):
        a=i*72+20; rbox(P,cx+9,fy+6,cz,18,2.2,3,plastic,a,'y',.4,about=(cx,fy+6,cz)); r=math.radians(a); P.cyl(cx+17.4*math.cos(r),fy+2.4,cz-17.4*math.sin(r)-1.4,cz-17.4*math.sin(r)+1.4,2.4,plastic,seg=18)
    rbox(P,cx,fy+59,cz+18,32,38,3.6,fabric,-7,'x',1.4); P.box(cx-3,fy+31,cz+14,cx+3,fy+44,cz+18,plastic,.5)
    for s in (-1,1): P.box(cx+s*18-1.4,fy+32,cz-4,cx+s*18+1.4,fy+46,cz,plastic,.4); P.box(cx+s*18-2.4,fy+46,cz-11,cx+s*18+2.4,fy+48.4,cz+9,plastic,.7)
    P.done()
    # plant
    P=Part('pot'); px,pz=26,60; turn(P,[(.1,fy+.4),(9.5,fy+.4),(12.5,fy+26),(11,fy+26),(10.6,fy+23)],pot,'y',px,pz,36); P.cyl(px,pz,fy+22,fy+23.4,10.8,soil,axis='y',seg=30); P.done(); random.seed(11)
    L=Part('leaves')
    for i in range(30):
        a=random.uniform(0,math.tau); up=random.uniform(26,62); out=random.uniform(9,24); w=random.uniform(2.6,4.4); n=7; A=[]; B=[]; side=(-math.sin(a),math.cos(a))
        for k in range(n+1): t=k/n; r=out*t**1.5; h=fy+22+up*(1-(1-t)**1.7)-9*t**3; ww=w*math.sin(math.pi*min(1,.12+t*.88))**.8*(1 if k<n else 0); A.append(L.bm.verts.new(v(px+r*math.cos(a)+side[0]*ww,h,pz+r*math.sin(a)+side[1]*ww))); B.append(L.bm.verts.new(v(px+r*math.cos(a)-side[0]*ww,h,pz+r*math.sin(a)-side[1]*ww)))
        f=[L.bm.faces.new((A[k],A[k+1],B[k+1],B[k])) for k in range(n)]; L._finish(f,leaf if i%3 else leaf2,True)
    L.done(); random.seed(7)
    P=Part('post'); P.box(520,-80,0,588,-32,1.6,plastic,.3); P.done(); decal('poster',522,-78,1.75,64)
    # low cabinet with books
    P=Part('cab'); P.box(496,fy+3,3,604,fy+58,42,white,.6); P.box(499,fy,6,601,fy+3,40,base_,0)
    for x in (499,551): P.box(x,fy+6,42,x+50,fy+55,43,lgray,.4); P.box(x+20,fy+47,43,x+30,fy+48.4,44.6,steel,.3)
    x=506; col=['#b3271f','#1d5fae','#e0a21c','#2f8a4a','#5b4a86','#33434f','#c9601f']
    for i in range(11): w=random.uniform(3,5.6); h=random.uniform(16,23); P.box(x,fy+58,12,x+w-.4,fy+58+h,30,mat('bk%d'%(i%7),col[i%7],.6),.3); x+=w
    P.done()
    # room sensor, much larger than in real life
    P=Part('stat'); sx,sy=404,-92; P.box(sx,sy,0,sx+32,sy+43.4,6,white,1.8,3); P.done(); decal('stat',sx,sy,6.15,32); SPOT['stat']=(sx+16,sy+29.6,6.4); wire([(sx+16,sy+43,1),(sx+16,-2,1)],mgray,.7,key='cs')
    # occupancy sensor
    P=Part('occ'); P.cyl(372,132,-3.4,0,8,white,axis='y',seg=36); turn(P,[(6.4,-3.2),(6,-6),(4.4,-8.6),(1.8,-10),(.05,-10.3)],lgray,'y',372,132,32); P.done()
def copier():
    fy=FLOOR; P=Part('copier'); P.box(388,fy+4,10,450,fy+52,48,lgray,1.4,3); P.box(388,fy+52,10,450,fy+58,48,white,1.2,3); P.box(392,fy+58,12,446,fy+62,46,plastic,1,3); P.box(394,fy+38,48,436,fy+48,50.4,plastic,.4)
    for y in (8,23): P.box(391,fy+y,48,447,fy+y+13,49.2,white,.5); P.box(412,fy+y+9,49.2,426,fy+y+10.4,50.4,mgray,.3)
    P.box(396,fy+39.4,49.6,434,fy+40.6,60,white,.1); P.done(); o=decal('copier',0,0,0,40); o.rotation_euler=(math.radians(-58),0,0); o.location=v(400,fy+53.6,56.5); Q=Part('cpp'); rbox(Q,420,fy+56,50,44,2.4,20,lgray,32,'x',.5); Q.done()
    for x in (392,446): W=Part('cw'); W.cyl(x,fy+2,40,43,2,plastic,seg=16); W.done()
# ---------------------------------------------------------------- build
building(); ceiling(); mainduct(); inlet(); blade(); tubes('loose' in args); boxu(); coil(); pipes(); controller(); discharge(); room()
if 'copier' in args: copier()
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.95))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-160,560,980),(280,40,60),420,float(args.get('key',46000)),'#fff6ea'); area((900,260,960),(320,20,40),520,float(args.get('fill',26000)),'#f1f6fb'); area((280,-60,1100),(280,-40,40),700,12000); area((330,110,700),(320,95,70),300,5200)
if 'sun' in args:
    l=bpy.data.lights.new('sun','SUN'); l.energy=float(args.get('sun',9)); l.angle=.02; l.color=lin('#ffe2b0')[:3]; s=bpy.data.objects.new('sun',l); sc.collection.objects.link(s); s.location=v(100,200,-300); s.rotation_euler=(v(200,-172,96)-v(96,-60,-10)).to_track_quat('-Z','Y').to_euler()
YAW,PITCH,DIST=float(args.get('yaw',21)),float(args.get('pitch',8)),2300; TX,TY,TZ=292,-8,70
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=math.radians(YAW),math.radians(PITCH)
o.location=v(TX+DIST*math.sin(a)*math.cos(b),TY+DIST*math.sin(b),TZ+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX,TY,TZ)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',456)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',672)); c.shift_x=float(args.get('sx',0)); c.shift_y=float(args.get('sy',-.012)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def around(pts,pad=2):
    q=[proj(p) for p in pts]; k=PX/FW; x=[a for a,_ in q]; y=[b for _,b in q]; return [math.floor((min(x)-pad)*k)/k,math.floor((min(y)-pad)*k)/k,math.ceil((max(x)+pad)*k)/k,math.ceil((max(y)+pad)*k)/k]
def corners(x0,y0,z0,x1,y1,z1): return [(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
AREAS={'dmp':around(corners(XD-22,CY-RC-2,54,XD+22,CY+RC+1.5,96)+corners(XD-7.5,CY-48,96,XD+7.5,CY+9,112),1),'loose':around(corners(178,CY-RC-16,100,200,CY+RC+20,124)+corners(196,CY+RC+4,98,320,CY+RC+24,126),1),'copier':around(corners(384,FLOOR-1,6,456,FLOOR+66,50)+corners(390,FLOOR+30,50,440,FLOOR+60,62)),'sun':around(corners(0,FLOOR,0,340,FLOOR+2,D-2)+corners(28,-136,0,182,-30,9),0)}
def matrix():
    mi=o.matrix_world.inverted(); k=FW*c.lens/36
    def cam(p): return mi@v(*p)
    z=cam((0,0,0)); d=[cam(e)-z for e in ((1,0,0),(0,1,0),(0,0,1))]; w=[-d[0].z,-d[1].z,-d[2].z,-z.z]; ox=FW/2-FW*c.shift_x; oy=FH/2+FW*c.shift_y
    mx=[k*q.x+ox*(-q.z) for q in (*d,z)]; my=[-k*q.y+oy*(-q.z) for q in (*d,z)]; s=w[3]; return [[round(q/s,9) for q in row] for row in (mx,my,w)]
if __name__=='__main__':
    json.dump({'M':matrix(),'spot3':{k:[round(q,2) for q in p] for k,p in SPOT.items()},'areas':AREAS,'frame':[FW,FH]},open(HERE+'out/scene.json','w')); import time
    if 'area' in args: border(AREAS[args['area']])
    if 'crop' in args: border([float(z) for z in args['crop'].split(',')])
    if 'seq' in args:
        border(AREAS['dmp']); n=int(args.get('n',19))
        for k in range(n):
            t=time.time()
            for ob in [q for q in bpy.data.objects if q.name.split('.')[0] in ('dmp','dact','dcl')]: bpy.data.objects.remove(ob)
            DMP=k/(n-1); blade(); r.filepath=HERE+'seq/dmp%02d.png'%k; bpy.ops.render.render(write_still=True); print('DONE dmp',k,round(time.time()-t,1),flush=True)
        raise SystemExit
    r.filepath=HERE+OUT; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')

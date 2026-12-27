# Builds and renders the hot water plant, cut open. Own design; no real product is copied.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kit; from kit import *
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png')
random.seed(7); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
SPOT={}
# ---------------------------------------------------------------- materials
cut=mat('cut','#cf2f26',.5); galv=mat('galv','#b9c0c5',.36,.85,bump=.06,bscale=26); galv2=mat('galv2','#9ea6ac',.4,.8,bump=.05,bscale=26); alu=mat('alu','#d3d8db',.3,.9); steel=mat('steel','#b4babf',.28,1); dark=mat('dark','#0b0c0d',.9); black=mat('black','#1a1c1e',.5)
shell=mat('shell','#c9ced1',.42,bump=.04,bscale=200); foam=mat('foam','#e3c065',.9,bump=.5,bscale=90); faced=mat('faced','#a3abb0',.95,bump=.3,bscale=240)
copper=mat('copper','#c9784a',.26,1); brass=mat('brass','#c9a35c',.3,1); finh=mat('finh','#cdd2d5',.34,.8); conc=mat('conc','#bdb9b1',.9,bump=.3,bscale=60); concd=mat('concd','#a9a59d',.95,bump=.5,bscale=40)
white=mat('white','#eceeed',.4); lgray=mat('lgray','#d6dadc',.42); mgray=mat('mgray','#8d959b',.5); slate=mat('slate','#3d4854',.45); red=mat('red','#d2322a',.4); yellow=mat('yellow','#e8b923',.45); green=mat('green','#2f8f55',.5)
paint=mat('paint','#e3e6e4',.85); floorm=mat('floorm','#8a949a',.45,bump=.05,bscale=80,coat=.25); base_=mat('base_','#5d666d',.6); brick=mat('brick','#b5583c',.85,bump=.4,bscale=70); roofm=mat('roofm','#767d82',.95,bump=.5,bscale=160); pad=mat('pad','#cfcbc2',.85,bump=.3,bscale=70)
chil=mat('chil','#6f8796',.38,.1,coat=.3); child=mat('child','#50646f',.42,.1); inside=mat('inside','#26323a',.75); insidec=mat('insidec','#33292a',.75); motorm=mat('motorm','#3f6f8f',.4,.1,coat=.2); cast=mat('cast','#4b5a63',.5,.2)
chws=mat('chws','#1f5c9c',.4,coat=.3); chwr=mat('chwr','#5c9ad0',.4,coat=.3); cws=mat('cws','#23763f',.4,coat=.3); cwr=mat('cwr','#4fae6c',.4,coat=.3); pinc=mat('pinc','#152c40',.6); ping=mat('ping','#12291b',.6)
twr=mat('twr','#cfd6d8',.5,.25,bump=.05,bscale=40); twri=mat('twri','#9aa5aa',.7); fill=mat('fill','#8fa0a8',.7); fill2=mat('fill2','#6b7c85',.8); elim=mat('elim','#4a5a63',.8); basinm=mat('basinm','#3c5a66',.5); blade=mat('blade','#e3e7e9',.35); lamp=mat('lamp','#fffaf0',.4,emit=2.6); shaftm=mat('shaftm','#aeb5ba',.25,1); plastic=mat('plastic','#23282d',.45)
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
def arc(c,half): return math.radians(c+half),math.radians(c-half+360)
def openpipe(axis,t0,t1,c1,c2,r,m,inner,half=60,w=1.5,center=None):
    """Pipe along x (c1=y, c2=z) or y (c1=x, c2=z) with its front cut open; thin red lines on the cut"""
    c=center if center is not None else (80 if axis=='x' else 70); a0,a1=arc(c,half); P=Part('op'); n=40
    turn(P,[(r,t0),(r,t1)],m,axis,c1,c2,n,a0,a1); turn(P,[(r-w,t1),(r-w,t0)],inner,axis,c1,c2,n,a0,a1)
    for t in (t0,t1): turn(P,[(r-w,t),(r,t)],m,axis,c1,c2,n,a0,a1,False)
    for a in (a0,a1):
        q,s=(r-w/2)*math.cos(a),(r-w/2)*math.sin(a); d=w/2+.35
        if axis=='x': P.box(t0,c1+q-d,c2+s-d,t1,c1+q+d,c2+s+d,cut,0)
        else: P.box(c1+q-d,t0,c2+s-d,c1+q+d,t1,c2+s+d,cut,0)
    P.done()
def pipe(axis,t0,t1,c1,c2,r,m): P=Part('pp'); P.cyl(c1,c2,t0,t1,r,m,axis=axis,seg=40); P.done()
def elbow(x,y,z,r,m,dx,dy,R=None):
    """Quarter bend in the picture plane. x,y is the corner; the arms leave toward dx and dy"""
    R=R or r*1.5; P=Part('elb'); cx,cy=x+dx*R,y+dy*R; n,k=14,28; rings=[]
    for i in range(n+1):
        a=i/n*math.pi/2; ux,uy=-dx*math.cos(a),-dy*math.sin(a); rings.append([P.bm.verts.new(v(cx+ux*(R+r*math.cos(b)),cy+uy*(R+r*math.cos(b)),z+r*math.sin(b))) for b in (j*math.tau/k for j in range(k))])
    f=[P.bm.faces.new((a[j],a[(j+1)%k],b[(j+1)%k],b[j])) for a,b in zip(rings,rings[1:]) for j in range(k)]; P._finish(f,m,True); bmesh.ops.recalc_face_normals(P.bm,faces=f); P.done(); return R
def flange(axis,t,c1,c2,r,m=mgray,w=2.6,bolts=8):
    P=Part('fl'); P.cyl(c1,c2,t-w,t-.25,r+3.4,m,axis=axis,seg=40); P.cyl(c1,c2,t+.25,t+w,r+3.4,m,axis=axis,seg=40)
    for i in range(bolts):
        a=(i+.5)*math.tau/bolts; p,q=c1+(r+1.9)*math.cos(a),c2+(r+1.9)*math.sin(a); P.cyl(p,q,t-w-1.1,t+w+1.1,.95,steel,axis=axis,seg=6,smooth=False)
    P.done()
def hanger(x,y,z,r,top=0): P=Part('hg'); P.cyl(x,z,y+r,top,.7,steel,axis='y',seg=10); turn(P,[(r+.2,x-1.6),(r+1.2,x-1.6),(r+1.2,x+1.6),(r+.2,x+1.6)],steel,'x',y,z,36); P.done()
def sensor(x,y,z,dx=0,dy=1,L=11):
    """Temperature sensor in a well, with its head"""
    P=Part('sns')
    if dy: P.cyl(x,z,min(y,y+dy*L),max(y,y+dy*L),1.5,brass,axis='y',seg=14); P.box(x-4.4,y+dy*L-(0 if dy>0 else 8),z-4,x+4.4,y+dy*L+(8 if dy>0 else 0),z+4,white,1,3)
    else: P.cyl(y,z,min(x,x+dx*L),max(x,x+dx*L),1.5,brass,axis='x',seg=14); P.box(x+dx*L-(0 if dx>0 else 8),y-4.4,z-4,x+dx*L+(8 if dx>0 else 0),y+4.4,z+4,white,1,3)
    P.done()

F=-190; R0=12; D=150; X1=764; PR=8.4; Z=88; ZR=44; EY=-150; e_=PR*1.5; WX=318; TOP=R0+134
hws=mat('hws','#b93429',.4,coat=.3); hwr=mat('hwr','#2f6db0',.4,coat=.3); pinh=mat('pinh','#2a1411',.6); pinr=mat('pinr','#142235',.6); gasm=mat('gasm','#e2b21c',.42,coat=.2); pvc=mat('pvc','#eef0ef',.35); stain=mat('stain','#c3c8cb',.26,1); drum=mat('drum','#5b5350',.5,.6); body_=mat('body_','#dde1e3',.36,coat=.35); bodyd=mat('bodyd','#30373d',.45); mesh_=mat('mesh_','#8f8a84',.6,.7); pan=mat('pan','#3a4248',.45,.3)
wood=mat('wood','#b98a5b',.5,bump=.08,bscale=20); floorr=mat('floorr','#b9986f',.5,bump=.06,bscale=24,coat=.15); pot=mat('pot','#dfe2e2',.4); soil=mat('soil','#4a3527',.95); leaf=mat('leaf','#3f8a4c',.6); leaf2=mat('leaf2','#2f7340',.6); radm=mat('radm','#eef0ef',.32,coat=.3); stone=mat('stone','#d9d3c5',.9,bump=.8,bscale=160); clear=mat('clear','#e6f1f4',.1,alpha=.28); snowm=mat('snowm','#f4f8fc',.85,bump=.35,bscale=30); glass=mat('glass','#ffffff',.05,alpha=.1); roomw=mat('roomw','#dfe3e4',.88); rug=mat('rug','#8c3a34',1,bump=.7,bscale=240)
def grain(P,x0,x1,y0,y1,z,n):
    for i in range(n): x=random.uniform(x0,x1-4); y=random.uniform(y0+1.6,y1-1.6); q=random.uniform(.5,1.5); P.box(x,y,z-.2,x+q*1.4,y+q,z+.25,concd,.2,1)
def redline(P,x0,y0,x1,y1,z=D): P.box(x0-.4,y0-.4,z-.4,x1+.4,y1+.4,z+.6,cut,0)
# ---------------------------------------------------------------- building
WIN=(102,R0+56,226,R0+114)
def building():
    P=Part('floor'); P.box(-16,F-13,0,X1,F-1,D,conc,.2); P.box(0,F-1,0,X1,F,D-.4,floorm,0); redline(P,-16,F-13,X1,F-13); redline(P,-16,F-.6,X1,F-.6); grain(P,-14,X1,F-13,F-1,D,46); P.done()
    P=Part('slab'); P.box(0,0,0,X1,R0-1,D,conc,.2); P.box(0,R0-1,0,WX,R0,D-.4,floorr,0); P.box(WX+12,R0-1,0,X1,R0,D-.3,roofm,0); redline(P,0,0,X1,0); redline(P,0,R0-.4,X1,R0-.4); grain(P,2,X1,0,R0-2,D,46); P.done()
    P=Part('bwall'); P.box(0,F,-6,X1,0,0,paint,0); P.box(0,F,0,X1,F+6,1,base_,.2)
    for x in range(126,X1,126): P.box(x-.3,F+6,0,x+.3,0,.22,mgray,0)
    x0,y0,x1,y1=WIN; P.box(0,R0,-6,x0,TOP,0,roomw,0); P.box(x1,R0,-6,WX,TOP,0,roomw,0); P.box(x0,R0,-6,x1,y0,0,roomw,0); P.box(x0,y1,-6,x1,TOP,0,roomw,0); P.box(0,R0,0,WX,R0+6,1.2,white,.3); P.done()
    P=Part('lwall')
    P.box(-16,F,0,-9,TOP+12,D-1,concd,0); P.box(-9,F,0,-3,TOP,D,foam,0); P.box(-3,F,0,0,TOP,D,paint,0); h=11.4; n=int((TOP+12-F)/h)
    for i in range(n):
        y=F+i*h
        if i%2: P.box(-15.6,y+.4,D-1,-9.6,y+h-.4,D+.3,brick,.25,1)
        else: P.box(-15.6,y+.4,D-1,-13.2,y+h-.4,D+.3,brick,.25,1); P.box(-12.4,y+.4,D-1,-9.6,y+h-.4,D+.3,brick,.25,1)
    for x in (-16,-9,-.2): redline(P,x,F,x,TOP)
    P.done(); P=Part('rwall')     # the wall of the room toward the roof
    P.box(WX,R0,0,WX+3,TOP,D,roomw,0); P.box(WX+3,R0,0,WX+8,TOP,D,foam,0); P.box(WX+8,R0,0,WX+12,TOP,D-.5,brick,0)
    for i in range(1,int((TOP-R0)/7.6)): P.box(WX+11.6,R0+i*7.6,0,WX+12.15,R0+i*7.6+.7,D-.5,concd,0)
    for i in range(int((TOP-R0)/7.6)):
        for k in range(8): P.box(WX+11.6,R0+i*7.6,k*19+(9 if i%2 else 0),WX+12.15,R0+i*7.6+7.6,k*19+(9 if i%2 else 0)+.7,concd,0)
    for x in (WX,WX+8,WX+12): redline(P,x,R0,x,TOP)
    P.done(); P=Part('top'); P.box(-16,TOP,0,WX+12,TOP+10,D,conc,.2); P.box(-18,TOP+10,-2,WX+14,TOP+12.4,D+1,alu,.3); redline(P,-16,TOP,WX+12,TOP); redline(P,-16,TOP+10,WX+12,TOP+10); P.done()
    P=Part('lampr'); P.box(110,TOP-5,50,210,TOP-1,66,white,.8); P.box(112,TOP-5.6,52,208,TOP-5,64,lamp,0); P.done()
    for x0 in (120,500):
        P=Part('lampb'); P.box(x0,-7,14,x0+96,-3.4,24,white,.6); P.box(x0+2,-8.2,15,x0+94,-7,23,lamp,.4); P.done()
    W=Part('win'); x0,y0,x1,y1=WIN; m=(x0+x1)/2
    for a in ((x0-1,y0-1,x1+1,y0+3),(x0-1,y1-3,x1+1,y1+1),(x0-1,y0+3,x0+3,y1-3),(x1-3,y0+3,x1+1,y1-3),(m-2,y0+3,m+2,y1-3)): W.box(a[0],a[1],-5.2,a[2],a[3],-.6,alu,0)
    W.box(x0-6,y0-4,-1,x1+6,y0-1,11,white,.6); W.done(); g=Part('gls'); g.box(x0+2,y0+2,-3.2,x1-2,y1-2,-2.8,glass,0); g=g.done(); g.visible_shadow=False; SPOT['win']=(x0+3,y0+3,-2.6,x1-3,y1-3)
    s=decal('sky',x0-6,y0-4,-14,140); s.visible_shadow=False; mm=MATS['img_sky'].node_tree; b=next(n for n in mm.nodes if n.type=='BSDF_PRINCIPLED'); t=next(n for n in mm.nodes if n.type=='TEX_IMAGE'); mm.links.new(t.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.55
# ---------------------------------------------------------------- the room: radiator, valve, room sensor
def room():
    P=Part('rad'); x0,x1=106,218; n=12; w=(x1-x0)/n
    for i in range(n):
        x=x0+(i+.5)*w
        for z in (13,22): P.cyl(x,z,R0+12,R0+47,3.1,radm,axis='y',seg=18)
        for y in (R0+13.5,R0+45.5): P.box(x-4.3,y-3.2,9,x+4.3,y+3.2,26,radm,2.4,3)
    for x in (x0+w*.5,x1-w*.5): P.box(x-2.4,R0,12,x+2.4,R0+11,23,radm,.6)
    P.done(); SPOT['rad']=(x0,R0+10,26.2,x1,R0+49)
    P=Part('rpipe'); P.cyl(88,17.5,R0-.5,R0+45.5,2.6,hws,axis='y',seg=20); P.cyl(R0+45.5,17.5,86,x0+2,2.6,hws,axis='x',seg=20); P.cyl(232,17.5,R0-.5,R0+13.5,2.6,hwr,axis='y',seg=20); P.cyl(R0+13.5,17.5,x1-2,234,2.6,hwr,axis='x',seg=20)
    for x in (88,232): P.cyl(x,17.5,R0,R0+1.6,5.4,alu,axis='y',seg=24)
    P.cyl(88,17.5,R0+20,R0+30,4.4,brass,axis='y',seg=8,smooth=False); P.cyl(88,R0+25,20,27,2,brass,seg=14); P.box(78,R0+16,26,98,R0+35,38,slate,1.6,3); P.done(); decal('act',80.5,R0+18,38.2,15); SPOT['dialv']=(88,R0+25.5,38.5)
    P=Part('dpb'); P.box(240,R0+22,0,258,R0+42,12,white,1.4,3); P.done(); SPOT['dp']=(241.5,R0+25,12.3,256.5,R0+39); wire([(244,R0+22,6),(244,R0+12,8),(240,R0+8,14),(233,R0+8,17)],copper,1,key='dp'); wire([(254,R0+22,6),(254,R0+5,7),(246,R0+3,30),(180,R0+3,31),(106,R0+3,31),(92,R0+8,22),(89,R0+10,19)],copper,1,key='dp')
    P=Part('stat'); P.box(58,R0+64,0,88,R0+104.7,6,white,1.8,3); P.done(); decal('stat',58,R0+64,6.15,30); SPOT['stat']=(73,R0+91.7,6.4)
    P=Part('post'); P.box(6,R0+70,0,48,R0+99.6,1.6,bodyd,.3); P.done(); decal('poster',7.4,R0+71.4,1.75,39.2)
    P=Part('pot'); px,pz=20,46; fy=R0; turn(P,[(.1,fy+.4),(9.5,fy+.4),(12.5,fy+26),(11,fy+26),(10.6,fy+23)],pot,'y',px,pz,36); P.cyl(px,pz,fy+22,fy+23.4,10.8,soil,axis='y',seg=30); P.done(); random.seed(11); L=Part('leaves')
    for i in range(30):
        a=random.uniform(0,math.tau); up=random.uniform(22,50); out=random.uniform(9,20); w=random.uniform(2.6,4.4); n=7; A=[]; B=[]; side=(-math.sin(a),math.cos(a))
        for k in range(n+1): t=k/n; r=out*t**1.5; h=fy+22+up*(1-(1-t)**1.7)-9*t**3; ww=w*math.sin(math.pi*min(1,.12+t*.88))**.8*(1 if k<n else 0); A.append(L.bm.verts.new(v(px+r*math.cos(a)+side[0]*ww,h,pz+r*math.sin(a)+side[1]*ww))); B.append(L.bm.verts.new(v(px+r*math.cos(a)-side[0]*ww,h,pz+r*math.sin(a)-side[1]*ww)))
        f=[L.bm.faces.new((A[k],A[k+1],B[k+1],B[k])) for k in range(n)]; L._finish(f,leaf if i%3 else leaf2,True)
    L.done(); random.seed(7); P=Part('rug'); P.box(70,R0,50,262,R0+1,126,rug,.4); P.done()
    P=Part('seat'); cx,cz=62,104; P.box(cx-17,R0+10,cz-20,cx+17,R0+20,cz+18,bodyd,3,4); P.box(cx-22,R0+8,cz-22,cx-15,R0+32,cz+20,bodyd,2.6,4); P.box(cx+15,R0+8,cz-22,cx+22,R0+32,cz+20,bodyd,2.6,4)
    P.box(cx-20,R0+10,cz+14,cx+20,R0+42,cz+21,bodyd,2.6,4)
    for x in (-15,15):
        for z in (-16,16): P.cyl(cx+x,cz+z,R0,R0+9,1.4,wood,axis='y',seg=12)
    P.done()
def oat():
    P=Part('oat'); x=WX+12; y=R0+88; z=78; P.box(x,y-9,z-8,x+3,y+9,z+8,lgray,.8); P.cyl(x+9,z,y-9,y+4,6,pvc,axis='y',seg=30)
    for k in range(4): P.cyl(x+9,z,y-8+k*3.4,y-6.8+k*3.4,8,white,axis='y',seg=34)
    P.cyl(x+9,z,y+4,y+7,8,white,axis='y',seg=34,r2=2); P.done(); SPOT['oat']=(x+9,y,z+8)
# ---------------------------------------------------------------- boilers, open in front
BX=(372,548); BW,BY0,BY1,BZ0,BZ1=104,F+8,F+8+120,22,126
def ringtube(P,cx,cz,y,R,r,a0,a1,m,n=34,k=14):
    rings=[]
    for i in range(n+1):
        a=a0+(a1-a0)*i/n; rings.append([P.bm.verts.new(v(cx+(R+r*math.cos(b))*math.cos(a),y+r*math.sin(b),cz+(R+r*math.cos(b))*math.sin(a))) for b in (j*math.tau/k for j in range(k))])
    f=[P.bm.faces.new((p[j],p[(j+1)%k],q[(j+1)%k],q[j])) for p,q in zip(rings,rings[1:]) for j in range(k)]; P._finish(f,m,True); P._finish([P.bm.faces.new(rings[0]),P.bm.faces.new(rings[-1])],mgray); bmesh.ops.recalc_face_normals(P.bm,faces=f)
def boiler(x,n):
    x1=x+BW; cx,cz=x+BW/2,76; P=Part('pad'); P.box(x-7,F,14,x1+7,F+8,134,pad,1); P.box(x-7.2,F+5.4,133.8,x1+7.2,F+8.1,134.3,yellow,0); P.done()
    P=Part('case'); t=5; o0,o1=BY0+20,BY1-24     # sides, back, top, plinth, head with the display
    P.box(x,BY0,BZ0,x+t,BY1-4,BZ1,body_,.5); P.box(x1-t,BY0,BZ0,x1,BY1-4,BZ1,body_,.5); P.box(x+t,BY0,BZ0+.4,x1-t,BY1-4,BZ0+t,insidec,0); P.box(x-.8,BY1-4,BZ0-.8,x1+.8,BY1,BZ1+.8,body_,1.2); P.box(x+t,BY0,BZ1-14,x1-t,o0,BZ1,bodyd,.8); P.box(x+t,BY0,BZ0,x1-t,BY0+6,BZ1-10,insidec,0); P.box(x+t,o1,BZ1-16,x1-t,BY1-4.2,BZ1-.2,bodyd,.4)
    P.box(x+t,o0-1.2,BZ1-1,x1-t,o0,BZ1+.5,cut,0); P.box(x+t,o1,BZ1-1,x1-t,o1+1.2,BZ1+.5,cut,0); P.box(x+t-1.2,o0,BZ1-1,x+t,o1,BZ1+.5,cut,0); P.box(x1-t,o0,BZ1-1,x1-t+1.2,o1,BZ1+.5,cut,0); P.done()
    a0,a1=arc(74,66); P=Part('hx'); turn(P,[(43,BY0+22),(43,BY1-10)],drum,'y',cx,cz,60,a0,a1); y=BY0+30
    for i in range(9): ringtube(P,cx,cz,BY0+31+i*7.4,34.5,3.3,a0,a1,stain)
    P.done(); P=Part('dbase'); P.cyl(cx,cz,BY1-12,BY1-7,44,mgray,axis='y',seg=50); P.cyl(cx,cz,BY1-16,BY1-11,14,bodyd,axis='y',seg=40); P.cyl(cx,cz,BY1-50,BY1-15,9.4,mesh_,axis='y',seg=40)
    for k in range(9): turn(P,[(9.6,BY1-49+k*3.9),(9.9,BY1-48.6+k*3.9),(9.6,BY1-48.2+k*3.9)],bodyd,'y',cx,cz,40)
    turn(P,[(43,BY0+24),(20,BY0+21),(.1,BY0+20)],pan,'y',cx,cz,50); turn(P,[(43,BY0+24),(43,BY0+17),(.1,BY0+17)],pan,'y',cx,cz,50); P.cyl(cx-18,cz+18,BY0+4,BY0+22,2.6,pvc,axis='y',seg=16); P.done(); SPOT['burn%d'%n]=(cx,BY1-32,cz); SPOT['fire%d'%n]=(cx,cz)
    P=Part('blow'); P.cyl(BY1-2,60,x+18,x+30,12,cast,axis='x',seg=36) if 0 else None; P.done() if P.bm.verts else None
    decal('boiler%d'%n,x+8,o1+.9,BZ1+.3,88); SPOT['lcd%d'%n]=(x+57,o1+2.4,BZ1+.5,x+94,o1+16.6)
    # flue and combustion air, behind the boiler and up through the roof
    P=Part('flue'); P.cyl(x+30,12,F+30,R0+84,9.4,stain,axis='y',seg=44); P.cyl(x+30,12,R0+81,R0+84.4,10.4,stain,axis='y',seg=44); P.cyl(x+30,12,R0,R0+9,17,alu,axis='y',seg=44,r2=10); P.cyl(x+30,12,R0+83.6,R0+84.8,8.2,dark,axis='y',seg=40); P.done(); SPOT['flue%d'%n]=(x+30,R0+84.6,12)
    P=Part('intk'); P.cyl(x+76,12,F+30,R0+38,7,pvc,axis='y',seg=36); P.cyl(x+76,12,R0,R0+7,13,alu,axis='y',seg=36,r2=7.4); P.done(); r_=elbow(x+76,R0+38+10.5,12,7,pvc,1,-1,10.5); pipe('x',x+76+r_-.2,x+76+r_+.4,R0+48.5,12,7,pvc); elbow(x+76+2*r_,R0+48.5,12,7,pvc,-1,-1,10.5); P=Part('scrn'); P.cyl(x+76+2*r_,12,R0+37.2,R0+38.2,6.4,dark,axis='y',seg=30); P.done()
    # gas: down from the ceiling with its valve
    P=Part('gas'); gx,gz=x+22,104; P.cyl(gx,gz,BY1-1,0,3.8,gasm,axis='y',seg=26); P.box(gx-9,BY1+16,gz-8,gx+9,BY1+30,gz+9,lgray,1.2,3); P.cyl(gx,gz,BY1+9,BY1+16,5.4,gasm,axis='y',seg=8,smooth=False); P.cyl(gx,gz,BY1+30,BY1+37,5.4,gasm,axis='y',seg=8,smooth=False); P.cyl(gx,gz,BY1,BY1+3,8,bodyd,axis='y',seg=30); P.done(); decal('gas',gx-7,BY1+18,gz+9.2,14); SPOT['gas%d'%n]=(gx,BY1+27.4,gz+9.4)
    # condensate: trap and a clear tube with marble chips
    wire([(cx-18,BY0+5,cz+18),(cx-19,BY0-1,BZ1+4),(cx-21,F+12,136),(cx-28,F+8,140)],pvc,2.4,key='cd'); P=Part('ntr'); P.cyl(F+8,140,x+6,x+12,7,bodyd,axis='x',seg=30); P.cyl(F+8,140,x+62,x+68,7,bodyd,axis='x',seg=30); P.cyl(F+8,140,x+12,x+62,5.6,stone,axis='x',seg=30); P.cyl(F+8,140,x+68,x+80,1.8,pvc,axis='x',seg=16); P.cyl(x+80,140,F+4,F+9.8,1.8,pvc,axis='y',seg=16); P.cyl(x+80,140,F,F+.8,6,dark,axis='y',seg=30); turn(P,[(6,F+.4),(7.4,F+1),(7.4,F)],steel,'y',x+80,140,30); P.done(); g=Part('ntg'); g.cyl(F+8,140,x+12,x+62,6.6,clear,axis='x',seg=36); g=g.done(); g.visible_shadow=False; SPOT['drip%d'%n]=(x+80,F+4,140); SPOT['trap%d'%n]=(x+12,F+8,140,x+62)
    # relief valve with its drain pipe
    P=Part('rv'); rx=x+93; P.cyl(rx,100,BY1,BY1+8,2.8,brass,axis='y',seg=16); P.cyl(rx,100,BY1+7,BY1+20,4.8,brass,axis='y',seg=20); P.cyl(rx,100,BY1+20,BY1+24,5.4,red,axis='y',seg=20,r2=3); P.box(rx-1,BY1+23,99,rx+8,BY1+25,101,steel,.3); P.done(); wire([(rx+4,BY1+12,100),(rx+12,BY1+12,102),(x1+9,BY1+8,104),(x1+10,BY1-6,106),(x1+10,F+60,106),(x1+10,F+12,106)],copper,2,key='rvp'); SPOT['relief%d'%n]=(x1+10,F+12,106)
# ---------------------------------------------------------------- pump, valves and pipes
def pump(x):
    y=EY; P=Part('pmp'); turn(P,[(9,y-15),(17,y-13),(19.5,y-6),(20,y),(19.5,y+6),(17,y+12),(9,y+15)],motorm,'y',x,Z,56); P.cyl(x,Z,F+8,y-13,12,cast,axis='y',seg=36,r2=9); P.cyl(x,Z,y+13,y+18,11,cast,axis='y',seg=36)
    for s in (-1,1): P.cyl(y,Z,min(x+s*15,x+s*24),max(x+s*15,x+s*24),PR+.4,motorm,axis='x',seg=36)
    for i in range(3): a=math.radians(80+i*120+50); P.cyl(x+10*math.cos(a),Z+10*math.sin(a),y+17,y+33,1.7,cast,axis='y',seg=12)
    P.cyl(x,Z,y+17,y+34,2.6,shaftm,axis='y',seg=20); P.cyl(x,Z,y+33,y+37,14,motorm,axis='y',seg=44); P.cyl(x,Z,y+37,y+66,12.4,motorm,axis='y',seg=44)
    for i in range(26): a=i*math.tau/26; rbox(P,x+13*math.cos(a),y+51,Z+13*math.sin(a),2.6,26,.9,motorm,-math.degrees(a),'y',.1)
    P.cyl(x,Z,y+65,y+72,14,cast,axis='y',seg=44,r2=11.5); P.box(x-7,y+43,Z+12,x+7,y+58,Z+19,cast,.8,3); P.done()
    P=Part('cpl'); P.cyl(x,Z,y+21,y+30,5.6,steel,axis='y',seg=30); P.done(); SPOT['cpl']=(x,y+25.5,Z)
    for s in (-1,1): flange('x',x+s*25,y,Z,PR)
    wire([(x+4,y+44,Z+19),(x+5,y+32,Z+26),(x+16,y+18,Z+24),(x+22,F+20,Z+10),(x+22,F+2,Z+4)],mgray,1.5,key='cond'); P=Part('ppad'); P.box(x-28,F,60,x+28,F+8,116,pad,1); P.box(x-28.2,F+5.4,115.8,x+28.2,F+8.1,116.3,yellow,0); P.done()
def valveh(x,y,z,name):
    P=Part('vlv'); P.cyl(y,z,x-4,x+4,PR+4.6,cast,axis='x',seg=44); yy=y+PR+8; P.cyl(x,z,y+PR+3,yy+1,2.8,brass,axis='y',seg=18); P.box(x-13,yy,z-10,x+13,yy+17,z+12,slate,1.8,3); P.done()
    for s in (-1,1): flange('x',x+s*6.6,y,z,PR-.4)
    decal('act',x-8,yy+.6,z+12.2,16); SPOT['dial'+name]=(x,yy+8.6,z+12.5)
def valvev(x,y,z,name):
    P=Part('vlv'); P.cyl(x,z,y-4,y+4,PR+4.6,cast,axis='y',seg=44); P.cyl(x,y,z+PR+3,z+PR+9,2.8,brass,seg=18); P.box(x-12,y-9,z+PR+7,x+12,y+9,z+PR+20,slate,1.8,3); P.done()
    for s in (-1,1): flange('y',y+s*6.6,x,z,PR-.4)
    decal('act',x-8,y-8,z+PR+20.2,16); SPOT['dial'+name]=(x,y,z+PR+20.5)
def band(name,x,y,z,w,up=False):
    P=Part('bnd'); W,H=META[name]; h=H*w/W
    if up: o=decal(name,0,0,0,w); o.rotation_euler=(0,-math.pi/2,0); o.location=v(x+h/2,y-w/2,z+PR+1.4); P.box(x-h/2,y-w/2,z+PR-1,x+h/2,y+w/2,z+PR+1.2,lgray,.2)
    else: decal(name,x-w/2,y-h/2,z+PR+1.4,w); P.box(x-w/2,y-h/2,z+PR-1,x+w/2,y+h/2,z+PR+1.2,lgray,.2)
    P.done()
def tee(x,y,z,m,arms):
    P=Part('tee'); q=PR+1.6
    for a in arms:
        if a in 'lr': s=-1 if a=='l' else 1; P.cyl(y,z,min(x,x+s*14),max(x,x+s*14),q,m,axis='x',seg=40)
        elif a in 'ud': s=-1 if a=='d' else 1; P.cyl(x,z,min(y,y+s*14),max(y,y+s*14),q,m,axis='y',seg=40)
        else: P.cyl(x,y,z-14,z,q,m,seg=40)
    P.done()
HY,RY=-20,-44; XU,XP,XA,XD,XR=96,176,250,304,250
def loops():
    s1,s2=BX[0]+72,BX[1]+72; r1,r2=BX[0]+120,BX[1]+120
    # supply: boilers -> header -> air separator -> pump -> riser
    for x in (s1,s2): P=Part('stub'); P.cyl(x,Z,BY1-1,BY1+3,13,mgray,axis='y',seg=40); P.done()
    openpipe('y',BY1+2,HY-14,s1,Z,PR,hws,pinh); tee(s1,HY,Z,hws,'lrd'); openpipe('y',BY1+2,HY-e_,s2,Z,PR,hws,pinh); elbow(s2,HY,Z,PR,hws,-1,-1); openpipe('x',s1+14,s2-e_,HY,Z,PR,hws,pinh); openpipe('x',XD+e_,s1-14,HY,Z,PR,hws,pinh); elbow(XD,HY,Z,PR,hws,1,-1)
    openpipe('y',EY+e_,HY-e_,XD,Z,PR,hws,pinh); elbow(XD,EY,Z,PR,hws,-1,1); openpipe('x',XA+16,XD-e_,EY,Z,PR,hws,pinh); P=Part('sep'); turn(P,[(.1,EY-26),(9,EY-25),(17,EY-18),(17,EY+24),(9,EY+32),(.1,EY+33)],hws,'y',XA,Z,48); P.cyl(XA,Z,EY+32,EY+40,2.6,brass,axis='y',seg=16); P.cyl(XA,Z,EY+40,EY+52,5.4,brass,axis='y',seg=24); P.cyl(XA,Z,EY+52,EY+55,2,brass,axis='y',seg=14); P.cyl(XA,Z,F,EY-24,3.4,cast,axis='y',seg=20); P.cyl(XA,Z,F,F+2,9,cast,axis='y',seg=30); P.done(); SPOT['vent']=(XA,EY+55,Z); flange('x',XA+20,EY,Z,PR); flange('x',XA-20,EY,Z,PR)
    openpipe('x',XP+27,XA-16,EY,Z,PR,hws,pinh); pump(XP); openpipe('x',XU+e_,XP-27,EY,Z,PR,hws,pinh); elbow(XU,EY,Z,PR,hws,1,1); openpipe('y',EY+e_,RY-14,XU,Z,PR,hws,pinh); tee(XU,RY,Z,hws,'udb'); openpipe('y',RY+14,1,XU,Z,PR,hws,pinh)
    # return: riser -> header -> boilers, and the bypass
    P=Part('byz'); P.cyl(XU,RY,ZR,Z-10,PR,hws,seg=40); P.done(); elb=Part('bye'); elb.bm.verts.ensure_lookup_table(); turn(elb,[(.1,XU-PR),(PR*.7,XU-PR*.7),(PR,XU),(PR,XU+PR)],hws,'x',RY,ZR,40); elb.done()
    openpipe('x',XU+PR,162,RY,ZR,PR,hws,pinh); valveh(176,RY,ZR,'b'); openpipe('x',190,XR-14,RY,ZR,PR,hwr,pinr); tee(XR,RY,ZR,hwr,'lru'); openpipe('y',RY+14,1,XR,ZR,PR,hwr,pinr)
    openpipe('x',XR+14,r1-14,RY,ZR,PR,hwr,pinr); tee(r1,RY,ZR,hwr,'lrd'); openpipe('x',r1+14,r2-e_,RY,ZR,PR,hwr,pinr); elbow(r2,RY,ZR,PR,hwr,-1,-1)
    for k,r,top in ((1,r1,RY-14),(2,r2,RY-e_)):
        openpipe('y',-88,top,r,ZR,PR,hwr,pinr); valvev(r,-101,ZR,str(k)); openpipe('y',EY+e_,-114,r,ZR,PR,hwr,pinr); elbow(r,EY,ZR,PR,hwr,-1,1); P=Part('ent'); P.cyl(EY,ZR,r-e_-6,r-e_+.5,PR,hwr,axis='x',seg=40); P.cyl(EY,ZR,r-e_-6,r-e_-3,PR+4,mgray,axis='x',seg=40); P.done()
    for x,z,m in ((XU,Z,hws),(XR,ZR,hwr)): P=Part('slv'); P.cyl(x,z,-3.6,.2,PR+3.4,galv2,axis='y',seg=40); P.done()
    for x in (350,540): hanger(x,HY,Z,PR)
    for x in (530,): hanger(x,RY,ZR,PR)
    band('hws',XU,-98,Z,26,True); band('hws',530,HY,Z,30); band('hwr',352,RY,ZR,26); band('byp',212,RY,ZR,28)
    sensor(XD-PR,-84,Z,dx=-1,dy=0,L=5); SPOT['ts']=(XD-PR-9,-84,Z+4.3); sensor(312,RY-PR,ZR,dy=-1,L=5); SPOT['tr']=(312,RY-PR-9,ZR+4.3)
    P=Part('gg'); gx=282; P.cyl(gx,Z,EY+PR-1,EY+PR+8,1.3,brass,axis='y',seg=12); P.cyl(gx,EY+PR+17,Z-3,Z+3,10,black,seg=44); P.done(); decal('gauge',gx-9.2,EY+PR+17-9.2,Z+3.2,18.4); SPOT['gauge']=(gx,EY+PR+17,Z+3.6)
    P=Part('tank'); tx,tz=342,66; turn(P,[(.1,F+16),(10,F+17),(15,F+23),(15,F+62),(10,F+68),(.1,F+69)],red,'y',tx,tz,48); P.cyl(tx,tz,F,F+18,9,cast,axis='y',seg=30); P.cyl(tx,tz,F+68,F+76,1.6,brass,axis='y',seg=14); P.done(); wire([(tx,F+75,tz),(tx,F+86,tz+2),(tx-10,F+92,tz+10),(XD+12,F+92,Z-3),(XD+6,F+92,Z)],copper,1.7,key='tk'); SPOT['tank']=(tx,F+42,tz+15)
def wallgear():
    P=Part('bas'); P.box(8,-96,0,54,-44,12,lgray,1.2,3); P.done(); decal('bas',10,-94,12.2,42); SPOT['bas']=(10,-94,12.4); wire([(30,-44,5),(30,-1,5)],mgray,1.5,key='cond')
    P=Part('vfd'); P.box(15,-156,0,47,-108,14,slate,1.6,3); P.done(); decal('vfd',16,-155,14.2,30); SPOT['vfd']=(16,-155,14.4); wire([(31,-108,6),(31,-96,6)],mgray,1.5,key='cond')
def snow():
    P=Part('snow'); random.seed(3)
    def blanket(x0,x1,z0,z1,y,h,nx,nz):
        g=[]
        for i in range(nx+1):
            row=[]
            for j in range(nz+1):
                e=min(i,nx-i,j if z0>1 else 9,nz-j); q=min(1,e/2)**.5 if e<2 else 1; row.append(P.bm.verts.new(v(x0+(x1-x0)*i/nx,y+h*q*(.78+.3*math.sin(i*.9+j*.5)*math.cos(j*.7-i*.23)),z0+(z1-z0)*j/nz)))
            g.append(row)
        f=[P.bm.faces.new((g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1])) for i in range(nx) for j in range(nz)]; P._finish(f,snowm,True)
        b=[P.bm.verts.new(v(x0+(x1-x0)*i/nx,y-.2,z1)) for i in range(nx+1)]; P._finish([P.bm.faces.new((g[i][nz],g[i+1][nz],b[i+1],b[i])) for i in range(nx)],snowm,True)
    blanket(WX+12.2,X1-1,0,D+.4,R0,4.6,62,20); blanket(-17,WX+13,-1,D+.6,TOP+12.2,5.4,46,20)
    for x in BX: turn(P,[(16,R0+4),(13,R0+7.6),(9.6,R0+9.6)],snowm,'y',x+30,12,30); P.cyl(x+76+10.5,12,R0+55,R0+57.4,6,snowm,axis='y',seg=24,r2=3)
    P.cyl(WX+21,78,R0+94,R0+97.6,8.2,snowm,axis='y',seg=26,r2=3); P.box(WIN[0]-3,WIN[1]-1,-12,WIN[2]+3,WIN[1]+3,-5.4,snowm,1.2,3); P.done()
building(); room(); oat(); boiler(BX[0],1); boiler(BX[1],2); loops(); wallgear()
if PASS=='snow': snow()
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.95))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-160,560,980),(280,40,60),420,float(args.get('key',46000)),'#fff6ea'); area((900,260,960),(320,20,40),520,float(args.get('fill',26000)),'#f1f6fb'); area((280,-60,1100),(280,-40,40),700,12000); area((330,-100,700),(330,-100,70),420,9000)
YAW,PITCH,DIST=float(args.get('yaw',21)),float(args.get('pitch',8)),2300; TX,TY,TZ=334,-21,76
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=math.radians(YAW),math.radians(PITCH)
o.location=v(TX+DIST*math.sin(a)*math.cos(b),TY+DIST*math.sin(b),TZ+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX,TY,TZ)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',452)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',784)); c.shift_x=float(args.get('sx',0)); c.shift_y=float(args.get('sy',-.012)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def around(pts,pad=2):
    q=[proj(p) for p in pts]; k=PX/FW; x=[a for a,_ in q]; y=[b for _,b in q]; return [math.floor((min(x)-pad)*k)/k,math.floor((min(y)-pad)*k)/k,math.ceil((max(x)+pad)*k)/k,math.ceil((max(y)+pad)*k)/k]
def corners(x0,y0,z0,x1,y1,z1): return [(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
def matrix():
    mi=o.matrix_world.inverted(); k=FW*c.lens/36
    def cam(p): return mi@v(*p)
    z=cam((0,0,0)); d=[cam(e)-z for e in ((1,0,0),(0,1,0),(0,0,1))]; w=[-d[0].z,-d[1].z,-d[2].z,-z.z]; ox=FW/2-FW*c.shift_x; oy=FH/2+FW*c.shift_y
    mx=[k*q.x+ox*(-q.z) for q in (*d,z)]; my=[-k*q.y+oy*(-q.z) for q in (*d,z)]; s=w[3]; return [[round(q/s,9) for q in row] for row in (mx,my,w)]
if __name__=='__main__':
    json.dump({'M':matrix(),'spot3':SPOT,'frame':[FW,FH]},open(HERE+'out/scene.json','w')); import time
    if 'crop' in args: border([float(z) for z in args['crop'].split(',')])
    r.filepath=HERE+OUT; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')

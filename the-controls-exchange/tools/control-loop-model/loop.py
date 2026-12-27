# Builds and renders the control loop: duct, coil, control valve, sensors and controller, cut open. Own design; no real product is copied.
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
twr=mat('twr','#cfd6d8',.5,.25,bump=.05,bscale=40); twri=mat('twri','#9aa5aa',.7); fill=mat('fill','#8fa0a8',.7); fill2=mat('fill2','#6b7c85',.8); elim=mat('elim','#4a5a63',.8); basinm=mat('basinm','#3c5a66',.5); blade=mat('blade','#e3e7e9',.35); lamp=mat('lamp','#fffaf0',.4,emit=2.6); shaftm=mat('shaftm','#aeb5ba',.25,1); plastic=mat('plastic','#23282d',.45); hws=mat('hws','#b3372b',.4,coat=.3); hwr=mat('hwr','#d1782f',.4,coat=.3); pinh=mat('pinh','#3a1712',.6); body=mat('body','#8d3a2e',.42,.1,coat=.25); bodyi=mat('bodyi','#46211b',.7); casec=mat('casec','#b98a80',.55); packing=mat('packing','#d8c08a',.7); poster=mat('poster','#f3f3f0',.6)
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

PR=8.6; Z=100; D=118; XL,XR0=8,752; DY0,DY1=258,372
# ---------------------------------------------------------------- room
def grain(P,x0,x1,y0,y1,z,n):
    for i in range(n): x=random.uniform(x0,x1-4); y=random.uniform(y0+1.6,y1-1.6); q=random.uniform(.5,1.5); P.box(x,y,z-.2,x+q*1.4,y+q,z+.25,concd,.2,1)
def room():
    P=Part('floor'); P.box(0,-13,0,760,-1,D+12,conc,.2); P.box(0,-1,0,760,0,D+11.6,floorm,0)
    for y in (-13,-.6): P.box(0,y-.5,D+11.6,760,y+.5,D+12.6,cut,0)
    grain(P,2,758,-13,-1,D+12,46); P.done()
    P=Part('bwall'); P.box(0,0,-6,760,398,0,paint,0); P.box(0,0,0,760,6,1,base_,.2)
    for x in range(126,760,126): P.box(x-.3,6,0,x+.3,398,.22,mgray,0)
    P.done()
    P=Part('frame'); P.box(30,112,0,170,216,3,mgray,.6); P.box(33,115,2,167,213,3.4,poster,0); P.done(); decal('poster',34,116,3.6,132)
# ---------------------------------------------------------------- duct, cut open in front
def duct():
    lined(XL,DY0-5,14,XR0,DY0,D,'y','+z',True); lined(XL,DY1,14,XR0,DY1+5,D,'y','+z'); lined(XL,DY0-5,9,XR0,DY1+5,14,'z')
    P=Part('ducts')
    for x in (120,300,498,640):
        for y in (DY0-7.4,DY1+5): P.box(x-1,y,12,x+1,y+2.4,D+2,galv2,.1)
    for x in (120,498,640):
        P.box(x-4,DY0-10.4,6,x+4,DY0-7.4,D+8,galv2,.3)
        for z in (D+5,): P.cyl(x,z,DY0-13,398,.9,steel,axis='y',seg=12)
    P.done()
# ---------------------------------------------------------------- coil
CX0,CX1=200,252; HX=(211,241)
def coil():
    y0,y1,z0,z1=DY0+2,DY1-2,17,84; P=Part('coil')
    for z in (z0-1,z1): P.box(CX0-1,y0,z,CX1+1,y1,z+1.6,galv,.1)
    for y in (y0-.1,y1-2.9): P.box(CX0-1.3,y,z0-1.3,CX1+1.3,y+3,z1+2,galv,.2)
    n=44; st=(z1-z0)/n
    for i in range(n): P.box(CX0,y0+3,z0+i*st+.4,CX1,y1-3,z0+i*st+1.05,finh,0)
    P.done(); ty=11.6; U=Part('ub'); q=[[],[],[]]
    for r in range(3):
        cx=CX0+(r+.5)*(CX1-CX0)/3
        for k in range(10):
            cy=y0+8+k*ty+(ty/2 if r%2 else 0)
            if cy<y1-6: U.cyl(cx,cy,z1+1.4,z1+2.6,2.5,copper,seg=16); q[r].append((cx,cy))
    U.done()
    for r in range(3):
        for i in range(r%2,len(q[r])-1,2): (ax,ay),(bx,by)=q[r][i],q[r][i+1]; wire([(ax,ay,z1+1),(ax,ay+.5,z1+4.8),((ax+bx)/2,(ay+by)/2,z1+7.4),(bx,by-.5,z1+4.8),(bx,by,z1+1)],copper,1.8,key='u')
    H=Part('hdr')
    for x,m in zip(HX,(hws,hwr)):
        H.cyl(x,Z,DY0-5,y1-12,6,copper,axis='y',seg=30); H.cyl(x,Z,y1-12,y1-10.6,5.2,copper,axis='y',seg=30)
        for k in range(5): H.cyl(x,y0+16+k*20,z1+1,Z-3,2,copper,seg=14)
        H.cyl(x,Z,DY0-7,DY0-4.6,PR+5,galv2,axis='y',seg=36); H.cyl(x,Z,DY0-.2,DY0+1.2,PR+4,galv2,axis='y',seg=36)
    H.cyl(HX[1],Z,y1-10.6,y1-5,1.6,brass,axis='y',seg=14); H.done()
# ---------------------------------------------------------------- pipes
YP=74; VX=352
K=1.36
def pipes():
    e=PR*1.5; x=HX[0]; openpipe('x',12,x-e,YP,Z,PR,hws,pinh); elbow(x,YP,Z,PR,hws,-1,1); openpipe('y',YP+e,DY0-22,x,Z,PR,hws,pinh); P=Part('red')
    for xx,m in zip(HX,(hws,hwr)): turn(P,[(PR,DY0-22),(PR,DY0-19),(6.4,DY0-13),(6.4,DY0-6)],m,'y',xx,Z,40)
    P.done(); x=HX[1]; openpipe('y',YP+e,DY0-22,x,Z,PR,hwr,pinh); elbow(x,YP,Z,PR,hwr,1,1); openpipe('x',x+e,VX-30*K-6,YP,Z,PR,hwr,pinh)
    X=478; openpipe('x',VX+30*K+6,X-e,YP,Z,PR,hwr,pinh); elbow(X,YP,Z,PR,hwr,-1,-1); pipe('y',2,YP-e,X,Z,PR,hwr); P=Part('slv'); P.cyl(X,Z,0,4,PR+4.4,galv2,axis='y',seg=40); P.done()
    P=Part('wsl'); P.cyl(YP,Z,-2,3,PR+4.6,galv2,axis='x',seg=40); P.done()
    # ball valve with its lever in the supply, thermometers
    P=Part('ball'); P.cyl(YP,Z,58,82,PR+2.6,brass,axis='x',seg=8,smooth=False); P.cyl(YP,Z,54,86,PR+1.4,brass,axis='x',seg=36); P.cyl(70,Z,YP+PR,YP+PR+9,2.4,steel,axis='y',seg=16); P.box(64,YP+PR+8,Z-3.6,104,YP+PR+10.4,Z+3.6,red,.8,3); P.done()
    for n,xx in (('ts',140),('tr',432)):
        P=Part('tm'); P.cyl(xx,Z,YP+PR-1,YP+PR+5,2.4,brass,axis='y',seg=16); P.box(xx-4.2,YP+PR+4,Z-2,xx+4.2,YP+PR+31,Z+2.4,brass,1,3); P.done(); decal('therm',xx-4,YP+PR+4.6,Z+2.6,8); SPOT[n]=(xx,YP+PR+7.4,Z+3)
    for n,xx in (('hws',36),('hwr',462)):
        if n=='hws': decal(n,xx-15,YP-4.5,Z+PR+1.4,30); P=Part('bn'); P.box(xx-15,YP-4.5,Z+PR-1,xx+15,YP+4.5,Z+PR+1.2,lgray,.2); P.done()
    o=decal('hwr',0,0,0,24); o.rotation_euler=(0,math.pi/2,0); o.location=v(478-3.6,47,Z+PR+1.4); P=Part('bn2'); P.box(478-3.6,23,Z+PR-1,478+3.6,47,Z+PR+1.2,lgray,.2); P.done()
    for xx in (112,): P=Part('ft'); P.box(xx-2,0,Z-2,xx+2,YP-PR-1,Z+2,galv2,.3); P.box(xx-7,0,Z-7,xx+7,1.6,Z+7,galv2,.3); turn(P,[(PR+.2,xx-3),(PR+1.4,xx-3),(PR+1.4,xx+3),(PR+.2,xx+3)],galv2,'x',YP,Z,36); P.done()
# ---------------------------------------------------------------- the control valve: a globe valve, front half removed
K=1.36; BR=30*K; WALL=4.4*K; YT=YP+BR
def half(P,pts,m,axis,c1,c2,seg=44): turn(P,pts,m,axis,c1,c2,seg,math.pi,math.tau)
def valve():
    P=Part('vb'); outer=[(PR+4,VX-30*K),(PR+4.6,VX-28*K),(18*K,VX-24*K),(25.6*K,VX-17*K),(BR,VX-8*K),(BR,VX+8*K),(25.6*K,VX+17*K),(18*K,VX+24*K),(PR+4.6,VX+28*K),(PR+4,VX+30*K)]; inner=[(PR,VX-30*K),(PR+.6,VX-27*K),(14.4*K,VX-22*K),(21.2*K,VX-15.4*K),(BR-WALL,VX-7.4*K),(BR-WALL,VX+7.4*K),(21.2*K,VX+15.4*K),(14.4*K,VX+22*K),(PR+.6,VX+27*K),(PR,VX+30*K)]
    half(P,outer,body,'x',YP,Z,56); half(P,inner,bodyi,'x',YP,Z,56)
    for s in (1,-1):   # the cut face of the casting
        for (ra,ta),(rb,tb),(ia,ua),(ib,ub) in zip(outer,outer[1:],inner,inner[1:]):
            f=P.bm.faces.new([P.bm.verts.new(v(t,YP+s*r,Z)) for r,t in ((ra,ta),(rb,tb),(ib,ub),(ia,ua))]); P._finish([f],casec)
        for ring in (outer,inner):
            for (ra,ta),(rb,tb) in zip(ring,ring[1:]): L=math.hypot(tb-ta,rb-ra); a=math.degrees(math.atan2(s*(rb-ra),tb-ta)); rbox(P,(ta+tb)/2,YP+s*(ra+rb)/2,Z+.1,L+.6,.9,.8,cut,a,'z',0)
    P.done()
    for x in (VX-30*K-3,VX+30*K+3): flange('x',x,YP,Z,PR,body,4,8)
    # partition with the seat: water comes from the left below the seat and leaves above it to the right
    W=Part('web'); zb=Z-26*K; sx=11.6*K
    def slab(a,b_,c_,d_,z0=zb): W.box(a,b_,z0,c_,d_,Z,bodyi,.2)
    parts=((VX-24*K,YP-2*K,VX-sx,YP+2*K),(VX+sx,YP-2*K,VX+24*K,YP+2*K),(VX-24*K,YP+2*K,VX-20.6*K,YP+19.4*K),(VX+20.6*K,YP-19.4*K,VX+24*K,YP-2*K))
    for q in parts: slab(*q)
    W.box(VX-sx,YP-2*K,zb,VX+sx,YP+2*K,Z-sx,bodyi,.2)
    for a,b_,c_,d_ in parts:
        W.box(a+.4,b_+.4,Z-.1,c_-.4,d_-.4,Z+.16,casec,0)
        for q in ((a,b_,c_,b_+.8),(a,d_-.8,c_,d_),(a,b_,a+.8,d_),(c_-.8,b_,c_,d_)): W.box(q[0],q[1],Z,q[2],q[3],Z+.4,cut,0)
    turn(W,[(sx+.6,YP-3*K),(sx+.6,YP+3.2*K),(9.6*K,YP+3.2*K),(8.6*K,YP+K),(8.6*K,YP-3*K),(sx+.6,YP-3*K)],brass,'y',VX,Z,44,math.pi,math.tau)
    for s in (-1,1): W.box(VX+s*10.1*K-1.7*K,YP-3*K,Z-.1,VX+s*10.1*K+1.7*K,YP+3.2*K,Z+.3,brass,.1)
    W.done()
    # bonnet, packing, yoke with the scale
    B=Part('bon'); half(B,[(18*K,YT-3),(18*K,YT+5),(12*K,YT+6),(9.6*K,YT+18),(9.6*K,YT+22),(2.6*K,YT+22)],body,'y',VX,Z); half(B,[(5.4*K,YT-3),(5.4*K,YT+19)],bodyi,'y',VX,Z)
    for s in (-1,1):
        B.box(VX+s*11.7*K-6.3*K,YT-3,Z-.2,VX+s*11.7*K+6.3*K,YT+5,Z,casec,0); B.box(VX+s*7.5*K-2.1*K,YT+5,Z-.2,VX+s*7.5*K+2.1*K,YT+22,Z,casec,0)
        for a,b_,c_,d_ in ((VX+s*18*K-.4,YT-3,VX+s*18*K+.4,YT+5),(min(VX+s*18*K,VX+s*9.6*K),YT+4.6,max(VX+s*18*K,VX+s*9.6*K),YT+5.4),(VX+s*9.6*K-.4,YT+5,VX+s*9.6*K+.4,YT+22),(VX+s*5.4*K-.4,YT-3,VX+s*5.4*K+.4,YT+22)): B.box(a,b_,Z-.1,c_,d_,Z+.35,cut,0)
        for k in range(4): B.cyl(VX+s*3.9*K,YT+4+k*4,Z-2,Z+.2,1.8,packing,seg=16)
        B.box(VX+s*23*K-2.4,YT+2,Z-14,VX+s*23*K+2.4,YT+62,Z-8,steel,.5)
    B.box(VX-26*K,YT+20,Z-15,VX+26*K,YT+24,Z-7,steel,.5); B.done()
    P=Part('scp'); P.box(VX+11*K,YT+25.4,Z-6,VX+11*K+12.6,YT+60,Z-3.4,lgray,.3); P.done(); decal('scale',VX+11*K+.6,YT+26,Z-3.2,10)
    # actuator on top
    A=Part('act'); y=YT+60; A.box(VX-38,y,Z-32,VX+38,y+62,Z+22,slate,3,4); A.box(VX-16,y-3,Z-16,VX+16,y+1,Z+16,black,.6); A.cyl(y+16,Z,VX+37,VX+47,4,black,axis='x',seg=18); A.done(); decal('act',VX-33,y+1,Z+22.2,64)
    P=Part('pl'); P.box(VX-56,YT+22,Z+1,VX-18,YT+41,Z+2,lgray,.3); P.done(); decal('plate',VX-55.4,YT+22.4,Z+2.2,36.8); SPOT['plate']=(VX-55.4,YT+22.4,Z+2.4); wire([(VX-37,YT+40,Z+1.6),(VX-33,YT+48,Z-1),(VX-31,YT+50,Z-8)],steel,.5,key='chain')
LIFT=20
def plugset(x):
    """The moving parts: plug, stem, coupling and pointer. x: 0 closed, 1 open"""
    d=x*LIFT; P=Part('trim'); y=YP+3.2*K+d
    turn(P,[(.1,y-13*K),(3*K,y-12.6*K),(5.2*K,y-8*K),(7.2*K,y-3*K),(8.5*K,y),(11.6*K,y+.2),(11.6*K,y+7*K),(9*K,y+9*K),(4*K,y+10*K),(3*K,y+13*K),(2.1*K,y+14*K)],steel,'y',VX,Z,44); P.cyl(VX,Z,y+13*K,YT+62,2.1*K,shaftm,axis='y',seg=22); P.cyl(VX,Z,YT+26+d,YT+34+d,5.4,brass,axis='y',seg=8,smooth=False)
    q=YT+26+10/9*(30-24)+d*20/LIFT*10/9; P.box(VX+2,q-1,Z-2.6,VX+11*K+6,q+1,Z-.6,red,.2); P.done()
# ---------------------------------------------------------------- sensors
PZ=98
def probes():
    for n,x in (('near',430),('far',706)):
        P=Part('prb'); P.cyl(x,PZ,DY0-5,DY0+66,1.7,shaftm,axis='y',seg=18); P.cyl(x,PZ,DY0+64,DY0+74,2.5,steel,axis='y',seg=20); P.cyl(x,PZ,DY0-.4,DY0+1.6,6,black,axis='y',seg=26); P.box(x-9.6,DY0-22,PZ-11,x+9.6,DY0-5,PZ+11,white,1.8,3); P.cyl(x,PZ,DY0-26,DY0-21,2.8,black,axis='y',seg=16); P.done(); decal(n,x-8.5,DY0-20,PZ+11.2,17); SPOT[n]=(x,DY0+69,PZ); SPOT[n+'head']=(x,DY0-26,PZ)
# ---------------------------------------------------------------- controller on the wall and the cables
BX,BY=536,46
def controller():
    P=Part('ctl'); P.box(BX-3,BY-3,0,BX+193,BY+155,20,plastic,3,4); P.done(); decal('screen',BX,BY,20.2,190); SPOT['screen']=(BX+8,BY+24,20.5); SPOT['power']=(BX+33,BY+152-137.4,20.6); SPOT['alarm']=(BX+33,BY+152-144.8,20.6)
WAYS={'near':[(430,DY0-26,PZ),(430,DY0-44,PZ-8),(474,DY0-56,46),(560,DY0-52,14),(632,218,9),(632,203,9)],'far':[(706,DY0-26,PZ),(706,DY0-38,PZ-14),(700,224,24),(680,220,9),(654,217,9),(654,203,9)],'out':[(BX-3,150,10),(BX-22,150,12),(BX-52,166,30),(456,186,72),(426,YT+76,98),(VX+46,YT+76,Z)]}
def cables():
    for k,m in (('near',lgray),('far',lgray),('out',black)): wire(WAYS[k],m,1.7,key='c'+k)
    P=Part('gl'); 
    for x in (632,654): P.cyl(x,9,BY+155,BY+160,3,black,axis='y',seg=16)
    P.cyl(150,10,BX-8,BX-2,3,black,axis='x',seg=16); P.done()
room(); duct(); coil(); pipes(); valve(); probes(); controller(); cables()
if PASS!='empty': plugset(float(args.get('valve',.55)))
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.95))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-160,560,980),(280,40,60),420,float(args.get('key',46000)),'#fff6ea'); area((900,260,960),(320,20,40),520,float(args.get('fill',26000)),'#f1f6fb'); area((280,-60,1100),(280,-40,40),700,12000); area((330,-100,700),(330,-100,70),420,9000)
YAW,PITCH,DIST=float(args.get('yaw',13)),float(args.get('pitch',8)),2300; TX,TY,TZ=380,190,60
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=math.radians(YAW),math.radians(PITCH)
o.location=v(TX+DIST*math.sin(a)*math.cos(b),TY+DIST*math.sin(b),TZ+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX,TY,TZ)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',440)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',826)); c.shift_x=float(args.get('sx',0)); c.shift_y=float(args.get('sy',0)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def around(pts,pad=2):
    q=[proj(p) for p in pts]; k=PX/FW; x=[a for a,_ in q]; y=[b for _,b in q]; return [math.floor((min(x)-pad)*k)/k,math.floor((min(y)-pad)*k)/k,math.ceil((max(x)+pad)*k)/k,math.ceil((max(y)+pad)*k)/k]
def corners(x0,y0,z0,x1,y1,z1): return [(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
AREAS={'trim':around(corners(VX-13,YP-13,Z-12,VX+20,YP+BR+58.4,Z+12),1),'body':around(corners(VX-34*K,YP-25*K,Z,VX+34*K,YP+BR+58.4,Z),1)}
def matrix():
    mi=o.matrix_world.inverted(); k=FW*c.lens/36
    def cam(p): return mi@v(*p)
    z=cam((0,0,0)); d=[cam(e)-z for e in ((1,0,0),(0,1,0),(0,0,1))]; w=[-d[0].z,-d[1].z,-d[2].z,-z.z]; ox=FW/2-FW*c.shift_x; oy=FH/2+FW*c.shift_y
    mx=[k*q.x+ox*(-q.z) for q in (*d,z)]; my=[-k*q.y+oy*(-q.z) for q in (*d,z)]; s=w[3]; return [[round(q/s,9) for q in row] for row in (mx,my,w)]
if __name__=='__main__':
    json.dump({'M':matrix(),'spot3':SPOT,'areas':AREAS,'ways':WAYS,'frame':[FW,FH]},open(HERE+'out/scene.json','w')); import time
    if 'area' in args: border(AREAS[args['area']])
    if 'crop' in args: border([float(z) for z in args['crop'].split(',')])
    if 'seq' in args:
        n=int(args.get('n',16)); border(AREAS['trim']); only=args['seq']=='mask'   # mask: only the moving parts, for a clean outline
        for ob in list(bpy.data.objects):
            if only and ob.type in ('MESH','CURVE') and ob.name.split('.')[0]!='trim': ob.hide_render=True
        for i in range(n):
            t=time.time()
            for ob in [q for q in bpy.data.objects if q.name.split('.')[0]=='trim']: bpy.data.objects.remove(ob)
            plugset(i/(n-1)); r.filepath=HERE+'seq/%s%02d.png'%(args['seq'],i); bpy.ops.render.render(write_still=True); print('DONE',i,round(time.time()-t,1),flush=True)
        raise SystemExit
    r.filepath=HERE+OUT; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')

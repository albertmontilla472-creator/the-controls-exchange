# Builds and renders the chilled water plant, cut open. Own design; no real product is copied.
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
F=-180; R0=12; D=150; X1=760; PR=8.4; Z=84
def grain(P,x0,x1,y0,y1,z,n):
    for i in range(n): x=random.uniform(x0,x1-4); y=random.uniform(y0+1.6,y1-1.6); q=random.uniform(.5,1.5); P.box(x,y,z-.2,x+q*1.4,y+q,z+.25,concd,.2,1)
# ---------------------------------------------------------------- building
def building():
    P=Part('slab'); P.box(-16,0,0,X1,R0-2,D,conc,.2); P.box(-16,R0-2,0,X1,R0,D-.3,roofm,0)
    for y in (0,R0-.4): P.box(-16,y-.5,D-.4,X1,y+.5,D+.6,cut,0)
    grain(P,-14,X1,0,R0-2,D,46); P.box(-16,R0,0,-6,R0+16,D,shell,.4); P.box(-16.6,R0-1,D-.4,-15.6,R0+16,D+.6,cut,0); P.box(-6.4,R0,D-.4,-5.4,R0+16,D+.6,cut,0); P.box(-18,R0+16,-2,-4,R0+18,D+2,alu,.3); P.done()
    P=Part('floor'); P.box(-16,F-13,0,X1,F-1,D,conc,.2); P.box(0,F-1,0,X1,F,D-.4,floorm,0)
    for y in (F-13,F-.6): P.box(-16,y-.5,D-.4,X1,y+.5,D+.6,cut,0)
    grain(P,-14,X1,F-13,F-1,D,46); P.done()
    P=Part('bwall'); P.box(0,F,-6,X1,0,0,paint,0); P.box(0,F,0,X1,F+6,1,base_,.2)
    for x in range(126,X1,126): P.box(x-.3,F+6,0,x+.3,0,.22,mgray,0)
    P.done(); P=Part('lwall'); P.box(-16,F,0,-9,0,D,brick,.1); P.box(-9,F,0,-4,0,D,foam,0); P.box(-4,F,0,0,0,D,paint,0)
    for x in (-16,-9,-4,0): P.box(x-.4,F,D-.4,x+.4,0,D+.5,cut,0)
    for i in range(1,23): P.box(-16.2,F+i*7.8,0,-8.8,F+i*7.8+.7,D+.12,concd,0)
    P.done()
    for x0 in (215,520):
        P=Part('lampb'); P.box(x0,-7,22,x0+96,-3.4,34,white,.6); P.box(x0+2,-8.2,24,x0+94,-7,32,lamp,.4); P.cyl(x0+16,28,-3.4,0,.6,steel,axis='y',seg=8); P.cyl(x0+80,28,-3.4,0,.6,steel,axis='y',seg=8); P.done()
    P=Part('pads'); P.box(158,F,36,462,F+7,134,pad,1); P.box(58,F,56,112,F+7,112,pad,1); P.box(514,F,56,568,F+7,112,pad,1)
    for x0,x1,z0,z1 in ((158,462,36,134),(58,112,56,112),(514,568,56,112)): P.box(x0-.2,F+4.6,z1-.2,x1+.2,F+7.1,z1+.3,yellow,0)
    P.done()
# ---------------------------------------------------------------- chiller: evaporator below, condenser above it, compressor on top
EY,ER,CY,CR=-146,24,-88,20
def barrel(x0,x1,y,r,inner,tubes,half):
    openpipe('x',x0,x1,y,Z,r,chil,inner,half,2.2,center=82)
    for x in (x0,x1): flange('x',x,y,Z,r-.5,child,3,20)
    P=Part('tubes')
    for dy,dz in tubes: P.cyl(y+dy,Z+dz,x0,x1,1.35,copper,axis='x',seg=12)
    for x in [x0+(x1-x0)*k/5 for k in range(1,5)]:   # tube supports: thin plates behind the opening
        turn(P,[(.1,x-.5),(r-2.4,x-.5),(r-2.4,x+.5),(.1,x+.5)],mgray,'x',y,Z,30,math.radians(150),math.radians(374),False)
    P.done()
def grid(r,y0,y1,step):
    q=[]; k=0; y=y0
    while y<=y1:
        z=-r+(step/2 if k%2 else 0)
        while z<=r:
            if z*z+y*y<=(r-3.6)**2 and z<r*.72: q.append((y,z))
            z+=step
        y+=step*.87; k+=1
    return q
def waterbox(x0,x1,y,r,m=child):
    P=Part('wb'); s=1 if x1>x0 else -1; turn(P,[(r+.2,x0),(r+.2,x0+(x1-x0)*.55),(r*.86,x0+(x1-x0)*.86),(r*.5,x1),(.1,x1)],m,'x',y,Z,56); P.done()
def chiller():
    barrel(192,424,EY,ER,inside,grid(ER,-19,4,4.7),64); barrel(200,388,CY,CR,insidec,grid(CR,-9,13,4.7),62)
    waterbox(424,446,EY,ER); waterbox(192,180,EY,ER); waterbox(200,176,CY,CR); waterbox(388,399,CY,CR)
    P=Part('feet')
    for x in (222,392): P.box(x-4,F+7,Z-24,x+4,EY-16,Z+20,child,.6); P.box(x-7,F+7,Z-28,x+7,F+10,Z+26,child,.5)
    for x in (232,356): P.box(x-3,EY+ER-3,Z-30,x+3,CY-CR+5,Z-8,child,.5)
    P.done()
    # compressor: motor, gear case, volute with its inlet at the right
    y=-40; P=Part('comp'); P.cyl(y,Z,252,306,17,motorm,axis='x',seg=56); P.cyl(y,Z,247,253,18.4,motorm,axis='x',seg=56); P.cyl(y,Z,304,311,20,chil,axis='x',seg=56)
    for i in range(30):
        a=i*12; rbox(P,280,y+17.4,Z,46,2.4,1.1,motorm,a,'x',.1,about=(280,y,Z))
    P.cyl(y,Z,311,322,17,cast,axis='x',seg=56); turn(P,[(12,321),(21,322),(25.5,326),(27,332),(25.5,338),(20,342),(11,344),(11,350)],chil,'x',y,Z,64); P.cyl(y,Z,349,353,14,mgray,axis='x',seg=40); P.box(262,y+17,Z-9,292,y+30,Z+9,cast,1.2,3)
    P.box(258,CY+CR-3,Z-12,266,y-14,Z+12,child,.5); P.box(296,CY+CR-3,Z-12,304,y-15,Z+12,child,.5); P.done()
    for i in range(12): a=i*math.tau/12; Q=Part('vb'); Q.cyl(y+24.2*math.cos(a),Z+24.2*math.sin(a),326,342,1,steel,axis='x',seg=6,smooth=False); Q.done()
    # discharge into the condenser, suction from the evaporator
    P=Part('dis'); P.cyl(332,Z,CY+CR-2,y-16,8.5,chil,axis='y',seg=36); P.cyl(332,Z,CY+CR-1,CY+CR+2.4,12,mgray,axis='y',seg=36); P.done()
    sx=412; e=elbow(sx,y,Z,9.5,chil,-1,-1,15); pipe('x',352,sx-e,y,Z,9.5,chil); openpipe('y',EY+ER-2,y-e,sx,Z,9.5,chil,inside,52,1.6); flange('y',-112,sx,Z,9,mgray,2.2)
    # liquid line with the expansion valve
    P=Part('exv'); P.cyl(222,Z+4,EY+ER-3,CY-CR+2,4.6,copper,axis='y',seg=28); P.cyl(222,Z+4,-120,-111,7,brass,axis='y',seg=8,smooth=False); P.cyl(222,-115.5,Z+8,Z+20,2.6,brass,seg=18); P.box(213,-123,Z+19,231,-108,Z+31,slate,1.4,3); P.done(); SPOT['exv']=(222,-115.5,Z+31.3)
    # its own panel
    P=Part('cpan'); P.box(188,-66,Z+2,234,-30,Z+14,lgray,1.2,3); P.box(207,-70,Z-6,215,-34,Z+3,child,.4); P.done(); decal('panel',189,-65,Z+14.2,44); SPOT['panel']=(189,-65,Z+14.4)
    decal('chiller',300,EY-ER-9.6,Z+26,62) if 0 else None
    P=Part('plate'); P.box(262,-129.6,Z+20.6,340,-113.8,Z+22,plastic,.3); P.box(270,-126,Z-10,273,-117,Z+21,child,.2); P.box(330,-126,Z-10,333,-117,Z+21,child,.2); P.done(); decal('chiller',263,-129.1,Z+22.2,76)
# ---------------------------------------------------------------- pumps: in line, motor on top, with an open coupling
def pump(x,name):
    y=EY; P=Part('pmp'); turn(P,[(9,y-15),(17,y-13),(19.5,y-6),(20,y),(19.5,y+6),(17,y+12),(9,y+15)],motorm,'y',x,Z,56); P.cyl(x,Z,F+7,y-13,12,cast,axis='y',seg=36,r2=9); P.cyl(x,Z,y+13,y+18,11,cast,axis='y',seg=36)
    for s in (-1,1): P.cyl(y,Z,min(x+s*15,x+s*24),max(x+s*15,x+s*24),PR+.4,motorm,axis='x',seg=36)
    for i in range(3): a=math.radians(80+i*120+50); P.cyl(x+10*math.cos(a),Z+10*math.sin(a),y+17,y+33,1.7,cast,axis='y',seg=12)
    P.cyl(x,Z,y+17,y+34,2.6,shaftm,axis='y',seg=20); P.cyl(x,Z,y+33,y+37,14,motorm,axis='y',seg=44); P.cyl(x,Z,y+37,y+72,12.4,motorm,axis='y',seg=44)
    for i in range(26): a=i*math.tau/26; rbox(P,x+13*math.cos(a),y+54,Z+13*math.sin(a),2.6,31,.9,motorm,-math.degrees(a),'y',.1)
    P.cyl(x,Z,y+71,y+78,14,cast,axis='y',seg=44,r2=11.5); P.box(x-7,y+46,Z+12,x+7,y+62,Z+19,cast,.8,3); P.done()
    P=Part('cpl'); P.cyl(x,Z,y+21,y+30,5.6,steel,axis='y',seg=30); P.done(); SPOT['cpl'+name]=(x,y+25.5,Z)
    for s in (-1,1): flange('x',x+s*25,y,Z,PR)
    wire([(x+4,y+47,Z+19),(x+5,y+34,Z+26),(x+16,y+20,Z+24),(x+22,F+20,Z+10),(x+22,F+2,Z+4)],mgray,1.5,key='cond')
def valve(x,y,name,front=False):
    """Butterfly valve in a pipe along x with its actuator; the dial shows the position"""
    P=Part('vlv'); P.cyl(y,Z,x-4,x+4,PR+4.6,cast,axis='x',seg=44); yy=y-8.5 if front else y+PR+10; zz=Z+PR+20 if front else Z+12
    if front: P.cyl(x,y,Z+PR+3,Z+PR+9,2.8,brass,seg=18); P.box(x-13,yy,Z+PR+7,x+13,yy+17,zz,slate,1.8,3)
    else: P.cyl(x,Z,y+PR+3,y+PR+11,2.8,brass,axis='y',seg=18); P.box(x-13,yy,Z-10,x+13,yy+17,zz,slate,1.8,3)
    P.done()
    for s in (-1,1): flange('x',x+s*6.6,y,Z,PR-.4)
    decal('act',x-8,yy+.6,zz+.2,16); SPOT['dial'+name]=(x,yy+8.6,zz+.5)
    if not front: wire([(x+11,yy+3,Z+2),(x+18,yy-2,Z-6),(x+22,yy+10,Z-20)],black,.9,key='cab')
def band(name,x,y,w,up=False):
    """Label around a pipe"""
    P=Part('bnd'); W,H=META[name]; h=H*w/W
    if up: o=decal(name,0,0,0,w); o.rotation_euler=(0,-math.pi/2,0); o.location=v(x+h/2,y-w/2,Z+PR+1.4); P.box(x-h/2,y-w/2,Z+PR-1,x+h/2,y+w/2,Z+PR+1.2,lgray,.2)
    else: decal(name,x-w/2,y-h/2,Z+PR+1.4,w); P.box(x-w/2,y-h/2,Z+PR-1,x+w/2,y+h/2,Z+PR+1.2,lgray,.2)
    P.done()
# ---------------------------------------------------------------- the two water loops
XB,XT,XS,XR=30,172,437,640; YA=36; YB=-52
def loops():
    # tower basin -> pump -> condenser
    e=PR*1.5; openpipe('y',EY+e,R0+12,XB,Z,PR,cws,ping); elbow(XB,EY,Z,PR,cws,1,1); openpipe('x',XB+e,61,EY,Z,PR,cws,ping); pump(86,'cw'); openpipe('x',112,146-e,EY,Z,PR,cws,ping); elbow(146,EY,Z,PR,cws,-1,1); openpipe('y',EY+e,CY-6-e,146,Z,PR,cws,ping); elbow(146,CY-6,Z,PR,cws,1,-1); pipe('x',146+e,178,CY-6,Z,PR,cws)
    # condenser -> riser -> spray pipe of the tower
    openpipe('y',CY+CR-6,118-e,XT+13,Z,PR,cwr,ping); flange('y',CY+CR+6,XT+13,Z,PR); elbow(XT+13,118,Z,PR,cwr,-1,-1); pipe('x',140,XT+13-e,118,Z,PR,cwr); flange('x',154,118,Z,PR)
    # evaporator -> riser -> coil on the roof
    openpipe('y',EY+ER-4,58,XS,Z,PR,chws,pinc); flange('y',EY+ER+7,XS,Z,PR)
    # coil -> valve -> riser -> pump -> evaporator
    openpipe('y',YA+e,58,XS+28,Z,PR,chwr,pinc); elbow(XS+28,YA,Z,PR,chwr,1,1); openpipe('x',XS+28+e,533,YA,Z,PR,chwr,pinc); valve(546,YA,'coil',True); openpipe('x',559,XR-e,YA,Z,PR,chwr,pinc); elbow(XR,YA,Z,PR,chwr,-1,-1); openpipe('y',EY+e,YA-e,XR,Z,PR,chwr,pinc); elbow(XR,EY,Z,PR,chwr,-1,1); openpipe('x',568,XR-e,EY,Z,PR,chwr,pinc); pump(541,'ch'); openpipe('x',453,515,EY,Z,PR,chwr,pinc); pipe('x',444,454,EY,Z,PR,chwr)
    # bypass
    openpipe('x',XS+PR-1,526,YB,Z,PR,chws,pinc); valve(539,YB,'byp'); openpipe('x',552,XR-PR+1,YB,Z,PR,chwr,pinc)
    for x,y in ((XS,YB),(XR,YB)): P=Part('tee'); P.cyl(x,Z,y-13,y+13,PR+1.6,chws if x==XS else chwr,axis='y',seg=40); s=1 if x==XS else -1; P.cyl(y,Z,min(x,x+s*14),max(x,x+s*14),PR+1.6,chws if x==XS else chwr,axis='x',seg=40); P.done()
    hanger(480,YB,Z,PR); hanger(596,YB,Z,PR)
    P=Part('sleeve')
    for x,m in ((XB,cws),(XT+13,cwr),(XS,chws),(XR,chwr)): P.cyl(x,Z,R0-.2,R0+5,PR+4.4,galv2,axis='y',seg=40); P.cyl(x,Z,-4,.2,PR+3,galv2,axis='y',seg=40)
    P.done()
    band('chws',XS,-20,24,True); band('chwr',XR,-100,24,True); band('cws',XB,-96,22,True); band('cwr',XT+13,-30,22,True); band('byp',596-26,YB-0,26) if 0 else None
    sensor(XS-PR-1,-88,Z,dx=-1,dy=0,L=5) if 0 else sensor(XS+PR,-96,Z,dx=1,dy=0,L=6); sensor(600,EY+PR,Z,dy=1,L=6); sensor(128,EY+PR,Z,dy=1,L=6); sensor(XT+13+PR,58,Z,dx=1,dy=0,L=6)
    # flow meter before the evaporator
    P=Part('fm'); P.cyl(EY,Z,478,498,PR+2.6,lgray,axis='x',seg=40); P.cyl(488,Z,EY+PR,EY+PR+9,2.2,steel,axis='y',seg=14); P.box(479,EY+PR+8,Z-8,497,EY+PR+22,Z+8,white,1.6,3); P.done(); SPOT['fm']=(480,EY+PR+10,Z+8.2)
    # differential pressure sensor across the coil
    P=Part('dps'); P.box(396,24,Z+2,416,44,Z+14,white,1.4,3); P.box(402,R0,Z+6,410,24,Z+9,galv2,.2); P.done(); wire([(416,39,Z+8),(424,39,Z+9),(XS-PR+1,39,Z+4)],copper,1,key='dp'); wire([(416,30,Z+8),(426,28,Z+16),(XS,27,Z+18),(XS+17,29,Z+14),(XS+24,33,Z+7)],copper,1,key='dp'); SPOT['dp']=(406,34,Z+14.3)
    # gauges on the pump
    for x in (516,566): P=Part('gg'); P.cyl(x,Z,EY+PR,EY+PR+10,1,brass,axis='y',seg=12); P.cyl(x,EY+PR+15,Z-2,Z+3,6.4,black,seg=36); P.done(); decal('gauge',x-5.8,EY+PR+9.2,Z+3.2,11.6)
# ---------------------------------------------------------------- walls: controller, drives, tank
def wallgear():
    P=Part('bas'); P.box(432,-124,0,478,-72,12,lgray,1.2,3); P.done(); decal('bas',434,-122,12.2,42); SPOT['bas']=(434,-122,12.4)
    for x,n,k in ((560,'vp','vp'),(48,'vct','vct')): y=-118 if n=='vp' else -64; P=Part('vfd'); P.box(x-1,y-1,0,x+31,y+47,14,slate,1.6,3); P.done(); decal(n,x,y,14.2,30); SPOT[k]=(x,y,14.4); wire([(x+15,y+47,6),(x+15,-1,6)],mgray,1.5,key='cond')
    wire([(462,-72,5),(462,-1,5)],mgray,1.5,key='cond'); wire([(575,-113,6),(575,F+2,6)],mgray,1.5,key='cond')
    P=Part('tank'); turn(P,[(.1,F+16),(9,F+17),(13,F+22),(13,F+58),(9,F+63),(.1,F+64)],red,'y',664,40,44); P.cyl(664,40,F,F+18,8,cast,axis='y',seg=30); P.cyl(664,40,F+63,F+76,1.5,copper,axis='y',seg=14); P.done()
    P=Part('ext'); turn(P,[(.1,-128),(6,-127),(7,-124),(7,-100),(5,-95),(2,-93),(.1,-93)],red,'y',128,9,34); P.box(125.6,-93,7,130.4,-89,11,black,.4); P.done()
# ---------------------------------------------------------------- cooling tower, open in front
TX0,TX1,TZ0,TZ1=10,150,30,138; FY=147; TCX,TCZ,TR=80,84,43
def tower():
    P=Part('tw'); t=1.4; b=24
    for x in (TX0+4,TX1-10):
        for z in (TZ0+4,TZ1-10): P.box(x,R0,z,x+6,b,z+6,galv2,.3)
    P.box(TX0,b,TZ0,TX1,b+2,TZ1,twr,0); P.box(TX0,b,TZ0,TX1,136,TZ0+t,twr,0)
    for x in (TX0,TX1-t): P.box(x,b,TZ0,x+t,46,TZ1,twr,0); P.box(x,66,TZ0,x+t,136,TZ1,twr,0); P.box(x,46,TZ0,x+t,66,TZ0+4,twr,0); P.box(x,46,TZ1-4,x+t,66,TZ1,twr,0)
    P.box(TX0,134.6,TZ0,TCX-TR,136,TZ1,twr,0); P.box(TCX+TR,134.6,TZ0,TX1,136,TZ1,twr,0); P.box(TX0,134.6,TZ0,TX1,136,TCZ-TR,twr,0)
    for q in ((TX0,TX0+t),(TX1-t,TX1)): P.box(q[0]-.2,b,TZ1-.4,q[1]+.2,46,TZ1+.6,cut,0); P.box(q[0]-.2,66,TZ1-.4,q[1]+.2,136,TZ1+.6,cut,0)
    P.box(TX0,b-.2,TZ1-.4,TX1,b+2.2,TZ1+.6,cut,0); P.box(TX0,134.4,TZ1-.4,TX1,136.2,TZ1+.6,cut,0); P.box(TX0+t,b+2,TZ0+t,TX1-t,b+3,TZ1-.5,basinm,0); P.box(TX0+t,b+2,TZ0+t,TX1-t,45,TZ0+t+.5,basinm,0); P.done()
    P=Part('louv')
    for x in (TX0+.7,TX1-.7):
        for k in range(4): rbox(P,x,48.6+k*5,84,7,1,100,galv2,-32 if x<80 else 32,'z',.05)
    P.done()
    # fill: thin waved sheets; in front the edges of the sheets are visible
    P=Part('fill'); n=44
    for i in range(n):
        x=TX0+4+i*(TX1-TX0-8)/(n-1); m=fill if i%2 else fill2; f=[]; k=9; A=[]; B=[]
        for j in range(k+1): y=68+j*34/k; o=1.5*(1 if j%2 else -1); A.append(P.bm.verts.new(v(x+o,y,TZ1-8))); B.append(P.bm.verts.new(v(x+o,y,TZ0+3)))
        for j in range(k): f.append(P.bm.faces.new((A[j],A[j+1],B[j+1],B[j])))
        P._finish(f,m); 
        for j in range(k): rbox(P,x,68+(j+.5)*34/k,TZ1-7.8,.9,34/k+.4,.7,m,(38 if j%2 else -38)*(-1),'z',0) if 0 else None
    P.box(TX0+t,66,TZ0+2,TX1-t,67.6,TZ1-7,galv2,0); P.done()
    P=Part('spray'); P.cyl(118,Z,TX0+10,TX1-2,5,cwr,axis='x',seg=30); P.cyl(118,Z,TX0+8,TX0+10.4,5.6,cwr,axis='x',seg=30)
    for x in range(int(TX0)+20,int(TX1)-6,19): P.cyl(x,Z,109,114,1.4,brass,axis='y',seg=12); P.cyl(x,Z,106.5,109.4,3.2,brass,axis='y',seg=18,r2=1.4); SPOT.setdefault('noz',[]).append(x)
    P.done()
    P=Part('elim')
    for i in range(34): x=TX0+4+i*4; rbox(P,x,128.4,84,.9,5,100,elim,28,'z',0); rbox(P,x,124.6,84,.9,5,100,elim,-28,'z',0)
    P.done()
    P=Part('cylf'); a0,a1=arc(70,58); turn(P,[(TR+2,135.6),(TR,141),(TR,160),(TR+1.8,163)],twr,'y',TCX,TCZ,60,a0,a1); turn(P,[(TR+.4,163),(TR-1.4,160),(TR-1.4,141),(TR+.6,135.6)],twri,'y',TCX,TCZ,60,a0,a1); turn(P,[(TR+.4,163),(TR+1.8,163)],twr,'y',TCX,TCZ,60,a0,a1)
    for a in (a0,a1): x,z=TCX+(TR-.7)*math.cos(a),TCZ+(TR-.7)*math.sin(a); P.box(x-1.2,135.6,z-1.2,x+1.2,163,z+1.2,cut,0)
    P.done()
    P=Part('fmot'); P.cyl(TCX,TCZ,132,143,7,motorm,axis='y',seg=36); P.box(TCX-TR+1,135,TCZ-3,TCX+TR-1,138.6,TCZ+3,galv2,.2); P.done()
    P=Part('sign'); P.box(52,27.4,TZ1+.6,112,43.6,TZ1+1.6,plastic,.2); P.done(); decal('tower',53,28,TZ1+1.8,58)
    P=Part('mk'); P.cyl(TX0-8,Z-20,R0,40,1.6,copper,axis='y',seg=16); P.cyl(40,Z-20,TX0-8,TX0+12,1.6,copper,axis='x',seg=16); P.box(TX0-12,28,Z-24,TX0-4,34,Z-16,brass,.6); P.done(); wire([(TX0+12,40,Z-20),(TX0+20,40,Z-20),(TX0+28,38,Z-20)],brass,.7,key='rod'); P=Part('flo'); P.bm; turn(P,[(.1,34),(3.6,35),(5,38),(3.6,41),(.1,42)],copper,'y',TX0+30,Z-20,24); P.done()
def fanwheel(turnby,smear=0):
    P=Part('fan'); P.cyl(TCX,TCZ,143,151,7.4,slate,axis='y',seg=36); P.cyl(TCX,TCZ,151,154,7.4,slate,axis='y',seg=36,r2=3)
    for i in range(6):
        a=math.radians(turnby+i*60); n=8; A=[]; B=[]
        for j in range(n+1):
            r=6+(TR-9)*j/n; tw=math.radians(46-22*j/n); c=6.2+3*math.sin(math.pi*min(1,.25+j/n*.8)); ca,sa=math.cos(a),math.sin(a); dx,dz=-sa,ca
            for s,L in ((-1,A),(1,B)): L.append(P.bm.verts.new(v(TCX+r*ca+s*c*math.cos(tw)*dx,FY+s*c*math.sin(tw),TCZ+r*sa+s*c*math.cos(tw)*dz)))
        P._finish([P.bm.faces.new((A[j],A[j+1],B[j+1],B[j])) for j in range(n)],blade,True)
    o=P.done(); o.modifiers.new('s','SOLIDIFY').thickness=.8*S; return o
# ---------------------------------------------------------------- air handler on the roof, open in front: filter, coil, fan
AX0,AX1,AY0,AY1,AZ0,AZ1=358,652,58,140,34,136
def ahu():
    P=Part('stand')
    for x in (AX0+8,AX0+140-0,AX1-14):
        for z in (AZ0+6,AZ1-12):
            if x==AX0+140 and z>100: continue
            P.box(x,R0,z,x+5,AY0-4,z+5,galv2,.3); P.box(x-3,R0,z-3,x+8,R0+1.6,z+8,galv2,.3)
    P.box(AX0,AY0-5,AZ0+6,AX1,AY0-.5,AZ0+11,galv2,.3); P.box(AX0,AY0-5,AZ1-7,AX1,AY0-.5,AZ1-2,galv2,.3); P.done()
    lined(AX0,AY1-5,AZ0,AX1,AY1,AZ1,'y','+z'); lined(AX0,AY0,AZ0,AX1,AY0+5,AZ1,'y','+z'); lined(AX0,AY0+5,AZ0,AX1,AY1-5,AZ0+5,'z')
    lined(AX1-5,AY0+5,AZ0+5,AX1,AY1-5,AZ1,'x','+z') if 0 else None
    P=Part('hood'); P.box(AX0-1,AY0+8,AZ0+8,AX0+1,AY1-8,AZ0+10,galv,0)
    for k in range(6): rbox(P,AX0+2,AY0+14+k*11,85,9,1,90,galv2,30,'z',.05)
    P.done()
    P=Part('filt'); P.box(384,AY0+5,AZ0+5,398,AY0+7,AZ1-1,galv,0); P.box(384,AY1-7,AZ0+5,398,AY1-5,AZ1-1,galv,0); n=26
    q=[]
    for i in range(n+1): z=AZ0+6+i*(AZ1-AZ0-8)/n; q.append((386 if i%2 else 396,z))
    f=[]; A=[P.bm.verts.new(v(x,AY0+7,z)) for x,z in q]; B=[P.bm.verts.new(v(x,AY1-7,z)) for x,z in q]
    for i in range(n): f.append(P.bm.faces.new((A[i],A[i+1],B[i+1],B[i])))
    P._finish(f,white); P.box(383,AY0+5,AZ1-2.4,399,AY1-5,AZ1-1,lgray,.2); P.done()
    # coil: fins, copper bends at the front
    x0,x1=XS-9,XS+37; P=Part('coil')
    for i in range(20): x=x0+3+i*(x1-x0-6)/19; P.box(x-.35,AY0+8,AZ0+7,x+.35,AY1-8,AZ1-6,finh,0)
    P.box(x0,AY0+5,AZ0+6,x1,AY0+8,AZ1-3,galv,.2); P.box(x0,AY1-8,AZ0+6,x1,AY1-5,AZ1-3,galv,.2)
    for r in range(8):
        for k in range(4): xx=x0+7+k*10.6; yy=AY0+13+r*7.6; P.cyl(xx,yy,AZ1-7,AZ1-2.5,1.6,copper,seg=14)
    P.done()
    for r in range(8):
        for k in (0,2): xx=x0+7+k*10.6; yy=AY0+13+r*7.6; wire([(xx,yy,AZ1-3),(xx+2,yy,AZ1+.8),(xx+8.6,yy,AZ1+.8),(xx+10.6,yy,AZ1-3)],copper,1.6,key='bend')
    P=Part('hdr'); P.cyl(XS,Z+22,AY0-3,AY1-14,3.6,copper,axis='y',seg=24) if 0 else None; P.box(XS-11,AY0-4,Z-10,XS+39,AY0,Z+12,galv2,.4); P.box(x0-2,AY0+5,AZ1-1.5,x1+2,AY0+9,AZ1+1.5,galv2,.2); P.done()
    # plug fan with its motor, blowing to the right
    fx,fy=560,AY0+41; P=Part('pf'); P.box(536,AY0+5,AZ0+5,538,AY1-5,AZ1-1,galv,0) if 0 else None
    turn(P,[(20,536),(24,533),(26,533)],galv2,'x',fy,85,48); turn(P,[(20,536),(17,542),(17,548)],galv2,'x',fy,85,48); turn(P,[(29,548),(29,549.4),(6,549.4)],blade,'x',fy,85,48,smooth=False) if 0 else None
    P.cyl(fy,85,573,612,13,motorm,axis='x',seg=44); P.cyl(fy,85,611,616,11.5,cast,axis='x',seg=44)
    for i in range(22): rbox(P,593,fy+13.2,85,32,2,1,motorm,i*360/22,'x',.1,about=(593,fy,85))
    P.box(574,AY0+5,70,612,fy-12,100,cast,.6); P.done()
def plug(turnby):
    fx,fy=0,AY0+41; P=Part('plug'); P.cyl(fy,85,569,574,6,steel,axis='x',seg=30); turn(P,[(4,570.6),(29,570.6),(29,572),(4,572)],galv,'x',fy,85,56); turn(P,[(17,549),(29,551.5),(29,553),(17,550.6)],galv,'x',fy,85,56); n=9
    for i in range(n):
        a=math.radians(turnby+i*360/n); q=[]
        for t in range(6): u=t/5; r=17+12*u; b=a-.75*u; q.append((fy+r*math.cos(b),85+r*math.sin(b)))
        A=[P.bm.verts.new(v(551,y,z)) for y,z in q]; B=[P.bm.verts.new(v(571,y,z)) for y,z in q]; P._finish([P.bm.faces.new((A[j],A[j+1],B[j+1],B[j])) for j in range(5)],alu,True)
    o=P.done(); o.modifiers.new('s','SOLIDIFY').thickness=.7*S; return o
def wallfan():
    P=Part('fwall'); plate_hole(P,534,AY0+5,AY1-5,AZ0+5,AZ1-1,AY0+41,85,24,galv); plate_hole(P,535.2,AY0+5,AY1-5,AZ0+5,AZ1-1,AY0+41,85,24,galv); P.box(533.6,AY0+5,AZ1-1.4,535.6,AY1-5,AZ1-.6,cut,0); P.done()
# ---------------------------------------------------------------- build
FA=float(args.get('fan',12)); PA=float(args.get('plug',0))
building(); chiller(); loops(); wallgear(); tower(); fanwheel(FA); ahu(); wallfan(); plug(PA)
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.95))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-160,560,980),(280,40,60),420,float(args.get('key',46000)),'#fff6ea'); area((900,260,960),(320,20,40),520,float(args.get('fill',26000)),'#f1f6fb'); area((280,-60,1100),(280,-40,40),700,12000); area((330,-100,700),(330,-100,70),420,9000)
YAW,PITCH,DIST=float(args.get('yaw',21)),float(args.get('pitch',8)),2300; TX,TY,TZ=326,-14,76
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=math.radians(YAW),math.radians(PITCH)
o.location=v(TX+DIST*math.sin(a)*math.cos(b),TY+DIST*math.sin(b),TZ+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX,TY,TZ)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',456)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',756)); c.shift_x=float(args.get('sx',0)); c.shift_y=float(args.get('sy',-.012)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def around(pts,pad=2):
    q=[proj(p) for p in pts]; k=PX/FW; x=[a for a,_ in q]; y=[b for _,b in q]; return [math.floor((min(x)-pad)*k)/k,math.floor((min(y)-pad)*k)/k,math.ceil((max(x)+pad)*k)/k,math.ceil((max(y)+pad)*k)/k]
def corners(x0,y0,z0,x1,y1,z1): return [(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
AREAS={'fan':around(corners(TCX-TR-1,134,TCZ-TR,TCX+TR+1,156,TCZ+TR+1),1),'plug':around(corners(549,AY0+10,54,574,AY0+72,116),1)}
def matrix():
    mi=o.matrix_world.inverted(); k=FW*c.lens/36
    def cam(p): return mi@v(*p)
    z=cam((0,0,0)); d=[cam(e)-z for e in ((1,0,0),(0,1,0),(0,0,1))]; w=[-d[0].z,-d[1].z,-d[2].z,-z.z]; ox=FW/2-FW*c.shift_x; oy=FH/2+FW*c.shift_y
    mx=[k*q.x+ox*(-q.z) for q in (*d,z)]; my=[-k*q.y+oy*(-q.z) for q in (*d,z)]; s=w[3]; return [[round(q/s,9) for q in row] for row in (mx,my,w)]
if __name__=='__main__':
    json.dump({'M':matrix(),'spot3':SPOT,'areas':AREAS,'frame':[FW,FH]},open(HERE+'out/scene.json','w')); import time
    if 'area' in args: border(AREAS[args['area']])
    if 'crop' in args: border([float(z) for z in args['crop'].split(',')])
    if 'seq' in args:
        k=args['seq']; n=int(args.get('n',8)); border(AREAS[k]); period={'fan':60,'plug':40}[k]; make={'fan':fanwheel,'plug':plug}[k]
        for i in range(n):
            t=time.time()
            for ob in [q for q in bpy.data.objects if q.name.split('.')[0]==k]: bpy.data.objects.remove(ob)
            make((FA if k=='fan' else PA)+i*period/n); r.filepath=HERE+'seq/%s%02d.png'%(k,i); bpy.ops.render.render(write_still=True); print('DONE',k,i,round(time.time()-t,1),flush=True)
        raise SystemExit
    r.filepath=HERE+OUT; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')

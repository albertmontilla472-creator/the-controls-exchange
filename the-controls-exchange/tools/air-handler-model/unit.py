# Builds and renders the air handler with its front panels taken off, set up like a real unit. Own design; no real product is copied.
# 1 unit = about 0.42 in: the unit is 19 ft long, 6 ft high and 5 ft 4 in deep.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kit; from kit import *
bpy.ops.wm.read_factory_settings(use_empty=True)
from parts import *
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png')
random.seed(5); sc=bpy.context.scene
OA,RA,EA=float(args.get('oa',.2)),float(args.get('ra',.8)),float(args.get('ea',.2))      # damper positions 0..1
CLOSED=PASS=='closed'
# ---------------------------------------------------------------- materials
skin=mat('skin','#dfe2e2',.42,.05,bump=.03,bscale=200); liner=mat('liner','#cfd4d6',.42,.55,bump=.05,bscale=24); galv=mat('galv','#bcc3c7',.36,.85,bump=.06,bscale=26); galv2=mat('galv2','#a2aaaf',.4,.8,bump=.05,bscale=26); alu=mat('alu','#d6dadc',.32,.9)
steel=mat('steel','#b4babf',.28,1); dark=mat('dark','#0b0c0d',.8); black=mat('black','#1a1c1e',.5); copper=cop; finh=mat('finh','#d3d7d9',.34,.8); finc=mat('finc','#7fa9b8',.4,.5); stain=mat('stain','#c4c9cc',.2,1); base=mat('base','#8d959a',.42,.75,bump=.05,bscale=30); conc=mat('conc','#bdb9b1',.9,bump=.35,bscale=70); gasket=mat('gasket','#5d6468',.85)
DIRTY='dirty' in args; media=mat('media','#7d7362' if DIRTY else '#dfe2df',.95,bump=.3,bscale=300); card=mat('card','#cbbf9f',.9); mesh=mat('mesh','#a9b0b5',.4,.7)
motorm=mat('motorm','#4a5f6d',.42,.2,bump=.05,bscale=300); housing=mat('housing','#b3babe',.38,.8,bump=.06,bscale=24); wheelm=mat('wheelm','#c3cacd',.42,.5); shaftm=mat('shaftm','#a9b0b4',.3,1); cast=mat('cast','#3f474d',.55,.3); belt=mat('belt','#191a1b',.7); flexm=mat('flexm','#34383b',.85,bump=.2,bscale=120); angle=mat('angle','#7f888d',.42,.7)
white=mat('white','#eceeed',.4); lgray=mat('lgray','#d6dadc',.42); mgray=mat('mgray','#8d959b',.5); slate=mat('slate','#4a535b',.45); red=mat('red','#c22a22',.4); yellow=mat('yellow','#eec32b',.45); wallc=mat('wallc','#dcdad3',.9,bump=.25,bscale=50); brick=mat('brick','#a5705a',.9,bump=.5,bscale=50); cmu=mat('cmu','#a9a8a3',.95,bump=.7,bscale=80); foamb=mat('foamb','#d9c9a0',.9,bump=.3,bscale=90); mortar=mat('mortar','#c3bdb2',.95,bump=.4,bscale=70)
wool=mat('wool','#e2cf8e',.95,bump=.9,bscale=70); fsk=mat('fsk','#c9cdd0',.36,.8,bump=.45,bscale=16); capil=mat('capil','#c98a55',.3,1); spring=mat('spring','#6d757b',.4,.6); clear=mat('clear','#dfe9ee',.05,trans=.92,ior=1.12); glass=mat('glass','#3a464d',.08,.2,coat=.6); grayb=mat('grayb','#9aa3a8',.45,.1)
SPOT={}
def rbox(P,cx,cy,cz,sx,sy,sz,m,ang=0,axis='z',bev=.1,about=None):
    """A box that is turned around the scene's x, y or z axis (degrees), about its center or another point"""
    old=set(P.bm.verts); P.box(cx-sx/2,cy-sy/2,cz-sz/2,cx+sx/2,cy+sy/2,cz+sz/2,m,bev,1); new=[q for q in P.bm.verts if q not in old]
    if ang:
        a={'x':'X','y':'Z','z':'Y'}[axis]; sg=-1 if axis=='z' else 1; c=v(*(about or (cx,cy,cz))); bmesh.ops.rotate(P.bm,cent=c,matrix=Matrix.Rotation(math.radians(ang)*sg,3,a),verts=new)
def lathe(P,cx,cy,pts,m,seg=48):
    """pts: list of (r,z); turned around a line parallel to z"""
    rings=[[P.bm.verts.new(v(cx+r*math.cos(i*math.tau/seg),cy+r*math.sin(i*math.tau/seg),z)) for i in range(seg)] for r,z in pts]; new=[]
    for a,b in zip(rings,rings[1:]):
        for i in range(seg): j=(i+1)%seg; new.append(P.bm.faces.new((a[i],a[j],b[j],b[i])))
    P._finish(new,m,True); bmesh.ops.recalc_face_normals(P.bm,faces=new)
def poly(P,pts,m): f=P.bm.faces.new([P.bm.verts.new(v(*q)) for q in pts]); P._finish([f],m); return f
def screw(x,y,z,r=1.1,m=steel): P=Part('sc'); P.cyl(x,y,z,z+.8,r,m,seg=6,smooth=False); P.done()
def blade(P,cx,cy,w,z0,z1,ang,m=galv):
    """Airfoil blade, long side along z; ang 0 = upright"""
    n=8; a=math.radians(ang); pts=[]
    for s in (1,-1):
        for i in range(n): t=i/n; u=s*(1-2*t)*w/2; h=s*1.5*math.sqrt(max(0,1-(1-2*t)**2)); pts.append((u,h))
    pr=[(cx+u*math.sin(a)+h*math.cos(a),cy+u*math.cos(a)-h*math.sin(a)) for u,h in pts]; f=[]
    A=[P.bm.verts.new(v(x,y,z0)) for x,y in pr]; B=[P.bm.verts.new(v(x,y,z1)) for x,y in pr]
    for i in range(len(pr)): j=(i+1)%len(pr); f.append(P.bm.faces.new((A[i],A[j],B[j],B[i])))
    P._finish(f,m,True); e=[P.bm.faces.new(A),P.bm.faces.new(B)]; P._finish(e,galv2); bmesh.ops.recalc_face_normals(P.bm,faces=f+e)
L=536; H=170; D=150; T=5; POSTS=(108,336); SPLITS=(108,226,336)
def frame():
    """Casing: base rail, floor, back, roof, ends; the front panels are off, so the frame of the unit shows"""
    P=Part('base')
    for z0,z1 in ((0,5),(D-5,D)): P.box(0,-13,z0,L,0,z1-3.6 if z0 else z1,base,.3); P.box(0,-13.4,z0,L,-12.4,z1,base,.2); P.box(0,-1,z0,L,0,z1,base,.2)
    for x in (0,L-3): P.box(x,-13,2,x+3,0,D-2,base,.3)
    P.done(); P=Part('pad'); P.box(-22,-24,-14,L+300,-13.4,D+58,conc,1.2,3); P.done()
    for x in (16,SPLITS[1]-9,SPLITS[1]+9,L-16):                                   # lifting lugs
        P=Part('lug'); P.box(x-6,-11,D-.4,x+6,-2,D+1.2,galv2,.5,2); P.cyl(x,-6.4,D+1,D+1.35,2.1,dark,seg=22); P.done()
        for a in (-4.4,4.4): screw(x+a,-9.4,D+1.1,.7)
    P=Part('shell'); P.box(0,0,0,L,T,D,skin,.3); P.box(1,T-.3,1,L-1,T+.2,D-.4,liner,0); P.box(0,0,0,L,H,T,skin,.3); P.box(1,T,T-.3,L-1,H-T,T+.2,liner,0)
    P.done()
    hx0,hx1,hz0,hz1=45,101,26,112; P=Part('roof')                                # roof with the opening for the return air
    for a in ((0,0,hx0,D),(hx1,0,L,D),(hx0,0,hx1,hz0),(hx0,hz1,hx1,D)): P.box(a[0],H-T,a[1],a[2],H,a[3],skin,0); P.box(a[0],H-T-.3,a[1]+T,a[2],H-T,a[3]-1,liner,0)
    P.done()
    for x0,x1,y0,y1,z0,z1 in ((0,T,26,146,12,138),(L-T,L,104,158,34,112)):         # ends with their openings
        P=Part('end')
        for a in ((T,y0,0,D),(y1,H-T,0,D),(y0,y1,0,z0),(y0,y1,z1,D)): P.box(x0,a[0],a[2],x1,a[1],a[3],skin,0); P.box(x0-.25 if x0 else x1-.1,a[0],a[2]+1,x0 if x0 else x1+.25,a[1],a[3]-1,liner,0)
        P.done()
    P=Part('ribs')                                                               # joints of the panels, inside and outside
    for x in SPLITS: P.box(x-1.6,T,T,x+1.6,H-T,T+1.2,galv,.2); P.box(x-1.6,H-T-1.2,T,x+1.6,H-T,D-4,galv,.2); P.box(x-.35,H-.1,0,x+.35,H+.25,D,gasket,0); P.box(x-3.4,H,0,x-.35,H+.5,D,skin,.15); P.box(x+.35,H,0,x+3.4,H+.5,D,skin,.15)
    for x in (166,282,436): P.box(x-.2,T,T,x+.2,H-T,T+.35,mgray,0)
    P.done()
    for x in SPLITS:
        for z in range(14,D,30):
            for s in (-2,2): Q=Part('sc2'); Q.cyl(x+s,z,H+.4,H+1,.6,steel,axis='y',seg=6,smooth=False); Q.done()
    # frame of the front: rails above and below, posts, a gasket where the panels sit
    P=Part('front'); P.box(0,0,D-T,L,T,D,skin,.35); P.box(0,H-T,D-T,L,H,D,skin,.35)
    for x in (T/2,L-T/2,*POSTS): P.box(x-T/2,T-.5,D-T,x+T/2,H-T+.5,D,skin,.35)
    P.done(); P=Part('gask'); e=[0,*POSTS,L]
    for a,b in zip(e,e[1:]):
        x0=a+(T if a==0 else T/2); x1=b-(T if b==L else T/2)
        for q in ((x0-1.8,T-1.8,x1+1.8,T-.8),(x0-1.8,H-T+.8,x1+1.8,H-T+1.8),(x0-1.8,T-1.8,x0-.8,H-T+1.8),(x1+.8,T-1.8,x1+1.8,H-T+1.8)): P.box(q[0],q[1],D-.1,q[2],q[3],D+.35,gasket,0)
    P.done()
    for a,b in zip(e,e[1:]):
        n=max(2,round((b-a)/46))
        for i in range(n):
            x=a+8+(b-a-16)*i/(n-1)
            for y in (3.9,H-3.9): Q=Part('clip'); Q.cyl(x,y,D-.2,D+.12,.7,dark,seg=14); Q.done()
def closed():
    """The front panels with their doors, as you find the unit in the mechanical room"""
    def panel(x0,x1): P=Part('pan'); P.box(x0+.4,1.2,D,x1-.4,H-1.2,D+1.6,skin,.5,2); P.done()
    e=(0,20,92,SPLITS[0],162,198,222,288,SPLITS[2],346,434,L)
    for a,b in zip(e,e[1:]): panel(a,b)
    def door(x0,x1,y0,y1,left,win=True):
        P=Part('door'); z=D+1.6; P.box(x0,y0,z,x1,y1,z+1.8,skin,.5,2); w=2.6
        for q in ((x0-w,y0-w,x0,y1+w),(x1,y0-w,x1+w,y1+w),(x0,y0-w,x1,y0),(x0,y1,x1,y1+w)): P.box(q[0],q[1],z,q[2],q[3],z+1.1,alu,.25)
        if win:
            cx,cy=(x0+x1)/2,y0+(y1-y0)*.68; P.box(cx-10,cy-12,z+1.7,cx+10,cy+12,z+2.7,alu,.4); P.box(cx-7.6,cy-9.6,z+2.6,cx+7.6,cy+9.6,z+2.85,glass,.1)
        h=x1+1.2 if left else x0-1.2; k=x0+5.4 if left else x1-5.4
        for y in (y0+14,y1-14): P.box(h-1.4,y-5,z+1,h+1.4,y+5,z+2.6,black,.5); P.cyl(h,z+2.5,y-5,y+5,.9,black,axis='y',seg=12)
        for y in (y0+(y1-y0)*.26,y0+(y1-y0)*.8): P.cyl(k,y,z+1.6,z+4.4,1.5,black,seg=16); P.box(k-1.3,y-1.6,z+3.6,k+1.3,y+9.4,z+5.4,black,.9,3)
        P.done(); return (x0+x1)/2
    door(25,87,16,154,False); door(115,157,16,154,True); door(298,331,16,154,True); door(354,426,16,154,False)
    for x,y,r in ((174,146,4.4),(185,26,4.4),(246,144,6),(263,32,6)): P=Part('esc'); P.cyl(x,y,D+1.6,D+2.4,r+3,black,seg=36); P.done()
    face_at('plate',(486,132,D+1.8),(0,0,1),40); face_at('warn',(390,60,D+3.5),(0,0,1),19); face_at('flow',(180,86,D+1.8),(0,0,1),24)
    P=Part('switch'); P.box(438,84,D+1.6,446,97,D+4.6,galvp,.5); P.box(438.6,84.6,D+4.6,445.4,96.4,D+4.9,inox,.1); P.box(441.2,88.4,D+4.8,442.8,92.4,D+6.4,white,.3); P.done(); emt([(442,97,D+3),(442,H+7,D+3),(442,H+7,146)],1)
# ---------------------------------------------------------------- dampers
def damper(kind,x,y,span,z0,z1,n,pos,name):
    """Low leakage control damper: galvanized frame, airfoil blades with seals, linkage outside the frame. kind 'v': blades above each other; 'h': beside each other"""
    P=Part('dmp'); p=span/n; ang=pos*88; W=4.6
    if kind=='v':
        for s in (-1,1): P.box(x-W,y+s*(span/2+1)-1,z0-2,x+W,y+s*(span/2+1)+1,z1+2,galv,.2)
        for z in (z0-2,z1): P.box(x-W,y-span/2-1,z,x+W,y+span/2+1,z+1.2,galv,.2)
    else:
        for s in (-1,1): P.box(x+s*(span/2+1)-1,y-W,z0-2,x+s*(span/2+1)+1,y+W,z1+2,galv,.2)
        for z in (z0-2,z1): P.box(x-span/2-1,y-W,z,x+span/2+1,y+W,z+1.2,galv,.2)
    zl=z1+1.2; link_=[]
    for i in range(n):
        o=(i-(n-1)/2)*p; sg=1 if i%2 else -1; cx,cy=(x,y+o) if kind=='v' else (x+o,y); a=(sg*ang) if kind=='v' else 90+sg*ang
        blade(P,cx,cy,p*.985,z0+.4,z1-.4,a); al=math.radians(a); u=(math.sin(al),math.cos(al))
        for k in (-.27,.27):                                                      # pressed ribs along the blade
            for side in (-1,1): q=(cx+u[0]*k*p+side*u[1]*1.35,cy+u[1]*k*p-side*u[0]*1.35); P.cyl(q[0],q[1],z0+1,z1-1,.55,galv2,seg=8)
        P.cyl(cx,cy,z1-1,zl+3.6,.95,steel,seg=14); P.cyl(cx,cy,zl,zl+.8,1.9,brs,seg=18)
        r=3.6; al=math.radians(a+45); ex,ey=cx+r*math.sin(al),cy+r*math.cos(al); rbox(P,(cx+ex)/2,(cy+ey)/2,zl+2.2,1.5,r+2,.7,galv2,-math.degrees(al),'z',.2); P.cyl(ex,ey,zl+1.4,zl+3.4,.55,steel,seg=10); link_.append((ex,ey))
    for (ax,ay),(bx,by) in zip(link_,link_[1:]): d=math.hypot(bx-ax,by-ay); rbox(P,(ax+bx)/2,(ay+by)/2,zl+2.9,.9,d+1.4,.35,steel,-math.degrees(math.atan2(bx-ax,by-ay)),'z',0)
    P.done(); k=n//2; o=(k-(n-1)/2)*p; return ((x,y+o) if kind=='v' else (x+o,y)),zl
def dactuator(cx,cy,z,pos,flip,cable):
    """Direct coupled damper actuator: long body on the shaft, V clamp that turns with it, bracket against turning, cable"""
    zz=z+4; P=Part('dact'); lo,hi=(cy-19,cy+5) if flip>0 else (cy-5,cy+19); P.box(cx-5.6,lo,zz,cx+5.6,hi,zz+8,slate,1,3); P.box(cx-5.6,lo+(1.5 if flip>0 else 11),zz+7.8,cx+5.6,lo+(13 if flip>0 else 22.5),zz+8.5,lgray,.5,2); e=lo if flip>0 else hi
    P.box(cx-1.2,e-1.5,zz-4,cx+1.2,e+1.5,zz+2,galvp,.2); P.cyl(cx,cy,zz-4,zz+12,1.05,steel,seg=16); P.cyl(cx,cy,zz+8,zz+8.7,4.4,black,seg=30)
    for i in range(7): a=math.radians(-90*i/6); rbox(P,cx+3.7*math.sin(a),cy+3.7*math.cos(a),zz+8.8,.25,.9,.1,white,-math.degrees(a),'z',0)
    P.done(); whip([(cx+5.4,cable[0],zz+4),(cx+7.4,cable[0],zz+4.2),*cable[1:]],.62,blk)
    Q=Part('dcl'); rbox(Q,cx,cy+1.9,zz+9.6,1.5,6.6,1,yellow,-90*pos,'z',.25,about=(cx,cy,zz+9.6)); rbox(Q,cx,cy,zz+9.6,4.6,2.4,1.5,galvp,-90*pos,'z',.3,about=(cx,cy,zz+9.6)); Q.done()
# ---------------------------------------------------------------- filters, coils
FX0,FX1=117,122
def filters():
    P=Part('rack'); ys=(T+.8,57.6,110.4,163.2); zs=(T+1,50.6,96.2,141.8)
    for y in ys: P.box(FX0-2,y-.8,T,FX1+2,y+.8,D-T,galv,.15)
    for z in zs: P.box(FX0-1.4,T,z-.7,FX1+.6,H-T,z+.7,galv,.1)
    P.done()
    for y0,y1 in zip(ys,ys[1:]):
        for z0,z1 in zip(zs,zs[1:]):
            y,h,z,w=y0+1.1,y1-y0-2.2,z0+1,z1-z0-2; Q=Part('flt')
            for a in ((y,z,y+2.4,z+w),(y+h-2.4,z,y+h,z+w),(y,z,y+h,z+2.4),(y,z+w-2.4,y+h,z+w)): Q.box(FX0,a[0],a[1],FX1,a[2],a[3],card,.1)
            n=22; st=(w-4.8)/n; f=[]; pr=[]
            for i in range(n): pr+=[(FX1-.5,z+2.4+i*st),(FX0+.6,z+2.4+(i+.5)*st)]
            pr.append((FX1-.5,z+w-2.4)); A=[Q.bm.verts.new(v(x,y+2,q)) for x,q in pr]; B=[Q.bm.verts.new(v(x,y+h-2,q)) for x,q in pr]
            for i in range(len(pr)-1): f.append(Q.bm.faces.new((A[i],A[i+1],B[i+1],B[i])))
            Q._finish(f,media)
            for i in (1,2,3): Q.box(FX1-.5,y+2+i*(h-4)/4-.9,z+2,FX1+.1,y+2+i*(h-4)/4+.9,z+w-2,card,0)
            Q.box(FX1-.5,y+2,z+w/2-.9,FX1+.1,y+h-2,z+w/2+.9,card,0); Q.done()
def coil(x0,x1,y0,y1,rows,fin,name):
    """Fin and tube coil in its casing: tubes and return bends at the end, headers in front of it"""
    z0,z1=12,133; P=Part('coil'+name)
    for z in (z0-1,z1): P.box(x0-1.2,y0-3,z,x1+1.2,y1+3,z+.9,galv,.1)
    for y in (y0-3.1,y1+.1): P.box(x0-1.5,y,z0-1.3,x1+1.5,y+3,z1+1.2,galv,.2)
    for z in (T+.2,z1+1): P.box((x0+x1)/2-.6,T,z,(x0+x1)/2+.6,H-T,z+(7 if z<20 else 11),galv,.1)          # sheets that keep the air from going around the coil
    P.box((x0+x1)/2-.6,y1+3,T,(x0+x1)/2+.6,H-T,D-T,galv,.1)
    n=104; st=(z1-z0)/n
    for i in range(n): P.box(x0,y0,z0+i*st+.3,x1,y1,z0+i*st+.72,fin,0)
    P.box((x0+x1)/2-.8,y0,z0,(x0+x1)/2+.8,y1,z1,galv2,0); P.done()
    px=(x1-x0)/rows; ty=5.4; n=int((y1-y0-4)/ty); U=Part('ub'+name); r_=.98; pts={}
    for r in range(rows):
        cx=x0+(r+.5)*px
        for k in range(n):
            cy=y0+3.4+k*ty+(ty/2 if r%2 else 0)
            if cy<y1-1.6: U.cyl(cx,cy,z1+.8,z1+1.6,r_*1.3,cop,seg=14); pts[r,k]=(cx,cy)
    U.done()
    for (r,k),(ax,ay) in pts.items():                                            # bends between the rows and inside a row
        if 0<r<rows-1 and r%2==1 and (r+1,k) in pts and r+1<rows-1: bx,by=pts[r+1,k]
        elif k%2==0 and (r,k+1) in pts and r in ((0,rows-1) if rows>2 else ()) : continue
        elif rows==2 and r==0 and k%3 and (1,k) in pts: bx,by=pts[1,k]
        else: continue
        wire([(ax,ay,z1+1),(ax+(bx-ax)*.06,ay+(by-ay)*.06,z1+3.2),((ax+bx)/2,(ay+by)/2,z1+4.7),(bx-(bx-ax)*.06,by-(by-ay)*.06,z1+3.2),(bx,by,z1+1)],cop,r_,key='u')
    return pts,z1
def header(x,y0,y1,z,r,pts,row,z1,step=1):
    P=Part('hdr'); P.cyl(x,z,y0,y1,r,cop,axis='y',seg=28)
    for y in (y0,y1): P.cyl(x,z,y-.5 if y==y0 else y,y if y==y0 else y+.5,r*.92,cop,axis='y',seg=28)
    P.done()
    for (a,k),(cx,cy) in pts.items():
        if a==row and k%step==0 and y0<cy<y1: wire([(cx,cy,z1+.8),(cx,cy,z1+3),((cx+x)/2,cy,z-r*.5),(x,cy,z)],cop,.98,key='feed')
def cactuator(p,k,name,wire_to):
    """Actuator on the neck of a ball valve that sits in a vertical pipe; its scale looks to the viewer"""
    x,y,z=p; P=Part('act'); w,h,d=6.8*k,9.4*k,9*k; cy=y+3*k; z0=z+6.6*k; P.cyl(x,y,z,z0,2*k,brz,seg=20); P.cyl(x,y,z0-2.6*k,z0,3.4*k,galvp,seg=24); P.box(x-w-.8*k,cy-h-.8*k,z0-.6*k,x+w+.8*k,cy+h+.8*k,z0+.4*k,blk,.2); P.box(x-w,cy-h,z0,x+w,cy+h,z0+d*.52,slate,1*k,3); P.box(x-w*.98,cy-h*.98,z0+d*.5,x+w*.98,cy+h*.98,z0+d,lgray,1.1*k,3)
    P.cyl(cy+h*.45,z0+d*.3,x-w-3*k,x-w+.4,1.7*k,blk,axis='x',seg=18); P.cyl(cy+h*.45,z0+d*.3,x-w-4*k,x-w-2.4*k,2.1*k,blk,axis='x',seg=6,smooth=False)
    P.cyl(x,y,z0+d-.2,z0+d+.9*k,3.1*k,blk,seg=32); P.cyl(x,y,z0+d+.8*k,z0+d+1.5*k,1.2*k,inox,seg=20)
    for a,b in ((-1,1),(1,1),(1,-1),(-1,-1)): P.cyl(x+a*w*.82,cy+b*h*.86,z0+d-.1,z0+d+.16,.62*k,dgr,seg=14)
    P.done(); face_at('act',(x,cy,z0+d+.12),(0,0,1),12*k); SPOT['dial'+name]=(x,y,z0+d+1*k,4.6*k)
    whip([(x-w-3.6*k,cy+h*.45,z0+d*.3),(x-w-9*k,cy+h*.5,z0+d*.3),(wire_to[0],cy+h*1.2,wire_to[2]+4),wire_to],.8)
def package(coil_out,riser,r,t,name,sup,lab,kv):
    """The complete set of valves of one coil connection. sup: supply that comes in below; else return with the control valve"""
    (hx,hy,hz),(x,z)=coil_out,riser; up=(0,1,0); f=(0,0,1); R=r+t; top=340; m=cop
    if sup:
        tube([(hx,hy,hz),(hx,hy,z),(x,hy,z)],m,r,3.1*r); tube([(x,hy-1.9*r,z),(x,96,z)],m,r); union(((hx+x)/2+.6*r,hy,z),(1,0,0),r); y=hy+20*r/2
        P=Part('tee'); P.cyl(x,z,hy-1.95*r,hy+1.95*r,r*1.14,m,axis='y',seg=30); P.cyl(hy,z,x-1.95*r,x,r*1.14,m,axis='x',seg=30); [P.cyl(x,z,*sorted((hy+q*1.95*r,hy+q*2.05*r)),r*1.1,sold,axis='y',seg=30) for q in (-1,1)]; P.cyl(x,z,hy-2.05*r,hy-1.7*r,r*1.0,m,axis='y',seg=30); P.cyl(x,z,hy-2.75*r,hy-1.95*r,r*.86,brs,axis='y',seg=6,smooth=False); P.done()
        strainer((x,hy+9*r,z),(0,-1,0),r,(1,0,0) if r<2.5 else (-1,0,0)); ball_valve((x,hy+18*r,z),up,r,f); pt_plug((x+r*.9,hy+13.4*r,z),(1,0,0),.8); a=hy+22.5*r
        P=Part('dr'); dy=hy-2.75*r-2.4; P.cyl(x,z,dy,dy+2.6,.9,brs,axis='y',seg=14); P.done(); ball_valve((x,dy,z),up,.95,f,hblu,0); P=Part('cap'); P.cyl(x,z,dy-4.4,dy-2.2,1.3,brs,axis='y',seg=10); P.done()
    else:
        tube([(hx,hy,hz),(hx,hy,z),(x,hy,z),(x,236,z)] if hx!=x else [(hx,hy,hz),(hx,hy,z),(x,250,z)],m,r,3.1*r); c=hy+(15 if r<3 else 20); union((x,c,z),up,r); pt_plug((x+r*.9,c+3.2*r,z),(1,0,0),.8); c+=(15.5 if r<3 else 21)
        ball_body((x,c,z),r,kv); SPOT['valve'+name]=(x,c,z); cactuator((x,c,z),kv,name,(x-11*kv,H+9,146)); c+=(17 if r<3 else 23); balancer((x,c,z),up,r*.92,f); c+=(12 if r<3 else 17); ball_valve((x,c,z),up,r,f); a=c+5*r
    lagged([(x,a,z),(x,top,z)],r,t,jack,seams=30); label(lab,(x,(256 if r<2.5 else 252) if not sup else 214,z),(0,1,0),R,26 if r<3 else 30); 
    if not sup: thermo((x+R*.9,a+9,z),(0,0,1),11,s=.62,up=(1,0,0)) if 0 else None
def ball_body(p,r,k):
    x,y,z=p; P=Part('bb2'); hexa(P,-r*2.7,-r*1.6,r*1.6,brz); hexa(P,r*1.6,r*2.7,r*1.6,brz); P.cyl(0,0,-r*1.7,r*1.7,r*1.5,brz,axis='x',seg=28); P.cyl(0,0,-r,r,r*1.8,brz,axis='x',seg=28); place(P,p,(0,1,0),(0,0,1))
# ---------------------------------------------------------------- fan
FX_,FY_=410,90; FZ0,FZ1=42,102; RI=28; XO=516
def fan():
    P=Part('fan'); n=61; arc=[]
    for i in range(n+1): t=i/n; ph=math.radians(30-300*t); r=38+26*t; arc.append((FX_+r*math.cos(ph),FY_+r*math.sin(ph),ph))
    top,lip=arc[-1],arc[0]; xo=XO; outer=[(x,y) for x,y,_ in arc]
    for z in (FZ0,FZ1):
        f=[]; I=[P.bm.verts.new(v(FX_+RI*math.cos(p),FY_+RI*math.sin(p),z)) for *_,p in arc]; O=[P.bm.verts.new(v(x,y,z)) for x,y in outer]
        for i in range(n): f.append(P.bm.faces.new((I[i],I[i+1],O[i+1],O[i])))
        m=7; inn=[(FX_+RI*math.cos(math.radians(90-60*i/m)),FY_+RI*math.sin(math.radians(90-60*i/m))) for i in range(m+1)]
        ring=[P.bm.verts.new(v(x,y,z)) for x,y in inn]+[P.bm.verts.new(v(x,y,z)) for x,y in ((lip[0],lip[1]),(xo,lip[1]),(xo,top[1]),(top[0],top[1]))]; f.append(P.bm.faces.new(ring)); P._finish(f,housing); bmesh.ops.recalc_face_normals(P.bm,faces=f)
    sheet=outer+[(xo,top[1])]; f=[]; A=[P.bm.verts.new(v(x,y,FZ0)) for x,y in sheet]; B=[P.bm.verts.new(v(x,y,FZ1)) for x,y in sheet]
    for i in range(len(sheet)-1): f.append(P.bm.faces.new((A[i],A[i+1],B[i+1],B[i])))
    a=[P.bm.verts.new(v(x,y,z)) for x,y,z in ((lip[0],lip[1],FZ0),(xo,lip[1],FZ0),(xo,lip[1],FZ1),(lip[0],lip[1],FZ1))]; f.append(P.bm.faces.new(a)); P._finish(f,housing,True); P.done()
    for z in (FZ0,FZ1): wire([(x,y,z) for x,y in outer[::3]]+[(xo,top[1],z)],galv2,.7,key='flg'); wire([(lip[0],lip[1],z),((lip[0]+xo)/2,lip[1],z),(xo,lip[1],z)],galv2,.7,key='flg')
    R=Part('inlet'); lathe(R,FX_,FY_,[(RI+6,FZ1+.2),(RI+5.6,FZ1+1),(RI+3.6,FZ1+2.2),(RI+1.6,FZ1+2),(RI+.2,FZ1+.6),(RI-1.4,FZ1-2.4),(RI-2,FZ1-5.6)],galv,72); R.done()
    for i in range(12): a=i*math.tau/12+.13; screw(FX_+(RI+5)*math.cos(a),FY_+(RI+5)*math.sin(a),FZ1+.9,.75)
    if PASS!='nowheel': wheel(float(args.get('wheel',0)))
    # steel frame of angles around the housing, bearing bars across the inlets
    B=Part('fframe'); x0,x1,y0,y1=FX_-60,FX_+64,17,FY_+68
    for z,s in ((FZ1+.2,1),(FZ0-.2,-1)):
        for x in (x0,x1): B.box(x-2.4,y0,*sorted((z,z+s*.8)),x+2.4,y1,angle,0) if 0 else B.box(x-2.4,y0,min(z,z+s*.8),x+2.4,y1,max(z,z+s*.8),angle,.1); B.box(x-2.4 if x==x0 else x+1.6,y0,min(z,z+s*4.6),x-1.6 if x==x0 else x+2.4,y1,max(z,z+s*4.6),angle,.1)
        for y in (y0,y1): B.box(x0,y-2.4 if y>50 else y,min(z,z+s*.8),x1,y if y>50 else y+4.8,max(z,z+s*.8),angle,.1); B.box(x0,y-.8 if y>50 else y,min(z,z+s*4.6),x1,y if y>50 else y+.8,max(z,z+s*4.6),angle,.1)
        if s>0:
            for y in (FY_-9.5,FY_-6): B.box(x0,y-1.4,z+.8 if y<FY_-8 else z+4,x1,y+1.4 if y<FY_-8 else y+.2,z+5 if y<FY_-8 else z+13,angle,.15)
    for x in (x0,x1): B.box(x-2.4,y0,FZ0,x+2.4,y0+4,FZ1,angle,.1); B.box(x-2.4,y1-2.4,FZ0,x+2.4,y1,FZ1,angle,.1)
    B.done()
    for sx in (-1,1):                                                             # braces of the bearing bar
        a,b=Vector((FX_+sx*22,FY_-9,FZ1+2.6)),Vector((FX_+sx*57,36,FZ1+2.6)); Q=Part('brace'); L_=(b-a).length; Q.box(0,-1.4,-.5,L_,1.4,.5,angle,.1); place(Q,a,b-a)
    B=Part('bearing'); zb=FZ1+9; B.box(FX_-10.5,FY_-5.8,zb-3,FX_+10.5,FY_-3.4,zb+3,cast,.7); B.cyl(FX_,FY_,zb-3,zb+3,5.6,cast,seg=36); B.cyl(FX_,FY_,zb+2.8,zb+3.5,3.9,steel,seg=26); B.box(FX_-5,FY_-4,zb-2.4,FX_+5,FY_,zb+2.4,cast,.5); B.done()
    for x in (FX_-8,FX_+8): Q=Part('bbolt'); Q.cyl(x,zb,FY_-3.6,FY_-2,1.3,steel,axis='y',seg=6,smooth=False); Q.done()
    Q=Part('zerk'); Q.cyl(FX_,zb,FY_+5.4,FY_+7.6,.5,brs,axis='y',seg=10); Q.done(); S_=Part('shaft'); S_.cyl(FX_,FY_,FZ0-12,FZ1+24,2.6,shaftm,seg=28); S_.done()
    # rails on spring isolators, canvas between the fan and the casing
    F=Part('fbase')
    for z in (36,FZ1+14): F.box(346,10.6,z-3.4,522,17,z+3.4,base,.4); F.box(346,15.6,z-4.6,522,17,z+4.6,base,.2)
    for x in (350,430,518): F.box(x-3,11,33,x+3,16.4,FZ1+14,base,.3)
    F.done()
    for x in (358,512):
        for z in (36,FZ1+14):
            C=Part('iso'); C.box(x-7,T,z-5,x+7,T+1,z+5,galv2,.2); C.cyl(x,z,T+1,12,1.1,steel,axis='y',seg=14); C.done(); wire([(x+3.4*math.cos(k*math.pi/4),T+1.4+k*.14,z+3.4*math.sin(k*math.pi/4)) for k in range(33)],spring,.7,key='spr')
    P=Part('canvas'); ya,yb=lip[1],top[1]
    for a in ((ya-.6,FZ0-.6,ya+.6,FZ1+.6),(yb-.6,FZ0-.6,yb+.6,FZ1+.6),(ya,FZ0-.6,yb,FZ0+.6),(ya,FZ1-.6,yb,FZ1+.6)): P.box(XO,a[0],a[1],L-T,a[2],a[3],flexm,.2)
    for x in (XO,L-T-2.4):
        for a in ((ya-1.6,FZ0-1.6,ya-.5,FZ1+1.6),(yb+.5,FZ0-1.6,yb+1.6,FZ1+1.6),(ya-1.6,FZ1+.5,yb+1.6,FZ1+1.6)): P.box(x,a[0],a[1],x+2.4,a[2],a[3],galv,.1)
    P.done()
def wheel(turn):
    W=Part('wheel'); rot=math.radians(turn); n=40
    lathe(W,FX_,FY_,[(27,FZ1-6.6),(27,FZ1-5.4),(32,FZ1-5.4),(32,FZ1-6.6)],wheelm,72); lathe(W,FX_,FY_,[(5,76.6),(31.4,76.6),(31.4,75.4),(5,75.4)],wheelm,72); W.cyl(FX_,FY_,68,84,6.4,cast,seg=36); W.cyl(FX_,FY_,75,78,12,wheelm,seg=48)
    for i in range(n):
        a=rot+i*math.tau/n; q=[]
        for t in range(5): u=t/4; r=23.4+8*u; b=a-.2*u*u-.02; q.append((FX_+r*math.cos(b),FY_+r*math.sin(b)))
        f=[]; A=[W.bm.verts.new(v(x,y,48)) for x,y in q]; B=[W.bm.verts.new(v(x,y,FZ1-6)) for x,y in q]
        for j in range(4): f.append(W.bm.faces.new((A[j],A[j+1],B[j+1],B[j])))
        W._finish(f,wheelm,True)
    W.done()
SZ=FZ1+14; MX,MY=492,39; RS,RM=17,8
def drive(spokes):
    # belts as two loops around both sheaves
    if PASS not in ('nobelt',):
        d=math.hypot(MX-FX_,MY-FY_); th=math.atan2(MY-FY_,MX-FX_); g=math.acos((RS-RM)/d); pts=[]
        for i in range(25): a=th+g+(math.tau-2*g)*i/24; pts.append((FX_+RS*math.cos(a),FY_+RS*math.sin(a)))
        for i in range(13): a=th-g+2*g*i/12; pts.append((MX+RM*math.cos(a),MY+RM*math.sin(a)))
        for z in (SZ+1.6,SZ+5.4):
            P=Part('belt'); n=len(pts); w=1.35; R=[]
            for i,(x,y) in enumerate(pts):
                (ax,ay),(bx,by)=pts[i-1],pts[(i+1)%n]; l=math.hypot(bx-ax,by-ay); nx,ny=(by-ay)/l,-(bx-ax)/l; R.append([P.bm.verts.new(v(x+nx*o,y+ny*o,zz)) for o,zz in ((-1,z-w*.6),(1.1,z-w),(1.1,z+w),(-1,z+w*.6))])
            f=[]
            for i in range(n):
                a,b=R[i],R[(i+1)%n]
                for k in range(4): f.append(P.bm.faces.new((a[k],a[(k+1)%4],b[(k+1)%4],b[k])))
            P._finish(f,belt,True); bmesh.ops.recalc_face_normals(P.bm,faces=f); P.done()
    # rims of the sheaves: they look the same in every position
    P=Part('rim'); lathe(P,FX_,FY_,[(RS-5,SZ-1),(RS+.8,SZ-1),(RS+.8,SZ+0),(RS-2,SZ+1.6),(RS+.8,SZ+3.2),(RS+.8,SZ+3.8),(RS-2,SZ+5.4),(RS+.8,SZ+7),(RS+.8,SZ+8),(RS-5,SZ+8),(RS-5,SZ-1)],cast,72)
    lathe(P,MX,MY,[(.1,SZ-1),(RM+.6,SZ-1),(RM+.6,SZ),(RM-1.6,SZ+1.6),(RM+.6,SZ+3.2),(RM+.6,SZ+3.8),(RM-1.6,SZ+5.4),(RM+.6,SZ+7),(RM+.6,SZ+8),(RM-2.4,SZ+8)],cast,48); P.done()
    if PASS=='nobelt':        # the torn belts lie on the frame
        wire([(462,18.4,120),(446,18.2,127),(424,8.6,132),(440,6.9,139),(462,7.1,134),(480,7.6,139),(492,6.9,132),(476,8.5,126),(454,7.9,130),(433,7.5,136),(416,7.1,129)],belt,1.5,key='torn')
    if spokes: disc()
    SPOT['sheave']=(FX_,FY_,SZ+7.4,RS-4.6); SPOT['msheave']=(MX,MY,SZ+8,RM-2.2)
def disc(flat=False):
    P=Part('spk'); z=SZ+2
    P.cyl(FX_,FY_,SZ-1,SZ+9,6,cast,seg=36); P.cyl(FX_,FY_,SZ+8.8,SZ+10.6,2.6,shaftm,seg=26)
    for i in range(3): a=i*math.tau/3+.5; P.cyl(FX_+4.4*math.cos(a),FY_+4.4*math.sin(a),SZ+8.8,SZ+9.8,.8,steel,seg=6,smooth=False)
    for i in range(5): a=i*72; rbox(P,FX_,FY_+9,SZ+3.6,3.8,9.6,5,cast,a,'z',.8,about=(FX_,FY_,SZ+3.6))
    P.cyl(MX,MY,SZ+1,SZ+7.2,RM-2.2,cast,seg=40); P.cyl(MX,MY,SZ+7,SZ+9.6,1.8,shaftm,seg=24)
    for i in range(3): a=i*math.tau/3; P.cyl(MX+3.7*math.cos(a),MY+3.7*math.sin(a),SZ+7,SZ+8.2,.7,steel,seg=6,smooth=False)
    rbox(P,MX,MY+2,SZ+9.4,1,2.4,.8,dark,0); rbox(P,FX_,FY_+2.6,SZ+10.4,1.2,2.6,.8,dark,0); P.done()
def motor():
    P=Part('motor'); r=12.6; za,zb=52,100; P.cyl(MX,MY,za,zb,r-1.2,motorm,seg=48); P.cyl(MX,MY,za-3,za+3,r+.2,motorm,seg=48); P.cyl(MX,MY,zb-3,zb+2,r+.2,motorm,seg=48); P.cyl(MX,MY,zb+2,zb+4,r-.6,motorm,seg=48,r2=r-3); P.cyl(MX,MY,za-10,za-3,r-.8,motorm,seg=48); P.cyl(MX,MY,zb+3,SZ+3,1.9,shaftm,seg=24)
    for i in range(36): rbox(P,MX,MY+r-.6,(za+zb)/2,.7,2.2,zb-za-6,motorm,i*10,'z',.05,about=(MX,MY,(za+zb)/2))
    for a in range(4): t=math.radians(45+90*a); P.cyl(MX+(r-2.4)*math.cos(t),MY+(r-2.4)*math.sin(t),zb+1.6,zb+3.2,.7,steel,seg=6,smooth=False)
    P.box(MX-11,24.6,za+4,MX-6,29,zb-6,motorm,.5); P.box(MX+6,24.6,za+4,MX+11,29,zb-6,motorm,.5); P.box(MX+8,MY+2,66,MX+17,MY+13,84,motorm,.8,3); P.done()
    P=Part('slide')                                                              # slide base: two rails with the screw that tightens the belts
    for z in (za+8,zb-10): P.box(MX-22,17,z-3,MX+22,24.4,z+3,galv2,.3); P.cyl(z*0+21,z,MX-26,MX+26,.8,steel,axis='x',seg=12); P.box(MX+19,19,z-2,MX+21,25.6,z+2,galv2,.2)
    P.done(); whip([(MX+17,MY+7,75),(MX+24,MY+7,76),(MX+30,MY-6,80),(MX+34,T+14,84),(L-T,T+14,84)],1.5,mat('sealt','#8e979c',.5,.2))
# ---------------------------------------------------------------- ducts, wall of the building
def tdc(x,y0,y1,z0,z1,front=True):
    """Duct flange with its bolts at the corners"""
    P=Part('tdc'); w=3
    for a in ((y0-w,z0-w,y0,z1+w),(y1,z0-w,y1+w,z1+w),(y0,z0-w,y1,z0))+(((y0,z1,y1,z1+w),) if front else ()): P.box(x-1.3,a[0],a[1],x-.15,a[2],a[3],galv,.15); P.box(x+.15,a[0],a[1],x+1.3,a[2],a[3],galv,.15)
    P.box(x-.15,y0-w+.2,z0-w+.2,x+.15,y0-.2,z1+w-.2,gasket,0); P.box(x-.15,y1+.2,z0-w+.2,x+.15,y1+w-.2,z1+w-.2,gasket,0)
    for y in (y0-w/2,y1+w/2): P.cyl(y,z1+w/2,x-2.4,x+2.4,.7,steel,axis='x',seg=6,smooth=False)
    P.done()
def sheet(x0,x1,y0,y1,z0,z1,sides,m=galv,t=.7):
    P=Part('sheet')
    if 'k' in sides: P.box(x0,y0,z0,x1,y1,z0+t,m,0)
    if 't' in sides: P.box(x0,y1-t,z0,x1,y1,z1,m,0)
    if 'b' in sides: P.box(x0,y0,z0,x1,y0+t,z1,m,0)
    if 'f' in sides: P.box(x0,y0,z1-t,x1,y1,z1,m,0)
    for s,y in (('t',y1),('b',y0)):                                               # turned edge where the front sheet is off
        if s in sides and 'f' not in sides: P.box(x0,y-3 if s=='t' else y,z1-t,x1,y if s=='t' else y+3,z1,m,0)
    P.done()
RY0,RY1,RZ0,RZ1=202,256,28,112; DUCT_END=860
def ducts():
    sheet(-62,45,RY0,RY1,RZ0,RZ1,'ktb'); sheet(45,101,RY0,RY1,RZ0,RZ1,'kt'); sheet(101,222,RY0,RY1,RZ0,RZ1,'ktb'); e=[222,344,466,588,710,832]
    for a,b in zip(e,e[1:]):
        sheet(a,b,RY0,RY1,RZ0,RZ1,'ktbf'); wire([(a+3,RY0+1.5,RZ1),(b-3,RY1-1.5,RZ1)],galv2,.22,key='xb'); wire([(a+3,RY1-1.5,RZ1),(b-3,RY0+1.5,RZ1)],galv2,.22,key='xb')
    for x in (-4,*e): tdc(x,RY0,RY1,RZ0,RZ1,x>200)
    P=Part('drop'); t=.7                                                          # connection down into the mixing box
    for x in (45,101): P.box(x-t/2,H,RZ0,x+t/2,RY0,RZ1,galv,0)
    P.box(45,H,RZ0,101,RY0,RZ0+t,galv,0)
    for x in (42.4,101): P.box(x,H,RZ0-2,x+2.6,H+1,RZ1+2,galv,.1); P.box(x,RY0-1,RZ0-2,x+2.6,RY0,RZ1+2,galv,.1)
    P.done()
    for x in (318,560,802):                                                       # trapeze hangers: strut below the duct, two rods
        strut((x,RY0-5,RZ0-8),(x,RY0-5,RZ1+8),2.6)
        for z in (RZ0-5,RZ1+5): P=Part('rod'); P.cyl(x,z,RY0-9,420,.6,galvp,axis='y',seg=10); P.cyl(x,z,RY0-8,RY0-6.4,1.3,inox,axis='y',seg=6,smooth=False); P.done()
    # insulated supply duct, open in front where the sensors sit
    y0,y1,z0,z1=104,158,34,112; X0,X1=L,648; i=3.4; sheet(X0,X1,y0,y1,z0,z1,'ktb')
    P=Part('wrap'); P.box(X0+2,y1,z0-i,X1,y1+i*.8,z1,wool,0); P.box(X0+2,y1+i*.8,z0-i,X1,y1+i,z1+.2,fsk,0); P.box(X0+2,y0-i*.8,z0-i,X1,y0,z1,wool,0); P.box(X0+2,y0-i,z0-i,X1,y0-i*.8,z1+.2,fsk,0); P.box(X0+2,y0-i,z0-i,X1,y1+i,z0,fsk,0); P.done()
    for a,b in ((X1,714),(722,DUCT_END)):
        P=Part('wrapc'); P.box(a,y0-i,z0-i,b,y1+i,z1+i,fsk,2.2,4); P.done()
        for x in range(int(a)+2,int(b)-1,40): Q=Part('tapeb'); Q.box(x-1.8,y0-i-.12,z0-i-.12,x+1.8,y1+i+.12,z1+i+.12,mat('foiltape','#dfe2e4',.25,.9),2.3,4); Q.done()
        if a==X1: Q=Part('edge'); Q.box(a-.1,y0,z1,a+.1,y1,z1+i*.85,wool,0); Q.done()
    Q=Part('collar')
    for a in ((y0-3.4,z0-3,y0,z1+3),(y1,z0-3,y1+3.4,z1+3),(y0,z1,y1,z1+3),(y0,z0-3,y1,z0)): Q.box(L,a[0],a[1],L+1.6,a[2],a[3],galv,.1)
    Q.done()
    for y in (y0-1.7,y1+1.7):
        for z in range(42,112,20): Q=Part('cs'); Q.cyl(y,z,L+1.4,L+2.2,.7,steel,axis='x',seg=6,smooth=False); Q.done()
    # outdoor air duct through the wall
    sheet(-62,0,26,146,12,138,'ktb'); tdc(-20,26,146,12,138,False)
    # wall of the building in section: brick, insulation, block, plaster
    x0,x1=-80,-62
    P=Part('bw')
    for y0,y1,z0,z1 in ((-13.4,24,-14,D),(148,200,-14,D),(258,300,-14,D),(24,148,-14,10),(24,148,140,D),(200,258,-14,26),(200,258,114,D)): P.box(x0+6,y0,z0,x0+8.4,y1,z1,foamb,0); P.box(x0+8.4,y0,z0,x1-.9,y1,z1,mortar,0); P.box(x1-.9,y0,z0,x1,y1,z1,wallc,0); P.box(x0,y0,z0,x0+6,y1,z1,mortar,0)
    n=34; h=(300+13.4)/n
    def rows(y0,y1): return [(-14,10),(140,D+.22)] if y1>25 and y0<147 else [(-14,26),(114,D+.22)] if y1>201 and y0<257 else [(-14,D+.22)]
    for i in range(n):
        for za,zb in rows(-13.4+i*h,-13.4+(i+1)*h): P.box(x0-.12,-13.4+i*h+.42,za,x0+5.7,-13.4+(i+1)*h-.42,zb,brick,.25,1)
    n=11; h=(300+13.4)/n
    for i in range(n): P.box(x0+8.8,-13.4+i*h+.45,D-3,x1-1,-13.4+(i+1)*h-.45,D+.22,cmu,.3,1)
    P.done()
    P=Part('pad2'); P.box(-80,-24,-14,-22,-13.4,D+58,conc,1); P.done()
    for y0,y1,z0,z1 in ((24,148,10,140),(200,258,26,114)):                        # louvers and bird screen on the outside
        P=Part('louv'); P.box(-94,y0-2,z0-2,-80,y0,z1+2,alu,.3); P.box(-94,y1,z0-2,-80,y1+2,z1+2,alu,.3); P.box(-94,y0,z0-2,-80,y1,z0,alu,.3); P.box(-94,y0,z1,-80,y1,z1+2,alu,.3); n=int((y1-y0)/9)
        for i in range(n): rbox(P,-87,y0+(i+.5)*(y1-y0)/n,(z0+z1)/2,15,.8,z1-z0,alu,40,'z',.2)
        P.done()
def marks(): decal('dra',368,220,RZ1+.4,74); decal('dsa',676,123,115.9,36)
# ---------------------------------------------------------------- sensors and control gear
def head(x,y,z,up=(0,1,0),s=1): P=Part('hd'); P.box(0,-5*s,-4*s,6.6*s,5*s,4*s,lgray,1,3); P.box(6.4*s,-4.6*s,-3.6*s,7*s,4.6*s,3.6*s,white,.4); P.cyl(0,0,-1,0,2.6*s,gasket,axis='x',seg=20); place(P,(x,y,z),up)
def sensors():
    def serp(x,m,name,y0,y1,n,r):
        p=[(x,y1+4,T+2)]; st=(y1-y0)/(n-1)
        for i in range(n): y=y1-i*st; p+=[(x,y,18),(x,y-.6,75),(x,y,126),(x,y-st*.5,130)] if i%2==0 else [(x,y,126),(x,y-.6,75),(x,y,18),(x,y-st*.5,14)]
        wire(p[:-1],m,r,key=name)
        R=Part('hold')
        for z in (14,72,130): R.box(x-.4,y0-6,z-.4,x+.4,y1+6,z+.4,galv2,.1)
        for i in range(n):
            for z in (14,72,130): R.box(x-.8,y1-i*st-1,z-.9,x+.8,y1-i*st+.6,z+.9,black,.2)
        R.done()
    serp(146,capil,'mat',24,150,8,.5); serp(210,capil,'frz',24,150,8,.5)
    head(146,H,124); SPOT['mat']=(146,88,75)
    P=Part('fbox'); P.box(183,H,112,198,H+19,121,lgray,1,3); P.cyl(190.5,H+4.4,121,123,1.7,red,seg=20); P.done(); face_at('frz',(190.5,H+12,121.2),(0,0,1),13); SPOT['frz']=(190.5,H+4.4,123.2); tube([(198,H+6,114),(206,H+6,114),(210,H+2,110),(210,H-8,90)],capil,.6,5)
    def probe(x,ytop,lng,zc,name): head(x,ytop,zc); P=Part('prb'); P.cyl(x,zc,ytop-lng,ytop+1,.62,shaftm,axis='y',seg=16); P.done(); SPOT[name]=(x,ytop-lng+3,zc)
    probe(578,161.4,31,96,'sat'); probe(186,RY1,28,96,'rat')
    # duct smoke detector on the closed part, sampling tube through the duct
    P=Part('smk'); P.box(653,116,115.2,671,147,117,white,.4); P.box(653.6,116.6,117,670.4,131,123,white,1.2,3); P.box(653.6,131.6,117,670.4,146.4,122,clear,1.2,3); P.cyl(662,139,117,120.6,4.6,mgray,seg=30); P.cyl(662,139,120.4,121.2,3,white,seg=26); P.done(); face_at('smk',(662,124,123.2),(0,0,1),15); SPOT['smk']=(662,139,122.2)
    # static pressure far down the duct: probe and transmitter
    P=Part('dsp'); P.box(738,120,115.6,750,150,121.6,white,.9,3); P.cyl(741,118.8,115,117,.9,brs,axis='x',seg=6) if 0 else None; P.box(739.6,122,121.6,748.4,132,121.9,lgray,.1)
    for x in (741.6,746.4): P.cyl(x,118.6,150,153.6,.7,brs,axis='y',seg=12)
    P.done(); tube([(741.6,152,118.6),(741.6,168,118.6),(741.6,168,96),(741.6,163,96)],mat('tube','#c9dbe4',.2,trans=.55),.8,4); P=Part('tip'); P.cyl(741.6,96,161,164,1.8,brs,axis='y',seg=16); P.done(); SPOT['dsp']=(744,136,122)
    # outdoor sensor with its shield on the shaded side of the wall
    P=Part('oat'); P.box(-91,66,143.2,-80,80,150.4,white,1,3); P.cyl(-85.5,146.8,58,66,1.3,shaftm,axis='y',seg=16); P.box(-95,80,142.6,-80,81,151.6,alu,.3); P.done(); SPOT['oat']=(-86,62,147)
    # filter gauge on the post, its two tubes to both sides of the filters
    G=Part('gau'); G.cyl(108,96,D-1,D+4,8.6,black,seg=48); G.cyl(108,96,D+3.6,D+4.3,8,inox,seg=48); G.cyl(108,96,D-.4,D+1,9.6,galvp,seg=48); G.done(); face_at('gauge',(108,96,D+4.4),(0,0,1),14.6); SPOT['gauge']=(108,96,D+4.8,5.6)
    clr=mat('tube','#c9dbe4',.2,trans=.55)
    for a,b in ((105,99),(111.4,132)): tube([(a,89,D+1),(a,76,D+1.4),((a+b)/2,70,D-3),(b,66,D-14)],clr,.75,7)
def wiring():
    # stand of slotted channel with the disconnect, the drive and the controller; conduit to the unit
    z=128
    for x in (556,604,654): strut((x,-13.4,z-1.4),(x,98,z-1.4),2.8); P=Part('foot'); P.box(x-5,-13.4,z-6,x+5,-12.2,z+4,galvp,.2); P.done()
    for y in (32,92): strut((552,y,z-4),(658,y,z-4),2.8)
    P=Part('disc'); P.box(556,40,z,576,88,z+13,grayb,.8,3); P.box(556.6,40.6,z+12.8,575.4,87.4,z+14,grayb,.6,2); P.box(575.8,58,z+3,579.6,68,z+8,black,.5); P.box(577.6,64,z+3.6,581,80,z+7.4,red,.8,3); P.done(); face_at('disc',(566,72,z+14.1),(0,0,1),15)
    V=Part('vfd'); V.box(586,34,z,614,92,z+20,mat('vfdc','#d3d6d7',.45),1.4,3); V.box(586.4,34.4,z+19,613.6,47,z+21,mat('vfdd','#4a5157',.5),.6,2)
    for i in range(9): V.box(613.8,58+i*3.2,z+3,614.3,59.6+i*3.2,z+16,black,0)
    V.done(); face_at('vfd',(600,69.6,z+20.2),(0,0,1),24); SPOT['vfd0']=(592,78,z+20.4); SPOT['vfd1']=(608,62,z+20.4)
    C=Part('ctl'); C.box(620,32,z,658,94,z+16,grayb,.8,3); C.box(620.8,32.8,z+15.8,657.2,93.2,z+17.4,grayb,.7,3); C.cyl(655,62,z+17,z+18.6,1.7,inox,seg=22); C.box(654.6,60.4,z+18.5,655.4,63.6,z+18.9,black,0); C.cyl(650,87,z+17,z+18.4,2.6,inox,seg=26); C.cyl(650,87,z+18.2,z+19.2,1.9,mat('lens','#6f8a78',.2,coat=.5),seg=24)
    for y in (42,84): C.box(619.2,y-4,z+14,620.8,y+4,z+17,galvp,.2)
    C.done(); face_at('ctl',(638,65,z+17.6),(0,0,1),27); SPOT['ctl']=(638,60,z+17.8); SPOT['lamp']=(650,87,z+19.4)
    yb=H+8; zc=143
    emt([(630,94,z+6),(630,H+16,z+6),(552,H+16,z+6),(552,yb,z+6),(552,yb,zc),(238,yb,zc)],1.1,8); emt([(230,yb,zc),(168,yb,zc)],1.1,8)
    for x in (234,164): jbox((x,yb-1.4,zc-4),(0,0,1),9,5)
    for a,b in ((159.6,117.4),(108.6,30.4)): emt([(a,H+4.2,zc),(b,H+4.2,zc)],1.1,8)
    for x in (113,26): jbox((x,H+5.4,zc-4),(0,0,1),9,5)
    for x in (138,70): P=Part('strap'); P.box(x-1,H,zc-2.4,x+1,H+5.8,zc+2.4,galvp,.2); P.done()
    emt([(156,yb,zc),(134,yb,zc),(134,yb,124),(146.5,yb-4,124)] if 0 else [(159.6,yb-1.4,zc-1.6),(150,yb-1.4,zc-1.6)],1.1,5) if 0 else None
    whip([(160,yb-1,zc-2),(154,yb-1,zc-3),(150,H+4,132),(147,H+3.6,128)],.8); whip([(229.6,yb-1,zc-2),(222,yb+4,zc-4),(208,H+12,122),(198,H+12,117)],.8)
    for x in (270,330,400,470,530): P=Part('strap'); P.box(x-1,H,zc-2.4,x+1,yb+1.6,zc+2.4,galvp,.2); P.done()
    emt([(600,34,z+8),(600,4,z+8),(566,4,z+8),(566,40,z+8)],1.5,8); emt([(608,34,z+8),(608,-5,z+8),(L+9,-5,z+8),(L+9,24,z+8),(L,24,z+8)] if 0 else [(592,34,z+8),(592,14,z+8),(L+.4,14,z+8)],1.5,8)
    emt([(566,88,z+7),(566,196,z+7),(566,420,z+7)],1.5,8)
# ---------------------------------------------------------------- build
frame(); ducts(); filters()
if CLOSED: closed()
def dampers():
    c,z=damper('v',-9,86,116,16,134,6,OA,'oa'); dactuator(c[0],c[1],z,OA,1,(79.3,(-1.7,86,146.4),(-1.7,164,146.4),(-1.2,176.5,146),(8,177.5,143),(21.6,175.4,141))); SPOT['oad']=(-9,86,134)
    c,z=damper('h',73,186,52,32,106,3,RA,'ra'); dactuator(c[0]+17.4,c[1],z,RA,1,(176,(103,172.6,119),(110,172.6,128),(113,175,139.2))); SPOT['rad']=(73,186,106)
    c,z=damper('v',-32,229,50,32,106,3,EA,'ea'); dactuator(c[0],c[1],z,EA,1,(212.6,(-21.6,204,116.6),(-14,190,124),(2,179.5,135),(12,175.6,139.6),(21.6,175.4,140.4))); SPOT['ead']=(-32,229,106)
dampers(); marks()
ph,z1=coil(172,188,18,154,2,finh,'h'); pc,z1=coil(240,266,24,154,6,finc,'c')
header(175,22,150,140,2.7,ph,0,z1); header(185,22,150,140,2.7,ph,1,z1); header(243,28,150,140.6,3.7,pc,0,z1,2); header(263,28,150,140.6,3.7,pc,5,z1,2)
P=Part('pan'); P.box(232,T+.2,8,306,T+1,144,stain,0)
for a in ((232,8,233,144),(305,8,306,144),(232,143,306,144),(232,8,306,9)): P.box(a[0],T+.2,a[1],a[2],T+8,a[3],stain,.1)
P.done()
for x in (176,184,246,260): R=Part('cs'); R.box(x-2,T,18,x+2,(15 if x<200 else 21),128,galv2,.2); R.done()
package((175,146,140),(172,170),2,1.7,'h',False,'hwr',.9); package((185,26,140),(208,170),2,1.7,'h',True,'hws',.86)
package((243,144,140.6),(244,172),2.8,2.2,'c',False,'chwr',1.06); package((263,32,140.6),(292,172),2.8,2.2,'c',True,'chws',1.06)
strut((160,268,163),(304,268,163),2.6)
for x in (163,226,301): P=Part('rod'); P.cyl(x,163,264,420,.6,galvp,axis='y',seg=10); P.done()
for x,z,R_ in ((172,170,3.7),(208,170,3.7),(244,172,5),(292,172,5)): P=Part('clamp'); P.cyl(x,z,266.6,269.4,R_*1.07,galvp,axis='y',seg=32); P.done()
fan(); drive(PASS not in ('nospoke','parts','nobelt') and 'seq' not in args and 'nospoke' not in args); motor(); sensors(); wiring()
P=Part('light'); P.box(340,150,T,372,161,T+4,lgray,1.2,3); P.cyl(356,155.5,T+4,T+12,4.4,mat('lamp','#fffdf4',.3,emit=2.2),seg=24); P.done()
for i in range(6): a=i*math.tau/6; wire([(356+5.6*math.cos(a),155.5+5.6*math.sin(a),T+4),(356+5.6*math.cos(a),155.5+5.6*math.sin(a),T+11),(356,155.5,T+14.4)],galvp,.35,key='cage')
# condensate drain with a deep trap, clean-out and an air gap over the floor drain
zt=160; tube([(298,2.2,140),(298,2.2,zt)],cop,1.7); tube([(298,2.2,zt),(312,2.2,zt),(312,-10,zt),(322,-10,zt),(322,-3.4,zt),(334,-3.4,zt),(334,-11,zt)],cop,1.7,3.4)
P=Part('cl'); P.cyl(298,2.2,zt,zt+5,2.2,cop,seg=22); P.cyl(298,2.2,zt+5,zt+6.4,1.6,brs,seg=4,smooth=False); P.cyl(322,zt,-3,2.4,1.7,cop,axis='y',seg=20); P.cyl(322,zt,2,3,2,cop,axis='y',seg=20); P.done()
P=Part('fd'); P.cyl(334,zt,-13.5,-12.9,7,inox,axis='y',seg=40); P.cyl(334,zt,-12.95,-12.7,5.6,dark,axis='y',seg=40)
for i in range(-2,3): P.box(334-5.4,-12.8,zt+i*2.1-.45,334+5.4,-12.4,zt+i*2.1+.45,inox,0)
P.done(); SPOT['trap']=(317,-10,zt)
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',1.0))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-160,760,820),(260,90,60),420,float(args.get('key',40000)),'#fff6ea'); area((980,420,900),(320,90,40),520,float(args.get('fill',20000)),'#f1f6fb'); area((300,40,900),(290,90,40),760,float(args.get('front',15000)),sy=360); area((560,140,620),(410,80,80),120,2200)
for x0,x1 in ((8,104),(124,168),(192,236),(270,332),(340,L-8)): q=area(((x0+x1)/2,H-T-2,82),((x0+x1)/2,0,80),(x1-x0)*.8,float(args.get('ins',5)) * (x1-x0),'#fbfcfd',sy=110); q.visible_camera=False; q.visible_glossy=False
YAW,PITCH,DIST=float(args.get('yaw',21)),float(args.get('pitch',10)),2300; TX,TY,TZ=330,118,70
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=math.radians(YAW),math.radians(PITCH)
o.location=v(TX+DIST*math.sin(a)*math.cos(b),TY+DIST*math.sin(b),TZ+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX,TY,TZ)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',362)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',856)); c.shift_x=float(args.get('sx',.012)); c.shift_y=float(args.get('sy',.012)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=7; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',3))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def around(pts,pad=2):
    q=[proj(p) for p in pts]; k=PX/FW; x=[a for a,_ in q]; y=[b for _,b in q]; return [math.floor((min(x)-pad)*k)/k,math.floor((min(y)-pad)*k)/k,math.ceil((max(x)+pad)*k)/k,math.ceil((max(y)+pad)*k)/k]
def corners(x0,y0,z0,x1,y1,z1): return [(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]

AREAS={'oa':around(corners(-22,22,12,8,150,153)),'ra':around(corners(42,162,30,104,206,130)),'ea':around(corners(-48,200,30,-16,258,130)),'belt':around([(FX_-20,FY_+20,130),(FX_-20,6,140),(MX+12,FY_+20,130),(MX+12,6,144),(FX_-20,FY_-20,130)]+corners(FX_-30,FY_-30,FZ1-4,FX_+30,FY_+30,FZ1+4)),'filter':around(corners(112,5,5,125,166,146)),'wheel':around(corners(FX_-29,FY_-29,FZ1-4,FX_+29,FY_+29,FZ1+4),1)}
def matrix():
    mi=o.matrix_world.inverted(); k=FW*c.lens/36; rows=[]
    def cam(p): return mi@v(*p)
    z=cam((0,0,0)); d=[cam(e)-z for e in ((1,0,0),(0,1,0),(0,0,1))]
    w=[-d[0].z,-d[1].z,-d[2].z,-z.z]; ox=FW/2-FW*c.shift_x; oy=FH/2+FW*c.shift_y
    mx=[k*q.x+ox*(-q.z) for q in (*d,z)]; my=[-k*q.y+oy*(-q.z) for q in (*d,z)]; s=w[3]
    return [[round(q/s,9) for q in row] for row in (mx,my,w)]
if __name__=='__main__':
    M=matrix(); chk=lambda p:[round(sum(a*b for a,b in zip(M[i],(*p,1)))/sum(a*b for a,b in zip(M[2],(*p,1))),2) for i in (0,1)]; print('CHECK',proj((425,80,120)),chk((425,80,120)),proj((-60,250,20)),chk((-60,250,20)))
    json.dump({'M':M,'spot3':{k:[round(q,2) for q in p] for k,p in SPOT.items()},'areas':AREAS,'frame':[FW,FH]},open(HERE+'out/scene.json','w'))
    if PASS=='disc':
        for ob in [q for q in bpy.data.objects if q.type in ('MESH','CURVE')]: bpy.data.objects.remove(ob)
        disc(); c.type='ORTHO'; c.shift_x=c.shift_y=0; o.rotation_euler=(math.pi/2,0,0); r.resolution_y=PX
        for n,x,y,w_ in (('spokes',FX_,FY_,2*(RS-4.2)),('mspokes',MX,MY,2*(RM-1.9))): c.ortho_scale=w_*S; o.location=v(x,y,600); r.filepath=HERE+'fin/%s.png'%n; bpy.ops.render.render(write_still=True); print('DONE',n,w_)
        raise SystemExit
    if 'area' in args: args['crop']=','.join(map(str,AREAS[args['area']]))
    if 'seq' in args:
        import time
        for name in args['seq'].split('|'):
            border(AREAS[name]); n=int(args.get('n',19)) if name!='wheel' else int(args.get('nw',8))
            for k in range(n):
                t=time.time()
                if name=='wheel':
                    for ob in [q for q in bpy.data.objects if q.name.split('.')[0]=='wheel']: bpy.data.objects.remove(ob)
                    wheel(-k*9/n)   # 40 blades, one every 9 degrees
                else:
                    for ob in [q for q in bpy.data.objects if q.name.split('.')[0] in ('dmp','dact','dcl')]: bpy.data.objects.remove(ob)
                    OA=RA=EA=0; globals()[name.upper()]=k/(n-1); dampers()
                r.filepath=HERE+args.get('dir','seq')+'/%s%02d.png'%(name,k); bpy.ops.render.render(write_still=True); print('DONE',name,k,round(time.time()-t,1),flush=True)
        json.dump(AREAS,open(HERE+'out/areas.json','w')); raise SystemExit
    if 'crop' in args:
        q=[float(z) for z in args['crop'].split(',')]; r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
    if PASS in ('base','closed'): json.dump({'spot':{k:proj(q) for k,q in SPOT.items()}},open(HERE+'out/anchors.json','w'),indent=1)
    r.filepath=HERE+OUT; import time; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')

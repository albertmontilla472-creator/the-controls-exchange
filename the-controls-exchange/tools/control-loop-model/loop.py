# The control loop at one scale, every measure in inches: a hot water coil in a supply duct, a globe valve with its actuator, two duct sensors and a control panel on the wall.
# Own design; the sizes follow common 1 1/4 and 2 1/2 inch valves, 2 inch copper and 16 gauge duct work, no maker's product is copied.
# loop.py pass=base|closed|big|bigc px=.. spp=.. out=..      loop.py seq=trim|btrim n=16      camera and areas go to out/scene.json
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import kit; from kit import *; from parts import *; from solids import *; import fittings; from fittings import *; import numpy as np
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png'); sc=bpy.context.scene
random.seed(7); CLOSED=PASS in('closed','bigc'); BIG=PASS in('big','bigc') or args.get('seq')=='btrim'; SPOT=fittings.SPOT
YAW,PITCH,DIST=float(args.get('yaw',13)),float(args.get('pitch',7)),float(args.get('dist',84)); fittings.setup(closed=CLOSED,yaw=YAW,pitch=-PITCH,yr=60,yt=64)
# ---------------------------------------------------------------- materials
bronze=mat('bronzec','#a9834f',.44,.82,bump=.22,bscale=60); bronzei=mat('bronzei','#6d4a29',.6,.6); cutr=mat('cutr','#e4e8ea',.42,coat=.2); ironc=mat('ironc','#3f5566',.45,.15,bump=.25,bscale=50,coat=.15); ironi=mat('ironi','#33241f',.75,.2); alum=mat('alum','#b9bec2',.42,.85,bump=.12,bscale=70); lidm=mat('lidm','#33393f',.5,bump=.1,bscale=260); basem=mat('basem','#a9afb4',.45,.75,bump=.12,bscale=80)
brass=mat('brassx','#c39a52',.28,.95); brassc=mat('brassc','#e0bd76',.35,.6); steelx=mat('steelx','#c3c8cb',.2,1); packm=mat('packm','#e8e2d2',.8); liner=mat('liner','#7b858c',.95,bump=.4,bscale=200); linerc=mat('linerc','#e2cf8e',.95,bump=.8,bscale=60); finm=mat('finm','#cfd5d8',.32,.85); redm=mat('redm','#c22a22',.4); bluem=mat('bluem','#2a66a8',.4); plasticw=mat('plasticw','#e9ebeb',.4); encm=mat('encm','#b3bac0',.45,.1,bump=.05,bscale=220); encd=mat('encd','#bcc3c8',.42,.1,bump=.05,bscale=220); gask=mat('gask','#2a2d30',.8); screenm=mat('screenm','#11181d',.12); hoop=mat('hoop','#d9dde0',.35,.8)
CAST=np.load(HERE+'out/cast.npz')
def cast(name,p,mats,k=1,angle=32):
    V=CAST[name+'_v']*k; F=CAST[name+'_f']; me=bpy.data.meshes.new(name); V=np.stack([V[:,0]*S,-V[:,2]*S,V[:,1]*S],1); me.from_pydata(V.tolist(),[],F.tolist()); [me.materials.append(m) for m in mats]; me.polygons.foreach_set('material_index',CAST[name+'_m'].astype('i4')); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); me.update(); me.set_sharp_from_angle(angle=rad(angle)); o=bpy.data.objects.new(name,me); link(o); o.location=v(*p); return o
# ---------------------------------------------------------------- measures
DX0,DX1,DY0,DY1,DZ0,DZ1=-22,82,14.6,28.0,5,28; CX0,CX1=21.4,29.0; ZP=32.6; YL,YR_=5.6,30.6; HR,HS=23.4,27.0; R2=1.06; T_=1.0; VX=16.4; KS=1.22; PZ=22; X1_,X2_=36.3,51.0
WX0,WX1,WY0,WY1=-60,110,-60,70
def wallpart():
    P=Part('wall'); P.box(WX0,WY0,-6,WX1,WY1,0,wall,0); y=WY0; k=0
    while y<WY1:
        P.box(WX0,y-.19,-.05,WX1,y+.19,.012,joint,0); x=WX0+(8 if k%2 else 0)
        while x<WX1: P.box(x-.19,y,-.05,x+.19,y+8,.012,joint,0); x+=16
        y+=8; k+=1
    P.done()
# ---------------------------------------------------------------- the duct: lined sheet metal with flanged joints, its front comes off
def ductflange(x,front=True,w=.42):
    P=Part('dfl'); a=1.35
    for s in (-1,1):
        x0,x1=sorted((x,x+s*w)); P.box(x0,DY1,DZ0-a,x1,DY1+a,DZ1+a,galv2,.06); P.box(x0,DY0-a,DZ0-a,x1,DY0,DZ1+a,galv2,.06); P.box(x0,DY0,DZ0-a,x1,DY1,DZ0,galv2,.06)
        if front: P.box(x0,DY0,DZ1,x1,DY1,DZ1+a,galv2,.06)
        else: [P.box(x0,*q,DZ1,x1,galv2,0) if 0 else P.box(x0,q[0],DZ1,x1,q[1],DZ1+a,galv2,.06) for q in ((DY0,DY0+1.1),(DY1-1.1,DY1))]
    for y,z in ((DY1+a*.55,DZ1+a*.55),(DY0-a*.55,DZ1+a*.55)): P.cyl(y,z,x-w-.35,x+w+.35,.32,inox,axis='x',seg=6,smooth=False)
    P.done()
# The break between the two sensors: the picture leaves out a long piece of the duct there. Both edges run along the lines of sight, so the gap is clean at every depth.
GAPX,GAPW,GAPA=46.4,1.3,.8
def eye(): a,b=rad(YAW),rad(PITCH); return float(args.get('cx',28.0))+DIST*math.sin(a)*math.cos(b),float(args.get('cy',17.7))+DIST*math.sin(b),ZP+DIST*math.cos(a)*math.cos(b)
def gapx(side,y,z):
    ex,ey,ez=eye(); k=(ez-DZ1)/(ez-z); yf=ey+(y-ey)*k; return ex+(GAPX+side*GAPW/2+GAPA*math.sin(math.tau*(yf-DY0)/(DY1-DY0))-ex)/k
def cbox(P,x0,y0,z0,x1,y1,z1,m,side):
    """A box whose end at the gap follows the break. side -1: left of the gap, 1: right of it"""
    Part.count+=1; o=.004+.03*(Part.count*.61803%1); y0,y1,z0,z1=y0-o,y1+o,z0-o,z1+o; ny=44 if y1-y0>2 else 1; nz=20 if z1-z0>2 else 1; Y=[y0+(y1-y0)*j/ny for j in range(ny+1)]; Z=[z0+(z1-z0)*k/nz for k in range(nz+1)]
    e=[[[P.bm.verts.new(v(gapx(side,y,z) if (q==1)==(side<0) else (x0 if q==0 else x1),y,z)) for z in Z] for y in Y] for q in (0,1)]; f=[]
    for q in (0,1): f+=[P.bm.faces.new((e[q][j][k],e[q][j+1][k],e[q][j+1][k+1],e[q][j][k+1])) for j in range(ny) for k in range(nz)]
    for k in (0,nz): f+=[P.bm.faces.new((e[0][j][k],e[0][j+1][k],e[1][j+1][k],e[1][j][k])) for j in range(ny)]
    for j in (0,ny): f+=[P.bm.faces.new((e[0][j][k],e[0][j][k+1],e[1][j][k+1],e[1][j][k])) for k in range(nz)]
    P._finish(f,m); bmesh.ops.recalc_face_normals(P.bm,faces=f)
def duct():
    t=.12; g=1.0
    for x0,x1,side in ((DX0,CX0-.2,0),(CX1+.2,GAPX,-1),(GAPX,DX1,1)):
        P=Part('duct'); n0=Part.count if side<1 else n0; Part.count=n0                       # both pieces count as one, so the tiny offsets of all later boxes stay the same
        if side: P.box=lambda a,b,c,d,e_,f_,m,*_,P=P,side=side: cbox(P,a,b,c,d,e_,f_,m,side)
        P.box(x0,DY0,DZ0,x1,DY0+t,DZ1,galv,0); P.box(x0,DY1-t,DZ0,x1,DY1,DZ1,galv,0); P.box(x0,DY0,DZ0,x1,DY1,DZ0+t,galv,0)
        P.box(x0,DY0+t,DZ0+t,x1,DY0+g,DZ1-.2,linerc,0); P.box(x0,DY1-g,DZ0+t,x1,DY1-t,DZ1-.2,linerc,0); P.box(x0,DY0+g,DZ0+t,x1,DY1-g,DZ0+g,linerc,0)       # insulation, its dark face looks to the air
        P.box(x0,DY0+g,DZ0+g,x1,DY0+g+.09,DZ1-.24,liner,0); P.box(x0,DY1-g-.09,DZ0+g,x1,DY1-g,DZ1-.24,liner,0); P.box(x0,DY0+g,DZ0+g,x1,DY1-g,DZ0+g+.09,liner,0)
        if CLOSED: P.box(x0,DY0,DZ1-t,x1,DY1,DZ1,galv,0)
        else: [P.box(x0,y-.09,DZ1-.3,x1,y+.09,DZ1+.03,steelx,0) for y in (DY0+.06,DY1-.06)]
        P.done()
    if CLOSED:                                                                                 # cross breaks keep the sheet from drumming
        edge=lambda side,up: [(gapx(side,y,DZ1+.03),y) for y in [DY0+.05+(DY1-DY0-.1)*k/44 for k in (range(45) if up else range(44,-1,-1))]]
        for a,b,q in ((DX0,CX0-.9,[(DX0,DY0+.05),(CX0-.9,DY0+.05),(CX0-.9,DY1-.05),(DX0,DY1-.05)]),(CX1+.9,GAPX-.7,[(CX1+.9,DY1-.05),(CX1+.9,DY0+.05)]+edge(-1,True)),(GAPX+.7,65.2,[(65.2,DY0+.05),(65.2,DY1-.05)]+edge(1,False))):
            P=Part('xb'); c=P.bm.verts.new(v((a+b)/2,(DY0+DY1)/2,DZ1+.42)); w=[P.bm.verts.new(v(x,y,DZ1+.03)) for x,y in q]; P._finish([P.bm.faces.new((w[i],w[(i+1)%len(w)],c)) for i in range(len(w))],galv); P.done()
    ductflange(CX0-.2,CLOSED); ductflange(CX1+.2,CLOSED); ductflange(66,CLOSED)
    for x in (11.5,72):                                                                      # trapeze of strut under the duct
        channel((x,DY0-1.35-.95,DZ0-4),(x,DY0-1.35-.95,DZ1+3.4),(1,0,0)); P=Part('rod')
        for z in (DZ0-2.6,DZ1+2.3): P.cyl(x,z,DY0-3.8,WY1,.19,galvp,axis='y',seg=10); [P.cyl(x,z,DY0-1.35-1.9-.42*s0,DY0-1.35-1.9-.42*s0+.36,.42,inox,axis='y',seg=6,smooth=False) for s0 in (1,-5.6)]
        P.done()
    if CLOSED:
        P=Part('door'); x0,y0,x1,y1=31.6,16.4,39.8,26.2; P.box(x0-.7,y0-.7,DZ1,x1+.7,y1+.7,DZ1+.5,galv2,.1); P.box(x0,y0,DZ1+.4,x1,y1,DZ1+1.0,galv,.16)
        for y in (y0+2,y1-2): P.box(x1-.6,y-.35,DZ1+1,x1+.9,y+.35,DZ1+1.35,steelx,.1); P.cyl(x1-.3,y,DZ1+1.3,DZ1+1.75,.32,steelx,seg=6,smooth=False); P.box(x0-.7,y-.7,DZ1+.4,x0+.5,y+.7,DZ1+1.15,galv2,.1)
        P.done(); decal('door',x0+1.05,y0+4.2,DZ1+1.03,6); decal('flow',2.2,21.2,DZ1+.44,6.4)
# ---------------------------------------------------------------- the coil: fins, tubes, return bends and two headers in front
def coil():
    y0,y1,z0,z1=DY0+1.1,DY1-1.1,DZ0+.6,DZ1-.5; P=Part('ccase')
    for y in (DY0,DY1-.12): P.box(CX0,y,DZ0,CX1,y+.12,DZ1,galv,0)
    P.box(CX0,DY0,DZ0,CX1,DY1,DZ0+.12,galv,0); P.box(CX0+.3,DY0+.12,DZ1-.12,CX1-.3,DY1-.12,DZ1,galv,.03)
    for x in (CX0-.2,CX1+.2): [P.box(x-.06,a,DZ0,x+.06,b,DZ1,galv,0) for a,b in ((DY0,DY0+1.05),(DY1-1.05,DY1))]
    P.done(); F=Part('fins'); fx0,fx1=CX0+.7,CX1-.7; n=int(args.get('fins',66)); st=(z1-z0)/n
    for i in range(n): F.box(fx0,y0,z0+i*st+st*.3,fx1,y1,z0+i*st+st*.42,finm,0)
    F.done(); U=Part('tubes'); rows=[]; pit=1.24; N=int((y1-y0)/pit)
    for k in range(4):
        x=fx0+(k+.5)*(fx1-fx0)/4; ys=[y0+.62+i*pit+(pit/2 if k%2 else 0) for i in range(N)]; ys=[y for y in ys if y<y1-.35]; rows.append((x,ys))
        for y in ys: U.cyl(x,y,DZ0+.2,DZ1+.35,.31,cop,seg=18); U.cyl(x,y,DZ1,DZ1+.42,.36,cop,seg=18)
    U.done(); hh={}
    def bend(a,b): wire([(*a,DZ1+.3),(a[0]+.02*(b[0]-a[0]),a[1]+.02*(b[1]-a[1]),DZ1+.85),((a[0]+b[0])/2,(a[1]+b[1])/2,DZ1+1.35),(b[0]-.02*(b[0]-a[0]),b[1]-.02*(b[1]-a[1]),DZ1+.85),(*b,DZ1+.3)],cop,.3,key='ub')
    for (xa,ya),(xb,yb) in ((rows[0],rows[1]),(rows[2],rows[3])):                              # rows are joined in pairs; the outer ones go to the headers
        for a,b in zip(ya,yb): bend((xa,a),(xb,b)) if 0 else None
    for k in (1,2):
        x,ys=rows[k]; [bend((x,ys[i]),(x,ys[i+1])) for i in range(0,len(ys)-1,2)]
    H=Part('hdr')
    for x,row in ((HR,rows[0]),(HS,rows[3])):
        H.cyl(x,ZP,DY0+.9,DY1-.4,.82,cop,axis='y',seg=36)
        for i,y in enumerate(row[1]):
            if y<DY1-.9: wire([(row[0],y,DZ1+.2),(row[0],y,DZ1+1.4),((row[0]+x)/2,y,(DZ1+ZP)/2+.3),(x,y,ZP-1.1),(x,y,ZP-.6)],cop,.3,key='feed')
    turned(H,[(.82,DY0+.9),(.6,DY0+.5),(.02,DY0+.4)],cop,'y',HR,ZP,36); turned(H,[(.82,DY1-.4),(.6,DY1),(.02,DY1+.1)],cop,'y',HS,ZP,36); H.done()
    P=Part('vent'); P.cyl(HS,ZP,DY1,DY1+1.1,.24,brass,axis='y',seg=14); P.cyl(HS,ZP,DY1+.5,DY1+1.0,.4,brass,axis='y',seg=6,smooth=False); P.cyl(HS,ZP,DY1+1.1,DY1+1.3,.5,brass,axis='y',seg=12); P.done()
    P=Part('drn'); P.cyl(HR,ZP,DY0-.6,DY0+.5,.24,brass,axis='y',seg=14); P.cyl(HR,ZP,DY0-.9,DY0-.3,.42,brass,axis='y',seg=6,smooth=False); P.done()
    if CLOSED:                                                                                 # sheet metal cover over the headers
        C=Part('hbox'); C.box(CX0+.2,DY0+.3,DZ1,CX1-.2,DY1-.3,ZP+2.3,galv,.22,3); [C.cyl(x,y,ZP+2.28,ZP+2.5,.26,steelx,seg=6,smooth=False) for x in (CX0+.8,CX1-.8) for y in (DY0+1,DY1-1)]; C.done(); decal('coil',(CX0+CX1)/2-2.3,DY1-3.4,ZP+2.34,4.6)
# ---------------------------------------------------------------- the piping
def dialt(x,y,z,name,R=1.5):
    """Dial thermometer in a well, its face looks to the viewer; the page draws the needle"""
    P=Part('dt'); P.cyl(x,y,z-1.8,z,.34,brass,seg=16); P.cyl(x,y,z-1.6,z-.9,.6,brass,seg=6,smooth=False); P.cyl(x,y,z,z+.55,R,steelx,seg=56); turned(P,[(R*.97,z+.5),(R*1.05,z+.55),(R*1.05,z+.75),(R*.97,z+.8),(R*.93,z+.62)],steelx,'z',x,y,56); P.done(); face_at('dial',(x,y,z+.6),(0,0,1),2*R*.95); SPOT[name]=(x,y,z+.62,R*.86)
def reducer2(x0,x1,r0,r1): P=Part('red'); L=x1-x0; turned(P,[(r0,x0),(r0,x0+L*.25),(r1,x0+L*.75),(r1,x1)],cop,'x',YL,ZP,40); turned(P,[(r0+.1,x0-.5),(r0+.1,x0+.35),(r0,x0+.4)],cop,'x',YL,ZP,40); P.done()
def supply():
    z=ZP; r=R2
    if BIG:
        a,b=VX-5.0,VX+5.0; pipe([(5.4+3.4,YL,z),(a-1.7,YL,z)],r,T_) if 0 else None; tube([(8.6,YL,z),(a-1.2,YL,z)],cop,r); tube([(b+1.2,YL,z),(24,YL,z)],cop,r)
        for s in (-1,1):
            P=Part('cfl'); x=VX+s*4.25; P.cyl(YL,z,*sorted((x+s*.06,x+s*.72)),3.5,iron,axis='x',seg=60); P.cyl(YL,z,*sorted((x,x+s*.1)),2.6,rub,axis='x',seg=48); turned(P,[(1.75,x+s*.6),(1.7,x+s*1.2),(1.25,x+s*1.9),(1.2,x+s*2.3)],iron,'x',YL,z,40)
            for i in range(4): a_=rad(45+90*i); P.cyl(YL+2.75*math.cos(a_),z+2.75*math.sin(a_),*sorted((x-s*1.35,x+s*1.45)),.3,steelx,axis='x',seg=10); [P.cyl(YL+2.75*math.cos(a_),z+2.75*math.sin(a_),*sorted((x+q,x+q+w)),.55,steelx,axis='x',seg=6,smooth=False) for q,w in ((-s*.66-(.5 if s>0 else 0),.5),(s*.72-(.5 if s<0 else 0),.5))]
            P.done()
    else:
        tube([(8.6,YL,z),(VX-4.7,YL,z)],cop,r); reducer2(VX-5.0,VX-3.9,r+.0,.78); tube([(VX-4.0,YL,z),(VX-2.2,YL,z)],cop,.74); tube([(VX+2.2,YL,z),(VX+4.0,YL,z)],cop,.74); P=Part('red2'); turned(P,[(.78,VX+3.9),(.78,VX+4.2),(r,VX+4.75),(r,VX+5.0)],cop,'x',YL,z,40); P.done(); tube([(VX+4.9,YL,z),(24,YL,z)],cop,r)
        for s in (-1,1): P=Part('adp'); P.cyl(YL,z,*sorted((VX+s*2.7,VX+s*3.6)),1.02,cop,axis='x',seg=8,smooth=False); P.cyl(YL,z,*sorted((VX+s*3.55,VX+s*4.0)),.86,cop,axis='x',seg=30); P.done()
    pipe([(-24,YL,z),(3.0,YL,z)],r,T_,wins=[(0,14.6,20.6)]); tube([(-22,YL,z),(4,YL,z)],cop,r) if 0 else None; tube([(2.8,YL,z),(4,YL,z)],cop,r); strainer((6.4,YL,z),(1,0,0),r*.98,(0,-1,0)); pt_plug((9.9,YL+r,z),(0,1,0),.32)
    e0=VX+(7.2 if BIG else 5.0); pipe([(21.7 if not BIG else 23.2,YL,z),(HS,YL,z),(HS,DY0+(0.4 if CLOSED else -.4),z)],r,T_,wins=[(1,4.6,8.0)],bend=3.0); tube([(HS,DY0-.8,z),(HS,DY0+1.2,z)],cop,r*.86) if not CLOSED else None
    label('hws',(HS,11.6,z),(0,1,0),r+T_,4.6,(math.sin(rad(YAW)),0,1)) if CLOSED else None; label('hws',(-5.8,YL,z),(1,0,0),r+T_,5.2,(0,.15,1))
    for x in (-2.0,23.0 if not BIG else 24.0):                                  # strut brackets from the wall
        y=YL-r-T_-.04; channel((x,y-.95,0),(x,y-.95,z+3.2),(1,0,0)); channel((x,y-14,1),(x,y+2.6,1),(0,0,1)); d=Vector((0,-9,-14)); channel((x+1.96,y-1.2,z-14),(x+1.96,y-13,1.4),(1,0,0)) if 0 else None; P=Part('clmp'); R=r+T_; turned(P,[(R+.05,x-.75),(R+.16,x-.75),(R+.16,x+.75),(R+.05,x+.75)],galvp,'x',YL,z,48); P.box(x-.75,YL+R,z-.55,x+.75,YL+R+1.3,z-.12,galvp,.04); P.box(x-.75,YL+R,z+.12,x+.75,YL+R+1.3,z+.55,galvp,.04); P.cyl(x,YL+R+.85,z-1.0,z+1.0,.17,inox,seg=10); P.cyl(x,YL+R+.85,z+.55,z+.9,.34,inox,seg=6,smooth=False); P.done()
def ret():
    z=ZP; r=R2; pipe([(HR,DY1-(.4 if CLOSED else -.6),z),(HR,YR_,z),(12.4,YR_,z)],r,T_,wins=[],bend=2.6) if 0 else None
    tube([(HR,DY1-1,z),(HR,YR_,z),(HR-3.4,YR_,z)],cop,r*.95,2.3); P=Part('elbj'); P.done() if 0 else None
    pipe([(20.1,YR_,z),(9.8,YR_,z)],r,T_,wins=[(0,2.6,9.2)]); tube([(20.5,YR_,z),(19.8,YR_,z)],cop,r); tube([(10,YR_,z),(8.8,YR_,z)],cop,r); balancer((6.0,YR_,z),(-1,0,0),r*.98,(0,0,1)); tube([(3.4,YR_,z),(-.6,YR_,z)],cop,r); pipe([(-.9,YR_,z),(-26,YR_,z)],r,T_,wins=[(0,1.6,7.6)]); label('hwr',(14.6,YR_,z),(1,0,0),r+T_,5.2,(0,.15,1)) if CLOSED else None
    label('hwr',(-11.6,YR_,z),(1,0,0),r+T_,5.2,(0,.15,1))
    for x in (18.9,-9.4): clevis((x,YR_,z),r+T_,WY1) if 0 else hanger(x,YR_,z,r+T_)
def hanger(x,y,z,R):
    P=Part('hg'); w=.6; turned(P,[(R+.05,x-w),(R+.17,x-w),(R+.17,x+w),(R+.05,x+w)],galvp,'x',y,z,48); P.box(x-w,y+R,z-.4,x+w,y+R+.9,z+.4,galvp,.06); P.cyl(x,z,y+R+.6,WY1,.19,galvp,axis='y',seg=10); P.cyl(x,z,y+R+.9,y+R+1.25,.36,inox,axis='y',seg=6,smooth=False); P.done()
# ---------------------------------------------------------------- the control valve
def half(P,pts,m,face,x,y,z,full):
    """Turned around the stem; cut open, its section gets the color face. pts: outline (r,t) from the inside bottom around to the inside top"""
    if full: turned(P,pts,m,'y',x,z,56); return
    turned(P,pts,m,'y',x,z,40,180,360)
    for s in (-1,1): flat(P,[(x+s*r,t,z+.004) for r,t in pts],face)
def valve():
    x,y,z=VX,YL,ZP; k=1 if BIG else KS; n='big' if BIG else 'small'; full=CLOSED
    cast(n if full else n+'cut',(x,y,z),[ironc if BIG else bronze,cutr,ironi if BIG else bronzei],k); P=Part('trims')
    if BIG:
        half(P,[(1.02,y+.36),(1.42,y+.36),(1.42,y-.7),(1.02,y-.7)],brass,brassc,x,y,z,full)
        half(P,[(.36,y+2.2),(1.04,y+2.2),(1.04,y+3.34),(2.2,y+3.36),(2.2,y+3.8),(.95,y+3.84),(.95,y+4.7),(.36,y+4.7)],ironc,cutr,x,y,z,full); half(P,[(.02,y-3.22),(2.25,y-3.22),(2.25,y-3.62),(.02,y-3.62)],ironc,cutr,x,y,z,full); half(P,[(.02,y-3.2),(1.38,y-3.2),(1.38,y-2.5),(.02,y-2.5)],ironc,cutr,x,y,z,full)
        for i in range(6):
            a=rad(60*i+(30 if full else 0)); q=(x+1.9*math.cos(a),z+1.9*math.sin(a))
            if full or q[1]<z-.2: P.cyl(*q,y+2.7,y+4.25,.2,steelx,axis='y',seg=10); P.cyl(*q,y+3.82,y+4.1,.36,steelx,axis='y',seg=6,smooth=False); P.cyl(*q,y-4.0,y-2.6,.2,steelx,axis='y',seg=10); P.cyl(*q,y-3.9,y-3.62,.36,steelx,axis='y',seg=6,smooth=False)
        by=y+4.0; top=y+4.7; rs=.24; hub=by
        for i in range(4): half(P,[(.25,top-1.6+i*.34),(.38,top-1.6+i*.34),(.38,top-1.3+i*.34),(.25,top-1.3+i*.34)],packm,packm,x,y,z,full)
        P.cyl(x,z,top,top+.45,.62,brass,axis='y',seg=6,smooth=False)
    else:
        q=KS; hf=lambda pts,a,b: half(P,[(r_*q,y+t_*q) for r_,t_ in pts],a,b,x,y,z,full)
        hf([(.5,.08),(.68,.08),(.68,-.34),(.5,-.34)],brass,brassc); hf([(.21,1.02),(.6,1.02),(.6,1.98),(.98,2.0),(.98,2.52),(.64,2.56),(.64,3.3),(.21,3.3)],brass,brassc); hf([(.02,-1.3),(.84,-1.3),(.84,-1.88),(1.1,-1.9),(1.1,-2.3),(.02,-2.3)],brass,brassc)
        if full: P.cyl(x,z,y+2.0*q,y+2.5*q,1.14*q,brass,axis='y',seg=6,smooth=False); P.cyl(x,z,y-2.36*q,y-1.92*q,1.24*q,brass,axis='y',seg=6,smooth=False)
        for i in range(4): hf([(.17,2.1+i*.24),(.33,2.1+i*.24),(.33,2.31+i*.24),(.17,2.31+i*.24)],packm,packm)
        hub=y+2.62*q; top=y+3.3*q; P.cyl(x,z,top,top+.34*q,.52*q,brass,axis='y',seg=6,smooth=False)
    P.done(); h=5.0 if BIG else 4.0; ky=1.25 if BIG else 1; cast('yokeb' if BIG else 'yoke',(x,hub,z),[alum]); w=1.6 if BIG else 1.32; yb=hub+h+.28; ka=1.14 if BIG else 1
    cast('base',(x,yb,z),[basem],ka); cast('lid',(x,yb,z),[lidm],ka); A=Part('actp')
    A.box(x-3.72*ka,yb+1.42*ka,z-2.72*ka,x+3.72*ka,yb+1.68*ka,z+2.72*ka,gask,.5,4) if 0 else None
    f=z+2.7*ka; A.box(x-2.0*ka,yb+.5*ka,z+2.36*ka,x-.3*ka,yb+1.1*ka,z+2.62*ka,black,.12,3); A.cyl(x+2.5*ka,yb+.8*ka,z+2.2*ka,z+2.66*ka,.42*ka,black,seg=26); A.box(x+2.44*ka,yb+.5*ka,z+2.6*ka,x+2.56*ka,yb+1.1*ka,z+2.72*ka,hoop,.02)                # hand crank clip and the hole for it
    A.cyl(yb+.8*ka,z-.6,x+3.4*ka,x+4.1*ka,.46,black,axis='x',seg=20); A.cyl(yb+.8*ka,z-.6,x+3.9*ka,x+4.3*ka,.6,galvp,axis='x',seg=8,smooth=False); A.done(); decal('act',x-2.6*ka,yb+1.98*ka,f+.02,5.2*ka)
    SPOT['whip']=(x+4.3*ka,yb+.8*ka,z-.6); sy=hub+(1.5 if BIG else 1.12); sh=2.6 if BIG else 2.0; q=Part('scp'); q.box(x+w-.28*ky,sy-.1,z+.5*ky,x+w+.3*ky,sy+sh+.1,z+.6*ky,alum,.03); q.done(); decal('scale',x+w-.24*ky,sy,z+.6*ky+.05,.44*sh/2.0)
    T=Part('tag'); T.box(x-w-.95*ky,hub+1.0*ky,z+.62*ky,x-w+1.0*ky,hub+2.1*ky,z+.68*ky,hoop,.05); T.done(); SPOT['bplate' if BIG else 'plate']=(x-w-.9*ky,hub+1.05*ky,z+.7*ky,1.85*ky)
    return dict(x=x,y=y,z=z,hub=hub,yb=yb,k=k,w=w)
LIFT=.62
def trim(o,x):
    """What moves: plug, stem, clamp with its pointer. x: 0 closed, 1 open"""
    X,Y,Z=o['x'],o['y'],o['z']; k=1.72 if BIG else KS; d=LIFT*k*x; P=Part('trim'); rs=.24 if BIG else .2
    b=Y+(.36 if BIG else .08*KS)+d; r=(1.02 if BIG else .5*KS); skirt=[(r*(1-.62*(t/8)**1.7)*.97,b-(.95*k)*t/8) for t in range(9)]
    turned(P,[(.02,b-1.02*k)]+skirt[::-1]+[(r*1.24,b+.0),(r*1.3,b+.05*k),(r*1.3,b+.24*k),(r*1.1,b+.32*k),(r*.62,b+.36*k),(r*.55,b+.62*k),(rs,b+.68*k)],steelx,'y',X,Z,64)
    P.cyl(X,Z,b+.6*k,o['yb']+.6,rs,steelx,axis='y',seg=28); c=o['hub']+(2.1 if BIG else 1.55)+d; q=.8 if not BIG else 1.0
    P.box(X-q*.62,c-.26*q,Z-.42*q,X+q*.62,c+.26*q,Z+.42*q,steelx,.08); P.box(X-q*.62,c-.05*q,Z+.38*q,X+q*.62,c+.05*q,Z+.44*q,dark,0); [P.cyl(X+s*.38*q,c,Z+.3*q,Z+.62*q,.14*q,black,seg=6,smooth=False) for s in (-1,1)]
    P.box(X+.5*q,c-.05*q,Z+.44*q,X+o['w']+.05,c+.05*q,Z+.74*q,redm,.02); P.cyl(X,Z,c+.26*q,c+.5*q,rs*1.9,steelx,axis='y',seg=6,smooth=False); P.done()
# ---------------------------------------------------------------- sensors, panel, conduit
def sensors():
    for n,x in (('near',X1_),('far',X2_)):
        P=Part('sns'); y=DY0; P.cyl(x,PZ,y-.8,y+8.0,.13,steelx,axis='y',seg=14); P.cyl(x,PZ,y+6.4,y+8.1,.17,steelx,axis='y',seg=14); P.cyl(x,PZ,y+.98,y+1.2,.8,black,axis='y',seg=24); P.cyl(x,PZ,y-.5,y,.55,galvp,axis='y',seg=20)
        P.box(x-2.0,y-3.0,PZ-1.6,x+2.0,y-.4,PZ+1.6,plasticw,.35,3); P.box(x-2.05,y-3.05,PZ+1.45,x+2.05,y-.35,PZ+1.95,plasticw,.25,3); [P.cyl(x+a*1.65,y-1.7+b*.95,PZ+1.9,PZ+2.02,.16,steelx,seg=10) for a,b in ((-1,-1),(1,1))]; P.done(); decal('t1' if n=='near' else 't2',x-1.5,y-2.55,PZ+2.04,3.0); SPOT[n]=(x,y+7.6,PZ); SPOT[n+'h']=(x,y-3.0,PZ)
PNX,PNY,PNW,PNH,PND=31.0,-5.2,24,14.6,8
def panel():
    x0,y0,x1,y1=PNX,PNY,PNX+PNW,PNY+PNH; P=Part('enc'); P.box(x0,y0,.3,x1,y1,PND-.6,encm,.25,3); P.box(x0+.25,y0+.25,PND-.7,x1-.25,y1-.25,PND-.4,gask,.1); P.box(x0-.1,y0-.1,PND-.4,x1+.1,y1+.1,PND+.35,encd,.3,3); [P.box(x0-.35,y,PND-1.3,x0+.25,y+2.2,PND+.2,encm,.12) for y in (y0+1.8,y1-4.0)]
    [P.cyl(x1-1.5,y,PND+.3,PND+.75,.62,steelx,seg=28) for y in (y0+3,y1-3)]; [P.box(x1-1.56,y-.4,PND+.7,x1-1.44,y+.4,PND+.8,dark,0) for y in (y0+3,y1-3)]; [P.box(a,b,0,a+1.5,b+1.2,.5,galvp,.1) for a in (x0+1.2,x1-2.7) for b in (y0-1,y1-.2)]
    sx,sy,sw,sh=x0+1.6,y0+1.4,15.8,9.6; P.box(sx,sy,PND+.2,sx+sw,sy+sh,PND+.85,plastic_(),.35,3); P.box(sx+.75,sy+.75,PND+.8,sx+sw-.75,sy+sh-.75,PND+.9,screenm,.05); P.done(); SPOT['screen']=(sx+.75,sy+sh-.75,PND+.92,sw-1.5,sh-1.5)
    decal('tcp',x0+1.8,y1-3.1,PND+.38,11.5); L=Part('lamps'); lx=x1-3.0 if 0 else x0+20.6
    for y,n,dn in ((y1-4.4,'power','pwr'),(y1-7.9,'alarm','alm')): L.cyl(lx,y,PND+.3,PND+.75,.78,steelx,seg=36); L.cyl(lx,y,PND+.7,PND+1.15,.56,mat('l'+n,'#2f7a4c' if n=='power' else '#7d2a26',.25),seg=32,r2=.5); SPOT[n]=(lx,y,PND+1.2); decal(dn,lx-1.2,y+.95,PND+.38,2.4)
    L.cyl(lx,y0+2.6,PND+.3,PND+.7,.86,steelx,seg=36); L.cyl(lx,y0+2.6,PND+.65,PND+.95,.66,black,seg=32); L.done(); SPOT['hoa']=(lx,y0+2.6,PND+1.0); decal('hoa',lx-2.2,y0+3.7,PND+.38,4.4); decal('volt',x0+14.6,y1-2.9,PND+.38,3.6)
def plastic_(): return mat('plasticx','#23282d',.42)
WAYS={}
def runs():
    m=M_('mc','#8f979d',.42,.75,bump=.8,bscale=210); r=.42; top=PNY+PNH
    for n,x,dx in (('near',X1_,PNX+7),('far',X2_,PNX+17)):
        q=[(x,DY0-3.0,PZ-.4),(x,DY0-4.0,PZ-.8),(x+(dx-x)*.4,top+1.9,PZ-6),(dx-(dx-x)*.1,top+2.4,6.4),(dx,top+1.6,4),(dx,top,4)]; tube_path(smooth_(q),.17,cwire); WAYS[n]=q
        P=Part('sg'); P.cyl(x,PZ-.4,DY0-3.5,DY0-3.0,.42,black,axis='y',seg=16); P.cyl(dx,4,top,top+.9,.5,black,axis='y',seg=8,smooth=False); P.cyl(dx,4,top+.8,top+1.3,.36,black,axis='y',seg=16); P.done()
    wx,wy,wz=SPOT['whip']; by=top-2.4; q=[(wx,wy,wz),(wx+1.6,wy-.2,wz-.4),(wx+4.6,wy-2.6,wz-6),(wx+8.4,by+.6,12),(PNX-2.6,by+.05,5.2),(PNX-1.2,by,4),(PNX,by,4)]; tube_path(smooth_(q),.3,m); WAYS['out']=q[::-1]; P=Part('wg'); P.cyl(by,4,PNX-1.0,PNX,.55,galvp,axis='x',seg=8,smooth=False); P.cyl(by,4,PNX-1.5,PNX-.9,.42,galvp,axis='x',seg=18); P.done()
    emt([(PNX+12,top,3.2),(PNX+12,DY0+3,3.2)],.6,None,(),90)
def smooth_(p,n=14):
    q=[Vector(a) for a in p]; q=[q[0]*2-q[1]]+q+[q[-1]*2-q[-2]]; out=[]
    for a,b,c,d in zip(q,q[1:],q[2:],q[3:]): out+=[.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3) for t in [i/n for i in range(n)]]
    return out+[q[-2]]
wallpart(); duct(); coil(); supply(); ret(); V_=valve(); sensors(); panel(); runs()
if not CLOSED and 'seq' not in args or 'trim' in args: trim(V_,float(args.get('trim',.5))) if 'trim' in args else None
if CLOSED and 'trim' not in args: pass
dialt(1.3,YL,ZP+R2+T_+1.4,'ts'); dialt(1.4,YR_,ZP+R2+1.6,'tr')
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.8))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-14,66,104),(22,14,18),44,float(args.get('key',620)),'#fff6ea'); area((96,30,100),(34,12,14),50,float(args.get('fill',330)),'#f1f6fb'); area((26,-46,96),(26,4,16),60,float(args.get('low',130)))
if not CLOSED:
    for x,e in ((8,14),(36,16),(60,16)): q=area((x,DY1-1.3,18),(x,DY0+4,12),16,float(args.get('ins',1.6))*e,'#ffffff',10); q.visible_camera=False; q.visible_glossy=False
    q=area((VX,YL+3,ZP+16),(VX,YL,ZP-1),7,float(args.get('vin',10))); q.visible_camera=False; q.visible_glossy=False
TX,TY,TZ=float(args.get('cx',28.0)),float(args.get('cy',17.7)),ZP
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=rad(YAW),rad(PITCH)
o.location=v(TX+DIST*math.sin(a)*math.cos(b),TY+DIST*math.sin(b),TZ+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX,TY,TZ)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',460)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',57)); c.shift_x=float(args.get('sx',0)); c.shift_y=float(args.get('sy',0)); c.clip_end=2000; c.clip_start=.1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def around(pts,pad=2):
    q=[proj(p) for p in pts]; x=[a for a,_ in q]; y=[b for _,b in q]; k=2.5; return [max(0,math.floor((min(x)-pad)*k)/k),max(0,math.floor((min(y)-pad)*k)/k),min(FW,math.ceil((max(x)+pad)*k)/k),min(FH,math.ceil((max(y)+pad)*k)/k)]
def corners(x0,y0,z0,x1,y1,z1): return [(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
AREAS={'trim':around(corners(VX-1.0,YL-1.4,ZP-.9,VX+1.7,YL+8.0,ZP+1)),'btrim':around(corners(VX-1.6,YL-1.7,ZP-1.4,VX+2.0,YL+9.9,ZP+1.4)),'big':around(corners(9.8,YL-4.2,ZP-3,24.0,YL+15.4,ZP+3.4)),'small':around(corners(VX-5,YL-3.2,ZP-3,VX+5,YL+12,ZP+3))}
def matrix():
    mi=o.matrix_world.inverted(); k=FW*c.lens/36
    def cam(p): return mi@v(*p)
    z=cam((0,0,0)); d=[cam(e)-z for e in ((1,0,0),(0,1,0),(0,0,1))]; w=[-d[0].z,-d[1].z,-d[2].z,-z.z]; ox=FW/2-FW*c.shift_x; oy=FH/2+FW*c.shift_y
    mx=[k*q.x+ox*(-q.z) for q in (*d,z)]; my=[-k*q.y+oy*(-q.z) for q in (*d,z)]; s=w[3]; return [[round(q/s,9) for q in row] for row in (mx,my,w)]
RUNS=[]
if PASS=='base' and 'seq' not in args:
    for p,q,r_ in fittings.WINS: u=(Vector(q)-Vector(p)).normalized(); RUNS.append([tuple(p),tuple(q),r_,visible(sc,o,Vector(p)+u*1.3,Vector(q)-u*1.3,r_*.7,r_+.15)])
json.dump({'M':matrix(),'spot3':{k:[round(q,3) for q in p] for k,p in SPOT.items()},'areas':AREAS,'ways':{k:[[round(q,2) for q in p] for p in w] for k,w in WAYS.items()},'runs':RUNS,'frame':[FW,FH]},open(HERE+f'out/scene-{PASS}.json','w')); import time
if 'norender' in args: raise SystemExit
if 'crop' in args: border([float(z) for z in args['crop'].split(',')])
if 'area' in args: border(AREAS[args['area']])
if 'seq' in args:                                                                              # only the moving parts, everything else leaves a hole
    border(AREAS[args['seq']]); n=int(args.get('n',16))
    for ob in bpy.data.objects:
        if ob.type in('MESH','CURVE'): ob.is_holdout=True
    for k in range(n): [bpy.data.objects.remove(ob) for ob in list(bpy.data.objects) if ob.name.split('.')[0]=='trim']; trim(V_,k/(n-1)); r.filepath=HERE+f"seq/{args['seq']}{k:02d}.png"; bpy.ops.render.render(write_still=True)
    raise SystemExit
r.filepath=HERE+OUT; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')

# VAV box with reheat above a lay-in ceiling, at one scale: 6.4 units are one inch. Own design; dimensions follow common 8 inch boxes, no product is copied.
# box.py pass=base|closed|loose|lamp|sun px=.. spp=.. out=..      box.py seq=dmp n=19      areas and the camera go to out/scene.json
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import kit; from kit import *; from parts import *
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png'); sc=bpy.context.scene
random.seed(7); DMP=float(args.get('dmp',.35)); CLOSED=PASS=='closed'; SPOT={}
# ---------------------------------------------------------------- materials
galv=mat('galv','#bcc3c7',.36,.85,bump=.06,bscale=26); galv2=mat('galv2','#a2aaaf',.4,.8,bump=.05,bscale=26); skin=mat('skin','#c3cacd',.38,.75,bump=.05,bscale=30); steel=mat('steel','#b4babf',.28,1); alu=mat('alu','#d6dadc',.32,.9); dark=mat('dark','#0b0c0d',.8); black=mat('black','#1a1c1e',.5)
liner=mat('liner','#868d92',.95,bump=.4,bscale=200); wool=mat('wool','#e2cf8e',.95,bump=.9,bscale=70); fsk=mat('fsk','#c9cdd0',.36,.8,bump=.45,bscale=16); foilt=mat('foilt','#dfe2e4',.25,.9); flexj=mat('flexj','#c4c9cc',.34,.85,bump=.6,bscale=30); strapm=mat('strapm','#8f979c',.45,.7); mastic=mat('mastic','#8d9499',.8,bump=.3,bscale=60)
finh=mat('finh','#d3d7d9',.34,.8); shaftm=mat('shaftm','#a9b0b4',.3,1); white=mat('white','#eceeed',.4); lgray=mat('lgray','#d6dadc',.42); mgray=mat('mgray','#8d959b',.5); slate=mat('slate','#59636c',.45); red=mat('red','#c22a22',.4); yellow=mat('yellow','#eec32b',.45); green=mat('green','#2f8f55',.5); grayt=mat('grayt','#6d757c',.5)
conc=mat('conc','#b9b5ad',.95,bump=.5,bscale=50); deck=mat('deck','#aab1b5',.42,.7,bump=.05,bscale=30); stone=mat('stone','#99948a',.95,bump=.4,bscale=60)
tile=mat('tile','#eceae5',.95,bump=.5,bscale=130); tilec=mat('tilec','#cfc7b4',1,bump=.6,bscale=120); tbar=mat('tbar','#f2f3f2',.4); paint=mat('paint','#e6e8e5',.9,bump=.05,bscale=200); paint2=mat('paint2','#c9ccca',.95,bump=.1,bscale=90); gyp=mat('gyp','#efece4',.95); stud=mat('stud','#9fa7ac',.4,.8)
lamp=mat('lamp','#fffaf0',.4,emit=2.2); glass=mat('glass','#ffffff',.05,alpha=.1); plastic=mat('plastic','#1c2024',.4); wood=mat('wood','#b98c5f',.5,bump=.08,bscale=20); woodd=mat('woodd','#a3794e',.55,bump=.06,bscale=20); leaf=mat('leaf','#3f8a4c',.6); leaf2=mat('leaf2','#57a05a',.6); pot=mat('pot','#d9d5cc',.6); shade=mat('shade','#f3ead6',.9,emit=.0 if PASS!='lamp' else 1.9); lampm=mat('lampm','#8a8f94',.3,.9)
tubew=mat('tubew','#dfe9ee',.2,trans=.3); tuber=mat('tuber','#c3342b',.35); cgray=mat('cgray','#8d9399',.55); cpur=mat('cpur','#5b4a86',.5); cwht=mat('cwht','#e4e6e7',.5); cblk=mat('cblk','#202326',.5)
def rbox(P,cx,cy,cz,sx,sy,sz,m,ang=0,axis='z',bev=.1,about=None):
    old=set(P.bm.verts); P.box(cx-sx/2,cy-sy/2,cz-sz/2,cx+sx/2,cy+sy/2,cz+sz/2,m,bev,1); new=[q for q in P.bm.verts if q not in old]
    if ang: a={'x':'X','y':'Z','z':'Y'}[axis]; sg=-1 if axis=='z' else 1; bmesh.ops.rotate(P.bm,cent=v(*(about or (cx,cy,cz))),matrix=Matrix.Rotation(math.radians(ang)*sg,3,a),verts=new)
def turned(P,pts,m,axis,c1,c2,seg=64,a0=0,a1=math.tau,smooth=True):
    """pts: (r,t); turned around a line along x (c1=y, c2=z) or along y (c1=x, c2=z). a runs from up/right (0) to the viewer (90 degrees)"""
    full=abs(a1-a0-math.tau)<1e-6; n=seg if full else seg+1; rings=[]
    for r,t in pts: rings.append([P.bm.verts.new(v(t,c1+r*math.cos(a0+(a1-a0)*i/seg),c2+r*math.sin(a0+(a1-a0)*i/seg)) if axis=='x' else v(c1+r*math.cos(a0+(a1-a0)*i/seg),t,c2+r*math.sin(a0+(a1-a0)*i/seg))) for i in range(n)])
    f=[P.bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i])) for a,b in zip(rings,rings[1:]) for i in range(n if full else n-1)]; P._finish(f,m,smooth); bmesh.ops.recalc_face_normals(P.bm,faces=f)
def plate_hole(P,x,y0,y1,z0,z1,cy,cz,r,m,n=64,axis='x'):
    f=[]; C=[]; Q=[]
    for i in range(n):
        a=i*math.tau/n+math.pi/4; c,s=math.cos(a),math.sin(a); k=min(((y1-cy) if c>0 else (cy-y0))/max(abs(c),1e-6),((z1-cz) if s>0 else (cz-z0))/max(abs(s),1e-6)); C.append(P.bm.verts.new(v(x,cy+r*c,cz+r*s))); Q.append(P.bm.verts.new(v(x,cy+k*c,cz+k*s)))
    for i in range(n): j=(i+1)%n; f.append(P.bm.faces.new((C[i],C[j],Q[j],Q[i])))
    P._finish(f,m)
def screw(x,y,z,r=.9,axis='z'): P=Part('sc'); P.cyl(*((x,y,z,z+.7) if axis=='z' else (y,z,x,x+.7)),r,steel,axis=axis,seg=6,smooth=False); P.done()
def strap(pts,w=5,m=None):
    """Flat hanger strap through points (x,y,z), its width along x"""
    P=Part('strap'); f=[]; R=[[P.bm.verts.new(v(x+s*w/2,y,z)) for s in (-1,1)] for x,y,z in pts]
    for a,b in zip(R,R[1:]): f.append(P.bm.faces.new((a[0],a[1],b[1],b[0])))
    P._finish(f,m or strapm); P.done()
# ---------------------------------------------------------------- measures
CY,CZ,RC=98,78,25.6; WR=35; D=168; DECK=180; TOP=211; X1=812; FLOOR=-330
BX0,BX1,BY0,BY1,BZ0,BZ1=276,375,58,138,40,116; KX0,KX1=375,413; OX0,OX1,OY0,OY1,OZ0,OZ1=413,540,64,132,46,110; XB,XF=230,190; DX,DZ=711,78; ELB=49
EX0,EX1,EY0,EY1,EZ0,EZ1=283,347,66,130,116,150
LX=[-136,18,172,326,480,634,788,942]; LZ=[(0,1),(1,155),(155,D)]
# ---------------------------------------------------------------- building
def building():
    # floor slab on steel deck: ribs every six inches
    P=Part('slab'); x=-20
    while x<X1:
        P.box(x,DECK+13,1,x+38.4,TOP,D,conc,0)
        for a,b in (((x+8,DECK+13),(x+12,DECK)),((x+12,DECK),(x+28,DECK)),((x+28,DECK),(x+32,DECK+13)),((x-6.4,DECK+13),(x+8,DECK+13))): P._finish([P.bm.faces.new([P.bm.verts.new(v(*q)) for q in ((a[0],a[1],0),(b[0],b[1],0),(b[0],b[1],D),(a[0],a[1],D))])],deck)
        P._finish([P.bm.faces.new([P.bm.verts.new(v(*q)) for q in ((x+8,DECK+13.4,D-.2),(x+12,DECK,D-.2),(x+28,DECK,D-.2),(x+32,DECK+13.4,D-.2))])],conc); x+=38.4
    P.done()
    P=Part('peb')
    for i in range(120): x=random.uniform(-16,X1); y=random.uniform(DECK+16,TOP-2); q=random.uniform(.5,1.7); P.box(x,y,D-.2,x+q*1.5,y+q,D+.12,stone,.3,1)
    e=Part('de'); x=-20
    while x<X1:
        for p,q in (((x,DECK+13),(x+8,DECK+13)),((x+8,DECK+13),(x+12,DECK)),((x+12,DECK),(x+28,DECK)),((x+28,DECK),(x+32,DECK+13)),((x+32,DECK+13),(x+38.4,DECK+13))):
            L=math.hypot(q[0]-p[0],q[1]-p[1]); rbox(e,(p[0]+q[0])/2,(p[1]+q[1])/2-.3,D+.1,L+.6,.8,.7,galv2,-math.degrees(math.atan2(q[1]-p[1],q[0]-p[0])),'z',0)
        x+=38.4
    e.done(); P.done()
    # outside wall behind, with a window; bare above the ceiling
    wx0,wx1,wy1=44,204,-34; P=Part('bwall')
    for a in ((0,FLOOR,wx0,0),(wx1,FLOOR,X1,0),(wx0,wy1,wx1,0)): P.box(a[0],a[1],-6,a[2],a[3],0,paint,0)
    P.box(0,0,-6,X1,DECK+14,0,paint2,0); P.done(); W=Part('win')
    for a in ((wx0-3,wy1-1,wx1+3,wy1+3),(wx0-3,FLOOR,wx0+1,wy1+3),(wx1-1,FLOOR,wx1+3,wy1+3)): W.box(a[0],a[1],-.4,a[2],a[3],1.4,white,.4)
    for a in ((wx0,wy1-4,wx1,wy1),(wx0,FLOOR,wx0+4,wy1),(wx1-4,FLOOR,wx1,wy1),(122,FLOOR,126,wy1)): W.box(a[0],a[1],-5.4,a[2],a[3],-1.4,alu,.3)
    W.box(wx0+2,wy1-13,-1.2,wx1-2,wy1-1,5,white,1.4,3); W.done()                                        # box of the roller blind
    g=Part('gls'); g.box(wx0+3,FLOOR,-3.4,wx1-3,wy1-3,-3,glass,0); g=g.done(); g.visible_shadow=False
    s=decal('sky',wx0-120,-330,-52,470); s.visible_shadow=False; m=MATS['img_sky'].node_tree; b=next(n for n in m.nodes if n.type=='BSDF_PRINCIPLED'); t=next(n for n in m.nodes if n.type=='TEX_IMAGE'); m.links.new(t.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.9; b.inputs['Base Color'].default_value=(0,0,0,1)
    # partition to the corridor in section: boards on steel studs, up to the deck
    P=Part('part'); P.box(-20,FLOOR,0,-16,DECK,D,gyp,0); P.box(-4,FLOOR,0,0,DECK,D,paint,0); P.box(-16,DECK-5,0,-4,DECK,D,stud,0)
    for a in ((-16,-15),(-5,-4)): P.box(a[0],FLOOR,D-9,a[1],DECK-1,D-.6,stud,0)
    P.box(-16,FLOOR,D-9.6,-4,DECK-1,D-9,stud,0); P.box(-16.4,FLOOR,0,-3.6,DECK-5,D-10,wool,0); P.done()
def ceiling():
    skip={(18,1),(172,1),(326,1),(634,1)}; P=Part('tiles')
    for a,b in zip(LX,LX[1:]):
        for z0,z1 in LZ:
            if (a,z0) in skip: continue
            x0,x1=max(a+1,0),min(b-1,X1)
            if x1>x0: P.box(x0,1,z0+(1 if z0 else 0),x1,5,min(z1-1,D-.5),tile,.25)
    P.done(); P=Part('tees')
    for x in LX[1:-1]: P.box(x-.4,.6,0,x+.4,10.6,D-.4,tbar,0); P.box(x-.9,9.4,0,x+.9,11,D-.4,tbar,.2); P.box(x-3,-.5,0,x+3,.7,D-.4,tbar,.15)
    for z in (1,155): P.box(0,.6,z-.4,X1,10.6,z+.4,tbar,0); P.box(0,9.4,z-.9,X1,11,z+.9,tbar,.2); P.box(0,-.52,z-3,X1,.72,z+3,tbar,.15)
    for a in ((0,-.5,0,4,.7,D-.4),(0,-.5,0,X1,.7,4)): P.box(*a,tbar,.1)                                  # wall angle
    P.done()
    for x in (18,172,326,480,634,788):
        for z in (1.5,155): wire([(x,10,z),(x+1,60,z),(x,DECK,z)],steel,.28,key='hw')
    P=Part('led'); P.box(174,2,3,478,9,153,white,.8); P.box(176,-.2,5,476,2,151,lamp,.3); P.box(300,9,60,356,20,96,lgray,.8); P.done()      # flat LED fixture, two by four feet
    P=Part('grille'); P.box(20,-1.2,3,170,.6,6,white,.2); P.box(20,-1.2,150,170,.6,153,white,.2); P.box(20,-1.2,3,23,.6,153,white,.2); P.box(167,-1.2,3,170,.6,153,white,.2)
    for i in range(24): P.box(23+i*6,-.6,6,24+i*6,4,150,white,0)
    for i in range(24): P.box(23,-.5,6+i*6,167,4,7+i*6,white,0)
    P.box(20,4,3,170,5,4,white,0); P.done()
# ---------------------------------------------------------------- the duct from the shaft, the tap, the round duct
MX0,MX1,MY0,MY1=12,86,46,150
def mainduct():
    t=1; i=8; P=Part('main'); P.box(MX0,MY0,0,MX0+t,MY1,D-3,galv,0); P.box(MX0,MY0,0,MX1,MY0+t,D-3,galv,0); P.box(MX0,MY1-t,0,MX1,MY1,D-3,galv,0); plate_hole(P,MX1,MY0,MY1,0,D-3,CY,CZ,37,galv)
    for z in (40,146):
        for a in ((MX0-2.6,MY0-2.6,MX1+2.6,MY0),(MX0-2.6,MY1,MX1+2.6,MY1+2.6),(MX0-2.6,MY0,MX0,MY1),(MX1,MY0,MX1+2.6,MY1)): P.box(a[0],a[1],z-1.2,a[2],a[3],z+1.2,galv2,.1)
    P.box(MX0+1,MY0+1,.4,MX1-1,MY1-1,1,mat('deep','#5b6368',.8),0); P.done(); W=Part('mwrap')
    for a in ((MX0-i,MY0-i,MX1+i,MY0),(MX0-i,MY1,MX1+i,MY1+i),(MX0-i,MY0,MX0,MY1)): W.box(a[0]+.6,a[1]+.6,0,a[2]-.6,a[3]-.6,D-4,wool,0)
    for a in ((MX0-i,MY0-i,MX1+i,MY0-i+.6),(MX0-i,MY1+i-.6,MX1+i,MY1+i),(MX0-i,MY0-i,MX0-i+.6,MY1+i)): W.box(a[0],a[1],0,a[2],a[3],D-3,fsk,0)
    W.done(); W=Part('mwrap2'); plate_hole(W,MX1+i,MY0-i,MY1+i,0,D-3,CY,CZ,WR+2,fsk); W.box(MX1,MY0-i+.6,D-4.6,MX1+i-.2,MY1+i-.6,D-4,wool,0); W.done()
    for a in ((MX0-i,MY0-i-.3,40,MX1+i,MY0-i,48),(MX0-i,MY1+i,40,MX1+i,MY1+i+.3,48)): W=Part('tp'); W.box(*a,foilt,0); W.done()
    for z in (28,132):                                                                            # trapeze under the duct
        strut((MX0-i-5,MY0-i-2,z),(MX1+i+5,MY0-i-2,z),4)
        for x in (MX0-i-2,MX1+i+2): P=Part('rod'); P.cyl(x,z,MY0-i-7,DECK,1,galvp,axis='y',seg=12); P.cyl(x,z,MY0-i-6,MY0-i-4,2,inox,axis='y',seg=6,smooth=False); P.done()
def ring(P,x,r0,r1,m,a0,a1): turned(P,[(r0,x),(r1,x)],m,'x',CY,CZ,64,a0,a1,False)
def inletduct():
    full=(0,math.tau); half=(math.pi,math.tau); cutx=134; a=full if CLOSED else half
    P=Part('tap'); turned(P,[(37,MX1),(36,MX1+3),(27,MX1+20),(RC,MX1+22)],galv,'x',CY,CZ); P.done()
    P=Part('round'); turned(P,[(RC,MX1+22),(RC,cutx)],galv,'x',CY,CZ); turned(P,[(RC,cutx),(RC,BX0+5)],galv,'x',CY,CZ,64,*a); turned(P,[(RC-.7,cutx),(RC-.7,BX0+5)],galv2,'x',CY,CZ,64,*a)
    for x in (MX1+40,cutx+16,166,208,252): turned(P,[(RC,x-1),(RC+.8,x),(RC,x+1)],galv2,'x',CY,CZ,64,*(full if x<cutx else a))
    turned(P,[(RC+.2,176),(RC+1.7,177),(RC+1.7,180),(RC+.2,181)],galv2,'x',CY,CZ,64,*a); turned(P,[(RC+.3,268),(RC+1.3,269),(RC+1.3,271),(RC+.3,272)],galv2,'x',CY,CZ,64,*a)
    if not CLOSED:
        for s in (-1,1): P.box(cutx,CY+s*RC-.6,CZ-.3,BX0+4,CY+s*RC+.6,CZ+.4,steel,0)                # bright edge where the sheet is cut
        ring(P,cutx,RC-.7,RC+.3,steel,0,math.pi)
    P.done(); W=Part('rwrap'); x0,x1=MX1+8,172
    turned(W,[(WR,x0),(WR,cutx)],fsk,'x',CY,CZ); turned(W,[(WR,cutx),(WR,x1),(RC+.3,x1+1)],fsk,'x',CY,CZ,64,*a)
    if not CLOSED:
        ring(W,cutx+.02,RC+.4,WR,wool,0,math.pi)
        for s in (-1,1): W.box(cutx,CY+s*(RC+WR)/2-(WR-RC)/2,CZ-.5,x1,CY+s*(RC+WR)/2+(WR-RC)/2,CZ,wool,0)
    for x in (104,x1-4): turned(W,[(WR+.25,x-4),(WR+.25,x+4)],foilt,'x',CY,CZ,64,*(full if x<cutx else a))
    W.done(); strap([(118,DECK,CZ+WR+.6),(118,CY,CZ+WR+.6)]+[(118,CY-(WR+.6)*math.sin(k*math.pi/14),CZ+(WR+.6)*math.cos(k*math.pi/14)) for k in range(1,14)]+[(118,CY,CZ-WR-.6),(118,DECK,CZ-WR-.6)],6)
    # the flow sensor: a cross with holes that face the air, two taps on top
    P=Part('cross'); P.cyl(XF,CZ,CY-RC+.4,CY+RC-.4,1.5,alu,axis='y',seg=18); P.cyl(XF,CY,CZ-RC+.6,CZ+(RC-.8 if CLOSED else RC-3),1.5,alu,seg=18); P.cyl(CY,CZ,XF-4,XF+3.4,3.4,alu,axis='x',seg=26); P.cyl(CY,CZ,XF-4.6,XF-4,2.2,alu,axis='x',seg=22)
    for r in (8,14,20):
        for s in (-1,1): P.cyl(CY+s*r,CZ,XF-1.75,XF-1.2,.6,dark,axis='x',seg=12); P.cyl(CY,CZ+s*r,XF-1.75,XF-1.2,.6,dark,axis='x',seg=12) if s*r<18 else None
    for dx in (-3.4,3.4): P.cyl(XF+dx,CZ,CY+RC,CY+RC+1.4,2.6,rub,axis='y',seg=18); P.cyl(XF+dx,CZ,CY+RC-1,CY+RC+6,1,brs,axis='y',seg=14); P.cyl(XF+dx,CZ,CY+RC+4,CY+RC+5,1.4,brs,axis='y',seg=14)
    P.done()
def flowtubes(loose=False):
    y=CY+RC+4.4; goal=[(276,127,130),(283,119,134),(296,118,136),(300,122,136),(303,126.4,136.6)]; w=[(XF+3.4,y,CZ),(XF+3.6,y+8,CZ+2),(XF+16,y+12,CZ+18),(236,136,112)]
    wire(w+goal[:3]+[(306,121,137),(309,126.6,137)][1:],tubew,1.15,key='tw')
    r=[(XF-3.4,y,CZ),(XF-3.4,y+10,CZ+2),(XF+10,y+17,CZ+20),(234,142,116)]
    if not loose: wire(r+[(275,131,132),(284,122,137),(293,120,138.6),(298,122.6,138.6),(300,126.6,138)],tuber,1.15,key='tr')
    else: wire([(166,141,98),(173,149,100),(192,156,106),(222,152,116),(250,140,124),(275,131,132),(284,122,137),(293,120,138.6),(298,122.6,138.6),(300,126.6,138)],tuber,1.15,key='trl')
def blade():
    P=Part('dmp'); r=RC-1.2; old=set(P.bm.verts); P.cyl(CY,CZ,XB-.7,XB+.7,r,galv2,axis='x',seg=72); P.cyl(CY,CZ,XB-1.2,XB+1.2,r-2,galv,axis='x',seg=72); P.cyl(CY,CZ,XB-.45,XB+.45,r+.7,rub,axis='x',seg=72)
    for s in (-1,1):
        P.box(XB+s*1.2-.5,CY-3.4,CZ-r+3,XB+s*1.2+.5,CY+3.4,CZ+r-3,galv2,.2)
        for z in (-15,0,15): P.cyl(CY,CZ+z,*sorted((XB+s*1.6,XB+s*2.5)),1.3,steel,axis='x',seg=6,smooth=False)
    new=[q for q in P.bm.verts if q not in old]; bmesh.ops.rotate(P.bm,cent=v(XB,CY,CZ),matrix=Matrix.Rotation(math.radians(90*DMP),3,'Y'),verts=new); P.cyl(XB,CY,CZ-RC-3,CZ+RC+34,1.6,shaftm,seg=20); P.done()
    # actuator on the shaft: bracket against turning, V clamp with pointer, scale, release button, cable
    zb=CZ+RC+6; A=Part('dact'); A.cyl(XB,CY,CZ+RC-.6,CZ+RC+3,3.6,galv2,seg=28); A.box(XB-8.4,CY-30,zb,XB+8.4,CY+6,zb+16,slate,1.6,3); A.box(XB-8.2,CY-29.6,zb+15.6,XB+8.2,CY-6,zb+16.6,lgray,.5,2); A.cyl(XB,CY,zb+16,zb+17.4,6.8,black,seg=40); A.box(XB-1.5,CY-35,CZ+RC-2,XB+1.5,CY-28,zb+3,galvp,.2); A.box(XB-6,CY-37,CZ+RC-9,XB+6,CY-35,CZ+RC+2,galvp,.2)
    A.cyl(XB+4.6,CY-11,zb+16.4,zb+17.8,1.5,yellow,seg=18)
    for i in range(10): a=math.radians(90-10*i); rbox(A,XB+5.9*math.cos(a),CY+5.9*math.sin(a),zb+17.5,.35,1.4 if i%9 else 2,.12,white,math.degrees(math.pi/2-a),'z',0)
    A.done(); face=face_at('dactf',(XB,CY-20,zb+16.72),(0,0,1),14) if 'dactf' in META else None
    if face: face.name='dact_f'
    Q=Part('dcl'); rbox(Q,XB,CY+3,zb+18.6,2.2,9,1.4,yellow,-90*DMP,'z',.4,about=(XB,CY,zb+18.6)); rbox(Q,XB,CY,zb+19,8.4,4.4,2.6,galvp,-90*DMP,'z',.5,about=(XB,CY,zb+19))
    for s in (-1,1): rbox(Q,XB+s*3,CY,zb+20.6,1.9,1.9,1.4,steel,-90*DMP,'z',.2,about=(XB,CY,zb+20.6))
    Q.cyl(XB,CY,zb+17,zb+24,1.6,shaftm,seg=20); rbox(Q,XB,CY,zb+24.05,.5,3,.12,dark,-90*DMP,'z',0,about=(XB,CY,zb+24)); Q.done()
    SPOT['dact']=(XB,CY,zb+20)
# ---------------------------------------------------------------- the box: lined casing, control enclosure, coil section
def casing():
    t=5; P=Part('case')                                                                          # top, bottom, back; the lining is on the inside
    for y0,y1,s in ((BY0,BY0+.7,0),(BY1-.7,BY1,1)): P.box(BX0,y0,BZ0,BX1,y1,BZ1,skin,0)
    P.box(BX0,BY0,BZ0,BX1,BY1,BZ0+.7,skin,0); P.box(BX0+.8,BY0+.7,BZ0+.7,BX1-.2,BY0+t,BZ1-.8,liner,0); P.box(BX0+.8,BY1-t,BZ0+.7,BX1-.2,BY1-.7,BZ1-.8,liner,0); P.box(BX0+.8,BY0+t,BZ0+.7,BX1-.2,BY1-t,BZ0+t,liner,0)
    plate_hole(P,BX0,BY0,BY1,BZ0,BZ1,CY,CZ,RC+.6,skin); plate_hole(P,BX0+4.4,BY0+t,BY1-t,BZ0+t,BZ1-1,CY,CZ,RC+.6,liner); P.done()
    P=Part('ctop'); P.box(BX0-.6,BY1,BZ0-.6,BX1+.6,BY1+.7,BZ1+.6,skin,.2); P.box(BX0-.6,BY1-5,BZ1,BX1+.6,BY1+.7,BZ1+.7,skin,.15); P.box(BX0-.6,BY0-.6,BZ1,BX1+.6,BY0+4,BZ1+.7,skin,.15); P.done()
    if CLOSED: P=Part('cfront'); P.box(BX0,BY0,BZ1-.4,BX1,BY1,BZ1+.3,skin,.2); P.done(); [screw(x,y,BZ1+.6,.9) for x in (BX0+3,BX1-3) for y in (BY0+2,BY1-2.4)]
    else: P=Part('cstrip'); P.box(EX0-3,BY0+1,BZ1-5,EX1+3,BY1-1,BZ1-.6,liner,0); P.box(EX0-3,BY0,BZ1-.6,EX1+3,BY1,BZ1+.3,skin,0); P.done()
    for x in (BX0+9,BX1-9):                                                                      # hanger brackets with rods
        for z in (BZ0+5,BZ1-7): P=Part('hb'); P.box(x-5,BY1+.7,z-4.4,x+5,BY1+1.8,z+4.4,galvp,.2); P.cyl(x,z,BY1,DECK,1.15,galvp,axis='y',seg=12); P.cyl(x,z,BY1+1.8,BY1+4,2.2,inox,axis='y',seg=6,smooth=False); P.cyl(x,z,DECK-4,DECK,2.6,galvp,axis='y',seg=16); P.done()
    face_at('flowv',(361,72,BZ1+1.2),(0,0,1),20) if CLOSED else None
def enclosure():
    P=Part('enc'); z0,z1=EZ0+.6,EZ1; t=.8                                                        # sheet metal box with knockouts, cover off or on
    P.box(EX0,EY0,z0,EX1,EY1,z0+t,galv,0)
    for a in ((EX0,EY0,EX1,EY0+t),(EX0,EY1-t,EX1,EY1),(EX0,EY0,EX0+t,EY1),(EX1-t,EY0,EX1,EY1)): P.box(a[0],a[1],z0,a[2],a[3],z1,skin,.1)
    for a in ((EX0,EY0,EX1,EY0+4),(EX0,EY1-4,EX1,EY1)): P.box(a[0],a[1],z1-t,a[2],a[3],z1,skin,.1)          # flanges for the cover
    for y in (78,96): P.cyl(y,134,EX1-.1,EX1+.25,3.2,galv2,axis='x',seg=28)
    P.cyl(300,134,EY1-.1,EY1+.25,3.2,galv2,axis='y',seg=28); P.done(); C=Part('ctl'); x0,y0=288,73; z=z0+t; C.box(x0,y0,z,x0+28,y0+49,z+11,mat('ctlb','#2f3539',.5),1,3); C.box(x0+.6,y0+5,z+10,x0+27.4,y0+44,z+12.4,lgray,1,3); C.done(); decal('vctl',x0,y0,z+12.5,28)
    for yy,s in ((y0+45.6,1),(y0+.2,-1)):
        T_=Part('plug')
        for i in range(8): x=x0+2+i*3.03; T_.box(x,yy-.4,z+8,x+2.8,yy+3.8,z+13.4,(green if s>0 else (black if i<2 else grayt if i<5 else green)),.25); T_.cyl(x+1.4,yy+1.7,z+13.3,z+13.7,.7,steel,seg=10)
        T_.done()
    B=Part('barb')
    for x in (300,309): B.cyl(x,136.8,y0+48,y0+54,1,brs,axis='y',seg=14); B.cyl(x,136.8,y0+50.4,y0+51.4,1.4,brs,axis='y',seg=14)
    B.done(); SPOT['led']=(x0+6,y0+25.6,z+13); SPOT['tx']=(x0+13.6,y0+25.6,z+13)
    X=Part('xf'); X.box(322,101,z,342,119,z+13,mat('xfm','#33383c',.5,.3),.6); X.box(319.6,106,z,344.4,114,z+1,galvp,.1); X.box(324.4,100,z+2,339.6,120,z+11,mat('xfc','#8a5a34',.6),1.2,3); X.done(); face_at('xfmr',(332,110,z+13.2),(0,0,1),17)
    R_=Part('tb'); R_.box(321,80,z,343,89,z+5,mat('tbm','#e9e5d6',.5),.3)
    for i in range(6): R_.box(321.6+i*3.6,81,z+5,324.6+i*3.6,88,z+7,black,.2); R_.cyl(323.1+i*3.6,84.5,z+6.8,z+7.3,1,steel,seg=10)
    R_.done(); zz=z+12
    # wires inside: 24 volts, damper, valve, sensors
    for i,(m,a) in enumerate(((red,(329,100,z+6)),(cblk,(334,100,z+6)))): wire([a,(a[0]-1,95,z+9),(326+i*4,92,z+9),(323.1+i*3.6,87.4,z+7)],m,.55,key='in%d'%i)
    for i,m in enumerate((red,cblk)): wire([(323.1+i*3.6,81.6,z+7),(322+i*3,76,z+9),(312,69.6,z+11),(296+i*3,69.4,z+11),(x0+3.4+i*3.03,73.4,z+11)],m,.55,key='pw%d'%i)
    for i,m in enumerate((cwht,mat('worg','#d9772b',.5),mat('wblu','#2c6fb5',.5))): wire([(341.1-i*3.6,81.6,z+7),(338-i*2,74,z+10),(322,68.6+i*.5,z+12),(x0+18.5+i*3.03,73.4,z+11)],m,.5,key='ou%d'%i)
    for i,m in enumerate((cpur,cwht,mat('wyel','#d9b52b',.5),mat('wbrn','#7a4a2b',.5))): wire([(x0+5+i*3.6,123,z+11),(x0+6+i*2.6,126,z+13),(320+i*2,125.6,z+12),(338,124-i,z+9),(EX1-1,96+i*.6,134)],m,.5,key='se%d'%i)
    if CLOSED:
        K=Part('cov'); K.box(EX0-.8,EY0-.8,EZ1,EX1+.8,EY1+.8,EZ1+.8,skin,.3); K.box(EX0-.8,EY0-.8,EZ1-6,EX1+.8,EY0,EZ1+.8,skin,.2); K.box(EX0-.8,EY1,EZ1-6,EX1+.8,EY1+.8,EZ1+.8,skin,.2); K.box(EX0-.8,EY0-.8,EZ1-6,EX0,EY1+.8,EZ1+.8,skin,.2); K.box(EX1,EY0-.8,EZ1-6,EX1+.8,EY1+.8,EZ1+.8,skin,.2); K.done()
        for x in (EX0+4,EX1-4):
            for y in (EY0+4,EY1-4): screw(x,y,EZ1+.7,1.2)
        face_at('plate',(EX0+30,112,EZ1+1),(0,0,1),44); face_at('warnv',(EX0+20,78,EZ1+1),(0,0,1),26)
def coil():
    x0,x1,y0,y1,z0,z1=381,407,64,132,45,111; C=Part('kcase')
    for y in (BY0+2,BY1-3): C.box(KX0,y,BZ0+2,KX1,y+1,BZ1-2,galv,.1)
    C.box(KX0,BY0+2,BZ0+2,KX1,BY1-2,BZ0+3,galv,0); C.box(KX0+.6,BY0+2,BZ1-4,KX1-.6,BY1-2,BZ1-3,galv,.1)
    for x in (KX0,KX1-1): C.box(x,BY0+1,BZ0+1,x+1,BY0+5,BZ1-1,galv,0); C.box(x,BY1-5,BZ0+1,x+1,BY1-1,BZ1-1,galv,0)
    for y0_,y1_ in ((BY0-1.4,BY0+2.2),(BY1-2.2,BY1+1.4)): C.box(KX0-1.6,y0_,BZ0+4,KX0+1.6,y1_,BZ1-4,galv2,.2); C.box(KX1-1.6,y0_+2,BZ0+6,KX1+1.6,y1_-2,BZ1-6,galv2,.2)   # drive cleats
    C.done(); F=Part('fins'); n=60; st=(z1-z0)/n
    for i in range(n): F.box(x0,y0,z0+i*st+.3,x1,y1,z0+i*st+.8,finh,0)
    F.done(); ty=8; U=Part('ub'); q=[[],[]]; r=1.7; zt=BZ1-3
    for k in (0,1):
        cx=x0+(k+.5)*(x1-x0)/2
        for i in range(8):
            cy=y0+5+i*ty+(3.4 if k else 0)
            if cy<y1-2: U.cyl(cx,cy,zt-1,zt+1.4,r*1.2,cop,seg=18); q[k].append((cx,cy))
    U.done()
    for k in (0,1):
        for i in range(1,len(q[k])-1,2): (ax,ay),(bx,by)=q[k][i],q[k][i+1]; wire([(ax,ay,zt+1),(ax,ay+.3,zt+4),((ax+bx)/2,(ay+by)/2,zt+6.6),(bx,by-.3,zt+4),(bx,by,zt+1)],cop,r,key='u')
    return q,zt
def valves(q,zt):
    """Hot water: the supply comes in at the bottom of the side where the air leaves, the return leaves at the top and carries the control valve"""
    r=2.8; zf=131; xr,xs=q[0][0][0],q[1][0][0]; yr,ys=124,75                                      # row 0 = return header, row 1 = supply header
    H=Part('hdr'); H.cyl(xr,zt+9,67,129,2.7,cop,axis='y',seg=28); H.cyl(xs,zt+9,67,129,2.7,cop,axis='y',seg=28)
    for x in (xr,xs):
        for y in (66.4,129): H.cyl(x,zt+9,y,y+.6,2.3,sold,axis='y',seg=24)
    H.done()
    for k,x in ((0,xr),(1,xs)):
        for i,(cx,cy) in enumerate(q[k]):
            if i in (0,len(q[k])-1) or k==0 and i==len(q[k])-1: wire([(cx,cy,zt),(cx,cy,zt+5),(cx,cy,zt+9)],cop,1.7,key='feed')
    P=Part('vent'); P.cyl(xr,zt+9,129,134,.9,brs,axis='y',seg=14); P.cyl(xr,zt+9,133,136,1.9,brs,axis='y',seg=8,smooth=False); P.cyl(xr,zt+9,136,137.4,1.2,brs,axis='y',seg=16); P.done()
    # return: hose, union, test plug, control valve, balancing valve, ball valve, up to the main
    tube([(xr,yr,zt+9),(xr,yr,zf),(395,yr,zf)],cop,r,6); hose((394,yr,zf),(424,yr,zf),r,1.4); tube([(422,yr,zf),(500,yr,zf),(500,163,zf)],cop,r,8); union((431,yr,zf),(1,0,0),r); pt_plug((439,yr+r*.8,zf),(0,1,0),.9)
    B=Part('bb2'); hexa(B,-7.4,-4.4,4.6,brz); hexa(B,4.4,7.4,4.6,brz); B.cyl(0,0,-5,5,4.3,brz,axis='x',seg=28); B.cyl(0,0,-3,3,5.2,brz,axis='x',seg=28); place(B,(456,yr,zf)); SPOT['valve']=(456,yr,zf); vactuator((456,yr,zf))
    balancer((477,yr,zf),(1,0,0),r*.95,(0,0,1)); pt_plug((466.6,yr+r*.8,zf),(0,1,0),.9); ball_valve((500,139,zf),(0,1,0),r,(0,0,1))
    lagged([(500,149,zf),(500,163,zf),(500,163,30)],r,3,jack,8,seams=30); label('hwr',(500,163,96),(0,0,1),r+3,20,(1,.5,0)) if 0 else None
    # supply: from the main down, ball valve, strainer with its drain, test plug, union, hose
    tube([(522,163,zf),(522,ys,zf),(424,ys,zf)],cop,r,8); lagged([(522,163,8),(522,163,zf),(522,109,zf)],r,3,jack,8,seams=40); label('hws',(522,134,zf),(0,1,0),r+3,20); ball_valve((522,98,zf),(0,1,0),r,(0,0,1)); strainer((492,ys,zf),(-1,0,0),r,(0,-1,0)); pt_plug((474,ys+r*.8,zf),(0,1,0),.9); union((436,ys,zf),(1,0,0),r); balancer((455,ys,zf),(-1,0,0),r*.95,(0,0,1)) if 0 else None
    coupling((462,ys,zf),(1,0,0),r); hose((424,ys,zf),(xs+6,ys,zf),r,1.4); tube([(xs+7,ys,zf),(xs,ys,zf),(xs,ys,zt+9)],cop,r,6)
    # the two mains near the deck, their hangers
    for z,n in ((30,'hwr'),(8,'hws')):
        lagged([(-4,163,z),(X1+16,163,z)],4.4,5,jack,seams=60)
        if z==30: label('hwr',(442,163,z),(1,0,0),9.4,26,(0,.2,1)); label('hwr',(640,163,z),(1,0,0),9.4,26,(0,.2,1))
        for x in (118,250,404,575,735): clevis((x,163,z),9.6,DECK,(1,0,0))
    strut((492,157,140),(532,157,140),3) if 0 else None
    for x in (500,522): P=Part('pc'); P.cyl(x,zf,154.6,157,6.2,galvp,axis='y',seg=32); P.done()
def vactuator(p):
    """Actuator on the neck of the ball valve; its scale looks to the viewer"""
    x,y,z=p; P=Part('act'); w,h=8.4,11; cy=y+2; z0=z+7; P.cyl(x,y,z,z0,2.4,brz,seg=20); P.cyl(x,y,z0-2,z0,4,galvp,seg=24); P.box(x-w-.8,cy-h-.8,z0-.6,x+w+.8,cy+h+.8,z0+.6,blk,.3); P.box(x-w,cy-h,z0,x+w,cy+h,z0+7,slate,1.2,3); P.box(x-w*.98,cy-h*.98,z0+6.8,x+w*.98,cy+h*.98,z0+14,lgray,1.3,3)
    P.cyl(x-3,z0+4,cy+h-.4,cy+h+3,1.5,blk,axis='y',seg=18); P.cyl(x,y,z0+13.8,z0+15,3.8,blk,seg=32); P.cyl(x,y,z0+14.8,z0+15.7,1.5,inox,seg=20)
    P.done(); face_at('act',(x,cy,z0+14.16),(0,0,1),14.6); SPOT['dialh']=(x,y,z0+15.2,5.6)
# ---------------------------------------------------------------- duct behind the box, tap with volume damper, flexible duct, elbow, diffuser
def outlet():
    t=.8; i=7; P=Part('od'); P.box(OX0,OY0,OZ0,OX1,OY1,OZ0+t,galv,0); P.box(OX0,OY1-t,OZ0,OX1,OY1,OZ1,galv,0); P.box(OX0,OY0,OZ0,OX1,OY0+t,OZ1,galv,0); plate_hole(P,OX1,OY0,OY1,OZ0,OZ1,CY,CZ,31,galv)
    if CLOSED: P.box(OX0,OY0,OZ1-t,OX1,OY1,OZ1,galv,0)
    P.done(); W=Part('ow'); x0,x1=OX0+5,OX1+.6
    for a in ((x0,OY0-i,OZ0-i,x1,OY0,OZ1),(x0,OY1,OZ0-i,x1,OY1+i,OZ1),(x0,OY0,OZ0-i,x1,OY1,OZ0)): W.box(a[0]+.3,a[1]+.5,a[2]+.5,a[3]-.3,a[4]-.5,a[5],wool,0)
    for a in ((x0,OY0-i,OZ0-i,x1,OY0-i+.6,OZ1+.2),(x0,OY1+i-.6,OZ0-i,x1,OY1+i,OZ1+.2),(x0,OY0-i,OZ0-i,x1,OY1+i,OZ0-i+.6)): W.box(*a,fsk,0)
    plate_hole(W,OX1+.7,OY0-i,OY1+i,OZ0-i,OZ1,CY,CZ,31,fsk); W.done()
    if CLOSED: W=Part('owc'); W.box(x0,OY0-i,OZ0-i,x1,OY1+i,OZ1+i,fsk,2.6,4); W.done(); Q=Part('owt'); [Q.box(x-4,OY0-i-.15,OZ0-i-.15,x+4,OY1+i+.15,OZ1+i+.15,foilt,2.7,4) for x in (x0+4,x1-4)]; Q.done()
    for x in (430,532): strap([(x,DECK,OZ1+(i+.4 if CLOSED else .8)),(x,OY0-i-.5,OZ1+(i+.4 if CLOSED else .8)),(x,OY0-i-.5,OZ0-i-.5),(x,DECK,OZ0-i-.5)],6)
    P=Part('take'); turned(P,[(32,OX1),(31,OX1+2),(RC+.6,OX1+12),(RC,OX1+13),(RC,582)],galv,'x',CY,CZ); turned(P,[(RC,560),(RC+1,561),(RC,562)],galv2,'x',CY,CZ); turned(P,[(RC,576),(RC+1,577),(RC,578)],galv2,'x',CY,CZ)
    P.cyl(568,CY,CZ+RC-1,CZ+RC+7,1.3,steel,seg=14); P.box(561,CY-7.6,CZ+RC+1.6,575,CY+4,CZ+RC+2.6,galvp,.4); rbox(P,572,CY,CZ+RC+4.2,15,3,1.1,red,0,'z',.5); P.cyl(568,CY,CZ+RC+4.4,CZ+RC+6.6,2.6,steel,seg=6,smooth=False); P.done()   # volume damper with its locking handle
    # insulated flexible duct: soft jacket over a spiral, clamps at both ends, saddle
    F=Part('flex'); n,q,m=15,8,72; x0,x1=579,664; rnd=random.Random(5); rings=[]; dent=[[rnd.uniform(-1,1) for j in range(m)] for i in range(n+1)]
    for k in range(n*q+1):
        u=k/(n*q); t=u*n; i=min(n-1,int(t)); w=t-i; e=min(1,min(u,1-u)*13)**.5; low=1-math.exp(-6*min(w,1-w)); sag=2.6*math.sin(math.tau*u)**2; ring=[]
        for j in range(m):
            a=j*math.tau/m; g=sum(dent[i][(j+h)%m]*(3-abs(h)) for h in (-2,-1,0,1,2))/9; R=RC+1+e*(8.9-low*(2.0+.9*math.sin(math.pi*w)*g)); ring.append(F.bm.verts.new(v(x0+(x1-x0)*u,CY-sag+R*math.cos(a),CZ+R*math.sin(a))))
        rings.append(ring)
    F._finish([F.bm.faces.new((a[j],a[(j+1)%m],b[(j+1)%m],b[j])) for a,b in zip(rings,rings[1:]) for j in range(m)],flexj,True); bmesh.ops.recalc_face_normals(F.bm,faces=F.bm.faces[:]); F.done()
    for x in (580.6,662): F=Part('fc'); turned(F,[(RC+1.5,x-1.4),(RC+2.6,x-1.2),(RC+2.6,x+1.2),(RC+1.5,x+1.4)],black,'x',CY,CZ); F.done()
    R=RC+10; x=622; strap([(x,DECK,CZ+R)]+[(x,CY-R*math.sin(k*math.pi/16),CZ+R*math.cos(k*math.pi/16)) for k in range(0,17)]+[(x,DECK,CZ-R)],14)
    # rigid elbow, wrapped, down into the neck of the diffuser
    E=Part('elb'); rings=[]; n=26; m=48; Rr=RC+7.4
    for k in range(n+1):
        th=math.pi/2*k/n; cx,cy=664+ELB*math.sin(th),CY-ELB+ELB*math.cos(th); rings.append([E.bm.verts.new(v(cx+Rr*math.cos(j*math.tau/m)*math.sin(th),cy+Rr*math.cos(j*math.tau/m)*math.cos(th),CZ+Rr*math.sin(j*math.tau/m))) for j in range(m)])
    f=[E.bm.faces.new((a[j],a[(j+1)%m],b[(j+1)%m],b[j])) for a,b in zip(rings,rings[1:]) for j in range(m)]; E._finish(f,fsk,True); bmesh.ops.recalc_face_normals(E.bm,faces=f); turned(E,[(Rr,CY-ELB+.4),(Rr,20)],fsk,'y',664+ELB,CZ); E.done()
    for k in (1,2):
        T_=Part('etp'); th=math.pi/6*k; rs=[]
        for d in (-.07,.07): a=th+d; cx,cy=664+ELB*math.sin(a),CY-ELB+ELB*math.cos(a); rs.append([T_.bm.verts.new(v(cx+(Rr+.35)*math.cos(j*math.tau/m)*math.sin(a),cy+(Rr+.35)*math.cos(j*math.tau/m)*math.cos(a),CZ+(Rr+.35)*math.sin(j*math.tau/m))) for j in range(m)])
        f=[T_.bm.faces.new((rs[0][j],rs[0][(j+1)%m],rs[1][(j+1)%m],rs[1][j])) for j in range(m)]; T_._finish(f,foilt,True); bmesh.ops.recalc_face_normals(T_.bm,faces=f); T_.done()
    G=Part('diff'); hw=75; cx=DX+2; f=[]; c=[]; q=[]; n=64
    for i in range(n): a=i*math.tau/n+math.pi/4; ca,sa=math.cos(a),math.sin(a); k=hw/max(abs(ca),abs(sa)); c.append(G.bm.verts.new(v(cx+RC*ca,20,DZ+RC*sa))); q.append(G.bm.verts.new(v(DX+k*ca,3,DZ+k*sa)))
    for i in range(n): j=(i+1)%n; f.append(G.bm.faces.new((c[i],c[j],q[j],q[i])))
    G._finish(f,mat('diffb','#dfe2e2',.5,.2)); turned(G,[(RC+6.5,26),(RC+1,18)],mastic,'y',cx,CZ)
    for a in ((-hw,-hw,hw,-hw+5),(-hw,hw-5,hw,hw),(-hw,-hw,-hw+5,hw),(hw-5,-hw,hw,hw)): G.box(DX+a[0],-1,DZ+a[1],DX+a[2],.6,DZ+a[3],white,.3)
    for w,y in ((62,-3),(47,-5.4),(32,-7.8),(17,-10)):                                            # four cones
        for s in (-1,1): rbox(G,DX+s*w,y+4.6,DZ,.9,11,2*w+7,white,s*52,'z',0); rbox(G,DX,y+4.6,DZ+s*w,2*w+7,11,.9,white,s*52,'x',0)
    G.box(DX-9,-10.6,DZ-9,DX+9,-9.8,DZ+9,white,.3); G.done()
def discharge():
    """Discharge air sensor: probe through the front of the duct, box on it"""
    z=OZ1+(7 if CLOSED else 0); P=Part('prb'); P.cyl(482,99,OZ0+16,z+2,.9,shaftm,seg=16); P.box(474,90,z,490,108,z+11,lgray,.8,3); P.box(473.6,89.6,z+10.6,490.4,108.4,z+11.6,white,.5,2); P.done()
    for y in (92,106): screw(482,y,z+11.5,1)
    SPOT['dat']=(482,99,OZ0+22); wire([(474,95,z+6),(462,95,z+12),(440,99,z+16),(400,100,143),(370,97,140),(EX1+2,96,134)],cwht,.95,key='c3')
def cables():
    wire([(456-3,140,142),(452,146,142),(430,148,142),(385,146,142),(358,120,140),(350,98,136),(EX1+2,96,134)],cblk,1.05,key='cv')          # to the valve
    wire([(XB-1,CY-35,126),(XB,CY-42,128),(XB+16,CY-47,130),(268,60,133),(290,60,134),(296,63,134),(298,EY0+1,134)],cblk,1.05,key='cd')          # to the damper
    # network cable in hooks from box to box, sensor cable to the wall
    m=cpur
    for i,x in enumerate((236,190)): P=Part('jh'); P.box(x-2.4,150,150,x+2.4,DECK,150.8,galvp,.2); P.box(x-2.4,146,148,x+2.4,147,158,galvp,.3); P.box(x-2.4,146,157.4,x+2.4,151,158,galvp,.3); P.done()
    wire([(304,EY1,134),(304,137,137),(292,147,146),(262,149.6,152),(236,148.4,153),(212,146,153),(190,148.4,153),(150,144,156),(120,140,162),(112,141,D+2)],m,1.1,key='bus'); wire([(308,EY1,134),(309,136,138),(298,146,148),(264,151,155),(236,150.2,155.6),(212,148,155),(190,150.2,155.6),(150,146.4,158),(120,143,163),(113,143.6,D+2)],m,1.1,key='bus')
    P=Part('grom'); P.cyl(EX1,96,133,135,1,rub) if 0 else None; P.cyl(96,134,EX1,EX1+1.6,3.4,blk,axis='x',seg=24); P.cyl(306,134,EY1,EY1+1.6,4,blk,axis='y',seg=24); P.cyl(298,134,EY0-1.6,EY0,3,blk,axis='y',seg=24); P.done()
    emt([(519,10,5),(519,30,5)],2.4,None,(),900); wire([(519,31,5),(519,40,8),(500,54,40),(440,57,96),(400,54,120),(366,60,140),(352,74,138),(EX1+2,78,134)],cwht,1.05,key='cs'); P=Part('grom2'); P.cyl(78,134,EX1,EX1+1.6,3.2,blk,axis='x',seg=24); P.done()
    # 120 volts: conduit under the deck, box with a switch, flexible conduit into the enclosure
    emt([(328,DECK-4,150),(420,DECK-4,150),(X1+14,DECK-4,150)],2.6,None,(),150) if 0 else emt([(337,150,146),(337,DECK-3,146),(337,DECK-3,4)],2.6,14,(),900)
    jbox((337,143,139),(0,0,1),14,8); P=Part('sw'); P.box(334.6,139,147.6,339.4,147,148.6,white,.3); P.box(336.2,142,148.4,337.8,145.4,150.4,white,.3); P.done(); tube([(337,136.4,143),(337,133,143),(337,EY1,142)],M_('mc','#a7adb1',.4,.85,bump=.8,bscale=210),2,3)
# ---------------------------------------------------------------- room, only the upper part shows
def room():
    P=Part('tv'); P.box(230,-194.2,2,446,-70,7,plastic,1,3); P.box(313,-150,0,363,-110,3,plastic,.3); P.done(); decal('screen',231.8,-192.04,7.15,212.4)
    P=Part('stat'); P.box(508,-245,0,529,-215,5.6,white,1.4,3); P.done(); decal('stat',508.2,-244.8,5.75,20.6); SPOT['stat']=(518.5,-226,6)
    # bookcase, six feet high, a plant on top
    x0,x1,y1,z1=646,792,-154,72; P=Part('case')
    for x in (x0,x1-5): P.box(x,FLOOR,0,x+5,y1,z1,wood,.3)
    P.box(x0-1,y1-5,0,x1+1,y1,z1+1,wood,.4); P.box(x0,FLOOR,0,x1,y1,1.6,woodd,0)
    for y in (y1-70,y1-140): P.box(x0+5,y,1,x1-5,y+5,z1-1,wood,.2)
    P.done(); B=Part('books'); col=['#9d2b24','#285d8f','#d2a23a','#3c7a4e','#5a4d78','#3b4a55','#b8653a','#e4e0d6','#7d8b95']; k=0
    for y,a,b in ((y1-65,x0+7,x0+92),(y1-65,x0+110,x1-9),(y1-135,x0+7,x0+48),(y1-135,x0+70,x1-9)):
        x=a
        while x<b-5: w=random.uniform(4.6,9.5); h=random.uniform(44,59); B.box(x,y,z1-46,x+w-.4,y+h,z1-6-random.uniform(0,5),mat('bk%d'%(k%9),col[k%9],.6),.5); x+=w; k+=random.choice((1,2,4))
    B.done(); px,pz=x0+108,34; P=Part('pot'); turned(P,[(.1,y1),(13,y1),(17,y1+24),(15,y1+24),(14.6,y1+21)],pot,'y',px,pz,40); P.cyl(px,pz,y1+19,y1+21,14.6,woodd,axis='y',seg=30); P.done(); L=Part('leaves'); random.seed(11)
    for i in range(44):
        a=random.uniform(0,math.tau); up=random.uniform(10,34); out=random.uniform(14,38); w=random.uniform(3.4,5.6); n=7; A=[]; C=[]; side=(-math.sin(a),math.cos(a))
        for q in range(n+1): t=q/n; r=out*t**1.2; h=y1+20+up*math.sin(t*2.3)*1.1-22*t**2.6; ww=w*math.sin(math.pi*min(1,.12+t*.88))**.8*(1 if q<n else 0); A.append(L.bm.verts.new(v(px+r*math.cos(a)+side[0]*ww,h,pz+r*math.sin(a)+side[1]*ww))); C.append(L.bm.verts.new(v(px+r*math.cos(a)-side[0]*ww,h,pz+r*math.sin(a)-side[1]*ww)))
        f=[L.bm.faces.new((A[q],A[q+1],C[q+1],C[q])) for q in range(n)]; L._finish(f,leaf if i%3 else leaf2,True)
    L.done(); random.seed(7)
    P=Part('occ'); P.cyl(557,106,-3.4,0,13,white,axis='y',seg=44); turned(P,[(10.4,-3.2),(9.6,-6),(7,-8.8),(3,-10.4),(.05,-10.8)],lgray,'y',557,106,40); P.done()
def floorlamp():
    x,z=594,36; P=Part('lampp'); P.cyl(x,z,FLOOR,-194,1.6,lampm,axis='y',seg=16); P.done(); Q=Part('shade'); turned(Q,[(31,-248),(23,-200)],shade,'y',x,z,56); turned(Q,[(30.6,-248),(22.6,-200)],shade,'y',x,z,56); Q.done(); W=Part('lring'); turned(W,[(31.2,-248.6),(31.2,-247)],white,'y',x,z,56); turned(W,[(23.2,-201),(23.2,-199.4)],white,'y',x,z,56); W.cyl(x,z,-226,-212,5,lamp,axis='y',seg=20); W.done()
    l=bpy.data.lights.new('b','POINT'); l.energy=float(args.get('bulb',900)); l.color=lin('#ffd9a0')[:3]; l.shadow_soft_size=.8; o=bpy.data.objects.new('b',l); sc.collection.objects.link(o); o.location=v(x,-192,z)
# ---------------------------------------------------------------- build
if __name__=='__main__' or 1:
    building(); ceiling(); mainduct(); inletduct(); flowtubes(PASS=='loose'); blade(); casing(); enclosure(); q_,zt_=coil(); valves(q_,zt_); outlet(); discharge(); cables(); room()
    if PASS=='lamp': floorlamp()
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',1.0))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-160,520,1000),(320,60,70),420,float(args.get('key',52000)),'#fff6ea'); area((960,260,980),(420,30,50),520,float(args.get('fill',24000)),'#f1f6fb'); area((380,-120,1100),(380,-140,20),700,13000); area((380,110,760),(380,96,80),420,7000)
# soft light into the open places, so that nothing disappears in black: casing in front of the coil, round duct, duct from the shaft
if not CLOSED:
    INSIDE=[(((EX1+KX0)/2,CY,BZ1+44),((EX1+KX0)/2,CY,BZ0),26,60,float(args.get('in1',900))),((182,CY+4,CZ+80),(182,CY,CZ-20),50,40,float(args.get('in2',500))),((49,98,D+60),(49,98,20),50,80,float(args.get('in3',1500)))]
    for p,to,sx,sy,e in INSIDE: q=area(p,to,sx,e,sy=sy); q.visible_camera=False; q.visible_glossy=False
if PASS=='sun':
    l=bpy.data.lights.new('sun','SUN'); l.energy=float(args.get('sun',9)); l.angle=.02; l.color=lin('#ffe2b0')[:3]; s=bpy.data.objects.new('sun',l); sc.collection.objects.link(s); s.location=v(100,200,-300); s.rotation_euler=(v(0,-190,96)-v(90,-60,-10)).to_track_quat('-Z','Y').to_euler()
YAW,PITCH,DIST=float(args.get('yaw',20)),float(args.get('pitch',-4)),2600; TX,TY,TZ=394,-33,80
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=math.radians(YAW),math.radians(PITCH)
o.location=v(TX+DIST*math.sin(a)*math.cos(b),TY+DIST*math.sin(b),TZ+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX,TY,TZ)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',456)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',812)); c.shift_x=float(args.get('sx',0)); c.shift_y=float(args.get('sy',0)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def around(pts,pad=2):
    q=[proj(p) for p in pts]; x=[a for a,_ in q]; y=[b for _,b in q]; k=2.5; return [math.floor((min(x)-pad)*k)/k,math.floor((min(y)-pad)*k)/k,math.ceil((max(x)+pad)*k)/k,math.ceil((max(y)+pad)*k)/k]
def corners(x0,y0,z0,x1,y1,z1): return [(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
AREAS={'dmp':around(corners(XB-26,CY-RC-1,52,XB+26,CY+RC+1,104)+corners(XB-9,CY-38,100,XB+9,CY+9,136),1),'loose':around(corners(158,112,72,320,164,144),1),'lamp':around(corners(490,-330,0,690,-130,80)),'sun':around(corners(0,-330,0,4,0,D)+corners(0,-330,0,240,-20,4))}
AREAS={k:[max(0,q[0]),max(0,q[1]),min(FW,q[2]),min(FH,q[3])] for k,q in AREAS.items()}
def matrix():
    mi=o.matrix_world.inverted(); k=FW*c.lens/36
    def cam(p): return mi@v(*p)
    z=cam((0,0,0)); d=[cam(e)-z for e in ((1,0,0),(0,1,0),(0,0,1))]; w=[-d[0].z,-d[1].z,-d[2].z,-z.z]; ox=FW/2-FW*c.shift_x; oy=FH/2+FW*c.shift_y
    mx=[k*q.x+ox*(-q.z) for q in (*d,z)]; my=[-k*q.y+oy*(-q.z) for q in (*d,z)]; s=w[3]; return [[round(q/s,9) for q in row] for row in (mx,my,w)]
json.dump({'M':matrix(),'spot3':{k:[round(q,2) for q in p] for k,p in SPOT.items()},'areas':AREAS,'frame':[FW,FH]},open(HERE+'out/scene.json','w')); import time
if 'norender' in args: raise SystemExit
if 'crop' in args: border([float(z) for z in args['crop'].split(',')])
if 'area' in args: border(AREAS[args['area']])
if 'seq' in args:
    border(AREAS['dmp']); n=int(args.get('n',19)); k0,k1=[int(q) for q in args.get('from',f'0,{n}').split(',')]
    for k in range(k0,k1):
        t=time.time(); [bpy.data.objects.remove(ob) for ob in list(bpy.data.objects) if ob.name.split('.')[0] in ('dmp','dact','dcl','dact_f')]; DMP=k/(n-1); blade(); r.filepath=HERE+'seq/dmp%02d.png'%k; bpy.ops.render.render(write_still=True); print('DONE dmp',k,round(time.time()-t,1),flush=True)
    raise SystemExit
r.filepath=HERE+OUT; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')

# Packaged rooftop unit, 20 tons, gas heat and electric cooling, on its curb, with the room below. Every measure in inches.
# Own design: the order of the sections and the sizes follow public drawings of several makers, no product is copied.
# rtu.py pass=base|closed|dirty|nobelt px=.. spp=.. out=..   base = panels off, closed = as it stands on the roof
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
from solids import *
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png'); sc=bpy.context.scene
random.seed(11); CLOSED=PASS=='closed'; SPOT={}; OA=float(args.get('oa',.2))
ONLY=args.get('only','').split('+') if args.get('only') else None
# ---------------------------------------------------------------- measures: roof at 0, floor of the unit at F, its top at U
L,D,F,U=168,84,20,82; Z=D                                         # length, depth, floor, top, front
DIV,FIL,CX0,CX1=36,38,45,53; HXL,CAB,CON=60,110,132               # sections: mixing, filter, coil, blower and heat, controls and burners, condensing
DECK=42                                                            # the fan stands on this shelf, the heat exchanger hangs below it
CEIL=-42
# ---------------------------------------------------------------- materials
skin=mat('skin','#c6cbca',.44,.05,bump=.03,bscale=160); skin2=mat('skin2','#b6bcbc',.46,.05); liner=mat('liner','#d3d8da',.5,.35,bump=.05,bscale=30); galv=mat('galv','#bcc3c7',.36,.85,bump=.06,bscale=26); galv2=mat('galv2','#a2aaaf',.4,.8,bump=.05,bscale=26); alu=mat('alu','#d6dadc',.32,.9); railm=mat('railm','#8b9398',.45,.7)
steel=mat('steel','#b4babf',.28,1); dark=mat('dark','#0b0c0d',.8); black=mat('black','#1a1c1e',.5); finh=mat('finh','#d3d7d9',.34,.8); fine=mat('fine','#b9cdd3',.36,.75); finc=mat('fincond','#8f989c' if PASS!='lint' else '#6b6250',.42 if PASS!='lint' else .95,.7 if PASS!='lint' else 0); stain=mat('stain','#c4c9cc',.2,1); gasket=mat('gasket','#5d6468',.85); foamb=mat('foamb','#e6d9a8',.9,bump=.3,bscale=90)
media=mat('media','#7d7362' if PASS=='dirty' else '#e6e8e6',.95,bump=.3,bscale=300); card=mat('card','#cbbf9f',.9); mesh=mat('mesh','#aab1b5',.4,.8,bump=1,bscale=240); motorm=mat('motorm','#4a5f6d',.42,.2,bump=.05,bscale=300); housing=mat('housing','#b3babe',.38,.8,bump=.06,bscale=24); wheelm=mat('wheelm','#c3cacd',.42,.5); shaftm=mat('shaftm','#a9b0b4',.3,1); cast=mat('cast','#3f474d',.55,.3); belt=mat('beltm','#191a1b',.7); angle=mat('angle','#7f888d',.42,.7)
white=mat('white','#eceeed',.4); lgray=mat('lgray','#d6dadc',.42); mgray=mat('mgray','#8d959b',.5); slate=mat('slate','#4a535b',.45); red=mat('red','#c22a22',.4); yellow=mat('yellow','#eec32b',.45); compm=mat('compm','#24282b',.38,.25,coat=.3); hxm=mat('hxm','#a9a49a',.42,.75,bump=.1,bscale=40); burnm=mat('burnm','#9aa1a5',.4,.8); clear=mat('clear','#dfe9ee',.05,trans=.92,ior=1.12); grayb=mat('grayb','#9aa3a8',.45,.1)
membrane=mat('membrane','#cfd2ce',.8,bump=.12,bscale=50); iso=mat('iso','#d9c9a0',.9,bump=.3,bscale=70); deckm=mat('deckm','#aeb5b8',.42,.7); joistm=mat('joistm','#8a4a38',.6,.2); tile=mat('tile','#d3d5d1',.95,bump=.7,bscale=110); gridm=mat('gridm','#f2f3f2',.5); wallp=mat('wallp','#a9b7bf',.92,bump=.1,bscale=120); wrap=mat('wrap','#c9cdd0',.36,.8,bump=.45,bscale=26); wood=mat('wood','#c29a62',.75,bump=.2,bscale=40); rubb=mat('rubb','#2a2c2e',.85,bump=.3,bscale=80); lqt=mat('lqt','#5f686e',.55); gasp=mat('gasp','#d9ae24',.42,.1); cwire=mat('cwire','#c9ccce',.6)
wr=mat('wr','#b3241c',.5); wb=mat('wb','#2458a5',.5); wy=mat('wy','#e0b21d',.5); wk=mat('wk','#202326',.5); ww=mat('ww','#e6e8e8',.5); wo=mat('wo','#d56a1c',.5); wg=mat('wg','#2f7d4a',.5)
def on(k): return ONLY is None or k in ONLY
def screws(pts,r=.42,axis='z'):
    P=Part('scr')
    for x,y,z in pts: P.cyl(*((x,y) if axis=='z' else (x,z) if axis=='y' else (y,z)),*((z,z+.22) if axis=='z' else (y,y+.22) if axis=='y' else (x,x+.22)),r,steel,axis=axis,seg=6,smooth=False)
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
RL0,RL1,RDY=21.4,29.8,31.6                                         # relief opening in the return section, height of the return air damper above it
RET=(5,33,12,72); SUP=(70,106,12,72)                                # openings in the floor of the unit: x0,x1,z0,z1
RX0,RX1,RZ1=-66,236,95                                             # the piece of the roof that shows
# ---------------------------------------------------------------- roof, curb, ducts, room
def roof():
    P=Part('roof'); holes=[(RET[0]-1.5,RET[1]+1.5,RET[2]-1.5,RET[3]+1.5),(SUP[0]-1.5,SUP[1]+1.5,SUP[2]-1.5,SUP[3]+1.5)]
    plate_open(P,'y',-.5,0,RX0,RX1,-46,RZ1,holes,membrane); plate_open(P,'y',-5,-.5,RX0,RX1,-46,RZ1-.15,holes,iso)
    x=RX0
    while x<RX1:
        for a,b in (((x,-5),(x+1.6,-5)),((x+1.6,-5),(x+2.4,-6.5)),((x+2.4,-6.5),(x+5.2,-6.5)),((x+5.2,-6.5),(x+6,-5))): flat(P,((a[0],a[1]-.05,-46),(b[0],b[1]-.05,-46),(b[0],b[1]-.05,RZ1-.1),(a[0],a[1]-.05,RZ1-.1)),deckm)
        for a,b in (((x,-5.05),(x+1.6,-5.05)),((x+1.6,-5.05),(x+2.4,-6.55)),((x+2.4,-6.55),(x+5.2,-6.55)),((x+5.2,-6.55),(x+6,-5.05))): flat(P,((a[0],a[1]+.1,RZ1),(b[0],b[1]+.1,RZ1),(b[0],b[1]-.16,RZ1),(a[0],a[1]-.16,RZ1)),steel)
        x+=6
    P.done(); P=Part('seam')
    for x in (-24,205): P.box(x,-.02,-46,x+2.6,.12,RZ1,membrane,.05)
    P.done(); P=Part('joist')                                       # open web joists in section, they carry the deck
    for x in (-48,48,150,222):
        for y in (-8.6,-17.2):
            for s in (-1,1): P.box(x+s*.25,y,-46,x+s*2.1,y+.3,RZ1-1,joistm,0); P.box(x+s*.25,y-1.7 if y>-10 else y,-46,x+s*.5,y if y>-10 else y+1.7,RZ1-1,joistm,0)
        z=-40; k=0
        while z<RZ1-10: a,b=((z,-9),(z+9,-17)) if k%2==0 else ((z,-17),(z+9,-9)); beam_=(Vector((x,a[1],a[0])),Vector((x,b[1],b[0]))); rod(P,*beam_,.45,joistm); z+=9; k+=1
    P.done()
def rod(P,a,b,r,m):
    old=set(P.bm.verts); d=(b-a).length; P.cyl(0,0,0,d,r,m,axis='x',seg=10); new=[q for q in P.bm.verts if q not in old]; bmesh.ops.transform(P.bm,matrix=Matrix.Translation(v(*a))@turn(b-a),verts=new)
def curb():
    """Roof curb of 14 inches: insulated steel, wood nailer, the membrane is pulled up. In the opened picture its front has two windows"""
    x0,x1,z0,z1=1.5,L-1.5,2,D-2; P=Part('curb')
    for q in ((x0,z0,x1,z0+1.6),(x0,z0,x0+1.6,z1),(x1-1.6,z0,x1,z1)): P.box(q[0],-.2,q[1],q[2],12.4,q[3],galv,.1); P.box(q[0],12.4,q[1],q[2],14,q[3],wood,.05)
    wins=[] if CLOSED else [(3.4,35,1.2,12.4),(68.4,108,1.2,12.4)]; plate_open(P,'z',z1-1.6,z1,x0,x1,-.2,12.4,wins,galv,0); P.box(x0,12.4,z1-1.6,x1,14,z1,wood,.05)
    plate_open(P,'z',z1,z1+.16,x0-.1,x1+.1,0,11.2,wins,membrane,0)
    for w0,w1,*_ in wins: P.box(w0-.02,1.2,z1-1.62,w0+.12,12.4,z1+.18,iso,0); P.box(w1-.12,1.2,z1-1.62,w1+.02,12.4,z1+.18,iso,0); P.box(w0,1.1,z1-1.62,w1,1.24,z1+.18,iso,0)
    P.box(x0-.16,0,z0-.1,x0,11.2,z1+.1,membrane,0); P.box(x1,0,z0-.1,x1+.16,11.2,z1+.1,membrane,0); P.box(x0-.4,10.9,z1+.1,x1+.4,11.7,z1+.42,alu,.08) if CLOSED else [P.box(a,10.9,z1+.1,b,11.7,z1+.42,alu,.08) for a,b in ((x0-.4,3.4),(35,68.4),(108,x1+.4))]
    P.box(x0-3,0,z1,x1+3,.35,z1+3,membrane,.1) ; P.box(x0,13.9,z0,x1,14.3,z1,gasket,0); P.done()
def duct(P,x0,y0,z0,x1,y1,z1,sides,m,t=.12):
    if 'k' in sides: P.box(x0,y0,z0,x1,y1,z0+t,m,0)
    if 'f' in sides: P.box(x0,y0,z1-t,x1,y1,z1,m,0)
    if 'l' in sides: P.box(x0,y0,z0,x0+t,y1,z1,m,0)
    if 'r' in sides: P.box(x1-t,y0,z0,x1,y1,z1,m,0)
    if 't' in sides: P.box(x0,y1-t,z0,x1,y1,z1,m,0)
    if 'b' in sides: P.box(x0,y0,z0,x1,y0+t,z1,m,0)
TR=(70,230,-37,-22,24,62)                                         # supply trunk below the joists: x0,x1,y0,y1,z0,z1
def ducts():
    x0,x1,z0,z1=RET; P=Part('rdrop'); duct(P,x0,-30,z0,x1,F,z1,'klr' if not CLOSED else 'klrf',galv)
    if not CLOSED:
        for x in (x0,x1): P.box(x-.4,-30,z1-.5,x+.4,F,z1,galv2,0)
        for a,b in ((-30,-7.4),): P.box(x0,a,z1-.12,x1,b,z1,galv,0)
    for q in ((x0-1.2,z0-1.2,x1+1.2,z0),(x0-1.2,z1,x1+1.2,z1+1.2),(x0-1.2,z0,x0,z1),(x1,z0,x1+1.2,z1)): P.box(q[0],-30.6,q[1],q[2],-29.6,q[3],galv2,.1)
    P.done(); a0,a1,b0,b1=SUP; P=Part('sdrop'); duct(P,a0,TR[2],b0,a1,F,b1,'klr' if not CLOSED else 'klrf',galv)
    if not CLOSED:
        for x in (a0,a1): P.box(x-.4,-7,b1-.5,x+.4,F,b1,galv2,0)
    P.box(a0-.9,TR[2]-.9,b0-.9,a1+.9,-7.2,b1+.9,wrap,.4,3); P.done()
    P=Part('trunk'); P.box(a1,TR[2]-.9,TR[4]+2-14,RX1+30,TR[3]+.9,b1+.5,wrap,.8,3)
    for x in (122,162,202): P.box(x-1,TR[2]-1,TR[4]-12.1,x+1,TR[3]+1,b1+.62,mat('foiltape','#dfe2e4',.25,.9),.8,3)
    P.done(); face_at('sa',(144,-29.6,b1+.75),(0,0,1),22); face_at('ra',(19,-19.4,z1+.12),(0,0,1),20) if 1 else None
    for x in (128,186):                                             # take-offs with their diffusers
        P=Part('take'); P.cyl(x,54,CEIL+1,TR[2]-.6,5,wrap,axis='y',seg=40); P.cyl(x,54,TR[2]-1.6,TR[2]-.7,6,galv,axis='y',seg=40); P.done(); diffuser(x,54)
    for x in (112,214): P=Part('hang'); [P.box(x-.5,TR[2]-1.1,z,x+.5,-7,z+.1,galvp,0) for z in (b1+.7,)]; P.done()
def diffuser(x,z):
    P=Part('diff'); P.box(x-12,CEIL-.3,z-12,x+12,CEIL+.6,z+12,white,.1); P.cyl(x,z,CEIL+.5,CEIL+1.6,5.4,galv,axis='y',seg=40)
    for k in (10.6,7.6,4.6):
        for s in (-1,1): rbox(P,x+s*k,CEIL-.5,z,.16,1.9,2*k,white,s*48,'z',0); rbox(P,x,CEIL-.5,z+s*k,2*k,1.9,.16,white,-s*48,'x',0)
    P.done()
def room():
    P=Part('ceil'); x=-60; zf=RZ1-1; edges=[-60,-4,44,92,116,140,174,198,236]
    openings=[(-4,44),(116,140),(174,198)]
    for a,b in zip(edges,edges[1:]):
        if (a,b) in openings: continue
        n=max(1,round((b-a)/24)); 
        for i in range(n): q=a+(b-a)*i/n; w=(b-a)/n; P.box(q+.3,CEIL,42,q+w-.3,CEIL+.7,66-.3,tile,.1); P.box(q+.3,CEIL,66.3,q+w-.3,CEIL+.7,zf-.2,tile,.1); P.box(q+.3,CEIL,30,q+w-.3,CEIL+.7,41.7,tile,.1)
    for a,b in openings[1:]: P.box(a+.3,CEIL,66.3,b-.3,CEIL+.7,zf-.2,tile,.1); P.box(a+.3,CEIL,30,b-.3,CEIL+.7,41.7,tile,.1)
    for a in range(-60,237,24): P.box(a-.47,CEIL-.25,30,a+.47,CEIL-.02,zf,gridm,0); P.box(a-.1,CEIL,30,a+.1,CEIL+1.5,zf,gridm,0)
    P.box(RX0,CEIL,-44,RX1,CEIL+.6,29.6,tile,0)
    for z in (-30,-6,18,42,66,zf-.3): P.box(RX0,CEIL-.25,z-.47,RX1,CEIL-.02,z+.47,gridm,0)
    g=(-4,44); P.box(g[0]+.4,CEIL-.2,42,g[1]-.4,CEIL+.9,43,white,.1); P.box(g[0]+.4,CEIL-.2,zf-5,g[1]-.4,CEIL+.9,zf-4,white,.1)     # return grille of thin bars
    for i in range(48): x=g[0]+.6+i*(g[1]-g[0]-1.2)/47; P.box(x-.05,CEIL-.1,43,x+.05,CEIL+.8,zf-5,white,0)
    for i in range(26): z=43+i*(zf-49)/25; P.box(g[0]+.4,CEIL-.1,z-.05,g[1]-.4,CEIL+.8,z+.05,white,0)
    P.done(); P=Part('rwall'); P.box(RX0,-96,28,RX1,CEIL,30,wallp,0); P.box(RX0,CEIL-1.4,30,RX1,CEIL,30.7,gridm,0); P.done()
    P=Part('rback'); P.box(RX0,CEIL,-46,RX1,-5,-44,mat('plen','#c3c7c9',.95),0); P.done()
    P=Part('stat'); x,y=88,-68; P.box(x-2.3,y-2.3,30,x+2.3,y+2.3,31,white,.4,3); P.done(); face_at('stat',(x,y,31.06),(0,0,1),4.3); SPOT['stat']=(x,y+.5,31.1)
    # a window with its shade, and a sign: a plain meeting room
    P=Part('win'); P.box(150,-100,30,212,-54,31.2,white,.2); P.box(152,-100,31,180,-56,31.4,mat('sky','#bfd9ea',.2,emit=.35),0); P.box(182,-100,31,210,-56,31.4,mat('sky','#bfd9ea'),0); P.box(150.6,-61,31.3,211.4,-55,33,mat('shade','#e9e6dc',.9),.2); P.done()
    P=Part('door'); P.box(6,-120,30,46,-64,31,mat('dframe','#7d868c',.5),.2); P.box(8,-120,30.8,44,-66,31.6,mat('leaf','#7d5f43',.6,bump=.1,bscale=30),.1); P.box(36,-120,31.4,41,-70,31.8,mat('sky','#bfd9ea'),0); P.done()
# ---------------------------------------------------------------- cabinet
def cabinet():
    P=Part('rail')
    for z0,z1 in ((0,2),(D-2,D)):
        plate_open(P,'z',z0,z1,0,L,14.3,F,[(44,58,15.6,18.4),(116,130,15.6,18.4)],railm)
    for x in (0,L-2): P.box(x,14.3,2,x+2,F,D-2,railm,.1)
    P.done()
    for x in (8,L-8): P=Part('lug'); P.cyl(x,17.2,D,D+.12,1.25,dark,seg=24); P.cyl(x,17.2,D+.02,D+.3,1.7,railm,seg=24) if 0 else None; P.done()
    P=Part('floor'); plate_open(P,'y',F,F+1,0,CAB,0,D,[RET,SUP],liner); P.box(CAB,F,0,L,F+.4,D,galv,0)
    for q in (RET,SUP):                                               # turned edge around both openings
        for a in ((q[0]-.6,q[2]-.6,q[0],q[3]+.6),(q[1],q[2]-.6,q[1]+.6,q[3]+.6),(q[0],q[2]-.6,q[1],q[2]),(q[0],q[3],q[1],q[3]+.6)): P.box(a[0],F+1,a[1],a[2],F+2,a[3],galv,0)
    P.done()
    P=Part('back'); P.box(0,F,0,CON,U,1.2,skin,0); P.box(1,F+1,1.2,CAB,U-1,1.5,liner,0); P.done()
    # left end with the opening of the economizer and the relief opening below it
    P=Part('left'); plate_open(P,'x',0,1.2,F,U,0,D,[(RL0,RL1,10,74),(37,77,8,76)],skin); plate_open(P,'x',1.2,1.5,F+1,U-1,1,D-1,[(RL0,RL1,10,74),(37,77,8,76)],liner); P.done()
    # roof of the unit: a crowned top in two pieces, the drip edge hangs over
    P=Part('top'); P.box(-1.2,U,-1.2,CON+.2,U+1.1,D+1.2,skin,.3); P.box(-1.2,U-1.6,D+.9,CON+.2,U+1,D+1.2,skin,.1); P.box(1,U-.4,1,CAB-.6,U,D-.4,liner,0)
    for x in (28,56,84,112): P.box(x-1,U+1,3,x+1,U+1.7,D-3,skin,.3)
    P.done(); FANS=((150,22),(150,62)); P=Part('ctop'); 
    for cz0,cz1,cz in ((-1.2,42,22),(42,D+1.2,62)): slab_hole(P,U+1.1,CON+.2,L+1.2,cz0,cz1,150,cz,15.6,skin); slab_hole(P,U,CON+.2,L+1.2,cz0,cz1,150,cz,15.6,skin2)
    for q in ((CON+.2,D+1,L+1.2,D+1.2),(CON+.2,-1.2,L+1.2,-1),(L+1,-1.2,L+1.2,D+1.2)): P.box(q[0],U-1.6,q[1],q[2],U+1.1,q[3],skin,0)
    P.box(CON-.5,U+.6,-1.2,CON+.9,U+1.9,D+1.2,skin,.2); P.done()
    # inside walls: controls and burners, condensing section
    P=Part('walls'); P.box(CAB-.6,DECK,1.5,CAB,U,D-.6,liner,0); P.box(CAB-.6,F+1,1.5,CAB,DECK,D-14,liner,0) if 0 else None; P.box(CON-.5,F,1,CON,U,D-.6,galv,0); P.done()
    P=Part('post')                                                    # frame of the front
    for x0,x1 in ((0,1.6),(DIV-2.4,DIV),(CAB-1.2,CAB+.4),(CON-1.2,CON+.4),(L-1.6,L)): P.box(x0,F,D-1.6,x1,U-1.6,D,skin,.1)
    for x0,x1 in ((1.6,DIV-2.4),(DIV,CAB-1.2),(CAB+.4,CON-1.2),(CON+.4,L-1.6)): P.box(x0,F,D-1.6,x1,F+1.4,D,skin,.1); P.box(x0,U-3,D-1.6,x1,U-1.5,D,skin,.1); [P.box(x0-.1,y,D-.02,x1+.1,y+.5,D+.14,gasket,0) for y in (F+.5,U-2.4)]
    P.box(L-1.6,F,0,L,U,1.6,skin,.1); P.done()
    P=Part('deck'); plate_open(P,'y',DECK-.4,DECK,HXL,CAB-.6,1.5,D-.8,[(87.4,101.4,28,58)],galv); P.box(HXL,DECK-2,D-1,CAB-.6,DECK,D-.6,galv,0); P.box(HXL-.3,F+1,1.5,HXL,DECK,D-.8,galv,0); P.done()
# ---------------------------------------------------------------- mixing box: economizer
def blade(P,cx,cy,w,z0,z1,ang,m=galv):
    n=8; a=rad(ang); pts=[]
    for s in (1,-1):
        for i in range(n): t=i/n; pts.append((s*(1-2*t)*w/2,s*.42*math.sqrt(max(0,1-(1-2*t)**2))))
    pr=[(cx+u*math.sin(a)+h*math.cos(a),cy+u*math.cos(a)-h*math.sin(a)) for u,h in pts]; A=[P.bm.verts.new(v(x,y,z0)) for x,y in pr]; B=[P.bm.verts.new(v(x,y,z1)) for x,y in pr]; f=[P.bm.faces.new((A[i],A[(i+1)%len(pr)],B[(i+1)%len(pr)],B[i])) for i in range(len(pr))]; P._finish(f,m,True); e=[P.bm.faces.new(A),P.bm.faces.new(B)]; P._finish(e,galv2); bmesh.ops.recalc_face_normals(P.bm,faces=f+e)
def economizer(pos):
    """Outside air blades stand in the left end, return air blades lie over the floor opening. One actuator turns both through gears"""
    ang=pos*86; z0,z1=8.6,75.4; P=Part('eco'); x,y0,y1=3.2,37.4,76.6; n=4; p=(y1-y0)/n
    for y in (y0-.6,y1): P.box(x-2,y,z0-.8,x+2,y+.6,z1+.8,galv,.05)
    for z in (z0-.8,z1): P.box(x-2,y0,z,x+2,y1,z+.8,galv,.05)
    zl=z1+.8; ends=[]
    for i in range(n):
        cy=y0+(i+.5)*p; sg=1 if i%2 else -1; a=sg*ang; blade(P,x,cy,p*.97,z0+.2,z1-.2,a); P.cyl(x,cy,z1-.4,zl+1.4,.36,steel,seg=12); turned(P,[(.1,zl+.3),(1.55,zl+.3),(1.55,zl+.9),(.1,zl+.9)],mat('gear','#e9e5d6',.5),'z',x,cy,20,smooth=False); ends.append((x,cy))
        for t in range(12): u=rad(a+t*30); P.cyl(x+1.65*math.sin(u),cy+1.65*math.cos(u),zl+.35,zl+.85,.22,mat('gear','#e9e5d6',.5),seg=6)
    P.box(x-.3,y0+p*.5,zl+1.1,x+.3,y1-p*.5,zl+1.3,galv2,.05)
    ry=RDY; rx0,rx1=RET[0]+.4,RET[1]-.4; m=3; q=(rx1-rx0)/m; rz0,rz1=RET[2]+.6,RET[3]-.6
    for xx in (rx0-.6,rx1): P.box(xx,ry-2,rz0-.8,xx+.6,ry+2,rz1+.8,galv,.05)
    for z in (rz0-.8,rz1): P.box(rx0,ry-2,z,rx1,ry+2,z+.8,galv,.05)
    for i in range(m):
        cx=rx0+(i+.5)*q; sg=1 if i%2 else -1; blade(P,cx,ry,q*.97,rz0+.2,rz1-.2,90+sg*(86-ang)); P.cyl(cx,ry,rz1-.4,rz1+2.2,.36,steel,seg=12); a=rad(45+sg*(86-ang)); P.box(cx-.3,ry-.3,rz1+1.4,cx+.3,ry+.3,rz1+1.7,galv2,0); rod(P,Vector((cx,ry,rz1+1.6)),Vector((cx+1.7*math.cos(a),ry+1.7*math.sin(a),rz1+1.6)),.22,galv2)
    for x0_,x1_,z_a,z_b in ((RET[1]+.2,RET[1]+.5,1.6,D-1.8),): P.box(x0_,F+1,z_a,x1_,ry,z_b,galv,0)
    for pl in ((1.6,ry-.15,1.6,rx0-.6,ry+.15,D-1.8),(rx0-.6,ry-.15,1.6,rx1+.6,ry+.15,rz0-.8),(rx0-.6,ry-.15,rz1+.8,rx1+.6,ry+.15,D-1.8)): P.box(*pl,galv,0)
    # link between both dampers
    cy=ends[0][1]; a=rad(200+ang); e=(x+2.8*math.cos(a),cy+2.8*math.sin(a)); b=rad(120+ang*.9); g=(rx0+.5*q+2.8*math.cos(b),ry+2.8*math.sin(b)); rod(P,Vector((x,cy,zl+1.5)),Vector((*e,zl+1.5)),.26,galv2); rod(P,Vector((rx0+.5*q,ry,rz1+2)),Vector((*g,rz1+2)),.26,galv2); rod(P,Vector((*e,zl+1.7)),Vector((*g,rz1+2.4)),.2,steel); P.done()
    # relief flaps: they hang closed and swing out when the pressure of the building pushes
    R=Part('flap'); sw=max(0,(pos-.22)/.78)*46
    for i in range(3): yy=RL1-.1-i*2.75; rbox(R,-.3,yy-1.5,42,.1,3.3,62,alu,sw,'z',0,about=(-.3,yy,42)) if 0 else rbox(R,-.3,yy-1.35,42,.12,2.85,62,alu,-sw,'z',0,about=(-.3,yy,42))
    R.done()
    # actuator on the second blade, spring return, with its clamp and cable
    ax,ay=ends[1]; A=Part('ecact'); zz=zl+1.6; A.box(ax-1.9,ay-2,zz,ax+2.3,ay+6.8,zz+2.5,slate,.4,3); A.box(ax-1.9,ay+2.6,zz+2.4,ax+2.3,ay+6.8,zz+2.75,lgray,.2,2); A.cyl(ax,ay,zz+2.4,zz+3.1,1.35,black,seg=28); rbox(A,ax,ay+.7,zz+3.2,.5,2.1,.3,yellow,-90*pos,'z',.08,about=(ax,ay,zz+3.2)); A.done(); SPOT['ecodial']=(ax,ay,zz+3.4)
    wire([(ax+.4,ay+6.8,zz+1.2),(ax+1.4,ay+11,zz+.6),(ax+6,U-3.4,zz-.6),(ax+18,U-3,D-3),(DIV-1,U-3.2,D-3)],wk,.24,key='eca')
def hood():
    """Hood of the economizer with its mesh filters, small hood of the relief below"""
    P=Part('hood'); x0=-25; yt,yo,yb=79.5,70,35.6; t=.14; zf,zb=78,6
    flat(P,((0,yt,zb),(x0,yo,zb),(x0,yo,zf),(0,yt,zf)),skin); flat(P,((0,yt-.3,zb),(x0,yo-.3,zb),(x0,yo-.3,zf),(0,yt-.3,zf)),liner); P.box(x0-.2,yo-2.6,zb,x0+.1,yo+.1,zf,skin,0)
    side=lambda z,m: flat(P,((0,yt,z),(0,yb,z),(-3,yb,z),(x0,yo-2.6,z),(x0,yo,z)),m)
    side(zb,skin); side(zb+.2,liner)
    if CLOSED: side(zf,skin); side(zf-.2,liner)
    else: [rod(P,Vector((*a,zf)),Vector((*b,zf)),.4,skin) for a,b in (((0,yt),(x0,yo)),((x0,yo),(x0,yo-2.6)),((x0,yo-2.6),(-3,yb)),((-3,yb),(0,yb)),((0,yb),(0,yt)))]
    P.done(); M=Part('mist'); d=Vector((-3-x0,yb-(yo-2.6),0)); L_=d.length; u=d/L_; nrm=Vector((-u.y,u.x,0))
    for i in range(3):
        a,b=zb+.6+i*(zf-zb-1.2)/3,zb+.6+(i+1)*(zf-zb-1.2)/3-.4; p,q=Vector((x0,yo-2.6,0))+u*.6,Vector((-3,yb,0))-u*.6; c=[(p.x,p.y,a),(q.x,q.y,a),(q.x,q.y,b),(p.x,p.y,b)]; flat(M,c,mesh); flat(M,[(g[0]+nrm.x*.9,g[1]+nrm.y*.9,g[2]) for g in c],mesh)
        for e,f_ in zip(c,c[1:]+c[:1]): rod(M,Vector(e),Vector(f_),.42,alu)
    M.done(); Q=Part('rhood'); flat(Q,((0,32.3,9),(-9,27.7,9),(-9,27.7,75),(0,32.3,75)),skin); Q.box(-9.1,24.7,9,-8.9,27.8,75,skin,0); [flat(Q,((0,32.3,z),(-9,27.7,z),(-9,24.7,z),(0,20.2,z)),skin) for z in ((9,75) if CLOSED else (9,))]
    if not CLOSED: [rod(Q,Vector((*a,75)),Vector((*b,75)),.3,skin) for a,b in (((0,32.3),(-9,27.7)),((-9,27.7),(-9,24.7)),((-9,24.7),(0,20.2)))]
    Q.done(); P=Part('oats'); P.box(-15,70.2,70,-11.6,73.4,73,lgray,.4,3); P.cyl(-13.3,71.5,59,70.4,.34,shaftm,axis='y',seg=12); P.done(); SPOT['oat']=(-13.3,66,73.2); wire([(-11.6,72,71.4),(-8,75,71),(.4,78,70)],cwire,.18,key='oa')
def filters():
    P=Part('rack')
    for y in (F+1,48.6,U-2.2): P.box(FIL-.3,y,1.6,FIL+2.6,y+.5,D-1.8,galv,.05)
    P.box(FIL-.5,F+1,1.5,FIL+2.8,U-1,2,galv,.05); P.done()
    for y0,y1 in ((F+1.6,48.5),(49.2,U-2.3)):
        for i in range(4):
            z0=2.2+i*19.9; z1=z0+19.6; Q=Part('flt')
            for a in ((y0,z0,y0+.9,z1),(y1-.9,z0,y1,z1),(y0,z0,y1,z0+.9),(y0,z1-.9,y1,z1)): Q.box(FIL,a[0],a[1],FIL+2,a[2],a[3],card,.04)
            n=20; st=(z1-z0-1.8)/n; pr=[]
            for k in range(n): pr+=[(FIL+1.9,z0+.9+k*st),(FIL+.2,z0+.9+(k+.5)*st)]
            pr.append((FIL+1.9,z1-.9)); A=[Q.bm.verts.new(v(x,y0+.8,q)) for x,q in pr]; B=[Q.bm.verts.new(v(x,y1-.8,q)) for x,q in pr]; Q._finish([Q.bm.faces.new((A[k],A[k+1],B[k+1],B[k])) for k in range(len(pr)-1)],media); Q.done()
    # differential pressure switch of the filters
    P=Part('dps'); P.box(DIV-2.2,69,D+.1,DIV-.2,74,D+2.6,lgray,.3,3) if 0 else P.cyl(DIV-1.1,71,D,D+1.4,1.9,lgray,seg=32); P.cyl(DIV-1.1,71,D+1.3,D+1.7,1.6,white,seg=32); P.done(); SPOT['filt']=(DIV-1.1,71,D+1.8)
    tb=mat('tube','#c9dbe4',.2,trans=.55); tube([(DIV-1.8,69.2,D+.8),(DIV-1.8,64,D+.9),(DIV-4,60,D-3),(DIV-5,59,D-9)],tb,.2,1.4); tube([(DIV-.4,69.2,D+.8),(DIV-.4,63,D+.9),(DIV+4,60,D-1),(DIV+6.6,59,D-6)],tb,.2,1.4)
# ---------------------------------------------------------------- refrigeration
def evaporator():
    x0,x1,z0,z1=CX0,CX1,6,72; P=Part('evap')
    for z in (z0-.6,z1): P.box(x0-.6,F+2.6,z,x1+.6,U-3,z+.5,galv,.05)
    for y in (F+2.4,51,U-3.2): P.box(x0-.7,y,z0-.7,x1+.7,y+.4,z1+.6,galv,.05)
    n=170; st=(z1-z0)/n
    for i in range(n): P.box(x0,F+2.8,z0+i*st+.08,x1,U-3.2,z0+i*st+.2,fine,0)
    P.box((x0+x1)/2-.2,F+2.8,z0,(x0+x1)/2+.2,U-3.2,z1,galv2,0); P.box((x0+x1)/2-.2,F+1,z1+.4,(x0+x1)/2+.2,U-1,D-1.6,galv,0); P.done()
    U_=Part('ub'); px=(x1-x0)/4; ty=1.25; pts={}
    for r in range(4):
        cx=x0+(r+.5)*px
        for k in range(int((U-3.4-(F+3))/ty)):
            cy=F+3.6+k*ty+(ty/2 if r%2 else 0)
            if abs(cy-51.2)<.7 or cy>U-3.8: continue
            U_.cyl(cx,cy,z1+.4,z1+.8,.27,cop,seg=12); pts[r,k]=(cx,cy)
    U_.done()
    for (r,k),(ax,ay) in pts.items():
        if r%2==0 and (r+1,k) in pts and r!=0: bx,by=pts[r+1,k]
        elif r%2==1 and (r+1,k) in pts and r+1<3 and k%2: bx,by=pts[r+1,k]
        elif r==0 and k%2==0 and (0,k+1) in pts: bx,by=pts[0,k+1]
        else: continue
        wire([(ax,ay,z1+.6),(ax+(bx-ax)*.06,ay+(by-ay)*.06,z1+1.3),((ax+bx)/2,(ay+by)/2,z1+1.75),(bx-(bx-ax)*.06,by-(by-ay)*.06,z1+1.3),(bx,by,z1+.6)],cop,.26,key='u')
    for c,(ya,yb,ty_) in enumerate(((F+4,49.6,34),(53,U-4.4,64))):     # two circuits: header of the suction gas, expansion valve with its distributor
        P=Part('hdr'); P.cyl(x0-1,76.4,ya,yb,.62,cop,axis='y',seg=22); P.done()
        for (r,k),(cx,cy) in pts.items():
            if r==0 and k%2==1 and ya<cy<yb: wire([(cx,cy,z1+.6),(cx-.2,cy,z1+2.4),(x0-1,cy,76.4)],cop,.25,key='sf')
        tx,tz=x1+3.4,77.6; q=Part('txv'); q.cyl(0,0,-1.6,1.5,.75,brs,axis='x',seg=18); q.cyl(0,0,1.5,2.6,.5,brs,axis='x',seg=18,r2=1); q.cyl(0,0,2.6,3,1,brs,axis='x',seg=18); hexa(q,-2.3,-1.5,.8,brs); q.cyl(0,0,.5,1.9,.5,brs,axis='z',seg=14); q.cyl(0,0,1.8,2.7,1.35,inox,axis='z',seg=26); place(q,(tx,ty_,tz),(0,1,0),(0,0,1)); SPOT['txv%d'%(c+1)]=(tx,ty_,tz+1.4)
        n=9
        for i in range(n):
            cy=ya+1+(yb-ya-2)*i/(n-1); a=i*math.tau/n; near=min((p for (r,k),p in pts.items() if r==3),key=lambda p:abs(p[1]-cy)); wire([(tx+.6*math.cos(a),ty_+3,tz+.6*math.sin(a)),(tx+1.1*math.cos(a)-.2,ty_+5.2+abs(cy-ty_-5)*.08,tz+1*math.sin(a)-.2),((tx+near[0])/2+.8,(near[1]+ty_+6)/2,z1+4.2),(near[0]+.6,near[1],z1+2),(near[0],near[1],z1+.6)],cop,.13,key='dist')
        wire([(tx,ty_,tz+2.2),(tx-1.6,ty_-1.6,tz+2),(x0+2,ty_-3,79),(x0-1,ty_-2,77.4)],cop,.07,key='bulb'); b=Part('bulb'); b.cyl(x0-1.2,77.2,ty_-4.6,ty_-1.4,.32,cop,axis='y',seg=14); b.done()
    # pan under the coil, slopes to the drain
    P=Part('pan'); P.box(x0-3,F+1.1,2,x1+5,F+1.3,D-2,stain,0)
    for q in ((x0-3,2,x0-2.8,D-2),(x1+4.8,2,x1+5,D-2),(x0-3,D-2.2,x1+5,D-2),(x0-3,2,x1+5,2.2)): P.box(q[0],F+1.1,q[1],q[2],F+2.4,q[3],stain,0)
    P.done()
C1,C2=(142.5,63),(157.5,63)
def compressor(x,z,n):
    y=F+.4; P=Part('comp'); r=4.1
    for a in range(4): t=rad(45+90*a); P.cyl(x+5*math.cos(t),z+5*math.sin(t),y,y+1.3,.8,rub,axis='y',seg=18); P.cyl(x+5*math.cos(t),z+5*math.sin(t),y+1.3,y+2.2,.32,steel,axis='y',seg=8)
    P.box(x-5.2,y+1.3,z-5.2,x+5.2,y+1.6,z+5.2,compm,.1); turned(P,[(.1,y+1.6),(3.4,y+1.7),(r,y+2.6),(r,y+16),(r+.25,y+16.1),(r+.25,y+17.2),(r,y+17.4),(3.7,y+18.8),(2.4,y+20),(.1,y+20.4)],compm,'y',x,z,56)
    P.box(x-1.9,y+9.6,z+r-.5,x+1.9,y+14,z+r+1.9,mat('cbox','#2f3539',.5),.35,3); P.done(); face_at('comp%d'%n,(x,y+6.4,z+r+.08),(0,0,1),3.4); SPOT['c%d'%n]=(x,y+11.8,z+r+2); return y
def fanmotor(z):
    x=150; P=Part('fmot'); turned(P,[(.1,62.6),(3,62.8),(3.3,63.6),(3.3,70.4),(3,71.2),(.5,71.4),(.5,75)],motorm,'y',x,z,40); [P.box(x+math.cos(a)*3.3-.1,64,z+math.sin(a)*3.3-.1,x+math.cos(a)*3.9+.1,70,z+math.sin(a)*3.9+.1,motorm,0) for a in [i*math.tau/16 for i in range(16)]]; P.done()
    Q=Part('fbr')
    for a in range(4): t=rad(45+90*a); rod(Q,Vector((x+3.2*math.cos(t),68,z+3.2*math.sin(t))),Vector((x+15.4*math.cos(t),U-.6,z+15.4*math.sin(t))),.3,galv2)
    Q.done(); R=Part('ring'); turned(R,[(15.6,U+1.1),(15.2,U+2.6),(15.0,U+3)],skin,'y',x,z,72); turned(R,[(15.6,U),(15.3,U-3)],galv,'y',x,z,72); R.done()
def grille(z):
    x=150; P=Part('grille')
    for r in (2.6,4.4,6.2,8,9.8,11.6,13.4,15.2): turned(P,[(r+.11*math.cos(q*math.tau/6),U+3.2+(15.2-r)*.03+.11*math.sin(q*math.tau/6)) for q in range(7)],black,'y',x,z,56)
    for a in range(8): t=rad(22.5+45*a); rod(P,Vector((x+1.4*math.cos(t),U+3.5,z+1.4*math.sin(t))),Vector((x+15.3*math.cos(t),U+3.1,z+15.3*math.sin(t))),.13,black)
    P.cyl(x,z,U+3.4,U+3.7,2.6,black,axis='y',seg=30); P.done()
def prop(z,turn_):
    x=150; W=Part('prop'); W.cyl(x,z,75,78.2,2.7,mat('hub','#3c4348',.5,.3),axis='y',seg=30)
    for k in range(4):
        a0=rad(turn_+k*90); rows=[]
        for i in range(8):
            t=i/7; r=2.5+12.1*t; w=rad(38-9*t)*(4.6/(3.2+r*.42)); pit=1.9-.9*t; rows.append([W.bm.verts.new(v(x+r*math.cos(a0+q*w+.18*t),76.8+q*pit,z+r*math.sin(a0+q*w+.18*t))) for q in (-1,-.5,0,.5,1)])
        f=[W.bm.faces.new((p[j],p[j+1],q[j+1],q[j])) for p,q in zip(rows,rows[1:]) for j in range(4)]; W._finish(f,mat('pblade','#9ba4a9',.42,.6),True)
    W.done()
def condenser():
    # coil at the right end and along the back, wire guard outside
    P=Part('ccoil'); x0,x1=L-7,L-2.6; n=150
    for i in range(n): z=3+i*(D-7)/n; P.box(x0,F+2,z,x1,U-3,z+.14,finc,0)
    for i in range(80): x=CON+.3+i*(L-CON-8.3)/80; P.box(x,F+2,2.4,x+.14,U-3,6.6,finc,0)
    P.box(x0+1.6,F+2,3,x1-1.6,U-3,D-4,mgray,0); P.box(x0-.4,F+.4,D-4.4,x1+.4,U-1.6,D-3.8,galv,.05); P.done(); C=Part('cub'); k=0
    for i in range(26): C.cyl(x0+1.2,F+3.4+i*2.2,D-3.8,D-3.3,.26,cop,seg=10); C.cyl(x1-1.2,F+3.4+i*2.2,D-3.8,D-3.3,.26,cop,seg=10)
    C.done()
    for i in range(26): y=F+3.4+i*2.2; wire([(x0+1.2,y,D-3.6),(x0+1.4,y,D-2.9),(x1-1.4,y,D-2.9),(x1-1.2,y,D-3.6)],cop,.25,key='cu')
    if PASS=='lint':                                                  # what a few years without cleaning leave behind
        Q=Part('lint'); q=mat('lintm','#8c8068',1,bump=.6,bscale=160); g=random.Random(4)
        for _ in range(260):
            y,z=F+4+(U-F-9)*(1-g.random()**.7),4+g.random()*(D-9); ry,rz=.5+g.random()*2.2,.4+g.random()*1.5; W=[Q.bm.verts.new(v(L-2.45+.06*g.random(),y+ry*math.cos(k*math.tau/9)*(.75+.4*g.random()),z+rz*math.sin(k*math.tau/9)*(.75+.4*g.random()))) for k in range(9)]; Q._finish([Q.bm.faces.new(W)],q)
        Q.done()
    G=Part('guard')
    for i in range(24): y=F+3+i*(U-F-7)/23; G.cyl(y,L-1.2,0,0,.1,black) if 0 else G.box(L-1.3,y-.09,2,L-1.12,y+.09,D-2,black,0)
    for i in range(9): z=3+i*(D-6)/8; G.box(L-1.1,F+2,z-.09,L-.92,U-3,z+.09,black,0)
    G.done()
    for i,(x,z) in enumerate((C1,C2)): compressor(x,z,i+1)
    for z in (22,62): fanmotor(z)
HG=(66,70); LQ=(24.6,27.8)                                             # hot gas enters the condenser near its top, liquid leaves from its lowest rows
SY=((44.6,79.4),(47.4,79.4)); LY=((49.7,79.8),(50.9,79.8))
def piping():
    """Two circuits: black insulated suction lines from the coil to the compressors, thin liquid lines back to the expansion valves"""
    for i,((sy,sz),(ly,lz),(cx,cz)) in enumerate(zip(SY,LY,(C1,C2))):
        hy=(F+4,U-4.4)[i]; x0=CX0-1; r=.6
        tube([(x0,(44,58)[i],76.4),(x0,(44,58)[i],sz) if 0 else (x0,sy+(6 if i else -3),76.4),(x0,sy,sz-1.4),(x0+3,sy,sz)],cop,r,1.6) if 0 else None
        a=(x0,(sy,53.4)[i],76.4); way=[a,(x0,a[1],81.2-i*1.2),(x0+13,a[1],81.2-i*1.2),(x0+13,sy,81.2-i*1.2),(cx-9.5+i*1.5,sy,81.2-i*1.2),(cx-9.5+i*1.5,sy,74-i*2),(cx-9.5+i*1.5,F+9,74-i*2),(cx-9.5+i*1.5,F+9,cz),(cx-3.6,F+9,cz)] if i else [a,(x0,a[1],81.2),(cx-9.5,sy,81.2),(cx-9.5,sy,74),(cx-9.5,F+9,74),(cx-9.5,F+9,cz),(cx-3.6,F+9,cz)]
        way=[p for k,p in enumerate(way) if k==0 or (Vector(p)-Vector(way[k-1])).length>.1]; tube(way,arma,1.05,2.4)
        j=(cx-6.4,F+9,cz); P=Part('stub'); P.cyl(F+9,cz,cx-6.2,cx-3.8,.62,cop,axis='x',seg=18); P.done()
        # liquid line: from the condenser through the filter drier to the expansion valve
        tx,ty_=CX1+3.4,(34,64)[i]; tube([(L-6.6,LQ[1],D-7),(cx+2.6,LQ[1],D-7),(cx+2.6,ly+4.4+i*3,78.4),(135.4,ly+4.4+i*3,78.4),(135.4,ly,lz),(tx,ly,lz),(tx,ly,77.6),(tx,ty_-2.2 if ty_>ly else ty_-4.4,77.6)] if i else [(L-6.6,LQ[0],D-7),(cx+4,LQ[0],D-7),(cx+4,ly+4.4,78.4),(134.2,ly+4.4,78.4),(134.2,ly,lz),(tx+2.4,ly,lz),(tx+2.4,ty_-4.4,78.6),(tx,ty_-4.4,77.6),(tx,ty_-2.2,77.6)],cop,.27,1)
        y=ly+4.4+i*3; P=Part('drier'); turned(P,[(.3,cx-4.6),(.6,cx-4.2),(1.35,cx-3.4),(1.35,cx+.8),(.6,cx+1.6),(.3,cx+2)],mat('dr%d'%i,('#2a5a9c','#2a5a9c')[i],.4),'x',y,78.4,30); P.done()
        # hot gas from the top of the compressor to the condenser, with the high pressure switch
        tube([(cx,F+20.4,cz),(cx,HG[i],cz),(cx,HG[i],40),(L-6.6,HG[i],40)],cop,.36,1.4); P=Part('hps'); P.cyl(0,0,0,.9,.35,brs,axis='x',seg=10); P.cyl(0,0,.9,2.3,.75,mat('psw','#d8dcde',.35,.6),axis='x',seg=20); P.cyl(0,0,2.3,2.8,.55,black if i else red,axis='x',seg=16); place(P,(cx,F+23.2+i*1.5,cz+.3),(0,0,1)); SPOT['hp%d'%(i+1)]=(cx,F+23.2+i*1.5,cz+3); P=Part('lps'); P.cyl(0,0,0,.9,.35,brs,axis='x',seg=10); P.cyl(0,0,.9,2.3,.75,mat('psw','#d8dcde',.35,.6),axis='x',seg=20); P.cyl(0,0,2.3,2.8,.55,mat('lpb','#2458a5',.5),axis='x',seg=16); place(P,(cx-9.5+i*1.5,sy-8+(i*-2),75-i*2),(0,0,1)); SPOT['lp%d'%(i+1)]=(cx-9.5+i*1.5,sy-8-i*2,78)
        wire([(cx,F+23.2+i*1.5,cz+3),(cx-1,F+24,cz+7),(cx-6,42,80),(CON-2,43.4+i*.6,80.6)],wk,.12,key='hpw')
# ---------------------------------------------------------------- blower with belt drive
FX_,FY_=84,62.5; FZ0,FZ1=27,59; RI=7.4; WR=9
def blower():
    P=Part('blow'); n=60; arc=[]
    for i in range(n+1): t=i/n; ph=rad(-70-290*t); r=10.9+6.4*t; arc.append((FX_+r*math.cos(ph),FY_+r*math.sin(ph),ph))
    lip,end=arc[0],arc[-1]
    for z in (FZ0,FZ1):
        I=[P.bm.verts.new(v(FX_+RI*math.cos(p),FY_+RI*math.sin(p),z)) for *_,p in arc]; O=[P.bm.verts.new(v(x,y,z)) for x,y,_ in arc]; f=[P.bm.faces.new((I[i],I[i+1],O[i+1],O[i])) for i in range(n)]
        m=8; inn=[P.bm.verts.new(v(FX_+RI*math.cos(rad(-70*k/m)),FY_+RI*math.sin(rad(-70*k/m)),z)) for k in range(m+1)]; f.append(P.bm.faces.new(inn+[P.bm.verts.new(v(x,y,z)) for x,y in ((lip[0],lip[1]),(lip[0],DECK),(end[0],DECK),(end[0],end[1]))])); P._finish(f,housing); bmesh.ops.recalc_face_normals(P.bm,faces=f)
    sheet=[(x,y) for x,y,_ in arc]+[(end[0],DECK)]; A=[P.bm.verts.new(v(x,y,FZ0)) for x,y in sheet]; B=[P.bm.verts.new(v(x,y,FZ1)) for x,y in sheet]; f=[P.bm.faces.new((A[i],A[i+1],B[i+1],B[i])) for i in range(len(sheet)-1)]; f.append(P.bm.faces.new([P.bm.verts.new(v(x,y,z)) for x,y,z in ((lip[0],lip[1],FZ0),(lip[0],DECK,FZ0),(lip[0],DECK,FZ1),(lip[0],lip[1],FZ1))])); P._finish(f,housing,True); P.done()
    for z in (FZ0,FZ1): wire([(x,y,z) for x,y in sheet[::3]]+[(end[0],DECK,z)],galv2,.24,key='fl'); wire([(lip[0],lip[1],z),(lip[0],(lip[1]+DECK)/2,z),(lip[0],DECK,z)],galv2,.24,key='fl')
    turned_=Part('inl'); turned(turned_,[(RI+1.8,FZ1+.1),(RI+1.6,FZ1+.4),(RI+.9,FZ1+.8),(RI+.2,FZ1+.6),(RI-.3,FZ1-.4),(RI-.5,FZ1-1.8)],galv,'z',FX_,FY_,64); turned_.done()
    # bearing on its three-armed bracket, shaft
    B=Part('bear'); B.cyl(FX_,FY_,FZ1+1.6,FZ1+3.6,1.9,cast,seg=30); B.cyl(FX_,FY_,FZ1+3.5,FZ1+3.8,1.3,steel,seg=24)
    for a in (90,210,330): t=rad(a); rod(B,Vector((FX_+1.6*math.cos(t),FY_+1.6*math.sin(t),FZ1+2.6)),Vector((FX_+(RI+1.7)*math.cos(t),FY_+(RI+1.7)*math.sin(t),FZ1+.4)),.45,angle)
    B.cyl(FX_,FY_,FZ0-4,FZ1+9,.72,shaftm,seg=24); B.done(); 
    P=Part('foot'); [P.box(x-1,DECK,FZ0-1,x+1,DECK+.3,FZ1+1,angle,0) for x in (FX_-2,)]; P.box(FX_-9,DECK,FZ1-.2,FX_-8.2,FY_-9,FZ1+1,angle,0) if 0 else None; P.done()
def wheel(turn_):
    W=Part('wheel'); n=36; turned(W,[(WR-.4,FZ1-1.6),(WR-.4,FZ1-1.2),(WR-2,FZ1-1.2),(WR-2,FZ1-1.6)],wheelm,'z',FX_,FY_,64); turned(W,[(.8,43.4),(WR-.4,43.4),(WR-.4,43),(.8,43)],wheelm,'z',FX_,FY_,64); W.cyl(FX_,FY_,41.6,45.4,1.8,cast,seg=30)
    for i in range(n):
        a=rad(turn_)+i*math.tau/n; q=[]
        for t in range(5): u=t/4; r=WR-2.3+2.2*u; b=a+.22*u*u; q.append((FX_+r*math.cos(b),FY_+r*math.sin(b)))
        A=[W.bm.verts.new(v(x,y,FZ0+2)) for x,y in q]; B=[W.bm.verts.new(v(x,y,FZ1-1.5)) for x,y in q]; W._finish([W.bm.faces.new((A[j],A[j+1],B[j+1],B[j])) for j in range(4)],wheelm,True)
    W.done()
MX,MY=68.2,49.4; SZ=FZ1+5.4; RS,RM=4.7,2.1
def sheaves(torn=False):
    if not torn:
        d=math.hypot(MX-FX_,MY-FY_); th=math.atan2(MY-FY_,MX-FX_); g=math.acos((RS-RM)/d); pts=[]
        for i in range(25): a=th+g+(math.tau-2*g)*i/24; pts.append((FX_+RS*math.cos(a),FY_+RS*math.sin(a)))
        for i in range(13): a=th-g+2*g*i/12; pts.append((MX+RM*math.cos(a),MY+RM*math.sin(a)))
        P=Part('belt'); n=len(pts); w=.42; R=[]; z=SZ+.6
        for i in range(n):
            (ax,ay),(bx,by)=pts[i-1],pts[(i+1)%n]; x,y=pts[i]; l=math.hypot(bx-ax,by-ay); nx,ny=(by-ay)/l,-(bx-ax)/l; R.append([P.bm.verts.new(v(x+nx*o,y+ny*o,zz)) for o,zz in ((-.3,z-w*.6),(.34,z-w),(.34,z+w),(-.3,z+w*.6))])
        f=[P.bm.faces.new((R[i][k],R[i][(k+1)%4],R[(i+1)%n][(k+1)%4],R[(i+1)%n][k])) for i in range(n) for k in range(4)]; P._finish(f,belt,True); bmesh.ops.recalc_face_normals(P.bm,faces=f); P.done()
    else: wire([(64,DECK+.5,75),(70,DECK+.6,78),(78,DECK+.4,76),(84,DECK+.6,79),(90,DECK+.5,75),(82,DECK+.5,72),(72,DECK+.6,73),(66,DECK+.4,71)],belt,.42,key='torn')
    P=Part('sheave'); turned(P,[(.7,SZ-.4),(RS+.3,SZ-.4),(RS+.3,SZ),(RS-.5,SZ+.6),(RS+.3,SZ+1.2),(RS+.3,SZ+1.6),(RS-1,SZ+1.6),(RS-1.1,SZ+1),(1.7,SZ+1),(1.6,SZ+2.2),(.7,SZ+2.2)],cast,'z',FX_,FY_,56); turned(P,[(.4,SZ-.4),(RM+.3,SZ-.4),(RM+.3,SZ),(RM-.5,SZ+.6),(RM+.3,SZ+1.2),(RM+.3,SZ+1.6),(.4,SZ+1.7)],cast,'z',MX,MY,40)
    P.done(); SPOT['sheave']=(FX_,FY_,SZ+2); SPOT['msheave']=(MX,MY,SZ+2)
def motor():
    P=Part('motor'); za,zb=40,57; r=4.3; turned(P,[(.1,za-2.4),(3.6,za-2.2),(r,za-1.4),(r,za+.8),(r-.35,za+1),(r-.35,zb-1),(r,zb-.8),(r,zb+.8),(3.2,zb+1.6),(1,zb+1.8)],motorm,'z',MX,MY,44); P.cyl(MX,MY,zb+1.4,SZ-.3,.6,shaftm,seg=20)
    for i in range(26): a=i*math.tau/26; rbox(P,MX,MY+r-.2,(za+zb)/2,.18,.8,zb-za-2.4,motorm,i*360/26,'z',0,about=(MX,MY,(za+zb)/2))
    P.box(MX-6.4,MY-1,45,MX-r+.6,MY+3,51,motorm,.3); [P.box(MX+s*3.6-1,DECK+1.6,za+1,MX+s*3.6+1,MY-3,zb-1,motorm,.2) for s in (-1,1)]; P.done()
    P=Part('slide'); [P.box(MX-6.4,DECK,z-1,MX+6.4,DECK+1.6,z+1,galv2,.1) for z in (43,54)]; P.cyl(DECK+.9,48.5,MX-7,MX+7,.3,steel,axis='x',seg=10); P.done(); whip([(MX-6.4,MY+1,48),(MX-7.6,MY+5,48),(MX-6,U-8,40),(MX+6,U-4,30),(CAB-.6,U-6,30)],.45,lqt)
# ---------------------------------------------------------------- gas heat: four burners fire into bent tubes, the inducer pulls the flue gas through
HY=(23.6,28.2,32.8,37.4); HZ=(20,34,48,62); BX=114
def heat():
    V=Part('vest'); V.box(CAB-.4,F+.6,1.5,CAB+.1,DECK,D-1.8,galv,0); V.done(); r=1.05
    for z in HZ: tube([(CAB+.2,HY[0],z),(65.4,HY[0],z),(65.4,HY[1],z),(105,HY[1],z),(105,HY[2],z),(65.4,HY[2],z),(65.4,HY[3],z),(CAB+.2,HY[3],z)],hxm,r,(HY[1]-HY[0])*.499,'hx',6)
    P=Part('hold'); [P.box(x,F+1.4,HZ[-1]+1.6,x+.3,DECK-.6,HZ[-1]+2.6,galv2,0) for x in (74,96)]; [P.box(x,y-1.5,HZ[0]-2,x+.3,y-1.2,HZ[-1]+2.4,galv2,0) for x in (74,96) for y in HY]; P.done()
    B=Part('burn')
    for z in HZ: turned(B,[(1.02,CAB+.4),(1.02,CAB+.1)],burnm,'x',HY[0],z,28); turned(B,[(.95,BX-1),(.72,BX),(.72,BX+3.4),(1.05,BX+4.4),(1.05,BX+4.8)],burnm,'x',HY[0],z,26); B.box(BX+.2,HY[0]-1.2,z-.8,BX+.6,HY[0]+1.4,z+.8,burnm,0); B.cyl(HY[0],z,BX+5.2,BX+7.4,.3,brs,axis='x',seg=12)
    B.box(BX-.1,HY[0]+1.1,HZ[0]-2,BX+4,HY[0]+1.3,HZ[-1]+2,burnm,0); B.cyl(BX+7.8,HY[0],HZ[0]-2,HZ[-1]+4,.55,mat('manif','#3b4045',.5,.4),axis='z',seg=20); B.done()
    I=Part('ign'); I.cyl(HY[0]+1,HZ[-1]+.6,BX-2.6,BX-.2,.22,white,axis='x',seg=10); I.done(); wire([(BX-.2,HY[0]+1,HZ[-1]+.6),(BX+1,HY[0]+3.4,HZ[-1]+4),(BX+6,33,76),(BX+7,DECK+6,77)],wo,.16,key='ign'); wire([(BX-2,HY[0]+.9,HZ[0]+.4),(BX+2,HY[0]+4,30),(BX+8,34,60),(BX+8.4,DECK+6,76.4)],ww,.12,key='flame'); SPOT['ign']=(BX-1.6,HY[0],HZ[-1]+1); SPOT['burn']=(CAB+2,HY[0],HZ[-1])
    # gas valve and the pipe that comes through the front rail
    G=Part('gv'); gx=BX+7.8; G.box(gx-1.9,HY[0]-1.5,68,gx+1.9,HY[0]+1.7,73,mat('gvb','#a7adb0',.4,.7),.3); G.box(gx-1.4,HY[0]+1.6,69,gx+1.4,HY[0]+3.2,72.4,black,.3); G.cyl(gx-.1,HY[0]+.4,73,73.8,.7,brs,seg=18); G.done(); SPOT['gv']=(gx,HY[0]+2.2,73); wire([(gx,HY[0]+3.2,70),(gx-.4,34,72),(gx-1,DECK+6,76)],wy,.13,key='gvw')
    tube([(gx,HY[0]-.2,73.4),(gx,HY[0]-.2,90)],gasp,.66,1)
    # collector box and draft inducer with its pressure switch
    C=Part('coll'); C.box(CAB+.1,35.4,HZ[0]-3,CAB+3.4,39.6,HZ[-1]+3,galv,.15); iz=58; turned(C,[(3.7,CAB+3.4),(3.7,CAB+6),(.1,CAB+6)],mat('ind','#6d757a',.45,.5),'x',36.6,iz,44); turned(C,[(1.8,CAB+6),(1.8,CAB+9.6),(1.5,CAB+10),(.1,CAB+10)],motorm,'x',36.6,iz,32); C.box(CAB+3.6,34.8,iz+1,CAB+5.8,38.6,D-1,mat('ind','#6d757a'),.2); C.done(); SPOT['ind']=(CAB+10.1,36.6,iz)
    S_=Part('psw'); S_.cyl(CAB+13,37.6,70,71.4,1.7,mat('pswb','#c3c8cb',.4,.5),seg=32); S_.cyl(CAB+13,37.6,71.3,71.9,.9,black,seg=20); S_.done(); tube([(CAB+13,37.6,69.8),(CAB+11,38.6,66),(CAB+6,39.2,60)],mat('tubr','#a33a2c',.6),.2,2); SPOT['ps']=(CAB+13,37.6,72); SPOT['hx']=(88,HY[1]+2.3,HZ[-1]+1)
    Q=Part('limit'); Q.cyl(40.2,75,CAB+.1,CAB+.5,1.5,galv2,axis='x',seg=28); Q.cyl(40.2,75,CAB+.5,CAB+1.4,1.05,black,axis='x',seg=28); [Q.box(CAB+1.3,40.2-.15,75+s*.45-.12,CAB+2.1,40.2+.15,75+s*.45+.12,brs,0) for s in (-1,1)]; Q.done(); [wire([(CAB+2,40.2,75+s*.45),(CAB+3.4,43,76.4),(CAB+4.4+s*.2,50,77),(CAB+4.6+s*.3,54.4,75)],m,.11,key='lim') for s,m in ((-1,wr),(1,wo))]; SPOT['limit']=(CAB+2,40.2,75.4)
    Q=Part('aps'); Q.box(102.6,DECK,77.4,106.4,DECK+7.4,77.8,galv,0); Q.box(102.6,DECK,77.8,106.4,DECK+.3,80,galv,0); Q.cyl(104.5,DECK+5,77.8,79.2,1.75,lgray,seg=32); Q.cyl(104.5,DECK+5,79.1,79.5,1.45,white,seg=32); Q.done(); tb=mat('tube','#c9dbe4',.2,trans=.55); tube([(103.8,DECK+3.3,78.6),(103.8,DECK+1.2,78.8),(101.6,DECK-.1,78.8),(101.6,DECK-2.4,78.8)],tb,.2,.8); tube([(105.2,DECK+6.7,78.6),(105.2,DECK+10,78.8),(102,DECK+13.4,78),(98.6,DECK+13.4,74)],tb,.2,1.4); SPOT['aps']=(104.5,DECK+5,79.6)
# ---------------------------------------------------------------- control box
def controls():
    x0,x1,y0,y1,z=CAB+.6,CON-1.2,52.6,U-3.4,72; P=Part('cbx'); P.box(x0,y0,z-1,x1,y1,z,galv,.05); [P.box(*q,galv,.05) for q in ((x0,y0,z,x0+.2,y1,D-2),(x1-.2,y0,z,x1,y1,D-2),(x0,y0,z,x1,y0+.2,D-2),(x0,y1-.2,z,x1,y1,D-2))]; P.done()
    decal('board',x0+.9,y1-13.6,z+1.1,9.4); P=Part('bd'); P.box(x0+.9,y1-13.6,z+.5,x0+10.3,y1-2.1,z+.9,mat('pcb','#1d6b4a',.5),0); [P.cyl(x0+a,y1-b,z,z+.6,.2,brs,seg=8) for a in (1.4,9.8) for b in (2.6,13)]
    for i in range(4): P.box(x0+4+i*1.45,y1-4.9,z+1,x0+5.2+i*1.45,y1-3.7,z+2.1,mat('rly','#2458a5',.5) if i%2 else white,.1)
    P.done(); SPOT['lamp']=(x0+9.2,y1-12.6,z+1.4); SPOT['board']=(x0+5.6,y1-8,z+1.4)
    face_at('term',(x0+5.6,y0+7.2,z+1.6),(0,0,1),9.4); Q=Part('tm'); Q.box(x0+.9,y0+5.8,z,x0+10.3,y0+8.6,z+1.5,black,.1); Q.done(); SPOT['term']=(x0+5.6,y0+7.2,z+1.7)
    face_at('igc',(x0+3.2,y0+3,z+1.7),(0,0,1),4.6); Q=Part('ig'); Q.box(x0+.8,y0+1.1,z,x0+5.6,y0+4.9,z+1.6,black,.15); Q.done(); SPOT['igc']=(x0+4.3,y0+3.3,z+1.8)
    T_=Part('trf'); T_.box(x0+7,y0+1.2,z,x0+10,y0+4.6,z+2.6,mat('trf','#3a3f44',.5),.2); T_.box(x0+7.4,y0+1.6,z+.4,x0+9.6,y0+4.2,z+3.2,cop,.3); T_.done()
    # right column: drive of the supply fan, contactors, terminal block of the power supply
    V=Part('vfd'); V.box(x1-7.4,y1-12.6,z,x1-1,y1-2.2,z+4.4,lgray,.3,3); V.done(); face_at('drive',(x1-4.2,y1-7.4,z+4.5),(0,0,1),5.8); SPOT['drive']=(x1-4.2,y1-4.2,z+4.6)
    for i in range(3):
        cx=x1-6.6+i*2.5; K=Part('cont'); K.box(cx-1.05,y0+5.4,z,cx+1.05,y0+9.4,z+2.6,black,.12); K.box(cx-.8,y0+6.5,z+2.5,cx+.8,y0+8.3,z+3,white,.1); [K.cyl(cx+a,y0+b,z+2.4,z+2.75,.2,brs,seg=8) for a in (-.6,0,.6) for b in (5.8,9)]; K.done(); SPOT['k%d'%(i+1)]=(cx,y0+7.4,z+3.1)
    H=Part('tb'); H.box(x1-7.4,y0+1,z,x1-1.4,y0+3.8,z+1.8,black,.15); [H.cyl(x1-6.2+i*1.8,y0+2.4,z+1.7,z+2.2,.55,brs,seg=14) for i in range(3)]; H.done()
    for i,m in enumerate((wk,wr,wb)): wire([(x1-6.2+i*1.8,y0+2.6,z+2.2),(x1-6.4+i*1.9,y0+4.2,z+3),(x1-6.8+i*2.4,y0+5.6,z+2.8)],m,.16,key='pw')
    cols=(wr,wk,wg,wy,wb,ww,wo)                                    # R, C, G, Y1, Y2, W1, W2: the colors of the wiring page
    for i,m in enumerate(cols): a=x0+1.4+i*1.27; wire([(a,y0+7.9,z+1.7),(a+.1,y0+9.4,z+2.4),(x0+2+i*.9,y1-14.6,z+2),(x0+1.7+i*1.1,y1-13.4,z+1.5)],m,.1,key='lv')
    for i,m in enumerate((wy,wb,wo)): wire([(x0+9.6,y0+6.4+i*.4,z+1.4),(x0+11,y0+5+i*.6,z+2.2),(x1-6.6+i*2.5,y0+10.4,z+2.6),(x1-6.6+i*2.5,y0+9.2,z+2.6)],m,.1,key='lv2')
    face_at('warnv',(x1-4.2,y1-14.9,z+.12),(0,0,1),5.4)
    emt([(L-3,F+1.5,79.2),(129.4,F+1.5,79.2),(129.4,y0+.4,78)],.62,2,(),90)
    # cable of the thermostat or the controller: it comes up along the wall and feeds the lower side of the terminals
    sh=mat('sheath','#7a5a3c',.6); wire([(CAB+1.7,F+1.2,80),(CAB+1.7,y0-6,80),(CAB+2.6,y0-2,79),(x0+6.3,y0-.8,z+3.4),(x0+6.3,y0+1.6,z+2.6),(x0+6.3,y0+5,z+2.4)],sh,.34,key='sheath')
    for i,m in enumerate(cols): a=x0+1.4+i*1.27; wire([(x0+6.3,y0+4.8,z+2.4),(x0+6.3+(a-x0-6.3)*.55,y0+5.4,z+2.6),(a,y0+5.7,z+2.2),(a,y0+6.5,z+1.7)],m,.1,key='fld')
# ---------------------------------------------------------------- sensors
def sensors():
    P=Part('sat'); P.box(SUP[1]+.1,-14.4,40,SUP[1]+2.8,-11,43,lgray,.3,3); P.cyl(-12.7,41.5,SUP[1]-14,SUP[1]+.2,.2,shaftm,axis='x',seg=12); P.done() if 0 else None
    Q=Part('satp'); x,y=88,DECK-6; Q.box(103.6,1.8,72.1,106,4.8,74.4,lgray,.3,3); Q.cyl(104.8,3.3,58,72.2,.22,shaftm,seg=12); Q.done(); SPOT['sat']=(104.8,3.3,74.5)
    S_=Part('smk'); S_.box(33.2,-25.6,48,35.2,-19.6,60,white,.3,3) if 0 else S_.box(10,-28.8,RET[3]+.1,17,-24.2,RET[3]+2.6,white,.4,3); S_.cyl(13.5,-26.5,RET[3]+2.5,RET[3]+3.2,1.1,mgray,seg=24); S_.done(); SPOT['smk']=(13.5,-26.5,RET[3]+3.3)
    wire([(12,60,30),(12,60,40)],cwire,.1,key='na') if 0 else None
    M=Part('mat'); M.done(); wire([(FIL-3,74,14),(FIL-3,72,40),(FIL-3,74,66),(FIL-3,68,70),(FIL-3,64,40),(FIL-3,62,14),(FIL-3,56,12),(FIL-3,54,40),(FIL-3,54,66),(FIL-3,46,70),(FIL-3,44,40),(FIL-3,42,16)],cop,.12,key='mat'); H=Part('math'); H.box(FIL-4.4,75,68,FIL-1.8,78.6,72,lgray,.3,3); H.done(); SPOT['mat']=(FIL-3.1,76.8,72.1)
# ---------------------------------------------------------------- outside on the roof: gas, disconnect, drain
def outside():
    gx=BX+7.8; y=5.2; z=90; gy=HY[0]-.2; tube([(gx,gy,z),(gx,y,z)],gasp,.66,1); P=Part('tee'); P.cyl(0,0,-1.1,1.1,.95,gasp,axis='x',seg=20); P.cyl(0,0,-.95,.95,.95,gasp,axis='z',seg=20); place(P,(gx,gy,z),(0,1,0)); P=Part('cap'); P.cyl(gx,z,y-1.4,y+.4,.95,gasp,axis='y',seg=8,smooth=False); P.done()
    ty=11.4; P=Part('tee2'); P.cyl(gx,z,ty-1,ty+1,.95,gasp,axis='y',seg=20); P.cyl(ty,z,gx,gx+1.3,.95,gasp,axis='x',seg=20); P.done(); tube([(gx,ty,z),(178,ty,z),(178,4.4,z),(RX1+40,4.4,z)],gasp,.66,1.6); union((gx+6,ty,z),(1,0,0),.62,iron); ball_valve((gx+13,ty,z),(1,0,0),.66,(0,1,0),hyel,PASS!='gasshut'); SPOT['gascock']=(gx+13,ty,z+1); ball_valve((171.4,ty,z),(1,0,0),.66,(0,1,0),hyel,True)
    R=Part('reg'); rx=164; R.cyl(rx,z,ty+1.2,ty+2,2.5,mat('regm','#8d959a',.4,.6),axis='y',seg=36); turned(R,[(2.5,ty+2),(1.7,ty+3),(1,ty+3.4),(1,ty+5.2),(.1,ty+5.4)],mat('regm','#8d959a'),'y',rx,z,36); R.cyl(ty,z,rx-2,rx+2,1.25,mat('regm','#8d959a'),axis='x',seg=24); R.done(); label('gasl',(150,ty,z),(1,0,0),.66,9,(0,.2,1)); label('gasl',(206,4.4,z),(1,0,0),.66,9,(0,.2,1))
    for x in (147,196,224): P=Part('blk'); h=ty if x<170 else 4.4; P.box(x-3,.05,z-4.5,x+3,2.6 if h>5 else 2.4,z+4.5,rubb,.3); P.box(x-.8,2.4,z-4,x+.8,3.4,z+4,galvp,.05); [P.cyl(x,z+a,2.4,h+1.2,.2,galvp,axis='y',seg=8) for a in (-1.3,1.3)] if h>5 else None; P.box(x-.7,h-1.1 if h>5 else 3.3,z-1.9,x+.7,h-.7 if h>5 else 3.7,z+1.9,galvp,.05) if h>5 else None; turned(P,[(.7,x-.4),(1,x-.4),(1,x+.4),(.7,x+.4)],galvp,'x',h,z,24); P.done()
    # disconnect and outlet on a frame of strut
    for x in (184,206): strut((x,1.2,72),(x,58,72),1.6); P=Part('sb'); P.box(x-5,0,64,x+5,1.2,80,rubb,.3); P.box(x-2.4,1.1,70,x+2.4,1.5,74,galvp,.05); P.done()
    for y_ in (30,54): strut((182,y_,73.6),(208,y_,73.6),1.6)
    P=Part('disc'); P.box(187,28,74.4,198,52,79.6,grayb,.4,3); P.box(187.3,28.3,79.5,197.7,51.7,80.4,grayb,.3,3); P.box(198,38,76,199.4,41.4,78.4,black,.1); P.box(198.8,39.4,76.4,200,48,78,red,.3,3); P.done(); face_at('disc',(192.5,42,80.5),(0,0,1),8); SPOT['disc']=(192.5,46,80.6)
    P=Part('gfci'); P.box(201.4,40,74.4,205.4,46,76.8,galvp,.2); P.box(200.9,39.6,76.6,205.9,46.4,79.4,clear,.4,3); P.done(); face_at('gfci',(203.4,43,76.95),(0,0,1),2.7)
    whip([(192.5,28,77),(192.5,19,77),(186,9.5,76),(177,10.5,74.5),(172,17.2,74),(L+.6,17.2,74)],.85,lqt); P=Part('hub'); P.cyl(17.2,74,L-.1,L+.5,1.5,galvp,axis='x',seg=8,smooth=False); P.cyl(17.2,74,L+.5,L+2.2,1.15,galvp,axis='x',seg=24); P.done(); emt([(190,28,76.4),(190,.3,76.4)],.7,None,(),50); emt([(203.4,40,75.6),(203.4,.3,75.6)],.5,None,(),50)
    # condensate: trap outside, open vent, pipe to the roof drain
    dx=51; zz=88.4; tube([(dx,F+1.8,D-3),(dx,F+1.8,zz)],cop,.45,1); tube([(dx,F+1.8,zz),(dx+4,F+1.8,zz),(dx+4,14,zz),(dx+7,14,zz),(dx+7,18.4,zz),(dx+12,18.4,zz),(dx+12,3,zz),(dx+12,3,RZ1+3)],cop,.45,.9); P=Part('dcl'); P.cyl(dx,F+1.8,zz,zz+1.2,.6,cop,seg=16); P.cyl(dx+7,zz,18.4,20.2,.45,cop,axis='y',seg=14); P.done(); SPOT['trap']=(dx+5.5,14,zz)
    P=Part('pad'); P.box(20,0,87,46,.4,RZ1-.2,mat('walk','#b9bcb8',.9,bump=.6,bscale=60),.1); P.done()
# ---------------------------------------------------------------- panels: as the unit stands on the roof
def closed():
    z=D
    def panel(x0,x1,y0=F+.4,y1=U-1.8,h=0):
        P=Part('pan'); P.box(x0+.15,y0,z,x1-.15,y1,z+.7,skin,.25,2); w=x1-x0
        if w>12: P.box(x0+1.6,y0+1.6,z+.6,x1-1.6,y1-1.6,z+.95,skin,.3,2)
        if h:
            hx=x1-3 if h>0 else x0+3
            for y in ((y0+(y1-y0)*.25),(y0+(y1-y0)*.75)): P.box(hx-1,y-2,z+.8,hx+1,y+2,z+1.5,black,.3,3); P.box(hx-.5,y-1.6,z+1.4,hx+.5,y+1.6,z+2,black,.2,2)
        P.done(); screws([(x,y,z+.72) for x in (x0+.8,x1-.8) for y in (y0+.8,(y0+y1)/2,y1-.8)],.3)
    panel(0,DIV-2.6,h=1); panel(DIV-2.6,DIV+.4); panel(DIV+.4,60,h=1); panel(60,CAB); panel(CAB,CON,F+.4,48,1); panel(CAB,CON,48,U-1.8,1); panel(CON,L,F+.4,U-1.8,1)
    H=Part('flue'); hx=CAB+4.6; H.box(hx-3.4,33.4,z+.9,hx+3.4,40.2,z+4.8,stain,.4,3); H.box(hx-2.8,32.8,z+1.4,hx+2.8,33.6,z+4.4,dark,0); H.done()
    B=Part('bair'); [rbox(B,CAB+12,27+i*1.5,z+1.1,7,.9,.12,skin2,35,'x',0) for i in range(3)]; B.done()
    face_at('rtu',(84,70,z+1.05),(0,0,1),22); face_at('warnv',(CAB+11,57.6,z+1.05),(0,0,1),6.4); face_at('flow',(18,46,z+1.05),(0,0,1),7)
# ---------------------------------------------------------------- build
if on('roof'): roof(); curb(); ducts(); room()
if on('unit'):
    cabinet(); hood(); filters(); evaporator(); condenser(); piping(); blower(); motor(); heat(); controls(); sensors(); outside(); sheaves(PASS=='nobelt'); economizer(OA)
    if PASS!='nowheel': wheel(float(args.get('wheel',0)))
    for z in (22,62): prop(z,float(args.get('prop',20)))
    for z in (22,62): grille(z)
if CLOSED: closed()
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.8))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-90,340,400),(90,40,50),170,float(args.get('key',7800)),'#fff6ea'); area((420,160,380),(120,40,40),190,float(args.get('fill',4200)),'#f1f6fb'); area((110,20,420),(100,30,40),260,float(args.get('front',4300)),sy=190)
def inner(p,t,sx,sy,e): q=area(p,t,sx,e*float(args.get('ins',1)),'#ffffff',sy); q.visible_camera=False; q.visible_glossy=False
inner((85,-72,170),(85,-72,30),260,40,420)
if not CLOSED:
    # soft light from the front into every section, where the panels were taken off
    for a,b,y0,y1,e in ((2,DIV-2,F,U-3,110),(DIV,CAB-1,DECK,U-3,150),(HXL,CAB-1,F,DECK-1,95),(CAB+1,CON-1,F,52,60),(CAB+1,CON-1,52,U-3,42),(CON+1,L-8,F,U-4,150)): inner(((a+b)/2,(y0+y1)/2+6,D+16),((a+b)/2,(y0+y1)/2,40),(b-a)*.8,(y1-y0)*.8,e)
    inner((-14,58,100),(-9,55,40),18,30,210); inner((19,6,92),(19,4,40),26,8,26); inner((88,6,92),(88,4,40),34,8,30)
YAW,PITCH=float(args.get('yaw',20)),float(args.get('pitch',11)); DIST=900; TX_,TY_,TZ_=float(args.get('cx',84)),float(args.get('cy',11)),50
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=rad(YAW),rad(PITCH)
o.location=v(TX_+DIST*math.sin(a)*math.cos(b),TY_+DIST*math.sin(b),TZ_+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX_,TY_,TZ_)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',490)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',282)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=7; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
box8=lambda x0,y0,z0,x1,y1,z1:[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
AREAS={'eco':box8(-11,20,8,34,80,83),'wheel':box8(FX_-10,FY_-10,40,FX_+10,FY_+10,66),'fans':box8(133,73,5,167,86.5,79),'belt':box8(60,DECK-.4,60,96,70,82),'filter':box8(FIL-1,F+.6,1,FIL+3,U-1,D-1),'lint':box8(L-8,F+1,1,L-.6,U-1.4,D-1),'cock':box8(BX+15,8.6,84,BX+27,14,97)}
def rect(n):
    q=[proj(p) for p in AREAS[n]]; k=PX/FW; f,g=(lambda t:math.floor(t*k)/k),(lambda t:math.ceil(t*k)/k); return [f(min(a[0] for a in q)-1),f(min(a[1] for a in q)-1),g(max(a[0] for a in q)+1),g(max(a[1] for a in q)+1)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def camera():
    import numpy as np
    A=[]
    for p in [(x,y,z) for x in (-30,90,220) for y in (-60,10,80) for z in (0,40,90)]: q=w2c(sc,o,v(*p)); X,Y=q.x*FW,(1-q.y)*FH; h=[*p,1]; A.append([*h,0,0,0,0,*[-X*k for k in h]]); A.append([0,0,0,0,*h,*[-Y*k for k in h]])
    _,_,V=np.linalg.svd(np.array(A)); M=V[-1].reshape(3,4); return (M/M[2,3]).tolist()
json.dump({'M':camera(),'spot3':SPOT,'areas':{n:rect(n) for n in AREAS},'frame':[FW,FH]},open(HERE+'out/scene.json','w'))
if 'area' in args: args['crop']=','.join(map(str,rect(args['area'])))
if 'crop' in args: border([float(k) for k in args['crop'].split(',')])
def drop(*names): [bpy.data.objects.remove(q,do_unlink=True) for q in list(bpy.data.objects) if q.name.split('.')[0] in names]
if 'seq' in args:
    n=args['seq']; border(rect(n)); N={'eco':13,'wheel':8,'fans':8}[n]
    for i in range(N):
        if n=='eco': drop('eco','flap','ecact','w_wkeca'); CURVES.pop(('wk',.24,'eca'),None); economizer(i/(N-1))
        elif n=='wheel': drop('wheel'); wheel(-i*10/8)
        else: drop('prop'); [prop(z,i*90/8) for z in (22,62)]
        r.filepath=HERE+f'seq/{n}{i:02d}.png'; bpy.ops.render.render(write_still=True); print('DONE',n,i,flush=True)
    sys.exit(0)
import time; t=time.time(); r.filepath=os.path.join(HERE,OUT); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')

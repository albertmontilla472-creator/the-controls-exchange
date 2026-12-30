# Four-pipe fan coil unit above the lowered ceiling of a hotel room, at one scale: 6.4 units are one inch. Own design; dimensions follow common 400 cfm units, no product is copied.
# fcu.py pass=base|closed|dirty|lamp|sun|nowheel px=.. spp=.. out=..      fcu.py seq=wheel      areas and the camera go to out/scene.json
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import kit; from kit import *; from parts import *
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png'); sc=bpy.context.scene
random.seed(7); CLOSED=PASS=='closed'; SPOT={}; rad=math.radians
# ---------------------------------------------------------------- materials
galv=mat('galv','#bcc3c7',.36,.85,bump=.06,bscale=26); galv2=mat('galv2','#a2aaaf',.4,.8,bump=.05,bscale=26); skin=mat('skin','#c3cacd',.38,.75,bump=.05,bscale=30); steel=mat('steel','#b4babf',.28,1); alu=mat('alu','#d6dadc',.32,.9); dark=mat('dark','#0b0c0d',.8); black=mat('black','#1a1c1e',.5)
liner=mat('liner','#868d92',.95,bump=.4,bscale=200); wool=mat('wool','#e2cf8e',.95,bump=.9,bscale=70); fsk=mat('fsk','#c9cdd0',.36,.8,bump=.45,bscale=16); foilt=mat('foilt','#dfe2e4',.25,.9); housing=mat('housing','#b3babe',.38,.8,bump=.06,bscale=24); wheelm=mat('wheelm','#c9d0d3',.4,.5); shaftm=mat('shaftm','#a9b0b4',.3,1); angle=mat('angle','#8e969b',.4,.8)
finh=mat('finh','#d3d7d9',.34,.8); finc=mat('finc','#cfd6da',.34,.8); white=mat('white','#eceeed',.4); lgray=mat('lgray','#d6dadc',.42); mgray=mat('mgray','#8d959b',.5); slate=mat('slate','#59636c',.45); red=mat('red','#c22a22',.4); yellow=mat('yellow','#eec32b',.45); green=mat('green','#2f8f55',.5); grayt=mat('grayt','#6d757c',.5); motorm=mat('motorm','#2d3236',.45,.3,bump=.05,bscale=200)
conc=mat('conc','#b9b5ad',.95,bump=.5,bscale=50); stone=mat('stone','#99948a',.95,bump=.4,bscale=60); rebar=mat('rebar','#7a5a43',.7,.4)
gypw=mat('gypw','#f0efea',.92,bump=.05,bscale=200); gypc=mat('gypc','#e6dfcf',.95,bump=.3,bscale=120); paper=mat('paper','#c7b79a',.9); wallp=mat('wallp','#d9dcd6',.92,bump=.05,bscale=200); wallu=mat('wallu','#d6d8d5',.95,bump=.1,bscale=90); stud=mat('stud','#9fa7ac',.4,.8)
panp=mat('panp','#d3d9dc',.6,.15); medc=mat('medc','#e9ebe8',.95,bump=.4,bscale=260); medd=mat('medd','#6f6352',1,bump=1,bscale=120); card=mat('card','#cbbf9f',.9); dust=mat('dust','#8a7d6a',1,bump=1,bscale=60)
lamp=mat('lamp','#fffaf0',.4,emit=2.2); glass=mat('glass','#ffffff',.05,alpha=.1); plastic=mat('plastic','#1c2024',.4); wood=mat('wood','#94765a',.5,bump=.08,bscale=20); woodd=mat('woodd','#7c6047',.55,bump=.06,bscale=20); shade=mat('shade','#f3ead6',.9,emit=0 if PASS!='lamp' else 1.9); lampm=mat('lampm','#8f7a4c',.3,.9); cloth=mat('cloth','#8fa3ad',.95,bump=.3,bscale=160); clothd=mat('clothd','#6f8590',.95,bump=.3,bscale=160)
cgray=mat('cgray','#8d9399',.55); cpur=mat('cpur','#5b4a86',.5); cwht=mat('cwht','#e4e6e7',.5); cblk=mat('cblk','#202326',.5); cblu=mat('cblu','#2c6fb5',.5); cred=mat('cred','#b9352b',.5)
def rbox(P,cx,cy,cz,sx,sy,sz,m,ang=0,axis='z',bev=.1,about=None):
    old=set(P.bm.verts); P.box(cx-sx/2,cy-sy/2,cz-sz/2,cx+sx/2,cy+sy/2,cz+sz/2,m,bev,1); new=[q for q in P.bm.verts if q not in old]
    if ang: a={'x':'X','y':'Z','z':'Y'}[axis]; sg=-1 if axis=='z' else 1; bmesh.ops.rotate(P.bm,cent=v(*(about or (cx,cy,cz))),matrix=Matrix.Rotation(rad(ang)*sg,3,a),verts=new)
def turned(P,pts,m,axis,c1,c2,seg=64,smooth=True):
    """pts: (r,t); turned around a line along x (c1=y, c2=z), y (c1=x, c2=z) or z (c1=x, c2=y)"""
    put={'x':lambda t,a,b:v(t,c1+a,c2+b),'y':lambda t,a,b:v(c1+a,t,c2+b),'z':lambda t,a,b:v(c1+a,c2+b,t)}[axis]; R=[[P.bm.verts.new(put(t,r*math.cos(math.tau*i/seg),r*math.sin(math.tau*i/seg))) for i in range(seg)] for r,t in pts]
    f=[P.bm.faces.new((a[i],a[(i+1)%seg],b[(i+1)%seg],b[i])) for a,b in zip(R,R[1:]) for i in range(seg)]; P._finish(f,m,smooth); bmesh.ops.recalc_face_normals(P.bm,faces=f)
def rod(P,a,b,r,m,seg=10):
    a,b=Vector(a),Vector(b); d=(b-a).normalized(); u=d.orthogonal().normalized(); w=d.cross(u); R=[[P.bm.verts.new(v(*(q+(u*math.cos(math.tau*i/seg)+w*math.sin(math.tau*i/seg))*r))) for i in range(seg)] for q in (a,b)]; f=[P.bm.faces.new((R[0][i],R[0][(i+1)%seg],R[1][(i+1)%seg],R[1][i])) for i in range(seg)]+[P.bm.faces.new(R[0]),P.bm.faces.new(R[1])]; P._finish(f,m,True); bmesh.ops.recalc_face_normals(P.bm,faces=f)
def screw(x,y,z,r=.9,axis='z'): P=Part('sc'); P.cyl(*((x,y,z,z+.7) if axis=='z' else (y,z,x,x+.7)),r,steel,axis=axis,seg=6,smooth=False); P.done()
# ---------------------------------------------------------------- measures
D=262; DECK=214; TOP=250; FLOOR=-540; SX=606; X1=930                                                # front plane of the cut, slab, face of the lowered ceiling, end of the picture
UX0,UX1,UY0,UY1,UZ0,UZ1=26,374,58,148,40,210; RACK=150; FANX=286; ZF=230                            # the unit; filter rack; fan plate; plane of the pipes
PX0,PX1,PY0,PY1=288,556,34,54; EX0,EX1,EY0,EY1,EZ0,EZ1=34,98,70,134,UZ1,UZ1+34
FX_,FY_,FZ0,FZ1=232,101,112,176; RI,WR=22,26
Y={'chws':70,'hws':88,'hwr':112,'chwr':136}; XV={'chwr':468,'hwr':494,'hws':518,'chws':542}; YH={'chwr':161,'hwr':174,'hws':187,'chws':200}; r=2.8
# ---------------------------------------------------------------- building
def building():
    P=Part('slab'); P.box(-60,DECK,-7,X1+40,TOP,D,conc,0); P.done(); P=Part('peb')
    for i in range(170): x=random.uniform(-16,X1); y=random.uniform(DECK+3,TOP-3); q=random.uniform(.6,2); P.box(x,y,D-.2,x+q*1.5,y+q,D+.12,stone,.3,1)
    for x in range(30,X1,96): P.cyl(x,DECK+9,D-1,D+.3,2.2,rebar,seg=16)
    P.done(); P=Part('sclg'); P.box(SX+4,DECK-1,0,X1+40,DECK-.2,D,gypw,0); P.done()                 # smooth painted slab over the room
    P=Part('bwall'); wx0,wx1,wy0,wy1=690,870,FLOOR,152
    P.box(-20,FLOOR,-8,wx0,5,0,wallp,0); P.box(-20,5,-8,SX,DECK,0,wallu,0); P.box(SX,5,-8,wx0,DECK,0,wallp,0); P.box(wx1,FLOOR,-8,X1+40,DECK,0,wallp,0); P.box(wx0,wy1,-8,wx1,DECK,0,wallp,0); P.done(); W=Part('win')
    for a in ((wx0-3,wy1-1,wx1+3,wy1+4),(wx0-3,wy0,wx0+1,wy1+4),(wx1-1,wy0,wx1+3,wy1+4)): W.box(a[0],a[1],-.4,a[2],a[3],1.6,white,.4)
    for a in ((wx0,wy1-4,wx1,wy1),(wx0,wy0,wx0+4,wy1),(wx1-4,wy0,wx1,wy1),(778,wy0,782,wy1)): W.box(a[0],a[1],-6.4,a[2],a[3],-1.6,alu,.3)
    W.done(); g=Part('gls'); g.box(wx0+3,wy0,-4.4,wx1-3,wy1-3,-4,glass,0); g=g.done(); g.visible_shadow=False
    s=decal('sky',600,-330,-70,720); s.visible_shadow=False; m=MATS['img_sky'].node_tree; b=next(n for n in m.nodes if n.type=='BSDF_PRINCIPLED'); t=next(n for n in m.nodes if n.type=='TEX_IMAGE'); m.links.new(t.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.9; b.inputs['Base Color'].default_value=(0,0,0,1)
    # curtain rail with two curtains
    C=Part('rail'); C.cyl(168,13,wx0-34,wx1+30,1.7,lampm,axis='x',seg=16); [C.cyl(168,13,*q,3,lampm,axis='x',seg=18) for q in ((wx0-37,wx0-33),(wx1+29,wx1+33))]; C.done()
    for a,b,k in ((wx0-28,wx0+16,1),(wx1-14,wx1+26,2)):
        Q=Part('curt'); n=88; A=[];B=[]
        for i in range(n+1): u=i/n; x=a+(b-a)*u; z=13+5.2*math.sin(u*math.tau*5.5+k)+1.2*math.sin(u*31); A.append(Q.bm.verts.new(v(x,166,13+.55*(z-13)))); B.append(Q.bm.verts.new(v(x,FLOOR,z)))
        f=[Q.bm.faces.new((A[i],A[i+1],B[i+1],B[i])) for i in range(n)]; Q._finish(f,cloth,True); Q.done()
    # corridor wall in section: boards on steel studs, up to the slab
    P=Part('part'); P.box(-20,FLOOR,0,-16,DECK,D,gypc,0); P.box(-4,FLOOR,0,0,5,D,wallp,0); P.box(-4,5,0,0,DECK,D,gypc,0); P.box(-16,DECK-5,0,-4,DECK,D,stud,0)
    for a in ((-16,-15),(-5,-4)): P.box(a[0],FLOOR,D-9,a[1],DECK-1,D-.6,stud,0)
    P.box(-16,FLOOR,D-9.6,-4,DECK-1,D-9,stud,0); P.box(-16.4,FLOOR,0,-3.6,DECK-5,D-10,wool,0); P.done()
GX0,GX1,GZ0,GZ1=30,146,52,198; SZ0,SZ1,SY0,SY1=52,198,70,140
def soffit():
    """Lowered ceiling: gypsum board on a light steel frame; opening for the return grille below, for the supply grille in the face"""
    P=Part('sof')
    for a in ((0,0,GX0,D),(GX1,0,SX,D),(GX0,0,GX1,GZ0),(GX0,GZ1,GX1,D)): P.box(a[0],0,a[1],a[2],4,a[3],gypw,0)
    for a in ((0,D-.2,SX,D+.1),): P.box(0,.4,D-.2,SX,3.6,D+.1,gypc,0)
    for a in ((4,SY0-2,0,D),(SY1+2,DECK,0,D),(SY0-2,SY1+2,0,SZ0-2),(SY0-2,SY1+2,SZ1+2,D)): P.box(SX,a[0],a[2],SX+4,a[1],a[3],gypw,0)
    P.box(SX,0,0,SX+4,4,D,gypw,0); P.box(SX+.4,4,D-.2,SX+3.6,DECK,D+.1,gypc,0); P.done(); F=Part('frame')
    for x in (156,252,348,444,540): F.box(x,4,0,x+1,12,D-3,stud,0); F.box(x,4,0,x+8,4.8,D-3,stud,0)
    F.box(0,4,D-9,SX,5,D-1,stud,0); F.box(0,4,D-1.8,SX,12,D-1,stud,0); F.box(SX-1,4,D-10,SX,DECK,D-1,stud,0); F.box(SX-9,4,D-2,SX,DECK,D-1,stud,0); F.box(SX-9,DECK-1,2,SX,DECK,D-2,stud,0); F.done()
    # corner bead
    P=Part('bead'); P.box(SX+3.4,-.5,0,SX+4.5,3,D,white,.3); P.done()
    # return grille: hinged frame with straight blades
    G=Part('rgr')
    for a in ((GX0-5,GZ0-5,GX1+5,GZ0+2),(GX0-5,GZ1-2,GX1+5,GZ1+5),(GX0-5,GZ0,GX0+2,GZ1),(GX1-2,GZ0,GX1+5,GZ1)): G.box(a[0],-1.8,a[1],a[2],.4,a[3],white,.5)
    n=23
    for i in range(n): x=GX0+5+i*(GX1-GX0-10)/(n-1); rbox(G,x,2,(GZ0+GZ1)/2,.7,6.4,GZ1-GZ0-4,dust if PASS=='dirty' else white,28,'z',0)
    G.done(); G=Part('rg2'); [G.box(GX0+2,-.6,z-.8,GX1-2,.6,z+.8,white,0) for z in (100,150)]; G.done()
    # supply grille in the face, blades that can be turned
    G=Part('sgr'); x=SX+4
    for a in ((SY0-6,SZ0-6,SY0+1,SZ1+6),(SY1-1,SZ0-6,SY1+6,SZ1+6),(SY0,SZ0-6,SY1,SZ0+1),(SY0,SZ1-1,SY1,SZ1+6)): G.box(x,a[0],a[1],x+2,a[2],a[3],white,.5)
    for i in range(9): rbox(G,x-2,SY0+4.4+i*7.7,(SZ0+SZ1)/2,7.4,.8,SZ1-SZ0-2,white,-9,'z',0)
    for i in range(18): G.box(x-13,SY0,SZ0+5+i*8.1,x-7,SY1,SZ0+5.7+i*8.1,white,0)
    G.done()
# ---------------------------------------------------------------- the unit
def casing():
    x0,x1,y0,y1,z0,z1=UX0,UX1,UY0,UY1,UZ0,UZ1; t=4.4; P=Part('case'); dx0,dx1=GX0+3,GX1-3
    P.box(x0,y1-.8,z0,x1,y1,z1,skin,0); P.box(x0,y0,z0,x1,y1,z0+.8,skin,0); P.box(x0,y0,z0,x0+.8,y1,z1,skin,0); P.box(dx1,y0,z0,FANX,y0+.8,z1,skin,0); P.box(x0,y0,z0,dx0,y0+.8,z1,skin,0); P.box(dx0,y0,z0,dx1,y0+.8,52,skin,0)
    L=Part('line'); L.box(x0+1,y1-t,z0+1,x1-1,y1-.9,z1-1,liner,0); L.box(x0+1,y0+1,z0+.9,x1-1,y1-t,z0+t,liner,0); L.box(x0+1,y0+1,z0+t,x0+t,y1-t,z1-1,liner,0); L.box(dx1,y0+.9,z0+t,FANX,y0+t,z1-1,liner,0); L.done()
    for x in (x0+1.5,RACK-2,RACK+16.5,FANX+1,x1-1.5): P.box(x-1.5,y1-6,z1-1,x+1.5,y1,z1+.3,skin,0); P.box(x-1.5,y0,z1-1,x+1.5,y0+5,z1+.3,skin,0)
    P.box(x0,y1-4,z1-.6,x1,y1+.4,z1+.4,skin,.1); P.box(dx1,y0-.4,z1-.6,FANX+2,y0+4,z1+.4,skin,.1)
    for x in (RACK-3.5,RACK+15.5,FANX): P.box(x,y0+4,z1-1,x+3,y1-4,z1+.3,skin,0)
    P.box(x0,y0,z1-.6,x0+3,y1,z1+.4,skin,0); P.done()
    if CLOSED:
        for a,b in ((x0+3.4,RACK-3.8),(RACK+18.8,FANX-.3),(FANX+3.4,x1-.4)): Q=Part('pan1'); Q.box(a,y0+.4,z1,b,y1-.4,z1+1.3,skin,.4); Q.done(); [screw(x,y,z1+1.3,1.1) for x in (a+4,b-4) for y in ((y0+5,y1-5) if a>EX1 or b>EX1+20 else (y1-4,))]
        Q=Part('rdoor'); Q.box(RACK-.5,y0+.4,z1,RACK+15.6,y1-.4,z1+1.3,skin,.4); Q.box(RACK+5.4,y0+34,z1+1.3,RACK+9.6,y0+56,z1+3.4,blk,.9,3); Q.done(); face_at('plate',(230,122,z1+1.5),(0,0,1),50); face_at('warnf',(230,88,z1+1.5),(0,0,1),28)
    # duct between the opening and the return grille
    q=Part('rdrop'); [q.box(*a,galv,0) for a in ((dx0,4,52,dx0+.8,y0,198),(dx1-.8,4,52,dx1,y0,198),(dx0,4,52,dx1,y0,52.8))]
    if CLOSED: q.box(dx0,4,197.2,dx1,y0,198,galv,0)
    else: q.box(dx0,4,197.2,dx1,8,198,galv,0)
    q.box(dx0-3,y0-4,197,dx1+3,y0-.4,199,galv2,.1); q.done()
    for x in (x0+12,x1-14):                                                                      # hanging brackets with rubber, rods
        for z in (z0+9,z1-9): P=Part('hb'); P.box(x-7,y1,z-5,x+7,y1+1.2,z+5,galvp,.2); P.cyl(x,z,y1+1.2,y1+6,4,rub,axis='y',seg=22); P.cyl(x,z,y1+6,y1+7,4.6,galvp,axis='y',seg=22); P.cyl(x,z,y1,DECK,1.15,galvp,axis='y',seg=12); P.cyl(x,z,y1+7,y1+9.4,2.2,inox,axis='y',seg=6,smooth=False); P.cyl(x,z,DECK-4,DECK,2.6,galvp,axis='y',seg=16); P.done()
    # fresh air from the ventilator: small round duct through the corridor wall
    P=Part('oa'); turned(P,[(17,-60),(17,x0-1)],fsk,'x',112,92); turned(P,[(19,x0-3),(19,x0-1)],foilt,'x',112,92); P.done()
def filter_():
    x0,y0,y1,z0,z1=RACK,UY0+5,UY1-6,UZ0+6,UZ1-2; m=medd if PASS=='dirty' else medc; P=Part('filt'); P.box(x0,y0,z0,x0+12.8,y0+2.4,z1,card,.2); P.box(x0,y1-2.4,z0,x0+12.8,y1,z1,card,.2); P.box(x0,y0,z0,x0+12.8,y1,z0+2.4,card,.2); n=52; f=[]; A=[];B=[]
    for i in range(n+1): z=z0+2+(z1-z0-4)*i/n; x=x0+(1.6 if i%2 else 11); A.append(P.bm.verts.new(v(x,y0+2,z))); B.append(P.bm.verts.new(v(x,y1-2,z)))
    P._finish([P.bm.faces.new((A[i],A[i+1],B[i+1],B[i])) for i in range(n)],m); P.done()
    if not CLOSED: R=Part('frail'); R.box(x0-1.4,y0-1.6,UZ0+4,x0+14.2,y0-.2,UZ1-1,galv,0); R.box(x0-1.4,y1+.2,UZ0+4,x0+14.2,y1+1.4,UZ1-1,galv,0); R.done()
def blower():
    """Double inlet blower with forward curved wheel; the motor sits in the front inlet"""
    P=Part('blow'); n=60; arc=[]; a0,a1=16,-270
    for i in range(n+1): t=i/n; ph=rad(a0+(a1-a0)*t); q=29.4+12.4*t; arc.append((FX_+q*math.cos(ph),FY_+q*math.sin(ph),ph))
    lip,end=arc[0],arc[-1]; X=FANX
    for z in (FZ0,FZ1):
        I=[P.bm.verts.new(v(FX_+RI*math.cos(p),FY_+RI*math.sin(p),z)) for *_,p in arc]; O=[P.bm.verts.new(v(x,y,z)) for x,y,_ in arc]; f=[P.bm.faces.new((I[i],I[i+1],O[i+1],O[i])) for i in range(n)]
        m=8; inn=[P.bm.verts.new(v(FX_+RI*math.cos(rad(a0+(90-a0)*k/m)),FY_+RI*math.sin(rad(a0+(90-a0)*k/m)),z)) for k in range(m+1)]; f.append(P.bm.faces.new(inn+[P.bm.verts.new(v(x,y,z)) for x,y in ((end[0],end[1]),(X,end[1]),(X,lip[1]),(lip[0],lip[1]))])); P._finish(f,housing); bmesh.ops.recalc_face_normals(P.bm,faces=f)
    sheet=[(x,y) for x,y,_ in arc]+[(X,end[1])]; A=[P.bm.verts.new(v(x,y,FZ0)) for x,y in sheet]; B=[P.bm.verts.new(v(x,y,FZ1)) for x,y in sheet]; f=[P.bm.faces.new((A[i],A[i+1],B[i+1],B[i])) for i in range(len(sheet)-1)]; f.append(P.bm.faces.new([P.bm.verts.new(v(x,y,z)) for x,y,z in ((lip[0],lip[1],FZ0),(X,lip[1],FZ0),(X,lip[1],FZ1),(lip[0],lip[1],FZ1))])); P._finish(f,housing,True); P.done()
    for z in (FZ0,FZ1): wire([(x,y,z) for x,y in sheet[::3]]+[(X,end[1],z)],galv2,.7,key='fl'); wire([(lip[0],lip[1],z),((lip[0]+X)/2,lip[1],z),(X,lip[1],z)],galv2,.7,key='fl')
    I=Part('inl'); turned(I,[(RI+5.4,FZ1+.3),(RI+4.8,FZ1+1.2),(RI+2.6,FZ1+2.4),(RI+.6,FZ1+1.8),(RI-.8,FZ1-1.2),(RI-1.2,FZ1-5)],galv,'z',FX_,FY_,72); I.done()
    # plate that carries the fan
    d=Part('deck'); z0,z1,y0,y1=UZ0+1,UZ1-1,UY0+1,UY1-1; ya,yb=lip[1],end[1]; [d.box(X,*a,galv,0) for a in ((y0,z0,X+2,ya,z1),(yb,z0,X+2,y1,z1),(ya,z0,X+2,yb,FZ0),(ya,FZ1,X+2,yb,z1))]; d.done()
    # motor with its three arms and the belly band
    M=Part('mot'); z=FZ1; M.cyl(FX_,FY_,z-16,z+18,12.6,motorm,seg=44); M.cyl(FX_,FY_,z+17,z+20,11.6,motorm,seg=44); M.cyl(FX_,FY_,z+20,z+21.4,4.4,steel,seg=26); M.cyl(FX_,FY_,z+21,z+24,1.6,shaftm,seg=18); turned(M,[(12.7,z+3),(13.6,z+3),(13.6,z+9),(12.7,z+9)],galvp,'z',FX_,FY_,44)
    for i in range(20): a=rad(i*18); rbox(M,FX_+8.4*math.cos(a),FY_+8.4*math.sin(a),z+20.2,3.6,1,.5,dark,math.degrees(a),'z',0)
    for a in (90,210,330): t=rad(a); rod(M,(FX_+13*math.cos(t),FY_+13*math.sin(t),z+6),(FX_+(RI+4.4)*math.cos(t),FY_+(RI+4.4)*math.sin(t),z+3),1.1,angle); M.cyl(FX_+(RI+4.4)*math.cos(t),FY_+(RI+4.4)*math.sin(t),z+1,z+4.6,2,rub,seg=16)
    M.done(); SPOT['motor']=(FX_,FY_,z+21); SPOT['wheel']=(FX_,FY_,FZ1-3)
    w=Part('mcon'); w.box(FX_-5,FY_-17,z+9,FX_+5,FY_-11.6,z+17,white,.6,2); w.done()
    for i,m in enumerate((cblk,cwht,cred,cblu)): wire([(FX_-3+i*2,FY_-17,z+13),(FX_-6+i*1.6,FY_-29,z+18),(200+i,66+i*.6,z+24),(172,65+i*.8,UZ1-6),(140,66+i*.8,UZ1-7),(112,72+i*1.2,UZ1-4),(EX1-2,80+i*1.6,UZ1+4)],m,.62,key='mw%d'%i)
def wheel(turn_):
    W=Part('wheel'); n=40; z0,z1=FZ0+4,FZ1-4; turned(W,[(WR-.4,z1-.4),(WR-.4,z1+.8),(WR-3.6,z1+.8),(WR-3.6,z1-.4)],wheelm,'z',FX_,FY_,72); zc=(z0+z1)/2; turned(W,[(.8,zc+1),(WR-.4,zc+1),(WR-.4,zc),(.8,zc)],wheelm,'z',FX_,FY_,64)
    for i in range(n):
        a=rad(turn_)+i*math.tau/n; q=[]
        for t in range(5): u=t/4; R=WR-6.6+6.4*u; b=a-.2*u*u; q.append((FX_+R*math.cos(b),FY_+R*math.sin(b)))
        A=[W.bm.verts.new(v(x,y,z0)) for x,y in q]; B=[W.bm.verts.new(v(x,y,z1)) for x,y in q]; W._finish([W.bm.faces.new((A[j],A[j+1],B[j+1],B[j])) for j in range(4)],wheelm,True)
    W.done()
def coil(x0,x1,rows,y0,y1,name,m,first=0):
    """Fins, end plate and return bends; the tube ends of the first and the last row stay open for the headers"""
    z0,z1=UZ0+8,UZ1-14; F=Part('fins'); n=96; st=(z1-z0)/n
    for i in range(n): F.box(x0,y0,z0+i*st+.3,x1,y1,z0+i*st+.7,m,0)
    F.done(); C=Part('kend'); zt=UZ1-7; C.box(x0-2.4,y0-3,zt-1,x1+2.4,y1+3,zt,galv,.1); C.box(x0-2.4,y0-3,z0-1,x1+2.4,y1+3,z0,galv,.1); C.box(x0-2.4,y1,z0,x1+2.4,y1+3,zt,galv,0); C.box(x0-2.4,y0-3,z0,x1+2.4,y0,zt,galv,0); C.done()
    U=Part('ub'); R=1.6; q=[[] for _ in range(rows)]; w=(x1-x0)/rows; ty=8
    for k in range(rows):
        cx=x0+(k+.5)*w
        for i in range(12):
            cy=y0+4.6+i*ty+(4 if k%2 else 0)
            if cy<y1-2: U.cyl(cx,cy,zt-1,zt+1.2,R*1.2,cop,seg=18); q[k].append((cx,cy))
    U.done()
    for k in range(rows):
        for i in range(1,len(q[k])-1,2): (ax,ay),(bx,by)=q[k][i],q[k][i+1]; wire([(ax,ay,zt+1),(ax,ay+.3,zt+3.6),((ax+bx)/2,(ay+by)/2,zt+6),(bx,by-.3,zt+3.6),(bx,by,zt+1)],cop,R,key='u')
    return q,zt
def headers(q,zt,ys,yr):
    """supply header on the side where the air leaves, return header where it comes in"""
    H=Part('hdr'); xr,xs=q[0][0][0],q[-1][0][0]; zh=zt+10
    for x in (xr,xs): H.cyl(x,zh,66,140,2.7,cop,axis='y',seg=28); [H.cyl(x,zh,y,y+.6,2.3,sold,axis='y',seg=24) for y in (65.4,140)]
    H.done()
    for k in (0,-1):
        for i,(cx,cy) in enumerate(q[k]):
            if i in (0,len(q[k])-1): wire([(cx,cy,zt),(cx,cy,zt+5),(cx,cy,zh)],cop,1.6,key='feed')
    P=Part('vent'); P.cyl(xr,zh,140,144,.9,brs,axis='y',seg=14); P.cyl(xr,zh,143,146,1.9,brs,axis='y',seg=8,smooth=False); P.cyl(xr,zh,146,147.6,1.2,brs,axis='y',seg=16); P.done(); return xr,xs,zh
def piping():
    qc,zt=coil(298,322,4,62,142,'cool',finc); qh,_=coil(342,354,2,62,142,'heat',finh); xr,xs,zh=headers(qc,zt,0,0); hr,hs,_=headers(qh,zt,0,0); SPOT['vent']=(hr,147,zh)
    if CLOSED:
        for a,b in ((292,328),(336,362)): Q=Part('hcov'); Q.box(a,61,UZ1-6,b,146,ZF-1,arma,3,4) if a==292 else None; Q.done() if a==292 else None
    start={'chws':xs,'hws':hs,'hwr':hr,'chwr':xr}; f=[]
    for k in ('chws','hws','hwr','chwr'):
        y,x0,xv,yh=Y[k],start[k],XV[k],YH[k]; cold=k[0]=='c'; tube([(x0,y,zh),(x0,y,ZF),(376,y,ZF)],cop,r,5); hose((374,y,ZF),(400,y,ZF),r,.9); union((407,y,ZF),(1,0,0),r); pt_plug((415,y+r*.8,ZF),(0,1,0),.8)
        yb={'chws':150,'hws':146,'hwr':150,'chwr':147}[k]; tube([(398,y,ZF),(xv,y,ZF),(xv,yb+4,ZF)],cop,r,8)
        lagged([(xv,yb,ZF),(xv,yh,ZF),(-60,yh,ZF)],r,2.9,jack,8,seams=60)
        label(k,(210 if cold else 132,yh,ZF),(1,0,0),r+3,30)
    label('chws',(300,YH['chws'],ZF),(1,0,0),r+3,30) if 0 else None
    ball_valve((XV['chws'],112,ZF),(0,1,0),r,(1,0,0) if 0 else (0,0,1)); ball_valve((XV['hws'],122,ZF),(0,1,0),r,(0,0,1)); ball_valve((XV['hwr'],134,ZF),(0,1,0),r,(0,0,1))
    strainer((446,Y['chws'],ZF),(-1,0,0),r,(0,-1,0)); strainer((486,Y['hws'],ZF),(-1,0,0),r,(0,-1,0)) if 0 else strainer((488,Y['hws'],ZF),(-1,0,0),r,(0,-1,0))
    # chilled water: two-way valve, balancing valve that also shuts off
    x,y=430,Y['chwr']; B=Part('v2'); hexa(B,-7.4,-4.4,4.6,brz); hexa(B,4.4,7.4,4.6,brz); B.cyl(0,0,-5,5,4.3,brz,axis='x',seg=28); B.cyl(0,0,-3,3,5.2,brz,axis='x',seg=28); place(B,(x,y,ZF)); actuator((x,y,ZF),'act','dialc'); balancer((452,y,ZF),(1,0,0),r*.95,(0,0,1))
    # hot water: three-way valve with its bypass
    x,y,yb=450,Y['hwr'],Y['hws']; B=Part('v3'); hexa(B,-7.4,-4.4,4.6,brz); hexa(B,4.4,7.4,4.6,brz); B.cyl(0,0,-5,5,4.3,brz,axis='x',seg=28); B.cyl(0,0,-3,3,5.2,brz,axis='x',seg=28); B.cyl(0,0,-8,-4,4.6,brz,axis='y',seg=6,smooth=False); B.cyl(0,0,-6,0,4.1,brz,axis='y',seg=24); place(B,(x,y,ZF)); actuator((x,y,ZF),'acth','dialh'); tube([(x,yb,ZF),(x,y-7,ZF)],cop,r); T_=Part('tee'); T_.cyl(0,0,-5.4,5.4,r*1.16,cop,axis='x',seg=28); T_.cyl(0,0,0,5.4,r*1.16,cop,axis='y',seg=28); place(T_,(x,yb,ZF)); balancer((474,y,ZF),(1,0,0),r*.95,(0,0,1))
    # strut from the slab with cushioned clamps
    for x in (14,176,410):
        strut((x,DECK,ZF-11),(x,YH['chwr']-12,ZF-11),7); P=Part('foot2'); P.box(x-9,DECK-1.6,ZF-19,x+9,DECK,ZF-3,galvp,.2); P.done()
        for y in YH.values():
            c=Part('clm'); R=r+3.1; c.cyl(x,y,0,1,.1,galvp) if 0 else None; turned(c,[(R,x-3),(R+1,x-3),(R+1,x+3),(R,x+3)],galvp,'x',y,ZF,36); c.box(x-3,y+R,ZF-2,x+3,y+R+3.4,ZF+2,galvp,.2); c.done()
    if CLOSED:                                                                                   # chilled water parts wrapped in black foam
        for a in ([(376,Y['chws'],ZF),(XV['chws'],Y['chws'],ZF),(XV['chws'],103,ZF)],[(XV['chws'],121,ZF),(XV['chws'],152,ZF)],[(xs,Y['chws'],zh),(xs,Y['chws'],ZF),(378,Y['chws'],ZF)],[(xr,Y['chwr'],zh),(xr,Y['chwr'],ZF),(420,Y['chwr'],ZF)],[(440,Y['chwr'],ZF),(XV['chwr'],Y['chwr'],ZF),(XV['chwr'],149,ZF)]): tube(a,arma,r+3.4,8,'arm',8)
        Q=Part('vblk'); Q.box(419,Y['chwr']-7,ZF-7,441,Y['chwr']+7,ZF+6,arma,2,3); Q.box(436,Y['chws']-11,ZF-7,458,Y['chws']+7,ZF+7,arma,2,3); Q.done()
def actuator(p,face,dial):
    """Actuator on the neck of the valve; its scale looks to the viewer"""
    x,y,z=p; P=Part('act'); w,h=8.4,10; cy=y+1.4; z0=z+7; P.cyl(x,y,z,z0,2.4,brz,seg=20); P.cyl(x,y,z0-2,z0,4,galvp,seg=24); P.box(x-w-.8,cy-h-.8,z0-.6,x+w+.8,cy+h+.8,z0+.6,blk,.3); P.box(x-w,cy-h,z0,x+w,cy+h,z0+7,slate,1.2,3); P.box(x-w*.98,cy-h*.98,z0+6.8,x+w*.98,cy+h*.98,z0+14,lgray,1.3,3)
    P.cyl(x-3,z0+4,cy+h-.4,cy+h+3,1.5,blk,axis='y',seg=18); P.cyl(x,y,z0+13.8,z0+15,3.8,blk,seg=32); P.cyl(x,y,z0+14.8,z0+15.7,1.5,inox,seg=20); P.done(); face_at(face,(x,cy-.2,z0+14.16),(0,0,1),14); SPOT[dial]=(x,y,z0+15.2,5.4)
def pan():
    """Drain pan under the coil and under the valves, cut open at the front; it falls to the drain on the left"""
    z0,z1=UZ0+2,D-3; t=1.8; P=Part('pan'); f=lambda x:PY0+3.4*(x-PX0)/(PX1-PX0)
    for a,b in ((0,panp),): 
        A=[P.bm.verts.new(v(*q)) for q in ((PX0,f(PX0),z0),(PX1,f(PX1),z0),(PX1,f(PX1),z1),(PX0,f(PX0),z1))]; B=[P.bm.verts.new(v(q.co.x/S,q.co.z/S+t,-q.co.y/S)) for q in A]; g=[P.bm.faces.new(A),P.bm.faces.new(B)]+[P.bm.faces.new((A[i],A[(i+1)%4],B[(i+1)%4],B[i])) for i in range(4)]; P._finish(g,panp); bmesh.ops.recalc_face_normals(P.bm,faces=g)
    P.box(PX0-t,PY0-.6,z0,PX0,PY1,z1,panp,.2); P.box(PX1,PY0+2.6,z0,PX1+t,PY1,z1,panp,.2); P.box(PX0,PY0,z0-t,PX1,PY1,z0,panp,.2); P.box(PX0-3.4,PY1-1,z0,PX0-t+.2,PY1+.4,z1,panp,.2); P.box(PX1+t-.2,PY1-1,z0,PX1+3.6,PY1+.4,z1,panp,.2); P.done()
    for x in (PX0+34,PX1-26):                                                                    # carried by two angles
        b=Part('pst'); b.box(x-3,PY0-4.2,z0,x+3,PY0-2.6+3*(x-PX0)/(PX1-PX0),z1-1,galvp,.2); b.done()
        b=Part('pr'); b.box(x-3,4.2,z1-4,x+3,PY0-3,z1-2.6,galvp,.1); b.box(x-3,4.2,z1-10,x+3,5.4,z1-2.6,galvp,.1); b.done()     # and each stands on the frame of the ceiling
    # drain with its trap, a cleanout and the fall to the riser in the wall
    y=PY0+4.2; z=D-14; q=[(PX0-1,y,z),(262,y,z),(262,17,z),(240,17,z),(240,y-3.4,z),(-60,y-8.4,z)]; tube(q,pvc,4,6,'drain',8)
    for a,d in (((268,y,z),(1,0,0)),((262,y-1,z),(0,1,0)),((240,y-4,z),(0,1,0)),((PX0-5,y,z),(1,0,0))): c=Part('dc'); c.cyl(0,0,-4.2,4.2,4.7,pvc,axis='x',seg=30); place(c,a,d)
    c=Part('dv'); c.cyl(240,z,y-2,y+11,4,pvc,axis='y',seg=28); c.cyl(240,z,y+8,y+12,4.9,pvc,axis='y',seg=28); c.cyl(240,z,y+12,y+14,2.2,pvc,axis='y',seg=4,smooth=False); c.done(); SPOT['drain']=(PX0,y,D-3)
    for x in (60,170): clevis((x,y-3.6-(240-x)*5/300,z),4.4,DECK if 0 else UY0-1,(1,0,0))
    # overflow switch on the right edge: bracket, float on its stem
    s=Part('fsw'); xf=PX1-9; zf=D-12; s.box(PX1-14,PY1+.6,zf-4,PX1+5,PY1+2,zf+4,galvp,.2); s.box(PX1+3.8,PY1-7,zf-4,PX1+5,PY1+2,zf+4,galvp,.2); s.cyl(xf,zf,PY1+2,PY1+5,3.4,blk,axis='y',seg=6,smooth=False); s.cyl(xf,zf,PY0+4.4,PY1+2,1,white,axis='y',seg=16); s.cyl(xf,zf,PY0+4,PY0+5,2.6,white,axis='y',seg=20); s.done(); SPOT['float']=(xf,PY0+9,zf)
    if PASS!='nofloat': F=Part('flt'); F.cyl(xf,zf,PY0+5.4,PY0+12.6,4.2,org,axis='y',seg=30); F.done()
    wire([(xf,PY1+5,zf),(xf,PY1+13,zf),(xf+8,PY1+17,zf-2),(PX1+16,PY1+10,zf-3),(PX1+15,PY0-4,zf-4),(PX1-20,PY0-9,zf-4),(420,PY0-11,zf-4),(300,PY0-10,zf-4),(220,PY1-8,zf-8),(150,PY1-2,zf-10),(112,PY1+5,EZ1-9),(EX1+2,77,EZ1-12)],cwht,1,key='cf')
def enclosure():
    P=Part('enc'); z0,z1=EZ0+1.4,EZ1; t=.8; P.box(EX0,EY0,z0,EX1,EY1,z0+t,galv,0)
    for a in ((EX0,EY0,EX1,EY0+t),(EX0,EY1-t,EX1,EY1),(EX0,EY0,EX0+t,EY1),(EX1-t,EY0,EX1,EY1)): P.box(a[0],a[1],z0,a[2],a[3],z1,skin,.1)
    for a in ((EX0,EY0,EX1,EY0+4),(EX0,EY1-4,EX1,EY1)): P.box(a[0],a[1],z1-t,a[2],a[3],z1,skin,.1)
    zz=EZ1-12
    for y in (77,90,103): P.cyl(y,zz,EX1-.1,EX1+1.6,3.2,blk,axis='x',seg=24)
    P.done(); C=Part('ctl'); x0,y0=39,77; z=z0+t; C.box(x0,y0,z,x0+28,y0+49,z+11,mat('ctlb','#2f3539',.5),1,3); C.box(x0+.6,y0+5,z+10,x0+27.4,y0+44,z+12.4,lgray,1,3); C.done(); decal('fctl',x0,y0,z+12.5,28)
    for yy,s in ((y0+45.6,1),(y0+.2,-1)):
        T_=Part('plug')
        for i in range(8): x=x0+2+i*3.03; T_.box(x,yy-.4,z+8,x+2.8,yy+3.8,z+13.4,(green if s>0 else (black if i<2 else grayt if i<5 else green)),.25); T_.cyl(x+1.4,yy+1.7,z+13.3,z+13.7,.7,steel,seg=10)
        T_.done()
    SPOT['led']=(x0+6,y0+25.6,z+13); SPOT['tx']=(x0+13.6,y0+25.6,z+13)
    X=Part('xf'); X.box(73,105,z,93,123,z+13,mat('xfm','#33383c',.5,.3),.6); X.box(70.6,110,z,95.4,118,z+1,galvp,.1); X.box(75.4,104,z+2,90.6,124,z+11,mat('xfc','#8a5a34',.6),1.2,3); X.done(); face_at('xfmr',(83,114,z+13.2),(0,0,1),17)
    R_=Part('tb'); R_.box(72,84,z,94,93,z+5,mat('tbm','#e9e5d6',.5),.3)
    for i in range(6): R_.box(72.6+i*3.6,85,z+5,75.6+i*3.6,92,z+7,black,.2); R_.cyl(74.1+i*3.6,88.5,z+6.8,z+7.3,1,steel,seg=10)
    R_.done(); tx=lambda i:x0+3.4+i*3.03
    for i,(m,a) in enumerate(((red,(80,104,z+6)),(cblk,(85,104,z+6)))): wire([a,(a[0]-1,99,z+9),(77+i*4,96,z+9),(74.1+i*3.6,91.4,z+7)],m,.55,key='in%d'%i)
    for i,m in enumerate((red,cblk)): wire([(74.1+i*3.6,85.6,z+7),(73+i*3,80,z+9),(63,73.6,z+11),(47+i*3,73.4,z+11),(tx(i),77.4,z+11)],m,.55,key='pw%d'%i)
    for i,m in enumerate((cwht,mat('worg','#d9772b',.5),cblu)): wire([(tx(5+i),77.4,z+11),(tx(5+i)+2,73.6+i*.5,z+12),(80,73.4+i*.6,z+11),(94,75.6+i*.8,z+10),(EX1-1,77+i*.4,zz)],m,.5,key='ou%d'%i)
    for i,m in enumerate((cpur,cwht,mat('wyel','#d9b52b',.5),mat('wbrn','#7a4a2b',.5),cblu,cred)): wire([(tx(i),126.6,z+11),(tx(i)+1,129.8,z+13),(71+i*1.4,129.4-i*.4,z+13),(95.4,122-i*2,z+12),(95.6,108,z+10),(EX1-1,(90 if i%2 else 103)+i*.4,zz)],m,.5,key='se%d'%i)
    if CLOSED:
        K=Part('cov'); K.box(EX0-.8,EY0-.8,EZ1,EX1+.8,EY1+.8,EZ1+.8,skin,.3); [K.box(*a,skin,.2) for a in ((EX0-.8,EY0-.8,EZ1-6,EX1+.8,EY0,EZ1+.8),(EX0-.8,EY1,EZ1-6,EX1+.8,EY1+.8,EZ1+.8),(EX0-.8,EY0-.8,EZ1-6,EX0,EY1+.8,EZ1+.8),(EX1,EY0-.8,EZ1-6,EX1+.8,EY1+.8,EZ1+.8))]; K.done()
        for x in (EX0+4,EX1-4):
            for y in (EY0+4,EY1-4): screw(x,y,EZ1+.7,1.2)
        face_at('plate',(EX0+32,112,EZ1+1),(0,0,1),46); face_at('warnv',(EX0+32,86,EZ1+1),(0,0,1),28)
def duct():
    """Short insulated duct from the coil to the grille"""
    x0,x1,y0,y1,z0,z1=UX1,SX-14,62,146,46,204; t=.8; i=5; P=Part('od'); P.box(x0,y0,z0,x1,y1,z0+t,galv,0); P.box(x0,y1-t,z0,x1,y1,z1,galv,0); P.box(x0,y0,z0,x1,y0+t,z1,galv,0)
    if CLOSED: P.box(x0,y0,z1-t,x1,y1,z1,galv,0)
    P.done(); W=Part('ow'); a,b=x0+6,x1
    for q in ((a,y0-i,z0-i,b,y0,z1),(a,y1,z0-i,b,y1+i,z1),(a,y0,z0-i,b,y1,z0)): W.box(q[0]+.3,q[1]+.4,q[2]+.4,q[3]-.3,q[4]-.4,q[5],wool,0)
    for q in ((a,y0-i,z0-i,b,y0-i+.5,z1+.2),(a,y1+i-.5,z0-i,b,y1+i,z1+.2),(a,y0-i,z0-i,b,y1+i,z0-i+.5)): W.box(*q,fsk,0)
    W.done(); F=Part('col'); F.box(x0-1.4,y0-3,z0-3,x0+1.6,y0,z1+3,galv2,.2); F.box(x0-1.4,y1,z0-3,x0+1.6,y1+3,z1+3,galv2,.2)
    if CLOSED: F.box(x0-1.4,y0,z1,x0+1.6,y1,z1+3,galv2,.2)
    F.done(); N=Part('neck'); X=x1; [N.box(*q,galv2,0) for q in ((X,SY0,SZ0,SX+4,SY0+.8,SZ1),(X,SY1-.8,SZ0,SX+4,SY1,SZ1),(X,SY0,SZ0,SX+4,SY1,SZ0+.8))]; [N.box(X,q[0],q[2],X+1,q[1],q[3],galv2,0) for q in ((y0,SY0,z0,z1),(SY1,y1,z0,z1),(y0,y1,z0,SZ0))]; N.box(X,y0,SZ1,X+1,y1,z1,galv2,0) if CLOSED else None; N.box(X,SY0,SZ1-.8,SX+4,SY1,SZ1,galv2,0) if CLOSED else None; N.done()
    if CLOSED: W=Part('owc'); W.box(a,y0-i,z0-i,b,y1+i,z1+i,fsk,2.2,4); W.done(); Q=Part('owt'); [Q.box(x-4,y0-i-.15,z0-i-.15,x+4,y1+i+.15,z1+i+.15,foilt,2.3,4) for x in (a+4,b-4,480)]; Q.done()
    # discharge air sensor
    z=z1+(i if CLOSED else 0); P=Part('prb'); P.cyl(574,104,z0+60,z+2,.9,shaftm,seg=16); P.box(566,95,z,582,113,z+11,lgray,.8,3); P.box(565.6,94.6,z+10.6,582.4,113.4,z+11.6,white,.5,2); P.done(); [screw(574,y,z+11.5,1) for y in (97,111)]; SPOT['dat']=(574,104,z0+80); SPOT['datbox']=(574,104,z+12)
    if not CLOSED: b_=Part('dbr'); b_.box(572,113,z,576,y1,z+1,galvp,.1); b_.done()
def cables():
    z=EZ1-12
    wire([(430-3,Y['chwr']+15,ZF+11),(424,Y['chwr']+17,ZF+13),(404,Y['chwr']+13,ZF+14),(384,126,ZF+13),(368,118,ZF+11),(330,104,ZF+9),(292,98,ZF+7),(230,152,ZF-9),(150,146,ZF-4),(118,128,z+4),(EX1+2,103,z)] if 0 else [(427,Y['chwr']+15,ZF+11),(422,Y['chwr']+16.4,ZF+13),(400,151,ZF+4),(360,151.4,ZF-6),(300,151.4,UZ1+4),(170,151.4,UZ1+4),(126,148,UZ1+8),(110,128,z),(EX1+2,103,z)],cblk,1.05,key='cv')
    wire([(447,Y['hwr']+14,ZF+11),(440,Y['hwr']+17,ZF+13),(420,Y['hwr']+12,ZF+12),(396,104,ZF+9),(380,100,ZF+8),(368,82,ZF+9),(360,60,ZF+10),(330,PY1+2.4,ZF+14),(300,PY1+3,ZF+12),(270,55,ZF+3),(190,55,ZF-2),(130,58,z-6),(112,78,z),(EX1+2,90,z)],cblk,1.05,key='ch')
    wire([(566,100,214),(560,98,220),(558,72,ZF+2),(562,40,ZF+4),(540,29,ZF+4),(420,27,ZF+4),(300,29,ZF+4),(210,48,ZF-4),(140,56,z-8),(114,84,z),(EX1+2,90,z)],cwht,.95,key='cd')
    # network cable from the corridor and on to the next room
    for k,m in ((0,cpur),(1,cpur)): wire([(-60,146+k*3,216),(-2,146+k*3,216),(14,146+k*3,220),(28,144+k*2,EZ1-10),(46+k*6,141+k,EZ1-11),(50+k*6,EY1+1,EZ1-12)],m,1.05,key='bus')
    P=Part('grom'); [P.cyl(x,EZ1-12,EY1,EY1+1.6,3.4,blk,axis='y',seg=24) for x in (50,57)]; P.done()
    # power: conduit from the slab, box with a switch
    emt([(82,EY1+17,EZ1-16),(82,DECK,EZ1-16)] if 0 else [(84,DECK,208),(84,EY1+22,208)],2.4,None,(),900); jbox((84,EY1+15,204),(0,0,1),14,8); P=Part('sw'); P.box(81.6,EY1+11,212.6,86.4,EY1+19,213.6,white,.3); P.box(83.2,EY1+14,213.4,84.8,EY1+17.4,215.4,white,.3); P.done(); tube([(84,EY1+8.6,208),(84,EY1+5,212),(84,EY1,EZ1-16)],M_('mc','#a7adb1',.4,.85,bump=.8,bscale=210),2,3)
    # cable of the room sensor through the wall
    wire([(EX1+2,103,z),(108,103,z-4),(112,96,190)],cwht,.9,key='cs') if 0 else None
# ---------------------------------------------------------------- the room, only its upper part shows
def room():
    # bathroom door with its frame
    dx0,dx1,dy=34,226,-22; P=Part('door'); [P.box(*a,white,.6) for a in ((dx0-14,FLOOR,0,dx0,dy+14,5),(dx1,FLOOR,0,dx1+14,dy+14,5),(dx0-14,dy,0,dx1+14,dy+14,5.6))]; P.box(dx0,FLOOR,-2,dx1,dy,2.4,wood,.3)
    for a,b in ((dx0+22,dx0+86),(dx0+106,dx1-22)): [P.box(q[0],q[1],2.2,q[2],q[3],3.6,woodd,.5) for q in ((a,-250,b,-246),(a,dy-26,b,dy-22),(a,-250,a+4,dy-22),(b-4,-250,b,dy-22))]
    P.done()
    P=Part('stat'); P.box(274,-206,0,295,-176,5.6,white,1.4,3); P.done(); decal('stat',274.2,-205.8,5.75,20.6); SPOT['stat']=(284.5,-187,6)
    T_=Part('tv'); T_.box(352,-232,3,590,-94,9,plastic,1,3); T_.box(440,-190,0,500,-130,4,plastic,.3); T_.done(); decal('tv',356,-228,9.15,230)
    # floor lamp beside the window, its shade
    x,z=644,64; P=Part('lampp'); P.cyl(x,z,FLOOR,-140,1.8,lampm,axis='y',seg=16); P.done(); Q=Part('shade'); turned(Q,[(34,-196),(25,-142)],shade,'y',x,z,56); turned(Q,[(33.6,-196),(24.6,-142)],shade,'y',x,z,56); Q.done(); W=Part('lring'); turned(W,[(34.2,-196.6),(34.2,-195)],white,'y',x,z,56); turned(W,[(25.2,-143),(25.2,-141.4)],white,'y',x,z,56); W.done(); SPOT['lamp']=(x,-168,z)
    if PASS=='lamp': l=bpy.data.lights.new('b','POINT'); l.energy=float(args.get('bulb',1100)); l.color=lin('#ffd9a0')[:3]; l.shadow_soft_size=.8; o=bpy.data.objects.new('b',l); sc.collection.objects.link(o); o.location=v(x,-130,z)
    # presence sensor under the lowered ceiling, a downlight
    P=Part('occ'); P.cyl(236,130,-3.4,0,13,white,axis='y',seg=44); turned(P,[(10.4,-3.2),(9.6,-6),(7,-8.8),(3,-10.4),(.05,-10.8)],lgray,'y',236,130,40); P.done(); SPOT['occ']=(236,-7,130)
    for x in (330,470): P=Part('dl'); turned(P,[(17,-1),(13,-1.4),(12.6,2)],white,'y',x,130,44); P.cyl(x,130,1.6,2.4,12.6,lamp,axis='y',seg=40); P.done()
# ---------------------------------------------------------------- build
building(); soffit(); casing(); filter_(); blower(); 
if PASS!='nowheel': wheel(float(args.get('wheel',0)))
pan(); duct(); piping(); enclosure(); cables(); room()
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',1.0))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-160,520,1100),(320,60,70),420,float(args.get('key',56000)),'#fff6ea'); area((1060,260,1080),(480,30,50),520,float(args.get('fill',27000)),'#f1f6fb'); area((430,-120,1200),(430,-140,20),760,15000); area((430,110,860),(430,96,80),460,8000)
if not CLOSED:
    INSIDE=[((124,104,330),(124,100,60),46,70,1500),((330,104,320),(330,100,60),60,70,1100),((470,104,330),(470,100,60),190,70,1500),((88,30,330),(88,30,60),100,40,1100),((420,60,340),(420,40,60),250,30,1300),((214,104,320),(214,100,60),90,60,900),((300,190,330),(300,176,40),520,30,900)]
    for p,to,sx,sy,e in INSIDE: q=area(p,to,sx,e*float(args.get('ins',1)),sy=sy); q.visible_camera=False; q.visible_glossy=False
if PASS=='sun':
    l=bpy.data.lights.new('sun','SUN'); l.energy=float(args.get('sun',9)); l.angle=.02; l.color=lin('#ffe2b0')[:3]; s=bpy.data.objects.new('sun',l); sc.collection.objects.link(s); s.rotation_euler=(v(560,-250,96)-v(760,40,-10)).to_track_quat('-Z','Y').to_euler()
YAW,PITCH,DIST=float(args.get('yaw',20)),float(args.get('pitch',-4)),2900; TX,TY,TZ=[float(q) for q in args.get('at','424,2,120').split(',')]
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=rad(YAW),rad(PITCH)
o.location=v(TX+DIST*math.sin(a)*math.cos(b),TY+DIST*math.sin(b),TZ+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX,TY,TZ)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',456)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',880)); c.clip_end=2000; c.clip_start=1
R=sc.render; R.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
R.film_transparent=True; R.resolution_x=PX; R.resolution_y=round(PX*FH/FW); R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); R.threads_mode='FIXED'; R.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def border(q): R.use_border=True; R.use_crop_to_border=True; R.border_min_x,R.border_max_x=q[0]/FW,q[2]/FW; R.border_min_y,R.border_max_y=1-q[3]/FH,1-q[1]/FH
def around(pts,pad=2):
    q=[proj(p) for p in pts]; x=[a for a,_ in q]; y=[b for _,b in q]; k=2.5; return [math.floor((min(x)-pad)*k)/k,math.floor((min(y)-pad)*k)/k,math.ceil((max(x)+pad)*k)/k,math.ceil((max(y)+pad)*k)/k]
def corners(x0,y0,z0,x1,y1,z1): return [(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
AREAS={'wheel':around(corners(FX_-RI-1,FY_-RI-1,FZ1-6,FX_+RI+1,FY_+RI+1,FZ1+20),1),'float':around(corners(PX1-14,PY0,D-18,PX1-4,PY1,D-6),1),'dirty':around(corners(GX0-6,-3,46,RACK+15,UY1,UZ1),1),'lamp':around(corners(520,-330,0,790,-60,120)),'sun':around(corners(380,-330,0,900,60,200))}
AREAS={k:[max(0,q[0]),max(0,q[1]),min(FW,q[2]),min(FH,q[3])] for k,q in AREAS.items()}
def matrix():
    mi=o.matrix_world.inverted(); k=FW*c.lens/36; cam=lambda p:mi@v(*p); z=cam((0,0,0)); d=[cam(e)-z for e in ((1,0,0),(0,1,0),(0,0,1))]; w=[-d[0].z,-d[1].z,-d[2].z,-z.z]
    mx=[k*q.x+FW/2*(-q.z) for q in (*d,z)]; my=[-k*q.y+FH/2*(-q.z) for q in (*d,z)]; s=w[3]; return [[round(q/s,9) for q in row] for row in (mx,my,w)]
json.dump({'M':matrix(),'spot3':{k:[round(q,2) for q in p] for k,p in SPOT.items()},'areas':AREAS,'frame':[FW,FH]},open(HERE+'out/scene.json','w')); import time
if 'norender' in args: raise SystemExit
if 'crop' in args: border([float(z) for z in args['crop'].split(',')])
if 'area' in args: border(AREAS[args['area']])
if args.get('seq')=='wheel':
    border(AREAS['wheel'])
    for k in range(8):
        t=time.time(); [bpy.data.objects.remove(ob) for ob in list(bpy.data.objects) if ob.name.split('.')[0]=='wheel']; wheel(-k*9/8); R.filepath=HERE+'seq/wheel%02d.png'%k; bpy.ops.render.render(write_still=True); print('DONE wheel',k,round(time.time()-t,1),flush=True)
    raise SystemExit
if PASS in ("dirty","lamp","sun","nofloat") and "full" not in args: border(AREAS[{"nofloat":"float"}.get(PASS,PASS)])
R.filepath=HERE+OUT; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')

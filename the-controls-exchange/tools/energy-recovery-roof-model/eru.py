# Energy recovery ventilator with its own cooling and heating, packaged on a roof curb. Every measure in inches: x from the outdoor end, y up, z to the viewer.
# Own design: the order of the sections and the sizes follow public drawings and guides of several makers, no product is copied.
# eru.py pass=base|closed|frost|dirtwheel|dirtfilter|nobelt px=.. spp=.. out=..   base = panels off and curb cut open, closed = as it stands on the roof
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
from solids import *; from fittings import channel
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png'); sc=bpy.context.scene
random.seed(7); CLOSED=PASS=='closed'; SPOT={}; ONLY=args.get('only','').split('+') if args.get('only') else None
on=lambda k:ONLY is None or k in ONLY
# ---------------------------------------------------------------- measures
L,D=185,60; F,FI,M0,M1,TI,U=20,22,50,52,80,82                        # length, depth; underside and floor of the unit, divider between both chambers, top inside and outside
XW0,XW1,WY,WZ,WR=46.2,50.4,51,23.4,21                                # the wheel: its two faces, its center, its radius
C0,C1,CZ,CF=44,53,45.8,57.6                                          # its cassette: faces, where the wheel part ends, front
BY0,BY1,BZ0,BZ1=25,47,49.6,57                                        # bypass around the wheel: opening for outdoor air in the lower front of the cassette
DX=8; OAY=(25,47); OAZ=(6,54)                                        # outdoor air damper: its middle, opening in height and depth
FX0,FX1=14,18; RX0,RX1=80,84                                         # filters: outdoor air below, return air above
RCY=47.4; RC=(58.4,73.6,6,43)                                                  # opening in the divider for recirculated air: x0,x1,z0,z1
CC0,CC1,RH0,RH1,CY0,CY1,CZ0,CZ1=76,81.6,87.4,89.8,25,48.6,4,48       # cooling coil and reheat coil: faces, height, depth
EF=(20,65.6); SF=(104.6,33.1); FZ0,FZ1=13,35; K=.8                   # both fans: middle, depth, size
H0,H1,HV=120,138,42                                                  # heat section, its burner wall
CON=156; CFX,CFZ,CFR=169.4,30,12.6                                   # condensing section: where it begins, its fan
RET=(139.6,153.4,4,27); SUP=(139.6,153.4,32,56)                      # openings in the floor for return and supply air: x0,x1,z0,z1
RX_0,RX_1,RB,RF=-46,232,-16,76                                       # the piece of the roof that shows
DU=(-36,-21)                                                         # ducts below the roof: lower and upper edge
POS={'oad':1,'ead':1,'rcd':0,'byd':0}                                # the four dampers: 0 closed, 1 open
# ---------------------------------------------------------------- materials
skin=mat('eskin','#c9cecf',.42,.05,bump=.03,bscale=160); skin2=mat('eskin2','#b3b9bb',.45,.05); liner=mat('eliner','#d5dadc',.42,.5,bump=.05,bscale=30); galv=mat('egalv','#bcc3c7',.36,.85,bump=.06,bscale=26)
galv2=mat('egalv2','#a2aaaf',.4,.8,bump=.05,bscale=26); alu=mat('ealu','#d6dadc',.32,.9); railm=mat('railm','#8b9398',.45,.7); steel=mat('esteel','#b4babf',.28,1); dark=mat('edark','#0b0c0d',.8); black=mat('eblack','#1a1c1e',.5)
finh=mat('finh','#d3d7d9',.34,.8); fine=mat('fine','#b9cdd3',.36,.75); finc=mat('finc','#8f989c',.42,.7); stain=mat('stain','#c4c9cc',.2,1); gasket=mat('egasket','#1d2022',.85,bump=.5,bscale=200)
foamb=mat('efoam','#e6d9a8',.9,bump=.3,bscale=90); media=mat('emedia','#7b6c55' if PASS=='dirtfilter' else '#e6e8e6',.95,bump=.3,bscale=300); card=mat('ecard','#cbbf9f',.9); mesh=mat('emesh','#aab1b5',.4,.8)
motorm=mat('emotor','#4a5f6d',.42,.2,bump=.05,bscale=300); housing=mat('ehousing','#b3babe',.38,.8,bump=.06,bscale=24); shaftm=mat('eshaft','#a9b0b4',.3,1); cast=mat('ecast','#3f474d',.55,.3); belt=mat('ebelt','#d2741a',.42)
white=mat('ewhite','#eceeed',.4); lgray=mat('elgray','#d6dadc',.42); mgray=mat('emgray','#8d959b',.5); slate=mat('eslate','#4a535b',.45); red=mat('ered','#c22a22',.4); compm=mat('compm','#24282b',.38,.25,coat=.3)
hxm=mat('hxm','#a9a49a',.42,.75,bump=.1,bscale=40); burnm=mat('burnm','#9aa1a5',.4,.8); clear=mat('eclear','#dfe9ee',.05,trans=.92,ior=1.12); grayb=mat('egrayb','#9aa3a8',.45,.1)
membrane=mat('membrane','#cfd2ce',.8,bump=.12,bscale=50); iso=mat('iso','#d9c9a0',.9,bump=.3,bscale=70); deckm=mat('deckm','#aeb5b8',.42,.7); joistm=mat('joistm','#8a4a38',.6,.2); wrap=mat('ewrap','#cdd1d4',.34,.8,bump=.5,bscale=24)
wood=mat('wood','#c29a62',.75,bump=.2,bscale=40); rubb=mat('rubb','#2a2c2e',.85,bump=.3,bscale=80); lqt=mat('elqt','#5f686e',.55); gasp=mat('gasp','#d9ae24',.42,.1); cwire=mat('ecw','#c9ccce',.6); wr=mat('ewr','#b3241c',.5)
wb=mat('ewb','#2458a5',.5); wy=mat('ewy','#e0b21d',.5); wk=mat('ewk','#202326',.5); ww=mat('eww','#e6e8e8',.5); wo=mat('ewo','#d56a1c',.5); wg=mat('ewg','#2f7d4a',.5); post=mat('epost','#9aa2a7',.38,.75)
fanm=mat('efan','#c3cacd',.42,.5); fluff=mat('efluff','#6a5d49',1,bump=1,bscale=120); gwire=mat('gwire','#9aa1a6',.6); tb=mat('tube','#c9dbe4',.2,trans=.55); pvc=mat('pvcg','#b4bcc1',.45)
mist=mat('mist','#aab1b5',.4,.8,bump=1,bscale=240); walk=mat('walk','#b9bcb8',.9,bump=.6,bscale=60); foiltape=mat('foiltape','#dfe2e4',.25,.9); tubr=mat('tubr','#a33a2c',.6); psw=mat('psw','#d8dcde',.35,.6)
pswb=mat('pswb','#c3c8cb',.4,.5); hub=mat('hub','#3c4348',.5,.3); pblade=mat('pblade','#9ba4a9',.42,.6); manif=mat('manif','#3b4045',.5,.4); gvb=mat('gvb','#a7adb0',.4,.7); ind=mat('ind','#6d757a',.45,.5)
regm=mat('regm','#8d959a',.4,.6); drierm=mat('drier','#2a5a9c',.4); sightm=mat('sight','#3f8f5b',.2); trfm=mat('trfm','#3a3f44',.5); ductm=mat('wduct','#dfe2e3',.55); capil=mat('capil','#8d959b',.35,.9)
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
def duct(P,x0,y0,z0,x1,y1,z1,sides,m,t=.12):
    if 'k' in sides: P.box(x0,y0,z0,x1,y1,z0+t,m,0)
    if 'f' in sides: P.box(x0,y0,z1-t,x1,y1,z1,m,0)
    if 'l' in sides: P.box(x0,y0,z0,x0+t,y1,z1,m,0)
    if 'r' in sides: P.box(x1-t,y0,z0,x1,y1,z1,m,0)
    if 't' in sides: P.box(x0,y1-t,z0,x1,y1,z1,m,0)
    if 'b' in sides: P.box(x0,y0,z0,x1,y0+t,z1,m,0)
def blade(P,cx,cy,w,z0,z1,ang,m=galv):
    n=8; a=rad(ang); pts=[]
    for s in (1,-1):
        for i in range(n): t=i/n; pts.append((s*(1-2*t)*w/2,s*.42*math.sqrt(max(0,1-(1-2*t)**2))))
    pr=[(cx+u*math.sin(a)+h*math.cos(a),cy+u*math.cos(a)-h*math.sin(a)) for u,h in pts]; A=[P.bm.verts.new(v(x,y,z0)) for x,y in pr]; B=[P.bm.verts.new(v(x,y,z1)) for x,y in pr]; f=[P.bm.faces.new((A[i],A[(i+1)%len(pr)],B[(i+1)%len(pr)],B[i])) for i in range(len(pr))]; P._finish(f,m,True); e=[P.bm.faces.new(A),P.bm.faces.new(B)]; P._finish(e,galv2); bmesh.ops.recalc_face_normals(P.bm,faces=f+e)
CLAMPS=[]
def clamps():
    P=Part('clamp'); [(rbox(P,x,y,z+.3,3.1,.85,.6,steel,90*POS[n],'z',.15),P.cyl(x,y,z,z+.9,.55,shaftm,seg=16)) for x,y,z,n in CLAMPS]; P.done()
def smallact(x,y,z,name,h=7.4,w=4,down=True):
    """Damper actuator on the shaft of a blade, with a clamp and a scale"""
    P=Part('act'); a,b,c,d=(y-h*.68,y+h*.32,y-h*.62,y-h*.2) if down else (y-h*.32,y+h*.68,y+h*.2,y+h*.62); P.box(x-w/2,a,z,x+w/2,b,z+2.4,lgray,.5,3); P.box(x-w*.42,c,z+2.3,x+w*.42,d,z+2.7,slate,.15); P.cyl(x,y,z-1.4,z+3.3,.36,shaftm,seg=16); P.cyl(x,y,z+2.3,z+2.7,1.7,black,seg=28); P.done(); CLAMPS.append((x,y,z+2.6,name)); SPOT[name]=(x,y,z+3.2)
# ---------------------------------------------------------------- roof, curb, ducts
def roof():
    P=Part('roof'); holes=[(a-1.5,b+1.5,RET[2]-1.5,SUP[3]+1.5) for a,b in ((RET[0],RET[1]),)]
    plate_open(P,'y',-.5,0,RX_0,RX_1,RB,RF,holes,membrane); plate_open(P,'y',-4.6,-.5,RX_0,RX_1,RB,RF-.15,holes,iso); x=RX_0
    while x<RX_1:
        p=((x,-4.65),(x+1.6,-4.65),(x+2.4,-6.15),(x+5.2,-6.15),(x+6,-4.65))
        for a,b in zip(p,p[1:]): flat(P,((a[0],a[1],RB),(b[0],b[1],RB),(b[0],b[1],RF-.1),(a[0],a[1],RF-.1)),deckm); flat(P,((a[0],a[1]+.1,RF),(b[0],b[1]+.1,RF),(b[0],b[1]-.16,RF),(a[0],a[1]-.16,RF)),steel)
        x+=6
    P.done(); P=Part('seam'); [P.box(x,-.02,RB,x+2.6,.12,RF,membrane,.05) for x in (-22,206)]; P.done(); P=Part('joist')
    for x in (-30,44,118,176,218):                                    # open web joists in section, they carry the deck
        for y in (-7.9,-16.4):
            for s in (-1,1): P.box(x+s*.25,y,RB,x+s*2.1,y+.3,RF-1,joistm,0); P.box(x+s*.25,y-1.7 if y>-10 else y,RB,x+s*.5,y if y>-10 else y+1.7,RF-1,joistm,0)
        z=RB+2; k=0
        while z<RF-10: a,b=((z,-8.4),(z+9,-16)) if k%2==0 else ((z,-16),(z+9,-8.4)); rod(P,(x,a[1],a[0]),(x,b[1],b[0]),.45,joistm); z+=9; k+=1
    P.done(); P=Part('walk'); P.box(20,0,RF-14,76,.4,RF-1,walk,.1); P.done()
def curb():
    """Roof curb of 14 inches: insulated steel with a wood nailer, the membrane is pulled up. In the opened picture its front has a window"""
    x0,x1,z0,z1=1.5,L-1.5,2,D-2; P=Part('curb')
    for q in ((x0,z0,x1,z0+1.6),(x0,z0,x0+1.6,z1),(x1-1.6,z0,x1,z1)): P.box(q[0],-.2,q[1],q[2],12.4,q[3],galv,.1); P.box(q[0],12.4,q[1],q[2],14,q[3],wood,.05)
    wins=[] if CLOSED else [(136.4,156.6,1.2,12.4)]; plate_open(P,'z',z1-1.6,z1,x0,x1,-.2,12.4,wins,galv,0); P.box(x0,12.4,z1-1.6,x1,14,z1,wood,.05); plate_open(P,'z',z1,z1+.16,x0-.1,x1+.1,0,11.2,wins,membrane,0)
    for w0,w1,*_ in wins: P.box(w0-.02,1.2,z1-1.62,w0+.12,12.4,z1+.18,iso,0); P.box(w1-.12,1.2,z1-1.62,w1+.02,12.4,z1+.18,iso,0); P.box(w0,1.1,z1-1.62,w1,1.24,z1+.18,iso,0)
    P.box(x0-.16,0,z0-.1,x0,11.2,z1+.1,membrane,0); P.box(x1,0,z0-.1,x1+.16,11.2,z1+.1,membrane,0); [P.box(a,10.9,z1+.1,b,11.7,z1+.42,alu,.08) for a,b in (((x0-.4,x1+.4),) if CLOSED else ((x0-.4,136.4),(156.6,x1+.4)))]
    P.box(x0-3,0,z1,x1+3,.35,z1+3,membrane,.1); P.box(x0,13.9,z0,x1,14.3,z1,gasket,0); P.done()
def ducts():
    """Return air comes from the left behind, supply air leaves to the right in front"""
    a,b,c,d=RET; P=Part('rdrop'); duct(P,a,DU[1],c,b,F,d,'klrf',galv); [P.box(a-.6,y,c-.6,b+.6,y+.6,d+.6,galv2,.05) for y in (DU[1]+.2,-1.6)]; P.done(); P=Part('rmain'); P.box(RX_0-4,DU[0],c,b,DU[1],d,galv,.15); [P.box(x,DU[0]-.7,c-.7,x+1.2,DU[1]+.7,d+.7,galv2,.05) for x in (-8,52,112)]; P.done()
    a,b,c,d=SUP; P=Part('sdrop'); duct(P,a,DU[1],c,b,F,d,'klr'+('f' if CLOSED else ''),galv); P.done(); P=Part('sdropw')
    if not CLOSED: P.box(a-.1,-7,d-.5,a+.5,F,d,galv2,0); P.box(b-.5,-7,d-.5,b+.1,F,d,galv2,0)
    P.box(a-1,DU[1]-.4,c-1,b+1,-7.2,d+1,wrap,.4,3); P.done(); P=Part('smain'); P.box(a-1,DU[0]-.6,c-1,RX_1+6,DU[1]+.4,d+1,wrap,.9,3); [P.box(x-1,DU[0]-.7,c-1.1,x+1,DU[1]+.5,d+1.12,foiltape,.9,3) for x in (168,206)]; P.done()
    face_at('sa',(187,(DU[0]+DU[1])/2,d+1.2),(0,0,1),26); face_at('ra',(20,(DU[0]+DU[1])/2,RET[3]+.12),(0,0,1),26); P=Part('hang')
    for x in (160,214): P.box(x-.5,DU[0]-.8,d+1.2,x+.5,-7.5,d+1.3,galvp,0)
    for x in (-18,86): P.box(x-.5,DU[0]-.2,d-28.9,x+.5,-7.5,d-28.8,galvp,0)
    P.done()
# ---------------------------------------------------------------- cabinet
POST=((0,1.9),(42,43.8),(53.2,55),(89.9,91.7),(137.6,139.2),(154,156.2),(L-1.9,L))
def cabinet():
    P=Part('rail')
    for z0,z1 in ((0,2),(D-2,D)): plate_open(P,'z',z0,z1,0,L,14.3,F,[(40,54,15.6,18.4),(128,142,15.6,18.4)],railm)
    for x in (0,L-2): P.box(x,14.3,2,x+2,F,D-2,railm,.1)
    P.done(); P=Part('lug'); [P.cyl(x,17.2,D,D+.12,1.25,dark,seg=24) for x in (8,L-8)]; P.done()
    P=Part('cab'); ho=(RET[0],RET[1],RET[2],SUP[3]); e=EX
    plate_open(P,'y',F,FI-.12,0,CON,0,D-1.6,[(ho[0],ho[1],ho[2],RET[3]),],skin) if 0 else None
    for t0,t1,m in ((F,FI-.14,skin),(FI-.1,FI,liner)):
        plate_open(P,'y',t0,t1,0,RET[0]-.05,0,D-1.6,[],m); plate_open(P,'y',t0,t1,RET[1]+.05,CON,0,D-1.6,[],m); [P.box(RET[0]-.05,t0,a,RET[1]+.05,t1,b,m,0) for a,b in ((0,RET[2]),(RET[3],SUP[2]),(SUP[3],D-1.6))]
    P.box(CON,F,0,L,F+.4,D,galv,0); P.box(0,F,0,CON,U,1.86,skin,.1); P.box(2,FI,1.9,CON-2,TI,2.05,liner,0)
    for t0,t1,m,k in ((TI,TI+.12,liner,2),(TI+.14,U,skin,0)): plate_open(P,'y',t0,t1,k,CON-k,k,D-1.7,[(e[0],e[1],12,36)],m)
    for t0,t1,m,k in ((0,1.86,skin,0),(1.88,2,liner,2)): plate_open(P,'x',t0,t1,F+k,U-k,k,D-1.7,[(OAY[0],OAY[1],*OAZ)],m)
    P.box(CON-2,F,0,CON,U,D-1.7,skin2,.05); P.box(CON-2.2,FI,2,CON-2.05,TI,D-2,liner,0)
    P.done(); P=Part('deck')
    for a,b,h in ((2,C0,[]),(C1,CON-2,[RC,RET])): plate_open(P,'y',M0,M1,a,b,2,D-2,h,liner)
    for q in (RC,RET):                                               # turned edge around the openings
        for a in ((q[0]-.5,q[2]-.5,q[0],q[3]+.5),(q[1],q[2]-.5,q[1]+.5,q[3]+.5),(q[0],q[2]-.5,q[1],q[2]),(q[0],q[3],q[1],q[3]+.5)): P.box(a[0],M1,a[1],a[2],M1+1,a[3],galv,0)
    P.done(); P=Part('inwall'); duct(P,RET[0],F,RET[2],RET[1],M1,RET[3],'klrf',galv)                    # the riser of the return air goes up through the supply chamber
    plate_open(P,'x',H0-.15,H0+.15,FI,M0,2,D-2,[(SF[1]+1.7,SF[1]+14.5,FZ0,FZ1)]+([] if CLOSED else [(25.6,48.2,HV+1.2,D-3.4)]),galv)
    if not CLOSED: [P.box(H0-.2,*q,foamb,0) for q in ((25.5,HV+1.1,H0+.2,25.65,D-3.3),(48.15,HV+1.1,H0+.2,48.3,D-3.3),(25.5,HV+1.1,H0+.2,48.3,HV+1.25),(25.5,D-3.45,H0+.2,48.3,D-3.3))]; plate_open(P,'x',H1-.15,H1+.15,FI,M0,2,D-2,[(24,48,28,HV-.4)],galv)
    for a,b in ((CC0,CC1),(RH0,RH1)): x=(a+b)/2; P.box(x-.15,FI,CZ1+.6,x+.15,M0,D-2,galv,0); P.box(x-.15,CY1+.6,2,x+.15,M0,CZ1+.6,galv,0); P.box(x-.15,FI,2,x+.15,CY0-.6,CZ1+.6,galv,0) if a==RH0 else None
    P.done(); P=Part('top'); P.box(-1.2,U,-1.2,CON+.2,U+.5,D+1.2,skin,.2) if 0 else None
    plate_open(P,'y',U,U+.9,-1.2,CON+.2,-1.2,D+1.2,[(e[0],e[1],12,36)],skin); P.box(-1.2,U-1.3,D+.9,CON+.2,U+.8,D+1.2,skin,.1); [P.box(x-1,U+.8,3,x+1,U+1.4,D-3,skin,.25) for x in (36,66,96,126)]
    for y,m in ((U+.9,skin),(U,skin2)): slab_hole(P,y,CON+.2,L+1.2,-1.2,D+1.2,CFX,CFZ,CFR+.4,m)
    for q in ((CON+.2,D+1,L+1.2,D+1.2),(CON+.2,-1.2,L+1.2,-1),(L+1,-1.2,L+1.2,D+1.2)): P.box(q[0],U-1.3,q[1],q[2],U+.9,q[3],skin,0)
    P.box(CON-.5,U+.5,-1.2,CON+.9,U+1.6,D+1.2,skin,.2); P.done()
    P=Part('posts')
    for i,(a,b) in enumerate(POST): P.box(a,F,D-2,b,U-.1,D,post if i<len(POST)-1 else skin,.25,2); [P.box(b,y0,D-2,POST[i+1][0],y1,D-.03,post,.25,2) for y0,y1 in ((F,FI),(TI,U-.1))+(((M0,M1),) if i<5 and i!=1 else ())] if i<len(POST)-1 else None
    P.box(L-1.9,F,0,L,U,1.9,skin,.1); P.done(); G=Part('gask'); [G.box(POST[i][1]+.5,y0-.12,D-.1,POST[i+1][0]-.5,y0+.12,D+.05,gasket,0) for i in range(6) for y0 in (FI-.6,TI+.6)]; G.done()
# ---------------------------------------------------------------- outdoor air hood, exhaust outlet, dampers
EX=(EF[0]-13.9,EF[0]-2.6); EY=U+6.2
def hood():
    P=Part('hood'); x0=-19; yt,yo,yb=50.6,43.2,23.6; zf,zb=56,4
    flat(P,((0,yt,zb),(x0,yo,zb),(x0,yo,zf),(0,yt,zf)),skin); flat(P,((0,yt-.3,zb),(x0,yo-.3,zb),(x0,yo-.3,zf),(0,yt-.3,zf)),liner); P.box(x0-.2,yo-2.6,zb,x0+.1,yo+.1,zf,skin,0)
    side=lambda z,m: flat(P,((0,yt,z),(0,yb,z),(-3,yb,z),(x0,yo-2.6,z),(x0,yo,z)),m); side(zb,skin); side(zb+.2,liner)
    if CLOSED: side(zf,skin); side(zf-.2,liner)
    else: [rod(P,(*a,zf),(*b,zf),.4,skin) for a,b in (((0,yt),(x0,yo)),((x0,yo),(x0,yo-2.6)),((x0,yo-2.6),(-3,yb)),((-3,yb),(0,yb)),((0,yb),(0,yt)))]
    P.done(); M=Part('mist'); d=Vector((-3-x0,yb-(yo-2.6),0)); L_=d.length; u=d/L_; nrm=Vector((-u.y,u.x,0)); n=2          # mesh filters, they keep rain and leaves out
    for i in range(n):
        a,b=zb+.6+i*(zf-zb-1.2)/n,zb+.6+(i+1)*(zf-zb-1.2)/n-.4; p,q=Vector((x0,yo-2.6,0))+u*.6,Vector((-3,yb,0))-u*.6; c=[(p.x,p.y,a),(q.x,q.y,a),(q.x,q.y,b),(p.x,p.y,b)]; flat(M,c,mist); flat(M,[(g[0]+nrm.x*.9,g[1]+nrm.y*.9,g[2]) for g in c],mist); [rod(M,e,f_,.42,alu) for e,f_ in zip(c,c[1:]+c[:1])]
    M.done(); P=Part('oats'); P.box(-12.6,42.9,49.6,-9,46.3,52.8,lgray,.4,3); P.cyl(-10.8,51.2,33,43,.34,shaftm,axis='y',seg=12); P.cyl(-10.8,51.2,31.2,33.2,.55,white,axis='y',seg=16); P.done(); SPOT['oat']=(-10.8,39,51.6); wire([(-9,44.8,51),(-5,46.2,51),(.4,47.6,52),(3.4,48.4,54),(4.2,49.3,56)],cwire,.18,key='oa')
def exhaust():
    """Short duct on the roof of the unit with the exhaust damper, and a hood with a bird screen. Its front is open in the base picture"""
    a,b=EX; e=.14; y0,y1=U+.9,U+12; P=Part('exd'); duct(P,a-e,y0,12-e,b+e,y1,36+e,'klr'+('f' if CLOSED else ''),skin); [P.box(a-1.4,y,10.8,b+1.4,y+.9,12,skin2,.05) or P.box(a-1.4,y,12,a-e,y+.9,37.2,skin2,.05) or P.box(b+e,y,12,b+1.4,y+.9,37.2,skin2,.05) for y in (U+.9,y1)]
    P.box(a-1.4,U+.9,36.2,b+1.4,U+1.8,37.2,skin2,.05)
    if not CLOSED: [P.box(x-.3,y0,35.6,x+.3,y1,36.2,galv2,0) for x in (a,b)]
    ha,hb,z0,z1=a-7,b+7,5,43; yt=U+19.6; P.box(ha,yt-.3,z0,hb,yt,z1,skin,.3); [P.box(*q,skin,.1) for q in ((ha,yt-6,z0,ha+.2,yt,z1),(hb-.2,yt-6,z0,hb,yt,z1),(ha,yt-6,z0,hb,yt,z0+.2),(ha,yt-6,z1-.2,hb,yt,z1))]
    [rod(P,(x,y1,z),(x,yt,z),.3,galv2) for x in (a,b) for z in (12,36)]; P.done(); S_=Part('screen'); [S_.box(ha+1+i*(hb-ha-2)/22,yt-6,z0+.4,ha+1.1+i*(hb-ha-2)/22,yt-5.9,z1-.4,mesh,0) for i in range(23)]; [S_.box(ha+.4,yt-6,z0+1+i*(z1-z0-2)/32,hb-.4,yt-5.9,z0+1.1+i*(z1-z0-2)/32,mesh,0) for i in range(33)]; S_.done()
def damper_oad(o):
    (y0,y1),(z0,z1)=OAY,OAZ; n=4; p=(y1-y0)/n; P=Part('oadb')
    for i in range(n): yy=y0+p*(i+.5); blade(P,DX,yy,p*.98,z0+.1,z1-.1,(1 if i%2 else -1)*88*o,alu); P.cyl(DX,yy,z0-1,z1+1.2,.34,shaftm,seg=14)
    P.done()
def damper_ead(o):
    a,b=EX; n=2; p=(b-a)/n; P=Part('eadb')
    for i in range(n): xx=a+p*(i+.5); blade(P,xx,EY,p*.97,12.2,35.8,90+(1 if i%2 else -1)*88*o,alu); P.cyl(xx,EY,11.6,37,.34,shaftm,seg=14)
    P.done()
def damper_rcd(o):
    a,b,z0,z1=RC; n=3; p=(b-a)/n; P=Part('rcdb')
    for i in range(n): xx=a+p*(i+.5); blade(P,xx,RCY,p*.97,z0+.1,z1-.1,90+(1 if i%2 else -1)*86*o,alu); P.cyl(xx,RCY,z0-1,z1+1.2,.34,shaftm,seg=14)
    P.done()
def damper_byd(o):
    n=3; p=(BY1-BY0)/n; P=Part('bydb')
    for i in range(n): yy=BY0+p*(i+.5); blade(P,C0+2.8,yy,p*.97,BZ0+.1,BZ1-.1,(1 if i%2 else -1)*86*o,alu); P.cyl(C0+2.8,yy,BZ0-.5,BZ1+.9,.3,shaftm,seg=14)
    P.done()
DAMP={'oad':damper_oad,'ead':damper_ead,'rcd':damper_rcd,'byd':damper_byd}
def damperframes():
    (y0,y1),(z0,z1)=OAY,OAZ; P=Part('oadf'); plate_open(P,'x',DX-3,DX+3,FI,M0,2,57.6,[(y0,y1,z0,z1)],galv2); P.done(); p=(y1-y0)/4; smallact(DX,y0+p*1.5,57.7,'oad',down=False); p=(EX[1]-EX[0])/2; smallact(EX[0]+p*1.5,EY,36.9,'ead',6.6,3.8,down=False)
    p=(RC[1]-RC[0])/3; smallact(RC[0]+p*1.5,RCY,45.2,'rcd',7,3.8); smallact(C0+2.8,BY0+(BY1-BY0)/6,57.6,'byd',6.4,3.6,down=False); P=Part('links')
    a,b,c,d=RC; [P.box(*q,galv2,.05) for q in ((a-.5,M0-5.2,c-.5,a,M0,d+.5),(b,M0-5.2,c-.5,b+.5,M0,d+.5),(a,M0-5.2,c-.5,b,M0,c),(a,M0-5.2,d,b,M0,d+.5))]; P.done(); wire([(DX-1.6,OAY[0]+13,58.6),(DX-2.6,OAY[0]+17,57.9),(DX-2.6,47.6,57.8),(DX-1,49.4,56)],gwire,.16,key='dw')
def filterrack(x0,x1,y0,y1,dirty):
    P=Part('rack'); [P.box(x0-.6,y,2,x1+.6,y+.9,57.4,galv2,.05) for y in (y0,y1-.9)]; P.done(); n=2; w=(57.4-2.4)/n; mm=media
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
# ---------------------------------------------------------------- the wheel in its cassette, with the bypass in front of it
def cassette():
    P=Part('cas'); z0,z1=2.2,CZ
    for x in (C0+.2,C1-.2): ring_sheet(P,x,FI+.1,TI-.1,z0,z1,WY,WZ,WR+.7,galv); plate_open(P,'x',x-.1,x+.1,FI+.1,M0,z1,CF,[(BY0,BY1,BZ0,BZ1)],galv); P.box(x-.1,M0,z1,x+.1,TI-.1,CF,galv,0)
    for y0,y1 in ((FI,FI+1),(TI-1,TI)): P.box(C0,y0,z0,C1,y1,CF,galv2,.08)
    for a,b in ((C0,C0+1.2),(C1-1.2,C1)): P.box(a,FI,CF-.8,b,TI,CF,galv2,.08)
    P.box(C0,FI,z0-.1,C1,TI,z0+.1,galv,0); P.box(C0+.3,FI,BZ0-.5,C1-.3,M0,BZ0-.3,galv,0); P.box(C0,M0-.2,BZ0-.5,C1,M0+.9,CF,galv2,.08)          # the tunnel of the bypass
    for a,b in ((C0-.5,XW0-.45),(XW1+.45,C1+.5)): P.box(a,WY-1.5,z0,b,WY+1.5,z1,galv2,.1)
    P.done(); G=Part('seal')                                              # brush seals: a ring around the wheel and two strips across its middle
    for x0,x1 in ((XW0-.75,XW0-.12),(XW1+.12,XW1+.75)): turned(G,[(WR-.75,x0),(WR+.9,x0),(WR+.9,x1),(WR-.75,x1),(WR-.75,x0)],gasket,'x',WY,WZ,96,smooth=False)
    for a,b in ((XW0-.8,XW0-.1),(XW1+.1,XW1+.8)): [G.box(a,q0,WZ-WR+.4,b,q1,WZ+WR-.4,gasket,0) for q0,q1 in ((WY-2.2,WY-1.5),(WY+1.5,WY+2.2))]
    G.done(); B=Part('hubb'); [B.cyl(WY,WZ,*q,1.7,cast,axis='x',seg=28) for q in ((C0-1.3,C0-.4),(C1+.4,C1+1.3))]; [B.cyl(WY,WZ,*q,.6,shaftm,axis='x',seg=20) for q in ((C0-1.8,C0-1.2),(C1+1.2,C1+1.8))]; [B.cyl(WY+a,WZ+b,C0-.75,C0-.45,.32,inox,axis='x',seg=6,smooth=False) for a in (-1.05,1.05) for b in (-3,3)]; B.done(); SPOT['byp']=(C0+2.8,36,CF); SPOT['wheel']=(XW0,WY+9,WZ+6)
def wheel(turn_):
    """The rotor: rim, eight pieces of matrix, spokes, hub. turn_ in degrees"""
    W=Part('wheel'); turned(W,[(2.2,XW0+.12),(WR-.5,XW0+.12)],matrix,'x',WY,WZ,96,smooth=False); turned(W,[(WR-.5,XW1-.12),(2.2,XW1-.12)],matrix,'x',WY,WZ,96,smooth=False)
    turned(W,[(WR-.55,XW0),(WR,XW0),(WR,XW1),(WR-.55,XW1),(WR-.55,XW0)],galv if PASS!='frost' else spoke,'x',WY,WZ,120); turned(W,[(.7,XW0-.25),(2.5,XW0-.25),(2.9,XW0+.1),(2.9,XW1-.1),(2.5,XW1+.25),(.7,XW1+.25)],spoke,'x',WY,WZ,40)
    for i in range(8):
        a=turn_+i*45; rbox(W,(XW0+XW1)/2,WY+(WR+2.4)/2,WZ,XW1-XW0-.02,WR-2.6,.8,spoke,a,'x',.06,(0,WY,WZ))
        t=rad(a); [W.cyl(WY+r*math.cos(t),WZ+r*math.sin(t),XW0-.12,XW0+.05,.2,steel,axis='x',seg=6,smooth=False) for r in (4.4,WR-1.6)]
        t=rad(a+22.5); W.cyl(WY+(WR-.05)*math.cos(t),WZ+(WR-.05)*math.sin(t),(XW0+XW1)/2-1.1,(XW0+XW1)/2-.7,.5,steel,axis='x',seg=6,smooth=False) if 0 else None
    W.done()
PY,PZ,PR=57.6,51.6,1.5; BX=XW1-1.1
def drive_(torn):
    """Gear motor in the upper front of the cassette, its belt goes around the rim of the wheel"""
    if not torn:
        R0,R1=WR+.18,PR; d=math.hypot(PZ-WZ,PY-WY); th=math.atan2(PY-WY,PZ-WZ); g=math.acos((R0-R1)/d); pts=[]
        for i in range(97): a=th+g+(math.tau-2*g)*i/96; pts.append((WY+R0*math.sin(a),WZ+R0*math.cos(a)))
        for i in range(13): a=th-g+2*g*i/12; pts.append((PY+R1*math.sin(a),PZ+R1*math.cos(a)))
        c=bpy.data.curves.new('belt','CURVE'); c.dimensions='3D'; c.bevel_depth=.3*S; c.bevel_resolution=4; c.materials.append(belt); s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
        for p,(y,z) in zip(s.points,pts): p.co=(*v(BX,y,z),1)
        s.use_smooth=True; link(bpy.data.objects.new('belt',c))
    else: wire([(BX-.6,PY+1.9,PZ-.4),(BX+.4,PY+1.2,PZ+1.7),(BX+.6,PY-1.6,PZ+2.2),(BX-1.4,52,PZ+2.8),(BX-3,51.4,PZ+2.2),(BX-3.4,51.4,PZ+4.4),(BX-.6,51.4,PZ+5),(BX+1.4,51.4,PZ+3.4),(BX+.4,51.5,PZ+1)],belt,.3,key='torn')
    M=Part('gm'); turned(M,[(.5,BX-.8),(PR+.35,BX-.8),(PR+.35,BX-.45),(PR-.15,BX),(PR+.35,BX+.45),(PR+.35,BX+.8),(.5,BX+.8)],alu,'x',PY,PZ,36); M.cyl(PY,PZ,BX-1,C1+1,.45,shaftm,axis='x',seg=16); M.box(C1-.1,PY-3,PZ-3,C1+.4,PY+4.4,PZ+3,galv2,.1); M.box(C1+.4,PY-2.4,PZ-2.4,C1+4.2,PY+2.4,PZ+2.4,cast,.4,3)
    turned(M,[(.1,C1+4),(2.3,C1+4.2),(2.5,C1+4.8),(2.5,C1+10.6),(2.2,C1+11.2),(.1,C1+11.4)],motorm,'x',PY,PZ,36); [rbox(M,C1+7.6,PY+2.55,PZ,5,.35,.14,motorm,i*18,'x',0,(0,PY,PZ)) for i in range(20)]; M.box(C1+5.6,PY+2.2,PZ-1.5,C1+9,PY+4,PZ+1.5,motorm,.25); [M.cyl(PY+a,PZ+b,C1+.3,C1+.7,.3,inox,axis='x',seg=6,smooth=False) for a in (-2.6,3.6) for b in (-2.5,2.5)]; M.done(); SPOT['gm']=(C1+7,PY,PZ+2.7); SPOT['belt']=(BX,WY+14,WZ+18)
    whip([(C1+9,PY+3.4,PZ),(C1+12,PY+5,PZ),(C1+14,PY+12,PZ-6),(C1+15,TI-1.6,PZ-8),(90,TI-1.6,PZ-8)],.34,lqt)
    a=rad(40); u=Vector((0,math.cos(a),math.sin(a))); c=Vector((BX+.2,WY,WZ)); Q=Part('prox'); Q.cyl(0,0,0,3.4,.5,steel,axis='x',seg=20); Q.cyl(0,0,-.35,0,.42,wo,axis='x',seg=20); [Q.cyl(0,0,k,k+.3,.95,brs,axis='x',seg=6,smooth=False) for k in (1.1,1.8)]; Q.cyl(0,0,3.4,4.2,.36,black,axis='x',seg=14); place(Q,c+u*(WR+.75),u)     # rotation sensor: it counts a target on the rim
    q=c+u*(WR+2.2); B=Part('pbr'); B.box(q.x-.9,q.y-.12,q.z-1.4,C1-.4,q.y+.12,45,galv2,.03); B.done(); e=c+u*(WR+5); SPOT['prox']=tuple(e); wire([tuple(e),(e.x+1,e.y+1.6,e.z+.8),(C1-.7,e.y+2.4,48),(C1-.6,TI-2,50)],wk,.17,key='prx')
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
    blower(EF,180,U-EF[1],'ef'); blower(SF,90,H0-SF[0],'sf'); P=Part('ffeet')
    for (cx,y) in ((EF[0],M1),(SF[0],FI)):
        for z in (FZ0+.6,FZ1-1.8): P.box(cx-9,y,z,cx+9,y+.25,z+1.4,galv2,0); [P.box(x-.15,y,z,x+.15,y+(4.6 if y==M1 else 2.4),z+1.4,galv2,0) for x in (cx-7,cx+7)]
    P.done(); whip([(EF[0]+2.6,EF[1]-1.6,FZ1+2),(EF[0]+7,EF[1]-6,FZ1+3.6),(EF[0]+12,M1+2,FZ1+2),(EF[0]+15,M1+.7,24),(EF[0]+16,M1+.7,5),(EF[0]+16,M1+4,3.2),(EF[0]+16,TI-2,3.2)],.36,lqt); whip([(SF[0]-2.6,SF[1]+1.6,FZ1+2),(SF[0]-6,SF[1]+8,FZ1+4),(SF[0]-7,M0-2,FZ1+8),(SF[0]-7,M0+.4,FZ1+10)],.36,lqt)
# ---------------------------------------------------------------- cooling: coil, reheat coil, pan with its float switch
def coil(x0,x1,rows,ty,fin,ends=True):
    y0,y1,z0,z1=CY0,CY1,CZ0,CZ1; P=Part('coil'); n=150; st=(z1-z0)/n; [P.box(x0,y0+.4,z0+i*st+.08,x1,y1-.4,z0+i*st+.2,fin,0) for i in range(n)]; P.box((x0+x1)/2-.2,y0+.4,z0,(x0+x1)/2+.2,y1-.4,z1,galv2,0)
    for z in (z0-.6,z1): P.box(x0-.4,y0,z,x1+.4,y1,z+.5,galv,.05)
    for y in (y0-.3,y1-.1): P.box(x0-.5,y,z0-.7,x1+.5,y+.4,z1+.6,galv,.05)
    P.done(); q=Part('ub'); px=(x1-x0)/rows; pts={}
    for r in range(rows):
        k=0; cy=y0+1+(ty/2 if r%2 else 0)
        while cy<y1-1: pts[r,k]=(x0+(r+.5)*px,cy); q.cyl(*pts[r,k],z1+.4,z1+.8,.27,cop,seg=12); cy+=ty; k+=1
    q.done(); return pts,z1+.6
def bend(a,b,z): wire([(*a,z),(a[0]+(b[0]-a[0])*.06,a[1]+(b[1]-a[1])*.06,z+.7),((a[0]+b[0])/2,(a[1]+b[1])/2,z+1.15),(b[0]-(b[0]-a[0])*.06,b[1]-(b[1]-a[1])*.06,z+.7),(*b,z)],cop,.26,key='u')
TX=(85,30.2,54); LZ=57.2; SUY,LIY,HGY=24.2,26.1,27.3                  # expansion valve; the lines along the front: suction, liquid, hot gas
def cooling():
    pts,z=coil(CC0,CC1,4,1.25,fine); n=max(k for r,k in pts if r==0)+1
    for (r,k),p in pts.items():
        if r in (0,2) and k%2==1 and (r,k+1) in pts: bend(p,pts[r,k+1],z)
        if r in (1,) and (2,k) in pts and k%2==0: bend(p,pts[2,k],z)
    hx,hz=CC0-.9,52.4; P=Part('hdr'); P.cyl(hx,hz,CY0+.6,CY1-1,.62,cop,axis='y',seg=22); P.done()
    for k in range(0,n,2): cx,cy=pts[0,k]; wire([(cx,cy,z),(cx-.2,cy,z+1.6),(hx,cy,hz)],cop,.25,key='sf')
    tx,ty_,tz=TX; q=Part('txv'); q.cyl(0,0,-1.6,1.5,.75,brs,axis='x',seg=18); q.cyl(0,0,1.5,2.6,.5,brs,axis='x',seg=18,r2=1); q.cyl(0,0,2.6,3,1,brs,axis='x',seg=18); hexa(q,-2.3,-1.5,.8,brs); q.cyl(0,0,.5,1.9,.5,brs,axis='z',seg=14); q.cyl(0,0,1.8,2.7,1.35,inox,axis='z',seg=26); place(q,(tx,ty_,tz),(0,1,0),(0,0,1)); SPOT['txv']=(tx,ty_,tz+2.8); m=8
    for i in range(m):                                               # the distributor feeds every part of the coil with the same amount
        cy=CY0+2+(CY1-CY0-4)*i/(m-1); a=i*math.tau/m; near=min((p for (r,k),p in pts.items() if r==3),key=lambda p:abs(p[1]-cy)); wire([(tx+.6*math.cos(a),ty_+3,tz+.6*math.sin(a)),(tx+1*math.cos(a)-.2,ty_+5.2+abs(cy-ty_-5)*.08,tz+.9*math.sin(a)-.2),((tx+near[0])/2+.6,(near[1]+ty_+6)/2,z+3.4),(near[0]+.5,near[1],z+1.4),(*near,z)],cop,.13,key='dist')
    wire([(tx,ty_,tz+2.2),(tx-2,ty_-1.6,tz+2),(CC0+2,ty_-3,55.4),(hx,ty_-3,hz+1)],cop,.07,key='bulb'); b=Part('bulb'); b.cyl(hx,hz+.8,ty_-5,ty_-2,.3,cop,axis='y',seg=14); b.done(); SPOT['coil']=(CC0+2.6,40,CZ1+2)
    P=Part('pan'); pa,pb,z1=CC0-2.6,CC1+4.4,56                         # stainless pan, its floor falls to the front
    flat(P,((pa,23.7,2.4),(pb,23.7,2.4),(pb,22.5,z1),(pa,22.5,z1)),stain); flat(P,((pa,24.9,2.4),(pa,24.9,z1),(pa,22.5,z1),(pa,23.7,2.4)),stain); flat(P,((pb,24.9,2.4),(pb,24.9,z1),(pb,22.5,z1),(pb,23.7,2.4)),stain); P.box(pa,22.4,z1,pb,24.9,z1+.15,stain,0); P.done(); P=Part('fls')
    fx=CC1+3; P.cyl(fx,z1-1.6,23.2,25.4,.5,white,axis='y',seg=18); P.cyl(fx,z1-1.6,25.2,28,.2,shaftm,axis='y',seg=10); P.box(fx-1,27.4,z1-2.4,fx+1,29.2,z1-.8,wo,.25,3); P.done(); SPOT['flt']=(fx,28.3,z1-.6); wire([(fx,29,z1-1.6),(fx+1,33,z1-1),(fx+1.6,44,z1-1),(fx+2,M0,z1-2)],wk,.13,key='fls')
    dx=CC0+.6; P=Part('trap'); tube([(dx,22.9,z1),(dx,22.9,64)],pvc,.5,1); tube([(dx,22.9,64),(dx+3,22.9,64),(dx+3,15.6,64),(dx+6,15.6,64),(dx+6,19.6,64),(dx+11,19.6,64),(dx+11,2.2,64),(dx+11,2.2,RF+4)],pvc,.5,.9); P.cyl(dx+6,64,19.6,21.4,.5,pvc,axis='y',seg=14); P.done(); SPOT['trap']=(dx+4.5,16,64.6); SPOT['pan']=(CC0+1,23.4,z1+.3)
    pts,z=coil(RH0,RH1,2,1.25,finh); hz=51.4                           # reheat: hot gas in at the top, liquid out at the bottom
    for k in range(0,200):
        if (0,k) in pts and (1,k) in pts: bend(pts[0,k],pts[1,k],z)
    for x,a,b,key in ((RH1-.6,CY0+1,CY1-1.2,'i'),): P=Part('hdr2'); P.cyl(x+1.3,hz,a,b,.5,cop,axis='y',seg=20); P.done(); [wire([(*pts[1,k],z),(pts[1,k][0]+.3,pts[1,k][1],z+1),(x+1.3,pts[1,k][1],hz)],cop,.2,key='rf') for k in range(0,40,3) if (1,k) in pts]
    SPOT['rhc']=(RH1,41,CZ1+2)
# ---------------------------------------------------------------- condensing section
CX,CZC=169,46; RV=(169,47.6,46)                                   # compressor and the valve that sends hot gas to the reheat coil
def compressor():
    x,z=CX,CZC; y=F+.4; P=Part('comp'); r=4.3
    for a in range(4): t=rad(45+90*a); P.cyl(x+5.1*math.cos(t),z+5.1*math.sin(t),y,y+1.3,.8,rub,axis='y',seg=18); P.cyl(x+5.1*math.cos(t),z+5.1*math.sin(t),y+1.3,y+2.2,.32,steel,axis='y',seg=8)
    P.box(x-5.3,y+1.3,z-5.3,x+5.3,y+1.6,z+5.3,compm,.1); turned(P,[(.1,y+1.6),(3.5,y+1.7),(r,y+2.6),(r,y+16),(r+.25,y+16.1),(r+.25,y+17.2),(r,y+17.4),(3.8,y+18.8),(2.4,y+20),(.1,y+20.4)],compm,'y',x,z,56); P.box(x-2,y+9.6,z+r-.5,x+2,y+14,z+r+1.9,slate,.35,3); P.done(); whip([(x+2,y+12.6,z+r+.8),(x+4.4,y+13.4,z+r+1),(x+6,y+19,z+r-1),(x+3,y+30,z+3),(CON+6,70,z+6),(CON+.2,71,z+8)],.36,lqt); face_at('comp1',(x,y+6.4,z+r+.08),(0,0,1),3.4); SPOT['comp']=(x,y+11.8,z+r+2)
def condenser():
    P=Part('ccoil'); x0,x1=L-7,L-2.6; n=110
    for i in range(n): z=3+i*(D-7)/n; P.box(x0,F+2,z,x1,U-3,z+.14,finc,0)
    for i in range(64): x=CON+.3+i*(L-CON-8.3)/64; P.box(x,F+2,2.4,x+.14,U-3,6.6,finc,0)
    P.box(x0+1.6,F+2,3,x1-1.6,U-3,D-4,mgray,0); P.box(x0-.4,F+.4,D-4.4,x1+.4,U-1.6,D-3.8,galv,.05); [P.cyl(x,F+3.4+i*2.2,D-3.8,D-3.3,.26,cop,seg=10) for x in (x0+1.2,x1-1.2) for i in range(26)]; P.done(); [wire([(x0+1.2,y,D-3.6),(x0+1.4,y,D-2.9),(x1-1.4,y,D-2.9),(x1-1.2,y,D-3.6)],cop,.25,key='cu') for y in [F+3.4+i*2.2 for i in range(26)]]
    G=Part('guard'); [G.box(L-1.3,F+3+i*(U-F-7)/23-.09,2,L-1.12,F+3+i*(U-F-7)/23+.09,D-2,black,0) for i in range(24)]; [G.box(L-1.1,F+2,3+i*(D-6)/8-.09,L-.92,U-3,3+i*(D-6)/8+.09,black,0) for i in range(9)]; G.done()
    x,z,R=CFX,CFZ,CFR; P=Part('fmot'); turned(P,[(.1,63.6),(2.8,63.8),(3.1,64.6),(3.1,70.6),(2.8,71.4),(.5,71.6),(.5,75)],motorm,'y',x,z,40); [P.box(x+math.cos(a)*3.1-.1,65,z+math.sin(a)*3.1-.1,x+math.cos(a)*3.7+.1,70,z+math.sin(a)*3.7+.1,motorm,0) for a in [i*math.tau/16 for i in range(16)]]; P.done(); Q=Part('fbr')
    for a in range(4): t=rad(45+90*a); rod(Q,(x+3*math.cos(t),68,z+3*math.sin(t)),(x+(R+.2)*math.cos(t),U-.6,z+(R+.2)*math.sin(t)),.3,galv2)
    Q.done(); q=Part('ring'); turned(q,[(R+.4,U+.9),(R,U+2.4),(R-.2,U+2.8)],skin,'y',x,z,72); turned(q,[(R+.4,U),(R+.1,U-3)],galv,'y',x,z,72); q.done(); SPOT['cf']=(x,U+3.4,z+4); SPOT['cond']=(L-5,52,D-3)
def grille():
    x,z,R=CFX,CFZ,CFR; P=Part('grille')
    for i in range(8): r=2.6+i*(R-2.6)/7; turned(P,[(r+.11*math.cos(q*math.tau/6),U+3+(R-r)*.03+.11*math.sin(q*math.tau/6)) for q in range(7)],black,'y',x,z,56)
    for a in range(8): t=rad(22.5+45*a); rod(P,(x+1.4*math.cos(t),U+3.3,z+1.4*math.sin(t)),(x+(R+.1)*math.cos(t),U+2.9,z+(R+.1)*math.sin(t)),.13,black)
    P.cyl(x,z,U+3.2,U+3.5,2.4,black,axis='y',seg=30); P.done()
def prop(turn_):
    x,z=CFX,CFZ; W=Part('prop'); W.cyl(x,z,75,78,2.5,hub,axis='y',seg=30)
    for k in range(4):
        a0=rad(turn_+k*90); rows=[]
        for i in range(8):
            t=i/7; r=2.3+(CFR-2.8)*t; w=rad(38-9*t)*(4.6/(3.2+r*.5)); pit=1.9-.9*t; rows.append([W.bm.verts.new(v(x+r*math.cos(a0+q*w+.18*t),76.6+q*pit,z+r*math.sin(a0+q*w+.18*t))) for q in (-1,-.5,0,.5,1)])
        W._finish([W.bm.faces.new((p[j],p[j+1],q[j+1],q[j])) for p,q in zip(rows,rows[1:]) for j in range(4)],pblade,True)
    W.done()
def press(p,d,top,name):
    P=Part('ps'); P.cyl(0,0,0,.9,.35,brs,axis='x',seg=10); P.cyl(0,0,.9,2.3,.75,psw,axis='x',seg=20); P.cyl(0,0,2.3,2.8,.55,top,axis='x',seg=16); place(P,p,d); SPOT[name]=tuple(Vector(p)+Vector(d)*3)
def piping():
    x,z,y=CX,CZC,F+20.4; hx,hz=CC0-.9,52.4
    rx=159.4; tube([(hx,CY0+1.6,hz),(hx,SUY,hz),(hx,SUY,LZ),(rx,SUY,LZ),(rx,33,LZ),(rx,33,z),(x-3.6,33,z)],arma,1.05,1.8); tube([(rx,33,LZ-3),(rx,41,LZ-3)],cop,.2,.8); press((rx,40.6,LZ-3),(0,0,1),wb,'lp')
    tube([(x,y,z),(x,RV[1]-1.6,z)],cop,.4,1); q=Part('rhv'); q.cyl(x,z,RV[1]-1.8,RV[1]+1.8,1.05,brs,axis='y',seg=24); q.cyl(RV[1],z,x-2.6,x+2.6,.75,brs,axis='x',seg=20); q.cyl(x,RV[1],z,z+2.2,.8,brs,seg=20); q.box(x-1.9,RV[1]-1.9,z+2.2,x+1.9,RV[1]+2.6,z+6.4,slate,.4,3); q.box(x-1.3,RV[1]-1.3,z+6.3,x+1.3,RV[1]+.4,z+6.6,lgray,.1); q.done(); SPOT['rhv']=(x,RV[1],z+6.7)
    tube([(x+2.4,RV[1],z),(176,RV[1],z),(176,66,z),(176,66,49),(L-6.6,66,49)],cop,.36,1.2); press((176,58,z+.3),(0,0,1),red,'hp')                       # to the condenser
    hx2=157.4; tube([(x-2.4,RV[1],z),(hx2,RV[1],z),(hx2,RV[1],LZ),(hx2,HGY,LZ),(92.8,HGY,LZ),(92.8,46.4,LZ),(92.8,46.4,51.4),(RH1+.7,46.4,51.4)],cop,.33,1.2)           # hot gas to the reheat coil
    tube([(RH1+.7,CY0+1.6,51.4),(RH1+.7,CY0+.6,51.4),(RH1+.7,CY0+.6,LZ-1.4),(94.6,CY0+.6,LZ-1.4),(94.6,LIY+.05,LZ-1.4),(94.6,LIY,LZ)],cop,.25,.7)
    dz=54.6; dy=LIY; tube([(L-6.6,27.8,D-7.4),(177.2,27.8,D-7.4),(177.2,dy,D-7.4),(177.2,dy,dz),(157,dy,dz),(157,dy,LZ),(TX[0]+4,LIY,LZ),(TX[0],LIY,TX[2]),(TX[0],TX[1]-2.2,TX[2])],cop,.25,.7); P=Part('drier'); turned(P,[(.3,167.4),(.6,167.8),(1.25,168.5),(1.25,172.4),(.6,173.2),(.3,173.6)],drierm,'x',dy,dz,30); turned(P,[(.3,162.2),(.7,162.4),(.7,164.6),(.3,164.8)],brs,'x',dy,dz,20); P.cyl(163.5,dy,dz+.5,dz+1,.62,inox,seg=22); P.cyl(163.5,dy,dz+.95,dz+1.05,.44,sightm,seg=22); P.done(); SPOT['drier']=(170.4,dy,dz+1.4); SPOT['sight']=(163.5,dy,dz+1.2)
# ---------------------------------------------------------------- gas heat: four burners fire into bent tubes, a small fan pulls the flue gas through
HXS=(123.2,127.2,131.2,135.2); HY=(31.4,35.8,40.2,44.6)
def heat():
    V=Part('vest'); plate_open(V,'z',HV-.2,HV+.2,H0+.2,H1-.2,FI,M0,[(H0+1.4,H0+12.6,33.6,42.6)],galv); [V.box(*q,foamb,0) for q in ((H0+1.3,33.5,HV-.3,H0+12.7,33.65,HV+.3),(H0+1.3,42.55,HV-.3,H0+12.7,42.7,HV+.3),(H0+1.3,33.5,HV-.3,H0+1.45,42.7,HV+.3),(H0+12.55,33.5,HV-.3,H0+12.7,42.7,HV+.3))]; V.done()          # a piece of the burner wall is cut out to show the tubes
    for x in HXS: tube([(x,HY[0],HV+.2),(x,HY[0],6.4),(x,HY[1],6.4),(x,HY[1],37.4),(x,HY[2],37.4),(x,HY[2],6.4),(x,HY[3],6.4),(x,HY[3],HV+.2)],hxm,1,(HY[1]-HY[0])*.499,'hx',6)
    B=Part('burn'); bz=HV+5
    for x in HXS: turned(B,[(1.02,HV+.5),(1.02,HV+.2)],burnm,'z',x,HY[0],28); turned(B,[(.95,bz-1),(.72,bz),(.72,bz+3),(1.05,bz+4),(1.05,bz+4.4)],burnm,'z',x,HY[0],26); B.cyl(x,HY[0],bz+4.6,bz+6.6,.3,brs,seg=12)
    B.box(HXS[0]-2,HY[0]-1.5,bz-.1,HXS[-1]+2,HY[0]-1.3,bz+3.6,burnm,0); [B.box(x-.1,HY[0]-1.5,bz+.4,x+.1,HY[0]-.6,bz+3.2,burnm,0) for x in HXS]; B.cyl(HY[0],bz+6.8,HXS[0]-1.6,HXS[-1]+.6,.55,manif,axis='x',seg=20); B.done(); SPOT['burn']=(HXS[1],HY[0],HV+2); SPOT['hx']=(HXS[1],HY[1]+2,38)
    I=Part('ign'); I.cyl(HXS[0]-.7,HY[0]+1,bz-2.6,bz-.2,.22,white,seg=10); I.done(); wire([(HXS[0]-.7,HY[0]+1,bz-.2),(HXS[0]-1.4,HY[0]+3,bz+1),(H0+.9,42,55),(H0+.9,M0,54)],wo,.16,key='ign'); wire([(HXS[-1]+.5,HY[0]+.9,bz-2),(HXS[-1]+1.2,HY[0]+3,bz+1),(H1-.9,42,55),(H1-.9,M0,54)],ww,.12,key='flame'); SPOT['ign']=(HXS[0]-.7,HY[0]+1,bz-1.4); SPOT['flame']=(HXS[-1]+.5,HY[0]+.9,bz-1)
    gx,gy,gz=134.8,37.4,bz+6.6; G=Part('gv'); G.box(gx-1.9,gy-2.4,gz-1.7,gx+1.9,gy+2.4,gz+1.5,gvb,.3); G.box(gx-3.4,gy-1.7,gz-1.3,gx-1.8,gy+1.7,gz+1.1,black,.3); G.cyl(gx,gz,gy-3,gy-2.3,.75,brs,axis='y',seg=18); G.cyl(gx,gy,gz+1.5,gz+2.2,.75,brs,seg=18); G.done(); SPOT['gv']=(gx,gy+1,gz+1.7); tube([(gx,gy-2.6,gz),(gx,HY[0],gz)],gasp,.5,.6); wire([(gx-3.2,gy+1,gz),(gx-4.4,gy+5,gz),(H1-1.4,46.6,55),(H1-1.4,M0,54)],wy,.13,key='gvw')
    C=Part('coll'); C.box(HXS[0]-2.2,HY[3]-2.1,HV+.3,HXS[-1]+2.2,HY[3]+2.3,HV+3.4,galv,.15); ix=126.4; turned(C,[(3.5,HV+3.4),(3.5,HV+6),(.1,HV+6)],ind,'z',ix,HY[3]+.1,44); turned(C,[(1.7,HV+6),(1.7,HV+9.4),(1.4,HV+9.8),(.1,HV+9.8)],motorm,'z',ix,HY[3]+.1,32); C.box(ix+1,HY[3]-1.9,HV+3.6,ix+4.6,HY[3]+2,HV+5.8,ind,.2); C.box(ix+3,HY[3]-1.6,HV+4,ix+4.4,HY[3]+1.7,D-1,ind,.15); C.done(); SPOT['ind']=(ix,HY[3],HV+10)
    S_=Part('psw'); S_.cyl(134.8,44.8,HV+3.4,HV+4.8,1.6,pswb,seg=32); S_.cyl(134.8,44.8,HV+4.7,HV+5.3,.85,black,seg=20); S_.done(); tube([(134.8,44.8,HV+5),(132.8,46.4,HV+6),(130,46.6,HV+6),(128.6,46,HV+5.6)],tubr,.2,1); SPOT['ps']=(134.8,44.8,HV+5.4)
    Q=Part('limit'); Q.cyl(H1-3.2,39.6,HV+.2,HV+.6,1.3,galv2,seg=28) if 0 else None; Q.cyl(122.4,47.9,HV+.2,HV+.6,1.1,galv2,seg=28); Q.cyl(122.4,47.9,HV+.6,HV+1.4,.8,black,seg=28); Q.done(); SPOT['limit']=(122.4,47.9,HV+1.6)
def flame():
    """Blue flames between the burners and the tubes"""
    m=mat('flameb','#2f7dff',1); m.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=lin('#3f8cff'); m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=9; w=mat('flamec','#bfe2ff',1); w.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=lin('#cfe8ff'); w.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=16
    P=Part('flame')
    for x in HXS: turned(P,[(.1,HV-3),(.5,HV-1),(.78,HV+1.4),(.8,HV+3.2),(.66,HV+4.05),(.1,HV+4.1)],m,'z',x,HY[0],28); turned(P,[(.1,HV+.9),(.44,HV+2.2),(.5,HV+4.12),(.1,HV+4.14)],w,'z',x,HY[0]+.02,20)
    P.done(); l=bpy.data.lights.new('fl','AREA'); l.energy=5; l.color=lin('#6fa8ff')[:3]; l.size=12*S; l.shape='RECTANGLE'; l.size_y=2*S; o=bpy.data.objects.new('fl',l); sc.collection.objects.link(o); o.location=v(129,HY[0]+2.4,HV+4); o.rotation_euler=(v(129,HY[0],HV+1)-v(129,HY[0]+2.4,HV+4)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
def flood():
    """The drain is clogged: the pan is full to its edge"""
    m=mat('floodw','#79b4d4',.05,0,trans=.35); P=Part('flood'); pa,pb=CC0-2.45,CC1+4.25; P.box(pa,24.1,2.6,pb,24.62,55.9,m,0); P.done()
# ---------------------------------------------------------------- control box in the upper front: controller, drives of the three motors, contactors, ignition
def controls():
    x0,x1,y0,y1,z=92.8,137,54.4,78.6,46; P=Part('cbx'); P.box(x0,y0,z-1,x1,y1,z,galv,.05); [P.box(*q,galv,.05) for q in ((x0,y0,z,x0+.2,y1,D-2.2),(x1-.2,y0,z,x1,y1,D-2.2),(x0,y0,z,x1,y0+.2,D-2.2),(x0,y1-.2,z,x1,y1,D-2.2))]; P.box(x0+.8,y0+.8,z,x1-.8,y1-.8,z+.3,white,.05); P.done(); x0+=2.6
    cx,cy=x0+8.2,y1-6.6; P=Part('ctlb'); P.box(x0+1.5,cy-4.8,z+.3,x0+14.9,cy+4.8,z+2.4,lgray,.3,3); P.done(); face_at('ctl',(cx,cy,z+2.5),(0,0,1),12.8); SPOT['ctl']=(cx,cy,z+2.6); SPOT['led']=(x0+4.3,cy-2.5,z+2.7)
    T_=Part('trf'); a=x0+1.8; T_.box(a,y0+1.6,z+.3,a+4.4,y0+6.8,z+3.3,trfm,.2); T_.box(a+.6,y0+2.2,z+1,a+3.8,y0+6.2,z+3.9,cop,.3)
    b=x0+8; T_.box(b-.4,y0+2.8,z+.3,b+9.2,y0+3.8,z+.7,steel,0); [T_.box(b+i*.74,y0+1.8,z+.6,b+i*.74+.66,y0+4.9,z+2.1,(lgray,lgray,wb,lgray,wr,lgray,lgray,wg,lgray,lgray,wy,lgray)[i],.06) for i in range(12)]; T_.done()
    face_at('igc',(x0+14.4,y0+8.2,z+2),(0,0,1),4.6); Q=Part('ig'); Q.box(x0+11.9,y0+6.3,z+.3,x0+16.9,y0+10.1,z+1.9,black,.15); Q.done(); SPOT['igc']=(x0+14.4,y0+8.2,z+2.1)
    bx,by=x0+5,y0+10.2; P=Part('bpt'); P.cyl(bx,by,z+.3,z+2.3,1.9,lgray,seg=44); P.cyl(bx,by,z+2.2,z+2.5,2,black,seg=44); P.done(); face_at('dp',(bx,by,z+2.55),(0,0,1),3.4); SPOT['bp']=(bx,by,z+2.7); tube([(bx-1,by-1.8,z+1.2),(bx-1,y0+7.4,z+1.2),(x0+1,y0+7.4,z+1.2),(x0+1,y0-.2,z+1.2),(x0+1,M0-2,z+1.2)],tb,.17,.7); tube([(bx+1,by-1.8,z+1.2),(bx+1,y0+7.9,z+1.2),(x0+9,y0+7.9,z+1.2)],tb,.17,.7)
    for i,(n,k) in enumerate((('drvs','vs'),('drve','ve'),('drvw','vw'))): a=x0+18+i*6.7; V=Part('vfd'); V.box(a,y1-11.6,z+.3,a+6,y1-1.8,z+4.2,lgray,.3,3); V.done(); face_at(n,(a+3,y1-6.7,z+4.3),(0,0,1),5.5); SPOT[k]=(a+3,y1-4.6,z+4.4)
    d=Part('wd'); [d.box(*q,ductm,.05) for q in ((x0+17.9,y1-14.2,z+.3,x0+38,y1-12.5,z+2),(x0+1.5,y1-14,z+.3,x0+17,y1-12.4,z+2))]; d.done()
    for i in range(2): a=x0+20+i*3.4; q=Part('cont'); q.box(a-1.3,y0+2.2,z+.3,a+1.3,y0+7,z+3.1,black,.12); q.box(a-1,y0+3.5,z+3,a+1,y0+5.6,z+3.5,white,.1); [q.cyl(a+e,y0+f,z+2.9,z+3.25,.22,brs,seg=8) for e in (-.75,0,.75) for f in (2.7,6.5)]; q.done(); SPOT['k%d'%(i+1)]=(a,y0+4.6,z+3.6)
    H=Part('tb'); a=x0+28; H.box(a,y0+2.2,z+.3,a+6.4,y0+6,z+2.1,black,.15); [H.cyl(a+1.2+i*2,y0+4.1,z+2,z+2.5,.55,brs,seg=14) for i in range(3)]; H.done()
    for i,m in enumerate((wk,wr,wb)): wire([(a+1.2+i*2,y0+4.3,z+2.5),(a+1+i*2,y0+6.6,z+3.1),(a+.6+i*1.8,y1-13.4,z+2.4)],m,.17,key='pw'); wire([(x0+19.25+i*.75,y0+6.7,z+3.2),(x0+19.4+i*.8,y0+8.4,z+3.3),(x0+19.6+i*.9,y1-13.4,z+2.4)],m,.14,key='pw2')
    for i,m in enumerate((wr,wk,wb,wy,ww,wo,wg)): a=x0+3.2+i*1.3; wire([(a,cy-4.3,z+2.2),(a+.2,y1-12.2,z+2.9),(a+.3,y1-13,z+2.2)],m,.1,key='pn'); wire([(b+.4+i*.74,y0+4.7,z+2),(b+.5+i*.72,y0+5.6,z+2.7),(b+.9+i*.5,y1-13.6,z+2.2)],m,.1,key='pn2')
    face_at('warnv',(x1-3.6,y0+4.1,z+.45),(0,0,1),4.8)
# ---------------------------------------------------------------- sensors
def sensors():
    def probe(x,y,z,up,l,name,w=1.5):
        P=Part('prb'); s=1 if up else -1; P.box(x-w,min(y,y+s*2.4),z-1.3,x+w,max(y,y+s*2.4),z+1.3,lgray,.3,3); P.cyl(x,z,min(y+s*2,y+s*(2+l)),max(y+s*2,y+s*(2+l)),.17,shaftm,axis='y',seg=12); P.done(); SPOT[name]=(x,y+s*1.2,z+1.4)
    probe(38.6,M1,47,True,8,'eat'); probe(146.5,TI,47,False,9,'rat',2); probe(84.6,M0,44,False,10,'cat',1.3)
    x=56.4; way=[]                                                       # averaging sensor behind the wheel: a long copper tube on clips, because the air is not equally warm everywhere
    for i in range(6): y=FI+4+i*3.3; way+=[(x,y,6 if i%2==0 else 52),(x,y,52 if i%2==0 else 6)]
    tube(way,cop,.15,.9); P=Part('avg'); P.box(x-.9,M0-5,53,x+2.3,M0-1.2,56,lgray,.3,3); P.done(); SPOT['wat']=(x+.7,M0-3,56.1); wire([way[-1],(x,M0-4.4,10),(x,M0-2.6,36),(x+.4,M0-3.2,53.2)],cop,.15,key='avgw'); C=Part('clips'); [C.box(x-.35,FI+4+i*3.3-.35,z-.5,x+.35,FI+4+i*3.3+.35,z+.5,black,.1) for i in range(6) for z in (18,38)]; C.done()
    x=145; way=[]                                                        # low limit: its own thin tube and a switch with a reset button
    for i in range(4): y=FI+5+i*4.6; way+=[(x,y,31 if i%2==0 else 54),(x,y,54 if i%2==0 else 31)]
    tube(way,capil,.11,.9); P=Part('low'); P.box(x-2,M0-6.8,54,x+2,M0-1.2,57.2,white,.3,3); P.box(x-1.5,M0-4.4,57.1,x+1.5,M0-2.1,57.3,slate,.05); P.cyl(x,M0-5.6,57.1,57.7,.5,red,seg=20); P.done(); SPOT['low']=(x,M0-3.8,57.4); wire([way[-1],(x-1.4,M0-7,40),(x-.6,M0-6.9,55)],capil,.11,key='loww')
    P=Part('satp'); a,b=147.6,7.4; P.box(a-1.5,b-1.5,SUP[3]+.1,a+1.5,b+1.5,SUP[3]+2.5,lgray,.3,3); P.cyl(a,b,40,SUP[3]+.3,.2,shaftm,seg=12); P.done(); SPOT['sat']=(a,b,SUP[3]+2.6)
    for i,(y,xa,xb) in enumerate(((45.5,12.4,20.6),(40.9,42.6,57.2))):                  # two pressure transmitters on the front of the damper frame: across the outdoor air filter and across the wheel
        z=57.6; P=Part('dpb'); P.cyl(DX,y,z,z+1.7,1.95,lgray,seg=44); P.cyl(DX,y,z+1.6,z+1.9,2.05,black,seg=44); P.done(); face_at('dp',(DX,y,z+1.95),(0,0,1),3.5); SPOT['dp%d'%(i+1)]=(DX,y,z+2.1)
        for s,q in ((-1,xa),(1,xb)): yt=M0-.55-i*1.1-(s>0)*.5; xr=DX+2.5+i*.9+(s>0)*.45; tube([(DX+s*.8,y-1.5,z+.8),(DX+s*.8,y-2.2,z+.8),(xr,y-2.2,z-.1),(xr,yt,z-.6),(q,yt,z-.6),(q,yt-3.4,z-.6)],tb,.16,.5)
# ---------------------------------------------------------------- outside: gas pipe, disconnect switch, outlet
def outside():
    gx,gy,z,ty=134.8,37.4,66,4.2; tube([(gx,gy,HV+13.6),(gx,gy,z),(gx,ty,z)],gasp,.6,1); P=Part('tee2'); P.cyl(gx,z,ty-1,ty+1,.9,gasp,axis='y',seg=20); P.cyl(ty,z,gx-1.3,gx+1.3,.9,gasp,axis='x',seg=20); P.cyl(ty,z,gx-3.4,gx-1.2,.9,gasp,axis='x',seg=8,smooth=False); P.done()
    tube([(gx,ty,z),(RX_1+6,ty,z)],gasp,.6,1.6); union((gx+1e-3,14.4,z),(0,1,0),.56,iron); ball_valve((gx,22.4,z),(0,1,0),.6,(0,0,1),hyel,True); SPOT['gascock']=(gx,22.4,z+1.4); R_=Part('reg'); rx=196; R_.cyl(rx,z,ty+1.2,ty+2,2.3,regm,axis='y',seg=36); turned(R_,[(2.3,ty+2),(1.6,ty+3),(.9,ty+3.4),(.9,ty+5),(.1,ty+5.2)],regm,'y',rx,z,36); R_.cyl(ty,z,rx-2,rx+2,1.15,regm,axis='x',seg=24); R_.done(); label('gasl',(172,ty,z),(1,0,0),.6,9,(0,.2,1))
    for x in (160,186,214): P=Part('blk'); P.box(x-3,.05,z-4.5,x+3,2.5,z+4.5,rubb,.3); P.box(x-.8,2.4,z-4,x+.8,3.4,z+4,galvp,.05); [P.cyl(x,z+a,2.4,ty+1.2,.2,galvp,axis='y',seg=8) for a in (-1.2,1.2)]; turned(P,[(.62,x-.4),(.92,x-.4),(.92,x+.4),(.62,x+.4)],galvp,'x',ty,z,24); P.done()
    P=Part('dpan'); P.box(174.6,F+.6,D-.4,L-1.9,U-1.6,D+.3,skin,.1) ; P.done(); x,z=179.2,D+.3; P=Part('disc'); P.box(x-4,48,z,x+4,64,z+4.4,grayb,.4,3); P.box(x-3.7,48.3,z+4.3,x+3.7,63.7,z+5.1,grayb,.3,3); P.box(x+4,54.6,z+.8,x+5.2,57.4,z+3,black,.1); P.box(x+4.6,55.6,z+1.2,x+5.8,62,z+2.8,red,.3,3); P.done(); face_at('disc',(x,56,z+5.2),(0,0,1),6.8); SPOT['disc']=(x,59,z+5.3)
    P=Part('gfci'); P.box(x-2,38,z,x+2,44,z+2,galvp,.2); P.box(x-2.5,37.6,z+1.9,x+2.5,44.4,z+4.4,clear,.4,3); P.done(); face_at('gfci',(x,41,z+2.1),(0,0,1),2.7); emt([(x-2.6,48,z+2),(x-2.6,1.4,z+2)],.7,None); emt([(x,38,z+1.2),(x,32,z+1.2),(x+2.2,32,z+1.2),(x+2.2,.6,z+1.2)],.45,2,(),90)
    P=Part('pp'); P.cyl(x-2.6,z+2,0,1.6,2.6,membrane,axis='y',seg=30,r2=1.5); P.cyl(x+2.2,z+1.2,0,1.3,2.1,membrane,axis='y',seg=30,r2=1.2); P.done()
# ---------------------------------------------------------------- panels: as the unit stands on the roof
def closed():
    z=D
    def door(x0,x1,y0,y1,hinge=-1,handles=2):
        P=Part('door'); P.box(x0+.15,y0+.15,z,x1-.15,y1-.15,z+1.1,skin,.35,3); P.box(x0+1.7,y0+1.7,z+1,x1-1.7,y1-1.7,z+1.35,skin,.3,2); hx,gx=(x0+1,x1-2) if hinge<0 else (x1-1,x0+2)
        for k in (.18,.82)[:handles]: y=y0+(y1-y0)*k; P.box(hx-.9,y-1.4,z+1,hx+.9,y+1.4,z+1.5,black,.1); P.cyl(hx-(.9 if hinge<0 else -.9),z+1.35,y-1.6,y+1.6,.42,black,axis='y',seg=16); P.box(gx-1,y-1.8,z+1.2,gx+1,y+1.8,z+2,black,.3,3); P.box(gx-.5,y-1.4,z+1.9,gx+.5,y+3.2,z+2.6,black,.25,3)
        P.done()
    a,b=F+1,U-1.4; m=M0+1
    door(.8,43,a,m); door(.8,43,m,b); door(43,54.2,a,b); door(54.2,90.8,a,m); door(54.2,90.8,m,b); door(90.8,119.9,a,m,1); door(119.9,138.4,a,m,1); door(90.8,138.4,m,b,1); door(138.4,155,a,b,1); P=Part('cpan'); P.box(155.1,a,z,174.5,b,z+.9,skin,.3,2)
    for i in range(16): rbox(P,164.8,a+30+i*1.7,z+1,13,.95,.14,skin2,35,'x',0)
    P.done(); screws([(x,y,z+.92) for x in (156,173.6) for y in (a+1,(a+b)/2,b-1)],.3)
    H=Part('flue'); hx=130.4; H.box(hx-3.2,41.4,z+1.1,hx+3.2,47.8,z+4.8,stain,.4,3); H.box(hx-2.6,40.8,z+1.6,hx+2.6,41.6,z+4.4,dark,0); H.done(); B=Part('bair'); [rbox(B,126,27+i*1.5,z+1.5,7,.9,.12,skin2,35,'x',0) for i in range(4)]; B.done()
    face_at('erv',(24,66,z+1.42),(0,0,1),27); face_at('wheel',(48.6,38,z+1.42),(0,0,1),7.4); face_at('warnb',(48.6,45,z+1.42),(0,0,1),5.6); face_at('warnb',(105,31,z+1.42),(0,0,1),6.4); face_at('warnv',(114.6,62,z+1.42),(0,0,1),6.4); face_at('airr',(22,36,z+1.42),(0,0,1),10); face_at('airf',(72,66,z+1.42),(0,0,1),10)
# ---------------------------------------------------------------- build
def dampers(): [DAMP[n](POS[n]) for n in DAMP]
if on('roof'): roof(); curb(); ducts()
if on('unit'):
    cabinet(); hood(); exhaust(); damperframes(); dampers(); clamps(); filterrack(FX0,FX1,FI,M0,PASS=='dirtfilter'); media=mat('emedia2','#dcdcd4',.95,bump=.3,bscale=300); filterrack(RX0,RX1,M1,TI,False); cassette(); wheel(float(args.get('wheel',0))); drive_(PASS=='nobelt'); fans(); fanwheel(EF,0); fanwheel(SF,0); cooling(); compressor(); condenser(); prop(float(args.get('prop',20))); grille(); piping(); heat(); controls(); sensors(); outside()
    if PASS=='flame': flame()
    if PASS=='flood': flood()
if CLOSED: closed()
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.8))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-120,330,390),(90,50,30),170,float(args.get('key',7600)),'#fff6ea'); area((430,180,370),(120,45,30),190,float(args.get('fill',4200)),'#f1f6fb'); area((80,30,430),(95,35,30),270,float(args.get('front',3900)),sy=190)
def inner(p,t,sx,sy,e): q=area(p,t,sx,e*float(args.get('ins',1)),'#ffffff',sy); q.visible_camera=False; q.visible_glossy=False
if not CLOSED:
    for a,b,y0,y1,e in ((2,42,FI,M0,125),(2,42,M1,TI,125),(55,90,FI,M0,120),(55,90,M1,TI,115),(91,119,FI,M0,100),(120,138,FI,M0,70),(92,137,M1,TI,60),(139,154,FI,M0,70),(139,154,M1,TI,60),(157,174,F,U-4,110)): inner(((a+b)/2-6,(y0+y1)/2+4,D+20),((a+b)/2+4,(y0+y1)/2,30),(b-a)*.8,(y1-y0)*.8,e)
    inner((28,66,40),(46,58,24),10,20,34); inner((28,36,40),(46,40,24),10,16,28); inner((146,6,84),(146,5,40),16,8,26); inner((49,66,74),(49,62,40),6,18,26); inner((127,39,46),(128,38,20),9,7,22); inner((114,36,64),(130,38,46),10,16,26); inner((10,88,62),(12,88,20),10,8,20); inner((-10,34,80),(-8,36,30),14,18,40)
inner((60,-70,160),(70,-28,20),240,40,260)
YAW,PITCH=float(args.get('yaw',-24)),float(args.get('pitch',9)); DIST=900; TX_,TY_,TZ_=float(args.get('cx',90)),float(args.get('cy',30)),30
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=rad(YAW),rad(PITCH)
o.location=v(TX_+DIST*math.sin(a)*math.cos(b),TY_+DIST*math.sin(b),TZ_+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX_,TY_,TZ_)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',500)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',248)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=7; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
box8=lambda x0,y0,z0,x1,y1,z1:[(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
AREAS={'wheel':box8(XW0-.3,WY-WR-.3,WZ-WR-.3,XW1,WY+WR+.3,WZ+WR+.3),'ef':box8(EF[0]-7,EF[1]-7,30,EF[0]+7,EF[1]+7,36),'sf':box8(SF[0]-7,SF[1]-7,30,SF[0]+7,SF[1]+7,36),'cf':box8(CFX-CFR,72,CFZ-CFR,CFX+CFR,U+4,CFZ+CFR),'oad':box8(DX-3.2,OAY[0],20,DX+3.2,OAY[1],61.4),'ead':box8(EX[0]-.4,EY-4,14,EX[1]+1,EY+4,40.6),'rcd':box8(RC[0]-.6,47,6,RC[1]+.6,55,49),'byd':box8(C0-.4,BY0-2,BZ0,C0+6.4,BY1+2,61.4),'filter':box8(FX0-1.4,FI,2,FX0+1,M0,58),'belt':box8(C0-.2,FI,2,C1+1,TI,58),'burn':box8(H0-.4,28.4,39,H1+.2,35.4,53),'pan':box8(CC0-7,FI-.4,30,CC1+6,26.4,58.4)}
def rect(n):
    q=[proj(p) for p in AREAS[n]]; k=PX/FW; f,g=(lambda t:math.floor(t*k)/k),(lambda t:math.ceil(t*k)/k); return [f(min(a[0] for a in q)-1),f(min(a[1] for a in q)-1),g(max(a[0] for a in q)+1),g(max(a[1] for a in q)+1)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def camera():
    import numpy as np
    A=[]
    for p in [(x,y,z) for x in (-30,90,220) for y in (-30,40,100) for z in (0,30,60)]: q=w2c(sc,o,v(*p)); X,Y=q.x*FW,(1-q.y)*FH; h=[*p,1]; A.append([*h,0,0,0,0,*[-X*k for k in h]]); A.append([0,0,0,0,*h,*[-Y*k for k in h]])
    _,_,V=np.linalg.svd(np.array(A)); M=V[-1].reshape(3,4); return (M/M[2,3]).tolist()
if 'nosave' not in args: json.dump({'M':camera(),'spot3':SPOT,'areas':{n:rect(n) for n in AREAS},'frame':[FW,FH]},open(HERE+'out/scene%s.json'%('' if PX==2000 else '-draft'),'w'))
if 'area' in args: args['crop']=','.join(map(str,rect(args['area'])))
if 'crop' in args: border([float(k) for k in args['crop'].split(',')])
def drop(*names): [bpy.data.objects.remove(q,do_unlink=True) for q in list(bpy.data.objects) if q.name.split('.')[0] in names]
if 'seq' in args:
    n=args['seq']; border(rect(n)); N={'wheel':12,'ef':8,'sf':8,'cf':8}.get(n,9)
    for i in range(N):
        if n=='wheel': drop('wheel'); wheel(i*45/N)
        elif n in DAMP: drop(n+'b','clamp'); POS[n]=i/(N-1); DAMP[n](POS[n]); clamps()
        elif n=='cf': drop('prop'); prop(i*90/8)
        else: drop('fanw'); q=i*10/8; fanwheel(EF,q); fanwheel(SF,-q)
        r.filepath=HERE+f'seq/{n}{i:02d}.png'; bpy.ops.render.render(write_still=True); print('DONE',n,i,flush=True)
    sys.exit(0)
import time; t=time.time(); r.filepath=os.path.join(HERE,OUT); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')


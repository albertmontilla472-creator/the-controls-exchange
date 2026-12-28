# Two floors of a small building, cut open, every measure in inches: mechanical room above, boiler and VAV boxes below, a network closet with a rack on each floor.
# Own design; sizes follow common unit controllers, NEMA 1 enclosures, 19 inch racks and small VAV boxes, no maker's product is copied. Only the jacks in the racks are larger than real ones, so that they can be seen.
# net.py pass=base|l1|l2|cable|loop|loop2 px=.. spp=.. out=..      camera, areas and the ways of the cables go to out/scene-<pass>.json
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import kit; from kit import *; from parts import *; from solids import *; import fittings; from fittings import *
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png'); sc=bpy.context.scene; random.seed(7); SPOT={}; WAYS={}
YAW,PITCH,DIST=float(args.get('yaw',16)),float(args.get('pitch',-5)),float(args.get('dist',1500)); rad=math.radians
BOT,SB,ST,TOP,D,PD=30,108,115,196,64,36                                             # lower edge, underside and top of the slab, upper edge, depth of the rooms and of the partition
LAP={'l1':1,'l2':2,'loop2':2}.get(PASS); LOOP=PASS in('loop','loop2'); LOOSE=PASS=='cable'
fittings.setup(closed=True,yaw=YAW,pitch=PITCH,yr=SB,yt=ST,spot=SPOT)
encl=mat('encl','#c9cfd2',.42,.1,bump=.02,bscale=120); enci=mat('enci','#eef0f0',.5); offw=mat('offw','#e6e8e7',.42); slatex=mat('slatex','#39434b',.42,bump=.03,bscale=200); char=mat('char','#23282c',.45); blackx=mat('blackx','#15181a',.4); rackm=mat('rackm','#25292d',.42,.3); lcd=mat('lcd','#0c1418',.15); glassb=mat('glassb','#07090b',.08,coat=1); hole=mat('hole','#0a0b0c',.9); steelx=mat('steelx','#c3c8cb',.24,1); lens=mat('lens','#6d7a72',.3)
greenp=mat('greenp','#2f8a3c',.42); grayp=mat('grayp','#767f86',.45); pvcg=mat('pvcg','#8d969c',.5); orangep=mat('orangep','#d9721e',.45); bluer=mat('bluer','#2a5f9e',.45); redr=mat('redr','#b5271d',.4,bump=.02,bscale=200)
cblue=mat('cblue','#2267c9',.42,coat=.1); corg=mat('corg','#e67a17',.42,coat=.1); cpur=mat('cpur','#7440b8',.42,coat=.1); cgray=mat('cgray','#9aa2a8',.5); cwhite=mat('cwhite','#eef0f1',.45); cyel=mat('cyel','#f0c419',.42,coat=.1); cgrn=mat('cgrn','#2d8a45',.45); clear=mat('clear','#dfe4e3',.25,coat=.4)
ww=mat('ww','#eceded',.45); wb=mat('wb','#1b1d1f',.45); wr=mat('wr','#c42d23',.42); wo=mat('wo','#d9721e',.42)
drywall=mat('drywall','#e9eae7',.92,bump=.04,bscale=200); gyp=mat('gyp','#f3f2ee',.95); plym=mat('plym','#cfc0a4',.8,bump=.1,bscale=16); tile=mat('tile','#c3c9cb',.35,bump=.02,bscale=30); base_=mat('base_','#39434b',.6)
casing=mat('casing','#d5dadc',.38,.35,bump=.02,bscale=60); post_=mat('post_','#aab2b7',.35,.8); rail_=mat('rail_','#4a545b',.5,.2); canvas=mat('canvas','#2b2e31',.85,bump=.4,bscale=200); ductm=mat('ductm','#b9c1c6',.32,.85,bump=.08,bscale=14); spiral=mat('spiral','#c0c7cb',.28,.9,bump=.03,bscale=30); cab=mat('cab','#46515a',.42,.15,bump=.02,bscale=80); accent=mat('accent','#c9281f',.4); alux=mat('alux','#bfc5c9',.32,.9,bump=.02,bscale=300); gasy=mat('gasy','#e8b71c',.42); carttop=mat('carttop','#e3e5e4',.45)
def screw(x,y,z,r=.3,m=None): P=Part('scr'); P.cyl(x,y,z,z+r*.6,r,m or steelx,seg=12); P.done()
_decal=decal
def decal(name,x,y,z,w=None,parent=None,rough=.45): return _decal(name,x,y,z+.09,w,parent,rough)       # a printed face needs some air at this distance from the camera
def smooth(p,n=12):
    """A cable that hangs through these points"""
    q=[Vector(a) for a in p]; q=[q[0]*2-q[1]]+q+[q[-1]*2-q[-2]]; out=[]
    for a,b,c,d in zip(q,q[1:],q[2:],q[3:]):
        for i in range(n): t=i/n; out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    out.append(q[-2]); return out
def cable(k,pts,m,r=.3,bend=None):
    """One piece of a cable: straight runs with bends, or free hanging when bend is None. It is also a piece of the way k."""
    line=smooth(pts) if bend is None else fillet(pts,bend); q=[line[0]]; [q.append(a) for a in line[1:] if (Vector(a)-Vector(q[-1])).length>.05]; tube_path(q,r,m); 
    if k: WAYS.setdefault(k,[]).extend(tuple(p) for p in line)
    return line
def hidden(k,pts): WAYS.setdefault(k,[]).extend(tuple(p) for p in pts)
# ---------------------------------------------------------------- the building
def building():
    P=Part('back'); P.box(0,BOT,-6,150,SB+3,0,wall,0); P.box(0,ST,-6,150,TOP,0,wall,0); P.box(150,BOT,-6,216,SB+3,0,drywall,0); P.box(150,ST,-6,216,TOP,0,drywall,0)
    for lo,hi in ((BOT-6,SB),(ST,TOP)):
        y=lo; row=0
        while y<hi:
            P.box(0,y-.17,-.1,150,y+.17,.05,joint,0) if y>BOT else 0; x=8*(row%2)
            while x<150: P.box(x-.17,max(y,BOT),-.1,x+.17,min(y+8,hi),.05,joint,0); x+=16
            y+=8; row+=1
    P.box(0,ST,0,150,ST+4,.5,slate,.1); P.box(154,ST,0,216,ST+4,.5,base_,.1); P.done()
    P=Part('ply'); [P.box(a,q,0,b,e,.75,plym,.08) for a,b in ((157,180.9),(181.1,213)) for q,e in ((42,104),(ST+6,TOP))]; [P.cyl(a,q,.7,.86,.3,steelx,seg=8) for a in (158.4,179.6,182.4,211) for q in (52,70,88,102,ST+8,ST+24,ST+40,ST+56)]; P.done(); decal('ply',188,99.5,.8,11); decal('ply',188,ST+8.4,.8,11)
    P=Part('left'); w=10; y0,y1=BOT,TOP; P.box(-w,y0,0,-6.4,y1,D,mortar,0); P.box(-6.4,y0,0,-2.6,y1,D,iso,0); P.box(-2.6,y0,0,0,y1,D,wall,0); y=y0; k=0
    while y<y1-.5:
        z=-(k%2)*4.2
        while z<D: P.box(-w-.3,y+.25,max(0,z)+.25,-6.2,min(y+2.7,y1),min(D+.25,z+8.2),brick,.1,1); z+=8.4
        y+=3; k+=1
    P.done()
    P=Part('slab'); P.box(-6.4,SB+3,0,216,ST-.12,D,conc,0); P.box(0,ST-.12,0,150,ST,D+.1,floor_,.05); P.box(150,ST-.12,0,216,ST,D+.1,tile,.05); x=-6
    while x<215:
        for a,b in (((x,SB+3),(x+2,SB)),((x+2,SB),(x+7,SB)),((x+7,SB),(x+9,SB+3)),((x+9,SB+3),(x+12,SB+3))): flat(P,tuple((q[0],q[1],z) for q,z in ((a,0),(b,0),(b,D),(a,D))),galv2)
        flat(P,((x+.2,SB+3.2,D-.1),(x+2.1,SB+.2,D-.1),(x+6.9,SB+.2,D-.1),(x+8.8,SB+3.2,D-.1)),conc); x+=12
    P.done(); P=Part('peb'); [P.box(x,y,D,x+q*1.5,y+q,D+.35,stone,.2,1) for x,y,q in [(random.uniform(-5,205),random.uniform(SB+3.4,ST-1.6),random.uniform(.4,1)) for i in range(90)]]; P.done()
    P=Part('sig'); P.box(3.6,SB+.7,D+.1,57.4,ST-.5,D+.7,blackx,.2); P.box(61.6,SB+.7,D+.1,115.4,ST-.5,D+.7,blackx,.2); P.done(); decal('sign2',4,SB+1,D+.75,53); decal('sign1',62,SB+1,D+.75,53)
    P=Part('part')                                                                              # partition: gypsum board on steel studs, with a sleeve for the tray
    for y0,y1,h in ((BOT,SB,82),(ST,TOP,171)):
        for a,b,c,e in ((y0,h-3.4,0,PD),(h+4.4,y1,0,PD),(h-3.4,h+4.4,0,2.2),(h-3.4,h+4.4,15,PD)): P.box(150,a,c,150.62,b,e,gyp,0); P.box(153.4,a,c,154,b,e,gyp,0)
        P.box(150.62,y0,PD-1.4,153.4,y1,PD-.1,galv,.05); P.box(150.7,y0,PD-.3,153.3,y1,PD-.02,galv2,0); P.box(149.4,h-3.6,2,154.6,h-3.1,15.2,galvp,.05); P.box(149.4,h+4.1,2,154.6,h+4.6,15.2,galvp,.05)
    P.box(154,ST,0,154.5,ST+4,PD,base_,.05); P.done()
def basket(x0,x1,y,z0=3,z1=13.5,brackets=()):
    """Wire basket tray"""
    m=mat('basket','#c4cacd',.34,.9); P=Part('bsk'); n=5
    for i in range(n+1): z=z0+(z1-z0)*i/n; P.cyl(y,z,x0,x1,.12,m,axis='x',seg=6)
    for z in (z0,z1): [P.cyl(y+q,z,x0,x1,.12,m,axis='x',seg=6) for q in (1.5,3)]
    x=x0+1
    while x<x1:
        P.cyl(x,y-.16,z0,z1,.12,m,axis='z',seg=6); [P.cyl(x,z,y-.1,y+3.05,.12,m,axis='y',seg=6) for z in (z0,z1)]; x+=4
    for b in brackets: P.box(b-.8,y-1.9,0,b+.8,y-.3,z1+.8,galvp,.1); P.box(b-.8,y-6,0,b+.8,y-.3,.3,galvp,.05); beam(P,(b,y-5.4,.4),(b,y-1.6,z1-2),.9,.9,galvp,.15)
    P.done()
# ---------------------------------------------------------------- controllers in their enclosures
def plugs(P,x,y,z,n,m,p=.62,up=False,h=1.25,d=1.1):
    P.box(x,y,z-d/2,x+n*p,y+h,z+d/2,m,.08)
    for i in range(n): P.box(x+i*p+.12,y+(h-.5 if up else .1),z+d/2-.02,x+i*p+p-.12,y+(h-.12 if up else .48),z+d/2+.02,hole,0); P.cyl(x+(i+.5)*p,y+(.38 if up else h-.38),z+d/2-.02,z+d/2+.04,.16,steelx,seg=10)
def fan(x,y,z,n,cols,to_y,p=.62,up=False,to_x=None):
    for i in range(n):
        m=cols[i%len(cols)]; a=x+(i+.5)*p; e=(to_x if to_x is not None else x)+(i+.5)*p*.92+random.uniform(-.12,.12); q=(to_y-y); wire([(a,y,z),(a,y+q*.3,z+.25),(e,y+q*.7,z+.1),(e,to_y,z-.5)],m,.09,key='f')
def rj(x,y,z,m,down=True):
    """Plug of a network cable, seen from the side: it sits in a jack above or below"""
    s=-1 if down else 1; P=Part('rj'); P.box(x-.3,y,z-.3,x+.3,y-s*1.1,z+.3,clear,.05); P.box(x-.36,y-s*1,z-.34,x+.36,y-s*2.2,z+.34,m,.12); P.done()
def enclosure(k,x,y,z,w=21,h=22,d=7,m=cblue,bus=False,extra=0):
    """bus: the router. It has 24 volts, two bus ports and the network, but no inputs, outputs or relays"""
    P=Part('enc'); t=.35; P.box(x,y,z,x+w,y+h,z+t,encl,.05)
    for a in ((x,y,x+w,y+t),(x,y+h-t,x+w,y+h),(x,y,x+t,y+h),(x+w-t,y,x+w,y+h)): P.box(a[0],a[1],z,a[2],a[3],z+d,encl,.06)
    for a in ((x,y,x+w,y+.9),(x,y+h-.9,x+w,y+h),(x,y,x+.9,y+h),(x+w-.9,y,x+w,y+h)): P.box(a[0],a[1],z+d-.3,a[2],a[3],z+d,encl,.05)
    zb=z+1.3; P.box(x+1,y+1,z+.9,x+w-1,y+h-1,zb,enci,.05); [P.box(x-.45,y+q,z+d-1.6,x+.2,y+q+2.6,z+d+.3,steelx,.12) for q in (2.4,h-5)]
    # wire duct, rail with transformer, relays and terminals
    cx,cy=x+(w-15.6)/2+.3,y+h-14.6; P.box(x+1.4,cy-2.7,zb,x+w-1.4,cy-.9,zb+1.9,pvcg,.08); [P.box(x+1.6+i*.62,cy-1.25,zb+.3,x+1.86+i*.62,cy-.86,zb+1.93,hole,0) for i in range(int((w-3.4)/.62))]
    P.box(x+1.4,y+2.9,zb,x+w-1.4,y+3.9,zb+.3,steelx,.03); P.box(x+2,y+1.7,zb+.2,x+6,y+5.2,zb+2.6,offw,.2); P.box(x+6.5,y+1.9,zb+.2,x+7.6,y+5,zb+2.4,offw,.1); P.box(x+6.8,y+3.2,zb+2.3,x+7.3,y+4,zb+2.8,blackx,.08)
    for i in range(0 if bus else 2): P.box(x+8.2+i*1.7,y+1.9,zb+.2,x+9.6+i*1.7,y+5,zb+2.2,bluer,.1); P.box(x+8.35+i*1.7,y+2.5,zb+2.1,x+9.45+i*1.7,y+4.4,zb+3,clear,.08)
    if not bus: plugs(P,x+w-8.4,y+2.6,zb+1,11,grayp,.6,False,1.7,1.7)
    # the controller itself
    P.box(cx,cy,zb,cx+15.6,cy+10.2,zb+1.1,offw,.12); P.box(cx+.15,cy+1.6,zb+1,cx+15.45,cy+8.6,zb+2.7,slatex,.3,3); P.box(cx+7.5,cy+2.3,zb+2.6,cx+15,cy+7.5,zb+2.86,blackx,.15,3); P.box(cx+7.8,cy+2.6,zb+2.84,cx+14.7,cy+7.2,zb+2.9,lcd,.02)
    
    if bus: plugs(P,cx+.4,cy+.15,zb+1,3,grayp); plugs(P,cx+3,cy+.15,zb+1,3,grayp); plugs(P,cx+12.6,cy+.15,zb+1,3,blackx)
    else: plugs(P,cx+.4,cy+8.8,zb+1,8,greenp,.62,True); plugs(P,cx+5.9,cy+8.8,zb+1,8,greenp,.62,True); plugs(P,cx+.4,cy+.15,zb+1,3,blackx); plugs(P,cx+3,cy+.15,zb+1,8,greenp); plugs(P,cx+8.6,cy+.15,zb+1,10,orangep)
    P.box(cx+12.4,cy+8.7,zb+.2,cx+14.6,cy+10.4,zb+2.2,steelx,.05)
    P.done(); decal(k,cx+.6,cy+2.35,zb+2.76,6.7); SPOT[k+'_lcd']=[cx+7.8,cy+7.2,zb+2.95,cx+14.7,cy+2.6]; SPOT[k]=[x,y,x+w,y+h,z+d]; decal('xfmr',x+2.2,y+2.4,zb+2.62,3.6); kx,kz=cx+13.5,zb+1.2; ky=cy+10.4
    if bus: [random.uniform(0,1) for _ in range(45)]
    else: fan(cx+3,cy,zb+1.1,8,(ww,wb,ww,wb,wr,wb,ww,wb),cy-1.5); fan(cx+8.6,cy,zb+1.1,10,(wr,wb,wo,wb,ww,wb,wr,ww,wb,ww),cy-1.5); fan(x+w-8.4,y+4.4,zb+1,11,(ww,wb,wr,wb,ww,wb,wo,wb),cy-2.2,.6); fan(cx+.4,cy+10.2,zb+1,8,(ww,wb,ww,wr),y+h-1.4,.62); fan(cx+5.9,cy+10.2,zb+1,8,(ww,wb,wr,wb),y+h-1.4,.62)
    q=cx+(12.6 if bus else .4)
    for i,m_ in ((0,wr),(1,wb)): a=q+(i+.5)*.62; wire([(a,cy+.2,zb+1.15),(a,cy-.3,zb+1.45),(a+.06,cy-.9,zb+1.5),(a+.1,cy-1.5,zb+.9)],m_,.13,key='pw')     # 24 volts for the controller
    wire([(x+3,y+5.2,zb+1.4),(x+2.6,cy-2.7,zb+1.5)],wr,.1,key='a'); wire([(x+4,y+5.2,zb+1.4),(x+3.6,cy-2.7,zb+1.5)],wb,.1,key='a')
    # the door stands open, with the drawing in its pocket
    a=rad(86); u=Vector((math.cos(a),0,math.sin(a))); n=u.cross(Vector((0,1,0))); Q=Part('door'); Q.box(.1,-.15,-.9,w,h+.15,-.75 if 0 else -.05,encl,.12); Q.box(w-2.2,h*.5-1.2,-.05,w-.9,h*.5+1.2,.5,blackx,.2); Q.box(3.4,2.6,-1.9,w-3.6,11.5,-.9,pvcg,.15); place(Q,(x-.2,y,z+d+.9),u); face_at('paper',Vector((x-.2,y+10.4,z+d+.9))+u*(w/2-.1)-n*1.98,-n,8.4) if 1 else 0
    # name plate and the way out at the top
    pl=Part('pl'); pl.box(x+w/2-5.2,y-3.4,z-(.2 if z<1 else 0),x+w/2+5.2,y-.8,z+.18,blackx,.05); pl.done(); decal('p'+k,x+w/2-5.1,y-3.36,z+.22,10.2); kn=Part('kn'); kn.cyl(kx,kz,y+h-1,y+h+1.4,.85,galvp,axis='y',seg=18); kn.cyl(kx,kz,y+h-.2,y+h+.35,1.15,galvp,axis='y',seg=8,smooth=False); kn.done()
    return kx,ky,kz,cx,cy,zb
def ethernet(k,key,kx,ky,kz,m,top):
    """From the jack on the controller up through the connector on top of the enclosure"""
    if LOOSE and key=='ahu2': 
        cable(None,[(kx,top+.5,kz),(kx,top-1.6,kz+.4),(kx+1.0,top-3.8,kz+2.2),(kx+3.0,top-7.4,kz+3.2),(kx+3.3,top-10.6,kz+3.2)],m); P=Part('rjl'); P.box(-.36,-.34,-.34,1.2,.34,.34,m,.1); P.box(1.1,-.32,-.3,2.4,.32,.3,clear,.05); place(P,(kx+3.3,top-10.6,kz+3.2),(-.06,-1,.02)); return
    rj(kx,ky,kz,m); cable(k,[(kx,ky+1.6,kz),(kx+.25,ky+2.4,kz+.3),(kx,top+.4,kz)],m)
# ---------------------------------------------------------------- floor 2: two air handlers, pump with its drive
AX=(2,53); AW=42; AY=ST+8; AT=ST+48; AZ0,AZ1=4,46
def ahu(i):
    x=AX[i]; P=Part('pad'); P.box(x-2,ST,AZ0-2,x+AW+2,ST+4,AZ1+2,pad,.3); P.done(); P=Part('ahu'); P.box(x,ST+4,AZ0,x+AW,AY,AZ1,rail_,.15); [P.cyl(x+a,ST+6,AZ1-.2,AZ1+.1,1,hole,seg=20) for a in (8,AW-8)]
    P.box(x+.4,AY,AZ0+.4,x+AW-.4,AT-.4,AZ1-.4,casing,.1); r=1.1
    for a in (x,x+18.6,x+AW-2*r): P.box(a,AY,AZ1-2*r,a+2*r,AT,AZ1,post_,.35,3)
    for y in (AY,AT-2*r): P.box(x,y,AZ1-2*r,x+AW,y+2*r,AZ1+.02,post_,.35,3); P.box(x+AW-2*r,y,AZ0,x+AW+.02,y+2*r,AZ1,post_,.35,3)
    P.box(x+AW-2*r,AY,AZ0,x+AW+.02,AT,AZ0+2*r,post_,.35,3); P.box(x+2.9,AY+2.9,AZ1-.5,x+18.1,AT-2.9,AZ1+.25,casing,.35,3)                       # access door with hinges and handles
    for y in (AY+7,AT-10): P.box(x+2,y,AZ1-.2,x+3.7,y+3,AZ1+.9,steelx,.2); P.box(x+15.4,y+.6,AZ1+.2,x+17,y+2.2,AZ1+1.1,blackx,.2); P.box(x+12.6,y+1.05,AZ1+.9,x+16.6,y+1.8,AZ1+1.6,blackx,.25)
    P.cyl(x+10.5,AY+22,AZ1+.2,AZ1+.8,4.2,blackx,seg=44); P.cyl(x+10.5,AY+22,AZ1+.7,AZ1+.86,3.4,mat('port','#1c2a33',.08,coat=1),seg=44); P.done(); decal('uahu%d'%(i+1),x+20.6,AT-6.5,AZ1-.35,13.4)
    P=Part('duct'); a,b,c,e=x+7,x+31,12,34; P.box(a+.4,AT-.1,c+.4,b-.4,AT+3.4,e-.4,canvas,.2); [P.box(a-1.2,q,c-1.2,b+1.2,q+1,e+1.2,galv,.08) for q in (AT-.1,AT+3.2)]; P.box(a,AT+4,c,b,TOP,e,ductm,.1)
    for q in (AT+17,): P.box(a-1.1,q,c-1.1,b+1.1,q+1.4,e+1.1,galv,.08)
    [beam(P,(p[0],AT+5,e+.02),(p[1],AT+16.5,e+.02),.1,.1,galv,.03) for p in ((a+.5,b-.5),(b-.5,a+.5))]; P.done(); decal('air',a+3.4,AT+6,e+.2,17)
def pipes2():
    for z,yy,n in ((36,AY+27,'chws'),(26,AY+14,'chwr')):
        lagged([(47.6,TOP,z),(47.6,yy,z),(43.6,yy,z)],1.19,1,bend=3.4,seams=0,ends=False); P=Part('ros'); P.cyl(yy,z,43.8,44.5,3,galv,axis='x',seg=36); P.done(); label(n,(47.6,AY+(38 if z==36 else 33),z),(0,1,0),2.19,8.4,(.28,.06,1))
def strutframe2(x,y,z,R,f):
    s=STRUT; top=y-R-.05; w=5.2; yc=top-s/2; channel((x,yc,z-w-2.2),(x,yc,z+w+2.2),(1,0,0))
    for q in (z-w,z+w):
        channel((x,f+.5,q),(x,top-s,q),(0,0,1)); P=Part('foot'); P.box(x-2.4,f,q-2.4,x+2.4,f+.45,q+2.4,galvp,.1); [P.cyl(x+a*1.8,q+c*1.8,f+.45,f+1.1,.4,inox,axis='y',seg=6,smooth=False) for a in (-1,1) for c in (-1,1)]; P.box(x+s/2,top-s-2.8,q-.8,x+s/2+.28,top-.2,q+.8,galvp,.05); [P.cyl(yy,q,x+s/2+.28,x+s/2+.8,.5,inox,axis='x',seg=6,smooth=False) for yy in (top-s-1.8,top-1)]; P.done()
    P=Part('clm'); turned(P,[(R+.05,x-.75),(R+.42,x-.75),(R+.42,x+.75),(R+.05,x+.75)],galvp,'x',y,z,40); P.box(x-.75,y+R,z-.6,x+.75,y+R+1.7,z+.6,galvp,.08); P.cyl(x,y+R+1,z-1.4,z+1.4,.28,inox,axis='z',seg=10); P.done()
def inline(x,y,z):
    """Vertical in-line pump, motor on top"""
    R=1.19; V=Part('vol'); turned(V,[(.1,y-5.2),(4,y-4.8),(5.8,y-3),(6.1,y),(5.8,y+2.4),(4.5,y+3.6),(4.5,y+4)],pumpc,'y',x,z,56); V.cyl(y,z,x-7.6,x+7.6,R*1.35,pumpc,axis='x',seg=36); turned(V,[(5.6,y+4),(5.6,y+5.2),(3.5,y+5.5),(3.4,y+6)],pumpc,'y',x,z,56); turned(V,[(3.4,y+6),(3.4,y+10.6)],pumpc,'y',x,z,40,132,368); turned(V,[(3,y+10.6),(3,y+6)],pumpc,'y',x,z,40,132,368); turned(V,[(3.4,y+10.6),(4.4,y+11),(4.4,y+11.8)],pumpc,'y',x,z,56); disc(V,3.3,y+5.7,y+6.1,pumpc,'y',x,z); disc(V,3.3,y+10.5,y+10.9,pumpc,'y',x,z); bolts(V,5,8,y+5.2,y+5.8,.42,'y',x,z); V.done(); [flange((x+s*8,y,z),(1,0,0),R) for s in (-1,1)]
    P=Part('cpl'); P.cyl(x,z,y+5.6,y+11.4,.7,inox,axis='y',seg=20); P.cyl(x,z,y+6.6,y+9.9,1.6,steel,axis='y',seg=28); P.done(); M=Part('mot'); mr=4.3; turned(M,[(4.7,y+11.8),(4.7,y+12.8),(mr-.4,y+13.1),(mr-.4,y+23.4),(mr,y+23.6),(mr,y+26),(mr-1,y+26.8),(.1,y+27)],motorm,'y',x,z,48)
    for k in range(30):
        a=rad(k*12); old=set(M.bm.verts); M.box(x+mr-.6,y+13.4,z-.1,x+mr+.4,y+23.2,z+.1,motorm,0); bmesh.ops.rotate(M.bm,cent=v(x,0,z),matrix=Matrix.Rotation(-a,3,'Z'),verts=[q for q in M.bm.verts if q not in old])
    M.box(x+1,y+15,z+mr-1,x+5.2,y+20,z+mr+2,motorm,.35,3); M.done()
PUMP=(110,ST+16,34); VX,VY=119,ST+24
def pump():
    x,y,z=PUMP; inline(x,y,z); R=1.19
    for s,n in ((-1,'hwsd'),(1,'hws')): lagged([(x+s*9.6,y,z),(x+s*13.4,y,z),(x+s*13.4,TOP,z)],R,1,bend=3.6,seams=0,ends=False); label(n,(x+s*13.4,y+(26 if s<0 else 33),z),(0,1,0),2.19,8,(.28,.06,1)); strutframe2(x+s*9.9,y,z,R+1.0,ST)
    x,y=VX,VY; P=Part('vfd'); [P.box(x+a,y-1,0,x+a+1.6,y+31,.8,galvp,.05) for a in (1.4,11)]; P.box(x,y,.8,x+14,y+30,8,char,.5,3); P.box(x+.3,y+5.4,7.8,x+13.7,y+29.7,9,slatex,.6,3); P.box(x+.9,y+13.4,8.9,x+13.1,y+28.6,9.4,offw,.3,3); P.box(x+1.7,y+21.4,9.3,x+12.3,y+27.6,9.55,lcd,.05)
    [P.box(x+1.2+i*1.3,y+29.2,1.6,x+1.8+i*1.3,y+30.06,7,hole,0) for i in range(9)]; [P.box(x+.8+i*1.4,y+1.2,7.95,x+1.4+i*1.4,y+4.4,8.03,hole,0) for i in range(9)]; P.done(); decal('keys',x+1.8,y+14.6,9.43,10.4 if 0 else 10.4); decal('drive',x+1.3,y+9.3,9.04,11); decal('warn',x+1.4,y+6,9.04,6)
    SPOT['drive_lcd']=[x+1.7,y+27.6,9.6,x+12.3,y+21.4]; SPOT['drive']=[x,y,x+14,y+30,9.4]; emt([(x+3.4,y,4),(x+3.4,y-9,4),(x-1.4,y-9,28),(x-4,y+4,z+5)],.55,3) if 0 else whip([(x+3.4,y,4.4),(x+3.4,y-6,5),(x+.4,y-11,12),(x-2,y-8,30),(x-4,y+9.6,z+5.4),(PUMP[0]+4,PUMP[1]+17.5,z+5.2)],.6)
    P=Part('pl2'); P.box(x+1.8,y-4.4,0,x+12.2,y-1.6,.2,blackx,.05); P.done(); decal('ppump',x+2,y-4.36,.24,10)
    kx,kz=x+11.4,5; P=Part('kn'); P.cyl(kx,kz,y+29.6,y+31.6,.85,galvp,axis='y',seg=18); P.done(); cable('p',[(kx,y+29,kz),(kx,TY2+1,kz),(kx+4,TY2+1,7.4),(150,TY2+1,7.4)],corg,.3,2); 
TY1,TY2=82,171
def floor2():
    for i in (0,1):
        ahu(i); x=AX[i]+20; y=AY+9; kx,ky,kz,*_=enclosure('ahu%d'%(i+1),x,y,AZ1+.2,m=corg); top=y+22; k='a%d'%(i+1); ethernet(k,'ahu%d'%(i+1),kx,ky,kz,corg,top); zt=6.2+i*1.0
        emt([(kx,top+1,kz),(kx,TY2+.6,kz),(kx,TY2+.6,15)],.72,4.4); line=fillet([(kx,top+.5,kz),(kx,TY2+.6,kz),(kx,TY2+.6,15)],4.4); hidden(k,line); cable(k,[(kx,TY2+.6,15.4),(kx,TY2+.6,zt),(kx+6,TY2+.5,zt),(150,TY2+.5,zt)],corg,.3,2.4)
    pipes2(); pump(); basket(1,149.8,TY2,brackets=(28,79,118)); basket(154.2,214,TY2,brackets=(203,))
    for j,m in enumerate((cgray,cgray,cwhite)): tube([(1,TY2+.42,9+j*.8),(214,TY2+.42,9+j*.8)],m,.3,0,'ex')
# ---------------------------------------------------------------- floor 1: boiler, router, VAV boxes, screen
def boiler():
    x0,y0,x1,y1=5,47,25,79; P=Part('boi'); P.box(x0,y0,.4,x1,y1,13,cab,1.2,4); P.box(x0-.05,y0+8.6,2,x1+.05,y0+9.2,13.08,accent,.05); P.box(x0+3,y0+2.6,12.9,x1-3,y0+7,13.25,blackx,.3,3); P.box(x0+4,y0+3.2,13.2,x0+10.6,y0+6.4,13.32,lcd,.05); [P.cyl(x1-7.6+i*1.9,y0+4.8,13.2,13.6,.6,steelx,seg=20) for i in range(3)]; P.done(); decal('boiler',x0+4.4,y0+19,13.05,11.2)
    for x,z in ((10,6),(20,6)): tube([(x,y1-.2,z),(x,y1+(13 if x<15 else 18),z),(-14,y1+(13 if x<15 else 18),z)],pvc,1.75,3.4,'vent',8); P=Part('vc'); P.cyl(x,z,y1,y1+1.6,2.2,rub,axis='y',seg=28); P.done()
    for i,(x,m,r) in enumerate(((7.6,cop,.56),(11,cop,.56),(15,gasy,.56),(18.6,cop,.44),(22,pvc,.44))):
        tube([(x,y0+.5,5.5),(x,BOT,5.5)],m,r,0,'bp',6)
        if i<4: ball_valve((x,y0-6.6,5.5),(0,1,0),r,(0,0,1),hyel if i==2 else hred)
        if i in(0,1): union((x,y0-3,5.5),(0,1,0),r,brs)
def spiralduct(pts,r,bend=None,step=5): 
    line=fillet(pts,bend or r*1.6); tube(pts,spiral,r,bend or r*1.6,'spi',8); acc=0
    for a,b in zip(line,line[1:]):
        L=(b-a).length; d=(b-a).normalized(); s=step-acc
        while s<L: band(a+d*s,d,r*1.012,.35,spiral); s+=step
        acc=(acc+L)%step
def vav(i,x):
    cy,cz=98.6,44; y0,y1,z0,z1=92,105,37,51; ex=x-8; spiralduct([(ex,cy,18),(ex,cy,cz),(x+.5,cy,cz)],4,6.6); P=Part('vb'); P.box(x,y0,z0,x+24,y1,z1,ductm,.15)
    for a in (x-.3,x+11.6,x+23.4): P.box(a,y0-.5,z0-.5,a+1,y1+.5,z1+.5,galv,.08)
    for a in (x+3,x+20): P.box(a,y0-.6,z1+.05,a+1.5,SB+1,z1+.22,galvp,0); P.box(a,y0-.75,z0-.4,a+1.5,y0-.55,z1+.2,galvp,0); P.box(a,y0-.6,z0-.45,a+1.5,SB+1,z0-.28,galvp,0)
    for a,b in ((-2.4,.45),(-3.6,.45)): P.cyl(x+a,cz,cy+3.8,cy+6,.28,brs,axis='y',seg=10)
    P.done(); X0,Y0,X1,Y1=x+4.4,y0+1.6,x+18.6,y1-1.4; Q=Part('vc'); Q.box(X0,Y0,z1+.2,X1,Y1,z1+.5,encl,.03); [Q.box(a,b,z1+.2,c,e,z1+4,encl,.05) for a,b,c,e in ((X0,Y0,X1,Y0+.3),(X0,Y1-.3,X1,Y1),(X0,Y0,X0+.3,Y1),(X1-.3,Y0,X1,Y1))]
    zz=z1+.5; Q.box(X0+.9,Y0+1.3,zz,X1-.9,Y1-1.2,zz+1.9,offw,.25,3); hx,hy=X1-3.3,(Y0+Y1)/2+.2; Q.cyl(hx,hy,zz+1.8,zz+2.6,2.1,slatex,seg=36); Q.cyl(hx,hy,zz+2.5,zz+3.5,.9,steelx,seg=6,smooth=False); Q.box(hx-1.7,hy-.3,zz+2.55,hx+1.7,hy+.3,zz+2.95,steelx,.08); plugs(Q,X0+1.2,Y0+.35,zz+.7,3,grayp,.62); plugs(Q,X0+3.6,Y0+.35,zz+.7,9,greenp,.62)
    Q.box(X0+1.3,Y0+1.8,zz+1.85,X0+8,Y0+4.7,zz+2.05,blackx,.1); Q.done(); decal('vav%d'%i,X0+1.1,Y0+4.9,zz+1.95,6.9); SPOT['vav%d'%i]=[X0,Y0,X1,Y1,z1+4]; SPOT['vav%d_lcd'%i]=[X0+1.45,Y0+4.55,zz+2.1,X0+7.85,Y0+1.95]
    # its own 24 volt transformer on the side of the enclosure, 120 volts come in conduit from above
    P=Part('vtr'); P.cyl(Y0+2.2,z1+2.2,X1-.4,X1+.5,.55,galvp,axis='x',seg=20); P.box(X1+.35,Y0+.7,z1+.9,X1+1.0,Y0+3.7,z1+3.5,galv,.1); P.box(X1+.9,Y0+.5,z1+.75,X1+3.1,Y0+3.9,z1+3.65,slatex,.3,3); P.box(X1+3.0,Y0+.7,z1+.9,X1+3.6,Y0+3.7,z1+3.5,galv,.1); P.cyl(X1+2,z1+2.2,Y0+3.8,Y0+4.6,.5,galvp,axis='y',seg=16); P.done()
    whip([(X1+2,Y0+4.4,z1+2.2),(X1+2,Y1+3,z1+1.6),(X1+2.4,SB+1,z1-2)],.42)
    for j,m_ in ((0,wr),(1,wb)): b=X0+3.6+(7.5+j)*.62; wire([(b,Y0+.6,zz+1.15),(b+.05,Y0+.75,zz+1.9),(b+.7,Y0+1.35-.35*j,zz+2.35),(X1-1.6,Y0+2.0-.35*j,zz+2.3),(X1-.25,Y0+2.35-.3*j,zz+1.75)],m_,.15,key='vp')
    for m,a,dy in ((clear,-2.4,0),(wr,-3.6,1.2)): wire([(x+a,cy+5.8,cz),(x+a+.4,cy+8+dy*.4,cz+2),(x+1.5,cy+8.4+dy*.3,cz+7),(X0+1.8+dy,Y1+1,z1+2),(X0+1.8+dy,Y1-1.2,z1+2)],m,.2,key='ft')
    R_=Part('rd'); turned(R_,[(6.2,x+24.2),(6.2,x+25),(5,x+28),(5,x+29)],spiral,'x',cy,cz,44); R_.done(); e=x+36; spiralduct([(x+28,cy,cz),(e,cy,cz),(e,88.6,cz)],5,5.6,4); F=Part('dif'); turned(F,[(5.1,89.2),(5.3,88.8),(8.6,86.4),(8.6,85.8),(5,87.6),(.1,87.6)],offw,'y',e,cz,48); turned(F,[(1,87.6),(5.4,86),(5.4,85.6),(.1,86.6)],offw,'y',e,cz,40); F.done()
    return X0+2.1,Y0+.3,zz+.7
TVX,TVY=89.6,49.5
def floor1():
    boiler(); y=54; r1=enclosure('blr',35,y,.2); ethernet('b','blr',*r1[:3],cblue,y+22); r2=enclosure('gw',64.4,y,.2,bus=True); ethernet('g','gw',*r2[:3],cblue,y+22)
    for k,r,z in (('b',r1,6.4),('g',r2,7.6)): cable(k,[(r[0],y+22.4,r[2]),(r[0],TY1+.6,r[2]),(r[0]+3,TY1+.6,z),(150,TY1+.5,z)],cblue,.3,1.8)
    whip([(24.8,60,6),(27.6,59.4,6),(31,58,5),(35,57.5,4)],.55); basket(37,149.8,TY1,brackets=(62,96,128)); basket(154.2,214,TY1,brackets=(203,))
    for j,m in enumerate((cgray,cgray,cwhite)): tube([(37,TY1+.42,9.4+j*.8),(214,TY1+.42,9.4+j*.8)],m,.3,0,'ex')
    spiralduct([(-2,97.4,13),(150,97.4,13)],7.6,None,6); [clevis((q,97.4,13),7.7,SB+1) for q in (28,72,116)]
    a=vav(1,42); c=vav(2,96); cx,cy,zb=r2[3:]; P=Part('kn3'); P.cyl(67,3.6,y+21,y+23.4,.85,galvp,axis='y',seg=18); P.done()
    cable('m1',[(cx+1.3,cy+.1,zb+1.1),(cx+1.0,cy-1,zb+2),(66.0,cy+1.2,zb+3),(65.9,cy+8,zb+2.8),(66.9,y+20,3.8),(67,y+24,3.8),(66,82,15.6),(60,87.6,34),(53,89.4,52),(a[0]+.6,a[1]-2.6,a[2]+.2),(a[0],a[1],a[2])],cpur,.32)
    cable('m2',[(a[0]+.5,a[1],a[2]),(a[0]+1.4,a[1]-2.8,a[2]+.4),(62,89.6,53),(78,87.4,53.6),(92,89.4,53),(c[0]-1,c[1]-2.6,c[2]+.3),(c[0],c[1],c[2])],cpur,.32)
    P=Part('tv'); x,y=TVX,TVY; P.box(x+14,y+5,0,x+30,y+20,2,rackm,.1); P.box(x,y,1.8,x+42,y+24.6,3.2,blackx,.3,3); P.box(x+.5,y+.7,3.15,x+41.5,y+24.1,3.25,glassb,.02); P.done(); SPOT['tv']=[x+.6,y+24,3.3,x+41.4,y+.8]
# ---------------------------------------------------------------- racks
def portx(x,i): return x+1.93+1.38*i
def gear(x,y,z,m,depth,h=3.5,ears=True):
    P=Part('gear'); P.box(x,y+.04,z-.2,x+19,y+h-.04,z,m,.05); P.box(x+.9,y+.1,z-depth,x+18.1,y+h-.1,z-.1,m,.05); [P.cyl(x+a,y+b,z-.02,z+.14,.2,steelx,seg=10) for a in (.4,18.6) for b in (.6,h-.6)]; return P
def jacks(P,x,y,z,idx=range(12)):
    for i in idx: a=portx(x,i); P.box(a-.52,y-.46,z-.02,a+.52,y+.46,z+.07,mat('jackf','#3a4147',.5),.03); P.box(a-.36,y-.34,z+.05,a+.36,y+.26,z+.09,hole,0)
def cordend(x,y,z,m): P=Part('ce'); P.box(x-.3,y-.27,z,x+.3,y+.27,z+.5,clear,.05); P.box(x-.36,y-.33,z+.4,x+.36,y+.33,z+1.5,m,.12); P.done()
def cord(k,a,b,m,z,out=2.6,mid=None,r=.24):
    """Patch cord between two jacks in the front of the rack"""
    cordend(*a,m); cordend(*b,m); p=[(a[0],a[1],a[2]+1.4),(a[0],a[1]+(b[1]-a[1])*.12,z+out)]+(mid or [((a[0]+b[0])/2,(a[1]+b[1])/2,z+out+.5)])+[(b[0],b[1]-(b[1]-a[1])*.12,z+out),(b[0],b[1],b[2]+1.4)]; cable(k,p,m,r)
def rings(x,y,z,h): 
    P=Part('ring')
    for i in range(5): a=x+2.2+i*3.65; [P.box(a+q,y+h*.5-1.2,z,a+q+.22,y+h*.5+1.2,z+3.2,rackm,.06) for q in (-1,1)]; P.box(a-1,y+h*.5-1.3,z+3.1,a+.4,y+h*.5+1.3,z+3.35,rackm,.06)
    P.done()
def rack(x,y0,y1,z,zb,wallrack=False):
    P=Part('rack')
    for a in (x-.9,x+18.4):
        P.box(a,y0,z-1.6,a+1.5,y1,z-.2,rackm,.08); P.box(a,y0,zb,a+1.5,y1,zb+1.4,rackm,.08); [P.box(a,q,zb,a+1.5,q+1.4,z-.3,rackm,.08) for q in ((y0,y1-1.4) if wallrack else (y1-1.4,))]
        q=y0+.7
        while q<y1-.6: P.box(a+.5,q,z-.22,a+.95,q+.4,z-.17,hole,0); q+=.875
    for q in ((y0,y1-1.4) if wallrack else (y1-1.4,)): [P.box(x-.9,q,c,x+19.9,q+1.4,c+1.4,rackm,.08) for c in (zb,z-1.6)]
    P.done()
R1X,R1Z,R2X,R2Z=157,34,157.4,19
SW1,SW2=(R1X,66.5),(R2X,147.5); P1Y,P2Y=73.5,154.5
A={'a1':1,'a2':2,'a3':5,'a8':9,'a9':11}; B={'b1':0,'b2':1,'b3':2,'b5':4,'b0':6,'b4':9,'b7':11}
def sp(k):
    (x,y),z,i=(SW1,R1Z,A[k]) if k[0]=='a' else (SW2,R2Z,B[k]); return (portx(x,i),y+1.75,z+.08)
def closet1():
    x,z=R1X,R1Z; rack(x,BOT,78.6,z,6); P=gear(x,P1Y,z,rackm,3); jacks(P,x,P1Y+1.35,z+.08); P.done(); decal('patch',x+1,P1Y+.05,z+.03,17); P=gear(x,70,z,rackm,1); P.done(); rings(x,70,z,3.5)
    P=gear(x,SW1[1],z,slatex,12); jacks(P,x,SW1[1]+1.75,z); P.done(); decal('sw1',x+1,SW1[1]+.05,z+.03,17); P=gear(x,64.75,z,rackm,1,1.75); P.done()
    P=gear(x,61.25,z,redr,13); RY=62.85; jacks(P,x,RY,z,()); 
    for a in (12.7,15.48): P.box(x+1+a-.52,RY-.46,z-.02,x+1+a+.52,RY+.46,z+.07,mat('jackf','#3a4147',.5),.03); P.box(x+1+a-.36,RY-.34,z+.05,x+1+a+.36,RY+.26,z+.09,hole,0)
    P.done(); decal('ipr',x+1,61.3,z+.03,17); P=gear(x,59.5,z,rackm,1,1.75); [P.box(x+2+i*1.1,60,z-.01,x+2.6+i*1.1,60.8,z+.09,hole,0) for i in range(14)]; P.done()
    y=54.25; P=gear(x,y,z,char,24,5.25)
    for i in range(6): a=x+1.2+i*1.86; P.box(a,y+.35,z-.02,a+1.7,y+2.55,z+.3,blackx,.08); P.box(a+.15,y+.55,z+.28,a+1.2,y+2.35,z+.36,rackm,.05); SPOT['disk%d'%i]=[a+1.42,y+2.1,z+.36]; P.box(a+1.32,y+2,z+.28,a+1.52,y+2.2,z+.33,lens,0)
    P.box(x+12.9,y+.7,z-.01,x+18,y+2.5,z+.1,blackx,.05); P.box(x+13.1,y+.85,z+.08,x+17.8,y+2.35,z+.13,lcd,0); P.done(); decal('srv',x+1.2,y+2.75,z+.03,11.4); SPOT['srv_lcd']=[x+13.1,y+2.35,z+.16,x+17.8,y+.85]; P=gear(x,52.5,z,rackm,1,1.75); P.done()
    y=47.25; P=gear(x,y,z,blackx,20,5.25); [P.box(x+10.4+i*.55,y+.8,z-.01,x+10.7+i*.55,y+4.5,z+.09,hole,0) for i in range(14)]; P.box(x+1.4,y+.7,z-.01,x+7.4,y+2.5,z+.12,lcd,.05); P.done(); decal('ups',x+1.3,y+2.8,z+.03,6.6); SPOT['ups_lcd']=[x+1.5,y+2.4,z+.16,x+7.3,y+.8]
    for q in (45.5,43.75,42,40.25,38.5,36.75,35): P=gear(x,q,z,rackm,.6,1.75); P.done()
    P=Part('vm'); P.box(x+20.4,40,z-4,x+20.8,78,z-.6,rackm,.05); [(P.box(x+20.4,q,z-.8,x+20.7,q+.3,z+3,rackm,.05),P.box(x+20.4,q,z+2.8,x+24.2,q+.3,z+3.1,rackm,.05),P.box(x+23.9,q,z-3,x+24.2,q+.3,z+3.1,rackm,.05)) for q in (45,53,61,69,77)]; P.done()
    # cables: tray, back of the patch panel, patch cord, switch
    for k,p,zt in (('b','a1',6.4),('g','a2',7.6)):
        i=A[p]; a=portx(x,i); cable(k,[(150,TY1+.5,zt),(a-2.4,TY1+.5,zt),(a,TY1-1.5,zt+3),(a,P1Y+3.6,21),(a,P1Y+1.35,31)],cblue,.3,1.6); cord(k,(a,P1Y+1.35,z+.08),sp(p),cblue,z,2.2+i*.25)
    f1,f2=(x+13.7,RY,z+.08),(x+16.48,RY,z+.08); cord('r1',f1,sp('a9'),cblue,z,2.2)
    cordend(*f2,corg); m=x+22.2; cable('up1',[(f2[0],f2[1],f2[2]+1.4),(f2[0]+.8,RY-1.2,z+3),(m-1.4,RY-1.6,z+2.6),(m,RY+2,z+1.6),(m,70,z+1.4),(m,77,z+.6),(m-1.6,83.6,z-9),(172.6,91,10),(171.4,98,6.6),(171.4,SB-1,6.6),(171.4,ST+2.6,6.6)],corg,.3)
    q=sp('a8'); cordend(*q,cblue); cable('s',[(q[0],q[1],q[2]+1.4),(q[0]+.7,q[1]-2.1,z+3.2),(m-2,65.2,z+2.6),(m-.3,63,z+1.8),(m-.4,59.4,z+.8),(x+20,57.4,z-5),(x+17,56.8,z-20)],cblue,.24)
    P=Part('bus'); P.box(186,90,2.2,200,92,2.5,mat('cub','#c08a62',.28,1,bump=.03,bscale=40),.05); [P.cyl(187.4+i*2.2,91,2.4,3.1,.42,inox,seg=6,smooth=False) for i in range(6)]; [P.cyl(a,91,.7,2.3,.6,redr,seg=16) for a in (187,199)]; P.done(); cable(None,[(189.6,91,3),(188.6,87.6,4),(182.4,85.4,12),(179,79.4,26),(177.6,78,32)],cgrn,.22); cable(None,[(194,91,3),(194.4,95,3),(194,SB+2,2)],cgrn,.22)
    P=Part('slv'); [(turned(P,[(2.1,SB-3),(2.35,SB-3),(2.35,ST+5),(2.1,ST+5)],galvp,'y',q,6.6,32),turned(P,[(2.3,ST+5),(2.7,ST+5.2),(2.7,ST+5.7),(2.0,ST+5.7)],rub,'y',q,6.6,32),disc(P,2.1,ST+3.6,ST+4.2,mat('putty','#b3342a',.9),'y',q,6.6)) for q in (171.4,178)]; P.done(); decal('sleeve',181.4,ST+4.6,.8,6)
def closet2():
    x,z=R2X,R2Z; rack(x,138.4,159.4,z,.8,True); P=gear(x,P2Y,z,rackm,3); jacks(P,x,P2Y+1.35,z+.08); P.done(); decal('patch',x+1,P2Y+.05,z+.03,17); P=gear(x,151,z,rackm,1); P.done(); rings(x,151,z,3.5)
    P=gear(x,SW2[1],z,slatex,11); jacks(P,x,SW2[1]+1.75,z); P.done(); decal('sw2',x+1,SW2[1]+.05,z+.03,17); P=gear(x,145.75,z,rackm,1,1.75); P.done()
    y=140.5; P=gear(x,y,z,blackx,14,5.25); [P.box(x+10.4+i*.55,y+.8,z-.01,x+10.7+i*.55,y+4.5,z+.09,hole,0) for i in range(14)]; P.box(x+1.4,y+.7,z-.01,x+7.4,y+2.5,z+.12,lcd,.05); P.done(); decal('ups',x+1.3,y+2.8,z+.03,6.6); SPOT['ups2_lcd']=[x+1.5,y+2.4,z+.16,x+7.3,y+.8]
    for k,p,zt,ty in (('a1','b1',6.2,.5),('a2','b2',7.2,.5),('p','b3',7.4,1)):
        i=B[p]; a=portx(x,i); cable(k,[(150,TY2+ty,zt),(a-2,TY2+ty,zt),(a,TY2-2,zt+.4),(a,P2Y+4.4,8.6),(a,P2Y+1.35,16)],corg,.3,1.6); cord(k,(a,P2Y+1.35,z+.08),sp(p),corg,z,2.1+i*.3)
    q=sp('b7'); cordend(*q,corg); cable('up2',[(171.4,ST+2.6,6.6),(171.4,ST+10,6.6),(173.4,ST+17,7),(178.6,ST+22,10),(180,141,16),(179.6,146.2,21.4),(q[0]+2.2,q[1]-1.6,z+3.4),(q[0],q[1]-.5,z+2.6),(q[0],q[1],z+1.5)],corg,.3)
    if LOOP: a,b=sp('b0'),sp('b4'); cord('lp',a,b,cyel,z,2.6,[(a[0]+.2,a[1]-4.6,z+3.4),((a[0]+b[0])/2,a[1]-6.6,z+3.6),(b[0]-.2,a[1]-4.6,z+3.4)],.3)
def cart(x,y,z,floor):
    P=Part('cart'); P.box(x-1.6,y-1,z-1.5,x+17.6,y-.02,z+13.4,carttop,.4,3); P.box(x-1.6,y-.8,z+13.3,x+17.6,y-.2,z+13.7,rail_,.1); P.box(x+6.6,floor+4,z+2,x+9.4,y-1,z+5,alux,.3); P.box(x+7,floor+4,z+2.4,x+9,y-1,z+4.6,steelx,.2)
    for a in (-1,1): beam(P,(x+8,floor+4,z+4),(x+8+a*9,floor+3,z+12),1.4,1.6,rail_,.3); beam(P,(x+8,floor+4,z+3),(x+8+a*9,floor+3,z-4),1.4,1.6,rail_,.3); [P.cyl(floor+1.5,z+c,x+8+a*9-.7,x+8+a*9+.7,1.5,blackx,axis='x',seg=24) for c in (12,-4)]
    P.done()
def laptop(n):
    x,y,z=(185,47,20) if n==1 else (184,147,16); W,H,DP=16,10,9.6; cart(x,y,z,34 if n==1 and 0 else (ST if n==2 else 8)); a=rad(16); Q=Part('deck'); Q.box(x,y+.05,z,x+W,y+.6,z+DP,alux,.2,4); Q.cyl(y+.6,z-.02,x+1,x+W-1,.24,blackx,axis='x',seg=18); Q.box(x+5.6,y+.56,z+6.2,x+10.4,y+.62,z+9.2,mat('padm','#aab1b5',.4,.4),.04); Q.done()
    me=decal('keyb',0,0,0,14.6); me.matrix_world=Matrix.Translation(v(x+.7,y+.62,z+5.9))@Matrix.Rotation(-math.pi/2,4,'X'); u=Vector((0,math.cos(a),-math.sin(a))); n_=Vector((0,math.sin(a),math.cos(a))); o=Vector((x,y+.7,z-.1)); f=lambda p,q,r=0: tuple(o+Vector((p,0,0))+u*q+n_*r)
    L=Part('lid'); L.box(0,0,-.3,W,H,0,alux,.25,4); L.box(.12,.12,-.05,W-.12,H-.12,.03,glassb,.2,3); place(L,o,(1,0,0),u); SPOT['lap%d'%n]=[f(.45,H-.45,.05),f(W-.45,H-.45,.05),f(W-.45,.7,.05),f(.45,.7,.05)]
    P=sp('a3' if n==1 else 'b5'); zf=R1Z if n==1 else R2Z; cordend(*P,cwhite); Q=Part('lp'); Q.box(x-1.5,y+.12,z+3.6,x+.05,y+.62,z+4.4,cwhite,.08); Q.done()
    cable('l%d'%n,([(x-1.4,y+.38,z+4),(x-2.8,y-.6,z+6),(x-5,y+3,37.6),(x-8.4,y+10.4,38.8),(P[0]+3.4,58.4,38.6),(P[0]+.5,64.2,37.8),(P[0],P[1]-.4,zf+2.6),(P[0],P[1],zf+1.5)] if n==1 else [(x-1.4,y+.38,z+4),(x-2.6,y-1.4,z+5),(x-6,y-4.2,24),(P[0]+8.6,142.4,24.4),(P[0]+2.2,143.4,23.6),(P[0],P[1]-1.4,zf+3),(P[0],P[1],zf+1.5)]),cwhite,.24)
for k in list(A)+list(B): p=sp(k); SPOT[k]=[p[0],p[1]+.62,p[2]+.05]
SPOT.update({'r0':[R1X+13.7,63.5,R1Z+.1],'r1':[R1X+16.48,63.5,R1Z+.1],'patch':[R1X,P1Y,R1X+19,P1Y+3.5,R1Z],'patch2':[R2X,P2Y,R2X+19,P2Y+3.5,R2Z],'sw1':[R1X,66.5,R1X+19,70,R1Z],'sw2':[R2X,147.5,R2X+19,151,R2Z],'ipr':[R1X,61.25,R1X+19,64.75,R1Z],'srv':[R1X,54.25,R1X+19,59.5,R1Z],'ups':[R1X,47.25,R1X+19,52.5,R1Z],'ups2':[R2X,140.5,R2X+19,145.75,R2Z]})
for f in (building,floor2,floor1,closet1,closet2): f()
if LAP: laptop(LAP)
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9edf0'); bg.inputs[1].default_value=float(args.get('sky',.95))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-120,420,620),(90,110,30),260,float(args.get('key',21000)),'#fff6ea'); area((560,230,560),(120,100,20),300,float(args.get('fill',11000)),'#f1f6fb')
for p,t,s,e in (((70,106,60),(70,50,0),130,420),((180,106,60),(178,50,10),46,300)): q=area(p,t,s,e*float(args.get('room',1)),'#fffaf0',16); q.visible_camera=False; q.visible_glossy=False
TX_,TY_,TZ_=float(args.get('cx',94)),float(args.get('cy',108.6)),32
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=rad(YAW),rad(PITCH)
o.location=v(TX_+DIST*math.sin(a)*math.cos(b),TY_-DIST*math.sin(b),TZ_+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX_,TY_,TZ_)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',480)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',226)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def around(pts,pad=2):
    q=[proj(p) for p in pts]; return [max(0,min(a[0] for a in q)-pad),max(0,min(a[1] for a in q)-pad),min(FW,max(a[0] for a in q)+pad),min(FH,max(a[1] for a in q)+pad)]
def corners(x0,y0,z0,x1,y1,z1): return [(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
AREAS={'l1':around(corners(162,34,18,205,71,40),3),'l2':around(corners(160,ST+1,10,204,159.6,34),3),'cable':around(corners(AX[1]+20,AY+8,AZ1,AX[1]+42,AY+33,AZ1+12),2),'loop':around(corners(165,138,18,173,152,24),3)}; AREAS['loop2']=AREAS['loop']
if 'crop' in args: border([float(k) for k in args['crop'].split(',')])
elif PASS!='base' and 'whole' not in args: border(AREAS[PASS])
def matrix():
    import numpy as np
    Q=[]
    for p in [(x,y,z) for x in (0,90,190) for y in (40,110,176) for z in (0,30,60)]: q=w2c(sc,o,v(*p)); X,Y=q.x*FW,(1-q.y)*FH; h=[*p,1]; Q.append([*h,0,0,0,0,*[-X*k for k in h]]); Q.append([0,0,0,0,*h,*[-Y*k for k in h]])
    M=np.linalg.svd(np.array(Q))[2][-1].reshape(3,4); return (M/M[2,3]).tolist()
def seen(line,near=.75):
    """The way of a cable on the picture, with a mark where something stands in front of it"""
    dg=bpy.context.evaluated_depsgraph_get(); O=o.location; pts=[Vector(line[0])]
    for p in line[1:]:
        p=Vector(p); L=(p-pts[-1]).length
        if L<.02: continue
        n=max(1,int(L/.6)); a=pts[-1]; pts+=[a.lerp(p,(i+1)/n) for i in range(n)]
    out=[]
    for p in pts: q=v(*p); d=(q-O); hit,loc,*_=sc.ray_cast(dg,O,d.normalized()); out.append([*proj(p),0 if not hit or (loc-O).length>d.length-near*S else 1])
    for i in range(len(out)):                                                              # a thin wire in front of it does not count
        k=[out[j][2] for j in range(max(0,i-2),min(len(out),i+3))]
        if out[i][2] and sum(k)<4: out[i][2]=2
    for q in out: q[2]=0 if q[2]==2 else q[2]
    return out
json.dump({'M':matrix(),'spot3':SPOT,'areas':AREAS,'ways':{k:seen(q) for k,q in WAYS.items()} if 'fast' not in args else {}},open(HERE+'out/scene-'+PASS+'.json','w'))
sc.render.filepath=os.path.abspath(OUT)
if 'norender' in args: sys.stdout.flush(); os._exit(0)
print('objects',len(bpy.data.objects)); bpy.ops.render.render(write_still=True)

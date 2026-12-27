# Builds and renders a building of two floors with its network, cut open. Own design; no real product is copied.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kit; from kit import *
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png')
random.seed(7); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
SPOT={}; WAYS={}
# ---------------------------------------------------------------- materials
cut=mat('cut','#cf2f26',.5); foam=mat('foam','#e3c065',.9,bump=.5,bscale=90); galv=mat('galv','#b9c0c5',.36,.85,bump=.06,bscale=26); galv2=mat('galv2','#9ea6ac',.4,.8,bump=.05,bscale=26); alu=mat('alu','#d3d8db',.3,.9); steel=mat('steel','#b4babf',.28,1); dark=mat('dark','#0b0c0d',.9); black=mat('black','#1a1c1e',.5)
copper=mat('copper','#c9784a',.26,1); brass=mat('brass','#c9a35c',.3,1); conc=mat('conc','#bdb9b1',.9,bump=.3,bscale=60); concd=mat('concd','#a9a59d',.95,bump=.5,bscale=40); foil=mat('foil','#cfd4d8',.3,.95,bump=.25,bscale=40)
white=mat('white','#eceeed',.4); lgray=mat('lgray','#d6dadc',.42); mgray=mat('mgray','#8d959b',.5); slate=mat('slate','#3d4854',.45); red=mat('red','#d2322a',.4); green=mat('green','#2f8f55',.5); yellow=mat('yellow','#e8b923',.45); glassk=mat('glassk','#07090b',.09,coat=1)
paint=mat('paint','#e3e6e4',.85); paint2=mat('paint2','#dfe3e4',.88); epoxy=mat('epoxy','#8b959c',.42,bump=.05,bscale=30,coat=.25); carpet=mat('carpet','#6f7f8c',1,bump=.8,bscale=320); vinyl=mat('vinyl','#a7b0b6',.45,coat=.2); base_=mat('base_','#4a545c',.6)
brick=mat('brick','#b5583c',.85,bump=.4,bscale=70); wood=mat('wood','#c79a6a',.5,bump=.08,bscale=20); woodd=mat('woodd','#a87d50',.55); fabric=mat('fabric','#2f3a45',.95,bump=.6,bscale=300); plastic=mat('plastic','#23282d',.45); leaf=mat('leaf','#3f8a4c',.6); leaf2=mat('leaf2','#2f7340',.6); pot=mat('pot','#dfe2e2',.4); soil=mat('soil','#4a3527',.95)
lamp=mat('lamp','#fffaf0',.4,emit=2.4); glass=mat('glass','#ffffff',.05,alpha=.1); pump=mat('pump','#2c5f88',.42,coat=.2); boil=mat('boil','#3f6f97',.4,coat=.25); hotp=mat('hotp','#c8432f',.42,coat=.15); coldp=mat('coldp','#3f7fc0',.42,coat=.15); rackm=mat('rackm','#2a3035',.5); mug=mat('mug','#d52e24',.35)
CU={'A':mat('wA','#2368c4',.4),'B':mat('wB','#e07a1e',.42),'P':mat('wP','#6f4aa6',.42)}
def rbox(P,cx,cy,cz,sx,sy,sz,m,ang=0,axis='z',bev=.1,about=None):
    old=set(P.bm.verts); P.box(cx-sx/2,cy-sy/2,cz-sz/2,cx+sx/2,cy+sy/2,cz+sz/2,m,bev,1); new=[q for q in P.bm.verts if q not in old]
    if ang: a={'x':'X','y':'Z','z':'Y'}[axis]; sg=-1 if axis=='z' else 1; bmesh.ops.rotate(P.bm,cent=v(*(about or (cx,cy,cz))),matrix=Matrix.Rotation(math.radians(ang)*sg,3,a),verts=new)
def turn(P,pts,m,axis,c1,c2,seg=48,smooth=True):
    rings=[]
    for r,t in pts: rings.append([P.bm.verts.new(v(t,c1+r*math.cos(math.tau*i/seg),c2+r*math.sin(math.tau*i/seg)) if axis=='x' else v(c1+r*math.cos(math.tau*i/seg),t,c2+r*math.sin(math.tau*i/seg))) for i in range(seg)])
    f=[P.bm.faces.new((a[i],a[(i+1)%seg],b[(i+1)%seg],b[i])) for a,b in zip(rings,rings[1:]) for i in range(seg)]; P._finish(f,m,smooth); bmesh.ops.recalc_face_normals(P.bm,faces=f)
D=150; X1=800; H1=176; F2=190; H2=F2+176; WALL=552
# ---------------------------------------------------------------- building
def slab(y,top,m,x0=-18):
    P=Part('slab'); P.box(x0,y,0,X1,top-1,D,conc,.2); P.box(0,top-1,0,WALL,top,D-.4,m[0],0); P.box(WALL,top-1,0,X1,top,D-.4,m[1],0)
    for q in (y,top-.6): P.box(x0,q-.5,D-.4,X1,q+.5,D+.6,cut,0)
    for i in range(46): x=random.uniform(x0+4,X1-4); yy=random.uniform(y+2,top-4); q=random.uniform(.5,1.6); P.box(x,yy,D-.2,x+q*1.4,yy+q,D+.25,concd,.2,1)
    P.done()
def building():
    slab(-14,0,(epoxy,vinyl)); slab(H1,F2,(epoxy,carpet),0); P=Part('roof'); P.box(-18,H2,0,X1,H2+13,D,conc,.2)
    for q in (H2,H2+13): P.box(-18,q-.5,D-.4,X1,q+.5,D+.6,cut,0)
    P.done()
    wx0,wx1,wy0,wy1=612,748,F2+62,F2+148; P=Part('bwall'); P.box(0,0,-6,X1,H1,0,paint,0); P.box(0,F2,-6,wx0,H2,0,paint2,0); P.box(wx1,F2,-6,X1,H2,0,paint2,0); P.box(wx0,F2,-6,wx1,wy0,0,paint2,0); P.box(wx0,wy1,-6,wx1,H2,0,paint2,0); P.box(0,0,0,X1,6,1,base_,.2); P.box(0,F2,0,X1,F2+6,1,base_,.2); P.done()
    W=Part('win')
    for a in ((wx0-1,wy0-1,wx1+1,wy0+3),(wx0-1,wy1-3,wx1+1,wy1+1),(wx0-1,wy0+3,wx0+3,wy1-3),(wx1-3,wy0+3,wx1+1,wy1-3),(678,wy0+3,682,wy1-3)): W.box(a[0],a[1],-5.2,a[2],a[3],-.6,alu,0)
    W.box(wx0-5,wy0-4,-1,wx1+5,wy0-1,9,white,.6); W.done(); g=Part('gls'); g.box(wx0+2,wy0+2,-3.2,wx1-2,wy1-2,-2.8,glass,0); g=g.done(); g.visible_shadow=False
    s=decal('sky',wx0-24,wy0-18,-46,182); s.visible_shadow=False; m=MATS['img_sky'].node_tree; b=next(n for n in m.nodes if n.type=='BSDF_PRINCIPLED'); t=next(n for n in m.nodes if n.type=='TEX_IMAGE'); m.links.new(t.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.55
    P=Part('lwall'); P.box(-18,-14,0,-9,H2+13,D-1,concd,0); P.box(-9,0,0,-2.4,H2,D,foam,0); P.box(-2.4,0,0,0,H2,D,paint,0); h=11.4; n=int((H2+27)/h)
    for i in range(n):
        y=-14+i*h
        if i%2: P.box(-17.2,y+.4,D-1,-9.6,y+h-.4,D+.3,brick,.25,1)
        else: P.box(-17.2,y+.4,D-1,-13.6,y+h-.4,D+.3,brick,.25,1); P.box(-12.8,y+.4,D-1,-9.6,y+h-.4,D+.3,brick,.25,1)
    for x,a,b in ((-18,-14,H2+13),(-9,0,H2),(-.2,0,H1),(-.2,F2,H2)): P.box(x-.4,a,D-.4,x+.4,b,D+.6,cut,0)
    P.done()
    P=Part('part')                               # the inner walls end early, so that one can look behind them
    for a,b in ((0,H1),(F2,H2)):
        P.box(WALL,a,0,WALL+8,b,44,paint,0)
        for x in (WALL,WALL+8): P.box(x-.4,a,43.6,x+.4,b,44.6,cut,0)
    P.done()
    for k,y in (('floor1',-12.4),('floor2',H1+1.6)): P=Part('plate'); P.box(10,y,D,10+META[k][0],y+META[k][1],D+1.4,white,.5); P.done(); decal(k,10,y,D+1.5)
    for y in (H1,H2):                            # lights below the ceiling
        for x in (150,420,690):
            P=Part('light'); P.box(x-46,y-4,58,x+46,y,74,white,.8); P.box(x-44,y-4.5,60,x+44,y-3.9,72,lamp,0); P.done()
def tray(y,x0,x1):
    P=Part('tray')
    for z in (7,31): P.box(x0,y,z-.5,x1,y+1,z+.5,galv,0); P.box(x0,y+7,z-.5,x1,y+8,z+.5,galv,0)
    for z in (13,19,25): P.box(x0,y-.4,z-.4,x1,y+.4,z+.4,galv,0)
    for i in range(int((x1-x0)/12)+1): x=x0+i*12; P.box(x-.4,y-.9,7,x+.4,y-.1,31,galv,0); P.box(x-.4,y-.9,30.6,x+.4,y+8,31.4,galv,0); P.box(x-.4,y-.9,6.6,x+.4,y+8,7.4,galv,0)
    for i in range(int((x1-x0)/90)+1): x=x0+18+i*90; P.box(x-1.4,y-3.4,0,x+1.4,y-1.2,33,galv2,.2); P.box(x-1.4,y-12,0,x+1.4,y-1.2,2,galv2,.2)
    P.done()
# ---------------------------------------------------------------- devices
def screw(x,y,z,r=1.5): P=Part('scr'); P.cyl(x,y,z,z+1,r,steel,seg=16,r2=r*.86); P.done()
def led(n,x,y,z,r=1.1): SPOT[n]=(round(x,2),round(y,2),round(z,2))
def dev(k,name,x,y,z0,z1,m=lgray,feet=True):
    """A controller with a printed face; its small screen stays black, the page writes the address on it"""
    w,h=META[name]; P=Part('dev'); P.box(x,y,z0,x+w,y+h,z1,m,1.6,3)
    if feet:
        for q in (x-4,x+w-3): P.box(q,y+h/2-5,z0,q+7,y+h/2+5,z0+2.4,m,.6)
    P.done(); decal(name,x,y,z1+.12); SPOT[k]=(x,y,x+w,y+h,z1)
def face(k,x0,y0,x1,y1,z): SPOT[k+'_lcd']=(x0,y1,z+.2,x1,y0); P=Part('glassy'); P.box(x0,y0,z,x1,y1,z+.2,glassk,.5); P.done()
def plugtop(x,y,z,m,plug=True):
    P=Part('rj'); P.box(x-3.4,y-.6,z-3.4,x+3.4,y+1.4,z+3.4,black,.4)
    if plug: P.box(x-2.4,y+.6,z-2.2,x+2.4,y+7,z+2.2,m,.7)
    P.done()
def cable(k,pts,m,r=1.7): WAYS[k]=[[round(c,2) for c in p] for p in pts]; wire(pts,CU[m],r,key='c'+k)
TY1,TY2=146,F2+155
PORT={}
def ports(name,x,y,z,n,pitch,w=5.4):
    P=Part('ports')
    for i in range(n):
        cx=x+i*pitch; P.box(cx-w/2,y-2.6,z-.1,cx+w/2,y+2.6,z+.35,dark,.1); P.box(cx-1.2,y-3,z,cx+1.2,y-2.2,z+.4,dark,.1); PORT[name+str(i)]=(cx,y,z); SPOT['%s%d'%(name,i)]=(round(cx,2),round(y+4.6,2),z+.5)
    P.done()
def jack(x,y,z,m):
    P=Part('rjf'); P.box(x-2.3,y-2.2,z-.6,x+2.3,y+2.2,z+6.4,m,.6); P.done()
def rack():
    x0,x1,z0,z1=585,705,24,97; P=Part('rack')
    for x in (x0,x1-6):
        for z in (z0,z1-6): P.box(x,0,z,x+6,154,z+6,rackm,.6)
    P.box(x0,0,z0,x1,5,z1-.6,rackm,.6); P.box(x0,150,z0,x1,154,z1,rackm,.6); P.box(x0+1,5,z0,x1-1,150,z0+1.4,rackm,0); P.box(x0+.4,5,z0+4,x0+1.4,150,z1-6,black,0); P.box(x1-1.4,5,z0+4,x1-.4,150,z1-6,black,0); P.done(); z=z1-1; X=x0+6
    def unit(name,y,depth=50,m=rackm): w,h=META[name]; P=Part('u'); P.box(X,y,z-depth,X+w,y+h,z,m,.5); P.done(); decal(name,X,y,z+.12); SPOT[name]=(X,y,X+w,y+h,z)
    unit('patch',136); unit('ipr',114); unit('sw1',90); unit('srv',46); unit('ups',8); f=z+.12
    ports('r',X+79.5,119.4,f,2,18,7); ports('a',X+30,98,f,10,7.9); face('srv',X+86,46+16,X+105,46+28,f); face('ups',X+36,8+9,X+70,8+23,f)
    for i in range(6): led('disk%d'%i,X+45.6+i*6.6,46+26,f+.3)
    for y in (10,34,48,78,92,104,116,128): 
        for x in (x0+3,x1-3): screw(x,y,z1,.9)
    # cables: they come down on the left side of the rack
    def drop(k,lane,port,m,x): p=PORT[port]; return [(576-lane*.0,TY1+3,12+lane*4),(581,TY1+2,40+lane*4),(582-lane*1.6,150,98+lane),(581-lane*1.7,126,103+lane*1.2),(582-lane*1.4,p[1]-9-lane*2.4,106+lane),(x-8,p[1]-12-lane*1.8,107+lane),(p[0],p[1]-6,p[2]+10),(p[0],p[1],p[2]+4)]
    return drop
def f1():
    drop=rack(); y=TY1+2.4; ctl=62                # the controllers of floor 1 stand on the wall
    dev('blr','blr',130,ctl,0,22); face('blr',134,ctl+17,186,ctl+32,22.1); dev('gw','gw',214,ctl,0,22); face('gw',218,ctl+17,270,ctl+32,22.1)
    for k,cx,lane,port in (('b',160,0,'a1'),('g',230,1,'a2')):
        plugtop(cx,ctl+50,11,CU['A']); p=PORT[port]; cable(k,[(cx,ctl+56,11),(cx,ctl+74,11),(cx+1,y-10,12+lane*4),(cx+12,y,12+lane*4),(cx+40,y+.6,12+lane*4),(400,y+.4,12+lane*4),(540,y+.6,12+lane*4)]+drop(k,lane,port,'A',p[0]),'A'); jack(p[0],p[1],p[2],CU['A'])
    # wall jack for the laptop, with its cable
    P=Part('jack'); P.box(524,38,0,538,56,2.4,white,.8); P.box(528,44,2.2,534,50,2.8,dark,.1); P.done(); lane=2; p=PORT['a3']; SPOT['jack1']=(531,47,3)
    cable('j',[(531,47,2),(531,58,3),(531,100,3),(531,y-8,8),(534,y,20),(544,y+.4,20)]+drop('j',lane,'a3','A',p[0]),'A'); jack(p[0],p[1],p[2],CU['A'])
    p,q=PORT['a0'],(591+80,46+31,96); s=PORT['a8']; cable('s',[(s[0],s[1],s[2]+4),(s[0],s[1]-3,s[2]+11),(696,86,109),(702.4,74,108.4),(701,61,106),(696,53,101),(692,51,96.6)],'A'); jack(s[0],s[1],s[2],CU['A'])
    r0,r1=PORT['r0'],PORT['r1']; s=PORT['a9']; cable('r1',[(r0[0],r0[1],r0[2]+4),(r0[0]+.4,r0[1]-3,r0[2]+11),((r0[0]+s[0])/2+3,(r0[1]+s[1])/2+1,r0[2]+14),(s[0]+.4,s[1]-1,s[2]+10),(s[0],s[1],s[2]+4)],'A'); jack(r0[0],r0[1],r0[2],CU['A']); jack(s[0],s[1],s[2],CU['A'])
    # up to floor 2: right side of the rack, over its top, through the wall and the pipe
    t=PORT['r1']; w=TY2+2.4; e=PORT['b0'] if 'b0' in PORT else None
    WAYS['up1']=[(t[0],t[1],t[2]+4),(t[0]+3,t[1]-2,t[2]+12),(705,122,108),(711,140,103),(709,157,94),(690,164,60),(640,165,30),(590,TY1+7,24),(540,TY1+6,24),(516,TY1+6,22),(510,TY1+10,17),(509.6,TY1+18,14)]
    wire(WAYS['up1'],CU['B'],1.7,key='up1'); jack(t[0],t[1],t[2],CU['B']); P=Part('pipe'); P.cyl(509.6,14,H1-14,F2+22,6,galv,axis='y',seg=30); P.cyl(509.6,14,H1-3,H1+.2,8.4,galv2,axis='y',seg=30); P.cyl(509.6,14,F2,F2+2.4,8.4,galv2,axis='y',seg=30); P.cyl(509.6,14,H1-14.4,H1-13,6.8,black,axis='y',seg=30); P.cyl(509.6,14,F2+21,F2+22.4,6.8,black,axis='y',seg=30); P.done()
def boxes():
    # two VAV boxes below the ceiling, each with its own duct from the wall
    for i,x in enumerate((312,424)):
        y0,y1,z0,z1=100,146,34,92; P=Part('vav'); P.box(x,y0,z0,x+92,y1,z1,galv,.5); P.box(x+92,y0+4,z0+5,x+97,y1-4,z1-5,galv2,.3)
        for q in (x,x+91): P.box(q-1,y0-1.4,z0-1.4,q+2,y1+1.4,z1+1.4,galv2,.2)
        P.cyl(x+20,(y0+y1)/2,0,z0,17,galv,seg=44)
        for z in (6,14,22,30): P.cyl(x+20,(y0+y1)/2,z-.7,z+.7,17.8,galv2,seg=44)
        for q in (x+6,x+86): P.cyl(q,z1-8,y1,H1,.8,steel,axis='y',seg=10); P.cyl(q,z0+8,y1,H1,.8,steel,axis='y',seg=10)
        P.cyl(x+74,(z0+z1)/2,y0-10,y0,15,foil,axis='y',seg=36); turn(P,[(15,y0-10),(27,y0-17),(28,y0-17),(28,y0-18.6)],white,'y',x+74,(z0+z1)/2,40); turn(P,[(20,y0-18),(20.6,y0-19.4),(.1,y0-17)],lgray,'y',x+74,(z0+z1)/2,40); turn(P,[(10,y0-19),(10.6,y0-20.6),(.1,y0-18)],white,'y',x+74,(z0+z1)/2,40); P.done()
        k='vav%d'%(i+1); dev(k,k,x+6,y0+6,z1,z1+11,feet=False); face(k,x+10,y0+14,x+52,y0+27,z1+11.1); A=Part('act'); A.box(x+64,y0+14,z1,x+80,y0+38,z1+9,slate,1,3); A.done()
    a=[(252,62,11),(252,52,11.5),(255,44,17),(264,38.5,32),(280,38,54),(298,46,78),(314,64,95),(326,86,102),(331,100,102.6),(332,106,102)]; P=Part('gr'); P.box(244,58,6,260,62.6,16,green,.5); 
    for x in (324,436): P.box(x-2,102,93,x+18,106.4,101,green,.5)
    P.done(); cable('m1',a,'P'); cable('m2',[(337,106,102),(339,100,104),(352,91,106),(386,86,107),(422,91,106),(438,100,104),(441,106,102)],'P')
def boiler():
    x0,x1,z0,z1=22,104,16,92; P=Part('boil'); P.box(x0-4,0,z0-4,x1+4,4,z1+4,conc,.6); P.box(x0,4,z0,x1,84,z1,boil,3,3); P.box(x0+6,46,z1,x1-6,78,z1+1.6,lgray,.8); P.box(x0+10,56,z1+1.4,x0+36,72,z1+2,glassk,.4); P.box(x0+6,10,z1,x1-6,42,z1+1.2,slate,.8)
    P.cyl((x0+x1)/2,26,z1+1,z1+15,13,red,seg=40); P.cyl((x0+x1)/2,26,z1+15,z1+17,9,black,seg=32)
    for q in range(5): P.box(x0+48+q*5,57,z1+1.4,x0+51+q*5,70,z1+2,dark,.1)
    P.cyl(x0+58,40,84,H1,11,galv,axis='y',seg=36)
    for y in (90,124,158): P.cyl(x0+58,40,y,y+2,11.8,galv2,axis='y',seg=36)
    P.done(); wire([(x0+16,84,70),(x0+16,96,70),(x0+15,99,66),(x0+10,100,30),(x0+8,102,20),(x0+7,108,18),(x0+7,H1,18)],hotp,4,key='hp'); wire([(x0+30,84,70),(x0+30,90,70),(x0+29,92.6,66),(x0+24,93,30),(x0+22,95,20),(x0+21,102,18),(x0+21,H1,18)],coldp,4,key='cp')
def f2():
    y=TY2+2.4; x0,y0=405,F2+100; P=Part('sw'); P.box(x0,y0,0,x0+92,y0+26,20,slate,1,3); P.done(); decal('sw2',x0,y0,20.12); SPOT['sw2']=(x0,y0,x0+92,y0+26,20); ports('b',x0+11,y0+18.4,20.12,8,10,6)
    for i,x in enumerate((20,164)):
        z0,z1=14,92; P=Part('ahu'); P.box(x-2,F2,z0-2,x+122,F2+6,z1+2,slate,.6); P.box(x,F2+6,z0,x+120,F2+96,z1,lgray,1.4,3); P.box(x+76,F2+8,z1,x+77,F2+94,z1+.5,mgray,0); P.box(x+81,F2+50,z1,x+115,F2+90,z1+.8,slate,.6)
        for q in range(9): rbox(P,x+98,F2+53.5+q*4.2,z1+1.4,32,.8,3.4,mgray,30,'x',.1)
        for q in (F2+20,F2+38): P.box(x+80,q,z1,x+84,q+8,z1+3.4,black,.5)
        P.box(x+88,F2+14,z1,x+114,F2+40,z1+.6,white,.4); P.cyl(x+101,F2+27,z1+.4,z1+1.4,8,galv2,seg=36); P.box(x+30,F2+96,z0+10,x+90,H2,z0+46,galv,.3)
        for q in (F2+96,F2+130): P.box(x+28,q,z0+8,x+92,q+2.4,z0+48,galv2,.2)
        P.done(); k='ahu%d'%(i+1); dev(k,k,x+9,F2+30,z1,z1+14,feet=False); face(k,x+13,F2+47,x+65,F2+62,z1+14.1); cx=x+22; lane=2-i*1; port='b%d'%(i+1); p=PORT[port]; plugtop(cx,F2+80,z1+8,CU['B'],not (k=='ahu2' and PASS=='cable'))
        if not (k=='ahu2' and PASS=='cable'):
            dn=[(p[0]+0,y-1,20+i*2),(p[0],y-10,26),(p[0],y0+26,27),(p[0],p[1]-1,29),(p[0],p[1],24)]
            cable('ab'[0]+str(i+1),[(cx,F2+86,z1+8),(cx,F2+97,z1+7),(cx-2,F2+103,z1),(cx-6,F2+112,60),(cx-6,F2+134,30),(cx-4,y-6,14+i*4),(cx+8,y,14+i*4),(cx+40,y+.5,14+i*4),(p[0]-30,y+.4,14+i*4),(p[0]-7,y+.4,16+i*4)]+dn,'B'); jack(p[0],p[1],p[2],CU['B'])
        else:                                    # the plug hangs beside the controller
            wire([(x+4,F2+38,z1+8),(x+3.4,F2+54,z1+9),(x+4.4,F2+76,z1+8),(x+9,F2+97,z1),(cx-6,F2+114,60),(cx-6,F2+134,30),(cx-4,y-6,18),(cx+8,y,18),(cx+40,y+.5,18),(p[0]-30,y+.4,18),(p[0]-7,y+.4,20),(p[0]+0,y-1,22),(p[0],y-10,26),(p[0],y0+26,27),(p[0],p[1]-1,29),(p[0],p[1],24)],CU['B'],1.7,key='off'); jack(p[0],p[1],p[2],CU['B']); Q=Part('loose'); rbox(Q,x+4,F2+34,z1+8,4.8,8,4.4,CU['B'],0,'z',.6); rbox(Q,x+4,F2+28.4,z1+8,4.2,5,3.8,lgray,0,'z',.3); Q.done()
    # pump with its drive
    P=Part('pmp'); cx,cz=346,54; P.box(cx-40,F2,cz-20,cx+40,F2+7,cz+20,conc,.8); P.box(cx-30,F2+7,cz-9,cx+30,F2+11,cz+9,slate,.5); P.cyl(F2+28,cz,cx-2,cx+34,12.4,pump,axis='x',seg=40); P.cyl(F2+28,cz,cx+34,cx+38,11,slate,axis='x',seg=40); P.box(cx+6,F2+39,cz-6,cx+20,F2+45,cz+6,pump,1); P.cyl(F2+28,cz,cx-14,cx-2,5,slate,axis='x',seg=24); P.cyl(F2+28,cz,cx-32,cx-14,16.4,pump,axis='x',seg=48)
    for q in range(12): a=q*math.tau/12; P.box(cx+2,F2+28+12*math.sin(a)-.4,cz+12*math.cos(a)-.4,cx+31,F2+28+14*math.sin(a)+.4,cz+14*math.cos(a)+.4,pump,.1)
    P.box(cx+10,F2+10,cz-8,cx+26,F2+18,cz+8,slate,.4); P.done(); wire([(cx-32,F2+28,cz),(cx-38,F2+28,cz),(cx-43,F2+30,cz-3),(cx-44,F2+36,cz-8),(cx-44,F2+50,24),(cx-44,F2+60,12),(cx-44,H2,12)],coldp,4.6,key='pi'); wire([(cx-23,F2+42,cz),(cx-23,F2+54,cz),(cx-23,F2+60,48),(cx-24,F2+66,26),(cx-26,F2+74,13),(cx-26,H2,12)],coldp,4.6,key='po')
    dev('drive','drive',334,F2+72,0,24,slate); face('drive',338,F2+98,380,F2+113,24.1); plugtop(368,F2+132,12,CU['B']); p=PORT['b3']; wire([(350,F2+72,12),(350,F2+60,14),(357,F2+52,40),(359,F2+44,54)],black,1.7,key='mc')
    cable('p',[(368,F2+138,12),(368,y-7,16),(376,y,24),(400,y+.4,24),(p[0]-6,y+.2,24),(p[0],y-2,25),(p[0],y-11,26.6),(p[0],y0+26,27),(p[0],p[1]-1,29),(p[0],p[1],24)],'B'); jack(p[0],p[1],p[2],CU['B'])
    # the cable from the rack comes up through the pipe
    p=PORT['b7']; WAYS['up2']=[(509.6,F2+20,14),(509.6,F2+40,14),(509,F2+72,16),(504,F2+82,24),(494,F2+90,31),(p[0],p[1]-5,30),(p[0],p[1],24)]; jack(p[0],p[1],p[2],CU['B']); wire(WAYS['up2'],CU['B'],1.7,key='up2')
    # the operator's PC
    p=PORT['b6']; cable('o',[(664,F2+64,24),(664,F2+58,14),(640,F2+56,5),(606,F2+58,4),(596,F2+66,4),(595,F2+130,5),(592,y-5,12),(582,y,18),(560,y+.4,20),(520,y+.4,20),(p[0]+8,y+.2,20),(p[0],y-2,23),(p[0],y-10,26),(p[0],y0+26,27),(p[0],p[1]-1,29),(p[0],p[1],24)],'B'); jack(p[0],p[1],p[2],CU['B'])
    if PASS in ('loop','loop2'):                             # one patch cable with both ends in the same switch
        a,b=PORT['b0'],PORT['b4']; c=mat('wY','#e4b622',.42); wire([(a[0],a[1],a[2]+4),(a[0]-1,a[1]-4,a[2]+12),(a[0]+3,a[1]-24,a[2]+17),((a[0]+b[0])/2,a[1]-36,a[2]+20),(b[0]-3,b[1]-24,b[2]+17),(b[0]+1,b[1]-4,b[2]+12),(b[0],b[1],b[2]+4)],c,1.9,key='lp'); jack(a[0],a[1],a[2],c); jack(b[0],b[1],b[2],c)
def office():
    fy=F2; P=Part('desk'); P.box(608,fy+50,8,742,fy+54,62,wood,.6)
    for x in (611,735): P.box(x,fy,12,x+4,fy+50,58,woodd,.3)
    P.box(615,fy+22,10,735,fy+50,12,woodd,.2); P.done(); P=Part('mon'); P.box(638,fy+66,24,700,fy+104,27,plastic,.8,3); P.box(665,fy+56,20,673,fy+74,23,plastic,.4); P.box(655,fy+54,14,683,fy+55.4,34,plastic,.4); P.done(); decal('ows',640,fy+68,27.1,58)
    P=Part('kb'); P.box(650,fy+54,44,690,fy+55.6,57,plastic,.5); P.box(696,fy+54,47,701,fy+56,56,plastic,.9)
    for r in range(4):
        for k in range(12): P.box(651.4+k*3.2,fy+55.4,45.2+r*2.9,654+k*3.2,fy+56.2,47.4+r*2.9,slate,.1)
    P.done(); P=Part('mug'); P.cyl(722,40,fy+54,fy+63,3.8,mug,axis='y',seg=28); P.cyl(722,40,fy+62.6,fy+63.1,3.2,soil,axis='y',seg=24); P.done(); wire([(725.5,fy+61,40),(729,fy+60,40),(729,fy+57,40),(725.5,fy+56,40)],mug,.7,key='mg')
    cx,cz=676,100; P=Part('chair'); P.box(cx-17,fy+30,cz-16,cx+17,fy+35,cz+16,fabric,2.2,3); P.cyl(cx,cz,fy+7,fy+30,1.8,steel,axis='y',seg=18); P.cyl(cx,cz,fy+7,fy+17,2.8,plastic,axis='y',seg=18)
    for i in range(5):
        a=i*72+20; rbox(P,cx+9,fy+6,cz,18,2.2,3,plastic,a,'y',.4,about=(cx,fy+6,cz)); r=math.radians(a); P.cyl(cx+17.4*math.cos(r),fy+2.4,cz-17.4*math.sin(r)-1.4,cz-17.4*math.sin(r)+1.4,2.4,plastic,seg=18)
    rbox(P,cx,fy+52,cz+18,30,28,3.6,fabric,-7,'x',1.4); P.box(cx-3,fy+31,cz+14,cx+3,fy+44,cz+18,plastic,.5); P.done()
    P=Part('pot'); px,pz=772,56; turn(P,[(.1,fy+.4),(9.5,fy+.4),(12.5,fy+26),(11,fy+26),(10.6,fy+23)],pot,'y',px,pz,36); P.cyl(px,pz,fy+22,fy+23.4,10.8,soil,axis='y',seg=30); P.done(); random.seed(11); L=Part('leaves')
    for i in range(30):
        a=random.uniform(0,math.tau); up=random.uniform(26,62); out=random.uniform(9,22); w=random.uniform(2.6,4.4); n=7; A=[]; B=[]; side=(-math.sin(a),math.cos(a))
        for k in range(n+1): t=k/n; r=out*t**1.5; h=fy+22+up*(1-(1-t)**1.7)-9*t**3; ww=w*math.sin(math.pi*min(1,.12+t*.88))**.8*(1 if k<n else 0); A.append(L.bm.verts.new(v(px+r*math.cos(a)+side[0]*ww,h,pz+r*math.sin(a)+side[1]*ww))); B.append(L.bm.verts.new(v(px+r*math.cos(a)-side[0]*ww,h,pz+r*math.sin(a)-side[1]*ww)))
        f=[L.bm.faces.new((A[k],A[k+1],B[k+1],B[k])) for k in range(n)]; L._finish(f,leaf if i%3 else leaf2,True)
    L.done(); random.seed(7)
def itroom():
    P=Part('post'); P.box(722,70,0,786,114,1.6,plastic,.3); P.done(); decal('poster',724,72,1.75,60); P=Part('ext'); P.cyl(772,16,14,44,6,red,axis='y',seg=30); P.cyl(772,16,44,48,3.4,red,axis='y',seg=24,r2=2); P.box(768,47,13,776,50,19,black,.5); P.box(764,28,0,780,32,10,black,.4); P.done(); wire([(774,48,18),(781,46,20),(782,36,20),(780,22,20)],black,1.1,key='eh')
LAP={1:(436,0,112),2:(440,F2,112)}
def laptop(floor):
    x,fy,z=LAP[floor]; P=Part('cart'); P.box(x-46,fy+40,z-30,x+46,fy+43,z+28,white,1,3); P.box(x-42,fy+12,z-26,x+42,fy+14.4,z+24,mgray,.6)
    for a in (-40,37):
        for b in (-26,21): P.box(x+a,fy+5,z+b,x+a+3,fy+40,z+b+3,steel,.3); P.cyl(x+a+1.5,fy+3,z+b,z+b+3,3,black,seg=20)
    P.done(); Q=Part('bag'); Q.box(x-30,fy+14.4,z-16,x+4,fy+30,z+12,red,2.4,3); Q.box(x-31,fy+27,z-17,x+5,fy+31.6,z+13,black,1.6,3); Q.box(x-18,fy+31,z-3,x-8,fy+34.6,z-1,black,.8); Q.done()
    y=fy+43; P=Part('lap'); P.box(x-39,y,z-20,x+39,y+2.6,z+27,slate,1,3); P.done(); d=decal('keys',0,0,0,74); d.rotation_euler=(math.radians(-90),0,0); d.location=v(x-37,y+2.75,z+26.2)
    e=bpy.data.objects.new('hinge',None); link(e); e.location=v(x,y+2,z-19); e.rotation_euler=(math.radians(-14),0,0); Q=Part('lid'); Q.box(-39,0,-1.6,39,51,.4,slate,1,3); Q.done(parent=e); decal('lid',-38,.6,.55,76,parent=e); bpy.context.view_layer.update()
    def tip(a,b): q=e.matrix_world@v(a,b,.7); return [round(q.x/S,2),round(q.z/S,2),round(-q.y/S,2)]
    SPOT['lap%d'%floor]=[tip(-35.1,47.6),tip(35.1,47.6),tip(35.1,5.2),tip(-35.1,5.2)]
    if floor==1: cable('l1',[(x+39,y+1.6,z+4),(x+50,y+.6,z+2),(x+60,fy+36,z-20),(x+74,fy+26,z-60),(x+86,fy+33,40),(531,45,16),(531,47,7),(531,47,2)],'A'); jack(531,47,2,CU['A'])
    else: p=PORT['b5']; a=[(x+39,y+1.6,z+4),(x+50,y+2,z+2),(x+56,fy+58,z-30),(x+44,fy+78,60),(p[0]+4,p[1]-22,36),(p[0],p[1]-5,31),(p[0],p[1],24)]; cable('l2',a,'B'); jack(p[0],p[1],p[2],CU['B'])
# ---------------------------------------------------------------- build
building(); tray(TY1,4,WALL+36); tray(TY2,4,WALL+44)
f2(); f1(); boxes(); boiler(); office(); itroom()
AT=args.get('at','1' if PASS in ('l1',) else '2' if PASS in ('l2','loop2') else '')
if AT: laptop(int(AT))
elif 'where' in args or PASS=='base': 
    keep=set(bpy.data.objects); saved=dict(CURVES); CURVES.clear()       # only for its places, not for the picture
    for q in (1,2): laptop(q)
    for ob in [q for q in bpy.data.objects if q not in keep]: bpy.data.objects.remove(ob)
    CURVES.clear(); CURVES.update(saved)
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.95))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-180,760,1000),(330,190,60),460,float(args.get('key',62000)),'#fff6ea'); area((1000,430,980),(420,170,40),560,float(args.get('fill',34000)),'#f1f6fb'); area((380,60,1250),(380,120,40),760,16000)
YAW,PITCH,DIST=float(args.get('yaw',14)),float(args.get('pitch',7)),2500; TX,TY,TZ=[float(q) for q in args.get('t','384,176,70').split(',')]
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=math.radians(YAW),math.radians(PITCH)
o.location=v(TX+DIST*math.sin(a)*math.cos(b),TY+DIST*math.sin(b),TZ+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX,TY,TZ)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',430)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',862)); c.shift_x=float(args.get('sx',0)); c.shift_y=float(args.get('sy',0)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def around(pts,pad=2):
    q=[proj(p) for p in pts]; k=PX/FW; x=[a for a,_ in q]; y=[b for _,b in q]; return [math.floor((min(x)-pad)*k)/k,math.floor((min(y)-pad)*k)/k,math.ceil((max(x)+pad)*k)/k,math.ceil((max(y)+pad)*k)/k]
def corners(x0,y0,z0,x1,y1,z1): return [(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
AREAS={'l1':[352,232,560,404],'l2':[336,68,564,220],'cable':[180.8,49.6,247.2,188],'loop':[424.8,78,490,145.2],'loop2':[424.8,78,490,145.2]}
def matrix():
    mi=o.matrix_world.inverted(); k=FW*c.lens/36
    def cam(p): return mi@v(*p)
    z=cam((0,0,0)); d=[cam(e)-z for e in ((1,0,0),(0,1,0),(0,0,1))]; w=[-d[0].z,-d[1].z,-d[2].z,-z.z]; ox=FW/2-FW*c.shift_x; oy=FH/2+FW*c.shift_y
    mx=[k*q.x+ox*(-q.z) for q in (*d,z)]; my=[-k*q.y+oy*(-q.z) for q in (*d,z)]; s=w[3]; return [[round(q/s,9) for q in row] for row in (mx,my,w)]
if __name__=='__main__':
    json.dump({'M':matrix(),'spot3':SPOT,'areas':AREAS,'ways':WAYS,'frame':[FW,FH]},open(HERE+'out/scene%s.json'%('' if PASS=='base' else '-'+PASS),'w')); import time
    xs=[proj(p) for p in corners(-18,-14,0,X1,H2+13,D)]; print('FRAME',min(q[0] for q in xs),max(q[0] for q in xs),min(q[1] for q in xs),max(q[1] for q in xs))
    if 'area' in args: border(AREAS[args['area']])
    if 'crop' in args: border([float(z) for z in args['crop'].split(',')])
    if 'where' in args: sys.exit()
    r.filepath=HERE+OUT; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')

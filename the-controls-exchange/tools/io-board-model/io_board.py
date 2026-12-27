# Builds and renders the input and output training board. Own design; no real product is copied.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kit; from kit import *
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png')
random.seed(5); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
SPOT={}
# ---------------------------------------------------------------- materials
cut=mat('cut','#cf2f26',.5); steel=mat('steel','#b4babf',.28,1); zinc=mat('zinc','#c9ced2',.32,1); alu=mat('alu','#d3d8db',.3,.9); dark=mat('dark','#0b0c0d',.9); black=mat('black','#1a1c1e',.5); rubber=mat('rubber','#15181a',.72)
duct=mat('duct','#9a9fa3',.5); ductc=mat('ductc','#a9aeb2',.42); ductin=mat('ductin','#4a4e52',.8); char=mat('char','#2c3033',.5,bump=.06,bscale=420); slate=mat('slate','#3a4550',.42,bump=.04,bscale=420); lgray=mat('lgray','#dfe2e4',.4,bump=.03,bscale=420); white=mat('white','#eceeed',.4); mgray=mat('mgray','#8d959b',.5)
green=mat('green','#2f8f3a',.42); greend=mat('greend','#1f6a2a',.5); red=mat('red','#d2322a',.4); blackp=mat('blackp','#22262a',.45); brass=mat('brass','#c9a35c',.3,1); copper=mat('copper','#c9784a',.26,1); glass=mat('glass','#07090b',.09,coat=1); lens=mat('lens','#cfd5d8',.25,coat=.5)
matm=mat('matm','#33566b',.62,bump=.12,bscale=300); bench=mat('bench','#d9d5cc',.5,bump=.04,bscale=90); edge=mat('edge','#2a2e31',.6); jacket=mat('jacket','#6f4aa6',.42,coat=.15); foil=mat('foil','#cfd4d8',.3,.9,bump=.35,bscale=120); holster=mat('holster','#c23a2c',.55); body=mat('body','#c9cfd3',.45); knob=mat('knob','#3a4249',.5)
CU={'R':mat('wR','#c22a22',.42),'K':mat('wK','#1d1f21',.42),'W':mat('wW','#eceeec',.45),'B':mat('wB','#2368c4',.4),'G':mat('wG','#2f8a37',.42),'Y':mat('wY','#e4b622',.42),'O':mat('wO','#e07a1e',.42),'D':mat('wD','#b9c0c5',.35,.9)}
def wood():
    m=bpy.data.materials.new('wood'); m.use_nodes=True; t=m.node_tree; N=t.nodes; L=t.links; b=next(x for x in N if x.type=='BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value=.52; b.inputs['Coat Weight'].default_value=.12
    c=N.new('ShaderNodeTexCoord'); g=N.new('ShaderNodeMapping'); g.inputs['Scale'].default_value=(.035,1,.62); L.new(c.outputs['Object'],g.inputs['Vector'])
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.5; n.inputs['Detail'].default_value=5; n.inputs['Distortion'].default_value=1.1; L.new(g.outputs['Vector'],n.inputs['Vector'])
    f=N.new('ShaderNodeMapping'); f.inputs['Scale'].default_value=(.16,1,9); L.new(c.outputs['Object'],f.inputs['Vector']); q=N.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value=2.2; q.inputs['Detail'].default_value=3; L.new(f.outputs['Vector'],q.inputs['Vector'])
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[0].color=lin('#d0a976'); r.color_ramp.elements[1].position=.66; r.color_ramp.elements[1].color=lin('#e2c593'); L.new(n.outputs[0],r.inputs['Fac'])
    x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=.13; k=N.new('ShaderNodeValToRGB'); k.color_ramp.elements[0].position=.35; k.color_ramp.elements[0].color=lin('#8a6a45'); k.color_ramp.elements[1].position=.6; k.color_ramp.elements[1].color=(1,1,1,1); L.new(q.outputs[0],k.inputs['Fac'])
    L.new(r.outputs['Color'],x.inputs[6]); L.new(k.outputs['Color'],x.inputs[7]); L.new(x.outputs[2],b.inputs['Base Color']); return m
ply=wood(); plye=mat('plye','#b98d5c',.7,bump=.3,bscale=30); plyd=mat('plyd','#8f6a42',.75)
# ---------------------------------------------------------------- repeated parts
def screw(x,y,z,r=1.6): P=Part('scr'); P.cyl(x,y,z,z+1,r,steel,seg=20,r2=r*.86); a=random.uniform(0,3); P.box(x-r*.8,y-.25,z+.85,x+r*.8,y+.25,z+1.05,dark,0); P.done()
def led(n,x,y,z,r=1.1): P=Part('led'); P.cyl(x,y,z,z+.5,r+.45,black,seg=18); P.cyl(x,y,z+.1,z+1.1,r,lens,seg=18,r2=r*.75); P.done(); SPOT[n]=(x,y,z+1.1)
def shellbox(x0,y0,x1,y1,z,m,r=2.4,feet=True):
    P=Part('dev'); P.box(x0,y0,2.4,x1,y1,z,m,r,3)
    for yy in (y0+.4,y1-2.2):
        for i in range(int((x1-x0-12)/4)):
            q=x0+6+i*4; P.box(q,yy-.5 if yy<y0+2 else yy+1.4,6,q+2.4,yy+.2 if yy<y0+2 else yy+2.4,z-6,dark,.05)
    if feet:
        for q in (x0-5,x1-3): P.box(q,y1-14,0,q+8,y1-6,3,m,.8); 
    P.done()
    if feet:
        for q in (x0-2.6,x1+2.6): screw(q,y1-10,3,1.7)
def plug(x,y,z,n,m=green,pitch=8,d=13,h=17,up=False):
    """Screw terminal: n poles around x, wires enter at y (from below, or from above)"""
    s=1 if up else -1; w=n*pitch/2+.8; P=Part('plug'); a,b=(y-h,y) if up else (y,y+h); P.box(x-w,a,z,x+w,b,z+d,m,.7)
    for i in range(n):
        cx=x+(i-(n-1)/2)*pitch; cy=y-s*10.4; q=pitch*.33; P.cyl(cx,cy,z+d-.4,z+d+.25,q+.35,dark,seg=20); P.cyl(cx,cy,z+d,z+d+.7,q,steel,seg=20); P.box(cx-q*.85,cy-.34,z+d+.5,cx+q*.85,cy+.34,z+d+.78,dark,0)
        c=y-s*3; P.box(cx-q,min(c-1.8,c+1.8),z+d-2,cx+q,max(c-1.8,c+1.8),z+d+.1,dark,0); P.box(cx-q,min(y,y+s*.1),z+2.4,cx+q,max(y,y+s*.1)+.05,z+d-3,dark,0)
        if i: P.box(cx-pitch/2-.15,a+.4,z+d-.1,cx-pitch/2+.15,b-.4,z+d+.12,dark,0)
    P.done(); return [(x+(i-(n-1)/2)*pitch,y,z+d*.5) for i in range(n)]
def dip(x,y,z,value):
    P=Part('dip'); P.box(x,y,z,x+35,y+10.6,z+2.6,red,.4)
    for i in range(8):
        q=x+1.1+i*4.2; on=value>>i&1; P.box(q,y+1.6,z+2.3,q+3.2,y+9,z+2.72,dark,0); P.box(q+.35,y+(5.3 if on else 1.9),z+2.4,q+2.85,y+(8.7 if on else 5.3),z+4,white,.25)
    P.done()
def resistor(x,y,z,poles):
    """120 ohm across + and -: brown, red, brown, gold"""
    be=mat('be','#d9bf92',.45,coat=.2); P=Part('res'); P.cyl(y,z,x-5.6,x+5.6,2.1,be,axis='x',seg=26); 
    for q in (-4.6,4.6): P.cyl(y,z,x+q-1.4,x+q+1.4,2.55,be,axis='x',seg=26)
    for q,c in ((-4.6,mat('bn','#6b3a1c',.45)),(-1.8,mat('rd','#c8281f',.45)),(.6,mat('bn','#6b3a1c',.45)),(4.4,mat('gd','#b8923a',.35,.7))): r=2.62 if abs(q)>4 else 2.18; P.cyl(y,z,x+q-.62,x+q+.62,r,c,axis='x',seg=26)
    P.done()
    for q,p in ((-7,poles[0]),(7,poles[1])): s=1 if q>0 else -1; wire([(x+q,y,z),(x+q+s*1.2,y+.4,z),(p[0]+s*1.5,p[1]-2.6,p[2]+3.4),(p[0]+s*1.2,p[1]+3,p[2]+2.4)],steel,.52)
def boardwork():
    P=Part('bench'); P.box(-44,-17,-36,784,-1,232,bench,1.6,3); P.box(-44.3,-17.2,-36.2,784.3,-14.6,232.3,edge,.4); P.box(-10,-1,16,750,.6,220,matm,.6); P.done()
    P=Part('board'); P.box(-16,4,-13,756,346,0,ply,.8,2); P.done()
    P=Part('layers')                             # the layers of the plywood at the edges
    for z in (-10.6,-7.4,-4.2): P.box(-16.15,4.2,z,756.15,346.15,z+1.4,plyd,0)
    P.done(); P=Part('feet')
    for x in (4,722):
        P.box(x,-1,-13,x+14,3,60,zinc,.6); P.box(x,-1,0,x+14,34,2.6,zinc,.5); q=x+6
        P.box(q,3,2,q+2,14,34,zinc,.3)
    P.done()
    for x in (11,729): screw(x,14,2.6,2.2); screw(x,26,2.6,2.2)
    P.done() if False else None
def rbox(P,cx,cy,cz,sx,sy,sz,m,ang=0,axis='z',bev=.1):
    old=set(P.bm.verts); P.box(cx-sx/2,cy-sy/2,cz-sz/2,cx+sx/2,cy+sy/2,cz+sz/2,m,bev,1); new=[q for q in P.bm.verts if q not in old]
    if ang: a={'x':'X','y':'Z','z':'Y'}[axis]; bmesh.ops.rotate(P.bm,cent=v(cx,cy,cz),matrix=Matrix.Rotation(math.radians(ang),3,a),verts=new)

# ---------------------------------------------------------------- the devices
CX0,CY1,CZ=235,310,30; CY0=CY1-124; YT=170; ORDER=['t','p','v','s','r','d']; TP={'t':28,'p':75,'v':122,'s':168,'r':213,'d':258}; COLS={'t':'WK','p':'RW','v':'RK','s':'WK','r':'OK','d':'WKR'}; SIG={'t':0,'p':1,'v':0,'s':0,'r':0,'d':'all'}
gj=mat('gj','#c3c8cb',.45,coat=.1); bj=mat('bj','#2b3034',.5); sheet=mat('sheet','#b9c0c5',.34,.9,bump=.05,bscale=12); shin=mat('shin','#8d959b',.45,.7); clear=mat('clear','#dfeef4',.06,coat=1,alpha=.16); rimg=mat('rimg','#e8f4f8',.08,coat=1,alpha=.55); water=mat('water','#9fd0e6',.08,coat=.6,alpha=.34); pcb=mat('pcb','#1c6b3a',.4)
POLES={}
def terminals():
    x0,y0,x1,y1=CX0,CY0,CX0+290,CY1; shellbox(x0,y0,x1,y1,CZ,char); decal('ctl',x0,y0,CZ+.12); z=CZ+.12; SPOT['box']=(x0,y0,x1,y1,CZ); SPOT['lcd']=(x0+72,y1-28,z+.3)
    P=Part('glassy'); P.box(x0+72,y1-86,z-.1,x0+228,y1-28,z+.25,glass,.6); P.done(); led('pw',x0+8.4,y1-38.6,z-.1,1.5); led('al',x0+8.4,y1-48.6,z-.1,1.5); led('ry',x0+242,y1-38.6,z-.1,1.5)
    jx,jy=x0+17,y1-70.8; P=Part('jump')
    for i in range(3): P.cyl(jx+i*11,jy,z,z+7,1.1,brass,seg=14)
    a=0 if PASS!='jumper' else 1; P.box(jx-3.4+a*11,jy-3.6,z+1,jx+14.4+a*11,jy+3.6,z+9.4,blackp,.8); P.box(jx+3+a*11,jy-1,z+9.3,jx+8+a*11,jy+1,z+10.4,mgray,.2); P.done(); SPOT['jump']=(jx+11,jy,z+9)
    for k in ORDER:
        n=len(COLS[k]); POLES[k]=plug(x0+TP[k],YT,9,n,pitch=9,d=14,h=17)
        for i,p in enumerate(POLES[k]): SPOT[k+str(i)]=(p[0],p[1]+10.4,p[2]+7.9)
def ends(poles,cols,jend,up=True,off=None,fan=1.0):
    """The wires between the end of the jacket and the screws. off: index of the wire that is taken off"""
    s=1 if up else -1                            # up: the poles are above the end of the jacket
    for i,(p,c) in enumerate(zip(poles,cols)):
        q=(i-(len(poles)-1)/2); j=(jend[0]+q*2.4,jend[1],jend[2]); gap=p[1]-j[1]
        if off=='all': e=(p[0]+q*9+(3 if q==0 else 0),p[1]-s*(15 if q==0 else 9),p[2]+20); wire([(j[0],j[1]-s*5,j[2]),j,(j[0]+q*3,j[1]+gap*.25,j[2]+7),e],CU[c],1.45); wire([(e[0]-q*.4,e[1]-s*.6,e[2]-.6),(e[0]+q*1.2,e[1]+s*4,e[2]+2.4)],copper,.95,key='cu')
        elif off==i: e=(p[0]+(6 if q>=0 else -6),p[1]-s*9,p[2]+17); wire([(j[0],j[1]-s*5,j[2]),j,(j[0]+q*2,j[1]+gap*.3,j[2]+5),e],CU[c],1.45); wire([(e[0]-.4,e[1]-s*.6,e[2]-.6),(e[0]+1.4,e[1]+s*4,e[2]+2.4)],copper,.95,key='cu')
        else: wire([(j[0],j[1]-s*5,j[2]),j,(p[0]*.6+j[0]*.4,j[1]+gap*.5,j[2]*.5+p[2]*.5+1.5),(p[0],p[1]-s*3,p[2]),(p[0],p[1]+s*3,p[2])],CU[c],1.45)
WAYS={}
def cable(k,pts,m,r=3.1): WAYS[k]=pts; wire(pts,m,r,key='c'+k)
def clip(x,y,z=8,h=8): P=Part('clip'); P.box(x-2.4,y-h/2-1.6,0,x+2.4,y+h/2+1.6,z+3.6,white,1); P.done()
def off(k): return SIG[k] if PASS=='off'+k else None
TC=(52,70)                                       # the beaker: x and z
def temperature():
    x,z=TC; J=POLES['t']; je=(263,153,16); ends(J,COLS['t'],je,off=off('t')); a=[je,(262,140,11),(250,129,7),(214,126,6)]; c=[(112,126,6),(84,132,16),(62,136,48),(53,120,68),(52,100,70)]
    WAYS['t']=a+[(166,126,6)]+c
    if PASS in ('open','short'):
        wire(a+[(196,126,6)],gj,3.1,key='ct'); wire([(140,126,6)]+c,gj,3.1,key='ct')
        for i,(q,col) in enumerate(((2.2,'W'),(-2.2,'K'))):
            if PASS=='open' and i==0: wire([(200,126+q*.4,6),(190,127+q,7),(178,131,11)],CU[col],1.45); wire([(178.6,130.8,10.8),(174,134,13)],copper,.95,key='cu'); wire([(136,126+q*.4,6),(146,126+q,7),(156,124+q,10)],CU[col],1.45); wire([(155.4,124+q,9.8),(160.4,123.4+q,12)],copper,.95,key='cu')
            elif PASS=='open': wire([(200,126+q*.4,6),(188,124.6+q,7),(168,122.6+q,7.6),(148,124.6+q,7),(136,126+q*.4,6)],CU[col],1.45)
            else: wire([(200,126+q*.4,6),(190,126+q*1.5,7),(181,126+q*.9,8)],CU[col],1.45); wire([(182,126+q*.9,8),(173,126-q*.45,8.6+i*1.5),(164,126+q*.5,8.6-i*.4),(155,126+q*.9,8)],copper,.95,key='cu'); wire([(156,126+q*.9,8),(146,126+q*1.5,7),(136,126+q*.4,6)],CU[col],1.45)
    else: wire(WAYS['t'],gj,3.1,key='ct')
    for q in (232,104): clip(q,126 if q!=232 else 127.4,6)
    P=Part('probe'); P.cyl(x,z,92,104,4,black,axis='y',seg=26,r2=3.2); P.cyl(x,z,22,93,2.5,steel,axis='y',seg=24); P.done(); SPOT['probe']=(x,30,z)
    B=Part('beaker'); B.cyl(x,z,0,2.6,35,rimg,axis='y',seg=72); B.done(); B=Part('wall'); n=72
    def ring(r,y): return [B.bm.verts.new(v(x+r*math.cos(i*math.tau/n),y,z+r*math.sin(i*math.tau/n))) for i in range(n)]
    A=[ring(35,1),ring(35,79)]; B._finish([B.bm.faces.new((A[0][i],A[0][(i+1)%n],A[1][(i+1)%n],A[1][i])) for i in range(n)],clear,True); B.done()
    wire([(x+35.4*math.cos(i*math.tau/48),79,z+35.4*math.sin(i*math.tau/48)) for i in range(49)],rimg,1,key='rim')
    W=Part('water'); W.cyl(x,z,2.6,58,33.8,water,axis='y',seg=72); W.done(); SPOT['bath']=(x,z,33.8,2.6,58); decal('beaker',x-14,4,z+35.6,30)
def pressure():
    x0,y1,z=20,308,26; y0=y1-84; shellbox(x0,y0,x0+88,y1,z,lgray); decal('trans',x0,y0,z+.12); P=Part('glassy'); P.box(x0+10,y1-53,z,x0+78,y1-23,z+.35,glass,.6); P.done(); SPOT['tlcd']=(x0+10,y1-23,z+.4); SPOT['tbox']=(x0,y0,x0+88,y1,z)
    t=plug(x0+44,y0-13,7,2,pitch=18,d=14,h=17); SPOT['tp'],SPOT['tm']=[(p[0],p[1]+10.4,p[2]+7.9) for p in t]
    je=(310,153,16); ends(POLES['p'],COLS['p'],je,off=off('p')); cable('p',[je,(308,146,11),(292,142,7),(240,141,6),(130,142,6),(88,148,7),(68,166,10),(64,190,12)],gj); [clip(q,141.4,6) for q in (214,112)]
    ends(t,'WR' if PASS=='swapt' else 'RW',(64,190,12))
    for i,(m,px) in enumerate(((mat('tubr','#c8352c',.38,coat=.3),x0+22),(mat('tubw','#dfe4e6',.35,coat=.3),x0+66))):
        P=Part('port'); P.cyl(px,14,y1-1,y1+7,3.6,brass,axis='y',seg=20); P.done()
        wire([(px,y1+4,14),(px,y1+16,14),(px+(8 if i else -8),y1+25,8),(px+(14 if i else -14),y1+26,-2)],m,3.6,key='t'); P=Part('grom'); P.cyl(px+(14 if i else -14),y1+26,-.4,1.8,6.2,rubber,seg=28); P.done()
def power():
    je=(357,153,16); ends(POLES['v'],COLS['v'],je,off=off('v')); cable('v',[je,(357,140,10),(358,110,7),(357,70,8),(357,44,30),(357,30,70)],bj); clip(358,112,7)
    x,y,z=318,.6,164; P=Part('psu'); P.box(x,y,z-54,x+78,y+60,z,lgray,3,3); P.done(); decal('psu',x,y,z+.12); led('psu',x+15,y+13,z,2.6); P=Part('brk'); P.box(x+47,y+7,z,x+67,y+27,z+2,blackp,.8); P.done(); SPOT['brk']=(x+49.6,y+25,z+2.1)
    for i in range(10): P=Part('vent'); P.box(x+8+i*3.4,y+29,z-.05,x+9.8+i*3.4,y+37,z+.2,dark,.05); P.done()
    wire([(x+77,y+9,z-32),(x+92,3,z-40),(x+140,3,60),(x+170,3,26),(x+176,3,4)],rubber,2.6,key='cord')
def status():
    x0,y0,z=636,116,18; P=Part('cts'); P.box(x0,y0,0,x0+56,y0+30,z,char,2,3); P.box(x0+55,y0+4,3,x0+66,y0+26,z-1,char,1.6); P.done(); decal('cts',x0,y0,z+.1); z1=z+.1
    P=Part('ring'); n=48; cx,cz=x0+70,10
    for a,b,q in ((11.4,11.4,char),(7.4,7.4,dark)):
        A=[[P.bm.verts.new(v(cx+a*math.cos(i*math.tau/n),yy,cz+a*math.sin(i*math.tau/n))) for i in range(n)] for yy in (y0+5,y0+25)]; P._finish([P.bm.faces.new((A[0][i],A[0][(i+1)%n],A[1][(i+1)%n],A[1][i])) for i in range(n)],q,True)
    for yy in (y0+5,y0+25): I=[P.bm.verts.new(v(cx+7.4*math.cos(i*math.tau/n),yy,cz+7.4*math.sin(i*math.tau/n))) for i in range(n)]; O=[P.bm.verts.new(v(cx+11.4*math.cos(i*math.tau/n),yy,cz+11.4*math.sin(i*math.tau/n))) for i in range(n)]; P._finish([P.bm.faces.new((I[i],I[(i+1)%n],O[(i+1)%n],O[i])) for i in range(n)],char)
    P.done(); P=Part('trim'); P.cyl(x0+44,y0+15,z,z+3.4,6.4,knob,seg=34); P.done(); SPOT['trimmer']=(x0+44,y0+15,z+3.5)
    t=plug(x0+18,y0-13,5,2,pitch=9,d=12,h=15); led('sw',x0+30,y0+5,z,1.4); je=(403,153,16); ends(POLES['s'],COLS['s'],je,off=off('s'))
    cable('s',[je,(403,138,10),(407,104,7),(428,72,6),(480,60,6),(590,58,6),(634,64,8),(652,80,10),(654,92,11)],gj); clip(407,108,7); [clip(q,59,6) for q in (470,560)]; ends(t,'WK',(654,90,11)); SPOT['ct']=(cx,y0+15,cz+11)
def relay():
    x0,y1,z=560,160,24; y0=y1-58; shellbox(x0,y0,x0+66,y1,z,lgray,feet=False); decal('relay',x0,y0,z+.12); led('rl',x0+45.6,y1-9.2,z,1.5)
    P=Part('win'); P.box(x0+8,y1-42,z-.2,x0+58,y1-19,z+.2,dark,.6); P.cyl(y1-30.5,z,x0+12,x0+32,8,mat('coil','#b5582c',.35,.4),axis='x',seg=34)
    for q in range(9): P.cyl(y1-30.5,z,x0+13+q*2.1,x0+13.7+q*2.1,8.35,mat('coil2','#8a3f1e',.4,.3),axis='x',seg=34)
    for q in (10.6,32): P.cyl(y1-30.5,z,x0+q,x0+q+1.6,9.6,white,axis='x',seg=34)
    P.box(x0+36,y1-40,z,x0+38,y1-21,z+7,zinc,.3); P.box(x0+44,y1-38,z,x0+46.4,y1-36,z+6,brass,.3); P.box(x0+44,y1-27,z,x0+55,y1-24.6,z+4,brass,.3); P.done(); SPOT['coil']=(x0+22,y1-30.5,z+8); SPOT['arm']=(x0+46,y1-31,z+6)
    a=plug(x0+16.5,y0-12,6,2,pitch=9,d=12,h=15); b=plug(x0+49,y0-12,6,2,m=blackp,pitch=10,d=12,h=15); je=(448,153,16); ends(POLES['r'],COLS['r'],je,off=off('r'))
    cable('r',[je,(448,140,10),(453,112,7),(470,92,6),(510,80,6),(550,76,7),(572,74,9),(576.5,79,11)],gj); clip(454,112,7); clip(526,78.6,6); ends(a,'OK',(576.5,77,11)); K=CU['K']
    wire([(b[0][0],b[0][1]+3,b[0][2]),(b[0][0],b[0][1]-6,b[0][2]+1),(600,50,14),(604,24,26),(640,6,34),(700,3,30),(764,3,10),(778,3,-10)],K,2,key='l')
    wire([(b[1][0],b[1][1]+3,b[1][2]),(b[1][0]+.4,b[1][1]-5,b[1][2]+1),(622,84,14),(631,100,12),(632,140,12),(648,160,12),(690,162,12),(705,154,11),(706,140,10),(706,112,10),(708,96,16),(704,80,40)],K,2,key='l')
FC=(698,50,92)
def fan():
    x,y,z=FC; r=39; P=Part('frame'); 
    for a,b,c2,d in ((-47,-47,47,-40),(-47,40,47,47),(-47,-47,-40,47),(40,-47,47,47)): P.box(x+a,y+b,z-22,x+c2,y+d,z,blackp,1.4)
    n=72; O=[[P.bm.verts.new(v(x+q*math.cos(i*math.tau/n),y+q*math.sin(i*math.tau/n),zz)) for i in range(n)] for q,zz in ((r+1.4,z),(r,z-2.4),(r,z-20))]
    P._finish([P.bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i])) for a,b in zip(O,O[1:]) for i in range(n)],blackp,True)
    sq=[]                                        # the front plate between the square and the circle
    for i in range(n): a=i*math.tau/n; k=44/max(abs(math.cos(a)),abs(math.sin(a))); sq.append(P.bm.verts.new(v(x+k*math.cos(a),y+k*math.sin(a),z)))
    P._finish([P.bm.faces.new((O[0][i],O[0][(i+1)%n],sq[(i+1)%n],sq[i])) for i in range(n)],blackp); P.done()
    for a,b in ((-43,-43),(43,-43),(-43,43),(43,43)): screw(x+a,y+b,z,1.8)
    P=Part('foot'); P.box(x-50,.4,z-26,x-34,3.4,z+6,black,.8); P.box(x+34,.4,z-26,x+50,3.4,z+6,black,.8); P.done(); P=Part('strut')
    for a in (20,140,260): rbox(P,x+20*math.cos(math.radians(a)),y+20*math.sin(math.radians(a)),z-19,40,3,2,blackp,a)
    P.done(); SPOT['fan']=(x,y,z); SPOT['fanr']=(x+r,y,z-8)
def blades(ang):
    x,y,z=FC; P=Part('blades'); P.cyl(x,y,z-16,z-3,11.5,char,seg=44,r2=10.6); m=mat('blade','#cfd5d9',.42); n=8
    for k in range(7):
        g=[]
        for i in range(n+1):
            q=i/n; rr=10+q*27; R=[]
            for s in (0,1): a=ang+k*math.tau/7+(-.30+q*.10 if s else .34+q*.34)*.9; R.append(P.bm.verts.new(v(x+rr*math.cos(a),y+rr*math.sin(a),z-5-(1-s)*9+q)))
            g.append(R)
        P._finish([P.bm.faces.new((a[0],a[1],b[1],b[0])) for a,b in zip(g,g[1:])],m,True)
    o=P.done(); o.modifiers.new('s','SOLIDIFY').thickness=.09; d=decal('fan',x-9,y-9,z-2.9,18); d.rotation_euler=(0,0,0); MOV.extend([o,d]); return o
DC=(698,219); AC=(698,296); MOV=[]
def damper():
    x0,x1,y0,y1=584,752,192,246; P=Part('duct'); t=1.6
    P.box(x0,y1,0,x1,y1+t,46,sheet,.2); P.box(x0,y0-t,0,x1,y0,46,sheet,.2); P.box(x0,y0-t,-.2,x1,y1+t,1.2,shin,0)
    for q in (x0,x1-3): P.box(q,y1+t,0,q+3,y1+7,46,sheet,.3); P.box(q,y0-7,0,q+3,y0-t,46,sheet,.3)
    P.box(x0,y1-.2,45.4,x1,y1+t+.2,47,cut,0); P.box(x0,y0-t-.2,45.4,x1,y0+.2,47,cut,0); P.done(); SPOT['duct']=(x0,y0,x1,y1,44)
    P=Part('br'); P.box(DC[0]-4,y0,44,DC[0]+4,y1,47,zinc,.4); P.done()
    ax,ay1,z=610,332,34; ay0=ay1-62; shellbox(ax,ay0,ax+112,ay1,z,slate,feet=False); decal('act',ax,ay0,z+.12); decal('gauge',AC[0]-26,AC[1]-26,z+.2); SPOT['act']=(ax,ay0,ax+112,ay1,z)
    t=plug(ax+29,ay0-13,8,3,pitch=9,d=13,h=16); je=(493,153,16); ends(POLES['d'],COLS['d'],je,off=off('d'))
    cable('d',[je,(494,142,10),(512,134,7),(538,140,6),(552,176,6),(560,226,6),(584,250,30),(622,249,40),(639,250,24)],gj); clip(556,200,6); ends(t,'RKW',(637,250,20))
    if PASS=='strand':                           # loose strands of the red wire touch the black one
        a,c2=t[0],t[1]
        for k in range(4): wire([(a[0]+.6,a[1]-2.6,a[2]+1),(a[0]+1.2+k*.5,a[1]-1.6+k*.4,a[2]+7.4),(a[0]+4.4+k*.3,a[1]+.8+k*1.3,a[2]+8.4),(c2[0]-1.6+k*.4,c2[1]-1.8+k*.5,c2[2]+7.6),(c2[0]-.4,c2[1]-3,c2[2]+1.2)],copper,.42,key='st')
    P=Part('hub'); P.cyl(*AC,z,z+6,8,mgray,seg=36); P.done(); P=Part('shaft'); P.cyl(*DC,2,48,2.6,steel,seg=24); P.done()
def moving(open_):
    a=math.radians(45-90*open_); L=17; z=52; P=Part('mov'); b=math.radians(90-90*open_)
    rbox(P,DC[0],DC[1],23,50,2.2,42,sheet,math.degrees(b)); P.cyl(*DC,1.4,45.6,4.4,shin,seg=26)
    for c in (AC,DC):
        zz=40 if c is AC else 48; P.cyl(*c,zz,z+5,3,steel,seg=26); rbox(P,c[0]+L*.5*math.cos(a),c[1]+L*.5*math.sin(a),z,L+5,5.4,2.6,zinc,math.degrees(a),bev=.6); P.cyl(*c,z,z+3.4,5,red if c is AC else zinc,seg=30); P.cyl(c[0]+L*math.cos(a),c[1]+L*math.sin(a),z-1.6,z+7.4,2.2,brass,seg=22)
    px=AC[0]+L*math.cos(a); py=L*math.sin(a); P.cyl(px,z+4.6,DC[1]+py,AC[1]+py,1.7,steel,axis='y',seg=18); MOV.append(P.done())
def meter():
    ZF=172; x,y=140,4; P=Part('dmm'); P.box(x-5,y-3,ZF-30,x+65,y+121,ZF-4,holster,7,5); P.box(x-1,y,ZF-8,x+61,y+117,ZF,mat('dmb','#353c42',.5,bump=.05,bscale=400),4,4); P.done(); decal('dmm',x,y+.5,ZF+.1); SPOT['dmm']=(x+4,y+109.5,ZF+.6)
    P=Part('glassy'); P.box(x+4,y+81.5,ZF,x+56,y+109.5,ZF+.5,mat('lcdg','#a9b8a4',.35,coat=.4),.6); P.done(); P=Part('dial'); P.cyl(x+30,y+50.5,ZF,ZF+5,11.6,knob,seg=40,r2=10.8); P.done(); SPOT['dial']=(x+30,y+50.5,ZF+5.1); P=Part('jacks')
    for q,m,n in ((12,red,'amp'),(30,blackp,'com'),(48,red,'volt')):
        P.cyl(x+q,y+13.5,ZF,ZF+1.6,4,m,seg=28); P.cyl(x+q,y+13.5,ZF+1.5,ZF+1.8,2.4,dark,seg=22); SPOT[n]=(x+q,y+13.5,ZF+15)
        if n=='com': P.cyl(x+q,y+13.5,ZF+1.7,ZF+13,3.1,m,seg=26); P.cyl(x+q,y+13.5,ZF+13,ZF+19,2.2,m,seg=22,r2=1.5)
    P.done()
def tools():
    gm=mat('greenie','#1f9a4a',.16,trans=.35,ior=1.4,coat=.6); P=Part('drv'); xx,yy,zz=452,4,178; P.cyl(yy,zz,xx,xx+34,3.6,gm,axis='x',seg=8,smooth=False); P.cyl(yy,zz,xx-2.4,xx,2.8,gm,axis='x',seg=20,r2=3.4); P.cyl(yy,zz,xx+34,xx+37,2.8,gm,axis='x',seg=20,r2=2); P.cyl(yy,zz,xx+37,xx+76,1.25,steel,axis='x',seg=16); P.box(xx+75,yy-1.3,zz-.45,xx+81,yy+1.3,zz+.45,steel,.1); P.done()
    for x,z in ((474,146),(508,136)): resistor(x,3.2,z,[(x-22,6,z-6),(x+22,6,z-5)])
# ---------------------------------------------------------------- build
boardwork(); terminals(); temperature(); pressure(); power(); status(); relay(); fan(); damper(); meter(); tools(); FRAME=int(args.get('frame',0)); 
if 'seq' not in args and PASS not in ('nomove',): blades(.2); moving(.45)
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.8))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-200,760,900),(330,150,40),360,float(args.get('key',52000)),'#fff4e6'); area((980,420,900),(400,140,30),520,float(args.get('fill',22000)),'#eff5fb'); area((340,120,1300),(360,140,30),700,9000)
YAW,PITCH,DIST=float(args.get('yaw',13)),float(args.get('pitch',15)),2300; TX,TY,TZ=[float(q) for q in args.get('t','359,142,60').split(',')]
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=math.radians(YAW),math.radians(PITCH)
o.location=v(TX+DIST*math.sin(a)*math.cos(b),TY+DIST*math.sin(b),TZ+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX,TY,TZ)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',444)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',908)); c.shift_x=float(args.get('sx',0)); c.shift_y=float(args.get('sy',0)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def around(pts,pad=2):
    q=[proj(p) for p in pts]; k=PX/FW; x=[a for a,_ in q]; y=[b for _,b in q]; return [math.floor((min(x)-pad)*k)/k,math.floor((min(y)-pad)*k)/k,math.ceil((max(x)+pad)*k)/k,math.ceil((max(y)+pad)*k)/k]
def corners(x0,y0,z0,x1,y1,z1): return [(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
def zone(k): x=CX0+TP[k]; return around(corners(x-20,146,8,x+20,190,40))
AREAS={'off'+k:zone(k) for k in ORDER}; AREAS.update({'open':around(corners(134,116,0,202,140,16)),'short':around(corners(134,116,0,202,140,16)),'swapt':around(corners(44,184,4,84,214,26)),'strand':around(corners(618,244,4,660,272,32)),'jumper':around(corners(CX0+10,CY1-80,CZ,CX0+46,CY1-64,CZ+12)),'fan':around(corners(FC[0]-40,FC[1]-40,FC[2]-22,FC[0]+40,FC[1]+40,FC[2])),'damper':around(corners(DC[0]-27,192,0,DC[0]+27,316,60))})
def matrix():
    mi=o.matrix_world.inverted(); k=FW*c.lens/36
    def cam(p): return mi@v(*p)
    z=cam((0,0,0)); d=[cam(e)-z for e in ((1,0,0),(0,1,0),(0,0,1))]; w=[-d[0].z,-d[1].z,-d[2].z,-z.z]; ox=FW/2-FW*c.shift_x; oy=FH/2+FW*c.shift_y
    mx=[k*q.x+ox*(-q.z) for q in (*d,z)]; my=[-k*q.y+oy*(-q.z) for q in (*d,z)]; s=w[3]; return [[round(q/s,9) for q in row] for row in (mx,my,w)]
if __name__=='__main__':
    json.dump({'M':matrix(),'spot3':SPOT,'areas':AREAS,'ways':WAYS,'frame':[FW,FH]},open(HERE+'out/scene.json','w')); import time
    if 'area' in args: border(AREAS[args['area']])
    if 'crop' in args: border([float(z) for z in args['crop'].split(',')])
    if 'where' in args:
        xs=[proj(p) for p in corners(-44,-17,-36,784,334,214)]; print('FRAME',min(q[0] for q in xs),max(q[0] for q in xs),min(proj(p)[1] for p in corners(-16,4,-13,756,330,0)),max(q[1] for q in xs))
    if 'seq' in args:                            # the fan turns by one blade, the damper opens
        k=args['seq']; n=int(args.get('n',8 if k=='fan' else 16)); border(AREAS[k])
        for i in range(n):
            for q in MOV: bpy.data.objects.remove(q,do_unlink=True)
            MOV.clear(); blades(.2+(i/n*math.tau/7 if k=='fan' else 0)); moving(i/(n-1) if k=='damper' else .45); r.filepath=HERE+'seq/%s%02d.png'%(k,i); t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',k,i,round(time.time()-t,1))
        sys.exit()
    r.filepath=HERE+OUT; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')

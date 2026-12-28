# Close-ups for the tablet on the bench of the input and output board. Units are tenths of an inch.
# zoom.py n=0..18 px=512 spp=48   two frames for every point, wire on and wire off (IN 1, IN 2, 24 VAC, IN 3, OUT 1, OUT 2: 0 to 11), 12 and 13 IN 2 with the jumper on V,
# 14 broken wire, 15 wires that touch, 16 swapped wires at the transmitter, 17 a loose strand at the actuator, 18 the current switch set to 1 A
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import kit; from kit import *; from parts import *; from solids import *; from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PX=int(args.get('px',512)); SPP=int(args.get('spp',24)); sc=bpy.context.scene; kit.JIT=.02; rad=math.radians
offw=mat('offw','#e4e6e5',.45,bump=.25,bscale=60); lgray=mat('lgrayx','#c5cbcf',.45,bump=.25,bscale=60); blackx=mat('blackx','#141618',.42,bump=.05,bscale=60); steelx=mat('steelx','#c3c8cb',.24,1); hole=mat('hole','#0a0b0c',.9)
greenp=mat('greenp','#2f8a3c',.42,bump=.1,bscale=60); orangep=mat('orangep','#d9691c',.42,bump=.1,bscale=60); blackt=mat('blackt','#23272b',.45,bump=.1,bscale=60); wblue=mat('wblue','#2063c4',.4); jack=mat('jackx','#dcdfe0',.5,bump=.12,bscale=30); jackg=mat('jackgx','#8b9399',.5,bump=.12,bscale=30); shrink=mat('shrink','#17181a',.5,bump=.1,bscale=40)
ww=mat('ww','#eceded',.42); wb=mat('wb','#1d1f21',.42); wr=mat('wr','#c42d23',.42); cop=mat('copx','#c67f4e',.26,1)
COLS={'t':(ww,wb),'p':(wr,ww),'v':(wr,wb),'s':(ww,wb),'r':(ww,wb),'d':(ww,wb,wr),'w':(ww,wr),'a':(wr,wb,ww)}; P=2.5
def wire_(pts,m,r): return tube([tuple(p) for p in pts],m,r,2.2,'wi',10)
def ferrule(p,m,a='y'): Q=Part('fe'); Q.cyl(p[0],p[2],p[1]-.5,p[1]+.35,.52,m,axis='y',seg=20,r2=.42); Q.done()
def bare(p,d,n=7,L=1.5):
    for k in range(n): a=k*math.tau/n; u=.13; e=(p[0]+d[0]*L,p[1]+d[1]*L,p[2]+d[2]*L); wire_([(p[0]+u*math.cos(a),p[1]+u*math.sin(a)*.6,p[2]+u*math.sin(a)*.8),((p[0]+e[0])/2+u*math.cos(a+.6),(p[1]+e[1])/2+u*math.sin(a+.6)*.6,(p[2]+e[2])/2+u*math.sin(a+.6)*.8),(e[0]+u*1.3*math.cos(a+1.2),e[1]+u*math.sin(a+1.2)*.8,e[2]+u*math.sin(a+1.2))],cop,.085)
def plug(m,n):
    Q=Part('plug'); w=n*P/2; Q.box(-w-.12,0,0,w+.12,5.5,4.2,m,.16,3)
    xs=[(i-(n-1)/2)*P for i in range(n)]
    for x in xs: Q.cyl(x,3.5,4.05,4.24,.9,hole,seg=32); Q.cyl(x,3.5,3.9,4.32,.77,steelx,seg=32); Q.box(x-.7,3.37,4.28,x+.7,3.63,4.36,hole,0); Q.box(x-.8,.5,4.1,x+.8,1.95,4.225,hole,.08); Q.box(x-.86,-.03,.9,x+.86,.06,3.4,hole,0)
    for x in xs[1:]: Q.box(x-P/2-.05,.1,4.1,x-P/2+.05,5.4,4.23,hole,0)
    Q.done(); return xs
def cable(xs,cols,jm,loose=()):
    jy,jz=-5.0,2.4; tube([(0,jy,jz),(0,-8,2.2),(0,-13,1.8)],jm,1.15,3,'ja',8); Q=Part('sh'); Q.cyl(0,jz,jy-.6,jy+.35,1.26,shrink,axis='y',seg=36); Q.done(); n=len(cols)
    for i,(x,m) in enumerate(zip(xs,cols)):
        j=(i-(n-1)/2)*(.8 if n==2 else .62)
        if i in loose:
            s=-1 if i==0 else 1 if i==n-1 else 0; e=(x+s*2.6,-1.5-.5*(s==0),4.8+1.0*(s==0)); wire_([e,(e[0]-s*.5,-2.5-.5*(s==0),4.6+.5*(s==0)),(j+s*.9,-3.7,3.6),(j,jy+.4,jz)],m,.42); d=(s*.42,.85,.2) if s else (.1,.9,.35); bare(e,d)
        else: ferrule((x,-.02,2.1),m if m is not ww else ww); wire_([(x,-.2,2.1),(x,-1.3,2.2),(j+(x-j)*.45,-3.0,2.6),(j,-4.0,2.6),(j,jy+.4,jz)],m,.42)
def board(): decal('wood',-190,-70,-7,380)
def housing(m=lgray,bottom=4.3): Q=Part('ho'); Q.box(-26,bottom,-4.2,26,24,3.5,m,.5,4); Q.done()
def jumper(on_v):
    x,y=6.6,6.2; Q=Part('ju'); Q.box(x,y,3.3,x+6.2,y+2.4,4.4,blackx,.12); [Q.cyl(x+1.1+i*2,y+1.2,4.3,7.0,.26,steelx,seg=12) for i in range(3)]; a=x+(2.1 if on_v else .1); Q.box(a,y+.05,4.5,a+4.0,y+2.35,8.0,wblue,.3,3); Q.done(); decal('zjump',x-1.5,y+2.75,3.53,9.0)
def cut(short):
    tube([(-22,.6,0),(-10,.3,0),(-5.6,0,0)],jack,1.15,4,'ja',8); tube([(5.6,0,0),(10,-.3,0),(22,.4,0)],jack,1.15,4,'ja',8); Q=Part('rim'); Q.cyl(0,0,-5.75,-5.45,1.02,shrink,axis='x',seg=36); Q.cyl(0,0,5.45,5.75,1.02,shrink,axis='x',seg=36); Q.done() if 0 else None
    if not short:
        wire_([(-5.6,-.4,.2),(-2,-1.2,.8),(2,-1.2,.8),(5.6,-.4,.2)],wb,.44); wire_([(-5.6,.4,.3),(-3.4,1.2,1.1),(-1.9,2.2,2.1)],ww,.44); wire_([(5.6,.4,.3),(3.8,.8,1.2),(2.4,.9,2.4)],ww,.44); bare((-1.9,2.2,2.1),(.75,.4,.5)); bare((2.4,.9,2.4),(-.8,-.1,.55))
    else:
        for m,s in ((ww,1),(wb,-1)): wire_([(-5.6,.4*s,.3),(-3.4,1.25*s,1.0),(-1.5,.5*s,1.4)],m,.44); wire_([(1.5,.5*s,1.4),(3.4,1.25*s,1.0),(5.6,.4*s,.3)],m,.44); wire_([(-1.7,.55*s,1.4),(-.6,.2*s,1.45),(.6,.2*s,1.45),(1.7,.55*s,1.4)],cop,.27)
def transmitter():
    Q=Part('tr'); Q.box(-13,-3.2,-7,13,26,3.5,offw,.8,4); Q.box(-7.6,-.2,3.2,7.6,6.4,5.6,blackx,.3,3); Q.done(); xs=(-3.1,3.1); Q=Part('sc')
    for x in xs: Q.cyl(x,3.6,5.5,6.2,1.7,steelx,seg=40); Q.box(x-1.35,3.42,6.15,x+1.35,3.78,6.3,hole,0); Q.box(x-1.9,.0,5.5,x+1.9,.5,5.7,hole,.05)
    Q.box(-.2,-.1,5.5,.2,6.3,6.4,blackx,.05); Q.done(); decal('zw',-7.8,6.9,3.53,15.6)
    for x,m,j in ((-3.1,ww,-.5),(3.1,wr,.5)): wire_([(x,2.0,6.0),(x,.2,6.3),(x*.5+j,-3.6,5.4),(j,-6.4,3.2),(j,-8.5,2.4)],m,.5); wire_([(x+(-1.3 if x<0 else 1.3)*.8,3.6,6.15),(x,2.1,6.1)],cop,.2)
    tube([(0,-7.8,2.6),(0,-14,2.0)],jack,1.25,3,'ja',8); Q=Part('gl'); Q.cyl(0,2.4,-9.0,-7.2,1.7,blackt,axis='y',seg=8,smooth=False); Q.done()
def junction():
    Q=Part('tb'); Q.box(-5.9,-3.4,-7,5.9,3.6,-.6,offw,.4,3); xs=(-3.6,0,3.6)
    for x in xs: Q.cyl(x,.2,-.7,-.35,1.25,steelx,seg=36); Q.box(x-1.0,.04,-.4,x+1.0,.36,-.25,hole,0); Q.box(x-1.1,-3.45,-3.6,x+1.1,-3.3,-1.6,hole,0); Q.box(x-1.1,3.5,-3.6,x+1.1,3.65,-1.6,hole,0)
    Q.done(); decal('za',-8.1,5.6,-6.96,16.2) if 0 else None
    for i,(x,m) in enumerate(zip(xs,(wr,wb,ww))): wire_([(x,3.4,-2.4),(x,4.6,-2.0),(x*.4,8.2,-1.6),((i-1)*.7,10.5,-1.6)],m,.5); wire_([(x,-3.2,-2.4),(x,-4.4,-2.0),(x*.4,-7.4,-1.8),((i-1)*.7,-9.6,-2)],m,.5)
    tube([(0,10,-1.6),(.4,16,-2)],jackg,1.3,3,'ja',8); tube([(0,-9.2,-2),(-.4,-16,-2.4)],jackg,1.3,3,'ja',8)
    bare((-3.6,3.75,-2.2),(0,-.2,.2),6,.6)
    for pts in ([(-3.45,3.7,-2.2),(-2.6,4.7,-.9),(-1.5,4.9,-.5),(-.5,4.2,-1.0),(-.1,3.7,-2.0)],[(-3.3,3.7,-2.2),(-2.2,4.1,-.6),(-1.1,4.2,-.4),(-.3,3.8,-1.4)],[(-3.5,3.8,-2.1),(-3.1,5.0,-.8),(-2.3,5.4,-.4)]): wire_(pts,cop,.11)
def dial():
    Q=Part('ct'); Q.box(-15,-14,-7,15,13,3,blackx,1.2,4); Q.done(); decal('ctx',-10.8,-12.4,3.06,21.6); x,y=0,-5.86; Q=Part('kn'); Q.cyl(x,y,3,4.6,3.0,offw,seg=60); Q.done(); H=Part('sl'); H.box(-.32,-2.6,0,.32,2.6,.12,hole,0); H.box(-.32,1.5,.02,.32,2.7,.16,wr,0); o=H.done(); o.matrix_world=Matrix.Translation(v(x,y,4.6))@Matrix.Rotation(rad(40),4,'Y')
n=int(args.get('n',0)); K='tpvsrd'; board(); T0=(1.0,1.4,3); FL=27
if n<14:
    k,off=('p',n-12) if n>11 else (K[n//2],n%2); housing(); xs=plug(blackt if k=='v' else orangep if k in 'rd' else greenp,len(COLS[k])); decal('z'+k,-4.5,6.0,3.53,9.0); cable(xs,COLS[k],jackg if k in 'vd' else jack,{'t':(0,),'p':(1,),'v':(0,),'s':(0,),'r':(0,),'d':(0,1,2)}[k] if off else ())
    if k=='p': jumper(n>11); T0=(1.6,2.3,3)
elif n in (14,15): cut(n==15); T0=(0,.4,0); FL=22
elif n==16: transmitter(); T0=(0,1.2,3); FL=27
elif n==17: junction(); T0=(0,1.6,-1); FL=22
else: dial(); T0=(0,-4.6,3); FL=25
wo_=bpy.data.worlds.new('w'); sc.world=wo_; wo_.use_nodes=True; bg=next(q for q in wo_.node_tree.nodes if q.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=.6
def area(p,t,size,power,color='#ffffff'):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler()
area((-26,34,46),(0,0,0),20,float(args.get('key',190)),'#fff6ea'); area((44,10,50),(2,2,0),26,float(args.get('fill',90)),'#f1f6fb')
D=70; a,b=rad(-8),rad(4); c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; o.location=v(T0[0]+D*math.sin(a)*math.cos(b),T0[1]+D*math.sin(b),T0[2]+D*math.cos(a)*math.cos(b)); o.rotation_euler=(v(*T0)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=512,328; c.sensor_width=36; c.lens=36*D/FL; c.dof.use_dof=True; c.dof.focus_distance=(D-1)*S; c.dof.aperture_fstop=float(args.get('stop',1.1)); c.clip_end=1000; c.clip_start=.1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.01; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; sc.view_settings.view_transform='Khronos PBR Neutral'; r.threads_mode='FIXED'; r.threads=4
r.filepath=HERE+args.get('out',f'fin/zoom{n}.png'); bpy.ops.render.render(write_still=True); print('DONE',n)

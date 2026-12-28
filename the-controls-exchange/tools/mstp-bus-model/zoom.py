# Close-ups of the bus terminals for the tablet on the bench. Units are tenths of an inch.
# zoom.py n=0..9 px=512 spp=48   0 supervisor, 1 AHU-1, 2 VAV-1, 3 VAV-2, 4 VAV-2 with a third terminator, 5 VAV-2 with swapped wires, 6 drive, 7 meter, 8 meter without its terminator, 9 the broken wire in the duct
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import kit; from kit import *; from parts import *; from solids import *; from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PX=int(args.get('px',512)); SPP=int(args.get('spp',24)); sc=bpy.context.scene; kit.JIT=.02; rad=math.radians
offw=mat('offw','#e4e6e5',.45,bump=.25,bscale=60); lgray=mat('lgrayx','#c5cbcf',.45,bump=.25,bscale=60); char=mat('char','#23282c',.5,bump=.3,bscale=70); blackx=mat('blackx','#141618',.42,bump=.05,bscale=60); enamel=mat('enamel','#d9dde0',.4,.05,bump=.04,bscale=30); steelx=mat('steelx','#c3c8cb',.24,1); drain=mat('drain','#cfd4d7',.3,1,bump=1,bscale=55); hole=mat('hole','#0a0b0c',.9); lens=mat('lens','#9aa3a8',.2,coat=.6); pvcg=mat('pvcg','#8d969c',.5,bump=.1,bscale=40); pvci=mat('pvci','#6d767c',.6)
greenp=mat('greenp','#2f8a3c',.42,bump=.1,bscale=60); grayp=mat('grayp','#737c83',.45,bump=.1,bscale=60); redm=mat('redm','#c22a22',.42); jacketm=mat('jacketm','#6a3fae',.42,bump=.12,bscale=30,coat=.15); foilm=mat('foilm','#d3d8dc',.24,.95,bump=1,bscale=26); shrink=mat('shrink','#17181a',.5,bump=.1,bscale=40); ww=mat('ww','#eceded',.42); wblue=mat('wblue','#2063c4',.4); wg=mat('wg','#2b8f3c',.42); copw=mat('copw','#c67f4e',.26,1); collar=mat('collar','#e9eaea',.4); resb=mat('resb','#d6bf8e',.45,coat=.3); bandm=[mat('band%d'%i,c,.45) for i,c in enumerate(('#5b3014','#b3261d','#5b3014','#c79a3a'))]
LED={}
def plug(m):
    P=Part('plug'); P.box(-3.15,0,0,3.15,5.4,4.2,m,.16,3); P.box(-3.5,3.4,-1,3.5,5.6,2.6,m,.12)
    for x in (-2,0,2):
        P.cyl(x,3.5,4.05,4.24,.78,hole,seg=32); P.cyl(x,3.5,3.9,4.32,.66,steelx,seg=32); P.box(x-.6,3.38,4.28,x+.6,3.62,4.36,hole,0); P.box(x-.66,.5,4.1,x+.66,1.9,4.225,hole,.08); P.box(x-.72,-.03,.9,x+.72,.06,3.4,hole,0)
    for x in (-1,1): P.box(x-.05,.1,4.1,x+.05,5.3,4.23,hole,0)
    P.done()
def wire_(pts,m,r): return tube([tuple(p) for p in pts],m,r,1.1,'wi',6)
def ferrule(x,z,m): P=Part('fe'); P.cyl(x,z,-.55,.3,.5,m,axis='y',seg=20,r2=.4); P.done()
def cable(s,two,swapped=False):
    """one cable with its open end; s = -1 comes from the left, 1 goes to the right"""
    jx,jy,jz=s*3.5,-4.6,2.4; tube([(jx,jy,jz),(jx+s*.35,-7.2,2.2),(jx+s*1.7,-12,1.8)],jacketm,1.05,3,'ja',8); P=Part('sh'); P.cyl(jx,jz,jy-.75,jy+.15,1.16,shrink,axis='y',seg=36); P.cyl(jx,jz,jy+.05,jy+.7,.86,foilm,axis='y',seg=36); P.done()
    off=s*.38 if two else 0; a,b=(0,-2) if swapped else (-2,0)
    for px,m,dx,dz in ((a,ww,-.42,.25),(b,wblue,.42,.3)):
        q=px+off; ferrule(q,2.1,collar if m is ww else m); wire_([(q,-.2,2.1),(q,-1.25,2.2),(jx+dx-(jx+dx-q)*.42,-2.75,2.95+dz),(jx+dx,-3.75,jz+dz+.2),(jx+dx*.8,jy+.4,jz+dz)],m,.36)
    q=2+off; wire_([(q,.3,1.7),(q,-1.2,1.6),(jx-(jx-q)*.4,-2.9,1.75),(jx+.1,-3.8,1.9),(jx,jy+.4,jz-.3)],drain,.2)
def resistor():
    x,y,z=-1.0,-2.15,4.5; P=Part('re'); P.cyl(y,z,x-1.05,x+1.05,.4,resb,axis='x',seg=36); [P.cyl(y,z,x+q-.33,x+q+.33,.5,resb,axis='x',seg=36) for q in (-.95,.95)]
    for q,r_,m in ((-.95,.515,bandm[0]),(-.42,.415,bandm[1]),(.06,.415,bandm[2]),(.95,.515,bandm[3])): P.cyl(y,z,x+q-.15,x+q+.15,r_,m,axis='x',seg=36)
    P.done(); [wire_([(px,.6,3.6),(px,-.7,3.9),(px+s*.25,-2.15,4.5),(x+s*1.2,y,z)],steelx,.11) for px,s in ((-2,-1),(0,1))]
def housing(m,bottom=4.1): P=Part('ho'); P.box(-22,bottom,-3,24,20,3.5,m,.5,4); P.done()
def leds(dark): 
    decal('zledw' if dark else 'zled',-9.6,5.6,3.53,2.4); P=Part('le')
    for k,(q,y) in enumerate((('t',7.75),('r',6.25))): P.cyl(-10.4,y,3.4,3.62,.42,lens,seg=24); LED[q]=(-10.4,y,3.7)
    P.done()
def dip(on):
    x,y=4.6,5.35; P=Part('dip'); P.box(x-.3,y-.35,3.3,x+8.3,y+2.75,4.0,redm,.12)
    for i in range(8): P.box(x+i+.18,y+.35,3.95,x+i+.82,y+2.1,4.02,hole,0); a=y+(1.2 if on>>i&1 else .4); P.box(x+i+.22,a,3.9,x+i+.78,a+.85,4.28,ww,.06)
    P.done(); decal('zaddr',x-.2,8.3,3.53,7.4); decal('zon',x+.1,y+2.12,4.03,1.0)
def switch(x,y,on=1): P=Part('sw'); P.box(x,y,3.3,x+3.2,y+1.7,3.9,blackx,.1); P.box(x+.2,y+.25,3.85,x+3,y+1.45,3.93,hole,0); P.box(x+(1.6 if on else .3),y+.35,3.85,x+(2.9 if on else 1.6),y+1.35,4.4,ww,.08); P.done()
def rotary(x,y,n): P=Part('ro'); P.box(x-1.75,y-1.75,3.3,x+1.75,y+1.75,3.75,blackx,.12); P.done(); decal('zrot',x-1.6,y-1.6,3.78,3.2); P=Part('ra'); P.cyl(x,y,3.7,4.0,.72,steelx,seg=30); P.done(); q=rad(n*36); kit.ROOT=None; Q=Part('ar'); Q.box(-.08,-.1,0,.08,.62,.06,hole,0); o=Q.done(); o.matrix_world=Matrix.Translation(v(x,y,4.0))@Matrix.Rotation(q,4,'Y')
def broken():
    P=Part('du'); P.box(-30,-14,-4,30,14,-3.4,pvci,0); [P.box(-30+k*4.8,7.6,-4,-30+k*4.8+3,8.4,18,pvcg,.05) for k in range(13)]; P.done()
    y=-.4; tube([(-20,y+.8,0),(-9,y+.3,0),(-4.6,y,0)],jacketm,1.05,4,'ja',8); tube([(4.8,y,0),(9,y-.4,0),(20,y+.2,0)],jacketm,1.05,4,'ja',8)
    P=Part('fo'); P.cyl(y,0,-4.75,-3.6,.88,foilm,axis='x',seg=36,r2=.7); P.cyl(y,0,3.9,4.95,.72,foilm,axis='x',seg=36,r2=.88); P.done()
    wire_([(-4.4,y+.35,.2),(-2,y+.9,.9),(1.4,y+.75,.9),(4.6,y+.3,.2)],ww,.38); wire_([(-4.4,y-.35,.3),(-2.6,y-1.0,1.1),(-1.1,y-1.9,2.0)],wblue,.38); wire_([(4.6,y-.35,.3),(3.0,y-.7,1.2),(1.7,y-1.0,2.2)],wblue,.38); wire_([(-4.4,y-.1,-.4),(-1,y+.1,-.7),(2,y-.3,-.6),(4.6,y,-.4)],drain,.2)
    for p,d in (((-1.1,y-1.9,2.0),(1.2,-.75,.75)),((1.7,y-1.0,2.2),(-1.3,-.3,.95))):
        for k in range(5): a=k*1.26; u=.13; wire_([(p[0],p[1]+u*math.sin(a),p[2]+u*math.cos(a)),(p[0]+d[0]*.5+.05*math.cos(a),p[1]+d[1]*.5+u*1.2*math.sin(a),p[2]+d[2]*.5+u*1.2*math.cos(a)),(p[0]+d[0]*.85,p[1]+d[1]*.85+.32*math.sin(a),p[2]+d[2]*.85+.32*math.cos(a))],copw,.085)
def build(n):
    if n==9: broken(); return
    P=Part('back'); P.box(-60,-40,-7,60,40,-6,enamel,0); P.done(); dark=n in(0,6); housing(blackx if n==0 else char if n==6 else lgray if n==1 else offw); plug(greenp if n in(0,6,7,8) else grayp); decal('zbusw' if dark else 'zbus',-3,6.0,3.53,8); leds(dark)
    if n==0: cable(1,False); resistor(); decal('zend',8.6,6.35,3.53,6.4); switch(4.6,6.1); ferrule(2,2.9,wg); wire_([(2,-.2,2.9),(2,-1.4,2.6),(-1.5,-3.6,.4),(-8,-3.4,-1),(-18,-4.4,-1)],wg,.5)
    elif n in(7,8): cable(-1,False); decal('zdig',4.5,8.55,3.53,9.6); rotary(6.1,6.7,0); rotary(10.1,6.7,5)
    else: cable(-1,True,n==5); cable(1,True,n==5)
    if n in(4,7): resistor()
    if n in(1,2,3,4,5): dip({1:1,2:2}.get(n,3))
    if n==6: decal('zterm',4.4,8.0,3.53,7.6); switch(4.6,5.4,0)
n=int(args.get('n',3)); build(n)
wo_=bpy.data.worlds.new('w'); sc.world=wo_; wo_.use_nodes=True; bg=next(q for q in wo_.node_tree.nodes if q.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=.6
def area(p,t,size,power,color='#ffffff'):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler()
area((-26,34,46),(0,0,0),20,float(args.get('key',330 if n==9 else 190)),'#fff6ea'); area((44,10,50),(2,2,0),26,float(args.get('fill',90)),'#f1f6fb')
D=70; a,b=rad(9),rad(4); c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; T0=(1.0,1.6,3) if n!=9 else (0,0,0); o.location=v(T0[0]+D*math.sin(a)*math.cos(b),T0[1]+D*math.sin(b),T0[2]+D*math.cos(a)*math.cos(b)); o.rotation_euler=(v(*T0)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=512,328; c.sensor_width=36; c.lens=36*D/(26 if n!=9 else 22); c.dof.use_dof=True; c.dof.focus_distance=(D-(1 if n!=9 else 1.5))*S; c.dof.aperture_fstop=float(args.get('stop',1.1)); c.clip_end=1000; c.clip_start=.1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.01; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; sc.view_settings.view_transform='Khronos PBR Neutral'; r.threads_mode='FIXED'; r.threads=4
bpy.context.view_layer.update(); q={k:w2c(sc,o,v(*p)) for k,p in LED.items()}; json.dump({k:[round(p.x*FW,1),round((1-p.y)*FH,1)] for k,p in q.items()},open(HERE+f'out/zoom{n}.json','w'))
r.filepath=HERE+args.get('out',f'fin/zoom{n}.png'); bpy.ops.render.render(write_still=True); print('DONE',n)

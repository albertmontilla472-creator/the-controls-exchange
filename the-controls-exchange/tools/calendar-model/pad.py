# Tear-off calendar pad for BAS coming up: 52 x 58 units, transparent, without text (month and day are real text on the page). python pad.py px=208 spp=64
import sys,os,math; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.join(H,'..','panel-model')); os.makedirs(os.path.join(H,'out'),exist_ok=True)
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import kit; from kit import *
args=dict(a.split('=') for a in sys.argv[1:]); PX=int(args.get('px',208)); sc=bpy.context.scene; W,HH=52,58
paper=mat('paper','#f7f7f4',.8,bump=.04,bscale=120); paper2=mat('paper2','#e4e4df',.85); back=mat('backp','#e9e9e5',.85); red=mat('red','#d52e24',.36,bump=.03,bscale=90,coat=.25); redd=mat('redd','#8d1a12',.5); steel=mat('steel','#cfd4d8',.18,1); card=mat('card','#a08a6b',.9); hole=mat('hole','#6b7075',.8)
X0,X1,Y0,Y1=4,48,4.5,43.6                                                                    # paper
P=Part('card'); P.box(X0-.3,Y0-.6,0,X1+.3,54,1,card,.4,3); P.done()
for i in range(7): P=Part('sheet'); d=.10*((i*37)%5-2); P.box(X0+d,Y0+.18*((i*29)%4),1+i*.52,X1+d,Y1+3,1+i*.52+.4,paper2 if i%2 else paper,.08,1); P.done()
TOP=1+7*.52
def top(lift):
    """The front sheet: its lower right corner is rolled up around a cylinder"""
    n=56; bm=bmesh.new(); me=bpy.data.meshes.new('front'); R=5.2; q=1/math.sqrt(2); D=(X1-Y0*1)*q   # distance along (1,-1)/sqrt2 of the corner
    corner=(X1-Y0)*q; L0=corner-lift*30; G=[]
    for i in range(n+1):
        row=[]
        for j in range(n+1):
            x=X0+(X1-X0)*i/n; y=Y0+(Y1+3-Y0)*j/n; s=(x-y)*q-L0; z=TOP
            if s>0: a=s/R; ds=(R*math.sin(a) if a<math.pi else -(s-math.pi*R))-s; z=TOP+(R*(1-math.cos(a)) if a<math.pi else 2*R); x+=ds*q; y-=ds*q
            row.append(bm.verts.new(v(x,y,z)))
        G.append(row)
    for i in range(n):
        for j in range(n): f=bm.faces.new((G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1])); f.smooth=True
    bm.to_mesh(me); bm.free(); me.materials.append(paper); o=bpy.data.objects.new('front',me); link(o); m=o.modifiers.new('t','SOLIDIFY'); m.thickness=.03; return o
P=Part('perf')
for k in range(22): x=X0+1+k*2; P.box(x-.55,Y1-1.4,TOP+.02,x+.55,Y1-1.05,TOP+.1,hole,0)
P.done()
P=Part('bind'); P.box(X0-1.2,Y1-.2,-.4,X1+1.2,55.6,TOP+2.4,red,1.6,5); P.done(); P=Part('lip'); P.box(X0-1,Y1-.5,TOP,X1+1,Y1+.4,TOP+1.2,redd,.3); P.done()
for x in (8.3,43.7):
    P=Part('rivet'); P.cyl(x,49.6,TOP+2.2,TOP+3.3,1.9,steel,seg=48,r2=1.65); P.cyl(x,49.6,TOP+3.2,TOP+3.4,.8,hole,seg=32); P.done()
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=size*S; l.size_y=(sy or size)*S; l.energy=power; l.color=lin(color)[:3]; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler()
area((-70,130,130),(26,26,0),70,float(args.get('key',1950)),'#fff7ec'); area((150,30,100),(26,26,0),80,float(args.get('fill',420)),'#e9f1fb')
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; b=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND'); b.inputs[0].default_value=(.92,.95,1,1); b.inputs[1].default_value=float(args.get('sky',.72))
g=bpy.data.meshes.new('gr'); g.from_pydata([v(-60,-60,-.5),v(120,-60,-.5),v(120,120,-.5),v(-60,120,-.5)],[],[(0,1,2,3)]); g=bpy.data.objects.new('gr',g); link(g); g.is_shadow_catcher=True
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; c.type='ORTHO'; c.ortho_scale=HH*S; a=math.radians(float(args.get('pitch',6))); o.location=v(W/2,HH/2-300*math.sin(a),300*math.cos(a)); o.rotation_euler=(v(W/2,HH/2,0)-o.location).to_track_quat('-Z','Y').to_euler(); c.clip_end=400
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=int(args.get('spp',48)); sc.cycles.use_denoising=True; r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*HH/W); c.sensor_fit='VERTICAL'; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
for k,l in enumerate(args.get('lifts','0.33,0.40,0.47,0.54').split(',')):
    f=top(float(l)); r.filepath=os.path.join(H,'out','%s%d.png')%(args.get('name','cal'),k); bpy.ops.render.render(write_still=True); bpy.data.objects.remove(f)
print('DONE')

# Share picture: our control panel on a light gray wall with raised charcoal letters (Albert, December 27, 2026: no red background). Uses the model of panel.py.
import sys,re
HERE=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/'; ARGS=dict(a.split('=') for a in sys.argv[1:])
src=open(HERE+'panel.py',encoding='utf-8').read(); src=src[:src.index('# ---------------------------------------------------------------- light, wall shadow, camera')]
src=re.sub(r"^def led\(.*$","""LIT={'jSTAT':'#35e04a','jBEAT':'#35e04a','jPRI':'#ffb428','jTXA':'#ffb428','jRXA':'#35e04a','uPWR':'#35e04a','uBEAT':'#35e04a','uTX':'#ffb428','tPWR':'#35e04a','tRX':'#35e04a','fPOWER':'#35e04a','fFC':'#ffb428','ry':'#35e04a','jSEC':'#35e04a'}
def led(n,x,y,z,r=.62):
    P=Part('led_'+n); P.cyl(x,y,z,z+.45,r+.28,black,seg=16); P.cyl(x,y,z+.1,z+.75,r,mat('on'+LIT[n],LIT[n],.3,emit=7) if n in LIT else lens,seg=16,r2=r*.8); P.done(); LED[n]=(x,y,z+.75)""",src,count=1,flags=re.M)
for q,w in (('#c3c7ca','#8d9397'),('#d3d6d8','#a3a9ad')): assert src.count(q)==1; src=src.replace(q,w)   # stronger lamps than on Home, so the light duct needs a darker gray here
sys.argv=['card','pass=base']; exec(compile(src,HERE+'panel.py','exec'))
e=bpy.data.objects.new('hinge',None); sc.collection.objects.link(e); e.location=v(AX,0,AZ); door(e); e.rotation_euler=(0,0,math.radians(float(ARGS.get('door',112))))
# lit screen of the room controller
s0,s1=SPOT['screen0'],SPOT['screen1']; m=image_mat('screen',.3); b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); t=next(x for x in m.node_tree.nodes if x.type=='TEX_IMAGE'); m.node_tree.links.new(t.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.5
decal('screen',s0[0],s1[1],s0[2]+.06,s1[0]-s0[0])
# wall, letters, logo tile
WALL=ARGS.get('wall','#cfd4d8'); wall=mat('wall',WALL,.7,bump=.12,bscale=38); P=Part('wallp'); P.box(-1400,-1200,-6,1600,1400,-1.2,wall,0); P.done()
letter=mat('letter',ARGS.get('ink','#23282d'),.42); accent=mat('accent','#c9231a',.5); F='/usr/share/fonts/opentype/inter/'
def text(s,x,y,size,font,depth=3,m=letter,sp=1,z=0):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.font=bpy.data.fonts.load(F+font); c.size=size*S; c.extrude=depth*S/2; c.bevel_depth=(.1 if depth>1 else .04)*S; c.bevel_resolution=1; c.resolution_u=24; c.space_character=sp; c.materials.append(m)
    o=bpy.data.objects.new('t',c); sc.collection.objects.link(o); o.rotation_euler=(math.pi/2,0,0); o.location=v(x,y,z+depth/2+.6); return o
X=float(ARGS.get('tx',-322)); big=float(ARGS.get('big',74))
text('The Controls',X,152,big,'InterDisplay-Bold.otf',4,sp=.985); text('Exchange',X,152-big*.86,big,'InterDisplay-Bold.otf',4,sp=.985)
text('Free BAS learning',X+2,42,30,'InterDisplay-SemiBold.otf',1.2); text('by',X+2,14,17,'InterDisplay-SemiBold.otf',.6); text('Smarty.ctrl',X+2+17.4,14,17,'InterDisplay-SemiBold.otf',.6,m=accent)
T=Part('tile'); T.box(X+3,232,0,X+3+58,290,3.4,mat('tilew','#ffffff',.35),5,5); T.done(); decal('mark',X+7.5,236.5,3.5,49)
# light and camera: the picture plane stays parallel to the wall, so letters stay straight while the box shows its depth
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9eaeb'); bg.inputs[1].default_value=float(ARGS.get('sky',.7))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-420,620,520),(40,120,0),150,float(ARGS.get('key',27000)),'#fff3e2'); area((700,260,900),(100,140,20),420,float(ARGS.get('fill',7600)),'#eef4ff'); area((123,276,92),(123,150,10),200,1500,'#fff6e8',8); area((60,150,420),(125,150,10),200,2600,'#ffffff')
CX,CY,DIST=float(ARGS.get('cx',-40)),float(ARGS.get('cy',150)),float(ARGS.get('dist',620)); fx,fy,fw=float(ARGS.get('fx',-352)),float(ARGS.get('fy',-34)),float(ARGS.get('fw',700)); fh=fw*630/1200
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; o.location=v(CX,CY,DIST); o.rotation_euler=(math.pi/2,0,0); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/fw; c.shift_x=(fx+fw/2-CX)/fw; c.shift_y=(fy+fh/2-CY)/fw; c.clip_end=2000; c.clip_start=1
if 'dof' in ARGS: c.dof.use_dof=True; c.dof.focus_distance=(DIST-30)*S; c.dof.aperture_fstop=float(ARGS['dof'])
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=int(ARGS.get('spp',24)); sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.transparent_max_bounces=12; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.resolution_x=int(ARGS.get('px',900)); r.resolution_y=round(r.resolution_x*630/1200); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGB'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(ARGS.get('ev',0)); r.threads_mode='FIXED'; r.threads=4
r.filepath=HERE+ARGS.get('out','out/card.png'); import time; t0=time.time(); bpy.ops.render.render(write_still=True); print('DONE',round(time.time()-t0,1),'s')

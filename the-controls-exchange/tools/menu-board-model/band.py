# The circuit board of the menu bar.  band.py theme=cx px=2000 spp=40 out=fin/base.png [flat=1] [lit=tx|rx|both] [crop=x0,y0,x1,y1]
import sys, time; from kit import *; from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','fin/base.png'); FLAT='flat' in args; LIT=args.get('lit',''); C=json.load(open(HERE+'themes.json'))[args.get('theme','cx')]
A=json.load(open(HERE+'art.json')); W,H,LANES=A['W'],A['H'],A['lanes']; Y=lambda d:H-d      # d: from the top edge, as in the drawing
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc=bpy.context.scene
def tex(n,node,name,color=True):
    t=n.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(HERE+'tex/'+name+'.png'); t.interpolation='Cubic'; t.extension='EXTEND'
    if not color: t.image.colorspace_settings.name='Non-Color'
    return t
def board():
    m=bpy.data.materials.new('mask'); m.use_nodes=True; n=m.node_tree; b=next(x for x in n.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value=.34; b.inputs['Coat Weight'].default_value=.18; b.inputs['Specular IOR Level'].default_value=.32; b.inputs['Coat Roughness'].default_value=.12
    if FLAT: b.inputs['Base Color'].default_value=lin(C['paint'])
    else:
        c=tex(n,b,'color'); n.links.new(c.outputs['Color'],b.inputs['Base Color']); g=tex(n,b,'gold',False); n.links.new(g.outputs['Color'],b.inputs['Metallic'])
        h=tex(n,b,'height',False); k=n.nodes.new('ShaderNodeBump'); k.inputs['Strength'].default_value=.55; k.inputs['Distance'].default_value=.06; n.links.new(h.outputs['Color'],k.inputs['Height']); n.links.new(k.outputs['Normal'],b.inputs['Normal']); n.links.new(k.outputs['Normal'],b.inputs['Coat Normal'])
    me=bpy.data.meshes.new('board'); me.from_pydata([v(0,0,0),v(W,0,0),v(W,H,0),v(0,H,0)],[],[(0,1,2,3)]); uv=me.uv_layers.new()
    for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=c
    me.materials.append(m); link(bpy.data.objects.new('board',me))
    # the same color goes on around the picture, so that nothing dark is reflected or seen at the edge
    e=mat('around',C['paint'],.6); me=bpy.data.meshes.new('around'); me.from_pydata([v(-200,-120,-.02),v(W+200,-120,-.02),v(W+200,H+120,-.02),v(-200,H+120,-.02)],[],[(0,1,2,3)]); me.materials.append(e); link(bpy.data.objects.new('around',me))
def parts():
    black=mat('epoxy','#202427',.42,bump=.05,bscale=40); tin=mat('tin','#d9dcdd',.24,.95); steel=mat('steel','#c9cdd0',.2,1); white=mat('ceramic','#ece7dc',.4); alu=mat('alu','#e3e6e8',.22,.95); sleeve=mat('base','#2a2e32',.5)
    def leg(p,x,y,d):   # gull wing leg to the right (d=1) or left (-1)
        for x0,x1,z0,z1 in ((0,1.2,1.5,2.0),(1,1.5,.25,2.0),(1.2,3,.12,.6)): p.box(min(x+d*x0,x+d*x1),y-.55,z0,max(x+d*x0,x+d*x1),y+.55,z1,tin,.1,1)
    def legv(p,x,y,d):
        for y0,y1,z0,z1 in ((0,1.2,1.5,2.0),(1,1.5,.25,2.0),(1.2,3,.12,.6)): p.box(x-.55,min(y+d*y0,y+d*y1),z0,x+.55,max(y+d*y0,y+d*y1),z1,tin,.1,1)
    p=Part('buf'); p.box(58,Y(28.6),.5,78,Y(5.4),4.4,black,.5)
    for y in LANES: leg(p,58,Y(y),-1); leg(p,78,Y(y),1)
    p.done(); decal('buf',58.35,Y(28.25),4.43,19.3,rough=.5)
    p=Part('mcu'); p.box(100,Y(29),.5,124,Y(5),4.0,black,.5)
    for i in range(9): o=(i-4)*2.35; leg(p,100,Y(17+o),-1); leg(p,124,Y(17+o),1); legv(p,112+o,Y(29),-1); legv(p,112+o,Y(5),1)
    p.done(); decal('mcu',100.35,Y(28.65),4.03,23.3,rough=.5)
    for y in LANES:
        p=Part('r'); p.box(40.6,Y(y)-1.3,.2,46.6,Y(y)+1.3,1.7,white,.15); p.box(40.5,Y(y)-1.34,.15,41.7,Y(y)+1.34,1.8,tin,.2); p.box(45.5,Y(y)-1.34,.15,46.7,Y(y)+1.34,1.8,tin,.2); p.box(41.7,Y(y)-1.25,1.6,45.5,Y(y)+1.25,1.78,black,.05); p.done(); decal('res',41.8,Y(y)-1.12,1.8,3.6)
    # crystal in its can
    p=Part('can'); p.box(137.4,Y(11.7),.4,152.6,Y(6.1),5.4,steel,2.7,6); p.box(136.7,Y(12.1),.2,153.3,Y(5.7),1.1,steel,.4); p.done(); decal('can',138.4,Y(11.1),5.43,13.2,rough=.3)
    for x in (137.6,144.6):   # ceramic capacitors
        p=Part('c'); p.box(x-1.5,Y(30.6),.2,x+1.5,Y(24.1),2.6,mat('mlcc','#b98a5c',.5),.25); p.box(x-1.55,Y(30.8),.15,x+1.55,Y(29.4),2.7,tin,.3); p.box(x-1.55,Y(25.3),.15,x+1.55,Y(23.9),2.7,tin,.3); p.done()
    for x,y,q,h in ((163.6,17,7.2,8.5),(177.8,12.6,5.0,7)):   # electrolytic capacitors
        p=Part('e'); p.box(x-q,Y(y)-q,.3,x+q,Y(y)+q,1.5,sleeve,.8); p.cyl(x,Y(y),1.5,h,q*.93,alu,seg=48); p.cyl(x,Y(y),h,h+.5,q*.93,alu,seg=48,r2=q*.84); p.done(); s=q*1.66; decal('cap',x-s/2,Y(y)-s/2,h+.53,s,rough=.35)
    p=Part('reg'); p.box(187,Y(23.6),.5,196.4,Y(12.6),4.2,black,.5); p.box(185,Y(22.2),.2,187.8,Y(14),1.2,tin,.3)
    for y in (14.2,18,21.8): leg(p,196.4,Y(y),1)
    p.done()
    # lamps: a white frame with a clear lens
    for k,y,c in (('pwr',7.6,'#22e04a'),('tx',17,'#ffb21c'),('rx',26.4,'#ffb21c')):
        on=k=='pwr' or LIT in (k,'both'); p=Part('led'); p.box(214,Y(y)-1.9,.2,221.2,Y(y)+1.9,1.5,white,.2); p.box(213.7,Y(y)-1.6,.15,214.9,Y(y)+1.6,1.2,tin,.2); p.box(220.3,Y(y)-1.6,.15,221.5,Y(y)+1.6,1.2,tin,.2)
        lens=mat('lens_'+k,c if on else {'pwr':'#9fd8a8','tx':'#e8d6a0','rx':'#e8d6a0'}[k],.18,emit=(2.2 if on else 0)); p.box(215.1,Y(y)-1.75,1.3,220.1,Y(y)+1.75,3.1,lens,.8,4); p.done()
    # screw in the corner
    p=Part('screw'); p.cyl(239.5,Y(17),.2,1.1,6.3,steel,seg=48); p.cyl(239.5,Y(17),1.1,3.6,5.0,steel,seg=48,r2=4.3); p.done()
    p=Part('slot'); d=mat('dark','#3a4046',.5,.6); p.box(239.5-3,Y(17)-.6,3.5,239.5+3,Y(17)+.6,3.66,d,.05); p.box(239.5-.6,Y(17)-3,3.5,239.5+.6,Y(17)+3,3.67,d,.05); p.done()
board()
if not FLAT: parts()
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#eef0f2'); bg.inputs[1].default_value=float(args.get('sky',.55))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((40,260,330),(125,17,0),90,float(args.get('key',11500)),'#fff6ec',60); area((250,60,220),(140,17,0),120,float(args.get('fill',900)),'#eef4fb')
PITCH=math.radians(float(args.get('pitch',24))); c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); sc.collection.objects.link(cam); sc.camera=cam
c.type='ORTHO'; c.ortho_scale=W*S; FW=W; FH=H*math.cos(PITCH); cam.location=v(W/2,H/2+300*math.sin(PITCH),300*math.cos(PITCH)); cam.rotation_euler=(v(W/2,H/2,0)-cam.location).to_track_quat('-Z','Y').to_euler(); c.clip_end=200
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGB'; sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=float(args.get('ev',C.get('ev',0))); r.threads_mode='FIXED'; r.threads=4
bpy.context.view_layer.update()
def proj(x,d,z=0): q=w2c(sc,cam,v(x,Y(d),z)); return [round(q.x*FW,3),round((1-q.y)*FH,3)]
json.dump({'W':FW,'H':round(FH,3),'lanes':[proj(0,y)[1] for y in LANES],'pins':[proj(98,17+(i-2)*2.35)[1] for i in range(5)],'led':{k:proj(217.6,y,2.6) for k,y in (('pwr',7.6),('tx',17),('rx',26.4))}},open(HERE+'out/scene.json','w'))
if 'crop' in args:
    q=[float(z) for z in args['crop'].split(',')]; r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
r.filepath=HERE+OUT; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',round(time.time()-t,1),'s',open(HERE+'out/scene.json').read())

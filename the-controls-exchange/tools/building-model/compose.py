# Puts the building together: compose.py px=1300 spp=24 out=out/town.png [only=hot,vav] [cam=...]
import os,sys
if 'night=1' in sys.argv and not any(a.startswith('lamp=') for a in sys.argv): sys.argv.append('lamp=9')
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'town.py'),encoding='utf-8').read())
NIGHT=args.get('night')=='1'
if NIGHT: args.setdefault('sun','.55'); args.setdefault('sky','.2'); args.setdefault('lamp','9')
ONLY=args.get('only'); on=lambda k: not ONLY or k in ONLY.split(',')
C2,TOPL=412,424; W=PXO+786+12; RTU=(float(args.get('rx',56)),float(args.get('rz',60)))
soil=mat('soil','#8d7b66',1,bump=1.2,bscale=26); pave=mat('pave','#c9c8c2',.95,bump=.4,bscale=50); grass=mat('grass','#7f9a5b',1,bump=1.4,bscale=90); parap=mat('parap','#cfd2d2',.5,.3); memb=mat('memb','#dfe1df',.9); black=mat('blk','#2b3035',.5); blue=mat('blu','#34617c',.5)
fl=lambda b,x0,x1,y0,y1:(b[0]>=x0 and b[3]<=x1 and b[1]>=y0 and b[4]<=y1)
# ------------------------------------------------ the shell of the left wing
P=Part('gr'); P.box(-60,-16,-20,W+60,-9,ZF+24,conc,.2); P.box(-60,-9,-20,-12,-1,ZF+24,grass,.2); P.box(W,-9,-20,W+60,-1,ZF+24,grass,.2); P.box(-12,-9,ZF,W,-7,ZF+24,pave,.1); P.done()
P=Part('fl0'); P.box(-12,-9,ZB-6,PXO,0,ZF,conc,0); P.done()
outer(-13,0,0,TOPL+14,ZB-6,'x-'); wall_back(0,520,0,F1-10,ZB,paint); wall_back(196,520,F1,C1+26,ZB,paint); wall_back(0,196,C1,C1+26,ZB,paint); wall_back(0,520,F2,C2,ZB,paint)
outer(520,533,184,TOPL+14,ZB-6,'x+'); P=Part('iw'); P.box(520,0,ZB-6,533,184,ZF,paint,0); P.done()
deck(212,520,F1-10,F1,ZB,tile); deck(0,520,F2-10,F2,ZB,conc); deck(0,520,C2,C2+10,ZB,memb)
P=Part('pp'); P.box(-14,TOPL+14,ZB-8,1,TOPL+16,ZF+1,parap,.2); P.box(519,TOPL+14,ZB-8,534,TOPL+16,ZF+1,parap,.2); P.box(0,C2+10,ZB-6,520,TOPL+14,ZB,paint,0); P.box(-14,TOPL+14,ZB-8,534,TOPL+16,ZB+2,parap,.2); P.done()
partition(204,F1,F2-10,ZB); partition(446,F1,F2-10,ZB)
P=Part('cl')
for a,b in ((0,204),(209,446),(451,520)): P.box(a,C1,ZB,b,C1+1,ZF-(27 if a==0 else 0),tile,0)
for a,b in ((0,204),(209,446),(451,520)):
    for i in range(1,int((b-a)/24)+1): P.box(a+i*24-.5,C1-.15,ZB,a+i*24+.5,C1,ZF-(27 if a==0 else 0),tbar,0)
P.done(); lights(212,446,C1,120,3); lights(454,518,C1,140,1); lights(10,500,C2-26,60,4); lights(210,515,F1-14,70,2)
# ------------------------------------------------ the equipment
if on('hot'): bring('hot',0,0,ZB,drop=('left','right','roof1','roof2','flue','intake','iscr')+(('d_city',) if NIGHT else ()),keep=lambda n,b:not(b[1]>129 and b[0]>212))
if on('hot'):
    P=Part('flu')
    for x in (285.5,386.5): P.cyl(x,ZB+56,30,104,3,white,axis='y',seg=24); P.cyl(x,104,ZB-4,ZB+56,3,white,axis='z',seg=24); P.cyl(x,104,ZB,ZB+1,5,galv,axis='z',seg=24)
    P.done()
if on('vav'): s=1/6.4; bring('vav',36,C1,ZF-168*s,s,drop=('bwall','win','gls','part','slab','peb','de','d_sky','books','cross','d_screen','d_stat','diff','leaves','occ','pot','stat','tv','tees','tiles','dex'),keep=lambda n,b:b[4]>0)
if on('ahu'):                                                # the two ducts go down through the floor to the rooms
    s=.42; Y=lambda q:F2+24*s+q*s; Z=lambda q:ZF-150*s-34+q*s; P=Part('dk')
    for x0,x1,x2,y0,y1,z0,z1 in ((408,424,456,Y(102),Y(160),Z(32),Z(112)),(396,474,508,Y(202),Y(256),Z(28),Z(112))):
        P.box(x0,y0,z0,x1,y1,z1,duct,.3); P.box(x1,F2,z0,x2,y1,z1,duct,.5); P.box(x1-1,y0-1.2,z0-1.2,x1+.6,y1+1.2,z1+1.2,galv,.2); P.box(x1-1.2,y0-3,z0-1.2,x2+1.2,y0-1.4,z1+1.2,galv,.2); P.box(x1-1.5,F2,z0-1.5,x2+1.5,F2+3,z1+1.5,galv2,.2)
        if x1>460: P.box(436,y0-1.2,z0-1.2,437.6,y1+1.2,z1+1.2,galv,.2)
    P.done()
if on('ahu'): s=.42; bring('ahu',48,F2+24*s,ZF-150*s-34,s,drop=('rod','pad2'))
if on('net'): bring('net',520-216,F1-30,ZF-64,drop=('back','part','slab','peb','sig','d_sign1','d_sign2'),keep=lambda n,b:b[0]>=155 and b[4]<=108)
if on('net'): wall_back(451,520,F1,C1,ZF-64,paint)
if on('bus'): bring('bus',232,F1+37,ZF-50,1.35,drop=('bench','wall'))
if on('io'): bring('io',344,F1+37,ZF-50,1.35,drop=('bench','wall'))
if on('lab') or not ONLY:
    P=Part('bn'); P.box(216,F1+31,ZF-62,436,F1+33.5,ZF-26,wood,.4)
    for x in (219,325,430): P.box(x,F1,ZF-58,x+2.5,F1+31,ZF-55.5,black,.2); P.box(x,F1,ZF-32,x+2.5,F1+31,ZF-29.5,black,.2)
    P.box(219,F1+28,ZF-32,432,F1+31,ZF-30,black,.1); P.done()
if on('lab') or not ONLY:                                   # the training lab and the roof
    P=Part('lb')
    for x in (262,372): P.cyl(x,ZF-20,F1+22,F1+25,7,black,axis='y',seg=28); P.cyl(x,ZF-20,F1+1,F1+22,1.1,steel,axis='y',seg=14); P.cyl(x,ZF-20,F1,F1+1.4,8.5,black,axis='y',seg=28)
    sky=mat('sky','#1d3358' if NIGHT else '#cfe4f4',.4,emit=float(args.get('win',.25 if NIGHT else .9))); fr=mat('fr','#5c646b',.45,.4)
    for x in (236,300,364): P.box(x,F1+34,ZB,x+50,F1+78,ZB+1.4,fr,.2); P.box(x+2,F1+36,ZB+1,x+24,F1+76,ZB+1.7,sky,0); P.box(x+26,F1+36,ZB+1,x+48,F1+76,ZB+1.7,sky,0)
    for x in (404,470): P.box(x-14,C2+10,92,x+14,C2+16,120,galv,.3); P.cyl(x,106,C2+16,C2+25,11,galv,axis='y',seg=36); P.cyl(x,106,C2+25,C2+30,15,alu,axis='y',seg=36)
    P.done()
if on('rtu'):                                                # the rooftop unit on its curb. Its ducts end in the curb, the gas pipe goes down through the roof
    rx,rz=RTU; bring('rtu',rx,C2+10,rz,drop=('roof','seam','joist','pad','sdrop','rdrop','rback','rwall','ceil','hang','trunk'),keep=lambda n,b:b[4]>.6)
    P=Part('rq'); P.box(rx+1.3,C2+10,rz+82.2,rx+166.7,C2+21.2,rz+82.5,mat('membrane','#cfd2ce',.8,bump=.12,bscale=50),0); P.box(rx+1.1,C2+20.9,rz+82.5,rx+166.9,C2+21.7,rz+82.8,alu,.08); P.cyl(rx+276,rz+90,C2+10,C2+15.1,.66,mat('gsp','#d9ae24',.42,.1),axis='y',seg=16); P.cyl(rx+276,rz+90,C2+10,C2+12.4,2,black,axis='y',seg=20); P.done()
if on('plant'): bring('plant',PXO,0,0,drop=('left',))
if on('plant') or not ONLY: outer(PXO+786,PXO+799,0,184,-6,'x+')
# ------------------------------------------------ light and camera
sun=bpy.data.lights.new('sun','SUN'); sun.energy=float(args.get('sun',2.2)); sun.angle=.18; sun.color=lin('#9db8e8' if NIGHT else '#fff4e4')[:3]; so=bpy.data.objects.new('sun',sun); sc.collection.objects.link(so); so.rotation_euler=(v(0,0,0)-v(-420,620,760)).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=lin('#33507c' if NIGHT else '#dfe8f0'); b.inputs[1].default_value=float(args.get('sky',.75))
LK=float(args.get('room',1.6 if NIGHT else .55))        # soft light in every room, warmer at night
for p,to,wd,dp,e in (((108,C1-4,100),(108,F1,100),150,100,1500),((328,C1-4,110),(328,F1,110),200,110,2200),((486,C1-4,150),(486,F1,140),50,40,420),((255,C2-28,100),(255,F2,100),460,110,5200),((255,F1-16,110),(255,0,110),480,110,4600),((PXO+390,152,90),(PXO+390,0,90),720,140,7600)): area(p,to,wd,e*LK,'#ffe9c4' if NIGHT else '#fffaf0',dp)
if NIGHT:
    area((W*.45,420,1000),(W*.45,150,120),1300,float(args.get('front',26000)),'#c9d8f2',500); P=Part('nw'); P.box(60,163,ZB-7.5,156,211,ZB-7,sky if 'sky' in globals() else black,0); P.done()
if NIGHT:                                                  # warm light on the front of the machines, from just before every room
    for p,to,wd,dp,e in (((250,C2-14,ZF+34),(250,F2+30,70),430,30,2600),((108,C1-6,ZF+20),(108,F1+20,80),150,16,300),((328,C1-6,ZF+20),(328,F1+20,60),190,16,420),((255,F1-20,ZF+34),(255,30,70),440,24,1500),((PXO+390,150,ZF+40),(PXO+390,40,70),700,30,2600)): area(p,to,wd,e*float(args.get('fill',1)),'#ffe2b0',dp)
rx,rz=RTU; q=float(args.get('rtul',1))                       # a work light for the open side of the rooftop unit
area((rx+80,C2+62,rz+190),(rx+92,C2+44,rz+40),190,(2300 if NIGHT else 1500)*q,'#ffe2b0' if NIGHT else '#fffaf0',46)
CX,CY=float(args.get('cx',W/2)),float(args.get('cy',196)); DIST=float(args.get('dist',5200)); a,e=math.radians(YAW),math.radians(-PITCH)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; tgt=v(CX,CY,ZF-60); d=DIST*S
co.location=tgt+Vector((-math.sin(a)*math.cos(e)*d,-math.cos(a)*math.cos(e)*d,math.sin(e)*d)); co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler(); cam.clip_end=5000
WIDE=float(args.get('wide',1450)); cam.sensor_width=36; cam.lens=36*DIST/WIDE
sc.render.engine='CYCLES'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.02; sc.cycles.max_bounces=5; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False; sc.render.film_transparent=True; sc.render.resolution_x=PX; sc.render.resolution_y=int(PX*float(args.get('ar',.4))); sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); sc.render.threads_mode='FIXED'; sc.render.threads=int(args.get('threads',4))
ROOMS={'air-handler':(20,258,480,410),'vav-box':(40,222,166,250),'hot-water-plant':(4,2,518,128),'building-network':(452,131,519,219),'mstp-bus':(226,164,304,206),'inputs-and-outputs':(338,164,400,206),'control-loop':(110,330,184,411),'chilled-water-plant':(PXO+4,4,PXO+782,180),'tower':(PXO+40,190,PXO+268,394),'rooftop-unit':(RTU[0]-22,C2+12,RTU[0]+212,C2+98)}
bpy.context.view_layer.update(); PTS={}
for k,(x0,y0,x1,y1) in ROOMS.items():
    q=[w2c(sc,co,v(x,y,ZF)) for x in (x0,x1) for y in (y0,y1)]; PTS[k]=[round(min(i.x for i in q),4),round(1-max(i.y for i in q),4),round(max(i.x for i in q),4),round(1-min(i.y for i in q),4)]
json.dump(PTS,open(os.path.splitext(os.path.abspath(OUT))[0]+'.json','w')); print(PTS,flush=True)
sc.render.filepath=os.path.abspath(OUT); bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); print('DONE',OUT,flush=True); os._exit(0)

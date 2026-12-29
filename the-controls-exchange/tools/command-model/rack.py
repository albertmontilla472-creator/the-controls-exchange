# The rack with sixteen slots and the exhaust fan of the page "Who is in command?": brand-neutral, one unit is one CSS pixel of the page.
# rack.py what=rack,cards,wall,open,blades,front,knob px=2 spp=64     pictures go to out/<name>.png, places to out/places.json
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import kit; from kit import *; from parts import *; from solids import *; import time
args=dict(a.split('=') for a in sys.argv[1:]); PX=float(args.get('px',2)); SPP=int(args.get('spp',64)); WHAT=args.get('what','rack,cards,wall,open,blades,front,knob').split(','); sc=bpy.context.scene; rad=math.radians
wall_=mat('k_wall','#dfe2e3',.9); steelx=mat('k_steel','#c8cdd0',.24,1); paint=mat('k_paint','#b4bcc2',.38,bump=.035,bscale=70); paintd=mat('k_paintd','#a0a9b0',.42,bump=.035,bscale=70); deep=mat('k_deep','#4a535a',.7); hole=mat('k_hole','#0c0f11',.9)
plate=mat('k_plate','#15181b',.34,bump=.01,bscale=90); galvx=mat('k_galv','#bcc3c7',.36,.75,bump=.05,bscale=7); alu=mat('k_alu','#c3c9cd',.36,.55,bump=.03,bscale=40); wirem=mat('k_wire','#aeb5ba',.3,.9); motorm=mat('k_motor','#3d5363',.42,.15,bump=.04,bscale=90); capm=mat('k_cap','#33434f',.45,.15,bump=.04,bscale=90)
boxm=mat('k_box','#a9b1b7',.4,bump=.035,bscale=70); lampg=mat('k_lampg','#1f6b3a',.2,coat=.8); lens=mat('k_lens','#7e878d',.25,coat=.6); knob=mat('k_knob','#1d2124',.4); white=mat('k_white','#f2f3f3',.45); bladem=mat('k_blade','#9aa4ab',.34,.45,bump=.02,bscale=40); shut=mat('k_shut','#c9cfd2',.45,.35); sky=mat('k_sky','#dcebf6',.9,emit=.9)
CARD=dict(smoke='#ff9c8c',safety='#ffd84f',clock='#f4f6f8',tool='#7fe0dd',operator='#93c6ff',demand='#dfb4ff',program='#8fe59b',schedule='#ffbe78')
PL={}
def screw(Q,x,y,z,r=3,a=30): Q.cyl(x,y,z-.4,z+1.1,r,steelx,seg=24,r2=r*.9); rbox(Q,x,y,z+1.1,r*1.5,r*.3,.5,hole,a,'z',0)
# ---------------------------------------------------------------- the rack: 380 wide, sixteen rows of 32, every pocket is a folded lip in front of a slanted back
RW,ROW,TOP,N=380,32,44,16; RH=TOP+N*ROW+14; PX0,PX1=184,346
def rowy(n): return RH-TOP-n*ROW          # lower edge of row n (1 to 16)
def rack(cards=False):
    Q=Part('rack'); Q.box(0,0,0,RW,RH,10,paintd,3,3); Q.box(0,0,0,10,RH,46,paint,3,3); Q.box(RW-10,0,0,RW,RH,46,paint,3,3); Q.box(0,RH-TOP+4,0,RW,RH,46,paint,3,3); Q.box(0,0,0,RW,10,46,paint,3,3)
    Q.box(10,10,8,PX0-8,RH-TOP+4,34,paintd,0); Q.box(PX1+4,10,8,RW-10,RH-TOP+4,34,paintd,0); Q.box(PX0-8,10,8,PX1+4,RH-TOP+4,13,deep,0)
    Q.box(18,RH-TOP+12,45,RW-18,RH-9,47.4,plate,1.5); [screw(Q,x,RH-TOP/2+1.5,47.4,2.6,a) for x,a in ((25,20),(RW-25,-35))]; PL['title']=(18,RH-9,47.6,RW-36,TOP-21)
    for n in range(1,N+1):
        y=rowy(n); Q.box(18,y+4.5,33,PX0-14,y+ROW-3.5,36.4,plate,1.6); PL[f'plate{n}']=(18,y+ROW-3.5,36.6,PX0-32,ROW-8)
        # the pocket: the lip leans to the viewer and is rolled at its upper edge
        Q.profile([(y-1,14),(y-1,31),(y+10,37),(y+11.6,36.2),(y+11.6,35),(y+1,29),(y+1,14)],PX0-8,PX1+4,paint,.25); Q.cyl(y+11.4,36,PX0-8,PX1+4,1.5,paint,axis='x',seg=16)
        Q.cyl(PX1+15,y+17,34,36.5,6.6,steelx,seg=36); Q.cyl(PX1+15,y+17,36,37.4,5.2,hole,seg=36); dome(Q,4.8,37,3,lens,'z',PX1+15,y+17,32); PL[f'lamp{n}']=(PX1+15,y+17,39,0,0)
    Q.done()
def cards():
    for i,(k,c) in enumerate(CARD.items()):
        n=i*2+1; y=rowy(n); m=mat('card_'+k,c,.78,bump=.06,bscale=46,emit=.32); Q=Part('c'+k); x0,x1=PX0+3,PX1-7
        Q.box(x0,y+2,20,x1,y+ROW-4,21.4,m,1.2,3); o=Q.done(); o.location=v(0,y,20); o.data.transform(Matrix.Translation(-v(0,y,20))); o.rotation_euler=(rad(-7),0,0); PL['card_'+k]=(x0,y+ROW-4,21.4,x1-x0,ROW-6-9)
# ---------------------------------------------------------------- the exhaust fan and its starter: 420 by 262
FX,FY,FR=300,131,118
def plate_hole(Q,x0,x1,y0,y1,z,cx,cy,r,m,n=96):
    C=[];O=[]
    for i in range(n):
        a=i*math.tau/n+math.pi/4; c,s=math.cos(a),math.sin(a); k=min(((x1-cx) if c>0 else (cx-x0))/max(abs(c),1e-6),((y1-cy) if s>0 else (cy-y0))/max(abs(s),1e-6)); C.append(Q.bm.verts.new(v(cx+r*c,cy+r*s,z))); O.append(Q.bm.verts.new(v(cx+k*c,cy+k*s,z)))
    f=[Q.bm.faces.new((C[i],C[(i+1)%n],O[(i+1)%n],O[i])) for i in range(n)]; Q._finish(f,m); bmesh.ops.recalc_face_normals(Q.bm,faces=f)
def shutter(open_):
    Q=Part('shutter'); L=FR-14; Q.box(FX-L-4,FY-L-4,0,FX+L+4,FY+L+4,1,sky if open_ else hole,0)
    for i in range(7):
        h=2*L/7; y=FY-L+i*h; rbox(Q,FX,y+h*.5,7,2*L,h*1.06,1.6,shut,-68 if open_ else -7,'x',.4,(FX,y+h,8)); Q.cyl(y+h,8,FX-L,FX+L,1.6,wirem,axis='x',seg=12)
    [Q.box(FX+s*L-3,FY-L-4,0,FX+s*L+3,FY+L+4,16,shut,.5) for s in (-1,1)]; Q.done()
def fanbase():
    Q=Part('panel'); r=100; zf=26
    plate_hole(Q,FX-FR,FX+FR,FY-FR,FY+FR,zf,FX,FY,r+5,galvx); turned(Q,[(r+5,zf),(r+2.6,zf-.8),(r+.8,zf-3),(r,zf-7),(r,zf-16)],galvx,'z',FX,FY,120)
    for s in (-1,1): Q.box(FX+s*FR-1.4,FY-FR,0,FX+s*FR+1.4,FY+FR,zf+.6,galvx,.8); Q.box(FX-FR,FY+s*FR-1.4,0,FX+FR,FY+s*FR+1.4,zf+.6,galvx,.8)
    [screw(Q,FX+sx*(FR-9),FY+sy*(FR-9),zf,3.6,sx*sy*25+10) for sx in (-1,1) for sy in (-1,1)]; [screw(Q,FX+sx*(FR-9),FY,zf,3,40) for sx in (-1,1)]; Q.done()
def front():
    """what is in front of the blades: the motor on its four arms and the guard"""
    Q=Part('motor'); Q.cyl(FX,FY,30,78,29,motorm,seg=72); dome(Q,29,78,7,capm,'z',FX,FY,72); Q.cyl(FX,FY,76,79,30,capm,seg=72); [rbox(Q,FX+30.2*math.cos(rad(a)),FY+30.2*math.sin(rad(a)),53,2.2,1.6,40,motorm,-a,'z',.3) for a in range(0,360,15)]
    [rbox(Q,FX+17*math.cos(rad(a)),FY+17*math.sin(rad(a)),83.4,9,2.4,2,hole,-a,'z',.5) for a in range(0,360,45)]; Q.cyl(FX,FY,84,87,5,steelx,seg=28); Q.box(FX+20,FY-13,44,FX+44,FY+13,68,capm,2.5,3); Q.done()
    for a in (45,135,225,315):
        c,s=math.cos(rad(a)),math.sin(rad(a)); tube([(FX+27*c,FY+27*s,58),(FX+104*c,FY+104*s,58),(FX+122*c*1.0,FY+122*s,30)],wirem,2.6,14,f'arm{a}')
    R=Part('guard'); ring=lambda r_,z,w: turned(R,[(r_+w*math.cos(rad(b)),z+w*math.sin(rad(b))) for b in range(0,361,45)],wirem,'z',FX,FY,120)
    for i,r_ in enumerate(range(40,109,8)): ring(r_,64-(r_/108)**3*22,.62)
    R.done()
    for a in range(0,360,30): c,s=math.cos(rad(a)),math.sin(rad(a)); tube([(FX+q*c,FY+q*s,64-(q/108)**3*22-1) for q in (34,60,80,96,108)]+[(FX+110*c,FY+110*s,28)],wirem,.7,3,f'g{a}')
    whip([(FX+40,FY-10,56),(FX+58,FY-34,60),(FX+66,FY-84,52),(FX+66,FY-108,32)],3)
def blades(turn=0):
    Q=Part('bl'); disc(Q,20,6,26,capm,'z',FX,FY,56,2)
    for b in range(4):
        a0=b*90+turn; rows=[]
        for i in range(11):
            t=i/10; r_=17+(93-17)*t; wide=44+16*math.sin(t*math.pi*.8)-6*t; rows.append([Q.bm.verts.new(v(FX+r_*math.cos(rad(a0-14*t+(q/10-.5)*wide)),FY+r_*math.sin(rad(a0-14*t+(q/10-.5)*wide)),16+17*(q/10-.5)*(1.15-.5*t)+2.4*math.sin(q/10*math.pi))) for q in range(11)])
        f=[Q.bm.faces.new((rows[i][q],rows[i+1][q],rows[i+1][q+1],rows[i][q+1])) for i in range(10) for q in range(10)]; Q._finish(f,bladem,True)
    o=Q.done(); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=1.5*S
SX0,SX1,SY0,SY1=8,142,22,240
def starter():
    Q=Part('box'); Q.box(SX0,SY0,0,SX1,SY1,46,boxm,4,3); Q.box(SX0+3,SY0+3,44,SX1-3,SY1-3,50,boxm,3,3); [Q.cyl(SX0+1,y,42,54,3,boxm,seg=18) if 0 else Q.box(SX0-2,y-13,40,SX0+4,y+13,51,boxm,2) for y in (SY0+34,SY1-34)]
    Q.box(SX0+14,SY1-46,49,SX1-14,SY1-16,51.6,plate,1.6); PL['name']=(SX0+14,SY1-16,51.8,SX1-SX0-28,30)
    cx=(SX0+SX1)/2; ly=SY1-76; Q.cyl(cx,ly,49,54,17,steelx,seg=60); Q.cyl(cx,ly,53,56,13.4,hole,seg=48); dome(Q,12.4,55,8,lampg,'z',cx,ly,56); PL['lamp']=(cx,ly,58,0,0); PL['hub']=(FX,FY,30,0,0)
    ky=SY0+58; Q.cyl(cx,ky,49,51,30,plate,seg=80); Q.cyl(cx,ky,50,56,21,steelx,seg=72); Q.cyl(cx,ky,55,58,18,hole,seg=60); PL['knob']=(cx,ky,58,0,0); Q.box(SX1-14,(SY0+SY1)/2-9,49,SX1-6,(SY0+SY1)/2+9,56,steelx,2); Q.done()
    emt([(SX1-4,SY0+22,22),(SX1+16,SY0+22,22),(FX-FR-2,SY0+22,22)],5.2,8)
def knobk():
    Q=Part('kn'); cx,ky=PL['knob'][:2]; Q.cyl(cx,ky,57,66,16.4,knob,seg=60,r2=15.4); rbox(Q,cx,ky,70,9,33,10,knob,0,'z',3); rbox(Q,cx,ky+10,75.2,2.6,11,.8,white,0,'z',.2); Q.done()
# ---------------------------------------------------------------- light, camera, pictures
wo_=bpy.data.worlds.new('w'); sc.world=wo_; wo_.use_nodes=True; bg=next(n for n in wo_.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#eceff1'); bg.inputs[1].default_value=.72
def area(p,t,size,power,color='#ffffff'):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); sc.collection.objects.link(cam); sc.camera=cam; c.type='ORTHO'; c.clip_end=9000
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=5; sc.cycles.transparent_max_bounces=12; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
def shoot(name,box,pitch,wall=True,build=()):
    """box: x0,x1,y0,y1 of the picture in the plane of the wall; pitch: how far from above"""
    E=bpy.data.objects.new('root_'+name,None); sc.collection.objects.link(E); kit.ROOT=E; kit.CURVES.clear(); [b() for b in build]
    if wall: G=Part('wall'); G.box(-900,-900,-4,1300,1500,-.4,wall_,0); g=G.done(); g.is_shadow_catcher=True
    kit.ROOT=None; P=rad(pitch); x0,x1,y0,y1=box; W,H=x1-x0,y1-y0; lights=[area((x0-240,y1+300,460),((x0+x1)/2,(y0+y1)/2,0),300,LP*(H/260)**1.1,'#fff8ee'),area((x1+320,y0+120,460),((x0+x1)/2,(y0+y1)/2,0),340,LP*.46*(H/260)**1.1,'#eef4fb')]
    r.resolution_x,r.resolution_y=round(W*PX),round(H*PX); c.ortho_scale=max(W,H)*S; c.sensor_fit='AUTO'; mx,my=(x0+x1)/2,(y0+y1)/2; cam.rotation_euler=(math.pi/2-P,0,0); cam.location=v(mx,my*math.cos(P),-my*math.sin(P))+Vector((0,-math.cos(P),math.sin(P)))*300
    fl=lambda p:(p[0],p[1]*math.cos(P)-p[2]*math.sin(P)); out={k:[round(q,1) for q in (fl(p)[0]-x0,y1-fl(p)[1],p[3],p[4]*math.cos(P))] for k,p in PL.items()}
    r.filepath=HERE+'out/'+name+'.png'; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',name,round(time.time()-t,1),flush=True)
    for o in list(E.children_recursive)+[E]+lights: bpy.data.objects.remove(o,do_unlink=True)
    f=HERE+'out/places.json'; old=json.load(open(f)) if os.path.exists(f) else {}; old[name.split('-')[0]]={'w':W,'h':H,**out}; json.dump(old,open(f,'w'),indent=1); PL.clear()
LP=float(args.get('light',15000)); pr=rad(9); RB=(-12,RW+12,-22,RH*math.cos(pr)-2); FB=(0,424,4,262)
if 'rack' in WHAT: shoot('rack',RB,9,True,[rack])
if 'cards' in WHAT: shoot('cards',RB,9,True,[rack,cards])
if 'wall' in WHAT: shoot('wall',FB,0,True,[lambda:shutter(False),fanbase,starter])
if 'open' in WHAT: shoot('open',FB,0,True,[lambda:shutter(True),fanbase,starter])
if 'front' in WHAT: shoot('front',FB,0,False,[front])
if 'blades' in WHAT: shoot('blades',FB,0,False,[blades])
if 'knob' in WHAT: starter(); [bpy.data.objects.remove(o,do_unlink=True) for o in list(bpy.data.objects) if o.type in('MESH','CURVE')]; shoot('knob',FB,0,False,[knobk])

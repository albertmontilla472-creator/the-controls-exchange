# People for the tall building: own simple figures. Clothes, skin and hair are each grown together from round pieces and smoothed. Local measures in inches: feet at y=0, the face looks to +z.
import mathutils
SKIN=['#f0c9a8','#d9a47c','#a9714b','#7a4d33','#e6b795','#5d3a28']; HAIR=['#2b211c','#5a3c26','#1c1a1a','#8a6238','#9a9a98','#3d2a20']
SHIRT=['#3f6f9f','#eef0f0','#5e8f73','#b9543f','#c9a24a','#4a4f63','#8b6fa0','#d8dee2','#2f4d5f','#a8c0cf']; PANTS=['#2e3440','#4b5563','#6a5f50','#25303f','#7a7f86','#38414f']
PMESH={}
def _limb(bm,pts,rs,flat=1):
    """Round pieces along a line of joints, a ball at every joint"""
    for (a,b),(r0,r1) in zip(zip(pts,pts[1:]),zip(rs,rs[1:])):
        a,b=v(*a),v(*b); d=b-a; M=Matrix.Translation((a+b)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4(); q=bmesh.ops.create_cone(bm,cap_ends=True,segments=14,radius1=r0*S,radius2=r1*S,depth=d.length); bmesh.ops.transform(bm,matrix=M,verts=q['verts'])
    for p,r in zip(pts,rs): _ball(bm,p,(r,r,r))
def _ball(bm,p,r,M=None):
    q=bmesh.ops.create_uvsphere(bm,u_segments=18,v_segments=12,radius=1); T_=Matrix.Translation(v(*p))@(M or Matrix.Identity(4))@Matrix.Diagonal((r[0]*S,r[2]*S,r[1]*S,1)); bmesh.ops.transform(bm,matrix=T_,verts=q['verts'])
def _loft(bm,rings,M):
    """Rings (height, half width, half depth, shift to the front), closed on both ends"""
    n=22; prev=None; L=[]
    for y,w,d,z in rings:
        vs=[bm.verts.new(M@v(w*math.copysign(abs(math.cos(t))**.8,math.cos(t)),y,z+d*math.copysign(abs(math.sin(t))**.85,math.sin(t)))) for t in [2*math.pi*i/n for i in range(n)]]
        if prev: [bm.faces.new((prev[i],prev[(i+1)%n],vs[(i+1)%n],vs[i])) for i in range(n)]
        prev=vs; L.append(vs)
    bm.faces.new(L[0][::-1]); bm.faces.new(L[-1])
def _grow(bm,name,vox=.42,sm=5):
    """Joins the pieces to one skin"""
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox*S; m.use_smooth_shade=True; k=o.modifiers.new('s','SMOOTH'); k.factor=.5; k.iterations=sm
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); out=bpy.data.meshes.new_from_object(e); out.name=name; bpy.data.objects.remove(o); return out
def figure(pose,hair='short',sleeve='long',vest=False):
    """Meshes of one figure: list of (what, mesh)"""
    key=(pose,hair,sleeve,vest)
    if key in PMESH: return PMESH[key]
    sit=pose.startswith('sit'); hy=20.5 if sit else 36.5; lean={'sit':-4,'sit_type':3,'sit_eat':8,'bend':22,'walk':3}.get(pose,0); dy=hy-36.5; h0=(0,hy,0)
    LM=Matrix.Translation(v(0,hy,0))@Matrix.Rotation(rad(lean),4,'X')@Matrix.Translation(v(0,-36.5,0))        # leans forward about the hip
    up=lambda x,y,z:(lambda q:(q.x/S,q.z/S,-q.y/S))(LM@v(x,y,z))
    # legs: hip, knee, ankle
    if sit: legs=[[(s*3.9,hy,1),(s*4.6,hy-.6,17),(s*4.6,4,16.5)] for s in (-1,1)]
    elif pose=='walk': legs=[[(-3.7,36,0),(-3.8,20,6.5),(-3.6,4,8.5)],[(3.7,36,0),(3.8,19.6,-1.5),(3.7,5.2,-11)]]
    else: legs=[[(s*3.8,36,0),(s*4.2,19.8,.8),(s*4.6,4,-.2)] for s in (-1,1)]
    A=lambda s,e,w: [up(s*7.1,54.9,-.2),e,w]
    arms={'stand':[A(s,up(s*10.4,45,-.6),up(s*10.2,35.4,2.6)) for s in (-1,1)],'walk':[A(-1,up(-10,45.6,-4.5),up(-9.4,37.6,1)),A(1,up(10,45.4,3),up(9,38.8,9))],
     'tablet':[A(-1,up(-9.6,45.2,1),up(-3.6,45.4,9.4)),A(1,up(9.6,45.2,1),up(3,47.6,9.8))],'talk':[A(-1,up(-10.2,45.2,-.4),up(-9.8,36,3)),A(1,up(10.8,46.4,2),up(9.6,51.4,10.4))],
     'point':[A(-1,up(-10.2,45.2,-.4),up(-9.6,36,3)),A(1,up(12,51.6,6.4),up(12.6,58,14.4))],'cup':[A(-1,up(-10.2,45.2,-.4),up(-9.8,36,3)),A(1,up(9.8,45.4,1.4),up(6.4,49.8,9))],
     'sit':[A(s,up(s*9.8,46,1.2),up(s*6.8,40.6,9.4)) for s in (-1,1)],'sit_type':[A(s,up(s*9.8,46.4,4),up(s*5.4,43.8,12.6)) for s in (-1,1)],'sit_eat':[A(s,up(s*9.8,46.6,4),up(s*4.8,46,12.4)) for s in (-1,1)],
     'bend':[A(-1,up(-9.4,46,6),up(-5.4,45,14)),A(1,up(9.6,47,7),up(5.6,48,15))]}[pose]
    P_=[]; R=(2.65,2.1,1.75)
    b=bmesh.new(); _loft(b,[(36.4+a,w,d,z) for a,w,d,z in ((-3.4,6.7,4.6,-.4),(0,6.9,4.9,-.4),(5,6.1,4.3,0),(9.6,6.5,4.6,.2),(15,7.4,5,.3),(18.4,7.7,4.5,0),(20.6,6.4,3.7,-.3),(22.6,3.1,2.6,-.4))],LM)
    for a in arms:
        if sleeve=='long': _limb(b,a,R)
        else: m=tuple(p+(q-p)*.72 for p,q in zip(a[0],a[1])); _limb(b,[a[0],m],(2.75,2.6))
    P_.append(('shirt',_grow(b,'p_shirt')))
    b=bmesh.new(); _loft(b,[(37.6+a,w,d,z) for a,w,d,z in ((-5.6,6.6,4.8,-.5),(-1,6.9,5.05,-.5),(3.2,6.35,4.6,-.1))],LM)
    for l in legs: _limb(b,l,(3.9,2.75,2.2))
    P_.append(('pants',_grow(b,'p_pants')))
    b=bmesh.new(); _limb(b,[up(0,57.4,-.5),up(0,61.4,.2)],(2.35,2.2)); HM=LM.to_3x3().to_4x4(); c=up(0,65.2,.7); _ball(b,c,(3.05,4.35,3.7),HM); _ball(b,up(0,62.6,1.7),(2.2,2.1,2.4),HM); _ball(b,up(0,64.7,4.35),(.5,.8,.75),HM); [_ball(b,up(s*3.05,64.9,.4),(.45,.95,.65),HM) for s in (-1,1)]
    for a in arms:
        e,w=Vector(a[1]),Vector(a[2]); u=(w-e).normalized(); h=w+u*2.6; _limb(b,[tuple(w-u*.6),tuple(w+u*1.6)],(1.25,1.3)); _ball(b,tuple(h),(1.25,1.6,1.7)); _limb(b,[tuple(h),tuple(h+u*2)],(1.1,.85))
        if sleeve!='long': m=tuple(p+(q-p)*.62 for p,q in zip(a[0],a[1])); _limb(b,[m,a[1],a[2]],(2.05,1.8,1.3))
    P_.append(('skin',_grow(b,'p_skin',.3,3)))
    if hair!='bald':
        b=bmesh.new(); _ball(b,up(0,66.25,-.25),(3.4,4.0,3.95),HM); _ball(b,up(0,64.6,-1.5),(3.3,3.5,2.9),HM)
        if hair=='long': _ball(b,up(0,61.4,-1.9),(3.7,5.2,2.3),HM)
        if hair=='bun': _ball(b,up(0,68.4,-3.6),(1.8,1.8,1.8),HM)
        me=_grow(b,'p_hair',.3,4); q=bmesh.new(); q.from_mesh(me); I=LM.inverted()            # the face stays free
        rm=[f for f in q.faces if (lambda p:p.y/-S>1.15+max(0,(p.z/S-66.6)*1.35) and p.z/S<69.2)(I@f.calc_center_median())]; bmesh.ops.delete(q,geom=rm,context='FACES'); q.to_mesh(me); q.free(); P_.append(('hair',me))
    b=bmesh.new()
    for l in legs:
        x,y,z=l[2]; d=(l[2][2]-l[1][2]); t=0 if y<4.6 else .5; _limb(b,[(x,1.5+t*2,z-1.3),(x*1.04,1.35+t*.6,z+5.4)],(1.75,1.55)); _ball(b,(x,2.6+t*2,z-.4),(1.8,1.9,2.2))
    me=_grow(b,'p_shoe',.35,3)
    for q in me.vertices: q.co.z=max(q.co.z,0.0)
    P_.append(('shoe',me))
    if vest:
        b=bmesh.new(); _loft(b,[(36.4+a,w,d,z) for a,w,d,z in ((-1.6,7.35,5.3,-.4),(5,6.7,4.9,0),(9.6,7,5.1,.2),(15,7.9,5.45,.3),(18.8,7.9,4.9,0),(21,6.3,3.9,-.3))],LM); P_.append(('vest',_grow(b,'p_vest')))
        for a,w,d in ((4,7,5.2),(11,7.45,5.5)): b=bmesh.new(); _loft(b,[(36.4+a,w,d,.05),(36.4+a+2,w+.12,d+.1,.1)],LM); m_=bpy.data.meshes.new('p_strip'); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(m_); b.free(); P_.append(('strip',m_))
        b=bmesh.new(); _ball(b,up(0,67.6,.2),(4.3,3.7,4.9),HM); me=_grow(b,'p_helm',.3,2); q=bmesh.new(); q.from_mesh(me); I=LM.inverted(); bmesh.ops.delete(q,geom=[f for f in q.faces if (I@f.calc_center_median()).z/S<67.2],context='FACES'); c=up(0,67.3,1.1); _ball(q,c,(4.7,.35,6),HM); q.to_mesh(me); q.free(); P_.append(('helm',me))
    PMESH[key]=P_; return P_
PCOL=None; PN=0
def person(x,y,z,rot=0,pose='stand',look=None,hair=None,sleeve=None,vest=False,k=None,shirt=None):
    """rot: 0 looks to the viewer, 90 to the right, 180 away. look: number that picks skin, hair and clothes"""
    global PN; PN+=1; i=look if look is not None else PN*7+3
    if args.get('people','1')=='0': return
    hair=hair or ('short','long','short','bun','short','long','bald','short')[i%8]; sleeve=sleeve or ('long','short','long')[i%3]; k=k or (.96,1.0,1.04,.93,1.02)[i%5]
    col=dict(shirt=shirt or SHIRT[i%len(SHIRT)],pants=PANTS[(i*3+1)%len(PANTS)],skin=SKIN[(i*5+2)%len(SKIN)],hair=HAIR[(i*3)%len(HAIR)],shoe='#26272b',vest='#d9e021',strip='#dfe4e6',helm='#f4f5f5')
    for w,me in figure(pose,hair,sleeve,vest):
        if not me.materials: me.materials.append(None)
        o=bpy.data.objects.new('person_'+w,me); m=mat('p'+w+col[w],col[w],{'skin':.55,'hair':.6,'shoe':.4,'helm':.3}.get(w,.85),emit=.25 if w=='vest' else 0); o.material_slots[0].link='OBJECT'; o.material_slots[0].material=m; o.location=v(x,y,z); o.rotation_euler=(0,0,rad(rot)); o.scale=(k,k,k); sc.collection.objects.link(o)

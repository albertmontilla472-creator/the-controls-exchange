# Small modeling kit: units are pixels of the finished 360-wide picture; x right, y up, z toward the viewer.
import bpy, bmesh, math, json, random
from mathutils import Vector, Matrix
S=.1; HERE=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/'
META=json.load(open(HERE+'tex/meta.json'))
def v(x,y,z): return Vector((x*S,-z*S,y*S))
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [(q/12.92 if q<=.04045 else ((q+.055)/1.055)**2.4) for q in c]+[1]
MATS={}
def mat(name,color=None,rough=.5,metal=0,bump=0,bscale=60,coat=0,trans=0,alpha=1,ior=1.45,emit=0):
    if name in MATS: return MATS[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; b=next(x for x in n.nodes if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=lin(color); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['IOR'].default_value=ior
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Transmission Weight'].default_value=trans; b.inputs['Alpha'].default_value=alpha
    if emit: b.inputs['Emission Color'].default_value=lin(color); b.inputs['Emission Strength'].default_value=emit
    if bump:
        t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=bscale; t.inputs['Detail'].default_value=2
        k=n.nodes.new('ShaderNodeBump'); k.inputs['Strength'].default_value=bump; k.inputs['Distance'].default_value=.01
        n.links.new(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0],k.inputs['Height']); n.links.new(k.outputs['Normal'],b.inputs['Normal'])
    MATS[name]=m; return m
def image_mat(name,rough=.45):
    k='img_'+name
    if k in MATS: return MATS[k]
    m=bpy.data.materials.new(k); m.use_nodes=True; n=m.node_tree; b=next(x for x in n.nodes if x.type=='BSDF_PRINCIPLED')
    t=n.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(HERE+'tex/'+name+'.png'); t.interpolation='Cubic'; t.extension='EXTEND'
    n.links.new(t.outputs['Color'],b.inputs['Base Color']); n.links.new(t.outputs['Alpha'],b.inputs['Alpha']); b.inputs['Roughness'].default_value=rough
    MATS[k]=m; return m
ROOT=None; JIT=.007
def link(o,parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent or ROOT: o.parent=parent or ROOT
    return o
class Part:
    """Collects simple solids into one mesh, so a repeated part is stored once."""
    def __init__(s,name): s.bm=bmesh.new(); s.name=name; s.mats=[]; s.me=None
    def mi(s,m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def _finish(s,geom,m,smooth=False):
        i=s.mi(m)
        for f in geom: f.material_index=i; f.smooth=smooth
    count=0
    def box(s,x0,y0,z0,x1,y1,z1,m,bev=.35,seg=2):
        Part.count+=1; e=JIT*(.12+Part.count*.61803%1); x0,x1=min(x0,x1)-e,max(x0,x1)+e; y0,y1=min(y0,y1)-e,max(y0,y1)+e; z0,z1=min(z0,z1)-e,max(z0,z1)+e   # never two faces in exactly the same plane: they would turn black
        old=set(s.bm.faces); r=bmesh.ops.create_cube(s.bm,size=1)
        for q in r['verts']: q.co=v((x0+x1)/2+q.co.x*(x1-x0),(y0+y1)/2+q.co.z*(y1-y0),(z0+z1)/2-q.co.y*(z1-z0))
        lim=.45*min(abs(x1-x0),abs(y1-y0),abs(z1-z0)); bev=min(bev,lim)
        if bev>.006: bmesh.ops.bevel(s.bm,geom=list({e for q in r['verts'] for e in q.link_edges}),offset=bev*S,segments=seg,affect='EDGES',profile=.5)
        s._finish([f for f in s.bm.faces if f not in old],m); return s
    def cyl(s,x,y,z0,z1,r,m,axis='z',seg=20,r2=None,smooth=True):
        old=set(s.bm.faces); q=bmesh.ops.create_cone(s.bm,cap_ends=True,segments=seg,radius1=r*S,radius2=(r if r2 is None else r2)*S,depth=(z1-z0)*S)
        if axis=='z': M=Matrix.Translation(v(x,y,(z0+z1)/2))@Matrix.Rotation(math.pi/2,4,'X')
        elif axis=='y': M=Matrix.Translation(v(x,(z0+z1)/2,y))        # y is the depth then
        else: M=Matrix.Translation(v((z0+z1)/2,x,y))@Matrix.Rotation(math.pi/2,4,'Y')
        bmesh.ops.transform(s.bm,matrix=M,verts=q['verts'])
        new=[f for f in s.bm.faces if f not in old]; s._finish(new,m)
        if smooth:
            for f in new:
                if len(f.verts)==4: f.smooth=True
        return s
    def profile(s,pts,x0,x1,m,bev=.35):
        """pts: list of (y,z), extruded along x"""
        old=set(s.bm.faces); a=[s.bm.verts.new(v(x0,y,z)) for y,z in pts]; f=s.bm.faces.new(a); r=bmesh.ops.extrude_face_region(s.bm,geom=[f]); vs=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]
        bmesh.ops.translate(s.bm,verts=vs,vec=(v(x1,0,0)-v(x0,0,0))); allv=a+vs
        bmesh.ops.recalc_face_normals(s.bm,faces=[f for f in s.bm.faces if f not in old])
        if bev: bmesh.ops.bevel(s.bm,geom=list({e for q in allv if q.is_valid for e in q.link_edges}),offset=bev*S,segments=2,affect='EDGES',profile=.5)
        s._finish([f for f in s.bm.faces if f not in old],m); return s
    def done(s,x=0,y=0,z=0,parent=None,rot=None):
        if s.me is None:
            s.me=bpy.data.meshes.new(s.name); s.bm.to_mesh(s.me); s.bm.free()
            for m in s.mats: s.me.materials.append(m)
        o=bpy.data.objects.new(s.name,s.me); o.location=v(x,y,z)
        if rot: o.rotation_euler=rot
        return link(o,parent)
def decal(name,x,y,z,w=None,parent=None,rough=.45):
    """Printed face: x,y is the lower left corner"""
    W,H=META[name]; w=w or W; h=H*w/W; me=bpy.data.meshes.new('d_'+name); me.from_pydata([v(x,y,z),v(x+w,y,z),v(x+w,y+h,z),v(x,y+h,z)],[],[(0,1,2,3)])
    uv=me.uv_layers.new(); 
    for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=c
    me.materials.append(image_mat(name,rough)); return link(bpy.data.objects.new('d_'+name,me),parent)
CURVES={}
def wire(pts,m,r=.72,parent=None,key=''):
    """A wire through the given points, with natural bends"""
    k=(m.name,round(r,2),key)
    if k not in CURVES:
        c=bpy.data.curves.new('w_'+m.name+key,'CURVE'); c.dimensions='3D'; c.bevel_depth=r*S; c.bevel_resolution=4; c.resolution_u=10; c.materials.append(m); c.use_fill_caps=True; CURVES[k]=c; link(bpy.data.objects.new('w_'+m.name+key,c),parent)
    sp=CURVES[k].splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for b,p in zip(sp.bezier_points,pts): b.co=v(*p); b.handle_left_type=b.handle_right_type='AUTO'
    return sp

# Small icons as real objects: every icon is a function of t (0..1) that starts and ends at rest. Own designs.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import kit; from kit import *
from bpy_extras.object_utils import world_to_camera_view as wcv
import numpy as np
args=dict(a.split('=') for a in sys.argv[1:]); sc=bpy.context.scene; pi=math.pi; tau=math.tau
def m(c,k='p'):
    """Material by color: p plastic, g glossy, s metal, e lit, c clear, q matte"""
    n=c+k
    return mat(n,c,**{'p':dict(rough=.42),'g':dict(rough=.22,coat=.4),'s':dict(rough=.34,metal=.75),'e':dict(rough=.4,emit=1.5),'c':dict(rough=.08,trans=.55),'q':dict(rough=.85)}[k])
def swing(t,n=1): return math.sin(t*pi*n)                    # there and back
def ease(t): t=max(0,min(1,t)); return t*t*(3-2*t)
def pulse(t,a,b): return 1 if a<=t<b else 0
def there(t,a=.38,b=.62): return ease(t/a) if t<a else 1 if t<b else 1-ease((t-b)/(1-b))
class G:
    """A group of solids that can be turned and moved as one"""
    def __init__(s,at=(0,0,0),rx=0,ry=0,rz=0,k=1,parent=None):
        s.e=bpy.data.objects.new('g',None); link(s.e,parent.e if parent else None); s.e.location=v(*at); s.e.rotation_euler=(math.radians(rx),-math.radians(rz),math.radians(ry)); s.e.scale=(k,k,k); s.P=Part('p')
    def box(s,x0,y0,z0,x1,y1,z1,c,b=1.2,seg=2): s.P.box(x0,y0,z0,x1,y1,z1,c if not isinstance(c,str) else m(c),b,seg); return s
    def cyl(s,x,y,z0,z1,r,c,axis='z',seg=36,r2=None,smooth=True): s.P.cyl(x,y,z0,z1,r,c if not isinstance(c,str) else m(c),axis,seg,r2,smooth); return s
    def ball(s,x,y,z,r,c,sx=1,sy=1,sz=1):
        P=s.P; old=set(P.bm.faces); q=bmesh.ops.create_uvsphere(P.bm,u_segments=32,v_segments=20,radius=1); bmesh.ops.transform(P.bm,matrix=Matrix.Translation(v(x,y,z))@Matrix.Diagonal((r*S*sx,r*S*sz,r*S*sy,1)),verts=q['verts']); P._finish([f for f in P.bm.faces if f not in old],c if not isinstance(c,str) else m(c),True); return s
    def slab(s,pts,z0,z1,c,b=.8):
        """A flat shape: outline in x,y with a thickness in z"""
        P=s.P; old=set(P.bm.faces); a=[P.bm.verts.new(v(x,y,z1)) for x,y in pts]; f=P.bm.faces.new(a); r=bmesh.ops.extrude_face_region(P.bm,geom=[f]); vs=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]; bmesh.ops.translate(P.bm,verts=vs,vec=v(0,0,z0)-v(0,0,z1)); new=[f for f in P.bm.faces if f not in old]; bmesh.ops.recalc_face_normals(P.bm,faces=new)
        if b: bmesh.ops.bevel(P.bm,geom=list({e for q in a+vs if q.is_valid for e in q.link_edges}),offset=b*S,segments=2,affect='EDGES',profile=.5)
        P._finish([f for f in P.bm.faces if f not in old],c if not isinstance(c,str) else m(c)); return s
    def ring(s,x,y,z,R,r,c,a0=0,a1=360,axis='z',n=48):
        """A round bar bent to an arc"""
        P=s.P; full=abs(a1-a0)>=360; k=14; rows=[]; n=max(6,int(n*abs(a1-a0)/360)); f=[]
        for i in range(n if full else n+1):
            a=math.radians(a0+(a1-a0)*i/n); row=[]
            for j in range(k):
                b=j*tau/k; q=R+r*math.cos(b); h=r*math.sin(b); p={'z':(x+q*math.cos(a),y+q*math.sin(a),z+h),'y':(x+q*math.cos(a),y+h,z+q*math.sin(a)),'x':(x+h,y+q*math.cos(a),z+q*math.sin(a))}[axis]; row.append(P.bm.verts.new(v(*p)))
            rows.append(row)
        for i in range(n if full else n): A,B=rows[i],rows[(i+1)%len(rows)]; f+=[P.bm.faces.new((A[j],A[(j+1)%k],B[(j+1)%k],B[j])) for j in range(k)]
        if not full: f+=[P.bm.faces.new(rows[0]),P.bm.faces.new(rows[-1])]
        bmesh.ops.recalc_face_normals(P.bm,faces=f); P._finish(f,c if not isinstance(c,str) else m(c),True); return s
    def lathe(s,x,z,pts,c,y0=0,seg=40):
        """Turned around the upright line at x,z: pts are (radius, height)"""
        P=s.P; R=[[P.bm.verts.new(v(x+r*math.cos(i*tau/seg),y0+h,z+r*math.sin(i*tau/seg))) for i in range(seg)] for r,h in pts]; f=[P.bm.faces.new((a[i],a[(i+1)%seg],b[(i+1)%seg],b[i])) for a,b in zip(R,R[1:]) for i in range(seg)]; bmesh.ops.recalc_face_normals(P.bm,faces=f); P._finish(f,c if not isinstance(c,str) else m(c),True); return s
    def text(s,q,x,y,z,size,c,depth=1.2):
        c_=bpy.data.curves.new('t','FONT'); c_.body=q; c_.size=size*S; c_.extrude=depth*S; c_.offset=.012*size*S; c_.align_x='CENTER'; c_.align_y='CENTER'; c_.materials.append(c if not isinstance(c,str) else m(c)); o=bpy.data.objects.new('t',c_); link(o,s.e); o.location=v(x,y,z); o.rotation_euler=(pi/2,0,0); return s
    def end(s): s.P.done(0,0,0,s.e); return s
def cord(pts,c,r=2.4,parent=None): wire(pts,c if not isinstance(c,str) else m(c),r,parent.e if parent else None,key=str(len(bpy.data.objects)))
def gearwheel(g,r,n,z0,z1,c,hub,rim=.72,tooth=.2):
    pts=[]
    for i in range(n):
        for u,h in ((0,0),(.12,0),(.26,1),(.5,1),(.64,0)): a=(i+u)*tau/n; q=r*(1-tooth if not h else 1); pts.append((q*math.cos(a),q*math.sin(a)))
    P=g.P; f=[]; ri=r*(1-tooth)*rim; ang=[math.atan2(y,x) for x,y in pts]; L=len(pts); A=[P.bm.verts.new(v(x,y,z0)) for x,y in pts]; B=[P.bm.verts.new(v(x,y,z1)) for x,y in pts]; Cc=[P.bm.verts.new(v(ri*math.cos(a),ri*math.sin(a),z0)) for a in ang]; E=[P.bm.verts.new(v(ri*math.cos(a),ri*math.sin(a),z1)) for a in ang]
    for i in range(L): j=(i+1)%L; f+=[P.bm.faces.new((A[i],A[j],B[j],B[i])),P.bm.faces.new((B[i],B[j],E[j],E[i])),P.bm.faces.new((A[i],Cc[i],Cc[j],A[j])),P.bm.faces.new((Cc[i],E[i],E[j],Cc[j]))]
    bmesh.ops.recalc_face_normals(P.bm,faces=f); P._finish(f,c); zc=(z0+z1)/2; th=(z1-z0)*.28; g.cyl(0,0,zc-th,zc+th,ri+.3,c,seg=48); g.cyl(0,0,z0,z1+1.5,r*.34,c,seg=36); g.cyl(0,0,z1+1,z1+4,r*.2,hub,seg=30)
    for i in range(5): a=(i+.5)*tau/5; g.cyl(r*.5*math.cos(a),r*.5*math.sin(a),zc+th-.2,zc+th+.3,r*.105,m('#3b444b'),seg=20)
STEEL,GOLD,RED,BLUE,DARK,CASE,GREEN,LED,WHITE,ORANGE,PAPER,SKY,VIOLET,GRAY,COPPER='#aeb7bd','#f2b128','#dc3b2d','#2f7fd0','#38424a','#e3e8ea','#2f9a58','#3fe07a','#f6f8f9','#f08a2c','#fbfbf8','#8cc6f0','#7a55b8','#8b959c','#d0783a'
def lamp(on,c=LED,off='#5b6b62'): return m(c,'e') if on else m(off)
def lock(at,k=1,up=0):
    g=G(at,k=k); g.box(-17,-20,-7,17,8,7,m(GOLD,'g'),3,3); g.ring(0,8+up,0,10.5,3.1,m('#b9c2c8','s'),0,180); g.cyl(-10.5,0,4+min(up,2),9+up,3.1,m('#b9c2c8','s'),'y'); g.cyl(10.5,0,4+min(up,2) if up<4 else 8+up-3,9+up,3.1,m('#b9c2c8','s'),'y'); g.cyl(0,-4,6.5,8,3.6,'#4a3a14'); g.box(-1.4,-12,6.5,1.4,-5,8,'#4a3a14',.3); return g.end()
def tri(g,x,y,z0,z1,r,c,a=0,b=1.4): return g.slab([(x+r*math.cos(math.radians(a+q)),y+r*math.sin(math.radians(a+q))) for q in (0,120,240)],z0,z1,c,b)
def arrow(g,x,y,L,w,z0,z1,c,a=0,b=1):
    p=[(-L/2,-w/5),(0,-w/5),(0,-w/2),(L/2,0),(0,w/2),(0,w/5),(-L/2,w/5)]; ca,sa=math.cos(math.radians(a)),math.sin(math.radians(a)); return g.slab([(x+u*ca-q*sa,y+u*sa+q*ca) for u,q in p],z0,z1,c,b)
def tick(g,x,y,z,k,c): return g.slab([(x+k*a,y+k*b) for a,b in ((-1,.1),(-.6,.5),(-.25,.1),(.7,1.1),(1.05,.7),(-.25,-.75))],z,z+k*.35,c,.2)
def cloud(at,k=1,c='#f3f8fc'):
    g=G(at,k=k); M_=m(c); 
    for x,y,r in ((-20,-4,13),(0,6,19),(19,-3,14),(-6,-8,12),(8,-8,12)): g.ball(x,y,0,r,M_,sz=.72)
    return g.end()
def paper(g,w,h,z0=-2,z1=2,c=PAPER,cut=12): return g.slab([(-w,-h),(w,-h),(w,h-cut),(w-cut,h),(-w,h)],z0,z1,c,.6)
def window(g,w,h,bar=BLUE,body='#f4f8fb',z=5): g.box(-w,-h,-z,w,h,z,'#3b4a5c',3,3); g.box(-w+3,-h+3,z-.5,w-3,h-15,z+1,body,.6); g.box(-w+3,h-13,z-.5,w-3,h-3,z+1.4,bar,.6); return g
def fan(at,r,a,c='#3a4650',blade='#cfd9df',n=5,axis_yaw=0):
    g=G(at,rz=a,ry=axis_yaw)
    for i in range(n):
        q=i*tau/n; pts=[]
        for u,s_ in ((.24,-.25),(.95,-.42),(1,.1),(.9,.36),(.24,.2)): pts.append((r*u*math.cos(q+s_),r*u*math.sin(q+s_)))
        g.slab(pts,-1.2,1.6,blade,.5)
    g.cyl(0,0,-2,5,r*.27,RED,seg=28); return g.end()
def flame(at,k=1,wob=0):
    for s_,c,z in ((1,'#f0561f',0),(.66,'#fb9a25',3),(.36,'#ffe07a',6)):
        g=G((at[0],at[1],at[2]+z),k=k); pts=[]
        for u,h in ((-13,-14),(-17,-2),(-11,9),(-7,4),(-3,24),(6,12),(8,5),(13,9),(16,-3),(12,-14),(0,-19)): pts.append(((u*s_)+wob*2.2*(h+19)/40*s_,-19+(h+19)*s_*(1+.12*wob)))
        g.slab(pts,-4,4,m(c,'e' if s_<.5 else 'g'),1.6); g.end()
ICON={}
def icon(f): ICON[f.__name__.rstrip('_').replace('_','-')]=f; return f
def main():
    """what=name,name n=12 dir=seq px=112"""
    N=int(args.get('n',12)); W=int(args.get('px',112)); DIR=args.get('dir','seq'); os.makedirs(HERE+DIR,exist_ok=True)
    def keep(o): o['keep']=1; return o
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#eef2f6'); bg.inputs[1].default_value=.95
    def area(p,t,size,power,color='#ffffff'):
        l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; o=keep(bpy.data.objects.new('a',l)); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler()
    area((-150,220,190),(0,0,0),90,6200,'#fff6ea'); area((210,40,170),(0,0,0),120,2100,'#eaf3ff')
    c=bpy.data.cameras.new('c'); cam=keep(bpy.data.objects.new('c',c)); sc.collection.objects.link(cam); sc.camera=cam; c.type='ORTHO'; c.clip_end=400
    q=sc.render; q.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=int(args.get('spp',24)); sc.cycles.use_denoising=True; sc.cycles.max_bounces=4; q.film_transparent=True; q.resolution_x=q.resolution_y=W; q.image_settings.file_format='PNG'; q.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; q.threads_mode='FIXED'; q.threads=int(args.get('threads',1)); q.use_persistent_data=False
    def clear():
        for ob in list(bpy.data.objects):
            if not ob.get('keep'): bpy.data.objects.remove(ob)
        for me in list(bpy.data.meshes):
            if not me.users: bpy.data.meshes.remove(me)
        kit.CURVES.clear()
    for name in args['what'].split(','):
        f=ICON[name]; yaw,pitch=[math.radians(z) for z in getattr(f,'view',(28,20))]; d=600; cam.location=v(d*math.sin(yaw)*math.cos(pitch),d*math.sin(pitch),d*math.cos(yaw)*math.cos(pitch)); cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler(); c.ortho_scale=100*S; c.shift_x=c.shift_y=0; X=[]; Y=[]
        for t in getattr(f,'fit',(0,.25,.5,.75)):
            clear(); f(t); bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
            for ob in bpy.data.objects:
                if ob.get('keep') or ob.type not in ('MESH','CURVE','FONT'): continue
                o=ob.evaluated_get(dg); me=o.to_mesh(); 
                for p in me.vertices: u=wcv(sc,cam,o.matrix_world@p.co); X.append(u.x-.5); Y.append(u.y-.5)
                o.to_mesh_clear()
        x0,x1,y0,y1=min(X),max(X),min(Y),max(Y); e=max(x1-x0,y1-y0)/.9; c.ortho_scale=100*S*e; c.shift_x=(x0+x1)/2/e; c.shift_y=(y0+y1)/2/e
        for k in ([int(z) for z in args['frames'].split(',')] if 'frames' in args else range(N)):
            clear(); f(k/N); q.filepath=HERE+DIR+'/%s-%02d.png'%(name,k); bpy.ops.render.render(write_still=True)
        print('DONE',name,flush=True)

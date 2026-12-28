# export.py <folder> <script> <name> [args]: builds a trainer model and saves its geometry to blend/<name>.blend, with a list of the objects and their sizes in the model's own units
import sys,os,json
D,F,N=sys.argv[1:4]; rest=sys.argv[4:]; T=os.path.dirname(os.path.abspath(__file__))+'/'; os.chdir(T+'src/'+D); p=os.path.abspath(F); t=open(p,encoding='utf-8').read()
i=t.rindex('bpy.ops.render.render(write_still=True)'); t=t[:i]+'_save()'+t[i+len('bpy.ops.render.render(write_still=True)'):]
t=t.replace('fittings.setup(closed=CLOSED','fittings.setup(closed=True')   # no windows in the pipes, the covers stay as asked
sys.argv=[p]+rest+['px=400','spp=1']; sys.path.insert(0,os.path.dirname(p))
def _save():
    import bpy; from mathutils import Vector
    bpy.context.view_layer.update(); L=[]
    for o in bpy.data.objects:
        if o.type not in('MESH','CURVE'): continue
        q=[o.matrix_world@Vector(c) for c in o.bound_box]; f=lambda a,s=1:(min(s*v[a] for v in q)*10,max(s*v[a] for v in q)*10); x,y,z=f(0),f(2),f(1,-1); L.append([o.name,[round(k,1) for k in (x[0],y[0],z[0],x[1],y[1],z[1])],o.parent.name if o.parent else ''])
    json.dump(L,open(T+'blend/'+N+'.json','w'))
    for o in [q for q in bpy.data.objects if q.type in('LIGHT','CAMERA')]: bpy.data.objects.remove(o)
    for o in bpy.data.objects: o['src']=o.name
    bpy.ops.wm.save_as_mainfile(filepath=T+'blend/'+N+'.blend',relative_remap=False,compress=True); print('SAVED',N,len(L)); sys.stdout.flush(); os._exit(0)
exec(compile(t,p,'exec'),{'__name__':'__main__','__file__':p,'_save':_save,'__builtins__':__builtins__})

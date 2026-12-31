# What can be clicked: every machine is found by the box it stands in, and gets a number for the picture of outlines (mask=1)
ST=('sl','bk','cm','cl','pt','bw','ow','fc','gf','lp','gr','fd','ro','pw','lv','lv2','grd','sgn','door','winb','picf','tvs','wbd','tst','exs','eld','rls','pit','can','person','desk','chair','seat','table','sofa','plant','cab','bsh','rec','scr2','pdl','cnt','a','sun','gravel','ktc','frg','prn','stl','crt','bins','bch','pad','lag','elb','tee','pipe','chs')
Q=1e4; Y=lambda n,a: F[n]+a
MARKS=[ # name, box (x0,y0,z0,x1,y1,z1) the middle of a part must be in, names left out
 ('tower',(500,PH+1,-20,800,PH+260,200),()),('rtu',(20,ROOF+1,40,320,ROOF+110,200),()),('boilers',(840,ROOF,30,1062,ROOF+96,176),('hx',)),('hotpumps',(560,ROOF,30,742,ROOF+66,176),('ms','emt','bas','tank')),('exhaust',(320,ROOF+1,-170,360,ROOF+60,-130),()),('lift',(1080,PH-62,0,1176,PH-16,176),()),
 ('ducts',(60,Y(8,96),40,1066,ROOF-10,176),('drm_',)),
 ('fc7a',(200,FC(7)+100,60,300,FC(7)+130,176),('mainx',)),('fc7b',(560,FC(7)+100,100,704,FC(7)+134,176),()),('fc7c',(1028,F[7],ZB-2,1064,FC(7)+100,80),()),('erv7',(20,FC(7)+109,130,156,FC(7)+152,178),('erod',)),('dps',(1046,FC(7)+108,140,1064,FC(7)+124,160),()),
 ('fc6a',(56,F[6],ZB-2,130,FC(6)+100,60),()),('fc6b',(200,FC(6)+100,100,342,FC(6)+134,176),()),('fc6c',(610,FC(6)+100,84,716,FC(6)+130,176),()),('fc6d',(860,FC(6)+100,84,966,FC(6)+130,176),()),('erv6',(20,FC(6)+109,130,156,FC(6)+152,178),('erod',)),
 ('ahu2',(-20,F[3]+2,86,330,F[3]+93,179),('emt','jb','cou','cc','mc','clip','strap')),('ahu1',(-20,F[2]+2,86,330,F[2]+93,179),('emt','jb','cou','cc','mc','clip','strap')),
 ('vav2a',(540,F[2]+106,120,760,F[2]+142,179),()),('vav2b',(830,F[2]+106,120,1050,F[2]+142,179),()),('vav3a',(540,F[3]+106,120,760,F[3]+142,179),()),('vav3b',(830,F[3]+106,120,1050,F[3]+142,179),()),
 ('fc1a',(160,FC(1)+100,100,298,FC(1)+134,176),()),('erv1',(20,FC(1)+109,130,156,FC(1)+152,178),('erod',)),('fc1b',(560,FC(1)+100,100,698,FC(1)+134,176),()),('bus',(540,F[1]+33,36,624,F[1]+90,90),()),('io',(666,F[1]+33,36,746,F[1]+90,90),()),('racks',(800,F[1],36,892,F[1]+90,90),()),('bas',(894,F[1]+34,36,924,F[1]+80,56),()),('split',(914,F[1]+80,30,966,F[1]+104,60),()),('outdoor',(1206,-2,50,1300,60,100),()),
 ('meter',(476,-150,100,508,-118,150),()),('chiller',(536,B+1,20,762,B+96,130),('lkd','rxf')),('chwpumps',(770,B+1,20,1050,B+88,130),('rxf',)),('cwpumps',(20,B+1,20,320,B+88,130),('alm',)),('drives1',(70,B+40,-2,330 if 0 else 240,B+96,14),()),('drives2',(830,B+40,-2,1000,B+96,14),()),('panel',(318,B+40,-2,366,B+100,12),()),('bypass',(526,-120,96,546,-84,130),()),('airsep',(708,-90,96,740,-36,130),()),('tank',(1100,B,20,1136,B+84,60),()),('booster',(374,B+1,20,474,B+60,70),()),('leak',(492,B+10,-2,506,B+26,8),()),
]
# Parts of a machine, to click after zooming in (mask=2). The names are the ones of the machine with a letter behind the dot
def _ahu(n,*r): dx,dy,dz=27,F[n]+9.5,ZF-84.4; return tuple(v for a,b in zip((r[:3],r[3:]),(0,1)) for v in (dx+.42*a[0],dy+.42*a[1],dz+.42*a[2]))
def _fcv(u,n,x0,x1): return [(u+'.v2',(x0,FC(n)+PY['chwr']-2.2,ZF-20,x1,FC(n)+PY['chwr']+2.4,ZF),None),(u+'.v3',(x0,FC(n)+PY['hwr']-4.4,ZF-20,x1,FC(n)+PY['hwr']+2.4,ZF),None)]
def parts():
    r=[]
    for n,u in ((2,'ahu1'),(3,'ahu2')):
        r+=[(u+'.v3',_ahu(n,155,160,160,186,192,195),('act','bb2','cb','bv','f_act')),(u+'.v2',_ahu(n,228,160,160,256,200,195),('act','bb2','cb','bv','f_act')),(u+'.vfd',_ahu(n,580,30,120,620,96,150),('vfd','f_vfd'))]
    r+=[('ahu1.fan',_ahu(2,340,2,20,534,160,140),('fan','wheel','motor','belt','spk','rim','shaft','inlet','fframe','fbase','w_galv2flg','bearing','brace')),('ahu1.frz',_ahu(2,180,165,108,200,192,126),('fbox','f_frz')),('ahu1.flt',_ahu(2,100,0,0,126,168,150),('flt','rack')),('ahu1.heat',_ahu(2,166,0,0,194,168,150),('coilh','hdr','ubh')),('ahu1.cool',_ahu(2,232,0,0,275,168,150),('coilc','hdr','ubc','pan')),('ahu1.smk',_ahu(2,648,110,110,676,150,126),('smk','f_smk'))]
    r+=_fcv('fc6b',6,288,342)+_fcv('fc6c',6,650,716)+_fcv('fc6d',6,900,966)+_fcv('fc7a',7,240,304)+_fcv('fc7b',7,650,704)+_fcv('fc1a',1,236,300)+_fcv('fc1b',1,636,700)
    for n in (7,6,1):                                      # the ventilators: places of the trainer model
        s=ERVS; E=lambda a0,b0,c0,a1,b1,c1: (ERVX+a0*s,FC(n)+CLG+3.2+(b0-10)*s,ZF-10-48*s+c0*s,ERVX+a1*s,FC(n)+CLG+3.2+(b1-10)*s,ZF-10-48*s+c1*s); u=f'erv{n}'
        r+=[(u+'.wheel',E(54,10,0,68,66,50),('wheel','cas','seal','hubb','belt','gm','prox','pbr')),(u+'.filter',E(20,10,0,28,40,50),('fil','rack')),(u+'.supply',E(86,10,0,122,40,52),('scroll','inlet','fmotor','fanw')),(u+'.exhaust',E(2,38,0,40,66,52),('scroll','inlet','fmotor','fanw')),(u+'.damper',E(5,10,0,16,40,54),('oadb','oadf','act')),(u+'.control',(136,FC(n)+CLG+3,140,158,FC(n)+CLG+34,178),('enc','sub','tr','dw','vfd','disc','f_ctl','f_drive','f_disc'))]
    return r
RISER=dict(chws='cooling',chwr='cooling',hws='heating',hwr='heating',cws='condenser',cwr='condenser')
def masks():
    """Every machine in its own flat color, everything else black, no smoothing of edges"""
    bpy.context.view_layer.update(); count={}
    second=args.get('mask')=='2'; LIST=[(a,b,k) for a,b,k in parts()] if second else MARKS
    m=bpy.data.materials.new('mask'); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); o=n.nodes.new('ShaderNodeOutputMaterial'); e=n.nodes.new('ShaderNodeEmission'); i=n.nodes.new('ShaderNodeObjectInfo'); n.links.new(i.outputs['Color'],e.inputs['Color']); n.links.new(e.outputs[0],o.inputs['Surface'])
    for q in sc.objects:
        if q.type not in('MESH','CURVE'): continue
        bb=[q.matrix_world@Vector(c) for c in q.bound_box]; lo=[min(c[i_] for c in bb)/S for i_ in range(3)]; hi=[max(c[i_] for c in bb)/S for i_ in range(3)]; x,y,z=(lo[0]+hi[0])/2,(lo[2]+hi[2])/2,-(lo[1]+hi[1])/2; k=q.name.split('.')[0]; q.color=(0,0,0,1)
        if k in ST and not second: continue
        for j,(a,b,no) in enumerate(LIST):
            if b[0]<=x<=b[3] and b[1]<=y<=b[4] and b[2]<=z<=b[5] and ((k in no if no else k=='zv') if second else k not in no) and hi[0]-lo[0]<(b[3]-b[0])*1.25: q.color=((j+1)*4/255,0,0,1); count[a]=count.get(a,0)+1; break
    print('MARKED',count,'missing',[a for a,b,no in LIST if a not in count]); bpy.context.view_layer.material_override=m
    for l in [q for q in sc.objects if q.type=='LIGHT']: l.hide_render=True
    bg.inputs[1].default_value=0; sc.cycles.samples=1; sc.cycles.use_denoising=False; sc.cycles.pixel_filter_type='BOX'; sc.cycles.filter_width=.01; sc.view_settings.view_transform='Raw'; sc.cycles.max_bounces=0; r.image_settings.color_mode='RGB'
    json.dump(dict(plane=[X0,Y0,X1,Y1],marks=[a for a,b,no in LIST],flow=[(k,[[round(c,1) for c in plane(*p)] for p in pts],round(w,2)) for k,pts,w in FLOW]),open(OUT+'.json','w'))

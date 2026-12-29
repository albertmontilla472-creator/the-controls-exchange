# pack.py <frames dir> <out dir>: finishes the frames and packs them.
#   nav-icons.webp       every icon at rest, 11 in a row, 64 x 64 each with two empty pixels around it (68 x 68)
#   nav-icons-<n>.webp   the twelve steps of twenty icons: one column per icon, one row per step
# The order is the address of an icon (order.json), so only ever add at the end.
import sys,os,json; from PIL import Image; from finish import one
src,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True); C,D,COL,PER,N=64,68,11,20,12
ORDER='''host platform station home config services drivers program bas simulator files folder folder-up folder-back folder-forward document video query collection route
news release calendar software bookmark notes info controller points wall-module lineup graphics fan-coil plc alarm history schedule security analytics backup
protocol-communications wiring sequence network project lab scene3d prog-wires prog-braces prog-blocks prog-gate prog-states prog-loop prog-terminal irm-sim qx-sim ebo kitcontrol snap cct-sim
gfx-sim ppcl-sim palette theme wire-drawing wire-power wire-relay wire-sensor wire-actuator wire-ground wire-bus wire-meter seq-zone seq-ahu seq-econ seq-reset seq-chiller seq-boiler seq-schedule seq-library
seq-trend net-ip net-hub net-wall net-cert net-login net-remote net-server net-tester prj-plans prj-tag prj-calc prj-gantt prj-check prj-tools prj-beacon prj-meter prj-cap lab-board lab-switch
lab-crimp lab-gate cloud-suite cloud-portal cloud-data cloud-recover cloud-remote badge container field-calc bas-words trend-patterns wiring-diagrams points-list troubleshooting brand-translator command-rack sequence-reader rooftop-unit'''.split()
assert len(set(ORDER))==len(ORDER); json.dump(ORDER,open(out+'/order.json','w')); have=lambda n: os.path.exists(f'{src}/{n}-{N-1:02d}.png'); miss=[n for n in ORDER if not have(n)]; print(len(ORDER),'icons, missing',miss)
rest=Image.new('RGBA',(COL*D,-(-len(ORDER)//COL)*D)); size=0
for s in range(-(-len(ORDER)//PER)):
    sheet=Image.new('RGBA',(PER*D,N*D))
    for i,n in enumerate(ORDER[s*PER:(s+1)*PER]):
        if not have(n): continue
        for k in range(N):
            im=one(f'{src}/{n}-{k:02d}.png',C); sheet.paste(im,(i*D+2,k*D+2))
            if k==0: q=s*PER+i; rest.paste(im,(q%COL*D+2,q//COL*D+2))
    p=f'{out}/nav-icons-{s+1}.webp'; sheet.save(p,quality=66,alpha_quality=70,method=6); print(p,os.path.getsize(p)//1024,'KB')
p=out+'/nav-icons.webp'; rest.save(p,quality=84,alpha_quality=90,method=6); print(p,os.path.getsize(p)//1024,'KB',rest.size); rest.save(out+'/rest.png')

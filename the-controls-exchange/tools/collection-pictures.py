# The pictures at the top of the collection pages (edition 6.40): cuts from our own 3D trainers, 720 x 450, transparent where the trainer is.
#   python the-controls-exchange/tools/collection-pictures.py            all pictures into icons/, then update icons.mjs and icons-manifest.json
# Choose parts without a blank screen: the screens of the trainers are drawn by the page, so they are dark in the pictures.
# `COLLECTION_PICTURES` in codex/collection-pages.mjs names the trainer that each picture opens. Keep both the same.
import os; from PIL import Image
I=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','icons','')
# collection id: trainer, picture, left, top, width (16 to 10)
C={'bas-fundamentals':('control-panel','control-panel-1440',130,130,1070),'communication-protocols':('mstp-bus','mstp-bus-2000',470,60,1170),
'niagara-ax':('building-network','building-network-2000',150,40,860),'niagara-4':('building-network','building-network-2000',1000,30,960),'niagara-5':('building-network','building-network-2000',1370,760,600),
'honeywell-optimizer-irm':('vav-box','vav-box-2000',640,30,760),'honeywell-classic-spyder':('mstp-bus','mstp-bus-2000',800,170,620),'honeywell-spyder-model-5-7':('vav-box','vav-box-2000',30,30,800),'honeywell-ciper':('control-panel','control-panel-1440',170,760,1070),
'jci-fx-cct':('chilled-water-plant','water-plant-2000',460,560,860),'distech-gfx':('control-loop','control-loop-2000',20,560,940),'isma-controlli':('inputs-and-outputs','io-board-2000',620,60,1000),'carrier-ivu':('air-handler','air-handler-2000',860,250,880),
'alc-webctrl':('chilled-water-plant','water-plant-2000',90,10,860),'schneider-ecostruxure':('air-handler','air-handler-2000',440,230,800),'siemens-desigo-apogee':('hot-water-plant','hot-plant-2000',1060,560,900),'trane-tracer':('chilled-water-plant','water-plant-2000',1130,300,820),'delta-controls':('building-network','building-network-2000',230,570,820),'kmc-controls':('inputs-and-outputs','io-board-2000',90,40,900)}
for name,(trainer,source,x,y,w) in C.items():
    im=Image.open(I+source+'.webp').convert('RGBA').crop((x,y,x+w,y+round(w*.625))).resize((720,450),Image.LANCZOS); im.save(I+'collection-'+name+'.webp',quality=80,method=6); print(name,trainer,os.path.getsize(I+'collection-'+name+'.webp'))

#!/bin/bash
# The building on Home: build.sh <new folder outside the repository>. About an hour on four cores.
set -euo pipefail
W=$1; T=$(cd "$(dirname "$0")/.." && pwd); [ ! -e "$W" ] || { echo "Give a folder that does not exist yet."; exit 1; }
mkdir -p "$W"/{src,blend,fin,tex}; cp "$T"/building-model/*.py "$T"/water-plant-model/{kit,parts,solids,fittings}.py "$W"/
for m in ahu:air-handler hot:hot-water plant:water-plant vav:vav-box bus:mstp-bus io:io-board net:network rtu:rooftop-unit loop:control-loop erv:energy-recovery; do d="$W/src/${m%%:*}"; cp -r "$T/${m##*:}-model" "$d"; cp -n "$T"/water-plant-model/{kit,parts,solids,fittings}.py "$d"/ || true; mkdir -p "$d"/{tex,out,fin}; (cd "$d"; [ ! -f decals.js ] || NODE_PATH=$(npm root -g) node decals.js); cp -n "$d"/tex/* "$W/tex/" 2>/dev/null || true; done
cd "$W"; uv venv env --python 3.13; uv pip install --python env/bin/python bpy numpy pillow opencv-python-headless
P=env/bin/python
$P -c "import json,glob; m={}; [m.update(json.load(open(f))) for f in sorted(glob.glob('src/*/tex/meta.json'))]; json.dump(m,open('tex/meta.json','w'))"      # the labels of all trainers
for m in "ahu unit.py" "hot hot.py" "plant plant.py" "vav box.py" "bus bus.py" "io board.py" "net net.py" "rtu rtu.py"; do set -- $m; $P export.py $1 $2 $1; done
$P export.py ahu unit.py ahuc pass=closed                       # the air handler with its covers on
$P export.py erv erv.py erv pass=base hang=1 only=unit; $P export.py erv erv.py ervo pass=base hang=1 only=unit damper=0; $P export.py erv erv.py ervc pass=base only=rack      # the ventilator below a slab, and its controls
$P tower.py mask=1 px=4440 out=fin/mask.png; $P tower.py mask=2 px=4440 out=fin/mask2.png
for s in "do night=0 occ=1" "no night=1 occ=1" "du night=0 occ=0" "nu night=1 occ=0"; do set -- $s        # day and night, occupied and unoccupied
  $P tower.py px=4440 spp=12 out=fin/$1.png $2 $3; $P tower.py only=car px=400 crop=1078,470,1212,615 spp=48 out=fin/car-$1.png $2 $3; done
$P close.py fin/mask.png.json close.json
for s in "do night=0 occ=1" "no night=1 occ=1" "du night=0 occ=0" "nu night=1 occ=0"; do set -- $s; $P tower.py spp=12 tiles=close.json "out=fin/*-$1.png" $2 $3; done      # sharp closeups of the ventilators
$P outlines.py fin/mask.png fin/mask2.png fin/do.png fin/marks.json; $P pictures.py fin site
echo "Pictures in $W/site, outlines in $W/fin/marks.json"

#!/bin/bash
# The building on Home: build.sh <new folder outside the repository>. About 20 minutes on four cores.
set -euo pipefail
W=$1; T=$(cd "$(dirname "$0")/.." && pwd); [ ! -e "$W" ] || { echo "Give a folder that does not exist yet."; exit 1; }
mkdir -p "$W"/{src,blend,out}; cp "$T"/building-model/*.py "$T"/water-plant-model/{kit,parts,solids,fittings}.py "$W"/
for m in ahu:air-handler hot:hot-water plant:water-plant vav:vav-box bus:mstp-bus io:io-board net:network rtu:rooftop-unit; do d="$W/src/${m%%:*}"; cp -r "$T/${m##*:}-model" "$d"; cp -n "$T"/water-plant-model/{kit,parts,solids,fittings}.py "$d"/ || true; mkdir -p "$d"/{tex,out,fin}; (cd "$d"; [ ! -f decals.js ] || NODE_PATH=$(npm root -g) node decals.js); done
cp -r "$W/src/plant/tex" "$W/tex"          # the labels of gauges and pipes
cd "$W"; uv venv env --python 3.13; uv pip install --python env/bin/python bpy numpy pillow
for m in "ahu unit.py" "hot hot.py" "plant plant.py" "vav box.py" "bus bus.py" "io board.py" "net net.py" "rtu rtu.py"; do set -- $m; env/bin/python export.py $1 $2 $1; done
env/bin/python compose.py px=2240 spp=16 threads=2 wide=1480 cx=651 cy=222 ar=.44 out=out/day.png &
env/bin/python compose.py px=2240 spp=16 threads=2 night=1 sky=.42 fill=1.7 wide=1480 cx=651 cy=222 ar=.44 out=out/night.png &
wait
env/bin/python crop.py out/day.png out/night.png site cx=651 cy=222 wide=1480 ar=.44; echo "Pictures in $W/site, corners of the rooms in $W/rooms.json"

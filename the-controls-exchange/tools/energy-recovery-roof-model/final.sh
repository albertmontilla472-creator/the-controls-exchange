#!/bin/bash
# every final picture: first both full pictures, then the layers, then what moves
cd "$(dirname "$0")"; P="$1 eru.py px=2000 spp=72 threads=4"
$P pass=base out=fin/base.png 2>&1 | grep "DONE\|Error"
$P pass=closed nosave=1 out=fin/closed.png 2>&1 | grep "DONE\|Error"
for c in "dirtfilter filter" "nobelt belt" "frost wheel" "dirtwheel wheel" "flame burn" "flood pan"; do set -- $c; $P pass=$1 area=$2 nosave=1 out=fin/$1.png 2>&1 | grep "DONE\|Error"; done
for s in wheel ef sf cf oad ead rcd byd; do $P pass=base seq=$s nosave=1 2>&1 | grep "Error\|DONE $s 0"; done; echo ALL

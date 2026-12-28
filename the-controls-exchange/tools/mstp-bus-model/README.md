# The MS/TP bus (edition 6.16, rebuilt in 6.33, wiring corrected in 6.47)

Our own 3D model of a test panel: six devices on one purple cable, wire duct, a 24 volt transformer, and a bench with an oscilloscope, a differential probe, a multimeter and a tablet. All measures are inches. Sizes and wiring follow common practice. No product is copied and no manufacturer is named. The site only uses the finished pictures; these files are for changing the scene later.

Keep these rules for the wires: no wire in the ducts carries more than 24 volts. The 480 volts of the drive go through two short conduit bodies at its bottom to the back of the panel. The 120 volts for the transformer come through a conduit from above at the right edge, and the voltage and current wires of the power meter go into a conduit from below. The 24 volts run from the transformer to the terminal blocks, and from there from device to device. Every wire ends at a terminal or goes through a bushing in the back of a duct. The scope draws 2 volts per square, and its time per square is a setting that real ones have (`MICROS` in the app script).

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (labels, keys, name plates) as pictures in `tex/`. Needs Playwright. |
| `bus.py` | The whole panel. `pass=closed` has the covers on, `base` has them off. `broken`, `noend` and `third` with `area=` of the same name render only the small patches. Writes `out/scene-*.json` with the camera and the positions. |
| `zoom.py` | Ten close-ups of the terminals for the tablet, `n=0` to `n=9`. The list is in its first lines. Units are tenths of an inch. |
| `pics.py` | Makes the panel, the open ducts, the patches and the strip of close-ups as WebP files, and `out/site.json`. |
| `kit.py`, `solids.py`, `parts.py`, `fittings.py` | Materials, solids and strut supports. Shared with the other rebuilt scenes. |

Outside the repository, in a copy of this folder (about 20 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin && NODE_PATH=$(npm root -g) node decals.js
for p in closed base; do env/bin/python bus.py pass=$p px=2000 spp=64 out=fin/$p.png; done
for p in broken noend third; do env/bin/python bus.py pass=$p area=$p px=2000 spp=64 out=fin/$p.png; done
for n in 0 1 2 3 4 5 6 7 8 9; do env/bin/python zoom.py n=$n px=768 spp=64; done
env/bin/python pics.py fin site
```

A quick draft: `env/bin/python bus.py pass=closed px=1000 spp=10 out=out/draft.png`.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the bus block in the app script.

# The MS/TP bus (edition 6.16, rebuilt in 6.33)

Our own 3D model of a test panel: six devices on one purple cable, wire duct, a 24 volt transformer, and a bench with an oscilloscope, a differential probe, a multimeter and a tablet. All measures are inches. Sizes and wiring follow common practice. No product is copied and no manufacturer is named. The site only uses the finished pictures; these files are for changing the scene later.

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

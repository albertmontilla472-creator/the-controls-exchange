# The energy recovery ventilator with heating and cooling (edition 6.85)

Our own 3D model of a fresh air unit on a roof: energy wheel, bypass damper, recirculation damper, cooling coil with drain pan, hot gas coil, gas heat, compressor and condenser. All measures are in inches. The order of the parts follows public manuals of several makers and published sequences. No product is copied and no manufacturer is named. The site only uses the finished pictures; these files are for changing the scene later. The simple unit that hangs in the building on Home is in `../energy-recovery-model/`.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (name plate, drives, controller, gauges, stickers, duct labels) as pictures in `tex/`. Needs Playwright. |
| `eru.py` | The whole scene. `pass=base` is open, `pass=closed` has its doors on. `pass=dirtfilter`, `nobelt`, `frost`, `dirtwheel`, `flame` and `flood` are the layers for faults and flames. `seq=wheel`, `ef`, `sf`, `cf`, `oad`, `ead`, `rcd` and `byd` render what moves. `area=` renders only that part of the picture. Writes `out/scene.json` with the camera, the positions and the areas. |
| `final.sh` | All final renders, one after the other. |
| `pics.py` | Makes the WebP files and `out/site.json`. Outside the covers both pictures get the same light, and the moving parts are cut out, so that no edges show. |
| `fittings.py`, `kit.py`, `parts.py`, `solids.py` | Materials, solids, pipes, doors and fans. |

Outside the repository, in a copy of this folder:

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin seq && export NODE_PATH=$(npm root -g) && node decals.js
bash final.sh env/bin/python
env/bin/python pics.py fin out/site
```

A quick draft: `env/bin/python eru.py pass=base px=1200 spp=12 out=out/draft.png`.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the ventilator block in the app script. Then run `word-places.js` and check the places in `points/points.mjs`.

# The pump and its drive (edition 6.74)

Our own 3D model of a chilled water pump room with a fan room above it. All measures are in inches. The order of the parts follows public drawings and pump standards. No product is copied and no manufacturer is named. The pump stands on an inertia base with spring mounts. Each side has its shutoff valve, its flexible connector and its gauge. The site only uses the finished pictures; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js`, `decals-plant.js` | Draw the printed faces (name plates, drive, controller, gauges, pipe labels) as pictures in `tex/`. Need Playwright. |
| `pump.py` | The whole scene. `pass=base` is open, `pass=closed` has its guard, doors and insulation on. `pass=dirt` shows the clogged strainer, `pass=broken` the torn coupling, `pass=valve` and `pass=valvec` a closed valve handle. `seq=turn` renders eight positions of everything that turns. Writes `out/scene.json` with the camera, the positions and the areas. |
| `pics.py` | Makes the WebP files and `out/site.json`. The cover picture gets holes where something moves or shows a number, because the covers lie above the live drawing. |
| `fittings.py`, `kit.py`, `parts.py`, `solids.py` | Materials, solids, pipes, valves, hangers and coils. |

Outside the repository, in a copy of this folder:

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin seq && export NODE_PATH=$(npm root -g) && node decals-plant.js && node decals.js
P="env/bin/python pump.py px=2000 spp=48"
for p in base closed dirt broken valve valvec; do $P pass=$p out=fin/$p.png; done
$P pass=base seq=turn
env/bin/python pics.py ../../../icons
```

A quick draft: `env/bin/python pump.py pass=base px=1200 spp=12 out=out/draft.png`.

After new pictures: update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the pump block in the app script.

# The VAV box (edition 6.14, rebuilt in 6.31)

Our own 3D model of a VAV box with a hot water coil above a lay-in ceiling, and the upper part of the room below. 6.4 units are one inch. Dimensions follow common 8 inch boxes. No product is copied and no manufacturer is named. The site only uses the finished pictures; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (name plate, controller, labels, screen, sensor) as pictures in `tex/`. Needs Playwright. |
| `box.py` | The whole scene. `pass=base` is open, `pass=closed` has its covers on, `pass=loose` has the red tube off the flow sensor, `pass=lamp` a floor lamp, `pass=sun` sunlight. `seq=dmp n=19` renders the damper from closed to open. Writes `out/scene.json` with the camera, the positions and the areas. |
| `pics.py` | Makes the WebP files and `out/site.json`. It also writes `out/left.png` with everything outside the covers that differs between open and closed. That picture has to be black. |
| `kit.py`, `parts.py` | Materials, solids, wires, valves and gauges. |

Outside the repository, in a copy of this folder (about 12 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin seq && NODE_PATH=$(npm root -g) node decals.js
for p in closed loose lamp sun base; do env/bin/python box.py pass=$p px=2000 spp=48 out=fin/$p.png; done
env/bin/python box.py pass=base px=2000 spp=48 seq=dmp n=19
env/bin/python pics.py fin site
```

A quick draft: `env/bin/python box.py pass=base px=1200 spp=20 out=out/draft.png`.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the vav block in the app script.

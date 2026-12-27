# The air handler in HVAC control sequences (edition 6.13)

Our own 3D model of an air handler that is cut open, built with Blender as a Python module. No real product is copied and no manufacturer is named. The site only uses the finished pictures in `icons/air-handler-*.webp`; these files are for changing the unit later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (name plate, duct labels, drive, controller, gauge, pipe labels) as pictures in `tex/`. Needs Playwright. |
| `ahu.py` | The whole scene: building wall with louvers, cut cabinet, three dampers, filters, coils, valves, fan, belts, motor, ducts, sensors, drive and controller. Writes the camera and the positions to `out/scene.json`. |
| `pics.py` | Fades the right and lower edge, puts the damper positions and the turning wheel into strips and writes the WebP files and `out/site.json`. |
| `../panel-model/kit.py` | Small helpers, shared with the control panel. Copy it next to `ahu.py`. |

Outside the repository, in a copy of this folder with `kit.py` in it (about 12 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p out fin seq && NODE_PATH=$(npm root -g) node decals.js
env/bin/python ahu.py pass=base nospoke=1 px=2000 spp=110 out=fin/base.png
env/bin/python ahu.py pass=nobelt area=belt px=2000 spp=80 out=fin/nobelt.png
env/bin/python ahu.py pass=x dirty=1 nospoke=1 area=filter px=2000 spp=80 out=fin/dirty.png
env/bin/python ahu.py pass=disc px=180 spp=64
env/bin/python ahu.py pass=x "seq=wheel|oa|ra|ea" px=2000 spp=56
env/bin/python pics.py site
```

A quick draft: `env/bin/python ahu.py pass=base px=800 spp=14`. `crop=x0,y0,x1,y1` renders a part of the 800 x 362 picture. `oa=`, `ra=` and `ea=` set the dampers from 0 to 1.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `SCENE` in the air handler block of the app script. `M` is the camera: it turns a point of the model into a point of the picture, so everything the page draws (air, needles, lamps, places to click) uses the measures of the model.

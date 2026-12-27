# The control loop (edition 6.17)

Our own 3D model of a control loop: a duct with a hot water coil and two temperature sensors, a globe valve in cross section with its actuator, and a controller on the wall. Built with Blender as a Python module. No real product is copied and no manufacturer is named. The site only uses the finished pictures in `icons/control-loop-*.webp`; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (poster, controller, actuator, scale, name plates, thermometers) as pictures in `tex/`. Needs Playwright. |
| `loop.py` | The whole scene. Writes the camera and the positions to `out/scene.json`. `pass=empty` leaves out the plug, the stem and the pointer. `seq=trim` renders 16 positions of them, and `seq=mask` the same ones without anything else. |
| `pics.py` | Writes the WebP files and `out/site.json`. |
| `../panel-model/kit.py` | Small helpers, shared with the other scenes. Copy it next to `loop.py`. |

Outside the repository, in a copy of this folder with `kit.py` in it (about 8 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin seq && NODE_PATH=$(npm root -g) node decals.js
env/bin/python loop.py px=2000 spp=200 valve=.55 out=fin/base.png && cp out/scene.json out/scene-base.json
env/bin/python loop.py px=2000 spp=200 seq=trim n=16
env/bin/python loop.py px=2000 spp=200 seq=mask n=16
env/bin/python loop.py px=2000 spp=200 pass=empty area=body out=fin/empty.png
env/bin/python pics.py site
```

A quick draft: `env/bin/python loop.py px=1000 spp=14`.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the loop block in the app script. `M` is the camera: it turns a point of the model into a point of the picture, so everything the page draws (water, air, signals, screen, places to click) uses the measures of the model.

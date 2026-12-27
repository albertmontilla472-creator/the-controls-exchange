# The VAV box and its room (edition 6.14)

Our own 3D model of an office that is cut open: the space above the ceiling with a supply duct, a VAV box with reheat and a diffuser, and the room below. Built with Blender as a Python module. No real product is copied and no manufacturer is named. The site only uses the finished pictures in `icons/vav-box-*.webp`; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (name plate, controller, room sensor, screen, view out of the window, poster, pipe labels) as pictures in `tex/`. Needs Playwright. |
| `vav.py` | The whole scene. Writes the camera and the positions to `out/scene.json`. |
| `pics.py` | Fades the right and lower edge, puts the damper positions into a strip, cuts out the patches (tube off the flow sensor, copier, sunlight) and writes the WebP files and `out/site.json`. |
| `../panel-model/kit.py` | Small helpers, shared with the control panel and the air handler. Copy it next to `vav.py`. |

Outside the repository, in a copy of this folder with `kit.py` in it (about 20 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin seq && NODE_PATH=$(npm root -g) node decals.js
env/bin/python vav.py px=2000 spp=220 out=fin/base.png && cp out/scene.json out/scene-base.json
env/bin/python vav.py px=2000 spp=220 seq=1 n=19
env/bin/python vav.py px=2000 spp=220 area=loose loose=1 out=fin/loose.png
env/bin/python vav.py px=2000 spp=220 area=copier copier=1 out=fin/copier.png
env/bin/python vav.py px=2000 spp=220 area=sun sun=9 out=fin/sun.png
env/bin/python pics.py site
```

A quick draft: `env/bin/python vav.py px=1000 spp=20`. `crop=x0,y0,x1,y1` renders a part of the 800 x 456 picture, `dmp=` sets the damper from 0 to 1.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the VAV box block in the app script. `M` is the camera: it turns a point of the model into a point of the picture, so everything the page draws (air, screens, needle, snow, places to click) uses the measures of the model.

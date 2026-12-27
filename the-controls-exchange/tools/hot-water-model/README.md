# The hot water plant (edition 6.21)

Our own 3D model of a boiler room, cut open: two condensing boilers, pump, air separator, expansion tank and bypass valve, with a heated room and the flues above it. Built with Blender as a Python module. No real product is copied and no manufacturer is named. The site only uses the finished pictures; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces as pictures in `tex/`. Needs Playwright. |
| `hot.py` | The whole scene. Writes the camera and the positions to `out/scene.json`. `pass=snow` renders the snow on the roofs. |
| `pics.py` | Writes the WebP files and `out/site.json`. |
| `../panel-model/kit.py` | Small helpers, shared with the other scenes. Copy it next to the scene file. |

Outside the repository, in a copy of this folder with `kit.py` in it:

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin && NODE_PATH=$(npm root -g) node decals.js
env/bin/python hot.py px=2000 spp=200 out=fin/base.png && cp out/scene.json out/scene-base.json
env/bin/python hot.py px=2000 spp=200 pass=snow out=fin/snow.png crop=36,8,800,224
env/bin/python pics.py site
```

A quick draft: `env/bin/python hot.py px=1000 spp=14`.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the hot block in the app script. `M` is the camera: it turns a point of the model into a point of the picture.

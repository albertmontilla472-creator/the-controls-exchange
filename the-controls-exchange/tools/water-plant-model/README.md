# The chilled water plant (edition 6.15)

Our own 3D model of a small plant that is cut open: a mechanical room with a chiller, two pumps and a bypass, a cooling tower on the roof and one air handler as the building. Built with Blender as a Python module. No real product is copied and no manufacturer is named. The site only uses the finished pictures in `icons/water-plant-*.webp`; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (name plates, chiller panel, plant controller, speed drives, gauges, pipe labels) as pictures in `tex/`. Needs Playwright. |
| `plant.py` | The whole scene. Writes the camera and the positions to `out/scene.json`. |
| `pics.py` | Fades the right and lower edge, puts the positions of both fans into strips, adds a blurred one and writes the WebP files and `out/site.json`. |
| `../panel-model/kit.py` | Small helpers, shared with the other scenes. Copy it next to `plant.py`. |

Outside the repository, in a copy of this folder with `kit.py` in it (about 10 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin seq && NODE_PATH=$(npm root -g) node decals.js
env/bin/python plant.py px=2000 spp=200 seq=fan n=8
env/bin/python plant.py px=2000 spp=200 seq=plug n=8
env/bin/python plant.py px=2000 spp=200 out=fin/base.png && cp out/scene.json out/scene-base.json
env/bin/python pics.py site
```

A quick draft: `env/bin/python plant.py px=1000 spp=14`. `crop=x0,y0,x1,y1` renders a part of the 800 x 456 picture.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the plant block in the app script. `M` is the camera: it turns a point of the model into a point of the picture, so everything the page draws (water, refrigerant, rain, displays, places to click) uses the measures of the model.

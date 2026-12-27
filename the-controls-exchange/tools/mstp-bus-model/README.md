# The MS/TP training board (edition 6.16)

Our own 3D model of a training board: six devices on one purple cable, an oscilloscope, a multimeter and a power supply on a bench. The jacket of the cable is cut open, so the twisted pair and its shield can be seen. Built with Blender as a Python module. No real product is copied and no manufacturer is named. The site only uses the finished pictures in `icons/mstp-bus-*.webp`; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (name plates, address switches, oscilloscope, multimeter) as pictures in `tex/`. Needs Playwright. |
| `bus.py` | The whole scene. Writes the camera and the positions to `out/scene.json`. `pass=noend`, `third`, `swap`, `same` and `broken` build it with a fault. |
| `pics.py` | Writes the WebP files and `out/site.json`. |
| `../panel-model/kit.py` | Small helpers, shared with the other scenes. Copy it next to `bus.py`. |

Outside the repository, in a copy of this folder with `kit.py` in it (about 5 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin && NODE_PATH=$(npm root -g) node decals.js
env/bin/python bus.py px=2000 spp=200 out=fin/base.png && cp out/scene.json out/scene-base.json
for p in noend third swap same broken; do env/bin/python bus.py px=2000 spp=200 pass=$p area=$p out=fin/$p.png; done
env/bin/python pics.py site
```

A quick draft: `env/bin/python bus.py px=1000 spp=14`.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the bus block in the app script. `M` is the camera: it turns a point of the model into a point of the picture, so everything the page draws (signals, token, lamps, displays, leads, places to click) uses the measures of the model.

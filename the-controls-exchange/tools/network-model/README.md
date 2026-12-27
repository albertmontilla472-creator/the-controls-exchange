# The building network (edition 6.20)

Our own 3D model of a building with two floors, cut open, with its controllers, switches, IP router and a laptop. Built with Blender as a Python module. No real product is copied and no manufacturer is named. The site only uses the finished pictures; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces as pictures in `tex/`. Needs Playwright. |
| `net.py` | The whole scene. `pass=l1`, `l2`, `cable`, `loop` and `loop2` render the laptop on each floor, the loose cable and the patch cable. |
| `ways.py` | Finds the parts of every cable that something hides, and writes `out/scene-ways.json`. |
| `pics.py` | Writes the WebP files and `out/site.json`. |
| `../panel-model/kit.py` | Small helpers, shared with the other scenes. Copy it next to the scene file. |

Outside the repository, in a copy of this folder with `kit.py` in it:

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin && NODE_PATH=$(npm root -g) node decals.js
env/bin/python net.py px=2000 spp=200 out=fin/base.png && cp out/scene.json out/scene-base.json
for p in l1 l2 cable loop loop2; do env/bin/python net.py px=2000 spp=200 pass=$p area=$p out=fin/$p.png; done
env/bin/python ways.py && env/bin/python pics.py site
```

A quick draft: `env/bin/python net.py px=1000 spp=14`.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the net block in the app script. `M` is the camera: it turns a point of the model into a point of the picture.

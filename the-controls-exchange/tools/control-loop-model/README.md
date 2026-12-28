# The control loop (edition 6.17, rebuilt in 6.32)

Our own 3D model of a heating coil in a duct with its control valve, two sensors and a control panel. All measures are inches. Sizes and the order of the parts follow common practice. No product is copied and no manufacturer is named. The site only uses the finished pictures; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (labels, dials, name plates) as pictures in `tex/`. Needs Playwright. |
| `cast.py` | Makes the castings as smooth solids: both valve bodies whole and cut, the yokes and the actuator housing. Writes `out/cast.npz`. Needs scikit-image. |
| `cavity.py` | Cuts the rooms for the water out of the same castings. Writes `out/cavity.json`. |
| `loop.py` | The whole scene. `pass=base` is open, `pass=closed` has its covers on, `big` and `bigc` are the same with the large valve. `seq=trim` and `seq=btrim` render 16 positions of the plugs. Writes `out/scene-*.json` with the camera and the positions. |
| `pics.py` | Makes the opened scene, the covers, the valves and the plug strips as WebP files, and `out/site.json`. |
| `kit.py`, `solids.py`, `parts.py`, `fittings.py` | Materials, solids, valves, strut supports and pipes with windows. Shared with the two water plants. |

Outside the repository, in a copy of this folder (about 10 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
uv venv sdf && uv pip install --python sdf/bin/python numpy pillow scikit-image
mkdir -p tex out fin seq && NODE_PATH=$(npm root -g) node decals.js
sdf/bin/python cast.py && sdf/bin/python cavity.py
for s in trim btrim; do env/bin/python loop.py pass=base px=2400 spp=48 seq=$s; done
for p in big bigc; do env/bin/python loop.py pass=$p area=big px=2000 spp=64 out=fin/$p.png; done
for p in closed base; do env/bin/python loop.py pass=$p px=2000 spp=64 out=fin/$p.png; done
env/bin/python pics.py fin site
```

Render `base` last, because `pics.py` reads the positions of that pass. A quick draft: `env/bin/python loop.py pass=base trim=.5 px=1000 spp=10 out=out/draft.png`.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the loop block in the app script.

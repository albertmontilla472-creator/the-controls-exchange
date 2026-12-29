# The rooftop unit (editions 6.63 and 6.65)

Our own 3D model of a packaged rooftop unit with economizer, two cooling circuits and gas heat, on a curb above a room. One unit of length is one inch. Sizes and the order of the parts follow common units of about 20 tons. No product is copied and no manufacturer is named. Since 6.65 the relief opening lies below the return damper, hot gas enters the condenser near its top and liquid leaves near its bottom, a solid panel covers the compressors, the gas line has a shutoff valve on both sides of the regulator, and the picture shows the limit switch of the heat exchanger and the pressure switch that proves the air. The site only uses the finished pictures; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (name plates, controller, drive, terminals, labels) as pictures in `tex/`. Needs Playwright. |
| `rtu.py` | The whole scene. `pass=base` is open, `pass=closed` has its panels on. `pass=dirty area=filter`, `pass=nobelt area=belt`, `pass=lint area=lint` and `pass=gasshut area=cock` are the pictures of four faults. `seq=eco`, `seq=wheel` and `seq=fans` render the strips. Writes `out/scene.json` with the camera, the positions and the areas. |
| `pics.py` | Makes the WebP files and `out/site.json`. It also writes `out/left.png` with everything outside the panels that differs between open and closed. |
| `kit.py`, `parts.py`, `solids.py` | Materials, solids, wires, pipes, motors and coils. |

Outside the repository, in a copy of this folder (about 25 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin seq && NODE_PATH=$(npm root -g) node decals.js
P="env/bin/python rtu.py px=2000"
$P pass=base spp=88 out=fin/base.png && $P pass=closed spp=72 out=fin/closed.png
$P pass=dirty area=filter spp=80 out=fin/filter.png && $P pass=nobelt area=belt spp=80 out=fin/belt.png
$P pass=lint area=lint spp=80 out=fin/lint.png && $P pass=gasshut area=cock spp=80 out=fin/cock.png
$P pass=base seq=eco area=eco spp=48 && $P pass=base seq=wheel area=wheel spp=56 && $P pass=base seq=fans area=fans spp=48
env/bin/python pics.py fin site
```

A quick draft: `env/bin/python rtu.py pass=base px=1200 spp=12 out=out/draft.png`.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the rtu block in the app script.

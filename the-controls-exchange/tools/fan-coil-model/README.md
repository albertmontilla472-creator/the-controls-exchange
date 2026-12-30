# The fan coil unit (edition 6.72)

Our own 3D model of a four-pipe fan coil unit above the lowered ceiling of a hotel room. 6.4 units of length are one inch. Sizes and the order of the parts follow common units of about 400 cfm. No product is copied and no manufacturer is named. Both valves sit in the return pipes. Each coil has its strainer, its shutoff valves and its vent at the top. The drain pan has a float switch and a trap. The site only uses the finished pictures; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (name plates, controller, room sensor, television, labels) as pictures in `tex/`. Needs Playwright. |
| `fcu.py` | The whole scene. `pass=base` is open, `pass=closed` has its covers and its insulation on. `pass=dirty` shows the clogged filter, `pass=nofloat` the pan without its float, `pass=lamp` the room with the lamp on, `pass=sun` the room with sunlight. `seq=wheel` renders the fan wheel in several positions. Writes `out/scene.json` with the camera, the positions and the areas. |
| `pics.py` | Makes the WebP files and `out/site.json`. Patches such as the lamp light get soft edges here (`rim`), otherwise their border shows on the wall. |
| `kit.py`, `parts.py` | Materials, solids, wires, pipes, valves and coils. |

Outside the repository, in a copy of this folder:

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin seq && NODE_PATH=$(npm root -g) node decals.js
P="env/bin/python fcu.py px=2000 spp=48"
for p in base closed dirty lamp sun nofloat; do $P pass=$p out=fin/$p.png; done
$P pass=base seq=wheel out=fin/x.png
env/bin/python pics.py ../../../icons
```

A quick draft: `env/bin/python fcu.py pass=base px=1200 spp=12 out=out/draft.png`.

After new pictures: update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the fan coil block in the app script.

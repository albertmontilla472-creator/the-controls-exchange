# The chilled water plant (edition 6.15, rebuilt in 6.30, corrected in 6.47)

Our own 3D model of a mechanical room with a 500 ton chiller, and the roof above it with a cooling tower and an air handler. All measures are inches. Sizes and the order of the parts follow public drawings of real plants. The coil runs against the air, the pressure sensor measures behind the coil valve, and the strainers stand on the spring bases of their pumps. No product is copied and no manufacturer is named. The site only uses the finished pictures; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (labels, panels, gauges, name plates) as pictures in `tex/`. Needs Playwright. |
| `plant.py` | The whole scene. `pass=base` is open, `pass=closed` has its covers on. `part=fan seq=fan` and `part=plug seq=plug` render eight positions of a fan. Writes `out/scene-base.json` with the camera, the positions, the visible pieces of every pipe window and the openings of the shells and the tower. |
| `pics.py` | Makes the opened plant, the covers and the fan strips as WebP files, and `out/site.json`. |
| `kit.py`, `solids.py`, `parts.py`, `fittings.py` | Materials, solids, valves, flanges, strut supports and pipes with windows. Shared with the hot water plant. |

Outside the repository, in a copy of this folder (about 15 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin seq && NODE_PATH=$(npm root -g) node decals.js
for p in base closed; do env/bin/python plant.py pass=$p px=2000 spp=48 out=fin/$p.png; done
for s in fan plug; do env/bin/python plant.py pass=base px=2000 spp=48 part=$s seq=$s; done
env/bin/python pics.py fin site
```

A quick draft: `env/bin/python plant.py pass=base px=1000 spp=10 out=out/draft.png`.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the plant block in the app script.

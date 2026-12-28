# The hot water plant (edition 6.21, rebuilt in 6.29, corrected in 6.47)

Our own 3D model of a boiler room and a heated room above it, cut open. Two condensing boilers with vertical fire tubes, an in-line pump between frames of strut, air separator, expansion tank, water fill with backflow preventer, bypass, flow meter, gas line with dirt legs, flues and intakes. Flue 1 stands more than 10 ft from the higher wall and from the outside air sensor. The room has finned-tube baseboard below the window. All measures are inches. The layout follows public drawings of real plants. No product is copied and no manufacturer is named. The site only uses the finished pictures; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (labels, panels, gauges) as pictures in `tex/`. Needs Playwright. |
| `hot.py` | The whole scene. `pass=base` is open, `pass=closed` has its covers on, `pass=snow` has snow on the roofs. Writes `out/scene-<pass>.json` with the camera, the positions and the visible pieces of every pipe window. |
| `pics.py` | Makes the opened plant, the covers and the snow as WebP files, and `out/site.json`. |
| `../water-plant-model/kit.py`, `solids.py`, `parts.py`, `fittings.py` | Materials, solids, valves, flanges and pipes with windows. Shared with the chilled water plant. Copy them next to `hot.py`. |

Outside the repository, in a copy of this folder with the four shared files in it (about 7 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin && NODE_PATH=$(npm root -g) node decals.js
for p in base closed snow; do env/bin/python hot.py pass=$p px=2000 spp=48 out=fin/$p.png; done
env/bin/python pics.py fin site
```

A quick draft: `env/bin/python hot.py pass=base px=1000 spp=12 out=out/draft.png`. `crop=x0,y0,x1,y1` renders one part of the 800 x 460 picture.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the hot block in the app script. `M` is the camera: it turns a point of the model into a point of the picture. `runs` are the windows in the pipes with only the pieces that nothing hides.

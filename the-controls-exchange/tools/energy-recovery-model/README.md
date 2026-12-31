# The energy recovery ventilator (edition 6.78)

Our own 3D model of an energy recovery ventilator with an energy wheel. All measures are in inches. The order of the parts follows public manuals, field guides and research reports. No product is copied and no manufacturer is named. The old air goes through the upper chambers and the fresh air through the lower ones. The wheel stands in the middle in a cassette, with its belt, its seals and its rotation sensor. The site only uses the finished pictures; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (name plate, drive, controller, gauges, duct labels) as pictures in `tex/`. Needs Playwright. |
| `erv.py` | The whole scene. `pass=base` is open, `pass=closed` has its doors, duct fronts and panel door on. `pass=dirtfilter`, `dirtwheel`, `frost` and `nobelt` are the faults. `seq=wheel`, `ef`, `sf`, `oad` and `ead` render what moves. `area=` renders only that part of the picture, `crop=x0,y0,x1,y1` any other part. Writes `out/scene.json` with the camera, the positions and the areas. |
| `erv.py hang=1` | The same unit for the building on Home: it hangs below a slab, its ducts leave at both ends, and it has no base. Used by `building-model/build.sh`. |
| `pics.py` | Makes the WebP files and `out/site.json`. Outside the covers both pictures get the same light, and the moving parts are cut out, so that no edges show. |
| `fittings.py`, `kit.py`, `parts.py`, `solids.py` | Materials, solids, pipes, hangers and fans. |

Outside the repository, in a copy of this folder:

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin seq && export NODE_PATH=$(npm root -g) && node decals.js
P="env/bin/python erv.py px=2000 spp=72"
$P pass=base out=fin/base.png && $P pass=closed out=fin/closed.png
$P pass=dirtfilter area=filter out=fin/dirtfilter.png && $P pass=nobelt area=belt out=fin/nobelt.png
$P pass=frost area=wheel out=fin/frost.png && $P pass=dirtwheel area=wheel out=fin/dirtwheel.png
for s in wheel ef sf oad ead; do $P pass=base seq=$s; done
env/bin/python pics.py fin ../../../icons
```

A quick draft: `env/bin/python erv.py pass=base px=1200 spp=12 out=out/draft.png`.

After new pictures: update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the ventilator block in the app script.

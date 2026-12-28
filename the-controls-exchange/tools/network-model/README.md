# The building network (edition 6.20, rebuilt in 6.35, corrected in 6.47)

Our own 3D model of a building with two floors, cut open: air handlers, a pump and a boiler with their controllers in enclosures, VAV boxes on an MS/TP cable, a big screen, and on each floor a network closet with a rack and a laptop on a cart. All measures are inches. Built with Blender as a Python module. No real product is copied and no manufacturer is named. The site only uses the finished pictures; these files are for changing the scene later.

Both pipes at the pump are hot water supply, down on the left and up on the right. The BACnet router has 24 volts, two bus ports and the network jack, but no inputs, outputs or relays. Each VAV box has its own transformer on the side of its control box.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (signs, controllers, switches, labels) as pictures in `tex/`. Needs Playwright. |
| `net.py` | The whole scene. `pass=l1`, `l2`, `cable`, `loop` and `loop2` render only the place of the laptop on each floor, the loose plug and the patch cord. Writes `out/scene-<pass>.json` with the camera, the places and the cable ways. `fast=1` leaves the ways out. |
| `pics.py` | Makes the WebP files and `out/site.json`. |
| `kit.py`, `solids.py`, `parts.py`, `fittings.py` | Materials, solids and strut supports. Shared with the other rebuilt scenes. |

Outside the repository, in a copy of this folder (about 5 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin && NODE_PATH=$(npm root -g) node decals.js
for p in base l1 l2 cable loop loop2; do env/bin/python net.py pass=$p px=2000 spp=72 out=fin/$p.png; done
env/bin/python pics.py fin site
```

A quick draft: `env/bin/python net.py px=1000 spp=10 fast=1 out=out/draft.png`.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the net block in the app script. `M` is the camera: it turns a point of the model into a point of the picture.

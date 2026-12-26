# The control panel on Home (edition 6.0)

Our own 3D model of the panel, built with Blender as a Python module. Nothing here is copied from a manufacturer. The site only uses the finished pictures in `icons/control-panel-*.webp`; these files are for changing the panel later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (controllers, transformer label, tapes, name plate, ladder drawing) as pictures in `tex/`. Needs Playwright. |
| `kit.py` | Small helpers: materials, boxes, cylinders, profiles, printed faces, wires. |
| `panel.py` | The whole panel: enclosure, wire duct, rails, devices, terminals, wires, door, light and camera. Renders one view and writes the positions of the lights to `out/anchors.json`. |
| `pics.py` | Adds the soft shadow, fades the cables, cuts the door faces and the changed parts, and writes the WebP files and `site/anchors.json`. |

Outside the repository, in a copy of this folder (about 12 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p out fin && NODE_PATH=$(npm root -g) node decals.js
for v in "base 1440 110" "doorOpen 1440 90" "doorFront 1440 64" "doorBack 1040 64" "alt 1440 110"; do set -- $v; env/bin/python panel.py pass=$1 px=$2 spp=$3 out=fin/$1.png; done
env/bin/python pics.py fin site
```

A quick draft: `env/bin/python panel.py pass=base px=720 spp=14` (8 seconds). `crop=x0,y0,x1,y1` renders a part of the 360 x 372 picture.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the positions from `site/anchors.json` (`led`, `spot`, `alt`) into `AT` in the Home panel block of the app script.

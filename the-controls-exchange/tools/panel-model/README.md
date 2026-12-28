# The control panel on Home (edition 6.0, rebuilt in 6.36, shields corrected in 6.47)

Our own 3D model of the panel, built with Blender as a Python module. Nothing here is copied from a manufacturer. The site only uses the finished pictures in `icons/control-panel-*.webp`; these files are for changing the panel later.

Terminals 11, 19 and 21 are ground terminals that are joined to the rail. The bare shields of the cables DPT and SAT end on 11 and 19, and no wire goes on from there to the controllers.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (controllers, transformer label, tapes, name plate, ladder drawing) as pictures in `tex/`. Needs Playwright. |
| `kit.py` | Small helpers: materials, boxes, cylinders, profiles, printed faces, wires. |
| `panel.py` | The whole panel: enclosure, wire duct, rails, devices, terminals, wires, door, light and camera. The names on the wire sleeves are given in the `into()` calls and drawn by `decals.js` (`SLEEVE`): a new name goes into both. Renders one view and writes the positions of the lights to `out/anchors.json`. |
| `parts.py` | Shared parts such as rails and screws. |
| `card.py`, `cardtex.js` | The picture for shared links (`controls-exchange-share-2.jpg`): the same model with lit controllers in front of a light gray wall with raised charcoal letters. |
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

The share picture shows the panel of edition 6.36 since edition 6.38. A new one needs a new file name (`-3`), because LinkedIn and others keep the old one by address.

The share picture (about 6 minutes): `node cardtex.js <repository root>`, then `env/bin/python card.py px=2400 spp=90 out=fin/card.png`. Scale it to 1200 x 630, save it as JPEG quality 92 (keep it under 300 KB, some apps skip bigger pictures) and update length and checksum in `tools/codex/share-card.mjs`. A quick draft: `px=900 spp=24`. The letters use the Inter Display font from the system. LinkedIn keeps an old preview for some days; its Post Inspector refreshes it.

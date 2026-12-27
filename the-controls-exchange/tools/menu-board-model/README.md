# The circuit board in the red band (edition 6.22)

Our own 3D model of a small red circuit board: resistors, a bus chip, a controller chip with the CX mark, a crystal, capacitors, a regulator, three lamps and a screw. Built with Blender as a Python module. No real product is copied.

| File | What it does |
| --- | --- |
| `art.json` | Size of the board and the height of its five lanes. |
| `decals.js` | Draws the flat art (copper, white print, gold pads) and the printed faces of the parts into `tex/`. Needs Playwright. |
| `band.py` | The board and its parts. Writes the positions to `out/scene.json`. `flat=1` renders the plain board, `lit=both` renders the two lamps on. |
| `pics.py` | Turns the plain red of the render into the red of the band (`#e12f23`), so no edge shows, and writes the WebP files. |
| `../panel-model/kit.py` | Small helpers, shared with the 3D scenes. Copy it next to `band.py`. |

Outside the repository, in a copy of this folder with `kit.py` in it:

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin && NODE_PATH=$(npm root -g) node decals.js
env/bin/python band.py px=500 spp=64 flat=1 out=fin/flat.png
env/bin/python band.py px=2000 spp=220 out=fin/base.png
env/bin/python band.py px=2000 spp=220 lit=both out=fin/lit.png
env/bin/python pics.py site
```

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs` and run `check-site.py --write-icon-manifest`. When a lane or a chip moves, copy the new positions from `out/scene.json` into `menuBoard` in the app script (`ROWS`, `PINS`).

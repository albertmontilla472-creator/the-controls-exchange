# The circuit board in the menu bar (editions 6.22 and 6.27)

Our own 3D model of a small circuit board: resistors, a bus chip, a controller chip with the CX mark, a crystal, capacitors, a regulator, three lamps and a screw. Built with Blender as a Python module. No real product is copied.

| File | What it does |
| --- | --- |
| `art.json` | Size of the board and the height of its five lanes. |
| `themes.json` | The colors of the nine boards: `cx` (red), `lucid`, `zebra`, `evergreen`, `indigo` and their dark sets. `bar` is the exact color of the menu bar in the styles. `ev` makes a light board a little darker, so that its shadows show. |
| `decals.js` | Draws the flat art (copper, white print, gold pads) and the printed faces of the parts into `tex/`. Needs Playwright. |
| `band.py` | The board and its parts. Writes the positions to `out/scene.json`. `flat=1` renders the plain board, `lit=both` renders the two lamps on. |
| `pics.py` | Turns the plain color of the render into the color of the menu bar, so no edge shows, and writes the WebP files. |
| `../panel-model/kit.py` | Small helpers, shared with the 3D scenes. Copy it next to `band.py`. |

Outside the repository, in a copy of this folder with `kit.py` in it. Every theme needs its own copy, because `tex/` and `fin/` differ. Put its name in the place of `cx`:

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin && NODE_PATH=$(npm root -g) node decals.js cx
env/bin/python band.py theme=cx px=500 spp=64 flat=1 out=fin/flat.png
env/bin/python band.py theme=cx px=2000 spp=220 out=fin/base.png
env/bin/python band.py theme=cx px=2000 spp=220 lit=both out=fin/lit.png
env/bin/python pics.py site cx
```

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs` and run `check-site.py --write-icon-manifest`. When a lane or a chip moves, copy the new positions from `out/scene.json` into `menuBoard` in the app script (`ROWS`, `PINS`). When a color changes, change `COLORS` there too, and the lanes on the page go on in the picture without a step.

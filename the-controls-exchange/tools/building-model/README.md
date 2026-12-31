# The building on Home (edition 6.71)

A building of six floors with a basement and a roof, cut open from the front, with the equipment that heats, cools and controls it. The 3D trainers stand where they belong. Everything is our own model, no company is named. `site-guide.md` section 7ad says why it is set up like this.

| File | What it does |
| --- | --- |
| `build.sh` | Does everything in a new folder outside the repository. |
| `export.py` | Builds one trainer from its own `tools/*-model` folder and saves its geometry. The pipes stay closed. |
| `base.py` | Helpers: walls, floors, windows, lamps, furniture, and `bring`, which puts a trainer into its place. |
| `tower.py` | The building, its pipes, the light and the camera. Draft: `px=900 spp=8 out=out/t.png`. `night=1` is the evening, `occ=0` is after hours, `crop=x0,y0,x1,y1` renders a part (inches in the picture plane), `only=car` the elevator car, `mask=1` and `mask=2` the colors for the outlines. |
| `coils.py` | Fan coils of five kinds with their valves, and the three ventilators: `erv` brings in the trainer model (`hang=1`), its ducts and its controls. |
| `close.py` | Places of the sharp closeups of the ventilators, for `tower.py tiles=...`. |
| `rooms.py` | The rooms, the elevator, the network room and the safety parts of the chiller room. |
| `people.py` | The people. |
| `marks.py` | Which parts belong to which machine. A new machine needs a line here, in the app script and in `test-building.js`. |
| `outlines.py` | Turns the two masks into outlines (`marks.json`) and draws them over the picture for a look. |
| `into-page.py` | Puts `marks.json` into the block "Edition 6.71" of the app script. |
| `pictures.py` | The web pictures: two whole sizes, eight bands, the car and the closeups for each of the four states. |

Units are inches: x to the right, y up, z to the viewer. After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, then `into-page.py`. Then run `node the-controls-exchange/tools/test-building.js`.

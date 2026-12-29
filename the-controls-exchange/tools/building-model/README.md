# The building on Home (edition 6.41, rooftop unit since 6.64)

One building cut open, with all nine 3D trainers where they belong: the rooftop unit on the roof, air handler and control loop in the fan room, VAV box above the office, MS/TP bus and input and output board on the bench of the training lab, network rack in the closet, boilers below, chiller plant in the low part and the cooling tower on its roof. Everything is our own model, no company is named.

| File | What it does |
| --- | --- |
| `build.sh` | Does everything in a new folder outside the repository. |
| `export.py` | Builds one trainer from its own `tools/*-model` folder and saves its geometry. The pipes stay closed, because the page draws no water here. |
| `town.py` | Helpers: walls, decks, lamps, light, and `bring`, which puts a trainer into a room. |
| `compose.py` | The building, the light and the camera. `night=1` renders the evening for the dark theme. Draft: `px=900 spp=4`. |
| `crop.py` | Cuts both pictures the same way and saves them in two sizes. |
| `rooms.py` | Computes the corners of every room and the place of its name in the cut picture (`rooms.json`). It must use the same `cx`, `cy`, `wide` and `ar` as the render. |

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put `rooms.json` into `ROOMS` and `SIZE` of the block "Edition 6.41" in the app script. Then run `node the-controls-exchange/tools/test-building.js`.

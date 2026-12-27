# The input and output board (edition 6.18)

Our own 3D model of a training board: a controller, a temperature sensor in a beaker, a pressure transmitter, a relay, a fan with a current switch, a damper with its actuator, a transformer and a multimeter. Built with Blender as a Python module. No real product is copied and no manufacturer is named. The site only uses the finished pictures in `icons/io-board-*.webp`; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (controller, transmitter, actuator, relay, meter and more) as pictures in `tex/`. Needs Playwright. |
| `io_board.py` | The whole scene. Writes the camera and the positions to `out/scene.json`. `pass=` shows one fault (`open`, `short`, `swapt`, `strand`, `jumper`) or loose wires (`offt`, `offp`, `offv`, `offs`, `offr`, `offd`), `area=` renders only that place. `seq=fan` and `seq=damper` render the moving parts. |
| `pics.py` | Writes the WebP files and `out/site.json`. |
| `../panel-model/kit.py` | Small helpers, shared with the other scenes. Copy it next to `io_board.py`. |

Outside the repository, in a copy of this folder with `kit.py` in it (about 12 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin seq && NODE_PATH=$(npm root -g) node decals.js
env/bin/python io_board.py px=2000 spp=200 out=fin/base.png && cp out/scene.json out/scene-base.json
for p in open short swapt strand jumper offt offp offv offs offr offd; do env/bin/python io_board.py px=2000 spp=200 pass=$p area=$p out=fin/$p.png; done
env/bin/python io_board.py px=2000 spp=200 seq=fan
env/bin/python io_board.py px=2000 spp=200 seq=damper
env/bin/python pics.py site
```

A quick draft: `env/bin/python io_board.py px=1000 spp=14`.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the io block in the app script. `M` is the camera: it turns a point of the model into a point of the picture, so everything the page draws (signals, screens, water, meter leads, places to click) uses the measures of the model.

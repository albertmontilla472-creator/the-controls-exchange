# The input and output board (edition 6.18, rebuilt in 6.34, meter label corrected in 6.47)

Our own 3D model of a training board: plywood on strut posts with a transformer, a pressure transmitter and a manometer, a controller, a relay, a fan with a current switch and a damper with its actuator. On the bench stand a beaker with the sensor, a multimeter, a laptop and a tablet. All measures are inches. Sizes, wiring and wire colors follow common practice. No product is copied and no manufacturer is named. The site only uses the finished pictures; these files are for changing the scene later.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (labels, scales, keys, plywood) as pictures in `tex/`. Needs Playwright. |
| `board.py` | The whole board. `pass=` shows one fault (`open`, `short`, `swapt`, `strand`, `jumper`) or loose wires (`offt`, `offp`, `offv`, `offs`, `offr`, `offd`), and `area=` of the same name renders only that place. `seq=fan turn=0` to `63`, `seq=fan blur=1` and `open=0` to `1` show the moving parts. Writes `out/scene-*.json` with the camera and the positions. |
| `zoom.py` | Nineteen close-ups for the tablet, `n=0` to `n=18`. The list is in its first lines. Units are tenths of an inch. |
| `pics.py` | Makes the board, the patches, the two strips and the strip of close-ups as WebP files, and `out/site.json`. |
| `kit.py`, `solids.py`, `parts.py`, `fittings.py` | Materials, solids and strut supports. Shared with the other rebuilt scenes. |

Outside the repository, in a copy of this folder (about 15 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p tex out fin && NODE_PATH=$(npm root -g) node decals.js
env/bin/python board.py pass=base px=2000 spp=64 out=fin/base.png
for p in offt offp offv offs offr offd open short swapt strand jumper; do env/bin/python board.py pass=$p area=$p px=2000 spp=64 out=fin/$p.png; done
for k in 0 1 2 3 4 5 6 7; do env/bin/python board.py seq=fan turn=$((k*9)) area=fan px=1600 spp=48 out=fin/fan$k.png; done
env/bin/python board.py seq=fan blur=1 area=fan px=1600 spp=96 out=fin/fan8.png
for k in $(seq 0 15); do env/bin/python board.py open=$(python3 -c "print($k/15)") area=damper px=1600 spp=48 out=fin/damper$k.png; done
for n in $(seq 0 18); do env/bin/python zoom.py n=$n px=768 spp=64; done
env/bin/python pics.py fin site
```

A quick draft: `env/bin/python board.py px=1000 spp=10 out=out/draft.png`.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the io block in the app script.

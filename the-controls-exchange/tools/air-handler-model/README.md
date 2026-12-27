# The air handler in HVAC control sequences (edition 6.28)

Our own 3D model of an air handler in its mechanical room, built with Blender as a Python module. Its sizes, the order of its sections and the way it is piped and wired follow public drawings of real units. No product is copied and no manufacturer is named. The site only uses the finished pictures in `icons/air-handler-*.webp`; these files are for changing the unit later.

One unit of the model is about 0.42 inch: the cabinet is 19 ft long, 6 ft high and 5 ft 4 in deep.

| File | What it does |
| --- | --- |
| `decals.js` | Draws the printed faces (name plate, duct and pipe labels, drive, controller, gauges, warnings) as pictures in `tex/`. Needs Playwright. |
| `unit.py` | The whole scene: wall with louvers, double-wall cabinet, three dampers with actuators, filter rack, coils, piping with valves and strainers, fan with belts and motor, ducts, sensors, disconnect, drive and controller. `pass=closed` puts the doors and panels on. Writes the camera and the positions to `out/scene.json`. |
| `parts.py` | Pipes with insulation and labels, valves, strainers, gauges, flanges, hangers, conduit and boxes. Shared with the other models. |
| `cover.py` | Compares the closed and the open unit and keeps only the panels, the rest becomes transparent. |
| `pics.py` | Fades the right and lower edge, puts the damper positions and the turning wheel into strips and writes the WebP files and `out/site.json`. |
| `../panel-model/kit.py` | Small helpers, shared with the control panel. Copy it next to `unit.py`. |

Outside the repository, in a copy of this folder with `kit.py` in it (about 45 minutes on four cores):

```bash
uv venv env --python 3.13 && uv pip install --python env/bin/python bpy numpy pillow
mkdir -p out fin seq && NODE_PATH=$(npm root -g) node decals.js
env/bin/python unit.py pass=base nospoke=1 px=2000 spp=96 out=fin/base.png
env/bin/python unit.py pass=closed px=2000 spp=96 out=fin/closed.png
env/bin/python unit.py pass=nobelt area=belt px=2000 spp=96 out=fin/nobelt.png
env/bin/python unit.py pass=parts dirty=1 area=filter px=2000 spp=96 out=fin/dirty.png
env/bin/python unit.py pass=disc px=200 spp=64
for k in oa ra ea; do env/bin/python unit.py pass=parts seq=$k px=2000 spp=48; done
env/bin/python unit.py pass=parts seq=wheel px=2000 spp=64
env/bin/python cover.py fin/closed.png fin/base.png fin/panels.png out/scene.json
env/bin/python pics.py site
```

A quick draft: `env/bin/python unit.py pass=base px=800 spp=14`. `oa=`, `ra=` and `ea=` set the dampers from 0 to 1.

After new pictures: copy them to `icons/`, update size and checksum in `tools/codex/icons.mjs`, run `check-site.py --write-icon-manifest`, and put the content of `out/site.json` into `scene` of the air handler block in the app script. `M` is the camera: it turns a point of the model into a point of the picture, so everything the page draws (air, needles, lamps, places to click) uses the measures of the model.

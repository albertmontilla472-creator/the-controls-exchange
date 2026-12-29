# Devices for the wiring diagrams (edition 6.48)

Thirty-one brand-neutral pictures: controller, meter with probes and plugs, sensors, transmitter, actuators, relay, drive, safeties, transformer, bus device and resistors. Every measure is in units of the drawing (400 units wide), and the camera looks straight from a little above, so the wires that the page draws fit exactly on the terminals.

```bash
node decals.js                                      # the few printed faces, into tex/
python devices.py px=2.7 spp=56                     # all devices into out/, with out/devices.json (or only=trn,act)
python pics.py out <folder for webp> devices.json   # soft edges, two pixels per unit, one sheet for the list
```

Copy the `wire-*.webp` files to `icons/`, copy `devices.json` to `tools/codex/wiring/`, and update sizes and checksums in `tools/codex/icons.mjs` and `icons-manifest.json`. Needs Blender as a Python module, Pillow and numpy, and Playwright for the printed faces. All thirty take about ten minutes on four cores.

Words on a device (terminal names, readings) are written by the page and are real text. Only the logo and the scales are in the picture.

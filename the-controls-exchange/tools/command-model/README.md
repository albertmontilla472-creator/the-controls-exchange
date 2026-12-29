# The rack and the fan of "Who is in command?" (edition 6.61)

A rack with sixteen slots, eight cards with a colored edge, and an exhaust fan with its starter. Brand neutral. Every measure is in units of the page, two pixels per unit, and the camera looks straight at the wall, so that the texts of the page fit exactly on the plates and cards.

```bash
python rack.py px=2 spp=72                                   # all pictures into out/, with out/places.json (or only what=rack,cards)
python pics.py out <folder for webp> places.json             # soft edges, the cards as one sheet, blades on their own
```

Copy the `command-*.webp` files to `icons/`, copy `places.json` to `tools/codex/command/`, and update sizes and checksums in `tools/codex/icons.mjs` and `icons-manifest.json`. Needs Blender as a Python module, Pillow and numpy. The printed faces in `tex/` come from `decals.js` in `tools/wiring-model/`.

All words are real text that the page writes. The blades are a picture of their own, so the page can turn them.

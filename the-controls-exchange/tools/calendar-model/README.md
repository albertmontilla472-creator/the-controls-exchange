# Tear-off calendar for BAS coming up (edition 6.40)

A pad with a red binding, two rivets, a perforated edge and seven sheets. The lower right corner is rolled around a cylinder, so it can lift. The picture has no text: month and day are real text on the page.

```bash
python pad.py px=208 spp=64
python strip.py out/cal0.png out/cal1.png out/cal2.png out/cal3.png
```

`calendar-pad.webp` holds four steps side by side (156 x 174 each, shown at 52 x 58). Step 1 is the pad at rest. Copy it to `icons/` and update size and checksum in `tools/codex/icons.mjs` and `icons-manifest.json`. Needs Blender as a Python module and `../panel-model/kit.py`. One step takes about two seconds.

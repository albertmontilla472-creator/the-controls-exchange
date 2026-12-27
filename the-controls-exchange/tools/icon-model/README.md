# Icons of the Nav tree, the folders and the menus (edition 6.26)

About 110 small objects: the gears of Services, the fox of Station, the cabinet of Config, tools, meters, books and more. They are our own models. The marks of the manufacturers are not made here. They stay pictures and stand still.

Make them again (Blender as a Python module: `pip install bpy pillow numpy`). Work in a copy of this folder outside the repository, with `../panel-model/kit.py`, `../panel-model/parts.py` and `../panel-model/decals.js` next to it. `kit.py` reads the printed faces that `decals.js` draws (`tex/`), so run that one first.

```bash
node decals.js
python set1.py what=services,config n=12 px=128 spp=24 dir=seq
python sheet.py seq look.png services config
python pack.py seq pack
```

- `base.py` holds materials, light, camera and the helpers: `there(t)` goes out and comes back, `swing(t)` rocks, `lamp` blinks.
- `set1.py` to `set4.py` hold the icons, one function each. The function gets the time from 0 to 1. At 0 and at 1 the icon must look the same, because it rests there.
- `sheet.py` shows them big and at real size on light and dark. Look at 18 pixels before anything else.
- `finish.py` makes them smaller and adds the fine dark outline of the workbench icons.
- `pack.py` writes `nav-icons.webp` (all icons at rest, eleven in a row, 64 x 64 each with two empty pixels around it) and `nav-icons-<n>.webp` (twenty icons each, one column per icon, one row per step). The place in `ORDER` is the address of an icon, so add new ones only at the end.

Then copy the files to `icons/`, update size and checksum in `tools/codex/icons.mjs` and `icons-manifest.json`, and give the new icon its address in `ICON_ART`, in `iconArt` of the app script and in the page. If a row or a sheet is added, the width and height in every address stay right only when `rows` in the address is changed too (`height` is 17 x rows).

The hands of the Release watch and the date of BAS coming up are drawn by the page, because they show the real time and day.

One step of 128 x 128 takes about one second on one core.

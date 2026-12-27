# Objects of the main folders and the empty places (editions 6.24 and 6.25)

Thirteen small objects, one for each main folder: a server, a server with a padlock, a controller with three field controllers, a filing cabinet, gears, a controller with a network plug, blocks on a wire sheet, a building, a laptop, a clipboard with a meter, a training board, a book on a stand and a folder with papers. All are our own designs without company names. Each one has one small movement in sixteen steps, and the last step is how it rests on the page.

Make them again (Blender as a Python module, `pip install bpy pillow`, and Playwright for the printed faces). Work in a copy of this folder outside the repository, with `../panel-model/kit.py` and `../panel-model/parts.py` next to it:

```bash
node decals.js
python objects.py what=config,services n=16 w=288 spp=40 dir=seq
python strip.py seq out config=config services=services building=building
```

The four objects of the empty places (edition 6.25) are a cable with one controller missing (`lost`, for a wrong address), a glass over a list (`nothing`, a search without a result), a tray with cards (`saved`) and a pad with a pencil (`notes`):

```bash
python objects.py what=lost,nothing,saved,notes n=16 w=384 spp=40 dir=seq
python strip.py seq out lost=empty-lost nothing=empty-nothing saved=empty-saved notes=empty-notes
```

- `decals.js` draws the printed faces (`tex/`).
- `objects.py` models, moves and renders. Names: `host platform protocols config services drivers programming building simulators projects labs standard files`. The page calls `protocols` `station`, so its strip is made with `protocols=station`. It also holds a terminal strip (`wiring`) and a network switch (`networks`) that no page uses yet. The camera finds its frame by itself (`fit`), so every object has the same size.
- `strip.py` puts the sixteen steps under each other and saves `folder-<name>.webp` (288 x 3072). A name with a dash is kept as it is: `empty-lost.webp` (384 x 4096). Copy the files to `icons/` and update size and checksum in `tools/codex/icons.mjs` and `icons-manifest.json`.

One picture of 288 x 192 takes about four seconds on one core.

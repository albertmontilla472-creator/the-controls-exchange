#!/usr/bin/env python3
"""Cuts single icons out of the sheet icons/nav-icons.webp and pins them (edition 6.67).

python3 the-controls-exchange/tools/single-icons.py <icon id> [...]     for example: points-list command-rack

Every page except Home loads its 3D icons one by one. If generate-public.mjs says that a page needs icons/icon-<id>.webp, run this once.
Needs Pillow. After a change of the sheet, run it again for all icons in icons/icon-*.webp.
"""
import hashlib, json, os, re, sys
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); MODULE = ROOT + '/the-controls-exchange/tools/codex/icons.mjs'; MANIFEST = ROOT + '/the-controls-exchange/icons-manifest.json'
if len(sys.argv) < 2: sys.exit(__doc__)
sheet = Image.open(ROOT + '/icons/nav-icons.webp').convert('RGBA'); text = open(MODULE, encoding='utf-8').read(); manifest = json.load(open(MANIFEST, encoding='utf-8'))
for name in sys.argv[1:]:
    art = re.search(r'^  "' + re.escape(name) + r'": "(.*)",?$', text, re.M); at = art and re.search(r'nav-icons\.webp\\" x=\\"-([\d.]+)\\" y=\\"-([\d.]+)\\"', art[1])
    if not at: sys.exit(name + ' is not a 3D icon in icons.mjs')
    x, y = (round(float(v) * 4) for v in at.groups()); key = 'icons/icon-' + name + '.webp'
    sheet.crop((x, y, x + 64, y + 64)).save(ROOT + '/' + key, quality=88, alpha_quality=80, method=6); data = open(ROOT + '/' + key, 'rb').read(); digest = hashlib.sha256(data).hexdigest()
    manifest['files'][key] = {'sha256': digest, 'width': 64, 'height': 64}
    entry = '  "%s": {\n    "width": 64,\n    "height": 64,\n    "sha256": "%s",\n    "type": "webp",\n    "alpha": true\n  },\n' % (key, digest)
    text = re.sub(r'  "' + re.escape(key) + r'": \{\n[^}]*\},\n', '', text); anchor = '  "icons/control-panel-parts.webp": {\n'
    if text.count(anchor) != 1: sys.exit('the place for new pictures in icons.mjs has moved')
    text = text.replace(anchor, entry + anchor); print(key, len(data), 'bytes')
manifest['files'] = dict(sorted(manifest['files'].items())); open(MANIFEST, 'w', encoding='utf-8').write(json.dumps(manifest, ensure_ascii=False, indent=1) + '\n'); open(MODULE, 'w', encoding='utf-8').write(text)

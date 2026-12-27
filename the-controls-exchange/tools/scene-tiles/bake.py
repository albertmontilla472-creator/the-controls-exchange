#!/usr/bin/env python3
"""Cuts a.png and b.png of shots.js to the same frame and saves them as 640 x 400 WebP tiles.

  python3 the-controls-exchange/tools/scene-tiles/bake.py <address> <folder>     (needs Pillow)
"""
import os, sys
from PIL import Image

name, folder = sys.argv[1:3]
W, H = 640, 400
A, B = [Image.open(os.path.join(folder, n + '.png')).convert('RGBA') for n in 'ab']
box = tuple(f(x, y) for f, x, y in zip((min, min, max, max), A.getbbox(), B.getbbox()))
s = min((W - 4) / (box[2] - box[0]), (H - 4) / (box[3] - box[1]))
w, h = round((box[2] - box[0]) * s), round((box[3] - box[1]) * s)
for picture, end in ((A, 'a'), (B, 'b')):
    small = picture.crop(box).convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
    tile = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    tile.paste(small, ((W - w) // 2, (H - h) // 2))
    path = os.path.join(folder, 'scene-%s-%s.webp' % (name, end))
    tile.save(path, quality=80, method=6, alpha_quality=80)
    print(path, os.path.getsize(path), 'bytes')

#!/usr/bin/env python3
"""Compares the live website with the main branch, file by file and byte by byte.

  python3 the-controls-exchange/tools/check-live.py          compare once
  python3 the-controls-exchange/tools/check-live.py --wait   after publishing: try again for up to eight minutes
"""
import hashlib, os, subprocess, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
LIVE = 'https://albertmontilla472-creator.github.io/the-controls-exchange/'


def git(*words):
    return subprocess.run(['git', *words], cwd=ROOT, capture_output=True, check=True).stdout


def differs(name):
    want = hashlib.sha256(git('cat-file', 'blob', 'origin/main:' + name)).digest()
    for attempt in range(2):
        try:
            url = LIVE + urllib.parse.quote(name) + '?check=' + str(int(time.time()))
            if hashlib.sha256(urllib.request.urlopen(url, timeout=30).read()).digest() == want:
                return None
            return name + ': different'
        except Exception as problem:
            note = name + ': ' + str(problem)[:80]
    return note


git('fetch', '-q', 'origin', 'main')
files = [f for f in git('ls-tree', '-r', '-z', '--name-only', 'origin/main').decode().split('\0') if f and f != '.nojekyll']
end = time.time() + (480 if '--wait' in sys.argv else 0)
while True:
    with ThreadPoolExecutor(8) as pool:
        bad = [row for row in pool.map(differs, files) if row]
    if not bad or time.time() > end:
        break
    print(f'{len(bad)} files not live yet, waiting'); time.sleep(20)
print(f"main {git('rev-parse', '--short', 'origin/main').decode().strip()}: {len(files)} files compared with the live site, {len(bad)} different")
print('\n'.join(bad[:20])); sys.exit(1 if bad else 0)

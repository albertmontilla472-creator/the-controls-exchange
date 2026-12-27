#!/usr/bin/env python3
"""Opens the original page of every resource and lists the ones that do not answer.

  python3 the-controls-exchange/tools/check-links.py [seconds] [report.json]
  ... [seconds] [report.json] again    only the links that the report says were dead or not reached

One request at a time per site with a pause, and robots.txt is respected: sites that do not
want automatic visits are listed for a check by hand. YouTube is skipped, because it stops
answering when many videos are asked for at once. Nothing is changed.
"""
import json, os, re, sys, time, threading
import urllib.error, urllib.request, urllib.robotparser
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlsplit

LIMIT = float(sys.argv[1]) if len(sys.argv) > 1 else 90
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
AGENT = 'Mozilla/5.0 (compatible; link-check/1.0)'
START = time.time()
SKIP = re.compile(r'(^|\.)(youtube\.com|youtu\.be)$')


def ask(url, method='GET', wait=15):
    request = urllib.request.Request(url, method=method, headers={'User-Agent': AGENT, 'Accept': '*/*'})
    with urllib.request.urlopen(request, timeout=wait) as answer:
        return answer.status, answer.read(200000) if method == 'GET' and url.endswith('robots.txt') else b''


def rules(site):
    book = urllib.robotparser.RobotFileParser()
    try:
        book.parse(ask(site + '/robots.txt', wait=10)[1].decode('utf-8', 'replace').splitlines())
    except urllib.error.HTTPError as problem:
        if problem.code in (401, 403):
            return None
        book.parse([])
    except Exception:
        book.parse([])
    return book


def look(site, group):
    book, found = rules(site), []
    for number, url, title in group:
        if book is None or not (book.can_fetch('link-check', url) and book.can_fetch('ClaudeBot', url)):
            found.append((number, url, 'by hand', 'robots.txt')); continue
        if time.time() - START > LIMIT:
            found.append((number, url, 'not reached', 'time limit')); continue
        state, note = 'dead', ''
        for method in ('HEAD', 'GET'):
            try:
                state, note = 'ok', str(ask(url, method)[0]); break
            except urllib.error.HTTPError as problem:
                note = str(problem.code); state = 'by hand' if problem.code in (401, 403, 405, 406, 429, 503) else 'dead'
                if problem.code == 429:
                    break
            except Exception as problem:
                note = type(problem).__name__ + ' ' + str(problem)[:70]
        found.append((number, url, state, note)); time.sleep(max(.4, float(book.crawl_delay('ClaudeBot') or 0)))
    return found


page = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
items = json.loads(re.search(r'<script id="library-data"[^>]*>(.*?)</script>', page, re.S).group(1))['items']
sites, skipped = defaultdict(list), 0
if sys.argv[3:] == ['again']:
    open_rows = {row[0] for row in json.load(open(sys.argv[2])) if row[2] in ('dead', 'not reached')}
    items = [item for item in items if item['id'] in open_rows]
for item in items:
    part = urlsplit(item['url'])
    if SKIP.search(part.hostname or ''):
        skipped += 1
    else:
        sites[part.scheme + '://' + part.netloc].append((item['id'], item['url'].split('#')[0], item['title']))
with ThreadPoolExecutor(16) as pool:
    results = [row for rows in pool.map(lambda pair: look(*pair), sorted(sites.items(), key=lambda p: -len(p[1]))) for row in rows]
count = defaultdict(int)
for row in results:
    count[row[2]] += 1
print(f'{len(items)} resources, {skipped} on YouTube skipped, {len(sites)} other sites:', dict(count))
for row in sorted(results):
    if row[2] == 'dead':
        print('DEAD', *row)
if len(sys.argv) > 2:
    json.dump(results, open(sys.argv[2], 'w'), indent=1)

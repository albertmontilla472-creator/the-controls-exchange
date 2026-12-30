#!/usr/bin/env python3
"""The numbers for Albert's morning report (edition 6.59). Reads GoatCounter and prints them as plain text. Python alone, nothing to install.
  python3 visits-report.py            yesterday, the seven days before it and the total
The key is not in this file and not in the repository. In Albert's Claude environment it is added to the request on its way out.
Anywhere else set GOATCOUNTER_KEY."""
import datetime, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from zoneinfo import ZoneInfo
API, FIRST, ZONE = 'https://controls-exchange.goatcounter.com/api/v0/', datetime.date(2026, 12, 28), ZoneInfo('America/New_York')
MARKS = ','.join(['visit'] + ['now-%d' % i for i in range(144)])   # the counter's own markers, see visits.mjs

WORDS = {'mstp': 'MS/TP', 'vav': 'VAV', 'fcu': 'FCU', 'bas': 'BAS', 'bacnet': 'BACnet', 'hvac': 'HVAC', 'io': 'I/O', 'ip': 'IP', 'lon': 'LON', 'jci': 'JCI', '3d': '3D'}   # also in visits-page/ui.js
def readable(path):
    # the same names as on visits.html: "/hot-water-plant" becomes "Hot water plant"
    short = re.sub(r'\.html$', '', re.sub(r'^(track|programming|service|protocol|general-bas)-', '', re.sub(r'^/(folder/)?', '', path))).replace('-', ' ')
    short = ' '.join(WORDS.get(word, word) for word in short.split())
    return short[:1].upper() + short[1:] if short else 'Home'


def ask(path, **query):
    request = urllib.request.Request(API + path + '?' + urllib.parse.urlencode(query), headers={'Content-Type': 'application/json', 'User-Agent': 'visits-report'})
    if os.environ.get('GOATCOUNTER_KEY'): request.add_header('Authorization', 'Bearer ' + os.environ['GOATCOUNTER_KEY'])
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=30) as answer: time.sleep(.3); return json.load(answer)
        except urllib.error.HTTPError as error:
            if error.code in (401, 403): sys.exit('GoatCounter did not accept the key (%d).' % error.code)
            if attempt == 3: sys.exit('GoatCounter answered with an error (%d).' % error.code)
        except OSError as error:
            if attempt == 3: sys.exit('GoatCounter could not be reached: %s' % error)
        time.sleep(3)

def span(a, b):
    start = datetime.datetime.combine(a, datetime.time(), ZONE); end = datetime.datetime.combine(b + datetime.timedelta(1), datetime.time(), ZONE) - datetime.timedelta(seconds=1)
    return {'start': start.astimezone(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'end': end.astimezone(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}

def main():
    today = datetime.datetime.now(ZONE).date(); back = lambda n: today - datetime.timedelta(n); only = {'path_by_name': 'true', 'include_paths': 'visit'}
    days = {d['day']: d for d in ask('stats/total', **span(FIRST, today), **only)['stats'] if d['day'] >= FIRST.isoformat()}
    n = lambda day: days.get(day.isoformat(), {}).get('daily', 0); add = lambda a, b: sum(n(back(i)) for i in range(a, b))
    print('Visits to The Controls Exchange, read %s' % datetime.datetime.now(ZONE).strftime('%A, %B %-d, %Y at %-I:%M %p'))
    print('Yesterday (%s): %d' % (back(1).strftime('%A, %B %-d'), n(back(1)))); print('The day before: %d' % n(back(2))); print('Today so far: %d' % n(today))
    print('Last 7 full days: %d, the 7 days before: %d%s' % (add(1, 8), add(8, 15), '' if back(14) >= FIRST else ' (the count was not running for all of that time)'))
    print('Last 30 full days: %d' % add(1, 31)); print('All visits since %s: %d' % (FIRST.strftime('%B %-d, %Y'), sum(d['daily'] for d in days.values())))
    hours = days.get(back(1).isoformat(), {}).get('hourly') or []
    if sum(hours): top = max(range(24), key=lambda h: hours[h]); print('Busiest hour yesterday: %s, %d visit%s' % (datetime.time(top).strftime('%-I %p'), hours[top], '' if hours[top] == 1 else 's'))
    for title, a, b in (('yesterday', back(1), back(1)), ('last 7 full days', max(back(7), FIRST), back(1))):
        if b < FIRST: continue
        when = span(a, b); print('\n== %s ==' % title)
        hits = [h for h in ask('stats/hits', limit=10, path_by_name='true', exclude_paths=MARKS, **when)['hits'] if not h.get('event') and h['count'] and h['path'] != '/test-page']
        print('Most opened: ' + ('; '.join('%s %d' % (h.get('title') or readable(h['path']), h['count']) for h in hits) or 'nothing'))
        for name, page in (('Came from', 'toprefs'), ('Countries', 'locations'), ('Devices', 'systems')):
            rows = [r for r in ask('stats/' + page, limit=6, **when, **only)['stats'] if r['count']]
            print('%s: %s' % (name, '; '.join('%s %d' % (r['name'] or ('typed address, saved link or app' if page == 'toprefs' else 'not known'), r['count']) for r in rows) or 'nobody'))
if __name__ == '__main__': main()

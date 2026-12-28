#!/bin/bash
# Builds an edition from the repository alone. Nothing else is needed.
#   bash the-controls-exchange/tools/build-edition.sh start <work folder>    takes the site apart: app.js, styles.css, data.json, index.template.html
#   ... edit those files, and in data.json raise release.version, add a maintenance entry and set publicSite.updated ...
#   bash the-controls-exchange/tools/build-edition.sh apply <work folder>    renders every page, copies only the changed ones into the repository, fixes the hashes
# The work folder must be new and outside the repository. Nothing is committed or published.
set -e; cd "$(dirname "$0")/../.."; T=the-controls-exchange/tools; STEP=$1; W=$2
[ -n "$W" ] || { sed -n 2,6p "$0"; exit 2; }
if [ "$STEP" = start ]; then
  [ ! -e "$W" ] || { echo "$W exists already, choose a new folder"; exit 1; }
  mkdir -p "$W"; node $T/codex/generate-public.mjs --extract-dir "$W"
elif [ "$STEP" = apply ]; then
  version(){ python3 -c "import json,re,sys; t=open(sys.argv[1],encoding='utf-8').read(); t=t if sys.argv[1].endswith('.json') else re.search(r'<script id=\"library-data\"[^>]*>(.*?)</script>',t,re.S).group(1); print(json.loads(t)['release']['version'])" "$1"; }
  OLD=$(version index.html); NEW=$(version "$W/data.json"); OUT=$(mktemp -d); node $T/codex/generate-public.mjs --source-dir "$W" --output-dir "$OUT" > "$OUT.log" 2>&1 || { cat "$OUT.log"; echo "the pages could not be built, nothing was changed"; exit 1; }; tail -1 "$OUT.log"
  (cd "$OUT"; find . -type f) | while read -r f; do cmp -s "$OUT/$f" "$f" || { mkdir -p "$(dirname "$f")"; cp "$OUT/$f" "$f"; echo "changed $f"; }; done
  if [ "$OLD" != "$NEW" ]; then for f in *.html; do sed -i "s/?v=${OLD//./\\.}\"/?v=$NEW\"/g" "$f"; done; fi
  NODE_PATH=${NODE_PATH:-$(npm root -g)} node $T/prerender.js
  python3 $T/check-site.py --fix-hashes | tail -3; echo "edition $OLD -> $NEW"; git status --short | head -40
else sed -n 2,6p "$0"; exit 2; fi

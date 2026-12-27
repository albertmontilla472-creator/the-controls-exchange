#!/bin/bash
# Publishes what is in the working copy: commit, push, pull request, squash-merge into main, live check.
# main is the live website. Run this only when Albert has said "publish" or one of the exceptions in AGENTS.md applies.
#   CX_OUT=<folder of run-all-checks.sh> CX_PRIVATE_NAMES=<file> CX_FOOTER=<file> bash the-controls-exchange/tools/publish.sh "<title>" <file with the description>
# CX_PRIVATE_NAMES  one search pattern per line: names that must never be public (building, station, computer, people, addresses).
#                   Albert keeps this list. It must not be in this repository. Without it nothing is published.
# CX_FOOTER         the attribution lines of the session for the commit message (optional)
# Stops when the full checks have not passed for exactly these files, when a private name is found, or when main has moved.
set -e; TITLE=$1; BODY=$2; cd "$(dirname "$0")/../.."; T=the-controls-exchange/tools; B=$(git branch --show-current)
REPO=$(git remote get-url origin | sed -E 's#(\.git)?/?$##; s#.*[/:]([^/]+/[^/]+)$#\1#')
[ -n "$TITLE" ] && [ -f "$BODY" ] || { sed -n 2,9p "$0"; exit 2; }
[ -n "$B" ] && [ "$B" != main ] || { echo "work on a branch, never on main"; exit 1; }
[ -s "${CX_PRIVATE_NAMES:-}" ] || { echo "the list of private names is missing, stopped. Ask Albert for it."; exit 1; }
case "$(realpath "$CX_PRIVATE_NAMES")" in "$PWD"/*) echo "the list of private names is inside the repository, stopped"; exit 1;; esac
NOW=$(git ls-files -co --exclude-standard -z -- . ':!AGENTS.md' ':!CLAUDE.md' ':!the-controls-exchange/*.md' | sort -z | xargs -0 sha256sum | sha256sum | cut -c1-40)
[ "$NOW" = "$(cat "${CX_OUT:-/nowhere}/passed" 2>/dev/null)" ] || { echo "run-all-checks.sh has not passed for exactly these files, stopped"; exit 1; }
python3 $T/check-site.py > /dev/null || { echo "check-site.py found an error, stopped"; exit 1; }
git fetch -q origin main; git merge-base --is-ancestor origin/main HEAD || { echo "main has moved, bring it into the branch first, stopped"; exit 1; }
git add -A; LIST=$(mktemp); grep -vE '^[[:space:]]*(#|$)' "$CX_PRIVATE_NAMES" > "$LIST"; [ -s "$LIST" ] || { echo "the list of private names is empty, stopped"; exit 1; }
HITS=$(git grep --cached -nIiE -f "$LIST" | cut -c1-160 || true; { echo "$TITLE"; cat "$BODY"; } | grep -niE -f "$LIST" || true)
[ -z "$HITS" ] || { echo "$HITS"; echo "private names found, stopped"; exit 1; }; echo "private names: 0 matches"
MSG=$(mktemp); { echo "$TITLE"; echo; cat "$BODY"; [ -f "${CX_FOOTER:-}" ] && { echo; cat "$CX_FOOTER"; }; } > "$MSG"; git diff --cached --quiet || git commit -q -F "$MSG"
git push -q -u origin "$B"; HEAD=$(git rev-parse HEAD); PR=$(mktemp)
python3 -c "import json,sys; print(json.dumps({'title':sys.argv[1],'head':sys.argv[2],'base':'main','body':open(sys.argv[3],encoding='utf-8').read().strip()+'\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)'}))" "$TITLE" "$B" "$BODY" > "$PR"
N=$(gh api -X POST "repos/$REPO/pulls" --input "$PR" --jq .number); echo "pull request https://github.com/$REPO/pull/$N"
for _ in 1 2 3 4 5 6 7 8 9 10; do [ "$(gh api "repos/$REPO/pulls/$N" --jq .mergeable_state)" = clean ] && break; sleep 3; done
echo "merged $(gh api -X PUT "repos/$REPO/pulls/$N/merge" -f merge_method=squash -f sha="$HEAD" -f commit_title="$TITLE (#$N)" --jq .sha)"
git fetch -q origin main; if git diff --quiet HEAD origin/main; then git reset -q --keep origin/main; git push -q --force-with-lease origin "$B"; fi; git status -sb | head -1
python3 $T/check-live.py --wait

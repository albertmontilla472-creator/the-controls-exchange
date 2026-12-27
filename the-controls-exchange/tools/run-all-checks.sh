#!/bin/bash
# Every test of the site, the 3D scenes and the simulators.
#   bash the-controls-exchange/tools/run-all-checks.sh
# CX_OUT                 folder for the logs (outside the repository), default: a new temporary folder
# CONTROLS_EXCHANGE_AXE  path to axe.min.js (npm install axe-core outside the repository); without it the accessibility checks are left out
# CX_JOBS                tests at the same time, default 3. More than that starves the browser tests on four cores.
# A test that fails runs a second time, alone, and is named in the result. publish.sh only accepts the files that passed here. The notes (*.md in the project folder) may change afterwards.
cd "$(dirname "$0")/../.." || exit 1
T=the-controls-exchange/tools; M=$T/codex/simulators; export CX_OUT=${CX_OUT:-$(mktemp -d)}; mkdir -p "$CX_OUT/log"
export NODE_PATH=${NODE_PATH:-$(npm root -g)}; [ -f "${CONTROLS_EXCHANGE_AXE:-}" ] || echo "note: no axe-core, the accessibility checks are left out"
one(){ local t0=$SECONDS name; name=$(basename "${2:-$1}"); "$@" > "$CX_OUT/log/$name" 2>&1; echo "$? $name $((SECONDS-t0)) $*" >> "$CX_OUT/results"; }
export -f one; : > "$CX_OUT/results"; mv -f "$CX_OUT/passed" "$CX_OUT/passed.before" 2>/dev/null; START=$SECONDS
{ echo "python3 $T/check-site.py"; echo "node $T/codex/generate-public.mjs --check"; echo "node $T/test-scenes.js"; echo "node $T/smoke-test.js"
  for f in "$T"/test-*.js "$M"/test-*.js "$M"/test-*.mjs; do [ "$f" = "$T/test-scenes.js" ] || echo "node $f"; done; } > "$CX_OUT/jobs"
xargs -P "${CX_JOBS:-3}" -I{} bash -c 'one {}' < "$CX_OUT/jobs"
again=$(awk '$1!=0' "$CX_OUT/results"); if [ -n "$again" ]; then grep '^0 ' "$CX_OUT/results" > "$CX_OUT/good"; mv "$CX_OUT/good" "$CX_OUT/results"; while read -r _ name _ job; do echo "second try, alone: $name"; cp "$CX_OUT/log/$name" "$CX_OUT/log/$name.first"; one $job < /dev/null; done <<< "$again"; fi
while read -r code name time _; do echo "$([ "$code" = 0 ] && echo ok || echo FAILED) $name (${time} s): $(tail -1 "$CX_OUT/log/$name" | cut -c1-150)"; done < <(sort -k2 "$CX_OUT/results")
want=$(wc -l < "$CX_OUT/jobs"); good=$(grep -c '^0 ' "$CX_OUT/results")
if [ "$want" = "$good" ]; then git ls-files -co --exclude-standard -z -- . ':!AGENTS.md' ':!CLAUDE.md' ':!the-controls-exchange/*.md' | sort -z | xargs -0 sha256sum | sha256sum | cut -c1-40 > "$CX_OUT/passed"; echo "VERDICT passed: $good of $want in $((SECONDS-START)) s, logs in $CX_OUT"; else echo "VERDICT FAILED: $good of $want passed, logs in $CX_OUT/log"; exit 1; fi

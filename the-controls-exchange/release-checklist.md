# Release checklist

Every change visible on the site ships as a numbered **edition**. Small fixes bump the minor number (for example 5.40 → 5.41); `check-site.py` prints the current one. The history is in `maintenance` inside `index.html` and in commit messages.

Changes that only touch this `the-controls-exchange/` folder, `AGENTS.md` or `CLAUDE.md` do not change the website and **do not** need an edition.

## 1. Make the change

- Follow `site-guide.md`. Keep the existing layout, folder ids, resource ids and storage keys unless Albert explicitly asks otherwise.
- New resources: next free id per track (`check-site.py` prints them), every required field, flat fields equal to `metadata`, `checked` = today, `addedEdition` = the new edition, link host in `security.approvedHosts` **and** in `APPROVED_HOSTS` in `tools/codex/security.mjs` (add the host in both if it's a new, reviewed publisher domain).
- Documents: search the text of the PDF for "confidential", "proprietary" and "internal use" before you list it. Read what the terms of the site say about links too (`site-guide.md` section 7s). Never link to a site of Schneider Electric, Honeywell, Johnson Controls, Trane or Delta Controls. In December 2026 three guides that looked public had such a note in the footer.
- New creator: add to `recommended.publishers` (required for videos, the build stops without it), and add a logo only if it's verified (see site guide §6).
- Update the matching static collection page(s) for any added, edited or removed resource.
- New or changed explanations in a 3D scene: have every text checked a second time for wrong, misleading or unsafe statements **before** it is published. In editions 6.28 to 6.36 this came after publishing, and six live texts had to be corrected in 6.37.
- Removed resource: delete the record, add its id to `retiredResourceIds`, remove it from collection pages and programming paths.

## 2. Bump the edition (all of these, same version and date)

1. `release`: `version`, `updated` (e.g. `November 4, 2026`), `changes` (2–3 sentences).
2. `maintenance`: insert a new entry **at the top** with the same `version`, `date`, a one-line `review`, and the same `changes`.
3. `publicSite.updated`: same date.
4. `?v=` cache-busters on **every** HTML page (`controls-exchange-mark.svg?v=…`, `controls-exchange-logo.svg?v=…`): 4 places in `index.html`, 2 in each collection page, 1 in privacy/terms.
5. `privacy.html` and `terms.html`: "Updated <date>" line.
6. `README.md`: append a short paragraph, e.g. `Edition 5.39 adds …`. Keep the counts accurate (resources, direct videos, documentation references, credited publishers; `check-site.py` prints them).
7. Privacy and terms use `the-controls-exchange/tools/codex/legal.css` (edition 5.48); the generator writes their `<style>` and hash. Change `legal.css` only when those pages should look different. After bumping the edition, re-run `python3 the-controls-exchange/tools/render-worksheets.py` so the printable worksheet pages carry the new `?v=`.
8. `newInEdition`: `true` only on resources added in this edition. Set the previous edition's additions back to `false` (it shows as "New in this edition").
9. `publicSummary` on the new `maintenance` entry: one short, public sentence for the Home Change history. No internal process, private details, security specifics or names of who asked. Without it the edition is not listed.

Shortcut for steps 4, 5 and 7 plus all CSP hashes: `bash the-controls-exchange/tools/build-edition.sh start ../cx-work`, edit the four files there (steps 1–3), then `build-edition.sh apply ../cx-work`. It also writes Home into the page (`prerender.js`), so run it again after every change of the app, the styles or the data. By hand: after editing the data in `index.html`, render with `node the-controls-exchange/tools/codex/generate-public.mjs --output-dir <folder outside the repo>` and copy back only the `.html` files that differ. Editions 5.40 and 5.41 were released this way.

Dark theme and events (edition 5.48): after any visual change, run the axe pass in both themes (light, then with the `controls-exchange-theme-v1` storage key set to `dark`). If `404.html`'s CSS changes, rebuild its style with `theme-cli.mjs dark`. For BAS coming up, add only items whose date you read on the organizer's own page, add new link hosts to `APPROVED_HOSTS` and `security.approvedHosts`, and keep `events.reviewed` current.

Release-note voice: what changed, then what was preserved ("All N learning records, saved notes, IDs, source links and true addition dates are preserved.").

## 3. Verify

```bash
python3 the-controls-exchange/tools/check-site.py --fix-hashes
python3 the-controls-exchange/tools/check-site.py
node the-controls-exchange/tools/smoke-test.js
```

Both must end with 0 errors / "All pages loaded without errors". Also open the page and look at the area you changed (desktop and phone width).

Before publishing run everything: `bash the-controls-exchange/tools/run-all-checks.sh` (about 6 minutes on four cores, ends with "VERDICT passed").

Optional but recommended (edition 5.48):

```bash
# accessibility: install axe-core outside the repo, then
CONTROLS_EXCHANGE_AXE=/path/to/node_modules/axe-core/axe.min.js node the-controls-exchange/tools/smoke-test.js
# before/after screenshots against the live version
git worktree add --detach ../cx-before origin/main
node the-controls-exchange/tools/visual-compare.js ../cx-before . ../cx-compare
python3 the-controls-exchange/tools/visual-diff.py ../cx-compare
```

The diff lists how much of each view changed and writes before | after | changes images; anything Albert didn't ask for should be close to 0%.

## 4. Preview for Albert

- Take desktop (1440×900) and phone (390×844) screenshots of the changed area. `node the-controls-exchange/tools/smoke-test.js <folder>` saves Home screenshots to `<folder>`; capture the changed area separately if it isn't on Home.
- Show Albert the screenshots plus a short summary: what changed and what stayed the same.
- **Wait for Albert to say "publish".** If he asks for adjustments, make them, re-run the checks and preview again.

## 5. Publish (only after Albert says "publish")

- `bash the-controls-exchange/tools/publish.sh "Edition 6.22: <title>" <file with the description>` does the steps below and stops when a check has not passed, a private name is found or `main` has moved. It needs Albert's private word list (`CX_PRIVATE_NAMES`), which is not in this repository.
- Commit message style: `Edition 6.23: <what changed>`.
- `main` is live. Claude pushes its `claude/...` branch, opens a pull request and merges it into `main`, only after Albert's OK. (Codex, which used to commit to `main` directly, was retired on November 23, 2026.)
- GitHub Pages usually updates within a minute or two of the change reaching `main`.

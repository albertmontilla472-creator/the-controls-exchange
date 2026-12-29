# Working on The Controls Exchange

Instructions for AI coding agents. Albert Montilla (Smarty.ctrl) maintains this free BAS learning directory with Claude Code. Since November 23, 2026 Claude is the only assistant on the project (Albert cancelled Codex), and everything shared still lives in the repo.

**Before any change, read the project folder `the-controls-exchange/`**: `START-HERE.md` (where the project stands and how to continue), `site-guide.md` (how the site works), `release-checklist.md` (how to ship), `maintainer-profile.md` (Albert's preferences). Update those files when you learn something new.

## How Albert wants changes made (confirmed by Albert, November 3, 2026)

1. **Only make a change when you are absolutely confident it is what Albert wants.** If anything is unclear (wording, placement, which resource, how far the change should go), ask him first. A question is always better than a guess.
2. **Preview first.** Make the change on a branch or locally and run both checks. Then show Albert desktop and phone screenshots of the changed area and a short summary of what changed and what stayed the same. **Nothing reaches `main` (the live site) until he says "publish".** After that, publish it for him. Notes-only changes (this file, `CLAUDE.md`, `the-controls-exchange/`) need no screenshots, but tell him what you are recording. **Exception (Albert, December 16, 2026):** the weekly BAS coming up check publishes on its own once every check passes, then sends him the screenshots and summary. **Exception (Albert, December 26, 2026):** the rest of the simulator list (Siemens, Honeywell QronoX; he took iSMA off the list) and the version 6 homepage work may also be published as they are finished, once every check passes. Send him the screenshots and summary each time.
3. **Everything new must be findable from the top search bar** ("Find by name"). After adding a folder, resource, page or feature, search for its name and common spellings (e.g. "MSTP", "MS/TP", "BACnet IP") and make sure it comes up near the top. Folders with short tree labels get a full `searchLabel`; spelling variants go in the shared search normalizer (`searchName` in `index.html` and `tools/codex/search-matching.mjs`).
4. **Icons follow the Niagara Workbench "Lucid" theme** (Albert's choice, November 3, 2026): the colorful classic Workbench icon style, not the newer gray disk style. Since edition 6.26 the interface icons are small 3D objects in those colors, each with one short movement (Albert, December 27, 2026). Make originals; don't copy Tridium's files. Manufacturers' marks stay as they are and stand still. New brand/protocol folders use the owner's real mark, never a generic icon. Exception: everything under Program Simulators has no company logos (Albert, December 27, 2026; see `site-guide.md` 7d).

## Non-negotiables

1. **`main` is the live website** (GitHub Pages, repository root, no build step). Only verified changes that Albert has approved go to `main`.
2. **Do exactly what Albert asks and keep everything else as it is**: layout, Home order, colors, folder structure, icons. He has reversed unrequested redesigns. Ask before broader visual changes.
3. **Every inline `<script>`/`<style>` is pinned by SHA-256 in each page's CSP.** After editing any of them (including the resource JSON in `index.html`) run `python3 the-controls-exchange/tools/check-site.py --fix-hashes`. A stale hash blanks the site. No inline `style=""` or `on*=` attributes, no remote images, scripts or fonts.
4. **Resource ids are permanent** (`N`, `H`, `S`, `C`, `J`, `D`, `B` + number). Never renumber or reuse, including `retiredResourceIds`. Never rename the browser storage keys. Visitors' saved notes depend on both.
5. **Free, public, original-source learning only.** Nothing marked confidential and nothing whose publisher asks not to be linked (Albert, December 28, 2026). Credit the creator, link to the original, never rehost. No paid/gated material, affiliate links, ads, trackers or embeds. The only count of visits is `tools/codex/visits.mjs` with Umami and GoatCounter (Albert, December 28, 2026). `visits.html` is his own statistics page: link it from nowhere, and never write his GoatCounter key down. Link hosts must be in `security.approvedHosts`.
6. **Visible site changes ship as a new edition** (5.38 → 5.39): bump `release`, add a `maintenance` entry, update `publicSite.updated`, the `?v=` cache-busters on every page, privacy/terms dates and the README. See `release-checklist.md`. Changes limited to `the-controls-exchange/`, `AGENTS.md` and `CLAUDE.md` don't need an edition.
7. **The repository is public.** Never commit private details, credentials, customer or building information. Albert keeps a separate private backup. Public does not mean open source: `LICENSE.md` says all rights reserved. Never add an open source license or change the visibility unless Albert asks.
8. The daily automated review is **paused**. Don't restart it unless Albert asks.

## Verify before every push

```bash
python3 the-controls-exchange/tools/check-site.py
node the-controls-exchange/tools/smoke-test.js
```

Both must pass. Then check the changed area visually at desktop and phone widths.

## Editing the resource data

The JSON in `<script id="library-data">` round-trips exactly with `json.dumps(data, ensure_ascii=False, separators=(",", ":"))`. Load it, change it, write it back that way. Keep the flat fields identical to `metadata`. Update the matching static collection page(s) by hand.

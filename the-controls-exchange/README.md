# The Controls Exchange: project folder

Shared working notes for maintaining [The Controls Exchange](https://albertmontilla472-creator.github.io/the-controls-exchange/). Claude reads this folder before changing the site, so any session can pick up where the last one left off. (Codex worked on the project until November 23, 2026, when Albert retired it.)

This folder is **not part of the website's design or content**. But the repository is public and GitHub Pages serves every file, so anything here is publicly readable. Don't store private information here.

| File | Use it for |
| --- | --- |
| `START-HERE.md` | **Read first when picking the project up again.** Where it stands, how to continue, what runs by itself, what is kept outside. |
| `site-guide.md` | How the site is built: files, data model, CSP hashes, nav tree, icons, storage, writing style. Read before any change. |
| `release-checklist.md` | Step-by-step for shipping a new edition. |
| `maintainer-profile.md` | Who Albert is, project history, content and design preferences. |
| `codex-handoff.md` | Historical: the November 2026 prompts that moved Codex / ChatGPT knowledge into this folder. Codex is no longer used. |
| `weekly-events-check.md` | The weekly BAS coming up check: when it runs, its full instructions, how to set it up again. |
| `icons-manifest.json` | SHA-256 fingerprints and dimensions of every file in `icons/`. |
| `tools/check-site.py` | Static checks. `--fix-hashes` rewrites CSP hashes after editing inline code. |
| `tools/smoke-test.js` | Loads every page in headless Chromium (desktop and phone) and fails on errors. |
| `tools/build-edition.sh` | Takes the site apart into four editable files and puts it back together. |
| `tools/run-all-checks.sh` | Every test of the site, the 3D scenes and the simulators in one go. |
| `tools/publish.sh` | Commit, pull request, merge and live check. Only after Albert's "publish". Needs his private word list. |
| `tools/check-live.py` | Compares the live website with `main`, file by file. |
| `tools/check-links.py` | Opens the original page of every resource except YouTube and lists dead links. |
| `tools/test-*.js` | One test per area: Home, motion, search (`test-search-words.json`), each 3D scene, all scenes together. |
| `tools/*-model/` | The 3D models behind the pictures: Python scripts for Blender, with render commands in each README. `panel-model/kit.py` is shared. |
| `tools/scene-tiles/` | Makes the two pictures a scene shows in Explore in 3D. |
| `tools/codex/` | Public-safe rendering modules (originally written by Codex, now maintained by Claude), a write-free reproducibility check and extraction/draft-output commands. The folder keeps its name so existing references stay valid. |

Run both tools from the repository root before every push:

```bash
python3 the-controls-exchange/tools/check-site.py
node the-controls-exchange/tools/smoke-test.js
```

When you learn something new about how Albert wants the site run, or the site's structure changes, update the matching file here in the same commit.

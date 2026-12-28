# Start here: how to pick up this project

Everything needed to continue The Controls Exchange is in this repository. This page says where the project stands, how to continue and what is kept outside on purpose. Update it whenever one of those three changes.

## Where it stands (December 28, 2026)

- Live: **edition 6.29**, 1,612 resources, nine program simulators, eight 3D scenes. `python3 the-controls-exchange/tools/check-site.py` always prints the current edition, the counts and the next free ids.
- Live website = `main`. `python3 the-controls-exchange/tools/check-live.py` proves it file by file.
- In progress since December 27, 2026: (1) the 3D scenes get rebuilt so that they look and are set up like the real systems. Albert wants to see examples **before** these are published. The air handler is done (6.28): closed and open with a button for its panels, Albert saw it and said "I like it". The hot water plant is done too (6.29): baseboard in the room, pump between frames of strut, covers on and off. He wrote "I like the HWS now". The other seven are built and wait for his yes: chilled water plant (6.30), VAV box (6.31), control loop (6.32), MS/TP bus (6.33), inputs and outputs (6.34), building network (6.35) and the control panel on Home (6.36). They are all on the branch `claude/eager-darwin-cduxtb`, one on top of the other, and not on `main`. He got pictures of each one and a before-and-after sheet on December 28. If he wants only some of them, take the others out with `git show main:<file>`. (2) More of the page gets the 3D look and motion: the main folder pages (6.24) and the empty places (6.25) are done. The icons of the Nav tree, the folders and the menus followed in 6.26: small 3D objects that all move, except the manufacturers' marks. In 6.27 the circuit board bar came to the other four themes, each in its own colors. More of this may be published as it is finished.
- Other open ideas: more free lessons for Automated Logic, Classic Spyder, CIPer and Delta.
- The simulators get small fixes only. New simulator features wait until Albert asks for them.

## Continue in a new session

1. Open a Claude Code session with this repository attached. `CLAUDE.md` and `AGENTS.md` load by themselves.
2. Read `AGENTS.md` (rules), `site-guide.md` (how it works), `release-checklist.md` (how to ship) and `maintainer-profile.md` (what Albert wants and what he turned down).
3. Work on a `claude/...` branch. `main` is the live website and is changed only through a pull request.

```bash
# take the site apart, edit the four files, put it back together
bash the-controls-exchange/tools/build-edition.sh start ../cx-work
bash the-controls-exchange/tools/build-edition.sh apply ../cx-work

# every test of the site, the scenes and the simulators (about 6 minutes on four cores)
bash the-controls-exchange/tools/run-all-checks.sh

# after Albert's "publish": pull request, merge, live check
bash the-controls-exchange/tools/publish.sh "Edition <number>: <title>" <file with the description>
```

Needed on the computer: Node.js, Playwright with Chromium, Python 3 and `gh` with access to this repository. Optional: `npm install axe-core` outside the repository for the accessibility checks. Blender is needed only to change a 3D model; each model's README installs it as a Python module. All nine scene models were rendered again from the files in this repository on December 27, 2026.

## What runs by itself

**The weekly BAS coming up check**, Mondays 5:37 a.m. Eastern. Its instructions are in `weekly-events-check.md`. It is a scheduled task that wakes one particular Claude session, not a file GitHub runs. If that session is archived or deleted, the check stops. Then create it again from that file in a session that has this repository attached.

Nothing else runs on a schedule. The former daily review stays paused.

## Where things are

| You want to change | Look at |
| --- | --- |
| Lessons, folders, events, texts | `data.json` after `build-edition.sh start`, `site-guide.md` sections 4 and 5 |
| Look and behavior of the page | `styles.css`, `app.js`, `index.template.html` after `build-edition.sh start` |
| A program simulator | `tools/codex/simulators/`, `site-guide.md` section 7d |
| A 3D scene or the Home panel | `site-guide.md` sections 7e and 7f, models in `tools/*-model/` (each with its own README and render commands), tiles in `tools/scene-tiles/` |
| Icons and logos | `icons/`, `tools/codex/icons.mjs`, `icons-manifest.json`, `site-guide.md` section 6 |
| Search | `tools/codex/search-matching.mjs`, words to test in `tools/test-search-words.json` |
| Links that may have died | `tools/check-links.py` (YouTube is not included, it blocks many requests in a row) |

## What is kept outside on purpose

This repository is public, so three things are not in it. Albert keeps them.

- **The list of private names** that `publish.sh` searches for before anything goes out (`CX_PRIVATE_NAMES`). Without the list the script stops.
- **His screenshots and recordings** of real jobs. They were looked at to learn how a tool behaves and are never published.
- **Notes about sources that must not be used**, for example confidential manufacturer papers that turn up in a search. The rule for new sources: free, public, from the original publisher, no login, no confidentiality note, and `robots.txt` read before anything is fetched.

Passwords, keys and tokens are not needed anywhere in this project. If one ever shows up in a file, stop and tell Albert.

## If something breaks

- **The live page is blank:** almost always a stale CSP hash. Run `check-site.py --fix-hashes`, test, publish.
- **An edition was a mistake:** every edition is one commit on `main`. Revert that commit on a branch and publish the revert. `main` is protected against deletion and against rewriting its history, so older editions can't get lost.
- **GitHub Pages did not update:** look at the last "pages build and deployment" run under Actions, then run `check-live.py --wait`.

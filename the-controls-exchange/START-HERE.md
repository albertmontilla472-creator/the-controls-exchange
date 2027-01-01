# Start here: how to pick up this project

Everything needed to continue The Controls Exchange is in this repository. This page says where the project stands, how to continue and what is kept outside on purpose. Update it whenever one of those three changes.

## Where it stands (December 31, 2026)

- Live: **edition 6.85**, 1,691 resources, nine program simulators, twelve 3D scenes, fifteen field calculators, a dictionary of 256 BAS words with a reader for point names, sixteen trend patterns, fourteen wiring diagrams, points lists and checkout sheets for seven systems, a troubleshooting guide with 37 problems, a page that shows who is in command of a BACnet point, a sequence reader for seven systems. `python3 the-controls-exchange/tools/check-site.py` always prints the current edition, the counts and the next free ids.
- Live website = `main`. `python3 the-controls-exchange/tools/check-live.py` proves it file by file.
- The first eight 3D scenes and the control panel on Home are rebuilt after real installations (6.28 to 6.36, December 27 and 28, 2026). Albert saw a picture of each one before it went live. A new or changed scene follows the same way: research, model, picture to Albert, his yes, publish.
- In progress since December 27, 2026: More of the page gets the 3D look and motion: the main folder pages (6.24) and the empty places (6.25) are done. The icons of the Nav tree, the folders and the menus followed in 6.26: small 3D objects that all move, except the manufacturers' marks. In 6.39 the menu bar got two signal lines that cross like the X of the logo, the same in every theme, and the dark mode switch became a sun that turns into a moon. In 6.40 BAS coming up got tear-off calendar pads and every learning collection opens with a picture from one of the trainers. More of this may be published as it is finished.
- Edition 6.40 also added 65 lessons for the brands with the fewest (Delta 24, Automated Logic 12, Spyder 10, CIPer 6, and 13 for Niagara) and the folder CIPer Model 10.
- Home was improved in 6.41 (Albert asked for it on December 28, 2026 and said to publish without a preview): one building cut open leads to the eight trainers, the next three events, smaller tiles, a mixed list of recent lessons. See `site-guide.md` section 7e.
- Edition 6.42 is the first of the night of December 28, 2026 (Albert: work all night on the UI, Home, realness of the 3D scenes, features and proper web design, and publish as you go). Home opens at once, the beginner path has ticks, and the design rules are numbers with a test (`site-guide.md` section 7g). Edition 6.43 adds the field calculators on their own page (`site-guide.md` section 7h). Edition 6.44 adds the BAS words and the reader for point names (`site-guide.md` section 7i). Edition 6.45 opens the subfolders on every folder page and refreshes Controls news (`site-guide.md` section 7j). Edition 6.46 adds the trend patterns (`site-guide.md` section 7k) and a walk through the parts of every 3D scene. Edition 6.47 corrects about fifty details of the 3D scenes after a check against public documents of makers and associations (`site-guide.md` section 7l). Edition 6.48 adds the wiring diagrams (`site-guide.md` section 7m). Edition 6.49 adds the points lists (`site-guide.md` section 7n) and a search that forgives typing mistakes. Edition 6.52 fixes the ways through the site after three AI testers had tried it: Back, addresses of lessons, filters, search, one header for the field tools (`site-guide.md` section 7p). Edition 6.53 cleans up the look: headings, tree, lesson rows, headers (section 7q). Edition 6.54 adds the brand translator, the seventh field tool (section 7r). Edition 6.55 is the weekly events check of December 28. Edition 6.56 puts the folder of a brand first when only its name is typed.
- Visits: editions 6.58 and 6.59 count them (Umami and GoatCounter), Albert has his own statistics page, and `daily-visits-report.md` describes the report he gets every morning. See `site-guide.md` section 7t.
- Copyright: Albert wants the project protected against copying (December 28, 2026). `LICENSE.md` and Terms say all rights reserved. While the repository is public, anyone can still read and download it. A private repository needs a paid GitHub plan for the website, and the report links (issues, private vulnerability report) must change first. Albert decided on December 29, 2026 to keep the repository public with the copyright notice. Do not ask him again, and do not change the visibility unless he asks.
- The ninth 3D scene, a rooftop unit, came in 6.63. Albert picked it from a list on December 28, 2026 and said to publish as we go. See `site-guide.md` section 7x. In 6.64 it also got its place on the building on Home, a points list, a checkout sheet and a sequence. Edition 6.65 corrects the unit and the tool pages after three AI testers (newcomer, technician with a phone, HVAC expert) and a separate AI safety reading. No person has checked the rooftop texts yet. In 6.66 the checkout sheets can be filled in on the page (section 7z). 6.67 made the pages lighter for slow phones (section 7aa). 6.68 improved the checkout sheets after an AI tester had used them for a whole job, and added the section on the Privacy page that 6.66 had promised. 6.69 was tried in the engine of Safari (section 7ab). 6.70 made the trainers right for phones held sideways (section 7ac).
- Edition 6.71 replaces the small building on Home with a large one that is set up like a real building (Albert, December 29, 2026; `site-guide.md` section 7ad). The list sent to him on December 30, which he told Claude to do overnight: a fan coil trainer in 3D and fan coils on the tool pages (both in 6.72, `site-guide.md` section 7af), then a summer and winter switch, a clock for one day and "what happens if" for the building (6.73, section 7ag), and a pump and drive trainer (6.74, section 7ah). The list is done. In the same night the whole site was polished: words that explain themselves, addresses for the machines of the building, and the errors that three AI testers found (6.75, sections 7ai and 7aj). A second round went through saving, printing, the keyboard and the nine simulators (6.76, section 7ak). Edition 6.77: no yellow lines around the machines of the building, and the troubleshooting guide first among the job tools on phones. Edition 6.78: the energy recovery ventilator in 3D, and 6.79 brings it to the points list, the checkout sheet and the sequence reader (`site-guide.md` section 7al).
- The simulators get small fixes only. New simulator features wait until Albert asks for them. On December 31, 2026 he asked for the IRM simulator: people use it and he tests real logic with it, so the blocks and the tool must match the real one (edition 6.84, `site-guide.md` "Honeywell IRM"). Next is the ventilator with heating and cooling.

## Continue in a new session

1. Open a Claude Code session with this repository attached. `CLAUDE.md` and `AGENTS.md` load by themselves.
2. Read `AGENTS.md` (rules), `site-guide.md` (how it works), `release-checklist.md` (how to ship) and `maintainer-profile.md` (what Albert wants and what he turned down).
3. Work on a `claude/...` branch. `main` is the live website and is changed only through a pull request.

```bash
# take the site apart, edit the four files, put it back together
bash the-controls-exchange/tools/build-edition.sh start ../cx-work
bash the-controls-exchange/tools/build-edition.sh apply ../cx-work

# every test of the site, the scenes and the simulators (about 10 minutes on four cores)
bash the-controls-exchange/tools/run-all-checks.sh

# after Albert's "publish": pull request, merge, live check
bash the-controls-exchange/tools/publish.sh "Edition <number>: <title>" <file with the description>
```

Needed on the computer: Node.js, Playwright with Chromium, Python 3 and `gh` with access to this repository. For the test in Safari's engine: `apt-get install -y --no-install-recommends webkit2gtk-driver xvfb` (without it `test-webkit.js` says NOT TRIED). Optional: `npm install axe-core` outside the repository for the accessibility checks. Blender is needed only to change a 3D model; each model's README installs it as a Python module. All nine scene models were rendered again from the files in this repository on December 27, 2026.

## What runs by itself

**The weekly BAS coming up check**, Mondays 5:37 a.m. Eastern. Its instructions are in `weekly-events-check.md`. It is a scheduled task that wakes one particular Claude session, not a file GitHub runs. If that session is archived or deleted, the check stops. Then create it again from that file in a session that has this repository attached.

**The visits report**, every day at 6:41 a.m. Eastern. Its instructions are in `daily-visits-report.md`. Each report opens as its own new chat, with a push message to Albert's phone. It needs the GoatCounter key that Albert saved on the cloud environment.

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

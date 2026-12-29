# The weekly BAS coming up check

A scheduled task in Claude, not something GitHub runs. It wakes the Claude session that has this repository attached every **Monday at 5:37 a.m. Eastern** (`CRON_TZ=America/New_York 37 5 * * 1`). Albert set it up on November 27, 2026.

If that session is ever archived or deleted, the check stops without a message. To set it up again, open a session with this repository attached and say: "Create the weekly events check again from weekly-events-check.md". It must be bound to that session. A version that started a new session each time could not push (November 30, 2026).

Keep this text and the scheduled task the same. The instructions of the task:

---

Weekly "BAS coming up" check for The Controls Exchange, which Albert set up on November 27. It runs in this conversation because this session has the repository attached; the fresh-session version could not push. Since December 16, 2026 Albert lets this weekly events update publish without asking ("These updates you can publish without asking"); every other kind of change still waits for his "publish". Rules:

1. Start from the latest `origin/main` on the session's `claude/...` branch. Read AGENTS.md and the-controls-exchange/ notes for anything that changed since last week. If the branch holds an unpublished edition that is not an events update (other work waiting for Albert), don't publish it: build the events update on a separate branch from `origin/main` instead, or stop and tell Albert. Never push to `main` directly.
2. Research new upcoming building automation events and live training for the coming 12 months: shows and conferences, vendor webinars (Tridium/Niagara, Honeywell, Johnson Controls, Distech, Siemens, Trane, Belimo, BACnet International and similar) and free live sessions from established BAS educators. Add an item only if you read its date on the organizer's own official page. Skip items with no published date, partner-only or customer-only sessions, and facility-management or construction shows that aren't about BAS. State the cost as the organizer does. Never get around a site's bot block.
3. Re-check the dates of listed events, fix any that changed, and remove events that ended more than 30 days ago.
4. If nothing changed, tell Albert in one or two sentences that there are no new verified events this week, and make no changes.
5. Otherwise, add the changes as a new edition per release-checklist.md and site-guide.md section 7b:
   - permanent EV- ids
   - new hosts in both APPROVED_HOSTS and security.approvedHosts
   - README line
   - make sure every new event comes up in the top search under its name and common spellings
   Then run check-site.py, generate-public.mjs --check and smoke-test.js until all pass, and take desktop and phone screenshots of the BAS coming up page, light and dark, and look at them.
6. Publish only if every check passes and the screenshots look right: push the branch, open a pull request with `gh api` REST, squash-merge it into `main`, reset the branch to `origin/main` (force-with-lease), wait for the GitHub Pages deployment and confirm the live site shows the new edition. If anything fails or looks wrong, don't publish: push the branch and tell Albert what needs his attention.
   Events and news of Schneider Electric, Honeywell, Johnson Controls, Trane and Delta Controls get no link to the maker's site (`site-guide.md` section 7s). An event needs a link, so list it only when another organizer has a page for it. A news item may name its source as text.
7. Send Albert the screenshots and a short summary of what was added, changed and removed, with the official link for each new item, and say it is live (or why it isn't).

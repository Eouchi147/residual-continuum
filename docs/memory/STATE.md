# STATE · Residual Continuum

Where the project stands now. Rewrite this file so it is true today; do not append to it.

Last rewrite: 18 Nov 2026, from the repo, when main was at 613a87f (18 Nov 2026, 04:30 UTC: the daily discovery for 18 Nov).

## What it is

A field guide to the human past built around one pattern: rises and collapses, drowned coastlines, and knowledge lost and found. Every open question gets what is solid, the mainstream story, the challengers' case at its strongest, what would settle it, and two meters: the weight of evidence and how confident the textbooks sound. One page, index.html, plus api/ functions on Vercel: https://residualcontinuum.com. At each deploy tools/split.mjs moves the rooms and stories into files that load when opened (D60; README.md, Deploy).

## Where it stands

- The daily discovery: api/draft.js drafts one post a day from new archaeology news and papers on free models and commits blog/posts/<date>.json and blog/index.json to main (SETUP.md). vercel.json calls it at 04:30, 05:30, 06:30, 10:30 and 14:30 UTC, and a call that finds today's post already published skips (api/draft.js).
- The repeats: 48 posts from 26 Sep to 17 Nov used 22 distinct source links, so 26 posts re-used a link already posted. The fix merged on 17 Nov (PR #2, commit 7f8633f): a story already posted, by link or by title, is left out before the model picks (api/_seen.js).
- Its first live run, the 18 Nov post (commit 613a87f, 04:30 UTC), took a story never posted before: no earlier post has its link or its title. blog/index.json now carries source_url on 41 of its 49 entries, the new one and 40 recovered, each equal to the link in its post file; the 8 oldest entries (26 Sep to 8 Oct) are past the recovery window and keep only the outlet's name.
- Known limit of the fix: the same find told again in a new article, under a new link and a new title, still passes (1 of the first 48 posts, 7 Nov).
- Rooms on demand (22 Dec 2026, D60), on branch claude/project-thread-wzax2u, waiting for the owner's review. Slow phone test (4x CPU, 1.6 Mbps, 150 ms), before and after: first page 773 to 202 KB, Home usable 3.6 to 1.3 s, main heading 3.6 to 1.5 s, a shared story open 5.2 to 3.0 s. The very first paint, still a dark screen, comes about 0.2 s later.
- The site assistant (/api/ask) answers on free models only, re-picked from OpenRouter's catalogue every 30 minutes (SETUP.md).
- The studio: every hour Vercel Cron calls /api/studio?action=due; at each posting hour the next finished film from rc-render's films release goes to the connected networks, after the owner's yes in Approve each mode or on its own in Automatic mode (SETUP.md).
- The films are rendered in the separate rc-render repo.
- The redesign (7 Dec 2026): a unified glass navigation and design layer is on branch claude/project-thread-up0gfq, waiting for the owner to review the pull request (OPEN.md, item 3).
- The rule on faith (D40, 23 Dec 2026) is applied to the site, the queue and every AI writer (api/_faith.js).
- Two Vercel projects build every commit: residual-continuum serves residualcontinuum.com and holds the keys; residual-continuum-fdge has no keys and no domain of its own (OPEN.md, item 1).

## Not verified on 18 Nov

- The studio's posting state.
- Why the Phys.org feed returned no items in the health check of 17 Nov (OPEN.md, item 2).
- The fix on a second day, and on a day when the feeds hold nothing new: one live run is one data point; the offline tests cover both cases.

- 7 Dec 2026: third redesign pass (detail sweep, D8) pushed to PR #4; all 31 views checked, no script errors.

# STATE · Residual Continuum

Where the project stands now. Rewrite this file so it is true today; do not append to it.

Last update: 31 Dec 2026. One photo post a day goes out by itself since 1 Jan 2027, 120 of them ready to 30 April (D73). The catch-up sends the older films to Facebook again (D72). The posting queue holds the new films and the remakes (D67): 708 shorts and 54 long films still to post, all of them in the public stores films and films-2 (checked 27 Dec), at two shorts a day and three long films a week.

## What it is

A field guide to the human past built around one pattern: rises and collapses, drowned coastlines, and knowledge lost and found. Every open question gets what is solid, the mainstream story, the challengers' case at its strongest, what would settle it, and two meters: the weight of evidence and how confident the textbooks sound. One page, index.html, plus api/ functions on Vercel: https://residualcontinuum.com. At each deploy tools/split.mjs moves the rooms and stories into files that load when opened (D60; README.md, Deploy).

## Where it stands

- The daily discovery: api/draft.js drafts one post a day from new archaeology news and papers on free models and commits blog/posts/<date>.json and blog/index.json to main (SETUP.md). vercel.json calls it at 04:30, 05:30, 06:30, 10:30 and 14:30 UTC, and a call that finds today's post already published skips (api/draft.js).
- The repeats: 48 posts from 26 Sep to 17 Nov used 22 distinct source links, so 26 posts re-used a link already posted. The fix merged on 17 Nov (PR #2, commit 7f8633f): a story already posted, by link or by title, is left out before the model picks (api/_seen.js).
- Its first live run, the 18 Nov post (commit 613a87f, 04:30 UTC), took a story never posted before: no earlier post has its link or its title. blog/index.json now carries source_url on 41 of its 49 entries, the new one and 40 recovered, each equal to the link in its post file; the 8 oldest entries (26 Sep to 8 Oct) are past the recovery window and keep only the outlet's name.
- Known limit of the fix: the same find told again in a new article, under a new link and a new title, still passes (1 of the first 48 posts, 7 Nov).
- Rooms on demand (22 Dec 2026, D60). Slow phone test (4x CPU, 1.6 Mbps, 150 ms), before and after: first page 773 to 202 KB, Home usable 3.6 to 1.3 s, main heading 3.6 to 1.5 s, a shared story open 5.2 to 3.0 s. The very first paint, still a dark screen, comes about 0.2 s later.
- The site assistant (/api/ask) answers on free models only, re-picked from OpenRouter's catalogue every 30 minutes (SETUP.md).
- The studio: every hour Vercel Cron calls /api/studio?action=due; at each posting hour the next finished film from rc-render's films release goes to the connected networks, after the owner's yes in Approve each mode or on its own in Automatic mode (SETUP.md).
- Photo posts (D73): the same hourly run posts one a day at 13:00 UTC on Instagram, Facebook and TikTok, from studio/posts.json. The admin's Today page lists them and can hold any of them back; Settings has the switch and the hour (SETUP.md, Photo posts).
- The films are rendered in the separate rc-render repo.
- The redesign is live since 7 Dec 2026 (PR #4 merged).
- Content update: 105 cases, 27 people, 24 wonders, 156 map pins; December 2026 findings on 27 older pages; four new pages (Alexander's tomb, the Stone Hills, poison arrows, Sak Tahn Waax); 56 daily posts, each checked against its source; 20 corrections logged.
- Story bodies live in t/*.html. A new case also needs, in index.html: the structured-data list, tpl-map (with a new v), card, chip counts, map pin, planet row, gd-data and thread counts; plus api/cases.json and api/kb.json.
- The rule on the pyramids and on tone (D64, 25 Dec 2026) is applied to the site and the captions, and goes to every AI writer (api/_origins.js). Films that break it are on hold.
- The rule on faith (D40, 23 Dec 2026) is applied to the site, the queue and every AI writer (api/_faith.js); the points where scholars differ were settled on 27 Dec (D70).
- Pages for search and sharing (D30, live since 25 Dec 2026; all 495 sitemap addresses and 306 share pictures checked on the live site that day): api/page.js gives every story, room, daily post and film its own address, picture and sitemap entry; paths.js adds Share, the film and the follow links inside the guide. How it works: README.md, "Every story has a page of its own".
- Being found (D71, 27 Dec 2026): About page, llms.txt and llms-full.txt, icons as files, one publisher record, crawlers named in robots.txt, IndexNow once a day (api/_indexnow.js). The five social profiles share one picture, banner and bio (tools/brand.mjs).
- One Vercel project, residual-continuum, builds this repo: main only, no previews for claude/* branches (D61), and no build for a commit that changes only notes (D63). The spare residual-continuum-fdge is unlinked from GitHub since 25 Dec 2026.

## Not verified on 18 Nov

- Why the Phys.org feed returned no items in the health check of 17 Nov (OPEN.md, item 2).
- The fix on a second day, and on a day when the feeds hold nothing new: one live run is one data point; the offline tests cover both cases.

- 25 Dec 2026: posting works again. It had stopped because Meta cancelled the saved personal sign-in (password change or security reset), which Facebook and Instagram share. The studio now uses META_SYSTEM_TOKEN, a Meta system user key with no end date (SETUP.md). The 15:00 UTC short was opened on both accounts and is public. Films one network missed are sent there later by the catch-up (D50). 26 Dec: the first long film (656 seconds) is public on Facebook too, so the length fix is proven live.
- 21 Dec 2026: the Facebook fix for films over 90 seconds is live since 25 Dec (PR #7) (OPEN.md, items 6 and 7).
- 21 Dec 2026: engraved plates and off-centre layouts (D52) are live. To redraw a plate: python3 tools/plates.py <name>, then raise V in plates.js and ?v= in index.html and watch.html.
- 7 Dec 2026: third redesign pass (detail sweep, D8) pushed to PR #4; all 31 views checked, no script errors.
- 21 Dec 2026: the admin rebuilt as one dashboard (D43).

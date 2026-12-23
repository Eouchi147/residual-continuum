# DECISIONS · Residual Continuum

Every decision, with its date and reason. Append only: new decisions go at the bottom. To change one, add the new decision and mark the old one "SUPERSEDED on <date> by D<n>".

Seeded on 17 Nov 2026 from README.md and SETUP.md.

D1 · standing · Every open question shows what is solid, the mainstream story, the challengers' strongest case, what would settle it, and two meters (weight of evidence, how confident the textbooks sound). Source: README.md.

D2 · standing · Free models only, for the assistant and the daily drafter: the picker keeps models priced at exactly zero. Source: SETUP.md.

D3 · standing · Photographs load at runtime from Wikimedia Commons, with their licence checked and credited. Source: README.md, Deploy.

D4 · 17 Nov 2026 · The owner's standing instruction, in its public version, is installed as CLAUDE.md with project memory in docs/memory/; .vercelignore keeps both off the site because the repo root is served. Source: the owner's message of 17 Nov 2026.

D5 · 17 Nov 2026 · The daily discovery never posts a story it has already posted: a candidate with the same link or the same title as an earlier post is left out before the model picks, and each index entry keeps its source link and title. Reason: 26 of the first 48 posts re-used a link already posted. Source: PR #2 (commit 7f8633f), merged on the owner's approval of 17 Nov.

D6 · 7 Dec 2026 · One unified design layer at the end of the stylesheet in index.html: a single floating glass bar on large screens (brand, rooms, tools), a floating glass tab bar on phones, tinted-glass category cards, one chip row, one section rhythm, and the older rooms given the standard header. Blur stays on floating layers only (AUDIT.md finding 1). Reason: the owner asked for a unified, simple, modern navigation with light motion and liquid glass. Source: the owner's message of 7 Dec 2026; branch claude/project-thread-up0gfq.

D7 · 7 Dec 2026 · The site is guided as one journey of 13 core rooms (home, guide, cycles, living earth, cases, wonders, people, witnesses, faiths, long reads, map, play, method), defined as PATH in the "UNIFIED LAYER, part 2" script in index.html. Each room ends with a next-stop card; progress is kept only in the visitor's browser. Phone, tablet portrait, tablet landscape and desktop each get their own layout. Reason: the owner asked for a guided, premium, engaging experience with separate device versions. Source: the owner's message of 7 Dec 2026; PR #4.

## D8 · 7 Dec 2026 · Detail sweep (UNIFIED LAYER part 3)
Verdict stamps became level glass status pills (dark frosted on photos). Pastel photo placeholders became calm tinted dark gradients. Dashed boxes became solid hairline glass. Quiz answers, guide step pills, numbered goals, cosmic calendar readout, thread picks, search fields and scrolly case buttons share the same glass and gold language. Reason: the owner flagged the old sticker badges as outdated and asked for every component to feel new. Dashed lines that carry meaning in charts (gaps, links, thresholds) stay dashed.

## D9 · 7 Dec 2026 · Always land on Home
The site writes the current room into the URL hash, so a reload, restored tab or reopened app came back to the last room (Sam saw Cases on open). Now a room-only hash is honoured only on a fresh navigation (a shared link); reloads and restored tabs land on Home. Item links (#room/id) still reopen their story. Nothing auto-redirects to the last room; the journey only offers.

## D21 · 23 Dec 2026 · Seven old films are replaced by corrected versions
The owner chose "Replace them everywhere" for the films that called the land around Jerusalem Israel: drowned-coasts, sea-peoples, unpublished-finds, drowned-ledger, files-ledger, lf-atlantis-c2 and the long lf-atlantis. The new versions have the same name with -v2, so every network gets them as new posts. In studio/plan.json the old entries moved to `retired`: their past numbers still read, but they are never picked or sent again. An entry with `replaces` names the film it stands in for. The six short ones come right after the twelve New Evidence films.

## D40 · 23 Dec 2026 · Nothing here contradicts Islam
Standing rule from the owner: nothing Residual Continuum publishes may contradict Islam, with no bias or discrimination. After a full check the owner chose "Fix all the clear ones" for Parts 1 and 2 of the list. What changed:
- A first human pair and Adam: Matter of faith, no verdict. The crucifixion: who reports it, what the Quran says (4:157 to 158), not rated. Jesus as a historical person stays Established.
- No earlier species is called our ancestor or relative; the finds, dates and other kinds of human stay.
- A line only scripture can speak for is stamped Matter of faith, for every tradition alike. Ruins, dates and theories keep their grades, and a case stamp now says what it rates ("The 600,000", "The dam", "Shisr fort").
- Living scriptures in Witnesses carry no grade.
- api/_faith.js holds the rule for every AI writer; the daily writer also refuses a draft that uses the banned wording.
- studio/plan.json: 9 old films whose spoken words break the rule moved to `retired` with `hold: true`. The names ending in -v2 are the corrected versions to come.
Points where Muslim scholars differ are the owner's to decide and were not touched.

## D50 · 23 Dec 2026 · The poster works for reach: catch-up on, teasers off, ledgers last
The owner asked for as many views as possible. Read that day in YouTube Studio (1 Oct to 22 Dec) and on the Instagram profile (all 130 reels):
- Instagram: 57,151 views from 130 reels. YouTube: 23,674 views. Instagram had posted nothing since 2 Dec.
- The roughly 30-second teasers of the long films: 12 of them in YouTube's top 50, a median 25% stayed to watch. The other 35 Shorts in the top 50: median 67%. On Instagram none of about 30 teasers reached 1,000 views; 29 of about 98 other films did.
- Ledger films on Instagram: 9 to 14 views each.
So: teasers stop (long.teaser false; the chapter clips stay, they hold viewers), ledgers go to the end of the queue, and a film one network missed is sent there later (api/_reach.js). Instagram covers are taken at 2 seconds, because the films open on an empty or black frame. AI captions with an unfilled "[YouTube link]" are dropped. The pace of new films and the posting hours did not change.

## D51 · 23 Dec 2026 · TikTok goes through Zernio
The owner chose Zernio's free plan over Buffer, Upload-Post and leaving TikTok out. Reason: TikTok keeps posts from our own unaudited app private, and its rules exclude tools that only serve their owner's accounts; Zernio's documentation says videos go out public, with no monthly limit. Built in api/_zernio.js behind the TikTok panel that already existed. It posts nothing until the owner has added the key, pressed Connect and saved the choices for scheduled posts. Posts carry TikTok's AI label (AI voices; TikTok says the label does not affect distribution). Tested only against a simulated Zernio.

## D10 · 7 Dec 2026 · Speed and accessibility pass
The 1,700-entry bibliography moved to t/sources.html and loads when the method room opens, on search focus, or from a #bib- reference link (which used to route to Home by mistake). Google Fonts load without blocking first paint. /t/ chunks get a one-year immutable cache (URLs are versioned). Throttled phone test (4x CPU, 1.6 Mbps, 150 ms, brotli): first paint 840 to 592 ms, DOM ready 5.15 to 4.57 s, initial transfer 659 to 585 KB, DOM nodes 46.5k to 41.2k. Accessibility: verdict pills take their colour from the surface (were unreadable on dark story stages in light theme), light-theme gold buttons and small gold labels now pass 4.5:1, skip link focuses the room heading instead of routing to Home, #main is the main landmark, two accessible names now match their visible text. axe-core finds no WCAG A/AA violations on 16 rooms. Next big speed step, not done: split the heaviest rooms (earth, atlas, faiths, reads, map) into on-demand files; that changes how room scripts start, so it needs its own pass.

## D11 · 17 Dec 2026 · Footer credit for Busier.ca
The owner asked for a "Website by Busier.ca" link on all his websites. It is the last small link in each room footer of index.html (26 footers, class ft-fix) and in the nav of watch.html, a normal link to https://busier.ca. Nothing else changed.

## D20 · 22 Dec 2026 · Twelve New Evidence shorts go first in the posting queue
The owner approved the twelve films with the new narrators and their captions. They sit at the front of studio/plan.json (codes 17.01 to 17.12); everything else moved down by twelve, in the same order. The films are in rc-render's films release. How they are made: rc-render, shorts/HOWTO.md.

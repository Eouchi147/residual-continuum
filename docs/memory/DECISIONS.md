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

## D10 · 7 Dec 2026 · Speed and accessibility pass
The 1,700-entry bibliography moved to t/sources.html and loads when the method room opens, on search focus, or from a #bib- reference link (which used to route to Home by mistake). Google Fonts load without blocking first paint. /t/ chunks get a one-year immutable cache (URLs are versioned). Throttled phone test (4x CPU, 1.6 Mbps, 150 ms, brotli): first paint 840 to 592 ms, DOM ready 5.15 to 4.57 s, initial transfer 659 to 585 KB, DOM nodes 46.5k to 41.2k. Accessibility: verdict pills take their colour from the surface (were unreadable on dark story stages in light theme), light-theme gold buttons and small gold labels now pass 4.5:1, skip link focuses the room heading instead of routing to Home, #main is the main landmark, two accessible names now match their visible text. axe-core finds no WCAG A/AA violations on 16 rooms. Next big speed step, not done: split the heaviest rooms (earth, atlas, faiths, reads, map) into on-demand files; that changes how room scripts start, so it needs its own pass.

## D11 · 17 Dec 2026 · Footer credit for Busier.ca
The owner asked for a "Website by Busier.ca" link on all his websites. It is the last small link in each room footer of index.html (26 footers, class ft-fix) and in the nav of watch.html, a normal link to https://busier.ca. Nothing else changed.

## D20 · 22 Dec 2026 · Twelve New Evidence shorts go first in the posting queue
The owner approved the twelve films with the new narrators and their captions. They sit at the front of studio/plan.json (codes 17.01 to 17.12); everything else moved down by twelve, in the same order. The films are in rc-render's films release. How they are made: rc-render, shorts/HOWTO.md.

## D40 · 21 Dec 2026 · The admin is one simple dashboard
The nine-room console became three pages (Today, Films, Results) plus Settings and an Ask panel. Today leads with one list of everything that waits for the owner, built in api/_pilot.js (needsYou). Nothing records which old tools were used, so the kept set is a judgement: posting, approving, fixing, films, results, connections. Left off the pages, with their code still running: the AI's journal, playbook, experiments, trend radar, weekly review, the daily comment drafts and the follow-and-join list. The poster (api/_poster.js, api/_nets.js) is untouched. TikTok's by-hand panel, the YouTube test upload and the policy line stay, because the platforms' reviews of the app rely on them. Reason: the owner found the console very complicated and asked for a renewal, not a reskin. Source: the owner's message of 21 Dec 2026.

## D41 · 22 Dec 2026 · None of the old admin tools come back
Asked which of the tools left off the dashboard to restore, the owner chose "None, keep it simple". This confirms the set in D40. Source: the owner's answer of 22 Dec 2026.

## D42 · 22 Dec 2026 · Visitors and views lead the Results page
The owner asked for the numbers, visitors and views, in the admin. Results now opens with website visitors, page views and visits (today, 7 days, 30 days) and video views by network; Today shows the same week in short. Limits, written on the page: YouTube counts every video, Facebook and Instagram count the newest 40, TikTok and X are not counted. A network that could not be read says so instead of showing 0.

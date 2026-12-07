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

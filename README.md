# Residual Continuum

**History is older and stranger than you were taught.** A field guide to the human past built around one pattern: rises and collapses, drowned coastlines, and knowledge lost and found. Every open question gets what is solid, the mainstream story, the challengers' case at its strongest, what would settle it, and two meters: the weight of evidence and how confident the textbooks sound.

Live: https://residualcontinuum.com

## What is inside

| View | Contents |
|---|---|
| Home | A scroll story: the Great Pyramid is built chapter by chapter, with callouts and a running tally of what is documented and what is still unexplained |
| Living Earth | 49 turning points over 4.5 billion years: climate, animals, plants, the planet and humans side by side, a live globe that changes era by era, four gauges (temperature, CO2, oxygen, sea level) with uncertainty, and the Earth's one-day clock |
| Cycles | 13 ages over 300,000 years (rise, fall, reset), an interactive chart with Greenland temperature and sea level, and a long read for each age |
| Open Cases | 105 cases in twelve groups, among them the Lost Ice Age World, Mysteries of the Earth, Impossible Megaliths, Peoples of the Sacred Texts, and Legends and Relics. Sacred-text cases also rate each text's own words line by line |
| Faiths | Twelve religious traditions in their own words: their claims (faith kept apart from testable history), how their scriptures reached us with a six-part textual record that starts with how close each text stands to its founder and whether it keeps the founder's own language, and where they meet: 14 shared themes, 20 shared figures and 14 lineages |
| Long reads | Two full, footnoted investigations (the flood horizon, Göbekli Tepe) in their own reading room with progress and contents |
| Wonders | 24 deep dives with animated step-through drawings, counters, timelines and rated debates |
| People | 27 real people known from bones, footprints, letters and complaints |
| Witnesses | How ancient and sacred texts survived (Quran, Hebrew Bible, New Testament, Vedas, Homer, Gilgamesh and more), plus 22 texts and finds |
| How we weigh evidence | The rules, the two meters, when the experts were wrong, when the challengers were wrong, and every source |
| Map, Play, Lab | 156 map pins, a quiz and guess-the-year game, and interactive data |

Weight of evidence: Established, Strong evidence, Plausible, Mixed record, Open question, Awaiting discovery, Ruled out.

Navigation: Home, Guide, Cases, Wonders, Explore. On large screens they sit inside one floating frosted-glass bar with the brand, saved stops, search and theme; on phones the same rooms are a floating glass tab bar with a liquid pill that slides to the room you open. Everything else lives under Explore. A journey of 13 core rooms runs through the site: every room ends with a "next stop" card, the bar carries a journey ring that opens the whole map, long rooms get a sticky section index, every sub-room has a way back, and a returning visitor is offered the room they left. Progress stays in the browser (localStorage key rc-journey). Every card opens as a full-screen story sheet; the browser Back button closes it. Deep links work: `#articles/case-lost-civilization`, `#timeline/age-05`, `#faiths/faith-islam`, `#reads/read-2`.

## Speed and motion

Story bodies travel as inert text and are only built when opened, so a phone lays out about 14,000 elements instead of about 59,000, and switching to Cases takes about a quarter of a second instead of four seconds on a throttled phone. Motion uses a small bundle of Anime.js v4 (MIT, licence included in the page): a field of time on the home page that ripples from the centre and from your touch, headlines that rise word by word, springy navigation and cards that glide when you filter. Everything is transform and opacity only, pauses when out of sight, and switches off for people who ask their device for reduced motion.

## Every story has a page of its own

The guide is one page, so every story, room, daily post and film also has its own address, title, description and share picture. `api/page.js` draws them when they are asked for, from the same files the guide uses, so nothing is built and a correction to the guide is a correction there too.

| Address | What it is |
|---|---|
| `/case/atlantis`, `/wonder/…`, `/person/…`, `/age/…`, `/earth/…`, `/witness/…`, `/faith/…` | One story, with the text its sheet shows, its film, and what to read next |
| `/cases`, `/wonders`, `/people`, `/ages`, `/living-earth`, `/witnesses`, `/faiths` | A room, with every story in it as a link |
| `/read/method`, `/read/corrections`, `/read/the-deluge-horizon`, … | The rooms that are read rather than browsed, and the two long reads |
| `/daily`, `/daily/2026-12-22`, `/daily/feed.xml` | The daily discovery and its feed |
| `/films`, `/film/otzi` | The films, each with its sources and its story |
| `/v/17.08` | The short link in a film's caption: goes to its story, or to its film page |
| `/links` | The page to put behind "link in bio" |
| `/about` | Who publishes this, how a verdict is reached, how it is made |
| `/llms.txt`, `/llms-full.txt` | The site in plain words, for AI assistants: a short guide, and every story with its claim and verdict |
| `/sitemap.xml` | All of it, for search engines |

- **A film's story.** A film finds its story by id (`sea-peoples` and `case-sea-peoples`), by `"story": "case-…"` in `studio/plan.json`, or by the hand-checked list in `api/_social.js`. A corrected or remade film with `"replaces"` takes the story of the film it replaced.
- **Where to follow.** The five accounts are pinned in `api/_social.js` (`PINNED`); `false` hides one. The same list tells search engines which accounts are ours, there and in the head of `index.html`.
- **The mark.** `tools/brand.mjs` draws the site's icons, the logo that search engines read, and the pictures for the social profiles (`docs/brand/`, not served).
- **Share pictures.** `og/` holds one card per story, room and long film, drawn by `tools/share-cards.mjs` with the engraved plates. Run it after a title, a claim or a verdict changes, or a story is added. A card that no longer matches the site is never used: the room's card stands in.
- **Verdicts.** A verdict leaves a story only when the story states the claim it rates. Share pictures and link previews print that claim beside it; lists show the guide's own "The claim: ..." label. Texts, faiths and people carry none outside their own story.
- `paths.js` and `paths.css` add the Share button, the film and the follow links inside the guide.

## Deploy

Edit `index.html` (and `api/` when the assistant changes), commit to `main`, and Vercel deploys automatically. `index.html` holds every room and works by itself when opened from the repository. At each deploy Vercel runs `node tools/split.mjs`, which writes the served site to `dist/`: a first page with Home only, one file for each other room (`r/<room>.html`) and one for each story (`r/s/<id>.html`), fetched when a reader opens them. If `index.html` no longer looks the way the script expects, the deploy log says `split: SKIPPED` with the reason, and the whole page is served as before.

To try the served site: `node tools/split.mjs /tmp/site`, then serve `/tmp/site` with any static server. A script that only one room needs goes in `<script data-room="<room>">`. A script that decorates rooms should run once at load and again on the event `rc:room`, whose `detail` is the room that has just arrived.

Photographs load at runtime from Wikimedia Commons with their licence checked and credited.

Environment variables for the assistant and the daily drafter are listed in SETUP.md.

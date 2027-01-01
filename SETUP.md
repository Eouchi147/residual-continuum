# The daily discovery and the assistant: setup

## What runs by itself

| Piece | File | When |
|---|---|---|
| Site assistant ("Ask") | `api/ask.js` | on every question |
| Daily discovery (the blog) | `api/draft.js` | every day at 04:30 UTC; the calls at 05:30, 06:30, 10:30 and 14:30 UTC publish only while the day's post is still missing (Vercel Cron, `vercel.json`) |
| Free-model picker | `api/_models.js` | used by both |

**Models are free only.** Every 30 minutes the picker reads OpenRouter's public catalogue, keeps models priced at exactly zero, leaves out specialists (safety, code, finance, music) and tiny models, and ranks the rest by lab track record, size, recency and OpenRouter's own uptime figures, then adjusts by how fast and reliable each has actually been for this site. Requests are hedged across the top few, and `openrouter/free` is the last resort. Every request also carries a price cap of zero, so OpenRouter refuses rather than bills. Check the current ranking at `https://residualcontinuum.com/api/ask` (GET).

## How the daily discovery works

1. Reads the newest stories from ScienceDaily (archaeology, ancient civilizations, early humans), HeritageDaily and Phys.org, plus new journal papers from CrossRef.
2. Every story already posted (the same link or the same title as a post in `blog/index.json`) is left out (`api/_seen.js`), then the best free model picks the single most fascinating new find for this site.
3. The full story is read, any DOI in it is checked against CrossRef (a DOI that does not resolve is dropped).
4. A story whose page cannot be read in full is skipped and the next one is tried: with only a headline to go on, the models invent the rest.
5. The model writes the article in the site's voice, and `api/_check.js` compares it with the source. A name or number that is not in the source, copied wording, lower-case writing, proof language or an email address: the draft is thrown away and another model writes it. One stray sentence outside the opening is cut instead.
   An openly licensed Wikimedia Commons image is attached with its credit, but only when its file name carries the site's name. No image beats a wrong one.
6. Two small files are committed to the repository: `blog/posts/<date>.json` and `blog/index.json`. Vercel redeploys and the entry appears on the Daily discovery page and on Home. `index.html` is never touched.

Every entry says it was written with a free AI model from the linked source. To correct one, edit its file in `blog/posts/` on GitHub.

## Environment variables (Vercel, Settings, Environment Variables)

| Name | What |
|---|---|
| `OPENROUTER_API_KEY` | your OpenRouter key |
| `GITHUB_TOKEN` | fine-grained token, this repository only, **Contents: Read and write** |
| `GITHUB_REPO` | `Eouchi147/residual-continuum` |
| `CRON_SECRET` | any long random string; Vercel Cron sends it back automatically |
| `CONTACT_EMAIL` | optional, used only in CrossRef's polite-pool URL, never shown |
| `FREE_MODELS_PREFER` | optional, free model ids to try first |

## Checking it

* `https://residualcontinuum.com/api/draft?check=1` shows whether the feeds are reachable, the keys are present and the GitHub token can write. It reveals no secret and writes nothing.
* To run it now: Vercel, the project, Settings, Cron Jobs, **Run**.
* OpenRouter's free models allow a limited number of requests per day on an account with no credit; adding a small credit once raises that limit a lot while the models stay free.

# Being found, shared and followed

How the pages work is in README.md, "Every story has a page of its own". What needs a person:

1. **Google.** Done on 25 Dec 2026: `residualcontinuum.com` is a domain property in Google Search Console and `https://residualcontinuum.com/sitemap.xml` is submitted. The sitemap keeps itself up to date. The proof of ownership is the `google-site-verification` TXT record in the domain's DNS on Vercel: keep it, because without it Google ends the access.
2. **Bing, and the search engines that listen with it.** `api/_indexnow.js` tells them about new pages once a day (08:00 UTC, from the hourly job) through IndexNow; the proof is the file at the root of the site named after its key, so keep that file. After a change that touches many pages, send everything once: signed in to `/admin`, POST `/api/studio?action=indexnow` with the header `x-rc: 1`. Bing Webmaster Tools, which shows what Bing lists, needs the owner's sign-in and can import the site from Search Console.
3. **Brave Search** takes single addresses by hand at https://search.brave.com/submit-url. It checks that a person is there, so the owner does it.
4. **AI assistants.** `robots.txt` lets every assistant in, by name. `/llms.txt` and `/llms-full.txt` are drawn from the site's own text, so they never need an edit. Google has said that it does not use llms.txt.
5. **Bio links.** Put `https://residualcontinuum.com/links` in every social profile, ending in the network's mark for the visit counter: `/links?from=yt`, `fb`, `tw` (X), `ig` or `tt`. Done on all but TikTok, which has no link field until about 1,000 followers.
6. **Follow links.** The addresses are pinned in `api/_social.js` (`PINNED`). Open `https://residualcontinuum.com/api/page?k=ways` to see what the site shows.
7. **Profile pictures and banners.** `docs/brand/`, drawn by `tools/brand.mjs`.
8. **Share pictures.** After a new story, or a changed title, claim or verdict: `node tools/share-cards.mjs` (it needs Playwright's Chromium), then commit `og/`. It draws only what changed.
9. **A new film.** If its id does not match a story's id, add `"story": "case-…"` to its entry in `studio/plan.json`, so its caption link and its page lead to that story.

`https://residualcontinuum.com/api/page?k=check` counts what the pages can see: stories, posts, films, share pictures and the long films' stills. A file the pages read must be in `includeFiles` in `vercel.json`, or it is missing on the live site only.

# The Studio: the console and the AI social poster

`/admin` (not linked anywhere) is the owner's dashboard. It has three pages, and Settings behind the button at the top right:

| Page | What it is for |
|---|---|
| Today | What needs the owner (posts to approve, a network that refused a film, the AI's ideas and requests, comments left to the owner), the next film, the posting switch (Off, Ask me first, Automatic), the week, and the daily discovery |
| Films | Every film: watch it, post it, play it next, hold it back, edit its words. TikTok's by-hand panel and YouTube's private test upload are inside each film |
| Results | Website visitors and page views (today, 7 days, 30 days), video views by network, followers, the most watched films, what is working, the goals |
| Settings | Posting times (shown in the owner's own time, kept in UTC), networks, what the AI may do, what it should know, the log |

**Ask** opens the AI from any page.

**Comments.** About every three hours the studio reads new comments under its own Facebook and Instagram posts and answers up to 3 a run, 10 a day (`api/_engage.js`; the voice, the facts and the checks are in `api/_replies.js`). Before a word is written, `api/_talk.js` settles who is talking to whom: the studio answers only what is said to it, stays out of every quarrel, stops when somebody signs off or after two replies in one thread, and is silent when unsure. One exception: when viewers talk calmly among themselves and a fact would help, it may add that fact once, to everybody. `node tools/talk.test.mjs` checks these rules, the quarrel of 31 Dec 2026 included. What it leaves to the owner appears on Today, with a suggested reply where there is one. A dry run that sends nothing: POST `/api/studio?action=engage_try` with `{"text": "the comment", "film": "the film's id"}`, signed in; `"style"` tries another instruction text without a deploy. Add `"talk": [{"who": "us" or a name, "text": "...", "to": "a name"}]` to try a whole conversation, and POST `engage_run` with `{"what": "replies", "dry": true, "since": 0}` to rehearse on the real live comments: both send nothing and work with the switch off. What it stayed out of, and why, is in `engage` under `quiet`.

Files: `admin.html`, `api/studio.js` (the one endpoint), `api/_pilot.js` (what the dashboard reads), `api/_studio.js` (store, session, dials, plan), `api/_nets.js` (one module per network), `api/_poster.js` (the hourly poster), `api/_director.js` (the AI's actions and chat), `api/_explorer.js` (its daily thinking), `studio/plan.json` (the films in posting order, with their captions and sources).

The earlier console also showed the AI's journal, playbook, experiments, trend radar and weekly review, the daily list of videos to comment on, and the follow-and-join checklist. They are no longer on a page. The code behind them still runs, and its endpoints in `api/studio.js` are unchanged.

## How it posts

Every hour Vercel Cron calls `/api/studio?action=due`. At each posting hour (UTC, set in the console) the next film is chosen: films you pinned first, then the plan's order, among the films the render farm (`Eouchi147/rc-render`, release `films`) has finished. In **Ask me first** mode the post waits for your yes in the console; in **Automatic** it goes to every connected network on its own. A network still processing a video is finished on the next run, never uploaded twice. A film already on a network is never sent there again.

**Catching up.** A film counts as done once one network has it, so a network that was down used to miss it for good. Twice a day (`catchup.hours`, 01:00 and 17:00 UTC unless changed) `api/_reach.js` takes one film that already went out somewhere and sends it to those of Instagram, Facebook and YouTube that lack it, the most watched first. What went out on Facebook before 23 December 2026 counts as missing there, because the Meta app was not public yet and nobody could see it (D72). In Approve each mode it waits for your yes like any other post. A film with `"hold": true` in `studio/plan.json` is never picked, here or in the main queue. The short teasers of the long films are off (`long.teaser`), and the ledger films go last (DECISIONS, D50).

**TikTok** goes through Zernio (`api/_zernio.js`), because TikTok keeps posts from an unaudited app private and does not audit tools that only serve their owner. To turn it on: (1) sign up at zernio.com and connect the TikTok account there; (2) make an API key in Zernio and put it in Vercel as `ZERNIO_API_KEY` (Production), then redeploy; (3) in the console, Networks, TikTok, press Connect; (4) open any film, and in its TikTok panel choose who can watch and what viewers may do, then press "Use these choices for scheduled TikTok posts". Nothing is posted before step 4. From then on each new film goes to TikTok too, and catching up sends it the older ones. To stop, switch TikTok off in the console. Posts carry TikTok's AI label, because the narrators are AI voices. If Zernio holds several TikTok accounts, name ours in `ZERNIO_TIKTOK`.

### Photo posts
One a day at 13:00 UTC, on Instagram, Facebook and TikTok, by the same hourly run (api/_posts.js). The words are in tools/posts/*.txt, the pictures are drawn from them, and studio/posts.json is the list the studio reads.

- **The switch and the hour**: admin, Settings. **Hold one back**: admin, Today, Photo posts.
- **When they go out**: only in Automatic mode, on their own date, within ten hours of the set time. A missed day is not caught up.
- **A new batch**: write the posts in tools/posts/, put the photos in one folder as `<key>_0.jpg` with a credits.json, and run `FONTS=<unpacked @fontsource fonts> PICS=<photos> SATS=<satellite views> node tools/posts.mjs`. It refuses nothing by itself but lists every fault: long dashes, faith and pyramid rule, Israel for the land, too many tags, no question, a missing photo.
- **Where the pictures live**: commit social/ on the branch, take the number of that commit, run the script again with `BASE=https://raw.githubusercontent.com/<owner>/<repo>/<commit>/social/`, then remove social/ in the next commit and squash the pull request. Older posts that have not gone out yet must be in the new batch too, because there is one base for all.

## What you set up once (Vercel → residual-continuum → Settings)

| What | Where |
|---|---|
| `ADMIN_PASSWORD` | Environment Variables: the console's password, long. Redeploy after. |
| A store | Storage → Create → Upstash Redis (free) → connect to this project. It sets `KV_REST_API_URL` and `KV_REST_API_TOKEN` itself. |
| `CRON_SECRET`, `OPENROUTER_API_KEY` | already set for the daily discovery and the assistant |

## Each network's app keys (Environment Variables), then Connect in the console

| Network | Variables | The app |
|---|---|---|
| YouTube | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google Cloud OAuth client (web), YouTube Data API v3 on. NOOR's client works: add the redirect URI the console shows. Until Google's free API audit is passed, uploads stay private. |
| Facebook + Instagram | `META_APP_ID`, `META_APP_SECRET` | Meta app with Facebook Login; NOOR's app works. Add the redirect URI. Instagram must be a professional account linked to the Residual Continuum Page. |
| Threads | `THREADS_APP_ID`, `THREADS_APP_SECRET` | the Threads use case of a Meta app |
| X | `X_CLIENT_ID`, `X_CLIENT_SECRET` | developer.x.com app, OAuth 2.0, Web App, read and write |
| TikTok | `ZERNIO_API_KEY` | an account at zernio.com with our TikTok connected (free for two accounts); see "TikTok" below. `TIKTOK_CLIENT_KEY` and `TIKTOK_CLIENT_SECRET` still work without it, but TikTok keeps those posts private until it audits the app |
| Pinterest | `PINTEREST_APP_ID`, `PINTEREST_APP_SECRET` | developers.pinterest.com app; video pins need Standard access |
| Bluesky | none | an app password, typed into the console |

Optional: `PUBLIC_HOST` (the domain links point to; set it to `residualcontinuum.com` once the domain is live), `FB_PAGE_NAME` or `FB_PAGE_ID`, `PIN_BOARD_NAME`, `FARM_REPO`.

### Access that does not run out

| Network | How long access lasts | What to do |
|---|---|---|
| Facebook + Instagram | `META_SYSTEM_TOKEN` has no end date and is not tied to a person. A token from Connect has no end date either, but dies when that person changes their password or loses their profile or their role on the Page | In Meta Business settings: Users, System users, add one, give it full control of the Page, the Instagram account and the app, then Generate token with expiration "Never" and the `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `pages_read_user_content`, `pages_manage_engagement`, `read_insights`, `business_management`, `instagram_basic`, `instagram_content_publish`, `instagram_manage_comments` and `instagram_manage_insights` permissions. Save it in Vercel as `META_SYSTEM_TOKEN` (sensitive, Production) and redeploy. It is used before the Connect token |
| YouTube, TikTok, X | short tokens, renewed by the poster on its own | nothing, unless the owner removes the app or the network refuses a renewal: then Connect again |

Every hour the poster checks each connected network's access and writes one line, `studio: {...}`, to Vercel's runtime logs: the mode, the hours, each access and the last posts with their errors. A lost access is also written once to the console's log.

Tokens won by Connect are kept in the store, sealed with AES-GCM under a key derived from `CRON_SECRET`; no token is ever shown in the console or sent to a page.

## The Director (the AI)

Free OpenRouter models only, through `api/_models.js`. It reads the whole studio and answers in Ask; it can pin, hold, reorder, write captions per network and change the posting hours. While "Make small changes on its own" is off in Settings, every change waits for your yes on Today; when it is on, the AI makes non-publishing changes itself. Anything that publishes (post now, approve a slot, switching to Automatic) always waits for you.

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

## D60 · 22 Dec 2026 · Rooms and stories load when opened
index.html stays the one source for every room; tools/split.mjs cuts it up at each deploy (vercel.json, buildCommand) and falls back to the whole page if it meets anything unexpected. Reason: the page had grown to 773 KB on the wire and a slow phone could not use it for 3.6 seconds. Rejected: splitting the source itself, because the daily work, the film renderer and api/page.js all read the whole index.html. Consequences: the first HTML no longer carries the text of the rooms, so search engines read it from the pages of api/page.js (D30, pull request 12); a script that touches a room must also listen for rc:room.

## D11 · 17 Dec 2026 · Footer credit for Busier.ca
The owner asked for a "Website by Busier.ca" link on all his websites. It is the last small link in each room footer of index.html (26 footers, class ft-fix) and in the nav of watch.html, a normal link to https://busier.ca. Nothing else changed.

## D12 · 21 Dec 2026 · The daily writer may only say what its source says
All 82 daily posts were checked against their sources. Free models had invented places, institutions, dates and measurements, mostly when the story page could not be read, and copied source wording at other times. 29 posts were rewritten, others corrected, 28 repeats removed (one entry per find), unrelated images removed. api/_check.js now refuses a draft with names or numbers missing from the source, or copied wording; unread stories are skipped; the minimum length dropped from 380 to 170 words, because a floor rewards padding.

## D13 · 21 Dec 2026 · December 2026 findings, and what counts as solid
The Greenland platinum spike and the age of Monte Verde moved from solid to disputed, because each now has a published challenge. No verdict changed. Alexander's tomb enters as an open question, not a find: no name, coffin or body is reported and nothing is peer reviewed. Findings known only from press or project reports are described as reported.

## D14 · 22 Dec 2026 · The land around Jerusalem is called Palestine
Owner's standing rule, applied to the site, the daily posts, the assistant and every writing prompt (api/_land.js). Reading taken: it is about naming the land. Official names (Israel Antiquities Authority, Israel Museum), titles of cited works, quotations, the state as an actor (its courts, its government) and the ancient people and kingdom of Israel keep their wording, because changing those would make a source or a fact wrong.

## D52 · 21 Dec 2026 · Engraved plates and off-centre layouts
Every room gets one drawing of its own (a "plate"): a real object modelled in 3D or measured from published figures, redrawn as banknote-style lines, set off centre and running off the edge. 33 drawings, each in a dark and a light version, in images/plates, made by tools/plates.py (tools/engrave.py is the toolkit; tools/ is not deployed). plates.css and plates.js are separate files loaded after the main style, so they do not collide with edits to index.html. The plate replaces the faded photo behind the room title; photos stay on every card. Card grids use uneven column widths. Measured plates (Great Pyramid section, Stonehenge plan, the skyline, gear teeth) use figures already on the site; the clay tablet and papyrus marks are patterns and are captioned as such. Reason: the owner asked for many more really well made asymmetric visuals throughout the project (21 Dec 2026).

## D20 · 22 Dec 2026 · Twelve New Evidence shorts go first in the posting queue
The owner approved the twelve films with the new narrators and their captions. They sit at the front of studio/plan.json (codes 17.01 to 17.12); everything else moved down by twelve, in the same order. The films are in rc-render's films release. How they are made: rc-render, shorts/HOWTO.md.

## D30 · 22 Dec 2026 · Every story gets its own address
Until now the whole site was one address to a search engine, and every shared link showed the same title with no picture. api/page.js now draws a page for each story, room, text room, daily post and film on request, from the site's own files (no build step, nothing generated to go stale). Decided with it:
- A verdict leaves a story only when the story states the claim it rates. Share pictures and link previews print the claim beside it; lists use the guide's own "The claim: ..." label. The first draft of the share cards read "Quran: Mixed record"; texts, faiths and people now carry no verdict outside their own story.
- Film to story pairs are matched by hand (api/_social.js). A film whose subject no page covers has no pair and keeps its own page.
- Follow links come from the accounts connected in the console; only YouTube is pinned, because only that address was checked.
- Search engines are asked to keep a film's page only when the film plays there, or when no story covers it. Chapter clips are left out of the index.
- Captions link to the film's own short address, /v/<code>, with ?from= so the visit counter can say which network sent the reader.
- The browser files are named paths.js and paths.css: ad blockers hide files and classes called social or share.

## D43 · 21 Dec 2026 · The admin is one simple dashboard
The nine-room console became three pages (Today, Films, Results) plus Settings and an Ask panel. Today leads with one list of everything that waits for the owner, built in api/_pilot.js (needsYou). Nothing records which old tools were used, so the kept set is a judgement: posting, approving, fixing, films, results, connections. Left off the pages, with their code still running: the AI's journal, playbook, experiments, trend radar, weekly review, the daily comment drafts and the follow-and-join list. The poster (api/_poster.js, api/_nets.js) is untouched. TikTok's by-hand panel, the YouTube test upload and the policy line stay, because the platforms' reviews of the app rely on them. Reason: the owner found the console very complicated and asked for a renewal, not a reskin. Source: the owner's message of 21 Dec 2026.

## D41 · 22 Dec 2026 · None of the old admin tools come back
Asked which of the tools left off the dashboard to restore, the owner chose "None, keep it simple". This confirms the set in D43. Source: the owner's answer of 22 Dec 2026.

## D42 · 22 Dec 2026 · Visitors and views lead the Results page
The owner asked for the numbers, visitors and views, in the admin. Results now opens with website visitors, page views and visits (today, 7 days, 30 days) and video views by network; Today shows the same week in short. Limits, written on the page: YouTube counts every video, Facebook and Instagram count the newest 40, TikTok and X are not counted. A network that could not be read says so instead of showing 0.

## D61 · 25 Dec 2026 · One merge, one deploy
The owner asked for the lowest possible Vercel cost: every merge to main and every preview is a paid build. So waiting pull requests are gathered into one before merging, branches named claude/* build no preview (vercel.json, git.deploymentEnabled), and changes are tested locally with node tools/split.mjs. The spare project residual-continuum-fdge is unlinked from GitHub. Source: the owner's message of 25 Dec 2026.

## D62 · 25 Dec 2026 · No mixing with other kinds of human, no DNA of theirs in us
The site, the queue and the AI writers no longer say that early humans had children with Neanderthals, Denisovans or any other kind of human, or that people today carry their DNA. Removed from Many Kinds of Human, The Great Awakening (its section on mixing is gone), Denisovan Giants, The Other Humans, the myth entry, the home page, the glossary, the dating guide, the quiz and one daily post's picture. Kept: the finds, their dates, genomes read from old bones, and Denny, whose parents were a Neanderthal and a Denisovan. On hold in studio/plan.json: lf-denisovans, lf-denisovans-c3, and denisovan-giants, whose narration makes the claim although its caption does not. The rule for the writers is in api/_faith.js. Source: the owner's answer of 25 Dec 2026, "Yes, take it out everywhere".

## D63 · 25 Dec 2026 · A commit that changes only notes builds nothing
vercel.json, ignoreCommand: when everything since the last deployed commit is in docs/ or a .md file, Vercel skips the build. A redeploy by hand of the live commit still builds, so new keys can be picked up. The daily post still builds once a day, because it changes the site. Source: the owner's cost rule of 25 Dec 2026.

## D64 · 25 Dec 2026 · The age and the builders of the pyramids stay open
Owner's standing rule: never state as fact that the pyramids are 4,500 years old or that pharaohs built them; we do not know for sure, and they might be older. Reading taken: a date or a builder is given to whoever holds it ("Egyptologists date it to", "credited to Khufu"), with the evidence, and the pyramids are never a flat yardstick ("older than the pyramids"). That they are older is not stated as fact either. Applied to the site, the captions, watch.html and two daily posts. The claim that the Great Pyramid is far older than Khufu moved from Ruled out to Awaiting discovery: nothing dated supports it, but what we have shows work in Khufu's reign, not the first stone. The rule for every AI writer, with the tone the owner asked for (open to the impossible, history as rises and falls), is in api/_origins.js, and the daily writer refuses a draft that breaks it. On hold in studio/plan.json until corrected versions exist: oldest-wreck, malta-temples, underworlds-ledger, giza-ledger, orion, osiris-shaft, shigir-idol, jericho, lf-orion and its c4, lf-sphinx and its c2, lf-egypt-tech and its c2, lf-malta-temples and its c2. Source: the owner's message of 25 Dec 2026.

## D65 · 25 Dec 2026 · The first twelve new films join the queue
Nine shorts (19.07, 19.15, 19.24, 20.02, 20.08, 20.09, 18.01, 18.07, 24.05) after the corrected films, and three long films (25.02, 25.14, 25.17) after lf-amazon-cities. Asked which of them could post, the owner answered that everything should be done without waiting for them. Every other new film still waits for the owner's yes. Each Short's caption now ends its text with "Follow for a new case every day.". Found on the way: "hold" in the plan was ignored for long films; nextLong now respects it.

## D66 · 26 Dec 2026 · The corrected shipwreck film takes the old one's place
oldest-wreck (17.03) used the pyramids as a fixed date. Its corrected version, oldest-wreck-v2, has that sentence taken out and nothing else changed in the words, so the owner's yes to the New Evidence films covers it. It takes the same place in studio/plan.json and is no longer on hold; the old file stays in the release and never posts. Its file is in the release `films` since 26 Dec, 02:50 UTC (rc-render shorts/publish/shipwreck-corrected.json). Found while checking: five long drafts still showed a flat pyramid date on a drawn time line, though the narration was clean, so labels and drawings are checked too.

## D67 · 27 Dec 2026 · The new films and the remakes join the queue
The owner said yes to posting the 500 new shorts, the 21 new long films and the 87 remakes, a few at a time. This replaces every earlier note that these films wait for a yes, the 28 corrected drafts included. studio/plan.json gains 545 shorts and 51 long films (12 of the 521 were already in it): 869 and 87 in all. Order: after the films already first in line (17.xx, the seven Palestine versions, the launch set), the strongest questions first; two films on one subject, or of one series, are kept apart; one remake in every four posts; ledgers last. The older films follow.
- Each remake replaces its old film: the old one is on hold and keeps its page. The long lane starts with the remake of a film whenever there is one.
- lf-denisovans-c2 is on hold too: it says Neanderthals and Denisovans had children together, which is close to what D62 took out.
- 19.91 has the id nan-madol-v2, because an older film already uses nan-madol.
- The films on hold for the pyramid rule stay on hold.

## D70 · 27 Dec 2026 · The points where scholars differ, settled
The owner said yes to the last part of the faith list (D40). Applied to the site, the queue and the films:
- No grade on hadith, on the sira or on "scientific facts" in the Quran: the rows on the Islam page and the Bukhari scores are gone, the text says what each side holds.
- Noah's flood: "ruled out" is gone. Geologists find no single worldwide layer; Muslim scholars hold both readings (71:1, 71:26).
- Joshua: the hadith of the sun held back for Yusha is on the page (Musnad Ahmad 14/65; Sahih al-Bukhari 3124; Sahih Muslim 1747). The eclipse of 1207 BCE is two scientists' reading, and only that reading is rated.
- Al-Hijr: Sahih al-Bukhari 3378 and 3379 added. Sana'a: the under-text fits the tradition's own reports of companions' copies.
- No film invites viewers to choose or taste alcohol: 22.05, 22.15, 22.47, 22.49, 22.98, and 22.34, found by the same check. The history stays.
- No figures in the Moon film, no body on the Shroud, no caliph in the Alexandria film.
- The Quran's share picture is a whole bound book (plate codex), not a torn roll.
Eleven films get a corrected version, <id>-v2, in the old one's place in studio/plan.json; the old one is on hold. A -v2 film posts only once its file is in the release. Source: the owner's answer of 27 Dec 2026.

## D71 · 27 Dec 2026 · One face everywhere, and the site speaks to assistants
The owner asked for everything that makes the project findable, for socials that look premium and match, and for an llms.txt. Done:
- One mark (a sun on the horizon and its reflection in a ring), one headline ("History is older and stranger than you were taught.") and one bio on YouTube, Instagram, Facebook, TikTok and X. tools/brand.mjs draws all of it, and the site's icons and logo. No pyramid stands beside the headline, because of the pyramid rule.
- The old bios said "weighed fairly"; the old picture was a small sun in a thin ring; the old banner line was "The past, weighed."
- Search engines get one record for the publisher with its five accounts, real icon files, an About page, and the short answer of each case in its structured data. About repeats what the terms and the method page already said, nothing new.
- Assistants: robots.txt names them and lets them in, training crawlers included, as before; llms.txt and llms-full.txt are drawn from the site.
- New pages are announced through IndexNow once a day.

## D72 · 30 Dec 2026 · Facebook gets the older films again
Until 23 Dec 2026, 15:27 UTC the Meta app was unpublished, so everything the studio had posted on Facebook could be seen only by people with a role on the app: 163 reels with a median of 0 views. The 14 posted since 25 Dec have a median of 268. So a Facebook post from before that moment counts as missing (neverSeen in api/_studio.js), and the catch-up sends those films again, the most watched first. Films on hold and replaced films stay out, as before.
Why it matters for followers: of 117 Instagram reels read that day, the 76 films of about two minutes brought 75 of the 78 follows; the 12 new ones of about one minute brought 1. The two groups differ in age and topic too, so this is a lead to test, not a proof. Those longer films are exactly what the catch-up sends.

## D73 · 31 Dec 2026 · Posts as well as films
The owner asked for photo and text posts besides the films, months of them, tied to the time of year, and for all of it to go out with nobody doing anything and at no cost. Done in the project's own studio, not in Meta's planner: the hourly run that posts the films also posts one photo post a day on Instagram, Facebook and TikTok.
- 120 posts, 1 January to 30 April 2027, one a day at 13:00 UTC, two hours before the first film. Words: tools/posts/*.txt. Pictures: drawn by tools/posts.mjs, 1080 by 1350. The studio's list: studio/posts.json.
- Every post ends in a real question, because comments are what a post can earn that a film does not. No "tag a friend", no "comment YES": Facebook lowers posts that beg.
- At most five hashtags (Instagram's limit). TikTok gets the pictures as a photo post without music.
- Photos are free ones from Wikimedia Commons, each credited on the picture and in the caption, and satellite views from Copernicus Sentinel-2. No photo is made by an AI.
- The pictures live in this repository's history, not on the site: they were committed in folder social/, taken out again in the next commit, and are served from raw.githubusercontent.com by the first commit's number ("base" in studio/posts.json). The pull request keeps that commit. So the site carries no extra weight and there is no store to pay for.
- A day that is missed stays missed. A post is tried three times for a passing fault; where the network may have taken it but gave no answer, it is never sent again, so nothing appears twice.
- X is left out (it is switched off and costs money), and YouTube has no way in for community posts. Threads, Pinterest and Bluesky stay out, as the owner said on 1 Oct 2026.
Source: the owner's two messages of 31 Dec 2026.

## D74 · 31 Dec 2026 · The automatic replies answer in the voice the owner approved
The owner approved nine replies word for word, chose to keep the automatic ones on, and then asked for the automatic ones "to reply like you". Done in api/_replies.js:
- The approved replies are the examples of tone. A reply answers what was said, gives the viewer what is right, adds one fact, and often ends with one short question. It is in the viewer's language and at most 400 characters.
- More comments get an answer: corrections, disagreement, short real reactions and criticism of the AI voice, not only questions and praise. Spam, bare emoji and pure insults are still skipped.
- Facts come from the post, its sources and our own pages. Code refuses a number or a name that is not in them, and the standing rules on faith, land and the pyramids. A second, different model then lists the claims in each reply and must point at the words the facts do not carry; the first version, which judged the whole reply, refused good ones for their tone in the live trial of 31 Dec. Two refusals and the comment goes to the owner.
- Faith, politics, health, the law, money and people still go to the owner, now with a suggested reply on the Today page that can be changed and sent from there.
- Picture posts are read as well as films. Still at most 3 a run and 10 a day, on Facebook and Instagram only: the project has no way in for YouTube and TikTok comments, so those are answered by hand.
Source: the owner's messages of 31 Dec 2026.

## D75 · 31 Dec 2026 · Replies: confident and unbothered
The owner, on seeing the first replies: more assertive and confident from now on, made to engage and hold attention, a little savage when a comment deserves it. Then, on a sample that ended in "Your move": it sounded angry. No insults, no needless tension; unbothered at all times, with the facts "in a nice packaged savage way". Then: the voice on social follows the voice of the site and the films, no judgement, only the facts, everything there for people to weigh; and savage to trolls and to those who deserve it. And funny where it fits. The aim is reach and following. Replaces the calm tone of D74; the nine replies already posted stay as they are. In api/_replies.js:
- Two gears. Almost everybody gets the facts, laid out to weigh, with no verdict on them or their idea. Trolls and insults, which used to be skipped, get one dry savage line and a fact; slurs, threats and hate are still skipped.
- New examples. The fact does the damage and the words stay nice. No apology, no dare, no quarrel, and a light question about the subject that makes a viewer want to answer.
- Somebody who writes back under one of our replies gets an answer too, at most twice in one thread. On 31 Dec two of nine did within three hours, and nothing was reading it.
- A joke is never about the person. A family memory gets plain warmth.
- Still true: nothing misleading, no invented crowd, and no "comment YES" bait, which Facebook lowers.
- Bolder wording needs harder checks: two models read each draft and either can stop it, up to three drafts, and code refuses a copied example, quarrel words and the wrong language. In the trial a bold draft had claimed the dodecahedra have "no flat base", which our sources do not say.
Source: the owner's messages of 31 Dec 2026.

## D76 · 1 Jan 2027 · Replies: only what is said to us
On 31 Dec 2026, 21:01 UTC, the studio answered a line one viewer had written to another in the middle of their quarrel (the Sea Peoples film, Facebook). Since D75 it took the last message in any thread where we had spoken as meant for us. The owner had the replies paused at once (21:07 UTC), then asked for them back, refined: reply relevantly to what is directed at us, stay out of fights, and never answer something not said to us, unless it is to bring a fact, with a little fun where it fits. Changes D75's line on people who write back. In api/_talk.js:
- Code reads tags, who wrote, and which message a line hangs under, and sorts every line into said to us, said to somebody else, or not marked. When in doubt: silence.
- A quarrel between viewers closes the whole thread for the studio, even for a line that names us. A goodbye, a thanks or a bare yes is left as the last word. Never more than two of our replies in one thread, hand-written ones included.
- In any conversation two models then read the whole of it, and each can keep us out for a fight or a goodbye. An unmarked line needs both to say it was for us.
- Viewers talking calmly among themselves: one fact for everybody, once, an hour after their last line, only if both models see that it would help. No "you", no question, no side, no names. Never on faith or politics.
- The reply is written and checked with the conversation in view, and a checker now also refuses a reply that does not answer what was said. Just before sending, the thread is read again; if it moved on, nothing is sent.
- On Facebook the reply goes under the very message it answers.
- The first rehearsal on live comments opened an answer about surgery "25,000 years ago" with "Same year either way: 25,000 BC, 25,000 BCE", taken over from an example. So: the line on BC and BCE exists only when somebody raises it, an example about the same subject is not shown to the writer, six words in a row or the same opening as an example is refused, and "years ago" can never turn into "BC". A redraft is told every earlier fault.
- What was left alone is listed with the reason (action engage, "quiet"), not sent to the owner as work.
Source: the owner's messages of 31 Dec 2026.

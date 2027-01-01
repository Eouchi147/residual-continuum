# LESSONS · Residual Continuum

Every mistake and the rule it earned. Append only, dated.

Seeded on 17 Nov 2026 from AUDIT.md and the daily posts.

L1 · undated (AUDIT.md) · A backdrop blur over a flat background costs GPU time and shows nothing. Rule: blur only where the content behind it varies (the bottom nav). Source: AUDIT.md, finding 1.

L2 · undated (AUDIT.md) · text-wrap: pretty means different things in each browser engine. Rule: safe to ship, never something to depend on; balance on headings only. Source: AUDIT.md, finding 2.

L3 · undated (AUDIT.md) · Removing old code with a non-greedy regex stopped at the first `});` and left a fragment that broke the whole script. Rule: remove code with brace-balanced edits, and run node --check after every scripted edit. Source: AUDIT.md.

- 23 Dec 2026: Instagram reels went out for two months with blank or black covers, because the API takes the first frame unless told otherwise. Rule: after the first post on any network, open the profile and look at it the way a visitor does.

L60 · 22 Dec 2026 · The first deploy of tools/split.mjs failed (ERR_FS_CP_EINVAL): it copied the repository into a folder inside itself, and it had only been tried with an output folder outside the repository. Rule: run a build step exactly as vercel.json runs it, default output folder included, before pushing.

L4 · 17 Nov 2026 · The duplicate check read a field the writer never stored: index entries carry source as the outlet's name, the check reads source.url, so it never fired and 26 of 48 posts repeated a link. Rule: test a guard against the stored data, not against the shape the writer meant. Source: api/draft.js as it stood before PR #2 (lines 339 and 374), blog/index.json.

L5 · 21 Dec 2026 · "Never invent" in a prompt did not stop free models inventing: the 10 Dec post moved an Austrian find to Hungary, with a made-up museum and year. Rule: check generated text against its source in code, never write from a headline alone, and never set a word minimum that the facts cannot fill.

L6 · 21 Dec 2026 · Image search on loose terms attached a jackdaw to a French dig and local people to an elephant find. Rule: attach an image only when its file is named after the site; otherwise show none.

L7 · 21 Dec 2026 · Three published cases were missing from the assistant's reading list, and the case counts in README and api/ask.js were stale (57 and 99, with 102 live). Rule: a new page is finished only when every list and count that names it is updated in the same commit.

L8 · 21 Dec 2026 · The Facebook poster chose between Reels (3 to 90 seconds) and a Page video by reading f.dur, but studio/plan.json carries dur for the 168 chapter clips only. All 145 main Shorts run 104 to 272 seconds (measured from the release files), so each was sent to the Reels endpoint, which does not take them. Rule: when a guard reads a field, check that every kind of record has it; measure the file when it does not. Source: api/_nets.js, studio/plan.json.

L40 · 23 Dec 2026 · The first list of lines about human descent named 12 places; reading every row found about 60 more ("including us", "our family", "your arm is a remodelled fin"). Rule: when a standing rule arrives, search for the idea in every wording, page by page, before saying how many lines break it.

L30 · 22 Dec 2026 · A label that is fair next to its explanation can be false on its own: "Mixed record" rates a claim about dating, but alone on a share card it reads as rating the Quran. Rule: before a label leaves its page, ask what it says to someone who sees nothing else. Source: tools/share-cards.mjs, first contact sheet.

L31 · 22 Dec 2026 · A branch cut from a local origin/main that had not been fetched missed a merge and gave wrong counts and false 404s. Rule: git fetch before branching and again before pushing; the daily discovery moves main every day.

L32 · 22 Dec 2026 · Every film card lost its picture on the Vercel preview while it looked right locally: the page function only sees the files listed in vercel.json includeFiles, and images/watch was not listed. Rule: a file a function reads goes in includeFiles, and the preview is checked before calling a page done. Source: /api/page?k=check, field stills.

L33 · 21 Dec 2026 · The old console put a network's whole post in the caption box, and shape() added the sources, link and hashtags again to whatever was saved, so an edited caption carried them twice. Rule: edit only the film's own words (editable() in api/_pilot.js) and show what is added after them. Captions saved before this may still hold the doubled lines; opening the film shows them.

L61 · 26 Dec 2026 · After a rule was applied to every line spoken in the films, five long drafts still broke it: a drawn time line marked the pyramids at a flat 4,500 years. Four remakes also still named the builders as fact in passing. Rule: check the labels, drawings and titles of a film too, and read a corrected film once more from start to finish. Source: rc-render, jobs pyramid-rule-2 and pyramid-rule-3.

- 27 Dec 2026: the studio's own AI (dial "ai": act) set the posting hours from two a day back to one at 07:03 UTC, two days after the owner chose two. Its standing notes listed the hours as its lever. Rule: when the owner fixes a setting, write it in the studio AI's notes too, and read the dials back at every check, not only the posts.

L62 · 27 Dec 2026 · /films and /links, the address in every social bio, answered 500 from the day the studio first published a long film by itself (26 Dec) until this fix: two sorts read the date from watch.html, and such a film has none there. Local tests passed because no posting record is read locally. Rule: test the pages with a stand-in posting record too, open /links and /films on the live site after every change to films, and ask Google's live test, which is what found it. Errors in api/page.js are now logged.

L63 · 30 Dec 2026 · For two months the studio logged Facebook posts as sent, and the median reel had 0 views, because the Meta app was never published. Nobody compared views across networks. Rule: a post counts as out only when the network shows it to a stranger; when one network reads near 0 for weeks, look for the cause before making more films.

L64 · 1 Jan 2027 · The studio answered a line one viewer wrote to another, in the middle of their quarrel. The rule "the last word in a thread is for us" had only been tested on threads of two. Rule: before anything speaks in public by itself, rehearse it on real conversations of three or more people, and when it is not clear who is meant, stay silent. By hand too: no reply into viewers' arguments.

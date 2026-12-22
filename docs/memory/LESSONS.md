# LESSONS · Residual Continuum

Every mistake and the rule it earned. Append only, dated.

Seeded on 17 Nov 2026 from AUDIT.md and the daily posts.

L1 · undated (AUDIT.md) · A backdrop blur over a flat background costs GPU time and shows nothing. Rule: blur only where the content behind it varies (the bottom nav). Source: AUDIT.md, finding 1.

L2 · undated (AUDIT.md) · text-wrap: pretty means different things in each browser engine. Rule: safe to ship, never something to depend on; balance on headings only. Source: AUDIT.md, finding 2.

L3 · undated (AUDIT.md) · Removing old code with a non-greedy regex stopped at the first `});` and left a fragment that broke the whole script. Rule: remove code with brace-balanced edits, and run node --check after every scripted edit. Source: AUDIT.md.

L4 · 17 Nov 2026 · The duplicate check read a field the writer never stored: index entries carry source as the outlet's name, the check reads source.url, so it never fired and 26 of 48 posts repeated a link. Rule: test a guard against the stored data, not against the shape the writer meant. Source: api/draft.js as it stood before PR #2 (lines 339 and 374), blog/index.json.

L30 · 22 Dec 2026 · A label that is fair next to its explanation can be false on its own: "Mixed record" rates a claim about dating, but alone on a share card it reads as rating the Quran. Rule: before a label leaves its page, ask what it says to someone who sees nothing else. Source: tools/share-cards.mjs, first contact sheet.

L31 · 22 Dec 2026 · A branch cut from a local origin/main that had not been fetched missed a merge and gave wrong counts and false 404s. Rule: git fetch before branching and again before pushing; the daily discovery moves main every day.

L32 · 22 Dec 2026 · Every film card lost its picture on the Vercel preview while it looked right locally: the page function only sees the files listed in vercel.json includeFiles, and images/watch was not listed. Rule: a file a function reads goes in includeFiles, and the preview is checked before calling a page done. Source: /api/page?k=check, field stills.

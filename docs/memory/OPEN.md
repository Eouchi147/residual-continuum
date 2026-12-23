# OPEN · Residual Continuum

Everything unfinished, each with its next step and whose move it is. When an item closes, delete it here, and add a line to DECISIONS.md if a decision closed it.

Seeded on 17 Nov 2026.

1. **A second Vercel project builds this repo.** residual-continuum-fdge deploys every commit with no keys and no domain of its own; residualcontinuum.com is served by the project residual-continuum. Next: the owner disconnects or deletes the spare project. Whose move: the owner.
2. **The Phys.org feed returns nothing.** The health check of 17 Nov (/api/draft?check=1) read 60, 60, 60 and 100 items from the other four feeds and 0 from Phys.org. Next: check the feed address in api/draft.js. Whose move: Claude.
3. **The redesign waits for review.** A unified frosted-glass bar, phone tab bar, tinted cards, motion, and the guided journey (next-stop cards, journey map, section index, welcome back, ripples, per-device layouts) are on branch claude/project-thread-up0gfq, PR #4. Next: the owner checks the Vercel preview and merges the pull request (a merge to main deploys). Whose move: the owner.
4. **Facebook and Instagram posting, live check.** The Facebook length fix is tested against simulated Meta replies only. Next: after the merge, retry one failed Facebook post in the console and read the result. Instagram's own failures, if any, are not known: the console's log is locked to the owner. Whose move: the owner, then Claude.
5. **Films Facebook missed.** A film that reached another network counts as done, so the poster never offers it to Facebook again. Next: decide whether to send the missed ones, and how many a day. Whose move: the owner.
6. **dc-bamberg is 435 MB.** Instagram takes 300 MB at most, so it needs a smaller render in rc-render. Whose move: Claude.
7. **Meta API v21.0 expires on 21 Jan 2027**, and Meta calls graph-video.facebook.com deprecated. Expired versions fall forward to the next one, so posting should not stop that day. Next: read the v22 to v26 changelogs, then move api/_nets.js. Whose move: Claude.
8. **Posting stopped on every network (owner, 23 Dec 2026).** Checked: production deployments are ready, the store answers, the 12 newest films are on the release and none was ever downloaded, so no network got as far as fetching one. Facebook and Instagram share one token, so one lost sign-in stops both; the cause is not confirmed, because the posting log is locked. Next: merge PR 7, read the hourly `studio:` line in Vercel's logs, and have the owner add META_SYSTEM_TOKEN (SETUP.md). Whose move: the owner, then Claude.

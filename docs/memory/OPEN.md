# OPEN · Residual Continuum

Everything unfinished, each with its next step and whose move it is. When an item closes, delete it here, and add a line to DECISIONS.md if a decision closed it.

Seeded on 17 Nov 2026.

1. **A second Vercel project builds this repo.** residual-continuum-fdge deploys every commit with no keys and no domain of its own; residualcontinuum.com is served by the project residual-continuum. Next: the owner disconnects or deletes the spare project. Whose move: the owner.
60. **Rooms on demand waits for review.** Merge it last, after pull requests 8, 10 and 12. Next: after 12 is on main, bring main into the branch and open /api/page?k=check on its Vercel preview: stories 252, cards 311, stills 35. After the merge, read the deploy log for "split: SKIPPED". Whose move: Claude for the check, then the owner merges.
2. **The Phys.org feed returns nothing.** The health check of 17 Nov (/api/draft?check=1) read 60, 60, 60 and 100 items from the other four feeds and 0 from Phys.org. Next: check the feed address in api/draft.js. Whose move: Claude.
3. **The redesign waits for review.** A unified frosted-glass bar, phone tab bar, tinted cards, motion, and the guided journey (next-stop cards, journey map, section index, welcome back, ripples, per-device layouts) are on branch claude/project-thread-up0gfq, PR #4. Next: the owner checks the Vercel preview and merges the pull request (a merge to main deploys). Whose move: the owner.

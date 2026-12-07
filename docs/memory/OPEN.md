# OPEN · Residual Continuum

Everything unfinished, each with its next step and whose move it is. When an item closes, delete it here, and add a line to DECISIONS.md if a decision closed it.

Seeded on 17 Nov 2026.

1. **A second Vercel project builds this repo.** residual-continuum-fdge deploys every commit with no keys and no domain of its own; residualcontinuum.com is served by the project residual-continuum. Next: the owner disconnects or deletes the spare project. Whose move: the owner.
2. **The Phys.org feed returns nothing.** The health check of 17 Nov (/api/draft?check=1) read 60, 60, 60 and 100 items from the other four feeds and 0 from Phys.org. Next: check the feed address in api/draft.js. Whose move: Claude.
3. **Faster loading, next step.** Split the heaviest rooms (earth, atlas, faiths, reads, map) into on-demand files like t/sources.html. Room scripts start at page load, so each needs to start on first visit instead. Measure with the throttled phone test in D10 before and after.

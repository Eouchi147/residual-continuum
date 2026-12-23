# OPEN · Residual Continuum

- **Hide the old videos that say Israel.** The seven corrected films post under new ids (D21). The old copies stay on YouTube until their new versions are out there. Next: once posting works again and the new ones are public, the owner hides the old ones in YouTube Studio. Then check that the Atlantis film on the Watch page plays the new video. Whose move: the owner; Claude sends the list.
- **The render farm's release `films` fills up.** GitHub allows 1,000 files in one release and it holds 730. Since 23 Dec 2026 the farm goes on in `films-2` by itself (rc-render shorts/tools/rel.py) and the studio reads both (api/_studio.js). Next: check the first film that lands in `films-2` plays through /api/studio?action=video. Whose move: Claude.

Everything unfinished, each with its next step and whose move it is. When an item closes, delete it here, and add a line to DECISIONS.md if a decision closed it.

Seeded on 17 Nov 2026.

1. **A second Vercel project builds this repo.** residual-continuum-fdge deploys every commit with no keys and no domain of its own; residualcontinuum.com is served by the project residual-continuum. Next: the owner disconnects or deletes the spare project. Whose move: the owner.
2. **The Phys.org feed returns nothing.** The health check of 17 Nov (/api/draft?check=1) read 60, 60, 60 and 100 items from the other four feeds and 0 from Phys.org. Next: check the feed address in api/draft.js. Whose move: Claude.
3. **The redesign waits for review.** A unified frosted-glass bar, phone tab bar, tinted cards, motion, and the guided journey (next-stop cards, journey map, section index, welcome back, ripples, per-device layouts) are on branch claude/project-thread-up0gfq, PR #4. Next: the owner checks the Vercel preview and merges the pull request (a merge to main deploys). Whose move: the owner.

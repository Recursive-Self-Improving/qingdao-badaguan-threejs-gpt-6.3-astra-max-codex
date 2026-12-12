# AGENTS.md

## Lessons

- This repository uses Three.js 0.180.0, Vite 7 and Playwright 1.63.0. Use the versions locked in `package-lock.json`. WebGL 2 is required for the depth texture comparison sampler.
- World units are metres. Positive X points towards the sea, negative Z points east, and Y is up. Add obstacles in the same local `Frame` as the rendered structures so rotations and offsets match.
- Texture painting, the street layout and foliage use a seeded generator in `src/geometry.js`. Changing random calls upstream can change the trees framing every viewpoint. Check all four stops when changing the generator or the order of scene construction.
- The software WebGL path caches both colour and depth at rest. Invalidate the cache on camera, projection, viewport and lighting changes. Keep the low-resolution travel target separate from the multisampled target so changing resolution cannot reuse a framebuffer with the wrong sample count.
- Chromium may suppress a synthetic click right after a fast touch pan. Test a direct swipe followed immediately by a thumbnail tap. `src/ui.js` handles a touch ending on the original button and prevents a duplicated click.
- Use `npm run build` before `npm run portable`. A regular Vite build clears `dist`. The latter command creates the offline file that the browser regression checks open.
- In this shared workspace all browser launches go through `~/.codex/bin/heavy-gate`. Run `~/.codex/bin/heavy-gate -- npm run verify` from the absolute project directory. The verification script uses one Chromium process, closes the desktop page before the touch page and closes the browser in a finally block.

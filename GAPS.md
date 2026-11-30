# Known gaps

What the landing page gets wrong, leaves out or has not been tested on, found by the sweep on 2026-11-30
(`tools/test/sweep.mjs`, plus a check of every claim against `main`). Most serious first in each section.

## Content: claims that are not true of `main`

1. **The clock.** The GPU stage says 90.91 MHz; `main` builds at 40 MHz
   (`config/profiles/default.yaml`: `fabric_clock_mhz: 40`). The 90.91 MHz design lives on a branch, and
   its routed checkpoint is not on xps. Either merge it, or say where the figure comes from.
2. **The language model.** It is one of the three programs on the page, and the DDR3 tooltip mentions
   its weights, but it is only on `feature/llm-demo`, not on `main`. A visitor who follows the GitHub link
   will not find it.
3. **"Write a kernel in C".** The docs have no page on writing your own kernel; the "Your kernel" card
   opens the Simulate step of Getting started. `software/programs/README.md` has the material.
4. **Where the thumbnails come from.** The page says the frames come "straight from the board's HDMI
   output". The N-body frame is a capture; the language-model frame and the cube (taken from
   `docs/manual/images/cube.gif`) need confirming as HDMI captures rather than simulator renders.
5. **Illustrative parts**, accepted for now: the language model's next-token bars and attention map;
   the N-body motion (orbits, while the default dataset is a free-fall collapse); the instruction mix in
   the GPU view (compute, load from data memory, store to DDR, in turn); the fabric comes from the
   LLM-demo build at 40 MHz, not from the 90.91 MHz design.
6. **The footer** is generic: no team, no license.

## Links between the three sites

9. The GitHub repository has no description and no website, so the repo page does not point to the site.
10. The docs (riscv-gpgpu.github.io/GPGPU/) do not link back to the landing page.

## Experience

11. **Stretches without words.** 36% of the scroll shows no text; the longest stretch is a third of a
    stage. The flight is 9.2 screens long and, with the stage list off, there is no way to skip ahead.
12. **Reduced motion.** With the system setting on, the camera still flies (about 300 units between the
    hero and halfway into the dive). It should cut or crossfade between stages.
13. **Touch.** Tapping a part works, but nothing tells a phone user that parts are tappable: the hint
    says "Drag to look around" and the tooltips are mouse-only.
14. **Keyboard.** Parts of the board and the GPU cannot be reached or focused from the keyboard.
15. **Phones.** The four program cards take half the screen at "What it runs", and in the GPU view the
    DDR3 block sits mostly off the right edge.

## Platform

16. **Untested** in Safari (macOS, iOS) and Firefox, and on real GPUs: the quality thresholds are
    guesses until someone uses it on a phone and a laptop.
17. **WebGL context loss** (iOS Safari in a background tab) leaves a blank canvas; nothing restores it.
18. **Third parties.** three.js r147 and the fonts load from public CDNs: a CDN outage breaks the 3D,
    and Google Fonts sees every visitor's IP address (a GDPR question for an EU university).
19. **Slow devices** wait up to 12 s behind "Powering up the board" before the page shows; the first
    frame then compiles every shader at once.
20. **No guard rails.** The tests are in `tools/` but no CI runs them; no 404 page, robots.txt or
    sitemap; no analytics.

## Fixed in the same pass

- Clicking or tapping a part did nothing: any one-pixel movement between press and release counted as
  a drag, and a tap never updated the pointer.
- The N-body scene showed about 1,400 particles labelled "1,400 bodies"; the demo has 32 bodies, one
  per lane. It now shows 32 with trails.
- The fabric under the lid was drawn by hand; it is now the real Vivado placement, each lane in place.
- Added: the cube as a third program, the real `pixels.c` kernel and what it draws, a generic footer.
- The loader is back; the code panel no longer covers the last headline, on desktop or on phones.
- The Live FPGA Lab door promised "Run your kernel"; the Lab runs the set demos, and the door now says so.
- In the GPU view the memory controller sat inside the fabric and nothing below the lanes moved. The
  memory subsystem, the block-RAM data memory, the host interface and an off-chip DDR3 global memory are
  now in view, and the cycle shows loads, stores (one burst to DDR) and the host's writes.
  "Shared memory" is now "Data memory · BRAM".

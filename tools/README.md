# Tools

`index.html` is built, not edited: change `src/landing.html` (the prototype, with the Tweaks panel always
on), then run

    python3 tools/build_site.py

It adds the document head (title, description, social preview), turns the prototype switch off and fails
if a placeholder link is left.

## The fabric

The tiles under the lid are the real placement of the design, binned from a routed Vivado checkpoint:

    vivado -mode batch -source tools/fabric/export.tcl   # writes sites.csv (slices, DSPs)
    vivado -mode batch -source tools/fabric/bram.tcl     # writes bram.csv (block RAM)
    python3 tools/fabric/fabric_bin.py --map             # reads fabricdata/sites.csv and bram.csv

Edit the checkpoint path at the top of both Tcl scripts. `fabric_bin.py` writes `fabricdata/fabric.json`; paste
its `cells` string into `PLACEMENT` in `src/landing.html`. The current data comes from the LLM-demo build
(xc7z020clg484-1, 40 MHz).

## Tests

Headless Chromium through Playwright (`PW` is the playwright package, `EXE` a Chromium binary):

- `test/sweep.mjs` uses the page as a mouse, keyboard, touch, reduced-motion and no-WebGL visitor and
  prints PASS or GAP per check. It loads `sweep.html`: a copy of `index.html` with the state hook
  `window.__state` added in the frame loop (see the top of the script).
- `test/audit-live.mjs` loads https://riscv-gpgpu.github.io/, reports requests, weight, timing, text
  overlaps and console errors at points along the flight.

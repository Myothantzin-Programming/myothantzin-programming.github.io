# riscv-gpgpu.github.io

The landing page of the [RISC-V GPGPU](https://github.com/RISCV-GPGPU/GPGPU) project, served at
<https://riscv-gpgpu.github.io/>. The user manual lives in the GPGPU repository and is published at
<https://riscv-gpgpu.github.io/GPGPU/>.

`index.html` is the whole site: one self-contained page (three.js r147 and the fonts load from public
CDNs). Open it directly in a browser to preview it.

Add `?tweaks` to the address to show the design controls (background, fonts, hero layout). Choices made
there are remembered only in that browser and never change what visitors see; the published look is set
by the defaults in `index.html`.

## Publishing

GitHub Pages serves this repository from the root of `main` (Settings > Pages > Deploy from a branch).
`.nojekyll` stops Pages from running Jekyll over the files.

"""Publish the landing page: src/landing.html (the prototype, Tweaks always on) -> index.html.

The source already holds the real links and the published defaults. This only wraps it in a full
document head (title, description, social preview, icon), turns the prototype switch off, and checks
that no placeholder link is left.
"""
import pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "src" / "landing.html", ROOT / "index.html"
SITE = "https://riscv-gpgpu.github.io/"
TITLE = "RISC-V GPGPU · A GPU, from scratch"
DESC = "An open-source GPU built from 32 RISC-V lanes, running on a low-cost Zynq-7020 FPGA board. Write a kernel in C, launch it, watch it run."
ICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%230b1218'/%3E"
        "%3Crect x='7' y='7' width='18' height='18' fill='none' stroke='%23eceff4' stroke-width='2.5'/%3E%3Crect x='12' y='12' width='8' height='8' fill='%23eceff4'/%3E%3C/svg%3E")

s = SRC.read_text()
def swap(old, new):
    global s
    if s.count(old) != 1:
        sys.exit(f"build_site: expected exactly one {old[:60]!r}")
    s = s.replace(old, new)

swap('<title>GPGPU Flight</title>\n<meta name="claude:viewport-fit-sides" content="cover">', f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{TITLE}</title>
<meta name="description" content="{DESC}">
<link rel="canonical" href="{SITE}">
<meta name="theme-color" content="#0b1218">
<meta property="og:type" content="website">
<meta property="og:url" content="{SITE}">
<meta property="og:title" content="{TITLE}">
<meta property="og:description" content="{DESC}">
<meta property="og:image" content="{SITE}og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A Smart ZYNQ SL board floating over black glass under the headline A GPU, from scratch.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{ICON}">''')
swap("<!-- body -->\n", "</head>\n<body>\n")
swap("const PROTOTYPE = true;", "const PROTOTYPE = false;")
s = s.rstrip() + "\n</body>\n</html>\n"
if 'href="#"' in s:
    sys.exit("build_site: a placeholder link is left")
OUT.write_text(s)
print(f"{OUT}: {len(s.encode())} bytes")

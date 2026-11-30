import http from "node:http"; import fs from "node:fs";
const require = (await import("node:module")).createRequire(import.meta.url);
const { chromium } = require(process.env.PW);
const html = fs.readFileSync("sweep.html", "utf8");
const srv = http.createServer((q, s) => { s.writeHead(200, { "content-type": "text/html; charset=utf-8" }); s.end(html); }).listen(0, "127.0.0.1"); await new Promise((r) => srv.on("listening", r));
const URL0 = `http://127.0.0.1:${srv.address().port}/?quality=1`;
const browser = await chromium.launch({ executablePath: process.env.EXE, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const R = []; const rec = (area, ok, detail) => { R.push(`${ok ? "PASS" : "GAP "} | ${area} | ${detail}`); console.log(R[R.length - 1]); };
const st = (page) => page.evaluate(() => window.__state);
const go = async (page, s, wait = 14000) => { await page.evaluate((s) => { const t = [...document.querySelectorAll(".track > div")].map((d) => d.offsetTop); const k = Math.floor(s), f = s - k; scrollTo(0, k >= t.length - 1 ? t[t.length - 1] : t[k] + (t[k + 1] - t[k]) * f); }, s); await page.waitForTimeout(wait); };
async function open(ctxOpts = {}, url = URL0, block) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, ...ctxOpts });
  const page = await ctx.newPage(); const errs = [];
  page.on("pageerror", (e) => errs.push(e.message)); page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  if (block) await page.route(block, (r) => r.abort());
  await page.goto(url); return { ctx, page, errs };
}
const ready = (page) => page.waitForFunction(() => document.documentElement.classList.contains("scene-ready"), null, { timeout: 120000 });

// ---------- links ----------
{
  const hrefs = [...new Set([...html.matchAll(/href="(https?:[^"]+)"/g)].map((m) => m[1]).filter((u) => !u.includes("fonts.g")))];
  for (const u of hrefs) { let code = 0; try { code = (await fetch(u, { redirect: "follow" })).status; } catch (e) { code = "ERR"; } rec("links", code === 200, `${code} ${u}`); }
}
// ---------- desktop, mouse ----------
{
  const { ctx, page, errs } = await open(); await ready(page); await page.waitForTimeout(4000);
  // hover tooltips in the hero and at the GPU
  for (const [stage, xs, ys] of [[0, [470, 820, 30], [290, 430, 20]], [2, [620, 1000, 30], [120, 420, 25]]]) {
    if (stage) await go(page, stage, 16000);
    const seen = new Set();
    for (let y = ys[0]; y <= ys[1]; y += ys[2]) for (let x = xs[0]; x <= xs[1]; x += xs[2]) { await page.mouse.move(x, y); await page.waitForTimeout(450); const h = (await st(page)).hovered; if (h) seen.add(h); }
    rec("hover", seen.size > 0, `stage ${stage}: ${seen.size} parts answer hover: ${[...seen].join(", ")}`);
  }
  await go(page, 0, 12000);
  // click a part, click empty space, drag
  await page.mouse.move(620, 360); await page.waitForTimeout(1500);
  await page.mouse.down(); await page.mouse.move(622, 361); await page.mouse.up(); await page.waitForTimeout(5000);
  let s1 = await st(page); rec("click", !!s1.focus, `click on the board part -> focus: ${s1.focus}`);
  await page.mouse.move(80, 600); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(5000);
  s1 = await st(page); rec("click", !s1.focus, `click on empty space -> back (focus: ${s1.focus})`);
  const c0 = (await st(page)).cam; await page.mouse.move(400, 500); await page.mouse.down(); await page.mouse.move(700, 480, { steps: 8 }); await page.waitForTimeout(800);
  const c1 = (await st(page)).cam; await page.mouse.up();
  rec("drag", Math.hypot(c1[0] - c0[0], c1[2] - c0[2]) > 5, `drag moved the camera by ${Math.hypot(c1[0] - c0[0], c1[2] - c0[2]).toFixed(1)}`);
  await page.waitForTimeout(6000);
  // gaps without text along the scroll
  let empty = 0, n = 0, longest = 0, run = 0;
  for (let s = 0; s <= 4.001; s += 0.125) {
    await page.evaluate((s) => { const t = [...document.querySelectorAll(".track > div")].map((d) => d.offsetTop); const k = Math.floor(s), f = s - k; scrollTo(0, k >= t.length - 1 ? t[t.length - 1] : t[k] + (t[k + 1] - t[k]) * f); }, s);
    const o = await page.evaluate((s) => { const k = Math.round(s); return Math.max(...[...document.querySelectorAll(".copy")].map((c, i) => 1 - Math.min(1, Math.max(0, (Math.abs(s - i) - 0.2) / 0.2)))); }, s);
    n++; if (o < 0.15) { empty++; run++; longest = Math.max(longest, run); } else run = 0;
  }
  const vh = await page.evaluate(() => { const t = [...document.querySelectorAll(".track > div")]; return t.map((d) => (d.offsetHeight / innerHeight).toFixed(1)).join("/"); });
  rec("reading", empty / n < 0.3, `${Math.round((100 * empty) / n)}% of the scroll shows no text; longest stretch ${(longest * 0.125).toFixed(2)} stage; stage lengths in screens ${vh}`);
  // programs
  await go(page, 3, 16000);
  for (const p of ["llm", "cube", "nbody"]) { await page.evaluate((p) => document.querySelector(`.cards .prog[data-prog="${p}"]`).click(), p); await page.waitForTimeout(5000); const s = await st(page); rec("programs", s.program === p, `switch to ${p}: program=${s.program}`); }
  // keyboard: Enter on a program button
  await page.focus('.cards .prog[data-prog="cube"]'); await page.keyboard.press("Enter"); await page.waitForTimeout(3000);
  rec("keyboard", (await st(page)).program === "cube", `Enter on the cube card -> ${(await st(page)).program}`);
  // reverse flight
  await go(page, 0.95, 14000); await go(page, 0, 16000);
  s1 = await st(page); rec("reverse", s1.apart === 0, `scrolling back to the hero reassembles the board (apart=${s1.apart})`);
  // resize mid-flight
  await go(page, 2, 12000); await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(6000); await page.setViewportSize({ width: 1280, height: 760 }); await page.waitForTimeout(4000);
  rec("resize", errs.length === 0, `resize at stage 2: ${errs.length ? errs.join("; ") : "no errors"}`);
  // footer and stage-4 contents
  await go(page, 4, 14000);
  const foot = await page.evaluate(() => { const f = document.querySelector(".foot"); const r = f.getBoundingClientRect(); return { text: f.textContent.replace(/\s+/g, " "), inView: r.bottom <= innerHeight && r.top >= 0 }; });
  rec("footer", foot.inView, `footer in view at the end: "${foot.text}"`);
  rec("errors", errs.length === 0, `desktop session console: ${errs.length ? [...new Set(errs)].join("; ") : "clean"}`);
  await ctx.close();
}
// ---------- phone, touch ----------
{
  const { ctx, page, errs } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); await ready(page); await page.waitForTimeout(5000);
  const tier = (await st(page)).tier; rec("phone", tier <= 1, `starts at quality ${tier}`);
  let hit = null;
  for (const [x, y] of [[195, 300], [170, 320], [220, 330], [195, 340], [150, 310], [240, 310]]) { await page.touchscreen.tap(x, y); await page.waitForTimeout(3500); hit = (await st(page)).focus; if (hit) break; }
  rec("touch", !!hit, `a tap on the board focuses a part: ${hit}`);
  const tipShown = await page.evaluate(() => getComputedStyle(document.getElementById("tip")).opacity);
  rec("touch", tipShown === "0", `after a tap the tooltip ${tipShown === "0" ? "stays hidden" : "shows (and says 'Click to look closer' on a touch screen)"}`);
  const hint = await page.evaluate(() => document.querySelector(".hint").textContent.replace(/\s+/g, " ").trim());
  rec("touch", !/Drag/.test(hint), `hero hint on a phone reads "${hint}"`);
  rec("errors", errs.length === 0, `phone session console: ${errs.length ? [...new Set(errs)].join("; ") : "clean"}`);
  await ctx.close();
}
// ---------- reduced motion ----------
{
  const { ctx, page } = await open({ reducedMotion: "reduce" }); await ready(page); await page.waitForTimeout(3000);
  const a = (await st(page)).cam; await go(page, 0.5, 6000); const b = (await st(page)).cam;
  rec("reduced motion", Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) < 5, `with reduced motion the camera still travels ${Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]).toFixed(0)} units between the hero and stage 0.5`);
  await ctx.close();
}
// ---------- no WebGL (three.js blocked) ----------
{
  const { ctx, page } = await open({}, URL0, "**/three*/**"); await page.waitForTimeout(6000);
  const r = await page.evaluate(() => ({ no3d: document.documentElement.classList.contains("no3d"), loaderGone: getComputedStyle(document.getElementById("loading")).opacity === "0", h1: getComputedStyle(document.querySelector("h1")).position, doors: document.querySelector(".doors").getBoundingClientRect().height > 0 }));
  rec("no WebGL", r.no3d && r.loaderGone && r.h1 === "static", `fallback: ${JSON.stringify(r)}`);
  await ctx.close();
}
await browser.close(); srv.close();
fs.writeFileSync("sweep-results.txt", R.join("\n") + "\n");

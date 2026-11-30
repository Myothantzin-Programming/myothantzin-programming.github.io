const require = (await import("node:module")).createRequire(import.meta.url);
const { chromium } = require(process.env.PW);
const out = process.argv[2], stages = (process.argv[3] || "0").split(",").map(Number);
const browser = await chromium.launch({ executablePath: process.env.EXE, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: +(process.env.W || 1280), height: +(process.env.H || 760) } });
const log = [], reqs = [];
page.on("console", (m) => { if (["error", "warning"].includes(m.type())) log.push(`${m.type()}: ${m.text()}`); });
page.on("pageerror", (e) => log.push(`pageerror: ${e.message}`));
page.on("requestfailed", (r) => log.push(`failed: ${r.url()} ${r.failure()?.errorText}`));
page.on("requestfinished", async (r) => { try { const s = await r.sizes(); reqs.push([r.url(), s.responseBodySize, r.resourceType()]); } catch (e) {} });
const t0 = Date.now();
await page.goto("https://riscv-gpgpu.github.io/", { waitUntil: "load", timeout: 120000 });
const tLoad = Date.now() - t0;
await page.waitForFunction(() => document.getElementById("loading").classList.contains("done"), null, { timeout: 60000 });
const tReady = Date.now() - t0;
await page.waitForTimeout(5000);
if (process.env.REQS) { let tot = 0; const by = {}; reqs.forEach(([u, b, t]) => { tot += b; const h = new URL(u).host; by[h] = (by[h] || 0) + b; }); console.log("requests", reqs.length, "bytes", tot, JSON.stringify(by)); reqs.filter(([u]) => u.includes("fonts.g")).forEach(([u, b]) => console.log("  font", b, u.slice(0, 110))); }
console.log("load ms", tLoad, "ready ms", tReady);
for (const s of stages) {
  await page.evaluate((s) => { const t = [...document.querySelectorAll(".track > div")].map((d) => d.offsetTop); const k = Math.floor(s), f = s - k; scrollTo(0, k >= t.length - 1 ? t[t.length - 1] : t[k] + (t[k + 1] - t[k]) * f); }, s);
  await page.waitForTimeout(+(process.env.WAIT || 10000));
  await page.screenshot({ path: `${out}/p${s}.png` });
  const ov = await page.evaluate(() => {
    const vis = (el) => { const cs = getComputedStyle(el); return cs.visibility !== "hidden" && +cs.opacity > 0.3 && cs.display !== "none"; };
    const boxes = [];
    document.querySelectorAll(".copy").forEach((c) => { if (vis(c)) c.querySelectorAll(".eyebrow,.lede,.figs,.cta,.hint,.meter,.cards,.doors").forEach((e) => boxes.push(["copy:" + e.className, e.getBoundingClientRect()])); });
    document.querySelectorAll(".callout").forEach((c) => { if (+c.style.opacity > 0.3) boxes.push(["callout:" + c.textContent, c.querySelector("span").getBoundingClientRect()]); });
    boxes.push(["header", document.querySelector("header").getBoundingClientRect()]);
    const hits = [];
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const [a, A] = boxes[i], [b, B] = boxes[j]; if (a.startsWith("copy") && b.startsWith("copy")) continue; if (A.left < B.right && A.right > B.left && A.top < B.bottom && A.bottom > B.top) hits.push(a + " x " + b); }
    const off = boxes.filter(([n, r]) => r.width && (r.left < 0 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight + 1)).map(([n]) => "offscreen " + n);
    return hits.concat(off);
  });
  console.log("P", s, ov.length ? ov.join(" | ") : "no overlaps");
}
console.log("errors:", log.length ? "\n  " + [...new Set(log)].join("\n  ") : "none");
await browser.close();

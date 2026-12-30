/* बहीखाते के शेयर की तस्वीरें: `node build.js`, फिर `node scripts/lekha-og.js <slug> [dist]` → public/og/<slug>-<hi|en|ur>.jpg */
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const [slug, D = "dist"] = process.argv.slice(2), T = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { let p = path.join(D, path.normalize(decodeURIComponent(q.url.split("?")[0]))); if (p.endsWith(path.sep)) p += "index.html"; fs.readFile(p, (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": T[path.extname(p)] || "application/octet-stream" }); r.end(b); }); });
(async () => {
  await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await pg.route(/googlesyndication|razorpay/, r => r.abort());
  for (const l of ["hi", "en", "ur"]) {
    await pg.goto(`http://localhost:${srv.address().port}${l === "hi" ? "" : "/" + l}/${slug}/`, { waitUntil: "load" });
    await pg.evaluate(async () => { const p = document.querySelector(".lk-poora"); document.body.replaceChildren(p); p.style.cssText = "margin:0;padding:34px 48px;height:630px;overflow:hidden"; const s = p.querySelector(".lk-sir"); s.style.cssText = "display:block;margin-bottom:22px"; s.querySelector("p").remove(); s.firstChild.style.fontSize = "84px"; const k = [...p.querySelectorAll(".lk-khata")].pop(); p.querySelector(".lk-bahi").replaceChildren(k); await document.fonts.ready; });
    await pg.waitForTimeout(900);
    await pg.screenshot({ path: `public/og/${slug}-${l}.jpg`, type: "jpeg", quality: 86 });
  }
  await b.close(); srv.close();
})();

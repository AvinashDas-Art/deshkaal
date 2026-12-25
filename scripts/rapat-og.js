/* "एक रिपोर्टर, एक साल" के शेयर की तस्वीरें: पहले `node build.js`, फिर `node scripts/rapat-og.js <slug>` → public/og/rapat-<slug>-{hi,en,ur}.jpg, फिर दोबारा बिल्ड।
   पन्ने के ऊपर वाली रेल ही 1200x630 में खींची जाती है। playwright चाहिए। */
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const T = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".jpg": "image/jpeg", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { let p = path.join("dist", path.normalize(decodeURIComponent(q.url.split("?")[0]))); if (p.endsWith(path.sep)) p += "index.html"; fs.readFile(p, (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": T[path.extname(p)] || "application/octet-stream" }); r.end(b || ""); }); });
(async () => {
  const slugs = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync("dist/rapat");
  await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await pg.route(/googlesyndication|razorpay/, r => r.abort());
  for (const s of slugs) for (const l of ["hi", "en", "ur"]) {
    await pg.goto(`http://localhost:${srv.address().port}${l === "hi" ? "" : "/" + l}/rapat/${s}/`, { waitUntil: "load" });
    await pg.evaluate(async () => { document.body.classList.add("rp-og"); const p = document.querySelector(".rp-panna"); document.body.replaceChildren(p); await document.fonts.ready; });
    await pg.waitForTimeout(400);
    await pg.locator(".rp-sir").screenshot({ path: `public/og/rapat-${s}-${l}.jpg`, type: "jpeg", quality: 86 });
    console.log(`public/og/rapat-${s}-${l}.jpg`);
  }
  await b.close(); srv.close();
})();

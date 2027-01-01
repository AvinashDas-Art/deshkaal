/* ग़ालिब विशेष आलेख के शेयर की तस्वीरें: `node build.js`, फिर `node scripts/ghalib-og.js [dist]` → public/og/ghalib(-en|-ur).jpg */
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const [D = "dist"] = process.argv.slice(2), T = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp" };
const srv = http.createServer((q, r) => { let p = path.join(D, path.normalize(decodeURIComponent(q.url.split("?")[0]))); if (p.endsWith(path.sep)) p += "index.html"; fs.readFile(p, (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": T[path.extname(p)] || "application/octet-stream" }); r.end(b); }); });
(async () => {
  await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1200, height: 630 }, ignoreHTTPSErrors: true });
  await pg.route(/googlesyndication|razorpay/, r => r.abort());
  for (const l of ["hi", "en", "ur"]) {
    await pg.goto(`http://localhost:${srv.address().port}${l === "hi" ? "" : "/" + l}/`, { waitUntil: "load" });
    await pg.evaluate(async () => { const p = document.querySelector("#r-ghalib"); document.body.replaceChildren(p); document.body.style.cssText = "overflow:hidden;margin:0;padding:0"; p.style.margin = 0; p.querySelector(".gb-manch").style.cssText = "height:630px;min-height:0"; p.querySelector(".gb-btn").style.display = "none"; await document.fonts.ready; });
    await pg.waitForTimeout(8000);
    await pg.screenshot({ path: `public/og/ghalib${l === "hi" ? "" : "-" + l}.jpg`, type: "jpeg", quality: 86 });
  }
  await b.close(); srv.close();
})();

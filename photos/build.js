/* deshkaal-photos.pages.dev: पुरानी तस्वीरों का अलग Cloudflare Pages प्रोजेक्ट (28 दिसंबर 2026)
   मुफ़्त प्लान में हर प्रोजेक्ट की हद 20,000 फ़ाइलें है। तारीख़ वाली सारी तस्वीरें यहां रहती हैं और मुख्य साइट
   (functions/api/_photos.js) 10 दिन से पुरानी तस्वीरें यहीं से उसी पुराने पते पर देती है।
   प्रोजेक्ट की सेटिंग: root directory "photos", build command "node build.js", output "dist"। */
const fs = require("node:fs"), path = require("node:path");
const PUB = path.join(__dirname, "..", "public"), OUT = path.join(__dirname, "dist");
const DATED = require("./dated.js");
fs.rmSync(OUT, { recursive: true, force: true });
let n = 0;
for (const sub of ["og", "media"]) {
  fs.mkdirSync(path.join(OUT, sub), { recursive: true });
  for (const f of fs.readdirSync(path.join(PUB, sub))) if (DATED.day(f)) { fs.copyFileSync(path.join(PUB, sub, f), path.join(OUT, sub, f)); n++; }
}
/* 404.html ज़रूरी है: इसके बिना Pages ग़ायब तस्वीर पर भी 200 के साथ पहला पन्ना दे देता है */
fs.writeFileSync(path.join(OUT, "404.html"), "<!doctype html><title>404</title>");
fs.writeFileSync(path.join(OUT, "index.html"), '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>deshkaal photos</title><a href="https://deshkaal.xyz/">deshkaal.xyz</a>');
fs.writeFileSync(path.join(OUT, "_headers"), "/*\n  X-Robots-Tag: noindex\n  X-Content-Type-Options: nosniff\n");
if (n > 18500) console.warn(`चेतावनी: तस्वीरों के प्रोजेक्ट में ${n} फ़ाइलें, हद 20,000 है। मालिक को बताइए।`);
console.log(`तस्वीरें: ${n}`);

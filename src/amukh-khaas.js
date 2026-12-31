/* आमुख की ख़ास प्रस्तुतियां: आमुख के item में `roop` हो तो होमपेज का आमुख-कमरा यहां से बनता है, वरना रोज़ वाला (src/ghar.js)।
   janganana (1 जनवरी 2027): जनगणना के चालीस ख़ाने। दसवां, जाति का, बड़ा, लाल और ख़ाली। कोई भी ख़ाना छूने पर उसका सवाल नीचे खुलता है।
   ख़ानों का पाठ data/amukh/janganana.json, रूप src/amukh-khaas.css, चाल src/amukh-khaas-client.js।
   गिनती: ख़ाना 1 और 30 दोहरी चौड़ाई के, 10 दो-गुणा-दो; तभी 9 की पंक्ति (कंप्यूटर) और 5 की पंक्ति (मोबाइल) दोनों में कोई जगह ख़ाली नहीं रहती। */
const fs = require("fs"), F = "data/amukh/janganana.json", ROOP = ["janganana"];
const ver = f => require("crypto").createHash("md5").update(fs.readFileSync(f)).digest("hex").slice(0, 8);
const X = { hi: { grp: "जनगणना 2027 के चालीस सवाल", sawal: "सवाल" }, en: { grp: "The forty questions of Census 2027", sawal: "Question" }, ur: { grp: "مردم شماری 2027 کے چالیس سوال", sawal: "سوال" } };
let D = null; try { D = JSON.parse(fs.readFileSync(F, "utf8")); } catch (e) { console.warn(`चेतावनी: ${F}: ${e.message}`); }

const on = L => !!(D && L && ROOP.includes(L.roop) && D.khane.length === 40);
const head = () => `<link rel="stylesheet" href="/amukh-khaas.css?v=${ver("src/amukh-khaas.css")}"><script defer src="/amukh-khaas.js?v=${ver("src/amukh-khaas-client.js")}"></script>`;

function front(c) {
  const { L, LG, T, esc, href } = c, x = X[LG], [h1, h2] = c.splitHead(L.h), dus = D.khane[9];
  const khana = k => `<button type="button" class="jg-k jg-${k.n}" aria-pressed="${k.n === 10}" data-q="${esc(k[LG][1])}"${k.note ? ` data-note="${esc(k.note[LG])}"` : ""}><b>${k.n}</b><span>${esc(k[LG][0])}</span>${k.n === 10 ? `<i aria-hidden="true"></i>` : ""}</button>`;
  return `<section class="g-room jg" id="r-sawal"><div class="jg-in"><div class="jg-baat"><p class="jg-kick">${c.kick} · ${T.question}</p>
<p class="jg-sawal">${esc(L.sawal)}</p>
<a class="jg-lekh" href="${href(L)}"><h2><b>${esc(h1)}</b> ${esc(h2 || "")}</h2><p>${esc(L.dek)}</p><small>${esc(L.by)} · ${T.read(c.readMin(L))}, ${T.listen(c.listenMin(L))}</small></a></div>
<div class="jg-form"><div class="jg-jaal" role="group" aria-label="${x.grp}">${D.khane.map(khana).join("")}</div>
<p class="jg-chhuo">${esc(D.bade.kholo[LG])}</p>
<div class="jg-khula" aria-live="polite"><b>10</b><div><h3>${esc(dus[LG][1])}</h3><p>${esc(dus.note[LG])}</p></div></div></div></div></section>`;
}
module.exports = { on, head, front };

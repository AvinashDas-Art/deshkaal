/* आमुख की ख़ास प्रस्तुतियां: आमुख के item में `roop` हो तो होमपेज का आमुख-कमरा यहां से बनता है, वरना रोज़ वाला (src/ghar.js)।
   janganana (1 जनवरी 2027): जनगणना के चालीस ख़ाने। दसवां, जाति का, बड़ा, लाल और ख़ाली। कोई भी ख़ाना छूने पर उसका सवाल नीचे खुलता है।
   ख़ानों का पाठ data/amukh/janganana.json, रूप src/amukh-khaas.css, चाल src/amukh-khaas-client.js।
   गिनती: ख़ाना 1 और 30 दोहरी चौड़ाई के, 10 दो-गुणा-दो; तभी 9 की पंक्ति (कंप्यूटर) और 5 की पंक्ति (मोबाइल) दोनों में कोई जगह ख़ाली नहीं रहती। */
const fs = require("fs"), F = "data/amukh/janganana.json", ROOP = ["janganana"];
const ver = f => require("crypto").createHash("md5").update(fs.readFileSync(f)).digest("hex").slice(0, 8);
const X = { hi: { grp: "जनगणना 2027 के चालीस सवाल", sawal: "सवाल" }, en: { grp: "The forty questions of Census 2027", sawal: "Question" }, ur: { grp: "مردم شماری 2027 کے چالیس سوال", sawal: "سوال" } };
/* chuppi (3 जनवरी 2027): रोके गये खातों की दीवार। हर ख़ाना एक बंद दरवाज़ा है, एक पीला ख़ाना वह जिससे माफ़ी मांगी गयी। छूने पर कहानी खुलती है।
   ख़ाने, सवाल और अपील data/amukh/chuppi.json में। लेख के पन्ने पर इन्हीं से पूरी सूची, सवाल और अपील बनते हैं (panna)। */
let C = null; try { C = JSON.parse(fs.readFileSync("data/amukh/chuppi.json", "utf8")); } catch (e) { console.warn(`चेतावनी: data/amukh/chuppi.json: ${e.message}`); }
const AANKH = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 24c5-8 12-12 19-12s14 4 19 12c-5 8-12 12-19 12S10 32 5 24Z"/><circle cx="24" cy="24" r="6"/><path d="M8 42 40 6"/></svg>`;
let D = null; try { D = JSON.parse(fs.readFileSync(F, "utf8")); } catch (e) { console.warn(`चेतावनी: ${F}: ${e.message}`); }

const on = L => !!(L && (L.roop === "chuppi" ? C : D && ROOP.includes(L.roop) && D.khane.length === 40));
const head = () => `<link rel="stylesheet" href="/amukh-khaas.css?v=${ver("src/amukh-khaas.css")}"><script defer src="/amukh-khaas.js?v=${ver("src/amukh-khaas-client.js")}"></script>`;

function deewar(c) {
  const { L, LG, T, esc, href } = c, b = C.bol[LG], [h1, h2] = c.splitHead(L.h), K0 = C.khane[0];
  const khana = (k, i) => `<button type="button" class="jg-k chp-k${i ? "" : " chp-maafi"}" aria-pressed="${!i}" data-q="${esc(k[LG][0])}" data-note="${esc(k[LG][2])}" data-kab="${esc(k[LG][1])} 2026 · ${esc(b.haal[k.haal])}">${i ? AANKH : ""}<b>${esc(k[LG][0])}</b><span>${esc(k[LG][1])}</span></button>`;
  return `<section class="g-room jg chp" id="r-sawal"><div class="jg-in"><div class="jg-baat"><p class="jg-kick">${c.kick} · ${T.question}</p>
<p class="jg-sawal">${esc(L.sawal)}</p>
<a class="jg-lekh" href="${href(L)}"><h2><b>${esc(h1)}</b> ${esc(h2 || "")}</h2><p>${esc(L.dek)}</p><small>${esc(L.by)} · ${T.read(c.readMin(L))}, ${T.listen(c.listenMin(L))}</small></a></div>
<div class="jg-form"><div class="jg-jaal" role="group" aria-label="${esc(b.grp)}">${C.khane.map(khana).join("")}<a class="jg-k chp-aap" href="${href(L)}#apeel"><b>${esc(b.aap[0])}</b><span>${esc(b.aap[1])}</span></a></div>
<p class="jg-chhuo">${esc(b.chhuo)}</p>
<div class="jg-khula" aria-live="polite"><div><h3>${esc(K0[LG][0])}</h3><small>${esc(K0[LG][1])} 2026 · ${esc(b.haal[K0.haal])}</small><p>${esc(K0[LG][2])}</p></div></div></div></div></section>`;
}
/* लेख के पन्ने पर, नज़र के बाद: सूची, दस सवाल, अपील */
function panna(a, LG, esc, pre, tg) {
  if (!a || a.roop !== "chuppi" || !C) return "";
  const b = C.bol[LG], sawal = s => `<section class="chp-sawal"><h2>${esc(s[0])}</h2><ol>${s[1].map(x => `<li>${esc(x)}</li>`).join("")}</ol></section>`;
  return `<section class="chp-suchi"><h2>${esc(b.suchi[0])}</h2><p>${esc(b.suchi[1])}</p><ul>${C.khane.slice(1).map(k => `<li class="chp-${k.haal}"><h3>${esc(k[LG][0])}</h3><small>${esc(k[LG][1])} 2026 · <b>${esc(b.haal[k.haal])}</b></small><p>${esc(k[LG][2])} <a href="${esc(k.src)}" target="_blank" rel="noopener">${esc(b.srot)}</a></p></li>`).join("")}</ul></section>
<div class="chp-jodi">${sawal(b.meta)}${sawal(b.sarkar)}</div>
<section class="chp-apeel" id="apeel"><h2>${esc(b.apeel[0])}</h2><p>${esc(b.apeel[1])}</p><p>${esc(b.apeel[3])}</p><div><a class="btn" href="mailto:sampark@deshkaal.xyz">${esc(b.apeel[2])}</a><a class="btn ghost" href="${pre}/judiye/">${esc(b.apeel[4])}</a><a class="btn ghost" href="${tg}" target="_blank" rel="noopener">${esc(b.apeel[5])}</a></div></section>`;
}
function front(c) {
  if (c.L.roop === "chuppi") return deewar(c);
  const { L, LG, T, esc, href } = c, x = X[LG], [h1, h2] = c.splitHead(L.h), dus = D.khane[9];
  const khana = k => `<button type="button" class="jg-k jg-${k.n}" aria-pressed="${k.n === 10}" data-q="${esc(k[LG][1])}"${k.note ? ` data-note="${esc(k.note[LG])}"` : ""}><b>${k.n}</b><span>${esc(k[LG][0])}</span>${k.n === 10 ? `<i aria-hidden="true"></i>` : ""}</button>`;
  return `<section class="g-room jg" id="r-sawal"><div class="jg-in"><div class="jg-baat"><p class="jg-kick">${c.kick} · ${T.question}</p>
<p class="jg-sawal">${esc(L.sawal)}</p>
<a class="jg-lekh" href="${href(L)}"><h2><b>${esc(h1)}</b> ${esc(h2 || "")}</h2><p>${esc(L.dek)}</p><small>${esc(L.by)} · ${T.read(c.readMin(L))}, ${T.listen(c.listenMin(L))}</small></a></div>
<div class="jg-form"><div class="jg-jaal" role="group" aria-label="${x.grp}">${D.khane.map(khana).join("")}</div>
<p class="jg-chhuo">${esc(D.bade.kholo[LG])}</p>
<div class="jg-khula" aria-live="polite"><b>10</b><div><h3>${esc(dus[LG][1])}</h3><p>${esc(dus.note[LG])}</p></div></div></div></div></section>`;
}
module.exports = { on, head, front, panna, hai: a => !!(a && a.roop === "chuppi" && C) };

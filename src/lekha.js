/* साल का बहीखाता (मालिक, 30 दिसंबर 2026: "कल तो साल ख़त्म हो रहा है, कुछ विशेष लेखा-जोखा कीजिएगा")
   data/lekha/YYYY-MM-DD.json: उसी तारीख़ के अंक में होमपेज पर हमसफ़र के नीचे खुली बही; अपना पन्ना /<slug>/ (en, ur भी) हमेशा रहता है।
   एक पन्ने पर `darj` (जो हुआ), दूसरे पर `baqi` (जो रह गया) और `muhar` (मुहर)। रूप: src/lekha.css */
const fs = require("fs"), path = require("path"), DIR = "data/lekha", LS = ["hi", "en", "ur"];
const X = {
  hi: { darj: "दर्ज", baqi: "बाक़ी", mahina: "महीना चुनिए", pichhla: "पिछला महीना", agla: "अगला महीना", sab: "बारहों खाते एक साथ", share: "यह बही आगे भेजिए", native: "भेजिए", copy: "लिंक कॉपी", k: "साल का लेखा-जोखा", colon: ": " },
  en: { darj: "Entered", baqi: "Still owed", mahina: "Choose a month", pichhla: "Previous month", agla: "Next month", sab: "All twelve accounts together", share: "Pass this ledger on", native: "Share", copy: "Copy link", k: "The year's reckoning", colon: ": " },
  ur: { darj: "درج", baqi: "باقی", mahina: "مہینہ چنیے", pichhla: "پچھلا مہینہ", agla: "اگلا مہینہ", sab: "بارہوں کھاتے ایک ساتھ", share: "یہ بہی آگے بھیجیے", native: "بھیجیے", copy: "لنک کاپی", k: "سال کا لیکھا جوکھا", colon: ": " }
};
module.exports = function ({ layout, esc, SITE, LATEST }) {
  const ALL = !fs.existsSync(DIR) ? [] : fs.readdirSync(DIR).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f) && f.slice(0, 10) <= LATEST).sort().map(f => {
    try { return { ...JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")), date: f.slice(0, 10) }; }
    catch (e) { console.warn(`चेतावनी: ${DIR}/${f} पढ़ी नहीं गयी: ${e.message}`); return null; }
  }).filter(D => D && D.active !== false && D.slug && (D.khate || []).length);
  const P = lg => (lg === "hi" ? "" : "/" + lg), url = (D, lg = "hi") => `${P(lg)}/${D.slug}/`;
  const head = `<link rel="stylesheet" href="/lekha.css?v=${require("crypto").createHash("md5").update(fs.readFileSync("src/lekha.css")).digest("hex").slice(0, 8)}">`;
  const teer = d => `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

  const khata = (k, i, lg, on) => {
    const t = X[lg], v = o => esc(o[lg] || o.hi);
    return `<article class="lk-khata${on ? " on" : ""}" id="lk-${i + 1}" aria-label="${v(k.m)}"><div class="lk-panna"><p class="lk-sthan"><b>${v(k.m)}</b>${v(k.place)}</p><p class="lk-ank"><strong>${v(k.ank)}</strong><span>${v(k.lab)}</span></p><p>${v(k.darj)}</p></div>
<div class="lk-panna lk-daayen"><h3>${t.baqi}</h3><p>${v(k.baqi)}</p><p class="lk-src">${k.src.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${v(s.t)}</a>`).join("")}</p><p class="lk-muhar">${v(k.muhar)}</p></div></article>`;
  };

  function front(lg) {
    const D = ALL.find(d => d.date === LATEST); if (!D) return "";
    const t = X[lg], v = o => esc(o[lg] || o.hi), K = D.khate, n = K.length;
    return `<section class="g-room lk" id="r-lekha"><header class="lk-sir"><h2><a href="${url(D, lg)}">${v(D.h)}</a></h2><p>${v(D.intro)}</p></header>
<div class="lk-mahine" role="group" aria-label="${t.mahina}">${K.map((k, i) => `<button type="button" aria-controls="lk-${i + 1}" aria-pressed="${!i}">${v(k.m)}</button>`).join("")}</div>
<div class="lk-bahi" aria-live="polite">${K.map((k, i) => khata(k, i, lg, !i)).join("")}</div>
<div class="lk-neeche"><p class="lk-nav"><button type="button" data-d="-1" aria-label="${t.pichhla}">${teer(lg === "ur" ? "m9 5 7 7-7 7" : "M15 5 8 12l7 7")}</button><button type="button" data-d="1" aria-label="${t.agla}">${teer(lg === "ur" ? "M15 5 8 12l7 7" : "m9 5 7 7-7 7")}</button></p><a class="lk-btn" href="${url(D, lg)}">${t.sab}</a>${D.lekh ? `<a class="lk-lekh" href="${P(lg)}${D.lekh.url}">${v(D.lekh.t)}</a>` : ""}</div>
<script>(function(){var s=document.getElementById("r-lekha"),q=s.querySelector(".lk-mahine"),b=[].slice.call(q.children),k=[].slice.call(s.querySelectorAll(".lk-khata")),a=0,r=document.documentElement.dir==="rtl"?-1:1;
function c(i){i=(i+k.length)%k.length;s.dataset.d=i<a?"p":"a";a=i;k.forEach(function(x,j){x.classList.toggle("on",j===i)});b.forEach(function(x,j){x.setAttribute("aria-pressed",j===i)});var p=q.getBoundingClientRect(),z=b[i].getBoundingClientRect();q.scrollBy({left:z.left+z.width/2-p.left-p.width/2,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}
b.forEach(function(x,i){x.addEventListener("click",function(){c(i)})});s.querySelectorAll(".lk-nav button").forEach(function(x){x.addEventListener("click",function(){c(a+ +x.dataset.d)})});
var t=null,m=s.querySelector(".lk-bahi");m.addEventListener("touchstart",function(e){t=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});m.addEventListener("touchend",function(e){if(!t)return;var o=e.changedTouches[0],x=o.clientX-t[0],y=o.clientY-t[1];t=null;if(Math.abs(x)>48&&Math.abs(x)>Math.abs(y)*1.6)c(a+(x*r<0?1:-1))},{passive:true})})()</script></section>`;
  }

  function page(D, lg = "hi") {
    const t = X[lg], v = o => esc(o[lg] || o.hi), th = `${D.h[lg]}${t.colon}${t.k}`, pata = SITE + url(D, lg), u = encodeURIComponent(pata), e = encodeURIComponent(th);
    const share = `<div class="share" data-url="${pata}" data-title="${esc(th)}"><span class="share-l">${t.share}</span><button class="sh sh-native" type="button" hidden>${t.native}</button><a class="sh" href="https://wa.me/?text=${e}%0A${u}" target="_blank" rel="noopener">WhatsApp</a><a class="sh" href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a><a class="sh" href="https://twitter.com/intent/tweet?text=${e}&url=${u}" target="_blank" rel="noopener">X</a><button class="sh sh-copy" type="button">${t.copy}</button></div>`;
    const body = `<section class="lk lk-poora"><header class="lk-sir"><h1>${v(D.h)}</h1><p>${v(D.intro)}</p></header><div class="lk-bahi">${D.khate.map((k, i) => khata(k, i, lg, true)).join("")}</div>
<div class="lk-neeche">${D.lekh ? `<a class="lk-btn" href="${P(lg)}${D.lekh.url}">${v(D.lekh.t)}</a>` : ""}${share}</div><p class="lk-fine">${v(D.fine)}</p></section>`;
    const og = `/og/${D.slug}-${lg}.jpg`;
    const ld = { "@context": "https://schema.org", "@type": "Article", headline: th, url: pata, inLanguage: lg, datePublished: D.date, author: { "@type": "Organization", name: "देशकाल" }, publisher: { "@type": "NewsMediaOrganization", name: "देशकाल", url: SITE + "/" } };
    return layout({ title: th, desc: D.intro[lg], url: url(D, lg), body, tab: "purane", published: D.date, alt: Object.fromEntries(LS.map(l => [l, url(D, l)])), ...(fs.existsSync("public" + og) ? { image: og } : {}),
      extraHead: head + `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` });
  }
  return { ALL, url, front, page, head };
};

/* परिसीमन विशेष: होमपेज के सबसे ऊपर "विशेष आमुख" और अपना पूरा पन्ना /parisiman/
   एक ही फ़ाइल से तीन भाषाएं: data/parisiman.json (h, dek, body, editorials सब में hi/en/ur) */
const fs = require("fs"), path = require("path");

function load() {
  const f = "data/parisiman.json";
  if (!fs.existsSync(f)) return null;
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  if (!d || d.active === false) return null;
  /* until के बाद विशेष ख़ुद हट जाए (IST) */
  const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
  if (d.until && today > d.until) return null;
  return d;
}

module.exports = function (H) {
  const { layout, esc, dayLabel, SITE, LATEST, PUB_TOONS, toonByKey, cartoonURL, artistCfg, artistSlug } = H;
  const W = load();
  const T = {
    hi: { tag: "विशेष आमुख", date: "29 नवंबर 2026", cta: "पूरा विशेष पढ़िए", press: "दुनिया क्या कह रही है", pressSub: "भारत के बाहर के अख़बारों-पत्रिकाओं ने परिसीमन बिल पर जो लिखा, उसका सार, देशकाल के अंदाज़ में", toons: "रेखाओं में परिसीमन", toonsSub: "देश के कार्टूनिस्टों ने इस बिल को कैसे देखा", q: "इस विशेष में पूछे जाने वाले पांच सवाल", toonCta: "सारे कार्टून", more: "इस विशेष पर और", back: "← मुखपृष्ठ", also: "यह विशेष इन भाषाओं में भी:", credit: "कार्टून के सारे अधिकार कार्टूनिस्टों के हैं। देशकाल पर साभार, टिप्पणी और आलोचना के लिए।" },
    en: { tag: "Special lead", date: "29 November 2026", cta: "Read the full special", press: "What the world is saying", pressSub: "What newspapers and magazines outside India wrote on the delimitation bill, summarised in Deshkaal's way", toons: "Delimitation in lines", toonsSub: "How the country's cartoonists saw this bill", q: "Five questions this special asks", toonCta: "All cartoons", more: "More on this special", back: "← Home", also: "This special is also in:", credit: "All rights in the cartoons belong to the cartoonists. On Deshkaal with credit, for comment and criticism." },
    ur: { tag: "خصوصی آماکھ", date: "29 نومبر 2026", cta: "پورا خصوصی پڑھیے", press: "دنیا کیا کہہ رہی ہے", pressSub: "بھارت سے باہر کے اخباروں اور رسالوں نے حد بندی بل پر جو لکھا، اس کا خلاصہ، دیش کال کے انداز میں", toons: "لکیروں میں حد بندی", toonsSub: "ملک کے کارٹونسٹوں نے اس بل کو کیسے دیکھا", q: "اس خصوصی میں پوچھے جانے والے پانچ سوال", toonCta: "سارے کارٹون", more: "اس خصوصی پر مزید", back: "→ سرورق", also: "یہ خصوصی ان زبانوں میں بھی:", credit: "کارٹونوں کے سارے حقوق کارٹونسٹوں کے پاس ہیں۔ دیش کال پر بشکریہ، تبصرے اور تنقید کے لیے۔" },
  };
  const P = lg => (lg === "hi" ? "" : "/" + lg);
  const url = (lg = "hi") => `${P(lg)}/parisiman/`;
  const L = (o, lg) => (o && (o[lg] || o.hi)) || "";

  const toons = () => (W.cartoons || []).map(k => PUB_TOONS.find(c => c.key === k.replace(/\.json$/, "") || c.file === k)).filter(Boolean);

  function frame(c, i, lg) {
    const cfg = artistCfg(c), name = cfg[lg] || cfg.hi;
    return `<figure class="psw-f${i === 0 ? " big" : ""}" style="--r:${(((i * 47) % 5) - 2) * 0.55}deg">
      <a href="${cartoonURL(c)}"><img src="${c.img}" width="${c.w}" height="${c.h}" alt="${esc(c.alt)}" loading="${i < 3 ? "eager" : "lazy"}" decoding="async"></a>
      <figcaption><b>${esc(name)}</b><span>${esc(c.artist)}</span></figcaption></figure>`;
  }

  /* --- होमपेज का विशेष आमुख (सबसे ऊपर) --- */
  function front(lg = "hi") {
    if (!W) return "";
    const t = T[lg], d = { h: L(W.h, lg), dek: L(W.dek, lg) }, pts = (W.points && (W.points[lg] || W.points.hi)) || [];
    const stats = (W.stats || []).map(s => `<div class="psf-s"><b>${esc(typeof s.n === "string" ? s.n : L(s.n, lg))}</b><span>${esc(L(s.l, lg))}</span></div>`).join("");
    const faces = toons().slice(0, 3);
    return `<section class="psf" data-id="parisiman">
  <div class="psf-in">
    <header class="psf-top"><span class="psf-tag">${esc(t.tag)}</span><span class="psf-date">${esc(t.date)} · ${lg === "en" ? "Deshkaal" : lg === "ur" ? "دیش کال" : "देशकाल"}</span></header>
    <div class="psf-grid">
      <div class="psf-txt">
        <h1 class="psf-h"><span class="psf-850" aria-hidden="true">850</span><span class="psf-hh">${esc(d.h)}</span></h1>
        <p class="psf-dek">${esc(d.dek)}</p>
        ${pts.length ? `<ul class="psf-pts">${pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
        <a class="psf-cta" href="${url(lg)}">${esc(t.cta)} <i aria-hidden="true">→</i></a>
      </div>
      <div class="psf-art">${faces.map((c, i) => frame(c, i, lg)).join("")}</div>
    </div>
    <div class="psf-stats">${stats}<a class="psf-toons" href="${url(lg)}#toons">${esc(t.toonCta)} <i aria-hidden="true">↗</i></a></div>
  </div>
</section>`;
  }

  /* --- होमपेज पर कार्टून की जगह (आमुख के नीचे) --- */
  function toonWall(lg = "hi") {
    if (!W) return "";
    const t = T[lg], tw = toons();
    if (!tw.length) return "";
    const more = lg === "en" ? "All cartoons" : lg === "ur" ? "سارے کارٹون" : "सारे कार्टून";
    return `<section class="pst" id="toons">
  <div class="pst-head"><p class="pst-k">${lg === "en" ? "CARTOONS" : lg === "ur" ? "کارٹون" : "कार्टून"}</p><h3>${esc(t.toons)}</h3><p>${esc(t.toonsSub)}</p><a href="${url(lg)}#toons">${more} <i aria-hidden="true">→</i></a></div>
  <div class="pst-row">${tw.map((c, i) => frame(c, i, lg)).join("")}<a class="pst-more" href="${url(lg)}#toons"><b>${esc(more)}</b><span>${tw.length} ${lg === "en" ? "cartoons" : lg === "ur" ? "کارٹون" : "कार्टून"}</span><i aria-hidden="true">→</i></a></div>
</section>`;
  }

  /* --- पूरा पन्ना --- */
  function page(lg = "hi") {
    if (!W) return null;
    const t = T[lg], h = L(W.h, lg), dek = L(W.dek, lg);
    const body = (W.body && (W.body[lg] || W.body.hi)) || [];
    const qs = (W.questions && (W.questions[lg] || W.questions.hi)) || [];
    const eds = W.editorials || [];
    const cards = eds.map((e, i) => `<article class="psp-e">
      <p class="psp-e-k"><span>${esc(e.outlet)}</span>${e.country ? ` · ${esc(e.country)}` : ""}${e.date ? ` · ${esc(e.date)}` : ""}</p>
      <h3><a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(L(e.h, lg))}</a></h3>
      ${e.by ? `<p class="psp-e-by">${esc(e.by)}</p>` : ""}
      <p class="psp-e-g">${esc(L(e.gist, lg))}</p>
      ${L(e.quote, lg) ? `<blockquote>“${esc(L(e.quote, lg))}”</blockquote>` : ""}
      <a class="psp-e-l" href="${esc(e.url)}" target="_blank" rel="noopener nofollow">${lg === "en" ? "Read the original" : lg === "ur" ? "اصل مضمون پڑھیں" : "मूल लेख पढ़िए"} ↗</a>
    </article>`).join("");
    const tw = toons();
    const stats = (W.stats || []).map(s => `<div><b>${esc(typeof s.n === "string" ? s.n : L(s.n, lg))}</b><span>${esc(L(s.l, lg))}</span></div>`).join("");
    return layout({
      title: `${h} · ${lg === "en" ? "Deshkaal special" : lg === "ur" ? "دیش کال خصوصی" : "देशकाल विशेष"}`,
      desc: dek, url: url(lg), image: (tw[0] || {}).img || "/og.png", published: "2026-11-29",
      tab: "home", catOn: "सब",
      alt: { hi: url("hi"), en: url("en"), ur: url("ur") },
      body: `<article class="psp">
  <header class="psp-hero">
    <p class="psp-k">${esc(t.tag)} · ${esc(t.date)}</p>
    <h1>${esc(h)}</h1>
    <p class="psp-dek">${esc(dek)}</p>
    <div class="psp-rule" aria-hidden="true"></div>
  </header>
  <div class="psp-stats">${stats}</div>
  <div class="psp-txt">${body.map(p => /^## /.test(p) ? `<h2>${esc(p.slice(3))}</h2>` : `<p>${esc(p)}</p>`).join("")}</div>
  ${W.voice ? `<section class="psp-voice"><div class="psp-v-l"><p class="psp-k">${lg === "en" ? "THE VOICE" : lg === "ur" ? "آواز" : "आवाज़"}</p><b>${esc(L(W.voice.name, lg))}</b><span>${esc(L(W.voice.role, lg))}</span><p class="psp-v-when">${esc(L(W.voice.when, lg))}</p></div><div class="psp-v-r"><blockquote>“${esc((W.voice.quote[lg] || W.voice.quote.hi)[0])}”</blockquote>${(W.voice.quote[lg] || W.voice.quote.hi).slice(1).map(q => `<p>${esc(q)}</p>`).join("")}<p class="psp-v-src"><a href="${esc(W.voice.url)}" target="_blank" rel="noopener nofollow">${esc(L(W.voice.source, lg))} ↗</a></p></div></section>` : ""}
  ${qs.length ? `<aside class="psp-qs"><p class="psp-k">${esc(t.q)}</p><ol>${qs.map(q => `<li>${esc(q)}</li>`).join("")}</ol></aside>` : ""}
  ${eds.length ? `<section class="psp-press" id="press"><div class="psp-sh"><h2>${esc(t.press)}</h2><p>${esc(t.pressSub)}</p></div><div class="psp-egrid">${cards}</div></section>` : ""}
  ${tw.length ? `<section class="psp-toons" id="toons"><div class="psp-sh"><h2>${esc(t.toons)}</h2><p>${esc(t.toonsSub)}</p></div><div class="psw">${tw.map((c, i) => frame(c, i, lg)).join("")}</div><p class="psp-credit">${esc(t.credit)}</p></section>` : ""}
  ${(W.related || []).length ? `<nav class="psp-more"><p class="psp-k">${esc(t.more)}</p>${W.related.map(([id, h], i) => `<a href="${P(lg)}/hamsafar/${esc(id)}/"><span>${String(i + 1).padStart(2, "0")}</span><b>${esc(typeof h === "string" ? h : (h[lg] || h.hi || id))}</b></a>`).join("")}</nav>` : ""}
  <p class="psp-back"><a href="${P(lg)}/">${esc(t.back)}</a></p>
</article>`,
    });
  }

  return { front, page, toonWall, active: !!W, url };
};

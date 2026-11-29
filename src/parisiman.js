/* परिसीमन विशेष: होमपेज के सबसे ऊपर "विशेष आमुख" और अपना पूरा पन्ना /parisiman/
   एक ही फ़ाइल से तीन भाषाएं: data/parisiman.json (h, dek, body, editorials सब में hi/en/ur)
   आमुख में कार्टून नहीं: एक प्रतीकात्मक तस्वीर (photo) और रोज़ की "दुनिया क्या कह रही है" पट्टी।
   editorials में हर लेख की added (YYYY-MM-DD) तारीख़ से रोज़ का हिसाब बनता है; बिना added वाले "पृष्ठभूमि" में जाते हैं। */
const fs = require("fs");

const istToday = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);

function load() {
  const f = "data/parisiman.json";
  if (!fs.existsSync(f)) return null;
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  if (!d || d.active === false) return null;
  /* until के बाद विशेष ख़ुद हट जाए (IST); बहस चलती रहे तो रोज़ की दौड़ until आगे खिसकाती है */
  if (d.until && istToday() > d.until) return null;
  return d;
}

const MONTH = {
  hi: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  ur: ["جنوری", "فروری", "مارچ", "اپریل", "مئی", "جون", "جولائی", "اگست", "ستمبر", "اکتوبر", "نومبر", "دسمبر"],
};
const fmtDate = (iso, lg) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTH[lg][m - 1]} ${y}`; };
const addDays = (iso, n) => new Date(Date.parse(iso + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);

module.exports = function (H) {
  const { layout, esc, PUB_TOONS, cartoonURL, artistCfg } = H;
  const W = load();
  const T = {
    hi: { toons: "रेखाओं में परिसीमन", toonsSub: "देश के कार्टूनिस्टों ने इस बिल को कैसे देखा", toonCta: "सारे कार्टून", credit: "कार्टून के सारे अधिकार कार्टूनिस्टों के हैं। देशकाल पर साभार, टिप्पणी और आलोचना के लिए।", tag: "विशेष आमुख", cta: "पूरा विशेष पढ़िए", symbolic: "प्रतीकात्मक तस्वीर",
      press: "दुनिया क्या कह रही है", pressSub: "भारत के बाहर और भीतर के बड़े अख़बारों ने परिसीमन बिल पर जो लिखा, उसका सार और देशकाल की नज़र। रोज़ नया, जब तक बहस चल रही है।",
      nazar: "देशकाल की नज़र", all: "सारे अख़बार", today: "आज", yday: "कल", back2: "पृष्ठभूमि", back2s: "अप्रैल की पहली लड़ाई में दुनिया ने क्या कहा था",
      q: "इस विशेष में पूछे जाने वाले पांच सवाल", more: "इस विशेष पर और", back: "← मुखपृष्ठ", read: "मूल लेख पढ़िए" },
    en: { toons: "Delimitation in lines", toonsSub: "How the country's cartoonists saw this bill", toonCta: "All cartoons", credit: "All rights in the cartoons belong to the cartoonists. On Deshkaal with credit, for comment and criticism.", tag: "Special lead", cta: "Read the full special", symbolic: "Representative image",
      press: "What the world is saying", pressSub: "What leading newspapers, abroad and at home, have written on the delimitation bill, summarised, with Deshkaal's view. Fresh every day for as long as the debate lasts.",
      nazar: "Deshkaal's view", all: "All newspapers", today: "Today", yday: "Yesterday", back2: "Background", back2s: "What the world said in April's first round",
      q: "Five questions this special asks", more: "More on this special", back: "← Home", read: "Read the original" },
    ur: { toons: "لکیروں میں حد بندی", toonsSub: "ملک کے کارٹونسٹوں نے اس بل کو کیسے دیکھا", toonCta: "سارے کارٹون", credit: "کارٹونوں کے سارے حقوق کارٹونسٹوں کے پاس ہیں۔ دیش کال پر بشکریہ، تبصرے اور تنقید کے لیے۔", tag: "خصوصی آماکھ", cta: "پورا خصوصی پڑھیے", symbolic: "علامتی تصویر",
      press: "دنیا کیا کہہ رہی ہے", pressSub: "بھارت کے اندر اور باہر کے بڑے اخباروں نے حد بندی بل پر جو لکھا، اس کا خلاصہ اور دیش کال کی نظر۔ روز نیا، جب تک بحث چل رہی ہے۔",
      nazar: "دیش کال کی نظر", all: "سارے اخبار", today: "آج", yday: "کل", back2: "پس منظر", back2s: "اپریل کی پہلی لڑائی میں دنیا نے کیا کہا تھا",
      q: "اس خصوصی میں پوچھے جانے والے پانچ سوال", more: "اس خصوصی پر مزید", back: "→ سرورق", read: "اصل مضمون پڑھیں" },
  };
  const P = lg => (lg === "hi" ? "" : "/" + lg);
  const url = (lg = "hi") => `${P(lg)}/parisiman/`;
  const L = (o, lg) => (o && (o[lg] || o.hi)) || "";
  const brand = lg => (lg === "en" ? "Deshkaal" : lg === "ur" ? "دیش کال" : "देशकाल");

  const toons = () => (W.cartoons || []).map(k => PUB_TOONS.find(c => c.key === k.replace(/\.json$/, "") || c.file === k)).filter(Boolean);

  function frame(c, i, lg) {
    const cfg = artistCfg(c), name = cfg[lg] || cfg.hi;
    return `<figure class="psw-f${i === 0 ? " big" : ""}" style="--r:${(((i * 47) % 5) - 2) * 0.55}deg">
      <a href="${cartoonURL(c)}"><img src="${c.img}" width="${c.w}" height="${c.h}" alt="${esc(c.alt)}" loading="${i < 3 ? "eager" : "lazy"}" decoding="async"></a>
      <figcaption><b>${esc(name)}</b><span>${esc(c.artist)}</span></figcaption></figure>`;
  }


  /* रोज़ के गुच्छे: added तारीख़ के हिसाब से नये से पुराने; बिना added वाले पृष्ठभूमि */
  function groups() {
    const eds = (W && W.editorials) || [], by = {}, back = [];
    eds.forEach(e => (e.added ? (by[e.added] = by[e.added] || []).push(e) : back.push(e)));
    const days = Object.keys(by).sort().reverse().map(d => ({ date: d, items: by[d] }));
    return { days, back };
  }
  /* आमुख की पट्टी: सबसे नयी तारीख़ के लेख, तीन तक (कम हों तो पिछले दिन से भर दीजिए) */
  function topPress(n = 3) {
    const g = groups(), out = [];
    g.days.forEach(d => d.items.forEach(e => out.length < n && out.push(e)));
    return out;
  }
  const dayName = (iso, lg) => { const t = istToday(); return iso === t ? T[lg].today : iso === addDays(t, -1) ? T[lg].yday : fmtDate(iso, lg); };

  /* --- होमपेज का विशेष आमुख (सबसे ऊपर) --- */
  function front(lg = "hi") {
    if (!W) return "";
    const t = T[lg], d = { h: L(W.h, lg), dek: L(W.dek, lg) }, pts = (W.points && (W.points[lg] || W.points.hi)) || [];
    const stats = (W.stats || []).map(s => `<div class="psf-s"><b>${esc(typeof s.n === "string" ? s.n : L(s.n, lg))}</b><span>${esc(L(s.l, lg))}</span></div>`).join("");
    const ph = W.photo;
    const art = ph ? `<figure class="psf-photo"><img src="${esc(ph.src)}" width="${ph.w}" height="${ph.h}" alt="${esc(L(ph.alt, lg))}" fetchpriority="high" decoding="async"><figcaption><span class="psf-ph-t">${esc(L(ph.label, lg) || t.symbolic)}</span><span>${esc(L(ph.credit, lg))}</span></figcaption></figure>` : "";
    const tp = topPress(3);
    const press = tp.length ? `<div class="psf-press">
      <div class="psf-ph"><b>${esc(t.press)}</b><a href="${url(lg)}#press">${esc(t.all)} <i aria-hidden="true">→</i></a></div>
      <div class="psf-pg">${tp.map(e => `<a class="psf-pc" href="${url(lg)}#press"><span class="psf-pc-k">${esc(e.outlet)}${e.country ? ` · ${esc(e.country)}` : ""}</span><b>${esc(L(e.h, lg))}</b>${L(e.nazar, lg) ? `<p><i>${esc(t.nazar)}</i> ${esc(L(e.nazar, lg))}</p>` : ""}</a>`).join("")}</div>
    </div>` : "";
    return `<section class="psf" data-id="parisiman">
  <div class="psf-in">
    <header class="psf-top"><span class="psf-tag">${esc(t.tag)}</span><span class="psf-date">${esc(fmtDate(istToday(), lg))} · ${brand(lg)}</span></header>
    <div class="psf-grid">
      <div class="psf-txt">
        <h1 class="psf-h"><span class="psf-850" aria-hidden="true">850</span><span class="psf-hh">${esc(d.h)}</span></h1>
        <p class="psf-dek">${esc(d.dek)}</p>
        ${pts.length ? `<ul class="psf-pts">${pts.map(p => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
        <a class="psf-cta" href="${url(lg)}">${esc(t.cta)} <i aria-hidden="true">→</i></a>
      </div>
      <div class="psf-art">${art}</div>
    </div>
    <div class="psf-stats">${stats}<a class="psf-toons" href="${url(lg)}#toons">${esc(t.toonCta)} <i aria-hidden="true">↗</i></a></div>
    ${press}
  </div>
</section>`;
  }

  const card = (e, lg) => `<article class="psp-e">
      <p class="psp-e-k"><span>${esc(e.outlet)}</span>${e.country ? ` · ${esc(e.country)}` : ""}${e.date ? ` · ${esc(e.date)}` : ""}</p>
      <h3><a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(L(e.h, lg))}</a></h3>
      ${e.by ? `<p class="psp-e-by">${esc(e.by)}</p>` : ""}
      <p class="psp-e-g">${esc(L(e.gist, lg))}</p>
      ${L(e.quote, lg) ? `<blockquote>“${esc(L(e.quote, lg))}”</blockquote>` : ""}
      ${L(e.nazar, lg) ? `<p class="psp-e-n"><b>${esc(T[lg].nazar)}</b>${esc(L(e.nazar, lg))}</p>` : ""}
      <a class="psp-e-l" href="${esc(e.url)}" target="_blank" rel="noopener nofollow">${esc(T[lg].read)} ↗</a>
    </article>`;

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
    const g = groups();
    const days = g.days.map(d => `<div class="psp-day"><h3><span>${esc(dayName(d.date, lg))}</span><small>${esc(fmtDate(d.date, lg))}</small></h3><div class="psp-egrid">${d.items.map(e => card(e, lg)).join("")}</div></div>`).join("");
    const back = g.back.length ? `<div class="psp-day psp-back2"><h3><span>${esc(t.back2)}</span><small>${esc(t.back2s)}</small></h3><div class="psp-egrid">${g.back.map(e => card(e, lg)).join("")}</div></div>` : "";
    const stats = (W.stats || []).map(s => `<div><b>${esc(typeof s.n === "string" ? s.n : L(s.n, lg))}</b><span>${esc(L(s.l, lg))}</span></div>`).join("");
    const ph = W.photo, tw = toons();
    return layout({
      title: `${h} · ${lg === "en" ? "Deshkaal special" : lg === "ur" ? "دیش کال خصوصی" : "देशकाल विशेष"}`,
      desc: dek, url: url(lg), image: (ph && ph.src) || "/og.png", published: "2026-11-29",
      tab: "home", catOn: "सब",
      alt: { hi: url("hi"), en: url("en"), ur: url("ur") },
      body: `<article class="psp">
  <header class="psp-hero">
    <p class="psp-k">${esc(t.tag)} · ${esc(fmtDate(istToday(), lg))}</p>
    <h1>${esc(h)}</h1>
    <p class="psp-dek">${esc(dek)}</p>
    <div class="psp-rule" aria-hidden="true"></div>
  </header>
  <div class="psp-stats">${stats}</div>
  ${ph ? `<figure class="psp-photo"><img src="${esc(ph.src)}" width="${ph.w}" height="${ph.h}" alt="${esc(L(ph.alt, lg))}" loading="lazy" decoding="async"><figcaption><span>${esc(L(ph.label, lg) || t.symbolic)}</span> · ${esc(L(ph.credit, lg))}</figcaption></figure>` : ""}
  <div class="psp-txt">${body.map(p => /^## /.test(p) ? `<h2>${esc(p.slice(3))}</h2>` : `<p>${esc(p)}</p>`).join("")}</div>
  ${W.voice ? `<section class="psp-voice"><div class="psp-v-l"><p class="psp-k">${lg === "en" ? "THE VOICE" : lg === "ur" ? "آواز" : "आवाज़"}</p><b>${esc(L(W.voice.name, lg))}</b><span>${esc(L(W.voice.role, lg))}</span><p class="psp-v-when">${esc(L(W.voice.when, lg))}</p></div><div class="psp-v-r"><blockquote>“${esc((W.voice.quote[lg] || W.voice.quote.hi)[0])}”</blockquote>${(W.voice.quote[lg] || W.voice.quote.hi).slice(1).map(q => `<p>${esc(q)}</p>`).join("")}<p class="psp-v-src"><a href="${esc(W.voice.url)}" target="_blank" rel="noopener nofollow">${esc(L(W.voice.source, lg))} ↗</a></p></div></section>` : ""}
  ${qs.length ? `<aside class="psp-qs"><p class="psp-k">${esc(t.q)}</p><ol>${qs.map(q => `<li>${esc(q)}</li>`).join("")}</ol></aside>` : ""}
  ${(days || back) ? `<section class="psp-press" id="press"><div class="psp-sh"><h2>${esc(t.press)}</h2><p>${esc(t.pressSub)}</p></div>${days}${back}</section>` : ""}
  ${tw.length ? `<section class="psp-toons" id="toons"><div class="psp-sh"><h2>${esc(t.toons)}</h2><p>${esc(t.toonsSub)}</p></div><div class="psw">${tw.map((c, i) => frame(c, i, lg)).join("")}</div><p class="psp-credit">${esc(t.credit)}</p></section>` : ""}
  ${(W.related || []).length ? `<nav class="psp-more"><p class="psp-k">${esc(t.more)}</p>${W.related.map(([id, h], i) => `<a href="${P(lg)}/hamsafar/${esc(id)}/"><span>${String(i + 1).padStart(2, "0")}</span><b>${esc(typeof h === "string" ? h : (h[lg] || h.hi || id))}</b></a>`).join("")}</nav>` : ""}
  <p class="psp-back"><a href="${P(lg)}/">${esc(t.back)}</a></p>
</article>`,
    });
  }

  return { front, page, toonWall, active: !!W, url };
};

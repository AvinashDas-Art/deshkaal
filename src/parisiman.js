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
  /* until के बाद विशेष ख़ुद हट जाए (IST); बहस चलती रहे तो रोज़ की दौड़ until आगे खिसकाती है।
     बंद (closed) विशेष का पन्ना संग्रह की तरह until के बाद भी बना रहता है। */
  if (d.until && istToday() > d.until && !d.closed) return null;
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
  const { layout, esc, toonByKey, cartoonURL, artistCfg } = H;
  const W = load();
  const T = {
    hi: { tag: "परिसीमन विशेषांक", cta: "पूरा विशेष पढ़िए", symbolic: "प्रतीकात्मक तस्वीर",
      press: "दुनिया क्या कह रही है", pressSub: "भारत के बाहर और भीतर के बड़े अख़बारों ने परिसीमन बिल पर जो लिखा, उसका सार और देशकाल की नज़र। रोज़ नया, जब तक बहस चल रही है।",
      nazar: "देशकाल की नज़र", all: "सारे अख़बार", today: "आज", yday: "कल", back2: "पृष्ठभूमि", back2s: "अप्रैल की पहली लड़ाई में दुनिया ने क्या कहा था",
      q: "इस विशेष में पूछे जाने वाले पांच सवाल", more: "इस विशेष पर और", back: "← मुखपृष्ठ", read: "मूल लेख पढ़िए",
      toons: "रेखाओं में बिल", toonsSub: "देश के कार्टूनिस्टों ने इस बिल को कैसे देखा", toonAll: "सारे कार्टून", toonN: n => `${n} कार्टून, एक दीवार` },
    en: { tag: "Delimitation special", cta: "Read the full special", symbolic: "Representative image",
      press: "What the world is saying", pressSub: "What leading newspapers, abroad and at home, have written on the delimitation bill, summarised, with Deshkaal's view. Fresh every day for as long as the debate lasts.",
      nazar: "Deshkaal's view", all: "All newspapers", today: "Today", yday: "Yesterday", back2: "Background", back2s: "What the world said in April's first round",
      q: "Five questions this special asks", more: "More on this special", back: "← Home", read: "Read the original",
      toons: "The bill in lines", toonsSub: "How the country's cartoonists saw this bill", toonAll: "All cartoons", toonN: n => `${n} cartoons, one wall` },
    ur: { tag: "حد بندی خصوصی شمارہ", cta: "پورا خصوصی پڑھیے", symbolic: "علامتی تصویر",
      press: "دنیا کیا کہہ رہی ہے", pressSub: "بھارت کے اندر اور باہر کے بڑے اخباروں نے حد بندی بل پر جو لکھا، اس کا خلاصہ اور دیش کال کی نظر۔ روز نیا، جب تک بحث چل رہی ہے۔",
      nazar: "دیش کال کی نظر", all: "سارے اخبار", today: "آج", yday: "کل", back2: "پس منظر", back2s: "اپریل کی پہلی لڑائی میں دنیا نے کیا کہا تھا",
      q: "اس خصوصی میں پوچھے جانے والے پانچ سوال", more: "اس خصوصی پر مزید", back: "→ سرورق", read: "اصل مضمون پڑھیں",
      toons: "لکیروں میں بل", toonsSub: "ملک کے کارٹونسٹوں نے اس بل کو کیسے دیکھا", toonAll: "سارے کارٹون", toonN: n => `${n} کارٹون، ایک دیوار` },
  };
  const P = lg => (lg === "hi" ? "" : "/" + lg);
  const url = (lg = "hi") => `${P(lg)}/parisiman/`;
  const L = (o, lg) => (o && (o[lg] || o.hi)) || "";
  const N = (e, k, lg) => (lg === "en" ? (e[k + "_en"] || e[k]) : lg === "ur" ? (e[k + "_ur"] || e[k]) : e[k]);
  const brand = lg => (lg === "en" ? "Deshkaal" : lg === "ur" ? "دیش کال" : "देशकाल");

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

  /* --- होमपेज का विशेष आमुख (सबसे ऊपर) ---
     बिल दोनों सदनों से पारित (4 दिसंबर 2026): मालिक का निर्देश, अब आमुख और दीवार होमपेज से हटें।
     पन्ना /parisiman/ संग्रह की तरह बना रहता है, ऊपर बंद होने की सूचना के साथ। */
  function front(lg = "hi") {
    if (!W || W.closed) return "";
    const t = T[lg], d = { h: L(W.h, lg), dek: L(W.dek, lg) }, pts = (W.points && (W.points[lg] || W.points.hi)) || [];
    const stats = (W.stats || []).map(s => `<div class="psf-s"><b>${esc(typeof s.n === "string" ? s.n : L(s.n, lg))}</b><span>${esc(L(s.l, lg))}</span></div>`).join("");
    const ph = W.photo;
    const art = ph ? `<figure class="psf-photo"><img src="${esc(ph.src)}" width="${ph.w}" height="${ph.h}" alt="${esc(L(ph.alt, lg))}" fetchpriority="high" decoding="async"><figcaption><span class="psf-ph-t">${esc(L(ph.label, lg) || t.symbolic)}</span><span>${esc(L(ph.credit, lg))}</span></figcaption></figure>` : "";
    const tp = topPress(3);
    const press = tp.length ? `<div class="psf-press">
      <div class="psf-ph"><b>${esc(t.press)}</b><a href="${url(lg)}#press">${esc(t.all)} <i aria-hidden="true">→</i></a></div>
      <div class="psf-pg">${tp.map(e => `<a class="psf-pc" href="${url(lg)}#press"><span class="psf-pc-k">${esc(N(e, "outlet", lg))}${e.country ? ` · ${esc(N(e, "country", lg))}` : ""}</span><b>${esc(L(e.h, lg))}</b>${L(e.nazar, lg) ? `<p><i>${esc(t.nazar)}</i> ${esc(L(e.nazar, lg))}</p>` : ""}</a>`).join("")}</div>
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
    <div class="psf-stats">${stats}</div>
    ${press}
  </div>
</section>`;
  }

  /* --- कार्टून-दीवार: विशेष आमुख के ठीक नीचे (मालिक का निर्देश, 30 नवंबर 2026) --- */
  function toons() {
    return ((W && W.cartoons) || []).map(k => toonByKey(String(k).replace(/\.json$/, ""))).filter(Boolean);
  }
  const trToon = (c, lg) => {
    if (lg === "hi" || !c.key) return c;
    const f = `data/i18n/${lg}/cartoon-${c.key}.json`;
    return fs.existsSync(f) ? { ...c, ...JSON.parse(fs.readFileSync(f, "utf8")) } : c;
  };
  /* कोलाज-दीवार (3 दिसंबर 2026): तिरछे, एक-दूसरे पर चढ़े काग़ज़-फ़्रेम; हर फ़्रेम पर कार्टूनिस्ट का नाम */
  const ROT = [-2.2, 1.7, -1.1, 2.3, -0.7, 1.4, -1.9, 0.9, -1.4, 2.0, -0.6, 1.2, -2.0, 1.6, -1.0];
  const PAPER = ["#F2EFE4", "#F7E9C9", "#E8EEF0", "#F6DDD2", "#EFEBDD"];
  function frame(c, i, lg, kind) {
    const t = trToon(c, lg), cfg = artistCfg(c), name = (c.artist_slug && c["artist_" + lg]) || cfg["artist_" + lg] || cfg.artist || cfg.hi;
    const nm = lg === "hi" ? (c.artist || cfg.artist) : (t.artist || name);
    const r = ROT[i % ROT.length], x = ((i * 53) % 9) - 4, y = ((i * 29) % 7) - 3;
    return `<figure class="pst-f${kind ? " " + kind : ""}${i % 2 ? " pin" : ""}" style="--r:${r}deg;--x:${x}px;--y:${y}px;--p:${PAPER[i % PAPER.length]};--z:${(i * 7) % 5}">
      <a class="pst-a" href="${cartoonURL(c)}" aria-label="${esc(nm)}"><span class="pst-tape a" aria-hidden="true"></span><span class="pst-tape b" aria-hidden="true"></span><img src="${c.img}" width="${c.w}" height="${c.h}" alt="${esc(t.alt || c.alt)}" loading="${i < 3 ? "eager" : "lazy"}" decoding="async"></a>
      <figcaption><b>${esc(nm)}</b><span>${esc(t.subject || c.subject || "")}</span></figcaption></figure>`;
  }
  function wall(lg = "hi", more = true, arch = false) {
    if (!W || (W.closed && !arch)) return "";
    const t = T[lg], tw = toons();
    if (!tw.length) return "";
    const nArt = new Set(tw.map(c => c.artist_slug || c.artist)).size;
    const kick = lg === "en" ? `CARTOONS · ${tw.length} DRAWINGS, ${nArt} CARTOONISTS` : lg === "ur" ? `کارٹون · ${tw.length} کارٹون، ${nArt} کارٹونسٹ` : `कार्टून · ${tw.length} कार्टून, ${nArt} कार्टूनिस्ट`;
    const top = tw.slice(0, 3), rest = tw.slice(3);
    return `<section class="pst" id="toons"><div class="pst-in">
      <div class="pst-head"><p class="pst-k">${kick}</p><h3>${esc(t.toons)}</h3><p>${esc(t.toonsSub)}</p>${more ? `<a href="${url(lg)}#toons">${esc(t.toonAll)} <i aria-hidden="true">→</i></a>` : ""}</div>
      <div class="pst-board">
        <div class="pst-top">${frame(top[0], 0, lg, "pst-L")}<div class="pst-side">${top.slice(1).map((c, j) => frame(c, j + 1, lg, "side")).join("")}</div></div>
        <div class="pst-cols">${rest.map((c, j) => frame(c, j + 3, lg)).join("")}</div>
      </div>
      ${arch ? archive(lg) : ""}
    </div></section>`;
  }
  /* पिछले अंकों के कार्टून: दीवार से उतरकर यहां संग्रह में (मालिक का निर्देश, 3 दिसंबर 2026) */
  function archive(lg) {
    const off = ((W && W.cartoons_off) || []).map(k => toonByKey(String(k).replace(/\.json$/, ""))).filter(Boolean);
    if (!off.length) return "";
    const days = [...new Set(off.map(c => c.date))].sort().reverse();
    const A = lg === "en" ? ["From the earlier walls", "Cartoons on this bill from earlier issues, day by day. They have come down from the wall, and they stay here."] : lg === "ur" ? ["پچھلی دیواروں سے", "اس بل پر پچھلے شماروں کے کارٹون، دن بہ دن۔ دیوار سے اتر گئے، مگر یہیں محفوظ ہیں۔"] : ["पिछली दीवारों से", "इस बिल पर पिछले अंकों में छपे कार्टून, दिन के हिसाब से। दीवार से उतर गये, पर यहीं सहेजे हैं।"];
    return `<div class="pst-arch"><div class="pst-arch-h"><h3>${esc(A[0])}</h3><p>${esc(A[1])}</p></div>${days.map(d => `<div class="pst-arch-d"><h4>${esc(fmtDate(d, lg))}</h4><div class="pst-arch-g">${off.filter(c => c.date === d).map(c => { const t = trToon(c, lg), cfg = artistCfg(c), nm = lg === "hi" ? (c.artist || cfg.artist) : (t.artist || c["artist_" + lg] || cfg["artist_" + lg] || c.artist); return `<a href="${cartoonURL(c)}"><img src="${c.img}" width="${c.w}" height="${c.h}" alt="${esc(t.alt || c.alt)}" loading="lazy" decoding="async"><span>${esc(nm)}</span></a>`; }).join("")}</div></div>`).join("")}</div>`;
  }

  const card = (e, lg) => `<article class="psp-e">
      <p class="psp-e-k"><span>${esc(N(e, "outlet", lg))}</span>${e.country ? ` · ${esc(N(e, "country", lg))}` : ""}${e.date ? ` · ${esc(N(e, "date", lg))}` : ""}</p>
      <h3><a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(L(e.h, lg))}</a></h3>
      ${e.by ? `<p class="psp-e-by">${esc(N(e, "by", lg))}</p>` : ""}
      <p class="psp-e-g">${esc(L(e.gist, lg))}</p>
      ${L(e.quote, lg) ? `<blockquote>“${esc(L(e.quote, lg))}”</blockquote>` : ""}
      ${L(e.nazar, lg) ? `<p class="psp-e-n"><b>${esc(T[lg].nazar)}</b>${esc(L(e.nazar, lg))}</p>` : ""}
      <a class="psp-e-l" href="${esc(e.url)}" target="_blank" rel="noopener nofollow">${esc(T[lg].read)} ↗</a>
    </article>`;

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
    const ph = W.photo;
    return layout({
      title: `${h} · ${lg === "en" ? "Deshkaal special" : lg === "ur" ? "دیش کال خصوصی" : "देशकाल विशेष"}`,
      desc: dek, url: url(lg), image: (ph && ph.src) || "/og.png", published: "2026-11-30",
      tab: "home", catOn: "सब",
      alt: { hi: url("hi"), en: url("en"), ur: url("ur") },
      body: `<article class="psp">
  <header class="psp-hero">
    <p class="psp-k">${esc(t.tag)} · ${esc(fmtDate(istToday(), lg))}</p>
    <h1>${esc(h)}</h1>
    <p class="psp-dek">${esc(dek)}</p>
    <div class="psp-rule" aria-hidden="true"></div>
  </header>
  ${W.closed && W.final ? `<aside class="psp-closed"><b>${lg === "en" ? "This special is closed" : lg === "ur" ? "یہ خصوصی ختم ہو چکا ہے" : "यह विशेष बंद हो चुका है"}</b><p>${esc(L(W.final, lg))}</p></aside>` : ""}
  <div class="psp-stats">${stats}</div>
  ${ph ? `<figure class="psp-photo"><img src="${esc(ph.src)}" width="${ph.w}" height="${ph.h}" alt="${esc(L(ph.alt, lg))}" loading="lazy" decoding="async"><figcaption><span>${esc(L(ph.label, lg) || t.symbolic)}</span> · ${esc(L(ph.credit, lg))}</figcaption></figure>` : ""}
  <div class="psp-txt">${body.map(p => /^## /.test(p) ? `<h2>${esc(p.slice(3))}</h2>` : `<p>${esc(p)}</p>`).join("")}</div>
  ${W.voice ? `<section class="psp-voice"><div class="psp-v-l"><p class="psp-k">${lg === "en" ? "THE VOICE" : lg === "ur" ? "آواز" : "आवाज़"}</p><b>${esc(L(W.voice.name, lg))}</b><span>${esc(L(W.voice.role, lg))}</span><p class="psp-v-when">${esc(L(W.voice.when, lg))}</p></div><div class="psp-v-r"><blockquote>“${esc((W.voice.quote[lg] || W.voice.quote.hi)[0])}”</blockquote>${(W.voice.quote[lg] || W.voice.quote.hi).slice(1).map(q => `<p>${esc(q)}</p>`).join("")}<p class="psp-v-src"><a href="${esc(W.voice.url)}" target="_blank" rel="noopener nofollow">${esc(L(W.voice.source, lg))} ↗</a></p></div></section>` : ""}
  ${qs.length ? `<aside class="psp-qs"><p class="psp-k">${esc(t.q)}</p><ol>${qs.map(q => `<li>${esc(q)}</li>`).join("")}</ol></aside>` : ""}
  ${(days || back) ? `<section class="psp-press" id="press"><div class="psp-sh"><h2>${esc(t.press)}</h2><p>${esc(t.pressSub)}</p></div>${days}${back}</section>` : ""}
  ${wall(lg, false, true)}
  ${(W.related || []).length ? `<nav class="psp-more"><p class="psp-k">${esc(t.more)}</p>${W.related.map(([id, h], i) => `<a href="${P(lg)}/hamsafar/${esc(id)}/"><span>${String(i + 1).padStart(2, "0")}</span><b>${esc(typeof h === "string" ? h : (h[lg] || h.hi || id))}</b></a>`).join("")}</nav>` : ""}
  <p class="psp-back"><a href="${P(lg)}/">${esc(t.back)}</a></p>
</article>`,
    });
  }

  return { front, toonWall: wall, page, active: !!W, frontOn: !!(W && !W.closed), url };
};

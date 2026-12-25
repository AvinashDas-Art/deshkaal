/* "एक रिपोर्टर, एक साल" का अपना पन्ना: /rapat/<slug>/ · /en/rapat/<slug>/ · /ur/rapat/<slug>/
   वही data/rapat/YYYY-MM-DD.json जो होमपेज के सेक्शन में लगती है; उसमें `slug` हो तो उस तारीख़ के अंक के साथ पन्ना बनता है और हमेशा रहता है।
   ऊपर रात की रेल, जिसकी खिड़कियां रपटें हैं; नीचे `panna.adhyay` के हिसाब से अध्याय। `drishya` (src/drishya.js) हो तो चित्र, न हो तो तथ्य बड़े अक्षरों में। */
const fs = require("fs"), path = require("path"), { CHITRA, ALT } = require("./drishya.js");
const LS = ["hi", "en", "ur"], RANG = ["raat", "khaki", "neel", "lal"];
const v = (o, lg) => !o ? "" : typeof o === "string" ? o : o[lg] || o.hi || "";
const X = {
  hi: { puri: "पूरी रपट", bhasha: { hi: "हिंदी में", en: "अंग्रेज़ी में", ur: "उर्दू में" }, sep: ", ", share: "यह पन्ना आगे भेजिए", native: "भेजिए", copy: "लिंक कॉपी", rail: "रेल की खिड़कियां: किसी भी रपट पर जाइए", aur: "इस शृंखला के और रिपोर्टर", chitra: "चित्र देशकाल ने बनाये हैं, ये प्रतीक-चित्र हैं।", ghar: "आज का देशकाल", colon: ": " },
  en: { puri: "Full report", bhasha: { hi: "in Hindi", en: "in English", ur: "in Urdu" }, sep: ", ", share: "Pass this page on", native: "Share", copy: "Copy link", rail: "Train windows: go to any report", aur: "More reporters in this series", chitra: "Illustrations by Deshkaal; they are symbolic.", ghar: "Today's Deshkaal", colon: ": " },
  ur: { puri: "پوری رپورٹ", bhasha: { hi: "ہندی میں", en: "انگریزی میں", ur: "اردو میں" }, sep: "، ", share: "یہ صفحہ آگے بھیجیے", native: "بھیجیے", copy: "لنک کاپی", rail: "ریل کی کھڑکیاں: کسی بھی رپورٹ پر جائیے", aur: "اس سلسلے کے اور رپورٹر", chitra: "تصویریں دیش کال نے بنائی ہیں، یہ علامتی ہیں۔", ghar: "آج کا دیش کال", colon: ": " }
};

function load(LATEST) {
  const dir = "data/rapat"; if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f) && f.slice(0, 10) <= LATEST).sort().map(f => {
    try { return { ...JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")), date: f.slice(0, 10) }; }
    catch (e) { console.warn(`चेतावनी: ${f} पढ़ी नहीं गयी: ${e.message}`); return null; }
  }).filter(D => D && D.slug && D.active !== false && (D.reports || []).length);
}

module.exports = function ({ layout, esc, SITE, LATEST }) {
  const ALL = load(LATEST);
  const P = lg => (lg === "hi" ? "" : "/" + lg);
  const url = (D, lg = "hi") => `${P(lg)}/rapat/${D.slug}/`;
  const bada = (D, lg) => v((D.panna || {}).h, lg) || v(D.title, lg) || v(D.series, lg);
  const shirshak = (D, lg) => [v(D.reporter, lg), bada(D, lg)].filter(Boolean).join(": ");
  const kab = (d, lg) => { const m = /^(\d{4})-(\d\d)(?:-(\d\d))?$/.exec(d || ""); return m ? new Intl.DateTimeFormat({ hi: "hi-IN-u-nu-latn", en: "en-IN", ur: "ur-PK-u-nu-latn" }[lg], { ...(m[3] ? { day: "numeric" } : {}), month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(+m[1], +m[2] - 1, +(m[3] || 1)))) : ""; };
  const naam = (o, lg) => `<b>${esc(v(o, lg))}</b>${o && typeof o === "object" ? `<span class="rp-do" aria-hidden="true">${LS.filter(l => l !== lg && o[l]).map(l => `<i lang="${l}">${esc(o[l])}</i>`).join("")}</span>` : ""}`;

  function page(D, lg = "hi") {
    const t = X[lg], pn = D.panna || {}, V = o => v(o, lg);
    const href = u => u.startsWith("/") ? P(lg) + u : u, bahar = u => u.startsWith("/") ? "" : ` target="_blank" rel="noopener"`;
    const R = D.reports.map((r, i) => ({ ...r, n: i + 1, url: V(r.url), lang: V(r.lang) })).filter(r => V(r.h) && V(r.dek) && /^(https?:\/\/|\/)/.test(r.url));
    const jagah = r => V(r.place) ? r.place : r.pub;

    const khidki = r => `<a class="rp-khidki" href="#r${r.n}" draggable="false"><span class="rp-sheesha">${CHITRA[r.drishya] ? `<svg viewBox="0 0 640 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#c${r.n}"/></svg>` : `<em>${r.n}</em>`}</span><b>${esc(V(jagah(r)))}</b></a>`;
    const rail = `<div class="rp-rail" role="navigation" aria-label="${t.rail}" tabindex="0"><div class="rp-dibba">${D.photo ? `<div class="rp-khidki rp-woh"><span class="rp-sheesha"><img src="${esc(D.photo)}" alt="${esc(V(D.alt))}"${D.pos ? ` style="object-position:${esc(D.pos)}"` : ""} draggable="false"></span><b>${esc(V(D.reporter))}</b></div>` : ""}${R.map(khidki).join("")}<i class="rp-pahiye" aria-hidden="true"></i></div></div>`;

    const rapat = (r, badi, ulta) => {
      const chitra = CHITRA[r.drishya], alt = chitra && ALT[r.drishya];
      return `<article class="rp-r${badi ? " rp-badi" : ""}${ulta ? " rp-ulta" : ""}" id="r${r.n}"><div class="rp-chitra">${chitra ? `<svg viewBox="0 0 640 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(V(alt))}"><g id="c${r.n}">${chitra}</g></svg>` : `<p class="rp-tathya">${esc(V(r.ank) || V(jagah(r)))}</p>`}<p class="rp-patt">${naam(jagah(r), lg)}${chitra && V(r.ank) ? `<em>${esc(V(r.ank))}</em>` : ""}</p></div>
<div class="rp-baat"><h3><a href="${esc(href(r.url))}"${bahar(r.url)}>${esc(V(r.h))}</a></h3><p>${esc(V(r.dek))}</p>
<p class="rp-pub"><a href="${esc(href(r.url))}"${bahar(r.url)}>${V(r.cta) ? esc(V(r.cta)) : `${t.puri}: ${esc(V(r.pub))}`}</a><span>${[V(r.sub), kab(r.date, lg), r.lang && r.lang !== lg ? t.bhasha[r.lang] : ""].filter(Boolean).map(esc).join(" · ")}</span></p></div></article>`;
    };
    /* अध्याय न दिये हों तो तीन-तीन रपटों की टोलियां; आख़िर में अकेली बचे तो पिछली टोली में */
    let A = (pn.adhyay || []).map(a => ({ ...a, R: a.r.map(n => R.find(r => r.n === n)).filter(Boolean) }));
    const baki = R.filter(r => !A.some(a => a.R.includes(r)));
    for (let i = 0; i < baki.length; i += 3) A.push({ rang: RANG[(i / 3) % RANG.length], R: baki.slice(i, i + 3) });
    const z = A[A.length - 1]; if (A.length > 1 && z.R.length === 1 && !z.t) { A.pop(); A[A.length - 1].R.push(z.R[0]); }
    A = A.filter(a => a.R.length);
    const adhyay = (a, i) => `<section class="rp-adhyay rp-${a.rang || RANG[i % RANG.length]}">${V(a.t) ? `<header><h2>${esc(V(a.t))}</h2><p>${esc(V(a.p))}</p></header>` : ""}${rapat(a.R[0], true, i % 2)}${a.R.length === 2 ? rapat(a.R[1], true, !(i % 2)) : a.R.length > 1 ? `<div class="rp-jodi" style="--n:${a.R.length - 1}">${a.R.slice(1).map(r => rapat(r)).join("")}</div>` : ""}</section>`;

    const pata = SITE + url(D, lg), th = shirshak(D, lg), u = encodeURIComponent(pata), th2 = encodeURIComponent(th);
    const share = `<div class="share" data-url="${pata}" data-title="${esc(th)}"><span class="share-l">${t.share}</span><button class="sh sh-native" type="button" hidden>${t.native}</button><a class="sh" href="https://wa.me/?text=${th2}%0A${u}" target="_blank" rel="noopener">WhatsApp</a><a class="sh" href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a><a class="sh" href="https://twitter.com/intent/tweet?text=${th2}&url=${u}" target="_blank" rel="noopener">X</a><button class="sh sh-copy" type="button">${t.copy}</button></div>`;
    const lekh = (pn.lekh || [D.intro]).map(x => `<p>${esc(V(x))}</p>`).join("");
    const aur = ALL.filter(o => o !== D && o.reporter);
    const ant = `<section class="rp-ant">${D.photo && V(pn.parichay) ? `<img src="${esc(D.photo)}" alt=""${D.pos ? ` style="object-position:${esc(D.pos)}"` : ""} loading="lazy" decoding="async">` : ""}<div>${V(pn.parichay) ? `<h2>${esc(V(D.reporter))}</h2><p>${esc(V(pn.parichay))}</p>` : ""}${(D.links || []).length ? `<p class="rp-links">${D.links.map(l => `<a href="${esc(href(V(l.url)))}"${bahar(V(l.url))}>${esc(V(l.t))}</a>`).join("")}</p>` : ""}${share}
<p class="rp-fine">${esc(V(D.fine))}${R.some(r => CHITRA[r.drishya]) ? " " + t.chitra : ""}</p></div>
${aur.length ? `<nav class="rp-aur" aria-label="${t.aur}"><h2>${t.aur}</h2><div>${aur.map(o => `<a class="rp-patt" href="${url(o, lg)}">${naam(o.reporter, lg)}</a>`).join("")}</div></nav>` : ""}</section>`;

    const body = `<div class="rp-panna"><section class="rp-sir"><i class="rp-suraj" aria-hidden="true"></i><div class="rp-sir-in"><p class="rp-patt rp-naam">${naam(D.reporter || D.series, lg)}</p><div><p class="rp-shr">${esc(V(D.series))}</p><h1>${esc(bada(D, lg))}</h1>${lekh}${share}</div></div>${rail}</section>
${A.map(adhyay).join("\n")}
${ant}</div>
<script>(function(){var q=document.querySelector(".rp-rail"),x=null,s=0,k=false;q.addEventListener("pointerdown",function(e){k=false;if(e.pointerType==="mouse"&&!e.button){x=e.clientX;s=q.scrollLeft}});addEventListener("pointermove",function(e){if(x===null)return;var d=e.clientX-x;if(Math.abs(d)>5)k=true;if(k)q.scrollLeft=s-d});addEventListener("pointerup",function(){x=null});addEventListener("pointercancel",function(){x=null});q.addEventListener("click",function(e){if(k){e.preventDefault();k=false}},true)})()</script>`;
    const og = `/og/rapat-${D.slug}-${lg}.jpg`;
    const desc = V((pn.lekh || [])[0]) || V(D.intro);
    const ld = { "@context": "https://schema.org", "@type": "CollectionPage", name: th, url: pata, inLanguage: lg, datePublished: D.date, about: { "@type": "Person", name: V(D.reporter) }, publisher: { "@type": "NewsMediaOrganization", name: "देशकाल", url: SITE + "/" }, mainEntity: { "@type": "ItemList", itemListElement: R.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: V(r.h), url: r.url.startsWith("/") ? SITE + href(r.url) : r.url })) } };
    return layout({ title: th, desc, url: url(D, lg), body, tab: "purane", published: D.date, alt: Object.fromEntries(LS.map(l => [l, url(D, l)])), ...(fs.existsSync("public" + og) ? { image: og } : {}),
      extraHead: `<link rel="stylesheet" href="/rapat.css?v=${require("crypto").createHash("md5").update(fs.readFileSync("src/rapat.css")).digest("hex").slice(0, 8)}"><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` });
  }
  return { ALL, url, page, shirshak, v };
};

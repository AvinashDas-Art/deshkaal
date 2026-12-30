/* ऋत्विक घटक से आमने-सामने (अनुवाद: ज्योति शोभा), 30 दिसंबर 2026
   सब कुछ data/ghatak.json से। होमपेज का बड़ा सेक्शन सिर्फ़ `date` वाले अंक में, आमुख से ऊपर; अगले दिन से `patti.tak` तक नीचे छोटी पट्टी; पन्ना /ritwik-ghatak/ उस दिन से हमेशा।
   चेहरा किताब के आवरण से है (public/media/ghatak/chehra.webp) और इंटरव्यू के शब्दों से बनता है: src/ghatak-client.js। रूप: src/ghatak.css। */
const fs = require("fs"), F = "data/ghatak.json";
const X = {
  hi: { chhota: "पूरी बातचीत", k: "विशेष प्रस्तुति", naam: "ऋत्विक घटक", puchho: "घटक से पूछिए", dek: "ऋत्विक घटक से लंबी बातचीत: फ़िल्म, बंटवारा, शराब, ईश्वर, सत्यजित राय और रवीन्द्रनाथ पर, बिना किसी लिहाज़ के।", anu: "हिंदी अनुवाद", ke: "विशेष रूप से देशकाल के लिए", padho: "पूरी बातचीत पढ़िए", pdf: "मूल किताब (PDF)", alt: "ऋत्विक घटक का चेहरा, इसी बातचीत के शब्दों से बना हुआ" },
  en: { chhota: "Read in Hindi", k: "A special presentation", naam: "Ritwik Ghatak", puchho: "Ask Ghatak", dek: "A long conversation with Ritwik Ghatak on film, Partition, drink, god, Satyajit Ray and Tagore, with no courtesies observed.", anu: "Hindi translation", ke: "exclusively for Deshkaal", padho: "Read the conversation in Hindi", pdf: "The book in English (PDF)", alt: "Ritwik Ghatak's face, made from the words of this interview" },
  ur: { chhota: "پوری گفتگو ہندی میں", k: "خصوصی پیشکش", naam: "رتوک گھٹک", puchho: "گھٹک سے پوچھیے", dek: "رتوک گھٹک سے لمبی گفتگو: فلم، بٹوارہ، شراب، خدا، ستیہ جیت رائے اور رویندر ناتھ پر، بغیر کسی لحاظ کے۔", anu: "ہندی ترجمہ", ke: "خاص طور پر دیش کال کے لیے", padho: "پوری گفتگو ہندی میں پڑھیے", pdf: "اصل کتاب انگریزی میں (PDF)", alt: "رتوک گھٹک کا چہرہ، اسی گفتگو کے لفظوں سے بنا ہوا" }
};
const JN = { hi: "ज्योति शोभा", en: "Jyoti Shobha", ur: "جیوتی شوبھا" };
module.exports = function ({ layout, charcha, esc, SITE, LATEST, supportEnd }) {
  let D = null; try { D = JSON.parse(fs.readFileSync(F, "utf8")); } catch (e) { if (fs.existsSync(F)) console.warn(`चेतावनी: ${F}: ${e.message}`); }
  const on = !!D && D.active !== false && D.date <= LATEST, url = on ? `/${D.slug}/` : "";
  const ver = f => require("crypto").createHash("md5").update(fs.readFileSync(f)).digest("hex").slice(0, 8);
  const head = `<link rel="stylesheet" href="/ghatak.css?v=${ver("src/ghatak.css")}"><script defer src="/ghatak.js?v=${ver("src/ghatak-client.js")}"></script>`;
  const shabd = () => D.reel.flatMap(r => r.qa.flatMap(q => q.a)).join(" ").replace(/[A-Za-z()“”~’‘]/g, "").replace(/ - /g, " ").replace(/\s+/g, " ").slice(0, 7000);
  const chehra = lg => `<div class="rg-chehra" data-shabd="${esc(shabd())}"><img src="/media/ghatak/chehra.webp" width="960" height="998" alt="${X[lg].alt}"><canvas aria-hidden="true"></canvas></div>`;
  const puchho = lg => `<div class="rg-puchho" role="group" aria-label="${X[lg].puchho}"><span>${X[lg].puchho}</span>${D.puchho.map((p, i) => `<button type="button" aria-pressed="${!i}" data-j="${esc(p[lg])}" data-hi="${esc(p.hi)}">${esc(p.k[lg])}</button>`).join("")}</div>`;

  /* अगले दिन से `patti.tak` तक होमपेज पर नीचे छोटी पट्टी (मालिक, 30 दिसंबर 2026); हर दिन घटक का एक अलग जवाब, `patti.kram` के क्रम में */
  function patti(lg) {
    const P = on && D.patti; if (!P || LATEST <= D.date || LATEST > P.tak) return "";
    const t = X[lg], din = Math.round((Date.parse(LATEST) - Date.parse(D.date)) / 864e5) - 1, j = D.puchho[P.kram[din % P.kram.length]];
    return `<section class="rg rg-patti" id="r-patti" aria-label="${t.naam}">${chehra(lg)}<div class="rg-baat"><h2>${t.naam}</h2><p class="rg-jawab"><a href="${url}">${esc(j[lg])}</a></p>
<p class="rg-anu"><span class="rg-btn" aria-hidden="true">${t.chhota}</span><span>${t.anu}: <b>${JN[lg]}</b></span></p></div></section>`;
  }

  /* होमपेज: सिर्फ़ उसी तारीख़ के अंक में */
  function front(lg) {
    if (!on || D.date !== LATEST) return "";
    const t = X[lg];
    return `<section class="rg rg-ghar" id="r-ghatak" aria-label="${t.naam}">${chehra(lg)}<div class="rg-baat"><p class="rg-k">${t.k}</p><h2><a href="${url}">${t.naam}</a></h2>
<p class="rg-jawab" aria-live="polite">${esc(D.puchho[0][lg])}</p>${puchho(lg)}
<p class="rg-dek">${t.dek}</p>
<div class="rg-neeche"><a class="rg-btn" href="${url}">${t.padho}</a><a class="rg-pdf" href="${D.kitab.pdf}" target="_blank" rel="noopener">${t.pdf}</a></div>
<p class="rg-anu"><img src="${D.anuvadak.chehra}" alt="${JN[lg]}" width="64" height="64"><span>${t.anu}: <b>${JN[lg]}</b><br>${t.ke}</span></p></div></section>`;
  }

  function page() {
    const K = D.kitab, A = D.anuvadak; let n = 0;
    const pata = SITE + url, th = `ऋत्विक घटक: ${D.h}`, u = encodeURIComponent(pata), t2 = encodeURIComponent(th);
    const share = `<div class="share" data-url="${pata}" data-title="${esc(th)}"><span class="share-l">आगे भेजिए</span><button class="sh sh-native" type="button" hidden>भेजिए</button><a class="sh" href="https://wa.me/?text=${t2}%0A${u}" target="_blank" rel="noopener">WhatsApp</a><a class="sh" href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a><a class="sh" href="https://twitter.com/intent/tweet?text=${t2}&url=${u}" target="_blank" rel="noopener">X</a><button class="sh sh-copy" type="button">लिंक कॉपी</button></div>`;
    const para = a => a[0] === "~" ? `<p class="rg-byora">${esc(a.slice(1))}</p>` : `<p>${esc(a)}</p>`;
    const reel = (r, i) => `<section class="rg-reel" id="reel-${i + 1}"><header style="--pos:${r.pos}"><img src="/media/ghatak/${r.img}.webp" alt="" loading="lazy" decoding="async"><div><h2>${esc(r.t)}</h2><p>${esc(r.p)}</p></div></header>
${r.qa.map(q => { n++; return `<article class="rg-sj" id="s${n}"><h3>${esc(q.q)}</h3><div class="rg-j">${q.a.map(para).join("")}</div></article>`; }).join("\n")}</section>`;
    const body = `<div class="rg-panna"><section class="rg rg-sir">${chehra("hi")}<div class="rg-baat"><p class="rg-k">${esc(D.naam)}</p><h1>${esc(D.h)}</h1><p class="rg-dek">${esc(D.dek)}</p>
<p class="rg-jawab" aria-live="polite">${esc(D.puchho[1].hi)}</p>${puchho("hi").replace('aria-pressed="true"', 'aria-pressed="false"').replace(/(<button[^>]*?aria-pressed=")false("[^>]*>करियर)/, "$1true$2")}</div></section>
<section class="rg-bhumika"><figure><a href="${A.full}" target="_blank" rel="noopener"><img src="${A.chehra}" alt="${A.naam}" width="480" height="480"></a><figcaption><b>${A.naam}</b>अनुवादक</figcaption></figure><div><h2>अनुवादक की बात</h2>${D.intro.map(para).join("")}</div></section>
<nav class="rg-soochi" aria-label="बातचीत के हिस्से">${D.reel.map((r, i) => `<a href="#reel-${i + 1}"><img src="/media/ghatak/${r.img}.webp" alt="" style="object-position:${r.pos}" loading="lazy" decoding="async"><b>${esc(r.t)}</b></a>`).join("")}</nav>
<section class="rg-woh"><img src="/media/ghatak/f-ritwik.webp" alt="ऋत्विक घटक" loading="lazy" decoding="async"><div><h2>${esc(D.parichay_h)}</h2>${D.parichay.map(para).join("")}</div></section>
${D.reel.map(reel).join("\n")}
<section class="rg-ant"><div class="rg-tippani"><h2>देशकाल की टिप्पणी</h2>${D.tippani.map(para).join("")}</div></section>
<section class="rg-kitab" id="kitab"><a class="rg-jild" href="${K.pdf}" target="_blank" rel="noopener"><img src="/media/ghatak/chehra.webp" alt=""><span lang="en">Ritwik Ghatak<b>Face to Face</b><i>Conversations with the Master 1962-1977</i></span></a>
<div><h2>पूरी किताब यहीं पढ़िए</h2><p>यह बातचीत इसी किताब से ली गयी है। पंद्रह साल में अलग-अलग लोगों से हुई अठारह वार्ताएं, अंग्रेज़ी में। संकलन और संपादन शिवादित्य दासगुप्ता और संदीपन भट्टाचार्य का है, अंग्रेज़ी अनुवाद चिल्का घोष का। सिने सेंट्रल, कलकत्ता और मंचाशा ने इसे जनवरी 2003 में छापा था। स्कैन पुराना है, इसलिए छपाई कहीं-कहीं धुंधली मिलेगी।</p>
<p class="rg-neeche"><a class="rg-btn" href="${K.pdf}" target="_blank" rel="noopener">किताब खोलिए</a><a class="rg-pdf" href="${K.pdf}" download>डाउनलोड कीजिए (PDF, ${K.pages} पन्ने, ${K.size})</a></p>
<details><summary>अठारह वार्ताओं की सूची</summary><ol>${K.soochi.map(s => `<li><a href="${K.pdf}#page=${s[2]}" target="_blank" rel="noopener" lang="en">${esc(s[0])}</a> <span>${esc(s[1])}</span></li>`).join("")}</ol></details></div></section>
<section class="rg-jyoti"><img src="${A.img}" alt="${A.naam}" width="1100" height="1467" loading="lazy" decoding="async"><div><h2>${A.naam}</h2>${A.p.map(para).join("")}<p class="rg-links">${A.links.map(l => `<a href="${l[1]}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join("")}</p></div></section>
<section class="rg-ant">${share}<p class="rg-fine">घटक का चेहरा और फ़िल्मों के फ़्रेम इसी किताब से हैं। किताब इजाज़त के साथ प्रकाशित। हिंदी अनुवाद: ज्योति शोभा, विशेष रूप से देशकाल के लिए।</p>${supportEnd ? supportEnd() : ""}${charcha ? charcha("vh:ritwik-ghatak", "घटक की किस बात से आप सहमत नहीं हैं?", "hi") : ""}</section></div>`;
    const og = "/og/ritwik-ghatak.jpg";
    const ld = { "@context": "https://schema.org", "@type": "Article", headline: th, url: pata, inLanguage: "hi", datePublished: D.date + "T06:00:00+05:30", image: SITE + og, about: { "@type": "Person", name: "ऋत्विक घटक", alternateName: "Ritwik Ghatak" }, translator: { "@type": "Person", name: A.naam }, publisher: { "@type": "NewsMediaOrganization", name: "देशकाल", url: SITE + "/" } };
    return layout({ title: th, desc: D.dek, url, body, tab: "purane", published: D.date, ...(fs.existsSync("public" + og) ? { image: og } : {}), extraHead: head + `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` });
  }
  return { on, front, patti, page, url, head, D };
};

/* ऋत्विक घटक से आमने-सामने (अनुवाद: ज्योति शोभा), 30 दिसंबर 2026
   सब कुछ data/ghatak.json से। होमपेज का बड़ा सेक्शन सिर्फ़ `date` वाले अंक में, आमुख से ऊपर; अगले दिन से `patti.tak` तक नीचे छोटी पट्टी; पन्ना /ritwik-ghatak/ उस दिन से हमेशा।
   चेहरा किताब के आवरण से है (public/media/ghatak/chehra.webp) और इंटरव्यू के शब्दों से बनता है: src/ghatak-client.js। रूप: src/ghatak.css। */
const fs = require("fs"), F = "data/ghatak.json";
const X = {
  hi: { chhota: "पूरी बातचीत", k: "विशेष प्रस्तुति", naam: "ऋत्विक घटक", puchho: "घटक से पूछिए", dek: "ऋत्विक घटक से लंबी बातचीत: फ़िल्म, बंटवारा, शराब, ईश्वर, सत्यजित राय और रवीन्द्रनाथ पर, बिना किसी लिहाज़ के।", anu: "हिंदी अनुवाद", ke: "विशेष रूप से देशकाल के लिए", padho: "पूरी बातचीत पढ़िए", pdf: "मूल किताब (PDF)", alt: "ऋत्विक घटक का चेहरा, इसी बातचीत के शब्दों से बना हुआ" },
  en: { chhota: "Full interview", k: "A special presentation", naam: "Ritwik Ghatak", puchho: "Ask Ghatak", dek: "A long conversation with Ritwik Ghatak on film, Partition, drink, god, Satyajit Ray and Tagore, with no courtesies observed.", anu: "Hindi translation", ke: "exclusively for Deshkaal", padho: "Read the full conversation", pdf: "The book (PDF)", alt: "Ritwik Ghatak's face, made from the words of this interview" },
  ur: { chhota: "پوری گفتگو", k: "خصوصی پیشکش", naam: "رتوک گھٹک", puchho: "گھٹک سے پوچھیے", dek: "رتوک گھٹک سے لمبی گفتگو: فلم، بٹوارہ، شراب، خدا، ستیہ جیت رائے اور رویندر ناتھ پر، بغیر کسی لحاظ کے۔", anu: "ہندی ترجمہ", ke: "خاص طور پر دیش کال کے لیے", padho: "پوری گفتگو پڑھیے", pdf: "اصل کتاب انگریزی میں (PDF)", alt: "رتوک گھٹک کا چہرہ، اسی گفتگو کے لفظوں سے بنا ہوا" }
};
/* पन्ने की भाषा; इंटरव्यू का अंग्रेज़ी पाठ मूल किताब से, उर्दू अनुवाद देशकाल का: data/ghatak-anuvad.json */
const P = {
  hi: { gh: "ऋत्विक घटक", anuvadak: "अनुवादक", baat: "अनुवादक की बात", hisse: "बातचीत के हिस्से", tippani: "देशकाल की टिप्पणी", nt: "संपादकीय नोट", kitab: "पूरी किताब यहीं पढ़िए",
    kp: "यह बातचीत इसी किताब से ली गयी है। पंद्रह साल में अलग-अलग लोगों से हुई अठारह वार्ताएं, अंग्रेज़ी में। संकलन और संपादन शिवादित्य दासगुप्ता और संदीपन भट्टाचार्य का है, अंग्रेज़ी अनुवाद चिल्का घोष का। सिने सेंट्रल, कलकत्ता और मंचाशा ने इसे जनवरी 2003 में छापा था। स्कैन पुराना है, इसलिए छपाई कहीं-कहीं धुंधली मिलेगी।",
    kholiye: "किताब खोलिए", down: (n, z) => `डाउनलोड कीजिए (PDF, ${n} पन्ने, ${z})`, soochi: "अठारह वार्ताओं की सूची", links: ["हिन्दवी पर कविताएं", "समालोचन पर कविताएं"], share: ["आगे भेजिए", "भेजिए", "लिंक कॉपी"],
    fine: "घटक का चेहरा और फ़िल्मों के फ़्रेम इसी किताब से हैं। किताब इजाज़त के साथ प्रकाशित। हिंदी अनुवाद: ज्योति शोभा, विशेष रूप से देशकाल के लिए।", bahas: "घटक की किस बात से आप सहमत नहीं हैं?", bhasha: "यह बातचीत इन भाषाओं में भी" },
  en: { gh: "Ritwik Ghatak", anuvadak: "Hindi translator", baat: "The translator’s note", hisse: "Parts of the conversation", tippani: "A note from Deshkaal", nt: "Editor’s note", kitab: "Read the whole book here",
    kp: "This conversation comes from this book: eighteen interviews given to different people over fifteen years. It was compiled and edited by Sibaditya Dasgupta and Sandipan Bhattacharya, with English translation by Chilka Ghosh, and published in January 2003 by Cine Central, Calcutta and Manchasha. The scan is old, so the print is faint in places.",
    kholiye: "Open the book", down: (n, z) => `Download (PDF, ${n} pages, ${z})`, soochi: "The eighteen interviews", links: ["Poems on Hindwi", "Poems on Samalochan"], share: ["Share", "Share", "Copy link"],
    fine: "The English text, Ghatak’s face and the film frames are from this book, published here with permission. The selection follows Jyoti Shobha’s Hindi translation, made exclusively for Deshkaal; her note was put into English by Deshkaal.", bahas: "Which of Ghatak’s views do you disagree with?", bhasha: "Also read this conversation in" },
  ur: { gh: "رتوک گھٹک", anuvadak: "ہندی مترجم", baat: "مترجم کی بات", hisse: "گفتگو کے حصے", tippani: "دیش کال کی بات", nt: "مدیر کا نوٹ", kitab: "پوری کتاب یہیں پڑھیے",
    kp: "یہ گفتگو اسی کتاب سے لی گئی ہے۔ پندرہ سال میں الگ الگ لوگوں کو دیے گئے اٹھارہ انٹرویو، انگریزی میں۔ ترتیب اور ادارت شبادتیہ داس گپتا اور سندیپن بھٹاچاریہ کی ہے، انگریزی ترجمہ چلکا گھوش کا۔ سنے سنٹرل، کلکتہ اور منچاشا نے اسے جنوری 2003 میں چھاپا تھا۔ اسکین پرانا ہے، اس لیے چھپائی کہیں کہیں دھندلی ملے گی۔",
    kholiye: "کتاب کھولیے", down: (n, z) => `ڈاؤن لوڈ کیجیے (PDF، ${n} صفحے، ${z})`, soochi: "اٹھارہ انٹرویو کی فہرست", links: ["ہندوی پر نظمیں", "سمالوچن پر نظمیں"], share: ["آگے بھیجیے", "بھیجیے", "لنک کاپی"],
    fine: "گھٹک کا چہرہ اور فلموں کے فریم اسی کتاب سے ہیں۔ کتاب اجازت کے ساتھ شائع کی گئی ہے۔ ہندی ترجمہ: جیوتی شوبھا، خاص طور پر دیش کال کے لیے۔ اردو ترجمہ: دیش کال۔", bahas: "گھٹک کی کس بات سے آپ متفق نہیں ہیں؟", bhasha: "یہ گفتگو ان زبانوں میں بھی" }
};
const MAH = { "जनवरी": ["January", "جنوری"], "फ़रवरी": ["February", "فروری"], "मई": ["May", "مئی"], "जुलाई": ["July", "جولائی"], "अगस्त": ["August", "اگست"], "सितंबर": ["September", "ستمبر"], "अक्टूबर": ["October", "اکتوبر"], "अप्रैल": ["April", "اپریل"] };
const BH = { hi: "हिंदी", en: "English", ur: "اردو" };
const JN = { hi: "ज्योति शोभा", en: "Jyoti Shobha", ur: "جیوتی شوبھا" };
module.exports = function ({ layout, charcha, esc, SITE, LATEST, supportEnd }) {
  let D = null; try { D = JSON.parse(fs.readFileSync(F, "utf8")); } catch (e) { if (fs.existsSync(F)) console.warn(`चेतावनी: ${F}: ${e.message}`); }
  const on = !!D && D.active !== false && D.date <= LATEST, LS = ["hi", "en", "ur"], url = lg => on ? `${lg === "hi" ? "" : "/" + lg}/${D.slug}/` : "";
  const TR = on ? JSON.parse(fs.readFileSync("data/ghatak-anuvad.json", "utf8")) : {};
  if (on) for (const l of ["en", "ur"]) D.reel.forEach((r, i) => { if (TR[l].reel[i].qa.length !== r.qa.length) throw new Error(`data/ghatak-anuvad.json: ${l}, हिस्सा ${i + 1}: सवालों की गिनती हिंदी से अलग है`); });
  const pana = lg => lg === "hi" ? D : TR[lg];
  const ver = f => require("crypto").createHash("md5").update(fs.readFileSync(f)).digest("hex").slice(0, 8);
  const head = `<link rel="stylesheet" href="/ghatak.css?v=${ver("src/ghatak.css")}"><script defer src="/ghatak.js?v=${ver("src/ghatak-client.js")}"></script>`;
  const shabd = lg => pana(lg).reel.flatMap(r => r.qa.flatMap(q => q.a)).join(" ").replace(lg === "en" ? /[()“”~]/g : /[A-Za-z()“”„~’‘]/g, "").replace(/ - /g, " ").replace(/\s+/g, " ").slice(0, 7000);
  const chehra = lg => `<div class="rg-chehra" data-shabd="${esc(shabd(lg))}" data-lipi="${lg}"><img src="/media/ghatak/chehra.webp" width="960" height="998" alt="${X[lg].alt}"><canvas aria-hidden="true"></canvas></div>`;
  const puchho = (lg, chuna = 0) => `<div class="rg-puchho" role="group" aria-label="${X[lg].puchho}"><span>${X[lg].puchho}</span>${D.puchho.map((p, i) => `<button type="button" aria-pressed="${i === chuna}" data-j="${esc(p[lg])}" data-lal="${esc(p[lg])}">${esc(p.k[lg])}</button>`).join("")}</div>`;

  /* अगले दिन से `patti.tak` तक होमपेज पर नीचे छोटी पट्टी (मालिक, 30 दिसंबर 2026); हर दिन घटक का एक अलग जवाब, `patti.kram` के क्रम में।
     `tak` के बाद यही पट्टी होमपेज के सबसे नीचे वाले कमरे में रहती है (sabseNeeche): src/pattiyan.js */
  function patti(lg, sabseNeeche) {
    const P = on && D.patti; if (!P || LATEST <= D.date || !sabseNeeche && LATEST > P.tak) return "";
    const t = X[lg], din = Math.round((Date.parse(LATEST) - Date.parse(D.date)) / 864e5) - 1, j = D.puchho[P.kram[din % P.kram.length]];
    return `<section class="rg rg-patti"${sabseNeeche ? "" : ' id="r-patti"'} aria-label="${t.naam}">${chehra(lg)}<div class="rg-baat"><h2>${t.naam}</h2><p class="rg-jawab"><a href="${url(lg)}">${esc(j[lg])}</a></p>
<p class="rg-anu"><span class="rg-btn" aria-hidden="true">${t.chhota}</span><span>${t.anu}: <b>${JN[lg]}</b></span></p></div></section>`;
  }

  /* होमपेज: सिर्फ़ उसी तारीख़ के अंक में */
  function front(lg) {
    if (!on || D.date !== LATEST) return "";
    const t = X[lg];
    return `<section class="rg rg-ghar" id="r-ghatak" aria-label="${t.naam}">${chehra(lg)}<div class="rg-baat"><p class="rg-k">${t.k}</p><h2><a href="${url(lg)}">${t.naam}</a></h2>
<p class="rg-jawab" aria-live="polite">${esc(D.puchho[0][lg])}</p>${puchho(lg)}
<p class="rg-dek">${t.dek}</p>
<div class="rg-neeche"><a class="rg-btn" href="${url(lg)}">${t.padho}</a><a class="rg-pdf" href="${D.kitab.pdf}" target="_blank" rel="noopener">${t.pdf}</a></div>
<p class="rg-anu"><img src="${D.anuvadak.chehra}" alt="${JN[lg]}" width="64" height="64"><span>${t.anu}: <b>${JN[lg]}</b><br>${t.ke}</span></p></div></section>`;
  }

  function page(lg) {
    const K = D.kitab, A = D.anuvadak, T = P[lg], W = pana(lg), J = lg === "hi" ? A.p : W.anuvadak, naam = JN[lg]; let n = 0;
    const pata = SITE + url(lg), th = `${T.gh}: ${W.h}`, u = encodeURIComponent(pata), t2 = encodeURIComponent(th);
    const share = `<div class="share" data-url="${pata}" data-title="${esc(th)}"><span class="share-l">${T.share[0]}</span><button class="sh sh-native" type="button" hidden>${T.share[1]}</button><a class="sh" href="https://wa.me/?text=${t2}%0A${u}" target="_blank" rel="noopener">WhatsApp</a><a class="sh" href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a><a class="sh" href="https://twitter.com/intent/tweet?text=${t2}&url=${u}" target="_blank" rel="noopener">X</a><button class="sh sh-copy" type="button">${T.share[2]}</button></div>`;
    const para = a => a[0] === "~" ? `<p class="rg-byora">${esc(a.slice(1))}</p>` : `<p>${esc(a)}</p>`;
    const din = x => lg === "hi" ? x : x.replace(/[\u0900-\u097F]+/g, m => (MAH[m.normalize("NFC")] || MAH[m] || [m, m])[lg === "en" ? 0 : 1]);
    const reel = (r, i) => `<section class="rg-reel" id="reel-${i + 1}"><header style="--pos:${D.reel[i].pos}"><img src="/media/ghatak/${D.reel[i].img}.webp" alt="" loading="lazy" decoding="async"><div><h2>${esc(r.t)}</h2><p>${esc(r.p)}</p></div></header>
${r.qa.map(q => { n++; return `<article class="rg-sj" id="s${n}"><h3>${esc(q.q)}</h3><div class="rg-j">${q.a.map(para).join("")}${q.nt ? `<aside class="rg-nt"><b>${T.nt}</b>${q.nt.map(x => `<p>${esc(x)}</p>`).join("")}</aside>` : ""}</div></article>`; }).join("\n")}</section>`;
    const body = `<div class="rg-panna"><section class="rg rg-sir">${chehra(lg)}<div class="rg-baat"><p class="rg-k">${esc(W.naam)}</p><h1>${esc(W.h)}</h1><p class="rg-dek">${esc(W.dek)}</p>
<p class="rg-bhasha">${T.bhasha} ${LS.filter(l => l !== lg).map(l => `<a href="${url(l)}" lang="${l}" hreflang="${l}">${BH[l]}</a>`).join(" ")}</p>
<p class="rg-jawab" aria-live="polite">${esc(D.puchho[1][lg])}</p>${puchho(lg, 1)}</div></section>
<section class="rg-bhumika"><figure><a href="${A.full}" target="_blank" rel="noopener"><img src="${A.chehra}" alt="${naam}" width="480" height="480"></a><figcaption><b>${naam}</b>${T.anuvadak}</figcaption></figure><div><h2>${T.baat}</h2>${W.intro.map(para).join("")}</div></section>
<nav class="rg-soochi" aria-label="${T.hisse}">${W.reel.map((r, i) => `<a href="#reel-${i + 1}"><img src="/media/ghatak/${D.reel[i].img}.webp" alt="" style="object-position:${D.reel[i].pos}" loading="lazy" decoding="async"><b>${esc(r.t)}</b></a>`).join("")}</nav>
<section class="rg-woh"><img src="/media/ghatak/f-ritwik.webp" alt="${T.gh}" loading="lazy" decoding="async"><div><h2>${esc(W.parichay_h)}</h2>${W.parichay.map(para).join("")}</div></section>
${W.reel.map(reel).join("\n")}
<section class="rg-ant"><div class="rg-tippani"><h2>${T.tippani}</h2>${W.tippani.map(para).join("")}</div></section>
<section class="rg-kitab" id="kitab"><a class="rg-jild" href="${K.pdf}" target="_blank" rel="noopener"><img src="/media/ghatak/chehra.webp" alt=""><span lang="en" dir="ltr">Ritwik Ghatak<b>Face to Face</b><i>Conversations with the Master 1962-1977</i></span></a>
<div><h2>${T.kitab}</h2><p>${T.kp}</p>
<p class="rg-neeche"><a class="rg-btn" href="${K.pdf}" target="_blank" rel="noopener">${T.kholiye}</a><a class="rg-pdf" href="${K.pdf}" download>${T.down(K.pages, K.size)}</a></p>
<details><summary>${T.soochi}</summary><ol>${K.soochi.map(s => `<li><a href="${K.pdf}#page=${s[2]}" target="_blank" rel="noopener" lang="en"><bdi>${esc(s[0])}</bdi></a> <span>${esc(din(s[1]))}</span></li>`).join("")}</ol></details></div></section>
<section class="rg-jyoti"><img src="${A.img}" alt="${naam}" width="1100" height="1467" loading="lazy" decoding="async"><div><h2>${naam}</h2>${J.map(para).join("")}<p class="rg-links">${A.links.map((l, i) => `<a href="${l[1]}" target="_blank" rel="noopener">${esc(T.links[i])}</a>`).join("")}</p></div></section>
<section class="rg-ant">${share}<p class="rg-fine">${T.fine}</p>${supportEnd ? supportEnd() : ""}${charcha ? charcha("vh:ritwik-ghatak", T.bahas, lg) : ""}</section></div>`;
    const og = `/og/ritwik-ghatak${lg === "hi" ? "" : "-" + lg}.jpg`;
    const ld = { "@context": "https://schema.org", "@type": "Article", headline: th, url: pata, inLanguage: lg, datePublished: D.date + "T06:00:00+05:30", image: SITE + og, about: { "@type": "Person", name: T.gh, alternateName: "Ritwik Ghatak" }, ...(lg === "ur" ? {} : { translator: { "@type": "Person", name: lg === "hi" ? A.naam : "Chilka Ghosh" } }), publisher: { "@type": "NewsMediaOrganization", name: "देशकाल", url: SITE + "/" } };
    return layout({ title: th, desc: W.dek, url: url(lg), body, tab: "purane", published: D.date, alt: Object.fromEntries(LS.map(l => [l, url(l)])), ...(fs.existsSync("public" + og) ? { image: og } : {}), extraHead: head + `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` });
  }
  return { on, front, patti, page, url, head, D, pana, JN };
};

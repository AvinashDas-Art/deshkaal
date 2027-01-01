/* ग़ालिब की कविता: शुभ चक्रवर्ती का विशेष आलेख (2 जनवरी 2027)
   होमपेज का कमरा `ghalib` सिर्फ़ `date` वाले अंक में, सबसे ऊपर; पन्ना /ghalib/ उस दिन से हमेशा, तीनों भाषाओं में।
   रूप शेर से निकला है: "मैं अंदलीब-ए-गुलशन-ए-ना-आफ़रीदा हूं"। बाग़ पहले सिर्फ़ रेखाओं में है, पढ़ने के साथ उसमें रंग आता है।
   पाठ: data/ghalib/hi.txt, en.txt, ur.txt (हर पंक्ति एक टुकड़ा, तीनों में बराबर)। "# " खंड, "@ " शेर (ghalib.json का sher), "@@ " शेरों का समूह, "> " उद्धरण, "= " भावार्थ।
   चित्र: public/media/ghalib/ (पौधे p-*.webp, उनकी रेखाएं p-*-rekha.webp)। रूप: src/ghalib.css, चाल: src/ghalib-client.js */
const fs = require("fs"), DIR = "data/ghalib/", LS = ["hi", "en", "ur"], M = "/media/ghalib/", BH = { hi: "हिंदी", en: "English", ur: "اردو" };
const X = {
  hi: { padho: "पूरा आलेख पढ़िए", ishara: "यह बाग़ अभी रेखाओं में है। आप पढ़ते जाएंगे, इसमें रंग आते जाएंगे।", bhasha: "यह आलेख इन भाषाओं में भी", share: ["आगे भेजिए", "भेजिए", "लिंक कॉपी"], bahas: "ग़ालिब का कौन सा शेर आपको सबसे देर से समझ आया?",
    saatH: "सात शेर, हाली ने बस एक के मानी बताये", saatP: "कली छूइए, मानी खुलेंगे।", mani: "मानी खोलिए", tip: "मानी: देशकाल", ghar: "ग़ालिब",
    cap: { bulbul: "गुल और बुलबुल, लुत्फ़ अली ख़ां शीराज़ी, ईरान, लगभग 1850", chowk: "ग़ालिब के दिनों की दिल्ली: चांदनी चौक, 1858. फ़ोटो: फ़ेलिस बियातो", hiran: "काला हिरन, शाहजहां एल्बम, सत्रहवीं सदी", khat: "मुंशी हरगोपाल तफ़्ता के नाम ग़ालिब का ख़त, उनकी अपनी लिखावट में, 20 मई 1868", jama: "जामा मस्जिद और उसके सामने का बाज़ार, दिल्ली, 1852 का जलरंग" },
    fine: "ग़ालिब का चित्र उनकी 1869 से पहले की तस्वीर पर आधारित है, बिंदुओं से देशकाल ने बनाया है। फूल शाहजहां एल्बम के हाशिये से हैं (सत्रहवीं सदी, मेट्रोपॉलिटन म्यूज़ियम ऑफ़ आर्ट)। ये सब और पुरानी दिल्ली की तस्वीरें कॉपीराइट से मुक्त हैं, विकिमीडिया कॉमन्स से। गुल और बुलबुल: लूव्र संग्रहालय, CC BY-SA 4.0.",
    alt: "बिंदुओं से बना मिर्ज़ा ग़ालिब का चित्र: ऊंची काली टोपी, सफ़ेद दाढ़ी, हल्का चोग़ा" },
  en: { padho: "Read the essay", ishara: "This garden is still only in outline. As you read, the colour will come in.", bhasha: "Also read this essay in", share: ["Share", "Share", "Copy link"], bahas: "Which couplet of Ghalib's took you longest to understand?",
    saatH: "Seven couplets, and Hali explained just one", saatP: "Touch a flower and its meaning opens.", mani: "Open the meaning", tip: "Meaning: Deshkaal", ghar: "Ghalib",
    cap: { bulbul: "Rose and nightingale, Lutf Ali Khan Shirazi, Iran, c. 1850", chowk: "The Delhi of Ghalib's days: Chandni Chowk, 1858. Photograph: Felice Beato", hiran: "Black buck, Shah Jahan Album, seventeenth century", khat: "Ghalib's letter to Munshi Hargopal Tafta, in his own hand, 20 May 1868", jama: "The Jama Masjid and the bazaar before it, Delhi, a watercolour of 1852" },
    fine: "Translated from the Hindi by Deshkaal. The portrait of Ghalib was made by Deshkaal in dots, after a photograph taken before 1869. The flowers are from the margins of the Shah Jahan Album (seventeenth century, The Metropolitan Museum of Art). These and the views of old Delhi are free of copyright, from Wikimedia Commons. Rose and nightingale: Louvre, CC BY-SA 4.0.",
    alt: "Mirza Ghalib drawn in dots: a tall black cap, a white beard, a pale robe" },
  ur: { padho: "پورا مضمون پڑھیے", ishara: "یہ باغ ابھی لکیروں میں ہے۔ آپ پڑھتے جائیں گے، اس میں رنگ آتے جائیں گے۔", bhasha: "یہ مضمون ان زبانوں میں بھی", share: ["آگے بھیجیے", "بھیجیے", "لنک کاپی"], bahas: "غالب کا کون سا شعر آپ کو سب سے دیر سے سمجھ آیا؟",
    saatH: "سات شعر، حالی نے بس ایک کے معنی بتائے", saatP: "کلی چھوئیے، معنی کھلیں گے۔", mani: "معنی کھولیے", tip: "معنی: دیش کال", ghar: "غالب",
    cap: { bulbul: "گل اور بلبل، لطف علی خاں شیرازی، ایران، لگ بھگ 1850", chowk: "غالب کے دنوں کی دلی: چاندنی چوک، 1858۔ فوٹو: فیلیس بیاتو", hiran: "کالا ہرن، شاہجہاں البم، سترھویں صدی", khat: "منشی ہرگوپال تفتہ کے نام غالب کا خط، ان کی اپنی تحریر میں، 20 مئی 1868", jama: "جامع مسجد اور اس کے سامنے کا بازار، دلی، 1852 کا آبی رنگ" },
    fine: "ہندی سے اردو: دیش کال۔ غالب کی تصویر ان کی 1869 سے پہلے کی فوٹو پر مبنی ہے، نقطوں سے دیش کال نے بنائی ہے۔ پھول شاہجہاں البم کے حاشیے سے ہیں (سترھویں صدی، میٹروپولیٹن میوزیم آف آرٹ)۔ یہ سب اور پرانی دلی کی تصویریں کاپی رائٹ سے آزاد ہیں، ویکی میڈیا کامنز سے۔ گل اور بلبل: لوور میوزیم، CC BY-SA 4.0۔",
    alt: "نقطوں سے بنی مرزا غالب کی تصویر: اونچی کالی ٹوپی، سفید داڑھی، ہلکا چوغہ" }
};
/* पौधे और उनके नाप */
const PED = { anar: [428, 814], gulab: [460, 510], jamuni: [412, 764], kali: [148, 644], kamal: [352, 565], lala: [412, 564], latkan: [364, 553], narangi: [416, 725], neel: [460, 506], neel2: [460, 463], peela: [415, 517], sosan: [460, 522], tulip: [460, 416], tulip1: [136, 486] };
/* बाग़ की क़तार: [पौधा, बायीं जगह %, ऊंचाई (क़तार की ऊंचाई का हिस्सा), उलटा] */
const KATAR = [["narangi", -1, .74], ["peela", 7.5, .6], ["tulip", 15, .5], ["kali", 25.5, .76], ["sosan", 28, .66], ["neel", 37.5, .62, 1], ["lala", 46.5, .7], ["kamal", 54.5, .62], ["tulip", 60, .42, 1], ["gulab", 68.5, .44], ["latkan", 76, .44], ["tulip1", 83.5, .5], ["jamuni", 88.5, .9, 1]];
/* हाशिये के पौधे, पढ़ने के क्रम में */
const HASHIYA = ["narangi", "gulab", "kamal", "jamuni", "peela", "sosan", "anar", "neel", "lala", "latkan", "neel2", "tulip"];
/* चित्र किस टुकड़े के बाद (खंड के पहले वाले चित्र: खंड 2 और 3) */
const CHITRA = { 4: "bulbul", 91: "khat" }, KHAND = { 2: ["chowk", 1800, 1266], 3: ["jama", 768, 537] }, NAAP = { bulbul: [755, 1205], khat: [230, 445], hiran: [1300, 1227] };

module.exports = function ({ layout, charcha, esc, SITE, LATEST, supportEnd }) {
  let D = null; try { D = JSON.parse(fs.readFileSync(DIR + "ghalib.json", "utf8")); } catch (e) { if (fs.existsSync(DIR)) console.warn(`चेतावनी: ${DIR}: ${e.message}`); }
  const on = !!D && D.active !== false && D.date <= LATEST, url = lg => on ? `${lg === "hi" ? "" : "/" + lg}/${D.slug}/` : "";
  const P = {};
  if (on) { for (const l of LS) P[l] = fs.readFileSync(`${DIR}${l}.txt`, "utf8").trim().split("\n");
    const roop = x => /^(# |@@? \w+|> |= )/.exec(x)?.[0].replace(/^# .*/, "#") || "p";
    for (const l of ["en", "ur"]) P.hi.forEach((x, i) => { if (!P[l][i] || roop(x) !== roop(P[l][i])) throw new Error(`${DIR}${l}.txt: पंक्ति ${i + 1} हिंदी से मेल नहीं खाती`); }); }
  const ver = f => require("crypto").createHash("md5").update(fs.readFileSync(f)).digest("hex").slice(0, 8);
  const head = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rozha+One&family=Noto+Nastaliq+Urdu:wght@400;600&display=swap"><link rel="stylesheet" href="/ghalib.css?v=${ver("src/ghalib.css")}"><script defer src="/ghalib.js?v=${ver("src/ghalib-client.js")}"></script>`;
  /* स्क्रिप्ट हो और पाठक ने चाल कम न मांगी हो, तभी बाग़ रेखाओं से शुरू होता है; वरना पूरा खिला दिखता है */
  const taala = `<script>matchMedia("(prefers-reduced-motion:reduce)").matches||!("IntersectionObserver"in window)||document.documentElement.classList.add("gb-js")</script>`;

  const ped = (n, style = "", cls = "", eager) => { const [w, h] = PED[n], lz = eager ? "" : ' loading="lazy"';
    return `<span class="gb-ped ${cls}" style="aspect-ratio:${w}/${h};${style}" aria-hidden="true"><img class="gb-rekha" src="${M}p-${n}-rekha.webp" alt="" width="${w}" height="${h}"${lz} decoding="async"><img class="gb-rang" src="${M}p-${n}.webp" alt="" width="${w}" height="${h}"${lz} decoding="async"></span>`; };
  const bagh = (cls = "", eager) => `<div class="gb-bagh ${cls}" aria-hidden="true">${KATAR.map(([n, x, h, u], i) => ped(n, `left:${x}%;height:${h * 100}%;--i:${Math.abs(i - 8)}`, `${u ? "gb-ulta" : ""}${i % 2 ? " gb-kam" : ""}`, eager)).join("")}</div>`;
  const ghalib = (lg, eager) => `<img class="gb-ghalib" src="${M}ghalib.webp" srcset="${M}ghalib-600.webp 600w, ${M}ghalib.webp 1080w" sizes="(max-width:820px) 78vw, 560px" width="1080" height="1896" alt="${esc(X[lg].alt)}"${eager ? "" : ' loading="lazy"'} decoding="async">`;
  const sher = (k, lg, cls = "") => { const s = typeof k === "string" ? D.sher[k] : k; return `<blockquote class="gb-sher ${cls}">${lg === "en" ? `<p class="gb-mool" lang="ur" dir="rtl">${s.ur.map(x => `<span>${esc(x)}</span>`).join("")}</p>` : ""}<p>${s[lg].map(x => `<span>${esc(x)}</span>`).join("")}</p></blockquote>`; };
  const naam = lg => D[lg].by, sheershak = lg => D[lg].h.join(" ");
  const misra = `<p class="gb-misra" lang="ur" dir="rtl">میں عندلیبِ گلشنِ نا آفریدہ ہوں</p>`;
  const h = lg => D[lg].h.map(x => `<span>${esc(x)}</span>`).join(" ");

  function front(lg) {
    if (!on || D.date !== LATEST) return "";
    const W = D[lg];
    return `<section class="gb gb-ghar" id="r-ghalib" aria-label="${esc(W.mool)}">${taala}<div class="gb-manch">${ghalib(lg, true)}<div class="gb-naam"><p class="gb-k">${esc(W.k)}</p>${misra}<h2><a href="${url(lg)}">${h(lg)}</a></h2><p class="gb-by"><b>${esc(W.mool)}</b> ${esc(W.by)}</p><p class="gb-dek">${esc(W.dek)}</p><span class="gb-btn" aria-hidden="true">${X[lg].padho}</span></div>${bagh("gb-khud", true)}</div></section>`;
  }

  const figure = (n, lg, cls = "", [w, hh] = NAAP[n]) => `<figure class="gb-fig gb-f-${n} ${cls}"><img src="${M}${n}.webp"${n === "chowk" ? ` srcset="${M}chowk-900.webp 900w, ${M}chowk.webp 1800w" sizes="(max-width:1180px) 100vw, 1120px"` : ""} width="${w}" height="${hh}" alt="${esc(X[lg].cap[n])}" loading="lazy" decoding="async"><figcaption>${esc(X[lg].cap[n])}</figcaption></figure>`;
  const saat = lg => `<section class="gb-saat"><header><h2>${esc(X[lg].saatH)}</h2><p>${esc(X[lg].saatP)}</p></header><div>${D.saat.map(s => `<details class="gb-kali"><summary>${ped(s.phool)}<span class="gb-kd">${sher(s, lg)}<b>${esc(X[lg].mani)}</b></span></summary><p class="gb-mani">${esc(s.m[lg])} <small>${esc((s.tip || {})[lg] || X[lg].tip)}</small></p></details>`).join("")}</div></section>`;

  function matn(lg) {
    let khand = 0, n = 0, akshar = 0; const out = [], band = () => khand && out.push("</div></section>");
    P[lg].forEach((x, i) => { let m;
      if ((m = /^# (.+)/.exec(x))) { band(); khand++; const K = KHAND[khand];
        out.push(`<section class="gb-khand">${K ? figure(K[0], lg, "gb-chauda", [K[1], K[2]]) : ""}<div class="gb-kagaz"><h2 class="gb-ank">${esc(m[1])}</h2>`); if (khand === 1) out.push(sher("bulbul", lg, "gb-pehla")); akshar = 0; return; }
      if ((m = /^@@ (\w+)/.exec(x))) { out.push(m[1] === "saat" ? `</div>${saat(lg)}<div class="gb-kagaz">` : `<div class="gb-ghazal">${D.char.map(s => sher(s, lg)).join("")}</div>`); akshar = 0; return; }
      if ((m = /^@ (\w+)/.exec(x))) out.push(sher(m[1], lg) + (m[1] === "vahshat" ? figure("hiran", lg) : ""));
      else if (x.startsWith("> ")) { const [a, s] = x.slice(2).split(" || "); out.push(`<blockquote class="gb-ud"><p>${esc(a)}</p>${s ? `<cite>${esc(s)}</cite>` : ""}</blockquote>`); }
      else if (x.startsWith("= ")) out.push(`<p class="gb-arth">${x.slice(2).split(" / ").map(y => `<span>${esc(y)}</span>`).join("")}</p>`);
      else { if (akshar > 1250) { out.push(ped(HASHIYA[n % HASHIYA.length], "", `gb-hash ${n % 2 ? "gb-daye" : "gb-baye"}`)); n++; akshar = 0; } out.push(`<p>${esc(x)}</p>`); }
      akshar += x.length; if (CHITRA[i]) out.push(figure(CHITRA[i], lg));
    }); band(); return out.join("\n");
  }

  function page(lg) {
    const t = X[lg], W = D[lg], pata = SITE + url(lg), th = `${sheershak(lg)}: ${W.by}`, u = encodeURIComponent(pata), t2 = encodeURIComponent(th);
    const share = `<div class="share" data-url="${pata}" data-title="${esc(th)}"><span class="share-l">${t.share[0]}</span><button class="sh sh-native" type="button" hidden>${t.share[1]}</button><a class="sh" href="https://wa.me/?text=${t2}%0A${u}" target="_blank" rel="noopener">WhatsApp</a><a class="sh" href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a><a class="sh" href="https://twitter.com/intent/tweet?text=${t2}&url=${u}" target="_blank" rel="noopener">X</a><button class="sh sh-copy" type="button">${t.share[2]}</button></div>`;
    const body = `<article class="gb gb-panna">${taala}<header class="gb-manch gb-sir">${ghalib(lg, true)}<div class="gb-naam"><p class="gb-k">${esc(W.k)}</p>${misra}<h1>${h(lg)}</h1><p class="gb-by"><b>${esc(W.mool)}</b> ${esc(W.by)}</p><p class="gb-ishara">${esc(t.ishara)}</p></div>${bagh("gb-ruka", true)}</header>
<p class="gb-bhasha"><span>${t.bhasha}</span>${LS.filter(l => l !== lg).map(l => `<a href="${url(l)}" lang="${l}" hreflang="${l}">${BH[l]}</a>`).join("")}</p>
${matn(lg)}
<section class="gb-lekhak"><img src="${M}shubh.webp" alt="${esc(W.by)}" width="480" height="480" loading="lazy" decoding="async"><div><h2>${esc(W.by)}</h2>${W.bio.map(p => `<p>${esc(p)}</p>`).join("")}</div></section>
${bagh("gb-khud gb-ant")}
<section class="gb-neeche">${share}<p class="gb-fine">${esc(t.fine)}</p>${supportEnd ? supportEnd() : ""}${charcha ? charcha("vh:ghalib", t.bahas, lg) : ""}</section></article>`;
    const og = `/og/ghalib${lg === "hi" ? "" : "-" + lg}.jpg`;
    const ld = { "@context": "https://schema.org", "@type": "Article", headline: th, name: W.mool, about: { "@type": "Person", name: "Mirza Ghalib" }, url: pata, inLanguage: lg, datePublished: D.date + "T06:00:00+05:30", image: SITE + og, author: { "@type": "Person", name: W.by }, publisher: { "@type": "NewsMediaOrganization", name: "देशकाल", url: SITE + "/" } };
    return layout({ title: th, desc: W.dek, url: url(lg), body, tab: "purane", published: D.date, alt: Object.fromEntries(LS.map(l => [l, url(l)])), ...(fs.existsSync("public" + og) ? { image: og } : {}), extraHead: head + `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` });
  }
  return { on, front, page, url, head, D, naam, sheershak };
};

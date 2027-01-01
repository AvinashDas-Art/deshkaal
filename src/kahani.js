/* ज्योति शोभा की कहानी "खेला" (1 जनवरी 2027)
   सब कुछ data/kahani/khela.json से, तीनों भाषाओं में। होमपेज का कमरा `kahani` सिर्फ़ `date` वाले अंक में; पन्ना /khela/ उस दिन से हमेशा।
   रूप कहानी से निकला है: एक कमरा, रुकी हुई घड़ी, और हर हिस्से के साथ बुझती रोशनी। चित्र लिनोकट की तरह बने हैं: public/media/khela/।
   पाठ के टुकड़े: सीधा वाक्य = कथा, ["b"] = बप्पा, ["f"] = फ़ोन की आवाज़, ["tv"] = एंकर, ["khela"] = आख़िरी ललकार, ["chitra"] = बीच का चित्र। रूप: src/kahani.css */
const fs = require("fs"), F = "data/kahani/khela.json", LS = ["hi", "en", "ur"];
const X = {
  hi: { padho: "कहानी पढ़िए", ghadi: "घड़ी में", bhasha: "यह कहानी इन भाषाओं में भी", share: ["आगे भेजिए", "भेजिए", "लिंक कॉपी"], bahas: "कहानी ख़त्म होने के बाद कौन सा दृश्य आपके साथ रह गया?",
    links: ["हिन्दवी पर कविताएं", "समालोचन पर कविताएं", "ऋत्विक घटक का इंटरव्यू, ज्योति शोभा के अनुवाद में"], fine: "यह कहानी है। इसके पात्र, पार्टियां और घटनाएं कथा का हिस्सा हैं। चित्र: देशकाल।",
    alt: { kamra: "सफ़ेद दीवार वाला ख़ाली कमरा, शतरंजी फ़र्श पर एक आरामकुर्सी और दीवार पर चूहे की बड़ी परछाईं", gali: "खिड़की की सलाख़ों के पार अंधेरी गली में सफ़ेद कार, बोनट पर नारंगी झंडा; चौखट पर जलता हुआ मोबाइल", phone: "टूटा हुआ मोबाइल, उस पर जूते की छाप और दो टुकड़ों में सिम", qameez: "तार पर टंगी फटी सफ़ेद क़मीज़ पर कालिख के पंजे, नीचे जुलूस की परछाइयां", tv: "अंधेरे कमरे में जलता टीवी, हवा में एक चप्पल, फ़र्श पर दूसरी, और भात की थाली", aam: "रात में आम का पेड़ काले तिरपाल जैसा, जिसमें से भाले निकले हैं; दूर एक घर की जलती खिड़की", chaudah: "खुले दरवाज़े में खड़े चौदह लोग, उनकी लंबी परछाइयां आरामकुर्सी की पीठ तक आती हुई", hansi: "सफ़ेद दीवार पर नारंगी रंग से खींची जोकर की हंसी" } },
  en: { padho: "Read the story", ghadi: "The clock says", bhasha: "Also read this story in", share: ["Share", "Share", "Copy link"], bahas: "Which scene stayed with you after the story ended?",
    links: ["Poems on Hindwi", "Poems on Samalochan", "The Ritwik Ghatak interview she translated"], fine: "This is a work of fiction. Its characters, parties and events belong to the story. Translated from the Hindi by Deshkaal. Pictures: Deshkaal.",
    alt: { kamra: "An empty white-walled room, an armchair on a chequered floor and the huge shadow of a mouse on the wall", gali: "Through window bars, a white car with an orange flag in a dark lane; a glowing mobile on the sill", phone: "A smashed mobile with a shoe print on it and a SIM broken in two", qameez: "A torn white shirt on a wire, covered in sooty handprints, above the shadows of a procession", tv: "A television glowing in a dark room, one slipper in the air, another on the floor, and a plate of rice", aam: "A mango tree at night like a black tarpaulin with spears coming out of it; a lit window far away", chaudah: "Fourteen people standing in an open doorway, their long shadows reaching the back of an armchair", hansi: "A joker’s smile painted in orange on a white wall" } },
  ur: { padho: "کہانی پڑھیے", ghadi: "گھڑی میں", bhasha: "یہ کہانی ان زبانوں میں بھی", share: ["آگے بھیجیے", "بھیجیے", "لنک کاپی"], bahas: "کہانی ختم ہونے کے بعد کون سا منظر آپ کے ساتھ رہ گیا؟",
    links: ["ہندوی پر نظمیں", "سمالوچن پر نظمیں", "رتوک گھٹک کا انٹرویو، جیوتی شوبھا کے ترجمے میں"], fine: "یہ کہانی ہے۔ اس کے کردار، پارٹیاں اور واقعات قصے کا حصہ ہیں۔ ہندی سے اردو: دیش کال۔ تصویریں: دیش کال۔",
    alt: { kamra: "سفید دیوار والا خالی کمرہ، شطرنجی فرش پر ایک آرام کرسی اور دیوار پر چوہے کی بڑی پرچھائیں", gali: "کھڑکی کی سلاخوں کے پار اندھیری گلی میں سفید کار، بونٹ پر نارنگی جھنڈا", phone: "ٹوٹا ہوا موبائل، اس پر جوتے کی چھاپ اور دو ٹکڑوں میں سم", qameez: "تار پر ٹنگی پھٹی سفید قمیض پر کالک کے پنجے، نیچے جلوس کی پرچھائیاں", tv: "اندھیرے کمرے میں جلتا ٹی وی، ہوا میں ایک چپل، فرش پر دوسری، اور بھات کی تھالی", aam: "رات میں آم کا پیڑ کالے ترپال جیسا، جس میں سے بھالے نکلے ہیں", chaudah: "کھلے دروازے میں کھڑے چودہ لوگ، ان کی لمبی پرچھائیاں آرام کرسی تک آتی ہوئی", hansi: "سفید دیوار پر نارنگی رنگ سے کھینچی جوکر کی ہنسی" } }
};
const BH = { hi: "हिंदी", en: "English", ur: "اردو" };
const NAAP = { kamra: [2400, 1350], gali: [1600, 2000], phone: [1800, 1800], qameez: [1600, 2000], tv: [2100, 1400], aam: [2400, 1500], chaudah: [2400, 1500], hansi: [2400, 1200] };

module.exports = function ({ layout, charcha, esc, SITE, LATEST, supportEnd }) {
  let D = null; try { D = JSON.parse(fs.readFileSync(F, "utf8")); } catch (e) { if (fs.existsSync(F)) console.warn(`चेतावनी: ${F}: ${e.message}`); }
  const on = !!D && D.active !== false && D.date <= LATEST, url = lg => on ? `${lg === "hi" ? "" : "/" + lg}/${D.slug}/` : "";
  const roop = b => JSON.stringify(b.p.map(x => typeof x === "string" ? 0 : x[0]));
  if (on) for (const l of ["en", "ur"]) D.hi.bhag.forEach((b, i) => { if (roop(b) !== roop(D[l].bhag[i])) throw new Error(`${F}: ${l}, हिस्सा ${i + 1}: टुकड़े हिंदी से अलग हैं`); });
  const GH = on ? JSON.parse(fs.readFileSync("data/ghatak.json", "utf8")).anuvadak : {}, GT = on ? JSON.parse(fs.readFileSync("data/ghatak-anuvad.json", "utf8")) : {};
  const ver = f => require("crypto").createHash("md5").update(fs.readFileSync(f)).digest("hex").slice(0, 8);
  const head = `<link rel="stylesheet" href="/kahani.css?v=${ver("src/kahani.css")}"><script defer src="/kahani.js?v=${ver("src/kahani-client.js")}"></script>`;

  const M = "/media/khela/";
  const img = (n, lg, sizes = "100vw", eager) => `<img src="${M}${n}.webp" srcset="${M}${n}-900.webp 900w, ${M}${n}.webp ${NAAP[n][0]}w" sizes="${sizes}" width="${NAAP[n][0]}" height="${NAAP[n][1]}" alt="${esc(X[lg].alt[n])}"${eager ? "" : ' loading="lazy"'} decoding="async">`;
  const kamra = (lg, eager) => `<picture class="kh-kamra"><source media="(max-width:820px)" srcset="${M}kamra-khada-900.webp 900w, ${M}kamra-khada.webp 1350w" sizes="100vw" width="1350" height="1800">${img("kamra", lg, "100vw", eager)}</picture>`;

  /* रुकी हुई घड़ी: कांटे पिछले वक़्त से इस वक़्त तक आकर ठहर जाते हैं; सेकंड का कांटा कांपता है, आगे नहीं बढ़ता */
  const kaante = t => { const [h, m] = t.split(":").map(Number); return [(h % 12) * 30 + m / 2, m * 6]; };
  const ghadi = (t, lg, pichhla, band) => { const [h, m] = kaante(t), [h0, m0] = kaante(pichhla || t);
    return `<svg class="kh-ghadi${band ? " kh-band" : ""}" viewBox="-50 -50 100 100" role="img" aria-label="${X[lg].ghadi} ${t}" style="--h:${h}deg;--m:${m}deg;--h0:${h0}deg;--m0:${m0}deg"><path class="gh-t" d="M-47 1C-48-27-25-47 1-47 28-48 47-26 47 1 48 28 26 47-1 47-28 48-47 26-47 1Z"/>${Array.from({ length: 12 }, (_, i) => `<path class="gh-n" transform="rotate(${i * 30})" d="${i % 3 ? "M-1-41 1.2-41 .8-36-.7-36Z" : "M-2.2-42 2-41.5 1.6-32-1.5-32.4Z"}"/>`).join("")}<path class="gh-h" d="M-3 7 2.8 7.5 2-24 0-28-2.4-23Z"/><path class="gh-m" d="M-2 9 2 8.6 1.2-34 0-39-1.6-33Z"/><path class="gh-s" d="M-.7 12 .7 12 .4-37-.4-37Z"/><circle class="gh-k" r="3.4"/></svg>`; };

  function tukda(x, lg) {
    if (typeof x === "string") return `<p>${esc(x)}</p>`;
    if (x[0] === "chitra") return `<figure class="kh-beech">${img(x[1], lg, "(max-width:820px) 100vw, 640px")}</figure>`;
    if (x[0] === "khela") return `<p class="kh-khela">${esc(x[1])}</p>`;
    return `<p class="kh-${x[0]}">${esc(x[1])}</p>`;
  }
  const naam = lg => D[lg].by;

  /* होमपेज: सिर्फ़ उसी तारीख़ के अंक में */
  function front(lg) {
    if (!on || D.date !== LATEST) return "";
    const t = X[lg], W = D[lg];
    return `<section class="kh kh-ghar" id="r-kahani" aria-label="${esc(W.h)}">${kamra(lg)}<div class="kh-deewar">${ghadi("2:20", lg)}<p class="kh-k">${W.k}</p><h2><a href="${url(lg)}">${esc(W.h)}</a></h2><p class="kh-by">${esc(W.by)}</p></div>
<div class="kh-farsh"><p>${esc(W.dek)}</p><span class="kh-btn" aria-hidden="true">${t.padho}</span></div></section>`;
  }

  /* 2 जनवरी 2027 से होमपेज के सबसे नीचे छोटी पट्टी: src/pattiyan.js */
  function patti(lg) {
    if (!on) return "";
    const W = D[lg];
    return `<a class="kh pt pt-khela" href="${url(lg)}"><span class="pt-chitra">${img("kamra", lg, "(max-width:820px) 110vw, 60vw")}</span><span class="pt-baat">${ghadi("2:20", lg)}<span><small>${esc(W.k)}</small><strong>${esc(W.h)}</strong><em><b>${esc(W.by)}</b></em></span></span></a>`;
  }

  function page(lg) {
    const t = X[lg], W = D[lg], bio = lg === "hi" ? GH.p : GT[lg].anuvadak, pata = SITE + url(lg), th = `${W.h}: ${W.by}`, u = encodeURIComponent(pata), t2 = encodeURIComponent(th);
    const share = `<div class="share" data-url="${pata}" data-title="${esc(th)}"><span class="share-l">${t.share[0]}</span><button class="sh sh-native" type="button" hidden>${t.share[1]}</button><a class="sh" href="https://wa.me/?text=${t2}%0A${u}" target="_blank" rel="noopener">WhatsApp</a><a class="sh" href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a><a class="sh" href="https://twitter.com/intent/tweet?text=${t2}&url=${u}" target="_blank" rel="noopener">X</a><button class="sh sh-copy" type="button">${t.share[2]}</button></div>`;
    let pichhla = "2:20";
    const bhag = W.bhag.map((b, i) => { const R = D.hi.bhag[i], g = ghadi(R.ghadi, lg, pichhla); pichhla = R.ghadi; const bagal = R.chitra === "gali" || R.chitra === "phone";
      return `<section class="kh-bhag kh-${R.rang}${bagal ? " kh-bagal" : ""}">${R.chitra ? `<figure class="kh-chitra">${img(R.chitra, lg, bagal ? "(max-width:820px) 100vw, 46vw" : "100vw")}</figure>` : ""}<div class="kh-paath"><div class="kh-waqt">${g}</div><div class="kh-matn">${b.p.map(x => tukda(x, lg)).join("\n")}</div></div></section>`; }).join("\n");
    const [a1, a2, a3] = W.ant, Q = [...GH.links.map((l, i) => [t.links[i], l[1]]), [t.links[2], `${lg === "hi" ? "" : "/" + lg}/ritwik-ghatak/`]];
    const body = `<article class="kh kh-panna"><header class="kh-sir">${kamra(lg, true)}<div class="kh-deewar">${ghadi("2:20", lg)}<p class="kh-k">${W.k}</p><h1>${esc(W.h)}</h1><p class="kh-by">${esc(W.by)}</p></div></header>
<p class="kh-bhasha"><span>${t.bhasha} ${LS.filter(l => l !== lg).map(l => `<a href="${url(l)}" lang="${l}" hreflang="${l}">${BH[l]}</a>`).join(" ")}</span></p>
${bhag}
<section class="kh-ant"><p>${esc(a1)}</p><figure class="kh-chitra">${img("chaudah", lg)}</figure><div class="kh-waqt">${ghadi("11:00", lg, "8:00", true)}</div><p>${esc(a2)}</p><p>${esc(a3)}</p><figure class="kh-chitra">${img("hansi", lg)}</figure></section>
<section class="kh-lekhika"><img src="${GH.chehra}" alt="${esc(W.by)}" width="480" height="480" loading="lazy" decoding="async"><div><h2>${esc(W.by)}</h2>${bio.map(p => `<p>${esc(p)}</p>`).join("")}<p class="kh-links">${Q.map(l => `<a href="${l[1]}"${l[1][0] === "/" ? "" : ' target="_blank" rel="noopener"'}>${esc(l[0])}</a>`).join("")}</p></div></section>
<section class="kh-neeche">${share}<p class="kh-fine">${t.fine}</p>${supportEnd ? supportEnd() : ""}${charcha ? charcha("vh:khela", t.bahas, lg) : ""}</section></article>`;
    const og = `/og/khela${lg === "hi" ? "" : "-" + lg}.jpg`;
    const ld = { "@context": "https://schema.org", "@type": "ShortStory", name: W.h, headline: th, url: pata, inLanguage: lg, datePublished: D.date + "T06:00:00+05:30", image: SITE + og, author: { "@type": "Person", name: W.by, alternateName: "Jyoti Shobha" }, publisher: { "@type": "NewsMediaOrganization", name: "देशकाल", url: SITE + "/" } };
    return layout({ title: th, desc: W.dek, url: url(lg), body, tab: "purane", published: D.date, alt: Object.fromEntries(LS.map(l => [l, url(l)])), ...(fs.existsSync("public" + og) ? { image: og } : {}), extraHead: head + `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` });
  }
  return { on, front, patti, page, url, head, D, naam };
};

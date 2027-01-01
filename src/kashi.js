/* नब्बे बरस के काशीनाथ सिंह (संस्मरण: पल्लव), 1 जनवरी 2027
   वे हमारे बीच हैं: "1937-2027" या "की याद में" जैसा कुछ न लिखें, वह जन्म और मृत्यु जैसा पढ़ा जाता है (मालिक, 31 दिसंबर 2026)।
   मालिक का आदेश (31 दिसंबर 2026): हमसफ़र से अलग, अपना विशेष ब्लॉक, और तस्वीर पर आधारित स्केच और पेंटिंग।
   पाठ data/hamsafar/2027-01-01-pallav-kashinath-singh-ganimat.json में ही है, पता भी वही; `roop: "kashi"` से src/hamsafar.js यह पन्ना बनाता है।
   चेहरा नब्बे लहरों से बनता है, हर लहर एक बरस (1937 से 2026): src/kashi-client.js। रूप: src/kashi.css। चित्र: public/media/kashinath/ (भरत एस. तिवारी की तस्वीर पर आधारित)। */
const fs = require("fs"), DIN = "2027-01-01", M = "/media/kashinath/";
const BH = { hi: "हिंदी", en: "English", ur: "اردو" };
const X = {
  hi: { ham: "हमसफ़र", naam: "काशीनाथ सिंह", nabbe: "नब्बे बरस के काशीनाथ सिंह", padho: "पूरा संस्मरण पढ़िए", sans: "संस्मरण", bhasha: "यह संस्मरण इन भाषाओं में भी",
    abtak: "1937 से अब तक", shuru: "अनवरत सफ़र के नब्बे बरस, हर लहर एक बरस।", umar: n => `${n} बरस के`, chuno: "बरस चुनिए", alt: "काशीनाथ सिंह का चेहरा, नब्बे लहरों से बना हुआ",
    saal: { 1937: "1 जनवरी को बनारस के पास जीयनपुर गांव में जन्म", 1997: "काशी हिंदू विश्वविद्यालय से हिंदी विभाग के अध्यक्ष होकर सेवानिवृत्त", 2001: "मध्य प्रदेश सरकार का शरद जोशी सम्मान", 2005: "19 दिसंबर, राजकोट: पल्लव से पहली मुलाक़ात", 2011: "‘रेहन पर रग्घू’ पर साहित्य अकादमी पुरस्कार", 2015: "लेखकों की हत्या और दादरी के विरोध में अकादमी पुरस्कार लौटाने का ऐलान" },
    subah: "सुबह चार बजे, उदयपुर से राजकोट", raat: "रात, गेस्ट हाउस के बाहर टहलते हुए", subahA: "पेंटिंग: भोर में पहाड़ियों के बीच सड़क पर जाती एक सफ़ेद कार", raatA: "पेंटिंग: रात में लैंपपोस्ट की रोशनी में टहलते तीन लोग, पीठ की ओर से", chhA: "पेंटिंग: मेज़ पर छाछ से भरे स्टील के तीन गिलास", telA: "काशीनाथ सिंह की पेंटिंग: सोच में डूबा चेहरा, ठुड्डी पर मुट्ठी", skA: "काशीनाथ सिंह का रेखाचित्र",
    chh: "इस बात की परवाह वे करें जिनके पास दिमाग हो।", gan: "ग़नीमत है।", card: "ऐसी ही बेक़रारी है तो सवाल भेंज दो।", cardN: "पोस्टकार्ड पर आया काशीनाथ सिंह का जवाब, पल्लव के संस्मरण से। यह कार्ड देशकाल का बनाया हुआ चित्र है।",
    kaun: "काशीनाथ सिंह", bio: ["1 जनवरी 1937 को बनारस के पास जीयनपुर गांव में जन्म। काशी हिंदू विश्वविद्यालय में पढ़े, वहीं हिंदी पढ़ायी और 1997 में विभागाध्यक्ष होकर सेवानिवृत्त हुए। अब बनारस में रहकर पूरा समय लिखते हैं। आलोचक नामवर सिंह उनके बड़े भाई थे।", "2011 में ‘रेहन पर रग्घू’ के लिए साहित्य अकादमी पुरस्कार मिला। अक्टूबर 2015 में उन्होंने दादरी की घटना और लेखक एम एम कलबुर्गी की हत्या के विरोध में यह पुरस्कार लौटाने का ऐलान किया।"],
    kitab: [["उपन्यास", "अपना मोर्चा, काशी का अस्सी, रेहन पर रग्घू, महुआचरित, उपसंहार"], ["कहानियां", "लोग बिस्तरों पर, सुबह का डर, आदमीनामा, सदी का सबसे बड़ा आदमी"], ["संस्मरण", "याद हो कि न याद हो, आछे दिन पाछे गये, घर का जोगी जोगड़ा"]],
    tas: "इसी तस्वीर से", tasP: "पन्ने पर काशीनाथ सिंह के तीनों चित्र, नब्बे लहरें, पेंटिंग और रेखाचित्र, भरत एस. तिवारी की खींची इस तस्वीर पर आधारित हैं। पन्ने के सारे चित्र देशकाल ने कंप्यूटर पर बनाए हैं।", tasA: "काशीनाथ सिंह, बैंगनी कुर्ते में, ठुड्डी पर हाथ रखे। तस्वीर: भरत एस. तिवारी", tasC: "तस्वीर: भरत एस. तिवारी",
    lekhak: "लिखने वाले", share: ["आगे भेजिए", "भेजिए", "लिंक कॉपी"], bahas: "काशीनाथ सिंह की कौन सी किताब आपके साथ रह गयी?" },
  en: { ham: "Hamsafar", naam: "Kashinath Singh", nabbe: "Kashinath Singh at ninety", padho: "Read the full memoir", sans: "A memoir", bhasha: "Also read this memoir in",
    abtak: "Since 1937", shuru: "Ninety years, and the journey goes on. Each wave is a year.", umar: n => n === 1 ? "1 year old" : `${n} years old`, chuno: "Pick a year", alt: "Kashinath Singh's face, made of ninety waves",
    saal: { 1937: "Born on 1 January in Jiyanpur, a village near Banaras", 1997: "Retires from Banaras Hindu University as head of the Hindi department", 2001: "Sharad Joshi Samman, from the Madhya Pradesh government", 2005: "19 December, Rajkot: Pallav meets him for the first time", 2011: "Sahitya Akademi Award for ‘Rehan Par Ragghu’", 2015: "Says he will return the Akademi award, in protest at the killing of writers and at Dadri" },
    subah: "Four in the morning, Udaipur to Rajkot", raat: "Night, a stroll outside the guest house", subahA: "Painting: a white car on a road through hills at dawn", raatA: "Painting: three people strolling under street lamps at night, seen from behind", chhA: "Painting: three steel tumblers of buttermilk on a table", telA: "Painting of Kashinath Singh, lost in thought, his fist at his chin", skA: "Sketch of Kashinath Singh",
    chh: "Let those worry about it who have a brain.", gan: "Ghanimat hai.", ganS: "That’s a mercy.", card: "If you are so restless, then send the questions.", cardN: "Kashinath Singh's reply by postcard, as told in Pallav's memoir. This card is an illustration made by Deshkaal.",
    kaun: "Kashinath Singh", bio: ["Born on 1 January 1937 in Jiyanpur, a village near Banaras. He studied at Banaras Hindu University, taught Hindi there, and retired in 1997 as head of the department. He now writes full time from Banaras. The critic Namvar Singh was his elder brother.", "He received the Sahitya Akademi Award in 2011 for ‘Rehan Par Ragghu’. In October 2015 he announced that he would return it, in protest at the Dadri lynching and the killing of the writer M.M. Kalburgi."],
    kitab: [["Novels", "Apna Morcha, Kashi Ka Assi, Rehan Par Ragghu, Mahuacharit, Upsanhar"], ["Stories", "Log Bistaron Par, Subah Ka Dar, Aadminama, Sadi Ka Sabse Bada Aadmi"], ["Memoirs", "Yaad Ho Ki Na Yaad Ho, Aachhe Din Paachhe Gaye, Ghar Ka Jogi Jogda"]],
    tas: "From this photograph", tasP: "All three portraits of Kashinath Singh on this page, the ninety waves, the painting and the sketch, are based on this photograph by Bharat S. Tiwari. All the artwork was made by Deshkaal on a computer.", tasA: "Kashinath Singh in a purple kurta, his hand at his chin. Photograph: Bharat S. Tiwari", tasC: "Photograph: Bharat S. Tiwari",
    lekhak: "The writer", share: ["Share", "Share", "Copy link"], bahas: "Which of Kashinath Singh's books has stayed with you?" },
  ur: { ham: "ہم سفر", naam: "کاشی ناتھ سنگھ", nabbe: "نوّے برس کے کاشی ناتھ سنگھ", padho: "پوری یادداشت پڑھیے", sans: "یادداشت", bhasha: "یہ یادداشت ان زبانوں میں بھی",
    abtak: "1937 سے اب تک", shuru: "مسلسل سفر کے نوّے برس، ہر لہر ایک برس۔", umar: n => `${n} برس کے`, chuno: "برس چنیے", alt: "کاشی ناتھ سنگھ کا چہرہ، نوّے لہروں سے بنا ہوا",
    saal: { 1937: "یکم جنوری کو بنارس کے پاس جیین پور گاؤں میں پیدائش", 1997: "بنارس ہندو یونیورسٹی سے شعبۂ ہندی کے صدر کے طور پر سبکدوش", 2001: "مدھیہ پردیش حکومت کا شرد جوشی سمان", 2005: "19 دسمبر، راجکوٹ: پلّو سے پہلی ملاقات", 2011: "’ریہن پر رگھو‘ پر ساہتیہ اکادمی ایوارڈ", 2015: "ادیبوں کے قتل اور دادری کے خلاف احتجاج میں اکادمی ایوارڈ لوٹانے کا اعلان" },
    subah: "صبح چار بجے، اُدے پور سے راجکوٹ", raat: "رات، گیسٹ ہاؤس کے باہر ٹہلتے ہوئے", subahA: "پینٹنگ: صبح سویرے پہاڑیوں کے بیچ سڑک پر جاتی ایک سفید کار", raatA: "پینٹنگ: رات میں لیمپ پوسٹ کی روشنی میں ٹہلتے تین لوگ، پیچھے سے", chhA: "پینٹنگ: میز پر چھاچھ سے بھرے اسٹیل کے تین گلاس", telA: "کاشی ناتھ سنگھ کی پینٹنگ: سوچ میں ڈوبا چہرہ، ٹھوڑی پر مٹھی", skA: "کاشی ناتھ سنگھ کا خاکہ",
    chh: "اس بات کی پروا وہ کریں جن کے پاس دماغ ہو۔", gan: "غنیمت ہے۔", card: "ایسی ہی بے قراری ہے تو سوال بھیج دو۔", cardN: "پوسٹ کارڈ پر آیا کاشی ناتھ سنگھ کا جواب، پلّو کی یادداشت سے۔ یہ کارڈ دیش کال کی بنائی ہوئی تصویر ہے۔",
    kaun: "کاشی ناتھ سنگھ", bio: ["یکم جنوری 1937 کو بنارس کے پاس جیین پور گاؤں میں پیدا ہوئے۔ بنارس ہندو یونیورسٹی میں پڑھے، وہیں ہندی پڑھائی اور 1997 میں صدرِ شعبہ کے طور پر سبکدوش ہوئے۔ اب بنارس میں رہ کر پورا وقت لکھتے ہیں۔ نقاد نامور سنگھ ان کے بڑے بھائی تھے۔", "2011 میں ’ریہن پر رگھو‘ کے لیے ساہتیہ اکادمی ایوارڈ ملا۔ اکتوبر 2015 میں انہوں نے دادری کے واقعے اور ادیب ایم ایم کلبرگی کے قتل کے خلاف احتجاج میں یہ ایوارڈ لوٹانے کا اعلان کیا۔"],
    kitab: [["ناول", "اپنا مورچہ، کاشی کا اسّی، ریہن پر رگھو، مہوا چرت، اپسنہار"], ["کہانیاں", "لوگ بستروں پر، صبح کا ڈر، آدمی نامہ، صدی کا سب سے بڑا آدمی"], ["یادداشتیں", "یاد ہو کہ نہ یاد ہو، آچھے دن پاچھے گئے، گھر کا جوگی جوگڑا"]],
    tas: "اسی تصویر سے", tasP: "اس صفحے پر کاشی ناتھ سنگھ کی تینوں تصویریں، نوّے لہریں، پینٹنگ اور خاکہ، بھرت ایس تیواری کی کھینچی اس تصویر پر مبنی ہیں۔ صفحے کی ساری تصویریں دیش کال نے کمپیوٹر پر بنائی ہیں۔", tasA: "کاشی ناتھ سنگھ، جامنی کرتے میں، ٹھوڑی پر ہاتھ رکھے۔ تصویر: بھرت ایس تیواری", tasC: "تصویر: بھرت ایس تیواری",
    lekhak: "لکھنے والے", share: ["آگے بھیجیے", "بھیجیے", "لنک کاپی"], bahas: "کاشی ناتھ سنگھ کی کون سی کتاب آپ کے ساتھ رہ گئی؟" }
};
const ver = f => require("crypto").createHash("md5").update(fs.readFileSync(f)).digest("hex").slice(0, 8);
const head = () => `<link rel="stylesheet" href="/kashi.css?v=${ver("src/kashi.css")}"><script defer src="/kashi.js?v=${ver("src/kashi-client.js")}"></script>`;

module.exports = function ({ layout, charcha, esc, SITE, supportEnd }) {
  const lehar = lg => `<div class="ks-lehar" data-sancha="${M}sancha.webp?v=1"><img src="${M}lehar.webp?v=1" width="1200" height="1091" alt="${X[lg].alt}"><canvas aria-hidden="true"></canvas></div>`;
  const baras = lg => { const t = X[lg]; return `<div class="ks-baras" data-abtak="${esc(t.abtak)}" data-shuru="${esc(t.shuru)}" data-umar="${esc(t.umar("#"))}" data-ek="${esc(t.umar(1))}"><p class="ks-padh" aria-live="polite"><b class="ks-abtak">${t.abtak}</b><span>${esc(t.shuru)}</span></p>
<div class="ks-saal" role="group" aria-label="${t.chuno}">${Object.entries(t.saal).map(([y, s]) => `<button type="button" aria-pressed="false" data-y="${y}" data-s="${esc(s)}">${y}</button>`).join("")}</div></div>`; };
  const lekhak = (w, lg) => `<p class="ks-by"><img src="${esc(w.photo)}" alt="" width="56" height="56"><span>${X[lg].sans}<b>${esc(w.by)}</b></span></p>`;

  /* होमपेज का ब्लॉक: सिर्फ़ 1 जनवरी 2027 के अंक में; जगह src/ghar.js के KRAM में (kashi) */
  function front(HS, lg, aaj) {
    const w0 = aaj === DIN && HS.ALL.find(w => w.roop === "kashi"); if (!w0 || !HS.has(lg)(w0)) return "";
    const w = HS.loc(w0, lg), t = X[lg], u = HS.url(w0, lg);
    return `<section class="ks ks-ghar" id="r-kashi" aria-label="${esc(t.nabbe)}">${lehar(lg)}<div class="ks-baat"><p class="ks-k">${t.ham} · ${t.nabbe}</p><h2><a href="${u}">${esc(w.h)}</a></h2><p class="ks-dek">${esc(w.dek)}</p>
<div class="ks-neeche"><a class="ks-btn" href="${u}">${t.padho}</a>${lekhak(w, lg)}</div>${baras(lg)}</div></section>`;
  }

  /* 2 जनवरी 2027 से होमपेज के सबसे नीचे छोटी पट्टी: src/pattiyan.js */
  function patti(HS, lg) {
    const w0 = HS.ALL.find(w => w.roop === "kashi"); if (!w0 || !HS.has(lg)(w0)) return "";
    const w = HS.loc(w0, lg), t = X[lg];
    return `<a class="pt pt-kashi" href="${HS.url(w0, lg)}"><img src="${M}tel.webp" width="2400" height="1563" alt="${esc(t.telA)}" loading="lazy" decoding="async"><span class="pt-baat"><small>${esc(t.nabbe)}</small><strong>${esc(w.h)}</strong><em>${t.sans}: <b>${esc(w.by)}</b></em></span></a>`;
  }

  function page(w, lg, urls) {
    const t = X[lg], B = w.body, pata = SITE + urls[lg], th = `${w.h}: ${w.by}`, u = encodeURIComponent(pata), t2 = encodeURIComponent(th);
    if (B.length !== 11) throw new Error("काशीनाथ सिंह का पन्ना: 11 अनुच्छेद चाहिए, चित्रों की जगह उन्हीं से तय है");
    const P = (a, b) => `<div class="ks-path">${B.slice(a, b).map(p => `<p>${esc(p)}</p>`).join("")}</div>`;
    const chitra = (k, cap, alt) => `<figure class="ks-chitra"><img src="${M}${k}.webp" width="1800" height="1008" alt="${esc(alt)}" loading="lazy" decoding="async"><figcaption>${esc(cap)}</figcaption></figure>`;
    const share = `<div class="share" data-url="${pata}" data-title="${esc(th)}"><span class="share-l">${t.share[0]}</span><button class="sh sh-native" type="button" hidden>${t.share[1]}</button><a class="sh" href="https://wa.me/?text=${t2}%0A${u}" target="_blank" rel="noopener">WhatsApp</a><a class="sh" href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a><a class="sh" href="https://twitter.com/intent/tweet?text=${t2}&url=${u}" target="_blank" rel="noopener">X</a><button class="sh sh-copy" type="button">${t.share[2]}</button></div>`;
    const body = `<article class="ks-panna"><header class="ks ks-sir">${lehar(lg)}<div class="ks-baat"><p class="ks-k">${t.nabbe}</p><h1>${esc(w.h)}</h1><p class="ks-dek">${esc(w.dek)}</p>${lekhak(w, lg)}
<p class="ks-bhasha">${t.bhasha} ${Object.keys(urls).filter(l => l !== lg).map(l => `<a href="${urls[l]}" lang="${l}" hreflang="${l}">${BH[l]}</a>`).join(" ")}</p>${baras(lg)}</div></header>
<p class="ks-note">${esc(w.note)}</p>
${P(0, 1)}${chitra("subah", t.subah, t.subahA)}${P(1, 4)}${chitra("raat", t.raat, t.raatA)}${P(4, 7)}
<figure class="ks-chhachh"><img src="${M}chhachh.webp" width="1800" height="1008" alt="${esc(t.chhA)}" loading="lazy" decoding="async"><blockquote>${esc(t.chh)}</blockquote></figure>
${P(7, 8)}
<figure class="ks-tel"><img src="${M}tel.webp" width="2400" height="1563" alt="${esc(t.telA)}" loading="lazy" decoding="async"><blockquote>${esc(t.gan)}${t.ganS ? `<small>${esc(t.ganS)}</small>` : ""}</blockquote></figure>
${P(8, 10)}
<figure class="ks-dak"><div class="ks-card"><p>${esc(t.card)}</p><i aria-hidden="true"><img src="${M}lehar.webp?v=1" alt="" loading="lazy"></i></div><figcaption>${esc(t.cardN)}</figcaption></figure>
<div class="ks-path ks-arth"><p>${esc(B[10])}</p></div>
<section class="ks-kaun"><img src="${M}sketch.webp" width="940" height="1218" alt="${esc(t.skA)}" loading="lazy" decoding="async"><div><h2>${t.kaun}</h2>${t.bio.map(p => `<p>${esc(p)}</p>`).join("")}<dl>${t.kitab.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></div></section>
<section class="ks-tasveer"><figure><img src="${M}bharat-s-tiwari.jpg" width="857" height="1200" alt="${esc(t.tasA)}" loading="lazy" decoding="async"><figcaption>${t.tasC}</figcaption></figure><div><h2>${t.tas}</h2><p>${t.tasP}</p>
<div class="ks-lekhak"><img src="${esc(w.photo)}" alt="${esc(w.by)}" width="120" height="120" loading="lazy"><div><small>${t.lekhak}</small><h3>${esc(w.by)}</h3><p>${esc(w.bio)}</p>${w.tr ? `<p>${esc(w.tr)}</p>` : ""}</div></div></div></section>
<section class="ks-ant">${share}${supportEnd ? supportEnd() : ""}${charcha ? charcha("hs:" + w.id, t.bahas, lg) : ""}</section></article>`;
    const og = `/og/hs-${w.id}.png`;
    const ld = { "@context": "https://schema.org", "@type": "Article", headline: w.h, description: w.dek, url: pata, inLanguage: lg, datePublished: w.pub, image: SITE + og, about: { "@type": "Person", name: t.naam, birthDate: "1937-01-01" }, ...(lg !== "hi" ? { translationOfWork: { "@type": "CreativeWork", url: SITE + urls.hi, inLanguage: "hi" } } : {}), author: { "@type": "Person", name: w.by }, publisher: { "@type": "Organization", name: "देशकाल" } };
    return layout({ tab: "", alt: urls, title: th, desc: w.dek, url: urls[lg], body, image: og, published: w.date, extraHead: head() + `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` });
  }
  return { front, patti, page, head };
};

// देशकाल: स्थिर साइट बनाने वाली स्क्रिप्ट। चलाएं: node build.js  (कोई बाहरी पैकेज ज़रूरी नहीं)
// data/days/*.json पढ़ कर dist/ में पूरी साइट लिखती है।
const fs = require("fs"), path = require("path");
const SITE = "https://deshkaal.xyz";
const { CATN, MONTHS: MON, DAYS: WD, LANGNAME, S } = require("./src/i18n.js");
const LANGS = ["hi", "en", "ur"];
const BRAND = { hi: "देशकाल", en: "Deshkaal", ur: "دیش کال" };
/* मास्टहेड हर भाषा की अपनी लिपि में, एक ही ब्रश वाले मिज़ाज में */
const MAST = { hi: "देशकाल", en: "DESHKAAL", ur: "دیش کال" };
const LOCALE = { hi: "hi_IN", en: "en_IN", ur: "ur_IN" };
/* जो भाषा अभी बन रही है */
let LG = "hi", T = S.hi, PRE = "";
const setLang = l => { LG = l; T = S[l]; PRE = l === "hi" ? "" : "/" + l; };
const cn = c => CATN[LG][c] || c;
const TAGLINE = S.hi.tagline;
/* चैनलों के लिंक: ख़ाली हों तो बटन "जल्द" दिखाते हैं */
const CHANNELS = { whatsapp: "https://whatsapp.com/channel/0029Vb8hHGPBadmUpTWYYI1W", telegram: "https://t.me/deshkaal" };
const CATS = ["देश","दुनिया","समाज","अर्थ","पर्यावरण","स्त्री","संस्कृति","साहित्य"];
/* SLUG में वे सारी श्रेणियां रहेंगी जो data/days/*.json के cat में आती हैं। जिस श्रेणी का यहां
   नाम न हो, उसका पता /shreni/undefined/ बन जाता था और Google उसे 404 गिनता था
   (25 अक्टूबर 2026 की Search Console शिकायत)। */
const SLUG = {"देश":"desh","दुनिया":"duniya","समाज":"samaj","अर्थ":"arth","पर्यावरण":"paryavaran","स्त्री":"stri","संस्कृति":"sanskriti","साहित्य":"sahitya","राजनीति":"rajniti","लोकतंत्र":"loktantra"};
/* श्रेणी का पन्ना सिर्फ़ तब, जब उसका साफ़ पता हो, वरना लिंक घर पर ले जाए, टूटा पता न बने */
const catSlug = c => SLUG[c] || null;
const catURL = c => catSlug(c) ? `${PRE}/shreni/${SLUG[c]}/` : `${PRE}/`;

const CHAN_ICON = {
  whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.3-.2-.5-.3Z"/></svg>',
  telegram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.9 4.3 18.7 19.5c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13.2l-4.8-1.5c-1-.3-1.1-1 .2-1.5L20.5 3c.9-.3 1.6.2 1.4 1.3Z"/></svg>' };
const chanBtn = (k, label) => CHANNELS[k]
  ? `<a class="chip chan chan-${k}" href="${CHANNELS[k]}" target="_blank" rel="noopener">${CHAN_ICON[k]}${T.chanJoin(label)}</a>`
  : `<span class="chip">${label} · ${T.soon}</span>`;
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const dayLabel = d => { const t = new Date(d + "T00:00:00Z"); return `${WD[LG][t.getUTCDay()]}, ${t.getUTCDate()} ${MON[LG][t.getUTCMonth()]} ${t.getUTCFullYear()}`; };
const words = a => [a.h, a.dek, ...a.body, ...a.nazar].join(" ").split(/\s+/).length;
const readMin = a => Math.max(1, Math.round(words(a) / 200));
const listenMin = a => Math.max(1, Math.round(words(a) / 130));
const href = a => `${PRE}/lekh/${a.id}/`;
const hrefL = (a, l) => `${l === "hi" ? "" : "/" + l}/lekh/${a.id}/`;
const languageURLs = (url, langs = LANGS) => {
  const base = url.replace(/^\/(en|ur)(?=\/)/, "");
  return Object.fromEntries(langs.map(l => [l, (l === "hi" ? "" : "/" + l) + base]));
};
/* पेंटिंग वग़ैरह GitHub पर public/media/<id>.jpg में उतर आती हैं; हों तो वही, वरना मूल पता */
const imgSrc = a => fs.existsSync(path.join("public", "media", a.id + ".jpg")) ? `/media/${a.id}.jpg` : (a.photo ? a.photo.src : "");
const art = (a, cls = "", word = "") => `<canvas class="art ${cls}" data-id="${esc(a.id)}" data-motif="${esc(a.motif)}" data-seed="${a.seed}" data-h="${esc(a.h)}" data-cat="${esc(a.cat)}" data-catl="${esc(cn(a.cat))}"${a.photo ? ` data-photo="${esc(imgSrc(a))}" data-kind="${esc(a.photo.kind || "photo")}"` : ""}${word ? ` data-word="${esc(word)}"` : ""} role="img" aria-label="${esc(T.collageOf(word || a.h))}"></canvas>`;
const credit = a => a.photo && a.photo.kind === "collage" ? `<span class="credit">${T.collage}</span>` : a.photo ? `<span class="credit">${a.photo.note ? esc(a.photo.note) + " · " : ""}${a.photo.kind === "painting" ? T.painting : T.photo}: ${a.photo.page ? `<a href="${esc(a.photo.page)}" target="_blank" rel="noopener">${esc(a.photo.credit)}</a>` : esc(a.photo.credit)}</span>` : "";
const saveBtn = a => `<button class="save" data-save="${esc(a.id)}" data-h="${esc(a.h)}" aria-pressed="false">${T.save}</button>`;

/* ---------- data ---------- */
const dayFiles = fs.readdirSync("data/days").filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse();
const DAYS_HI = dayFiles.map(f => { const j = JSON.parse(fs.readFileSync(path.join("data/days", f), "utf8"));
  return Array.isArray(j) ? { date: f.slice(0, 10), items: j } : { date: f.slice(0, 10), items: j.items, voices: j.voices }; });
if (!DAYS_HI.length) throw new Error("data/days में कोई दिन नहीं मिला");
require("./src/validate-days.js").validateDays(DAYS_HI);
/* हर टिप्पणी का खंड (sec): amukh आमुख, vichar संपादकीय टिप्पणियां, khabar कल की ख़बरें, pari देहात की ख़बरें, video रोशनदान, sahitya साहित्य. */
const { normalizeSection, isRuralReport } = require("./src/sections.js");
const { cleanNazar } = require("./src/nazar.js");
DAYS_HI.forEach(d => d.items.forEach((a, i) => {
  a.sec = normalizeSection(a, i);
  cleanNazar(a);
}));
/* विशेष खंड "सड़क की संसद" (sec: morcha): data/special.json से चालू/बंद */
const SPECIAL = fs.existsSync("data/special.json") ? JSON.parse(fs.readFileSync("data/special.json", "utf8")) : { active: false };

const CREDIT_TR = {
  en: { "पब्लिक शेयरिंग से प्राप्त तस्वीर; मूल फ़ोटो क्रेडिट की पुष्टि बाक़ी": "Photo received via public sharing; original photo credit yet to be confirmed", "AI आर्ट: के शरद हक्सर": "AI art: K Sharad Haksar", "PTI · The Leaflet के लेख से": "PTI · from The Leaflet article", "The New York Times के इंटरव्यू से": "From a New York Times interview", "रागमाला चित्रकार, LACMA / Wikimedia Commons": "Ragamala painter, LACMA / Wikimedia Commons", "राजा रवि वर्मा / Wikimedia Commons": "Raja Ravi Varma / Wikimedia Commons", "शैलेश मिश्र": "Shailesh Mishra", "सत्य प्रकाश": "Satya Prakash" },
  ur: { "पब्लिक शेयरिंग से प्राप्त तस्वीर; मूल फ़ोटो क्रेडिट की पुष्टि बाक़ी": "پبلک شیئرنگ سے ملی تصویر؛ اصل فوٹو کریڈٹ کی تصدیق باقی", "AI आर्ट: के शरद हक्सर": "اے آئی آرٹ: کے شرد ہکسر", "PTI · The Leaflet के लेख से": "پی ٹی آئی · دی لیفلیٹ کے مضمون سے", "The New York Times के इंटरव्यू से": "نیویارک ٹائمز کے انٹرویو سے", "रागमाला चित्रकार, LACMA / Wikimedia Commons": "راگ مالا مصور، LACMA / Wikimedia Commons", "राजा रवि वर्मा / Wikimedia Commons": "راجہ روی ورما / Wikimedia Commons", "शैलेश मिश्र": "شیلیش مشرا", "सत्य प्रकाश": "ستیہ پرکاش" }
};
function daysFor(l) {
  if (l === "hi") return DAYS_HI;
  return DAYS_HI.map(d => {
    const f = path.join("data/i18n", l, d.date + ".json");
    if (!fs.existsSync(f)) return null;
    const tr = Object.fromEntries(JSON.parse(fs.readFileSync(f, "utf8")).map(x => [x.id, cleanNazar(x)]));
    const items = d.items.filter(a => tr[a.id]).map(a => { const t = tr[a.id], m = { ...a, ...t, sec: a.sec, pub: t.pub || a.pub };
      if (a.photo) m.photo = { ...a.photo, note: t.photo_note || "", credit: t.photo_credit || (CREDIT_TR[l] || {})[a.photo.credit] || a.photo.credit };
      if (a.chart && t.chart) m.chart = { ...a.chart, ...t.chart };
      return m; });
    const lv = d.voices && d.voices.map(v => (tr[v.id] && tr[v.id].voice ? { ...v, ...tr[v.id].voice } : v));
    return items.length ? { date: d.date, items, voices: lv || d.voices } : null;
  }).filter(Boolean);
}
const HAS = Object.fromEntries(LANGS.map(l => [l, new Set(daysFor(l).flatMap(d => d.items.map(a => a.id)))]));
let days = DAYS_HI, all = days.flatMap(d => d.items), today = days[0];

/* जिन श्रेणियों के पन्ने बनेंगे: आठ नेविगेशन वालियां + अंकों में आने वाली बाक़ी सब
   (जैसे राजनीति, लोकतंत्र), जिनका SLUG तय है। जिसका नहीं, उसकी चेतावनी छपेगी। */
const DATA_CATS = [...new Set(DAYS_HI.flatMap(d => d.items.map(a => a.cat)))];
const SITE_CATS = [...new Set([...CATS, ...DATA_CATS])].filter(c => SLUG[c]);
const NO_SLUG_CATS = DATA_CATS.filter(c => !SLUG[c]);
if (NO_SLUG_CATS.length) console.warn(`चेतावनी: इन श्रेणियों का पता (slug) तय नहीं है, पन्ना नहीं बनेगा और कड़ी घर पर जाएगी: ${NO_SLUG_CATS.join(", ")}`);

/* ---------- layout ---------- */

const RZP_BUTTON_ID = "pl_TodhL5zlUXHmtl";
const RZP_BUTTON_SCRIPT = `<form class="razorpay-payment-button"><script src="https://checkout.razorpay.com/v1/payment-button.js" data-payment_button_id="${RZP_BUTTON_ID}" async> </script></form>`;
const supportRibbon = () => `<div class="support-ribbon" role="complementary" aria-label="${LG === "en" ? "Reader support" : LG === "ur" ? "قارئین کا تعاون" : "पाठक-सहयोग"}">
  <button class="support-ribbon-link" type="button" aria-label="${LG === "en" ? "A little support | Keep the footpath open" : LG === "ur" ? "تھوڑا سا ساتھ | یہ پگڈنڈی چلती رہے" : "थोड़ा-सा साथ | यह पगडंडी चलती रहे"}" onclick="event.preventDefault();this.parentElement.querySelector('.razorpay-payment-button .PaymentButton')?.click()"><b>${LG === "en" ? "A little support" : LG === "ur" ? "تھوڑا سا ساتھ" : "थोड़ा-सा साथ"}</b><span aria-hidden="true"> | </span><small>${LG === "en" ? "Keep the footpath open" : LG === "ur" ? "یہ پگڈنڈی چلتی رہے" : "यह पगडंडी चलती रहे"}</small></button>${RZP_BUTTON_SCRIPT}
</div>`;
const supportEnd = () => `<section class="article-support" aria-label="${LG === "en" ? "Reader support" : LG === "ur" ? "قارئین کا تعاون" : "पाठक-सहयोग"}">
  <div><b>${LG === "en" ? "If this work matters to you..." : LG === "ur" ? "اگر یہ کام آپ کے لیے اہم ہے..." : "अगर यह काम आपके लिए मायने रखता है..."}</b><p>${LG === "en" ? "Support Deshkaal with an amount of your choice. One-time and voluntary. Reading remains free." : LG === "ur" ? "اپنی پسند کی رقم سے دیش کال کا ساتھ دیجیے۔ یہ ایک بار کا رضاکارانہ تعاون ہے۔ پڑھنا مفت رہے گا۔" : "अपनी पसंद की राशि से देशकाल का साथ दीजिए। यह एकमुश्त, स्वैच्छिक सहयोग है। पढ़ना मुफ़्त रहेगा।"}</p></div>${RZP_BUTTON_SCRIPT}
</section>`;
function layout({ title, desc, url, body, tab = "", catOn = "", extraHead = "", image = "/og.png", published = "", alt = null, noindex = false, ghar = null }) {
  const B = BRAND[LG];
  const homepageTitle = url === "/" ? "देशकाल (Deshkaal) · ख़बरें, संपादकीय और साहित्य" : "";
  const full = homepageTitle || (title ? `${title} · ${B}` : `${B}${LG === "en" ? "" : " (Deshkaal)"} · ${T.tagline}`);
  // Callers pass an already localized URL. Never prefix the language twice.
  if (!alt) alt = { [LG]: url };
  if (noindex) extraHead += '<meta name="robots" content="noindex,follow">';
  const pageIn = l => (alt && alt[l]) || (l === "hi" ? "/" : `/${l}/`);
  const hreflang = !noindex && Object.keys(alt).length > 1 ? LANGS.filter(l => alt[l]).map(l => `<link rel="alternate" hreflang="${l}" href="${SITE}${alt[l]}">`).join("") : "";
  const fonts = LG === "ur"
    ? "family=Yatra+One&family=Lalezar&family=Noto+Nastaliq+Urdu:wght@400;600&family=Noto+Naskh+Arabic:wght@400;600&family=Teko:wght@500;600"
    : "family=Yatra+One&family=Kalam:wght@400;700&family=Laila:wght@300;500;600&family=Noto+Serif+Devanagari:wght@400;600&family=Noto+Sans+Devanagari:wght@400;500" + (LG === "en" ? "&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&family=Fraunces:opsz,wght@9..144,500;9..144,600" : "");
  /* ऊपर के बटन: भीतरी पन्नों की पट्टी और होमपेज के मेन्यू, दोनों में यही */
  const ctl = {
    live: LIVE_ON ? `<a class="livepill" href="/live/" title="${T.liveWall}"><i aria-hidden="true"></i><span>${T.liveShort}</span></a>` : "",
    langs: `<details class="langs"><summary aria-label="${T.langLabel}">${LANGNAME[LG]}</summary><div class="lmenu">${LANGS.map(l => `<a href="${pageIn(l)}" lang="${l}"${l === LG ? ' aria-current="true"' : ""}>${LANGNAME[l]}</a>`).join("")}</div></details>`,
    smaller: `<button class="ctl" id="smaller" aria-label="${T.smaller}">${LG === "hi" ? "अ" : LG === "ur" ? "ا" : "A"}−</button>`,
    bigger: `<button class="ctl" id="bigger" aria-label="${T.bigger}">${LG === "hi" ? "अ" : LG === "ur" ? "ا" : "A"}+</button>`,
    theme: `<button class="ctl" id="theme">${T.theme}</button>`,
    who: `<button class="ctl" id="who">${T.signin}</button>`,
    search: `<button class="sic" id="sopen" type="button" aria-haspopup="dialog" aria-label="${SR[LG].t}" title="${SR[LG].t}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.2" stroke="currentColor" stroke-width="2.2"/><path d="M7.4 8.4a3.2 3.2 0 0 1 2.6-1.6" stroke="currentColor" stroke-width="1.6" opacity=".55"/><path d="M14.7 14.7 20.5 20.5" stroke="#CF3A2E" stroke-width="3.4"/></svg></button>`,
    support: supportRibbon()
  };
  const cats = `<a href="${PRE}/" class="${catOn === "सब" ? "on" : ""}">${T.all}</a>${CATS.map(c => `<a href="${PRE}/shreni/${SLUG[c]}/" class="${catOn === c ? "on" : ""}">${cn(c)}</a>`).join("")}<a href="${PRE}/hamsafar/" class="arch ${tab === "hamsafar" ? "on" : ""}">${LG === "ur" ? "ہم سفر" : LG === "en" ? "Hamsafar" : "हमसफ़र"}</a><a href="${PRE}/purane/" class="arch ${tab === "purane" ? "on" : ""}">${T.archive}</a>`;
  return `<!doctype html>
<html lang="${LG}"${LG === "ur" ? ' dir="rtl"' : ""}${ghar ? ' data-pahar="subah"' : ""}>
<head>
  <meta name="google-adsense-account" content="ca-pub-9435995432087598">
<meta charset="utf-8">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9435995432087598" crossorigin="anonymous"></script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${url}">${hreflang}
<meta property="og:type" content="${title ? "article" : "website"}">
<meta property="og:site_name" content="${B}">
<meta property="og:title" content="${esc(homepageTitle || title || B)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:image" content="${SITE}${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(title || B)}">
<meta property="og:locale" content="${LOCALE[LG]}">
<meta name="twitter:title" content="${esc(homepageTitle || title || B)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${SITE}${image}">${published ? `
<meta property="article:published_time" content="${published}T06:00:00+05:30">` : ""}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F1F2EE">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png"><link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="देशकाल">
<link rel="alternate" type="application/rss+xml" title="देशकाल" href="/feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts}&display=swap">
<link rel="stylesheet" href="/styles.css?v=${AV}">${ghar ? `
<link rel="stylesheet" href="/ghar.css?v=${AV}">
${GH.headScript}` : ""}
${extraHead}
${["/", "/en/", "/ur/"].includes(url) ? `<script type="application/ld+json">${JSON.stringify([
  { "@context": "https://schema.org", "@type": "WebSite", "name": "देशकाल", "alternateName": ["Deshkaal", "deshkaal.xyz", "دیش کال", "Desh Kaal"], "url": SITE + "/", "inLanguage": ["hi", "en", "ur"],
    "potentialAction": { "@type": "SearchAction", "target": SITE + "/?khoj={search_term_string}", "query-input": "required name=search_term_string" } },
  { "@context": "https://schema.org", "@type": "NewsMediaOrganization", "name": "देशकाल", "alternateName": "Deshkaal", "url": SITE + "/", "logo": SITE + "/icons/icon-512.png",
    "description": "ज़रूरी ख़बरों तक जाती एक पगडंडी: दुनिया भर की ज़रूरी संपादकीय टिप्पणियां, सहज हिंदुस्तानी में, रोज़ सुबह।", "email": "sampark@deshkaal.xyz",
    "sameAs": ["https://t.me/deshkaal", "https://whatsapp.com/channel/0029Vb8hHGPBadmUpTWYYI1W", "https://www.facebook.com/1042770568927482", "https://deshkaalxyz.substack.com"] }
]).replace(/</g, "\\u003c")}</script>` : ""}
</head>
<body${ghar ? ' class="ghar"' : ""}>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="brush" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.03 0.11" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
${ghar ? GH.top({ ...ghar, ctl, cats, mast: MAST[LG], AV }) : `${ML.strip(LG)}
<div class="wrap" id="top">
  <div class="strip">
    <span class="date">${dayLabel(today.date)} · ${T.daily}</span>
    <div class="controls">
      ${ctl.live}
      ${SHOW_PAPER ? `<a class="paper" href="/akhbar/" title="${T.paper}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h13v13a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v9a2 2 0 0 1-2 2"/><path d="M7 9h7M7 12.5h7M7 16h4"/></svg><span>${T.paper}</span></a>` : ""}
      ${ctl.langs}
      ${ctl.smaller}
      ${ctl.bigger}
      ${ctl.theme}
      ${ctl.who}
      ${ctl.search}
      ${ctl.support}
    </div>
  </div>
  <header class="masthead">
    <${title ? "p" : "h1"} class="mh"><a href="${PRE}/" class="mast" aria-label="${B}"><span class="w">${MAST[LG]}</span></a></${title ? "p" : "h1"}>
    <p class="tag">${T.tagline}</p>
    <nav class="cats" aria-label="${T.cats}">
      ${cats}
    </nav>
  </header>`}
  <main>${body}</main>
${ghar ? `<div class="wrap">` : ""}
  <footer>
    <a class="mast small totop-mast" href="#top" aria-label="${LG === "en" ? "Back to top" : LG === "ur" ? "اوپر جائیں" : "सबसे ऊपर जाएं"}"><span class="w">${MAST[LG]}</span></a>
    <span>${T.foot}</span>
    <span><a href="/bhejiye/" style="color:var(--geru)">${LG === "ur" ? "تحریر بھیجیے" : LG === "en" ? "Send your work" : "रचना भेजिए"}</a> · <a href="/hamsafar/" style="color:var(--geru)">${LG === "ur" ? "ہم سفر" : LG === "en" ? "Hamsafar" : "हमसफ़र"}</a> · <a href="/niti/" style="color:var(--geru)">${T.policy}</a> · <a href="/nijta/" style="color:var(--geru)">${T.privacy}</a> · <a href="${PRE}/purane/" style="color:var(--geru)">${T.archive}</a> · ${LANGS.filter(l => l !== LG).map(l => `<a href="${pageIn(l)}" lang="${l}" style="color:var(--geru)">${LANGNAME[l]}</a>`).join(" · ")}</span>
  </footer>
  <p class="ginti" id="ginti" hidden></p>
</div>
<nav class="tabbar" aria-label="${B}">
  <a href="${PRE}/" class="${tab === "home" ? "on" : ""}"><b>${T.tabHome[0]}</b>${T.tabHome[1]}</a>
  <a href="${PRE}/shreni/sahitya/" class="${catOn === "साहित्य" ? "on" : ""}"><b>${T.tabLit[0]}</b>${T.tabLit[1]}</a>
  <a href="${PRE}/purane/" class="${tab === "purane" ? "on" : ""}"><b>${T.tabArch[0]}</b>${T.tabArch[1]}</a>
  <a href="${PRE}/mera/" class="${tab === "mera" ? "on" : ""}"><b>${T.tabMine[0]}</b>${T.tabMine[1]}</a>
</nav>
<div class="overlay" id="ov" hidden>
  <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t">
    <h3 id="sh-t">${T.sheetT}</h3>
    <ul>${T.sheet.map(x => `<li>${x}</li>`).join("")}</ul>
    <form id="sif">
      <label for="si-name">${T.name}</label><input id="si-name" type="text" required autocomplete="name">
      <label for="si-mail">${T.email}</label><input id="si-mail" type="email" required autocomplete="email">
      <p class="note">${T.noPass}</p>
      <div class="acts"><button class="btn" type="submit">${T.join}</button><button class="ghost" type="button" id="si-x">${T.notNow}</button></div>
    </form>
  </div>
</div>
<div class="sov" id="sov" hidden>
  <div class="sbox" role="dialog" aria-modal="true" aria-label="${SR[LG].t}">
    <div class="sin"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg><input id="sq" type="search" aria-label="${SR[LG].ph}" aria-controls="sres" placeholder="${SR[LG].ph}" autocomplete="off" enterkeyhint="search"><button type="button" class="sx" id="sclose" aria-label="${SR[LG].close}">✕</button></div>
    <div class="shint" id="shint">${SR[LG].hint}</div>
    <ol class="sres" id="sres" aria-live="polite" aria-busy="false"></ol>
  </div>
</div>
<a class="totop" href="#top" id="totop" aria-label="${LG === "en" ? "Back to top" : LG === "ur" ? "اوپر جائیں" : "सबसे ऊपर जाएं"}" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 11.5 12 5.5l6 6"/></svg><span>${LG === "en" ? "Top" : LG === "ur" ? "اوپر" : "ऊपर"}</span></a>
<script src="/art.js?v=${AV}"></script>
<script src="/client.js?v=${AV}"></script>${ghar ? `
<script src="/ghar.js?v=${AV}"></script>` : ""}
</body>
</html>`;
}

const AV = require("crypto").createHash("md5").update(["src/styles.css", "src/client.js", "src/art.js", "src/akhbar.css", "src/charcha-client.js", "src/ghar.css", "src/ghar-client.js", "src/rapat.css"].map(f => fs.readFileSync(f, "utf8")).join("")).digest("hex").slice(0, 8);
const SHOW_PAPER = false; // ईपेपर बंद (मालिक का फ़ैसला, 11 नवंबर 2026): पुराने अंक /akhbar/<date>/ पर बने रहते हैं, लिंक और नयी PDF नहीं
const SR = {
  hi: { ph: "कोई ख़बर, लेखक, जगह या मुद्दा खोजिए", t: "खोज", close: "बंद करें", hint: "जैसे: मज़दूर, बिहार, PARI, ग़ज़ा, किसान" },
  en: { ph: "Search a story, writer, place or issue", t: "Search", close: "Close", hint: "For example: workers, Bihar, PARI, Gaza, farmers" },
  ur: { ph: "کوئی خبر، مصنف، جگہ یا مسئلہ تلاش کیجیے", t: "تلاش", close: "بند کریں", hint: "جیسے: مزدور، بہار، غزہ، کسان" }
};
const searchText = a => [...(a.body || []), ...(a.nazar || []), a.sawal || "", ...(a.ref || []).flat(), a.place || "", a.note || ""].join(" ");
const searchIndex = () => JSON.stringify([
  ...all.map(a => ({ u: href(a), h: a.h, d: a.dek || "", c: cn(a.cat), k: a.cat, p: a.pub || "", b: a.by || "", t: a.date || "", day: a.day || "", x: searchText(a) })),
  ...HS.ALL.filter(HS.has(LG)).map(w => {
    const a = LG === "hi" ? w : { ...w, ...w[LG] };
    return { u: HS.url(w, LG), h: a.h, d: a.dek || a.pull || "", c: { hi: "हमसफ़र", en: "Hamsafar", ur: "ہم سفر" }[LG], k: "साहित्य", p: BRAND[LG], b: a.by || "", t: w.date, day: w.date, x: searchText(a) };
  })
]);

/* ---------- pieces ---------- */
const card = a => `<article class="card"><a href="${href(a)}">${art(a)}<div class="ct"><p class="kicker">${cn(a.cat)}</p><h3>${esc(a.h)}</h3><p class="dek">${esc(a.dek)}</p></div></a><p class="src">${esc(a.pub)} · ${T.read(readMin(a))} · ${saveBtn(a)}</p></article>`;
const lit = a => `<article class="lit"><a href="${href(a)}">${art(a)}<div class="in"><p class="kicker">${esc(T.from(a.pub))}</p><h3>${esc(a.h)}</h3><p class="dek">${esc(a.dek)}</p></div></a><p class="src">${esc(a.by)} · ${saveBtn(a)}</p></article>`;
const lead = (L, kick) => `<section class="lead"><a href="${href(L)}" tabindex="-1">${art(L)}</a>
  <div><p class="kicker">${kick} · ${cn(L.cat)}</p><a href="${href(L)}"><h2>${esc(L.h)}</h2></a><p class="dek">${esc(L.dek)}</p>
    <div class="row"><span>${T.orig}: ${esc(L.by)} · ${esc(L.pub)} · ${esc(L.date)}</span><span>${T.read(readMin(L))} · ${T.listen(listenMin(L))}</span>${saveBtn(L)}</div>
    <div class="sawal"><small>${T.question}</small><p>${esc(L.sawal)}</p></div></div></section>`;

const heroSize = h => { const n = [...new Intl.Segmenter("hi", { granularity: "grapheme" }).segment(String(h || ""))].length; return n <= 24 ? "h-s" : n <= 34 ? "h-m" : n <= 46 ? "h-l" : "h-xl"; };
function splitHead(h) {
  // संख्या के भीतर का कॉमा (1,600) विराम नहीं है, वहां हेडलाइन नहीं टूटती
  let i = h.indexOf(":"); if (i < 0) i = h.search(/,(?!\d)|(?<!\d),/); if (i < 0) i = h.indexOf("،");
  if (i > 0 && i < h.length - 4) return [h.slice(0, h[i] === ":" ? i : i + 1).trim(), h.slice(i + 1).trim()];
  const w = h.split(" "); return [w.slice(0, 2).join(" "), w.slice(2).join(" ")];
}
const heroText = (L, kick) => { const [a1, a2] = splitHead(L.h); return `
    <p class="kicker">${kick} · ${cn(L.cat)}</p>
    <a href="${href(L)}"><h2 class="hero-h"><span class="acc">${esc(a1)}</span> ${esc(a2)}</h2></a>`; };
const ankBlock = L => L.ank && L.ank.length ? `<div class="ank">${L.ank.slice(0, 2).map(([n, t]) => `<div><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join("")}</div>` : "";
const heroFoot = L => `<p class="dek">${esc(L.dek)}</p>
    <div class="hero-foot">
      <div class="hero-open"><p${/^[A-Za-z0-9]/.test(L.body[0] || "") ? ' class="nofc"' : ""}>${esc(L.body[0])}</p><a class="hero-more" href="${href(L)}">${T.readFull}</a></div>
      <aside class="sawal"><small>${T.question}</small><p>${esc(L.sawal)}</p></aside>
    </div>
    <div class="row"><span>${T.orig}: ${esc(L.by)} · ${esc(L.pub)} · ${esc(L.date)}</span><span>${T.read(readMin(L))} · ${T.listen(listenMin(L))}</span>${saveBtn(L)}</div>`;
function chartSVG(c) {
  const W = 640, H = 420, pad = 56, base = H - 64, max = Math.max(...c.bars.map(b => b[1])) * 1.12, bw = (W - pad * 2) / c.bars.length;
  const bars = c.bars.map(([lab, v], k) => { const h = (v / max) * (base - 40), x = pad + k * bw + bw * .14, w = bw * .72, last = k === c.bars.length - 1;
    return `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" class="${last ? "bar-hi" : "bar"}"/><text x="${x + w / 2}" y="${base - h - 14}" class="bar-v">${v}</text><text x="${x + w / 2}" y="${base + 34}" class="bar-l">${esc(lab)}</text>`; }).join("");
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.title)}"><line x1="${pad - 10}" y1="${base}" x2="${W - pad + 10}" y2="${base}" class="axis"/>${bars}</svg>`;
}
const dayNo = d => Math.floor(Date.parse(d + "T00:00:00Z") / 864e5);
const heroPick = d => { const t = new Date(d + "T00:00:00Z"); if (t.getUTCDay() === 0) return 0; const n = dayNo(d); return [1, 2, 3, 4, 5, 6][(n + Math.floor(n / 7)) % 6]; };
function heroRally(L, kick) {
  const R = { hi: { tag: "विशेष कवरेज", sub: "रामलीला मैदान · 1 नवंबर 2026 · आठ भाषण, एक मंच", more: "पूरी कवरेज पढ़िए", of: "नेताओं की आवाज़ें" },
    en: { tag: "Special coverage", sub: "Ramlila Maidan · 1 November 2026 · eight speeches, one stage", more: "Read the full coverage", of: "The voices" },
    ur: { tag: "خصوصی کوریج", sub: "رام لیلا میدان · 1 نومبر 2026 · آٹھ تقریریں، ایک اسٹیج", more: "پوری کوریج پڑھیں", of: "آوازیں" } }[LG] || {};
  const v = (today.voices || []).slice(0, 8);
  const [a1, a2] = splitHead(L.h);
  return `<section class="hero-rally" data-id="${esc(L.id)}">
  <div class="hrl-top"><span class="hrl-tag">${esc(R.tag)}</span><span class="hrl-sub">${esc(R.sub)}</span></div>
  <div class="hrl-main">
    <div class="hrl-copy">
      <p class="kicker">${esc(kick)} · ${cn(L.cat)}</p>
      <a href="${href(L)}"><h2 class="hrl-h"><span class="acc">${esc(a1)}</span> ${esc(a2)}</h2></a>
      <p class="hrl-dek">${esc(L.dek)}</p>
      <p class="hrl-first">${esc(L.body[0])}</p>
      <div class="hrl-ank">${(L.ank || []).slice(0, 4).map(([n, t]) => `<div><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join("")}</div>
      <div class="hrl-foot"><a class="hrl-more" href="${href(L)}">${esc(R.more)} →</a><p class="hrl-credit">${L.photo ? `${esc(L.photo.note || "")} · ${esc(T.photo)}: ${esc(L.photo.credit)}` : ""}</p></div>
    </div>
    <div class="hrl-faces" aria-label="${esc(R.of)}">
      <a class="hrl-hero-face" href="${href(L)}"><img src="${esc(L.photo ? L.photo.src : "")}" width="640" height="800" alt="${esc(L.photo && L.photo.note ? L.photo.note : L.by)}" loading="eager"></a>
      <div class="hrl-strip">${v.map(x => `<a href="${href({ id: x.id })}" title="${esc(x.name)}"><img src="${esc(x.photo)}" width="120" height="150" alt="${esc(x.name)}" loading="lazy"><span>${esc(x.name.split(" ")[0])}</span></a>`).join("")}</div>
    </div>
  </div>
</section>`;
}
function hero(L, kick = T.bigDebate) {
  const type = LG === "ur" && L.hero === "shabd" ? "poster" : (L.hero || "poster");
  if (type === "rally") return heroRally(L, kick);
  if (type === "shabd" && L.shabd) return `<section class="hero hero-shabd">
    <a class="shabd-art" href="${href(L)}" tabindex="-1">${art(L, "", L.shabd)}</a>
    <div class="shabd-grid"><div>${heroText(L, kick)}${ankBlock(L)}</div><div>${heroFoot(L)}</div></div></section>`;
  if (type === "ank" && L.chart) return `<section class="hero hero-ank">
    <div class="ank-text">${heroText(L, kick)}${heroFoot(L)}</div>
    <figure class="ank-chart"><figcaption><b>${esc(L.chart.title)}</b><span>${esc(L.chart.unit)}</span></figcaption>${chartSVG(L.chart)}<p class="ank-note">${esc(L.chart.note || "")}</p></figure></section>`;
  /* हर दिन नया आमुख: रविवार को रविवारी रूप, बाक़ी दिन छह रूपों में तारीख़ के हिसाब से घूमता है; लगातार दो दिन एक-सा नहीं */
  const wd = process.env.HERO_DAY !== undefined ? +process.env.HERO_DAY : heroPick(L.day || today.date);
  const A = (cls) => `<a class="${cls}" href="${href(L)}" tabindex="-1">${art(L)}</a>`;
  const cr = L.photo ? `<span class="hero-credit">${credit(L)}</span>` : "";
  if (wd === 0) return `<section class="hero hero-ravi"><div class="hrv-cover">${A("hrv-art")}<span class="hrv-shade" aria-hidden="true"></span><span class="hrv-stamp" aria-hidden="true">${T.sunday}</span><div class="hrv-title">${heroText(L, kick)}</div></div>${cr}
    <div class="hrv-read">${ankBlock(L)}${heroFoot(L)}</div></section>`;
  if (wd === 2) return `<section class="hero hero-banner"><div class="hb-top">${heroText(L, kick)}</div><div class="hb-strip">${A("hb-art")}${ankBlock(L)}</div>${cr}<div class="hb-foot">${heroFoot(L)}</div></section>`;
  if (wd === 3) return `<section class="hero hero-sun">${A("hs-art")}<div class="hero-text">${heroText(L, kick)}${ankBlock(L)}${heroFoot(L)}${cr}</div></section>`;
  if (wd === 4) return `<section class="hero hero-ink"><div class="hero-text">${heroText(L, kick)}${ankBlock(L)}${heroFoot(L)}</div><div class="hi-side">${A("hi-art")}${cr}</div></section>`;
  if (wd === 5) return `<section class="hero hero-q"><div class="hq-top">${A("hq-art")}<div class="hq-q"><small>${T.question}</small><p>${esc(L.sawal)}</p></div></div>${cr}
    <div class="hq-body"><div class="hq-lead">${heroText(L, kick)}</div><div>${heroFoot(L)}</div></div>${ankBlock(L)}</section>`;
  if (wd === 6) return `<section class="hero hero-red"><div class="hr-block">${heroText(L, kick)}${ankBlock(L)}</div>${A("hr-art")}<div class="hr-foot">${cr}${heroFoot(L)}</div></section>`;
  return `<section class="hero">
  <a class="hero-art" href="${href(L)}" tabindex="-1">${art(L)}</a><span class="hero-slash" aria-hidden="true"></span>${L.photo ? `<span class="hero-credit">${credit(L)}</span>` : ""}
  <div class="hero-text">${heroText(L, kick)}${ankBlock(L)}${heroFoot(L)}</div></section>`;
}

const CARTOONS = (fs.existsSync("data/cartoons") ? fs.readdirSync("data/cartoons").filter(f => f.endsWith(".json")).filter(f => /^\d{4}-\d{2}-\d{2}(?:-[a-z0-9-]+)?\.json$/.test(f)).sort().reverse() : []).map(f => ({ ...JSON.parse(fs.readFileSync(path.join("data/cartoons", f), "utf8")), key: f.replace(/\.json$/, "") }));
const CARTOONISTS = {
  "rajendra-dhodapkar": { hi: "तिरछी नज़र", en: "Sideways Glance", ur: "ترچھی نظر", artist: "राजेंद्र धोड़पकर", artist_en: "Rajendra Dhodapkar", artist_ur: "راجندر دھوڑپکر" },
  "satish-acharya": { hi: "सतीश की स्याही", en: "Satish's Ink", ur: "ستیش کی سیاہی", artist: "सतीश आचार्य", artist_en: "Satish Acharya", artist_ur: "ستیش آچاریہ" },
  "panju-ganguli": { hi: "पंजू का पंच", en: "Panju's Punch", ur: "پنجو کا پنچ", artist: "पंजू गांगुली", artist_en: "Panju Ganguli", artist_ur: "پنجو گانگولی" },
  "alok": { hi: "कुमार आलोक का तीर", en: "Kumar Alok's Arrow", ur: "کمار الوک کا تیر", artist: "कुमार आलोक", artist_en: "Kumar Alok", artist_ur: "کمار الوک" },
  "alankar-goswami": { hi: "अलंकार का अंदाज़", en: "Alankar's Angle", ur: "الانکار کا انداز", artist: "अलंकार गोस्वामी", artist_en: "Alankar Goswami", artist_ur: "الانکار گوسوامی" },
  "raju-rahate": { hi: "राहटे का वार", en: "Rahate's Strike", ur: "راہٹے کا وار", artist: "राजू राहटे", artist_en: "Raju Rahate", artist_ur: "راجو راہٹے" },
  "sandeep-adhwaryu": { hi: "बेक़ाबू लकीर", en: "Line of No Control", ur: "بے قابو لکیر", artist: "संदीप अध्वर्यु", artist_en: "Sandeep Adhwaryu", artist_ur: "سندیپ ادھوریو" },
  "carlos-latuff": { hi: "लतुफ़ की लकीर", en: "Latuff's Line", ur: "لطوف کی لکیر", artist: "कार्लोस लतुफ़", artist_en: "Carlos Latuff", artist_ur: "کارلوس لطوف" },
  "titas-panda": { hi: "तितास का तंज़", en: "Titas's Tone", ur: "تتاس کا طنز", artist: "तितास पांडा", artist_en: "Titas Panda", artist_ur: "تتاس پانڈا" },
  "kamal-kishore": { hi: "कमल की क़लम", en: "Kamal's Pen", ur: "کمل کا قلم", artist: "कमल किशोर", artist_en: "Kamal Kishore", artist_ur: "کمل کشور" },
  "viju": { hi: "विजू का निशाना", en: "Viju's Aim", ur: "وجو کا نشانہ", artist: "विजू", artist_en: "Viju", artist_ur: "وجو" },
  "rakesh-ranjan": { hi: "रंजन की रेखा", en: "Ranjan's Line", ur: "رنجن کی لکیر", artist: "राकेश रंजन", artist_en: "Rakesh Ranjan", artist_ur: "راکیش رنجن" },
  "subhani": { hi: "सुभानी की लकीर", en: "Subhani's Line", ur: "سبحانی کی لکیر", artist: "सुभानी", artist_en: "Subhani", artist_ur: "سبحانی" },
  "nala-ponnappa": { hi: "पोनप्पा की पैनी नज़र", en: "Ponnappa's Point", ur: "پونپا کی تیز نظر", artist: "नाला पोनप्पा", artist_en: "Nala Ponnappa", artist_ur: "نالا پونپا" },
  "hemant-bagoriya": { hi: "बगोरिया का ब्रश", en: "Bagoriya's Brush", ur: "باگوریا کا برش", artist: "हेमंत बगोरिया", artist_en: "Hemant Bagoriya", artist_ur: "ہیمنت باگوریا" },
  "kajal-kumar": { hi: "काजल की लकीर", en: "Kajal's Line", ur: "کاجل کی لکیر", artist: "काजल कुमार", artist_en: "Kajal Kumar", artist_ur: "کاجل کمار" },
  "kapil-gholap": { hi: "घोलप का घेरा", en: "Gholap's Circle", ur: "گھولاپ کا دائرہ", artist: "कपिल घोलप", artist_en: "Kapil Gholap", artist_ur: "کپل گھولاپ" },
  "mansoor-naqvi": { hi: "नक़वी का निशाना", en: "Naqvi's Aim", ur: "نقوی کا نشانہ", artist: "मंसूर नक़वी", artist_en: "Mansoor Naqvi", artist_ur: "منصور نقوی" },
  "irfan": { hi: "इरफ़ान की स्याही", en: "Irfan's Ink", ur: "عرفان کی سیاہی", artist: "इरफ़ान", artist_en: "Irfan", artist_ur: "عرفان" },
  "narsim": { hi: "नरसिम का निशाना", en: "Narsim's Mark", ur: "نرسِم کا نشانہ", artist: "पी. नरसिम", artist_en: "P. Narsim", artist_ur: "پی نرسِم" },
  "chandra-shekhar-hada": { hi: "हाड़ा का हस्ताक्षर", en: "Hada's Hand", ur: "ہاڑا کا دستخط", artist: "चंद्रशेखर हाड़ा", artist_en: "Chandra Shekhar Hada", artist_ur: "چندر شیکھر ہاڑا" },
  "balraj-kapini": { hi: "कपिनी का कमेंट", en: "Kapini's Comment", ur: "کپنی کا کمنٹ", artist: "बलराज कपिनी", artist_en: "Balraj Kapini", artist_ur: "بلراج کپنی" },
  "hm": { hi: "एच. एम. की लकीर", en: "H.M.'s Line", ur: "ایچ ایم کی لکیر", artist: "एच. एम.", artist_en: "H.M.", artist_ur: "ایچ ایم" },
  "cabukar": { hi: "काबुकर का कैनवास", en: "Cabukar's Canvas", ur: "کابوکر کا کینوس", artist: "काबुकर", artist_en: "Cabukar", artist_ur: "کابوکر" },
  "sumanta-baruah": { hi: "बरुआ का ब्रश", en: "Baruah's Brush", ur: "بروا کا برش", artist: "सुमंता बरुआ", artist_en: "Sumanta Baruah", artist_ur: "سمنتا بروا" },
  "manjul": { hi: "मंजुल का तंज़", en: "Manjul's Jest", ur: "منجول کا طنز", artist: "मंजुल", artist_en: "Manjul", artist_ur: "منجول" },
  "pariplab-chakraborty": { hi: "चक्रवर्ती की क़लम", en: "Chakraborty's Pen", ur: "چکرورتی کا قلم", artist: "परिप्लब चक्रवर्ती", artist_en: "Pariplab Chakraborty", artist_ur: "پریپلب چکرورتی" },
  "e-p-unny": { hi: "उन्नी का इशारा", en: "Unny's Hint", ur: "اُنّی کا اشارہ", artist: "ई. पी. उन्नी", artist_en: "E. P. Unny", artist_ur: "ای پی اُنّی" },
  "sajith-kumar": { hi: "सजीत का सवाल", en: "Sajith's Question", ur: "سجیت کا سوال", artist: "सजीत कुमार", artist_en: "Sajith Kumar", artist_ur: "سجیت کمار" },
  "kirtish": { hi: "कीर्तीश की लकीर", en: "Kirtish's Line", ur: "کیرتیش کی لکیر", artist: "कीर्तीश", artist_en: "Kirtish", artist_ur: "کیرتیش" },
  "mika-aziz": { hi: "मीका की मुहर", en: "Mika's Stamp", ur: "میکا کی مہر", artist: "मीका अज़ीज़", artist_en: "Mika Aziz", artist_ur: "میکا عزیز" },
  "emmar-balachandran": { hi: "बालचंद्रन की बात", en: "Balachandran's Word", ur: "بالاچندرن کی بات", artist: "एम्मार बालचंद्रन", artist_en: "Emmar Balachandran", artist_ur: "ایمار بالاچندرن" },
  "prasannan-anickad": { hi: "अनिक्काड की झलक", en: "Anickad's Glimpse", ur: "انیکاڈ کی جھلک", artist: "प्रसन्नन अनिक्काड", artist_en: "Prasannan Anickad", artist_ur: "پرسنن انیکاڈ" },
  "santosh-gaikwad": { hi: "गायकवाड़ की गुगली", en: "Gaikwad's Googly", ur: "گایکواڑ کی گوگلی", artist: "संतोष गायकवाड़", artist_en: "Santosh Gaikwad", artist_ur: "سنتوش گایکواڑ" },
  "sunil-raj": { hi: "सुनील की सुई", en: "Sunil's Needle", ur: "سنیل کی سوئی", artist: "सुनील राज", artist_en: "Sunil Raj", artist_ur: "سنیل راج" },
  "vr-ragesh": { hi: "रागेश का राग", en: "Ragesh's Raag", ur: "راگیش کا راگ", artist: "वी. आर. रागेश", artist_en: "V. R. Ragesh", artist_ur: "وی آر راگیش" },
  "tanmay-tyagi": { hi: "मोहब्बत की दुकान", en: "Mohabbat Ki Dukaan", ur: "محبت کی دکان", artist: "तन्मय त्यागी", artist_en: "Tanmaya Tyagi", artist_ur: "تنمے تیاگی" },
  "bhuvanan": { hi: "भुवनन की लकीर", en: "Bhuvanan's Line", ur: "بھونن کی لکیر", artist: "भुवनन", artist_en: "Bhuvanan", artist_ur: "بھونن" },
  "pradeep": { hi: "प्रदीप का तंज़", en: "Pradeep's Jest", ur: "پردیپ کا طنز", artist: "प्रदीप", artist_en: "Pradeep", artist_ur: "پردیپ" }
};
const TOON = { hi: ["तिरछी नज़र", "का कार्टून", "कार्टून बड़ा देखें"], en: ["Sideways Glance", "'s cartoon", "See it large"], ur: ["ترچھی نظر", " کا کارٹون", "کارٹون بڑا دیکھیں"] };
const LATEST_DAY = DAYS_HI.map(d => d.date).sort().pop();
const PUB_TOONS = CARTOONS.filter(c => c.date <= LATEST_DAY);
const artistSlug = c => c.artist_slug || (c.artist_en === "Satish Acharya" ? "satish-acharya" : "rajendra-dhodapkar");
const artistCfg = c => CARTOONISTS[artistSlug(c)] || (c.artist_slug && c.artist ? (CARTOONISTS[c.artist_slug] = { hi: c.artist + " की लकीर", en: (c.artist_en || c.artist) + "'s Line", ur: (c.artist_ur || c.artist_en || c.artist) + " کی لکیر", artist: c.artist, artist_en: c.artist_en || c.artist, artist_ur: c.artist_ur || c.artist_en || c.artist }) : CARTOONISTS["rajendra-dhodapkar"]);
const cartoonURL = c => c.url ? PRE + c.url : artistSlug(c) === "rajendra-dhodapkar" ? `${PRE}/cartoon/${c.date}/` : `${PRE}/cartoon/${artistSlug(c)}/${c.date}/`;
const artistURL = slug => `${PRE}/cartoon/${slug}/`;
PUB_TOONS.forEach(c => artistCfg(c)); /* नये कार्टूनिस्ट की config अपने आप */
const LIVE_ARTISTS = Object.keys(CARTOONISTS).filter(slug => PUB_TOONS.some(c => artistSlug(c) === slug));
const toonL = c => { const cfg = artistCfg(c); if (LG === "hi") return { ...c, artist: c.artist || cfg.artist }; const f = path.join("data/i18n", LG, "cartoon-" + c.key + ".json"); const t = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {}; const ar = LG === "ur" ? (cfg.artist_ur || c.artist_en || c.artist) : (c.artist_en || c.artist); return { ...c, ...t, artist: ar, chutki: t.chutki || c.chutki || null }; };
const TC = { hi: { read: "पूरी चुटकी पढ़ें →", fine: a => `कार्टून के सारे अधिकार ${a} के हैं। देशकाल पर उनकी अनुमति से।`, k: "देशकाल की चुटकी", between: "रेखाओं<br>के बीच", on: a => `${a} के कार्टून पर`, more: "और कार्टून", of: a => `${a} का कार्टून` }, en: { read: "Read the full note →", fine: a => `All rights in the cartoon belong to ${a}. On Deshkaal with his permission.`, k: "Deshkaal's note", between: "Between<br>the lines", on: a => `On ${a}'s cartoon`, more: "More cartoons", of: a => `${a}'s cartoon` }, ur: { read: "پوری چٹکی پڑھیں ←", fine: a => `کارٹون کے سارے حقوق ${a} کے پاس ہیں۔ دیشکال پر ان کی اجازت سے۔`, k: "دیشکال کی چٹکی", between: "لکیروں<br>کے بیچ", on: a => `${a} کے کارٹون پر`, more: "اور کارٹون", of: a => `${a} کا کارٹون` } };
/* किसी दिन का कार्टून: पहले वह जिस पर slot: true हो (जैसे पंजू का पंच), वरना तन्मय त्यागी (4 दिसंबर 2026 से) */
const toonFor = date => PUB_TOONS.find(c => c.date === date && c.slot) || PUB_TOONS.find(c => c.date === date && artistSlug(c) === "tanmay-tyagi");
const latestArtist = slug => PUB_TOONS.filter(c => artistSlug(c) === slug).sort((a, b) => b.date.localeCompare(a.date))[0];
const DUO_SLUGS = ["tanmay-tyagi", "satish-acharya"];
const toonBand = c0 => { const c = toonL(c0), K = TC[LG], cfg = artistCfg(c); return `<section class="toon">
  <div class="toon-head"><h3>${esc(cfg[LG])}</h3><p><b>${esc(c.artist)}</b>${TOON[LG][1]}</p>${c.chutki ? `<p class="toon-tease">${esc(c.chutki[0].split(LG === "ur" ? "۔" : LG === "en" ? ". " : "।")[0])}${LG === "ur" ? "۔" : LG === "en" ? "." : "।"}</p><a class="toon-read" href="${cartoonURL(c)}">${K.read}</a>` : ""}</div>
  <figure class="toon-board"><a class="toon-frame" href="${cartoonURL(c)}" aria-label="${TOON[LG][2]}"><span class="toon-tape l" aria-hidden="true"></span><span class="toon-tape r" aria-hidden="true"></span><img src="${c.img}" width="${c.w}" height="${c.h}" alt="${esc(c.alt)}" loading="lazy"></a>
  <figcaption><span class="toon-sig">${esc(c.artist)}</span><span>${dayLabel(c.date)}</span></figcaption></figure></section>`; };

const duoCards = () => { /* 4 दिसंबर 2026 से: तन्मय त्यागी की 'मोहब्बत की दुकान' पहली, सतीश आचार्य दूसरे; मालिक का कार्टून `slot: true` हो तो वही पहले (15 दिसंबर 2026 से) */ const rank = c => artistSlug(c) === "tanmay-tyagi" ? 0 : artistSlug(c) === "satish-acharya" ? 2 : 1; const today = PUB_TOONS.filter(c => c.date === LATEST_DAY).sort((a, b) => (b.slot ? 1 : 0) - (a.slot ? 1 : 0) || rank(a) - rank(b)); let cards = today.slice(0, 2); if (cards.length < 2) { const have = new Set(cards.map(artistSlug)); DUO_SLUGS.forEach(slug => { if (cards.length < 2 && !have.has(slug)) { const c = latestArtist(slug); if (c) { cards.push(c); have.add(slug); } } }); } cards = cards.slice(0, 2).sort((a, b) => (b.slot ? 1 : 0) - (a.slot ? 1 : 0) || rank(a) - rank(b)); return cards; };
/* होमपेज का कार्टून-कमरा: शीर्षक और कार्ड */
const toonRoom = () => { const cards = duoCards(); if (!cards.length) return null;
  /* एक ही कार्टूनिस्ट के दो कार्टून: एक छतरी, एक शीर्षक */
  const kaard = (c0, t, by) => { const c = toonL(c0); return { url: cartoonURL(c), img: c.img, w: c.w, hgt: c.h, alt: c.alt, t: t(c), by: by(c) }; };
  if (cards.length >= 2 && artistSlug(cards[0]) === artistSlug(cards[1]) && cards[0].duo) { const D = cards[0].duo;
    return { h: D.h[LG] || D.h.hi, dek: D.dek[LG] || D.dek.hi, cards: cards.map(c0 => kaard(c0, c => c.subject || artistCfg(c0)[LG], () => artistCfg(c0)[LG])) }; }
  const tyagiLead = artistSlug(cards[0]) === "tanmay-tyagi"; const SEC2 = cards[1] ? toonL(cards[1]).artist : "";
  const TITLE = tyagiLead ? (LG === "en" ? "Mohabbat Ki Dukaan" : LG === "ur" ? "محبت کی دکان" : "मोहब्बत की दुकान") : (LG === "en" ? "Two lines, two views" : LG === "ur" ? "دو لکیریں، دو نظریے" : "रेखाओं की दो आवाज़ें");
  const BLURB = tyagiLead ? (LG === "en" ? `Tanmaya Tyagi's line, and ${SEC2}'s beside it.` : LG === "ur" ? `تنمے تیاگی کی لکیر، اور ساتھ ${SEC2} کی۔` : `तन्मय त्यागी की लकीर, और साथ में ${SEC2} की।`) : (LG === "en" ? "Two cartoonists, two ways of looking at the day." : LG === "ur" ? "دو کارٹونسٹ، دن کو دیکھنے کے دو انداز۔" : "दो कार्टूनिस्ट, दिन को देखने के दो अलग अंदाज़।");
  const sabhar = { hi: ", साभार", en: ", courtesy the artist", ur: "، بشکریہ" }[LG];
  return { h: TITLE, dek: BLURB, cards: cards.map(c0 => kaard(c0, () => artistCfg(c0)[LG], c => c0.sabhar ? `${c.artist}, ${c0.sabhar[LG] || c0.sabhar.hi}` : c.artist + (c0.srcUrl || c0.credit ? sabhar : ""))) }; };

function cartoonPage(c0) {
  const c = toonL(c0), K = TC[LG], cfg = artistCfg(c), others = PUB_TOONS.filter(x => x !== c0 && artistSlug(x) === artistSlug(c0)).slice(0, 8).map(toonL), url = cartoonURL(c), u = encodeURIComponent(`${SITE}${url}`), t = encodeURIComponent(`${cfg[LG]}: ${K.of(c.artist)}`);
  const companion = c.companion && others.find(o => o.key === c.companion);
  const title = companion ? c.subject : K.of(c.artist);
  const companionLabel = { hi: "साथ का कार्टून", en: "The companion cartoon", ur: "ساتھ کا کارٹون" }[LG];
  const companionLink = companion ? `<a class="toon-companion" href="${cartoonURL(companion)}"><img src="${companion.img}" width="${companion.w}" height="${companion.h}" alt="" loading="lazy"><span><small>${companionLabel}</small><strong>${esc(companion.subject)}</strong></span></a>` : "";
  const pairStyle = companion ? `<style>
    .toon-paired { padding-inline: clamp(12px, 4vw, 48px); }
    .toon-paired h1 { font-size: clamp(34px, 6vw, 68px); line-height: 1.12; }
    .toon-paired .toon-board.big { margin-inline: 0; }
    .toon-paired .toon-frame img { display: block; width: 100%; height: auto; max-height: none; object-fit: contain; }
    .toon-companion { display: flex; align-items: center; gap: clamp(12px, 3vw, 26px); margin-block: 26px; padding-block: 14px; color: inherit; border-block: 1px solid currentColor; }
    .toon-companion img { width: clamp(84px, 22vw, 180px); height: auto; }
    .toon-companion small, .toon-companion strong { display: block; }
    .toon-companion small { margin-block-end: 5px; color: var(--geru); }
    .toon-companion strong { font-size: clamp(18px, 3vw, 30px); }
    </style>` : "";
  const body = `<section class="toon-page${companion ? " toon-paired" : ""}"><a class="back" href="${PRE}/">${T.back}</a>
    <p class="kicker" style="margin-top:22px">${esc(cfg[LG])} · ${dayLabel(c.date)}</p><h1>${esc(title)}</h1>
    <figure class="toon-board big"><a class="toon-frame" href="${c.img}" target="_blank" rel="noopener"><span class="toon-tape l"></span><span class="toon-tape r"></span><img src="${c.img}" width="${c.w}" height="${c.h}" alt="${esc(c.alt)}"></a><figcaption><span class="toon-sig">${esc(c.artist)}</span><span>${esc(companion ? dayLabel(c.date) : c.subject || "")}</span></figcaption></figure>
    ${companionLink}
    <div class="share" data-url="${SITE}${url}" data-title="${cfg[LG]}"><span class="share-l">${T.share}</span><a class="sh" href="https://wa.me/?text=${t}%0A${u}" target="_blank" rel="noopener">WhatsApp</a><a class="sh" href="https://t.me/share/url?url=${u}&text=${t}" target="_blank" rel="noopener">Telegram</a><a class="sh" href="https://twitter.com/intent/tweet?text=${t}&url=${u}" target="_blank" rel="noopener">X</a><a class="sh" href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a></div>
    ${c.chutki ? `<aside class="toon-chutki"><div class="tc-side"><span class="tc-k">${K.k}</span><h3>${K.between}</h3><svg class="tc-squiggle" viewBox="0 0 160 14" aria-hidden="true"><path d="M2 8 C 22 1, 32 13, 52 7 S 82 1, 102 8 S 132 13, 158 5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg><p class="tc-note">${esc(K.on(c.artist))}</p></div><div class="tc-text">${c.chutki.map(p => `<p>${esc(p)}</p>`).join("")}</div></aside>` : ""}
    ${c.srcUrl || c.credit ? `<p class="toon-credit">${esc(c.credit || (LG === "en" ? "Courtesy: " : LG === "ur" ? "بشکریہ: " : "साभार: ") + c.artist)}${c.srcUrl ? ` · <a href="${esc(c.srcUrl)}" target="_blank" rel="noopener nofollow">${LG === "en" ? "Source" : LG === "ur" ? "ماخذ" : "मूल स्रोत"} ↗</a>` : ""}</p>` : ""}
    <p class="fine">${esc(c.srcUrl ? (LG === "en" ? `All rights to the cartoon rest with ${c.artist}. Republished on Deshkaal with credit, for comment and criticism; it will be taken down on request.` : LG === "ur" ? `کارٹون کے سارے حقوق ${c.artist} کے ہیں۔ دیش کال پر بشکریہ، تبصرے اور تنقید کے لیے؛ درخواست پر ہٹا دیا جائے گا۔` : `कार्टून के सारे अधिकार ${c.artist} के हैं। देशकाल पर साभार, टिप्पणी और आलोचना के लिए; कहने पर हटा दिया जाएगा।`) : K.fine(c.artist))}</p>
    ${others.some(o => o !== companion) ? `<h3 class="toon-more">${K.more}</h3><div class="toon-grid">${others.filter(o => o !== companion).map(o => `<a href="${cartoonURL(o)}"><img src="${o.img}" alt="${esc(o.alt)}" loading="lazy"><span>${dayLabel(o.date)}</span></a>`).join("")}</div>` : ""}</section>`;
  const available = LANGS.filter(l => l === "hi" || fs.existsSync(path.join("data/i18n", l, "cartoon-" + c.key + ".json")));
  return layout({ title: `${cfg[LG]}: ${title}, ${dayLabel(c.date)}`, desc: c.alt, url, body, extraHead: pairStyle, image: c.img, published: c.date, alt: languageURLs(url.replace(PRE, ""), available), noindex: !available.includes(LG) });
}

/* कार्टूनिस्ट का विशेष पन्ना: data/cartoonists/<slug>.json हो तो परिचय, तस्वीर और नया ले-आउट (तन्मय त्यागी से शुरू) */
const cxProfile = slug => { const f = path.join("data/cartoonists", slug + ".json"); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null; };
function artistProfilePage(slug, P) {
  const cfg = CARTOONISTS[slug], X = P[LG] || P.hi, list = PUB_TOONS.filter(c => artistSlug(c) === slug).sort((a, b) => b.date.localeCompare(a.date)).map(toonL), latest = list[0], rest = list.slice(1);
  const grid = rest.length ? `<h3 class="cx-h3">${esc(X.arch_h)}</h3><div class="toon-grid">${rest.map(c => `<a href="${cartoonURL(c)}"><img src="${c.img}" width="${c.w}" height="${c.h}" alt="${esc(c.alt)}" loading="lazy"><span>${dayLabel(c.date)}</span></a>`).join("")}</div>` : "";
  const feat = latest ? `<section class="cx-latest"><div class="cx-latest-head"><p class="kicker">${esc(X.latest_k)}</p><h2>${esc(X.latest_h)}</h2></div>
    <figure class="toon-board big"><a class="toon-frame" href="${cartoonURL(latest)}"><span class="toon-tape l"></span><span class="toon-tape r"></span><img src="${latest.img}" width="${latest.w}" height="${latest.h}" alt="${esc(latest.alt)}"></a><figcaption><span class="toon-sig">${esc(latest.artist)}</span><span>${dayLabel(latest.date)}</span></figcaption></figure></section>` : "";
  const body = `<section class="toon-page artist-page cx"><a class="back" href="${PRE}/">${T.back}</a>
    <div class="cx-hero"><figure class="cx-portrait"><span class="cx-sun" aria-hidden="true"></span><span class="toon-tape l" aria-hidden="true"></span><span class="toon-tape r" aria-hidden="true"></span><img src="${P.photo}" width="${P.w}" height="${P.h}" alt="${esc(X.alt)}"><figcaption class="toon-sig">${esc(cfg.artist_en)}</figcaption><span class="cx-stamp"><b>${esc(P.year)}</b><small>${esc(X.stamp)}</small></span></figure>
      <div class="cx-id"><p class="kicker">${esc(X.kicker)}</p><h1 class="cx-name"><span>${esc(X.name[0])}</span> <em>${esc(X.name[1])}</em></h1><svg class="cx-squiggle" viewBox="0 0 320 16" aria-hidden="true"><path d="M3 9 C 40 1, 60 15, 100 8 S 160 1, 200 9 S 270 15, 317 5" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg><p class="cx-tag">${esc(X.tag)}</p><p class="cx-lede">${esc(X.lede)}</p>${X.paras.map(p => `<p class="cx-p">${esc(p)}</p>`).join("")}</div></div>
    <section class="cx-pubs"><p class="kicker">${esc(X.pubs_k)}</p><h2>${esc(X.pubs_h)}</h2><ul>${X.pubs.map(n => `<li>${esc(n)}</li>`).join("")}</ul></section>
    <section class="cx-line"><div class="cx-line-n" aria-hidden="true"><b>${esc(X.line_n)}</b><span>${esc(X.line_cap)}</span></div><div class="cx-line-t"><p class="kicker">${esc(X.line_k)}</p><h2>${esc(X.line_h)}</h2><p>${esc(X.line)}</p><p class="cx-line-who"><b>${esc(X.line_who)}</b><span>${esc(X.line_role)}</span></p></div></section>
    ${feat}
    <aside class="cx-reg"><div><h3>${esc(X.reg_h)}</h3><p>${esc(X.reg_p)}</p>${X.mail ? `<p class="cx-mail"><a href="mailto:${esc(X.mail)}">${esc(X.mail)}</a></p>` : ""}</div></aside>
    ${grid}</section>`;
  const ld = `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name: cfg.artist_en, alternateName: cfg.artist, jobTitle: "Editorial cartoonist and illustrator", image: SITE + P.photo, url: SITE + artistURL(slug), worksFor: { "@type": "Organization", name: "Deshkaal", url: SITE } }).replace(/</g, "\\u003c")}</script>`;
  return layout({ title: cfg[LG], desc: X.seo, url: artistURL(slug), image: P.photo, extraHead: ld, body, alt: { hi: `/cartoon/${slug}/`, en: `/en/cartoon/${slug}/`, ur: `/ur/cartoon/${slug}/` } });
}
function artistPage(slug) { const PRF = cxProfile(slug); if (PRF) return artistProfilePage(slug, PRF); const cfg = CARTOONISTS[slug], list = PUB_TOONS.filter(c => artistSlug(c) === slug).sort((a, b) => b.date.localeCompare(a.date)), cards = list.map(c0 => { const c = toonL(c0); return `<a href="${cartoonURL(c)}"><img src="${c.img}" width="${c.w}" height="${c.h}" alt="${esc(c.alt)}" loading="lazy"><span>${dayLabel(c.date)}</span></a>`; }).join(""); return layout({ title: cfg[LG], desc: `${cfg[LG]} · ${cfg.artist || cfg.artist_en}`, url: artistURL(slug), body: `<section class="toon-page artist-page"><a class="back" href="${PRE}/">${T.back}</a><p class="kicker" style="margin-top:22px">${LG === "en" ? "CARTOONIST" : LG === "ur" ? "کارٹونسٹ" : "कार्टूनिस्ट"}</p><h1>${esc(cfg[LG])}</h1><p class="artist-intro">${esc(cfg.artist || cfg.artist_en)}</p><div class="toon-grid">${cards}</div></section>`, alt: { hi: `/cartoon/${slug}/`, en: `/en/cartoon/${slug}/`, ur: `/ur/cartoon/${slug}/` } }); }

/* परिसीमन विशेष: एक फ़ाइल (data/parisiman.json) से विशेष आमुख और पूरा पन्ना */
const PS = require("./src/parisiman.js")({ layout: (...a) => layout(...a), esc, dayLabel, SITE,
  PUB_TOONS, toonByKey: k => PUB_TOONS.find(c => c.key === k || c.file === k), cartoonURL, artistCfg, artistSlug });

const connect = () => `<section class="band">
  <div><h4>${T.sunT}</h4><p>${T.sunP}</p><div class="act"><span class="chip">${T.sunChip}</span></div></div>
  <div><h4>${T.mailT}</h4><p>${T.mailP}</p><div class="act"><form class="sub" id="subf"><input id="email" type="email" required placeholder="aapka@email.com" aria-label="${T.email}"><button class="btn">${T.join}</button></form></div><p class="note" id="subnote"></p></div>
  <div><h4>${T.chanT}</h4><p>${T.chanP}</p><div class="act">${chanBtn("whatsapp","WhatsApp")}${chanBtn("telegram","Telegram")}</div></div>
</section>
<section class="appband"><svg class="appicon" viewBox="0 0 72 72" aria-hidden="true"><rect width="72" height="72" rx="18" class="ai-bg"/><circle cx="36" cy="36" r="23" class="ai-sun"/><text x="36" y="36" text-anchor="middle" dominant-baseline="central" class="ai-t">दे</text></svg>
  <div><h4>${T.appT}</h4>
  <ol><li>${T.app1}</li><li>${T.app2}</li></ol>
  <button class="btn" id="install" hidden style="margin-top:10px">${T.appBtn}</button></div></section>`;

/* बंद होने के बाद भी, जिन अंकों में morcha था (until तक), उनका खंड घर और अख़बार पर दिखता रहे */
const morchaOn = upto => SPECIAL.active || (SPECIAL.until && upto <= SPECIAL.until);
function morchaSet(ds, upto) {
  if (!morchaOn(upto)) return null;
  const d = ds.find(x => x.date <= upto && x.date >= (SPECIAL.since || "") && x.items.some(a => a.sec === "morcha"));
  if (!d) return null;
  const its = d.items.filter(a => a.sec === "morcha"), lead = its.find(a => a.lead) || its[0];
  const voiced = new Set(((d.voices) || []).map(v => v.id));   /* नेता-स्वर में जो भाषण दिख रहे हैं, वे ग्रिड में दोहराए न जाएं */
  const rest = its.filter(a => a !== lead && !voiced.has(a.id));
  return { day: d.date, lead, six: rest.slice(0, 6), more: rest.slice(6) };
}
const morchaAll = () => all.filter(a => a.sec === "morcha");
function morchaBand(M) {
  const voice = (a, i) => `<article class="mv"><span class="mv-n">${i + 1}</span><a href="${href(a)}"><p class="mv-by">${esc(a.by)}<small>${esc(a.pub)}</small></p><h4>${esc(a.h)}</h4><p class="dek">${esc(a.dek)}</p></a><p class="src">${esc(a.date)} · ${T.read(readMin(a))} · ${saveBtn(a)}</p></article>`;
  const n = morchaAll().length;
  return `<div class="morcha"><div class="sechead sec-morcha"><h3>${T.sec.morcha[0]}</h3><p>${T.sec.morcha[1]}</p></div>
  <div class="mvgrid">${M.six.map(voice).join("")}</div>
  ${M.more.length ? `<div class="mvmore"><h5>${T.morchaMore}</h5>${M.more.map(a => `<a href="${href(a)}"><b>${esc(a.by)}</b> · ${esc(a.h)}</a>`).join("")}</div>` : ""}
  <a class="mvall" href="${PRE}/morcha/">${T.morchaAll(n)}</a></div>`;
}
function morchaPage() {
  const list = morchaAll(), groups = [...new Set(list.map(a => a.day))];
  const body = `<section class="page2 morcha-page"><p class="kicker">${T.special}</p><h2>${T.sec.morcha[0]}</h2><p class="mp-intro">${T.morchaIntro}</p>
    ${groups.map(g => `<div class="aday"><h4>${dayLabel(g)}</h4>${list.filter(a => a.day === g).map(a => `<div class="arow"><span class="k">${a.lead ? T.sec.amukh[0] : esc(a.pub)}</span><a href="${href(a)}"><h4>${esc(a.h)}</h4><span class="src" style="display:block;margin-top:4px">${esc(a.by)} · ${esc(a.pub)} · ${esc(a.date)}</span></a></div>`).join("")}</div>`).join("")}</section>`;
  return layout({ title: T.sec.morcha[0], desc: T.sec.morcha[1], url: PRE + "/morcha/", body, alt: { hi: "/morcha/", en: "/en/morcha/", ur: "/ur/morcha/" } });
}

const LIVE_DAYS = fs.existsSync("data/live") ? fs.readdirSync("data/live").filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse().map(f => ({ date: f.slice(0, 10), ...JSON.parse(fs.readFileSync(path.join("data/live", f), "utf8")) })) : [];
const IST_TODAY = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
/* दीवार सिर्फ़ तब दिखे जब आज के लिए कुछ दर्ज हो; पुरानी दीवारें आर्काइव में रहती हैं */
const LIVE_TODAY_DAY = LIVE_DAYS.find(d => d.date === IST_TODAY);
const LIVE_ON = false; // पुरानी दीवारें आर्काइव में रहेंगी; साइट पर लाइव कवरेज बंद है।
const LIVE_ARCHIVE = LIVE_DAYS.length > 0; // पुरानी लाइव दीवारें आर्काइव में बनी रहें, सड़क की संसद बंद होने पर भी (404 न हों)
const PAHAR = { hi: ["रात", "सुबह", "दोपहर", "शाम", "रात"], en: ["am", "am", "pm", "pm", "pm"], ur: ["رات", "صبح", "دوپہر", "شام", "رات"] };
const clockParts = (t, lg = LG) => { const m = /T?(\d{2}):(\d{2})/.exec((t || "").slice(10)) || /(\d{2}):(\d{2})/.exec(t || ""); if (!m) return null;
  const H = +m[1], h = H % 12 || 12, i = H < 4 ? 0 : H < 12 ? 1 : H < 16 ? 2 : H < 19 ? 3 : 4; return { hm: `${h}:${m[2]}`, p: PAHAR[lg][i] }; };
const clock = (t, lg = LG) => { const c = clockParts(t, lg); return !c ? "" : lg === "en" ? `${c.hm} ${c.p}` : `${c.p} ${c.hm}`; };
const clockTag = (t, extra = "") => { const c = clockParts(t); return c ? `<time datetime="${esc(t)}">${extra}<b>${c.hm}</b><small>${c.p}</small></time>` : ""; };
const LIVE_TODAY = () => LIVE_DAYS.find(d => d.date === IST_TODAY);
const lastUpdate = () => [SPECIAL.updated || "", (LIVE_TODAY() || {}).updated || ""].filter(Boolean).sort().pop() || "";
const LV = {
  hi: { play: "चलाएं", badge: "लाइव", yt: "YouTube पर", unv: "अपुष्ट", F: [["all", "सब"], ["video", "देखिए"], ["reel", "रील्स"], ["update", "पल-पल"], ["post", "सोशल मीडिया"], ["news", "ख़बरें"]], kick: d => `लाइव · ${d}`, title: "सड़क की संसद", sub: "वोट चोरी के ख़िलाफ़ आंदोलन, पल-पल। अख़बारों, चैनलों और सोशल मीडिया से छांटकर, जांचकर, एक दीवार पर।", last: "आख़िरी अपडेट", newBtn: "नये अपडेट आये हैं, देखिए ↻", analysis: "विश्लेषण पढ़िए →", pinK: "आज की बड़ी बात", full: n => `${n} पर पूरी पोस्ट →`, reelAria: "रील चलाएं", views: n => `${n} बार देखी गयी`, igOn: "Instagram पर →", filt: "छांटिए", r3k: "चलती तस्वीरें, सीधे लाइव", r3b: "सड़क से आती लाइव स्ट्रीम एक साथ, एक स्क्रीन पर: r3con.net", r3s: "YouTube, Instagram और X की सार्वजनिक लाइव स्ट्रीम दिखाने वाला खुला बोर्ड · देशकाल से अलग, बाहरी साइट · यहीं खुलेगा", updH: "पल-पल", reelsH: "रील्स", reelsSub: "आंदोलन पर बन रही रीलें, सरहद के इस पार और उस पार से", newsH: "ख़बरें", xH: "X पर", xN: n => `${n} पोस्ट, नीचे सरकाइए`, empty: "आज की दीवार अभी ख़ाली है।", emptyP: "आज की कोई नयी घटना अभी स्वतंत्र रूप से सत्यापित नहीं हुई है। पिछले दिनों की दीवार नीचे संग्रह में पढ़िए।", prev: "पिछले दिनों की दीवार:", none: "अभी कोई नहीं", today: "आज की दीवार →", note: "यह दीवार देशकाल हर कुछ घंटे में ताज़ा करता है। हर चीज़ अपने मूल स्रोत से जुड़ी है; जो बात सिर्फ़ एक पक्ष या एक स्रोत से आयी है, उस पर \"अपुष्ट\" लिखा है। वीडियो और पोस्ट उनके बनाने वालों के हैं।", tAll: "लाइव: सड़क की संसद", tDay: d => `सड़क की संसद: ${d} की दीवार`, desc: "वोट चोरी के ख़िलाफ़ आंदोलन पर पल-पल की ख़बर, वीडियो और सोशल मीडिया, एक जगह।" },
  en: { play: "Play", badge: "LIVE", yt: "On YouTube", unv: "Unverified", F: [["all", "All"], ["video", "Watch"], ["reel", "Reels"], ["update", "Minute by minute"], ["post", "Social media"], ["news", "News"]], kick: d => `Live · ${d}`, title: "Parliament of the Street", sub: "The movement against vote theft, minute by minute. Picked and checked from newspapers, channels and social media, on one wall.", last: "Last update", newBtn: "New updates are in, see them ↻", analysis: "Read the analysis →", pinK: "Top story today", full: n => `Full post on ${n} →`, reelAria: "Play reel", views: n => `${n} views`, igOn: "On Instagram →", filt: "Filter", r3k: "Moving pictures, live", r3b: "Live streams from the street, together on one screen: r3con.net", r3s: "An open board showing public live streams from YouTube, Instagram and X · separate from Deshkaal, an outside site · opens here", updH: "Minute by minute", reelsH: "Reels", reelsSub: "Reels being made on the movement, from both sides of the border", newsH: "News", xH: "On X", xN: n => `${n} posts, scroll down`, empty: "Today's wall is still empty.", emptyP: "No new event for today has yet been independently verified. Read earlier walls in the archive below.", prev: "Walls of earlier days:", none: "None yet", today: "Today's wall →", note: "Deshkaal refreshes this wall every few hours. Everything is linked to its original source; anything that has come from only one side or one source is marked \"Unverified\". Videos and posts belong to their makers.", tAll: "Live: Parliament of the Street", tDay: d => `Parliament of the Street: wall of ${d}`, desc: "Minute-by-minute news, video and social media on the movement against vote theft, in one place." },
  ur: { play: "چلائیے", badge: "لائیو", yt: "یوٹیوب پر", unv: "غیر مصدقہ", F: [["all", "سب"], ["video", "دیکھیے"], ["reel", "ریلز"], ["update", "لمحہ بہ لمحہ"], ["post", "سوشل میڈیا"], ["news", "خبریں"]], kick: d => `لائیو · ${d}`, title: "سڑک کی سنسد", sub: "ووٹ چوری کے خلاف تحریک، لمحہ بہ لمحہ۔ اخباروں، چینلوں اور سوشل میڈیا سے چھانٹ کر، جانچ کر، ایک دیوار پر۔", last: "آخری اپ ڈیٹ", newBtn: "نئے اپ ڈیٹ آئے ہیں، دیکھیے ↻", analysis: "تجزیہ پڑھیے →", pinK: "آج کی سب سے بڑی بات", full: n => `${n} پر پوری پوسٹ →`, reelAria: "ریل چلائیے", views: n => `${n} بار دیکھی گئی`, igOn: "انسٹاگرام پر →", filt: "چھانٹیے", r3k: "چلتی تصویریں، سیدھے لائیو", r3b: "سڑک سے آتی لائیو اسٹریمیں ایک ساتھ، ایک اسکرین پر: r3con.net", r3s: "یوٹیوب، انسٹاگرام اور ایکس کی عوامی لائیو اسٹریم دکھانے والا کھلا بورڈ · دیشکال سے الگ، بیرونی سائٹ · یہیں کھلے گا", updH: "لمحہ بہ لمحہ", reelsH: "ریلز", reelsSub: "تحریک پر بن رہی ریلیں، سرحد کے اِس پار اور اُس پار سے", newsH: "خبریں", xH: "ایکس پر", xN: n => `${n} پوسٹ، نیچے سرکائیے`, empty: "آج کی دیوار ابھی خالی ہے۔", emptyP: "آج کا کوئی نیا واقعہ ابھی آزاد طور پر تصدیق نہیں ہوا ہے۔ پچھلے دنوں کی دیوار نیچے محفوظ صفحات میں پڑھیے۔", prev: "پچھلے دنوں کی دیوار:", none: "ابھی کوئی نہیں", today: "آج کی دیوار →", note: "یہ دیوار دیشکال ہر کچھ گھنٹے میں تازہ کرتا ہے۔ ہر چیز اپنے اصل ماخذ سے جڑی ہے؛ جو بات صرف ایک فریق یا ایک ماخذ سے آئی ہے، اس پر \"غیر مصدقہ\" لکھا ہے۔ ویڈیو اور پوسٹ ان کے بنانے والوں کی ہیں۔", tAll: "لائیو: سڑک کی سنسد", tDay: d => `سڑک کی سنسد: ${d} کی دیوار`, desc: "ووٹ چوری کے خلاف تحریک پر لمحہ بہ لمحہ خبر، ویڈیو اور سوشل میڈیا، ایک جگہ۔" }
};
function liveL(day) {
  if (LG === "hi") return day;
  const f = path.join("data/i18n", LG, "live-" + day.date + ".json");
  if (!fs.existsSync(f)) return day;
  const t = JSON.parse(fs.readFileSync(f, "utf8"));
  return { ...day, pin: day.pin && t.pin ? { ...day.pin, ...t.pin } : day.pin,
    counters: (day.counters || []).map((c, i) => ({ ...c, ...((t.counters || [])[i] || {}) })),
    items: (day.items || []).map((x, i) => { const m = { ...x, ...((t.items || [])[i] || {}) }; if (m.views) m.views = String(m.views).replace(/लाख/g, LG === "ur" ? "لاکھ" : "lakh").replace(/हज़ार/g, LG === "ur" ? "ہزار" : "thousand").replace(/करोड़/g, LG === "ur" ? "کروڑ" : "crore"); return m; }) };
}
function livePage(latest, url) {
  const V = LV[LG]; latest = liveL(latest);
  const all = (latest.items || []).map(x => ({ ...x, day: latest.date })).sort((a, b) => (b.t || "").localeCompare(a.t || ""));
  const updated = latest.updated || (all[0] || {}).t || "";
  const hm = t => (t || "").slice(11, 16), dd = t => { const d = (t || "").slice(0, 10); return d === latest.date ? "" : dayLabel(d).split(", ")[1] + " · "; };
  const when = t => clockTag(t, dd(t) ? `<i>${dd(t)}</i>` : "");
  const unv = x => x.verified === false ? `<span class="lv-unv">${V.unv}</span>` : "";
  const vids = all.filter(x => x.kind === "video" && x.yt), reels = all.filter(x => x.kind === "reel" && x.code), ups = all.filter(x => x.kind === "update"), wall = all.filter(x => x.kind === "post" || x.kind === "news");
  const vid = (x, i) => `<article class="lv-vid${i === 0 ? " big" : ""}" data-k="video"><button class="ytlite" type="button" data-yt="${esc(x.yt)}" aria-label="${V.play}: ${esc(x.text)}"><img src="https://i.ytimg.com/vi/${esc(x.yt)}/hqdefault.jpg" alt="" loading="lazy"><span class="play" aria-hidden="true"></span>${x.live ? `<span class="lv-badge">${V.badge}</span>` : ""}</button><p>${esc(x.text)}</p><small>${esc(x.src)} · ${when(x.t)} · <a href="${esc(x.url)}" target="_blank" rel="noopener">${V.yt}</a></small></article>`;
  const up = x => `<li data-k="update">${when(x.t)}<div><p>${esc(x.text)} ${unv(x)}</p><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.src)}</a></div></li>`;
  const card = x => x.kind === "post"
    ? `<article class="lv-post" data-k="post"><div class="lv-ph"><span class="lv-net">${esc(x.net || "X")}</span><b>${esc(x.by || "")}</b><span>${esc(x.handle || "")}</span></div><p>${esc(x.text)}</p><div class="lv-ft">${when(x.t)} · <a href="${esc(x.url)}" target="_blank" rel="noopener">${V.full(esc(x.net || "X"))}</a></div></article>`
    : `<article class="lv-news" data-k="news"><span class="lv-src">${esc(x.src)}</span><h4><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.h || x.text)}</a></h4><div class="lv-ft">${when(x.t)}</div></article>`;
  const reel = x => `<article class="lv-reel" data-k="reel"><button class="lv-rplay" type="button" data-ig="${esc(x.code)}" aria-label="${V.reelAria}: ${esc(x.text)}"><span class="lv-rnet">Reels</span><span class="lv-rtext">${esc(x.text)}</span><span class="lv-rgo" aria-hidden="true"></span>${x.views ? `<span class="lv-rviews">${V.views(esc(x.views))}</span>` : ""}</button><p><b>${esc(x.by)}</b> ${esc(x.handle || "")}</p><a href="${esc(x.url)}" target="_blank" rel="noopener">${V.igOn}</a></article>`;
  const F = V.F;
  const body = `<section class="live" id="live" data-updated="${esc(updated)}">
  <header class="lv-top"><div class="lv-title"><p class="lv-kick"><span class="lv-dot" aria-hidden="true"></span>${V.kick(dayLabel(latest.date))}</p><h2>${V.title}</h2><p class="lv-sub">${V.sub}</p></div>
    <div class="lv-meta"><span>${V.last}</span><b>${clock(updated)}</b><button class="lv-new" id="lvnew" type="button" hidden>${V.newBtn}</button><a href="${PRE}/morcha/">${V.analysis}</a></div></header>
  ${latest.counters && latest.counters.length ? `<div class="lv-count">${latest.counters.map(c => `<a href="${esc(c.url)}" target="_blank" rel="noopener"><b>${esc(c.n)}</b><span>${esc(c.label)}</span><small>${esc(c.src)}</small></a>`).join("")}</div>` : ""}
  ${latest.pin ? `<aside class="lv-pin"><span class="lv-pin-k">${esc(latest.pin.k || V.pinK)}</span><h3><a href="${esc(latest.pin.url)}" target="_blank" rel="noopener">${esc(latest.pin.h)}</a></h3><p>${esc(latest.pin.text)}</p><small>${esc(latest.pin.src)}</small></aside>` : ""}
  ${all.length ? `  <nav class="lv-filter" aria-label="${V.filt}">${F.map(([k, l], i) => `<button type="button" data-f="${k}" aria-pressed="${i === 0}">${l}</button>`).join("")}</nav>
  <a class="lv-r3 r3open" href="https://r3con.net/" target="_blank" rel="noopener"><span class="lv-r3-k">${V.r3k}</span><b>${V.r3b}</b><small>${V.r3s}</small></a>
  <div class="lv-main">
    <div class="lv-vids" data-k="video">${vids.map(vid).join("")}</div>
    <aside class="lv-time" data-k="update"><h3>${V.updH}</h3><ol>${ups.map(up).join("")}</ol></aside>
  </div>
  ${reels.length ? `<section class="lv-reels" data-k="reel"><h3>${V.reelsH} <small>${V.reelsSub}</small></h3><div class="lv-rrow">${reels.map(reel).join("")}</div></section>` : ""}
  <div class="lv-wall"><div class="lv-newsfeed"><h3>${V.newsH}</h3><div class="lv-ncols">${wall.filter(x => x.kind === "news").map(card).join("")}</div></div>
    <aside class="lv-xfeed"><h3>${V.xH} <small>${V.xN(wall.filter(x => x.kind === "post").length)}</small></h3><div class="lv-xbox"><div class="lv-xlist">${wall.filter(x => x.kind === "post").map(card).join("")}</div></div></aside></div>
` : ""}
  ${!all.length ? `<div class="lv-empty"><b>${V.empty}</b><p>${V.emptyP}</p></div>` : ""}
  <nav class="lv-days"><span>${V.prev}</span>${LIVE_DAYS.filter(d => d.date !== latest.date).map(d => `<a href="${PRE}/live/${d.date}/">${dayLabel(d.date)}</a>`).join("") || `<em>${V.none}</em>`}${url !== "/live/" ? `<a href="${PRE}/live/">${V.today}</a>` : ""}</nav>
  <p class="lv-note">${V.note}</p>
</section>`;
  const available = LANGS.filter(l => l === "hi" || !(latest.items || []).length || fs.existsSync(path.join("data/i18n", l, "live-" + latest.date + ".json")));
  return layout({ title: url === "/live/" ? V.tAll : V.tDay(dayLabel(latest.date)), desc: V.desc, url: PRE + url, body, alt: languageURLs(url, available), noindex: !available.includes(LG) });
}

function liveTeaser() {
  if (!LIVE_ON || LG !== "hi") return "";
  const d = LIVE_DAYS.find(x => x.date === IST_TODAY) || LIVE_DAYS[0];
  const its = (d.items || []).slice().sort((a, b) => (b.t || "").localeCompare(a.t || ""));
  const ups = its.filter(x => x.kind === "update").slice(0, 4), nV = its.filter(x => x.kind === "video" || x.kind === "reel").length, nP = its.filter(x => x.kind === "post" || x.kind === "news").length;
  return `<section class="lvt"><div class="lvt-head"><p class="lvt-k"><i aria-hidden="true"></i>लाइव दीवार${lastUpdate() ? ` · अपडेट ${clock(lastUpdate())}` : ""}</p><h3>आंदोलन, पल-पल</h3>
    <div class="lvt-btns"><a class="lvt-go" href="/live/">लाइव दीवार खोलिए →</a><a class="lvt-r3 r3open" href="https://r3con.net/" target="_blank" rel="noopener">▶ चलती तस्वीरें: r3con</a></div></div>
    ${ups.length ? `<ol class="lvt-list">${ups.map(x => `<li>${clockTag(x.t)}<span>${esc(x.text)}${x.verified === false ? ` <em>अपुष्ट</em>` : ""}</span></li>`).join("")}</ol>` : (d.counters || []).length ? `<div class="lvt-count">${d.counters.slice(0, 3).map(c => `<div><b>${esc(c.n)}</b><span>${esc(c.label)}</span></div>`).join("")}</div>` : ""}</section>`;
}

/* ---------- pages ---------- */
/* ---------- साप्ताहिक चयन: data/weekly/<YYYY-MM-DD>.json ---------- */
const WEEKLY = (() => {
  const dir = "data/weekly";
  if (!fs.existsSync(dir)) return null;
  const files = fs.readdirSync(dir).filter(f => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).map(f => f.slice(0, 10)).filter(d => d <= IST_TODAY).sort();
  if (!files.length) return null;
  const date = files[files.length - 1];
  try { return { date, ...JSON.parse(fs.readFileSync(path.join(dir, date + ".json"), "utf8")) }; } catch { return null; }
})();
const weeklyIntro = () => (WEEKLY && ((WEEKLY[LG] || {}).intro || WEEKLY.intro)) || "";
const weeklyItems = () => (WEEKLY && (WEEKLY.ids || []).map(id => all.find(a => a.id === id)).filter(Boolean)) || [];
const WK = {
  hi: { t: "पिछले हफ़्ते की पांच ज़रूरी बातें", s: "पिछले हफ़्ते की पांच ज़रूरी टिप्पणियां, गहरे संदर्भ के साथ", all: "पूरा साप्ताहिक संकलन पढ़िए →", cta: "साप्ताहिक संकलन" },
  en: { t: "Five essential reads from last week", s: "Five essential pieces from last week, with deeper context", all: "Read the full weekly collection →", cta: "Weekly collection" },
  ur: { t: "گزشتہ ہفتے کی پانچ اہم باتیں", s: "گزشتہ ہفتے کی پانچ اہم تحریریں، گہرے سیاق کے ساتھ", all: "پورا ہفتہ وار مجموعہ پڑھیں ←", cta: "ہفتہ وار مجموعہ" },
};

/* ---------- होमपेज कैंपेन (data/campaign.json): कुछ दिन एक रचना को अलग-अलग अंदाज़ में उभारता है ---------- */
function campaignBand() {
  const f = "data/campaign.json";
  if (!fs.existsSync(f)) return "";
  let C;
  try { C = JSON.parse(fs.readFileSync(f, "utf8")); } catch { return ""; }
  if (!C || C.active === false || !C.days || !C.days.length) return "";
  if (IST_TODAY < C.from || IST_TODAY > C.to) return "";
  const d = C.days.find(x => x.date === IST_TODAY) || C.days[C.days.length - 1];
  const t = d[LG] || d.hi;
  if (!t) return "";
  const u = LG === "hi" ? C.href : "/" + LG + C.href;
  const img = C.img ? `<img class="cp-img" src="${esc(C.img)}" alt="${(LG === "en" ? "Arundhati Roy" : LG === "ur" ? "اروندھتی رائے" : "अरुंधती रॉय")}" loading="lazy" width="1400" height="1539">` : "";
  const arrow = LG === "ur" ? "←" : "→";
  const cta = `<a class="cp-cta" href="${u}">${esc(t.cta)} <span aria-hidden="true">${arrow}</span></a>`;
  if (d.variant === "questions") {
    return `<section class="camp camp-q"><div class="cp-in"><div class="cp-copy"><p class="cp-k">${esc(t.kicker)}</p><h2 class="cp-h">${esc(t.h)}</h2><ol class="cp-qs">${(t.qs || []).map(q => `<li>${esc(q)}</li>`).join("")}</ol>${cta}</div><figure class="cp-portrait">${img}<figcaption>${LG === "en" ? "Arundhati Roy" : LG === "ur" ? "اروندھتی رائے" : "अरुंधती रॉय"}</figcaption></figure></div></section>`;
  }
  if (d.variant === "facts") {
    return `<section class="camp camp-facts"><div class="cp-in"><p class="cp-k">${esc(t.kicker)}</p><h2 class="cp-h">${esc(t.h)}</h2><dl class="cp-facts">${(t.facts || []).map(f => `<div><dt>${esc(f.n)}</dt><dd>${esc(f.l)}</dd></div>`).join("")}</dl>${cta}</div></section>`;
  }
  if (d.variant === "epigraph") {
    return `<section class="camp camp-epi"><div class="cp-in"><p class="cp-k">${esc(t.kicker)}</p><blockquote class="cp-eq">${esc(t.quote)}</blockquote><p class="cp-ea">${esc(t.by)}</p>${cta}</div></section>`;
  }
  if (d.variant === "strip") {
    return `<section class="camp camp-strip"><div class="cp-in"><p class="cp-k">${esc(t.kicker)}</p><h2 class="cp-h">${esc(t.h)}</h2><p class="cp-n">${esc(t.note || "")}</p>${cta}</div></section>`;
  }
  return `<section class="camp camp-poster"><div class="cp-in">${img}<div class="cp-tx"><p class="cp-k">${esc(t.kicker)}</p><h2 class="cp-h">${esc(t.h)}</h2><blockquote class="cp-q">${esc(t.quote)}</blockquote>${cta}</div></div></section>`;
}

function weeklyBand() {
  if (!WEEKLY) return "";
  const items = weeklyItems(); if (!items.length) return "";
  const W = WK[LG] || WK.hi;
  return `<section class="weekly-band" data-date="${WEEKLY.date}"><div class="wk-in"><p class="wk-k">${esc(W.t)}</p><h2 class="wk-h">${esc(dayLabel(WEEKLY.date))}</h2><p class="wk-i">${esc(weeklyIntro())}</p><ol class="wk-list">${items.map((a, i) => `<li><a href="${href(a)}"><span class="wk-n">${i + 1}</span><span class="wk-ht">${esc(a.h)}</span><span class="wk-by">${esc(a.by)}</span></a></li>`).join("")}</ol><a class="wk-more" href="${PRE}/weekly/">${esc(W.all)}</a></div></section>`;
}
function weeklyPage() {
  if (!WEEKLY) return null;
  const items = weeklyItems(); const W = WK[LG] || WK.hi;
  const body = `<section class="wk-page"><p class="wk-k">${esc(W.t)}</p><h1>${esc(dayLabel(WEEKLY.date))}</h1><p class="wk-i">${esc(weeklyIntro())}</p><div class="grid g2">${items.map(card).join("")}</div></section>`;
  return layout({ title: W.t, desc: weeklyIntro(), url: PRE + "/weekly/", body, tab: "home", catOn: "सब", alt: { hi: "/weekly/", en: "/en/weekly/", ur: "/ur/weekly/" } });
}


/* ===== विशेष खंड: TIME100 Next India 2026 की स्त्रियां ===== */
const T100 = fs.existsSync("data/time100.json") ? JSON.parse(fs.readFileSync("data/time100.json", "utf8")) : null;
const T1 = o => (o && (o[LG] || o.hi)) || "";
/* हम देखेंगे: दो ज़ुबानों की पत्रिका का अंक-पट्टा (data/hum-dekhenge.json; आमुख के ठीक नीचे) */
const HDK = fs.existsSync("data/hum-dekhenge.json") ? JSON.parse(fs.readFileSync("data/hum-dekhenge.json", "utf8")) : null;
/* हम देखेंगे: नया अंक आने की तारीख़ (from) से ठीक एक महीना दिखता है, फिर अपने आप हट जाता है (मालिक का आदेश, 23 दिसंबर 2026)।
   नये अंक पर data/hum-dekhenge.json में from, pdf, cover, kicker, meta और strip बदलिए, बस। */
const hdkTak = d => { const t = new Date(d + "T00:00:00Z"), m = t.getUTCMonth(); t.setUTCMonth(m + 1); if (t.getUTCMonth() !== (m + 1) % 12) t.setUTCDate(0); return t.toISOString().slice(0, 10); };
const hdkOn = () => !!(HDK && HDK.active && HDK.from && IST_TODAY >= HDK.from && IST_TODAY < hdkTak(HDK.from));
function humDekhengeBlock() {
  if (!hdkOn()) return "";
  const pick = o => (o && (o[LG] || o.hi)) || "";
  const X = { ...{ hi: { tag: "विशेष", cta: "पूरा अंक पढ़ें (PDF)" }, en: { tag: "Special", cta: "Read the full issue (PDF)" }, ur: { tag: "خصوصی", cta: "پورا شمارہ پڑھیں (PDF)" } }[LG], k: pick(HDK.kicker), meta: pick(HDK.meta) };
  const A = LG === "en" ? "en" : "hi";
  return `<section class="hdkbar" dir="ltr" aria-labelledby="hdk-t">
  <a class="hdkbar-l" href="${HDK.pdf}" target="_blank" rel="noopener">
    <img class="hdkbar-cover" src="${esc(HDK.cover)}" alt="" width="52" height="72" loading="lazy" decoding="async">
    <span class="hdkbar-tx">
      <span class="hdkbar-top"><span class="hdkbar-tag">${esc(X.tag)}</span><span class="hdkbar-k">${esc(X.k)}</span></span>
      <b class="hdkbar-h" id="hdk-t"><span lang="hi">हम देखेंगे</span><span class="hdkbar-en" lang="en">Hum Dekhenge</span></b>
      <span class="hdkbar-dek" lang="${LG}">${esc((HDK.strip && (HDK.strip[LG] || HDK.strip.hi)) || HDK.lede[A])}</span>
    </span>
  </a>
  <a class="hdkbar-r" href="${HDK.pdf}" target="_blank" rel="noopener">
    <span class="hdkbar-meta">${esc(X.meta)}</span>
    <span class="hdkbar-cta">${esc(X.cta)} <i aria-hidden="true">→</i></span>
  </a>
</section>`;
}
const T1MORE = () => LG === "en" ? "All 50 profiles →" : LG === "ur" ? "سب 50 پروفائل ←" : "सभी 50 प्रोफ़ाइल →";
function time100Band() {
  if (!T100 || !T100.women || !T100.women.length) return "";
  const M = T100.meta, faces = T100.women.slice(0, 12);
  return `<section class="t100bar"><a class="t100bar-l" href="${PRE}/time100/"><span class="t100bar-top"><span class="t100bar-tag">${LG === "en" ? "Special" : LG === "ur" ? "خصوصی" : "विशेष"}</span><span class="t100bar-k">${esc(T1(M.kicker).replace(/^[^·]*·\s*/, ""))}</span></span><b class="t100bar-h">${esc(T1(M.title))}</b></a>
  <a class="t100bar-f" href="${PRE}/time100/" aria-label="${T1MORE()}"><span class="t100bar-faces">${faces.map(w => `<img src="${w.img}" alt="" width="68" height="68" loading="lazy">`).join("")}</span><span class="t100bar-more">${T1MORE()}</span></a></section>`;
}
function time100Page() {
  if (!T100) return "";
  const M = T100.meta, W = T100.women, hero = W[0];
  const card = (w, i) => `<article class="t100-p"><span class="t100-no" aria-hidden="true">${String(i).padStart(2, "0")}</span><img src="${w.img}" alt="${esc(T1(w.name))}" width="640" height="960" loading="lazy"><h3>${esc(T1(w.name))}</h3><p class="t100-pr">${esc(T1(w.role))}</p><p class="t100-pt">${esc(T1(w.text))}</p><p class="t100-pc">${esc(T1(w.credit))}</p></article>`;
  const body = `<section class="t100-page"><p class="t100-k">${esc(T1(M.kicker))}</p><h1>${esc(T1(M.title))}</h1><p class="t100-dek">${esc(T1(M.dek))}</p>
  <div class="t100-lead"><figure><span class="t100-no" aria-hidden="true">01</span><img src="${hero.img}" alt="${esc(T1(hero.name))}" width="640" height="960"><figcaption><span class="t100-cr">${esc(T1(hero.credit))}</span></figcaption></figure><div class="t100-lt"><h2>${esc(T1(hero.name))}</h2><p class="t100-pr">${esc(T1(hero.role))}</p><p class="t100-pt">${esc(T1(hero.text))}</p></div></div>
  <div class="t100-all">${W.slice(1).map((w, i) => card(w, i + 2)).join("")}</div>
  <p class="t100-note">${esc(T1(M.source))} · ${esc(T1(M.note))}</p></section>`;
  return layout({ title: T1(M.title), desc: T1(M.dek), url: PRE + "/time100/", body, tab: "home", catOn: "सब", image: hero.img, published: "2026-11-20", alt: { hi: "/time100/", en: "/en/time100/", ur: "/ur/time100/" } });
}

/* ज़मीन के मोर्चे (sec "jan"): देश भर के जनपक्षीय और मानवाधिकार आंदोलनों की रोज़ की ख़बरें, "मोर्चा-पट्टी" के ढंग में */

function homePage() {
  const by = k => today.items.filter(a => a.sec === k);
  const M = morchaSet(days, today.date), vis = by("amukh").filter(a => a.visesh), amukh = by("amukh").filter(a => !a.visesh)[0];
  const L = M ? M.lead : amukh || today.items.find(a => a.sec !== "sahitya");
  const vichar = M && amukh ? [amukh, ...by("vichar")] : by("vichar"), khabar = by("khabar"), lits = by("sahitya"), rajaji = by("rajaji"), jan = by("jan");
  
  /* गांव-जवार: PARI, ख़बर लहरिया और अन्य ग्रामीण पत्रकारिता (sec "pari") */
  const pari = today.items.filter(a => isRuralReport(a));
  
  const vid = today.items.find(a => a.sec === "video");
  const head = k => `<div class="sechead sec-${k}"><h3>${T.sec[k][0]}</h3><p>${T.sec[k][1]}</p></div>`;
  const kRow = a => `<article><a href="${href(a)}"><p class="kicker">${cn(a.cat)} · ${esc(a.pub)}</p><h4>${esc(a.h)}</h4><p class="dek">${esc(a.dek)}</p></a><p class="src">${esc(a.by)} · ${esc(a.date)} · ${saveBtn(a)}</p></article>`;
  const NT = fs.existsSync("data/notice.json") ? JSON.parse(fs.readFileSync("data/notice.json", "utf8")) : null;
  const notice = NT && NT.date === IST_TODAY && NT[LG] ? `<aside class="notice" data-date="${NT.date}"><span class="nt-k">${LG === "en" ? "A note" : LG === "ur" ? "ایک گزارش" : "एक गुज़ारिश"}</span><p>${esc(NT[LG])}</p></aside>` : "";
  /* रोज़ के कमरे src/ghar.js बनाता है। कभी-कभार वाली पट्टियां दो जगह बैठती हैं: upar (आमुख से पहले) और khaas (उस पहर के ख़ास कमरे के बाद)। */
  const upar = `${notice}<div class="lastread" id="lastread" hidden></div>${NI.ribbon(LG)}${PS.front(LG)}${PS.toonWall(LG)}${NI.band(LG)}${VH.lead(LG)}${campaignBand()}`;
  const khaas = `${M ? `<section class="special"><div class="morcha-rib"><span class="mr-tag">${T.special}</span><b>${T.sec.morcha[0]}</b>${LIVE_ON ? `<a class="mr-wall" href="/live/">${T.liveWall}</a>` : (LIVE_ARCHIVE ? `<a class="mr-wall" href="${PRE}/live/">${(LA[LG] || LA.hi).k} →</a>` : "")}</div>${liveTeaser()}${morchaBand(M)}</section>` : liveTeaser()}${humDekhengeBlock()}${VOICES(LG, today, PRE)}
  ${rajaji.length ? `<section class="rajaji">${head("rajaji")}${rajaji[0].photo ? `<article class="rj-lead"><a href="${href(rajaji[0])}">${art(rajaji[0])}<div class="in"><p class="kicker">${esc(rajaji[0].pub)} · ${esc(rajaji[0].date)}</p><h3>${esc(rajaji[0].h)}</h3><p class="dek">${esc(rajaji[0].dek)}</p></div></a></article>` : ""}<div class="clist">${(rajaji[0].photo ? rajaji.slice(1) : rajaji).map(kRow).join("")}</div></section>` : ""}
  ${VH.bandItem(LG) ? "" : weeklyBand()}
  ${vis.length ? `<section class="visesh-band"><div class="sechead sec-visesh"><h3>${LG === "en" ? "Special feature" : LG === "ur" ? "خصوصی تحریر" : "विशेष आलेख"}</h3><p>${LG === "en" ? "One piece worth a pause" : LG === "ur" ? "ایک تحریر جو ٹھہر کر پڑھنے کی ہے" : "एक टिप्पणी, जो ठहरकर पढ़ने लायक़ है"}</p></div>${vis.map(a => `<article class="visesh"><a href="${href(a)}">${art(a)}<div class="in"><p class="kicker">${cn(a.cat)} · ${esc(a.by)}</p><h3>${esc(a.h)}</h3><p class="dek">${esc(a.dek)}</p><span class="vmore">${LG === "en" ? "Read the piece →" : LG === "ur" ? "پوری تحریر پڑھیں ←" : "पूरा आलेख पढ़ें →"}</span></div></a></article>`).join("")}</section>` : ""}`;
  const ghar = { AK, LG, PRE, T, esc, href, imgSrc, art, credit, saveBtn, splitHead, readMin, listenMin, dayLabel, dayNo, ytThumb, today, L, kick: M ? T.sec.morcha[0] : T.sec.amukh[0],
    HS, VH, khabar, jan, vichar, pari, vid, lits, toon: PS.frontOn ? null : toonRoom(), mohalla: ML.on ? ML.URL : "", upar, khaas, ghatak: RG.front(LG), patti: RG.patti(LG), lekha: LK.front(LG), kashi: KS.front(HS, LG, today.date), kahani: KH.front(LG), ghalib: GB.front(LG), pattiyan: PT.room(LG), connect: connect() };
  return layout({ title: "", desc: T.homeDesc(dayLabel(today.date), today.items.length), url: PRE + "/", body: GH.rooms(ghar), ghar, extraHead: (AK.on(L) ? AK.head() : "") + (ghar.pattiyan ? PT.head : "") + (ghar.ghatak || ghar.patti ? RG.head : "") + (ghar.lekha ? LK.head : "") + (ghar.kashi ? KS.head() : "") + (ghar.kahani ? KH.head : "") + (ghar.ghalib ? GB.head : ""), tab: "home", catOn: "सब", alt: { hi: "/", en: "/en/", ur: "/ur/" } });
}

const isVid = a => !!(a.yt || a.ia);
const ytThumb = a => a.poster || (a.ia ? `https://archive.org/services/img/${a.ia}` : `https://i.ytimg.com/vi/${a.yt}/hqdefault.jpg`);
const vidOpen = a => a.ia ? `https://archive.org/details/${a.ia}` : `https://www.youtube.com/watch?v=${a.yt}`;
const videoBand = a => `<section class="ytband"><div class="sechead"><h3>${T.sec.video[0]}</h3><p>${T.sec.video[1]}</p></div>
  <a class="ytcard" href="${href(a)}"><span class="ytthumb"><img src="${ytThumb(a)}" alt="" loading="lazy" width="480" height="360"><span class="play" aria-hidden="true"></span>${a.dur ? `<span class="dur">${esc(a.dur)}</span>` : ""}</span>
  <span class="yttext"><span class="kicker">${cn(a.cat)} · ${esc(a.by)}</span><span class="yth">${esc(a.h)}</span><span class="dek">${esc(a.dek)}</span><span class="ytmore">${T.watchRead}</span></span></a></section>`;
const ytEmbed = a => `<figure class="ytembed"><button class="ytlite" type="button" ${a.ia ? `data-ia="${esc(a.ia)}"` : `data-yt="${esc(a.yt)}"`} aria-label="${T.watch}: ${esc(a.h)}"><img src="${ytThumb(a)}" alt="" loading="lazy"><span class="play" aria-hidden="true"></span></button><figcaption class="cap">${esc(a.by)} · ${esc(a.pub)}${a.dur ? " · " + esc(a.dur) : ""} · <a href="${esc(vidOpen(a))}" target="_blank" rel="noopener">${a.ia ? T.ytOpen.replace("YouTube", "Internet Archive") : T.ytOpen}</a></figcaption></figure>`;
function catPage(c) {
  const list = all.filter(a => a.cat === c);
  let body;
  if (!list.length) body = `<p class="empty">${T.catEmpty(cn(c))}</p>`;
  else { const [L, ...rest] = list; body = hero(L, T.latest) + (rest.length ? `<section class="grid">${rest.map(card).join("")}</section>` : ""); }
  const u = l => `${l === "hi" ? "" : "/" + l}/shreni/${SLUG[c]}/`;
  return layout({ title: cn(c), desc: T.catDesc(cn(c)), url: u(LG), body, catOn: c, alt: { hi: u("hi"), en: u("en"), ur: u("ur") } });
}
/* कड़ी वहीं जाए जहां पन्ना है, बिना पते वाली श्रेणी पर /shreni/undefined/ न बने */
const catKicker = c => catSlug(c) ? `<a href="${catURL(c)}">${cn(c)}</a>` : cn(c);
const shareBlock = a => { const u = encodeURIComponent(SITE + href(a)), t = encodeURIComponent(a.h);
  return `<div class="share" data-url="${SITE}${href(a)}" data-title="${esc(a.h)}"><span class="share-l">${T.share}</span>
    <button class="sh sh-native" type="button" hidden>${T.shareNative}</button>
    <a class="sh" href="https://wa.me/?text=${t}%0A${u}" target="_blank" rel="noopener">WhatsApp</a>
    <a class="sh" href="https://t.me/share/url?url=${u}&text=${t}" target="_blank" rel="noopener">Telegram</a>
    <a class="sh" href="https://twitter.com/intent/tweet?text=${t}&url=${u}" target="_blank" rel="noopener">X</a>
    <a class="sh" href="https://www.facebook.com/sharer/sharer.php?u=${u}" target="_blank" rel="noopener">Facebook</a>
    <a class="sh" href="https://www.linkedin.com/sharing/share-offsite/?url=${u}" target="_blank" rel="noopener">LinkedIn</a>
    <button class="sh sh-copy" type="button">${T.copy}</button></div>`; };
/* चौपाल: हर लेख के नीचे पाठकों की राय (src/charcha.js, functions/api/charcha.js) */
const CHARCHA = require("./src/charcha.js");
const charcha = (thread, prompt = "") => CHARCHA({ thread, lg: LG, prompt, v: AV });
/* लंबे साहित्यिक लेख: heads [[N, "उपशीर्षक"]] N-वें अनुच्छेद के ऊपर, verse [[N, "पंक्ति\\nपंक्ति"]] उसके नीचे (N शून्य से)।
   body सादा रहता है, ताकि खोज, आवाज़ और ई-पेपर में कोई निशान न दिखे। */
const bodyHtml = a => { const at = k => new Map(a[k] || []), H = at("heads"), V = at("verse");
  return a.body.map((p, i) => `${H.has(i) ? `<h2 class="b-head">${esc(H.get(i))}</h2>` : ""}<p>${esc(p)}</p>${V.has(i) ? `<blockquote class="b-verse">${esc(V.get(i)).replace(/\n/g, "<br>")}</blockquote>` : ""}`).join(""); };
/* फ़ुर्सत का कोना: खेलों का छोटा विज्ञापन, जांच हमेशा हिंदी वाली मूल रचना पर (src/fursat.js) */
const { fursat } = require("./src/fursat.js");
const HI_BY_ID = new Map(DAYS_HI.flatMap(d => d.items.map(x => [x.id, x])));
function articlePage(a) {
  const others = all.filter(x => x.id !== a.id && x.cat === a.cat).concat(today.items.filter(x => x.id !== a.id && x.cat !== a.cat)).slice(0, 6);
  const data = { id: a.id, h: a.h, dek: a.dek, body: a.body };
  const ogImage = fs.existsSync(path.join("public", "og", a.id + ".png")) ? `/og/${a.id}.png` : "/og.png";
  const ld = { "@context": "https://schema.org", "@type": "NewsArticle", headline: a.h, description: a.dek, image: [SITE + ogImage], datePublished: a.day + "T06:00:00+05:30", inLanguage: LG, mainEntityOfPage: SITE + href(a), author: { "@type": "Organization", name: BRAND[LG], url: SITE + PRE + "/" }, publisher: { "@type": "Organization", name: BRAND[LG], url: SITE + "/", logo: { "@type": "ImageObject", url: SITE + "/icons/icon-512.png" } }, isBasedOn: a.url };
  const body = `<article class="read">
    <a class="back" href="${PRE}/">${T.back}</a>
    <p class="kicker" style="margin-top:22px">${catKicker(a.cat)}</p>
    <h1>${esc(a.h)}</h1><p class="dek">${esc(a.dek)}</p>${isVid(a) ? `<p class="ytnote">${T.ytNote}</p>` : ""}
    <div class="meta"><span>${T.orig}: <b>${esc(a.by)}</b>, ${esc(a.pub)}, ${esc(a.date)}</span>
      <span class="tools"><button class="ctl" id="listen">${T.listenBtn(listenMin(a))}</button>${saveBtn(a)}</span></div>
    ${shareBlock(a)}
    <figure class="figure" style="margin-inline:0">${art(a, "", a.roop && a.shabd || "")}<figcaption class="cap">${T.collage}${a.photo && a.photo.kind !== "collage" ? " · " + credit(a) : ""}</figcaption></figure>
    ${a.intro && a.intro.length ? `<div class="body intro">${a.intro.map(p => `<p>${esc(p)}</p>`).join("")}</div>` : ""}<div class="body">${bodyHtml(a)}</div>
    <aside class="box"><h5>${T.nazar}</h5>${a.nazar.map(p => `<p>${esc(p)}</p>`).join("")}</aside>
    ${AK.panna(a, LG, esc, PRE, CHANNELS.telegram)}
    <aside class="sawal"><small>${T.think}</small><p>${esc(a.sawal)}</p></aside>
    ${isVid(a) ? `<h5 class="ythead">${T.watch}</h5>${ytEmbed(a)}` : ""}
    <aside class="box ref"><h5>${T.ref}</h5><dl>${a.ref.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl></aside>
    ${a.srot ? `<aside class="box ref"><h5>${{ hi: "स्रोत", en: "Sources", ur: "ماخذ" }[LG]}</h5>${a.srot.map(([t, u]) => `<p><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></p>`).join("")}</aside>` : ""}
    ${isVid(a) || a.visesh || a.srot ? "" : `<a class="cta" href="${esc(a.url)}" target="_blank" rel="noopener"><strong>${T.cta}</strong><span>${esc(T.ctaSub(a.pub, a.lang))}</span></a>`}
    ${a.visesh || a.srot ? "" : `<p class="fine">${esc(T.fine(a.pub))}</p>`}
    ${shareBlock(a)}
    ${supportEnd()}
    ${charcha("lekh:" + a.id, a.sawal || "")}
    ${fursat({ ...(HI_BY_ID.get(a.id) || a), day: a.day }, LG)}
    <div class="more"><h6>${T.next}</h6>${others.map(o => `<a href="${href(o)}">${esc(o.h)}</a>`).join("")}</div>
  </article>
  <script type="application/json" id="article-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`;
  const alt = Object.fromEntries(LANGS.filter(l => HAS[l].has(a.id)).map(l => [l, hrefL(a, l)]));
  return layout({ title: a.h, desc: a.dek, url: href(a), body, catOn: a.cat, published: a.day, alt, image: ogImage, extraHead: AK.hai(a) ? AK.head() : "" });
}
const LA = {
  hi: { k: "आंदोलन का संग्रह", t: "दिल्ली में SIR के ख़िलाफ़ चले मूवमेंट का लाइव आर्काइव", s: "घंटे-दर-घंटे दर्ज हुई दीवारें: ख़बरें, वीडियो, पोस्ट और रीलें, जैसे उस दिन आयीं। तारीख़ पर क्लिक करके उस दिन की दीवार खोलिए।", open: "दीवार खोलिए →", empty: "अभी कोई दीवार नहीं।", liveNow: "आज की दीवार →" },
  en: { k: "Movement archive", t: "Live archive: the movement against the SIR in Delhi", s: "The walls as they were written, hour by hour: news, video, posts and reels. Open a date to read that day's wall.", open: "Open the wall →", empty: "No walls yet.", liveNow: "Today's wall →" },
  ur: { k: "تحریک کا آرکائیو", t: "دہلی میں ایس آئی آر کے خلاف تحریک کا لائیو آرکائیو", s: "گھنٹہ بہ گھنٹہ لکھی گئی دیواریں: خبریں، ویڈیو، پوسٹیں اور ریلیں۔ تاریخ پر کلک کر کے اس دن کی دیوار کھولیے۔", open: "دیوار کھولیے ←", empty: "ابھی کوئی دیوار نہیں۔", liveNow: "آج کی دیوار ←" },
};
function liveArchivePage() {
  const A = LA[LG] || LA.hi;
  const days_ = LIVE_DAYS;
  const body = `<section class="page2 lv-arch"><p class="lv-ak">${A.k}</p><h2>${A.t}</h2><p style="color:var(--ink-2);max-width:70ch">${A.s}</p>
    ${LIVE_ON ? `<p><a class="lv-open" href="/live/">${A.liveNow}</a></p>` : ""}
    <div class="lv-days">${days_.length ? days_.map(d => `<a class="lv-day" href="${PRE}/live/${d.date}/"><b>${dayLabel(d.date)}</b><span>${(d.items || []).length} ${LG === "en" ? "updates" : LG === "ur" ? "اپ ڈیٹ" : "अपडेट"}</span><i>${A.open}</i></a>`).join("") : `<p>${A.empty}</p>`}</div></section>`;
  return layout({ title: A.t, desc: A.s, url: PRE + "/live/", body, tab: "purane", catOn: "सब", alt: { hi: "/live/", en: "/en/live/", ur: "/ur/live/" } });
}

function archivePage() {
  /* आर्काइव की "विशेष" शेल्फ़: लंबी प्रस्तुतियां यहां भी मिलें, सिर्फ़ मुखपृष्ठ के भरोसे न रहें */
  const AR = { hi: "विशेष", en: "Special features", ur: "خصوصی تحریریں" }[LG];
  const vhRows = VH.ALL.map(w => {
    const t = LG === "hi" ? w : (w[LG] || {});
    const h = t.h || w.h, by = t.by || w.by || "", src = t.src || w.src || "";
    const meta = [by, src, dayLabel(w.date)].filter(Boolean).join(" · ");
    return `<div class="arow" data-cat="विशेष"><span class="k">${AR}</span><a href="${PRE}/vishesh/${w.id}/"><h4>${esc(h)}</h4><span class="src" style="display:block;margin-top:4px">${esc(meta)}</span></a></div>`;
  }).join("");
  const rpRows = RP.ALL.map(w => `<div class="arow" data-cat="विशेष"><span class="k">${AR}</span><a href="${RP.url(w, LG)}"><h4>${esc(RP.shirshak(w, LG))}</h4><span class="src" style="display:block;margin-top:4px">${esc([RP.v(w.series, LG), dayLabel(w.date)].join(" · "))}</span></a></div>`).join("");
  const lkRows = LK.ALL.map(w => `<div class="arow" data-cat="विशेष"><span class="k">${AR}</span><a href="${LK.url(w, LG)}"><h4>${esc(w.h[LG])}</h4><span class="src" style="display:block;margin-top:4px">${esc(dayLabel(w.date))}</span></a></div>`).join("");
  const gbRow = GB.on ? `<div class="arow" data-cat="विशेष"><span class="k">${AR}</span><a href="${GB.url(LG)}"><h4>${esc(GB.sheershak(LG))}</h4><span class="src" style="display:block;margin-top:4px">${esc([GB.naam(LG), dayLabel(GB.D.date)].join(" · "))}</span></a></div>` : "";
  const khRow = KH.on ? `<div class="arow" data-cat="साहित्य"><span class="k">${AR}</span><a href="${KH.url(LG)}"><h4>${esc(KH.D[LG].h)}</h4><span class="src" style="display:block;margin-top:4px">${esc([KH.naam(LG), dayLabel(KH.D.date)].join(" · "))}</span></a></div>` : "";
  const rgRow = RG.on ? `<div class="arow" data-cat="विशेष"><span class="k">${AR}</span><a href="${RG.url(LG)}"><h4>${esc(RG.pana(LG).naam)}: ${esc(RG.pana(LG).h)}</h4><span class="src" style="display:block;margin-top:4px">${esc([RG.JN[LG], dayLabel(RG.D.date)].join(" · "))}</span></a></div>` : "";
  const VJL = { hi: "विज्ञप्ति", en: "Press releases", ur: "اعلانات" }[LG];
  const vjRows = (VJ.ALL || []).map(w => {
    const h = (w.h && (w.h[LG] || w.h.hi)) || w.id;
    const dl = (w.dateLabel && (w.dateLabel[LG] || w.dateLabel.hi)) || dayLabel(w.date);
    const by = (w.by && (w.by[LG] || w.by.hi)) || "";
    return `<div class="arow" data-cat="विज्ञप्ति"><span class="k">${VJL}</span><a href="${PRE}/vijnipti/${w.id}/"><h4>${esc(h)}</h4><span class="src" style="display:block;margin-top:4px">${esc([by, dl].filter(Boolean).join(" · "))}</span></a></div>`;
  }).join("");
  const body = `<section class="page2"><h2>${T.archive}</h2><p style="color:var(--ink-2);margin:0">${T.archIntro}</p>
    <div class="sub" style="margin-top:20px"><input class="search" id="aq" type="search" placeholder="${T.archSearch}" aria-label="${T.archSearch}"></div>
    <div class="chips">${["सब", ...CATS].map(c => `<button class="chip" data-ac="${c}" aria-pressed="${c === "सब"}">${c === "सब" ? T.all : cn(c)}</button>`).join("")}</div>
    <p class="src" id="acount"></p>
    ${vhRows || rpRows || gbRow || khRow || rgRow || lkRows ? `<div class="aday" id="vishesh-arch"><h4>${AR}</h4>${gbRow}${lkRows}${khRow}${rgRow}${rpRows}${vhRows}</div>` : ""}
    ${vjRows ? `<div class="aday" id="vijnipti-arch"><h4>${VJL}</h4>${vjRows}</div>` : ""}
    ${days.map(d => `<div class="aday"><h4>${dayLabel(d.date)} · ${T.count(d.items.length)}</h4>${d.items.map(a => `<div class="arow" data-cat="${a.cat}"><span class="k">${cn(a.cat)}</span><a href="${href(a)}"><h4>${esc(a.h)}</h4><span class="src" style="display:block;margin-top:4px">${esc(a.by)} · ${esc(a.pub)} · ${esc(a.date)}</span></a></div>`).join("")}</div>`).join("")}
    ${LIVE_ARCHIVE ? `<div class="lv-note"><p class="lv-ak">${(LA[LG] || LA.hi).k}</p><a href="${PRE}/live/">${esc((LA[LG] || LA.hi).t)} →</a></div>` : ""}
  </section>`;
  return layout({ title: T.archive, desc: T.archDesc, url: PRE + "/purane/", body, tab: "purane", alt: { hi: "/purane/", en: "/en/purane/", ur: "/ur/purane/" } });
}
const JN = {
  hi: { k: "न्योता", h: "हर सुबह, ज़रूरी ख़बरों तक एक पगडंडी", lede: "देशकाल दुनिया भर के अख़बारों, पत्रिकाओं और स्वतंत्र मंचों से रोज़ की सबसे ज़रूरी टिप्पणियां चुनता है और उनका सार आसान हिंदी में लिखता है। अवाम की नज़र से: अल्पसंख्यक, दलित, आदिवासी, औरतें, मेहनतकश। हर सार के आख़िर में मूल लेख का लिंक। कोई विज्ञापन नहीं, कोई शुल्क नहीं।", aria: "ईमेल", btn: "हर सुबह ईमेल पर पाएं", small: "जब चाहें, हर ईमेल के नीचे एक क्लिक से हट सकते हैं।", nijta: "निजता नीति", today: "आज के अंक से", full: "पूरा अंक पढ़ें", title: "देशकाल से जुड़िए", desc: "हर सुबह 6 बजे ज़रूरी टिप्पणियों का सार, आसान हिंदी में, सीधे आपके ईमेल पर।" },
  en: { k: "Invitation", h: "Every morning, a footpath to the news that matters", lede: "Every day Deshkaal picks the most important commentary from newspapers, magazines and independent platforms around the world and writes a summary in plain language. Through the eyes of the people: minorities, Dalits, Adivasis, women, working people. A link to the original at the end of every summary. No advertisements, no fee.", aria: "Email", btn: "Get it by email every morning", small: "You can unsubscribe any time with one click at the bottom of every email.", nijta: "Privacy policy", today: "From today's issue", full: "Read the full issue", title: "Join Deshkaal", desc: "A summary of the important commentary every morning at 6, in plain language, straight to your email." },
  ur: { k: "دعوت", h: "ہر صبح، اہم خبروں تک ایک پگڈنڈی", lede: "دیشکال دنیا بھر کے اخباروں، رسالوں اور آزاد پلیٹ فارموں سے روز کے سب سے اہم تبصرے چنتا ہے اور ان کا خلاصہ آسان زبان میں لکھتا ہے۔ عوام کی نظر سے: اقلیتیں، دلت، آدی واسی، عورتیں، محنت کش۔ ہر خلاصے کے آخر میں اصل مضمون کا لنک۔ کوئی اشتہار نہیں، کوئی فیس نہیں۔", aria: "ای میل", btn: "ہر صبح ای میل پر پائیں", small: "جب چاہیں، ہر ای میل کے نیچے ایک کلک سے ہٹ سکتے ہیں۔", nijta: "پرائیویسی پالیسی", today: "آج کے شمارے سے", full: "پورا شمارہ پڑھیں", title: "دیشکال سے جڑیے", desc: "ہر صبح 6 بجے اہم تبصروں کا خلاصہ، آسان زبان میں، سیدھے آپ کے ای میل پر۔" }
};
function joinPage() {
  const J = JN[LG], news = today.items.filter(a => a.cat !== "साहित्य").slice(0, 3);
  const body = `<section class="page2 join">
  <p class="kicker">${J.k}</p>
  <h2>${J.h}</h2>
  <p class="lede">${J.lede}</p>
  <form class="sub big" id="subf" data-source="nyota"><input id="email" type="email" required placeholder="aapka@email.com" aria-label="${J.aria}"><button class="btn">${J.btn}</button></form>
  <p class="note" id="subnote"></p>
  <p class="small">${J.small} <a href="${PRE}/nijta/">${J.nijta}</a></p>
  <div class="act chans">${chanBtn("whatsapp","WhatsApp")}${chanBtn("telegram","Telegram")}</div>
  <h4>${J.today}</h4>
  <ul class="joinlist">${news.map(a => `<li><a href="${href(a)}"><b>${esc(a.h)}</b><span>${esc(a.dek)}</span></a></li>`).join("")}</ul>
  <p><a class="btn ghost" href="${PRE}/">${J.full}</a></p>
</section>`;
  return layout({ title: J.title, desc: J.desc, url: PRE + "/judiye/", body, alt: languageURLs("/judiye/") });
}
function minePage() {
  return layout({ title: T.mine, desc: T.mineDesc, url: PRE + "/mera/", body: `<section class="page2" id="mine" data-cats='${JSON.stringify(CATS)}' data-catn='${JSON.stringify(CATS.map(cn))}'></section>`, tab: "mera", alt: languageURLs("/mera/"), noindex: true });
}
function mdPage(file, title, desc, url, h2) {
  const lf = LG === "hi" ? file : file.replace(".md", "." + LG + ".md");
  const md = fs.readFileSync(fs.existsSync(lf) ? lf : file, "utf8");
  const html = md.split(/\n\n+/).map(b => {
    if (b.startsWith("# ")) return "";
    if (b.startsWith("## ")) return `<h4>${esc(b.slice(3))}</h4>`;
    if (/^- /m.test(b)) return `<ul>${b.split("\n").filter(l => l.startsWith("- ")).map(l => `<li>${esc(l.slice(2))}</li>`).join("")}</ul>`;
    return `<p>${esc(b)}</p>`;
  }).join("");
  const available = LANGS.filter(l => l === "hi" || fs.existsSync(file.replace(".md", "." + l + ".md")));
  return layout({ title, desc, url: PRE + url, body: `<section class="page2 policy"><h2>${h2}</h2>${html}</section>`, alt: languageURLs(url, available), noindex: !available.includes(LG) });
}
const HS = require("./src/hamsafar.js")({ layout: (...a) => layout(...a), charcha: (t, q, l) => CHARCHA({ thread: t, lg: l, prompt: q, v: AV }), esc, dayLabel: d => dayLabel(d), SITE, LATEST: IST_TODAY, KS: (...a) => KS.page(...a) });
/* काशीनाथ सिंह के नब्बे बरस: 1 जनवरी 2027 के होमपेज पर अपना ब्लॉक, और संस्मरण का अपना पन्ना */
const KS = require("./src/kashi.js")({ layout: (...a) => layout(...a), charcha: (t, q, l) => CHARCHA({ thread: t, lg: l, prompt: q, v: AV }), esc, SITE, supportEnd });
/* विशेष भी अंक के साथ ही छपता है, कार्टूनों की तरह: रात में अगली तारीख़ की फ़ाइल
   जुड़ जाए तो भी वह अंतिम अंक के बनने तक साइट पर नहीं आती (मालिक का निर्देश, 18 नवंबर 2026)। */
const VH = require("./src/vishesh.js")({ layout: (...a) => layout(...a), charcha: (t, q, l) => CHARCHA({ thread: t, lg: l, prompt: q, v: AV }), esc, dayLabel: d => dayLabel(d), SITE, LATEST: LATEST_DAY, supportEnd });
/* "एक रिपोर्टर, एक साल" के अपने पन्ने: /rapat/<slug>/ */
const RP = require("./src/rapat.js")({ layout: (...a) => layout(...a), esc, SITE, LATEST: LATEST_DAY });
/* साल का बहीखाता: 31 दिसंबर 2026 के होमपेज पर, और अपना पन्ना /bahikhata-2026/ */
const LK = require("./src/lekha.js")({ layout: (...a) => layout(...a), esc, SITE, LATEST: LATEST_DAY });
/* ऋत्विक घटक से आमने-सामने: 30 दिसंबर 2026 के होमपेज पर आमुख से ऊपर, और अपना पन्ना /ritwik-ghatak/ */
const RG = require("./src/ghatak.js")({ layout: (...a) => layout(...a), charcha: (t, q, l) => CHARCHA({ thread: t, lg: l, prompt: q, v: AV }), esc, SITE, LATEST: LATEST_DAY, supportEnd });
/* ज्योति शोभा की कहानी "खेला": 1 जनवरी 2027 के होमपेज पर, और अपना पन्ना /khela/ */
const KH = require("./src/kahani.js")({ layout: (...a) => layout(...a), charcha: (t, q, l) => CHARCHA({ thread: t, lg: l, prompt: q, v: AV }), esc, SITE, LATEST: LATEST_DAY, supportEnd });
/* होमपेज के सबसे नीचे तीन छोटी पट्टियां, 2 जनवरी 2027 से */
const PT = require("./src/pattiyan.js")({ KS, KH, RG, HS, LATEST: LATEST_DAY });
/* ग़ालिब की कविता (शुभ चक्रवर्ती): 2 जनवरी 2027 के होमपेज पर सबसे ऊपर, और अपना पन्ना /ghalib/ */
const GB = require("./src/ghalib.js")({ layout: (...a) => layout(...a), charcha: (t, q, l) => CHARCHA({ thread: t, lg: l, prompt: q, v: AV }), esc, SITE, LATEST: LATEST_DAY, supportEnd });
const NI = require("./src/newissue.js")({ esc, IST_TODAY });
const AK = require("./src/amukh-khaas.js"); // आमुख की ख़ास प्रस्तुतियां (`roop`)
const GH = require("./src/ghar.js"); // होमपेज "चार पहर"
const ML = require("./src/mohalla.js")({ esc, IST_TODAY });
const VJ = require("./src/vijnipti.js")({ layout: (...a) => layout(...a), charcha: (t, q, l) => CHARCHA({ thread: t, lg: l, prompt: q, v: AV }), esc, dayLabel: d => dayLabel(d), SITE, LATEST: IST_TODAY, supportEnd });
const VOICES = require("./src/voices.js")({ esc, href });
const PG = {
  hi: { pol: ["संपादकीय नीति", "देशकाल किन टिप्पणियों को चुनता है और क्यों।", "हमारी संपादकीय नीति"], pri: ["निजता नीति", "देशकाल आपकी कौन सी जानकारी रखता है, कहां और कैसे हटवाएं।", "निजता नीति"] },
  en: { pol: ["Editorial policy", "What commentary Deshkaal chooses, and why.", "Our editorial policy"], pri: ["Privacy policy", "What information Deshkaal keeps, where, and how to have it removed.", "Privacy policy"] },
  ur: { pol: ["ادارتی پالیسی", "دیشکال کن تبصروں کو چنتا ہے اور کیوں۔", "ہماری ادارتی پالیسی"], pri: ["پرائیویسی پالیسی", "دیشکال آپ کی کون سی معلومات رکھتا ہے، کہاں، اور کیسے ہٹوائیں۔", "پرائیویسی پالیسی"] }
};
const policyPage = () => mdPage("EDITORIAL.md", ...PG[LG].pol.slice(0, 2), "/niti/", PG[LG].pol[2]);
const privacyPage = () => mdPage("PRIVACY.md", ...PG[LG].pri.slice(0, 2), "/nijta/", PG[LG].pri[2]);
function feed() {
  const items = all.slice(0, 40).map(a => `<item><title>${esc(a.h)}</title><link>${SITE}${href(a)}</link><guid>${SITE}${href(a)}</guid><pubDate>${new Date(a.day + "T01:30:00Z").toUTCString()}</pubDate><category>${esc(a.cat)}</category><description>${esc(a.dek)}</description></item>`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>देशकाल</title><link>${SITE}/</link><description>${esc(TAGLINE)}</description><language>hi</language>${items}</channel></rss>`;
}

/* ---------- आज का अख़बार ---------- */
function akhbarPage(day, issueNo, allDays) {
  const items = day.items, by = k => items.filter(a => a.sec === k);
  const M = morchaSet([day], day.date), amukh = by("amukh")[0];
  const L = M ? M.lead : amukh || items.find(a => a.sec !== "sahitya"), vichar = M && amukh ? [amukh, ...by("vichar")] : by("vichar"), khabar = by("khabar"), lits = by("sahitya"), vid = by("video")[0];
  const pari = items.filter(a => isRuralReport(a));
  const date = dayLabel(day.date), url = `/akhbar/${day.date}/`, wd = date.split(",")[0], dt = date.split(", ")[1] || date;
  const pdf = fs.existsSync(path.join("public", "akhbar", day.date + ".pdf")) ? `/akhbar/${day.date}.pdf` : "";
  const P = (arr) => (arr || []).map(p => `<p>${esc(p)}</p>`).join("");
  const more = a => `${a.nazar && a.nazar.length && a.sec !== "sahitya" ? `<div class="np-nz"><b>देशकाल की नज़र</b>${a.nazar.map(p => `<p>${esc(p)}</p>`).join("")}</div>` : ""}<a class="np-more" href="${esc(a.url || href(a))}">मूल लेख: ${esc(a.pub || "")} →</a>`;
  const img = a => a && a.photo ? `<img class="${["painting", "collage"].includes(a.photo.kind) ? "paint" : "photo"}" src="${esc(imgSrc(a))}" alt="" loading="lazy">` : "";
  const cap = a => a && a.photo ? `<span class="np-cap">${a.photo.note ? esc(a.photo.note) + " · " : ""}${esc(a.photo.credit)}</span>` : "";
  const by1 = a => `<p class="np-by"><b>${esc(a.by)}</b> · ${esc(a.pub)}</p>`;
  const tile = a => `<span class="np-tile" aria-hidden="true">${esc([...(a.by || "?").trim()][0])}</span>`;
  const run = (n, t) => `<header class="np-run"><a class="np-run-m" href="/">देशकाल</a><h2>${t}</h2><span>${dt} · पन्ना ${n}</span></header>`;
  const folio = (n, t) => `<footer class="np-folio"><span>${t}</span><span>deshkaal.xyz · ज़रूरी ख़बरों तक जाती एक पगडंडी</span><span>${n}</span></footer>`;
  const [h1, h2] = splitHead(L.h);
  const toon = toonFor(day.date);
  const pgM = M && M.six.length ? 2 : 0, pgEd = pgM ? 3 : 2, pgNews = pgEd + 1;
  const promos = [toon && [pgEd, artistCfg(toon).hi, { toon: 1, h: toon.artist + " का कार्टून", img: toon.img, href: "#p" + pgEd }], vichar[0] && [pgEd, "नुक़्ता-ए-नज़र", vichar[0]], (pari[0] || khabar[0]) && [pgNews, pari[0] ? "गांव-जवार" : "कल का कच्चा चिट्ठा", pari[0] || khabar[0]], vid && [pgNews, "रोशनदान", vid], lits[0] && [pgNews + 1, "सुख़न-सराय", lits[0]]].filter(Boolean).slice(0, 3);
  const pages = [];
  const mail = "mailto:sampark@deshkaal.xyz?subject=" + encodeURIComponent("देशकाल में विज्ञापन") + "&body=" + encodeURIComponent("नमस्ते, मैं देशकाल के अख़बार में विज्ञापन देना चाहता/चाहती हूं। मेरा नाम, संस्था और फ़ोन:");
  const ADS = {
    coupon: () => `<a class="np-ad coupon" href="${mail}"><span class="cut" aria-hidden="true">✂</span><small>विज्ञापन के लिए</small><b>यह कोना<br>ख़ाली नहीं,<br>आपका है</b><span class="price">₹1,000 से</span><em>sampark@deshkaal.xyz</em></a>`,
    poster: () => `<a class="np-ad poster" href="${mail}"><small>विज्ञापन</small><b>जो पढ़ते हैं,<br>वो यहां मिलते हैं</b><p>किताब, फ़िल्म, नाटक, खादी, खेत की उपज, आपका हुनर: उन पाठकों तक जो सुबह की चाय के साथ पूरा पढ़ते हैं, सिर्फ़ स्क्रॉल नहीं करते।</p><span class="price">₹1,000 से ₹1,00,000 तक</span><em>संपर्क: sampark@deshkaal.xyz</em></a>`,
    stamp: () => `<a class="np-ad stamp" href="${mail}"><span class="seal">ख़ाली<br>जगह</span><b>यहां आपका नाम छपे, तो पढ़ा भी जाए</b><p>एक कोने से पूरे पन्ने तक। बात कीजिए, दाम तय कीजिए।</p><ul class="ladder"><li><span>कोना</span><i></i><b>₹1,000</b></li><li><span>चौथाई पन्ना</span><i></i><b>₹10,000</b></li><li><span>आधा पन्ना</span><i></i><b>₹40,000</b></li><li><span>पहला पन्ना</span><i></i><b>₹1,00,000</b></li></ul><em>sampark@deshkaal.xyz</em></a>`,
    rate: () => `<a class="np-ad rate" href="${mail}"><div class="rate-h"><small>विज्ञापन दर-सूची</small><b>देशकाल में आपकी जगह</b><p>हर सुबह, उन पाठकों के बीच जो ख़बर को सोचकर पढ़ते हैं।</p></div>
      <ol><li><span>कोना</span><b>₹1,000</b><i>एक दिन</i></li><li><span>चौथाई पन्ना</span><b>₹10,000</b><i>एक दिन</i></li><li><span>आधा पन्ना</span><b>₹40,000</b><i>एक दिन</i></li><li class="top"><span>पहला पन्ना, पूरा</span><b>₹1,00,000</b><i>एक दिन</i></li></ol>
      <em>sampark@deshkaal.xyz · विज्ञापन देशकाल की संपादकीय नीति के दायरे में ही छपते हैं</em></a>`
  };
  const pad = (n, cols) => (cols - (n % cols)) % cols;
  pages.push(`<section class="sheet front" id="p1">
    <nav class="np-sky">${promos.map(([n, t, a]) => `<a href="${a.toon ? a.href : href(a)}">${a.toon ? `<img class="paint" src="${a.img}" alt="">` : isVid(a) ? `<img class="photo" src="${esc(ytThumb(a))}" alt="">` : img(a)}<span><small>पन्ना ${n} · ${t}</small>${esc(a.h)}</span></a>`).join("")}</nav>
    <header class="np-mast">
      <h1 class="np-title"><span>देशकाल</span></h1>
      <div class="np-date"><b>${wd}</b><span>${dt}</span><span>वर्ष 1 · अंक ${issueNo}</span></div>
    </header>
    <div class="np-tagbar"><span>ज़रूरी ख़बरों तक जाती एक पगडंडी</span><span>दुनिया भर की संपादकीय टिप्पणियां, सहज हिंदुस्तानी में</span><span>मूल्य: बस थोड़ा-सा ध्यान</span></div>
    <article class="np-poster ${heroSize(L.h)}">
      <figure>${img(L)}<figcaption>${cap(L)}</figcaption></figure>
      <div class="np-poster-t"><p class="np-flag"><b>${M ? "सड़क की संसद · विशेष" : "आमुख"}</b> ${esc(L.by)}</p><h2><a href="${href(L)}"><span class="acc">${esc(h1)}</span> <span class="rest">${esc(h2)}</span></a></h2></div>
    </article>
    <div class="np-leadgrid">
      <div class="np-leadtext"><p class="np-dek">${esc(L.dek)}</p><div class="cols3 dropcap">${by1(L)}${P(L.body)}${more(L)}</div></div>
      <aside class="np-rail">
        ${(L.ank || []).slice(0, 2).map(([n, t]) => `<div class="np-big"><b>${esc(n)}</b><span>${esc(t)}</span></div>`).join("")}
        <blockquote class="np-quote"><span class="q">“</span>${esc(L.sawal)}<cite>आज का सवाल</cite></blockquote>
        <div class="np-inside"><h3>अंदर</h3><ol>
          ${pgM ? `<li><b>2</b>सड़क की संसद: ${M.six.length + M.more.length} विश्लेषण, पूरे पाठ के साथ</li>` : ""}<li><b>${pgEd}</b>नुक़्ता-ए-नज़र: देशकाल की राय और ${vichar.length} टिप्पणियां</li>
          <li><b>${pgNews}</b>देश-दुनिया${pari.length ? ", गांव-जवार" : ""}${vid ? ", रोशनदान" : ""}</li>
          ${lits.length ? `<li><b>${pgNews + 1}</b>सुख़न-सराय: साहित्य</li>` : ""}</ol></div>
      </aside>
    </div>
    ${M && M.six.length ? `<section class="np-morcha"><h3><span>सड़क की संसद</span><small>वोट चोरी के ख़िलाफ़ आंदोलन पर सबसे प्रखर और मुखर विश्लेषण · पूरा पाठ पन्ना 2 पर</small></h3>
      <ol>${M.six.map((a, i) => `<li><b>${i + 1}</b><div><p class="np-kick">${esc(a.by)} · ${esc(a.pub)}</p><h4><a href="${href(a)}">${esc(a.h)}</a></h4><p>${esc(a.dek)}</p></div></li>`).join("")}</ol></section>` : ""}
    ${khabar.length ? `<section class="np-digest"><h3><span>कल का कच्चा चिट्ठा</span><small>बीते दिन की वो ख़बरें, जो दबनी नहीं चाहिए · पूरी ख़बरें पन्ना ${pgNews} पर</small></h3>
      <ol>${khabar.map((a, i) => `<li><b>${i + 1}</b><div><p class="np-kick">${cn(a.cat)}</p><h4><a href="${href(a)}">${esc(a.h)}</a></h4><p>${esc(a.dek)}</p></div></li>`).join("")}${pad(khabar.length, 4) ? `<li class="adcell" style="grid-column:span ${pad(khabar.length, 4)}">${pad(khabar.length, 4) > 1 ? ADS.poster() : ADS.coupon()}</li>` : ""}</ol></section>` : ""}
    ${folio(1, "पहला पन्ना")}</section>`);

  if (pgM) pages.push(`<section class="sheet morcha-sheet" id="p2">${run(2, "सड़क की संसद")}
    <p class="np-mintro">चुनाव आयोग की वोट चोरी के ख़िलाफ़ आंदोलन पर देश-दुनिया में छपे सबसे तीखे विश्लेषण, देशकाल के शब्दों में, पूरे के पूरे।</p>
    <div class="np-flow np-mflow">${[...M.six, ...M.more].map((a, i) => `<article class="np-fs"><p class="np-kick"><b class="np-mn">${i + 1}</b>${esc(a.by)} · ${esc(a.pub)} ·${esc(a.date)}</p><h3><a href="${href(a)}">${esc(a.h)}</a></h3><p class="np-dek sm">${esc(a.dek)}</p>${P(a.body)}${more(a)}</article>`).join("")}</div>
    ${folio(2, "सड़क की संसद")}</section>`);

  const [F, ...ops] = vichar;
  pages.push(`<section class="sheet" id="p${pgEd}">${run(pgEd, "नुक़्ता-ए-नज़र")}
    ${toon ? `<section class="np-toon"><div class="np-toon-l"><h3>${esc(artistCfg(toon).hi)}</h3><p>${esc(toon.artist)}</p></div><a class="np-toon-f" href="${cartoonURL(toon)}"><img class="paint" src="${toon.img}" alt="${esc(toon.alt)}"></a></section>` : ""}
    <div class="np-edit">
      <aside class="np-rai"><h3>देशकाल की राय</h3><h4>${esc(L.h)}</h4>${P(L.nazar)}<p class="np-ask">${esc(L.sawal)}</p></aside>
      <div class="np-ops">
        ${F ? `<article class="np-feature"><div class="np-fhead">${tile(F)}<div><p class="np-kick">${cn(F.cat)} ·${esc(F.pub)}</p><h3><a href="${href(F)}">${esc(F.h)}</a></h3><p class="np-author">${esc(F.by)}</p></div></div>${F.photo ? `<figure>${img(F)}${cap(F)}</figure>` : ""}<div class="cols2">${P(F.body)}${more(F)}</div></article>` : ""}
        <div class="np-opgrid np-flow">${ops.map((a, i) => `${i === 3 ? `<blockquote class="np-pull">${esc(a.dek)}</blockquote>` : ""}<article class="np-op"><div class="np-fhead">${tile(a)}<div><p class="np-kick">${cn(a.cat)} ·${esc(a.pub)}</p><p class="np-author">${esc(a.by)}</p></div></div><h3><a href="${href(a)}">${esc(a.h)}</a></h3>${P(a.body)}${more(a)}</article>`).join("")}${pad(Math.max(0, ops.length - 3), 3) ? `<div class="adcell" style="grid-column:span ${pad(Math.max(0, ops.length - 3), 3)}">${ADS.stamp()}</div>` : ""}</div>
      </div>
    </div>
    ${folio(pgEd, "संपादकीय")}</section>`);

  if (khabar.length || pari.length || vid) {
    const [T1, ...rest] = khabar;
    pages.push(`<section class="sheet" id="p${pgNews}">${run(pgNews, "देश-दुनिया")}
    ${T1 ? `<article class="np-top np-topwide"><p class="np-kick">${cn(T1.cat)}</p><h3><a href="${href(T1)}">${esc(T1.h)}</a></h3><p class="np-dek sm">${esc(T1.dek)}</p>${T1.photo && T1.photo.src !== (L.photo || {}).src ? `<figure>${img(T1)}${cap(T1)}</figure>` : ""}${by1(T1)}<div class="cols3">${P(T1.body)}${more(T1)}</div></article>${rest.length ? `<div class="np-flow np-nflow">${rest.map((a, i) => `${i === 2 ? `<div class="adcell">${ADS.coupon()}</div>` : ""}<article class="np-story"><p class="np-kick">${cn(a.cat)}</p><h3><a href="${href(a)}">${esc(a.h)}</a></h3>${by1(a)}${P(a.body)}${more(a)}</article>`).join("")}<div class="adcell">${ADS.poster()}</div></div>` : ""}` : ""}
    ${pari.length ? `<section class="np-pari"><h3 class="np-band"><span>गांव-जवार</span><small>देहात की ख़बरें</small></h3><div class="np-pgrid np-flow">${pari.map(a => `<article><figure>${img(a)}</figure><div><h4><a href="${href(a)}">${esc(a.h)}</a></h4>${by1(a)}${P(a.body)}${more(a)}</div></article>`).join("")}</div></section>` : ""}
    ${vid ? `<section class="np-film"><div class="np-film-in"><a class="np-vthumb" href="${href(vid)}"><img src="${esc(ytThumb(vid))}" alt=""><span class="play"></span></a><div><p class="np-flag light"><b>रोशनदान</b> आज की फ़िल्म</p><h3><a href="${href(vid)}">${esc(vid.h)}</a></h3>${by1(vid)}${P(vid.body)}<a class="np-more" href="${href(vid)}">फ़िल्म देखिए →</a></div></div></section>` : ""}
    ${folio(pgNews, "देश-दुनिया")}</section>`);
  }

  if (lits.length) {
    const [H, ...ls] = lits, n = pages.length + 1;
    pages.push(`<section class="sheet lit" id="p${n}">${run(n, "सुख़न-सराय")}
    <article class="np-gallery"><div class="np-plate"><p class="np-kick">${esc(H.pub)}</p><h3><a href="${href(H)}">${esc(H.h)}</a></h3>${by1(H)}${P(H.body)}${more(H)}</div><figure>${img(H)}</figure>${cap(H)}</article>
    <div class="np-litgrid np-flow">${ls.map(a => `<article><figure>${img(a)}</figure><div><p class="np-kick">${esc(a.pub)}</p><h4><a href="${href(a)}">${esc(a.h)}</a></h4>${by1(a)}${P(a.body)}${more(a)}</div></article>`).join("")}${ls.length % 2 ? `<div class="adcell">${ADS.stamp()}</div>` : ""}</div>
    ${ADS.rate()}
    <div class="np-imprint">देशकाल हर सुबह दुनिया भर की ज़रूरी टिप्पणियों का सार सहज हिंदुस्तानी में लाता है। सारे सार देशकाल का अपना लेखन हैं, मूल लेख, लेखक और प्रकाशक का नाम और लिंक हर सार के साथ है। यह अख़बार उसी अंक से अपने आप बनता है।</div>
    ${folio(n, "साहित्य")}</section>`);
  }
  const nav = pages.map((_, i) => `<a href="#p${i + 1}">${i + 1}</a>`).join("");
  const past = allDays.slice(0, 30).map(d => `<a href="/akhbar/${d.date}/"${d.date === day.date ? ' aria-current="true"' : ""}>${dayLabel(d.date)}</a>`).join("");
  const title = `ई-पेपर · ${date} · देशकाल`;
  return `<!doctype html>
<html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc("देशकाल का " + date + " का अंक, अख़बार के रूप में: " + L.h)}">
<link rel="canonical" href="${SITE}${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:image" content="${SITE}${fs.existsSync(path.join("public", "og", L.id + ".png")) ? "/og/" + L.id + ".png" : "/og.png"}"><meta property="og:url" content="${SITE}${url}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Yatra+One&family=Teko:wght@500;600;700&family=Eczar:wght@500;600;700;800&family=Martel:wght@400;600;800&family=Mukta:wght@500;600;700&display=swap">
<link rel="stylesheet" href="/akhbar.css?v=${AV}"></head>
<body class="np">
<div class="np-bar"><a class="np-home" href="/">← देशकाल</a><nav class="np-pages" aria-label="पन्ने"><span>पन्ना</span>${nav}</nav><span class="np-act"><button type="button" id="np-s" aria-label="अक्षर छोटे">अ−</button><button type="button" id="np-b" aria-label="अक्षर बड़े">अ+</button><button type="button" id="np-m">रंग</button>${pdf ? `<a href="${pdf}" download>PDF डाउनलोड</a>` : ""}<button type="button" onclick="window.print()">छापें</button></span></div>
<main class="np-wrap">${pages.join("\n")}</main>
<nav class="np-past" aria-label="पिछले अख़बार"><h3>पिछले अख़बार</h3>${past}</nav>
<script>
(function(){var r=document.documentElement,S={g:function(k){try{return localStorage.getItem(k)}catch(e){return null}},s:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
var M=[["auto","अपने आप"],["day","दिन"],["sepia","सीपिया"],["night","रात"]],Z=[.8.88.94,1,1.08,1.16,1.25,1.35];
var m=S.g("dk-mode")||"auto",z=+(S.g("dk-zoom")||3);if(!(z>=0&&z<Z.length))z=3;
function am(){var t=m==="auto"?(matchMedia("(prefers-color-scheme: dark)").matches?"night":"day"):m;r.dataset.np=t;document.getElementById("np-m").textContent="रंग: "+M.filter(function(x){return x[0]===m})[0][1]}
function az(){var w=document.querySelector(".np-wrap");w.style.zoom=Z[z]===1?"":Z[z];document.getElementById("np-b").disabled=z===Z.length-1;document.getElementById("np-s").disabled=z===0}
document.getElementById("np-m").onclick=function(){var i=M.findIndex(function(x){return x[0]===m});m=M[(i+1)%M.length][0];S.s("dk-mode",m);am()};
document.getElementById("np-b").onclick=function(){z=Math.min(Z.length-1,z+1);S.s("dk-zoom",z);az()};
document.getElementById("np-s").onclick=function(){z=Math.max(0,z-1);S.s("dk-zoom",z);az()};
am();az();window.addEventListener("beforeprint",function(){r.dataset.np="day"});window.addEventListener("afterprint",am)})();
</script>
</body></html>`;
}

{ const t = DAYS_HI[0].items, c = k => t.filter(a => a.sec === k).length;
  if (c("vichar") && c("vichar") % 3) console.warn(`चेतावनी: नुक़्ता-ए-नज़र में ${c("vichar")} टिप्पणियां, ग्रिड में ख़ाली खाना रहेगा (6 चाहिए)`);
  if (c("khabar") % 2) console.warn(`चेतावनी: कच्चा चिट्ठा में ${c("khabar")} ख़बरें, विषम संख्या से ख़ाली खाना रहेगा`); }

/* ---------- write ---------- */
fs.rmSync("dist", { recursive: true, force: true });
const out = (p, s) => { const f = path.join("dist", p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
for (const l of LANGS) {
  setLang(l); days = daysFor(l); if (!days.length) continue; all = days.flatMap(d => d.items); today = days[0];
  const P = l === "hi" ? "" : l + "/";
  out(P + "index.html", homePage());
  SITE_CATS.forEach(c => out(`${P}shreni/${SLUG[c]}/index.html`, catPage(c)));
  all.forEach(a => out(`${P}lekh/${a.id}/index.html`, articlePage(a)));
  out(P + "purane/index.html", archivePage());
  if (PS.active) out(P + "parisiman/index.html", PS.page(l));
  if (WEEKLY) out(P + "weekly/index.html", weeklyPage());
  if (T100) out(P + "time100/index.html", time100Page());
  VH.ALL.forEach(w => out(`${P}vishesh/${w.id}/index.html`, VH.page(w, l)));
  LK.ALL.forEach(w => out(`${P}${w.slug}/index.html`, LK.page(w, l)));
  RP.ALL.forEach(w => out(`${P}rapat/${w.slug}/index.html`, RP.page(w, l)));
  VJ.ALL.forEach(w => out(`${P}vijnipti/${w.id}/index.html`, VJ.page(w, l)));
  if (GB.on) out(GB.url(l).slice(1) + "index.html", GB.page(l));
  if (KH.on) out(KH.url(l).slice(1) + "index.html", KH.page(l));
  if (RG.on) out(RG.url(l).slice(1) + "index.html", RG.page(l));
  if (morchaAll().length) out(P + "morcha/index.html", morchaPage());
  out(P + "mera/index.html", minePage());
  out(P + "khoj.json", searchIndex());
  if (l !== "hi") { out(`${P}hamsafar/index.html`, HS.galleryPage(l)); HS.ALL.filter(HS.has(l)).forEach(w => out(`${P}hamsafar/${w.id}/index.html`, HS.workPage(w, l))); }
  if (l === "hi" && LIVE_ARCHIVE) {
    const T0 = LIVE_TODAY_DAY;
    out("live/index.html", LIVE_ON ? livePage(T0, "/live/") : liveArchivePage());
    LIVE_DAYS.forEach(d => out(`live/${d.date}/index.html`, livePage(d, `/live/${d.date}/`)));
  }
  if (l === "hi") { out("niti/index.html", policyPage()); out("nijta/index.html", privacyPage()); out("judiye/index.html", joinPage());
    out("bhejiye/index.html", HS.invitePage()); out("hamsafar/index.html", HS.galleryPage()); HS.ALL.forEach(w => out(`hamsafar/${w.id}/index.html`, HS.workPage(w))); LIVE_ARTISTS.forEach(slug => out(`cartoon/${slug}/index.html`, artistPage(slug))); }
}

for (const l of ["en", "ur"]) {
  setLang(l); days = DAYS_HI; all = days.flatMap(d => d.items); today = days[0];
  const P = l + "/";
  out(P + "niti/index.html", policyPage()); out(P + "nijta/index.html", privacyPage()); out(P + "judiye/index.html", joinPage()); out(P + "bhejiye/index.html", HS.invitePage(LG));
  PUB_TOONS.forEach(c => out(`${cartoonURL(c).slice(1)}/index.html`, cartoonPage(c)));
  /* कार्टूनिस्ट के पन्ने हर भाषा में, होमपेज की "पूरा पन्ना" कड़ी /en/cartoon/<slug>/ पर जाती है,
     और वह पन्ना सिर्फ़ हिंदी में बन रहा था, इसलिए अंग्रेज़ी-उर्दू में 404 मिलता था। */
  LIVE_ARTISTS.forEach(slug => out(`${P}cartoon/${slug}/index.html`, artistPage(slug)));
  if (LIVE_ARCHIVE) {
    const T0 = LIVE_DAYS.find(d => d.date === IST_TODAY) || { date: IST_TODAY, updated: "", counters: [], items: [] };
    out(P + "live/index.html", liveArchivePage());
    LIVE_DAYS.forEach(d => out(`${P}live/${d.date}/index.html`, livePage(d, `/live/${d.date}/`)));
  }
}
setLang("hi"); days = DAYS_HI; all = days.flatMap(d => d.items); today = days[0];
out("feed.xml", feed());
{ const asc = [...DAYS_HI].sort((a, b) => a.date.localeCompare(b.date)), desc = [...asc].reverse();
  /* ई-पेपर में उसी दिन के लेख पूरे के पूरे दोहराए जाते हैं, इसलिए Google के लिए हर अंक noindex है (28 दिसंबर 2026) */
  const hideFromSearch = h => h.replace('<link rel="canonical"', `<meta name="robots" content="noindex,follow"><link rel="canonical"`);
  asc.forEach((d, i) => out(`akhbar/${d.date}/index.html`, hideFromSearch(akhbarPage(d, i + 1, desc))));
  out("akhbar/index.html", hideFromSearch(akhbarPage(desc[0], asc.length, desc))); }
out("akhbar.css", fs.readFileSync("src/akhbar.css", "utf8"));
PUB_TOONS.forEach(c => out(cartoonURL(c).slice(1) + "index.html", cartoonPage(c)));
LIVE_ARTISTS.forEach(slug => out(`cartoon/${slug}/index.html`, artistPage(slug)));
PUB_TOONS.forEach(c => { const src = path.join("data/cartoons/img", c.file || (c.date + ".jpg")), dst = path.join("dist", c.img.replace(/^\//, "")); fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); });
const pageSitemap = require("./src/seo.js").sitemap("dist", SITE);
out("sitemap.xml", pageSitemap);
out("sitemap-pages.xml", pageSitemap);
/* Google News sitemap: पिछले दो दिनों के लेख, हमसफ़र और कार्टून (Google News / Discover के लिए; SEO, 11 नवंबर 2026) */
out("news-sitemap.xml", require("./src/seo.js").newsSitemap("dist", SITE));
/* IndexNow (Bing, Yandex, Seznam, Naver): हर पुश पर नये पन्ने भेजे जाते हैं (scripts/indexnow.js) */
out("indexnow-urls.txt", require("./src/seo.js").pagesIn("dist", SITE).filter(p => p.indexable && p.published && p.published >= IST_TODAY.slice(0, 8) + "01").map(p => p.url).join("\n"));
out("styles.css", fs.readFileSync("src/styles.css", "utf8"));
out("art.js", fs.readFileSync("src/art.js", "utf8"));
out("client.js", fs.readFileSync("src/client.js", "utf8"));
out("ghar.css", fs.readFileSync("src/ghar.css", "utf8"));
out("ghar.js", fs.readFileSync("src/ghar-client.js", "utf8"));
out("ghatak.css", fs.readFileSync("src/ghatak.css", "utf8"));
out("ghatak.js", fs.readFileSync("src/ghatak-client.js", "utf8"));
out("kashi.css", fs.readFileSync("src/kashi.css", "utf8"));
out("lakeer.css", fs.readFileSync("src/lakeer.css", "utf8"));
out("kashi.js", fs.readFileSync("src/kashi-client.js", "utf8"));
out("amukh-khaas.css", fs.readFileSync("src/amukh-khaas.css", "utf8"));
out("amukh-khaas.js", fs.readFileSync("src/amukh-khaas-client.js", "utf8"));
out("pattiyan.css", fs.readFileSync("src/pattiyan.css", "utf8"));
out("ghalib.css", fs.readFileSync("src/ghalib.css", "utf8"));
out("ghalib.js", fs.readFileSync("src/ghalib-client.js", "utf8"));
out("kahani.css", fs.readFileSync("src/kahani.css", "utf8"));
out("kahani.js", fs.readFileSync("src/kahani-client.js", "utf8"));
out("lekha.css", fs.readFileSync("src/lekha.css", "utf8"));
out("rapat.css", fs.readFileSync("src/rapat.css", "utf8"));
out("charcha.js", fs.readFileSync("src/charcha-client.js", "utf8"));
(function copyDir(from, to) {
  for (const f of fs.readdirSync(from)) {
    const src = path.join(from, f), dst = path.join(to, f);
    if (fs.statSync(src).isDirectory()) copyDir(src, dst); else { fs.mkdirSync(to, { recursive: true }); fs.copyFileSync(src, dst); }
  }
})("public", "dist");
/* Cloudflare Pages (मुफ़्त) पर एक साइट में 20,000 फ़ाइलों की हद है और रोज़ क़रीब 180 जुड़ती हैं। इंस्टाग्राम के कार्ड
   (public/ig) सिर्फ़ उसी दिन की पोस्ट के काम आते हैं, इसलिए साइट पर पिछले 14 दिन के ही जाते हैं; रिपॉज़िटरी में सब रहते हैं। */
{ const dir = path.join("dist", "ig"), cut = new Date(Date.now() + 5.5 * 36e5 - 14 * 864e5).toISOString().slice(0, 10);
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (/^\d{4}-\d{2}-\d{2}/.test(f) && f.slice(0, 10) < cut) fs.unlinkSync(path.join(dir, f));
  /* तारीख़ वाली पुरानी तस्वीरें deshkaal-photos प्रोजेक्ट से आती हैं (functions/api/_photos.js, photos/build.js), साइट में सिर्फ़ पिछले 10 दिन की रहती हैं।
     public/ से इन्हें कभी न मिटाएं: तस्वीरों वाला प्रोजेक्ट वहीं से बनता है। */
  const PHOTOS_APART = true, old = new Date(Date.now() + 5.5 * 36e5 - 10 * 864e5).toISOString().slice(0, 10);
  if (PHOTOS_APART) for (const sub of ["og", "media"]) for (const f of fs.readdirSync(path.join("dist", sub))) {
    const day = require("./photos/dated.js").day(f);
    if (day && day < old) fs.unlinkSync(path.join("dist", sub, f));
  }
  const count = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(path.join(d, e.name)) : 1), 0), total = count("dist");
  console.log(`साइट में ${total} फ़ाइलें (हद 20,000)`);
  if (total > 18500) console.warn(`चेतावनी: Cloudflare की 20,000 फ़ाइलों की हद पास है (${total})। मालिक को बताइए।`); }
out("sw.js", fs.readFileSync("public/sw.js", "utf8").replace("__VERSION__", today.date + "-" + all.length + "-" + require("crypto").createHash("md5").update(["src/styles.css", "src/client.js", "src/art.js", "src/ghar.css", "src/ghar-client.js", "src/rapat.css"].map(f => fs.readFileSync(f, "utf8")).join("")).digest("hex").slice(0, 8)));
console.log(`बन गयी: ${days.length} दिन, ${all.length} टिप्पणियां, ${CATS.length} श्रेणियां · English ${HAS.en.size}, اردو ${HAS.ur.size}`);

// support ribbon polish

// final Razorpay visual cleanup

// final clickable support strip

// direct support popup trigger

// hide embedded payment chrome

// Hamsafar share cards use article or author images

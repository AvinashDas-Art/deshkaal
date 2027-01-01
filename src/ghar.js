/* होमपेज "चार पहर" (मालिक की मंज़ूरी: 23 दिसंबर 2026)
   अंक सुबह एक बार बनता है। पन्ना पाठक की घड़ी देखकर अपना रूप चुनता है: सुबह 6-11, दोपहर 11-4, शाम 4-8, रात 8-6।
   हर पहर में आमुख सबसे ऊपर, उसके नीचे हमसफ़र, तीसरा कमरा उस पहर का ख़ास। क्रम KRAM में है।
   रूप: src/ghar.css, चाल: src/ghar-client.js, तस्वीरें: data/pahar.json, नियम: DESIGN.md */
const fs = require("fs");

/* मालिक, 1 जनवरी 2027, सुबह 9:23: काशीनाथ सिंह (kashi) सबसे ऊपर, खेला (kahani) हमसफ़र के ठीक ऊपर, ऋत्विक घटक की पट्टी (patti) खेला की पुरानी जगह।
   ये तीनों जगहें सिर्फ़ 1 जनवरी के अंक तक हैं। 2 जनवरी से तीनों छोटी पट्टियां बनकर सबसे नीचे (pattiyan): src/pattiyan.js (मालिक, 1 जनवरी 2027, शाम)। */
const KRAM = {
  subah: "ghalib kashi upar ghatak sawal kahani ham lekha chittha patti khaas morche nazar moh rapat toon gaon film sarai judo pattiyan",
  dopahar: "ghalib kashi upar ghatak sawal kahani ham lekha morche patti khaas nazar chittha moh gaon rapat toon film sarai judo pattiyan",
  shaam: "ghalib kashi upar ghatak sawal kahani ham lekha rapat toon patti khaas film gaon moh nazar morche chittha sarai judo pattiyan",
  raat: "ghalib kashi upar ghatak sawal kahani ham lekha sarai patti khaas film moh gaon rapat toon nazar morche chittha judo pattiyan"
};

/* पहर का ख़ास कमरा हर क्रम में चौथा है; rapat (कार्टून के ठीक ऊपर) ghatak (सिर्फ़ 30 दिसंबर 2026) और lekha (सिर्फ़ 31 दिसंबर 2026) इस गिनती में नहीं आते */
const KHAAS = Object.fromEntries(Object.entries(KRAM).map(([p, k]) => [p, k.split(" ").filter(r => r !== "rapat" && r !== "ghatak" && r !== "lekha" && r !== "patti" && r !== "kashi" && r !== "kahani" && r !== "ghalib")[3]]));

const X = {
  hi: {
    pahar: { subah: ["सुबह", "सुबह 6 से 11"], dopahar: ["दोपहर", "दिन 11 से 4"], shaam: ["शाम", "शाम 4 से 8"], raat: ["रात", "रात 8 से 6"] },
    chuno: "पहर चुनिए", grab: "सूरज को खींचकर पहर बदलिए", menu: "मेन्यू", size: "अक्षर", symb: "प्रतीकात्मक तस्वीर",
    photo: "शैलेश मिश्र", kal: ["आज", "कल", "परसों"], sep: ", ", bhejo: "रचना भेजिए", hamSub: "लेखकों-पत्रकारों की रचनाएं, कार्टून और तस्वीरें",
    khT: "आपकी तस्वीर", khH: "अगला कार्ड आपका हो सकता है", khP: "लेख, कविता, कहानी, कार्टून या तस्वीरें। हिंदी, उर्दू या अंग्रेज़ी में।", hamAll: "हमसफ़र की सारी रचनाएं",
    morche: n => { const w = ["", "एक", "दो", "तीन", "चार", "पांच", "छह", "सात", "आठ", "नौ", "दस"][n] || n; return n > 1 ? `${w[0].toUpperCase() + w.slice(1)} जगहें, ${w} मांगें। हर तख़्ती पर वही लिखा है जो वहां के लोग मांग रहे हैं।` : ""; },
    se: (by, h) => `${by} की रचना ‘${h}’ से, हमसफ़र में`, min: "मिनट", dekho: "वहीं देखिए",
    puri: "पूरी रपट", patri: "बोर्ड चुनिए, सार खुलेगा", panna: "पूरा पन्ना खोलिए", pichhli: "पिछली रपट", agli: "अगली रपट", bhasha: { hi: "हिंदी में", en: "अंग्रेज़ी में", ur: "उर्दू में" },
    moh: { h: "मोहल्ला लाइव", p: "हिंदी की सबसे खुली बहसों का मोहल्ला, 2006 से 2017 तक। 4,508 लेख और 20,014 टिप्पणियां फिर से पढ़ी जा सकती हैं।", gin: "टिप्पणियां इस बहस पर", aur: "और बहसें, टिप्पणियों की गिनती से चुनिए", tip: "टिप्पणियां", cta: "मोहल्ले में चलिए" }
  },
  en: {
    pahar: { subah: ["Morning", "Morning, 6 to 11"], dopahar: ["Noon", "Day, 11 to 4"], shaam: ["Evening", "Evening, 4 to 8"], raat: ["Night", "Night, 8 to 6"] },
    chuno: "Choose a time of day", grab: "Drag the sun to change the time of day", menu: "Menu", size: "Text", symb: "Representative photo",
    photo: "Shailesh Mishra", kal: ["today", "yesterday", "the day before"], sep: ", ", bhejo: "Send your work", hamSub: "Writing, cartoons and photographs by writers and journalists",
    khT: "Your photo", khH: "The next card could be yours", khP: "Essays, poems, stories, cartoons or photographs. In Hindi, Urdu or English.", hamAll: "Everything in Hamsafar",
    morche: n => n > 1 ? `${n} places, ${n} demands. Every placard says what people there are asking for.` : "",
    se: (by, h) => `From ‘${h}’ by ${by}, in Hamsafar`, min: "min", dekho: "Watch",
    puri: "Full report", patri: "Pick a board to open its summary", panna: "Open the full page", pichhli: "Previous report", agli: "Next report", bhasha: { hi: "in Hindi", en: "in English", ur: "in Urdu" },
    moh: { h: "Mohalla Live", p: "Home to the most open debates in Hindi, from 2006 to 2017. Its 4,508 articles and 20,014 comments can be read again.", gin: "comments on this debate", aur: "More debates, picked by number of comments", tip: "comments", cta: "Step into the mohalla" }
  },
  ur: {
    pahar: { subah: ["صبح", "صبح 6 سے 11"], dopahar: ["دوپہر", "دن 11 سے 4"], shaam: ["شام", "شام 4 سے 8"], raat: ["رات", "رات 8 سے 6"] },
    chuno: "پہر چنیے", grab: "سورج کو کھینچ کر پہر بدلیے", menu: "مینو", size: "حروف", symb: "علامتی تصویر",
    photo: "شیلیش مشرا", kal: ["آج", "کل", "پرسوں"], sep: "، ", bhejo: "تحریر بھیجیے", hamSub: "ادیبوں اور صحافیوں کی تحریریں، کارٹون اور تصویریں",
    khT: "آپ کی تصویر", khH: "اگلا کارڈ آپ کا ہو سکتا ہے", khP: "مضمون، نظم، کہانی، کارٹون یا تصویریں۔ ہندی، اردو یا انگریزی میں۔", hamAll: "ہم سفر کی ساری تحریریں",
    morche: n => n > 1 ? `${n} جگہیں، ${n} مطالبے۔ ہر تختی پر وہی لکھا ہے جو وہاں کے لوگ مانگ رہے ہیں۔` : "",
    se: (by, h) => `${by} کی تحریر ’${h}‘ سے، ہم سفر میں`, min: "منٹ", dekho: "وہیں دیکھیے",
    puri: "پوری رپورٹ", patri: "بورڈ چنیے، خلاصہ کھلے گا", panna: "پورا صفحہ کھولیے", pichhli: "پچھلی رپورٹ", agli: "اگلی رپورٹ", bhasha: { hi: "ہندی میں", en: "انگریزی میں", ur: "اردو میں" },
    moh: { h: "محلہ لائیو", p: "ہندی کی سب سے کھلی بحثوں کا محلہ، 2006 سے 2017 تک۔ 4,508 مضامین اور 20,014 تبصرے پھر سے پڑھے جا سکتے ہیں۔", gin: "تبصرے اس بحث پر", aur: "اور بحثیں، تبصروں کی گنتی سے چنیے", tip: "تبصرے", cta: "محلے میں چلیے" }
  }
};

/* पुरानी बहसें, जिनकी हर टिप्पणी भीड़ में खड़ा एक शख़्स है (mohallalive.co.in पर 23 दिसंबर 2026 को देखी गिनती) */
const BAHAS = [
  [176, "2010/03/30/the-position-of-foreign-corporate-companies-in-our-country/", { hi: ["विदेशी कॉर्पोरेट कंपनियां: शोषण की नयी कहानी", "30 मार्च 2010"], en: ["Foreign corporations: a new story of exploitation", "30 March 2010"], ur: ["غیر ملکی کارپوریٹ کمپنیاں: استحصال کی نئی کہانی", "30 مارچ 2010"] }],
  [88, "2012/01/09/protest-against-ban-on-a-cartoonist-website/", { hi: ["उसने संसद पर कार्टून बनाया, उसे बैन कर दिया गया!", "अरविंद गौड़ · 9 जनवरी 2012"], en: ["He drew a cartoon on Parliament, and was banned!", "Arvind Gaur · 9 January 2012"], ur: ["اس نے پارلیمنٹ پر کارٹون بنایا، اس پر پابندی لگا دی گئی!", "اروند گوڑ · 9 جنوری 2012"] }],
  [83, "2011/04/13/samar-react-on-anna-hazare-fast-programme-2/", { hi: ["मध्यवर्ग के लिए भ्रष्टाचार ही मुद्दा हो सकता है, भूख नहीं", "समर · 13 अप्रैल 2011"], en: ["For the middle class, corruption can be an issue, hunger cannot", "Samar · 13 April 2011"], ur: ["متوسط طبقے کے لیے بدعنوانی ہی مسئلہ ہو سکتی ہے، بھوک نہیں", "سمر · 13 اپریل 2011"] }],
  [65, "2010/07/02/anurag-kashyap-reaction-on-bahastalab-debate/", { hi: ["चीजों को बदलने की बात मत करिए, उन्हें बदलिए", "अनुराग कश्यप · 2 जुलाई 2010"], en: ["Don't talk about changing things, change them", "Anurag Kashyap · 2 July 2010"], ur: ["چیزوں کو بدلنے کی بات مت کریے، انہیں بدلیے", "انوراگ کشیپ · 2 جولائی 2010"] }],
  [46, "2010/07/07/manoj-bajpayee-react-on-mohalla-live-debate/", { hi: ["प्लीज, अनुराग कश्यप को कठघरे में खड़ा मत करिए!", "मनोज बाजपेयी · 7 जुलाई 2010"], en: ["Please don't put Anurag Kashyap in the dock!", "Manoj Bajpayee · 7 July 2010"], ur: ["پلیز، انوراگ کشیپ کو کٹہرے میں کھڑا مت کریے!", "منوج باجپئی · 7 جولائی 2010"] }]
];

/* फटे काग़ज़ का किनारा: p = छेद, f = रेशे वाला बाहरी किनारा, q = फटने से पहले की बंद दरार। बीज से तय, हर दिन एक-सा बने। */
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function phata(seed) {
  const r = rng(seed), u = (a, b) => a + (b - a) * r(), P = [], F = [], Q = [], nx = 30, ny = 8;
  const pt = (ax, ay, dx, dy) => {
    const k = r() < .8 ? u(3, 7) : u(9, 15), x = u(-4, 4), m = Math.max(0, k + 7 - u(4, 10));
    const at = d => `calc(${ax.toFixed(1)}% + ${(dx * d + (dx ? 0 : x)).toFixed(1)}px) calc(${ay.toFixed(1)}% + ${(dy * d + (dy ? 0 : x)).toFixed(1)}px)`;
    P.push(at(k + 7)); F.push(at(m));
    Q.push(`calc(${ax.toFixed(1)}% + ${(dx * (k + 7)).toFixed(1)}px) calc(50% + ${((ay < 50 ? -1 : 1) * u(0, 3)).toFixed(1)}px)`);
  };
  for (let t = 0; t < nx; t++) pt(1 + 98 * t / nx, 0, 0, 1);
  for (let t = 0; t < ny; t++) pt(100, 2 + 96 * t / ny, -1, 0);
  for (let t = 0; t < nx; t++) pt(99 - 98 * t / nx, 100, 0, -1);
  for (let t = 0; t < ny; t++) pt(0, 98 - 96 * t / ny, 1, 0);
  return [["p", P], ["f", F], ["q", Q]].map(([n, v]) => `--${n}:polygon(${v.join(",")})`).join(";");
}

/* छह खानों की जाली में n चीज़ें, कोई खाना ख़ाली नहीं: 6 = 2+2+2, 4 = 3+3, 5 = 2+2+2 और 3+3 */
const khane = (n, i) => n === 1 ? 6 : n === 2 || n === 4 ? 3 : n % 3 === 0 ? 2 : i < n - (n % 3 === 1 ? 4 : 2) ? 2 : 3;

/* पहर की तस्वीर: तारीख़ से घूमती है; आज के अंक की और पिछले छह दिन की तस्वीरें छोड़कर */
const POOL = JSON.parse(fs.readFileSync("data/pahar.json", "utf8"));
const LIB = (() => { const j = JSON.parse(fs.readFileSync("data/shailesh-photos.json", "utf8")); return new Map((Array.isArray(j) ? j : j.photos).map(p => [p.src, p.used || []])); })();
function tasveer(pahar, date, aaj, leadSrc) {
  const pool = POOL[pahar], day = Math.floor(Date.parse(date) / 864e5);
  const own = pool.find(p => p.src === leadSrc); if (own) return own;
  const taza = p => !aaj.has(p.src) && !(LIB.get(p.src) || []).some(d => d <= date && day - Math.floor(Date.parse(d) / 864e5) < 7);
  for (let i = 0; i < pool.length; i++) { const p = pool[(day + i) % pool.length]; if (taza(p)) return p; }
  return pool[day % pool.length];
}

/* पन्ना बनने से पहले पहर और रंग तय, ताकि कुछ झपके नहीं। client.js का रंग-बटन "अपने आप" पर हो तो रंग पहर से चलता है। */
const headScript = `<script>window.DKP={kram:${JSON.stringify(KRAM)},khaas:${JSON.stringify(KHAAS)},
ab:function(){var h=new Date().getHours();return h>=6&&h<11?"subah":h>=11&&h<16?"dopahar":h>=16&&h<20?"shaam":"raat"},
rang:function(m){var d=document.documentElement.dataset,p=d.pahar;if(m&&m!=="auto")p={day:"subah",sepia:"shaam",night:"raat"}[m]||p;d.theme=p==="raat"?"dark":"light";if(p==="shaam")d.paper="sepia";else delete d.paper},
saja:function(p){document.documentElement.dataset.pahar=p;var M=document.querySelector("main");if(M)DKP.kram[p].split(" ").forEach(function(r){var e=document.getElementById("r-"+r);if(e){e.classList.toggle("g-lead",r===DKP.khaas[p]);M.appendChild(e)}})}};
(function(){var h=location.hash.slice(1),m=null;try{m=localStorage.getItem("dk-mode")}catch(e){}DKP.pehla=DKP.kram[h]?h:DKP.ab();document.documentElement.dataset.pahar=DKP.pehla;DKP.rang(m)})()</script>`;

/* रपट: स्टेशन के पीले बोर्ड। data/rapat/YYYY-MM-DD.json सिर्फ़ उसी तारीख़ के अंक में, कार्टून के ठीक ऊपर दिखती है। खाने AUTOMATION.md में लिखे हैं।
   अधूरी रपट छूट जाती है और चेतावनी छपती है, ताकि सुबह का अंक कभी न रुके। */
function rapat(c) {
  const f = `data/rapat/${c.today.date}.json`;
  if (!fs.existsSync(f)) return "";
  let D; try { D = JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { console.warn(`चेतावनी: ${f} पढ़ी नहीं गयी: ${e.message}`); return ""; }
  if (D.active === false) return "";
  const { LG, esc } = c, t = X[LG], LS = ["hi", "en", "ur"];
  const v = o => !o ? "" : typeof o === "string" ? o : o[LG] || o.hi || "";
  const href = u => u.startsWith("/") ? c.PRE + u : u, bahar = u => u.startsWith("/") ? "" : ` target="_blank" rel="noopener"`;
  const R = (D.reports || []).map(r => ({ ...r, url: v(r.url), lang: v(r.lang) })).filter(r => { const ok = v(r.h) && v(r.dek) && /^(https?:\/\/|\/)/.test(r.url || "") && (v(r.place) || v(r.pub)); if (!ok) console.warn(`चेतावनी: ${f} में अधूरी रपट छोड़ी गयी: ${v(r.h) || r.url || "?"}`); return ok; });
  if (!R.length) return "";
  const kab = d => { const m = /^(\d{4})-(\d\d)(?:-(\d\d))?$/.exec(d || ""); return m ? new Intl.DateTimeFormat({ hi: "hi-IN-u-nu-latn", en: "en-IN", ur: "ur-PK-u-nu-latn" }[LG], { ...(m[3] ? { day: "numeric" } : {}), month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(+m[1], +m[2] - 1, +(m[3] || 1)))) : v(d); };
  /* बोर्ड पर पन्ने की ज़ुबान बड़ी, बाक़ी दो छोटी, जैसे स्टेशन पर */
  const naam = o => `<b>${esc(v(o))}</b>${o && typeof o === "object" ? `<span class="g-do" aria-hidden="true">${LS.filter(l => l !== LG && o[l]).map(l => `<i lang="${l}">${esc(o[l])}</i>`).join("")}</span>` : ""}`;
  /* दस या ज़्यादा रपटें: बोर्डों की दो क़तारें, आमने-सामने से आती हुई, बीच में प्लेटफ़ॉर्म पर चुनी हुई रपट। कम हों तो एक क़तार। चाल ghar-client.js में। */
  const n = R.length, adha = n >= 10 ? Math.ceil(n / 2) : n;
  const h2 = v(D.title) || v(D.series), upar = v(D.title) && v(D.series) ? v(D.series) : "";
  /* `slug` हो तो इस प्रस्तुति का अपना पन्ना है: src/rapat.js */
  const panna = D.slug ? `${c.PRE}/rapat/${D.slug}/` : "";
  const teer = d => `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const sir = `<header class="g-rsir${D.reporter ? "" : " g-bina"}">${D.reporter ? `<${panna ? `a href="${panna}"` : "div"} class="g-rnaam${D.photo ? "" : " g-akela"}"><p class="g-patt">${naam(D.reporter)}${v(D.ank) ? `<em>${esc(v(D.ank))}</em>` : ""}</p>${D.photo ? `<img src="${esc(D.photo)}" alt="${esc(v(D.alt))}"${D.pos ? ` style="object-position:${esc(D.pos)}"` : ""} loading="lazy" decoding="async">` : ""}</${panna ? "a" : "div"}>` : ""}
<div class="g-rintro">${upar ? `<p class="g-rupar">${esc(upar)}${D.count ? ` <small>${esc(D.count)}</small>` : ""}</p>` : ""}<h2>${esc(h2)}${D.count && !upar ? ` <small>${esc(D.count)}</small>` : ""}</h2><p>${esc(v(D.intro))}</p>${panna ? `<a class="g-rpanna" href="${panna}">${t.panna} ${teer(LG === "ur" ? "M15 5 8 12l7 7" : "m9 5 7 7-7 7")}</a>` : ""}${(D.links || []).length ? `<p class="g-rlink">${D.links.map(l => `<a href="${esc(href(l.url))}"${bahar(l.url)}>${esc(v(l.t))}</a>`).join("")}</p>` : ""}</div></header>`;
  const patri = (a, b) => `<div class="g-patri${a ? " g-ulti" : ""}" role="group" aria-label="${t.patri}">${R.slice(a, b).map((r, k) => `<button type="button" class="g-patt" data-i="${a + k}" aria-controls="rp-${a + k}" aria-pressed="${!(a + k)}">${naam(v(r.place) ? r.place : r.pub)}${v(r.ank) ? `<em>${esc(v(r.ank))}</em>` : ""}</button>`).join("")}</div>`;
  return `<section class="g-room g-rapat${D.roop === "meel" ? " g-meel" : ""}" id="r-rapat">${sir}
${n > 1 ? patri(0, adha) : ""}
<div class="g-manch" aria-live="polite">${R.map((r, i) => `<article class="g-saar${i ? "" : " on"}" id="rp-${i}"><div><p class="g-rthik">${[v(r.place), v(r.sub)].filter(Boolean).map(esc).join(t.sep)}</p>
<h3><a href="${esc(href(r.url))}"${bahar(r.url)}>${esc(v(r.h))}</a></h3></div><div><p class="g-rsaar">${esc(v(r.dek))}</p>
<p class="g-rpub"><a href="${esc(href(r.url))}"${bahar(r.url)}>${v(r.cta) ? esc(v(r.cta)) : `${t.puri}: ${esc(v(r.pub))}`}</a><span>${[kab(r.date), r.lang && r.lang !== LG ? t.bhasha[r.lang] : ""].filter(Boolean).map(esc).join(" · ")}</span></p></div></article>`).join("")}
${n > 1 ? `<p class="g-rnav"><button type="button" data-d="-1" aria-label="${t.pichhli}">${teer("M15 5 8 12l7 7")}</button><b><span>1</span>/${n}</b><button type="button" data-d="1" aria-label="${t.agli}">${teer("m9 5 7 7-7 7")}</button></p>` : ""}</div>
${adha < n ? patri(adha, n) : ""}
${v(D.fine) ? `<p class="g-rfine">${esc(v(D.fine))}</p>` : ""}</section>`;
}

function top(c) {
  const t = X[c.LG], { T, esc } = c;
  return `<div class="g-top" id="top"><p class="g-kona">${esc(c.dayLabel(c.today.date))}</p><p class="g-kona g-kona2">${esc(T.tagline)}</p>
<div class="g-path"><svg class="g-sky" aria-hidden="true"><g id="dhaga"></g></svg><i id="sun"></i>
<nav aria-label="${t.chuno}">${Object.keys(KRAM).map(k => `<button type="button" id="b-${k}" data-p="${k}" title="${t.pahar[k][1]}">${t.pahar[k][0]}</button>`).join("")}</nav></div>
<h1 class="g-mh"><span class="g-mast"><span>${c.mast}</span></span></h1><canvas id="gl" data-mask="/media/mast-${c.LG}.webp?v=${c.AV}" aria-hidden="true"></canvas><div id="grab" title="${t.grab}"></div></div>
<div class="g-bar"><nav class="g-cats" aria-label="${T.cats}">${c.cats}</nav>
<div class="g-ctl">${c.ctl.live}${c.ctl.langs}${c.ctl.search}<details class="g-menu"><summary aria-label="${t.menu}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg></summary>
<div class="g-pat"><p>${esc(c.dayLabel(c.today.date))}</p><div class="g-aks"><span>${t.size}</span>${c.ctl.smaller}${c.ctl.bigger}</div>${c.ctl.theme}${c.ctl.who}<a href="/bhejiye/">${t.bhejo}</a>${c.mohalla ? `<a href="${c.mohalla}" target="_blank" rel="noopener">${t.moh.h}</a>` : ""}<a href="${c.PRE}/purane/">${T.archive}</a>${c.ctl.support}</div></details></div></div>`;
}

function rooms(c) {
  const t = X[c.LG], { T, esc, href, today, LG, PRE } = c;
  const room = (k, inner, tag = "section") => `<${tag} class="g-room g-${k}" id="r-${k}">${inner}</${tag}>`;
  const head = (h, p) => `<header class="g-sh"><h2>${h}</h2>${p ? `<p>${p}</p>` : ""}</header>`;
  const sec = k => head(T.sec[k][0], T.sec[k][1]);
  const pic = a => { const s = c.imgSrc(a); return s ? `<img src="${esc(s)}" alt="" loading="lazy" decoding="async">` : c.art(a); };
  const R = [];

  if (c.upar.trim()) R.push(`<div id="r-upar" class="wrap g-upar">${c.upar}</div>`);

  if (c.ghatak) R.push(c.ghatak);
  if (c.lekha) R.push(c.lekha);
  /* 1 जनवरी 2027: काशीनाथ सिंह (id="r-kashi") और ज्योति शोभा की कहानी (id="r-kahani"); जगह KRAM में */
  if (c.kahani) R.push(c.kahani);

  /* आमुख */
  const L = c.L, src = c.imgSrc(L), aaj = new Set(today.items.map(a => a.photo && a.photo.src).filter(Boolean));
  const inPool = ["shaam", "raat"].some(k => POOL[k].some(p => p.src === src));
  const fig = (k, html, cap, pos) => `<figure class="g-fig g-f-${k}"${pos ? ` style="--pos:${pos}"` : ""}>${html}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  const lib = k => { const p = tasveer(k, today.date, aaj, src); return fig(k, `<img src="${p.src}" alt="${esc(p.alt[LG])}" decoding="async" loading="lazy">`, `${t.symb}: ${t.photo}`, p.pos); };
  const subah = inPool ? lib("subah") : fig("subah", src ? `<img src="${esc(src)}" alt="" decoding="async" loading="lazy">` : c.art(L), L.photo ? c.credit(L) : "");
  const ank = (L.ank || []).slice(0, 3), [h1, h2] = c.splitHead(L.h);
  const pc = v => { const m = /^(\d+(?:\.\d+)?)\s*(?:%|फ़ीसदी|प्रतिशत)$/.exec(v); return m && +m[1] <= 100 ? m[1] + "%" : ""; };
  /* आमुख में `roop` हो तो उसकी अपनी प्रस्तुति: src/amukh-khaas.js */
  if (c.AK.on(L)) R.push(c.AK.front(c));
  else R.push(room("sawal", `<div class="g-in">
<div class="g-q"><small>${c.kick}${L.sawal ? ` · ${T.question}` : ""}</small><p>${esc(L.sawal || L.dek)}</p></div>
<a class="g-lekh" href="${href(L)}"><h2><b>${esc(h1)}</b> ${esc(h2 || "")}</h2>${L.sawal ? `<p>${esc(L.dek)}</p>` : ""}<small>${esc(L.by)} · ${esc(L.pub)} · ${T.read(c.readMin(L))}, ${T.listen(c.listenMin(L))}</small></a>
${subah}${lib("shaam")}${lib("raat")}
${ank.length ? `<dl style="--n:${ank.length}">${ank.map(([v, d]) => `<div class="${pc(v) ? "pc" : ""}${String(v).length > 9 ? " g-lamba" : ""}"${pc(v) ? ` style="--v:${pc(v)}"` : ""}><dt>${esc(v)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>` : ""}</div>`).replace('class="g-room g-sawal', `class="g-room g-sawal${ank.length ? "" : " g-noank"}`));

  /* `alag`: जिस तारीख़ के अंक में रचना का अपना अलग ब्लॉक है, उस दिन वह इन कार्डों में नहीं आती */
  /* हमसफ़र: डाक के कार्ड, एक बड़ा, तीन छोटे, और एक ख़ाली, पाठक के नाम */
  const W = c.HS.ALL.filter(c.HS.has(LG)).filter(w => w.alag !== today.date && !(c.pattiyan && w.roop === "kashi")).slice(0, 4).map(w => c.HS.loc(w, LG));
  const bada = W.findIndex(w => w.pull && w.photo); if (bada > 0) W.unshift(W.splice(bada, 1)[0]);
  const V = c.VH.bandItem(LG);
  const vImg = V && (V.bandPhoto || V.photo);
  R.push(room("ham", head(LG === "ur" ? "ہم سفر" : LG === "en" ? "Hamsafar" : "हमसफ़र", t.hamSub) + `<div class="g-daak">` + W.map((w, i) => {
    const im = (w.images || [])[0];
    return `<a href="${c.HS.url(w, LG)}">${im ? `<img src="${esc(im.src)}" alt="" loading="lazy" decoding="async">` : ""}${w.photo ? `<i class="g-tikat"><img src="${esc(w.photo)}" alt="${esc(w.by)}" loading="lazy" decoding="async"></i>` : ""}${i === 0 && w.pull ? `<q>${esc(w.pull)}</q>` : ""}<h3>${esc(w.h)}</h3><small>${esc(w.by)}</small></a>`;
  }).join("") + `<a class="g-khali" href="/bhejiye/"><i class="g-tikat"><span>${t.khT}</span></i><b>${t.khH}</b><span>${t.khP}</span><em>${t.bhejo}</em></a></div>`
    + (V ? (c.VH.bandItems ? c.VH.bandItems(LG) : [V]).map(V => { const vImg = V.bandPhoto || V.photo; return `<a class="g-dev" href="${c.VH.url(V, LG)}">${vImg ? `<img src="${esc(vImg)}" alt=""${V.bandPos ? ` style="object-position:${esc(V.bandPos)}"` : ""} loading="lazy" decoding="async">` : "<i></i>"}<span><small>${esc(V.tagText)} · ${esc(V.by)}</small><h3>${esc(V.h)}</h3></span></a>`; }).join("") : "")
    + `<p class="g-sab"><a href="${PRE}/hamsafar/">${t.hamAll}</a></p>`));

  if (c.khaas.trim()) R.push(`<div id="r-khaas" class="wrap g-khaas">${c.khaas}</div>`);

  /* कल का कच्चा चिट्ठा: तारीख़ नहीं, बस कल या परसों */
  const din = a => { const m = /\d{1,2}/.exec(a.date || ""); if (!m) return ""; for (let i = 0; i < 3; i++) if (new Date(Date.parse(today.date) - i * 864e5).getUTCDate() === +m[0]) return t.sep + t.kal[i]; return ""; };
  if (c.khabar.length) R.push(room("chittha", sec("khabar") + `<div class="g-lifafa">${c.khabar.map((a, i) => `<a href="${href(a)}" style="${phata(c.dayNo(today.date) * 31 + i)}"><i class="g-resha"></i><span class="g-chhed"><i></i><span class="g-matn"><h3>${esc(a.h)}</h3><small>${esc(a.pub)}${din(a)}</small></span></span></a>`).join("")}</div>`));

  /* ज़मीन के मोर्चे: तख़्ती पर मांग; `tag` (जैसे "धरने का सातवां दिन") हो तो हाथ की लिखावट में */
  if (c.jan.length) R.push(room("morche", head(T.sec.jan[0], c.jan.every(a => a.ask) && t.morche(c.jan.length) || T.sec.jan[1]) + `<div class="g-takht">${c.jan.map((a, i) => `<a href="${href(a)}" style="--s:${khane(c.jan.length, i)}"><span class="g-board"><small>${esc(a.state || "")}</small><strong>${esc(a.ask || a.h)}</strong>${a.tag ? `<em>${esc(a.tag)}</em>` : ""}</span><span class="g-pole"></span><span class="g-who"><b>${esc(a.place || a.pub)}</b>${esc(a.ask ? a.h : a.dek)}</span></a>`).join("")}</div>`));

  if (c.vichar.length) R.push(room("nazar", sec("vichar") + `<div class="g-parche">${c.vichar.map((a, i) => `<article style="--s:${khane(c.vichar.length, i)}"><a href="${href(a)}">${pic(a)}<b>${esc(a.pub)}</b><h3>${esc(a.h)}</h3><p>${esc(a.dek)}</p></a><small>${esc(a.by)} · ${c.saveBtn(a)}</small></article>`).join("")}</div>`));

  R.push(rapat(c));

  /* कार्टून: चौखटा हमेशा बराबर, कार्टून चाहे जिस नाप का हो */
  const D = c.toon;
  if (D) R.push(room("toon", head(esc(D.h), esc(D.dek)) + `<div class="g-wall n${D.cards.length}">${D.cards.map(x => `<a href="${x.url}"><img src="${x.img}" width="${x.w}" height="${x.hgt}" alt="${esc(x.alt)}" loading="lazy" decoding="async"><span><b>${esc(x.t)}</b>${esc(x.by)}</span></a>`).join("")}</div>`));

  /* गांव-जवार: भीतर का pariband खंड scripts/verify-publishing.js जांचता है */
  if (c.pari.length) R.push(room("gaon", sec("pari") + `<section class="pariband">${c.pari.map((a, i) => `<article class="${i ? "g-aurgaon" : "g-duo"}"><a href="${href(a)}" tabindex="-1" aria-hidden="true">${pic(a)}</a><div><a href="${href(a)}"><h3>${esc(a.h)}</h3><p>${esc(a.dek)}</p></a>${!i && a.sawal ? `<p class="g-ask">${esc(a.sawal)}</p>` : ""}<small>${esc(a.pub)}${a.photo ? " · " + c.credit(a) : ""} · ${c.saveBtn(a)}</small></div></article>`).join("")}</section>`, "div"));

  if (c.vid) R.push(room("film", head(T.sec.video[0], T.sec.video[1].split(/[:：]/)[0]) + `<a class="g-duo" href="${href(c.vid)}"><img src="${esc(c.ytThumb(c.vid))}" alt="" loading="lazy" decoding="async"><span><h3>${esc(c.vid.h)}</h3><p>${esc(c.vid.dek)}</p><small>${esc(c.vid.by)}${c.vid.dur ? ` · ${esc(c.vid.dur)}${/[:\p{L}]/u.test(c.vid.dur) ? "" : " " + t.min}` : ""}</small></span></a>`));

  const q = W.slice(1).find(w => w.pull && w.kind === "kavita") || W.slice(1).reverse().find(w => w.pull);
  if (c.lits.length) R.push(room("sarai", (q ? `<a class="g-chand" href="${c.HS.url(q, LG)}"><q>${esc(q.pull)}</q><small>${esc(t.se(q.by, q.h))}</small></a>` : "") + sec("sahitya") + `<div class="g-kitab">${c.lits.map((a, i) => `<article class="${khane(c.lits.length, i) > 2 ? "g-chauda" : ""}" style="--s:${khane(c.lits.length, i)}"><a href="${href(a)}"><span class="g-jild"><h3>${esc(a.h)}</h3>${pic(a)}</span><p>${esc(a.dek)}</p></a><small>${esc(a.by)} · ${esc(a.pub)} · ${c.saveBtn(a)}</small></article>`).join("")}</div>`));

  if (c.mohalla) { const m = t.moh, B0 = BAHAS[0], u = B => c.mohalla + B[1];
    R.push(room("moh", `<header><h2>${m.h}</h2><p>${m.p}</p></header>
<div class="g-chauk"><canvas id="bheed" aria-hidden="true"></canvas><p class="g-gin"><b id="m-n">${B0[0]}</b>${m.gin}</p></div>
<div class="g-bahas"><a id="m-a" href="${u(B0)}" target="_blank" rel="noopener"><h3 id="m-h">${esc(B0[2][LG][0])}</h3><small id="m-b">${esc(B0[2][LG][1])}</small></a>
<p class="g-aur">${m.aur}</p><div class="g-chuno" role="group" aria-label="${m.aur}">${BAHAS.map((B, i) => `<button type="button" data-n="${B[0]}" data-h="${esc(B[2][LG][0])}" data-b="${esc(B[2][LG][1])}" data-u="${u(B)}" aria-label="${esc(B[2][LG][0])}, ${B[0]} ${m.tip}" aria-pressed="${!i}">${B[0]}</button>`).join("")}</div>
<a class="g-chalo" href="${c.mohalla}" target="_blank" rel="noopener">${m.cta}</a></div>`)); }

  if (c.kashi) R.unshift(c.kashi);
  if (c.ghalib) R.unshift(c.ghalib); // 2 जनवरी 2027: सबसे ऊपर (मालिक, 1 जनवरी 2027)
  if (c.patti) R.push(c.patti);
  R.push(`<div id="r-judo" class="wrap g-judo">${c.connect}</div>`);
  if (c.pattiyan) R.push(c.pattiyan);
  return R.join("\n") + `<script>DKP.saja(DKP.pehla)</script>`;
}
module.exports = { top, rooms, headScript };

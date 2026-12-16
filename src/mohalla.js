/* मोहल्ला लाइव: होमपेज पर सबसे नीचे, हमसफ़र के ठीक बाद, एक पुराने पते की तख़्ती (मालिक का आदेश, 16 दिसंबर 2026)
   मोहल्ला लाइव (2009-2017) अविनाश दास का हिंदी बहस-मंच था। डोमेन किसी और के हाथ गया, लेख ग़ायब हो गये;
   इंटरनेट आर्काइव की प्रतियों से बहाल होकर अब https://mohallalive.pages.dev पर है।
   चालू/बंद: data/mohalla-live.json में active (false करने पर पट्टी नहीं बनती), चाहें तो until (YYYY-MM-DD)।
   डिज़ाइन: चूने से पुती मोहल्ले की दीवार पर तामचीनी की नीली तख़्ती (हिंदी, अंग्रेज़ी, उर्दू, जैसी पुरानी दिल्ली
   की तख़्तियां होती हैं), "बहाल" की मुहर, और नीचे साल-दर-साल लेखों से बना मोहल्ला: हर मकान एक साल,
   ऊंचाई उस साल के लेख, खिड़कियों की बत्तियां एक-एक कर फिर जलती हैं। */
const fs = require("fs");

const YEARS = [[2009, 801], [2010, 1017], [2011, 780], [2012, 515], [2013, 263], [2014, 37], [2015, 65], [2016, 1], [2017, 7]];

const T = {
  hi: {
    kick: "एक पुराना पता", stamp: ["बहाल", "इंटरनेट आर्काइव से"],
    lane: "बहस वाली गली · 2009-2017",
    h: ["बहस के एक ", "पुराने मोहल्ले", " का पता अब भी बचा है"],
    dek: "2009 से 2017 तक मीडिया, सिनेमा, समाज और साहित्य पर हिंदी की कुछ सबसे गरम, सबसे खुली बहसें यहीं होती थीं। फिर दरवाज़े पर किसी और का नाम लग गया और लेख कहीं खो गये। इंटरनेट आर्काइव की बची हुई प्रतियों से पूरा मोहल्ला अब फिर से बसाया गया है, अपनी सारी असहमतियों के साथ।",
    stats: [["3,486", "लेख"], ["20,014", "टिप्पणियां"], ["39", "श्रेणियां"], ["9", "साल"]],
    cta: "मोहल्ले में दाख़िल होइए",
    chalk: "मकान वही, बस पता नया है",
    poster: ["सबसे गरम बहस", "विदेशी कॉर्पोरेट कंपनियां: शोषण की नयी कहानी", "30 मार्च 2010 · 176 टिप्पणियां"],
    sky: "साल-दर-साल: हर मकान एक साल, ऊंचाई उस साल छपे लेखों जितनी",
    fine: "अविनाश दास का बसाया मोहल्ला, आर्काइव संस्करण। लेखों के अधिकार उनके लेखकों के पास।",
    aria: "मोहल्ला लाइव का आर्काइव खोलिए (नयी खिड़की में)"
  },
  en: {
    kick: "An old address", stamp: ["Restored", "via Internet Archive"],
    lane: "Argument Lane · 2009-2017",
    h: ["An ", "old neighbourhood", " of argument still has its address"],
    dek: "From 2009 to 2017, some of Hindi's fiercest, most open debates on media, cinema, society and literature happened here. Then someone else's name went up on the door and the writing vanished. Rebuilt from the copies the Internet Archive kept, the whole mohalla stands again, every disagreement intact.",
    stats: [["3,486", "articles"], ["20,014", "comments"], ["39", "categories"], ["9", "years"]],
    cta: "Step into the mohalla",
    chalk: "Same house, new address",
    poster: ["The hottest debate", "Foreign corporations: a new story of exploitation", "30 March 2010 · 176 comments"],
    sky: "Year by year: each house is a year, as tall as the articles published in it",
    fine: "The mohalla Avinash Das built, archive edition. Articles remain the copyright of their writers.",
    aria: "Open the Mohalla Live archive (new window)"
  },
  ur: {
    kick: "ایک پرانا پتہ", stamp: ["بحال", "انٹرنیٹ آرکائیو سے"],
    lane: "بحث والی گلی · 2009-2017",
    h: ["بحث کے ایک ", "پرانے محلے", " کا پتہ اب بھی باقی ہے"],
    dek: "2009 سے 2017 تک میڈیا، سنیما، سماج اور ادب پر ہندی کی کچھ سب سے گرم اور کھلی بحثیں یہیں ہوتی تھیں۔ پھر دروازے پر کسی اور کا نام لگ گیا اور تحریریں کہیں کھو گئیں۔ انٹرنیٹ آرکائیو کی بچی ہوئی نقلوں سے پورا محلہ اب پھر سے بسایا گیا ہے، اپنی تمام نااتفاقیوں کے ساتھ۔",
    stats: [["3,486", "مضامین"], ["20,014", "تبصرے"], ["39", "زمرے"], ["9", "سال"]],
    cta: "محلے میں داخل ہوئیے",
    chalk: "مکان وہی، بس پتہ نیا ہے",
    poster: ["سب سے گرم بحث", "غیر ملکی کارپوریٹ کمپنیاں: استحصال کی نئی کہانی", "30 مارچ 2010 · 176 تبصرے"],
    sky: "سال بہ سال: ہر مکان ایک سال، اونچائی اس سال کے مضامین جتنی",
    fine: "اویناش داس کا بسایا محلہ، آرکائیو ایڈیشن۔ مضامین کے حقوق ان کے مصنفین کے پاس۔",
    aria: "محلہ لائیو کا آرکائیو کھولیے (نئی کھڑکی میں)"
  }
};

module.exports = function ({ esc, IST_TODAY }) {
  const F = "data/mohalla-live.json";
  const C = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, "utf8")) : { active: false };
  const on = C.active !== false && (!C.until || IST_TODAY <= C.until) && (!C.from || IST_TODAY >= C.from);
  const URL = C.url || "https://mohallalive.pages.dev/";

  /* मोहल्ला: हर साल एक मकान। ऊंचाई लेखों के अनुपात में, खिड़कियां उतनी जितनी ऊंचाई में समाएं */
  const max = Math.max(...YEARS.map(y => y[1]));
  let w = 0;
  const houses = YEARS.map(([yr, n], i) => {
    const pct = Math.round(24 + (n / max) * 76);         // 24% से 100%
    const rows = Math.max(1, Math.floor((pct - 12) / 12));
    const win = Array.from({ length: rows * 3 }, (_, k) => `<i${rows > 2 && (w + k) % 9 === 4 ? ' class="off"' : ""} style="--d:${(((w++) * 37) % 29) * 0.11 + 0.3}s"></i>`).join("");
    const roof = i === 1 ? " ml-tank" : i === 0 ? " ml-ant" : i === 3 ? " ml-dish" : i === 2 ? " ml-kite" : "";
    return `<li class="ml-h${roof}" style="--h:${pct}%"><b>${n.toLocaleString("en-IN")}</b><span class="ml-bd"><span class="ml-win">${win}</span><span class="ml-door"></span></span><small><em>${String(yr).slice(0, 2)}</em>${String(yr).slice(2)}</small></li>`;
  }).join("");

  function band(lg = "hi") {
    if (!on) return "";
    const X = T[lg] || T.hi;
    return `<section class="mohalla" aria-label="${esc(X.aria)}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@600&text=${encodeURIComponent("محلہ لائیو")}&display=swap">
<a class="ml-a" href="${esc(URL)}" target="_blank" rel="noopener" aria-label="${esc(X.aria)}">
  <span class="ml-wall">
    <span class="ml-left">
      <span class="ml-plate" aria-hidden="true">
        <span class="ml-pin ml-pin-l"></span><span class="ml-pin ml-pin-r"></span>
        <span class="ml-rust r1"></span><span class="ml-rust r2"></span><span class="ml-rust r3"></span>
        <span class="ml-in">
          <span class="ml-lane">${esc(X.lane)}</span>
          <span class="ml-name">मोहल्ला लाइव</span>
          <span class="ml-tri"><span lang="en">MOHALLA LIVE</span><i></i><span lang="ur" class="ml-ur">محلہ لائیو</span></span>
          <span class="ml-url">mohallalive.pages.dev</span>
        </span>
        <span class="ml-stamp"><b>${esc(X.stamp[0])}</b><small>${esc(X.stamp[1])}</small></span>
      </span>
      <span class="ml-notes" aria-hidden="true">
        <span class="ml-poster"><small>${esc(X.poster[0])}</small><b>${esc(X.poster[1])}</b><em>${esc(X.poster[2])}</em></span>
        <span class="ml-chalk">${esc(X.chalk)}</span>
      </span>
    </span>
    <span class="ml-tx">
      <span class="ml-k">${esc(X.kick)}</span>
      <strong class="ml-h1">${esc(X.h[0])}<span>${esc(X.h[1])}</span>${esc(X.h[2])}</strong>
      <span class="ml-dek">${esc(X.dek)}</span>
      <span class="ml-st">${X.stats.map(([n, l]) => `<span><b>${esc(n)}</b>${esc(l)}</span>`).join("")}</span>
      <span class="ml-cta">${esc(X.cta)} <i aria-hidden="true">${lg === "ur" ? "←" : "→"}</i></span>
    </span>
  </span>
  <span class="ml-street">
    <span class="ml-skyk">${esc(X.sky)}</span>
    <ol class="ml-sky" aria-hidden="true">${houses}</ol>
    <span class="ml-fine">${esc(X.fine)}</span>
  </span>
</a>
<script>(function(){var m=document.currentScript.parentNode;if(!("IntersectionObserver" in window))return;m.classList.add("ml-wait");var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){m.classList.remove("ml-wait");o.disconnect()}},{threshold:.2});o.observe(m.querySelector(".ml-street"))})();</script>
</section>`;
  }
  return { band, on };
};

/* शंकरानंद की आठ कविताएं (2 जनवरी 2027): एक ही लकीर पहली कविता से आठवीं तक चलती है, हर कविता पर उसका चित्र बनाती है,
   और कविता के बायें (उर्दू में दायें) हाशिये में उसी कविता के रूप में उतरती है: सूची के ख़ाने, टांके, ईंटें, स्याही, टूटी डोर, मेड़ की घास, सीधी सपाट रेखा, कंपन।
   हमसफ़र की रचना में `roop: "lakeer"` हो तो src/hamsafar.js यही रूप लगाता है। रेखाएं data/lakeer.json, रंग public/media/lakeer/, रूप src/lakeer.css। */
const fs = require("fs");
const ver = f => require("crypto").createHash("md5").update(fs.readFileSync(f)).digest("hex").slice(0, 8);
/* हाशिये की लकीर का एक टुकड़ा: चौड़ाई 40, बीच में x=20 पर ऊपर से नीचे जुड़ता है */
const TILE = [
  [72, "M20 0V72M20 22h13v12H20M23 28l4 4 8-12"], [36, "M20 2V20M14 26l12 8M26 26l-12 8"], [48, "M20 0V12H34V24H20V36H6V46H20V48"],
  [120, "M20 0C16 30 24 50 20 72S18 100 20 120"], [64, "M20 0C20 12 11 12 11 24V40C11 52 20 52 20 64M20 0C20 12 29 12 29 24V34M29 42V46C29 54 20 54 20 64"],
  [56, "M20 0V56M20 30C14 26 10 20 8 12M20 30C26 26 30 20 32 12M20 50C15 47 12 42 11 37"], [60, "M20 0V60"], [28, "M20 0Q31 7 20 14T20 28"]];
const mask = ([h, d]) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='40' height='${h}' fill='none' stroke='#000' stroke-width='2.6' stroke-linejoin='round'><path d='${d}'/></svg>`).replace(/'/g, "%27")}")`;
module.exports = { main(w, lg, { esc, stanza }) {
  const L = JSON.parse(fs.readFileSync("data/lakeer.json", "utf8"));
  return `<link rel="stylesheet" href="/lakeer.css?v=${ver("src/lakeer.css")}"><div class="lk">${w.poems.map((p, i) => `<section class="lk-k" aria-labelledby="poem-${i + 1}"><div class="lk-c" aria-hidden="true"><img src="/media/lakeer/rang-${i + 1}.webp" alt="" width="1280" height="563" loading="lazy" decoding="async"><svg viewBox="0 0 1000 440"><path class="m" pathLength="1" d="${L[i].m}"/><path class="d" d="${L[i].d}"/>${L[i].c ? `<path class="c" d="${L[i].c}"/>` : ""}</svg></div>
<div class="lk-p" style='--m:${mask(TILE[i])};--h:${TILE[i][0]}px'><h2 id="poem-${i + 1}"><i>${i + 1}</i>${esc(p.h)}</h2>${p.stanzas.map(stanza).join("")}</div></section>`).join("")}<span class="lk-ant" aria-hidden="true"></span></div>
<script>(function(){var k=document.querySelectorAll(".lk-c");if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion:reduce)").matches)return;var o=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add("on");o.unobserve(x.target)}})},{threshold:.25});k.forEach(function(c){if(c.getBoundingClientRect().top>innerHeight*.8){c.classList.add("ruko");o.observe(c)}})})()</script>`;
} };

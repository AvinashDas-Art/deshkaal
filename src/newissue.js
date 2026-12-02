/* नया अंक: किसी ख़ास तारीख़ पर होमपेज का "इस अंक में नया क्या है" पन्ना (data/newissue.json)
   सिर्फ़ तय तारीख़ (IST) को दिखता है, उसके बाद अपने आप ग़ायब। रंग-पैलेट और मास्टहेड नहीं बदलते:
   वही काग़ज़, गेरुआ, लाल, नीला, हल्दी। तीन भाषाएं फ़ाइल के भीतर। */
const fs = require("fs");

module.exports = function ({ esc, IST_TODAY }) {
  const f = "data/newissue.json";
  let N = null;
  try { N = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null; } catch { N = null; }
  const on = !!(N && N.active !== false && N.date === IST_TODAY);
  const L = (o, lg) => (o && (o[lg] || o.hi)) || "";
  const P = lg => (lg === "hi" ? "" : "/" + lg);
  const NUM = ["01", "02", "03", "04", "05", "06", "07", "08"];
  const TONE = ["lal", "neel", "haldi", "geru"];

  /* सबसे ऊपर की पतली पट्टी */
  function ribbon(lg = "hi") {
    if (!on) return "";
    return `<aside class="ni-rib" aria-label="${esc(L(N.ribbon, lg))}"><span class="ni-rib-dot" aria-hidden="true"></span><b>${esc(L(N.ribbon, lg))}</b><a href="#ni-anka">${esc(L(N.ribbonGo, lg))} <span aria-hidden="true">↓</span></a></aside>`;
  }

  /* अंक की सूची: टिकटों जैसे खाने */
  function band(lg = "hi") {
    if (!on) return "";
    const tiles = (N.tiles || []).map((t, i) => {
      const href = (t.i18n ? P(lg) : "") + t.href;
      const img = t.img ? `<span class="ni-img"><img src="${esc(t.img)}" alt="" loading="lazy"${t.w ? ` width="${t.w}" height="${t.h}"` : ""}></span>` : "";
      return `<a class="ni-t ni-${TONE[i % TONE.length]}${t.img ? " has-img" : ""}" href="${esc(href)}">
        <span class="ni-no" aria-hidden="true">${NUM[i] || i + 1}</span>
        ${img}
        <span class="ni-k">${esc(L(t.k, lg))}</span>
        <span class="ni-h">${esc(L(t.h, lg))}</span>
        <span class="ni-p">${esc(L(t.p, lg))}</span>
        <span class="ni-go" aria-hidden="true">${lg === "ur" ? "←" : "→"}</span>
      </a>`;
    }).join("");
    return `<section class="ni" id="ni-anka" aria-labelledby="ni-h">
      <div class="ni-head">
        <p class="ni-date"><b>${esc(N.day)}</b><span>${esc(L(N.month, lg))}</span></p>
        <div class="ni-title">
          <p class="ni-kick">${esc(L(N.kicker, lg))}</p>
          <h2 id="ni-h">${esc(L(N.h, lg))}</h2>
          <p class="ni-sub">${esc(L(N.sub, lg))}</p>
        </div>
      </div>
      <div class="ni-grid">${tiles}</div>
      <p class="ni-foot">${esc(L(N.foot, lg))}</p>
    </section>`;
  }

  return { ribbon, band, on };
};

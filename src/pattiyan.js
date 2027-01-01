/* होमपेज के सबसे नीचे तीन छोटी पट्टियां: काशीनाथ सिंह, खेला, ऋत्विक घटक (मालिक का आदेश, 1 जनवरी 2027)।
   2 जनवरी 2027 के अंक से, कोई आख़िरी तारीख़ नहीं। हर पट्टी का पाठ और चित्र उसी रचना की फ़ाइल से आता है: src/kashi.js, src/kahani.js, src/ghatak.js का patti()।
   पट्टी जोड़नी या हटानी हो तो नीचे की सूची बदलिए। कमरे की जगह src/ghar.js के KRAM में (pattiyan, सबसे आख़िर)। रूप: src/pattiyan.css। */
const fs = require("fs"), SE = "2027-01-02";
module.exports = function ({ KS, KH, RG, HS, LATEST }) {
  const on = LATEST >= SE;
  const ver = require("crypto").createHash("md5").update(fs.readFileSync("src/pattiyan.css")).digest("hex").slice(0, 8);
  const L = { hi: "देशकाल की ख़ास प्रस्तुतियां", en: "Special presentations from Deshkaal", ur: "دیش کال کی خاص پیشکشیں" };
  const room = lg => {
    if (!on) return "";
    const P = [KS.patti(HS, lg), KH.patti(lg), RG.patti(lg, true)].filter(Boolean);
    return P.length ? `<section class="pattiyan" id="r-pattiyan" aria-label="${L[lg]}">${P.join("\n")}</section>` : "";
  };
  return { on, room, head: KH.head + RG.head + `<link rel="stylesheet" href="/pattiyan.css?v=${ver}">` };
};

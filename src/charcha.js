// देशकाल की चौपाल: हर लेख के नीचे पाठकों की राय का खंड (स्थिर HTML; राय ब्राउज़र में /api/charcha से आती है)
// इस्तेमाल: charcha({ thread: "lekh:" + id, lg, prompt, v })
const TX = {
  hi: {
    k: "चौपाल", h: "इस लेख पर आपकी बात",
    sub: "पढ़ लिया? अब कहिए। सहमति हो या असहमति, कोई सवाल हो या अपने इलाक़े का कोई अनुभव, देशकाल की चौपाल में हर सधी हुई आवाज़ की जगह है।",
    q: "चौपाल का सवाल", name: "आपका नाम", place: "शहर या क़स्बा", opt: "(चाहें तो)",
    ph: "अपनी बात लिखिए...", send: "चौपाल में रखिए",
    note: "न ईमेल, न पासवर्ड। बस नाम और आपकी बात। गाली, नफ़रत और विज्ञापन वाली राय हटा दी जाती है।",
    nojs: "चौपाल देखने और अपनी बात कहने के लिए ब्राउज़र में जावास्क्रिप्ट चालू कीजिए।",
    loading: "चौपाल सज रही है..."
  },
  en: {
    k: "Chaupal", h: "Your view on this piece",
    sub: "Done reading? Now have your say. Agreement or dissent, a question or something you have seen where you live: every considered voice has a place in Deshkaal's Chaupal.",
    q: "Question for the Chaupal", name: "Your name", place: "Town or city", opt: "(optional)",
    ph: "Write what you think...", send: "Post to the Chaupal",
    note: "No email, no password. Just your name and your words. Abuse, hate and advertising are removed.",
    nojs: "Turn on JavaScript to read the Chaupal and join in.",
    loading: "Setting up the Chaupal..."
  },
  ur: {
    k: "چوپال", h: "اس مضمون پر آپ کی بات",
    sub: "پڑھ لیا؟ اب کہیے۔ اتفاق ہو یا اختلاف، کوئی سوال ہو یا اپنے علاقے کا کوئی تجربہ، دیش کال کی چوپال میں ہر سنجیدہ آواز کی جگہ ہے۔",
    q: "چوپال کا سوال", name: "آپ کا نام", place: "شہر یا قصبہ", opt: "(چاہیں تو)",
    ph: "اپنی بات لکھیے...", send: "چوپال میں رکھیے",
    note: "نہ ای میل، نہ پاس ورڈ۔ بس نام اور آپ کی بات۔ گالی، نفرت اور اشتہار والی رائے ہٹا دی جاتی ہے۔",
    nojs: "چوپال دیکھنے اور اپنی بات کہنے کے لیے براؤزر میں جاوا اسکرپٹ چالو کیجیے۔",
    loading: "چوپال سج رہی ہے..."
  }
};
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

module.exports = function charcha({ thread, lg = "hi", prompt = "", v = "" }) {
  const X = TX[lg] || TX.hi;
  return `<section class="charcha" id="charcha" data-thread="${esc(thread)}" data-lang="${lg}" aria-labelledby="charcha-h">
  <header class="ch-head">
    <p class="ch-k"><span>${X.k}</span></p>
    <h2 id="charcha-h">${X.h} <span class="ch-n" hidden></span></h2>
    <p class="ch-sub">${X.sub}</p>
  </header>
  ${prompt ? `<div class="ch-q"><small>${X.q}</small><p>${esc(prompt)}</p></div>` : ""}
  <form class="ch-form" novalidate hidden>
    <div class="ch-reply-to" hidden><span></span><button type="button" class="ch-x"></button></div>
    <label class="ch-ta"><span class="vh">${X.ph}</span><textarea name="text" rows="4" maxlength="1500" placeholder="${X.ph}" required></textarea></label>
    <div class="ch-who">
      <span class="ch-av" aria-hidden="true">?</span>
      <label><span>${X.name}</span><input name="name" type="text" maxlength="40" autocomplete="name" required></label>
      <label><span>${X.place} <i>${X.opt}</i></span><input name="place" type="text" maxlength="40" autocomplete="address-level2"></label>
    </div>
    <label class="ch-hp" aria-hidden="true">Website<input name="web" type="text" tabindex="-1" autocomplete="off"></label>
    <div class="ch-foot"><p class="ch-note">${X.note}</p><span class="ch-left" aria-hidden="true"></span><button class="btn ch-send" type="submit">${X.send}</button></div>
    <p class="ch-msg" role="status" aria-live="polite"></p>
  </form>
  <p class="ch-loading">${X.loading}</p>
  <div class="ch-bar" hidden></div>
  <ol class="ch-list"></ol>
  <div class="ch-empty" hidden></div>
  <button class="ghost ch-more" type="button" hidden></button>
  <noscript><p class="ch-note">${X.nojs}</p></noscript>
</section>
<script src="/charcha.js${v ? "?v=" + v : ""}" defer></script>`;
};
module.exports.TX = TX;

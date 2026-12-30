// फ़ुर्सत का कोना: लेख के अंत में खेलों का छोटा विज्ञापन (30 दिसंबर 2026 के अंक से)।
// रोज़ एक खेल। मौत, हिंसा और शोक वाली रचनाओं पर नहीं छपता; किसी रचना पर हाथ से रोकना हो तो data/days में उस पर "khel": false,
// और जहां जांच ग़लती से रोक दे वहां "khel": true।
const FROM = "2026-12-30", SINCE = "2026-12-31", HOST = "https://choohabilli.com";
/* रोज़ का क्रम, 31 दिसंबर 2026 से गिना जाता है; 10 से 15 जनवरी पतंगबाज़ी */
const ORDER = ["word", "chess", "sudoku", "ludo", "word", "solitaire", "carrom", "satti"];
const IMG = { chess: "chess", sudoku: "sudoku", ludo: "ludo", solitaire: "sol", carrom: "carrom", satti: "satti", patang: "patang" };
const TX = {
  hi: { k: "फ़ुर्सत का कोना", ad: "विज्ञापन", go: "खेलिए", at: "चूहाबिल्ली पर, मुफ़्त",
    word: ["रोज़ का शब्द", "छह कोशिशें और एक छिपा हुआ शब्द। कल दूसरा मिलेगा।"],
    chess: ["शतरंज", "चार लेवल, बिल्कुल आसान से उस्ताद तक। चाल नहीं आती तो सिखाया भी जाता है।"],
    sudoku: ["सुडोकू", "9 ख़ाने, 9 अंक और एक प्याली चाय।"],
    ludo: ["लूडो", "एक स्क्रीन, चार लोग और वही पुरानी तकरार।"],
    solitaire: ["सॉलिटेयर", "ताश की एक गड्डी और अपनी रफ़्तार।"],
    carrom: ["कैरम", "रानी लीजिए, फिर उसका कवर भी।"],
    satti: ["सत्ती पे सत्ता", "पान की सत्ती किसके पास है? पहली चाल उसी की।"],
    patang: ["पतंगबाज़ी", "मांझा तेज़ है, हवा भी। पेंच लड़ाइए।"] },
  en: { k: "The idle corner", ad: "Advertisement", go: "Play", at: "on ChoohaBilli, free",
    word: ["Word of the Day", "Six tries and one hidden word. Tomorrow brings another."],
    chess: ["Chess", "Four levels, from very easy to master. It teaches you the moves too."],
    sudoku: ["Sudoku", "Nine boxes, nine numbers and a cup of tea."],
    ludo: ["Ludo", "One screen, four people and the same old quarrel."],
    solitaire: ["Solitaire", "One deck of cards, at your own pace."],
    carrom: ["Carrom", "Take the queen, then cover her."],
    satti: ["Satti Pe Satta", "Who holds the seven of hearts? They go first."],
    patang: ["Kite Fight", "Sharp string, good wind. Cross lines."] },
  ur: { k: "فرصت کا کونا", ad: "اشتہار", go: "کھیلیے", at: "چوہا بلی پر، مفت",
    word: ["روز کا لفظ", "چھ کوششیں اور ایک چھپا ہوا لفظ۔ کل دوسرا ملے گا۔"],
    chess: ["شطرنج", "چار لیول، بالکل آسان سے استاد تک۔ چال نہیں آتی تو سکھایا بھی جاتا ہے۔"],
    sudoku: ["سوڈوکو", "9 خانے، 9 ہندسے اور ایک پیالی چائے۔"],
    ludo: ["لوڈو", "ایک اسکرین، چار لوگ اور وہی پرانی تکرار۔"],
    solitaire: ["سولیٹیئر", "تاش کی ایک گڈی اور اپنی رفتار۔"],
    carrom: ["کیرم", "رانی لیجیے، پھر اس کا کور بھی۔"],
    satti: ["ستّی پہ ستّا", "پان کی ستّی کس کے پاس ہے؟ پہلی چال اسی کی۔"],
    patang: ["پتنگ بازی", "مانجھا تیز ہے، ہوا بھی۔ پیچ لڑائیے۔"] }
};
const TILES = { hi: ["कि", "ता", "?"], en: ["B", "O", "?", "K"], ur: ["ک", "ت", "ا", "؟"] };
const GHAM = /मौत|गुमशुदगी|होलोकास्ट|बरसी|स्मृति-शेष|मुठभेड़|मरा |मरी |जले |बांधे गये|मृत्यु|मृतक|मर गय|मरने वाल|मरे|मारे ग|मारा गया|मारी गयी|जान ली|जान गयी|जानें गयीं|हत्या|क़त्ल|क़ातिल|शव|लाश|क़ब्र|अंतिम संस्कार|श्रद्धांजलि|निधन|नहीं रहे|नहीं रहीं|शोक|मातम|बलात्कार|दुष्कर्म|रेप|यौन|ख़ुदकुशी|हमला|हमले|हमलों|बमबारी|बम |युद्ध|जंग |नरसंहार|ग़ज़ा|धमाक|गोली|गोलियां|घात|हिंसा|हिंसक|लिंचिंग|पिटाई|पीटा|पीट-पीट|यातना|टॉर्चर|हिरासत|क़ैद|जेल|दंगा|दंगे|दंगों|भुखमरी|भूख|अनशन|हादस|दुर्घटना|भगदड़|बाढ़|भूकंप|भूस्खलन|हिमस्खलन|ढह|बुलडोज़र|बेदख़ल|विस्थाप|बेघर|कुपोषण|तस्करी|नफ़रत|ख़ून|घायल|ज़ख़्मी|लापता|मलबे|पीड़ित|फांसी|सूखाग्रस्त|सूखा/;
const isGham = a => GHAM.test([a.h, a.dek, (a.body || [])[0] || ""].join(" "));
const gameOf = day => { const md = day.slice(5); if (md >= "01-10" && md <= "01-15") return "patang";
  const n = Math.round((Date.parse(day) - Date.parse(SINCE)) / 864e5); return ORDER[Math.max(0, n) % ORDER.length]; };
/* a = हिंदी वाली मूल रचना (जांच उसी पर), lg = पन्ने की भाषा */
const shows = a => a.day >= FROM && a.khel !== false && (a.khel === true || !isGham(a));
const box = (g, lg = "hi") => {
  const t = TX[lg], [h, s] = t[g];
  const pic = g === "word" ? `<span class="fk-tiles">${TILES[lg].map(c => `<i${/[?؟]/.test(c) ? ' class="q"' : ""}>${c}</i>`).join("")}</span>`
    : `<img src="/media/khel/${IMG[g]}.webp" alt="" width="220" height="150" loading="lazy" decoding="async">`;
  return `<aside class="fursat" aria-label="${t.ad}"><p class="fk-top"><b>${t.k}</b><small>${t.ad}</small></p>
      <a href="${HOST}${lg === "hi" ? "/hi" : lg === "ur" ? "/ur" : ""}/${g}" target="_blank" rel="sponsored noopener" data-khel="${g}"><span class="fk-pic" aria-hidden="true">${pic}</span><span class="fk-txt"><strong>${h}</strong><span>${s}</span><em><b>${t.go}</b> ${t.at}</em></span></a></aside>`;
};
const fursat = (a, lg = "hi") => shows(a) ? box(gameOf(a.day), lg) : "";
/* हमसफ़र: हर रचना पर (पुरानी पर भी), खेल उस दिन का जिस दिन साइट बनी। ग़मगीन रचना की जांच और "khel" की रोक यहां भी। */
const humsafar = (w, lg, day) => w.khel !== false && (w.khel === true || !isGham({ ...w, body: (w.body || []).filter(p => !/^(\[\[|\*$)/.test(p)) })) ? box(gameOf(day), lg) : "";
module.exports = { fursat, humsafar, shows, isGham, gameOf, SINCE };

# देशकाल

**ज़रूरी ख़बरों तक जाती एक पगडंडी** · https://deshkaal.xyz

A daily Hindi website that summarises left-leaning editorials from around the world, with a link to every original.

- `data/days/YYYY-MM-DD.json`: each day's pieces (the only thing the daily run changes)
- `build.js`: builds the static site into `dist/` (`node build.js`, no packages needed)
- `src/`: styles, collage art, reader features
- `public/`: app manifest, offline worker, icons, share image
- `EDITORIAL.md`, `SOURCES.md`, `AUTOMATION.md`: editorial policy, sources, daily playbook

## Hosting
Cloudflare Pages, connected to this repo. Build command `node build.js`, output directory `dist`.

The free plan allows 20,000 files per site, so dated photos older than 10 days in `public/og` and `public/media` are served from a second free Pages project, `deshkaal-photos` (root directory `photos`, build `node build.js`, output `dist`), through `functions/api/_photos.js`. Never delete them from `public/`: that project is built from them.

## चौपाल (लेखों पर पाठकों की राय)
- हर लेख, हमसफ़र, विशेष और विज्ञप्ति के पन्ने के नीचे: `src/charcha.js` (HTML), `src/charcha-client.js` (ब्राउज़र), `functions/api/charcha.js` (API), डेटा Cloudflare D1 की `charcha` तालिका में।
- पाठक को खाता नहीं चाहिए: नाम, शहर (चाहें तो) और बात। जवाब एक स्तर तक, "सहमत" बटन, "संपादक की पसंद"।
- स्पैम से बचाव: छिपा हुआ बॉट-जाल, तीन सेकंड से पहले भेजा फ़ॉर्म, 30 सेकंड की दर-सीमा, दोहराव। कड़ी, फ़ोन नंबर या गाली-नफ़रत के शब्द वाली राय रुक जाती है और संपादक की मंज़ूरी से ही छपती है।
- हर नयी राय का ईमेल `sampark@` (या `CHARCHA_MOD_TO`) पर जाता है, बटन के साथ: छापें, संपादक की पसंद, छिपाएं, मिटाएं।
- वैकल्पिक सेटिंग (Cloudflare Pages > Settings > Variables): `CHARCHA_KEY` (मॉडरेशन लिंक की अपनी कुंजी), `CHARCHA_PREMOD=1` (हर राय पहले संपादक देखें), `CHARCHA_MAIL=0` (ईमेल बंद), `CHARCHA_MOD_TO` (ईमेल का पता)।

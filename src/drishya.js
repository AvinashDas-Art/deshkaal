/* दृश्य: "एक रिपोर्टर, एक साल" के पन्नों के काग़ज़-कटाई वाले चित्र (640x420)। रपट में `drishya: "ganna"` जैसा नाम दें तो वही चित्र लगता है।
   ये प्रतीक-चित्र हैं: किसी असली शख़्स की शक्ल या हादसे का मंज़र नहीं बनाते। */
const N = "#2E3F8F", R = "#1B2559", J = "#7F93D3", H = "#E3B341", L = "#CF3A2E", K = "#D9C7A6", P = "#F7F4EA", I = "#1F2126", T = "#8A5A34", G = "#5C7148", D = "#3F5236";
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const bg = c => `<path fill="${c}" d="M0 0h640v420H0z"/>`;
const c = (x, y, r, f, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${more}/>`;
const b = (x, y, w, h, f, rx = 0, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"${more}/>`;
const p = (d, f, more = "") => `<path d="${d}" fill="${f}"${more}/>`;
const s = (d, col, w, more = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
/* पानी की एक कटी हुई परत, धीरे-धीरे डोलती हुई */
const pani = (y, f, a = 10, i = 0) => `<path class="rp-leh" style="--i:${i}" fill="${f}" d="M-80 ${y}${range(10, k => `q20 ${k % 2 ? a : -a} 40 0t40 0`)}V430H-80z"/>`;
const chaya = x => `<g class="rp-kat">${x}</g>`;

const ganna = bg("#EBD9AE") + c(470, 170, 74, L) + p("M0 300q160-34 320-14t320-16v150H0z", G)
  + range(30, i => { const x = 232 + i * 14.5, h = 170 + (i * 47) % 70, y = 330 + (i * 13) % 22; return `<g class="rp-jhoom" style="--i:${i % 7};transform-origin:${x}px ${y}px">` + s(`M${x} ${y}V${y - h}`, i % 3 ? "#7E9A55" : D, 7) + range(4, k => s(`M${x - 4} ${y - 30 - k * 38}h8`, K, 2)) + p(`M${x} ${y - h + 6}q-34-34-52 4q26-14 52-4q30-40 56-6q-32-10-56 6z`, i % 2 ? D : G) + `</g>`; })
  + p("M0 344q150-30 330-6t310-4v96H0z", T) + s("M330 384l96-16M352 398l70 6M300 372l52 12", "#7E9A55", 8) + s("M352 380l2 9M384 375l2 9M372 399l0 9", K, 2)
  + chaya(p("M52 214q4-22 26-22h112q20 0 24 20l16 74v44H52z", N) + b(70, 212, 56, 52, "#EBD9AE", 6) + b(136, 212, 58, 52, "#EBD9AE", 6) + b(52, 290, 178, 14, H) + c(226, 318, 7, H)) + c(92, 340, 25, I) + c(92, 340, 10, K) + c(206, 340, 25, I) + c(206, 340, 10, K);

const file = (x, y, w, h, i) => chaya(b(x, y, w, h, i % 3 === 1 ? "#C9AE7C" : i % 3 ? "#E4D3B0" : K, 3) + b(x + w * .42, y, 9, h, L) + b(x + 8, y + 5, w * .24, h - 10, P, 1));
const tatbandh = bg("#C5CDEB") + pani(148, J, 9, 1) + pani(186, N, 9, 3)
  + range(6, r => range(3, i => file(-34 + i * 88 - (r % 2) * 30, 176 + r * 34, 84, 31, i + r)) + range(3, i => file(424 + i * 88 + (r % 2) * 30, 176 + r * 34, 84, 31, i + r + 1)))
  + p("M210 178c34 20 26 60 44 96s6 80-30 160h200c-30-66-30-110-14-150s-8-80 22-106c-40 18-180 16-222 0z", N) + s("M262 214q8 90-6 190M318 206q-6 100 2 200M372 214q-14 90 8 190", J, 7) + s("M290 220q4 80-4 170M346 216q-4 90 8 170", P, 4)
  + `<g class="rp-naav">` + chaya(`<g transform="rotate(-14 300 330)">${b(262, 306, 76, 50, P, 2)}${s("M274 320h50M274 332h38", K, 4)}</g>`) + chaya(`<g transform="rotate(18 372 372)">${b(346, 350, 58, 40, K, 2)}${b(368, 350, 8, 40, L)}</g>`) + `</g>`;

const tambu = (x, y, on) => p(`M${x} ${y}l15-24 15 24z`, on ? H : "#35478F") + p(`M${x + 11} ${y}l4-13 4 13z`, on ? L : R);
const tambuGinti = bg(R) + c(552, 66, 30, P) + (() => { let o = ""; for (let r = 0; r < 5; r++) for (let i = 0; i < 19; i++) o += tambu(18 + i * 32, 142 + r * 40, r === 3 && i === 11); return o; })()
  + p("M352 262l33-60 33 60z", H, ' opacity=".18"') + pani(338, N, 8, 0) + pani(366, "#4A5DB3", 8, 2) + pani(394, J, 8, 4);

const int = (x, n) => range(n, i => b(x + (i % 2) * 4, 296 - i * 17, 46, 15, i % 2 ? "#B5482F" : L, 2));
const chauki = bg("#B98A58") + p("M0 0h640v52H0z", "#7C5430") + range(9, i => p(`M${i * 80 - 20} 52l40-30 40 30z`, "#946339")) + b(438, 92, 112, 104, R, 4) + c(502, 134, 18, P) + b(490, 92, 7, 104, "#7C5430")
  + int(124, 5) + int(300, 5) + int(470, 5) + chaya(b(92, 196, 456, 22, "#5E3C1F", 4))
  + chaya(p("M330 196v-34q0-10 10-10h76q10 0 10 10v34z", "#7A3B22")) + p("M356 196v-16q22-20 44 0v16z", I) + `<g class="rp-lau">` + p("M362 196q-4-18 10-28q0 10 8 12q2-14 12-20q8 18 2 36z", H) + p("M371 196q0-10 9-16q8 8 6 16z", L) + `</g>`
  + chaya(p("M336 152q-8-40 6-44h72q14 4 6 44z", I) + b(330, 102, 96, 9, "#3B3E46", 4)) + s("M362 90q-10-16 2-28t0-28M394 90q-10-16 2-28t0-28", P, 5, ' opacity=".6" class="rp-bhaap"')
  + chaya(p("M146 196v-34q-12-22 10-26l62 2 16-24 22-2q14 8 10 18l-22 8-8 26v32h-9v-28h-50v28h-9v-28l-10 0v28z", P) + s("M238 112q4-14 16-16", K, 5) + c(250, 122, 2.6, I))
  + pani(292, J, 7, 1) + pani(326, N, 8, 3) + pani(368, R, 8, 5);

const naav = bg(R) + c(486, 104, 44, H) + p("M0 214q90-26 200-14t240-8 200 8v40H0z", "#121A42") + pani(226, "#26347A", 6, 0) + s("M452 256h70M440 282h92M462 308h50", H, 6, ' opacity=".7" class="rp-chamak"')
  + `<g class="rp-naav">` + chaya(p("M96 246q100 40 236 34t196-52q-20 92-78 104H176q-60-14-80-86z", "#6B4322") + p("M96 246q100 40 236 34t196-52l-4 18q-90 44-196 48T100 264z", "#A06A37")) + s("M200 278v-36M260 283v-40M322 284v-42M384 276v-42", "#6B4322", 7) + chaya(p("M186 246q80 12 216-12l4-14q-120 22-224 12z", K))
  + chaya(p("M462 246q-8-66 46-66 48 0 50 58l10 8h-42q-2-22-26-22-18 0-18 22z", H) + p("M494 208q26-10 60 4l2 20-22 2q-6-14-26-14-8-2-14-12z", I) + s("M474 206q10-16 28-18", P, 4)) + `</g>` + pani(318, N, 9, 2) + pani(362, "#4A5DB3", 9, 4);

const phoneGhar = bg("#F0E2BF") + range(9, i => b(18 + i * 70, 18, 40, 10, T, 3) + b(24 + i * 70, 28, 28, 46, [L, N, H, G, P][i % 5], 4) + b(18 + i * 70, 74, 40, 10, T, 3) + s(`M${38 + i * 70} 84C${38 + i * 70} 170 ${200 + i * 30} 110 ${236 + i * 21} 178`, [L, N, H, G, P][i % 5], 4))
  + chaya(b(218, 150, 204, 300, I, 26) + b(232, 168, 176, 282, "#8FA1DC", 10)) + c(366, 218, 22, P) + p("M232 330q60-24 176-6v96H232z", G) + chaya(p("M262 340v-52h104v52z", "#B98A58") + p("M246 292l68-46 68 46z", H)) + b(302, 304, 26, 36, "#5E3C1F") + s("M384 340v-58", T, 7) + p("M384 292q-36-10-22-34 6-26 34-18 26 10 14 34-6 16-26 18z", D)
  + chaya(p("M424 346q48-26 70 6l70 60v20H424z", "#A8683F") + p("M424 300q44-6 46 16t-46 18zM424 342q50-4 50 18t-50 16z", "#A8683F")) + chaya(p("M218 316q-40-10-52 14l-90 82v20h142z", "#A8683F"));

const pual = bg("#E9C978") + c(134, 118, 56, L) + p("M0 318q200-26 640-6v120H0z", "#A97B3F")
  + chaya(p("M246 286q-34-150 70-196 60-40 150-18 116 16 118 110 14 60-14 104z", H)) + range(44, i => { const x = 268 + (i * 61) % 296, y = 122 + (i * 43) % 150; return s(`M${x} ${y}l${18 + i % 9} ${(i % 5) * 5 - 10}`, i % 3 ? "#B98423" : "#F3D98C", 4); })
  + chaya(b(240, 284, 334, 30, L, 3) + b(240, 306, 334, 12, "#8E241B", 2)) + s("M240 306h-58", I, 8) + range(2, i => c(330 + i * 160, 338, 34, I) + c(330 + i * 160, 338, 14, K))
  + chaya(p("M62 358v-86q-26-10-34-36 24 6 40 2 24-10 96 0 24 4 24 34v86h-14v-56H86v56z", P) + p("M20 236q-14 22-8 38 14 10 30-2l24-30z", P) + p("M100 240q34-4 44 20t-26 24-26-22z", T)) + s("M26 234q-14-10-10-26M50 230q0-14 12-22", I, 5) + c(30, 256, 3, I) + s("M4 284l26-6M6 292l22 2", H, 5) + s("M188 262q14 30 4 62", P, 5);

const ghadi = bg(I) + range(12, r => range(17, i => ((i + r) % 4 ? "" : p(`M${20 + i * 38} ${20 + r * 36}q8-10 16 0-8 10-16 0z`, r % 2 ? "#3A2A2C" : "#2A3050"))))
  + (() => { const cx = 320, cy = 206, r = 150, pt = h => { const a = (h * 30 - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)].map(v => v.toFixed(1)).join(" "); };
    return chaya(c(cx, cy, 172, K) + c(cx, cy, r, P)) + p(`M${cx} ${cy}L${pt(0)}A${r} ${r} 0 1 1 ${pt(8)}z`, H) + p(`M${cx} ${cy}L${pt(8)}A${r} ${r} 0 0 1 ${pt(12)}z`, L) + range(12, h => `<g transform="rotate(${h * 30} ${cx} ${cy})">${b(cx - 4, cy - r + 8, 8, h % 3 ? 14 : 26, I, 3)}</g>`) + `<g class="rp-sui" style="transform-origin:${cx}px ${cy}px">${s(`M${cx} ${cy + 18}V${cy - 112}`, I, 9)}</g>` + s(`M${cx} ${cy}L${cx - 62} ${cy + 36}`, I, 13) + c(cx, cy, 13, L); })()
  + chaya(p("M34 412v-88q0-12 12-12h104q12 0 12 12v88z", N) + s("M76 312v-16q0-8 8-8h28q8 0 8 8v16", H, 8) + b(34, 346, 128, 12, H)) + chaya(b(500, 330, 108, 82, "#B5482F", 14) + s("M524 330q30-50 60 0", K, 9));

const parivar = bg("#8E241B") + range(8, r => range(11, i => c(30 + i * 60 + (r % 2) * 30, 26 + r * 54, 5, "#A8352A")))
  + s("M320 14L210 66M320 14l110 52", K, 4) + c(320, 14, 7, H) + chaya(b(104, 62, 432, 310, H, 8) + b(122, 80, 396, 274, "#B98423", 4)) + b(134, 92, 372, 250, "#C5CDEB")
  + c(446, 142, 26, P) + p("M134 280h372v62H134z", K) + chaya(p("M176 300V198l58-36v36l58-36v36l58-36v138z", N)) + b(350, 214, 96, 86, N) + p("M340 218l58-46 58 46z", L) + b(384, 256, 28, 44, H) + range(3, i => b(192 + i * 52, 226, 32, 26, H, 2)) + b(420, 176, 16, 30, R) + chaya(p("M192 112h22l6 60h-34z", R)) + s("M204 108q-10-14 6-20", P, 7, ' opacity=".8"')
  + range(9, i => c(176 + i * 36, 306, 8, i % 2 ? T : "#5E3C1F") + p(`M${164 + i * 36} 336q0-22 12-22t12 22z`, [L, P, G, H][i % 4]));

const ghadiyal = (x, y, k, f) => `<g transform="translate(${x} ${y}) scale(${k})">${chaya(p("M0 40q40-34 100-28 70-8 118 10l90 2q10-8 16 0t-4 12l-104 8q-30 16-60 16l8 22h-20l-10-20h-54l-10 20H50l8-24Q20 54-58 66 0 58 0 40z", f)) + range(8, i => p(`M${52 + i * 19} 14l7-11 7 11z`, f)) + c(226, 24, 4, H) + s("M240 34h62", P, 2.5, ' stroke-dasharray="3 5"')}</g>`;
const gharial = bg("#F1D9A0") + c(320, 128, 66, L) + p("M0 176q150-30 330-12t310-10v90H0z", G) + pani(206, J, 7, 0) + p("M-10 316q120-66 330-54t330 10v60H-10z", "#E7D2A2") + ghadiyal(270, 214, 1.05, D) + ghadiyal(70, 262, .8, "#6B7A3D")
  + range(5, i => `<ellipse cx="${520 + i * 17 - (i > 2 ? 42 : 0)}" cy="${i > 2 ? 296 : 306}" rx="9" ry="12" fill="${P}"/>`) + pani(340, N, 9, 2) + `<g class="rp-naav">${ghadiyal(150, 330, .7, D)}</g>` + pani(378, "#4A5DB3", 8, 4);

const lehrein = bg(N) + pani(-10, "#26347A", 6, 0) + [[120, 96, 1], [300, 70, .8], [470, 120, 1.1], [214, 196, .9], [372, 216, 1.2], [560, 236, .8], [90, 236, .7]].map(([x, y, k], i) => `<g class="rp-chhalla" style="--i:${i}">${[62, 42, 22].map((r, j) => `<ellipse cx="${x}" cy="${y}" rx="${r * k}" ry="${r * k * .42}" fill="none" stroke="${j ? J : "#5B70C4"}" stroke-width="${3 + j}"/>`).join("")}</g>`).join("")
  + b(0, 350, 640, 70, "#6E4526") + `<g transform="translate(0 -62)">` + p("M0 318q120-44 270-18t370-22v150H0z", T) + p("M0 344q150-34 320-12t320-14v110H0z", "#6E4526") + p("M640 268L330 356l40 64h270z", H, ' opacity=".28"')
  + chaya(`<g transform="rotate(-20 214 372)">${p("M196 344q16-12 30 0 6 24-2 48-12 12-24 0-10-24-4-48z", P)}${s("M200 362q12-12 24 0M212 353v-6", L, 5)}</g><g transform="rotate(24 270 380)">${p("M254 352q16-12 30 0 6 24-2 48-12 12-24 0-10-24-4-48z", P)}${s("M258 370q12-12 24 0M270 361v-6", L, 5)}</g></g>`);

const parishad = bg("#F0E2BF") + c(320, 116, 92, "#E3B341") + chaya(p("M236 150q0-80 84-86 84 6 84 86z", P) + b(314, 38, 12, 30, P) + b(220, 146, 200, 14, K)) + s("M320 40V14", I, 4) + p("M322 12h38l-10 11 10 11h-38z", L)
  + chaya(p("M96 206l224-50 224 50z", P) + b(96, 204, 448, 88, "#E9DDC2")) + range(10, i => b(116 + i * 44, 210, 18, 82, P) ) + b(296, 208, 48, 84, "#5E3C1F", 3) + b(322, 210, 9, 82, I) + p("M331 210v82l12 4V206z", H)
  + range(4, i => b(80 - i * 26, 292 + i * 14, 480 + i * 52, 14, i % 2 ? K : "#C9B58E"))
  + range(46, i => { const r = Math.floor(i / 23), x = 8 + (i % 23) * 28 + r * 14, y = 366 + r * 30; return c(x, y, 10, ["#5E3C1F", T, I][i % 3]) + p(`M${x - 15} ${y + 40}q0-30 15-30t15 30z`, [L, N, G, H, "#A8683F"][i % 5]); });

const mic = (x, y, a, f) => `<g transform="translate(${x} ${y}) rotate(${a})">${chaya(b(-8, 0, 16, 190, I, 7) + b(-26, -14, 52, 34, f, 5) + p("M-19-16v-26q0-20 19-20t19 20v26z", "#4A4D55")) + s("M-14-34h28M-14-46h28", "#7A7D86", 2)}</g>`;
const camera = bg("#3B1512") + p("M60 0l130 0 210 330H200z", H, ' opacity=".2"') + p("M580 0H450L240 330h200z", H, ' opacity=".2"')
  + range(28, i => b(18 + (i * 7) % 9 + (i > 13 ? 498 : 0), 372 - (i % 14) * 19, 108, 16, i % 3 ? "#6B3A2A" : "#7F4A33", 2) + b(66 + (i > 13 ? 498 : 0), 372 - (i % 14) * 19, 8, 16, "#A8352A"))
  + p("M0 388h640v40H0z", "#240B09") + chaya(b(262, 118, 116, 150, L, 18) + b(250, 250, 140, 40, "#A8281E", 12) + b(238, 196, 24, 96, "#8E241B", 10) + b(378, 196, 24, 96, "#8E241B", 10)) + b(262, 290, 14, 90, H) + b(364, 290, 14, 90, H)
  + mic(176, 262, 38, H) + mic(222, 306, 22, N) + mic(286, 330, 8, P) + mic(352, 330, -8, H) + mic(416, 306, -22, G) + mic(464, 262, -38, P);

const dolphin = bg("#C5CDEB") + pani(82, J, 8, 0) + chaya(p("M388 40h170l-22 66H418z", "#6B4322") + b(444, 12, 60, 30, P, 3)) + s("M406 96v20", I, 7) + c(406, 120, 8, L) + pani(112, N, 7, 2)
  + [30, 56, 84, 114].map((r, i) => s(`M${406 - r} ${128 + r * .2}a${r} ${r} 0 0 0 ${r * .9} ${r * .8}`, L, 7 - i, ` class="rp-goonj" style="--i:${i}"`)).join("") + pani(330, R, 10, 4)
  + `<g class="rp-tair">` + chaya(p("M452 268q-30-62-116-62-74-2-112 34-18 12-40 14l-104 8q-10 4 0 10l104 6q26 22 86 26 100 6 160-22 22 6 40 34 10-20 2-42 24-12 26-34-24 4-46 28z", K) + p("M318 206q14-24 44-26-8 16-4 32z", "#C2AC85") + p("M272 296q4 30 34 42 2-22-8-42z", "#C2AC85")) + c(216, 256, 3.4, I) + s("M86 268l100 0", T, 2.5) + `</g>`
  + [40, 66, 92].map((r, i) => s(`M${78 - r * .55} ${262 - r * .6}q-${r * .4} ${r * .6} 0 ${r * 1.2}`, H, 5, ` class="rp-goonj" style="--i:${i + 1}"`)).join("");

const setu = bg(R) + c(120, 96, 46, P) + c(138, 86, 40, R) + range(3, i => p(`M${54 + i * 118} 196h34l8 190H${46 + i * 118}z`, "#8C93B8")) + range(2, i => p(`M${500 + i * 112} 196h34l8 190h-50z`, "#8C93B8"))
  + chaya(p("M-10 168h372l-14 20 12 18H-10z", K) + p("M462 168h190v38H456l12-20z", K)) + range(12, i => b(4 + i * 30, 146, 5, 22, K)) + range(6, i => b(478 + i * 30, 146, 5, 22, K)) + b(-4, 142, 352, 6, K) + b(474, 142, 170, 6, K) + s("M352 180l26 4M350 196l22 8M468 176l-20 2", L, 5)
  + `<g class="rp-gir">` + chaya(`<g transform="rotate(34 410 286)">${b(352, 266, 122, 36, K)}${range(4, i => b(360 + i * 30, 246, 5, 20, K))}</g>`) + `</g>` + s("M392 222l-6 14M424 216l4 16M440 230l6 10", K, 6) + s("M96 122v24M216 122v24M536 122v24", H, 5) + c(96, 118, 7, H) + c(216, 118, 7, H) + c(536, 118, 7, H)
  + pani(326, N, 10, 1) + s("M350 330q-20-34-10-52M476 330q26-22 24-44M452 322q4-30 20-40", J, 8) + pani(360, "#4A5DB3", 9, 3) + pani(394, J, 8, 5);

const dil = (x, y, k, f) => `<g transform="translate(${x} ${y}) scale(${k})" class="rp-udaan" style="--i:${Math.round(x / 90)}">${p("M0 18C-34-6-20-32 0-16 20-32 34-6 0 18z", f)}</g>`;
const viral = bg(H) + range(15, i => p(`M320 230L${320 + 700 * Math.cos(i * .4189)} ${230 + 700 * Math.sin(i * .4189)}L${320 + 700 * Math.cos(i * .4189 + .2)} ${230 + 700 * Math.sin(i * .4189 + .2)}z`, "#EDC565"))
  + chaya(b(234, 74, 172, 316, I, 24) + b(246, 92, 148, 280, "#8FA1DC", 10)) + p("M246 306q74-40 148 0v66H246z", G) + c(320, 236, 38, P) + p("M308 214l36 22-36 22z", L)
  + chaya(p("M204 160Q214 34 320 30t116 130q8 120 34 212l-62 16q8-150-18-240-20-50-70-50t-70 50q-26 90-18 240l-62-16q26-92 34-212z", L)) + s("M236 370Q226 220 252 146q20-48 68-48t68 48q26 74 16 224", H, 7, ' stroke-dasharray="2 13"') + chaya(c(320, 108, 15, H) + c(320, 134, 6, P)) + s("M320 72v22", H, 5)
  + dil(92, 120, 1.5, L) + dil(140, 250, 1, P) + dil(66, 320, 1.2, N) + dil(520, 96, 1.2, N) + dil(572, 214, 1.6, L) + dil(512, 316, 1, P);

const ALT = {
  ganna: { hi: "गन्ने का खेत, किनारे खड़ा ख़ाली ई-रिक्शा और ज़मीन पर टूटे गन्ने", en: "A sugarcane field, an empty e-rickshaw beside it, broken cane on the ground", ur: "گنے کا کھیت، کنارے کھڑا خالی ای-رکشا اور زمین پر ٹوٹے گنے" },
  tatbandh: { hi: "सरकारी फ़ाइलों से बना तटबंध, जो बीच से टूट गया है और पानी निकल रहा है", en: "An embankment built of government files, broken in the middle, water pouring through", ur: "سرکاری فائلوں سے بنا پشتہ، جو بیچ سے ٹوٹ گیا ہے اور پانی نکل رہا ہے" },
  tambu: { hi: "पानी के किनारे 95 तंबू, जिनमें सिर्फ़ एक में रोशनी है", en: "Ninety-five tents by the water, only one of them lit", ur: "پانی کے کنارے 95 خیمے، جن میں صرف ایک میں روشنی ہے" },
  chauki: { hi: "पानी भरे कमरे में ईंटों पर चढ़ी चौकी, उस पर जलता चूल्हा और एक बकरी", en: "A cot raised on bricks in a flooded room, with a lit stove and a goat on it", ur: "پانی بھرے کمرے میں اینٹوں پر چڑھی چوکی، اس پر جلتا چولہا اور ایک بکری" },
  naav: { hi: "रात की नदी में ख़ाली नाव, जिसकी नोक पर हेलमेट टंगा है", en: "An empty boat on a night river, a helmet on its prow", ur: "رات کی ندی میں خالی ناؤ، جس کی نوک پر ہیلمٹ ٹنگا ہے" },
  phone: { hi: "हाथों में थमा फ़ोन, जिसके परदे पर गांव का घर है और ऊपर से कढ़ाई के धागे उतर रहे हैं", en: "Hands holding a phone with a village home on its screen, embroidery threads running down to it", ur: "ہاتھوں میں تھاما فون، جس کے پردے پر گاؤں کا گھر ہے اور اوپر سے کڑھائی کے دھاگے اتر رہے ہیں" },
  pual: { hi: "पुआल से लदी ट्रॉली और उसके पास खड़ी गाय", en: "A trolley piled with straw and a cow standing by it", ur: "پوال سے لدی ٹرالی اور اس کے پاس کھڑی گائے" },
  ghadi: { hi: "घड़ी, जिसमें आठ घंटे पीले और चार घंटे लाल हैं, नीचे मज़दूरों का सामान", en: "A clock with eight hours in yellow and four in red, workers' bags below", ur: "گھڑی، جس میں آٹھ گھنٹے پیلے اور چار گھنٹے لال ہیں، نیچے مزدوروں کا سامان" },
  parivar: { hi: "दीवार पर टंगी पारिवारिक तस्वीर के फ़्रेम में कारख़ाना और उसके मज़दूर", en: "A family photo frame on a wall, holding a factory and its workers", ur: "دیوار پر ٹنگے خاندانی تصویر کے فریم میں کارخانہ اور اس کے مزدور" },
  gharial: { hi: "नदी के रेतीले किनारे पर घड़ियाल और उनके अंडे", en: "Gharials and their eggs on a sandy river bank", ur: "ندی کے ریتیلے کنارے پر گھڑیال اور ان کے انڈے" },
  lehrein: { hi: "नदी में उठते कई घेरे और किनारे छूटी एक जोड़ी चप्पल", en: "Many rings spreading on a river, a pair of slippers left on the bank", ur: "ندی میں اٹھتے کئی گھیرے اور کنارے چھوٹی ایک جوڑی چپل" },
  parishad: { hi: "गुंबद वाली इमारत का अधखुला दरवाज़ा और सीढ़ियों के नीचे खड़ी भीड़", en: "A domed building with its door half open, a crowd standing below the steps", ur: "گنبد والی عمارت کا ادھ کھلا دروازہ اور سیڑھیوں کے نیچے کھڑی بھیڑ" },
  camera: { hi: "ख़ाली कुर्सी पर तने छह माइक, और दोनों तरफ़ अंधेरे में 28 फ़ाइलें", en: "Six microphones aimed at an empty chair, 28 files in the dark on either side", ur: "خالی کرسی پر تنے چھ مائیک، اور دونوں طرف اندھیرے میں 28 فائلیں" },
  dolphin: { hi: "पानी के नीचे डॉल्फ़िन, ऊपर मोटर वाली नाव और उसका शोर", en: "A dolphin under water, a motor boat and its noise above", ur: "پانی کے نیچے ڈولفن، اوپر موٹر والی ناؤ اور اس کا شور" },
  setu: { hi: "रात में टूटा पुल, जिसका एक हिस्सा नदी में गिर रहा है", en: "A broken bridge at night, one span falling into the river", ur: "رات میں ٹوٹا پل، جس کا ایک حصہ ندی میں گر رہا ہے" },
  viral: { hi: "दुल्हन की लाल चुनरी ओढ़े एक मोबाइल फ़ोन और चारों तरफ़ उड़ते दिल", en: "A mobile phone draped in a bride's red veil, hearts flying around it", ur: "دلہن کی لال چنری اوڑھے ایک موبائل فون اور چاروں طرف اڑتے دل" }
};
const CHITRA = { ganna, tatbandh, tambu: tambuGinti, chauki, naav, phone: phoneGhar, pual, ghadi, parivar, gharial, lehrein, parishad, camera, dolphin, setu, viral };
/* बाक़ी रिपोर्टरों के चित्र: src/drishya/<slug>.js, हर एक { नाम: [svg, {hi, en, ur}] } लौटाती है */
const aujar = { N, R, J, H, L, K, P, I, T, G, D, range, bg, c, b, p, s, pani, chaya };
for (const f of require("fs").readdirSync(require("path").join(__dirname, "drishya")).filter(f => f.endsWith(".js")))
  for (const [k, [svg, alt]] of Object.entries(require("./drishya/" + f)(aujar))) { CHITRA[k] = svg; ALT[k] = alt; }
module.exports = { CHITRA, ALT };

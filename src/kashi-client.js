/* काशीनाथ सिंह का चेहरा, नब्बे लहरों से। sancha.webp के तीन चैनल: लाल = रोशनी (लहर कितनी पतली हो), हरा = चेहरे की हद, नीला = उभार (लहर कितनी उठे)।
   लहरें एक-एक कर बायें से दायें खिंचती हैं और साथ में बरस चलता है। किसी लहर पर उंगली या माउस रखें तो वही बरस। */
(function () {
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches, N = 90, Y0 = 1937;
  document.querySelectorAll(".ks").forEach(function (S) {
    var box = S.querySelector(".ks-lehar"), C = box.querySelector("canvas"), x = C.getContext("2d"), bar = S.querySelector(".ks-baras"), B = bar.querySelector("b"), T = bar.querySelector("span"), btn = [].slice.call(bar.querySelectorAll("button"));
    var I = new Image(), O, gw, gh, W, H, D, L, sp, step, chuni = -1, utha = [], raf = 0, t0 = 0, shuru = false;
    for (var k = 0; k < N; k++) utha.push(0);
    I.onload = function () {
      var c = document.createElement("canvas"), z = c.getContext("2d", { willReadFrequently: true }); gw = c.width = I.naturalWidth; gh = c.height = I.naturalHeight; z.drawImage(I, 0, 0);
      try { O = z.getImageData(0, 0, gw, gh).data; } catch (e) { return; }
      naap(); addEventListener("resize", naap);
      if (still || !window.IntersectionObserver) { t0 = -1e6; shuru = true; phir(); }
      else new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); shuru = true; t0 = performance.now(); phir(); } }, { threshold: .25 }).observe(box);
    };
    function px(gx, gy, ch) { gx = gx < 0 ? 0 : gx > gw - 1 ? gw - 1 : gx | 0; gy = gy < 0 ? 0 : gy > gh - 1 ? gh - 1 : gy | 0; return O[(gy * gw + gx) * 4 + ch] / 255; }
    /* डिब्बा तस्वीर से 1.25 गुना चौड़ा है: चेहरे के आगे लहरें पतली होकर ख़त्म होती हैं */
    function naap() {
      var w = box.clientWidth, h = box.clientHeight; if (!w || w === W && h === H) return; W = w; H = h; D = Math.min(2, devicePixelRatio || 1); C.width = W * D; C.height = H * D;
      sp = H / N; step = Math.max(1, H / 640); var s = gh / H, PW = gw / s; L = [];
      for (var i = 0; i < N; i++) {
        var y0 = (i + .5) * sp, a = [], r = Math.min(gh - 1, y0 * s);
        for (var X = 0; X <= W + step; X += step) {
          var ins = X < PW, d = ins ? px(X * s, r, 2) : px(gw - 1, r, 2) * Math.exp(-(X - PW) / (PW * .07)), y = y0 - d * sp * 1.7 + sp * .11 * Math.sin(X / sp / 7.3 + i * .55) * (1 - Math.min(1, d * 1.5));
          var t = 1 - px(X * s, y * s, 0), m = ins ? px(X * s, y * s, 1) : 0, f = Math.pow(1 - Math.max(0, Math.min(1, (X / PW - .6) / .42)), 1.3);
          a.push(y, m * sp * (.05 + .95 * Math.pow(t, 1.25)) + (1 - m) * sp * .2 * f);
        }
        L.push(a);
      }
      if (shuru) phir();
    }
    function kheencho(now) {
      raf = 0; var chal = false, n = 0; x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H);
      for (var i = 0; i < N; i++) {
        var p = Math.max(0, Math.min(1, (now - t0 - i * 20) / 620)); if (p > 0) n = i; if (p < 1) chal = true; if (!p) continue; p = 1 - (1 - p) * (1 - p);
        var lakshya = i === chuni ? 1 : 0; utha[i] += (lakshya - utha[i]) * (still ? 1 : .16); if (Math.abs(lakshya - utha[i]) > .01) chal = true; else utha[i] = lakshya;
        var a = L[i], q = a.length / 2, e = Math.ceil(q * p), u = utha[i], j, dy, g = function (j) { return u * Math.max(0, Math.min(1, (1.02 - j * step * 1.25 / W) / .42)); };
        x.beginPath();
        for (j = 0; j < e; j++) { dy = u ? Math.sin(j * step / sp / 2.6 - now / 170) * sp * .3 * g(j) : 0; x.lineTo(j * step, a[j * 2] - a[j * 2 + 1] / 2 - g(j) * sp * .1 + dy); }
        for (j = e - 1; j >= 0; j--) { dy = u ? Math.sin(j * step / sp / 2.6 - now / 170) * sp * .3 * g(j) : 0; x.lineTo(j * step, a[j * 2] + a[j * 2 + 1] / 2 + g(j) * sp * .1 + dy); }
        x.fillStyle = u > .3 ? "#C4122F" : "#3A123C"; x.fill();
      }
      if (chuni >= 0 && !still) chal = true;
      S.classList.add("ks-on");
      if (chuni < 0 && now - t0 < 2600 && !still) { B.className = ""; B.textContent = Y0 + n; if (now - t0 > 2500) wapas(); chal = true; }
      if (chal) raf = requestAnimationFrame(kheencho);
    }
    function phir() { if (!raf) raf = requestAnimationFrame(kheencho); }
    function wapas() { B.textContent = bar.dataset.abtak; B.className = "ks-abtak"; T.textContent = bar.dataset.shuru; }
    function chuno(i) {
      if (i === chuni || !shuru) return; chuni = i; t0 = Math.min(t0, performance.now() - 3000);
      var y = Y0 + i, b = null; btn.forEach(function (q) { var h = i >= 0 && +q.dataset.y === y; q.setAttribute("aria-pressed", h); if (h) b = q; });
      if (i < 0) wapas(); else { B.className = ""; B.textContent = y; T.textContent = b ? b.dataset.s : i === 1 ? bar.dataset.ek : bar.dataset.umar.replace("#", i); }
      phir();
    }
    btn.forEach(function (q) { q.addEventListener("click", function () { chuno(q.getAttribute("aria-pressed") === "true" ? -1 : +q.dataset.y - Y0); }); });
    function hath(e) { if (!L) return; var r = box.getBoundingClientRect(); chuno(Math.max(0, Math.min(N - 1, Math.floor((e.clientY - r.top) / r.height * N)))); }
    box.addEventListener("pointermove", hath); box.addEventListener("pointerdown", hath);
    box.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") chuno(-1); });
    I.src = box.dataset.sancha;
  });
})();

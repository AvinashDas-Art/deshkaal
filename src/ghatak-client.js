/* ऋत्विक घटक का चेहरा, उन्हीं के शब्दों से: canvas पर इंटरव्यू का पाठ बिछता है और चेहरे के सांचे से छनकर दिखता है।
   सवाल चुनने पर जवाब पर्दे पर आता है और वही वाक्य चेहरे की पंक्तियों में लाल स्याही से दौड़ जाता है। canvas न चले तो सांचे की तस्वीर रहती है। */
(function () {
  document.querySelectorAll(".rg").forEach(function (S) {
    var box = S.querySelector(".rg-chehra"), C = box.querySelector("canvas"), I = box.querySelector("img"), x = C.getContext("2d");
    var shabd = box.dataset.shabd.split(" "), still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    var lipi = box.dataset.lipi || "hi", ulta = lipi === "ur", likhai = lipi === "ur" ? "'Lalezar'" : lipi === "en" ? "'Fraunces'" : "'Noto Serif Devanagari'";
    var lal = "", W, H, D, lines, start = 0, raf = 0, px = -1, py = -1, a, b;
    function bichhao() {
      var fs = Math.max(8.5, W / 62); x.font = b.font = a.font = (ulta ? "400 " : "600 ") + fs * D * (ulta ? 1.15 : 1) + "px " + likhai + ",serif";
      var lh = fs * 1.3, n = Math.ceil(H / lh) + 1, i = 0, out = [], sp = x.measureText(" ").width, L = lal ? lal.split(" ") : [];
      for (var r = 0; r < n; r++) {
        var row = [], w = -((r * 37) % 60) * D;
        /* हर चौथी पंक्ति में चुना हुआ जवाब लाल में */
        var red = L.length && r % 4 === 1, k = 0, from = red ? (r * 5) % 4 : 0;
        while (w < W * D) {
          var isRed = red && k >= from && k < from + L.length, t = isRed ? L[k - from] : shabd[i++ % shabd.length], m = x.measureText(t).width;
          row.push([t, ulta ? W * D - w - m : w, isRed]); w += m + sp * .8; k++;
        }
        out.push([row, (r * lh + fs) * D]);
      }
      lines = out;
    }
    function likho(ctx, p, red) {
      ctx.clearRect(0, 0, C.width, C.height); var n = lines.length;
      lines.forEach(function (l, r) {
        var q = Math.max(0, Math.min(1, p * 1.6 - r / n * .6)); if (!q) return;
        l[0].forEach(function (w) { if ((ulta ? C.width - w[1] : w[1]) > q * C.width) return; ctx.fillStyle = red && w[2] ? "#FF6A55" : "#F1EAD9"; ctx.fillText(w[0], w[1], l[1]); });
      });
    }
    function banao(now) {
      var p = still ? 1 : Math.min(1, (now - start) / 1500);
      if (p < 1 || !a.pura) { likho(a, p, true); a.pura = p === 1;
        /* सांचा: रोशनी वाले हिस्से में शब्द, और नीचे उसी आकार की हल्की परत ताकि चेहरा दूर से भी पहचाना जाए */
        b.clearRect(0, 0, C.width, C.height); b.globalCompositeOperation = "source-over"; b.globalAlpha = 1; b.drawImage(a.canvas, 0, 0); b.globalCompositeOperation = "destination-in"; b.drawImage(I, 0, 0, C.width, C.height); b.globalCompositeOperation = "destination-over"; b.globalAlpha = .34 * p; b.drawImage(I, 0, 0, C.width, C.height); b.globalAlpha = 1; }
      x.clearRect(0, 0, C.width, C.height); x.globalAlpha = .09; x.drawImage(a.canvas, 0, 0); x.globalAlpha = 1; x.drawImage(b.canvas, 0, 0);
      /* माउस या उंगली की रोशनी: अंधेरे में छिपे शब्द भी पढ़े जा सकते हैं */
      if (px >= 0) { var R = W * .17 * D, g = x.createRadialGradient(px * D, py * D, 0, px * D, py * D, R); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(255,255,255,0)");
        c.clearRect(0, 0, C.width, C.height); c.globalCompositeOperation = "source-over"; c.fillStyle = g; c.fillRect(0, 0, C.width, C.height); c.globalCompositeOperation = "source-in"; c.drawImage(a.canvas, 0, 0); x.drawImage(c.canvas, 0, 0); }
      raf = p < 1 ? requestAnimationFrame(banao) : 0;
    }
    var c;
    function phir() { a.pura = false; start = performance.now(); if (!raf) raf = requestAnimationFrame(banao); }
    function naap() {
      var w = box.clientWidth, h = box.clientHeight; if (!w || w === W) return; W = w; H = h; D = Math.min(2, devicePixelRatio || 1);
      C.width = W * D; C.height = H * D; var naya = function () { var k = document.createElement("canvas"); k.width = C.width; k.height = C.height; return k.getContext("2d"); };
      a = naya(); b = naya(); c = naya(); bichhao(); phir(); S.classList.add("rg-on");
    }
    function shuru() { naap(); new ResizeObserver(naap).observe(box); }
    var font = document.fonts && document.fonts.load ? document.fonts.load((ulta ? "400" : "600") + " 12px " + likhai, shabd[0]) : Promise.resolve();
    Promise.race([font, new Promise(function (r) { setTimeout(r, 2500); })]).then(function () { if (I.complete && I.naturalWidth) shuru(); else I.addEventListener("load", shuru, { once: true }); });
    box.addEventListener("pointermove", function (e) { if (!c || still) return; var r = box.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; if (!raf) raf = requestAnimationFrame(banao); });
    box.addEventListener("pointerleave", function () { px = -1; if (c && !raf) raf = requestAnimationFrame(banao); });
    var J = S.querySelector(".rg-jawab");
    S.querySelectorAll(".rg-puchho button").forEach(function (B) {
      B.addEventListener("click", function () {
        S.querySelectorAll(".rg-puchho button").forEach(function (o) { o.setAttribute("aria-pressed", o === B); });
        J.textContent = B.dataset.j; J.classList.remove("rg-lamba"); if (J.scrollHeight > 2.9 * parseFloat(getComputedStyle(J).lineHeight)) J.classList.add("rg-lamba"); J.classList.remove("rg-aaya"); void J.offsetWidth; J.classList.add("rg-aaya");
        lal = B.dataset.lal; if (c) { bichhao(); phir(); }
      });
    });
  });
})();

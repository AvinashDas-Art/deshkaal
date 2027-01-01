/* जनगणना के ख़ाने: छूने पर सवाल खुलता है। पाठक के छूने से पहले टिप्पणी वाले ख़ाने अपने आप बारी-बारी खुलते हैं। कुछ भी दर्ज या भेजा नहीं जाता। */
(() => {
  const R = document.querySelector(".jg"); if (!R) return;
  const K = [...R.querySelectorAll(".jg-k")], P = R.querySelector(".jg-khula"), N = P.querySelector("b"), S0 = P.querySelector("small"), H = P.querySelector("h3"), p = P.querySelector("p");
  const kholo = k => { K.forEach(x => x.setAttribute("aria-pressed", x === k)); if (N) N.textContent = k.querySelector("b").textContent; if (S0) S0.textContent = k.dataset.kab; H.textContent = k.dataset.q; p.textContent = k.dataset.note || ""; };
  let T = 0, dikh = false;
  const ruko = () => { clearInterval(T); T = -1; P.setAttribute("aria-live", "polite"); };
  K.forEach(k => k.addEventListener("click", () => { ruko(); kholo(k); if (P.getBoundingClientRect().top < 0) P.scrollIntoView({ block: "center", behavior: "smooth" }); }));
  R.addEventListener("focusin", ruko);
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  P.setAttribute("aria-live", "off");
  const S = K.filter(k => k.dataset.note); let i = S.findIndex(k => k.getAttribute("aria-pressed") === "true");
  new IntersectionObserver(e => { dikh = e[0].isIntersecting; }, { threshold: .4 }).observe(R);
  T = setInterval(() => { if (!dikh || document.hidden || R.querySelector(".jg-form:hover")) return; i = (i + 1) % S.length; kholo(S[i]); }, 6500);
})();

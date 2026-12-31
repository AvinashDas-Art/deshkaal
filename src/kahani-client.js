/* घड़ी जब पर्दे पर आती है तब उसके कांटे इस हिस्से के वक़्त तक पहुंचते हैं। स्क्रिप्ट न चले तो घड़ी सीधे सही वक़्त दिखाती है। */
(function () {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove("kh-ruki"); o.unobserve(e.target); } }); }, { threshold: .9 });
  document.querySelectorAll(".kh-bhag .kh-ghadi,.kh-ant .kh-ghadi").forEach(function (g) { g.classList.add("kh-ruki"); o.observe(g); });
})();

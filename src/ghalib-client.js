/* बाग़ में रंग: gb-khud क़तार पर्दे पर आते ही बारी-बारी खिलती है, पन्ने के ऊपर वाली क़तार (gb-ruka) पढ़ने के साथ, हाशिये के पौधे पास पहुंचने पर, सात कलियां छूने पर। */
(function () {
  var H = document.documentElement;
  if (!H.classList.contains("gb-js")) return;
  var khilo = function (e) { e.classList.add("khila"); };
  var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; o.unobserve(e.target);
    if (e.target.classList.contains("gb-bagh")) e.target.querySelectorAll(".gb-ped").forEach(function (p) { setTimeout(khilo, 900 + 330 * p.style.getPropertyValue("--i"), p); });
    else khilo(e.target); }); }, { threshold: .35 });
  document.querySelectorAll(".gb-khud,.gb-hash").forEach(function (e) { o.observe(e); });
  var R = [].slice.call(document.querySelectorAll(".gb-ruka .gb-ped")).sort(function (a, b) { return a.style.getPropertyValue("--i") - b.style.getPropertyValue("--i"); });
  if (R.length) { var f = function () { var n = Math.ceil(scrollY / Math.max(innerHeight * .55, 1) * R.length); R.slice(0, n).forEach(khilo); if (n >= R.length) removeEventListener("scroll", f); }; addEventListener("scroll", f, { passive: true }); f(); }
  document.querySelectorAll(".gb-bagh .gb-ped").forEach(function (p) { p.addEventListener("pointerenter", function () { khilo(p); }); });
})();

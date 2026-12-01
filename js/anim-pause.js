(function () {
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { en.target.classList.toggle('chs-anim-off', !en.isIntersecting); });
  }, { rootMargin: '120px 0px' });
  document.querySelectorAll('.category-icon, .visitor-counter-box, .notice-ticker-bar').forEach(function (el) { io.observe(el); });
})();

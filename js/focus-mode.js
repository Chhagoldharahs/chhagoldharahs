(function () {
  var ids = ['devModal', 'lightboxModal', 'faqChatPanel'];
  var els = ids.map(function (i) { return document.getElementById(i); }).filter(Boolean);
  if (!els.length || !('MutationObserver' in window)) return;
  var root = document.documentElement, last = null;
  function isOpen(el) {
    if (el.id === 'faqChatPanel') return el.classList.contains('open');
    return getComputedStyle(el).display !== 'none';
  }
  function check() {
    var on = els.some(isOpen);
    if (on === last) return; last = on;
    root.classList.toggle('chs-focus', on);
    if (!on && window.chsCandleKick) window.chsCandleKick();
  }
  var mo = new MutationObserver(check);
  els.forEach(function (el) { mo.observe(el, { attributes: true, attributeFilter: ['style', 'class'] }); });
  check();
})();

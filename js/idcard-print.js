(function () {
  var m = document.getElementById('loginModalBackdrop');
  if (!m) return;
  var pushed = false, pending = 0, again = false;
  function isOpen() { return m.style.display === 'flex'; }
  function sync() {
    if (pending > 0) { again = true; return; }
    if (isOpen() && !pushed) { pushed = true; try { history.pushState({ chsLayer: 'login' }, ''); } catch (e) {} }
    else if (!isOpen() && pushed) {
      pushed = false;
      if (history.state && history.state.chsLayer === 'login') {
        pending++; again = true;
        setTimeout(function () { if (pending > 0) { pending = 0; if (again) { again = false; sync(); } } }, 800);
        try { history.back(); } catch (e) { pending = 0; }
      }
    }
  }
  window.addEventListener('popstate', function (e) {
    if (pending > 0) { pending--; if (pending === 0 && again) { again = false; sync(); } return; }
    if (pushed) { pushed = false; if (typeof closeLogin === 'function') closeLogin(); else m.style.display = 'none'; return; }
    if (e.state && e.state.chsLayer) { pending++; try { history.back(); } catch (x) { pending = 0; } }
  });
  new MutationObserver(sync).observe(m, { attributes: true, attributeFilter: ['style'] });
})();

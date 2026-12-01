(function () {
  var C = window.CHS_SET; if (!C) return;
  function q(id) { return document.getElementById(id); }
  function isEn() { return typeof currentSiteLang !== 'undefined' && currentSiteLang === 'en'; }
  function t(bn, en) { return isEn() ? en : bn; }
  var panel = q('chsSettings'), msgEl = q('chsSetMsg'), msgTimer;
  function say(bn, en) { msgEl.textContent = t(bn, en); clearTimeout(msgTimer); msgTimer = setTimeout(function () { msgEl.textContent = ''; }, 2500); }

  function openPanel() {
    var nav = q('navLinks'); if (nav && nav.classList.contains('open')) { var nt = q('navToggle'); if (nt) nt.click(); }
    refreshAll();
    panel.classList.add('open'); panel.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closePanel() {
    panel.classList.remove('open'); panel.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  q('chsSettingsOpen').addEventListener('click', function (e) { e.preventDefault(); openPanel(); });
  q('chsSetClose').addEventListener('click', closePanel);
  panel.addEventListener('click', function (e) { if (e.target === panel) closePanel(); });

  function mark(segId, v) {
    [].forEach.call(q(segId).querySelectorAll('button'), function (b) { b.classList.toggle('on', String(b.getAttribute('data-v')) === String(v)); });
  }

  function applyLang(l) {
    if (l !== currentSiteLang) { var b = q('langToggle'); if (b) b.click(); }
  }
  q('chsSegLang').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var v = b.getAttribute('data-v'); C.set('lang', v); applyLang(v); mark('chsSegLang', v);
  });
  var lt = q('langToggle');
  if (lt) lt.addEventListener('click', function () { C.set('lang', currentSiteLang); mark('chsSegLang', currentSiteLang); });

  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function wantDark(th) { return th === 'auto' ? !!(mq && mq.matches) : th === 'dark'; }
  function applyTheme(th) {
    var d = wantDark(th);
    if (d !== document.body.classList.contains('dark-theme') && typeof setSiteTheme === 'function') setSiteTheme(d);
  }
  q('chsSegTheme').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var v = b.getAttribute('data-v'); C.set('theme', v); applyTheme(v); mark('chsSegTheme', v);
  });
  var tt = q('themeToggle');
  if (tt) tt.addEventListener('click', function () {
    var v = document.body.classList.contains('dark-theme') ? 'dark' : 'light';
    C.set('theme', v); mark('chsSegTheme', v);
  });
  if (mq) { var onMq = function () { if (C.get('theme') === 'auto') applyTheme('auto'); }; if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq); }

  q('chsSegFont').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var v = Number(b.getAttribute('data-v')); C.set('font', v); mark('chsSegFont', v);
  });

  function refreshAll() {
    mark('chsSegLang', isEn() ? 'en' : 'bn');
    mark('chsSegTheme', C.get('theme'));
    mark('chsSegFont', C.get('font'));
  }
  q('chsSetReset').addEventListener('click', function () {
    C.reset(); applyLang('bn'); applyTheme('light'); refreshAll();
    say('ডিফল্ট সেটিংসে ফিরেছে', 'Settings reset to default');
  });

  if (C.saved()) {
    try { applyLang(C.get('lang')); } catch (e) {}
    try { applyTheme(C.get('theme')); } catch (e) {}
  }
})();

(function () {
  var isApp = (window.matchMedia && (matchMedia('(display-mode: standalone)').matches ||
    matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: minimal-ui)').matches)) ||
    window.navigator.standalone === true;

  function q(id) { return document.getElementById(id); }
  function cls(id, c) { var e = q(id); return !!e && e.classList.contains(c); }
  function press(id, sel) { var e = q(id); if (!e) return; var b = sel ? e.querySelector(sel) : e; if (b) b.click(); }

  var layers = [
    { n: 'splash',   open: function () { var e = q('appSplash'); return !!e && e.style.display === 'block' && e.style.opacity !== '0'; },
                     close: function () { press('appSplash'); } },
    { n: 'lightbox', open: function () { return cls('lightboxModal', 'show'); },
                     close: function () { press('lightboxModal', '.lightbox-close'); } },
    { n: 'dev',      open: function () { var e = q('devModal'); return !!e && getComputedStyle(e).display !== 'none'; },
                     close: function () { press('devModal', '.modal-close'); } },
    { n: 'chat',     open: function () { return cls('faqChatPanel', 'open'); },
                     close: function () { press('faqChatClose'); } },
    { n: 'nav',      open: function () { return cls('navLinks', 'open'); },
                     close: function () { press('navToggle'); } },
    { n: 'adminbtn', open: function () { return cls('siteAdminToggleBtn', 'chs-revealed'); },
                     close: function () { hideAdminBtn(); } },
    { n: 'settings', open: function () { return cls('chsSettings', 'open'); },
                     close: function () { press('chsSetClose'); } }
  ];

  function hideAdminBtn() {
    var b = q('siteAdminToggleBtn'), p = q('siteAdminPanel');
    if (p && p.style.display !== 'none' && b) { try { b.click(); } catch (e) {} }
    if (b) b.classList.remove('chs-revealed');
  }
  (function () {
    var t = q('footerSchoolTitle'), n = 0, last = 0;
    if (!t) return;
    t.addEventListener('click', function () {
      var now = Date.now();
      n = (now - last > 1500) ? 1 : n + 1;
      last = now;
      if (n >= 5) {
        n = 0;
        var b = q('siteAdminToggleBtn');
        if (b) b.classList.add('chs-revealed');
      }
    });

    document.addEventListener('click', function (e) { if (!t.contains(e.target)) n = 0; }, true);
  })();
  function byName(n) { for (var i = 0; i < layers.length; i++) if (layers[i].n === n) return layers[i]; }

  var stack = [];
  var pendingBack = 0;
  var backToken = 0, needSync = false, lastBack = 0, toastTimer;

  function isLayerState(s) { return !!(s && s.chsLayer); }
  function toast(msg) {
    var t = q('appToast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2000);
  }
  function flush() { if (needSync) { needSync = false; sync(); } }
  function ownBack() {
    var tk = ++backToken; pendingBack++;

    setTimeout(function () { if (pendingBack > 0 && backToken === tk) { pendingBack = 0; flush(); } }, 800);
    try { history.back(); } catch (e) { pendingBack = 0; }
  }

  function sync() {
    if (pendingBack > 0) { needSync = true; return; }
    for (var i = 0; i < layers.length; i++) {
      var L = layers[i], open = false;
      try { open = L.open(); } catch (e) {}
      var idx = stack.indexOf(L.n);
      if (open && idx < 0) {
        stack.push(L.n);
        try { history.pushState({ chsLayer: L.n }, ''); } catch (e) {}
      } else if (!open && idx >= 0) {
        stack.splice(idx, 1);

        if (idx === stack.length && isLayerState(history.state) && history.state.chsLayer === L.n) {
          needSync = true; ownBack(); return;
        }
      }
    }
  }

  window.addEventListener('popstate', function (e) {
    if (pendingBack > 0) { pendingBack--; if (pendingBack === 0) flush(); return; }

    if (stack.length) {
      var L = byName(stack.pop());
      try { if (L) L.close(); } catch (err) {}
      return;
    }

    if (isLayerState(e.state)) { ownBack(); return; }

    if (!isApp) return;
    if ((window.pageYOffset || document.documentElement.scrollTop) > 200) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      history.pushState({ app: 1 }, ''); return;
    }
    var now = Date.now();
    if (now - lastBack < 2000) { history.back(); return; }
    lastBack = now;
    toast('বের হতে আবার ব্যাক চাপুন');
    history.pushState({ app: 1 }, '');
  });

  if (isApp) history.pushState({ app: 1 }, '');

  var mo = new MutationObserver(sync);
  ['appSplash', 'lightboxModal', 'devModal', 'faqChatPanel', 'navLinks', 'siteAdminToggleBtn', 'chsSettings'].forEach(function (id) {
    var e = q(id); if (e) mo.observe(e, { attributes: true, attributeFilter: ['class', 'style'] });
  });
  mo.observe(document.body, { childList: true });
  sync();
})();

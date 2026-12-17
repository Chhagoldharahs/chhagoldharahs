(function () {
    var root = document.documentElement;
    var splash = document.getElementById('appSplash');
    if (!splash) return;

    var isStandalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
      || window.navigator.standalone === true;

    var alreadyShownThisSession = false;
    try { alreadyShownThisSession = sessionStorage.getItem('chsIntroShown98') === '1'; } catch (e) {}

    if (!isStandalone && alreadyShownThisSession) {
      root.classList.remove('splash-active');
      splash.remove();
      return;
    }
    try { sessionStorage.setItem('chsIntroShown98', '1'); } catch (e) {}

    splash.style.display = 'block';

    var SPLASH_STYLE = 44;
    var splashInst = null;

    var started = false;
    function startMount() {
      if (started || finished) return;
      started = true;
      try { if (window.CHSSplash) splashInst = window.CHSSplash.mount(splash, SPLASH_STYLE); } catch (eMount) {}
  if (!splashInst) splash.innerHTML = '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:inherit;text-align:center"><img src="logo-crisp.webp" alt="" style="width:min(40vw,190px);border-radius:50%"><p style="margin:18px 0 0;font-size:1.5rem;font-weight:600">ছাগলধরা উচ্চ বিদ্যালয়</p></div>';
      setTimeout(finish, totalMs);
    }
    function prepare() {
      var jobs = [];
      try {
        var im = new Image(); im.src = 'logo-splash.webp';
        jobs.push(im.decode ? im.decode().catch(function () {}) : new Promise(function (r) { im.onload = im.onerror = r; }));
      } catch (e5) {}
      try {
        if (document.fonts && document.fonts.load) {
          jobs.push(document.fonts.load('700 64px "Hind Siliguri"', 'অআকখগ০১২৩').catch(function () {}));
          jobs.push(document.fonts.load('700 40px "Hind Siliguri"', 'ছাগলধরা উচ্চ বিদ্যালয়').catch(function () {}));
        }
        if (document.fonts && document.fonts.ready) jobs.push(document.fonts.ready.catch(function () {}));
      } catch (e6) {}
      var cap = new Promise(function (r) { setTimeout(r, 1000); });
      return Promise.race([Promise.all(jobs), cap]);
    }

    var totalMs = 6200;

    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      root.classList.add('splash-reveal');
      root.classList.remove('splash-active');
      splash.style.opacity = '0';
      splash.style.pointerEvents = 'none';
      setTimeout(function () { try { if (splashInst) splashInst.destroy(); } catch (e3) {} splash.remove(); }, 950);
      setTimeout(function () { root.classList.remove('splash-reveal'); }, 1100);
    }

    splash.addEventListener('click', finish);
    splash.addEventListener('touchstart', finish, { passive: true });

    (window.Promise ? prepare() : Promise.resolve()).then(function () {
      requestAnimationFrame(startMount);
    });
    setTimeout(startMount, 1300);
  })();

try {
    var isStandaloneApp = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
    var introSeen = false;
    try { introSeen = sessionStorage.getItem('chsIntroShown98') === '1'; } catch (e2) {}
    if (isStandaloneApp || !introSeen) {
      document.documentElement.classList.add('splash-active');
      setTimeout(function () { document.documentElement.classList.remove('splash-active'); }, 8000);
    }
  } catch (e) {}

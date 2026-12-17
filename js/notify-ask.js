(function () {
  try {
    var isApp = (window.matchMedia && (matchMedia('(display-mode: standalone)').matches ||
      matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: minimal-ui)').matches)) ||
      window.navigator.standalone === true;
    var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!isApp || ios) return;
    if (!('Notification' in window) || !('PushManager' in window) || !('serviceWorker' in navigator)) return;
    if (Notification.permission !== 'default') return;

    var KEY = 'chs_notify_ask_count', MAX = 3, n = 0;
    try { n = parseInt(localStorage.getItem(KEY) || '0', 10) || 0; } catch (e) {}
    if (n >= MAX) return;

    var tries = 0;
    (function waitForSplash() {
      var splashGone = !document.getElementById('appSplash');
      if (!splashGone && tries++ < 60) { setTimeout(waitForSplash, 300); return; }
      setTimeout(function () {
        if (Notification.permission !== 'default') return;
        try { localStorage.setItem(KEY, String(n + 1)); } catch (e) {}
        var done = function (perm) {
          if (perm === 'granted') {
            try { localStorage.setItem(KEY, String(MAX)); } catch (e) {}
            if (typeof subscribeUserToPush === 'function') subscribeUserToPush();
            try { var r = document.getElementById('chsNotifyRow'); if (r && typeof removeActionRow === 'function') removeActionRow('chsNotifyRow'); } catch (e) {}
          } else if (perm === 'denied') {
            try { localStorage.setItem(KEY, String(MAX)); } catch (e) {}
          }
        };
        try {
          var p = Notification.requestPermission(done);
          if (p && p.then) p.then(done);
        } catch (e) {}
      }, 900);
    })();
  } catch (e) {}
})();

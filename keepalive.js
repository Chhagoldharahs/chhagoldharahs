(function () {
  'use strict';
  var SS = window.sessionStorage;
  function ssGet(k) { try { return SS.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { SS.setItem(k, v); } catch (e) {} }

  var errTimes = [];
  function noteError() {
    var now = Date.now();
    errTimes.push(now);
    errTimes = errTimes.filter(function (t) { return now - t < 10000; });

    if (errTimes.length > 50) { errTimes = []; recover('error-storm'); }
  }
  window.addEventListener('error', function (e) {
    if (e && e.target && e.target !== window) return;
    noteError();
    if (e && e.preventDefault) e.preventDefault();
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    noteError();
    if (e && e.preventDefault) e.preventDefault();
  });

  if (window.fetch && !window.__chsFetchPatched) {
    window.__chsFetchPatched = true;
    var nativeFetch = window.fetch.bind(window);
    var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    window.fetch = function (input, init) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      var isApiGet = method === 'GET' && /^(\/api\/|https?:\/\/[^/]*\/api\/)/.test(url) &&
        (url.charAt(0) === '/' || url.indexOf(location.origin) === 0);
      if (!isApiGet) return nativeFetch(input, init);
      var attempt = 0, delays = [700, 1800];
      function run() {
        return nativeFetch(input, init).then(function (res) {
          if ((res.status === 502 || res.status === 503 || res.status === 504) &&
              navigator.onLine !== false && attempt < delays.length &&
              !(init && init.signal && init.signal.aborted)) {
            return sleep(delays[attempt++]).then(run);
          }
          return res;
        }, function (err) {
          if (err && err.name === 'AbortError') throw err;
          if (navigator.onLine !== false && attempt < delays.length) {
            return sleep(delays[attempt++]).then(run);
          }
          throw err;
        });
      }
      return run();
    };
  }

  function recover(reason) {
    var n = parseInt(ssGet('chsRecoverN') || '0', 10);
    var t0 = parseInt(ssGet('chsRecoverT') || '0', 10);
    var now = Date.now();
    if (now - t0 > 10 * 60 * 1000) { n = 0; }
    if (n >= 3) return;
    ssSet('chsRecoverN', String(n + 1)); ssSet('chsRecoverT', String(n === 0 ? now : (t0 || now)));
    var go = function () { location.reload(); };
    if (n >= 1 && window.caches) {

      caches.keys().then(function (ks) {
        return Promise.all(ks.filter(function (k) { return /^chs-cache-/.test(k); })
          .map(function (k) { return caches.delete(k); }));
      }).then(go, go);
    } else { go(); }
  }

  function blankCheck() {
    if (document.hidden) return;
    var b = document.body;
    if (!b) return recover('no-body');
    var text = (b.innerText || '').replace(/\s+/g, '');
    var visible = b.querySelector('img,svg,canvas,video,iframe,button,a,input');
    if (text.length < 15 && !visible) recover('blank');
  }
  window.addEventListener('load', function () { setTimeout(blankCheck, 9000); });

  function ensureSW() {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) return navigator.serviceWorker.register('sw.js');
      if (reg.update) reg.update().catch(function () {});
    }).catch(function () {});
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) { ensureSW(); setTimeout(blankCheck, 1500); }
  });
  window.addEventListener('online', ensureSW);
  window.addEventListener('pageshow', function (e) { if (e.persisted) ensureSW(); });
  window.addEventListener('load', function () { setTimeout(ensureSW, 3000); });

  setInterval(function () { if (!document.hidden) ensureSW(); }, 30 * 60 * 1000);
})();

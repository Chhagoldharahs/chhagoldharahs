(function () {
  var KEY = 'chs_settings_v1', D = { lang: 'bn', theme: 'light', font: 100 };
  var S = {}, saved = false;
  try { var raw = localStorage.getItem(KEY); if (raw) { S = JSON.parse(raw) || {}; saved = true; } } catch (e) {}
  function val(k) { return (S[k] === undefined || S[k] === null) ? D[k] : S[k]; }
  var C = window.CHS_SET = {
    D: D, saved: function () { return saved; },
    get: val,
    set: function (k, v) { S[k] = v; saved = true; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} if (k === 'font') applyFont(); },
    reset: function () { S = {}; saved = false; try { localStorage.removeItem(KEY); } catch (e) {} applyFont(); }
  };
  function applyFont() {
    var f = Number(val('font')); if (!(f >= 85 && f <= 140)) f = 100;
    document.documentElement.style.fontSize = (f === 100) ? '' : f + '%';
  }
  applyFont();

})();

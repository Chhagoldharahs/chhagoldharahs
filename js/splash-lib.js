(function () {
  'use strict';
  var GOLD = '#f4c542';
  var CFG = {
    logo: 'logo-crisp.webp',
    title: 'ছাগলধরা উচ্চ বিদ্যালয়',
    en: 'Chhagoldhara High School',
    place: 'স্থাপিত ১৯৯২, সারিয়াকান্দি, বগুড়া'
  };
  var NAMES = []; NAMES[43] = 'গভীর সমুদ্র';
  var reduced = false;
  try { reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  var S = {};

  function el(tag, css, parent, html) {
    var e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
  function eio(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function graphemes(s) {
    try { if (window.Intl && Intl.Segmenter) return Array.from(new Intl.Segmenter('bn', { granularity: 'grapheme' }).segment(s), function (x) { return x.segment; }); } catch (e) {}
    return Array.from(s);
  }

  function Ctx(host) {
    this.host = host; this.dead = false; this.timers = []; this.loops = []; this.anims = []; this.cleanups = [];
    this.root = el('div', 'position:absolute;inset:0;overflow:hidden;font-family:inherit;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent', host);
    var r = host.getBoundingClientRect();
    this.W = r.width || window.innerWidth; this.H = r.height || window.innerHeight;
    this.L = Math.round(Math.min(this.W * .42, this.H * .3, 230));
    this.F = Math.round(Math.max(20, Math.min(this.W * .056, 42)));
    this.reduced = reduced;
  }
  var P = Ctx.prototype;
  P.after = function (ms, fn) {
    var me = this, id = setTimeout(function () { if (!me.dead) fn(); }, reduced ? 0 : ms);
    this.timers.push(id); return id;
  };
  P.every = function (ms, fn) {
    var me = this, id = setInterval(function () { if (!me.dead) fn(); }, ms);
    this.timers.push(id); return id;
  };
  P.a = function (node, kf, o) {
    o = o || {};
    var opt = { duration: o.duration || 600, delay: o.delay || 0, easing: o.easing || 'cubic-bezier(.2,.7,.2,1)', fill: 'both', iterations: o.iterations || 1, direction: o.direction || 'normal' };
    if (reduced && opt.iterations === 1) { opt.duration = 1; opt.delay = 0; }
    if (!node.animate) { var last = kf[kf.length - 1]; for (var k in last) if (k !== 'offset') node.style[k] = last[k]; return null; }
    var an = node.animate(kf, opt); this.anims.push(an); return an;
  };
  P.loop = function (fn) { this.loops.push(fn); };
  P.on = function (target, ev, fn) {
    target.addEventListener(ev, fn); this.cleanups.push(function () { target.removeEventListener(ev, fn); });
  };
  P.center = function (css) {
    return el('div', 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 4%;box-sizing:border-box;' + (css || ''), this.root);
  };
  P.logo = function (parent, size, css) {
    var s = size || this.L;
    var i = el('img', 'width:' + s + 'px;height:' + s + 'px;border-radius:50%;object-fit:cover;display:block;flex:none;' + (css || ''), parent);
    i.src = CFG.logo; i.alt = ''; i.draggable = false; return i;
  };
  P.title = function (parent, color, css) {
    return el('div', 'font-weight:700;line-height:1.3;font-size:' + this.F + 'px;color:' + color + ';' + (css || ''), parent, CFG.title);
  };
  P.sub = function (parent, color, css) {
    var d = el('div', 'margin-top:.7em;color:' + color + ';' + (css || ''), parent);
    el('div', 'font-size:' + Math.round(this.F * .46) + 'px;letter-spacing:.14em;text-transform:uppercase;font-family:Arial,Helvetica,sans-serif', d, CFG.en);
    el('div', 'font-size:' + Math.round(this.F * .5) + 'px;margin-top:.35em;opacity:.85', d, CFG.place);
    return d;
  };
  P.canvas = function (parent) {
    var me = this, c = el('canvas', 'position:absolute;inset:0;width:100%;height:100%;display:block', parent || this.root);
    var o = { c: c, g: c.getContext('2d'), w: this.W, h: this.H, dpr: 1 };
    function size() {
      var r = me.host.getBoundingClientRect();
      o.w = r.width || me.W; o.h = r.height || me.H; me.W = o.w; me.H = o.h;
      o.dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(o.w * o.dpr); c.height = Math.round(o.h * o.dpr);
      o.g.setTransform(o.dpr, 0, 0, o.dpr, 0, 0);
    }
    size(); this.on(window, 'resize', size);
    return o;
  };
  P.start = function () {
    var me = this, t0 = performance.now(), last = t0;
    function f(now) {
      if (me.dead) return;
      var t = now - t0 + (reduced ? 6000 : 0), dt = Math.min(50, now - last); last = now;
      for (var i = 0; i < me.loops.length; i++) { try { me.loops[i](t, dt); } catch (e) {} }
      me.raf = requestAnimationFrame(f);
    }
    me.raf = requestAnimationFrame(f);
  };
  P.destroy = function () {
    if (this.dead) return; this.dead = true;
    try { cancelAnimationFrame(this.raf); } catch (e) {}
    this.timers.forEach(function (id) { clearTimeout(id); clearInterval(id); });
    this.anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
    this.cleanups.forEach(function (f) { try { f(); } catch (e) {} });
    try { this.root.remove(); } catch (e) {}
  };

  P.pos = function (n) {
    var a = n.getBoundingClientRect(), b = this.host.getBoundingClientRect();
    return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, w: a.width, h: a.height };
  };
  P.fadeIn = function (n, delay, dy, dur) {
    return this.a(n, [{ opacity: 0, transform: 'translateY(' + (dy == null ? 14 : dy) + 'px)' }, { opacity: 1, transform: 'none' }], { delay: delay, duration: dur || 800 });
  };
  function hide(n) { n.style.opacity = 0; return n; }

  function rr(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  var FONT = '"Hind Siliguri","Noto Sans Bengali",sans-serif';
  function mkSprite(ch, style, col) {
    var cv = document.createElement('canvas'), g = cv.getContext('2d');
    var fs = { plain: 64, glow: 64, neon: 64, outline: 64, bubble: 50, bubbleG: 50, tile: 54, coin: 46, pill: 44 }[style] || 64, H = style === 'pill' ? 72 : 96, W = H;
    g.font = '700 ' + fs + 'px ' + FONT;
    if (style === 'pill') W = Math.ceil(g.measureText(ch).width) + 44;
    cv.width = W; cv.height = H; g = cv.getContext('2d');
    g.font = '700 ' + fs + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    var cx = W / 2, cy = H / 2 + (style === 'pill' ? 2 : 4), gr;
    if (style === 'plain') { g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 8; g.shadowOffsetY = 2; g.fillStyle = col; g.fillText(ch, cx, cy); }
    else if (style === 'glow') { g.shadowColor = col; g.shadowBlur = 12; g.fillStyle = col; g.fillText(ch, cx, cy); g.shadowBlur = 0; g.fillText(ch, cx, cy); }
    else if (style === 'neon') { g.shadowColor = col; g.shadowBlur = 10; g.strokeStyle = col; g.lineWidth = 2; g.strokeText(ch, cx, cy); g.shadowBlur = 0; g.globalAlpha = .3; g.fillStyle = col; g.fillText(ch, cx, cy); g.globalAlpha = 1; g.strokeText(ch, cx, cy); }
    else if (style === 'outline') { g.strokeStyle = col; g.lineWidth = 3.4; g.strokeText(ch, cx, cy); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillText(ch, cx, cy); }
    else if (style === 'bubble' || style === 'bubbleG') {
      gr = g.createRadialGradient(cx - 14, cy - 18, 4, cx, cy, 46); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(.6, 'rgba(255,255,255,.1)'); gr.addColorStop(1, style === 'bubbleG' ? 'rgba(244,197,66,.38)' : 'rgba(255,255,255,.26)');
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 44, 0, 6.2832); g.fill();
      g.strokeStyle = style === 'bubbleG' ? 'rgba(244,197,66,.95)' : 'rgba(255,255,255,.8)'; g.lineWidth = 2.4; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 35, 3.7, 4.5); g.stroke();
      g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 6; g.fillStyle = col; g.fillText(ch, cx, cy + 1);
    }
    else if (style === 'tile') {
      g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
      gr = g.createLinearGradient(0, 8, 0, 88); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#d9efe5');
      rr(g, 9, 8, 78, 78, 18); g.fillStyle = gr; g.fill(); g.shadowColor = 'transparent';
      g.strokeStyle = GOLD; g.lineWidth = 3; g.stroke(); g.fillStyle = col; g.fillText(ch, cx, cy);
    }
    else if (style === 'coin') {
      g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
      gr = g.createRadialGradient(cx - 14, cy - 16, 4, cx, cy, 46); gr.addColorStop(0, '#fff4b8'); gr.addColorStop(.55, '#f4c542'); gr.addColorStop(1, '#b8860b');
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 44, 0, 6.2832); g.fill(); g.shadowColor = 'transparent';
      g.strokeStyle = '#8a6508'; g.lineWidth = 3; g.stroke(); g.strokeStyle = 'rgba(138,101,8,.55)'; g.lineWidth = 1.6; g.beginPath(); g.arc(cx, cy, 36, 0, 6.2832); g.stroke();
      g.fillStyle = col; g.fillText(ch, cx, cy + 1);
    }
    else {
      rr(g, 4, 6, W - 8, H - 12, (H - 12) / 2); g.fillStyle = 'rgba(255,255,255,.16)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 2; g.stroke();
      g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 6; g.fillStyle = col; g.fillText(ch, cx, cy);
    }
    return { c: cv, w: W, h: H, fs: fs };
  }

  var BN = graphemes('অআইউএওকখগঘচজটডতদনপবমযরলশসহ');
  var MIX = BN.concat(['C', 'H', 'S', '১', '৯', '২', 'A', 'B', 'জ্ঞ', 'ক্ষ']);
  var COLSET = BN.concat(graphemes('০১২৩৪৫৬৭৮৯'));
  var BG0 = ['#00241a', '#004935'], WG = ['rgba(255,255,255,.10)', 'rgba(10,154,115,.55)', 'rgba(0,106,78,.9)', '#003b2b'];
  var LY = [{ a: 22, f: .011, s: .0021, p: 0, o: -28 }, { a: 18, f: .015, s: -.0027, p: 2, o: 0 }, { a: 14, f: .02, s: .0033, p: 4, o: 26 }, { a: 10, f: .027, s: -.004, p: 1, o: 52 }];

  var CF = [
     { mode: 'bubble', glyph: 'plain', set: BN, col: ['#ffffff', '#7dffd6'], size: [60, 130], alpha: [.2, .5], gap: 200, until: 5000, wob: [20, 50], bg: ['#001a14', '#003a2c'] }
  ];

  function waveLetters(c, o) {
    var r = c.root, L = c.L, wv = o.wv || WG, sp = o.spd || 1, am = o.amp || 1, lvl = o.lvl || .26;
    r.style.background = 'linear-gradient(180deg,' + (o.bg || BG0).join(',') + ')';
    var cv = c.canvas(), g = cv.g;
    var ct = c.center('padding-bottom:12%');
    var lg = c.logo(ct, L, 'box-shadow:' + (o.lsh || '0 0 40px rgba(255,255,255,.25)'));
    var t = c.title(ct, o.tc || '#fff', 'margin-top:22px;' + (o.ts == null ? 'text-shadow:0 2px 12px rgba(0,0,0,.45)' : o.ts));
    var sb = c.sub(ct, o.sc || GOLD, o.ts == null ? 'text-shadow:0 2px 10px rgba(0,0,0,.45)' : '');
    var pc = c.pos(lg);
    hide(lg); hide(t); hide(sb);
    c.a(lg, [{ opacity: 0, transform: 'translateY(30px) scale(.8)' }, { opacity: 1, transform: 'none' }], { delay: 1900, duration: 1000 });
    c.fadeIn(t, 2700); c.fadeIn(sb, 3100);

    var sf = Math.max(.8, Math.min(1.25, Math.min(c.W, c.H) / 560));
    var sprites = o.set.map(function (ch, i) { return mkSprite(ch, o.glyph, o.col[i % o.col.length]); });
    var stars = [];
    if (o.stars) for (var i = 0; i < 80; i++) stars.push({ x: rnd(0, 1), y: rnd(0, .62), s: rnd(.7, 1.8), ph: rnd(0, 6.28) });
    var ps = [], tr = [], spawned = 0, nextS = 300, frame = 0, inited = false;

    function wy(i, x, t, lv) { var l = LY[i]; return lv + l.o + am * l.a * Math.sin(x * l.f + t * l.s * sp + l.p) + 6 * Math.sin(x * l.f * 2.3 - t * l.s * sp * 1.4); }
    function lvAt(t) { return cv.h * (1 - eio(seg(t, 200, 3200)) * lvl) + 20; }
    function spawn(t, lv) {
      var s = sprites[(Math.random() * sprites.length) | 0], W = cv.w, m = o.mode, x = rnd(W * .05, W * .95);
      if (o.snap) { var st = o.snap * sf; x = Math.round(x / st) * st; }
      var sz = rnd(o.size[0], o.size[1]) * sf, dh = s.h * sz / s.fs;
      var p = { sp: s, sz: sz, x: x, y: wy(1, x, t, lv) + dh * .5 + 6, born: t, ph: rnd(0, 6.28), rot: rnd(-.3, .3), vr: rnd(-.0009, .0009), vx: 0, vy: 0, dead: false, al: 0, i: spawned };
      p.a = rnd(o.alpha[0], o.alpha[1]);
      if (o.par) p.a *= .45 + .55 * (sz / sf - o.size[0]) / (o.size[1] - o.size[0]);
      if (m === 'float' || m === 'swirl' || m === 'flock') {
        p.vy = -rnd(o.rise[0], o.rise[1]); p.vx = o.fan ? ((x - W / 2) / (W / 2)) * o.fan + rnd(-.6, .6) : rnd(-.8, .8);
        if (m !== 'float') { p.bx = p.x; p.by = p.y; p.a0 = rnd(0, 6.28); p.os = rnd(.00025, .0006) * (spawned % 2 ? -1 : 1); p.R = Math.min(L * rnd(.75, 1.55), W * .46); p.lane = spawned % 2; }
      } else if (m === 'bubble') { p.vy = -rnd(1.7, 3.5); p.x0 = x; p.wob = rnd(o.wob[0], o.wob[1]); }
      else if (m === 'column') { p.vy = -rnd(1.8, 3.6); }
      else if (m === 'jump') { p.vy = -rnd(o.rise[0], o.rise[1]); p.vx = rnd(-1.7, 1.7); p.vr = rnd(-.004, .004); }
      else if (m === 'wind') { p.vy = -rnd(o.rise[0], o.rise[1]); p.vx = rnd(.3, 1); p.wvx = o.wind[0] * rnd(.7, 1.3); }
      ps.push(p); spawned++;
    }
    function step(t, dt) {
      var lv = lvAt(t), k = dt / 16, W = cv.w, H = cv.h, m = o.mode, i, p;
      if (o.total) { while (spawned < o.total && t >= nextS) { spawn(t, lv); nextS += o.win / o.total; } }
      else { while (t >= nextS) { if (t < o.until && ps.length < 70) spawn(t, lv); nextS += o.gap; } }
      frame++;
      for (i = ps.length - 1; i >= 0; i--) {
        p = ps[i]; var age = t - p.born, fade = 1, d;
        if (m === 'float') {
          p.vx += Math.sin(t * .0009 + p.ph) * .02 * k; p.vy += Math.cos(t * .0007 + p.ph * 1.3) * .014 * k;
          d = Math.pow(.978, k); p.vx *= d; p.vy *= d;
          if (p.y < H * .08) p.vy += .06 * k; if (p.y > lv - 36) p.vy -= .1 * k;
          if (p.x < 14) p.vx += .08 * k; if (p.x > W - 14) p.vx -= .08 * k;
          p.x += p.vx * k; p.y += p.vy * k; p.rot += p.vr * dt;
        } else if (m === 'bubble' || m === 'column') {
          p.y += p.vy * k;
          if (m === 'bubble') { p.x = p.x0 + Math.sin(age * .0021 + p.ph) * p.wob; p.rot = Math.sin(age * .0016 + p.ph) * .3; }
          fade = clamp01(p.y / (H * .2)); if (p.y < -p.sz * 2) p.dead = true;
        } else if (m === 'jump') {
          p.vy += .21 * k; p.x += p.vx * k; p.y += p.vy * k; p.rot += p.vr * dt;
          if (p.vy > 0 && p.y > wy(1, p.x, t, lv) + p.sz * 1.2) p.dead = true;
        } else if (m === 'wind') {
          p.vy += (o.wind[1] - p.vy) * .015 * k; p.vx += (p.wvx - p.vx) * .02 * k; p.x += p.vx * k; p.y += p.vy * k; p.rot += p.vr * dt;
          if (p.x > W + p.sz * 2 || p.y < -p.sz * 2) p.dead = true;
        } else {
          d = Math.pow(.978, k); p.vx *= d; p.vy *= d; p.bx += p.vx * k; p.by += p.vy * k;
          var w = eio(clamp01((age - 500) / 1700)), tx, ty, a, u;
          if (m === 'swirl') { a = p.a0 + t * p.os; tx = pc.x + Math.cos(a) * p.R; ty = pc.y + Math.sin(a) * p.R * .78; }
          else { u = (t * .00022 + p.i * .026) % 1; tx = u * (W + 160) - 80; ty = H * (.24 + p.lane * .16) + Math.sin(u * 9 + t * .0012) * H * .055; fade = Math.min(clamp01(u / .07), clamp01((1 - u) / .07)); }
          p.x = p.bx * (1 - w) + tx * w; p.y = p.by * (1 - w) + ty * w; p.rot = Math.sin(t * .002 + p.ph) * .25;
          if (p.y > lv - 20 && w < 1) p.y = Math.min(p.y, p.by);
        }
        p.al = p.a * Math.min(1, age / 450) * fade;
        if (o.trail && age > 300 && frame % 3 === 0 && p.y < lv - 30 && tr.length < 260) tr.push({ x: p.x + rnd(-6, 6), y: p.y + rnd(-4, 8), l: 1, vy: rnd(.1, .5), s: rnd(1, 2.4) });
        if (p.dead) ps.splice(i, 1);
      }
      for (i = tr.length - 1; i >= 0; i--) { var q = tr[i]; q.l -= .018 * k; q.y += q.vy * k; if (q.l <= 0) tr.splice(i, 1); }
    }
    function wave(i, t, lv) {
      g.fillStyle = wv[i]; g.beginPath(); g.moveTo(0, cv.h);
      for (var x = 0; x <= cv.w + 8; x += 8) g.lineTo(x, wy(i, x, t, lv));
      g.lineTo(cv.w, cv.h); g.closePath(); g.fill();
    }
    c.loop(function (t, dt) {
      if (!inited) { inited = true; if (c.reduced) for (var q = 0; q < t - 40; q += 32) step(q, 32); }
      step(t, dt);
      var lv = lvAt(t), W = cv.w, H = cv.h, i;
      g.clearRect(0, 0, W, H);
      for (i = 0; i < stars.length; i++) { var s = stars[i]; g.fillStyle = 'rgba(255,255,255,' + (.3 + .5 * Math.sin(t * .002 + s.ph)) + ')'; g.fillRect(s.x * W, s.y * H, s.s, s.s); }
      wave(0, t, lv);
      for (i = 0; i < tr.length; i++) { var q = tr[i]; g.globalAlpha = q.l * .8; g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(q.x, q.y, q.s, 0, 6.2832); g.fill(); }
      for (i = 0; i < ps.length; i++) {
        var p = ps[i]; if (p.al <= .01) continue;
        var sc = p.sz / p.sp.fs, dw = p.sp.w * sc, dh = p.sp.h * sc;
        if (p.x < -dw || p.x > W + dw || p.y < -dh) continue;
        g.globalAlpha = p.al; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.drawImage(p.sp.c, -dw / 2, -dh / 2, dw, dh); g.restore();
      }
      g.globalAlpha = 1;
      wave(1, t, lv); wave(2, t, lv); wave(3, t, lv);
    });
  }
  S[44] = function (c) { waveLetters(c, CF[0]); };

  function goldStarNet(c) {
    var cv = c.canvas(), g = cv.g, root = c.root;
    cv.c.style.pointerEvents = 'none'; cv.c.style.opacity = '0';
    try { if (root.children.length > 1) root.insertBefore(cv.c, root.children[1]); } catch (e) {}
    c.a(cv.c, [{ opacity: 0 }, { opacity: 1 }], { delay: 900, duration: 1400, easing: 'linear' });
    var mob = cv.w < 700, SP = reduced ? .4 : 1, TH = mob ? 100 : 130, N = mob ? 60 : 100, i, j;
    var ps = [], sh = [], lastSh = 0;
    for (i = 0; i < N; i++) ps.push({ x: rnd(0, cv.w), y: rnd(0, cv.h), vx: rnd(-.3, .3), vy: rnd(-.3, .3), s: rnd(1, 2.4), ph: rnd(0, 6) });
    c.loop(function (t, dtm) {
      var dt = Math.min(50, dtm) / 16 * SP, W = cv.w, H = cv.h, a, b, d, al;
      g.clearRect(0, 0, W, H);
      for (i = 0; i < ps.length; i++) {
        a = ps[i]; a.x += a.vx * dt; a.y += a.vy * dt;
        if (a.x < 0 || a.x > W) a.vx *= -1;
        if (a.y < 0 || a.y > H) a.vy *= -1;
        a.al = .55 + .45 * Math.sin(t * .003 + a.ph);
      }
      g.lineWidth = 1;
      for (i = 0; i < ps.length; i++) for (j = i + 1; j < ps.length; j++) {
        a = ps[i]; b = ps[j]; d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < TH) { al = (1 - d / TH) * .42; g.strokeStyle = 'rgba(244,197,66,' + al + ')'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
      }
      g.fillStyle = '#f4c542';
      for (i = 0; i < ps.length; i++) { a = ps[i]; g.globalAlpha = Math.min(1, a.al); g.beginPath(); g.arc(a.x, a.y, a.s, 0, 6.2832); g.fill(); }
      g.globalAlpha = 1;
      if (t > 1500 && t - lastSh > 1900) { lastSh = t; sh.push({ x: rnd(0, W * .8), y: rnd(0, H * .35), l: 1 }); }
      sh = sh.filter(function (s) { return (s.l -= .012 * dt) > 0; });
      sh.forEach(function (s) {
        s.x += 7 * dt; s.y += 3.6 * dt;
        var gr = g.createLinearGradient(s.x, s.y, s.x - 80, s.y - 40);
        gr.addColorStop(0, 'rgba(255,240,180,' + s.l + ')'); gr.addColorStop(1, 'rgba(255,240,180,0)');
        g.strokeStyle = gr; g.lineWidth = 2; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - 80, s.y - 40); g.stroke();
      });
    });
  }
  var _S44 = S[44];
  S[44] = function (c) { _S44(c); try { goldStarNet(c); } catch (e) { try { console.warn('starnet', e); } catch (e2) {} } };

  function mount(host) {
    var n = 44, c = new Ctx(host);
    try { S[n](c); } catch (err) { try { console.warn('splash', n, err); } catch (e2) {} c.destroy(); return null; }
    try { c.root.style.opacity = '0'; c.root.style.transition = 'opacity .5s ease'; requestAnimationFrame(function () { requestAnimationFrame(function () { c.root.style.opacity = '1'; }); }); } catch (e3) {}
    c.start();
    return { style: n, name: NAMES[n - 1], destroy: function () { c.destroy(); } };
  }

  window.CHSSplash = { mount: mount, names: NAMES, count: NAMES.length, config: CFG };
})();

window.CHSSplash.config.logo="logo-splash.webp";

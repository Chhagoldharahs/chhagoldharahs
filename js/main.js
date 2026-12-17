const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  const accordionBtns = document.querySelectorAll('.accordion-btn');
  accordionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const content = btn.nextElementSibling;
      const isActive = btn.classList.contains('active');
      document.querySelectorAll('.accordion-content').forEach(c => c.classList.remove('open'));
      document.querySelectorAll('.accordion-btn').forEach(b => b.classList.remove('active'));
      if (!isActive) {
        btn.classList.add('active');
        content.classList.add('open');
        requestAnimationFrame(() => {
          const navHeader = document.querySelector('header.main-nav');
          const noticeBar = document.querySelector('.notice-ticker-bar');
          const headerOffset = (navHeader ? navHeader.offsetHeight : 0)
                              + (noticeBar ? noticeBar.offsetHeight : 0);
          const btnTop = btn.getBoundingClientRect().top + window.pageYOffset;
          window.scrollTo({
            top: btnTop - headerOffset - 8,
            behavior: 'smooth'
          });
        });
      }
    });
  });

  if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn || btn.disabled) return;
      const rect = btn.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'chs-ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      const cs = getComputedStyle(btn);
      if (cs.position === 'static') btn.style.position = 'relative';
      if (cs.overflow !== 'hidden') btn.style.overflow = 'hidden';
      btn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    }, { passive: true });
  }

  if ('IntersectionObserver' in window && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    const fadeItems = document.querySelectorAll('.accordion-item');
    fadeItems.forEach(it => it.classList.add('chs-fade-ready'));
    const chsFadeObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('chs-in-view');
          chsFadeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    fadeItems.forEach(it => chsFadeObserver.observe(it));
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#cat"]');
    if (!link) return;
    const targetItem = document.getElementById(link.getAttribute('href').slice(1));
    const targetBtn = targetItem ? targetItem.querySelector('.accordion-btn') : null;
    if (!targetBtn) return;
    e.preventDefault();
    if (targetBtn.classList.contains('active')) {
      targetBtn.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      targetBtn.click();
    }
  });

  let currentSlide = 0;
  let bannerSlideIntervalId = null;
  function initBannerSlideshow() {
    const box = document.getElementById('bannerSlideshow');
    if (!box) return;
    if (bannerSlideIntervalId) { clearInterval(bannerSlideIntervalId); bannerSlideIntervalId = null; }
    currentSlide = 0;
    const slides = box.querySelectorAll('.slide-img');
    if (!slides.length) return;
    bannerSlideIntervalId = setInterval(() => {
      const liveSlides = box.querySelectorAll('.slide-img');
      if (!liveSlides.length) return;
      if (liveSlides[currentSlide]) liveSlides[currentSlide].classList.remove('active');
      currentSlide = (currentSlide + 1) % liveSlides.length;
      if (liveSlides[currentSlide]) liveSlides[currentSlide].classList.add('active');
    }, 4000);
  }
  initBannerSlideshow();

  async function fetchSheetRows(sheetName) {
    const res = await fetch('/api/site-data?sheet=' + encodeURIComponent(sheetName));
    const rows = await res.json();
    if (!Array.isArray(rows)) {
      const msg = (rows && (rows.error || rows.debug)) || ('HTTP ' + res.status);
      throw new Error(msg);
    }
    rows.forEach((r) => {
      Object.keys(r).forEach((k) => {
        const trimmed = k.trim();
        if (trimmed !== k && !(trimmed in r)) {
          r[trimmed] = r[k];
          delete r[k];
        }
      });
    });
    return rows;
  }

  async function loadBannerFromServer() {
    const box = document.getElementById('bannerSlideshow');
    if (!box) return;
    try {
      const rows = await fetchSheetRows('Banner');
      if (!rows.length) return;
      const urls = rows.map((r) => toDriveImgUrl(r.PhotoURL)).filter(Boolean);
      if (!urls.length) return;
      box.innerHTML = urls.map((url, i) => `<img src="${escapeHtml(url)}" alt="ছাগলধরা উচ্চ বিদ্যালয়" class="slide-img${i === 0 ? ' active' : ''}" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async">`).join('');
      initBannerSlideshow();
    } catch (e) {

    }
  }

  let firefliesBuilt = false;
  function buildFireflies(count) {
    if (firefliesBuilt) return;
    firefliesBuilt = true;
    const field = document.getElementById('fireflyField');
    if (!field) return;
    const rnd = (min, max) => Math.random() * (max - min) + min;
    let css = '';
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const startX = rnd(2, 96);
      const startY = rnd(4, 94);

      const wpCount = 7;
      const wp = Array.from({ length: wpCount }, () => ({
        x: rnd(-7, 7),
        y: rnd(-5.5, 5.5)
      }));
      let path = `0%{transform:translate(0,0);}`;
      wp.forEach((p, idx) => {
        const pct = ((idx + 1) / (wpCount + 1) * 100).toFixed(2);
        path += `${pct}%{transform:translate(${p.x.toFixed(1)}vw,${p.y.toFixed(1)}vh);}`;
      });
      path += `100%{transform:translate(0,0);}`;
      css += `@keyframes fireflyPath${i}{${path}}`;
      const dur = rnd(26, 46).toFixed(1);
      const delay = rnd(0, 10).toFixed(1);
      const glowDur = rnd(3.5, 7.5).toFixed(1);
      const glowDelay = rnd(0, 6).toFixed(1);
      const size = rnd(3, 6.5).toFixed(1);

      const hue = rnd(-16, 14).toFixed(0);
      const bright = rnd(0.88, 1.18).toFixed(2);
      const el = document.createElement('div');
      el.className = 'firefly';
      el.style.left = startX + 'vw';
      el.style.top = startY + 'vh';
      el.style.width = size + 'px';
      el.style.height = size + 'px';
      el.style.animation = `fireflyPath${i} ${dur}s ease-in-out infinite ${delay}s`;
      const core = document.createElement('div');
      core.className = 'firefly-core';
      core.style.filter = `hue-rotate(${hue}deg) brightness(${bright})`;
      core.style.animation = `fireflyGlow ${glowDur}s ease-in-out infinite ${glowDelay}s`;
      el.appendChild(core);
      frag.appendChild(el);
    }
    const styleTag = document.createElement('style');
    styleTag.textContent = css;
    document.head.appendChild(styleTag);
    field.appendChild(frag);
  }

  let nightAudioCtx = null;
  let nightMasterGain = null;
  let nightAmbienceTimer = null;
  let nightAmbienceActive = false;

  function ensureNightAudio() {
    if (nightAudioCtx) return nightAudioCtx;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      nightAudioCtx = new Ctx();
      nightMasterGain = nightAudioCtx.createGain();
      nightMasterGain.gain.value = 0;
      nightMasterGain.connect(nightAudioCtx.destination);
    } catch (e) { nightAudioCtx = null; }
    return nightAudioCtx;
  }

  function cricketChirp(ctx, dest, time) {
    const pulses = 3 + Math.floor(Math.random() * 3);
    const baseFreq = 3600 + Math.random() * 1000;
    for (let i = 0; i < pulses; i++) {
      const t = time + i * 0.055;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = baseFreq + Math.random() * 150;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      osc.connect(g); g.connect(dest);
      osc.start(t); osc.stop(t + 0.05);
    }
  }

  function scheduleNightLoop() {
    if (!nightAmbienceActive || !nightAudioCtx) return;
    const now = nightAudioCtx.currentTime;
    const chirpCount = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < chirpCount; i++) {
      cricketChirp(nightAudioCtx, nightMasterGain, now + Math.random() * 3.2);
    }
    nightAmbienceTimer = setTimeout(scheduleNightLoop, 2200 + Math.random() * 1600);
  }

  function playNightAmbience() {
    const ctx = ensureNightAudio();
    if (!ctx) return;
    nightAmbienceActive = true;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    nightMasterGain.gain.cancelScheduledValues(now);
    nightMasterGain.gain.setValueAtTime(nightMasterGain.gain.value, now);
    nightMasterGain.gain.linearRampToValueAtTime(1, now + 1.4);
    scheduleNightLoop();
  }

  function stopNightAmbience() {
    nightAmbienceActive = false;
    if (nightAmbienceTimer) { clearTimeout(nightAmbienceTimer); nightAmbienceTimer = null; }
    if (nightAudioCtx && nightMasterGain) {
      const now = nightAudioCtx.currentTime;
      nightMasterGain.gain.cancelScheduledValues(now);
      nightMasterGain.gain.setValueAtTime(nightMasterGain.gain.value, now);
      nightMasterGain.gain.linearRampToValueAtTime(0, now + 0.8);
    }
  }

  const themeToggle = document.getElementById('themeToggle');

  const candleToggleBtn = document.getElementById('candleToggle');
  const candleCanvas = document.getElementById('candleMiniCanvas');
  const candleCtx = candleCanvas ? candleCanvas.getContext('2d') : null;
  let candleLit = true;
  let candleTime = 0;
  let candleSmoke = [];
  let candleAudioCtx = null;

  function ensureCandleAudio(){
    if (!candleAudioCtx){
      try { candleAudioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){ candleAudioCtx = null; }
    }
    if (candleAudioCtx && candleAudioCtx.state === 'suspended') candleAudioCtx.resume();
    return candleAudioCtx;
  }
  function playCandleExtinguish(){
    const ctx = ensureCandleAudio(); if (!ctx) return;
    try{
      const bufferSize = ctx.sampleRate * 0.3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource(); noise.buffer = buffer;
      const filter = ctx.createBiquadFilter(); filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.28);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.16, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
      noise.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      noise.start();
    }catch(e){}
  }
  function playCandleIgnite(){
    const ctx = ensureCandleAudio(); if (!ctx) return;
    try{
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(360, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.14);
    }catch(e){}
  }
  function spawnCandleSmoke(){
    if (!candleCanvas) return;
    for (let i = 0; i < 8; i++){
      setTimeout(() => {
        candleSmoke.push({ x: candleCanvas.width/2, y: candleCanvas.height - 14, vx: (Math.random()-0.5)*0.4, vy: -0.6, r: 1, a: 0.7 });
      }, i * 30);
    }
  }
  function roundRectPath(ctx, x, y, w, h, r){
    ctx.beginPath();
    ctx.moveTo(x+r, y);
    ctx.arcTo(x+w, y, x+w, y+h, r);
    ctx.arcTo(x+w, y+h, x, y+h, r);
    ctx.arcTo(x, y+h, x, y, r);
    ctx.arcTo(x, y, x+w, y, r);
    ctx.closePath();
  }
  function renderCandleMini(){
    if (candleCtx){
      candleTime += 0.07;
      const w = candleCanvas.width, h = candleCanvas.height;
      candleCtx.clearRect(0, 0, w, h);
      const cx = w/2, baseY = h - 6;

      candleCtx.beginPath();
      candleCtx.ellipse(cx, baseY+3, 11, 3, 0, 0, Math.PI*2);
      const saucerGrad = candleCtx.createLinearGradient(cx-11, baseY, cx+11, baseY+6);
      if (candleLit){
        saucerGrad.addColorStop(0, '#fff3b8'); saucerGrad.addColorStop(0.5, '#d8a538'); saucerGrad.addColorStop(1, '#5c3c0c');
      } else {
        saucerGrad.addColorStop(0, '#3d2f14'); saucerGrad.addColorStop(1, '#0a0802');
      }
      candleCtx.fillStyle = saucerGrad;
      candleCtx.fill();

      const waxW = 7, waxH = 20, waxX = cx - waxW/2, waxY = baseY - waxH;
      const waxGrad = candleCtx.createLinearGradient(waxX, 0, waxX+waxW, 0);
      if (candleLit){
        waxGrad.addColorStop(0, '#bfa893'); waxGrad.addColorStop(0.4, '#f7ebe0'); waxGrad.addColorStop(0.8, '#e5d4c3'); waxGrad.addColorStop(1, '#78614c');
      } else {
        waxGrad.addColorStop(0, '#10121a'); waxGrad.addColorStop(0.5, '#252936'); waxGrad.addColorStop(1, '#0a0b12');
      }
      candleCtx.fillStyle = waxGrad;
      roundRectPath(candleCtx, waxX, waxY, waxW, waxH, 2);
      candleCtx.fill();

      const wickTopY = waxY - 6;
      candleCtx.strokeStyle = candleLit ? '#2b2b2b' : '#111';
      candleCtx.lineWidth = 1;
      candleCtx.beginPath();
      candleCtx.moveTo(cx, waxY);
      candleCtx.lineTo(cx+1, wickTopY);
      candleCtx.stroke();

      if (candleLit){
        const flicker = Math.sin(candleTime*2)*1.1 + Math.sin(candleTime*4.1)*0.5;
        const tipX = cx + flicker*0.6;
        const tipY = wickTopY - 15 - Math.sin(candleTime*2.3)*0.8;

        const glow = candleCtx.createRadialGradient(cx, wickTopY-6, 1, cx, wickTopY-6, 16);
        glow.addColorStop(0, 'rgba(255,140,0,0.55)');
        glow.addColorStop(1, 'rgba(255,60,0,0)');
        candleCtx.fillStyle = glow;
        candleCtx.beginPath(); candleCtx.arc(cx, wickTopY-6, 16, 0, Math.PI*2); candleCtx.fill();

        candleCtx.beginPath();
        candleCtx.moveTo(cx-2.4, wickTopY);
        candleCtx.quadraticCurveTo(cx-3.4+flicker*0.2, wickTopY-8, tipX, tipY);
        candleCtx.quadraticCurveTo(cx+3.4+flicker*0.2, wickTopY-8, cx+2.4, wickTopY);
        candleCtx.closePath();
        const flameGrad = candleCtx.createLinearGradient(cx, wickTopY, cx, tipY);
        flameGrad.addColorStop(0, '#c40000'); flameGrad.addColorStop(0.25, '#ff4800');
        flameGrad.addColorStop(0.6, '#ffc400'); flameGrad.addColorStop(1, '#ffffff');
        candleCtx.fillStyle = flameGrad;
        candleCtx.shadowColor = '#ff9900'; candleCtx.shadowBlur = 6;
        candleCtx.fill();
        candleCtx.shadowBlur = 0;

        candleCtx.beginPath();
        candleCtx.ellipse(cx, wickTopY-1, 1.6, 1.1, 0, 0, Math.PI*2);
        candleCtx.fillStyle = 'rgba(0,140,255,0.9)';
        candleCtx.fill();
      } else {

        candleCtx.beginPath();
        candleCtx.arc(cx, wickTopY, 1, 0, Math.PI*2);
        candleCtx.fillStyle = '#222';
        candleCtx.fill();
      }

      for (let i = candleSmoke.length - 1; i >= 0; i--){
        const p = candleSmoke[i];
        p.x += p.vx; p.y += p.vy; p.r += 0.05; p.a -= 0.02;
        if (p.a <= 0){ candleSmoke.splice(i, 1); continue; }
        candleCtx.beginPath();
        candleCtx.fillStyle = `rgba(190,190,190,${p.a})`;
        candleCtx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        candleCtx.fill();
      }
    }
    candleRaf = 0;
    if (candleShouldRun()) candleRaf = requestAnimationFrame(renderCandleMini);
  }

  let candleRaf = 0, candleOnScreen = true;
  function candleShouldRun(){
    return candleOnScreen && !document.hidden && !document.documentElement.classList.contains('chs-focus');
  }
  function candleKick(){ if (candleCtx && !candleRaf && candleShouldRun()) candleRaf = requestAnimationFrame(renderCandleMini); }
  window.chsCandleKick = candleKick;
  if (candleCtx){
    if ('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ candleOnScreen = es[es.length-1].isIntersecting; candleKick(); }, { rootMargin: '60px' }).observe(candleCanvas);
    }
    document.addEventListener('visibilitychange', candleKick);
    candleKick();
  }

  function setSiteTheme(isDark){
    document.body.classList.toggle('dark-theme', isDark);
    themeToggle.innerText = isDark ? '☀️' : '🌙';
    candleLit = !isDark;
    if (isDark) {
      buildFireflies(10);
      playNightAmbience();
    } else {
      stopNightAmbience();
    }
  }

  themeToggle.addEventListener('click', () => {
    setSiteTheme(!document.body.classList.contains('dark-theme'));
  });

  if (candleToggleBtn){
    candleToggleBtn.addEventListener('click', () => {
      const goingDark = !document.body.classList.contains('dark-theme');
      setSiteTheme(goingDark);
      if (goingDark){ playCandleExtinguish(); spawnCandleSmoke(); }
      else { playCandleIgnite(); }
    });
  }

  const langToggle = document.getElementById('langToggle');
  let currentSiteLang = 'bn';
  langToggle.addEventListener('click', () => {
    if (currentSiteLang === 'bn') {
      currentSiteLang = 'en';
      langToggle.innerText = 'BN';
      translateToEnglish();
    } else {
      currentSiteLang = 'bn';
      langToggle.innerText = 'EN';
      translateToBangla();
    }
  });

  function setHeroStat(id, bnHtml, enText, isLive) {
    const el = document.getElementById(id);
    if (!el) return;
    el.dataset.en = enText;
    if (isLive) {
      el.dataset.bn = bnHtml;
      el.dataset.live = '1';
    }
    if (el.dataset.counting !== '1') {
      const en = (typeof currentSiteLang !== 'undefined' && currentSiteLang === 'en');
      el.innerHTML = en ? enText : bnHtml;
    }
    if (isLive && typeof el._onLive === 'function') el._onLive();
  }

  function syncHeroPassRate(isLive) {
    const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    const toBn = (str) => String(str).replace(/[0-9]/g, d => bnDigits[d]);
    const rows = document.querySelectorAll('#boardResultTableBody tr[data-year]');
    if (!rows.length) return;
    let latestRow = rows[0];
    let latestYear = parseInt(latestRow.getAttribute('data-year'), 10) || 0;
    rows.forEach(row => {
      const y = parseInt(row.getAttribute('data-year'), 10) || 0;
      if (y > latestYear) { latestYear = y; latestRow = row; }
    });
    const rateCell = latestRow.querySelector('.br-rate');
    if (!rateCell) return;
    const rateText = rateCell.textContent.trim();
    const rateEnDigits = rateText.replace(/[০-৯]/g, d => bnDigits.indexOf(d));
    const roundedRate = Math.round(parseFloat(rateEnDigits)) + '%';
    setHeroStat('heroPassRate', toBn(roundedRate), roundedRate, isLive);
    setHeroStat('heroPassYear', `পাসের হার (${toBn(latestYear)})`, `Pass Rate (${latestYear})`, isLive);
  }
  syncHeroPassRate(false);

  function updateStaffTotals(isLive) {
    const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    const toBn = (num) => String(num).replace(/[0-9]/g, d => bnDigits[d]);
    const subjectEl = document.getElementById('staffCountSubject');
    const adminEl = document.getElementById('staffCountAdmin');
    const supportEl = document.getElementById('staffCountSupport');
    if (!subjectEl || !adminEl || !supportEl) return;
    const total = (Number(subjectEl.dataset.count) || 0) + (Number(adminEl.dataset.count) || 0) + (Number(supportEl.dataset.count) || 0);
    setHeroStat('heroStaffCount', toBn(total), String(total), isLive);
    const titleEl = document.getElementById('staffTotalTitle');
    if (titleEl) {
      titleEl.innerHTML = `৩. শিক্ষক/শিক্ষিকা ও কর্মচারী পরিচিতি (মোট ${toBn(total)} জন)`;
    }
  }
  updateStaffTotals(false);

  (function syncYearsOfTradition() {
    const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    const toBn = (num) => String(num).replace(/[0-9]/g, d => bnDigits[d]);
    const FOUNDED_YEAR = 1992;
    const years = new Date().getFullYear() - FOUNDED_YEAR;
    setHeroStat('heroYearsCount', `${toBn(years)} বছর`, `${years} Years`, true);
  })();

  (function loadBloodDonors() {
    const container = document.getElementById('bloodDonorContainer');
    if (!container) return;

    const SHEET_ID = '1EtLGoXIu6UbG_ELcbpXOILHObG3uySy9dzLtVCMmJoM';
    const SHEET_NAME = 'Form responses 1';

    const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    const toBn = (num) => String(num).replace(/[0-9]/g, d => bnDigits[d]);
    const escapeHtml = (s) => String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/`/g, '&#96;');
    const groupLabelBn = {
      'O+': 'ও পজিটিভ', 'O-': 'ও নেগেটিভ',
      'A+': 'এ পজিটিভ', 'A-': 'এ নেগেটিভ',
      'B+': 'বি পজিটিভ', 'B-': 'বি নেগেটিভ',
      'AB+': 'এবি পজিটিভ', 'AB-': 'এবি নেগেটিভ'
    };
    const groupOrder = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'];

    const cellText = (cell) => (cell ? (cell.f != null ? cell.f : cell.v) : '');
    const url = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(SHEET_NAME)}`;

    const findCol = (cols, matches) => cols.findIndex(c =>
      matches.some(m => String(c.label || '').trim().toLowerCase().includes(m)));

    fetch(url)
      .then(res => res.text())
      .then(text => {
        const jsonStr = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
        const data = JSON.parse(jsonStr);
        const cols = (data.table && data.table.cols) || [];
        const rows = (data.table && data.table.rows) || [];

        const idxName = findCol(cols, ['নাম', 'name']);
        const idxIdentity = findCol(cols, ['পরিচয়', 'identif', 'designat', 'class']);
        const idxGroup = findCol(cols, ['ব্লাড', 'blood', 'group']);
        const idxDate = findCol(cols, ['রক্তদান', 'donat', 'donet', 'date']);
        const idxPhone = findCol(cols, ['মোবাইল', 'phone', 'mobile', 'contact']);

        const donors = rows.map(r => ({
          name: idxName > -1 ? cellText(r.c[idxName]) : '',
          identity: idxIdentity > -1 ? cellText(r.c[idxIdentity]) : '',
          group: String(idxGroup > -1 ? cellText(r.c[idxGroup]) : '').trim().toUpperCase().replace(/\s+/g, ''),
          date: idxDate > -1 ? cellText(r.c[idxDate]) : '',
          phone: String(idxPhone > -1 ? cellText(r.c[idxPhone]) : '').trim()
        })).filter(d => d.name && d.group);

        if (!donors.length) {
          container.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:20px 0;" data-en="No donor information added yet.">এখনো কোনো দাতার তথ্য যোগ করা হয়নি।</p>';
          return;
        }

        const grouped = {};
        donors.forEach(d => { (grouped[d.group] = grouped[d.group] || []).push(d); });

        const allGroups = Object.keys(grouped).sort((a, b) => {
          const ai = groupOrder.indexOf(a), bi = groupOrder.indexOf(b);
          return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
        });

        let html = '';
        allGroups.forEach((group, idx) => {
          const list = grouped[group];
          const label = groupLabelBn[group] || group;
          html += `<h4 class="donor-group-title" style="margin:${idx === 0 ? '0 0 12px' : '24px 0 12px'};">${escapeHtml(label)} - ${escapeHtml(group)} (${toBn(list.length)} জন)</h4>`;
          html += '<div class="donor-list-box">';
          list.forEach(d => {
            const telHref = 'tel:' + d.phone.replace(/[^0-9+]/g, '');
            html += '<div class="donor-row">';
            html += `<div class="donor-name">${escapeHtml(d.name)}</div>`;
            if (d.identity) html += `<div class="donor-identity">${escapeHtml(d.identity)}</div>`;
            html += '<div class="donor-footer">';
            html += `<span class="donor-date">শেষ রক্তদান: ${escapeHtml(d.date)}</span>`;
            html += `<a href="${telHref}" class="donor-phone-link">📞 ${escapeHtml(d.phone)}</a>`;
            html += '</div></div>';
          });
          html += '</div>';
        });

        container.innerHTML = html;
      })
      .catch(() => {
        container.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:20px 0;" data-en="Could not load the list. Please try again later.">তালিকা লোড করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।</p>';
      });
  })();

  function translateToEnglish() {
    document.querySelectorAll('[data-en]').forEach(el => {
      if (el.closest('#devModal')) return;
      if (!el.dataset.bn) el.dataset.bn = el.innerHTML;
      el.innerHTML = el.dataset.en;
    });
    document.querySelectorAll('[data-en-placeholder]').forEach(el => {
      if (el.closest('#devModal')) return;
      if (!el.dataset.bnPlaceholder) el.dataset.bnPlaceholder = el.placeholder;
      el.placeholder = el.dataset.enPlaceholder;
    });
  }

  function translateToBangla() {
    document.querySelectorAll('[data-bn]').forEach(el => {
      if (el.closest('#devModal')) return;
      el.innerHTML = el.dataset.bn;
    });
    document.querySelectorAll('[data-bn-placeholder]').forEach(el => {
      if (el.closest('#devModal')) return;
      el.placeholder = el.dataset.bnPlaceholder;
    });
  }

  (function initHeroStatCountUp(){
    const bnDigitsArr = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    const toBnStr = (numStr) => String(numStr).replace(/[0-9]/g, d => bnDigitsArr[d]);
    const toEnStr = (str) => String(str).replace(/[০-৯]/g, d => bnDigitsArr.indexOf(d));

    function parseStatValue(rawText){
      const enText = toEnStr(rawText);
      const m = enText.match(/^(\D*)([\d.]+)(.*)$/);
      if (!m) return null;
      const target = parseFloat(m[2]);
      if (isNaN(target)) return null;
      const decimals = (m[2].split('.')[1] || '').length;
      return { prefix: m[1], suffix: m[3], target, decimals };
    }

    function isEnglishNow(){
      return typeof currentSiteLang !== 'undefined' && currentSiteLang === 'en';
    }

    function animateStat(el){
      if (!el || el.dataset.countUpDone === '1') return;
      const originalHTML = el.innerHTML;
      const parsed = parseStatValue(el.textContent.trim());
      if (!parsed) return;
      el.dataset.countUpDone = '1';
      el.dataset.counting = '1';

      const { prefix, suffix, target, decimals } = parsed;
      const duration = 1400;
      const startTime = performance.now();

      function frame(now){
        const t = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        const currentNumStr = (target * eased).toFixed(decimals);
        const shown = isEnglishNow() ? currentNumStr : toBnStr(currentNumStr);
        el.textContent = prefix + shown + suffix;
        if (t < 1){
          requestAnimationFrame(frame);
        } else {
          delete el.dataset.counting;

          el.innerHTML = isEnglishNow() ? (el.dataset.en || originalHTML) : (el.dataset.bn || originalHTML);
        }
      }
      requestAnimationFrame(frame);
    }

    const statEls = Array.from(document.querySelectorAll('.hero-stats .stat-box b'));
    if (!statEls.length) return;

    function startWhenLive(el){
      if (el.dataset.live === '1') { animateStat(el); return; }
      let started = false;
      const go = () => { if (started) return; started = true; el._onLive = null; animateStat(el); };
      el._onLive = go;
      setTimeout(go, 3500);
    }
    function playAll(){ statEls.forEach(startWhenLive); }

    const grid = document.querySelector('.hero-stats');
    if (grid && 'IntersectionObserver' in window){
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting){
            playAll();
            observer.disconnect();
          }
        });
      }, { threshold: 0.3 });
      observer.observe(grid);
    } else {
      playAll();
    }
  })();

  const modalLangToggle = document.getElementById('modalLangToggle');
  const devInfoText = document.getElementById('devInfoText');
  let currentModalLang = 'bn';
  if (modalLangToggle && devInfoText) {
    modalLangToggle.addEventListener('click', () => {
      if (currentModalLang === 'bn') {
        currentModalLang = 'en';
        modalLangToggle.innerText = 'BN';
        devInfoText.innerText = devInfoText.getAttribute('data-en');
      } else {
        currentModalLang = 'bn';
        modalLangToggle.innerText = 'EN';
        devInfoText.innerText = devInfoText.getAttribute('data-bn');
      }
    });
  }

  function driveDownloadUrl(url) {
    if (!url) return '';
    const m = String(url).match(/\/d\/([a-zA-Z0-9_-]+)/) || String(url).match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (m && m[1]) return `https://drive.google.com/uc?export=download&id=${m[1]}`;
    return /^https?:\/\//i.test(String(url).trim()) ? String(url).trim() : '';
  }

  async function loadDownloadsFromServer() {
    const box = document.getElementById('downloadsDynamicBox');
    try {
      const rows = await fetchSheetRows('Downloads');
      if (!box) return;
      if (!rows.length) {
        box.innerHTML = '<p class="empty-hint">এখনো কোনো ফাইল যোগ করা হয়নি।</p>';
        return;
      }
      box.innerHTML = rows.map((r) => {
        const fileUrl = driveDownloadUrl(r.FileURL);
        const btn = fileUrl
          ? `<a href="${escapeHtml(fileUrl)}" target="_blank" rel="noopener" class="btn-gold-sm" style="text-decoration:none; display:inline-block;">ডাউনলোড</a>`
          : `<button class="btn-gold-sm" disabled style="opacity:0.6;">শীঘ্রই আসছে</button>`;
        return `
              <div style="display: flex; justify-content: space-between; align-items: center; background: var(--card-bg); padding: 16px 20px; border-radius: 12px; border: 1px solid var(--border); box-shadow: var(--shadow-sm); gap: 12px; flex-wrap: wrap;">
                <span style="font-weight: 500;">${escapeHtml(r.TitleBn || '')}</span>
                ${btn}
              </div>`;
      }).join('');
    } catch (e) {
      if (box) box.innerHTML = '<p class="empty-hint">তালিকা লোড করা যায়নি, একটু পর আবার চেষ্টা করুন।</p>';
    }
  }

  async function loadHolidaysFromServer() {
    const box = document.getElementById('holidayTableBox');
    const totalEl = document.getElementById('holidayTotalDays');
    const occEl = document.getElementById('holidayOccasions');
    const longEl = document.getElementById('holidayLongVacations');
    try {
      const rows = await fetchSheetRows('Holidays');

      if (!box) return;
      if (!rows.length) {
        box.innerHTML = '<p class="empty-hint">এখনো কোনো ছুটি যোগ করা হয়নি।</p>';
        return;
      }

      const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
      const toBn = (num) => String(num).replace(/[0-9]/g, d => bnDigits[d]);
      let totalDays = 0;
      let longCount = 0;

      let html = '<table class="custom-table"><thead><tr><th>ক্র.নং</th><th>উপলক্ষ</th><th>তারিখ</th><th>মোট দিন</th></tr></thead><tbody>';
      rows.forEach((r, i) => {
        const daysNum = parseInt(bnDigitsToEn(r.Days), 10) || 0;
        totalDays += daysNum;
        if (daysNum >= 5) longCount++;
        html += `<tr><td>${toBn(String(i + 1).padStart(2, '0'))}</td><td>${escapeHtml(r.Occasion || '')}</td><td>${escapeHtml(r.Date || '')}</td><td>${escapeHtml(r.Days || '')}</td></tr>`;
      });
      html += '<tr><td colspan="3" style="text-align:right; font-weight:700;">সাপ্তাহিক ছুটি (প্রতি শুক্রবার)</td><td>৫২ দিন/বছর</td></tr>';
      html += '</tbody></table>';
      box.innerHTML = html;

      if (totalEl) totalEl.textContent = toBn(totalDays + 52) + ' দিন';
      if (occEl) occEl.textContent = toBn(rows.length) + 'টি';
      if (longEl) longEl.textContent = toBn(longCount) + 'টি';
    } catch (e) {
      if (box) box.innerHTML = '<p class="empty-hint">ছুটির তালিকা লোড করা যায়নি, একটু পর আবার চেষ্টা করুন।</p>';
    }
  }

  async function loadGalleryFromServer() {
    const box = document.getElementById('galleryDynamicBox');
    try {
      const rows = await fetchSheetRows('Gallery');

      lightboxImages = rows
        .filter((r) => r.PhotoURL)
        .map((r) => ({ src: toDriveImgUrl(r.PhotoURL), caption: r.TitleBn || '' }));

      if (!box) return;
      if (!lightboxImages.length) {
        box.innerHTML = '<p class="empty-hint">এখনো কোনো ছবি যোগ করা হয়নি।</p>';
        return;
      }

      box.innerHTML = `
        <div class="chs-polaroid-wall" id="chsPolaroidWall">
          ${lightboxImages.map((img, i) => `
            <div class="chs-polaroid" data-idx="${i}" style="--r:${polaroidRotation(i)}deg; --ty:${polaroidShift(i)}px; animation-delay:${Math.min(i * 0.05, 0.6)}s;">
              <div class="chs-polaroid-photo">
                <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.caption)}" loading="lazy" decoding="async" data-onerror="polaroid" class="protected-img" draggable="false">
              </div>
              ${img.caption ? `<span class="chs-polaroid-cap">${escapeHtml(img.caption)}</span>` : ''}
            </div>`).join('')}
        </div>
        <div class="chs-polaroid-controls">
          <button type="button" class="chs-polaroid-shuffle" id="chsPolaroidSlideshow" data-en="Slideshow">▶ স্লাইড শো</button>
          <button type="button" class="chs-polaroid-shuffle" id="chsPolaroidShuffle" data-en="Shuffle">🔀 এলোমেলো করুন</button>
        </div>`;
      initGalleryPolaroid(lightboxImages.length);
    } catch (e) {
      if (box) box.innerHTML = '<p class="empty-hint">গ্যালারি লোড করা যায়নি, একটু পর আবার চেষ্টা করুন।</p>';
    }
  }

  const chsPolaroidAngles = [-7, 5, -4, 8, -6, 3, -9, 6, -3, 7, -5, 4, -8, 2, -2, 9];
  const chsPolaroidShifts = [0, 14, -10, 6, -14, 10, -6, 14, 4, -8, 12, -4];
  function polaroidRotation(i) { return chsPolaroidAngles[i % chsPolaroidAngles.length]; }
  function polaroidShift(i) { return chsPolaroidShifts[i % chsPolaroidShifts.length]; }

  function initGalleryPolaroid(count) {
    const wall = document.getElementById('chsPolaroidWall');
    const shuffleBtn = document.getElementById('chsPolaroidShuffle');
    const slideshowBtn = document.getElementById('chsPolaroidSlideshow');
    if (!wall || !count) return;
    const cards = Array.from(wall.querySelectorAll('.chs-polaroid'));
    cards.forEach((card) => {
      card.addEventListener('click', () => openLightbox(Number(card.dataset.idx)));
    });
    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', () => {
        cards.forEach((card) => {
          const r = Math.round(Math.random() * 26 - 13);
          const ty = Math.round(Math.random() * 30 - 15);
          card.style.setProperty('--r', r + 'deg');
          card.style.setProperty('--ty', ty + 'px');
        });
      });
    }
    if (slideshowBtn) {
      slideshowBtn.addEventListener('click', () => {
        openLightbox(0);
        startLightboxSlideshow();
      });
    }
  }

  function toDriveImgUrl(url) {
    if (!url) return '';
    const m = String(url).match(/\/d\/([a-zA-Z0-9_-]+)/) || String(url).match(/[?&]id=([a-zA-Z0-9_-]+)/);

    if (m && m[1]) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1000`;
    return /^https?:\/\//i.test(String(url).trim()) ? String(url).trim() : '';
  }

  function teacherCardHtml(t) {
    const name = escapeHtml(t.NameBn || '');
    const photo = toDriveImgUrl(t.PhotoURL);
    const initials = (t.NameBn || '').trim().split(/\s+/)[0] || '?';
    const avatar = photo
      ? `<img src="${escapeHtml(photo)}" alt="${name}" class="avatar-circle" style="object-fit:cover;" loading="lazy">`
      : `<div class="avatar-circle">${escapeHtml(initials)}</div>`;
    return `
              <div class="teacher-card">
                ${avatar}
                <h3>${name}</h3>
                <span class="designation">${escapeHtml(t.Designation || '')}</span>
                <p style="font-size: 0.85rem; color: var(--text-muted);">${escapeHtml(t.Qualification || '')}</p>
                ${t.Description ? `<p style="font-size: 0.82rem; color: var(--text-muted); margin-top:4px;">${escapeHtml(t.Description)}</p>` : ''}
              </div>`;
  }

  async function loadTeachersFromServer() {
    const adminBox = document.getElementById('teachersAdminBox');
    const subjectBox = document.getElementById('teachersSubjectBox');
    const supportBox = document.getElementById('teachersSupportBox');
    try {
      const rows = await fetchSheetRows('Teachers');

      const admins = rows.filter((r) => r.Group === 'প্রশাসন');
      const subjects = rows.filter((r) => r.Group === 'বিষয়ভিত্তিক');
      const supports = rows.filter((r) => r.Group === 'সহায়ক');

      if (adminBox) adminBox.innerHTML = admins.length ? admins.map(teacherCardHtml).join('') : '<p class="empty-hint">এখনো যোগ করা হয়নি।</p>';
      if (subjectBox) subjectBox.innerHTML = subjects.length ? subjects.map(teacherCardHtml).join('') : '<p class="empty-hint">এখনো যোগ করা হয়নি।</p>';

      if (supportBox) {
        if (supports.length) {
          let html = '<table class="custom-table"><thead><tr><th>নাম</th><th>পদবি</th></tr></thead><tbody>';
          supports.forEach((s) => {
            html += `<tr><td>${escapeHtml(s.NameBn || '')}</td><td>${escapeHtml(s.Designation || '')}</td></tr>`;
          });
          html += '</tbody></table>';
          supportBox.innerHTML = html;
        } else {
          supportBox.innerHTML = '<p class="empty-hint">এখনো যোগ করা হয়নি।</p>';
        }
      }

      const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
      const toBn = (num) => String(num).replace(/[0-9]/g, d => bnDigits[d]);
      const subjectEl = document.getElementById('staffCountSubject');
      const adminEl = document.getElementById('staffCountAdmin');
      const supportEl = document.getElementById('staffCountSupport');
      if (subjectEl) { subjectEl.dataset.count = subjects.length; subjectEl.textContent = toBn(subjects.length) + ' জন'; }
      if (adminEl) { adminEl.dataset.count = admins.length; adminEl.textContent = toBn(admins.length) + ' জন'; }
      if (supportEl) { supportEl.dataset.count = supports.length; supportEl.textContent = toBn(supports.length) + ' জন'; }
      updateStaffTotals(true);
    } catch (e) {
      const msg = '<p class="empty-hint">তালিকা লোড করা যায়নি, একটু পর আবার চেষ্টা করুন।</p>';
      if (adminBox) adminBox.innerHTML = msg;
      if (subjectBox) subjectBox.innerHTML = msg;
      if (supportBox) supportBox.innerHTML = msg;
    }
  }

  async function loadMessagesFromServer() {
    const box = document.getElementById('messagesBox');
    if (!box) return;
    try {
      const rows = await fetchSheetRows('Messages');

      const order = ['headmaster', 'president'];
      const cards = order
        .map((role) => rows.find((r) => String(r.Role || '').trim().toLowerCase() === role))
        .filter(Boolean)
        .map((r) => `
          <div class="card-box">
            <p style="font-style:italic;">"${escapeHtml(r.Message || '')}"</p>
            <h4 style="margin-top:14px; font-size:1.05rem;">${escapeHtml(r.Name || '')}</h4>
            <span style="font-size:0.85rem; color:var(--text-muted);">${escapeHtml(r.Designation || '')}</span>
          </div>`);

      box.innerHTML = cards.length ? cards.join('') : '<p class="empty-hint">এখনো কোনো তথ্য যোগ করা হয়নি।</p>';
    } catch (e) {
      box.innerHTML = '<p class="empty-hint">তালিকা লোড করা যায়নি, একটু পর আবার চেষ্টা করুন।</p>';
    }
  }

  async function loadFeePaymentFromServer() {
    const box = document.getElementById('feePaymentBox');
    if (!box) return;
    try {
      const rows = await fetchSheetRows('FeePayment');
      if (!rows.length) {
        box.innerHTML = '<p class="empty-hint">এখনো কোনো তথ্য যোগ করা হয়নি।</p>';
        return;
      }
      box.innerHTML = rows.map((r) => `
        <div class="card-box" style="text-align:center;">
          <h3 style="color:var(--primary);">${escapeHtml(r.Title || '')}</h3>
          <p>${escapeHtml(r.Details || '').replace(/\n/g, '<br>')}</p>
        </div>`).join('');
    } catch (e) {
      box.innerHTML = '<p class="empty-hint">তালিকা লোড করা যায়নি, একটু পর আবার চেষ্টা করুন।</p>';
    }
  }

  let routineData = null;
  const ROUTINE_DAY_ORDER = ['শনিবার', 'রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার'];
  const ROUTINE_PERIOD_COLS = ['Period1', 'Period2', 'Period3', 'Period4', 'Tiffin', 'Period5', 'Period6', 'Period7', 'Period8'];
  const ROUTINE_PERIOD_HEADS = ['১ম পিরিয়ড', '২য় পিরিয়ড', '৩য় পিরিয়ড', '৪র্থ পিরিয়ড', 'টিফিন', '৫ম পিরিয়ড', '৬ষ্ঠ পিরিয়ড', '৭ম পিরিয়ড', '৮ম পিরিয়ড'];

  function bnDigitsToEn(str) {
    const map = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
    return String(str == null ? '' : str).replace(/[০-৯]/g, (d) => map[d] || d);
  }

  function extractLeadingClassNumber(str) {
    const en = bnDigitsToEn(str).trim();
    const m = en.match(/\d+/);
    return m ? m[0] : en;
  }

  async function loadRoutineFromServer() {
    const box = document.getElementById('routineDynamicBox');
    try {
      const rows = await fetchSheetRows('Routine');
      routineData = rows;
      filterClassRoutine();
    } catch (e) {
      if (box) box.innerHTML = '<p class="empty-hint">রুটিন লোড করা যায়নি, একটু পর আবার চেষ্টা করুন।</p>';
    }
  }

  function renderRoutineTable(classVal) {
    const box = document.getElementById('routineDynamicBox');
    if (!box) return;
    if (!Array.isArray(routineData)) {
      box.innerHTML = '<p class="empty-hint">রুটিন লোড হচ্ছে...</p>';
      return;
    }
    const rowsForClass = routineData.filter((r) => extractLeadingClassNumber(r.Class) === String(classVal));
    if (!rowsForClass.length) {
      box.innerHTML = '<p class="empty-hint">এই শ্রেণির রুটিন এখনো যোগ করা হয়নি।</p>';
      return;
    }
    rowsForClass.sort((a, b) => ROUTINE_DAY_ORDER.indexOf(a.Day) - ROUTINE_DAY_ORDER.indexOf(b.Day));

    let html = '<table class="custom-table"><thead><tr><th>দিন</th>';
    ROUTINE_PERIOD_HEADS.forEach((h, i) => {
      const isTiffin = ROUTINE_PERIOD_COLS[i] === 'Tiffin';
      html += isTiffin
        ? `<th style="background: var(--accent); color: var(--primary-dark); text-align:center;">${escapeHtml(h)}</th>`
        : `<th>${escapeHtml(h)}</th>`;
    });
    html += '</tr></thead><tbody>';

    rowsForClass.forEach((r) => {
      html += `<tr><td>${escapeHtml(r.Day || '')}</td>`;
      ROUTINE_PERIOD_COLS.forEach((col) => {
        const isTiffin = col === 'Tiffin';
        const style = isTiffin ? ' style="font-weight:bold;text-align:center;background:rgba(212,175,55,0.15);"' : '';
        html += `<td${style}>${escapeHtml(r[col] || '')}</td>`;
      });
      html += '</tr>';
    });
    html += '</tbody></table>';
    box.innerHTML = html;
    highlightTodayRoutine();
  }

  function filterClassRoutine() {
    const val = document.getElementById('routineClassSelect').value;
    renderRoutineTable(val);
  }

  function highlightTodayRoutine() {
    const bnDayNames = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
    const today = bnDayNames[new Date().getDay()];
    document.querySelectorAll('#routineDynamicBox tbody tr').forEach(row => {
      const firstCell = row.querySelector('td');
      const isToday = firstCell && firstCell.textContent.trim() === today;
      row.classList.toggle('today-row', !!isToday);
    });
  }

  async function loadContactFromServer() {
    const box = document.getElementById('contactPhoneBox');
    const topbarPhone = document.getElementById('topbarPhone');
    const footerInfo = document.getElementById('footerContactInfo');
    try {
      const rows = await fetchSheetRows('Contact');
      if (rows.length && rows[0].Phone) {
        const primaryPhone = escapeHtml(rows[0].Phone);
        if (topbarPhone) topbarPhone.textContent = '📞 ' + rows[0].Phone;
        if (footerInfo) {
          footerInfo.innerHTML = `ছাগলধরা, সারিয়াকান্দি, বগুড়া<br>মোবাইল: ${primaryPhone}<br>ইমেইল: chhagoldharahighschool.info@gmail.com`;
        }
      }
      if (!box) return;
      if (!rows.length) {
        box.innerHTML = '<p style="margin:0;">ফোন: ০১৭৬০৮০২০১০</p>';
        return;
      }
      box.innerHTML = rows.map((r) => `<p style="margin:2px 0;">${escapeHtml(r.Label || 'ফোন')}: ${escapeHtml(r.Phone || '')}</p>`).join('');
    } catch (e) {
      if (box) box.innerHTML = '<p style="margin:0;">ফোন: ০১৭৬০৮০২০১০</p>';
    }
  }

  function chsNormalizeMediaLink(val, kind) {
    let v = String(val == null ? '' : val).trim();
    if (!v) return '';
    if (kind === 'whatsapp' && /^\+?[\d\s\-()]{7,}$/.test(v)) {
      return 'https://wa.me/' + v.replace(/\D/g, '');
    }
    if (/^(https?:)\/\//i.test(v)) return v;
    if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return /^(https?|whatsapp):/i.test(v) ? v : '';
    return 'https://' + v.replace(/^\/+/, '');
  }
  async function loadMediaLinksFromServer() {
    try {
      const rows = await fetchSheetRows('Media Link');
      const pick = (key) => {
        for (let i = 0; i < rows.length; i++) {
          const k = Object.keys(rows[i]).find((x) => x.trim().toLowerCase() === key);
          if (k && String(rows[i][k]).trim()) return rows[i][k];
        }
        return '';
      };
      [['footerYoutubeLink', 'youtube'], ['footerFacebookLink', 'facebook'], ['footerWhatsappLink', 'whatsapp']].forEach(([id, key]) => {
        const a = document.getElementById(id);
        const href = chsNormalizeMediaLink(pick(key), key);
        if (a && href) a.href = href;
      });
    } catch (e) {  }
  }

  async function loadAlumniFromServer() {
    const box = document.getElementById('alumniDynamicBox');
    try {
      const rows = await fetchSheetRows('Alumni');
      if (!box) return;
      if (!rows.length) {
        box.innerHTML = '<p class="empty-hint">এখনো কোনো তথ্য যোগ করা হয়নি।</p>';
        return;
      }
      const zoomList = [];
      box.innerHTML = rows.map((r, i) => {
        const photo = toDriveImgUrl(r.PhotoURL);
        const badge = r.Subtitle ? `<span class="talent-badge">${escapeHtml(r.Subtitle)}</span>` : '';
        let zoomIdx = -1;
        if (photo) { zoomIdx = zoomList.length; zoomList.push({ src: photo, caption: [r.NameBn, r.Subtitle].filter(Boolean).join(' — ') }); }
        const img = photo
          ? `<div class="talent-photo-wrap chs-zoomable" data-zoom-idx="${zoomIdx}" role="button" tabindex="0" aria-label="ছবি বড় করে দেখুন">${badge}<img src="${escapeHtml(photo)}" alt="${escapeHtml(r.NameBn || '')}" class="talent-photo protected-img" loading="lazy" decoding="async" draggable="false"></div>`
          : `<div class="talent-photo-wrap">${badge}<div class="avatar-circle">${escapeHtml((r.NameBn || '').trim().split(/\s+/)[0] || '?')}</div></div>`;
        return `
              <div class="card-box talent-card" style="animation-delay:${Math.min(i * 0.08, 0.6).toFixed(2)}s">
                ${img}
                <h3>${escapeHtml(r.NameBn || '')}</h3>
                <p style="margin-top:6px;">${escapeHtml(r.Description || '')}</p>
              </div>`;
      }).join('');
      chsBindPhotoZoom(box, zoomList);
    } catch (e) {
      if (box) box.innerHTML = `<p class="empty-hint">তালিকা লোড করা যায়নি, একটু পর আবার চেষ্টা করুন।<br><span style="font-size:0.75rem; opacity:0.7;">${escapeHtml(String((e && e.message) || e))}</span></p>`;
    }
  }

  async function loadAboutFromServer() {
    const box = document.getElementById('aboutDynamicBox');
    try {
      const rows = await fetchSheetRows('About');
      if (!box) return;
      if (!rows.length) {
        box.innerHTML = '<p class="empty-hint">এখনো কোনো তথ্য যোগ করা হয়নি।</p>';
        return;
      }
      box.innerHTML = rows.map((r) => `
              <div class="diary-box">
                <h3>${escapeHtml(r.HeadingBn || '')}</h3>
                <p>${escapeHtml(r.Description || '')}</p>
              </div>`).join('');
    } catch (e) {
      if (box) box.innerHTML = '<p class="empty-hint">তথ্য লোড করা যায়নি, একটু পর আবার চেষ্টা করুন।</p>';
    }
  }

  async function loadEventsFromServer() {
    const box = document.getElementById('eventListBox');
    try {
      const rows = await fetchSheetRows('Events');
      if (!box) return;

      const valid = [];
      const undated = [];
      rows.forEach((r) => {
        if (!r || (!r.DateISO && !r.TitleBn && !r.TitleEn)) return;
        const p = parseEventDate(r.DateISO);
        const base = {
          titleBn: r.TitleBn || r.TitleEn || '',
          titleEn: r.TitleEn || r.TitleBn || '',
          descBn: r.DescBn || r.DescEn || '',
          descEn: r.DescEn || r.DescBn || ''
        };
        if (p) {
          valid.push(Object.assign(base, p, { date: new Date(p.y, p.m - 1, p.d) }));
        } else {
          console.warn('ইভেন্টের তারিখ বোঝা যায়নি (Events শিট):', r.DateISO);
          undated.push(base);
        }
      });

      if (!valid.length && !undated.length) {
        window.chsEvents = [];
        box.innerHTML = '<p class="empty-hint">এখনো কোনো ইভেন্ট যোগ করা হয়নি।</p>';
        const heroEl = document.getElementById('eventNextHero');
        if (heroEl) heroEl.style.display = 'none';
        return;
      }

      const today = evStartOfToday();
      const upcoming = valid.filter((e) => e.date >= today).sort((a, b) => a.date - b.date);
      const past = valid.filter((e) => e.date < today).sort((a, b) => b.date - a.date);
      window.chsEvents = valid;

      const renderCard = (e, cls) => {
        const dayBn = e.iso ? toBn(String(e.d).padStart(2, '0')) : '—';
        const dayEn = e.iso ? String(e.d).padStart(2, '0') : '—';
        const monBn = e.iso ? BN_MONTHS_SHORT[e.m - 1] : '';
        const monEn = e.iso ? EN_MONTHS_SHORT[e.m - 1] : '';
        return `
              <div class="notice-card event-card${cls ? ' ' + cls : ''}" ${e.iso ? `data-event-date="${escapeHtml(e.iso)}"` : ''} data-event-title="${escapeHtml(e.titleBn)}">
                <div class="notice-card-left">
                  <div class="notice-date-badge"><b data-en="${escapeHtml(dayEn)}">${escapeHtml(dayBn)}</b><span data-en="${escapeHtml(monEn)}">${escapeHtml(monBn)}</span></div>
                  <div>
                    <h4 style="font-size: 1.1rem;" data-en="${escapeHtml(e.titleEn)}">${escapeHtml(e.titleBn)}</h4>
                    <p style="font-size: 0.9rem; color: var(--text-muted);" data-en="${escapeHtml(e.descEn)}">${escapeHtml(e.descBn)}</p>
                  </div>
                </div>
                <div class="event-card-side">
                  <span class="event-countdown-badge${e.iso ? '' : ' event-undated'}">${e.iso ? '' : 'তারিখ অনির্ধারিত'}</span>
                  <a class="event-ics-link" href="#" style="display:none;" data-en="Add to Calendar">📅 ক্যালেন্ডারে যোগ করুন</a>
                </div>
              </div>`;
      };

      let html = '';
      upcoming.forEach((e, i) => { html += renderCard(e, i === 0 ? 'is-next' : ''); });
      if (past.length) {
        if (upcoming.length) html += '<div class="event-list-divider" data-en="Completed events">সম্পন্ন ইভেন্ট</div>';
        past.forEach((e) => { html += renderCard(e, 'is-past'); });
      }
      if (undated.length) {
        html += '<div class="event-list-divider" data-en="Date not set">তারিখ অনির্ধারিত</div>';
        undated.forEach((e) => { html += renderCard(e, ''); });
      }
      box.innerHTML = html;

      initEventCountdown();
      initEventHero();
      initEventCalendar();
      if (typeof currentSiteLang !== 'undefined' && currentSiteLang === 'en' && typeof translateToEnglish === 'function') {
        translateToEnglish();
      }
    } catch (e) {
      if (box) box.innerHTML = '<p class="empty-hint">ইভেন্ট তালিকা লোড করা যায়নি, একটু পর আবার চেষ্টা করুন।</p>';
    }
  }

  async function loadTalentsFromServer() {
    const box = document.getElementById('talentsDynamicBox');
    try {
      const rows = await fetchSheetRows('Talents');
      if (!box) return;
      if (!rows.length) {
        box.innerHTML = '<p class="empty-hint">এখনো কোনো কৃতি শিক্ষার্থী যোগ করা হয়নি।</p>';
        return;
      }
      const zoomList = [];
      box.innerHTML = rows.map((r, i) => {
        const photo = toDriveImgUrl(r.PhotoURL);
        const badge = r.Subtitle ? `<span class="talent-badge">${escapeHtml(r.Subtitle)}</span>` : '';
        let zoomIdx = -1;
        if (photo) { zoomIdx = zoomList.length; zoomList.push({ src: photo, caption: [r.NameBn, r.Subtitle].filter(Boolean).join(' — ') }); }
        const img = photo
          ? `<div class="talent-photo-wrap chs-zoomable" data-zoom-idx="${zoomIdx}" role="button" tabindex="0" aria-label="ছবি বড় করে দেখুন">${badge}<img src="${escapeHtml(photo)}" alt="${escapeHtml(r.NameBn || '')}" class="talent-photo protected-img" loading="lazy" decoding="async" draggable="false"></div>`
          : `<div class="talent-photo-wrap">${badge}<div class="avatar-circle">${escapeHtml((r.NameBn || '').trim().split(/\s+/)[0] || '?')}</div></div>`;
        return `
              <div class="card-box talent-card" style="animation-delay:${Math.min(i * 0.08, 0.6).toFixed(2)}s">
                ${img}
                <h3>${escapeHtml(r.NameBn || '')}</h3>
                <p style="margin-top:6px;">${escapeHtml(r.Description || '')}</p>
              </div>`;
      }).join('');
      chsBindPhotoZoom(box, zoomList);
    } catch (e) {
      if (box) box.innerHTML = '<p class="empty-hint">তালিকা লোড করা যায়নি, একটু পর আবার চেষ্টা করুন।</p>';
    }
  }

  async function loadStudentCountFromServer() {
    const tbody = document.getElementById('studentTableBody');
    const tfoot = document.getElementById('studentTableFoot');
    try {
      const rows = await fetchSheetRows('StudentCount');
      if (!tbody) return;
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-hint">এখনো কোনো তথ্য যোগ করা হয়নি।</td></tr>';
        return;
      }

      const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
      const toBn = (num) => String(num).replace(/[0-9]/g, d => bnDigits[d]);
      let totalBoys = 0, totalGirls = 0;

      tbody.innerHTML = rows.map((r) => {
        const boys = parseInt(bnDigitsToEn(r.Boys), 10) || 0;
        const girls = parseInt(bnDigitsToEn(r.Girls), 10) || 0;
        totalBoys += boys;
        totalGirls += girls;
        const classTotal = boys + girls;
        return `<tr><td>${escapeHtml(r.ClassLabel || '')}</td><td class="count-boy">${toBn(boys)}</td><td class="count-girl">${toBn(girls)}</td><td style="font-weight: bold; color: var(--primary);">${toBn(classTotal)} জন</td></tr>`;
      }).join('');

      const grandTotal = totalBoys + totalGirls;
      if (tfoot) {
        tfoot.innerHTML = `<tr style="background: rgba(0,53,39, 0.08); font-weight: bold;">
          <td>সর্বমোট শিক্ষার্থী</td>
          <td>${toBn(totalBoys)} জন (ছাত্র)</td>
          <td>${toBn(totalGirls)} জন (ছাত্রী)</td>
          <td style="font-size: 1.1rem; color: var(--accent-hover);">${toBn(grandTotal)} জন</td>
        </tr>`;
      }
      const totalEl = document.getElementById('totalStudentCount');
      if (totalEl) totalEl.textContent = toBn(grandTotal);
      setHeroStat('heroStudentCount', toBn(grandTotal) + '+', grandTotal + '+', true);
    } catch (e) {
      if (tbody) tbody.innerHTML = '<tr><td colspan="4" class="empty-hint">তালিকা লোড করা যায়নি, একটু পর আবার চেষ্টা করুন।</td></tr>';
    }
  }

  const BOARD_RESULT_COLS = ['Examinees', 'Pass'];
  const BOARD_RESULT_COLS_AFTER_RATE = ['F', 'D', 'C', 'B', 'A-', 'A', 'A+'];

  async function loadBoardResultsFromServer() {
    const tbody = document.getElementById('boardResultTableBody');
    try {
      const rows = await fetchSheetRows('BoardResults');
      if (!tbody) return;
      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="11" class="empty-hint">এখনো কোনো তথ্য যোগ করা হয়নি।</td></tr>';
        return;
      }

      rows.sort((a, b) => (parseInt(bnDigitsToEn(b.Year), 10) || 0) - (parseInt(bnDigitsToEn(a.Year), 10) || 0));

      tbody.innerHTML = rows.map((r) => {
        const yearEn = parseInt(bnDigitsToEn(r.Year), 10) || 0;
        let cells = `<td>${escapeHtml(r.Year || '')}</td>`;
        BOARD_RESULT_COLS.forEach((col) => { cells += `<td>${escapeHtml(r[col] || '')}</td>`; });
        cells += `<td class="br-rate">${escapeHtml(r.Fail || '')}</td>`;
        BOARD_RESULT_COLS_AFTER_RATE.forEach((col) => { cells += `<td>${escapeHtml(r[col] || '')}</td>`; });
        return `<tr data-year="${yearEn}">${cells}</tr>`;
      }).join('');

      syncHeroPassRate(true);
    } catch (e) {
      if (tbody) tbody.innerHTML = '<tr><td colspan="11" class="empty-hint">তালিকা লোড করা যায়নি, একটু পর আবার চেষ্টা করুন।</td></tr>';
    }
  }

  const CHS_RG = { at: null, locked: false, offset: 0, timer: null, lastTry: 0 };
  const CHS_RG_URL = '/api/results-data';
  function chsRgNow() { return Date.now() + CHS_RG.offset; }
  function chsRgIsLocked() { return !!CHS_RG.locked; }

  function chsRgStrip(data) {
    if (!data) return;
    if (typeof data.serverNow === 'number') CHS_RG.offset = data.serverNow - Date.now();
    CHS_RG.locked = !!data.locked;
    CHS_RG.at = data.locked && typeof data.publishAt === 'number' ? data.publishAt : null;
    chsRgApply();
  }
  function chsRgPanelHtml() {
    const en = typeof currentSiteLang !== 'undefined' && currentSiteLang === 'en';
    const bnD = '০১২৩৪৫৬৭৮৯';
    const num = (n) => { const s = String(n).padStart(2, '0'); return en ? s : s.replace(/\d/g, (c) => bnD[c]); };
    const title = '<div class="rg-title">🔒 ' + (en ? 'Result has not been published yet' : 'রেজাল্ট এখনো প্রকাশিত হয়নি') + '</div>';
    if (!CHS_RG.at) {
      return title + '<div class="rg-when">' + (en ? 'The publishing date will be announced soon.' : 'প্রকাশের তারিখ শীঘ্রই জানানো হবে।') + '</div>';
    }
    let left = Math.max(0, CHS_RG.at - chsRgNow());
    const days = Math.floor(left / 86400000); left -= days * 86400000;
    const hrs = Math.floor(left / 3600000); left -= hrs * 3600000;
    const mins = Math.floor(left / 60000); left -= mins * 60000;
    const secs = Math.floor(left / 1000);
    let when = '';
    try {
      when = new Date(CHS_RG.at).toLocaleString(en ? 'en-GB' : 'bn-BD', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
    } catch (e) { when = new Date(CHS_RG.at).toString(); }
    return title +
      '<div class="rg-when">' + (en ? 'Publishing on: ' : 'প্রকাশের সময়: ') + when + '</div>' +
      '<div class="rg-count">' +
      '<div><b>' + num(days) + '</b><span>' + (en ? 'Days' : 'দিন') + '</span></div>' +
      '<div><b>' + num(hrs) + '</b><span>' + (en ? 'Hours' : 'ঘণ্টা') + '</span></div>' +
      '<div><b>' + num(mins) + '</b><span>' + (en ? 'Minutes' : 'মিনিট') + '</span></div>' +
      '<div><b>' + num(secs) + '</b><span>' + (en ? 'Seconds' : 'সেকেন্ড') + '</span></div>' +
      '</div>';
  }
  function chsRgApply() {
    const locked = chsRgIsLocked();
    ['resultSearchCard', 'fullClassResultCard'].forEach((id) => {
      const card = document.getElementById(id);
      if (!card) return;
      let panel = card.querySelector(':scope > .rg-lock');
      if (locked) {
        Array.from(card.children).forEach((ch) => {
          if (ch.tagName !== 'H4' && !ch.classList.contains('rg-lock')) ch.classList.add('rg-hidden');
        });
        if (!panel) { panel = document.createElement('div'); panel.className = 'rg-lock'; card.appendChild(panel); }
        panel.innerHTML = chsRgPanelHtml();
      } else {
        Array.from(card.children).forEach((ch) => ch.classList.remove('rg-hidden'));
        if (panel) panel.remove();
      }
    });
    if (locked) {
      ['resultSearchOutput', 'meritListOutput', 'fullClassResultOutput'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = '';
      });
      if (!CHS_RG.timer) CHS_RG.timer = setInterval(chsRgTick, 1000);

      if (CHS_RG.at && chsRgNow() >= CHS_RG.at && Date.now() - CHS_RG.lastTry > 3000) {
        CHS_RG.lastTry = Date.now();
        chsRgInit();
      }
    } else if (CHS_RG.timer) {
      clearInterval(CHS_RG.timer);
      CHS_RG.timer = null;
    }
  }
  function chsRgTick() { chsRgApply(); }
  async function chsRgInit() {
    try {
      const res = await fetch(CHS_RG_URL + '?meta=1', { cache: 'no-store' });
      chsRgStrip(await res.json());
    } catch (e) { chsRgApply(); }
  }

  async function goToBoardResultPage() {
    const btn = document.getElementById('boardResultToggleBtn');
    const msg = document.getElementById('boardResultToggleMsg');
    if (btn) { btn.disabled = true; }
    if (msg) {
      msg.style.display = 'block';
      msg.style.color = 'var(--text-muted)';
      msg.textContent = 'লোড হচ্ছে...';
    }
    try {
      const rows = await fetchSheetRows('BoardResultLink');
      const row = rows.find((r) => {
        const v = r.Link || r.URL || r.Url || r.url || r.link || r['লিংক'] || r['ইউআরএল'];
        return v && String(v).trim();
      });
      const url = row && String(row.Link || row.URL || row.Url || row.url || row.link || row['লিংক'] || row['ইউআরএল'] || '').trim();
      if (!url) {
        if (msg) {
          msg.style.color = '#dc2626';
          msg.textContent = 'বোর্ড রেজাল্টের লিংক এখনো যোগ করা হয়নি।';
        }
        if (btn) { btn.disabled = false; }
        return;
      }

      window.location.href = url;
    } catch (e) {
      if (msg) {
        msg.style.color = '#dc2626';
        msg.textContent = 'লিংক লোড করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।';
      }
      if (btn) { btn.disabled = false; }
    }
  }

  function viewFullClassResult() {
    if (chsRgIsLocked()) { chsRgApply(); return; }
    const output = document.getElementById('fullClassResultOutput');
    const classVal = document.getElementById('fullClassResultSelect').value;
    const classLabelBase = document.getElementById('fullClassResultSelect').selectedOptions[0].text;
    const groupWrap = document.getElementById('fullClassResultGroupWrap');
    const groupSelect = document.getElementById('fullClassResultGroup');
    const groupWanted = (groupWrap && groupWrap.style.display !== 'none') ? groupSelect.value : null;
    const classLabel = groupWanted ? (classLabelBase + ' (' + groupSelect.selectedOptions[0].text + ')') : classLabelBase;

    const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    const toEnDigits = (s) => String(s).replace(/[০-৯]/g, d => bnDigits.indexOf(d));
    const escapeHtmlLocal = (s) => String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const cellText = (cell) => (cell ? (cell.f != null ? cell.f : cell.v) : '');
    const findCol = (cols, matches) => cols.findIndex(c =>
      matches.some(m => String(c.label || '').trim().toLowerCase().includes(m)));

    const classWanted = String(classVal).trim();
    const SHEET_ID = '1EtLGoXIu6UbG_ELcbpXOILHObG3uySy9dzLtVCMmJoM';
    const SHEET_NAME = 'Results';
    const url = CHS_RG_URL;

    output.innerHTML = '<p style="color:var(--text-muted); font-size:0.85rem;">লোড হচ্ছে...</p>';

    fetch(url)
      .then(res => res.text())
      .then(text => {
        const jsonStr = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
        const data = JSON.parse(jsonStr);
        chsRgStrip(data);
        if (data.locked) { output.innerHTML = ''; return; }
        const cols = (data.table && data.table.cols) || [];
        const rows = (data.table && data.table.rows) || [];
        const idxClass = findCol(cols, ['ক্লাস', 'class']);
        const idxRoll = findCol(cols, ['রোল', 'roll']);
        const idxName = findCol(cols, ['নাম', 'name']);

        const matched = rows.filter(r => {
          if (idxClass === -1) return true;
          const rClassRaw = toEnDigits(cellText(r.c[idxClass])).trim();
          const rClass = (rClassRaw.match(/\d+/) || [rClassRaw])[0];
          if (rClass !== classWanted) return false;
          if (groupWanted === 'science' && !/বিজ্ঞান/.test(rClassRaw)) return false;
          if (groupWanted === 'arts' && !/মানবিক/.test(rClassRaw)) return false;
          if (groupWanted === 'commerce' && !/ব্যবসায়/.test(rClassRaw)) return false;
          return true;
        });

        if (!matched.length) {
          output.innerHTML = '<p class="empty-hint">এই শ্রেণির জন্য এখনো কোনো রেজাল্ট যোগ করা হয়নি।</p>';
          return;
        }

        if (idxRoll > -1) {
          matched.sort((a, b) => {
            const ra = parseInt(toEnDigits(cellText(a.c[idxRoll])), 10) || 0;
            const rb = parseInt(toEnDigits(cellText(b.c[idxRoll])), 10) || 0;
            return ra - rb;
          });
        }

        const alwaysShow = new Set([idxClass, idxRoll, idxName].filter((i) => i > -1));
        const visibleColIdx = cols.map((_, i) => i).filter((i) => {
          if (alwaysShow.has(i)) return true;
          return matched.some((r) => {
            const v = cellText(r.c[i]);
            return v !== '' && v !== null && v !== undefined;
          });
        });

        let tableHtml = '<div class="table-responsive"><table class="custom-table" id="fullClassResultTable"><thead><tr>';
        visibleColIdx.forEach((i) => { tableHtml += `<th>${escapeHtmlLocal(cols[i].label || '')}</th>`; });
        tableHtml += '</tr></thead><tbody>';
        matched.forEach((r) => {
          tableHtml += '<tr>';
          visibleColIdx.forEach((i) => { tableHtml += `<td>${escapeHtmlLocal(cellText(r.c[i]))}</td>`; });
          tableHtml += '</tr>';
        });
        tableHtml += '</tbody></table></div>';

        output.innerHTML = `
          <div class="cat-header-action" style="justify-content:flex-start; margin-bottom:12px;">
            <button type="button" class="btn-primary-sm" data-click="downloadFullClassResult" data-args="${escapeHtmlLocal(JSON.stringify([classLabel])).replace(/"/g, '&quot;')}" data-en="Download">ডাউনলোড</button>
          </div>
          ${tableHtml}`;
      })
      .catch(() => {
        output.innerHTML = '<p class="empty-hint">রেজাল্ট লোড করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।</p>';
      });
  }

  function toggleResultGroupSelect(classSelectId, groupWrapId) {
    const classVal = document.getElementById(classSelectId).value;
    const wrap = document.getElementById(groupWrapId);
    if (!wrap) return;
    wrap.style.display = (classVal === '9' || classVal === '10') ? '' : 'none';
  }

  function downloadFullClassResult(classLabel) {
    const table = document.getElementById('fullClassResultTable');
    if (!table) return;
    printContent(classLabel, table.outerHTML);
  }

  function showClassMeritList() {
    if (chsRgIsLocked()) { chsRgApply(); return; }
    const output = document.getElementById('meritListOutput');
    const classVal = document.getElementById('fullClassResultSelect').value;
    const classLabelBase = document.getElementById('fullClassResultSelect').selectedOptions[0].text;
    const groupWrap = document.getElementById('fullClassResultGroupWrap');
    const groupSelect = document.getElementById('fullClassResultGroup');
    const groupWanted = (groupWrap && groupWrap.style.display !== 'none') ? groupSelect.value : null;
    const classLabel = groupWanted ? (classLabelBase + ' (' + groupSelect.selectedOptions[0].text + ')') : classLabelBase;

    const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    const toEnDigits = (s) => String(s).replace(/[০-৯]/g, d => bnDigits.indexOf(d));
    const escapeHtmlLocal = (s) => String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const cellText = (cell) => (cell ? (cell.f != null ? cell.f : cell.v) : '');
    const findCol = (cols, matches) => cols.findIndex(c =>
      matches.some(m => String(c.label || '').trim().toLowerCase().includes(m)));
    const isHalfMarkSubject = (label) => /আইসিটি|আই\s*সি\s*টি|ICT|তথ্য\s*ও\s*যোগাযোগ/i.test(label) || /কর্ম\s*ও\s*জী|শারীরিক\s*শিক্ষা/.test(label);

    const classWanted = String(classVal).trim();
    const SHEET_ID = '1EtLGoXIu6UbG_ELcbpXOILHObG3uySy9dzLtVCMmJoM';
    const SHEET_NAME = 'Results';
    const url = CHS_RG_URL;

    output.innerHTML = '<p style="color:var(--text-muted); font-size:0.85rem;">লোড হচ্ছে...</p>';

    fetch(url)
      .then(res => res.text())
      .then(text => {
        const jsonStr = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
        const data = JSON.parse(jsonStr);
        chsRgStrip(data);
        if (data.locked) { output.innerHTML = ''; return; }
        const cols = (data.table && data.table.cols) || [];
        const rows = (data.table && data.table.rows) || [];
        const idxClass = findCol(cols, ['ক্লাস', 'class']);
        const idxRoll = findCol(cols, ['রোল', 'roll']);
        const idxName = findCol(cols, ['নাম', 'name']);

        const matched = rows.filter(r => {
          if (idxClass === -1) return true;
          const rClassRaw = toEnDigits(cellText(r.c[idxClass])).trim();
          const rClass = (rClassRaw.match(/\d+/) || [rClassRaw])[0];
          if (rClass !== classWanted) return false;
          if (groupWanted === 'science' && !/বিজ্ঞান/.test(rClassRaw)) return false;
          if (groupWanted === 'arts' && !/মানবিক/.test(rClassRaw)) return false;
          if (groupWanted === 'commerce' && !/ব্যবসায়/.test(rClassRaw)) return false;
          return true;
        });

        if (!matched.length) {
          output.innerHTML = '<p class="empty-hint">কোনো তথ্য পাওয়া যায়নি।</p>';
          return;
        }

        const ranked = matched.map(r => {
          let totalPoint = 0, subjectCount = 0, hasFail = false;
          cols.forEach((col, i) => {
            if (i === idxName || i === idxClass || i === idxRoll) return;
            const label = (col.label || '').trim();
            if (!label) return;
            const rawVal = cellText(r.c[i]);
            if (rawVal === '' || rawVal === null || rawVal === undefined) return;
            const isHalf = isHalfMarkSubject(label);
            const fullMarks = isHalf ? 50 : 100;
            const numVal = parseFloat(toEnDigits(rawVal));
            if (!isNaN(numVal) && numVal >= 0 && numVal <= fullMarks) {
              const scaledVal = fullMarks === 100 ? numVal : (numVal * 100 / fullMarks);
              const { point, grade } = bdGradeFromMarks(scaledVal);
              totalPoint += point;
              subjectCount += 1;
              if (grade === 'F') hasFail = true;
            }
          });
          const gpa = subjectCount ? (totalPoint / subjectCount) : 0;
          return {
            name: cellText(r.c[idxName]),
            roll: idxRoll > -1 ? cellText(r.c[idxRoll]) : '',
            gpa,
            hasFail,
          };
        }).filter(s => !s.hasFail && s.gpa > 0)
          .sort((a, b) => b.gpa - a.gpa)
          .slice(0, 3);

        if (!ranked.length) {
          output.innerHTML = '<p class="empty-hint">এই ক্লাসে মেধা তালিকার জন্য পর্যাপ্ত তথ্য নেই।</p>';
          return;
        }

        const medals = ['🥇', '🥈', '🥉'];
        const rowsHtml = ranked.map((s, i) => `
          <div class="merit-row">
            <span class="merit-medal">${medals[i]}</span>
            <span class="merit-name">${escapeHtmlLocal(s.name)}</span>
            <span class="merit-roll">রোল: ${escapeHtmlLocal(s.roll)}</span>
            <span class="merit-gpa">GPA ${s.gpa.toFixed(2)}</span>
          </div>`).join('');

        output.innerHTML = `
          <div class="merit-list-box">
            <p class="merit-list-title">🏅 ${escapeHtmlLocal(classLabel)} — মেধা তালিকা (শীর্ষ ৩)</p>
            ${rowsHtml}
          </div>`;
      })
      .catch(() => {
        output.innerHTML = '<p class="empty-hint">তথ্য লোড করা যায়নি।</p>';
      });
  }

  function bdGradeFromMarks(marks) {
    if (marks >= 80) return { grade: 'A+', point: 5.00 };
    if (marks >= 70) return { grade: 'A', point: 4.00 };
    if (marks >= 60) return { grade: 'A-', point: 3.50 };
    if (marks >= 50) return { grade: 'B', point: 3.00 };
    if (marks >= 40) return { grade: 'C', point: 2.00 };
    if (marks >= 33) return { grade: 'D', point: 1.00 };
    return { grade: 'F', point: 0.00 };
  }

  const RESULT_VERIFY_BASE_URL = 'https://chhagoldharaschool.edu.bd/school.html';

  function openResultFromUrl() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('verify') !== 'result') return;
    const classSel = document.getElementById('resultSearchClass');
    const groupSel = document.getElementById('resultSearchGroup');
    const rollInput = document.getElementById('resultSearchRoll');
    if (!classSel || !rollInput) return;

    const c = params.get('c') || '';
    const r = (params.get('r') || '').trim();
    if (![...classSel.options].some(o => o.value === c) || !/^\d{1,4}$/.test(r)) return;

    classSel.value = c;
    toggleResultGroupSelect('resultSearchClass', 'resultSearchGroupWrap');
    const g = params.get('g') || '';
    if (g && groupSel && [...groupSel.options].some(o => o.value === g)) groupSel.value = g;
    rollInput.value = r;

    const btn = document.querySelector('#cat10 .accordion-btn');
    if (btn && !btn.classList.contains('active')) btn.click();

    fetch('/api/result-scan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ c, g, r }),
    }).then(res => res.json()).then(data => {
      if (data && data.count) window.__resultScanCount = data.count;
    }).catch(() => {});

    searchStudentResult();
  }

  function searchStudentResult() {
    if (chsRgIsLocked()) { chsRgApply(); return; }
    const output = document.getElementById('resultSearchOutput');
    const classVal = document.getElementById('resultSearchClass').value;
    const groupWrap = document.getElementById('resultSearchGroupWrap');
    const groupWanted = (groupWrap && groupWrap.style.display !== 'none')
      ? document.getElementById('resultSearchGroup').value : null;
    const rollRaw = document.getElementById('resultSearchRoll').value.trim();
    if (!rollRaw) {
      output.innerHTML = '<p style="color:var(--text-danger, #e24b4a); font-size:0.85rem;">রোল নম্বর লিখুন।</p>';
      return;
    }

    const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
    const toEnDigits = (s) => String(s).replace(/[০-৯]/g, d => bnDigits.indexOf(d));
    const escapeHtml = (s) => String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/`/g, '&#96;');
    const cellText = (cell) => (cell ? (cell.f != null ? cell.f : cell.v) : '');
    const findCol = (cols, matches) => cols.findIndex(c =>
      matches.some(m => String(c.label || '').trim().toLowerCase().includes(m)));

    const rollWanted = toEnDigits(rollRaw).trim();
    const classWanted = String(classVal).trim();

    const SHEET_ID = '1EtLGoXIu6UbG_ELcbpXOILHObG3uySy9dzLtVCMmJoM';
    const SHEET_NAME = 'Results';
    const url = CHS_RG_URL;

    output.innerHTML = '<p style="color:var(--text-muted); font-size:0.85rem;" data-en="Searching...">খোঁজা হচ্ছে...</p>';

    fetch(url)
      .then(res => res.text())
      .then(text => {
        const jsonStr = text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1);
        const data = JSON.parse(jsonStr);
        chsRgStrip(data);
        if (data.locked) { output.innerHTML = ''; return; }
        const cols = (data.table && data.table.cols) || [];
        const rows = (data.table && data.table.rows) || [];

        const idxClass = findCol(cols, ['ক্লাস', 'class']);
        const idxRoll = findCol(cols, ['রোল', 'roll']);
        const idxName = findCol(cols, ['নাম', 'name']);

        const match = rows.find(r => {
          const rClassRaw = idxClass > -1 ? toEnDigits(cellText(r.c[idxClass])).trim() : '';
          const rClass = (rClassRaw.match(/\d+/) || [rClassRaw])[0];
          const rRoll = idxRoll > -1 ? toEnDigits(cellText(r.c[idxRoll])).trim() : '';
          if (rRoll !== rollWanted) return false;
          if (idxClass === -1) return true;
          if (rClass !== classWanted) return false;
          if (groupWanted === 'science' && !/বিজ্ঞান/.test(rClassRaw)) return false;
          if (groupWanted === 'arts' && !/মানবিক/.test(rClassRaw)) return false;
          if (groupWanted === 'commerce' && !/ব্যবসায়/.test(rClassRaw)) return false;
          return true;
        });

        if (!match) {
          output.innerHTML = '<p style="color:var(--text-muted); font-size:0.9rem;" data-en="No result found for this class and roll number.">এই শ্রেণি ও রোল নম্বরে কোনো রেজাল্ট পাওয়া যায়নি।</p>';
          return;
        }

        const studentName = idxName > -1 ? escapeHtml(cellText(match.c[idxName])) : '';
        const studentClassLabel = document.getElementById('resultSearchClass').selectedOptions[0].text;

        const isHalfMarkSubject = (label) => /আইসিটি|আই\s*সি\s*টি|ICT|তথ্য\s*ও\s*যোগাযোগ/i.test(label) || /কর্ম\s*ও\s*জী|শারীরিক\s*শিক্ষা/.test(label);
        let totalMarks = 0, totalFullMarks = 0, totalPoint = 0, subjectCount = 0, hasFail = false;
        const subjectStats = [];

        let normalRows = '';
        let halfMarkRows = '';
        cols.forEach((col, i) => {
          if (i === idxName || i === idxClass || i === idxRoll) return;
          const label = (col.label || '').trim();
          if (!label) return;
          const rawVal = cellText(match.c[i]);

          if (rawVal === '' || rawVal === null || rawVal === undefined) return;
          const isHalf = isHalfMarkSubject(label);
          const fullMarks = isHalf ? 50 : 100;
          const numVal = parseFloat(toEnDigits(rawVal));
          let rowHtml;
          if (!isNaN(numVal) && numVal >= 0 && numVal <= fullMarks) {
            const scaledVal = fullMarks === 100 ? numVal : (numVal * 100 / fullMarks);
            const { grade, point } = bdGradeFromMarks(scaledVal);
            totalMarks += numVal;
            totalFullMarks += fullMarks;
            totalPoint += point;
            subjectCount += 1;
            if (grade === 'F') hasFail = true;
            subjectStats.push({ label, point, grade, marks: scaledVal });
            rowHtml = `<tr><td style="text-align:center;">${escapeHtml(label)}</td><td style="text-align:center;">${escapeHtml(rawVal)}</td><td style="text-align:center;">${grade}</td><td style="text-align:center;">${point.toFixed(2)}</td></tr>`;
          } else {
            rowHtml = `<tr><td style="text-align:center;">${escapeHtml(label)}</td><td colspan="3" style="text-align:center;">${escapeHtml(rawVal)}</td></tr>`;
          }
          if (isHalf) { halfMarkRows += rowHtml; } else { normalRows += rowHtml; }
        });
        const subjectRows = normalRows + halfMarkRows;

        const gpa = subjectCount ? (totalPoint / subjectCount) : 0;
        const overall = hasFail ? { grade: 'F', point: 0 } : bdGradeFromMarks(

          gpa >= 5 ? 100 : gpa >= 4 ? 79 : gpa >= 3.5 ? 69 : gpa >= 3 ? 59 : gpa >= 2 ? 49 : gpa >= 1 ? 39 : 0
        );

        const todayStr = new Date().toLocaleDateString('bn-BD');
        const todayStrEn = new Date().toLocaleDateString('en-GB');

        const verifyParams = new URLSearchParams();
        verifyParams.set('verify', 'result');
        verifyParams.set('c', classWanted);
        if (groupWanted) verifyParams.set('g', groupWanted);
        verifyParams.set('r', rollWanted);
        const verifyUrl = RESULT_VERIFY_BASE_URL + '?' + verifyParams.toString() + '#cat10';
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&ecc=M&data=${encodeURIComponent(verifyUrl)}`;

        let analysisHtml = '';
        if (!hasFail && subjectStats.length >= 2) {
          const best = subjectStats.reduce((a, b) => (b.point > a.point ? b : a));
          const worst = subjectStats.reduce((a, b) => (b.point < a.point ? b : a));
          const parts = [`<span class="om-analysis-tag om-analysis-good">🌟 সবচেয়ে ভালো: <b>${escapeHtml(best.label)}</b> (${best.grade})</span>`];
          if (worst.label !== best.label && worst.point < 5) {
            parts.push(`<span class="om-analysis-tag om-analysis-watch">📌 আরেকটু মনোযোগ দরকার: <b>${escapeHtml(worst.label)}</b> (${worst.grade})</span>`);
          }
          analysisHtml = `<div class="om-analysis-row">${parts.join('')}</div>`;
        }

        let chartHtml = '';
        if (subjectStats.length >= 2) {
          const bars = subjectStats.map(s => `
            <div class="om-chart-row">
              <span class="om-chart-label">${escapeHtml(s.label)}</span>
              <div class="om-chart-bar-track"><div class="om-chart-bar-fill" style="width:${Math.max(2, Math.min(100, s.marks))}%;"></div></div>
              <span class="om-chart-value">${Math.round(s.marks)}</span>
            </div>`).join('');
          chartHtml = `<div class="om-chart-wrap"><p class="om-chart-title">বিষয়ভিত্তিক নম্বর</p>${bars}</div>`;
        }

        let scanNoteHtml = '';
        if (window.__resultScanCount) {
          scanNoteHtml = `<p style="font-size:0.72rem; color:#999; margin-top:10px;">🔍 এই ফলাফলটি QR দিয়ে এ পর্যন্ত ${window.__resultScanCount} বার যাচাই করা হয়েছে</p>`;
          window.__resultScanCount = null;
        }

        const isGoldenResult = !hasFail && gpa.toFixed(2) === '5.00';

        const omRowCount = (subjectRows.match(/<tr>/g) || []).length;
        const omDensity = omRowCount <= 8 ? 'roomy' : omRowCount <= 12 ? 'normal' : omRowCount <= 16 ? 'dense' : 'ultra';
        const marksheetHtml = `
          <div id="studentMarksheet" class="official-marksheet om-d-${omDensity}">
            <div class="om-inner">
              <div class="om-header">
                <p class="om-bismillah">বিসমিল্লাহির রাহমানির রাহিম</p>
                <h3 class="om-school-name">ছাগলধরা উচ্চ বিদ্যালয়</h3>
                <div class="om-logo-wrap">
                  <picture><source srcset="logo-marksheet.webp" type="image/webp"><img src="logo-marksheet.png" alt="School Logo" data-onerror="hide"></picture>
                </div>
                <p class="om-address">ঠিকানা: ছাগলধরা, রামচন্দ্রপুর, সারিয়াকান্দি, বগুড়া &nbsp;|&nbsp; EIIN: 119691 &nbsp;|&nbsp; বোর্ড: রাজশাহী &nbsp;|&nbsp; স্থাপিত: ১৯৯২</p>
              </div>
              <hr class="om-divider">
              <p class="om-section-title">একাডেমিক ফলাফল / মার্কশীট</p>
              <p class="om-subtitle">মার্কশীট — ${studentName}</p>

              <div class="om-info-box">
                <p class="om-info-title">শিক্ষার্থীর বিবরণ:</p>
                <div class="om-info-row">
                  <span>নাম: <b>${studentName}</b></span>
                  <span>শ্রেণি: <b>${escapeHtml(studentClassLabel)}</b></span>
                  <span>রোল নম্বর: <b>${escapeHtml(rollRaw)}</b></span>
                </div>
              </div>

              <table class="om-table">
                <thead><tr><th>বিষয়</th><th>প্রাপ্ত নম্বর</th><th>গ্রেড</th><th>গ্রেড পয়েন্ট</th></tr></thead>
                <tbody>${subjectRows}</tbody>
              </table>

              <div class="om-summary-wrap">
                <span class="om-summary-badge">ফলাফল সংক্ষিপ্তসার</span>
                <div class="om-summary-box">
                  <div class="om-summary-qr"><img src="${qrUrl}" alt="QR"></div>
                  <div class="om-summary-rows">
                    <div class="om-summary-row"><span>সর্বমোট প্রাপ্ত নম্বর:</span><b>${totalMarks} / ${totalFullMarks}</b></div>
                    <div class="om-summary-row"><span>সর্বমোট জিপিএ (GPA):</span><b>${hasFail ? '0.00' : gpa.toFixed(2)}</b></div>
                    <div class="om-summary-row om-grade"><span>চূড়ান্ত গ্রেড:</span><b>${overall.grade}</b></div>
                  </div>
                </div>
              </div>

              ${analysisHtml}
              ${chartHtml}
              ${scanNoteHtml}

              <div class="om-footer-row">
                <div class="om-footer-right">
                  <div class="om-sign">
                    <div class="om-sign-line">প্রধান শিক্ষক</div>
                  </div>
                </div>
              </div>
            </div>
          </div>`;

        const certSerial = `CHS-${new Date().getFullYear()}-${classWanted}${rollWanted}`;
        const certificateHtml = isGoldenResult ? `
          <div class="cert-hidden-wrap" style="display:none;">
          <div id="studentCertificate" class="achievement-certificate">
            <span class="ac-serial">সনদ নং: ${escapeHtml(certSerial)}</span>
            <div class="ac-inner">
              <p class="ac-bismillah">বিসমিল্লাহির রাহমানির রাহিম</p>
              <div class="ac-logo-wrap">
                <picture><source srcset="logo-marksheet.webp" type="image/webp"><img src="logo-marksheet.png" alt="School Logo" data-onerror="hide"></picture>
              </div>
              <h3 class="ac-school-name">ছাগলধরা উচ্চ বিদ্যালয়</h3>
              <p class="ac-address">ঠিকানা: ছাগলধরা, রামচন্দ্রপুর, সারিয়াকান্দি, বগুড়া &nbsp;|&nbsp; EIIN: 119691</p>
              <h2 class="ac-title">🏆 শ্রেষ্ঠত্বের সনদ</h2>
              <p class="ac-body">এই মর্মে আনন্দের সাথে প্রত্যয়ন করা যাচ্ছে যে,</p>
              <p class="ac-name">${studentName}</p>
              <p class="ac-body">শ্রেণি: <b>${escapeHtml(studentClassLabel)}</b> &nbsp;|&nbsp; রোল: <b>${escapeHtml(rollRaw)}</b></p>
              <p class="ac-body">সর্বশেষ পরীক্ষায় <b>জিপিএ ৫.০০ (গোল্ডেন A+)</b> অর্জন করে অসামান্য একাডেমিক কৃতিত্বের স্বাক্ষর রেখেছে।</p>
              <div class="ac-footer">
                <div class="ac-qr"><img src="${qrUrl}" alt="QR"></div>
                <div class="ac-sign">
                  <div class="ac-sign-line">প্রধান শিক্ষক</div>
                  <div class="ac-date">তারিখ: ${todayStr}</div>
                </div>
              </div>
            </div>
          </div>
          <div id="studentCertificateEn" class="achievement-certificate">
            <span class="ac-serial">Cert No: ${escapeHtml(certSerial)}</span>
            <div class="ac-inner">
              <div class="ac-logo-wrap">
                <picture><source srcset="logo-marksheet.webp" type="image/webp"><img src="logo-marksheet.png" alt="School Logo" data-onerror="hide"></picture>
              </div>
              <h3 class="ac-school-name">Chhagoldhara High School</h3>
              <p class="ac-address">Chhagoldhara, Ramchandrapur, Sariakandi, Bogura &nbsp;|&nbsp; EIIN: 119691</p>
              <h2 class="ac-title">🏆 Certificate of Excellence</h2>
              <p class="ac-body">This is to certify with great pleasure that</p>
              <p class="ac-name">${studentName}</p>
              <p class="ac-body">Class: <b>${escapeHtml(studentClassLabel)}</b> &nbsp;|&nbsp; Roll: <b>${escapeHtml(toEnDigits(rollRaw))}</b></p>
              <p class="ac-body">has achieved a <b>GPA of 5.00 (Golden A+)</b> in the latest examination, demonstrating outstanding academic excellence.</p>
              <div class="ac-footer">
                <div class="ac-qr"><img src="${qrUrl}" alt="QR"></div>
                <div class="ac-sign">
                  <div class="ac-sign-line">Head Teacher</div>
                  <div class="ac-date">Date: ${todayStrEn}</div>
                </div>
              </div>
            </div>
          </div>
          </div>` : '';

        output.innerHTML = `
          <div class="cat-header-action" style="justify-content:flex-start; margin-bottom:10px; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn-primary-sm" data-click="downloadStudentMarksheet" data-en="Download PDF">পিডিএফ ডাউনলোড</button>
            ${isGoldenResult ? `
              <select id="certLangSelect" class="form-control" style="width:auto; padding:6px 10px; font-size:0.82rem;">
                <option value="bn">বাংলা সনদ</option>
                <option value="en">English Certificate</option>
              </select>
              <button type="button" class="btn-primary-sm" data-click="downloadStudentCertificate" data-en="Download Certificate">🏆 কৃতিত্ব সনদ ডাউনলোড</button>` : ''}
          </div>
          ${marksheetHtml}
          ${certificateHtml}`;
      })
      .catch(() => {
        output.innerHTML = '<p style="color:var(--text-muted); font-size:0.9rem;">রেজাল্ট লোড করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।</p>';
      });
  }

  function downloadStudentMarksheet(studentName) {
    const sheet = document.getElementById('studentMarksheet');
    if (!sheet) return;

    printContent('', sheet.outerHTML, {
      orientation: 'portrait',
      headerHtml: '',
      printAreaClass: 'marksheet-print-page'
    });
  }

  function downloadStudentCertificate() {
    const langSel = document.getElementById('certLangSelect');
    const wantEn = langSel && langSel.value === 'en';
    const cert = document.getElementById(wantEn ? 'studentCertificateEn' : 'studentCertificate');
    if (!cert) return;
    printContent('', cert.outerHTML, {
      orientation: 'landscape',
      headerHtml: '',
      printAreaClass: 'certificate-print-page'
    });
  }

  function downloadEventCalendar() {
    const list = document.getElementById('eventListBox');
    if (!list) return;
    printContent('ইভেন্ট ক্যালেন্ডার — ছাগলধরা উচ্চ বিদ্যালয়', list.outerHTML);
  }

  function openDevModal() { document.getElementById('devModal').style.display = 'flex'; }
  function closeDevModal() { document.getElementById('devModal').style.display = 'none'; }
  window.addEventListener('click', (e) => {
    const modal = document.getElementById('devModal');
    if (e.target === modal) { modal.style.display = 'none'; }
  });

  function getSchoolPrintHeader() {
    return `
      <div class="print-header">
        <p class="print-bismillah">বিসমিল্লাহির রাহমানির রাহিম</p>
        <picture><source srcset="logo-3000.webp" type="image/webp"><img src="logo-3000.jpg" alt="School Logo" decoding="async" data-onerror="hide"></picture>
        <h1>ছাগলধরা উচ্চ বিদ্যালয়</h1>
        <p>ঠিকানা: ছাগলধরা, রামচন্দ্রপুর, সারিয়াকান্দি, বগুড়া &nbsp;|&nbsp; EIIN: 119691 &nbsp;|&nbsp; বোর্ড: রাজশাহী &nbsp;|&nbsp; স্থাপিত: ১৯৯২</p>
      </div>
    `;
  }

  function getRoutinePrintHeader() {
    return `
      <div class="print-header">
        <p class="print-bismillah">বিসমিল্লাহির রাহমানির রাহিম</p>
        <picture><source srcset="logo-3000.webp" type="image/webp"><img src="logo-3000.jpg" alt="School Logo" decoding="async" data-onerror="hide"></picture>
        <h1>ছাগলধরা উচ্চ বিদ্যালয়</h1>
        <p>ঠিকানা: ছাগলধরা, রামচন্দ্রপুর, সারিয়াকান্দি, বগুড়া &nbsp;|&nbsp; EIIN: 119691 &nbsp;|&nbsp; বোর্ড: রাজশাহী &nbsp;|&nbsp; স্থাপিত: ১৯৯২</p>
      </div>
    `;
  }

  function getBoardResultPrintHeader() {
    return `
      <div class="print-header">
        <p class="print-bismillah">বিসমিল্লাহির রাহমানির রাহিম</p>
        <div class="board-result-header-row">
          <picture><source srcset="logo-3000.webp" type="image/webp"><img src="logo-3000.jpg" alt="School Logo" decoding="async" data-onerror="hide"></picture>
          <div class="board-result-header-text">
            <h1>ছাগলধরা উচ্চ বিদ্যালয়</h1>
            <p>📍 ঠিকানা: ছাগলধরা, রামচন্দ্রপুর, সারিয়াকান্দি, বগুড়া | EIIN: 119691</p>
            <p>✉️ ইমেইল: chhagoldharahighschool.info@gmail.com</p>
            <p>📞 মোবাইল: ০১৭৬০৮০২০১০</p>
          </div>
        </div>
      </div>
    `;
  }

  function getPrintFooter() {
    const now = new Date();
    const dateStr = now.toLocaleDateString('bn-BD');
    return `<div class="print-footer-line">
      <span class="print-footer-date">প্রিন্ট/ডাউনলোডের তারিখ: ${dateStr}</span>
      <span class="print-watermark">Md. Zihad Ahmmed Romjan</span>
    </div>`;
  }

  let printThemeState = null;
  function lockLightThemeForPrint() {
    if (printThemeState) return;
    const root = document.documentElement;
    const body = document.body;
    printThemeState = { wasDark: body.classList.contains('dark-theme') };
    root.classList.add('print-light-lock');
    body.classList.remove('dark-theme');
    void body.offsetHeight;
  }
  function unlockThemeAfterPrint() {
    if (!printThemeState) return;
    const wasDark = printThemeState.wasDark;
    printThemeState = null;
    if (wasDark) document.body.classList.add('dark-theme');
    void document.body.offsetHeight;
    requestAnimationFrame(() => document.documentElement.classList.remove('print-light-lock'));
  }
  window.addEventListener('beforeprint', lockLightThemeForPrint);

  window.addEventListener('afterprint', () => setTimeout(unlockThemeAfterPrint, 400));
  if (window.matchMedia) {
    const printMq = window.matchMedia('print');
    const onPrintMq = (e) => { if (e.matches) lockLightThemeForPrint(); else setTimeout(unlockThemeAfterPrint, 400); };
    if (printMq.addEventListener) printMq.addEventListener('change', onPrintMq);
    else if (printMq.addListener) printMq.addListener(onPrintMq);
  }

  const ORIGINAL_PAGE_TITLE = document.title;

  function printContent(titleText, bodyHtml, opts) {
    opts = opts || {};
    const printArea = document.getElementById('printArea');

    printArea.className = opts.printAreaClass || '';
    let titleHtml = titleText ? `<h2 class="print-title">${titleText}</h2>` : '';

    const headerHtml = ('headerHtml' in opts) ? opts.headerHtml : getSchoolPrintHeader();
    printArea.innerHTML = headerHtml + titleHtml + bodyHtml + getPrintFooter();

    printArea.querySelectorAll('.today-row').forEach((r) => r.classList.remove('today-row'));

    const orientation = opts.orientation === 'portrait' ? 'portrait' : 'landscape';
    let orientationStyleTag = document.getElementById('printOrientationOverride');
    if (!orientationStyleTag) {
      orientationStyleTag = document.createElement('style');
      orientationStyleTag.id = 'printOrientationOverride';
      document.head.appendChild(orientationStyleTag);
    }
    orientationStyleTag.textContent = `@media print{ @page{ size: A4 ${orientation}; } }`;

    const printDocTitle = titleText ? `ছাগলধরা উচ্চ বিদ্যালয় - ${titleText}` : ORIGINAL_PAGE_TITLE;
    document.title = printDocTitle;
    const restoreTitle = () => { document.title = ORIGINAL_PAGE_TITLE; };
    window.addEventListener('afterprint', restoreTitle, { once: true });
    setTimeout(restoreTitle, 3000);

    const printImgs = Array.from(printArea.querySelectorAll('img'));
    const imgReady = printImgs.length ? Promise.all(printImgs.map((img) => new Promise((resolve) => {
      if (img.complete && img.naturalWidth > 0) { resolve(); return; }
      img.addEventListener('load', resolve, { once: true });
      img.addEventListener('error', resolve, { once: true });
      if (img.decode) { img.decode().then(resolve).catch(() => {}); }
    }))) : Promise.resolve();

    const fontReady = (document.fonts && document.fonts.load)
      ? Promise.all([
          document.fonts.load("600 16px 'Dancing Script'"),
          document.fonts.ready
        ]).catch(() => Promise.resolve())
      : Promise.resolve();

    const withTimeout = (promise, ms) => Promise.race([
      promise,
      new Promise((resolve) => setTimeout(resolve, ms))
    ]);

    const wmReady = new Promise((resolve) => {
      const wm = new Image();
      wm.onload = wm.onerror = resolve;
      wm.src = 'logo-watermark-page.png';
    });

    withTimeout(Promise.all([imgReady, fontReady, wmReady]), 4000).then(() => {

      lockLightThemeForPrint();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        window.print();
      }));
    });
  }

  function downloadHolidays() {
    const box = document.getElementById('holidayTableBox');
    printContent('বাৎসরিক ছুটির তালিকা ২০২৬', box.outerHTML);
  }

  function downloadNotices() {
    const box = document.getElementById('noticeListBox');
    const clone = box.cloneNode(true);
    clone.querySelectorAll('button').forEach(b => b.remove());
    printContent('নোটিশ বোর্ড', clone.outerHTML);
  }

  function downloadSingleNotice(title, date, desc) {
    const bodyHtml = `
      <div style="border:1px solid #ddd; border-radius:10px; padding:20px;">
        <p style="font-weight:600; color:#b89628; margin-bottom:8px;">তারিখ: ${escapeHtml(date)}</p>
        <h3 style="margin-bottom:12px;">${escapeHtml(title)}</h3>
        <p style="line-height:1.8;">${escapeHtml(desc)}</p>
      </div>
    `;
    printContent(title, bodyHtml);
  }

  function downloadRoutine() {
    const select = document.getElementById('routineClassSelect');
    const val = select.value;
    const classLabel = select.options[select.selectedIndex].text;
    const box = document.getElementById('routineDynamicBox');
    if (!box) return;
    printContent(classLabel, box.innerHTML, {
      headerHtml: getRoutinePrintHeader(),
      printAreaClass: 'routine-print-page',
      orientation: 'portrait'
    });
  }

  const bnDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
  function toBn(num) {
    return String(num).split('').map(d => (d >= '0' && d <= '9') ? bnDigits[+d] : d).join('');
  }

  const BN_MONTHS_SHORT = ['জানু','ফেব্রু','মার্চ','এপ্রি','মে','জুন','জুলা','আগস্ট','সেপ্টে','অক্টো','নভে','ডিসে'];
  const EN_MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  function escapeHtml(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/`/g, '&#96;');
  }

  function renderNoticeCard(n) {
    let dayBn = '', dayEn = '', monBn = '', monEn = '';
    const d = n.dateISO ? new Date(n.dateISO + 'T00:00:00') : null;
    if (d && !isNaN(d.getTime())) {
      dayBn = toBn(d.getDate());
      dayEn = String(d.getDate());
      monBn = BN_MONTHS_SHORT[d.getMonth()];
      monEn = EN_MONTHS_SHORT[d.getMonth()];
    }
    const div = document.createElement('div');
    div.className = 'notice-card';
    div.innerHTML = `
      <div class="notice-card-left">
        <div class="notice-date-badge"><b data-en="${escapeHtml(dayEn)}">${escapeHtml(dayBn)}</b><span data-en="${escapeHtml(monEn)}">${escapeHtml(monBn)}</span></div>
        <div>
          <h4 style="font-size: 1.1rem;" data-en="${escapeHtml(n.titleEn)}">${escapeHtml(n.titleBn)}</h4>
          <p style="font-size: 0.9rem; color: var(--text-muted);" data-en="${escapeHtml(n.descEn)}">${escapeHtml(n.descBn)}</p>
        </div>
      </div>
      <button class="btn-gold-sm" data-en="Download">ডাউনলোড</button>
    `;
    const btn = div.querySelector('button');
    if (btn) {
      btn.addEventListener('click', () => {
        downloadSingleNotice(n.titleBn, (dayBn + ' ' + monBn).trim(), n.descBn);
      });
    }
    return div;
  }

  const TICKER_PX_PER_SEC = 50;
  function syncTickerSpeed() {
    const track = document.getElementById('tickerTrack');
    const set1 = document.getElementById('tickerSet1');
    if (!track || !set1) return;
    const setWidth = set1.getBoundingClientRect().width;
    if (!setWidth) return;
    const duration = Math.max(8, setWidth / TICKER_PX_PER_SEC);
    track.style.setProperty('--ticker-duration', duration + 's');
  }
  window.addEventListener('load', syncTickerSpeed);
  window.addEventListener('resize', syncTickerSpeed);

  async function loadNoticesFromServer() {
    const listBox = document.getElementById('noticeListBox');
    if (!listBox) return;
    try {
      const res = await fetch('/api/notices-list');
      if (!res.ok) throw new Error('notices fetch failed');
      const notices = await res.json();
      if (!Array.isArray(notices)) throw new Error('bad shape');
      if (notices.length === 0) {
        listBox.innerHTML = '<p class="empty-hint" style="text-align:center; color:var(--text-muted); padding:20px 0;" data-en="No notices have been published yet.">এখনো কোনো নোটিশ প্রকাশ করা হয়নি।</p>';
        return;
      }

      listBox.innerHTML = '';
      notices.forEach((n) => listBox.appendChild(renderNoticeCard(n)));
      updateEmergencyBanner(notices);

      const tickerSet1 = document.getElementById('tickerSet1');
      if (tickerSet1) {
        const top = notices.slice(0, 5);
        const linksHtml = top.map((n) =>
          `<a href="#cat8" data-en="📌 ${escapeHtml(n.titleEn)} — ${escapeHtml(n.descEn)}">📌 ${escapeHtml(n.titleBn)} — ${escapeHtml(n.descBn)}</a>`
        ).join('');
        tickerSet1.innerHTML = linksHtml;
        const tickerWrap = tickerSet1.parentElement;
        const tickerSet2 = tickerWrap ? tickerWrap.querySelector('.ticker-set[aria-hidden="true"]') : null;
        if (tickerSet2) {
          tickerSet2.innerHTML = linksHtml.replace(/<a /g, '<a tabindex="-1" ');
        }
        requestAnimationFrame(syncTickerSpeed);
      }

      if (typeof initNoticeBadge === 'function') initNoticeBadge();
      if (typeof currentSiteLang !== 'undefined' && currentSiteLang === 'en' && typeof translateToEnglish === 'function') {
        translateToEnglish();
      }
    } catch (e) {

      const ph = document.getElementById('noticePlaceholder');
      if (ph) {
        ph.textContent = 'নোটিশ লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে একটু পরে আবার চেষ্টা করুন।';
        ph.removeAttribute('data-en');
      }
    }
  }

  const VAPID_PUBLIC_KEY = 'BMnu5Wb3iOTEsADQjGCSqKDyQZyiMPGlAgitSpjysFa7fX_pcI6VlHvNJ1L52a_Rdhu6PZbuW6ohf7aKm3sUwA0';

  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
    return outputArray;
  }

  async function subscribeUserToPush() {
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) return false;
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();

      if (sub) {
        try {
          const cur = sub.options && sub.options.applicationServerKey ? new Uint8Array(sub.options.applicationServerKey) : null;
          const want = urlBase64ToUint8Array(VAPID_PUBLIC_KEY);
          const same = cur && cur.length === want.length && cur.every((b, i) => b === want[i]);
          if (!same) { await sub.unsubscribe(); sub = null; }
        } catch (e) {}
      }
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
        });
      }
      let topics;
      try {
        const raw = localStorage.getItem('chs_notify_topics_v1');
        if (raw) topics = JSON.parse(raw);
      } catch (e) {}

      await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(topics ? { ...sub.toJSON(), topics } : sub),
      });
      return true;
    } catch (e) {
      return false;
    }
  }

  function ensureActionBanner() {
    let wrap = document.getElementById('chsActionBannerWrap');
    if (wrap) return wrap;
    const noticeBar = document.querySelector('.notice-ticker-bar');
    if (!noticeBar) return null;

    const html = `
      <div class="container" id="chsActionBannerWrap" style="padding-top:12px;">
        <div id="chsActionBanner" style="
          display:flex; flex-direction:column; gap:10px; background:#003527; color:#fff;
          border-radius:14px; padding:14px 16px; box-shadow:0 4px 14px rgba(0,0,0,0.18);
          font-family:'Hind Siliguri', sans-serif; margin-bottom:4px;">
          <div style="display:flex; align-items:flex-start; gap:6px;">
            <div style="flex:1;">
              <div style="font-weight:600;font-size:15px;">নোটিফিকেশন ও অ্যাপ</div>
              <div style="font-size:12px;opacity:0.85;">নতুন নোটিশ সাথে সাথে পেতে নোটিফিকেশন চালু করুন ও হোম স্ক্রিনে অ্যাপ ইনস্টল করুন</div>
            </div>
            <button id="chsActionCloseBtn" aria-label="বন্ধ করুন" style="
              background:transparent; border:none; color:#fff; font-size:20px;
              line-height:1; padding:0 4px; cursor:pointer;">×</button>
          </div>
          <div id="chsActionRows" style="display:flex; flex-direction:column; gap:10px;"></div>
        </div>
      </div>`;

    noticeBar.insertAdjacentHTML('afterend', html);
    wrap = document.getElementById('chsActionBannerWrap');

    document.getElementById('chsActionCloseBtn').addEventListener('click', () => {
      try {
        if (document.getElementById('chsNotifyRow')) localStorage.setItem('chs_notify_dismissed', 'true');
        if (document.getElementById('chsInstallRow')) localStorage.setItem('pwaBannerDismissed', 'true');
      } catch (e) {}
      wrap.remove();
    });

    return wrap;
  }

  function removeActionRow(rowId) {
    const row = document.getElementById(rowId);
    if (row) row.remove();
    const rows = document.getElementById('chsActionRows');
    const wrap = document.getElementById('chsActionBannerWrap');
    if (rows && wrap && !rows.children.length) wrap.remove();
  }

  function chsIsInstalledApp() {
    return (window.matchMedia && (matchMedia('(display-mode: standalone)').matches ||
      matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: minimal-ui)').matches)) ||
      window.navigator.standalone === true;
  }
  function chsIsIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function addNotifyRowIfNeeded() {
    if (!('Notification' in window) || !('PushManager' in window) || !('serviceWorker' in navigator)) return;
    if (Notification.permission !== 'default') return;

    if (chsIsInstalledApp() && !chsIsIOS()) return;
    if (localStorage.getItem('chs_notify_dismissed')) return;
    if (document.getElementById('chsNotifyRow')) return;
    const wrap = ensureActionBanner();
    if (!wrap) return;

    document.getElementById('chsActionRows').insertAdjacentHTML('beforeend', `
      <div id="chsNotifyRow" style="display:flex; align-items:center; gap:10px;">
        <span style="font-size:22px; flex-shrink:0;">🔔</span>
        <div style="flex:1; font-size:13px;">নোটিফিকেশন চালু করুন</div>
        <label class="chs-switch" aria-label="নোটিফিকেশন চালু/বন্ধ">
          <input type="checkbox" id="chsNotifyToggleInput">
          <span class="chs-slider"></span>
        </label>
      </div>`);

    document.getElementById('chsNotifyToggleInput').addEventListener('change', async (e) => {
      const cb = e.target;
      cb.disabled = true;
      try {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          await subscribeUserToPush();
          removeActionRow('chsNotifyRow');
          return;
        }
      } catch (err) {}
      cb.checked = false;
      cb.disabled = false;
    });
  }

  function downloadBoardResults() {
    const theadHtml = document.querySelector('#boardResultTable thead').outerHTML;
    const rows = document.querySelectorAll('#boardResultTableBody tr');
    const bodyParts = ['<tbody>'];
    rows.forEach(row => {
      const cells = row.querySelectorAll('td');
      bodyParts.push('<tr>');
      cells.forEach(td => { bodyParts.push('<td>' + td.textContent + '</td>'); });
      bodyParts.push('</tr>');
    });
    bodyParts.push('</tbody>');
    const tableHtml = '<table class="custom-table">' + theadHtml + bodyParts.join('') + '</table>';

    const yearCount = rows.length;
    const titleText = yearCount
      ? `বিগত ${toBn(yearCount)} বছরের বোর্ড পরীক্ষারফলাফল - (এসএসসি)`
      : 'বিগত বোর্ড পরীক্ষারফলাফল - (এসএসসি)';
    printContent(titleText, tableHtml, {
      headerHtml: getBoardResultPrintHeader(),
      printAreaClass: 'board-result-print-page',
      orientation: 'portrait'
    });
  }

  const VISITOR_COUNTER_NAMESPACE = 'chhagoldhara-hs-119691';
  const VISITOR_COUNTER_KEY = 'website-visits-live-2026';
  const VISITOR_COUNTER_CACHE_KEY = 'chs_visitor_count_cache_v2';

  function toBnDigitsOnly(num) {
    return String(num).replace(/[0-9]/g, d => bnDigits[+d]);
  }

  const VISITOR_COUNTER_WRAP = 10000000;

  function showVisitorCount(count) {
    const el = document.getElementById('visitorCountValue');
    if (el && typeof count === 'number' && isFinite(count) && count >= 0) {
      const wrapped = Math.floor(count) % VISITOR_COUNTER_WRAP;
      el.textContent = toBnDigitsOnly(wrapped);
      try { localStorage.setItem(VISITOR_COUNTER_CACHE_KEY, String(wrapped)); } catch (e) {}
      return true;
    }
    return false;
  }

  function showCachedVisitorCount() {
    try {
      const cached = localStorage.getItem(VISITOR_COUNTER_CACHE_KEY);
      if (cached !== null) return showVisitorCount(Number(cached));
    } catch (e) {}
    return false;
  }

  async function fetchJson(url, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs || 6000);
    try {
      const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async function tryAbacus() {
    const data = await fetchJson(
      `https://abacus.jasoncameron.dev/hit/${VISITOR_COUNTER_NAMESPACE}/${VISITOR_COUNTER_KEY}`
    );
    if (!data) return null;
    return (typeof data.value === 'number') ? data.value : null;
  }

  async function tryCountApiRevival() {
    const key = (VISITOR_COUNTER_NAMESPACE + '_' + VISITOR_COUNTER_KEY).replace(/[^a-zA-Z0-9_.-]/g, '');
    const data = await fetchJson(
      `https://countapi.mileshilliard.com/api/v1/hit/${key}`
    );
    if (!data) return null;
    return (typeof data.value === 'number') ? data.value : null;
  }

  async function loadVisitorCounter() {
    const el = document.getElementById('visitorCountValue');
    if (!el) return;

    showCachedVisitorCount();

    let count = await tryAbacus();
    if (count === null) count = await tryCountApiRevival();

    if (count !== null) {
      showVisitorCount(count);
    }

  }

  function chsFlyLetter(onDone) {
    let finished = false;
    let overlay = null;
    let safety = null;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(safety);
      if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
      try { if (onDone) onDone(); } catch (e) {  }
    };
    try {
      overlay = document.createElement('div');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:100000;pointer-events:none;overflow:hidden;';
      const wingCss = 'width:44px;height:26px;background:linear-gradient(135deg,#ffffff 0%,#f4d888 100%);box-shadow:0 3px 8px rgba(0,0,0,0.18);position:relative;z-index:1;opacity:0;';
      overlay.innerHTML =
        '<div class="chs-fly-wrap" style="position:absolute;left:50%;top:55%;display:flex;align-items:center;justify-content:center;will-change:transform,opacity;">' +
          '<div class="chs-fly-wing" style="' + wingCss + 'border-radius:100% 0% 70% 30% / 100% 0% 100% 30%;transform-origin:right center;margin-right:-6px;"></div>' +
          '<div style="width:84px;height:58px;background:linear-gradient(160deg,#fdf6e3 0%,#f0e0ad 100%);border:2px solid #b8860b;border-radius:5px;position:relative;box-shadow:0 6px 14px rgba(0,0,0,0.25);z-index:2;">' +
            '<div style="position:absolute;top:-2px;left:-2px;width:0;height:0;border-left:42px solid transparent;border-right:42px solid transparent;border-top:29px solid #e3cf8e;"></div>' +
          '</div>' +
          '<div class="chs-fly-wing" style="' + wingCss + 'border-radius:0% 100% 30% 70% / 0% 100% 30% 100%;transform-origin:left center;margin-left:-6px;"></div>' +
        '</div>';
      document.body.appendChild(overlay);
      const wrap = overlay.firstElementChild;
      const wings = overlay.querySelectorAll('.chs-fly-wing');
      if (!wrap.animate) throw new Error('no-waapi');

      const TOTAL = 4400;
      const rise = Math.round((window.innerHeight || 700) * 0.72);
      const drift = 90;
      const base = 'translate(-50%, -50%) ';
      const flight = wrap.animate([
        { transform: base + 'translate(0px, 0px) scale(0)', opacity: 0, offset: 0, easing: 'cubic-bezier(.2,.9,.3,1.2)' },
        { transform: base + 'translate(0px, 0px) scale(1)', opacity: 1, offset: 0.09, easing: 'ease-in-out' },
        { transform: base + 'translate(0px, -10px) scale(1)', opacity: 1, offset: 0.2, easing: 'ease-in-out' },
        { transform: base + 'translate(0px, 0px) scale(1)', opacity: 1, offset: 0.3, easing: 'cubic-bezier(.45,0,.9,.6)' },
        { transform: base + 'translate(' + drift + 'px, ' + (-rise) + 'px) scale(0.4)', opacity: 0, offset: 1 }
      ], { duration: TOTAL, fill: 'forwards' });

      wings.forEach((w, i) => {
        const dir = i === 0 ? -1 : 1;
        w.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, delay: 450, fill: 'forwards' });
        w.animate([
          { transform: 'rotate(0deg) scaleY(1)' },
          { transform: 'rotate(' + (dir * 38) + 'deg) scaleY(0.9)' },
          { transform: 'rotate(0deg) scaleY(1)' }
        ], { duration: 300, delay: 450, iterations: Infinity, easing: 'ease-in-out' });
      });

      flight.onfinish = finish;
      safety = setTimeout(finish, TOTAL + 800);
    } catch (e) {

      if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
      overlay = null;
      setTimeout(finish, 400);
    }
  }

  const COMPLAINT_RECEIVER_EMAIL = 'chhagoldharahighschool.info@gmail.com';

  const CERTIFICATE_RECEIVER_EMAIL = 'chhagoldharahighschool.info@gmail.com';

  function submitCertificateApplication() {
    const nameField = document.getElementById('certStudentName');
    const classRollField = document.getElementById('certClassRoll');
    const typeField = document.getElementById('certApplicationType');
    const contactField = document.getElementById('certContactNumber');
    const msg = document.getElementById('certFormMsg');

    if (!nameField.value.trim() || !classRollField.value.trim()) {
      msg.style.color = '#dc2626';
      msg.textContent = 'অনুগ্রহ করে নাম এবং শ্রেণি ও রোল লিখুন।';
      (!nameField.value.trim() ? nameField : classRollField).focus();
      return;
    }

    const name = nameField.value.trim();
    const classRoll = classRollField.value.trim();
    const appType = typeField.options[typeField.selectedIndex].text;
    const contact = contactField.value.trim() || 'উল্লেখ করা হয়নি';

    const subject = 'নতুন আবেদন — ' + appType + ' — ছাগলধরা উচ্চ বিদ্যালয়';
    const body =
      'শিক্ষার্থীর নাম: ' + name + '\n' +
      'শ্রেণি ও রোল: ' + classRoll + '\n' +
      'আবেদনের ধরন: ' + appType + '\n' +
      'যোগাযোগ নম্বর: ' + contact;

    const mailtoUrl =
      'mailto:' + CERTIFICATE_RECEIVER_EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);

    msg.style.color = 'var(--text-muted)';
    msg.textContent = 'আপনার ইমেইল অ্যাপ খোলা হচ্ছে... সেখান থেকে "পাঠান" বাটনে চাপলেই আবেদন স্কুলের কাছে পৌঁছে যাবে।';
    certAwaitingReturn = true;
    window.location.href = mailtoUrl;
  }

  let certAwaitingReturn = false;
  let certFlying = false;
  function certHandlePossibleReturn() {
    if (!certAwaitingReturn || certFlying) return;
    if (document.visibilityState && document.visibilityState !== 'visible') return;
    certAwaitingReturn = false;
    certFlying = true;
    const form = document.getElementById('certificateForm');
    const msg = document.getElementById('certFormMsg');
    if (msg) msg.textContent = '';
    if (form) { form.style.transition = 'opacity 0.35s ease'; form.style.opacity = '0.25'; }
    chsFlyLetter(() => {
      certFlying = false;
      if (form) { form.reset(); form.style.opacity = ''; }
      if (msg) {
        msg.style.color = '#16a34a';
        msg.textContent = '✅ আপনার আবেদন পাঠানো হয়েছে, ধন্যবাদ! স্কুল থেকে শীঘ্রই যোগাযোগ করা হবে।';
      }
    });
  }
  window.addEventListener('focus', certHandlePossibleReturn);
  document.addEventListener('visibilitychange', certHandlePossibleReturn);

  function initComplaintForm() {
    const form = document.getElementById('complaintForm');
    if (!form) return;
    const status = document.getElementById('complaintStatus');
    const formWrap = document.getElementById('complaintFormWrap');
    const envelopeScene = document.getElementById('complaintEnvelopeScene');
    const thankYou = document.getElementById('complaintThankYou');
    const againBtn = document.getElementById('complaintAgainBtn');
    let awaitingReturn = false;
    let alreadyShown = false;

    function playEnvelopeSequenceThenThankYou() {
      if (alreadyShown) return;
      alreadyShown = true;
      status.style.display = 'none';

      formWrap.classList.add('complaint-fading');
      setTimeout(() => {
        formWrap.style.display = 'none';

        envelopeScene.classList.add('show');
        chsFlyLetter(() => {
          envelopeScene.style.display = 'none';

          thankYou.classList.add('show');
        });
      }, 380);
    }

    function handlePossibleReturn() {
      if (!awaitingReturn) return;
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      awaitingReturn = false;
      playEnvelopeSequenceThenThankYou();
    }

    window.addEventListener('focus', handlePossibleReturn);
    document.addEventListener('visibilitychange', handlePossibleReturn);

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameField = document.getElementById('complaintName');
      const classField = document.getElementById('complaintClass');
      const categoryField = document.getElementById('complaintCategory');
      const detailsField = document.getElementById('complaintDetails');

      if (!detailsField.value.trim()) {
        status.style.display = 'block';
        status.style.color = '#dc2626';
        status.textContent = 'অনুগ্রহ করে অভিযোগের বিবরণ লিখুন।';
        detailsField.focus();
        return;
      }

      const name = nameField.value.trim() || 'উল্লেখ করা হয়নি';
      const cls = classField.value.trim() || 'উল্লেখ করা হয়নি';
      const category = categoryField.value;
      const details = detailsField.value.trim();

      const subject = 'নতুন অভিযোগ — ' + category + ' — ছাগলধরা উচ্চ বিদ্যালয়';
      const body =
        'নাম: ' + name + '\n' +
        'শ্রেণি/পদবি: ' + cls + '\n' +
        'অভিযোগের ধরন: ' + category + '\n\n' +
        'অভিযোগের বিবরণ:\n' + details;

      const mailtoUrl =
        'mailto:' + COMPLAINT_RECEIVER_EMAIL +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      status.style.display = 'block';
      status.style.color = 'var(--text-muted)';
      status.textContent = 'আপনার ইমেইল অ্যাপ খোলা হচ্ছে... সেখান থেকে পাঠান বাটনে চাপলেই অভিযোগ পৌঁছে যাবে।';

      const complaintPayload = JSON.stringify({ name, cls, category, details });
      if (navigator.sendBeacon) {
        const blob = new Blob([complaintPayload], { type: 'application/json' });
        navigator.sendBeacon('/api/complaints-submit', blob);
      } else {
        fetch('/api/complaints-submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: complaintPayload,
          keepalive: true,
        }).catch(() => {});
      }

      awaitingReturn = true;
      window.location.href = mailtoUrl;
    });

    if (againBtn) {
      againBtn.addEventListener('click', () => {
        form.reset();
        alreadyShown = false;
        thankYou.classList.remove('show');
        envelopeScene.classList.remove('show');
        envelopeScene.style.display = '';
        formWrap.classList.remove('complaint-fading');
        formWrap.style.display = '';
        status.style.display = 'none';
      });
    }
  }

  function initContactMsgForm() {
    const form = document.getElementById('contactMsgForm');
    if (!form) return;
    const status = document.getElementById('contactMsgStatus');
    const formWrap = document.getElementById('contactMsgFormWrap');
    const envelopeScene = document.getElementById('contactMsgEnvelopeScene');
    const thankYou = document.getElementById('contactMsgThankYou');
    const againBtn = document.getElementById('contactMsgAgainBtn');
    let awaitingReturn = false;
    let alreadyShown = false;

    function playEnvelopeSequenceThenThankYou() {
      if (alreadyShown) return;
      alreadyShown = true;
      status.style.display = 'none';

      formWrap.classList.add('complaint-fading');
      setTimeout(() => {
        formWrap.style.display = 'none';

        envelopeScene.classList.add('show');
        chsFlyLetter(() => {
          envelopeScene.style.display = 'none';
          thankYou.classList.add('show');
        });
      }, 380);
    }

    function handlePossibleReturn() {
      if (!awaitingReturn) return;
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      awaitingReturn = false;
      playEnvelopeSequenceThenThankYou();
    }

    window.addEventListener('focus', handlePossibleReturn);
    document.addEventListener('visibilitychange', handlePossibleReturn);

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameField = document.getElementById('contactMsgName');
      const textField = document.getElementById('contactMsgText');

      if (!textField.value.trim()) {
        status.style.display = 'block';
        status.style.color = '#dc2626';
        status.textContent = 'অনুগ্রহ করে বার্তা লিখুন।';
        textField.focus();
        return;
      }

      const name = nameField.value.trim() || 'উল্লেখ করা হয়নি';
      const message = textField.value.trim();

      const subject = 'ওয়েবসাইট থেকে নতুন বার্তা — ' + name + ' — ছাগলধরা উচ্চ বিদ্যালয়';
      const body = 'নাম: ' + name + '\n\nবার্তা:\n' + message;

      const mailtoUrl =
        'mailto:' + COMPLAINT_RECEIVER_EMAIL +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);

      status.style.display = 'block';
      status.style.color = 'var(--text-muted)';
      status.textContent = 'আপনার ইমেইল অ্যাপ খোলা হচ্ছে... সেখান থেকে পাঠান বাটনে চাপলেই বার্তা পৌঁছে যাবে।';

      awaitingReturn = true;
      window.location.href = mailtoUrl;
    });

    if (againBtn) {
      againBtn.addEventListener('click', () => {
        form.reset();
        alreadyShown = false;
        thankYou.classList.remove('show');
        envelopeScene.classList.remove('show');
        envelopeScene.style.display = '';
        formWrap.classList.remove('complaint-fading');
        formWrap.style.display = '';
        status.style.display = 'none';
      });
    }
  }

  function initCategorySearch() {
    const input = document.getElementById('categorySearchInput');
    const clearBtn = document.getElementById('categorySearchClear');
    const noResult = document.getElementById('categorySearchNoResult');
    if (!input) return;
    const items = Array.from(document.querySelectorAll('.zigzag-container > .accordion-item'));

    function runFilter() {
      const q = input.value.trim().toLowerCase();
      clearBtn.style.display = q ? 'flex' : 'none';
      if (!q) {
        items.forEach(item => item.classList.remove('search-hidden'));
        noResult.style.display = 'none';
        return;
      }
      let anyVisible = false;
      items.forEach(item => {
        const tag = item.querySelector('.category-tag');
        const title = item.querySelector('.category-title');
        const text = ((tag ? tag.textContent : '') + ' ' + (title ? title.textContent : '')).toLowerCase();
        const match = text.includes(q);
        item.classList.toggle('search-hidden', !match);
        if (match) anyVisible = true;
      });
      noResult.style.display = anyVisible ? 'none' : 'block';
    }

    input.addEventListener('input', runFilter);
    clearBtn.addEventListener('click', () => {
      input.value = '';
      runFilter();
      input.focus();
    });
  }

  let lightboxImages = [];
  let lightboxIndex = 0;

  let chsLightboxFading = false;
  function renderLightbox(fade) {
    const item = lightboxImages[lightboxIndex];
    const img = document.getElementById('lightboxImg');
    const caption = document.getElementById('lightboxCaption');
    if (!fade) {
      img.src = item.src;
      img.alt = item.caption;
      caption.textContent = item.caption;
      return;
    }
    if (chsLightboxFading) return;
    chsLightboxFading = true;
    img.classList.add('chs-fading');
    caption.classList.add('chs-fading');
    setTimeout(() => {
      img.src = item.src;
      img.alt = item.caption;
      caption.textContent = item.caption;

      requestAnimationFrame(() => {
        img.classList.remove('chs-fading');
        caption.classList.remove('chs-fading');
        setTimeout(() => { chsLightboxFading = false; }, 600);
      });
    }, 600);
  }

  function openLightbox(index) {
    lightboxIndex = index;
    renderLightbox(false);
    document.getElementById('lightboxModal').classList.add('show');
  }

  function closeLightbox() {
    const modal = document.getElementById('lightboxModal');
    modal.classList.remove('show');
    stopLightboxSlideshow();

    if (chsLightboxBackup) {
      lightboxImages = chsLightboxBackup;
      chsLightboxBackup = null;
    }
    modal.classList.remove('chs-photo-mode', 'chs-photo-single');
  }

  let chsLightboxBackup = null;
  function openPhotoList(list, index) {
    if (!list || !list.length) return;
    if (!chsLightboxBackup) chsLightboxBackup = lightboxImages;
    lightboxImages = list;
    const modal = document.getElementById('lightboxModal');
    modal.classList.add('chs-photo-mode');
    modal.classList.toggle('chs-photo-single', list.length < 2);
    openLightbox(index);
  }
  function chsBindPhotoZoom(box, list) {
    if (!box || !list || !list.length) return;
    const open = (wrap) => {
      const idx = Number(wrap.getAttribute('data-zoom-idx'));
      if (idx >= 0) openPhotoList(list, idx);
    };
    box.addEventListener('click', (e) => {
      const wrap = e.target.closest && e.target.closest('.talent-photo-wrap[data-zoom-idx]');
      if (wrap && box.contains(wrap)) open(wrap);
    });
    box.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const wrap = e.target.closest && e.target.closest('.talent-photo-wrap[data-zoom-idx]');
      if (wrap && box.contains(wrap)) { e.preventDefault(); open(wrap); }
    });
  }

  function lightboxNav(direction) {
    lightboxIndex = (lightboxIndex + direction + lightboxImages.length) % lightboxImages.length;
    renderLightbox(true);
  }

  const CHS_MEMORIES_VOLUME = 0.55;
  let chsAmbientPlaying = false, chsAudioFadeTimer = null;
  function chsFadeAudio(audio, target, step, onDone) {
    if (chsAudioFadeTimer) clearInterval(chsAudioFadeTimer);
    chsAudioFadeTimer = setInterval(() => {
      let v = audio.volume + step;
      if ((step > 0 && v >= target) || (step < 0 && v <= target)) {
        v = target;
        clearInterval(chsAudioFadeTimer);
        chsAudioFadeTimer = null;
        if (onDone) onDone();
      }
      audio.volume = Math.max(0, Math.min(1, v));
    }, 60);
  }
  function chsStartMemoriesAudio() {
    if (chsAmbientPlaying) return;
    const audio = document.getElementById('chsMemoriesAudio');
    if (!audio) return;
    try {
      chsAmbientPlaying = true;
      audio.volume = 0;
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise && playPromise.catch) playPromise.catch(() => {});
      chsFadeAudio(audio, CHS_MEMORIES_VOLUME, 0.05);
    } catch (e) {  }
  }
  function chsStopMemoriesAudio() {
    chsAmbientPlaying = false;
    const audio = document.getElementById('chsMemoriesAudio');
    if (!audio) return;
    chsFadeAudio(audio, 0, -0.06, () => { audio.pause(); });
  }

  let lightboxSlideshowTimer = null;
  function startLightboxSlideshow() {
    if (lightboxSlideshowTimer) return;
    lightboxSlideshowTimer = setInterval(() => lightboxNav(1), 3500);
    chsStartMemoriesAudio();
    const btn = document.getElementById('lightboxPlayBtn');
    if (btn) { btn.textContent = '⏸'; btn.classList.add('chs-playing'); btn.setAttribute('aria-label', 'স্লাইড শো বন্ধ করুন'); }
  }
  function stopLightboxSlideshow() {
    if (lightboxSlideshowTimer) { clearInterval(lightboxSlideshowTimer); lightboxSlideshowTimer = null; }
    chsStopMemoriesAudio();
    const btn = document.getElementById('lightboxPlayBtn');
    if (btn) { btn.textContent = '▶'; btn.classList.remove('chs-playing'); btn.setAttribute('aria-label', 'স্লাইড শো চালু করুন'); }
  }
  function toggleLightboxSlideshow() {
    if (lightboxSlideshowTimer) stopLightboxSlideshow(); else startLightboxSlideshow();
  }

  function initLightboxExtras() {
    const modal = document.getElementById('lightboxModal');
    if (!modal) return;
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('show')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') lightboxNav(-1);
      if (e.key === 'ArrowRight') lightboxNav(1);
    });
  }

  function initNoticeBadge() {
    const badge = document.getElementById('noticeBadge');
    const noticeBtn = document.querySelector('#cat8 .accordion-btn');
    const totalCount = document.querySelectorAll('#noticeListBox .notice-card').length;
    const seenKey = 'chs_notices_seen_count';
    if (!badge) return;

    let seenCount = 0;
    try { seenCount = parseInt(localStorage.getItem(seenKey) || '0', 10) || 0; } catch (e) {}
    const unseen = Math.max(0, totalCount - seenCount);

    if (unseen > 0) {
      badge.textContent = toBn(unseen);
      badge.style.display = 'inline-flex';
    } else {
      badge.style.display = 'none';
    }

    if (noticeBtn) {
      noticeBtn.addEventListener('click', () => {
        try { localStorage.setItem(seenKey, String(totalCount)); } catch (e) {}
        badge.style.display = 'none';
      });
    }
  }

  async function initSchoolPoll() {
    const outerWrap = document.getElementById('pollDynamicWrap');
    if (!outerWrap) return;

    let question = '';
    let options = [];
    try {
      const rows = await fetchSheetRows('PollConfig');
      if (rows.length) {
        const r = rows[0];
        question = (r.Question || '').trim();
        options = ['Option1', 'Option2', 'Option3', 'Option4', 'Option5']
          .map((k) => (r[k] || '').trim())
          .filter(Boolean);
      }
    } catch (e) {  }

    if (!question || options.length < 2) {
      outerWrap.innerHTML = '<p class="empty-hint">এখনো কোনো জরিপ চালু করা হয়নি।</p>';
      return;
    }

    outerWrap.innerHTML = `
      <h3 style="margin-bottom:14px;">${escapeHtml(question)}</h3>
      <div id="pollOptionsWrap">
        ${options.map((opt, i) => `<label class="poll-option"><input type="radio" name="pollChoice" value="${i}"><span>${escapeHtml(opt)}</span></label>`).join('')}
      </div>
      <button type="button" class="btn-primary-sm" id="pollSubmitBtn" style="margin-top:6px;">ভোট দিন</button>
      <div id="pollResultsWrap" style="display:none; margin-top:18px;"></div>`;

    const wrap = document.getElementById('pollOptionsWrap');
    const submitBtn = document.getElementById('pollSubmitBtn');
    const resultsWrap = document.getElementById('pollResultsWrap');

    const VOTED_KEY = 'chs_poll_voted_' + encodeURIComponent(question);

    function renderResults(counts) {
      const safeCounts = options.map((_, i) => counts[i] || 0);
      const total = safeCounts.reduce((a, b) => a + b, 0);
      let html = '';
      options.forEach((opt, i) => {
        const count = safeCounts[i];
        const pct = total ? Math.round((count / total) * 100) : 0;
        html += '<div style="margin-bottom:12px;">' +
          '<div style="display:flex; justify-content:space-between; font-size:0.9rem; margin-bottom:5px;">' +
          '<span>' + escapeHtml(opt) + '</span><span>' + toBn(pct) + '%</span></div>' +
          '<div style="background:var(--border); border-radius:20px; height:10px; overflow:hidden;">' +
          '<div style="width:' + pct + '%; background:var(--accent); height:100%;"></div></div></div>';
      });
      html += '<p style="margin-top:8px; font-size:0.82rem; color:var(--text-muted);">মোট ভোট: ' + toBn(total) + '</p>';
      resultsWrap.innerHTML = html;
      resultsWrap.style.display = 'block';
    }

    async function fetchAndRenderResults() {
      try {
        const res = await fetch('/api/poll-results?question=' + encodeURIComponent(question));
        const data = await res.json();
        renderResults(data.counts || []);
      } catch (e) {
        resultsWrap.innerHTML = '<p style="font-size:0.82rem; color:var(--text-muted);">ফলাফল লোড করা যায়নি, একটু পর আবার চেষ্টা করুন।</p>';
        resultsWrap.style.display = 'block';
      }
    }

    let voted = null;
    try { voted = localStorage.getItem(VOTED_KEY); } catch (e) {}
    if (voted !== null) {
      wrap.style.display = 'none';
      submitBtn.style.display = 'none';
      resultsWrap.innerHTML = '<p style="font-size:0.82rem; color:var(--text-muted);">লোড হচ্ছে...</p>';
      resultsWrap.style.display = 'block';
      fetchAndRenderResults();
      return;
    }

    submitBtn.addEventListener('click', async () => {
      const checked = wrap.querySelector('input[name="pollChoice"]:checked');
      if (!checked) {
        alert('অনুগ্রহ করে একটি অপশন নির্বাচন করুন।');
        return;
      }
      submitBtn.disabled = true;
      try {
        const res = await fetch('/api/poll-vote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question, optionIndex: Number(checked.value), numOptions: options.length }),
        });
        const data = await res.json();
        try { localStorage.setItem(VOTED_KEY, checked.value); } catch (e) {}
        wrap.style.display = 'none';
        submitBtn.style.display = 'none';
        if (res.ok && data.counts) {
          renderResults(data.counts);
        } else {
          fetchAndRenderResults();
        }
      } catch (e) {
        submitBtn.disabled = false;
        alert('ভোট পাঠাতে সমস্যা হয়েছে, একটু পর আবার চেষ্টা করুন।');
      }
    });
  }

  const NOTIFY_TOPICS_CACHE_KEY = 'chs_notify_topics_v1';
  const ALL_NOTIFY_TOPICS = ['general', 'urgent', 'result', 'blood'];

  async function initNotifyPreferences() {
    const box = document.getElementById('notifyPrefsBox');
    const saveBtn = document.getElementById('notifyPrefsSaveBtn');
    const msgEl = document.getElementById('notifyPrefsMsg');
    if (!box || !saveBtn) return;

    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
    if (Notification.permission !== 'granted') return;

    let sub;
    try {
      const reg = await navigator.serviceWorker.ready;
      sub = await reg.pushManager.getSubscription();
    } catch (e) {}
    if (!sub) return;

    box.style.display = 'block';

    let cached = ALL_NOTIFY_TOPICS;
    try {
      const raw = localStorage.getItem(NOTIFY_TOPICS_CACHE_KEY);
      if (raw) cached = JSON.parse(raw);
    } catch (e) {}

    ALL_NOTIFY_TOPICS.forEach((topic) => {
      const el = document.getElementById('notifyTopic' + topic.charAt(0).toUpperCase() + topic.slice(1));
      if (el) el.checked = cached.includes(topic);
    });

    saveBtn.addEventListener('click', async () => {
      const topics = ALL_NOTIFY_TOPICS.filter((topic) => {
        const el = document.getElementById('notifyTopic' + topic.charAt(0).toUpperCase() + topic.slice(1));
        return el && el.checked;
      });
      saveBtn.disabled = true;
      msgEl.textContent = 'সেভ হচ্ছে...';
      try {
        const res = await fetch('/api/preferences', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint, topics }),
        });
        if (res.ok) {
          try { localStorage.setItem(NOTIFY_TOPICS_CACHE_KEY, JSON.stringify(topics)); } catch (e) {}
          msgEl.textContent = 'সেভ হয়েছে ✓';
        } else {
          msgEl.textContent = 'সেভ করা যায়নি, আবার চেষ্টা করুন';
        }
      } catch (e) {
        msgEl.textContent = 'সেভ করা যায়নি, আবার চেষ্টা করুন';
      } finally {
        saveBtn.disabled = false;
      }
    });
  }

  function initFaqChat() {
    const toggleBtn = document.getElementById('faqChatToggle');
    const panel = document.getElementById('faqChatPanel');
    const closeBtn = document.getElementById('faqChatClose');
    const questionsWrap = document.getElementById('faqChatQuestions');
    const body = document.getElementById('faqChatBody');
    if (!toggleBtn || !panel || !questionsWrap || !body) return;

    const faqs = [
      { q: 'ভর্তি প্রক্রিয়া কীভাবে শুরু করব?', a: 'মেনু থেকে "৪. ভর্তি" বিভাগে বিস্তারিত ধাপগুলো দেখুন, অথবা ০১৭৬০৮০২০১০ নম্বরে কল করুন।' },
      { q: 'বেতন/ফি কত?', a: '"৫. ফি" বিভাগে শ্রেণিভিত্তিক ফি-এর তালিকা দেওয়া আছে।' },
      { q: 'রেজাল্ট কোথায় দেখব?', a: '"১০. রেজাল্ট" ও "১১. বোর্ড রেজাল্ট" বিভাগ থেকে দেখে নিতে পারবেন।' },
      { q: 'ক্লাস রুটিন কোথায় পাব?', a: '"৯. ক্লাস রুটিন" বিভাগে শ্রেণি নির্বাচন করে রুটিন দেখতে পারবেন; আজকের দিনটি সবসময় হাইলাইট করা থাকে।' },
      { q: 'টিসি/প্রশংসাপত্রের জন্য আবেদন করব কীভাবে?', a: '"১৭. প্রশংসাপত্র" বিভাগে গিয়ে অনলাইন ফর্মের মাধ্যমে আবেদন করতে পারবেন।' },
      { q: 'বিদ্যালয়ে সরাসরি কীভাবে যোগাযোগ করব?', a: 'ফোনঃ ০১৭৬০৮০২০১০, অথবা "১৮. যোগাযোগ" বিভাগের বার্তা ফর্ম ব্যবহার করুন।' },
      { q: 'এই ওয়েবসাইট কে বানিয়েছেন?', a: 'মোঃ জিহাদ আহম্মেদ রমজান — ছাগলধরা উচ্চ বিদ্যালয়ের প্রাক্তন শিক্ষার্থী, বিজ্ঞান বিভাগ, ব্যাচ-১৯।', photo: 'zihad.jpg' }
    ];

    faqs.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'faq-chat-question-btn';
      btn.textContent = item.q;
      btn.addEventListener('click', () => {
        const userBubble = document.createElement('div');
        userBubble.className = 'faq-chat-msg faq-chat-msg-user';
        userBubble.textContent = item.q;
        const botBubble = document.createElement('div');
        botBubble.className = 'faq-chat-msg faq-chat-msg-bot';
        if (item.photo) {
          const img = document.createElement('img');
          img.src = item.photo;
          img.alt = '';
          img.loading = 'lazy';
          img.style.cssText = 'width:56px;height:56px;border-radius:50%;object-fit:cover;display:block;margin-bottom:8px;border:2px solid var(--accent);';
          botBubble.appendChild(img);
        }
        const textNode = document.createElement('div');
        textNode.textContent = item.a;
        botBubble.appendChild(textNode);
        body.appendChild(userBubble);
        body.appendChild(botBubble);
        body.scrollTop = body.scrollHeight;
        btn.disabled = true;
      });
      questionsWrap.appendChild(btn);
    });

    toggleBtn.addEventListener('click', () => {
      panel.classList.toggle('open');
      if (panel.classList.contains('open')) body.scrollTop = body.scrollHeight;
    });
    if (closeBtn) {
      closeBtn.addEventListener('click', () => panel.classList.remove('open'));
    }
  }

  function buildEventICSDataUri(title, dateISO) {
    const d = dateISO.replace(/-/g, '');
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT',
      'UID:' + d + '-' + Math.random().toString(36).slice(2) + '@chhagoldharahs',
      'DTSTART;VALUE=DATE:' + d,
      'DTEND;VALUE=DATE:' + d,
      'SUMMARY:' + title.replace(/\n/g, ' '),
      'DESCRIPTION:ছাগলধরা উচ্চ বিদ্যালয় — ইভেন্ট ক্যালেন্ডার',
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
  }

  const EV_MONTHS_BN = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
  const EV_MONTHS_EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const EV_WEEKDAYS_SHORT_BN = ['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'];
  const EV_WEEKDAYS_SHORT_EN = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const EV_WEEKDAYS_FULL_BN = ['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
  const EV_WEEKDAYS_FULL_EN = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

  function evIsEn() { return typeof currentSiteLang !== 'undefined' && currentSiteLang === 'en'; }
  function evDigits(n) { return evIsEn() ? String(n) : toBn(n); }
  function evStartOfToday() { const t = new Date(); t.setHours(0, 0, 0, 0); return t; }

  function parseEventDate(raw) {
    if (raw === null || raw === undefined) return null;
    let str = String(raw).trim();
    if (!str) return null;
    str = str.replace(/[০-৯]/g, (ch) => '০১২৩৪৫৬৭৮৯'.indexOf(ch));
    let y, m, d, mt;

    if ((mt = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})[T ](.+)$/))) {
      if (/(Z|[+-]\d{2}:?\d{2})$/i.test(mt[4])) {

        const ms = Date.parse(str);
        if (isNaN(ms)) return null;
        const t = new Date(ms + 6 * 3600 * 1000);
        y = t.getUTCFullYear(); m = t.getUTCMonth() + 1; d = t.getUTCDate();
      } else {
        y = +mt[1]; m = +mt[2]; d = +mt[3];
      }
    } else if ((mt = str.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/))) {
      y = +mt[1]; m = +mt[2]; d = +mt[3];
    } else if ((mt = str.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/))) {
      d = +mt[1]; m = +mt[2]; y = +mt[3];
    } else if (/^\d{4,6}(\.\d+)?$/.test(str) && +str > 20000 && +str < 80000) {

      const t = new Date(Math.round((+str - 25569) * 86400000));
      y = t.getUTCFullYear(); m = t.getUTCMonth() + 1; d = t.getUTCDate();
    } else {
      const t = new Date(str);
      if (isNaN(t.getTime())) return null;
      y = t.getFullYear(); m = t.getMonth() + 1; d = t.getDate();
    }

    const chk = new Date(Date.UTC(y, m - 1, d));
    if (chk.getUTCFullYear() !== y || chk.getUTCMonth() !== m - 1 || chk.getUTCDate() !== d) return null;
    const iso = String(y).padStart(4, '0') + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    return { iso, y, m, d };
  }

  function evDiffDays(dateObj) {
    return Math.round((dateObj.getTime() - evStartOfToday().getTime()) / 86400000);
  }

  function evCountdownText(diffDays) {
    if (diffDays > 1) return evIsEn() ? (diffDays + ' days left') : ('আর ' + toBn(diffDays) + ' দিন বাকি');
    if (diffDays === 1) return evIsEn() ? 'Tomorrow' : 'আগামীকাল';
    if (diffDays === 0) return evIsEn() ? 'Today' : 'আজই';
    return evIsEn() ? 'Completed' : 'সম্পন্ন হয়েছে';
  }

  function evDateLabel(e, withWeekday) {
    const dt = e.date;
    const mon = evIsEn() ? EV_MONTHS_EN[e.m - 1] : EV_MONTHS_BN[e.m - 1];
    const wd = evIsEn() ? EV_WEEKDAYS_FULL_EN[dt.getDay()] : EV_WEEKDAYS_FULL_BN[dt.getDay()];
    return evDigits(e.d) + ' ' + mon + ' ' + evDigits(e.y) + (withWeekday ? ' (' + wd + ')' : '');
  }

  function initEventCountdown() {
    const cards = document.querySelectorAll('.event-card');
    if (!cards.length) return;

    cards.forEach(card => {
      const dateStr = card.getAttribute('data-event-date');
      if (!dateStr) return;
      const pd = parseEventDate(dateStr);
      if (!pd) return;
      const eventDate = new Date(pd.y, pd.m - 1, pd.d);
      const badge = card.querySelector('.event-countdown-badge');
      const icsLink = card.querySelector('.event-ics-link');
      if (!badge) return;
      const diffDays = evDiffDays(eventDate);

      badge.textContent = evCountdownText(diffDays);
      badge.classList.toggle('event-today', diffDays === 0);
      badge.classList.toggle('event-past', diffDays < 0);

      if (icsLink) {
        if (diffDays >= 0) {
          const title = card.getAttribute('data-event-title') || 'ইভেন্ট';
          icsLink.href = buildEventICSDataUri(title, dateStr);
          icsLink.setAttribute('download', title.replace(/[^\u0980-\u09FFa-zA-Z0-9]+/g, '_') + '.ics');
          icsLink.style.display = 'inline-block';
        } else {
          icsLink.style.display = 'none';
        }
      }
    });

    const lt = document.getElementById('langToggle');
    if (lt && !lt.dataset.evCountdownBound) {
      lt.dataset.evCountdownBound = '1';
      lt.addEventListener('click', () => initEventCountdown());
    }
  }

  let eventHeroTimer = null;
  function initEventHero() {
    const hero = document.getElementById('eventNextHero');
    if (!hero) return;
    if (eventHeroTimer) { clearInterval(eventHeroTimer); eventHeroTimer = null; }
    let shownKey = null;

    function pickNext() {
      const t = evStartOfToday().getTime();
      const list = (window.chsEvents || []).filter(e => e.date.getTime() >= t).sort((a, b) => a.date - b.date);
      return list[0] || null;
    }
    const q = (role) => hero.querySelector('[data-role="' + role + '"]');
    const unitEl = (u) => hero.querySelector('[data-u="' + u + '"]');
    const labelEl = (u) => hero.querySelector('[data-l="' + u + '"]');

    function tick() {
      const ev = pickNext();
      if (!ev) { hero.style.display = 'none'; shownKey = null; return; }

      const key = ev.iso + '|' + ev.titleBn + '|' + evStartOfToday().getTime();
      if (key !== shownKey) {
        shownKey = key;
        hero.innerHTML =
          '<div class="event-next-top"><span class="event-next-tag" data-role="tag"></span><span class="event-next-badge" data-role="badge"></span></div>' +
          '<h4 class="event-next-title" data-role="title"></h4>' +
          '<div class="event-next-date" data-role="date"></div>' +
          '<div class="event-next-units" data-role="units">' +
            '<div><b data-u="d"></b><span data-l="d"></span></div>' +
            '<div><b data-u="h"></b><span data-l="h"></span></div>' +
            '<div><b data-u="m"></b><span data-l="m"></span></div>' +
            '<div><b data-u="s"></b><span data-l="s"></span></div>' +
          '</div>' +
          '<div class="event-next-today" data-role="today" style="display:none;"></div>';
        hero.style.display = '';
        initEventCountdown();
      }

      const en = evIsEn();
      q('tag').textContent = en ? '⏳ Next event' : '⏳ পরবর্তী ইভেন্ট';
      q('title').textContent = en ? ev.titleEn : ev.titleBn;
      q('date').textContent = '📅 ' + evDateLabel(ev, true);

      const diffDays = evDiffDays(ev.date);
      const unitsBox = q('units');
      const todayBox = q('today');
      if (diffDays <= 0) {
        unitsBox.style.display = 'none';
        todayBox.style.display = '';
        todayBox.textContent = en ? '🎉 It is happening today!' : '🎉 আজই অনুষ্ঠিত হচ্ছে!';
        q('badge').textContent = en ? 'Today' : 'আজই';
        return;
      }
      unitsBox.style.display = '';
      todayBox.style.display = 'none';
      q('badge').textContent = evCountdownText(diffDays);

      let rem = Math.max(0, Math.floor((ev.date.getTime() - Date.now()) / 1000));
      const dd = Math.floor(rem / 86400); rem -= dd * 86400;
      const hh = Math.floor(rem / 3600); rem -= hh * 3600;
      const mm = Math.floor(rem / 60);
      const ss = rem - mm * 60;
      const pad = (n) => evDigits(String(n).padStart(2, '0'));
      unitEl('d').textContent = pad(dd);
      unitEl('h').textContent = pad(hh);
      unitEl('m').textContent = pad(mm);
      unitEl('s').textContent = pad(ss);
      labelEl('d').textContent = en ? 'Days' : 'দিন';
      labelEl('h').textContent = en ? 'Hours' : 'ঘণ্টা';
      labelEl('m').textContent = en ? 'Minutes' : 'মিনিট';
      labelEl('s').textContent = en ? 'Seconds' : 'সেকেন্ড';
    }

    window.__evHeroTick = tick;
    const lt = document.getElementById('langToggle');
    if (lt && !lt.dataset.evHeroBound) {
      lt.dataset.evHeroBound = '1';
      lt.addEventListener('click', () => { if (window.__evHeroTick) window.__evHeroTick(); });
    }
    tick();
    eventHeroTimer = setInterval(tick, 1000);
  }

  let eventCalState = null;
  function initEventCalendar() {
    const listBox = document.getElementById('eventListBox');
    const calBox = document.getElementById('eventCalendarBox');
    const viewListBtn = document.getElementById('eventViewListBtn');
    const viewCalBtn = document.getElementById('eventViewCalBtn');
    if (!listBox || !calBox || !viewListBtn || !viewCalBtn) return;

    const getEvents = () => window.chsEvents || [];
    const headerLabel = calBox.querySelector('.event-cal-month-label');
    const weekdayRow = calBox.querySelector('.event-cal-weekdays');
    const gridEl = calBox.querySelector('.event-cal-grid');
    const detailsEl = calBox.querySelector('.event-cal-details');
    const prevBtn = calBox.querySelector('.event-cal-prev');
    const nextBtn = calBox.querySelector('.event-cal-next');
    const todayBtn = calBox.querySelector('.event-cal-today-btn');

    function defaultMonth() {
      const evs = getEvents().slice().sort((a, b) => a.date - b.date);
      const t = evStartOfToday().getTime();
      const target = evs.find(e => e.date.getTime() >= t) || evs[evs.length - 1];
      const base = target ? target.date : new Date();
      return { y: base.getFullYear(), m: base.getMonth() };
    }
    if (!eventCalState) { const dm = defaultMonth(); eventCalState = { year: dm.y, month: dm.m }; }

    function renderDetails(list) {
      if (!list || !list.length) {
        detailsEl.innerHTML = '';
        detailsEl.classList.remove('has-content');
        return;
      }
      detailsEl.classList.add('has-content');
      detailsEl.innerHTML = list.map(e => (
        '<div class="event-cal-detail-card">' +
        '<div class="event-cal-detail-meta">📅 ' + escapeHtml(evDateLabel(e, true)) + ' · ' + escapeHtml(evCountdownText(evDiffDays(e.date))) + '</div>' +
        '<h4>' + escapeHtml(evIsEn() ? e.titleEn : e.titleBn) + '</h4>' +
        '<p>' + escapeHtml(evIsEn() ? e.descEn : e.descBn) + '</p></div>'
      )).join('');
    }

    function render(direction) {
      const viewYear = eventCalState.year;
      const viewMonth = eventCalState.month;
      const en = evIsEn();
      headerLabel.textContent = (en ? EV_MONTHS_EN[viewMonth] : EV_MONTHS_BN[viewMonth]) + ' ' + evDigits(viewYear);
      weekdayRow.innerHTML = (en ? EV_WEEKDAYS_SHORT_EN : EV_WEEKDAYS_SHORT_BN)
        .map(d => '<div class="event-cal-weekday">' + d + '</div>').join('');

      const today = evStartOfToday();
      const startOffset = new Date(viewYear, viewMonth, 1).getDay();
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

      const eventsByDay = {};
      getEvents().forEach(e => {
        if (e.y === viewYear && e.m - 1 === viewMonth) (eventsByDay[e.d] = eventsByDay[e.d] || []).push(e);
      });

      let cells = '';
      for (let i = startOffset - 1; i >= 0; i--) {
        cells += '<div class="event-cal-day other-month"><span class="event-cal-num">' + evDigits(daysInPrevMonth - i) + '</span></div>';
      }
      for (let d = 1; d <= daysInMonth; d++) {
        const hasEvent = !!eventsByDay[d];
        const isToday = viewYear === today.getFullYear() && viewMonth === today.getMonth() && d === today.getDate();
        cells += '<div class="event-cal-day' + (hasEvent ? ' has-event' : '') + (isToday ? ' is-today' : '') +
          '" data-day="' + d + '"><span class="event-cal-num">' + evDigits(d) + '</span></div>';
      }
      const trailing = (7 - ((startOffset + daysInMonth) % 7)) % 7;
      for (let i = 1; i <= trailing; i++) {
        cells += '<div class="event-cal-day other-month"><span class="event-cal-num">' + evDigits(i) + '</span></div>';
      }
      gridEl.innerHTML = cells;

      gridEl.classList.remove('anim-next', 'anim-prev');
      if (direction) { void gridEl.offsetWidth; gridEl.classList.add(direction > 0 ? 'anim-next' : 'anim-prev'); }

      const eventDays = Object.keys(eventsByDay).map(Number).sort((a, b) => a - b);
      gridEl.querySelectorAll('.event-cal-day.has-event').forEach(cell => {
        const day = parseInt(cell.getAttribute('data-day'), 10);
        cell.addEventListener('click', () => {
          gridEl.querySelectorAll('.event-cal-day').forEach(c => c.classList.remove('is-selected'));
          cell.classList.add('is-selected');
          renderDetails(eventsByDay[day] || []);
        });
      });

      if (eventDays.length) {
        const isCurrentMonth = viewYear === today.getFullYear() && viewMonth === today.getMonth();
        const pick = (isCurrentMonth ? eventDays.find(dd => dd >= today.getDate()) : undefined) || eventDays[0];
        const cellEl = gridEl.querySelector('.event-cal-day[data-day="' + pick + '"]');
        if (cellEl) cellEl.classList.add('is-selected');
        renderDetails(eventsByDay[pick]);
      } else {
        renderDetails([]);
      }
    }

    if (!calBox.dataset.evBound) {
      calBox.dataset.evBound = '1';
      prevBtn.addEventListener('click', () => {
        eventCalState.month--;
        if (eventCalState.month < 0) { eventCalState.month = 11; eventCalState.year--; }
        render(-1);
      });
      nextBtn.addEventListener('click', () => {
        eventCalState.month++;
        if (eventCalState.month > 11) { eventCalState.month = 0; eventCalState.year++; }
        render(1);
      });
      if (todayBtn) todayBtn.addEventListener('click', () => {
        const now = new Date();
        const dir = (now.getFullYear() * 12 + now.getMonth()) - (eventCalState.year * 12 + eventCalState.month);
        eventCalState = { year: now.getFullYear(), month: now.getMonth() };
        render(dir === 0 ? 0 : (dir > 0 ? 1 : -1));
      });
      viewListBtn.addEventListener('click', () => {
        viewListBtn.classList.add('active');
        viewCalBtn.classList.remove('active');
        listBox.style.display = '';
        calBox.style.display = 'none';
      });
      viewCalBtn.addEventListener('click', () => {
        viewCalBtn.classList.add('active');
        viewListBtn.classList.remove('active');
        calBox.style.display = '';
        listBox.style.display = 'none';
        render();
      });

      const langToggleBtn = document.getElementById('langToggle');
      if (langToggleBtn) langToggleBtn.addEventListener('click', () => { if (calBox.style.display !== 'none') render(); });
    }

    if (calBox.style.display !== 'none') render();
  }

  function initEmergencyBanner() {
    const banner = document.getElementById('emergencyBanner');
    const closeBtn = document.getElementById('emergencyBannerClose');
    if (!banner || !closeBtn) return;
    closeBtn.addEventListener('click', () => {
      banner.classList.remove('show');
      const msgId = banner.getAttribute('data-msg-id') || '';
      try { localStorage.setItem('chs_emergency_dismissed', msgId); } catch (e) {}
    });
  }

  function updateEmergencyBanner(notices) {
    const banner = document.getElementById('emergencyBanner');
    const textEl = document.getElementById('emergencyBannerText');
    if (!banner || !textEl) return;

    const emergency = Array.isArray(notices)
      ? notices.find((n) => n && (n.isEmergency === true || n.isEmergency === 'TRUE' || n.isEmergency === 'true'))
      : null;

    if (!emergency) {
      banner.classList.remove('show');
      return;
    }

    const msgId = String(emergency.id || '');
    banner.setAttribute('data-msg-id', msgId);
    textEl.textContent = emergency.titleBn || '';
    textEl.setAttribute('data-en', emergency.titleEn || emergency.titleBn || '');

    let dismissedId = '';
    try { dismissedId = localStorage.getItem('chs_emergency_dismissed') || ''; } catch (e) {}

    if (dismissedId !== msgId) {
      banner.classList.add('show');
    } else {
      banner.classList.remove('show');
    }

    if (typeof currentSiteLang !== 'undefined' && currentSiteLang === 'en') {
      textEl.textContent = textEl.getAttribute('data-en') || textEl.textContent;
    }
  }

  (function initSiteAdminPanel() {
    const toggleBtn = document.getElementById('siteAdminToggleBtn');
    const panel = document.getElementById('siteAdminPanel');
    const loginBox = document.getElementById('siteAdminLoginBox');
    const linksBox = document.getElementById('siteAdminLinksBox');
    const passInput = document.getElementById('siteAdminPasswordInput');
    const codeInput = document.getElementById('siteAdminCodeInput');
    const loginBtn = document.getElementById('siteAdminLoginBtn');
    const msgEl = document.getElementById('siteAdminLoginMsg');
    if (!toggleBtn || !panel) return;

    const loginWrap = document.getElementById('siteCandleLogin');
    const candle = document.getElementById('siteCandleAssembly');
    const matchstick = document.getElementById('siteMatchstick');
    const instructionTag = document.getElementById('siteInstructionTag');
    const irisLeft = document.getElementById('siteIrisLeft');
    const irisRight = document.getElementById('siteIrisRight');
    let siteCandleLit = false;
    let siteCandleBusy = false;

    document.addEventListener('mousemove', (e) => {
      if (!candle || panel.style.display === 'none' || candle.classList.contains('site-angry')) return;
      const eyes = loginWrap.querySelectorAll('.site-eye-socket');
      eyes.forEach(eye => {
        const rect = eye.getBoundingClientRect();
        const eyeX = rect.left + rect.width / 2;
        const eyeY = rect.top + rect.height / 2;
        const angle = Math.atan2(e.clientY - eyeY, e.clientX - eyeX);
        const distance = Math.min(1.6, Math.hypot(e.clientX - eyeX, e.clientY - eyeY) / 30);
        const ix = Math.cos(angle) * distance, iy = Math.sin(angle) * distance;
        if (irisLeft) irisLeft.style.transform = `translate(${ix}px, ${iy}px)`;
        if (irisRight) irisRight.style.transform = `translate(${ix}px, ${iy}px)`;
      });
    });

    const SiteAudioCtx = window.AudioContext || window.webkitAudioContext;
    let siteAudioCtx = null;
    function getSiteAudioContext() {
      if (!siteAudioCtx && SiteAudioCtx) { try { siteAudioCtx = new SiteAudioCtx(); } catch (e) { siteAudioCtx = null; } }
      if (siteAudioCtx && siteAudioCtx.state === 'suspended') siteAudioCtx.resume();
      return siteAudioCtx;
    }
    function playSiteMatchStrike() {
      const ctx = getSiteAudioContext(); if (!ctx) return;
      try {
        const bufferSize = ctx.sampleRate * 0.35;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = ctx.createBufferSource(); noise.buffer = buffer;
        const filter = ctx.createBiquadFilter(); filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1200, ctx.currentTime);
        filter.Q.setValueAtTime(3, ctx.currentTime);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.35, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        noise.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
        noise.start();
      } catch (e) {}
    }
    function playSiteBlowOut() {
      const ctx = getSiteAudioContext(); if (!ctx) return;
      try {
        const bufferSize = ctx.sampleRate * 0.4;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = ctx.createBufferSource(); noise.buffer = buffer;
        const filter = ctx.createBiquadFilter(); filter.type = 'lowpass';
        filter.frequency.setValueAtTime(380, ctx.currentTime);
        filter.frequency.linearRampToValueAtTime(90, ctx.currentTime + 0.35);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.28, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.38);
        noise.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
        noise.start(ctx.currentTime);
      } catch (e) {}
    }
    let _sirenNodes = null;
    function playSiteAngrySound() {
      if (typeof _sirenNodes !== 'undefined' && _sirenNodes) return;
      const ctx = getSiteAudioContext(); if (!ctx) return;
      try {
        const osc = ctx.createOscillator(); const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain(); const gain = ctx.createGain();
        osc.type = 'square'; osc.frequency.value = 850;
        lfo.type = 'triangle'; lfo.frequency.value = 0.9; lfoGain.gain.value = 350;
        lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.1);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(); lfo.start();
        _sirenNodes = { ctx, osc, lfo, gain };
      } catch (e) { _sirenNodes = null; }
    }
    function stopSiren() {
      if (!_sirenNodes) return;
      const n = _sirenNodes; _sirenNodes = null;
      try {
        const t = n.ctx.currentTime;
        n.gain.gain.cancelScheduledValues(t);
        n.gain.gain.setValueAtTime(n.gain.gain.value, t);
        n.gain.gain.linearRampToValueAtTime(0.0001, t + 0.08);
        n.osc.stop(t + 0.1); n.lfo.stop(t + 0.1);
      } catch (e) {}
    }
    function speakThankYou() {
      try {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance('Thank you');
        u.lang = 'en-US'; u.rate = 0.95; u.volume = 1;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }
    window.addEventListener('pagehide', stopSiren);
    window.addEventListener('beforeunload', stopSiren);

    function resetCandleVisual() {
      stopSiren();
      if (!candle) return;
      siteCandleLit = false;
      candle.classList.remove('site-lit', 'site-angry', 'site-happy', 'site-extinguish-smoke');
      if (loginWrap) loginWrap.classList.remove('site-lit', 'site-angry');
      instructionTag.textContent = 'স্পর্শ করে আলো জ্বালান';
      instructionTag.className = 'site-instruction-tag';
      loginBox.style.display = '';
      linksBox.style.display = 'none';
      passInput.value = '';
      if (codeInput) codeInput.value = '';
      msgEl.textContent = '';
    }

    toggleBtn.addEventListener('click', () => {
      const isHidden = panel.style.display === 'none' || !panel.style.display;
      panel.style.display = isHidden ? 'block' : 'none';
      if (!isHidden) resetCandleVisual();
    });

    if (candle) {
      candle.addEventListener('click', () => {
        if (siteCandleBusy) return;
        if (!siteCandleLit) {
          siteCandleBusy = true;
          matchstick.classList.add('site-strike');
          playSiteMatchStrike();
          setTimeout(() => {
            siteCandleLit = true;
            candle.classList.add('site-lit');
            if (loginWrap) loginWrap.classList.add('site-lit');
            instructionTag.textContent = 'নেভাতে স্পর্শ করুন';
            instructionTag.className = 'site-instruction-tag';
            siteCandleBusy = false;
            if (passInput) passInput.focus();
          }, 380);
        } else {
          siteCandleBusy = true;
          playSiteBlowOut();
          stopSiren();
          candle.classList.remove('site-lit', 'site-angry', 'site-happy');
          if (loginWrap) loginWrap.classList.remove('site-lit', 'site-angry');
          candle.classList.remove('site-extinguish-smoke');
          void candle.offsetWidth;
          candle.classList.add('site-extinguish-smoke');
          instructionTag.textContent = 'নিভে গেছে...';
          instructionTag.className = 'site-instruction-tag';
          setTimeout(() => {
            siteCandleLit = false;
            candle.classList.remove('site-extinguish-smoke');
            instructionTag.textContent = 'স্পর্শ করে আলো জ্বালান';
            siteCandleBusy = false;
          }, 900);
        }
      });
    }

    async function tryLogin() {
      const password = passInput.value.trim();
      const code = codeInput ? codeInput.value.trim() : '';
      if (!password) return;
      loginBtn.disabled = true;
      loginBtn.textContent = 'যাচাই হচ্ছে...';
      msgEl.textContent = '';
      try {
        const res = await fetch('/api/verify-admin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password, code }),
        });
        const data = await res.json();
        if (data && data.ok) {
          stopSiren(); speakThankYou();
          loginBox.style.display = 'none';
          linksBox.style.display = 'flex';
          if (candle) {
            candle.classList.remove('site-angry');
            if (loginWrap) loginWrap.classList.remove('site-angry');
            candle.classList.add('site-happy');
          }
          instructionTag.textContent = 'ধন্যবাদ! সফলভাবে প্রবেশ করেছেন।';
          instructionTag.className = 'site-instruction-tag site-success-text';
        } else {
          if (candle) {
            candle.classList.remove('site-happy');
            candle.classList.add('site-angry');
            if (loginWrap) loginWrap.classList.add('site-angry');
          }
          playSiteAngrySound();
          if (data && data.reason === 'code') {
            msgEl.textContent = 'কোডটা ভুল বা মেয়াদোত্তীর্ণ, আবার চেষ্টা করুন।';
            msgEl.style.color = '#ff8080';
            instructionTag.textContent = 'ভুল কোড! মোমবাতি ক্ষিপ্ত হয়েছে!';
          } else {
            msgEl.textContent = 'ভুল পাসওয়ার্ড।';
            msgEl.style.color = '#ff8080';
            instructionTag.textContent = 'ভুল পাসওয়ার্ড! মোমবাতি ক্ষিপ্ত হয়েছে!';
          }
          instructionTag.className = 'site-instruction-tag site-error-text';
        }
      } catch (e) {
        if (candle) {
          candle.classList.remove('site-happy');
          candle.classList.add('site-angry');
          if (loginWrap) loginWrap.classList.add('site-angry');
        }
        playSiteAngrySound();
        msgEl.textContent = 'সমস্যা হয়েছে, আবার চেষ্টা করুন।';
        msgEl.style.color = '#ff8080';
        instructionTag.textContent = 'সংযোগ ব্যর্থ! আবার চেষ্টা করুন।';
        instructionTag.className = 'site-instruction-tag site-error-text';
      }
      loginBtn.disabled = false;
      loginBtn.textContent = 'প্রবেশ করুন';
    }

    if (loginBtn) loginBtn.addEventListener('click', tryLogin);
    if (passInput) passInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryLogin(); });
    if (codeInput) codeInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') tryLogin(); });
  })();

  function loadAllLiveDataFromServer() {
    loadNoticesFromServer();
    loadMessagesFromServer();
    loadFeePaymentFromServer();
    loadRoutineFromServer();
    loadTeachersFromServer();
    loadGalleryFromServer();
    loadHolidaysFromServer();
    loadDownloadsFromServer();
    loadBoardResultsFromServer();
    loadStudentCountFromServer();
    loadTalentsFromServer();
    loadEventsFromServer();
    loadAboutFromServer();
    loadAlumniFromServer();
    loadContactFromServer();
    loadMediaLinksFromServer();
    chsRgInit();
    loadBannerFromServer();
  }

  window.addEventListener('online', () => {
    loadAllLiveDataFromServer();
  });

  window.addEventListener('DOMContentLoaded', () => {

    try {
      addNotifyRowIfNeeded();
    } catch (e) {}

    loadVisitorCounter();
    initComplaintForm();
    initContactMsgForm();
    initCategorySearch();
    initLightboxExtras();
    initEmergencyBanner();
    initNoticeBadge();
    initSchoolPoll();
    initFaqChat();
    loadAllLiveDataFromServer();
    openResultFromUrl();

    const noticeAccordionBtn = document.querySelector('#cat8 .accordion-btn');
    if (noticeAccordionBtn) {
      if (noticeAccordionBtn.classList.contains('active')) {
        initNotifyPreferences();
      } else {
        noticeAccordionBtn.addEventListener('click', initNotifyPreferences, { once: true });
      }
    } else {
      initNotifyPreferences();
    }
  });

  let chsLastSync = null;
  function chsBn(n) { return String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[d]); }

  function chsRenderOfflineStatus(st) {
    const box = document.getElementById('chsOfflineBox');
    const txt = document.getElementById('chsOfflineText');
    const btn = document.getElementById('chsOfflineBtn');
    if (!box || !txt || !btn || !st) return;
    chsLastSync = st;
    const en = (typeof currentSiteLang !== 'undefined' && currentSiteLang === 'en');
    const num = (n) => (en ? String(n) : chsBn(n));
    let when = '';
    if (st.finishedAt) {
      try { when = new Date(st.finishedAt).toLocaleString(en ? 'en-GB' : 'bn-BD', { dateStyle: 'medium', timeStyle: 'short' }); } catch (e) {}
    }
    let msg = '';
    let btnLabel = '';
    if (st.state === 'running') {
      msg = en ? `Saving everything for offline… ${num(st.done)}/${num(st.total)}`
               : `অফলাইনের জন্য সব ডেটা সেভ হচ্ছে… ${num(st.done)}/${num(st.total)}`;
    } else if (st.state === 'done') {
      msg = en ? `✅ All data is saved for offline use${when ? ' — last updated: ' + when : ''}`
               : `✅ সব ডেটা অফলাইনের জন্য সেভ আছে${when ? ' — সর্বশেষ: ' + when : ''}`;
      if (!st.audioDone) msg += en ? ' (songs not saved yet — saved automatically on Wi-Fi)' : ' (গান বাদে — গান Wi-Fi পেলে অটো সেভ হবে)';
      btnLabel = st.audioDone ? (en ? 'Update now' : 'এখনই আপডেট করুন') : (en ? 'Save songs too' : 'গানসহ সব সেভ করুন');
    } else {
      msg = en ? '⚠️ Some data could not be saved — it will retry automatically when the internet is back'
               : '⚠️ কিছু ডেটা সেভ হয়নি — ইন্টারনেট এলে নিজে থেকেই আবার চেষ্টা করবে';
      btnLabel = en ? 'Try again' : 'আবার চেষ্টা করুন';
    }
    txt.textContent = msg;
    btn.textContent = btnLabel;
    btn.style.display = btnLabel ? '' : 'none';
    btn.disabled = st.state === 'running';

    box.hidden = true;
  }

  async function chsReadSyncStatus() {
    try {
      const c = await caches.open('chs-api-cache-v1');
      const r = await c.match('/__chs_sync_status__');
      return r ? await r.json() : null;
    } catch (e) { return null; }
  }

  function chsRequestSync(reason, force, audio) {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.ready.then((reg) => {
      const sw = reg.active || navigator.serviceWorker.controller;
      if (sw) sw.postMessage({ type: 'CHS_SYNC_NOW', reason: reason, force: !!force, audio: !!audio });
    }).catch(() => {});
  }

  async function chsSetupOfflineSync() {

    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    let reg;
    try { reg = await navigator.serviceWorker.ready; } catch (e) { return; }

    const st = await chsReadSyncStatus();
    if (st) chsRenderOfflineStatus(st);

    const registerBgSync = async () => {
      try { if ('sync' in reg) await reg.sync.register('chs-full-sync'); } catch (e) {}
    };
    if (!navigator.onLine || !st || st.state !== 'done') registerBgSync();

    try {
      if ('periodicSync' in reg && navigator.permissions) {
        const p = await navigator.permissions.query({ name: 'periodic-background-sync' });
        if (p.state === 'granted') await reg.periodicSync.register('chs-periodic-sync', { minInterval: 6 * 60 * 60 * 1000 });
      }
    } catch (e) {}

    window.addEventListener('offline', registerBgSync);
    window.addEventListener('online', () => chsRequestSync('online', true));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && navigator.onLine) chsRequestSync('visible', false);
    });
    navigator.serviceWorker.addEventListener('message', (e) => {
      if (e.data && e.data.type === 'CHS_SYNC') chsRenderOfflineStatus(e.data);
    });
    document.addEventListener('click', (e) => {
      if (e.target.closest && e.target.closest('#langToggle')) {
        setTimeout(() => { if (chsLastSync) chsRenderOfflineStatus(chsLastSync); }, 0);
      }
    });
    const btn = document.getElementById('chsOfflineBtn');
    if (btn) btn.addEventListener('click', () => chsRequestSync('button', true, true));

    chsRequestSync('page', false);
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('#downloadsDynamicBox a[href]');
    if (!a) return;
    e.preventDefault();
    const href = a.href;
    (async () => {
      let saved = null;
      try { saved = await caches.match(href); } catch (err) {}
      if (!saved) {
        if (!navigator.onLine) {
          const en = (typeof currentSiteLang !== 'undefined' && currentSiteLang === 'en');
          alert(en ? 'This file is not saved on your device yet. Please connect to the internet once.'
                   : 'এই ফাইলটি এখনো ডিভাইসে সেভ হয়নি। একবার ইন্টারনেট চালু করুন।');
        } else {
          window.open(href, '_blank', 'noopener');
        }
        return;
      }
      try {
        const blob = await saved.blob();
        const box = a.closest('div');
        let name = ((box && box.querySelector('span') && box.querySelector('span').textContent) || 'file').trim();
        const ext = /pdf/i.test(blob.type) ? '.pdf' : /jpeg/i.test(blob.type) ? '.jpg' : /png/i.test(blob.type) ? '.png'
          : /wordprocessingml/i.test(blob.type) ? '.docx' : /msword/i.test(blob.type) ? '.doc' : '';
        if (ext && !name.toLowerCase().endsWith(ext)) name += ext;
        const obj = URL.createObjectURL(blob);
        const tmp = document.createElement('a');
        tmp.href = obj; tmp.download = name;
        document.body.appendChild(tmp); tmp.click(); tmp.remove();
        setTimeout(() => URL.revokeObjectURL(obj), 60000);
      } catch (err) {
        window.open(href, '_blank', 'noopener');
      }
    })();
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').then(() => {
        chsSetupOfflineSync();

        if ('Notification' in window && Notification.permission === 'granted') {
          subscribeUserToPush();
        }
      }).catch(() => {

      });
    });
  }

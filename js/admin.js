const ADMIN_KEY_STORAGE = 'chs_admin_key';

  function getAdminKey() {
    try { return sessionStorage.getItem(ADMIN_KEY_STORAGE) || ''; } catch (e) { return ''; }
  }
  function setAdminKey(key) {
    try { sessionStorage.setItem(ADMIN_KEY_STORAGE, key); } catch (e) {}
  }
  function clearAdminKey() {
    try { sessionStorage.removeItem(ADMIN_KEY_STORAGE); } catch (e) {}
  }

  (function () {
    var T = 15 * 60 * 1000, timer;
    function out() {
      var k = getAdminKey();
      if (!k) return;
      try { fetch('/api/admin-logout', { method: 'POST', headers: { 'x-admin-key': k }, keepalive: true }).catch(function () {}); } catch (e) {}
      clearAdminKey();
      location.reload();
    }
    function reset() { clearTimeout(timer); timer = setTimeout(out, T); }
    ['click', 'keydown', 'touchstart', 'mousemove', 'scroll'].forEach(function (ev) { window.addEventListener(ev, reset, { passive: true }); });
    reset();
  })();

  function showMsg(el, text, ok) {
    el.textContent = text;
    el.className = 'msg show ' + (ok ? 'ok' : 'err');
  }
  function hideMsg(el) {
    el.className = 'msg';
  }

  const loginCard = document.getElementById('loginCard');
  const panelArea = document.getElementById('panelArea');
  const loginBtn = document.getElementById('loginBtn');
  const pwInput = document.getElementById('pwInput');
  const codeInput = document.getElementById('codeInput');
  const loginMsg = document.getElementById('loginMsg');

  const candle = document.getElementById('candleInteractive');
  const matchstick = document.getElementById('matchstick');
  const instructionTag = document.getElementById('instructionTag');
  const irisLeft = document.getElementById('irisLeft');
  const irisRight = document.getElementById('irisRight');
  let candleIsLit = false;
  let candleBusy = false;

  document.addEventListener('mousemove', (e) => {
    if (!candle || candle.classList.contains('is-angry')) return;
    const eyes = document.querySelectorAll('.eye-socket');
    eyes.forEach(eye => {
      const rect = eye.getBoundingClientRect();
      const eyeX = rect.left + rect.width / 2;
      const eyeY = rect.top + rect.height / 2;
      const angle = Math.atan2(e.clientY - eyeY, e.clientX - eyeX);
      const distance = Math.min(3, Math.hypot(e.clientX - eyeX, e.clientY - eyeY) / 25);
      const irisX = Math.cos(angle) * distance;
      const irisY = Math.sin(angle) * distance;
      if (irisLeft) irisLeft.style.transform = `translate(${irisX}px, ${irisY}px)`;
      if (irisRight) irisRight.style.transform = `translate(${irisX}px, ${irisY}px)`;
    });
  });

  const CandleAudioCtx = window.AudioContext || window.webkitAudioContext;
  let candleAudioCtx = null;
  function getCandleAudioContext() {
    if (!candleAudioCtx && CandleAudioCtx) {
      try { candleAudioCtx = new CandleAudioCtx(); } catch (e) { candleAudioCtx = null; }
    }
    if (candleAudioCtx && candleAudioCtx.state === 'suspended') candleAudioCtx.resume();
    return candleAudioCtx;
  }
  function playMatchStrikeSound() {
    const ctx = getCandleAudioContext(); if (!ctx) return;
    try {
      const bufferSize = ctx.sampleRate * 0.4;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource(); noise.buffer = buffer;
      const filter = ctx.createBiquadFilter(); filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, ctx.currentTime);
      filter.Q.setValueAtTime(3, ctx.currentTime);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      noise.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      noise.start();
    } catch (e) {}
  }
  function playBlowOutSound() {
    const ctx = getCandleAudioContext(); if (!ctx) return;
    try {
      const bufferSize = ctx.sampleRate * 0.5;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource(); noise.buffer = buffer;
      const filter = ctx.createBiquadFilter(); filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, ctx.currentTime);
      filter.frequency.linearRampToValueAtTime(100, ctx.currentTime + 0.4);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
      noise.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      noise.start(ctx.currentTime);
    } catch (e) {}
  }
  let _sirenNodes = null;
  function playTerrifyingAngrySound() {
    if (typeof _sirenNodes !== 'undefined' && _sirenNodes) return;
    const ctx = getCandleAudioContext(); if (!ctx) return;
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

  function clearCandleBodyClasses() {
    document.body.classList.remove('is-lit', 'is-angry');
  }

  if (candle) {
    candle.addEventListener('click', () => {
      if (candleBusy) return;

      if (!candleIsLit) {

        candleBusy = true;
        matchstick.classList.add('strike');
        playMatchStrikeSound();
        setTimeout(() => {
          candleIsLit = true;
          candle.classList.add('is-lit');
          document.body.classList.add('is-lit');
          instructionTag.textContent = 'নেভাতে স্পর্শ করুন';
          instructionTag.className = 'instruction-tag';
          candleBusy = false;
        }, 400);
      } else {

        candleBusy = true;
        playBlowOutSound();
        stopSiren();
        candle.classList.remove('is-lit', 'is-angry', 'is-happy');
        clearCandleBodyClasses();
        candle.classList.remove('extinguish-smoke');
        void candle.offsetWidth;
        candle.classList.add('extinguish-smoke');
        instructionTag.textContent = 'বের হয়ে যাচ্ছে...';
        instructionTag.className = 'instruction-tag';
        setTimeout(() => { window.location.href = 'school.html'; }, 1200);
      }
    });
  }

  function showPanel() {
    clearCandleBodyClasses();
    loginCard.style.display = 'none';
    panelArea.style.display = 'block';
    document.getElementById('fDate').value = new Date().toISOString().slice(0, 10);
    loadNoticesList();
    loadBloodAlertHistory();
    loadComplaintsList();
  }

  async function tryEnter(key, code) {
    try {
      const res = await fetch('/api/verify-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: key, code: code }),
      });
      const data = await res.json();
      return { ok: !!(data && data.ok), reason: data && data.reason, token: data && data.token };
    } catch (e) {
      return { ok: false, reason: 'network' };
    }
  }

  loginBtn.addEventListener('click', async () => {
    const key = pwInput.value.trim();
    const code = codeInput.value.trim();
    if (!key) { showMsg(loginMsg, 'পাসওয়ার্ড লিখুন', false); return; }
    loginBtn.disabled = true;
    loginBtn.innerHTML = '<span class="spinner"></span>যাচাই হচ্ছে...';
    const result = await tryEnter(key, code);
    loginBtn.disabled = false;
    loginBtn.textContent = 'প্রবেশ করুন';
    if (result.ok) {
      stopSiren(); speakThankYou();

      setAdminKey(result.token || key);
      hideMsg(loginMsg);
      if (candle) {
        candle.classList.remove('is-angry');
        candle.classList.add('is-happy');
      }
      instructionTag.textContent = 'ধন্যবাদ! সফলভাবে লগইন হয়েছে।';
      instructionTag.className = 'instruction-tag success-text';
      setTimeout(showPanel, 900);
    } else {
      if (candle) {
        candle.classList.remove('is-happy');
        candle.classList.add('is-angry');
        document.body.classList.add('is-angry');
      }
      playTerrifyingAngrySound();
      if (result.reason === 'code') {
        showMsg(loginMsg, 'Authentication code ভুল, আবার চেষ্টা করুন', false);
        instructionTag.textContent = 'ভুল কোড! মোমবাতি ক্ষিপ্ত হয়েছে!';
      } else if (result.reason === 'network') {
        showMsg(loginMsg, 'সার্ভারে সংযোগ করা যায়নি, আবার চেষ্টা করুন', false);
        instructionTag.textContent = 'সংযোগ ব্যর্থ! আবার চেষ্টা করুন।';
      } else {
        showMsg(loginMsg, result.reason === 'locked' ? 'অনেকবার ভুল হয়েছে, কিছুক্ষণ পরে চেষ্টা করুন' : 'পাসওয়ার্ড বা কোড ভুল', false);
        instructionTag.textContent = 'ভুল তথ্য! মোমবাতি ক্ষিপ্ত হয়েছে!';
      }
      instructionTag.className = 'instruction-tag error-text';
    }
  });

  pwInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') codeInput.focus();
  });
  codeInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loginBtn.click();
  });

  (function initAuth() {
    const key = getAdminKey();
    if (key) {
      showPanel();
    }
  })();

  const publishBtn = document.getElementById('publishBtn');
  const publishMsg = document.getElementById('publishMsg');

  publishBtn.addEventListener('click', async () => {
    const titleBn = document.getElementById('fTitleBn').value.trim();
    const descBn = document.getElementById('fDescBn').value.trim();
    const titleEn = document.getElementById('fTitleEn').value.trim();
    const descEn = document.getElementById('fDescEn').value.trim();
    const dateISO = document.getElementById('fDate').value;
    const isEmergency = document.getElementById('fIsEmergency').checked;

    if (!titleBn || !descBn) {
      showMsg(publishMsg, 'শিরোনাম ও বিবরণ (বাংলা) আবশ্যক', false);
      return;
    }

    publishBtn.disabled = true;
    publishBtn.innerHTML = '<span class="spinner"></span>প্রকাশ হচ্ছে...';

    try {
      const res = await fetch('/api/notices-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': getAdminKey() },
        body: JSON.stringify({ titleBn, descBn, titleEn, descEn, dateISO, isEmergency }),
      });

      if (res.status === 401) {
        clearAdminKey();
        showMsg(publishMsg, 'সেশনের মেয়াদ শেষ — আবার লগইন করুন', false);
        panelArea.style.display = 'none';
        loginCard.style.display = 'block';
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        showMsg(publishMsg, data.error || 'প্রকাশ করা যায়নি', false);
        return;
      }

      const pushNote = data.pushSent === false
        ? ' (নোটিশ সেভ হয়েছে, তবে নোটিফিকেশন পাঠাতে সমস্যা হয়েছে)'
        : ' এবং নোটিফিকেশন পাঠানো হয়েছে।';
      showMsg(publishMsg, 'নোটিশ প্রকাশিত হয়েছে' + pushNote, data.pushSent !== false);

      document.getElementById('fTitleBn').value = '';
      document.getElementById('fTitleEn').value = '';
      document.getElementById('fDescBn').value = '';
      document.getElementById('fDescEn').value = '';
      document.getElementById('fDate').value = new Date().toISOString().slice(0, 10);
      document.getElementById('fIsEmergency').checked = false;

      loadNoticesList();
    } catch (e) {
      showMsg(publishMsg, 'সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন', false);
    } finally {
      publishBtn.disabled = false;
      publishBtn.textContent = 'প্রকাশ করুন ও নোটিফিকেশন পাঠান';
    }
  });

  function escapeHtml(str) {
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/`/g, '&#96;');
  }

  async function loadNoticesList() {
    const box = document.getElementById('noticesList');
    box.innerHTML = '<p class="empty-hint">লোড হচ্ছে...</p>';
    try {
      const res = await fetch('/api/notices-list');
      const notices = await res.json();
      if (!Array.isArray(notices) || notices.length === 0) {
        box.innerHTML = '<p class="empty-hint">এখনো কোনো নোটিশ প্রকাশ করা হয়নি</p>';
        return;
      }
      box.innerHTML = '';
      notices.forEach((n) => {
        const row = document.createElement('div');
        row.className = 'notice-row';
        row.innerHTML = `
          <div class="n-date">${escapeHtml(n.dateISO || '')}</div>
          <div style="flex:1;">
            <p class="n-title">${n.isEmergency ? '🚨 ' : ''}${escapeHtml(n.titleBn)}</p>
            <p class="n-desc">${escapeHtml(n.descBn)}</p>
          </div>
          <div class="n-actions"><button class="n-del">মুছুন</button></div>
        `;
        row.querySelector('.n-del').addEventListener('click', () => deleteNotice(n.id));
        box.appendChild(row);
      });
    } catch (e) {
      box.innerHTML = '<p class="empty-hint">নোটিশ লোড করা যায়নি</p>';
    }
  }

  async function deleteNotice(id) {
    if (!confirm('এই নোটিশটি মুছে ফেলতে চান?')) return;
    try {
      const res = await fetch('/api/notices-admin?id=' + encodeURIComponent(id), {
        method: 'DELETE',
        headers: { 'x-admin-key': getAdminKey() },
      });
      if (res.status === 401) {
        clearAdminKey();
        alert('সেশনের মেয়াদ শেষ, আবার লগইন করুন');
        location.reload();
        return;
      }
      loadNoticesList();
    } catch (e) {
      alert('মুছতে সমস্যা হয়েছে');
    }
  }

  const bloodAlertBtn = document.getElementById('bloodAlertBtn');
  const bloodAlertMsg = document.getElementById('bloodAlertMsg');

  bloodAlertBtn.addEventListener('click', async () => {
    const bloodGroup = document.getElementById('bGroup').value.trim();
    const location = document.getElementById('bLocation').value.trim();
    const contact = document.getElementById('bContact').value.trim();
    const note = document.getElementById('bNote').value.trim();

    if (!bloodGroup || !contact) {
      showMsg(bloodAlertMsg, 'রক্তের গ্রুপ ও যোগাযোগ নম্বর আবশ্যক', false);
      return;
    }
    if (!confirm('আপনি কি নিশ্চিত? এখনই সবার ফোনে জরুরি রক্তদান নোটিফিকেশন চলে যাবে।')) return;

    bloodAlertBtn.disabled = true;
    bloodAlertBtn.innerHTML = '<span class="spinner"></span>পাঠানো হচ্ছে...';

    try {
      const res = await fetch('/api/blood-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': getAdminKey() },
        body: JSON.stringify({ bloodGroup, location, contact, note }),
      });
      if (res.status === 401) {
        clearAdminKey();
        showMsg(bloodAlertMsg, 'সেশনের মেয়াদ শেষ — আবার লগইন করুন', false);
        panelArea.style.display = 'none';
        loginCard.style.display = 'block';
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        showMsg(bloodAlertMsg, data.error || 'পাঠানো যায়নি', false);
        return;
      }
      showMsg(bloodAlertMsg, 'অ্যালার্ট পাঠানো হয়েছে — ' + (data.sent || 0) + ' জনের ফোনে পৌঁছেছে', true);
      document.getElementById('bGroup').value = '';
      document.getElementById('bLocation').value = '';
      document.getElementById('bContact').value = '';
      document.getElementById('bNote').value = '';
      loadBloodAlertHistory();
    } catch (e) {
      showMsg(bloodAlertMsg, 'সার্ভারে সমস্যা হয়েছে, আবার চেষ্টা করুন', false);
    } finally {
      bloodAlertBtn.disabled = false;
      bloodAlertBtn.textContent = '🩸 এখনই অ্যালার্ট পাঠান';
    }
  });

  async function loadBloodAlertHistory() {
    const box = document.getElementById('bloodAlertHistory');
    try {
      const res = await fetch('/api/blood-alert', {
        headers: { 'x-admin-key': getAdminKey() },
      });
      if (!res.ok) { box.innerHTML = ''; return; }
      const alerts = await res.json();
      if (!Array.isArray(alerts) || alerts.length === 0) { box.innerHTML = ''; return; }
      box.innerHTML = '<p style="font-size:0.8rem; color:var(--text-muted); margin-bottom:6px;">আগের অ্যালার্টসমূহ:</p>' +
        alerts.slice(0, 8).map((a) => {
          const d = new Date(a.createdAt || 0);
          const dateStr = isNaN(d.getTime()) ? '' : d.toLocaleDateString('bn-BD') + ' ' + d.toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' });
          return '<div class="blood-history-item" style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px;">' +
            '<div><b>' + escapeHtml(a.bloodGroup) + '</b>' +
            (a.location ? ' — ' + escapeHtml(a.location) : '') +
            ' — ' + escapeHtml(a.contact) +
            ' (' + (a.sent || 0) + ' জনকে পাঠানো হয়েছে, ' + dateStr + ')</div>' +
            '<button class="n-del" data-alert-id="' + escapeHtml(a.id) + '" style="flex-shrink:0;">মুছুন</button>' +
            '</div>';
        }).join('');
      box.querySelectorAll('.n-del').forEach((btn) => {
        btn.addEventListener('click', () => deleteBloodAlert(btn.getAttribute('data-alert-id')));
      });
    } catch (e) {
      box.innerHTML = '';
    }
  }

  async function deleteBloodAlert(id) {
    if (!confirm('এই অ্যালার্ট এন্ট্রিটা ইতিহাস থেকে মুছে ফেলতে চান? (আগে যাদের ফোনে পাঠানো হয়েছে সেটা ফেরানো যাবে না, শুধু এই তালিকা থেকে মুছে যাবে)')) return;
    try {
      const res = await fetch('/api/blood-alert?id=' + encodeURIComponent(id), {
        method: 'DELETE',
        headers: { 'x-admin-key': getAdminKey() },
      });
      if (res.status === 401) {
        clearAdminKey();
        alert('সেশনের মেয়াদ শেষ, আবার লগইন করুন');
        location.reload();
        return;
      }
      loadBloodAlertHistory();
    } catch (e) {
      alert('মুছতে সমস্যা হয়েছে');
    }
  }

  const STATUS_LABELS = { new: 'নতুন', seen: 'দেখা হয়েছে', resolved: 'সমাধান হয়েছে' };

  async function loadComplaintsList() {
    const box = document.getElementById('complaintsList');
    box.innerHTML = '<p class="empty-hint">লোড হচ্ছে...</p>';
    try {
      const res = await fetch('/api/complaints-admin', {
        headers: { 'x-admin-key': getAdminKey() },
      });
      if (res.status === 401) {
        box.innerHTML = '<p class="empty-hint">লগইন লাগবে</p>';
        return;
      }
      const complaints = await res.json();
      if (!Array.isArray(complaints) || complaints.length === 0) {
        box.innerHTML = '<p class="empty-hint">এখনো কোনো অভিযোগ জমা পড়েনি</p>';
        return;
      }
      box.innerHTML = '';
      complaints.forEach((c) => {
        const d = new Date(c.createdAt || 0);
        const dateStr = isNaN(d.getTime()) ? '' : d.toLocaleDateString('bn-BD');
        const row = document.createElement('div');
        row.className = 'complaint-row';
        row.innerHTML = `
          <div class="c-top">
            <span class="c-meta">${escapeHtml(c.name)} • ${escapeHtml(c.cls)} • ${escapeHtml(c.category)} • ${dateStr}</span>
            <span class="status-badge status-${escapeHtml(c.status)}">${escapeHtml(STATUS_LABELS[c.status] || c.status)}</span>
          </div>
          <p class="c-details">${escapeHtml(c.details)}</p>
          <div class="c-actions">
            ${c.status !== 'seen' ? '<button class="c-seen">দেখা হয়েছে চিহ্নিত করুন</button>' : ''}
            ${c.status !== 'resolved' ? '<button class="c-resolved">সমাধান হয়েছে চিহ্নিত করুন</button>' : ''}
            <button class="n-del">মুছুন</button>
          </div>
        `;
        const seenBtn = row.querySelector('.c-seen');
        if (seenBtn) seenBtn.addEventListener('click', () => updateComplaintStatus(c.id, 'seen'));
        const resolvedBtn = row.querySelector('.c-resolved');
        if (resolvedBtn) resolvedBtn.addEventListener('click', () => updateComplaintStatus(c.id, 'resolved'));
        row.querySelector('.n-del').addEventListener('click', () => deleteComplaint(c.id));
        box.appendChild(row);
      });
    } catch (e) {
      box.innerHTML = '<p class="empty-hint">অভিযোগ লোড করা যায়নি</p>';
    }
  }

  async function updateComplaintStatus(id, status) {
    try {
      const res = await fetch('/api/complaints-admin', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-admin-key': getAdminKey() },
        body: JSON.stringify({ id, status }),
      });
      if (res.status === 401) {
        clearAdminKey();
        alert('সেশনের মেয়াদ শেষ, আবার লগইন করুন');
        location.reload();
        return;
      }
      loadComplaintsList();
    } catch (e) {
      alert('আপডেট করতে সমস্যা হয়েছে');
    }
  }

  async function deleteComplaint(id) {
    if (!confirm('এই অভিযোগটি মুছে ফেলতে চান?')) return;
    try {
      const res = await fetch('/api/complaints-admin?id=' + encodeURIComponent(id), {
        method: 'DELETE',
        headers: { 'x-admin-key': getAdminKey() },
      });
      if (res.status === 401) {
        clearAdminKey();
        alert('সেশনের মেয়াদ শেষ, আবার লগইন করুন');
        location.reload();
        return;
      }
      loadComplaintsList();
    } catch (e) {
      alert('মুছতে সমস্যা হয়েছে');
    }
  }

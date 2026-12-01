(function () {
  const player = new Audio();
  player.preload = 'auto';
  let activeBtn = null;
  let pendingPlayTimer = null;
  let fadeToken = 0;

  let introState = 'idle';

  function fadeIn(ms) {
    const token = ++fadeToken;
    const t0 = performance.now();
    function step(now) {
      if (token !== fadeToken) return;
      const p = Math.min(1, (now - t0) / ms);
      try { player.volume = p; } catch (e) {}
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function resetVolume() {
    fadeToken++;
    try { player.volume = 1; } catch (e) {}
  }

  function stopAll() {
    if (pendingPlayTimer) { clearTimeout(pendingPlayTimer); pendingPlayTimer = null; }
    player.pause();
    player.currentTime = 0;
    resetVolume();
    if (activeBtn) { activeBtn.classList.remove('playing'); }
    activeBtn = null;
  }

  function removeIntroListeners() {
    ['click', 'touchstart', 'keydown'].forEach((evt) =>
      document.removeEventListener(evt, onFirstInteract)
    );
  }

  function playIntroFromGesture() {
    if (introState !== 'idle' && introState !== 'blocked') return;
    introState = 'playing';
    removeIntroListeners();
    try { player.volume = 0; } catch (e) {}
    player.play().then(() => fadeIn(1200)).catch(() => { resetVolume(); });
  }

  function onFirstInteract(e) {
    if (introState === 'playing' || introState === 'cancelled') { removeIntroListeners(); return; }

    if (e.target.closest && e.target.closest('.audio-toggle-btn')) return;
    playIntroFromGesture();
  }
  ['click', 'touchstart', 'keydown'].forEach((evt) =>
    document.addEventListener(evt, onFirstInteract, { passive: true })
  );

  introState = 'pending';
  player.src = 'song0-intro.mp3';
  try { player.volume = 0; } catch (e) {}
  player.play().then(() => {
    if (introState === 'pending') {
      introState = 'playing';
      removeIntroListeners();
      fadeIn(1200);
    }
  }).catch(() => {
    if (introState === 'pending') { introState = 'blocked'; resetVolume(); }
  });

  const buttons = document.querySelectorAll('.audio-toggle-btn');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (introState !== 'playing') introState = 'cancelled';
      removeIntroListeners();

      const src = btn.getAttribute('data-audio');

      if (activeBtn === btn) {
        stopAll();
        return;
      }

      stopAll();
      btn.classList.add('playing');
      activeBtn = btn;

      pendingPlayTimer = setTimeout(() => {
        pendingPlayTimer = null;
        player.src = src;
        player.currentTime = 0;
        player.play().catch(() => {});
      }, 1000);
    });
  });

  player.addEventListener('ended', () => { if (activeBtn) stopAll(); });
})();

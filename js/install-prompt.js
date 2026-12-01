let deferredPrompt;

function addInstallRowIfNeeded() {
  if (!deferredPrompt) return;
  if (localStorage.getItem('pwaBannerDismissed')) return;
  if (document.getElementById('chsInstallRow')) return;
  const wrap = ensureActionBanner();
  if (!wrap) return;

  document.getElementById('chsActionRows').insertAdjacentHTML('beforeend', `
    <div id="chsInstallRow" style="display:flex; align-items:center; gap:10px;">
      <img src="logo-crisp.png" alt="App icon" style="width:26px;height:26px;border-radius:6px;flex-shrink:0;" decoding="async">
      <div style="flex:1; font-size:13px;">হোম স্ক্রিনে অ্যাপ ইনস্টল করুন</div>
      <button id="chsInstallBtn" style="
        background:#f4c542; color:#003527; border:none; border-radius:8px;
        padding:7px 14px; font-weight:600; font-size:13px; cursor:pointer;
        white-space:nowrap;">ইনস্টল</button>
    </div>`);

  document.getElementById('chsInstallBtn').addEventListener('click', async () => {
    if (!deferredPrompt) return;
    removeActionRow('chsInstallRow');
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  addInstallRowIfNeeded();
});

window.addEventListener('appinstalled', () => {
  removeActionRow('chsInstallRow');
  deferredPrompt = null;
});

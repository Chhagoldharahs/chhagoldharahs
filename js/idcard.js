function escH(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}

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

let cardType = 'student';

const el = id => document.getElementById(id);
const btnStudent = el('btnStudent');
const btnTeacher = el('btnTeacher');
const btnStaff = el('btnStaff');
const labelClassOrDesig = el('labelClassOrDesig');
const labelIdNo = el('labelIdNo');
const labelSectionOrCode = el('labelSectionOrCode');
const labelRollOrSerial = el('labelRollOrSerial');
const pClassLabel = el('pClassLabel');
const pRolePill = el('pRolePill');

const classLabels = {6:'৬ষ্ঠ',7:'৭ম',8:'৮ম',9:'৯ম',10:'১০ম'};
function bnToEn(str){
  const map = {'০':'0','১':'1','২':'2','৩':'3','৪':'4','৫':'5','৬':'6','৭':'7','৮':'8','৯':'9'};
  return String(str).replace(/[০-৯]/g, d => map[d]);
}
function digitsOnly(str){ return bnToEn(str).replace(/[^0-9]/g, ''); }

function setType(type){
  cardType = type;
  const cardFrontEl = el('cardFrontEl');
  const cardBackEl = el('cardBackEl');
  const pSessionLabel = el('pSessionLabel');

  btnStudent.classList.toggle('active', type === 'student');
  btnTeacher.classList.toggle('active', type === 'teacher');
  btnStaff.classList.toggle('active', type === 'staff');

  cardFrontEl.classList.remove('is-teacher','is-staff');
  cardBackEl.classList.remove('is-teacher','is-staff');

  if(type === 'student'){
    labelClassOrDesig.textContent = 'শ্রেণি';
    labelIdNo.textContent = 'আইডি নম্বর (স্বয়ংক্রিয়)';
    labelSectionOrCode.textContent = 'শাখা';
    labelRollOrSerial.textContent = 'রোল নম্বর';
    el('fSection').style.display = '';
    el('fDesigCode').style.display = 'none';
    el('fRoll').style.display = '';
    el('fSerial').style.display = 'none';
    el('codeHint').style.display = 'none';
    pRolePill.textContent = 'শিক্ষার্থী';
    pClassLabel.textContent = 'শ্রেণি:';
    pSessionLabel.textContent = 'সেশন:';
    el('fClassSelect').style.display = '';
    el('fClass').style.display = 'none';
  } else if(type === 'teacher'){
    labelClassOrDesig.textContent = 'পদবী';
    labelIdNo.textContent = 'আইডি নম্বর (স্বয়ংক্রিয়)';
    labelSectionOrCode.textContent = 'শর্ট কোড';
    labelRollOrSerial.textContent = 'ক্রমিক নম্বর';
    el('fSection').style.display = 'none';
    el('fDesigCode').style.display = '';
    el('fRoll').style.display = 'none';
    el('fSerial').style.display = '';
    el('codeHint').style.display = '';
    pRolePill.textContent = 'শিক্ষক';
    pClassLabel.textContent = 'পদবী:';
    pSessionLabel.textContent = 'যোগদান:';
    el('fClassSelect').style.display = 'none';
    el('fClass').style.display = '';
    el('fClass').placeholder = 'যেমনঃ সহকারী শিক্ষক';
    cardFrontEl.classList.add('is-teacher');
    cardBackEl.classList.add('is-teacher');
  } else {
    labelClassOrDesig.textContent = 'পদবী';
    labelIdNo.textContent = 'আইডি নম্বর (স্বয়ংক্রিয়)';
    labelSectionOrCode.textContent = 'শর্ট কোড';
    labelRollOrSerial.textContent = 'ক্রমিক নম্বর';
    el('fSection').style.display = 'none';
    el('fDesigCode').style.display = '';
    el('fRoll').style.display = 'none';
    el('fSerial').style.display = '';
    el('codeHint').style.display = '';
    pRolePill.textContent = 'কর্মচারী';
    pClassLabel.textContent = 'পদবী:';
    pSessionLabel.textContent = 'যোগদান:';
    el('fClassSelect').style.display = 'none';
    el('fClass').style.display = '';
    el('fClass').placeholder = 'যেমনঃ নিরাপত্তা প্রহরী';
    cardFrontEl.classList.add('is-staff');
    cardBackEl.classList.add('is-staff');
  }
  updateAutoId();
  updatePreview();
}

function updateAutoId(){
  const yr = digitsOnly(el('fSession').value);
  if(cardType === 'student'){
    const cls = digitsOnly(el('fClassSelect').value);
    const roll = digitsOnly(el('fRoll').value);
    if(yr && cls && roll){
      el('fId').value = 'CHS' + yr + cls + roll;
    } else {
      el('fId').value = '';
    }
  } else {
    const code = el('fDesigCode').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const serial = digitsOnly(el('fSerial').value);
    if(yr && code && serial){
      el('fId').value = 'CHS' + yr + code + serial.padStart(2, '0');
    } else {
      el('fId').value = '';
    }
  }
}

const categoryNames = { student:'শিক্ষার্থী', teacher:'শিক্ষক/শিক্ষিকা', staff:'কর্মচারী' };
let unlockedType = null;
let unlockedCode = null;
let pendingLoginType = null;

const loginModalBackdrop = el('loginModalBackdrop');
const loginModalSub = el('loginModalSub');
const loginInput = el('loginInput');
const loginError = el('loginError');

function openLogin(type){
  if(type === unlockedType) return;
  pendingLoginType = type;
  loginModalSub.textContent = categoryNames[type] + ' ক্যাটাগরিতে প্রবেশ করতে লগইন আইডি দিন';
  loginInput.value = '';
  loginError.style.display = 'none';
  loginModalBackdrop.style.display = 'flex';
  setTimeout(() => loginInput.focus(), 50);
}

function closeLogin(){
  loginModalBackdrop.style.display = 'none';
  pendingLoginType = null;
}

let loginBusy = false;
async function attemptLogin(){
  if(!pendingLoginType || loginBusy) return;
  const entered = loginInput.value.trim().toUpperCase();
  if(!entered) { loginInput.focus(); return; }
  loginBusy = true;
  let ok = false, reason = '';
  try {

    const res = await fetch('/api/idcard-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: pendingLoginType, code: entered })
    });
    const data = await res.json().catch(() => ({}));
    ok = !!(data && data.ok);
    reason = (data && data.reason) || '';
  } catch (e) { reason = 'network'; }
  loginBusy = false;
  if(ok){
    unlockedType = pendingLoginType;
    unlockedCode = entered;
    closeLogin();
    unlockApp(unlockedType);
  } else {
    const msgs = {
      locked: 'অনেকবার ভুল হয়েছে, কিছুক্ষণ পর আবার চেষ্টা করুন',
      unconfigured: 'এই ক্যাটাগরির লগইন এখনো চালু করা হয়নি',
      network: 'ইন্টারনেট সংযোগ নেই, আবার চেষ্টা করুন'
    };
    loginError.textContent = msgs[reason] || 'ভুল লগইন আইডি! আবার চেষ্টা করুন।';
    loginError.style.display = 'block';
    loginInput.focus();
    loginInput.select();
  }
}

function unlockApp(type){
  el('lockedMsg').style.display = 'none';
  el('formFields').style.display = '';
  el('previewLockedMsg').style.display = 'none';
  el('cardsWrap').style.display = '';
  el('activeCategoryBar').style.display = 'flex';
  el('activeCategoryLabel').textContent = categoryNames[type];
  setType(type);
}

function lockApp(){
  unlockedType = null;
  el('lockedMsg').style.display = '';
  el('formFields').style.display = 'none';
  el('previewLockedMsg').style.display = '';
  el('cardsWrap').style.display = 'none';
  el('activeCategoryBar').style.display = 'none';
}

el('loginSubmitBtn').addEventListener('click', attemptLogin);
el('loginCancelBtn').addEventListener('click', closeLogin);
loginInput.addEventListener('keydown', (e) => { if(e.key === 'Enter') attemptLogin(); });
el('logoutBtn').addEventListener('click', lockApp);

btnStudent.addEventListener('click', () => openLogin('student'));
btnTeacher.addEventListener('click', () => openLogin('teacher'));
btnStaff.addEventListener('click', () => openLogin('staff'));

function updatePreview(){
  el('pName').textContent = el('fName').value.trim() || 'নাম লিখুন';

  let classVal;
  if(cardType === 'student'){
    classVal = escH(classLabels[el('fClassSelect').value] || '—');
    if(el('fSection').value.trim()){
      classVal += ' - ' + escH(el('fSection').value.trim());
    }
    classVal += ' <span class="sep">|</span> <b>রোল:</b> ' + escH(el('fRoll').value.trim() || '—');
  } else {
    classVal = escH(el('fClass').value.trim() || '—');
  }
  el('pClassRow').innerHTML = '<b>' + (cardType==='student' ? 'শ্রেণি:' : 'পদবী:') + '</b> ' + classVal;

  el('pId').textContent = el('fId').value.trim() || '—';
  el('pSession').textContent = el('fSession').value.trim() || '—';
  el('pBlood').textContent = el('fBlood').value || '—';
  el('pPhone').textContent = el('fPhone').value.trim() || '—';

  updateQR();
}

const VERIFY_BASE_URL = 'https://chhagoldharaschool.edu.bd/idcard.html';

function buildVerifyUrl(){
  const params = new URLSearchParams();
  params.set('t', cardType);
  params.set('n', el('fName').value.trim());
  if(cardType === 'student'){
    params.set('c', el('fClassSelect').value);
    params.set('s', el('fSection').value.trim());
    params.set('r', el('fRoll').value.trim());
  } else {
    params.set('c', el('fClass').value.trim());
    params.set('s', el('fDesigCode').value.trim());
    params.set('r', el('fSerial').value.trim());
  }
  params.set('i', el('fId').value.trim());
  params.set('y', el('fSession').value.trim());
  params.set('b', el('fBlood').value);
  params.set('p', el('fPhone').value.trim());
  return VERIFY_BASE_URL + '?' + params.toString();
}

async function issueVerifiedCard(){
  const payload = {
    type: cardType,
    code: unlockedCode,
    name: el('fName').value.trim(),
    classLabel: cardType === 'student' ? el('fClassSelect').value : el('fClass').value.trim(),
    section: cardType === 'student' ? el('fSection').value.trim() : el('fDesigCode').value.trim(),
    roll: cardType === 'student' ? el('fRoll').value.trim() : el('fSerial').value.trim(),
    session: el('fSession').value.trim(),
    idNo: el('fId').value.trim(),
    blood: el('fBlood').value,
    phone: el('fPhone').value.trim(),
  };
  try {
    const res = await fetch('/api/idcard-issue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data && data.ok && data.id) return data.id;
    return null;
  } catch (e) {
    return null;
  }
}

function loadQrImage(src){
  return new Promise((resolve) => {
    const img = el('previewQR');
    const done = () => { img.removeEventListener('load', done); img.removeEventListener('error', done); resolve(); };
    img.addEventListener('load', done);
    img.addEventListener('error', done);
    img.src = src;
    setTimeout(resolve, 2500);
  });
}

let qrDebounce;
function updateQR(){
  clearTimeout(qrDebounce);
  qrDebounce = setTimeout(() => {
    const url = buildVerifyUrl();
    const qrImgUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=0&data=' + encodeURIComponent(url);
    el('previewQR').src = qrImgUrl;
  }, 400);
}

function loadFromUrlParams(){
  const params = new URLSearchParams(window.location.search);
  if(![...params.keys()].length) return;

  let type = 'student';
  if(params.get('t') === 'teacher') type = 'teacher';
  else if(params.get('t') === 'staff') type = 'staff';
  setType(type);

  if(params.has('n')) el('fName').value = params.get('n');
  if(type === 'student'){
    if(params.has('c')) el('fClassSelect').value = params.get('c');
    if(params.has('s')) el('fSection').value = params.get('s');
    if(params.has('r')) el('fRoll').value = params.get('r');
  } else {
    if(params.has('c')) el('fClass').value = params.get('c');
    if(params.has('s')) el('fDesigCode').value = params.get('s');
    if(params.has('r')) el('fSerial').value = params.get('r');
  }
  if(params.has('y')) el('fSession').value = params.get('y');
  if(params.has('b')) el('fBlood').value = params.get('b');
  if(params.has('p')) el('fPhone').value = params.get('p');

  updateAutoId();
  updatePreview();
}

['fName','fClass','fClassSelect','fSection','fRoll','fSession','fBlood','fPhone','fDesigCode','fSerial'].forEach(id => {
  el(id).addEventListener('input', () => { updateAutoId(); updatePreview(); });
  el(id).addEventListener('change', () => { updateAutoId(); updatePreview(); });
});
el('fDesigCode').addEventListener('input', function(){
  const pos = this.selectionStart;
  this.value = this.value.toUpperCase();
  this.setSelectionRange(pos, pos);
});
el('fId').addEventListener('input', updatePreview);

el('photoInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => { el('previewPhoto').src = ev.target.result; };
  reader.readAsDataURL(file);
});

const ORIGINAL_TITLE = document.title;
function sanitizeFileName(str){
  return str.replace(/[\\/:*?"<>|]/g, '').trim();
}
el('printBtn').addEventListener('click', async () => {
  const printBtn = el('printBtn');
  printBtn.disabled = true;
  const id = await issueVerifiedCard();
  if (id) {
    const finalUrl = VERIFY_BASE_URL + '?verify=' + encodeURIComponent(id);
    await loadQrImage('https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=0&data=' + encodeURIComponent(finalUrl));
  }

  printBtn.disabled = false;
  const name = sanitizeFileName(el('fName').value.trim()) || categoryNames[cardType];
  document.title = 'আইডি কার্ড ' + name + ' ছাগলধরা উচ্চ বিদ্যালয়';
  window.print();
  document.title = ORIGINAL_TITLE;
});
window.addEventListener('afterprint', () => { document.title = ORIGINAL_TITLE; });

async function showVerifyResult(id){
  el('mainWrap').style.display = 'none';
  const wrap = el('verifyResultWrap');
  const badge = el('verifyBadge');
  const details = el('verifyDetails');
  wrap.style.display = 'block';
  badge.style.background = '#eef3ee';
  badge.style.color = '#003527';
  badge.textContent = 'যাচাই করা হচ্ছে...';
  details.innerHTML = '';

  let data;
  try {
    const res = await fetch('/api/idcard-verify?id=' + encodeURIComponent(id));
    data = await res.json();
  } catch (e) {
    data = null;
  }

  if (!data || !data.found) {
    badge.style.background = '#fdecea';
    badge.style.color = '#c0392b';
    badge.textContent = '❌ এই আইডি কার্ড যাচাই করা যায়নি — এটি সঠিক নাও হতে পারে';
    return;
  }

  const c = data.card;
  badge.style.background = '#e8f6ee';
  badge.style.color = '#003527';
  badge.textContent = '✅ যাচাইকৃত — এটি স্কুলের সরবরাহকৃত একটি বৈধ আইডি কার্ড';

  const rows = [];
  rows.push(['ধরন', categoryNames[c.type] || c.type]);
  rows.push(['নাম', c.name]);
  if (c.type === 'student') {
    rows.push(['শ্রেণি ও শাখা', [c.classLabel, c.section].filter(Boolean).join(' - ')]);
    rows.push(['রোল', c.roll]);
  } else {
    rows.push(['পদবি/বিভাগ', c.classLabel]);
    rows.push(['কোড', c.section]);
    rows.push(['সিরিয়াল', c.roll]);
  }
  rows.push(['সেশন', c.session]);
  rows.push(['আইডি নম্বর', c.idNo]);
  if (c.blood) rows.push(['রক্তের গ্রুপ', c.blood]);
  if (c.scanCount) rows.push(['মোট স্ক্যান', String(c.scanCount) + ' বার']);
  details.innerHTML = rows
    .filter(r => r[1])
    .map(r => '<div><b>' + r[0] + ':</b> ' + escH(r[1]) + '</div>')
    .join('');
}

const verifyIdParam = new URLSearchParams(window.location.search).get('verify');
if (verifyIdParam) {
  showVerifyResult(verifyIdParam);
} else {
  setType('student');
  loadFromUrlParams();
}

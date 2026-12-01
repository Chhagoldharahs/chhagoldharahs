export function safeEqual(a, b) {
  a = String(a == null ? '' : a);
  b = String(b == null ? '' : b);
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

const MAX_FAILS = 10;
const WINDOW_SEC = 900;
const SESSION_SEC = 4 * 3600;
const DAY_MAX_FAILS = 40;

function ipOf(request) {
  return request.headers.get('CF-Connecting-IP') || 'unknown';
}

export async function isLockedOut(request, env, scope) {
  try {
    const sc = scope || 'admin';
    const [v, d] = await Promise.all([
      env.SCHOOL_KV.get(sc + '-fail:' + ipOf(request)),
      env.SCHOOL_KV.get(sc + '-dayfail:' + ipOf(request)),
    ]);
    return (parseInt(v || '0', 10) || 0) >= MAX_FAILS || (parseInt(d || '0', 10) || 0) >= DAY_MAX_FAILS;
  } catch (e) {
    return false;
  }
}

export async function recordFail(request, env, scope) {
  try {
    const k = (scope || 'admin') + '-fail:' + ipOf(request);
    const n = (parseInt((await env.SCHOOL_KV.get(k)) || '0', 10) || 0) + 1;
    await env.SCHOOL_KV.put(k, String(n), { expirationTtl: WINDOW_SEC });
    const dk = (scope || 'admin') + '-dayfail:' + ipOf(request);
    const dn = (parseInt((await env.SCHOOL_KV.get(dk)) || '0', 10) || 0) + 1;
    await env.SCHOOL_KV.put(dk, String(dn), { expirationTtl: 86400 });
  } catch (e) {}
}

export async function clearFails(request, env, scope) {
  try { await env.SCHOOL_KV.delete((scope || 'admin') + '-fail:' + ipOf(request)); } catch (e) {}
}

function toHex(buf) {
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  return toHex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message)));
}

function sessionSecret(env) {

  return 'chs-admin-session|' + (env.ADMIN_PASSWORD || '') + '|' + (env.TOTP_SECRET || '');
}

export async function createAdminSession(env) {
  if (!env.ADMIN_PASSWORD) return '';
  const iat = Date.now();
  const exp = iat + SESSION_SEC * 1000;
  return iat + '.' + exp + '.' + (await hmacHex(sessionSecret(env), 'v2.' + iat + '.' + exp));
}

async function verifySession(token, env) {
  const m = /^(\d{10,16})\.(\d{10,16})\.([a-f0-9]{64})$/.exec(String(token || ''));
  if (!m || !env.ADMIN_PASSWORD) return false;
  const iat = Number(m[1]), exp = Number(m[2]);
  if (exp < Date.now() || exp - iat > SESSION_SEC * 1000 + 1000) return false;
  const expected = await hmacHex(sessionSecret(env), 'v2.' + m[1] + '.' + m[2]);
  if (!safeEqual(expected, m[3])) return false;

  try {
    const rev = parseInt((await env.SCHOOL_KV.get('admin-revoked-before')) || '0', 10) || 0;
    if (iat <= rev) return false;
  } catch (e) {}
  return true;
}

export async function isAdminRequest(request, env) {
  const key = request.headers.get('x-admin-key');
  if (!key) return false;
  if (await isLockedOut(request, env, 'admin')) return false;
  if (await verifySession(key, env)) return true;
  if (!env.TOTP_SECRET && env.ADMIN_PASSWORD && safeEqual(key, env.ADMIN_PASSWORD)) return true;
  await recordFail(request, env, 'admin');
  return false;
}

export async function internalKey(env) {
  return hmacHex('chs-internal|' + (env.SHEET_API_KEY || '') + '|' + (env.ADMIN_PASSWORD || ''), 'push-batch');
}

export async function revokeAllSessions(env) {
  await env.SCHOOL_KV.put('admin-revoked-before', String(Date.now()));
}

export async function claimTotpCode(env, code) {
  try {
    const k = 'totp-used:' + String(code).replace(/\D/g, '');
    if (await env.SCHOOL_KV.get(k)) return false;
    await env.SCHOOL_KV.put(k, '1', { expirationTtl: 120 });
    return true;
  } catch (e) { return true; }
}

export async function auditLog(env, request, event) {
  try {
    const t = Date.now();
    const rec = { t, ev: String(event).slice(0, 40), ip: ipOf(request), ua: (request.headers.get('User-Agent') || '').slice(0, 120), country: (request.cf && request.cf.country) || '' };
    await env.SCHOOL_KV.put('audit:' + t + ':' + Math.random().toString(36).slice(2, 7), JSON.stringify(rec), { expirationTtl: 30 * 86400 });
  } catch (e) {}
}

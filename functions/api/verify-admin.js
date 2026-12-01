import { verifyTotp } from '../_totp.js';
import { safeEqual, isLockedOut, recordFail, clearFails, createAdminSession, claimTotpCode, auditLog } from '../_auth.js';

const H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const out = (obj, status) => new Response(JSON.stringify(obj), { status: status || 200, headers: H });

export async function onRequestPost(context) {
  const { request, env } = context;
  let input;
  try {
    input = await request.json();
  } catch (e) {
    return out({ ok: false }, 400);
  }
  const password = input && typeof input.password === 'string' ? input.password.slice(0, 200) : '';
  const code = input && input.code != null ? String(input.code).slice(0, 12) : '';

  if (await isLockedOut(request, env)) return out({ ok: false, reason: 'locked' }, 429);

  const passwordOk = !!password && !!env.ADMIN_PASSWORD && safeEqual(password, env.ADMIN_PASSWORD);
  const needTotp = !!env.TOTP_SECRET;
  const totpOk = needTotp ? await verifyTotp(env.TOTP_SECRET, code) : true;

  if (!(passwordOk && totpOk)) {
    await recordFail(request, env);
    return out({ ok: false, reason: 'invalid' });
  }
  if (needTotp && !(await claimTotpCode(env, code))) {
    await recordFail(request, env);
    return out({ ok: false, reason: 'invalid' });
  }
  await clearFails(request, env);
  await auditLog(env, request, 'login_ok');
  return out({ ok: true, token: await createAdminSession(env) });
}

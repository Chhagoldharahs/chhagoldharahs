import { safeEqual, isLockedOut, recordFail, clearFails } from './_auth.js';

const VAR = {
  student: 'IDCARD_CODE_STUDENT',
  teacher: 'IDCARD_CODE_TEACHER',
  staff: 'IDCARD_CODE_STAFF',
};

export async function checkIdcardCode(request, env, type, code) {
  const name = VAR[type];
  if (!name) return 'bad';
  if (await isLockedOut(request, env, 'idcard')) return 'locked';
  const expected = String(env[name] || '').trim().toUpperCase();
  if (!expected) return 'unconfigured';
  const entered = String(code || '').trim().toUpperCase();
  if (entered && safeEqual(entered, expected)) {
    await clearFails(request, env, 'idcard');
    return 'ok';
  }
  await recordFail(request, env, 'idcard');
  return 'bad';
}

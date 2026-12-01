import { isAdminRequest } from '../_auth.js';
import { addNotice, updateNotice, deleteNotice } from '../_notices-store.js';
import { sendPushToAll } from '../_push-helper.js';

const clip = (v, n) => (v == null ? undefined : String(v).trim().slice(0, n));
const validId = (v) => typeof v === 'string' && /^[a-z0-9]{6,30}$/.test(v);
const validDate = (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) ? v : undefined;
const clean = (i) => ({
  dateISO: validDate(i.dateISO),
  titleBn: clip(i.titleBn, 200), titleEn: clip(i.titleEn, 200),
  descBn: clip(i.descBn, 3000), descEn: clip(i.descEn, 3000),
  isEmergency: i.isEmergency,
});

function isAuthorized(request, env) {
  return isAdminRequest(request, env);
}

export async function onRequestPost(context) {
  const { request, env } = context;
  if (!(await isAuthorized(request, env))) {
    return new Response(JSON.stringify({ error: 'ভুল পাসওয়ার্ড' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }
  let input;
  try {
    input = await request.json();
  } catch (e) {
    return new Response(JSON.stringify({ error: 'অবৈধ ডেটা' }), { status: 400 });
  }
  input = Object.assign({}, input, clean(input || {}));
  if (!input.titleBn || !input.descBn) {
    return new Response(JSON.stringify({ error: 'শিরোনাম ও বিবরণ আবশ্যক' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  try {
    const notice = await addNotice(env, {
      dateISO: input.dateISO,
      titleBn: input.titleBn,
      titleEn: input.titleEn,
      descBn: input.descBn,
      descEn: input.descEn,
      isEmergency: input.isEmergency,
    });

    let pushSent = true;
    try {
      await sendPushToAll(env, notice.titleBn, notice.descBn, './school.html#cat8', '', new URL(request.url).origin);
    } catch (e) {
      pushSent = false;
    }

    return new Response(JSON.stringify({ ok: true, notice, pushSent }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'সার্ভার সমস্যা, আবার চেষ্টা করুন' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function onRequestPut(context) {
  const { request, env } = context;
  if (!(await isAuthorized(request, env))) {
    return new Response(JSON.stringify({ error: 'ভুল পাসওয়ার্ড' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }
  let input;
  try {
    input = await request.json();
  } catch (e) {
    return new Response(JSON.stringify({ error: 'অবৈধ ডেটা' }), { status: 400 });
  }
  if (!validId(input.id)) {
    return new Response(JSON.stringify({ error: 'id আবশ্যক' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
  try {
    await updateNotice(env, input.id, clean(input));
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'সার্ভার সমস্যা, আবার চেষ্টা করুন' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

export async function onRequestDelete(context) {
  const { request, env } = context;
  if (!(await isAuthorized(request, env))) {
    return new Response(JSON.stringify({ error: 'ভুল পাসওয়ার্ড' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!validId(id)) {
    return new Response(JSON.stringify({ error: 'id আবশ্যক' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
  try {
    await deleteNotice(env, id);
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'সার্ভার সমস্যা, আবার চেষ্টা করুন' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

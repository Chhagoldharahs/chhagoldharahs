import { isAdminRequest } from '../_auth.js';
import { addAlert, listAlerts, deleteAlert } from '../_blood-alert-store.js';
import { addNotice } from '../_notices-store.js';
import { sendPushToAll } from '../_push-helper.js';

function isAuthorized(request, env) {
  return isAdminRequest(request, env);
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!(await isAuthorized(request, env))) {
    return new Response(JSON.stringify({ error: 'ভুল পাসওয়ার্ড' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }
  try {
    const alerts = await listAlerts(env);
    return new Response(JSON.stringify(alerts), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'ইতিহাস লোড করতে সমস্যা হয়েছে' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}

export async function onRequestDelete(context) {
  const { request, env } = context;
  if (!(await isAuthorized(request, env))) {
    return new Response(JSON.stringify({ error: 'ভুল পাসওয়ার্ড' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id || !/^[A-Za-z0-9_.-]{1,60}$/.test(id)) {
    return new Response(JSON.stringify({ error: 'id আবশ্যক' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
  try {
    await deleteAlert(env, id);
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'মুছতে সমস্যা হয়েছে' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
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
  if (!input.bloodGroup || !input.contact) {
    return new Response(JSON.stringify({ error: 'রক্তের গ্রুপ ও যোগাযোগ নম্বর আবশ্যক' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  const bloodGroup = String(input.bloodGroup).trim().slice(0, 6);
  const location = ((input.location && String(input.location).trim()) || '').slice(0, 200);
  const contact = String(input.contact).trim().slice(0, 30);
  const note = ((input.note && String(input.note).trim()) || '').slice(0, 500);

  const title = '🩸 জরুরি রক্তের প্রয়োজন — ' + bloodGroup;
  const bodyParts = [];
  if (location) bodyParts.push(location);
  bodyParts.push('যোগাযোগঃ ' + contact);
  if (note) bodyParts.push(note);
  const body = bodyParts.join(' — ');

  try {

    const result = await sendPushToAll(env, title, body, './school.html#cat24', '', new URL(request.url).origin);

    try {
      await addAlert(env, { bloodGroup, location, contact, note, sent: result.sent });
    } catch (e) {

    }

    try {
      await addNotice(env, {
        dateISO: new Date().toISOString().slice(0, 10),
        titleBn: title,
        titleEn: '🩸 Urgent blood needed — ' + bloodGroup,
        descBn: body,
        descEn: body,
        isEmergency: true,
      });
    } catch (e) {

    }

    return new Response(JSON.stringify({ ok: true, ...result }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'পাঠাতে সমস্যা হয়েছে' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

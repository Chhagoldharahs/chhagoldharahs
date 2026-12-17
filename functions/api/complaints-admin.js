import { isAdminRequest } from '../_auth.js';
import { callGas, callGasGet } from '../_gas-client.js';

const VALID_STATUS = ['new', 'seen', 'resolved'];
const validId = (v) => typeof v === 'string' && /^[A-Za-z0-9_.-]{1,60}$/.test(v);

function isAuthorized(request, env) {
  return isAdminRequest(request, env);
}

export async function onRequestGet(context) {
  const { request, env } = context;
  if (!(await isAuthorized(request, env))) {
    return new Response(JSON.stringify({ error: 'ভুল পাসওয়ার্ড' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }
  try {
    const complaints = await callGasGet(env, 'complaintsList');
    return new Response(JSON.stringify(Array.isArray(complaints) ? complaints : []), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({
      error: 'সার্ভার সমস্যা, আবার চেষ্টা করুন',
    }), { status: 500, headers: { 'Content-Type': 'application/json' } });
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
  if (!validId(input.id) || !VALID_STATUS.includes(input.status)) {
    return new Response(JSON.stringify({ error: 'id ও বৈধ status আবশ্যক' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
  try {
    await callGas(env, 'complaintUpdate', { id: input.id, status: input.status });
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (err) {
    return new Response(JSON.stringify({
      error: 'সার্ভার সমস্যা, আবার চেষ্টা করুন',
    }), { status: 500, headers: { 'Content-Type': 'application/json' } });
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
    await callGas(env, 'complaintDelete', { id });
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (err) {
    return new Response(JSON.stringify({
      error: 'সার্ভার সমস্যা, আবার চেষ্টা করুন',
    }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}

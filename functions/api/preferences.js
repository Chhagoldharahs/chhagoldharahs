import { callGas } from '../_gas-client.js';
import { overLimit, tooMany } from '../_ratelimit.js';
import { isAllowedPushEndpoint } from '../_push-allow.js';

const ALL_TOPICS = ['general', 'urgent', 'result', 'blood'];

export async function onRequestPost(context) {
  const { request, env } = context;
  let input;
  try {
    input = await request.json();
  } catch (e) {
    return new Response(JSON.stringify({ error: 'অবৈধ ডেটা' }), { status: 400 });
  }

  if (!input || typeof input.endpoint !== 'string' || !isAllowedPushEndpoint(input.endpoint)) {
    return new Response(JSON.stringify({ error: 'অবৈধ সাবস্ক্রিপশন' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }

  if (await overLimit(request, env, 'prefs', 60, 3600)) return tooMany();

  const topics = Array.isArray(input.topics)
    ? input.topics.filter((t) => ALL_TOPICS.includes(t))
    : ALL_TOPICS.slice();

  try {
    const result = await callGas(env, 'preferences', { endpoint: input.endpoint, topics });
    return new Response(JSON.stringify({ ok: true, topics: result.topics }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const notFound = err && err.gasError && /পাওয়া যায়নি/.test(err.message || '');
    return new Response(JSON.stringify({ error: notFound ? 'সাবস্ক্রিপশন পাওয়া যায়নি' : 'সেভ করতে সমস্যা হয়েছে' }), {
      status: notFound ? 404 : 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

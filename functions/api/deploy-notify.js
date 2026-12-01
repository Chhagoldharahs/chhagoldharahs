import { sendPushToAll } from '../_push-helper.js';
import { safeEqual } from '../_auth.js';

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const key = url.searchParams.get('key') || '';
  if (!env.DEPLOY_NOTIFY_SECRET || !safeEqual(key, env.DEPLOY_NOTIFY_SECRET)) {
    return new Response(JSON.stringify({ error: 'অননুমোদিত' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }

  try {
    const result = await sendPushToAll(env, 'ছাগলধরা উচ্চ বিদ্যালয়', 'ওয়েবসাইট নতুন করে হালনাগাদ হয়েছে। দেখে নিন।', './school.html', '', url.origin);
    return new Response(JSON.stringify({ ok: true, ...result }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'পুশ পাঠাতে সমস্যা হয়েছে' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

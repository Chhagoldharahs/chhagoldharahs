import { callGasGet } from '../_gas-client.js';

const ALLOWED_SHEETS = [
  'Routine', 'BoardResults', 'BoardResultLink', 'StudentCount', 'Holidays',
  'Teachers', 'Talents', 'Gallery', 'Downloads', 'About', 'Contact',
  'Events', 'Alumni', 'Banner', 'Messages', 'FeePayment', 'PollConfig', 'Media Link',
];

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const sheet = url.searchParams.get('sheet');

  if (!sheet || !ALLOWED_SHEETS.includes(sheet)) {
    return new Response(JSON.stringify({ error: 'অবৈধ বা অনুমোদনহীন শিটের নাম' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const cache = (typeof caches !== 'undefined' && caches.default) ? caches.default : null;
  const cacheKey = new Request(url.origin + '/api/site-data?sheet=' + encodeURIComponent(sheet));
  if (cache) {
    try {
      const hit = await cache.match(cacheKey);
      if (hit) return hit;
    } catch (e) {}
  }

  try {
    const rows = await callGasGet(env, 'sheetData', { sheet });
    const resp = new Response(JSON.stringify(Array.isArray(rows) ? rows : []), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' },
    });
    if (cache) {
      try { context.waitUntil(cache.put(cacheKey, resp.clone())); } catch (e) {}
    }
    return resp;
  } catch (err) {

    const dbg = String((err && err.message) || err).replace(/https?:\/\/\S+/g, '[url]').slice(0, 160);
    return new Response(JSON.stringify({
      error: 'ডেটা লোড করতে সমস্যা হয়েছে',
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

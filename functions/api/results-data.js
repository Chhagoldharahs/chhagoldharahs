import { callGasGet } from '../_gas-client.js';

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const meta = url.searchParams.get('meta') === '1';

  const cache = (typeof caches !== 'undefined' && caches.default) ? caches.default : null;
  const cacheKey = new Request(url.origin + '/api/results-data?meta=' + (meta ? '1' : '0'));
  if (cache) {
    try {
      const hit = await cache.match(cacheKey);
      if (hit) return hit;
    } catch (e) {}
  }

  try {
    const data = await callGasGet(env, 'resultsData', meta ? { meta: '1' } : {});
    if (!data || typeof data !== 'object' || data.error) throw new Error((data && data.error) || 'bad response');
    const resp = new Response(JSON.stringify(data), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=15' },
    });
    if (cache) {
      try { context.waitUntil(cache.put(cacheKey, resp.clone())); } catch (e) {}
    }
    return resp;
  } catch (err) {
    return new Response(JSON.stringify({ error: 'ডেটা লোড করতে সমস্যা হয়েছে' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }
}

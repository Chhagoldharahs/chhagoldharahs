export function ipOf(request) {
  return request.headers.get('CF-Connecting-IP') || 'unknown';
}

export async function overLimit(request, env, scope, max, windowSec) {
  try {
    const bucket = Math.floor(Date.now() / 1000 / windowSec);
    const key = 'rl:' + scope + ':' + ipOf(request) + ':' + bucket;
    const n = parseInt((await env.SCHOOL_KV.get(key)) || '0', 10) || 0;
    if (n >= max) return true;
    await env.SCHOOL_KV.put(key, String(n + 1), { expirationTtl: Math.max(60, windowSec * 2) });
    return false;
  } catch (e) {
    return false;
  }
}

export function tooMany() {
  return new Response(JSON.stringify({ error: 'অনেক বেশি অনুরোধ, একটু পরে আবার চেষ্টা করুন' }), {
    status: 429,
    headers: { 'Content-Type': 'application/json' },
  });
}

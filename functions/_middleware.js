const MAX_BODY = 64 * 1024;

const HIDDEN = /^\/(apps-script\/|functions\/|package\.json$|[A-Z_]+\.md$|\.git|\.env)/;
const WRITE = new Set(['POST', 'PUT', 'DELETE', 'PATCH']);
const OK_METHODS = new Set(['GET', 'HEAD', 'POST', 'PUT', 'DELETE', 'OPTIONS']);

function json(status, obj, extra) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: Object.assign({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }, extra || {}),
  });
}

export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);
  const isApi = url.pathname.startsWith('/api/');
  if (HIDDEN.test(url.pathname)) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });

  if (isApi) {
    if (!OK_METHODS.has(request.method)) return json(405, { error: 'অনুমোদিত নয়' }, { Allow: 'GET, POST, PUT, DELETE' });

    if (WRITE.has(request.method)) {
      const origin = request.headers.get('Origin');
      if (origin) {
        let same = false;
        try { same = new URL(origin).host === url.host; } catch (e) {}
        if (!same) return json(403, { error: 'অনুমোদিত নয়' });
      }
      const sfs = request.headers.get('Sec-Fetch-Site');
      if (sfs && sfs !== 'same-origin' && sfs !== 'none') return json(403, { error: 'অনুমোদিত নয়' });

      const len = parseInt(request.headers.get('Content-Length') || '0', 10) || 0;
      if (len > MAX_BODY) return json(413, { error: 'ডেটা অনেক বড়' });
    }
  }

  try {
    const res = await context.next();
    if (isApi) {
      const h = new Headers(res.headers);
      if (!h.has('Cache-Control')) h.set('Cache-Control', 'no-store');
      h.set('X-Content-Type-Options', 'nosniff');
      h.set('Cross-Origin-Resource-Policy', 'same-origin');
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }
    return res;
  } catch (err) {
    if (isApi) return json(503, { error: 'সাময়িক সমস্যা, আবার চেষ্টা করা হচ্ছে', retry: true }, { 'Retry-After': '2' });
    return new Response('সাময়িক সমস্যা — কিছুক্ষণ পরে আবার চেষ্টা করুন।', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '2' },
    });
  }
}

import { getCard, incrementScan, isValidId } from '../_idcard-store.js';
import { overLimit } from '../_ratelimit.js';

const J = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id || !isValidId(id)) {
    return new Response(JSON.stringify({ found: false }), { status: 200, headers: J });
  }
  if (await overLimit(request, env, 'idverify', 120, 3600)) {
    return new Response(JSON.stringify({ error: 'অনেক বেশি অনুরোধ, একটু পরে চেষ্টা করুন' }), { status: 429, headers: J });
  }
  try {
    const card = await getCard(env, id);
    if (!card) {
      return new Response(JSON.stringify({ found: false }), { status: 200, headers: J });
    }
    let scanCount = 0;
    try { scanCount = await incrementScan(env, id); } catch (e) {}
    const { phone, ...safe } = card;
    return new Response(JSON.stringify({ found: true, card: { ...safe, scanCount } }), { status: 200, headers: J });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'যাচাই ব্যর্থ' }), { status: 500, headers: J });
  }
}

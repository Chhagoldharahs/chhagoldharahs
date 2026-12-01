import { isAdminRequest } from '../_auth.js';
export async function onRequestGet({ request, env }) {
  const J = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  if (!(await isAdminRequest(request, env))) return new Response(JSON.stringify({ error: 'অনুমতি নেই' }), { status: 401, headers: J });
  try {
    const list = await env.SCHOOL_KV.list({ prefix: 'audit:', limit: 100 });
    const items = (await Promise.all(list.keys.map(async (k) => { try { return JSON.parse(await env.SCHOOL_KV.get(k.name)); } catch (e) { return null; } }))).filter(Boolean);
    items.sort((a, b) => b.t - a.t);
    return new Response(JSON.stringify({ items }), { headers: J });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'লোড করা যায়নি' }), { status: 500, headers: J });
  }
}

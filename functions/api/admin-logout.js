import { isAdminRequest, revokeAllSessions, auditLog } from '../_auth.js';
export async function onRequestPost({ request, env }) {
  if (!(await isAdminRequest(request, env))) return new Response(JSON.stringify({ error: 'অনুমতি নেই' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  await auditLog(env, request, 'logout_all');
  await revokeAllSessions(env);
  return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}

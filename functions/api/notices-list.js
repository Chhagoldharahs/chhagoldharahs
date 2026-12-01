import { listNotices } from '../_notices-store.js';

export async function onRequestGet(context) {
  const { env } = context;
  try {
    const notices = await listNotices(env);
    return new Response(JSON.stringify(notices), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    return new Response(JSON.stringify({
      error: 'নোটিশ লোড করতে সমস্যা হয়েছে',
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

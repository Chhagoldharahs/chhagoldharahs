import { pollIdFromQuestion, getResults } from '../_poll-store.js';
import { overLimit, tooMany } from '../_ratelimit.js';

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const question = url.searchParams.get('question');
  if (!question || question.length > 300) {
    return new Response(JSON.stringify({ error: 'question আবশ্যক' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
  if (await overLimit(request, env, 'pollres', 600, 3600)) return tooMany();
  try {
    const pollId = pollIdFromQuestion(question);
    const counts = await getResults(env, pollId);
    return new Response(JSON.stringify({ counts }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'ফলাফল লোড করতে সমস্যা হয়েছে' }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}

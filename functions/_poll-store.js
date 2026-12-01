export function pollIdFromQuestion(question) {
  const str = String(question || '').trim();
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return 'poll_' + Math.abs(hash).toString(36);
}

export async function getResults(env, pollId) {
  const data = await env.SCHOOL_KV.get('poll:votes:' + pollId, { type: 'json' });
  return (data && Array.isArray(data.counts)) ? data.counts : [];
}

export async function castVote(env, pollId, optionIndex, numOptions) {
  const key = 'poll:votes:' + pollId;
  const data = await env.SCHOOL_KV.get(key, { type: 'json' });
  const counts = (data && Array.isArray(data.counts)) ? data.counts.slice() : [];
  while (counts.length < numOptions) counts.push(0);
  if (optionIndex >= 0 && optionIndex < counts.length) {
    counts[optionIndex] = (counts[optionIndex] || 0) + 1;
  }
  await env.SCHOOL_KV.put(key, JSON.stringify({ counts }));
  return counts;
}

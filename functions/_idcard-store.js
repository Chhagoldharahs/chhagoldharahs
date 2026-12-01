const LEGACY_KEY = 'idcards:all';

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function isValidId(id) {
  return /^[a-z0-9]{6,30}$/.test(String(id || ''));
}

export async function issueCard(env, input) {
  const card = {
    id: genId(),
    createdAt: Date.now(),
    type: input.type || '',
    name: input.name || '',
    classLabel: input.classLabel || '',
    section: input.section || '',
    roll: input.roll || '',
    session: input.session || '',
    idNo: input.idNo || '',
    blood: input.blood || '',
    phone: input.phone || '',
  };
  await env.SCHOOL_KV.put('idcard:' + card.id, JSON.stringify(card));
  return card;
}

export async function getCard(env, id) {
  if (!isValidId(id)) return null;
  const one = await env.SCHOOL_KV.get('idcard:' + id, { type: 'json' });
  if (one) return one;
  const data = await env.SCHOOL_KV.get(LEGACY_KEY, { type: 'json' });
  const list = Array.isArray(data) ? data : [];
  return list.find((c) => c.id === id) || null;
}

export async function incrementScan(env, id) {
  const k = 'idscan:' + id;
  const n = (parseInt((await env.SCHOOL_KV.get(k)) || '0', 10) || 0) + 1;
  await env.SCHOOL_KV.put(k, String(n));
  return n;
}

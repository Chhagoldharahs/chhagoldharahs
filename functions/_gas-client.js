function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(doFetch, maxRetries) {
  let lastErr;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await doFetch();
    } catch (err) {
      lastErr = err;

      if (err && err.gasError) throw err;
      if (attempt < maxRetries) await sleep(400 * (attempt + 1));
    }
  }
  throw lastErr;
}

export async function callGas(env, action, payload) {
  const url = env.GAS_WEBAPP_URL;
  if (!url) throw new Error('সার্ভার কনফিগারেশন সমস্যা: GAS_WEBAPP_URL সেট করা নেই');
  return fetchWithRetry(async () => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      redirect: 'follow',
      body: JSON.stringify({ action, key: env.SHEET_API_KEY, ...(payload || {}) }),
    });
    const data = await res.json();
    if (data && data.error) {
      const err = new Error(data.error);
      err.gasError = true;
      throw err;
    }
    return data;
  }, 2);
}

export async function callGasGet(env, action, params) {
  const url = env.GAS_WEBAPP_URL;
  if (!url) throw new Error('সার্ভার কনফিগারেশন সমস্যা: GAS_WEBAPP_URL সেট করা নেই');
  const qs = new URLSearchParams({
    action,
    key: env.SHEET_API_KEY || '',
    ...(params || {}),
  }).toString();
  return fetchWithRetry(async () => {
    const res = await fetch(url + '?' + qs, { redirect: 'follow' });
    const data = await res.json();
    if (data && data.error) {
      const err = new Error(data.error);
      err.gasError = true;
      throw err;
    }
    return data;
  }, 2);
}

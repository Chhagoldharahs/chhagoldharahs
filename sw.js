const STATIC_CACHE = 'chs-cache-v50';
const AUDIO_CACHE = 'chs-audio-cache-v1';
const API_CACHE = 'chs-api-cache-v2';

const CORE_ASSETS = [
  './',
  './index.html',
  './school.html',
  './school',
  './idcard.html',
  './404.html',
  './manifest.json',
  './keepalive.js',
  './js/admin.js',
  './js/anim-pause.js',
  './js/audio-player.js',
  './js/back-layers.js',
  './js/early.js',
  './js/extras.js',
  './js/focus-mode.js',
  './js/idcard-print.js',
  './js/idcard.js',
  './js/install-prompt.js',
  './js/main.js',
  './js/notify-ask.js',
  './js/settings-guard.js',
  './js/settings.js',
  './js/shell.js',
  './js/splash-lib.js',
  './js/splash-run.js',
  './shell.css',
  './logo-crisp.png',
  './logo-crisp.webp',
  './logo-marksheet.webp',
  './logo-marksheet.png',
  './logo-watermark-page.png',
  './logo-watermark-card.png',
  './logo-192.png',
  './logo-splash.webp',
  './logo-512.png',
  './logo-256.png',
  './logo-384.png',
  './logo-1024.png',
  './logo-maskable-192.png',
  './logo-maskable-512.png',
  './apple-touch-icon.png',
  './favicon.ico',
  './favicon-16.png',
  './favicon-32.png',
  './favicon-48.png',
  './favicon-64.png'
];

function isNeverCache(url) {
  return url.hostname.includes('mileshilliard.com');
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return Promise.all(
        CORE_ASSETS.map((url) =>
          fetch(url)
            .then((res) => {

              if (res && res.ok && !res.redirected) return cache.put(url, res);
            })
            .catch(() => {

            })
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  const keep = [STATIC_CACHE, AUDIO_CACHE, API_CACHE, MEDIA_CACHE];
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => !keep.includes(key)).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

async function staleWhileRevalidate(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });

  const networkUpdate = fetch(request)
    .then((response) => {
      if (response && !response.redirected && (response.status === 200 || response.type === 'opaque')) {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  if (cached && !cached.redirected) {

    networkUpdate;
    return cached;
  }

  const fresh = await networkUpdate;
  if ((!fresh || fresh.status >= 500) && request.mode === 'navigate') {

    const shell = await cache.match(siteUrl('./school.html'));
    if (shell) return shell;
  }
  return fresh || new Response('অফলাইন — এই কনটেন্ট এখনো ডিভাইসে সংরক্ষিত হয়নি।', { status: 503 });
}

const NO_CACHE_API = /^\/api\/(complaints-|notices-admin|blood-alert|idcard-|verify-admin|admin-|preferences|subscribe|unsubscribe|poll-vote|result-scan|deploy-notify|push-batch)/;
function isSensitiveRequest(request) {
  try {
    if (request.headers.has('x-admin-key') || request.headers.has('authorization')) return true;
    return NO_CACHE_API.test(new URL(request.url).pathname);
  } catch (e) { return true; }
}

async function networkFirstWithCacheFallback(request) {
  if (isSensitiveRequest(request)) return fetch(request);
  const cache = await caches.open(API_CACHE);
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok) {
      cache.put(request, fresh.clone()).catch(() => {});
    }
    return fresh;
  } catch (e) {
    const cached = await cache.match(request);
    if (cached) return cached;
    return new Response(
      JSON.stringify({ offline: true, error: 'ইন্টারনেট সংযোগ নেই এবং এই তথ্যের আগের কোনো কপিও সংরক্ষিত নেই।' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

async function handleAudioRequest(request) {
  const cleanUrl = request.url.split('#')[0];
  const cache = await caches.open(AUDIO_CACHE);
  let fullResponse = await cache.match(cleanUrl);

  if (!fullResponse) {
    try {
      const fresh = await fetch(cleanUrl);
      if (fresh && fresh.ok) {
        await cache.put(cleanUrl, fresh.clone());
        fullResponse = fresh;
      } else {
        return fetch(request);
      }
    } catch (e) {
      return new Response('', { status: 504 });
    }
  }

  const rangeHeader = request.headers.get('range');
  if (!rangeHeader) return fullResponse.clone();

  const buffer = await fullResponse.clone().arrayBuffer();
  const size = buffer.byteLength;
  const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
  const start = match ? parseInt(match[1], 10) : 0;
  const end = match && match[2] ? Math.min(parseInt(match[2], 10), size - 1) : size - 1;
  const chunk = buffer.slice(start, end + 1);

  return new Response(chunk, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': fullResponse.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': String(chunk.byteLength)
    }
  });
}

async function mediaCacheFirst(request) {
  const cache = await caches.open(MEDIA_CACHE);
  const hit = await cache.match(request.url);
  if (hit) return hit;
  try {
    const res = await fetch(request);
    if (res && (res.status === 200 || res.type === 'opaque')) cache.put(request.url, res.clone()).catch(() => {});
    return res;
  } catch (e) {
    return Response.error();
  }
}

const _origRespondWith = FetchEvent.prototype.respondWith;
FetchEvent.prototype.respondWith = function (p) {
  const req = this.request;
  return _origRespondWith.call(this, Promise.resolve(p).catch(() => fetch(req).catch(() => Response.error())));
};

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  if (isNeverCache(url)) {
    event.respondWith(fetch(event.request));
    return;
  }

  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirstWithCacheFallback(event.request));
    return;
  }

  if (url.hostname === 'docs.google.com' && url.pathname.includes('/gviz/')) {
    event.respondWith(networkFirstWithCacheFallback(event.request));
    return;
  }

  if (event.request.destination === 'image' && url.origin !== self.location.origin) {
    event.respondWith(mediaCacheFirst(event.request));
    return;
  }

  if (event.request.headers.has('range') || /\.(mp3|m4a|ogg|wav|mp4|webm)$/i.test(url.pathname)) {
    event.respondWith(handleAudioRequest(event.request));
    return;
  }

  event.respondWith(staleWhileRevalidate(event.request));
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = {
      title: 'ছাগলধরা উচ্চ বিদ্যালয়',
      body: event.data ? event.data.text() : 'নতুন একটি আপডেট এসেছে।',
    };
  }

  const title = data.title || 'ছাগলধরা উচ্চ বিদ্যালয়';
  const options = {
    body: data.body || 'নতুন একটি নোটিশ প্রকাশিত হয়েছে।',
    icon: 'logo-192.png',
    badge: 'logo-192.png',
    vibrate: [200, 100, 200],
    data: { url: data.url || './school.html#cat8' },
  };

  const jitter = new Promise((resolve) => setTimeout(resolve, Math.floor(Math.random() * 45000)))
    .then(() => syncAll('push', { force: true }));
  event.waitUntil(Promise.all([
    self.registration.showNotification(title, options),
    jitter
  ]));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './school.html';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          if ('navigate' in client) {
            client.navigate(targetUrl).catch(() => {});
          }
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});

const MEDIA_CACHE = 'chs-media-cache-v1';
const SYNC_TAG = 'chs-full-sync';
const SYNC_TAG_CONT = 'chs-full-sync-continue';
const PERIODIC_TAG = 'chs-periodic-sync';
const SYNC_MIN_GAP_MS = 10 * 60 * 1000;
const SYNC_BUDGET_MS = 4 * 60 * 1000;
const MAX_FILE_BYTES = 40 * 1024 * 1024;
const AUDIO_ON_CELLULAR = false;

const SYNC_SHEETS = [
  'Routine', 'BoardResults', 'BoardResultLink', 'StudentCount', 'Holidays',
  'Teachers', 'Talents', 'Gallery', 'Downloads', 'About', 'Contact',
  'Events', 'Alumni', 'Banner', 'Messages', 'FeePayment', 'PollConfig'
];
const GVIZ_SHEET_ID = '1EtLGoXIu6UbG_ELcbpXOILHObG3uySy9dzLtVCMmJoM';
const GVIZ_TABS = ['Form responses 1'];
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Tiro+Bangla:ital@0;1&family=Hind+Siliguri:wght@400;500;600;700&family=Dancing+Script:wght@500;600;700&family=Atma:wght@400;500;600;700&display=swap';

const EXTRA_ASSETS = [
  './CHS.webp', './CHS1.webp', './CHS2.webp', './CHS3.webp', './CHS4.webp', './CHS5.webp', './CHS6.webp', './CHS7.webp',
  './CHS.jpg', './CHS1.jpg', './CHS2.jpg', './CHS3.jpg', './CHS4.jpg', './CHS5.jpg', './CHS6.jpg', './CHS7.jpg',
  './logo.webp', './logo-3000.webp', './logo-3000.jpg', './zihad.webp', './zihad.jpg'
];
const SYNC_SONGS = ['./song0-intro.mp3', './song1.mp3', './song2.mp3', './song3.mp3', './song4.mp3', './song5.mp3', './zar.mp3'];

function siteUrl(p) { return new URL(p, self.location.href).href; }
function statusUrl() { return siteUrl('/__chs_sync_status__'); }

async function readSyncStatus() {
  try {
    const c = await caches.open(API_CACHE);
    const r = await c.match(statusUrl());
    return r ? await r.json() : null;
  } catch (e) { return null; }
}
async function writeSyncStatus(obj) {
  try {
    const c = await caches.open(API_CACHE);
    await c.put(statusUrl(), new Response(JSON.stringify(obj), { headers: { 'Content-Type': 'application/json' } }));
  } catch (e) {}
}
async function broadcastSync(msg) {
  try {
    const list = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
    list.forEach((c) => c.postMessage(msg));
  } catch (e) {}
}

function isMeteredConnection() {
  try {
    const c = self.navigator && self.navigator.connection;
    return !!(c && (c.saveData || c.type === 'cellular'));
  } catch (e) { return false; }
}

function driveFileId(v) {
  const m = String(v).match(/\/d\/([a-zA-Z0-9_-]+)/) || String(v).match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return m && m[1];
}
function cleanHttpUrl(v) {
  try {
    const u = new URL(String(v).trim(), self.location.origin + '/');
    return (u.protocol === 'http:' || u.protocol === 'https:') ? u.href : '';
  } catch (e) { return ''; }
}

function collectMediaUrls(rows, imgSet, fileSet) {
  rows.forEach((r) => {
    if (!r || typeof r !== 'object') return;
    Object.keys(r).forEach((k) => {
      const v = r[k];
      if (!v || typeof v !== 'string') return;
      const key = k.trim();
      if (key === 'PhotoURL') {
        const id = driveFileId(v);
        const u = id ? `https://drive.google.com/thumbnail?id=${id}&sz=w1000` : cleanHttpUrl(v);
        if (u) imgSet.add(u);
      } else if (key === 'FileURL') {
        const id = driveFileId(v);
        const u = id ? `https://drive.google.com/uc?export=download&id=${id}` : cleanHttpUrl(v);
        if (u) fileSet.add(u);
      }
    });
  });
}
function trimmedKeys(r) {
  const o = {};
  Object.keys(r || {}).forEach((k) => { o[k.trim()] = r[k]; });
  return o;
}

async function pool(items, n, fn) {
  let i = 0;
  const workers = Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) { const item = items[i++]; await fn(item); }
  });
  await Promise.all(workers);
}

async function fetchAndStore(cache, url, isFile) {
  try {
    const res = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (!res.ok) throw new Error('http ' + res.status);
    if (isFile) {
      if (/text\/html/i.test(res.headers.get('content-type') || '')) throw new Error('html');
      if ((parseInt(res.headers.get('content-length'), 10) || 0) > MAX_FILE_BYTES) throw new Error('big');
    }
    await cache.put(url, res);
  } catch (e) {
    if (isFile || !(e instanceof TypeError)) throw e;
    const res = await fetch(url, { mode: 'no-cors' });
    await cache.put(url, res);
  }
}

async function runSync(reason, opts) {
  const prev = await readSyncStatus();
  if (!opts.force && prev && prev.state === 'done' && prev.finishedAt &&
      Date.now() - prev.finishedAt < SYNC_MIN_GAP_MS && (!opts.audio || prev.audioDone)) {
    return { complete: true, skipped: true };
  }

  const started = Date.now();
  const deadline = started + SYNC_BUDGET_MS;
  const st = {
    state: 'running', reason, startedAt: started, done: 0, total: 0, failed: 0, skipped: 0,
    finishedAt: (prev && prev.finishedAt) || 0, audioDone: !!(prev && prev.audioDone)
  };
  await writeSyncStatus(st);
  broadcastSync(Object.assign({ type: 'CHS_SYNC' }, st));

  let timedOut = false;
  let dataFailed = 0;
  const addTotal = (n) => { st.total += n; };
  const tick = () => { st.done++; broadcastSync(Object.assign({ type: 'CHS_SYNC' }, st)); };

  const run = async (fn, hard) => {
    if (Date.now() > deadline) { timedOut = true; return; }
    try { await fn(); }
    catch (e) { if (hard) st.failed++; else st.skipped++; }
    finally { tick(); }
  };

  const api = await caches.open(API_CACHE);
  const staticCache = await caches.open(STATIC_CACHE);
  const media = await caches.open(MEDIA_CACHE);
  const imgs = new Set();
  const files = new Set();
  let pollQuestion = '';

  const dataJobs = SYNC_SHEETS.map((name) => async () => {
    const url = siteUrl('/api/site-data?sheet=' + encodeURIComponent(name));
    const res = await fetch(url, { cache: 'reload' });
    if (!res.ok) throw new Error('http ' + res.status);
    const copy = res.clone();
    const rows = await res.json();
    if (!Array.isArray(rows)) throw new Error('shape');
    await api.put(url, copy);
    collectMediaUrls(rows, imgs, files);
    if (name === 'PollConfig') {
      const hit = rows.map(trimmedKeys).find((r) => String(r.Question || '').trim());
      if (hit) pollQuestion = String(hit.Question).trim();
    }
  });
  dataJobs.push(async () => {
    const url = siteUrl('/api/notices-list');
    const res = await fetch(url, { cache: 'reload' });
    if (!res.ok) throw new Error('http ' + res.status);
    await api.put(url, res);
  });
  GVIZ_TABS.forEach((tab) => dataJobs.push(async () => {
    const url = `https://docs.google.com/spreadsheets/d/${GVIZ_SHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(tab)}`;
    const res = await fetch(url, { cache: 'reload' });
    if (!res.ok) throw new Error('http ' + res.status);
    await api.put(url, res);
  }));
  addTotal(dataJobs.length);
  await pool(dataJobs, 4, async (job) => {
    const before = st.failed;
    await run(job, true);
    if (st.failed > before) dataFailed++;
  });
  if (pollQuestion) {
    addTotal(1);
    await run(async () => {
      const url = siteUrl('/api/poll-results?question=' + encodeURIComponent(pollQuestion));
      const res = await fetch(url, { cache: 'reload' });
      if (!res.ok) throw new Error('http ' + res.status);
      await api.put(url, res);
    }, false);
  }

  addTotal(CORE_ASSETS.length + 1);
  await pool(CORE_ASSETS, 4, (rel) => run(async () => {
    const url = siteUrl(rel);
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error('http ' + res.status);
    if (!res.redirected) await staticCache.put(url, res);
  }, true));
  await run(async () => {
    const res = await fetch(FONT_CSS);
    if (!res.ok) throw new Error('http ' + res.status);
    const copy = res.clone();
    const css = await res.text();
    await staticCache.put(FONT_CSS, copy);
    const fontUrls = Array.from(css.matchAll(/url\((https:\/\/[^)]+)\)/g)).map((m) => m[1]);
    await pool(fontUrls, 4, async (fu) => {
      if (await staticCache.match(fu)) return;
      const fr = await fetch(fu);
      if (fr.ok) await staticCache.put(fu, fr);
    });
  }, true);
  addTotal(EXTRA_ASSETS.length);
  await pool(EXTRA_ASSETS, 4, (rel) => run(async () => {
    const url = siteUrl(rel);
    if (await staticCache.match(url)) return;
    const res = await fetch(url);
    if (!res.ok) throw new Error('http ' + res.status);
    await staticCache.put(url, res);
  }, false));

  const imgList = Array.from(imgs);
  const fileList = Array.from(files);
  addTotal(imgList.length + fileList.length);
  const targetCache = (url) => (new URL(url).origin === self.location.origin ? staticCache : media);
  await pool(imgList, 4, (url) => run(async () => {
    const c = targetCache(url);
    if (await c.match(url)) return;
    await fetchAndStore(c, url, false);
  }, false));
  await pool(fileList, 2, (url) => run(async () => {
    const c = targetCache(url);
    if (await c.match(url)) return;
    await fetchAndStore(c, url, true);
  }, false));

  if (dataFailed === 0 && !timedOut) {
    try {
      const keep = new Set([...imgList, ...fileList]);
      const keys = await media.keys();
      for (const req of keys) {
        if (!keep.has(req.url)) await media.delete(req);
      }
    } catch (e) {}
  }

  const audioCache = await caches.open(AUDIO_CACHE);
  if (opts.audio || AUDIO_ON_CELLULAR || !isMeteredConnection()) {
    addTotal(SYNC_SONGS.length);
    for (const rel of SYNC_SONGS) {
      await run(async () => {
        const url = siteUrl(rel);
        if (await audioCache.match(url)) return;
        const res = await fetch(url);
        if (!res.ok) throw new Error('http ' + res.status);
        await audioCache.put(url, res);
      }, true);
    }
  }
  let audioAll = true;
  for (const rel of SYNC_SONGS) {
    if (!(await audioCache.match(siteUrl(rel)))) { audioAll = false; break; }
  }
  st.audioDone = audioAll;

  const complete = !timedOut && st.failed === 0;
  st.state = complete ? 'done' : 'partial';
  if (complete) st.finishedAt = Date.now();
  await writeSyncStatus(st);
  await broadcastSync(Object.assign({ type: 'CHS_SYNC' }, st));
  return { complete };
}

let runningSync = null;
function syncAll(reason, opts) {
  if (runningSync) return runningSync;
  runningSync = runSync(reason, opts || {})
    .catch((e) => ({ complete: false, error: String((e && e.message) || e) }))
    .finally(() => { runningSync = null; });
  return runningSync;
}
async function scheduleRetry() {
  try { await self.registration.sync.register(SYNC_TAG_CONT); } catch (e) {}
}

self.addEventListener('sync', (event) => {
  if (event.tag === SYNC_TAG || event.tag === SYNC_TAG_CONT) {
    event.waitUntil(syncAll('sync', { force: true }).then((r) => {
      if (!r.complete) throw new Error('incomplete');
    }));
  }
});

self.addEventListener('periodicsync', (event) => {
  if (event.tag === PERIODIC_TAG) {
    event.waitUntil(syncAll('periodic', { force: true }).then((r) => { if (!r.complete) return scheduleRetry(); }));
  }
});

self.addEventListener('message', (event) => {
  const d = event.data || {};
  if (d.type === 'CHS_SYNC_NOW') {
    event.waitUntil(
      syncAll(d.reason || 'page', { force: !!d.force, audio: !!d.audio }).then((r) => {
        if (!r.complete) return scheduleRetry();
      })
    );
  }
});

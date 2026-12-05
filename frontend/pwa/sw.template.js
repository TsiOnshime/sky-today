/* Offline service worker. The build fills in VERSION and PRECACHE (see vite-plugin-offline.js).
   It caches only our own static files. It never touches /api/ or any other origin,
   and it stores nothing about the user. */
const VERSION = '__VERSION__';
const CACHE = 'shell-' + VERSION;
const PRECACHE = __PRECACHE__;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Audio is requested with Range headers; answer them from the cached file so playback works offline.
async function serveRange(request, cached) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
  if (!m || (m[1] === '' && m[2] === '')) return cached;
  const buf = await cached.arrayBuffer();
  const size = buf.byteLength;
  const start = m[1] === '' ? Math.max(size - Number(m[2]), 0) : Number(m[1]);
  const end = m[1] === '' || m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  if (start > end || start >= size) {
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
  }
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': cached.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
      'Content-Length': String(end - start + 1),
    },
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // never touch other origins
  if (url.pathname.startsWith('/api/')) return; // never cache or intercept the API (FR-AI, issue #5)

  event.respondWith(
    (async () => {
      // Screens switch through state, so every page load is the one app shell.
      const hit = await caches.match(req.mode === 'navigate' ? '/index.html' : req, { ignoreSearch: true });
      if (!hit) return fetch(req);
      return req.headers.has('range') ? serveRange(req, hit) : hit;
    })(),
  );
});

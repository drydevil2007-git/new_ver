/*
 * DaneshYar offline service worker (vanilla, no build step, no external dependencies).
 *
 * Scope of responsibility:
 *   - Precache a tiny app shell on install: /, /courses, /lessons, /offline, manifest, favicon.
 *   - Navigations: network-first, cache successful 200 HTML, fall back to cached page or /offline.
 *   - Static assets (/_next/static, /fonts, /katex, /images): cache-first, fill cache from network,
 *     bounded so the cache cannot grow without limit.
 *   - Everything else is left alone: non-GET requests, cross-origin requests (Firebase Auth /
 *     Firestore, Sentry, analytics, etc.), /api/* routes and /sw.js itself are never intercepted.
 */

const CACHE_NAME = 'danshyar-offline-v1';
const CACHE_PREFIX = 'danshyar-offline-';
const OFFLINE_URL = '/offline';

const PRECACHE_URLS = [
  '/',
  '/courses',
  '/lessons',
  '/offline',
  '/manifest.webmanifest',
  '/favicon.svg',
];

const STATIC_ASSET_PREFIXES = ['/_next/static/', '/fonts/', '/katex/', '/images/'];

// Keep the total number of cached entries bounded (precache entries are protected).
const MAX_CACHE_ENTRIES = 150;

self.addEventListener('install', (event) => {
  event.waitUntil(precacheAppShell());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Same-origin only: Firebase Auth/Firestore, Sentry, analytics and any other
  // third-party requests are never touched by this worker.
  if (url.origin !== self.location.origin) return;

  // Never intercept API routes or the service worker script itself.
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return;
  if (url.pathname === '/sw.js') return;

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }

  if (isStaticAsset(url.pathname)) {
    event.respondWith(cacheFirst(request));
  }

  // Other same-origin GET requests (Next.js RSC payloads, manifest, etc.) fall
  // through to the browser's default network handling.
});

async function precacheAppShell() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.all(
    PRECACHE_URLS.map(async (url) => {
      try {
        const response = await fetch(new Request(url, { cache: 'reload' }));
        if (!response || !response.ok || response.redirected) return;
        await cache.put(url, response);
      } catch {
        // A single unavailable precache URL must not block service worker installation.
      }
    })
  );
}

function isStaticAsset(pathname) {
  return STATIC_ASSET_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isCacheableHtml(response) {
  if (!response || response.status !== 200 || response.type !== 'basic' || response.redirected) {
    return false;
  }
  const contentType = response.headers.get('content-type') || '';
  return contentType.toLowerCase().includes('text/html');
}

function isCacheableAsset(response) {
  return Boolean(response) && response.status === 200 && response.type === 'basic' && !response.redirected;
}

function matchCache(cache, key) {
  return cache.match(key, { ignoreVary: true });
}

async function handleNavigation(request) {
  const cache = await caches.open(CACHE_NAME);

  try {
    const response = await fetch(request);
    if (isCacheableHtml(response)) {
      try {
        await cache.put(request, response.clone());
        await trimCache(cache);
      } catch {
        // Caching is best-effort; still return the live response.
      }
    }
    return response;
  } catch {
    const cachedPage = await matchCachedPage(cache, request);
    if (cachedPage) return cachedPage;

    const offlinePage = (await matchCache(cache, OFFLINE_URL)) || (await matchCache(cache, '/offline.html'));
    if (offlinePage) return offlinePage;

    return new Response(
      '<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>آفلاین | دانشیار</title></head><body><h1>اتصال اینترنت قطع است</h1><p>لطفاً اتصال خود را بررسی کنید و دوباره تلاش کنید.</p></body></html>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

async function matchCachedPage(cache, request) {
  const exact = await matchCache(cache, request);
  if (exact) return exact;

  try {
    const { pathname } = new URL(request.url);
    const byPath = await matchCache(cache, pathname);
    if (byPath) return byPath;
  } catch {
    // Fall through to the offline page.
  }

  return undefined;
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await matchCache(cache, request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (isCacheableAsset(response)) {
      try {
        await cache.put(request, response.clone());
        await trimCache(cache);
      } catch {
        // Ignore cache write failures and still return the network response.
      }
    }
    return response;
  } catch {
    return new Response('', { status: 504, statusText: 'Offline' });
  }
}

async function trimCache(cache) {
  const keys = await cache.keys();
  if (keys.length <= MAX_CACHE_ENTRIES) return;

  const protectedPaths = new Set(PRECACHE_URLS);
  const removable = keys.filter((key) => {
    try {
      return !protectedPaths.has(new URL(key.url).pathname);
    } catch {
      return true;
    }
  });

  const overflow = keys.length - MAX_CACHE_ENTRIES;
  await Promise.all(removable.slice(0, overflow).map((key) => cache.delete(key)));
}

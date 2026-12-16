/* 由 scripts/build.js 生成，请勿手改 */
const CACHE = 'pulifang-pgiblf';
const PRECACHE = [
  "assets/css/style.css?v=pgiblf",
  "assets/js/main.js?v=pgiblf",
  "assets/img/hero-storefront-1920.webp",
  "assets/img/hero-storefront-1600.webp",
  "assets/img/hero-storefront-960.webp"
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // 单张失败不影响安装
    await Promise.all(PRECACHE.map(u => c.add(u).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

const STATIC = /\.(?:webp|jpg|jpeg|png|gif|svg|css|js|woff2?)$/i;

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (STATIC.test(url.pathname)) {
    // 图片/CSS/JS：cache-first，问号后的版本号参与匹配（换版本即换缓存键）
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res && res.ok) c.put(req, res.clone());
        return res;
      } catch (err) {
        const fallback = await c.match(req, { ignoreSearch: true });
        if (fallback) return fallback;
        throw err;
      }
    })());
    return;
  }

  // 页面：network-first，断网/超时回退缓存
  if (req.mode === 'navigate' || /\.html?$/i.test(url.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const res = await fetch(req);
        if (res && res.ok) c.put(req, res.clone());
        return res;
      } catch (err) {
        const hit = await c.match(req, { ignoreSearch: true });
        return hit || (await c.match('index.html')) || Response.error();
      }
    })());
  }
});

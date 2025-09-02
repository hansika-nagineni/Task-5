const CACHE_NAME = 'mini-shop-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js'
  // images from external CDN are not cached here — add if hosted locally
];

self.addEventListener('install', (evt)=>{
  evt.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (evt)=>{
  evt.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => {
      if(k !== CACHE_NAME) return caches.delete(k);
    })))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (evt)=>{
  // network-first for API/images, cache-first for static
  const req = evt.request;
  if(req.method !== 'GET') return;
  evt.respondWith(
    caches.match(req).then(cached => {
      if(cached) return cached;
      return fetch(req).then(res => {
        // optionally cache same-origin navigations/static
        if(req.url.startsWith(self.location.origin) && res.ok){
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy));
        }
        return res;
      }).catch(()=>cached || new Response('Offline', {status:503}));
    })
  );
});

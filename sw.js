// KOMUTAN Service Worker — offline destek
const CACHE = 'komutan-v2';
const CORE = [
    './komutan.html',
    './manifest.json',
    './icon-192.svg',
    './icon-512.svg',
];

// Kurulum: temel dosyaları cache'e al
self.addEventListener('install', e => {
    e.waitUntil(
        caches.open(CACHE).then(c => c.addAll(CORE))
    );
    self.skipWaiting();
});

// Aktivasyon: eski cache'leri temizle
self.addEventListener('activate', e => {
    e.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
        )
    );
    self.clients.claim();
});

// Fetch: önce cache, yoksa network, o da yoksa offline sayfası
self.addEventListener('fetch', e => {
    e.respondWith(
        caches.match(e.request).then(cached => {
            if (cached) return cached;
            return fetch(e.request).then(res => {
                // Başarılı yanıtları cache'e ekle
                if (res && res.status === 200 && e.request.method === 'GET') {
                    const clone = res.clone();
                    caches.open(CACHE).then(c => c.put(e.request, clone));
                }
                return res;
            }).catch(() => {
                // Tamamen offline — ana sayfayı göster
                if (e.request.mode === 'navigate') {
                    return caches.match('./komutan.html');
                }
            });
        })
    );
});

const CACHE_NAME = 'penny-cache-v1';

const FILES_TO_CACHE = [
    './',
    './index.html',
    './dashboard.html',
    './wallets.html',
    './categories.html',
    './transactions.html',
    './login.html',
    './register.html',
    './offline.html',
    './style.css',
    './config.js',
    './api.js',
    './ui.js',
    './auth.js',
    './wallets.js',
    './categories.js',
    './transactions.js',
    './dashboard.js',
    './pwa.js',
    './manifest.json'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(FILES_TO_CACHE);
        })
    );

    self.skipWaiting();
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );
        })
    );

    self.clients.claim();
});

self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);

    if (request.method !== 'GET' || url.origin !== self.location.origin) {
        return;
    }

    if (url.pathname.includes('/api/')) {
        return;
    }

    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).then(response => {
                return response;
            }).catch(() => {
                return caches.match(request).then(cachedPage => {
                    return cachedPage || caches.match('./offline.html');
                });
            })
        );

        return;
    }

    event.respondWith(
        caches.match(request).then(cachedFile => {
            if (cachedFile) {
                return cachedFile;
            }

            return fetch(request).then(response => {
                if (response.ok) {
                    const responseCopy = response.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(request, responseCopy);
                    });
                }

                return response;
            });
        })
    );
});
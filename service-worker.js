// ═══════════════════════════════════════════════════════════
// SERVICE WORKER - Enhanced Version
// ═══════════════════════════════════════════════════════════

const CACHE_NAME = 'nousheen-life-tracker-v5';

const urlsToCache = [
  './',
  './index.html',
  './app.js',
  './manifest.json'
];

// Install: cache files
self.addEventListener('install', event => {
  console.log('📦 Installing Service Worker...');
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('✅ Caching app files');
      return cache.addAll(urlsToCache);
    })
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', event => {
  console.log('🔄 Activating Service Worker...');
  event.waitUntil(
    caches.keys().then(names =>
      Promise.all(
        names.map(name => {
          if (name !== CACHE_NAME) {
            console.log('🗑️ Deleting old cache:', name);
            return caches.delete(name);
          }
        })
      )
    )
  );
  self.clients.claim();
  console.log('✅ Service Worker activated!');
});

// Fetch: serve from cache first
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(res => res || fetch(event.request))
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', event => {
  console.log('🔔 Notification clicked');
  event.notification.close();
  event.waitUntil(clients.openWindow('/'));
});

console.log('✅ Service Worker loaded');

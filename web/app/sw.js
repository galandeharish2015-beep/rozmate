self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('rozmate-app-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));

// RozMate 3.1 UI refresh

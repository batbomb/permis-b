// Généré par tools/build.py : ne pas modifier service-worker.js à la main.
const CACHE='permisb-__V__';
const FICHIERS=__FILES__;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FICHIERS.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('permisb-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin) return;
  // La page vient du réseau quand il répond (sinon du cache) ; le reste, versionné, vient du cache.
  if(e.request.mode==='navigate') return e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>r.ok?r:caches.match('index.html').then(c=>c||r)).catch(()=>caches.match('index.html')));
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});

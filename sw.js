const CACHE='minddrop-v3.0';
const ASSETS=['./','./index.html','./style.css','./app.js','./models.js','./model-worker.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./maskable-512.png'];
const RUNTIME='minddrop-runtime-v2';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(path=>new Request(path,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('minddrop-')&&k!==CACHE&&k!==RUNTIME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET')return;
 if(u.hostname==='cdn.jsdelivr.net'&&u.pathname.startsWith('/npm/')){
   e.respondWith(caches.open(RUNTIME).then(async c=>{const cached=await c.match(e.request);if(cached)return cached;const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r}));return;
 }
 if(u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&r.type==='basic'){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(e.request,copy)))}return r}).catch(async()=>{const cached=await caches.match(e.request);return cached||(e.request.mode==='navigate'?await caches.match('./index.html'):Response.error())}));
});


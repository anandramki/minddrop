const CACHE='minddrop-v4.1';
const ASSETS=['./','./index.html','./style.css','./app.js','./proactive.js','./models.js','./model-worker.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./maskable-512.png'];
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


async function localCounts(){return new Promise(resolve=>{const r=indexedDB.open('minddrop',1);r.onerror=()=>resolve(null);r.onupgradeneeded=()=>r.result.createObjectStore('captures',{keyPath:'id'});r.onsuccess=()=>{const db=r.result;try{const q=db.transaction('captures','readonly').objectStore('captures').getAll();q.onerror=()=>{db.close();resolve(null)};q.onsuccess=()=>{const all=q.result,now=new Date(),same=d=>new Date(d).toDateString()===now.toDateString(),t=all.flatMap(r=>r.thoughts||[]),active=t.filter(x=>x.type==='Open loop'&&!x.resolved);db.close();resolve({drops:all.filter(r=>same(r.created)).length,open:active.length,waiting:active.filter(x=>x.action?.status==='Waiting').length})}}catch{db.close();resolve(null)}}})}
self.addEventListener('push',e=>e.waitUntil((async()=>{let p={};try{p=e.data?.json()||{}}catch{}const k=p.kind||'evening',titles={morning:'Your morning briefing',evening:'Your daily digest',overdue:'Review outstanding actions',weekly:'Your weekly reflection',monday:'Monday priorities',test:'MindDrop notification test'};let body=k==='test'?'Your push notification arrived.':'Tap to review your MindDrop briefing.';if(p.privacy===false&&k!=='test'){const c=await localCounts();if(c)body=k==='evening'?c.drops+' drops today · '+c.open+' outstanding actions':c.open+' outstanding · '+c.waiting+' waiting';}await self.registration.showNotification(titles[k]||'MindDrop',{body,icon:'./icon-192.png',badge:'./icon-192.png',tag:'minddrop-'+k,data:{route:k==='evening'||k==='weekly'?'insights':'actions',kind:k}})})()));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{const kind=e.notification.data?.kind,route=e.notification.data?.route==='insights'?'insights':'actions',url=new URL('./',self.registration.scope);if(kind==='weekly')url.searchParams.set('review','week');else if(kind==='evening')url.searchParams.set('review','day');else if(kind==='overdue')url.searchParams.set('review','overdue');url.hash=route;const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});const c=clients.find(x=>x.url.startsWith(self.registration.scope));if(c){await c.navigate(url.href);await c.focus()}else await self.clients.openWindow(url.href)})())});

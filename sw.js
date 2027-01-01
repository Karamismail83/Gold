const CACHE='gold-pwa-v3-dhahabi';
const STATIC=['./icon-dhahabi-192.svg','./icon-dhahabi-512.svg','./icon-dhahabi-maskable.svg','./manifest-dhahabi.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(STATIC)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;
 const url=new URL(req.url);if(url.origin!==location.origin)return; /* live prices: network only */
 const isStatic=/\.(?:svg|png|jpg|jpeg|webp|ico|css|woff2?)$/.test(url.pathname);
 if(isStatic){e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c))}return r})));return}
 /* HTML, manifest and shared data: network-first so publishes/gate/data stay fresh */
 e.respondWith(fetch(req).then(r=>{if(r.ok&&(req.mode==='navigate'||url.pathname.endsWith('.json')||url.pathname.endsWith('.webmanifest'))){const c=r.clone();caches.open(CACHE).then(x=>x.put(req,c))}return r}).catch(()=>caches.match(req).then(hit=>hit||(req.mode==='navigate'?caches.match('./'):Response.error()))));
});

// Permite abrir la app sin internet. Primero busca la versión nueva; si no hay red, usa la guardada.
const C='movimientos-1';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','config.js','base.js','lector.js','manifest.json','icono-192.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(e.request.method!='GET'||!(u.origin==location.origin||/^(www\.gstatic|fonts\.(gstatic|googleapis))\.com$/.test(u.hostname)))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});

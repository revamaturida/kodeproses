/* Service worker: membuat aplikasi bisa dibuka tanpa internet setelah pernah dibuka sekali.
   Berkas aplikasi: coba jaringan dulu (agar pembaruan langsung terpakai), cadangan dari cache.
   Pustaka dari internet (Excel, PDF, font): cache lebih dulu karena versinya tetap. */
const CACHE='kp-v11';
const CORE=['./','index.html','css/style.css?v=11','js/app.js?v=11','js/data.js?v=11','js/logo.js?v=11','manifest.webmanifest','assets/logo-asli.png','assets/logo-putih.png','assets/favicon.png','assets/ttd.png','assets/icon-192.png','assets/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin){
  e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):undefined))));
 }else{
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})));
 }});

/* AMPL Performance Hub - service worker. App shell offline; data is cached by the app itself (localStorage). */
const V='ampl-shell-v11';const SHELL=['./','index.html','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL).catch(()=>{})).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const CDN=/^https:\/\/(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return; const u=new URL(r.url);
  if(/script\.google(usercontent)?\.com$/.test(u.hostname)) return; /* backend: never cached here */
  if(/\.(mp4|webm|jpg)$/i.test(u.pathname)) return; /* video wallpaper: let the browser stream and cache it (range requests) */
  if(r.mode==='navigate'){ e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put('index.html',cp));return res;}).catch(()=>caches.match('index.html').then(m=>m||caches.match('./')))); return; }
  if(u.origin===location.origin||CDN.test(r.url)){ e.respondWith(caches.open(V).then(c=>c.match(r).then(hit=>{ const net=fetch(r).then(res=>{ if(res&&(res.ok||res.type==='opaque')) c.put(r,res.clone()); return res; }).catch(()=>hit); return hit||net; }))); }
});
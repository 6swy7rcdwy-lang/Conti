const C='conti-v112';
const SHELL=['./','index.html','app.js?v='+C,'head.js?v='+C,'style.css?v='+C,'tipo.css?v='+C,'soft.css?v='+C,'anim.css?v='+C,'manifest.webmanifest','icon.svg','icon-180.png','icon-192.png','icon-512.png',
  'fonts/poppins-latin-500-normal.woff2','fonts/poppins-latin-600-normal.woff2','fonts/poppins-latin-700-normal.woff2','fonts/inter-latin-400-normal.woff2','fonts/inter-latin-500-normal.woff2','fonts/inter-latin-600-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Solo file dell'app: i dati (Supabase, Google, Anthropic) non passano mai dalla cache.
self.addEventListener('fetch',e=>{const r=e.request;const u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('version.json'))return;
  if(r.mode==='navigate'){e.respondWith(fetch(r.url,{cache:'no-store',credentials:'same-origin'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(h=>h||caches.match('index.html'))));return}
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(r);const net=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>hit||Response.error());return hit||net}))});

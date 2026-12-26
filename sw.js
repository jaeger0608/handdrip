// 앱 화면만 저장한다. 기록은 IndexedDB에 있고 여기서 건드리지 않는다.
const APP='drip-app-1',FONT='drip-font-1',FILES=['./','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('drip-')&&n!==APP&&n!==FONT).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const net=async r=>{const a=await fetch(r);if(a.ok)(await caches.open(APP)).put('./',a.clone());return a};
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(r.mode==='navigate'){const n=net(r);e.waitUntil(n.catch(()=>{}));
    e.respondWith((async()=>{const c=await caches.match('./',{cacheName:APP});if(!c)return n;return Promise.race([n.then(a=>a.ok?a:c).catch(()=>c),new Promise(s=>setTimeout(()=>s(c),2500))])})());return}
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.open(FONT).then(async c=>{const m=await c.match(r);if(m)return m;const a=await fetch(r);if(a.ok||a.type==='opaque')c.put(r,a.clone());return a}));
  else if(u.origin===location.origin)e.respondWith(caches.match(r,{cacheName:APP}).then(m=>m||fetch(r)));
});

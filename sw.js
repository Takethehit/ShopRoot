const CACHE="shoproot-v5";
const FILES=["./","index.html","style.css","premium.css","manifest.json","icon.svg","db.js","app.js","stock.js","products.js","sell.js","extras.js","stock2.js","vault2.js","product2.js","gold.js","more.js","tools.js","plans.js","firebase-config.js","cloud.js","account2.js"];
self.addEventListener("install",e=>{
e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))));
self.skipWaiting();
});
self.addEventListener("activate",e=>{
e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
const r=e.request;
if(r.method!=="GET")return;
const u=new URL(r.url);
if(u.origin!==location.origin)return;
e.respondWith(
fetch(r).then(res=>{
if(res&&res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy))}
return res;
}).catch(()=>caches.match(r).then(m=>m||caches.match("index.html")))
);
});

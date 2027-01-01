const CACHE='fci-materials-v23';
const CORE=['./','./index.html','./style.css?v=18','./app.js?v=21','./boost.js?v=2','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE),hit=await cache.match(req);
    if(hit&&url.search.startsWith('?v='))return hit;
    const net=fetch(req).then(res=>{if(res.ok)cache.put(req,res.clone());return res});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net.catch(async()=>(req.mode==='navigate'&&await cache.match('./index.html'))||Response.error());
  })());
});

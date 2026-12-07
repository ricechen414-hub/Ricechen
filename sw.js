const CACHE = 'tokyo-sakura-2027-v1.1';
const PREFIX = 'tokyo-sakura-2027-';
const scope = self.registration.scope;
const shell = new URL('index.html', scope).href;
const assets = ['index.html','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png'].map(p=>new URL(p,scope).href);
self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.add(new Request(shell,{cache:'reload'}));
    await Promise.allSettled(assets.slice(1).map(url=>cache.add(new Request(url,{cache:'reload'}))));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event=>event.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', event=>{
  const req=event.request, url=new URL(req.url);
  if(req.method!=='GET')return;
  if(req.mode==='navigate' && url.href.startsWith(scope)){
    event.respondWith((async()=>{
      try {const res=await fetch(req); if(res.ok)return res;} catch(e){}
      return (await caches.match(shell)) || new Response('請先連線開啟旅行 App',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
    })());return;
  }
  if(!assets.includes(url.href)&&!['fonts.googleapis.com','fonts.gstatic.com'].includes(url.hostname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE), hit=await cache.match(req);
    if(hit)return hit;
    const res=await fetch(req);
    if(res.ok||res.type==='opaque')await cache.put(req,res.clone());
    return res;
  })());
});

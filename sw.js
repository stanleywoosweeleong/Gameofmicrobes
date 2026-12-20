/* Scoped offline shell for Game of Microbes. Network-first ensures updates
   deployed to GitHub Pages aren't hidden by a stale service-worker cache; on a weak signal the
   saved copy is used after NET_WAIT so the game still opens quickly. */
const PREFIX="gameofmicrobes-shell-";
const CACHE=PREFIX+"v0.6.7";
const NET_WAIT=3500; // ms to wait for the network before using the offline copy
const ROOT=new URL("./",self.location.href);
const files=["./","index.html","manifest.webmanifest","icons/game-192.png","icons/game-512.png","icons/game-maskable-512.png","icons/apple-touch-icon.png","icons/favicon-32.png"];
const urls=files.map(p=>new URL(p,ROOT).href);
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{let cache=await caches.open(CACHE);await cache.addAll(urls.map(url=>new Request(url,{cache:"reload"})));await self.skipWaiting()})());
});
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{for(let key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim()})());
});
self.addEventListener("fetch",event=>{
 const req=event.request;if(req.method!=="GET")return;
 const url=new URL(req.url);
 if(url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 const canonical=new URL(url.pathname,ROOT.origin).href;
 const isGame=req.mode==="navigate"&&(url.pathname===ROOT.pathname||url.pathname===new URL("index.html",ROOT).pathname);
 if(!isGame&&!urls.includes(canonical))return;
 event.respondWith((async()=>{
   const cache=await caches.open(CACHE),key=isGame?ROOT.href:canonical;
   const net=fetch(req,{cache:"no-store"}).then(async response=>{if(response.ok)await cache.put(key,response.clone());return response});
   if(typeof event.waitUntil==="function")event.waitUntil(net.catch(()=>{}));
   let cached=await cache.match(key);
   if(!cached&&isGame)cached=await cache.match(new URL("index.html",ROOT).href);
   if(!cached){try{return await net}catch{return Response.error()}}
   // Weak signal: use the saved copy after a short wait; the network copy still refreshes the cache.
   return Promise.race([net.catch(()=>cached),new Promise(resolve=>setTimeout(()=>resolve(cached),NET_WAIT))]);
 })());
});

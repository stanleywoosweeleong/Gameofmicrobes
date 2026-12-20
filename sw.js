/* Scoped offline shell for Game of Microbes. Network-first ensures updates
   deployed to GitHub Pages aren't hidden by a stale service-worker cache. */
const PREFIX="gameofmicrobes-shell-";
const CACHE=PREFIX+"v0.6.3";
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
   const cache=await caches.open(CACHE);
   try{
     let response=await fetch(req,{cache:"no-store"});
     if(response.ok)await cache.put(isGame?ROOT.href:canonical,response.clone());
     return response;
   }catch{
     let cached=await cache.match(isGame?ROOT.href:canonical);
     if(!cached&&isGame)cached=await cache.match(new URL("index.html",ROOT).href);
     return cached||Response.error();
   }
 })());
});

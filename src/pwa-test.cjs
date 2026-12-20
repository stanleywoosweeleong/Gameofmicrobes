const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..');
const m=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'));
const base=new URL('https://stanleywoosweeleong.github.io/Gameofmicrobes/manifest.webmanifest');
assert.equal(new URL(m.id,base).href,'https://stanleywoosweeleong.github.io/Gameofmicrobes/');
assert.equal(new URL(m.scope,base).href,new URL(m.start_url,base).href);
assert.equal(m.display,'standalone');
for(const icon of [...m.icons,{src:'icons/apple-touch-icon.png',sizes:'180x180'}]){
 const file=fs.readFileSync(path.join(root,icon.src)),[w,h]=icon.sizes.split('x').map(Number);
 assert.equal(file.readUInt32BE(16),w);assert.equal(file.readUInt32BE(20),h);
}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert(html.includes('rel="manifest" href="./manifest.webmanifest"'));assert(html.includes('rel="apple-touch-icon" sizes="180x180"'));assert(html.includes('navigator.serviceWorker.register("./sw.js"'));
const callbacks={},stores=new Map();let connected=true,hang=false,claimed=false,skipped=false;
const cacheAPI={async open(k){if(!stores.has(k))stores.set(k,new Map());let s=stores.get(k);return {async addAll(reqs){for(const req of reqs)s.set(req.url,new Response('offline:'+req.url));},async match(k){return s.get(k)?.clone()},async put(k,r){s.set(k,r.clone())}}},async keys(){return [...stores.keys()]},async delete(k){return stores.delete(k)}};
stores.set('unrelated-cache',new Map());stores.set('gameofmicrobes-shell-old',new Map());
vm.runInNewContext(fs.readFileSync(path.join(root,'sw.js'),'utf8'),{URL,Request,Response,caches:cacheAPI,self:{location:{href:new URL('sw.js',base).href},addEventListener(k,v){callbacks[k]=v},async skipWaiting(){skipped=true},clients:{async claim(){claimed=true}}},setTimeout,fetch:async()=>{if(hang)return new Promise(()=>{});if(!connected)throw Error('offline');return new Response('fresh game')}});
const wait=async(name)=>{let promise;callbacks[name]({waitUntil(p){promise=p}});await promise};
const navigation=async(url)=>{let p;callbacks.fetch({request:{url,mode:'navigate',method:'GET'},respondWith(v){p=v},waitUntil(){}});return p?await p:undefined};
(async()=>{await wait('install');await wait('activate');assert(skipped&&claimed);assert(stores.has('unrelated-cache'));assert(!stores.has('gameofmicrobes-shell-old'));let online=await navigation(new URL('./',base).href);assert.equal(await online.text(),'fresh game');connected=false;let offline=await navigation(new URL('./',base).href);assert.equal(await offline.text(),'fresh game');connected=true;hang=true;let t0=Date.now(),slow=await navigation(new URL('./',base).href);assert.equal(await slow.text(),'fresh game');assert(Date.now()-t0<6000,'weak signal falls back to the saved copy');hang=false;assert.equal(await navigation('https://stanleywoosweeleong.github.io/microbescope/'),undefined);console.log('PASS: standalone manifest, stable scoped ID, icon dimensions, Apple metadata, network-first cache, offline fallback, weak-signal fallback and cache isolation')})().catch(e=>{console.error(e);process.exit(1)});

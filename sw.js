const CACHE_NAME = "pomogite-vpn-winter-studio-6";
const APP_SHELL = [
  "./","./index.html","./styles.css","./app.js","./manifest.webmanifest","./assets/icon.svg",
  ...Array.from({length:6},(_,i)=>"./assets/globe-data/part-"+String(i+1).padStart(2,"0")+".b64"),
  ...Array.from({length:4},(_,i)=>"./assets/train-data/part-"+String(i+1).padStart(2,"0")+".b64")
];
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_SHELL)));
  self.skipWaiting();
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    try{
      const response=await fetch(event.request);
      if(response.ok&&new URL(event.request.url).origin===self.location.origin)await cache.put(event.request,response.clone());
      return response;
    }catch(error){
      return (await cache.match(event.request))||Response.error();
    }
  })());
});
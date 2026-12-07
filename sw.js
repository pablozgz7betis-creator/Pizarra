// Red primero para la app (al reabrir siempre coge la última versión); caché primero para lo que tiene versión fija.
// No toca Firestore ni el inicio de sesión: esas peticiones van directas a Google.
const CACHE="stc-v1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
function put(req,res){if(res&&res.ok){const c=res.clone();caches.open(CACHE).then(ca=>ca.put(req,c));}return res;}
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  const fixed=(u.hostname==="www.gstatic.com"&&u.pathname.startsWith("/firebasejs/"))||u.hostname==="fonts.gstatic.com";
  if(fixed){e.respondWith(caches.match(r).then(c=>c||fetch(r).then(res=>put(r,res))));return;}
  if(u.origin===self.location.origin||u.hostname==="fonts.googleapis.com"){
    e.respondWith(fetch(r).then(res=>put(r,res)).catch(()=>caches.match(r).then(c=>c||(r.mode==="navigate"?caches.match("./"):Response.error()))));
  }
});

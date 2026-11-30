/* Offline cache for the HOD Action Tracker.
   - The page itself: network first (so a new deploy shows at once), cached copy when offline.
   - Versioned libraries (Firebase, Excel/Word readers, fonts): cached after first use.
   - Database traffic (Firestore, sign-in) is never touched here; Firestore keeps its own offline copy. */
const VERSION="hod-v2";
const SHELL=["/","/manifest.webmanifest","/icon.svg","/icon-192.png"];
const LIB_HOSTS=["cdnjs.cloudflare.com","fonts.gstatic.com","cdn.jsdelivr.net"];

self.addEventListener("install",e=>{
  e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).catch(()=>{}).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

const put=(req,res)=>{if(res&&(res.ok||res.type==="opaque")){const copy=res.clone();caches.open(VERSION).then(c=>c.put(req,copy)).catch(()=>{})}return res};

async function networkFirst(req,key){
  const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),6000);
  try{const res=await fetch(req,{signal:ctl.signal});clearTimeout(t);if(res.ok)put(key||req,res.clone());return res}
  catch(e){clearTimeout(t);const hit=await caches.match(key||req);if(hit)return hit;throw e}
}
async function cacheFirst(req){
  const hit=await caches.match(req);if(hit)return hit;
  return put(req,await fetch(req));
}
async function staleWhileRevalidate(req){
  const hit=await caches.match(req);
  const net=fetch(req).then(r=>put(req,r)).catch(()=>hit);
  return hit||net;
}

self.addEventListener("fetch",e=>{
  const req=e.request;if(req.method!=="GET")return;
  const url=new URL(req.url);
  if(url.origin===location.origin){
    if(req.mode==="navigate"||url.pathname==="/"||url.pathname==="/index.html"){e.respondWith(networkFirst(req,"/"));return}
    if(url.pathname==="/sw.js")return;
    e.respondWith(staleWhileRevalidate(req));return;
  }
  if(url.hostname==="www.gstatic.com"&&url.pathname.startsWith("/firebasejs/")){e.respondWith(cacheFirst(req));return}
  if(LIB_HOSTS.includes(url.hostname)){e.respondWith(cacheFirst(req));return}
  if(url.hostname==="fonts.googleapis.com"){e.respondWith(staleWhileRevalidate(req));return}
  /* everything else (Firestore, Firebase Auth, WhatsApp links…) goes straight to the network */
});

// يخلي الصفحات تتحل بلا إنترنت: الشبكة أولا، وإذا ما فماش ناخذو من المخزن
const C="fid-v1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET")return;
  if(u.origin!==location.origin&&!["www.gstatic.com","cdnjs.cloudflare.com"].includes(u.hostname))return;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok||res.type==="opaque"){const c=res.clone();caches.open(C).then(k=>k.put(r,c))}
    return res;
  }).catch(()=>caches.match(r,{ignoreSearch:r.mode==="navigate"}).then(m=>m||Response.error())));
});

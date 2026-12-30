// يخلي الصفحات تتحل بلا إنترنت: الشبكة أولا، وإذا ما فماش ناخذو من المخزن
const C="fid-v2";
const G="https://www.gstatic.com/firebasejs/10.12.2/firebase-",J="https://cdnjs.cloudflare.com/ajax/libs/";
// من أول زيارة نخزنو كل ما تحتاجو الصفحة باش تتحل بلا إنترنت
const PRE=["./","index.html","owner.html","mfa.js",G+"app.js",G+"firestore.js",G+"auth.js",G+"app-check.js",
  J+"qrcode-generator/1.4.4/qrcode.min.js",J+"jsQR/1.4.0/jsQR.min.js"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(PRE.map(u=>c.add(u)))))});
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

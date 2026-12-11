const CACHE='site-survey-v15';
const ASSETS=['./','./index.html','./manifest.json','./IMG_2289.png','./IMG_2290.png','./IMG_2291.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
// App page: try the network first (so updates show up right away when online), fall back to the saved copy offline.
function netFirst(req){
  const timeout=new Promise(r=>setTimeout(()=>r(null),3500));
  const net=fetch(req,{cache:'no-store'}).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));}return r;}).catch(()=>null);
  return Promise.race([net,timeout]).then(r=>r||caches.match('./index.html',{ignoreSearch:true}).then(c=>c||net));
}
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);if(url.origin!==location.origin)return;
  if(e.request.mode==='navigate'||url.pathname.endsWith('/index.html')){e.respondWith(netFirst(e.request));return;}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));}return r;}).catch(()=>hit);
    return hit||net;
  }));
});

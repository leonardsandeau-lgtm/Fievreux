const C="plan-blanc-iphone",F=["./","jeu.webmanifest","icone-180.png"];
addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener("activate",e=>e.waitUntil(clients.claim()));
addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!="GET"||u.origin!=location.origin)return;const k=e.request.mode=="navigate"?"./":e.request;
e.respondWith((async()=>{const c=await caches.open(C),g=await c.match(k),n=fetch(k=="./"?"./":e.request,{cache:"no-cache"}).then(async r=>{if(r.ok)await c.put(k,r.clone());return r});if(g){e.waitUntil(n.catch(()=>{}));return g}return n})())});

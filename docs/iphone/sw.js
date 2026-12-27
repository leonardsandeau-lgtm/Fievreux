const C="plan-blanc-iphone-2",AV="plan-blanc-iphone",F=["./","jeu.webmanifest","icone-180.png"];
addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:"no-cache"})))).then(()=>skipWaiting())));
/* la première copie avait un affichage fautif : la page ouverte est rechargée une fois */
addEventListener("activate",e=>e.waitUntil((async()=>{await clients.claim();if(await caches.delete(AV))for(const c of await clients.matchAll({type:"window"}))c.navigate(c.url).catch(()=>{})})()));
addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!="GET"||u.origin!=location.origin)return;const k=e.request.mode=="navigate"?"./":e.request;
e.respondWith((async()=>{const c=await caches.open(C),g=await c.match(k),n=fetch(k=="./"?"./":e.request,{cache:"no-cache"}).then(async r=>{if(r.ok)await c.put(k,r.clone());return r});if(!g)return n;e.waitUntil(n.catch(()=>{}));
return Promise.race([n.then(r=>r.ok?r:g,()=>g),new Promise(r=>setTimeout(r,3000,g))])})())});

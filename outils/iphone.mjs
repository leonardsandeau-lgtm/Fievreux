/* Prépare la page iPhone, à poser sur l'écran d'accueil : docs/iphone/. Elle s'ouvre en plein écran et sans connexion.
   Usage : node outils/iphone.mjs hopital.html   (le fichier de paquet.mjs). Les icônes viennent de outils/appli/icone.svg, en plein carré : iOS arrondit lui-même.
   Ne jamais changer l'adresse : la partie de chaque joueur y est rangée. */
import fs from"node:fs";import path from"node:path";import{createHash}from"node:crypto";import{fileURLToPath}from"node:url";
const D=path.join(path.dirname(fileURLToPath(import.meta.url)),"..","docs","iphone"),src=process.argv[2];if(!src)throw Error("Usage : node outils/iphone.mjs hopital.html");
let html=fs.readFileSync(src,"utf8");if(!html.startsWith("<!DOCTYPE html>")||!html.trimEnd().endsWith("</html>"))throw Error("Fichier du jeu incomplet");
const change=(a,b)=>{if(html.split(a).length!=2)throw Error("Repère absent ou répété : "+a);html=html.replace(a,()=>b)};
change('<meta charset="utf-8">','<meta charset="utf-8"><meta name="robots" content="noindex"><meta name="description" content="Dirigez un hôpital, sur téléphone."><link rel="manifest" href="jeu.webmanifest"><link rel="apple-touch-icon" href="icone-180.png"><link rel="icon" href="icone-180.png"><meta name="theme-color" content="#262624"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Plan blanc"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">');
const fin=html.lastIndexOf("</body>");html=html.slice(0,fin)+'<script>navigator.serviceWorker?.register("sw.js").catch(()=>{});navigator.storage?.persist?.().catch(()=>{})</script>'+html.slice(fin);
fs.mkdirSync(D,{recursive:true});fs.writeFileSync(path.join(D,"index.html"),html);
fs.writeFileSync(path.join(D,"jeu.webmanifest"),JSON.stringify({name:"Plan blanc",short_name:"Plan blanc",lang:"fr",id:"./",start_url:"./",scope:"./",display:"standalone",background_color:"#15275f",theme_color:"#262624",icons:[180,512].map(n=>({src:`icone-${n}.png`,sizes:`${n}x${n}`,type:"image/png"}))},null,1)+"\n");
/* le jeu s'ouvre depuis la copie gardée par le téléphone ; la nouvelle version, cherchée en même temps, sert à l'ouverture suivante */
fs.writeFileSync(path.join(D,"sw.js"),`const C="plan-blanc-iphone",F=["./","jeu.webmanifest","icone-180.png"];
addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener("activate",e=>e.waitUntil(clients.claim()));
addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!="GET"||u.origin!=location.origin)return;const k=e.request.mode=="navigate"?"./":e.request;
e.respondWith((async()=>{const c=await caches.open(C),g=await c.match(k),n=fetch(k=="./"?"./":e.request,{cache:"no-cache"}).then(async r=>{if(r.ok)await c.put(k,r.clone());return r});if(g){e.waitUntil(n.catch(()=>{}));return g}return n})())});
`);console.log(`docs/iphone, ${Math.round(html.length/1024)} Ko, ${createHash("sha256").update(html).digest("hex").slice(0,10)}`);

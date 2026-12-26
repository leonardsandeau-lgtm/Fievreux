/* Rassemble tout le jeu dans un seul fichier HTML, jouable d'un double clic et sans connexion.
   Usage : node outils/paquet.mjs sortie.html   (demande esbuild : npm i esbuild, ou ESBUILD=chemin du module) */
import fs from"node:fs";import path from"node:path";import{fileURLToPath}from"node:url";
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),".."),es=await import(process.env.ESBUILD||"esbuild"),lis=f=>fs.readFileSync(path.join(R,f));
const js=(await es.build({entryPoints:[path.join(R,"js/ecran.js")],bundle:true,minify:true,format:"iife",target:"safari15",write:false,charset:"utf8"})).outputFiles[0].text.replace(/<\/script/g,"<\\/script");
const css=lis("style.css").toString().replace(/url\((polices\/[^)]+)\)/g,(_,f)=>`url(data:font/woff2;base64,${lis(f).toString("base64")})`);
const html=lis("index.html").toString().replace(/<meta name="claude:search"[^>]*>\n?/,"").replace('<link rel="stylesheet" href="style.css">',()=>`<style>${css}</style>`).replace('<script type="module" src="js/ecran.js"></script>',()=>`<script>${js}</script>`);
fs.writeFileSync(process.argv[2]||"hopital.html",html);console.log(Math.round(html.length/1024)+" Ko");

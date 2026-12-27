/* Fabrique l'application « Plan blanc » pour Mac (puce Apple, Intel) et Windows, autour de docs/index.html (produit par outils/lien.mjs).
   Usage : node outils/appli/fabrique.mjs dossier-de-sortie [darwin-arm64 darwin-x64 win32-x64]
   Inutile de la refaire à chaque version du jeu : elle prend elle-même les suivantes sur GitHub. La refaire si outils/appli change.
   Demande @electron/packager et playwright (icône), zip, makensis pour Windows, et rcodesign pour signer hors d'un Mac : RCODESIGN=chemin.
   ELECTRON_ZIP=dossier contenant les electron-vX-système-puce.zip évite de les télécharger ; MODULES=dossier node_modules. */
import fs from"node:fs";import os from"node:os";import path from"node:path";import{pathToFileURL}from"node:url";import{execFileSync}from"node:child_process";import{createRequire}from"node:module";import{PHRASES,entier,cleDe}from"./maj.mjs";
const ICI=import.meta.dirname,DOCS=path.join(ICI,"../../docs"),[sortie,...choix]=process.argv.slice(2),ELECTRON="45.8.2",SOURCE="https://raw.githubusercontent.com/leonardsandeau-lgtm/fievreux/HEAD/docs/",req=createRequire(process.env.MODULES?path.join(process.env.MODULES,"x.js"):import.meta.url);
if(!sortie)throw Error("Usage : fabrique.mjs dossier [cibles]");
const{packager}=await import(pathToFileURL(req.resolve("@electron/packager"))),T=fs.mkdtempSync(path.join(os.tmpdir(),"appli-")),src=path.join(T,"src"),S=path.resolve(sortie);fs.mkdirSync(src);fs.mkdirSync(S,{recursive:true});
const html=fs.readFileSync(path.join(DOCS,"index.html"),"utf8"),{n,cle}=JSON.parse(fs.readFileSync(path.join(DOCS,"version.json"),"utf8")),ver=n+".0.0";
if(!entier(html)||cleDe(html)!=cle)throw Error("docs/ incomplet : relancer outils/lien.mjs");for(const[a]of PHRASES)if(!html.includes(a))console.warn("Phrase absente, à vérifier : "+a);
fs.writeFileSync(path.join(src,"jeu.html"),html);for(const f of["principal.mjs","maj.mjs","serveur.mjs"])fs.copyFileSync(path.join(ICI,f),path.join(src,f));
fs.writeFileSync(path.join(src,"package.json"),JSON.stringify({name:"plan-blanc",productName:"Plan blanc",version:ver,type:"module",main:"principal.mjs",jeu:{n,cle,source:SOURCE}}));
/* icônes : des PNG, précédés d'un code et d'une longueur (icns), ou d'une table (ico) */
const{chromium}=createRequire(import.meta.url)("playwright"),nav=await chromium.launch(),pg=await nav.newPage(),svg=fs.readFileSync(path.join(ICI,"icone.svg"),"utf8"),png={};
for(const t of[16,32,48,128,256,512,1024]){await pg.setViewportSize({width:t,height:t});await pg.setContent(`<style>body{margin:0}svg{display:block;width:${t}px;height:${t}px}</style>${svg}`);png[t]=await pg.screenshot({omitBackground:true})}
await nav.close();const parts=[];for(const[code,t]of[["ic07",128],["ic08",256],["ic09",512],["ic10",1024]]){const b=Buffer.alloc(8);b.write(code);b.writeUInt32BE(png[t].length+8,4);parts.push(b,png[t])}
const corps=Buffer.concat(parts),tete=Buffer.alloc(8);tete.write("icns");tete.writeUInt32BE(corps.length+8,4);fs.writeFileSync(path.join(T,"icone.icns"),Buffer.concat([tete,corps]));
const L=[16,32,48,256],h=Buffer.alloc(6+16*L.length);h.writeUInt16LE(1,2);h.writeUInt16LE(L.length,4);let o=h.length;L.forEach((t,i)=>{const k=6+16*i;h[k]=h[k+1]=t%256;h.writeUInt16LE(1,k+4);h.writeUInt16LE(32,k+6);h.writeUInt32LE(png[t].length,k+8);h.writeUInt32LE(o,k+12);o+=png[t].length});
fs.writeFileSync(path.join(T,"icone.ico"),Buffer.concat([h,...L.map(t=>png[t])]));
for(const cible of choix.length?choix:["darwin-arm64","darwin-x64","win32-x64"]){const[platform,arch]=cible.split("-"),mac=platform=="darwin";
 const[d]=await packager({dir:src,out:T,name:"Plan blanc",platform,arch,electronVersion:ELECTRON,electronZipDir:process.env.ELECTRON_ZIP,icon:path.join(T,mac?"icone.icns":"icone.ico"),asar:false,prune:false,overwrite:true,appBundleId:"fr.planblanc.jeu",appVersion:ver,buildVersion:ver,appCategoryType:"public.app-category.simulation-games",appCopyright:"Jeu de Léonard. Moteur Electron, licence MIT.",
  win32metadata:{ProductName:"Plan blanc",FileDescription:"Plan blanc",CompanyName:"Plan blanc",InternalName:"Plan blanc",OriginalFilename:"Plan blanc.exe"},
  extendInfo:{CFBundleDevelopmentRegion:"fr",NSLocalNetworkUsageDescription:"Pour jouer à deux sur le même Wi-Fi.",NSMicrophoneUsageDescription:"Seulement pour trouver l'adresse de ce Mac quand la connexion à deux échoue. Rien n'est écouté."}});
 if(!mac){for(const f of fs.readdirSync(path.join(d,"locales")))if(!/^(fr|en-US)\.pak$/.test(f))fs.rmSync(path.join(d,"locales",f));
  const f=path.join(S,"Installer Plan blanc.exe");execFileSync("makensis",["-V2","-INPUTCHARSET","UTF8",`-DSRC=${d}`,`-DSORTIE=${f}`,`-DICONE=${path.join(T,"icone.ico")}`,path.join(ICI,"installe.nsi")],{stdio:"inherit"});console.log(f);continue}
 const appli=path.join(d,"Plan blanc.app"),R=path.join(appli,"Contents/Frameworks/Electron Framework.framework/Versions/A/Resources");
 for(const f of fs.readdirSync(R))if(f.endsWith(".lproj")&&!/^(fr|en)\.lproj$/.test(f))fs.rmSync(path.join(R,f),{recursive:true});
 /* signature locale, sans compte Apple : obligatoire pour qu'une puce Apple accepte de lancer le programme */
 if(process.platform=="darwin")execFileSync("codesign",["--force","--deep","--sign","-",appli],{stdio:"inherit"});else execFileSync(process.env.RCODESIGN||"rcodesign",["sign",appli],{stdio:"inherit"});
 const f=path.join(S,arch=="arm64"?"Plan blanc, Mac puce Apple.zip":"Plan blanc, Mac Intel.zip");fs.rmSync(f,{force:true});execFileSync("zip",["-qry",f,"Plan blanc.app"],{cwd:d});console.log(f)}
fs.rmSync(T,{recursive:true});

/* Fabrique « Plan blanc.app » (Mac à puce Apple) autour d'un lanceur « Jouer ensemble.command » déjà produit par outils/paquet.mjs.
   Usage : node outils/appli/fabrique.mjs "Jouer ensemble 11.command" 11 dossier-de-sortie
   Demande @electron/packager et playwright (icône), et rcodesign pour signer hors d'un Mac : RCODESIGN=chemin.
   ELECTRON_ZIP=dossier contenant electron-vX-darwin-arm64.zip évite de le télécharger. */
import fs from"node:fs";import os from"node:os";import path from"node:path";import{execFileSync}from"node:child_process";import{createHash}from"node:crypto";import{createRequire}from"node:module";
const ICI=import.meta.dirname,[cmd,ver,sortie]=process.argv.slice(2),ELECTRON="45.8.2",req=createRequire(process.env.MODULES?path.join(process.env.MODULES,"x.js"):import.meta.url);
if(!sortie)throw Error("Usage : fabrique.mjs lanceur.command version dossier");
const{packager}=await import(req.resolve("@electron/packager")),T=fs.mkdtempSync(path.join(os.tmpdir(),"appli-")),src=path.join(T,"src");fs.mkdirSync(src);
/* le jeu, tel quel, sauf les phrases de maj.mjs. Les versions suivantes arrivent toutes seules par le dossier du jeu */
const{PHRASES,adapte}=await import("./maj.mjs"),brut=fs.readFileSync(cmd,"utf8"),cle=createHash("sha256").update(brut).digest("hex").slice(0,16);
for(const[a]of PHRASES)if(!brut.includes(a))console.warn("Phrase absente, à vérifier : "+a);
fs.writeFileSync(path.join(src,"jeu.command"),adapte(brut));for(const f of["principal.mjs","maj.mjs"])fs.copyFileSync(path.join(ICI,f),path.join(src,f));
fs.writeFileSync(path.join(src,"package.json"),JSON.stringify({name:"plan-blanc",productName:"Plan blanc",version:ver+".0.0",type:"module",main:"principal.mjs",jeu:{n:+ver,cle,dossier:process.env.DOSSIER||"~/Documents/Personnel/Jeux Vidéals/Année 1 City"}}));
/* icône : un fichier icns est une suite de PNG précédés d'un code et d'une longueur */
const{chromium}=createRequire(import.meta.url)("playwright"),nav=await chromium.launch(),pg=await nav.newPage(),svg=fs.readFileSync(path.join(ICI,"icone.svg"),"utf8"),parts=[];
for(const[code,n]of[["ic07",128],["ic08",256],["ic09",512],["ic10",1024]]){await pg.setViewportSize({width:n,height:n});await pg.setContent(`<style>body{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${svg}`);
 const b=await pg.screenshot({omitBackground:true}),t=Buffer.alloc(8);t.write(code);t.writeUInt32BE(b.length+8,4);parts.push(t,b)}
await nav.close();const corps=Buffer.concat(parts),tete=Buffer.alloc(8);tete.write("icns");tete.writeUInt32BE(corps.length+8,4);const icone=path.join(T,"icone.icns");fs.writeFileSync(icone,Buffer.concat([tete,corps]));
const[d]=await packager({dir:src,out:T,name:"Plan blanc",platform:"darwin",arch:"arm64",electronVersion:ELECTRON,electronZipDir:process.env.ELECTRON_ZIP,icon:icone,asar:false,prune:false,overwrite:true,appBundleId:"fr.planblanc.jeu",appVersion:ver,buildVersion:ver,appCategoryType:"public.app-category.simulation-games",appCopyright:"Jeu de Léonard. Moteur Electron, licence MIT.",
 extendInfo:{CFBundleDevelopmentRegion:"fr",NSLocalNetworkUsageDescription:"Pour jouer à deux sur le même Wi-Fi.",NSDocumentsFolderUsageDescription:"Pour trouver les nouvelles versions du jeu dans son dossier.",NSMicrophoneUsageDescription:"Seulement pour trouver l'adresse de ce Mac quand la connexion à deux échoue. Rien n'est écouté."}});
const app=path.join(d,"Plan blanc.app"),R=path.join(app,"Contents/Frameworks/Electron Framework.framework/Versions/A/Resources");
for(const f of fs.readdirSync(R))if(f.endsWith(".lproj")&&!/^(fr|en)\.lproj$/.test(f))fs.rmSync(path.join(R,f),{recursive:true});
/* signature locale, sans compte Apple : obligatoire pour qu'une puce Apple accepte de lancer le programme */
if(process.platform=="darwin")execFileSync("codesign",["--force","--deep","--sign","-",app],{stdio:"inherit"});else execFileSync(process.env.RCODESIGN||"rcodesign",["sign",app],{stdio:"inherit"});
fs.mkdirSync(sortie,{recursive:true});const fin=path.join(path.resolve(sortie),"Plan blanc.app");fs.rmSync(fin,{recursive:true,force:true});execFileSync("cp",["-a",app,fin]);fs.rmSync(T,{recursive:true});console.log(fin);

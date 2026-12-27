/* Les mises à jour. Une nouvelle version est un fichier « Jouer ensemble N.command » déposé dans le dossier du jeu.
   L'application en garde une copie à elle, copie d'abord les parties, et revient à la version précédente si la nouvelle ne démarre pas. */
import fs from"node:fs";import os from"node:os";import path from"node:path";import{createHash}from"node:crypto";
let U="",V="",base=null,dossier="";export let erreur="";
const etat=()=>{try{return JSON.parse(fs.readFileSync(path.join(V,"etat.json"),"utf8"))}catch{return{}}},note=e=>{const f=path.join(V,"etat.json");fs.writeFileSync(f+".tmp",JSON.stringify(e));fs.renameSync(f+".tmp",f)};
const cleDe=t=>createHash("sha256").update(t).digest("hex").slice(0,16);
/* deux phrases du jeu ne parlent que de Chrome */
export const PHRASES=[["Activez Google Chrome.","Activez Plan blanc sur ce Mac, Google Chrome sur l'autre."],["La page « Passer la partie » s'ouvre dans Chrome.","Suivez les étapes affichées."]];
export const adapte=t=>PHRASES.reduce((s,[a,b])=>s.replaceAll(a,()=>b),t);
export function prepare(donnees,ici){U=donnees;V=path.join(U,"versions");fs.mkdirSync(V,{recursive:true});const p=JSON.parse(fs.readFileSync(path.join(ici,"package.json"),"utf8"));
 base={n:+p.jeu.n,cle:p.jeu.cle,f:path.join(ici,"jeu.command")};dossier=process.env.PLAN_MAJ||p.jeu.dossier.replace(/^~/,()=>os.homedir())}
/* la version à lancer : la dernière installée, sauf si l'application elle-même en contient une plus récente */
export function actuelle(){const e=etat(),a=e.pile?.at(-1);return a&&a.n>=base.n&&fs.existsSync(a.f)?a:base}
/* rend {n, cle, texte} s'il y a mieux que la version actuelle. Un fichier incomplet, en cours de copie, est ignoré */
export async function cherche(){try{erreur="";const L=await fs.promises.readdir(dossier),N=L.map(f=>[+(f.normalize("NFC").match(/^Jouer ensemble (\d+)\.command$/)?.[1]||0),f]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]),A=actuelle(),e=etat();
 for(const[n,f]of N){if(n<A.n)break;const p=path.join(dossier,f),s=await fs.promises.stat(p);if(n==A.n&&s.mtimeMs<=(A.date||0))continue;
  const t=await fs.promises.readFile(p,"utf8");if(!t.startsWith("#!/usr/bin/perl")||!t.includes("\n__END__\n")||!t.trimEnd().endsWith("</html>"))continue;
  const cle=cleDe(t);if(cle==A.cle||e.ecartees?.includes(cle))continue;return{n,cle,texte:t,date:s.mtimeMs}}}catch(x){if(x.code!="ENOENT")erreur=x.code||x.message}return null}
export function installe({n,cle,texte,date}){copieParties(n);const e=etat(),f=path.join(V,`${n}-${cle}.command`);fs.writeFileSync(f+".tmp",adapte(texte));fs.renameSync(f+".tmp",f);
 const pile=[...(e.pile||[]).filter(a=>a.cle!=cle),{n,cle,f,date}],vieux=pile.splice(0,Math.max(0,pile.length-3));note({...e,pile});for(const a of vieux)fs.rmSync(a.f,{force:true})}
/* la version ne démarre pas : on ne la proposera plus. Rend 0 s'il n'y a plus rien avant elle */
export function ecarte(a){if(a.f==base.f)return 0;const e=etat();note({pile:(e.pile||[]).filter(x=>x.cle!=a.cle),ecartees:[...(e.ecartees||[]),a.cle]});return 1}
/* les parties telles qu'elles étaient avant la mise à jour : les cinq dernières copies */
function copieParties(n){const S=path.join(U,"Local Storage"),D=path.join(U,"copies-des-parties");if(!fs.existsSync(S))return;const d=new Date().toISOString().replace(/[:.]/g,"-");
 fs.cpSync(S,path.join(D,`${d} avant la version ${n}`),{recursive:true});for(const f of fs.readdirSync(D).sort().slice(0,-5))fs.rmSync(path.join(D,f),{recursive:true})}

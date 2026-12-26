/* L'hôpital de l'autre, tel qu'il est en ce moment. Chacun envoie son plan quand il change, et ses patients cinq fois par seconde.
   L'argent, les coups préparés et la vigilance ne partent jamais : la liste ci-dessous dit tout ce qui se voit. */
import*as M from"./moteur.js";
const VU=["ile","mid","px","traits","g","vr","acc","ter","sta","par","rang","coop","et","fl","fx","flux","heli","eau","voisinFerme","ss","inc","pontF","grain"],TU=new Set(["file","fat","int","prio","pq","pqc","pqL","tw","wt"]);
const GENS=["id","k","i","et","dest","b","c","mo","g","sort","fin","ss","pas","dc"];
export const plan=E=>{const p={};for(const k of VU)if(E[k]!=null)p[k]=E[k];p.bats=E.bats.map(b=>Object.fromEntries(Object.entries(b).filter(([k])=>!TU.has(k))));p.pi=E.pol?.gr?.ph||E.nat?.f>E.t?1:0;return JSON.stringify(p)};
export const gens=E=>E.pats.map(p=>GENS.map(k=>p[k]??0));
/* un hôpital à regarder : le même objet d'un message à l'autre, pour que les passants continuent leur chemin */
export function recoit(G,m){
 if(m.p){let p;try{p=JSON.parse(m.p)}catch{return G}if(!p?.ile||!Array.isArray(p.bats)||!Array.isArray(p.g))return G;G??=M.neuf();const pats=G.vuP?G.pats:[];for(const k of VU)delete G[k];Object.assign(G,p,{pats,cartes:[],ev:[],carte:null,net:null,vuP:1,netV:(G.netV||0)+1});for(const b of G.bats)b.file=[]}
 if(G&&m.h){const S=new Set(G.bats.map(b=>b.id));G.pats=m.h.map(a=>Object.fromEntries(GENS.map((k,i)=>[k,a[i]||(k=="c"||k=="ss"?null:a[i])]))).filter(p=>p.et!="file"||S.has(p.dest));for(const b of G.bats)b.file=G.pats.filter(p=>p.et=="file"&&p.dest==b.id)}
 return G}

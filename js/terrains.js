/* Vendre un terrain : une décision de l'hôpital sur son propre patrimoine. L'ARS reçoit l'acte, elle ne le demande pas.
   Droit : le directeur décide après concertation du directoire et avis du conseil de surveillance (code de la santé publique, L. 6143-7 et L. 6143-1) ;
   un bien du domaine public se vend une fois désaffecté et déclassé (code général de la propriété des personnes publiques, L. 2141-1). */
import{N,C}from"./donnees.js";import*as M from"./moteur.js";import*as V from"./vie.js";import*as P from"./politique.js";import{galerieEn,localEn}from"./reseau.js";
export const T=4,VENDU=5,MAXT=3,DELAI=70;
/* prix, délais et effets : réglages du jeu. Une parcelle rapporte toujours moins que ce que coûte le même terrain gagné sur la mer */
export const ACH={
prom:{t:"Un promoteur",p:420,c:C.OR,x:"Des appartements avec vue sur mer. Les nouveaux voisins se plaindront des sirènes : confiance des usagers −3.",m:[["usa",-3]],f:"Les appartements sont vendus. Une pétition contre les sirènes circule déjà au troisième étage."},
ville:{t:"La ville",p:270,c:C.V,x:"Des logements à loyer modéré, réservés pour moitié à vos agents. Prix plus bas, 6 % de candidats en plus et confiance des usagers +1.",m:[["rec",1.06],["usa",1]],f:"Les logements ouvrent. Deux aides-soignantes viennent maintenant travailler à pied."},
clin:{t:"La clinique d'en face",p:520,c:C.MA,x:"Un cabinet de consultations, sur votre île. Le prix le plus élevé. Vos médecins l'apprécient peu : confiance des médecins −5.",m:[["med",-5]],f:"Le cabinet ouvre. Son panneau est orienté vers votre entrée."}};
export const ter=E=>E.ter??={L:[],id:1};
export const liste=E=>E.ter?.L||[];
export const coin=(E,c)=>{const X=c[0]-2,Z=c[1]-2;let b=[X,Z],m=9;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){const d=Math.hypot(i,j);if(d<m&&libre(E,X+i,Z+j)){m=d;b=[X+i,Z+j]}}return b};
export function libre(E,x,z){for(let j=0;j<T;j++)for(let i=0;i<T;i++){if(M.caseA(E,x+i,z+j)!==0)return 0;const c=(z+j)*N+x+i;if(galerieEn(E,c)||localEn(E,c))return 0}return 1}
export const existeUne=E=>{for(let z=E.ile.z0;z<=E.ile.z1-3;z++)for(let x=E.ile.x0;x<=E.ile.x1-3;x++)if(libre(E,x,z))return 1;return 0};
export const peut=E=>E.t<120?"Pas avant le printemps de la première année : l'hôpital vient d'ouvrir.":liste(E).length>=MAXT?"Trois parcelles au plus. Il faut garder de quoi bâtir.":!existeUne(E)?"Aucun carré libre de quatre cases sur quatre.":"";
export function vend(E,x,z,a){if(peut(E)||!libre(E,x,z)||!ACH[a])return null;const D=ter(E),p={id:D.id++,x,z,a,t0:E.t,f:E.t+DELAI,p:ACH[a].p,ok:0};for(let j=0;j<T;j++)for(let i=0;i<T;i++)E.g[(z+j)*N+x+i]=VENDU;D.L.push(p);E.carte=null;E.netV=(E.netV||0)+1;V.apprends(E,"terrain3");
 /* l'avis du conseil de surveillance éclaire la décision, il ne la bloque pas. Le maire le préside */
 const r=P.pol(E).g.maire?.r??50,non=a!="ville"&&r<45;p.avis=non?"défavorable":"favorable";if(non)V.conf(E,"usa",-2);P.bouge(E,"maire",a=="ville"?8:non?-5:0,"La vente d'un terrain de l'hôpital");return p}
export function renonce(E,id){const L=liste(E),i=L.findIndex(p=>p.id==id&&!p.ok);if(i<0)return 0;const[p]=L.splice(i,1);for(let j=0;j<T;j++)for(let k=0;k<T;k++)E.g[(p.z+j)*N+p.x+k]=0;E.carte=null;E.netV=(E.netV||0)+1;return 1}
export const en=(E,x,z)=>liste(E).find(p=>x>=p.x&&x<p.x+T&&z>=p.z&&z<p.z+T)||null;
export function passe(E){for(const p of liste(E))if(!p.ok&&E.t>=p.f){p.ok=1;M.verse(E,p.p,"Vente d'un terrain");E.an.ces=(E.an.ces||0)+p.p;E.ev.push(["dit",`La vente du terrain est signée : ${p.p} 000 € en caisse.`])}else if(p.ok&&!p.b&&E.t>=p.f+90){p.b=1;E.ev.push(["dit",ACH[p.a].f])}}
export const modifs=E=>liste(E).filter(p=>p.ok).flatMap(p=>ACH[p.a].m.map(([cle,v])=>({cle,v})));
export const SAVOIR={terrain3:["Vendre une partie de son patrimoine","Le directeur décide, après concertation du directoire et avis du conseil de surveillance. Le terrain doit d'abord ne plus servir au public, puis être déclassé. L'ARS reçoit la décision et peut saisir le tribunal administratif dans les deux mois. La recette ne revient pas l'année suivante : elle finance un investissement, elle ne comble pas un déficit. Les prix et les délais sont des réglages du jeu.","code de la santé publique, L. 6143-1, L. 6143-4 et L. 6143-7 ; code général de la propriété des personnes publiques, L. 2141-1 ; guide ANAP, valorisation du patrimoine"]};

/* ---------- les fiches */
const nb=(n,m)=>`${n} ${m}${n>1?"s":""}`;
export function ficheOutil(E,a,entete,eur){const A=ACH[a];return entete("Vendre un terrain",A.c)+`<section><div class="sg">${Object.entries(ACH).map(([k,z])=>`<button data-ta="${k}" aria-pressed="${k==a}">${z.t}</button>`).join("")}</div><dl class="cq gros"><dt>Prix</dt><dd>${eur(A.p)}</dd><dt>Surface</dt><dd>${T} × ${T} cases</dd><dt>Argent en caisse dans</dt><dd>${DELAI/7} semaines</dd></dl><p>${A.x}</p><p><b>Cliquez sur la carte pour choisir la parcelle.</b> Vous ne pourrez plus rien y bâtir. Regagner autant de place sur la mer coûtera plus cher.</p></section>`}
export function ficheT(E,p,entete,eur){const A=ACH[p.a];return entete(p.ok?"Terrain vendu":"Terrain en vente",A.c)+`<section><dl class="cq"><dt>Acheteur</dt><dd>${A.t.replace(/^(Un|La) /,"").replace(/^./,z=>z.toUpperCase())}</dd><dt>Prix</dt><dd>${eur(p.p)}</dd><dt>Avis du conseil de surveillance</dt><dd class="${p.avis=="défavorable"?"m":""}">${p.avis}</dd></dl>${p.ok?`<p>${A.x}</p>`:`<p>Signature dans ${nb(Math.max(1,Math.ceil((p.f-E.t)/7-.01)),"semaine")} : le terrain est désaffecté, puis déclassé.</p><button class="bt g" data-trx="${p.id}">Renoncer à la vente</button>`}</section>`}

/* ---------- le dessin : des piquets et un panneau, puis ce que l'acheteur a bâti. Centre en 0, côté w */
export function dessine(q,p,w){const h=w/2-.25,BL="#f6f5f0",G="#8d8b85",c=ACH[p.a].c;
 for(const[x,z]of[[-h,-h],[h,-h],[-h,h],[h,h],[0,-h],[0,h],[-h,0],[h,0]])q.bo(.12,.6,.12,BL,x,0,z);for(const s of[-h,h])q.bo(w-.5,.06,.06,c,0,.45,s).bo(.06,.06,w-.5,c,s,.45,0);
 if(!p.b){q.bo(.12,1.9,.12,G,-.8,0,h-.8).bo(.12,1.9,.12,G,.8,0,h-.8).bo(2.3,1.1,.1,c,0,1.2,h-.8).bo(1.7,.16,.04,BL,0,1.85,h-.73).bo(1.2,.16,.04,BL,0,1.5,h-.73);if(p.ok){q.bo(w*.5,.2,w*.4,"#a58365",-.4,0,-1).bo(1,.7,1,"#c98d63",2,0,-1.6);for(let i=0;i<5;i++)q.bo(.1,1+i%2*.5,.1,G,-2+i*.8,.1,-1)}return}
 if(p.a=="prom"){for(const[x,z,e]of[[-1.9,-1.6,4],[1.9,-1.2,3]]){q.bo(2.7,e*.95,2.6,"#efece3",x,0,z).bo(2.9,.14,2.8,c,x,e*.95,z);for(let i=0;i<e;i++){q.bo(2.8,.1,.5,BL,x,i*.95+.2,z+1.5).bo(2.2,.5,.05,"#8fb6cf",x,i*.95+.32,z+1.32).bo(2.8,.28,.04,c,x,i*.95+.28,z+1.74).bo(.05,.5,1.9,"#8fb6cf",x+1.37,i*.95+.32,z)}}q.bo(3,.06,1.5,"#4fa7cf",0,.02,2.5).bo(3.3,.05,1.8,BL,0,0,2.5)}
 else if(p.a=="ville")for(const[x,z,k]of[[-2.3,-1.9,"#f0b91e"],[.2,-1.9,"#c22d25"],[2.7,-1.9,"#23479a"],[-1.4,1.5,"#4fae88"],[1.4,1.5,"#e0752d"]])q.bo(2,1.5,2,k,x,0,z).bo(2.2,.16,2.2,BL,x,1.5,z).bo(1.3,.7,1.3,k,x,1.66,z).bo(1.5,.14,1.5,"#44443f",x,2.36,z).bo(.45,.8,.05,"#262624",x-.4,0,z+1.02).bo(.55,.45,.05,"#fff1c4",x+.4,.55,z+1.02);
 else{q.bo(5.4,1.9,3.6,"#d2d1cc",0,0,-1).bo(5.6,.2,3.8,c,0,1.9,-1).bo(4.6,.8,.05,"#8fb6cf",0,.6,.83).bo(1.1,1.4,.1,"#262624",0,0,.85).bo(.12,2.4,.12,G,2.3,0,2.4).bo(1.5,.9,.1,c,2.3,1.7,2.4).bo(.5,.14,.04,BL,2.3,2.08,2.47).bo(.14,.5,.04,BL,2.3,1.9,2.47)}}

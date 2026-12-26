/* Vendre un terrain : une décision de l'hôpital sur son propre patrimoine. L'ARS reçoit l'acte, elle ne le demande pas.
   Droit : le directeur décide après concertation du directoire et avis du conseil de surveillance (code de la santé publique, L. 6143-7 et L. 6143-1) ;
   un bien du domaine public se vend une fois désaffecté et déclassé (code général de la propriété des personnes publiques, L. 2141-1). */
import{N,C}from"./donnees.js";import*as T3 from"./trois.js";import{pignon}from"./decor.js";import*as M from"./moteur.js";import*as V from"./vie.js";import*as P from"./politique.js";import{galerieEn,localEn}from"./reseau.js";import*as VI from"./ville.js";
export const T=4,VENDU=5,MAXT=3,DELAI=70;
/* prix, délais et effets : réglages du jeu, pour une parcelle de quatre cases sur quatre. Une parcelle rapporte toujours moins que ce que coûte le même terrain gagné sur la mer */
export const ACH={
prom:{t:"Un promoteur",p:420,c:C.OR,x:"Des appartements avec vue sur mer. Les nouveaux voisins se plaindront des sirènes.",m:[["usa",-3]],f:"Les appartements sont vendus. Une pétition contre les sirènes circule déjà au troisième étage."},
ville:{t:"La ville",p:270,c:C.V,x:"Des logements à loyer modéré, réservés pour moitié à vos agents.",m:[["rec",1.06],["usa",1]],f:"Les logements ouvrent. Deux aides-soignantes viennent maintenant travailler à pied."},
clin:{t:"La clinique d'en face",p:520,c:C.MA,x:"Un cabinet de consultations, sur votre île. Vos médecins l'apprécient peu.",m:[["med",-5]],f:"Le cabinet ouvre. Son panneau est orienté vers votre entrée."}};
export const TAILLES=[3,4,5];
/* le contrat décide du prix, et de ce que l'acheteur a le droit de bâtir */
export const CTR={
libre:{t:"Vente libre",k:1,x:"Le prix le plus haut. L'acheteur bâtit aussi haut que la ville l'autorise."},
charte:{t:"Vente avec cahier des charges",k:.85,x:"Hauteur limitée et jardin obligatoire. Les effets défavorables sont divisés par deux."},
bail:{t:"Bail de longue durée",k:.3,x:"Le terrain reste à l'hôpital. Un tiers du prix environ à la signature, puis un loyer chaque année. Construction légère."}};
/* un terrain vendu avant la version 6 mesure quatre cases, en vente libre, dans une ville moyenne */
export const cote=p=>p.n||T,contrat=p=>CTR[p.ct]?p.ct:"libre";
export const prix=(a,n,ct)=>Math.round(ACH[a].p*(n*n/16)**.92*CTR[ct].k/10)*10;
export const loyer=(a,n)=>Math.round(ACH[a].p*n*n/16*.09);
/* 0 : bourg, 1 : ville moyenne, 2 : grande ville, 3 : métropole */
export const tailleVille=E=>{const h=VI.habitants(E)/(E.duo?1800:1000);return h<58?0:h<80?1:h<125?2:3};
export const VILLE=["un bourg","une ville moyenne","une grande ville","une métropole"];
/* le nombre d'étages : la ville, puis le contrat, puis la place */
export const etages=(a,n,ct,g)=>Math.max(1,(a=="clin"?[1,2,3,4]:a=="ville"?[2,3,4,5]:[2,4,6,9])[g]+(n>4&&ct=="libre"?1:0)-(ct=="charte"?g>1?2:1:0)-(ct=="bail"?g>2?4:g:0));
const effets=(a,n,ct)=>{const s=n*n/16;return ACH[a].m.map(([k,v])=>k=="rec"?[k,Math.round((1+(v-1)*s)*100)/100]:[k,v<0?-Math.max(1,Math.round(-v*s*(ct=="libre"?1:.5))):Math.max(1,Math.round(v*s))])};
const NOMS={usa:"confiance des usagers",med:"confiance des médecins"},dit=L=>L.map(([k,v])=>k=="rec"?`${Math.round((v-1)*100)} % de candidats en plus`:`${NOMS[k]} ${v>0?"+":"−"}${Math.abs(v)}`).join(", ").replace(/^./,c=>c.toUpperCase());
export const aspect=(a,n,ct,g)=>{const e=etages(a,n,ct,g),et=e>1?`${e} étages`:"plain-pied";return a=="prom"?ct=="bail"?`Une résidence en bois, ${et}`:e>6?`Une tour de ${et}`:g<1?`Des villas mitoyennes, ${et}`:`Un immeuble de ${et}`:a=="ville"?ct=="bail"?`Des logements modulaires, ${et}`:g<1?`Des maisons colorées, ${et}`:`Des logements autour d'une cour, ${et}`:ct=="bail"?`Un pavillon léger, ${et}`:g>1?`Un centre de consultations, ${et}`:`Un cabinet, ${et}`};
export const ter=E=>E.ter??={L:[],id:1};
export const liste=E=>E.ter?.L||[];
export const coin=(E,c,n=T)=>{const X=c[0]-(n>>1),Z=c[1]-(n>>1);let b=[X,Z],m=9;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){const d=Math.hypot(i,j);if(d<m&&libre(E,X+i,Z+j,n)){m=d;b=[X+i,Z+j]}}return b};
export function libre(E,x,z,n=T){for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(M.caseA(E,x+i,z+j)!==0)return 0;const c=(z+j)*N+x+i;if(galerieEn(E,c)||localEn(E,c))return 0}return 1}
export const existeUne=E=>{for(let z=E.ile.z0;z<=E.ile.z1-2;z++)for(let x=E.ile.x0;x<=E.ile.x1-2;x++)if(libre(E,x,z,3))return 1;return 0};
export const peut=E=>E.t<120?"Pas avant le printemps de la première année : l'hôpital vient d'ouvrir.":liste(E).length>=MAXT?"Trois parcelles au plus. Il faut garder de quoi bâtir.":!existeUne(E)?"Aucun carré libre de trois cases sur trois.":"";
export function vend(E,x,z,a,n=T,ct="libre"){if(peut(E)||!ACH[a]||!CTR[ct]||!TAILLES.includes(n)||!libre(E,x,z,n))return null;const D=ter(E),p={id:D.id++,x,z,a,n,ct,g:tailleVille(E),t0:E.t,f:E.t+DELAI,p:prix(a,n,ct),ok:0};for(let j=0;j<n;j++)for(let i=0;i<n;i++)E.g[(z+j)*N+x+i]=VENDU;D.L.push(p);E.carte=null;E.netV=(E.netV||0)+1;V.apprends(E,"terrain3");
 /* l'avis du conseil de surveillance éclaire la décision, il ne la bloque pas. Le maire le préside */
 const r=P.pol(E).g.maire?.r??50,non=a!="ville"&&r<45;p.avis=non?"défavorable":"favorable";if(non)V.conf(E,"usa",-2);P.bouge(E,"maire",a=="ville"?8:non?-5:0,"La vente d'un terrain de l'hôpital");return p}
export function renonce(E,id){const L=liste(E),i=L.findIndex(p=>p.id==id&&!p.ok);if(i<0)return 0;const[p]=L.splice(i,1),n=cote(p);for(let j=0;j<n;j++)for(let k=0;k<n;k++)E.g[(p.z+j)*N+p.x+k]=0;E.carte=null;E.netV=(E.netV||0)+1;return 1}
export const en=(E,x,z)=>liste(E).find(p=>x>=p.x&&x<p.x+cote(p)&&z>=p.z&&z<p.z+cote(p))||null;
export function passe(E){for(const p of liste(E))if(!p.ok&&E.t>=p.f){p.ok=1;M.verse(E,p.p,contrat(p)=="bail"?"Bail d'un terrain":"Vente d'un terrain");p.l=0;E.an.ces=(E.an.ces||0)+p.p;E.ev.push(["dit",`${contrat(p)=="bail"?"Le bail":"La vente"} du terrain est signé${contrat(p)=="bail"?"":"e"} : ${p.p} 000 € en caisse.`])}else if(p.ok&&contrat(p)=="bail"&&E.t>=p.f+364*((p.l||0)+1)){p.l=(p.l||0)+1;M.verse(E,loyer(p.a,cote(p)),"Loyer d'un terrain")}else if(p.ok&&!p.b&&E.t>=p.f+90){p.b=1;E.ev.push(["dit",ACH[p.a].f])}}
export const modifs=E=>liste(E).filter(p=>p.ok).flatMap(p=>effets(p.a,cote(p),contrat(p)).map(([cle,v])=>({cle,v})));
export const SAVOIR={terrain3:["Vendre une partie de son patrimoine","Le directeur décide, après concertation du directoire et avis du conseil de surveillance. Le terrain doit d'abord ne plus servir au public, puis être déclassé. L'ARS reçoit la décision et peut saisir le tribunal administratif dans les deux mois. La recette ne revient pas l'année suivante : elle finance un investissement, elle ne comble pas un déficit. Un bail emphytéotique garde le terrain à l'hôpital : il dure de 18 à 99 ans, et les constructions reviennent au propriétaire à la fin, sauf clause contraire. Les prix et les délais sont des réglages du jeu.","code de la santé publique, L. 6143-1, L. 6143-4 et L. 6143-7 ; code général de la propriété des personnes publiques, L. 2141-1 ; code rural et de la pêche maritime, L. 451-1 et suivants ; guide ANAP, valorisation du patrimoine"]};

/* ---------- les fiches */
const nb=(n,m)=>`${n} ${m}${n>1?"s":""}`;
export function ficheOutil(E,a,entete,eur,n=T,ct="libre"){const A=ACH[a],g=tailleVille(E);return entete("Céder un terrain",A.c)+`<section><div class="sg">${Object.entries(ACH).map(([k,z])=>`<button data-ta="${k}" aria-pressed="${k==a}">${z.t}</button>`).join("")}</div><div class="sg">${TAILLES.map(k=>`<button data-tn="${k}" aria-pressed="${k==n}">${k} × ${k} cases</button>`).join("")}</div><div class="sg">${Object.entries(CTR).map(([k,z])=>`<button data-tc="${k}" aria-pressed="${k==ct}">${z.t}</button>`).join("")}</div><p>${CTR[ct].x}</p><dl class="cq gros"><dt>À la signature</dt><dd>${eur(prix(a,n,ct))}</dd>${ct=="bail"?`<dt>Loyer, chaque année</dt><dd>${eur(loyer(a,n))}</dd>`:""}<dt>Argent en caisse dans</dt><dd>${DELAI/7} semaines</dd></dl><p>${A.x} ${dit(effets(a,n,ct))}.</p><p><b>${aspect(a,n,ct,g)}.</b> L'acheteur choisit l'architecture. Port-Clair est aujourd'hui ${VILLE[g]} : plus la ville grandit, plus on bâtit haut.</p><p><b>Cliquez sur la carte pour choisir la parcelle.</b> Vous ne pourrez plus rien y bâtir. Regagner autant de place sur la mer coûtera plus cher.</p></section>`}
export function ficheT(E,p,entete,eur){const A=ACH[p.a],n=cote(p),ct=contrat(p),b=ct=="bail";return entete(p.ok?b?"Terrain loué":"Terrain vendu":b?"Bail en préparation":"Terrain en vente",A.c)+`<section><dl class="cq"><dt>${b?"Locataire":"Acheteur"}</dt><dd>${A.t.replace(/^(Un|La) /,"").replace(/^./,z=>z.toUpperCase())}</dd><dt>Contrat</dt><dd>${CTR[ct].t}</dd><dt>À la signature</dt><dd>${eur(p.p)}</dd>${b?`<dt>Loyer, chaque année</dt><dd>${eur(loyer(p.a,n))}</dd>`:""}<dt>Avis du conseil de surveillance</dt><dd class="${p.avis=="défavorable"?"m":""}">${p.avis}</dd></dl><p><b>${aspect(p.a,n,ct,p.g??1)}.</b></p>${p.ok?`<p>${A.x} ${dit(effets(p.a,n,ct))}.</p>`:`<p>Signature dans ${nb(Math.max(1,Math.ceil((p.f-E.t)/7-.01)),"semaine")} : le terrain est désaffecté, puis déclassé.</p><button class="bt g" data-trx="${p.id}">Renoncer</button>`}</section>`}

/* ---------- le dessin : des piquets et un panneau, puis ce que l'acheteur a bâti. Centre en 0, côté w.
   L'acheteur, le contrat, la place et la taille de la ville changent la silhouette ; le numéro de la parcelle change les couleurs */
const BL="#f6f5f0",G="#8d8b85",VT="#8fb6cf";
const arbre=(q,x,z,s=1)=>q.cy(.1,.8*s,"#8a4b12",x,0,z,.08,6).bl(.6*s,"#4fae88",x,1.15*s,z,8);
const volume=(q,x,z,l,p,e,mur,o={})=>{const h=.95,H=e*h;q.bo(l,H,p,mur,x,o.y||0,z);for(let i=0;i<e;i++){const y=(o.y||0)+i*h+.28;q.bo(l-.4,.48,p+.05,o.v||VT,x,y,z).bo(l+.05,.48,p-.4,o.v||VT,x,y,z);if(o.balcon)q.bo(l+.24,.09,.5,BL,x,y-.14,z+p/2+.2).bo(l+.24,.26,.05,o.balcon,x,y-.06,z+p/2+.43)}const nx=Math.max(2,Math.round(l/.8)),nz=Math.max(2,Math.round(p/.8));for(let i=1;i<nx;i++)q.bo(.14,H,p+.08,mur,x-l/2+i*l/nx,o.y||0,z);for(let i=1;i<nz;i++)q.bo(l+.08,H,.14,mur,x,o.y||0,z-p/2+i*p/nz);/* quelques fenêtres s'allument le soir */for(let e1=0;e1<e;e1++){const y=(o.y||0)+e1*h+.28;for(let i=0;i<nx;i++)if((e1*5+i*3+nx+Math.round(l*7))%7<2)q.bo(l/nx-.16,.48,.04,"#f5dc9a",x-l/2+(i+.5)*l/nx,y,z+p/2+.025,0,1);for(let i=0;i<nz;i++)if((e1*3+i*5+nz)%7<2)q.bo(.04,.48,p/nz-.16,"#f5dc9a",x+l/2+.025,y,z-p/2+(i+.5)*p/nz,0,1)}q.bo(l+.16,.15,p+.16,o.toit||BL,x,(o.y||0)+H,z);return(o.y||0)+H+.15};
const pan=(q,x,y,z,l,h,p,c)=>q.geo(pignon(l,h,p),c,x,y,z);
export function dessine(q,p,w){const h=w/2-.25,c=ACH[p.a].c,n=cote(p),ct=contrat(p),g=p.g??1,e=etages(p.a,n,ct,g),v=(p.id*3+p.x+p.z)%4;
 for(const[x,z]of[[-h,-h],[h,-h],[-h,h],[h,h],[0,-h],[0,h],[-h,0],[h,0]])q.bo(.12,.6,.12,BL,x,0,z);for(const s of[-h,h])q.bo(w-.5,.06,.06,c,0,.45,s).bo(.06,.06,w-.5,c,s,.45,0);
 if(!p.b){q.bo(.12,1.9,.12,G,-.8,0,h-.8).bo(.12,1.9,.12,G,.8,0,h-.8).bo(2.3,1.1,.1,c,0,1.2,h-.8).bo(1.7,.16,.04,BL,0,1.85,h-.73).bo(1.2,.16,.04,BL,0,1.5,h-.73);if(p.ok){q.bo(w*.5,.2,w*.4,"#a58365",-.2,0,-.8).bo(1,.7,1,"#c98d63",w*.24,0,-1.4);for(let i=0;i<5;i++)q.bo(.1,1+i%2*.5,.1,G,-w*.22+i*w*.1,.1,-.8)}return}
 /* le jardin du cahier des charges, ou la dalle d'une vente libre */
 const D=w-.9;q.bo(D,.05,D,ct=="libre"?"#d9d2c1":"#8ec76f",0,0,0);const jar=()=>{for(const s of[-1,1]){arbre(q,s*(h-.6),h-.6,1);arbre(q,s*(h-.6),-h+.6,.9)}q.bo(.7,.03,D,"#e2cf9f",0,.05,0);if(n>3)for(let i=0;i<5;i++)q.bl(.16,["#c22d25","#f0b91e","#f2a7c0","#fff"][i%4],-1.2+i*.6,.16,h-.55,5)};if(ct!="libre")jar();
 if(p.a=="prom"){const mur=["#efece3","#f1d9b5","#e9dfe6","#dfe7ea"][v];
  if(ct=="bail"){const y=volume(q,0,-.5,D*.78,D*.42,e,"#c98d63",{balcon:"#8a5a34",toit:"#7a5636"});for(let i=0;i<3;i++)q.geo(new T3.BoxGeometry(D*.2,.05,D*.26),"#1f3f74",-D*.25+i*D*.25,y+.24,-.5,0,-.35)}
  else if(g<1){const k=n-1;for(let i=0;i<k;i++){const l=D*.9/k,x=-D*.45+(i+.5)*l,y=volume(q,x,-.4,l-.1,D*.42,e,[mur,BL,"#eec6b4"][i%3],{});pan(q,x,y-.05,-.4,l,.8,D*.45,["#b5532f","#6f7f8c"][(i+v)%2])}}
  else if(e>6){const l=D*.46,y=volume(q,-D*.12,-D*.1,l,l,e,v%2?"#2f4766":BL,{balcon:c,v:"#6fa8cf"});q.bo(l*.6,.7,l*.6,"#3a3f49",-D*.12,y,-D*.1).cy(.05,1.6,"#262624",-D*.12,y+.7,-D*.1,.03,5);volume(q,D*.29,D*.05,D*.26,D*.5,Math.max(2,e>>1),mur,{balcon:c})}
  else{const y=volume(q,-D*.2,-D*.14,D*.42,D*.44,e,mur,{balcon:c});q.bo(D*.2,.5,D*.2,G,-D*.2,y,-D*.14);const y2=volume(q,D*.25,-D*.08,D*.36,D*.4,Math.max(1,e-1),v%2?"#e9d3bd":BL,{balcon:c});if(ct=="charte")q.bo(D*.3,.12,D*.34,"#6cae5b",D*.25,y2,-D*.08)}
  if(ct=="libre"&&n>3)q.bo(D*.44,.05,D*.2,BL,0,.04,D*.34).bo(D*.4,.05,D*.16,"#4fa7cf",0,.07,D*.34)}
 else if(p.a=="ville"){const K=["#f0b91e","#c22d25","#23479a","#4fae88","#e0752d","#c2409a"];
  if(ct=="bail"){for(let i=0;i<n;i++){const l=D/n,x=-D/2+(i+.5)*l;for(let j=0;j<e;j++)q.bo(l-.12,.9,D*.36,K[(i+j*2+v)%6],x+(j%2?.12:0),j*.95,-D*.12).bo(l*.5,.46,.05,VT,x+(j%2?.12:0),j*.95+.24,D*.065);}q.bo(D,.12,D*.4,BL,0,e*.95,-D*.12)}
  else if(g<1){const L=[[-.3,-.26],[.02,-.26],[.34,-.26],[-.18,.22],[.2,.22]].slice(0,n+1>5?5:n+1);L.forEach(([x,z],i)=>{const y=volume(q,x*D,z*D,D*.24,D*.24,e,K[(i+v)%6],{});pan(q,x*D,y-.05,z*D,D*.27,.7,D*.27,"#44443f")})}
  else{const t=D*.22,B=[[0,-(D-t)/2+.1,D*.94,t],[-(D-t)/2+.1,.1,t,D*.55],[(D-t)/2-.1,.1,t,D*.55]];B.forEach(([x,z,l,d],i)=>{const y=volume(q,x,z,l,d,Math.max(1,e-(i?1:0)),i?K[(v+i)%6]:BL,{toit:K[(v+3)%6]});if(!i)for(let k=0;k<3;k++)q.geo(new T3.BoxGeometry(D*.22,.05,t*.6),"#1f3f74",-D*.3+k*D*.3,y+.22,z,0,-.35)});q.bo(D*.42,.05,D*.42,"#8ec76f",0,.05,.2);arbre(q,-.6,.3,1);arbre(q,.7,-.2,.8);/* l'aire de jeux */q.bo(.1,.9,.1,K[1],.3,.05,1).bo(.7,.08,.3,K[0],.62,.5,1,0)}}
 else{const mur=["#d2d1cc","#efe6d2","#dfe7ea","#e9d3bd"][v];
  if(ct=="bail"){volume(q,0,-.3,D*.74,D*.44,e,"#e9d6ad",{toit:c})}else{const y=volume(q,-D*.04,-D*.12,D*.8,D*.5,e,mur,{toit:c,v:g>1?"#6fa8cf":VT});if(g>1)volume(q,D*.2,-D*.12,D*.3,D*.56,e+1,BL,{toit:c,v:"#6fa8cf"});else q.bo(1,.5,1,G,-D*.2,y,-D*.12)}
  q.bo(1.1,.9,.1,"#262624",0,0,D*(ct=="bail"?-.3/D+.23:.14)).bo(.12,2.4,.12,G,h-.7,0,h-.7).bo(1.5,.9,.1,c,h-.8,1.7,h-.7).bo(.5,.14,.04,BL,h-.8,2.08,h-.63).bo(.14,.5,.04,BL,h-.8,1.9,h-.63);for(let i=0;i<(g>1?3:2);i++)q.bo(.8,.4,1.5,["#23479a","#e9e4d6","#c22d25"][i],-h+.9+i*1.05,.1,h-1.1).bo(.7,.28,.8,"#33506e",-h+.9+i*1.05,.5,h-1.15)}}

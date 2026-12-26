/* Le rang de l'hôpital : ce qu'il est devenu aux yeux du territoire, de l'hôpital de proximité au CHU.
   Réalité : un CHU est un centre hospitalier régional lié par convention à une université qui forme des médecins.
   Orléans l'est devenu en octobre 2023, par une convention signée avec les universités d'Orléans et de Tours (CNG, fiche de poste, 2025).
   Les seuils et les effets chiffrés sont des réglages du jeu. */
import{SERV}from"./donnees.js";import*as M from"./moteur.js";import*as V from"./vie.js";import*as P from"./politique.js";
const vifs=E=>E.bats.filter(b=>b.ok&&b.k!="arb"),a=(E,...K)=>K.every(k=>vifs(E).some(b=>b.k==k)),nb=(n,m)=>`${n.toLocaleString("fr")} ${m}${n>1?"s":""}`,pc=x=>Math.round(x*100);
const antenne=E=>!!E.par?.L.some(p=>p.k=="chu"&&p.ok),faculte=E=>!!E.par?.L.some(p=>p.k=="univ"&&p.ok);
const nS=n=>({t:`${n} services ouverts`,v:E=>`${vifs(E).length} aujourd'hui`,ok:E=>vifs(E).length>=n}),cf=(k,nom,n)=>({t:`Confiance ${nom} à ${n}`,v:E=>`${Math.round(E.conf[k])} aujourd'hui`,ok:E=>E.conf[k]>=n}),sv=(t,...K)=>({t,v:E=>{const m=K.filter(k=>!a(E,k));return K.length==1?"pas encore ouvert":m.length==K.length?"aucun des "+m.length:"il manque : "+m.map(k=>SERV[k].nom.toLowerCase()).join(", ")},ok:E=>a(E,...K)}),pt=n=>({t:`${n} % des patients du territoire soignés chez vous`,v:E=>`${pc(M.part(E))} % aujourd'hui`,ok:E=>M.part(E)*100>=n});
/* m : effets, une fois le rang atteint. Ils remplacent ceux du rang précédent */
export const RANGS=[
{t:"Hôpital de proximité",c:"#6f7f8c",x:"Des urgences, et bientôt de la médecine. Le reste traverse le pont.",e:"",m:[],q:[]},
{t:"Centre hospitalier",c:"#23479a",x:"On vient ici pour être soigné, plus seulement pour être orienté.",e:"Candidats +3 %, 60 000 € par an de l'ARS.",m:[["rec",1.03],["dot",60]],q:[nS(5),sv("Médecine, imagerie et laboratoire","med","ima","lab"),cf("usa","des usagers",45)]},
{t:"Hôpital de recours",c:"#197754",x:"Les hôpitaux voisins vous envoient ce qu'ils ne savent pas faire.",e:"Candidats médecins +6 %, 140 000 € par an de l'ARS, 3 % de patients en plus.",m:[["rec",1.03],["recM",1.06],["dot",140],["vague",1.03]],q:[nS(9),sv("Chirurgie et bloc opératoire","chir","bloc"),cf("tut","de l'ARS",45),pt(60)]},
{t:"Centre hospitalier régional",c:"#d06a12",x:"Les soins les plus lourds de la région se font sur l'île.",e:"Candidats médecins +10 %, 240 000 € par an de l'ARS, 6 % de patients en plus.",m:[["rec",1.04],["recM",1.1],["dot",240],["vague",1.06]],q:[nS(11),sv("Soins critiques","rea"),cf("tut","de l'ARS",50),cf("med","des médecins",50),pt(65)]},
{t:"Centre hospitalier universitaire",c:"#6a3f9c",x:"On y soigne, on y enseigne et on y cherche, souvent dans le même couloir.",e:"Candidats médecins +30 %, 900 000 € par an pour l'enseignement et la recherche, 8 % de patients en plus. Séjours plus longs de 2 %.",m:[["rec",1.06],["recM",1.3],["dot",900],["vague",1.08],["los",1.02]],q:[sv("École d'infirmiers","ifsi"),{t:"Une antenne du CHU voisin, déjà ouverte",v:()=>"à négocier dans l'écran Politique",ok:antenne},cf("med","des médecins",60),{t:"Convention votée avec l'université, faculté bâtie",v:E=>E.par?.L.some(p=>p.k=="univ")?"faculté en chantier":"à négocier dans l'écran Politique",ok:faculte}]}];
export const rang=E=>E.rang||0;
/* la convention avec l'université se négocie dès que tout le reste est prêt */
export const peutUniv=E=>rang(E)>=3&&RANGS[4].q.slice(0,3).every(q=>q.ok(E));
export const modifs=E=>RANGS[rang(E)].m.map(([cle,v])=>({cle,v}));
export function passe(E){if(E.rang==null&&E.t>420){E.rang=0;while(E.rang<3&&RANGS[E.rang+1].q.every(q=>q.ok(E)))E.rang++;(E.rangs??={})[E.rang]=Math.floor(E.t);if(E.rang&&!E.seul)E.ev.push(["dit",`Votre hôpital a désormais un rang : ${RANGS[E.rang].t.toLowerCase()}. Il s'affiche en haut à droite.`]);return}
 const R=RANGS[rang(E)+1];if(!R||E.seul||E.nuit||E.noir||E.inc||E.cartes?.length||E.t<(E.rangs?.[rang(E)]??-99)+90||!R.q.every(q=>q.ok(E)))return;E.rang=rang(E)+1;(E.rangs??={})[E.rang]=Math.floor(E.t);P.journal(E,`Nouveau statut : ${R.t.toLowerCase()}.`,R.c);V.apprends(E,E.rang==4?"chu":"rang");V.pose(E,"rang")}
const R0=E=>RANGS[rang(E)],MOT=["","Le maire demande si le mot « centre » est définitif.","Trois directeurs voisins vous appellent par votre prénom. L'un d'eux se trompe.","La région change les panneaux de l'autoroute. L'un indique encore l'ancien parking.","Le premier professeur demande où se trouve son bureau. Il y en a quatre à partager."];
export const CARTE={rang:{t:E=>`Vous dirigez un ${R0(E).t.toLowerCase()}`,j:21,d:1,txt:E=>`${R0(E).x} ${MOT[rang(E)]}`,c:[
 {t:"Fêter la nouvelle avec les équipes",e:"30 000 €. Confiance des soignants +4, fatigue −2 pendant deux mois.",f:E=>{M.verse(E,-30);V.conf(E,"soi",4);V.effet(E,"fat",-2,60);return"Il restait du gâteau pour l'équipe de nuit. C'est une première."}},
 {t:"Ouvrir les portes aux habitants",e:"30 000 €. Confiance des usagers +4.",f:E=>{M.verse(E,-30);V.conf(E,"usa",4);return"Six cents visiteurs. Le bloc factice a eu plus de succès que le discours."}},
 {t:"Écrire à l'agence pour demander davantage",e:"200 000 € versés une fois. Confiance de l'ARS −3.",f:E=>{M.verse(E,200);V.conf(E,"tut",-3);return"L'agence verse, et note que vous n'avez pas attendu une semaine."}}]}};
export const SAVOIR={
rang:["Tous les hôpitaux publics n'ont pas le même rôle","Les centres hospitaliers régionaux ont une vocation régionale liée à leur haute spécialisation. Leur liste est fixée par décret. Les autres hôpitaux publics sont des centres hospitaliers. Dans le jeu, « hôpital de recours » est une étape inventée entre les deux.","DREES, Les établissements de santé, édition 2025, annexe 2"],
chu:["Comment un hôpital devient CHU","Un CHU est un centre hospitalier régional qui a signé une convention avec une université formant des médecins, des pharmaciens ou des dentistes. Orléans l'est devenu en octobre 2023, vingt mois après la décision du Premier ministre.","DREES, édition 2025, annexe 2 ; CNG, fiche de poste du CHU d'Orléans, 2025"]};

/* ---------- le bouton, la fiche */
const SIL=[[1,1],[2,2],[3,3],[4,3],[5,4]];
/* une silhouette qui grandit avec le rang */
export const dessin=(n,c,h=40)=>{const[w,e]=SIL[n],W=w*13+6;return`<svg viewBox="0 0 71 56" height="${h}" aria-hidden="true">${Array.from({length:w},(_,i)=>{const H=12+((i*7)%3+e)*8-(i%2?6:0),x=(71-W)/2+3+i*13;return`<rect x="${x}" y="${54-H}" width="12" height="${H}" fill="${c}"/><rect x="${x+3}" y="${58-H}" width="6" height="4" fill="#fff" opacity=".8"/>`}).join("")}<rect x="0" y="54" width="71" height="2" fill="${c}"/>${n==4?`<path d="M35 0l15 6-15 6-15-6z" fill="#f0b91e"/>`:""}</svg>`};
const faits=(E,R)=>R.q.filter(q=>q.ok(E)).length;
export function bouton(E,ouv,nom){const n=rang(E),R=RANGS[n],S=RANGS[n+1];return`<button data-f="rang" aria-pressed="${ouv}" style="--c:${R.c}">${dessin(n,"#fff",34)}<b>${nom||R.t}</b>${S?`<i class="qr" aria-label="Rang suivant : ${faits(E,S)} conditions sur ${S.q.length}">${S.q.map(q=>`<i class="${q.ok(E)?"o":""}"></i>`).join("")}</i>`:""}</button>`}
export function fiche(E,entete,eur){const n=rang(E),R=RANGS[n],S=RANGS[n+1],B=vifs(E),av=E.passe?.at(-1),prem=E.passe?.[0],lits=B.reduce((s,b)=>s+(SERV[b.k].lits?M.places(E,b):0),0),ag=B.reduce((s,b)=>s+b.s+b.m,0);
 return entete(R.t,R.c)+`<section class="rgs"><div class="ech">${RANGS.map((r,i)=>`<span class="${i==n?"ici":""}">${dessin(i,i<=n?r.c:"#c9c7bf",44)}</span>`).join("")}</div><p class="gr">${R.x}</p>${R.e?`<p><b>${R.e}</b></p>`:""}</section>`
 +(S?`<section><h3>Pour devenir ${S.t.toLowerCase()}</h3>${S.q.map(q=>{const o=q.ok(E);return`<div class="amf ${o?"ok":""}"><b>${q.t}</b><span>${o?"Rempli":q.v(E)}</span></div>`}).join("")}${n==3?`<button class="bt" data-ec="politique">Ouvrir l'écran Politique</button>`:""}<p>Vous y gagnerez : ${S.e.charAt(0).toLowerCase()+S.e.slice(1)}</p></section>`:"")
 +(n?`<section><button class="bt" data-f="coop">Coopérations<em>${(E.coop||[]).length} signées</em></button></section>`:"")
 +`<section><h3>Votre poids dans la région</h3><dl class="cq"><dt>Patients du territoire soignés chez vous</dt><dd>${pc(M.part(E))} %</dd>${av?`<dt>Patients soignés l'an dernier</dt><dd>${av.sorties.toLocaleString("fr")}</dd>`:""}${av&&prem!=av?`<dt>La première année</dt><dd>${prem.sorties.toLocaleString("fr")}</dd>`:""}<dt>Services ouverts</dt><dd>${B.length}</dd><dt>Places ouvertes</dt><dd>${lits.toLocaleString("fr")}</dd><dt>Soignants et médecins</dt><dd>${Math.round(ag).toLocaleString("fr")}</dd></dl></section>`}
/* le mât à l'entrée : un drapeau de plus à chaque rang */


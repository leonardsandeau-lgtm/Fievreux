/* La ville partagée : cinq quartiers que les deux hôpitaux courtisent, un conseil municipal qui n'aide que le mieux entouré.
   Quartiers, élus et effets sont inventés. */
import*as M from"./moteur.js";import*as V from"./vie.js";import*as VI from"./ville.js";
const AN=364,D=E=>E.duo,jour=E=>Math.floor(E.t),eur=k=>`${Math.round(k)}\u00a0000\u00a0€`;
let O=null;export const relie=o=>O=o;
export const QUARTIERS={
port:{t:"Le port",x:"4 % de patients en plus",el:"Armelle Quillivic, patronne pêcheuse",c:"#23479a",m:[["vague",1.04],["prog",1.04]]},
vieille:{t:"La vieille ville",x:"Confiance des habitants +3",el:"Honoré Pinsec, notaire à la retraite",c:"#8f1f19",m:[["usa",3]]},
campus:{t:"Le campus",x:"8 % de candidats en plus",el:"Zélie Marchetti, étudiante en droit",c:"#197754",m:[["rec",1.08]]},
halles:{t:"Les halles",x:"100 000 € par an",el:"Bastien Lardon, charcutier",c:"#b9560f",m:[["dot",100]]},
hauts:{t:"Les hauts de la ville",x:"Fatigue −2, l'air y est bon",el:"Marguerite d'Aubrac, qui signe tout",c:"#6a3f9c",m:[["fat",-2]]}};
export const ACT={
perm:{t:"Tenir une permanence",c:30,v:10,x:"Un café, une chaise, et tous les problèmes du quartier."},
gestes:{t:"Apprendre les gestes qui sauvent",c:15,v:9,x:"Sur la place, avec les pompiers. Fatigue +1 pendant deux semaines."},
promet:{t:"Promettre un arrêt de bus",c:0,v:20,x:"Gratuit aujourd'hui. Dans quatre mois, il faudra payer 90 000 € ou décevoir."},
chuchote:{t:"Chuchoter au marché",c:0,v:0,b:1,x:"Il perd 12 points de soutien ici. Trois fois sur dix, on reconnaît votre voix : 1 point de moins au classement."}};
const Q=E=>D(E).q??=Object.fromEntries(Object.keys(QUARTIERS).map(k=>[k,0])),lui=E=>D(E).R?.q||{};
export const diff=(E,k)=>(Q(E)[k]||0)-(lui(E)[k]||0),SEUIL=8,tenus=(E,s=1)=>Object.keys(QUARTIERS).filter(k=>diff(E,k)*s>=SEUIL);
export const etat=E=>Object.fromEntries(Object.entries(Q(E)).map(([k,v])=>[k,Math.round(v*10)/10]));
export function modifs(E){if(!D(E).R)return[];return tenus(E).flatMap(k=>QUARTIERS[k].m.map(([cle,v])=>({cle,v})))}
export const attend=E=>Math.max(0,Math.ceil((D(E).qT||0)-E.t));
export function agit(E,a,k){const A=ACT[a],d=D(E);if(!A||!QUARTIERS[k]||attend(E)||!M.peutPayer(E,A.c))return null;if(a=="promet"&&(d.pro||[]).some(z=>z.k==k))return null;M.verse(E,-A.c,`Ville : ${A.t.replace(/^./,c=>c.toLowerCase())}`);d.qT=E.t+8;const n=QUARTIERS[k].t;
 if(a=="chuchote"){O.envoi(E,{k:"mur",q:k});if(V.de1(E,d.hote+"mu"+jour(E))<.3){d.pen=(d.pen||0)+1;V.conf(E,"usa",-1);return`${n} : on a reconnu votre voix. Il ne fallait pas commander un café à votre nom.`}return`${n} : la rumeur fait le tour du marché avant vous.`}
 Q(E)[k]=Math.min(60,Q(E)[k]+A.v);if(a=="gestes")V.effet(E,"fat",1,14);if(a=="promet")(d.pro??=[]).push({k,t:E.t+120});
 return{perm:`${n} : quarante personnes, et trois cahiers de doléances. Soutien en hausse.`,gestes:`${n} : cent habitants savent masser un mannequin. Les pompiers ont applaudi.`,promet:`${n} : l'arrêt de bus est promis. Quelqu'un l'a écrit, avec la date.`}[a]}
/* un vote sur deux attribue la prochaine ligne de transport ; si la ville est encore trop petite, c'est une ligne de bus directe */
const ligneDe=(E,s)=>VI.suivante(E,s)&&!VI.travaux(E,s)&&VI.habitants(E)>=VI.seuil(E,VI.suivante(E,s))?VI.suivante(E,s):0;
const PRIX=[["la ligne de bus directe",E=>{V.effet(E,"usa",4,300);V.effet(E,"vague",1.03,300)},"Les habitants descendent devant votre porte."],["la subvention annuelle",E=>M.verse(E,400,"Subvention de la ville"),"400 000 € pour la maison choisie."],["la vente d'un terrain communal, au profit de la santé",E=>M.verse(E,380,"Vente d'un terrain communal"),"380 000 € vont à la maison choisie."]];
function vote(E){const d=D(E),v=d.vo,y=d.voL?.[v.n];if(!y)return;d.voL={};d.vo=0;let a=0,b=0;for(const k in QUARTIERS){const g=(v.s[k]||0)-(y.s[k]||0);if(g>=SEUIL)a++;if(-g>=SEUIL)b++}
 /* à égalité, le maire tranche pour l'hôpital le plus en retard */
 if(v.n%2){a+=v.p||0;b+=y.p||0;/* l'hôpital le moins bien desservi part avec un quartier d'avance */const x=retard(E);if(x>0)a++;if(x<0)b++}const P=PRIX[rg(v.n)],moi=a!=b?a>b:v.e!=y.e?v.e>y.e:!!d.hote;const s=moi?VI.site(E):1-VI.site(E),deja=VI.lignesDe(E).find(x=>x.vo==v.n),L=v.n%2?deja?deja.n:ligneDe(E,s):0;if(L&&!deja)VI.ouvreLigne(E,s,v.j??jour(E),v.n);else if(moi)P[1](E);if(v.p&&!moi)M.verse(E,VI.PRIXCO,"Cofinancement rendu par la ville");const eg=a==b?`Égalité des quartiers. Le maire tranche pour l'hôpital en retard : `:"";
 O.dit(E,`Conseil municipal, ${L?"la ligne de transport":P[0]}. ${eg}${moi?`c'est pour ${d.hM}. ${L?`${VI.LIGNES[L].t} arrive dans ${Math.round(VI.LIGNES[L].j/7)} semaines.`:P[2]}`:`c'est pour ${d.hL}.${v.p?" Vos 250 000 € sont rendus.":""}`} ${a} ${a>1?"quartiers":"quartier"} pour vous, ${b} pour ${d.lui}.`.replace("santé. c'","santé. C'").replace(/\. c'est/,". C'est"));E.ev.push(["duo","suite"])}
export const RECU={mur(E,m){if(!QUARTIERS[m.q])return;const q=Q(E);q[m.q]=Math.max(-20,q[m.q]-12);O.dit(E,`${QUARTIERS[m.q].t} : on raconte des choses sur votre hôpital. Votre soutien baisse.`)},vote(E,m){(D(E).voL??={})[m.n]={s:m.s,e:m.e,p:m.p?1:0}}};
export function passe(E){const d=D(E),j=jour(E),qj=j%AN,q=Q(E);if(d.qJ==j)return;d.qJ=j;for(const k in q)q[k]*=.996;
 const p=(d.pro||[]).find(z=>z.t<=E.t);if(p&&!d.proX){d.proX=p;d.pro=d.pro.filter(z=>z!=p);V.pose(E,"duo_promesse")}
 if(qj==136||qj==276)O.dit(E,`Dans deux semaines, le conseil municipal attribue ${lot(E,nv(j+14))} à un seul hôpital. Il regardera quel quartier soutient qui.${nv(j+14)%2?" Cofinancer la ligne compte comme un quartier de plus.":""}`);
 if((qj==150||qj==290)&&d.voJ!=j){d.voJ=j;d.vo={n:nv(j),s:etat(E),e:Math.round((d.ec||0)*10)/10,j,p:d.cof==nv(j)?1:0};O.envoi(E,{...d.vo,k:"vote"})}if(d.vo)vote(E)}
const nv=j=>Math.floor(j/AN)*2+(j%AN>200?1:0);
/* un numéro pair : l'argent ou le terrain ; un numéro impair : la ligne */
const rg=n=>n%2?0:1+n/2%2;
const lot=(E,n)=>n%2?VI.LIGNES.some((l,i)=>i&&(ligneDe(E,0)==i||ligneDe(E,1)==i))?"la prochaine ligne de transport":PRIX[0][0]:PRIX[rg(n)][0];
export const prochain=E=>{const q=jour(E)%AN,c=q<150?150:q<290?290:514,n=nv(jour(E)-q+c);return{n:c-q,i:n,t:lot(E,n)}};
const retard=E=>VI.prevu(E,1-VI.site(E))-VI.prevu(E,VI.site(E));
/* cofinancer : une fois par vote sur une ligne, rendu si la ligne va en face */
export const cofinance=E=>{const d=D(E),c=prochain(E);if(!(c.i%2)||d.cof==c.i||!M.peutPayer(E,VI.PRIXCO))return null;d.cof=c.i;M.verse(E,-VI.PRIXCO,"Cofinancement d'une ligne de transport");return"Le conseil municipal a reçu votre participation. Elle comptera comme un quartier."};
export const CARTE={duo_promesse:{t:"L'arrêt de bus promis",j:10,d:1,txt:E=>{const p=D(E).proX;return`${QUARTIERS[p?.k]?.t||"Le quartier"} attend l'arrêt de bus depuis quatre mois. ${QUARTIERS[p?.k]?.el||"Un élu"} a gardé le papier où vous l'aviez promis.`},c:[
 {t:"Tenir la promesse",e:"90 000 €. Le quartier vous reste fidèle.",f:E=>{const d=D(E),k=d.proX.k;d.proX=0;M.verse(E,-90);Q(E)[k]=Math.min(60,Q(E)[k]+8);return"L'arrêt est inauguré. Le bus aussi est venu, avec six minutes de retard."}},
 {t:"Expliquer que c'est compliqué",e:"Gratuit. Le quartier vous tourne le dos.",f:E=>{const d=D(E),k=d.proX.k;d.proX=0;Q(E)[k]-=30;V.conf(E,"usa",-2);return"Vous avez parlé vingt minutes. Un panneau « arrêt de bus » a été posé devant chez vous, la nuit."}}]}};
/* l'écran */
export function ecran(E,sel){const d=D(E),n=attend(E),c=prochain(E),k=QUARTIERS[sel]?sel:"port",K=QUARTIERS[k],df=diff(E,k);return`<p class="gr"><b>Conseil municipal dans ${c.n} ${c.n>1?"jours":"jour"}.</b> Il attribue ${c.t} à l'hôpital qui tient le plus de quartiers.</p>${c.i%2?`<button class="co3" data-du="cof:x" ${d.cof==c.i||!M.peutPayer(E,VI.PRIXCO)?"disabled":""}><strong>${d.cof==c.i?"Ligne cofinancée":"Cofinancer la ligne"}</strong><b>${eur(VI.PRIXCO)}</b><span>Compte comme un quartier de plus à ce vote. La somme est rendue si la ligne va en face.</span></button>${retard(E)?`<p>L'hôpital le moins bien desservi part avec un quartier d'avance : ${retard(E)>0?"c'est vous":"c'est "+d.lui}.</p>`:""}`:""}<div class="qv">${Object.entries(QUARTIERS).map(([z,q])=>{const v=diff(E,z);return`<button data-du="qu:${z}" aria-pressed="${z==k}" style="--q:${v>=SEUIL?"#23479a":v<=-SEUIL?"#c22d25":"#77756e"}"><b>${q.t}</b><span>${v>=SEUIL?"avec vous":v<=-SEUIL?"avec "+d.lui:"hésite"}</span></button>`}).join("")}</div>
 <h3>${K.t}</h3><p>${K.el}. Le quartier donne à qui le tient : ${K.x.replace(/^./,x=>x.toLowerCase())}.</p><p>${Math.abs(df)<SEUIL?`Personne ne le tient. Il faut ${SEUIL} points d'avance, vous en avez ${String(Math.round(df)).replace("-","−")}.`:df>0?`Vous avez ${Math.round(df)} points d'avance.`:`${d.lui} a ${Math.round(-df)} points d'avance.`}${(d.pro||[]).some(z=>z.k==k)?" <b>Un arrêt de bus y est promis.</b>":""}</p>
 ${n?`<p><b>Prochaine action en ville dans ${n} ${n>1?"jours":"jour"}.</b></p>`:""}${Object.entries(ACT).map(([a,A])=>`<button class="co3" data-du="ville:${a}:${k}" ${n||!M.peutPayer(E,A.c)||a=="promet"&&(d.pro||[]).some(z=>z.k==k)?"disabled":""}><strong>${A.t}</strong><b>${A.c?eur(A.c):"Gratuit"}</b><span>${A.x}</span>${A.v?`<em>Soutien +${A.v}</em>`:""}</button>`).join("")}`}

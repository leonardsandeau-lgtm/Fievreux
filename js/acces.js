/* L'accès à l'île, agrandi par le joueur : un second pont pour les ambulances, et un parc de stationnement sur l'eau.
   Séparer l'accès des piétons et celui des véhicules : recommandations de la SFMU sur l'architecture des structures de médecine d'urgence, 2024.
   Prix, délais, capacités et effets : réglages du jeu. */
import{N,PONT,SERV,ALLEE}from"./donnees.js";import*as M from"./moteur.js";import*as V from"./vie.js";import*as RS from"./reseau.js";
export const PRIX2=1200,DUR2=112,CH2=30,SEUIL=6;
export const PRIXP=380,DURP=56,PLACES=60,CHP=[0,25,42,56],MAXP=3;
export const acc=E=>E.acc??={};
const lim=(x,a,b)=>Math.max(a,Math.min(b,x)),ix=(x,z)=>z*N+x,nb=(n,m)=>`${n} ${m}${n>1?"s":""}`;
const services=E=>E.bats.filter(b=>b.ok&&b.k!="arb").length;
export const ouvert=E=>services(E)>=SEUIL||!!E.acc;
export const pret2=E=>!!E.acc?.p2?.ok;
export const etages=E=>E.acc?.pk?.n||0;

/* ---------- le second pont. Il arrive où le joueur le veut, au sud ou à l'est */
const urgences=E=>E.bats.find(b=>b.k=="urg"&&b.ok);
/* une case de rive convient si elle est au sud, à droite du premier pont (le parc de stationnement est à gauche), ou à l'est */
const rive=(E,c)=>{const x=c%N,z=c/N|0,i=E.ile;return z==i.z1&&x>=PONT+3&&x<i.x1?1:x==i.x1&&z>i.z0&&z<i.z1?2:0};
export function trace(E,s){const u=urgences(E),R=E.vr||{},v0=E.g[s];if(!u||!rive(E,s)||v0!==0&&v0!==1)return null;
 const t=SERV.urg.t,but=c=>{const a=c%N-u.x,b=(c/N|0)-u.z;return a>=0&&a<t&&(b==-1||b==t)||b>=0&&b<t&&(a==-1||a==t)},D=new Map([[s,0]]),av=new Map,F=new Set([s]);
 while(F.size){let c=-1;for(const f of F)if(c<0||D.get(f)<D.get(c))c=f;F.delete(c);if(but(c)){const L=[c];while(av.has(L[0]))L.unshift(av.get(L[0]));return L}const X=c%N,Z=c/N|0;for(const[a,b]of[[X+1,Z],[X-1,Z],[X,Z+1],[X,Z-1]]){const v=M.caseA(E,a,b),n=ix(a,b);if(v!==0&&v!==1)continue;const w=D.get(c)+(v===0||R[n]=="amb"?1:R[n]?6:3);if(w<(D.get(n)??1e9)){D.set(n,w);av.set(n,c);F.add(n)}}}return null}
export const prix2=(E,L)=>PRIX2+L.length*M.MARQUE+L.filter(c=>E.g[c]===0).length*ALLEE;
/* la case de rive visée, ou la plus proche qui convient */
export function vise(E,[x,z]){const L=[],i=E.ile;for(let a=i.x0;a<=i.x1;a++)L.push([a,i.z1]);for(let b=i.z0;b<i.z1;b++)L.push([i.x1,b]);const d=([a,b])=>Math.hypot(a-x,b-z);for(const[a,b]of L.sort((p,q)=>d(p)-d(q)))if(d([a,b])<9&&trace(E,ix(a,b)))return ix(a,b);return null}
/* seules les cases neuves sont réservées : une allée existante reste commune à tous */
export function batit2(E,c){const L=!E.acc?.p2&&trace(E,c);if(!L)return null;const p=prix2(E,L);if(!M.peutPayer(E,p))return null;const v=L.filter(c=>E.g[c]===0||E.vr?.[c]=="amb");for(const c of L)E.g[c]=1;M.investit(E,null,p);acc(E).p2={c,e:rive(E,c)-1,t0:E.t,f:E.t+DUR2,ok:0,u:"amb",v};E.carte=null;E.netV=(E.netV||0)+1;return acc(E).p2}
function ouvre2(E){const p=E.acc.p2;p.ok=1;const R=E.vr??={};/* l'ancienne voie des ambulances redevient commune : elles n'y passent plus */for(const c in R)if(R[c]=="amb"&&!p.v.includes(+c))delete R[c];for(const c of p.v)if(E.g[c]===1)R[c]="amb";E.carte=null;E.netV=(E.netV||0)+1;V.apprends(E,"pont2");const r=M.routeAmb(E);E.ev.push(["dit",r?.b2?r.seule?"Le second pont ouvre. Les ambulances vont jusqu'aux urgences sans croiser personne.":"Le second pont ouvre. Les ambulances partagent encore une allée avec les piétons.":"Le second pont ouvre, mais aucune allée ne le relie aux urgences."])}
export const usage=(E,u)=>{if(!E.acc?.p2)return;E.acc.p2.u=u;E.netV=(E.netV||0)+1};

/* ---------- le parc de stationnement : trois niveaux de soixante places */
export const demande=E=>{const n=RS.net(E),S=E.bats.reduce((s,b)=>s+b.s+b.m,0);return Math.round(S*.3+(n.st.pub.v||0)/2*.25+(n.st.pat.v||0)*.15)};
export const places=E=>etages(E)*PLACES;
export const couvre=E=>etages(E)?lim(places(E)/Math.max(1,demande(E)),0,1):0;
export function batitP(E){const k=acc(E).pk??={n:0,f:0};if(k.f||k.n>=MAXP||!M.peutPayer(E,PRIXP))return 0;M.investit(E,null,PRIXP);k.f=E.t+DURP;return 1}

export function passe(E){const A=E.acc;if(!A)return;if(A.p2&&!A.p2.ok&&E.t>=A.p2.f)ouvre2(E);if(A.pk?.f&&E.t>=A.pk.f){A.pk.f=0;A.pk.n++;V.apprends(E,"stationner");E.ev.push(["dit",`${A.pk.n==1?"Le parc de stationnement ouvre":"Un niveau de plus au parc de stationnement"} : ${places(E)} places, pour ${demande(E)} véhicules aux heures pleines.`])}}
export function modifs(E){const A=E.acc,m=[],p=(cle,v)=>m.push({cle,v});if(!A)return m;if(A.p2?.ok){p("dot",-CH2);if(M.routeAmb(E)?.b2)p("ei",A.p2.u=="amb"?.96:.98)}const n=etages(E);if(n){const c=couvre(E);p("dot",-CHP[n]);p("usa",3*c);p("soi",2*c);p("rec",1+.05*c)}return m}
/* un parc à soi rapporte plus quand le stationnement est payant */
export const rendement=E=>1+.4*couvre(E);

export const SAVOIR={pont2:["Séparer les ambulances des piétons","Les recommandations professionnelles demandent des accès séparés pour les piétons et pour les véhicules, et le moins de croisements possible entre les circuits. Ici, un second pont double aussi l'accès : quand l'un est bloqué, l'autre peut servir. Prix, délai et effets sont des réglages du jeu.","SFMU, Architecture des structures de médecine d'urgence, 2024"],
stationner:["Faire payer le stationnement","Le Sénat a voté le 17 décembre 2026 un texte qui rend le stationnement gratuit pour les patients hospitalisés à temps complet, ceux qui ont des soins répétés, leurs accompagnants, les parents d'un mineur hospitalisé et les titulaires d'une carte de stationnement pour personnes handicapées. Pour les autres, un plafond de 20 € par jour. Le texte n'est pas encore une loi : il retourne à l'Assemblée nationale. Le nombre de places et les effets sont des réglages du jeu.","Sénat, texte adopté n° 56, 17 décembre 2026"]};

/* ---------- la fiche */
export function fiche(E,entete,eur,choixP){const A=E.acc||{},p=A.p2,k=A.pk,n=etages(E),d=demande(E),r=p?.ok&&M.routeAmb(E),sem=f=>nb(Math.max(1,Math.ceil((f-E.t)/7-.01)),"semaine");
 return entete("L'accès à l'île","#5b7fa8")+`<section><h3>Un second pont, pour les ambulances</h3>${!p?`<p>Vous choisissez où il arrive : sur la rive sud, à droite du premier pont, ou sur la rive est. Une voie le relie aux urgences. Dans le jeu : les ambulances roulent plus vite si toute la voie est à elles, 4 % d'événements indésirables en moins, et une tempête coupe l'île moitié moins longtemps.</p><dl class="cq"><dt>Prix, avec la voie</dt><dd>environ ${eur(PRIX2+60)}</dd><dt>Travaux</dt><dd>${DUR2/7} semaines</dd><dt>Entretien</dt><dd>${eur(CH2)} par an</dd></dl><button class="bt" data-ac="pose">Choisir l'emplacement</button>`:!p.ok?`<p><b>Travaux, encore ${sem(p.f)}.</b></p>`:`<p>${!r?.b2?"<b>Aucune allée ne le relie aux urgences.</b> Les ambulances passent par le premier pont.":r.seule?"Les ambulances vont jusqu'aux urgences sans croiser personne.":"Les ambulances partagent une partie du trajet avec les piétons. L'outil Voie réservée peut la leur donner."}</p><div class="sg"><button data-ac="u:amb" aria-pressed="${p.u=="amb"}">Ambulances seules</button><button data-ac="u:deux" aria-pressed="${p.u=="deux"}">Avec les livraisons</button></div><p>${p.u=="deux"?"Les camions déchargent au bout du second pont. L'allée principale se dégage, mais les ambulances roulent moins vite. Effet sur les événements indésirables : −2 % au lieu de −4 %.":"Les camions continuent de livrer par le premier pont."}</p>`}</section>
<section><h3>Un parc de stationnement</h3><dl class="cq gros"><dt>Places</dt><dd>${places(E)||"aucune"}</dd><dt>Véhicules aux heures pleines</dt><dd>${d}</dd></dl><p>${n?`Il répond à ${Math.round(couvre(E)*100)} % des besoins.`:"Aujourd'hui, chacun se gare en ville et finit à pied."} Dans le jeu, un parc assez grand apporte 3 points de confiance des usagers, 2 points de confiance des soignants et 5 % de candidats en plus.</p>${k?.f?`<p><b>Travaux, encore ${sem(k.f)}.</b></p>`:n<MAXP?`<button class="bt" data-ac="parc">${n?"Ajouter":"Construire"} ${PLACES} places<em>${eur(PRIXP)}</em></button><p>${DURP/7} semaines de travaux. Entretien : ${eur(CHP[n+1]-CHP[n])} de plus par an.</p>`:""}</section>${choixP?`<section><h3>Tarif du stationnement</h3>${choixP}</section>`:""}`}
export const ficheOutil=(E,c,entete,eur)=>{const L=c!=null&&trace(E,c);return entete("Second pont","#5b7fa8")+`<section><p><b>Cliquez sur la rive sud, à droite du premier pont, ou sur la rive est.</b> La voie jusqu'aux urgences se dessine sous le curseur.</p>${L?`<dl class="cq gros"><dt>Prix, avec la voie</dt><dd>${eur(prix2(E,L))}</dd><dt>Longueur de la voie</dt><dd>${nb(L.length,"case")}</dd><dt>Dont allées partagées</dt><dd>${nb(L.filter(c=>E.g[c]===1&&E.vr?.[c]!="amb").length,"case")}</dd></dl>`:""}</section>`};

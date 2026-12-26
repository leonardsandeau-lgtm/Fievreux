/* Les rapports de force : ceux qui s'opposent font campagne, s'allient, et peuvent gagner un vote contre vous.
   Vous répondez avec du temps, des promesses à tenir et des alliés. Les partenariats votés se construisent sur la carte.
   Seuils, durées et effets : réglages du jeu. */
import{SERV,N}from"./donnees.js";import*as M from"./moteur.js";import*as V from"./vie.js";
import{GENS,DOSSIERS}from"./gens.js";import*as P from"./politique.js";import{galerieEn,localEn}from"./reseau.js";
const AN=364,lim=(x,a=0,b=100)=>Math.max(a,Math.min(b,x)),min=s=>s[0].toLowerCase()+s.slice(1),nb=(n,m)=>`${n} ${m}${n>1?"s":""}`;
const pre=k=>GENS[k].n,som=(E,q)=>E.bats.reduce((s,b)=>s+(b[q]||0),0)+(E["volant"+q.toUpperCase()]||0),manque=E=>{const c=E.bats.filter(b=>b.ok).reduce((s,b)=>s+M.cible(b,"S"),0);return Math.max(0,c-som(E,"s"))};

/* ---------- les promesses : une voix tout de suite, un engagement mesuré ensuite */
export const MAXP=2,PROM={
nadia:{j:120,b:E=>som(E,"s")+4,t:b=>`${b} soignants dans les effectifs`,ok:(E,b)=>som(E,"s")>=b,e:E=>`${som(E,"s")} aujourd'hui`},
patrice:{j:120,b:E=>Math.min(90,Math.round(E.conf.soi)+3),t:b=>`la confiance des soignants à ${b}`,ok:(E,b)=>E.conf.soi>=b,e:E=>`${Math.round(E.conf.soi)} aujourd'hui`},
francoise:{j:120,b:E=>Math.max(15,Math.round(E.fm||30)-3),t:b=>`la fatigue moyenne à ${b} ou moins`,ok:(E,b)=>(E.fm||30)<=b+.5,e:E=>`${Math.round(E.fm||30)} aujourd'hui`},
thomas:{j:90,b:()=>0,t:()=>"aucun intérimaire dans les services",ok:E=>!E.bats.some(b=>b.is||b.im||b.int),e:E=>`${nb(E.bats.filter(b=>b.is||b.im||b.int).length,"service")} en intérim`},
roche:{j:150,b:E=>som(E,"m")+2,t:b=>`${b} médecins dans les effectifs`,ok:(E,b)=>som(E,"m")>=b,e:E=>`${som(E,"m")} aujourd'hui`},
vauquelin:{j:150,b:()=>0,t:()=>"le bloc au complet, médecins et soignants",ok:E=>E.bats.some(b=>b.k=="bloc"&&b.ok&&b.s>=M.cible(b,"S")&&b.m>=M.cible(b,"M")),e:E=>{const b=E.bats.find(b=>b.k=="bloc");return b?`${Math.max(0,M.cible(b,"S")-b.s)+Math.max(0,M.cible(b,"M")-b.m)} postes vides`:"pas de bloc"}},
odile:{j:120,b:()=>5,t:b=>`${b} postes de soignants vides au plus`,ok:(E,b)=>manque(E)<=b,e:E=>`${nb(manque(E),"poste vide").replace("poste vides","postes vides")} aujourd'hui`},
victor:{j:120,b:E=>Math.max(200,Math.round(E.argent/100)*100+100),t:b=>`${b.toLocaleString("fr")} 000 € en caisse`,ok:(E,b)=>E.argent>=b,e:E=>`${Math.round(E.argent).toLocaleString("fr")} 000 € aujourd'hui`},
castaing:{j:120,b:()=>0,t:()=>"un résultat de l'année positif ou nul",ok:E=>M.resultat(E)>=0,e:E=>M.resultat(E)>=0?"tenu aujourd'hui":"en déficit aujourd'hui"},
maire:{j:120,b:E=>Math.min(92,Math.round(E.conf.usa)+3),t:b=>`la confiance des usagers à ${b}`,ok:(E,b)=>E.conf.usa>=b,e:E=>`${Math.round(E.conf.usa)} aujourd'hui`},
solene:{j:120,b:()=>3,t:b=>`${b} patients au plus devant la porte des urgences`,ok:(E,b)=>(E.bats.find(z=>z.k=="urg")?.file.length||0)<=b,e:E=>`${E.bats.find(z=>z.k=="urg")?.file.length||0} aujourd'hui`},
kergoat:{j:120,b:()=>0,t:()=>"aucun nouveau service de chirurgie d'un jour",ok:(E,b,p)=>!E.bats.some(z=>z.k=="hdj"&&z.id>p.n0),e:()=>"tenu aujourd'hui"}};
export const cours=E=>P.pol(E).dos||P.pol(E).mo||null;
export const promesses=E=>P.pol(E).prom||[];
export const peutPromettre=(E,k)=>{const d=cours(E);return!!d&&!d.v&&promesses(E).length<MAXP&&!promesses(E).some(p=>p.k==k)&&!(d.pr||{})[k]&&!PROM[k].ok(E,PROM[k].b(E),{n0:E.nid})&&(k!="vauquelin"||E.bats.some(b=>b.k=="bloc"))};
export const texteP=(E,k,p)=>PROM[k].t(p?p.b:PROM[k].b(E));
export function promet(E,k){if(!peutPromettre(E,k))return null;const R=PROM[k],d=cours(E),p={k,t0:E.t,fin:E.t+R.j,b:R.b(E),n0:E.nid};(P.pol(E).prom??=[]).push(p);(d.pr??={})[k]=1;d.pl[k]=(d.pl[k]||0)+15;V.apprends(E,"promesse");P.journal(E,`Promis à ${pre(k)} : ${R.t(p.b)}, d'ici ${Math.round(R.j/30)} mois.`,"#6a3f9c");return`${pre(k)} note la date. Vous avez ${Math.round(R.j/30)} mois.`}
function echeances(E){const Q=P.pol(E),L=Q.prom||[];for(const p of[...L])if(E.t>=p.fin){L.splice(L.indexOf(p),1);const R=PROM[p.k],ok=R.ok(E,p.b,p);if(ok){P.bouge(E,p.k,10,"Vous avez tenu votre promesse");Q.parole=lim((Q.parole??60)+8);P.journal(E,`Promesse tenue à ${pre(p.k)}.`,"#197754")}else{P.bouge(E,p.k,-24,"Vous n'avez pas tenu votre promesse");Q.parole=lim((Q.parole??60)-22);for(const o in GENS)if(o!=p.k)P.bouge(E,o,-2);P.journal(E,`Promesse manquée à ${pre(p.k)} : ${R.t(p.b)}.`,"#8f1f19");E.ev.push(["dit",`Vous aviez promis à ${pre(p.k)} : ${R.t(p.b)}. Ce n'est pas fait, et tout le monde le sait.`])}}}

/* ---------- la campagne : chaque semaine et demie, l'opposant le plus dur travaille un hésitant. Un allié peut en faire autant pour vous */
const PHR=["{a} a déjeuné avec {b}. L'avis de {b} a changé au dessert.","{a} a distribué une note de quatre pages. {b} en a lu une, la bonne.","{a} a rappelé à {b} une vieille promesse. Pas la vôtre, celle d'avant.","{a} a retenu {b} dans l'ascenseur, le temps de six étages."];
const PHP=["{a} a défendu votre dossier devant {b}, sans qu'on le lui demande.","{a} a envoyé vos chiffres à {b}, avec un mot aimable."];
const dire=(L,E,a,b)=>L[Math.floor(E.t)%L.length].replaceAll("{a}",pre(a)).replaceAll("{b}",pre(b));
function campagne(E,d,voix,lead){if(!d||d.v||E.t<(d.cT??d.t0+7))return;d.cT=E.t+(lead?6:8);const L=Object.keys(GENS).filter(k=>voix(k)!=null),v=k=>voix(k),con=L.filter(k=>v(k)<=-10).sort((a,b)=>v(a)-v(b)),pro=L.filter(k=>v(k)>=12&&P.pol(E).g[k].r>=66).sort((a,b)=>v(b)-v(a)),mou=L.filter(k=>v(k)>-5&&(d.pl[k]||0)>-24).sort((a,b)=>v(a)-v(b));
 const A=lead||con[0];if(A)for(const b of mou.filter(k=>k!=A).slice(0,M.annee(E)>2?2:1)){const f=7+Math.min(5,con.length);{d.pl[b]=(d.pl[b]||0)-f;(d.camp??=[]).unshift({t:E.t,a:A,b,v:-f});P.journal(E,dire(PHR,E,A,b),"#8f1f19")}}
 if(pro.length){const a=pro[0],b=L.filter(k=>k!=a&&v(k)<5&&v(k)>-22).sort((x,y)=>v(y)-v(x))[0];if(b){d.pl[b]=(d.pl[b]||0)+8;(d.camp??=[]).unshift({t:E.t,a,b,v:8});P.journal(E,dire(PHP,E,a,b),"#197754")}}}

/* ---------- les fronts : des mécontents qui votent ensemble. Un vote perdu coûte, un vote gagné les divise */
export const FRONTS={
social:{t:"Le comité social demande une expertise",qui:["nadia","patrice","thomas","francoise"],x:"Un expert extérieur viendrait juger vos conditions de travail, aux frais de l'hôpital. Vos dossiers seraient suspendus pendant son travail.",perte:"95 000 € d'expertise, aucun grand dossier pendant deux mois, tension +14.",cede:["Écrire la règle des repos vous-même","140 000 € par an. La demande est retirée."],
 L:E=>{const S=P.sieges(E),q={cgr:"nadia",fm:"patrice",cfdr:"francoise",nord:"thomas"};return Object.keys(S).filter(s=>S[s]).map(s=>({q:q[s]||"unas",nom:q[s]?pre(q[s]):"Les autres élus",n:S[s]}))},
 f:E=>{const p=P.pol(E);M.verse(E,-95);p.dosT=E.t+14;p.ten=lim(p.ten+14);return"L'expert commence lundi. Il a demandé un bureau, une plante et trois ans de plannings."},c:E=>{V.effet(E,"dot",-140);V.effet(E,"fat",-2)}},
medical:{t:"Une motion de défiance des médecins",qui:["roche","vauquelin"],x:"La commission médicale voterait sa défiance envers la direction. Ce vote n'a pas d'effet juridique. Tout le monde le lira.",perte:"Confiance des médecins −8, de l'ARS −2, séjours plus longs de 3 % pendant six mois.",cede:["Créer un poste de médecin remplaçant","160 000 € par an, un médecin de plus. La motion est retirée."],
 L:()=>[{q:"roche",nom:"Docteur Roche",n:3},{q:"vauquelin",nom:"Docteur Vauquelin",n:3},{q:"jeunes",nom:"Internes et jeunes médecins",n:3}],
 f:E=>{V.conf(E,"med",-8);V.conf(E,"tut",-2);V.effet(E,"los",1.03,182);return"La motion est adoptée. Elle est affichée dans l'ascenseur, à hauteur de directeur."},c:E=>{V.effet(E,"dot",-160);E.volantM=(E.volantM||0)+1}},
ville:{t:"La ville réclame un autre directeur",qui:["maire","solene","kergoat"],x:"Le conseil municipal voterait un vœu contre votre gestion. Il ne vous démet pas, il arrive sur le bureau de l'agence.",perte:"Confiance des usagers −6, de l'ARS −3, aucun partenariat pendant six mois.",cede:["Payer une navette gratuite avec la ville","110 000 € par an. Le vœu est retiré."],
 L:()=>[{q:"maire",nom:"La majorité du maire",n:5},{q:"solene",nom:"Les élus qui lisent le Courrier",n:3},{q:"kergoat",nom:"Les amis de la clinique",n:3},{q:"usagers",nom:"Les représentants des usagers",n:2}],
 f:E=>{V.conf(E,"usa",-6);V.conf(E,"tut",-3);P.pol(E).parT=E.t+182;return"Le vœu est adopté. Le maire précise qu'il n'a rien contre vous, puis donne une interview."},c:E=>{V.effet(E,"dot",-110);V.effet(E,"usa",1)}}};
export function voixM(E,q){const p=P.pol(E),m=p.mo,r=p.g[q]?p.g[q].r:q=="jeunes"?E.conf.med:q=="usagers"?E.conf.usa:E.conf.soi;return(r-(p.g[q]?55:60))*.8+(m?.pl[q]||0)}
export function urneM(E){const m=P.pol(E).mo,F=FRONTS[m.k],L=F.L(E).map(z=>{const v=voixM(E,z.q);return{...z,v:v>=3?1:v<=-3?-1:0}}),p=L.reduce((s,z)=>s+(z.v>0?z.n:0),0),c=L.reduce((s,z)=>s+(z.v<0?z.n:0),0);return{t:F.t,L,p,c,n:L.reduce((s,z)=>s+z.n,0),ok:p>=c}}
const moy=(E,k)=>FRONTS[k].qui.reduce((s,q)=>s+P.pol(E).g[q].r,0)/FRONTS[k].qui.length;
/* qui se rapproche de qui : visible avant le vote */
export const humeur=E=>Object.keys(FRONTS).map(k=>({k,v:moy(E,k)})).sort((a,b)=>a.v-b.v);
export const seuilF=E=>46+Math.min(8,(M.annee(E)-1)*2)+Math.min(4,E.bats.filter(b=>b.ok&&b.k!="arb").length*.3);
function front(E,j){const p=P.pol(E);if(p.mo||p.dos||p.gr||E.cartes?.length||E.nuit||E.noir||E.seul||E.inc||j<460||j<(p.moT??0)||M.annee(E)>5&&!E.duo||j%AN>330)return;const[a]=humeur(E).filter(z=>z.k!=p.moD);if(!a||a.v>seuilF(E)){p.moT=j+14;return}
 p.mo={k:a.k,t0:E.t,fin:E.t+28,pl:{}};p.moD=a.k;V.apprends(E,"front");P.journal(E,`${FRONTS[a.k].t}. Vote dans quatre semaines.`,"#8f1f19");V.pose(E,"front")}
export function cede(E){const p=P.pol(E),m=p.mo;if(!m)return null;const F=FRONTS[m.k];F.c(E);p.mo=null;p.moT=E.t+140;for(const k of F.qui)P.bouge(E,k,5,"Vous avez cédé avant le vote");for(const k in GENS)if(!F.qui.includes(k))P.bouge(E,k,-1.5);P.journal(E,`${F.t} : demande retirée, contre un engagement durable.`,"#44443f");return"La demande est retirée. Les autres ont pris note de la méthode."}
function votation(E){const p=P.pol(E),m=p.mo;if(!m||E.t<m.fin||E.nuit)return;const u=urneM(E),F=FRONTS[m.k];p.mo=null;p.moT=E.t+290+Math.floor(V.de1(E,"mo"+Math.floor(E.t))*130);if(u.ok){for(const k of F.qui)P.bouge(E,k,voixPour(u,k)?5:-2,"Le vote contre vous a échoué");p.ten=lim(p.ten-6);const t=`${F.t} : rejeté, ${u.p} voix contre ${u.c}.`;P.journal(E,t,"#197754");E.ev.push(["dit",t+" Les opposants se renvoient la défaite."])}else{for(const k of F.qui)P.bouge(E,k,7,"Le vote contre vous est passé");const r=F.f(E),t=`${F.t} : adopté, ${u.c} voix contre ${u.p}.`;p.perdus=(p.perdus||0)+1;P.journal(E,t,"#8f1f19");E.ev.push(["dit",t+" "+r])}}
const voixPour=(u,k)=>u.L.some(z=>z.q==k&&z.v>0);

/* ---------- les partenariats : votés chez vous et chez le partenaire, puis bâtis sur la carte */
export const TP=3,CASE=5;
export const par=E=>E.par??={L:[],id:1};
export const listeP=E=>E.par?.L||[];
export function libreP(E,x,z,s=TP){for(let j=0;j<s;j++)for(let i=0;i<s;i++){if(M.caseA(E,x+i,z+j)!==0)return 0;const c=(z+j)*N+x+i;if(galerieEn(E,c)||localEn(E,c))return 0}return 1}
export const coinP=(E,c)=>{const X=c[0]-1,Z=c[1]-1;let b=[X,Z],m=9;for(let j=-2;j<3;j++)for(let i=-2;i<3;i++){const d=Math.hypot(i,j);if(d<m&&libreP(E,X+i,Z+j)){m=d;b=[X+i,Z+j]}}return b};
/* le vote est acquis : la mer se comble seule, le reste attend un emplacement */
export function obtient(E,k){const D=DOSSIERS[k],p={id:par(E).id++,k,t0:E.t,ok:0};if(D.par.mer)p.f=E.t+D.par.j;else p.att=1;par(E).L.push(p);V.apprends(E,"partenaire");return p}
export function placeP(E,id,x,z){const p=listeP(E).find(p=>p.id==id);if(!p?.att||!libreP(E,x,z))return null;p.att=0;p.x=x;p.z=z;p.f=E.t+DOSSIERS[p.k].par.j;for(let j=0;j<TP;j++)for(let i=0;i<TP;i++)E.g[(z+j)*N+x+i]=CASE;E.carte=null;E.netV=(E.netV||0)+1;return p}
export const enP=(E,x,z)=>listeP(E).find(p=>p.x!=null&&x>=p.x&&x<p.x+TP&&z>=p.z&&z<p.z+TP)||null;
export const attente=E=>listeP(E).find(p=>p.att)||null;
function chantiers(E){for(const p of listeP(E))if(!p.ok&&p.f&&E.t>=p.f){p.ok=1;const D=DOSSIERS[p.k];if(D.par.mer&&E.ile.z0>0){E.ile.z0=Math.max(0,E.ile.z0-4);E.carte=null;E.netV=(E.netV||0)+1}E.ev.push(["dit",D.par.f]);P.journal(E,`${D.t} : ouvert.`,"#197754");for(const q of D.par.L)if(GENS[q[0]])P.bouge(E,q[0],4,`Votre projet commun a ouvert : ${min(D.t)}`)}}
export const modifs=E=>listeP(E).filter(p=>p.ok).flatMap(p=>[...DOSSIERS[p.k].ef.map(([cle,v])=>({cle,v})),{cle:"dot",v:-(DOSSIERS[p.k].an+(p.cc||0))}]);

export function jour(E,j){const p=P.pol(E);if(E.seul)return;const d=p.dos;if(d&&!d.v)campagne(E,d,k=>P.siege(E,d.k,k)?P.avis(E,d.k,k):null);const m=p.mo;if(m)campagne(E,m,k=>FRONTS[m.k].L(E).some(z=>z.q==k)?voixM(E,k):null,[...FRONTS[m.k].qui].sort((a,b)=>voixM(E,a)-voixM(E,b))[0]);votation(E);echeances(E);chantiers(E);front(E,j)}

export const CARTE={front:{t:E=>FRONTS[P.pol(E).mo?.k]?.t||"Un vote contre vous",j:10,d:0,txt:E=>{const m=P.pol(E).mo,F=FRONTS[m?.k];return F?`${F.x} Vote dans quatre semaines. S'il passe : ${min(F.perte)}`:""},c:[
 {t:"Aller au vote",e:"Vous avez quatre semaines pour convaincre. Les opposants aussi.",f:()=>"L'écran Politique montre qui penche de quel côté."},
 {t:E=>FRONTS[P.pol(E).mo?.k]?.cede[0]||"Céder",e:E=>FRONTS[P.pol(E).mo?.k]?.cede[1]||"",si:E=>!!P.pol(E).mo,f:E=>cede(E)||""}]}};
export const SAVOIR={
promesse:["Une promesse se compte","Promettre rallie une voix tout de suite. L'engagement est mesuré à la date dite. Tenu, il renforce la relation. Manqué, il l'abîme, et les autres l'apprennent.","réglage du jeu"],
front:["Les mécontents s'additionnent","Des personnes qui ne s'apprécient pas peuvent voter ensemble. La moyenne de leurs relations avec vous déclenche le vote. Le seuil monte avec la taille de l'hôpital et avec les années. Une motion de défiance ne démet pas un directeur d'hôpital : elle affaiblit sa position.","réglage du jeu"],
partenaire:["Un partenaire a sa propre assemblée","Un avis interne ne lie pas le directeur. Un partenaire, lui, doit dire oui : sans l'accord du conseil municipal, du CHU ou de la clinique, il n'y a pas de convention. Les votes et leurs seuils sont des réglages du jeu.","réglage du jeu"]};

/* ---------- la fiche d'un partenariat, puis son dessin */
export function fiche(E,p,entete,eur){const D=DOSSIERS[p.k];return entete(D.t,D.par.c)+`<section><p>${D.x}</p><dl class="cq"><dt>État</dt><dd>${p.ok?"Ouvert":p.att?"À placer":`Ouverture dans ${nb(Math.max(1,Math.ceil((p.f-E.t)/7-.01)),"semaine")}`}</dd><dt>Par an</dt><dd>${D.an+(p.cc||0)<0?"+":"−"}${eur(Math.abs(D.an+(p.cc||0)))}</dd></dl></section>`}
export function dessine(q,p,w){const BL="#f6f5f0",G="#8d8b85",D=DOSSIERS[p.k],c=D.par.c,h=w/2-.2;q.bo(w-.3,.05,w-.3,"#e6e0d2",0,0,0);
 if(!p.ok){for(const[x,z]of[[-h,-h],[h,-h],[-h,h],[h,h]])q.bo(.12,.7,.12,c,x,0,z);for(const s of[-h,h])q.bo(w-.4,.06,.06,c,0,.5,s).bo(.06,.06,w-.4,c,s,.5,0);q.bo(2.6,.5,2,"#a58365",0,.05,-.6).bo(.12,1.8,.12,G,0,0,h-.5).bo(2.2,.9,.1,c,0,1.2,h-.5);return}
 if(p.k=="msp"){q.bo(4.4,1.5,2.6,"#f3efe4",0,.05,-.9).bo(4.6,.16,2.8,c,0,1.55,-.9).bo(1.6,1.1,1.6,"#f3efe4",1.2,1.7,-1).bo(1.8,.14,1.8,c,1.2,2.8,-1).bo(.7,1.1,.06,"#262624",0,.05,.44);for(const x of[-1.6,-.95,.95,1.6])q.bo(.5,.55,.05,"#8fb6cf",x,.6,.43);q.bo(1.8,.12,.9,c,0,1.25,.85).bo(1.2,.1,.4,"#c98d63",-1.5,.35,1.9).bo(.12,1.5,.12,G,1.9,.05,1.9).bo(.7,.7,.12,"#197754",1.9,1.3,1.9).bo(.5,.16,.05,BL,1.9,1.57,1.98).bo(.16,.5,.05,BL,1.9,1.4,1.98)}
 else if(p.k=="univ"){q.bo(5,.3,3.6,"#d9d7cd",0,.05,-.4).bo(4.4,2.2,2.6,"#f3efe4",0,.35,-.8).bo(4.8,.25,3,c,0,2.55,-.7).bo(2.4,1.3,1.8,"#f3efe4",0,2.8,-.9).bo(2.7,.2,2.1,c,0,4.1,-.9).bo(1.5,.14,1.5,"#262624",0,4.75,-.9).bo(.8,.45,.8,"#262624",0,4.3,-.9).bo(.08,.5,.08,"#f0b91e",.7,4.3,-.2);for(const x of[-1.9,-1.15,-.4,.4,1.15,1.9])q.bo(.26,2.2,.26,BL,x,.35,.75);q.bo(1,1.5,.06,"#262624",0,.35,.52).bo(3.4,.12,.5,"#d9d7cd",0,.05,1.6)}
 else if(p.k=="chu"){q.bo(4,3.6,3,"#dfe3ea",0,.05,-.6).bo(4.2,.2,3.2,c,0,3.65,-.6);for(let e=0;e<4;e++)q.bo(3.7,.42,.05,"#4d6f9c",0,.45+e*.85,.92).bo(.05,.42,2.7,"#4d6f9c",2.02,.45+e*.85,-.6);q.bo(1.3,.9,1.1,BL,-.8,3.85,-.8).bo(.1,1.6,.1,G,1.2,3.85,-.8).bo(1.5,1,.1,"#262624",0,.05,.95).bo(3,.1,1,c,0,1.15,1.4)}
 else if(p.k=="resi"){for(const[x,e]of[[-1.5,2],[0,3],[1.5,2]]){q.bo(1.4,e*.9,2.4,["#f0b91e","#f3efe4","#4fae88"][x+1.5|0],x,.05,-.9).bo(1.5,.14,2.5,c,x,e*.9+.05,-.9);for(let i=0;i<e;i++)q.bo(1.1,.07,.5,BL,x,i*.9+.15,.5).bo(.8,.5,.05,"#8fb6cf",x,i*.9+.28,.33)}q.bo(3.8,.06,1,"#8ec76f",0,.05,1.9).bo(1.1,.1,.35,"#c98d63",-.8,.35,1.9).bo(1.1,.1,.35,"#c98d63",.9,.35,1.9)}
 else{q.bo(4.4,1.8,3,"#e9e8e4",0,.05,-.6).bo(4.6,.18,3.2,c,0,1.85,-.6).bo(3.8,.8,.05,"#8fb6cf",0,.6,.93).bo(2.2,1,1.4,"#c2409a",-.7,2.03,-.7).bo(1,1.2,.1,"#262624",0,.05,.95).bo(.12,2,.12,G,1.9,.05,1.9).bo(1.2,.8,.1,c,1.9,1.6,1.9)}}

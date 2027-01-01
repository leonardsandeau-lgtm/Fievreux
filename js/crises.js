/* Les crises en plusieurs temps. Elles se jouent sur la carte pendant que l'hôpital continue : des équipes trop peu nombreuses, des lieux qui se dégradent, une cause parfois cachée, et des choix sans bonne réponse évidente.
   L'horloge de la crise suit le temps de la partie, mais jamais plus vite qu'en vitesse 1 : on a toujours le temps de lire.
   Vitesses, seuils, coûts et probabilités sont des réglages du jeu. Les repères réels sont dans SAVOIR, avec leur source. */
import*as TR from"./trio.js";import{SERV,pont}from"./donnees.js";import*as M from"./moteur.js";import*as V from"./vie.js";import*as Q from"./metier.js";import*as VI from"./ville.js";import{existe,requis}from"./propos.js";import{FAM,RIEN,B,soin}from"./familles.js";
export{FAM};
const AN=364,lim=(x,a=0,b=100)=>Math.max(a,Math.min(b,x)),nb=(n,m)=>`${n} ${m}${n>1?"s":""}`,min=s=>s.replace(/^./,c=>c.toLowerCase());
let O=null,R=1;export const relie=o=>O=o;
/* l'affichage dit à quelle vitesse va la partie : au-delà de la vitesse 1, la crise garde son rythme */
export const rythme=v=>{R=v>1?1/v:1};
const H=E=>E.csH??={n:0,L:[],vu:[],gu:{},eq:0};
const de=(E,s)=>V.de1(E,`cs${E.cs?.duo?"":E.tri?"t"+E.tri.moi:E.duo?.hote?"h":"i"}${E.cs?.n??H(E).n}${s}`);
export const heure=c=>{const h=c.h0+c.h;return`${h>=24?`Jour ${Math.floor(h/24)+1}, `:""}${Math.floor(h%24)} h`};
const note=(c,t)=>{c.lg.unshift([Math.round(c.h*10)/10,heure(c),t]);if(c.lg.length>60)c.lg.pop()};
/* la taille de la maison : elle apporte des équipes, des lieux à tenir, et des ennuis à plusieurs étages */
export const taille=E=>{const n=soin(E).length+E.bats.filter(b=>SERV[b.k].g=="tech"&&M.actif(E,b)).length;return n<5?0:n<9?1:n<14?2:3};
const prepare=(E,F)=>(Q.exoFait(E,F.ex)?.12:0)+(H(E).eq>E.t?.08:0)+(H(E).gu[F.g]?.2:0);
export const centre=(E,s)=>{if(s.b){const b=E.bats.find(z=>z.id==s.b);if(b){const t=SERV[b.k].t/2;return[b.x+t,b.z+t]}}return s.p?[s.p[0]+.5,s.p[1]+.5]:[E.ile.x0,E.ile.z0]};
const dist=(E,a,b)=>{const p=centre(E,a),q=centre(E,b);return Math.hypot(p[0]-q[0],p[1]-q[1])};
export const libres=c=>c.U-c.S.reduce((s,z)=>s+z.u+z.tr.length,0);
const actifs=c=>c.S.filter(s=>!s.off);

/* une maison qui s'en sort à chaque fois reçoit des crises plus rudes, jusqu'à un certain point */
const serie=h=>{let n=0;for(const z of[...h.L].reverse()){if(z.g)break;n++}return Math.min(4,n)};
/* ---------- commencer */
export function commence(E,k,o={}){const F=FAM[k];if(!F||E.cs||E.inc)return 0;const h=H(E),e=taille(E),c=E.cs={k,n:++h.n,h:0,h0:0,tl:E.t,t0:E.t,duo:o.duo?1:0,e,U:0,lg:[],q:[],me:{},co:null,cp:[],hr:0,mo:0,co2:0,G:1,J:F.m=="enq"?12:F.m=="cher"?8:0,act:0,vit:1,len:1};
 const R0=s=>de(E,s);c.h0=[2,5,8,11,14,17,20,23][Math.floor(R0("h")*8)];
 let S=(F.S||F.L)(E).filter(Boolean).map(s=>({...s,n:s.n||SERV[E.bats.find(b=>b.id==s.b)?.k]?.nom||"Lieu"}));
 const n=Math.min(S.length,F.m=="enq"?Math.min(5,3+e):F.m=="aff"?3+Math.min(2,e):4+e);
 if(F.m=="part")S=S.sort((a,b)=>(b.q??b.p)-(a.q??a.p)||R0("s"+a.n)-R0("s"+b.n)).slice(0,n);else if(F.m=="aff")S=S.slice(0,n);else if(F.m=="front"){const g=S.slice(0,F.orR?0:F.or.length),r=S.slice(g.length).sort((a,b)=>b.p-a.p);S=[...g,...r].slice(0,Math.max(n,g.length+2))}else S=S.map(s=>[R0("s"+s.n),s]).sort((a,b)=>a[0]-b[0]).map(z=>z[1]).slice(0,n);
 c.S=S.map(s=>({b:s.b||0,p0:s.q??(Array.isArray(s.p)?1:s.p||1),...(Array.isArray(s.p)?{p:s.p}:{}),n:s.n,v:F.m=="part"?14+R0("v"+s.n)*22:F.m=="aff"?6:F.m=="front"?3:0,x:0,u:0,tr:[],r:s.r,ec:s.ec,ok:s.ok,ac:s.act,vu:0}));
 c.U=2+Math.min(3,e)+(Q.exoFait(E,F.ex)?1:0)+(h.eq>E.t?1:0)+((E.grd?.fait.g_entr??0)>=38?1:0)+(E.csP?.pr==2?1:0);
 c.D=lim((.95+.08*e+.05*(Math.min(6,M.annee(E))-1)+serie(h)*.05)*(1-prepare(E,F))*(E.csP?.pr==1?.85:1)*(F.aide?.(E)??1),.55,1.6);
 c.dur=F.m=="enq"?78:F.m=="cher"?66:F.m=="aff"?48:60+e*6;
 if(F.m=="enq"){const avant=h.L.filter(z=>z.k==k).map(z=>z.ca);let i=Math.floor(R0("ca")*c.S.length);if(avant.includes(c.S[i].n))i=(i+1)%c.S.length;c.ca=i;c.in=c.S.map((s,i)=>i).filter(i=>i!=c.ca).sort((a,b)=>R0("i"+a)-R0("i"+b))}
 if(F.m=="cher"){c.ou=Math.floor(R0("ou")*c.S.length);c.mv=9;c.nx=3}
 if(F.m=="front"){const or=F.orR?[Math.floor(R0("o")*c.S.length)]:F.or.filter(i=>i<c.S.length);c.or=or[Math.floor(R0("oo")*or.length)];c.S[c.or].v=36;c.vr=18+R0("vr")*16}
 if(F.m=="aff")c.vg=[2,11+R0("g")*5,...(e>0||R0("g3")<.5?[23+R0("g2")*7]:[])];
 c.cp=[.3+R0("c1")*.12,...(e>1?[.62+R0("c2")*.12]:[])].map(z=>z*c.dur);
 F.av?.(E);note(c,F.deb[Math.floor(R0("d")*F.deb.length)]);const v=h.L.filter(z=>z.k==k);if(v.length)note(c,v.at(-1).g>1?"Vos équipes se souviennent de la dernière fois. Elles préféreraient l'oublier.":"Vos équipes ont déjà vécu cela. La cause, elle, a peut-être changé.");
 if(E.csP?.pr==1)note(c,"La vérification demandée a servi : les équipes ont pris de l'avance.");E.csP=null;
 if(o.duo&&O){const d=E.duo;d.cs={an:o.an,s:E.tri?4:3,env:0,dev:0,recu:0,lui:null,fin:0,...(E.tri?{L:{},E:{},D:{},et:{}}:{})}}
 E.ev.push(["crise",1]);return 1}
export const titre=E=>{const F=FAM[E.cs.k];return F.tt?.(E)||F.t};

/* ---------- les ordres */
export function envoie(E,i){const c=E.cs,s=c?.S[i];if(!s||c.fini||s.off||libres(c)<1)return 0;s.tr.push(c.h+1.5);c.act=c.h;return 1}
export function retire(E,i){const c=E.cs,s=c?.S[i];if(!s||c.fini)return 0;c.act=c.h;if(s.tr.length)s.tr.pop();else if(s.u>0)s.u--;else return 0;return 1}
export const outils=(E,c)=>({G:x=>{c.G*=x},usa:v=>V.conf(E,"usa",v),soi:v=>V.conf(E,"soi",v),tut:v=>V.conf(E,"tut",v),med:v=>V.conf(E,"med",v),fat:n=>{for(const b of E.bats)if(b.s)b.fat=Math.min(96,b.fat+n)},
 effet:(k,v,j)=>V.effet(E,k,v,j),paye:n=>{M.verse(E,-n,`Crise : ${min(titre(E))}`);c.co2+=n},plus:(n,h=0)=>{if(h)c.q.push([c.h+h,n]);else c.U+=n},moins:n=>{c.U=Math.max(1,c.U-n);rogne(c)},pause:(n,h)=>{const m=Math.min(n,c.U-1);if(m>0){c.U-=m;rogne(c);c.q.push([c.h+h,m])}},
 hausse:v=>{if(["enq","cher"].includes(FAM[c.k].m))c.J=lim(c.J+v,0,99);else for(const s of actifs(c))s.v=lim(s.v+v,0,99)},site:(i,v)=>{const s=c.S[i];if(s)s.v=lim(s.v+v,0,99)},pire:()=>c.S.map((s,i)=>[s.off?-1:s.v,i]).sort((a,b)=>b[0]-a[0])[0][1],
 trans:n=>transferts(E,n),de:s=>de(E,s+Math.floor(c.h))});
/* une équipe en moins : on la retire du lieu le plus calme */
function rogne(c){while(libres(c)<0){const s=[...c.S].filter(s=>s.u+s.tr.length).sort((a,b)=>a.v-b.v)[0];if(!s)break;if(s.tr.length)s.tr.pop();else s.u--}}
/* trois moyens propres à toute crise, et un propre à celle-ci. Chacun coûte quelque chose */
export const MES={
rappel:{t:"Rappeler des agents en repos",e:"Une équipe de plus dans quatre heures. Fatigue partout, pendant des semaines.",f:(E,c,x)=>{x.plus(1,4);x.fat(6);x.soi(-2);return"Le téléphone sonne chez ceux qui venaient de se coucher."}},
aide:{t:"Demander du renfort à l'ARS",e:"Une équipe de plus dans seize heures. L'ARS se fait une idée de votre organisation.",f:(E,c,x)=>{x.plus(1,16);x.tut(-3);return"L'ARS envoie une équipe, un questionnaire et une seconde version du questionnaire."}},
report:{t:"Reporter les opérations programmées",e:"Une équipe se libère tout de suite. Aucune opération prévue pendant cinq jours.",si:E=>B(E,"bloc").length>0,f:(E,c,x)=>{x.plus(1);E.stopProg=Math.max(E.stopProg||0,E.t+5);x.usa(-2);return"Les patients sont rappelés un par un. La plupart comprennent."}},
prop:{}};
export const mesure=(E,k)=>k=="prop"?FAM[E.cs.k].me:MES[k];
export function prend(E,k){const c=E.cs,m=c&&mesure(E,k);if(!m||c.fini||c.me[k]!=null||m.si&&!m.si(E)||(m.c||0)>0&&E.argent<m.c)return null;c.me[k]=c.h;c.act=c.h;const x=outils(E,c);if(m.c)x.paye(m.c);const r=m.f(E,c,x);note(c,r);return r}
/* agir sur une cause supposée */
export const PRIXA=e=>45+e*20;
export function agit(E,i){const c=E.cs,s=c?.S[i];if(!s||c.fini||FAM[c.k].m!="enq"||s.vu==1||s.agi||c.ag&&c.h<c.ag)return 0;const x=outils(E,c);c.act=c.h;c.ag=c.h+5;s.agi=1;x.paye(PRIXA(c.e));if(i==c.ca){c.gagne=1;s.vu=2;note(c,`${s.n}. ${s.ok} Plus aucun cas nouveau à attendre.`);c.dur=Math.min(c.dur,c.h+9)}else{x.hausse(9);x.soi(-1);s.vu=1;note(c,`${s.n} : l'action est menée, et les cas continuent. Ce n'était pas la cause.`)}return 1}

/* ---------- les choix en pleine crise. Deux options, chacune avec son prix */
const COMPL=[
{k:"presse",t:"Une journaliste attend dans le hall. Le direct commence dans dix minutes.",c:[["Lui répondre vous-même","Une équipe reste avec vous six heures. Les habitants apprécient.",(E,c,x)=>{x.pause(1,6);x.usa(5);return"Trois phrases, trois faits. Elle a coupé la quatrième, qui était pour vous."}],["Promettre un communiqué","Aucune équipe perdue. Confiance des habitants en baisse.",(E,c,x)=>{x.usa(-4);return"Le communiqué est exact. Il est arrivé après la rumeur."}]]},
{k:"prefet",t:"Le préfet annonce sa visite. Il vient avec des moyens, et une délégation.",c:[["L'accueillir","Une équipe occupée huit heures, puis deux équipes de renfort.",(E,c,x)=>{x.pause(1,8);x.plus(2,12);x.tut(2);return"Il a tout vu, posé de bonnes questions, et bloqué le parking."}],["Lui demander de patienter","Aucune équipe perdue. L'ARS l'apprendra.",(E,c,x)=>{x.tut(-5);return"Il a dit qu'il comprenait. Son chef de cabinet a noté l'heure."}]]},
{k:"fatigue",t:"Une équipe est debout depuis vingt heures. Elle dit que ça va.",c:[["La relever","Une équipe en moins pendant dix heures.",(E,c,x)=>{x.pause(1,10);x.soi(3);return"Ils se sont endormis dans la salle de réunion, sous le plan de l'hôpital."}],["Lui demander de tenir encore","Une chance sur deux de la perdre pour de bon.",(E,c,x)=>{x.fat(3);if(x.de("fa")<.5){x.moins(1);x.soi(-4);return"Deux arrêts de travail dans la soirée. L'équipe ne reviendra pas."}return"Ils ont tenu. Ils vous l'ont fait remarquer."}]]},
{k:"rumeur",t:E=>`Une rumeur circule en ville : douze morts. ${E.cs.mo?`Le chiffre réel est ${E.cs.mo}.`:"Il n'y en a aucun."}`,c:[["Donner les chiffres exacts, tout de suite","Ce qui est mal parti se saura aussi.",(E,c,x)=>{x.usa(c.hr>1?-1:5);x.tut(2);return"Un seul message, daté, avec un numéro de téléphone. La rumeur s'essouffle."}],["Dire que tout est sous contrôle","Si ce n'est pas vrai, quelqu'un le dira.",(E,c,x)=>{if(c.hr&&x.de("ru")<.7){x.usa(-9);return"Un visiteur a publié une photo du couloir. Elle contredit votre phrase, mot pour mot."}x.usa(3);return"La phrase a tenu jusqu'au lendemain."}]]},
{k:"achat",m:["part","front","aff"],t:"Une entreprise propose du matériel ce soir même, au triple du prix.",c:[["Acheter","95 000 €. La situation se dégrade moins vite partout.",(E,c,x)=>{x.paye(95);x.G(.74);return"Le camion était déjà en route. Le commercial connaît son métier."}],["Refuser","Rien à payer. Vos équipes en auraient eu besoin.",(E,c,x)=>{x.soi(-2);return"Le même matériel sera en promotion la semaine prochaine."}]]},
{k:"double",e:2,t:"Une seconde alarme sonne à l'autre bout de l'hôpital. Ce n'est peut-être rien.",c:[["Envoyer une équipe vérifier","Une équipe en moins pendant huit heures.",(E,c,x)=>{x.pause(1,8);return x.de("al")<.5?"Un vrai début d'incident, arrêté à temps.":"Une fenêtre mal fermée. L'équipe a pris l'air."}],["Rester concentré sur la première","Une chance sur deux que ce soit grave.",(E,c,x)=>{if(x.de("al")<.5){x.hausse(17);x.fat(3);return"C'était sérieux. Il faut maintenant tenir les deux."}return"L'alarme s'est tue toute seule."}]]},
{k:"greffe",si:E=>B(E,"bloc").length,t:"Une patiente attend son opération depuis deux mois. C'est ce matin, ou dans trois semaines.",c:[["Maintenir l'opération","Une équipe en moins pendant huit heures.",(E,c,x)=>{x.pause(1,8);x.med(4);x.usa(2);return"Tout s'est bien passé. Elle n'a rien su du reste."}],["La reporter","Aucune équipe perdue. Les médecins ne l'oublieront pas.",(E,c,x)=>{x.med(-4);x.usa(-2);return"Vous l'avez appelée vous-même. Elle a demandé si vous alliez bien."}]]},
{k:"repos",t:"Une déléguée syndicale rappelle que le repos entre deux postes est obligatoire. Elle a le tableau, et raison.",c:[["Respecter les repos","Une équipe en moins pendant neuf heures.",(E,c,x)=>{x.pause(1,9);x.soi(4);return"Elle est restée pour aider, une fois son propre repos terminé."}],["Demander une exception","Rien ne change cette nuit. Les équipes s'en souviendront.",(E,c,x)=>{x.soi(-6);x.fat(3);return"Le tableau a été photographié."}]]},
{k:"voisin",si:E=>!E.duo&&!(E.pontF>E.t),t:"L'hôpital voisin propose six lits, de l'autre côté du pont.",c:[["Accepter","Six patients partent. La pression baisse partout.",(E,c,x)=>{x.trans(6);x.hausse(-11);x.usa(-2);return"Le voisin a gardé la facture pour plus tard."}],["Garder tout le monde ici","Vos équipes devront suivre.",(E,c,x)=>{x.soi(1);return"Personne ne part. Le voisin a insisté, puis raccroché."}]]},
{k:"clown",t:"Le spectacle de fin d'année du service des enfants de la ville est prévu ce soir, dans votre hall.",c:[["Le maintenir, dans la cour","Une équipe encadre pendant cinq heures.",(E,c,x)=>{x.pause(1,5);x.usa(4);x.soi(3);return"Trente enfants ont chanté faux avec beaucoup de conviction. Des soignants ont pleuré, de fatigue surtout."}],["L'annuler","Aucune équipe perdue.",(E,c,x)=>{x.usa(-3);return"Un roi mage de sept ans a demandé à parler au directeur."}]]},
{k:"expert",m:["enq"],t:E=>`Un expert reconnu, joint au téléphone, est certain de lui : ${min(E.cs.S[piste(E)].n)}.`,c:[["Suivre son avis et agir","Action immédiate, au prix habituel. Il se trompe parfois.",(E,c,x)=>{const i=piste(E);if(c.S[i].agi||c.S[i].vu)return"Son avis arrivait trop tard : la piste était déjà traitée.";c.ag=0;agit(E,i);return i==c.ca?"Il avait raison. Il vous le rappellera à chaque congrès.":"Il s'est trompé. Il parle maintenant d'un cas très atypique."}],["Vérifier d'abord","Aucune dépense. Il se vexe.",(E,c,x)=>{x.med(-2);return"Il a proposé de rappeler demain. Personne n'a répondu."}]]},
{k:"analyse",m:["enq"],t:"Un institut spécialisé peut analyser un prélèvement cette nuit.",c:[["Payer l'urgence","70 000 €. Un lieu est écarté, ou confirmé.",(E,c,x)=>{x.paye(70);const i=c.S.findIndex((s,i)=>!s.vu&&!s.agi&&i!=c.ca);const s=c.S[i];if(!s)return"Le résultat confirme ce que vous saviez.";s.vu=1;return`${s.n} : aucune trace. Cette piste est écartée.`}],["Attendre le circuit habituel","Rien à payer. Le résultat arrivera après la crise.",(E,c,x)=>{x.hausse(3);return"Le prélèvement est parti au courrier de 17 h."}]]},
{k:"temoin",m:["cher"],t:E=>`Un témoin est formel : ${min(E.cs.S[temoin(E)].n)}. Il l'a vu, de ses yeux, il y a cinq minutes.`,c:[["Y envoyer tout le monde","Toutes les équipes changent de lieu. Il se trompe une fois sur trois.",(E,c,x)=>{const i=temoin(E);for(const s of c.S){s.u=0;s.tr=[]}for(let n=libres(c);n>0;n--)c.S[i].tr.push(c.h+1.5);return"Tout le monde court dans la même direction. C'est au moins impressionnant."}],["Garder le plan de recherche","Vos équipes continuent là où elles sont.",(E,c,x)=>"Le témoin a répété son histoire à tout l'étage. Elle s'améliore."]]},
{k:"portes",m:["cher"],t:"Faut-il fermer toutes les issues de l'île ?",c:[["Tout fermer","La recherche devient plus simple. Les visiteurs sont retenus, et le disent.",(E,c,x)=>{c.len*=1.35;x.usa(-4);x.hausse(4);return"Une file se forme devant le pont. Elle a élu un porte-parole."}],["Laisser ouvert","L'hôpital respire. Les équipes doivent surveiller le pont.",(E,c,x)=>{x.pause(1,6);return"Une équipe compte les sorties. Elle a déjà compté deux fois le même livreur."}]]},
{k:"abandon",m:["front"],t:E=>`${E.cs.S[pire(E.cs)].n} est presque perdu. Faut-il s'y accrocher ?`,c:[["Le laisser, pour sauver les autres","Six jours à moitié capacité. Rien ne passera plus par là.",(E,c,x)=>{const s=c.S[pire(c)];s.off=1;s.u=0;s.tr=[];s.v=100;arret(E,s,6,"fermé");c.hr++;return`${s.n} : évacué dans le calme. Les équipes se replacent.`}],["Tenir","Les équipes restent. Si cela cède, tout ira plus vite.",(E,c,x)=>{x.fat(4);c.S[pire(c)].v=Math.max(0,c.S[pire(c)].v-14);x.G(1.1);return"Ils tiennent. Ils ne savent pas encore si vous aviez raison."}]]},
{k:"asile",m:["front"],t:"Quarante habitants du quai demandent à s'abriter à l'hôpital.",c:[["Ouvrir le hall","Une équipe les accueille pendant dix heures.",(E,c,x)=>{x.pause(1,10);x.usa(7);return"Ils ont apporté du café. Et deux chiens, trois chats, une perruche."}],["Les envoyer au gymnase","Aucune équipe perdue. La ville jugera.",(E,c,x)=>{x.usa(-6);return"Le gymnase était fermé. Le gardien habite sur le quai."}]]},
{k:"devie",m:["aff"],si:E=>!E.cs.duo,t:"Le SAMU propose d'envoyer le prochain convoi plus loin.",c:[["Accepter","Le prochain convoi sera deux fois plus petit. L'ARS notera que vous étiez dépassé.",(E,c,x)=>{c.moit=1;x.tut(-4);x.usa(-2);return"Le médecin régulateur oriente vers un autre hôpital, à cinquante minutes."}],["Garder les blessés ici","Le convoi arrive entier.",(E,c,x)=>{x.tut(3);x.med(2);return"Vous avez dit oui. Quelqu'un derrière vous a compté les brancards."}]]},
{k:"salle",m:["aff"],t:"Des dizaines de personnes attendent des nouvelles debout, dans le couloir des brancards.",c:[["Ouvrir une salle, avec une cadre et une psychologue","Une équipe occupée huit heures. Le couloir se libère.",(E,c,x)=>{x.pause(1,8);const s=c.S.find(s=>s.n=="Familles");if(s)s.v=Math.max(0,s.v-55);x.usa(5);return"Une information par heure, toujours par la même personne."}],["Leur demander de patienter","Aucune équipe perdue. Le couloir reste plein.",(E,c,x)=>{x.site(c.S.length-1,22);x.usa(-4);return"Quelqu'un a commencé à lire les noms à voix haute. Ce n'était pas la bonne liste."}]]},
{k:"forain",m:["part"],t:"Le maire propose le matériel de la fête foraine. Il date un peu.",c:[["Accepter","Deux unités de plus, si elles fonctionnent. Une chance sur deux.",(E,c,x)=>{if(x.de("fo")<.5){x.plus(2);x.usa(2);return"Tout fonctionne. L'un des appareils joue une musique quand on l'allume."}x.hausse(8);return"Le premier appareil a fait sauter ce qui tenait encore."}],["Remercier, et refuser","Rien ne change. Le maire est vexé.",(E,c,x)=>{x.usa(-3);return"Le maire a repris son manège."}]]},
{k:"chef",m:["part"],t:E=>`${E.cs.S[pire(E.cs)].n} : on demande à être servi avant tous les autres, par écrit et en gras.`,c:[["Lui donner la priorité","Son état s'améliore d'un coup. Les autres attendent.",(E,c,x)=>{const i=pire(c);x.hausse(7);x.site(i,-34);x.med(3);return"Le reste de l'hôpital a reçu la copie du courriel."}],["Garder votre ordre","Rien ne change. Le chef de service s'en plaint.",(E,c,x)=>{x.med(-4);x.soi(2);return"Il a répondu à tous. Tout le monde a répondu à tous."}]]}];
const pire=c=>c.S.map((s,i)=>[s.off?-1:s.v,i]).sort((a,b)=>b[0]-a[0])[0][1];
/* un avis juste six fois sur dix ; un témoin, deux fois sur trois. Le même tirage tant que la question est posée */
const piste=E=>{const c=E.cs;if(c.pi==null){const L=c.S.map((s,i)=>i).filter(i=>i!=c.ca&&!c.S[i].vu);c.pi=de(E,"ex")<.6||!L.length?c.ca:L[Math.floor(de(E,"ey")*L.length)]}return c.pi};
const temoin=E=>{const c=E.cs;if(c.te==null){c.te=de(E,"te"+Math.floor(c.h))<.66?c.ou:Math.floor(de(E,"tf")*c.S.length)}return c.te};
export const COMPLIC=COMPL;
export const choixEn=c=>c.co&&COMPL.find(z=>z.k==c.co.k);
export function tranche(E,i,seul){const c=E.cs,C=c&&choixEn(c);if(!C||c.fini)return null;const r=C.c[i][2](E,c,outils(E,c));c.co=null;if(!seul)c.act=c.h;note(c,`${C.c[i][0]}. ${r}`);return r}
function complique(E,c){const F=FAM[c.k],h=H(E),L=COMPL.filter(z=>(!z.m||z.m.includes(F.m))&&(z.e||0)<=c.e&&(!z.si||z.si(E))&&!(c.cv||[]).includes(z.k)),r=h.vu.slice(-14),N=L.filter(z=>!r.includes(z.k)),P=N.length?N:L;if(!P.length)return;const z=P.map(z=>[de(E,"co"+z.k)-(z.m?.25:0),z]).sort((a,b)=>a[0]-b[0])[0][1];(c.cv??=[]).push(z.k);h.vu.push(z.k);if(h.vu.length>30)h.vu.shift();c.co={k:z.k,f:c.h+15};c.pi=c.te=null;E.ev.push(["crise",2])}

/* ---------- les dégâts : de vrais patients, de vrais bâtiments */
function transferts(E,n,b){const L=E.pats.filter(p=>p.et=="soin"&&p.b&&(!b||p.b==b)&&!p.mort).slice(0,n);for(const p of L)M.transfere(E,p,"crise");return L.length}
function arret(E,s,j,t){const b=E.bats.find(z=>z.id==s.b);if(b){b.hs=Math.max(b.hs||0,E.t+j);b.hsT=t||"touché"}}
function degat(E,c,s){const F=FAM[c.k],[t0,ef]=F.deg[Math.floor(de(E,"dg"+c.hr)*F.deg.length)];c.hr++;let t=t0,x=outils(E,c);for(const[,a,n0]of ef.matchAll(/([A-Z])(\d*)/g)){const n=+n0||0,b=E.bats.find(z=>z.id==s?.b);
  if(a=="T")transferts(E,n,b?.id);if(a=="H"&&s)arret(E,s,n);if(a=="C")x.paye(Math.round(n*(.8+.25*c.e)));if(a=="F"&&b)b.fat=Math.min(96,b.fat+n);else if(a=="F")x.fat(Math.ceil(n/4));if(a=="U")x.usa(-n);if(a=="S")x.soi(-n);if(a=="A")for(let i=0;i<n;i++)M.arrive(E,["bobo","infection"][i%2]);
  if(a=="M"&&!F.doux){const p=(b&&E.pats.find(p=>p.b==b.id&&p.et=="soin"&&!p.mort))||E.pats.find(p=>p.et=="soin"&&p.b&&!p.mort);if(p&&c.mo<2+c.e&&de(E,"mo"+c.hr)<.3+.06*c.hr){M.deces(E,p,"crise");c.mo++;x.usa(-3);t+=". Un patient est mort"}else if(p){p.f=(p.f||0)+3;t+=". Il est sauvé de justesse, son séjour sera long"}}}
 note(c,`${s?s.n+" : ":""}${s?t:t.replace(/^./,z=>z.toUpperCase())}.`);E.ev.push(["crise",3,s?.b||0])}

/* ---------- le temps qui passe */
export const V0={part:2.3,front:5.6,aff:1.15,enq:1.12,cher:1.1},FO={part:4.3,front:5.2,aff:4.4};
export function pas(E){const c=E.cs;if(!c||c.fini){return}let d=Math.max(0,Math.min(72,(E.t-c.tl)*24*R));c.tl=E.t;while(d>0&&!c.fini){const p=Math.min(d,.5);d-=p;un(E,c,p)}}
function un(E,c,d){const F=FAM[c.k];c.h+=d;
 for(const z of[...c.q])if(c.h>=z[0]){c.q.splice(c.q.indexOf(z),1);c.U+=z[1];note(c,`${z[1]>1?`${z[1]} ${F.u[1]} sont disponibles`:`${F.u[0].replace(/^./,x=>x.toUpperCase())} : disponible`}.`)}
 for(const s of c.S){s.tr=s.tr.filter(h=>h<=c.h?(s.u++,0):1)}
 ({part,front,aff,enq,cher})[F.m](E,c,F,d);if(c.fini)return;
 c.px=(c.px||0)+d*Math.max(c.J,...actifs(c).map(s=>s.v));
 for(const s of actifs(c)){s.v=lim(s.v,0,100);if(s.v>=100&&F.m!="enq"&&F.m!="cher"){degat(E,c,s);s.v=F.m=="front"?72:58}}
 /* au septième dégât, l'ARS prend la main : la crise s'arrête là, et la leçon reste */
 if(c.hr>6){note(c,"L'ARS prend les commandes. La crise s'arrête, l'hôpital s'en souviendra.");return termine(E)}
 if(c.cp.length&&c.h>=c.cp[0]&&!c.co){c.cp.shift();complique(E,c)}
 if(c.co&&c.h>=c.co.f)tranche(E,1,1);
 /* personne aux commandes : les cadres répartissent, sans regarder plus loin que l'heure présente */
 if(c.h-(c.act||0)>16&&Math.floor(c.h/5)!=Math.floor((c.h-d)/5))cadres(E,c,F);
 if(c.h>=c.dur)termine(E)}
function cadres(E,c,F){if(!c.sd){c.sd=1;note(c,"Sans consigne de votre part, les cadres répartissent les équipes.")}const L=c.S.map((s,i)=>[s,i]).filter(([s])=>!s.off&&!(F.m=="enq"&&(s.vu||s.agi)));if(!L.length)return;
 const v=F.m=="enq"?L.find(([s])=>s.u+s.tr.length)||L[0]:F.m=="cher"?L[Math.floor(de(E,"cd"+Math.floor(c.h))*L.length)]:L.sort((a,b)=>b[0].v/(1+b[0].u)-a[0].v/(1+a[0].u))[0];if(libres(c)>0)v[0].tr.push(c.h+1.5);else if(F.m!="enq"){const w=L.filter(z=>z[0].u&&z[0]!=v[0]).sort((a,b)=>a[0].v-b[0].v)[0];if(w){w[0].u--;v[0].tr.push(c.h+1.5)}}
 if(F.m=="enq"){const i=c.S.findIndex(s=>s.vu==2&&!s.agi);if(i>=0){agit(E,i);c.act=0}}}
/* des moyens à partager : la demande se déplace, elle est annoncée quatre heures avant */
function part(E,c,F,d){const P=13,n=Math.floor((c.h+4)/P);if(n!=c.pn&&c.h<c.dur-8){c.pn=n;const L=actifs(c),s=L[Math.floor(de(E,"p"+n)*L.length)];c.pj=c.S.indexOf(s);note(c,`Dans quatre heures, la demande va monter : ${s.n}.`)}if(c.h>=c.pn*P&&c.pj!=null){c.pk=c.pj}
 c.S.forEach((s,i)=>{if(!s.off)s.v+=(V0.part*c.D*c.G*(.55+.45*s.p0)*(i==c.pk?2.9:.78)-s.u*FO.part)*d})}
/* ce qui avance : un lieu touché menace ses deux voisins. Le front se déplace une fois */
function front(E,c,F,d){if(c.vr&&c.h>=c.vr-5&&!c.va){c.va=1;const L=c.S.map((s,i)=>i).filter(i=>i!=c.or&&!c.S[i].off&&(F.orR||F.or.includes(i)||c.S[i].b));const l=L.map(i=>[de(E,"vv"+i),i]).sort((a,b)=>a[0]-b[0])[0];c.or2=l?l[1]:c.or}
 if(c.vr&&c.h>=c.vr){c.vr=0;c.or=c.or2;c.S[c.or].v=Math.max(c.S[c.or].v,34);note(c,F.vir[Math.floor(de(E,"vt")*F.vir.length)].replace("{l}",c.S[c.or].n))}
 c.vo??=c.S.map((s,i)=>c.S.map((z,j)=>[i==j?1e9:dist(E,s,z),j]).sort((a,b)=>a[0]-b[0]).slice(0,2).map(z=>z[1]));
 const fin=c.h>c.dur-14?.45:1;c.S.forEach((s,i)=>{if(s.off)return;const m=Math.max(i==c.or?1:0,...c.vo[i].map(j=>c.S[j].off?0:Math.max(0,(c.S[j].v-42)/58)));s.m=m;s.v+=(m>0?V0.front*c.D*c.G*fin*m*(.6+.4*s.p0):-.6)*d-s.u*FO.front*(s.v>70?.8:1)*d})}
/* un afflux : les vagues entrent par l'accueil, puis pèsent sur la suite du parcours */
function aff(E,c,F,d){const m=c.moit&&c.vn>0?.5:1;if(c.vg.length&&c.h>=c.vg[0]){c.vg.shift();c.vn=(c.vn||0)+1;const n=Math.round((3+c.e*1.4)*(c.duo?1.2:1)*(c.vn>1?m:1));for(let i=0;i<n;i++)M.arrive(E,F.K[i%4],"amb");c.S[0].v=lim(c.S[0].v+(34+c.vn*5)*c.D*m,0,99);c.fl=[...(c.fl||[]),[c.h+4,c.vn,m]];note(c,c.vn==1?`Premier convoi : ${n} blessés.`:c.vn==2?`Second convoi, plus grave : ${n} blessés.`:`Un troisième convoi, que personne n'avait annoncé : ${n} blessés.`);if(c.vn==1&&F.sale)note(c,"Leurs vêtements sentent fort. Deux soignants de l'accueil ont les yeux qui pleurent.");if(c.moit&&c.vn>1)c.moit=0;E.ev.push(["crise",4])}
 for(const z of[...(c.fl||[])])if(c.h>=z[0]){c.fl.splice(c.fl.indexOf(z),1);c.S.forEach((s,i)=>{if(i)s.v=lim(s.v+(21+9*z[1]+de(E,"w"+i+z[1])*20)*c.D*z[2]*s.p0,0,99)})}
 /* sans change ni douche, le produit entre avec les vêtements et met les soignants hors service */
 if(F.sale&&!c.propre&&c.h>6&&!c.sal){c.sal=1;outils(E,c).pause(1,14);c.hr++;note(c,"Une équipe de l'accueil est intoxiquée à son tour. Elle s'arrête quatorze heures.")}
 if(F.sale&&!c.propre&&c.h>16&&c.sal==1){c.sal=2;c.G*=1.35;note(c,"L'odeur est maintenant dans les étages.")}
 const seuil=c.vg.length||c.fl?.length?1:.7;c.S.forEach(s=>{if(!s.off)s.v+=(V0.aff*c.D*c.G*seuil*(s.v>45?1.9:1)-s.u*FO.aff)*d})}
/* une enquête : les cas montent, les indices tombent, une vérification prend du temps */
function enq(E,c,F,d){if(c.gagne){c.J=Math.max(0,c.J-2*d);return}
 const n=Math.floor((c.h+3)/11);if(n>(c.id||0)&&c.in.length>1){c.id=n;const i=c.in.shift();note(c,c.S[i].ec)}
 c.S.forEach((s,i)=>{if(s.vu||s.agi||!s.u)return;s.x+=(5.2+(s.u-1)*3.1)*d;if(s.x>=100){s.vu=i==c.ca?2:1;note(c,s.vu==2?`${s.n}. ${s.ok}`:`${s.n} : rien d'anormal.`);E.ev.push(["crise",2])}});
 c.J+=V0.enq*c.D*c.G*d;const p=[40,58,76,92].filter(z=>c.J>=z).length;while((c.jn||0)<p){c.jn=(c.jn||0)+1;degat(E,c,null)}if(c.J>=99){c.J=99;if(!c.ml){c.ml=1;c.dur=Math.min(c.dur,c.h+4)}}}
/* une recherche : la cible change de lieu, les témoins disent où elle était */
function cher(E,c,F,d){if(c.trouve)return;c.S.forEach((s,i)=>{if(s.fo&&c.h>s.fo)s.fo=0;if(!s.u){s.x=Math.max(0,s.x-2*d);return}s.x+=(8.5+(s.u-1)*6)*d;if(s.x>=100&&i==c.ou){c.trouve=c.gagne=1;c.dur=Math.min(c.dur,c.h+5);note(c,F.ok);E.ev.push(["crise",2])}else if(s.x>=100){s.x=0;s.fo=c.h+14;note(c,`${s.n} : tout est fouillé. Personne.`)}});if(c.trouve)return;
 if(c.h>=c.mv){c.mv=c.h+(7+de(E,"ml"+Math.floor(c.h))*6)*c.len;const L=c.S.map((s,i)=>[i==c.ou||s.fo?1e9:dist(E,c.S[c.ou],s),i]).sort((a,b)=>a[0]-b[0]).filter(z=>z[0]<1e8).slice(0,3);if(L.length)c.ou=L[Math.floor(de(E,"mm"+Math.floor(c.h))*L.length)][1];c.S.forEach((s,i)=>{if(i!=c.ou)s.x*=.7})}
 if(c.h>=c.nx){c.nx=c.h+7*c.vit;const V=F.vuS&&!B(E,"bloc").length?F.vuS:F.vu;note(c,V[Math.floor(de(E,"vu"+Math.floor(c.h))*V.length)].replace("{l}",c.S[c.ou].n));E.ev.push(["crise",5])}
 c.J+=V0.cher*c.D*c.G*(E.traits?1:1)*([0,1,11].includes(M.mois(E))&&c.k=="disparu"?1.2:1)*d;const p=[38,60,82].filter(z=>c.J>=z).length;while((c.jn||0)<p){c.jn=(c.jn||0)+1;degat(E,c,c.S[c.ou])}if(c.J>99)c.J=99}

/* ---------- finir, et ce qui reste après */
export const NOTES=["Maîtrisée","Contenue","Subie","Débordée"];
function termine(E){const c=E.cs,F=FAM[c.k],h=H(E),x=outils(E,c);if(c.fini)return;c.fini=1;if(["enq","cher"].includes(F.m)&&!c.gagne){c.hr++;note(c,F.ko||`La cause est trouvée trop tard : ${min(c.S[c.ca].n)}. ${c.S[c.ca].ok}`);if(F.m=="enq")x.paye(60+c.e*30)}
 c.g=c.hr==0?0:c.hr<=1+(c.e>1?1:0)?1:c.hr<=4+(c.e>1?1:0)?2:3;F.fin?.(E,c);
 const G=c.g,k=c.duo?1.3:1;x.usa([5,2,-3,-7][G]*k);x.soi([4,2,-3,-6][G]);x.tut([4,1,-3,-7][G]);
 if(G==0&&c.co2){const r=Math.round(c.co2/2);M.verse(E,r,"L'ARS rembourse la moitié des frais de crise");c.rb=r}
 if(G==0){V.effet(E,"rec",1.12,180);c.su="Des candidats demandent à rejoindre une maison qui tient. Un huitième de candidatures en plus pendant six mois."}
 else if(G==3){V.effet(E,"usa",-4,AN);c.su="La ville en parlera pendant un an. La confiance des habitants reste plus basse."}
 else if(G==2){V.effet(E,"fat",4,90);c.su="Les équipes sont éprouvées. Il faudra trois mois pour récupérer."}
 h.L.push({k:c.k,t:Math.floor(E.t),g:G,ca:F.m=="enq"?c.S[c.ca].n:"",mo:c.mo,c:c.co2,d:c.duo});if(h.L.length>40)h.L.shift();h.der=E.t;V.apprends(E,F.not);
 if(c.duo&&O){const x=E.duo.cs;x.moi=G;if(E.tri){x.mh=c.hr;x.mp=Math.round((c.px||0)/Math.max(1,c.h)*10)/10;TR.chacun(E,()=>{const k=E.duo.k;O.envoi(E,{k:"cs",a:"fin",an:x.an,g:G,hr:c.hr,px:x.mp,env:x.E[k]||0,dev:x.D[k]||0})});solde(E);E.ev.push(["crise",9]);return}x.mh=c.hr;x.mp=Math.round((c.px||0)/Math.max(1,c.h)*10)/10;O.envoi(E,{k:"cs",a:"fin",an:x.an,g:G,hr:c.hr,px:x.mp,env:x.env,dev:x.dev});solde(E)}E.ev.push(["crise",9])}
/* le joueur a lu le bilan : reste la leçon à tirer */
export function range(E){const c=E.cs;if(!c?.fini)return;E.cs=null;H(E).rx={k:c.k,g:c.g,e:c.e};if(!E.seul)V.pose(E,"cs_rex")}

/* ---------- une fois par jour : prévenir, puis déclencher */
const saison=(E,k)=>FAM[k].si(E);
export function candidats(E){const h=H(E),t=E.t;return Object.keys(FAM).filter(k=>{const F=FAM[k],v=h.L.filter(z=>z.k==k).at(-1);if(E.duo&&F.co)return 0;if(v&&t-v.t<AN*4)return 0;/* deux crises de suite ne se jouent pas de la même façon */const d=h.L.at(-1);if(d&&FAM[d.k].m==F.m&&F.m!="part"||h.L.slice(-2).filter(z=>FAM[z.k].m==F.m).length>1)return 0;return saison(E,k)&&requis(F.deb.join(" ")).every(z=>existe(E,z))})}
const calme=E=>!E.cs&&!E.inc&&!E.nuit&&!E.noir&&!E.csP&&!E.cartes?.some(c=>V.CARTES[c.k]?.crise)&&E.argent>-1200;
const ecart=E=>[135,112,92,80][taille(E)];
export function passe(E,j){if(E.seul)return;const h=H(E),an=M.annee(E),d=j%AN;if(E.cs){if(E.cs.fini&&E.t-E.cs.t0>40)range(E);return}
 if(E.csP&&j>=E.csP.t){const k=E.csP.k;if(E.inc||E.nuit||E.argent<-1200){E.csP.t=j+6;if(j>E.csP.t0+60)E.csP=null;return}if(k=="rien"){E.csP=null;return}if(!saison(E,k)){E.csP=null;h.der=E.t-60;return}commence(E,k);return}
 if(j<196||an>5&&!E.duo||!calme(E)||E.t<(h.der??E.criT??60)+ecart(E)||E.duo&&proche(E,j))return;
 if(de(E,"q"+j)>.05)return;
 /* un présage sur quatre ne mène à rien : vérifier a toujours un coût */
 const faux=E.t>(h.fx||0)+200&&de(E,"fx"+j)<.3;if(faux){h.fx=E.t;E.csP={k:"rien",t:j+16,t0:j,s:RIEN[(h.nf=(h.nf??Math.floor(de(E,"nf")*7))+1)%RIEN.length],x:Math.floor(de(E,"fy"+j)*6)};V.pose(E,"cs_signe");return}
 const L=candidats(E);if(!L.length){h.der=E.t-60;return}const k=L.map(k=>[FAM[k].po(E)*(.35+de(E,"k"+j+k)),k]).sort((a,b)=>b[0]-a[0])[0][1];E.csP={k,t:j+12+Math.floor(de(E,"dl"+j)*8),t0:j};V.pose(E,"cs_signe")}
const proche=(E,j)=>{const an=M.annee(E),a=jourC(E,an);return Math.abs(j%AN-a)<32};
/* les présages des fausses alertes ressemblent aux vrais : on emprunte celui d'une famille possible */
const signe=E=>{const p=E.csP;if(!p)return"";if(p.k!="rien")return FAM[p.k].sg[0];const L=Object.keys(FAM).filter(k=>saison(E,k)&&!FAM[k].co&&requis(FAM[k].sg[0]).every(z=>existe(E,z))&&!H(E).L.some(z=>z.k==k&&E.t-z.t<AN));return FAM[L[p.x%L.length]]?.sg[0]||"Une odeur bizarre au bout du couloir."};
const exige=E=>45+taille(E)*15;
const LECONS=E=>{const r=H(E).rx;return r&&FAM[r.k]};
export const CARTE={
cs_signe:{t:"Un détail qui ne va pas",j:9,d:2,txt:E=>`${signe(E)} Ce n'est peut-être rien.`,c:[
 {t:"Faire vérifier",e:E=>`${exige(E)} 000 €. Si c'est sérieux, vous commencez avec de l'avance.`,f:E=>{const p=E.csP;M.verse(E,-exige(E),"Vérification après un signalement");if(!p)return"Le signalement est classé.";p.pr=1;if(p.k=="rien")return p.s;const F=FAM[p.k];return`C'est sérieux. ${F.g} : point faible trouvé. Les équipes le renforcent, sans pouvoir tout éviter.`}},
 {t:"Tenir une équipe prête, sans chercher",e:"Aucune dépense. Une équipe de plus si quelque chose arrive, et de la fatigue dans tous les cas.",f:E=>{if(E.csP)E.csP.pr=2;for(const b of E.bats)if(b.s)b.fat=Math.min(96,b.fat+2);return"Une équipe dort sur place, avec ses chaussures."}},
 {t:"Noter, et passer à la suite",e:"",f:E=>E.csP?.k=="rien"?`Vous n'y pensez plus. ${E.csP.s}`:"La note rejoint les autres notes."}]},
cs_rex:{t:"Après la crise, la leçon",j:14,d:2,txt:E=>{const F=LECONS(E),r=H(E).rx;return F?`${F.t} : ${["tout le monde en parle encore avec fierté","l'essentiel a tenu","beaucoup de choses ont cédé","personne ne veut revivre cela"][r.g]}. Une seule leçon sera financée.`:"Une seule leçon sera financée."},c:[
 {t:"Réparer le point faible",e:E=>{const r=H(E).rx,F=LECONS(E);return`${160+(r?.e||0)*60} 000 €. ${F?.g||"Le point faible"} : ce danger-là sera nettement plus faible, pour toujours.`},f:E=>{const r=H(E).rx,F=LECONS(E);M.investit(E,null,160+(r?.e||0)*60,"Travaux après une crise");if(F)H(E).gu[F.g]=1;return"Les travaux commencent. Personne ne les remarquera, et c'est bon signe."}},
 {t:"Former une cellule de crise",e:"70 000 € par an. Une équipe de plus dans toutes les crises, pendant deux ans.",f:E=>{V.effet(E,"dot",-70,AN*2);H(E).eq=Math.max(E.t,H(E).eq||0)+AN*2;return"Six volontaires, un classeur mince, un numéro unique."}},
 {t:"Remercier les équipes, et souffler",e:"40 000 €. La fatigue recule partout.",f:E=>{M.verse(E,-40,"Repos après une crise");for(const b of E.bats)if(b.s)b.fat=Math.max(8,b.fat-7);V.conf(E,"soi",3);return"Une journée de repos chacun. La première a été utilisée à dormir."}}]}};

/* ---------- la crise commune : même catastrophe, même jour, un seul stock de secours extérieurs */
export const jourC=(E,an)=>112+Math.floor(V.de1(E,"cj"+an)*140);
const COMMUNES=["car","chlore","ferry","tribune","rail","nuage","crue"];
export function commune(E){const an=M.annee(E),d=E.duo,V0=(d.csV??=[]),L=COMMUNES.filter(k=>FAM[k].m=="aff"&&(k!="tribune"&&k!="rail"||FAM[k].si(E))),K=L.sort((a,b)=>V.de1(E,"cx"+a)-V.de1(E,"cx"+b));return K[(an-1)%K.length]}
/* demander une équipe des pompiers ou du SAMU : elles sont peu nombreuses, et servent aux deux hôpitaux */
export function secours(E){const c=E.cs,d=E.duo?.cs;if(!c?.duo||c.fini||!d||d.s<1)return 0;d.s--;d.pr=(d.pr||0)+1;c.act=c.h;outils(E,c).plus(1,2);O.tous(E,{k:"cs",a:"sec",an:d.an});note(c,"Les pompiers et le SAMU vous détachent une équipe. Elle manquera ailleurs.");return 1}
/* à trois : le renfort part vers l'hôpital le plus sous pression, le convoi vers le plus calme */
const vers=(E,s)=>{const x=E.duo.cs,p=l=>x.et?.[l.k]??50,L=E.tri.L;return(p(L[1])-p(L[0]))*s>0?1:0};
export function prete(E){if(E.tri&&E.duo.cs&&!E.duo.cs.ici)return TR.avec(E,vers(E,1),()=>{const x=E.duo.cs;x.ici=1;try{const r=prete(E);if(r)x.E[E.duo.k]=(x.E[E.duo.k]||0)+1;return r}finally{x.ici=0}});const c=E.cs,d=E.duo?.cs;if(!c?.duo||c.fini||!d||c.U<2)return 0;c.act=c.h;outils(E,c).moins(1);d.env++;O.envoi(E,{k:"cs",a:"env",an:d.an});note(c,`Une de vos équipes part aider ${E.duo.lui}.`);return 1}
export function devie(E){if(E.tri&&E.duo.cs&&!E.duo.cs.ici)return TR.avec(E,vers(E,-1),()=>{const x=E.duo.cs;x.ici=1;try{const r=devie(E);if(r)x.D[E.duo.k]=(x.D[E.duo.k]||0)+1;return r}finally{x.ici=0}});const c=E.cs,d=E.duo?.cs;if(!c?.duo||c.fini||!d||d.dev>1)return 0;c.act=c.h;d.dev++;outils(E,c).site(0,-26);O.envoi(E,{k:"cs",a:"dev",an:d.an});note(c,`Un convoi est renvoyé vers l'hôpital de ${E.duo.lui}. Le registre du SAMU garde la trace.`);return 1}
export function recu(E,m){const d=E.duo,c=E.cs,x=d.cs;if(!x||x.an!=m.an){(d.csQ??=[]).push(E.tri?{...m,f:E.tri.f}:m);return}const v=c?.duo&&!c.fini;
 if(m.a=="sec"){x.s=Math.max(0,x.s-1);if(v)note(c,`${d.lui} obtient une équipe des secours. ${x.s?`Il en reste ${x.s}`:"Il n'en reste aucune"}.`)}
 if(m.a=="env"){x.recu++;if(v){outils(E,c).plus(1,2);note(c,`${d.lui} vous envoie une équipe.`)}}
 if(m.a=="dev"){if(v){outils(E,c).site(0,26);for(let i=0;i<2;i++)M.arrive(E,"bobo","amb");note(c,`Un convoi prévu pour ${d.lui} arrive chez vous. Personne ne vous avait prévenu.`)}}
 if(m.a=="etat"){if(E.tri)x.et[d.k]=m.v;else x.et=m.v}if(m.a=="fin"){if(E.tri)x.L[d.k]=m;else x.lui=m}if(v)E.ev.push(["crise",2]);solde(E)}
export function passeC(E,q,an,j){const d=E.duo,x=d.cs;if(!E.seul&&j>90&&q>=jourC(E,an)&&q<jourC(E,an)+12&&d.csA!=an&&!E.inc&&!E.nuit){if(E.cs){if(E.cs.fini)range(E);else if(q<jourC(E,an)+10)return;else E.cs=null}d.csA=an;E.csP=null;commence(E,commune(E),{duo:1,an});const Q0=(d.csQ||[]).filter(m=>m.an==an);d.csQ=[];for(const m of Q0)TR.avec(E,m.f,()=>recu(E,m))}
 if(x&&!x.fin&&E.cs?.duo&&!E.cs.fini)O.tous(E,{k:"cs",a:"etat",an:x.an,v:Math.round(Math.max(...E.cs.S.map(s=>s.v)))});solde(E)}
/* à trois : ce que chacun a fait pour chacun, puis un seul gagnant */
function solde3(E){const d=E.duo,x=d.cs,L0=E.tri.L;if(!x||x.fin||x.moi==null||!L0.every(l=>x.L[l.k]))return;x.fin=1;const T=[],c=(k,v)=>V.conf(E,k,v),F=(g,h,p)=>g*100+h*10+(p||0)/20,nE=L0.filter(l=>x.E[l.k]).length,rec=L0.filter(l=>x.L[l.k].env),dv=L0.reduce((s,l)=>s+(x.D[l.k]||0),0);
 if(nE){c("usa",3+nE);c("tut",3);T.push(`Vous avez prêté une équipe à ${L0.filter(l=>x.E[l.k]).map(l=>l.lui).join(" et ")}. Cela s'est vu`)}if(rec.length){T.push(`${rec.map(l=>l.lui).join(" et ")} vous ${rec.length>1?"ont":"a"} prêté une équipe`);if(!nE)c("usa",-3)}if(dv){c("usa",-3*dv);c("tut",-3*dv);T.push("Le registre du SAMU montre les convois que vous avez renvoyés")}
 const r=TR.rangs(E,k=>k==E.tri.moi?-F(x.moi,x.mh,x.mp):-F(x.L[k].g,x.L[k].hr,x.L[k].px),V.de1(E,"csR"+x.an));if(r[0].l<0)d.bo=(d.bo||0)+2;T.push(`${TR.hopDe(E,r[0].k)} a le mieux tenu, devant ${TR.hopDe(E,r[1].k)} et ${TR.hopDe(E,r[2].k)}. Deux points d'influence pour ${r[0].l<0?"vous":TR.nomDe(E,r[0].k)}`);
 TR.chacun(E,()=>{if(x.E[E.duo.k])O.tenue(E,"aide");else O.viole(E,"aide")});O.dit(E,T.join(". ")+".");E.ev.push(["duo","suite"])}
/* les deux bilans sont connus : la ville compare */
function solde(E){if(E.tri)return solde3(E);const d=E.duo,x=d.cs,l=x?.lui,g=x?.moi;if(!x||x.fin||!l||g==null)return;x.fin=1;const L=[],c=(k,v)=>V.conf(E,k,v);
 if(x.env&&l.env){c("usa",4);c("tut",4);L.push(`Vous vous êtes prêté des équipes. La ville applaudit ${d.hM} et ${d.hL}`)}else if(x.env){c("usa",6);c("tut",3);L.push(`Vous avez prêté une équipe, ${d.lui} non. Cela s'est vu`)}else if(l.env){c("usa",-3);L.push(`${d.lui} vous a prêté une équipe. Vous n'avez rien rendu`)}
 if(x.dev){c("usa",-3*x.dev);c("tut",-3*x.dev);L.push("Le registre du SAMU montre les convois que vous avez renvoyés")}if(l.dev){c("usa",2);L.push(`Le registre montre aussi ceux que ${d.lui} vous a envoyés`)}
 /* à dégâts égaux, celui dont les services ont été le moins sous pression l'emporte */const a=g*100+x.mh*10+(x.mp||0)/20,b=l.g*100+l.hr*10+(l.px||0)/20;if(Math.abs(a-b)>.02){if(a<b)d.bo=(d.bo||0)+2;L.push(a<b?`${d.hM} a mieux tenu que ${d.hL} : deux points d'influence`:`${d.hL} a mieux tenu que ${d.hM} : deux points pour ${d.lui}`)}else L.push("Les deux hôpitaux ont tenu de la même façon");
 if(x.env)O.tenue(E,"aide");else O.viole(E,"aide");O.dit(E,L.join(". ")+".");E.ev.push(["duo","suite"])}

/* ---------- une conduite automatique, pour les essais : n 0 rien, 1 au plus pressé, 2 attentive */
export function robot(E,n){const c=E.cs;if(!c)return;if(c.fini)return range(E);if(!n)return;const F=FAM[c.k],m=F.m;if(c.rb0!=null&&c.h<c.rb0)return;c.rb0=c.h+(n>1?2:5);
 if(c.co)tranche(E,n>1?c.co.k=="expert"||c.co.k=="achat"||c.co.k=="double"||c.co.k=="temoin"?0:c.co.k=="salle"||c.co.k=="voisin"?0:1:1);
 if(n>1&&c.h>1){prend(E,"prop");prend(E,"report");const w=Math.max(c.J,...c.S.map(s=>s.v));if(w>48)prend(E,"rappel");if(w>62)prend(E,"aide");if(c.duo&&w>50)secours(E)}else if(n==1&&c.h>20)prend(E,"rappel");
 if(m=="enq"){const i=c.S.findIndex(s=>s.vu==2&&!s.agi);if(i>=0)return agit(E,i);const T=c.lg.map(z=>z[2]),ex=i=>n>1&&T.includes(c.S[i].ec),R=c.S.map((s,i)=>i).filter(i=>!c.S[i].vu&&!c.S[i].agi&&!ex(i));if(n>1&&R.length==1)return agit(E,R[0]);for(let i=0;i<c.S.length;i++)if(!R.includes(i))while(retire(E,i));if(n>1){const r=R.slice(0,2);let k=0;while(libres(c)>0&&r.length)envoie(E,r[k++%r.length])}else while(libres(c)>0&&R.length)envoie(E,R[0]);return}
 if(m=="cher"){const t=c.lg.find(z=>c.S.some(s=>z[2].endsWith(` ${s.n}.`))),i=t?c.S.findIndex(s=>t[2].endsWith(` ${s.n}.`)):0;if(n>1){const k=c.S.map((s,j)=>[j==i?-1:dist(E,c.S[i],s),j]).sort((a,b)=>a[0]-b[0])[1][1],vieux=c.h-(t?.[0]||0)>4;if(c.cib!=i){c.cib=i;c.S.forEach((s,j)=>{if(j!=i)while(retire(E,j));});const u=libres(c);for(let z=0;z<u;z++)envoie(E,i)}}else while(libres(c)>0)envoie(E,i);if(n==1&&c.cib!=i){c.cib=i;c.S.forEach((s,j)=>{while(retire(E,j));});while(libres(c)>0)envoie(E,i)}return}
 const poids=(s,i)=>s.off?-1:n>1&&m=="part"?s.v+(i==c.pj?30:0)-(s.u+s.tr.length)*26:n>1&&m=="front"?s.v*(s.m>0?1:.25)+(i==c.or?14:0)-(s.u+s.tr.length)*22:s.v-(s.u+s.tr.length)*(n>1?24:9);
 if(n>1){const cal=c.S.map((s,i)=>[s,i]).filter(([s])=>(s.u>0)&&s.v<(m=="front"?12:16));for(const[,i]of cal)if(i!=c.pj)retire(E,i)}
 let g=9;while(libres(c)>0&&g--){const i=c.S.map((s,i)=>[poids(s,i),i]).sort((a,b)=>b[0]-a[0])[0][1];envoie(E,i)}
 if(n==1){const A=c.S.map((s,i)=>[s.v,i]).sort((a,b)=>b[0]-a[0]),b=A[A.length-1][1];if(c.S[b].u&&A[0][0]>50){retire(E,b);envoie(E,A[0][1])}}}

export const SAVOIR={
cs_signe:["Un signal faible se vérifie","Une crise a souvent été précédée d'un détail que quelqu'un avait remarqué. Vérifier coûte un peu à chaque fois, même pour rien. Les fausses alertes et leurs prix sont des réglages du jeu.","règle de prudence du jeu"],
cs_oxygene:["Un gaz qui est un médicament","L'oxygène se surveille comme un traitement vital : une réserve, des bouteilles et un ordre de priorité décidé par les médecins. Les vitesses de cette crise sont des réglages du jeu.","règle de prudence du jeu"],
cs_eau:["Soixante-douze heures d'eau","Un hôpital garde de l'eau en bouteille pour au moins 72 heures, pour les patients et le personnel. La dialyse et la stérilisation s'arrêtent parmi les premières si l'eau manque.","Préfecture de la Gironde et ARS Nouvelle-Aquitaine, doctrine rupture d'eau potable, octobre 2023"],
cs_ascenseur:["Penser vertical","Un hôpital à étages dépend de ses ascenseurs pour les lits, les repas et le linge. Une panne révèle qui dépend de quoi. Les effets sont des réglages du jeu.","règle de prudence du jeu"],
cs_telephone:["Quand plus rien ne sonne","Sans téléphone, l'information circule à pied, à heure fixe et par une seule liste. Les effets sont des réglages du jeu.","règle de prudence du jeu"],
cs_froid:["Regrouper pour chauffer moins","Sans chauffage, il est plus simple de tenir quelques chambres chaudes que tout un bâtiment. Les effets sont des réglages du jeu.","règle de prudence du jeu"],
cs_legio:["Mille par litre","Dans l'eau chaude d'un hôpital, Legionella pneumophila doit rester sous 1 000 unités par litre aux points d'usage à risque. Pour les patients les plus fragiles, elle doit être indétectable. Le contrôle est régulier, et tout dépassement impose d'agir sans délai.","arrêté du 1er février 2010, article 4"],
cs_toxi:["Deux malades suffisent","Une toxi-infection alimentaire collective commence à deux cas semblables, rapportés à une même origine alimentaire. Elle se déclare à l'ARS.","code de la santé publique, L. 3113-1 ; Vidal"],
cs_mono:["Le gaz sans odeur","Chaque année en France, environ 3 000 personnes sont intoxiquées par accident au monoxyde de carbone, et une centaine en meurt. Maux de tête et nausées chez plusieurs personnes au même endroit : aérer, arrêter les appareils, sortir, appeler les secours.","Anses, 23 novembre 2026"],
cs_lot:["Remonter du patient au flacon","Quand plusieurs patients réagissent mal, on compare ce qu'ils ont reçu, quand et comment. Un seul contre-exemple écarte une piste.","règle de prudence du jeu"],
cs_crue:["L'eau commence par la technique","À Saint-Affrique, une inondation a coûté 5,4 M€ à l'hôpital, dont 2,3 M€ d'activité perdue. À Lodève, l'imagerie a été noyée sous 60 cm d'eau. Une évacuation se fait au sec, avant.","EPTB Seine Grands Lacs, Le secteur de la santé face au risque d'inondation"],
cs_nuage:["Rester dedans, couper l'air","Face à un nuage toxique, on ferme portes et fenêtres et on arrête la ventilation. La préfecture dit quand sortir. Dans le jeu, la fumée passe d'un bâtiment à ses voisins.","consignes préfectorales sur le risque industriel"],
cs_contagion:["Contagieux avant les boutons","Une personne atteinte de rougeole contamine pendant les cinq jours qui précèdent l'éruption, et les cinq suivants. Un vaccin fait dans les 72 heures après le contact peut éviter la maladie. Le virus reste jusqu'à deux heures dans l'air.","DGS-Urgent n° 2025-08"],
cs_punaises:["La chaleur plutôt que le produit","Entre 2017 et 2022, 11 % des foyers français ont eu des punaises de lit. L'Anses conseille d'abord la chaleur sèche ou la congélation, et déconseille les insecticides au public.","Anses, 2023"],
cs_disparu:["Chercher, puis prévenir","On cherche dans le service et autour, on donne le signalement aux accès, on prévient la famille et le directeur de garde. En cas de danger grave et imminent, la police ou la gendarmerie est alertée.","ministère de la Santé, ONVS, fiche 39"],
cs_sanglier:["Un cas pour le directeur de garde","Aucun classeur ne prévoit tout. La méthode reste la même : qualifier, sécuriser, alerter, tracer.","UE 06.11 et garde de direction"],
cs_valise:["Vingt minutes, ou trois heures","Dans une gare, une équipe avec un chien peut examiner un bagage oublié avant l'appel aux démineurs. Dans certaines villes, leur arrivée demande deux à trois heures. Retrouver le propriétaire reste le plus rapide.","Assemblée nationale, question écrite n° 6407"],
cs_faux:["La blouse ne prouve rien","Exercer la médecine sans diplôme est un délit. Un badge visible et un répertoire à jour protègent mieux qu'un regard soupçonneux.","code de la santé publique, L. 4161-1 et L. 4161-5"],
cs_afflux:["Ceux qui marchent arrivent les premiers","Les blessés légers viennent par leurs propres moyens et remplissent l'accueil avant les plus graves. Le directeur peut déclencher le plan blanc, et prévient l'ARS sans délai. Le nombre de convois est un réglage du jeu.","UE 14.01"],
cs_chlore:["Décontaminer protège l'hôpital","Avant l'entrée, les personnes se déshabillent, enferment leurs vêtements dans un sac étanche et se douchent à part. Cette étape protège d'abord l'établissement et ses soignants.","Cellule nationale de prévention, décontamination, ministère de la Santé"]};

/* Tout ce qui se règle : services, patients, étapes du mandat. Montants en milliers d'euros, durées en jours. */
export const SEMAINE=84;          // secondes réelles pour une semaine de gestion, à la vitesse 1 : un cycle jour et nuit
export const JOUR=SEMAINE/7;
export let N=50;                  // côté de la grille : deux hôpitaux et les terrains entre les deux
export const N3=76,grille=n=>{N=n}; // à trois, la carte s'allonge d'un hôpital
export const ILE0={x0:5,x1:18,z0:8,z1:21},PONT=12; // le pont arrive au milieu du bord z1
/* un voisin à l'est : à deux, l'hôpital de gauche ; à trois, les deux premiers */
export const voisEst=E=>!!E.mid&&(!E.px||N>50&&E.px<PONT+52);
export const pont=E=>E.px||PONT; // à deux, le second hôpital a le sien
export const SAL={S:55,M:128};    // coût annuel chargé d'un soignant, d'un médecin
export const C={R:"#c22d25",B:"#23479a",J:"#f0b91e",V:"#197754",V2:"#4fae88",VI:"#6a3f9c",OR:"#d9662a",RO:"#e88aa8",CI:"#5b9bcf",MA:"#c2409a",GR:"#8d8b85"};
/* t : côté en cases. lits : places au premier niveau. S, M : effectif nécessaire. cout : construction. ch : charges fixes par an. nivs : niveaux possibles */
export const SERV={
urg:{nom:"Urgences",de:"aux urgences",c:C.R,t:3,lits:14,S:20,M:7,cout:4200,j:60,ch:300,nivs:3,quoi:"L'entrée des malades. Un patient qui doit être hospitalisé garde son box tant qu'aucun lit ne se libère dans un autre service.",unite:"box",g:"soin"},
med:{nom:"Médecine",de:"en médecine",c:C.B,t:3,lits:24,S:23,M:4,cout:5200,j:70,ch:260,nivs:3,quoi:"Infections, cœur, diabète. La plupart des malades hospitalisés depuis les urgences viennent ici : s'il est plein, les urgences se bloquent.",unite:"lits",g:"soin"},
ger:{nom:"Gériatrie",de:"en gériatrie",c:C.J,t:3,lits:24,S:25,M:3,cout:5000,j:70,ch:240,nivs:3,quoi:"Une équipe formée au grand âge. Les patients rentrent plus souvent chez eux. Dans le jeu, le séjour y est aussi plus court.",unite:"lits",g:"soin"},
chir:{ars:45,nom:"Chirurgie",de:"en chirurgie",c:C.V,t:3,lits:20,S:19,M:3,cout:5000,j:70,ch:250,nivs:3,quoi:"Les lits après l'opération. Sans bloc, ils ne servent à rien.",unite:"lits",g:"soin"},
bloc:{nom:"Bloc opératoire",de:"au bloc",c:C.V2,t:3,lits:2,S:14,M:6,cout:7800,j:100,ch:700,nivs:3,quoi:"Les salles d'opération. Elles coûtent cher à équiper et à faire fonctionner : une salle vide perd de l'argent.",unite:"salles",g:"tech"},
ima:{nom:"Imagerie",de:"en imagerie",c:C.CI,t:2,lits:3,S:7,M:2,cout:2600,j:45,ch:260,nivs:3,quoi:"Une radio, un scanner, une échographie. Urgences, hospitalisés et ville se les partagent : l'attente est la règle. Placez-la près des urgences.",unite:"salles",g:"tech"},
lab:{nom:"Laboratoire",de:"au laboratoire",c:C.MA,t:2,lits:6,S:6,M:1,cout:1500,j:35,ch:180,nivs:2,quoi:"Il analyse le sang et les prélèvements. Sans lui, le patient attend plus longtemps le diagnostic.",unite:"paillasses",g:"tech"},
smr:{ars:45,nom:"Réadaptation (SMR)",de:"en réadaptation",c:C.OR,t:3,lits:30,S:22,M:2,cout:4400,j:65,ch:220,nivs:3,quoi:"Les soins médicaux et de réadaptation, après l'hôpital. Il accueille les patients qui ne peuvent pas encore rentrer chez eux, et libère les lits de gériatrie et de chirurgie.",unite:"lits",g:"soin"},
hdj:{nom:"Hôpital de jour",de:"en hôpital de jour",c:C.CI,t:2,lits:10,S:8,M:2,cout:2200,j:40,ch:120,nivs:3,quoi:"Entré le matin, sorti le soir. Une place sert plusieurs fois par semaine.",unite:"places",g:"soin"},
mat:{ars:60,nom:"Maternité",de:"à la maternité",c:C.RO,t:2,lits:14,S:18,M:5,cout:4300,j:70,ch:260,nivs:2,quoi:"Des naissances, jour et nuit. Sous 300 par an, l'autorisation n'est renouvelée que si les autres maternités sont trop loin.",unite:"lits",g:"soin"},
rea:{nom:"Soins critiques",de:"en soins critiques",c:C.VI,t:2,lits:8,S:31,M:6,ars:75,cout:5600,j:90,ch:420,nivs:2,quoi:"Pour les patients instables. Peu de lits, beaucoup de soignants.",unite:"lits",g:"soin"},
dia:{ars:50,nom:"Dialyse",de:"en dialyse",c:C.R,t:2,lits:12,S:10,M:2,cout:2700,j:45,ch:240,nivs:2,quoi:"Trois séances par semaine et par patient, toute l'année. Une activité prévisible, qui varie peu.",unite:"postes",g:"soin"},
uhcd:{nom:"Courte durée (UHCD)",de:"en courte durée",c:"#a8442f",t:2,lits:6,S:9,M:2,cout:1900,j:40,ch:110,nivs:3,quoi:"Une unité collée aux urgences, pour surveiller un malade un jour au plus. Il quitte son box, et rentre souvent chez lui sans prendre un lit de médecine.",unite:"lits",g:"soin"},
ped:{nom:"Pédiatrie",de:"en pédiatrie",c:"#1f8a99",t:2,lits:12,S:17,M:4,cout:3900,j:65,ch:210,nivs:2,quoi:"Un enfant ne va pas dans un service pour adultes. Le service se remplit d'octobre à janvier, quand les tout-petits respirent mal.",unite:"lits",g:"soin"},
psy:{ars:60,nom:"Psychiatrie",de:"en psychiatrie",c:"#5a5fb0",t:3,lits:16,S:19,M:3,cout:4300,j:70,ch:200,nivs:2,quoi:"Pour les crises que personne ne voit sur une radio. Sans elle, ces malades attendent des heures dans un box, puis partent loin. L'ARS verse une dotation : l'activité rapporte peu par séjour.",unite:"lits",g:"soin"},
pal:{nom:"Soins palliatifs",de:"en soins palliatifs",c:"#6f8050",t:2,lits:10,S:13,M:2,cout:2700,j:55,ch:140,nivs:2,quoi:"Soulager, écouter, accueillir les proches. Dans le jeu, les malades en fin de vie quittent la médecine, la gériatrie ou les soins critiques pour une chambre calme. Certains rentrent chez eux.",unite:"lits",g:"soin"},
dim:{nom:"Information médicale",de:"au DIM",c:C.GR,t:2,S:4,M:1,cout:900,j:30,ch:40,nivs:1,quoi:"Il traduit chaque séjour en code, et ce code fixe ce que l'Assurance maladie paie. Dans le jeu : recettes +4 %.",g:"appui"},
rh:{nom:"Maison des équipes",de:"à la maison des équipes",c:C.J,t:2,S:3,M:0,cout:1300,j:35,ch:140,nivs:1,quoi:"Une crèche, des salles de repos et un self ouvert la nuit. Dans le jeu, la fatigue baisse partout et les candidats viennent plus vite.",g:"appui"},
ifsi:{nom:"École d'infirmiers",de:"à l'école",c:C.B,t:2,S:6,M:0,cout:2400,j:60,ch:200,nivs:1,quoi:"Une promotion par an, en juillet. Les diplômés restent s'ils connaissent la maison. Dans le jeu, la première promotion est déjà en formation.",g:"appui"},
log:{nom:"Pharmacie et logistique",de:"à la logistique",c:C.V,t:2,S:9,M:1,cout:1900,j:40,ch:120,nivs:1,quoi:"Elle achète et range les médicaments, et organise le transport des patients. Dans le jeu : médicaments −12 %, transferts plus rapides.",g:"appui"},
arb:{nom:"Jardin",de:"au jardin",c:C.V2,t:1,S:0,M:0,cout:40,j:4,ch:2,nivs:1,quoi:"Cinq modèles d'une case, à orienter. Les patients ou les équipes s'y trouvent mieux.",g:"appui"}};
export const ALLEE=12; // une case d'allée
/* étapes : [service, durée]. un ? marque la suite facultative et sa probabilité */
export const PAT={
bobo:{nom:"Petite blessure",p:54,urg:1,e:[["urg",.13]],r:.13,cv:.02,col:"#ffffff"},
radio:{nom:"Entorse",p:26,urg:1,e:[["urg",.16],["ima",.045]],r:.24,cv:.04,col:"#ffffff"},
infection:{nom:"Infection",p:17,urg:1,e:[["urg",.26],["lab",.06],["ima",.04,.6],["med",6]],r:3.9,cv:.75,col:C.CI,g:1},
chute:{nom:"Chute à domicile",p:11,urg:1,e:[["urg",.3],["ima",.045],["ger",9],["smr",20,.4]],r:5.3,cv:.8,col:C.J,g:1},
fracture:{nom:"Fracture",p:6,urg:1,e:[["urg",.2],["ima",.045],["bloc",.16],["chir",5],["smr",20,.25]],r:5.3,cv:1.5,col:C.OR,g:1},
peritonite:{nom:"Péritonite",p:0,urg:1,e:[["urg",.05],["ima",.04],["bloc",.16],["chir",5]],r:4.6,cv:1.4,col:C.OR,g:2},
coeur:{nom:"Infarctus",p:3,urg:1,e:[["urg",.1],["lab",.05],["ima",.04],["rea",3],["med",5]],r:8.8,cv:2.3,col:C.R,g:2},
poly:{nom:"Blessé grave de la route",p:0,urg:1,e:[["urg",.04],["ima",.04],["bloc",.22],["rea",5],["chir",7],["smr",24,.6]],r:17,cv:5,col:C.VI,g:3},
hanche:{nom:"Prothèse de hanche",prog:1.5,e:[["bloc",.2],["chir",4],["smr",20,.3]],r:6.6,cv:2.4,col:C.V},
cataracte:{nom:"Chirurgie d'un jour",prog:3.2,e:[["bloc",.07],["hdj",.3]],r:1.55,cv:.4,col:C.V2},
chimio:{nom:"Séance de chimiothérapie",prog:4,e:[["hdj",.35]],r:.62,cv:.12,col:C.MA},
naissance:{nom:"Naissance",prog:1.9,e:[["mat",3.8]],r:3.3,cv:.45,col:C.RO},
dialyse:{nom:"Séance de dialyse",prog:16,e:[["dia",.42]],r:.34,cv:.06,col:C.VI},
/* nv : les malades des services récents. s, le service ; n, combien par jour ; m, les mois chargés. Voir js/services.js */
malaise:{nom:"Malaise à surveiller",nv:{s:"uhcd",n:1.7},e:[["urg",.2],["lab",.05],["ima",.04,.5],["uhcd",.9]],r:1.2,cv:.18,col:"#a8442f",g:1},
crise:{nom:"Crise psychique",nv:{s:"psy",n:1.2},e:[["urg",.3],["psy",10]],r:.4,cv:.3,col:"#5a5fb0",g:1},
enfant:{nom:"Enfant qui respire mal",nv:{s:"ped",n:2.1,m:[1.7,1.2,.8,.7,.6,.6,.5,.5,.8,1.3,1.8,1.9]},e:[["urg",.18],["ped",2.8]],r:2.35,cv:.3,col:"#1f8a99",g:1},
fin:{nom:"Accompagnement en fin de vie",prog:.42,e:[["pal",13]],r:8.6,cv:.9,col:"#6f8050"}};
/* part des patients amenés en ambulance ou par les pompiers : un quart du total, comme aux urgences françaises en 2023 (DREES, Études et résultats 1334) */
export const AMBU={bobo:.08,radio:.12,infection:.4,chute:.75,fracture:.6,coeur:.95,peritonite:1,malaise:.5,crise:.45,enfant:.15};
/* le tri à l'accueil, d'après la grille FRENCH (Société française de médecine d'urgence, version 1.1). [couleur, nom, délai avant le médecin] */
export const TRI=[null,[C.R,"Détresse vitale","tout de suite"],[C.OR,"Très urgent","20 min"],[C.J,"Peut s'aggraver","1 h 30"],[C.V2,"Stable, un acte à prévoir","2 h"],[C.CI,"Stable, sans acte","4 h"]];
export const SMR_R=.205; // un jour de réadaptation
/* quand un service n'existe pas : un autre l'accueille, moins bien, ou le patient est transféré (null) */
export const REPLI={uhcd:["med",1.5],ped:null,psy:null,pal:["med",1],ger:["med",1.35],chir:["med",1.3],hdj:["chir",2.2],med:null,bloc:null,rea:null,smr:null,mat:null,dia:null,ima:null,lab:null,urg:null};
/* le déblocage : un but à la fois, chacun ouvre des bâtiments et verse un crédit */
export const ETAPES=[
{t:"Ouvrir des lits de médecine",d:"Les urgences soignent, puis transfèrent tout le monde. Sans lits derrière, un hôpital est une salle d'attente.",ok:["med"],ouvre:["med","arb"],prime:0},
{t:"Donner aux urgences de quoi décider",d:"Une radio, une prise de sang : il faut une imagerie et un laboratoire, tout près des urgences.",ok:["ima","lab"],ouvre:["ima","lab"],prime:800},
{t:"Raccourcir les séjours trop longs",d:"Des personnes âgées sont hospitalisées en médecine. Elles y restent un tiers de temps de plus que dans un service fait pour elles.",ok:["ger"],ouvre:["ger","smr","rh"],prime:1000},
{t:"Ouvrir l'aval",d:"Des patients guéris restent au lit, faute de place ailleurs. Il faut un service de réadaptation.",ok:["smr"],ouvre:["dim","log","uhcd"],prime:1000},
{t:"Garder les blessés à Port-Clair",d:"Les fractures et les ventres aigus repartent par le pont. Il leur faut une équipe qui opère, et un lit au réveil.",ok:["bloc","chir"],ouvre:["bloc","chir"],prime:2500},
{t:"Rendre des nuits aux malades",d:"Certains dorment ici pour un soin qui tient en une journée. D'autres, faute de solution, vont ailleurs.",ok:["hdj"],ouvre:["hdj","ifsi"],prime:1500},
{t:"Répondre aux derniers départs",d:"Une partie du territoire traverse encore le pont pour se soigner. Deux activités nouvelles suffiraient à presque tous.",ok:["mat","dia","rea"],n:2,ouvre:["mat","dia","rea","ped"],prime:3000},
{t:"Accueillir ceux qui attendent sans service",d:"Des enfants, des personnes en crise, des malades en fin de vie arrivent aux urgences. Aucun service n'est fait pour eux. Deux ouvertures changeraient leur parcours.",ok:["uhcd","ped","psy","pal"],n:2,ouvre:["psy","pal"],prime:2500}];

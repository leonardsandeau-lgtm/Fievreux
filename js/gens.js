/* Les personnes et les organisations de Port-Clair. Tous les noms sont inventés, les syndicats sont des pastiches.
   Un visage : [peau, coiffure, cheveux, vêtement, second vêtement, accessoire]. */

/* ---------- les syndicats
   nat : part des voix aux comités sociaux de la fonction publique hospitalière, scrutin du 3 au 10 décembre 2026,
   résultats définitifs publiés par la DGOS le 21 décembre 2026 (participation : 39 %).
   Pour mettre à jour le rapport de force, il suffit de remplacer ces nombres. Chaque partie s'en écarte un peu. */
export const SYND={
cgr:{t:"CGR",n:"Confédération générale du ras-le-bol",nat:28.89,c:"#c22d25",qui:"nadia",v:{postes:3,repos:2,heures:2,plan:1,prime:.5},s:.4},
fm:{t:"FM",n:"Force majeure",nat:26.13,c:"#e08a1e",qui:"patrice",v:{prime:3,heures:3,postes:1,repos:1,plan:.5},s:.2},
cfdr:{t:"CFDR",n:"Confédération française du dialogue raisonnable",nat:24.31,c:"#2f6fb5",qui:"francoise",v:{plan:3,repos:2,heures:1.5,postes:1,prime:1},s:-.5},
nord:{t:"NORD",n:"Non, on refuse, décidément",nat:8.23,c:"#6a3f9c",qui:"thomas",v:{postes:3,repos:3,heures:1,plan:.5,prime:0},s:1.2},
unas:{t:"UNAS",n:"Union nationale des agents sensés",nat:7.10,c:"#197754",qui:null,v:{plan:2.5,prime:2,heures:1.5,repos:1,postes:.5},s:-.2}};
export const PARTICIPATION=39,SOURCE_ELECTIONS="DGOS, résultats définitifs du 21 décembre 2026";

/* ---------- les douze personnes qui comptent. dit : quand tout va bien, puis quand tout va mal */
export const GENS={
nadia:{n:"Nadia Ferhat",m:"élue CGR au comité social",ou:0,f:["#e8b28c","carre","#1e1512","#c22d25","#c22d25","papier"],veut:"Des postes, et des repos qui en sont vraiment.",dit:["J'ai rangé le mégaphone. Il est chargé.","Je ne suis pas en colère. Je suis en préavis."]},
patrice:{n:"Patrice Gomont",m:"élu Force majeure",ou:0,f:["#f0c9a8","barbe","#9b9b95","#8a4b12","#e9e8e4",""],veut:"Obtenir davantage que la CGR, et que cela se sache.",dit:["Nous l'avions demandé les premiers.","Nous étions contre avant tout le monde."]},
francoise:{n:"Françoise Abgrall",m:"élue CFDR",ou:0,f:["#f0c9a8","queue","#9b9b95","#1b7350","#1b7350","sac"],veut:"Des plannings connus à l'avance, et un accord écrit.",dit:["J'ai apporté un compromis. Il y a trois annexes.","Même moi, je commence à trouver cela long."]},
thomas:{n:"Thomas Riva",m:"élu NORD",ou:0,f:["#e8b28c","court","#6b3f22","#3a5bb5","#fff","montre"],veut:"La rupture. À défaut, une assemblée générale.",dit:["C'est louche. Vous avez dit oui.","Je n'ai pas lu votre proposition. Je la refuse."]},
roche:{n:"Docteur Anselme Roche",m:"président de la commission médicale",ou:0,f:["#8a5a3c","ras","#9b9b95","#fff","#23479a","stetho"],veut:"Des médecins, et être consulté avant de lire le journal.",dit:["Vous avez demandé mon avis. Puis vous l'avez suivi. J'ai dû m'asseoir.","J'apprends vos décisions par les affiches de l'ascenseur."]},
vauquelin:{n:"Docteur Hortense Vauquelin",m:"cheffe du bloc",ou:0,f:["#8a5a3c","long","#1e1512","#197754","#4fae88","lunettes"],veut:"Un bloc plein, et la place du docteur Roche.",dit:["Le bloc a commencé à l'heure. Notez la date.","Huit heures trente, salle vide. J'ai lu tout le règlement intérieur."]},
odile:{n:"Odile Marchetti",m:"directrice des soins",ou:0,f:["#f0c9a8","court","#b5651d","#197754","#fff","badge"],veut:"Des équipes au complet, et des cadres qui dorment.",dit:["Aucune cadre n'a pleuré cette semaine. Je vérifie encore.","Je tiens les plannings avec du ruban adhésif."]},
victor:{n:"Victor Salins",m:"directeur des finances",ou:0,f:["#e8b28c","court","#3a2418","#262624","#e9e8e4","lunettes"],veut:"Un tableau qui tombe juste au premier essai.",dit:["J'ai trouvé 12 euros. Je n'ai pas dormi de joie.","La réserve est une notion. Nous l'avons eue."]},
castaing:{n:"Hélène Castaing",m:"directrice à l'agence régionale de santé",ou:1,f:["#c98d63","long","#3a2418","#23479a","#fff",""],veut:"Des comptes tenus, et aucune surprise un vendredi soir. Elle dirigeait cet hôpital avant vous.",dit:["Je reconnais mon ancien bureau. Vous avez bougé la plante.","J'ai demandé un tableau. J'ai reçu une explication."]},
maire:{n:"Yann Le Floc'h",m:"maire, président du conseil de surveillance",ou:1,f:["#f0c9a8","court","#d2d1cc","#152a63","#fff","tel"],veut:"Un ruban à couper avant les élections.",dit:["Mes ciseaux sont prêts.","On m'arrête au marché pour me parler de votre salle d'attente."]},
kergoat:{n:"Édouard de Kergoat",m:"directeur de la clinique d'en face",ou:1,f:["#f0c9a8","ras","#9b9b95","#44443f","#c2409a","montre"],veut:"Vos chirurgiens, sans vos urgences.",dit:["Vos patients sont charmants. Gardez les plus compliqués.","Vos infirmières ont mon numéro. Je ne sais pas comment."]},
solene:{n:"Solène Abiven",m:"journaliste au Courrier de Port-Clair",ou:1,f:["#e8b28c","tresses","#a8322a","#f0b91e","#262624","tel"],veut:"Un titre pour demain matin.",dit:["Tout va bien chez vous. Mon rédacteur en chef est déçu.","J'ai déjà le titre. Il me manque l'article."]}};

/* ---------- qui s'entend avec qui, de -100 à 100. x : ce que l'hôpital subit quand la brouille devient une guerre */
export const LIENS=[
["nadia","patrice",-35,"Leurs syndicats font de la surenchère : la tension monte.",{ten:6}],
["nadia","francoise",10],["francoise","patrice",-15],["thomas","nadia",25],["thomas","francoise",-55,"Chaque réunion commence par une motion contre la précédente.",{ten:4}],
["roche","vauquelin",-40,"Les docteurs Roche et Vauquelin ne se parlent plus : les séjours s'allongent.",{los:1.02}],
["roche","odile",15,"Les visites ont lieu sans les cadres : les équipes s'épuisent.",{fat:3}],
["odile","victor",-20,"Chaque remplacement passe par trois formulaires : la fatigue monte.",{fat:3}],
["odile","nadia",20],["victor","castaing",30],["victor","vauquelin",-15],
["maire","castaing",-10,"La ville et l'agence se renvoient votre dossier : la confiance de l'ARS baisse.",{tut:-4}],
["maire","solene",25],["maire","kergoat",20],["kergoat","vauquelin",30],["kergoat","roche",-25],["solene","nadia",20]];

/* ---------- quatre courants parmi les agents. a : ce que leur bonne humeur apporte, b : ce que coûte leur colère */
export const CAMPS={
heures:{t:"Les Heures dues",c:"#c22d25",ch:"nadia",w:34,x:"Ils comptent les repos perdus. Ils ont tous les plannings depuis 2002.",a:{soi:4},b:{soi:-5},at:"confiance des soignants +4",bt:"confiance des soignants −5"},
anciens:{t:"Les Anciens",c:"#55554f",ch:"patrice",w:26,x:"Ils étaient là avant le bâtiment. Ils ont enterré quatre projets d'établissement.",a:{fat:-3},b:{fat:3},at:"fatigue −3, les savoir-faire se transmettent",bt:"fatigue +3, plus personne ne montre rien"},
modernes:{t:"Les Modernes",c:"#197754",ch:"vauquelin",w:22,x:"Ils veulent des projets, des écrans et des mots en anglais.",a:{los:.985},b:{los:1.015},at:"séjours plus courts de 1,5 %",bt:"séjours plus longs de 1,5 %"},
comptes:{t:"Les Comptes ronds",c:"#d06a12",ch:"victor",w:18,x:"Ils éteignent la lumière en sortant. Parfois avant que tout le monde soit sorti.",a:{ch:.985},b:{ch:1.015},at:"frais de structure −1,5 %",bt:"frais de structure +1,5 %"}};
export const RIVAL={heures:"comptes",comptes:"heures",anciens:"modernes",modernes:"anciens"};

/* ---------- ceux qui dirigent un service : un médecin et un cadre. [nom, phrase, effet sur la fatigue visée, effet sur la durée des séjours] */
export const TRAITS_CHEF={
organise:[["Organisé","Organisée"],"Range ses soucis par ordre alphabétique.",-2,.99],
doux:[["Bienveillant","Bienveillante"],"S'excuse auprès des portes.",-3,1.005],
tyran:[["Autoritaire","Autoritaire"],"Son ombre arrive avant tout le monde, et prend des notes.",4,.975],
soigneux:[["Méticuleux","Méticuleuse"],"Compte les compresses deux fois, puis demande qui les a comptées.",1,1],
drole:[["Drôle","Drôle"],"Raconte la même blague depuis 2011. Elle s'améliore.",-2,1.005],
econome:[["Économe","Économe"],"Garde les stylos dans un tiroir fermé à clé.",1,.99],
bavard:[["Bavard","Bavarde"],"Annonce les départs avant les intéressés.",0,1.01],
ambitieux:[["Ambitieux","Ambitieuse"],"A déjà choisi la couleur des murs de votre bureau.",2,.98],
fidele:[["Fidèle","Fidèle"],"Vous êtes son neuvième directeur. Les huit autres étaient très bien aussi.",-2,1],
superst:[["Superstitieux","Superstitieuse"],"Interdit de dire que la garde est calme.",0,1]};
/* les caractères qui se supportent mal, et ceux qui se complètent */
export const HEURTS=[["tyran","doux"],["tyran","drole"],["organise","bavard"],["econome","soigneux"],["ambitieux","fidele"],["tyran","ambitieux"]],ACCORDS=[["organise","soigneux"],["doux","drole"],["fidele","doux"],["ambitieux","organise"],["bavard","drole"],["superst","fidele"]];
export const PRENOMS={f:"Lucie Aïcha Nolwenn Chantal Mei Soizic Fatima Brigitte Rozenn Delphine Awa Monique Solène Karine Linh Josette Yasmina Gaëlle Mariama Katell Nora Sandrine".split(" "),h:"Karim Loïc Bertrand Mamadou Erwan Didier Kenji Tristan Abdel Yannick Gildas Franck Ousmane Ronan Christophe Idriss Alban Serge Farid Corentin Luc Diego".split(" ")};
export const NOMS="Morvan,Le Bris,Benali,Cariou,Nguyen,Le Guen,Traoré,Pichon,Riou,Haddad,Lagadec,Moreau,Kerdoncuff,Diallo,Tanguy,Costa,Le Roux,Bouvier,Cloarec,Amrani,Jaouen,Petit,Da Silva,Guillou,Sow,Queffelec,Lopez,Hamon,Rault,Belkacem,Roussel,Mercier,Konaté,Bozec,Lemoine,Garcia,Prigent,Tan,Fournier,Salaün,Cissé,Blanchard".split(",");

/* ---------- les grands dossiers : une réforme à la fois, présentée aux instances.
   av : la position de départ de chacun, en points. f : l'effet durable. cc : ce que l'on peut concéder, et à qui */
export const DOSSIERS={
unique:{t:"Un seul dossier pour chaque patient",x:"Quatre logiciels et un classeur deviennent un seul écran. Séjours plus courts de 4 %.",c:900,an:90,ef:[["los",.96]],av:{nadia:-5,patrice:-14,francoise:12,thomas:-20,roche:4,vauquelin:18,odile:14,victor:-4,castaing:16,maire:4},cp:{modernes:16,anciens:-16},cc:["Former chacun sur son temps de travail",60,{nadia:14,patrice:16,francoise:10,odile:6}],r:"Le premier jour, tout le monde a perdu son mot de passe. Le trentième, plus personne ne cherche un dossier."},
poles:{t:"Confier un budget à chaque pôle",x:"Les chefs de pôle décident de leurs achats et de leurs remplacements. Dépenses médicales en baisse de 3 %, médecins plus confiants.",c:60,an:40,ef:[["cv",.97],["med",5]],av:{nadia:-8,patrice:-8,francoise:6,thomas:-22,roche:20,vauquelin:16,odile:-10,victor:-16,castaing:10,maire:0},cp:{modernes:8,comptes:-6},cc:["Un cadre associé à chaque signature",50,{odile:20,nadia:8,francoise:8}],r:"Le premier achat décidé par un pôle est une machine à café. Le deuxième est utile."},
creche:{t:"Une crèche aux horaires de l'hôpital",x:"Ouverte de 6 h à 22 h. Un huitième de candidats en plus, des soignants qui restent.",c:700,an:210,ef:[["rec",1.125],["soi",3]],av:{nadia:18,patrice:14,francoise:20,thomas:8,roche:8,vauquelin:2,odile:18,victor:-24,castaing:-6,maire:18},cp:{heures:12,comptes:-14},cc:["Vingt places vendues à la ville",-80,{victor:16,castaing:10,maire:8}],r:"Trois internes ont demandé si l'on acceptait les adultes pour la sieste."},
visites:{t:"Des visites à toute heure",x:"Les familles entrent quand elles veulent. Usagers plus confiants, équipes plus sollicitées.",c:40,an:60,ef:[["usa",7],["fat",3]],av:{nadia:-12,patrice:-16,francoise:-4,thomas:-6,roche:-4,vauquelin:-12,odile:-6,victor:2,castaing:8,maire:22},cp:{anciens:-12,modernes:8},cc:["Une pause pour les équipes de 13 h à 14 h",30,{nadia:14,patrice:14,odile:12,francoise:10,vauquelin:6}],r:"Une famille de quatorze personnes tient dans une chambre de neuf mètres carrés. Elle a apporté le dessert."},
parking:{t:"Un parking payant pour tous",x:"Trois cent quarante agents, cent quatre-vingt-dix places. Recette de 260 000 € par an.",c:120,an:-260,ef:[["soi",-4],["usa",-2]],av:{nadia:-26,patrice:-26,francoise:-14,thomas:-30,roche:-10,vauquelin:-8,odile:-14,victor:24,castaing:14,maire:-10},cp:{heures:-14,comptes:16},cc:["Gratuit pour les agents de nuit",70,{nadia:18,patrice:16,francoise:20,odile:14,thomas:6}],r:"La barrière s'est ouverte pour tout le monde pendant deux jours. Personne n'a signalé la panne."},
gardes:{t:"Des gardes partagées avec la clinique",x:"Un seul médecin d'astreinte pour deux maisons. Recrutement médical plus facile, fatigue en baisse.",c:80,an:-60,ef:[["recM",1.2],["fat",-2],["med",-3]],av:{nadia:-8,patrice:-10,francoise:4,thomas:-20,roche:-18,vauquelin:20,odile:8,victor:14,castaing:18,maire:-4,kergoat:18},cp:{comptes:8,anciens:-8},cc:["Une présidence tournante entre les deux équipes",20,{roche:22,thomas:4,maire:6}],r:"La première nuit commune s'est bien passée. Chacun attribue ce succès à l'autre, par prudence."},
sieste:{t:"Le droit à vingt minutes de repos la nuit",x:"Une salle, deux fauteuils, un minuteur. Moins de fatigue et moins d'erreurs avant l'aube.",c:90,an:80,ef:[["fat",-4],["ei",.95]],av:{nadia:20,patrice:8,francoise:18,thomas:12,roche:6,vauquelin:14,odile:16,victor:-18,castaing:-4,maire:-10},cp:{heures:10,comptes:-10,anciens:-4},cc:["Un bilan chiffré au bout de six mois",10,{victor:18,castaing:14,maire:12}],r:"Le premier rapport d'évaluation a été rendu en retard. Son auteur dormait."}};

/* ce que chacun peut faire pour vous, une fois par an, si la relation dépasse 60 */
export const SERVICES={
nadia:["Calmer l'assemblée générale","La tension baisse de 25 points."],patrice:["Signer sans le dire","La tension baisse de 15 points, et la CGR l'apprend."],francoise:["Rédiger un relevé de conclusions","La tension baisse de 18 points."],thomas:["Rester assis pendant la réunion","La tension baisse de 12 points. Ses adhérents demandent s'il va bien."],
roche:["Prêter deux médecins","Deux médecins rejoignent les postes vides."],vauquelin:["Opérer le samedi pendant six semaines","Les séjours de chirurgie raccourcissent."],odile:["Rappeler quatre anciennes","Quatre soignantes reviennent travailler."],victor:["Retrouver une ligne oubliée","300 000 € en caisse, venus d'un compte de 2009."],
castaing:["Une aide de l'agence","500 000 € de crédits non reconductibles."],maire:["Défendre l'hôpital au marché","Les usagers vous font davantage confiance pendant un an."],kergoat:["Prendre une partie de l'aval","Séjours plus courts de 6 % pendant deux mois."],solene:["Publier votre version","Confiance des usagers +6."]};

/* tant que l'hôpital n'a pas de bloc, sa future cheffe attend */
const SANSBLOC={m:"chirurgienne, sans bloc à diriger",veut:"Un bloc opératoire. À défaut, une date.",dit:["J'ai choisi la couleur des murs. Il reste à construire les murs.","Je dirige une équipe de zéro personne. Elle est très disciplinée."]};
export const qui=(E,k)=>k=="vauquelin"&&!E.bats.some(b=>b.k=="bloc"&&b.ok)?{...GENS[k],...SANSBLOC}:GENS[k];

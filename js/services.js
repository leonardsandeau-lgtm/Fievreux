/* Quatre services de plus : courte durée (UHCD), psychiatrie, pédiatrie, soins palliatifs.
   Leurs malades viennent en plus des autres, dès que l'hôpital peut bâtir le service. Tant qu'il manque, une partie d'entre eux vient quand même, et attend.
   Sources : Société française de médecine d'urgence, guide UHCD 2024 (moins de vingt-quatre heures, trois à cinq lits pour 10 000 passages, aucun hébergement) ;
   DREES, Études et résultats n° 1372 (un patient sur dix environ passe par l'UHCD) ; CSP, art. L. 3222-5-1 (isolement et contention) ;
   Charte européenne de l'enfant hospitalisé, principes 2 et 6 ; instruction interministérielle DGOS/R4/DGS/DGCS/2023/76 du 21 juin 2023 (filières de soins palliatifs).
   Nombre de malades, durées, recettes et effets : réglages du jeu.
   Règle d'écriture : les plaisanteries portent sur l'organisation, jamais sur les malades, les défunts ou les proches. */
import { PAT } from "./donnees.js";
import * as M from "./moteur.js";
import { existe } from "./propos.js";
export const NEUFS = ["uhcd", "psy", "ped", "pal"];
const actif = (E, k) => E.bats.some((b) => b.k == k && M.actif(E, b) && !b.som && M.places(E, b) > 0);
export function modifs(E) {
  const m = [];
  if (actif(E, "psy")) m.push({ cle: "usa", v: 1 }, { cle: "fat", v: -0.5 });
  if (actif(E, "ped")) m.push({ cle: "usa", v: 1.5 });
  if (actif(E, "pal")) m.push({ cle: "usa", v: 1.5 }, { cle: "soi", v: 1.5 });
  return m;
}
/* chaque jour : combien de malades de plus, pour chaque service */
export function passe(E, apprends) {
  const P = M.permis(E);
  E.nv = {};
  for (const k in PAT) {
    const z = PAT[k].nv;
    if (z && P.has(z.s)) E.nv[k] = M.venues(E, k, actif(E, z.s));
  }
  for (const k in PAT) if (PAT[k].prog && E.liste[k] == null) E.liste[k] = 0;
  for (const k of NEUFS) if (actif(E, k)) apprends(E, k == "pal" ? "palli" : k);
}
export const SAVOIR = {
  uhcd: [
    "La courte durée",
    "L'unité d'hospitalisation de courte durée garde un malade moins de vingt-quatre heures, pour surveiller ou pour trancher un diagnostic. Le guide des urgentistes compte trois à cinq lits pour 10 000 passages, et rappelle qu'elle ne sert pas à attendre une place ailleurs. En 2023, 13 % des patients y restaient plus d'un jour.",
    "Société française de médecine d'urgence, guide UHCD 2024 ; DREES, Études et résultats n° 1372",
  ],
  psy: [
    "L'isolement, en dernier recours",
    "Isoler un malade se décide pour douze heures au plus, renouvelables, et pour quarante-huit heures en tout. La contention se décide pour six heures, vingt-quatre en tout. Au-delà, le juge est informé et peut lever la mesure.",
    "Code de la santé publique, art. L. 3222-5-1 ; MACSF",
  ],
  ped: [
    "Un enfant à l'hôpital",
    "La charte de l'enfant hospitalisé demande que ses parents puissent rester près de lui jour et nuit, et qu'il ne soit pas admis dans un service pour adultes. Les moins de 18 ans font 19 % des passages dans les urgences générales en 2024.",
    "Charte européenne de l'enfant hospitalisé, principes 2 et 6 ; DREES, Les établissements de santé, 2026",
  ],
  palli: [
    "Trois façons d'accompagner",
    "Une équipe mobile conseille les services. Des lits identifiés accueillent dans un service ordinaire. Une unité de soins palliatifs reçoit les situations les plus difficiles. On peut en ressortir : l'accompagnement commence bien avant les derniers jours.",
    "DREES, Statistique annuelle des établissements ; instruction interministérielle du 21 juin 2023",
  ],
};

/* ---------- les histoires de ces services : même forme que js/grandemaison.js */
const S = (k, o) => ({ si: (E) => existe(E, k), ...o });
export const HISTOIRES = {
  u_provisoire: S("uhcd", {
    n: "Un lit provisoire depuis dix-neuf jours",
    f: ["#e8b28c", "court", "#3a2418", "#fff", "#c22d25", "stetho"],
    s: "chambre",
    o: "horloge",
    t: "Un patient de l'UHCD attend un lit en ville depuis dix-neuf jours. L'unité garde les malades un jour au plus. Le logiciel lui compte dix-neuf admissions et lui souhaite chaque matin la bienvenue.",
    l: "Une unité de courte durée surveille, elle n'héberge pas. Chaque lit occupé trop longtemps retient un malade dans un box.",
    c: [
      [
        "Appeler vous-même les établissements de la région",
        1,
        "P+4 E+3",
        "Une place se libère au onzième appel. Le logiciel a envoyé une enquête sur les dix-neuf séjours.",
      ],
      ["Payer une place en ville pendant un mois", 0, "K-5 P+3", "Il part à midi. Le lit resservait à treize heures."],
      ["Attendre", 0, "P-4 E-2", "Au vingt-troisième jour, il connaissait les codes de toutes les portes."],
    ],
  }),
  u_porte: S("uhcd", {
    n: "La porte change de nom",
    f: ["#f0c9a8", "carre", "#9b9b95", "#6a3f9c", "#fff", "lunettes"],
    s: "reunion",
    o: "cadre",
    t: "Trois services réclament les lits de l'UHCD. Chacun propose un nouveau nom : « sas », « tampon », « aval d'amont ». Un plan des locaux circule déjà avec les trois.",
    c: [
      [
        "Garder le nom et la règle : un jour, pas plus",
        0,
        "R+4 J+2 E+2",
        "La règle est affichée au-dessus de la porte. Quelqu'un a ajouté : « même pour les chefs ».",
      ],
      ["Prêter deux lits au plus insistant", 0, "R+3 E-3 P-2", "Il les a repeints dans l'heure."],
      ["Faire voter", 1, "E+4 us+1", "« Aval d'amont » a obtenu une voix. Personne ne s'est dénoncé."],
    ],
  }),
  u_surveiller: S("uhcd", {
    n: "Surveiller, mais quoi ?",
    f: ["#8a5a3c", "ras", "#1e1512", "#fff", "#4fae88", "stetho"],
    s: "postes",
    o: "ordi",
    t: "Un malade se sent bien. Les examens sont bons. L'interne le garde quand même : « Quelque chose me gêne. » Le service des recettes demande sous quel code ranger une gêne.",
    l: "Un diagnostic incertain est justement l'une des raisons d'être de la courte durée.",
    c: [
      [
        "Soutenir l'interne",
        0,
        "R+5 P+4 V-1",
        "À quatre heures du matin, la gêne avait un nom, et un traitement. Le code a suivi.",
      ],
      ["Demander un second avis", 1, "R+2 P+3", "Le senior a été gêné aussi. Ils ont eu raison tous les deux."],
      ["Libérer le lit", 0, "P-6 R-4", "Il est revenu le soir même, par l'autre porte, en ambulance."],
    ],
  }),
  u_nuit: S("uhcd", {
    n: "Quatre réveils par nuit",
    f: ["#f0c9a8", "queue", "#b5651d", "#8fd0c4", "#fff", "montre"],
    s: "chambre",
    o: "zzz",
    t: "Une patiente a compté : une prise de tension, un repas oublié, une question sur ses allergies, puis la même question par quelqu'un d'autre. Elle demande si elle peut rentrer chez elle pour dormir.",
    c: [
      [
        "Regrouper les passages de nuit",
        1,
        "note+6 E+2 P+2",
        "Un seul passage, une seule lampe. Le service a découvert le silence.",
      ],
      ["Lui offrir des bouchons d'oreilles", 0, "K-1 note+2", "Elle n'a pas entendu la question sur les allergies."],
      ["Rappeler le protocole", 0, "note-4 J+2", "Le protocole a été lu à voix haute, à trois heures."],
    ],
  }),
  y_cle: S("psy", {
    n: "Une porte, trois avis",
    f: ["#c98d63", "chignon", "#1e1512", "#3f7f8c", "#fff", "badge"],
    s: "couloir",
    o: "fleche",
    t: "L'équipe de psychiatrie veut laisser la porte du service ouverte. L'assureur veut un sas. Le service technique propose une porte ouverte avec une alarme qui sonne quand elle est ouverte.",
    l: "La plupart des patients sont en soins libres : ils peuvent aller et venir.",
    c: [
      [
        "Ouvrir, avec une personne à l'accueil",
        0,
        "K-6 E+6 note+5",
        "On sort, on revient, on dit bonjour. L'accueil est devenu l'endroit le plus calme de l'hôpital.",
      ],
      ["Ouvrir le matin", 1, "E+3 note+3", "À midi, personne ne trouve la clé. La porte reste ouverte."],
      ["Installer le sas", 0, "K-4 E-5 J+2", "L'alarme sonne quand on entre, quand on sort, et le mardi."],
    ],
  }),
  y_isole: S("psy", {
    n: "La chambre d'isolement sert trop",
    f: ["#f0c9a8", "court", "#d2d1cc", "#fff", "#5a5fb0", "lunettes"],
    s: "reunion",
    o: "papier",
    t: "La psychiatre a relu le registre : l'isolement est deux fois plus fréquent les nuits où l'équipe est à deux. Elle demande un salon calme et une personne de plus le soir.",
    l: "L'isolement est une mesure de dernier recours, décidée par un psychiatre pour douze heures au plus, sous le contrôle du juge.",
    c: [
      [
        "Financer le salon et le poste du soir",
        0,
        "K-20 z.k+1 P+7 E+6 J+4",
        "Un fauteuil, une lampe, quelqu'un à qui parler. En trois mois, le registre a maigri de moitié.",
      ],
      [
        "Former les équipes à désamorcer une crise",
        1,
        "K-5 P+4 E+3",
        "L'infirmier qui parlait le moins fort est devenu formateur.",
      ],
      [
        "Refaire la formule du registre",
        0,
        "J+2 P-5 E-4",
        "Le registre est très clair. Il dit toujours la même chose.",
      ],
    ],
  }),
  y_brancard: S("psy", {
    n: "Quarante heures dans un box",
    f: ["#e8b28c", "long", "#3a2418", "#7fb2d9", "#fff", "tel"],
    s: "attente",
    o: "brancard",
    t: "Une jeune femme en crise attend depuis quarante heures aux urgences, lumière allumée. Tout le monde a été gentil avec elle. Personne n'a eu le temps de l'écouter.",
    c: [
      [
        "Installer une équipe de psychiatrie aux urgences",
        0,
        "K-12 z.k+1 P+6 note+6 O+2",
        "Le premier jour, l'infirmier a tiré une chaise. L'attente a commencé à servir à quelque chose.",
      ],
      [
        "Aménager une pièce sans néon",
        0,
        "K-6 P+3 note+4",
        "Une porte, une lampe, une fenêtre. Trois services ont demandé la même.",
      ],
      ["Demander aux équipes de repasser plus souvent", 0, "E-3 P+1", "Elles repassent. Elles s'excusent."],
    ],
  }),
  y_foot: S("psy", {
    n: "Match retour au jardin",
    f: ["#8a5a3c", "afro", "#1e1512", "#197754", "#fff", "badge"],
    s: "pelouse",
    o: "foule",
    t: "Patients et soignants de psychiatrie organisent un tournoi de football. La direction des achats a commandé vingt-deux dossards « visiteur ». Les deux équipes en portent.",
    c: [
      ["Jouer, vous aussi", 1, "E+6 note+5 D+4", "Vous étiez au but. Le score restera entre nous."],
      ["Commander de vrais maillots", 0, "K-2 E+4 note+3", "Ils sont arrivés au printemps suivant, en taille 12 ans."],
      ["Demander une évaluation des risques", 0, "J+2 E-4 note-2", "Le risque principal était l'ennui."],
    ],
  }),
  e_clown: S("ped", {
    n: "Le clown n'a pas de badge",
    f: ["#f0c9a8", "court", "#c22d25", "#f0b91e", "#fff", ""],
    s: "hall",
    o: "bulle",
    t: "Le clown de la pédiatrie est retenu à l'accueil. Son badge le classe « prestataire technique, chauffage ». Il a trois ballons, et les enfants l'attendent depuis une heure.",
    c: [
      ["Lui ouvrir vous-même", 1, "note+6 E+4 D+2", "Il vous a remercié d'un nez rouge. Vous l'avez gardé en réunion."],
      [
        "Refaire son badge",
        0,
        "J+2 note+3",
        "« Prestataire technique, rire ». C'est le seul badge que l'on photographie.",
      ],
      [
        "Le faire passer par le chauffage",
        0,
        "note+4 J-2",
        "Il est entré par la chaufferie. Les enfants ont trouvé cela normal.",
      ],
    ],
  }),
  e_parents: S("ped", {
    n: "Où dorment les parents ?",
    f: ["#c98d63", "tresses", "#1e1512", "#6a3f9c", "#fff", "sac"],
    s: "chambre",
    o: "fauteuil",
    t: "Des parents dorment sur des chaises près de leurs enfants. Il existe des lits d'appoint, rangés dans un local fermé dont la clé est dans un autre local fermé.",
    l: "La charte de l'enfant hospitalisé prévoit que ses parents restent près de lui jour et nuit, sans supplément à payer.",
    c: [
      [
        "Un vrai couchage par chambre",
        0,
        "K-10 note+8 P+3 D+3",
        "La première nuit, on a entendu ronfler dans six chambres. Les enfants dormaient.",
      ],
      ["Forcer les deux locaux", 0, "note+5 E+3 J-1", "Le premier local contenait la clé du second. Et un sapin."],
      ["Limiter les nuits à un parent sur deux", 0, "note-7 D-5", "Personne n'a su dire lequel."],
    ],
  }),
  e_doudou: S("ped", {
    n: "Un doudou à la blanchisserie",
    f: ["#f0c9a8", "chignon", "#e0a020", "#8fd0c4", "#fff", "montre"],
    s: "livraison",
    o: "sac",
    t: "Un lapin en tissu est parti avec les draps. Son propriétaire a quatre ans et ne dormira pas sans lui. La blanchisserie traite deux tonnes de linge par jour.",
    c: [
      [
        "Arrêter la chaîne et chercher",
        0,
        "K-4 note+8 E+4 D+3",
        "On l'a retrouvé dans une taie, propre pour la première fois. L'enfant a demandé qui c'était.",
      ],
      [
        "Envoyer un message à toutes les équipes",
        1,
        "note+5 E+3",
        "Le lapin est passé par quatre services avant de revenir. Il a un dossier.",
      ],
      ["En acheter un autre", 0, "K-1 note-3", "L'enfant a regardé le lapin neuf, puis vous, puis le lapin."],
    ],
  }),
  e_hiver: S("ped", {
    n: "L'hiver des tout-petits",
    f: ["#e8b28c", "carre", "#6b3f22", "#1f8a99", "#fff", "stetho"],
    s: "soins",
    o: "goutte",
    t: "Les nourrissons qui respirent mal arrivent tous la même semaine. La cheffe de pédiatrie a accroché un graphique : même date, même courbe, depuis onze ans. Chaque année, on lui répond que c'est exceptionnel.",
    c: [
      [
        "Prévoir des renforts chaque hiver",
        0,
        "K-12 E+6 P+5",
        "Le pic est arrivé le jour écrit sur le graphique. Elle ne s'est pas vantée. Elle l'a entouré.",
      ],
      ["Transformer deux bureaux en chambres", 0, "K-5 P+3 us+1", "L'un des bureaux était le vôtre."],
      ["Répondre que c'est exceptionnel", 0, "E-6 R-3 P-3", "Elle a ajouté un point à la courbe."],
    ],
  }),
  a_fenetre: S("pal", {
    n: "La chambre qui donne sur la mer",
    f: ["#f0c9a8", "queue", "#9b9b95", "#8fd0c4", "#fff", "montre"],
    s: "chambre",
    o: "vitre",
    t: "Un ancien marin est entré en soins palliatifs. Il voudrait voir le port. Les deux chambres qui donnent sur l'eau servent à ranger des archives.",
    c: [
      [
        "Descendre les archives, tout de suite",
        1,
        "note+8 E+6 D+3",
        "Il a nommé chaque bateau, avec son année. L'équipe a tenu une liste, à côté du lit.",
      ],
      [
        "Pousser son lit dehors, l'après-midi",
        0,
        "note+6 E+4 us+1",
        "Quatre personnes, un drap de plus, une heure de soleil. Il a donné la météo du lendemain.",
      ],
      ["Garder le plan des chambres", 0, "note-6 E-5", "L'équipe a accroché une photo du port. Il a dit merci."],
    ],
  }),
  a_repas: S("pal", {
    n: "Un repas hors du menu",
    f: ["#c98d63", "court", "#1e1512", "#fff", "#7d8f5a", "badge"],
    s: "chambre",
    o: "assiette",
    t: "En soins palliatifs, une patiente aimerait des crêpes. La cuisine demande une fiche technique, un code et sept jours. L'aide-soignante a une poêle dans sa voiture.",
    c: [
      [
        "Donner une petite cuisine au service",
        0,
        "K-7 note+6 E+6",
        "Le dimanche, cela sent bon jusqu'à l'ascenseur. Les proches y prennent le café.",
      ],
      ["Laisser faire l'aide-soignante", 0, "note+6 E+4 J-2", "Elle en a fait dix-huit. Il n'en est pas resté."],
      ["Remplir la fiche", 0, "J+2 E-4 note-3", "La fiche a été validée. L'équipe n'a pas attendu."],
    ],
  }),
  a_equipe: S("pal", {
    n: "Une heure par semaine",
    f: ["#8a5a3c", "chignon", "#1e1512", "#7d8f5a", "#fff", "lunettes"],
    s: "reunion",
    o: "horloge",
    t: "L'équipe des soins palliatifs demande une heure chaque semaine pour parler entre soignants, avec un psychologue. Le logiciel des plannings refuse : cette heure ne correspond à aucun acte.",
    c: [
      [
        "L'inscrire au planning, sous son vrai nom",
        0,
        "K-5 E+8 us-3",
        "Le logiciel demandait un motif. Il est écrit : « continuer ».",
      ],
      [
        "La placer pendant la pause",
        0,
        "E-3 us+1",
        "Ils sont venus avec leur plateau. Une heure, c'était vingt minutes.",
      ],
      ["Proposer un livret sur le stress", 0, "E-6 us+2", "Le livret conseille d'en parler."],
    ],
  }),
  a_tot: S("pal", {
    n: "Appelés trop tard",
    f: ["#f0c9a8", "court", "#d2d1cc", "#fff", "#7d8f5a", "stetho"],
    s: "couloir",
    o: "tel",
    t: "La médecin des soins palliatifs est appelée deux jours avant la fin, presque toujours. Elle voudrait rencontrer les malades des semaines plus tôt. Certains services répondent : « Nous n'en sommes pas là. »",
    l: "Les soins palliatifs peuvent commencer tôt, en même temps que les traitements.",
    c: [
      [
        "L'inviter à chaque réunion de service",
        1,
        "P+5 R+3 note+5",
        "Au deuxième mois, c'est un chirurgien qui l'a appelée. Il voulait un conseil pour une douleur.",
      ],
      [
        "Écrire une règle d'appel, avec les médecins",
        1,
        "P+4 J+3 R+1",
        "La règle tient sur une carte de poche. Elle commence par : « Demandez-lui ce qu'il souhaite. »",
      ],
      ["Laisser chacun juger", 0, "P-4 note-4", "Le téléphone sonne toujours, le vendredi soir."],
    ],
  }),
};

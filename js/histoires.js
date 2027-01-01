/* Les petites histoires : huit agents, vingt-cinq patients, douze surprises, huit demandes des courants.
   Reprises du premier « Année 1 ». Ton : satire assumée, situations plausibles. Aucune personne réelle.
   Une réponse : [texte, demi-journées, effets, suite, histoire suivante, mois d'attente, ce qu'est devenue la personne]. */
/* vie.js se charge toujours en premier : ce module et politique.js en dépendent */
import { EVFILMS } from "./films.js";
import { RETOURS } from "./retours.js";
import { MAISON } from "./grandemaison.js";
import { HISTOIRES } from "./services.js";
import * as M from "./moteur.js";
import { SERV } from "./donnees.js";
import { effet, conf } from "./socle.js";
import { pol, bouge, courant, journal } from "./politique.js";
import { GENS, CAMPS } from "./gens.js";

/* [nom, métier, service, visage] */
export const AGENTS = {
  gwen: [
    "Gwenola Bizien",
    "aide-soignante de nuit",
    "ger",
    ["#f0c9a8", "chignon", "#d2d1cc", "#fff", "#c2409a", "montre"],
  ],
  dylan: ["Dylan Perrot", "aide-soignant débutant", "ger", ["#e8b28c", "court", "#e0a020", "#fff", "#4fae88", "badge"]],
  fabrice: [
    "Fabrice Lamouche",
    "infirmier des urgences",
    "urg",
    ["#f0c9a8", "barbe", "#3a2418", "#7fb2d9", "#fff", "stetho"],
  ],
  gaspard: ["Gaspard Lenormand", "interne", "urg", ["#c98d63", "afro", "#1e1512", "#fff", "#23479a", "stetho"]],
  hortense: [
    "Hortense Vauquelin",
    "anesthésiste",
    "blo",
    ["#8a5a3c", "long", "#1e1512", "#197754", "#4fae88", "lunettes"],
  ],
  moussa: ["Moussa Diarra", "infirmier de médecine", "med", ["#8a5a3c", "ras", "#1e1512", "#fff", "#c22d25", "badge"]],
  yvette: ["Yvette Corlay", "standardiste", "med", ["#f0c9a8", "carre", "#c22d25", "#6a3f9c", "#fff", "lunettes"]],
  edmond: [
    "Edmond Kervella",
    "agent de la chambre mortuaire",
    "med",
    ["#f0c9a8", "ras", "#9b9b95", "#44443f", "#fff", "papier"],
  ],
};

export const RECITS = {
  gwen1: {
    q: "gwen",
    u: "ger",
    t: "Gwenola ne se trompe jamais. Quand elle ouvre la fenêtre d'une chambre, on prévient la famille dans la journée. Hier, elle a ouvert celle de Victor Salins.",
    c: [
      [
        "Suivre ses avis pour prévenir les familles",
        1,
        "P+4 D+2",
        "Les familles arrivent à temps. Personne n'ose écrire dans le dossier comment on savait.",
        "gwen3",
        2,
      ],
      [
        "Lui demander d'arrêter avec les fenêtres",
        0,
        "E-1 V+2",
        "Elle a refermé. Victor Salins a quand même fait son testament.",
        "gwen2",
        2,
      ],
      [
        "Fermer toutes les fenêtres à clé",
        0,
        "K-4 J+1 E-2",
        "On étouffe. La mort, elle, passe par la porte.",
        "gwen2",
        2,
      ],
    ],
  },
  gwen2: {
    q: "gwen",
    u: "ger",
    t: "Plus que 214 nuits avant la retraite. Gwenola les tricote. L'écharpe fait le tour du service, et elle retient déjà un résident.",
    c: [
      [
        "La nommer tutrice des nuits",
        1,
        "E+4 us-3",
        "Elle forme trois jeunes. Première leçon : se taire. Deuxième leçon : s'asseoir.",
        "gwen4",
        3,
      ],
      [
        "Lui demander de rester un an de plus",
        0,
        "K-5 E-3 o+1",
        "Elle accepte. Elle défait un mètre d'écharpe devant vous, sans vous quitter des yeux.",
        "gwen5",
        3,
      ],
      ["Confisquer l'écharpe", 0, "J+2 E-4 D-1", "L'écharpe est au coffre. Le résident est à la gare.", "gwen5", 3],
    ],
  },
  gwen3: {
    q: "gwen",
    u: "ger",
    t: "Une famille veut offrir une voiture à Gwenola. Elle a tenu la main du père toute la nuit. Elle n'a pas le permis.",
    c: [
      [
        "Refuser la voiture, afficher la lettre",
        0,
        "J+2 E+3 D+1",
        "La lettre est dans le couloir. Trois agents l'ont prise en photo. Un quatrième a corrigé les fautes.",
        "gwen4",
        3,
      ],
      [
        "Proposer plutôt un don au service",
        1,
        "K+9 P+1 E+2",
        "Le service a un fauteuil neuf. Gwenola y dort de 4 h 10 à 4 h 25.",
        "gwen4",
        3,
      ],
    ],
  },
  gwen4: {
    q: "gwen",
    u: "ger",
    t: "Dernière nuit de Gwenola. Elle fait le tour des chambres et ouvre toutes les fenêtres, une par une. Plus personne ne dort.",
    c: [
      [
        "Faire le tour avec elle",
        1,
        "E+5 P+2 us-3",
        "Au matin, tout le monde est vivant. « C'était pour aérer », dit-elle.",
        null,
        0,
        "À la retraite. Elle envoie une carte par mois, avec un prénom et une date. On vérifie.",
      ],
      [
        "Organiser un pot surprise",
        0,
        "K-2 E+4",
        "Elle avait prévu la surprise. Elle avait aussi prévu le nombre de parts.",
        null,
        0,
        "À la retraite. Elle avait prévu la date.",
      ],
    ],
  },
  gwen5: {
    q: "gwen",
    u: "ger",
    t: "Gwenola s'est endormie debout contre un chariot. Le chariot a roulé. On l'a retrouvée devant la radiologie, toujours debout. Le manipulateur a cru à un rendez-vous.",
    c: [
      [
        "La renvoyer chez elle, payée",
        0,
        "K-4 E+3 D+2",
        "Elle a dormi dix-neuf heures. Sa voisine avait prévenu les pompiers.",
        null,
        0,
        "En repos, enfin. Son écharpe garde la porte de la radiologie.",
      ],
      [
        "Acheter des freins pour les chariots",
        0,
        "K-3 E-4 o-1",
        "Elle a démissionné. Les freins sont excellents.",
        null,
        0,
        "Partie. Les freins, eux, sont restés.",
      ],
    ],
  },
  dylan1: {
    q: "dylan",
    u: "ger",
    t: "Premier jour de Dylan. Il a lavé les dentiers du service. Tous. Ensemble. Dans le même bac.",
    c: [
      [
        "Organiser une séance d'essayage",
        1,
        "P+1 E+3",
        "Quatre heures d'essayage. Deux résidents ont préféré garder celui du voisin.",
        "dylan2",
        2,
      ],
      [
        "Racheter dix-huit dentiers",
        0,
        "K-11 P+1",
        "Dix-huit dentiers neufs. Les anciens sont dans un tiroir. Ils sourient.",
        "dylan2",
        2,
      ],
      [
        "Lui retirer la clé de la salle de bains",
        0,
        "E-2",
        "Il a trouvé celle de la réserve. Il range par couleur.",
        "dylan3",
        2,
      ],
    ],
  },
  dylan2: {
    q: "dylan",
    u: "ger",
    t: "Dylan filme les résidents pour remonter le moral des familles. Rose, 99 ans, a deux mille abonnés. Elle demande un agent.",
    c: [
      [
        "Encadrer le compte, avec accord écrit",
        1,
        "J+2 D+2 K+8",
        "Une marque de soupe paie un minibus. Rose exige une loge.",
        "dylan4",
        3,
      ],
      ["Tout supprimer", 0, "J+2 E-3 D-2", "Le compte est fermé. Rose a commencé une grève de la purée.", "dylan4", 3],
      ["Laisser faire", 0, "E+2 J-4", "Un résident a été reconnu par son créancier.", "dylan3", 2],
    ],
  },
  dylan3: {
    q: "dylan",
    u: "ger",
    t: "Dylan a trouvé qu'un résident dormait trop bien. Il lui a mis une étiquette. Edmond est monté le chercher. Le résident s'est réveillé dans l'ascenseur.",
    c: [
      [
        "Refaire toute la procédure",
        1,
        "J+3 P+3",
        "Désormais, on vérifie deux fois. Le résident a gardé l'étiquette, pour ses petits-enfants.",
        "dylan4",
        3,
      ],
      ["Offrir des chocolats au résident", 0, "K-1 J-4 P-1", "Il a demandé le remboursement du trajet.", "dylan4", 3],
    ],
  },
  dylan4: {
    q: "dylan",
    u: "ger",
    t: "Dylan veut devenir infirmier. Dans sa lettre, il cite « gestion de crise » en première compétence. Il précise : « les miennes ».",
    c: [
      [
        "Payer ses études",
        0,
        "K-12 E+4 D+2",
        "Il a eu 17 en hygiène. Le jury connaissait l'histoire du bac.",
        null,
        0,
        "À l'école d'infirmiers. Premier en hygiène, pour des raisons historiques.",
      ],
      [
        "Le garder encore un an",
        0,
        "E-1 P+1",
        "Il a compris. Pour se consoler, il a lavé les lunettes. Toutes ensemble.",
        null,
        0,
        "Toujours en gériatrie. Les lunettes sont dans un bac.",
      ],
    ],
  },
  fabrice1: {
    q: "fabrice",
    u: "urg",
    t: "Fabrice tient un tableau des objets retirés aux malades. La colonne « tombé dessus par hasard » est pleine depuis mardi.",
    c: [
      ["Effacer le tableau", 0, "J+2 E-3", "Il le connaissait par cœur.", "fabrice2", 2],
      [
        "Demander une version anonyme",
        0,
        "E+2",
        "La version anonyme fait douze pages, avec un index et des croquis.",
        "fabrice3",
        2,
      ],
      [
        "L'exposer aux portes ouvertes",
        0,
        "D+2 J-4 E+3",
        "Record de visiteurs. Un homme a reconnu son ampoule.",
        "fabrice3",
        2,
      ],
    ],
  },
  fabrice2: {
    q: "fabrice",
    u: "urg",
    t: "Fabrice a créé trois files : « mort dans l'heure », « mort dans la journée », « mal au doigt ». La pancarte est très lisible.",
    c: [
      [
        "Garder les files, changer la pancarte",
        1,
        "P+4 z.urg-2 J+1",
        "L'attente baisse d'une heure. Seuls les doigts se plaignent.",
        "fabrice4",
        3,
      ],
      ["Tout retirer", 0, "P-1 E-3", "La pancarte est partie. L'ordre aussi.", "fabrice5", 3],
    ],
  },
  fabrice3: {
    q: "fabrice",
    u: "urg",
    t: "Quatre ans sans vacances. Fabrice dit que la mer ressemble aux urgences : c'est plein, et ça rejette des gens.",
    c: [
      [
        "Le mettre en congé d'office",
        0,
        "E+3 us-4 K-3",
        "Il a tenu trois jours. Il a réanimé un serveur, puis l'addition.",
        "fabrice4",
        3,
      ],
      ["Ne pas insister", 0, "us+3 E-2", "Il a souri. L'équipe a appelé un médecin.", "fabrice5", 3],
    ],
  },
  fabrice4: {
    q: "fabrice",
    u: "urg",
    t: "Une malade a écrit à Fabrice pour le remercier. Il vous tend la lettre comme un résultat d'analyse : « C'est grave ? »",
    c: [
      [
        "Lui dire que c'est bénin",
        0,
        "E+4 D+1",
        "Il l'a rangée dans son casier, derrière une grille et deux cadenas.",
        null,
        0,
        "Toujours aux urgences. Il a reçu une lettre. Il nie.",
      ],
      [
        "La publier dans le journal interne",
        0,
        "D+3 E+1",
        "Il ne vous parle plus. Il a gardé onze exemplaires.",
        null,
        0,
        "Toujours aux urgences, vexé, avec onze exemplaires.",
      ],
    ],
  },
  fabrice5: {
    q: "fabrice",
    u: "urg",
    t: "La lettre de démission de Fabrice tient en une ligne : « Heure du départ : 7 h 02. » Il l'a remplie comme un certificat de décès.",
    c: [
      [
        "Lui proposer un poste de formateur",
        1,
        "E+3 P+2 O+2",
        "Son premier cours s'intitule « Respirer, une option ». Il est complet.",
        null,
        0,
        "Formateur. Ses élèves ont peur, et retiennent tout.",
      ],
      [
        "Signer",
        0,
        "o-1 E-3",
        "Il a laissé son tableau. La dernière ligne, c'est vous. Tombé dessus par hasard.",
        null,
        0,
        "Parti à 7 h 02. Vous êtes sur son tableau.",
      ],
    ],
  },
  gaspard1: {
    q: "gaspard",
    u: "urg",
    t: "Trentième heure de garde pour Gaspard, interne. Il vient d'ausculter le distributeur de boissons. Il l'a trouvé froid.",
    c: [
      [
        "L'envoyer dormir et le remplacer",
        0,
        "K-5 J+2 P+2",
        "Il a dormi quatorze heures. Le distributeur va mieux aussi.",
        "gaspard2",
        2,
      ],
      [
        "Lui offrir un café",
        0,
        "J-3 E-1",
        "Il a prescrit le café. Matin, midi et soir, pendant les repas.",
        "gaspard3",
        2,
      ],
    ],
  },
  gaspard2: {
    q: "gaspard",
    u: "urg",
    t: "Reposé, Gaspard a relu ses ordonnances du mois. Il en a corrigé neuf. Huit malades vont très bien.",
    c: [
      [
        "Déclarer les neuf erreurs",
        1,
        "J+4 P+2",
        "La neuvième malade allait bien aussi. Elle était partie danser. Personne n'avait demandé.",
        "gaspard4",
        3,
      ],
      ["Ne rien dire", 0, "J-5", "Il dort de nouveau très mal. Le distributeur l'a remarqué.", "gaspard3", 2],
    ],
  },
  gaspard3: {
    q: "gaspard",
    u: "urg",
    t: "Gaspard s'est endormi en pleine consultation. Le malade lui a posé sa veste sur les épaules, puis il a pris les deux appels suivants.",
    c: [
      [
        "Limiter les gardes à 24 heures",
        0,
        "z.k-1 J+4 us-3",
        "Le malade a laissé un avis : « Service calme. Je reviendrai. » Il est revenu.",
        "gaspard4",
        3,
      ],
      ["Installer un lit de camp", 0, "K-2 J-2 E+1", "Le lit est occupé depuis ce matin. Par un cadre.", "gaspard4", 3],
    ],
  },
  gaspard4: {
    q: "gaspard",
    u: "urg",
    t: "Fin de stage. Gaspard doit choisir où exercer. Il a fait deux colonnes. Dans les défauts d'ici, il a écrit « tout », puis il l'a barré.",
    c: [
      [
        "Lui proposer un poste, avec moins de nuits",
        1,
        "R+3 P+2 o+1",
        "Il reste. Il a demandé le bureau à côté du distributeur.",
        null,
        0,
        "Médecin aux urgences. Il dort parfois chez lui.",
      ],
      [
        "Lui souhaiter bonne chance",
        0,
        "R-2",
        "Il est dermatologue sur la Côte. Il envoie des photos de grains de beauté.",
        null,
        0,
        "Dermatologue au soleil. Rien d'urgent, jamais.",
      ],
    ],
  },
  hortense1: {
    q: "hortense",
    u: "blo",
    t: "Le docteur Vauquelin endort ses malades en leur lisant le règlement intérieur. Elle utilise deux fois moins de produit.",
    c: [
      ["Publier sa méthode", 1, "P+3 K+6 R+2", "Un congrès l'a invitée. Personne n'a entendu la fin.", "hortense2", 3],
      [
        "Lui rappeler le protocole",
        0,
        "J+2 R-3",
        "Elle vous l'a lu à voix haute. Vous vous êtes réveillé à 17 heures.",
        "hortense3",
        2,
      ],
    ],
  },
  hortense2: {
    q: "hortense",
    u: "blo",
    t: "La clinique lui offre le double. Elle a demandé un temps de réflexion. Au bloc. Au milieu d'une opération.",
    c: [
      [
        "Lui laisser un vendredi sur deux",
        0,
        "z.blo-2 R+5 E+1",
        "Elle reste. Le vendredi, elle élève des abeilles. Elles dorment.",
        "hortense4",
        3,
      ],
      [
        "Payer autant que la clinique",
        0,
        "z.k-2 R+3 D-3",
        "Elle reste. Le montant est affiché au vestiaire avant midi.",
        "hortense4",
        3,
      ],
      [
        "La laisser partir",
        0,
        "z.blo-7 R-3 o-1",
        "Elle est partie. Le malade en cours a demandé qui le réveillait.",
        null,
        0,
        "À la clinique. Tout le monde y dort très bien.",
      ],
    ],
  },
  hortense3: {
    q: "hortense",
    u: "blo",
    t: "Un malade s'est réveillé pendant son opération. Il a donné son avis au chirurgien. Le chirurgien l'a suivi.",
    c: [
      [
        "Tout déclarer, et changer la machine",
        1,
        "K-9 J+3 P+2",
        "Le malade a reçu des excuses et une proposition d'embauche.",
        "hortense4",
        3,
      ],
      [
        "Lui parler d'un rêve",
        0,
        "J-5 P-2",
        "Il chante la chanson qui passait à la radio. Son avocat fait les chœurs.",
        "hortense4",
        3,
      ],
    ],
  },
  hortense4: {
    q: "hortense",
    u: "blo",
    t: "Le docteur Vauquelin veut ouvrir une salle de sieste pour le personnel. Elle propose de l'animer. Avec le règlement intérieur.",
    c: [
      [
        "Ouvrir la salle",
        0,
        "K-8 E+5 us-4",
        "Douze minutes de sieste par jour. Un cadre y est depuis mercredi. On le tourne.",
        null,
        0,
        "Au bloc, et à la sieste de 13 heures. C'est complet.",
      ],
      [
        "Refuser",
        0,
        "R-3 E-2",
        "Elle comprend. Elle assistera désormais à toutes vos réunions.",
        null,
        0,
        "Au bloc, et dans toutes vos réunions.",
      ],
    ],
  },
  moussa1: {
    q: "moussa",
    u: "med",
    t: "Moussa dit oui à tout. Cette semaine, il a accepté onze remplacements, la trésorerie de l'amicale et un chien.",
    c: [
      [
        "Lui apprendre à dire non",
        1,
        "E+2 us-2",
        "Il s'entraîne. Il vous a dit non, puis s'est excusé pendant vingt minutes.",
        "moussa2",
        2,
      ],
      [
        "Lui confier un douzième remplacement",
        0,
        "us+2 E-2",
        "Il a dit oui. Il a aussi dit oui à son voisin, sans savoir pourquoi.",
        "moussa3",
        2,
      ],
    ],
  },
  moussa2: {
    q: "moussa",
    u: "med",
    t: "Moussa a dit non à un chirurgien. Le couloir a applaudi. Le chirurgien réclame une sanction, et un verre d'eau.",
    c: [
      ["Soutenir Moussa", 0, "E+5 D+3 R-4", "Le chirurgien a eu l'eau.", "moussa4", 3],
      [
        "Couper la poire en deux",
        0,
        "R+1 E-3",
        "Moussa garde la moitié de son non. Le chirurgien a la carafe.",
        "moussa4",
        3,
      ],
    ],
  },
  moussa3: {
    q: "moussa",
    u: "med",
    t: "Le chien vit maintenant au troisième étage. Il fait les visites avec Moussa. C'est le seul à les finir à l'heure.",
    c: [
      [
        "Créer un poste de chien visiteur",
        0,
        "K-3 P+3 E+3",
        "Badge, contrat, visite d'embauche. Le médecin du travail l'a déclaré apte, avec aménagement de poste.",
        "moussa4",
        3,
      ],
      [
        "Appliquer le règlement",
        0,
        "J+2 E-5",
        "Le chien est parti. Trois malades ont signé leur sortie pour le suivre.",
        "moussa4",
        3,
      ],
    ],
  },
  moussa4: {
    q: "moussa",
    u: "med",
    t: "Les agents veulent que Moussa les représente. Il a dit oui avant la fin de la question.",
    c: [
      [
        "L'encourager",
        0,
        "D+4 E+2",
        "Première réunion : il vous a remercié d'exister. Nadia Ferhat lui a repris le micro.",
        null,
        0,
        "Représentant du personnel. Il s'excuse avant chaque revendication.",
      ],
      [
        "Lui proposer un poste de cadre",
        1,
        "O+4 E+2 us-2",
        "Il fait les plannings en demandant à chacun. Cela prend trois semaines. Personne ne se plaint.",
        null,
        0,
        "Cadre. Ses plannings commencent par « si ça ne vous dérange pas ».",
      ],
    ],
  },
  yvette1: {
    q: "yvette",
    u: "med",
    t: "Yvette tient le standard depuis 1987. Elle reconnaît les familles à leur respiration. Un vendeur vous propose un répondeur.",
    c: [
      [
        "Garder Yvette",
        0,
        "D+2 z.k-1 P+1",
        "Le vendeur a rappelé pour insister. Elle l'a mis en attente. Il y est encore.",
        "yvette2",
        2,
      ],
      [
        "Installer le répondeur",
        0,
        "K-6 z.k+2 D-3",
        "« Si vous êtes décédé, tapez 4. » Le vendeur parle d'une erreur de traduction.",
        "yvette3",
        2,
      ],
    ],
  },
  yvette2: {
    q: "yvette",
    u: "med",
    t: "Yvette sait tout. Qui divorce, qui postule ailleurs, et que vous avez annulé trois fois le dentiste.",
    c: [
      [
        "Lui demander qui veut partir",
        0,
        "D-1 us-2 E+2",
        "Elle vous a donné quatre noms, dont le vôtre.",
        "yvette4",
        3,
      ],
      [
        "Ne surtout rien demander",
        0,
        "J+2",
        "Elle vous l'a dit quand même. Et pour le dentiste, c'est mardi, 9 heures.",
        "yvette4",
        3,
      ],
    ],
  },
  yvette3: {
    q: "yvette",
    u: "med",
    t: "Le répondeur a appelé les familles de 2019 pour confirmer les rendez-vous de leurs proches. Certains rendez-vous dataient d'avant l'enterrement.",
    c: [
      [
        "Rappeler Yvette, et s'excuser",
        0,
        "K-4 D+4 P+2",
        "Elle revient lundi. Elle avait gardé les clés, et votre numéro personnel.",
        "yvette4",
        3,
      ],
      [
        "Mettre à jour le logiciel",
        0,
        "K-8 D-4",
        "Nouvelle version : « Si vous êtes toujours décédé, tapez 4. »",
        "yvette4",
        3,
      ],
    ],
  },
  yvette4: {
    q: "yvette",
    u: "med",
    t: "Un homme appelait chaque soir pour parler à sa femme. Elle est morte en mars. Yvette continue de décrocher à 20 heures. Elle lui raconte la météo du service.",
    c: [
      [
        "Bloquer sa ligne à 20 heures, chaque soir",
        0,
        "E+4 D+3",
        "Personne ne la dérange. Le ciel est toujours dégagé au troisième.",
        null,
        0,
        "Au standard. Indisponible à 20 heures.",
      ],
      [
        "Lui offrir un vrai fauteuil",
        0,
        "K-1 E+4",
        "Le premier depuis 1987. L'ancien est devant votre bureau. Il grince quand vous mentez.",
        null,
        0,
        "Au standard, bien assise.",
      ],
    ],
  },
  edmond1: {
    q: "edmond",
    u: "med",
    t: "Edmond tient la chambre mortuaire. Aucune plainte, aucune attente, aucun usager mécontent. Il aimerait que quelqu'un le remarque.",
    c: [
      [
        "Le citer en exemple en réunion",
        0,
        "E+2 D+1",
        "« Un service calme, des usagers fidèles. » Il a encadré le compte rendu.",
        "edmond2",
        2,
      ],
      [
        "Descendre le voir",
        1,
        "E+2 D+2",
        "Café, radio, plante verte. C'est la meilleure salle de pause de l'hôpital.",
        "edmond2",
        2,
      ],
      [
        "Lui retirer un collègue",
        0,
        "K+8 E-3",
        "Il fait tout, tout seul. En bas, personne ne se plaint.",
        "edmond3",
        2,
      ],
    ],
  },
  edmond2: {
    q: "edmond",
    u: "med",
    t: "Des agents descendent déjeuner chez Edmond. Il fait frais, et on n'y est jamais dérangé. Il a mis une nappe.",
    c: [
      [
        "Ouvrir une salle de pause à côté",
        0,
        "K-7 E+5 J+1",
        "Elle s'appelle « Chez Edmond ». Il a fallu expliquer le panneau aux familles.",
        "edmond4",
        3,
      ],
      [
        "Interdire les repas",
        0,
        "J+3 E-4",
        "Ils mangent debout dans l'escalier. Edmond déjeune seul, si l'on peut dire.",
        "edmond4",
        3,
      ],
    ],
  },
  edmond3: {
    q: "edmond",
    u: "med",
    t: "Edmond s'est trompé de tiroir, pour la première fois. Deux familles ont pleuré la mauvaise personne, très sincèrement.",
    c: [
      [
        "Rendre le poste et recevoir les familles",
        1,
        "K-6 P+2 J+2",
        "Les deux familles se sont revues. Elles passent Noël ensemble.",
        "edmond4",
        3,
      ],
      [
        "Envoyer une lettre d'excuses",
        0,
        "J-4 D-2 P-2",
        "La lettre est partie à une troisième famille. Qui a eu très peur.",
        "edmond4",
        3,
      ],
    ],
  },
  edmond4: {
    q: "edmond",
    u: "med",
    t: "Edmond part à la retraite. En trente ans, pas un mot plus haut que l'autre avec ses usagers. Il demande une faveur : un pot, avec des vivants.",
    c: [
      [
        "Venir, et faire un discours",
        1,
        "E+5 D+2",
        "Vous avez dit « paix à son âme ». Il a ri pour la première fois depuis 1996.",
        null,
        0,
        "À la retraite. Il a promis de ne pas revenir trop vite.",
      ],
      [
        "Envoyer des fleurs",
        0,
        "K-1 E-3",
        "Le fleuriste a livré une couronne. Edmond l'a trouvée bien faite.",
        null,
        0,
        "À la retraite, avec une couronne.",
      ],
    ],
  },
};

/* n nom, a âge, u service, m motif, f visage, s lieu, o objet, t situation, l ce qu'il faut en retenir */
export const PATIENTS = {
  odette: {
    n: "Odette Guivarc'h",
    a: 94,
    u: "ger",
    m: "Guérie depuis trois semaines",
    f: ["#f0c9a8", "chignon", "#d2d1cc", "#6a3f9c", "#fff", "lunettes"],
    s: "chambre",
    o: "valise",
    t: "Odette peut sortir. Sa fille a changé de numéro, puis de serrure.",
    l: "Un lit occupé par quelqu'un qui n'a plus besoin de soins ferme la porte à quelqu'un d'autre. La sortie se prépare à l'entrée.",
    c: [
      [
        "Lui trouver une place en EHPAD",
        1,
        "lit.ger+3 K-2 note+4",
        "Elle a choisi la chambre 12, la plus loin de l'arrêt de bus de sa fille.",
      ],
      [
        "La raccompagner en taxi",
        0,
        "lit.ger+2 J-4 note-4 D-1",
        "Le taxi l'a ramenée une heure plus tard. Avec la facture, et un gâteau.",
      ],
      [
        "La garder encore un peu",
        0,
        "lit.ger-2 E+1",
        "Elle connaît maintenant tous les codes. Elle ouvre aux livreurs.",
      ],
    ],
  },
  marcel: {
    n: "Marcel Troadec",
    a: 71,
    u: "urg",
    m: "Attend un lit depuis mardi",
    f: ["#e8b28c", "ras", "#9b9b95", "#8a4b12", "#fff", ""],
    s: "couloir",
    o: "brancard",
    t: "Marcel est arrivé mardi. Nous sommes vendredi. Il a donné un prénom à son brancard.",
    l: "L'attente sur un brancard vient rarement des urgences : elle vient des lits qui ne se libèrent pas en aval.",
    c: [
      [
        "Lui trouver un lit dans l'heure",
        1,
        "note+4 P+2",
        "Il a un lit. Il demande des nouvelles de Brigitte. C'est le brancard.",
      ],
      ["Lui offrir un vrai oreiller", 0, "K-1 note+1", "Il a noté l'oreiller cinq étoiles. Le couloir, une."],
      [
        "Le changer de couloir",
        0,
        "note-4 P-1",
        "La vue est meilleure. Il voit la machine à café. Elle aussi attend quelqu'un.",
      ],
    ],
  },
  martin: {
    n: "Jean Martin, et Jean Martin",
    a: 66,
    u: "blo",
    m: "Un seul des deux doit être opéré",
    f: ["#f0c9a8", "court", "#9b9b95", "#7fb2d9", "#fff", "badge"],
    s: "bloc",
    o: "jumeau",
    t: "Deux Jean Martin partagent la même chambre. L'un attend une nouvelle hanche, l'autre attend son taxi. On vient d'endormir le second.",
    l: "Vérifier l'identité à chaque étape est une pratique exigible prioritaire : beaucoup d'erreurs graves commencent par un homonyme.",
    c: [
      [
        "Tout arrêter et relire les bracelets",
        0,
        "P+3 J+2 note+1",
        "Il s'est réveillé avec sa hanche. Il trouve qu'elle va beaucoup mieux.",
      ],
      [
        "Payer des bracelets à code-barres",
        0,
        "K-12 P+4 J+3",
        "Les deux Martin bipent. Un troisième est arrivé ce matin.",
      ],
      ["Demander lequel a mal", 0, "P-2 J-4 E+1", "Les deux ont levé la main."],
    ],
  },
  teckel: {
    n: "Simone Rivoal",
    a: 85,
    u: "med",
    m: "Refuse de manger sans son chien",
    f: ["#f0c9a8", "carre", "#d2d1cc", "#c2409a", "#fff", ""],
    s: "arret",
    o: "chien",
    t: "Simone ne mange plus sans son teckel. Le teckel attend devant l'entrée depuis quatre jours. Il a mordu deux syndicalistes et un huissier.",
    c: [
      ["Le laisser entrer, avec un protocole", 1, "note+5 E+2", "Elle a mangé. Lui aussi, le pansement du voisin."],
      ["Lui apporter une photo du chien", 0, "note+1", "Elle a mangé la photo."],
      [
        "Appeler la fourrière",
        0,
        "note-5 D+1 E-2",
        "Le chien est parti. Simone aussi, le lendemain, contre avis médical.",
      ],
    ],
  },
  senateur: {
    n: "Un sénateur",
    a: 63,
    u: "med",
    m: "Une entorse",
    f: ["#e8b28c", "court", "#d2d1cc", "#262624", "#fff", "montre"],
    s: "chambre",
    o: "mallette",
    t: "Il veut une chambre seule, un étage calme, et si possible un autre genou.",
    c: [
      [
        "Le traiter comme tout le monde",
        0,
        "D+3 note+2 V-2",
        "Il partage sa chambre avec un ancien contrôleur des impôts. Ils parlent beaucoup.",
      ],
      [
        "Lui proposer la chambre de garde",
        0,
        "E+4 J-3",
        "Chambre seule, étage calme. Le téléphone a sonné quatorze fois. Il a pris deux gardes.",
      ],
      [
        "Libérer une chambre pour lui",
        0,
        "K+8 D-4 note-3",
        "Deux malades ont déménagé dans le couloir. L'un d'eux est journaliste.",
      ],
    ],
  },
  tanguy: {
    n: "Yvon Tanguy",
    a: 58,
    u: "med",
    m: "Veut partir tout de suite",
    f: ["#c98d63", "barbe", "#6b3f22", "#cfe0ee", "#cfe0ee", ""],
    s: "arret",
    o: "banc",
    t: "Yvon part contre l'avis du médecin. En chemise d'hôpital, ouverte dans le dos. Il attend le bus 4.",
    l: "Un patient peut quitter l'hôpital contre avis médical, une fois informé des risques. On lui demande de signer une attestation.",
    c: [
      [
        "Aller lui expliquer les risques, et faire signer",
        1,
        "J+4 note+3",
        "Il a signé sur le banc. Trois voyageurs ont signé aussi, par solidarité.",
      ],
      ["Lui prêter un pantalon", 0, "K-1 note+3 J-1", "Il est parti dignement. C'était le pantalon du docteur Roche."],
      ["Envoyer quelqu'un courir", 0, "us+2 note-2", "Deux infirmiers et un vigile. Il a gagné. Le bus aussi."],
    ],
  },
  puree: {
    n: "Hervé Le Dantec",
    a: 49,
    u: "blo",
    m: "Genou",
    f: ["#f0c9a8", "court", "#b5651d", "#e0752d", "#fff", "lunettes"],
    s: "chambre",
    o: "assiette",
    t: "Hervé a envoyé la purée au laboratoire. Le laboratoire a trouvé de la purée, mais il demande à refaire le test.",
    c: [
      [
        "Descendre goûter avec lui",
        1,
        "note+4 D+1",
        "Vous avez goûté. Vous êtes en observation dans la chambre voisine.",
      ],
      ["Lui donner du sel", 0, "note+1", "Il l'a mis sur les limaces du parking. C'est plus utile."],
      ["Lui dire que c'était du poisson", 0, "note-4", "Il est allergique au poisson. Il a fallu lui avouer la purée."],
    ],
  },
  mer: {
    n: "Jeanne Abalain",
    a: 79,
    u: "ger",
    m: "Va mourir cette semaine, et le sait",
    f: ["#e8b28c", "long", "#d2d1cc", "#f0b91e", "#fff", ""],
    s: "mer",
    o: "cigarette",
    t: "Jeanne voudrait voir la mer une dernière fois. Et fumer une cigarette.",
    l: "L'accompagnement d'une fin de vie part de ce que la personne demande pour le temps qui lui reste.",
    c: [
      [
        "Trouver une ambulance et une plage",
        1,
        "K-2 note+6 E+4",
        "Elle a fumé la moitié de sa cigarette. L'ambulancier a gardé l'autre moitié.",
      ],
      [
        "Pousser son lit devant la fenêtre",
        0,
        "note+3 E+1",
        "On voit le parking, et derrière, une bande bleue. Elle a dit que cela suffisait.",
      ],
      ["Rappeler que le tabac est interdit", 0, "J+1 note-6 E-4", "Le règlement a été respecté jusqu'au bout."],
    ],
  },
  hascoet: {
    n: "Paul Hascoët",
    a: 88,
    u: "med",
    m: "Huit enfants dans le couloir",
    f: ["#f0c9a8", "ras", "#d2d1cc", "#55554f", "#fff", "lunettes"],
    s: "chambre",
    o: "foule",
    t: "Paul a huit enfants, et huit avis sur son traitement. Le huitième est avocat. Paul, lui, voudrait dormir.",
    l: "La décision revient au patient dès lors qu'il peut s'exprimer. La personne de confiance témoigne de sa volonté, elle ne décide pas.",
    c: [
      ["Poser la question à Paul", 1, "J+3 note+5", "Il a répondu en une phrase. Personne n'y avait pensé."],
      [
        "Réunir la famille",
        0,
        "us+2 note+1",
        "Quatre heures. Ils sont d'accord sur un point : c'est la faute de l'aîné.",
      ],
      ["Suivre l'avocat", 0, "J-2 note-4", "Il avait aussi un avis sur le testament."],
    ],
  },
  lindqvist: {
    n: "Lars Lindqvist",
    a: 44,
    u: "urg",
    m: "Répond oui à tout",
    f: ["#f0c9a8", "long", "#f0b91e", "#197754", "#fff", "sac"],
    s: "couloir",
    o: "bulle",
    t: "Lars répond oui à toutes les questions. Oui, il a mal. Oui, il est enceinte. Il ne parle que suédois.",
    l: "Un interprète professionnel réduit les erreurs de diagnostic. Faire traduire un proche fait perdre des informations et le secret.",
    c: [
      [
        "Payer un interprète par téléphone",
        0,
        "K-3 P+2 note+5",
        "Il s'est cassé le poignet. Il voulait aussi savoir où sont les toilettes. Depuis hier.",
      ],
      [
        "Utiliser une application",
        0,
        "note+1",
        "Elle lui a demandé s'il souhaitait son foie avec vue sur jardin. Il a dit oui.",
      ],
      ["Parler plus fort", 0, "note-4 P-2", "Tout le couloir comprend maintenant très bien le français. Pas lui."],
    ],
  },
  morte: {
    n: "Denise Kerdoncuff",
    a: 77,
    u: "med",
    m: "Décédée, d'après l'ordinateur",
    f: ["#f0c9a8", "carre", "#9b9b95", "#c22d25", "#fff", "lunettes"],
    s: "chambre",
    o: "ordi",
    t: "L'ordinateur dit que Denise est décédée. Elle proteste depuis lundi, chambre 214.",
    c: [
      [
        "Corriger son dossier avec elle",
        1,
        "J+3 note+4",
        "Elle est revenue à la vie à 15 h 10, après signature du cadre.",
      ],
      [
        "Lui demander un certificat de vie",
        0,
        "J+1 note-2",
        "Il faut un médecin, un timbre, et se présenter en personne. Elle a trouvé cela logique.",
      ],
      [
        "Envoyer la facture à la famille",
        0,
        "K+2 J-5 note-4",
        "La famille a payé. Et organisé un repas. Denise y est allée.",
      ],
    ],
  },
  prat: {
    n: "Robert Prat",
    a: 69,
    u: "med",
    m: "Ronfle à 88 décibels",
    f: ["#e8b28c", "barbe", "#9b9b95", "#6b3f22", "#fff", ""],
    s: "chambre",
    o: "zzz",
    t: "Robert ronfle. Ses trois voisins de chambre ont demandé à être opérés, juste pour l'anesthésie.",
    c: [
      ["Lui donner une chambre seule", 0, "lit.med-1 note+3", "Il dort seul. Il dit que c'est trop calme."],
      ["Le confier à la gériatrie", 0, "note+1 us-1", "Personne n'entend rien. Tout le monde est enfin heureux."],
      [
        "Distribuer des bouchons",
        0,
        "K-1 note-3",
        "Cette nuit, personne n'a entendu l'alarme incendie. Robert non plus.",
      ],
    ],
  },
  jaffre: {
    n: "Louis Jaffré",
    a: 73,
    u: "urg",
    m: "Vient chaque jour à 17 heures",
    f: ["#c98d63", "ras", "#d2d1cc", "#44443f", "#fff", "sac"],
    s: "couloir",
    o: "horloge",
    t: "Louis vient aux urgences tous les jours à 17 heures. Il n'a rien. Chez lui non plus.",
    l: "Une partie des passages aux urgences relève de l'isolement. La réponse se trouve en ville, avec les partenaires.",
    c: [
      [
        "Lui trouver un club et un repas chaud",
        1,
        "z.urg-1 note+4 E+2",
        "Il vient encore, mais à 16 heures, pour distribuer des gâteaux aux malades.",
      ],
      ["Lui faire un bilan complet", 0, "K-4 P+1 note+1", "On a fini par trouver quelque chose. À force."],
      ["Le renvoyer chez lui", 0, "note-3 E-1", "Il est revenu à 18 heures, pour se plaindre de 17 heures."],
    ],
  },
  bille: {
    n: "Lou",
    a: 5,
    u: "urg",
    m: "Une bille dans le nez",
    f: ["#f0c9a8", "queue", "#b5651d", "#f0b91e", "#fff", ""],
    s: "couloir",
    o: "bille",
    t: "Lou a mis une bille dans son nez. Sa sœur en a mis une aussi, pour comparer. Leur père a voulu montrer comment l'enlever.",
    c: [
      ["Les prendre tous les trois ensemble", 0, "note+4 P+1", "Trois billes. La plus grosse était celle du père."],
      [
        "Garder les billes pour l'accueil",
        0,
        "note+2 J-1",
        "Le bocal est devenu un jeu. On compte onze nouveaux passages.",
      ],
      ["Les faire attendre", 0, "note-3", "Trois heures. La sœur a trouvé un bouton."],
    ],
  },
  remi: {
    n: "Rémi, sans adresse",
    a: 52,
    u: "med",
    m: "Guéri. Dehors, il gèle",
    f: ["#e8b28c", "barbe", "#3a2418", "#55554f", "#fff", "sac"],
    s: "neige",
    o: "sac",
    t: "Rémi est guéri. Il n'a pas d'adresse, il gèle, et la sortie est prévue à 11 heures.",
    l: "La permanence d'accès aux soins et le service social cherchent une solution avant la sortie des personnes sans abri.",
    c: [
      [
        "Lui trouver un hébergement",
        1,
        "lit.med+1 note+5 D+2",
        "Il a une chambre, une clé et un voisin qui ronfle. Il dit merci pour les deux premiers.",
      ],
      ["Attendre une place", 0, "lit.med-1 note+3 E+2", "Neuf jours de plus. Il a réparé tous les stylos du service."],
      ["Le conduire à la gare", 0, "lit.med+1 note-6 E-4", "Il est revenu le soir même. En ambulance, cette fois."],
    ],
  },
  quere: {
    n: "Monique Quéré",
    a: 61,
    u: "blo",
    m: "Opération reportée quatre fois",
    f: ["#f0c9a8", "queue", "#9b9b95", "#4fae88", "#fff", ""],
    s: "chambre",
    o: "assiette",
    t: "Monique est à jeun depuis dimanche. Son opération a été reportée quatre fois. Elle regarde son voisin d'une drôle de façon.",
    l: "Une déprogrammation libère un lit ce soir et coûte la confiance d'un patient pendant des années.",
    c: [
      [
        "L'opérer demain, en premier",
        1,
        "note+5 R-2 P+1",
        "Opérée à 8 heures. À 11 heures, elle commandait le menu enfant et le menu adulte.",
      ],
      ["S'excuser avec un repas", 0, "K-1 note+1", "Elle a mangé. L'opération est donc reportée."],
      ["Reporter encore", 0, "note-6 P-1", "Son voisin a demandé à changer de chambre."],
    ],
  },
  vinaigre: {
    n: "Kevin Bothorel",
    a: 34,
    u: "med",
    m: "Se soigne avec des vidéos",
    f: ["#e8b28c", "afro", "#6b3f22", "#e0752d", "#fff", "tel"],
    s: "chambre",
    o: "tel",
    t: "Kevin se soigne avec une vidéo. Il a mis du vinaigre partout. Il a 39 de fièvre et il sent la salade.",
    c: [
      [
        "Demander au docteur Roche de lui parler",
        0,
        "R+2 note+2 P+1",
        "Le docteur Roche a fait une vidéo. Elle a fait pleurer Kevin, puis 40 000 personnes.",
      ],
      [
        "Lui prendre son téléphone",
        0,
        "J-3 note-2",
        "La fièvre est tombée. Son père, sa mère et ses abonnés ont appelé le standard.",
      ],
      ["Attendre que ça passe", 0, "P-3 note-1", "Il a essayé la vidéo suivante. C'était de l'ail."],
    ],
  },
  jambe: {
    n: "Albert Stervinou",
    a: 74,
    u: "ger",
    m: "A perdu une jambe chez nous",
    f: ["#f0c9a8", "court", "#d2d1cc", "#197754", "#fff", ""],
    s: "chambre",
    o: "jambe",
    t: "On a perdu la jambe d'Albert. L'artificielle. L'autre va bien.",
    c: [
      [
        "Fouiller tout l'hôpital",
        1,
        "note+4 E+2",
        "Elle tenait ouverte la porte de la lingerie depuis lundi. Très bien, d'ailleurs.",
      ],
      [
        "Lui en payer une neuve",
        0,
        "K-6 note+3 J+1",
        "On a retrouvé l'ancienne le lendemain. Albert a maintenant une réserve.",
      ],
      ["Lui demander s'il en a une autre", 0, "note-5 J-2", "Il a répondu avec une grande précision."],
    ],
  },
  mariage: {
    n: "Marie Lossec et Jo Cam",
    a: 91,
    u: "ger",
    m: "Veulent se marier",
    f: ["#f0c9a8", "chignon", "#fff", "#f2a7c0", "#fff", ""],
    s: "chambre",
    o: "bouquet",
    t: "Marie et Jo ont 91 ans. Ils se sont rencontrés chambre 7 et veulent se marier. Les familles sont contre, à cause des meubles.",
    c: [
      [
        "Prêter la chapelle et l'interne pour la musique",
        1,
        "note+6 E+4 us-2",
        "Ils ont dit oui deux fois, parce que le premier n'avait pas été entendu.",
      ],
      [
        "Leur donner une chambre double",
        0,
        "note+3 lit.ger-1",
        "Ils se sont disputés dès le premier soir, au sujet de la fenêtre.",
      ],
      [
        "Attendre l'accord des familles",
        0,
        "note-4 J+1",
        "Les familles réfléchissent. Elles ont tout leur temps, elles.",
      ],
    ],
  },
  gueguen: {
    n: "Alain Guéguen",
    a: 67,
    u: "med",
    m: "41 pages de réclamation",
    f: ["#f0c9a8", "ras", "#9b9b95", "#23479a", "#fff", "papier"],
    s: "chambre",
    o: "pile",
    t: "Alain a écrit 41 pages sur son séjour. Chapitre 3 : « Le thermomètre ».",
    l: "La commission des usagers examine les réclamations. Une plainte lue en entier est un audit gratuit.",
    c: [
      ["Le recevoir, avec les 41 pages", 1, "J+2 note+4 D+1", "Il avait raison sur 38 pages. Il a apporté le tome 2."],
      [
        "Lui proposer de devenir patient partenaire",
        0,
        "P+3 note+4 V-1",
        "Il forme les internes. Le chapitre 3 est au programme.",
      ],
      [
        "Envoyer la lettre type",
        0,
        "J-3 note-4",
        "Elle commençait par « Cher Monsieur NOM ». Il en a fait le chapitre 9.",
      ],
    ],
  },
  nedelec: {
    n: "Guy Nédélec",
    a: 59,
    u: "blo",
    m: "S'est trompé d'hôpital",
    f: ["#e8b28c", "court", "#6b3f22", "#c22d25", "#fff", "montre"],
    s: "chambre",
    o: "fleche",
    t: "Guy devait se faire opérer à la clinique. Il est entré ici, il a suivi les flèches, et on l'a opéré. Il est ravi.",
    l: "Vérifier l'identité, l'acte et le côté avant l'incision : c'est l'objet de la liste de contrôle du bloc.",
    c: [
      ["Prévenir la clinique", 0, "J+3 D+1", "Elle cherche toujours l'homme qu'elle a opéré à sa place."],
      [
        "Changer toutes les flèches",
        0,
        "K-5 note+3",
        "Les malades trouvent leur service. Deux visiteurs ont retrouvé leur voiture, garée en 2019.",
      ],
      ["Garder Guy, et la recette", 0, "K+4 J-4", "La clinique a envoyé sa facture. Guy a payé les deux."],
    ],
  },
  nolwenn: {
    n: "Nolwenn Tréguer",
    a: 31,
    u: "mat",
    m: "Vient accoucher",
    f: ["#e8b28c", "long", "#b5651d", "#23479a", "#fff", ""],
    s: "couloir",
    o: "berceaux",
    t: "Nolwenn attendait des jumeaux. Le dossier de la clinique en mentionnait un, l'échographie en montre trois. Le père est parti chercher la voiture. Ils sont venus à pied.",
    c: [
      [
        "Lui donner la grande chambre, et une aide",
        1,
        "note+6 E+3",
        "Trois berceaux, trois prénoms. Le père est revenu. Avec une voiture plus grande.",
      ],
      [
        "Prêter deux berceaux",
        0,
        "K-2 note+3",
        "Les bébés dorment. Les parents ont signé pour une chambre d'amis au service.",
      ],
      ["Lui rappeler que le dossier dit un seul", 0, "note-5 J-1", "Elle a proposé d'en laisser deux."],
    ],
  },
  gerard: {
    n: "Gérard Pennec",
    a: 62,
    u: "ima",
    m: "Collé à l'appareil",
    f: ["#f0c9a8", "ras", "#9b9b95", "#23479a", "#fff", ""],
    s: "irm",
    o: "tournevis",
    t: "L'IRM est un aimant géant. On a demandé à Gérard s'il avait du métal sur lui. Il a dit non. Il avait oublié la ceinture, les clés et un tournevis.",
    l: "Un événement déclaré sert à corriger une organisation. Un événement tu se reproduit.",
    c: [
      [
        "Arrêter l'appareil et tout déclarer",
        0,
        "K-8 J+4 P+2 note+2",
        "Gérard va bien. Le tournevis est au musée de l'hôpital, avec un dossier de quatre pages.",
      ],
      [
        "Le décrocher à la main",
        1,
        "us+2 note+3",
        "Quatre agents, vingt minutes. Il a demandé si l'image était nette quand même.",
      ],
      [
        "Finir l'examen, il est déjà installé",
        0,
        "P-3 J-4 note-3",
        "Le compte rendu mentionne une masse de 14 centimètres, cruciforme.",
      ],
    ],
  },
  huguette: {
    n: "Huguette Mével",
    a: 70,
    u: "dia",
    m: "Vient trois fois par semaine",
    f: ["#f0c9a8", "chignon", "#d2d1cc", "#f0b91e", "#fff", "lunettes"],
    s: "dialyse",
    o: "fauteuil",
    t: "Huguette vient trois fois par semaine depuis l'ouverture. Elle a changé les fauteuils de place, les horaires, et le petit ami de l'infirmière.",
    l: "Les patients chroniques connaissent l'organisation mieux que ses auteurs. L'expérience patient se mesure et s'écoute.",
    c: [
      [
        "L'inviter au conseil des usagers",
        1,
        "note+5 P+2 D+1",
        "Elle a pris la présidence en vingt minutes. Le fauteuil aussi.",
      ],
      ["Lui laisser choisir les horaires", 0, "note+4 us+1", "Tout le monde commence à 6 heures. Elle, à 10."],
      ["Remettre les fauteuils comme avant", 0, "note-4 E-1", "Elle a attendu que vous partiez."],
    ],
  },
  didier: {
    n: "Didier Cloarec",
    a: 45,
    u: "urg",
    m: "Venu en hélicoptère, pour une cheville",
    f: ["#c98d63", "court", "#3a2418", "#e0752d", "#fff", "montre"],
    s: "heli",
    o: "helico",
    t: "Didier s'est tordu la cheville sur la plage. Il a appelé l'hélicoptère. Il demande maintenant s'il peut repartir par le même moyen.",
    c: [
      [
        "Lui expliquer à quoi sert l'hélicoptère",
        1,
        "J+2 note+2",
        "Il a compris. Il a demandé s'il existait un bateau.",
      ],
      ["Lui appeler un taxi", 0, "note+1", "Le taxi a coûté plus cher. Didier a noté le vol cinq étoiles."],
      [
        "Le laisser remonter pour une photo",
        0,
        "note+3 P-2 R-2",
        "La photo a fait le tour de la région. Onze chevilles se sont tordues le week-end suivant.",
      ],
    ],
  },
};

/* ---------- les surprises. si : la condition, tirée de l'état réel de l'hôpital. f : visage, s : lieu, o : objet */
const a = (E, k) => E.bats.find((b) => b.k == k && b.ok && !b.som);
export const EVENTS = {
  depart: {
    n: "La lettre du docteur Le Goff",
    f: ["#e8b28c", "court", "#6b3f22", "#fff", "#23479a", "stetho"],
    s: "bureau",
    o: "papier",
    si: (E) => E.t > 200 && E.conf.med < 66 && E.bats.some((b) => b.m > 1),
    t: "Le docteur Le Goff démissionne. Trois lignes, dont une pour réclamer le remboursement de son casier.",
    l: "Un médecin qui part coûte plusieurs mois de recrutement et, en attendant, des remplaçants payés à la journée.",
    c: [
      [
        "Lui demander ce qui le ferait rester",
        1,
        "R+3 K-6",
        "Un bureau avec une fenêtre. Il en demandait une depuis 2016. Il reste.",
      ],
      [
        "Lui offrir une prime",
        0,
        "K-22 D-2",
        "Il reste. Six de ses confrères ont rédigé leur lettre dans l'après-midi.",
      ],
      ["Le remercier", 0, "m-1 R-2", "Il est parti. Le casier n'a toujours pas été remboursé."],
    ],
  },
  chaises: {
    n: "Un tableau intitulé « Chaises »",
    f: ["#e8b28c", "court", "#3a2418", "#262624", "#e9e8e4", "lunettes"],
    s: "bureau",
    o: "pile",
    si: (E) => E.t > 120,
    t: "Victor Salins a compté les chaises de l'hôpital. Il y en a 1 204 pour 900 personnes debout. Il propose d'en vendre 300.",
    c: [
      ["Vendre les chaises", 0, "K+6 E-4 V+2", "Les réunions durent deux fois moins longtemps. Les gardes, non."],
      [
        "Les installer aux urgences",
        0,
        "note+4 E+2 V-2",
        "Trois cents personnes assises. Elles se plaignent désormais des accoudoirs.",
      ],
      ["Lui demander de compter autre chose", 0, "V+1 E+1", "Il compte les agents. Il en manque."],
    ],
  },
  journal: {
    n: "Un article dans Le Courrier",
    f: ["#e8b28c", "tresses", "#a8322a", "#f0b91e", "#262624", "tel"],
    s: "journal",
    o: "journal",
    si: (E) => E.an.partis > 25,
    t: "Le Courrier publie une photo de votre salle d'attente. On y voit une plante. Elle est morte, et bien cadrée.",
    l: "Une réponse factuelle, rapide et datée limite les dégâts. Un droit de réponse prolonge l'article d'une semaine.",
    c: [
      [
        "Recevoir la journaliste et montrer les chiffres",
        1,
        "D+3 note+3",
        "Second article, page 4. La plante a été remplacée. La nouvelle a sa légende.",
      ],
      ["Exiger un droit de réponse", 0, "note-4 J+1", "Il est publié. Sous la même photo, en plus grand."],
      ["Remplacer la plante", 0, "K-1 E+1", "Elle est en plastique. Un patient l'arrose depuis lundi."],
    ],
  },
  serviette: {
    n: "Vingt mille serviettes",
    f: ["#c98d63", "casquette", "#262624", "#197754", "#f0b91e", "badge"],
    s: "reserve",
    o: "pile",
    si: (E) => !!a(E, "log") || E.t > 300,
    t: "Une virgule mal placée dans un bon de commande. L'hôpital vient de recevoir 20 000 serviettes en papier, imprimées « Joyeux départ ».",
    c: [
      ["Les renvoyer", 0, "K-3 V+1", "Le transporteur les a livrées une seconde fois. On en compte 40 000."],
      [
        "Les distribuer dans les services",
        0,
        "E+2 note-2",
        "Elles accompagnent chaque plateau. La gériatrie a demandé un autre modèle.",
      ],
      [
        "Les vendre aux pompes funèbres",
        0,
        "K+4 D-2",
        "Elles en ont repris 12 000. Les familles trouvent cela chaleureux.",
      ],
    ],
  },
  goutte: {
    n: "Une goutte au plafond",
    f: ["#f0c9a8", "barbe", "#b5651d", "#3a5bb5", "#d9641e", "cle"],
    s: "couloir",
    o: "goutte",
    si: (E) => E.bats.some((b) => (b.et ?? 100) < 72),
    t: "Une goutte tombe du plafond toutes les quatre secondes. Le personnel a placé un seau. Le seau a désormais une fiche de poste.",
    l: "L'entretien reporté ne disparaît pas des comptes. Il revient en travaux d'urgence, plus chers.",
    c: [
      ["Réparer le toit", 0, "K-14 E+2 V-1 toit", "Le plombier a trouvé un seau, posé là en 1994, pour la même fuite."],
      ["Acheter un seau plus grand", 0, "K-1 E-2", "Il se vide deux fois par garde. La relève commence par lui."],
      ["Déplacer le couloir", 0, "us+2 E-3", "Les patients contournent. Trois se sont perdus, un s'est fait opérer."],
    ],
  },
  corbillard: {
    n: "Un corbillard sur la dépose-minute",
    f: ["#e8b28c", "ras", "#1e1512", "#262624", "#fff", "badge"],
    s: "parvis",
    o: "voiture",
    si: (E) => E.t > 150,
    t: "Les pompes funèbres se garent devant l'entrée, moteur tournant. Les patients qui arrivent posent beaucoup de questions.",
    c: [
      [
        "Créer un accès à l'arrière",
        0,
        "K-9 note+3 E+1",
        "Edmond a fait poser un paillasson. Il est écrit « Bienvenue ».",
      ],
      ["Demander de la discrétion", 0, "note+1", "Le chauffeur a mis un autocollant « Bébé à bord »."],
      ["Laisser faire", 0, "note-4", "Le taux de sortie contre avis médical double le mardi."],
    ],
  },
  legs: {
    n: "Le legs de madame Kerbrat",
    f: ["#f0c9a8", "chignon", "#d2d1cc", "#6a3f9c", "#fff", "lunettes"],
    s: "bureau",
    o: "cadre",
    si: (E) => E.t > 364,
    t: "Madame Kerbrat vous lègue 300 000 euros, à condition que le bloc porte le nom de son chat, Bistouri.",
    l: "Un legs assorti d'une condition engage l'établissement : si la condition n'est pas tenue, les héritiers peuvent en demander la révocation.",
    c: [
      ["Accepter", 0, "K+75 D+2 R-2", "Le bloc Bistouri est inauguré. Le maire a coupé le ruban, le chat l'a mangé."],
      ["Négocier une plaque plus petite", 1, "K+60 R+1", "Une plaque de douze centimètres, à hauteur de chat."],
      ["Refuser", 0, "J+2 V-3", "L'argent est allé à la clinique. Son bloc s'appelle Bistouri."],
    ],
  },
  faux: {
    n: "Le docteur Vasseur est très apprécié",
    f: ["#c98d63", "court", "#3a2418", "#fff", "#4fae88", "stetho"],
    s: "couloir",
    o: "papier",
    si: (E) => E.bats.some((b) => b.im > 0),
    t: "Le docteur Vasseur, intérimaire, est ponctuel, doux et bien coiffé. L'Ordre des médecins ne le connaît pas.",
    l: "Le diplôme et l'inscription à l'Ordre se vérifient avant la première garde, y compris pour un remplaçant d'un soir.",
    c: [
      [
        "Vérifier tous les dossiers d'intérim",
        1,
        "P+4 J+4 K-4",
        "Deux autres vérifications en cours. Lui vendait des cuisines. Très bien, d'ailleurs.",
      ],
      ["Le raccompagner discrètement", 0, "J-4 note-2", "Il exerce en face. Les patients le réclament."],
      [
        "Attendre la réponse de l'Ordre",
        0,
        "P-5 J-5 note-3",
        "La réponse est arrivée avec la police, dans la même voiture.",
      ],
    ],
  },
  spontanees: {
    n: "Onze candidatures d'un coup",
    f: ["#8a5a3c", "afro", "#1e1512", "#fff", "#d9641e", "badge"],
    s: "bureau",
    o: "pile",
    si: (E) => E.conf.soi > 66 && E.t > 200,
    t: "Onze soignants de la clinique demandent un entretien le même jour. Ils sont venus dans la même voiture, en trois voyages.",
    l: "La réputation d'employeur se construit dans les services. Les annonces ne font que la confirmer.",
    c: [
      [
        "Les recevoir tous",
        1,
        "o+5 k-6",
        "Cinq arrivent lundi. Édouard de Kergoat a envoyé des fleurs, avec les épines.",
      ],
      [
        "En prendre deux, pour rester en bons termes",
        0,
        "o+2 k+3",
        "Le directeur de la clinique vous remercie de votre retenue.",
      ],
      ["Demander un formulaire en ligne", 0, "E-1", "Le formulaire exige un fax. Personne n'est arrivé au bout."],
    ],
  },
  vitre: {
    n: "La vitre de l'accueil",
    f: ["#f0c9a8", "court", "#6b3f22", "#23479a", "#23479a", "badge"],
    s: "couloir",
    o: "vitre",
    si: (E) => !!a(E, "urg") && E.attU > 0.12,
    t: "Un visiteur a frappé la vitre de l'accueil. L'agent n'a rien. Il sursaute à chaque porte.",
    l: "Une agression se déclare et se signale. L'établissement doit protection à l'agent, dépôt de plainte compris.",
    c: [
      [
        "L'accompagner au commissariat, et le remplacer",
        1,
        "E+5 K-2 J+3",
        "Il est revenu au bout de quatre jours. Le visiteur s'est excusé, par écrit et avec des fautes.",
      ],
      ["Poser une vitre plus épaisse", 0, "K-7 E+1 note-2", "On n'entend plus les patients. L'accueil est très calme."],
      ["Lui conseiller de sourire davantage", 0, "E-6 D-3", "Il sourit. Personne ne trouve cela rassurant."],
    ],
  },
  badge: {
    n: "Le badge du directeur",
    f: ["#f0c9a8", "court", "#262624", "#23479a", "#fff", "badge"],
    s: "couloir",
    o: "vitre",
    si: (E) => E.t > 100,
    t: "Votre badge n'ouvre plus rien. L'informatique vous considère comme parti depuis vendredi.",
    c: [
      [
        "Passer la journée avec les équipes, faute de bureau",
        1,
        "E+4 D+2",
        "Vous avez appris le nom de dix-neuf personnes, et où se trouve le café.",
      ],
      ["Ouvrir un ticket", 0, "V+1", "Ticket n° 40 812. Il sera traité dès que vous vous serez identifié."],
      ["Passer par la fenêtre", 0, "E+2 J-1 D-1", "La vidéo est sur le réseau interne. Elle a sa musique."],
    ],
  },
  label: {
    n: "Un label de plus",
    f: ["#e8b28c", "carre", "#9b9b95", "#6a3f9c", "#fff", "papier"],
    s: "bureau",
    o: "papier",
    si: (E) => E.t > 250,
    t: "Un cabinet propose de vous décerner le label « Hôpital qui respire ». Il faut remplir 214 critères et payer 48 000 euros.",
    l: "La certification de la Haute Autorité de santé est obligatoire. Les labels privés s'achètent, et n'y changent rien.",
    c: [
      ["Acheter le label", 0, "K-12 note+2 E-3", "Le logo est sur la porte. La porte grince."],
      [
        "Donner ces heures aux équipes",
        0,
        "E+4 us-1",
        "Les 214 critères ont servi de cale. Une table du self ne bouge plus.",
      ],
      ["Créer votre propre label", 0, "D+1 V+1 J-1", "L'hôpital l'a obtenu du premier coup, avec mention."],
    ],
  },
};

/* les courants demandent, une fois chacun par an au plus */
export const DEMANDES = {
  heures1: {
    g: "heures",
    t: "Les Heures dues ont imprimé le relevé de tous les repos perdus. Il fait quarante mètres. Ils proposent de l'afficher dans le hall.",
    c: [
      [
        "Payer un quart des heures",
        0,
        "K-30 E+4",
        "Le relevé est redescendu à trente mètres. On l'a plié avec respect.",
        14,
      ],
      [
        "Ouvrir un compteur visible par chacun",
        1,
        "E+2 J+2",
        "Chacun voit ses heures. Le serveur a tenu jusqu'à midi.",
        8,
      ],
      ["Faire décrocher l'affiche", 0, "E-3 D-3", "Il en existe une copie. Elle est plus grande.", -14],
    ],
  },
  heures2: {
    g: "heures",
    t: "Les Heures dues demandent qu'aucun appel ne parte vers un agent en repos après 20 heures.",
    c: [
      ["Accepter", 0, "us-2 K-8", "Le téléphone est rangé à 20 heures. Yvette répond qu'elle ne répond pas.", 14],
      ["Accepter, sauf crise", 0, "E+1", "Le mot « crise » fait l'objet d'un groupe de travail.", 5],
      ["Refuser", 0, "us+2 E-3", "Les agents ont changé de numéro. Tous. Le même jour.", -14],
    ],
  },
  anciens1: {
    g: "anciens",
    t: "Les Anciens veulent garder le classeur bleu. Personne ne sait ce qu'il contient, mais tout le monde le consulte.",
    c: [
      ["Garder le classeur", 0, "E+2 V-1", "Il est consulté chaque matin. Il est vide depuis 1998.", 13],
      ["Le numériser", 1, "K-4 J+2", "Quatre cents pages scannées, à l'envers.", 3],
      ["Le jeter", 0, "E-3", "Le lendemain, il était revenu sur l'étagère.", -14],
    ],
  },
  anciens2: {
    g: "anciens",
    t: "Les Anciens proposent que chaque nouveau passe sa première semaine avec l'un d'eux. Sans écran.",
    l: "Un tutorat des premières semaines réduit les départs de la première année.",
    c: [
      [
        "Accepter, et payer ce temps",
        0,
        "K-10 us-2 E+3",
        "Les nouveaux connaissent les raccourcis, les prénoms et trois rancunes.",
        13,
      ],
      ["Accepter, sur le temps de repos", 0, "us+2 E-1", "Les nouveaux ont surtout appris à ne pas accepter.", -4],
      ["Leur préférer une vidéo", 0, "E-2", "Elle dure neuf minutes. Les nouveaux restent à peine plus.", -12],
    ],
  },
  modernes1: {
    g: "modernes",
    t: "Les Modernes ont conçu une application pour réserver les brancards. Il existe deux brancards.",
    c: [
      ["Financer l'essai", 0, "K-10 P+1", "Les deux brancards sont réservés jusqu'en mars.", 13],
      [
        "Acheter deux brancards de plus",
        0,
        "K-6 E+3",
        "L'application est devenue inutile. Ses auteurs parlent d'un succès.",
        -2,
      ],
      ["Refuser", 0, "V+1", "Ils ont présenté le projet en face. Kergoat a pris des notes.", -13],
    ],
  },
  modernes2: {
    g: "modernes",
    t: "Les Modernes veulent supprimer les réunions du lundi. Ils ont prévu une réunion pour en parler. Lundi.",
    c: [
      ["Supprimer les réunions du lundi", 0, "us-2 E+2", "Elles ont lieu le mardi. Elles s'appellent des points.", 12],
      ["Les tenir debout", 0, "us-1", "Dix minutes. Le docteur Roche apporte un tabouret.", 6],
      ["Ne rien changer", 0, "V+1 E-1", "La réunion a conclu à la nécessité d'une réunion.", -12],
    ],
  },
  comptes1: {
    g: "comptes",
    t: "Les Comptes ronds ont trouvé 40 000 euros d'économies : éteindre un ascenseur sur deux.",
    c: [
      [
        "Éteindre l'ascenseur",
        0,
        "K+10 us+2 E-3",
        "Les escaliers sont pleins. Les brancards aussi, mais plus haut.",
        13,
      ],
      [
        "Éteindre plutôt les bureaux vides le soir",
        1,
        "K+6 E+1",
        "On a découvert que deux d'entre eux étaient occupés.",
        7,
      ],
      ["Refuser", 0, "E+1 V-2", "Ils ont noté votre refus dans une colonne. Elle a un nom.", -13],
    ],
  },
  comptes2: {
    g: "comptes",
    t: "Les Comptes ronds demandent que chaque stylo soit signé à la sortie de la réserve.",
    c: [
      ["Accepter", 0, "K+3 E-4 us+1", "Il faut un stylo pour signer. La réserve est fermée.", 13],
      [
        "Accepter pour les seuls produits chers",
        1,
        "K+7 J+1",
        "Les pansements qui valaient de l'or ne partent plus en week-end.",
        8,
      ],
      ["Refuser", 0, "E+2", "Un stylo a disparu dans l'heure. Ils l'avaient prévu, avec une date.", -13],
    ],
  },
};
Object.assign(
  EVENTS,
  Object.fromEntries(
    Object.entries(DEMANDES).map(([k, d]) => [
      k,
      {
        ...d,
        s: "reunion",
        o: "",
        si: (E, P) => E.t > (P.dem?.[d.g] ?? -999) + 300 && (P.cp[d.g] < 44 || P.cp[d.g] > 60 || E.t > 500),
      },
    ]),
  ),
);

/* ---------- des effets notés en une ligne aux effets du jeu.
   P sécurité, note avis des patients, D réputation, E équipes, J règles, K argent, us usure, R docteur Roche, V finances, O soins, k clinique, o postes, m médecin */
const POIDS = (s) => {
  const x = {};
  for (const w of (s || "").split(" ")) {
    const [, k, v] = w.match(/^([a-zA-Z.]+)([+-]\d+)?$/) || [];
    if (k) x[k] = (x[k] || 0) + +(v || 1);
  }
  const e = {
    usa: (x.P || 0) * 0.5 + (x.note || 0) * 0.6 + (x.D || 0) * 0.3,
    soi: (x.E || 0) * 0.8 + (x.D || 0) * 0.2,
    tut: (x.J || 0) * 0.6,
    med: (x.R || 0) * 0.6,
    ar: (x.K || 0) * 4,
    fat: (x.us || 0) * 0.5,
    ten: -(x.D || 0) - (x.E || 0) * 0.6,
    victor: (x.V || 0) * 2 + (x.K > 4 ? 2 : 0),
    odile: (x.O || 0) * 2,
    kergoat: x.k || 0,
    vol: x.o || 0,
    mm: x.m || 0,
    dot: (x["z.k"] || 0) * -30,
    urg: x["z.urg"] || 0,
    blo: x["z.blo"] || 0,
    lit: (x["lit.ger"] || 0) + (x["lit.med"] || 0),
    toit: x.toit,
  };
  return e;
};
const rond = (v) => Math.round(v) || 0,
  sg = (v) => (v > 0 ? "+" : "−") + Math.abs(v);
/* ce qu'une réponse coûte et ce qu'elle déplace, écrit avant de choisir */
const prix = (s, n) => {
  const e = POIDS(s),
    L = [],
    D = [];
  if (e.ar < 0) L.push(`${-e.ar}\u00a0000\u00a0€`);
  if (e.ar > 0) L.push(`${e.ar}\u00a0000\u00a0€ de recette`);
  if (e.dot) L.push(`${Math.abs(e.dot)}\u00a0000\u00a0€ ${e.dot < 0 ? "par an" : "économisés par an"}`);
  if (n) L.push("une demi-journée");
  for (const [k, t] of [
    ["soi", "soignants"],
    ["usa", "habitants"],
    ["med", "médecins"],
    ["tut", "ARS"],
  ])
    if (rond(e[k])) D.push(`${t} ${sg(rond(e[k]))}`);
  if (e.fat) D.push(`fatigue ${sg(Math.round(e.fat * 10) / 10).replace(".", ",")}`);
  if (e.vol > 0) D.push(`${e.vol} soignant${e.vol > 1 ? "s" : ""} de plus`);
  if (e.vol < 0) D.push("un départ probable");
  if (e.mm < 0) D.push("un médecin de moins");
  const M1 = [L.join(", "), D.join(", ")].filter(Boolean).map((t) => t[0].toUpperCase() + t.slice(1));
  return M1.length ? M1.join(". ") + "." : "Sans frais.";
};
function applique(E, s) {
  const e = POIDS(s);
  for (const k of ["usa", "soi", "tut", "med"]) if (e[k]) conf(E, k, e[k]);
  if (e.ar) M.verse(E, e.ar, E.pol?.ctx || "Suite d'une décision");
  if (e.fat) for (const b of E.bats) if (SERV[b.k].g == "soin") b.fat = Math.max(8, Math.min(96, b.fat + e.fat));
  const P = pol(E);
  P.ten = Math.max(0, Math.min(100, P.ten + e.ten));
  for (const k of ["victor", "odile", "kergoat"]) if (e[k]) bouge(E, k, e[k], P.ctx);
  if (e.vol > 0) E.volantS = (E.volantS || 0) + e.vol;
  if (e.vol < 0) {
    const b = E.bats.filter((b) => SERV[b.k].g == "soin" && b.s > 2).sort((x, y) => y.fat - x.fat)[0];
    if (b) b.s = Math.max(1, b.s + e.vol);
  }
  if (e.mm) {
    const b = E.bats.filter((b) => b.m > 1).sort((x, y) => y.m - x.m)[0];
    if (b) b.m--;
  }
  if (e.dot) effet(E, "dot", e.dot);
  if (e.urg) effet(E, "p:bobo", 1 + e.urg * 0.03, 120);
  if (e.blo) effet(E, "los", 1 - e.blo * 0.004, 90);
  if (e.lit) effet(E, "los", 1 - e.lit * 0.008, 28);
  if (e.toit) {
    const b = E.bats.filter((b) => b.et != null).sort((x, y) => x.et - y.et)[0];
    if (b) b.et = Math.min(100, b.et + 20);
  }
}

const carte = (k, H, titre, j, plus) => ({
  t: titre,
  j,
  d: H.c.reduce((s, z, i) => (z[1] ? s : i), 0),
  p: 1,
  h: k,
  txt: () => H.t,
  c: H.c.map(([t, n, s, r, ...z], i) => ({
    t,
    e: prix(s, n),
    si: n ? (E) => pol(E).ag >= 1 : s.includes("K-") ? (E) => E.argent > -900 : undefined,
    f: (E) => {
      if (n) pol(E).ag--;
      applique(E, s);
      plus?.(E, z, i);
      return r + (H.l ? `<em>${H.l}</em>` : "");
    },
  })),
});
Object.assign(EVENTS, EVFILMS, RETOURS, MAISON, HISTOIRES);
export const HIST = {};
for (const k in PATIENTS) {
  const p = PATIENTS[k];
  HIST["h:" + k] = carte(k, p, `${p.n}, ${p.a} ans`, 16);
}
for (const k in EVENTS) {
  const e = EVENTS[k];
  HIST["h:" + k] = carte(
    k,
    e,
    e.n || "",
    20,
    e.g
      ? (E, [v]) => {
          const P = pol(E);
          courant(E, e.g, v);
          (P.dem ??= {})[e.g] = E.t;
        }
      : null,
  );
}
for (const k in RECITS) {
  const r = RECITS[k],
    A = AGENTS[r.q];
  HIST["h:" + k] = carte(k, r, `${A[0]}, ${A[1]}`, 20, (E, [suite, mois, fin]) => {
    const P = pol(E);
    if (suite) P.suite.push({ k: suite, j: Math.floor(E.t + mois * 30) });
    if (fin) journal(E, `${A[0]}. ${fin}`, "#55554f");
  });
}
/* le visage, le lieu et l'objet d'une histoire, pour l'image */
const LIEUD = {
  heures1: "attente",
  heures2: "standard",
  anciens1: "reserve",
  anciens2: "couloir",
  modernes1: "postes",
  modernes2: "reunion",
  comptes1: "tableau",
  comptes2: "pharmacie",
};
export const image = (k) => {
  const p = PATIENTS[k],
    e = EVENTS[k],
    r = RECITS[k];
  if (p) return { e: p.a < 10, f: p.f, s: p.s, o: p.o, h: p.s == "chambre" ? "triste" : "neutre" };
  if (e) return e.g ? { f: GENS[CAMPS[e.g].ch].f, s: LIEUD[k] } : { f: e.f, s: e.s, o: e.o };
  if (r)
    return {
      f: AGENTS[r.q][3],
      s: { ger: "chambre", med: "couloir", urg: "couloir", blo: "bloc" }[r.u],
      o: "",
      h: "las",
    };
  return null;
};

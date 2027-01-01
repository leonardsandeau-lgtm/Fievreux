/* Le sel de la partie à deux : situations communes, défis, retournements, aide liée à l'écart, gages.
   Tout est inventé pour s'amuser. Aucun coup ne vise un patient. Une phrase dit ce qui arrive, une autre ce que l'on peut faire. */
import { requis, existe } from "./propos.js";
import { nouvelles } from "./situations.js";
import { NEUVES } from "./situations2.js";
import { tardives, TARD } from "./situations3.js";
import * as PG from "./partage.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as TR from "./trio.js";
const AN = 364,
  lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  D = (E) => E.duo || E.riv,
  jour = (E) => Math.floor(E.t),
  min = (s) => s.replace(/^./, (c) => c.toLowerCase()),
  e0 = (k) => (k >= 1000 ? `${(k / 1000).toLocaleString("fr")}\u00a0M€` : `${Math.round(k)}\u00a0000\u00a0€`);
let O = null; /* duo.js donne ici ses outils : envoi, dit, note, score */
export const relie = (o) => (O = o);
const envoi = (E, m) => O.envoi(E, m),
  dit = (E, t) => O.dit(E, t),
  prive = (E, s) => V.de1(E, TR.graine(E) + s);
const paye = (E, k) =>
    M.verse(E, -k, E.pol?.ctx || (k > 0 ? `Défi ou imprévu avec ${D(E).lui}` : `Gagné face à ${D(E).lui}`)),
  usa = (E, v) => V.conf(E, "usa", v),
  soi = (E, v) => V.conf(E, "soi", v),
  tut = (E, v) => V.conf(E, "tut", v),
  fat = (E, v, j = 21) => V.effet(E, "fat", v, j);
export const points = (E, v) => PG.gagne(E, v);
const faute = (E, v) => {
  D(E).pen = (D(E).pen || 0) + v;
};
export const nom = (E, moi) => D(E)[moi ? "hM" : "hL"];

/* ---------- l'écart : qui est derrière reçoit de l'aide, d'autant plus que l'écart est grand */
export const ecart = (E) => (E.tri ? E.tri.L.reduce((s, d) => s + (d.ec || 0), 0) / 2 : D(E).ec || 0);
/* avec le nouveau classement, l'écart est en part des points distribués ; l'aide permet de revenir, sans effacer l'avance */
export const aide = (E) => (PG.actif(E) ? lim((ecart(E) - 6) / 30) * 0.55 : lim((ecart(E) - 4) / 18));
export function modifs(E) {
  const a = aide(E);
  return a > 0.02
    ? [
        { cle: "rec", v: 1 + 0.4 * a },
        { cle: "usa", v: 5 * a },
        { cle: "fat", v: -5 * a },
        { cle: "dot", v: (E.duo ? 1000 : 300) * a },
      ]
    : [];
}

/* ---------- les situations : les deux reçoivent la même, le même jour, et répondent sans se voir.
   v : ce que vaut la réponse. res : (E, ma réponse, la sienne, ma valeur, la sienne, tirage commun, j'ai gagné) */
const q = (E) => O.qualite(E),
  L = (E) => D(E).lui,
  H = (E) => D(E).hL,
  plus = (E, s) => 8 * aide(E) + prive(E, s + D(E).sin) * 16;
export const SIT = {
  canicule: {
    t: "Quarante degrés à l'ombre",
    txt: (E) => "La canicule s'installe pour deux semaines. Les ventilateurs se vendent plus cher que les scooters.",
    c: [
      ["Ouvrir une salle fraîche aux habitants", "90 000 €. Confiance des habitants +5."],
      ["Fermer les volets et tenir", "Gratuit. Fatigue +5 pendant deux semaines."],
      ["Acheter tous les ventilateurs de la ville", "50 000 €. S'il n'en achète pas, ses équipes auront très chaud."],
    ],
    res(E, a, b) {
      if (a == 0) {
        paye(E, 90);
        usa(E, 5);
      }
      if (a == 1) fat(E, 5, 14);
      if (a == 2) paye(E, b == 2 ? 100 : 50);
      if (b == 2 && a != 2) fat(E, 6, 14);
      return a == 2 && b == 2
        ? `Vous avez tous les deux dévalisé les magasins. Prix doublé, et 600 ventilateurs chacun. Il fait froid dans les couloirs.`
        : b == 2
          ? `${L(E)} a acheté tous les ventilateurs de la ville. Vos équipes s'éventent avec les plannings.`
          : a == 0
            ? "La salle fraîche ne désemplit pas. On y joue aux cartes, et on y dit du bien de vous."
            : a == 2
              ? `Il ne reste plus un ventilateur en ville. ${L(E)} compose le numéro du magasin pour la neuvième fois.`
              : "Vous avez tenu. Les volets aussi, sauf un.";
    },
  },
  panne: {
    t: "Tout le port est dans le noir",
    txt: (E) => "Une panne de courant touche les deux hôpitaux. Vos groupes électrogènes tournent, et il en reste un.",
    c: [
      ["Prêter le groupe qui reste", "40 000 €. Si l'autre hôpital prête aussi le sien, l'ARS s'en souviendra."],
      ["Le garder, par prudence", "Gratuit. Si l'autre prête le sien, cela se verra."],
      ["Débrancher sa guirlande lumineuse", "Gratuit, et assez bas. Une chance sur trois d'être vu."],
    ],
    res(E, a, b, A, B, g) {
      if (a == 0) {
        paye(E, 40);
        usa(E, b == 0 ? 4 : 6);
        if (b == 0) tut(E, 5);
      }
      if (a == 1 && b == 0) usa(E, -3);
      if (b == 2) fat(E, 4, 14);
      if (a == 2) {
        if (prive(E, "gu" + D(E).sin) < 0.33) {
          faute(E, 2);
          usa(E, -3);
          return `On vous a vu, une pince à la main, sous la guirlande de ${H(E)}. Il faisait pourtant noir.`;
        }
        return `La guirlande de ${H(E)} s'est éteinte. Le moral de ses équipes aussi.`;
      }
      return b == 2
        ? "Quelqu'un a débranché votre guirlande. Vos équipes ont trouvé cela mesquin."
        : a == 0 && b == 0
          ? "Les deux hôpitaux se sont prêté un groupe, et se sont croisés sur le pont. L'ARS vous cite en exemple."
          : a == 0
            ? `Votre groupe éclaire les cuisines de ${H(E)}. ${L(E)} n'avait rien proposé.`
            : b == 0
              ? `${L(E)} vous a prêté son groupe. Vous gardiez le vôtre. Le journal a noté la différence.`
              : "Chacun a gardé son groupe. La ville a mangé froid.";
    },
  },
  prof: {
    t: "Une chirurgienne célèbre cherche un hôpital",
    txt: (E) =>
      "La professeure Vasseur quitte la capitale. Elle choisira entre vous deux d'après l'offre et la confiance de vos médecins.",
    c: [
      ["Un salaire de ministre", "300 000 € si elle vient."],
      ["Une offre correcte", "140 000 € si elle vient."],
      ["Un café, et la vue sur la mer", "Gratuit."],
    ],
    v: (E, c) => [52, 32, 10][c] + E.conf.med * 0.45 + plus(E, "pv"),
    res(E, a, b, A, B, g, w) {
      if (!w) return `La professeure Vasseur a choisi ${H(E)}. Elle a gardé votre stylo.`;
      paye(E, [300, 140, 0][a]);
      V.conf(E, "med", 5);
      V.effet(E, "usa", 5, 180);
      const x = E.bats.find((z) => z.k == "chir" && z.ok) || E.bats.find((z) => z.k == "med" && z.ok) || E.bats[0];
      x.m++;
      D(E).vas = E.t;
      return "La professeure Vasseur arrive lundi, avec onze cartons. Un médecin de plus, et la ville en parle. Elle est réputée changeante.";
    },
  },
  mecene: {
    t: "Un armateur veut donner 600 000 €",
    txt: (E) =>
      "Il ne donnera qu'à un seul hôpital. Il aime la vérité, les bons dîners et les ragots, dans un ordre inconnu.",
    c: [
      ["Un dîner sur le toit", "70 000 €. Une valeur sûre."],
      ["Une visite, sans rien cacher", "Gratuit. Compte surtout la qualité de vos soins."],
      ["Lui raconter ce qui se passe en face", "Gratuit. Fort, mais quatre fois sur dix il trouve cela vulgaire."],
    ],
    v: (E, c) => (c == 2 ? (prive(E, "rg" + D(E).sin) < 0.4 ? -40 : 62) : [44, q(E) * 1.8, 0][c] + plus(E, "mv")),
    res(E, a, b, A, B, g, w) {
      if (a == 0) paye(E, 70);
      if (a == 2 && A < 0) {
        faute(E, 1);
        usa(E, -2);
      }
      if (w) {
        paye(E, -600);
        soi(E, -1);
        return "L'armateur signe le chèque : 600 000 €. En échange, son portrait de deux mètres occupe le hall. Les équipes l'ont tourné vers le mur.";
      }
      return a == 2 && A < 0
        ? `L'armateur a répété chacun de vos ragots à ${L(E)}, devant un homard. Le don part en face.`
        : `Le don part en face. L'armateur a trouvé ${H(E)} plus à son goût.`;
    },
  },
  tele: {
    t: "La télévision arrive demain",
    txt: (E) =>
      "Une équipe prépare un reportage : « Deux hôpitaux, un seul port ». Elle filmera là où on la laissera entrer.",
    c: [
      ["Tout montrer, même les urgences", "Confiance +7 si l'attente est courte chez vous, −3 sinon."],
      ["Repeindre le couloir pendant la nuit", "25 000 €. Confiance +4, sauf si la peinture n'est pas sèche."],
      ["Envoyer les caméras chez l'autre", "Gratuit. Il en sortira grandi ou ridicule, selon son attente."],
    ],
    res(E, a, b, A, B, g) {
      let s = "";
      const court = E.attU < 0.1;
      if (b == 2) {
        usa(E, court ? 6 : -5);
        s = court
          ? ` ${L(E)} vous a envoyé les caméras, en espérant le pire. Elles ont filmé des urgences calmes. Merci à lui.`
          : ` ${L(E)} a envoyé les caméras droit dans votre salle d'attente. C'était l'heure de pointe.`;
      }
      if (a == 0) {
        usa(E, court ? 7 : -3);
        return (
          (court
            ? "Le reportage montre des patients vus à l'heure. Le présentateur a eu l'air déçu."
            : "Le reportage montre surtout la salle d'attente. Longtemps.") + s
        );
      }
      if (a == 1) {
        paye(E, 25);
        const ok = prive(E, "pe" + D(E).sin) < 0.7;
        usa(E, ok ? 4 : -2);
        return (
          (ok
            ? "Le couloir est magnifique. Personne n'a demandé où menait la porte du fond."
            : "La peinture n'était pas sèche. Le caméraman est reparti avec un bras vert.") + s
        );
      }
      return `Les caméras sont parties chez ${H(E)}.` + s;
    },
  },
  ministre: {
    t: "Le ministre visite un hôpital, un seul",
    txt: (E) =>
      "Son bateau accoste mardi. Le protocole n'a pas décidé où. Celui qui le reçoit gagne 250 000 € et l'estime de l'ARS.",
    c: [
      ["Fanfare et petits fours", "45 000 €."],
      ["Laisser parler les équipes", "Gratuit. Compte la confiance de vos soignants."],
      ["Retourner le panneau « Hôpital »", "Gratuit, très bas. Une chance sur deux que tout se passe mal."],
    ],
    v: (E, c) => (c == 2 ? (prive(E, "pa" + D(E).sin) < 0.5 ? -40 : 70) : [42, E.conf.soi * 0.6, 0][c] + plus(E, "mi")),
    res(E, a, b, A, B, g, w) {
      if (a == 0) paye(E, 45);
      if (a == 2 && A < 0) {
        faute(E, 2);
        tut(E, -4);
      }
      if (w) {
        paye(E, -250);
        tut(E, 5);
        return a == 2
          ? `Le panneau a tourné, le ministre aussi. Il croit toujours avoir visité ${H(E)}.`
          : "Le ministre est resté deux heures. Il a goûté la compote et promis un rapport.";
      }
      return a == 2 && A < 0
        ? "Le panneau retourné a mené le ministre droit dans le port. Il a été repêché en face, et bien accueilli."
        : `Le ministre a visité ${H(E)}. Vous l'avez vu passer en bateau.`;
    },
  },
  chat: {
    t: "Le chat du port cherche une maison",
    txt: (E) => "Il a dormi une nuit chez chacun. Ses exigences sont inconnues. Les deux équipes veulent la garde.",
    c: [
      ["Du saumon", "15 000 € par an, et une odeur."],
      ["Un carton vide", "Gratuit."],
      ["Votre fauteuil de directeur", "Gratuit. Vous travaillerez debout."],
    ],
    res(E, a, b, A, B, g) {
      const p = Math.floor(g("ch") * 3),
        m = a == p,
        l = b == p,
        moi = m && (!l || !!D(E).hote == g("eg") < 0.5);
      if (a == 0) paye(E, 15);
      const aime = ["le saumon", "le carton vide", "le fauteuil"][p];
      if (moi) {
        fat(E, -4, 120);
        usa(E, 3);
        return `Le chat voulait ${aime}. Il s'installe chez vous. Fatigue −4 pendant quatre mois.`;
      }
      return l
        ? `Le chat voulait ${aime}. Il vit désormais chez ${H(E)}, et vous regarde depuis la fenêtre.`
        : `Le chat voulait ${aime}. Personne n'y avait pensé. Il est reparti sur un chalutier.`;
    },
  },
  course: {
    t: "La grande course de brancards",
    txt: (E) => "Un tour du port, quatre équipiers, un mannequin de 80 kilos. Toute la ville est sur le quai.",
    c: [
      ["Partir à fond", "Gagne contre qui huile le virage. Perd contre qui se réserve."],
      ["Se réserver pour la fin", "Gagne contre qui part à fond. Perd contre qui huile le virage."],
      ["Huiler le deuxième virage", "Gagne contre qui se réserve. Perd contre qui est déjà passé."],
    ],
    res(E, a, b) {
      if (a == b)
        return (
          soi(E, 2),
          [
            "Les deux équipes sont parties à fond, et sont tombées ensemble. Égalité, et deux plâtres pour les mannequins.",
            "Les deux équipes se sont réservées. La course a duré une heure. Égalité.",
            "Vous avez tous les deux huilé le même virage. Le maire y est tombé. Égalité.",
          ][a]
        );
      if (
        b < 0 ||
        ((b == (a + 1) % 3 ? 0 : 1) &&
          b >= 0 &&
          [
            [0, 2],
            [1, 0],
            [2, 1],
          ].some((z) => z[0] == a && z[1] == b)) ||
        b < 0
      ) {
        soi(E, 3);
        points(E, 2);
        return [
          "Vous étiez déjà loin quand le virage est devenu glissant. Victoire, et 2 points d'influence.",
          "Vous doublez tout le monde sur le dernier quai. Victoire, et 2 points d'influence.",
          `Le brancard de ${H(E)} a continué tout droit au deuxième virage. Victoire, et 2 points d'influence.`,
        ][a];
      }
      fat(E, 3, 14);
      return [
        "Partis trop vite, vos équipiers ont fini à pied. Ils ont été doublés par le mannequin d'en face.",
        `Le deuxième virage était étrangement brillant. ${L(E)} dit ne rien savoir.`,
        "Vous huiliez encore le virage quand son brancard est passé. Quelqu'un a pris une photo.",
      ][a];
    },
  },
  gastro: {
    t: "Une gastro à la cantine",
    txt: (E) => "Une vingtaine d'agents sont malades, chez vous comme en face. Le poisson du vendredi est soupçonné.",
    c: [
      ["Prévenir tout le monde et isoler", "50 000 €. Une semaine calme."],
      ["Changer le menu sans rien dire", "Gratuit. Une fois sur deux, cela se sait."],
      [
        "Accuser la cantine d'en face",
        "Gratuit. Sa réputation baisse. Presque une fois sur deux, on remonte jusqu'à vous.",
      ],
    ],
    res(E, a, b) {
      let s = "";
      if (b == 2) {
        usa(E, -3);
        s = " Une rumeur accuse aussi votre cantine d'avoir contaminé tout le port.";
      }
      if (a == 0) {
        paye(E, 50);
        usa(E, 2);
        return "Trois jours d'isolement, et tout le monde revient. Personne ne reparle du poisson." + s;
      }
      fat(E, 4, 14);
      if (a == 1) {
        if (prive(E, "ga" + D(E).sin) < 0.5) {
          usa(E, -5);
          return "Un agent a tout raconté à sa sœur, qui tient le journal." + s;
        }
        return "Le poisson est devenu une quiche. Personne n'a rien remarqué." + s;
      }
      if (prive(E, "ga" + D(E).sin) < 0.45) {
        faute(E, 2);
        usa(E, -3);
        return "Le numéro qui a appelé le journal était celui de votre bureau." + s;
      }
      return `Toute la ville évite la cantine de ${H(E)}.` + s;
    },
  },
  goelands: {
    t: "Les goélands ont pris les toits",
    txt: (E) =>
      "Ils sont deux cents, bruyants, et volent les sandwichs des équipes. Ils changent d'hôpital dès qu'on les dérange.",
    c: [
      ["Un fauconnier", "40 000 €. Ils partent, sans doute chez l'autre."],
      ["Des filets", "25 000 €. Ils ne se posent plus chez vous, quoi qu'il arrive."],
      ["Apprendre à vivre ensemble", "Gratuit."],
    ],
    res(E, a, b) {
      if (a == 0) paye(E, 40);
      if (a == 1) paye(E, 25);
      if (a == 0)
        return b == 0
          ? "Deux fauconniers, deux toits. Les goélands ont fait la navette tout l'été, puis sont partis au casino."
          : b == 1
            ? "Ils sont partis. Avec les filets d'en face, ils ont choisi la mairie."
            : `Les goélands sont tous chez ${H(E)}. Vous entendez à peine leurs cris, avec le vent.`;
      if (a == 1) return "Les filets tiennent. Un goéland vous regarde fixement depuis le parking.";
      if (b == 0) {
        fat(E, 6, 28);
        usa(E, -3);
        return `Le fauconnier de ${H(E)} a bien travaillé : quatre cents goélands dorment chez vous.`;
      }
      fat(E, 2, 21);
      return "Vous vivez ensemble. Ils ont appris l'heure du goûter.";
    },
  },
  inspecteur: {
    t: "Un inspecteur arrive demain",
    txt: (E) => "Il visitera un hôpital, ou les deux. Son assistant a égaré l'adresse.",
    c: [
      ["Tout ranger cette nuit", "40 000 €. Aucune mauvaise surprise."],
      ["Le recevoir tel quel", "Gratuit. Confiance de l'ARS +5 si vos soins sont bons, −4 sinon."],
      ["Lui donner l'adresse d'en face", "Gratuit. L'autre sera jugé sur la qualité de ses soins."],
    ],
    res(E, a, b) {
      let s = "";
      const bon = q(E) > 19;
      if (b == 2 && a != 0) {
        tut(E, bon ? 5 : -4);
        s = bon
          ? ` ${L(E)} lui avait donné votre adresse. L'inspecteur est reparti enchanté. Raté pour lui.`
          : ` ${L(E)} lui avait donné votre adresse. Il a rempli trois carnets.`;
      }
      if (a == 0) {
        paye(E, 40);
        tut(E, 2);
        return (
          "Tout brillait. L'inspecteur a glissé, sans gravité." +
          (b == 2 ? ` ${L(E)} l'avait envoyé chez vous exprès.` : "")
        );
      }
      if (a == 1 && b != 2) {
        tut(E, bon ? 5 : -4);
        return bon
          ? "Il a trouvé des patients soignés à l'heure. Il a repris un café."
          : "Il a trouvé ce que vous saviez déjà. Il l'a écrit en rouge.";
      }
      return a == 1 ? "Vous attendiez l'inspecteur." + s : `L'inspecteur est parti vers ${H(E)}.` + s;
    },
  },
  tournoi: {
    t: "Le tournoi de foot des pompiers",
    txt: (E) =>
      "Les pompiers du port invitent les deux hôpitaux. Le vainqueur garde la coupe toute l'année, et le raconte.",
    c: [
      ["Entraîner l'équipe tous les midis", "30 000 € et un peu de fatigue."],
      ["Venir pour l'ambiance", "Gratuit. Confiance des soignants +2."],
      ["Aligner un ancien professionnel en « stagiaire »", "60 000 €. Imbattable, sauf si l'autre a eu la même idée."],
    ],
    v: (E, c) => [45, 22, 90][c] + plus(E, "fo"),
    res(E, a, b, A, B, g, w) {
      if (a == 0) {
        paye(E, 30);
        fat(E, 2, 14);
      }
      if (a == 1) soi(E, 2);
      if (a == 2) paye(E, 60);
      if (a == 2 && b == 2) {
        faute(E, 1);
        return "Les deux « stagiaires » jouaient ensemble en équipe nationale. Ils se sont salués. Les deux hôpitaux sont exclus, et les pompiers gardent la coupe.";
      }
      if (w) {
        usa(E, 3);
        points(E, 2);
        return a == 2
          ? "Votre stagiaire a marqué sept buts, sans transpirer. 2 points d'influence."
          : "Vous battez les pompiers, puis l'hôpital d'en face, aux tirs au but. 2 points d'influence.";
      }
      return `${H(E)} soulève la coupe.${b == 2 ? " Leur stagiaire ressemble beaucoup à un joueur connu." : " Vos équipes réclament une revanche."}`;
    },
  },
  coffre: {
    t: "Un coffre entre les deux hôpitaux",
    txt: (E) => "Un pêcheur a vu un coffre au fond de l'eau, exactement à mi-chemin. La commune laisse faire.",
    c: [
      ["Plonger cette nuit", "Tout pour vous s'il propose de partager. Rien du tout si vous plongez tous les deux."],
      ["Proposer moitié-moitié", "240 000 € chacun, si l'autre fait pareil."],
      ["Appeler le musée", "Personne n'aura l'or. Confiance des habitants +4 pour vous."],
    ],
    res(E, a, b) {
      if (a == 2) {
        usa(E, 4);
        return "Le musée expose le coffre. Votre nom figure sur la plaque, en petit.";
      }
      if (b == 2) return `${L(E)} a appelé le musée. L'or est derrière une vitre.`;
      if (a == 0 && b == 0) {
        paye(E, 20);
        return "Deux équipes de plongeurs se sont croisées au fond, à 3 h. Dans la confusion, le coffre a coulé plus bas. Tout le monde nie.";
      }
      if (a == 0) {
        if (b < 0 || b == 1) {
          paye(E, -420);
          usa(E, -2);
          return `420 000 € pour vous. ${b == 1 ? `${L(E)} vous avait proposé de partager. Il s'en souviendra.` : ""}`;
        }
      }
      if (b == 0) return `Vous proposiez de partager. ${L(E)} avait déjà plongé. Le coffre est vide.`;
      paye(E, -240);
      return "Moitié-moitié : 240 000 € chacun. Vous avez compté les pièces ensemble, deux fois.";
    },
  },
};
/* les élections, une année sur deux : miser sur la même personne la fait presque gagner, et oblige à partager */
SIT.elec = {
  hors: 1,
  t: "Les élections municipales",
  txt: (E) => "Trois candidats, et chacun vous a promis un hôpital plus beau. Votre soutien discret pèse lourd.",
  c: [
    ["Solange Kerbrat, « Tout pour le port »", "Favorite. Si elle gagne avec vous : 200 000 €."],
    ["Aimé Tromeur, « La santé d'abord »", "Outsider. S'il gagne avec vous : 350 000 €."],
    [
      "Le chat du port",
      "Candidat sérieux selon les sondages. S'il gagne avec vous : 500 000 €, et 2 points d'influence.",
    ],
  ],
  res(E, a, b, A, B, g) {
    const w = [4, 2.6, 1.2];
    for (const z of [a, b]) if (z >= 0) w[z] += 2.2;
    let r = g("el") * (w[0] + w[1] + w[2]),
      k = 0;
    while (k < 2 && (r -= w[k]) > 0) k++;
    const N = ["Solange Kerbrat est élue", "Aimé Tromeur est élu", "Le chat du port est élu"][k],
      m = [200, 350, 500][k] / (a == b ? 2 : 1);
    if (a != k)
      return `${N}.${b == k ? ` ${L(E)} avait misé dessus, et sourit beaucoup.` : " Personne ne l'avait vu venir."} Le nouveau conseil vous salue poliment.`;
    paye(E, -m);
    usa(E, 2);
    if (k == 2) points(E, a == b ? 1 : 2);
    return `${N}, avec votre soutien${a == b ? `, et celui de ${L(E)}. La somme est partagée` : ""} : ${e0(m)}.${k == 2 ? " Son premier arrêté porte sur le saumon." : ""}`;
  },
};
Object.assign(SIT, nouvelles({ paye, usa, soi, tut, fat, faute, points, prive, L, H, D, e0 }));
/* la longue durée vient après tout le reste : son rang ne change donc rien aux parties commencées */ const CLES =
  Object.keys(SIT).filter((k) => !SIT[k].hors);
Object.assign(SIT, tardives({ paye, usa, soi, tut, fat, faute, points, prive, L, H, D, e0 }));
/* l'ordre des situations est tiré une fois, le même pour les deux : aucune ne revient avant que toutes soient passées */
const TOUT = [...CLES, ...TARD];
const pioche = (E, n) => {
  if (n % 14 == 11) return "elec";
  /* les anciennes d'abord, dans leur ordre d'origine : une partie en cours n'en revoit aucune. Puis les nouvelles, puis toutes */ const V1 =
      CLES.filter((k) => !NEUVES.includes(k)),
    a = V1.length,
    b = NEUVES.length,
    c = TARD.length,
    m = n - a - b - c,
    [P, r, i] =
      n < a
        ? [V1, 0, n]
        : n < a + b
          ? [NEUVES, "n", n - a]
          : m < 0
            ? [TARD, "t", n - a - b]
            : [TOUT, 1 + Math.floor(m / TOUT.length), m % TOUT.length];
  return P.map((k, i) => [V.de1(E, "st" + r + "_" + i), k]).sort((x, y) => x[0] - y[0])[i][1];
};
/* sept par an, à des jours fixes, loin des appels à projets et du bilan */
const DATES = [28, 96, 128, 160, 222, 262, 322];
const moment = (E) => {
  const j = jour(E),
    i = DATES.indexOf(j % AN);
  /* une situation par trimestre. Les sept dates restent, pour que les parties en cours gardent leur ordre */ return i <
    0 ||
    i % 2 ||
    j < 20
    ? -1
    : Math.floor(j / AN) * DATES.length + i;
};
/* seul, une situation qui parle d'un service absent laisse sa place à une autre, jamais vue si possible. À deux, le tirage reste commun */
const mot2 = (S) =>
  [S.t, S.txt, S.v, S.res, JSON.stringify(S.c || ""), JSON.stringify(S.film || "")].map(String).join(" ");
function convient(E, n) {
  const k0 = pioche(E, n);
  if (E.duo) return k0;
  const d = D(E),
    vu = (d.siV ??= []),
    ok = (k) => requis(mot2(SIT[k])).every((z) => existe(E, z));
  let k = ok(k0) && !vu.includes(k0) ? k0 : null;
  if (!k) {
    const L = [...new Set(Array.from({ length: 60 }, (_, i) => pioche(E, n + i + 1)))].filter(ok);
    k = L.find((z) => !vu.includes(z)) || L[0] || k0;
  }
  vu.push(k);
  d.siV = vu.slice(-40);
  return k;
}
export const sujet = (E) => (!E.duo && D(E).si?.k) || pioche(E, D(E).sin ?? 0);
const actuelle = (E) => SIT[sujet(E)];
function denoue(E) {
  const d = D(E),
    s = d.si;
  if (!s || s.fini) return;
  const S = SIT[s.k],
    a = s.a ?? 1,
    b = s.b ?? -1;
  s.fini = 1;
  const A = s.A ?? 0,
    B = s.B ?? -99,
    w = S.v ? A > B || (A == B && V.de1(E, "eg" + s.n) < 0.5 == !!d.hote) : 0;
  const x = S.res(E, a, b, A, B, (k) => V.de1(E, "sg" + s.n + k), w);
  dit(E, x);
  d.der.t = S.t;
  E.ev.push(["duo", "suite"]);
}
const reponds = (E, c) => {
  const d = D(E),
    S = SIT[d.si.k],
    A = S.v ? Math.round(S.v(E, c) * 10) / 10 : 0;
  d.si.a = c;
  d.si.A = A;
  envoi(E, { k: "sit", n: d.si.n, c, A });
  const y = d.siL?.[d.si.n];
  if (y) {
    d.si.b = y.c;
    d.si.B = y.A;
  }
};

/* ---------- les défis : un pari entre les deux directeurs, sur trente jours */
const cum = (E, k) => E.passe.reduce((s, a) => s + (a[k] || 0), 0) + (E.an[k] || 0);
export const DEFI = {
  soins: { t: "Soigner le plus de patients", u: "patients", z: (E) => E.sorties, f: (E, z) => E.sorties - z, m: 1 },
  perdus: {
    t: "Perdre le moins de patients",
    u: "départs et transferts",
    z: (E) => cum(E, "partis") + E.transf,
    f: (E, z) => cum(E, "partis") + E.transf - z,
    m: -1,
  },
  attente: {
    t: "Faire attendre le moins aux urgences",
    u: "minutes",
    z: () => 0,
    f: (E) => Math.round(E.attU * 1440),
    m: -1,
  },
  repos: {
    t: "Avoir les équipes les plus reposées",
    u: "de fatigue",
    z: () => 0,
    f: (E) => Math.round(E.fm || 30),
    m: -1,
  },
};
export const MISES = [100, 250, 500];
export const peutDefi = (E) => {
  const d = D(E);
  return d.de
    ? "Un défi est déjà en cours."
    : d.dp > E.t - 12
      ? "Votre défi attend sa réponse."
      : (d.dr0 || -99) > E.t - 20
        ? "Laissez-lui le temps de respirer."
        : "";
};
export function propose(E, k, mise) {
  const d = D(E);
  if (peutDefi(E) || !M.peutPayer(E, mise)) return null;
  d.dp = E.t;
  envoi(E, { k: "defi", m: k, s: mise });
  return `Défi envoyé à ${d.lui}.`;
}
const ouvreDefi = (E, m, s) => {
  D(E).de = { m, s, f: E.t + 30, z: DEFI[m].z(E) };
};
function finDefi(E) {
  const d = D(E),
    x = d.de;
  if (!x) return;
  if (x.v == null && E.t >= x.f) {
    x.v = DEFI[x.m].f(E, x.z);
    envoi(E, { k: "dval", v: x.v });
  }
  if (x.v != null && d.deL != null) {
    const F = DEFI[x.m],
      g = (x.v - d.deL) * F.m;
    d.de = null;
    const l = d.deL;
    d.deL = null;
    d.dr0 = E.t;
    const r = `${x.v} ${F.u}, contre ${l}`;
    if (g > 0) {
      paye(E, -x.s);
      points(E, 1);
      dit(E, `Défi gagné : ${r}. ${d.lui} vous verse ${e0(x.s)}, sans un mot. Et 1 point d'influence.`);
    } else if (g < 0) {
      paye(E, x.s);
      dit(E, `Défi perdu : ${r}. Vous versez ${e0(x.s)} à ${d.lui}, qui recompte.`);
    } else dit(E, `Défi nul : ${r}. Chacun garde son argent, et son avis.`);
    E.ev.push(["duo", "suite"]);
  }
}

/* ---------- les gages du perdant : un an, visibles chez les deux, sans effet sur le jeu */
export const GAGES = {
  nom: {
    t: "Rebaptiser son hôpital",
    x: "Un nom farfelu de votre choix. Le vrai revient dans un an.",
    l: (E, g) => `Votre hôpital s'appelle désormais « ${g.v} ».`,
  },
  statue: {
    t: "Une statue dorée dans la mer",
    x: "Devant son hôpital. Elle salue les bateaux.",
    l: (E) =>
      `${L(E)} vous offre une statue dorée, plantée dans la mer devant votre hôpital. Elle salue les bateaux. Personne ne sait qui elle représente.`,
  },
  canard: {
    t: "Un canard géant",
    x: "Amarré devant son hôpital, et visible de partout.",
    l: (E) => `${L(E)} vous offre un canard de six mètres. Il est amarré devant chez vous pour un an.`,
  },
  rose: {
    t: "Ses urgences en rose",
    x: "Du toit au trottoir.",
    l: (E) => `Vos urgences sont repeintes en rose, aux frais de ${L(E)}.`,
  },
  banderole: {
    t: "Une banderole sur son toit",
    x: "« Ici, les goélands sont prioritaires », en grandes lettres.",
    l: (E) =>
      `Une banderole flotte au-dessus de vos urgences : « Ici, les goélands sont prioritaires ». Elle est offerte par ${L(E)}.`,
  },
};
export const choixGages = (E) => {
  const an = D(E).pal.at(-1)?.an || 1;
  return Object.keys(GAGES)
    .map((k, i) => [V.de1(E, "gg" + an + i), k])
    .sort((a, b) => a[0] - b[0])
    .slice(0, 3)
    .map((z) => z[1]);
};
const net = (s) =>
  String(s || "")
    .replace(/[<>&"\\]/g, "")
    .trim()
    .slice(0, 26);
export function gage(E, k, v) {
  const d = D(E);
  if (d.gaD !== d.pal.at(-1)?.an || !GAGES[k]) return null;
  v = net(v);
  if (k == "nom" && !v) return null;
  d.gaD = 0;
  d.gaL = { k, v };
  if (k == "nom") {
    d.hLV = d.hL;
    d.hL = v;
  }
  envoi(E, { k: "gage", g: k, v });
  O.note(E, `Votre gage : ${min(GAGES[k].t)}.`);
  return "Le gage est en route.";
}
/* un nouveau classement efface les gages de l'an passé */
export function nouvelAn(E, p) {
  const d = D(E);
  if (d.hV) {
    d.hM = d.hV;
    d.hV = 0;
  }
  if (d.hLV) {
    d.hL = d.hLV;
    d.hLV = 0;
  }
  d.gaM = d.gaL = null;
  d.gaD = p.moi > p.lui ? p.an : 0;
  d.ec = (d.ec || 0) * 0.5;
}

/* ---------- les messages */
export const RECU = {
  sit(E, m) {
    const d = D(E);
    (d.siL ??= {})[m.n] = { c: m.c, A: m.A };
    for (const n in d.siL) if (n < m.n - 2) delete d.siL[n];
    if (d.si?.n == m.n && !d.si.fini) {
      d.si.b = m.c;
      d.si.B = m.A;
    }
  },
  defi(E, m) {
    const d = D(E);
    if (!DEFI[m.m] || d.de) return envoi(E, { k: "dnon" });
    d.dq = { m: m.m, s: lim(+m.s || 100, 50, 500) };
    V.pose(E, "duo_defi");
  },
  doui(E, m) {
    ouvreDefi(E, m.m, m.s);
    D(E).dp = 0;
    dit(E, `${D(E).lui} relève le défi : ${min(DEFI[m.m].t)}, pendant trente jours.`);
  },
  dnon(E) {
    D(E).dp = 0;
    D(E).dr0 = E.t;
    dit(E, `${D(E).lui} refuse le défi. Vous le racontez à qui veut l'entendre.`);
  },
  dval(E, m) {
    D(E).deL = m.v;
  },
  gage(E, m) {
    const d = D(E);
    if (!GAGES[m.g]) return;
    d.gaM = { k: m.g, v: net(m.v) };
    if (m.g == "nom") {
      d.hV = d.hM;
      d.hM = net(m.v);
    }
    E.ev.push(["duo", "gage"]);
    O.note(E, GAGES[m.g].l(E, d.gaM));
  },
  double(E) {
    const d = D(E);
    d.dbl = E.t + 120;
  },
  espfin(E) {
    D(E).esp = 0;
    dit(E, `${D(E).lui} a mis votre espion dehors, avec son plateau.`);
  },
  maire(E, m) {
    const d = D(E);
    if (m.v) gagneMaire(E);
    else dit(E, `Le maire a failli changer de camp. Un dîner chez ${d.hL} l'a retenu.`);
  },
  vas(E) {
    V.conf(E, "med", 4);
    V.effet(E, "usa", 4, 150);
    const x = E.bats.find((z) => z.k == "chir" && z.ok) || E.bats[0];
    x.m++;
    dit(E, `Retournement : la professeure Vasseur quitte ${D(E).hL} et vient chez vous. Avec onze cartons.`);
    E.ev.push(["duo", "suite"]);
  },
  pari(E, m) {
    const d = D(E);
    d.paL = m;
  },
};
const gagneMaire = (E) => {
  V.effet(E, "usa", 4, 150);
  M.verse(E, 180, "Aide du maire");
  dit(
    E,
    "Retournement : le maire change de camp, et choisit le vôtre. 180 000 € de la commune, et confiance des habitants +4 pendant cinq mois.",
  );
  E.ev.push(["duo", "suite"]);
};

/* ---------- chaque jour */
export function passe(E) {
  const d = D(E),
    j = jour(E),
    qj = j % AN;
  if (d.pjR == j) return;
  d.pjR = j;
  const S = d.R && O.scores(E);
  if (S && qj > 40) {
    const g = PG.actif(E) ? (100 * (S[1].v - S[0].v)) / Math.max(60, S[0].v + S[1].v) : S[1].v - S[0].v;
    d.ec = (d.ec || 0) + (g - (d.ec || 0)) * 0.05;
  }
  const n = moment(E);
  if (n >= 0 && (d.sin ?? -1) < n && TR.tourDe(E, n)) {
    d.sin = n;
    d.si = { n, k: convient(E, n), t: j };
    const y = d.siL?.[n];
    if (y) {
      d.si.b = y.c;
      d.si.B = y.A;
    }
    V.pose(E, "duo_sit");
  }
  if (d.si && !d.si.fini && ((d.si.a != null && d.si.b != null) || j > d.si.t + 30)) denoue(E);
  finDefi(E);
  /* la chirurgienne est réputée changeante : un indice, puis le départ si les médecins sont mieux en face */
  if (d.vas) {
    const x = E.t - d.vas;
    if (x > 45 && !d.vaI) {
      d.vaI = 1;
      dit(
        E,
        "La professeure Vasseur trouve le café tiède. Elle a demandé l'heure du prochain bateau. La confiance de vos médecins décidera.",
      );
    }
    if (x > 75) {
      d.vas = 0;
      d.vaI = 0;
      if ((d.R?.med ?? 50) > E.conf.med + 2) {
        const b = E.bats.find((z) => z.k == "chir" && z.m > 0) || E.bats.find((z) => z.m > 1);
        if (b) b.m--;
        V.conf(E, "med", -2);
        envoi(E, { k: "vas" });
        dit(E, `Retournement : la professeure Vasseur part chez ${d.hL}. Elle a repris son stylo.`);
      } else dit(E, "La professeure Vasseur reste. Le café a été changé.");
    }
  }
  /* l'habitué de la cafétéria */
  if (d.espV && j >= d.espV) {
    d.espV = 0;
    V.pose(E, "duo_double");
  }
  if (d.dbl && !d.dbI && E.t > d.dbl - 110) {
    d.dbI = 1;
    dit(E, "Votre espion porte des chaussures neuves. Elles sont très chères.");
  }
  if (d.dbl && E.t > d.dbl) d.dbl = d.dbI = 0;
  /* le maire suit le vent, puis le contraire du vent */
  if (qj == 226 && ecart(E) < -7 && !(E.tri && E.tri.f != TR.principal(E))) {
    V.pose(E, "duo_maire");
  }
  if (qj == 258 && d.mai) {
    const ret = d.mai == 2 && prive(E, "ma" + j) < 0.6;
    d.mai = 0;
    envoi(E, { k: "maire", v: ret ? 0 : 1 });
    if (ret) dit(E, "Le maire reste votre ami. Le dîner était très bon.");
    else {
      V.conf(E, "usa", -2);
      dit(E, `Retournement : le maire soutient maintenant ${d.hL}. Il parle d'équilibre.`);
    }
  }
  /* les affaires jamais découvertes remontent avant le classement */
  if (qj == 300 && d.sec > 0) dit(E, "Quelqu'un fouille vos poubelles, avec méthode et un carnet.");
  if (qj == 314 && d.sec > 0 && !(E.tri && E.cartes.some((c) => c.k == "duo_archive"))) {
    d.sec = 0;
    V.pose(E, "duo_archive");
  }
  /* la dernière ligne droite */
  if (qj == 326 && (!E.tri || E.tri.f == TR.principal(E))) V.pose(E, "duo_pari");
  if (qj == 354) {
    const p = d.pa;
    d.pa = 0;
    if (p) {
      let v = 0,
        x = "";
      if (p == "gros") {
        const ok = prive(E, "pr" + j) < 0.5;
        v = ok ? gain(E)[0] : -gain(E)[1];
        x = ok
          ? `Vos portes ouvertes font salle comble : +${v} points d'influence.`
          : `Il a plu sur vos portes ouvertes, et le buffet a glissé dans le port : ${v} points d'influence.`;
        O.tous(E, { k: "pari", ok: ok ? 1 : 0 });
      } else if (p == "contre") {
        d.pc = j + 4;
      }
      if (v) {
        points(E, v);
        dit(E, x);
        E.ev.push(["duo", "suite"]);
      }
    }
  }
  if (d.pc && (d.paL || j >= d.pc)) {
    const y = d.paL;
    d.pc = 0;
    if (!y) dit(E, `${d.lui} n'a rien tenté. Votre pari contre lui tombe à l'eau.`);
    else {
      const v = y.ok ? -2 : 4;
      points(E, v);
      dit(
        E,
        y.ok
          ? `${d.lui} a réussi son pari. Vous aviez misé contre lui : ${String(v).replace("-", "−")} points d'influence.`
          : `${d.lui} a raté son pari, et vous aviez misé dessus : +${v} points d'influence.`,
      );
    }
    E.ev.push(["duo", "suite"]);
  }
  if (qj == 360 && d.paL && !d.pc) d.paL = 0;
}
const gain = (E) => {
  const e = ecart(E);
  return e > 6 ? [8, 3] : e < -6 ? [3, 5] : [5, 4];
};
/* un coup secret peut frapper son auteur */
export const RETOUR = [0.16, 0.08, 0.03];
export function retourne(E, c) {
  const d = D(E);
  if (prive(E, "rt" + jour(E)) >= RETOUR[d.prud]) return 0;
  c.f(E);
  dit(E, `Retournement : vos complices se sont trompés d'adresse. « ${c.t} » : c'est arrivé chez vous.`);
  E.ev.push(["duo", "suite"]);
  return 1;
}

export const CARTE = {
  duo_sit: {
    t: (E) => actuelle(E).t,
    j: 9,
    d: 1,
    sit: 1,
    txt: (E) => `${actuelle(E).txt(E)} ${L(E)} répond en même temps que vous, sans voir votre choix.`,
    c: [0, 1, 2].map((i) => ({
      t: (E) => actuelle(E).c[i][0],
      e: (E) => actuelle(E).c[i][1],
      f: (E) => {
        reponds(E, i);
        return `C'est décidé. La suite quand ${L(E)} aura répondu.`;
      },
    })),
  },
  duo_defi: {
    t: "Un défi",
    j: 10,
    d: 1,
    txt: (E) => {
      const x = D(E).dq || { m: "soins", s: 100 };
      return `${L(E)} vous défie pendant trente jours : ${min(DEFI[x.m].t)}. Le perdant verse ${e0(x.s)} au gagnant, qui prend aussi 1 point d'influence.`;
    },
    c: [
      {
        t: "Relever le défi",
        e: "Le compteur part aujourd'hui.",
        f: (E) => {
          const x = D(E).dq;
          envoi(E, { k: "doui", m: x.m, s: x.s });
          ouvreDefi(E, x.m, x.s);
          return "Défi relevé. Vos équipes sont prévenues, avec un tableau blanc.";
        },
      },
      {
        t: "Refuser",
        e: "Il le racontera.",
        f: (E) => {
          envoi(E, { k: "dnon" });
          D(E).dr0 = E.t;
          return "Vous avez beaucoup de travail. C'est ce que vous répondez.";
        },
      },
    ],
  },
  duo_double: {
    t: "L'habitué de la cafétéria",
    j: 9,
    d: 0,
    txt: (E) =>
      `Un homme déjeune seul chez vous depuis un mois. Il note tout, même le dessert. Il pourrait travailler pour ${L(E)}.`,
    c: [
      {
        t: "Le retourner",
        e: "40 000 €. Le prochain coup secret de l'autre sera pris sur le fait.",
        f: (E) => {
          M.verse(E, -40);
          envoi(E, { k: "double" });
          return "Il accepte, contre un salaire et un café gratuit. Il note maintenant pour vous.";
        },
      },
      {
        t: "Le mettre dehors",
        e: "Gratuit. L'autre ne verra plus vos comptes.",
        f: (E) => {
          envoi(E, { k: "espfin" });
          return "Il est parti avec son plateau.";
        },
      },
      { t: "Le laisser finir son dessert", e: "C'est peut-être un client.", f: () => "Il a repris de la tarte." },
    ],
  },
  duo_maire: {
    t: "Le maire a déjeuné avec l'autre",
    j: 10,
    d: 1,
    txt: (E) =>
      `Vous êtes en tête, et le maire aime l'équilibre. Il a déjeuné avec ${L(E)}. Vous l'avez appris par la boulangère.`,
    c: [
      {
        t: "L'inviter à dîner sur votre toit",
        e: "60 000 €. Six chances sur dix de le garder.",
        f: (E) => {
          M.verse(E, -60);
          D(E).mai = 2;
          return "Le maire a repris du dessert. C'est bon signe, ou il avait faim.";
        },
      },
      {
        t: "Laisser faire",
        e: "Il changera de camp dans un mois.",
        f: (E) => {
          D(E).mai = 1;
          return "Vous aviez un hôpital à diriger.";
        },
      },
    ],
  },
  duo_archive: {
    t: "Un ancien complice vend ses souvenirs",
    j: 9,
    d: 1,
    txt: (E) =>
      `Il a gardé des photos de vos mauvais coups, et le numéro de ${L(E)}. L'année se termine dans sept semaines.`,
    c: [
      {
        t: "Acheter les photos",
        e: "130 000 €. Trois fois sur quatre, il n'en a pas de double.",
        f: (E) => {
          M.verse(E, -130);
          if (prive(E, "ar" + jour(E)) < 0.25) {
            O.une(E, "photo");
            return "Il avait un double. Le journal aussi, maintenant.";
          }
          return "Vous brûlez les photos sur le toit. La fumée sent la victoire.";
        },
      },
      {
        t: "Tout avouer avant lui",
        e: "2 points d'influence de moins. L'affaire s'arrête là.",
        f: (E) => {
          faute(E, 2);
          return "La salle de presse a applaudi, un peu surprise.";
        },
      },
      {
        t: "Tout nier",
        e: "Gratuit. Une chance sur deux de perdre 5 points d'influence.",
        f: (E) => {
          if (prive(E, "ni" + jour(E)) < 0.5) {
            faute(E, 5);
            usa(E, -3);
            return "Vous niez. Derrière vous, l'écran projette les photos.";
          }
          return "Vous niez avec un tel calme que lui-même a des doutes.";
        },
      },
    ],
  },
  duo_pari: {
    t: "La dernière ligne droite",
    j: 12,
    d: 0,
    txt: (E) => {
      const g = D(E).ec || 0;
      return `L'année se termine dans cinq semaines. ${g > 3 ? `${L(E)} est devant, mais rien n'est joué.` : g < -3 ? `Vous êtes devant. ${L(E)} n'a pas dit son dernier mot.` : "Vous êtes au coude à coude."}`;
    },
    c: [
      {
        t: "Rester prudent",
        e: "Rien à gagner, rien à perdre.",
        f: () => "Vous surveillez la ligne d'arrivée sans courir.",
      },
      {
        t: "De grandes portes ouvertes",
        e: (E) =>
          `Une chance sur deux : +${gain(E)[0]} points d'influence, ou −${gain(E)[1]}. L'hôpital en retard gagne plus et perd moins.`,
        f: (E) => {
          D(E).pa = "gros";
          return "Les invitations sont parties. Il ne reste qu'à prier pour le temps. Résultat dans deux semaines.";
        },
      },
      {
        t: "Miser contre l'autre",
        e: "S'il tente un pari et le rate : +4 points d'influence. S'il le réussit : −2.",
        f: (E) => {
          D(E).pa = "contre";
          return "Votre enveloppe est chez la boulangère, fermée.";
        },
      },
    ],
  },
};

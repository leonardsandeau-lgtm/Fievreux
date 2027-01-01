/* Les curiosités : des choses étranges qui passent près de l'hôpital, une à la fois. Seul, on les attrape d'un clic. À deux, le premier qui clique décide de la suite.
   Tout est inventé pour s'amuser. Aucune ne vise un patient, un défunt ou un proche. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as TR from "./trio.js";
const D = (E) => E.duo,
  lui = (E) => D(E)?.lui || "la clinique",
  eux = (E) => D(E)?.hL || "la clinique du port",
  AN = 364;
let O = null;
export const relie = (o) => (O = o);
export const dit = (E, t) => (D(E) ? O.dit(E, t) : E.ev.push(["dit", t]));

/* ce que vaut un choix. a : argent en milliers d'euros. usa, soi, med, tut : confiance. fat : fatigue pendant trois semaines. L : la même chose chez l'autre, avec la phrase qu'il lira */
const NOM = {
    usa: "Confiance des habitants",
    soi: "Confiance des soignants",
    med: "Confiance des médecins",
    tut: "Confiance de l'ARS",
  },
  sg = (v) => (v > 0 ? `+${v}` : `−${-v}`);
const decrit = (x, lu) =>
  [
    x.a ? (x.a > 0 ? `${x.a} 000 € pour vous.` : `${-x.a} 000 €.`) : lu ? "" : "Gratuit.",
    ...Object.keys(NOM)
      .filter((k) => x[k])
      .map((k) => `${NOM[k]} ${sg(x[k])}.`),
    x.fat ? `Fatigue ${sg(x.fat)} pendant trois semaines.` : "",
  ]
    .filter(Boolean)
    .join(" ");
const applique = (E, x, ti) => {
  if (x.a) M.verse(E, x.a, ti);
  for (const k in NOM) if (x[k]) V.conf(E, k, x[k]);
  if (x.fat) V.effet(E, "fat", x.fat, 21);
};

/* d : durée en secondes. l : sol, mer ou ciel. s : ce qui est dit à la première, deuxième, troisième apparition. c : [choix, valeur, suite] */
export const CUR = {
  vache: {
    t: "Une vache sur la pelouse",
    d: 30,
    l: "sol",
    s: [
      "Elle broute devant l'hôpital. Son étiquette indique une ferme à quarante kilomètres.",
      "La vache est revenue. Elle connaît maintenant le chemin, et une amie.",
      "Elles sont trois. L'une d'elles regarde le tableau des gardes.",
    ],
    c: [
      [
        "La raccompagner à la ferme",
        { a: -5, usa: 2 },
        "Le fermier vous remercie avec douze litres de lait et une facture de carburant.",
      ],
      [
        "La garder pour tondre la pelouse",
        { a: 15, soi: 1 },
        "Le contrat de jardinage est suspendu. La vache a accepté un temps partiel.",
      ],
      [
        (E) => `Lui montrer le chemin de ${eux(E)}`,
        { L: { fat: 2, x: "Une vache s'est installée sur votre pelouse. Quelqu'un lui a donné votre adresse." } },
        "Elle est partie d'un bon pas. Elle semblait savoir où elle allait.",
      ],
    ],
  },
  ballons: {
    t: "Une pluie de ballons",
    d: 24,
    l: "rive",
    s: [
      "Un camion de ballons de gymnastique s'est renversé sur la colline. Ils arrivent.",
      "Le même camion, le même virage. Le chauffeur dit que la route a bougé.",
      "Le chauffeur a démissionné. Les ballons, eux, continuent.",
    ],
    g: { a: 25, soi: 1 },
    r: "Vous récupérez trente ballons encore gonflés. La salle de rééducation du port vous les rachète.",
  },
  rein: {
    t: "Un rein géant dans le ciel",
    d: 30,
    l: "ciel",
    s: [
      "Un rein gonflable de douze mètres s'est détaché d'un congrès de médecins.",
      "Le rein s'est encore échappé. Le congrès avait pourtant acheté une corde.",
      "Cette fois, le rein a pris de la hauteur. Les organisateurs parlent d'un départ volontaire.",
    ],
    c: [
      [
        "Le rendre au congrès",
        { a: 30, med: 1 },
        "Les congressistes applaudissent debout. Ils avaient déjà perdu le foie.",
      ],
      [
        "L'attacher à votre toit",
        { usa: 3, soi: -1 },
        "On le voit depuis la mer. Les bateaux s'en servent pour s'orienter.",
      ],
      [
        (E) => `Le laisser dériver vers ${eux(E)}`,
        {
          L: {
            usa: -2,
            x: "Un rein gonflable de douze mètres s'est posé sur votre parking. Le congrès refuse de se déplacer.",
          },
        },
        "Le vent était bon. Vous n'avez rien fait, et c'est exactement ce que vous direz.",
      ],
    ],
  },
  canard: {
    t: "Un canard de quatre mètres",
    d: 30,
    l: "mer",
    s: [
      "Un canard en plastique géant remonte la côte, suivi par sept vrais canetons.",
      "Le canard est de retour. Les canetons ont grandi, et ont invité des collègues.",
      "La préfecture maritime lui a attribué un numéro d'immatriculation.",
    ],
    g: { usa: 2 },
    r: "Vous guidez toute la famille jusqu'au port. La photo fait le tour de la ville.",
  },
  dino: {
    t: "Un dinosaure cherche l'accueil",
    d: 26,
    l: "sol",
    s: [
      "C'est un bénévole déguisé. Il vient animer un goûter, et s'est trompé d'étage, de jour et de bâtiment.",
      "Le dinosaure est revenu. Le costume se ferme par derrière, et il est seul depuis mardi.",
      "Il a maintenant un badge. Personne ne sait qui l'a signé.",
    ],
    c: [
      ["L'accompagner jusqu'au goûter", { usa: 3 }, "Le goûter est un succès. Il n'a pas pu tenir son gobelet."],
      [
        "L'embaucher pour la fête du personnel",
        { a: -20, soi: 4 },
        "Les équipes ont dansé jusqu'à minuit. Lui aussi, mais lentement.",
      ],
      [
        (E) => `Lui indiquer ${eux(E)}`,
        { L: { soi: -1, usa: -1, x: "Un dinosaure attend à votre accueil. Il affirme avoir rendez-vous." } },
        "Il a remercié d'un petit geste du bras. Le seul possible.",
      ],
    ],
  },
  robot: {
    t: "Un robot livreur a perdu le nord",
    d: 28,
    l: "sol",
    s: [
      "Il transporte quatre pizzas et tourne en rond. Il demande la rue des Tilleuls à une poubelle.",
      "Le robot est revenu. Il a encore les quatre pizzas.",
      "Il a enfin livré les pizzas. À la poubelle.",
    ],
    c: [
      ["Le remettre sur la bonne route", { usa: 2 }, "La rue des Tilleuls dîne enfin. Elle avait commandé en mars."],
      [
        "Partager les pizzas avec l'équipe de garde",
        { soi: 3 },
        "Quatre pizzas, onze soignants. La négociation a été exemplaire.",
      ],
      [
        "Garder le robot",
        { a: -10, fat: -2 },
        "Il porte désormais les plateaux. Il demande toujours la rue des Tilleuls.",
      ],
    ],
  },
  galion: {
    t: "Un galion en vue",
    d: 34,
    l: "mer",
    s: [
      "Le musée de la marine essaie son galion. Le capitaine demande la permission d'accoster en criant.",
      "Le galion repasse. Le capitaine a gardé le costume, et le vocabulaire.",
      "Le galion hisse un pavillon blanc. Le bar est vide.",
    ],
    c: [
      [
        "Inviter l'équipage à la cafétéria",
        { a: -10, usa: 3 },
        "Ils ont payé en pièces d'or. Elles étaient en chocolat.",
      ],
      [
        "Échanger des vivres contre leur publicité",
        { a: 20, usa: -1 },
        "Le galion porte votre nom sur sa voile pour trois jours.",
      ],
      [
        (E) => `Leur désigner ${eux(E)}`,
        {
          L: {
            a: -20,
            x: "Un galion a tiré trois salves de confettis sur votre façade. Le nettoyage est à votre charge : 20 000 €.",
          },
        },
        "« À l'abordage ! » Vous avez agité un mouchoir.",
      ],
    ],
  },
  sousmarin: {
    t: "Un sous-marin fait surface",
    d: 28,
    l: "mer",
    s: [
      "Le commandant ouvre la trappe et demande si c'est bien le nord.",
      "Le même sous-marin. Le commandant assure qu'il visite.",
      "Le commandant a loué un appartement en ville. Le sous-marin est mal garé.",
    ],
    g: { tut: 2, a: 15 },
    r: "Vous lui prêtez une boussole. La marine vous envoie une lettre de remerciement, classée confidentielle.",
  },
  iceberg: {
    t: "Trois manchots sur un glaçon",
    d: 32,
    l: "mer",
    s: [
      "Le zoo du littoral avait confié leur piscine à une entreprise de déménagement.",
      "Les manchots sont revenus par leurs propres moyens. Ils ont apprécié.",
      "Ils ont amené des bagages.",
    ],
    c: [
      ["Rappeler le zoo", { usa: 2, a: 10 }, "Le zoo verse une récompense. Les manchots ont salué en rang."],
      [
        "Les loger dans la chambre froide des cuisines",
        { soi: 3, a: -10 },
        "La cuisine n'a jamais été aussi bien surveillée. Il manque un peu de poisson.",
      ],
      [
        (E) => `Pousser le glaçon vers ${eux(E)}`,
        {
          L: {
            a: -10,
            soi: -1,
            x: "Trois manchots se sont installés dans votre cuisine. Ils refusent le menu : 10 000 € de poisson.",
          },
        },
        "Le courant a fait le reste. Surtout le courant.",
      ],
    ],
  },
  soucoupe: {
    t: "Un objet volant très bien éclairé",
    d: 26,
    l: "haut",
    s: [
      "Un drone de spectacle a échappé à son pilote. Il a emporté un distributeur de boissons.",
      "Le drone est revenu. Il a rendu le distributeur, mais gardé la monnaie.",
      "Le drone survole maintenant l'hôpital chaque semaine. Il a trouvé une place sur le toit.",
    ],
    g: { a: 20, usa: 1 },
    r: "Vous récupérez le distributeur en vol. Il fonctionne mieux qu'avant.",
  },
  gelule: {
    t: "Une montgolfière en forme de gélule",
    d: 34,
    l: "ciel",
    s: [
      "À bord, deux visiteurs médicaux distribuent des stylos à la ville entière.",
      "La gélule repasse. Il leur reste onze mille stylos.",
      "Les stylos ne marchent pas. La montgolfière, très bien.",
    ],
    c: [
      ["Refuser les stylos", { tut: 3 }, "La loi encadre ce genre de cadeau. L'ARS a apprécié la distance."],
      [
        "Demander un baptême de l'air pour les équipes",
        { soi: 3, tut: -1 },
        "Le service entier a vu l'hôpital d'en haut. Le toit a besoin d'un coup de peinture.",
      ],
    ],
  },
  glacier: {
    t: "Un camion de glaces en fuite",
    d: 28,
    l: "sol",
    s: [
      "Le frein à main a cédé. Le vendeur court derrière, un cornet dans chaque main.",
      "Le camion s'est encore échappé. Le vendeur a pris du souffle.",
      "Le vendeur a renoncé à courir. Il attend que le camion revienne.",
    ],
    c: [
      [
        "Offrir une glace à tout le monde",
        { a: -15, soi: 3, usa: 1 },
        "Quinze minutes de calme absolu dans tout l'hôpital.",
      ],
      [
        "Lui louer un emplacement",
        { a: 30, fat: 1 },
        "La musique du camion passe toutes les sept minutes. Les équipes la chantent en dormant.",
      ],
    ],
  },
  phoque: {
    t: "Un phoque sur une place réservée",
    d: 28,
    l: "sol",
    s: [
      "Il occupe la place du directeur, et tient un ballon sur le nez.",
      "Le phoque est revenu. Il a apporté son propre ballon.",
      "Son nom est maintenant peint sur la place.",
    ],
    c: [
      ["Le ramener à la mer", { usa: 3 }, "Il a plongé sans un regard. Vous avez gardé le ballon."],
      ["Lui laisser la place", { soi: 3 }, "Vous vous garez plus loin. Les équipes ont trouvé cela très digne."],
      [
        (E) => `L'appeler depuis le parking ${D(E) ? "d'en face" : "de la clinique"}`,
        { L: { usa: -1, fat: 1, x: "Un phoque occupe votre place de parking. Il vous a regardé dans les yeux." } },
        "Il a traversé la route au passage piéton.",
      ],
    ],
  },
  pieuvre: {
    t: "Une pieuvre qui range",
    d: 30,
    l: "mer",
    s: [
      "Elle sort de l'eau tout ce que la ville y a jeté : un cône, un parapluie, une chaise de réunion.",
      "La pieuvre a retrouvé trois autres chaises. Elle constitue une salle.",
      "Elle a organisé une réunion. Elle était la seule à lever la main, mais huit fois.",
    ],
    g: { a: 15, soi: 2 },
    r: "Vous récupérez la chaise. C'était la vôtre, disparue pendant l'inventaire.",
  },
  trombe: {
    t: "Une trombe pleine de sardines",
    d: 24,
    l: "mer",
    s: [
      "Le vent a aspiré un banc de poissons. La météo parle d'averses isolées, et de sardines.",
      "Une deuxième trombe. Le poissonnier du port a porté plainte contre le ciel.",
      "Les goélands ont installé des chaises longues.",
    ],
    g: { a: 20, usa: 1 },
    r: "Vous ouvrez les parapluies à l'envers. La cantine sert des sardines pendant trois jours.",
  },
  lama: {
    t: "Un lama en salle d'attente",
    d: 28,
    l: "sol",
    s: [
      "C'est un lama de médiation. Il est en avance, et n'aime pas qu'on le lui dise.",
      "Le lama est de retour. Il a été bien noté.",
      "Il a désormais une fiche de poste. Elle tient en un mot : lama.",
    ],
    c: [
      [
        "Organiser une visite dans les services",
        { usa: 2, soi: 2, a: -15 },
        "Tout le monde a souri. Le lama a mangé deux plannings.",
      ],
      [
        "Le recevoir en entretien",
        { med: 2 },
        "Il a écouté pendant une heure, sans interrompre. Les médecins le veulent en réunion.",
      ],
      [
        (E) => `Le recommander à ${lui(E)}`,
        {
          L: {
            soi: -2,
            x: "Un lama s'est présenté avec une lettre de recommandation. Il a craché sur le règlement intérieur.",
          },
        },
        "Votre lettre était élogieuse, et presque vraie.",
      ],
    ],
  },
  bonhomme: {
    t: "Un bonhomme de neige très inquiet",
    d: 28,
    l: "sol",
    s: [
      "Il tient debout, malgré la saison. Quelqu'un a laissé un ventilateur et une rallonge.",
      "Il est revenu, avec des lunettes de soleil.",
      "Il a pris une assurance.",
    ],
    g: { soi: 2, a: 10 },
    r: "C'était l'équipe technique. Elle testait la nouvelle machine à glace, avec beaucoup de sérieux.",
  },
  lit: {
    t: "Un lit s'envole",
    d: 30,
    l: "ciel",
    s: [
      "Un interne a accroché vingt ballons à son lit de garde. Il dort encore.",
      "L'interne a recommencé. Il a ajouté une ceinture.",
      "Il a déposé un plan de vol.",
    ],
    c: [
      ["Le ramener doucement", { soi: 3 }, "Il s'est réveillé en demandant si c'était son tour."],
      [
        "Le laisser dormir jusqu'à midi",
        { fat: -2 },
        "Toutes les équipes ont compris le message. Les plannings sont relus.",
      ],
    ],
  },
  crabe: {
    t: "Un crabe de deux mètres",
    d: 28,
    l: "sol",
    s: [
      "C'est une sculpture mécanique du carnaval. Personne ne trouve l'interrupteur.",
      "Le crabe a été réparé. Il marche maintenant aussi de travers dans l'autre sens.",
      "L'interrupteur était dessous depuis le début.",
    ],
    c: [
      ["Chercher l'interrupteur", { a: 15, usa: 1 }, "Le comité du carnaval vous rembourse, et vous réserve un char."],
      [
        "Le poster à l'entrée du parking",
        { a: 25, usa: -1 },
        "Plus aucune voiture mal garée. Plus beaucoup de voitures non plus.",
      ],
      [
        (E) => `Le tourner vers ${eux(E)}`,
        { L: { fat: 2, x: "Un crabe mécanique fait le tour de votre hôpital, de côté. Les équipes l'enjambent." } },
        "Il avance de travers. Il a fallu viser à côté.",
      ],
    ],
  },
  train: {
    t: "Le petit train touristique s'est perdu",
    d: 30,
    l: "sol",
    s: [
      "Le guide commente votre local à poubelles depuis dix minutes. Les touristes prennent des photos.",
      "Le train est revenu. Le local à poubelles est passé en première page de la brochure.",
      "Il y a désormais un arrêt, un horaire, et du retard.",
    ],
    c: [
      [
        "Improviser une visite guidée",
        { usa: 4, fat: 1 },
        "Le guide a pris des notes. Vous finissez dans la brochure, entre le phare et le casino.",
      ],
      ["Lui vendre des sandwichs", { a: 25 }, "Quarante sandwichs, et un porte-clés échangé contre une carte postale."],
      [
        (E) => `Lui conseiller ${eux(E)}`,
        {
          L: {
            fat: 1,
            usa: -1,
            x: "Le petit train touristique fait le tour de votre chaufferie. Le guide pose des questions précises.",
          },
        },
        "Vous avez parlé d'un point de vue exceptionnel sur leur chaufferie.",
      ],
    ],
  },
};
export const NB = Object.keys(CUR).length;

/* ---------- le tirage : aucune ne revient avant que toutes soient passées */
const etat = (E) => (E.cz ??= { i: 0, r: 20, p: 55, n: {}, sac: [] });
export const encours = (E) => E.cz?.a || null;
export const texteDe = (E, k) => CUR[k].s[Math.min(CUR[k].s.length, E.cz.n[k] || 1) - 1];
const montre = (E, i, k) => {
  const C = etat(E);
  C.i = i;
  C.n[k] = (C.n[k] || 0) + 1;
  C.r = 0;
  C.a = { i, k, r: 0 };
  E.ev.push(["curio", k]);
};
function tire(E) {
  const C = etat(E);
  if (!C.sac.length) {
    C.sac = Object.keys(CUR);
    for (let i = C.sac.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [C.sac[i], C.sac[j]] = [C.sac[j], C.sac[i]];
    }
    if (C.sac.at(-1) == C.der) C.sac.unshift(C.sac.pop());
  }
  const k = (C.der = C.sac.pop());
  C.p = 240 + Math.random() * 150;
  montre(E, C.i + 1, k);
  if (D(E)) O.tous(E, { k: "cu", i: C.i, c: k });
}

/* ---------- à chaque image, en vraies secondes. libre : rien d'autre ne demande l'attention des deux joueurs */
export function tic(E, dt, libre) {
  const C = etat(E),
    a = C.a;
  if (!a) {
    C.r += dt;
    if (libre && C.r > C.p && E.t > 6 && (!D(E) || (E.tri ? TR.chef(E) : D(E).hote))) tire(E);
    return;
  }
  a.r += dt;
  if ((a.m != null || (E.tri && a.l != null)) && !a.fin) {
    a.w -= dt;
    if ((E.tri ? Object.keys(a.L || {}).length + (a.m != null) == 3 : a.l != null) || a.w <= 0) tranche(E);
  }
  if (a.fin ? a.r > a.fin : a.r > CUR[a.k].d) {
    C.a = null;
    C.r = 0;
  }
}
export function clique(E) {
  const a = encours(E);
  if (!a || a.fin || a.m != null || a.l != null) return 0;
  a.m = a.r;
  a.w = 1.3;
  if (D(E)) O.tous(E, { k: "cuc", i: a.i, m: a.m });
  else tranche(E);
  return 1;
}
function tranche(E) {
  const a = E.cz.a,
    duo = D(E),
    R3 = E.tri ? TR.rangs(E, (k) => (k == E.tri.moi ? (a.m == null ? -1e9 : -a.m) : -(a.L?.[k] ?? 1e9))) : null,
    g = R3 ? R3[0].l < 0 : a.m != null && (a.l == null || a.m < a.l || (a.m == a.l && duo.hote));
  a.fin = a.r + 2.5;
  if (duo) {
    const an = M.annee(E),
      s = duo.cuS?.an == an ? duo.cuS : (duo.cuS = { an, m: 0, l: 0 });
    if (R3) {
      const S = (s.S ??= {}),
        k = R3[0].k;
      S[k] = (S[k] || 0) + 1;
      s.m = S[E.tri.moi] || 0;
      s.l = Math.max(...E.tri.L.map((l) => S[l.k] || 0));
    } else s[g ? "m" : "l"]++;
  }
  const c = CUR[a.k];
  if (!g) {
    dit(
      E,
      `${c.t} : ${R3 ? TR.nomDe(E, R3[0].k) : duo.lui} a été plus rapide${a.m != null ? `, de ${(a.m - a.l).toLocaleString("fr", { maximumFractionDigits: 1, minimumFractionDigits: 1 })} seconde` : ""}.`,
    );
    return;
  }
  E.ev.push(["cug"]);
  if (c.c) {
    E.cuC = { k: a.k };
    TR.avec(E, TR.principal(E), () => V.pose(E, "curio"));
  } else {
    applique(E, c.g, "Curiosité");
    dit(E, `${texteDe(E, a.k)} ${c.r} ${decrit(c.g, 1)}`);
  }
}
/* la fin de l'année : qui en a attrapé le plus */
export function passe(E) {
  const d = D(E),
    q = Math.floor(E.t) % AN,
    s = d?.cuS;
  if (!s || s.fini || q < 346 || s.an != M.annee(E)) return;
  s.fini = 1;
  if (s.m == s.l) return;
  const g = s.m > s.l;
  if (E.tri) {
    const r = TR.rangs(E, (k) => s.S?.[k] || 0);
    if (r[0].v == r[1].v) return;
    if (g) O.points(E, 3);
    return dit(
      E,
      `Curiosités attrapées cette année : ${r.map((z) => `${z.l < 0 ? "vous" : TR.nomDe(E, z.k)}, ${z.v}`).join(" ; ")}. 3 points d'influence pour ${g ? "vous" : TR.nomDe(E, r[0].k)}.`,
    );
  }
  if (g) O.points(E, 3);
  dit(
    E,
    g
      ? `Vous avez attrapé ${s.m} curiosités cette année, contre ${s.l} pour ${d.lui} : 3 points d'influence.`
      : `${d.lui} a attrapé ${s.l} curiosités cette année, contre ${s.m} pour vous : 3 points d'influence pour ${d.hL}.`,
  );
}

export const RECU = {
  cu(E, m) {
    if (CUR[m.c]) montre(E, m.i, m.c);
  },
  cuc(E, m) {
    const a = encours(E);
    if (!a || a.i != m.i || a.fin) return;
    if (E.tri) {
      (a.L ??= {})[D(E).k] = +m.m || 0;
      a.l = Math.min(...Object.values(a.L));
      a.w ??= 1.3;
      return;
    }
    a.l = +m.m || 0;
    if (a.m == null) tranche(E);
  },
  cuL(E, m) {
    const c = CUR[m.c]?.c?.[m.i]?.[1]?.L;
    if (!c) return;
    applique(E, c, CUR[m.c].t);
    dit(E, `${c.x} ${decrit({ ...c, a: 0 }, 1)}`);
    E.ev.push(["duo", "suite"]);
  },
};
const ch = (E, i) => CUR[E.cuC?.k || "vache"].c?.[i],
  val = (z) => (z[1].L ? null : z[1]);
export const CARTE = {
  curio: {
    t: (E) => CUR[E.cuC.k].t,
    j: 14,
    d: 0,
    txt: (E) => texteDe(E, E.cuC.k),
    c: [0, 1, 2].map((i) => ({
      si: (E) => !!ch(E, i),
      t: (E) => {
        const z = ch(E, i);
        return z ? (typeof z[0] == "function" ? z[0](E) : z[0]) : "";
      },
      e: (E) => {
        const z = ch(E, i);
        return !z
          ? ""
          : val(z)
            ? decrit(z[1])
            : D(E)
              ? `Gratuit. ${lui(E)} devra s'en occuper.`
              : "Gratuit. Confiance des habitants +1.";
      },
      f: (E) => {
        const z = ch(E, i),
          k = E.cuC.k;
        if (z[1].L) {
          if (D(E)) O.envoi(E, { k: "cuL", c: k, i });
          else V.conf(E, "usa", 1);
        } else applique(E, z[1], CUR[k].t);
        return z[2];
      },
    })),
  },
};

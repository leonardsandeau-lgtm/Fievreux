/* Les grands projets : un seul à la fois, trois étapes, environ dix-huit mois. Études, chantier, ouverture.
   Chaque étape pose une question. Les réponses font la solidité du projet, donc ce qu'il apportera pour toujours.
   Repères réels dans SAVOIR, avec leur source. Coûts, durées et effets : réglages du jeu. Module de règles : aucun dessin importé. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as P from "./relations.js";
import * as RF from "./rapport.js";
import * as PG from "./partage.js";
import { DOSSIERS } from "./gens.js";
import { SERV } from "./donnees.js";
const AN = 364,
  lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  eur = (k) =>
    k >= 1000
      ? `${(k / 1000).toLocaleString("fr", { maximumFractionDigits: 2 })}\u00a0M€`
      : `${Math.round(k)}\u00a0000\u00a0€`,
  pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
export const DEBUT = 2 * AN,
  ETUDE = 170,
  ESSAI = 80;
const cf = (k, nom, n) => ({
    t: `Confiance ${nom} à ${n}`,
    v: (E) => `${Math.round(E.conf[k])} aujourd'hui`,
    ok: (E) => E.conf[k] >= n,
  }),
  sv = (...K) => ({
    t: K.map((k) => SERV[k].nom).join(", "),
    v: () => "pas encore ouvert",
    ok: (E) => K.every((k) => E.bats.some((b) => b.k == k && b.ok)),
  }),
  n8 = (n) => ({
    t: `${n} services ouverts`,
    v: (E) => `${E.bats.filter((b) => b.ok && b.k != "arb").length} aujourd'hui`,
    ok: (E) => E.bats.filter((b) => b.ok && b.k != "arb").length >= n,
  });
/* c : le chantier. ef : les effets d'un projet solide. an : le coût ou le gain par an */
export const GP = {
  g_village: {
    t: "Le village",
    c: "#d06a12",
    x: "Une place, une épicerie, un salon de coiffure et des maisons basses. Des personnes malades d'Alzheimer y vivent comme dans un village.",
    q: [["ger"], ["usa", "des habitants", 50]],
    k: 2400,
    an: 180,
    ef: [
      ["usa", 5],
      ["los", 0.95],
      ["p:chute", 0.92],
    ],
    e: "Confiance des habitants +5, séjours plus courts de 5 %, moins de chutes aux urgences.",
    j: 300,
    A: [
      "Le plan du village",
      "L'architecte propose des rues courtes et une place ronde. Les familles demandent si l'on peut y entrer sans badge.",
      [
        "Dessiner avec les familles",
        "Trois mois de réunions, et une vraie place.",
        18,
        0.05,
        "La place aura un banc face au nord. Personne ne sait pourquoi, tout le monde y tient.",
      ],
      [
        "Copier un village qui existe",
        "Rien à inventer. Rien d'imprévu non plus.",
        8,
        0,
        "Le plan est arrivé par courrier, avec la recette du far.",
      ],
      [
        "Aller au plus simple",
        "Moins cher, et un couloir de trop.",
        -12,
        -0.12,
        "L'architecte a rayé la fontaine, puis l'a redessinée plus petite.",
      ],
    ],
    B: [
      "L'épicerie du village",
      "Faut-il de vrais prix à l'épicerie ? Le comptable veut des tickets. L'équipe veut des sourires.",
      [
        "De vrais prix, un vrai porte-monnaie",
        "150 000 €. On compte, on se trompe, on recommence.",
        14,
        150,
        "Le premier ticket affiche quatre cafés et un ballon.",
      ],
      [
        "Tout est gratuit",
        "Simple. Trois personnes prennent trente yaourts.",
        4,
        0,
        "Le rayon des yaourts est réapprovisionné deux fois par jour.",
      ],
      [
        "Une fresque d'épicerie",
        "Peinte sur un mur. Personne n'est dupe.",
        -14,
        0,
        "Une dame a demandé à la fresque un kilo de pommes.",
      ],
    ],
    C: [
      "Les premiers jours",
      "Cent vingt habitants arrivent la même semaine, avec leurs meubles. La nuit, quelqu'un sort chercher son chien.",
      [
        "Doubler les équipes un mois",
        "220 000 €. Des visages connus, tout de suite.",
        16,
        220,
        "Le chien existait. Il attendait près de l'épicerie.",
      ],
      [
        "Arriver par petits groupes",
        "L'ouverture prend trois semaines de plus.",
        10,
        0,
        "Chaque maison a été fêtée. Il y a eu huit galettes.",
      ],
      [
        "Ouvrir comme prévu",
        "Les équipes feront au mieux.",
        -10,
        0,
        "Au bout d'un mois, le village a trouvé son rythme. L'équipe cherche encore le sien.",
      ],
    ],
    f: "Le village ouvre. Le premier habitant a demandé où se trouvait l'hôpital.",
  },
  g_mer: {
    t: "La boucle d'eau de mer",
    c: "#2f6fb5",
    x: "L'eau du port chauffe et rafraîchit l'hôpital. Un tuyau aspire, un échangeur travaille, un second tuyau rend l'eau.",
    q: [[8], ["tut", "de l'ARS", 48]],
    k: 2100,
    an: -160,
    ef: [
      ["ch", 0.95],
      ["usa", 2],
      ["fat", -1],
    ],
    e: "Frais de structure −5 %, 160 000 € d'énergie économisés par an, confiance des habitants +2, services plus frais en été.",
    j: 260,
    A: [
      "Où prendre l'eau ?",
      "À trente mètres, elle est tiède et pleine d'algues. À trois cents mètres, elle est stable, et le tuyau coûte plus cher.",
      [
        "Aller chercher l'eau au large",
        "Un tuyau long, et une température égale toute l'année.",
        18,
        0.15,
        "Le plongeur a rapporté les mesures, et un vélo.",
      ],
      [
        "Rester près du quai",
        "Moins cher. Il faudra nettoyer les filtres souvent.",
        0,
        0,
        "Les filtres ont déjà un surnom. Il est peu flatteur.",
      ],
      [
        "Demander aux pêcheurs",
        "Ils savent où passe le courant. Ils savent aussi le faire attendre.",
        12,
        0.03,
        "Réponse donnée au troisième café, sur une nappe en papier.",
      ],
    ],
    B: [
      "Une méduse dans l'échangeur",
      "Pendant les essais, la pression chute. Le technicien sort une méduse, puis une deuxième.",
      [
        "Poser une double grille",
        "190 000 €. Plus rien ne passe.",
        14,
        190,
        "Les méduses regardent la grille. La grille tient.",
      ],
      [
        "Un nettoyage chaque matin",
        "L'équipe technique se lève tôt.",
        4,
        0,
        "Le nettoyage est devenu une visite guidée. Des enfants viennent.",
      ],
      [
        "Attendre la fin de la saison",
        "La saison des méduses dure longtemps.",
        -14,
        0,
        "La saison est finie. Une autre a commencé.",
      ],
    ],
    C: [
      "La première mise en route",
      "Toutes les chaudières doivent s'arrêter une nuit. Si la boucle ne démarre pas, il fera quinze degrés au matin.",
      [
        "Garder une chaudière de secours",
        "210 000 €. Une nuit tranquille.",
        14,
        210,
        "La chaudière de secours n'a pas servi. Elle a été très applaudie.",
      ],
      [
        "Basculer un service à la fois",
        "Une semaine de travail de nuit pour l'équipe technique.",
        10,
        0,
        "Le dernier service a basculé un dimanche. Personne ne l'a senti, c'était le but.",
      ],
      [
        "Tout basculer d'un coup",
        "Rapide.",
        -12,
        0,
        "À quatre heures, il faisait dix-sept degrés. À six heures, vingt. Entre les deux, beaucoup de couvertures.",
      ],
    ],
    f: "La boucle d'eau de mer tourne. L'eau du port chauffe maintenant quatre étages et une réputation.",
  },
  g_entr: {
    t: "Le centre d'entraînement",
    c: "#c22d25",
    x: "Une tour à fumée, une rue reconstituée, un faux bloc et une ambulance qui ne part jamais. Pompiers et soignants s'y exercent ensemble.",
    q: [
      ["urg", "bloc"],
      ["soi", "des soignants", 50],
    ],
    k: 2000,
    an: 90,
    ef: [
      ["soi", 3],
      ["los", 0.98],
      ["usa", 2],
    ],
    cs: 1,
    e: "Une équipe de plus dans toutes les crises, pour toujours. Confiance des soignants +3, des habitants +2, séjours −2 %.",
    j: 240,
    A: [
      "Pompiers et soignants, même plan",
      "Les pompiers veulent une tour de quatre étages. Les soignants veulent une salle avec un robinet qui marche.",
      [
        "Un plan commun, écrit à deux",
        "Des réunions mixtes. On y apprend beaucoup de sigles.",
        18,
        0.06,
        "Le plan est signé par un capitaine et une cadre de santé. La tour a un robinet.",
      ],
      [
        "Chacun son aile",
        "Personne ne se gêne. Personne ne se croise.",
        0,
        0,
        "Deux ailes, deux cafetières, un seul tuyau d'arrosage.",
      ],
      [
        "La tour d'abord",
        "Elle se voit de loin.",
        -8,
        -0.05,
        "La tour se voit du port. La salle au robinet viendra plus tard.",
      ],
    ],
    B: [
      "La fumée d'essai",
      "La première fumée d'exercice est partie vers la vieille ville. Quarante habitants ont appelé les pompiers. Ils étaient déjà là.",
      [
        "Prévenir le quartier avant chaque essai",
        "Une affiche, une sirène, un café offert. 120 000 €.",
        14,
        120,
        "Le quartier vient maintenant regarder. Un monsieur donne des notes.",
      ],
      [
        "Une fumée plus légère",
        "Moins visible, donc moins vraie.",
        2,
        0,
        "L'exercice ressemble à un matin de brouillard.",
      ],
      [
        "Continuer",
        "Les vrais incendies ne préviennent pas non plus.",
        -14,
        0,
        "Le standard a reçu quarante appels, puis un quarante et unième, pour féliciter.",
      ],
    ],
    C: [
      "Le premier exercice commun",
      "Un accident de car, douze faux blessés, et un vrai rhume. Qui commande ?",
      [
        "Le capitaine dehors, l'hôpital dedans",
        "140 000 €. Une ligne peinte au sol, et une semaine pour l'apprendre à tous.",
        16,
        140,
        "La ligne a été franchie une fois, par un faux blessé très concentré.",
      ],
      [
        "Une seule personne pour tout",
        "Rapide, si elle a dormi.",
        4,
        0,
        "Elle avait dormi. Elle ne dormira pas ce soir.",
      ],
      [
        "On verra sur place",
        "C'est ce que l'on dit d'habitude.",
        -12,
        0,
        "Deux personnes ont commandé. Les faux blessés ont voté.",
      ],
    ],
    f: "Le centre d'entraînement ouvre. Le mannequin a été réanimé onze fois le premier jour.",
  },
  g_aimant: {
    t: "La maison des soignants",
    c: "#197754",
    x: "Des salles pour apprendre, des bureaux pour chercher, une crèche et une cuisine ouverte la nuit. Le but : que l'on ait envie de venir, puis de rester.",
    q: [[8], ["soi", "des soignants", 55], ["fat"]],
    k: 2200,
    an: 240,
    ef: [
      ["rec", 1.12],
      ["soi", 4],
      ["fat", -3],
      ["usa", 1],
    ],
    e: "Candidats +12 %, confiance des soignants +4, fatigue −3, confiance des habitants +1.",
    j: 270,
    A: [
      "Ce qui manque vraiment",
      "Un questionnaire est revenu avec six cents réponses. La première demande des casiers qui ferment.",
      [
        "Suivre le questionnaire, dans l'ordre",
        "Les casiers d'abord, la salle de conférence ensuite.",
        20,
        0.05,
        "Les casiers ferment. Le taux de réponse au prochain questionnaire promet d'être excellent.",
      ],
      [
        "Demander à un cabinet",
        "Un diaporama très clair, 140 pages.",
        0,
        0.08,
        "La page 112 recommande des casiers qui ferment.",
      ],
      [
        "Faire comme les autres hôpitaux",
        "Une salle de sieste, un mur végétal.",
        -6,
        -0.05,
        "Le mur végétal a été arrosé. La salle de sieste sert de réserve.",
      ],
    ],
    B: [
      "La crèche ouvre-t-elle la nuit ?",
      "Un quart des équipes travaille la nuit. Une crèche de nuit coûte cher, et change la vie de celles et ceux qui l'attendent.",
      [
        "Ouvrir la crèche la nuit",
        "200 000 €. Aucune autre ne le fait dans la région.",
        18,
        200,
        "Onze enfants la première nuit. Dix ont dormi. Le onzième a tenu l'accueil.",
      ],
      [
        "Une nuit sur deux",
        "Un compromis, avec un calendrier compliqué.",
        2,
        0,
        "Le calendrier est affiché en quatre couleurs. Une cinquième est à l'étude.",
      ],
      ["Le jour seulement", "Comme partout.", -12, 0, "L'équipe de nuit a lu l'affiche en sortant, à sept heures."],
    ],
    C: [
      "Qui décide dans cette maison ?",
      "Un conseil des soignants demande à gérer le budget des formations. Le comptable demande un verre d'eau.",
      [
        "Leur confier le budget",
        "150 000 € à dépenser comme ils l'entendent.",
        16,
        150,
        "Le premier vote a porté sur la machine à café. Il a été unanime.",
      ],
      [
        "Un avis consultatif",
        "Ils parlent, vous décidez.",
        2,
        0,
        "L'avis fait trois pages. La dernière est très polie.",
      ],
      ["Garder la main", "Plus simple.", -14, 0, "La maison est belle. On y parle bas."],
    ],
    f: "La maison des soignants ouvre. Le premier cours affiche complet, la première sieste aussi.",
  },
};
export const KG = Object.keys(GP);
for (const k of KG) {
  const G = GP[k];
  DOSSIERS[k] = {
    t: G.t,
    x: G.x,
    av: {},
    cp: {},
    si: () => false,
    uni: 1,
    r: "",
    cc: ["", 0, {}],
    c: G.k,
    an: 0,
    ef: [],
    par: { t: "Grand projet", L: [], j: G.j, c: G.c, f: `${G.t} : les murs sont finis. Restent les premiers jours.` },
  };
}
const S = (E) => (E.grd ??= { fait: {}, n: 0 });
export const cours = (E) => E.grd?.k || null,
  fini = (E, k) => E.grd?.fait[k] ?? null;
export const conds = (k) =>
  GP[k].q.map((z) =>
    typeof z[0] == "number"
      ? n8(z[0])
      : z[0] == "fat"
        ? {
            t: "Fatigue moyenne sous 45",
            v: (E) => `${Math.round(E.fm || 30)} aujourd'hui`,
            ok: (E) => (E.fm || 30) < 45,
          }
        : z.length == 3
          ? cf(...z)
          : sv(...z),
  );
export const ouvert = (E) => E.t >= DEBUT;
const FR = 300;
export function empeche(E, k) {
  if (cours(E)) return "Un grand projet est déjà en cours.";
  if (!conds(k).every((c) => c.ok(E))) return "Il manque des conditions.";
  if (!M.peutPayer(E, FR)) return "La caisse ne permet pas les études.";
  return "";
}
export function lance(E, k) {
  if (!GP[k] || fini(E, k) != null || empeche(E, k) || !ouvert(E)) return null;
  M.investit(E, null, FR, `Études : ${GP[k].t.toLowerCase()}`);
  const g = S(E);
  Object.assign(g, { k, ph: 1, t0: E.t, f: E.t + ETUDE, so: 50, mu: 1, id: 0 });
  V.apprends(E, k);
  P.journal(E, `${GP[k].t} : études lancées.`, GP[k].c);
  return `${GP[k].t} : les études commencent. Six mois, puis le chantier.`;
}
export function abandonne(E) {
  const g = S(E);
  if (!g.k || g.ph != 1) return null;
  const k = g.k;
  g.k = 0;
  V.conf(E, "soi", -2);
  return `${GP[k].t} : dossier refermé. Les plans rejoignent l'étagère du bas.`;
}
export const solidite = (s) =>
  s >= 80 ? ["Très solide", 1.25] : s >= 58 ? ["Solide", 1] : s >= 38 ? ["Fragile", 0.7] : ["Bancal", 0.45];
const PTS = new Set(["fat", "tut", "soi", "med", "usa", "dot", "decl"]);
export const modifs = (E) =>
  E.grd
    ? KG.flatMap((k) => {
        const s = E.grd.fait[k];
        if (s == null) return [];
        const f = solidite(s)[1],
          G = GP[k];
        return [
          ...G.ef.map(([cle, v]) => ({ cle, v: PTS.has(cle) ? v * f : 1 + (v - 1) * f })),
          { cle: "dot", v: -(G.an < 0 ? G.an * f : G.an) },
        ];
      })
    : [];
/* le centre d'entraînement donne aussi une équipe de plus dans les crises (js/crises.js), sauf s'il est bancal */
const libre = (E) => !E.cartes?.length && !E.nuit && !E.noir && !E.inc && !E.cs;
export function passe(E) {
  if (!ouvert(E)) return;
  const g = S(E);
  if (!g.dit && libre(E) && E.t >= DEBUT + 20) {
    g.dit = 1;
    E.ev.push([
      "dit",
      "Les grands projets sont ouverts, sous « Faire tourner » : un an et demi de travail, un effet pour toujours.",
    ]);
  }
  if (!g.k || !libre(E)) return;
  const p = RF.listeP(E).find((z) => z.id == g.id && z.k == g.k);
  if (g.ph == 1 && E.t >= g.f && (g.at ?? 0) <= E.t) {
    g.at = E.t + 40;
    V.pose(E, "gp_a");
  } else if (g.ph == 2 && p && !p.att && !p.ok && E.t > p.f - GP[g.k].j * 0.5) {
    g.ph = 3;
    V.pose(E, "gp_b");
  } else if ((g.ph == 2 || g.ph == 3) && p?.ok) {
    g.ph = 4;
    V.pose(E, "gp_c");
  } else if (g.ph == 5 && E.t >= g.f) {
    const k = g.k,
      [n] = solidite(g.so);
    g.fait[k] = g.so;
    g.k = 0;
    g.n++;
    V.conf(E, "usa", 3);
    if (E.duo || E.riv?.R) PG.gagne(E, g.so >= 58 ? 4 : 2);
    E.ev.push(["dit", GP[k].f]);
    E.ev.push(["cug"]);
    P.journal(E, `${GP[k].t} : ouvert. ${n}, ${Math.round(g.so)} sur 100.`, GP[k].c);
  }
}
const Gk = (E) => GP[E.grd?.k] || GP.g_mer,
  plus = (E, n) => {
    const g = S(E);
    g.so = lim(g.so + n, 0, 100);
  },
  sg = (n) => (n > 0 ? `Solidité +${n}.` : n < 0 ? `Solidité −${-n}.` : ""),
  prixA = (E, i) => Math.round((Gk(E).k * (1 + Gk(E).A[2 + i][3])) / 10) * 10;
/* étape 1 : le plan retenu fixe le prix du chantier. Attendre reste possible */
const oa = (i) => ({
  t: (E) => Gk(E).A[2 + i][0],
  e: (E) => `${Gk(E).A[2 + i][1]} Chantier : ${eur(prixA(E, i))}. ${sg(Gk(E).A[2 + i][2])}`,
  si: (E) => !!E.grd?.k && M.peutPayer(E, prixA(E, i)),
  f: (E) => {
    const g = S(E),
      G = Gk(E);
    M.investit(E, null, prixA(E, i), `Chantier : ${G.t.toLowerCase()}`);
    plus(E, G.A[2 + i][2]);
    g.ph = 2;
    g.id = RF.obtient(E, g.k).id;
    return `${G.A[2 + i][4]} Choisissez l'emplacement sur la carte.`;
  },
});
const ob = (L, i, f) => ({
  t: (E) => Gk(E)[L][2 + i][0],
  e: (E) => `${Gk(E)[L][2 + i][1]} ${sg(Gk(E)[L][2 + i][2])}`,
  si: (E) => !Gk(E)[L][2 + i][3] || M.peutPayer(E, Gk(E)[L][2 + i][3]),
  f: (E) => {
    const o = Gk(E)[L][2 + i];
    if (o[3]) M.verse(E, -o[3], Gk(E).t);
    plus(E, o[2]);
    if (f) f(E);
    return o[4];
  },
});
const ouvre = (E) => {
  const g = S(E);
  g.ph = 5;
  g.f = E.t + ESSAI;
};
export const CARTE = {
  gp_a: {
    t: (E) => Gk(E).A[0],
    j: 28,
    d: 3,
    txt: (E) => Gk(E).A[1],
    c: [
      oa(0),
      oa(1),
      oa(2),
      {
        t: "Attendre un an",
        e: "Aucune dépense maintenant. Solidité −6.",
        f: (E) => {
          const g = S(E);
          plus(E, -6);
          g.f = E.t + 300;
          g.at = 0;
          return "Les études restent valables. Le projet attendra une meilleure année.";
        },
      },
    ],
  },
  gp_b: { t: (E) => Gk(E).B[0], j: 21, d: 1, txt: (E) => Gk(E).B[1], c: [0, 1, 2].map((i) => ob("B", i)) },
  gp_c: { t: (E) => Gk(E).C[0], j: 21, d: 1, txt: (E) => Gk(E).C[1], c: [0, 1, 2].map((i) => ob("C", i, ouvre)) },
};
export const SAVOIR = {
  g_village: [
    "Un village pour des malades d'Alzheimer",
    "Le Village landais Alzheimer, à Dax, a ouvert en 2020 pour 120 habitants. Sa construction a coûté 28,8 millions d'euros. Une étude de l'Inserm, encore partielle, relève des hospitalisations deux fois moins fréquentes qu'en maison de retraite.",
    "Département des Landes, communiqué du 17 novembre 2025",
  ],
  g_mer: [
    "Chauffer un hôpital avec la mer",
    "L'Hôpital européen de Marseille, 60 000 m², a signé en septembre 2025 son raccordement au réseau Thassalia, qui tire chaleur et fraîcheur de la mer. Environ 1 100 tonnes de CO2 évitées par an sont annoncées.",
    "Le Marin, 24 septembre 2025",
  ],
  g_aimant: [
    "Des hôpitaux où l'on veut travailler",
    "Aux États-Unis, un label distingue les hôpitaux qui retiennent leurs soignants. Sur 1,9 million de patients opérés, le risque de décès à trente jours y était plus bas de 7,7 %. Ces hôpitaux étaient déjà meilleurs avant le label : on ne sait pas s'il en est la cause.",
    "Friese et coll., Health Affairs, 2015",
  ],
  g_entr: [
    "S'entraîner à la crise",
    "Chaque hôpital français prépare un plan blanc, pour accueillir un grand nombre de victimes. Il doit aussi former son personnel à ces situations. Dans le jeu, le centre commun et ses effets sont inventés.",
    "Ministère de la Santé, Plan de gestion des tensions hospitalières et des situations sanitaires exceptionnelles",
  ],
};
/* ---------- la fiche */
const ETA = ["Études", "Chantier", "Ouverture"];
export function fiche(E, entete, voir) {
  const g = S(E),
    k = g.k;
  let s = entete("Grands projets", "#152a63");
  if (k) {
    const G = GP[k],
      p = RF.listeP(E).find((z) => z.id == g.id && z.k == k),
      n = g.ph == 1 ? 0 : g.ph < 4 ? 1 : 2,
      [mot] = solidite(g.so),
      r =
        g.ph == 1
          ? Math.max(1, Math.ceil((g.f - E.t) / 30.4))
          : g.ph == 5
            ? Math.max(1, Math.ceil((g.f - E.t) / 30.4))
            : p && !p.att
              ? Math.max(1, Math.ceil((p.f - E.t) / 30.4))
              : 0;
    return (
      s +
      `<section>${RF.image(E, k, p)}<h3>${G.t}</h3><p>${G.x}</p><div class="gpe">${ETA.map((t, i) => `<b class="${i < n ? "o" : i == n ? "i" : ""}">${t}</b>`).join("")}</div><p class="gr"><b>${mot}, ${Math.round(g.so)} sur 100.</b> ${p?.att ? "Choisissez l'emplacement sur la carte." : r ? `Étape suivante dans ${pl(r, "mois").replace("moiss", "mois")}.` : ""}</p><p>${G.e} Un projet fragile n'en donne qu'une partie.</p>${g.ph == 1 ? `<button class="bt g" data-gp="stop">Abandonner<small>Les études ne sont pas remboursées. Confiance des soignants −2.</small></button>` : ""}</section>`
    );
  }
  return (
    s +
    `<section><p>Un an et demi de travail, trois décisions, un effet pour toujours. Un seul à la fois.</p></section>${KG.map(
      (z) => {
        const G = GP[z],
          f = fini(E, z),
          no = empeche(E, z);
        if (f != null)
          return `<section><h3>${G.t}</h3><p><b>${solidite(f)[0]}, ${Math.round(f)} sur 100.</b> ${G.e}</p></section>`;
        return `<section class="gpp"><button class="gpt" data-gp="voir:${z}" aria-expanded="${voir == z}"><b>${G.t}</b><span>${eur(G.k + FR)}</span></button>${
          voir == z
            ? `${RF.image(E, z)}<p>${G.x}</p><p><b>${G.e}</b></p>${conds(z)
                .map((c) => {
                  const o = c.ok(E);
                  return `<div class="amf ${o ? "ok" : ""}"><b>${c.t}</b><span>${o ? "Rempli" : c.v(E)}</span></div>`;
                })
                .join(
                  "",
                )}<button class="bt" data-gp="lance:${z}" ${no ? "disabled" : ""}>Lancer les études, ${eur(FR)}<small>${no || `Puis environ ${eur(G.k)} de chantier. ${G.an > 0 ? `${eur(G.an)} par an ensuite.` : ""}`}</small></button>`
            : ""
        }</section>`;
      },
    ).join("")}`
  );
}

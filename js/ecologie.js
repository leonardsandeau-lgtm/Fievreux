/* La transition écologique : cinq chantiers, trois étapes chacun. On paie tout de suite, les habitudes changent lentement, le gain vient après.
   Chaque étape rencontre quelqu'un qui n'en veut pas. On peut expliquer, ou imposer : plus vite, moins bien accepté, et l'effet reste partiel.
   Droit (notes juridiques de la FHF, novembre 2026) : biodéchets triés à la source (C. env., L. 541-21-1) ; déchets à risque infectieux séparés dès la production (CSP, R. 1335-5 et s.) ;
   50 % de produits durables et de qualité dont 20 % bio (C. rural, L. 230-5-1), menu végétarien quotidien quand il y a plusieurs menus, sauf régimes particuliers (L. 230-5-6) ;
   bilan des émissions et plan de transition tous les trois ans au-delà de 250 agents (C. env., L. 229-25) ; bâtiments de plus de 1 000 m² : −40 % d'énergie en 2030 (CCH, L. 174-1).
   L'année 4 du jeu est 2026. Prix, vitesses, points et sanctions chiffrées : réglages du jeu. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as P from "./relations.js";
import * as MR from "./enmairie.js";
import * as VI from "./territoire.js";
const AN = 364,
  lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  jour = (E) => Math.floor(E.t),
  min = (s) => s.replace(/^./, (c) => c.toLowerCase()),
  pl = (n, m) => `${n} ${m}${n > 1 && !m.endsWith("s") ? "s" : ""}`,
  ouv = (E, k) => E.bats.some((b) => b.k == k && b.ok);
/* p : le poids dans la note. qui : ceux qu'il faut convaincre, et leur confiance. tr : ce que coûte le changement tant qu'il n'est pas adopté. n : [nom, texte, prix, gain par an, effets durables, en clair] */
export const AXES = {
  soins: {
    t: "Soigner avec moins",
    c: "#c22d25",
    p: 35,
    qui: "les médecins",
    cf: "med",
    tr: [
      ["ambu", 1.04],
      ["med", -1.5],
    ],
    trx: "Chirurgie 4 % plus lente, confiance des médecins −1,5.",
    n: [
      [
        "Fermer le réseau de protoxyde d'azote",
        "Le gaz fuit dans les tuyaux bien plus qu'il ne sert. Des bouteilles, au lit du patient, suffisent.",
        70,
        40,
        [],
        "40 000 € par an.",
      ],
      [
        "Des boîtes de chirurgie à la bonne taille",
        "Six pinces au lieu de vingt, et du matériel que l'on restérilise.",
        140,
        60,
        [],
        "60 000 € par an.",
      ],
      [
        "Prescrire juste",
        "Revoir chaque ordonnance avec un pharmacien : le bon médicament, la bonne durée.",
        160,
        90,
        [
          ["cv", 0.985],
          ["ei", 0.96],
        ],
        "90 000 € par an, dépenses médicales −1,5 %, 4 % d'accidents de soins en moins.",
      ],
    ],
  },
  ener: {
    t: "Rénover les bâtiments",
    c: "#f0b91e",
    p: 20,
    qui: "la caisse et les ouvriers",
    cf: "tut",
    inv: 1,
    tr: [["los", 1.012]],
    trx: "Des chambres fermées à tour de rôle : séjours 1,2 % plus longs.",
    n: [
      [
        "Régler le chauffage et l'éclairage",
        "Des sondes, des minuteries, et la fin des radiateurs ouverts sous une fenêtre ouverte.",
        120,
        70,
        [],
        "70 000 € par an.",
      ],
      [
        "Isoler les murs et changer les fenêtres",
        "Le gros du travail, chambre après chambre.",
        650,
        190,
        [["usa", 1]],
        "190 000 € par an, confiance des habitants +1.",
      ],
      [
        "Du soleil sur les toits, la mer pour la chaleur",
        "Des panneaux, et une pompe à chaleur qui prend l'eau du port.",
        1100,
        260,
        [["ch", 0.985]],
        "260 000 € par an, frais de structure −1,5 %.",
      ],
    ],
  },
  traj: {
    t: "Changer les trajets",
    c: "#23479a",
    p: 18,
    qui: "les agents en voiture",
    cf: "soi",
    tr: [
      ["rec", 0.97],
      ["fat", 1],
    ],
    trx: "3 % de candidats en moins, fatigue +1.",
    n: [
      [
        "Un abri à vélos et du covoiturage",
        "Quarante places couvertes, une pompe, et des trajets partagés entre collègues.",
        80,
        0,
        [["fat", -0.5]],
        "Fatigue −0,5.",
      ],
      [
        "Une navette électrique à l'heure des équipes",
        "À 6 h 15, 13 h 15 et 20 h 45. Les vraies heures.",
        170,
        -30,
        [
          ["rec", 1.03],
          ["fat", -1],
        ],
        "3 % de candidats en plus, fatigue −1. 30 000 € par an.",
      ],
      [
        "Moins de places de voiture, plus de trottoir",
        "Les places restent pour les patients, les nuits et les handicaps.",
        260,
        40,
        [
          ["usa", 1.5],
          ["soi", -1],
        ],
        "40 000 € par an, confiance des habitants +1,5, confiance des soignants −1.",
      ],
    ],
  },
  repas: {
    t: "Changer les repas",
    c: "#197754",
    p: 15,
    qui: "les patients et les cuisiniers",
    cf: "usa",
    tr: [["usa", -2]],
    trx: "Confiance des habitants −2.",
    n: [
      [
        "Un menu végétarien chaque jour",
        "En plus des autres. Les régimes prescrits ne changent pas.",
        40,
        10,
        [],
        "10 000 € par an.",
      ],
      [
        "La moitié de produits de qualité, dont un cinquième bio",
        "Avec les producteurs du canton, qui livrent à 5 h du matin.",
        120,
        -60,
        [["usa", 2]],
        "Confiance des habitants +2. 60 000 € par an.",
      ],
      [
        "Un menu végane bien fait",
        "Au choix, jamais imposé. La diététicienne garde la main pour les patients dénutris.",
        90,
        50,
        [["los", 0.995]],
        "50 000 € par an, séjours −0,5 %.",
      ],
    ],
  },
  dech: {
    t: "Trier les déchets",
    c: "#b9560f",
    p: 12,
    qui: "les équipes",
    cf: "soi",
    tr: [["fat", 1.5]],
    trx: "Fatigue +1,5.",
    n: [
      ["Les restes de repas à part", "Une poubelle de plus, pesée chaque soir.", 60, 20, [], "20 000 € par an."],
      [
        "Les déchets à risque vraiment séparés",
        "Les jeter avec le reste coûte cher. Jeter le reste avec eux aussi.",
        110,
        60,
        [],
        "60 000 € par an.",
      ],
      [
        "Une plateforme de réemploi",
        "Lits, fauteuils, écrans : on répare, on prête, on donne.",
        180,
        50,
        [
          ["usa", 1],
          ["tut", 1],
        ],
        "50 000 € par an, confiance des habitants et de l'ARS +1.",
      ],
    ],
  },
};
/* le chapitre s'ouvre au premier printemps */
export const DEBUT = 90;
export const KA = Object.keys(AXES);
export const eco = (E) => (E.eco ??= { n: {}, a: {}, b: -9999, vu: {}, ct: 0 });
export const lit = (E) => E.eco || { n: {}, a: {} };
export const niv = (E, k) => lit(E).n[k] || 0;
/* une étape imposée ne donne que quatre cinquièmes de son effet */
const acquis = (E, k) => {
  const x = lit(E),
    n = x.n[k] || 0;
  let s = 0;
  for (let i = 1; i <= n; i++) s += x.im?.[k + i] ? 0.8 : 1;
  const a = x.a[k];
  return s + (a ? (a.v / 100) * (a.im ? 0.8 : 1) : 0);
};
/* la note, sur cent */
export const note = (E) => Math.round(KA.reduce((s, k) => s + (AXES[k].p * acquis(E, k)) / 3, 0) * 10) / 10;
export const bilanOk = (E) => E.t - (lit(E).b ?? -9999) < 3 * AN;
/* la mairie : elle aide ou elle freine, selon sa couleur */
export const prix = (E, k, i = niv(E, k)) => Math.round((AXES[k].n[i][2] * (MR.couleur(E) == "v" ? 0.8 : 1)) / 10) * 10;
export function vitesse(E, k, im) {
  const A = AXES[k],
    c = E.conf[A.cf];
  return (
    (im ? 1.15 : 0.55) *
    lim(0.45 + c / 110, 0.5, 1.3) *
    (MR.couleur(E) == "v" ? 1.25 : 0.88) *
    (bilanOk(E) ? 1.12 : 1) *
    (E.par?.L?.some((p) => p.k == "u_eco" && p.ok) ? 1.2 : 1) *
    (k == "traj" ? 0.85 + 0.15 * VI.niv(E) : 1)
  );
}
export const encours = (E) => KA.filter((k) => lit(E).a[k]);
export const MAXC = 2;
export function empeche(E, k) {
  const n = niv(E, k),
    A = AXES[k];
  if (n > 2) return "Tout est fait.";
  if (lit(E).a[k]) return "";
  if (encours(E).length >= MAXC) return "Deux changements à la fois, pas plus : les équipes ont aussi des patients.";
  if (k == "soins" && n == 1 && !ouv(E, "bloc")) return "Il faut un bloc opératoire.";
  if (k == "soins" && n == 2 && !ouv(E, "log")) return "Il faut la pharmacie.";
  if (k == "repas" && !E.bats.some((b) => ["med", "chir", "ger", "mat"].includes(b.k) && b.ok))
    return "Personne ne dort encore ici, donc personne n'y dîne.";
  return M.peutPayer(E, prix(E, k)) ? "" : "La caisse ne le permet pas.";
}
export function lance(E, k, im) {
  if (!AXES[k] || niv(E, k) > 2 || lit(E).a[k] || empeche(E, k)) return null;
  const x = eco(E),
    A = AXES[k],
    s = A.n[niv(E, k)],
    c = prix(E, k);
  A.inv ? M.investit(E, null, c, s[0]) : M.verse(E, -c, s[0]);
  x.a[k] = { v: 0, im: im ? 1 : 0, t: E.t };
  if (im) {
    V.conf(E, A.cf, -3);
    const p = P.pol(E);
    p.ten = lim(p.ten + 6, 0, 100);
  }
  return im
    ? `${s[0]} : la note de service est partie. Elle a déjà trois annotations dans la marge.`
    : `${s[0]} : la première réunion a lieu jeudi. Il y aura des gâteaux.`;
}
/* une demi-journée de votre agenda : aller voir ceux qui résistent */
export const peutAller = (E, k) => !!lit(E).a[k] && P.pol(E).ag >= 1 && !(E.t < (lit(E).a[k].vu ?? -99) + 21);
export function va(E, k) {
  if (!peutAller(E, k)) return null;
  const x = eco(E),
    a = x.a[k];
  P.pol(E).ag--;
  a.vu = E.t;
  a.v = Math.min(99, a.v + 14);
  return {
    soins: "Vous avez passé la matinée au bloc. On vous a prêté un calot à fleurs.",
    ener: "Vous avez porté un casque de chantier pendant deux heures. Il est resté marqué.",
    traj: "Vous êtes venu à vélo. Il pleuvait. Le respect est immense.",
    repas: "Vous avez servi le déjeuner. Un patient vous a rendu l'assiette vide, un autre, l'assiette pleine.",
    dech: "Vous avez trié les poubelles d'un étage. Plus personne ne discute la couleur des sacs.",
  }[k];
}
export const PRIXB = 30;
export function bilan(E) {
  if ((bilanOk(E) && E.t - eco(E).b < 2.5 * AN) || !M.peutPayer(E, PRIXB)) return null;
  M.verse(E, -PRIXB, "Bilan des émissions");
  eco(E).b = E.t;
  return "Le bilan est publié, avec un plan de transition. Changements 12 % plus rapides, et trois ans de tranquillité avec la loi.";
}

/* ---------- ce que la loi demande à tous, partout. L'ARS suit, la même chose pour les deux hôpitaux */
export const LOIS = [
  {
    a: 2,
    t: "Un menu végétarien chaque jour",
    ok: (E) => acquis(E, "repas") >= 0.6 || !E.bats.some((b) => ["med", "chir", "ger", "mat"].includes(b.k) && b.ok),
    v: "repas",
  },
  { a: 2, t: "Les restes de repas triés à part", ok: (E) => acquis(E, "dech") >= 0.6, v: "dech" },
  {
    a: 3,
    t: "Un bilan des émissions de moins de trois ans, au-delà de 250 agents",
    ok: (E) => bilanOk(E) || E.bats.reduce((s, b) => s + b.s + b.m, 0) <= 250,
    v: "bilan",
  },
  {
    a: 4,
    t: "La moitié de produits de qualité, dont un cinquième bio",
    ok: (E) => acquis(E, "repas") >= 1.6,
    v: "repas",
  },
  { a: 4, t: "Les déchets à risque infectieux séparés", ok: (E) => acquis(E, "dech") >= 1.6, v: "dech" },
  { a: 8, t: "40 % d'énergie en moins dans les bâtiments", ok: (E) => acquis(E, "ener") >= 1.8, v: "ener" },
];
export const dues = (E, an = M.annee(E)) => LOIS.filter((l) => l.a <= an);
const REVUE = 322;
export const prochaineRevue = (E) => {
  const q = jour(E) % AN,
    an = M.annee(E),
    a = q < REVUE ? an : an + 1;
  return { an: Math.max(a, 2), j: (Math.max(a, 2) - 1) * AN + REVUE - jour(E) };
};
function revue(E) {
  const an = M.annee(E),
    L = dues(E, an),
    x = eco(E);
  if (!L.length) return;
  /* une partie commencée avant cette règle a une année pour s'y mettre */ if (x.g0 === an) {
    E.ev.push([
      "dit",
      "L'ARS annonce sa première revue écologique pour l'an prochain. La liste est dans l'écran Ville, onglet Écologie.",
    ]);
    return;
  }
  const F = L.filter((l) => !l.ok(E));
  x.rv = { an, f: F.length, n: L.length };
  if (!F.length) {
    V.conf(E, "tut", 3);
    M.verse(E, 80, "Fonds pour la transition");
    E.ev.push([
      "dit",
      `Revue écologique : tout ce que la loi demande est fait. Confiance de l'ARS +3, et 80 000 € pour la suite.`,
    ]);
    P.bouge(E, "castaing", 3, "La revue écologique était complète");
    return;
  }
  const a = Math.min(3, F.length) * 2,
    am = 30 * F.length;
  V.conf(E, "tut", -a);
  M.verse(E, -am, "Retards sur la loi, transition écologique");
  E.ev.push([
    "dit",
    `Revue écologique : ${pl(F.length, "retard")} sur ${L.length}. ${F.map((l) => l.t).join(". ")}. Confiance de l'ARS −${a}, et ${am} 000 € de frais.`,
  ]);
}

/* ---------- les effets : le prix du changement tant qu'il dure, puis le gain */
export function modifs(E) {
  if (!E.eco) return [];
  const L = [];
  for (const k of KA) {
    const A = AXES[k],
      n = niv(E, k),
      a = E.eco.a[k];
    if (a) {
      const r = 1 - a.v / 100;
      for (const [cle, v] of A.tr)
        L.push({ cle, v: ["ambu", "los", "rec", "cv", "ch"].includes(cle) ? 1 + (v - 1) * r : v * r });
    }
    for (let i = 0; i < n; i++) {
      const z = A.n[i],
        q = E.eco.im?.[k + (i + 1)] ? 0.8 : 1;
      if (z[3]) L.push({ cle: "dot", v: z[3] * (z[3] > 0 ? q : 1) });
      for (const [cle, v] of z[4]) L.push({ cle, v });
    }
  }
  return L;
}

/* ---------- chaque jour */
export function passe(E) {
  const x = eco(E),
    j = jour(E),
    q = j % AN,
    an = M.annee(E);
  if (x.j == j) return;
  x.j = j;
  if (x.g0 == null) {
    x.g0 = E.t > 120 && an > 1 ? an : 0;
    if (x.g0)
      E.ev.push([
        "dit",
        "Nouveau : la transition écologique. Tout est dans l'écran Ville, onglet Écologie. La première revue de l'ARS n'aura lieu que l'an prochain.",
      ]);
  }
  if (j == DEBUT)
    E.ev.push(["dit", "Nouveau : la transition écologique. Cinq chantiers, dans l'écran Ville, onglet Écologie."]);
  for (const k of KA) {
    const a = x.a[k];
    if (!a) continue;
    const d = vitesse(E, k, a.im);
    a.v += d;
    if (a.im && a.v < 60) V.conf(E, AXES[k].cf, -0.03);
    if (a.v >= 100) {
      delete x.a[k];
      x.n[k] = (x.n[k] || 0) + 1;
      if (a.im) (x.im ??= {})[k + x.n[k]] = 1;
      const s = AXES[k].n[x.n[k] - 1];
      E.ev.push(["dit", `${s[0]} : c'est entré dans les habitudes. ${s[5]}`]);
      P.journal(E, `${s[0]} : c'est fait.`, "#197754");
    }
  }
  if (q == REVUE && an > 1) revue(E);
  if (j >= x.ct && !E.cartes?.length && !E.nuit && !E.noir && !E.inc && !E.seul) {
    const L = Object.keys(CARTE).filter((c) => {
      const K = CARTE[c],
        a = x.a[K.ax];
      return a && a.v > 18 && a.v < 85 && !((x.vu[c] ?? -9999) > j - 700) && (!K.si || K.si(E));
    });
    if (L.length) {
      const c = L[Math.floor(V.de1(E, "ec" + j) * L.length)];
      x.vu[c] = j;
      x.ct = j + 70 + Math.floor(V.de1(E, "et" + j) * 40);
      V.pose(E, c);
    }
  }
}
const ad = (E, k, v) => {
    const a = eco(E).a[k];
    if (a) a.v = lim(a.v + v, 0, 99);
  },
  quart = (E, k, v) => {
    const q = (E.duo || E.riv)?.q;
    if (q && k in q) q[k] = lim(q[k] + v, -30, 70);
    else V.conf(E, "usa", v / 5);
  };
export const CARTE = {
  eco_andouille: {
    ax: "repas",
    t: "L'andouille du vendredi",
    j: 14,
    d: 1,
    txt: () =>
      "Bastien Lardon, charcutier aux halles, livre l'hôpital depuis trente ans. Il a posé devant votre bureau une andouille d'un mètre vingt, avec un ruban noir.",
    c: [
      {
        t: "Garder l'andouille, un vendredi sur deux",
        e: "Les halles +8 de soutien. Le changement ralentit.",
        f: (E) => {
          ad(E, "repas", -8);
          quart(E, "halles", 8);
          return "L'andouille est entrée au conseil des repas, avec voix consultative.";
        },
      },
      {
        t: "L'inviter à cuisiner le menu végétarien",
        e: "20 000 €. Une fois sur deux, il y prend goût.",
        f: (E) => {
          M.verse(E, -20);
          if (V.de1(E, "and" + jour(E)) < 0.55) {
            ad(E, "repas", 22);
            quart(E, "halles", 5);
            return "Sa saucisse de lentilles s'est vendue aux halles avant midi. Il refuse de donner la recette, même à lui-même.";
          }
          ad(E, "repas", 4);
          return "Il a mis du lard dans les lentilles. Par réflexe, dit-il.";
        },
      },
      {
        t: "Lui rendre l'andouille",
        e: "Le changement avance. Les halles −10 de soutien.",
        f: (E) => {
          ad(E, "repas", 12);
          quart(E, "halles", -10);
          return "Le retour a été filmé. L'andouille a sa page, avec plus d'abonnés que l'hôpital.";
        },
      },
    ],
  },
  eco_plateau: {
    ax: "repas",
    t: "Des plateaux reviennent pleins",
    j: 14,
    d: 1,
    txt: () =>
      "Le chef a mis des graines partout. Les patients âgés les rangent dans leur serviette, avec soin. La diététicienne a pesé les restes, et s'inquiète pour ceux qui mangent déjà peu.",
    c: [
      {
        t: "Écouter la diététicienne d'abord",
        e: "Les menus enrichis restent. Confiance des habitants +2, le changement ralentit.",
        f: (E) => {
          ad(E, "repas", -6);
          V.conf(E, "usa", 2);
          return "Beurre, crème et purée pour ceux qui en ont besoin. Les graines partent aux oiseaux du parc.";
        },
      },
      {
        t: "Faire goûter avant de servir",
        e: "25 000 €. Un comité de patients choisit les plats.",
        f: (E) => {
          M.verse(E, -25);
          ad(E, "repas", 16);
          return "Le comité a rejeté onze plats et adopté le douzième. C'était une soupe. Elle est excellente.";
        },
      },
      {
        t: "Tenir bon",
        e: "Gratuit. Confiance des habitants −3.",
        f: (E) => {
          ad(E, "repas", 10);
          V.conf(E, "usa", -3);
          return "Les pigeons du parc ont pris un kilo.";
        },
      },
    ],
  },
  eco_velos: {
    ax: "traj",
    t: "Un vélo dans l'ascenseur",
    j: 14,
    d: 1,
    txt: () =>
      "L'abri est plein. On trouve des vélos dans l'ascenseur, au vestiaire, et un tandem en salle de réunion. Le tandem est là depuis mardi.",
    c: [
      {
        t: "Agrandir l'abri",
        e: "45 000 €.",
        f: (E) => {
          M.verse(E, -45);
          ad(E, "traj", 18);
          return "Le nouvel abri a une pompe, un miroir et une plante. La plante a été volée, puis rendue.";
        },
      },
      {
        t: "Poser des bons d'enlèvement, très polis",
        e: "Gratuit. Confiance des soignants −2.",
        f: (E) => {
          V.conf(E, "soi", -2);
          ad(E, "traj", -6);
          return "« Votre vélo est charmant, mais il bloque un brancard. » Tout le monde a obéi, sauf le tandem.";
        },
      },
      {
        t: "Prendre vous-même le tandem",
        e: "Une demi-journée de votre agenda, avec Victor Salins à l'arrière.",
        si: (E) => P.pol(E).ag >= 1,
        f: (E) => {
          P.pol(E).ag--;
          P.bouge(E, "victor", 8, "Vous l'avez emmené en tandem");
          ad(E, "traj", 14);
          return "Le directeur des finances n'a pas pédalé dans la montée. Il a dit qu'il optimisait.";
        },
      },
    ],
  },
  eco_places: {
    ax: "traj",
    t: "La bataille du parking",
    j: 14,
    d: 1,
    si: (E) => niv(E, "traj") == 2,
    txt: () =>
      "Vingt places deviennent un trottoir et trois arbres. Force majeure a garé un camping-car à la place du premier arbre, et l'a décoré.",
    c: [
      {
        t: "Garder les places de nuit",
        e: "Tension −6. Le changement ralentit un peu.",
        f: (E) => {
          const p = P.pol(E);
          p.ten = lim(p.ten - 6, 0, 100);
          ad(E, "traj", -4);
          return "Le camping-car est parti. L'arbre a été planté le soir même, en silence.";
        },
      },
      {
        t: "Payer l'abonnement de transport à tous",
        e: "90 000 €.",
        f: (E) => {
          M.verse(E, -90);
          ad(E, "traj", 20);
          V.conf(E, "soi", 3);
          return "Les chauffeurs de bus connaissent maintenant tous les prénoms, et quelques diagnostics.";
        },
      },
      {
        t: "Planter l'arbre dans le camping-car",
        e: "Tension +8. La photo fait le tour du pays : confiance des habitants +4.",
        f: (E) => {
          const p = P.pol(E);
          p.ten = lim(p.ten + 8, 0, 100);
          V.conf(E, "usa", 4);
          ad(E, "traj", 8);
          return "Patrice Gomont l'arrose. Il nie.";
        },
      },
    ],
  },
  eco_pulls: {
    ax: "ener",
    t: "Le concours de pulls",
    j: 14,
    d: 1,
    txt: () =>
      "Les bureaux sont à 19 degrés, les chambres sont restées à 22. Les bureaux ont répondu par un concours de pulls. Le jury a froid.",
    c: [
      {
        t: "Participer",
        e: "Gratuit. Confiance des soignants +2.",
        f: (E) => {
          V.conf(E, "soi", 2);
          ad(E, "ener", 8);
          return "Votre pull portait l'organigramme. Il a perdu une manche au troisième pôle.";
        },
      },
      {
        t: "Régler chaque pièce",
        e: "40 000 €. Le changement avance.",
        f: (E) => {
          M.verse(E, -40);
          ad(E, "ener", 18);
          return "Le réglage a révélé une pièce inconnue, chauffée depuis 1994. On y a trouvé un ficus, magnifique.";
        },
      },
      {
        t: "Remettre 21 degrés",
        e: "Le changement recule. La fatigue baisse de 1.",
        f: (E) => {
          ad(E, "ener", -14);
          V.effet(E, "fat", -1, 60);
          return "Les pulls sont restés. Par goût, maintenant.";
        },
      },
    ],
  },
  eco_poubelles: {
    ax: "dech",
    t: "La septième poubelle",
    j: 14,
    d: 1,
    txt: () =>
      "Il y a maintenant sept couleurs de sacs. Un interne a passé onze minutes devant les poubelles avec un pot de yaourt et une cuillère. Il est reparti avec les deux.",
    c: [
      {
        t: "Supprimer trois couleurs",
        e: "Fatigue −1 pendant deux mois. Le tri est un peu moins fin.",
        f: (E) => {
          V.effet(E, "fat", -1, 60);
          ad(E, "dech", 10);
          return "Quatre couleurs. L'interne a pleuré, puis jeté le pot, du premier coup.";
        },
      },
      {
        t: "Former chaque étage, dix minutes, debout",
        e: "30 000 €.",
        f: (E) => {
          M.verse(E, -30);
          ad(E, "dech", 20);
          return "La formation tient sur une affiche. L'affiche est recyclable. Tout le monde a vérifié.";
        },
      },
      {
        t: "Ouvrir un concours entre étages",
        e: "Gratuit. Tout peut arriver.",
        f: (E) => {
          if (V.de1(E, "pou" + jour(E)) < 0.6) {
            ad(E, "dech", 18);
            return "La gériatrie gagne avec 300 grammes d'erreur. La chirurgie demande une contre-pesée.";
          }
          ad(E, "dech", -8);
          V.conf(E, "soi", -2);
          return "Un étage a caché ses déchets chez l'autre. L'enquête a duré plus longtemps que le concours.";
        },
      },
    ],
  },
  eco_gaz: {
    ax: "soins",
    t: "Le gaz qui fait rire",
    j: 14,
    d: 1,
    si: (E) => niv(E, "soins") == 0,
    txt: () =>
      "Le technicien a mesuré le réseau de protoxyde d'azote : presque tout part par les joints. Le docteur Vauquelin voudrait garder le robinet, « au cas où », et le montre avec tendresse.",
    c: [
      {
        t: "Lui laisser un robinet, sans tuyau",
        e: "Gratuit. Tout le monde est content.",
        f: (E) => {
          ad(E, "soins", 14);
          P.bouge(E, "vauquelin", 6, "Vous lui avez laissé le robinet");
          return "Le robinet est au mur, avec une plaque. Les internes le tournent pour se donner du courage.";
        },
      },
      {
        t: "Fermer tout, ce soir",
        e: "Le changement avance. Confiance des médecins −3.",
        f: (E) => {
          ad(E, "soins", 24);
          V.conf(E, "med", -3);
          return "Silence dans les gaines. On entend enfin les autres fuites.";
        },
      },
      {
        t: "Réparer les joints",
        e: "60 000 €, et tout recommencera dans deux ans.",
        f: (E) => {
          M.verse(E, -60);
          ad(E, "soins", -15);
          V.conf(E, "med", 2);
          return "Les joints sont neufs. Les anciens avaient l'âge du technicien, qui les a gardés.";
        },
      },
    ],
  },
  eco_boites: {
    ax: "soins",
    t: "La pince de trop",
    j: 14,
    d: 1,
    si: (E) => niv(E, "soins") == 1,
    txt: () =>
      "La nouvelle boîte de chirurgie contient six pinces. Un chirurgien en a toujours demandé vingt. On lui a demandé lesquelles servaient. Il a demandé à réfléchir.",
    c: [
      {
        t: "Compter ensemble pendant un mois",
        e: "Le changement avance. Une demi-journée de votre agenda.",
        si: (E) => P.pol(E).ag >= 1,
        f: (E) => {
          P.pol(E).ag--;
          ad(E, "soins", 22);
          return "Cinq pinces ont servi. La sixième a tenu une feuille de brouillon.";
        },
      },
      {
        t: "Garder une boîte de vingt, sous clé",
        e: "Confiance des médecins +2.",
        f: (E) => {
          V.conf(E, "med", 2);
          ad(E, "soins", 6);
          return "La boîte est sous clé. Personne n'a jamais demandé la clé.";
        },
      },
      {
        t: "Laisser chacun choisir",
        e: "Le changement recule.",
        f: (E) => {
          ad(E, "soins", -14);
          V.conf(E, "med", 3);
          return "Il existe désormais onze boîtes différentes. L'une contient un tire-bouchon.";
        },
      },
    ],
  },
};

/* ---------- l'écran */
const h = (s) => String(s).replace(/</g, "&lt;");
export function ecran(E, eur) {
  const N = note(E),
    L = dues(E),
    r = prochaineRevue(E),
    B = bilanOk(E),
    R = (E.duo || E.riv)?.R?.mq?.eco,
    c = MR.couleur(E);
  return `<div class="g2 gf pf ecl"><section class="pan"><div class="ecn"><b>${Math.round(N)}</b><span>sur 100${R != null ? `<br>${h((E.duo || E.riv).lui)} : ${Math.round(R)}` : ""}</span></div><p>On paie d'abord, les habitudes changent ensuite, le gain vient à la fin.${E.duo || E.riv?.R ? " La note compte dans le classement de l'année." : ""} ${c == "v" ? "La mairie écologiste aide : prix −20 %, changements plus rapides." : "La mairie, tournée vers le port, freine : changements plus lents."}</p>
 ${KA.map((k) => {
   const A = AXES[k],
     n = niv(E, k),
     a = lit(E).a[k],
     s = A.n[n],
     no = empeche(E, k);
   return `<div class="eca" style="--c:${A.c}"><h3>${A.t}<i>${[0, 1, 2].map((i) => `<i class="${i < n ? "o" : i == n && a ? "e" : ""}"></i>`).join("")}</i></h3>${a ? `<p><b>${s[0]}.</b> Adopté à ${Math.floor(a.v)} %. Il reste à convaincre ${A.qui}. D'ici là : ${min(A.trx)}</p><i class="jg"><i style="width:${a.v.toFixed(0)}%;background:${A.c}"></i></i><button class="bt" data-ec="va:${k}" ${peutAller(E, k) ? "" : "disabled"}>Y aller vous-même<small>${P.pol(E).ag < 1 ? "Votre agenda est plein." : peutAller(E, k) ? "Une demi-journée. Le changement avance d'un septième." : "Vous y étiez il y a peu."}</small></button>` : s ? `<p><b>${s[0]}.</b> ${s[1]} Ensuite : ${min(s[5])}</p>${no ? `<p><b>${no}</b></p>` : ""}<div class="sg"><button data-ec="lance:${k}:0" ${no ? "disabled" : ""}>Expliquer, ${eur(prix(E, k))}<small>${pl(Math.round(100 / vitesse(E, k, 0) / 7), "semaine")}</small></button><button data-ec="lance:${k}:1" ${no ? "disabled" : ""}>Imposer, ${eur(prix(E, k))}<small>${pl(Math.round(100 / vitesse(E, k, 1) / 7), "semaine")}, tension, effet réduit d'un cinquième</small></button></div>` : "<p>Tout est fait. Personne n'imagine plus revenir en arrière.</p>"}</div>`;
 }).join("")}</section>
 <section class="pan"><h2>Ce que la loi demande</h2><p>L'ARS le vérifie une fois par an, chez tout le monde. ${r.j > 0 ? `Prochaine revue dans ${pl(Math.max(1, Math.round(r.j / 7)), "semaine")}.` : ""}</p><div class="pv lo">${(L.length ? L : LOIS.filter((l) => l.a == 2)).map((l) => `<span>${l.t}</span><b class="${l.ok(E) ? "ok" : ""}">${l.ok(E) ? "fait" : "à faire"}</b>`).join("")}</div>${
   LOIS.some((l) => l.a > M.annee(E))
     ? `<p><b>Plus tard :</b> ${LOIS.filter((l) => l.a > M.annee(E))
         .map((l) => `${min(l.t)}, année ${l.a}`)
         .join(" ; ")}.</p>`
     : ""
 }
 <button class="co3" data-ec="bilan" ${(B && E.t - lit(E).b < 2.5 * AN) || !M.peutPayer(E, PRIXB) ? "disabled" : ""}><strong>${B ? "Bilan des émissions publié" : "Publier un bilan des émissions"}</strong><b>${eur(PRIXB)}</b><span>${B ? `Valable encore ${pl(Math.max(1, Math.round((lit(E).b + 3 * AN - E.t) / 30)), "mois")}. Changements 12 % plus rapides.` : "Obligatoire tous les trois ans au-delà de 250 agents. Changements 12 % plus rapides."}</span></button>
 <h3>D'où viennent les émissions</h3><p>La santé pèse plus de 8 % des émissions du pays. La moitié environ vient des médicaments et des dispositifs médicaux achetés. C'est pourquoi le premier chantier compte le plus dans la note.</p></section></div>`;
}
export function geste(E, s) {
  const [a, k, i] = s.split(":");
  return a == "lance" ? lance(E, k, +i) : a == "va" ? va(E, k) : a == "bilan" ? bilan(E) : null;
}
export const SAVOIR = {
  ecologie: [
    "Un hôpital et ses émissions",
    "Le système de santé produit plus de 8 % des émissions de gaz à effet de serre du pays, et environ la moitié vient des médicaments et des dispositifs médicaux achetés. Le cadre national vise 5 % de moins chaque année. Au bloc, 80 % du protoxyde d'azote partirait dans les fuites du réseau, et 20 % seulement servirait aux soins. Les anesthésistes recommandent de fermer ces réseaux. La loi demande aussi, dans les hôpitaux publics, des viandes et des poissons tous durables et de qualité.",
    "Ministère de la Santé, feuille de route de la planification écologique ; ARS Nouvelle-Aquitaine, d'après le Shift Project ; FHF, communiqué du 11 octobre 2024 sur le protoxyde d'azote et notes juridiques de novembre 2026",
  ],
};

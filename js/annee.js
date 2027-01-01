/* Le contexte de l'année : à partir de la deuxième année, chaque année change une règle pour tout le monde, et fixe un cap mesurable.
   Le même pour les deux joueurs, tiré du grain de la partie, sans retour avant que tous soient passés.
   Annoncé le 5 décembre, jugé le 10 décembre suivant. Effets, seuils et sommes : réglages du jeu.
   Réalité : la certification par la Haute Autorité de santé procède par visites et suit des patients pendant leur séjour (HAS, sixième cycle ouvert en 2025). */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as P from "./relations.js";
import * as EC from "./ecologie.js";
const AN = 364,
  jour = (E) => Math.floor(E.t),
  nf = (v) => v.toLocaleString("fr", { maximumFractionDigits: 1 }),
  e0 = (k) => `${nf(k)}\u00a0000\u00a0€`;
const vides = (E) => {
  let v = 0,
    n = 0;
  for (const b of E.bats)
    if (b.ok) {
      const c = M.cible(b, "S");
      n += c;
      v += Math.max(0, c - b.s);
    }
  return n ? (100 * v) / n : 0;
};
const attente = (E) => Math.round(E.attU * 1440),
  marge = (E) => (100 * M.resultat(E)) / Math.max(1, E.an.rec + E.an.dot);
/* m : l'effet sur l'année. ep : l'épreuve qui pèse plus à deux. A : deux façons de s'y préparer [nom, prix, effets, en clair]. b : le cap */
export const CTX = {
  certif: {
    t: "L'année de la certification",
    x: "Des experts de la Haute Autorité de santé viendront suivre des patients, lit par lit.",
    e: "Les contrôles prennent du temps : fatigue +2.",
    ep: "qua",
    m: [["fat", 2]],
    A: [
      [
        "Préparer chaque service",
        90,
        [
          ["soi", 2],
          ["los", 0.985],
        ],
        "Séjours −1,5 %, confiance des soignants +2.",
      ],
      ["Écrire des procédures la nuit", 20, [["fat", 2]], "Fatigue +2. Les classeurs sont très beaux."],
    ],
    b: { t: "moins d'une heure d'attente aux urgences", v: (E) => `${attente(E)} min`, ok: (E) => attente(E) < 60 },
  },
  energie: {
    t: "L'année où tout chauffe, sauf les prix",
    x: "Le gaz et l'électricité augmentent partout. Le directeur technique a baissé le chauffage de son propre bureau.",
    e: "Frais de structure +5 %, moitié moins si vos bâtiments sont rénovés.",
    ep: "cpt",
    m: (E) => [["ch", EC.niv(E, "ener") ? 1.025 : 1.05]],
    A: [
      ["Signer un prix fixe", 110, [["ch", 0.975]], "Frais de structure −2,5 % pour l'année."],
      [
        "Prêter des pulls",
        0,
        [
          ["fat", 1.5],
          ["ch", 0.99],
        ],
        "Frais de structure −1 %, fatigue +1,5.",
      ],
    ],
    b: {
      t: "un résultat positif",
      v: (E) => `${nf(marge(E)).replace("-", "−")} % des recettes`,
      ok: (E) => marge(E) > 0,
    },
  },
  depart: {
    t: "L'année des départs à la retraite",
    x: "Une génération entière range ses sabots. Les pots de départ occupent la salle de réunion tous les jeudis.",
    e: "Candidats −14 %.",
    ep: "equ",
    m: [["rec", 0.86]],
    A: [
      [
        "Payer les anciens pour transmettre",
        120,
        [
          ["rec", 1.1],
          ["soi", 2],
        ],
        "Candidats +10 %, confiance des soignants +2.",
      ],
      [
        "Demander à chacun de rester un peu",
        0,
        [
          ["fat", 3],
          ["rec", 1.05],
        ],
        "Candidats +5 %, fatigue +3.",
      ],
    ],
    b: { t: "moins de 6 % de postes vides", v: (E) => `${nf(vides(E))} %`, ok: (E) => vides(E) < 6 },
  },
  chantier: {
    t: "L'année du grand chantier",
    x: "Le port s'agrandit. Deux mille ouvriers, quarante grues, et beaucoup de doigts.",
    e: "Un quart d'entorses et de fractures en plus.",
    ep: "pat",
    m: [
      ["p:fracture", 1.25],
      ["p:radio", 1.25],
    ],
    A: [
      [
        "Un poste de soins sur le chantier",
        100,
        [
          ["p:radio", 0.85],
          ["usa", 2],
        ],
        "15 % d'entorses en moins aux urgences, confiance des habitants +2.",
      ],
      [
        "Soigner pour l'entreprise du port",
        0,
        [
          ["dot", 160],
          ["fat", 2],
        ],
        "160 000 € par an, fatigue +2.",
      ],
    ],
    b: { t: "moins de 45 minutes d'attente aux urgences", v: (E) => `${attente(E)} min`, ok: (E) => attente(E) < 45 },
  },
  regate: {
    t: "L'année de la grande régate",
    x: "Trois cents bateaux font escale. Les marins ont le mal de terre, et la ville a mal à la tête.",
    e: "4 % de patients en plus, un tiers de petites blessures en plus.",
    ep: "vil",
    m: [
      ["vague", 1.04],
      ["p:bobo", 1.33],
    ],
    A: [
      [
        "Un poste de secours sur le quai",
        80,
        [
          ["p:bobo", 0.8],
          ["usa", 3],
        ],
        "Petites blessures −20 %, confiance des habitants +3.",
      ],
      [
        "Parrainer un bateau",
        140,
        [
          ["rec", 1.08],
          ["usa", 2],
        ],
        "Candidats +8 %, confiance des habitants +2. Le bateau porte votre nom, et penche.",
      ],
    ],
    b: { t: "la confiance des habitants à 55", v: (E) => `${Math.round(E.conf.usa)}`, ok: (E) => E.conf.usa >= 55 },
  },
  hiver: {
    t: "L'année au long hiver",
    x: "Le virus de novembre est encore là en avril. Il a ses habitudes.",
    e: "Un quart d'infections en plus.",
    ep: "qua",
    m: [["p:infection", 1.25]],
    A: [
      [
        "Vacciner porte à porte",
        90,
        [
          ["p:infection", 0.85],
          ["usa", 2],
        ],
        "15 % d'infections en moins, confiance des habitants +2.",
      ],
      ["Vacciner d'abord les équipes", 40, [["fat", -2]], "Fatigue −2."],
    ],
    b: {
      t: "moins de 12 % de patients perdus ou envoyés ailleurs",
      v: (E) => `${nf(perdus(E))} %`,
      ok: (E) => perdus(E) < 12,
    },
  },
  diplomes: {
    t: "L'année des jeunes diplômés",
    x: "La promotion sort de l'école en juin. Elle demande des horaires, un tuteur et un endroit où garer un vélo.",
    e: "Candidats +12 %, compétence plus fragile : fatigue +1.",
    ep: "equ",
    m: [
      ["rec", 1.12],
      ["fat", 1],
    ],
    A: [
      [
        "Un tuteur pour chacun",
        110,
        [
          ["soi", 3],
          ["fat", -2],
        ],
        "Confiance des soignants +3, fatigue −2.",
      ],
      ["Un logement pour les premiers mois", 70, [["rec", 1.08]], "Candidats +8 % de plus."],
    ],
    b: { t: "la confiance des soignants à 65", v: (E) => `${Math.round(E.conf.soi)}`, ok: (E) => E.conf.soi >= 65 },
  },
  sobre: {
    t: "L'année de la sobriété",
    x: "Le ministère compte les kilomètres, les litres et les barquettes. Il a envoyé la circulaire en trois exemplaires.",
    e: "Dépenses médicales +1,5 % pour les produits jetables.",
    ep: "eco",
    m: [["cv", 1.015]],
    A: [
      ["Laver au lieu de jeter", 90, [["cv", 0.98]], "Dépenses médicales −2 %."],
      [
        "Répondre à la circulaire",
        0,
        [
          ["tut", 2],
          ["fat", 1],
        ],
        "Confiance de l'ARS +2, fatigue +1.",
      ],
    ],
    b: { t: "une note d'écologie de 30", v: (E) => `${Math.round(EC.note(E))}`, ok: (E) => EC.note(E) >= 30 },
  },
};
const perdus = (E) =>
  (100 * ((E.an.transf || 0) + (E.an.partis || 0))) /
  Math.max(1, (E.an.sorties || 0) + (E.an.transf || 0) + (E.an.partis || 0));
export const K = Object.keys(CTX);
/* le contexte de l'année an : une permutation par cycle de huit ans, la même sur les deux ordinateurs */
export const cle = (E, an) => {
  if (an < 2) return null;
  const n = an - 2,
    c = Math.floor(n / K.length),
    ord = (c) => [...K].sort((a, b) => V.de1(E, "cx" + c + a) - V.de1(E, "cx" + c + b)),
    L = ord(c);
  if (c && L[0] == ord(c - 1).at(-1)) L.push(L.shift());
  return L[n % K.length];
};
const S = (E) => (E.cx ??= {}); /* d : la première année concernée. Une partie en cours attend le 1er janvier suivant */
export const actuel = (E, an = M.annee(E)) => (E.cx?.d && an >= E.cx.d ? CTX[cle(E, an)] : null);
export function modifs(E) {
  const z = actuel(E);
  if (!z) return [];
  const x = E.cx,
    a = x.a?.[M.annee(E)];
  return [...(typeof z.m == "function" ? z.m(E) : z.m), ...(a != null ? z.A[a][2] : [])].map(([cle, v]) => ({
    cle,
    v,
  }));
}
export const epreuve = (E) => actuel(E)?.ep || 0;
export const GAIN = 220;
export function passe(E) {
  const x = S(E),
    j = jour(E),
    q = j % AN,
    an = M.annee(E);
  if (x.j == j || E.seul) return;
  x.j = j;
  if (!x.d) x.d = an == 1 ? 2 : an + 1;
  if (q >= 338 && x.n != an + 1 && an + 1 >= x.d && !E.nuit && !E.noir && !E.cartes?.length) {
    x.n = an + 1;
    V.pose(E, "annee_cx");
  }
  const z = actuel(E);
  if (z && q >= 343 && x.f != an) {
    x.f = an;
    const ok = z.b.ok(E);
    V.conf(E, "tut", ok ? 3 : -2);
    if (ok) M.verse(E, GAIN, "Cap de l'année tenu");
    E.ev.push([
      "dit",
      `${z.t} : ${ok ? `cap tenu, ${z.b.t}. ${e0(GAIN)}, et confiance de l'ARS +3.` : `cap manqué, il fallait ${z.b.t}. Vous êtes à ${z.b.v(E)}. Confiance de l'ARS −2.`}`,
    ]);
    P.journal(E, `${z.t} : ${ok ? "cap tenu" : "cap manqué"}.`, ok ? "#197754" : "#8f1f19");
    if (ok) E.ev.push(["cug"]);
  }
}
const pro = (E) => CTX[cle(E, E.cx?.n || M.annee(E) + 1)],
  prep = (i) => ({
    t: (E) => pro(E).A[i][0],
    e: (E) => {
      const a = pro(E).A[i];
      return `${a[1] ? e0(a[1]) + ". " : "Gratuit. "}${a[3]}`;
    },
    si: (E) => M.peutPayer(E, pro(E).A[i][1]),
    f: (E) => {
      const a = pro(E).A[i],
        an = E.cx.n;
      if (a[1]) M.verse(E, -a[1], pro(E).t);
      (E.cx.a ??= {})[an] = i;
      return `C'est prévu pour l'année ${an}.`;
    },
  });
export const CARTE = {
  annee_cx: {
    t: (E) => pro(E).t,
    j: 24,
    d: 2,
    txt: (E) => {
      const z = pro(E);
      return `L'an prochain. ${z.x} ${z.e} Le cap à tenir en décembre : ${z.b.t}. À gagner : ${e0(GAIN)}, et la confiance de l'ARS.${E.duo || E.riv?.R ? ` Au classement, l'épreuve « ${{ pat: "Patients soignés", qua: "Qualité des soins", equ: "Équipes", cpt: "Comptes", vil: "Soutien de la ville", eco: "Écologie" }[z.ep]} » pèsera plus lourd.` : ""}`
        .replace(/ ([:»])/g, "\u00a0$1")
        .replace(/« /g, "«\u00a0");
    },
    c: [
      prep(0),
      prep(1),
      { t: "Voir venir", e: "Aucune dépense, aucun effet.", f: (E) => `L'année ${E.cx.n} arrivera de toute façon.` },
    ],
  },
};
/* dans l'écran Budget, au-dessus des objectifs */
export function bandeau(E) {
  const z = actuel(E);
  if (!z) return "";
  const a = E.cx.a?.[M.annee(E)],
    ok = z.b.ok(E);
  return `<section class="pan anc"><div><h2>${z.t}</h2><p>${z.e}${a != null ? ` Votre réponse : ${z.A[a][0].toLowerCase()}. ${z.A[a][3]}` : ""}</p></div><div class="ancb ${ok ? "o" : ""}"><b>${z.b.v(E)}</b><span>Cap de décembre : ${z.b.t}</span></div></section>`;
}

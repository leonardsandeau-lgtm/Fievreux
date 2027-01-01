/* Les voies : sept façons de devenir un grand hôpital, qui se gênent entre elles. Chaque niveau demande des preuves, coûte, rapporte des points chaque semaine et laisse une contrainte.
   Au quatrième niveau, un grand projet unique : un seul des deux hôpitaux le bâtit. Points, seuils, prix et effets : réglages du jeu. */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as RF from "./rapport.js";
import * as EC from "./ecologie.js";
import { N } from "./donnees.js";
import * as TR from "./trio.js";
import * as QA from "./quartiers.js";
const AN = 364,
  lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  D = (E) => E.duo || E.riv,
  jour = (E) => Math.floor(E.t),
  min = (s) => s.replace(/^./, (c) => c.toLowerCase()),
  pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`,
  r1 = (v) => v.toLocaleString("fr", { maximumFractionDigits: 1 });
let O = null;
export const relie = (o) => {
  O = o;
  QA.relie(o);
};
/* ---------- les preuves. v : la valeur d'aujourd'hui, b : ce qu'il faut, inf : il faut être en dessous */
const S = (E, k) => E.bats.filter((b) => b.k == k && b.ok).length,
  medecins = (E) => E.bats.reduce((s, b) => s + b.m, 0),
  sv = (t, ...K) => ({
    t,
    v: (E) => K.filter((k) => S(E, k)).length,
    b: K.length,
    f: (v) => (v == K.length ? "ouvert" : `${v} sur ${K.length}`),
  }),
  cf = (k, nom, b) => ({ t: `Confiance ${nom}`, v: (E) => Math.round(E.conf[k]), b, f: (v) => String(v) }),
  md = (b) => ({ t: "Médecins", v: medecins, b, f: (v) => String(v) }),
  ns = (b) => ({
    t: "Services ouverts",
    v: (E) => new Set(E.bats.filter((z) => z.ok && z.k != "arb").map((z) => z.k)).size,
    b,
    f: (v) => String(v),
  }),
  att = (b) => ({ t: "Attente aux urgences", v: (E) => Math.round(E.attU * 1440), b, inf: 1, f: (v) => `${v} min` }),
  qt = (b, q) => ({
    t: q ? `Le quartier : ${min(q[1])}` : "Quartiers de votre côté",
    v: (E) => (q ? +O.tient(E).includes(q[0]) : O.tient(E).length),
    b,
    f: (v) => (q ? (v ? "avec vous" : "pas encore") : String(v)),
    duo: 1,
  }),
  fa = (b) => ({ t: "Fatigue des équipes", v: (E) => Math.round(E.fm || 30), b, inf: 1, f: (v) => String(v) }),
  vert = (b) => ({ t: "Jardins", v: (E) => S(E, "arb"), b, f: (v) => String(v) }),
  mod = (b) => ({
    t: "Modèles de jardins différents",
    v: (E) => new Set(E.bats.filter((z) => z.k == "arb" && z.ok).map((z) => z.mod || "banc")).size,
    b,
    f: (v) => String(v),
  }),
  libre = (b) => ({
    t: "Cases laissées sans construction",
    v: (E) => {
      let n = 0;
      const i = E.ile;
      for (let z = i.z0; z <= i.z1; z++) for (let x = i.x0; x <= i.x1; x++) if (E.g[z * N + x] === 0) n++;
      return n + S(E, "arb");
    },
    b,
    f: (v) => String(v),
  }),
  urg = (b) => ({
    t: "Taille des urgences",
    v: (E) => E.bats.reduce((m, z) => (z.k == "urg" && z.ok ? Math.max(m, z.niv || 1) : m), 0),
    b,
    f: (v) => `niveau ${v}`,
  }),
  lits = (b) => ({
    t: "Lits libres en médecine et en soins critiques",
    v: (E) =>
      E.bats
        .filter((z) => ["med", "rea"].includes(z.k) && z.ok)
        .reduce((s, z) => s + Math.max(0, M.places(E, z) - (z.occ || 0)), 0),
    b,
    f: (v) => String(v),
  }),
  hel = () => ({
    t: "L'héliport",
    v: (E) => (E.heli && E.t >= E.heli ? 1 : 0),
    b: 1,
    f: (v) => (v ? "ouvert" : "à construire"),
  }),
  cr = (b) => ({
    t: "Crises maîtrisées ou contenues",
    v: (E) => (E.csH?.L || []).filter((z) => z.g <= 1).length,
    b,
    f: (v) => String(v),
  }),
  ec = (b) => ({ t: "Note écologique", v: (E) => Math.round(EC.note(E)), b, f: (v) => `${v} sur 100` }),
  bi = () => ({
    t: "Bilan des émissions",
    v: (E) => (EC.bilanOk(E) ? 1 : 0),
    b: 1,
    f: (v) => (v ? "publié" : "à publier"),
  }),
  fo = (b) => ({
    t: "Jours sans patient refusé",
    v: (E) => Math.min(b, Math.floor(E.t - (E.vo?.tr ?? E.t))),
    b,
    f: (v) => pl(v, "jour"),
  });
export const fait = (c, E) => {
  const v = c.v(E);
  return c.inf ? v <= c.b : v >= c.b;
};
export const avance = (c, E) => {
  const v = c.v(E);
  return c.inf ? lim(c.b / Math.max(v, 0.01)) : lim(v / c.b);
};
/* tient encore : un peu en dessous de ce qui a été demandé */
const garde = (c, E) => {
  const v = c.v(E);
  return c.inf ? v <= c.b * 1.5 + 2 : v >= c.b * 0.85;
};

/* ---------- les voies. n : [nom, preuves, prix en milliers d'euros, effets, en clair] ; le quatrième niveau est le projet unique */
export const PTSN = [0, 1.2, 2.8, 5, 9, 13];
export const VOIES = {
  rech: {
    t: "Recherche et université",
    c: "#6a3f9c",
    x: "Chercher ce que personne ne sait encore soigner.",
    con: "Les médecins cherchent pendant qu'ils ne soignent pas : séjours plus longs, moins de quartiers séduits.",
    n: [
      [
        "Un bureau des essais",
        [md(12), sv("Laboratoire et imagerie", "lab", "ima")],
        150,
        [
          ["recM", 1.04],
          ["los", 1.01],
        ],
        "Candidats médecins +4 %. Séjours +1 %.",
      ],
      [
        "Des internes dans chaque service",
        [ns(7), cf("med", "des médecins", 56)],
        320,
        [
          ["recM", 1.06],
          ["los", 1.015],
          ["fat", 1],
        ],
        "Candidats médecins +6 %. Séjours +1,5 %, fatigue +1.",
      ],
      [
        "Un plateau de recherche",
        [md(26), cf("med", "des médecins", 60)],
        650,
        [
          ["dot", 140],
          ["los", 1.02],
          ["usa", -1],
        ],
        "140 000 € par an. Séjours +2 %, confiance des habitants −1.",
      ],
      "u_rech",
      [
        "Une équipe de renommée mondiale",
        [md(50), cf("med", "des médecins", 72)],
        1100,
        [
          ["dot", 220],
          ["med", 3],
          ["los", 1.02],
          ["vague", 0.97],
        ],
        "220 000 € par an, confiance des médecins +3. Séjours +2 %, 3 % de patients en moins.",
      ],
    ],
  },
  spec: {
    t: "Grande spécialité",
    c: "#c2409a",
    x: "Être le meilleur en une seule chose, et le faire savoir.",
    con: "Le plateau coûte cher, et le reste s'appauvrit : frais de structure, moins de patients ordinaires.",
    n: [
      [
        "Une filière à votre nom",
        [sv("Chirurgie et imagerie", "chir", "ima")],
        200,
        [
          ["prog", 1.04],
          ["ch", 1.01],
        ],
        "4 % de patients programmés en plus. Frais de structure +1 %.",
      ],
      [
        "Un plateau spécialisé",
        [sv("Bloc et laboratoire", "bloc", "lab"), md(18)],
        480,
        [
          ["prog", 1.05],
          ["val", 1.01],
          ["ch", 1.015],
          ["vague", 0.98],
        ],
        "5 % de patients programmés en plus, séjours mieux payés de 1 %. Frais de structure +1,5 %, 2 % de patients en moins aux urgences.",
      ],
      [
        "Des patients venus de toute la région",
        [sv("Soins critiques", "rea"), cf("med", "des médecins", 58)],
        800,
        [
          ["prog", 1.06],
          ["val", 1.015],
          ["ch", 1.02],
          ["fat", 1],
        ],
        "6 % de patients programmés en plus, séjours mieux payés de 1,5 %. Frais de structure +2 %, fatigue +1.",
      ],
      "u_spec",
      [
        "Une liste d'attente internationale",
        [md(55), cf("med", "des médecins", 72)],
        1300,
        [
          ["val", 1.02],
          ["med", 2],
          ["usa", -3],
          ["ch", 1.02],
        ],
        "Séjours mieux payés de 2 %, confiance des médecins +2. Confiance des habitants −3 : ils attendent derrière les autres.",
      ],
    ],
  },
  prox: {
    t: "Proximité",
    c: "#197754",
    x: "Être l'hôpital que chaque quartier appelle « le nôtre ».",
    con: "Peu de prestige : les médecins spécialisés et les patients programmés vont ailleurs.",
    n: [
      [
        "Un accueil sans rendez-vous",
        [att(90), cf("usa", "des habitants", 35)],
        90,
        [
          ["usa", 2],
          ["recM", 0.98],
        ],
        "Confiance des habitants +2. Candidats médecins −2 %.",
      ],
      [
        "Une équipe qui va à domicile",
        [sv("Gériatrie ou réadaptation", "ger"), qt(1)],
        260,
        [
          ["los", 0.98],
          ["p:chute", 0.94],
          ["prog", 0.98],
        ],
        "Séjours −2 %, 6 % de chutes en moins aux urgences. 2 % de patients programmés en moins.",
      ],
      [
        "Des consultations dans les quartiers",
        [qt(2), att(60)],
        420,
        [
          ["usa", 3],
          ["p:bobo", 0.9],
          ["recM", 0.96],
          ["dot", -60],
        ],
        "Confiance des habitants +3, 10 % de petites blessures en moins. Candidats médecins −4 %, 60 000 € par an.",
      ],
      "u_prox",
      [
        "Un hôpital dans chaque quartier",
        [qt(4), cf("usa", "des habitants", 80)],
        700,
        [
          ["usa", 3],
          ["los", 0.98],
          ["prog", 0.96],
          ["dot", -120],
        ],
        "Confiance des habitants +3, séjours −2 %. 4 % de patients programmés en moins, 120 000 € par an.",
      ],
    ],
  },
  urge: {
    t: "Urgences et territoire",
    c: "#c22d25",
    x: "Répondre quand tout le monde appelle en même temps.",
    con: "Il faut des lits et des équipes qui attendent : fatigue, et lits gardés libres.",
    n: [
      [
        "Une équipe mobile renforcée",
        [urg(1), att(90)],
        180,
        [
          ["vague", 1.03],
          ["fat", 1],
        ],
        "3 % de patients en plus. Fatigue +1.",
      ],
      [
        "Des lits toujours libres",
        [lits(4), sv("Médecine et imagerie", "med", "ima")],
        300,
        [
          ["tut", 2],
          ["vague", 1.02],
          ["ch", 1.01],
        ],
        "Confiance de l'ARS +2, 2 % de patients en plus. Frais de structure +1 %.",
      ],
      [
        "Une salle de crise",
        [cr(2), sv("Soins critiques", "rea")],
        560,
        [
          ["usa", 2],
          ["fat", 1],
          ["prog", 0.97],
        ],
        "Confiance des habitants +2, crises plus faciles. Fatigue +1, 3 % de patients programmés en moins.",
      ],
      "u_urge",
      [
        "Le renfort de toute la côte",
        [cr(5), lits(12)],
        900,
        [
          ["dot", 240],
          ["tut", 3],
          ["fat", 2],
        ],
        "240 000 € par an, confiance de l'ARS +3. Fatigue +2.",
      ],
    ],
  },
  parc: {
    t: "Parc et bien-être",
    c: "#4f9f5c",
    x: "Un endroit où l'on irait mieux sans même y être soigné.",
    con: "Chaque arbre occupe une place que vous ne bâtirez pas, et le parc demande des bras.",
    n: [
      [
        "Un jardinier à l'année",
        [vert(4)],
        70,
        [
          ["usa", 1.5],
          ["dot", -30],
        ],
        "Confiance des habitants +1,5. 30 000 € par an.",
      ],
      [
        "Des jardins qui soignent",
        [vert(8), mod(3)],
        200,
        [
          ["los", 0.985],
          ["fat", -1],
          ["dot", -40],
        ],
        "Séjours −1,5 %, fatigue −1. 40 000 € par an.",
      ],
      [
        "Un parc ouvert à la ville",
        [vert(12), libre(40)],
        380,
        [
          ["usa", 3],
          ["fat", -1],
          ["ch", 1.01],
          ["dot", -60],
        ],
        "Confiance des habitants +3, fatigue −1. Frais de structure +1 %, 60 000 € par an.",
      ],
      "u_parc",
      [
        "Le plus beau parc du littoral",
        [vert(18), libre(70)],
        600,
        [
          ["usa", 3],
          ["soi", 3],
          ["los", 0.985],
          ["dot", -110],
        ],
        "Confiance des habitants et des soignants +3, séjours −1,5 %. 110 000 € par an.",
      ],
    ],
  },
  eco: {
    t: "Transition écologique",
    c: "#7a8b1f",
    x: "Soigner la ville sans abîmer l'air qu'elle respire.",
    con: "Tout passe par des changements lents : moins de patients de passage, des achats plus chers, des équipes à convaincre.",
    n: [
      [
        "Une équipe qui compte tout",
        [bi(), ec(15)],
        80,
        [
          ["dot", -35],
          ["tut", 1],
        ],
        "Confiance de l'ARS +1. 35 000 € par an.",
      ],
      [
        "Un hôpital sobre",
        [ec(35), cf("soi", "des soignants", 50)],
        260,
        [
          ["ch", 0.985],
          ["rec", 0.98],
        ],
        "Frais de structure −1,5 %. Candidats −2 %.",
      ],
      [
        "Des fournisseurs choisis",
        [ec(55), cf("med", "des médecins", 56)],
        420,
        [
          ["usa", 2],
          ["cv", 1.015],
          ["vague", 0.98],
        ],
        "Confiance des habitants +2. Dépenses médicales +1,5 %, 2 % de patients en moins.",
      ],
      "u_eco",
      [
        "Un hôpital qui rend ce qu'il prend",
        [ec(88), cf("usa", "des habitants", 72)],
        700,
        [
          ["ch", 0.98],
          ["usa", 3],
          ["prog", 0.97],
        ],
        "Frais de structure −2 %, confiance des habitants +3. 3 % de patients programmés en moins.",
      ],
    ],
  },
};
export const KV = Object.keys(VOIES);
export const SPEC = {
  cancer: { t: "Cancer", x: "Centre de cancérologie" },
  coeur: { t: "Cœur", x: "Institut du cœur" },
  mere: { t: "Mère et enfant", x: "Pôle mère-enfant" },
};
/* ---------- les projets uniques. Le bâtiment se place comme un partenariat, sur trois cases sur trois */
export const UNI = {};
const U = (k, o) =>
  (UNI[k] = {
    av: {},
    cp: {},
    si: () => false,
    uni: 1,
    r: "",
    cc: ["", 0, {}],
    ...o,
    par: { t: "Projet unique", L: [], ...o.par },
  });
U("u_rech", {
  v: "rech",
  t: "L'Institut de recherche",
  x: "Quarante chercheurs, douze congélateurs et une machine que personne n'ose déplacer.",
  e: "350 000 € par an, candidats médecins +15 %. Séjours +2 %.",
  c: 1900,
  an: -350,
  ef: [
    ["recM", 1.15],
    ["los", 1.02],
  ],
  P: [md(36), cf("med", "des médecins", 64), qt(1, ["campus", "Le campus"])],
  par: {
    j: 120,
    c: "#6a3f9c",
    f: "L'Institut de recherche ouvre. Le premier résultat est négatif, et publié quand même.",
  },
});
U("u_cancer", {
  v: "spec",
  sp: "cancer",
  t: "Le Centre de cancérologie",
  x: "Deux salles de rayons sous un mètre de béton, un hôpital de jour, un salon sans télévision.",
  e: "12 % de patients programmés en plus, séjours mieux payés de 2 %. Frais de structure +2 %.",
  c: 2200,
  an: 60,
  ef: [
    ["prog", 1.12],
    ["val", 1.02],
    ["ch", 1.02],
  ],
  P: [
    md(36),
    sv("Laboratoire, imagerie, bloc et soins critiques", "lab", "ima", "bloc", "rea"),
    cf("tut", "de l'ARS", 55),
  ],
  par: {
    j: 140,
    c: "#c2409a",
    f: "Le Centre de cancérologie ouvre. Une fanfare était prévue, les patients ont préféré du calme.",
  },
});
U("u_coeur", {
  v: "spec",
  sp: "coeur",
  t: "L'Institut du cœur",
  x: "Des salles où l'on répare un cœur par le poignet, et un étage entier pour réapprendre à marcher.",
  e: "5 % de patients en plus partout, séjours −4 %. Frais de structure +2 %.",
  c: 2200,
  an: 60,
  ef: [
    ["vague", 1.05],
    ["prog", 1.05],
    ["los", 0.96],
    ["ch", 1.02],
  ],
  P: [md(36), sv("Imagerie, bloc, soins critiques et réadaptation", "ima", "bloc", "rea", "smr"), att(40)],
  par: {
    j: 140,
    c: "#c2409a",
    f: "L'Institut du cœur ouvre. Le ruban a été coupé avec un bistouri, après une courte réunion.",
  },
});
U("u_mere", {
  v: "spec",
  sp: "mere",
  t: "Le Pôle mère-enfant",
  x: "Accoucher, naître trop tôt, grandir : un seul bâtiment, et un étage où les parents dorment.",
  e: "Confiance des habitants +5, 8 % de patients programmés en plus. Fatigue +1.",
  c: 2200,
  an: 60,
  ef: [
    ["usa", 5],
    ["prog", 1.08],
    ["fat", 1],
  ],
  P: [
    md(32),
    sv("Maternité, bloc et soins critiques", "mat", "bloc", "rea"),
    qt(1, ["hauts", "Les hauts de la ville"]),
  ],
  par: { j: 140, c: "#c2409a", f: "Le Pôle mère-enfant ouvre. Le premier bébé s'appelle comme la sage-femme." },
});
U("u_prox", {
  v: "prox",
  t: "La Maison des quartiers",
  x: "Un médecin, une assistante sociale, une pharmacie et une cuisine. La porte n'a pas de serrure.",
  e: "Confiance des habitants +6, séjours −3 %. Candidats médecins −5 %.",
  c: 1500,
  an: 120,
  ef: [
    ["usa", 6],
    ["los", 0.97],
    ["recM", 0.95],
  ],
  P: [qt(3), cf("usa", "des habitants", 65), att(35)],
  par: { j: 100, c: "#197754", f: "La Maison des quartiers ouvre. Quelqu'un y a déjà oublié son chien." },
});
U("u_urge", {
  v: "urge",
  t: "Le SAMU du territoire",
  x: "Une salle de régulation, six ambulances, un hélicoptère prêt à partir. Le téléphone ne s'arrête jamais.",
  e: "8 % de patients en plus, 200 000 € par an. Fatigue +2.",
  c: 2100,
  an: -200,
  ef: [
    ["vague", 1.08],
    ["fat", 2],
  ],
  P: [urg(3), hel(), att(40)],
  par: {
    j: 120,
    c: "#c22d25",
    f: "Le SAMU du territoire décroche son premier appel. C'était une erreur de numéro, traitée en huit secondes.",
  },
});
U("u_parc", {
  v: "parc",
  t: "La grande serre",
  x: "Une serre de fer et de verre, un bassin, des bancs. On y donne parfois un rendez-vous, et une mauvaise nouvelle moins mal.",
  e: "Confiance des habitants +4 et des soignants +3, fatigue −3. 140 000 € par an.",
  c: 1600,
  an: 140,
  ef: [
    ["usa", 4],
    ["soi", 3],
    ["fat", -3],
  ],
  P: [vert(14), mod(4), libre(50)],
  par: {
    j: 110,
    c: "#4f9f5c",
    f: "La grande serre ouvre. Un palmier a demandé un arrêt de travail, d'après son étiquette.",
  },
});
U("u_eco", {
  v: "eco",
  t: "La centrale verte",
  x: "Une chaufferie qui tourne à l'eau du port, une serre dessus, et des visites scolaires le jeudi.",
  e: "Frais de structure −5 %, confiance des habitants +3, et les chantiers écologiques avancent 20 % plus vite.",
  c: 1800,
  an: -120,
  ef: [
    ["ch", 0.95],
    ["usa", 3],
  ],
  P: [ec(65), qt(1, ["campus", "Le campus"]), cf("tut", "de l'ARS", 55)],
  par: {
    j: 120,
    c: "#7a8b1f",
    f: "La centrale verte ouvre. Un élève de CM1 a trouvé la fuite que trois ingénieurs cherchaient.",
  },
});

/* ---------- l'état */
export const vo = (E) => (E.vo ??= { n: {}, s: {} });
export const niv = (E, v) => E.vo?.n[v] || 0;
export const total = (E) => KV.reduce((s, k) => s + niv(E, k), 0);
/* on ne peut pas tout être : le nombre de niveaux est compté, et suit le rang de l'hôpital */
export const capacite = (E) => 5 + Math.min(4, E.rang || 0);
export const cleU = (E, v) => (v == "spec" ? "u_" + (vo(E).sp || "cancer") : VOIES[v].n[3]);
export const etape = (E, v, n = niv(E, v) + 1) => {
  const z = VOIES[v]?.n[n - 1];
  if (!z) return null;
  if (n != 4) return { t: z[0], P: z[1], c: z[2], ef: z[3], e: z[4] };
  const k = cleU(E, v),
    U0 = UNI[k];
  return { t: U0.t, P: U0.P, c: prixU(E, k), ef: [], e: U0.e, u: k };
};
const ouvert = (E, k) => RF.listeP(E).some((p) => p.k == k && p.ok);
/* la course à un projet unique : c.m et c.l, les deux dossiers ; c.o, le gagnant */
export const course = (E, k) => D(E)?.un?.[k] || null;
export const INSTR = 45;
const prixU = (E, k) => Math.round((UNI[k].c * (O?.priorite(E) ? 0.7 : 1) * (D(E)?.reb > E.t ? 0.6 : 1)) / 10) * 10;
export function empeche(E, v) {
  const n = niv(E, v),
    s = etape(E, v);
  if (!s) return "C'est le sommet de cette voie.";
  if (v == "spec" && !vo(E).sp) return "Choisissez d'abord votre spécialité.";
  const c = s.u && course(E, s.u);
  if (c?.o == "l") return `${c.k != null && E.tri ? TR.nomDe(E, c.k) : D(E).lui} l'a obtenu. Il n'y en aura pas deux.`;
  if (c?.m) return "Votre dossier est déposé.";
  if (vo(E).ch)
    return vo(E).ch.f ? "Une autre étape est en préparation." : "Un quartier attend son emplacement sur la carte.";
  {
    const q = QA.quartier(E, v);
    if (n && q?.att) return "Placez d'abord son quartier sur la carte.";
    if (q?.oc) return "Ce quartier est sous l'enseigne d'un autre. Reprenez-le d'abord.";
  }
  if (total(E) >= capacite(E))
    return `Votre hôpital porte ${capacite(E)} niveaux au plus. Montez d'un rang, ou renoncez à une autre voie.`;
  if (!s.P.every((c) => fait(c, E))) return "Il manque des preuves.";
  if (!M.peutPayer(E, s.c)) return "La caisse ne le permet pas.";
  return "";
}
export const force = (E, k) =>
  Math.round(
    UNI[k].P.reduce((s, c) => {
      const v = c.v(E);
      return s + 20 * lim(c.inf ? c.b / Math.max(v, 1) : v / c.b, 0, 1.8);
    }, 0) +
      E.conf.tut * 0.3 +
      (O?.priorite(E) ? 15 : 0) +
      (vo(E).pl || 0),
  );
export function monte(E, v) {
  if (empeche(E, v)) return null;
  const s = etape(E, v),
    x = vo(E);
  M.investit(E, null, s.c, s.t);
  if (s.u) {
    const d = D(E),
      f = force(E, s.u);
    x.pl = 0;
    if (!d) {
      x.n[v] = 4;
      RF.obtient(E, s.u);
      return `${s.t} : à vous. Choisissez l'emplacement.`;
    }
    const c = ((d.un ??= {})[s.u] ??= {});
    c.m = { t: E.t, f, c: s.c };
    c.f = Math.min(c.f || 1e9, jour(E) + INSTR);
    O.tous(E, { k: "uni", u: s.u, t: E.t, f });
    return c.l
      ? `Dossier déposé contre celui de ${contre(E, c)}. Le plus solide l'emportera dans ${pl(Math.max(1, c.f - jour(E)), "jour")}.`
      : `Dossier déposé. L'ARS répond dans ${INSTR} jours. ${TR.eux(E)} ${TR.mot(E, "vient de l'apprendre, et peut déposer le sien", "viennent de l'apprendre, et peuvent déposer le leur")}.`;
  }
  if (!niv(E, v)) {
    x.ch = { v, n: 1, f: 0, c: s.c };
    QA.ouvre(E, v);
    return `${QA.QUA[v].t} : choisissez où le bâtir.`;
  }
  x.ch = { v, n: niv(E, v) + 1, f: E.t + 28 };
  return `${s.t} : le quartier s'agrandit, prêt dans quatre semaines.`;
}
/* le quartier n'est pas encore posé : on peut se raviser */
export function annule(E, v) {
  const c = vo(E).ch,
    p = QA.quartier(E, v);
  if (c?.v != v || c.f || !p?.att) return null;
  M.verse(E, c.c, "Quartier abandonné : remboursement");
  vo(E).ch = 0;
  QA.retire(E, v);
  return "C'est remboursé. Le panneau « Ici, bientôt » est rangé.";
}
export function renonce(E, v) {
  if (!niv(E, v) || niv(E, v) > 3 || vo(E).ch?.v == v) return null;
  vo(E).n[v]--;
  if (!vo(E).n[v]) QA.retire(E, v);
  V.conf(E, "soi", -2);
  O?.dit && D(E) && O.note(E, `Voie réduite : ${VOIES[v].t.toLowerCase()}.`);
  return `${VOIES[v].t} : un niveau de moins. Ceux qui l'avaient bâti ont rangé leurs affiches.`;
}
export function choisit(E, s) {
  if (!SPEC[s] || niv(E, "spec") > 3 || vo(E).sp == s) return null;
  const c = niv(E, "spec");
  if (c > 1) {
    if (!M.peutPayer(E, 150)) return null;
    M.verse(E, -150, "Changement de spécialité");
  }
  vo(E).sp = s;
  return `${SPEC[s].t} : c'est écrit sur la porte.`;
}
/* de l'influence contre du poids : une seule fois par dossier */
export const PLAID = 4;
export function plaide(E, v) {
  const x = vo(E),
    d = D(E);
  if (!d || x.pl || !(d.bo >= PLAID)) return null;
  d.bo -= PLAID;
  x.pl = 12;
  const k = cleU(E, v),
    c = course(E, k);
  if (c?.m && !c.o) {
    c.m.f += 12;
    x.pl = 0;
    O.tous(E, { k: "uni", u: k, t: c.m.t, f: c.m.f });
    return "Votre dossier gagne 12 points. Quelqu'un l'a relu à voix haute au bon endroit.";
  }
  return "Votre prochain dossier partira avec 12 points de plus.";
}
/* les points d'une semaine. Une voie dont les preuves s'effondrent fragilise son quartier, qui finit par ne plus rien rapporter */
export const tenu = (E, v) => {
  const n = niv(E, v);
  if (!n) return 1;
  const L = n == 4 ? UNI[cleU(E, v)].P : VOIES[v].n[Math.min(n, 5) - 1][1];
  return L.filter((c) => !c.duo || D(E)).every((c) => garde(c, E));
};
export const points = (E) =>
  KV.map((v) => {
    const n = niv(E, v);
    /* ce que vous rapporte le même quartier, pris à un autre */ const q = QA.prises(E)
      .filter((z) => z.v == v)
      .reduce((s, z) => s + PTSN[z.n] / 2, 0);
    if (!n) return q;
    const P = QA.part(E, v);
    /* un projet unique pas encore ouvert vaut le niveau d'avant */ return (
      (n >= 4 && !ouvert(E, cleU(E, v)) ? PTSN[3] : PTSN[n] + (vo(E).an?.[v] ? 1.5 : 0)) * P.f + P.b + q
    );
  });
export const modifs = (E) =>
  E.vo
    ? KV.flatMap((v) => {
        const n = QA.quartier(E, v)?.oc ? 0 : niv(E, v),
          L = [];
        for (let i = 1; i <= n; i++) if (i != 4) for (const [cle, x] of VOIES[v].n[i - 1][3]) L.push({ cle, v: x });
        return L;
      })
    : [];

/* ---------- chaque jour */
export function passe(E) {
  const x = vo(E),
    d = D(E),
    j = jour(E);
  if ((x.tr0 ?? -1) != E.transf) {
    x.tr0 = E.transf;
    x.tr = E.t;
  }
  QA.passe(E);
  if (x.ch && !x.ch.f) {
    const p = QA.quartier(E, x.ch.v);
    if (!p) x.ch = 0;
    else if (!p.att && p.f) x.ch.f = p.f;
  }
  if (x.ch && x.ch.f && E.t >= x.ch.f) {
    const { v, n } = x.ch;
    x.ch = 0;
    x.n[v] = n;
    x.s[v] = 0;
    const s = etape(E, v, n);
    E.ev.push(["dit", `${n > 1 ? QA.QUA[v].t + " s'agrandit" : QA.QUA[v].t + " ouvre"} : ${min(s.t)}. ${s.e}`]);
    if (d) {
      O.note(E, `${VOIES[v].t}, niveau ${n}.`);
      O.tous(E, { k: "voie", v, n, sp: x.sp || 0 });
    }
  }
  for (const v of KV)
    if (niv(E, v)) {
      /* le quartier montre lui-même, sur la carte, quand les preuves ne tiennent plus */ const ok = tenu(E, v);
      x.s[v] = ok ? Math.max(0, (x.s[v] || 0) - 3) : (x.s[v] || 0) + 1;
      x.s[v] = Math.min(31, x.s[v]);
    }
  if (d)
    for (const k in d.un || {}) {
      const c = d.un[k];
      if (c.o || !c.f || j < c.f) continue;
      /* le message de l'autre a eu le temps d'arriver */ if (j < c.f + 3 && !(c.m && c.l && !E.tri)) continue;
      juge(E, k, c);
    }
}
/* à trois, c.l est le meilleur des dossiers d'en face, et c.L les garde tous */
const contre = (E, c) =>
  c.L
    ? Object.keys(c.L)
        .map((k) => TR.nomDe(E, +k))
        .join(" et ")
    : D(E).lui;
function juge(E, k, c) {
  if (E.tri) {
    const r = TR.rangs(
      E,
      (p) => {
        const z = p == E.tri.moi ? c.m : c.L?.[p];
        return z ? z.f * 1e7 - z.t : -1e12;
      },
      V.de1(E, "eg" + k),
    );
    c.k = r[0].k;
    if (r[0].l >= 0) return TR.avec(E, r[0].l, () => juge1(E, k, c, 0));
  }
  return juge1(E, k, c);
}
function juge1(E, k, c, gg) {
  const d = D(E),
    moi =
      gg === 0
        ? false
        : E.tri
          ? true
          : c.m &&
            (!c.l ||
              c.m.f > c.l.f ||
              (c.m.f == c.l.f && (c.m.t < c.l.t || (c.m.t == c.l.t && V.de1(E, "eg" + k) < 0.5 == !!d.hote)))),
    U0 = UNI[k],
    sc = c.m && c.l ? ` ${c.m.f} points contre ${c.l.f}.` : "";
  c.o = moi ? "m" : "l";
  c.an = M.annee(E);
  if (moi) {
    vo(E).n[U0.v] = 4;
    vo(E).s[U0.v] = 0;
    RF.obtient(E, k);
    O.dit(E, `${U0.t} : c'est vous.${sc} Il n'y en aura pas d'autre. Choisissez l'emplacement.`);
    O.gagne(E, 1);
    E.ev.push(["duo", "suite"]);
  } else {
    if (c.m) {
      M.verse(E, Math.round(c.m.c * 0.8), "Dossier non retenu : remboursement");
    }
    O.dit(E, `${U0.t} : l'ARS choisit ${d.hL}.${sc}${c.m ? " Vous récupérez huit dixièmes de la somme." : ""}`);
    if (c.m || niv(E, U0.v) > 1) {
      d.ripK = k;
      V.pose(E, "duo_riposte");
    }
    E.ev.push(["duo", "suite"]);
  }
}
export const RECU = {
  ...QA.RECU,
  grogne(E) {
    O.perdQ(E, 3, 10);
  },
  voie(E, m) {
    if (!VOIES[m.v]) return;
    const d = D(E);
    (d.voL ??= {})[m.v] = m.n;
    if (m.sp) d.spL = m.sp;
    O.dit(
      E,
      `${d.lui} avance : ${VOIES[m.v].t.toLowerCase()}, niveau ${m.n}.${m.n == 3 ? " Il peut maintenant viser le projet unique de cette voie." : ""}`,
    );
  },
  uni(E, m) {
    const d = D(E),
      U0 = UNI[m.u];
    if (!U0?.uni) return;
    const c = ((d.un ??= {})[m.u] ??= {}),
      neuf = E.tri ? !c.L?.[d.k] : !c.l;
    if (E.tri) {
      (c.L ??= {})[d.k] = { t: m.t, f: m.f };
      c.l = Object.values(c.L).sort((a, b) => b.f - a.f || a.t - b.t)[0];
    } else c.l = { t: m.t, f: m.f };
    c.f = Math.min(c.f || 1e9, Math.floor(m.t) + INSTR);
    if (neuf && !c.o) {
      O.dit(
        E,
        `${d.lui} dépose un dossier : ${U0.t}. ${c.m ? "Le plus solide l'emportera." : `Vous avez ${pl(Math.max(1, c.f - jour(E)), "jour")} pour déposer le vôtre, dans l'onglet Voies.`}`,
      );
      E.ev.push(["duo", "suite"]);
    }
  },
};
const rk = (E) => UNI[D(E)?.ripK] || UNI.u_prox;
export const CARTE = {
  duo_riposte: {
    t: "Que faites-vous de cette défaite ?",
    j: 21,
    d: 1,
    txt: (E) => `${rk(E).t} ira chez ${D(E).lui}. Vos équipes avaient déjà choisi la couleur des murs.`,
    c: [
      {
        t: "Devenir son antenne",
        e: "200 000 €. Cette voie vous rapporte 1,5 point de plus par semaine, sans le bâtiment.",
        si: (E) => M.peutPayer(E, 200) && niv(E, rk(E).v) > 0,
        f: (E) => {
          M.verse(E, -200, "Antenne d'un projet unique");
          (vo(E).an ??= {})[rk(E).v] = 1;
          return "Vous partagez ses patients, ses protocoles et, en réunion, sa façon de dire « nous ».";
        },
      },
      {
        t: "Rebondir ailleurs",
        e: "Votre prochain projet unique coûtera 40 % de moins, pendant deux ans.",
        f: (E) => {
          D(E).reb = E.t + 2 * AN;
          return "L'équipe a gardé la maquette. Il suffit de changer le nom.";
        },
      },
      {
        t: "Raconter comment il l'a obtenu",
        e: "Il perd du soutien dans trois quartiers. Vous perdez 2 points de confiance de l'ARS.",
        f: (E) => {
          V.conf(E, "tut", -2);
          O.envoi(E, { k: "grogne" });
          return "La ville adore les histoires de dossiers. L'ARS, un peu moins.";
        },
      },
    ],
  },
};

/* ---------- l'écran */
const barre = (v, c) => `<i class="jg"><i style="width:${(100 * lim(v)).toFixed(0)}%;background:${c}"></i></i>`;
export function resume(E) {
  const x = E.vo;
  return x
    ? { n: x.n, sp: x.sp || 0, q: QA.resume(E), p: Math.round(points(E).reduce((a, b) => a + b, 0) * 10) / 10 }
    : { n: {}, sp: 0, p: 0 };
}
/* l'étape suivante d'une voie : preuves, prix, bouton. La même chose dans l'onglet et sur la carte */
export function bloc(E, v, eur) {
  const d = D(E),
    L = d?.R?.vo?.n || d?.voL || {},
    x = vo(E),
    W = VOIES[v],
    n = niv(E, v),
    s = etape(E, v),
    no = empeche(E, v),
    c = s?.u && course(E, s.u),
    q = QA.quartier(E, v);
  if (q?.att)
    return `<p><b>${QA.QUA[v].t} attend son emplacement.</b></p><button class="bt" data-par="${q.id}">Choisir sur la carte</button>${x.ch?.v == v ? `<button class="bt g" data-du="annule:${v}">Abandonner et être remboursé</button>` : ""}`;
  return `${
    v == "spec" && n < 4
      ? `<div class="sg">${Object.entries(SPEC)
          .map(([k, z]) => `<button data-du="spec:${k}" aria-pressed="${x.sp == k}">${z.t}</button>`)
          .join("")}</div>`
      : ""
  }
 ${
   x.ch?.v == v
     ? `<p class="gr"><b>En travaux : ${min(etape(E, v, x.ch.n).t)}.</b> Encore ${pl(Math.max(1, Math.ceil((x.ch.f || q?.f || E.t) - E.t)), "jour")}.</p>`
     : s
       ? `${s.u ? RF.image(E, s.u) : ""}<h3>${s.u ? "Projet unique : " : `Niveau ${n + 1} : `}${s.u ? s.t : min(s.t)}</h3>${s.u ? `<p>${UNI[s.u].x}</p>` : ""}<p>${s.e} ${r1(PTSN[n + 1])} points par semaine.</p><div class="pv">${s.P.map((p) => `<span>${p.t}${p.inf ? ", au plus" : ""}</span><b class="${fait(p, E) ? "ok" : ""}">${p.f(p.v(E))}${fait(p, E) ? "" : ` / ${p.f(p.b)}`}</b>${barre(avance(p, E), fait(p, E) ? "#197754" : W.c)}`).join("")}</div>
 ${s.u && d ? `<p>${c?.o == "l" ? `<b>${c.k != null && E.tri ? TR.nomDe(E, c.k) : d.lui} l'a obtenu.</b>` : c?.m || c?.l ? `<b>Réponse dans ${pl(Math.max(1, c.f - jour(E)), "jour")}.</b> ${c.m ? `Votre dossier : ${c.m.f} points.` : "Vous n'avez pas déposé de dossier."} ${E.tri ? E.tri.L.map((l) => (c.L?.[l.k] ? `Celui de ${l.lui} : ${c.L[l.k].f}.` : `${l.lui} n'a rien déposé.`)).join(" ") : c.l ? `Celui de ${d.lui} : ${c.l.f}.` : `${d.lui} n'a rien déposé.`}` : `Un seul des ${TR.mot(E, "deux", "trois")} hôpitaux l'aura. ${d.lui} en est au niveau ${L[v] || 0} de cette voie.`}</p>${c?.o || x.pl ? "" : `<button class="co3" data-du="plaide:${v}" ${d.bo >= PLAID ? "" : "disabled"}><strong>Faire relire le dossier</strong><b>${PLAID} points d'influence</b><span>12 points de plus pour votre dossier.</span></button>`}` : ""}
 <button class="co3" data-du="monte:${v}" ${no ? "disabled" : ""}><strong>${s.u ? "Déposer le dossier" : n ? "Agrandir le quartier" : "Ouvrir ce quartier"}</strong><b>${eur(s.c)}</b><span>${no || (s.u ? "Refusé, il est remboursé à huit dixièmes." : n ? "Le quartier s'agrandit en quatre semaines." : "Vous choisirez l'endroit, puis quatre semaines de travaux.")}</span></button>`
       : ""
 }
 ${n && n < 4 ? `<button class="bt g" data-du="renonce:${v}">Renoncer à un niveau<small>Libère une place pour une autre voie. Confiance des soignants −2.</small></button>` : ""}`;
}
export function ecran(E, sel, eur) {
  const d = D(E),
    L = d?.R?.vo?.n || d?.voL || {},
    x = vo(E),
    v = VOIES[sel] ? sel : "rech",
    W = VOIES[v],
    n = niv(E, v),
    q = QA.quartier(E, v),
    pts = points(E)[KV.indexOf(v)];
  return `<p class="gr"><b>${total(E)} niveaux sur ${capacite(E)}.</b> On ne peut pas exceller partout. Chaque voie est un quartier, à bâtir et à défendre sur la carte.</p><div class="vv">${KV.map((k) => `<button data-du="voie:${k}" aria-pressed="${k == v}" style="--c:${VOIES[k].c}"><b>${VOIES[k].t}</b><span><i>${Array.from({ length: 5 }, (_, i) => `<i class="${i < niv(E, k) ? "o" : ""}"></i>`).join("")}</i>${d ? `<i class="r">${Array.from({ length: 5 }, (_, i) => `<i class="${i < (L[k] || 0) ? "o" : ""}"></i>`).join("")}</i>` : ""}</span></button>`).join("")}</div>
 <h3>${W.t}</h3>${q?.ok ? `<button class="bt" data-qv="${v}">Aller voir ${min(QA.QUA[v].t)}</button>` : ""}<p>${W.x} ${W.con}</p>${n ? `<p><b>Niveau ${n}. ${r1(pts)} points par semaine.</b>${x.s[v] > 0 ? " Les preuves faiblissent, le quartier aussi." : ""}</p>` : ""}
 ${bloc(E, v, eur)}`;
}

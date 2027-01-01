/* Les voies, telles qu'elles sont : leurs niveaux, leurs preuves, leurs projets uniques, et où en est l'hôpital (E.vo). Monter, renoncer, concourir : voies.js. Les quartiers sur la carte : quartiers.js. */
import * as M from "./moteur.js";
import * as EC from "./ecologie.js";
import { N } from "./donnees.js";
import { tenus } from "./opinion.js";

const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

const D = (E) => E.duo || E.riv;

const min = (s) => s.replace(/^./, (c) => c.toLowerCase());

const pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
/* ---------- les preuves. v : la valeur d'aujourd'hui, b : ce qu'il faut, inf : il faut être en dessous */
const S = (E, k) => E.bats.filter((b) => b.k == k && b.ok).length;

const medecins = (E) => E.bats.reduce((s, b) => s + b.m, 0);

export const sv = (t, ...K) => ({
  t,
  v: (E) => K.filter((k) => S(E, k)).length,
  b: K.length,
  f: (v) => (v == K.length ? "ouvert" : `${v} sur ${K.length}`),
});

export const cf = (k, nom, b) => ({ t: `Confiance ${nom}`, v: (E) => Math.round(E.conf[k]), b, f: (v) => String(v) });

export const md = (b) => ({ t: "Médecins", v: medecins, b, f: (v) => String(v) });

const ns = (b) => ({
  t: "Services ouverts",
  v: (E) => new Set(E.bats.filter((z) => z.ok && z.k != "arb").map((z) => z.k)).size,
  b,
  f: (v) => String(v),
});

export const att = (b) => ({
  t: "Attente aux urgences",
  v: (E) => Math.round(E.attU * 1440),
  b,
  inf: 1,
  f: (v) => `${v} min`,
});

export const qt = (b, q) => ({
  t: q ? `Le quartier : ${min(q[1])}` : "Quartiers de votre côté",
  v: (E) => (q ? +tenus(E).includes(q[0]) : tenus(E).length),
  b,
  f: (v) => (q ? (v ? "avec vous" : "pas encore") : String(v)),
  duo: 1,
});

const fa = (b) => ({ t: "Fatigue des équipes", v: (E) => Math.round(E.fm || 30), b, inf: 1, f: (v) => String(v) });

export const vert = (b) => ({ t: "Jardins", v: (E) => S(E, "arb"), b, f: (v) => String(v) });

export const mod = (b) => ({
  t: "Modèles de jardins différents",
  v: (E) => new Set(E.bats.filter((z) => z.k == "arb" && z.ok).map((z) => z.mod || "banc")).size,
  b,
  f: (v) => String(v),
});

export const libre = (b) => ({
  t: "Cases laissées sans construction",
  v: (E) => {
    let n = 0;
    const i = E.ile;
    for (let z = i.z0; z <= i.z1; z++) for (let x = i.x0; x <= i.x1; x++) if (E.g[z * N + x] === 0) n++;
    return n + S(E, "arb");
  },
  b,
  f: (v) => String(v),
});

export const urg = (b) => ({
  t: "Taille des urgences",
  v: (E) => E.bats.reduce((m, z) => (z.k == "urg" && z.ok ? Math.max(m, z.niv || 1) : m), 0),
  b,
  f: (v) => `niveau ${v}`,
});

const lits = (b) => ({
  t: "Lits libres en médecine et en soins critiques",
  v: (E) =>
    E.bats
      .filter((z) => ["med", "rea"].includes(z.k) && z.ok)
      .reduce((s, z) => s + Math.max(0, M.places(E, z) - (z.occ || 0)), 0),
  b,
  f: (v) => String(v),
});

export const hel = () => ({
  t: "L'héliport",
  v: (E) => (E.heli && E.t >= E.heli ? 1 : 0),
  b: 1,
  f: (v) => (v ? "ouvert" : "à construire"),
});

const cr = (b) => ({
  t: "Crises maîtrisées ou contenues",
  v: (E) => (E.csH?.L || []).filter((z) => z.g <= 1).length,
  b,
  f: (v) => String(v),
});

export const ec = (b) => ({ t: "Note écologique", v: (E) => Math.round(EC.note(E)), b, f: (v) => `${v} sur 100` });

const bi = () => ({
  t: "Bilan des émissions",
  v: (E) => (EC.bilanOk(E) ? 1 : 0),
  b: 1,
  f: (v) => (v ? "publié" : "à publier"),
});

const fo = (b) => ({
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
export const U = (k, o) =>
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
/* les points d'une semaine. Une voie dont les preuves s'effondrent fragilise son quartier, qui finit par ne plus rien rapporter */
export const tenu = (E, v) => {
  const n = niv(E, v);
  if (!n) return 1;
  const L = n == 4 ? UNI[cleU(E, v)].P : VOIES[v].n[Math.min(n, 5) - 1][1];
  return L.filter((c) => !c.duo || D(E)).every((c) => garde(c, E));
};

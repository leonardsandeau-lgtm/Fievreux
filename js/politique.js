/* La politique de la maison : douze personnes, cinq syndicats, quatre courants, des instances et des conflits.
   Chacun se souvient de vos décisions. Au départ, tout est neutre : c'est ce que vous faites qui crée des alliés et des adversaires.
   Droit : comité social d'établissement, décret 2021-1570 (vote défavorable unanime : nouvelle délibération entre 8 et 30 jours, art. 72) ;
   grève : préavis de cinq jours francs et négociation (C. trav., art. L. 2512-2) ; accord valable à 50 % des suffrages exprimés (CGFP, art. L. 223-1 ; fiche justice.fr). */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import { effet, conf, pose, apprends, de1, CARTES } from "./socle.js";
import {
  SYND,
  GENS,
  LIENS,
  CAMPS,
  RIVAL,
  TRAITS_CHEF,
  HEURTS,
  ACCORDS,
  PRENOMS,
  NOMS,
  DOSSIERS,
  SERVICES,
  SOURCE_ELECTIONS,
  qui as leQui,
} from "./gens.js";
import * as RP from "./rapport.js";
import * as EC from "./ecologie.js";
import { RECITS, PATIENTS, EVENTS, AGENTS } from "./histoires.js";
import { apropos, existe } from "./propos.js";
import * as CZ from "./causes.js";
import * as CAL from "./calme.js";
const AN = 364,
  lim = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x)),
  min = (s) => s.replace(/^./, (c) => c.toLowerCase());
const soin = (E) => E.bats.filter((b) => SERV[b.k].g == "soin" && b.ok);
export const eurs = (k) =>
  Math.abs(k) >= 1000
    ? (Math.abs(k) / 1000).toLocaleString("fr", { maximumFractionDigits: 1 }) + "\u00a0M€"
    : Math.round(Math.abs(k)) + "\u00a0000\u00a0€";
const tire = (E, s) =>
  E.grain ? de1(E, s) : Math.abs(Math.sin((E.t | 0) * 12.9898 + s.length * 7.1) * 43758.5453) % 1;

/* ---------- l'état, créé à la première lecture : une partie ancienne s'ouvre sans perte */
export function pol(E) {
  if (E.pol) return E.pol;
  const P = (E.pol = {
    g: {},
    cp: {},
    li: {},
    sy: {},
    ten: 22,
    ag: 3,
    agT: E.t + 14,
    hT: E.t + (E.t < 60 ? 34 : 12),
    jl: [],
    vu: [],
    suite: [],
    fait: {},
    sv: {},
  });
  for (const k in GENS) P.g[k] = { r: 50, m: [] };
  for (const k in CAMPS) P.cp[k] = 50;
  for (const [a, b, v] of LIENS) P.li[a + "-" + b] = v;
  /* le rapport de force local : la moyenne nationale, plus ou moins un quart */
  let s = 0;
  for (const k in SYND) s += P.sy[k] = SYND[k].nat * (0.75 + 0.5 * de1(E, "syn" + k));
  for (const k in SYND) P.sy[k] = (P.sy[k] / s) * 100;
  return P;
}
/* dix sièges au comité social, à la plus forte moyenne */
export function sieges(E) {
  const V = pol(E).sy,
    S = {};
  for (const k in V) S[k] = 0;
  for (let i = 0; i < 10; i++) {
    const k = Object.keys(V).sort((a, b) => V[b] / (S[b] + 1) - V[a] / (S[a] + 1))[0];
    S[k]++;
  }
  return S;
}
export const journal = (E, t, c) => {
  const L = pol(E).jl;
  L.unshift({ t: E.t, x: t, c });
  if (L.length > 14) L.length = 14;
};

/* ---------- les relations */
export const lien = (E, a, b) => {
  const L = pol(E).li;
  return L[a + "-" + b] ?? L[b + "-" + a];
};
const cleL = (E, a, b) => {
  const L = pol(E).li;
  return a + "-" + b in L ? a + "-" + b : b + "-" + a in L ? b + "-" + a : null;
};
export function bouge(E, k, v, txt) {
  const P = pol(E),
    g = P.g[k];
  if (!g || !v) return;
  g.r = lim(g.r + v);
  if (txt && Math.abs(v) >= 2.5) {
    g.m.unshift({ t: E.t, v: Math.round(v), x: txt });
    if (g.m.length > 6) g.m.length = 6;
  }
  for (const [a, b] of LIENS) {
    const o = a == k ? b : b == k ? a : null;
    if (o) P.g[o].r = lim(P.g[o].r + ((v * lien(E, a, b)) / 100) * 0.3);
  }
}
export const courant = (E, c, v) => {
  const P = pol(E);
  P.cp[c] = lim(P.cp[c] + v);
  P.cp[RIVAL[c]] = lim(P.cp[RIVAL[c]] - v * 0.35);
};
/* chaque confiance gagnée ou perdue par une décision a un visage */
const ECHO = {
  soi: { nadia: 0.5, francoise: 0.4, patrice: 0.3, thomas: 0.3, odile: 0.4 },
  med: { roche: 0.7, vauquelin: 0.4 },
  usa: { maire: 0.6, solene: 0.5 },
  tut: { castaing: 0.8, victor: 0.2 },
};
export function echo(E, k, v) {
  if (!E.pol || E.seul) return;
  for (const q in ECHO[k]) bouge(E, q, v * ECHO[k][q], E.pol.ctx);
}

/* ---------- votre agenda : trois demi-journées au plus, une nouvelle tous les quatorze jours */
export const peutVoir = (E, k) => pol(E).ag >= 1 && !(E.t < (pol(E).g[k].vu ?? -99) + 28);
export function rencontre(E, k) {
  if (!peutVoir(E, k)) return null;
  const P = pol(E),
    g = P.g[k];
  P.ag--;
  g.vu = E.t;
  bouge(E, k, g.r > 75 ? 3 : 7, "Vous avez pris une demi-journée pour l'écouter");
  apprends(E, "allies");
  return `${leQui(E, k).n} : « ${leQui(E, k).dit[g.r >= 45 ? 0 : 1]} »`;
}
export const pretService = (E, k) =>
  (k != "vauquelin" || existe(E, "bloc")) && pol(E).g[k].r >= 60 && !(E.t < (pol(E).sv[k] ?? -999) + AN);
export function service(E, k) {
  if (!pretService(E, k)) return null;
  const P = pol(E);
  P.sv[k] = E.t;
  const baisse = (v) => (P.ten = lim(P.ten - v));
  ({
    nadia: () => baisse(25),
    patrice: () => {
      baisse(15);
      bouge(E, "nadia", -5, "Force majeure a signé sans la prévenir");
    },
    francoise: () => baisse(18),
    thomas: () => baisse(12),
    roche: () => (E.volantM = (E.volantM || 0) + 2),
    vauquelin: () => effet(E, "ambu", 0.8, 42),
    odile: () => (E.volantS = (E.volantS || 0) + 4),
    victor: () => M.verse(E, 300, "Coup de pouce d'un allié"),
    castaing: () => M.verse(E, 500, "Coup de pouce d'un allié"),
    maire: () => effet(E, "usa", 7, AN),
    kergoat: () => effet(E, "los", 0.94, 60),
    solene: () => conf(E, "usa", 6),
  })[k]();
  P.g[k].r = lim(P.g[k].r - 18);
  P.g[k].m.unshift({ t: E.t, v: -18, x: "Vous lui devez un service" });
  for (const [a, b] of LIENS) {
    const o = a == k ? b : b == k ? a : null;
    if (o && lien(E, a, b) < -20) bouge(E, o, -4, `Vous avez demandé un service à ${leQui(E, k).n}`);
  }
  return `${leQui(E, k).n} accepte. ${SERVICES[k][1]}`;
}
/* réconcilier deux personnes, ou donner raison à l'une */
export function reconcilie(E, a, b) {
  const P = pol(E),
    c = cleL(E, a, b);
  if (!c || P.ag < 1) return null;
  P.ag--;
  P.li[c] = lim(P.li[c] + 35, -100, 100);
  bouge(E, a, 2);
  bouge(E, b, 2);
  apprends(E, "mediation");
  return P.li[c] > -10
    ? "Ils se sont serré la main. Le café était froid, mais bu."
    : "Ils se parlent de nouveau, par courriel, avec vous en copie.";
}
export function tranche(E, a, b) {
  const P = pol(E),
    c = cleL(E, a, b);
  if (!c || E.t < (P.trT ?? -99) + 28) return null;
  P.trT = E.t;
  P.li[c] = lim(P.li[c] - 15, -100, 100);
  bouge(E, a, 9, `Vous lui avez donné raison contre ${leQui(E, b).n}`);
  bouge(E, b, -11, `Vous avez donné raison à ${leQui(E, a).n}`);
  return `${leQui(E, a).n} vous remercie. ${leQui(E, b).n} prend note, à l'encre.`;
}
export const guerres = (E) => LIENS.filter(([a, b, , x]) => x && lien(E, a, b) <= -60);

/* ---------- les chefs de service et les cadres : deux caractères par service, qui s'accordent ou non */
export function chefs(E, b) {
  const P = pol(E);
  P.ch ??= {};
  const h = (n, s) => Math.floor(de1(E, "ch" + b.id + s + (P.ch[b.id]?.n || 0)) * n),
    un = (s) => {
      const f = h(2, s + "f"),
        K = Object.keys(TRAITS_CHEF),
        t = K[h(K.length, s + "t")],
        L = PRENOMS[f ? "f" : "h"];
      return {
        n: L[h(L.length, s + "p")] + " " + NOMS[h(NOMS.length, s + "n")],
        f,
        t,
        tr: TRAITS_CHEF[t][0][f],
        x: TRAITS_CHEF[t][1],
        v: [
          ["#f0c9a8", "#e8b28c", "#c98d63", "#8a5a3c"][h(4, s + "a")],
          f
            ? ["carre", "queue", "chignon", "long", "tresses"][h(5, s + "b")]
            : ["court", "ras", "barbe", "afro"][h(4, s + "b")],
          ["#1e1512", "#3a2418", "#6b3f22", "#b5651d", "#9b9b95"][h(5, s + "c")],
          s == "m" ? "#fff" : "#7fb2d9",
          s == "m" ? "#23479a" : "#fff",
          s == "m" ? "stetho" : "badge",
        ],
      };
    };
  const m = un("m"),
    c = un("c"),
    z = (P.ch[b.id] ??= { n: 0, e: null });
  if (z.e == null) {
    const paire = (L) => L.some(([x, y]) => (x == m.t && y == c.t) || (y == m.t && x == c.t));
    z.e = paire(HEURTS) ? 24 : paire(ACCORDS) ? 80 : Math.round(42 + de1(E, "en" + b.id + z.n) * 24);
  }
  return { m, c, e: z.e };
}
export function accorde(E, b) {
  const P = pol(E);
  if (P.ag < 1) return null;
  chefs(E, b);
  P.ag--;
  P.ch[b.id].e = lim(P.ch[b.id].e + 28);
  apprends(E, "mediation");
  return "Une heure à trois, porte fermée. Ils sont sortis par la même porte.";
}
export function remplaceCadre(E, b) {
  const P = pol(E);
  if (E.argent < 40) return null;
  chefs(E, b);
  M.verse(E, -40, "Remplacement d'un cadre");
  const n = P.ch[b.id].n + 1;
  P.ch[b.id] = { n, e: null };
  bouge(E, "odile", -6, `Vous avez changé les responsables ${SERV[b.k].de}`);
  b.fat = lim(b.fat + 4, 8, 96);
  const c = chefs(E, b);
  return `${c.m.n} et ${c.c.n} prennent le service. Le pot de départ a duré plus longtemps que le tuilage.`;
}
const effetChefs = (E) => {
  for (const b of soin(E)) {
    if (!SERV[b.k].M) continue;
    const { m, c, e } = chefs(E, b),
      A = TRAITS_CHEF[m.t],
      B = TRAITS_CHEF[c.t];
    b.chF = (A[2] + B[2]) * 0.6 + (e < 35 ? 5 : e > 70 ? -4 : 0);
    b.chL = 1 + (A[3] * B[3] - 1) * 0.6 + (e < 35 ? 0.015 : e > 70 ? -0.01 : 0);
  }
};

/* ---------- les effets lus chaque jour par le calcul général : rien tant que personne n'est ni ami ni ennemi */
const AMIS = {
  nadia: [
    ["soi", 3],
    ["soi", -3],
  ],
  patrice: [
    ["rec", 1.04],
    ["rec", 0.95],
  ],
  francoise: [
    ["fat", -2],
    ["fat", 2],
  ],
  thomas: [
    ["soi", 1],
    ["soi", -2],
  ],
  roche: [
    ["los", 0.985],
    ["los", 1.02],
  ],
  vauquelin: [
    ["ambu", 0.95],
    ["ambu", 1.04],
  ],
  odile: [
    ["fat", -2],
    ["fat", 3],
  ],
  victor: [
    ["ch", 0.985],
    ["ch", 1.015],
  ],
  castaing: [
    ["tut", 5],
    ["tut", -6],
  ],
  maire: [
    ["usa", 3],
    ["usa", -4],
  ],
  kergoat: [
    ["recM", 1.08],
    ["rec", 0.93],
  ],
  solene: [
    ["usa", 3],
    ["usa", -3],
  ],
};
export const effetAmi = (E, k) => {
  const r = pol(E).g[k].r;
  return r >= 72 ? AMIS[k][0] : r <= 28 ? AMIS[k][1] : null;
};
export function modifs(E) {
  if (!E.pol) return [];
  const m = [],
    p = (c, v) => m.push({ cle: c, v }),
    P = E.pol;
  for (const k in GENS) {
    const e = effetAmi(E, k);
    if (e) p(...e);
  }
  for (const k in CAMPS) {
    const h = P.cp[k],
      o = h >= 68 ? CAMPS[k].a : h <= 32 ? CAMPS[k].b : null;
    for (const c in o || {}) p(c, o[c]);
  }
  for (const g of guerres(E)) for (const c in g[4]) if (c != "ten") p(c, g[4][c]);
  return m;
}

/* ---------- les grands dossiers et les votes */
const moy = (E, L) => L.reduce((s, k) => s + pol(E).g[k].r, 0) / L.length;
export function avis(E, k, q) {
  const D = DOSSIERS[k],
    P = pol(E),
    d = P.dos?.k == k ? P.dos : { pl: {}, cc: 0 },
    cc = d.cc ? D.cc[2] : {};
  if (q == "unas" && D.av)
    return ((D.av.francoise || 0) + (cc.francoise || 0)) * 0.6 + (E.conf.soi - 50) * 0.4 + (d.pl.unas || 0);
  if (q == "elus") return (D.av.maire || 0) * 0.4 + (E.duo ? (E.duo.tq || 0) * 7 : (E.conf.usa - 55) * 0.7);
  if (q == "usagers") return (D.av.maire || 0) * 0.6 + (E.conf.usa - 50) * 0.5;
  if (q == "jeunes") return (D.cp.modernes || 0) * 0.6 + (E.conf.med - 50) * 0.5;
  return (D.av[q] || 0) + (cc[q] || 0) + (d.pl[q] || 0) + (P.g[q].r - 50) * 0.5;
}
export const sens = (v) => (v >= 5 ? 1 : v <= -5 ? -1 : 0);
export function instances(E, k) {
  const S = sieges(E),
    cse = Object.keys(SYND)
      .filter((s) => S[s])
      .map((s) => ({ q: SYND[s].qui || "unas", nom: SYND[s].t, n: S[s], v: sens(avis(E, k, SYND[s].qui || "unas")) })),
    tete = Object.keys(S).sort((a, b) => pol(E).sy[b] - pol(E).sy[a])[0],
    un = (q, nom, n) => ({ q, nom, n, v: sens(avis(E, k, q)) });
  const L = [
    { t: "Comité social d'établissement", x: "Les élus du personnel. Avis obligatoire.", k: "soi", L: cse },
    {
      t: "Commission médicale",
      x: "Les médecins. Avis obligatoire.",
      k: "med",
      L: [
        un("roche", "Docteur Roche", 3),
        un("vauquelin", "Docteur Vauquelin", 3),
        un("jeunes", "Internes et jeunes médecins", 2),
      ],
    },
    {
      t: "Conseil de surveillance",
      x: "La ville, les usagers, l'ARS, le personnel.",
      k: "tut",
      L: [
        un("maire", leQui(E, "maire").n + ", maire", 1),
        un("elus", E.duo ? "Deux élus de quartier" : "Deux élus de la ville", 2),
        un("usagers", "Les usagers", 2),
        un("castaing", "Une personnalité choisie par l'ARS", 1),
        un("roche", "La commission médicale", 1),
        un("odile", "Les soignants", 1),
        un(SYND[tete].qui || "unas", SYND[tete].t, 1),
      ],
    },
  ];
  const pa = DOSSIERS[k].par;
  if (pa) L.push({ t: pa.t, par: 1, L: pa.L.map(([q, nom, n]) => un(q, nom, n)) });
  for (const i of L) {
    i.p = i.L.reduce((s, z) => s + (z.v > 0 ? z.n : 0), 0);
    i.c = i.L.reduce((s, z) => s + (z.v < 0 ? z.n : 0), 0);
    i.n = i.L.reduce((s, z) => s + z.n, 0);
    i.unanime = i.c == i.n;
    i.ok = i.p > i.c;
  }
  return L;
}
export const siege = (E, k, q) => instances(E, k).some((i) => i.L.some((z) => z.q == q));
export const prets = (E) =>
  Object.keys(DOSSIERS).filter(
    (k) =>
      !pol(E).fait[k] &&
      (k != "gardes" || !E.voisinFerme) &&
      (!DOSSIERS[k].si || DOSSIERS[k].si(E)) &&
      !(DOSSIERS[k].par && (E.t < (pol(E).parT ?? -1) || E.t < (pol(E).ref?.[k] ?? -999) + 182)),
  );
export function ouvre(E, k) {
  const P = pol(E);
  if (P.dos || P.gr || P.mo || E.t < (P.dosT ?? -99) + 42 || P.fait[k]) return null;
  P.dos = { k, t0: E.t, fin: E.t + 42, pl: {}, cc: 0, tour: 1 };
  for (const q in GENS) {
    const a = DOSSIERS[k].av[q] || 0;
    if (a <= -20) bouge(E, q, -2);
  }
  apprends(E, "instances");
  return "Le dossier est inscrit à l'ordre du jour. Les votes ont lieu dans six semaines.";
}
export function convainc(E, q) {
  const P = pol(E),
    d = P.dos || P.mo;
  if (!d || P.ag < 1 || (d.vu?.[q] || 0) >= (P.dos ? 2 : 1)) return null;
  P.ag--;
  d.pl[q] = (d.pl[q] || 0) + 12;
  (d.vu ??= {})[q] = (d.vu[q] || 0) + 1;
  const v = P.dos ? sens(avis(E, d.k, q)) : Math.sign(Math.round(RP.voixM(E, q) / 3));
  return v > 0
    ? "C'est oui. Il a fallu relire l'annexe 3 ensemble."
    : v == 0
      ? "Ce sera une abstention, avec un regard appuyé."
      : "Toujours non. Mais un non mieux argumenté.";
}
export function concede(E) {
  const d = pol(E).dos;
  if (!d || d.cc) return null;
  d.cc = 1;
  return `Ajouté au dossier : ${min(DOSSIERS[d.k].cc[0])}.`;
}
export function retire(E) {
  const P = pol(E);
  if (!P.dos) return null;
  if (DOSSIERS[P.dos.k].par && P.dos.v) {
    (P.ref ??= {})[P.dos.k] = E.t;
    P.perdus = (P.perdus || 0) + 1;
    journal(E, `${DOSSIERS[P.dos.k].t} : le partenaire a dit non.`, "#8f1f19");
  }
  P.dos = null;
  P.dosT = E.t;
  courant(E, "modernes", -5);
  courant(E, "anciens", 4);
  return "Le dossier est retiré. Les Anciens avaient parié sur jeudi.";
}
function applique(E) {
  const P = pol(E),
    d = P.dos,
    D = DOSSIERS[d.k],
    I = instances(E, d.k);
  if (D.par) M.investit(E, null, D.c, D.t);
  else M.verse(E, -D.c, D.t);
  if (D.par) {
    const p = RP.obtient(E, d.k);
    p.cc = d.cc ? D.cc[1] : 0;
  } else {
    effet(E, "dot", -(D.an + (d.cc ? D.cc[1] : 0)));
    for (const [c, v] of D.ef) effet(E, c, v);
  }
  P.fait[d.k] = E.t;
  P.dos = null;
  P.dosT = E.t;
  for (const c in D.cp) courant(E, c, D.cp[c]);
  const pas = [];
  for (const i of I) {
    if (i.par) continue;
    if (i.ok) conf(E, i.k, 2);
    else {
      const f = i.c / i.n;
      conf(E, i.k, -9 * f);
      if (i.k == "soi") P.ten = lim(P.ten + 20 * f);
      pas.push((i.k == "med" ? "de la " : "du ") + i.t.toLowerCase());
    }
    for (const z of i.L) if (z.v && P.g[z.q]) bouge(E, z.q, z.v > 0 ? 3 : -5, `Votre dossier : ${min(D.t)}`);
  }
  apprends(E, "instances");
  journal(
    E,
    `${D.t} : réforme appliquée${pas.length ? `, contre l'avis ${pas.join(pas.length > 2 ? ", " : " et ").replace(/, (?=[^,]*$)/, " et ")}` : ""}.`,
    "#152a63",
  );
  return D.r;
}

/* ---------- le conflit social */
export const PALIERS = [
  [0, "Calme"],
  [35, "Des tracts circulent"],
  [50, "Assemblée générale"],
  [62, "Préavis de grève"],
];
export const palier = (E) => {
  const t = pol(E).ten;
  return pol(E).gr?.ph ? 4 : pol(E).gr ? 3 : PALIERS.filter((z) => t >= z[0]).length - 1;
};
export const REVEND = {
  postes: { t: "Des postes", n: ["Aucun", "Trois", "Six"], c: [0, 150, 300], an: 1 },
  repos: { t: "La fin des rappels sur repos", n: ["Non", "La nuit", "Partout"], c: [0, 95, 190], an: 1 },
  prime: { t: "Une prime", n: ["Non", "Petite", "Grande"], c: [0, 150, 300] },
  heures: { t: "Les heures dues", n: ["Plus tard", "La moitié", "Toutes"], c: [0, 120, 240] },
  plan: { t: "Le planning un mois à l'avance", n: ["Non", "À l'essai", "Partout"], c: [0, 30, 60], an: 1 },
};
/* un syndicat signe quand ce qu'on lui donne dépasse son seuil. Le seuil baisse avec la confiance, et monte avec la colère */
export const seuil = (E, s) => {
  const P = pol(E),
    q = SYND[s].qui,
    r = q ? P.g[q].r : (E.conf.soi + 50) / 2,
    g = P.gr,
    j = g?.ph ? E.t - g.t1 : 0;
  return lim(
    3.4 +
      SYND[s].s -
      (r - 50) / 22 +
      (P.ten - 65) / 40 -
      (j > 18 ? (j - 18) * 0.08 : 0) +
      (SYND[s].t == "NORD" && g?.ph ? 0.8 : 0),
    1,
    7,
  );
};
export const offreS = (E, s) => {
  const d = pol(E).gr?.d || {};
  return Object.entries(SYND[s].v).reduce((a, [k, v]) => a + (v * (d[k] || 0)) / 2, 0);
};
export const signent = (E) => Object.keys(SYND).filter((s) => offreS(E, s) >= seuil(E, s));
export const majorite = (E) => signent(E).reduce((s, k) => s + pol(E).sy[k], 0);
export const coutAccord = (E) => {
  const d = pol(E).gr?.d || {};
  let u = 0,
    a = 0;
  for (const k in REVEND) {
    const v = REVEND[k].c[d[k] || 0];
    REVEND[k].an ? (a += v) : (u += v);
  }
  return { u, a };
};
export function preavis(E) {
  const P = pol(E);
  if (P.gr || E.nuit) return 0;
  const S = ["cgr", "fm", "nord"].sort((a, b) => P.g[SYND[a].qui].r - P.g[SYND[b].qui].r)[0];
  P.gr = { s: S, t0: E.t, ph: 0, d: {}, as: 1, part: 0 };
  E.greveT = E.t;
  pose(E, "conflit");
  journal(E, `Préavis de grève déposé par ${SYND[S].t}.`, "#8f1f19");
  return 1;
}
export function demarre(E) {
  const P = pol(E),
    g = P.gr;
  if (!g || g.ph) return;
  g.ph = 1;
  g.t1 = E.t;
  g.p0 = g.part = lim(0.12 + P.ten * 0.0035, 0.15, 0.5);
  journal(E, "La grève commence.", "#8f1f19");
}
export function assigne(E, n) {
  const g = pol(E).gr;
  if (!g || (n == 2 && g.annule)) return;
  g.as = n;
  if (n == 2) g.asT ??= E.t;
  else g.asT = null;
}
export function signe(E) {
  const P = pol(E),
    g = P.gr;
  if (!g || majorite(E) < 50) return null;
  const { u, a } = coutAccord(E),
    d = g.d,
    S = signent(E);
  if (u) M.verse(E, -u, "Accord avec les syndicats");
  if (a) effet(E, "dot", -a);
  if (d.postes) E.volantS = (E.volantS || 0) + d.postes * 3;
  if (d.repos) {
    effet(E, "fat", -4 * d.repos);
    if (d.repos == 2) E.pool = 1;
  }
  if (d.prime) effet(E, "soi", 3 * d.prime, 182);
  if (d.plan) effet(E, "fat", -1.5 * d.plan);
  if (d.heures) courant(E, "heures", 9 * d.heures);
  const j = g.ph ? Math.round(E.t - g.t1) : 0;
  P.gr = null;
  P.ten = 22;
  E.cartes = (E.cartes || []).filter((c) => c.k != "conflit");
  for (const s in SYND)
    if (SYND[s].qui)
      bouge(
        E,
        SYND[s].qui,
        S.includes(s) ? 8 : -4,
        S.includes(s) ? "Vous avez signé un accord" : "Vous avez signé un accord sans son syndicat",
      );
  conf(E, "soi", 8);
  apprends(E, "accord");
  journal(
    E,
    `Accord signé avec ${S.map((s) => SYND[s].t).join(", ")}${j ? `, après ${j} jours de grève` : ""}.`,
    "#197754",
  );
  return `Accord valable : les signataires pèsent ${Math.round(S.reduce((s, k) => s + P.sy[k], 0))} % des voix. Chacun racontera la victoire à sa façon.`;
}
function greveJour(E) {
  const P = pol(E),
    g = P.gr;
  if (!g) return;
  if (!g.ph) {
    E.gp = 0;
    return;
  }
  const j = E.t - g.t1;
  if (j > 9) g.part *= 0.975;
  E.gp = g.part * [1, 0.68, 0.3][g.as];
  E.argent += E.gp * E.bats.reduce((s, b) => s + b.s, 0) * 0.13;
  conf(E, "usa", -0.12);
  P.ten = lim(P.ten - 0.5);
  E.an.grJ = (E.an.grJ || 0) + 1;
  if (g.as == 2 && g.asT != null && E.t - g.asT >= 4) {
    g.asT = null;
    g.as = 1;
    g.annule = 1;
    P.ten = lim(P.ten + 12);
    g.part = lim(g.part + 0.08, 0, 0.55);
    M.verse(E, -30, "Assignations suspendues par le juge");
    bouge(E, "thomas", -6, "Vous avez assigné presque tout le monde");
    bouge(E, "nadia", -6, "Vous avez assigné presque tout le monde");
    apprends(E, "assigne");
    E.ev.push([
      "dit",
      "Le juge suspend vos assignations : presque tout le monde était désigné. Retour au service minimum, et 30 000 € de frais.",
    ]);
  }
  if (g.part < 0.07) {
    P.gr = null;
    P.ten = 46;
    E.gp = 0;
    E.cartes = (E.cartes || []).filter((c) => c.k != "conflit");
    conf(E, "soi", -7);
    for (const s in SYND) if (SYND[s].qui) bouge(E, SYND[s].qui, -6, "La grève s'est éteinte sans accord");
    journal(E, "La grève s'éteint sans accord.", "#44443f");
    E.ev.push(["dit", "La grève s'éteint, faute de grévistes. Rien n'est réglé, et tout le monde le sait."]);
  }
}

/* ---------- les élections professionnelles : tous les quatre ans. Les prochaines tombent en décembre de l'année 4 */
function elections(E) {
  const P = pol(E),
    av = { ...P.sy };
  let s = 0;
  for (const k in SYND) {
    const r = SYND[k].qui ? P.g[SYND[k].qui].r : E.conf.soi,
      mec = (50 - E.conf.soi) * (["cgr", "nord"].includes(k) ? 0.01 : -0.004);
    P.sy[k] = Math.max(
      2,
      P.sy[k] *
        lim(
          1 +
            (k == "cfdr" || k == "unas" ? (r - 50) * 0.006 : (50 - r) * 0.003) +
            mec +
            (tire(E, "el" + k) - 0.5) * 0.2,
          0.72,
          1.4,
        ),
    );
    s += P.sy[k];
  }
  for (const k in SYND) P.sy[k] = (P.sy[k] / s) * 100;
  const L = Object.keys(SYND).sort((a, b) => P.sy[b] - P.sy[a]),
    h = L.map((k) => [k, P.sy[k] - av[k]]).sort((a, b) => b[1] - a[1])[0];
  apprends(E, "elections");
  const t = `Élections professionnelles : ${L.slice(0, 3)
    .map((k) => `${SYND[k].t} ${P.sy[k].toLocaleString("fr", { maximumFractionDigits: 1 })} %`)
    .join(", ")}. ${SYND[h[0]].t} progresse le plus. Tous les syndicats se déclarent satisfaits.`;
  journal(E, t, "#152a63");
  E.ev.push(["dit", t]);
}

/* ---------- ce que font les alliés et les adversaires quand on ne leur demande rien */
const ten = (E, v) => {
    const P = pol(E);
    P.ten = lim(P.ten + v);
  },
  fat = (E, v) => soin(E).forEach((b) => (b.fat = lim(b.fat + v, 8, 96)));
/* pour chacun : ce qu'il fait contre vous, puis pour vous. Un même texte ne revient pas avant deux ans */
const COUPS = {
  kergoat: [
    [
      (E) => {
        const b = soin(E)
          .filter((b) => b.k != "urg" && b.m > 1)
          .sort((x, y) => y.m - x.m)[0];
        if (!b) return 0;
        b.m--;
        return 1;
      },
      [
        "La clinique a recruté un de vos médecins. Il a laissé sa blouse, repassée.",
        "Un de vos médecins opère désormais en face. Il vous fait signe depuis la fenêtre.",
        "La clinique a organisé un petit déjeuner pour vos médecins. Il en est revenu un de moins.",
      ],
    ],
    [
      (E) => {
        E.volantM = (E.volantM || 0) + 1;
        return 1;
      },
      [
        "La clinique vous prête un anesthésiste. Il demande où se trouve le salon.",
        "Édouard de Kergoat vous envoie un médecin pour l'hiver. Il a prévu ses propres capsules de café.",
      ],
    ],
  ],
  solene: [
    [
      (E) => {
        conf(E, "usa", -4);
        return 1;
      },
      [
        "Le Courrier titre : « À l'hôpital, l'attente a son abonnement ».",
        "Le Courrier publie le classement des salles d'attente de la région. La vôtre concourt dans deux catégories.",
        "Solène Abiven a passé une nuit aux urgences, incognito. Tout le monde l'a reconnue. Elle n'a pas vu de médecin.",
        "Le Courrier ouvre une rubrique « Mon passage à l'hôpital ». Elle paraît tous les jours.",
      ],
    ],
    [
      (E) => {
        conf(E, "usa", 3);
        return 1;
      },
      [
        "Le Courrier consacre une page à vos équipes. La photo est floue, l'article est bon.",
        "Le Courrier annonce une bonne nouvelle sur l'hôpital. Un rectificatif était prêt, par habitude.",
        "Solène Abiven a suivi une aide-soignante pendant douze heures. Elle a demandé à s'asseoir au bout de trois.",
      ],
    ],
  ],
  castaing: [
    [
      (E) => {
        conf(E, "tut", -4);
        M.verse(E, -40, "Audit demandé par l'ARS");
        return 1;
      },
      [
        "L'ARS demande un audit. Il conclut qu'il faudrait un audit plus complet.",
        "L'ARS réclame quatorze indicateurs pour vendredi. Deux d'entre eux n'existent pas encore.",
        "Hélène Castaing vous convoque. La réunion porte sur la réduction du nombre de réunions.",
      ],
    ],
    [
      (E) => {
        M.verse(E, 150, "Reliquat de crédits de l'ARS");
        return 1;
      },
      [
        "L'ARS a un reliquat de crédits à dépenser avant vendredi : 150 000 € pour vous.",
        "Hélène Castaing a retrouvé une enveloppe de 150 000 €. Elle portait déjà votre adresse, de son écriture.",
      ],
    ],
  ],
  maire: [
    [
      (E) => {
        conf(E, "usa", -4);
        return 1;
      },
      [
        "Le maire inaugure une fontaine et regrette, devant la presse, l'état de votre salle d'attente.",
        "Le maire a visité vos urgences avec un photographe. Il a attendu onze minutes, et compté tout haut.",
        "Au marché, le maire renvoie chaque plainte vers votre bureau. Il a fait imprimer un plan d'accès.",
      ],
    ],
    [
      (E) => {
        M.verse(E, 80, "Aide de la ville");
        return 1;
      },
      [
        "La ville verse 80 000 € pour vos jardins. Une plaque est déjà gravée, à son nom.",
        "La ville finance un arrêt de bus et vous verse 80 000 €. Le bus passe le mardi.",
      ],
    ],
  ],
  roche: [
    [
      (E) => {
        conf(E, "med", -3);
        return 1;
      },
      [
        "La commission médicale s'est réunie sans vous prévenir. Le compte rendu fait une ligne : « Le directeur était absent. »",
        "Le docteur Roche a répondu à votre note par une note. La sienne a des références bibliographiques.",
        "Trois chefs de service refusent l'entretien annuel. Ils ont envoyé leurs internes à leur place.",
      ],
    ],
    [
      (E) => {
        conf(E, "med", 3);
        return 1;
      },
      [
        "Le docteur Roche a défendu votre budget devant ses confrères. Deux d'entre eux ont applaudi, dont un par erreur.",
        "Le docteur Roche a convaincu les cardiologues de commencer leur visite à 8 heures. Certains patients dormaient encore.",
      ],
    ],
  ],
  vauquelin: [
    [
      (E) => {
        effet(E, "ambu", 1.08, 60);
        return 1;
      },
      [
        "Le bloc applique le règlement à la lettre. Le programme déborde jusqu'à 19 h.",
        "Le docteur Vauquelin a vérifié tous les tabourets du bloc. Pendant ce temps, personne n'a opéré.",
      ],
    ],
    [
      (E) => {
        effet(E, "ambu", 0.93, 60);
        return 1;
      },
      [
        "Le docteur Vauquelin a réorganisé le programme du bloc. Tout le monde commence à l'heure, y compris elle.",
        "Le bloc a gagné quarante minutes par jour. Il a suffi de cacher la machine à café.",
      ],
    ],
  ],
  odile: [
    [
      (E) => {
        fat(E, 3);
        return 1;
      },
      [
        "Odile Marchetti prend tous ses congés d'un coup. On découvre ce qu'elle faisait.",
        "Quatre cadres ont posé le même jour de repos. Le planning tient debout, contre un mur.",
      ],
    ],
    [
      (E) => {
        fat(E, -3);
        return 1;
      },
      [
        "Odile Marchetti a refait trois plannings pendant le week-end. Elle dit que cela la détend.",
        "Odile Marchetti a trouvé des remplaçants pour tout le mois. Elle refuse de dire où.",
      ],
    ],
  ],
  victor: [
    [
      (E) => {
        M.verse(E, -60, "Facture retrouvée");
        return 1;
      },
      [
        "Victor Salins a trouvé une facture de 2019. Il l'a payée le jour même, avec les pénalités.",
        "Victor Salins a classé votre demande d'achat dans « Poésie ». Le fournisseur a facturé le retard.",
      ],
    ],
    [
      (E) => {
        M.verse(E, 70, "Contrat renégocié");
        return 1;
      },
      [
        "Victor Salins a renégocié le contrat des photocopieurs. 70 000 €, et une cartouche offerte.",
        "Victor Salins a découvert que l'hôpital payait l'assurance d'un voilier. 70 000 € remboursés, sans le voilier.",
      ],
    ],
  ],
  nadia: [
    [
      (E) => {
        ten(E, 8);
        return 1;
      },
      [
        "Un tract circule. Il ne contient qu'un nombre : celui des heures que l'hôpital doit à ses agents.",
        "La CGR a posé un compteur de postes vacants dans le hall. Il est mis à jour plus souvent que le vôtre.",
        "Nadia Ferhat a lu votre dernier message aux équipes à voix haute, avec les silences.",
      ],
    ],
    [
      (E) => {
        ten(E, -8);
        return 1;
      },
      [
        "La CGR annonce qu'elle « prend acte avec prudence ». Personne n'avait entendu cela depuis 2009.",
        "Nadia Ferhat a fait retirer un tract. Il contenait une erreur en votre défaveur.",
      ],
    ],
  ],
  patrice: [
    [
      (E) => {
        ten(E, 9);
        bouge(E, "nadia", -3);
        return 1;
      },
      [
        "Force majeure réclame le double de ce que demande la CGR. La CGR demande le triple.",
        "Patrice Gomont a quitté la réunion avant son début. Il tenait à être le premier.",
      ],
    ],
    [
      (E) => {
        ten(E, -6);
        return 1;
      },
      [
        "Patrice Gomont a quitté la réunion en disant bonjour. L'huissier n'avait pas prévu ce cas.",
        "Force majeure salue « une avancée arrachée à la direction ». C'est vous qui l'aviez proposée.",
      ],
    ],
  ],
  francoise: [
    [
      (E) => {
        conf(E, "soi", -2);
        return 1;
      },
      [
        "La CFDR suspend sa participation au groupe de travail sur les groupes de travail.",
        "La CFDR regrette. Elle regrette sur deux pages, avec un sommaire.",
      ],
    ],
    [
      (E) => {
        conf(E, "soi", 2);
        return 1;
      },
      [
        "La CFDR propose un calendrier de négociation. Les dates tombent un jour ouvrable.",
        "Françoise Abgrall a relu votre projet et corrigé le total. Il est désormais juste.",
      ],
    ],
  ],
  thomas: [
    [
      (E) => {
        ten(E, 10);
        return 1;
      },
      [
        "NORD convoque une assemblée générale. Ordre du jour : la suite de la précédente.",
        "NORD occupe votre salle de réunion. Il a voté le renouvellement de l'occupation, puis l'ordre des siestes.",
      ],
    ],
    [
      (E) => {
        ten(E, -6);
        return 1;
      },
      [
        "NORD s'abstient. Ses propres élus ont demandé un recomptage.",
        "Thomas Riva a déclaré que la situation était « moins pire ». Il a aussitôt convoqué une assemblée pour s'expliquer.",
      ],
    ],
  ],
};
function coup(E, j) {
  const P = pol(E);
  if (j < (P.cT ?? 90) || E.cartes?.length) return;
  P.cT = j + 55 + Math.floor(tire(E, "ct" + j) * 45);
  P.cU ??= {};
  const L = [];
  for (const k in COUPS) {
    const r = P.g[k].r,
      i = r <= 28 ? 0 : r >= 72 ? 1 : -1;
    if (i < 0 || P.cD == k) continue;
    COUPS[k][i][1].forEach((t, q) => {
      if (!(j < (P.cU[k + i + q] ?? -999) + 700) && apropos(E, t)) L.push([k, i, q, t]);
    });
  }
  if (!L.length) return;
  const [k, i, q, t] = L[Math.floor(tire(E, "cq" + j) * L.length)];
  if (!COUPS[k][i][0](E)) return;
  P.cD = k;
  P.cU[k + i + q] = j;
  journal(E, t, i ? "#197754" : "#8f1f19");
  E.ev.push(["dit", t]);
}

/* deux fois dans le mandat, le conflit vient d'ailleurs : une réforme nationale, un appel de tous les syndicats */
const APPELS = [
  "Appel national à la grève contre la réforme des carrières. Vos agents y répondent, avec une liste de demandes qui, elle, est locale.",
  "Appel national à la grève pour les effectifs. Le ministre a déclaré qu'il entendait. Il n'a pas précisé quoi.",
];
function national(E, j) {
  const P = pol(E);
  P.na ??= 0;
  const q = [AN + 215, 3 * AN + 95][P.na];
  if (
    q == null ||
    j < q + Math.floor(tire(E, "na" + P.na) * 60) ||
    E.cartes?.some((c) => !c.p) ||
    P.gr ||
    E.nuit ||
    E.noir ||
    E.seul
  )
    return;
  const t = APPELS[P.na++];
  if (j > q + 200) return;
  P.ten = lim(P.ten + 32);
  journal(E, t, "#8f1f19");
  E.ev.push(["dit", t]);
  if (P.ten >= 62) preavis(E);
}

/* ---------- les petites histoires : un patient, un agent, une surprise. Jamais deux à la fois, jamais pendant une crise */
/* un texte qui parle du bloc, de la radio ou de la maternité attend qu'ils ouvrent */
const lieu = (E, u) => {
  const K = {
    urg: ["urg"],
    med: ["med"],
    ger: ["ger", "smr", "med"],
    blo: ["chir", "bloc", "hdj"],
    mat: ["mat"],
    ima: ["ima"],
    dia: ["dia"],
  }[u] || [u];
  for (const k of K) {
    const b = E.bats.find((b) => b.k == k && M.actif(E, b) && !b.som);
    if (b) return b;
  }
  return null;
};
function raconte(E, j) {
  const P = pol(E);
  if (j < P.hT || E.cartes?.length || P.gr || E.nuit || E.noir || E.seul || E.t % AN > 352 || E.argent < -1200) return;
  const pas = (z) => !P.vu.includes(z),
    bonE = (z) => pas(z) && apropos(E, EVENTS[z]) && (!EVENTS[z].si || EVENTS[z].si(E, P));
  /* une scène sans enjeu, de temps en temps : elle se lit, elle ne demande rien */
  if (j >= (P.scT ?? 120)) {
    P.scT = j + 75 + Math.floor(tire(E, "sc" + j) * 40);
    const S = CZ.SCENES.filter((z) => EVENTS[z] && bonE(z)),
      k = S[Math.floor(tire(E, "sd" + j) * S.length)];
    if (k) {
      P.vu.push(k);
      CAL.note(E, `${EVENTS[k].n}. ${EVENTS[k].t}`);
    }
  }
  const s = P.suite.filter((z) => z.j <= j && apropos(E, RECITS[z.k]))[0];
  let k = null,
    ca = "";
  if (s) {
    P.suite.splice(P.suite.indexOf(s), 1);
    k = s.k;
    ca = "La suite d'une histoire que vous avez déjà croisée.";
  } else {
    const L = [
        ...Object.keys(EVENTS).filter((z) => !CZ.scene(z) && bonE(z)),
        ...Object.keys(PATIENTS).filter(
          (z) => pas(z) && apropos(E, PATIENTS[z]) && lieu(E, PATIENTS[z].u) && (!PATIENTS[z].si || PATIENTS[z].si(E)),
        ),
        ...(P.suite.length > 1
          ? []
          : ["gwen1", "dylan1", "fabrice1", "gaspard1", "hortense1", "moussa1", "yvette1", "edmond1"].filter(
              (z) => pas(z) && apropos(E, [RECITS[z], AGENTS[RECITS[z].q]]) && lieu(E, RECITS[z].u),
            )),
      ],
      m = CZ.choisit(E, L, (z) => tire(E, "h" + z + P.vu.length), P.hC);
    if (m) {
      k = m.k;
      ca = m.x;
      P.hC = m.c;
    }
  }
  /* quatre à six histoires par an. Sans cause visible, on attend */ P.hT =
    j + (k ? 56 : 14) + Math.floor(tire(E, "ht" + j) * 26);
  if (!k || !CARTES["h:" + k]) return;
  P.vu.push(k);
  const u = (PATIENTS[k] || RECITS[k] || {}).u,
    b = u && lieu(E, u);
  if ((PATIENTS[k] || RECITS[k]) && !b) return;
  pose(E, "h:" + k);
  const c = E.cartes.at(-1);
  c.p = 1;
  c.ca = ca;
  if (b) c.b = b.id;
  if (PATIENTS[k] && b) {
    const q = E.pats.find((p) => p.b == b.id && p.et != "marche");
    if (q) {
      q.nom = PATIENTS[k].n;
      c.pt = q.id;
    }
  }
}

/* ---------- chaque jour */
export function jour(E, j) {
  const P = pol(E),
    d = j % AN,
    an = M.annee(E);
  if (E.t >= P.agT) {
    P.agT = E.t + 14;
    P.ag = Math.min(3, P.ag + 1);
  }
  /* sans nouvelle décision, chacun revient doucement vers ce que l'hôpital lui montre */
  const r = M.resultat(E) / Math.max(1, E.an.rec + E.an.dot),
    v = {
      nadia: 50 + (E.conf.soi - 55) * 0.35,
      francoise: 52 + (E.conf.soi - 55) * 0.35,
      patrice: 48 + (E.conf.soi - 55) * 0.25,
      thomas: 40 + (E.conf.soi - 55) * 0.2,
      odile: 50 + (45 - (E.fm || 30)) * 0.5 + (E.conf.soi - 55) * 0.2,
      roche: 50 + (E.conf.med - 60) * 0.4,
      vauquelin: 50 + (E.conf.med - 60) * 0.35,
      victor: 50 + lim(r * 300 + E.argent / 400, -22, 22),
      castaing: 50 + (E.conf.tut - 60) * 0.4,
      maire: 50 + (E.conf.usa - 65) * 0.4,
      solene: 50 + (E.conf.usa - 65) * 0.4,
      kergoat: 58 - (M.part(E) - 0.65) * 60,
    };
  /* un directeur en place use ses soutiens : chaque année a ses déçus, davantage dans une grande maison */ v.maire +=
    (E.duo?.tq || 0) * 4 + (E.ma == "v" ? (EC.note(E) - 32) * 0.15 : 0) - Math.min(8, E.an.grJ || 0);
  const us = Math.min(9, Math.max(0, an - 2) * 3) * Math.min(1, E.bats.length / 9);
  for (const k in v) v[k] -= us;
  for (const k in v) P.g[k].r = lim(P.g[k].r + (v[k] - P.g[k].r) * 0.0035, 2, 98);
  for (const [a, b, x] of LIENS) {
    const c = a + "-" + b;
    P.li[c] = lim(P.li[c] + (x - P.li[c]) * 0.001, -100, 100);
  }
  /* les courants : l'argent, le calme, le mouvement, les heures */
  const neuf =
      E.bats.filter((b) => b.k != "arb" && (b.dates || []).some((t) => E.t - t < 182)).length +
      (E.regles || []).filter((r) => E.t - r.t0 < 182).length,
    vac =
      E.bats.reduce((s, b) => s + Math.max(0, M.cible(b, "S") - b.s), 0) /
      Math.max(
        20,
        E.bats.reduce((s, b) => s + b.s, 0),
      ),
    w = {
      heures: 62 - (E.fm || 30) * 0.35 - vac * 50 + (E.conf.soi - 55) * 0.25,
      anciens: 58 - neuf * 4.5,
      modernes: 42 + neuf * 5 + (E.projet ? 4 : 0),
      comptes: 50 + lim(r * 350 + E.argent / 500, -25, 25),
    };
  for (const k in w) P.cp[k] = lim(P.cp[k] + (w[k] - P.cp[k]) * 0.008, 2, 98);
  /* la tension */
  const rs = Object.keys(SYND).reduce((s, k) => s + ((SYND[k].qui ? P.g[SYND[k].qui].r : 50) * P.sy[k]) / 100, 0),
    ct = lim(
      18 +
        (55 - E.conf.soi) * 1.05 +
        (50 - rs) * 0.9 +
        Math.max(0, (E.fm || 30) - 48) * 0.9 +
        (50 - P.cp.heures) * 0.35 +
        guerres(E).reduce((s, g) => s + (g[4].ten || 0), 0),
      4,
      96,
    );
  if (!P.gr?.ph) P.ten = lim(P.ten + (ct - P.ten) * 0.025);
  const pa = P.ten >= 50 ? 2 : P.ten >= 35 ? 1 : 0;
  if (pa > (P.pa || 0) && !P.gr && j > 60 && E.t > (P.paT ?? -99) + 60) {
    P.paT = E.t;
    const t = [
      "",
      "Un tract est affiché à côté de la pointeuse. Les fautes ont été corrigées à la main, par un inconnu.",
      "Assemblée générale dans le hall. Le café est offert par Force majeure, et contesté par la CGR.",
    ][pa];
    journal(E, t, "#8f1f19");
    E.ev.push(["dit", t]);
  }
  P.pa = pa;
  if (
    P.ten >= 62 &&
    !P.gr &&
    E.t > (E.greveT ?? -999) + 240 &&
    j > 200 &&
    !E.seul &&
    !E.noir &&
    !E.cs &&
    !E.cartes?.some((c) => CARTES[c.k]?.crise)
  )
    preavis(E);
  greveJour(E);
  if (!P.gr && E.gp) E.gp = 0;
  /* la grève nationale s'ajoute à un conflit de la maison */ if (E.nat) {
    if (E.nat.f > E.t) {
      const p = P.gr?.ph ? E.nat.p * 0.4 : E.nat.p;
      E.gp = Math.min(0.6, (P.gr?.ph ? E.gp : 0) + p);
      E.argent += p * E.bats.reduce((s, b) => s + b.s, 0) * 0.13;
    } else {
      E.nat = null;
      if (!P.gr?.ph) E.gp = 0;
    }
  }
  effetChefs(E);
  if (P.dos && E.t >= P.dos.fin && !P.dos.v && !E.nuit) {
    P.dos.v = 1;
    pose(E, "vote");
  }
  if (an == 4 && d == 340 && !P.elu) {
    P.elu = 1;
    elections(E);
  }
  if (!E.seul && (an < 6 || E.duo)) {
    national(E, j);
    coup(E, j);
    raconte(E, j);
  }
}

/* ---------- les cartes de ce module */
const dosD = (E) => DOSSIERS[pol(E).dos?.k];
export const CARTE = {
  conflit: {
    t: (E) => (pol(E).gr?.ph ? "La grève" : "Préavis de grève"),
    j: 7,
    d: 0,
    crise: 1,
    txt: () => "",
    c: [
      {
        t: "Laisser la grève commencer",
        e: "",
        si: (E) => E.t >= pol(E).gr?.t0 + 5.5,
        f: (E) => {
          demarre(E);
          const c = { id: E.nid++, k: "conflit", t0: E.t, fin: E.t + 9999 };
          E.cartes.push(c);
          return "La grève commence. Les agents indispensables sont assignés un par un.";
        },
      },
    ],
  },
  vote: {
    t: "Les instances ont voté",
    j: 21,
    d: 2,
    txt: (E) => {
      const D = dosD(E);
      return D
        ? `${D.t}. ${instances(E, pol(E).dos.k).filter((i) => i.ok && !i.par).length} instances sur 3 y sont favorables. ${D.par ? `${D.par.t} : ${instances(E, pol(E).dos.k).at(-1).ok ? "favorable. La convention peut être signée." : "défavorable. Sans le partenaire, rien ne se construit."}` : "Leurs avis ne vous lient pas : la décision est la vôtre, le souvenir est le leur."}`
        : "";
    },
    c: [
      {
        t: (E) => (dosD(E)?.par ? "Signer la convention" : "Appliquer la réforme"),
        e: (E) => {
          const d = pol(E).dos,
            D = dosD(E);
          if (!D) return "";
          const I = instances(E, d.k)[0];
          if (D.par && !instances(E, d.k).at(-1).ok) return `Impossible : ${D.par.t.toLowerCase()}, vote défavorable.`;
          return I.unanime && d.tour == 1
            ? "Impossible ce mois-ci : le comité social a voté contre à l'unanimité. La loi impose une seconde délibération."
            : `${eurs(D.c)} maintenant, ${D.an + (d.cc ? D.cc[1] : 0) < 0 ? `${eurs(D.an + (d.cc ? D.cc[1] : 0))} de recettes` : eurs(D.an + (d.cc ? D.cc[1] : 0))} par an.`;
        },
        si: (E) => {
          const d = pol(E).dos,
            D = dosD(E);
          return (
            !!D &&
            (!D.par || instances(E, d.k).at(-1).ok) &&
            E.argent - D.c > -400 &&
            !(d.tour == 1 && instances(E, d.k)[0].unanime)
          );
        },
        f: applique,
      },
      {
        t: "Revenir devant elles dans trois semaines",
        e: "Le temps de convaincre, ou de corriger le dossier.",
        si: (E) => pol(E).dos?.tour == 1,
        f: (E) => {
          const d = pol(E).dos;
          d.tour = 2;
          d.v = 0;
          d.fin = E.t + 21;
          return "Nouvelle convocation dans huit jours, nouveau vote dans trois semaines.";
        },
      },
      { t: "Retirer le dossier", e: "", f: (E) => retire(E) || "Le dossier n'existe plus." },
    ],
  },
};

/* ---------- ce que l'on retient */
export const SAVOIR = {
  allies: [
    "Une alliance s'entretient avant d'en avoir besoin",
    "Chaque décision déplace des positions, et chacun se souvient de la sienne. Écouter prend du temps d'agenda : c'est la ressource la plus rare d'un directeur. Les points de relation sont des réglages du jeu.",
    "réglage du jeu",
  ],
  mediation: [
    "Réunir plutôt que trancher",
    "Donner raison à l'un règle la question du jour et nourrit le conflit. Une médiation prend plus de temps et rend les échanges possibles.",
    "réglage du jeu",
  ],
  instances: [
    "Un avis n'est pas une autorisation",
    "Le comité social d'établissement et la commission médicale rendent des avis. Un vote défavorable unanime du comité social impose une nouvelle délibération, entre huit et trente jours plus tard. Le conseil de surveillance délibère sur la stratégie et contrôle la gestion. Le jeu les réunit pour chaque réforme.",
    "décret 2021-1570, art. 72",
  ],
  accord: [
    "Un accord à la majorité",
    "Un accord collectif est valable s'il est signé par des syndicats qui représentent au moins 50 % des suffrages exprimés aux dernières élections professionnelles. Le nombre de signataires ne compte pas, leur poids oui.",
    "code général de la fonction publique, L. 223-1",
  ],
  assigne: [
    "Assigner sans vider la grève",
    "L'assignation se limite aux agents nécessaires à la continuité des soins, nommés un par un, avec leur service et leurs horaires. Elle se conteste devant le juge administratif. L'agent assigné est payé.",
    "Fédération hospitalière de France, note sur le droit de grève",
  ],
  elections: [
    "Le poids se mesure tous les quatre ans",
    "Aux élections de décembre 2026, 39 % des agents hospitaliers ont voté. Les syndicats du jeu sont des pastiches. Leur poids part des résultats nationaux et s'en écarte un peu à chaque partie.",
    SOURCE_ELECTIONS,
  ],
};

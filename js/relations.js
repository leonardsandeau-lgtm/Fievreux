/* Les relations entre les personnes de l'hôpital : qui pense quoi de vous, qui s'entend avec qui, le journal des faits, l'avis de chacun sur un dossier.
   État : E.pol. Tous les fichiers peuvent lire et écrire ici ; ce qui se passe chaque jour est dans politique.js. */
import { de1 } from "./socle.js";
import { SYND, GENS, LIENS, CAMPS, RIVAL, DOSSIERS, qui as leQui } from "./gens.js";

const lim = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));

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
export const cleL = (E, a, b) => {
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

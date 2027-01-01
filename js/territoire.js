/* La ville telle qu'elle est : territoire de départ, décisions inscrites (E.vi.X), lignes de transport, habitants, îlots bâtis. Calcul pur et identique sur tous les ordinateurs.
   Ce que la ville change pour l'hôpital, ses cartes et son écran sont dans ville.js. Populations, seuils et prix : réglages du jeu. */
import * as V from "./socle.js";
import * as BA from "./bassin.js";
import * as DM from "./mouvements.js";
import * as TR from "./trio.js";

const AN = 364;

const lim = (x, a, b) => Math.max(a, Math.min(b, x));

const jour = (E) => Math.floor(E.t);

/* ---------- le territoire de départ. n : maisons déjà là, an : croissance par an des premières versions, vif : croissance par an aujourd'hui (une ville moyenne double en six à sept ans), b : îlots bâtis par an, lv : transport au premier jour */
export const TER = {
  campagne: {
    t: "Campagne",
    x: "Des villages, des champs, une route. Moins de patients au départ, plus de personnes âgées, des équipes difficiles à trouver. La ville peut beaucoup grandir.",
    pop: 48,
    an: 0.14,
    vif: 0.24,
    b: 8,
    n: 0.34,
    lv: 0,
    m: [
      ["vague", 0.95],
      ["prog", 0.95],
      ["rec", 0.96],
      ["dot", 260],
      ["p:chute", 1.25],
    ],
  },
  ville: {
    t: "Ville moyenne",
    x: "Un port, une vieille ville, des bus. Le point de départ équilibré.",
    pop: 62,
    an: 0.08,
    vif: 0.15,
    b: 8,
    n: 0.72,
    lv: 1,
    m: [],
  },
  metropole: {
    t: "Métropole",
    x: "Des immeubles et un tramway. Plus de patients dès le début, des équipes plus vite fatiguées, des frais plus élevés.",
    pop: 150,
    an: 0.05,
    vif: 0.09,
    b: 9,
    n: 1.35,
    lv: 2,
    m: [
      ["vague", 1.04],
      ["prog", 1.04],
      ["ch", 1.05],
      ["fat", 2],
    ],
  },
};

/* ---------- les cinq quartiers. w : qui est le plus près, 1 pour le premier hôpital, 0 pour le second */
export const QU = {
  port: {
    t: "Le port",
    c: "#23479a",
    w: 1,
    x: "Ateliers et entrepôts",
    e: "Plus d'entorses et de fractures aux urgences.",
    m: (n) => [
      ["p:radio", 1 + 0.015 * n],
      ["p:fracture", 1 + 0.02 * n],
    ],
  },
  vieille: {
    t: "La vieille ville",
    c: "#8f1f19",
    w: 0.9,
    x: "Logements pour personnes âgées",
    e: "Plus de chutes à domicile, qui demandent souvent un long séjour.",
    m: (n) => [["p:chute", 1 + 0.025 * n]],
  },
  halles: {
    t: "Les halles",
    c: "#b9560f",
    w: 0.5,
    x: "Bureaux et commerces",
    e: "12 000 € par an pour l'hôpital à chaque îlot : consultations du travail et boutiques.",
    m: (n) => [["dot", 12 * n]],
  },
  campus: {
    t: "Le campus",
    c: "#197754",
    w: 0,
    x: "Logements pour étudiants",
    e: "Plus de candidats, 1 % à chaque îlot.",
    m: (n) => [["rec", 1 + 0.01 * n]],
  },
  hauts: {
    t: "Les hauts de la ville",
    c: "#6a3f9c",
    w: 0.5,
    x: "Maisons pour les familles",
    e: "Plus de soins programmés, 1 % à chaque îlot.",
    m: (n) => [["prog", 1 + 0.01 * n]],
  },
};
export const KQ = Object.keys(QU);

/* ---------- les transports. Chaque hôpital a sa desserte ; p : habitants demandés, c : part payée par l'hôpital, j : durée des travaux */
export const LIGNES = [
  { t: "Une route de campagne", u: "la route", va: 0.98, rec: 0.96, pk: 1.1 },
  { t: "Le bus", u: "le bus", p: 50, c: 180, j: 90, va: 1, rec: 1, pk: 1 },
  { t: "Le tramway", u: "le tramway", p: 65, c: 480, j: 210, va: 1.03, rec: 1.05, pk: 0.85 },
  { t: "Le métro", u: "le métro", p: 150, c: 950, j: 320, va: 1.06, rec: 1.1, pk: 0.7 },
];
/* règle validée par Léonard : route puis bus dans un bourg, tramway à partir d'une ville moyenne, métro dans une métropole seulement. 150 est la population de départ d'une métropole */
export const mul = (E) => (E.tri ? 2.6 : E.duo ? 1.8 : 1);

export const sites = (E) => [0, 1, 2].slice(0, TR.nombre(E)); // deux hôpitaux : la ville est plus peuplée, les seuils aussi

const T0 = { ter: "ville", X: [] };
export const vi = (E) => (E.vi ??= { ter: "ville", X: [] });
export const etat0 = (E) => E.vi || T0;
export const ter = (E) => TER[etat0(E).ter] || TER.ville;
export const site = TR.moi;
/* ce qui rapproche un quartier d'un hôpital : 1 pour le premier, 0 pour le dernier ; à trois, le deuxième est au milieu de la ville */
export const pres = (E, s, k) => (!s ? QU[k].w : E.tri && s == 1 ? 1 - 1.4 * Math.abs(QU[k].w - 0.5) : 1 - QU[k].w);
const CA = new WeakMap();
/* une décision n'est inscrite qu'une fois, même si les deux ordinateurs l'envoient */
const cle = (x) => [x.k, x.s, x.k == "plan" ? x.an : x.n].join(":");
export function inscrit(E, x) {
  const L = vi(E).X;
  if (L.some((z) => cle(z) == cle(x))) return 0;
  L.push(x);
  L.sort((a, b) => a.j - b.j || (cle(a) < cle(b) ? -1 : 1));
  CA.delete(E);
  return 1;
}
export const ajoute = inscrit;
export const X = (E, k, j = 1e9) => etat0(E).X.filter((x) => x.k == k && x.j <= j);

/* ---------- les lignes */
export const niv = (E, s = site(E), t = E.t) =>
  X(E, "ligne").reduce((n, x) => (x.s == s && x.f <= t ? Math.max(n, x.n) : n), ter(E).lv);
export const travaux = (E, s = site(E)) => X(E, "ligne").find((x) => x.s == s && x.f > E.t) || null;
export const prevu = (E, s) => Math.max(niv(E, s), travaux(E, s)?.n || 0);
export const suivante = (E, s = site(E)) => (LIGNES[prevu(E, s) + 1] ? prevu(E, s) + 1 : 0);
export const seuil = (E, n) => Math.round(LIGNES[n].p * mul(E)) * 1000;

/* ---------- les habitants. Ils arrivent peu à peu, plus vite quand l'hôpital change de rang et quand un tramway ouvre. Ils partent aussi : voir demo.js */
/* la croissance de fond : l'ancien rythme jusqu'au jour où la partie connaît le nouveau */
const fond = (E, t) => {
  const T = ter(E),
    j0 = DM.debut(E);
  return (T.an * Math.min(t, j0) + T.vif * Math.max(0, t - j0)) / AN;
};
export const base = (E, t, g) =>
  1 + Math.min(g, 4) + 0.06 * X(E, "rang", t).length + 0.1 * X(E, "ligne", t).filter((x) => x.n > 1 && x.f <= t).length;
export const popu = (E, t = E.t) =>
  ter(E).pop * mul(E) * Math.max(DM.PLANCHER, base(E, t, fond(E, t)) * DM.facteur(E, t)) * 1000;
export function habitants(E) {
  const p = popu(E) / 1000;
  return Math.round(E.duo ? p : Math.max(p, (BA.habitants(E) / 1000) * 1.08 * Math.min(1, DM.facteur(E)))) * 1000;
}
/* 0 : bourg, 1 : ville moyenne, 2 : grande ville, 3 : métropole */
export const taille = (E) => {
  const h = habitants(E) / (mul(E) * 1000);
  return h < 58 ? 0 : h < 80 ? 1 : h < 150 ? 2 : 3;
};
export const TAILLE = ["un bourg", "une ville moyenne", "une grande ville", "une métropole"];

/* ---------- le plan d'urbanisme : à deux, la mairie tranche quand les réponses diffèrent */
export function plan(E, an) {
  const L = X(E, "plan")
    .filter((x) => x.an == an)
    .sort((a, b) => a.s - b.s);
  if (!L.length) return null;
  if (E.tri && L.length > 1) {
    const n = {};
    for (const x of L) n[x.q] = (n[x.q] || 0) + 1000 + (x.su || 0) + ((an + x.s) % 3) / 10;
    return Object.keys(n).sort((x, y) => n[y] - n[x])[0];
  }
  const [a, b] = L;
  if (!b || a.q == b.q) return a.q;
  return a.su != b.su ? (a.su > b.su ? a.q : b.q) : an % 2 ? a.q : b.q;
}
export const JP = 44;

export const EFF = 84; // la question est posée le 44e jour, le plan s'applique le 84e

/* ---------- les îlots : un tous les quarante-cinq jours environ, là où les décisions les attirent */
export const MAXI = 140;
/* les jours où l'on bâtit : à chaque pas de croissance, et plus du tout quand la ville se vide */
const JB = new WeakMap();
function joursB(E, j) {
  const T = ter(E),
    k = [Math.floor(j / 7), etat0(E).X.length, etat0(E).ter, E.grain].join(),
    c = JB.get(E);
  if (c?.k == k) return c.L;
  const pas = T.an / T.b,
    L = [];
  let n = 0;
  for (let d = 0; d <= j && n < MAXI; d++) {
    const g = (1 + fond(E, d)) * DM.facteur(E, d) - 1;
    while (n < MAXI && g >= (n + 1) * pas - 1e-9) {
      n++;
      L.push(d);
    }
  }
  JB.set(E, { k, L });
  return L;
}
export function ilots(E) {
  const j = jour(E),
    nR = X(E, "rang", j - 12),
    J = joursB(E, j),
    n = J.length,
    k = [n, nR.length, etat0(E).X.length, etat0(E).ter, E.grain].join();
  const m = CA.get(E);
  if (m?.k == k) return m.L;
  const L = [],
    poids = (d) => {
      const q = d % AN,
        an = 1 + Math.floor(d / AN),
        cur = plan(E, q >= EFF ? an : an - 1),
        W = {};
      for (const z of KQ) {
        W[z] = 1;
        if (z == cur) W[z] *= 6;
      }
      for (const s of sites(E)) {
        const v = niv(E, s, d - 12);
        if (v > 1) for (const z of KQ) W[z] *= 1 + 0.5 * (v - 1) * pres(E, s, z);
      }
      return W;
    };
  for (let i = 1; i <= n; i++) {
    const d = J[i - 1],
      W = poids(d),
      S = KQ.reduce((s, z) => s + W[z], 0);
    let r = V.de1(E, "il" + i) * S,
      q = KQ[0];
    for (const z of KQ) {
      q = z;
      if ((r -= W[z]) < 0) break;
    }
    L.push({ q, j: d });
  }
  for (const x of nR) L.push({ q: !x.s ? "port" : E.tri && x.s == 1 ? "halles" : "campus", j: x.j + 12, r: 1 });
  L.sort((a, b) => a.j - b.j);
  CA.set(E, { k, L });
  return L;
}

/* ---------- une décision sur les lignes */
export const PRIXCO = 250;
export function ouvreLigne(E, s, j, vo) {
  const n = suivante(E, s);
  if (!n) return null;
  const x = { k: "ligne", s, n, j, vo, f: j + LIGNES[n].j };
  return inscrit(E, x) ? x : null;
}
export const lignesDe = (E) => X(E, "ligne");

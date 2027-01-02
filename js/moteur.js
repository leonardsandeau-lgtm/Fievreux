/* Le moteur : il fait vivre l'hôpital, sans rien dessiner. Une seule règle au centre :
   un patient occupe une place tant que la suivante n'est pas libre. Un lit ne sert que s'il est bâti, autorisé, doté et financé. */
import { N, N3, grille, ILE0, pont, SAL, SERV, ALLEE, PAT, SMR_R, REPLI, ETAPES, AMBU } from "./donnees.js";
import * as TR from "./trio.js";
import { effetsJ } from "./jardins.js";
import * as IG from "./imagerie.js";
import * as RE from "./regles.js";
const lim = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x)),
  AN = 364,
  VIT = 38; // l'année compte 52 semaines ; VIT : distance parcourue en un jour
export const T = 2.2; // côté d'une case, en unités de la carte
let R = Math.random;
export const graine = (g) => {
  R = () => (g = (g * 16807) % 2147483647) / 2147483647;
};
export const hasardR = () => R();

const ix = (x, z) => z * N + x;

export function neuf(n = 50) {
  grille(n);
  const E = {
    t: 0,
    vit: 1,
    argent: 15000,
    ile: { ...ILE0 },
    g: new Array(N * N).fill(0),
    bats: [],
    pats: [],
    nid: 1,
    dette: [],
    liste: {},
    ev: [],
    conf: { soi: 55, med: 55, usa: 55, tut: 60 },
    cand: { S: 0, M: 0 },
    an: compte(),
    passe: [],
    sem: [],
    sorties: 0,
    partis: 0,
    transf: 0,
    graves: 0,
    pop: 1,
    vus: {},
    cles: {},
    attU: 0.05,
    rg: RE.REG,
    tuto: 0,
  };
  for (const [k, c] of Object.entries(PAT)) if (c.prog) E.liste[k] = 0;
  for (let z = 12; z <= ILE0.z1; z++) E.g[ix(pont(E), z)] = 1;
  for (let x = 8; x <= 16; x++) E.g[ix(x, 15)] = 1;
  parvis(E);
  const u = poseLibre(E, "urg", 13, 16);
  voieAmb(E);
  u.s = 20;
  u.m = 7;
  return E;
}
/* le parvis : quatre cases de large devant le pont, trois pour les piétons, une pour les ambulances. Il ne se démolit pas et ne coûte rien */
const auParvis = (E, x, z) => x > pont(E) - 3 && x < pont(E) + 2 && z == E.ile.z1;
export function parvis(E) {
  for (let z = E.ile.z1; z <= E.ile.z1; z++)
    for (let x = pont(E) - 2; x <= pont(E) + 1; x++) if (!E.g[ix(x, z)]) E.g[ix(x, z)] = 1;
  E.carte = null;
}
/* ---------- les voies réservées : amb, pat, soi, pub, logi. Une allée sans marque sert à tous.
   Les autres ne prennent une voie réservée qu'en dernier recours : un service n'est jamais coupé du pont par une marque */
export const MARQUE = 4,
  VOIES = ["amb", "pat", "soi", "pub", "logi"];
export function reserve(E, x, z, k) {
  const v = caseA(E, x, z),
    c = ix(x, z),
    R = (E.vr ??= {});
  if (x == pont(E) && z == E.ile.z1) return 0;
  if (v === 1 && R[c] == k) {
    delete R[c];
    fini(E);
    return 1;
  }
  const p = MARQUE + (v === 0 ? ALLEE : 0);
  if ((v !== 0 && v !== 1) || E.argent < p) return 0;
  E.g[c] = 1;
  R[c] = k;
  E.argent -= p;
  fini(E);
  return 1;
}
const fini = (E) => {
  E.carte = null;
  E.netV = (E.netV || 0) + 1;
};
/* la voie des ambulances, du parvis au sas des urgences, si le terrain est libre. Rend les cases à prendre, ou null */
export function voieAmb(E, essai) {
  const u = E.bats.find((b) => b.k == "urg");
  if (!u || Object.values(E.vr || {}).includes("amb")) return null;
  const t = SERV.urg.t,
    d0 = ix(pont(E) + 1, E.ile.z1),
    v0 = caseA(E, pont(E) + 1, E.ile.z1);
  if (v0 !== 1 && v0 !== 0) return null;
  const sas = ix(u.x + (t >> 1), u.z + t),
    but = new Set(
      [
        [0, t],
        [1, t],
        [2, t],
        [-1, 0],
        [-1, 1],
        [-1, 2],
        [t, 0],
        [t, 1],
        [t, 2],
      ].map(([a, b]) => ix(u.x + a, u.z + b)),
    ),
    av = new Map([[d0, -1]]),
    q = [d0];
  let fin = null;
  for (let h = 0; h < q.length; h++) {
    const c = q[h];
    if (c == sas || (fin == null && but.has(c) && caseA(E, pont(E) + 1, E.ile.z1) != null)) {
      fin = c;
      if (c == sas) break;
    }
    const x = c % N,
      z = (c / N) | 0;
    for (const [a, b] of [
      [x, z - 1],
      [x + 1, z],
      [x - 1, z],
      [x, z + 1],
    ])
      if (!av.has(ix(a, b)) && caseA(E, a, b) === 0) {
        av.set(ix(a, b), c);
        q.push(ix(a, b));
      }
  }
  if (fin == null) return null;
  const L = [];
  for (let c = fin; c >= 0; c = av.get(c)) L.push(c);
  if (L.length > 9) return null;
  if (!essai) {
    E.vr ??= {};
    for (const c of L) {
      E.g[c] = 1;
      E.vr[c] = "amb";
    }
    fini(E);
  }
  return L;
}
/* tracée après coup, elle se paie */
export const prixVoie = (E, L) => L.length * MARQUE + L.filter((c) => E.g[c] === 0).length * ALLEE;
export function traceAmb(E) {
  const L = voieAmb(E, 1);
  if (!L || E.argent < prixVoie(E, L)) return 0;
  E.argent -= prixVoie(E, L);
  voieAmb(E);
  return 1;
}
/* le trajet d'une ambulance : sa voie d'abord, l'allée commune sinon */
/* l'arrivée du second pont, quand il est ouvert (acces.js) */
export const entreeAmb = (E) => (E.acc?.p2?.ok && E.g[E.acc.p2.c] === 1 ? E.acc.p2.c : null);
export function routeAmb(E) {
  const G = plan(E);
  if (G.ra !== undefined) return G.ra;
  const e2 = entreeAmb(E);
  if (e2 != null) {
    const r = routeDe(E, G, e2);
    if (r) {
      r.b2 = 1;
      return (G.ra = r);
    }
  }
  return (G.ra = routeDe(E, G));
}
function routeDe(E, G, dep) {
  const u = E.bats.find((b) => b.k == "urg"),
    R = E.vr || {},
    s =
      dep ??
      (caseA(E, pont(E) + 1, E.ile.z1) === 1 && R[ix(pont(E) + 1, E.ile.z1)] == "amb"
        ? ix(pont(E) + 1, E.ile.z1)
        : ix(pont(E), E.ile.z1)),
    D = new Map([[s, 0]]),
    av = new Map([[s, -1]]),
    F = [s],
    vus = new Set(),
    but = new Set(u ? voisins(E, u) : []);
  while (F.length) {
    let m = 0;
    for (let i = 1; i < F.length; i++) if (D.get(F[i]) < D.get(F[m])) m = i;
    const c = F.splice(m, 1)[0];
    if (vus.has(c)) continue;
    vus.add(c);
    if (
      but.has(c) &&
      !(R[c] == "amb" && [1, -1, N, -N].some((o) => but.has(c + o) && R[c + o] == "amb" && !vus.has(c + o)))
    ) {
      const L = [];
      for (let k = c; k >= 0; k = av.get(k)) L.unshift(k);
      return { L, seule: L.every((k) => R[k] == "amb") };
    }
    const x = c % N,
      z = (c / N) | 0;
    for (const [a, b] of [
      [x + 1, z],
      [x - 1, z],
      [x, z + 1],
      [x, z - 1],
    ]) {
      const n = ix(a, b);
      if (caseA(E, a, b) !== 1) continue;
      const w = D.get(c) + (R[n] == "amb" ? 1 : R[n] ? 30 : 3);
      if (w < (D.get(n) ?? 1e9)) {
        D.set(n, w);
        av.set(n, c);
        F.push(n);
      }
    }
  }
  return null;
}
/* le chemin à pied du pont à une porte, case par case */
export function versPorte(E, b) {
  const G = plan(E),
    p = porte(E, b),
    L = [];
  if (p == null) return L;
  let c = p,
    g = 60;
  while (g--) {
    L.unshift(c);
    if (!G.sortie[c]) break;
    const x = c % N,
      z = (c / N) | 0,
      V = [
        [x, z + 1],
        [x - 1, z],
        [x + 1, z],
        [x, z - 1],
      ]
        .filter(([a, b]) => caseA(E, a, b) === 1 && G.sortie[ix(a, b)] >= 0 && G.sortie[ix(a, b)] < G.sortie[c])
        .sort((a, b) => G.sortie[ix(...a)] - G.sortie[ix(...b)]);
    if (!V.length) break;
    c = ix(...V[0]);
  }
  return L;
}
/* les compteurs d'une année */
const compte = () => ({
    rec: 0,
    dot: 0,
    pers: 0,
    int: 0,
    med: 0,
    ch: 0,
    fin: 0,
    am: 0,
    sorties: 0,
    partis: 0,
    transf: 0,
    graves: 0,
    entS: 0,
    parS: 0,
    ei: 0,
    decl: 0,
    sej: 0,
    jour: 0,
  }),
  COURT = new Set(["bobo", "radio", "dialyse"]),
  JOURS = new Set(["cataracte", "chimio", "bilan"]);
function poseLibre(E, k, x, z) {
  const D = SERV[k],
    b = {
      id: E.nid++,
      cy: E.cyF || 1,
      st: (E.fac = (E.fac ?? Math.abs((E.grain || 0) % 7)) + 1),
      k,
      x,
      z,
      niv: 1,
      ok: 1,
      s: 0,
      m: 0,
      ouv: D.lits || 0,
      occ: 0,
      res: 0,
      file: [],
      fat: 30,
      int: 0,
      prio: 0,
      c: { rec: 0, vari: 0, n: 0, pers: 0, jl: 0 },
      c0: null,
      att: 0,
      bl: 0,
      ch: null,
      ars: null,
    };
  for (let j = 0; j < D.t; j++) for (let i = 0; i < D.t; i++) E.g[ix(x + i, z + j)] = -b.id;
  E.bats.push(b);
  E.carte = null;
  return b;
}

/* ---------- le terrain */
export const dansIle = (E, x, z) =>
  x >= E.ile.x0 &&
  x <= E.ile.x1 &&
  z >= E.ile.z0 &&
  z <= E.ile.z1 &&
  !(E.mid && z < ILE0.z0 && (x - ILE0.x0) % 26 > ILE0.x1 - ILE0.x0);
export const caseA = (E, x, z) => (dansIle(E, x, z) ? E.g[ix(x, z)] : null);
export function peutPoser(E, k, x, z) {
  const t = SERV[k].t;
  for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) if (caseA(E, x + i, z + j) !== 0) return false;
  return !scelle(E, x, z, t);
}
/* une zone sous scellés, après une condamnation : js/coulisses.js */
export const scelle = (E, x, z, t = 1) =>
  !!E.mq?.some((m) => m.k == "scelle" && m.f > E.t && x < m.x + m.n && x + t > m.x && z < m.z + m.n && z + t > m.z);
const voisins = (E, b) => {
  const t = SERV[b.k].t,
    L = [];
  for (let i = 0; i < t; i++)
    for (const [x, z] of [
      [b.x + i, b.z - 1],
      [b.x + i, b.z + t],
      [b.x - 1, b.z + i],
      [b.x + t, b.z + i],
    ])
      if (caseA(E, x, z) === 1) L.push(ix(x, z));
  return L;
};
/* les distances à pied : une carte par destination, refaite quand le plan change */
function carte(E) {
  const G = (E.carte = { d: {}, sortie: null }),
    R = E.vr || {};
  const vague = (S) => {
    const d = new Int16Array(N * N).fill(-1),
      B = [[...S]];
    for (const c of S) d[c] = 0;
    for (let h = 0; h < B.length; h++)
      for (const c of B[h] || []) {
        if (d[c] != h) continue;
        const x = c % N,
          z = (c / N) | 0;
        for (const [a, b] of [
          [x + 1, z],
          [x - 1, z],
          [x, z + 1],
          [x, z - 1],
        ])
          if (caseA(E, a, b) === 1) {
            const n = ix(a, b),
              w = h + (R[n] && R[n] != "pat" ? 7 : 1);
            if (d[n] < 0 || w < d[n]) {
              d[n] = w;
              (B[w] ??= []).push(n);
            }
          }
      }
    return d;
  };
  G.sortie = vague([ix(pont(E), E.ile.z1)]);
  const en = lien.entree(E);
  if (en != null && E.g[en] === 1) G.so2 = vague([en]);
  for (const b of E.bats) G.d[b.id] = vague(voisins(E, b));
  return G;
}
const plan = (E) => E.carte || carte(E);
/* le réseau (reseau.js) branche ici le passage par le bas et le ralentissement des allées encombrées */
export const lien = {
  entree: () => null,
  chemin: () => null,
  frein: () => 0,
  issue: () => 0,
  sortie: () => {},
  rdv: () => 1,
  envie: () => 1,
  vient: () => {},
  nuit: () => 0,
};
export const relie = (E, b) => {
  const d = plan(E).sortie;
  return voisins(E, b).some((c) => d[c] >= 0);
};
export const porte = (E, b) => {
  const d = plan(E).sortie,
    L = voisins(E, b)
      .filter((c) => d[c] >= 0)
      .sort((a, c) => d[a] - d[c]);
  return L[0] ?? null;
};
export const distance = (E, a, b) => {
  const p = porte(E, a);
  return p == null ? -1 : plan(E).d[b.id][p];
};

/* ---------- les places : bâties, autorisées, dotées, ouvertes */
export const besoin = (b, q) =>
  q == "S" && b.cy && b.cy != 1 ? Math.ceil(SERV[b.k].S * b.niv * b.cy) : SERV[b.k][q] * b.niv;
export const baties = (b) => (SERV[b.k].lits || 0) * b.niv;
export const cible = (b, q) => {
  if (b.som) return 0;
  const D = SERV[b.k];
  return D.lits ? Math.ceil((besoin(b, q) * b.ouv) / baties(b)) : besoin(b, q);
};
export const actif = (E, b) => !!b.ok && !(b.ars > E.t) && relie(E, b);
/* une grève touche moins les urgences et les soins critiques, où presque tous sont assignés */
let greve = 0;
export function dotees(b) {
  const n = baties(b),
    s =
      (b.s *
        (1 -
          (b.abs || 0) -
          (SERV[b.k].g == "soin"
            ? greve * (b.k == "urg" || b.k == "rea" || b.k == "mat" || b.k == "dia" ? 0.4 : 1)
            : 0) -
          Math.max(0, (b.ab || 0) - 0.1)) +
        (b.is || 0) +
        (b.rap || 0)) /
      besoin(b, "S"),
    m = besoin(b, "M") ? (b.m + (b.im || 0)) / besoin(b, "M") : 1;
  return Math.min(b.ouv, Math.floor(n * Math.min(1, s, m) + (n < 5 ? 0.34 : 0.02)));
}
/* une panne ou un incendie retire la moitié des places */
/* un grand hôpital a des files plus longues et davantage de transferts sans être moins bon : au-delà de cent places de soins, on juge en proportion */
export const envergure = (E) =>
  Math.max(1, E.bats.reduce((s, b) => s + (SERV[b.k].g == "soin" ? places(E, b) : 0), 0) / 100);
export const places = (E, b) =>
  actif(E, b)
    ? Math.max(0, (b.hs > E.t ? Math.ceil(dotees(b) / 2) : dotees(b)) - (b.k == "urg" ? convertis(E, b) : 0)) +
      (b.appoint || 0) +
      (b.vx && !(b.hs > E.t) ? Math.round((RE.vieux(E, b) * dotees(b)) / Math.max(1, baties(b))) : 0)
    : 0;
/* le circuit assis : un box devient trois fauteuils, pour ceux qui tiennent assis. Il reste toujours cinq box pour les malades couchés */
export const FAUT = 3,
  convertis = (E, b) =>
    E.fl?.assis ? Math.max(0, Math.min(E.fl.assis, (b.hs > E.t ? Math.ceil(dotees(b) / 2) : dotees(b)) - 5)) : 0,
  fauteuils = (E, b) => (b.k == "urg" && actif(E, b) ? convertis(E, b) * FAUT : 0);
let ici = 0; /* le jour en cours, pour mesurer les séjours */
const suit = (m, v, n) => (m == null ? v : m + (v - m) * n);
const lache = (b, p) => {
  if (p.f0 && p.f0[0] == b.id && !p.siege) {
    const v = Math.max(0, ici - p.f0[1]),
      n = b.k == "med" ? 0.02 : 0.04;
    b.sjM = suit(b.sjM, v, n);
    b.sjA = suit(b.sjA, Math.max(0, v - p.f0[2]), n);
    p.f0 = null;
  }
  if (p.siege && b.k == "urg") {
    b.ass = Math.max(0, (b.ass || 0) - 1);
    p.siege = 0;
  } else b.occ--;
};
const court = { ima: 1, lab: 1, bloc: 1 }; // des gestes brefs : une salle d'attente alimente la salle, le trajet ne la bloque pas
export const libres = (E, b) =>
  b.clos > E.t
    ? 0
    : places(E, b) * (court[b.k] ? 3 : 1) - b.occ - b.res - (b.garde > 0 && E.t < (E.gardeFin || 0) ? b.garde : 0);
export const appui = (E, k) => E.bats.some((b) => b.k == k && actif(E, b) && b.s >= besoin(b, "S") * 0.5);

/* ---------- les décisions du joueur */
export const coutTotal = (k, niv = 1) => Math.round(SERV[k].cout * (niv > 1 ? 0.62 : 1));
export const peutPayer = (E, c) => E.argent - c > -400 && !E.gel;
/* maternité, dialyse, soins critiques : l'ARS reçoit les dossiers deux fois par an. On peut déposer avant de bâtir */
export const FENETRES = [
    [56, 126],
    [238, 308],
  ],
  AFENETRE = new Set(["mat", "dia", "rea", "psy"]),
  INSTR = 84;
export const fenetre = (E) => {
  const d = E.t % AN,
    a = E.t - d;
  for (const [x, y] of FENETRES) if (d < y) return { ouverte: d >= x, de: a + x, a: a + y };
  return { ouverte: false, de: a + AN + FENETRES[0][0], a: a + AN + FENETRES[0][1] };
};
export const accord = (E, k) => {
  const D = SERV[k],
    l = E.conf.tut < 40 ? 1.7 : 1;
  if (!D.ars) return 0;
  if (!AFENETRE.has(k)) return E.t + D.ars * l;
  return E.dos?.[k] ?? Math.max(E.t, fenetre(E).de) + INSTR * l;
};
export function deposeDossier(E, k) {
  if (!AFENETRE.has(k) || E.dos?.[k] != null || !fenetre(E).ouverte || E.argent < 60) return 0;
  mouv(E, -60, `${SERV[k].nom} : dossier pour l'ARS`);
  (E.dos ??= {})[k] = accord(E, k);
  return E.dos[k];
}
/* avec qui un service échange ses patients : les étapes qui se suivent dans les trajets, les plus fréquentes d'abord. Un examen se fait en aller-retour */
export const LIENS = (() => {
  const L = {},
    met = (a, b, v) => {
      L[a] ??= {};
      L[a][b] = (L[a][b] || 0) + v;
    };
  for (const P of Object.values(PAT)) {
    let de = P.e[0][0];
    for (const [k, , part = 1] of P.e.slice(1)) {
      const v = (P.p ?? P.prog * 7) * part;
      if (v) {
        met(de, k, v);
        met(k, de, v);
      }
      if (k != "ima" && k != "lab") de = k;
    }
  }
  return Object.fromEntries(
    Object.entries(L).map(([k, o]) => [
      k,
      Object.entries(o)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map((z) => z[0]),
    ]),
  );
})();
/* la distance, en cases d'allée, entre un emplacement à l'essai et les services avec lesquels il travaillera */
export function essai(E, k, x, z, tr) {
  const t = SERV[k].t,
    L = [];
  const bord = [];
  for (let i = 0; i < t; i++) bord.push([x + i, z - 1], [x + i, z + t], [x - 1, z + i], [x + t, z + i]);
  const T0 = new Set(tr),
    D = new Map(),
    q = [];
  for (const [a, b] of bord) {
    if (a < 0 || b < 0 || a >= N || b >= N) continue;
    const c = ix(a, b);
    if (T0.has(c) || caseA(E, a, b) === 1) {
      D.set(c, 1);
      q.push([a, b]);
    }
  }
  for (let i = 0; i < q.length; i++) {
    const [a, b] = q[i],
      d = D.get(ix(a, b));
    for (const [u, v] of [
      [a + 1, b],
      [a - 1, b],
      [a, b + 1],
      [a, b - 1],
    ]) {
      if (u < 0 || v < 0 || u >= N || v >= N) continue;
      const c = ix(u, v);
      if (!D.has(c) && (T0.has(c) || caseA(E, u, v) === 1)) {
        D.set(c, d + 1);
        q.push([u, v]);
      }
    }
  }
  for (const l of LIENS[k] || []) {
    let m = null;
    for (const b of E.bats)
      if (b.k == l) {
        for (const c of voisins(E, b)) if (D.has(c) && (!m || D.get(c) < m.d)) m = { id: b.id, d: D.get(c) };
      }
    if (m) L.push(m);
  }
  return L;
}
/* un chantier se paie en deux fois : la moitié à la signature, l'autre à mi-parcours */
export const acompte = (c) => Math.round(c / 2);
export const reste = (E) => E.bats.reduce((s, b) => s + (b.du?.m || 0), 0);
export const manque2 = (E, c) =>
  E.gel ? 1e9 : Math.max(0, acompte(c) - 400 - E.argent, c - 400 - E.argent + reste(E));
export const peutBatir = (E, c) => !E.gel && manque2(E, c) <= 0;
export function construit(E, k, x, z) {
  const c = coutTotal(k);
  if (!peutBatir(E, c) || !peutPoser(E, k, x, z)) return null;
  const D = SERV[k],
    L = D.g == "appui" && k == "arb" ? [] : trace(E, k, x, z) || [],
    b = poseLibre(E, k, x, z);
  for (const c of L) E.g[c] = 1;
  mouv(E, -acompte(c) - L.length * ALLEE, `${D.nom} : début du chantier`);
  b.du = { t: E.t + D.j / 2, m: c - acompte(c) };
  b.ok = 0;
  b.ch = { d: E.t, f: E.t + D.j, niv: 1 };
  if (D.ars) {
    const j = accord(E, k);
    b.ars = j > E.t ? j : null;
    if (AFENETRE.has(k)) (E.dos ??= {})[k] = j;
  }
  b.val = c;
  return b;
}
/* un bâtiment offert : ni prix ni chantier */
export function offre(E, k, x, z) {
  if (!peutPoser(E, k, x, z)) return null;
  const b = poseLibre(E, k, x, z);
  b.val = 1;
  return b;
}
/* l'allée la plus courte entre un bâtiment, réel ou envisagé, et le réseau : les cases à tracer, ou null */
export function trace(E, k, x, z) {
  const t = SERV[k].t,
    dans = (a, b) => a >= x && a < x + t && b >= z && b < z + t,
    d = plan(E).sortie,
    av = new Map(),
    q = [];
  const met = (a, b, de) => {
    if (dans(a, b) || av.has(ix(a, b))) return;
    const v = caseA(E, a, b);
    if (v === 0 || (v === 1 && d[ix(a, b)] >= 0)) {
      av.set(ix(a, b), de);
      q.push([a, b]);
    }
  };
  for (let i = 0; i < t; i++)
    for (const [a, b] of [
      [x + i, z + t],
      [x + i, z - 1],
      [x - 1, z + i],
      [x + t, z + i],
    ])
      met(a, b, -1);
  for (let h = 0; h < q.length; h++) {
    const [a, b] = q[h],
      c = ix(a, b);
    if (E.g[c] === 1 && !(E.vr?.[c] && E.vr[c] != "pat")) {
      const L = [];
      let k = c;
      while (k >= 0) {
        if (E.g[k] !== 1) L.push(k);
        k = av.get(k);
      }
      return L;
    }
    for (const [u, v] of [
      [a + 1, b],
      [a - 1, b],
      [a, b + 1],
      [a, b - 1],
    ])
      met(u, v, c);
  }
  return null;
}
export function agrandit(E, b) {
  oublie(E);
  const D = SERV[b.k],
    c = coutTotal(b.k, 2);
  if (!b.ok || b.ch || b.dep || b.niv >= D.nivs || !peutBatir(E, c)) return 0;
  mouv(E, -acompte(c), `${D.nom} : début de l'agrandissement`);
  b.du = { t: E.t + D.j * 0.3, m: c - acompte(c) };
  b.val = (b.val || 0) + c;
  b.ch = { d: E.t, f: E.t + D.j * 0.6, niv: b.niv + 1 };
  return 1;
}
export function allee(E, x, z) {
  if (caseA(E, x, z) !== 0 || E.argent < ALLEE) return 0;
  E.g[ix(x, z)] = 1;
  mouv(E, -ALLEE, "Allées");
  E.carte = null;
  return 1;
}
export function enleve(E, x, z) {
  const v = caseA(E, x, z);
  if (v === 1) {
    if (auParvis(E, x, z) || E.acc?.p2?.c === ix(x, z)) return 0;
    E.g[ix(x, z)] = 0;
    if (E.vr) delete E.vr[ix(x, z)];
    fini(E);
    return 1;
  }
  return 0;
}
export function ferme(E, b) {
  oublie(E);
  if (E.pats.some((p) => p.b == b.id || p.base == b.id || p.dest == b.id)) return 0;
  for (let i = 0; i < E.g.length; i++) if (E.g[i] == -b.id) E.g[i] = 0;
  E.bats.splice(E.bats.indexOf(b), 1);
  E.volantS = (E.volantS || 0) + b.s;
  E.volantM = (E.volantM || 0) + b.m;
  E.carte = null;
  return 1;
}
/* ---------- se corriger : mettre un service en sommeil, le rouvrir, le reconvertir, le céder */
const chB = (b) => SERV[b.k].ch * b.niv * (b.som == 2 ? 0.2 : 1);
export const economie = (E, b) => b.s * SAL.S + b.m * SAL.M + SERV[b.k].ch * b.niv * 0.8;
export function dort(E, b) {
  if (b.som || !b.ok || b.ch || b.k == "urg" || b.k == "arb") return 0;
  oublie(E);
  b.som = 1;
  b.somT = E.t;
  b.ouv0 = b.ouv;
  b.ouv = 0;
  b.int = b.prio = 0;
  E.conf.soi = lim(E.conf.soi - 2);
  return 1;
}
export function reveille(E, b) {
  if (!b.som) return 0;
  oublie(E);
  b.som = b.dem = 0;
  b.ouv = b.ouv0 || baties(b);
  E.bats.forEach((z) => (z.prio = 0));
  b.prio = 1;
  if (b.cad) {
    b.cad = 0;
    if (E.dos) delete E.dos[b.k];
    b.ars = accord(E, b.k);
    if (AFENETRE.has(b.k)) (E.dos ??= {})[b.k] = b.ars;
  }
  return 1;
}
export const vide = (E, b) => !E.pats.some((p) => p.b == b.id || p.base == b.id || p.dest == b.id);
const rend = (E, b) => {
  E.volantS = (E.volantS || 0) + b.s;
  E.volantM = (E.volantM || 0) + b.m;
  b.s = b.m = 0;
};
export const possibles = (E, b) => {
  const S = permis(E);
  return Object.keys(SERV).filter(
    (k) =>
      k != b.k &&
      k != "urg" &&
      k != "arb" &&
      S.has(k) &&
      SERV[k].t == SERV[b.k].t &&
      !(SERV[k].g == "appui" && E.bats.some((z) => z.k == k)),
  );
};
export const prixConv = (b, k) =>
  Math.round(SERV[k].cout * 0.045 * (1 + 0.5 * (Math.min(b.niv, SERV[k].nivs) - 1))) * 10;
export function convertit(E, b, k) {
  const c = prixConv(b, k),
    D = SERV[k],
    n = Math.min(b.niv, D.nivs);
  if (b.k == "urg" || b.ch || b.dep || !vide(E, b) || !possibles(E, b).includes(k) || !peutBatir(E, c)) return null;
  oublie(E);
  rend(E, b);
  const id = E.nid++;
  for (let i = 0; i < E.g.length; i++) if (E.g[i] == -b.id) E.g[i] = -id;
  Object.assign(b, {
    id,
    k,
    niv: n,
    ok: 0,
    som: 0,
    cad: 0,
    ars: null,
    int: 0,
    prio: 0,
    occ: 0,
    ass: 0,
    res: 0,
    file: [],
    salles: null,
    acc: null,
    oc: null,
    hs: 0,
    clos: 0,
    ouv: (D.lits || 0) * (n - 1),
    val: (b.val || 3000) + c,
    c: { rec: 0, vari: 0, n: 0, pers: 0, jl: 0 },
    c0: null,
    ch: { d: E.t, f: E.t + D.j * 0.5, niv: n },
  });
  mouv(E, -acompte(c), `${D.nom} : début de la reconversion`);
  b.du = { t: E.t + D.j * 0.25, m: c - acompte(c) };
  if (D.ars) {
    b.ars = accord(E, k);
    if (!(b.ars > E.t)) b.ars = null;
    if (AFENETRE.has(k)) (E.dos ??= {})[k] = b.ars ?? E.t;
  }
  E.carte = null;
  return b;
}
export const reprise = (b) =>
  b.ok && b.k != "arb" ? Math.round((b.val > 1 ? b.val : SERV[b.k].cout) * 0.025) * 10 : 0;
export function cede(E, b) {
  const v = reprise(b),
    g = [],
    s = b.s,
    m = b.m;
  E.g.forEach((c, i) => {
    if (c == -b.id) g.push(i);
  });
  if (!ferme(E, b)) return null;
  mouv(E, v, `${SERV[b.k].nom} : matériel revendu`);
  if (b.k != "arb") E.cede = { b, g, s, m, v, t: E.t };
  return v;
}
/* un bâtiment cédé peut être repris pendant deux semaines, si personne n'a bâti à sa place */
export const DEDIT = 14;
export const ACTE = { ima: 0.27, lab: 0.3 }; // le prix d'un examen confié à la clinique : un service bien rempli revient moins cher
export const regret = (E) => {
  const c = E.cede;
  return c && E.t - c.t < DEDIT && c.g.every((i) => E.g[i] === 0 && caseA(E, i % N, (i / N) | 0) === 0) ? c : null;
};
export function annule(E) {
  const c = regret(E);
  if (!c) return null;
  const b = c.b;
  b.dem = 0;
  mouv(E, -c.v, `${SERV[b.k].nom} : bâtiment repris`);
  for (const i of c.g) E.g[i] = -b.id;
  b.file = [];
  b.occ = b.ass = b.res = 0;
  b.s = Math.min(c.s, E.volantS || 0);
  b.m = Math.min(c.m, E.volantM || 0);
  E.volantS = (E.volantS || 0) - b.s;
  E.volantM = (E.volantM || 0) - b.m;
  E.bats.push(b);
  E.cede = null;
  E.carte = null;
  return b;
}
/* des places d'aval sans bâtir : elles se louent à l'année et ouvrent après quelques semaines */
export const RELAIS = {
  had: { n: [0, 8, 16, 24, 32, 48], p: 0.14, an: 12, del: 28 },
  ville: { n: [0, 6, 12, 18, 24, 36], p: 0.1, an: 38, del: 21 },
};
export function relais(E, k, n) {
  const r = ((E.rel ??= {})[k] ??= { n: 0, t: 0, L: [] });
  if (n > r.n) r.t = E.t + RELAIS[k].del;
  r.n = n;
}
export const prises = (E, k) => (E.rel?.[k]?.L || []).filter((t) => t > E.t).length;
const place = (E, k) => {
  const r = E.rel?.[k];
  return r && r.n && E.t >= r.t && prises(E, k) < r.n;
};
/* l'héliport : dès huit services ouverts. Il sert d'abord à envoyer les malades graves vers le CHU ; avec un bloc et des soins critiques en service, il en reçoit */
export const PRIXHEL = 950,
  SEUILHEL = 8,
  ouvertsH = (E) => E.bats.filter((b) => b.ok && b.k != "arb").length,
  peutHel = (E) => ouvertsH(E) >= SEUILHEL,
  recoitHel = (E) => ["bloc", "rea"].every((k) => E.bats.some((b) => b.k == k && actif(E, b)));
/* un transfert grave part par les airs, un tous les deux jours et demi au plus. Pas de vol pendant la tempête */
function envol(E, p, b) {
  if (!(E.heli && E.t >= E.heli) || E.pontF > E.t || E.nuit || (PAT[p.k].g || 0) < 2 || E.t - (E.volT ?? -9) < 2.5)
    return 0;
  E.volT = E.t;
  E.an.dragonT = (E.an.dragonT || 0) + 1;
  E.conf.usa = lim(E.conf.usa + 0.2);
  E.conf.med = lim(E.conf.med + 0.2);
  const u = E.bats.find((z) => z.k == "urg");
  if (u) E.ev.push(["heli", u.id]);
  return 1;
}
export function heliport(E) {
  const u = E.bats.find((b) => b.k == "urg");
  if (E.heli || !u || !peutHel(E) || !peutPayer(E, PRIXHEL)) return 0;
  investit(E, u, PRIXHEL, "Hélistation");
  E.heli = E.t + 56;
  return 1;
}
const libreRea = (E) =>
  E.bats.some((b) => b.k == "rea" && actif(E, b) && libres(E, b) > 0) &&
  E.bats.some((b) => b.k == "bloc" && actif(E, b) && places(E, b) > 0);
/* comment un patient arrive : à pied, en ambulance, par les airs */
function voie(E, p) {
  const h = E.heli && E.t >= E.heli;
  p.mo = p.k == "poly" || (h && p.k == "coeur" && R() < 0.2) ? "heli" : R() < (AMBU[p.k] || 0) ? "amb" : "pied";
  if (p.mo == "amb") p.g = 2.2;
}
/* la mer ne recule pas sans fin : cinq cases au plus de chaque côté */
export const RIVE = (E) => (E.px ? N - 1 : 23);
/* à deux et à trois, un hôpital ne s'étend pas vers la mer du côté où il a un voisin */
const voisinDe = (E, c) => (c == "o" ? !!E.px : c == "e" && (E.tri ? E.tri.moi < 2 : !E.px));
export const prixIle = (E) => 1500 + 900 * (E.vus.ile || 0);
export function etend(E, c) {
  const i = E.ile,
    p = prixIle(E);
  if (!peutPayer(E, p)) return 0;
  if (E.mid && voisinDe(E, c)) return 0;
  if (c == "o" && i.x0 > 0) i.x0 = Math.max(0, i.x0 - 3);
  else if (c == "e" && i.x1 < RIVE(E)) {
    const a = i.x1,
      q = E.acc?.p2;
    i.x1 = Math.min(RIVE(E), a + 3);
    /* un pont sur la rive est : sa voie traverse le terrain gagné */ if (q?.e)
      for (let x = a + 1; x <= i.x1; x++) {
        q.c = ix(x, (q.c / N) | 0);
        E.g[q.c] = 1;
        q.v.push(q.c);
        if (q.ok) (E.vr ??= {})[q.c] = "amb";
      }
  } else if (c == "n" && i.z0 > 0) i.z0 = Math.max(0, i.z0 - 4);
  else return 0;
  mouv(E, -p, "Terrain gagné sur la mer");
  E.vus.ile = (E.vus.ile || 0) + 1;
  E.carte = null;
  lien.rive?.(E);
  return 1;
}
export const annuite = (m, n = 20, r = 0.035) => (m * r) / (1 - (1 + r) ** -n);
export const capEmprunt = (E) =>
  Math.max(
    0,
    Math.min(
      15000,
      Math.round(
        (recettesAn(E) * (E.conf.tut >= 40 && !E.redress ? 0.9 : 0.3) - E.dette.reduce((s, d) => s + d.reste, 0)) / 500,
      ) * 500,
    ),
  );
export function emprunte(E, m) {
  if (m > capEmprunt(E)) return 0;
  mouv(E, m, "Emprunt reçu");
  E.dette.push({ m, reste: m, an: annuite(m), t: E.t });
  return 1;
}
export function regleLits(E, b, n) {
  oublie(E);
  b.ouv = lim(n, 0, baties(b));
}

/* ---------- la vie d'un patient */
const de = (E, id) => E.bats.find((b) => b.id == id);
function choisit(E, k, p) {
  let best = null,
    bs = 1e9;
  for (const b of E.bats)
    if (b.k == k && actif(E, b) && places(E, b) > 0) {
      const l = libres(E, b),
        d = p.b ? plan(E).d[b.id][porte(E, de(E, p.b)) ?? 0] : 0,
        s = (l > 0 ? 0 : 1000 + b.file.length) + d;
      if (s < bs) {
        bs = s;
        best = b;
      }
    }
  return best;
}
/* ---------- le tri sur cinq niveaux, d'après la grille FRENCH de la SFMU. 1 : tout de suite. 5 : dans les quatre heures */
export const DELAI = [0, 0.007, 0.0139, 0.0625, 0.0833, 0.1667];
const GRAV = {
  bobo: [0, 0, 0.06, 0.5, 0.44],
  radio: [0, 0, 0.2, 0.72, 0.08],
  infection: [0, 0.14, 0.76, 0.1, 0],
  chute: [0, 0.13, 0.72, 0.15, 0],
  fracture: [0, 0.3, 0.7, 0, 0],
  peritonite: [0, 1, 0, 0, 0],
  coeur: [0.25, 0.75, 0, 0, 0],
  poly: [1, 0, 0, 0, 0],
  malaise: [0, 0.25, 0.7, 0.05, 0],
  crise: [0, 0.3, 0.6, 0.1, 0],
  enfant: [0, 0.35, 0.6, 0.05, 0],
};
/* p.grav : la gravité réelle. p.tri : le niveau donné à l'accueil. Une équipe épuisée se trompe plus souvent */
function trie(E, p, b) {
  let v = R(),
    g = 0;
  const L = GRAV[p.k] || GRAV.bobo;
  while (g < 4 && (v -= L[g]) > 0) g++;
  p.grav = g + 1;
  p.tri = p.grav;
  const er = (0.035 + Math.max(0, (b?.fat || 0) - 45) * 0.0022) * (E.m?.trie || 1);
  if (p.grav > 1 && p.grav < 5 && R() < er) {
    p.tri += R() < 0.55 ? 1 : -1;
  }
}
export const assied = (p) => p.tri > 3 || (p.tri == 3 && p.k != "chute" && p.k != "fracture" && p.id % 2 == 0);
/* où aller pour l'étape i ? Rend le service, un repli, ou null s'il n'existe pas */
const HEBERGE = { ger: ["med", 1.35], med: ["ger", "chir", 1.15], chir: ["med", 1.3] }; // lits pleins : le patient est hébergé ailleurs, et y reste plus longtemps
function vers(E, k, p) {
  const b = choisit(E, k, p);
  if (b) {
    const H = HEBERGE[k];
    if (H && (E.fl?.heb ?? 1) && p.w > (E.fl?.heb == 2 ? 0.02 : E.m?.cellule ? 0.08 : 0.2) && libres(E, b) <= 0)
      for (const q of H) {
        if (!q.at) break;
        const c = choisit(E, q, p);
        if (c && c.id != p.b && libres(E, c) > (q == (E.preteur || "chir") ? E.garde || 0 : 0))
          return { b: c, f: H[H.length - 1] * (E.m?.heb || 1), hors: 1 };
      }
    return { b, f: 1 };
  }
  const r = REPLI[k];
  if (r) {
    const c = choisit(E, r[0], p);
    if (c) return { b: c, f: r[1], hors: k == "uhcd" || k == "pal" ? 0 : 1 };
  }
  return null;
}
let cree = (E, k) => {
  const P = PAT[k];
  return {
    id: E.nid++,
    k,
    i: -1,
    e: P.e.filter((z) => !(z[2] < 1) || R() < z[2]),
    et: "",
    f: 0,
    w: 0,
    x: 0,
    z: 0,
    b: 0,
    base: 0,
    dest: 0,
    t0: E.t,
  };
};
const tech = { ima: 1, lab: 1 };
function marche(E, p, b) {
  p.et = "marche";
  /* venu sur rendez-vous : par l'embarcadère des consultations, s'il existe */ if (
    b &&
    p.i < 0 &&
    p.c == null &&
    !p.b &&
    b.k != "urg" &&
    p.mo != "heli"
  ) {
    const e = lien.entree(E);
    if (e != null && plan(E).d[b.id]?.[e] >= 0) {
      p.c = e;
      p.po = 1;
    }
  }
  p.dest = b ? b.id : 0;
  p.but = b ? porte(E, b) : ix(pont(E), E.ile.z1);
  const ra = b && p.i < 0 && p.mo == "amb" && b.k == "urg" ? routeAmb(E) : null;
  if (p.c == null) p.c = p.b ? porte(E, de(E, p.b)) : ra?.b2 ? ra.L[0] : ix(pont(E), E.ile.z1);
  p.pas = 0;
  p.sort = !b;
  if (ra?.seule) p.g = ra.b2 && E.acc.p2.u == "deux" ? 1.35 : 1.6;
  const o = b && p.i >= 0 && p.h?.at(-1)?.[0];
  p.ss = o && o != b.id ? lien.chemin(E, o, b.id) : null;
}
/* un décès : la place se libère, le parcours s'arrête. Rien ne marche vers le pont */
export function deces(E, p, cause) {
  const b = p.b && de(E, p.b);
  if (b) quitte(E, p, b);
  else if (p.et == "file") {
    const f = p.dest && de(E, p.dest);
    const i = f ? f.file.indexOf(p) : -1;
    if (i >= 0) f.file.splice(i, 1);
  }
  if (p.base) {
    const z = de(E, p.base);
    if (z) lache(z, p);
    p.base = 0;
  }
  p.b = 0;
  p.mort = 1;
  p.fin = "décédé";
  E.an.deces = (E.an.deces || 0) + 1;
  (E.morts ??= []).push({ t: E.t, k: p.k, b: b?.id || 0, c: cause, ...p.dcF });
  if (E.morts.length > 900) E.morts.shift();
}
function sort(E, p, cas) {
  const b = p.b && de(E, p.b);
  if (b) quitte(E, p, b);
  if (p.base) {
    const z = de(E, p.base);
    if (z) lache(z, p);
    p.base = 0;
  }
  p.c = b ? (porte(E, b) ?? p.c) : p.c;
  p.b = 0;
  p.fin = cas;
  p.po = b && plan(E).so2?.[p.c] >= 0 ? 1 : 0;
  marche(E, p, null);
}
function quitte(E, p, b) {
  if (p.base == b.id) return;
  lache(b, p);
}
/* le séjour est fini : la recette tombe */
function paie(E, p, cas) {
  const P = PAT[p.k],
    dim = appui(E, "dim") ? 1.04 : 1,
    log = appui(E, "log") ? 0.88 : 1;
  let r, v;
  if (cas == "guéri") {
    r =
      (p.vr ?? P.r) *
      dim *
      (E.m?.val || 1) *
      (E.tarif || 1) *
      (p.had ? 0.93 : 1) *
      (p.uh ? 0.35 : 1) *
      (p.ubx ? 0.3 : 1);
    v = P.cv * log * (E.m?.cv || 1);
  } else if (cas == "transféré") {
    r = 0.2;
    v = 0.05;
  } else return;
  const pr = p.e.filter((z) => !tech[z[0]] && z[0] != "smr" && z[0] != "bloc").map((z) => z[0]),
    k = pr[pr.length - 1],
    b = (p.pay && de(E, p.pay)) || E.bats.find((b) => b.k == k) || E.bats.find((b) => b.k == "urg");
  if (b) {
    b.c.rec += r;
    b.c.vari += v;
    b.c.n++;
  }
  E.an.rec += r;
  E.an.med += v;
  E.argent += r - v;
  if (r > 1) E.ev.push(["sou", b && b.id, r]);
}
const compteFlux = (E, f) => {
  (E.flux ??= {})[f] = (E.flux[f] || 0) + 1;
};
function avanceEtape(E, p) {
  const cur = p.b && de(E, p.b);
  /* le corps a quitté la chambre : la place est rendue. Le séjour est payé comme les autres */
  if (p.dc) return deces(E, p, p.k);
  if (cur && !tech[cur.k] && p.b != p.base) {
    const d = lien.issue(E, p, cur);
    if (d) {
      p.dc = 1;
      p.et = "soin";
      p.f = d;
      p.w = 0;
      p.bl = 0;
      paie(E, p, "guéri");
      if (!COURT.has(p.k)) E.an.sej++;
      return;
    }
  }
  for (;;) {
    const s = p.e[p.i + 1];
    if (!s) {
      if (lien.nuit(E, p)) continue;
      if (E.pontF > E.t) {
        p.et = "soin";
        p.f = 0.25;
        p.pontF = 1;
        return;
      }
      if (cur) compteFlux(E, cur.id + ">d");
      paie(E, p, "guéri");
      lien.sortie(E, p, cur);
      E.sorties++;
      E.an.sorties++;
      if (!COURT.has(p.k)) {
        E.an.sej++;
        if (JOURS.has(p.k) && !p.conv) E.an.jour++;
      }
      sort(E, p, "guéri");
      return;
    }
    if (
      s[0] == "smr" &&
      place(E, "ville") &&
      !E.bats.some((z) => z.k == "smr" && actif(E, z) && places(E, z) > 0 && libres(E, z) > 0)
    ) {
      E.rel.ville.L.push(E.t + 21);
      E.an.ville = (E.an.ville || 0) + 1;
      p.i++;
      continue;
    }
    /* la courte durée : un malade sur trois, parmi les moins graves, y passe un jour au lieu d'une semaine en médecine */
    if (cur?.k == "urg" && !p.uhq && (s[0] == "med" || s[0] == "ger") && (p.k == "infection" || p.k == "chute")) {
      p.uhq = 1;
      if (p.tri > 2 && p.id % 3 == 0) {
        const u = choisit(E, "uhcd", p);
        if (u && libres(E, u) > 1) {
          p.uh = 1;
          p.e = [...p.e.slice(0, p.i + 1), ["uhcd", 0.95]];
          continue;
        }
      }
    }
    const V = vers(E, s[0], p);
    /* l'examen se fait chez un voisin tant que le service est en sommeil : plus long, et payé à l'acte */
    if (!V && tech[s[0]] && E.bats.some((z) => z.k == s[0] && z.som)) {
      const c = ACTE[s[0]];
      p.i++;
      p.et = "soin";
      p.f = 0.12;
      E.an.med += c;
      E.argent -= c;
      E.an.ext = (E.an.ext || 0) + 1;
      return;
    }
    if (!V) {
      if (tech[s[0]]) {
        p.i++;
        p.manque = s[0];
        E.vus["m_" + s[0]] = (E.vus["m_" + s[0]] || 0) + 1;
        if (R() < (s[0] == "ima" && ["infection", "malaise", "coeur", "peritonite"].includes(p.k) ? 0.06 : 0.5)) {
          transfere(E, p, s[0]);
          return;
        }
        continue;
      }
      /* aucune psychiatrie ici : il faut trouver un lit ailleurs, et cela prend des heures dans un box */
      if (s[0] == "psy" && cur?.k == "urg" && !p.ext) {
        p.ext = 1;
        p.et = "soin";
        p.f = 0.4 + R() * 0.7;
        return;
      }
      if (s[0] == "smr") {
        if (!p.ext) {
          p.ext = 1;
          p.f = 8 + R() * 6;
          p.et = "soin";
          p.aval = 1;
          E.vus.m_smr = (E.vus.m_smr || 0) + 1;
          return;
        }
        p.i++;
        continue;
      }
      E.vus["m_" + s[0]] = (E.vus["m_" + s[0]] || 0) + 1;
      transfere(E, p, s[0]);
      return;
    }
    if (libres(E, V.b) > (V.b.k == "rea" && E.fl?.hel && E.heli && p.mo != "heli" ? E.fl.hel : 0)) {
      p.i++;
      p.mul = V.f * (p.manque ? 1.25 : 1);
      p.hors = V.hors;
      if (V.hors) E.an.heb = (E.an.heb || 0) + 1;
      V.b.res++;
      if (p.et != "soinbase" && cur && !tech[cur.k] && tech[s[0]]) {
        p.base = cur.id;
      } else if (cur && !(p.base == cur.id)) lache(cur, p);
      if (cur) {
        const f = cur.id + ">" + V.b.id;
        (E.flux ??= {})[f] = (E.flux[f] || 0) + 1;
      }
      p.avant = cur && cur.id;
      const c = cur ? porte(E, cur) : null;
      if (c != null) p.c = c;
      if (!tech[s[0]] && p.base) {
        const z = de(E, p.base);
        if (z) lache(z, p);
        p.base = 0;
      }
      p.b = 0;
      p.bl = 0;
      marche(E, p, V.b);
      return;
    }
    if (s[0] == "smr" && p.w > 10) {
      p.i++;
      continue;
    }
    /* surveillé dans son box, faute de lit de courte durée : un simple passage, payé comme tel */
    if (s[0] == "uhcd" && p.w > 0.45) {
      if (!p.uha) p.ubx = 1;
      p.i++;
      continue;
    }
    /* réglage du joueur : attendre un lit en courte durée. Le box se libère, la surveillance recule */
    if (cur?.k == "urg" && E.fl?.uh && !p.uha && s[0] != "uhcd" && !tech[s[0]] && s[0] != "bloc") {
      const u = choisit(E, "uhcd", p);
      if (u && libres(E, u) > 0) {
        p.uha = 1;
        p.e = [...p.e.slice(0, p.i + 1), ["uhcd", 0.04], ...p.e.slice(p.i + 1)];
        E.an.uha = (E.an.uha || 0) + 1;
        continue;
      }
    }
    if (cur && tech[cur.k] && p.base) {
      cur.occ--;
      p.b = p.base;
      p.c = porte(E, de(E, p.base)) ?? p.c;
      const z = de(E, p.base);
      p.retour = 1;
      p.et = "marche";
      p.dest = z.id;
      p.but = porte(E, z);
      p.c = porte(E, cur) ?? p.c;
      p.sort = 0;
      p.b = 0;
      return;
    }
    if (!p.bl) {
      p.bl = 1;
      p.cause = V.b.id;
    }
    p.et = "bloque";
    p.cause = V.b.id;
    return;
  }
}
export function transfere(E, p, k) {
  /* pont fermé : personne ne sort, le patient garde sa place */ if (E.pontF > E.t && p.b) {
    p.et = "soin";
    p.f = 0.25;
    p.pontF = 1;
    return;
  }
  if (p.b) compteFlux(E, p.b + ">t");
  E.transf++;
  E.an.transf++;
  p.manq = k;
  if (k) (E.manq ??= {})[k] = (E.manq[k] || 0) + 1;
  paie(E, p, "transféré");
  E.conf.usa = lim(E.conf.usa - 0.05);
  envol(E, p);
  sort(E, p, "transféré");
}
/* les natures d'événements : les chutes dominent chez les plus âgés */
const natures = ["chute", "chute", "chute", "medic", "releve", "infec", "ident", "medic", "infec", "releve"];
function entre(E, p, b) {
  p.b = b.id;
  if (p.retour) {
    p.retour = 0;
    p.et = "bloque";
    return;
  }
  b.res--;
  if (p.siege && b.k == "urg") b.ass = (b.ass || 0) + 1;
  else b.occ++;
  const s = p.e[p.i],
    cad = lien.pole(E, b),
    fat =
      (s[1] > 1 ? cad?.los || 1 : 1) *
      (1 + Math.max(0, b.fat - 55) * 0.006) *
      (E.m?.los || 1) *
      (s[1] > 1 ? IG.sejour(E) : 1) *
      (b.chL || 1) *
      (1 - 0.07 * Math.min(3, b.arb || 0)) *
      (b.vit || 1) *
      (b.vn || 1) *
      (b.dl || 1);
  p.et = "soin";
  (p.h ??= []).push([b.id, Math.round(E.t * 100) / 100, Math.round((p.att || 0) * 100) / 100, p.hors ? 1 : 0]);
  b.wt = (b.wt ?? 0) * 0.97 + (p.att || 0) * 0.03;
  if (p.avant == null && !p.ent) {
    p.ent = 1;
    compteFlux(E, "v" + ({ pied: "p", amb: "a", heli: "h" }[p.mo] || "g") + ">" + b.id);
  }
  p.att = 0;
  p.g = 0;
  p.f =
    s[1] *
    (p.mul || 1) *
    (b.k == "urg" ? 1 : p.agg || 1) *
    fat *
    (0.7 + R() * 0.6) *
    (b.k == "urg" && !PAT[p.k].g ? E.m?.tri || 1 : 1) *
    (b.k == "chir" ? E.m?.ambu || 1 : b.k == "lab" ? E.m?.dlab || 1 : b.k == "bloc" ? E.m?.dbloc || 1 : 1);
  if (s[1] > 3 && (b.k == "med" || b.k == "ger" || b.k == "chir") && place(E, "had") && R() < 0.6) {
    p.f *= 0.65;
    p.had = 1;
    E.rel.had.L.push(E.t + p.f + 6);
    E.an.had = (E.an.had || 0) + 1;
  }
  /* un événement indésirable allonge le séjour. Il arrive surtout aux équipes fatiguées, et ne se voit que s'il est déclaré */
  if (SERV[b.k].lits && s[1] > 1) {
    const ty = natures[b.k == "ger" || b.k == "smr" ? (R() * 7) | 0 : 3 + ((R() * 7) | 0)];
    if (
      R() <
      (0.015 + Math.max(0, b.fat - 35) * 0.0016) * (E.m?.ei || 1) * (cad?.ei || 1) * (1 - 0.22 * (E.proto?.[ty] || 0))
    ) {
      p.f *= 1.5;
      E.an.ei++;
      b.eiA = (b.eiA || 0) + 1;
      if (R() < Math.min(0.9, 0.12 + (E.m?.decl || 0)) * (E.m?.declF ?? 1)) {
        E.an.decl++;
        b.deA = (b.deA || 0) + 1;
        (E.dq ??= []).push({ t: E.t, k: ty, b: b.id });
      }
    }
  }
  if (!tech[b.k] && b.k != "bloc" && b.k != "smr") p.pay = b.id;
  if (court[b.k]) {
    const n = Math.max(1, places(E, b)),
      F = (b.salles || []).slice(0, n);
    while (F.length < n) F.push(0);
    const j = F.indexOf(Math.min(...F));
    F[j] = Math.max(E.t, F[j]) + p.f;
    p.f = F[j] - E.t;
    b.salles = F;
  }
  if (SERV[b.k].lits && !court[b.k] && b.k != "urg") p.f0 = [b.id, E.t, p.f];
  if (b.k == "smr") {
    const r = s[1] * SMR_R * (b.dz ?? 1);
    b.c.rec += r;
    b.c.vari += r * 0.12;
    b.c.n++;
    E.an.rec += r;
    E.an.med += r * 0.12;
    E.argent += r * 0.88;
  }
}
/* un pas le long des allées */
const pos = (c) => [((c % N) + 0.5) * T, (((c / N) | 0) + 0.5) * T];
export { pos };
function passe(E, p, dt) {
  const G = plan(E),
    b = p.dest && de(E, p.dest);
  if (p.dest && !b) {
    sort(E, p, "transféré");
    return;
  }
  let d =
    ((dt * VIT) / T) * (E.nuit ? 9 : 1) * (E.m?.pas || 1) * (appui(E, "log") && p.b !== 0 ? 1.15 : 1) * (p.g || 1);
  /* par le niveau -1 : personne à croiser, un monte-charge à chaque bout */
  if (p.ss) {
    p.pas += d * 1.25;
    if (p.pas >= p.ss.length + 1) {
      p.ss = null;
      p.pas = 0;
      p.c = porte(E, b);
      if (p.c == null) {
        sort(E, p, "transféré");
        return;
      }
      entre(E, p, b);
    }
    return;
  }
  const fr = lien.frein(E, p.c);
  if (fr) d /= fr;
  const D = p.sort ? (p.po && G.so2?.[p.c] >= 0 ? G.so2 : G.sortie) : G.d[p.dest];
  while (d > 0) {
    if (D[p.c] < 0) {
      if (caseA(E, p.c % N, (p.c / N) | 0) !== 1) {
        p.perdu = (p.perdu || 0) + dt;
        if (p.perdu > 1) {
          if (b) b.res = Math.max(0, b.res - 1);
          p.mort = 1;
        }
        return;
      }
      p.perdu = (p.perdu || 0) + dt;
      if (p.perdu > 2) {
        if (b && !p.retour) b.res--;
        p.mort = 1;
        if (p.retour && b) lache(b, p);
      }
      return;
    }
    if (D[p.c] == 0) {
      p.pas = 0;
      if (p.sort) {
        p.mort = 1;
      } else if (p.i < 0) enFile(E, p, b);
      else entre(E, p, b);
      return;
    }
    if (p.n == null || p.nd !== (p.sort ? -1 : p.dest) || D[p.n] < 0 || D[p.n] >= D[p.c]) {
      const x = p.c % N,
        z = (p.c / N) | 0,
        L = [
          [x + 1, z],
          [x - 1, z],
          [x, z + 1],
          [x, z - 1],
        ].filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && D[ix(a, b)] >= 0 && D[ix(a, b)] < D[p.c]);
      if (!L.length) return;
      const v = L[(p.id + x) % L.length];
      p.n = ix(...v);
      p.nd = p.sort ? -1 : p.dest;
    }
    const r = 1 - p.pas;
    if (d < r) {
      p.pas += d;
      d = 0;
    } else {
      d -= r;
      p.c = p.n;
      p.n = null;
      p.pas = 0;
    }
  }
}
/* devant la porte : les malades graves passent d'abord, c'est le tri des soignants */
function enFile(E, p, b) {
  if (b.k == "urg" && !p.tri) trie(E, p, b);
  p.et = "file";
  p.w = 0;
  p.g = 0;
  p.dest = b.id;
  b.file.push(p);
}
const rangT = (q) => (q.tri || 3) - Math.min(1.4, (q.w / (DELAI[q.tri || 3] * 3)) * 0.5);
function appelle(E, b) {
  if (b.k != "urg") {
    while (b.file.length && libres(E, b) > 0) prend(E, b, b.file[0]);
    return;
  }
  for (const q of b.file) if (!q.tri) trie(E, q, b);
  /* on réévalue ceux qui attendent : un malade sous-estimé est rattrapé, si l'équipe en a encore la force */
  if (b.fat < 72)
    for (const q of b.file)
      if (q.tri > q.grav && q.w > 0.03) {
        q.tri = q.grav;
        E.an.rev = (E.an.rev || 0) + 1;
      }
  const premier = (f) => {
      let m = null,
        v = 9;
      for (const q of b.file)
        if (f(q)) {
          const r = rangT(q);
          if (r < v) {
            v = r;
            m = q;
          }
        }
      return m;
    },
    F = fauteuils(E, b);
  for (let q; b.file.length && F > (b.ass || 0) && (q = premier(assied));) prend(E, b, q, 1);
  for (let q; b.file.length && libres(E, b) > 0;) {
    q = premier((q) => !F || !assied(q)) || (libres(E, b) > 2 || !F ? premier(() => 1) : null);
    if (!q) break;
    prend(E, b, q);
  }
}
function prend(E, b, p, siege) {
  b.file.splice(b.file.indexOf(p), 1);
  p.i = 0;
  p.mul = 1;
  p.attente = p.att = p.w;
  if (b.k == "urg") {
    E.attU = E.attU * 0.985 + p.w * 0.015;
    const g = p.grav || 3,
      A = (E.an.tri ??= [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    A[g]++;
    if (p.w <= DELAI[g] + 0.004) A[g + 5]++;
    (b.tw ??= [0, 0, 0, 0, 0, 0])[g] = (b.tw[g] || 0) * 0.96 + p.w * 0.04;
    /* trop attendre aggrave : le séjour s'allonge */
    if (g < 4 && p.w > DELAI[g] * 3 + 0.06) {
      p.agg = 1.12;
      E.an.agg = (E.an.agg || 0) + 1;
    }
  }
  b.res++;
  if (siege) p.siege = 1;
  entre(E, p, b);
}

/* ---------- le temps */
const SAISON = [1.1, 1.08, 1.02, 0.97, 0.96, 0.97, 1.01, 1, 0.97, 0.98, 1.02, 1.08];
export const mois = (E) => Math.floor(((E.t % AN) / AN) * 12),
  annee = (E) => 1 + Math.floor(E.t / AN),
  semaine = (E) => 1 + Math.floor((E.t % AN) / 7);
/* la part des habitants qui choisissent cet hôpital */
export const attrait = (E) => 0.6 + (0.8 * E.conf.usa) / 100;
export const part = (E) => (attrait(E) / 1.75) * (E.voisinFerme ? 1.14 : 1);
/* la ville grandit et vieillit : réglage du jeu, qui oblige à revoir les capacités jusqu'au départ */
export const croit = (E) => 1 + (0.025 * E.t) / AN,
  vieillit = (E) => 1 + (0.09 * E.t) / AN;
/* la demande d'un jour ordinaire, puis celle de la saison */
export const demandeAn = (E) => 25 * E.pop * croit(E) * attrait(E) * (E.m?.vague || 1);
/* les arrivées changent lentement : la demande rejoint son niveau en trois semaines environ, et ne s'écarte jamais de plus d'un cinquième d'une journée ordinaire. Une crise annoncée s'y ajoute, le temps qu'elle dure */
const pointe = (E) => (E.tmp || []).reduce((s, z) => (z.cle == "vague" && z.v >= 1.3 && z.fin > E.t ? s * z.v : s), 1);
const niveau = (E) => {
  const b = demandeAn(E) / pointe(E);
  return b * lim((E.m?.ete && [6, 7].includes(mois(E)) ? 1 + (E.m.ete - 1) * 0.6 : 1) * SAISON[mois(E)], 0.85, 1.2);
};
const lisse = (E) => {
  E.dl = (E.dl ?? niveau(E)) + (niveau(E) - (E.dl ?? niveau(E))) * 0.07;
};
export const demande = (E) => (E.dl ?? niveau(E)) * (1 + (pointe(E) - 1) * 0.7);
/* le hasard d'une journée, resserré : les arrivées s'espacent à peu près régulièrement, et les maladies se suivent dans leurs proportions */
function arrivants(E, dt) {
  E.acA = (E.acA ?? 0.5) + demande(E) * dt;
  let n = 0;
  while (E.acA >= 1 + (E.acS || 0)) {
    E.acA -= 1;
    E.acS = (R() - 0.5) * 0.9;
    n++;
  }
  return n;
}
function maladie(E) {
  const L = melange(E),
    S = L.reduce((s, z) => s + z[1], 0),
    c = (E.acK ??= {});
  let k = null,
    m = -9;
  for (const [q, p] of L) {
    c[q] = (c[q] || 0) + p / S;
    if (p) {
      const v = c[q] + R() * 0.5;
      if (v > m) {
        m = v;
        k = q;
      }
    }
  }
  c[k]--;
  return k;
}
/* combien de malades par jour pour un service récent. Sans lui, seul un sur trois passe quand même par ici. Les malaises viennent de toute façon : ils occupent un box */
export const venues = (E, k, ouvert) => {
  const z = PAT[k].nv;
  return z.n * E.pop * croit(E) * attrait(E) * (z.m ? z.m[mois(E)] : 1) * (ouvert ? 1 : z.s == "uhcd" ? 0.85 : 0.33);
};
/* un patient précis, au pont */
export function arrive(E, k, mo) {
  const b = E.bats.find((b) => b.k == "urg" && actif(E, b));
  if (!b) return;
  const p = cree(E, k);
  p.c = null;
  voie(E, p);
  if (mo) {
    p.mo = mo;
    p.g = 2.2;
  }
  E.pats.push(p);
  marche(E, p, b);
}
const po = (E0, k, c) => c.p * (E0.m?.["p:" + k] || 1) * (k == "chute" ? vieillit(E0) : 1);
export const melange = (E) =>
  Object.entries(PAT)
    .filter((z) => z[1].urg)
    .map(([k, c]) => [k, po(E, k, c)]);
export function avance(E, dt) {
  dt = Math.min(dt, 0.06);
  greve = E.gp || 0;
  const j0 = Math.floor(E.t);
  E.t += dt;
  ici = E.t;
  const U = E.bats.filter((b) => b.k == "urg" && actif(E, b));
  if (U.length) {
    let n = E.pontF > E.t ? 0 : arrivants(E, dt);
    while (n--) {
      const k = maladie(E),
        p = cree(E, k),
        b = U.reduce((a, c) =>
          c.file.length + c.occ / Math.max(1, places(E, c)) < a.file.length + a.occ / Math.max(1, places(E, a)) ? c : a,
        );
      p.c = null;
      voie(E, p);
      const g = PAT[k].g || 0;
      if (E.fl?.reg && !g && R() < 0.25) {
        E.an.ori = (E.an.ori || 0) + 1;
        continue;
      }
      if (E.fl?.amb && p.mo == "amb" && g < 2 && b.file.length > 2) {
        E.an.det = (E.an.det || 0) + 1;
        E.conf.usa = lim(E.conf.usa - 0.04);
        E.conf.tut = lim(E.conf.tut - 0.03);
        continue;
      }
      if (p.mo == "heli") {
        p.c = porte(E, b);
        E.ev.push(["heli", b.id]);
      }
      E.pats.push(p);
      marche(E, p, b);
    }
    /* les malades des services récents : leur nombre est fixé chaque jour par js/services.js */
    if (!(E.pontF > E.t))
      for (const k in E.nv || {}) {
        const a = (E.nvA ??= {});
        a[k] = (a[k] ?? R()) + E.nv[k] * dt;
        if (a[k] >= 1) {
          a[k] -= 1 + (R() - 0.5) * 0.8;
          arrive(E, k);
        }
      }
    if (E.heli && E.t >= E.heli && !(E.pontF > E.t) && !E.nuit && recoitHel(E) && R() < 0.17 * E.pop * dt) {
      if (libreRea(E)) {
        const p = cree(E, "poly"),
          b = U[0];
        voie(E, p);
        p.c = porte(E, b);
        E.an.dragon = (E.an.dragon || 0) + 1;
        E.pats.push(p);
        marche(E, p, b);
        E.ev.push(["heli", b.id]);
      } else {
        E.an.dragonD = (E.an.dragonD || 0) + 1;
        E.conf.usa = lim(E.conf.usa - 0.3);
        E.conf.med = lim(E.conf.med - 0.3);
        E.ev.push(["dit", "Dragon se détourne vers le CHU : aucun lit de soins critiques n'est libre."]);
      }
    }
  }
  for (const k in E.liste) {
    const s = PAT[k].e[0][0],
      B = E.bats.filter((b) => b.k == s && actif(E, b));
    if (!B.length) {
      E.liste[k] = 0;
      continue;
    }
    const n2 = PAT[k].e[1]?.[0];
    if (n2 && !E.bats.some((b) => (b.k == n2 || (REPLI[n2] && b.k == REPLI[n2][0])) && actif(E, b) && places(E, b) > 0))
      continue;
    E.liste[k] = Math.min(
      PAT[k].prog * 40,
      E.liste[k] +
        PAT[k].prog *
          (E.pontF > E.t ? 0 : (E.fl?.prog ?? 100) / 100) *
          (JOURS.has(k) ? E.m?.jour || 1 : 1) *
          (E.m?.prog || 1) *
          (E.m?.["p:" + k] || 1) *
          E.pop *
          lien.envie(E, k) *
          (0.5 + E.conf.med / 100) *
          dt,
    );
    if (E.liste[k] >= 1 && lien.rdv(E, k) && R() < dt * 30) {
      const b = B.find((b) => (s == "bloc" ? places(E, b) - b.occ - b.res : libres(E, b)) > 0);
      const suite =
        !n2 ||
        E.bats.some((c) => (c.k == n2 || (REPLI[n2] && c.k == REPLI[n2][0])) && libres(E, c) > 1 + (E.fl?.res || 0));
      if (b && suite && !(E.pontF > E.t) && !E.stopProg) {
        E.liste[k]--;
        const p = cree(E, k);
        p.c = null;
        p.i = 0;
        b.res++;
        p.mul = 1;
        lien.vient(E, p);
        E.pats.push(p);
        marche(E, p, b);
      }
    }
  }
  for (const b of E.bats) {
    if (b.du && E.t >= b.du.t) {
      tourne(() => mouv(E, -b.du.m, `${SERV[b.k].nom} : second versement du chantier`));
      b.du = null;
    }
    if (b.ch && E.t >= b.ch.f) {
      const n = b.ch.niv;
      b.ouv = n > 1 ? b.ouv + (SERV[b.k].lits || 0) : SERV[b.k].lits || 0;
      b.niv = n;
      b.ok = 1;
      (b.dates ??= []).push(Math.floor(E.t));
      b.ch = null;
      E.carte = null;
      E.ev.push(["ouvre", b.id]);
    }
    if (b.ars && b.ars <= E.t) {
      b.ars = null;
      E.ev.push(["ars", b.id]);
    }
    appelle(E, b);
  }
  IG.pas(E, dt, { actif, places });
  for (const p of E.pats) {
    if (p.et == "marche") passe(E, p, dt);
    else if (p.et == "soin") {
      p.f -= dt;
      if (p.f <= 0) {
        if (p.aval) {
          p.aval = 0;
          p.i++;
        }
        p.w = 0;
        avanceEtape(E, p);
      }
    } else if (p.et == "bloque") {
      p.w += dt;
      p.att = (p.att || 0) + dt;
      const kb = p.b && de(E, p.b)?.k;
      if ((kb == "urg" || kb == "uhcd") && p.w > (E.fl?.tr ?? 0.8) * (kb == "uhcd" ? 1.6 : 1) && !(E.pontF > E.t))
        transfere(E, p, p.e[p.i + 1]?.[0]);
      else if (R() < dt * 24) avanceEtape(E, p);
    } else if (p.et == "file") {
      p.w += dt;
      const g = PAT[p.k].g || 0,
        b = de(E, p.dest);
      if (!g && p.w > 0.42 && !(E.pontF > E.t)) {
        compteFlux(E, b.id + ">p");
        b.file.splice(b.file.indexOf(p), 1);
        E.partis++;
        E.an.partis++;
        E.conf.usa = lim(E.conf.usa - 0.04);
        p.b = 0;
        p.c = porte(E, b);
        p.fin = "parti";
        marche(E, p, null);
      } else if (g && p.w > 0.55 && !p.grave) {
        p.grave = 1;
        E.graves++;
        E.an.graves++;
        E.conf.usa = lim(E.conf.usa - 0.3);
        E.conf.med = lim(E.conf.med - 0.2);
        E.ev.push(["grave", b.id]);
      }
      if (g && p.w > 1.1 && !(E.pontF > E.t)) {
        compteFlux(E, b.id + ">t");
        b.file.splice(b.file.indexOf(p), 1);
        E.transf++;
        E.an.transf++;
        envol(E, p);
        p.b = 0;
        p.c = porte(E, b);
        p.fin = "transféré";
        marche(E, p, null);
      }
    }
  }
  if (E.pats.some((p) => p.mort)) E.pats = E.pats.filter((p) => !p.mort);
  if (Math.floor(E.t) > j0) jour(E);
}
export const recettesAn = (E) => {
  const j = Math.max(1, E.t % AN),
    a = E.passe[E.passe.length - 1];
  const v = ((E.an.rec + E.an.dot) / j) * AN;
  return j < 90 ? (a ? a.rec + a.dot : 5200) * (1 - j / 90) + (v * j) / 90 : v;
};
export const STRUCT = (E) => 950 + E.bats.reduce((s, b) => s + (b.ok ? (b.val || 4000) * 0.018 : 0), 0); // direction, énergie, restauration, ménage
export const DOT = (E) =>
  3100 +
  (E.bats.some((b) => b.k == "urg") ? 1500 : 0) +
  E.bats.filter((b) => b.k == "rea" && b.ok).length * 900 +
  /* la psychiatrie vit d'une dotation, pas du nombre de séjours */ E.bats
    .filter((b) => b.k == "psy" && b.ok && !b.ars && !b.som)
    .reduce((s, b) => s + b.niv * 1650, 0);
function jour(E) {
  lisse(E);
  IG.jour(E, { actif, places });
  const A = E.an,
    q = 1 / AN;
  let salS = E.volantS || 0,
    salM = E.volantM || 0,
    usure = 0,
    ns = 0;
  const rh = appui(E, "rh");
  for (const b of E.bats) {
    const D = SERV[b.k],
      cad = lien.pole(E, b),
      n = baties(b);
    if (b.ok && !b.ch0) {
      salS += b.s;
      salM += b.m;
      /* l'intérim comble les postes vides, au double du prix */
      if (b.int) {
        b.is = Math.max(0, Math.round(cible(b, "S") - b.s * (1 - (b.abs || 0))));
        b.im = Math.max(0, cible(b, "M") - b.m);
      } else b.is = b.im = 0;
      const ci = (b.is * SAL.S + b.im * SAL.M) * 2.1 * q;
      A.int += ci;
      E.argent -= ci;
      b.c.pers += (b.s * SAL.S + b.m * SAL.M) * q + ci;
      const oc = b.k == "ima" ? IG.occupe(E, b, places(E, b)) : n ? b.occ / Math.max(1, places(E, b)) : 0.7;
      b.oc = (b.oc ?? oc) * 0.9 + oc * 0.1;
      b.att = (b.att || 0) * 0.8 + b.file.length * 0.2;
      b.c.jl += b.occ;
      const du = lim(
        24 +
          b.oc * 34 +
          (b.file.length ? Math.min(26, b.file.length * 2.2) : 0) +
          (b.is ? 6 : 0) +
          (b.rap ? 14 : 0) -
          (b.renf || 0) +
          (E.m?.fat || 0) +
          (b.chF || 0) +
          (cad?.fat || 0) -
          (rh ? 12 : 0) -
          (E.conf.soi - 50) * 0.12,
        8,
        96,
      );
      b.fat += (du - b.fat) * 0.03;
      usure += b.fat * b.s;
      ns += b.s;
      /* départs */
      const pr = b.s * 0.13 * q * (cad?.dep || 1) * (0.4 + (b.fat / 50) ** 2) * (1.5 - E.conf.soi / 100);
      if (R() < pr) {
        b.s--;
        A.parS++;
        E.ev.push(["part", b.id]);
      }
      if (R() < b.m * 0.09 * q * (1.6 - E.conf.med / 100) * (0.5 + b.fat / 60)) {
        b.m--;
        A.parS++;
      }
    }
    if (b.som) {
      if (b.som == 1 && vide(E, b)) {
        b.som = 2;
        rend(E, b);
        E.ev.push(["dit", `${D.nom} : le service est en sommeil. L'équipe rejoint les postes vides.`]);
      }
      const j = Math.floor(E.t - b.somT);
      if (D.ars && j == 150)
        E.ev.push(["dit", `${D.nom} : encore un mois de sommeil, et l'autorisation de l'ARS sera perdue.`]);
      if (D.ars && j > 182 && !b.cad) {
        b.cad = 1;
        E.ev.push([
          "dit",
          `${D.nom} : six mois sans activité, l'autorisation de l'ARS est caduque. Il faudra la redemander.`,
        ]);
      }
    }
    if (b.ok) ((A.ch += chB(b) * q), (E.argent -= chB(b) * q));
  }
  for (const k in E.rel || {}) {
    const r = E.rel[k];
    r.L = r.L.filter((t) => t > E.t);
    if (r.n && E.t >= r.t) {
      const c = r.n * RELAIS[k].an * q;
      A.med += c;
      E.argent -= c;
    }
  }
  if (E.fl?.reg) {
    A.ch += 90 * q;
    E.argent -= 90 * q;
  }
  const pay = (salS * SAL.S + salM * SAL.M) * q * (1 + (0.012 * E.t) / AN);
  A.pers += pay;
  E.argent -= pay;
  /* l'ancienneté : 1,2 % de plus chaque année */ const st = STRUCT(E) * q * (E.m?.ch || 1);
  A.ch += st;
  E.argent -= st;
  const dt = (DOT(E) + (E.m?.dot || 0)) * q * (E.conf.tut < 20 ? 0.7 : E.conf.tut < 35 ? 0.88 : 1);
  A.dot += dt;
  E.argent += dt;
  A.am += E.bats.reduce((s, b) => s + (b.val || 3000) / 28, 0) * q;
  for (const d of E.dette) {
    const i = d.reste * 0.035 * q,
      k = d.an * q - i;
    d.reste -= k;
    A.fin += i;
    E.argent -= d.an * q;
  }
  E.dette = E.dette.filter((d) => d.reste > 1);
  /* recrutement : les candidats viennent si la maison a bonne réputation */
  const at = (0.55 + E.conf.soi / 110) * (rh ? 1.35 : 1),
    B = E.bats.filter((b) => b.ok || (b.ch && b.ch.f - E.t < 21)),
    mq = (q) =>
      B.map((b) => ({
        b,
        v:
          b.ok && !b.ch
            ? cible(b, q) - b[q.toLowerCase()]
            : (b.ch?.niv == 1 ? SERV[b.k][q] : cible(b, q)) - b[q.toLowerCase()],
      }))
        .filter((z) => z.v > 0)
        .sort((a, c) => c.b.prio - a.b.prio || c.v / besoin(c.b, q) - a.v / besoin(a.b, q));
  /* mobilité interne : un service en sureffectif cède un agent par jour au service qui en manque */
  for (const [Q, q2] of [
    ["S", "s"],
    ["M", "m"],
  ]) {
    const z = E.bats.find((b) => b.ok && b[q2] > cible(b, Q));
    if (z && mq(Q).length && !(E["volant" + Q] > 0)) {
      z[q2]--;
      E["volant" + Q] = (E["volant" + Q] || 0) + 1;
    }
    /* sans poste vide, les agents en trop partent vers d'autres hôpitaux : au moins un par semaine, trois pendant un plan de redressement. Quand ils sont nombreux, un sur quatorze part chaque jour : fermer des lits doit soulager la caisse en quelques semaines */
    else if (!mq(Q).length) {
      const trop =
          Math.max(0, E["volant" + Q] || 0) +
          E.bats.reduce((s, b) => s + (b.ok ? Math.max(0, b[q2] - cible(b, Q)) : 0), 0),
        lent =
          Math.floor(E.t) % 7 == 0 || ((E.planFin > E.t || E.bats.some((z) => z.som)) && Math.floor(E.t) % 7 < 3)
            ? 1
            : 0;
      for (let n = Math.max(lent, trop > 6 ? Math.round(trop / 14) : 0); n > 0; n--) {
        const z = E.bats.find((b) => b.ok && b[q2] > cible(b, Q));
        if (E["volant" + Q] > 0) E["volant" + Q]--;
        else if (z) z[q2]--;
        else break;
        A.mob = (A.mob || 0) + 1;
      }
    }
  }
  for (const [Q, q2, r] of [
    ["S", "s", 0.95 * at],
    ["M", "m", 0.17 * (0.4 + E.conf.med / 75) * (E.m?.recM || 1)],
  ]) {
    const vol = "volant" + Q;
    while (E[vol] > 0) {
      const L = mq(Q);
      if (!L.length) break;
      L[0].b[q2]++;
      E[vol]--;
    }
    let L = mq(Q);
    if (L.length)
      E.cand[Q] = Math.min(
        8,
        E.cand[Q] + r * (E.m?.rec || 1) * Math.min(1.8, 0.6 + L.reduce((s, z) => s + z.v, 0) / 25) * (E.gelE ? 0.0 : 1),
      );
    while (E.cand[Q] >= 1 && L.length && !(E.pontF > E.t)) {
      L[0].b[q2]++;
      E.cand[Q]--;
      A.entS++;
      E.ev.push(["recrue", L[0].b.id, Q]);
      L = mq(Q);
    }
  }
  if (E.t % AN > AN / 2 && E.vus.promo != annee(E) && appui(E, "ifsi")) {
    E.vus.promo = annee(E);
    E.cand.S += 18;
    E.ev.push(["promo"]);
  }
  /* la confiance suit les flux, elle ne s'achète pas */
  const fm = ns ? usure / ns : 30,
    vac = B.reduce((s, b) => s + Math.max(0, cible(b, "S") - b.s), 0) / Math.max(20, ns),
    blo = E.pats.filter((p) => p.et == "bloque").length,
    ur = E.bats.filter((b) => b.k == "urg"),
    fi = ur.reduce((s, b) => s + b.file.length, 0);
  /* les transferts de chaque jour, lissés : un hôpital qui envoie ses patients ailleurs perd l'ARS et les usagers */
  const gt = envergure(E);
  E.trj = (E.trj || 0) * 0.97 + 0.03 * (E.transf - (E.tr0 || 0));
  E.tr0 = E.transf;
  const va = (k, c) => (E.conf[k] += (lim(c, 3, 97) - E.conf[k]) * 0.012),
    JA = effetsJ(E, SERV);
  va(
    "soi",
    (E.m?.soi || 0) +
      JA.so -
      Math.min(6, E.bats.filter((b) => b.im > 0).length * 1.5) +
      94 -
      fm * 0.95 -
      vac * 55 +
      (rh ? 8 : 0),
  );
  va(
    "med",
    (E.m?.med || 0) +
      IG.medecins(E) +
      70 -
      blo * 1.1 -
      fi * 0.7 -
      (fm - 45) * 0.4 +
      (E.bats.some((b) => b.k == "bloc" && actif(E, b)) ? 6 : 0),
  );
  va(
    "usa",
    (E.m?.usa || 0) +
      IG.usagers(E) +
      88 -
      (fi * 1.6 + blo * 0.45) / gt -
      E.attU * 50 -
      Math.min(50, (E.trj * 3.6) / gt) +
      JA.us,
  );
  va(
    "tut",
    58 +
      lim(E.argent / 110, -40, 22) +
      (resultat(E) > 0 ? 8 : -6) -
      (fi * 0.6) / gt -
      Math.min(45, (E.trj * 3.2) / gt) -
      Math.max(0, 50 - E.conf.usa) * 0.5 +
      (E.m?.tut || 0),
  );
  /* un corps médical ne change pas d'avis en huit jours non plus */
  if (E.medH != null) E.conf.med = lim(E.conf.med, E.medH - 0.43, E.medH + 0.43);
  E.medH = E.conf.med;
  /* la réputation bouge lentement : trois points par semaine au plus, hors décisions du joueur */
  if (E.usaH != null) E.conf.usa = lim(E.conf.usa, E.usaH - 0.43, E.usaH + 0.43);
  E.usaH = E.conf.usa;
  const tri = (L) =>
    L.filter((z) => z[1] > 4)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map((z) => z[0]);
  E.poids = {
    soi: tri([
      ["la fatigue des équipes", (fm - 25) * 0.95],
      ["les postes vides", vac * 55],
      ["les médecins intérimaires", E.bats.filter((b) => b.im > 0).length * 1.5],
    ]),
    med: tri([
      ["les patients bloqués dans un service", blo * 1.1],
      ["la file devant les urgences", fi * 0.7],
      ["la fatigue des équipes", (fm - 45) * 0.4],
    ]),
    tut: tri([
      ["la caisse", -E.argent / 110],
      ["les transferts vers d'autres hôpitaux", Math.min(45, E.trj * 3.2)],
      ["la file devant les urgences", fi * 0.6],
      ["la défiance des usagers", (50 - E.conf.usa) * 0.5],
    ]),
  };
  previsions(E);
  for (const b of E.bats) if (b.ok && SERV[b.k].lits) releve(E, b);
  if (!E.avalVu && E.pats.filter((p) => p.aval).length >= 2) E.avalVu = 1;
  E.cu = [
    ["L'attente devant les urgences", (fi * 1.6) / gt + E.attU * 50],
    ["Les patients bloqués dans un service", (blo * 0.45) / gt],
    ["Les transferts vers d'autres hôpitaux", Math.min(50, (E.trj * 3.6) / gt)],
  ].sort((a, b) => b[1] - a[1]);
  for (const f in E.flux) if ((E.flux[f] *= 0.965) < 0.05) delete E.flux[f];
  E.fm = fm;
  E.pop += (E.crV ?? 0.08) / AN;
  if (Math.floor(E.t) % 7 == 0) {
    E.sem.push({
      t: Math.floor(E.t),
      ar: Math.round(E.argent),
      fi,
      blo,
      occ: E.bats.reduce((s, b) => s + (SERV[b.k].g == "soin" ? b.occ : 0), 0),
      lits: E.bats.reduce((s, b) => s + (SERV[b.k].g == "soin" ? places(E, b) : 0), 0),
      ...E.conf,
      r: Math.round(resultat(E) - (A.exc || 0)),
    });
    if (E.sem.length > 520) E.sem.shift();
    const G = (E.lig = E.lig || []);
    G.push({ t: Math.floor(E.t), v: lignes(A) });
    if (G.length > 10) G.shift();
    E.ev.push(["semaine"]);
  }
  E.gel = E.argent < -1500;
  if (E.argent < -4500) E.fini = "tresor";
  if (Math.floor(E.t) % AN == 0) {
    E.passe.push({
      ...A,
      tarif: E.tarif || 1,
      pop: E.pop,
      fat: fm,
      res: resultat(E),
      argent: E.argent,
      conf: { ...E.conf },
    });
    for (const b of E.bats) {
      b.c0 = b.c;
      b.c = { rec: 0, vari: 0, n: 0, pers: 0, jl: 0 };
    }
    E.ev.push(["annee", annee(E) - 1]);
    E.an = compte();
  }
}
/* les huit lignes du résultat, sans les sommes exceptionnelles, et leur valeur en fin d'année au rythme des huit dernières semaines */
const LG = ["rec", "dot", "pers", "int", "med", "ch", "am", "fin"],
  lignes = (A) => LG.map((k) => A[k] - (k == "dot" ? A.exP || 0 : k == "ch" ? A.exM || 0 : 0));
export function finAnnee(E) {
  const G = E.lig,
    l = G?.at(-1);
  if (!l) return null;
  const an = Math.floor((l.t - 1) / AN),
    p = G.filter((g) => l.t - g.t <= 56 && g != l && Math.floor((g.t - 1) / AN) == an)[0],
    d = p ? l.t - p.t : l.t - an * AN,
    R = AN - (E.t % AN),
    o = {};
  LG.forEach((k, i) => (o[k] = E.an[k] + ((l.v[i] - (p ? p.v[i] : 0)) / Math.max(1, d)) * R));
  return o;
}
export const resultat = (E) => {
  const A = E.an;
  return A.rec + A.dot - A.pers - A.int - A.med - A.ch - A.fin - A.am;
};

/* ---------- comprendre : d'où vient le blocage, et la cause de la cause */
export function manque(E, b) {
  const D = SERV[b.k];
  if (!relie(E, b)) return "allee";
  if (b.som) return "sommeil";
  if (b.ok && (b.hs > E.t || b.clos > E.t)) return "arret";
  if (!b.ok || (b.ch && b.niv < 1)) return "bati";
  if (b.ars > E.t) return "ars";
  if (!D.lits) return b.s < besoin(b, "S") * 0.5 ? "dote" : null;
  if (dotees(b) < b.ouv) return "dote";
  if (b.ouv < baties(b)) return "ouvert";
  return null;
}
export const un = (n, b) => {
  const u = SERV[b.k].unite || "postes";
  return n < 2 && u != "box" ? u.replace(/x$|s$/, "") : u;
};
const vides = (b) => {
  const t = [
    ["S", "soignant"],
    ["M", "médecin"],
  ]
    .map(([q, m]) => [Math.max(0, cible(b, q) - b[q.toLowerCase()]), m])
    .filter((z) => z[0])
    .map(([n, m]) => `${n} ${m}${n > 1 ? "s" : ""}`)
    .join(" et ");
  return t ? `il manque ${t}` : "des agents sont en arrêt";
};
/* au-delà de ce taux moyen, un niveau de plus se remplit. Les urgences saturent plus tôt : leurs patients arrivent par vagues */
const SEUIL = (b) => (b.k == "urg" ? 0.68 : 0.84);
export function pourquoi(E, b, vu = []) {
  if (!b || vu.includes(b.id)) return [];
  vu.push(b.id);
  const L = [],
    pl = places(E, b),
    m = manque(E, b);
  const at = E.pats.filter((p) => p.et == "bloque" && p.b == b.id),
    n = b.file.length;
  if (m == "allee") return [{ b: b.id, t: "Aucune allée ne mène au pont.", a: "allee" }];
  if (m == "sommeil") return [{ b: b.id, t: "Ce service est en sommeil.", a: "reveil" }];
  if (m == "arret")
    return [
      {
        b: b.id,
        t:
          b.clos > E.t
            ? `Admissions suspendues encore ${Math.ceil(b.clos - E.t)} jours.`
            : `La moitié des places est arrêtée : ${b.hsT || "en panne"}, encore ${Math.ceil(b.hs - E.t)} jours.`,
        a: "pic",
      },
    ];
  if (m == "ars")
    return [{ b: b.id, t: `Autorisation de l'ARS attendue dans ${Math.ceil((b.ars - E.t) / 7)} semaines.` }];
  if ((pl && b.occ >= pl * 0.95) || n) {
    if (at.length >= Math.max(2, pl * 0.12)) {
      const c = {};
      at.forEach((p) => (c[p.cause] = (c[p.cause] || 0) + 1));
      const [id] = Object.entries(c).sort((a, b) => b[1] - a[1])[0],
        d = E.bats.find((z) => z.id == id);
      L.push({
        b: b.id,
        t: `${at.length} patients ont fini ici et attendent une place${d ? " " + SERV[d.k].de : ""}.`,
      });
      if (d) L.push(...pourquoi(E, d, vu));
      return L;
    }
    const av = E.pats.filter((p) => p.b == b.id && p.aval).length;
    if (av >= 2) {
      L.push({ b: b.id, t: `${av} patients guéris restent au lit, faute de place en réadaptation.`, a: "smr" });
      return L;
    }
    if (m == "dote") {
      L.push({ b: b.id, t: `${pl} ${un(pl, b)} sur ${baties(b)} : ${vides(b)}.`, a: "dote" });
      return L;
    }
    if (m == "ouvert")
      L.push({ b: b.id, t: `${baties(b) - b.ouv} ${SERV[b.k].unite} sont fermés par votre décision.`, a: "ouvrir" });
    else if (pl && b.occ >= pl * 0.95)
      L.push(
        (b.oc ?? 1) > SEUIL(b)
          ? {
              b: b.id,
              t:
                b.k == "urg"
                  ? `Les ${pl} box sont pleins. En moyenne, ${Math.round((b.oc ?? 1) * 100)} % servent : c'est déjà trop, car les patients arrivent par vagues. Il faut plus de box.`
                  : `Les ${pl} ${SERV[b.k].unite} sont pleins, et le sont presque toujours. La demande dépasse la capacité bâtie.`,
              a: "agrandir",
            }
          : {
              b: b.id,
              t: `Les ${pl} ${SERV[b.k].unite} sont pleins en ce moment. En moyenne, ${Math.round(b.oc * 100)} % servent : un niveau de plus resterait vide le reste de l'année.`,
              a: "pic",
            },
      );
  } else if (m == "dote") L.push({ b: b.id, t: `${pl} ${un(pl, b)} sur ${baties(b) || 1} : ${vides(b)}.`, a: "dote" });
  if (!L.length && vu.length == 1 && n)
    L.push(
      (b.oc ?? 0) > SEUIL(b)
        ? {
            b: b.id,
            t: `${n} ${n > 1 ? "personnes attendent" : "personne attend"}. ${b.k == "urg" ? "Les box se remplissent dès qu'ils se libèrent" : "Les places se remplissent dès qu'elles se libèrent"} : la capacité bâtie ne suffit plus.`,
            a: "agrandir",
          }
        : {
            b: b.id,
            t: `${n} ${n > 1 ? "personnes viennent" : "personne vient"} d'arriver. Une place se libère, l'attente reste courte.`,
            a: "pic",
          },
    );
  if (!L.length && vu.length > 1)
    L.push(
      (b.oc ?? 1) < 0.8 && !court[b.k]
        ? {
            b: b.id,
            t: `Un pic passager : en moyenne, ${Math.round(b.oc * 100)} % des ${SERV[b.k].unite} servent.`,
            a: "pic",
          }
        : {
            b: b.id,
            t: court[b.k]
              ? "Les salles s'enchaînent sans pause. Un niveau de plus, ou des trajets plus courts."
              : "Les dernières places viennent d'être prises.",
            a: "agrandir",
          },
    );
  return L;
}
/* ce que la caisse gagne ou perd par jour, au rythme des huit dernières semaines, hors emprunts et chantiers */
export function rythme(E) {
  const S = E.sem,
    l = S.at(-1);
  if (!l || E.t < 84) return 0;
  const p = [...S].reverse().find((s) => l.t - s.t >= 56),
    ex = E.passe.at(-1),
    an = (t) => Math.floor((t - 1) / AN);
  /* le relevé repart de zéro au 1er janvier : à cheval sur deux années, on ajoute la fin de la précédente */
  const ry = (l.r - p.r + (an(l.t) > an(p.t) && ex ? ex.res - (ex.exc || 0) : 0)) / Math.max(1, l.t - p.t);
  const am = E.bats.reduce((s, b) => s + (b.val || 3000) / 28, 0) / AN,
    cap = E.dette.reduce((s, x) => s + x.an - x.reste * 0.035, 0) / AN;
  return ry + am - cap;
}
/* les jours qui restent avant qu'un niveau de caisse soit atteint, à ce rythme */
export const avant = (E, niveau) => {
  const r = rythme(E),
    D = E.bats
      .filter((b) => b.du)
      .map((b) => b.du)
      .sort((x, y) => x.t - y.t);
  let a = E.argent,
    j = 0;
  if (a <= niveau) return 0;
  for (const d of [...D, null]) {
    const n = d ? Math.max(j, d.t - E.t) : 1 / 0;
    if (r < -0.5 && a + r * (n - j) <= niveau) return j + (a - niveau) / -r;
    if (!d) return 1 / 0;
    a += r * (n - j) - d.m;
    j = n;
    if (a <= niveau) return j;
  }
};
/* une prévision ne devient une alerte qu'après deux semaines de suite */
export function previsions(E) {
  const f = avant(E, -4500) < 300,
    v = E.argent > 0 && avant(E, 0) < 120;
  E.pf = f ? (E.pf ?? E.t) : null;
  E.pv = v ? (E.pv ?? E.t) : null;
  E.al = { f: f && E.t - E.pf >= 14, v: v && E.t - E.pv >= 14 };
}
/* la cause principale d'une file, sur deux semaines : relevée chaque jour, elle ne change que si une autre la dépasse nettement */
function releve(E, b) {
  const L = pourquoi(E, b),
    q = L.at(-1),
    H = (b.pq ??= {});
  for (const i in H) if ((H[i] *= 0.9) < 0.05 || !E.bats.some((z) => z.id == i)) delete H[i];
  if (q && q.a != "pic") H[q.b] = (H[q.b] || 0) + 1;
  const [m] = Object.entries(H).sort((x, y) => y[1] - x[1]);
  if (!m) {
    b.pqc = 0;
    b.pqL = null;
    return;
  }
  if (!H[b.pqc] || m[1] > H[b.pqc] * 1.4) b.pqc = +m[0];
  if (q && q.b == b.pqc) b.pqL = L;
}
const oublie = (E) =>
  E.bats.forEach((b) => {
    b.pq = b.pqL = null;
    b.pqc = 0;
  });
export function chaine(E, b) {
  const L = pourquoi(E, b);
  return !b.pqc || L.at(-1)?.b == b.pqc || !b.pqL || !b.pqL.every((z) => E.bats.some((q) => q.id == z.b)) ? L : b.pqL;
}
/* ce qui pèse sur les comptes et se corrige : lits fermés d'un service plein, équipes payées pour des places vides */
export function leviers(E) {
  const L = [];
  for (const b of E.bats) {
    const D = SERV[b.k];
    if (!b.ok || b.som || b.ars || D.g != "soin" || E.t < (b.dates || [0]).at(-1) + 90) continue;
    const oc = b.oc ?? 1,
      f = baties(b) - b.ouv;
    if (f > 0 && oc > 0.8)
      L.push([
        ((f * D.S) / D.lits) * SAL.S * 1.5,
        b,
        `${f} ${D.unite} fermés par votre décision, alors que le service est plein.`,
      ]);
    else if (oc < 0.55 && !["urg", "rea", "mat"].includes(b.k)) {
      const v = Math.round(places(E, b) * (0.85 - oc));
      if (v > 1)
        L.push([
          (v / baties(b)) * (D.S * SAL.S + D.M * SAL.M) * b.niv,
          b,
          `En moyenne, ${Math.round(oc * places(E, b))} ${D.unite} sur ${places(E, b)} servent. L'équipe est payée pour toutes.`,
        ]);
    }
  }
  return L.sort((a, b) => b[0] - a[0]).slice(0, 3);
}
/* les services qui coûtent plus qu'ils ne servent, et ce que leur mise en sommeil économiserait au plus */
export const peuUtiles = (E) =>
  E.bats
    .filter(
      (b) =>
        b.ok &&
        !b.ch &&
        !b.som &&
        SERV[b.k].lits &&
        !["urg", "rea", "mat"].includes(b.k) &&
        (b.oc ?? 1) < 0.45 &&
        E.t >= (b.dates || [0]).at(-1) + 45,
    )
    .map((b) => ({ b, oc: b.oc, v: economie(E, b) }))
    .sort((x, y) => y.v * (1 - y.oc) - x.v * (1 - x.oc))
    .slice(0, 4);
/* deux lectures d'un même service : la marge directe, puis le coût complet */
export function comptesDe(E, b) {
  const c = b.c,
    j = E.t % AN || 1,
    f = AN / j,
    A = E.an,
    rec = c.rec * f,
    dir = (c.vari + c.pers) * f + chB(b);
  const tr =
      E.bats.filter((z) => SERV[z.k].g != "soin").reduce((s, z) => s + z.c.pers * f + (z.ok ? chB(z) : 0), 0) +
      STRUCT(E) +
      (A.am + A.fin) * f -
      DOT(E),
    poids = { rec: (z) => z.c.rec, surf: (z) => SERV[z.k].t ** 2 * z.niv, eff: (z) => z.s + z.m }[E.cle || "rec"],
    RT = E.bats.reduce((s, z) => s + (SERV[z.k].g == "soin" && z.ok ? poids(z) : 0), 0) || 1;
  return { rec, dir, marge: rec - dir, complet: rec - dir - (tr * poids(b)) / RT };
}
/* sauvegarde : tout est du JSON, sauf les files et la carte */
/* trois soignants passent dans le service qui en manque le plus. Les deux équipes se fatiguent */
export function versQui(E, b) {
  const L = E.bats
    .filter((z) => z != b && z.ok && SERV[z.k].S && cible(z, "S") - z.s > 0)
    .sort((a, c) => cible(c, "S") - c.s - cible(a, "S") + a.s);
  return b.ok && b.s > 5 ? L[0] || null : null;
}
export function prete(E, b) {
  const z = versQui(E, b);
  if (!z) return null;
  const n = Math.min(3, cible(z, "S") - z.s);
  b.s -= n;
  z.s += n;
  b.fat += 6;
  z.fat += 4;
  return { z, n };
}
/* une dépense ou une recette hors du courant */
/* des travaux ou une machine : la caisse paie tout de suite, le résultat au fil de l'amortissement */
/* le relevé de la caisse : chaque mouvement hors du courant, avec sa cause. Un mouvement que personne ne vient de décider s'affiche aussi à l'écran */
let seul = 0;
export const tourne = (f) => {
  seul++;
  try {
    return f();
  } finally {
    seul--;
  }
};
export function marque(E, m, x) {
  const J = (E.jn ??= []),
    d = J.at(-1);
  if (!m) return;
  x = x || E.pol?.ctx || "Dépense exceptionnelle";
  if (m > 0 && x == "Dépense exceptionnelle") x = "Recette exceptionnelle";
  if (d && d.x == x && Math.abs(m) < 50 && E.t - d.t < 3) d.m += m;
  else J.push({ t: E.t, m, x });
  if (J.length > 40) J.shift();
  if (seul && m <= -100) E.ev.push(["sortie", m, x]);
}
export function mouv(E, m, x) {
  E.argent += m;
  marque(E, m, x);
}
/* du résultat à la caisse, depuis le 1er janvier. Tout se déduit des comptes : les parties d'avant le relevé s'expliquent aussi */
export function passage(E) {
  const an = annee(E),
    j = Math.max(0, Math.floor(E.t) % AN),
    A = E.an,
    ini = E.passe.length ? E.passe.at(-1).argent : 15000,
    q = 1 / AN;
  let cap = 0,
    emp = 0;
  for (const d of E.dette) {
    let r = d.reste,
      neuf = 0;
    for (let i = 0; i < j; i++) {
      const p = (r + d.an * q) / (1 + 0.035 * q);
      if (p > d.m + 0.01) {
        neuf = 1;
        break;
      }
      cap += p - r;
      r = p;
    } /* un emprunt d'avant le relevé n'a pas de date : revenu à son montant avant le 1er janvier, il est de cette année */
    if (d.t == null ? neuf : d.t >= (an - 1) * AN) emp += d.m;
  }
  const res = resultat(E);
  return { ini, res, am: A.am, emp, cap: -cap, inv: E.argent - ini - res - A.am - emp + cap, fin: E.argent };
}
/* les versements à venir, et la caisse à une date donnée, au rythme actuel */
export const dus = (E) =>
  E.bats
    .filter((b) => b.du)
    .map((b) => ({ t: b.du.t, m: b.du.m, b }))
    .sort((a, b) => a.t - b.t);
export const caisseLe = (E, t, plus = 0) =>
  E.t < 84
    ? null
    : E.argent +
      plus +
      rythme(E) * (t - E.t) -
      dus(E)
        .filter((d) => d.t <= t)
        .reduce((s, d) => s + d.m, 0);
const MO = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];
export const dateDe = (E, t) => {
  const d = Math.floor(t) % AN,
    m = Math.floor((d / AN) * 12),
    j = Math.min([31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m], 1 + Math.floor(d - (m * AN) / 12)),
    a = 1 + Math.floor(t / AN);
  return `${j == 1 ? "1er" : j} ${MO[m]}${a != annee(E) ? `, année ${a}` : ""}`;
};
/* un chantier à l'étude : le second versement, sa date, et la caisse ce jour-là. d : jours entre la signature et ce versement */
export function second(E, c, d) {
  const t = E.t + d;
  return { m: c - acompte(c), le: dateDe(E, t), ca: caisseLe(E, t, -c) };
}
/* les chantiers des parties commencées avant le relevé */
export function releve0(E) {
  if (E.jn) return;
  E.jn = [];
  for (const b of E.bats) {
    const D = SERV[b.k];
    if ((!b.ch && !b.dates?.length) || b.val == 1) continue;
    const n = b.ch ? b.ch.niv : b.niv,
      k = n > 1 ? 0.6 : 1,
      f = b.ch ? b.ch.f : b.dates.at(-1),
      c = coutTotal(b.k, n),
      d = f - D.j * k;
    if ((!b.ch && b.dates.at(-1) <= 0) || d < 0) continue;
    E.jn.push({ t: d, m: -acompte(c), x: `${D.nom} : début du chantier` });
    if (!b.du) E.jn.push({ t: d + (D.j * k) / 2, m: acompte(c) - c, x: `${D.nom} : second versement du chantier` });
  }
  for (const k of TR.liens(E))
    for (const l of Object.values(k.lots || {}))
      if (l.o == "m" && l.p) E.jn.push({ t: l.t, m: -l.p, x: "Terrain acheté" });
  E.jn = E.jn
    .filter((z) => z.t <= E.t && z.t > E.t - 364)
    .sort((a, b) => a.t - b.t)
    .slice(-20);
}
export function investit(E, b, m, x) {
  marque(E, -m, x || (b ? `${SERV[b.k].nom} : travaux ou matériel` : ""));
  E.argent -= m;
  if (b) b.val = (b.val || 3000) + m;
}
export function verse(E, m, cause) {
  mouv(E, m, cause);
  E.an.exc = (E.an.exc || 0) + m;
  const x = m < 0 ? "exM" : "exP";
  E.an[x] = (E.an[x] || 0) + Math.abs(m);
  if (m < 0) E.an.ch -= m;
  else E.an.dot += m;
}
export const range = (E) =>
  JSON.stringify({
    ...E,
    carte: null,
    net: null,
    ev: [],
    bats: E.bats.map((b) => ({ ...b, file: b.file.map((p) => p.id) })),
  });
/* la grille a grandi : les cases des parties d'avant changent de numéro. dx : le décalage du second hôpital sur la carte commune */
export function decale(E, dx) {
  const n = Math.round(Math.sqrt(E.g.length)),
    f = (c) => (c == null ? c : Math.floor(c / n) * N + (c % n) + dx),
    cles = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [f(+k), v])),
    g = new Array(N * N).fill(0);
  E.g.forEach((v, i) => {
    if (v) g[f(i)] = v;
  });
  E.g = g;
  if (E.vr) E.vr = cles(E.vr);
  E.ile.x0 += dx;
  E.ile.x1 += dx;
  for (const b of E.bats) {
    b.x += dx;
    if (b.dep) b.dep.x += dx;
  }
  for (const p of E.pats) {
    for (const k of ["c", "n", "but"]) if (p[k] != null) p[k] = f(p[k]);
    if (p.ss) p.ss = p.ss.map(f);
  }
  if (E.ss?.g) E.ss.g = cles(E.ss.g);
  for (const r of E.ss?.r || []) r.x += dx;
  const q = E.acc?.p2;
  if (q) {
    q.c = f(q.c);
    q.v = q.v?.map(f);
  }
  for (const p of E.ter?.L || []) p.x += dx;
  for (const p of (Array.isArray(E.par) ? E.par : E.par?.L) || []) if (p.x != null) p.x += dx;
  if (E.cede) {
    E.cede.g = E.cede.g.map(f);
    E.cede.b.x += dx;
  }
  E.carte = null;
  E.net = null;
  return E;
}
export function rouvre(s) {
  const E = JSON.parse(s);
  grille(E.tri ? N3 : 50);
  TR.relie(E);
  if (E.g.length != N * N) decale(E, 0);
  for (const b of E.bats) b.file = b.file.map((i) => E.pats.find((p) => p.id == i)).filter(Boolean);
  E.ev = [];
  for (const b of E.bats)
    if (SERV[b.k].lits && b.ouv > baties(b)) {
      b.ouv = baties(b);
      b.salles = null;
    }
  releve0(E);
  parvis(E);
  if (voieAmb(E, 1)?.length < 7) voieAmb(E);
  /* parties d'avant : l'incendie se jouait sur une carte */
  E.feu = null;
  for (const b of E.bats) if (b.hsT == "incendie") b.hsT = "en travaux";
  /* parties d'avant : les entrées n'étaient pas distinguées selon la façon d'arriver */
  for (const f in E.flux || {})
    if (f.startsWith("v>")) {
      const i = f.slice(2),
        v = E.flux[f];
      delete E.flux[f];
      if (E.bats.find((b) => b.id == i)?.k == "urg") {
        E.flux["vp>" + i] = v * 0.72;
        E.flux["va>" + i] = v * 0.28;
      } else E.flux["vg>" + i] = v;
    }
  RE.reprise(E);
  return E;
}
/* ---------- les étapes du mandat */
/* poser le premier mur suffit pour préparer la suite ; le crédit, lui, attend l'ouverture */
export const permis = (E) => {
  const S = new Set(["urg"]);
  let i = E.etape || 0;
  const la = (e) => e.ok.filter((k) => E.bats.some((b) => b.k == k)).length >= (e.n || e.ok.length);
  while (ETAPES[i] && la(ETAPES[i])) i++;
  ETAPES.slice(0, i + 1).forEach((e) => e.ouvre.forEach((k) => S.add(k)));
  return S;
};
export const permisLa = (E, k) => E.bats.some((b) => (b.k == k || (REPLI[k] && b.k == REPLI[k][0])) && actif(E, b));
/* un service compte dès qu'il a ouvert avec une équipe, et il compte pour de bon : une panne ou un départ ne défait pas l'étape */
const compteE = (E, k) =>
  !!E.acquis?.[k] ||
  (E.bats.some((b) => b.k == k && actif(E, b) && (SERV[k].lits ? dotees(b) > 0 : b.s > 0 || !SERV[k].S)) &&
    !!((E.acquis ??= {})[k] = 1));
/* ce qui reste à faire pour l'étape, service par service */
export function reste1(E, k) {
  if (compteE(E, k)) return "fait";
  const L = E.bats.filter((b) => b.k == k),
    b = L.find((b) => b.ok) || L[0];
  if (!b) return "à bâtir";
  if (!relie(E, b)) return "sans allée jusqu'au pont";
  if (!b.ok) return `en chantier, encore ${Math.max(1, Math.ceil((b.ch.f - E.t) / 7))} sem.`;
  if (b.ars > E.t) return `accord de l'ARS dans ${Math.ceil((b.ars - E.t) / 7)} sem.`;
  if (b.som) return "en sommeil";
  if (!b.ouv && SERV[k].lits) return "aucune place ouverte";
  return `il manque ${Math.max(0, cible(b, "S") - b.s) > 0 ? "des soignants" : "un médecin"}`;
}
/* la gériatrie (rang 2) et la réadaptation (rang 3) se bâtissent dans l'ordre que l'on veut : chacune verse son crédit à l'ouverture, une seule fois */
export function etape(E) {
  if (!E.ordG) {
    E.ordG = 1;
    /* avant le 26 décembre 2026, la réadaptation passait en premier */ if (E.etape == 3) {
      E.etape = 2;
      E.prisE = 3;
    }
  }
  const i = E.etape || 0,
    e = ETAPES[i];
  if (!e) return null;
  const la = (e) => e.ok.filter((k) => compteE(E, k)).length >= (e.n || e.ok.length);
  if (i == 2 && !E.prisE && !la(e) && la(ETAPES[3])) {
    E.prisE = 3;
    mouv(E, ETAPES[3].prime, "Crédit de l'ARS pour l'étape");
    return ETAPES[3];
  }
  if (!la(e)) return null;
  E.etape = i + 1;
  if (E.prisE == i) {
    E.prisE = 0;
    return null;
  }
  mouv(E, e.prime, "Crédit de l'ARS pour l'étape");
  return e;
}

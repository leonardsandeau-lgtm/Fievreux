/* Ce que partagent toutes les crises jouées sur les cases de l'île : la grille, les voisins, les chemins, les patients, les mots. Aucun dessin ici.
   Une grille est un rectangle { x0, z0, w, h, bt } ; bt vaut, pour chaque case, 0 si elle est libre, -1 hors de l'île, sinon le numéro du bâtiment. Une case est un rang : z * w + x. */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";

export const melange = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const xz = (j, i) => [j.x0 + (i % j.w), j.z0 + ((i / j.w) | 0)];
export const rang = (j, x, z) =>
  x < j.x0 || z < j.z0 || x >= j.x0 + j.w || z >= j.z0 + j.h ? -1 : (z - j.z0) * j.w + x - j.x0;
const VO = new Map();
export function voisins(j) {
  const k = j.w + "x" + j.h;
  if (!VO.has(k))
    VO.set(
      k,
      Array.from({ length: j.w * j.h }, (_, i) => {
        const x = i % j.w,
          z = (i / j.w) | 0,
          L = [];
        if (x) L.push(i - 1);
        if (x < j.w - 1) L.push(i + 1);
        if (z) L.push(i - j.w);
        if (z < j.h - 1) L.push(i + j.w);
        return L;
      }),
    );
  return VO.get(k);
}
export const ecart = (j, a, b) => Math.abs((a % j.w) - (b % j.w)) + Math.abs(((a / j.w) | 0) - ((b / j.w) | 0));
export const bat = (E, id) => E.bats.find((b) => b.id == id);
const malades = (E, b) => E.pats.reduce((n, p) => n + (p.b == b.id && p.et == "soin" && !p.mort ? 1 : 0), 0);
/* les services où il y a des patients ce jour-là */
export function services(E) {
  const pm = {};
  for (const b of E.bats)
    if (b.ok && !b.som && SERV[b.k].g == "soin") {
      const n = malades(E, b);
      if (n) pm[b.id] = n;
    }
  return pm;
}
export const somme = (o) => Object.values(o).reduce((a, b) => a + b, 0);
/* une équipe s'occupe, en un tour, d'environ un neuvième des patients */
export const parEquipe = (n) => Math.max(5, Math.round(n / 9 / 5) * 5);
/* n : des rangs de mer ajoutés au nord de l'île */
export function grille(E, n = 0) {
  const I = E.ile,
    j = { x0: I.x0, z0: I.z0 - n, w: I.x1 - I.x0 + 1, h: I.z1 - I.z0 + 1 + n, bt: [] };
  for (let i = 0; i < j.w * j.h; i++) {
    const g = M.caseA(E, ...xz(j, i)),
      B = g < 0 ? bat(E, -g) : null;
    j.bt[i] = g == null || g >= 5 ? -1 : B && B.k != "arb" ? B.id : 0;
  }
  return j;
}
/* la case libre la plus proche de la tête du pont */
export function entree(E, j) {
  const L = j.bt.map((b, i) => i).filter((i) => !j.bt[i] && ((i / j.w) | 0) == j.h - 1),
    A = L.filter((i) => M.caseA(E, ...xz(j, i)) === 1),
    K = A.length ? A : L;
  return K[K.length >> 1] ?? j.bt.indexOf(0);
}
/* les cases libres au contact d'un bâtiment */
export const abords = (j, id) => {
  const V = voisins(j),
    L = [];
  for (let i = 0; i < j.bt.length; i++) if (!j.bt[i] && V[i].some((k) => j.bt[k] == id)) L.push(i);
  return L;
};
/* la distance en cases depuis un ou plusieurs départs. passe(i) : peut-on marcher sur cette case ? */
export function marche(j, dep, passe) {
  const V = voisins(j),
    d = new Map(dep.map((i) => [i, 0])),
    f = [...dep];
  for (let q = 0; q < f.length; q++)
    for (const k of V[f[q]])
      if (!d.has(k) && passe(k)) {
        d.set(k, d.get(f[q]) + 1);
        f.push(k);
      }
  return d;
}
export const nomB = (E, id) => SERV[bat(E, id)?.k]?.nom || "Bâtiment";
export const liste = (L) => (L.length > 1 ? L.slice(0, -1).join(", ") + " et " + L.at(-1) : L[0] || "");
export const plur = (n, m) => `${n} ${m.replace(/%/g, n > 1 ? "s" : "")}${n > 1 && !m.includes("%") ? "s" : ""}`;
/* de 0, maîtrisée, à 3, débordée : la part des patients touchés */
export const note = (p) => (p <= 0.05 ? 0 : p <= 0.28 ? 1 : p <= 0.55 ? 2 : 3);
/* des patients vont plus mal : leur séjour s'allonge. Un sur six parmi ceux qui ont été touchés */
export function souffre(E, id, n) {
  let q = Math.ceil(n / 6);
  for (const p of E.pats)
    if (q && p.b == id && p.et == "soin" && !p.mort) {
      p.f = (p.f || 0) + 1.5;
      q--;
    }
}

/* ---------- la vigilance rouge : un seul choix extrême par crise, sans retour, dont le prix en patients est connu avant de valider. j.xt garde le service sacrifié et ce prix.
   Décision de Léonard, 02/01/2027 : « Crise extrême = choix extrêmes » */
export const offre = (j, L = []) => (j.it > 1 && !j.xt ? [...L, "extreme"] : L);
export const sacrifie = (j, b, n) => {
  j.xt = { b, n, t: j.t };
  j.per += n;
};
/* pour les joueurs automatiques : le meilleur choix, ou aucun. P : les règles de la crise, prix(w) : ce que coûte la suite, et c : le poids d'un patient dans ce prix */
export function ose(E, j, L, P, prix, c = 1) {
  if (j.it < 2 || j.xt) return;
  let m = [prix(j) - 1, null];
  for (const b of L) {
    const w = P.copie(j);
    if (!P.decide(E, w, "extreme", b)) continue;
    const v = prix(w) + w.xt.n * c;
    if (v < m[0]) m = [v, b];
  }
  if (m[1] != null) P.decide(E, j, "extreme", m[1]);
}
/* en rouge, une carte que l'on peut finir sans perte ne convient pas */
export const perte = (j) => (j.it > 1 && j.mi < 0.03 ? 0.5 : 0);
export const danger = (n) => `${plur(n, "patient")} en danger, et aucun retour possible.`;
/* les coins de ce qu'il faut montrer : les bâtiments, avec une case de marge, et les cases données en plus */
export function bati(j, plus = []) {
  const L = [];
  for (let i = 0; i < j.bt.length; i++)
    if (j.bt[i] > 0 || plus.includes(i)) {
      const [x, z] = xz(j, i);
      L.push([x - 1, z - 1], [x + 2, z - 1], [x - 1, z + 2], [x + 2, z + 2]);
    }
  return L.length ? L : null;
}

/* La circulation entre le pont et la ville : mêmes véhicules, mêmes files et mêmes feux d'un bout à l'autre.
   Abscisse zr : distance au front de mer, le long de l'avenue (0 au bout du pont, GI au centre du rond-point). Mesures en unités de la carte. Aucun effet sur les règles. */
import { relief, RUE, Z0, bout } from "./trame.js";
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  doux = (a, b, x) => {
    const t = lim((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  },
  mix = (a, b, t) => a + (b - a) * t;
export const GI = 63.5,
  RG = 3.85; /* le rond-point : son centre, et le rayon de la file */
const FS = -1.9,
  FN = 1.95; /* les deux files de l'avenue, de part et d'autre du terre-plein */
/* l'écart à l'axe de l'avenue : s vers la ville, n vers l'hôpital. ps, pn : les files du pont */
export const fileS = (zr, ps) => mix(ps, FS, doux(1, 8, zr)),
  fileN = (zr, pn) => mix(pn, FN, doux(7.6, 16, zr));
export const sol = (x, zr) => (zr < 1 ? -0.02 : relief(x, zr) - 0.035);
/* ---------- les feux. Un cycle par carrefour ; la rue du tramway passe d'abord */
const CY = 15,
  VA = 8.6,
  RT = 1.5;
let H = 0,
  prio = 0;
export const CARR = [14, 25.7, 36.5, 47.5]; /* la rue du quai, puis les trois rues */
export const tic = (d) => {
  H += d;
};
export const priorite = (v) => {
  prio = v ? 1 : 0;
};
const ph = (k) => (H + k * 5.3) % CY;
/* l'avenue peut-elle passer au carrefour k ? et la rue qui la croise ? */
export const avenue = (k) => (k ? ph(k) < VA : !prio);
export const rue = (k) => {
  const p = ph(k);
  return p > VA + RT && p < CY - RT;
};
/* jusqu'où peut aller un véhicule de l'avenue, de zr en zr2, si un feu est rouge. s : 1 vers la ville, -1 vers l'hôpital */
export function arret(zr, zr2, s) {
  for (let k = 0; k < CARR.length; k++) {
    if (avenue(k)) continue;
    const l = CARR[k] - s * (s > 0 ? 3.3 : 3.5);
    if ((l - zr) * s >= -0.01 && (zr2 - l) * s > 0) zr2 = l;
  }
  return zr2;
}
/* ---------- le tramway : une ligne, du terminus de l'île au terminus ouest. Une voie par sens, qui n'en font plus qu'une aux deux bouts */
export function ligne(ax, ps, pn, duo, s, zt) {
  const a = bout(duo, s)[0] + 1.9,
    zr = Z0 + RUE,
    cx = ax - 4.65,
    cz = zr - 2.86,
    m = (ps + pn) / 2,
    P = [];
  const p = (x, z) => P.push([x, z]);
  /* au terminus de l'île, les deux voies se rejoignent */ p(ax + m, zt);
  p(ax + m, zt + 4.6);
  p(ax + ps, zt + 7.2);
  p(ax + ps, cz);
  for (let i = 1; i < 9; i++) {
    const t = (i / 9) * 1.571;
    p(cx + (ax + ps - cx) * Math.cos(t), cz + 2.2 * Math.sin(t));
  }
  p(cx, zr - 0.66);
  p(a + 3.6, zr - 0.66);
  p(a + 1.4, zr);
  p(a - 1, zr);
  const k = P.length;
  p(a + 1.4, zr);
  p(a + 3.6, zr + 0.66);
  p(cx, zr + 0.66);
  for (let i = 8; i > 0; i--) {
    const t = (i / 9) * 1.571;
    p(cx + (ax + pn - cx) * Math.cos(t), cz + 3.52 * Math.sin(t));
  }
  p(ax + pn, cz);
  p(ax + pn, zt + 7.2);
  p(ax + m, zt + 4.6);
  p(ax + m, zt);
  return trace(P, k - 1);
}
/* un tracé : sa longueur, et le point à une distance donnée */
export function trace(P, demi) {
  const l = [0];
  for (let i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return {
    P,
    l,
    L: l.at(-1),
    D: l[demi],
    en(u) {
      u = lim(u, 0, l.at(-1));
      let i = 1;
      while (i < l.length - 1 && l[i] < u) i++;
      const t = (u - l[i - 1]) / (l[i] - l[i - 1] || 1),
        a = P[i - 1],
        b = P[i];
      return [mix(a[0], b[0], t), mix(a[1], b[1], t), Math.atan2(b[0] - a[0], b[1] - a[1])];
    },
  };
}
/* la partie en ville : de la fin du pont au terminus, et retour */
export const ville = (tr) => {
  const i = 3,
    j = tr.P.length - 4,
    u = tr.P.slice(i, j + 1),
    k = tr.P.findIndex((p, n) => Math.abs(tr.l[n] - tr.D) < 1e-6);
  return trace(u, k - i);
};
/* une rame : trois voitures qui suivent le rail une à une. Elle repart en sens inverse, sans demi-tour. q : 0 à 2, la tête */
export const ECART = 1.66,
  DEMI = ECART + 0.95;
export function rame(tr, u) {
  const al = u < tr.D,
    c = al ? lim(u, DEMI, tr.D - DEMI) : lim(u, tr.D + DEMI, tr.L - DEMI);
  return [-1, 0, 1].map((i) => tr.en(c + i * ECART));
}

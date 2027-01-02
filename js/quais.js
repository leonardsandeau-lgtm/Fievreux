/* Le dessin du second pont et du parc de stationnement (règles : acces.js). Repères : z1 est la rive, CO l'axe du premier pont */
import * as T from "./trois.js";
import { rep, R, J, V2, BL, FE, CI, OR, VI } from "./formes.js";
import { N } from "./donnees.js";
import { T as P } from "./moteur.js";
export const LARG2 = 1.62,
  VOIEA = 0.86;
/* le parc : sa façade est à CO−6.7, sa porte des voitures à z1+ZQ, celle des piétons à z1+ZP */
export const PK = { x: -12.1, l: 10.6, z: 20.6, p: 11.4, ZQ: 20.6, ZP: 15.6, par: 12 };
const roue = (q, x, y, z) => {
  for (const a of [-0.45, 0.45])
    for (const b of [-0.7, 0.7]) q.geo(new T.CylinderGeometry(0.24, 0.24, 0.16, 10), FE, x + b, y + 0.24, z + a, 1.57);
};
const COUL = [OR, CI, V2, BL, VI, R, "#8d8b85", J];
const garee = (q, x, y, z, c) => {
  q.bo(2.1, 0.42, 1, c, x, y + 0.2, z)
    .bo(1.1, 0.4, 0.86, "#6f8bb5", x, y + 0.6, z)
    .bo(1, 0.07, 0.8, c, x, y + 1, z);
  roue(q, x, y, z);
};
/* où passe le pont : son axe X, et le point de la rive où il touche l'île. pt(u,v) : u vers le large, v vers la droite de celui qui arrive */
export const axe = (E, p = E.acc.p2) => {
  const x = p.c % N,
    z = (p.c / N) | 0,
    e = p.e,
    ox = (e ? x + 1 : x + 0.5) * P,
    oz = (e ? z + 0.5 : z + 1) * P,
    X = e ? ox + 3.5 : ox;
  return { e, ox, oz, X, pt: (u, v) => (e ? [ox + u, oz - v] : [ox + v, oz + u]) };
};
export const viens = (A) => [...(A.e ? [[A.X + VOIEA, A.oz - VOIEA]] : []), A.pt(1.2, VOIEA)],
  repars = (A) => [A.pt(1.2, -VOIEA), ...(A.e ? [[A.X - VOIEA, A.oz + VOIEA]] : []), [A.X - VOIEA, 1e3]];
/* z1 : la rive sud. Le tablier descend tout droit jusqu'au bourg ; à l'est, il longe l'île */
export function pont(q, A, z1, p) {
  const x = A.X,
    G = "#8d8b85",
    L = LARG2,
    fin = z1 + 37,
    z0 = A.e ? A.oz - L : z1,
    l = fin - z0,
    n = Math.floor(l / 7);
  rep(n, (i) => q.bo(4, 1.4, 1.1, G, x, -1.66, z0 + 4 + i * 7));
  q.bo(3, 0.08, 13, "#77787c", x, -0.1, z1 + 42.6);
  if (!p.ok) {
    /* le chantier avance du bourg vers l'île */ const k = l * [0.3, 0.55, 0.8][p.et || 0],
      f = fin - k;
    q.bo(L * 2, 0.2, k, "#77787c", x, -0.24, fin - k / 2);
    for (const s of [-1, 1]) q.bo(0.14, 0.5, k, J, x + s * 1.6, -0.1, fin - k / 2);
    q.bo(3, 0.6, 0.3, R, x, -0.04, f)
      .bo(0.4, 0.62, 0.32, BL, x - 0.7, -0.04, f)
      .bo(0.4, 0.62, 0.32, BL, x + 0.7, -0.04, f);
    q.bo(3.4, 0.3, 3.4, "#b98a52", x, -1.35, f - 4)
      .bo(0.35, 6, 0.35, J, x + 0.9, -1, f - 4)
      .bo(5.4, 0.3, 0.3, J, x - 0.8, 5, f - 4)
      .bo(0.05, 2.6, 0.05, FE, x - 3, 2.4, f - 4)
      .bo(1.3, 0.2, 1, G, x - 3, 2.2, f - 4);
    return;
  }
  q.bo(L * 2, 0.2, l, "#5b7fa8", x, -0.24, z0 + l / 2);
  rep(Math.floor((l - 4) / 2.4), (i) => q.bo(0.09, 0.02, 1, BL, x, -0.035, z0 + 4 + i * 2.4));
  for (let z = z0 + 8; z < fin - 4; z += 12)
    for (const s of [-1, 1])
      q.bo(0.22, 0.02, 1, BL, x + s * VOIEA, -0.034, z).bo(0.66, 0.02, 0.26, BL, x + s * VOIEA, -0.034, z);
  const gc = (s, a) => {
      const d = fin - a;
      q.bo(0.16, 0.6, d, "#d2d1cc", x + s * 1.7, -0.26, a + d / 2);
      rep(Math.floor(d / 6.4), (i) =>
        q
          .cy(0.05, 2.1, FE, x + s * 1.7, 0.3, a + 2 + i * 6.4, 0.04, 6)
          .bo(0.46, 0.09, 0.24, FE, x + s * 1.5, 2.36, a + 2 + i * 6.4)
          .bl(0.12, "#fff1c4", x + s * 1.38, 2.3, a + 2 + i * 6.4, 8, 1),
      );
    },
    quai = p.u == "deux";
  if (A.e) {
    const w = x - L - A.ox;
    q.bo(w, 0.2, L * 2, "#5b7fa8", A.ox + w / 2, -0.24, A.oz);
    gc(1, A.oz - 1.7);
    gc(-1, A.oz + 1.7);
    const m = (z, a, b) => q.bo(b - a, 0.6, 0.16, "#d2d1cc", (a + b) / 2, -0.26, z);
    m(A.oz + 1.7, A.ox + 0.5, x - 1.62);
    if (!quai) m(A.oz - 1.7, A.ox + 0.5, x + 1.7);
    else m(A.oz - 1.7, A.ox + 8.3, Math.max(A.ox + 8.3, x + 1.7));
  } else {
    gc(-1, z0);
    gc(1, quai ? A.oz + 8.4 : z0);
  }
}
/* le quai des livraisons, au bout du pont : un camion, des caisses. x : vers la droite, z : vers le large */
export function quaiL(q) {
  q.bo(3.6, 0.3, 8.2, "#c9c7bf", 3.45, -0.26, 4.3)
    .bo(0.16, 0.6, 8.2, "#d2d1cc", 5.3, -0.26, 4.3)
    .bo(3.7, 0.6, 0.16, "#d2d1cc", 3.5, -0.26, 8.4);
  rep(2, (i) => q.bo(1, 1.4, 1, "#8d8b85", 4, -1.66, 2 + i * 5));
  q.bo(1.3, 1.35, 2.7, BL, 4.2, 0.35, 3.9)
    .bo(1.32, 0.3, 2.72, J, 4.2, 0.75, 3.9)
    .bo(1.2, 0.95, 1, J, 4.2, 0.35, 5.9)
    .bo(1.05, 0.4, 0.05, "#33506e", 4.2, 0.8, 6.42);
  for (const a of [-0.55, 0.55])
    for (const b of [-0.8, 2])
      q.geo(new T.CylinderGeometry(0.27, 0.27, 0.18, 12), FE, 4.2 + a, 0.27, 3.9 + b, 0, 0, 1.57);
  q.bo(0.6, 0.5, 0.6, "#c98d63", 2.6, 0.04, 1.6).bo(0.6, 0.4, 0.6, CI, 2.6, 0.04, 2.5);
}
/* n niveaux ; v véhicules garés, dessinés à raison d'un pour cinq places ; ch : un niveau en chantier */
export function parc(q, co, z1, n, v, ch) {
  const x = co + PK.x,
    z = z1 + PK.z,
    H = 1.75,
    G = "#c9c7bf";
  rep(3, (i) => rep(3, (j) => q.bo(0.9, 1.5, 0.9, "#8d8b85", x - 4 + i * 4, -1.7, z - 4.4 + j * 4.4)));
  for (let e = 0; e < Math.max(1, n); e++) {
    const y = e * H;
    q.bo(PK.l, 0.22, PK.p, e ? G : "#77787c", x, y - 0.22, z);
    if (!n) {
      /* le chantier : sa clôture, ses palettes, ses fers en attente */
      for (const s of [-1, 1]) {
        rep(8, (i) =>
          q.bo(
            PK.l / 8 - 0.12,
            0.62,
            0.08,
            i % 2 ? BL : "#c22d25",
            x + ((i - 3.5) * PK.l) / 8,
            y,
            z + s * (PK.p / 2 - 0.1),
          ),
        );
        rep(6, (i) =>
          q.bo(
            0.08,
            0.62,
            PK.p / 6 - 0.12,
            i % 2 ? "#c22d25" : BL,
            x + s * (PK.l / 2 - 0.1),
            y,
            z + ((i - 2.5) * PK.p) / 6,
          ),
        );
      }
      for (const a of [-1, 0, 1])
        for (const b of [-1, 1]) q.bo(0.3, 0.5 + 0.3 * (a + 1), 0.3, G, x + a * 4.2, y, z + b * 3.9);
      rep(4, (i) =>
        q
          .bo(1.5, 0.16, 1, "#b9763f", x - 2.2, y + i * 0.2, z + 0.4)
          .bo(1.1, 0.24, 0.8, "#b9603f", x + 2, y + i * 0.25, z - 1),
      );
      break;
    }
    for (const s of [-1, 1]) {
      q.bo(PK.l, 0.5, 0.14, "#5b7fa8", x, y + 0.02, z + (s * PK.p) / 2);
      if (s < 0 || e) q.bo(0.14, 0.5, PK.p, "#5b7fa8", x + (s * PK.l) / 2, y + 0.02, z);
    }
    rep(7, (i) => {
      for (const s of [-1, 1]) q.bo(2.4, 0.02, 0.07, BL, x + s * 3.7, y + 0.005, z - 4.6 + i * 1.42);
    });
    if (e < n - 1 || ch)
      for (const a of [-1, 0, 1]) for (const b of [-1, 1]) q.bo(0.22, H - 0.2, 0.22, BL, x + a * 4.9, y, z + b * 5.3);
    /* la rampe, au milieu */ if (e < n - 1)
      q.geo(new T.BoxGeometry(1.9, 0.12, 6.4), "#8d8b85", x, y + H / 2, z - 1, 0.27);
    rep(12, (i) => {
      if (e * 12 + i >= v) return;
      const k = (i * 5 + e * 3) % 12;
      garee(q, x + (k % 2 ? 1 : -1) * 3.7, y, z - 3.9 + (k >> 1) * 1.42, COUL[(k * 3 + e * 5) % 8]);
    });
  }
  if (ch) {
    const y = n * H;
    for (const a of [-1, 1]) for (const b of [-1, 1]) q.bo(0.16, 1.5, 0.16, J, x + a * 4.7, y, z + b * 5);
    q.bo(PK.l * 0.6, 0.16, PK.p, "#b98a52", x - 2, y + 1.4, z);
  }
  if (n) {
    /* le panneau, la passerelle des piétons, l'entrée des voitures */ q.bo(
      1.1,
      0.14,
      1.3,
      G,
      co - 6.25,
      -0.1,
      z1 + PK.ZP,
    )
      .bo(1.3, 0.24, 3.1, "#77787c", co - 6.2, -0.24, z1 + PK.ZQ)
      .bo(0.12, 2.7, 0.12, FE, co - 6.5, 0, z1 + PK.ZQ + 2.1)
      .bo(0.12, 1.2, 1.2, "#23479a", co - 6.5, 2.2, z1 + PK.ZQ + 2.1);
    for (const s of [1, -1]) {
      const X = co - 6.5 + s * 0.08,
        Z = z1 + PK.ZQ + 2.1;
      q.bo(0.03, 0.8, 0.15, BL, X, 2.4, Z + s * 0.2)
        .bo(0.03, 0.13, 0.42, BL, X, 3.07, Z)
        .bo(0.03, 0.13, 0.42, BL, X, 2.75, Z)
        .bo(0.03, 0.4, 0.13, BL, X, 2.78, Z - s * 0.2);
    }
    /* le trottoir devient passage devant la porte */ q.bo(2.42, 0.03, 2.9, "#77787c", co - 4.4, 0.04, z1 + PK.ZQ);
    rep(5, (i) => q.bo(2.2, 0.02, 0.32, BL, co - 4.4, 0.065, z1 + PK.ZQ - 1.16 + i * 0.58));
  }
}

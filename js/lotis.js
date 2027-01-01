/* Ce que les acheteurs bâtissent sur les terrains cédés. Dessin seulement : les règles sont dans terrains.js.
   L'acheteur, le contrat, la place et la taille de la ville changent la silhouette ; le numéro de la parcelle change les couleurs, le toit et les détails.
   Centre en 0, côté w. La caméra voit toujours les faces sud (+z) et est (+x) : c'est là que vont les détails. */
import * as T from "./trois.js";
import { R, B, J, V, V2, BL, FE, OR, CI, MA, RO, VI, PEAU, rep } from "./formes.js";
import { pignon } from "./decor.js";
import { ACH, cote, contrat, etages } from "./terrains.js";
const G = "#8d8b85",
  PI = "#e9e4d6",
  VER = "#5c7ea6",
  LUM = "#f5dc9a",
  BO = "#b98a5a",
  ZI = "#6f7f8c",
  TUI = "#b5532f";
const ha = (a, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + 9.7) * 43758.5453;
  return v - Math.floor(v);
};
/* en hiver, la neige tient sur les toits, les pelouses et les haies, comme dans le reste de la carte */
let NEI = 0;
const nei = (c, t = 0.75) => (NEI ? "#" + new T.Color(c).lerp(new T.Color("#f4f7fb"), t).getHexString() : c);
const fonce = (c) => "#" + new T.Color(c).multiplyScalar(0.72).getHexString();
const arbre = (q, x, z, s = 1, c = "#4fae88") => {
  c = nei(c, 0.85);
  return q
    .cy(0.09 * s, 0.9 * s, MA, x, 0, z, 0.07 * s, 6)
    .bl(0.52 * s, c, x - 0.12 * s, 1.15 * s, z, 8)
    .bl(0.42 * s, c, x + 0.25 * s, 1.35 * s, z + 0.1, 8)
    .bl(0.36 * s, c, x, 1.62 * s, z - 0.1, 7);
};
const pot = (q, x, y, z, c = "#4fae88") => q.cy(0.11, 0.18, TUI, x, y, z, 0.13, 7).bl(0.16, c, x, y + 0.28, z, 6);
const gens = (q, x, z, c, k = 0) =>
  q
    .cy(0.13, 0.42, c, x, 0.05, z, 0.1, 6)
    .bl(0.12, PEAU[k % 4], x, 0.58, z, 7)
    .bl(0.125, [FE, "#6b3f22", "#b5651d"][k % 3], x, 0.62, z - 0.02, 6);
const banc = (q, x, z) =>
  q
    .bo(0.9, 0.06, 0.32, BO, x, 0.28, z)
    .bo(0.9, 0.28, 0.05, BO, x, 0.34, z - 0.15)
    .bo(0.06, 0.26, 0.3, FE, x - 0.36, 0.04, z)
    .bo(0.06, 0.26, 0.3, FE, x + 0.36, 0.04, z);
const lampad = (q, x, z) => q.cy(0.04, 1.7, FE, x, 0, z, 0.03, 5).bl(0.13, "#fff1c4", x, 1.78, z, 7, 1);
const auto = (q, x, z, c) => {
  q.bo(0.72, 0.3, 1.5, c, x, 0.13, z)
    .bo(0.62, 0.26, 0.8, "#33506e", x, 0.42, z - 0.05)
    .bo(0.56, 0.04, 0.72, c, x, 0.67, z - 0.05);
  for (const s of [-0.34, 0.34])
    for (const e of [-0.45, 0.45])
      q.geo(new T.CylinderGeometry(0.15, 0.15, 0.1, 8), FE, x + s, 0.16, z + e, 0, 0, 1.571);
};
const velo = (q, x, z, c) => {
  for (const e of [-0.22, 0.22]) q.geo(new T.TorusGeometry(0.15, 0.02, 5, 10), FE, x, 0.2, z + e, 1.571);
  q.bo(0.04, 0.04, 0.4, c, x, 0.36, z)
    .bo(0.04, 0.18, 0.04, FE, x, 0.36, z + 0.16)
    .bo(0.12, 0.04, 0.16, FE, x, 0.5, z - 0.14);
};
/* une face : n travées par étage. f(u) place un objet le long de la façade, s dit laquelle : 0 le sud, 1 l'est */
const pose =
  (q, s, x, z, l, p) =>
  (w, h, d, c, u, y, o, lum = 0) =>
    s ? q.bo(d, h, w, c, x + l / 2 + o, y, z - u, 0, lum) : q.bo(w, h, d, c, x + u, y, z + p / 2 + o, 0, lum);
/* une fenêtre : l'encadrement, la vitre en retrait, le montant, l'appui, et parfois des volets, une plante, un store */
function fenetre(A, u, y, w, h, o, g) {
  const lu = g < 0.28;
  A(w + 0.14, h + 0.12, 0.05, o.cadre || PI, u, y - 0.06, 0.02);
  A(w, h, 0.05, lu ? LUM : o.v || VER, u, y, 0.035, lu ? 1 : 0);
  A(0.035, h, 0.03, o.cadre || PI, u, y, 0.065);
  if (h > 0.6) A(w, 0.035, 0.03, o.cadre || PI, u, y + h * 0.62, 0.065);
  A(w + 0.22, 0.06, 0.14, o.appui || PI, u, y - 0.11, 0.06);
  if (o.volet) for (const s of [-1, 1]) A(w * 0.36, h + 0.02, 0.05, o.volet, u + s * (w * 0.7 + 0.05), y, 0.05);
  if (o.store && g > 0.7) A(w + 0.06, h * 0.42, 0.05, o.store, u, y + h * 0.58, 0.07);
}
/* un balcon : la dalle, le garde-corps à barreaux, et ce que les gens y laissent */
function balcon(A, u, y, w, c, g) {
  A(w, 0.09, 0.52, PI, u, y - 0.13, 0.26);
  A(w, 0.05, 0.05, c, u, y + 0.3, 0.5);
  const n = Math.max(4, Math.round(w / 0.17));
  rep(n + 1, (i) => A(0.03, 0.32, 0.03, c, u - w / 2 + 0.02 + (i * (w - 0.04)) / n, y - 0.03, 0.5));
  for (const s of [-1, 1]) A(0.05, 0.05, 0.5, c, u + s * (w / 2 - 0.03), y + 0.3, 0.26);
  if (g < 0.2) {
    A(0.2, 0.16, 0.2, TUI, u - w * 0.3, y - 0.04, 0.32);
    A(0.28, 0.26, 0.28, "#4fae88", u - w * 0.3, y + 0.12, 0.32);
  } else if (g < 0.34)
    rep(4, (i) => A(0.14, 0.24 + (i % 2) * 0.08, 0.03, [BL, R, CI, J][i], u - w * 0.32 + i * 0.19, y + 0.05, 0.54));
  else if (g < 0.44) A(0.34, 0.05, 0.3, OR, u + w * 0.2, y + 0.1, 0.3);
}
/* un volume habité. o : mur, etage (hauteur), pas, rez (0 porte, 1 boutiques, 2 verrière), bal (couleur), volet, base, angle */
export function bati(q, x, z, l, p, e, o = {}) {
  const h = o.h || 0.98,
    mur = o.mur || BL,
    H = e * h + 0.12,
    id = o.id || 1;
  q.bo(l, H, p, mur, x, 0, z).bo(l + 0.1, 0.22, p + 0.1, o.base || G, x, 0, z);
  if (o.angle)
    for (const [a, b] of [
      [1, 1],
      [-1, 1],
      [1, -1],
    ])
      rep(Math.floor(H / 0.28), (i) =>
        q.bo(
          i % 2 ? 0.3 : 0.2,
          0.2,
          i % 2 ? 0.2 : 0.3,
          o.angle,
          x + a * (l / 2 - 0.08),
          0.22 + i * 0.28,
          z + b * (p / 2 - 0.08),
        ),
      );
  for (const s of [0, 1]) {
    const L = s ? p : l,
      A = pose(q, s, x, z, l, p),
      n = Math.max(1, Math.round((L - 0.2) / (o.pas || 0.92))),
      d = (L - 0.24) / n,
      w = Math.min(0.58, d * (o.volet ? 0.42 : 0.6));
    rep(e, (k) => {
      const y = k * h + 0.42;
      if (k) A(L + 0.06, 0.07, 0.08, o.bande || PI, 0, k * h + 0.08, 0.03);
      rep(n, (i) => {
        const u = -L / 2 + 0.12 + (i + 0.5) * d,
          g = ha(id * 7 + i * 3 + k * 11, s * 5 + l);
        if (!k && o.rez == 1) {
          A(d - 0.12, 0.68, 0.05, g < 0.4 ? LUM : "#33506e", u, 0.14, 0.02, g < 0.4 ? 1 : 0);
          A(0.05, 0.68, 0.04, FE, u, 0.14, 0.05);
          const c = [R, V, J, B, OR, "#8e2f5c"][(i + id + s * 2) % 6];
          s
            ? q.geo(new T.BoxGeometry(0.55, 0.05, d - 0.1), c, x + l / 2 + 0.26, 0.93, z - u, 0, 0, -0.4)
            : q.geo(new T.BoxGeometry(d - 0.1, 0.05, 0.55), c, x + u, 0.93, z + p / 2 + 0.26, 0, 0.4);
          A(d - 0.14, 0.16, 0.06, c, u, 1, 0.03);
          return;
        }
        if (!k && !s && i == n >> 1 && !o.sansPorte) {
          A(0.62, 0.82, 0.07, o.cadre || PI, u, 0.06, 0.03);
          A(0.46, 0.74, 0.05, o.porte || "#7a3b1e", u, 0.08, 0.07);
          A(0.12, 0.3, 0.03, LUM, u, 0.42, 0.1, 1);
          A(0.9, 0.07, 0.5, o.auvent || FE, u, 0.92, 0.24);
          A(0.8, 0.1, 0.4, PI, u, 0, 0.24);
          return;
        }
        fenetre(A, u, y, w, o.f || 0.52, o, g);
        if (k && o.bal && (o.baies ? i % o.baies == (k + s) % o.baies : 1))
          balcon(A, u, y - 0.02, d - 0.12, o.bal, ha(id + i * 5 + k * 3, s));
      });
    });
  }
  return H;
}
/* les toits. Une dalle nue n'arrive jamais : au moins un acrotère, un accès, et de quoi l'occuper */
const plat = (q, x, y, z, l, p, k, c = PI) => {
  q.bo(l + 0.14, 0.1, p + 0.14, c, x, y, z).bo(l - 0.1, 0.04, p - 0.1, nei("#b9b5a9", 0.8), x, y + 0.1, z);
  for (const s of [-1, 1])
    q.bo(l + 0.14, 0.24, 0.1, c, x, y + 0.1, z + s * (p / 2 + 0.02)).bo(
      0.1,
      0.24,
      p + 0.14,
      c,
      x + s * (l / 2 + 0.02),
      y + 0.1,
      z,
    );
  const Y = y + 0.14;
  q.bo(l * 0.24, 0.62, p * 0.28, PI, x - l * 0.28, Y, z - p * 0.24)
    .bo(l * 0.28, 0.07, p * 0.32, G, x - l * 0.28, Y + 0.62, z - p * 0.24)
    .bo(0.05, 0.42, 0.2, "#7a3b1e", x - l * 0.16 + 0.01, Y, z - p * 0.24);
  if (k == 0) {
    for (const [a, b, w, d] of [
      [0.18, -0.22, 0.4, 0.3],
      [0.05, 0.24, 0.62, 0.24],
    ]) {
      q.bo(l * w, 0.16, p * d, BO, x + l * a, Y, z + p * b).bo(
        l * w - 0.1,
        0.05,
        p * d - 0.1,
        "#6cae5b",
        x + l * a,
        Y + 0.15,
        z + p * b,
      );
      rep(Math.round((l * w) / 0.32), (i) =>
        q.bl(
          0.13,
          ["#4fae88", R, J, "#2f8a63"][i % 4],
          x + l * a - (l * w) / 2 + 0.2 + i * 0.32,
          Y + 0.28,
          z + p * b,
          6,
        ),
      );
    }
  } else if (k == 1) {
    rep(Math.max(2, Math.round(l / 1.3)), (i) => {
      const a = x - l * 0.02 + (i - 0.5) * 0.98;
      if (a > x + l / 2 - 0.4) return;
      for (const b of [0.02, 0.3])
        q.geo(new T.BoxGeometry(0.86, 0.05, p * 0.22), "#1f3f74", a, Y + 0.24, z + p * b, 0, 0.42).geo(
          new T.BoxGeometry(0.9, 0.03, p * 0.24),
          BL,
          a,
          Y + 0.21,
          z + p * b,
          0,
          0.42,
        );
    });
  } else {
    q.bo(0.6, 0.36, 0.6, "#d9d7cd", x + l * 0.2, Y, z - p * 0.2)
      .cy(0.2, 0.05, FE, x + l * 0.2, Y + 0.36, z - p * 0.2, 0.2, 10)
      .bo(0.5, 0.3, 0.42, "#d9d7cd", x + l * 0.2, Y, z + p * 0.2)
      .cy(0.03, 1.2, FE, x - l * 0.28, Y + 0.65, z - p * 0.24, 0.02, 4)
      .bo(0.5, 0.03, 0.03, FE, x - l * 0.28, Y + 1.6, z - p * 0.24);
    if (!NEI)
      q.cy(0.62, 0.04, J, x - l * 0.12, Y + 0.95, z + p * 0.22, 0.05, 9).cy(
        0.03,
        0.95,
        FE,
        x - l * 0.12,
        Y,
        z + p * 0.22,
        0.03,
        4,
      );
    if (!NEI) for (const s of [-1, 1]) q.bo(0.3, 0.2, 0.6, CI, x - l * 0.12 + s * 0.55, Y, z + p * 0.22);
  }
  return Y;
};
/* deux pentes, le faîte le long de x ; rangs de tuiles, lucarnes, cheminée */
const pentes = (q, x, y, z, l, p, h, c, o = {}) => {
  c = nei(c, 0.72);
  q.geo(pignon(p + 0.34, h, l + 0.16), c, x, y, z, 1.571)
    .bo(l + 0.24, 0.1, 0.14, c, x, y + h - 0.05, z)
    .bo(l + 0.2, 0.09, 0.09, PI, x, y - 0.02, z + p / 2 + 0.16);
  const a = Math.atan2(h, p / 2 + 0.17),
    L = Math.hypot(h, p / 2 + 0.17);
  rep(Math.floor(L / 0.26), (i) => {
    const t = ((i + 0.6) * 0.26) / L;
    q.geo(
      new T.BoxGeometry(l + 0.18, 0.03, 0.05),
      o.rang || fonce(c),
      x,
      y + h * (1 - t) + 0.035,
      z + (p / 2 + 0.17) * t,
      0,
      a,
    );
  });
  if (o.lucarne)
    rep(o.lucarne, (i) => {
      const u = x - l / 2 + ((i + 0.5) * l) / o.lucarne;
      q.bo(0.42, 0.46, 0.5, PI, u, y + h * 0.28, z + p * 0.24)
        .bo(0.28, 0.3, 0.04, VER, u, y + h * 0.28 + 0.09, z + p * 0.24 + 0.26)
        .geo(pignon(0.56, 0.24, 0.56), c, u, y + h * 0.28 + 0.46, z + p * 0.24);
    });
  q.bo(0.28, 0.7, 0.28, "#c98d63", x + l * 0.3, y + h * 0.45, z - p * 0.12)
    .bo(0.36, 0.08, 0.36, G, x + l * 0.3, y + h * 0.45 + 0.7, z - p * 0.12)
    .cy(0.07, 0.14, TUI, x + l * 0.3, y + h * 0.45 + 0.78, z - p * 0.12, 0.06, 6);
};
const linge = (q, x, z, l, n = 5) => {
  for (const s of [-1, 1]) q.cy(0.035, 0.95, FE, x + (s * l) / 2, 0, z, 0.035, 5);
  q.bo(l, 0.02, 0.02, FE, x, 0.9, z);
  rep(n, (i) =>
    q.bo(
      (l / n) * 0.7,
      0.34 + (i % 2) * 0.1,
      0.03,
      [BL, R, J, CI, RO][i % 5],
      x - l / 2 + ((i + 0.5) * l) / n,
      0.52 - (i % 2) * 0.1,
      z,
    ),
  );
};
const jeux = (q, x, z) =>
  q
    .bo(1.9, 0.04, 1.4, "#e6cf9b", x, 0.05, z)
    .bo(0.42, 0.8, 0.42, OR, x - 0.55, 0.05, z - 0.2)
    .geo(pignon(0.56, 0.3, 0.56), R, x - 0.55, 0.85, z - 0.2)
    .geo(new T.BoxGeometry(0.3, 0.05, 1.1), J, x - 0.55, 0.42, z + 0.45, 0, 0.55)
    .bo(0.05, 0.85, 0.05, BL, x + 0.2, 0.05, z)
    .bo(0.05, 0.85, 0.05, BL, x + 0.85, 0.05, z)
    .bo(0.72, 0.05, 0.05, BL, x + 0.52, 0.88, z)
    .bo(0.22, 0.05, 0.16, B, x + 0.52, 0.35, z)
    .bo(0.02, 0.5, 0.02, FE, x + 0.44, 0.38, z)
    .bo(0.02, 0.5, 0.02, FE, x + 0.6, 0.38, z);
const haie = (q, x, z, l, d) => {
  const n = Math.max(1, Math.round((d || l) / 0.5));
  rep(n, (i) =>
    q.bl(
      0.27,
      nei(i % 3 ? "#5aa35c" : "#4b9152", 0.8),
      d ? x : x - l / 2 + ((i + 0.5) * l) / n,
      0.2,
      d ? z - d / 2 + ((i + 0.5) * d) / n : z,
      6,
    ),
  );
};

/* le chantier : une dalle, des poteaux, un étage en cours, une cabane, une palissade, une petite grue */
function chantier(q, w, D, e, c) {
  const l = D * 0.58,
    p = D * 0.5;
  q.bo(D, 0.06, D, "#b59268", 0, 0, 0).bo(l + 0.3, 0.14, p + 0.3, G, -0.2, 0.04, -D * 0.12);
  const n = Math.min(2, e);
  rep(n, (k) => {
    const y = 0.18 + k * 1;
    for (const a of [-1, 0, 1])
      for (const b of [-1, 1])
        q.bo(0.16, 0.9, 0.16, "#c9c7bf", -0.2 + a * (l / 2 - 0.15), y, -D * 0.12 + b * (p / 2 - 0.15));
    if (k < n - 1 || n < 2) q.bo(l, 0.12, p, "#d2d0c8", -0.2, y + 0.9, -D * 0.12);
  });
  for (const a of [-1, 0, 1])
    for (const b of [-1, 1])
      rep(3, (i) =>
        q.cy(
          0.02,
          0.4,
          "#8a4b2a",
          -0.2 + a * (l / 2 - 0.15) - 0.05 + i * 0.05,
          0.18 + n * 1 - 0.12,
          -D * 0.12 + b * (p / 2 - 0.15),
          0.02,
          4,
        ),
      );
  /* l'échafaudage au sud */ rep(5, (i) =>
    q.cy(0.03, n + 0.7, J, -0.2 - l / 2 + (i * l) / 4, 0.05, -D * 0.12 + p / 2 + 0.42, 0.03, 5),
  );
  rep(n, (k) =>
    q
      .bo(l + 0.1, 0.05, 0.4, BO, -0.2, 0.9 + k, -D * 0.12 + p / 2 + 0.28)
      .bo(l + 0.1, 0.04, 0.04, J, -0.2, 1.25 + k, -D * 0.12 + p / 2 + 0.45),
  );
  const gx = D * 0.36,
    gz = -D * 0.34,
    H = n + 3;
  q.bo(0.7, 0.2, 0.7, G, gx, 0.04, gz);
  rep(Math.round(H / 0.45), (i) => {
    q.bo(0.06, 0.45, 0.06, J, gx - 0.14, 0.2 + i * 0.45, gz - 0.14)
      .bo(0.06, 0.45, 0.06, J, gx + 0.14, 0.2 + i * 0.45, gz + 0.14)
      .bo(0.06, 0.45, 0.06, J, gx + 0.14, 0.2 + i * 0.45, gz - 0.14)
      .bo(0.06, 0.45, 0.06, J, gx - 0.14, 0.2 + i * 0.45, gz + 0.14)
      .bo(0.34, 0.04, 0.34, J, gx, 0.62 + i * 0.45, gz);
  });
  q.bo(0.4, 0.4, 0.4, R, gx, H + 0.2, gz)
    .bo(D * 0.72, 0.14, 0.16, J, gx - D * 0.22, H + 0.6, gz)
    .bo(0.4, 0.34, 0.3, G, gx + D * 0.12, H + 0.4, gz)
    .bo(0.02, 1.5, 0.02, FE, gx - D * 0.4, H - 0.9, gz)
    .bo(0.5, 0.2, 0.3, "#c98d63", gx - D * 0.4, H - 1.1, gz);
  q.bo(1.4, 0.75, 0.75, B, D * 0.26, 0.05, D * 0.3)
    .bo(1.46, 0.07, 0.81, BL, D * 0.26, 0.8, D * 0.3)
    .bo(0.34, 0.32, 0.04, VER, D * 0.34, 0.32, D * 0.3 + 0.39)
    .bo(0.3, 0.6, 0.04, BL, D * 0.16, 0.06, D * 0.3 + 0.39);
  rep(4, (i) => q.bo(0.7, 0.09, 0.45, "#c98d63", -D * 0.28, 0.06 + i * 0.09, D * 0.3, i * 0.06));
  rep(3, (i) => q.cy(0.1, 0.9, "#b9b7af", -D * 0.05 + i * 0.22, 0.12, D * 0.32, 0.1, 8));
  gens(q, -D * 0.12, D * 0.24, OR, 1);
  q.bl(0.14, J, -D * 0.12, 0.68, D * 0.24, 7);
  gens(q, D * 0.05, D * 0.22, OR, 2);
  q.bl(0.14, BL, D * 0.05, 0.68, D * 0.22, 7);
  const m = Math.round(D / 0.7);
  rep(m, (i) => {
    const u = -D / 2 + ((i + 0.5) * D) / m;
    if (Math.abs(u) > 0.7) q.bo(D / m - 0.05, 0.62, 0.06, i % 2 ? c : BL, u, 0.03, D / 2);
    q.bo(0.06, 0.62, D / m - 0.05, i % 2 ? BL : c, D / 2, 0.03, u);
  });
}

export function dessine(q, p, w, hiver = 0) {
  NEI = hiver;
  const h = w / 2 - 0.25,
    c = ACH[p.a].c,
    n = cote(p),
    ct = contrat(p),
    g = p.g ?? 1,
    e = etages(p.a, n, ct, g),
    v = (p.id * 3 + p.x + p.z) % 4,
    id = p.id * 13 + p.x * 3 + p.z,
    D = w - 0.9,
    tt = (id + v) % 3;
  if (!p.ok || !p.b) {
    for (const [x, z] of [
      [-h, -h],
      [h, -h],
      [-h, h],
      [h, h],
      [0, -h],
      [-h, 0],
    ])
      q.bo(0.12, 0.6, 0.12, BL, x, 0, z);
    if (!p.ok) {
      for (const s of [-h, h]) q.bo(w - 0.5, 0.06, 0.06, c, 0, 0.45, s).bo(0.06, 0.06, w - 0.5, c, s, 0.45, 0);
      q.bo(0.12, 1.9, 0.12, G, -0.8, 0, h - 0.8)
        .bo(0.12, 1.9, 0.12, G, 0.8, 0, h - 0.8)
        .bo(2.3, 1.1, 0.1, c, 0, 1.2, h - 0.8)
        .bo(1.7, 0.16, 0.04, BL, 0, 1.85, h - 0.73)
        .bo(1.2, 0.16, 0.04, BL, 0, 1.5, h - 0.73);
      /* le géomètre mesure */ q.cy(0.03, 0.9, FE, -h * 0.5, 0, 0, 0.03, 4).bo(0.2, 0.16, 0.24, J, -h * 0.5, 0.9, 0);
      rep(3, (i) =>
        q.geo(
          new T.BoxGeometry(0.03, 0.95, 0.03),
          BO,
          -h * 0.5 + Math.cos(i * 2.1) * 0.16,
          0.45,
          Math.sin(i * 2.1) * 0.16,
          0,
          Math.sin(i * 2.1) * 0.3,
          -Math.cos(i * 2.1) * 0.3,
        ),
      );
      gens(q, -h * 0.5, -0.45, OR, v);
      gens(q, h * 0.5, 0.4, c, v + 1);
      q.bo(0.05, 1.3, 0.05, R, h * 0.5 + 0.25, 0, 0.4);
      rep(6, (i) => q.bl(0.12, "#6cae5b", -h * 0.8 + ha(id, i) * h * 1.6, 0.05, -h * 0.8 + ha(i, id) * h * 1.4, 5));
    } else chantier(q, w, D, e, c);
    return;
  }
  const vert = ct != "libre" || g < 1;
  q.bo(D + 0.5, 0.05, D + 0.5, nei(vert ? "#8ec76f" : "#d9d2c1", vert ? 0.9 : 0.5), 0, 0, 0);
  q.bo(1, 0.03, D * 0.4, "#e2cf9f", 0, 0.05, D * 0.3);
  /* la clôture basse des terrains, ouverte devant l'entrée */ for (const s of [-1, 1])
    q.bo(D * 0.5 - 0.6, 0.3, 0.08, PI, s * (D * 0.25 + 0.55), 0.02, h);
  q.bo(0.08, 0.3, 2 * h, PI, h, 0.02, 0)
    .bo(0.08, 0.3, 2 * h, PI, -h, 0.02, 0)
    .bo(2 * h, 0.3, 0.08, PI, 0, 0.02, -h);
  if (ct == "charte") {
    for (const s of [-1, 1]) haie(q, s * (D * 0.25 + 0.45), h - 0.32, D * 0.5 - 0.7);
    haie(q, h - 0.32, 0, 0, D * 0.7);
    rep(6, (i) => q.bl(0.13, [R, J, RO, BL][i % 4], (i < 3 ? -1 : 1) * (0.8 + (i % 3) * 0.32), 0.12, h - 0.75, 5));
    banc(q, D * 0.3, h - 1);
  }
  if (ct != "libre" || tt) arbre(q, -h + 0.6, h - 0.7, 1.05, v % 2 ? "#4fae88" : "#5aa35c");
  if (p.a == "prom") {
    const mur = ["#efece3", "#f1d9b5", "#e2ab93", "#d9e3e4"][v],
      bal = ["#262624", c, "#3f6d5a", "#6b3f22"][v];
    if (ct == "bail") {
      /* la résidence en bois : bardage, coursive, escalier, panneaux */ const l = D * 0.8,
        P0 = D * 0.4,
        z0 = -D * 0.14,
        y = bati(q, 0, z0, l, P0, e, {
          mur: "#c9955f",
          cadre: "#f3e6cf",
          base: "#8d8b85",
          bande: "#8a5a34",
          porte: V,
          id,
          pas: 1.05,
        });
      for (const s of [0, 1]) {
        const A = pose(q, s, 0, z0, l, P0),
          L = s ? P0 : l;
        rep(Math.floor(L / 0.21), (i) => A(0.025, y - 0.25, 0.02, "#a87443", -L / 2 + 0.1 + i * 0.21, 0.23, 0.005));
      }
      rep(e - 1, (k) => {
        const Y = (k + 1) * 0.98;
        q.bo(l + 0.1, 0.08, 0.7, BO, 0, Y, z0 + P0 / 2 + 0.38).bo(
          l + 0.1,
          0.05,
          0.05,
          "#8a5a34",
          0,
          Y + 0.42,
          z0 + P0 / 2 + 0.7,
        );
        rep(Math.round(l / 0.32), (i) =>
          q.bo(0.03, 0.4, 0.03, "#8a5a34", -l / 2 + 0.1 + i * 0.32, Y + 0.04, z0 + P0 / 2 + 0.7),
        );
      });
      rep(4, (i) =>
        q.bo(
          0.1,
          Math.max(1, e - 1) * 0.98 + (e > 1 ? 0.45 : 0.9),
          0.1,
          "#8a5a34",
          -l / 2 + 0.05 + (i * (l - 0.1)) / 3,
          0,
          z0 + P0 / 2 + 0.72,
        ),
      );
      if (e > 1)
        rep(8 * (e - 1), (i) =>
          q.bo(0.6, 0.05, 0.2, BO, l / 2 - 0.05 + 0.45, ((i + 1) * 0.98) / 8, z0 + P0 / 2 + 0.6 - (i % 8) * 0.22),
        );
      pentes(q, 0, y, z0, l, P0, 0.75, "#5d6b62", {});
      rep(3, (i) =>
        q.geo(
          new T.BoxGeometry(l * 0.2, 0.05, P0 * 0.36),
          "#1f3f74",
          -l * 0.28 + i * l * 0.28,
          y + 0.47,
          z0 + P0 * 0.24,
          0,
          0.62,
        ),
      );
      q.cy(0.24, 0.6, "#4b9152", -l / 2 - 0.28, 0, z0 + P0 / 2 + 0.1, 0.24, 10);
      linge(q, -D * 0.22, D * 0.28, 1.6);
      velo(q, D * 0.3, D * 0.3, R);
      velo(q, D * 0.38, D * 0.3, B);
    } else if (g < 1) {
      /* les villas mitoyennes : chacune sa couleur, son porche, son jardin */ const k = n - 1,
        l = (D * 0.94) / k;
      rep(k, (i) => {
        const x = -D * 0.47 + (i + 0.5) * l,
          m = [mur, BL, "#eec6b4", "#f0d88f"][(i + v) % 4],
          y = bati(q, x, -D * 0.14, l - 0.06, D * 0.44, e, {
            mur: m,
            volet: [V, B, R, "#7f5ca8"][(i + v) % 4],
            porte: [B, R, V, J][(i + v) % 4],
            auvent: TUI,
            id: id + i,
            pas: 0.85,
            angle: 0,
          });
        pentes(q, x, y, -D * 0.14, l - 0.06, D * 0.44, 0.95, [TUI, ZI, "#a2452a"][(i + v) % 3], { lucarne: 1 });
        haie(q, x + l / 2, D * 0.26, 0, D * 0.26);
        pot(q, x - 0.55, 0.05, D * 0.1);
        if (i % 2)
          q.cy(0.6, 0.05, [R, J, CI][i % 3], x + 0.3, 1, D * 0.27, 0.04, 9)
            .cy(0.03, 1, FE, x + 0.3, 0, D * 0.27, 0.03, 4)
            .cy(0.24, 0.32, BL, x + 0.3, 0.05, D * 0.27, 0.24, 8);
        else linge(q, x + 0.1, D * 0.28, 1.1, 4);
      });
    } else if (e > 6) {
      /* la tour : un socle de boutiques, des balcons sur deux faces, un jardin tout en haut */ const l = D * 0.5;
      const y0 = bati(q, 0, -D * 0.1, D * 0.9, D * 0.6, 1, { mur: PI, rez: 1, id, h: 1.15 });
      plat(q, 0, y0, -D * 0.1, D * 0.9, D * 0.6, 2);
      const m = new Proxy(q, {
          get: (t, k) =>
            k == "bo"
              ? (w, h1, d, cc, x, y, z, ...r) => (t.bo(w, h1, d, cc, x, y + y0, z, ...r), m)
              : typeof t[k] == "function"
                ? t[k].bind(t)
                : t[k],
        }),
        y = bati(m, -D * 0.14, -D * 0.12, l, l, e - 1, {
          mur: v % 2 ? "#33475f" : "#f3f0e8",
          cadre: v % 2 ? "#c9d2da" : PI,
          bande: v % 2 ? "#4a6380" : PI,
          v: "#6fa8cf",
          bal,
          baies: v % 2 ? 0 : 2,
          id,
          pas: 1.05,
          base: v % 2 ? "#26374c" : G,
        });
      const Y = plat(q, -D * 0.14, y + y0, -D * 0.12, l, l, 0);
      q.bo(0.05, 1.6, 0.05, FE, -D * 0.3, Y + 0.6, -D * 0.26).bl(0.07, R, -D * 0.3, Y + 2.25, -D * 0.26, 6, 1);
      const y2 = y0;
      q.bo(D * 0.24, 0.08, D * 0.3, "#4fa7cf", D * 0.3, y2 + 0.16, D * 0.02).bo(
        D * 0.28,
        0.1,
        D * 0.34,
        PI,
        D * 0.3,
        y2 + 0.1,
        D * 0.02,
      );
      for (const s of [-0.12, 0.12]) q.bo(0.3, 0.14, 0.7, BL, D * 0.3 + D * s, y2 + 0.2, D * 0.02 - 0.1);
    } else {
      /* l'immeuble : deux corps décalés, des boutiques au rez-de-chaussée, une terrasse */ const o = {
          mur,
          bal,
          id,
          cadre: PI,
          rez: ct == "libre" ? 1 : 0,
          pas: 1,
          angle: v % 2 ? PI : 0,
          porte: B,
        },
        y = bati(q, -D * 0.2, -D * 0.16, D * 0.46, D * 0.46, e, o),
        e2 = Math.max(1, e - 1),
        y2 = bati(q, D * 0.24, -D * 0.1, D * 0.4, D * 0.44, e2, {
          ...o,
          mur: v % 2 ? "#e9d3bd" : "#f6f1e4",
          id: id + 5,
          baies: 2,
          angle: 0,
          volet: bal,
        });
      if (v % 2) pentes(q, -D * 0.2, y, -D * 0.16, D * 0.46, D * 0.46, 0.95, ZI, { lucarne: 2 });
      else plat(q, -D * 0.2, y, -D * 0.16, D * 0.46, D * 0.46, tt);
      plat(q, D * 0.24, y2, -D * 0.1, D * 0.4, D * 0.44, ct == "charte" ? 0 : 2);
    }
    if (ct == "libre" && n > 3) {
      q.bo(D * 0.48, 0.06, D * 0.24, PI, D * 0.2, 0.04, D * 0.33).bo(
        D * 0.42,
        0.05,
        D * 0.18,
        "#4fa7cf",
        D * 0.2,
        0.07,
        D * 0.33,
      );
      rep(3, (i) => q.bo(D * 0.36, 0.01, 0.03, "#9ad4ea", D * 0.2, 0.12, D * 0.28 + i * 0.35));
      rep(3, (i) => q.bo(0.3, 0.16, 0.7, [BL, J, CI][i], -D * 0.08 - i * 0.45, 0.06, D * 0.33));
      gens(q, D * 0.02, D * 0.24, RO, 1);
    }
    auto(q, h - 0.75, -h + 1.1, [R, B, J, V][v]);
    if (n > 3) auto(q, h - 0.75, -h + 2.9, BL);
    gens(q, -0.3, D * 0.42, c, v);
    gens(q, 0.35, D * 0.38, V2, v + 1);
  } else if (p.a == "ville") {
    const K = ["#f0b91e", "#c8553d", "#3f7f9f", "#4f9a7c", "#d98c4a", "#a86bb0"];
    if (ct == "bail") {
      /* des modules empilés : tôle nervurée, cadre d'acier, escalier et coursive */ const l = (D * 0.94) / n,
        P0 = D * 0.4,
        z0 = -D * 0.14;
      rep(e, (j) =>
        rep(n, (i) => {
          const x = -D * 0.47 + (i + 0.5) * l,
            y = 0.12 + j * 1.02,
            m = K[(i + j * 2 + v) % 6];
          q.bo(l - 0.1, 0.92, P0, m, x, y, z0);
          for (const s of [-1, 1])
            q.bo(0.08, 1, 0.08, PI, x + s * (l / 2 - 0.05), y - 0.03, z0 + P0 / 2).bo(
              l - 0.04,
              0.07,
              0.08,
              PI,
              x,
              y + (s > 0 ? 0.92 : -0.04),
              z0 + P0 / 2,
            );
          if (i == n - 1) {
            rep(Math.floor(P0 / 0.24), (k) =>
              q.bo(0.04, 0.84, 0.07, fonce(m), x + l / 2 - 0.04, y + 0.04, z0 - P0 / 2 + 0.16 + k * 0.24),
            );
            const F1 = pose(q, 1, x, z0, l - 0.1, P0);
            fenetre(F1, 0, y + 0.3, 0.6, 0.4, {}, ha(j, id));
          }
          const A = pose(q, 0, x, z0, l - 0.1, P0);
          A(0.36, 0.72, 0.04, PI, -l * 0.24, y + 0.02, 0.02);
          A(0.28, 0.66, 0.04, m == "#c8553d" ? B : R, -l * 0.24, y + 0.03, 0.05);
          const g = ha(id + i, j);
          fenetre(A, l * 0.16, y + 0.3, l * 0.3, 0.4, {}, g);
        }),
      );
      rep(e - 1, (k) => {
        const Y = 0.1 + (k + 1) * 1.02;
        q.bo(D * 0.96, 0.07, 0.7, G, 0, Y - 0.04, z0 + P0 / 2 + 0.4).bo(
          D * 0.96,
          0.05,
          0.05,
          FE,
          0,
          Y + 0.42,
          z0 + P0 / 2 + 0.72,
        );
        rep(Math.round(D / 0.4), (i) => q.bo(0.03, 0.42, 0.03, FE, -D * 0.48 + i * 0.4, Y, z0 + P0 / 2 + 0.72));
        rep(9, (i) => q.bo(0.24, 0.05, 0.6, G, D * 0.48 - 0.2 - i * 0.24, Y - (i + 1) * 0.11, z0 + P0 / 2 + 1.1));
      });
      q.bo(D * 0.98, 0.1, P0 + 0.3, PI, 0, 0.12 + e * 1.02, z0);
      rep(n, (i) =>
        q.geo(
          new T.BoxGeometry(l * 0.7, 0.05, P0 * 0.44),
          "#1f3f74",
          -D * 0.47 + (i + 0.5) * l,
          0.42 + e * 1.02,
          z0,
          0,
          0.4,
        ),
      );
      pot(q, -D * 0.3, 0.05, D * 0.12);
      pot(q, -D * 0.22, 0.05, D * 0.12, R);
      linge(q, D * 0.2, D * 0.32, 1.7);
      velo(q, -D * 0.36, D * 0.32, B);
      velo(q, -D * 0.28, D * 0.32, J);
    } else if (g < 1) {
      /* des maisons colorées autour d'une allée */ const L = [
        [-0.3, -0.28],
        [0.04, -0.28],
        [0.37, -0.28],
        [-0.27, 0.16],
        [0.3, 0.16],
      ].slice(0, Math.min(5, n + 1));
      L.forEach(([x, z], i) => {
        const l = D * 0.25,
          m = K[(i + v) % 6],
          y = bati(q, x * D, z * D, l, D * 0.24, e, {
            mur: m,
            cadre: BL,
            volet: BL,
            porte: K[(i + v + 3) % 6],
            id: id + i,
            pas: 0.8,
            auvent: BL,
          });
        pentes(q, x * D, y, z * D, l, D * 0.24, 0.72, i % 2 ? ZI : TUI, {});
        haie(q, x * D, z * D + D * 0.12 + 0.75, l * 0.8);
        pot(q, x * D - l * 0.4, 0.05, z * D + D * 0.12 + 0.3);
      });
      linge(q, 0, D * 0.12, 1.2, 4);
      gens(q, 0.3, D * 0.3, B, v);
      gens(q, -0.2, D * 0.34, J, v + 1);
    } else {
      /* des logements autour d'une cour : coursives, aire de jeux, abri à vélos */ const t = D * 0.24,
        B0 = [
          [0, -(D - t) / 2 + 0.1, D * 0.96, t],
          [-(D - t) / 2 + 0.08, t * 0.36, t, D * 0.52],
          [(D - t) / 2 - 0.08, t * 0.36, t, D * 0.52],
        ];
      B0.forEach(([x, z, l, d], i) => {
        const E1 = Math.max(1, e - (i == 2 ? 1 : 0)),
          y = bati(q, x, z, l, d, E1, {
            mur: i ? K[(v + i) % 6] : "#f6f1e4",
            cadre: BL,
            bal: i == 2 ? 0 : FE,
            baies: 2,
            id: id + i * 7,
            porte: K[(v + 3) % 6],
            auvent: K[(v + i + 2) % 6],
            pas: 0.95,
            volet: i == 2 ? BL : 0,
          });
        if (i == 1 && v % 2) pentes(q, x, y, z, l, d, 0.6, K[(v + 4) % 6], {});
        else plat(q, x, y, z, l, d, i ? 0 : 1);
      });
      q.bo(D * 0.46, 0.03, D * 0.5, nei("#8ec76f", 0.9), 0, 0.05, D * 0.08);
      jeux(q, -0.1, D * 0.1);
      arbre(q, D * 0.17, -D * 0.02, 0.8);
      arbre(q, -D * 0.17, D * 0.27, 0.9);
      linge(q, D * 0.02, D * 0.28, 1.5);
      gens(q, 0.5, D * 0.2, R, 1);
      gens(q, -0.7, D * 0.24, B, 2);
      gens(q, -0.25, D * 0.2, J, 0);
      q.bo(1.5, 0.06, 0.8, V2, D * 0.36, 0.95, D * 0.39)
        .bo(0.06, 0.95, 0.06, FE, D * 0.36 - 0.68, 0, D * 0.39)
        .bo(0.06, 0.95, 0.06, FE, D * 0.36 + 0.68, 0, D * 0.39);
      rep(3, (i) => velo(q, D * 0.36 - 0.45 + i * 0.45, D * 0.39, [R, B, J][i]));
    }
  } else {
    const mur = ["#e9e4d6", "#efe6d2", "#dfe7ea", "#e9d3bd"][v],
      o = { mur, cadre: BL, id, porte: "#33506e", auvent: c, store: "#c9c5ba" };
    if (ct == "bail") {
      /* le pavillon léger : panneaux sur plots, rampe, auvent */ const y = bati(
        q,
        0,
        -D * 0.12,
        D * 0.78,
        D * 0.44,
        e,
        { ...o, mur: "#efdcb4", base: "#c98d63", pas: 1.1 },
      );
      for (const s of [0, 1]) {
        const L = s ? D * 0.44 : D * 0.78,
          A = pose(q, s, 0, -D * 0.12, D * 0.78, D * 0.44);
        rep(Math.floor(L / 1.1) + 1, (i) =>
          A(0.06, y - 0.25, 0.05, "#c9b083", -L / 2 + 0.08 + (i * (L - 0.16)) / Math.floor(L / 1.1), 0.24, 0.02),
        );
      }
      plat(q, 0, y, -D * 0.12, D * 0.78, D * 0.44, 1, c);
    } else if (g < 2) {
      const y = bati(q, -D * 0.04, -D * 0.14, D * 0.84, D * 0.5, e, { ...o, angle: v % 2 ? PI : 0 });
      if (v % 2) pentes(q, -D * 0.04, y, -D * 0.14, D * 0.84, D * 0.5, 0.95, ZI, { lucarne: e > 1 ? 3 : 0 });
      else {
        plat(q, -D * 0.04, y, -D * 0.14, D * 0.84, D * 0.5, tt);
      }
    } else {
      /* le centre : un hall vitré entre deux ailes */ const y = bati(q, -D * 0.22, -D * 0.14, D * 0.44, D * 0.5, e, {
          ...o,
          v: "#6fa8cf",
        }),
        y2 = bati(q, D * 0.3, -D * 0.18, D * 0.32, D * 0.42, e + 1, { ...o, mur: "#c9d2d6", v: "#6fa8cf", id: id + 3 });
      plat(q, -D * 0.22, y, -D * 0.14, D * 0.44, D * 0.5, 1);
      plat(q, D * 0.3, y2, -D * 0.18, D * 0.32, D * 0.42, 2);
      const H = e * 0.98 - 0.1,
        X = D * 0.07;
      q.bo(D * 0.18, H, D * 0.56, "#8fc0dd", X, 0.05, -D * 0.12);
      rep(4, (i) => q.bo(0.05, H, 0.05, BL, X - D * 0.09 + i * D * 0.06, 0.05, D * 0.16 + 0.02));
      rep(e + 1, (i) => q.bo(D * 0.18, 0.05, 0.05, BL, X, 0.05 + (i * H) / e, D * 0.16 + 0.03));
      q.bo(D * 0.24, 0.1, 1, c, X, 1.05, D * 0.2);
      for (const s of [-1, 1]) q.cy(0.05, 1, FE, X + s * D * 0.1, 0.05, D * 0.2 + 0.4, 0.05, 6);
    }
    /* la croix, le parvis, la rampe, les places, ceux qui attendent */
    q.bo(0.12, 2.4, 0.12, G, h - 0.7, 0, h - 0.7)
      .bo(1.5, 0.9, 0.14, c, h - 0.8, 1.7, h - 0.7)
      .bo(0.5, 0.14, 0.04, BL, h - 0.8, 2.08, h - 0.61)
      .bo(0.14, 0.5, 0.04, BL, h - 0.8, 1.9, h - 0.61);
    q.geo(new T.BoxGeometry(1.6, 0.06, 0.7), PI, -1.3, 0.12, D * 0.2, 0, 0, 0.1).bo(
      1.6,
      0.04,
      0.04,
      CI,
      -1.3,
      0.6,
      D * 0.2 + 0.35,
    );
    rep(3, (i) => q.bo(0.04, 0.5, 0.04, CI, -2 + i * 0.7, 0.1, D * 0.2 + 0.35));
    const np = n > 3 ? 3 : 2;
    q.bo(np * 1.05 + 0.1, 0.03, 1.9, "#77787e", -h + 0.9 + (np - 1) * 0.525, 0.05, h - 1.15);
    rep(np + 1, (i) => q.bo(0.05, 0.01, 1.7, BL, -h + 0.38 + i * 1.05, 0.085, h - 1.15));
    rep(np - (v % 2), (i) => auto(q, -h + 0.9 + i * 1.05, h - 1.15, [B, BL, R][i]));
    gens(q, 0.5, D * 0.26, B, v);
    gens(q, 0.95, D * 0.3, RO, v + 1);
    lampad(q, h - 0.4, D * 0.1);
    if (n > 3) banc(q, D * 0.22, D * 0.27);
  }
}

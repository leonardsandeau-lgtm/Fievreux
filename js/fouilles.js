/* Le détail du niveau -1 : revêtement des galeries, sols, éclairage, signalisation, terrassement, et ce qui vit dans chaque local. Dessin seulement.
   Tout est tiré d'un nombre calculé d'après la case : le même sous-sol se redessine toujours pareil. */
import * as T from "./trois.js";
import { rep, R, B, J, V, V2, BL, FE, OR, CI, MA, PEAU, CHE } from "./formes.js";
import { T as P } from "./moteur.js";
const col = new T.Color(),
  c2 = new T.Color(),
  mele = (a, b, k) => "#" + col.set(a).lerp(c2.set(b), k).getHexString();
export const h = (a, b) => {
  const v = Math.sin(a * 91.7 + b * 47.3) * 4375.85;
  return v - Math.floor(v);
};
const COTES = [
  [0, -1, 1],
  [-1, 0, 1],
  [0, 1, 0],
  [1, 0, 0],
];
/* la plinthe et le marquage suivent l'usage : commune, propre, sale */
const USAGE = { 1: ["#7f8b94", "#a9a69b"], 2: ["#3f86b5", BL], 3: ["#8a5f14", "#5b4210"], 4: ["#3f86b5", BL] };
/* une galerie, case par case. n : son usage ; ouv(dx, dz) : la case voisine est-elle creusée ? */
export function galerie(q, x, z, X, Z, H, n, ouv) {
  const [pl, ma] = USAGE[n] || USAGE[1],
    le = (dx, dz, l, y, e, t, c, d = 0, lum = 0) =>
      dz
        ? q.bo(l, e, t, c, X, y, Z + dz * (P / 2 - t / 2 - d), 0, lum)
        : q.bo(t, e, l, c, X + dx * (P / 2 - t / 2 - d), y, Z, 0, lum);
  for (const [dx, dz, fond] of COTES) {
    if (ouv(dx, dz)) continue;
    le(dx, dz, P, 0, H, 0.07, "#dcd8cc");
    le(dx, dz, P + 0.02, H, 0.06, 0.16, "#f4f0e5");
    le(dx, dz, P, 0, 0.11, 0.09, pl);
    if (!fond) continue;
    /* trois canalisations sous le plafond, leurs colliers, une réglette allumée une case sur deux */
    [
      [R, 0.56],
      [CI, 0.475],
      [J, 0.39],
    ].forEach(([c, y]) => {
      const g = new T.CylinderGeometry(0.036, 0.036, P, 6);
      dz ? q.geo(g, c, X, y, Z - P / 2 + 0.12, 0, 0, 1.571) : q.geo(g, c, X - P / 2 + 0.12, y, Z, 0, 1.571);
    });
    le(dx, dz, 0.07, 0.35, 0.26, 0.1, "#8f8b80", 0.06);
    if ((x + z) % 2 == 0) {
      le(dx, dz, 1.1, 0.25, 0.06, 0.05, "#fffbe6", 0.07, 1);
    }
    const t = h(x * 3 + dx, z * 5 + dz);
    if (t < 0.09)
      /* un extincteur et sa pancarte */
      q.cy(0.075, 0.26, R, X + (dz ? 0.7 : dx * 0.88), 0.08, Z + (dz ? dz * 0.88 : 0.7), 0.075, 9).cy(
        0.03,
        0.07,
        FE,
        X + (dz ? 0.7 : dx * 0.88),
        0.34,
        Z + (dz ? dz * 0.88 : 0.7),
        0.03,
        6,
      );
    else if (t < 0.15) {
      /* une sortie de secours */
      dz
        ? q.bo(0.56, 0.24, 0.04, V, X - 0.3, 0.3, Z - P / 2 + 0.2)
        : q.bo(0.04, 0.24, 0.56, V, X - P / 2 + 0.2, 0.3, Z - 0.3);
      dz
        ? q.bo(0.3, 0.06, 0.05, BL, X - 0.3, 0.39, Z - P / 2 + 0.21)
        : q.bo(0.05, 0.06, 0.3, BL, X - P / 2 + 0.21, 0.39, Z - 0.3);
    } else if (t < 0.22) chariot(q, X + (dz ? -0.5 : dx * 0.68), Z + (dz ? dz * 0.68 : -0.5), dz ? 0 : 1.571, n);
  }
  /* au sol : la ligne de circulation, et un regard d'évacuation de loin en loin */
  const ho = ouv(1, 0) || ouv(-1, 0),
    ve = ouv(0, 1) || ouv(0, -1);
  if (n != 4) {
    if (ho && ve) q.bo(0.34, 0.008, 0.34, ma, X, 0.002, Z, 0.785);
    else
      rep(2, (i) =>
        q.bo(
          ho ? 0.5 : 0.07,
          0.008,
          ho ? 0.07 : 0.5,
          ma,
          X + (ho ? i * 1.1 - 0.55 : 0),
          0.002,
          Z + (ho ? 0 : i * 1.1 - 0.55),
        ),
      );
    if (h(z, x) < 0.1) {
      q.cy(0.2, 0.012, "#77746b", X + 0.45, 0.001, Z + 0.45, 0.2, 12);
      rep(3, (i) => q.bo(0.26, 0.006, 0.03, FE, X + 0.45, 0.013, Z + 0.37 + i * 0.08));
    }
  }
}
/* un chariot rangé contre le mur : linge propre, ou sacs et cartons */
function chariot(q, x, z, r, n) {
  const c = Math.cos(r),
    s = Math.sin(r),
    b = (w, e, d, k, u, y, v) => q.bo(w, e, d, k, x + u * c + v * s, y, z - u * s + v * c, r);
  b(0.72, 0.05, 0.4, "#9c9b95", 0, 0.12, 0);
  for (const u of [-0.3, 0.3]) for (const v of [-0.15, 0.15]) b(0.06, 0.12, 0.06, FE, u, 0, v);
  if (n == 3) {
    b(0.66, 0.42, 0.36, "#4f5a52", 0, 0.17, 0);
    b(0.7, 0.05, 0.4, J, 0, 0.59, 0);
  } else {
    rep(3, (i) => b(0.2, 0.14, 0.32, [BL, CI, "#dfeaf3"][i], -0.22 + i * 0.22, 0.17, 0));
    rep(2, (i) => b(0.28, 0.12, 0.3, [V2, BL][i], -0.14 + i * 0.3, 0.31, 0));
    b(0.04, 0.6, 0.38, "#9c9b95", 0.35, 0.15, 0);
  }
}
/* sous un bâtiment : sa dalle de béton, ses têtes de pieux. bord(dx, dz) : la limite de l'emprise */
export function dalle(q, x, z, X, Z, e, c, bord) {
  q.bo(0.62, 0.05, 0.62, "#b3ad9f", X, e, Z).cy(0.17, 0.05, "#8f897b", X, e + 0.05, Z, 0.17, 10);
  rep(4, (i) =>
    q.cy(0.016, 0.13, "#7a3f20", X + (i % 2 ? 0.07 : -0.07), e + 0.08, Z + (i > 1 ? 0.07 : -0.07), 0.016, 5),
  );
  for (const [dx, dz] of COTES)
    if (bord(dx, dz))
      dz
        ? q.bo(P, 0.07, 0.14, c, X, e, Z + dz * (P / 2 - 0.07))
        : q.bo(0.14, 0.07, P, c, X + dx * (P / 2 - 0.07), e, Z);
    else
      dz
        ? q.bo(0.12, 0.03, P / 2, "#bdb6a6", X, e, Z + (dz * P) / 4)
        : q.bo(P / 2, 0.03, 0.12, "#bdb6a6", X + (dx * P) / 4, e, Z);
}
/* la terre : cailloux, racines, mottes, et parfois une trouvaille */
export function terrain(q, x, z, X, Z, e) {
  const a = h(z, x),
    u = (h(x, 1) - 0.5) * 1.3,
    v = (h(z, 2) - 0.5) * 1.3;
  if (a < 0.3)
    rep(1 + (((a * 30) % 3) | 0), (i) => {
      const r = 0.09 + h(x + i, z) * 0.15;
      q.geo(
        new T.SphereGeometry(r, 6, 4).scale(1.25, 0.7, 1),
        ["#c9b294", "#8d7860", "#b5a58c"][(x + z + i) % 3],
        X + u + i * 0.24,
        e + 0.02,
        Z + v - i * 0.17,
        h(i, x) * 3,
      );
    });
  else if (a < 0.42)
    rep(3, (i) =>
      q.geo(
        new T.CylinderGeometry(0.022, 0.04, 0.75, 5),
        "#6f5238",
        X + u * 0.5 + i * 0.16,
        e + 0.03,
        Z + v * 0.5 + i * 0.12,
        i * 0.7 + a * 9,
        1.45,
      ),
    );
  else if (a < 0.6) q.bo(1.1, 0.02, 0.7, a < 0.5 ? "#8f6f53" : "#b08f6f", X + u * 0.3, e, Z + v * 0.3, a * 7);
  const t = h(x * 7 + 3, z * 11 + 5);
  if (t < 0.006) {
    /* une ammonite */
    q.to(0.34, 0.1, "#d8c7a4", X, e + 0.06, Z, 0, 1.571)
      .to(0.17, 0.08, "#c7b48d", X, e + 0.08, Z, 0, 1.571)
      .bl(0.07, "#d8c7a4", X, e + 0.1, Z, 7);
  } else if (t < 0.012) {
    /* une amphore */
    q.geo(new T.SphereGeometry(0.27, 10, 8).scale(1.5, 0.8, 1), "#c0683a", X, e + 0.1, Z, 0.6)
      .geo(new T.CylinderGeometry(0.1, 0.07, 0.3, 9), "#c0683a", X + 0.38, e + 0.1, Z - 0.26, 0.6, 0, 1.571)
      .to(0.11, 0.03, "#a5552c", X + 0.3, e + 0.16, Z - 0.05, 0.6, 1.2);
  } else if (t < 0.017) {
    /* une ancre, du temps où l'île était un port */
    q.bo(1, 0.07, 0.09, "#4b4f55", X, e, Z, 0.5)
      .to(0.34, 0.05, "#4b4f55", X - 0.36, e + 0.05, Z + 0.2, 0.5 + 1.571, 1.571, 3.14)
      .bo(0.08, 0.07, 0.5, "#4b4f55", X + 0.34, e, Z - 0.18, 0.5)
      .to(0.1, 0.03, "#4b4f55", X + 0.52, e + 0.05, Z - 0.28, 0, 1.571);
  }
}
/* la coupe du terrain, sur les deux flancs que l'on voit */
export function coupe(q, x, z, X, Z, dx, dz, haut) {
  const l = (y, e, c, t = 0.05) =>
    dz ? q.bo(P, e, t, c, X, y, Z + P / 2 + t / 2) : q.bo(t, e, P, c, X + P / 2 + t / 2, y, Z);
  l(haut - 0.1, 0.1, "#6d8f4a", 0.07);
  l(haut - 0.24, 0.14, "#5d4634");
  l(0.02, haut - 0.26, "#9c7453");
  l(-0.24, 0.26, "#b98f63");
  l(-0.6, 0.36, "#8a8273");
  rep(2, (i) => {
    const a = (h(x + i * 9, z + i * 4) - 0.5) * 1.7,
      y = -0.36 + h(z + i, x) * 0.6,
      g = new T.SphereGeometry(0.09 + h(i, x + z) * 0.08, 6, 5);
    dz ? q.geo(g, "#d2c3a5", X + a, y, Z + P / 2 + 0.03) : q.geo(g, "#d2c3a5", X + P / 2 + 0.03, y, Z + a);
  });
}
/* le monte-charge d'un service : cage, porte à deux battants, bouton, chiffre de l'étage */
export function monte(q, X, Z, c) {
  q.bo(0.82, 2.5, 0.82, "#dfe3e4", X, 0, Z)
    .bo(0.94, 0.1, 0.94, "#a9adad", X, 2.5, Z)
    .bo(0.9, 0.2, 0.9, c, X, 2.6, Z)
    .cy(0.16, 0.16, "#55554f", X, 2.8, Z, 0.16, 12)
    .bo(0.5, 0.05, 0.1, "#55554f", X, 2.92, Z);
  for (const y of [0.85, 1.7]) q.bo(0.85, 0.035, 0.85, "#b9bebe", X, y, Z);
  for (const s of [0, 1]) {
    const f = (w, e, d, k, u, y, v, l = 0) =>
      s ? q.bo(d, e, w, k, X - v, y, Z + u, 0, l) : q.bo(w, e, d, k, X + u, y, Z + v, 0, l);
    f(0.66, 1.5, 0.04, "#8c9090", 0, 0, 0.42);
    f(0.27, 1.4, 0.05, c, -0.145, 0.03, 0.43);
    f(0.27, 1.4, 0.05, c, 0.145, 0.03, 0.43);
    for (const u of [-0.145, 0.145]) f(0.1, 0.34, 0.02, "#dff0f6", u, 0.85, 0.46);
    f(0.3, 0.16, 0.04, FE, 0, 1.56, 0.43);
    f(0.1, 0.08, 0.02, "#ffb33a", 0, 1.6, 0.46, 1);
  }
}
/* quelqu'un au travail, à la taille de ceux qui circulent */
const agent = (q, x, z, r, c, n) => {
  const s = Math.sin(r),
    k = Math.cos(r);
  q.bo(0.22, 0.3, 0.14, "#39466b", x, 0, z, r)
    .cy(0.2, 0.56, c, x, 0.27, z, 0.15, 9)
    .bl(0.17, PEAU[n % 4], x, 1.02, z, 9)
    .geo(new T.SphereGeometry(0.182, 9, 5, 0, 6.3, 0, 1.45), CHE[n % 5], x - s * 0.02, 1.05, z - k * 0.02);
  for (const u of [-0.17, 0.17])
    q.geo(new T.BoxGeometry(0.08, 0.08, 0.34), c, x + u * k + s * 0.18, 0.62, z - u * s + k * 0.18, r);
};
const bandes = (q, w, x, z) =>
  rep(Math.floor(w / 0.36), (i) => q.bo(0.17, 0.012, 0.3, i % 2 ? FE : J, x - w / 2 + 0.2 + i * 0.36, 0.012, z, 0.5));
/* ce que chaque local reçoit en plus de son mobilier : x, z au centre, w et d ses dimensions utiles */
const VIE = {
  quai: (q, w, d) => {
    bandes(q, 2, -w / 2 + 1.1, d / 2 - 0.35);
    /* le transpalette et sa palette */
    q.bo(0.5, 0.07, 1, R, w / 2 - 0.7, 0.06, 1.2)
      .bo(0.5, 0.3, 0.24, R, w / 2 - 0.7, 0.06, 1.76)
      .bo(0.05, 0.75, 0.05, FE, w / 2 - 0.7, 0.3, 1.9)
      .bo(0.3, 0.05, 0.05, FE, w / 2 - 0.7, 1.02, 1.9)
      .bo(0.7, 0.1, 0.8, MA, w / 2 - 0.7, 0.13, 0.95);
    rep(4, (i) =>
      q.bo(
        0.32,
        0.26,
        0.36,
        ["#c99f6b", "#d8b083"][i % 2],
        w / 2 - 0.87 + (i % 2) * 0.34,
        0.23,
        0.77 + (i >> 1) * 0.37,
      ),
    );
    agent(q, w / 2 - 0.75, 2.02 > d / 2 ? d / 2 - 0.25 : 2.02, 3.14, OR, 1);
    agent(q, -w / 2 + 2.5, 0.7, 1.571, OR, 2);
  },
  vet: (q, w, d) => {
    agent(q, -w / 2 + 0.8, 0.0, 3.14, "#8fd0c4", 0);
    agent(q, 0.9, 0.65, 2.6, BL, 3);
    q.bo(0.9, 0.9, 0.05, "#cfe6ef", w / 2 - 0.65, 0.05, d / 2 - 0.16).bo(
      1,
      0.06,
      0.07,
      MA,
      w / 2 - 0.65,
      0.95,
      d / 2 - 0.16,
    );
  },
  lin: (q, w, d) => {
    /* la tringle des blouses repassées */
    q.bo(0.05, 1.3, 0.05, "#9c9b95", w / 2 - 0.35, 0, -d / 2 + 0.5)
      .bo(0.05, 1.3, 0.05, "#9c9b95", w / 2 - 0.35, 0, 0.5)
      .bo(0.05, 0.05, d * 0.5, "#9c9b95", w / 2 - 0.35, 1.28, -0.4);
    rep(7, (i) => q.bo(0.4, 0.62, 0.07, [BL, V2, CI][i % 3], w / 2 - 0.35, 0.62, -d / 2 + 0.65 + i * 0.2));
    agent(q, 0.2, 0.85, 3.14, CI, 2);
    agent(q, -w / 2 + 0.9, -0.15, 3.14, CI, 1);
  },
  dec: (q, w, d) => {
    bandes(q, w * 0.8, 0, d / 2 - 0.25);
    rep(4, (i) => q.bl(0.2, [FE, J, FE, V][i], -w / 2 + 0.5 + i * 0.4, 0.16, d / 2 - 0.7, 8));
    q.bo(0.6, 0.06, 0.6, "#8d8b85", w / 2 - 0.5, 0, d / 2 - 0.75)
      .bo(0.06, 0.8, 0.06, "#8d8b85", w / 2 - 0.25, 0.06, d / 2 - 0.95)
      .bo(0.3, 0.2, 0.08, FE, w / 2 - 0.3, 0.84, d / 2 - 0.95);
    agent(q, 0.55, d / 2 - 0.62, 3.14, "#e0a01e", 3);
  },
  cui: (q, w, d) => {
    /* la hotte, les assiettes, le passe */
    q.bo(w * 0.7, 0.1, 0.7, "#c9ced0", -0.2, 1.55, -d / 2 + 0.55).bo(
      w * 0.5,
      0.18,
      0.4,
      "#b5babc",
      -0.2,
      1.65,
      -d / 2 + 0.5,
    );
    rep(3, (i) => q.cy(0.14, 0.05 + i * 0.03, BL, w / 2 - 0.5 - i * 0.34, 0.81, -d / 2 + 0.75, 0.15, 12));
    for (const [x, n] of [
      [-0.9, 0],
      [0.75, 2],
    ]) {
      agent(q, x, -0.1, 3.14, BL, n);
      q.cy(0.13, 0.16, BL, x, 1.14, -0.1, 0.16, 9);
    }
  },
  mort: (q, w, d) => {
    /* les portes des chambres froides, et une lumière douce */
    rep(3, (i) =>
      q
        .bo(0.56, 0.95, 0.1, "#dfe3e4", -w / 2 + 0.5 + i * 0.6, 0.02, -d / 2 + 0.18)
        .bo(0.05, 0.3, 0.05, "#77746b", -w / 2 + 0.7 + i * 0.6, 0.35, -d / 2 + 0.26),
    );
    q.bo(0.4, 0.5, 0.3, MA, w / 2 - 0.35, 0, -d / 2 + 0.35).bl(
      0.12,
      "#ffe3a0",
      w / 2 - 0.35,
      0.62,
      -d / 2 + 0.35,
      9,
      1,
    );
  },
  pom: (q, w, d) => {
    q.geo(new T.CylinderGeometry(0.09, 0.09, w * 0.9, 9), B, 0, 0.9, -d / 2 + 0.25, 0, 0, 1.571);
    for (const x of [-0.42, 0.42])
      q.cy(0.07, 0.9, B, x, 0, -d / 2 + 0.25, 0.07, 8).cy(0.12, 0.05, BL, x, 1.02, -d / 2 + 0.3, 0.12, 12);
    q.to(0.15, 0.035, R, 0, 0.9, -d / 2 + 0.36);
  },
  ele: (q, w, d) => {
    /* la réserve de carburant, les câbles vers le mur */
    q.geo(new T.CylinderGeometry(0.3, 0.3, 1.1, 14), R, -w / 2 + 0.8, 0.36, d / 2 - 0.45, 0, 0, 1.571);
    rep(3, (i) =>
      q.geo(new T.CylinderGeometry(0.035, 0.035, 0.9, 6), [FE, R, B][i], w / 2 - 0.6 + i * 0.12, 0.05, 0.4, 0, 1.571),
    );
    bandes(q, w * 0.8, 0, d / 2 - 0.15);
  },
  ste: (q, w, d) => {
    rep(3, (i) => q.bl(0.05, i == 1 ? "#ffb33a" : "#63e08f", -w / 2 + 0.55 + i * 1.2, 1.2, -d / 2 + 1.07, 7, 1));
    rep(4, (i) => q.bo(0.4, 0.06, 0.34, "#c9ced0", w / 2 - 0.45, 0.3 + i * 0.24, 0.1));
    for (const x of [-0.18, 0.18]) q.bo(0.04, 1.2, 0.04, "#9c9b95", w / 2 - 0.45 + x, 0, 0.1);
    agent(q, -0.6, 0.15, 0, V2, 1);
    agent(q, 0.5, d / 2 - 0.3, 3.14, V2, 0);
  },
  pne: (q, w, d) => {
    q.geo(new T.CylinderGeometry(0.06, 0.06, w * 0.85, 8), "#cfe6ef", 0, 1.35, -d / 2 + 0.2, 0, 0, 1.571);
    q.bl(0.05, "#63e08f", 0.25, 0.9, -0.12, 7, 1);
  },
  rob: (q, w, d) => {
    rep(3, (i) =>
      q
        .bl(0.06, "#63e08f", -w / 2 + 0.8 + i * 1.25, 0.76, -0.68, 7, 1)
        .bo(0.8, 0.008, 1.3, "#f6e7b0", -w / 2 + 0.8 + i * 1.25, 0.006, 0.1),
    );
    agent(q, 0.2, d / 2 - 0.4, 3.14, B, 2);
  },
};
/* l'intérieur d'un local : carrelage, éclairage, ce qui s'y passe */
export function interieur(q, k, c, w, d) {
  const n = Math.round((w + 0.2) / (P / 3)),
    m = Math.round((d + 0.2) / (P / 3)),
    a = w / n,
    b = d / m;
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++)
      q.bo(
        a - 0.03,
        0.006,
        b - 0.03,
        mele(c, "#fbf8ef", (i + j) % 2 ? 0.78 : 0.62),
        -w / 2 + (i + 0.5) * a,
        0.001,
        -d / 2 + (j + 0.5) * b,
      );
  VIE[k]?.(q, w, d);
}

/* Les crises, visibles sur la carte : chaque lieu touché montre ce qui lui arrive, chaque accident se voit à l'entrée de l'île.
   Le dessin suit la charge du lieu (touché, sous tension, perdu) et disparaît avec la crise. Aucune règle ici. */
import * as T from "./trois.js";
import * as VI from "./territoire.js";
import { R, B, J, V, V2, BL, GR, FE, OR, CI, MA, PEAU, rep, Lot, groupe, vide } from "./formes.js";

const TAU = Math.PI * 2,
  BO = "#55534c",
  ACIER = "#c9ccd0";
/* un tirage fixe, pour que la scène ne change pas d'une image à l'autre */
const h = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------- les objets posés devant un lieu. q : le lot, x z : la porte, l : 0 touché, 1 sous tension, 2 perdu */
const roue = (q, x, y, z, r = 0.22) => q.geo(new T.CylinderGeometry(r, r, 0.16, 12), FE, x, y, z, 0, 0, 1.57);
const croix = (q, x, y, z, e, c = R) =>
  q.bo(e, e * 0.3, 0.04, c, x, y - e * 0.15, z).bo(e * 0.3, e, 0.04, c, x, y - e / 2, z);
const ruban = (q, r, c1 = R, c2 = BL) =>
  rep(4, (k) => {
    const a = (k * Math.PI) / 2,
      s = Math.round(Math.sin(a)),
      o = Math.round(Math.cos(a));
    q.cy(0.06, 0.95, FE, r * (o - s), 0, r * (s + o));
    rep(7, (i) => {
      const t = -r + ((i + 0.5) * 2 * r) / 7;
      q.bo(s ? 0.05 : (2 * r) / 7, 0.17, s ? (2 * r) / 7 : 0.05, i % 2 ? c1 : c2, s ? s * r : t, 0.68, s ? t : o * r);
    });
  });
const tente = (q, x, z, c = BL, e = 1) => {
  q.fo(
    [
      [-0.95 * e, 0],
      [0.95 * e, 0],
      [0.95 * e, 0.75 * e],
      [0, 1.35 * e],
      [-0.95 * e, 0.75 * e],
    ],
    1.9 * e,
    c,
    x,
    0,
    z - 0.95 * e,
  ).bo(0.7 * e, 0.8 * e, 0.06, BO, x, 0, z + 0.96 * e);
  croix(q, x, 1 * e, z + 0.99 * e, 0.34 * e);
};
const ambulance = (q, x, z, r = 0) => {
  const c = Math.cos(r),
    s = Math.sin(r),
    b = (w, hh, d, k, a, y, e) => q.bo(w, hh, d, k, x + a * c + e * s, y, z - a * s + e * c, r);
  b(1, 0.95, 1.7, BL, 0, 0.25, -0.2);
  b(0.95, 0.6, 0.7, BL, 0, 0.25, 0.95);
  b(0.97, 0.3, 0.4, "#6f8bb5", 0, 0.58, 1.05);
  b(1.02, 0.16, 1.72, R, 0, 0.55, -0.2);
  for (const a of [-0.45, 0.45])
    for (const e of [-0.7, 0.9])
      q.geo(new T.CylinderGeometry(0.2, 0.2, 0.14, 10), FE, x + a * c + e * s, 0.2, z - a * s + e * c, r, 0, 1.57);
};
const gens = (q, x, z, c, y = 0, n = 1) =>
  rep(n, (i) => {
    const a = x + (h(i + x) - 0.5) * 1.3 * (n > 1),
      b = z + (h(i * 3 + z) - 0.5) * 1.1 * (n > 1);
    q.cy(0.15, 0.55, c, a, y, b, 0.11, 8).bl(0.13, PEAU[(i + 1) % 4], a, y + 0.67, b, 9);
  });
const couche = (q, x, z, c, r = 0) =>
  q
    .bo(0.55, 0.3, 1.25, ACIER, x, 0, z, r)
    .bo(0.5, 0.12, 1.1, c, x, 0.3, z, r)
    .bl(0.13, PEAU[1], x + Math.sin(r) * -0.45, 0.5, z - Math.cos(r) * 0.45, 9);
const sacs = (q, r, n) =>
  rep(n, (e) =>
    rep(4, (k) => {
      const m = Math.round((2 * r) / 0.62);
      rep(m, (i) => {
        const t = -r + 0.31 + i * 0.62 + (e % 2) * 0.2,
          a = k % 2;
        q.geo(
          new T.SphereGeometry(0.34, 7, 5).scale(1, 0.5, 0.66),
          (i + e) % 2 ? "#c9a878" : "#b8935f",
          a ? (k == 1 ? r : -r) : t,
          0.16 + e * 0.27,
          a ? t : k ? r : -r,
          a ? 1.57 : 0,
        );
      });
    }),
  );

/* un car couché sur le côté */
const carCouche = (q, c) => {
  const r = 0.95,
    o = new Lot();
  o.bo(1.75, 1.5, 5.2, c, 0, 0, 0).bo(1.3, 1.52, 4.6, "#5f6f86", 0.05, 0.02, 0).bo(0.16, 1.54, 4.9, c, 0.05, 0.02, 0);
  for (const z of [-1.5, 1.5])
    for (const y of [0.35, 1.15]) o.geo(new T.CylinderGeometry(0.36, 0.36, 0.24, 14), FE, -0.95, y, z, 0, 0, 1.57);
  rep(4, (k) => o.bo(0.2, 1.53, 0.12, c, 0.4, 0.02, -1.7 + k * 1.15));
  const M = new T.Matrix4().makeRotationY(r);
  for (const g of o.a) {
    g.applyMatrix4(M);
    q.a.push(g);
  }
  rep(9, (i) => q.bo(0.3, 0.05, 0.2, CI, (h(i) - 0.5) * 4, 0, (h(i + 9) - 0.5) * 6, i));
};
/* voile : ce qui couvre le bâtiment, selon l'état. nu : [couleur, façon, nombre par lieu]. lieu(q, l, d, H, i) : d, la demi-largeur du bâtiment */
const nuit = ["#10142e", [0.5, 0.62, 0.74]];
const D = {
  courant: {
    voile: nuit,
    lieu: (q, l, d) => {
      if (l < 2)
        q.bo(1.5, 0.85, 0.95, OR, 0, 0.2, d + 1)
          .bo(0.5, 0.5, 0.98, FE, -0.35, 0.35, d + 1)
          .cy(0.07, 0.6, BO, 0.5, 1.05, d + 1)
          .bo(0.06, 0.05, 1, FE, 0.2, 0.02, d + 0.3);
      else
        q.bo(1.2, 0.9, 0.06, J, 0, 0.5, d + 0.35).fo(
          [
            [-0.14, 0],
            [0.1, 0],
            [0, 0.3],
            [0.16, 0.3],
            [-0.06, 0.75],
            [0, 0.4],
            [-0.16, 0.4],
          ],
          0.04,
          FE,
          0,
          0.56,
          d + 0.39,
        );
    },
    etin: J,
  },
  oxygene: {
    lieu: (q, l, d) =>
      rep([5, 3, 1][l], (i) =>
        q
          .cy(0.19, 1.05, BL, -0.9 + i * 0.45, 0, d + 0.7)
          .bl(0.19, V, -0.9 + i * 0.45, 1.05, d + 0.7, 10)
          .cy(0.06, 0.16, FE, -0.9 + i * 0.45, 1.2, d + 0.7),
      ),
    nu: ["#e8f2f7", "jet", 5],
  },
  eau: {
    lieu: (q, l, d) => {
      rep([9, 5, 2][l], (i) =>
        q
          .cy(0.16, 0.42, CI, -0.8 + (i % 5) * 0.4, i > 4 ? 0.48 : 0, d + 0.65)
          .cy(0.07, 0.08, B, -0.8 + (i % 5) * 0.4, i > 4 ? 0.9 : 0.42, d + 0.65),
      );
    },
    entree: (q) => {
      q.bo(1.3, 0.25, 3.4, FE, 0, 0.35, 0)
        .geo(new T.CylinderGeometry(0.72, 0.72, 2.3, 16), CI, 0, 1.3, -0.45, 0, 1.57)
        .bo(1.25, 1.05, 0.85, B, 0, 0.5, 1.35)
        .bo(1.2, 0.4, 0.3, "#cfe0ea", 0, 1, 1.68);
      for (const a of [-0.6, 0.6]) for (const z of [-1.2, -0.4, 1.3]) roue(q, a, 0.28, z, 0.28);
    },
  },
  chaleur: {
    voile: ["#f08a24", [0.14, 0.26, 0.42]],
    lieu: (q, l, d) => {
      q.cy(0.05, 1.7, MA, 1.1, 0, d + 0.9).geo(new T.ConeGeometry(1, 0.45, 8), l > 1 ? R : J, 1.1, 1.8, d + 0.9);
      q.cy(0.07, 1, BO, -0.6, 0, d + 0.9)
        .to(0.45, 0.05, BO, -0.6, 1.25, d + 0.9)
        .bo(0.8, 0.14, 0.05, CI, -0.6, 1.18, d + 0.9)
        .bo(0.14, 0.8, 0.05, CI, -0.6, 0.85, d + 0.9);
    },
    nu: ["#ffd9a0", "monte", 3],
  },
  penurie2: {
    lieu: (q, l, d) => {
      q.bo(1.9, 0.14, 1.1, MA, 0, 0, d + 0.9);
      rep([5, 3, 1][l], (i) => {
        const x = -0.6 + (i % 3) * 0.6,
          y = 0.14 + (i > 2 ? 0.5 : 0);
        q.bo(0.52, 0.48, 0.6, "#d9b98a", x, y, d + 0.9);
        croix(q, x, y + 0.24, d + 1.22, 0.26, V);
      });
    },
  },
  isole: {
    navette: 1,
    lieu: (q, l, d) => l && rep(4, (i) => q.bo(0.5, 0.4, 0.5, "#d9b98a", -0.7 + i * 0.48, 0, d + 0.7)),
  },
  ascenseur: {
    lieu: (q, l, d, H) => {
      q.bo(0.95, H, 0.12, BO, d * 0.45, 0, d + 0.05).bo(0.75, 0.85, 0.16, l > 1 ? R : J, d * 0.45, H * 0.45, d + 0.09);
      for (const a of [-0.25, 0.25]) q.bo(0.06, H * 0.62, 0.06, OR, d * 0.45 + a, 0, d + 0.75);
      rep(Math.floor((H * 0.62) / 0.35), (i) => q.bo(0.5, 0.05, 0.06, OR, d * 0.45, 0.2 + i * 0.35, d + 0.75));
      couche(q, -0.7, d + 1, V2, 1.2);
    },
  },
  telephone: {
    lieu: (q, l, d, H) => {
      q.geo(new T.CylinderGeometry(0.05, 0.08, 2.4, 6), BO, 0.5, H + 0.4, 0, 0, 0, l ? 1.35 : 0.5).bo(
        0.5,
        0.5,
        0.05,
        R,
        -0.6,
        H + 0.3,
        0.2,
      );
      q.bo(0.9, 1.1, 0.06, BL, 0, 0.7, d + 0.5).bo(0.06, 0.7, 0.06, MA, 0, 0, d + 0.5);
      rep(3, (i) => q.bo(0.6, 0.06, 0.03, BO, 0, 1 + i * 0.25, d + 0.55));
    },
    court: B,
  },
  froid: {
    voile: ["#bfe0f5", [0.16, 0.3, 0.46]],
    lieu: (q, l, d, H) => {
      q.bo(d * 2 + 0.2, 0.22, d * 2 + 0.2, BL, 0, H, 0);
      rep(9, (i) =>
        q.geo(
          new T.ConeGeometry(0.09, 0.3 + h(i) * 0.5, 6),
          "#dff1fa",
          -d + 0.2 + (i * (2 * d - 0.4)) / 8,
          H - 0.15 - h(i) * 0.2,
          d + 0.12,
          0,
          Math.PI,
        ),
      );
      if (l < 2) q.cy(0.32, 0.8, OR, 0.6, 0.12, d + 0.9).cy(0.24, 0.1, J, 0.6, 0.92, d + 0.9);
    },
    nu: [BL, "neige", 5],
  },
  legio: {
    lieu: (q, l, d, H) =>
      q
        .cy(0.75, 1.1, GR, -d * 0.35, H, 0, 0.55)
        .cy(0.5, 0.06, BO, -d * 0.35, H + 1.1, 0)
        .bo(0.9, 1, 0.06, BL, 0.3, 0.5, d + 0.4)
        .geo(new T.SphereGeometry(0.22, 8, 6), CI, 0.3, 1, d + 0.46),
    nu: ["#cfe6c9", "toit", 6],
  },
  toxi: {
    lieu: (q, l, d) => {
      q.bo(0.8, 1.1, 0.5, ACIER, -0.5, 0.15, d + 0.8);
      rep(3, (i) => q.bo(0.7, 0.05, 0.54, OR, -0.5, 0.35 + i * 0.32, d + 0.8));
      rep(2 + l * 2, (i) => q.cy(0.2, 0.3, [B, R, V2][i % 3], 0.35 + (i % 3) * 0.45, 0, d + 0.7 + (i > 2) * 0.5));
    },
    nu: ["#b7cf7a", "toit", 2],
  },
  mono: {
    voile: ["#7d7a72", [0.12, 0.25, 0.42]],
    lieu: (q, l, d, H) =>
      q
        .cy(0.35, 1.2, "#8a4b3a", d * 0.3, H, 0)
        .bo(0.95, 0.15, 0.95, FE, d * 0.3, H + 1.2, 0)
        .bo(0.55, 0.7, 0.3, J, 0, 0, d + 0.7)
        .cy(0.12, 0.05, R, 0, 0.7, d + 0.7),
    nu: ["#9a968c", "sol", 6],
  },
  cyber2: {
    voile: ["#10142e", [0.28, 0.44, 0.62]],
    lieu: (q, l, d, H) => {
      q.bo(2.1, 1.4, 0.16, FE, 0, H + 0.5, 0, 0.785).bo(0.12, 0.5, 0.12, FE, 0, H, 0);
      const c = l > 1 ? R : J;
      q.geo(new T.BoxGeometry(0.62, 0.5, 0.06), c, 0.08, H + 1.02, 0.08, 0.785).geo(
        new T.TorusGeometry(0.2, 0.06, 6, 14, Math.PI),
        c,
        0.08,
        H + 1.26,
        0.08,
        0.785,
      );
    },
    etin: "#4fd0a0",
  },
  lot: {
    lieu: (q, l, d) =>
      rep(3, (i) => {
        const x = -0.8 + i * 0.8,
          k = i <= l ? R : CI;
        q.cy(0.04, 1.6, ACIER, x, 0, d + 0.8)
          .bo(0.5, 0.04, 0.05, ACIER, x, 1.6, d + 0.8)
          .bo(0.3, 0.48, 0.12, k, x + 0.16, 1.08, d + 0.8)
          .cy(0.22, 0.05, BO, x, 0, d + 0.8);
      }),
  },
  crue: {
    flaque: ["#4f7f93", [1.5, 2.3, 3.3]],
    lieu: (q, l, d) => {
      if (l < 2) sacs(q, d + 0.55, l ? 2 : 1);
      else rep(5, (i) => q.bo(0.7, 0.14, 0.3, MA, Math.cos(i * 2.1) * (d + 1), 0.28, Math.sin(i * 2.1) * (d + 0.9), i));
    },
    vague: 1,
  },
  nuage: {
    lieu: (q, l, d, H) => {
      rep(Math.max(1, Math.floor(H)), (e) =>
        rep(3, (i) => {
          const x = -d * 0.6 + i * d * 0.6;
          q.geo(new T.BoxGeometry(0.85, 0.09, 0.04), ACIER, x, 0.55 + e, d + 0.06, 0, 0, 0.7).geo(
            new T.BoxGeometry(0.85, 0.09, 0.04),
            ACIER,
            x,
            0.55 + e,
            d + 0.06,
            0,
            0,
            -0.7,
          );
        }),
      );
    },
    nappe: ["#6a6660", "#a3542f"],
  },
  contagion: {
    lieu: (q, l, d) => {
      tente(q, 0, d + 1.3, l > 1 ? RG : BL, 0.9);
      gens(q, 1.5, d + 1.2, [CI, V2, J][l], 0, 2 + l);
    },
    nu: ["#e58a8a", "sol", 2],
  },
  punaises: {
    lieu: (q, l, d) => {
      rep(2 + l, (i) =>
        q
          .bo(1.1, 0.24, 1.8, i % 2 ? "#e9e5d8" : "#d9d2bd", 0, i * 0.26, d + 1.3, h(i) * 0.3)
          .bo(1.14, 0.06, 0.2, J, 0, i * 0.26 + 0.09, d + 1.3),
      );
      q.bo(0.65, 0.5, 0.25, B, 1.2, 0, d + 0.8).bo(0.25, 0.08, 0.06, FE, 1.2, 0.52, d + 0.8);
    },
    betes: "#5a2a16",
  },
  disparu: {
    lieu: (q, l, d) => {
      gens(q, -0.5, d + 0.9, J);
      q.bo(0.26, 0.1, 0.5, R, 0.5, 0, d + 0.8).bo(0.26, 0.1, 0.5, R, 0.85, 0, d + 0.95, 0.4);
    },
    phare: "#ffe58a",
  },
  sanglier: {
    lieu: (q, l, d) => {
      rep(1 + l, (i) =>
        q
          .cy(0.3, 0.55, [V, B, OR][i], -0.6 + i * 0.7, 0, d + 0.9)
          .geo(new T.CylinderGeometry(0.28, 0.28, 0.7, 10), GR, -0.3 + i * 0.7, 0.28, d + 1.5, i, 1.57),
      );
    },
    sanglier: 1,
  },
  valise: {
    lieu: (q, l, d) => {
      groupeRuban(q, d + 1.5);
      q.bo(0.75, 0.55, 0.28, MA, 0, 0, d + 1.5).bo(0.3, 0.08, 0.06, FE, 0, 0.57, d + 1.5);
    },
  },
  faux: {
    lieu: (q, l, d) => {
      gens(q, 0, d + 0.9, BL);
      q.bo(0.7, 0.5, 0.05, FE, 0, 1.15, d + 0.9)
        .to(0.12, 0.04, J, 0, 1.5, d + 0.94, 0, 0, 4.2)
        .cy(0.04, 0.05, J, 0, 1.22, d + 0.95);
    },
  },
  car: {
    triage: 1,
    barriere: 1,
    entree: (q) => carCouche(q, J),
  },
  tribune: {
    triage: 1,
    cote: (q) => {
      q.bo(7, 0.3, 5, BO, 0, -0.1, 0);
      rep(5, (i) =>
        q.geo(
          new T.BoxGeometry(5.4, 0.16, 0.7),
          i % 2 ? R : BL,
          0,
          0.5 + i * 0.36,
          -1.4 + i * 0.6,
          0,
          (h(i) - 0.5) * 0.5,
          (h(i + 4) - 0.5) * 0.5,
        ),
      );
      rep(9, (i) =>
        q.geo(
          new T.CylinderGeometry(0.05, 0.05, 2.4, 6),
          ACIER,
          -2.6 + i * 0.65,
          0.9,
          1 - h(i) * 2,
          h(i) * 3,
          h(i + 2) * 1.4,
          0.5,
        ),
      );
      gens(q, 2.6, 1.8, B, 0.2, 5);
    },
  },
  chlore: {
    triage: 1,
    douche: 1,
    nappe: ["#c9cf4a", "#9fae2c"],
    cote: (q) => {
      q.bo(7, 0.4, 4.4, BO, 0, -0.1, 0);
      for (const x of [-1.6, 1.6])
        q.geo(new T.CylinderGeometry(1, 1, 2.6, 18), ACIER, x, 1.45, 0, 0, 0, 1.57).bo(0.5, 0.7, 0.05, J, x, 1.1, 1.05);
    },
  },
  ferry: {
    triage: 1,
    vague: 1,
    cote: (q) => {
      const t = 0.26;
      q.geo(new T.BoxGeometry(3.2, 1.5, 9), B, 0, 0.3, 0, 0.35, 0, t)
        .geo(new T.BoxGeometry(2.9, 1.1, 6.4), BL, -0.28, 1.5, -0.1, 0.35, 0, t)
        .geo(new T.BoxGeometry(2.3, 0.8, 3.4), BL, -0.5, 2.35, -0.25, 0.35, 0, t)
        .geo(new T.CylinderGeometry(0.45, 0.45, 1.3, 14), R, -0.8, 3.3, -0.9, 0.35, 0, t);
      rep(6, (i) =>
        q.geo(
          new T.BoxGeometry(0.06, 0.45, 0.6),
          "#35507a",
          1.1 - 0.2 + (i - 2.5) * 0.3,
          1.45,
          (i - 2.5) * 0.92,
          0.35,
          0,
          t,
        ),
      );
      rep(3, (i) =>
        q.geo(new T.SphereGeometry(0.6, 10, 6).scale(1, 0.45, 1.7), OR, 3.6 + (i % 2) * 1.2, 0, -3 + i * 2.6, i),
      );
    },
  },
  rail: {
    triage: 1,
    cote: (q, n) => {
      if (n == 1) {
        q.bo(7, 0.3, 7, BO, 0, -0.1, 0).bo(0.2, 0.32, 6, BL, 1.9, -0.1, 0);
        return carCouche(q, CI);
      }
      q.bo(5.4, 0.3, 11, "#8d7f6a", 0, -0.1, 0);
      rep(13, (i) => q.bo(2.4, 0.1, 0.25, MA, 0, 0.2, -5 + i * 0.82));
      for (const x of [-0.8, 0.8]) q.bo(0.1, 0.12, 11, ACIER, x, 0.3, 0);
      q.geo(new T.BoxGeometry(1.9, 1.9, 4.8), V, -0.4, 1.35, -2.9, 0.3, 0, 0.35).geo(
        new T.BoxGeometry(1.95, 0.5, 4.2),
        "#cfe0ea",
        -0.42,
        1.7,
        -2.88,
        0.3,
        0,
        0.35,
      );
      q.geo(new T.BoxGeometry(1.9, 1.9, 4.8), V, 0.9, 1, 2.4, -0.55, 0, 1.4).geo(
        new T.BoxGeometry(0.5, 1.95, 4.2),
        "#cfe0ea",
        0.8,
        1.1,
        2.38,
        -0.55,
        0,
        0,
      );
    },
  },
};
const RG = "#e2a19b";
const groupeRuban = (q, z) => {
  const o = new Lot();
  ruban(o, 1);
  for (const g of o.a) {
    g.translate(0, 0, z);
    q.a.push(g);
  }
};

export function sinistres(S, { pos, haut, cote }) {
  const g = groupe(0, 0, 0, S),
    gF = groupe(0, 0, 0, S),
    M4 = new T.Matrix4(),
    QQ = new T.Quaternion(),
    V3 = new T.Vector3(),
    E3 = new T.Vector3(),
    col = new T.Color();
  const inst = (geo, n, o) => {
    const m = new T.InstancedMesh(geo, new T.MeshLambertMaterial({ color: BL, ...o }), n);
    m.frustumCulled = false;
    m.count = 0;
    S.add(m);
    return m;
  };
  const nues = inst(new T.SphereGeometry(1, 9, 7), 120, { transparent: true, opacity: 0.82 }),
    petits = inst(new T.BoxGeometry(1, 1, 1), 90, {}),
    gyro = inst(new T.BoxGeometry(0.34, 0.2, 0.34), 16, { emissive: "#3d8bff", emissiveIntensity: 1 });
  const phares = groupe(0, 0, 0, S);
  let cle = "",
    L = [],
    feux = [],
    bete = null,
    bac = null;
  const pose = (m, n, x, y, z, a, b = a, c = a, ry = 0) => {
    QQ.setFromAxisAngle(E3.set(0, 1, 0), ry);
    m.setMatrixAt(n, M4.compose(V3.set(x, y, z), QQ, E3.set(a, b, c)));
  };
  const range = () => {
    vide(g);
    vide(gF);
    vide(phares);
    nues.count = petits.count = gyro.count = 0;
    cle = "";
    bete = bac = null;
    feux = [];
  };
  function bati(E, c, K) {
    vide(g);
    vide(gF);
    vide(phares);
    feux = [];
    bete = bac = null;
    L = c.S.map((s, i) => {
      const p = pos(E, s),
        l = s.off ? 2 : s.v >= 45 ? 1 : 0;
      return { ...p, l, i };
    });
    const { x: bx, z: bz, ex, ez } = cote(E);
    for (const p of L) {
      const q = new Lot(),
        o = groupe(p.x, p.y, p.z, g);
      if (K.triage) {
        if (!p.i) {
          tente(q, -p.d - 0.2, p.d + 1.6, BL, 1.1);
          rep(3, (k) => couche(q, 0.4 + k * 0.8, p.d + 1.5, [R, J, V][k]));
        } else gens(q, 0, p.d + 0.9, [V2, J, R][p.l], 0, 1 + p.l);
        if (K.douche && !p.i)
          q.bo(1.4, 0.1, 1.4, CI, 2.6, 0, p.d + 1.6)
            .cy(0.05, 2, ACIER, 2.1, 0, p.d + 1.1)
            .cy(0.05, 2, ACIER, 3.1, 0, p.d + 1.1)
            .bo(1.1, 0.08, 0.08, CI, 2.6, 2, p.d + 1.1);
      }
      K.lieu?.(q, p.l, p.d, p.H, p.i);
      if (q.a.length) q.fin(o);
      if (K.voile && p.b) {
        const v = new T.Mesh(
          new T.BoxGeometry(p.d * 2 + 0.16, p.H + 0.1, p.d * 2 + 0.16),
          new T.MeshBasicMaterial({
            color: K.voile[0],
            transparent: true,
            opacity: K.voile[1][p.l],
            depthWrite: false,
          }),
        );
        v.position.y = p.H / 2;
        o.add(v);
      }
      if (!K.flaque) {
        /* le sol dit l'état du lieu : touché, sous tension, perdu */
        const f = new T.Mesh(
          new T.BoxGeometry(p.d * 2 + 1, 0.06, p.d * 2 + 1),
          new T.MeshLambertMaterial({ color: ["#f0b91e", OR, R][p.l] }),
        );
        f.receiveShadow = true;
        o.add(f);
      }
      if (K.flaque) {
        const r = (p.d || 1) + K.flaque[1][p.l],
          f = new T.Mesh(
            new T.CylinderGeometry(r * 1.15, r * 1.2, 0.1, 9),
            new T.MeshLambertMaterial({ color: K.flaque[0], transparent: true, opacity: 0.93 }),
          );
        f.position.y = 0.05 + p.l * 0.09;
        f.scale.set(1, 1, 0.92);
        o.add(f);
      }
      if (K.phare) {
        const f = new T.Mesh(
          new T.CircleGeometry(3.4, 14, -0.3, 0.6),
          new T.MeshBasicMaterial({ color: K.phare, transparent: true, opacity: 0.6, depthWrite: false }),
        );
        f.geometry.rotateX(-Math.PI / 2);
        f.position.set(p.x, 0.16, p.z + p.d + 0.9);
        phares.add(f);
      }
    }
    if (K.entree || K.barriere) {
      const q = new Lot(),
        o = groupe(ex, 0.12, ez, g);
      K.entree?.(q);
      if (K.barriere) {
        const z = K.entree ? 5 : 3;
        q.bo(5, 0.28, 0.14, BL, 0, 0.72, z);
        rep(6, (i) => q.bo(0.42, 0.29, 0.16, R, -2.1 + i * 0.84, 0.72, z));
        for (const x of [-2.3, 2.3]) q.bo(0.12, 0.8, 0.12, FE, x, 0, z);
      }
      q.fin(o);
    }
    if (K.cote) {
      const q = new Lot();
      K.cote(q, VI.niv(E));
      q.fin(groupe(bx, -1.1, bz, g));
    }
    if (K.triage) {
      /* les ambulances attendent à l'entrée de l'île, gyrophares allumés */
      const q = new Lot();
      rep(3, (i) => {
        ambulance(q, ex + 1.5, ez - 4.4 + i * -2.9 + 2.6, Math.PI);
        feux.push([ex + 1.5, 1.35, ez - 4.4 + i * -2.9 + 2.5]);
      });
      q.fin(groupe(0, 0.12, 0, g));
    }
    if (K.sanglier) {
      const q = new Lot();
      q.geo(new T.SphereGeometry(0.5, 10, 8).scale(0.72, 0.8, 1.25), "#5b4636", 0, 0.62, 0)
        .geo(new T.ConeGeometry(0.28, 0.62, 8), "#4a382b", 0, 0.6, 0.78, 0, 1.57)
        .bo(0.1, 0.5, 0.9, "#33261d", 0, 0.78, -0.05)
        .bl(0.06, BL, -0.14, 0.55, 0.92, 6)
        .bl(0.06, BL, 0.14, 0.55, 0.92, 6);
      for (const x of [-0.2, 0.2]) for (const z of [-0.35, 0.35]) q.bo(0.11, 0.3, 0.11, "#33261d", x, 0, z);
      bete = q.fin(new T.Group());
      gF.add(bete);
    }
    if (K.navette) {
      const q = new Lot();
      q.geo(new T.SphereGeometry(1, 12, 6, 0, TAU, Math.PI / 2, Math.PI / 2).scale(1, 0.8, 2.3), R, 0, 0.55, 0).bo(
        1.1,
        0.9,
        1.1,
        BL,
        0,
        0.5,
        -0.7,
      );
      rep(3, (i) => q.bo(0.55, 0.45, 0.5, "#d9b98a", (i - 1) * 0.5, 0.5, 0.7));
      bac = q.fin(new T.Group());
      gF.add(bac);
    }
  }
  /* appelé à chaque image. t : secondes */
  return (E, t, calme) => {
    const c = E.cs;
    if (!c || !c.S || !D[c.k]) {
      if (cle) range();
      return 0;
    }
    const K = D[c.k],
      k = [c.k, c.n, E.carte ? 1 : 0, E.ile.z1, ...c.S.map((s) => (s.off ? 2 : s.v >= 45 ? 1 : 0))].join();
    if (k != cle) {
      bati(E, c, K);
      cle = k;
    }
    if (calme) t = 3;
    const R0 = cote(E);
    let n = 0,
      m = 0;
    if (K.nu)
      for (const p of L) {
        const [co, fa, nb] = K.nu,
          N0 = nb + p.l * 2;
        col.set(co);
        rep(N0, (i) => {
          if (n >= 120) return;
          const s = h(i * 7 + p.i * 13),
            u = (t * (fa == "jet" ? 0.7 : 0.16) + s) % 1,
            a = s * TAU + i;
          nues.setColorAt(n, col);
          if (fa == "toit")
            pose(
              nues,
              n++,
              p.x - p.d * 0.35 + u * 1.6,
              p.y + p.H + 1.2 + u * 2.4,
              p.z + Math.sin(a) * 0.4,
              (0.3 + u * 0.75) * (1 - u * u),
            );
          else if (fa == "monte")
            pose(nues, n++, p.x + Math.cos(a) * p.d, p.y + p.H + u * 2, p.z + Math.sin(a) * p.d, 0.28 * (1 - u));
          else if (fa == "jet")
            pose(
              nues,
              n++,
              p.x - p.d - u * 1.8,
              p.y + p.H * 0.55 + u * 0.5,
              p.z + p.d * 0.4,
              (0.12 + u * 0.5) * (1 - u * u),
            );
          else if (fa == "neige")
            pose(
              nues,
              n++,
              p.x + Math.cos(a) * (p.d + 1) + Math.sin(t + a) * 0.2,
              p.y + (p.H + 2.5) * (1 - u),
              p.z + Math.sin(a * 2) * (p.d + 1),
              0.1,
            );
          else
            pose(
              nues,
              n++,
              p.x + Math.cos(a + t * 0.05) * (p.d + 0.6),
              p.y + 0.25,
              p.z + Math.sin(a + t * 0.05) * (p.d + 0.6),
              0.55 + Math.sin(t * 0.6 + i) * 0.1,
              0.28,
            );
        });
      }
    if (K.nappe) {
      /* le nuage part du large et gagne les lieux touchés, l'un après l'autre */
      const pr = Math.min(1, (c.t + 1) / c.T);
      rep(70, (i) => {
        const p = L[i % L.length],
          f = Math.min(1, pr * 1.15 * (0.55 + h(i) * 0.6)) * (p.l ? 1 : 0.82),
          x = R0.x - 6 + (p.x - R0.x + 6) * f + (h(i + 5) - 0.5) * 4.5,
          z = R0.z + (p.z - R0.z) * f + (h(i + 11) - 0.5) * 4.5;
        nues.setColorAt(n, col.set(K.nappe[i % 3 ? 0 : 1]));
        pose(
          nues,
          n++,
          x + Math.sin(t * 0.3 + i) * 0.4,
          1.6 + f * 4 + h(i + 3) * 1.6,
          z,
          0.75 + h(i + 2) * 0.7,
          0.5 + h(i) * 0.4,
        );
      });
    }
    nues.count = n;
    if (K.etin)
      for (const p of L)
        rep(3, (i) => {
          if ((t * 2.3 + h(i + p.i * 5) * 7) % 3 > 0.5) return;
          petits.setColorAt(m, col.set(K.etin));
          pose(
            petits,
            m++,
            p.x + (h(i + Math.floor(t * 3)) - 0.5) * p.d * 2,
            p.y + 0.6 + h(i * 3 + Math.floor(t * 3)) * p.H,
            p.z + p.d + 0.15,
            0.16,
            0.16,
            0.05,
          );
        });
    if (K.betes)
      for (const p of L)
        rep(5 + p.l * 3, (i) => {
          const a = t * (0.3 + h(i) * 0.5) + i * 2.4,
            r = 0.5 + h(i + 2) * 1.3;
          petits.setColorAt(m, col.set(K.betes));
          pose(petits, m++, p.x + Math.cos(a) * r, 0.1, p.z + p.d + 1.2 + Math.sin(a) * r, 0.12, 0.08, 0.2, -a);
        });
    if (K.court && L.length > 1)
      rep(5, (i) => {
        /* les messagers vont d'un lieu à l'autre */
        const a = L[i % L.length],
          b = L[(i + 1 + (i % 2)) % L.length],
          u = (t * 0.13 + h(i)) % 1,
          v = u < 0.5 ? u * 2 : 2 - u * 2,
          x = a.x + (b.x - a.x) * v,
          z = a.z + a.d + 0.7 + (b.z + b.d - a.z - a.d) * v,
          y = Math.abs(Math.sin(t * 9 + i)) * 0.08;
        petits.setColorAt(m, col.set(K.court));
        pose(petits, m++, x, 0.36 + y, z, 0.26, 0.55, 0.2);
        petits.setColorAt(m, col.set(PEAU[i % 4]));
        pose(petits, m++, x, 0.76 + y, z, 0.2, 0.22, 0.2);
        petits.setColorAt(m, col.set(BL));
        pose(petits, m++, x + 0.2, 0.52 + y, z, 0.2, 0.26, 0.04);
      });
    if (K.vague)
      rep(18, (i) => {
        const u = (t * 0.2 + h(i)) % 1;
        petits.setColorAt(m, col.set("#e4f1f6"));
        pose(
          petits,
          m++,
          E.ile.x0 * 2.2 - 2.6 + u * 1.8,
          -1.2 + Math.sin(u * Math.PI) * 0.35,
          (E.ile.z0 + (i / 18) * (E.ile.z1 - E.ile.z0 + 1)) * 2.2,
          0.5,
          0.35,
          1.7,
        );
      });
    petits.count = m;
    feux.forEach(([x, y, z], i) => {
      const a = Math.floor(t * 3 + i) % 2;
      pose(gyro, i, x + (a ? 0.25 : -0.25), y, z, 1);
    });
    gyro.count = feux.length;
    phares.children.forEach((f, i) => (f.rotation.y = Math.sin(t * 0.6 + i * 2) * 1.1 - 1.57));
    if (bete) {
      const u = t * 0.22,
        a = L[Math.floor(u) % L.length],
        b = L[(Math.floor(u) + 1) % L.length],
        v = u % 1,
        x = a.x + (b.x - a.x) * v,
        z = a.z + a.d + 1.1 + (b.z + b.d - a.z - a.d) * v;
      bete.position.set(x, 0.1 + Math.abs(Math.sin(t * 8)) * 0.16, z);
      bete.rotation.y = Math.atan2(b.x - a.x, b.z + b.d - a.z - a.d);
    }
    if (bac) {
      const v = 0.5 - Math.cos(t * 0.25) / 2;
      bac.position.set(R0.x + 3, -1.1 + Math.sin(t * 1.7) * 0.12, R0.z + 14 - v * 17);
      bac.rotation.set(Math.sin(t * 1.3) * 0.08, Math.sin(t * 0.25) > 0 ? Math.PI : 0, Math.sin(t) * 0.1);
    }
    for (const o of [nues, petits, gyro]) {
      o.instanceMatrix.needsUpdate = true;
      if (o.instanceColor) o.instanceColor.needsUpdate = true;
    }
    return 1;
  };
}
/* les crises qui ont leur scène, pour les essais */
export const SCENES = Object.keys(D);

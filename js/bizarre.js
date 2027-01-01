/* Ce qui se passe de bizarre sur la carte : les curiosités, l'agent qui se faufile, et ce que l'on se lance. Du dessin seulement.
   Un modèle n'existe que le temps de son passage : rien ne s'accumule. */
import * as T from "./trois.js";
import { N, SERV } from "./donnees.js";
import { R, B, J, V, V2, BL, G2, FE, OR, RO, MA, CI, VI, PEAU, rep, ease, Lot, groupe, vide } from "./formes.js";
import { maison, lotEn, qui } from "./lots.js";
import * as TR from "./trio.js";
import { marcheurs } from "./marcheurs.js";
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  TAU = 6.283,
  NP = 300,
  COUL = [R, J, V2, BL, "#c2409a", "#4f7be0"];
const sph = (r, x = 1, y = 1, z = 1, n = 16) => new T.SphereGeometry(r, n, (n * 0.7) | 0).scale(x, y, z),
  cone = (r, h, n = 12) => new T.ConeGeometry(r, h, n),
  cyl = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n),
  tore = (r, e, a = TAU) => new T.TorusGeometry(r, e, 8, 24, a);
/* une personne debout, tournée vers +x */
const pers = (q, x, z, c, k = 0, y = 0) =>
  q
    .bo(0.3, 0.55, 0.4, "#39466b", x, y, z)
    .cy(0.27, 0.75, c, x, y + 0.5, z, 0.2, 10)
    .bl(0.24, PEAU[k % 4], x, y + 1.48, z, 10)
    .geo(sph(0.26, 1, 0.7, 1, 10), ["#1e1512", "#6b3f22", "#d2d1cc"][k % 3], x - 0.05, y + 1.58, z);
const morceau = (p, f, x = 0, y = 0, z = 0, om = 1) => {
  const g = groupe(x, y, z, p),
    q = new Lot();
  f(q);
  q.fin(g, om);
  return g;
};

/* chaque modèle : construit dans g, rend une fonction (u : secondes, k : de 0 à 1, n : numéro de l'apparition, L : le lieu) */
const vache = (G, n) => {
  const V3 = [];
  rep(Math.min(3, n), (i) => {
    const g = groupe(0, 0, 0, G),
      c = i % 2 ? "#8a5a3c" : FE;
    morceau(g, (q) => {
      q.geo(sph(0.95, 1.45, 0.82, 0.8), BL, 0, 1.5, 0)
        .geo(sph(0.5, 1, 0.9, 0.3), c, 0.35, 1.75, 0.62)
        .geo(sph(0.55, 1, 0.8, 0.3), c, -0.6, 1.6, 0.55)
        .geo(sph(0.6, 1, 0.5, 0.9), c, -0.5, 2, 0)
        .geo(sph(0.45, 1, 0.9, 0.3), c, 0.1, 1.6, -0.62)
        .bl(0.3, RO, -0.55, 0.85, 0, 10);
      for (const x of [-0.8, 0.8])
        for (const z of [-0.38, 0.38]) q.cy(0.15, 1.1, BL, x, 0, z, 0.17, 8).cy(0.17, 0.22, FE, x, 0, z, 0.17, 8);
      q.geo(cyl(0.04, 0.05, 1.1, 6), FE, -1.42, 1.3, 0, 0, 0, 0.25).bl(0.13, c, -1.55, 0.75, 0, 8);
    });
    const t = morceau(
      g,
      (q) => {
        q.geo(cyl(0.34, 0.4, 0.8), BL, 0.25, 0.05, 0, 0, 0, -1)
          .geo(sph(0.42, 1.25, 0.85, 0.85), BL, 0.7, 0.15, 0)
          .geo(sph(0.33, 0.8, 0.75, 1.05), RO, 1.1, 0.02, 0)
          .geo(sph(0.3, 0.8, 0.6, 0.5), c, 0.62, 0.36, 0.2);
        for (const s of [-1, 1])
          q.bl(0.07, FE, 0.95, 0.3, s * 0.27, 8)
            .geo(sph(0.22, 0.5, 0.4, 1.2, 8), c, 0.45, 0.35, s * 0.45)
            .geo(cone(0.07, 0.35, 6), "#e9d9b0", 0.55, 0.62, s * 0.2)
            .bl(0.04, FE, 1.32, 0.05, s * 0.13, 6);
        q.cy(0.1, 0.2, J, 0.35, -0.55, 0, 0.14, 8);
      },
      1.15,
      1.75,
      0,
    );
    V3.push([g, t]);
  });
  return (u, k, L) =>
    V3.forEach(([g, t], i) => {
      const s = (u * 0.55 + i * 2.6) % (L.l * 2),
        a = s < L.l ? s : L.l * 2 - s,
        br = Math.sin(u * 0.5 + i * 2);
      g.position.set(a - L.l / 2, Math.abs(Math.sin(u * 3 + i)) * 0.04, (i - (V3.length - 1) / 2) * 1.7);
      g.rotation.y = s < L.l ? 0 : 3.14;
      t.rotation.z = br > 0.1 ? -0.95 + Math.sin(u * 7) * 0.07 : -0.05 + Math.sin(u * 2) * 0.05;
    });
};
const rein = (G) => {
  morceau(G, (q) => {
    q.geo(sph(2.3, 1, 1.35, 0.85, 22), "#a8332f", 0, 1.5, 0)
      .geo(sph(2.2, 1, 1.3, 0.8, 22), "#a8332f", 0.35, -1.4, 0)
      .geo(sph(1.7, 1, 1.6, 0.8, 20), "#b53b34", -0.7, 0, 0)
      .geo(cyl(0.32, 0.32, 3.2), "#4f7be0", 2.4, -1.2, 0.25, 0, 0, 0.5)
      .geo(cyl(0.34, 0.34, 2.4), J, 2.6, 0.4, 0, 0, 0, 1.3)
      .geo(cyl(0.34, 0.34, 2.4), "#c22d25", 2.6, 1, 0.1, 0, 0, 1.75)
      .geo(tore(0.5, 0.1), BL, -1.4, 3.9, 0);
    for (const s of [-1, 1]) q.bl(0.42, BL, -1.05, 1.6, s * 1.55, 12).bl(0.2, FE, -1.2, 1.65, s * 1.88, 8);
    q.geo(tore(0.55, 0.09, 3.14), FE, -1.3, 0.5, 1.5, -0.3, 0, 3.14);
  });
  const c = morceau(
    G,
    (q) =>
      rep(9, (i) =>
        q.geo(cyl(0.05, 0.05, 0.8, 5), "#d9cfae", Math.sin(i) * 0.12, -i * 0.75, 0, 0, 0, Math.sin(i * 2) * 0.2),
      ),
    0,
    -4,
    0,
  );
  return (u, k) => {
    G.position.x = -26 + k * 52;
    G.position.y = 8.5 + Math.sin(u * 0.8) * 0.7;
    G.rotation.set(Math.sin(u * 0.7) * 0.12, 0.5 + Math.sin(u * 0.3) * 0.5, Math.sin(u * 0.5) * 0.18);
    c.rotation.z = Math.sin(u * 1.3) * 0.35;
    return 1;
  };
};
const canard = (G) => {
  const g = morceau(G, (q) =>
      q
        .geo(sph(2, 1.35, 0.8, 1, 22), J, 0, 0.7, 0)
        .geo(cone(1, 1.8), J, -2.4, 1.5, 0, 0, 0, 0.9)
        .bl(1.2, J, 1.5, 2.9, 0, 20)
        .geo(sph(0.62, 1.2, 0.35, 1.1), OR, 2.65, 2.65, 0)
        .geo(sph(1.1, 1.2, 0.5, 0.35), "#e0a512", -0.3, 1.2, 1.85)
        .geo(sph(1.1, 1.2, 0.5, 0.35), "#e0a512", -0.3, 1.2, -1.85)
        .bl(0.17, FE, 2.35, 3.25, 0.62, 8)
        .bl(0.17, FE, 2.35, 3.25, -0.62, 8)
        .bl(0.06, BL, 2.45, 3.32, 0.74, 6),
    ),
    P = [];
  rep(7, (i) =>
    P.push(
      morceau(G, (q) =>
        q
          .geo(sph(0.38, 1.35, 0.8, 1), "#e8d27a", 0, 0.12, 0)
          .bl(0.25, "#e8d27a", 0.38, 0.55, 0, 10)
          .geo(cone(0.1, 0.22, 6), OR, 0.66, 0.52, 0, 0, 0, -1.57)
          .bl(0.05, FE, 0.52, 0.62, 0.17, 6)
          .bl(0.05, FE, 0.52, 0.62, -0.17, 6)
          .bo(0.35, 0.1, 0.2, MA, -0.3, 0.3, 0),
      ),
    ),
  );
  const X = (u) => -15 + u * 1.05,
    Z = (u) => Math.sin(u * 0.32) * 3.2;
  return (u) => {
    const pose = (o, v, e) => {
      o.position.set(X(v), -1.2 + Math.sin(v * 2.2 + e) * 0.1, Z(v));
      o.rotation.set(Math.sin(v * 2 + e) * 0.06, -Math.atan2(Z(v + 0.1) - Z(v), 0.105), Math.sin(v * 1.7 + e) * 0.05);
    };
    pose(g, u, 0);
    P.forEach((o, i) => pose(o, u - 3.4 - i * 1.05, i * 2));
  };
};
const dino = (G) => {
  const g = groupe(0, 0, 0, G),
    c = "#7a8f3a",
    j = [-1, 1].map((s) =>
      morceau(
        g,
        (q) => q.cy(0.17, 0.75, "#39466b", 0, -0.85, 0, 0.17, 8).bo(0.55, 0.16, 0.3, BL, 0.1, -0.95, 0),
        0,
        0.95,
        s * 0.38,
      ),
    ),
    b = morceau(g, (q) => {
      q.geo(sph(1.05, 0.95, 1.25, 0.9, 20), c, 0, 2, 0)
        .geo(sph(0.8, 0.6, 1.1, 0.75, 16), "#d6c988", 0.42, 1.95, 0)
        .geo(cone(0.62, 2.6), c, -1.6, 1.5, 0, 0, 0, 1.95)
        .geo(cyl(0.5, 0.75, 1.1), c, 0.3, 3, 0, 0, 0, -0.3)
        .geo(sph(0.62, 1.5, 0.72, 0.95), c, 0.95, 3.75, 0)
        .geo(sph(0.45, 1.4, 0.35, 0.85), "#b9c98a", 1.15, 3.35, 0);
      rep(6, (i) => q.geo(cone(0.07, 0.18, 5), BL, 1.05 + (i % 3) * 0.28, 3.5, i < 3 ? 0.33 : -0.33, 0, 3.14));
      for (const s of [-1, 1])
        q.bl(0.17, BL, 0.85, 4.12, s * 0.42, 10)
          .bl(0.09, FE, 0.93, 4.15, s * 0.55, 8)
          .geo(cyl(0.1, 0.09, 0.55, 8), c, 0.95, 2.35, s * 0.45, 0, 0, -1.1);
      rep(5, (i) => q.geo(cone(0.2, 0.42, 4), "#4f6424", -0.62 - i * 0.32, 3.1 - i * 0.42, 0, 0, 0, 0.6));
      q.bo(0.42, 0.34, 0.06, "#8fb7d6", 0.62, 2.55, 0, 1.57);
    });
  return (u, k, L) => {
    const v = 2.3,
      s = (u * v) % (L.l * 2),
      a = s < L.l ? s : L.l * 2 - s,
      p = u * 8.5;
    g.position.set(a - L.l / 2, Math.abs(Math.sin(p)) * 0.16, 0);
    g.rotation.y = s < L.l ? 0 : 3.14;
    j.forEach((o, i) => (o.rotation.z = Math.sin(p + i * 3.14) * 0.8));
    b.rotation.set(Math.sin(p) * 0.09, 0, -0.06 + Math.sin(p * 2) * 0.05);
  };
};
const robot = (G) => {
  const g = morceau(G, (q) => {
    q.bo(1.5, 0.85, 1.05, BL, 0, 0.42, 0)
      .bo(1.54, 0.16, 1.09, OR, 0, 0.95, 0)
      .bo(1.1, 0.32, 0.8, BL, -0.1, 1.25, 0)
      .bo(0.05, 0.34, 0.75, "#17264f", 0.77, 0.62, 0)
      .bl(0.08, "#7fe0ff", 0.8, 0.82, 0.2, 8, 1)
      .bl(0.08, "#7fe0ff", 0.8, 0.82, -0.2, 8, 1)
      .cy(0.03, 1.4, FE, -0.6, 1.25, 0.4, 0.03, 6)
      .fo(
        [
          [0, 0],
          [0.5, 0.17],
          [0, 0.34],
        ],
        0.04,
        R,
        -0.6,
        2.3,
        0.4,
      );
    rep(4, (i) => q.bo(0.85, 0.13, 0.85, ["#c98d63", "#b97a50"][i % 2], -0.1, 1.58 + i * 0.14, 0));
    for (const x of [-0.5, 0, 0.5])
      for (const z of [-0.55, 0.55]) q.geo(cyl(0.22, 0.22, 0.14, 14), FE, x, 0.22, z, 0, 1.57);
  });
  return (u, k, L) => {
    const r = Math.min(1.5, L.l / 3),
      a = u * 1.3,
      h = Math.floor(u / 5) % 2 ? 1 : -1;
    const b = u % 5 > 4.2;
    g.position.set(Math.cos(a) * r, 0, Math.sin(a * 1) * r * 0.8);
    g.rotation.y = -a - 1.57 + (b ? Math.sin(u * 22) * 0.35 * h : 0);
  };
};
const galion = (G) => {
  const g = morceau(G, (q) => {
    q.fo(
      [
        [-4.2, 1.9],
        [-3.6, 0.1],
        [2.9, 0],
        [4.6, 1.5],
        [-1.6, 1.25],
        [-1.9, 1.9],
      ],
      2.6,
      "#7a4a26",
      0,
      -0.2,
      -1.3,
    )
      .bo(6, 0.12, 2.64, J, 0, 0.75, 0)
      .bo(2.1, 1.05, 2.3, "#8a5a30", -2.9, 1.6, 0)
      .bo(2.2, 0.12, 2.7, J, -2.9, 2.6, 0)
      .geo(cyl(0.07, 0.12, 2.4, 6), MA, 5, 2, 0, 0, 0, -1.1);
    rep(4, (i) => {
      for (const s of [-1, 1])
        q.bo(0.42, 0.36, 0.06, FE, -1.6 + i * 1.2, 0.3, s * 1.33).geo(
          cyl(0.1, 0.1, 0.5, 8),
          "#55554f",
          -1.6 + i * 1.2,
          0.5,
          s * 1.5,
          0,
          1.57,
        );
    });
    rep(3, (i) => q.bo(0.04, 0.5, 0.55, "#ffd98a", -3.97, 1.85, -0.75 + i * 0.75, 0, 1));
    for (const [x, h] of [
      [-2.6, 5],
      [-0.2, 6.6],
      [2.1, 5.4],
    ])
      q.cy(0.1, h, MA, x, 1.1, 0, 0.06, 8).cy(0.36, 0.4, MA, x, h * 0.78 + 1, 0, 0.42, 10);
    pers(q, -3, 0.5, "#8f1f19", 0, 2.7)
      .geo(cyl(0.42, 0.42, 0.06, 14), FE, -3.03, 4.35, 0.5)
      .bo(0.4, 0.28, 0.3, FE, -3.05, 4.38, 0.5);
  });
  const V3 = [
      [-2.4, 2.6, 2.3],
      [0.05, 2.9, 3.1],
      [2.3, 2.6, 2.4],
    ].map(([x, w, h]) =>
      morceau(
        g,
        (q) =>
          q
            .geo(sph(1, 0.42, h / 2, w / 2, 18), BL, 0.3, 0, 0)
            .geo(sph(1, 0.44, h / 2.05, w / 7, 14), R, 0.31, 0, w * 0.22)
            .geo(sph(1, 0.44, h / 2.05, w / 7, 14), R, 0.31, 0, -w * 0.22)
            .geo(cyl(0.07, 0.07, w + 0.5, 8), MA, 0, h / 2, 0, 0, 1.57)
            .geo(cyl(0.07, 0.07, w + 0.3, 8), MA, 0, -h / 2, 0, 0, 1.57),
        x,
        h * 1.55,
        0,
        0,
      ),
    ),
    f = morceau(
      g,
      (q) =>
        q
          .bo(1.3, 0.75, 0.04, FE, -0.65, 0, 0)
          .geo(sph(0.2, 1, 0.8, 0.3, 8), BL, -0.65, 0.42, 0.02)
          .geo(cone(0.07, 0.25, 5), OR, -0.42, 0.38, 0.04, 0, 0, -1.57),
      -0.2,
      7.4,
      0,
      0,
    );
  return (u, k, L) => {
    g.position.set(-24 + k * 48, -0.75 + Math.sin(u * 1.1) * 0.14, 0);
    g.rotation.set(Math.sin(u * 0.9) * 0.05, 0, Math.sin(u * 1.1) * 0.035);
    V3.forEach((v, i) => (v.scale.x = 1 + Math.sin(u * 1.4 + i) * 0.12));
    f.rotation.y = Math.sin(u * 4) * 0.3;
    for (const t0 of [8, 15, 22]) {
      const s = u - t0;
      if (s > 0 && s < 1.6)
        L.jet(
          18,
          (i) => {
            const a = i * 2.4;
            return [
              g.position.x + Math.cos(a) * s * 0.8 * (i % 4) * 0.4,
              0.6 + s * (4 + (i % 3)) - s * s * 3.4,
              1.4 + s * (4 + (i % 5) * 0.7),
            ];
          },
          s,
          1.6,
        );
    }
  };
};
const sousmarin = (G) => {
  const g = morceau(G, (q) => {
      q.geo(sph(1.45, 2.3, 0.92, 0.95, 24), OR, 0, 0, 0)
        .geo(sph(1.46, 2.3, 0.4, 0.96, 24), "#b9561b", 0, -0.5, 0)
        .fo(
          [
            [-1.1, 0],
            [1, 0],
            [0.7, 1.5],
            [-0.8, 1.5],
          ],
          1,
          OR,
          0.2,
          1,
          -0.5,
        )
        .cy(0.42, 0.2, "#b9561b", 0.2, 2.5, 0)
        .bo(0.9, 1.5, 0.1, "#b9561b", -2.9, -0.1, 0)
        .bo(0.8, 0.1, 2.4, "#b9561b", -2.9, 0.1, 0)
        .fo(
          [
            [0, 0],
            [1.1, 0],
            [1.1, 0.65],
            [0, 0.65],
          ],
          0.05,
          B,
          -1.6,
          2.6,
          0,
        )
        .cy(0.03, 1.6, FE, -0.5, 2.4, 0, 0.03, 6);
      rep(4, (i) => {
        for (const s of [-1, 1])
          q.geo(tore(0.27, 0.07), J, -1.4 + i * 0.95, 0.3, s * 1.3).geo(
            cyl(0.24, 0.24, 0.06),
            "#bfe0f2",
            -1.4 + i * 0.95,
            0.3,
            s * 1.3,
            0,
            1.57,
          );
      });
    }),
    c = morceau(
      g,
      (q) => {
        pers(q, 0, 0, BL, 1)
          .cy(0.27, 0.16, "#17264f", 0, 1.68, 0, 0.3, 12)
          .geo(cyl(0.05, 0.09, 0.55, 8), J, 0.4, 1.4, 0.12, 0, 0, -1.57);
      },
      0.2,
      1.6,
      0,
    ),
    p = morceau(
      g,
      (q) => q.cy(0.07, 1.1, G2, 0, 0, 0, 0.07, 8).geo(cyl(0.11, 0.11, 0.4, 10), G2, 0.12, 1.12, 0, 0, 0, 1.57),
      0.75,
      2.3,
      0,
    ),
    h = groupe(0, 0, 0, G);
  return (u, k, L) => {
    const m = u < 3 ? ease(u / 3) : u > 25 ? 1 - ease(lim((u - 25) / 2.6)) : 1;
    g.position.set(-3 + u * 0.22, -3.9 + m * 3.15 + Math.sin(u * 1.4) * 0.08 * m, 0);
    g.rotation.z = u < 3 ? 0.28 * (1 - m) : u > 25 ? -0.3 * (1 - m) : Math.sin(u) * 0.02;
    const o = ease(lim((u - 5) / 1.2)) * (1 - ease(lim((u - 22) / 1.2)));
    c.position.y = 0.6 + o * 1.75;
    c.rotation.y = Math.sin(u * 0.9) * 1.6;
    p.rotation.y = u * 1.1;
    const s = u - 1.4;
    if (s > 0 && s < 2.4)
      L.jet(
        40,
        (i) => {
          const a = i * 2.4,
            r = (1.4 + (i % 5) * 0.3) * (1 + s * 0.4);
          return [g.position.x + Math.cos(a) * r * 1.7, -1 + s * (3 + (i % 4)) - s * s * 2.6, Math.sin(a) * r];
        },
        s,
        2.4,
        1,
      );
  };
};
const iceberg = (G, n) => {
  const g = morceau(G, (q) => {
      q.geo(new T.SphereGeometry(2.6, 7, 4).scale(1.5, 0.42, 1.15), "#e6f3fa", 0, 0, 0)
        .geo(new T.SphereGeometry(1.2, 7, 4).scale(1, 1.3, 1), "#d3e9f5", -1.9, 1.1, -0.6)
        .geo(new T.SphereGeometry(0.7, 7, 4), BL, -1.5, 2.3, -0.5)
        .geo(new T.SphereGeometry(2.4, 7, 4).scale(1.7, 0.3, 1.3), "#8fc4de", 0, -0.55, 0);
      if (n > 2) q.bo(0.6, 0.5, 0.35, R, 2, 1, -0.7).bo(0.5, 0.4, 0.3, B, 2.1, 1.5, -0.7);
    }),
    M = [0, 1, 2].map((i) => {
      const m = groupe([-0.3, 1.2, 2.5][i], 1.02, [1.3, -0.7, 0.8][i], g);
      const a = [-1, 1].map((s) =>
        morceau(m, (q) => q.geo(sph(0.32, 0.35, 1, 0.18, 8), "#1d2430", 0, -0.28, 0), 0, 1.05, s * 0.38),
      );
      morceau(m, (q) =>
        q
          .geo(sph(0.42, 0.95, 1.45, 1), "#1d2430", 0, 0.68, 0)
          .geo(sph(0.35, 0.8, 1.35, 0.9), BL, 0.14, 0.62, 0)
          .bl(0.3, "#1d2430", 0, 1.42, 0, 12)
          .geo(sph(0.12, 0.7, 1, 1, 8), BL, 0.2, 1.46, 0.12)
          .geo(sph(0.12, 0.7, 1, 1, 8), BL, 0.2, 1.46, -0.12)
          .bl(0.05, FE, 0.29, 1.5, 0.13, 6)
          .bl(0.05, FE, 0.29, 1.5, -0.13, 6)
          .geo(cone(0.08, 0.3, 6), OR, 0.4, 1.38, 0, 0, 0, -1.57)
          .bo(0.35, 0.08, 0.22, OR, 0.1, 0, 0.17)
          .bo(0.35, 0.08, 0.22, OR, 0.1, 0, -0.17),
      );
      m.scale.setScalar(i == 1 ? 1.15 : 0.95);
      return [m, a];
    });
  return (u) => {
    g.position.set(-13 + u * 0.8, -0.9 + Math.sin(u * 1.1) * 0.12, 0);
    g.rotation.set(Math.sin(u * 0.8) * 0.05, 0.35 + Math.sin(u * 0.25) * 0.3, Math.sin(u) * 0.05);
    M.forEach(([m, a], i) => {
      const s = (u + i * 0.55) % 4.2,
        h = s < 0.6 ? Math.sin((s / 0.6) * 3.14) : 0;
      m.position.y = 0.98 + h * 0.8;
      m.rotation.set(Math.sin(u * 4 + i) * 0.12, Math.sin(u * 0.7 + i * 2) * 0.9 - 0.6, 0);
      a.forEach((o, j) => (o.rotation.x = (j ? -1 : 1) * (0.15 + h * 1.5 + Math.max(0, Math.sin(u * 9)) * 0.2)));
    });
  };
};
const soucoupe = (G) => {
  const g = morceau(G, (q) => {
      q.geo(sph(2.6, 1, 0.22, 1, 30), "#9fb0c4", 0, 0, 0)
        .geo(sph(1.25, 1, 0.8, 1, 20), "#bfe0f2", 0, 0.35, 0)
        .geo(tore(2.2, 0.12), "#5b6c86", 0, -0.05, 0, 0, 1.57)
        .cy(0.8, 0.2, "#5b6c86", 0, -0.72, 0, 1);
      pers(q, 0, 0, V, 2, -0.35);
    }),
    f = [];
  rep(10, (i) =>
    f.push(
      morceau(
        g,
        (q) => q.bl(0.17, [R, J, V2, BL][i % 4], 0, 0, 0, 8, 1),
        Math.cos(i * 0.628) * 2.35,
        -0.12,
        Math.sin(i * 0.628) * 2.35,
        0,
      ),
    ),
  );
  const r = new T.Mesh(
    new T.ConeGeometry(1.9, 6.6, 24, 1, true),
    new T.MeshBasicMaterial({
      color: "#fff3b8",
      transparent: true,
      opacity: 0.3,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  );
  r.position.y = -3.9;
  g.add(r);
  const d = morceau(G, (q) =>
    q.bo(1.05, 2, 0.9, R, 0, 0, 0).bo(0.8, 1.1, 0.05, "#17264f", 0, 0.7, 0.47).bo(0.8, 0.2, 0.05, FE, 0, 0.25, 0.47),
  );
  rep(6, (i) =>
    morceau(
      d,
      (q) => q.bo(0.16, 0.26, 0.05, [J, BL, OR][i % 3], -0.26 + (i % 3) * 0.26, 0.85 + ((i / 3) | 0) * 0.42, 0.51),
      0,
      0,
      0,
      0,
    ),
  );
  return (u, k) => {
    const e = u < 3 ? 1 - ease(u / 3) : u > 22.5 ? ease(lim((u - 22.5) / 3)) : 0;
    g.position.set(Math.sin(u * 0.7) * 0.7 + e * 22, 7.6 + Math.sin(u * 1.3) * 0.35 + e * 9, -e * 20);
    g.rotation.set(Math.sin(u) * 0.08, u * 0.6, Math.cos(u * 0.8) * 0.08);
    f.forEach((o, i) => o.scale.setScalar(0.6 + 0.7 * Math.max(0, Math.sin(u * 7 + i * 1.25))));
    r.visible = u > 3 && u < 22.5;
    const m = u < 4 ? 0 : u < 22.5 ? 0.5 + Math.sin((u - 4) * 0.55) * 0.5 * lim((u - 4) / 3) : 0;
    d.position.set(
      g.position.x * (u < 22.5 && u > 3 ? 1 : 0),
      u > 22.5 ? Math.max(0, 3 - (u - 22.5) * (u - 22.5) * 5) : (lim(u - 4, 0, 3) / 3) * (1.2 + m * 2.2),
      0,
    );
    d.rotation.set(0, u > 4 ? u * 0.9 : 0, u > 4 && u < 22.5 ? Math.sin(u * 1.2) * 0.3 : 0);
  };
};
const gelule = (G) => {
  const g = groupe(0, 0, 0, G);
  morceau(g, (q) => {
    q.geo(new T.SphereGeometry(2, 24, 12, 0, TAU, 0, 1.571), R, 0, 2, 0)
      .geo(cyl(2, 2, 2, 24), R, 0, 1, 0)
      .geo(cyl(2.02, 2.02, 2, 24), BL, 0, -1, 0)
      .geo(new T.SphereGeometry(2.02, 24, 12, 0, TAU, 1.571, 1.571), BL, 0, -2, 0)
      .geo(tore(2.02, 0.07), "#e4e2db", 0, 0, 0, 0, 1.57)
      .bo(1.5, 0.95, 1.5, "#b98a4e", 0, -6.6, 0)
      .bo(1.65, 0.15, 1.65, MA, 0, -5.75, 0);
    for (const a of [-0.65, 0.65])
      for (const b of [-0.65, 0.65]) q.geo(cyl(0.03, 0.03, 2.1, 5), FE, a * 1.2, -4.75, b * 1.2);
    pers(q, -0.3, 0.25, B, 0, -6.3);
    pers(q, 0.35, -0.2, VI, 1, -6.3);
  });
  const f = morceau(g, (q) => q.geo(cone(0.28, 1, 10), J, 0, 0, 0, 0, 0, 0, 1), 0, -4.6, 0, 0);
  return (u, k, L) => {
    g.position.set(-24 + k * 48, 11 + Math.sin(u * 0.5) * 0.9, 0);
    g.rotation.set(Math.sin(u * 0.8) * 0.05, u * 0.15, Math.sin(u * 0.6) * 0.05);
    const s = u % 3.5;
    f.scale.set(1, s < 1 ? 1.3 + Math.sin(u * 30) * 0.3 : 0.01, 1);
    const X = g.position.x;
    L.jet(
      22,
      (i) => {
        const q = ((u * 0.45 + i / 22) % 1) * 2.6;
        return [X - q * 0.6 + Math.sin(i * 7) * q * 0.7, g.position.y - 6.2 - q * 2.1, Math.cos(i * 5) * q * 0.8];
      },
      0.2,
      2,
      [B, R, FE],
    );
  };
};
const glacier = (G) => {
  const g = morceau(G, (q) => {
      q.bo(3, 1.7, 1.5, RO, -0.2, 0.45, 0)
        .bo(3.04, 0.25, 1.54, BL, -0.2, 1.1, 0)
        .bo(1, 1.1, 1.45, BL, 1.75, 0.45, 0)
        .bo(0.06, 0.6, 1.2, "#6f8bb5", 2.25, 0.9, 0)
        .bo(1.6, 0.8, 0.05, "#17264f", -0.3, 1.15, 0.77)
        .geo(cyl(0.5, 0.05, 1.5), "#d9a05a", -0.4, 3.1, 0)
        .bl(0.55, BL, -0.4, 4.05, 0, 14)
        .bl(0.5, RO, -0.4, 4.65, 0, 14)
        .bl(0.12, R, -0.4, 5.2, 0, 8);
      rep(5, (i) => q.bo(0.36, 0.1, 0.7, i % 2 ? BL : R, -1 + i * 0.36, 2.05, 1));
      for (const x of [-1.1, 1.6])
        for (const z of [-0.72, 0.72])
          q.geo(cyl(0.36, 0.36, 0.2, 16), FE, x, 0.36, z, 0, 1.57).geo(
            cyl(0.16, 0.16, 0.23, 10),
            BL,
            x,
            0.36,
            z,
            0,
            1.57,
          );
    }),
    p = groupe(0, 0, 0, G),
    b = morceau(p, (q) => {
      pers(q, 0, 0, BL, 0);
      for (const s of [-1, 1])
        q.geo(cone(0.12, 0.4, 8), "#d9a05a", 0.42, 1.15, s * 0.35, 0, 0, 3.14).bl(
          0.15,
          s > 0 ? RO : BL,
          0.42,
          1.42,
          s * 0.35,
          8,
        );
      q.cy(0.2, 0.2, BL, 0, 1.72, 0, 0.24, 10);
    });
  return (u, k, L) => {
    const f = (s0) => {
        const s = (((s0 * 1.7) % (L.l * 2)) + L.l * 2) % (L.l * 2);
        return s < L.l ? [s - L.l / 2, 0] : [L.l * 1.5 - s, 1];
      },
      [a, r] = f(u),
      [c, d] = f(u - 1.9);
    g.position.set(a, Math.abs(Math.sin(u * 9)) * 0.09, 0);
    g.rotation.set(Math.sin(u * 9) * 0.05, r ? 3.14 : 0, 0);
    p.position.set(c, Math.abs(Math.sin(u * 11)) * 0.2, 0.3);
    p.rotation.y = d ? 3.14 : 0;
    b.rotation.z = -0.2;
  };
};
const phoque = (G) => {
  const c = "#5d6b7a",
    g = morceau(G, (q) =>
      q
        .geo(sph(1, 1.8, 0.72, 0.95, 20), c, -0.3, 0.7, 0)
        .geo(sph(0.7, 1, 1.1, 0.95, 16), c, 1.05, 1.15, 0)
        .geo(sph(0.8, 1.2, 0.4, 0.7, 14), "#9aa7b3", 0.3, 0.42, 0)
        .geo(sph(0.5, 1, 0.2, 0.45, 10), c, -2.15, 0.35, 0.38, 0.5)
        .geo(sph(0.5, 1, 0.2, 0.45, 10), c, -2.15, 0.35, -0.38, -0.5),
    ),
    t = morceau(
      g,
      (q) => {
        q.geo(sph(0.52, 1.05, 1, 0.95, 16), c, 0, 0.3, 0)
          .geo(sph(0.24, 1, 0.75, 1.25, 10), "#9aa7b3", 0.45, 0.22, 0)
          .bl(0.09, FE, 0.68, 0.32, 0, 8);
        for (const s of [-1, 1]) q.bl(0.09, FE, 0.4, 0.48, s * 0.27, 8).bo(0.02, 0.02, 0.55, BL, 0.55, 0.18, s * 0.35);
      },
      1.3,
      1.85,
      0,
    ),
    a = [-1, 1].map((s) =>
      morceau(g, (q) => q.geo(sph(0.5, 0.55, 0.18, 1.2, 10), c, 0, 0, s * 0.4), 0.7, 0.55, s * 0.6),
    ),
    b = morceau(G, (q) => {
      rep(6, (i) => q.geo(new T.SphereGeometry(0.55, 6, 14, i * 1.047, 1.05), [R, BL, B][i % 3], 0, 0, 0));
    });
  morceau(G, (q) =>
    q
      .bo(4.6, 0.03, 0.14, BL, 0, 0.02, 1.6)
      .bo(4.6, 0.03, 0.14, BL, 0, 0.02, -1.6)
      .bo(0.14, 0.03, 3.2, BL, -2.6, 0.02, 0)
      .cy(0.06, 1.9, FE, -2.9, 0, 1.5, 0.06, 6)
      .bo(0.08, 0.8, 1.1, B, -2.9, 1.6, 1.5)
      .bo(0.1, 0.42, 0.4, BL, -2.88, 1.8, 1.5),
  );
  return (u) => {
    const s = u % 6,
      h = s > 4.2 && s < 5.4 ? Math.sin(((s - 4.2) / 1.2) * 3.14) : 0,
      o = Math.sin(u * 2.4) * 0.13;
    t.rotation.z = 0.55 + o * 0.5;
    g.rotation.x = o * 0.25;
    b.position.set(1.95 + o * 0.5, 3.55 + h * 2.4, o * 0.7);
    b.rotation.set(u * 2, u * 3, 0);
    a.forEach((z, i) => (z.rotation.x = (i ? -1 : 1) * (h ? 0.5 + Math.abs(Math.sin(u * 16)) * 0.8 : 0.1)));
  };
};
const pieuvre = (G) => {
  const c = "#8e3f8a",
    g = morceau(G, (q) => {
      q.geo(sph(2, 1, 1.15, 1, 22), c, 0, 1.6, 0).geo(sph(1.7, 1.15, 0.6, 1.15, 18), c, 0, 0.1, 0);
      for (const s of [-1, 1]) q.bl(0.5, BL, s * 0.75, 1.4, 1.75, 14).bl(0.24, FE, s * 0.75, 1.4, 2.18, 10);
      rep(7, (i) =>
        q.geo(
          sph(0.22, 1, 1, 0.4, 8),
          "#b566b0",
          Math.sin(i * 2.1) * 1.3,
          2.4 + (i % 3) * 0.4,
          Math.cos(i * 2.1) * 1.3,
        ),
      );
    }),
    B8 = [];
  rep(8, (i) => {
    const a = i * 0.785 + 0.2,
      S = [];
    let p = groupe(Math.cos(a) * 1.9, 0, Math.sin(a) * 1.9, G);
    p.rotation.y = -a;
    for (let j = 0; j < 6; j++) {
      const r = 0.42 - j * 0.055,
        e = morceau(
          p,
          (q) =>
            q
              .geo(cyl(r - 0.05, r, 1, 10), c, 0, 0.5, 0)
              .bl(r - 0.04, c, 0, 1, 0, 10)
              .bl(r * 0.42, "#e0a6dc", -r * 0.8, 0.35, 0, 6)
              .bl(r * 0.42, "#e0a6dc", -r * 0.8, 0.75, 0, 6),
          0,
          j ? 0.95 : 0,
          0,
        );
      S.push(e);
      p = e;
    }
    if (i % 2)
      morceau(p, (q) =>
        [
          () =>
            q
              .geo(cone(0.5, 1.2, 14), OR, 0, 1.4, 0)
              .geo(cyl(0.36, 0.42, 0.2, 14), BL, 0, 1.45, 0)
              .bo(1, 0.08, 1, OR, 0, 0.8, 0),
          () =>
            q.cy(0.04, 1.4, FE, 0, 0.9, 0, 0.04, 6).geo(new T.SphereGeometry(1.1, 14, 6, 0, TAU, 0, 1.2), R, 0, 1.5, 0),
          () =>
            q
              .bo(1, 0.12, 1, B, 0, 1.2, 0)
              .bo(0.12, 1.2, 1, B, -0.5, 1.2, 0)
              .cy(0.06, 0.6, FE, 0, 0.6, 0)
              .cy(0.45, 0.08, FE, 0, 0.55, 0),
          () => q.bo(1.2, 0.85, 0.1, BL, 0, 1.1, 0).bo(1, 0.12, 0.12, R, 0, 1.6, 0).bo(0.7, 0.1, 0.12, FE, 0, 1.35, 0),
        ][i >> 1](),
      );
    B8.push(S);
  });
  return (u, k, L) => {
    const m = u < 3 ? ease(u / 3) : u > 27 ? 1 - ease(lim((u - 27) / 2.6)) : 1;
    G.position.y = -6.6 + m * 5.4;
    g.rotation.y = Math.sin(u * 0.5) * 0.4;
    g.scale.y = 1 + Math.sin(u * 2) * 0.04;
    B8.forEach((S, i) =>
      S.forEach(
        (e, j) =>
          (e.rotation.z = (j ? -0.02 : -0.75) + Math.sin(u * 1.7 + i * 1.3 - j * 0.55) * 0.24 * (i % 2 ? 0.7 : 1.1)),
      ),
    );
    if (u < 3.5)
      L.jet(
        40,
        (i) => {
          const a = i * 2.4,
            r = 2.5 + (i % 5) * 0.4;
          return [Math.cos(a) * r, 3 + Math.sin(u * 2) * 2 - (i % 7) * 0.5, Math.sin(a) * r];
        },
        u * 0.5,
        2.4,
        1,
      );
  };
};
const trombe = (G) => {
  const A = [],
    F = [];
  rep(11, (i) =>
    A.push(
      morceau(
        G,
        (q) =>
          q.geo(tore(0.5 + i * i * 0.028 + i * 0.1, 0.17 + i * 0.02), i % 2 ? "#d6e9f2" : "#a9cfe0", 0, 0, 0, 0, 1.57),
        0,
        -1 + i * 0.95,
        0,
        0,
      ),
    ),
  );
  rep(9, (i) =>
    F.push(
      morceau(G, (q) =>
        q
          .geo(sph(0.3, 1.7, 0.7, 0.4, 10), i % 2 ? "#c4ccd6" : "#8fb0c9", 0, 0, 0)
          .geo(cone(0.28, 0.42, 4).scale(1, 1, 0.3), "#7d93ad", -0.62, 0, 0, 0, 0, -1.57)
          .bl(0.05, FE, 0.35, 0.06, 0.1, 6),
      ),
    ),
  );
  return (u, k, L) => {
    const m = ease(lim(u / 2.5)) * (1 - ease(lim((u - 21) / 2.6)));
    G.position.x = L.x - 7 + u * 0.6;
    A.forEach((o, i) => {
      o.position.x = Math.sin(u * 2.2 + i * 0.5) * 0.1 * i;
      o.position.z = Math.cos(u * 1.9 + i * 0.5) * 0.09 * i;
      o.scale.set(m * (1 + Math.sin(u * 6 + i) * 0.06) + 0.01, m * (1 + Math.sin(u * 6 + i) * 0.06) + 0.01, 1);
      o.rotation.y = u * 4;
    });
    F.forEach((o, i) => {
      const h = (u * 0.9 + i * 1.13) % 9.5,
        r = (0.9 + h * h * 0.03 + h * 0.12) * m,
        a = u * (4 - h * 0.18) + i * 2.1;
      o.visible = m > 0.2;
      o.position.set(Math.cos(a) * r, -0.6 + h, Math.sin(a) * r);
      o.rotation.set(Math.sin(u * 9 + i) * 0.5, -a - 1.57, 0.3);
    });
    L.jet(
      36,
      (i) => {
        const a = i * 2.4 + u * 3,
          s = (u * 1.4 + i / 36) % 1;
        return [Math.cos(a) * (1.2 + s * 2.4), -1 + s * 2.6 - s * s * 2.4, Math.sin(a) * (1.2 + s * 2.4)];
      },
      1 - m * 0.8,
      2,
      1,
    );
  };
};
const lama = (G, n) => {
  const g = groupe(0, 0, 0, G),
    c = "#ead9bd",
    j = [];
  for (const x of [-0.6, 0.6])
    for (const z of [-0.28, 0.28])
      j.push(morceau(g, (q) => q.cy(0.13, 1.15, c, 0, -1.15, 0, 0.17, 8).cy(0.14, 0.14, FE, 0, -1.18, 0), x, 1.15, z));
  morceau(g, (q) => {
    q.geo(sph(0.85, 1.35, 0.8, 0.75, 18), c, 0, 1.55, 0);
    rep(12, (i) =>
      q.bl(0.34, i % 2 ? c : "#dfcaa6", Math.sin(i * 2.4) * 0.8, 1.7 + Math.cos(i) * 0.25, Math.cos(i * 2.4) * 0.45, 8),
    );
    q.bl(0.26, c, -1.2, 1.75, 0, 8).bo(1, 0.12, 1.45, R, -0.05, 2.2, 0).bo(0.7, 0.13, 1.47, J, -0.05, 2.2, 0);
    for (const s of [-1, 1])
      q.bo(0.95, 0.6, 0.1, R, -0.05, 1.65, s * 0.72).bo(0.6, 0.2, 0.12, J, -0.05, 1.85, s * 0.72);
  });
  const t = morceau(
    g,
    (q) => {
      q.geo(cyl(0.24, 0.34, 1.5, 10), c, 0.1, 0.6, 0, 0, 0, -0.1)
        .geo(sph(0.4, 1.15, 0.95, 0.9, 14), c, 0.3, 1.5, 0)
        .geo(sph(0.24, 1.2, 0.8, 0.9, 10), "#f6ecd9", 0.7, 1.4, 0)
        .bl(0.3, "#dfcaa6", 0.15, 1.85, 0, 10);
      for (const s of [-1, 1]) q.geo(cone(0.09, 0.48, 7), c, 0.12, 2.12, s * 0.2).bl(0.08, FE, 0.5, 1.62, s * 0.29, 8);
      q.geo(tore(0.3, 0.07), V2, 0.14, 0.75, 0, 0, 1.57);
    },
    0.95,
    1.8,
    0,
  );
  return (u, k, L) => {
    const s = (u * 1.05) % (L.l * 2),
      a = s < L.l ? s : L.l * 2 - s,
      p = u * 5,
      w = u % 7 > 5;
    g.position.set(a - L.l / 2, Math.abs(Math.sin(p)) * 0.05, 0);
    g.rotation.y = s < L.l ? 0 : 3.14;
    j.forEach((o, i) => (o.rotation.z = Math.sin(p + (i == 0 || i == 3 ? 0 : 3.14)) * 0.5));
    t.rotation.set(0, w ? Math.sin(u * 3) * 0.9 : 0, Math.sin(p) * 0.05);
  };
};
const bonhomme = (G, n) => {
  const g = morceau(G, (q) => {
      q.bl(1.15, BL, 0, 0.95, 0, 20)
        .bl(0.85, BL, 0, 2.4, 0, 18)
        .geo(cone(0.12, 0.7, 8), OR, 0.75, 3.6, 0, 0, 0, -1.57)
        .cy(0.62, 0.1, FE, 0, 4.1, 0, 0.62, 18)
        .cy(0.42, 0.7, FE, 0, 4.15, 0, 0.42, 18)
        .geo(tore(0.62, 0.16), R, 0, 3.05, 0, 0, 1.57)
        .bo(0.2, 0.9, 0.3, R, 0.62, 2.2, 0.35);
      rep(3, (i) => q.bl(0.09, FE, 0.84 - i * 0.02, 2.05 + i * 0.32, 0, 8));
      for (const s of [-1, 1]) q.geo(cyl(0.05, 0.07, 1.4, 6), MA, 0.1, 2.7, s * 1.25, 0, s * 1.1);
    }),
    t = morceau(g, (q) => {
      q.bl(0.6, BL, 0, 3.6, 0, 16);
      if (n > 1) q.bo(0.1, 0.24, 1, FE, 0.55, 3.68, 0);
      else q.bl(0.09, FE, 0.52, 3.75, 0.22, 8).bl(0.09, FE, 0.52, 3.75, -0.22, 8);
    }),
    v = morceau(G, (q) =>
      q
        .cy(0.5, 0.12, FE, 2.7, 0, 0)
        .cy(0.06, 1.7, G2, 2.7, 0.1, 0, 0.06, 8)
        .geo(tore(0.8, 0.06), G2, 2.7, 2.3, 0, 1.57),
    ),
    h = morceau(
      G,
      (q) =>
        rep(4, (i) =>
          q.geo(
            new T.BoxGeometry(0.05, 0.75, 0.26),
            B,
            0,
            Math.cos(i * 1.57) * 0.4,
            Math.sin(i * 1.57) * 0.4,
            0,
            i * 1.57,
          ),
        ),
      2.7,
      2.3,
      0,
    ),
    e = morceau(G, (q) => q.cy(1.7, 0.03, "#a9d3e6", 0, 0.01, 0, 1.7, 24), 0, 0, 0, 0);
  return (u, k, L) => {
    h.rotation.x = u * 18;
    const f = k * 0.22;
    g.scale.set(1 + f * 0.5, 1 - f, 1 + f * 0.5);
    g.rotation.z = Math.sin(u * 2.2) * 0.03;
    t.rotation.y = Math.sin(u * 0.9) * 0.25;
    e.scale.set(0.5 + k * 0.9, 1, 0.5 + k * 0.9);
    L.jet(
      12,
      (i) => {
        const s = (u * 0.7 + i / 12) % 1;
        return [Math.cos(i * 2.4) * (1 + (i % 3) * 0.1), 1 + (i % 4) * 0.7 - s * s * 2, Math.sin(i * 2.4)];
      },
      0.9,
      2,
      ["#a9d3e6"],
    );
    L.jet(
      10,
      (i) => {
        const s = (u * 0.8 + i / 10) % 1;
        return [2.5 - s * 2.6, 2.3 + Math.sin(i * 3) * 0.6, Math.cos(i * 3) * 0.6];
      },
      1,
      2,
      1,
    );
  };
};
const litvole = (G) => {
  const g = morceau(G, (q) => {
      q.bo(3.4, 0.25, 1.6, G2, 0, 0, 0)
        .bo(3.2, 0.35, 1.5, BL, 0, 0.25, 0)
        .bo(2, 0.42, 1.56, B, -0.45, 0.28, 0)
        .bo(0.6, 0.25, 1.1, "#e9f2f8", 1.3, 0.6, 0)
        .bo(0.12, 1.2, 1.6, "#8d8b85", 1.75, -0.1, 0)
        .bo(0.12, 0.8, 1.6, "#8d8b85", -1.75, -0.1, 0)
        .bl(0.33, PEAU[1], 1.15, 0.95, 0, 12)
        .geo(sph(0.35, 1, 0.8, 1, 10), "#3a2418", 1.28, 1.02, 0);
      for (const x of [-1.5, 1.5])
        for (const z of [-0.65, 0.65])
          q.cy(0.05, 0.5, FE, x, -0.5, z).geo(cyl(0.16, 0.16, 0.1, 10), FE, x, -0.5, z, 0, 1.57);
    }),
    d = morceau(g, (q) => q.geo(sph(0.5, 1.5, 0.5, 1, 12), B, -0.4, 0.72, 0)),
    b = morceau(g, (q) =>
      rep(20, (i) => {
        const a = i * 2.4,
          r = Math.sqrt(i) * 0.48,
          y = 6.2 + Math.cos(i * 1.7) * 0.5 - r * 0.35;
        q.geo(sph(0.55, 1, 1.18, 1, 12), COUL[i % 6], Math.cos(a) * r, y, Math.sin(a) * r).geo(
          new T.CylinderGeometry(0.015, 0.015, y - 1.6, 4),
          FE,
          Math.cos(a) * r * 0.6,
          (y + 0.9) / 2 + 0.2,
          Math.sin(a) * r * 0.6,
          0,
          0,
          Math.cos(a) * r * 0.09,
        );
      }),
    );
  return (u, k) => {
    g.position.set(-22 + k * 44, 7 + Math.sin(u * 0.7) * 0.8, 0);
    g.rotation.set(Math.sin(u * 0.9) * 0.06, 0.4, Math.sin(u * 0.75) * 0.09);
    b.rotation.set(Math.sin(u * 0.8) * 0.08, 0, Math.cos(u * 0.9) * 0.08);
    d.scale.y = 1 + Math.sin(u * 1.6) * 0.35;
  };
};
const crabe = (G) => {
  const c = "#d1472c",
    g = morceau(G, (q) => {
      q.geo(sph(1.4, 1.05, 0.62, 1.35, 22), c, 0, 1.35, 0).geo(sph(1.1, 1, 0.4, 1.3, 16), "#e9b48a", 0.25, 0.95, 0);
      rep(6, (i) =>
        q.bl(0.13, "#f0b08a", Math.sin(i * 2) * 0.6, 2.05 - Math.abs((i % 3) - 1) * 0.15, (i - 2.5) * 0.45, 8),
      );
      for (const s of [-1, 1])
        q.cy(0.08, 0.75, c, 1, 1.7, s * 0.45, 0.08, 8)
          .bl(0.24, BL, 1, 2.55, s * 0.45, 10)
          .bl(0.12, FE, 1.2, 2.6, s * 0.45, 8);
      q.cy(0.12, 0.45, J, -0.8, 2, 0, 0.12, 8).geo(tore(0.22, 0.06), J, -0.8, 2.6, 0);
    }),
    j = [],
    p = [];
  for (const s of [-1, 1]) {
    rep(3, (i) => {
      const o = groupe(-0.7 + i * 0.6, 1.1, s * 1.4, g);
      morceau(o, (q) =>
        q
          .geo(cyl(0.1, 0.14, 1.3, 8), c, 0, 0.15, s * 0.55, 0, s * 1.2)
          .geo(cyl(0.05, 0.11, 1.2, 8), "#a8341d", 0, -0.25, s * 1.35, 0, s * -0.35),
      );
      j.push(o);
    });
    const o = groupe(1, 1.3, s * 1.25, g);
    morceau(o, (q) => q.geo(cyl(0.16, 0.18, 1.1, 8), c, 0.45, 0.15, s * 0.3, 0, 0, -1.1));
    const a = groupe(1.05, 0.45, s * 0.35, o);
    morceau(a, (q) =>
      q.geo(sph(0.55, 1.2, 0.5, 0.8, 12), c, 0.35, 0, 0).geo(cone(0.24, 0.8, 8), c, 1.15, 0.02, 0.2, 0, 0, -1.57),
    );
    const b = morceau(a, (q) => q.geo(cone(0.17, 0.75, 8), "#a8341d", 0.5, 0, -0.18, 0, 0, -1.57), 0.4, 0, 0);
    p.push([o, b, s]);
  }
  return (u, k, L) => {
    const s = (u * 1.5) % (L.l * 2),
      a = s < L.l ? s : L.l * 2 - s;
    g.position.set(a - L.l / 2, Math.abs(Math.sin(u * 9)) * 0.08, 0);
    g.rotation.y = -1.57;
    j.forEach((o, i) => {
      o.rotation.x = Math.sin(u * 11 + i * 1.9) * 0.24;
      o.rotation.y = Math.cos(u * 11 + i * 1.9) * 0.2;
    });
    p.forEach(([o, b, z], i) => {
      o.rotation.z = 0.25 + Math.sin(u * 2 + i * 1.6) * 0.35;
      b.rotation.y = 0.25 + Math.max(0, Math.sin(u * 6 + i * 2)) * 0.7;
    });
  };
};
const train = (G) => {
  const W = [];
  rep(4, (i) =>
    W.push(
      morceau(G, (q) => {
        if (!i) {
          q.bo(1.5, 0.8, 1.1, V, -0.1, 0.35, 0)
            .geo(cyl(0.48, 0.48, 1.1), V, 0.75, 1, 0, 0, 0, 1.57)
            .geo(cyl(0.5, 0.5, 0.12), J, 1.3, 1, 0, 0, 0, 1.57)
            .cy(0.16, 0.6, FE, 0.95, 1.4, 0, 0.26, 10)
            .bo(0.8, 1.1, 1.1, V, -0.5, 1, 0)
            .bo(1, 0.12, 1.35, R, -0.5, 2.1, 0)
            .bl(0.12, "#fff1c4", 1.38, 1.05, 0, 8, 1);
          pers(q, -0.45, 0, B, 2, 0.6);
          q.geo(cone(0.55, 0.5, 4).scale(1, 1, 1.1), R, 1.35, 0.3, 0, 0.785);
        } else {
          const c = [J, R, B][i - 1];
          q.bo(1.9, 0.55, 1.15, c, 0, 0.35, 0).bo(2, 0.1, 1.35, BL, 0, 2.35, 0);
          for (const x of [-0.85, 0.85]) for (const z of [-0.5, 0.5]) q.cy(0.04, 1.5, BL, x, 0.9, z, 0.04, 6);
          rep(4, (k) =>
            pers(
              q,
              -0.45 + (k >> 1) * 0.85,
              k % 2 ? 0.27 : -0.27,
              ["#c2409a", OR, V2, "#4f7be0"][(k + i) % 4],
              k + i,
              0.45,
            ),
          );
        }
        for (const x of [-0.55, 0.55])
          for (const z of [-0.52, 0.52]) q.geo(cyl(0.27, 0.27, 0.12, 14), FE, x, 0.27, z, 0, 1.57);
      }),
    ),
  );
  return (u, k, L) => {
    const r = 1.55,
      l = Math.max(0.5, L.l - 2 * r),
      per = 2 * l + TAU * r,
      f = (s) => {
        s = ((s % per) + per) % per;
        if (s < l) return [-l / 2 + s, r, 0];
        s -= l;
        if (s < 3.1416 * r) {
          const a = s / r;
          return [l / 2 + Math.sin(a) * r, Math.cos(a) * r, a];
        }
        s -= 3.1416 * r;
        if (s < l) return [l / 2 - s, -r, 3.1416];
        const a = (s - l) / r;
        return [-l / 2 - Math.sin(a) * r, -Math.cos(a) * r, 3.1416 + a];
      };
    W.forEach((o, i) => {
      const [x, z, a] = f(u * 2 - i * 2.05);
      o.position.set(x, Math.abs(Math.sin(u * 8 + i)) * 0.04, z);
      o.rotation.y = a;
    });
    const [x, z] = f(u * 2 + 0.95);
    L.jet(
      9,
      (i) => {
        const s = (u * 0.7 + i / 9) % 1;
        return [x - s * 0.8, 2.1 + s * 2.2, z + Math.sin(i * 4) * 0.3 * s];
      },
      0.3,
      2,
      [BL],
    );
  };
};
const ballons = (G) => {
  const Q = [];
  rep(42, (i) => {
    const h = (a, b = 1) => {
        const v = Math.sin(i * 12.9898 + a * 78.233) * 43758.5453;
        return (v - Math.floor(v)) * b;
      },
      o = morceau(G, (q) => q.bl(0.5 + h(9, 0.35), COUL[i % 6], 0, 0, 0, 14));
    Q.push([o, h(1, 9), (h(2) - 0.5) * 10, -5 - h(3, 5), 1.3 + h(4, 1.3), (h(5) - 0.5) * 1.4, h(6, 6)]);
  });
  return (u) =>
    Q.forEach(([o, t0, x, z0, vz, vx, ph]) => {
      const s = u - t0;
      o.visible = s > 0;
      if (s <= 0) return;
      const r = 0.6,
        z = z0 + vz * s;
      let y;
      if (z < 0.2) {
        const T1 = 1.05;
        y =
          s < T1
            ? r + 11 * (1 - (s / T1) ** 2)
            : (() => {
                let q = s - T1,
                  H = 3.6,
                  d = 1.7;
                while (q > d && H > 0.15) {
                  q -= d;
                  H *= 0.6;
                  d = 1.7 * Math.sqrt(H / 3.6);
                }
                return H > 0.15 ? r + 4 * H * (q / d) * (1 - q / d) : r;
              })();
      } else {
        const q = (z - 0.2) / vz;
        y = Math.max(-1, r + 1.2 * q - 5 * q * q) + (q > 1 ? Math.sin(u * 2 + ph) * 0.13 : 0);
      }
      o.position.set(x + vx * s, y, Math.min(z, 0.2 + (z - 0.2) * 0.6 + (z > 0.2 ? 0 : z * 0.4 - 0.08)));
      o.rotation.set(z * 1.6, 0, -x * 0.2 - s * vx);
    });
};
const MOD = {
  vache,
  rein,
  canard,
  dino,
  robot,
  galion,
  sousmarin,
  iceberg,
  soucoupe,
  gelule,
  glacier,
  phoque,
  pieuvre,
  trombe,
  lama,
  bonhomme,
  lit: litvole,
  crabe,
  train,
  ballons,
};

export function bizarre(S, P, ecran, MER) {
  const pt = new T.InstancedMesh(new T.BoxGeometry(0.2, 0.2, 0.2), new T.MeshBasicMaterial({ color: BL }), NP),
    M4 = new T.Matrix4(),
    col = new T.Color();
  pt.frustumCulled = false;
  pt.count = 0;
  S.add(pt);
  rep(NP, (i) => pt.setColorAt(i, col.set(BL)));
  let np = 0;
  const point = (x, y, z, c, s = 1) => {
    if (np >= NP || s <= 0.03) return;
    M4.makeScale(s, s, s).setPosition(x, y, z);
    pt.setMatrixAt(np, M4);
    pt.setColorAt(np++, col.set(c));
  };
  /* où cela se passe : la plus longue bande libre chez soi, la mer devant l'hôpital, ou le ciel */
  const libre = (E, x, z) =>
    x >= E.ile.x0 &&
    x <= E.ile.x1 &&
    z >= E.ile.z0 &&
    z <= E.ile.z1 &&
    E.g[z * N + x] === 0 &&
    ((l) => !l || !E.mid || qui(E, l.id) == "m")(lotEn(x, z));
  function lieu(E, l) {
    const m = E.mid ? maison(E) : E.ile,
      cx = ((m.x0 + m.x1 + 1) * P) / 2,
      cz = ((m.z0 + m.z1 + 1) * P) / 2,
      zb = (E.ile.z1 + 1) * P;
    if (l == "mer") {
      const [x, z] = MER.proche(E.mid ? 56 : 47, zb + 11, 7);
      return { x, z, l: 20, ry: 0 };
    }
    if (l == "rive") return { x: cx + 11, z: zb, l: 20, ry: 0 };
    if (l == "ciel" || l == "haut") return { x: cx, z: cz, l: 20, ry: l == "ciel" ? 0.785 : 0 };
    let b = { n: 0 };
    const bord = (x, z) => z >= E.ile.z1 || x >= E.ile.x1 || x <= E.ile.x0 || z <= E.ile.z0,
      deux = (x, z, dx, dz) => libre(E, x, z) && libre(E, x + dz, z + dx);
    for (let z = m.z0; z <= m.z1; z++)
      for (let x = m.x0; x <= m.x1; x++)
        for (const [dx, dz] of [
          [1, 0],
          [0, 1],
        ]) {
          let n = 0;
          if (bord(x, z) || bord(x + dz, z + dx)) continue;
          while (n < 6 && !bord(x + dx * n, z + dz * n) && deux(x + dx * n, z + dz * n, dx, dz)) n++;
          const v = n + (z / 99 + x / 99);
          if (n > 2 && v > b.n) b = { n: v, k: n, x, z, dx, dz };
        }
    if (!b.k) return { x: cx + 4, z: zb + 3.2, l: 7, ry: 0, eau: 1 };
    return {
      x: (b.x + (b.dx ? b.k / 2 : 1)) * P,
      z: (b.z + (b.dz ? b.k / 2 : 1)) * P,
      l: b.k * P - 2.6,
      ry: b.dz ? -1.571 : 0,
    };
  }

  /* ---------- les curiosités */
  const g0 = groupe(0, 0, 0, S);
  g0.userData.flotte = 1;
  let cur = null,
    fA = null,
    L = null,
    rad = null;
  const eteint = () => {
    if (cur) {
      vide(g0);
      cur = null;
      fA = null;
      L = null;
      rad = null;
    }
  };
  const V3 = new T.Vector3();
  function curio(E, a, t) {
    const cle = a ? a.k + a.i : "";
    if (!a) return eteint();
    if (cur != cle) {
      eteint();
      cur = cle;
      const C = a.c;
      L = lieu(E, a.l);
      g0.position.set(L.x, 0, L.z);
      g0.rotation.y = L.ry;
      g0.scale.setScalar(1);
      const G = groupe(0, 0, 0, g0);
      L.x = 0;
      fA = MOD[a.k](G, a.n);
      rad = G;
      if (L.eau) morceau(g0, (q) => q.bo(9, 0.3, 3.4, "#8a5a30", 0, -0.42, 0).bo(9, 0.06, 3.4, "#a8743f", 0, -0.12, 0));
      L.jet = (n, f, s, d, c = COUL) =>
        rep(n, (i) => {
          const p = f(i);
          if (!p) return;
          V3.set(...p).applyMatrix4(g0.matrixWorld);
          point(V3.x, V3.y, V3.z, c === 1 ? (i % 3 ? BL : "#bfe0f2") : c[i % c.length], 1 - 0.7 * lim(s / d));
        });
    }
    const u = a.r;
    fA(u, lim(u / a.d), L); /* arrive et repart en grandissant ou en s'effaçant, sauf ce qui vient de loin */
    const doux = a.l == "sol" || (a.l == "haut" && 0);
    rad.scale.setScalar(
      doux
        ? Math.max(
            0.01,
            ease(lim(u / 0.8)) * (1 - ease(lim((u - a.d + 0.7) / 0.7))) * (1 + Math.sin(lim(u / 0.8) * 3.14) * 0.15),
          )
        : 1,
    );
    if (a.fin) {
      const s = a.r - (a.fin - 2.5);
      const p = pos();
      if (p)
        rep(50, (i) => {
          const A = i * 2.4,
            r = (1 + (i % 6) * 0.5) * s * 1.9;
          point(
            p[0] + Math.cos(A) * r,
            p[1] + 1 + (5 + (i % 5)) * s - 4.2 * s * s,
            p[2] + Math.sin(A) * r,
            COUL[i % 6],
            1.6 * (1 - lim(s / 2)),
          );
        });
    }
  }
  const TETE = {
    vache: 2.6,
    rein: 4,
    canard: 4.4,
    dino: 4.8,
    robot: 3,
    galion: 6,
    sousmarin: 4.5,
    iceberg: 3,
    soucoupe: 1.6,
    gelule: 4,
    glacier: 5,
    phoque: 4.6,
    pieuvre: 4,
    trombe: 9,
    lama: 4.4,
    bonhomme: 5,
    lit: 7,
    crabe: 3.4,
    train: 2.8,
    ballons: 3,
  };
  function pos() {
    const o = cur && rad?.children[0];
    if (!o) return null;
    o.getWorldPosition(V3);
    return [V3.x, Math.max(1, V3.y) + (TETE[cur.replace(/\d+$/, "")] || 3), V3.z];
  }

  /* ---------- l'agent : un chemin sur les cases libres, de l'un à l'autre, le même sur les deux écrans */
  function chemin(E, G, moi, rt = "c") {
    const m = maison(E),
      r = maison(E, 1),
      occ = (x, z) =>
        (E.g[z * N + x] === 6 ? 0 : E.g[z * N + x]) || (G?.g?.[z * N + x] === 6 ? 0 : G?.g?.[z * N + x] || 0),
      bloc = (x, z) => {
        const v = occ(x, z);
        return v < 0 || v > 1;
      },
      urgOf = (X) => X?.bats?.find((b) => b.k == "urg"),
      A = urgOf(moi ? E : G),
      Z = urgOf(moi ? G : E),
      bord = (b, M, s) => (b ? [b.x + (s > 0 ? SERV.urg.t : -1), b.z + 1] : [s > 0 ? M.x1 : M.x0, 15]);
    const mx = m.x0 < r.x0,
      sA = moi == mx ? 1 : -1;
    let a = bord(A, moi ? m : r, sA),
      z = bord(Z, moi ? r : m, -sA);
    if (!E.mid) {
      /* deux îles séparées : il arrive par la rive */ const u = urgOf(E),
        h = [E.ile.x1, E.ile.z1 - 1],
        v = [u.x + SERV.urg.t, u.z + 1];
      a = moi ? v : h;
      z = moi ? h : v;
    }
    const id = ([x, y]) => y * N + x,
      xa = Math.min(m.x0, E.mid ? r.x0 : 99),
      xb = Math.max(m.x1, E.mid ? r.x1 : 0),
      va = (a, z) => {
        const av = new Map([[id(a), -1]]),
          F = [a];
        while (F.length) {
          const [x, y] = F.shift();
          if (x == z[0] && y == z[1]) break;
          for (const [p, q] of [
            [x + Math.sign(z[0] - x || 1), y],
            [x, y + Math.sign(z[1] - y || 1)],
            [x, y - Math.sign(z[1] - y || 1)],
            [x - Math.sign(z[0] - x || 1), y],
          ]) {
            if (q < 8 || q > 21 || p < xa || p > xb) continue;
            const k = q * N + p;
            if (av.has(k) || (bloc(p, q) && !(p == z[0] && q == z[1]))) continue;
            av.set(k, y * N + x);
            F.push([p, q]);
          }
        }
        const L = [];
        let k = id(z);
        if (!av.has(k)) return null;
        while (k >= 0) {
          L.unshift([((k % N) + 0.5) * P, (((k / N) | 0) + 0.5) * P]);
          k = av.get(k);
        }
        return L;
      };
    /* le chemin choisi : par la grève, tout droit ou par le quai. On passe par deux cases libres de cette rangée */ const zv =
        { n: 8, c: 14, s: 21 }[rt] ?? 14,
      pr = (f) => {
        const x0 = Math.round(a[0] + (z[0] - a[0]) * f);
        for (let e = 0; e < 14; e++)
          for (const [p, q] of [
            [x0, zv],
            [x0 + e, zv],
            [x0 - e, zv],
            [x0, zv + (rt == "n" ? e : -e)],
          ])
            if (p >= xa && p <= xb && q >= 8 && q <= 21 && !bloc(p, q)) return [p, q];
        return null;
      };
    if (E.mid && rt != "c") {
      const u = pr(0.22),
        v = pr(0.78),
        A = u && v && va(a, u),
        M = A && va(u, v),
        Z = M && va(v, z);
      if (Z) return [...A, ...M.slice(1), ...Z.slice(1)];
    }
    return (
      va(a, z) || [
        [a[0] * P, a[1] * P],
        [((a[0] + z[0]) / 2) * P, 20.5 * P],
        [z[0] * P, z[1] * P],
      ]
    );
  }
  const MAR = marcheurs(S, chemin);

  /* ---------- ce que l'on se lance : un arc, un éclat, puis quelques secondes sur le toit */
  const J3 = [];
  const OBJ = {
    fleurs: (q) => {
      rep(9, (i) => {
        const a = i * 2.4,
          r = 0.18 + i * 0.055;
        q.geo(
          cyl(0.03, 0.03, 0.9, 5),
          V,
          Math.cos(a) * r * 0.6,
          0.3,
          Math.sin(a) * r * 0.6,
          0,
          Math.sin(a) * 0.3,
          -Math.cos(a) * 0.3,
        ).bl(0.2, [R, J, RO, BL][i % 4], Math.cos(a) * r * 1.4, 0.85, Math.sin(a) * r * 1.4, 8);
      });
      q.geo(cone(0.45, 1, 10), "#dfe7ea", 0, -0.1, 0, 0, 3.14);
    },
    tarte: (q) =>
      q
        .cy(0.75, 0.28, "#c98d63", 0, 0, 0, 0.9, 20)
        .cy(0.82, 0.16, BL, 0, 0.26, 0, 0.75, 20)
        .bl(0.34, BL, 0, 0.45, 0, 10)
        .bl(0.14, R, 0, 0.8, 0, 8),
    confettis: (q) => q.geo(cone(0.4, 1.2, 12), J, 0, 0.2, 0, 0, 3.14).cy(0.42, 0.08, R, 0, 0.8, 0),
    poisson: (q) =>
      q
        .geo(sph(0.45, 1.9, 0.75, 0.45, 14), "#7fa3bd", 0, 0.3, 0)
        .geo(cone(0.45, 0.6, 4).scale(1, 1, 0.3), "#5d8099", -1, 0.3, 0, 0, 0, -1.57)
        .bl(0.09, BL, 0.55, 0.42, 0.17, 8)
        .bl(0.05, FE, 0.58, 0.42, 0.22, 6)
        .geo(cone(0.16, 0.4, 4).scale(1, 1, 0.3), "#5d8099", 0.05, 0.7, 0),
  };
  function lance(k, A, Z) {
    const g = morceau(groupe(0, 0, 0, S), OBJ[k]);
    J3.push({ k, g, A, Z, u: 0 });
    if (J3.length > 6) finJ(J3.shift());
  }
  const finJ = (o) => {
    const p = o.g.parent;
    vide(p);
    S.remove(p);
  };
  function jets(dt, t) {
    for (const o of [...J3]) {
      o.u += dt;
      const k = lim(o.u / 1.9),
        g = o.g,
        A = o.A,
        Z = o.Z,
        D = Math.hypot(Z[0] - A[0], Z[2] - A[2]);
      if (k < 1) {
        g.position.set(
          A[0] + (Z[0] - A[0]) * k,
          A[1] + (Z[1] - A[1]) * k + Math.sin(k * 3.1416) * (6 + D * 0.16),
          A[2] + (Z[2] - A[2]) * k,
        );
        g.rotation.set(o.u * 4, o.u * 3, o.u * 5);
        g.scale.setScalar(1.7);
        continue;
      }
      const s = o.u - 1.9;
      g.position.set(...Z);
      g.rotation.set(0, 0.6, 0);
      g.scale.set(1.7, o.k == "tarte" ? 1.7 * (0.55 + 0.45 * ease(lim(s * 4))) : 1.7, 1.7);
      if (o.k == "confettis") g.visible = s < 0.1;
      if (o.k == "poisson" && s < 9) {
        g.position.y += Math.abs(Math.sin(s * 7)) * Math.max(0, 1 - s / 5);
        g.rotation.z = Math.sin(s * 13) * 0.5 * Math.max(0, 1 - s / 6);
      }
      if (s < (o.k == "confettis" ? 4 : 1.6)) {
        const L = o.k == "confettis" ? 90 : 36,
          C =
            o.k == "tarte"
              ? [BL, "#f6ecd9"]
              : o.k == "poisson"
                ? ["#bfe0f2", BL]
                : o.k == "fleurs"
                  ? [R, RO, J, V2]
                  : COUL;
        rep(L, (i) => {
          const a = i * 2.4,
            r = (0.8 + (i % 7) * 0.42) * Math.min(s, 1.1) * 2,
            y =
              o.k == "confettis"
                ? (3 + (i % 6)) * Math.min(s, 0.8) - 1.1 * Math.max(0, s - 0.8) * 1.4
                : (3 + (i % 5)) * s - 4 * s * s;
          point(
            Z[0] + Math.cos(a) * r + Math.sin(t * 3 + i) * 0.2,
            Math.max(0.1, Z[1] + 0.6 + y),
            Z[2] + Math.sin(a) * r,
            C[i % C.length],
            1.3 * (1 - lim(s / (o.k == "confettis" ? 4 : 1.6)) * 0.8),
          );
        });
      }
      if (s > 14) {
        J3.splice(J3.indexOf(o), 1);
        finJ(o);
      } else if (s > 13) g.scale.setScalar(1.7 * (14 - s));
    }
  }
  return {
    image(E, G, op, dt, t) {
      np = 0;
      if (op.vu) {
        curio(E, op.curio, t);
        jets(dt, t);
      }
      MAR.image(E, op.ags || (G && E.duo ? [{ i: 0, G, ag: op.ag }] : []), t, dt, op.vu);
      g0.visible = !!op.vu;
      pt.count = np;
      if (np) {
        pt.instanceMatrix.needsUpdate = true;
        pt.instanceColor.needsUpdate = true;
      }
    },
    pos,
    mar: MAR,
    lance,
    compte: () => [g0.children.length, J3.length, MAR.compte()],
  };
}

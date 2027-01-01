/* Les quatre grands projets (js/grands.js), dessinés. Même repère que js/couronnes.js : le centre en 0, l'entrée vers +z, un étage mesure 1. */
import * as T from "./trois.js";
import { rep, R, B, J, V, V2, BL, FE, OR, CI, MA, RO, Lot } from "./formes.js";
import { pignon } from "./decor.js";
import { corps } from "./cite.js";
const G = "#8d8b85",
  BOIS = "#c98d63",
  BOIS2 = "#a8703f",
  VTF = "#4d7ba3",
  CLA = "#f5dc9a",
  ALU = "#dfe3e6",
  BET = "#d5d1c6",
  TU = "#b5583c",
  EAU = "#5f9fbf";
export const DOMAINES = ({ sol, bandeaux, hach }) => ({
  /* ---------- le village : six maisons basses autour d'une place ronde, une épicerie, un salon de coiffure, un kiosque, un verger */
  g_village(q, g, c) {
    q.herbe(6.3, 0.05, 6.3, 0, 0, 0);
    for (const s of [-1, 1]) {
      q.buis(0, s * 3.05, 6.1, 0.2, 0.04);
      q.bo(0.2, 0.3, 5.9, q.nei ? "#dfe9ea" : "#3f8a5a", s * 3.05, 0.04, 0);
    }
    const S = "#e6d8b6";
    q.cy(1.35, 0.03, S, 0, 0.045, 0.15, 1.35, 28)
      .bo(0.75, 0.03, 2, S, 0, 0.045, 2.15)
      .bo(5.4, 0.03, 0.55, S, 0, 0.045, -1.05)
      .bo(0.5, 0.03, 2.6, S, -1.75, 0.045, 0.3)
      .bo(0.5, 0.03, 2.6, S, 1.75, 0.045, 0.3);
    rep(14, (i) => {
      const a = i * 0.449;
      q.bo(0.12, 0.012, 0.5, "#d1bf95", Math.sin(a) * 0.98, 0.075, 0.15 + Math.cos(a) * 0.98, a);
    });
    const mai = (x, z, l, p, mur, t, k) => {
      const h = 0.92;
      q.bo(l, h, p, mur, x, 0.05, z).bo(l + 0.08, 0.14, p + 0.08, "#cfc4aa", x, 0.05, z);
      q.toitT(x, h + 0.03, z, l, p, 0.55, mur, q.tt(t));
      const f = z + p / 2;
      q.bo(0.3, 0.62, 0.06, [c, V2, B, OR, RO, "#6a3f9c"][k % 6], x - 0.05, 0.07, f + 0.01).bo(
        0.42,
        0.05,
        0.24,
        t,
        x - 0.05,
        0.74,
        f + 0.1,
      );
      for (const s of [-1, 1]) {
        q.bo(
          0.27,
          0.3,
          0.05,
          hach(k, s) < 0.5 ? CLA : VTF,
          x + s * l * 0.31,
          0.34,
          f + 0.01,
          0,
          hach(k, s) < 0.5 ? 1 : 0,
        )
          .bo(0.09, 0.32, 0.04, [V2, B, c][k % 3], x + s * l * 0.31 - 0.18, 0.33, f + 0.02)
          .bo(0.09, 0.32, 0.04, [V2, B, c][k % 3], x + s * l * 0.31 + 0.18, 0.33, f + 0.02);
        q.fleurs(x + s * l * 0.31, f + 0.12, 0.34, 0.12, 0.05);
      }
      q.bo(0.2, 0.42, 0.2, "#c96b4a", x + l * 0.28, h + 0.35, z - 0.1).bo(
        0.26,
        0.05,
        0.26,
        G,
        x + l * 0.28,
        h + 0.77,
        z - 0.1,
      );
    };
    mai(-2.15, -2.15, 1.35, 1.1, "#f3e6cf", TU, 0);
    mai(-0.68, -2.2, 1.25, 1.05, "#efd9b8", "#8a5a4a", 1);
    mai(0.72, -2.2, 1.25, 1.05, "#f6efe2", TU, 2);
    mai(2.15, -2.15, 1.3, 1.1, "#e9d3bd", "#6f7f8c", 3);
    /* l'épicerie et son étal rayé, le salon et son enseigne tournante */ q.bo(
      1.05,
      1,
      1.5,
      "#f1e2c4",
      -2.45,
      0.05,
      0.35,
    );
    q.toitT(-2.45, 1.03, 0.35, 1.05, 1.5, 0.5, "#f1e2c4", q.tt("#8a5a4a"), 1);
    q.bo(0.05, 0.6, 0.95, VTF, -1.92, 0.3, 0.35);
    rep(6, (i) => q.geo(new T.BoxGeometry(0.52, 0.035, 0.19), i % 2 ? BL : c, -1.7, 1, -0.12 + i * 0.19, 0, 0, -0.35));
    rep(4, (i) => {
      q.bo(0.36, 0.22, 0.24, BOIS2, -1.62, 0.05, -0.05 + i * 0.27);
      rep(4, (j) => q.bl(0.06, [R, J, V2, OR][i], -1.71 + (j % 2) * 0.17, 0.31, -0.11 + i * 0.27 + (j >> 1) * 0.12, 5));
    });
    q.nom("Épicerie", c, -1.9, 1.14, 0.35, 1.05, 1.571);
    q.bo(1.05, 1, 1.4, "#f7d9d2", 2.45, 0.05, 0.35);
    q.toitT(2.45, 1.03, 0.35, 1.05, 1.4, 0.5, "#f7d9d2", q.tt(TU), 1);
    q.bo(0.05, 0.62, 0.55, CLA, 1.92, 0.28, 0.6, 0, 1).bo(0.05, 0.8, 0.3, "#6a3f9c", 1.92, 0.07, 0.02);
    {
      const l = new Lot();
      rep(4, (i) => l.geo(new T.CylinderGeometry(0.062, 0.062, 0.09, 10), [R, BL, B, BL][i], 0, -0.14 + i * 0.09, 0));
      q.mob.push({
        l,
        j: 0,
        f: (o, t) => {
          o.position.set(1.83, 0.78, 0.27);
          o.rotation.y = t * 1.5;
        },
      });
    }
    q.nom("Coiffure", "#6a3f9c", 1.9, 1.14, 0.35, 1, -1.571);
    /* le kiosque, au milieu de la place */ q.cy(0.55, 0.16, BET, 0, 0.05, 0.15, 0.55, 8);
    rep(6, (i) => {
      const a = i * 1.047;
      q.cy(0.028, 0.82, BL, Math.sin(a) * 0.46, 0.2, 0.15 + Math.cos(a) * 0.46, 0.028, 6);
    });
    q.cy(0.72, 0.34, q.tt("#4f9a86"), 0, 1.02, 0.15, 0.06, 8).bl(0.06, J, 0, 1.42, 0.15, 6);
    for (const s of [-1, 1]) {
      q.banc(s * 0.95, 1.22, s * 0.6);
      q.arbre(s * 2.5, 2.3, 1.05).arbre(s * 1.35, 2.55, 0.7);
      q.lampe(s * 0.62, 2.7);
    }
    rep(3, (i) => q.arbre(-2.75 + i * 0.62, 1.62, 0.42));
    q.fleurs(2.25, 1.45, 1.1, 0.34).fleurs(1.05, 1.95, 0.6, 0.26);
    /* le potager et la corde à linge */ q.bo(0.03, 0.7, 0.03, MA, 1.7, 0.05, 2.85)
      .bo(0.03, 0.7, 0.03, MA, 2.75, 0.05, 2.85)
      .bo(1.05, 0.015, 0.015, FE, 2.22, 0.7, 2.85);
    rep(4, (i) => q.bo(0.2, 0.27, 0.02, [BL, CI, J, RO][i], 1.87 + i * 0.24, 0.44, 2.85));
    if (g > 1)
      q.bo(0.9, 0.5, 0.7, "#efd9b8", -0.68, 1.05, -2.2).geo(
        pignon(0.95, 0.35, 0.8),
        q.tt("#8a5a4a"),
        -0.68,
        1.55,
        -2.2,
      );
    q.marche(
      [
        [0, 3.05],
        [0, 1.5],
        [-1.5, 0.7],
      ],
      3,
      0.27,
      { vx: 1, canne: 1 },
    )
      .marche(
        [
          [-1.35, 0.45],
          [0.9, 0.9],
          [1.7, 0.4],
        ],
        6,
        0.25,
        { vx: 1 },
      )
      .marche(
        [
          [1.75, -0.9],
          [-1.75, -0.95],
        ],
        8,
        0.33,
        { b: BL, st: 1 },
      )
      .dehors((l) =>
        q
          .perso(l, -0.95, 1.25, -0.6, 4, { assis: 1, vx: 1 })
          .perso(l, -1.15, 1.12, -0.6, 7, { assis: 1, vx: 1 })
          .perso(l, 0.1, 0.25, 2, 2, { b: OR })
          .perso(l, 2.2, 2.65, 0, 5, { b: J }),
      );
  },
  /* ---------- la boucle d'eau de mer : une halle vitrée, ses pompes et ses tuyaux de couleur, un bassin d'essai, une bouée */
  g_mer(q, g, c) {
    sol(q, "#d3d6d2");
    const n = [1, 1, 2, 2][g],
      x = -0.9,
      z = -1.75,
      l = 4,
      p = 2.3,
      h = n + 0.7;
    q.bq.bo(l + 0.1, 0.5, p + 0.1, "#8f5a4a", x, 0.05, z);
    q.bo(l, h, p, "#9cc7dd", x, 0.5, z);
    const N = Math.round(l / 0.5);
    rep(N + 1, (i) => {
      for (const s of [-1, 1]) q.bo(0.06, h, 0.06, BL, x - l / 2 + (i * l) / N, 0.5, z + (s * p) / 2);
    });
    for (const y of [0, 0.5, 1]) q.bo(l + 0.08, 0.06, p + 0.08, BL, x, 0.5 + y * h, z);
    rep(3, (i) => q.bo(0.05, h, 0.05, BL, x + l / 2 + 0.01, 0.5, z - 0.6 + i * 0.6));
    /* un toit en vagues */ rep(4, (i) =>
      q
        .geo(
          new T.CylinderGeometry(0.58, 0.58, p + 0.3, 16, 1, false, -Math.PI / 2, Math.PI),
          q.tt(i % 2 ? c : "#4f8fc4"),
          x - 1.5 + i * 1,
          h + 0.33,
          z,
          0,
          -1.571,
        )
        .bo(1.02, 0.07, p + 0.3, BL, x - 1.5 + i * 1, h + 0.5, z),
    );
    /* derrière la vitre : quatre pompes et leurs collecteurs */ rep(4, (i) => {
      const X = x - 1.45 + i * 0.95;
      q.cy(0.24, 0.5, [R, B, R, B][i], X, 0.55, z + p / 2 + 0.12, 0.24, 14)
        .cy(0.29, 0.07, FE, X, 1.05, z + p / 2 + 0.12, 0.29, 14)
        .cy(0.1, 0.3, G, X, 1.1, z + p / 2 + 0.12, 0.1, 8);
    });
    const tube = (k, pts, r = 0.11) => {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1],
          b = pts[i],
          d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
          L = Math.hypot(...d),
          ax = Math.abs(d[0]) > 0.01 ? [0, 1.571] : Math.abs(d[2]) > 0.01 ? [1.571, 0] : [0, 0];
        q.geo(
          new T.CylinderGeometry(r, r, L + 0.02, 10),
          k,
          (a[0] + b[0]) / 2,
          (a[1] + b[1]) / 2,
          (a[2] + b[2]) / 2,
          0,
          ax[0],
          ax[1],
        );
      }
      for (const e of pts) q.bl(r * 1.12, k, e[0], e[1], e[2], 8);
    };
    tube(B, [
      [x - 1.9, 0.32, z + 1.4],
      [2.35, 0.32, z + 1.4],
      [2.35, 0.32, 2.6],
      [2.35, 0.02, 2.6],
    ]);
    tube(R, [
      [x - 1.9, 0.62, z + 1.4],
      [2.75, 0.62, z + 1.4],
      [2.75, 0.62, 2.2],
      [2.75, 0.02, 2.2],
    ]);
    rep(5, (i) => q.bo(0.09, 0.62, 0.09, FE, x - 1.4 + i * 0.95, 0.05, z + 1.4));
    for (const X of [0.2, 1.5]) q.cy(0.16, 0.05, J, X, 0.76, z + 1.4, 0.16, 12);
    /* les ballons d'eau chaude et d'eau froide */ q.cy(0.55, 1.9 + n * 0.4, "#e9edf0", 2.2, 0.05, -2, 0.55, 20)
      .cy(0.565, 0.16, R, 2.2, 1.1, -2, 0.565, 20)
      .cy(0.55, 0.25, "#c9d0d4", 2.2, 1.95 + n * 0.4, -2, 0.12, 20);
    q.bo(0.05, 1.9 + n * 0.4, 0.05, FE, 1.63, 0.05, -2).bo(0.3, 0.03, 0.05, FE, 1.63, 0.7, -2);
    /* le bassin où l'on montre comment l'eau circule */ q.bo(2.7, 0.32, 1.6, BET, -1.45, 0.05, 1.55).bo(
      2.5,
      0.03,
      1.4,
      EAU,
      -1.45,
      0.35,
      1.55,
    );
    rep(4, (i) => {
      const l = new Lot();
      l.bo(0.34, 0.012, 0.06, "#d8eef6", 0, 0, 0);
      q.mob.push({
        l,
        f: (o, t) => {
          const u = (t * 0.12 + i / 4) % 1;
          o.position.set(-2.5 + u * 2.1, 0.385, 1.15 + (i % 2) * 0.75);
          o.scale.x = 0.4 + Math.sin(u * Math.PI);
        },
      });
    });
    {
      const l = new Lot();
      l.cy(0.16, 0.2, R, 0, 0, 0, 0.2, 12).cy(0.05, 0.4, BL, 0, 0.2, 0, 0.03, 8).bl(0.06, J, 0, 0.62, 0, 6);
      q.mob.push({
        l,
        j: 0,
        f: (o, t) => {
          o.position.set(-1.9, 0.32 + Math.sin(t * 1.4) * 0.03, 1.6);
          o.rotation.z = Math.sin(t * 1.1) * 0.12;
        },
      });
    }
    /* un vieux filet, des casiers, la barrière */ rep(5, (i) =>
      q.bo(0.36, 0.26, 0.3, i % 2 ? BOIS2 : "#5f7f8c", 0.4 + (i % 3) * 0.4, 0.05 + ((i / 3) | 0) * 0.27, 2.35),
    );
    q.bo(0.06, 0.5, 2.2, BL, 0.35, 0.05, 1.2);
    q.porte(x - 0.1, z + p / 2 + 0.03, 0.8, 1.02, c);
    q.bo(2.6, 0.46, 0.06, c, x, h + 0.02, z + p / 2 + 0.24);
    q.nom("Boucle d'eau de mer", c, x, h + 0.25, z + p / 2 + 0.29, 2.45);
    q.herbe(1, 0.03, 1.1, 1.35, 0.05, 1.1)
      .arbre(1.35, 1.2, 0.85)
      .lampe(0.85, 2.9)
      .velos(-2.95, 0.1, 3)
      .drapeau(-2.85, 2.75, 2.3, [c, BL]);
    q.marche(
      [
        [0.75, 3.05],
        [0.8, 0.4],
        [-0.6, 0],
      ],
      5,
      0.4,
      { b: OR },
    )
      .marche(
        [
          [-2.9, 2.75],
          [0.1, 2.75],
        ],
        7,
        0.32,
        { e: 0.7 },
      )
      .dehors((l) =>
        q
          .perso(l, -1.9, 2.55, 3.14, 2, { e: 0.65, b: J })
          .perso(l, -1.45, 2.55, 3.14, 8, { e: 0.7, b: R })
          .perso(l, -1.05, 2.6, 3.14, 4, { b: OR }),
      );
  },
  /* ---------- le centre d'entraînement : une tour à fumée, une façade à échelle, une voiture accidentée, un hangar et son fourgon */
  g_entr(q, g, c) {
    sol(q, "#c9c7c1");
    const n = [3, 3, 4, 5][g];
    q.bo(3.6, 0.02, 2.6, "#77787c", 1.15, 0.05, 1.55);
    rep(6, (i) => q.bo(0.34, 0.01, 0.07, BL, -0.3 + i * 0.6, 0.07, 1.55));
    /* la tour : béton, une fenêtre noircie, un feu qui n'en est pas un */ const x = -1.95,
      z = -1.85;
    q.pn.bo(1.7, n, 1.7, "#b9b4a8", x, 0.05, z);
    rep(n, (e) => {
      q.bo(1.8, 0.09, 1.8, "#8f8b80", x, e + 0.98, z);
      for (const s of [-0.42, 0.42])
        q.bo(
          0.42,
          0.56,
          0.06,
          (e + (s > 0)) % 3 == 1 ? OR : "#2b2a28",
          x + s,
          e + 0.28,
          z + 0.85,
          0,
          (e + (s > 0)) % 3 == 1 ? 1 : 0,
        );
      if (e % 2) q.bo(0.5, 0.3, 0.05, "#4a4742", x - 0.42, e + 0.86, z + 0.87);
      q.bo(0.42, 0.56, 0.06, "#2b2a28", x + 0.85, e + 0.28, z, 1.571);
    });
    rep(4, (i) => q.bo(0.07, 0.42, 0.07, FE, x + (i % 2 ? 0.82 : -0.82), n + 0.05, z + (i > 1 ? 0.82 : -0.82)));
    for (const s of [-1, 1])
      q.bo(1.7, 0.05, 0.05, c, x, n + 0.44, z + s * 0.82).bo(0.05, 0.05, 1.7, c, x + s * 0.82, n + 0.44, z);
    rep(6, (i) => {
      const l = new Lot();
      l.bl(0.24, i % 2 ? "#6f6d68" : "#8a8882", 0, 0, 0, 7);
      q.mob.push({
        l,
        f: (o, t) => {
          const u = (t * 0.16 + i / 6) % 1;
          o.position.set(x - 0.3 + u * 1.1, 1.6 + u * (n + 0.4), z + 1 + u * 0.25);
          o.scale.setScalar(0.3 + u * 1.35);
        },
      });
    });
    /* l'échelle et celui qui monte */ for (const s of [-0.13, 0.13])
      q.geo(new T.BoxGeometry(0.035, n + 0.4, 0.035), ALU, x + 0.42 + s, n / 2 + 0.1, z + 1.32, 0, -0.22);
    rep(n * 4, (i) =>
      q.bo(0.26, 0.025, 0.025, ALU, x + 0.42, 0.2 + i * 0.25, z + 1.32 + (n / 2 - 0.2 - i * 0.25) * 0.22),
    );
    {
      const l = new Lot();
      q.perso(l, 0, 0, 3.14, 3, { b: "#23304a" });
      l.cy(0.12, 0.09, J, 0, 0.86, 0, 0.09, 10);
      q.mob.push({
        l,
        f: (o, t) => {
          const u = (1 - Math.cos(t * 0.35)) / 2;
          o.position.set(x + 0.42, 0.1 + u * (n - 1.1), z + 1.5 + (n / 2 - u * (n - 1.1)) * 0.2);
        },
      });
    }
    /* le hangar, ses deux portes rouges, l'enseigne */ q.bq.bo(3.3, 1.55, 1.9, "#a9574a", 1.15, 0.05, -2);
    q.bo(3.44, 0.14, 2.04, BL, 1.15, 1.6, -2);
    for (const X of [0.35, 1.75]) {
      q.bo(1.15, 1.12, 0.07, c, X, 0.05, -1.03);
      rep(4, (i) => q.bo(1.15, 0.025, 0.09, "#8f1f19", X, 0.25 + i * 0.25, -1.03));
      q.bo(0.85, 0.18, 0.09, VTF, X, 0.78, -1.03);
    }
    q.climat(2.2, 1.74, -2.3, 0.8).solaire(0.6, 1.74, -2, 1.7, 2);
    q.nom("Pompiers et soignants", c, 1.15, 1.42, -0.97, 2.9);
    q.bo(3, 0.3, 0.05, "#f8f5ee", 1.15, 1.27, -1);
    /* la salle au robinet : un faux bloc vitré */ q.bo(1.15, 0.95, 1.3, "#d5ecec", -2.35, 0.05, 0.55).bo(
      1.25,
      0.09,
      1.4,
      V2,
      -2.35,
      1,
      0.55,
    );
    rep(3, (i) => q.bo(0.05, 0.95, 1.34, BL, -2.9 + i * 0.55, 0.05, 0.55));
    q.bo(0.7, 0.1, 0.3, "#7fd0c0", -2.35, 0.42, 0.75).cy(0.2, 0.07, BL, -2.35, 0.82, 0.75, 0.2, 12);
    /* le fourgon, gyrophare allumé */ const vx = 1.75,
      vz = 1.05;
    q.bo(1.75, 0.55, 0.72, R, vx, 0.2, vz)
      .bo(0.52, 0.42, 0.7, R, vx + 0.6, 0.72, vz)
      .bo(0.5, 0.28, 0.74, "#33506e", vx + 0.64, 0.8, vz)
      .bo(1.75, 0.09, 0.74, BL, vx, 0.36, vz)
      .bo(1.1, 0.1, 0.5, ALU, vx - 0.25, 0.78, vz)
      .bo(1.5, 0.05, 0.2, ALU, vx - 0.1, 0.95, vz);
    for (const a of [-0.58, 0.52])
      for (const s of [-1, 1])
        q.geo(new T.CylinderGeometry(0.16, 0.16, 0.1, 12), FE, vx + a, 0.2, vz + s * 0.34, 0, 1.571);
    {
      const l = new Lot();
      l.bo(0.12, 0.08, 0.3, "#4aa3ff", 0, 0, 0);
      q.mob.push({
        l,
        j: 0,
        f: (o, t) => {
          o.position.set(vx + 0.6, 1.18, vz);
          o.visible = (t * 2.4) % 1 < 0.6;
        },
      });
    }
    /* la voiture accidentée, contre son poteau */ q.bo(0.95, 0.26, 0.52, "#7f8a92", 0.3, 0.14, 2.15, 0.5)
      .bo(0.5, 0.22, 0.48, "#33506e", 0.28, 0.4, 2.17, 0.5)
      .geo(new T.BoxGeometry(0.34, 0.05, 0.5), "#6a747b", 0.68, 0.48, 1.94, 0.5, 0, 0.55)
      .cy(0.05, 1.1, G, 0.86, 0.05, 1.82, 0.05, 8);
    rep(5, (i) => q.cy(0.09, 0.24, OR, -0.55 + i * 0.55, 0.05, 2.85, 0.02, 8));
    q.bo(0.9, 0.05, 0.32, OR, 1.2, 0.12, 2.35, 0.2).perso(q, 1.2, 2.35, 1.77, 6, { b: BL, assis: 1 });
    q.lampe(2.9, 2.85).arbre(-2.75, 2.6, 0.9).drapeau(-1.35, 2.8, 2.5, [c, BL]);
    q.marche(
      [
        [1.4, 1.9],
        [0.5, 1.75],
        [0.1, 2.6],
      ],
      4,
      0.55,
      { b: "#23304a" },
    )
      .marche(
        [
          [2.6, 2.7],
          [1.5, 2.6],
          [-1.6, 1.3],
        ],
        7,
        0.5,
        { b: BL, st: 1 },
      )
      .marche(
        [
          [-1.3, 0.6],
          [-1, -0.4],
          [-1.4, -0.7],
        ],
        9,
        0.45,
        { b: "#23304a" },
      )
      .dehors((l) => q.perso(l, 0.75, 2.65, -2.6, 2, { b: BL, st: 1 }).perso(l, -0.2, 2.35, 1.2, 5, { b: "#23304a" }));
  },
  /* ---------- la maison des soignants : deux ailes de bois et de brique claire, une galerie, une crèche colorée, une terrasse où l'on mange la nuit */
  g_aimant(q, g, c) {
    sol(q, "#ded6c6");
    const n = [2, 2, 3, 4][g],
      z = -1.8,
      p = 2;
    q.bq.bo(2.8, 0.95, p + 0.1, "#d9b48f", -1.55, 0.05, z);
    let y = corps(q, -1.55, z, 2.7, p, n, { mur: "#f4ecdd", y: 1.02, f: 0.66, m: 0.14, pas: 0.6, v: VTF });
    bandeaux(q, -1.55, z, 2.7, p, n, BOIS, 1.02, 1);
    rep(n, (e) =>
      rep(7, (i) => {
        if (hach(i, e, q.id) < 0.62)
          q.bo(0.07, 0.62, 0.09, hach(i, e) < 0.25 ? c : BOIS, -2.7 + i * 0.38, 1.2 + e, z + p / 2 + 0.05);
      }),
    );
    y = q.toitP(-1.55, y, z, 2.7, p, BOIS);
    /* sur le toit : un jardin, une pergola */ q.herbe(1.5, 0.08, 1.3, -2, y, z);
    q.arbre(-2.3, z - 0.2, 0.5, 0, y).buis(-1.75, z + 0.5, 0.7, 0.18, y);
    rep(4, (i) => q.bo(0.06, 0.7, 0.06, BOIS2, -1.05 + (i % 2) * 0.7, y, z - 0.5 + (i >> 1) * 0.9));
    rep(6, (i) => q.bo(0.9, 0.05, 0.05, BOIS2, -0.7, y + 0.7, z - 0.55 + i * 0.2));
    /* la seconde aile et la passerelle vitrée */ const m = Math.max(1, n - 1);
    q.bq.bo(2, 0.95, p, "#c98d6a", 1.85, 0.05, z);
    y = corps(q, 1.85, z, 1.9, p - 0.1, m, { mur: "#e9dcc4", y: 1.02, f: 0.62, m: 0.12, pas: 0.62, v: VTF });
    y = q.toitP(1.85, y, z, 1.9, p - 0.1, ALU);
    q.solaire(1.7, y, z, 1.4, 3).climat(2.4, y, z - 0.7, 0.7);
    q.bo(1.1, 0.8, 0.8, "#9cc7dd", 0.35, 1.1, z)
      .bo(1.12, 0.06, 0.84, BL, 0.35, 1.08, z)
      .bo(1.12, 0.06, 0.84, BL, 0.35, 1.9, z);
    rep(3, (i) => q.bo(0.05, 0.8, 0.82, BL, -0.1 + i * 0.45, 1.1, z));
    /* le rez-de-chaussée : une galerie de poteaux de bois, des vitrines éclairées */ rep(5, (i) =>
      q.bo(0.56, 0.62, 0.06, i % 2 ? CLA : VTF, -2.65 + i * 0.57, 0.22, z + p / 2 + 0.06, 0, i % 2 ? 1 : 0),
    );
    q.bo(6, 0.1, 0.85, BOIS, 0, 1.02, z + p / 2 + 0.42);
    rep(9, (i) => q.bo(0.07, 0.97, 0.07, BOIS2, -2.9 + i * 0.725, 0.05, z + p / 2 + 0.78));
    q.porte(0.35, z + 0.45, 0.8, 1, c);
    q.nom("Maison des soignants", c, -0.15, 1.24, z + p / 2 + 0.87, 3);
    q.bo(3.1, 0.36, 0.05, "#fffaf0", -0.15, 1.06, z + p / 2 + 0.84);
    /* la crèche : des cubes de couleur et son toboggan */ q.bo(1.35, 0.85, 1.05, "#fff6e4", 2.25, 0.05, 0.75).bo(
      1.45,
      0.1,
      1.15,
      J,
      2.25,
      0.9,
      0.75,
    );
    rep(3, (i) =>
      q
        .bo(0.28, 0.34, 0.06, [R, B, V2][i], 1.83 + i * 0.42, 0.32, 1.29)
        .bo(0.18, 0.24, 0.07, CLA, 1.83 + i * 0.42, 0.37, 1.29, 0, 1),
    );
    q.bo(0.5, 0.4, 0.5, R, 2.55, 1, 0.6).bo(0.42, 0.34, 0.42, B, 1.95, 1, 0.75);
    q.nom("Crèche", R, 2.25, 0.79, 1.31, 0.8);
    q.bo(0.4, 0.05, 0.4, OR, 2.7, 0.55, 2.3);
    for (const s of [-1, 1]) q.bo(0.04, 0.55, 0.04, OR, 2.7 + s * 0.17, 0.05, 2.45);
    q.geo(new T.BoxGeometry(0.34, 0.04, 1), J, 2.7, 0.34, 1.72 + 0.05, 0, -0.5);
    q.cy(0.42, 0.06, "#ecd9a2", 1.8, 0.05, 2.35, 0.42, 16).bl(0.08, R, 1.72, 0.14, 2.3, 6);
    /* la terrasse : tables longues, guirlande, cuisine ouverte */ q.bo(3, 0.05, 1.9, BOIS, -1.45, 0.05, 1.45);
    rep(9, (i) => q.bo(3, 0.006, 0.02, "#a8703f", -1.45, 0.1, 0.6 + i * 0.21));
    for (const Z of [1.1, 1.9]) {
      q.bo(2, 0.06, 0.38, "#fff6e4", -1.5, 0.5, Z);
      for (const s of [-0.85, 0.85]) q.bo(0.06, 0.42, 0.3, BOIS2, -1.5 + s, 0.1, Z);
      for (const s of [-1, 1]) q.bo(2, 0.05, 0.17, BOIS2, -1.5, 0.3, Z + s * 0.32);
      rep(5, (i) => q.cy(0.06, 0.05, [BL, R, J, V2, B][i], -2.25 + i * 0.38, 0.56, Z, 0.05, 8));
    }
    for (const X of [-2.85, -0.05]) q.bo(0.05, 1.4, 0.05, FE, X, 0.05, 2.3).bo(0.05, 1.4, 0.05, FE, X, 0.05, 0.65);
    for (const Z of [2.3, 0.65])
      rep(9, (i) =>
        q.bl(0.05, [CLA, J, OR][i % 3], -2.78 + i * 0.33, 1.4 - Math.sin((i / 8) * Math.PI) * 0.22, Z, 6, 1),
      );
    q.arbre(-2.8, 2.8, 0.75)
      .arbre(0.45, 2.7, 1)
      .buis(0.45, 0.9, 0.9)
      .fleurs(0.45, 1.2, 0.9)
      .banc(0.5, 1.75, 0)
      .lampe(1.15, 2.9);
    q.marche(
      [
        [0.9, 3.05],
        [0.95, 0.5],
        [0.4, -0.7],
      ],
      4,
      0.45,
      { b: "#8fd0c4", sac: 1 },
    )
      .marche(
        [
          [2.95, 2.95],
          [1.3, 1.6],
          [1.35, 0.2],
        ],
        7,
        0.36,
        { e: 0.6, b: J },
      )
      .marche(
        [
          [-2.9, 0.2],
          [0.9, 0.15],
        ],
        2,
        0.42,
        { b: BL, st: 1 },
      )
      .dehors((l) =>
        q
          .perso(l, -2, 1.44, 3.14, 3, { assis: 1, b: "#8fd0c4" })
          .perso(l, -1.3, 1.44, 3.14, 8, { assis: 1, b: BL })
          .perso(l, -1.7, 0.8, 0, 5, { assis: 1, b: V2 })
          .perso(l, -0.9, 2.22, 3.14, 6, { assis: 1, b: B })
          .perso(l, 1.8, 2.15, 0.4, 1, { e: 0.55, b: R })
          .perso(l, 2.1, 2.65, 2.6, 9, { e: 0.55, b: V2 }),
      );
  },
});
export const NIVD = { g_village: [1, 1, 1, 1], g_mer: [1, 1, 2, 2], g_entr: [2, 2, 3, 4], g_aimant: [2, 2, 3, 4] },
  HTD = {
    g_village: [2.4, 2.4, 2.8, 2.8],
    g_mer: [3.6, 3.6, 4.6, 4.6],
    g_entr: [4.4, 4.4, 5.6, 6.6],
    g_aimant: [4.6, 4.6, 5.6, 6.6],
  };

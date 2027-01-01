/* Les projets uniques : huit bâtiments que l'on ne voit qu'une fois sur la carte, chez celui qui a gagné la course.
   Même repère que projets.js : le centre en 0, l'entrée vers +z, la rue vers +x, un étage mesure 1. g : la taille de la ville, de 0 à 3 */
import * as T from "./trois.js";
import { rep, R, B, J, V, V2, BL, FE, OR, CI, MA, RO, Lot } from "./formes.js";
import { pignon, sheds } from "./decor.js";
import { corps, frustum } from "./cite.js";
const G = "#8d8b85",
  BOIS = "#c98d63",
  BOIS2 = "#a8703f",
  VT = "#7fb0cf",
  VTF = "#4d7ba3",
  CLA = "#f5dc9a",
  ALU = "#dfe3e6",
  BET = "#d5d1c6",
  BLE = "#33506e";
const cyl = (q, r, l, c, x, y, z, rx = 0, ry = 0, rz = 0, n = 14) =>
  q.geo(new T.CylinderGeometry(r, r, l, n), c, x, y, z, ry, rx, rz);
/* des cadres : quatre montants et deux lisses autour d'un volume de verre */
const verre = (q, x, y, z, l, h, p, c = "#e9edf0", pas = 0.55) => {
  q.bo(l, h, p, "#9cc7dd", x, y, z);
  const n = Math.max(2, Math.round(l / pas)),
    m = Math.max(2, Math.round(p / pas));
  rep(n + 1, (i) => q.bo(0.05, h + 0.02, p + 0.05, c, x - l / 2 + (i * l) / n, y, z));
  rep(m + 1, (i) => q.bo(l + 0.05, h + 0.02, 0.05, c, x, y, z - p / 2 + (i * p) / m));
  for (const k of [0, 0.5, 1]) q.bo(l + 0.07, 0.05, p + 0.07, c, x, y + k * (h - 0.04), z);
  return y + h;
};
export const COURONNES = ({ sol, bandeaux, hach }) => ({
  /* ---------- l'institut de recherche : un socle d'enseignement, des laboratoires derrière des coursives, une passerelle de verre, des cheminées d'extraction, une double hélice dans la cour */
  u_rech(q, g, c) {
    sol(q, "#dcd8cf");
    const n = [2, 3, 4, 5][g],
      x = -1,
      z = -1.65,
      l = 3.7,
      p = 2.5;
    q.bq.bo(l + 0.3, 1.05, p + 0.3, "#8f5a4a", x, 0.05, z);
    rep(5, (i) =>
      q
        .bo(0.5, 0.66, 0.07, i % 3 == 1 ? CLA : VTF, x - 1.5 + i * 0.75, 0.26, z + p / 2 + 0.13, 0, i % 3 == 1 ? 1 : 0)
        .bo(0.6, 0.06, 0.12, ALU, x - 1.5 + i * 0.75, 0.2, z + p / 2 + 0.15),
    );
    q.bo(l + 0.44, 0.12, p + 0.44, ALU, x, 1.1, z);
    let y = corps(q, x, z, l, p, n, { mur: "#f1f3f4", y: 1.22, f: 0.62, m: 0.1, pas: 0.62, v: VTF });
    /* les coursives, leurs garde-corps, et les lames qui font de l'ombre */ rep(n, (e) => {
      const Y = 1.24 + e;
      q.bo(l + 0.5, 0.07, 0.42, ALU, x, Y, z + p / 2 + 0.24).bo(l + 0.5, 0.04, 0.04, c, x, Y + 0.4, z + p / 2 + 0.43);
      rep(13, (i) => q.bo(0.025, 0.4, 0.025, ALU, x - l / 2 - 0.2 + (i * (l + 0.4)) / 12, Y + 0.05, z + p / 2 + 0.43));
      rep(9, (i) => {
        if (hach(i, e, q.id) < 0.6)
          q.bo(
            0.06,
            0.5,
            0.26,
            hach(i, e) < 0.3 ? c : "#c9b3e0",
            x - l / 2 + 0.25 + (i * (l - 0.5)) / 8,
            Y + 0.42,
            z + p / 2 + 0.2,
          );
      });
      if (hach(e, q.id) > 0.3) q.perso(q, x - 1.2 + hach(e, 3) * 2.4, z + p / 2 + 0.26, 0.2, 3 + e, { b: BL });
    });
    y = q.toitP(x, y, z, l, p, ALU);
    rep(5, (i) =>
      q
        .cy(0.14, 0.95 + (i % 2) * 0.25, "#c4ccd1", x - 1.35 + i * 0.42, y, z - 0.65, 0.14, 10)
        .cy(0.2, 0.07, G, x - 1.35 + i * 0.42, y + 0.95 + (i % 2) * 0.25, z - 0.65, 0.2, 10),
    );
    q.climat(x + 1.05, y, z - 0.6, 1);
    q.solaire(x - 0.3, y, z + 0.45, 2.4, 2);
    /* la tour des congélateurs : pleine, froide, une seule rangée de hublots */ q.pn.bo(
      1.35,
      n + 0.95,
      1.9,
      "#7b8a96",
      2.25,
      0.05,
      -1.95,
    );
    rep(n + 1, (e) => cyl(q, 0.2, 0.08, e % 2 ? CLA : "#cfe6f0", 2.25, 0.75 + e * 0.95, -0.97, 1.571));
    q.bo(1.45, 0.12, 2, c, 2.25, n + 1, -1.95);
    rep(3, (i) => q.cy(0.22, 0.3, "#dfe6ea", 1.85 + i * 0.42, n + 1.12, -2.4, 0.22, 10));
    verre(q, 1.2, 1.6, -1.6, 0.85, 0.75, 0.8);
    /* l'entrée, l'enseigne, la double hélice */ q.porte(-1, z + p / 2 + 0.17, 1.05, 1, c);
    q.bo(2.1, 0.1, 1.1, c, -1, 1.24, 0.35)
      .bo(0.06, 1.15, 0.06, ALU, -1.95, 0.05, 0.82)
      .bo(0.06, 1.15, 0.06, ALU, -0.05, 0.05, 0.82);
    q.nom("Institut de recherche", c, -1, 1.5, 0.92, 2.5);
    q.bo(2.6, 0.34, 0.05, "#f8f9fa", -1, 1.33, 0.89);
    q.cy(0.72, 0.14, BET, 1.55, 0.05, 1.55, 0.72, 22).cy(0.62, 0.02, "#6f9fb8", 1.55, 0.18, 1.55, 0.62, 22);
    rep(18, (i) => {
      const a = i * 0.52,
        Y = 0.25 + i * 0.115,
        X = Math.cos(a) * 0.3,
        Z = Math.sin(a) * 0.3;
      q.bl(0.075, c, 1.55 + X, Y, 1.55 + Z, 7).bl(0.075, J, 1.55 - X, Y, 1.55 - Z, 7);
      q.geo(new T.BoxGeometry(0.56, 0.025, 0.025), ALU, 1.55, Y, 1.55, -a);
    });
    q.herbe(2.3, 0.03, 1.35, -1.85, 0.05, 2.3);
    q.arbre(-2.55, 2.35, 1.05)
      .arbre(-1.2, 2.6, 0.75)
      .banc(-1.85, 1.95, 0)
      .velos(0.05, 2.65, 4)
      .buis(-1.85, 1.6, 2.2)
      .lampe(0.6, 2.8);
    q.marche(
      [
        [0.6, 3.05],
        [-0.5, 1.5],
        [-0.9, 0.5],
      ],
      2,
      0.42,
      { b: BL, st: 1 },
    )
      .marche(
        [
          [2.7, 3],
          [0.4, 2],
          [-0.8, 0.5],
        ],
        7,
        0.5,
        { sac: 1 },
      )
      .marche(
        [
          [-3, 1.3],
          [-1.2, 1],
          [-1, 0.5],
        ],
        4,
        0.4,
        { b: "#5b9bcf" },
      )
      .dehors((l) =>
        q
          .perso(l, -1.7, 1.98, 0, 5, { assis: 1, b: BL })
          .perso(l, -2.05, 1.98, 0, 9, { assis: 1 })
          .perso(l, 0.85, 2.2, 0.9, 3, { b: BL }),
      );
  },

  /* ---------- le centre de cancérologie : deux bunkers de béton sous une butte plantée, un hôpital de jour en bois clair, un patio */
  u_cancer(q, g, c) {
    sol(q, "#e4ddce");
    const n = [1, 2, 3, 4][g];
    /* les salles de rayons */ for (const [i, X] of [
      [0, -2.05],
      [1, -0.35],
    ]) {
      q.bo(1.55, 1.35, 1.85, "#b9b5aa", X, 0.05, -2);
      rep(4, (e) => q.bo(1.58, 0.03, 1.88, "#a29e93", X, 0.3 + e * 0.3, -2));
      q.geo(frustum(1.7, 0.5, 2, 0.3), q.nei ? "#eef3f8" : q.S.so, X, 1.62, -2);
      q.bo(0.7, 0.85, 0.07, c, X, 0.05, -1.05).bo(0.6, 0.75, 0.09, "#e9e4d6", X, 0.05, -1.05);
      q.bl(0.08, i ? R : J, X + 0.5, 1.02, -1.06, 8, 1);
      q.buis(X, -2, 0.9, 0.35, 1.86);
    }
    q.arbre(-1.2, -2.55, 0.8, 1, 1.5);
    /* l'hôpital de jour */ const x = 1.5,
      z = -1.5,
      l = 2.7,
      p = 2.9;
    let y = corps(q, x, z, l, p, n, { mur: "#f7efe1", y: 0.05, f: 0.66, m: 0.16, pas: 0.68, v: VTF });
    bandeaux(q, x, z, l, p, n, BOIS);
    rep(15, (i) =>
      q.bo(0.05, n - 0.1, 0.14, i % 5 == 2 ? c : BOIS, x - l / 2 + 0.1 + (i * (l - 0.2)) / 14, 0.12, z + p / 2 + 0.1),
    );
    y = q.toitP(x, y, z, l, p, BOIS2);
    q.herbe(1.5, 0.1, 1.5, x - 0.3, y, z - 0.4)
      .arbre(x - 0.6, z - 0.6, 0.5, 0, y + 0.05)
      .fleurs(x - 0.2, z + 0.15, 1.2, 0.24, y + 0.08)
      .climat(x + 0.75, y, z - 0.7, 0.9);
    q.bo(1.4, 0.05, 0.28, BOIS2, x - 0.3, y + 0.32, z + 0.75);
    /* la galerie vitrée autour du patio, et sa toiture en dents de scie */ const h = verre(
      q,
      -0.95,
      0.05,
      -0.35,
      3.1,
      1.05,
      0.95,
      "#f3f0e6",
      0.5,
    );
    q.geo(sheds(3.1, 0.42, 0.95, 5), q.tt("#c7ccd0"), -0.95, h, -0.35);
    q.porte(0.05, 0.62, 1.05, 1.02, c);
    q.bo(2.5, 0.12, 1.5, c, 0.05, 1.18, 0.95).bo(2.3, 0.03, 1.3, "#fbf6ea", 0.05, 1.14, 0.95);
    for (const s of [-1, 1]) q.cy(0.055, 1.1, BOIS2, 0.05 + s * 1.05, 0.05, 1.5, 0.055, 8);
    q.bo(2.7, 0.36, 0.06, "#fbf6ea", 0.05, 1.31, 1.68);
    q.nom("Centre de cancérologie", c, 0.05, 1.49, 1.72, 2.55);
    /* le jardin calme : un bassin, un érable, des sièges tournés vers l'eau */ q.herbe(2.5, 0.03, 1.9, -1.75, 0.05, 2);
    q.cy(0.7, 0.1, "#c9b48f", -1.85, 0.05, 1.95, 0.7, 20).cy(0.6, 0.02, "#7fb5cc", -1.85, 0.14, 1.95, 0.6, 20);
    rep(4, (i) => q.cy(0.11, 0.02, V2, -2.1 + hach(i, 1) * 0.5, 0.16, 1.7 + hach(i, 2) * 0.5, 0.11, 9));
    q.arbre(-2.65, 2.65, 1).banc(-1.85, 2.85, 3.14).banc(-1.02, 1.9, -1.57).fleurs(-1.9, 1.15, 1.7).lampe(1.6, 2.7);
    q.bo(1.15, 0.025, 5.8, "#77787c", 2.5, 0.047, 0.25);
    q.marche(
      [
        [1.4, 3],
        [0.4, 2.2],
        [0.1, 0.85],
      ],
      3,
      0.3,
      { canne: 1 },
    )
      .marche(
        [
          [-0.6, 3.05],
          [0, 1.9],
          [0.05, 0.85],
        ],
        6,
        0.4,
        { b: BL, st: 1 },
      )
      .dehors((l) =>
        q
          .perso(l, -1.7, 2.82, 3.14, 4, { assis: 1 })
          .perso(l, -2.05, 2.82, 3.14, 8, { assis: 1, vx: 1 })
          .perso(l, -1.05, 2.05, -1.57, 2, { assis: 1 }),
      );
    q.depose(2.5, 2.95, -0.2, "#f3f5f6", { vsl: 1 });
  },

  /* ---------- l'institut du cœur : deux ailes courbes qui se rejoignent, un ruban rouge qui monte la façade, une piste pour réapprendre à marcher */
  u_coeur(q, g, c) {
    sol(q, "#ddd9d2");
    const n = [2, 3, 4, 5][g],
      arc = (sx, H, mur) => {
        rep(7, (i) => {
          const a = -0.35 + i * 0.24,
            X = sx * (0.45 + Math.sin(a) * 2.35),
            Z = -2.35 + (1 - Math.cos(a)) * 2.6,
            r = -sx * (a * 0.9);
          q.bo(0.98, H, 1.75, mur, X, 0.05, Z, r);
          rep(H | 0, (e) =>
            q
              .bo(0.8, 0.6, 1.8, (i + e) % 4 == 1 ? CLA : VTF, X, 0.28 + e, Z, r, (i + e) % 4 == 1 ? 1 : 0)
              .bo(1.02, 0.09, 1.82, "#fbfbfa", X, 0.98 + e, Z, r),
          );
          q.bo(1.05, 0.12, 1.85, ALU, X, 0.05 + H, Z, r);
          if (i == 6)
            rep(H | 0, (e) => {
              for (const s of [-0.42, 0.42])
                q.bo(
                  1.02,
                  0.56,
                  0.55,
                  (e + (s > 0)) % 3 == 1 ? CLA : VTF,
                  X + Math.sin(r) * s,
                  0.3 + e,
                  Z + Math.cos(r) * s,
                  r,
                  (e + (s > 0)) % 3 == 1 ? 1 : 0,
                );
            });
        });
      };
    arc(-1, n, "#f4f1ee");
    arc(1, n, "#f4f1ee");
    /* le noyau de verre et le ruban : un tracé de cœur qui bat, éclairé la nuit */ const H = n + 0.7;
    q.cy(0.92, H, "#a9d3e6", 0, 0.05, -1.55, 0.92, 22);
    rep(n + 1, (e) => q.cy(0.96, 0.07, BL, 0, 0.1 + (e * (H - 0.1)) / n, -1.55, 0.96, 22));
    rep(9, (i) => {
      const a = i * 0.7;
      q.bo(0.05, H, 0.05, BL, Math.cos(a) * 0.93, 0.05, -1.55 + Math.sin(a) * 0.93);
    });
    q.cy(1.02, 0.14, R, 0, H + 0.05, -1.55, 1.02, 22)
      .cy(0.04, 0.9, FE, 0, H + 0.19, -1.55, 0.03, 5)
      .bl(0.07, R, 0, H + 1.12, -1.55, 6, 1);
    const T0 = [0, 0, 0.1, -0.12, 0.95, -0.75, 0.5, 0, 0.12, 0, 0];
    rep(10, (i) => {
      const Y = 1.55 + n * 0.28,
        dx = 0.36,
        a = T0[i] * 0.55,
        b = T0[i + 1] * 0.55,
        L = Math.hypot(dx, b - a),
        X = -1.8 + i * dx + dx / 2;
      q.geo(
        new T.BoxGeometry(L + 0.06, 0.1, 0.07),
        R,
        X,
        Y + (a + b) / 2,
        -0.52 + Math.abs(X) * 0.24,
        X > 0 ? -0.2 : 0.2,
        0,
        Math.atan2(b - a, dx),
      );
    });
    q.porte(0, -0.55, 1.05, 1.02, R);
    q.bo(2.6, 0.11, 1.15, R, 0, 1.16, -0.05).bo(2.4, 0.03, 0.95, "#fbfbfa", 0, 1.12, -0.05);
    for (const s of [-1, 1]) q.cy(0.05, 1.08, ALU, s * 1.12, 0.05, 0.42, 0.05, 8);
    q.bo(2, 0.36, 0.06, "#fbfbfa", 0, 1.28, 0.51);
    q.nom("Institut du cœur", R, 0, 1.46, 0.55, 1.85);
    /* la piste ovale, ses couloirs, ses marques */ q.cy(1, 0.02, "#c8553d", 0, 0.05, 2, 1, 26);
    q.herbe(4.2, 0.02, 2.1, 0, 0.048, 2);
    for (const [r, k] of [
      [1.35, "#c8553d"],
      [1.02, "#f0b49e"],
      [0.7, "#c8553d"],
    ])
      q.geo(new T.CylinderGeometry(r, r, 0.03, 30).scale(1.45, 1, 0.68), k, 0, 0.072 + (1.35 - r) * 0.02, 2);
    q.geo(new T.CylinderGeometry(0.42, 0.42, 0.04, 24).scale(1.7, 1, 0.6), q.nei ? "#eef3f8" : "#6cc07a", 0, 0.085, 2);
    q.banc(0, 2, 0)
      .arbre(-2.7, 2.7, 0.95)
      .arbre(2.75, 2.75, 0.95)
      .arbre(-2.75, 1.35, 0.7, 1)
      .buis(2.6, 1.2, 0.8)
      .lampe(-1.9, 2.95)
      .lampe(2.05, 2.95);
    q.marche(
      [
        [-1.7, 2],
        [0, 2.82],
        [1.7, 2],
        [0, 1.2],
      ],
      4,
      0.35,
      { vx: 1, b: R },
    )
      .marche(
        [
          [1.65, 1.95],
          [0, 1.17],
          [-1.65, 2.05],
          [0.1, 2.8],
        ],
        7,
        0.5,
        { b: "#8fd0c4" },
      )
      .marche(
        [
          [-0.6, 3.05],
          [-0.15, 1],
          [0, -0.2],
        ],
        2,
        0.42,
        { b: BL, st: 1 },
      )
      .dehors((l) => q.perso(l, 0.2, 2, 0, 5, { assis: 1, vx: 1 }).perso(l, -2.35, 2.3, 1, 9, { b: BL }));
  },

  /* ---------- le pôle mère-enfant : des boîtes de couleur empilées un peu de travers, un étage pour les parents, une aire de jeux */
  u_mere(q, g, c) {
    sol(q, "#efe3cf");
    const n = [2, 3, 4, 5][g],
      K = ["#f6c9b0", "#fbf1dc", "#f0b0b8", "#bfe0d6", "#f7dc8c"],
      x = -0.7,
      z = -1.6;
    let Y = 0.05;
    rep(n, (e) => {
      const l = 4.2 - (e % 2) * 0.35,
        p = 2.6 - (e % 2) * 0.25,
        X = x + [0, 0.22, -0.18, 0.16, 0][e],
        Z = z + [0, -0.05, 0.1, -0.08, 0][e];
      q.bo(l, 0.98, p, K[e % 5], X, Y, Z).bo(l + 0.08, 0.09, p + 0.08, "#fffaf0", X, Y + 0.92, Z);
      rep(6, (i) => {
        const w = [0.42, 0.3, 0.5, 0.34][(i + e) % 4],
          h = [0.5, 0.34, 0.42, 0.6][(i * 3 + e) % 4],
          a = X - l / 2 + 0.4 + (i * (l - 0.8)) / 5,
          b = Y + 0.16 + hach(i, e) * 0.2,
          k = hach(i, e, q.id) > 0.62;
        q.bo(w + 0.12, h + 0.12, 0.07, "#fffaf0", a, b - 0.06, Z + p / 2 + 0.01).bo(
          w,
          h,
          0.09,
          k ? CLA : VTF,
          a,
          b,
          Z + p / 2 + 0.02,
          0,
          k ? 1 : 0,
        );
      });
      rep(3, (i) =>
        q.bo(
          0.09,
          0.42,
          0.5,
          hach(i, e) > 0.5 ? CLA : VTF,
          X + l / 2 + 0.02,
          Y + 0.28,
          Z - p / 2 + 0.5 + i * 0.75,
          0,
          hach(i, e) > 0.5 ? 1 : 0,
        ),
      );
      Y += 1.01;
    });
    const yt = q.toitP(x + 0.05, Y, z, 3.9, 2.4, "#fffaf0");
    q.herbe(1.6, 0.09, 1.5, x - 0.7, yt, z)
      .arbre(x - 1, z - 0.2, 0.5, 0, yt + 0.04)
      .solaire(x + 1, yt, z, 1.3, 3);
    q.bo(1.6, 0.04, 0.04, ALU, x - 0.7, yt + 0.5, z + 0.78);
    rep(6, (i) => q.bo(0.03, 0.5, 0.03, ALU, x - 1.45 + i * 0.3, yt, z + 0.78));
    /* l'aile des tout-petits : ronde, basse, un toit de couleur */ q.cy(
      1.15,
      1.05,
      "#fbf1dc",
      2,
      0.05,
      -1.25,
      1.15,
      26,
    )
      .cy(1.25, 0.12, c, 2, 1.1, -1.25, 1.25, 26)
      .cy(1.2, 0.55, q.tt("#e58aa4"), 2, 1.22, -1.25, 0.25, 26);
    rep(8, (i) => {
      const a = -0.9 + i * 0.45,
        k = i % 3 == 1;
      cyl(q, 0.17, 0.08, k ? CLA : VTF, 2 + Math.sin(a) * 1.13, 0.62, -1.25 + Math.cos(a) * 1.13, 1.571, a);
    });
    q.porte(-0.7, z + 1.36, 1.15, 1.02, c);
    q.bo(2.2, 0.12, 1.2, c, -0.7, 1.2, 0.25);
    rep(5, (i) => q.bo(0.44, 0.24, 0.05, [R, J, V, CI, OR][i], -1.58 + i * 0.44, 0.98, 0.86));
    q.bo(2.3, 0.36, 0.06, "#fffaf0", -0.7, 1.32, 0.84);
    q.nom("Pôle mère-enfant", c, -0.7, 1.5, 0.88, 2.1);
    /* les jeux : un toboggan, une balançoire, un bac à sable, une cigogne sur son mât */ q.herbe(
      3.1,
      0.03,
      1.9,
      1.35,
      0.05,
      1.95,
    );
    q.bo(0.5, 0.06, 0.5, BOIS2, 0.35, 0.75, 1.5);
    for (const a of [-0.2, 0.2]) for (const b of [-0.2, 0.2]) q.bo(0.05, 1.05, 0.05, R, 0.35 + a, 0.05, 1.5 + b);
    q.geo(new T.BoxGeometry(0.32, 0.05, 1.15), J, 0.35, 0.45, 2.18, 0, 0.68);
    q.geo(pignon(0.62, 0.3, 0.62), CI, 0.35, 1.1, 1.5);
    rep(4, (i) => q.bo(0.3, 0.03, 0.04, FE, 0.35, 0.18 + i * 0.15, 1.24));
    for (const s of [-1, 1])
      q.geo(new T.CylinderGeometry(0.03, 0.03, 1.1, 6), B, 1.55 + s * 0.55, 0.6, 1.55, 0, 0.25).geo(
        new T.CylinderGeometry(0.03, 0.03, 1.1, 6),
        B,
        1.55 + s * 0.55,
        0.6,
        1.8,
        0,
        -0.25,
      );
    q.bo(1.15, 0.05, 0.05, B, 1.55, 1.1, 1.68);
    for (const s of [-0.25, 0.25]) {
      const l = new Lot();
      for (const a of [-0.1, 0.1]) l.bo(0.015, 0.68, 0.015, G, s + a, -0.7, 0);
      l.bo(0.26, 0.04, 0.14, s > 0 ? R : J, s, -0.72, 0);
      q.mob.push({
        l,
        f: (o, t) => {
          o.position.set(1.55, 1.1, 1.68);
          o.rotation.x = Math.sin(t * 2.1 + s * 3) * 0.45;
        },
      });
    }
    q.cy(0.48, 0.12, BOIS2, 2.5, 0.05, 2.4, 0.48, 8)
      .cy(0.42, 0.04, "#ecd9a2", 2.5, 0.14, 2.4, 0.42, 8)
      .bo(0.1, 0.1, 0.1, R, 2.4, 0.18, 2.4)
      .cy(0.05, 2.6, ALU, -2.75, 0.05, 1.2, 0.04, 8)
      .cy(0.3, 0.08, BOIS2, -2.75, 2.65, 1.2, 0.34, 10)
      .bl(0.17, BL, -2.75, 2.95, 1.2, 8)
      .geo(new T.BoxGeometry(0.06, 0.36, 0.06), BL, -2.68, 3.15, 1.26, 0.6, 0.35)
      .bl(0.09, BL, -2.64, 3.34, 1.33, 7)
      .geo(new T.ConeGeometry(0.035, 0.26, 5), OR, -2.6, 3.32, 1.48, 0, 1.75);
    q.herbe(1.6, 0.03, 1.3, -2.1, 0.05, 2.3);
    q.arbre(-2.2, 2.4, 1).banc(-1.35, 2.6, 0.4).fleurs(-1.9, 1.75, 1.3).lampe(-0.1, 2.85);
    q.marche(
      [
        [-0.6, 3.05],
        [-0.7, 1.6],
        [-0.7, 0.2],
      ],
      3,
      0.34,
      { sac: 1 },
    )
      .marche(
        [
          [-3, 0.95],
          [-1.3, 1.2],
          [-0.8, 0.2],
        ],
        6,
        0.4,
      )
      .marche(
        [
          [2.8, 3],
          [0.9, 2.7],
          [0.2, 2.75],
        ],
        8,
        0.55,
        { e: 0.62, b: J },
      )
      .dehors((l) =>
        q
          .perso(l, 0.95, 2.35, 2.4, 2, { e: 0.6, b: R })
          .perso(l, 2.2, 2.2, 0.8, 5, { e: 0.55, b: CI })
          .perso(l, 1.2, 2.75, 3.1, 7)
          .perso(l, -1.35, 2.62, 0.4, 4, { assis: 1 }),
      );
  },

  /* ---------- la maison des quartiers : cinq petites maisons collées, une par quartier, sous une même halle ouverte */
  u_prox(q, g, c) {
    sol(q, "#e6d9bd");
    const K = [
        ["#23479a", "#e6ecf6"],
        ["#8f1f19", "#f6e3d6"],
        ["#197754", "#e0efe4"],
        ["#b9560f", "#fae6c8"],
        ["#6a3f9c", "#ece3f5"],
      ],
      n = [1, 1, 2, 2][g];
    rep(5, (i) => {
      const x = -2.4 + i * 1.2,
        h = n * 1.02 + 0.35 + [0, 0.25, 0.1, 0.35, 0.05][i],
        [k, m] = K[i];
      q.bo(1.14, h, 2.3, m, x, 0.05, -1.75);
      q.toitT(x, 0.05 + h, -1.75, 1.12, 2.3, 0.7, m, k, 0);
      q.bo(0.5, 0.92, 0.06, k, x, 0.05, -0.58)
        .bo(0.4, 0.82, 0.08, i % 2 ? CLA : VTF, x, 0.05, -0.58, 0, i % 2 ? 1 : 0)
        .bo(0.7, 0.08, 0.45, k, x, 1.05, -0.42);
      rep(n, (e) =>
        q
          .bo(0.6, 0.46, 0.06, "#fffaf0", x, 1.22 + e * 0.9 - (e ? 0.05 : 0), -0.58)
          .bo(0.48, 0.36, 0.08, e % 2 ? CLA : VTF, x, 1.27 + e * 0.9 - (e ? 0.05 : 0), -0.58, 0, e % 2 ? 1 : 0),
      );
      q.fleurs(x - 0.4, -0.45, 0.22, 0.18);
      if (i == 4 || !i)
        rep(n + 1, (e) =>
          rep(2, (j) =>
            q
              .bo(1.24, 0.5, 0.5, "#fffaf0", x, 0.3 + e * 0.95, -2.25 + j * 0.95)
              .bo(
                1.27,
                0.38,
                0.38,
                (e + j) % 2 ? CLA : VTF,
                x,
                0.36 + e * 0.95,
                -2.25 + j * 0.95,
                0,
                (e + j) % 2 ? 1 : 0,
              ),
          ),
        );
    });
    /* la halle : une charpente ouverte, une grande table */ const y = 1.75;
    for (const x of [-2.55, -0.85, 0.85, 2.55])
      for (const z of [0.35, 2.15]) {
        q.bo(0.13, y, 0.13, BOIS2, x, 0.05, z);
        for (const s of [-1, 1])
          if (Math.abs(x + s * 0.4) < 2.7)
            q.geo(new T.BoxGeometry(0.07, 0.62, 0.07), BOIS2, x + s * 0.2, y - 0.12, z, 0, 0, s * -0.75);
      }
    for (const z of [0.35, 2.15]) q.bo(5.5, 0.13, 0.13, BOIS2, 0, y + 0.05, z);
    rep(9, (i) =>
      q
        .geo(new T.BoxGeometry(0.06, 0.1, 1.2), BOIS, -2.6 + i * 0.65, y + 0.52, 0.72, 0, -0.62)
        .geo(new T.BoxGeometry(0.06, 0.1, 1.2), BOIS, -2.6 + i * 0.65, y + 0.52, 1.78, 0, 0.62),
    );
    for (const s of [-1, 1])
      q.geo(
        new T.BoxGeometry(5.7, 0.06, 1.28),
        q.tt(s < 0 ? "#c0603c" : "#b5532f"),
        0,
        y + 0.62,
        1.25 + s * 0.53,
        0,
        s * 0.62,
      );
    q.bo(5.72, 0.09, 0.14, q.nei ? "#f4f7fb" : "#8f3f26", 0, y + 0.95, 1.25);
    q.bo(2.9, 0.36, 0.06, "#fffaf0", 0, y - 0.18, 2.24);
    q.nom("Maison des quartiers", c, 0, y, 2.28, 2.7);
    q.bo(3, 0.06, 0.55, BOIS, -0.1, 0.52, 1.2);
    for (const x of [-1.4, 1.2]) q.bo(0.08, 0.47, 0.45, BOIS2, x, 0.05, 1.2);
    for (const s of [-1, 1])
      q.bo(2.8, 0.05, 0.2, BOIS2, -0.1, 0.32, 1.2 + s * 0.48)
        .bo(0.06, 0.27, 0.18, BOIS2, -1.2, 0.05, 1.2 + s * 0.48)
        .bo(0.06, 0.27, 0.18, BOIS2, 1, 0.05, 1.2 + s * 0.48);
    rep(6, (i) => q.cy(0.08, 0.04, [BL, CI, RO][i % 3], -1.3 + i * 0.5, 0.58, 1.12 + (i % 2) * 0.18, 0.09, 8));
    q.cy(0.12, 0.16, R, 0.1, 0.58, 1.2, 0.13, 9);
    /* un marché de deux étals, un vélo cargo, un chien */ for (const [x, k] of [
      [-2.2, V],
      [2.2, OR],
    ]) {
      q.bo(0.95, 0.42, 0.5, BOIS, x, 0.05, 2.75);
      rep(6, (i) =>
        q.bl(0.085, [R, J, V2, OR][(i + (x > 0)) % 4], x - 0.35 + (i % 3) * 0.32, 0.53, 2.65 + ((i / 3) | 0) * 0.2, 6),
      );
    }
    q.velos(0.55, 2.75, 3);
    q.lampe(-1, 2.9);
    const D = new Lot();
    D.bo(0.3, 0.14, 0.13, "#8a5a34", 0, 0.16, 0)
      .bo(0.12, 0.13, 0.12, "#8a5a34", 0.2, 0.26, 0)
      .bo(0.05, 0.13, 0.03, "#8a5a34", -0.17, 0.27, 0);
    for (const a of [-0.1, 0.1]) for (const b of [-0.04, 0.04]) D.bo(0.035, 0.12, 0.035, "#6b4a32", a, 0.05, b);
    q.mob.push({
      l: D,
      j: 1,
      f: (o, t) => {
        const u = (t * 0.4) % 6.28;
        o.position.set(-0.1 + Math.cos(u) * 2.1, 0, 1.25 + Math.sin(u) * 0.95);
        o.rotation.y = -u - 1.571;
      },
    });
    q.marche(
      [
        [-3, 2.4],
        [-1.7, 0.1],
        [-1.2, -0.3],
      ],
      4,
      0.34,
      { vx: 1, canne: 1 },
    )
      .marche(
        [
          [3, 2.45],
          [1.6, 0.15],
          [1.2, -0.3],
        ],
        7,
        0.42,
      )
      .marche(
        [
          [0, 3.05],
          [0.05, 2.3],
          [0, -0.3],
        ],
        2,
        0.4,
        { b: BL, st: 1 },
      );
    q.dehors((l) => {
      rep(5, (i) => q.perso(l, -1.15 + i * 0.5, 1.7, 3.14, i * 2 + 1, { assis: 1, vx: i % 2, b: K[i][0] }));
      rep(3, (i) => q.perso(l, -0.9 + i * 0.75, 0.72, 0, i * 3 + 2, { assis: 1, vx: i == 1 }));
      q.perso(l, -2.2, 3.02, 3.14, 3).perso(l, 2.2, 2.35, 0, 6, { b: OR });
    });
  },

  /* ---------- le samu du territoire : une tour de régulation, un garage à six portes, un hélicoptère sur son aire, un mât radio */
  u_urge(q, g, c) {
    sol(q, "#d3d1ca");
    const n = [2, 3, 3, 4][g];
    /* le garage */ q.bo(4.1, 1.35, 2, "#f3f1ec", -1.05, 0.05, -1.9);
    q.bo(4.2, 0.26, 2.1, R, -1.05, 1.3, -1.9);
    rep(5, (i) => {
      const x = -2.7 + i * 0.82,
        o = i == 1 || i == 3;
      q.bo(0.7, 1.05, 0.08, o ? "#262624" : "#dfe3e6", x, 0.05, -0.88);
      if (!o) rep(4, (e) => q.bo(0.68, 0.03, 0.1, G, x, 0.2 + e * 0.24, -0.88));
      q.bo(0.24, 0.18, 0.04, BL, x, 1.34, -0.84);
    });
    /* deux véhicules prêts, gyrophare compris */ for (const [x, z, k] of [
      [-1.88, 0.1, BL],
      [-0.24, 0.25, BL],
    ]) {
      q.bo(0.62, 0.42, 1.25, k, x, 0.14, z)
        .bo(0.6, 0.3, 0.85, k, x, 0.56, z - 0.18)
        .bo(0.56, 0.24, 0.05, BLE, x, 0.58, z + 0.27)
        .bo(0.64, 0.1, 1.27, J, x, 0.3, z)
        .bo(0.64, 0.05, 1.28, R, x, 0.4, z)
        .bo(0.4, 0.07, 0.12, "#3a7bd5", x, 0.86, z + 0.1, 0, 1);
      for (const a of [-0.29, 0.29])
        for (const b of [-0.4, 0.4]) cyl(q, 0.12, 0.08, FE, x + a, 0.16, z + b, 0, 0, 1.571, 10);
    }
    /* la tour de régulation : la salle vitrée au sommet, qui domine */ const x = 2.05,
      z = -1.9;
    q.bo(1.7, n, 1.9, "#c9cdd1", x, 0.05, z);
    rep(n, (e) =>
      q
        .bo(0.5, 0.5, 0.05, e % 2 ? CLA : VTF, x - 0.35, 0.35 + e, z + 0.96, 0, e % 2 ? 1 : 0)
        .bo(0.5, 0.5, 0.05, VTF, x + 0.35, 0.35 + e, z + 0.96)
        .bo(1.74, 0.05, 1.94, "#a9aeb3", x, 0.98 + e, z)
        .bo(1.75, 0.5, 0.5, e % 2 ? VTF : CLA, x, 0.35 + e, z - 0.42, 0, e % 2 ? 0 : 1)
        .bo(1.75, 0.5, 0.5, VTF, x, 0.35 + e, z + 0.42),
    );
    q.bo(2.3, 0.14, 2.5, ALU, x, n + 0.05, z);
    verre(q, x, n + 0.19, z, 2.15, 0.85, 2.35, R, 0.42);
    for (const s of [-1, 1])
      rep(3, (i) =>
        q
          .bo(0.3, 0.24, 0.05, CLA, x - 0.6 + i * 0.6, n + 0.32, z + s * 1.18, 0, 1)
          .bo(0.05, 0.24, 0.3, CLA, x + s * 1.08, n + 0.32, z - 0.65 + i * 0.65, 0, 1),
      );
    q.bo(2.4, 0.14, 2.6, BL, x, n + 1.04, z);
    const y = n + 1.18;
    q.climat(x - 0.5, y, z + 0.5, 0.8);
    /* le mât et ses antennes */ q.bo(0.1, 2.3, 0.1, R, x + 0.4, y, z - 0.5);
    rep(5, (i) =>
      q.geo(
        new T.BoxGeometry(0.5 - 0.07 * i, 0.03, 0.03),
        i % 2 ? BL : R,
        x + 0.4,
        y + 0.4 + i * 0.42,
        z - 0.5,
        i * 0.6,
      ),
    );
    cyl(q, 0.24, 0.07, BL, x + 0.52, y + 1.2, z - 0.38, 1.2, 0.6);
    q.bl(0.08, R, x + 0.4, y + 2.36, z - 0.5, 7, 1);
    q.bo(2.9, 0.38, 0.06, BL, -1.05, 1.62, -0.86);
    q.nom("SAMU du territoire", c, -1.05, 1.81, -0.82, 2.7);
    q.porte(2.05, -0.92, 0.7, 0.95, c);
    /* l'aire et l'hélicoptère, dont le rotor tourne lentement */ q.cy(1.25, 0.1, "#6f7277", 1.55, 0.05, 1.75, 1.25, 28)
      .cy(1.16, 0.02, BL, 1.55, 0.15, 1.75, 1.16, 28)
      .cy(1.06, 0.03, "#6f7277", 1.55, 0.15, 1.75, 1.06, 28);
    for (const s of [-1, 1]) q.bo(0.12, 0.02, 0.9, BL, 1.55 + s * 0.27, 0.18, 1.75);
    q.bo(0.5, 0.02, 0.12, BL, 1.55, 0.18, 1.75);
    rep(8, (i) => q.bl(0.045, J, 1.55 + Math.cos(i * 0.785) * 1.2, 0.17, 1.75 + Math.sin(i * 0.785) * 1.2, 6, 1));
    q.geo(new T.SphereGeometry(0.36, 12, 9).scale(1, 0.85, 1.4), J, 1.55, 0.62, 1.85)
      .geo(new T.SphereGeometry(0.3, 10, 8).scale(1, 0.8, 1.1), BLE, 1.55, 0.66, 2.12)
      .bo(0.14, 0.13, 1.05, J, 1.55, 0.66, 1.05)
      .bo(0.05, 0.42, 0.24, R, 1.55, 0.66, 0.52)
      .bo(0.5, 0.04, 0.14, R, 1.55, 0.78, 0.6)
      .bo(0.76, 0.07, 0.62, R, 1.55, 0.55, 1.85);
    for (const s of [-1, 1])
      q.bo(0.04, 0.04, 1.05, FE, 1.55 + s * 0.28, 0.2, 1.85)
        .bo(0.03, 0.2, 0.03, FE, 1.55 + s * 0.26, 0.22, 1.6)
        .bo(0.03, 0.2, 0.03, FE, 1.55 + s * 0.26, 0.22, 2.1);
    q.cy(0.04, 0.16, FE, 1.55, 0.9, 1.85, 0.04, 6);
    {
      const l = new Lot();
      rep(4, (i) => l.geo(new T.BoxGeometry(1.9, 0.02, 0.09), "#3a3a38", 0, 0, 0, i * 0.785));
      q.mob.push({
        l,
        j: 0,
        f: (o, t) => {
          o.position.set(1.55, 1.07, 1.85);
          o.rotation.y = t * 2.2;
        },
      });
    }
    q.bo(5.9, 0.02, 0.12, J, -0.2, 0.052, 0.98);
    q.bo(0.05, 0.9, 0.05, ALU, -2.8, 0.05, 1.6)
      .bo(0.05, 0.9, 0.05, ALU, -2.8, 0.05, 2.6)
      .cy(0.02, 0.5, OR, -2.62, 0.88, 1.6, 0.12, 8);
    q.herbe(2.1, 0.03, 1.1, -1.8, 0.05, 2.45)
      .buis(-1.8, 1.85, 2)
      .arbre(-2.45, 2.55, 0.8)
      .banc(-1.3, 2.45, 0)
      .lampe(-0.35, 2.9);
    q.marche(
      [
        [-0.6, 2.9],
        [-0.9, 1.4],
        [-1.05, -0.6],
      ],
      3,
      0.62,
      { b: "#c22d25", st: 1 },
    )
      .marche(
        [
          [1.9, -0.6],
          [0.4, 0.9],
          [1, 1.6],
        ],
        6,
        0.7,
        { b: B },
      )
      .marche(
        [
          [-2.9, 1.3],
          [0, 1.2],
          [1.85, -0.6],
        ],
        8,
        0.5,
        { b: "#c22d25" },
      );
    q.dehors((l) =>
      q.perso(l, 0.55, 1.1, 1.8, 5, { b: "#c22d25", st: 1 }).perso(l, -1.3, 2.47, 0, 2, { assis: 1, b: B }),
    );
  },

  /* ---------- la grande serre : trois nefs de fer et de verre, un palmier qui dépasse, un bassin, des allées */
  u_parc(q, g, c) {
    q.bo(6.3, 0.05, 6.3, q.nei ? "#eef3f8" : q.S.so, 0, 0, 0);
    for (const s of [-1, 1])
      q.bo(6.36, 0.09, 0.09, "#c4bdac", 0, 0, s * 3.15).bo(0.09, 0.09, 6.36, "#c4bdac", s * 3.15, 0, 0);
    const S = "#e6d8b6";
    q.bo(1.1, 0.03, 6.1, S, 0, 0.04, 0).bo(6.1, 0.03, 0.8, S, 0, 0.04, 0.75);
    const F = "#f3f5f2",
      Vz = "#bfe0e6",
      nef = (x, z, l, r, h, a) => {
        /* des arceaux, un mur bas de brique, une verrière en demi-cylindre */ q.bq.bo(
          a ? r * 2 + 0.1 : l + 0.1,
          0.3,
          a ? l + 0.1 : r * 2 + 0.1,
          "#b8674a",
          x,
          0.05,
          z,
        );
        q.bo(a ? r * 2 : l, h, a ? l : r * 2, Vz, x, 0.35, z);
        q.geo(
          new T.CylinderGeometry(r, r, l, 20, 1, false, a ? 0 : 0, Math.PI * 2),
          Vz,
          x,
          0.35 + h,
          z,
          a ? 0 : 1.571,
          1.571,
        );
        const n = Math.round(l / 0.42);
        rep(n + 1, (i) => {
          const d = -l / 2 + (i * l) / n;
          q.geo(
            new T.TorusGeometry(r + 0.015, 0.025, 5, 18, Math.PI),
            F,
            x + (a ? 0 : d),
            0.35 + h,
            z + (a ? d : 0),
            a ? 0 : 1.571,
          );
          for (const s of [-1, 1]) q.bo(0.05, h, 0.05, F, x + (a ? s * r : d), 0.35, z + (a ? d : s * r));
        });
        rep(5, (i) => {
          const an = 0.35 + i * 0.61,
            X = Math.cos(an) * (r + 0.01),
            Y = Math.sin(an) * (r + 0.01);
          q.bo(a ? 0.03 : l, 0.03, a ? l : 0.03, F, x + (a ? X : 0), 0.35 + h + Y, z + (a ? 0 : X));
        });
        for (const s of [-1, 1])
          q.bo(a ? 0.05 : l, 0.05, a ? l : 0.05, F, x + (a ? s * r : 0), 0.33 + h, z + (a ? 0 : s * r));
      };
    const h = [0.9, 1.1, 1.35, 1.6][g];
    nef(-1.75, -1.65, 1.9, 0.95, h * 0.8, 0);
    nef(1.75, -1.65, 1.9, 0.95, h * 0.8, 0);
    /* la rotonde, sa coupole, sa lanterne */ q.bq.cy(1.35, 0.35, "#b8674a", 0, 0.05, -1.65, 1.35, 24);
    q.cy(1.3, h + 0.5, Vz, 0, 0.4, -1.65, 1.3, 24);
    q.geo(new T.SphereGeometry(1.32, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), Vz, 0, 0.9 + h, -1.65);
    rep(12, (i) => {
      const a = i * 0.5236;
      q.bo(0.05, h + 0.5, 0.05, F, Math.cos(a) * 1.31, 0.4, -1.65 + Math.sin(a) * 1.31);
      if (i < 6) q.geo(new T.TorusGeometry(1.34, 0.025, 5, 22, Math.PI), F, 0, 0.9 + h, -1.65, a);
    });
    for (const [e, r] of [
      [0, 1.34],
      [0.55, 1.22],
      [0.98, 0.9],
    ])
      q.geo(new T.TorusGeometry(r, 0.03, 5, 26), F, 0, 0.9 + h + e, -1.65, 0, 1.571);
    q.cy(0.28, 0.35, F, 0, 2.2 + h, -1.65, 0.28, 10)
      .cy(0.36, 0.3, q.tt("#4f9a86"), 0, 2.55 + h, -1.65, 0.04, 10)
      .bl(0.05, J, 0, 2.9 + h, -1.65, 6);
    /* derrière le verre, du vert ; le palmier pousse contre la coupole */ rep(9, (i) => {
      const x = -2.5 + i * 0.62;
      if (Math.abs(x) < 1.2) return;
      q.bl(0.3, [V, V2, "#4f9f5c"][i % 3], x, 0.75, -1.65 + ((i % 2) - 0.5) * 0.5, 7);
    });
    q.cy(0.09, h + 0.7, "#8a6a45", 0, 0.4, -1.65, 0.07, 7);
    rep(7, (i) =>
      q.geo(
        new T.BoxGeometry(0.72, 0.05, 0.16),
        i % 2 ? "#3f8a5a" : "#4f9f5c",
        Math.cos(i * 0.9) * 0.36,
        1.15 + h,
        -1.65 + Math.sin(i * 0.9) * 0.36,
        -i * 0.9,
        0,
        -0.3,
      ),
    );
    q.bo(1.35, 1.3, 0.6, F, 0, 0.05, -0.12).geo(pignon(1.5, 0.45, 0.7), c, 0, 1.35, -0.12);
    q.porte(0, 0.2, 0.8, 1.02, c);
    q.bo(1.5, 0.3, 0.05, "#fffaf0", 0, 1.12, 0.27);
    q.nom("La grande serre", c, 0, 1.27, 0.31, 1.45);
    /* le bassin rond et son jet, les parterres dessinés */ q.cy(0.95, 0.16, BET, 0, 0.05, 2, 0.95, 26)
      .cy(0.83, 0.03, "#7fb5cc", 0, 0.195, 2, 0.83, 26)
      .cy(0.16, 0.35, BET, 0, 0.17, 2, 0.1, 10)
      .cy(0.32, 0.06, BET, 0, 0.5, 2, 0.36, 14);
    rep(8, (i) => {
      const l = new Lot();
      l.bl(0.05, "#e6f4fa", 0, 0, 0, 5);
      q.mob.push({
        l,
        f: (o, t) => {
          const u = (t * 0.9 + i / 8) % 1,
            a = i * 2.4;
          o.position.set(Math.cos(a) * u * 0.55, 0.6 + u * 2.2 - u * u * 2.5, 2 + Math.sin(a) * u * 0.55);
        },
      });
    });
    for (const s of [-1, 1]) {
      q.fleurs(s * 1.95, 1.45, 1.8, 0.34, 0.06);
      q.fleurs(s * 1.95, 2.75, 1.8, 0.34, 0.06);
      q.buis(s * 1.95, 1.15, 2)
        .banc(s * 1.95, 2.1, 0)
        .arbre(s * 2.85, 2.1, 0.95)
        .arbre(s * 2.75, 0.2, 0.75, 1)
        .lampe(s * 0.85, 2.95);
      q.cy(0.2, 0.5, "#c8553d", s * 0.75, 0.05, 0.55, 0.16, 9).bl(0.24, V2, s * 0.75, 0.72, 0.55, 8);
    }
    q.marche(
      [
        [-0.25, 3.05],
        [-0.95, 2],
        [-0.2, 0.5],
      ],
      3,
      0.28,
      { vx: 1, canne: 1 },
    )
      .marche(
        [
          [0.3, 3.05],
          [1.05, 2],
          [0.2, 0.5],
        ],
        6,
        0.32,
      )
      .marche(
        [
          [-3, 0.75],
          [3, 0.75],
        ],
        8,
        0.4,
        { b: BL },
      )
      .marche(
        [
          [3, 0.85],
          [-3, 0.85],
        ],
        5,
        0.3,
        { vx: 1 },
      )
      .dehors((l) =>
        q
          .perso(l, -1.75, 2.12, 0, 4, { assis: 1, vx: 1 })
          .perso(l, -2.1, 2.12, 0, 7, { assis: 1 })
          .perso(l, 1.9, 2.12, 0, 2, { assis: 1, b: BL })
          .perso(l, 1.1, 1.15, -0.6, 9, { e: 0.65, b: J }),
      );
  },

  /* ---------- la centrale verte : une chaufferie au bois, un champ de panneaux, une petite éolienne, des carrés de légumes et le tri des déchets */
  u_eco(q, g, c) {
    sol(q, "#ddd3b8");
    const n = [1, 1, 2, 2][g],
      x = -1.3,
      z = -1.75;
    q.bo(3.2, n + 0.45, 2.3, BOIS, x, 0.05, z);
    rep(21, (i) => q.bo(0.045, n + 0.45, 2.34, i % 7 == 3 ? c : "#b27a50", x - 1.55 + i * 0.155, 0.05, z));
    rep(15, (i) => q.bo(3.24, n + 0.45, 0.045, "#b27a50", x, 0.05, z - 1.1 + i * 0.157));
    q.bo(1.5, 0.8, 0.08, VTF, x - 0.55, 0.35, z + 1.16)
      .bo(1.5, 0.05, 0.1, BL, x - 0.55, 0.74, z + 1.16)
      .bo(0.05, 0.8, 0.1, BL, x - 0.55, 0.35, z + 1.16);
    /* on voit la flamme par la vitre */ q.bo(0.5, 0.4, 0.1, OR, x - 0.75, 0.42, z + 1.16, 0, 1).bo(
      0.24,
      0.24,
      0.11,
      J,
      x - 0.75,
      0.42,
      z + 1.165,
      0,
      1,
    );
    q.geo(new T.BoxGeometry(3.4, 0.1, 2.75), q.tt("#6f8f57"), x, n + 0.98, z, 0, 0.36);
    rep(4, (i) =>
      q.geo(
        new T.BoxGeometry(0.72, 0.05, 2.1),
        q.nei ? "#dfe7ee" : "#1f3f74",
        x - 1.2 + i * 0.8,
        n + 1.07,
        z + 0.02,
        0,
        0.36,
      ),
    );
    /* la cheminée, sa vapeur blanche, le silo de bois */ q.cy(0.2, n + 3.1, ALU, 0.75, 0.05, -2.5, 0.17, 12).cy(
      0.24,
      0.1,
      c,
      0.75,
      n + 3.1,
      -2.5,
      0.24,
      12,
    );
    rep(3, (i) => q.cy(0.215, 0.07, c, 0.75, 1 + i * 0.9, -2.5, 0.215, 12));
    rep(5, (i) => {
      const l = new Lot();
      l.bl(0.22, "#f4f6f7", 0, 0, 0, 7);
      q.mob.push({
        l,
        f: (o, t) => {
          const u = (t * 0.13 + i / 5) % 1;
          o.position.set(0.75 + u * 1.2, n + 3.25 + u * 1.6, -2.5 + u * 0.2);
          o.scale.setScalar(0.35 + u * 1.2);
        },
      });
    });
    q.bo(1.15, 0.85, 1.25, "#b9b5aa", 0.85, 0.05, -1.35);
    rep(26, (i) =>
      q.geo(
        new T.BoxGeometry(0.24, 0.09, 0.1),
        i % 3 ? "#b98a52" : "#d1a56b",
        0.42 + hach(i, 1) * 0.86,
        0.92 + hach(i, 2) * 0.16,
        -1.85 + hach(i, 3) * 1,
        hach(i, 4) * 3,
        hach(i, 5),
      ),
    );
    /* l'éolienne à axe vertical */ q.cy(0.06, 2.6, ALU, 2.5, 0.05, -2.3, 0.045, 8);
    {
      const l = new Lot();
      rep(3, (i) => {
        const a = i * 2.094;
        l.geo(new T.BoxGeometry(0.05, 1.25, 0.2), BL, Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42, -a);
        for (const y of [-0.4, 0.4])
          l.geo(new T.BoxGeometry(0.42, 0.03, 0.05), ALU, Math.cos(a) * 0.21, y, Math.sin(a) * 0.21, -a);
      });
      q.mob.push({
        l,
        j: 0,
        f: (o, t) => {
          o.position.set(2.5, 2.75, -2.3);
          o.rotation.y = t * 1.7;
        },
      });
    }
    /* les panneaux au sol, le potager, la serre basse */ rep(3, (i) =>
      q.solaire(2.05, 0.05, -0.75 + i * 0.62, 1.6, 1),
    );
    q.herbe(2.9, 0.03, 1.95, -1.55, 0.05, 1.95);
    rep(6, (i) => {
      const X = -2.6 + (i % 3) * 0.92,
        Z = 1.5 + ((i / 3) | 0) * 0.85;
      q.bo(0.78, 0.2, 0.6, BOIS2, X, 0.05, Z).bo(0.7, 0.03, 0.52, "#5b4630", X, 0.24, Z);
      if (!q.nei && !q.S.nu)
        rep(6, (j) =>
          q.bl(
            0.075,
            [
              [V2, V],
              [R, V2],
              [OR, V],
              ["#8fce5a", V2],
              [J, V],
              ["#8f5fb5", V2],
            ][i][j % 2],
            X - 0.26 + (j % 3) * 0.26,
            0.32,
            Z - 0.13 + ((j / 3) | 0) * 0.26,
            5,
          ),
        );
    });
    /* le tri : cinq bacs de couleur, un composteur qui fume un peu */ rep(5, (i) =>
      q
        .bo(0.34, 0.46, 0.36, [J, B, V, "#8a5a34", G][i], 0.55 + i * 0.42, 0.05, 1.45)
        .bo(0.36, 0.05, 0.38, FE, 0.55 + i * 0.42, 0.51, 1.45)
        .bo(0.16, 0.03, 0.03, BL, 0.55 + i * 0.42, 0.34, 1.64),
    );
    q.bo(0.7, 0.45, 0.6, BOIS2, 0.75, 0.05, 2.45).bo(0.6, 0.08, 0.5, "#4a3626", 0.75, 0.46, 2.45);
    q.bo(2.2, 0.4, 0.07, BL, x, n + 0.02, z + 1.22);
    q.nom("La centrale verte", c, x, n + 0.22, z + 1.27, 2);
    q.porte(-0.1, z + 1.17, 0.6, 0.95, c);
    q.arbre(2.6, 2.6, 1.05).arbre(1.75, 2.75, 0.7).buis(2.1, 2.1, 0.9).lampe(0.05, 2.9).velos(-0.15, 0.4, 4);
    q.marche(
      [
        [0, 3.05],
        [0.1, 1],
        [-0.1, -0.4],
      ],
      4,
      0.42,
      { b: V2 },
    )
      .marche(
        [
          [2.95, 1.9],
          [1, 1.95],
          [0.8, 1.75],
        ],
        7,
        0.36,
        { b: BL },
      )
      .dehors((l) =>
        q
          .perso(l, -2.1, 1.1, 0, 3, { b: V2 })
          .perso(l, -1.2, 2.75, 3.1, 8, { vx: 1, b: J })
          .perso(l, 1.05, 1.85, 3.14, 5, { b: "#8fd0c4" }),
      );
  },
});
export const NIVC = {
  u_rech: [3, 4, 5, 6],
  u_cancer: [1, 2, 3, 4],
  u_coeur: [2, 3, 4, 5],
  u_mere: [2, 3, 4, 5],
  u_prox: [1, 1, 2, 2],
  u_urge: [2, 3, 3, 4],
  u_parc: [1, 2, 2, 2],
  u_eco: [1, 1, 2, 2],
};

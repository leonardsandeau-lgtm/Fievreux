/* L'avenue de l'hôpital, telle qu'on l'aménage : ce que chaque choix de trajets.js pose dans la rue, les chantiers, les couleurs de la circulation, et l'ambulance prise dans un bouchon.
   Aucun effet sur les règles. Abscisse zr : voir circulation.js. */
import * as T from "./trois.js";
import { rep, R, B, J, V, V2, BL, FE, OR, CI, MA, RO, PEAU, Lot, groupe, vide, auto } from "./formes.js";
import { fileN, fileS, sol, GI, RG } from "./circulation.js";
import { relief as relA, onde } from "./cite.js";
import { mOuvrage } from "./detail.js";
import { N } from "./donnees.js";
import { T as P } from "./moteur.js";
import { NOEUD, KN, fait, niveau, etat } from "./trajets.js";
/* l'avenue dessinée : ses abscisses sont comptées depuis son axe */
let CX = 0;
const relief = (x, zr) => relA(CX + x, zr);
export const Z0V = 22 * P + 36.5;
const G = "#8d8b85",
  ALU = "#dfe3e6",
  BOIS = "#a8703f",
  COU = ["#2f9d6c", "#e0a01e", "#c22d25"];
/* où se trouve un point de passage, en coordonnées de la scène */
export const zDe = (E, n) => (n == "porte" ? (E.ile.z1 + 1) * P + 8.6 : Z0V + NOEUD[n].zr);
export const ou = (E, n, CO) => [CO, zDe(E, n)];
/* le point de passage sous le curseur */
export const sous = (E, x, z, CO) => {
  const a = Math.abs(x - CO);
  for (const n of KN) {
    const d = Math.abs(z - zDe(E, n)),
      l = n == "rond" ? 6.2 : n == "porte" ? 7.6 : 4.6;
    if (a < l && d < (n == "rond" ? 5.6 : 4)) return n;
  }
  if (a < 4.2 && z > Z0V + 1 && z < Z0V + GI) {
    const d = (n) => Math.abs(z - zDe(E, n));
    return ["quai", "halles", "rond"].sort((a, b) => d(a) - d(b))[0];
  }
  return null;
};
/* un repère posé sur le trottoir, à l'endroit voulu */
const ici = (q, x, zr, f, y = 0) => {
  const o = new Lot();
  f(o);
  const h = (zr > 0 ? relief(x, zr) : 0) + y;
  for (const k of ["a", "b"])
    for (const g of o[k]) {
      g.translate(x, h, zr);
      q[k].push(g);
    }
};
/* un passant : des jambes, un manteau, une tête, à la taille de ceux qui marchent sur la carte */
const gens = (q, x, z, c, h = 0.42, y = 0.08) => {
  const t = h / 0.42;
  q.bo(0.2 * t, 0.3 * t, 0.13 * t, "#39466b", x, y, z)
    .cy(0.18 * t, 0.58 * t, c, x, y + 0.27 * t, z, 0.13 * t, 9)
    .bl(0.16 * t, PEAU[(Math.abs(x * 7 + z * 3) | 0) % 4], x, y + 1.02 * t, z, 9);
};
const cone = (q, x, z) =>
  q
    .cy(0.15, 0.04, FE, x, 0, z, 0.15, 8)
    .cy(0.11, 0.34, OR, x, 0.04, z, 0.02, 8)
    .cy(0.085, 0.07, BL, x, 0.16, z, 0.07, 8);
const poteau = (q, x, z, h) => q.cy(0.05, h, G, x, 0, z, 0.05, 7);
const fleche = (q, x, y, z, s, c = FE) =>
  q
    .bo(0.62, 0.13, 0.03, c, x, y, z)
    .geo(new T.ConeGeometry(0.19, 0.3, 3), c, x + s * 0.42, y + 0.065, z, 0, 0, s > 0 ? -1.571 : 1.571);
const camion = (q, x, z, c, ry = 0) => {
  const o = new Lot();
  o.bo(1.15, 1.25, 2.2, BL, 0, 0.34, -0.35)
    .bo(1.17, 0.5, 1.5, c, 0, 0.66, -0.35)
    .bo(1.1, 0.95, 0.85, c, 0, 0.3, 1.2)
    .bo(0.98, 0.4, 0.05, "#33506e", 0, 0.75, 1.63)
    .bo(1.12, 0.12, 3.1, FE, 0, 0.22, 0.1);
  for (const s of [-0.52, 0.52])
    for (const b of [-0.95, 1.15]) o.geo(new T.CylinderGeometry(0.24, 0.24, 0.16, 12), FE, s, 0.24, b, 0, 0, 1.571);
  for (const k of ["a", "b"])
    for (const g of o[k]) {
      g.rotateY(ry);
      g.translate(x, 0, z);
      q[k].push(g);
    }
};
/* la largeur libre entre les deux ponts quand ils se suivent à trois cases, et la bretelle ouverte dans le parapet */
const FENTE = 1.4;
export const serre = (E, CO) => !!E.acc?.p2 && !E.acc.p2.e && ((E.acc.p2.c % N) + 0.5) * P - CO < 8;
export const bretelle = (E) => ["depose", "nuit"].includes(fait(E, "porte"));
const plateau = (q, l = 3.3, p = 8.4) => {
  /* une plateforme accrochée au pont */ q.bo(l, 0.22, p, "#b9b5aa", l / 2, -0.24, 0)
    .bo(l, 0.34, 0.14, "#8f8b80", l / 2, -0.5, p / 2 - 0.05)
    .bo(l, 0.34, 0.14, "#8f8b80", l / 2, -0.5, -p / 2 + 0.05);
  for (const z of [-p / 2 + 1, p / 2 - 1]) q.cy(0.3, 2, "#8f8b80", l - 0.6, -2.3, z, 0.36, 10);
  for (let z = -p / 2 + 0.1; z <= p / 2; z += p / 10 - 0.01) q.bo(0.06, 0.5, 0.06, ALU, l - 0.08, 0, z);
  q.bo(0.06, 0.06, p, ALU, l - 0.08, 0.48, 0);
};
/* chaque aménagement, autour de son point. s : les côtés de la rue */
const DES = {
  depose: (q, z, zr, serre) =>
    ici(q, 3.25, z, (o) => {
      if (serre) {
        /* le second pont est tout près : un simple quai tient entre les deux, et l'on descend depuis la voie */
        plateau(o, FENTE);
        o.bo(FENTE - 0.1, 0.1, 8.2, "#efe6d2", FENTE / 2, -0.02, 0).bo(0.14, 0.03, 8.2, J, 0.16, 0.08, 0);
        for (const s of [-3, 0, 3]) o.cy(0.07, 2.1, "#197754", 1.2, 0, s, 0.07, 8);
        o.bo(1.35, 0.1, 7.6, "#197754", 0.68, 2.1, 0).bo(1.37, 0.12, 0.3, BL, 0.68, 2.1, 0);
        o.bo(0.3, 0.42, 1.6, BOIS, 1.1, 0.08, -1.5);
        gens(o, 0.65, -0.3, R);
        gens(o, 0.75, 0.5, B, 0.3);
        gens(o, 0.6, 2.2, "#e0a01e");
        return;
      }
      plateau(o);
      o.bo(1.5, 0.03, 7.6, "#8a8c92", 0.85, -0.02, 0);
      rep(4, (i) => o.bo(1.5, 0.02, 0.08, BL, 0.85, 0.01, -3.6 + i * 2.4));
      o.bo(1.5, 0.1, 7.4, "#efe6d2", 2.35, -0.02, 0);
      for (const s of [-3, 0, 3]) o.cy(0.07, 2.1, "#197754", 2.75, 0, s, 0.07, 8);
      o.geo(new T.BoxGeometry(2.7, 0.1, 7.6), "#197754", 1.75, 2.2, 0, 0, 0, 0.1).geo(
        new T.BoxGeometry(2.72, 0.12, 0.3),
        BL,
        1.75,
        2.21,
        0,
        0,
        0,
        0.1,
      );
      o.bo(0.34, 0.42, 1.6, BOIS, 2.75, 0, -1.5)
        .bo(0.06, 0.5, 0.5, B, 2.9, 1.2, 1.6)
        .bo(0.07, 0.3, 0.08, BL, 2.86, 1.3, 1.6)
        .bo(0.07, 0.08, 0.3, BL, 2.86, 1.41, 1.6);
      gens(o, 2.1, -0.4, R);
      gens(o, 2.25, 0.2, B, 0.3);
      gens(o, 2.1, 2.4, "#e0a01e");
    }),
  nuit: (q, z, zr, serre) =>
    ici(q, 3.25, z, (o) => {
      if (serre) {
        plateau(o, FENTE);
        camion(o, 0.72, -1.6, "#3a3f6b");
        rep(3, (i) =>
          o.bo(0.44, 0.34, 0.44, ["#c99f6b", "#d8b083", "#b98a58"][i], 0.75, 0.02 + (i >> 1) * 0.34, 1 + (i % 2) * 0.5),
        );
        poteau(o, 1.15, 3.3, 2.3);
        o.geo(new T.CylinderGeometry(0.55, 0.55, 0.08, 22), "#1d2a5c", 1.15, 2.5, 3.3, 0, 0, 1.571)
          .geo(new T.CylinderGeometry(0.32, 0.32, 0.1, 18), J, 1.11, 2.5, 3.32, 0, 0, 1.571)
          .geo(new T.CylinderGeometry(0.27, 0.27, 0.13, 18), "#1d2a5c", 1.22, 2.58, 3.32, 0, 0, 1.571);
        gens(o, 0.5, 2.3, OR, 0.42, 0);
        return;
      }
      plateau(o);
      o.bo(2.9, 0.05, 7.8, "#55565c", 1.5, -0.02, 0);
      camion(o, 0.95, -1.4, "#3a3f6b");
      rep(3, (i) =>
        o.bo(0.44, 0.34, 0.44, ["#c99f6b", "#d8b083", "#b98a58"][i], 2.2, 0.02 + (i % 2) * 0.34, 0.6 + (i >> 1) * 0.5),
      );
      poteau(o, 2.7, 2.6, 2.3);
      o.geo(new T.CylinderGeometry(0.62, 0.62, 0.08, 22), "#1d2a5c", 2.7, 2.5, 2.6, 0, 0, 1.571)
        .geo(new T.CylinderGeometry(0.36, 0.36, 0.1, 18), J, 2.66, 2.5, 2.62, 0, 0, 1.571)
        .geo(new T.CylinderGeometry(0.3, 0.3, 0.13, 18), "#1d2a5c", 2.82, 2.6, 2.62, 0, 0, 1.571);
      gens(o, 2, -0.3, OR);
      o.cy(0.06, 2.4, FE, 2.8, 0, -3, 0.06, 7)
        .bo(0.9, 0.1, 0.24, FE, 2.45, 2.35, -3)
        .bo(0.5, 0.05, 0.2, "#ffe9a8", 2.25, 2.3, -3, 0, 1);
    }),
  feux: (q, z, zr) => {
    for (const s of [-1, 1])
      ici(q, s * 4.6, zr - s * 3.4, (o) => {
        o.cy(0.11, 4.3, FE, 0, 0, 0, 0.09, 9)
          .bo(2.9, 0.12, 0.14, FE, -s * 1.35, 4.1, 0)
          .bo(0.44, 1.1, 0.34, FE, -s * 2.5, 3.05, 0);
        rep(3, (i) =>
          o.bl(0.14, ["#ff4b3a", "#6d5a24", "#2e6a48"][i], -s * 2.5, 3.9 - i * 0.33, s * 0.18, 9, i ? 0 : 1),
        );
        o.bo(1.05, 0.7, 0.08, "#2b5fb0", -s * 1.2, 3.3, 0)
          .bo(0.12, 0.46, 0.1, BL, -s * 1.2, 3.42, 0)
          .bo(0.46, 0.12, 0.1, BL, -s * 1.2, 3.59, 0)
          .bo(0.5, 1, 0.4, ALU, 0, 0, s * 0.55)
          .bl(0.13, "#4fb7ff", 0, 4.45, 0, 9, 1);
      });
  },
  arret: (q, z, zr) => {
    for (const s of [-1, 1])
      ici(q, s * 5, zr + 5.2, (o) => {
        o.bo(1.3, 0.08, 5.4, "#efe6d2", 0, 0, 0)
          .bo(1.3, 0.03, 0.16, J, 0, 0.08, -2.6)
          .bo(0.14, 0.03, 5.4, J, -s * 0.58, 0.08, 0);
        for (const a of [-1.7, 0, 1.7]) o.cy(0.06, 2.05, "#23479a", s * 0.4, 0.08, a, 0.06, 7);
        o.bo(0.04, 1.3, 3.4, "#bfe0ee", s * 0.45, 0.5, 0)
          .bo(1.5, 0.12, 4.2, "#23479a", -s * 0.05, 2.1, 0)
          .bo(1.52, 0.14, 0.5, J, -s * 0.05, 2.09, 1.2)
          .bo(0.34, 0.08, 2.4, BOIS, s * 0.15, 0.48, -0.2)
          .cy(0.06, 2.6, FE, -s * 0.3, 0, 2.45, 0.06, 7)
          .bo(0.1, 0.7, 0.9, FE, -s * 0.3, 1.95, 2.45)
          .bo(0.12, 0.5, 0.7, "#ffb33a", -s * 0.32, 2.05, 2.45, 0, 1);
        gens(o, -s * 0.15, -1, RO);
        gens(o, -s * 0.1, -0.4, V2);
        gens(o, 0, 1.3, B, 0.34);
      });
  },
  sens: (q, z, zr) => {
    for (const s of [-1, 1])
      ici(q, s * 4.9, zr + s * 2.9, (o) => {
        poteau(o, 0, 0, 2.9);
        o.bo(1.5, 0.62, 0.08, B, 0, 2.3, 0);
        fleche(o, -s * 0.1, 2.55, 0.06, -s, BL);
        fleche(o, -s * 0.1, 2.55, -0.06, -s, BL);
      });
    for (const s of [-1, 1])
      ici(q, s * 4.9, zr - s * 2.9, (o) => {
        poteau(o, 0, 0, 2.2);
        o.geo(new T.CylinderGeometry(0.5, 0.5, 0.08, 22), R, 0, 2.45, 0, 0, 1.571).bo(0.66, 0.16, 0.1, BL, 0, 2.37, 0);
      });
    for (const s of [-1, 1])
      rep(2, (i) =>
        ici(
          q,
          s * (8 + i * 5),
          zr + onde(CX + s * (8 + i * 5), zr),
          (o) => {
            o.bo(1.5, 0.02, 0.24, BL, 0, 0.05, 0).geo(new T.ConeGeometry(0.42, 0.8, 3), BL, 1, 0.06, 0, 0, 0, -1.571);
          },
          0.03,
        ),
      );
  },
  marche: (q, z, zr) => {
    for (const s of [-1, 1])
      ici(q, s * 9, zr + onde(CX + s * 9, zr), (o) => {
        o.bo(7.6, 0.05, 2.9, "#e8d3b0", 0, 0.03, 0);
        for (let i = 0; i < 8; i++)
          for (let j = 0; j < 3; j++)
            if ((i + j) % 2) o.bo(0.95, 0.02, 0.95, "#dcb98c", -3.35 + i * 0.95, 0.08, -0.95 + j * 0.95);
        rep(3, (i) => {
          const x = -2.5 + i * 2.5,
            c = [R, V2, "#c2409a", B, OR, J][i + (s > 0 ? 3 : 0)];
          o.bo(1.7, 0.5, 0.7, BOIS, x, 0.06, -0.7);
          rep(5, (k) => o.bl(0.11, [R, OR, J, V, "#6a3f9c"][(k + i) % 5], x - 0.6 + k * 0.3, 0.62, -0.7, 6));
          for (const a of [-0.8, 0.8])
            o.cy(0.03, 1.5, BL, x + a, 0.06, -0.2, 0.03, 5).cy(0.03, 1.5, BL, x + a, 0.06, -1.1, 0.03, 5);
          rep(4, (k) =>
            o.geo(new T.BoxGeometry(0.46, 0.05, 1.35), k % 2 ? BL : c, x - 0.68 + k * 0.455, 1.62, -0.65, 0, 0.16),
          );
          gens(o, x - 0.3, 0.35, [CI, RO, J][i]);
          gens(o, x + 0.5, 0.75, [B, V, R][i], i ? 0.42 : 0.3);
        });
        for (const a of [-1, 0, 1]) o.cy(0.09, 0.6, FE, -s * 3.9, 0.03, a, 0.08, 8).bl(0.1, J, -s * 3.9, 0.66, a, 7);
        rep(7, (i) =>
          o.geo(
            new T.ConeGeometry(0.12, 0.28, 4),
            [R, J, B][i % 3],
            -3 + i,
            2.35 - 0.25 * Math.sin((i / 6) * 3.14),
            1.1,
            0.785,
            3.14,
          ),
        );
        o.cy(0.05, 2.5, MA, -3.5, 0, 1.1, 0.05, 6).cy(0.05, 2.5, MA, 3.5, 0, 1.1, 0.05, 6);
      });
  },
  relais: (q) => {
    const zr = GI + 5.5,
      x = -11.5,
      h = Math.max(relief(x - 4, zr + 4), relief(x + 4, zr + 4), relief(x, zr - 4));
    const o = new Lot();
    o.bo(9.4, 2.2, 10.4, "#c3beb2", 0, -2.1, 0).bo(8.8, 0.06, 9.8, "#6f7077", 0, 0.08, 0);
    rep(6, (i) => o.bo(0.08, 0.02, 2.6, BL, -4 + i * 1.5, 0.15, -3.3).bo(0.08, 0.02, 2.6, BL, -4 + i * 1.5, 0.15, 3.3));
    rep(5, (i) => {
      const c = [OR, V2, BL, B, R][i];
      for (const s of [-1, 1])
        if ((i * 3 + s) % 4) {
          const a = -3.25 + i * 1.5,
            z = s * 3.3;
          o.bo(1, 0.36, 2.1, c, a, 0.33, z)
            .bo(0.84, 0.34, 1.1, "#6f8bb5", a, 0.68, z - 0.1)
            .bo(0.8, 0.05, 0.8, c, a, 1.02, z - 0.1);
          for (const u of [-0.46, 0.46])
            for (const w of [-0.65, 0.65])
              o.geo(new T.CylinderGeometry(0.22, 0.22, 0.14, 10), FE, a + u, 0.3, z + w, 0, 0, 1.571);
        }
    });
    o.bo(2.2, 1.3, 3.4, "#197754", 2.2, 0.4, 0)
      .bo(2.24, 0.5, 2.9, "#33506e", 2.2, 1, 0)
      .bo(2, 0.06, 3.1, BL, 2.2, 1.7, 0);
    for (const s of [-1.05, 1.05])
      for (const b of [-1, 1]) o.geo(new T.CylinderGeometry(0.28, 0.28, 0.14, 12), FE, 2.2 + s, 0.36, b, 0, 0, 1.571);
    o.cy(0.08, 4.2, G, 4.1, 0.1, -4.3, 0.08, 8)
      .bo(1.5, 1.5, 0.12, "#23479a", 4.1, 3.4, -4.3)
      .bo(0.2, 1, 0.16, BL, 3.9, 3.62, -4.3)
      .bo(0.55, 0.18, 0.16, BL, 4.1, 4.44, -4.3)
      .bo(0.55, 0.18, 0.16, BL, 4.1, 4.02, -4.3)
      .bo(0.18, 0.5, 0.16, BL, 4.35, 4.08, -4.3);
    rep(4, (i) =>
      o.cy(0.3, 0.9, "#7a5636", -4.4, 0.1, -3.6 + i * 2.4, 0.34, 6).bl(0.62, V, -4.4, 1.4, -3.6 + i * 2.4, 9),
    );
    for (const k of ["a", "b"])
      for (const g of o[k]) {
        g.translate(x, h + 0.05, zr);
        q[k].push(g);
      }
  },
  devie: (q, z, zr, d) => {
    for (const s of [-1, 1])
      ici(q, s * 4.7, GI - 9.5, (o) => {
        for (const a of [-0.75, 0.75]) o.cy(0.06, 2.2, FE, a, 0, 0, 0.06, 7);
        o.bo(2.3, 0.85, 0.1, OR, 0, 1.5, 0).bo(2.1, 0.66, 0.12, "#ffb04a", 0, 1.6, 0);
        fleche(o, 0, 1.86, 0.08, s);
        fleche(o, 0, 1.86, -0.08, s);
        o.bl(0.13, "#ffd24a", -0.95, 2.5, 0, 8, 1).bl(0.13, "#ffd24a", 0.95, 2.5, 0, 8, 1);
        cone(o, -s * 1.3, 0.5);
        cone(o, -s * 1.3, -0.6);
      });
  },
  camions: (q, z, zr) => {
    for (const s of [-1, 1])
      ici(q, s * 4.7, GI - 9.5, (o) => {
        poteau(o, 0, 0, 2.4);
        o.geo(new T.CylinderGeometry(0.72, 0.72, 0.08, 26), R, 0, 2.75, 0, 0, 1.571)
          .geo(new T.CylinderGeometry(0.54, 0.54, 0.11, 26), BL, 0, 2.75, 0, 0, 1.571)
          .bo(0.46, 0.32, 0.14, FE, -0.1, 2.62, 0)
          .bo(0.2, 0.22, 0.14, FE, 0.27, 2.62, 0)
          .bo(0.85, 0.24, 0.08, BL, 0, 1.7, 0);
      });
    ici(q, 4.9, GI - 7.4, (o) => {
      /* la personne qui règle la circulation */ o.cy(0.2, 0.75, "#1d2a5c", 0, 0.1, 0, 0.15, 9)
        .bl(0.16, PEAU[1], 0, 1, 0, 9)
        .cy(0.2, 0.1, "#1d2a5c", 0, 1.1, 0, 0.18, 12)
        .bo(0.26, 0.02, 0.2, FE, 0, 1.1, 0.12)
        .geo(new T.BoxGeometry(0.6, 0.1, 0.1), "#1d2a5c", -0.38, 0.72, 0, 0, 0, -0.15)
        .bl(0.08, BL, -0.68, 0.77, 0, 7)
        .bo(0.42, 0.28, 0.02, "#d9f04a", 0, 0.45, 0.17)
        .cy(0.45, 0.1, ALU, 0, 0, 0, 0.45, 14);
    });
  },
};
/* le chantier : palissades, cônes, engin */
const chantier = (q, E, n) => {
  const zr = zDe(E, n) - Z0V;
  for (const s of n == "porte" ? [1] : [-1, 1])
    ici(q, s * (n == "porte" ? 3.1 : 4.7), n == "rond" ? GI - 9 : zr + (n == "porte" ? 0 : s * 3), (o) => {
      rep(3, (i) => {
        o.bo(0.1, 0.24, 1.1, i % 2 ? R : BL, 0, 0.5, -1.5 + i * 1.15).bo(
          0.1,
          0.24,
          1.1,
          i % 2 ? BL : R,
          0,
          0.24,
          -1.5 + i * 1.15,
        );
        for (const a of [-0.4, 0.4]) o.bo(0.5, 0.06, 0.07, FE, 0, 0, -1.5 + i * 1.15 + a);
      });
      cone(o, -s * 0.6, -1.9);
      cone(o, -s * 0.75, -0.6);
      cone(o, -s * 0.75, 0.7);
      cone(o, -s * 0.6, 2);
      gens(o, s * 0.55, -0.5, OR);
      gens(o, s * 0.6, 0.5, "#e0a01e");
      o.bo(0.5, 0.28, 0.9, "#a9937a", s * 0.7, 0, 1.6)
        .cy(0.05, 1.6, G, 0, 0, 2.1, 0.05, 6)
        .geo(new T.ConeGeometry(0.42, 0.7, 3), R, 0, 1.75, 2.1, 0)
        .geo(new T.ConeGeometry(0.28, 0.48, 3), "#ffd24a", 0, 1.77, 2.14, 0);
    });
};
/* les couleurs de la circulation : deux rubans, un par sens, du pont au rond-point */
const ruban = (q, E, ps, pn) => {
  const a = KN.map((n) => [zDe(E, n) - Z0V, niveau(E, n)]),
    z0 = a[0][0] - 4,
    c = (zr) => {
      let b = a[0];
      for (const k of a) if (Math.abs(k[0] - zr) < Math.abs(b[0] - zr)) b = k;
      return Math.abs(b[0] - zr) < 6.5 ? COU[etat(b[1])] : COU[Math.max(0, etat(b[1]) - 1)];
    };
  for (let zr = z0; zr < GI - 4; zr += 1.5)
    for (const [f, p] of [
      [fileS, ps],
      [fileN, pn],
    ]) {
      const x = f(zr, p),
        h = zr > 0 ? relief(x, zr + 0.75) - relief(x, zr - 0.75) : 0;
      q.geo(
        new T.BoxGeometry(0.5, 0.04, 1.28),
        c(zr),
        x + (f == fileS ? -1.05 : 1.05),
        (zr > 0 ? relief(x, zr) : 0) + 0.07,
        zr,
        0,
        -Math.atan(h / 1.5),
        0,
        1,
      );
    }
  rep(20, (i) => {
    const t = 0.5 + i * 0.27;
    q.geo(
      new T.BoxGeometry(0.5, 0.04, 0.9),
      c(GI),
      Math.sin(t) * (RG + 1.1) * -1,
      relief(0, GI) + 0.1,
      GI - Math.cos(t) * (RG + 1.1),
      -t + 1.571,
      0,
      0,
      1,
    );
  });
};
export function avenue(S, VS, VE) {
  const A = groupe(0, 0, 0, S),
    L = groupe(0, 0, 0, S),
    amb = auto(BL, 1),
    feu = new T.Mesh(new T.BoxGeometry(0.5, 0.14, 0.3), new T.MeshBasicMaterial({ color: "#4fb7ff" }));
  feu.position.set(0, 1.35, 0.5);
  amb.add(feu);
  amb.visible = false;
  S.add(amb);
  let cA = "",
    cL = "",
    z = 0,
    id = null,
    pz = 0;
  return {
    image(E, CO, o = {}) {
      if (!E.ile) return 0;
      CX = CO;
      const t = E.tj || {},
        k = JSON.stringify([t.a, t.w?.n, E.ile.z1, CO, serre(E, CO)]);
      let ch = 0;
      if (k != cA) {
        cA = k;
        ch = 1;
        vide(A);
        A.position.set(CO, 0, Z0V);
        const q = new Lot();
        for (const n of KN) {
          const c = fait(E, n),
            zr = zDe(E, n) - Z0V;
          if (c && DES[c]) DES[c](q, zr, zr, serre(E, CO));
        }
        if (t.w) chantier(q, E, t.w.n);
        q.fin(A, 1, mOuvrage);
      }
      L.visible = !!o.lit;
      if (o.lit) {
        const k = JSON.stringify([KN.map((n) => etat(niveau(E, n))), E.ile.z1, CO]);
        if (k != cL) {
          cL = k;
          vide(L);
          L.position.set(CO, 0, Z0V);
          const q = new Lot();
          ruban(q, E, VS, VE);
          q.fin(L, 0);
        }
      }
      /* l'ambulance bloquée : elle attend sur le côté ; quand la route s'ouvre, elle file par la voie bleue */
      const b = t.b;
      if (b && id != b.f) {
        id = b.f;
        pz = zDe(E, b.n) - Z0V + (b.n == "rond" ? -8.5 : 4.2);
        z = 0;
      }
      if (b?.ok) z += (o.d || 0) * 11;
      const zr = pz - z;
      amb.visible = !!b && zr > (E.ile.z1 + 1) * P - Z0V + 5.5 && !o.cache;
      if (amb.visible) {
        const x = zr > 0 ? 3.35 : 2.5 + Math.max(0, Math.min(1, zr / 8 + 1)) * 0.85;
        amb.position.set(CO + x, sol(CO + x, zr), Z0V + zr);
        amb.rotation.y = Math.PI;
        feu.visible = Math.sin((o.t || 0) * 9) > -0.2;
      }
      return ch;
    },
    lieuAmb: () => (amb.visible ? [amb.position.x, amb.position.z] : null),
  };
}
/* de combien la circulation ralentit en z : 1 route libre, .3 au pas */
export const allures = (E) => KN.map((n) => [zDe(E, n), niveau(E, n)]).filter((a) => a[1] > 0.82);
export const allure = (L, z, s) => {
  for (const [q, c] of L) {
    const e = (q - z) * s;
    if (e > -3 && e < 11) return Math.max(0.28, 1 - (c - 0.82) * 2.6);
  }
  return 1;
};
/* combien de véhicules : la charge se voit */
export const combien = (E, n) => Math.round(3 + KN.reduce((s, k) => s + niveau(E, k), 0) * 3.6);
export const pieton = (E) => fait(E, "halles") == "marche";

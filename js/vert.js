/* La transition écologique, visible chez vous et en face : bacs de tri, compost, vélos, navette, potager, panneaux, pompe du port. Chaque étape ajoute quelque chose à un endroit libre. Dessin seulement. */
import * as T from "./trois.js";
import { R, B, J, V, V2, BL, FE, OR, CI, MA, rep, Lot, groupe, vide } from "./formes.js";
import { pers } from "./marques.js";
const cyl = (a, b, h, n = 12) => new T.CylinderGeometry(a, b, h, n),
  BLEU = "#1d3f73";
const velo = (l, x, z, c, ry = 0) => {
  const g = groupe(0, 0, 0, new T.Group());
  const q = (X, Y) => [x + X * Math.cos(ry), Y, z - X * Math.sin(ry)];
  for (const s of [-0.27, 0.27]) {
    const [a, b, d] = q(s, 0.19);
    l.geo(new T.TorusGeometry(0.17, 0.022, 5, 12), FE, a, b, d, ry);
  }
  const m = (X, Y, w, r) => {
    const [a, b, d] = q(X, Y);
    l.geo(new T.BoxGeometry(w, 0.035, 0.035), c, a, b, d, ry, 0, r);
  };
  m(-0.02, 0.4, 0.36, 0);
  m(-0.12, 0.3, 0.28, 0.95);
  m(0.17, 0.31, 0.27, -1.1);
  const [a, b, d] = q(-0.2, 0.47);
  l.bo(0.17, 0.05, 0.08, FE, a, b, d, ry);
  const [e, f, h] = q(0.22, 0.5);
  l.bo(0.05, 0.05, 0.3, FE, e, f, h, ry);
};
const panneau = (l, x, y, z, w = 1.5, d = 0.95) =>
  l
    .geo(new T.BoxGeometry(w, 0.06, d), BLEU, x, y, z, 0, 0.5)
    .geo(new T.BoxGeometry(w + 0.08, 0.04, d + 0.08), BL, x, y - 0.04, z, 0, 0.5)
    .bo(0.05, y - 0.1, 0.05, FE, x, 0, z);
const P2 = 2.2;
/* une pièce par étape : elle tient sur une ou deux cases */
const D = {
  dech1: (l) => {
    ["#197754", B, J].forEach((c, i) => {
      const x = -0.6 + i * 0.6;
      l.bo(0.44, 0.62, 0.44, c, x, 0.08, 0).bo(0.5, 0.09, 0.5, FE, x, 0.7, 0);
      for (const s of [-0.14, 0.14]) l.geo(cyl(0.07, 0.07, 0.05, 8), FE, x + s, 0.08, 0.2, 0, 0, 1.571);
    });
  },
  dech2: (l) => {
    D.dech1(l);
    ["#c22d25", "#f0b91e"].forEach((c, i) =>
      l.bo(0.5, 0.45, 0.45, c, -0.35 + i * 0.7, 0.05, -0.75).bo(0.54, 0.06, 0.49, BL, -0.35 + i * 0.7, 0.5, -0.75),
    );
    l.bo(1.7, 1.05, 0.06, BL, 0, 0, -1.05);
  },
  dech3: (l) => {
    l.bo(1.7, 0.12, 1.7, "#b9a98a", 0, 0, 0);
    for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8]) l.cy(0.05, 1.5, MA, a, 0.1, b, 0.05, 6);
    l.geo(new T.BoxGeometry(1.95, 0.08, 1.95), V2, 0, 1.65, 0, 0, 0.12);
    l.bo(0.8, 0.3, 0.45, B, -0.3, 0.12, -0.4)
      .bo(0.8, 0.35, 0.1, BL, -0.3, 0.42, -0.6)
      .bo(0.42, 0.4, 0.42, OR, 0.45, 0.12, 0.35)
      .bo(0.42, 0.4, 0.1, OR, 0.45, 0.5, 0.15)
      .bo(0.5, 0.38, 0.06, FE, -0.45, 0.5, 0.5)
      .bo(0.06, 0.35, 0.06, FE, -0.45, 0.12, 0.5);
    pers(l, 0.1, 0.75, "#1b7350", 2);
  },
  repas1: (l) => {
    for (const z of [-0.55, 0, 0.55]) {
      l.bo(1.7, 0.2, 0.36, "#8a5a3c", 0, 0, z);
      rep(5, (i) => l.bl(0.13, [V2, "#4f9f5c", R, V2, OR][((i + z * 4) | 0) % 5] || V2, -0.68 + i * 0.34, 0.26, z, 7));
    }
    l.cy(0.18, 0.35, CI, 0.95, 0, 0.75, 0.15, 9);
  },
  repas2: (l) => {
    D.repas1(l);
    l.bo(0.9, 0.5, 0.6, OR, 0, 0.12, -1.15).bo(0.85, 0.12, 0.55, "#c98d63", 0, 0.6, -1.15);
    rep(6, (i) => l.bl(0.12, [R, V2, J][i % 3], -0.3 + (i % 3) * 0.3, 0.75, -1.3 + ((i / 3) | 0) * 0.28, 7));
    pers(l, -0.85, -1.1, "#197754", 1, 0, { toq: "#e2c27a" });
  },
  repas3: (l) => {
    D.repas1(l);
    l.bo(1.6, 0.9, 1, "#197754", 0, 0.12, -1.4)
      .bo(1.62, 0.25, 1.02, BL, 0, 0.45, -1.4)
      .geo(new T.BoxGeometry(1.7, 0.06, 0.6), J, 0, 1.12, -0.75, 0, 0.35)
      .cy(0.35, 0.09, BL, 0, 1.05, -1.4, 0.35, 14)
      .bl(0.2, V2, 0, 1.18, -1.4, 8);
    pers(l, -0.5, -0.85, BL, 0);
    pers(l, 0.55, -0.8, CI, 2);
  },
  traj1: (l) => {
    l.bo(1.9, 0.07, 1, "#cfcabd", 0, 0, 0);
    for (const s of [-0.88, 0.88]) l.cy(0.04, 1.25, FE, s, 0, -0.42, 0.04, 6);
    l.geo(new T.BoxGeometry(2.05, 0.06, 1.15), V2, 0, 1.28, -0.05, 0, -0.14);
    rep(4, (i) => velo(l, -0.66 + i * 0.44, 0.08, [R, B, J, CI][i], 1.45));
  },
  traj2: (l) => {
    D.traj1(l);
    const z = 1.35;
    l.bo(2.3, 0.75, 0.95, BL, 0, 0.22, z)
      .bo(2.32, 0.2, 0.97, V2, 0, 0.3, z)
      .bo(2.1, 0.32, 0.97, "#33506e", 0, 0.58, z)
      .bo(2.2, 0.07, 0.85, BL, 0, 0.97, z);
    for (const a of [-0.7, 0.7])
      for (const b of [-0.46, 0.46]) l.geo(cyl(0.17, 0.17, 0.1), FE, a, 0.17, z + b, 0, 1.571);
    l.bo(0.18, 0.7, 0.14, V2, 1.4, 0, z).bo(0.12, 0.12, 0.02, J, 1.4, 0.48, z + 0.08);
  },
  traj3: (l) => {
    D.traj2(l);
    l.bo(2.2, 0.06, 0.7, "#c8553d", 0, 0, -1.15)
      .bo(0.5, 0.02, 0.06, BL, -0.4, 0.07, -1.15)
      .bo(0.5, 0.02, 0.06, BL, 0.5, 0.07, -1.15);
    velo(l, 0, -1.15, J, 0);
    l.cy(0.05, 1.5, FE, 1.2, 0, -0.8, 0.05, 6).geo(cyl(0.24, 0.24, 0.05, 16), B, 1.2, 1.5, -0.8, 0, 1.571);
  },
  ener1: (l) => {
    l.bo(0.7, 1.15, 0.45, "#e9e8e4", 0, 0, 0)
      .bo(0.5, 0.35, 0.03, "#262624", 0, 0.65, 0.23)
      .bo(0.36, 0.05, 0.02, V2, 0, 0.8, 0.25)
      .cy(0.05, 1.5, FE, 0.6, 0, 0, 0.05, 6)
      .bl(0.12, BL, 0.6, 1.5, 0, 8)
      .cy(0.22, 0.03, BL, 0.6, 1.62, 0, 0.22, 12);
  },
  ener2: (l) => {
    D.ener1(l);
    for (const s of [-1, -0.55]) l.bo(0.12, 1, 0.9, s < -0.8 ? "#f0c84a" : BL, s, 0.05, 0);
    l.bo(0.9, 0.5, 0.55, "#f0c84a", -0.8, 0, 0.85).bo(0.92, 0.06, 0.57, BL, -0.8, 0.22, 0.85);
    pers(l, 0.35, 0.7, OR, 1, 0, { toq: J });
  },
  ener3: (l) => {
    for (const z of [-0.75, 0.35]) for (const x of [-0.85, 0.85]) panneau(l, x, 0.75, z);
    l.cy(0.42, 0.8, V, 1.75, 0, 0.9, 0.42, 14)
      .cy(0.44, 0.1, J, 1.75, 0.8, 0.9, 0.44, 14)
      .bo(0.2, 0.2, 1.5, "#5b9bcf", 1.75, 0.12, 1.9);
  },
  soins1: (l) => {
    rep(4, (i) => {
      const x = -0.55 + (i % 2) * 0.5,
        z = -0.2 + ((i / 2) | 0) * 0.4;
      l.cy(0.15, 0.85, BL, x, 0.06, z, 0.15, 10).cy(0.13, 0.16, "#23479a", x, 0.91, z, 0.06, 10);
    });
    l.bo(1.15, 0.06, 0.95, FE, -0.3, 0, 0).bo(0.05, 0.5, 0.95, FE, -0.88, 0.05, 0);
    l.geo(new T.TorusGeometry(0.2, 0.05, 6, 14), R, 0.7, 0.75, 0).cy(0.05, 0.65, FE, 0.7, 0, 0, 0.05, 6);
  },
  soins2: (l) => {
    D.soins1(l);
    rep(6, (i) =>
      l.bo(0.5, 0.18, 0.34, i % 2 ? "#8fd0c4" : "#b9c4c9", 0.75, 0.02 + (i % 3) * 0.19, 0.75 + ((i / 3) | 0) * 0.4),
    );
  },
  soins3: (l) => {
    D.soins2(l);
    l.bo(0.95, 0.75, 0.45, "#197754", -0.5, 0.02, 1)
      .bo(0.5, 0.13, 0.03, BL, -0.5, 0.36, 1.24)
      .bo(0.13, 0.5, 0.03, BL, -0.5, 0.18, 1.24);
  },
};
export const GENRES = Object.keys(D);
/* où : des cases libres près des bâtiments, dans la partie visible. occ(x,z) : libre */
export function vert(S) {
  const G = groupe(0, 0, 0, S);
  let cle = "";
  return {
    G,
    image(E, libre) {
      const n = E.eco?.n || {},
        a = E.eco?.a || {},
        L = ["soins", "ener", "traj", "repas", "dech"].flatMap((k) => {
          const v = Math.min(3, (n[k] || 0) + (a[k]?.v > 50 ? 1 : 0));
          return v ? [k + v] : [];
        }),
        c = L.join() + "|" + (E.netV || 0) + "|" + E.bats.length;
      if (c == cle) return;
      cle = c;
      vide(G);
      if (!L.length) return;
      const l = [],
        pr = new Set();
      for (const k of L) {
        let m = null;
        const w = k.startsWith("ener3") || /traj[23]|repas|dech3/.test(k) ? 2 : 1;
        const C = libre(w, pr, k);
        if (!C) continue;
        for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) pr.add(C[0] + i + "," + (C[1] + j));
        const g = groupe((C[0] + w / 2) * P2, 0.03, (C[1] + w / 2) * P2, G),
          q = new Lot();
        D[k](q);
        q.fin(g);
        g.scale.setScalar(w > 1 ? 1.25 : 1);
        l.push(g);
      }
    },
    essai(k) {
      const g = groupe(0, 0, 0, G),
        q = new Lot();
      D[k](q);
      q.fin(g);
      return g;
    },
  };
}

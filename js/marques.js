/* Ce qui vient d'arriver, posé à l'endroit exact : un incident devant le bâtiment touché, des scellés sur le terrain, une permanence, un cortège. Dessin seulement ; les règles sont dans js/coulisses.js et js/conseil.js. */
import * as T from "./trois.js";
import { R, B, J, V2, BL, FE, OR, CI, RO, PEAU, rep, Lot, groupe, vide } from "./formes.js";
const cyl = (a, b, h, n = 12) => new T.CylinderGeometry(a, b, h, n);
/* une petite personne, aux proportions des passants de la carte */
export const pers = (l, x, z, c, k = 0, ry = 0, o = {}) => {
  const e = o.e || 1;
  l.bo(0.17 * e, 0.3 * e, 0.13 * e, o.j || "#39466b", x, 0.0, z, ry)
    .cy(0.13 * e, 0.36 * e, c, x, 0.28 * e, z, 0.1 * e, 9)
    .bl(0.115 * e, PEAU[k % 4], x, 0.75 * e, z, 9)
    .geo(
      new T.SphereGeometry(0.122 * e, 9, 6).scale(1, 0.62, 1),
      o.toq || ["#1e1512", "#6b3f22", "#d2d1cc"][k % 3],
      x,
      0.81 * e,
      z,
    );
  return l;
};
const chevalet = (l, x, z, c = J) =>
  l
    .geo(new T.BoxGeometry(0.5, 0.75, 0.05), c, x, 0.36, z + 0.1, 0, -0.25)
    .geo(new T.BoxGeometry(0.5, 0.75, 0.05), c, x, 0.36, z - 0.1, 0, 0.25)
    .bo(0.08, 0.3, 0.06, FE, x, 0.32, z + 0.17)
    .bo(0.08, 0.07, 0.06, FE, x, 0.18, z + 0.2);
const INC = {
  cafe: (l) => {
    l.cy(0.85, 0.03, "#d9782b", 0, 0.05, 0, 0.85, 18).cy(0.4, 0.035, "#7fae4a", 0.35, 0.05, 0.2, 0.4, 12);
    chevalet(l, -0.7, 0.5);
    pers(l, 0.9, -0.3, BL, 2, 0);
  },
  linge: (l) => {
    rep(9, (i) =>
      l.geo(
        new T.SphereGeometry(0.34, 8, 6).scale(1, 0.55, 1),
        [BL, "#dbe9f1", "#f6e3b8"][i % 3],
        Math.cos(i * 2.4) * 0.28 * Math.sqrt(i),
        0.15 + (i < 3 ? 0.3 : 0),
        Math.sin(i * 2.4) * 0.28 * Math.sqrt(i),
      ),
    );
    pers(l, 1.05, 0.3, "#2f9f9a", 1);
  },
  fanfare: (l) => {
    rep(5, (i) => {
      const x = -1 + i * 0.5;
      pers(l, x, (i % 2) * 0.35, R, i, 0, { toq: R, j: "#22304f" });
      i % 2
        ? l.geo(cyl(0.17, 0.17, 0.16), BL, x, 0.45, (i % 2) * 0.35 + 0.22, 0, 1.571)
        : l.geo(new T.ConeGeometry(0.15, 0.32, 10), J, x, 0.62, 0.25, 0, -1.9);
    });
  },
  parking: (l) =>
    rep(3, (i) => {
      const c = [J, V2, RO][i],
        x = -1 + i * 1;
      l.bo(0.72, 0.62, 1.15, BL, x, 0.17, 0)
        .bo(0.75, 0.15, 1.18, c, x, 0.3, 0)
        .bo(0.4, 0.24, 0.03, "#33506e", x, 0.5, 0.59)
        .geo(new T.SphereGeometry(0.38, 10, 6).scale(1, 0.35, 1.5), BL, x, 0.79, 0);
      for (const s of [-1, 1]) l.geo(cyl(0.13, 0.13, 0.08), FE, x + s * 0.33, 0.14, 0, 0, 0, 1.571);
    }),
  lettre: (l) => {
    l.bo(0.75, 0.3, 1.5, "#33506e", -0.6, 0.15, 0).bo(0.66, 0.26, 0.8, "#9fb6d6", -0.6, 0.45, -0.05);
    for (const a of [-0.36, 0.36])
      for (const b of [-0.45, 0.45]) l.geo(cyl(0.15, 0.15, 0.09), FE, -0.6 + a, 0.15, b, 0, 0, 1.571);
    pers(l, 0.35, 0.2, "#6b6a66", 0).bo(0.24, 0.3, 0.03, BL, 0.35, 0.4, 0.4);
    pers(l, 0.75, -0.2, "#6b6a66", 1);
  },
  papier: (l) => {
    chevalet(l, 0, 0, BL);
    rep(14, (i) =>
      l.geo(
        new T.BoxGeometry(0.24, 0.02, 0.3),
        i % 3 ? BL : J,
        Math.cos(i * 2.4) * 0.32 * Math.sqrt(i),
        0.07 + (i % 2) * 0.02,
        Math.sin(i * 2.4) * 0.32 * Math.sqrt(i),
        i,
      ),
    );
    pers(l, 0.95, 0.3, BL, 3);
    pers(l, -0.9, 0.45, CI, 1);
  },
};
const VAN = (l, x, z, c) => {
  l.bo(1.5, 0.55, 0.8, BL, x, 0.15, z)
    .bo(1.52, 0.15, 0.82, c, x, 0.33, z)
    .bo(0.4, 0.3, 0.78, "#33506e", x + 0.56, 0.5, z)
    .bo(0.2, 0.09, 0.6, "#3a7bd5", x + 0.1, 0.7, z, 0, 1);
  for (const a of [-0.45, 0.5])
    for (const b of [-0.4, 0.4]) l.geo(cyl(0.15, 0.15, 0.09), FE, x + a, 0.15, z + b, 0, 1.571);
};
/* les suites d'une crise (js/suites.js) : un service à rouvrir, des familles, la presse */
const SUITE = {
  ouv: (l) => {
    for (const s of [-0.75, 0.75]) l.bo(0.08, 0.95, 0.08, FE, s, 0, 0.35);
    l.bo(1.7, 0.3, 0.06, J, 0, 0.55, 0.35);
    for (let i = 0; i < 4; i++) l.bo(0.2, 0.3, 0.07, FE, -0.62 + i * 0.42, 0.55, 0.351);
    l.cy(0.3, 0.55, "#3f86b5", -0.4, 0, -0.45, 0.3, 12).bo(0.6, 0.4, 0.45, R, 0.45, 0, -0.45);
    pers(l, 0, -0.1, OR, 1, 0, { toq: J });
  },
  fam: (l) => {
    l.bo(1.5, 0.1, 0.4, "#a97c4f", 0, 0.28, -0.5);
    for (const s of [-0.6, 0.6]) l.bo(0.1, 0.28, 0.36, FE, s, 0, -0.5);
    pers(l, -0.5, 0.15, "#6a3f9c", 0).bo(0.01, 0.01, 0.01, BL, 0, 0, 0);
    pers(l, 0, 0.3, "#3f86b5", 2);
    pers(l, 0.35, 0.2, RO, 1, 0, { e: 0.7 });
  },
  pre: (l) => {
    VAN(l, -0.3, -0.35, "#6a3f9c");
    l.cy(0.03, 0.8, FE, -0.5, 0.7, -0.35, 0.03, 6).geo(
      new T.SphereGeometry(0.32, 12, 8).scale(1, 0.4, 1),
      BL,
      -0.5,
      1.5,
      -0.35,
      0,
      0.7,
    );
    pers(l, 0.35, 0.55, "#c22d25", 2);
    pers(l, 0.9, 0.3, "#22304f", 0).bo(0.22, 0.18, 0.34, FE, 0.9, 0.78, 0.5);
  },
};
export function marques(S, P) {
  const G0 = groupe(0, 0, 0, S),
    L = new Map();
  let cle = "";
  function image(E, t, clic, vu = 1) {
    G0.visible = !!vu;
    const M = (E.mq || []).filter((m) => m.f > E.t),
      k = M.map((m) => m.i + m.k).join();
    if (k != cle) {
      cle = k;
      for (const o of L.values()) {
        vide(o.g);
        G0.remove(o.g);
      }
      L.clear();
      for (const m of M) {
        const g = groupe(0, 0, 0, G0),
          l = new Lot();
        if (m.k == "scelle") {
          const n = m.n * P;
          g.position.set(m.x * P, 0.02, m.z * P);
          for (const [x, z, ry] of [
            [n / 2, 0.1, 0],
            [n / 2, n - 0.1, 0],
            [0.1, n / 2, 1.571],
            [n - 0.1, n / 2, 1.571],
          ])
            for (let i = 0; i < 16; i++) {
              const u = -n / 2 + 0.1 + ((i + 0.5) * (n - 0.2)) / 16;
              l.bo((n - 0.2) / 16, 0.13, 0.03, i % 2 ? R : BL, x + (ry ? 0 : u), 0.55, z + (ry ? u : 0), ry);
            }
          for (let i = 0; i < 5; i++)
            for (let j = 0; j < 5; j++)
              if (i % 4 == 0 || j % 4 == 0)
                l.cy(0.04, 0.72, OR, 0.1 + (i * (n - 0.2)) / 4, 0, 0.1 + (j * (n - 0.2)) / 4, 0.04, 6).cy(
                  0.12,
                  0.05,
                  FE,
                  0.1 + (i * (n - 0.2)) / 4,
                  0,
                  0.1 + (j * (n - 0.2)) / 4,
                  0.12,
                  8,
                );
          VAN(l, n * 0.35, n * 0.32, B);
          pers(l, n * 0.62, n * 0.5, "#22304f", 1, 0, { toq: "#22304f" });
          pers(l, n * 0.45, n * 0.72, "#22304f", 3, 0, { toq: "#22304f" });
          l.bo(0.9, 0.02, 0.5, J, n * 0.62, 0.01, n * 0.75).bo(0.5, 0.35, 0.4, FE, n * 0.72, 0.02, n * 0.3);
        } else if (m.k == "suite") SUITE[m.c](l);
        else (INC[m.c] || INC.papier)(l);
        l.fin(g);
        L.set(m.i, { g, m });
      }
    }
    for (const { g, m } of L.values()) {
      if (m.k == "inc" || m.k == "suite") {
        g.position.set((m.x + 0.5) * P, 0.06, (m.z + 0.5) * P);
        g.scale.setScalar(1.35);
      }
      clic?.(g.position.x + (m.n ? (m.n * P) / 2 : 0), g.position.z + (m.n ? (m.n * P) / 2 : 0), {
        t: "marque",
        i: m.i,
      });
    }
  }
  /* la ronde : un gardien et sa lampe, sur le chemin gardé. L'autre joueur ne le voit pas */
  let gr = null;
  const RZ = { n: 8, c: 14, s: 21 };
  function ronde(E, rt, m, t, vu) {
    if (!rt || !E.mid) {
      if (gr) gr.visible = false;
      return;
    }
    if (!gr) {
      gr = groupe(0, 0.05, 0, S);
      const l = new Lot();
      pers(l, 0, 0, "#22304f", 1, 0, { toq: "#22304f" });
      l.bo(0.5, 0.1, 0.36, J, 0, 0.56, 0).cy(0.05, 0.24, FE, 0.2, 0.45, 0.24, 0.05, 7);
      l.fin(gr);
      const c = new T.Mesh(
        new T.ConeGeometry(0.55, 1.9, 14, 1, true).rotateX(-1.571).translate(0.2, 0.42, 1.25),
        new T.MeshBasicMaterial({
          color: "#ffe08a",
          transparent: true,
          opacity: 0.3,
          depthWrite: false,
          side: T.DoubleSide,
        }),
      );
      gr.add(c);
    }
    gr.visible = vu;
    const g = !!E.px,
      x0 = g ? m.x0 - 1.5 : m.x1 + 2.5,
      x1 = g ? m.x0 - 7 : m.x1 + 8,
      k = (t * 0.09) % 2,
      u = k < 1 ? k : 2 - k,
      s = (x1 > x0 ? 1 : -1) * (k < 1 ? 1 : -1);
    gr.position.set((x0 + (x1 - x0) * u) * P, 0.05 + Math.abs(Math.sin(t * 7)) * 0.03, RZ[rt] * P + P / 2);
    gr.rotation.y = s * 1.571;
  }
  return { image, ronde, compte: () => L.size };
}

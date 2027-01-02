/* La boîte à formes : volumes de couleur, signes des toits, véhicules. Aucune règle du jeu ici. */
import * as T from "./trois.js";
export const R = "#c22d25",
  B = "#23479a",
  J = "#f0b91e",
  V = "#197754",
  V2 = "#4fae88",
  BL = "#ffffff",
  GR = "#e4e2db",
  G2 = "#bdbbb3",
  FE = "#262624",
  VI = "#6a3f9c",
  OR = "#e0752d",
  RO = "#f2a7c0",
  CI = "#7fb2d9",
  CR = "#f6f5f0",
  MA = "#8a4b12";
export const PEAU = ["#f0c9a8", "#e8b28c", "#c98d63", "#8a5a3c"],
  CHE = ["#1e1512", "#6b3f22", "#b5651d", "#d2d1cc", "#3a2418"];

export const rep = (n, f) => {
    for (let i = 0; i < n; i++) f(i);
  },
  ease = (x) => x * x * (3 - 2 * x);
export const mat = new T.MeshLambertMaterial({ vertexColors: true }),
  lampe = new T.MeshLambertMaterial({ vertexColors: true, emissive: "#ffb52e", emissiveIntensity: 0 });
/* la nappe de lumière au pied des lampes : un disque additif, clair au centre, visible la nuit seulement */
export const halo = new T.MeshBasicMaterial({
  vertexColors: true,
  blending: 2,
  depthWrite: false,
  visible: false,
});
const nappes = (l) => {
  const P = [],
    K = [];
  for (const g of l) {
    g.computeBoundingBox();
    const { min: a, max: b } = g.boundingBox;
    if (b.x - a.x > 0.75 || b.z - a.z > 0.75 || b.y - a.y > 0.6 || a.y < 1 || b.y > 3.6) continue;
    const x = (a.x + b.x) / 2,
      z = (a.z + b.z) / 2,
      r = a.y * 1.05;
    for (let i = 0; i < 14; i++)
      for (const [q, k, e] of [
        [0, i, 1],
        [0.5, i + 1, 0.27],
        [0.5, i, 0.27],
        [0.5, i, 0.27],
        [0.5, i + 1, 0.27],
        [1, i, 0],
        [1, i, 0],
        [0.5, i + 1, 0.27],
        [1, i + 1, 0],
      ]) {
        const t = (k / 14) * 6.2832;
        P.push(x + Math.cos(t) * r * q, 0.1, z + Math.sin(t) * r * q);
        K.push(0.62 * e, 0.36 * e, 0.1 * e);
      }
  }
  if (!P.length) return null;
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute("color", new T.BufferAttribute(new Float32Array(K), 3));
  const m = new T.Mesh(g, halo);
  m.raycast = () => {};
  /* dessinées après les sols et avant la mer, qui les recouvre : aucune nappe ne flotte sur l'eau */
  m.renderOrder = 2;
  m.userData.eau = 1;
  return m;
};
export class Lot {
  constructor() {
    this.a = [];
    this.b = [];
  }
  geo(q, c, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, lum = 0) {
    q = q.index ? q.toNonIndexed() : q;
    q.deleteAttribute("uv");
    q.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, "YXZ")).setPosition(x, y, z));
    const k = new T.Color(c),
      n = q.attributes.position.count,
      f = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) k.toArray(f, i * 3);
    q.setAttribute("color", new T.BufferAttribute(f, 3));
    (lum ? this.b : this.a).push(q);
    return this;
  }
  bo(w, h, d, c, x, y, z, ry = 0, l = 0) {
    return this.geo(new T.BoxGeometry(w, h, d), c, x, y + h / 2, z, ry, 0, 0, l);
  }
  cy(r, h, c, x, y, z, r2 = r, n = 16, l = 0) {
    return this.geo(new T.CylinderGeometry(r2, r, h, n), c, x, y + h / 2, z, 0, 0, 0, l);
  }
  bl(r, c, x, y, z, n = 12, l = 0) {
    if (n < 9 && (c == V || c == V2)) n = 9;
    return this.geo(new T.SphereGeometry(r, n, (n * 0.7) | 0), c, x, y, z, 0, 0, 0, l);
  }
  to(r, e, c, x, y, z, ry = 0, rx = 0, arc = 6.284) {
    return this.geo(new T.TorusGeometry(r, e, 8, 26, arc), c, x, y, z, ry, rx);
  }
  fo(pts, e, c, x, y, z, ry = 0, rx = 0) {
    const s = pts instanceof T.Shape ? pts : new T.Shape(pts.map((p) => new T.Vector2(...p)));
    return this.geo(new T.ExtrudeGeometry(s, { depth: e, bevelEnabled: false }), c, x, y, z, ry, rx);
  }
  fin(p, omb = 1, ma = mat) {
    const o = new T.Group(),
      n = this.b.length && nappes(this.b);
    for (const [l, m] of [
      [this.a, ma],
      [this.b, lampe],
    ])
      if (l.length) {
        const q = new T.Mesh(T.mergeGeometries(l), m);
        l.forEach((g) => g.dispose());
        q.castShadow = !!omb;
        q.receiveShadow = true;
        o.add(q);
      }
    if (n) o.add(n);
    p.add(o);
    return o;
  }
}

export const vide = (g) => {
  g.traverse((o) => {
    if (o.isMesh || o.isInstancedMesh) {
      o.geometry.dispose();
      o.dispose?.();
    }
  });
  g.clear();
};
export const groupe = (x = 0, y = 0, z = 0, p) => {
  const g = new T.Group();
  g.position.set(x, y, z);
  p?.add(g);
  return g;
};
export const clim = (f, x, y, z) =>
  f
    .bo(1.1, 0.6, 1.1, "#d9d7cf", x, y, z)
    .cy(0.4, 0.05, "#55554f", x, y + 0.6, z)
    .bo(0.7, 0.03, 0.1, "#d9d7cf", x, y + 0.65, z)
    .bo(0.1, 0.03, 0.7, "#d9d7cf", x, y + 0.65, z);
const coeur = new T.Shape();
coeur.moveTo(0, -0.9);
coeur.bezierCurveTo(-1.9, 0.3, -0.9, 1.4, 0, 0.55);
coeur.bezierCurveTo(0.9, 1.4, 1.9, 0.3, 0, -0.9);
const croix = (q, y, c, e = 1) => q.bo(1 * e, 0.16, 2.8 * e, c, 0, y, 0).bo(2.8 * e, 0.16, 1 * e, c, 0, y, 0),
  litT = (q, y, c) =>
    q
      .bo(1.5, 0.3, 2.8, "#8d8b85", 0, y + 0.2, 0)
      .bo(1.4, 0.25, 2.7, BL, 0, y + 0.5, 0)
      .bo(1.45, 0.25, 1.6, c, 0, y + 0.65, 0.5)
      .bo(0.9, 0.2, 0.5, "#e9f2f8", 0, y + 0.75, -0.9)
      .bo(1.6, 1.1, 0.1, "#c98d63", 0, y + 0.2, -1.42);
const face = 0.785;
export const SIG = {
  repos: (q, y) => {
    q.cy(0.05, 1.6, MA, 0.8, y, -0.6)
      .cy(1.1, 0.5, B, 0.8, y + 1.5, -0.6, 0.02, 10)
      .bo(0.8, 0.12, 2, "#c98d63", -0.7, y + 0.4, 0.2)
      .bo(0.8, 0.8, 0.12, "#c98d63", -0.7, y + 0.45, -0.8);
  },
  self: (q, y) =>
    q
      .geo(new T.CylinderGeometry(1.35, 1.1, 0.18, 26), BL, 0, y + 1.3, 0, face, 1.1)
      .geo(new T.CylinderGeometry(0.75, 0.75, 0.24, 22), OR, 0.04, y + 1.33, 0.04, face, 1.1)
      .cy(0.12, 0.8, "#9c9b95", 0, y, 0),
  creche: (q, y) =>
    q
      .bo(1, 1, 1, R, -0.8, y, 0.5)
      .bo(1, 1, 1, B, 0.7, y, 0.5)
      .geo(new T.CylinderGeometry(0.02, 0.8, 1, 4), J, 0, y + 1.5, 0.5, face)
      .bl(0.45, J, 0.9, y + 0.45, -1),
  loge: (q, y, H) => {
    const n = Math.floor(H - 0.4);
    rep(n, (e) =>
      rep(3, (i) =>
        q
          .bo(1, 0.07, 0.6, CR, -1.35 + i * 1.35, 0.45 + e, 2.5)
          .bo(1, 0.36, 0.06, [R, J, B, V][(e + i) % 4], -1.35 + i * 1.35, 0.5 + e, 2.78),
      ),
    );
    q.bo(1, 0.8, 1, "#d9d7cf", 1, y, -1);
  },
  sortie: (q, y) =>
    q.fo(
      [
        [-1.3, 0.35],
        [0.1, 0.35],
        [0.1, 1],
        [1.3, 0],
        [0.1, -1],
        [0.1, -0.35],
        [-1.3, -0.35],
      ],
      0.3,
      BL,
      -0.1,
      y + 1.15,
      -0.1,
      face,
    ),
  garde: (q, y) =>
    q
      .fo(
        [
          [-1, 1],
          [1, 1],
          [1, -0.1],
          [0, -1.2],
          [-1, -0.1],
        ],
        0.4,
        BL,
        -0.1,
        y + 1.3,
        -0.1,
        face,
      )
      .fo(
        [
          [-0.6, 0.6],
          [0.6, 0.6],
          [0.6, -0.05],
          [0, -0.7],
          [-0.6, -0.05],
        ],
        0.45,
        J,
        -0.09,
        y + 1.3,
        -0.09,
        face,
      ),
  jour: (q, y) => {
    q.bl(0.75, J, 0, y + 1.4, 0, 18);
    rep(8, (i) =>
      q.geo(
        new T.BoxGeometry(0.18, 0.55, 0.18),
        J,
        Math.cos(i * 0.785) * 1.2 * 0.707,
        y + 1.4 + Math.sin(i * 0.785) * 1.2,
        -Math.cos(i * 0.785) * 1.2 * 0.707,
        face,
        0,
        i * 0.785 - 1.57,
      ),
    );
  },
  med10: (q, y) => litT(q, y, B),
  ger8: (q, y) => litT(q, y, J),
  salle: (q, y) => croix(q, y, BL),
  uhcd: (q, y) =>
    q
      .geo(new T.CylinderGeometry(1.25, 1.25, 0.25, 28), BL, 0, y + 1.35, 0, face, 1.57)
      .bo(0.14, 0.85, 0.1, FE, 0.12, y + 1.35, 0.12, face)
      .geo(new T.BoxGeometry(0.65, 0.14, 0.1), FE, 0.33, y + 1.38, -0.09, face),
  psy: (q, y) =>
    q
      .bo(0.3, 2.5, 0.3, BL, 0, y + 0.15, 0, face)
      .to(0.8, 0.16, BL, 0, y + 1.75, 0, face, 3.14, 3.14)
      .bo(0.32, 0.55, 0.32, BL, 0.566, y + 1.7, -0.566, face)
      .bo(0.32, 0.55, 0.32, BL, -0.566, y + 1.7, 0.566, face)
      .bo(0.9, 0.14, 0.3, BL, 0, y + 0.1, 0, face),
  cerf: (q, y) => {
    q.fo(
      [
        [0, -1.15],
        [0.85, 0.25],
        [0, 1.05],
        [-0.85, 0.25],
      ],
      0.14,
      J,
      0.1,
      y + 1.75,
      0.1,
      face,
    )
      .fo(
        [
          [0, -1.1],
          [0.8, 0.25],
          [0, 0.25],
        ],
        0.18,
        R,
        0.09,
        y + 1.75,
        0.09,
        face,
      )
      .fo(
        [
          [0, 1],
          [0, 0.25],
          [-0.8, 0.25],
        ],
        0.18,
        CI,
        0.09,
        y + 1.75,
        0.09,
        face,
      );
    rep(5, (i) =>
      q.bo(
        0.3,
        0.12,
        0.06,
        [R, J, CI, BL, V2][i],
        -0.16 - i * 0.17 + (i % 2) * 0.12,
        y + 0.62 - i * 0.09,
        0.16 + i * 0.17,
        face,
        0,
        i * 0.5,
      ),
    );
  },
  feuille: (q, y) => {
    q.cy(0.07, 1.9, "#8a4b12", 0, y, 0, 0.07, 8);
    for (const [a, b, s] of [
      [0.42, 1.05, 1],
      [-0.42, 1.45, -1],
      [0.36, 1.95, 1],
      [-0.1, 2.45, -0.3],
    ])
      q.fo(
        [
          [0, -0.62],
          [0.3, -0.1],
          [0.2, 0.4],
          [0, 0.66],
          [-0.2, 0.4],
          [-0.3, -0.1],
        ],
        0.12,
        s > 0 ? "#cfe0a6" : BL,
        a * 0.75,
        y + b,
        -a * 0.75,
        face,
        0,
        -s * 0.9,
      );
    q.cy(0.8, 0.1, "#f3f0e6", 0, y, 0, 0.8, 20);
  },
  labo: (q, y) =>
    q
      .cy(0.95, 0.9, BL, 0, y + 0.3, 0, 0.3, 20)
      .cy(0.3, 0.7, BL, 0, y + 1.2, 0, 0.3, 16)
      .cy(0.42, 0.12, BL, 0, y + 1.9, 0)
      .cy(0.98, 0.42, "#c2409a", 0, y + 0.02, 0, 0.98, 20),
  mmg: (q, y) =>
    q
      .geo(new T.CylinderGeometry(1.25, 1.25, 0.2, 28), BL, 0, y + 1.35, 0, face, 1.57)
      .to(0.6, 0.2, B, 0.12, y + 1.35, 0.12, face + 0.0, 0, 4.2),
  irm: (q, y) =>
    q
      .to(1.05, 0.42, BL, 0, y + 1.4, 0, face)
      .bo(0.7, 0.18, 2.6, CI, 0.3, y + 0.95, 0.3, face)
      .bo(0.6, 0.5, 0.6, "#9c9b95", 0, y, 0, face),
  dial: (q, y) => q.bl(0.95, R, 0, y + 1, 0, 18).geo(new T.ConeGeometry(0.78, 1.3, 18), R, 0, y + 2, 0),
  smr: (q, y) => {
    for (const s of [-0.5, 0.5]) {
      q.bo(2.8, 0.1, 0.1, "#55554f", 0, y + 1, s);
      rep(3, (i) => q.bo(0.1, 1, 0.1, "#55554f", -1.2 + i * 1.2, y, s));
    }
    q.cy(0.26, 0.55, BL, 0, y + 0.35, 0, 0.18, 10)
      .bl(0.2, PEAU[2], 0, y + 1.1, 0)
      .bo(0.3, 0.4, 0.2, B, 0, y, 0);
  },
  mat: (q, y) => {
    q.geo(new T.SphereGeometry(1, 20, 12, 0, 6.3, 1.57, 1.57), BL, 0, y + 1.25, 0).geo(
      new T.SphereGeometry(1.02, 20, 12, 0, 3.14, 0, 1.57),
      R,
      0,
      y + 1.27,
      0,
      1.57,
    );
    for (const [a, b] of [
      [-0.6, -0.5],
      [0.6, -0.5],
      [-0.6, 0.5],
      [0.6, 0.5],
    ])
      q.geo(new T.CylinderGeometry(0.26, 0.26, 0.12, 14), FE, a, y + 0.26, b, 0, 1.57);
  },
  cardio: (q, y) => q.fo(coeur, 0.5, BL, -0.18, y + 1, -0.18, face),
  rea: (q, y) => {
    q.bo(2.6, 1.7, 0.3, "#0a1536", 0, y + 0.5, 0, face);
    [
      [-1, 0, 0.6],
      [-0.55, 0.3, 0.3],
      [-0.25, -0.35, 0.3],
      [0.1, 0.45, 0.3],
      [0.4, -0.1, 0.3],
      [0.85, 0, 0.6],
    ].forEach(([a, b, l]) => q.bo(l, 0.12, 0.08, V2, a * 0.707 + 0.13, y + 1.3 + b, -a * 0.707 + 0.13, face, 1));
    q.bo(0.3, 0.5, 0.3, "#55554f", 0, y, 0, face);
  },
  cancer: (q, y) =>
    q
      .to(0.62, 0.2, BL, 0, y + 2, 0, face, 0, 3.14)
      .geo(new T.BoxGeometry(0.38, 2.3, 0.22), BL, -0.12, y + 1, 0.12, face, 0, 0.5)
      .geo(new T.BoxGeometry(0.38, 2.3, 0.22), BL, 0.12, y + 1, -0.12, face, 0, -0.5),
  rech: (q, y) => {
    q.bl(0.38, J, 0, y + 1.4, 0);
    rep(3, (i) => q.geo(new T.TorusGeometry(1.25, 0.07, 8, 30), BL, 0, y + 1.4, 0, i * 1.05, 1.1, 0.3));
  },
  fac: (q, y) =>
    q
      .bo(2.6, 0.16, 2.6, FE, 0, y + 1.25, 0, face)
      .cy(0.85, 0.75, FE, 0, y + 0.5, 0, 0.85, 18)
      .bo(0.08, 0.9, 0.08, J, 1.2, y + 0.5, 0.6)
      .bl(0.18, J, 1.2, y + 0.5, 0.6),
};

export function grue(h) {
  const g = new T.Group(),
    c = new Lot(),
    n = Math.ceil(h);
  rep(n, (i) => {
    for (const a of [-0.2, 0.2]) for (const b of [-0.2, 0.2]) c.bo(0.1, 1, 0.1, J, a, i, b);
    c.bo(0.56, 0.07, 0.56, "#d9a30c", 0, i + 0.9, 0);
  });
  c.fin(g);
  const t = groupe(0, n + 0.2, 0, g),
    b = new Lot();
  b.bo(0.7, 0.7, 0.8, R, 0, -0.3, 0)
    .bo(5.4, 0.2, 0.2, J, 2, 0.1, 0)
    .bo(5.4, 0.07, 0.07, J, 2, 0.6, 0)
    .bo(0.9, 0.6, 0.6, "#55554f", -1.2, -0.15, 0)
    .bo(0.05, 2.2, 0.05, FE, 3.8, -2, 0)
    .bo(0.8, 0.5, 0.5, OR, 3.8, -2.5, 0);
  rep(6, (i) => b.bo(0.06, 0.5, 0.06, J, -0.5 + i * 0.9, 0.15, 0));
  b.fin(t);
  g.userData.t = t;
  return g;
}
const roues = (q, X, Z, r = 0.24) => {
  for (const x of [-X, X])
    for (const z of Z)
      q.geo(new T.CylinderGeometry(r, r, 0.16, 18), FE, x, r, z, 0, 0, 1.57).geo(
        new T.CylinderGeometry(r * 0.55, r * 0.55, 0.18, 10),
        "#c9c7bf",
        x,
        r,
        z,
        0,
        0,
        1.57,
      );
};
export function auto(c, am) {
  const q = new Lot(),
    VI1 = "#6f8bb5";
  if (am) {
    q.bo(1.05, 1, 2.3, BL, 0, 0.22, -0.2)
      .bo(0.98, 0.42, 0.8, BL, 0, 0.22, 1.3)
      .fo(
        [
          [-0.35, 0],
          [0.42, 0],
          [0.12, 0.46],
          [-0.35, 0.46],
        ],
        0.96,
        BL,
        0.48,
        0.62,
        1.26,
        -1.57,
      )
      .bo(1.07, 0.16, 2.95, R, 0, 0.55, 0.22)
      .bo(1.075, 0.05, 2.95, "#1f6fd0", 0, 0.44, 0.22)
      .geo(new T.BoxGeometry(0.84, 0.5, 0.03), VI1, 0, 0.86, 1.55, 0, -0.58)
      .bo(0.02, 0.3, 0.42, VI1, 0.49, 0.76, 1.15)
      .bo(0.02, 0.3, 0.42, VI1, -0.49, 0.76, 1.15)
      .bo(0.02, 0.32, 0.8, "#9fb6d6", 0.53, 0.82, -0.55)
      .bo(0.02, 0.32, 0.8, "#9fb6d6", -0.53, 0.82, -0.55);
    for (const s of [-1, 1])
      q.bo(0.02, 0.34, 0.1, R, s * 0.54, 0.8, 0.45)
        .bo(0.02, 0.1, 0.34, R, s * 0.54, 0.92, 0.45)
        .bo(0.12, 0.12, 0.08, FE, s * 0.58, 0.82, 1.42)
        .bo(0.12, 0.16, 0.04, "#c22d25", s * 0.42, 0.45, -1.36);
    q.bo(0.86, 0.86, 0.03, "#eceae3", 0, 0.3, -1.36)
      .bo(0.02, 0.86, 0.05, "#8d8b85", 0, 0.3, -1.37)
      .bo(0.3, 0.22, 0.04, VI1, -0.24, 0.82, -1.38)
      .bo(0.3, 0.22, 0.04, VI1, 0.24, 0.82, -1.38)
      .bo(1, 0.12, 0.08, "#8d8b85", 0, 0.18, 1.72)
      .bo(0.9, 0.1, 0.1, "#8d8b85", 0, 0.16, -1.42)
      .bo(0.5, 0.08, 0.5, "#d9d7cf", 0, 1.22, -0.7);
    roues(q, 0.45, [-0.75, 1.15]);
  } else {
    q.bo(1, 0.36, 2.1, c, 0, 0.2, 0)
      .bo(0.96, 0.08, 2, c, 0, 0.55, 0)
      .fo(
        [
          [-0.72, 0],
          [0.62, 0],
          [0.3, 0.4],
          [-0.5, 0.4],
        ],
        0.86,
        VI1,
        0.43,
        0.62,
        -0.08,
        -1.57,
      )
      .bo(0.82, 0.05, 0.86, c, 0, 1.01, -0.18)
      .bo(0.88, 0.38, 0.05, c, 0, 0.62, -0.12);
    for (const s of [-1, 1])
      q.bo(0.02, 0.03, 0.16, FE, s * 0.505, 0.46, -0.3)
        .bo(0.1, 0.08, 0.06, c, s * 0.54, 0.62, 0.42)
        .bo(0.2, 0.09, 0.03, "#c22d25", s * 0.34, 0.42, -1.05);
    q.bo(0.96, 0.1, 0.08, "#55554f", 0, 0.16, 1.04)
      .bo(0.96, 0.1, 0.08, "#55554f", 0, 0.16, -1.04)
      .bo(0.4, 0.09, 0.02, BL, 0, 0.3, 1.09)
      .bo(0.4, 0.09, 0.02, J, 0, 0.3, -1.09)
      .bo(0.5, 0.1, 0.02, FE, 0, 0.42, 1.055);
    roues(q, 0.46, [-0.68, 0.68]);
  }
  q.bl(0.09, "#fff1c4", -0.34, 0.42, am ? 1.7 : 1.05, 8, 1).bl(0.09, "#fff1c4", 0.34, 0.42, am ? 1.7 : 1.05, 8, 1);
  return q.fin(new T.Group(), 0);
}
export const OBM = [
  (q) =>
    q
      .bl(0.7, BL, 0, 0.6, 0)
      .bl(0.5, BL, 0, 1.55, 0)
      .cy(0.5, 0.08, FE, 0, 1.95, 0)
      .cy(0.33, 0.5, FE, 0, 2, 0)
      .geo(new T.ConeGeometry(0.09, 0.5, 8), OR, 0.3, 1.6, 0.45, face, 1.57)
      .cy(0.45, 0.14, R, 0, 1.15, 0),
  (q) => q.cy(1.1, 0.02, "#7f9cb2", 0, 0.01, 0).cy(0.05, 1.7, FE, 0, 0, 0).cy(1.1, 0.55, J, 0, 1.5, 0, 0.02, 10),
  (q) => q.geo(new T.BoxGeometry(1.1, 1.1, 0.06), R, 0, 3.2, 0, face, 0, 0.785).bo(0.03, 2.6, 0.03, "#55554f", 0, 0, 0),
  (q) =>
    rep(7, (i) => {
      const a = i * 0.9;
      q.cy(0.04, 0.7, V, Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6).bl(
        0.2,
        [R, J, RO][i % 3],
        Math.cos(a) * 0.6,
        0.8,
        Math.sin(a) * 0.6,
        8,
      );
    }),
  (q) => {
    q.cy(1.2, 0.12, "#5fae62", 0, 0, 0);
    rep(12, (i) =>
      q.bl(
        0.12,
        [R, BL, J][i % 3],
        Math.cos(i * 2.4) * (0.2 + i * 0.08),
        0.18,
        Math.sin(i * 2.4) * (0.2 + i * 0.08),
        7,
      ),
    );
  },
  (q) => {
    q.cy(0.06, 2.2, MA, -1.6, 0, 1.6).cy(0.06, 2.2, MA, 1.6, 0, -1.6);
    rep(7, (i) =>
      q.geo(
        new T.ConeGeometry(0.22, 0.45, 4),
        [R, J, B][i % 3],
        -1.35 + i * 0.45,
        1.95 - 0.3 * Math.sin(((i + 0.5) / 7) * 3.14),
        1.35 - i * 0.45,
        face,
        3.14,
      ),
    );
  },
  (q) => {
    q.bo(0.8, 0.14, 1.9, BL, -0.6, 0.25, 0).bo(0.8, 0.14, 1.9, CI, 0.9, 0.25, 0.3).cy(0.05, 2.1, MA, 0.1, 0, 0);
    q.cy(1.3, 0.5, R, 0.1, 1.9, 0, 0.02, 12);
  },
  (q) => {
    q.bo(1.7, 0.9, 0.9, BL, 0, 0.25, 0)
      .bo(1.75, 0.2, 0.95, RO, 0, 0.6, 0)
      .cy(0.05, 2, MA, 0.5, 0.9, 0)
      .cy(1, 0.45, B, 0.5, 2.1, 0, 0.02, 10)
      .geo(new T.ConeGeometry(0.2, 0.5, 10), "#c98d63", -0.5, 1.35, 0, 0, 3.14)
      .bl(0.24, RO, -0.5, 1.7, 0);
    for (const s of [-0.5, 0.5]) q.geo(new T.CylinderGeometry(0.24, 0.24, 0.1, 14), FE, s, 0.24, 0.5, 0, 1.57);
  },
  (q) => {
    q.bo(3.2, 1.15, 1.2, J, 0, 0.3, 0).bo(3.24, 0.12, 1.24, FE, 0, 0.7, 0);
    rep(4, (i) => q.bo(0.55, 0.4, 1.26, "#17326f", -1.1 + i * 0.72, 0.92, 0));
    for (const a of [-1, 1])
      for (const b of [-0.6, 0.6]) q.geo(new T.CylinderGeometry(0.28, 0.28, 0.14, 14), FE, a, 0.28, b, 0, 1.57);
  },
  (q) => {
    q.cy(1, 0.5, OR, -0.6, 0, 0, 0.1, 12);
    rep(3, (i) =>
      q
        .geo(new T.SphereGeometry(0.42 - i * 0.07, 14, 9).scale(1, 0.8, 1), OR, 0.6 + i * 0.6, 0.32, 0.5 - i * 0.3)
        .cy(0.05, 0.2, V, 0.6 + i * 0.6, 0.6 - i * 0.04, 0.5 - i * 0.3),
    );
  },
  (q) =>
    q
      .bo(1.9, 0.1, 0.6, "#6b4a2f", 0, 0.5, 0)
      .bo(1.9, 0.5, 0.08, "#6b4a2f", 0, 0.6, -0.26)
      .bo(0.1, 0.5, 0.5, "#44443f", -0.8, 0, 0)
      .bo(0.1, 0.5, 0.5, "#44443f", 0.8, 0, 0)
      .cy(1, 0.02, "#73858f", 0.2, 0.01, 1),
  (q) => {
    q.cy(0.16, 0.5, MA, 0, 0, 0);
    rep(3, (i) => q.cy(1.15 - i * 0.28, 1.1, [V, "#1b7350", V][i], 0, 0.4 + i * 0.75, 0, 0.05, 12));
    rep(16, (i) =>
      q.bl(
        0.09,
        [J, R, BL, CI][i % 4],
        Math.cos(i * 2.4) * (1.05 - i * 0.055),
        0.55 + i * 0.14,
        Math.sin(i * 2.4) * (1.05 - i * 0.055),
        6,
        1,
      ),
    );
    q.bl(0.2, J, 0, 3.1, 0, 8, 1);
  },
];

export function helicoptere() {
  const helico = new T.Group();
  let pale;
  {
    const q = new Lot();
    q.geo(new T.SphereGeometry(0.85, 18, 12).scale(1, 0.85, 1.35), OR, 0, 0.95, 0.2)
      .geo(new T.SphereGeometry(0.87, 18, 12, 0, 3.14, 0.5, 1.2).scale(1, 0.85, 1.36), "#bfe0f2", 0, 0.96, 0.22)
      .geo(new T.CylinderGeometry(0.13, 0.3, 2.4, 10), OR, 0, 1.05, -1.9, 0, -1.57)
      .bo(0.1, 0.9, 0.45, R, 0, 1, -3)
      .cy(0.09, 0.5, FE, 0, 1.6, 0.1);
    for (const s of [-1, 1])
      q.bo(0.09, 0.09, 2.2, FE, s * 0.55, 0, 0.2)
        .bo(0.07, 0.4, 0.07, FE, s * 0.5, 0.05, -0.3)
        .bo(0.07, 0.4, 0.07, FE, s * 0.5, 0.05, 0.7);
    q.fin(helico, 0);
    const p = new Lot();
    p.bo(5, 0.05, 0.22, "#44443f", 0, 0, 0).bo(0.22, 0.05, 5, "#44443f", 0, 0, 0);
    pale = p.fin(helico, 0);
    pale.position.set(0, 2.12, 0.1);
    helico.scale.setScalar(0.8);
    helico.userData.p = pale;
  }
  return helico;
}
/* les couleurs du mois : ciel, mer, sol, allées, feuillages */
export const MOIS = [
  {
    s: "hiver",
    ci: "#c3d6e8",
    me: "#6d93b0",
    co: "#a9b7c4",
    so: "#e6ebf2",
    tr: "#cfd6e2",
    as: [60, 14, 24, "#f6e3a8"],
    ar: ["#8fa0b4", ["#fff"]],
  },
  {
    s: "hiver",
    ci: "#a9b8c6",
    me: "#5d7f97",
    co: "#7f8f94",
    so: "#cdd3c9",
    tr: "#c6cbd0",
    as: [60, 8, 0, "#fff"],
    ar: ["#8a7a68", ["#9c8d7b"]],
    nu: 1,
  },
  {
    s: "printemps",
    ci: "#b4d8ee",
    me: "#5f9cc0",
    co: "#7d9c74",
    so: "#bdd0a4",
    tr: "#d9dcd0",
    as: [40, -4, 28, "#f5cf5a"],
    ar: ["#7fae6a", ["#a8cf86", "#c6dd9b"]],
  },
  {
    s: "printemps",
    ci: "#bfe0f2",
    me: "#5fa6c4",
    co: "#6d9a72",
    so: "#b1d197",
    tr: "#dfe0d6",
    as: [30, -10, 29, "#f5cf5a"],
    ar: ["#e58fb0", ["#f2a7c0", "#fff", "#f7c6d6"]],
  },
  {
    s: "printemps",
    ci: "#a4d6f0",
    me: "#4f9fc6",
    co: "#4f8f5c",
    so: "#98c97a",
    tr: "#dfe0d0",
    as: [20, -20, 30, "#f0b91e"],
    ar: ["#2f8f55", ["#4fae88", "#6cc07a"]],
  },
  {
    s: "ete",
    ci: "#86c8ee",
    me: "#3f97c8",
    co: "#4f8a52",
    so: "#b8cc7c",
    tr: "#e6e0c4",
    as: [10, -34, 32, "#f0b91e"],
    ar: ["#1b7350", ["#3f9f62", "#4fae88"]],
  },
  {
    s: "ete",
    ci: "#6fbdec",
    me: "#2f8fc6",
    co: "#5e8a4a",
    so: "#d6c988",
    tr: "#eadfbe",
    as: [0, -44, 36, "#f5c21a"],
    ar: ["#1b7350", ["#3a8f55", "#4fae88"]],
  },
  {
    s: "ete",
    ci: "#f3c98a",
    me: "#4a93b4",
    co: "#9a8d55",
    so: "#dcbf76",
    tr: "#ecdcb4",
    as: [0, -40, 46, "#f08a1e"],
    ar: ["#5f7f3a", ["#86984a", "#a5a552"]],
  },
  {
    s: "automne",
    ci: "#a9d0e6",
    me: "#4f8fb2",
    co: "#8a9455",
    so: "#c9bf82",
    tr: "#e2d6b8",
    as: [30, -14, 30, "#f0b91e"],
    ar: ["#7f9a3f", ["#c9b63e", "#f0b91e", "#9fb04a"]],
  },
  {
    s: "automne",
    ci: "#e9c7a0",
    me: "#557f98",
    co: "#a56a35",
    so: "#c49a62",
    tr: "#dccbb0",
    as: [44, 4, 31, "#e0752d"],
    ar: ["#b5451f", ["#e0752d", "#f0b91e", "#c22d25"]],
  },
  {
    s: "automne",
    ci: "#b3b6b8",
    me: "#5c7280",
    co: "#7d766c",
    so: "#a89a80",
    tr: "#c4bdb0",
    as: [60, 14, 0, "#fff"],
    ar: ["#7a6450", ["#8f7760"]],
    nu: 1,
  },
  {
    s: "hiver",
    ci: "#5b6c9c",
    me: "#2f4a78",
    co: "#8a96b8",
    so: "#dfe5f0",
    tr: "#c4cce0",
    as: [560, -6, 20, "#f6f0d8"],
    ar: ["#7f90ac", ["#fff"]],
  },
];

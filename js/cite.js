/* La ville dessinée au sud : trente parcelles seul, cinquante-cinq à deux. Les règles sont dans ville.js.
   Chaque quartier est un groupe à part : seul celui qui change est redessiné. */
import * as T from "./trois.js";
import { fileS, fileN, tic, rue, avenue, CARR } from "./circulation.js";
import { rep, R, B, J, V, V2, BL, FE, OR, CI, MA, RO, VI, PEAU, Lot, groupe, vide, MOIS } from "./formes.js";
import { mVille, matiere } from "./detail.js";
import { maison, pignon, sheds } from "./decor.js";
import { lim, Z0, RUE, C0, DU, doux, relief, bout } from "./trame.js";
export * from "./trame.js";
const hach = (x, z, s = 1) => {
  const v = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

const RZ = [8, 20.2, 31, 42, 53],
  TUI = "#b5532f",
  ARD = "#6f7f8c",
  VIT = "#5c7ea6",
  CLA = "#f5dc9a";

/* seul ou à deux, la ville compte onze colonnes : elle est aussi grande dans les deux cas */
/* aucune colonne à moins de 9,5 d'une avenue : 0, 57,2 et 114,4 */
const COLS = [
  [-47.2, -37.6, -28, -19, -10.2, 10.2, 19, 28.6, 38.2, 47.7, 57.2],
  [-28, -19, -10.2, 9.5, 19, 28.6, 38.2, 47.7, 67.4, 76.2, 85.2],
  [-28, -19, -10.2, 10, 22.2, 34.8, 47.2, 67.2, 79.4, 92, 104.4, 124.4, 133.3, 142.3],
];
/* à quel quartier appartient une parcelle : c la colonne, r le rang */
const quartier = (c, r, n) =>
  r > 2
    ? "hauts"
    : n > 1
      ? c < 3
        ? "port"
        : c < 5
          ? "vieille"
          : c < 9
            ? "halles"
            : "campus"
      : c < 2
        ? "port"
        : c < 4
          ? "vieille"
          : c < 7
            ? "halles"
            : "campus";
/* une parcelle par quartier garde son monument */
const MON = { port: [0, 0], vieille: [2, 0], halles: [5, 0], campus: [8, 1], hauts: [1, 4] },
  MON3 = { ...MON, vieille: [3, 0], halles: [6, 0], campus: [10, 1] };
const plans = {};
export function parcelles(duo) {
  if (plans[+duo]) return plans[+duo];
  const L = {};
  COLS[+duo].forEach((x, c) =>
    RZ.forEach((z, r) => {
      const q = quartier(c, r, +duo),
        m = (duo > 1 ? MON3 : MON)[q];
      (L[q] ??= []).push({
        x: C0 + x,
        z: Z0 + z,
        c,
        r,
        q,
        mon: m[0] == c && m[1] == r,
        d:
          r * 6 +
          Math.min(Math.abs(x), duo ? Math.abs(x - DU) : 99, duo > 1 ? Math.abs(x - 2 * DU) : 99) * 0.5 +
          hach(c, r) * 4,
      });
    }),
  );
  /* l'ordre de construction : d'abord près des ponts, puis on bâtit plus haut là où c'est déjà bâti */
  for (const q in L) {
    const A = L[q].filter((p) => !p.mon).sort((a, b) => a.d - b.d),
      n = A.length;
    L[q] = {
      A,
      M: L[q].find((p) => p.mon),
      S: A.flatMap((p, i) => (p.r ? [1, 2, 3] : [1, 2]).map((l) => ({ i, l, k: i + (l - 1) * n * 0.72 }))).sort(
        (a, b) => a.k - b.k,
      ),
    };
  }
  return (plans[+duo] = L);
}
export const etats = (q, n) => {
  const h = q.A.map(() => 0);
  for (const s of q.S.slice(0, n)) h[s.i] = s.l;
  return h;
};
export const depart = (k, m, n) => Math.round(m * n * (k == "hauts" ? 0.45 : 1));

/* ---------- le terrain : une côte irrégulière, des rues qui ondulent, des collines au sud. zr : distance au front de mer */
const SUD = 112;
/* de combien une rue s'écarte de la ligne droite, et de combien le sol monte */
export const onde = (x, zr) => doux(17, 40, zr) * (2.3 * Math.sin(x * 0.062 + 0.8) + 1.1 * Math.sin(x * 0.131 + 2.2));

const pente = (x, zr) => -Math.atan(onde(x + 0.5, zr) - onde(x - 0.5, zr));
/* un repère posé sur le terrain : tout ce qu'on y dessine suit la rue et la pente */
/* terne : des logements vides, volets fermés, couleurs passées */
export class Ilot extends Lot {
  constructor(l, x, y, z, a = 0) {
    super();
    this.a = l.a;
    this.b = l.b;
    this.l = l;
    this.ox = x;
    this.oy = y;
    this.oz = z;
    this.r = a;
    this.co = Math.cos(a);
    this.si = Math.sin(a);
  }
  geo(q, c, x = 0, y = 0, z = 0, ry = 0, ...k) {
    if (this.terne) c = mele(c, "#8b8d88", 0.62);
    return super.geo(
      q,
      c,
      this.ox + x * this.co + z * this.si,
      y + this.oy,
      this.oz - x * this.si + z * this.co,
      ry + this.r,
      ...k,
    );
  }
  arbre(x, z, s = 1, k = 0, y = 0) {
    const n = hach(this.ox + x, this.oz + z, 3);
    this.l.F.push([
      this.ox + x * this.co + z * this.si,
      this.oy + y,
      this.oz - x * this.si + z * this.co,
      s * (0.85 + n * 0.35),
      k,
      n,
    ]);
    return this;
  }
  herbe(w, h, d, x, y, z, ry = 0) {
    const g = this.l.G;
    const Q = new T.BoxGeometry(w, h, d);
    g.geo(
      Q,
      BL,
      this.ox + x * this.co + z * this.si,
      y + h / 2 + this.oy,
      this.oz - x * this.si + z * this.co,
      ry + this.r,
    );
    return this;
  }
  gens(n, l, p, x = 0, z = 0) {
    if (this.terne) return this;
    rep(n, (i) => {
      const a = x + (hach(this.ox + i, this.oz, 41) - 0.5) * l,
        b = z + (hach(this.ox, this.oz + i, 43) - 0.5) * p,
        h = hach(i, this.ox, 7);
      this.cy(0.13, 0.42, [R, B, J, V2, RO, CI, VI, OR, BL][(h * 9) | 0], a, 0.02, b, 0.1, 5).bl(
        0.1,
        PEAU[i % 4],
        a,
        0.53,
        b,
        5,
      );
    });
    return this;
  }
}
/* un ruban : une rue, un quai, un chemin. f donne le milieu en t */
const ruban = (q, f, n, w, c, h = 0.1) => {
  const p = [],
    P0 = [];
  for (let i = 0; i <= n; i++) P0.push(f(i / n));
  const B0 = P0.map(([x, z], i) => {
    const a = P0[Math.max(0, i - 1)],
      b = P0[Math.min(n, i + 1)],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      l = Math.hypot(dx, dz) || 1,
      ux = ((-dz / l) * w) / 2,
      uz = ((dx / l) * w) / 2;
    return [
      [x + ux, sol0(x + ux, z + uz) + h, z + uz],
      [x - ux, sol0(x - ux, z - uz) + h, z - uz],
    ];
  });
  for (let i = 0; i < n; i++) {
    const [a, b] = B0[i],
      [c1, d] = B0[i + 1];
    p.push(...a, ...c1, ...b, ...b, ...c1, ...d);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(new Float32Array(p), 3));
  g.computeVertexNormals();
  const N0 = g.attributes.normal;
  for (let i = 0; i < N0.count; i++) if (N0.getY(i) < 0) N0.setXYZ(i, -N0.getX(i), -N0.getY(i), -N0.getZ(i));
  if (p.length) {
    const A = g.attributes.position;
    /* le sens des triangles suit la normale, pour rester visible du dessus */ const v = (k) => [
      A.getX(k),
      A.getY(k),
      A.getZ(k),
    ];
    for (let k = 0; k < A.count; k += 3) {
      const [a, b, c2] = [v(k), v(k + 1), v(k + 2)];
      if ((b[2] - a[2]) * (c2[0] - a[0]) - (b[0] - a[0]) * (c2[2] - a[2]) < 0) {
        A.setXYZ(k + 1, ...c2);
        A.setXYZ(k + 2, ...b);
      }
    }
  }
  q.geo(g, c);
};
const sol0 = (x, z) => relief(x, z - Z0) - 0.14;

/* ---------- les bâtiments : chaque quartier a sa silhouette */
let NEIGE = 0;
const mele = (a, b, t) => "#" + new T.Color(a).lerp(new T.Color(b), t).getHexString(),
  toit = (c) => (NEIGE ? mele(c, "#f4f7fb", 0.72) : c);
/* un volume dont le haut est plus étroit : combles, verrières, collines de jardin */
export const frustum = (l, h, p, e, e2 = e) => {
  const g = new T.BoxGeometry(l, h, p).toNonIndexed(),
    A = g.attributes.position;
  for (let i = 0; i < A.count; i++)
    if (A.getY(i) > 0) {
      A.setX(i, (A.getX(i) * (l - 2 * e)) / l);
      A.setZ(i, (A.getZ(i) * (p - 2 * e2)) / p);
    }
  g.computeVertexNormals();
  return g;
};
/* des étages vitrés sur quatre faces. o : mur, h (hauteur d'étage), f (hauteur des fenêtres), v (vitre), y (base) */
export const corps = (q, x, z, l, p, n, o = {}) => {
  const h = o.h || 1,
    mur = o.mur || BL,
    H = n * h,
    y0 = o.y ?? -0.2;
  q.bo(l, H + 0.1, p, mur, x, y0, z);
  const nx = Math.max(2, Math.round(l / (o.pas || 0.95))),
    nz = Math.max(2, Math.round(p / (o.pas || 0.95)));
  for (let e = o.rdc ? 1 : 0; e < n; e++) {
    const y = y0 + 0.32 + e * h,
      f = o.f || 0.5,
      lu = hach(q.ox + x + e, q.oz + z, 5);
    q.bo(l - 0.34, f, p + 0.05, lu < 0.34 ? CLA : o.v || VIT, x, y, z, 0, lu < 0.34 ? 1 : 0).bo(
      l + 0.05,
      f,
      p - 0.34,
      lu > 0.72 ? CLA : o.v || VIT,
      x,
      y,
      z,
      0,
      lu > 0.72 ? 1 : 0,
    );
    if (o.balcon && e && (o.balcon > 1 || e % 3 == 1)) q.bo(l + 0.3, 0.07, p + 0.3, o.cb || "#4a4d55", x, y - 0.12, z);
  }
  const Y = y0 + (o.rdc ? h : 0.1),
    HH = H - (o.rdc ? h : 0.1);
  if (o.vo)
    /* volets, appuis et jardinières, sur les deux longues façades */
    for (let e = o.rdc ? 1 : 0; e < n; e++)
      for (let i = 0; i < nx; i++)
        for (const s of o.vo2 ? [o.vo2] : [-1, 1]) {
          const a = x - l / 2 + ((i + 0.5) * l) / nx,
            d = l / nx / 2 - (o.m || 0.24) / 2,
            y = y0 + 0.32 + e * h,
            u = hach(q.ox + a, q.oz + s * e + z, 29),
            f = o.f || 0.5,
            zf = z + s * (p / 2 + 0.05);
          q.bo(d * 2 + 0.1, 0.05, 0.12, "#efe9da", a, y - 0.05, zf);
          if (u < 0.16) q.bo(d * 2, f, 0.03, o.vo, a, y, zf);
          else for (const v of [-1, 1]) q.bo(0.1, f + 0.02, 0.03, o.vo, a + v * (d + 0.04), y, zf);
          if (u > 0.8)
            q.bo(d * 1.6, 0.09, 0.12, "#8a5a3c", a, y, zf + s * 0.08)
              .bl(0.1, [R, RO, J][((u * 60) % 3) | 0], a - 0.08, y + 0.13, zf + s * 0.08, 5)
              .bl(0.09, "#3c8a5c", a + 0.1, y + 0.12, zf + s * 0.08, 5);
        }
  for (let i = 1; i < nx; i++) q.bo(o.m || 0.24, HH, p + 0.07, mur, x - l / 2 + (i * l) / nx, Y, z);
  for (let i = 1; i < nz; i++) q.bo(l + 0.07, HH, o.m || 0.24, mur, x, Y, z - p / 2 + (i * p) / nz);
  return y0 + H + 0.1;
};
/* le rez-de-chaussée d'une rue commerçante : vitrines, stores, enseignes. s : la face, -1 ou 1 */
const boutiques = (q, x, z, l, p, s, n = 0) => {
  const k = Math.max(1, Math.round(l / 1.6));
  rep(k, (i) => {
    const a = x - l / 2 + ((i + 0.5) * l) / k,
      c = [R, V, J, B, OR, "#8e2f5c", V2][(i * 3 + n + ((hach(q.ox, i + z) * 5) | 0)) % 7],
      w = l / k - 0.16;
    q.bo(w, 0.62, 0.06, i % 3 == 1 ? CLA : "#33506e", a, -0.1, z + s * (p / 2 + 0.01), 0, i % 3 == 1 ? 1 : 0)
      .geo(new T.BoxGeometry(w, 0.05, 0.6), NEIGE ? BL : c, a, 0.72, z + s * (p / 2 + 0.27), 0, s * 0.42)
      .bo(w, 0.17, 0.07, c, a, 0.78, z + s * (p / 2 + 0.03));
  });
};
const combles = (q, x, y, z, l, p, h = 0.95, c = ARD) => {
  q.bo(l + 0.18, 0.12, p + 0.18, "#efe9da", x, y, z).geo(
    frustum(l + 0.04, h, p + 0.04, 0.42),
    toit(c),
    x,
    y + 0.12 + h / 2,
    z,
  );
  const n = Math.max(1, Math.round(l / 1.3));
  for (const s of [-1, 1])
    rep(n, (i) =>
      q
        .bo(0.34, 0.46, 0.3, "#efe9da", x - l / 2 + ((i + 0.5) * l) / n, y + 0.2, z + s * (p / 2 - 0.18))
        .bo(0.22, 0.3, 0.31, VIT, x - l / 2 + ((i + 0.5) * l) / n, y + 0.27, z + s * (p / 2 - 0.165)),
    );
  q.bo(0.26, 0.7, p * 0.3, TUI, x + l * 0.28, y + h - 0.1, z);
  /* mitrons, verrière de toit, antenne */
  rep(3, (i) => q.cy(0.05, 0.2, "#c9774f", x + l * 0.28, y + h + 0.6, z + (i - 1) * p * 0.09, 0.06, 6));
  const u = hach(q.ox + x, q.oz + z, 31);
  if (u < 0.6) q.bo(0.5, 0.06, 0.36, "#9fc3d8", x - l * 0.2, y + h + 0.11, z + 0.1);
  if (u > 0.35) antenne(q, x - l * 0.05, y + h + 0.1, z - p * 0.1);
};
const antenne = (q, x, y, z) => {
  q.cy(0.02, 0.9, FE, x, y, z, 0.02, 4);
  rep(3, (i) => q.bo(0.36 - i * 0.08, 0.02, 0.02, FE, x, y + 0.5 + i * 0.14, z, 0.6));
};
const terrasse = (q, x, y, z, l, p, k) => {
  q.bo(l + 0.12, 0.2, p + 0.12, "#d9d7cd", x, y, z);
  /* un acrotère, l'édicule de l'escalier, une ventilation */
  for (const s of [-1, 1])
    q.bo(l + 0.14, 0.16, 0.1, "#efebe0", x, y + 0.2, z + s * (p / 2 + 0.01)).bo(
      0.1,
      0.16,
      p + 0.14,
      "#efebe0",
      x + s * (l / 2 + 0.01),
      y + 0.2,
      z,
    );
  if (l > 2.4 && p > 1.8) {
    q.bo(0.62, 0.6, 0.62, "#e4dfd2", x + l * 0.33, y + 0.2, z + p * 0.24)
      .bo(0.26, 0.42, 0.03, "#5b4630", x + l * 0.33, y + 0.2, z + p * 0.24 + 0.32)
      .bo(0.72, 0.07, 0.72, "#b9b7af", x + l * 0.33, y + 0.8, z + p * 0.24);
    rep(2, (i) =>
      q
        .bo(0.34, 0.26, 0.34, "#c9c7bf", x - l * 0.34 + i * 0.5, y + 0.2, z - p * 0.3)
        .cy(0.12, 0.03, "#55554f", x - l * 0.34 + i * 0.5, y + 0.46, z - p * 0.3, 0.12, 8),
    );
  }
  if (k == 1) {
    q.herbe(l * 0.76, 0.08, p * 0.76, x, y + 0.2, z);
    q.arbre(x - l * 0.2, z, 0.45, 0, y + 0.3);
  } else if (k == 2)
    rep(3, (i) =>
      q.geo(new T.BoxGeometry(l * 0.6, 0.05, p * 0.2), "#1f3f74", x, y + 0.4, z - p * 0.28 + i * p * 0.28, 0, -0.35),
    );
  else
    q.bo(l * 0.3, 0.55, p * 0.3, "#b9b7af", x - l * 0.16, y + 0.2, z - p * 0.12).cy(
      0.03,
      1.3,
      FE,
      x + l * 0.3,
      y + 0.2,
      z + p * 0.2,
      0.03,
      4,
    );
};
const MV = ["#f1d9b5", "#eec6b4", "#f7efe0", "#d9e3e4", "#f0d88f", "#e2ab93", "#c9d8bd", "#d8c3d6"],
  MP = ["#c8553d", "#3f7f9f", "#f0c34a", "#f6f1e4", "#4f9a7c", "#d98c4a"],
  TV = [TUI, "#a2452a", "#c5633f", ARD, "#8f3f26"];
/* une rangée de maisons mitoyennes, chacune sa largeur, sa hauteur, son toit */
const rangee = (q, z, n, h0, dh, P0, g = 1, p = 2.7, g2 = 0) => {
  let x = -3.95;
  const W = [];
  let s = 0;
  rep(n, (i) => {
    const w = 0.8 + hach(q.ox + i, q.oz + z, 51) * 0.5;
    W.push(w);
    s += w;
  });
  W.forEach((w, i) => {
    w *= 7.9 / s;
    const r = hach(q.ox + i, q.oz + z, 53),
      h = h0 + r * dh,
      c = P0[(i * 3 + ((hach(q.ox, q.oz + z, 57) * 8) | 0)) % P0.length],
      t = toit(TV[(i + ((r * 9) | 0)) % 5]);
    if (i % 2 == g2) maison(q, x + w / 2, z, w - 0.04, h, p, c, t, 0);
    else {
      const e = Math.max(2, Math.round(h / 1.02));
      corps(q, x + w / 2, z, w - 0.04, p, e, {
        mur: c,
        pas: 0.8,
        h: h / e,
        vo: ["#5b8f7a", "#8f3f26", "#3f6f8f", "#f6f3ea", "#7d6a9c"][((r * 50) | 0) % 5],
        vo2: z < 0 ? -1 : 1,
      });
      q.geo(pignon(p + 0.26, 0.95, w + 0.02), t, x + w / 2, h - 0.12, z, 1.571).bo(
        0.24,
        0.6,
        0.24,
        TUI,
        x + w * 0.75,
        h + 0.35,
        z - 0.3,
      );
    }
    if (g && r > 0.35) boutiques(q, x + w / 2, z, w - 0.3, p, z < 0 ? -1 : 1, i);
    x += w;
  });
};
/* un îlot fermé autour d'une cour plantée */
const couronne = (q, n, o) => {
  const e = 2.05,
    l = 7.9,
    p = 7.9,
    cour = l - 2 * e;
  let y;
  const f = (x, z, a, b, m, k) => {
    y = corps(q, x, z, a, b, m, {
      ...o,
      vo: o.zinc && o.zinc != ARD ? "#7f9a8c" : 0,
      rdc: 1,
      mur: o.murs[k % o.murs.length],
    });
    o.zinc ? combles(q, x, y, z, a, b, 0.95, o.zinc) : terrasse(q, x, y, z, a, b, (k + (o.t || 0)) % 3);
  };
  f(0, -(p - e) / 2, l, e, n, 0);
  f(0, (p - e) / 2, l, e, n - (o.baisse || 0), 1);
  f(-(l - e) / 2, 0, e, cour, n - (o.baisse ? 1 : 0), 2);
  if (!o.ouvert) f((l - e) / 2, 0, e, cour, n, 3);
  boutiques(q, 0, -(p - e) / 2, l - 0.2, e, -1, 1);
  boutiques(q, 0, (p - e) / 2, l - 0.2, e, 1, 4);
  q.herbe(cour, 0.1, cour, 0, -0.18, 0);
  q.arbre(-0.7, 0.5, 1).arbre(0.9, -0.6, 0.8);
};
/* le trottoir vit : potelets, corbeille, vélos attachés, bac à fleurs, selon la parcelle */
const trottoir = (q) => {
  for (const s of [-1, 1]) {
    const u = hach(q.ox, q.oz + s, 61),
      z = s * 4.28;
    q.cy(0.045, 2, FE, 3.9, -0.12, z, 0.03, 6)
      .bo(0.05, 0.05, 0.4, FE, 3.9, 1.86, z + s * 0.18)
      .bl(0.09, "#fff1c4", 3.9, 1.82, z + s * 0.34, 7, 1);
    if (u < 0.45) rep(6, (i) => q.cy(0.045, 0.34, "#4a4d55", -3.6 + i * 0.5, -0.12, z, 0.045, 5));
    if (u > 0.3) q.cy(0.1, 0.36, "#2f6b4f", 1.1 + u, -0.12, z, 0.12, 7);
    if (u > 0.55)
      rep(3, (i) => {
        const x = -2.6 + i * 0.34;
        for (const a of [-0.17, 0.17]) q.geo(new T.TorusGeometry(0.13, 0.018, 4, 9), FE, x, 0.02, z + a * 0.9, 1.571);
        q.bo(0.03, 0.05, 0.34, [R, B, J][i], x, 0.14, z).bo(0.16, 0.03, 0.03, FE, x, 0.24, z + 0.14);
      });
    else if (u > 0.2)
      q.bo(0.9, 0.2, 0.3, "#a5a39b", 2.9, -0.12, z)
        .bl(0.16, "#3c8a5c", 2.65, 0.14, z, 6)
        .bl(0.13, [RO, J, R][((u * 30) | 0) % 3], 2.9, 0.16, z, 6)
        .bl(0.16, "#3c8a5c", 3.15, 0.14, z, 6);
  }
};
const socle = (q, c = "#d8d2c2", h = 0) => (trottoir(q), q.bo(8.7, 1.5 + h, 8.9, c, 0, -1.62, 0)),
  pelouse = (q, w = 8.5, d = 8.7) => q.herbe(w, 1.5, d, 0, -1.66, 0);
const table = (q, x, z, c) =>
  q
    .cy(0.05, 0.62, FE, x, -0.1, z, 0.05, 4)
    .cy(0.62, 0.3, c, x, 0.5, z, 0.03, 8)
    .cy(0.26, 0.05, BL, x, 0.18, z, 0.26, 7);
const fontaine = (q, x, z) =>
  q
    .cy(1.1, 0.3, "#c9c3b2", x, -0.12, z, 1.1, 14)
    .cy(0.95, 0.06, "#6fb4d8", x, 0.16, z, 0.95, 14)
    .cy(0.16, 0.9, "#c9c3b2", x, -0.1, z, 0.12, 8)
    .cy(0.42, 0.12, "#c9c3b2", x, 0.75, z, 0.5, 10)
    .bl(0.14, "#d8eefa", x, 1, z, 6);
const barque = (q, x, y, z, c, ry = 0, s = 1) =>
  q
    .geo(frustum(0.8 * s, 0.42 * s, 2.1 * s, -0.14 * s, -0.2 * s), c, x, y, z, ry)
    .bo(0.62 * s, 0.05, 1.7 * s, "#e9d6ad", x, y + 0.17 * s, z, ry)
    .bo(0.5 * s, 0.5 * s, 0.55 * s, BL, x, y + 0.2 * s, z, ry)
    .cy(0.03, 1.5 * s, MA, x, y + 0.2 * s, z, 0.03, 4);
const piscine = (q, x, z) =>
  q.bo(1.9, 0.12, 1.2, "#ece6d6", x, -0.14, z).bo(1.6, 0.05, 0.9, NEIGE ? "#cfe3ea" : "#58b9dc", x, -0.05, z);
const haie = (q, x, z, l, d = 0) => q.herbe(d ? 0.28 : l, 0.42, d ? l : 0.28, x, -0.15, z);

/* le panneau d'une agence, et les herbes qui reviennent */
const aVendre = (q) => {
  q.cy(0.07, 2.2, MA, -2.9, -0.1, 4.5, 0.07, 5)
    .cy(0.07, 2.2, MA, -1.3, -0.1, 4.5, 0.07, 5)
    .bo(2.1, 1.1, 0.12, "#f0b91e", -2.1, 1.1, 4.56)
    .bo(1.5, 0.2, 0.05, "#152a63", -2.1, 1.72, 4.64)
    .bo(1, 0.16, 0.05, "#152a63", -2.1, 1.36, 4.64);
  rep(7, (i) => q.bl(0.24 + hach(q.ox, i, 72) * 0.2, "#7d9a55", -3.8 + i * 1.25, -0.08, 4.2 - (i % 2) * 0.4, 5));
};
/* les familles arrivent : une aire de jeux, puis des écoles */
const jeux = (q, s) => {
  pelouse(q);
  q.cy(2.5, 0.06, "#e6cf9b", -1, -0.14, 0.2, 2.5, 20);
  /* toboggan, balançoires, tourniquet, manège */ q.bo(0.9, 1.5, 0.9, OR, -2.2, -0.1, -0.6)
    .geo(pignon(1.1, 0.6, 1.1), R, -2.2, 1.4, -0.6)
    .geo(new T.BoxGeometry(0.6, 0.1, 2.6), J, -2.2, 0.75, 1.1, 0, 0.55);
  for (const x of [0, 2.2]) q.bo(0.12, 1.9, 0.12, BL, x, -0.1, -1.6);
  q.bo(2.4, 0.12, 0.12, BL, 1.1, 1.75, -1.6);
  for (const x of [0.6, 1.6]) q.bo(0.05, 1.2, 0.05, FE, x, 0.55, -1.6).bo(0.5, 0.08, 0.3, V2, x, 0.5, -1.6);
  q.cy(0.9, 0.14, CI, 0.6, 0.1, 1.4, 0.9, 14).cy(0.05, 0.8, FE, 0.6, 0.1, 1.4, 0.05, 5);
  rep(4, (i) =>
    q
      .bo(0.24, 0.6, 0.24, [R, J, B, V2][i], -0.3 + i * 0.75, -0.08, 2.6 - (i % 2) * 0.5)
      .cy(0.13, 0.2, "#e8c4a0", -0.3 + i * 0.75, 0.52, 2.6 - (i % 2) * 0.5, 0.13, 8),
  );
  rep(5, (i) => q.arbre(-3.4 + i * 1.7, -3.4, 0.8 + s * 0.2));
  q.arbre(3.4, 3.2, 0.9).arbre(-3.4, 3.4, 0.8);
};
const ecole = (q, s) => {
  socle(q, "#d9cfbb");
  const y = corps(q, 0, -2.3, 7.4, 2.6, 2, { mur: s < 0.5 ? "#f0e2c4" : "#e9c9a8", f: 0.64, m: 0.4 });
  q.geo(pignon(3, 1.2, 7.6), toit(TUI), 0, y, -2.3, 1.571)
    .bo(1.3, 1.5, 0.3, R, 0, -0.2, -0.9)
    .bo(1, 0.7, 0.1, "#f6f3ea", 0, y + 0.1, -0.92)
    .cy(0.3, 0.1, "#262624", 0, y + 0.45, -0.86, 0.3, 12);
  /* la cour : marelle, panier, ballon, enfants */ rep(6, (i) =>
    q.bo(0.5, 0.03, 0.5, [J, CI, OR][i % 3], -2.6 + (i % 2) * 0.55, -0.1, 0.8 + ((i / 2) | 0) * 0.55),
  );
  q.bo(0.1, 1.9, 0.1, FE, 3, -0.1, 1.2).bo(0.9, 0.6, 0.08, BL, 3, 1.5, 1.25);
  rep(7, (i) => {
    const x = -1 + ((i * 1.37) % 3.6),
      z = 0.6 + ((i * 0.83) % 2.8);
    q.bo(0.24, 0.55, 0.24, [R, B, J, V2, OR][i % 5], x, -0.1, z).cy(
      0.13,
      0.2,
      i % 2 ? "#e8c4a0" : "#8a5a3c",
      x,
      0.45,
      z,
      0.13,
      8,
    );
  });
  rep(9, (i) => q.bo(0.08, 0.6, 0.08, [R, J, B][i % 3], -3.8 + i * 0.95, -0.1, 3.7));
  q.bo(7.8, 0.08, 0.08, "#f6f3ea", 0, 0.42, 3.7).arbre(-3.3, 2.6, 0.9).arbre(3.3, 2.7, 0.8);
};
const NIV = {
  vieille: [
    (q, s) => {
      socle(q);
      rangee(q, -2.55, 4, 1.5, 1.3, MV);
      rangee(q, 2.55, 4 + ((s * 2) | 0), 1.6, 1.5, MV, 1, 2.7, 1);
      q.herbe(6, 0.08, 1.5, 0, -0.13, 0);
      q.arbre(-1.8 + s, 0, 0.8).arbre(2.2 - s, 0, 0.7);
    },
    (q, s) => {
      socle(q);
      if (s < 0.5)
        couronne(q, 3 + (s > 0.25 ? 1 : 0), {
          murs: ["#efe2c6", "#ecd0bd", "#f4ecd9", "#dfe0d2"],
          zinc: s < 0.3 ? ARD : TUI,
          baisse: 1,
          f: 0.6,
          m: 0.34,
        });
      else {
        rangee(q, -2.55, 4, 2.8, 1.5, MV);
        rangee(q, 2.55, 4, 3, 1.4, MV, 1, 2.7, 1);
        q.herbe(6, 0.08, 1.5, 0, -0.13, 0);
        q.arbre(0, 0, 1);
      }
    },
    (q, s) => {
      socle(q);
      couronne(q, 5, { murs: ["#efe2c6", "#ead6b8", "#f4ecd9"], zinc: ARD, balcon: 1, f: 0.64, m: 0.36 });
      /* la rotonde d'angle */ q.cy(1.25, 5.6, "#efe2c6", -3.3, -0.2, -3.3, 1.25, 12)
        .cy(1.35, 0.14, "#efe9da", -3.3, 5.4, -3.3, 1.35, 12)
        .geo(new T.SphereGeometry(1.28, 12, 8, 0, 6.3, 0, 1.57), toit(ARD), -3.3, 5.5, -3.3)
        .cy(0.06, 0.9, J, -3.3, 6.6, -3.3, 0.02, 5);
      rep(4, (i) => q.cy(1.28, 0.5, VIT, -3.3, 1.2 + i * 1, -3.3, 1.28, 12));
    },
  ],
  port: [
    (q, s) => {
      socle(q, "#cbbfa4");
      rangee(q, -2.55, 4, 1.35, 0.7, MP, 0);
      if (s < 0.5) {
        rangee(q, 2.6, 3, 1.35, 0.6, MP, 0, 2.4);
      } else {
        q.bo(3.4, 1.5, 2.6, "#7f5a3a", -1.8, -0.2, 2.4).geo(
          pignon(2.9, 1, 3.6),
          toit("#5c4636"),
          -1.8,
          1.3,
          2.4,
          1.571,
        );
        barque(q, 1.6, 0.15, 2.2, [R, B, V][((s * 9) % 3) | 0], 0.5);
        barque(q, 3, 0.15, 2.6, J, 0.2, 0.8);
      }
      rep(4, (i) => q.bo(0.5, 0.35, 0.5, ["#d9662a", "#3f7f9f"][i % 2], -1.2 + i * 0.62, -0.12, 0.1 + (i % 2) * 0.4));
      q.arbre(3.4, -0.1, 0.8, 1);
    },
    (q, s) => {
      socle(q, "#b9b1a0");
      const br = ["#a9492f", "#b9603f", "#8f4a3a"][(s * 3) | 0];
      if (s < 0.6) {
        const y = corps(q, 0, -2.1, 7.7, 3.4, 2, { mur: br, h: 1.25, f: 0.62, pas: 1.2, m: 0.5 });
        q.geo(sheds(7.7, 1.1, 3.4, 4), toit("#6f7f8c"), 0, y, -2.1);
        rep(3, (i) => q.bo(1.1, 0.95, 0.08, [V, J, B][i], -2.4 + i * 2.4, -0.2, -0.36));
        q.cy(0.5, 5.6, br, 3, -0.2, 1.6, 0.34, 10).cy(0.38, 0.35, BL, 3, 4.6, 1.6, 0.37, 10);
        rep(6, (i) =>
          q.bo(
            1.5,
            0.66,
            0.72,
            [R, B, OR, V2, CI, J][(i * 5 + ((s * 9) | 0)) % 6],
            -2.9 + (i % 3) * 1.62,
            -0.12 + ((i / 3) | 0) * 0.66,
            2.6,
          ),
        );
      } else {
        const y = corps(q, -1.9, 0, 3.7, 7.7, 3, { mur: br, h: 1.1, f: 0.6, pas: 1.1, m: 0.46 });
        q.geo(pignon(4, 1.3, 7.9), toit("#4a4d55"), -1.9, y, 0);
        const y2 = corps(q, 2.2, -1.2, 3.4, 5, 2, { mur: "#e6dcc8", h: 1.1, f: 0.6, pas: 1.1 });
        terrasse(q, 2.2, y2, -1.2, 3.4, 5, 2);
        q.arbre(2.2, 3, 1);
      }
    },
    (q, s) => {
      socle(q, "#c9c3b4");
      const y = corps(q, -0.6, -1.9, 6.4, 3.6, 5, { mur: "#a9492f", h: 1.05, f: 0.66, pas: 1.25, m: 0.5 });
      q.bo(6.6, 0.16, 3.8, FE, -0.6, y, -1.9);
      const y3 = corps(q, -0.6, -1.9, 5.6, 3, 2, { mur: "#3a3f49", y: y + 0.1, v: "#8fc0dc", f: 0.72, m: 0.1 });
      q.bo(5.8, 0.14, 3.2, "#2f333c", -0.6, y3, -1.9);
      const y2 = corps(q, 1.6, 2.3, 4.6, 2.8, 3 + ((s * 3) | 0), { mur: "#e9dcc4", f: 0.6, balcon: 2 });
      terrasse(q, 1.6, y2, 2.3, 4.6, 2.8, 1);
      q.arbre(-2.6, 2.2, 1.1).arbre(-1.4, 3.2, 0.9);
      q.bo(0.3, 6.6, 0.3, J, 3.6, -0.2, -3.4).bo(3.4, 0.24, 0.24, J, 2.4, 6.2, -3.4);
    },
  ],
  halles: [
    (q, s) => {
      socle(q);
      rangee(q, -2.55, 3, 2, 0.9, MV, 1, 2.8);
      rangee(q, 2.55, 3, 1.9, 1.1, MV, 1, 2.8, 1);
      q.herbe(6, 0.08, 1.4, 0, -0.13, 0);
      q.arbre(-1 + s * 2, 0, 0.9);
    },
    (q, s) => {
      socle(q);
      couronne(q, 4 + (s > 0.6 ? 1 : 0), {
        murs: s < 0.5 ? ["#f2ead8", "#e9dcc4", "#f6f0e2"] : ["#e6cdb2", "#f0e4cc", "#d9c7b0"],
        zinc: s < 0.7 ? "#7d8b98" : 0,
        balcon: 1,
        f: 0.62,
        m: 0.34,
        ouvert: s > 0.35 && s < 0.5,
        t: (s * 9) | 0,
      });
    },
    (q, s) => {
      socle(q, "#dcd6c8");
      q.bo(7.6, 0.9, 7.4, "#ece7da", 0, -0.2, 0);
      boutiques(q, 0, 0, 7.4, 7.4, -1, 2);
      boutiques(q, 0, 0, 7.4, 7.4, 1, 3);
      const n = 9 + ((s * 5) | 0),
        v = ["#6fa8cf", "#5f97b8", "#86b9c9"][(s * 3) | 0],
        c = ["#e8edf0", "#2f4766", "#c9b48a"][(s * 2.99) | 0];
      if (s < 0.4) {
        const y = corps(q, -0.6, 0, 3.3, 3.3, n, { mur: c, y: 0.7, h: 0.94, f: 0.74, v, m: 0.09, pas: 0.66 });
        q.geo(frustum(3.3, 1.5, 3.3, 1.1, 0.2), v, -0.6, y + 0.75, 0);
      } else if (s < 0.75) {
        q.cy(1.95, n * 0.9, v, -0.3, 0.7, 0, 1.95, 18);
        rep(n, (e) => q.cy(2.02, 0.16, c, -0.3, 0.7 + e * 0.9, 0, 2.02, 18));
        q.cy(1.5, 0.7, c, -0.3, 0.7 + n * 0.9, 0, 1.5, 18).cy(0.05, 2, FE, -0.3, 1.4 + n * 0.9, 0, 0.03, 5);
      } else {
        const y = corps(q, -1, 0, 2.6, 4.2, n, { mur: c, y: 0.7, h: 0.92, f: 0.72, v, m: 0.09, pas: 0.66 }),
          y2 = corps(q, 1.3, 0.4, 2, 3.4, n - 4, { mur: "#f3efe4", y: 0.7, h: 0.92, f: 0.72, v, m: 0.12, pas: 0.66 });
        terrasse(q, -1, y, 0, 2.6, 4.2, 0);
        terrasse(q, 1.3, y2, 0.4, 2, 3.4, 1);
      }
      q.arbre(3, 3, 0.7, 0, 0.75).arbre(3, -2.8, 0.7, 0, 0.75);
    },
  ],
  campus: [
    (q, s) => {
      pelouse(q);
      rep(3, (i) => {
        const x = [-2.3, 2.2, 0][i],
          z = [-2.2, -1.6, 2.5][i],
          c = [V2, J, OR, CI, "#c2409a"][(i + ((s * 5) | 0)) % 5],
          y = corps(q, x, z, i > 1 ? 4.4 : 2.9, 2.3, 1 + (i < 1 ? 1 : 0), { mur: "#f6f3ea", f: 0.6 });
        const L0 = i > 1 ? 4.4 : 2.9;
        q.bo(L0 + 0.4, 0.16, 2.7, toit(i == 1 ? c : "#efeadd"), x, y, z);
        if (i == 0)
          rep(2, (j) =>
            q.geo(new T.BoxGeometry(L0 * 0.7, 0.05, 0.6), "#1f3f74", x, y + 0.34, z - 0.5 + j * 0.95, 0, -0.35),
          );
        if (i == 2) q.herbe(L0 * 0.86, 0.08, 2, x, y + 0.16, z);
      });
      q.bo(0.7, 0.06, 8, "#e2cf9f", 0.1, -0.15, 0, 0.5);
      q.arbre(-3.2, 1.2, 1.1).arbre(3.4, 1.4, 1).arbre(3.3, 3.4, 0.9).gens(3, 5, 1.4, 0, 0.5);
    },
    (q, s) => {
      pelouse(q);
      const c = [V2, OR, CI, "#c2409a", J][(s * 5) | 0],
        y = corps(q, 0, -2.2, 7.6, 2.6, 3 + ((s * 2) | 0), { mur: "#f3f1ea", f: 0.6, m: 0.3 });
      rep(9, (i) => q.bo(0.12, y + 0.1, 0.5, i % 3 ? "#e3e0d6" : c, -3.4 + i * 0.85, -0.2, -0.75));
      terrasse(q, 0, y, -2.2, 7.6, 2.6, 2);
      const y2 = corps(q, -2.2, 1.6, 2.6, 3.6, 2, { mur: c, f: 0.6 });
      terrasse(q, -2.2, y2, 1.6, 2.6, 3.6, 1);
      q.bo(4.6, 0.06, 0.8, "#e2cf9f", 1.8, -0.15, 0.6);
      q.arbre(1.4, 2.4, 1.1).arbre(3.3, 3.2, 0.9).arbre(3.4, 1.6, 0.8).gens(4, 4, 1.6, 2, 1);
    },
    (q, s) => {
      pelouse(q);
      if (s < 0.5) {
        const n = 7 + ((s * 8) | 0);
        q.cy(2.3, n * 0.95, "#8fc3dc", 0, -0.2, -0.4, 2.3, 20);
        rep(n + 1, (e) => q.cy(2.5, 0.2, e % 2 ? "#f6f3ea" : "#dff0e6", 0, -0.2 + e * 0.95, -0.4, 2.5, 20));
        q.cy(1.6, 0.5, V2, 0, n * 0.95, -0.4, 1.6, 16);
        rep(3, (i) => q.arbre(Math.cos(i * 2.1) * 1, -0.4 + Math.sin(i * 2.1) * 1, 0.5, 0, n * 0.95 + 0.4));
      } else {
        let y = -0.2;
        rep(4, (e) => {
          const l = 7.4 - e * 1.3,
            p = 5.6 - e * 0.9;
          corps(q, -e * 0.6, -0.6 - e * 0.35, l, p, 1 + (e < 1 ? 1 : 0), {
            mur: "#f6f3ea",
            y,
            f: 0.62,
            v: "#79b2cf",
            m: 0.14,
            h: 1.05,
          });
          y += e < 1 ? 2.1 : 1.05;
          q.bo(l + 0.1, 0.16, p + 0.1, "#e3e0d6", -e * 0.6, y, -0.6 - e * 0.35);
          q.herbe(l * 0.95, 0.08, p * 0.95, -e * 0.6, y + 0.16, -0.6 - e * 0.35);
          q.arbre(-e * 0.6 + l / 2 - 0.5, 1.4 - e * 0.8, 0.42, 0, y + 0.2);
        });
      }
      q.arbre(-3.3, 3.4, 1).arbre(3.3, 3.4, 1).gens(4, 6, 1, 0, 3.4);
    },
  ],
  hauts: [
    (q, s) => {
      pelouse(q);
      rep(2, (i) => {
        const k = i ? 1 : -1,
          x = k * 2.1,
          z = k * (s > 0.5 ? 1.5 : -1.5),
          l = 2.3 + hach(q.ox + i, q.oz, 61) * 0.7;
        maison(
          q,
          x,
          z,
          l,
          1.5 + hach(q.ox + i, q.oz, 62) * 0.9,
          2.7,
          MV[(i * 3 + ((s * 8) | 0)) % 8],
          toit(TV[(i + ((s * 7) | 0)) % 5]),
          i ? 1.57 : 0,
        );
        if (hach(q.ox + i, q.oz, 63) < 0.55) piscine(q, x, -z * 1.6);
        else
          rep(3, (j) =>
            rep(4, (m) => q.bl(0.13, [V2, R, J][j % 3], x - 0.8 + m * 0.5, -0.05, -z * 1.6 - 0.4 + j * 0.4, 5)),
          );
        q.arbre(x + 1.5, z + 1.9 * k, 0.9, i).arbre(-x * 0.2, -z * 2.1, 1.1, s > 0.6 ? 1 : 0);
      });
      haie(q, 0, 4.1, 8);
      haie(q, 0, -4.1, 8);
      haie(q, 0, 0, 7.8, 1);
    },
    (q, s) => {
      pelouse(q);
      const c = ["#f3e6d0", "#e9d3bd", "#dfe6df"][(s * 3) | 0];
      rep(2, (i) => {
        const x = -2.05 + i * 4.1,
          z = i ? -0.9 : 0.7,
          y = corps(q, x, z, 3, 4, 3, { mur: c, balcon: 2, cb: BL, f: 0.58 });
        q.geo(pignon(3.4, 1.2, 4.3), toit(TV[(i + ((s * 5) | 0)) % 5]), x, y, z);
      });
      piscine(q, -2, -3);
      haie(q, 0, -4.15, 8);
      q.arbre(2.2, 3.2, 1.1).arbre(3.4, 2.6, 0.9, 1).arbre(-3.4, 3.6, 0.9);
    },
    (q, s) => {
      pelouse(q);
      /* des terrasses qui descendent vers la mer */ const c = s < 0.5 ? "#f0e2cb" : "#e8c4ab";
      rep(5, (e) => {
        const p = 6.6 - e * 1.15,
          z = (6.6 - p) / 2 - 0.4;
        corps(q, 0, z, 7.4 - (e > 2 ? 1.6 : 0), p, 1, {
          mur: c,
          y: -0.2 + e * 1.05,
          h: 1.05,
          f: 0.62,
          v: "#6f9cc0",
          m: 0.2,
        });
        q.bo(7.5 - (e > 2 ? 1.6 : 0), 0.12, p + 0.1, BL, 0, 0.85 + e * 1.05, z);
        if (e < 4) q.herbe(6.8 - (e > 1 ? 1.6 : 0), 0.24, 0.45, 0, 0.95 + e * 1.05, z - p / 2 + 0.4);
      });
      q.arbre(-3.2, -3.6, 0.8).arbre(0, -3.7, 0.9).arbre(3.2, -3.6, 0.8, 1);
    },
  ],
};
/* une parcelle à bâtir : champs, vergers, vignes, prés, ou terrains vagues plantés en métropole */
const champ = (q, p, ter, m) => {
  const s = hach(p.c, p.r, 8);
  if (ter == "metropole") {
    pelouse(q);
    q.bo(3.4, 0.06, 8.6, "#c9c0ac", 0, -0.13, 0);
    rep(6, (i) => q.arbre(i % 2 ? 2.7 : -2.7, -3 + (i >> 1) * 3, 1));
    q.gens(3, 2.6, 7);
    return;
  }
  if (p.q == "hauts" && s < 0.45) {
    pelouse(q);
    rep(7, (i) => q.bo(7.8, 0.34, 0.3, NEIGE ? "#8f7760" : i % 2 ? "#5f8f45" : "#6f9f4c", 0, -0.12, -3.5 + i * 1.16));
    q.bo(1.4, 1.1, 1.2, "#e9dcc4", 3, -0.2, 3.6).geo(pignon(1.6, 0.6, 1.4), toit(TUI), 3, 0.9, 3.6);
    return;
  }
  if (s < 0.3) {
    pelouse(q);
    rep(9, (i) => q.arbre(-2.8 + (i % 3) * 2.8, -2.8 + ((i / 3) | 0) * 2.8, 0.8, 2));
    return;
  }
  if (s > 0.78) {
    pelouse(q);
    rep(5, (i) => {
      const x = -2.6 + hach(i, p.c, 4) * 5.4,
        z = -2.6 + hach(i, p.r, 5) * 5.4;
      q.bo(0.4, 0.34, 0.8, i % 2 ? "#f4efe4" : "#7a4a2f", x, 0.12, z, i).bo(
        0.26,
        0.26,
        0.26,
        i % 2 ? "#3a2f28" : "#f4efe4",
        x + Math.sin(i) * 0.5,
        0.34,
        z + Math.cos(i) * 0.5,
        i,
      );
      for (const a of [-0.25, 0.25])
        q.bo(0.3, 0.3, 0.07, "#3a2f28", x + Math.sin(i) * a, -0.16, z + Math.cos(i) * a, i);
    });
    for (const a of [-4.1, 4.1]) q.bo(8.3, 0.07, 0.07, "#8a6a45", 0, 0.2, a).bo(0.07, 0.07, 8.3, "#8a6a45", a, 0.2, 0);
    q.arbre(3, -3, 1.1);
    return;
  }
  const c = NEIGE
    ? ["#dfe3e6", "#d2d7da"]
    : [
        ["#e0c55c", "#d0b34a"],
        ["#8fbf57", "#7dac49"],
        ["#b98a52", "#a67a46"],
        ["#a98fc9", "#9a7fbd"],
      ][((s * 4.9) % 4) | 0];
  q.bo(8.4, 1.5, 8.6, c[1], 0, -1.64, 0);
  rep(8, (i) => q.bo(8.2, 0.14, 0.55, c[0], 0, -0.16, -3.8 + i * 1.08));
  if (s > 0.55 && !NEIGE)
    rep(3, (i) =>
      q.geo(new T.CylinderGeometry(0.45, 0.45, 0.8, 10), "#ecd27c", -2 + i * 1.9, 0.32, 1.5 - i * 0.8, 0.4, 0, 1.57),
    );
};
const chantier = (q) => {
  q.bo(8.4, 1.5, 8.6, "#b98a52", 0, -1.62, 0);
  for (const a of [-1, 1])
    q.bo(8, 0.55, 0.1, a > 0 ? R : BL, 0, -0.1, a * 4).bo(0.1, 0.55, 8, a > 0 ? BL : R, a * 4, -0.1, 0);
  rep(6, (i) => q.bo(0.25, 1.7, 0.25, "#b9b7af", -2.2 + (i % 3) * 2, -0.1, -1.4 + ((i / 3) | 0) * 2.8));
  q.bo(5, 0.18, 3.6, "#c9c7bf", -0.2, 1.6, 0);
  rep(3, (i) => q.bo(0.25, 1.3, 0.25, "#b9b7af", -2.2 + i * 2, 1.78, -1.4));
  q.bo(1.6, 1, 0.9, CI, 2.6, -0.1, 2.8)
    .cy(0.16, 8, J, 3, -0.1, -2.6, 0.16, 5)
    .bo(6.4, 0.22, 0.24, J, 1, 7.6, -2.6)
    .bo(0.9, 0.6, 0.5, "#55554f", 3.9, 7.3, -2.6)
    .bo(0.05, 3.6, 0.05, FE, -1, 4, -2.6)
    .bo(0.9, 0.3, 0.5, OR, -1, 3.8, -2.6);
  q.gens(3, 4, 1.2, 0, 3);
};
const MONU = {
  port: (q, v) => {
    q.bo(8.7, 1.5, 8.9, "#a9a59b", 0, -1.6, 0);
    /* dans un bourg, un port de pêche : la criée, les caisses, les filets, une petite grue */ if (!v.tv) {
      const y = corps(q, -0.4, 2.6, 6.6, 2.6, 1, { mur: "#e9e4d6", f: 0.62 });
      q.geo(pignon(3, 1.2, 7), toit("#44687f"), -0.4, y, 2.6, 1.571);
      rep(12, (i) =>
        q.bo(
          0.62,
          0.34,
          0.5,
          [CI, OR, BL, J][i % 4],
          -2.8 + (i % 4) * 0.75,
          -0.1 + ((i / 4) | 0) * 0.35,
          0.2 + (i % 3) * 0.06,
        ),
      );
      for (const x of [1.2, 2.7]) {
        q.geo(new T.BoxGeometry(1.2, 0.05, 1.5), x < 2 ? "#3f7f6a" : "#b9763f", x, 0.42, 0.1, 0, 0.5);
      }
      barque(q, -2.4, 0.1, -2.4, R, 0.4);
      barque(q, 0.3, 0.1, -2.6, B, 0.2, 0.9);
      q.cy(0.12, 2.8, J, 3.2, -0.1, -2.6, 0.1, 6)
        .geo(new T.BoxGeometry(2.4, 0.14, 0.14), J, 2.2, 2.9, -2.6, 0, 0, -0.35)
        .bo(0.04, 1.3, 0.04, FE, 1.15, 1.9, -2.6);
      return;
    }
    rep(14, (i) =>
      q.bo(
        2.1,
        0.85,
        0.95,
        [R, B, OR, V2, J, CI][(i * 5) % 6],
        -2.6 + (i % 3) * 2.35,
        -0.1 + ((i / 6) | 0) * 0.87,
        -2.6 + (((i / 3) | 0) % 2) * 1.3,
      ),
    );
    for (const s of [-3.4, 3.4]) for (const b of [-0.9, 0.9]) q.bo(0.3, 6, 0.3, J, s, -0.1, b - 1.8);
    q.bo(9, 0.4, 0.5, J, 0, 5.9, -2.7)
      .bo(9, 0.4, 0.5, J, 0, 5.9, -0.9)
      .bo(1.1, 0.6, 2.2, R, -1, 5.5, -1.8)
      .bo(0.05, 2.4, 0.05, FE, -1, 3.2, -1.8)
      .bo(2.1, 0.85, 0.95, V2, -1, 2.3, -1.8);
    const y = corps(q, -0.6, 3, 6.6, 2.2, 2, { mur: "#b9603f", f: 0.62 });
    q.geo(sheds(6.6, 0.9, 2.2, 4), toit("#6f7f8c"), -0.6, y, 3);
  },
  vieille: (q) => {
    socle(q, "#e3dac6");
    /* l'église, la place, les platanes, les terrasses de café */ q.bo(2.7, 3, 4.9, "#efe6d2", 2.4, -0.2, -1.6)
      .geo(pignon(3, 1.7, 5.1), toit(ARD), 2.4, 2.8, -1.6)
      .bo(5, 2.2, 1.7, "#efe6d2", 2.2, -0.2, -2.4)
      .geo(pignon(2, 1.1, 5.2), toit(ARD), 2.2, 2, -2.4, 1.571)
      .bo(1.9, 6.2, 1.9, "#efe6d2", 2.4, -0.2, 1.6)
      .bo(2.1, 0.16, 2.1, "#d9cdb4", 2.4, 4.2, 1.6)
      .geo(new T.ConeGeometry(1.4, 3.2, 4), toit(ARD), 2.4, 7.6, 1.6, 0.785)
      .cy(0.04, 0.9, J, 2.4, 9, 1.6, 0.04, 5)
      .geo(new T.CylinderGeometry(0.5, 0.5, 0.06, 18), BL, 2.4, 4.72, 2.58, 0, 1.571)
      .bo(0.05, 0.34, 0.03, FE, 2.4, 4.72, 2.63)
      .bo(0.24, 0.05, 0.03, FE, 2.5, 4.72, 2.63)
      .bo(0.7, 1.2, 0.06, "#5b4630", 2.4, -0.2, 2.57);
    for (const s of [-1, 1])
      for (const b of [-3.2, -1.6, -0.2]) q.bo(0.06, 1.5, 0.42, "#7f5ca8", 2.4 + s * 1.36, 0.8, b);
    for (const s of [-0.96, 0.96]) q.bo(0.06, 0.9, 0.5, FE, 2.4 + s, 3.1, 1.6);
    fontaine(q, -1.9, -0.4);
    q.arbre(-3.4, -3.2, 1.1).arbre(-0.6, -3.4, 1.1).arbre(-3.5, 2.4, 1.1).arbre(-0.7, 2.5, 1.1);
    table(q, -2.7, 3.6, R);
    table(q, -1.4, 3.7, BL);
    table(q, -3.5, 0.9, J);
    q.gens(9, 4.4, 7, -1.8, 0);
  },
  halles: (q) => {
    socle(q, "#dcd6c8");
    for (const a of [-3, -1, 1, 3]) for (const b of [-3.6, -0.4]) q.cy(0.09, 2.4, V, a, -0.15, b, 0.09, 6);
    q.bo(7.4, 0.2, 4.4, V, 0, 2.25, -2)
      .geo(pignon(4.6, 1.2, 7.6), NEIGE ? BL : "#8fc3dc", 0, 2.45, -2, 1.571)
      .geo(pignon(2, 1.5, 7.7), toit("#2f6d58"), 0, 3.15, -2, 1.571);
    rep(9, (i) => {
      const x = -2.8 + (i % 3) * 2.8,
        z = 0.9 + ((i / 3) | 0) * 1.35;
      q.geo(
        new T.BoxGeometry(1.7, 0.06, 1.2),
        NEIGE ? BL : [R, J, V2, CI, RO, OR, B, "#c2409a", V][i],
        x,
        1.1,
        z,
        0,
        0.16,
      );
      for (const a of [-0.75, 0.75]) q.cy(0.04, 1.2, FE, x + a, -0.15, z, 0.04, 4);
      q.bo(1.4, 0.36, 0.6, "#c98d63", x, -0.15, z);
      rep(5, (k) => q.bl(0.11, [R, J, V2, OR][(i + k) % 4], x - 0.5 + k * 0.25, 0.28, z, 5));
    });
    rep(4, (i) =>
      q
        .bo(1.3, 0.5, 0.7, "#c98d63", -2.6 + i * 1.75, -0.15, -2)
        .bl(0.16, [R, J, V2, OR][i], -2.6 + i * 1.75, 0.42, -2, 6),
    );
    q.gens(14, 7.4, 7.4);
  },
  campus: (q) => {
    pelouse(q);
    q.bo(6, 2.1, 2.8, "#f3f0e6", 0, -0.2, -2.6)
      .bo(6.3, 0.2, 3.1, BL, 0, 1.9, -2.6)
      .cy(1.25, 0.7, "#f3f0e6", 0, 2.1, -2.6, 1.25, 18)
      .geo(new T.SphereGeometry(1.2, 18, 9, 0, 6.3, 0, 1.57), toit(V2), 0, 2.8, -2.6)
      .cy(0.06, 0.9, J, 0, 3.9, -2.6, 0.02, 5);
    for (const s of [-1, 1]) q.bo(0.05, 1, 0.5, VIT, s * 3.02, 0.4, -2.6);
    rep(8, (i) => q.bo(0.4, 0.9, 0.05, VIT, -2.6 + i * 0.74, 0.5, -1.18));
    rep(7, (i) => q.cy(0.13, 1.8, BL, -1.95 + i * 0.65, -0.2, -0.95, 0.11, 8));
    q.geo(pignon(4.6, 0.9, 0.8), BL, 0, 1.65, -1);
    /* la piste d'athlétisme */ const g = new T.CylinderGeometry(1, 1, 0.08, 26);
    g.scale(3.9, 1, 1.75);
    q.geo(g, "#c8553d", 0, -0.1, 2.3);
    q.herbe(4.4, 0.06, 1.9, 0, -0.04, 2.3);
    q.bo(4.2, 0.02, 0.05, BL, 0, 0.03, 2.3).bo(0.05, 0.02, 1.8, BL, 0, 0.03, 2.3);
    for (const s of [-1, 1]) q.bo(0.05, 0.4, 0.7, BL, s * 2.2, 0, 2.3);
    q.gens(5, 3.6, 1.5, 0, 2.3);
    q.arbre(-3.8, -0.6, 1).arbre(3.8, -0.6, 1).arbre(-3.8, -3.8, 0.9).arbre(3.8, -3.8, 0.9);
  },
  hauts: (q) => {
    pelouse(q);
    q.cy(1.05, 5.4, "#efe9da", 1.8, -0.2, 1.6, 0.7, 14)
      .cy(1.9, 1.5, "#efe9da", 1.8, 5, 1.6, 2.3, 18)
      .cy(2.32, 0.34, "#5b9bcf", 1.8, 6.4, 1.6, 2.32, 18)
      .geo(new T.ConeGeometry(2.3, 0.8, 18), toit("#d9d7cd"), 1.8, 7.2, 1.6);
    /* le kiosque du parc */ q.cy(1.3, 0.3, "#e3dac6", -2, -0.2, -1.6, 1.3, 8);
    rep(8, (i) => q.cy(0.05, 1.5, BL, -2 + Math.cos(i * 0.785) * 1.1, 0.1, -1.6 + Math.sin(i * 0.785) * 1.1, 0.05, 5));
    q.cy(1.5, 0.8, toit(R), -2, 1.6, -1.6, 0.05, 8);
    q.bo(0.8, 0.05, 8.6, "#e2cf9f", -0.2, -0.15, 0, 0.35);
    rep(7, (i) => q.arbre(-3.6 + hach(i, 2) * 7, (i % 2 ? 3.4 : -3.7) + hach(i, 3) * 0.6, 1.1, i % 3 == 1 ? 1 : 0));
    q.gens(6, 3.4, 2, -2, 0.8);
  },
};

/* ---------- les véhicules */
const tramway = (g, n, c) => {
  const q = new Lot();
  rep(n, (i) => {
    const z = (i - (n - 1) / 2) * 1.62;
    q.bo(1.12, 1.3, 1.5, c, 0, 0.2, z)
      .bo(1.14, 0.5, 1.3, "#33506e", 0, 0.72, z)
      .bo(1.04, 0.08, 1.4, BL, 0, 1.5, z)
      .bo(0.9, 0.2, 1.2, FE, 0, 0, z);
    if (i) q.bo(0.9, 1.1, 0.14, "#44443f", 0, 0.25, z - 0.8);
  });
  const e = n * 0.81 - 0.02;
  for (const s of [-1, 1])
    q.bo(0.95, 0.55, 0.05, "#33506e", 0, 0.7, s * e)
      .bl(0.09, "#fff1c4", 0.35, 0.45, s * e, 6, 1)
      .bl(0.09, "#fff1c4", -0.35, 0.45, s * e, 6, 1);
  q.fin(g, 1);
};
const autobus = (g) => {
  const q = new Lot();
  q.bo(1.05, 1.2, 3.2, J, 0, 0.2, 0).bo(1.07, 0.45, 2.7, "#33506e", 0, 0.75, 0.05).bo(0.95, 0.06, 3, BL, 0, 1.4, 0);
  for (const a of [-0.48, 0.48])
    for (const b of [-1, 1]) q.geo(new T.CylinderGeometry(0.24, 0.24, 0.14, 10), FE, a, 0.24, b, 0, 0, 1.57);
  q.fin(g, 1);
};
export { tramway };
/* une voie ferrée : une assise sombre, deux rails d'acier clair assez larges pour rester lisibles de loin, des traverses de près.
   f(t) donne le milieu de la voie, L sa longueur, n le nombre de segments. y : le dessus de la chaussée */
export const voie = (q, f, L, n = 1, y = -0.035) => {
  rep(n, (i) => {
    const [x0, z0] = f(i / n),
      [x1, z1] = f((i + 1) / n),
      l = Math.hypot(x1 - x0, z1 - z0),
      a = Math.atan2(x1 - x0, z1 - z0),
      mx = (x0 + x1) / 2,
      mz = (z0 + z1) / 2,
      e = n > 1 ? 0.1 : 0,
      c = Math.cos(a),
      s = Math.sin(a);
    q.bo(1.02, 0.025, l + e, "#4c4e55", mx, y, mz, a);
    for (const d of [-0.3, 0.3]) q.bo(0.13, 0.07, l + e * 0.6, "#f4f6f8", mx + d * c, y + 0.02, mz - d * s, a);
  });
  const k = Math.floor(L / 0.62);
  rep(k, (i) => {
    const t = (i + 0.5) / k,
      [x, z] = f(t),
      [u, w] = f(Math.min(1, t + 0.01)),
      [u0, w0] = f(Math.max(0, t - 0.01));
    q.bo(0.86, 0.012, 0.15, "#7c7f87", x, y + 0.024, z, Math.atan2(u - u0, w - w0));
  });
};

/* ---------- la grande roue, les éoliennes, la petite circulation */
const roue = (G) => {
  const g = groupe(0, 4.7, 0, G),
    q = new Lot(),
    n = 12;
  for (const s of [-0.34, 0.34]) q.to(3.9, 0.07, BL, 0, 0, s).to(3.2, 0.04, "#e3dac6", 0, 0, s);
  rep(n, (i) => {
    const a = (i * 6.283) / n;
    for (const s of [-0.34, 0.34]) q.geo(new T.BoxGeometry(7.8, 0.05, 0.05), BL, 0, 0, s, 0, 0, a);
    q.bl(0.09, CLA, Math.cos(a) * 3.9, Math.sin(a) * 3.9, 0.42, 5, 1);
  });
  q.fin(g, 1);
  const nac = [];
  rep(n, (i) => {
    const c = groupe(0, 0, 0, g),
      l = new Lot();
    l.bo(0.62, 0.5, 0.62, [R, J, V2, CI, OR, VI][i % 6], 0, -0.62, 0).bo(0.7, 0.08, 0.7, BL, 0, -0.1, 0);
    l.fin(c, 0);
    nac.push(c);
  });
  return { g, nac };
};
const eolienne = (G) => {
  const g = groupe(0, 8.2, 0.42, G),
    q = new Lot();
  q.bl(0.26, BL, 0, 0, 0, 8);
  rep(3, (i) => {
    const a = i * 2.094;
    q.geo(new T.BoxGeometry(0.26, 3.4, 0.07), "#f6f4ee", -Math.sin(a) * 1.8, Math.cos(a) * 1.8, 0, 0, 0, a);
  });
  q.fin(g, 0);
  return g;
};
const voiture = (g, c) => {
  const q = new Lot();
  q.bo(0.82, 0.34, 1.75, c, 0, 0.12, 0)
    .geo(frustum(0.74, 0.32, 1, 0.08, 0.2), "#33506e", 0, 0.62, -0.06)
    .bo(0.56, 0.03, 0.6, c, 0, 0.78, -0.06);
  for (const a of [-0.38, 0.38])
    for (const b of [-0.55, 0.55]) q.geo(new T.CylinderGeometry(0.18, 0.18, 0.12, 8), FE, a, 0.18, b, 0, 0, 1.57);
  for (const s of [-0.26, 0.26])
    q.bl(0.07, "#fff1c4", s, 0.32, 0.88, 5, 1).bo(0.14, 0.08, 0.03, "#c22d25", s, 0.3, -0.88);
  q.fin(g, 0);
};
const FSX = -1.9,
  FNX = 1.95;
export const RUES = [25.7, 36.5, 47.5];

/* les hauts-fonds : l'eau s'éclaircit près du bord, avec un liseré d'écume. dist : distance à la côte, négative dans l'eau */
const mEau = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false });
export const hautsFonds = (p, dist, x0, x1, z0, z1, pas = 1.4, y = -1.27) => {
  const Q = [],
    K = [],
    nx = Math.ceil((x1 - x0) / pas),
    nz = Math.ceil((z1 - z0) / pas),
    D = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) D.push(dist(x0 + i * pas, z0 + j * pas));
  const v = (i, j) => {
    const d = D[j * (nx + 1) + i],
      f = lim(1 + d / 7.5),
      e = d > -1.1 ? 1 : 0;
    Q.push(x0 + i * pas, y, z0 + j * pas);
    K.push(e ? 0.93 : 0.55, e ? 0.98 : 0.9, e ? 1 : 0.88, e ? 0.55 : f * f * 0.5);
  };
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const a = [
        D[j * (nx + 1) + i],
        D[j * (nx + 1) + i + 1],
        D[(j + 1) * (nx + 1) + i],
        D[(j + 1) * (nx + 1) + i + 1],
      ];
      if (Math.max(...a) < -7.5 || Math.min(...a) > 1.2) continue;
      v(i, j);
      v(i, j + 1);
      v(i + 1, j);
      v(i + 1, j);
      v(i, j + 1);
      v(i + 1, j + 1);
    }
  if (!Q.length) return;
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(new Float32Array(Q), 3));
  g.setAttribute("color", new T.BufferAttribute(new Float32Array(K), 4));
  g.computeVertexNormals();
  p.add(new T.Mesh(g, mEau));
};

/* la mairie de la vieille ville : un perron, un fronton, une horloge, et l'écharpe de couleur de l'équipe élue */
const mairie = (q, c) => {
  const M0 = "#f3ecdb",
    P0 = "#e0d3b8";
  socle(q, "#e3dac6");
  q.bo(6.6, 0.35, 3.6, "#c9c0ac", 0, -0.2, -1.9);
  const y = corps(q, 0, -2.1, 6.2, 2.9, 2, { mur: M0, f: 0.5, m: 0.62, h: 1.15 });
  q.bo(6.5, 0.16, 3.2, P0, 0, y, -2.1).geo(frustum(6.2, 1.1, 2.9, 0.55), toit(ARD), 0, y + 0.7, -2.1);
  q.bo(2.2, 2.6, 0.5, M0, 0, -0.1, -0.75).geo(pignon(2.5, 0.8, 0.6), P0, 0, 2.5, -0.75);
  for (const x of [-0.85, -0.28, 0.28, 0.85]) q.cy(0.1, 2.1, BL, x, 0.25, -0.35, 0.08, 8);
  q.bo(2.5, 0.14, 0.9, P0, 0, 2.35, -0.6).bo(0.62, 1.3, 0.06, "#5b4630", 0, 0.25, -0.47);
  rep(3, (i) => q.bo(2.4 - i * 0.1, 0.13, 0.34, "#d9cfbb", 0, 0.12 - i * 0.12, -0.1 + i * 0.3));
  q.bo(1, 1.3, 1, M0, 0, y + 0.9, -2.1)
    .geo(new T.CylinderGeometry(0.36, 0.36, 0.06, 16), BL, 0, y + 1.55, -1.58, 0, 1.571)
    .bo(0.05, 0.24, 0.03, FE, 0, y + 1.55, -1.54)
    .bo(0.18, 0.05, 0.03, FE, 0.07, y + 1.55, -1.54)
    .geo(new T.ConeGeometry(0.8, 1.1, 4), toit(ARD), 0, y + 2.75, -2.1, 0.785)
    .cy(0.03, 0.9, FE, 0, y + 3.2, -2.1, 0.03, 5);
  for (const s of [-1, 1]) {
    q.bo(0.5, 1.35, 0.05, c, s * 1.75, 0.75, -0.6).cy(0.05, 3.6, FE, s * 2.7, -0.1, 0.9, 0.05, 6);
    ["#23479a", BL, R].forEach((k, i) =>
      s < 0
        ? q.bo(0.34, 0.62, 0.04, k, -2.7 + 0.2 + i * 0.34, 2.75, 0.9)
        : q.bo(0.34, 0.62, 0.04, c, 2.7 + 0.2 + i * 0.34, 2.75, 0.9),
    );
  }
  for (const s of [-1, 1]) {
    q.herbe(2.1, 0.12, 1.7, s * 2.4, -0.12, 2.6);
    rep(5, (i) => q.bl(0.16, [c, J, BL][i % 3], s * 2.4 - 0.8 + i * 0.4, 0.1, 2.6, 6));
    q.arbre(s * 3.3, 3.7, 0.8);
  }
  q.gens(5, 3, 1.4, 0, 1.6);
};
const iMairie = (L, p2) => {
  const i = L.A.findIndex((p) => !(p2 && p.r < 1 && Math.abs(p.x - p2) < 6.4));
  return i < 0 ? 0 : i;
};
/* où se trouve une parcelle dans la ville : le sol, et l'angle de la rue */
export const lieu = (p) => {
  const zr = p.z - Z0,
    dz = onde(p.x, zr);
  return [p.x, relief(p.x, zr + dz) + 0.02, p.z + dz, p.r ? pente(p.x, zr) : 0];
};
/* à plusieurs, la clinique privée occupe une parcelle du front de mer, face aux hôpitaux */
export const laClinique = (duo) => {
  const L = parcelles(duo).halles;
  return L.A.filter((p) => p.r == 0).sort((a, b) => a.x - b.x)[0];
};
export const laMairie = (duo, p2) => {
  const L = parcelles(duo).vieille;
  return L.A[iMairie(L, p2)];
};
/* du pont d'un hôpital jusqu'au perron de la mairie */
export function chemin(duo, s, p2) {
  const m = laMairie(duo, p2),
    ax = C0 + s * DU + 2.7,
    rz = m.r ? RUES[m.r - 1] : RUE,
    F = [],
    sol1 = (x, zr) => F.push([x, relief(x, zr) + 0.05, Z0 + zr]);
  for (let i = 0; i <= 8; i++) sol1(ax, 0.5 + ((rz - 0.5) * i) / 8);
  const n = Math.ceil(Math.abs(m.x - ax) / 2);
  for (let i = 1; i <= n; i++) {
    const x = ax + ((m.x - ax) * i) / n;
    sol1(x, rz + (m.r ? onde(x, rz) : 0) - 0.9);
  }
  const e = lieu(m);
  F.push([m.x, e[1] + 0.05, e[2] + 3.2]);
  return F;
}
/* le quartier, ou la mairie, sous un point de la carte */
export function sous(x, z, duo, p2) {
  let b = null,
    d = 5.2;
  const L = parcelles(duo),
    M = laMairie(duo, p2);
  for (const k in L)
    for (const p of [...L[k].A, L[k].M]) {
      const e = lieu(p),
        q = Math.hypot(e[0] - x, e[2] - z);
      if (q < d) {
        d = q;
        b = { k, mairie: p == M };
      }
    }
  return b;
}
export function cite(S, ombres) {
  const G = groupe(0, 0, 0, S),
    gSol = groupe(0, 0, 0, G),
    gRue = groupe(0, 0, 0, G),
    gQ = {},
    cl = {},
    VEH = [],
    AUT = [],
    EO = [],
    FEUX = [],
    KF = new T.Color(),
    MF = new T.Matrix4();
  let AX = [C0],
    mLux = null;
  let rien = 1,
    ROUE = null,
    forets = {},
    mTer = null,
    terT = null;
  const mH = matiere(new T.MeshLambertMaterial({ color: "#8fc26c" }), "herbe"),
    mTronc = new T.MeshLambertMaterial({ color: MA }),
    mFeu = new T.MeshLambertMaterial({ color: BL });
  const axes = (v) => (v.duo > 1 ? [C0, C0 + DU, C0 + 2 * DU] : v.duo ? [C0, C0 + DU] : [C0]),
    bords = (v) => (v.duo ? [C0 - 33.5, C0 + v.duo * DU + 33.5] : [C0 - 52.6, C0 + 62.5]),
    /* le port garde sa place au bout ouest du quai */ ouest = (v) => bords(v)[0] + 33.5;
  /* la limite nord de la terre : le quai est droit, la plage à l'est avance dans la mer */
  const plage = (v) => bords(v)[1] - (v.duo ? 13 : 11),
    jetee = (v, p2) => {
      const b = v.duo ? C0 + 28.6 : C0 + 14.5;
      /* le second pont ne passe pas à travers la jetée : elle se décale */ const ok = (x) =>
        (!p2 || Math.abs(x - p2) > 6.4) && axes(v).every((a) => Math.abs(x - a) > 8.6);
      for (let k = 0; k < 16; k += 0.6) for (const s of [1, -1]) if (ok(b + s * k)) return b + s * k;
      return b;
    };
  /* distance à la côte, positive à l'intérieur des terres */
  const cote = (v, x, zr, p2) => {
    const [a, b] = bords(v),
      pl = plage(v),
      g = 1 - lim(Math.min(...[...axes(v), p2 || -999].map((k) => Math.abs(x - k) - 9)) / 4),
      sab = doux(pl - 9, pl - 1, x) * (1 - g),
      nord = zr - (sab * (-6.5 + 1.5 * Math.sin(x * 0.3)) + doux(a - 2, a - 12, x) * (5 + 2 * Math.sin(x * 0.4)));
    return Math.min(
      nord,
      x - a + 17 + 3.4 * Math.sin(zr * 0.09) + 2 * Math.sin(zr * 0.21 + 1),
      b + 17 + 3.2 * Math.sin(zr * 0.08 + 2) + 2 * Math.sin(zr * 0.19) - x,
      SUD - 6 + 5 * Math.sin(x * 0.07) + 2.4 * Math.sin(x * 0.19) - zr,
    );
  };
  /* le terrain : une seule nappe, dont les couleurs changent avec le mois */
  function terrain(v, p2) {
    const [a, b] = bords(v),
      pas = 1.7,
      x0 = a - 24,
      x1 = b + 24,
      nx = Math.ceil((x1 - x0) / pas),
      z0 = -14,
      nz = Math.ceil((SUD + 10 - z0) / pas),
      Q = [],
      K = [];
    const pt = (i, j) => {
      const x = x0 + i * pas,
        zr = z0 + j * pas,
        d = cote(v, x, zr, p2),
        h = d < 0 ? -1.3 + d * 0.3 : d < 4 ? -1.3 + 1.12 * (1 - (1 - d / 4) ** 2) : -0.18;
      const r = relief(x, zr) * doux(1, 14, d);
      return [x, Math.max(-3, h + r), zr + Z0, d];
    };
    const P0 = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) P0.push(pt(i, j));
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const A = P0[j * (nx + 1) + i],
          B0 = P0[j * (nx + 1) + i + 1],
          C = P0[(j + 1) * (nx + 1) + i],
          D = P0[(j + 1) * (nx + 1) + i + 1];
        if (Math.max(A[3], B0[3], C[3], D[3]) < -3) continue;
        const dia = (i + j) % 2;
        for (const t of dia
          ? [
              [A, C, B0],
              [B0, C, D],
            ]
          : [
              [A, C, D],
              [A, D, B0],
            ]) {
          for (const q of t) Q.push(q[0], q[1], q[2]);
          const m = (t[0][3] + t[1][3] + t[2][3]) / 3,
            zr = (t[0][2] + t[1][2] + t[2][2]) / 3 - Z0,
            x = (t[0][0] + t[1][0] + t[2][0]) / 3;
          K.push([m, zr, x]);
        }
      }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(Q), 3));
    g.setAttribute("color", new T.BufferAttribute(new Float32Array(Q.length), 3));
    g.computeVertexNormals();
    const m = new T.Mesh(g, mVille);
    m.receiveShadow = true;
    gSol.add(m);
    mTer = m;
    terT = K;
    hautsFonds(gSol, (x, z) => cote(v, x, z - Z0, p2), x0 - 6, x1 + 6, Z0 - 22, Z0 + SUD + 14);
  }
  function teinte(v) {
    if (!mTer) return;
    const z = MOIS[v.m],
      A = mTer.geometry.attributes.color,
      n = v.m == 0 || v.m == 11,
      so = new T.Color(z.so),
      V0 = new T.Color(n ? "#eef3f8" : "#a8d07e"),
      SA = new T.Color(n ? "#e4e4de" : "#ecd9a2"),
      FO = new T.Color(n ? "#c9d4d6" : z.co),
      k = new T.Color();
    so.lerp(V0, n ? 0.6 : 0.42);
    mH.color.copy(so).multiplyScalar(n ? 1.02 : 0.97);
    terT.forEach(([d, zr, x], i) => {
      const h = hach(x, zr, 71),
        f = doux(56, 82, zr) * (0.55 + 0.45 * Math.sin(x * 0.12) * Math.sin(zr * 0.17));
      k.copy(so).lerp(FO, lim(f * 0.8));
      k.lerp(SA, 1 - doux(2.2, 4.4, d + h * 0.8));
      k.multiplyScalar(0.985 + h * 0.022);
      for (let j = 0; j < 3; j++) k.toArray(A.array, (i * 3 + j) * 3);
    });
    A.needsUpdate = true;
    const fe = z.ar[1];
    mTronc.color.set(z.ar[0] == "#e58fb0" ? "#8a5a3c" : n ? "#6f5a48" : MA);
    for (const q in forets) colore(forets[q], fe, n);
    mFeu.color.set(BL);
  }
  const k0 = new T.Color();
  function colore(f, fe, n) {
    f.L.forEach((a, i) => {
      const p = a[4] == 1;
      k0.set(p ? (n ? "#dfe9ea" : "#2f7a58") : fe[((a[5] * 97) | 0) % fe.length]);
      if (a[4] == 2 && !n) k0.lerp(new T.Color("#7fae4a"), 0.4);
      k0.multiplyScalar(0.9 + a[5] * 0.16);
      (p ? f.cone : f.boule).setColorAt(a[6], k0);
    });
    for (const m of [f.cone, f.boule]) if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
  /* les arbres : des copies d'un même volume, recolorées chaque mois */
  function plante(g, k, L, v) {
    if (forets[k]) for (const m of forets[k].t) m.dispose();
    if (!L.length) {
      delete forets[k];
      return;
    }
    const M = new T.Matrix4(),
      nb = L.filter((a) => a[4] != 1).length,
      tr = new T.InstancedMesh(new T.CylinderGeometry(0.08, 0.12, 1, 5).translate(0, 0.5, 0), mTronc, L.length),
      boule = new T.InstancedMesh(new T.SphereGeometry(1, 9, 6), mFeu, Math.max(1, nb * 2)),
      cone = new T.InstancedMesh(
        new T.ConeGeometry(1, 1, 8).translate(0, 0.5, 0),
        mFeu,
        Math.max(1, (L.length - nb) * 2),
      );
    let b = 0,
      c = 0;
    L.forEach((a, i) => {
      const [x, y, z, s, t] = a;
      M.makeScale(s, 0.95 * s, s).setPosition(x, y - 0.2, z);
      tr.setMatrixAt(i, M);
      if (t == 1) {
        a[6] = c;
        M.makeScale(0.72 * s, 1.7 * s, 0.72 * s).setPosition(x, y + 0.35 * s, z);
        cone.setMatrixAt(c++, M);
      } else {
        a[6] = b;
        M.makeScale(0.66 * s, (t == 2 ? 0.6 : 0.74) * s, 0.66 * s).setPosition(x, y + 1.12 * s, z);
        boule.setMatrixAt(b++, M);
      }
    });
    boule.count = b;
    cone.count = c;
    for (const m of [tr, boule, cone]) {
      m.frustumCulled = false;
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
    forets[k] = { L, t: [tr, boule, cone], boule, cone };
    colore(forets[k], MOIS[v.m].ar[1], v.m == 0 || v.m == 11);
  }
  const lot = () => {
      const q = new Lot();
      q.F = [];
      q.G = new Lot();
      return q;
    },
    clos = (q, g, k, v) => {
      q.fin(g, 1, mVille);
      if (q.G.a.length) q.G.fin(g, 0, mH);
      plante(g, k, q.F, v);
    };
  const terre = (v) => v.ter == "campagne" && !v.lv.some((l) => l);

  function sol(v, p2) {
    const l = lot(),
      q = new Ilot(l, 0, 0, 0),
      [x0, x1] = bords(v),
      w = x1 - x0,
      ax = axes(v),
      urb = v.ter != "campagne",
      loin = (k) => [...ax, p2 || -999].every((a) => Math.abs(k - a) > 6.2);
    terrain(v, p2);
    AX = ax;
    FEUX.length = 0;
    const pav = urb ? "#d9d2c1" : "#cfc3a2",
      pl = plage(v),
      qx = pl - 7,
      PO = ouest(v);
    /* le quai, la promenade, les platanes, les bancs */
    q.bo(qx - x0 + 2, 1.9, 4.1, "#a9a294", (x0 - 2 + qx) / 2, -1.98, Z0 + 2).bo(
      qx - x0 + 2,
      0.1,
      4,
      pav,
      (x0 - 2 + qx) / 2,
      -0.13,
      Z0 + 2,
    );
    {
      /* la bordure du quai s'ouvre devant chaque pont */ let g = x0 - 2;
      for (const k of [...ax, ...(p2 ? [p2] : [])].sort((a, b) => a - b)) {
        const e = k - (k == p2 ? 2.4 : 3.4);
        if (e > g) q.bo(e - g, 0.12, 0.34, "#f0eadb", (g + e) / 2, -0.06, Z0 + 0.2);
        g = k + (k == p2 ? 2.4 : 3.4);
      }
      if (qx > g) q.bo(qx - g, 0.12, 0.34, "#f0eadb", (g + qx) / 2, -0.06, Z0 + 0.2);
    }
    rep(Math.floor((qx - x0) / 2.9), (i) => {
      const X = x0 + 1 + i * 2.9;
      if (!loin(X)) return;
      q.arbre(X, Z0 + 2.9, 0.95);
      if (i % 2)
        q.bo(1.1, 0.1, 0.36, "#a8703f", X + 1.4, 0.12, Z0 + 1.5).bo(1.1, 0.3, 0.06, "#a8703f", X + 1.4, 0.2, Z0 + 1.68);
      else q.cy(0.05, 1.9, FE, X + 1.4, -0.05, Z0 + 0.9, 0.04, 5).bl(0.16, "#fff1c4", X + 1.4, 1.95, Z0 + 0.9, 7, 1);
      if (i % 3 == 0) q.cy(0.12, 0.3, FE, X + 0.6, 0.04, Z0 + 0.3, 0.15, 6);
    });
    q.gens(26, qx - x0 - 4, 1.4, (x0 + qx) / 2, Z0 + 1.4);
    /* le port : une digue, un phare, des bateaux de pêche */
    ruban(q, (t) => [PO - 34 + t * 2, Z0 + 1 - t * 13], 8, 2.1, "#b9b1a0", 0.24);
    for (const [X, Z, lx, lz] of [
      [PO - 33, Z0 - 6, 2.2, 14],
      [PO - 27.5, Z0 - 12.2, 12.6, 2.2],
    ])
      q.bo(lx, 1.9, lz, "#9d968a", X, -1.9, Z).bo(lx - 0.3, 0.08, lz - 0.3, "#cfc7b5", X, 0, Z);
    q.cy(1.15, 0.7, "#cfc7b5", PO - 21.6, 0, Z0 - 12.2, 1.1, 14);
    rep(4, (i) =>
      q.cy(0.78 - i * 0.08, 1.25, i % 2 ? BL : R, PO - 21.6, 0.7 + i * 1.25, Z0 - 12.2, 0.72 - i * 0.08, 14),
    );
    q.cy(0.8, 0.12, FE, PO - 21.6, 5.7, Z0 - 12.2, 0.8, 12)
      .cy(0.42, 0.7, "#fff1c4", PO - 21.6, 5.82, Z0 - 12.2, 0.42, 10, 1)
      .cy(0.62, 0.5, R, PO - 21.6, 6.52, Z0 - 12.2, 0.03, 12);
    rep(16, (i) =>
      q.geo(
        new T.SphereGeometry(0.7 + hach(i, 3) * 0.5, 6, 4),
        "#8d877c",
        PO - 34.6 + hach(i, 1) * 0.9,
        -1.2,
        Z0 - 12 + i * 0.8,
      ),
    );
    for (const X of [PO - 28, PO - 23.6, PO - 19.2])
      q.bo(0.8, 0.16, 6.4, "#a8703f", X, -0.55, Z0 - 3.2).cy(0.09, 1.6, MA, X, -1.7, Z0 - 6.2, 0.09, 5);
    rep(7, (i) =>
      barque(
        q,
        PO - 29.8 + i * 2.15 + (i > 1 ? 0.4 : 0) + (i > 3 ? 0.4 : 0),
        -1.12,
        Z0 - 2.1 - (i % 2) * 2.2,
        [R, B, V, J, BL, OR, CI][i],
        (hach(i, 9) - 0.5) * 0.3,
        1.1,
      ),
    );
    /* la jetée et la grande roue */
    if (v.ter != "campagne") {
      const X = jetee(v, p2);
      q.bo(5.6, 0.25, 13, "#b98a5a", X, -0.3, Z0 - 6);
      rep(10, (i) => q.cy(0.16, 1.6, "#7a5636", X + (i % 2 ? 2.4 : -2.4), -1.8, Z0 - 1.6 - (i >> 1) * 2.5, 0.16, 6));
      for (const s of [-1, 1]) {
        q.bo(0.07, 0.07, 12.8, BL, X + s * 2.7, 0.4, Z0 - 6);
        rep(7, (i) => q.bo(0.07, 0.5, 0.07, BL, X + s * 2.7, -0.05, Z0 - 0.4 - i * 2));
      }
      for (const s of [-1, 1]) {
        for (const e of [-1, 1])
          q.geo(new T.BoxGeometry(0.2, 5.3, 0.2), "#e9e4d6", X + e * 1.05, 2.35, Z0 - 8 + s * 0.75, 0, 0, e * 0.42);
      }
      q.bo(1.6, 1, 1.2, J, X - 1.3, -0.05, Z0 - 2.6).geo(frustum(1.9, 0.6, 1.5, 0.7), toit(R), X - 1.3, 1.25, Z0 - 2.6);
      table(q, X + 1.4, Z0 - 2, CI);
      table(q, X + 1.5, Z0 - 3.6, R);
      q.gens(8, 4, 6, X, Z0 - 2.6);
    }
    /* la plage */
    {
      const n = NEIGE ? 0 : 11;
      rep(n, (i) => {
        const X = pl + 1.5 + hach(i, 81) * (x1 - pl + 6),
          Z = Z0 - 3.2 + hach(i, 82) * 4.6;
        if (p2 && Math.abs(X - p2) < 4.5) return;
        q.cy(0.04, 1.3, BL, X, -0.6, Z, 0.04, 5)
          .cy(0.85, 0.36, [R, J, CI, V2, RO, OR][i % 6], X, 0.62, Z, 0.02, 9)
          .bo(0.42, 0.06, 1.1, [BL, RO, J, CI][i % 4], X + 0.75, -0.42, Z + 0.2, hach(i, 83) * 3);
      });
      q.gens(n, x1 - pl + 4, 4, (pl + x1) / 2 + 3, Z0 - 1.2);
      q.bo(5, 0.12, 2.2, "#c9995f", pl + 4, -0.1, Z0 + 3)
        .bo(2.4, 1.1, 1.6, BL, pl + 4.6, 0, Z0 + 3.2)
        .bo(2.9, 0.12, 2.1, toit(CI), pl + 4.6, 1.1, Z0 + 3.2);
    }
    /* les avenues : un terre-plein planté, des passages, un rond-point au sud */
    for (const a of ax) {
      const f = (o, z1, z2) => (t) => [a + o, Z0 + z1 + t * (z2 - z1)];
      for (const s of [-1, 1]) ruban(q, f(s * 3.75, 0, 59), 40, 1.1, "#cbc6b8", 0.17);
      ruban(q, f(0, -0.1, 59.5), 40, 6.4, "#6f7076", 0.08);
      /* les files se déportent avant le terre-plein */ ruban(
        q,
        (t) => {
          const z = 1 + t * 8.6;
          return [a + (fileS(z, -2.52) + fileN(z, -0.76)) / 2, Z0 + z];
        },
        14,
        0.11,
        BL,
        0.1,
      );
      for (const [z, e] of [
        [10.5, FSX],
        ...RUES.map((z) => [z - 3.3, FSX]),
        [17.5, FNX],
        ...RUES.map((z) => [z + 3.5, FNX]),
      ])
        q.bo(2.2, 0.02, 0.2, BL, a + e, relief(a, z) - 0.045, Z0 + z);
      /* les feux, à droite de chaque file */ for (const z of [RUE, ...RUES])
        for (const s of [-1, 1]) {
          const zf = z - s * (s > 0 ? 3.9 : 4),
            x = a - s * 3.5,
            y = relief(x, zf);
          q.cy(0.06, 2.3, FE, x, y - 0.1, Z0 + zf, 0.05, 6).bo(0.34, 0.86, 0.3, "#262624", x, y + 1.75, Z0 + zf);
          FEUX.push([x, y, Z0 + zf, a, z, s]);
        }
      for (const [z1, z2] of [
        [18.4, 23.6],
        [28, 34.4],
        [38.9, 45.4],
        [50, 56],
      ]) {
        const n = Math.floor((z2 - z1) / 1.8);
        ruban(l.G && q, f(0, z1, z2), 6, 1.5, "#efe9da", 0.16);
        rep(n + 1, (i) => {
          const Z = z1 + 0.5 + (i * (z2 - z1 - 1)) / n,
            y = relief(a, Z);
          q.arbre(a, Z0 + Z, 1, 0, y);
          if (i < n)
            rep(3, (j) => q.bl(0.16, [R, J, RO, BL, VI][(i + j) % 5], a + (j - 1) * 0.4, y + 0.1, Z0 + Z + 0.8, 5));
        });
      }
      for (const z of [16.6, 24.2, 27.4, 35, 38.2])
        rep(7, (i) => q.bo(0.4, 0.02, 1, BL, a - 2.6 + i * 0.87, relief(a, z) - 0.04, Z0 + z));
      rep(10, (i) => {
        const z = 4 + i * 5.6,
          y = relief(a, z);
        for (const s of [-1, 1])
          q.cy(0.05, 2, FE, a + s * 3.6, y, Z0 + z, 0.04, 5)
            .bo(0.4, 0.08, 0.2, FE, a + s * 3.4, 2 + y, Z0 + z)
            .bl(0.12, "#fff1c4", a + s * 3.3, 1.95 + y, Z0 + z, 7, 1);
      });
      const yr = relief(a, 63.5);
      q.cy(5, 2.4, "#6f7076", a, yr - 2.45, Z0 + 63.5, 5, 22);
      q.l.G.geo(new T.CylinderGeometry(2.7, 2.7, 0.3, 18), BL, a, yr + 0.1, Z0 + 63.5);
      q.cy(0.5, 2.6, "#efe9da", a, yr + 0.2, Z0 + 63.5, 0.36, 8).bl(0.42, J, a, yr + 3.1, Z0 + 63.5, 9);
      rep(10, (i) =>
        q.bl(0.24, [R, J, RO][i % 3], a + Math.cos(i * 0.628) * 2, yr + 0.32, Z0 + 63.5 + Math.sin(i * 0.628) * 2, 5),
      );
      /* la route de campagne qui file dans les collines */ ruban(
        q,
        (t) => [a + doux(0, 1, t) * (a > C0 + 1 ? 14 : -10) * Math.sin(t * 2.6), Z0 + 67.5 + t * 30],
        26,
        2.4,
        "#c9b083",
        0.1,
      );
    }
    if (p2 && ax.every((a) => Math.abs(p2 - a) > 4)) {
      ruban(q, (t) => [p2, Z0 - 0.1 + t * 13.5], 6, 4.6, "#6f7076", 0.03);
      /* hors de la ville, une route rejoint la première rue */ const b =
        p2 > x1 - 2 ? x1 - 3 : p2 < x0 + 2 ? x0 + 3 : 0;
      if (b) {
        const s = Math.sign(b - p2),
          L = Math.abs(b - p2);
        ruban(
          q,
          (t) => {
            const u = t * (L + 3.4);
            return u < 4
              ? [
                  p2 + s * 4 * (1 - Math.cos(((u / 4) * Math.PI) / 2)),
                  Z0 + RUE - 4 + 4 * Math.sin(((u / 4) * Math.PI) / 2) - 1.2 * (1 - u / 4),
                ]
              : [p2 + s * u, Z0 + RUE];
          },
          Math.ceil(L / 1.6) + 6,
          4.2,
          "#6f7076",
          0.05,
        );
      }
    }
    /* les rues, qui ondulent */
    ruban(q, (t) => [x0 + 2 + t * (w - 4), Z0 + RUE], 60, 3.6, terre(v) ? "#c9ab78" : "#74757b", 0.05);
    RUES.forEach((z, i) => {
      ruban(
        q,
        (t) => {
          const X = x0 + 1 + t * (w - 2);
          return [X, Z0 + z + onde(X, z)];
        },
        70,
        urb ? 3.3 : 2.6,
        urb ? "#d6d0c1" : "#bfae88",
        0.06,
      );
      ruban(
        q,
        (t) => {
          const X = x0 + 1 + t * (w - 2);
          return [X, Z0 + z + onde(X, z)];
        },
        70,
        2.1,
        terre(v) || !urb ? "#c9ab78" : "#7d7e84",
        0.09,
      );
    });
    /* au sud : les bois, les hameaux, les éoliennes */
    const F = (X, zr) => cote(v, X, zr, p2);
    rep(420, (i) => {
      const X = x0 - 15 + hach(i, 91) * (w + 30),
        zr = 6 + hach(i, 92) * (SUD - 12);
      if (
        F(X, zr) < 4 ||
        (p2 && ((Math.abs(X - p2) < 5 && zr < 19) || (Math.abs(zr - RUE) < 4 && (X - x1) * (X - p2) < 0)))
      )
        return;
      const dans = X > x0 - 1 && X < x1 + 1 && zr < 60;
      if (
        dans ||
        ax.some((a) => (Math.abs(X - a) < 7 && zr < 70) || (Math.abs(X - a) < 15 && zr < 98 && hach(i, 95) < 0.75))
      )
        return;
      const bois = Math.sin(X * 0.12) * Math.sin(zr * 0.17) + hach(i, 93) * 0.9;
      if (bois < 0.42 && zr > 58) return;
      q.arbre(X, Z0 + zr, 1 + hach(i, 94) * 0.7, hach(i, 96) < 0.45 ? 1 : 0, relief(X, zr) * doux(1, 14, F(X, zr)));
    });
    for (const [X, zr] of v.duo
      ? [
          [C0 + 28, 70],
          [C0 - 20, 72],
          [C0 + 78, 74],
        ]
      : [
          [C0 + 24, 70],
          [C0 - 22, 74],
          [C0 + 52, 76],
          [C0 - 44, 72],
        ])
      rep(4, (i) => {
        const a = i * 1.7,
          x2 = X + Math.cos(a) * 3.4,
          z2 = zr + Math.sin(a) * 2.8;
        const h = new Ilot(l, x2, relief(x2, z2), Z0 + z2, a);
        h.bo(3, 1.6, 3.4, "#d8d2c2", 0, -1.7, 0);
        maison(h, 0, 0, 2.2, 1.5, 2.6, MV[i], toit(TV[i]), 0);
      });
    EO.length = 0;
    for (const X of v.duo ? [C0 + 16, C0 + 30, C0 + 44] : [C0 - 2, C0 + 12, C0 + 26]) {
      const zr = 92 + hach(X, 1) * 6,
        y = relief(X, zr) * doux(1, 14, F(X, zr));
      q.cy(0.34, 8.6, "#f6f4ee", X, y - 0.4, Z0 + zr, 0.16, 8).bo(0.5, 0.4, 1, "#f6f4ee", X, y + 8, Z0 + zr);
      const g = groupe(X, y, Z0 + zr, gSol);
      EO.push(eolienne(g));
    }
    clos(l, gSol, "sol", v);
    mLux = new T.InstancedMesh(
      new T.SphereGeometry(0.15, 8, 6),
      new T.MeshBasicMaterial({ color: "#ffffff" }),
      FEUX.length,
    );
    mLux.frustumCulled = false;
    gSol.add(mLux);
    ROUE = null;
    if (v.ter != "campagne") {
      const g = groupe(jetee(v, p2), -0.05, Z0 - 8, gSol);
      ROUE = roue(g);
    }
  }
  /* rails, arrêts, viaduc et stations */
  function rues(v) {
    const q = new Lot(),
      ar = (X, c, s) =>
        q
          .bo(3, 0.16, 0.9, "#e3e1da", X, -0.1, Z0 + RUE + s * 2.1)
          .bo(2.6, 0.1, 0.9, c, X, 1.7, Z0 + RUE + s * 2.1)
          .cy(0.05, 1.8, FE, X - 1.1, -0.1, Z0 + RUE + s * 2.1, 0.05, 5)
          .cy(0.05, 1.8, FE, X + 1.1, -0.1, Z0 + RUE + s * 2.1, 0.05, 5);
    v.lv.forEach((l, s) => {
      const [a, b] = bout(v.duo, s),
        m = (a + b) / 2,
        w = b - a,
        ax = C0 + s * DU;
      if (l < 1)
        q.cy(0.05, 1.6, FE, ax + 4.6, -0.1, Z0 + RUE - 2, 0.05, 5).bo(0.6, 0.5, 0.06, CI, ax + 4.6, 1.4, Z0 + RUE - 2);
      else
        for (const d of [-19, 6.5, 22]) {
          const X = ax + d;
          if (X > a + 1 && X < b - 1) for (const k of [-1, 1]) ar(X, l > 1 ? V2 : J, k);
        }
      if (l > 1) {
        /* le tramway : du terminus ouest jusqu'au pont. Une voie par sens, qui se rejoignent au terminus */ const [
            os,
            on,
          ] = v.pr === s ? [0.95, 2.6] : [-2.52, -0.76],
          zr = Z0 + RUE,
          cx = ax - 4.65,
          cz = zr - 2.86,
          W = cx - a - 5.5;
        q.bo(cx - a + 1.2, 0.03, 2.7, "#7fae5c", (a + cx) / 2, -0.05, zr);
        for (const d of [-0.66, 0.66]) {
          voie(q, (t) => [a + 5.5 + t * W, zr + d], W, 1, -0.03);
          voie(q, (t) => [a + 5.5 - 2.2 * t, zr + d * (1 - t)], 2.3, 1, -0.032);
        }
        voie(q, (t) => [a + 3.3 - t * 2.6, zr], 2.6, 1, -0.034);
        for (const [o, rz] of [
          [os, 2.2],
          [on, 3.52],
        ]) {
          const rx = ax + o - cx;
          voie(q, (t) => [ax + o, Z0 - 0.3 + t * (cz - Z0 + 0.3)], cz - Z0, 1, -0.035);
          voie(q, (t) => [cx + rx * Math.cos(t * 1.571), cz + rz * Math.sin(t * 1.571)], (rx + rz) * 0.78, 11, -0.026);
        }
        rep(Math.floor((cx - a) / 9), (i) => {
          const X = a + 4 + i * 9;
          q.cy(0.06, 3, FE, X, -0.1, zr, 0.05, 6).bo(0.06, 0.06, 2.4, FE, X, 2.8, zr);
        });
      }
      if (v.pr !== s || l < 2) {
        /* la file des ambulances continue en ville et tourne vers l'est, sans couper l'avenue */ const c =
          v.b1 === s ? "#77787c" : "#5b7fa8";
        ruban(q, (t) => [ax + 1.7, Z0 - 0.2 + t * 6.6], 6, 2.7, c, 0.105);
        ruban(
          q,
          (t) => [ax + 5.2 - 3.5 * Math.cos(t * 1.571), Z0 + 6.4 + (RUE - 6.4) * Math.sin(t * 1.571)],
          10,
          2.7,
          c,
          0.11,
        );
        if (c == "#5b7fa8")
          for (const z of [2, 5.4])
            q.bo(0.26, 0.02, 1, BL, ax + 2.35, -0.02, Z0 + z).bo(0.8, 0.02, 0.3, BL, ax + 2.35, -0.02, Z0 + z);
      }
      if (l > 2) {
        const Y = 4.1;
        q.bo(w, 0.35, 2.7, "#d2d1cc", m, Y, Z0 + RUE)
          .bo(w, 0.35, 0.12, "#5b7fa8", m, Y + 0.35, Z0 + RUE - 1.3)
          .bo(w, 0.35, 0.12, "#5b7fa8", m, Y + 0.35, Z0 + RUE + 1.3);
        for (const d of [-0.62, 0.62]) voie(q, (t) => [a + t * w, Z0 + RUE + d], w, 1, Y + 0.35);
        rep(Math.floor(w / 7), (i) => {
          const X = a + 3 + i * 7;
          if (Math.abs(X - ax) < 4) return;
          q.bo(0.7, Y + 0.1, 1.2, "#c9c7bf", X, -0.1, Z0 + RUE);
        });
        const X = ax + 7.6;
        q.bo(8, 0.2, 4.4, "#e3e1da", X, Y + 0.1, Z0 + RUE).bo(8, 0.18, 4.8, R, X, Y + 2.5, Z0 + RUE);
        for (const c of [-3.6, 0, 3.6])
          for (const e of [-1.9, 1.9]) q.bo(0.14, 2.3, 0.14, BL, X + c, Y + 0.3, Z0 + RUE + e);
        /* l'escalier, et le signe jaune de la station */ q.geo(
          new T.BoxGeometry(1.2, 0.18, 5.6),
          "#c9c7bf",
          ax + 5.2,
          Y / 2 + 0.1,
          Z0 + RUE - 4.6,
          0,
          0.82,
        )
          .bo(0.16, 3.2, 0.16, FE, ax + 4.4, -0.1, Z0 + 5.6)
          .cy(0.8, 0.16, J, ax + 4.4, 3, Z0 + 5.6, 0.8, 20)
          .bo(0.9, 0.18, 0.3, "#17264f", ax + 4.4, 3.02, Z0 + 5.6);
      }
      const tr = v.tr[s];
      if (tr) {
        /* les travaux de la ligne à venir */ const n = Math.floor((w - 10) / 5);
        rep(n, (i) => {
          const X = a + 4 + i * 5;
          if (Math.abs(X - ax) < 5) return;
          q.bo(3.4, 0.05, 0.9, "#8a6a45", X, -0.045, Z0 + RUE - 1);
          for (const e of [-1.6, 1.6]) q.bo(0.12, 0.7, 0.12, OR, X + e, -0.1, Z0 + RUE - 1.7);
          q.bo(3.3, 0.22, 0.08, i % 2 ? OR : BL, X, 0.35, Z0 + RUE - 1.7);
        });
        q.bo(1.5, 0.9, 2.2, J, ax + 8, 0.2, Z0 + RUE - 2.6)
          .bo(0.3, 0.3, 2.4, J, ax + 8, 1.1, Z0 + RUE - 3.8, 0)
          .bo(1, 0.8, 0.9, "#33506e", ax + 8, 1.1, Z0 + RUE - 2.2);
      }
    });
    q.fin(gRue, 1, mVille);
  }
  function roulant(v) {
    for (const o of VEH) {
      vide(o.g);
      G.remove(o.g);
    }
    VEH.length = 0;
    v.lv.forEach((l, s) => {
      const [a, b] = bout(v.duo, s),
        aj = (f, n, y, vit, d, a0) =>
          rep(n, (i) => {
            const g = groupe(0, y, 0, G);
            f(g);
            VEH.push({ g, a: a0 || a + 3, b: b - 3, y, vit, d, p: (i / n) * 2 + s * 0.31 });
          });
      if (l == 1) aj(autobus, 3, -0.08, 2.6, 0.7);
      if (l > 1) aj(autobus, 2, -0.08, 2.6, 0.7, C0 + s * DU + 7);
      if (l > 2) aj((g) => tramway(g, 4, R), 2, 4.45, 5.4, 0.62);
    });
    /* les voitures des rues, chacune sur sa file */ for (const o of AUT) {
      vide(o.g);
      G.remove(o.g);
    }
    AUT.length = 0;
    const [x0, x1] = bords(v),
      n = v.ter == "campagne" ? 6 : 15;
    rep(n, (i) => {
      const g = groupe(0, 0, 0, G);
      voiture(g, [R, "#f3efe4", B, J, CI, "#3a3f49", OR, V2][i % 8]);
      AUT.push({
        g,
        k: i % 3,
        z: RUES[i % 3],
        a: x0 + 3,
        b: x1 - 3,
        s: ((((i / 3) | 0) + hach(i, 21) * 0.6) / Math.ceil(n / 3)) * 2 * (x1 - x0 - 6),
        vit: 2 + hach(i, 22) * 1.1,
      });
    });
  }
  function dessineQ(k, q, v, p2) {
    const L = parcelles(v.duo)[k],
      n = depart(k, L.A.length, v.n) + v.c[k],
      h = etats(L, n),
      l = lot(),
      neuf = v.neuf.includes(k) ? L.S[n - 1]?.i : -1,
      pose = (p) => {
        const zr = p.z - Z0,
          dz = onde(p.x, zr);
        return new Ilot(l, p.x, relief(p.x, zr + dz) + 0.02, p.z + dz, p.r ? pente(p.x, zr) : 0);
      };
    /* une parcelle que le second pont traverse devient une petite place */ const prise = (p) =>
        p2 && p.r < 1 && Math.abs(p.x - p2) < 6.4,
      place = (q, p) => {
        const s = Math.sign(p.x - p2) || 1;
        for (const e of [-1, 1]) {
          const x = p2 - p.x + e * 4.1;
          if (Math.abs(x) < 3.6) {
            q.bo(2.6, 0.2, 8, "#d9d2c1", x, -0.22, 0);
            rep(3, (i) => q.arbre(x + s * 0.2, -2.6 + i * 2.6, 0.9));
          }
        }
      };
    const iM = k == "vieille" ? iMairie(L, p2) : -1;
    L.A.forEach((p, i) => {
      const q = pose(p);
      if (prise(p)) return place(q, p);
      if (v.duo && k == "halles" && p == laClinique(v.duo)) return;
      if (i == iM) return mairie(q, v.ma || "#23479a");
      if (
        v.ec &&
        ((k == "hauts" && i == 2) || (k == "vieille" && i == 1 && v.ec > 1) || (k == "hauts" && i == 6 && v.ec > 2))
      )
        return (k == "hauts" && i == 2 ? jeux : ecole)(q, hach(p.c, p.r, 6));
      if (i == neuf) chantier(q);
      else if (h[i]) {
        const w = v.vide && hach(p.c, p.r, 71) < v.vide;
        q.terne = w;
        NIV[k][h[i] - 1](q, hach(p.c, p.r, 6));
        q.terne = 0;
        if (w) aVendre(q);
      } else champ(q, p, v.ter);
    });
    {
      const q = pose(L.M);
      prise(L.M) ? place(q, L.M) : MONU[k](q, v);
    }
    clos(l, q, k, v);
  }
  return {
    G,
    /* un bus passe-t-il dans la rue du quai, devant l'avenue ? */ passe: (x) =>
      VEH.some(
        (o) => o.y < 1 && Math.abs(o.g.position.x - x) < 7.5,
      ) /* un quartier au plus est redessiné par image, sauf la première fois */,
    maj(v, p2) {
      let ch = 0;
      NEIGE = v.m == 0 || v.m == 11 ? 1 : 0;
      const s = [v.duo, v.ter, v.lv.some((l) => l), NEIGE].join();
      if (cl.s != s + p2) {
        cl.s = s + p2;
        vide(gSol);
        sol(v, p2);
        cl.t = null;
        ch = 1;
      }
      const r = [s, v.lv, v.tr, v.pr, v.b1].join("|");
      if (cl.r != r) {
        cl.r = r;
        vide(gRue);
        rues(v);
        roulant(v);
        ch = 1;
      }
      if (cl.t != v.m) {
        cl.t = v.m;
        teinte(v);
        ch = 1;
      }
      for (const k in v.c) {
        const c = [
          v.duo,
          v.ter,
          v.vide,
          v.c[k],
          v.neuf.includes(k),
          p2 || 0,
          NEIGE,
          v.tv > 0,
          k == "hauts" ? v.ec : k == "vieille" && [v.ec > 1, v.ma],
        ].join();
        if (cl[k] == c) continue;
        cl[k] = c;
        vide((gQ[k] ??= groupe(0, 0, 0, G)));
        dessineQ(k, gQ[k], v, p2);
        ch = 1;
        if (!rien) break;
      }
      rien = 0;
      if (ch) ombres();
    },
    anime(t, marche, piet) {
      if (marche !== false) this.t = (this.t || 0) + t;
      const T0 = this.t || 0;
      for (const o of VEH) {
        const w = o.b - o.a,
          u = ((T0 * o.vit) / w + o.p) % 2,
          al = u < 1,
          f = al ? u : 2 - u,
          x = o.a + w * f,
          c = (Math.min(f, 1 - f) * w) / 2.2,
          d = (al ? 1 : -1) * o.d * lim(c);
        o.g.position.set(x, o.y, Z0 + RUE + d);
        o.g.rotation.y = Math.PI / 2 + (((al ? -1 : 1) * (1 - lim(c)) * Math.PI) / 2) * (f > 0.5 ? 1 : -1);
      }
      /* chaque voiture garde sa file, sa distance, et s'arrête au feu de l'avenue */ const dt =
        marche !== false ? t : 0;
      tic(dt);
      for (const o of AUT) {
        /* une rue piétonne n'a plus de voitures */ o.g.visible = !(
          o.k == 1 && piet?.some((a) => a > o.a - 2 && a < o.b + 2)
        );
        if (!o.g.visible) continue;
        const w = o.b - o.a,
          L = 2 * w;
        let d = dt * o.vit;
        for (const q of AUT)
          if (q != o && q.k == o.k) {
            const e = (((q.s - o.s) % L) + L) % L;
            if (e > 0 && e < d + 2.7) d = Math.max(0, Math.min(d, e - 2.7));
          }
        if (!rue(o.k + 1))
          for (const a of AX) {
            const l = o.s < w ? a - 4.3 - o.a : L - (a + 4.3 - o.a),
              e = l - o.s;
            if (e >= -0.01 && e < d) d = Math.max(0, e);
          }
        o.s = (o.s + d) % L;
        const al = o.s < w,
          f = al ? o.s / w : 2 - o.s / w,
          x = o.a + w * f,
          c = lim((Math.min(f, 1 - f) * w) / 1.6),
          zr = o.z + onde(x, o.z) + (al ? 1 : -1) * 0.52 * c;
        o.g.position.set(x, relief(x, zr) - 0.03, Z0 + zr);
        const k = ((1 - c) * Math.PI) / 2;
        o.g.rotation.y =
          pente(x, o.z) + (al ? Math.PI / 2 + (f > 0.5 ? k : -k) : f > 0.5 ? 1.5 * Math.PI - k : k - Math.PI / 2);
      }
      if (mLux) {
        FEUX.forEach((f, i) => {
          const v = avenue(CARR.indexOf(f[4]));
          KF.set(v ? "#3fbf6a" : "#e5382c");
          mLux.setColorAt(i, KF);
          MF.makeTranslation(f[0], f[1] + (v ? 1.98 : 2.4), f[2] + (f[5] > 0 ? -0.17 : 0.17));
          mLux.setMatrixAt(i, MF);
        });
        mLux.instanceMatrix.needsUpdate = mLux.instanceColor.needsUpdate = true;
      }
      if (ROUE) {
        ROUE.g.rotation.z = T0 * 0.09;
        ROUE.nac.forEach((c, i) => {
          const a = (i * 6.283) / 12;
          c.position.set(Math.cos(a) * 3.9, Math.sin(a) * 3.9, 0);
          c.rotation.z = -ROUE.g.rotation.z;
        });
      }
      EO.forEach((g, i) => (g.rotation.z = T0 * (0.9 + i * 0.13)));
    },
  };
}

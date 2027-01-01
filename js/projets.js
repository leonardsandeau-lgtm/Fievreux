/* Les constructions nées de la politique : partenariats votés, puis bâtis sur trois cases sur trois.
   Ce fichier dessine ; les règles sont dans rapport.js. La taille de la ville au moment du choix (g, de 0 à 3) décide de l'architecture.
   Repère : le centre en 0, l'entrée vers +z, la rue vers +x. Un étage mesure 1 */
import * as T from "./trois.js";
import { rep, R, B, J, V, V2, BL, FE, OR, CI, MA, RO, PEAU, CHE, MOIS, Lot } from "./formes.js";
import { pignon, sheds } from "./decor.js";
import { COURONNES, NIVC } from "./couronnes.js";
import { DOMAINES, NIVD, HTD } from "./domaines.js";
import { FAUBOURGS, NIVF, HTF, signesQ } from "./faubourgs.js";
import { Ilot, corps, frustum } from "./cite.js";
import { matiere, mBrique, mPanneau, plaque } from "./detail.js";
const hach = (x, z, s = 1) => {
  const v = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
const G = "#8d8b85",
  BOIS = "#c98d63",
  BOIS2 = "#a8703f",
  VT = "#7fb0cf",
  VTF = "#4d7ba3",
  CLA = "#f5dc9a",
  ZINC = "#8c979f",
  ALU = "#dfe3e6",
  TUI = "#b5532f";
const mToit = matiere(new T.MeshLambertMaterial({ vertexColors: true }), "toit");
/* le bâtiment, avec ses lots de briques, de panneaux et de tuiles, la saison, et ce qui bouge */
class Chantier extends Ilot {
  constructor(m, id) {
    const l = () => ({ a: [], b: [] });
    super(l(), 0, 0, 0);
    this.id = id;
    this.S = MOIS[m];
    this.nei = m == 0 || m == 11;
    this.mob = [];
    this.pl = [];
    this.bq = new Ilot(l(), 0, 0, 0);
    this.pn = new Ilot(l(), 0, 0, 0);
    this.tu = new Ilot(l(), 0, 0, 0);
  }
  /* la neige couvre ce qui est plat, elle éclaircit les pentes */
  tt(c) {
    return this.nei ? "#" + new T.Color(c).lerp(new T.Color("#f4f7fb"), 0.72).getHexString() : c;
  }
  herbe(w, h, d, x, y, z) {
    return this.bo(w, h, d, this.nei ? "#eef3f8" : this.S.so, x, y, z);
  }
  arbre(x, z, s = 1, k = 0, y = 0) {
    const F = this.S.ar[1],
      c = (i) => (this.nei ? "#f1f5f8" : F[(i + ((x * 7 + z * 5) | 0) + 20) % F.length]);
    if (k == 1) {
      this.cy(0.07 * s, 0.5 * s, MA, x, y, z, 0.06 * s, 5);
      rep(3, (i) =>
        this.cy(
          (0.55 - i * 0.13) * s,
          0.75 * s,
          this.nei ? "#dfe9ea" : i % 2 ? "#2f7a58" : "#276b4c",
          x,
          y + (0.35 + i * 0.45) * s,
          z,
          0.03,
          7,
        ),
      );
      return this;
    }
    this.cy(0.09 * s, 0.95 * s, "#7a5636", x, y, z, 0.06 * s, 6);
    if (this.S.nu)
      rep(5, (i) =>
        this.geo(
          new T.BoxGeometry(0.05 * s, 0.7 * s, 0.05 * s),
          "#7a5636",
          x + Math.cos(i * 1.26) * 0.2 * s,
          y + 1.15 * s,
          z + Math.sin(i * 1.26) * 0.2 * s,
          -i * 1.26,
          0,
          -0.6,
        ),
      );
    else
      this.bl(0.5 * s, c(0), x, y + 1.25 * s, z, 9)
        .bl(0.36 * s, c(1), x + 0.32 * s, y + 1.05 * s, z + 0.12 * s, 8)
        .bl(0.34 * s, c(2), x - 0.24 * s, y + 1.5 * s, z - 0.14 * s, 8);
    return this;
  }
  buis(x, z, l, d = 0.24, y = 0.05) {
    this.bo(l, 0.3, d, this.nei ? "#dfe9ea" : "#3f8a5a", x, y, z);
    return this;
  }
  fleurs(x, z, l, d = 0.22, y = 0.05) {
    this.bo(l, 0.14, d, "#8a5a34", x, y, z);
    if (!this.nei && !this.S.nu)
      rep(Math.max(2, Math.round(l / 0.13)), (i) =>
        this.bl(
          0.055,
          i % 3 == 0 ? "#4f9f5c" : [R, J, "#f2a7c0", BL, "#8f5fb5"][(i + this.id) % 5],
          x - l / 2 + 0.08 + i * 0.13,
          y + 0.18,
          z + ((i % 2) - 0.5) * 0.08,
          5,
        ),
      );
    return this;
  }
  banc(x, z, ry = 0) {
    const c = Math.cos(ry),
      s = Math.sin(ry);
    this.bo(0.95, 0.05, 0.3, BOIS2, x, 0.3, z, ry).bo(0.95, 0.22, 0.05, BOIS2, x - s * 0.15, 0.42, z - c * 0.15, ry);
    for (const a of [-0.36, 0.36]) this.bo(0.06, 0.27, 0.26, G, x + a * c, 0.05, z - a * s, ry);
    return this;
  }
  lampe(x, z) {
    return this.cy(0.035, 1.75, FE, x, 0.05, z, 0.03, 6)
      .bo(0.26, 0.06, 0.14, FE, x - 0.08, 1.78, z)
      .bl(0.075, "#fff1c4", x - 0.14, 1.74, z, 7, 1);
  }
  nom(t, c, x, y, z, l, ry = 0) {
    this.pl.push([t, c, x, y, z, l, ry]);
    return this;
  }
  /* une rangée de stationnement à vélos */
  velos(x, z, n = 4) {
    rep(n, (i) => {
      const X = x + i * 0.24;
      this.to(0.13, 0.022, FE, X, 0.2, z - 0.17, 1.571)
        .to(0.13, 0.022, FE, X, 0.2, z + 0.17, 1.571)
        .bo(0.03, 0.05, 0.36, [R, B, J, V2, CI][(i + this.id) % 5], X, 0.3, z)
        .bo(0.03, 0.16, 0.03, FE, X, 0.32, z - 0.12)
        .bo(0.16, 0.03, 0.03, FE, X, 0.45, z + 0.14);
    });
    return this;
  }
  /* une porte vitrée à deux battants, son cadre, son paillasson */
  porte(x, z, l = 1, h = 1.02, c = FE) {
    this.bo(l + 0.14, h + 0.07, 0.07, c, x, 0.05, z)
      .bo(l, h, 0.09, "#a9d3e6", x, 0.05, z, 0, 0)
      .bo(0.05, h, 0.11, c, x, 0.05, z)
      .bo(0.03, 0.22, 0.14, ALU, x - 0.09, 0.42, z)
      .bo(0.03, 0.22, 0.14, ALU, x + 0.09, 0.42, z)
      .bo(l, 0.02, 0.3, "#55554f", x, 0.055, z + 0.26);
    return this;
  }
  climat(x, y, z, s = 1) {
    return this.bo(1 * s, 0.42 * s, 0.7 * s, "#d9dcd9", x, y, z)
      .cy(0.24 * s, 0.05, "#55554f", x - 0.22 * s, y + 0.42 * s, z, 0.24 * s, 12)
      .cy(0.24 * s, 0.05, "#55554f", x + 0.24 * s, y + 0.42 * s, z, 0.24 * s, 12)
      .bo(0.03, 0.26 * s, 0.5 * s, "#9aa09d", x + 0.51 * s, y + 0.08 * s, z);
  }
  solaire(x, y, z, l, n = 3) {
    rep(n, (i) =>
      this.geo(
        new T.BoxGeometry(l, 0.04, 0.42),
        this.nei ? "#dfe7ee" : "#1f3f74",
        x,
        y + 0.2,
        z + (i - (n - 1) / 2) * 0.55,
        0,
        0.42,
      ).bo(l, 0.15, 0.04, "#9c9b95", x, y, z + (i - (n - 1) / 2) * 0.55 - 0.16),
    );
    return this;
  }
  /* un acrotère : le bord relevé d'un toit plat, et sa couverture */
  toitP(x, y, z, l, p, c = ALU) {
    this.bo(l + 0.1, 0.1, p + 0.1, c, x, y, z).bo(
      l - 0.16,
      0.03,
      p - 0.16,
      this.nei ? "#f4f7fb" : "#b9b7af",
      x,
      y + 0.1,
      z,
    );
    for (const s of [-1, 1])
      this.bo(l + 0.1, 0.16, 0.08, c, x, y + 0.06, z + s * (p / 2 + 0.01)).bo(
        0.08,
        0.16,
        p + 0.1,
        c,
        x + s * (l / 2 + 0.01),
        y + 0.06,
        z,
      );
    return y + 0.13;
  }
  /* un pignon et sa couverture de tuiles. a : la pente court vers x (0) ou vers z (1) */
  toitT(x, y, z, l, p, h, mur, c = TUI, a = 0) {
    const L = a ? p : l,
      Q = a ? l : p,
      r = a ? 1.571 : 0;
    this.geo(pignon(L, h, Q), mur, x, y, z, r);
    const lo = Math.hypot(L / 2, h) + 0.2,
      an = Math.atan2(h, L / 2);
    for (const s of [-1, 1]) {
      const d = s * (L / 4 + 0.05),
        X = a ? 0 : d,
        Z = a ? d : 0;
      this.tu.geo(
        new T.BoxGeometry(a ? Q + 0.3 : lo, 0.09, a ? lo : Q + 0.3),
        this.tt(c),
        x + X,
        y + h / 2 + 0.02,
        z + Z,
        0,
        a ? s * an : 0,
        a ? 0 : -s * an,
      );
    }
    return this;
  }
  /* quelqu'un. o : blouse, canne, sac ; l : le lot où le dessiner */
  perso(l, x, z, ry, h, o = {}) {
    const c = Math.cos(ry),
      s = Math.sin(ry),
      p = (a, b) => [x + a * c + b * s, z - a * s + b * c],
      n = hach(h, this.id, 3),
      bo = (w, H, d, k, a, y, b) => {
        const [X, Z] = p(a, b);
        l.bo(w, H, d, k, X, y, Z, ry);
      },
      hab = o.b || [R, B, J, V2, RO, CI, OR, BL][((h * 7) % 8) | 0],
      peau = PEAU[((h * 5) % 4) | 0],
      e = o.e || 1;
    if (o.assis) {
      bo(0.2, 0.1, 0.28, "#33506e", 0, 0.33, 0.1);
      bo(0.17, 0.28, 0.06, "#33506e", 0, 0.06, 0.22);
    } else
      for (const a of [-0.055, 0.055])
        bo(0.085, 0.3 * e, 0.1, o.b == BL ? "#dfe6ea" : ["#33506e", "#44443f", "#6b4a32"][h % 3], a, 0.05, 0);
    const Y = o.assis ? 0.38 : 0.34 * e;
    bo(0.24, 0.32 * e, 0.15, hab, 0, Y, 0);
    for (const a of [-0.15, 0.15]) bo(0.06, 0.27 * e, 0.08, hab, a, Y + 0.03, 0);
    {
      const [X, Z] = p(0, 0);
      l.bl(0.1, peau, X, Y + 0.42 * e, Z, 8);
      l.bl(
        0.108,
        o.vx ? "#d2d1cc" : ["#1e1512", "#3a2418", "#6b3f22", "#b5651d"][(n * 4) | 0],
        ...(([a, b]) => [a, Y + 0.455 * e, b])(p(0, -0.025)),
        8,
      );
    }
    if (o.canne) bo(0.025, 0.42, 0.025, MA, 0.21, 0.04, 0.1);
    if (o.sac) bo(0.18, 0.22, 0.1, [OR, V, B][h % 3], 0, Y + 0.06, -0.12);
    if (o.st) bo(0.14, 0.03, 0.02, "#33506e", 0, Y + 0.24, 0.085);
    return this;
  }
  /* ceux qui restent dehors : de jour, et pas en hiver */
  dehors(f) {
    if (this.nei || this.S.nu) return this;
    const l = new Lot();
    f(l);
    this.mob.push({ l, j: 1, f: (g) => {} });
    return this;
  }
  /* un passant qui va et vient sur un chemin. Le premier de chaque lieu vient aussi la nuit */
  marche(L, h, v = 0.42, o) {
    const l = new Lot(),
      d = [0],
      j = this.nm ? 1 : 0;
    this.nm = 1;
    this.perso(l, 0, 0, 0, h, o);
    for (let i = 1; i < L.length; i++) d.push(d[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
    const D = d.at(-1),
      pa = 1.6 + hach(h, 2) * 3,
      cy = 2 * (D / v + pa);
    this.mob.push({
      l,
      j,
      f: (g, t) => {
        let u = (t + h * 7.3) % cy,
          r = 0;
        if (u > cy / 2) {
          u -= cy / 2;
          r = 1;
        }
        let s = Math.min(D, u * v);
        const st = u * v >= D;
        if (r) s = D - s;
        let i = 1;
        while (i < d.length - 1 && s > d[i]) i++;
        const k = (s - d[i - 1]) / (d[i] - d[i - 1] || 1),
          a = L[i - 1],
          b = L[i],
          q = r ? -1 : 1;
        g.position.set(
          a[0] + (b[0] - a[0]) * k,
          st ? 0 : Math.abs(Math.sin(t * 7 + h)) * 0.03,
          a[1] + (b[1] - a[1]) * k,
        );
        g.rotation.y = Math.atan2((b[0] - a[0]) * q, (b[1] - a[1]) * q);
      },
    });
    return this;
  }
  /* une auto qui dépose quelqu'un, attend, repart. Elle roule le long de z */
  depose(x, z0, z1, c, o = {}) {
    const l = new Lot();
    l.bo(0.72, 0.3, 1.5, c, 0, 0.12, 0)
      .geo(frustum(0.66, 0.32, 0.95, 0.07, 0.16), "#33506e", 0, 0.58, -0.08)
      .bo(0.5, 0.03, 0.55, c, 0, 0.74, -0.08)
      .bo(0.74, 0.05, 1.52, FE, 0, 0.12, 0);
    for (const a of [-0.34, 0.34])
      for (const b of [-0.47, 0.47]) l.geo(new T.CylinderGeometry(0.15, 0.15, 0.1, 10), FE, a, 0.16, b, 0, 0, 1.571);
    for (const a of [-0.24, 0.24])
      l.bo(0.13, 0.07, 0.03, "#fff1c4", a, 0.28, 0.755, 0, 1).bo(0.13, 0.07, 0.03, R, a, 0.28, -0.755);
    if (o.vsl)
      l.bo(0.08, 0.26, 0.03, B, 0.37, 0.18, 0)
        .bo(0.03, 0.09, 0.3, B, 0.37, 0.24, 0)
        .bo(0.3, 0.1, 0.12, "#3d8bff", 0, 0.76, -0.05);
    const T0 = 24;
    this.mob.push({
      l,
      j: 2,
      f: (g, t) => {
        const u = (t + this.id * 5) % T0,
          e = (k) => k * k * (3 - 2 * k);
        let k = u < 4 ? e(u / 4) * 0.5 : u < 13 ? 0.5 : u < 17 ? 0.5 + e((u - 13) / 4) * 0.5 : 1;
        g.visible = u < 17;
        g.position.set(x, 0, z0 + (z1 - z0) * k);
        g.rotation.y = z1 > z0 ? 0 : Math.PI;
        const s = Math.min(1, u * 2.5, (17 - u) * 2.5);
        g.scale.setScalar(Math.max(0.01, s));
      },
    });
    return this;
  }
  drapeau(x, z, h, c, y = 0) {
    this.cy(0.04, h, ALU, x, y + 0.05, z, 0.03, 6).bl(0.06, J, x, y + h + 0.08, z, 6);
    rep(2, (i) => {
      const l = new Lot();
      l.bo(0.4, 0.44, 0.03, c[i % c.length], 0.2, 0, 0);
      const X = x + 0.03 + i * 0.38;
      this.mob.push({
        l,
        f: (g, t) => {
          const a = Math.sin(t * 2.6 + this.id) * 0.28,
            b = Math.sin(t * 2.6 + this.id - 1.1) * 0.34;
          if (i) g.position.set(x + 0.03 + Math.cos(a) * 0.4, y + h - 0.48, z - Math.sin(a) * 0.4);
          else g.position.set(X, y + h - 0.48, z);
          g.rotation.y = i ? b : a;
        },
      });
    });
    return this;
  }
}
/* le sol : une dalle claire, sa bordure, les bandes d'herbe */
const sol = (q, c = "#d9d3c5") => {
  q.bo(6.3, 0.05, 6.3, c, 0, 0, 0);
  for (const s of [-1, 1])
    q.bo(6.36, 0.09, 0.09, "#c4bdac", 0, 0, s * 3.15).bo(0.09, 0.09, 6.36, "#c4bdac", s * 3.15, 0, 0);
  rep(6, (i) =>
    q
      .bo(6.1, 0.004, 0.02, "#c3bcab", 0, 0.05, -2.6 + i * 1.04)
      .bo(0.02, 0.004, 6.1, "#c3bcab", -2.6 + i * 1.04, 0.05, 0),
  );
};
/* l'encadrement d'un étage : bandeau et appuis de fenêtre, sur les deux faces vues */
const bandeaux = (q, x, z, l, p, n, c, y = 0.05, h = 1) =>
  rep(n, (e) => q.bo(l + 0.14, 0.07, p + 0.14, c, x, y + (e + 1) * h - 0.05, z));

const DESSIN = {
  /* ---------- la maison de santé : un corps de ferme dans un bourg, un bâtiment de bois et de brique en ville, un angle de rue dans une métropole */
  msp(q, g, c) {
    sol(q, g ? "#d9d3c5" : "#ddd2b8");
    if (g < 1) {
      const mu = "#ead9bb";
      q.bo(4.7, 1.45, 2.1, mu, -0.6, 0.05, -1.75);
      rep(26, (i) =>
        q.bo(
          0.16 + hach(i, 1) * 0.2,
          0.1,
          2.13,
          i % 2 ? "#d9c4a0" : "#f3e6cc",
          -2.8 + hach(i, 2) * 4.4,
          0.14 + hach(i, 3) * 1.2,
          -1.75,
        ),
      );
      q.toitT(-0.6, 1.5, -1.75, 4.7, 2.1, 1.15, mu, TUI, 1);
      rep(3, (i) => {
        const x = -2.35 + i * 1.15;
        q.bo(0.5, 0.62, 0.06, "#f6f3ea", x, 0.62, -0.69)
          .bo(0.4, 0.52, 0.08, i == 1 ? CLA : VTF, x, 0.67, -0.69, 0, i == 1 ? 1 : 0)
          .bo(0.03, 0.52, 0.1, BL, x, 0.67, -0.69);
        for (const s of [-1, 1]) q.bo(0.2, 0.62, 0.06, c, x + s * 0.36, 0.62, -0.67);
        q.fleurs(x, -0.6, 0.5, 0.13, 0.5);
      });
      for (const x of [-1.75, -0.2])
        q.geo(pignon(0.72, 0.42, 0.7), mu, x, 2.05, -1.05)
          .bo(0.4, 0.32, 0.05, VTF, x, 1.88, -0.72)
          .bo(0.6, 0.36, 0.6, mu, x, 1.72, -1.05);
      q.bo(0.36, 0.95, 0.36, "#a9492f", -2.35, 2, -2.1).bo(0.44, 0.08, 0.44, G, -2.35, 2.95, -2.1);
      /* l'extension en bois, vitrée, où l'on entre */ q.bo(2.1, 1.55, 3.1, BOIS, 1.85, 0.05, -1.1);
      rep(13, (i) => q.bo(0.05, 1.55, 3.14, "#b27a50", 0.88 + i * 0.162, 0.05, -1.1));
      rep(16, (i) => q.bo(2.14, 1.55, 0.05, "#b27a50", 1.85, 0.05, -2.6 + i * 0.2));
      q.toitT(1.85, 1.6, -1.1, 2.1, 3.1, 0.85, BOIS, ZINC, 0);
      q.bo(0.3, 0.8, 0.03, CLA, 1.28, 0.2, 0.49, 0, 1)
        .bo(1.5, 1.35, 0.05, VT, 1.85, 0.06, 0.47)
        .bo(1.3, 0.4, 0.05, VT, 1.85, 1.6, 0.47);
      rep(4, (i) => q.bo(0.06, 1.5, 0.09, "#7a5636", 1.1 + i * 0.5, 0.05, 0.48));
      q.porte(1.85, 0.5, 0.86, 1, "#7a5636");
      for (const z of [-0.3, -1.3, -2.1])
        q.bo(0.05, 0.62, 0.55, z == -1.3 ? CLA : VTF, 2.92, 0.6, z, 0, z == -1.3 ? 1 : 0).bo(
          0.07,
          0.05,
          0.66,
          BL,
          2.93,
          0.55,
          z,
        );
      q.nom("Maison de santé", c, 1.85, 1.52, 0.6, 1.9);
      q.bo(2, 0.06, 1, BOIS2, 1.85, 1.32, 0.95);
      for (const s of [-0.9, 0.9]) q.bo(0.08, 1.28, 0.08, "#7a5636", 1.85 + s, 0.05, 1.38);
      /* le jardin de curé, le muret, le tilleul */ q.herbe(3.2, 0.03, 2.9, -1.45, 0.05, 1.45);
      rep(9, (i) =>
        q.bo(0.34, 0.3 + hach(i, 7) * 0.07, 0.24, i % 2 ? "#c9b48f" : "#b9a27c", -2.9 + i * 0.36, 0.05, 2.95),
      );
      q.fleurs(-2.2, 0.3, 1.4).fleurs(-0.75, 0.3, 0.9);
      q.arbre(-2.1, 1.6, 1.35).banc(-1.05, 1.7, 0.3);
      q.velos(-0.45, 2.5, 3);
    } else {
      const n = g > 2 ? 3 : 2,
        mu = g > 1 ? "#efe9dc" : "#f3efe4"; /* le socle de brique, l'étage clair posé dessus en porte-à-faux */
      q.bq.bo(4.3, 1.1, 2.9, "#b8674a", -0.55, 0.05, -1.4);
      rep(4, (i) =>
        q
          .bo(0.62, 0.7, 0.07, i == 2 ? CLA : VTF, -2.2 + i * 0.86, 0.32, 0.06, 0, i == 2 ? 1 : 0)
          .bo(0.72, 0.06, 0.12, ALU, -2.2 + i * 0.86, 0.26, 0.07),
      );
      rep(3, (i) => q.bo(0.07, 0.7, 0.6, VTF, 1.6, 0.32, -2.3 + i * 0.8));
      let y = 1.15;
      y = corps(q, -0.35, -1.35, 4.9, 3, n - 1 + (g > 2 ? 1 : 0), { mur: mu, y, f: 0.6, m: 0.3, pas: 0.82, v: VTF });
      const et = n - 1 + (g > 2 ? 1 : 0);
      rep(17, (i) => q.bo(0.06, et - 0.12, 0.16, i % 4 ? BOIS : c, -2.7 + i * 0.295, 1.27, 0.24));
      rep(9, (i) => q.bo(0.16, et - 0.12, 0.06, i % 4 ? BOIS : c, 2.18, 1.27, -2.7 + i * 0.33));
      y = q.toitP(-0.35, y, -1.35, 4.9, 3, c);
      q.solaire(-1.5, y, -1.4, 1.9, 4);
      if (g > 1) {
        q.herbe(1.7, 0.1, 2.2, 1.05, y, -1.35).arbre(0.7, -1.8, 0.55, 0, y + 0.05);
        q.fleurs(1.2, -0.6, 1, 0.2, y + 0.08).bo(0.8, 0.05, 0.26, BOIS2, 1.3, y + 0.3, -1.5);
      } else q.climat(1.2, y, -1.6, 0.9);
      /* le hall vitré à l'angle */ q.bo(1.15, 1.08, 2.1, VT, 2.1, 0.05, -1);
      rep(4, (i) => q.bo(1.19, 1.1, 0.05, "#33506e", 2.1, 0.05, -2 + i * 0.68));
      for (const y of [0.05, 0.62, 1.1]) q.bo(1.19, 0.05, 2.14, "#33506e", 2.1, y, -1);
      q.bo(1.05, 0.5, 0.9, "#e9d6ad", 2.05, 0.06, -1.2);
      q.bo(0.03, 0.5, 0.5, CLA, 2.69, 0.12, -1.35, 0, 1);
      q.porte(2.1, 0.1, 0.86, 1, "#33506e");
      q.bo(1.5, 0.09, 1.15, c, 2.1, 1.16, 0.55).bo(0.07, 1.12, 0.07, ALU, 2.7, 0.05, 1.02);
      q.nom("Maison de santé", c, -0.9, 1.02, 0.13, 2.1);
      q.herbe(3.3, 0.03, 1.5, -1.4, 0.05, 2.2);
      q.buis(-1.4, 1.42, 3.2);
      q.arbre(-2.4, 2.2, 1.05).arbre(-0.6, 2.35, 0.85);
      q.banc(-1.5, 2.15, 0).velos(0.7, 1.6, 4);
      q.fleurs(1.1, 0.5, 0.9);
    }
    /* le panneau aux deux logos, dont un plus grand */ q.bo(0.09, 1.35, 0.09, G, 2.75, 0.05, 2.65)
      .bo(1.15, 0.72, 0.07, BL, 2.45, 0.85, 2.65)
      .geo(new T.CylinderGeometry(0.24, 0.24, 0.05, 20), c, 2.24, 1.21, 2.69, 0, 1.571)
      .geo(new T.CylinderGeometry(0.13, 0.13, 0.05, 18), "#23479a", 2.76, 1.16, 2.69, 0, 1.571)
      .bo(0.24, 0.05, 0.05, BL, 2.24, 1.19, 2.72);
    q.lampe(0.55, 2.75);
    q.marche(
      [
        [2.6, 3],
        [1.95, 1.8],
        [1.95, 0.8],
      ],
      3,
      0.4,
      { sac: 1 },
    )
      .marche(
        [
          [-2.9, 3.02],
          [0.3, 2.95],
          [1.7, 1.7],
          [1.7, 0.9],
        ],
        5,
        0.3,
        { vx: 1, canne: 1 },
      )
      .marche(
        [
          [1.6, 3.05],
          [2.2, 2.1],
          [2.2, 0.85],
        ],
        8,
        0.38,
        { e: 0.72 },
      );
    q.dehors((l) =>
      g ? q.perso(l, -1.4, 2.2, 0, 6, { assis: 1, vx: 1 }) : q.perso(l, -0.9, 1.75, 0.3, 6, { assis: 1, vx: 1 }),
    );
  },

  /* ---------- la résidence : trente logements. Trois maisons accolées dans un bourg, puis des étages, des loggias et un jardin commun */
  resi(q, g, c) {
    sol(q, "#e2d8c2");
    const MU = [
        ["#f3dfb4", "#f6efe0", "#e8c4a6"],
        ["#f0cf9a", "#f4ecdc", "#dfa98a"],
        ["#f6efe0", "#eec9a2", "#cfe0d2"],
        ["#f4f0e6", "#e5b592", "#d9e4e2"],
      ][g],
      n = [2, 2, 3, 5][g],
      W = [1.95, 1.95, 1.95];
    rep(3, (i) => {
      const x = -2.05 + i * 2,
        e = n + (g && i == 1 ? 1 : 0),
        l = W[i],
        mu = MU[i];
      let y = corps(q, x, -1.75, l, 2.35, e, { mur: mu, y: 0.05, f: 0.56, pas: 0.66, m: 0.26, v: VTF });
      bandeaux(q, x, -1.75, l, 2.35, e, "#fbf6ea");
      /* un balcon par logement, sa rambarde, sa plante, et parfois du linge */ rep(e, (k) => {
        const Y = 0.05 + k,
          Z = -0.36;
        if (k || !g) {
        }
        if (k) {
          q.bo(l - 0.24, 0.07, 0.62, "#efe9da", x, Y - 0.02, Z).bo(l - 0.24, 0.05, 0.04, c, x, Y + 0.42, Z + 0.29);
          rep(9, (j) =>
            q.bo(0.03, 0.4, 0.03, k % 2 ? c : "#6b6a64", x - (l - 0.3) / 2 + (j * (l - 0.3)) / 8, Y + 0.04, Z + 0.29),
          );
          for (const s of [-1, 1]) q.bo(0.04, 0.42, 0.6, c, x + s * (l / 2 - 0.13), Y + 0.03, Z);
        }
        const h = hach(i, k, q.id);
        if (k && h < 0.75)
          q.cy(0.09, 0.16, TUI, x - 0.55, Y + 0.05, Z + 0.1, 0.1, 8).bl(
            0.16,
            q.nei ? "#cfdcd2" : ["#4f9f5c", "#6cc07a", "#3f8a5a"][k % 3],
            x - 0.55,
            Y + 0.32,
            Z + 0.1,
            7,
          );
        if (k && h > 0.4)
          q.cy(0.07, 0.12, BL, x + 0.5, Y + 0.05, Z + 0.14, 0.08, 8).bl(
            0.12,
            [R, J, "#f2a7c0"][(i + k) % 3],
            x + 0.5,
            Y + 0.26,
            Z + 0.14,
            6,
          );
        if (k && h > 0.8)
          rep(3, (j) => q.bo(0.16, 0.24, 0.02, [BL, CI, RO][j], x - 0.15 + j * 0.2, Y + 0.16, Z + 0.27));
        q.bo(0.52, 0.78, 0.05, k % 3 == 1 ? CLA : "#9cc7dd", x + 0.1, Y + 0.1, -0.56, 0, k % 3 == 1 ? 1 : 0).bo(
          0.04,
          0.78,
          0.07,
          BL,
          x + 0.1,
          Y + 0.1,
          -0.56,
        );
        /* côté rue */ if (i == 2)
          for (const z of [-2.35, -1.25]) q.bo(0.05, 0.05, 0.7, "#fbf6ea", x + l / 2 + 0.04, Y + 0.27, z);
      });
      if (g < 2) {
        q.toitT(x, y - 0.03, -1.75, l - 0.04, 2.35, 0.85, mu, i % 2 ? "#8f3f26" : TUI, 1);
        q.bo(0.26, 0.55, 0.26, "#a9492f", x + 0.5, y + 0.45, -2.1).bo(0.32, 0.06, 0.32, G, x + 0.5, y + 1, -2.1);
      } else {
        y = q.toitP(x, y, -1.75, l, 2.35, i == 1 ? c : "#efe9da");
        if (i == 1) q.solaire(x, y, -1.75, 1.4, 3);
        else if (g > 2) {
          q.herbe(1.4, 0.09, 1.6, x, y, -1.75)
            .arbre(x - 0.3, -2, 0.5, 0, y)
            .buis(x + 0.2, -1.1, 0.9, 0.2, y + 0.05);
        } else q.climat(x, y, -2, 0.7);
      }
    });
    /* la salle commune et l'accueil, de plain-pied, avec sa verrière */ const Z0 = 1;
    q.bo(1.75, 1.05, 2.05, "#f6efe0", 2.1, 0.05, 0.55)
      .bo(1.35, 0.78, 0.06, VT, 2.1, 0.14, 1.58)
      .bo(0.06, 0.78, 1.6, VT, 2.99, 0.14, 0.6);
    rep(4, (i) => q.bo(0.05, 0.8, 0.09, c, 1.48 + i * 0.42, 0.13, 1.59));
    rep(4, (i) => q.bo(0.09, 0.8, 0.05, c, 2.99, 0.13, -0.1 + i * 0.5));
    q.geo(pignon(2.05, 0.7, 1.75), VT, 2.1, 1.1, 0.55, 1.571);
    rep(4, (i) =>
      q
        .geo(new T.BoxGeometry(0.05, 0.05, 1.25), BL, 1.3 + i * 0.53, 1.46, 1.08, 0, 0.6)
        .geo(new T.BoxGeometry(0.05, 0.05, 1.25), BL, 1.3 + i * 0.53, 1.46, 0.02, 0, -0.6),
    );
    q.bo(1.9, 0.07, 2.2, BL, 2.1, 1.07, 0.55);
    for (const [a, z] of [
      [1.9, 0.25],
      [2.32, 0.25],
    ])
      q.bo(0.36, 0.72, 0.03, CLA, a, 0.17, 1.62, 0, 1);
    q.bo(0.03, 0.72, 0.42, CLA, 3.03, 0.17, 0.4, 0, 1).bo(0.03, 0.72, 0.42, CLA, 3.03, 0.17, 0.9, 0, 1);
    q.porte(1.75, 1.63, 0.6, 0.9, c);
    q.nom("Résidence", c, 2.1, 1.14, 1.68, 1.4);
    /* le jardin commun : potager surélevé, terrain de boules, pergola */ q.herbe(4.1, 0.03, 3, -1.05, 0.05, 1.45);
    q.bo(0.42, 0.02, 3.4, "#e2cf9f", 0.75, 0.075, 1.5).bo(4, 0.02, 0.36, "#e2cf9f", -1.05, 0.075, 0.25);
    rep(2, (i) => {
      q.bo(0.95, 0.3, 0.42, BOIS2, -2.45, 0.05, 0.85 + i * 0.7).bo(
        0.86,
        0.04,
        0.34,
        "#5b4630",
        -2.45,
        0.34,
        0.85 + i * 0.7,
      );
      if (!q.S.nu && !q.nei)
        rep(6, (j) =>
          q.bl(
            0.075,
            j % 3 == 2 ? R : ["#4f9f5c", "#8fbf57"][i],
            -2.8 + j * 0.14,
            0.42,
            0.85 + i * 0.7 + ((j % 2) - 0.5) * 0.12,
            5,
          ),
        );
    });
    q.bo(2.1, 0.03, 0.75, "#dcc48c", -1.55, 0.08, 2.6);
    for (const s of [-1, 1]) q.bo(2.2, 0.09, 0.05, BOIS2, -1.55, 0.06, 2.6 + s * 0.39);
    for (const a of [-1.45, -0.25]) for (const b of [0.95, 1.85]) q.bo(0.07, 1.15, 0.07, BOIS2, a, 0.05, b);
    rep(7, (i) => q.bo(0.05, 0.06, 1.15, BOIS2, -1.5 + i * 0.215, 1.2, 1.4));
    if (!q.S.nu && !q.nei)
      rep(9, (i) => q.bl(0.13, i % 3 ? "#5fa75f" : "#b48ad0", -1.45 + (i % 5) * 0.3, 1.27, 1 + (i % 2) * 0.75, 6));
    q.banc(-0.85, 1.25, 0);
    q.arbre(-2.6, 2.35, 0.95).arbre(1.2, 2.55, 0.8);
    q.lampe(0.4, 2.7);
    q.dehors((l) => {
      q.perso(l, -1.05, 1.3, 0, 4, { assis: 1, vx: 1 })
        .perso(l, -0.65, 1.3, 0, 7, { assis: 1, vx: 1, b: "#b48ad0" })
        .perso(l, -2.35, 2.62, 1.5, 2, { vx: 1, b: CI })
        .perso(l, -2.45, 1.95, 3.1, 9, { vx: 1, b: V2 });
      l.bl(0.035, OR, -0.8, 0.13, 2.6, 6);
      rep(4, (i) => l.bl(0.055, "#6d747a", -1.1 + i * 0.16 - (i % 2) * 0.2, 0.14, 2.48 + (i % 3) * 0.13, 7));
    });
    q.marche(
      [
        [1.7, 2.95],
        [0.75, 2.4],
        [0.75, 0.4],
        [-1.9, 0.28],
      ],
      3,
      0.2,
      { vx: 1, canne: 1 },
    )
      .marche(
        [
          [2.7, 3],
          [1.75, 2.6],
          [1.75, 1.85],
        ],
        6,
        0.4,
        { sac: 1 },
      )
      .marche(
        [
          [-0.4, 3],
          [0.7, 2.8],
          [1.65, 1.95],
        ],
        1,
        0.36,
        { b: BL, st: 1 },
      );
  },

  /* ---------- l'antenne du CHU : un hall vitré, des étages de consultations derrière des lames, un escalier de verre */
  chu(q, g, c) {
    sol(q);
    const n = [2, 3, 5, 7][g],
      l = 4.5,
      p = 3,
      x = -0.55,
      z = -1.45,
      h = 1.28;
    q.bo(l, h, p, "#c9d6df", x, 0.05, z)
      .bo(l - 0.2, h - 0.2, p + 0.05, VT, x, 0.1, z)
      .bo(l + 0.05, h - 0.2, p - 0.2, VT, x, 0.1, z);
    rep(8, (i) => q.bo(0.07, h, p + 0.1, "#f3f5f6", x - l / 2 + 0.06 + (i * (l - 0.12)) / 7, 0.05, z));
    rep(6, (i) => q.bo(l + 0.1, h, 0.07, "#f3f5f6", x, 0.05, z - p / 2 + 0.06 + (i * (p - 0.12)) / 5));
    for (const i of [1, 2, 5])
      q.bo(0.5, h - 0.34, 0.03, CLA, x - l / 2 + 0.37 + (i * (l - 0.12)) / 7, 0.2, z + p / 2 + 0.04, 0, 1);
    for (const i of [1, 3])
      q.bo(0.03, h - 0.34, 0.44, CLA, x + l / 2 + 0.04, 0.2, z - p / 2 + 0.35 + (i * (p - 0.12)) / 5, 0, 1);
    let y = 0.05 + h;
    q.bo(l + 0.3, 0.14, p + 0.3, "#f3f5f6", x, y, z);
    y += 0.14;
    const y0 = y;
    y = corps(q, x, z, l + 0.1, p + 0.1, n, { mur: "#eef1f3", y, f: 0.62, m: 0.12, pas: 0.75, v: VTF });
    rep(n, (e) => q.bo(l + 0.3, 0.07, p + 0.3, e == n - 1 ? c : "#f8f9fa", x, y0 + e + 0.93, z));
    /* les lames de couleur, plus serrées au sud */ rep(19, (i) => {
      const a = x - l / 2 + (i * l) / 18,
        k = hach(i, q.id, 5);
      q.bo(0.05, n - 0.06, 0.2, k < 0.24 ? c : k < 0.4 ? "#7fa3d6" : "#fbfcfd", a, y0, z + p / 2 + 0.16);
    });
    rep(10, (i) => {
      const k = hach(i, q.id, 8);
      q.bo(0.2, n - 0.06, 0.05, k < 0.3 ? c : "#fbfcfd", x + l / 2 + 0.16, y0, z - p / 2 + 0.1 + (i * (p - 0.2)) / 9);
    });
    y = q.toitP(x, y, z, l + 0.1, p + 0.1, "#f3f5f6");
    q.climat(x - 1.3, y, z - 0.6, 1.1).climat(x - 1.3, y, z + 0.5, 1.1);
    q.bo(1.2, 0.62, 1.3, "#cfd6da", x + 0.4, y, z - 0.4);
    rep(5, (i) => q.bo(1.24, 0.04, 1.34, "#9aa5ab", x + 0.4, y + 0.08 + i * 0.12, z - 0.4));
    q.cy(0.04, 1.5, FE, x + 1.7, y, z - 1, 0.03, 5)
      .bo(0.5, 0.03, 0.03, FE, x + 1.7, y + 1.1, z - 1)
      .bl(0.06, R, x + 1.7, y + 1.55, z - 1, 6, 1);
    /* l'escalier de verre à l'angle */ const H = y - 0.05;
    q.bo(1.05, H + 0.25, 1.25, "#9cc7dd", 2.3, 0.05, -2.1);
    for (const a of [1.8, 2.8]) for (const b of [-2.7, -1.5]) q.bo(0.09, H + 0.3, 0.09, c, a, 0.05, b);
    rep(n + 2, (e) => q.bo(1.12, 0.07, 1.32, c, 2.3, 0.05 + (e * (H + 0.2)) / (n + 1), -2.1));
    rep(n + 1, (e) =>
      q.geo(new T.BoxGeometry(0.75, 0.05, 1.1), "#dfe6ea", 2.3, 0.55 + (e * H) / (n + 1), -2.1, 0, e % 2 ? 0.6 : -0.6),
    );
    q.bo(1.2, 0.12, 1.4, "#f3f5f6", 2.3, H + 0.3, -2.1);
    q.porte(-0.1, z + p / 2 + 0.08, 1.1, 1.05, c);
    q.bo(2.5, 0.1, 1.35, c, -0.1, 1.24, 0.7).bo(2.3, 0.03, 1.15, "#f8f9fa", -0.1, 1.2, 0.7);
    for (const s of [-1, 1]) q.cy(0.05, 1.16, ALU, -0.1 + s * 1.05, 0.05, 1.22, 0.05, 8);
    q.nom("Antenne du CHU", c, -0.1, 1.52, 1.4, 2.3).nom("CHU", c, 2.31, H - 0.2, -1.43, 0.95);
    q.bo(2.36, 0.48, 0.06, c, -0.1, 1.29, 1.35);
    q.bo(1.05, 0.025, 5.6, "#77787c", 2.55, 0.045, 1.05 * 0.2);
    q.bo(1.05, 0.03, 1.3, "#5b7fa8", 2.55, 0.05, 0.7).herbe(2.2, 0.03, 1.2, -1.95, 0.05, 2.35);
    q.arbre(-2.5, 2.3, 1).arbre(-1.35, 2.45, 0.8);
    q.buis(-1.95, 1.68, 2.1);
    q.banc(0.35, 2.65, 3.14).velos(-2.85, 0.6, 4);
    q.lampe(1.55, 2.75).drapeau(1.45, 1.85, 2.3, [BL, c]);
    q.fleurs(0.35, 2.2, 1);
    q.marche(
      [
        [-0.5, 3.05],
        [-0.3, 1.7],
        [-0.2, 0.5],
      ],
      2,
      0.45,
      { b: BL, st: 1 },
    )
      .marche(
        [
          [1.9, 3],
          [0.4, 1.7],
          [0.1, 0.5],
        ],
        5,
        0.4,
        { sac: 1 },
      )
      .marche(
        [
          [0.9, 3.05],
          [0.15, 1.75],
          [0.1, 0.55],
        ],
        9,
        0.3,
        { vx: 1 },
      )
      .dehors((l) => q.perso(l, 0.65, 1.4, 0.6, 3, { b: BL, st: 1 }).perso(l, 0.9, 1.6, -2.4, 7));
    q.depose(2.55, 2.95, -1.2, "#f3f5f6", { vsl: 1 });
  },

  /* ---------- la chirurgie d'un jour : deux ailes, deux employeurs, une galerie de verre entre les deux */
  jourc(q, g, c) {
    sol(q);
    const n = [1, 1, 2, 3][g],
      aile = (x, l, mur, acc, i) => {
        const p = 3.2,
          z = -1.35;
        let y = corps(q, x, z, l, p, n, { mur, y: 0.05, h: 1.2, f: 0.6, m: 0.3, pas: 0.8, v: VTF });
        q.bo(l + 0.08, 0.16, p + 0.08, acc, x, 0.05, z);
        rep(n, (e) => q.bo(l + 0.12, 0.1, p + 0.12, acc, x, 1.12 + e * 1.2, z));
        y = q.toitP(x, y, z, l, p, acc);
        /* l'air du bloc opératoire est filtré sur le toit */ q.bo(l * 0.62, 0.6, 1.5, "#dfe3e3", x, y, z - 0.5);
        rep(6, (k) => q.bo(l * 0.62 + 0.04, 0.035, 1.54, "#aab1b1", x, y + 0.06 + k * 0.09, z - 0.5));
        q.cy(0.17, 0.5, "#c3c9c9", x - l * 0.18, y + 0.6, z - 0.6, 0.17, 10)
          .cy(0.23, 0.08, "#9aa09d", x - l * 0.18, y + 1.1, z - 0.6, 0.23, 10)
          .bo(0.24, 0.24, 1.3, "#c3c9c9", x + l * 0.16, y + 0.1, z + 0.75)
          .climat(x - l * 0.2, y, z + 0.85, 0.7);
        return y;
      };
    aile(-1.95, 2.1, "#f1f3f2", "#2f6f8f", 0);
    const y = aile(1.65, 2.4, "#f7e9f1", c, 1);
    /* des panneaux de couleur sur l'aile de la clinique */ rep(n, (e) =>
      rep(3, (i) => q.bo(0.42, 0.28, 0.06, ["#dd86bf", c, "#f1c3de"][(i + e) % 3], 0.8 + i * 0.82, 0.2 + e * 1.2, 0.3)),
    );
    const H = 1.2 * n + 0.35;
    q.bo(1.35, H, 2.6, "#a9d3e6", -0.23, 0.05, -1.3);
    rep(4, (i) => q.bo(0.05, H, 2.66, "#f6f7f7", -0.87 + i * 0.43, 0.05, -1.3));
    rep(n * 2 + 1, (i) => q.bo(1.4, 0.05, 2.66, "#f6f7f7", -0.23, 0.3 + i * 0.6, -1.3));
    q.geo(pignon(1.5, 0.5, 2.8), "#bfe0ee", -0.23, H + 0.05, -1.3);
    rep(5, (i) =>
      q
        .geo(new T.BoxGeometry(0.9, 0.04, 0.05), "#f6f7f7", 0.13, H + 0.32, -2.6 + i * 0.65, 0, 0, -0.588)
        .geo(new T.BoxGeometry(0.9, 0.04, 0.05), "#f6f7f7", -0.59, H + 0.32, -2.6 + i * 0.65, 0, 0, 0.588),
    );
    q.porte(-0.23, 0.06, 0.95, 1.02, FE);
    q.bo(2.7, 0.1, 1.5, "#f6f7f7", -0.23, 1.24, 0.85).bo(2.74, 0.06, 1.54, c, -0.23, 1.34, 0.85);
    for (const s of [-1, 1]) for (const z of [0.45, 1.45]) q.cy(0.045, 1.18, ALU, -0.23 + s * 1.2, 0.05, z, 0.045, 8);
    q.nom("Chirurgie d'un jour", c, -0.23, 1.57, 1.55, 2.5);
    q.bo(2.56, 0.52, 0.06, c, -0.23, 1.32, 1.5);
    /* deux machines à café, une par employeur, contre la galerie */ q.bo(
      0.26,
      0.62,
      0.22,
      "#2f6f8f",
      -1.08,
      0.05,
      0.42,
    )
      .bo(0.18, 0.2, 0.03, CLA, -1.08, 0.38, 0.54, 0, 1)
      .bo(0.26, 0.62, 0.22, c, 0.62, 0.05, 0.42)
      .bo(0.18, 0.2, 0.03, CLA, 0.62, 0.38, 0.54, 0, 1);
    /* la dépose, les deux drapeaux, l'abri */ q.bo(6.2, 0.025, 1.05, "#77787c", 0, 0.045, 2.45);
    rep(6, (i) => q.bo(0.12, 0.01, 0.7, BL, -0.7 + i * 0.24, 0.072, 2.45));
    q.bo(1.6, 0.03, 0.6, "#5b7fa8", -2.1, 0.045, 1.62);
    q.fleurs(-2.1, 0.62, 1.5).fleurs(1.9, 0.62, 1.7);
    q.herbe(1.7, 0.03, 0.7, 2.05, 0.05, 1.25).arbre(2.55, 1.25, 0.8).buis(1.7, 1.3, 0.7);
    q.arbre(-2.75, 1.2, 0.75);
    q.drapeau(-1.75, 1.15, 2.1, ["#2f6f8f", BL]).drapeau(1.25, 1.15, 2.1, [c, BL]);
    q.lampe(2.85, 1.85);
    q.marche(
      [
        [-0.6, 3.05],
        [-0.55, 1.8],
        [-0.4, 0.45],
      ],
      4,
      0.4,
      { b: "#2f9f9a" },
    )
      .marche(
        [
          [0.2, 3.05],
          [0.1, 1.8],
          [-0.1, 0.45],
        ],
        7,
        0.3,
        { sac: 1 },
      )
      .perso(q, -0.9, 0.85, 1.9, 1, { b: "#2f9f9a" })
      .perso(q, 0.42, 0.88, -1.7, 6, { b: RO });
    {
      q.mob.push(
        ...(() => {
          const Q = q.mob.length;
          q.depose(0, -3.3, 3.3, "#f3f5f6", { vsl: 1 });
          const m = q.mob.splice(Q);
          return m.map(({ l, f }) => ({
            l,
            j: 2,
            f: (g, t) => {
              f(g, t);
              g.position.set(g.position.z, 0, 2.45);
              g.rotation.y = 1.571;
            },
          }));
        })(),
      );
    }
  },

  /* ---------- la faculté : un corps ancien à fronton, une bibliothèque de verre, un amphithéâtre coiffé de cuivre */
  univ(q, g, c) {
    sol(q, "#ddd5c4");
    const n = g > 2 ? 3 : 2,
      mu = "#efe3c9",
      x = -0.75,
      z = -1.75,
      l = 4.4,
      p = 2.3;
    q.bo(l + 0.3, 0.3, p + 0.35, "#cfc4aa", x, 0.05, z);
    let y = corps(q, x, z, l, p, n, { mur: mu, y: 0.35, h: 1.12, f: 0.7, m: 0.3, pas: 0.74, v: VTF });
    rep(n, (e) => q.bo(l + 0.16, 0.09, p + 0.16, "#fbf6ea", x, 0.35 + (e + 1) * 1.12 - 0.06, z));
    rep(5, (e) => {
      for (const s of [-1, 1])
        q.bo(0.22, 0.17, 0.22, "#fbf6ea", x + s * (l / 2 - 0.05), 0.4 + e * 0.42, z + p / 2 - 0.05);
    });
    /* un comble à quatre pentes, ses lucarnes, son horloge */ q.bo(l + 0.3, 0.14, p + 0.3, "#fbf6ea", x, y, z);
    q.tu.geo(frustum(l + 0.24, 0.85, p + 0.24, 0.7, 0.85), q.tt("#6f7f8c"), x, y + 0.56, z);
    rep(4, (i) => {
      const a = x - 1.65 + i * 1.1;
      if (i == 1 || i == 2) return;
      q.bo(0.4, 0.48, 0.5, "#fbf6ea", a, y + 0.2, z + 0.78)
        .bo(0.26, 0.32, 0.52, i % 2 ? CLA : VTF, a, y + 0.27, z + 0.78, 0, i % 2 ? 1 : 0)
        .geo(pignon(0.5, 0.2, 0.55), q.tt("#6f7f8c"), a, y + 0.68, z + 0.78);
    });
    q.bo(0.72, 1.2, 0.72, mu, x, y + 0.6, z)
      .bo(0.84, 0.09, 0.84, "#fbf6ea", x, y + 1.8, z)
      .geo(new T.CylinderGeometry(0.25, 0.25, 0.05, 20), BL, x, y + 1.42, z + 0.37, 0, 1.571)
      .bo(0.03, 0.19, 0.03, FE, x, y + 1.42, z + 0.41)
      .bo(0.13, 0.03, 0.03, FE, x + 0.06, y + 1.41, z + 0.41)
      .geo(new T.CylinderGeometry(0.25, 0.25, 0.05, 20), BL, x + 0.37, y + 1.42, z, 1.571, 1.571)
      .tu.geo(new T.ConeGeometry(0.62, 0.8, 4), q.tt("#4f9a86"), x, y + 2.28, z, 0.785);
    q.cy(0.025, 0.45, J, x, y + 2.6, z, 0.02, 5);
    /* le portique */ q.bo(2.5, 0.3, 0.95, "#cfc4aa", x, 0.05, z + 1.45);
    rep(3, (i) => q.bo(2.6 + i * 0.18, 0.1, 0.2, "#dcd2ba", x, 0.05 + (2 - i) * 0.1, z + 1.98 + i * 0.17));
    const hc = n * 1.12 - 0.3;
    rep(4, (i) => {
      const a = x - 0.99 + i * 0.66;
      q.bo(0.3, 0.08, 0.3, "#fbf6ea", a, 0.35, z + 1.68)
        .cy(0.11, hc - 0.1, "#fbf6ea", a, 0.41, z + 1.68, 0.095, 12)
        .bo(0.3, 0.09, 0.3, "#fbf6ea", a, 0.3 + hc, z + 1.68);
    });
    q.bo(2.5, 0.26, 0.8, "#fbf6ea", x, 0.39 + hc, z + 1.5)
      .geo(pignon(2.62, 0.62, 0.8), "#fbf6ea", x, 0.65 + hc, z + 1.5)
      .geo(pignon(1.95, 0.42, 0.05), c, x, 0.71 + hc, z + 1.92);
    q.bo(0.62, 1.15, 0.06, "#5b3a26", x, 0.35, z + 1.19).bo(0.03, 1.15, 0.08, J, x, 0.35, z + 1.19);
    q.nom("Faculté de médecine", c, x, 0.52 + hc, z + 1.92, 2.3);
    /* la bibliothèque : verre et cuivre, les rayonnages derrière */ const Y = n * 1.05 + 0.2;
    q.bo(1.5, Y, 2.9, "#9cc7dd", 2.2, 0.05, -1.55);
    rep(n * 2, (e) =>
      q
        .bo(1.3, 0.3, 2.94, ["#a9492f", "#c9a24a", "#3f6f8f", "#5b8f7a"][e % 4], 2.2, 0.22 + e * 0.54, -1.55)
        .bo(1.54, 0.07, 2.94, "#f3f0e6", 2.2, 0.12 + e * 0.54, -1.55),
    );
    for (const [i, e] of [
      [1, 0],
      [2, 2],
      [4, 1],
      [5, 3],
      [0, 3],
      [3, 0],
    ])
      q.bo(0.03, 0.42, 0.33, CLA, 2.975, 0.21 + e * 0.54, -2.73 + i * 0.4, 0, 1);
    rep(8, (i) => q.bo(1.56, Y, 0.06, "#b87a4a", 2.2, 0.05, -2.95 + i * 0.4));
    rep(4, (i) => q.bo(0.06, Y, 2.96, "#b87a4a", 1.5 + i * 0.47, 0.05, -1.55));
    {
      const t = q.toitP(2.2, Y + 0.05, -1.55, 1.5, 2.9, "#8f5a3a");
      q.herbe(1.1, 0.08, 2.4, 2.2, t, -1.55);
      rep(5, (i) =>
        q.bl(
          0.13,
          q.nei ? "#eef3f8" : ["#6cc07a", "#4f9f5c"][i % 2],
          1.9 + (i % 2) * 0.5,
          t + 0.12,
          -2.5 + i * 0.45,
          6,
        ),
      );
    }
    /* l'amphithéâtre */ q.bq.cy(1.12, 1.15, "#b8674a", 1.9, 0.05, 1.35, 1.12, 26);
    q.cy(1.2, 0.12, "#fbf6ea", 1.9, 1.2, 1.35, 1.2, 26)
      .cy(1.15, 0.42, q.tt("#4f9a86"), 1.9, 1.32, 1.35, 0.35, 26)
      .cy(0.35, 0.2, "#9cc7dd", 1.9, 1.74, 1.35, 0.35, 16, 0)
      .cy(0.4, 0.12, q.tt("#4f9a86"), 1.9, 1.94, 1.35, 0.05, 16);
    rep(7, (i) => {
      const a = -0.2 + i * 0.5;
      q.bo(
        0.2,
        0.62,
        0.09,
        i % 3 == 1 ? CLA : VTF,
        1.9 + Math.sin(a) * 1.1,
        0.34,
        1.35 + Math.cos(a) * 1.1,
        a,
        i % 3 == 1 ? 1 : 0,
      );
    });
    /* la cour : pelouse, arbre des rendez-vous, vélos, affichage */ q.herbe(1.7, 0.03, 1.75, -2.2, 0.05, 2.1).herbe(
      0.9,
      0.03,
      1.75,
      0.25,
      0.05,
      2.1,
    );
    q.arbre(-2.5, 1.75, 1.2).arbre(0.25, 2.6, 0.75);
    q.banc(-1.75, 1.6, 0).velos(-2.95, 0.55, 5);
    q.bo(0.05, 0.8, 0.8, BOIS2, -1.2, 0.05, 2.35);
    rep(4, (i) => q.bo(0.02, 0.22, 0.24, [J, CI, BL, RO][i], -1.16, 0.28 + (i >> 1) * 0.27, 2.16 + (i % 2) * 0.32));
    q.lampe(-0.1, 1.35).drapeau(0.55, 0.85, 2.6, [c, J]);
    q.buis(0.25, 1.2, 0.85);
    q.dehors((l) =>
      q
        .perso(l, -1.95, 1.65, 0, 3, { assis: 1 })
        .perso(l, -1.55, 1.65, 0, 8, { assis: 1, b: OR })
        .perso(l, -2.35, 2.55, 0.8, 5, { assis: 1, b: CI })
        .perso(l, -1.9, 2.7, -1, 2, { assis: 1 }),
    );
    q.marche(
      [
        [-0.75, 3.05],
        [-0.75, 0.75],
      ],
      4,
      0.5,
      { sac: 1 },
    )
      .marche(
        [
          [-0.4, 3.05],
          [-0.5, 2],
          [-0.6, 0.75],
        ],
        7,
        0.44,
        { sac: 1 },
      )
      .marche(
        [
          [-1, 3],
          [-0.95, 0.8],
        ],
        1,
        0.38,
        { b: "#8f1f19", vx: 1 },
      )
      .marche(
        [
          [0.8, 3.05],
          [0.72, 1.6],
          [0.75, 0.4],
        ],
        9,
        0.5,
        { sac: 1 },
      );
  },
};

/* ---------- le chantier, en trois temps : la fouille, la structure, l'échafaudage. e : avancement de 0 à 1 */
Object.assign(
  DESSIN,
  COURONNES({ sol, bandeaux, hach }),
  DOMAINES({ sol, bandeaux, hach }),
  FAUBOURGS({ sol, bandeaux, hach }),
);
const NIV = {
  ...NIVC,
  ...NIVD,
  ...NIVF,
  msp: [2, 2, 2, 4],
  resi: [2, 3, 4, 6],
  chu: [3, 4, 6, 8],
  jourc: [1, 1, 2, 3],
  univ: [2, 2, 2, 3],
};
function chantier(q, k, g, c, e) {
  const n = NIV[k][g],
    T0 = "#a58365";
  q.bo(6.3, 0.05, 6.3, "#b99a72", 0, 0, 0);
  /* la palissade, avec son panneau */ for (const s of [-1, 1])
    rep(6, (i) => {
      const a = -2.62 + i * 1.05;
      q.bo(1, 0.62, 0.05, i % 2 ? BL : c, a, 0.05, s * 3.08);
      if (!(s > 0 && i == 4)) q.bo(0.05, 0.62, 1, i % 2 ? BL : c, s * 3.08, 0.05, a);
    });
  rep(4, (i) => q.bo(0.05, 0.03, 0.5, "#8a6a45", 2.6 + (i % 2) * 0.4, 0.052, 1.4 + (i >> 1) * 0.5));
  q.bo(0.09, 1.9, 0.09, G, -2.6, 0.05, 2.8)
    .bo(0.09, 1.9, 0.09, G, -1, 0.05, 2.8)
    .bo(1.95, 1.05, 0.06, BL, -1.8, 0.95, 2.84)
    .bo(1.95, 0.36, 0.07, c, -1.8, 1.64, 2.845);
  rep(3, (i) => q.bo(1.5 - i * 0.35, 0.07, 0.03, G, -1.95 + i * -0.02, 1.42 - i * 0.15, 2.88));
  if (e < 0.3) {
    q.bo(4.7, 0.02, 3.3, "#7a5a3a", -0.45, 0.052, -1.2);
    for (const s of [-1, 1])
      q.bo(4.9, 0.24, 0.18, T0, -0.45, 0.05, -1.2 + s * 1.75).bo(0.18, 0.24, 3.5, T0, -0.45 + s * 2.4, 0.05, -1.2);
    rep(10, (i) =>
      q
        .bo(0.3, 0.14, 0.3, "#c9c7bf", -2.4 + (i % 5) * 0.95, 0.06, -2.1 + ((i / 5) | 0) * 1.7)
        .bo(0.04, 0.42, 0.04, OR, -2.4 + (i % 5) * 0.95, 0.1, -2.1 + ((i / 5) | 0) * 1.7),
    );
    q.cy(0.85, 0.65, T0, -2.1, 0.05, 1.45, 0.1, 9).cy(0.6, 0.45, "#94724f", -1.2, 0.05, 1.75, 0.08, 8);
    /* la pelle mécanique, son bras bouge */ q.bo(0.75, 0.2, 1.05, FE, 1.25, 0.05, 1.35).bo(
      0.95,
      0.16,
      0.9,
      G,
      1.25,
      0.1,
      1.35,
    );
    const l = new Lot();
    l.bo(0.85, 0.42, 0.95, J, 0, 0, -0.05)
      .bo(0.4, 0.45, 0.42, "#33506e", -0.18, 0.42, 0.12)
      .bo(0.42, 0.05, 0.44, J, -0.18, 0.87, 0.12)
      .geo(new T.BoxGeometry(0.14, 0.14, 1.25), J, 0.18, 0.62, 0.85, 0, -0.5)
      .geo(new T.BoxGeometry(0.11, 0.95, 0.11), J, 0.18, 0.52, 1.5, 0, 0.35)
      .bo(0.36, 0.24, 0.26, FE, 0.18, -0.08, 1.55);
    q.mob.push({
      l,
      f: (g, t) => {
        g.position.set(1.25, 0.28, 1.35);
        g.rotation.y = -2.2 + Math.sin(t * 0.5) * 0.9;
      },
    });
  } else {
    const m = e < 0.65 ? Math.max(1, Math.ceil((n * (e - 0.25)) / 0.4)) : n,
      x = -0.45,
      z = -1.35,
      l = 4.7,
      p = 3.1;
    q.bo(l, 0.1, p, "#c9c7bf", x, 0.05, z);
    rep(m, (k2) => {
      const y = 0.05 + k2;
      rep(8, (i) =>
        q.bo(
          0.17,
          0.92,
          0.17,
          "#b9b7af",
          x - l / 2 + 0.25 + ((i % 4) * (l - 0.5)) / 3,
          y + 0.1,
          z - p / 2 + 0.25 + (i >> 2) * (p - 0.5),
        ),
      );
      q.bo(l, 0.12, p, "#d2d0c8", x, y + 0.93, z);
      for (const s of [-1, 1])
        q.bo(l, 0.03, 0.03, OR, x, y + 1.42, z + (s * p) / 2).bo(0.03, 0.03, p, OR, x + (s * l) / 2, y + 1.42, z);
    });
    if (e < 0.65)
      rep(12, (i) =>
        q.bo(
          0.035,
          0.5,
          0.035,
          "#a9603a",
          x - l / 2 + 0.25 + ((i % 4) * (l - 0.5)) / 3 + (i % 3) * 0.06,
          m + 0.1,
          z - p / 2 + 0.25 + (((i / 4) | 0) * (p - 0.5)) / 2,
        ),
      );
    else {
      /* les façades montent par le bas, derrière l'échafaudage */ const f = Math.max(
        1,
        Math.round(n * Math.min(1, (e - 0.6) / 0.33)),
      );
      rep(f, (k2) => {
        const y = 0.05 + k2;
        q.bo(l + 0.02, 0.86, p - 0.04, "#e9e3d4", x, y + 0.06, z).bo(
          l - 0.04,
          0.86,
          p + 0.02,
          "#e9e3d4",
          x,
          y + 0.06,
          z,
        );
        rep(5, (i) => q.bo(0.5, 0.52, p + 0.06, VTF, x - l / 2 + 0.55 + i * 0.9, y + 0.24, z));
        rep(3, (i) => q.bo(l + 0.06, 0.52, 0.5, VTF, x, y + 0.24, z - p / 2 + 0.55 + i * 1));
      });
      rep(n, (k2) => {
        const y = 0.05 + k2;
        q.bo(l + 0.3, 0.04, 0.32, BOIS2, x, y + 0.5, z + p / 2 + 0.3).bo(
          0.32,
          0.04,
          p + 0.2,
          BOIS2,
          x + l / 2 + 0.3,
          y + 0.5,
          z,
        );
        q.bo(l + 0.3, 0.025, 0.025, ALU, x, y + 0.95, z + p / 2 + 0.45).bo(
          0.025,
          0.025,
          p + 0.2,
          ALU,
          x + l / 2 + 0.45,
          y + 0.95,
          z,
        );
      });
      rep(6, (i) => {
        for (const d of [0.16, 0.45]) q.bo(0.035, n + 0.3, 0.035, ALU, x - l / 2 + (i * l) / 5, 0.05, z + p / 2 + d);
      });
      rep(4, (i) => {
        for (const d of [0.16, 0.45]) q.bo(0.035, n + 0.3, 0.035, ALU, x + l / 2 + d, 0.05, z - p / 2 + (i * p) / 3);
      });
      rep(n, (k2) =>
        q.geo(
          new T.BoxGeometry(0.04, 1.3, 0.04),
          ALU,
          x - l / 2 + 0.45 + (k2 % 4) * 0.94,
          0.55 + k2,
          z + p / 2 + 0.46,
          0,
          0,
          k2 % 2 ? 0.75 : -0.75,
        ),
      );
    }
    /* les matériaux, la baraque, les ouvriers */ q.bo(1.35, 0.72, 0.75, "#e9e4d6", -2.1, 0.05, 1.6)
      .bo(1.4, 0.08, 0.8, c, -2.1, 0.77, 1.6)
      .bo(0.3, 0.52, 0.04, "#33506e", -1.75, 0.08, 1.99)
      .bo(0.42, 0.26, 0.04, CLA, -2.35, 0.35, 1.99, 0, 1);
    rep(3, (i) => q.bo(0.85, 0.1, 0.5, BOIS, 0.1, 0.05 + i * 0.11, 1.75));
    rep(6, (i) => q.bo(0.2, 0.16, 0.38, "#a9492f", 0.95 + (i % 3) * 0.22, 0.05 + ((i / 3) | 0) * 0.17, 1.85));
    const y = m;
    q.nm = 1;
    q.marche(
      [
        [1.6, 2.6],
        [1.4, 1],
        [-1, 0.9],
      ],
      5,
      0.4,
      { b: OR },
    ).marche(
      [
        [-0.4, 2.5],
        [-1.1, 2.55],
      ],
      8,
      0.3,
      { b: J },
    );
    {
      const l = new Lot();
      q.perso(l, -1.2, 1.35, 1, 2, { b: OR });
      l.bl(0.115, J, -1.2, 0.79, 1.35, 8);
      q.mob.push({ l, j: 1, f: () => {} });
    }
  }
  return n;
}

/* ---------- le terrain gagné sur la mer, au nord. x0, x1 : les bords de l'île ; z : la rive ; P4 : la bande à combler ; pt : les embarcadères à contourner */
function polder(q, c, v) {
  const { x0, x1, z, larg: D, e } = v,
    w = x1 - x0,
    k = Math.max(0.06, e);
  /* la digue avance des deux côtés, puis se ferme */ const n = Math.floor((2 * D + w) / 1.15);
  rep(Math.ceil(n * Math.min(1, k * 1.7)), (i) => {
    const j = i % 2 ? n - 1 - (i >> 1) : i >> 1,
      s = j * 1.15,
      p = s < D ? [x0 - 0.3, z - s] : s < D + w ? [x0 + s - D, z - D - 0.2] : [x1 + 0.3, z - D + (s - D - w)];
    rep(3, (m) =>
      q.geo(
        new T.SphereGeometry(0.5 + hach(i, m) * 0.35, 5, 4),
        ["#8d8b85", "#a3a098", "#77756e"][(i + m) % 3],
        p[0] + (hach(i, m, 2) - 0.5) * 0.9,
        -1.25 + m * 0.28,
        p[1] + (hach(m, i, 4) - 0.5) * 0.9,
        i,
      ),
    );
  });
  /* le sable monte derrière */ const f = Math.min(1, Math.max(0, (k - 0.2) / 0.75)),
    d = D * f;
  if (d > 0.3) {
    q.bo(w - 0.6, 1.15, d, "#e3cf98", (x0 + x1) / 2, -1.35, z - d / 2);
    rep(9, (i) =>
      q.cy(
        0.9 + hach(i, 3) * 0.7,
        0.5 + hach(i, 4) * 0.6,
        "#ecd9a2",
        x0 + 1.6 + (i * (w - 3)) / 8.5,
        -0.25,
        z - d * (0.25 + hach(i, 5) * 0.6),
        0.12,
        9,
      ),
    );
  }
  /* la barge : une cabine, une grue, et le jet de sable */ const B0 = new Lot();
  B0.bo(7, 0.8, 2.9, "#3a4a5a", 0, -0.75, 0)
    .bo(7.1, 0.12, 3, c, 0, 0.05, 0)
    .bo(1.6, 1.2, 1.7, BL, -2.3, 0.17, 0)
    .bo(1.64, 0.42, 1.74, "#33506e", -2.3, 0.75, 0)
    .bo(1.75, 0.1, 1.85, R, -2.3, 1.37, 0)
    .cy(0.16, 0.8, J, -2.8, 1.45, 0, 0.14, 8)
    .bo(1.9, 0.45, 1.7, "#e3cf98", 0.2, 0.17, 0)
    .cy(0.45, 0.7, G, 2.3, 0.17, 0, 0.45, 12);
  for (const s of [-1, 1]) rep(6, (i) => B0.bo(0.04, 0.42, 0.04, BL, -3.3 + i * 1.3, 0.17, s * 1.4));
  for (const s of [-1, 1]) B0.bo(6.8, 0.03, 0.03, BL, 0, 0.58, s * 1.4);
  B0.geo(new T.CylinderGeometry(0.13, 0.13, 3, 8), "#55554f", 2.5, 1.6, 0.9, 0, 0.75);
  const Z = z - D - 3.2,
    F = z - d;
  q.mob.push({
    l: B0,
    f: (g, t) => g.position.set((x0 + x1) / 2 + Math.sin(t * 0.09) * (w / 2 - 4), Math.sin(t * 1.3) * 0.05, Z),
  });
  rep(16, (i) => {
    const l = new Lot();
    l.bl(0.17, "#ecd9a2", 0, 0, 0, 6);
    q.mob.push({
      l,
      j: 1,
      f: (g, t) => {
        const u = (t * 0.7 + i / 16) % 1,
          X = (x0 + x1) / 2 + Math.sin(t * 0.09) * (w / 2 - 4) + 2.5;
        g.position.set(X, 2.4 + u * 7 - u * u * 9.2, Z + 1.9 + Math.max(F - Z - 3.4, 1.4) * u);
        g.scale.setScalar(0.7 + u * 1.3);
      },
    });
  });
}
/* la promenade concédée au public : un platelage sur pilotis, ses bancs, ses lampes, ses promeneurs */
function promenade(q, v) {
  const { x0, x1, z, pt } = v,
    L = 2,
    y = -0.02,
    libre = (x) => !pt.some((p) => Math.abs(p - x) < 1.9),
    n = Math.floor((x1 - x0) / 0.5);
  rep(n, (i) => {
    const x = x0 + 0.25 + (i * (x1 - x0 - 0.5)) / (n - 1);
    if (!libre(x)) return;
    rep(3, (j) =>
      q.bo(0.47, 0.09, L / 3 - 0.02, hach(i, j) < 0.5 ? BOIS : "#bf8557", x, y, z - 0.35 - ((j + 0.5) * L) / 3),
    );
    if (i % 5 == 0) for (const a of [0.3, L - 0.2]) q.cy(0.1, 1.3, "#7a5636", x, -1.35, z - 0.35 - a, 0.1, 6);
    if (i % 3 == 0) q.bo(0.05, 0.52, 0.05, BL, x, y + 0.09, z - 0.35 - L);
    if (i % 14 == 4) q.banc(x, z - 1, Math.PI);
    if (i % 14 == 11) q.cy(0.035, 1.75, FE, x, 0.05, z - 0.6, 0.03, 6).bl(0.1, "#fff1c4", x, 1.85, z - 0.6, 8, 1);
    if (i % 28 == 18)
      q.cy(0.05, 1.05, G, x, 0.05, z - 2.05, 0.05, 6).geo(
        new T.CylinderGeometry(0.09, 0.13, 0.42, 10),
        "#23479a",
        x,
        1.15,
        z - 2.1,
        0,
        1.4,
      );
    q.bo(0.5, 0.04, 0.05, BL, x, y + 0.58, z - 0.35 - L);
  });
  const S0 = [];
  let a = null;
  for (let x = x0 + 0.5; x <= x1 - 0.4; x += 0.5) {
    if (libre(x) && x < x1 - 0.6) {
      a ??= x;
    } else if (a != null) {
      if (x - a > 5) S0.push([a, x - 0.6]);
      a = null;
    }
  }
  if (a != null && x1 - a > 5) S0.push([a, x1 - 0.8]);
  S0.forEach(([a, b], i) =>
    rep(Math.min(4, Math.ceil((b - a) / 7)), (j) =>
      q.marche(
        [
          [a + 0.4, z - 1.3 - (j % 2) * 0.55],
          [b, z - 1.3 - (j % 2) * 0.55],
        ],
        3 + i * 5 + j * 2,
        0.3 + (j % 3) * 0.09,
        j % 3 == 1 ? { vx: 1, canne: 1 } : j % 3 == 2 ? { e: 0.72 } : {},
      ),
    ),
  );
}

/* pose le dessin sur la carte : les volumes d'un bloc, puis ce qui bouge */
function pose(q, P) {
  q.fin(P);
  for (const [l, m] of [
    [q.bq, mBrique],
    [q.pn, mPanneau],
    [q.tu, mToit],
  ])
    if (l.a.length) l.fin(P, 1, m);
  for (const [t, k, x, y, z, l, ry] of q.pl) {
    const s = plaque(t, k, l);
    s.position.set(x, y, z);
    s.rotation.y = ry;
    P.add(s);
  }
  return q.mob.map(({ l, f, j }) => {
    const o = new T.Group();
    l.fin(o, 0);
    P.add(o);
    f(o, 0);
    return { o, f, j };
  });
}
/* v : g la taille de la ville, m le mois, e l'avancement du chantier. grue : le modèle commun à tous les chantiers */
export function projet(P, p, c, v, grue) {
  const q = new Chantier(v.m, p.id),
    g = v.g;
  let gr = null;
  if (p.k == "mer") {
    p.ok ? p.cc && promenade(q, v) : polder(q, c, v);
  } else if (p.ok) {
    DESSIN[p.k](q, g, c, v.q);
    if (v.q) signesQ(q, v.q, c);
  } else {
    const n = chantier(q, p.k, g, c, v.e);
    if (v.e >= 0.3) {
      gr = grue(n + 2.4);
      gr.position.set(2.75, 0.05, -2.75);
      gr.scale.setScalar(0.82);
      P.add(gr);
    }
  }
  const M = pose(q, P);
  if (gr)
    M.push({
      o: gr.userData.t,
      f: (o, t) => {
        o.rotation.y = Math.sin(t * 0.16 + p.id) * 2.2;
      },
    });
  return M;
}
/* ---------- la clinique d'en face, sur son îlot. feu : la matière de ses fenêtres, éteinte quand elle ferme ses urgences */
export function clinique(P, m, feu, terre) {
  const q = new Chantier(m, 4),
    c = "#c2409a",
    W = [],
    f = (w, h, d, x, y, z) => {
      const o = new T.Mesh(new T.BoxGeometry(w, h, d).translate(0, h / 2, 0), feu);
      o.position.set(x, y, z);
      W.push(o);
    };
  if (terre) q.bo(10.2, 0.3, 8.6, "#d9d2c1", 0, -0.25, 0.6);
  else {
    q.cy(6.5, 1.5, "#a3a098", 0, -1.72, 0, 6.1, 22);
    rep(22, (i) => {
      const a = i * 0.2856;
      q.geo(
        new T.SphereGeometry(0.5 + hach(i, 2) * 0.4, 5, 4),
        ["#8d8b85", "#a3a098", "#77756e"][i % 3],
        Math.cos(a) * 6.25,
        -1.05,
        Math.sin(a) * 6.25,
        a,
      );
    });
    q.cy(6.05, 0.3, q.nei ? "#eef3f8" : q.S.so, 0, -0.25, 0, 6.05, 26);
  }
  /* le corps principal, son aile de verre, son dernier étage en retrait */ q.bo(
    5.4,
    3.3,
    3.5,
    "#f6f3ee",
    -0.3,
    0.05,
    -1,
  )
    .bo(5.5, 0.12, 3.6, c, -0.3, 1.14, -1)
    .bo(5.5, 0.08, 3.6, "#d9d3c8", -0.3, 2.24, -1);
  let y = q.toitP(-0.3, 3.35, -1, 5.4, 3.5, "#e3ded3");
  q.bo(3.4, 1, 2.2, "#8fb6cf", -0.9, y, -1.2);
  rep(8, (i) => q.bo(0.07, 1, 2.26, BL, -2.55 + i * 0.47, y, -1.2));
  q.bo(3.8, 0.12, 2.6, BL, -0.9, y + 1, -1.2)
    .climat(1.5, y, -1.9, 0.95)
    .climat(1.5, y, -0.8, 0.95);
  q.herbe(1, 0.12, 0.7, 1.5, y, 0.1);
  rep(3, (e) => {
    rep(6, (i) => {
      if (!e && i == 1) return;
      const x = -2.6 + i * 0.92;
      f(0.56, 0.66, 0.05, x, 0.33 + e * 1.1, 0.76);
      q.bo(0.68, 0.06, 0.16, BL, x, 0.26 + e * 1.1, 0.8);
      if (e && i % 2) q.bo(0.66, 0.05, 0.42, c, x, 1.03 + e * 1.1, 0.95);
    });
    rep(3, (i) => {
      f(0.05, 0.66, 0.62, 2.42, 0.33 + e * 1.1, -2.1 + i * 1.05);
      q.bo(0.16, 0.06, 0.74, BL, 2.45, 0.26 + e * 1.1, -2.1 + i * 1.05);
    });
  });
  q.bo(1.35, 3.6, 1.5, "#a9d3e6", 3.05, 0.05, -1.9);
  rep(7, (e) => q.bo(1.4, 0.06, 1.55, BL, 3.05, 0.1 + e * 0.58, -1.9));
  for (const a of [2.38, 3.05, 3.72]) q.bo(0.06, 3.65, 1.56, BL, a, 0.05, -1.9);
  /* l'entrée des urgences, l'enseigne, le parc */ q.bo(1.05, 0.98, 0.07, "#17264f", -1.68, 0.05, 0.77).bo(
    0.05,
    0.98,
    0.1,
    BL,
    -1.68,
    0.05,
    0.77,
  );
  q.bo(2.2, 0.11, 1.5, c, -1.68, 1.14, 1.45);
  for (const s of [-1, 1]) q.cy(0.05, 1.1, ALU, -1.68 + s * 0.98, 0.05, 2.05, 0.05, 8);
  q.nom("Clinique", c, -1.68, 1.42, 2.13, 1.9);
  q.bo(2.2, 0.42, 0.05, c, -1.68, 1.21, 2.09);
  q.bo(2.7, 0.56, 0.06, c, -0.9, y + 0.3, -0.05);
  q.nom("Clinique", c, -0.9, y + 0.58, 0.01, 2.6);
  q.bo(7, 0.03, 1.5, "#77787c", 0.4, 0.05, 3.9).bo(1.9, 0.03, 2.4, "#77787c", -1.68, 0.05, 2.4);
  rep(5, (i) => q.bo(0.05, 0.01, 1.1, BL, 0.4 + i * 0.9, 0.08, 3.95));
  for (const [i, k] of [
    [0, J],
    [1, CI],
    [3, "#262624"],
  ]) {
    const x = 0.85 + i * 0.9;
    q.bo(0.66, 0.26, 1.25, k, x, 0.16, 3.9)
      .geo(frustum(0.6, 0.28, 0.8, 0.06, 0.14), "#33506e", x, 0.56, 3.85)
      .bo(0.46, 0.03, 0.45, k, x, 0.69, 3.85);
    for (const a of [-0.3, 0.3])
      for (const b of [-0.4, 0.4])
        q.geo(new T.CylinderGeometry(0.13, 0.13, 0.1, 8), FE, x + a, 0.17, 3.9 + b, 0, 0, 1.571);
  }
  q.arbre(-4.6, -0.4, 1.2)
    .arbre(-4.2, 1.6, 1)
    .arbre(4.3, 0.8, 1.05)
    .arbre(4.7, 2.1, 0.85)
    .arbre(-4, -2.7, 0.95, 1)
    .arbre(4.2, -2.6, 1.2, 1);
  q.buis(0.6, 1.4, 3).fleurs(0.6, 1.72, 3);
  q.banc(3.2, 1.6, -0.3).lampe(-3.5, 3.1).lampe(4.7, 3.1).drapeau(-3.7, 2.2, 2.4, [c, BL]);
  q.marche(
    [
      [-1.68, 4.4],
      [-1.68, 1.1],
    ],
    4,
    0.35,
    { sac: 1 },
  )
    .marche(
      [
        [1.75, 3.1],
        [-0.6, 2.5],
        [-1.5, 1.1],
      ],
      8,
      0.35,
      { b: RO },
    )
    .marche(
      [
        [-0.9, 1.2],
        [-0.4, 2.4],
        [2.6, 2.4],
      ],
      6,
      0.3,
      { b: BL, st: 1 },
    );
  const M = pose(q, P);
  P.add(...W);
  return M;
}

/* ---------- le mât du rang et les drapeaux des accords. toile : trois lés qui prennent le vent */
const toile = (q, x, y, z, l, h, c, k = 0) =>
  rep(3, (i) => {
    const a = [0.22, -0.3, 0.16][(i + k) % 3];
    q.geo(
      new T.BoxGeometry(l / 3 + 0.02, h, 0.03),
      c,
      x + ((i + 0.5) * l) / 3,
      y + h / 2,
      z + [0.02, 0.04, 0.02][i],
      a,
    );
  });
const pied = (q, x, z, h, r = 0.05) =>
  q
    .cy(0.3, 0.1, "#c4bdac", x, 0, z, 0.26, 12)
    .cy(0.13, 0.22, G, x, 0.1, z, 0.1, 10)
    .cy(r, h, ALU, x, 0.1, z, r * 0.6, 8)
    .bl(r * 1.9, J, x, h + 0.16, z, 8)
    .bo(0.012, h - 0.4, 0.012, FE, x + r + 0.03, 0.3, z);
export function matRang(q, n, C) {
  const h = 2.7 + n * 0.85;
  q.cy(0.72, 0.16, "#d9d3c5", 0, 0, 0, 0.72, 18)
    .cy(0.5, 0.16, "#c4bdac", 0, 0.16, 0, 0.5, 16)
    .cy(0.18, 0.4, G, 0, 0.32, 0, 0.11, 12)
    .cy(0.075, h, ALU, 0, 0.4, 0, 0.045, 10)
    .bl(0.13, J, 0, h + 0.5, 0, 10)
    .bo(0.014, h - 0.6, 0.014, FE, 0.12, 0.8, 0);
  for (let i = 0; i <= n; i++) {
    const y = h - 0.4 - i * 0.8;
    toile(q, 0.08, y, 0, 1.35, 0.64, C[i], i);
    q.bo(0.4, 0.12, 0.2, BL, 0.42, y + 0.26, 0.03).bo(0.12, 0.4, 0.2, BL, 0.42, y + 0.12, 0.03);
  }
  rep(8, (i) =>
    q.bl(0.09, i % 2 ? "#4f9f5c" : [R, J, BL][i % 3], Math.cos(i * 0.785) * 0.6, 0.2, Math.sin(i * 0.785) * 0.6, 6),
  );
}
export const fanion = (q, x, c, i) => {
  pied(q, x, 0, 1.7);
  toile(q, x + 0.04, 1.22, 0, 0.85, 0.46, c, i);
  q.bl(0.09, BL, x + 0.3, 1.45, 0.05, 8);
};

/* n : la nuit, de 0 à 1. Le soir, il reste un passant par lieu */
export const anime = (M, t, n) => {
  for (const m of M) {
    m.f(m.o, t);
    if (m.j) m.o.visible = n < 0.55 && (m.j < 2 || m.o.visible);
  }
};

/* ---------- le portrait d'un projet, pour les fiches : le même dessin que sur la carte, dans un petit rendu à part */
const HT = {
    ...HTD,
    ...HTF,
    msp: [3, 3, 3, 5],
    resi: [3.4, 3.5, 4.6, 6.6],
    chu: [4.6, 5.6, 7.6, 9.6],
    jourc: [2.6, 2.6, 3.7, 4.9],
    univ: [5, 5, 5, 6],
  },
  VUES = new Map();
let RD = null;
export function portrait(p, c, v) {
  const k = [p.k, v.g, v.m, p.ok ? 9 : Math.floor(v.e * 8), v.q || ""].join();
  if (VUES.has(k)) return VUES.get(k);
  let u = "";
  try {
    const L = 640,
      H = 360;
    if (!RD) {
      const W = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
      W.setSize(L, H, false);
      W.shadowMap.enabled = true;
      W.shadowMap.type = T.PCFShadowMap;
      const S = new T.Scene(),
        s = new T.DirectionalLight("#fff4de", 2.05);
      s.position.set(12, 14, 4);
      s.castShadow = true;
      s.shadow.mapSize.set(1024, 1024);
      Object.assign(s.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 45 });
      s.shadow.normalBias = 0.04;
      S.add(s, s.target, new T.HemisphereLight("#ffffff", "#a9b7c9", 1.55));
      RD = { W, S, C: new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 120) };
    }
    const { W, S, C } = RD,
      z = MOIS[v.m];
    S.background = new T.Color(z.ci);
    const g = new T.Group(),
      q = new Lot();
    let h = 7,
      cy = 1.6;
    q.bo(70, 0.1, 70, p.k == "mer" ? z.me : z.so, 0, -0.12, 0).fin(g, 0);
    const V0 = p.k == "mer" ? { ...v, x0: -9, x1: 9, z: 3.5, larg: 6, pt: [] } : v;
    anime(
      projet(g, p.k == "mer" ? { ...p, ok: 0 } : p, c, p.k == "mer" ? { ...V0, e: 0.6 } : V0, () =>
        Object.assign(new T.Group(), { userData: { t: new T.Group() } }),
      ),
      9,
      0,
    );
    if (p.k == "mer") {
      h = 13;
      cy = 0;
    } else {
      const b = HT[p.k][v.g];
      h = Math.max(6.9, b * 0.82 + 4.7);
      cy = b * 0.44 - 0.35;
    }
    S.add(g);
    C.top = h / 2;
    C.bottom = -h / 2;
    C.right = ((h / 2) * L) / H;
    C.left = -C.right;
    C.position.set(30, cy + 25, 30);
    C.lookAt(0, cy, 0);
    C.updateProjectionMatrix();
    W.render(S, C);
    u = W.domElement.toDataURL("image/webp", 0.86);
    S.remove(g);
    g.traverse((o) => {
      if (o.isMesh) o.geometry.dispose();
    });
  } catch (e) {
    console.warn(e);
  }
  VUES.set(k, u);
  if (VUES.size > 24) VUES.delete(VUES.keys().next().value);
  return u;
}

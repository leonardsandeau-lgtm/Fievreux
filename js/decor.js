/* Le décor : façades, toits, arbres, silhouettes et rivages. Des formes seulement, aucune règle du jeu.
   Deux bâtiments du même service ne se ressemblent pas : b.st choisit la façade, et le joueur peut en changer. */
import * as T from "./trois.js";
import { R, B, J, V, V2, BL, FE, VI, OR, RO, CI, CR, MA, rep, PEAU } from "./formes.js";
const BOIS = "#c98d63",
  TUILE = "#b5532f",
  hach = (x, z, s = 1) => {
    const v = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453;
    return v - Math.floor(v);
  };
export const MURS = ["#e4e2db", "#c98468", "#f3f0e6", "#dcc794", "#a9bcc4", "#cdb9d0", "#b9cdb0"],
  FACADES = 7;
/* ce qui distingue une façade : le mur, le motif, le retrait du dernier niveau, la cage d'escalier */
export const style = (b) => {
  const n = b.st ?? b.id;
  return {
    mur: MURS[(n * 3 + (b.st == null ? 0 : b.id % 2)) % MURS.length],
    motif: n % FACADES,
    tour: [0, 1, 2, 0, 2, 1, 3][n % 7],
    retrait: n % 3 != 0,
  };
};
/* un triangle allongé : le toit d'une maison */
export const pignon = (l, h, p) => {
  const s = new T.Shape([new T.Vector2(-l / 2, 0), new T.Vector2(l / 2, 0), new T.Vector2(0, h)]);
  return new T.ExtrudeGeometry(s, { depth: p, bevelEnabled: false }).translate(0, 0, -p / 2);
};
/* un toit d'atelier, en dents de scie */
export const sheds = (l, h, p, n = 3) => {
  const s = new T.Shape(),
    k = l / n;
  s.moveTo(-l / 2, 0);
  for (let i = 0; i < n; i++) {
    s.lineTo(-l / 2 + i * k, h);
    s.lineTo(-l / 2 + (i + 1) * k, 0.05);
  }
  s.lineTo(l / 2, 0);
  return new T.ExtrudeGeometry(s, { depth: p, bevelEnabled: false }).translate(0, 0, -p / 2);
};

/* habille les quatre faces. Q(k,a,d) place un point sur la face k, à l'abscisse a et à la distance d du mur */
export function facade(f, b, S, { et, nf, w, h, c, pose, haut }) {
  const m = S.motif,
    COUL = [R, J, B, V, c];
  rep(4, (k) =>
    rep(et, (e) =>
      rep(nf, (i) => {
        const g = (i * 5 + e * 3 + k * 7 + b.id) % 11,
          P = pose(k, e, i),
          [X, Z, ry, l] = P(0, 0.07);
        f.bo(0.92 * l, 0.06, 0.15, "#fbfaf6", X, 0.9 + e, Z, ry);
        if (m == 0 && g % 4 == 1) {
          let [x, z] = P(0, 0.18);
          f.bo(0.9 * l, 0.05, 0.36, c, x, 0.9 + e, z, ry);
          [x, z] = P(0, 0.35);
          f.bo(0.9 * l, 0.26, 0.04, c, x, 0.92 + e, z, ry);
        } else if (m == 2) {
          const [x, z] = P(0.5, 0.14);
          f.bo(0.09, 0.86, 0.3, i % 2 ? BOIS : CR, x, 0.92 + e, z, ry);
        } else if (m == 3 && (i + e) % 2 == 0) {
          let [x, z] = P(0, 0.24);
          f.bo(1 * l, 0.07, 0.5, CR, x, 0.86 + e, z, ry);
          [x, z] = P(0, 0.46);
          f.bo(1 * l, 0.3, 0.05, c, x, 0.9 + e, z, ry);
          if (g < 5) {
            [x, z] = P(0.2, 0.3);
            f.bl(0.15, V2, x, 1.06 + e, z, 7);
          }
        } else if (m == 4) {
          const [x, z] = P(0, 0.045);
          f.bo(Math.min(0.9, (w - 0.5) / nf - 0.05) * l, 0.2, 0.07, COUL[(i + e * 2 + k) % 5], x, 0.68 + e, z, ry);
        } else if (m == 5 && g % 3 == 0) {
          const [x, z] = P(0, 0.1);
          for (const s of [-0.42, 0.42]) {
            const [u, v] = P(s * l, 0.09);
            f.bo(0.16, 0.7, 0.06, c, u, 0.96 + e, v, ry);
          }
          if (g == 3) f.bo(0.7 * l, 0.14, 0.16, MA, x, 0.88 + e, z, ry).bl(0.12, [R, J, RO][e % 3], x, 1.06 + e, z, 6);
        } else if (m == 6) {
          const [x, z] = P(0, 0.12);
          f.bo(1.02 * l, 0.05, 0.2, c, x, 1.72 + e, z, ry);
        }
      }),
    ),
  );
  /* le bandeau de chaque étage */
  rep(et, (e) => {
    const [L] = haut(e);
    f.bo(L + 0.14, 0.1, L + 0.14, m == 1 ? c : CR, 0, 0.82 + e, 0);
    if (m == 1 && e % 2) f.bo(L + 0.1, 0.06, L + 0.1, c, 0, 0.66 + e, 0);
  });
}
/* la cage d'escalier dépasse à l'angle, carrée ou ronde ; ou bien une cheminée */
export function tour(f, S, h, H, c) {
  const x = h - 0.25,
    z = -h + 0.25;
  if (S.tour == 1) {
    f.bo(1.25, H + 1.3, 1.25, S.mur, x, 0, z).bo(1.4, 0.16, 1.4, CR, x, H + 1.3, z);
    rep(Math.floor(H), (e) =>
      f.bo(0.08, 0.6, 0.5, "#6f8bb5", x + 0.63, 0.9 + e, z).bo(0.48, 0.6, 0.08, "#6f8bb5", x, 0.9 + e, z + 0.63),
    );
  } else if (S.tour == 2) {
    f.cy(0.78, H + 1.1, c, x, 0, z, 0.78, 16)
      .cy(0.88, 0.16, CR, x, H + 1.1, z, 0.88, 16)
      .cy(0.8, 0.55, c, x, H + 1.26, z, 0.02, 16);
  } else if (S.tour == 3) {
    f.cy(0.26, H + 2.2, "#b5532f", -h + 0.55, 0, z, 0.2, 10).cy(0.27, 0.2, BL, -h + 0.55, H + 1.7, z, 0.27, 10);
  }
}
/* ce qui se pose sur un toit, à côté du signe du service */
export function surToit(f, b, h, y, n, m) {
  const g = n % 4;
  if (b.k == "urg") return;
  if (g == 0)
    rep(3, (i) =>
      f
        .geo(new T.BoxGeometry(1.15, 0.05, 0.8), "#1c3a6b", -h + 1, y + 0.32, h - 0.9 - i * 1, 0, -0.42)
        .bo(1.1, 0.2, 0.06, "#9c9b95", -h + 1, y, h - 1.2 - i * 1),
    );
  else if (g == 1) {
    f.bo(1.5, 0.16, 2.6, MA, -h + 1.1, y, h - 1.6);
    rep(7, (i) =>
      f.bl(0.24 + (i % 3) * 0.07, [V, V2, "#6cc07a"][i % 3], -h + 0.7 + (i % 2) * 0.75, y + 0.3, h - 2.6 + i * 0.32, 7),
    );
  } else if (g == 2)
    f.cy(0.62, 0.9, "#a3a098", -h + 1.05, y + 0.55, h - 1.1, 0.62, 14)
      .cy(0.68, 0.3, "#8d8b85", -h + 1.05, y + 1.45, h - 1.1, 0.05, 14)
      .bo(0.09, 0.6, 0.09, FE, -h + 0.7, y, h - 0.8)
      .bo(0.09, 0.6, 0.09, FE, -h + 1.4, y, h - 0.8)
      .bo(0.09, 0.6, 0.09, FE, -h + 1.05, y, h - 1.5);
  else
    f.bo(0.3, 0.3, h * 1.5, "#c9c7bf", -h + 0.8, y + 0.12, 0).bo(1.2, 0.3, 0.3, "#c9c7bf", -h + 1.3, y + 0.12, h * 0.6);
}
/* un quai et un camion pour la logistique, un auvent pour les urgences, un porche pour l'école */
export function entree(f, b, h, D, c) {
  if (b.k == "urg")
    f.bo(3.6, 0.16, 1.35, R, 0, 1.15, h + 0.62)
      .bo(0.1, 1.15, 0.1, BL, -1.7, 0, h + 1.2)
      .bo(0.1, 1.15, 0.1, BL, 1.7, 0, h + 1.2)
      .bo(1.1, 0.12, 0.36, BL, 0, 1.32, h + 0.62)
      .bo(0.36, 0.12, 1.1, BL, 0, 1.32, h + 0.62);
  else if (b.k == "log") {
    f.bo(1.3, 0.95, 1.1, J, h - 0.7, 0.2, h + 0.1).bo(1.3, 0.5, 0.5, J, h - 0.7, 0.2, h + 0.75);
    for (const x of [-1.25, -0.15]) f.bo(0.85, 0.8, 0.1, "#8d8b85", x, 0.05, h + 0.03);
  } else if (b.k == "ifsi") {
    rep(4, (i) => f.cy(0.13, 1.5, BL, -1.2 + i * 0.8, 0.05, h + 0.3, 0.11, 10));
    f.geo(pignon(3.1, 0.75, 0.7), BL, 0, 1.6, h + 0.15);
  } else if (b.k == "mat") f.cy(0.62, 1.1, BL, h - 0.75, 0.05, h - 0.05, 0.62, 14);
}

/* ---------- le rivage raconte la ville : chaque trait tiré au sort a son îlot */
const terre = (q, r, x, z, c = "#8ec76f", co = "#a3a098") =>
  q.cy(r, 1.2, co, x, -1.65, z, r * 0.93, 16).cy(r * 0.93, 0.3, c, x, -0.47, z, r * 0.9, 16);
/* une maison : fenêtres à volets sur les quatre faces, porte, cheminée, gouttières. h : hauteur du mur */
export const maison = (q, x, z, l, h, p, mur, toit, ry = 0) => {
  const co = Math.cos(ry),
    si = Math.sin(ry),
    n = hach(x, z, 9),
    VO = ["#5b8f7a", "#8f3f26", "#3f6f8f", BL][(n * 4) | 0],
    o = (a, b) => [x + a * co + b * si, z - a * si + b * co],
    bo = (w, H, d, c, a, y, b) => {
      const [X, Z] = o(a, b);
      q.bo(w, H, d, c, X, y, Z, ry);
    };
  q.bo(l, h, p, mur, x, -0.2, z, ry).geo(pignon(l + 0.3, l * 0.45, p + 0.3), toit, x, h - 0.2, z, ry);
  bo(l + 0.06, 0.14, p + 0.06, "#b3ac9c", 0, -0.2, 0);
  bo(0.34, 0.62, 0.04, "#5b4630", -l * 0.22, -0.2, p / 2 + 0.02);
  bo(0.46, 0.05, 0.2, "#d9d7cd", -l * 0.22, -0.18, p / 2 + 0.12);
  for (let e = 0; e < (h > 2.3 ? 2 : 1); e++) {
    for (const s of [-1, 1]) {
      const y = 0.32 + e * 1.05;
      for (const a of e ? [-l * 0.22, l * 0.22] : s > 0 ? [l * 0.22] : [-l * 0.22, l * 0.22]) {
        bo(0.32, 0.4, 0.03, "#6f8bb5", a, y, s * (p / 2 + 0.012));
        bo(0.035, 0.4, 0.04, BL, a, y, s * (p / 2 + 0.014));
        for (const v of [-0.24, 0.24]) bo(0.13, 0.42, 0.04, VO, a + v, y - 0.01, s * (p / 2 + 0.015));
      }
      for (const b of [-p * 0.24, p * 0.24]) {
        bo(0.03, 0.4, 0.32, "#6f8bb5", s * (l / 2 + 0.012), y, b);
        bo(0.04, 0.4, 0.035, BL, s * (l / 2 + 0.014), y, b);
        for (const v of [-0.24, 0.24]) bo(0.04, 0.42, 0.13, VO, s * (l / 2 + 0.015), y - 0.01, b + v);
      }
    }
  }
  bo(0.26, 0.62, 0.26, "#b5532f", l * 0.26, h + l * 0.12, -p * 0.2);
  bo(0.32, 0.07, 0.32, "#d9d7cd", l * 0.26, h + l * 0.12 + 0.6, -p * 0.2);
  bo(0.05, 0.06, p + 0.32, "#a5a39b", l / 2 + 0.12, h - 0.24, 0);
  bo(0.05, 0.06, p + 0.32, "#a5a39b", -l / 2 - 0.12, h - 0.24, 0);
};
const pin = (q, x, z, s = 1) =>
  q
    .cy(0.1 * s, 0.8 * s, MA, x, -0.2, z, 0.08 * s, 6)
    .cy(0.75 * s, 1.1 * s, "#1b7350", x, 0.4 * s, z, 0.05, 8)
    .cy(0.55 * s, 0.9 * s, V, x, 1.1 * s, z, 0.02, 8);
export const RIVES = {
  plage: (q, x, z) => {
    terre(q, 5.6, x, z, "#ecd9a2", "#d9c287");
    rep(6, (i) => {
      const a = i * 1.05,
        X = x + Math.cos(a) * 3.4,
        Z = z + Math.sin(a) * 3.4;
      q.cy(0.05, 1.7, BL, X, -0.15, Z, 0.05, 6)
        .cy(1, 0.45, [R, J, CI, V2, RO, OR][i], X, 1.4, Z, 0.02, 10)
        .bo(0.6, 0.05, 1.4, [BL, RO, CI][i % 3], X + 0.7, -0.13, Z + 0.2, a);
    });
    q.bo(0.9, 0.1, 0.9, BL, x, 1.7, z).bo(0.8, 0.7, 0.1, R, x, 1.8, z - 0.4);
    for (const a of [-0.35, 0.35]) for (const b of [-0.35, 0.35]) q.bo(0.08, 1.9, 0.08, BL, x + a, -0.15, z + b);
  },
  usine: (q, x, z) => {
    q.bo(11, 1.4, 8, "#9a978f", x, -1.65, z);
    rep(14, (i) =>
      q.bo(
        2.2,
        0.85,
        0.95,
        [R, B, OR, V2, J, CI][(i * 5) % 6],
        x - 3.6 + (i % 4) * 2.35,
        -0.24 + (((i / 4) | 0) % 2) * 0.87,
        z - 2.6 + ((i / 8) | 0) * 1.4,
      ),
    );
    q.cy(0.7, 5.5, "#c9c7bf", x + 4, -0.2, z + 2, 0.5, 14)
      .cy(0.52, 0.7, R, x + 4, 4.4, z + 2, 0.5, 14)
      .cy(0.7, 4.2, "#c9c7bf", x + 2.2, -0.2, z + 2.4, 0.5, 14);
    for (const s of [-2.4, 2.4]) q.bo(0.3, 5, 0.3, J, x - 3 + s * 0.4, -0.2, z + 2.6);
    q.bo(7, 0.35, 0.4, J, x - 2.2, 4.7, z + 2.6).bo(0.9, 0.7, 0.8, R, x - 3, 4.1, z + 2.6);
  },
  age: (q, x, z) => {
    terre(q, 5.4, x, z);
    maison(q, x - 1.8, z - 1.6, 2.6, 1.7, 3.6, "#f3e6d0", TUILE, 0.3);
    maison(q, x + 2, z - 1.8, 2.2, 1.5, 2.6, BL, "#6f7f8c", -0.4);
    maison(q, x + 1.6, z + 2.2, 2, 1.4, 2.4, "#f1d5c6", TUILE, 1.2);
    q.bo(2.6, 0.06, 1.2, "#e2c98f", x - 1.6, -0.17, z + 2.2);
    rep(4, (i) => q.bl(0.12, "#55554f", x - 2.4 + i * 0.5, -0.04, z + 2 + (i % 2) * 0.4, 7));
    q.bo(1.2, 0.1, 0.4, BOIS, x - 1.6, 0.15, z + 3.3);
    pin(q, x - 3.8, z + 0.6);
    pin(q, x + 3.8, z + 0.6, 0.8);
  },
  desert: (q, x, z) => {
    terre(q, 4.6, x, z, "#b6c47a");
    maison(q, x, z - 0.6, 3, 1.8, 2.8, "#eee9dc", "#6f7f8c", 0.35);
    q.bo(1.5, 0.7, 0.08, R, x + 1.7, 0.4, z + 2.1, 0.35).bo(0.08, 1, 0.08, FE, x + 1.7, -0.2, z + 2, 0.35);
    pin(q, x - 2.8, z + 1.4, 1.1);
    pin(q, x + 2.9, z - 1.6, 0.9);
  },
  fac: (q, x, z) => {
    terre(q, 5.4, x, z);
    q.bo(5.4, 2, 2.6, "#f3f0e6", x, -0.2, z - 0.8)
      .bo(5.7, 0.2, 2.9, BL, x, 1.8, z - 0.8)
      .cy(1.15, 0.6, "#f3f0e6", x, 2, z - 0.8, 1.15, 18)
      .geo(new T.SphereGeometry(1.1, 18, 9, 0, 6.3, 0, 1.57), V2, x, 2.6, z - 0.8);
    rep(6, (i) => q.cy(0.13, 1.7, BL, x - 1.8 + i * 0.72, -0.2, z + 0.8, 0.11, 10));
    q.geo(pignon(4.4, 0.8, 0.7), BL, x, 1.55, z + 0.75).bo(2, 0.05, 3, "#e2c98f", x, -0.17, z + 2.8);
    pin(q, x - 3.9, z + 1.4, 0.9);
    pin(q, x + 3.9, z + 1.4, 0.9);
  },
  ouvrages: (q, x, z) => {
    rep(5, (i) =>
      terre(q, 1.4 + (i % 3) * 0.8, x + Math.cos(i * 1.3) * 3.4, z + Math.sin(i * 1.3) * 3.2, "#7f9f5a", "#6f7a5c"),
    );
    rep(34, (i) => {
      const a = i * 2.4,
        d = 1.4 + (i % 7) * 0.5;
      q.cy(0.05, 1 + (i % 4) * 0.3, "#8a9a4a", x + Math.cos(a) * d, -0.4, z + Math.sin(a) * d, 0.03, 5).cy(
        0.09,
        0.32,
        MA,
        x + Math.cos(a) * d,
        0.55 + (i % 4) * 0.3,
        z + Math.sin(a) * d,
        0.09,
        6,
      );
    });
    q.bo(1.4, 0.12, 5, BOIS, x, 0.02, z, 0.6);
  },
};
/* au bout du pont, Port-Clair : des maisons, une église, un marché */
/* les rues : trottoirs, lampadaires, arbres, voitures garées, potagers */
const rues = (q, x, z) => {
  for (const s of [-1, 1]) q.bo(0.7, 0.12, 29.94, "#c9c7bf", x + s * 3.55, -0.12, z + 15);
  rep(9, (i) => q.bo(0.12, 0.02, 1.5, BL, x, -0.035, z + 2 + i * 3.3));
  for (const s of [-1, 1])
    rep(5, (i) => {
      const Z = z + 3 + i * 6;
      q.cy(0.05, 2, FE, x + s * 3.6, 0, Z, 0.04, 6)
        .bo(0.4, 0.08, 0.2, FE, x + s * 3.4, 2, Z)
        .bl(0.12, "#fff1c4", x + s * 3.3, 1.95, Z, 8, 1);
    });
  rep(26, (i) => {
    const X = x - 29 + i * 2.3;
    if (Math.abs(X - x) < 4.4) return;
    q.cy(0.09, 0.7, MA, X, -0.2, z + 11.1 + (i % 2) * 3.7, 0.07, 6).bl(
      0.5 + hach(i, 31) * 0.25,
      [V, V2, "#6cc07a"][i % 3],
      X,
      0.95,
      z + 11.1 + (i % 2) * 3.7,
      9,
    );
  });
  rep(7, (i) => {
    const X = x - 24 + i * 8;
    if (Math.abs(X - x) < 5) return;
    q.bo(0.8, 0.34, 1.7, [R, CI, "#e9e8e4", J, B][i % 5], X, 0.02, z + 12.2, 1.57).bo(
      0.7,
      0.3,
      0.9,
      "#6f8bb5",
      X,
      0.34,
      z + 12.2,
      1.57,
    );
  });
  rep(4, (k) => {
    const X = x + [-28, -18, 14, 26][k],
      Z = z + 26.5;
    rep(4, (j) => {
      q.bo(2.6, 0.06, 0.4, "#8a6a45", X, -0.13, Z - j * 0.7);
      rep(6, (m) => q.bl(0.12, j % 2 ? V2 : "#8ec76f", X - 1.1 + m * 0.44, 0.02, Z - j * 0.7, 6));
    });
  });
};
export function bourg(q, x, z) {
  rues(q, x, z);
  q.bo(64, 1.3, 30, "#a3a098", x, -1.6, z + 15)
    .bo(63.6, 0.2, 29.6, "#93c070", x, -0.32, z + 15)
    .bo(6.4, 0.08, 29.97, "#77787c", x, -0.12, z + 15)
    .bo(52, 0.08, 3, "#77787c", x, -0.13, z + 13);
  const MU = ["#f3e6d0", "#f1d5c6", BL, "#dfe7ea", "#f0dc9a", "#e6b8a2", "#cfdcc4"],
    TO = [TUILE, "#8f3f26", "#6f7f8c", "#c9764f"];
  rep(40, (i) => {
    const c = i % 10,
      l = (i / 10) | 0,
      X = x + (c < 5 ? -26 + c * 4.9 : 4.4 + (c - 5) * 4.9) + hach(i, 1) * 0.9,
      Z = z + 3 + [0, 5.6, 14, 20][l] + hach(i, 2) * 1.1;
    if (i == 14) return;
    if (hach(i, 4) < 0.13) {
      q.cy(0.13, 1.1, MA, X, -0.2, Z, 0.1, 6).bl(1, V, X, 1.6, Z, 9);
      return;
    }
    maison(
      q,
      X,
      Z,
      2 + hach(i, 3) * 1.1,
      1.5 + hach(i, 5) * 1.7,
      2.4 + hach(i, 6) * 1.2,
      MU[i % 7],
      TO[(i * 3) % 4],
      hach(i, 7) < 0.4 ? 1.57 : 0,
    );
  });
  q.bo(2.6, 2.8, 4.4, "#efe6d2", x - 6.2, -0.2, z + 8.8)
    .geo(pignon(2.9, 1.5, 4.6), "#6f7f8c", x - 6.2, 2.6, z + 8.8)
    .bo(1.7, 5.4, 1.7, "#efe6d2", x - 6.2, -0.2, z + 11.6)
    .geo(new T.ConeGeometry(1.25, 2.6, 4), "#6f7f8c", x - 6.2, 6.5, z + 11.6, 0.785);
  rep(5, (i) =>
    q
      .bo(1.5, 0.08, 1.1, [R, J, V2, CI, RO][i], x + 4 + i * 2, 1.05, z + 10.6)
      .cy(0.05, 1.2, FE, x + 3.4 + i * 2, -0.15, z + 10.6, 0.05, 5)
      .cy(0.05, 1.2, FE, x + 4.6 + i * 2, -0.15, z + 10.6, 0.05, 5)
      .bo(1.2, 0.4, 0.7, BOIS, x + 4 + i * 2, -0.15, z + 10.6),
  );
}

/* ---------- les silhouettes : une allure tirée du numéro de la personne, stable d'une image à l'autre */
export const CHEV = ["#1e1512", "#3a2418", "#6b3f22", "#b5651d", "#d8b36a", "#d2d1cc", "#f2f1ec", "#8c2f1b"],
  TEINT = ["#f3cfae", "#e8b28c", "#d29a6c", "#a86f47", "#7a4a2f", "#4f2f20"],
  HABIT = [
    "#7fb2d9",
    "#f2a7c0",
    "#f0b91e",
    "#4fae88",
    "#e9e4d6",
    "#c2409a",
    "#5b9bcf",
    "#d9662a",
    "#8f7fc4",
    "#c22d25",
    "#3f6f8f",
    "#a3b18a",
  ];
export const allure = (id, k) => {
  const h = (n) => hach(id, n, 3),
    petit = k == "enfant",
    age = !petit && (k == "chute" || h(1) < 0.28);
  return {
    h: petit ? 0.56 + h(2) * 0.2 : 0.86 + h(2) * 0.3 - (!k && h(9) < 0.1 ? 0.3 : 0),
    t: TEINT[(h(3) * 6) | 0],
    c: age ? CHEV[5 + ((h(4) * 2) | 0)] : CHEV[(h(4) * 5) | 0],
    v: HABIT[(h(5) * 12) | 0],
    long: h(6) < 0.45,
    robe: h(7) < 0.3,
    canne: age && h(8) < 0.45,
    l: h(10),
  };
};

/* Les quartiers des voies, dessinés (règles : quartiers.js). Même repère que js/couronnes.js : le centre en 0, l'entrée vers +z, un étage mesure 1, 6,3 de côté.
   n : le niveau, de 1 à 3. Chaque niveau ajoute un bâtiment sans déplacer les autres. s : l'état, 0 solide, 1 des cartons, 2 lumières éteintes, 3 sous une autre enseigne */
import * as T from "./trois.js";
import { rep, R, B, J, V, V2, BL, FE, OR, CI, MA, RO, Lot } from "./formes.js";
const G = "#8d8b85",
  BOIS = "#c98d63",
  BOIS2 = "#a8703f",
  VTF = "#4d7ba3",
  CLA = "#f5dc9a",
  ALU = "#dfe3e6",
  BET = "#d5d1c6",
  EAU = "#5f9fbf",
  NUIT = "#3a4750";
export const NIVF = {
  q_rech: [2, 2, 3, 4],
  q_spec: [2, 2, 3, 5],
  q_prox: [1, 1, 2, 2],
  q_urge: [1, 1, 2, 3],
  q_parc: [1, 1, 1, 2],
  q_eco: [1, 1, 2, 2],
};
/* la hauteur du cadre, pour les images des fiches */ export const HTF = {
  q_rech: [3, 3, 3.4, 4.4],
  q_spec: [3, 3, 3.4, 6.8],
  q_prox: [2.6, 2.6, 3, 3.4],
  q_urge: [2.4, 2.4, 3.8, 4.2],
  q_parc: [2.2, 2.2, 2.4, 2.8],
  q_eco: [2.4, 2.4, 4.2, 4.2],
};
const sombre = (Q) => !!Q && Q[0] == 2;
/* une aile : murs, étages, vraies fenêtres avec appui et meneau sur les quatre faces, acrotère */
const aile = (q, Q, x, z, l, p, n, mur, c, o = {}) => {
  const y0 = o.y || 0.05,
    h = n,
    off = sombre(Q);
  (o.bq ? q.bq : o.pn ? q.pn : q).bo(l, h, p, mur, x, y0, z);
  q.bo(l + 0.08, 0.14, p + 0.08, "#bdb7a8", x, y0, z);
  const face = (w, X, Z, ry) => {
    const k = Math.max(1, Math.round(w / 0.72)),
      pas = w / k,
      co = Math.cos(ry),
      si = Math.sin(ry);
    rep(n, (e) =>
      rep(k, (i) => {
        const a = -w / 2 + pas * (i + 0.5);
        if (o.porte != null && !e && !ry && Math.abs(a + X - o.porte) < 0.5) return;
        const px = X + a * co,
          pz = Z - a * si,
          nx = si,
          nz = co,
          lit = !off && (i * 7 + e * 5 + ((x * 3) | 0)) % 5 < 2,
          y = y0 + e + 0.3;
        q.bo(0.5, 0.52, 0.05, off ? NUIT : lit ? CLA : VTF, px + nx * 0.01, y, pz + nz * 0.01, ry, lit ? 1 : 0)
          .bo(0.03, 0.52, 0.07, BL, px + nx * 0.015, y, pz + nz * 0.015, ry)
          .bo(0.56, 0.05, 0.12, BL, px + nx * 0.03, y - 0.05, pz + nz * 0.03, ry)
          .bo(0.56, 0.04, 0.09, c, px + nx * 0.03, y + 0.53, pz + nz * 0.03, ry);
        if (off && (i + e) % 3 == 0)
          q.geo(new T.BoxGeometry(0.58, 0.09, 0.03), BOIS2, px + nx * 0.05, y + 0.26, pz + nz * 0.05, ry, 0, 0.5).geo(
            new T.BoxGeometry(0.58, 0.09, 0.03),
            BOIS2,
            px + nx * 0.05,
            y + 0.26,
            pz + nz * 0.05,
            ry,
            0,
            -0.5,
          );
      }),
    );
  };
  face(l, x, z + p / 2, 0);
  face(p, x + l / 2, z, Math.PI / 2);
  face(l, x, z - p / 2, Math.PI);
  face(p, x - l / 2, z, -Math.PI / 2);
  rep(n - 1, (e) => q.bo(l + 0.06, 0.06, p + 0.06, o.ba || c, x, y0 + e + 1, z));
  return o.nu ? y0 + h : q.toitP(x, y0 + h, z, l, p, o.ac || ALU);
};
const allee = (q, ...L) => {
  for (const [x, z, l, p] of L) q.bo(l, 0.025, p, "#e6d8b6", x, 0.05, z);
};
const verre = (q, Q, x, y, z, l, h, p, c = BL, lum = 1) => {
  const off = sombre(Q);
  q.bo(l, h, p, off ? NUIT : "#9cc7dd", x, y, z);
  if (!off && lum) q.bo(l * 0.8, 0.05, p * 0.8, CLA, x, y + h - 0.12, z, 0, 1);
  const a = Math.max(2, Math.round(l / 0.55)),
    b = Math.max(2, Math.round(p / 0.55));
  rep(a + 1, (i) => {
    for (const s of [-1, 1]) q.bo(0.05, h, 0.05, c, x - l / 2 + (i * l) / a, y, z + (s * p) / 2);
  });
  rep(b + 1, (i) => {
    for (const s of [-1, 1]) q.bo(0.05, h, 0.05, c, x + (s * l) / 2, y, z - p / 2 + (i * p) / b);
  });
  q.bo(l + 0.06, 0.05, p + 0.06, c, x, y + h * 0.5, z).bo(l + 0.08, 0.07, p + 0.08, c, x, y + h, z);
};
const voiture = (q, x, z, c, ry = 0, lg = 0) => {
  const l = new Lot();
  l.bo(0.74, 0.34, 1.6, c, 0, 0.14, 0)
    .bo(0.68, 0.3, lg ? 1.15 : 0.9, lg ? c : "#33506e", 0, 0.48, lg ? -0.18 : -0.08)
    .bo(0.7, 0.2, 0.06, "#33506e", 0, 0.52, lg ? 0.41 : 0.38);
  for (const a of [-0.34, 0.34])
    for (const b of [-0.5, 0.5]) l.geo(new T.CylinderGeometry(0.16, 0.16, 0.1, 10), FE, a, 0.16, b, 0, 0, 1.571);
  for (const a of [-0.24, 0.24]) l.bo(0.13, 0.07, 0.03, "#fff1c4", a, 0.3, 0.81).bo(0.13, 0.07, 0.03, R, a, 0.3, -0.81);
  q.mob.push({
    l,
    j: 0,
    f: (o) => {
      o.position.set(x, 0.05, z);
      o.rotation.y = ry;
    },
  });
};
const gyro = (q, x, y, z) => {
  const l = new Lot();
  l.bo(0.3, 0.09, 0.12, "#3d8bff", 0, 0, 0, 0, 1);
  q.mob.push({
    l,
    j: 0,
    f: (o, t) => {
      o.position.set(x, y, z);
      o.visible = Math.sin(t * 6 + x) > -0.2;
    },
  });
};
export const FAUBOURGS = ({ sol }) => ({
  /* ---------- la recherche : le laboratoire, l'amphithéâtre rond, puis la tour et sa coupole ; un atome tourne sur la place */
  q_rech(q, n, c, Q) {
    sol(q, "#dcd8cf");
    allee(q, [0, 1.9, 1, 2.4], [-0.3, 0.55, 5.2, 0.5]);
    const y = aile(q, Q, -1.55, -1.55, 2.9, 2.4, 2, "#f3efe6", c, { porte: -1.55, ba: "#b9a8d6" });
    q.porte(-1.55, -0.34, 0.8, 0.9, c);
    q.bo(1.3, 0.08, 0.6, c, -1.55, 1.1, -0.1);
    q.nom("Laboratoires", c, -1.55, 1.42, -0.29, 1.7);
    rep(3, (i) =>
      q
        .cy(0.13, 0.75, ALU, -2.5 + i * 0.42, y, -2.1, 0.1, 10)
        .cy(0.18, 0.05, G, -2.5 + i * 0.42, y + 0.75, -2.1, 0.18, 10),
    );
    q.climat(-0.75, y, -1.5, 0.8);
    verre(q, Q, -2.1, y, -1.1, 1.1, 0.55, 0.7, "#e8e4da", 1);
    rep(4, (i) => q.bl(0.1, i % 2 ? "#4f9f5c" : "#3f8a5a", -2.45 + i * 0.24, y + 0.14, -1.1, 6));
    if (n > 1) {
      /* l'amphithéâtre : un tambour de verre, des lames de bois, un toit en disque */ const X = 1.75,
        Z = -1.65,
        off = sombre(Q);
      q.cy(1.2, 1.5, off ? NUIT : "#9cc7dd", X, 0.05, Z, 1.2, 28);
      rep(28, (i) => {
        const a = i * 0.2244;
        q.geo(
          new T.BoxGeometry(0.05, 1.5, 0.16),
          i % 7 == 0 ? c : BOIS,
          X + Math.sin(a) * 1.24,
          0.8,
          Z + Math.cos(a) * 1.24,
          a,
        );
      });
      q.cy(1.42, 0.14, BL, X, 1.55, Z, 1.42, 30)
        .cy(1.2, 0.04, q.nei ? "#f4f7fb" : "#b9b7af", X, 1.69, Z, 1.2, 28)
        .cy(0.5, 0.22, BET, X, 1.69, Z, 0.5, 18)
        .cy(0.42, 0.05, CLA, X, 1.9, Z, 0.42, 18, off ? 0 : 1);
      q.bo(0.7, 1, 0.6, c, X, 0.05, Z + 1.15).bo(0.5, 0.8, 0.64, "#a9d3e6", X, 0.05, Z + 1.16);
      q.bo(0.65, 0.5, 0.5, "#cfe3ee", 0.02, 1.05, -1.55)
        .bo(0.7, 0.06, 0.55, BL, 0.02, 1, -1.55)
        .bo(0.7, 0.06, 0.55, BL, 0.02, 1.55, -1.55);
    }
    if (n > 2) {
      /* la tour d'observation, sa coupole ouverte suit le ciel */ const X = -2.35,
        Z = 1.75;
      aile(q, Q, X, Z, 1.25, 1.25, 3, "#efe9f5", c, { nu: 1, ba: c });
      q.cy(0.72, 0.3, BL, X, 3.05, Z, 0.72, 22).geo(
        new T.SphereGeometry(0.68, 20, 12, 0, 6.283, 0, 1.571),
        "#dfe3e6",
        X,
        3.35,
        Z,
      );
      const l = new Lot();
      l.bo(0.2, 0.68, 0.72, "#2b3350", 0, 0, 0.3).cy(0.1, 0.75, G, 0, 0.15, 0.25, 0.13, 10);
      q.mob.push({
        l,
        j: 0,
        f: (o, t) => {
          o.position.set(X, 3.35, Z);
          o.rotation.y = t * 0.12;
        },
      });
      q.bo(0.28, 0.5, 1.5, "#cfe3ee", -2.35, 1.1, 0.35).bo(0.34, 0.06, 1.55, BL, -2.35, 1.6, 0.35);
    }
    /* la place, l'atome */ q.cy(0.55, 0.22, BET, 0.55, 0.05, 1.45, 0.5, 18);
    {
      const l = new Lot();
      l.bl(0.15, c, 0, 0, 0, 12);
      rep(3, (i) => l.geo(new T.TorusGeometry(0.5, 0.022, 6, 34), [J, B, R][i], 0, 0, 0, i * 1.047, 1.571 - 0.35));
      rep(3, (i) =>
        l.bl(0.06, [J, B, R][i], Math.cos(i * 2.1) * 0.5, Math.sin(i * 1.9) * 0.18, Math.sin(i * 2.1) * 0.5, 8),
      );
      q.mob.push({
        l,
        j: 0,
        f: (o, t) => {
          o.position.set(0.55, 0.95, 1.45);
          o.rotation.set(0.3, t * 0.5, Math.sin(t * 0.4) * 0.2);
        },
      });
    }
    q.banc(1.65, 0.95)
      .banc(1.65, 2, Math.PI)
      .arbre(2.55, 1.05, 0.8)
      .arbre(2.5, 2.45, 0.9)
      .lampe(-0.75, 2.3)
      .velos(0.35, 2.75, 5)
      .fleurs(1.7, 2.75, 1.5);
    q.marche(
      [
        [0, 3],
        [0, 0.8],
        [-1.5, 0.2],
      ],
      3,
      0.34,
      { b: BL, st: 1 },
    )
      .marche(
        [
          [1.75, -0.2],
          [1.2, 0.6],
          [-1.2, 0.55],
        ],
        8,
        0.3,
        { b: BL },
      )
      .dehors((l) => q.perso(l, 1.65, 1.05, 0, 2, { assis: 1, b: BL }).perso(l, 1.9, 1.05, 0, 5, { assis: 1 }));
  },
  /* ---------- la spécialité : l'aile d'accueil, le plateau technique, puis la tour et son emblème : ruban, cœur ou berceau */
  q_spec(q, n, c, Q) {
    sol(q, "#dbd6cc");
    allee(q, [0.2, 2.2, 1.1, 1.9], [0, 1.05, 5.4, 0.6]);
    const sp = Q?.[3] || "cancer";
    const y = aile(q, Q, 0.9, -0.35, 3.5, 1.7, 2, "#faf6f0", c, { porte: 0.9, ba: "#e9c4dc" });
    q.porte(0.9, 0.51, 1, 0.95, c);
    q.bo(1.9, 0.1, 0.95, c, 0.9, 1.08, 0.95);
    for (const s of [-1, 1]) q.cy(0.05, 1.03, ALU, 0.9 + s * 0.82, 0.05, 1.32, 0.05, 8);
    q.nom(
      { cancer: "Cancérologie", coeur: "Cardiologie", mere: "Mère et enfant" }[sp] || "Pôle",
      c,
      0.9,
      1.38,
      1.44,
      1.9,
    );
    q.climat(1.9, y, -0.5, 0.9);
    q.herbe(1.5, 0.1, 0.9, 0.3, y, -0.35);
    rep(4, (i) => q.bl(0.13, q.nei ? "#f1f5f8" : "#4f9f5c", -0.2 + i * 0.34, y + 0.15, -0.35 + (i % 2) * 0.2, 7));
    if (n > 1) {
      /* le plateau technique : une boîte plissée, ses groupes de froid, son quai */ const Y = aile(
        q,
        Q,
        -1.9,
        -1.95,
        2.3,
        1.9,
        2,
        "#d9d4de",
        "#8a7f99",
        { ba: "#b9a9c6" },
      );
      rep(12, (i) => q.bo(0.05, 1.85, 0.06, "#efeaf2", -3 + i * 0.2, 0.15, -0.98));
      for (const X of [-2.45, -1.45]) {
        q.cy(0.34, 0.42, "#e9edf0", X, Y, -2.05, 0.34, 16).cy(0.3, 0.05, FE, X, Y + 0.42, -2.05, 0.3, 16);
        const l = new Lot();
        rep(3, (i) => l.bo(0.5, 0.02, 0.08, G, 0, 0, 0, i * 1.047));
        q.mob.push({
          l,
          j: 0,
          f: (o, t) => {
            o.position.set(X, Y + 0.49, -2.05);
            o.rotation.y = t * 3;
          },
        });
      }
      q.bo(0.7, 0.55, 0.3, "#cfe3ee", -0.75, 1.1, -1.3).bo(1.3, 0.06, 0.3, BL, -0.8, 1.05, -1.3);
    }
    if (n > 2) {
      /* la tour de consultation, en retrait, et le grand emblème */ const Y = aile(
        q,
        Q,
        1.75,
        -2.25,
        1.9,
        1.6,
        5,
        "#f6e6ef",
        c,
        { pn: 0, ba: c },
      );
      q.bo(1.95, 0.5, 1.65, "#9cc7dd", 1.75, Y, -2.25).bo(2.1, 0.1, 1.8, BL, 1.75, Y + 0.5, -2.25);
      const l = new Lot(),
        k = sombre(Q) ? G : c;
      if (sp == "coeur") {
        l.bl(0.3, k, -0.22, 0.2, 0, 14)
          .bl(0.3, k, 0.22, 0.2, 0, 14)
          .geo(new T.ConeGeometry(0.5, 0.75, 4), k, 0, -0.3, 0, 0.785, Math.PI);
      } else if (sp == "mere")
        l.bl(0.26, k, -0.16, 0.42, 0, 14)
          .cy(0.3, 0.6, k, -0.16, -0.4, 0, 0.18, 14)
          .bl(0.16, BL, 0.3, 0.02, 0.1, 12)
          .cy(0.18, 0.34, BL, 0.3, -0.4, 0.1, 0.1, 12);
      else
        l.to(0.24, 0.08, k, 0, 0.32, 0)
          .geo(new T.BoxGeometry(0.14, 0.85, 0.1), k, -0.17, -0.2, 0, 0, 0, -0.42)
          .geo(new T.BoxGeometry(0.14, 0.85, 0.1), k, 0.17, -0.2, 0.03, 0, 0, 0.42);
      q.mob.push({
        l,
        j: 0,
        f: (o, t) => {
          o.position.set(1.75, Y + 1.4, -2.25);
          o.rotation.y = t * 0.45;
        },
      });
    }
    /* le jardin d'attente et la dépose */ q.buis(-1.7, 1.6, 2.2)
      .buis(-1.7, 2.85, 2.2)
      .banc(-2.2, 2.25)
      .banc(-1.2, 2.25)
      .arbre(-2.8, 0.35, 0.95)
      .arbre(-0.65, 2.5, 0.75)
      .arbre(2.75, 1.35, 0.8)
      .fleurs(1.9, 1.55, 1.1)
      .lampe(1.2, 2.7);
    q.depose(2.2, 3.6, 2.35, "#e9edf0", { vsl: 1 });
    q.marche(
      [
        [0.2, 3],
        [0.3, 1.4],
        [0.9, 0.9],
      ],
      4,
      0.27,
      { vx: 1, canne: 1 },
    )
      .marche(
        [
          [-2.6, 1.05],
          [0.9, 1.05],
        ],
        7,
        0.36,
        { b: BL, st: 1 },
      )
      .dehors((l) => q.perso(l, -2.2, 2.32, 0, 6, { assis: 1 }).perso(l, -1.2, 2.32, 0, 9, { assis: 1, vx: 1 }));
  },
  /* ---------- la proximité : une maison de village, la pharmacie et sa croix, puis la halle et l'horloge ; le marché sur la place */
  q_prox(q, n, c, Q) {
    sol(q, "#e0d3b4");
    q.cy(1.15, 0.03, "#cbb98f", 0.1, 0.045, 1.35, 1.15, 26);
    rep(12, (i) => {
      const a = i * 0.5236;
      q.bo(0.1, 0.012, 0.5, "#b9a67c", 0.1 + Math.sin(a) * 0.85, 0.076, 1.35 + Math.cos(a) * 0.85, a);
    });
    aile(q, Q, -1.75, -1.4, 2.3, 1.8, 1, "#f3e2c4", c, { nu: 1, porte: -1.75 });
    q.toitT(-1.75, 1.05, -1.4, 2.3, 1.8, 0.8, "#f3e2c4");
    q.porte(-1.75, -0.49, 0.7, 0.85, c);
    q.bo(0.28, 0.6, 0.28, "#c96b4a", -1.1, 1.5, -1.75).bo(0.34, 0.06, 0.34, G, -1.1, 2.1, -1.75);
    q.nom("Sans rendez-vous", c, -1.75, 1.2, -0.46, 1.9);
    rep(5, (i) => q.geo(new T.BoxGeometry(0.38, 0.035, 0.5), i % 2 ? BL : c, -2.5 + i * 0.38, 1.02, -0.25, 0, 0.35));
    if (n > 1) {
      aile(q, Q, 1.35, -1.75, 1.9, 1.5, 2, "#f7d9c6", "#197754", { nu: 1, porte: 1.35 });
      q.toitT(1.35, 2.05, -1.75, 1.9, 1.5, 0.7, "#f7d9c6", "#8a5a4a");
      q.porte(1.35, -0.99, 0.62, 0.85, "#197754");
      q.nom("Pharmacie", "#197754", 1.35, 1.2, -0.96, 1.3);
      const l = new Lot(),
        k = sombre(Q) ? G : "#2fb36b";
      l.bo(0.5, 0.16, 0.07, k, 0, -0.08, 0, 0, 1).bo(0.16, 0.5, 0.07, k, 0, -0.25, 0, 0, 1);
      q.mob.push({
        l,
        j: 0,
        f: (o, t) => {
          o.position.set(2.2, 1.55, -0.72);
          o.rotation.y = 0.785;
          o.scale.setScalar(0.9 + Math.sin(t * 3) * 0.1);
        },
      });
    }
    if (n > 2) {
      /* la halle ouverte, sa charpente, son horloge */ const X = 2.15,
        Z = 1.1;
      for (const a of [-0.65, 0.65])
        for (const b of [-0.95, 0, 0.95]) q.bo(0.11, 1.15, 0.11, BOIS2, X + a, 0.05, Z + b);
      q.toitT(X, 1.2, Z, 1.5, 2.2, 0.65, BOIS, "#4f9a86", 1);
      q.bo(0.5, 1.1, 0.5, "#f3e6cf", X, 1.5, Z).geo(
        new T.ConeGeometry(0.5, 0.5, 4),
        q.tt("#4f9a86"),
        X,
        2.85,
        Z,
        0.785,
      );
      q.cy(0.01, 0.01, BL, X, 2, Z);
      {
        const l = new Lot();
        l.geo(new T.CylinderGeometry(0.19, 0.19, 0.03, 18), BL, 0, 0, 0, 0, 1.571).geo(
          new T.CylinderGeometry(0.21, 0.21, 0.02, 18),
          FE,
          0,
          0,
          -0.01,
          0,
          1.571,
        );
        q.mob.push({ l, j: 0, f: (o) => o.position.set(X, 2.2, Z + 0.27) });
        const m = new Lot();
        m.bo(0.025, 0.15, 0.02, FE, 0, 0, 0);
        q.mob.push({
          l: m,
          j: 1,
          f: (o, t) => {
            o.position.set(X, 2.2, Z + 0.3);
            o.rotation.z = -t * 0.3;
          },
        });
      }
      rep(2, (i) => {
        q.bo(0.9, 0.35, 0.42, BOIS, X, 0.05, Z - 0.5 + i * 1);
        rep(6, (j) =>
          q.bl(
            0.07,
            [R, OR, V2, J][(i + j) % 4],
            X - 0.35 + (j % 3) * 0.33,
            0.44,
            Z - 0.6 + i + ((j / 3) | 0) * 0.18,
            6,
          ),
        );
      });
    }
    /* le marché, la fontaine, les voisins */ q.cy(0.42, 0.24, BET, 0.1, 0.05, 1.35, 0.42, 16)
      .cy(0.34, 0.03, EAU, 0.1, 0.27, 1.35, 0.34, 16)
      .cy(0.06, 0.45, BET, 0.1, 0.28, 1.35, 0.05, 8);
    {
      const l = new Lot();
      rep(6, (i) => l.bl(0.035, "#d8eef6", Math.cos(i * 1.05) * 0.16, -0.06, Math.sin(i * 1.05) * 0.16, 5));
      l.bl(0.06, "#d8eef6", 0, 0.02, 0, 6);
      q.mob.push({
        l,
        j: 1,
        f: (o, t) => {
          o.position.set(0.1, 0.78 + Math.sin(t * 5) * 0.04, 1.35);
        },
      });
    }
    rep(2, (i) => {
      const X = -2.45,
        Z = 1 + i * 1.15,
        k = [OR, CI][i];
      q.bo(0.8, 0.34, 0.75, BOIS, X, 0.05, Z);
      for (const a of [-0.38, 0.38])
        q.bo(0.04, 1.05, 0.04, FE, X + 0.38, 0.05, Z + a).bo(0.04, 1.2, 0.04, FE, X - 0.38, 0.05, Z + a);
      rep(5, (j) =>
        q.geo(new T.BoxGeometry(0.95, 0.03, 0.18), j % 2 ? BL : k, X, 1.16, Z - 0.37 + j * 0.185, 0, 0, -0.16),
      );
      rep(8, (j) =>
        q.bl(0.07, [R, J, V2, OR][(j + i) % 4], X - 0.25 + (j % 4) * 0.17, 0.43, Z - 0.15 + (j >> 2) * 0.25, 6),
      );
    });
    q.banc(-0.9, 2.6, Math.PI).banc(1.1, 2.6, Math.PI).arbre(-0.95, 0.35, 0.85).arbre(0.55, 0.1, 0.75).lampe(-1.2, 1.9);
    q.marche(
      [
        [0.1, 3],
        [-0.9, 1.4],
        [-1.75, -0.1],
      ],
      2,
      0.25,
      { vx: 1, canne: 1 },
    )
      .marche(
        [
          [-1.7, 1.1],
          [-0.6, 2.1],
          [1, 2.1],
        ],
        6,
        0.32,
        { sac: 1 },
      )
      .marche(
        [
          [1.35, -0.6],
          [1.1, 0.6],
          [0.9, 2],
        ],
        9,
        0.34,
        { e: 0.72 },
      )
      .dehors((l) =>
        q
          .perso(l, -0.9, 2.52, Math.PI, 1, { assis: 1, vx: 1 })
          .perso(l, -2, 1.05, -1.57, 4, { b: V2 })
          .perso(l, -1.95, 2.2, -1.57, 8, { sac: 1 }),
      );
  },
  /* ---------- les secours : deux garages, la tour d'exercice, puis la salle de crise vitrée et son mât ; une équipe s'entraîne */
  q_urge(q, n, c, Q) {
    sol(q, "#c9c7c1");
    for (const x of [-2.1, -0.7])
      q.bo(0.05, 0.012, 2.6, J, x - 0.68, 0.052, 1.2).bo(0.05, 0.012, 2.6, J, x + 0.68, 0.052, 1.2);
    const y = aile(q, Q, -1.4, -1.75, 3.1, 2, 1, "#f3f1ec", c, { nu: 1, porte: -99 });
    q.bo(3.2, 0.45, 2.1, c, -1.4, 1.05, -1.75);
    q.toitP(-1.4, 1.5, -1.75, 3.1, 2, "#e9c9c4");
    for (const x of [-2.1, -0.7]) {
      q.bo(1.1, 0.95, 0.1, NUIT, x, 0.05, -0.74).bo(1.2, 0.08, 0.14, BL, x, 1, -0.73);
      rep(3, (e) => q.bo(1.1, 0.03, 0.13, ALU, x, 0.75 + e * 0.1, -0.72));
    }
    q.nom("Secours", c, -1.4, 1.27, -0.68, 1.6);
    voiture(q, -2.1, 0.45, BL, 0, 1);
    gyro(q, -2.1, 0.9, 0.55);
    q.bo(0.5, 0.06, 0.2, c, -2.1, 0.45, 1.28);
    if (n > 1) {
      /* la tour d'exercice : briques, échelle, une silhouette descend en rappel */ q.bq.bo(
        1.25,
        3,
        1.25,
        "#b5583c",
        1.15,
        0.05,
        -1.95,
      );
      rep(3, (e) => {
        q.bo(
          0.62,
          0.62,
          0.06,
          sombre(Q) ? NUIT : e == 1 ? CLA : VTF,
          1.15,
          0.35 + e,
          -1.33,
          0,
          e == 1 && !sombre(Q) ? 1 : 0,
        ).bo(1.35, 0.09, 1.35, BET, 1.15, 0.98 + e, -1.95);
      });
      q.bo(1.45, 0.1, 1.45, BET, 1.15, 3.05, -1.95);
      for (const a of [-0.65, 0.65]) for (const b of [-0.65, 0.65]) q.bo(0.05, 0.4, 0.05, c, 1.15 + a, 3.15, -1.95 + b);
      q.bo(1.35, 0.05, 0.05, c, 1.15, 3.5, -1.3)
        .bo(1.35, 0.05, 0.05, c, 1.15, 3.5, -2.6)
        .bo(0.05, 0.05, 1.35, c, 1.8, 3.5, -1.95)
        .bo(0.05, 0.05, 1.35, c, 0.5, 3.5, -1.95)
        .bo(0.02, 3.1, 0.02, J, 1.15, 0.2, -1.18);
      const l = new Lot();
      l.bo(0.2, 0.28, 0.16, OR, 0, 0, 0)
        .bl(0.1, "#d9a07a", 0, 0.36, 0, 7)
        .bl(0.11, J, 0, 0.42, 0, 7)
        .bo(0.08, 0.24, 0.09, FE, -0.06, -0.22, 0.03)
        .bo(0.08, 0.24, 0.09, FE, 0.06, -0.22, 0.03);
      q.mob.push({
        l,
        j: 1,
        f: (o, t) => {
          const u = (t * 0.09) % 1;
          o.position.set(1.15, 0.4 + (u < 0.7 ? (1 - u / 0.7) * 2.6 : ((u - 0.7) / 0.3) * 2.6), -1.1);
        },
      });
      voiture(q, -0.7, 0.45, c, 0, 1);
      gyro(q, -0.7, 0.9, 0.55);
    }
    if (n > 2) {
      /* la salle de crise : un cube de verre sur pilotis, son mât d'antennes */ const X = 2.1,
        Z = 0.55;
      for (const a of [-0.6, 0.6]) for (const b of [-0.6, 0.6]) q.bo(0.12, 1, 0.12, G, X + a, 0.05, Z + b);
      q.bo(1.7, 0.1, 1.7, BET, X, 1.05, Z);
      verre(q, Q, X, 1.15, Z, 1.6, 0.95, 1.6, c);
      rep(3, (i) =>
        q.bo(0.34, 0.24, 0.04, sombre(Q) ? FE : "#5bd0e6", X - 0.45 + i * 0.45, 1.45, Z - 0.55, 0, sombre(Q) ? 0 : 1),
      );
      q.toitP(X, 2.15, Z, 1.6, 1.6);
      q.cy(0.045, 1.6, ALU, X + 0.45, 2.25, Z - 0.45, 0.03, 6);
      rep(3, (i) => q.bo(0.5 - 0.12 * i, 0.03, 0.03, c, X + 0.45, 2.7 + i * 0.35, Z - 0.45));
      {
        const l = new Lot();
        l.geo(new T.ConeGeometry(0.3, 0.16, 16, 1, true), BL, 0, 0, 0, 0, -1.2).bo(0.03, 0.3, 0.03, G, 0, -0.25, 0);
        q.mob.push({
          l,
          j: 0,
          f: (o, t) => {
            o.position.set(X - 0.4, 2.75, Z + 0.3);
            o.rotation.y = Math.sin(t * 0.3) * 1.5;
          },
        });
      }
      q.bl(0.06, R, X + 0.45, 3.88, Z - 0.45, 7, 1);
      q.bo(0.5, 0.06, 0.9, G, X - 0.9, 0.5, Z + 1.1);
    }
    /* la cour : brancards, cônes, exercice */ rep(5, (i) =>
      q.geo(new T.ConeGeometry(0.09, 0.26, 8), OR, 0.2 + i * 0.42, 0.18, 2.75),
    );
    q.bo(0.45, 0.1, 1.2, BL, 0.55, 0.4, 1.35)
      .bo(0.45, 0.1, 0.35, "#9fc3e6", 0.55, 0.48, 0.95)
      .bo(0.04, 0.35, 0.9, G, 0.4, 0.05, 1.35)
      .bo(0.04, 0.35, 0.9, G, 0.7, 0.05, 1.35);
    q.dehors((l) =>
      q
        .perso(l, 0.05, 1.3, 1.57, 3, { b: OR })
        .perso(l, 1.05, 1.4, -1.57, 7, { b: B, st: 1 })
        .perso(l, 1.3, 2.2, 2.6, 9, { b: OR }),
    );
    q.marche(
      [
        [-2.8, 2.5],
        [2.6, 2.5],
      ],
      5,
      0.5,
      { b: OR },
    ).marche(
      [
        [-1.4, 1.4],
        [0.5, 2],
      ],
      8,
      0.45,
      { b: B },
    );
    q.drapeau(-2.85, 2.9, 2.1, [c, BL]).lampe(2.8, 2.75);
  },
  /* ---------- les jardins : un bassin, un kiosque, puis la pergola et le verger, puis le pont de bois et le pavillon de verre */
  q_parc(q, n, c, Q) {
    q.herbe(6.3, 0.05, 6.3, 0, 0, 0);
    const S = "#e6d8b6",
      off = sombre(Q);
    allee(q, [0, 2.1, 0.7, 2.1], [-1.8, 1.2, 3.1, 0.45], [1.9, 0.9, 0.5, 4.2]);
    q.cy(1, 0.03, S, 0.1, 0.045, 0.6, 1, 24);
    /* le bassin, ses nénuphars, ses canards */ q.cy(1.25, 0.1, BET, -1.65, 0.02, -1.3, 1.25, 26).cy(
      1.13,
      0.03,
      off ? "#7d8b6a" : EAU,
      -1.65,
      0.11,
      -1.3,
      1.13,
      26,
    );
    rep(7, (i) =>
      q
        .cy(0.13, 0.02, "#3f8a5a", -1.65 + Math.cos(i * 1.9) * 0.72, 0.14, -1.3 + Math.sin(i * 1.9) * 0.66, 0.13, 9)
        .bl(0.05, i % 2 ? RO : BL, -1.65 + Math.cos(i * 1.9) * 0.72, 0.18, -1.3 + Math.sin(i * 1.9) * 0.66, 6),
    );
    rep(2, (i) => {
      const l = new Lot();
      l.bl(0.1, i ? "#a8703f" : BL, 0, 0, 0, 7)
        .bl(0.06, i ? "#2f7a58" : BL, 0, 0.11, 0.09, 6)
        .bo(0.04, 0.02, 0.07, OR, 0, 0.1, 0.17);
      q.mob.push({
        l,
        j: 1,
        f: (o, t) => {
          const a = t * 0.25 + i * 0.5;
          o.position.set(-1.65 + Math.cos(a) * 0.5, 0.19, -1.3 + Math.sin(a) * 0.5);
          o.rotation.y = -a;
        },
      });
    });
    /* le kiosque */ q.cy(0.62, 0.14, BET, 0.1, 0.05, 0.6, 0.62, 8);
    rep(8, (i) => {
      const a = i * 0.785;
      q.cy(0.03, 0.9, BL, 0.1 + Math.sin(a) * 0.52, 0.19, 0.6 + Math.cos(a) * 0.52, 0.03, 6);
    });
    q.geo(new T.ConeGeometry(0.82, 0.42, 8), q.tt(c), 0.1, 1.3, 0.6).bl(0.07, J, 0.1, 1.55, 0.6, 7);
    rep(4, (i) => q.fleurs(-2.55 + i * 0.02, 1.75 + i * 0.33, 1.3, 0.2));
    q.arbre(-2.75, 0.35, 0.95)
      .arbre(-0.35, -2.6, 1.05, 1)
      .arbre(2.8, 2.7, 0.9)
      .banc(-0.9, 2.2, Math.PI / 2)
      .banc(1, 2.3, -Math.PI / 2);
    if (n > 1) {
      /* la pergola fleurie, le potager en bacs hauts */ rep(5, (i) => {
        const z = -0.9 + i * 0.62;
        for (const s of [-0.38, 0.38]) q.bo(0.07, 1.15, 0.07, BOIS2, 1.9 + s, 0.05, z);
        q.bo(1.05, 0.06, 0.07, BOIS2, 1.9, 1.2, z);
        if (!q.nei)
          rep(4, (j) =>
            q.bl(0.13, [V2, "#4f9f5c", RO, "#8f5fb5"][(i + j) % 4], 1.55 + j * 0.23, 1.3, z + (j % 2) * 0.15, 6),
          );
      });
      rep(3, (i) =>
        q
          .bo(0.85, 0.4, 0.36, BOIS, -0.2, 0.05, -0.75 - i * 0.55)
          .bo(0.77, 0.03, 0.28, "#6b4a32", -0.2, 0.45, -0.75 - i * 0.55),
      );
      if (!q.nei)
        rep(12, (i) =>
          q.bl(0.07, [V2, R, "#4f9f5c", OR][i % 4], -0.5 + (i % 4) * 0.2, 0.52, -0.75 - ((i / 4) | 0) * 0.55, 6),
        );
      q.arbre(1.1, -1.35, 0.7).arbre(1.1, -2.3, 0.7);
    }
    if (n > 2) {
      /* le pavillon de verre et la passerelle sur l'eau */ verre(q, Q, 2.35, 0.05, -2.3, 1.5, 1.5, 1.45, BL);
      q.geo(new T.ConeGeometry(1.15, 0.55, 4), off ? NUIT : "#bfe0ee", 2.35, 1.88, -2.3, 0.785);
      rep(5, (i) =>
        q
          .cy(0.05, 0.5, "#7a5636", 1.9 + i * 0.22, 0.1, -2.5 + (i % 2) * 0.4, 0.05, 5)
          .bl(0.2, "#3f8a5a", 1.9 + i * 0.22, 0.75, -2.5 + (i % 2) * 0.4, 7),
      );
      rep(9, (i) => {
        const u = i / 8 - 0.5;
        q.bo(0.5, 0.05, 0.3, BOIS, -1.65, 0.3 + (0.25 - u * u) * 1.1, -1.3 + u * 2.5);
      });
      for (const s of [-0.24, 0.24])
        rep(5, (i) => {
          const u = i / 4 - 0.5;
          q.bo(0.04, 0.42, 0.04, BL, -1.65 + s, 0.33 + (0.25 - u * u) * 1.1, -1.3 + u * 2.4);
        });
    }
    q.marche(
      [
        [0, 3],
        [0, 1.6],
        [-1.2, 1.2],
        [-2.9, 1.2],
      ],
      1,
      0.22,
      { vx: 1, canne: 1 },
    )
      .marche(
        [
          [1.9, 2.9],
          [1.9, -1],
        ],
        6,
        0.27,
        { b: BL, st: 1 },
      )
      .dehors((l) =>
        q
          .perso(l, -0.82, 2.2, 1.57, 3, { assis: 1, vx: 1 })
          .perso(l, 0.92, 2.3, -1.57, 8, { assis: 1 })
          .perso(l, -2.5, 2.9, 3.1, 5, { b: V2 }),
      );
  },
  /* ---------- l'écologie : l'atelier aux panneaux solaires, l'éolienne et les cultures, puis la maison au toit d'herbe et sa citerne */
  q_eco(q, n, c, Q) {
    sol(q, "#d8d0b6");
    const off = sombre(Q);
    q.herbe(2.9, 0.03, 2.5, 1.5, 0.045, 1.5);
    allee(q, [-0.6, 2.1, 0.8, 2.1]);
    aile(q, Q, -1.65, -1.6, 2.6, 1.9, 1, "#d8b083", c, { nu: 1, porte: -1.65, ba: BOIS2 });
    rep(13, (i) => q.bo(0.03, 0.96, 0.04, BOIS2, -2.9 + i * 0.208, 0.07, -0.64));
    q.porte(-1.65, -0.63, 0.8, 0.9, c);
    q.geo(new T.BoxGeometry(2.9, 0.08, 2.3), q.nei ? "#f4f7fb" : G, -1.65, 1.35, -1.6, 0, 0.2);
    rep(2, (i) =>
      rep(4, (j) =>
        q
          .geo(
            new T.BoxGeometry(0.6, 0.05, 0.85),
            q.nei ? "#dfe7ee" : "#1f3f74",
            -2.63 + j * 0.65,
            1.3 + i * 0.19 + 0.02,
            -0.98 - i * 0.95,
            0,
            0.2,
          )
          .geo(
            new T.BoxGeometry(0.02, 0.055, 0.85),
            ALU,
            -2.63 + j * 0.65,
            1.3 + i * 0.19 + 0.025,
            -0.98 - i * 0.95,
            0,
            0.2,
          ),
      ),
    );
    q.nom("Atelier", c, -1.65, 1.13, -0.6, 1.1);
    rep(3, (i) =>
      q
        .bo(0.5, 0.62, 0.5, BOIS, -2.75, 0.05, 0.35 + i * 0.62)
        .bo(0.42, 0.04, 0.42, ["#6b4a32", "#4f9f5c", "#a5552f"][i], -2.75, 0.66, 0.35 + i * 0.62),
    );
    rep(3, (i) =>
      q
        .cy(0.14, 0.42, ["#197754", J, B][i], -0.05 + i * 0.36, 0.05, -0.45, 0.14, 12)
        .cy(0.15, 0.05, FE, -0.05 + i * 0.36, 0.47, -0.45, 0.15, 12),
    );
    if (n > 1) {
      /* l'éolienne, les rangs de légumes */ q.cy(0.11, 3.4, BL, 2.6, 0.05, -0.6, 0.06, 10).bo(
        0.2,
        0.18,
        0.42,
        BL,
        2.6,
        3.4,
        -0.55,
      );
      const l = new Lot();
      rep(3, (i) =>
        l.geo(
          new T.BoxGeometry(0.13, 1.15, 0.03),
          BL,
          Math.sin(i * 2.094) * 0.6,
          Math.cos(i * 2.094) * 0.6,
          0,
          0,
          0,
          -i * 2.094,
        ),
      );
      l.bl(0.1, c, 0, 0, 0.02, 8);
      q.mob.push({
        l,
        j: 0,
        f: (o, t) => {
          o.position.set(2.6, 3.49, -0.28);
          o.rotation.z = off ? 0.4 : -t * 1.1;
        },
      });
      rep(5, (i) => {
        q.bo(2.5, 0.1, 0.24, "#6b4a32", 1.5, 0.06, 0.55 + i * 0.45);
        if (!q.nei)
          rep(9, (j) =>
            q.bl(
              0.085,
              [V2, "#4f9f5c", R, OR, "#8f5fb5"][(i + (j >> 2)) % 5],
              0.4 + j * 0.275,
              0.2,
              0.55 + i * 0.45,
              6,
            ),
          );
      });
    }
    if (n > 2) {
      /* la maison enterrée sous son toit d'herbe, la citerne d'eau de pluie */ verre(
        q,
        Q,
        1.35,
        0.05,
        -2.05,
        2.2,
        1.55,
        1.4,
        BOIS2,
      );
      q.herbe(2.6, 0.16, 1.8, 1.35, 1.67, -2.05);
      rep(9, (i) =>
        q.bl(
          0.12,
          q.nei ? "#eef3f8" : ["#4f9f5c", "#7a8b1f", J][i % 3],
          0.3 + i * 0.26,
          1.9,
          -2.05 + ((i % 3) - 1) * 0.5,
          6,
        ),
      );
      q.cy(0.45, 1.7, "#8fb6a0", -0.05, 0.05, -2.35, 0.45, 18);
      rep(3, (i) => q.cy(0.47, 0.05, c, -0.05, 0.35 + i * 0.5, -2.35, 0.47, 18));
      q.bo(0.06, 0.06, 0.9, G, 0.1, 1.6, -1.9);
    }
    q.arbre(-2.6, 2.65, 0.85).banc(-1.55, 1.3).velos(-1.9, 2.75, 3).lampe(-0.05, 1.35);
    {
      const l = new Lot();
      l.bl(0.15, OR, 0, 0, 0, 7).bl(0.09, R, 0, 0.16, 0.11, 6).bo(0.05, 0.03, 0.07, J, 0, 0.14, 0.2);
      q.mob.push({
        l,
        j: 1,
        f: (o, t) => {
          const a = t * 0.4;
          o.position.set(
            -1.3 + Math.sin(a) * 0.7,
            0.2 + Math.abs(Math.sin(t * 9)) * 0.03,
            2.1 + Math.cos(a * 1.3) * 0.4,
          );
          o.rotation.y = a + 1.57;
        },
      });
    }
    q.marche(
      [
        [-0.6, 3],
        [-0.6, 1.2],
        [-1.65, -0.3],
      ],
      4,
      0.3,
      { b: V2 },
    )
      .marche(
        [
          [0.3, 2.85],
          [2.8, 2.85],
          [2.8, 1.2],
        ],
        8,
        0.24,
        { sac: 1 },
      )
      .dehors((l) => q.perso(l, 1.4, 2.55, Math.PI, 2, { b: V2 }).perso(l, -1.55, 1.37, 0, 7, { assis: 1 }));
  },
});

/* ---------- ce que le quartier laisse voir de sa santé. Q : [état, couleur du recruteur présent, travaux, spécialité, occupant, son nom, sa couleur] */
export function signesQ(q, Q, c) {
  const [s, rd, tr, , , nom, rc] = Q,
    carton = (x, y, z, k = 1) =>
      q
        .bo(0.34 * k, 0.28 * k, 0.3 * k, "#c99f6b", x, y, z, x)
        .bo(0.36 * k, 0.02, 0.07, "#e9dcc0", x, y + 0.28 * k, z, x);
  if (tr) {
    /* il s'agrandit : échafaudage, palissade, ouvriers */ rep(7, (i) =>
      q.bo(0.8, 0.55, 0.05, i % 2 ? BL : c, -2.7 + i * 0.9, 0.05, -3.05),
    );
    rep(4, (i) => q.bo(0.04, 2.4, 0.04, ALU, -0.2 + i * 0.55, 0.05, -0.75));
    rep(3, (e) => q.bo(1.8, 0.04, 0.4, BOIS2, 0.62, 0.7 + e * 0.75, -0.9));
    const l = new Lot();
    l.bo(0.2, 0.28, 0.16, OR, 0, 0, 0).bl(0.1, "#d9a07a", 0, 0.36, 0, 7).bl(0.115, J, 0, 0.42, 0, 7);
    q.mob.push({
      l,
      j: 1,
      f: (o, t) => {
        o.position.set(0.6 + Math.sin(t * 0.5) * 0.6, 0.9, -0.85);
      },
    });
  }
  if (s == 1 || s == 2) {
    /* on prépare des cartons */ [
      [0.95, 0.05, 2.55],
      [1.3, 0.05, 2.62],
      [1.1, 0.33, 2.57],
      [1.62, 0.05, 2.42],
      [1.35, 0.33, 2.6],
    ]
      .slice(0, s == 2 ? 5 : 3)
      .forEach((a) => carton(...a));
    q.bo(0.5, 0.5, 0.45, BOIS, 0.5, 0.05, 2.75);
  }
  if (s == 2) {
    /* un camion de déménagement attend, hayon ouvert ; une poubelle déborde */ const X = -1.5,
      Z = 2.75;
    q.bo(1.5, 0.85, 0.8, "#e9e4d6", X + 0.35, 0.25, Z)
      .bo(0.5, 0.62, 0.76, "#8d8b85", X - 0.7, 0.22, Z)
      .bo(0.06, 0.3, 0.6, VTF, X - 0.93, 0.5, Z)
      .bo(0.04, 0.7, 0.7, "#55554f", X + 1.1, 0.3, Z)
      .bo(0.55, 0.04, 0.7, G, X + 1.4, 0.2, Z);
    for (const a of [-0.65, 0.75])
      for (const b of [-0.36, 0.36])
        q.geo(new T.CylinderGeometry(0.17, 0.17, 0.1, 10), FE, X + a, 0.17, Z + b, 0, 1.571);
    q.nom("Déménagement", "#55554f", X + 0.35, 0.68, Z + 0.42, 1.3);
    q.marche(
      [
        [0.9, 2.3],
        [-0.3, 2.6],
      ],
      11,
      0.3,
      { b: G },
    );
  }
  if (rd) {
    /* la camionnette du recruteur, à sa couleur, son auvent, sa file */ const X = 1.6,
      Z = 2.65;
    q.bo(1.5, 0.8, 0.75, rd, X + 0.5, 0.2, Z)
      .bo(0.06, 0.35, 0.6, VTF, X + 1.24, 0.55, Z)
      .bo(1, 0.05, 0.6, BL, X + 0.35, 1.02, Z + 0.55)
      .bo(0.9, 0.38, 0.3, BOIS, X + 0.35, 0.05, Z + 0.58);
    for (const a of [0, 1])
      for (const b of [-0.33, 0.33])
        q.geo(new T.CylinderGeometry(0.16, 0.16, 0.1, 10), FE, X + a, 0.16, Z + b, 0, 1.571);
    q.nom("On recrute", rd, X + 0.35, 1.25, Z + 0.4, 1.25);
    q.dehors((l) => {
      q.perso(l, X + 0.35, Z + 0.22, 0, 3, { b: rd });
      rep(3, (i) => q.perso(l, X - 0.2 - i * 0.4, Z + 0.72, 1.57, i + 5, { b: BL, st: 1 }));
    });
  }
  if (s == 3) {
    /* l'enseigne d'un autre : mâts, toile tendue, et un tapis */ q.drapeau(-2.95, 2.95, 2.7, [rc, BL]).drapeau(
      2.95,
      2.95,
      2.7,
      [rc, BL],
    );
    for (const x of [-1.55, 1.55]) q.bo(0.09, 1.9, 0.09, FE, x, 0.05, 2.95);
    q.bo(3.2, 0.72, 0.07, rc, 0, 1.22, 2.95).bo(3.3, 0.07, 0.1, BL, 0, 1.9, 2.95).bo(3.3, 0.07, 0.1, BL, 0, 1.18, 2.95);
    q.nom(nom || "Un rival", rc, 0, 1.58, 3.01, 3);
    q.bo(1.1, 0.03, 1.4, rc, 0, 0.07, 2.2);
  }
}

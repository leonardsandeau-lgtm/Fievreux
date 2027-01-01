/* Les petites scènes d'un coup : l'approche, le moment où tout peut basculer, puis l'issue. Un décor par coup, des ennuis et des gags tirés au sort, donc rarement deux fois la même.
   La victime ne voit que le lendemain matin : l'incident, jamais l'auteur. Dessin seulement, dans sa propre fenêtre. */
import * as T from "./trois.js";
import { R, B, J, V, V2, BL, FE, OR, CI, MA, RO, PEAU, rep, ease, Lot, groupe, vide } from "./formes.js";
import { raison } from "./coulisses.js";
import { corps, HAB } from "./marcheurs.js";
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  G = "#8d8b85",
  G3 = "#c9c7bf",
  BO = "#b9804f",
  CR = "#efe7d6",
  NU = "#2f4270";
const cyl = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n),
  cone = (r, h, n = 12) => new T.ConeGeometry(r, h, n),
  sph = (r, x = 1, y = 1, z = 1, n = 14) => new T.SphereGeometry(r, n, (n * 0.7) | 0).scale(x, y, z);

/* ---------- les personnages : jambes, bras, tête et chapeau séparés, pour marcher, sursauter ou tomber */
/* Le même corps que les passants de la carte, avec genoux et coudes. Une scène demande une pose ; le corps la rejoint sans à-coup. */
const ACT = [],
  cible = () => ({
    rotation: {
      x: 0,
      y: 0,
      z: 0,
      set(x, y, z) {
        this.x = x;
        this.y = y;
        this.z = z;
      },
    },
    position: {
      x: 0,
      y: 0,
      z: 0,
      set(x, y, z) {
        this.x = x;
        this.y = y;
        this.z = z;
      },
    },
    visible: true,
  });
function acteur(p, o = {}) {
  const r = corps(p, o.ro || "visiteur", o.p || 0, 0, o.ro ? { ...HAB[o.ro], mq: o.mq } : o),
    g = groupe(0, 0, 0, p);
  p.remove(r.g);
  g.add(r.g);
  r.g.scale.setScalar(1.17);
  const P = { g, c: cible(), T: cible(), H: cible(), J: [cible(), cible()], A: [cible(), cible()], C: null },
    V2 = [
      [P.c, r.b],
      [P.T, r.t],
      [P.H, r.h],
      [P.J[0], r.J[0]],
      [P.J[1], r.J[1]],
      [P.A[0], r.A[0]],
      [P.A[1], r.A[1]],
    ].map(([a, b]) => [a, b, b.position.clone()]);
  let ge = [0, 0],
    co = [0.15, 0.15];
  const o2 = {
    ...P,
    neutre() {
      for (const [a] of V2) {
        a.rotation.set(0, 0, 0);
        a.position.set(0, 0, 0);
      }
      ge = [0, 0];
      co = [0.15, 0.15];
      return this;
    },
    marche(t, k = 1) {
      const p = t * 6.4 * k,
        m = Math.min(1.25, 0.75 + k * 0.25);
      P.J.forEach((z, i) => {
        z.rotation.z = Math.sin(p + i * 3.14) * 0.55 * m;
        ge[i] = Math.max(0, Math.cos(p + i * 3.14)) * 0.95 * m;
      });
      P.A.forEach((z, i) => {
        z.rotation.z = -Math.sin(p + i * 3.14) * 0.5 * m;
        co[i] = 0.35 + m * 0.25;
      });
      P.c.position.y = Math.abs(Math.cos(p)) * 0.05;
      P.T.rotation.z = -0.06 * k;
      P.T.rotation.y = Math.sin(p) * 0.1;
      return this;
    },
    /* sur la pointe des pieds : le genou monte haut, le pied se pose en avant, les mains guettent */
    furtif(t) {
      const p = t * 3.9;
      P.J.forEach((z, i) => {
        const s = Math.sin(p + i * 3.14),
          c = Math.cos(p + i * 3.14);
        z.rotation.z = s * 0.45 + Math.max(0, c) * 0.75;
        ge[i] = Math.max(0, c) * 1.5 + 0.12;
      });
      P.A.forEach((z, i) => {
        z.rotation.z = 0.75 + Math.sin(p + i * 3.14) * 0.22;
        co[i] = 1.15;
      });
      P.T.rotation.z = -0.3;
      P.H.rotation.z = 0.26;
      P.c.position.y = Math.abs(Math.sin(p)) * 0.07 - 0.05;
      return this;
    },
    regarde(t) {
      P.H.rotation.y = Math.sin(t * 2.2) * 1.25;
      P.A.forEach((z, i) => {
        z.rotation.z = 0.5;
        co[i] = 1.5;
      });
      P.T.rotation.z = -0.18;
      ge = [0.35, 0.35];
      P.J.forEach((z) => (z.rotation.z = 0.18));
      P.c.position.y = -0.03;
      return this;
    },
    bras(a, b = a) {
      P.A[0].rotation.z = a;
      P.A[1].rotation.z = b;
      co = [a, b].map((v) => (v > 2.2 ? 0.2 : v > 0.3 ? 0.55 : 0.15));
      return this;
    },
    saute(t) {
      const s = Math.abs(Math.sin(t * 8));
      P.c.position.y = s * 0.4;
      ge = [s * 0.7, s * 0.5];
      P.J.forEach((z, i) => (z.rotation.z = s * (i ? 0.35 : 0.5)));
      return this;
    },
    lisse(k) {
      const L = (a, b) => a + (b - a) * k;
      for (const [a, b, p0] of V2) {
        for (const e of ["x", "y", "z"]) {
          b.rotation[e] = L(b.rotation[e], a.rotation[e]);
          b.position[e] = L(b.position[e], p0[e] + a.position[e]);
        }
        b.visible = a.visible;
      }
      r.J.forEach((z, i) => (z.b.rotation.z = L(z.b.rotation.z, -ge[i])));
      r.A.forEach((z, i) => (z.b.rotation.z = L(z.b.rotation.z, co[i])));
    },
  };
  ACT.push(o2);
  return o2;
}
const VIL = (i) => ({ ro: ["livreur", "technicien", "visiteur", "facteur", "musicien"][i % 5], mq: 1, p: i % 4 }),
  GARDE = { h: ["#22304f"], j: "#1b2746", cas: "#22304f", p: 1, dos: (q) => q.bo(0.03, 0.12, 0.34, J, 0.25, 0.36, 0) },
  INF = {
    h: [BL],
    j: "#8fd0c4",
    p: 2,
    dos: (q) => q.bo(0.03, 0.15, 0.12, CI, 0.25, 0.38, -0.12).bo(0.03, 0.22, 0.05, "#2f9f9a", 0.25, 0.3, 0.1),
  },
  MED = {
    h: [BL],
    j: "#39466b",
    p: 0,
    cv: 3,
    dos: (q) => q.geo(new T.TorusGeometry(0.17, 0.025, 6, 14, 4), FE, 0.05, 0.62, 0, 1.57, 0.5),
  };

/* ---------- les décors. f(q) pose le fixe ; rend l'objet visé : {x, go(t, mode)} où mode vaut 0 intact, 1 en train de céder, 2 le lendemain */
const mur = (q, c = "#cfd9e0", bas = c, L = 27) => {
    q.bo(L, 0.12, 12, "#e2ddd0", 0, -0.12, 2.4);
    rep(27, (i) => rep(12, (j) => (i + j) % 2 && q.bo(0.98, 0.01, 0.98, "#d6d0c1", -13 + i, 0, -3 + j)));
    q.bo(L, 4.6, 0.2, c, 0, 0, -3.5)
      .bo(L, 1.05, 0.26, bas, 0, 0, -3.5)
      .bo(L, 0.07, 0.32, BL, 0, 1.05, -3.5)
      .bo(L, 0.16, 0.3, "#8b8577", 0, 0, -3.5)
      .bo(L, 0.12, 0.3, BL, 0, 3.55, -3.5);
    /* un vrai couloir : tuyaux, néons, sortie de secours, radiateur, banc, tableau, extincteur */ for (const y of [
      3.05, 3.25,
    ])
      q.geo(cyl(0.045, 0.045, L, 7), y > 3.1 ? CI : R, 0, y, -3.3, 0, 0, 1.571);
    rep(5, (i) =>
      q.bo(1.5, 0.09, 0.26, "#fff6d6", -9 + i * 4.4, 3.42, -3.1, 0, 1).bo(1.6, 0.05, 0.32, G3, -9 + i * 4.4, 3.5, -3.1),
    );
    q.bo(0.7, 0.3, 0.07, "#1b8a57", -3.2, 2.62, -3.34, 0, 1)
      .bo(0.16, 0.16, 0.09, BL, -3.35, 2.69, -3.33, 0, 1)
      .bo(0.22, 0.05, 0.09, BL, -3.1, 2.74, -3.33, 0, 1);
    for (const X of [-6.2, 7]) {
      q.bo(1.5, 0.72, 0.16, BL, X, 0.18, -3.28);
      rep(8, (i) => q.bo(0.1, 0.66, 0.2, "#e7e4db", X - 0.62 + i * 0.177, 0.21, -3.24));
    }
    q.cy(0.11, 0.5, R, -4.35, 0.75, -3.25, 0.11, 12)
      .cy(0.05, 0.12, FE, -4.35, 1.25, -3.25, 0.05, 8)
      .bo(0.34, 0.34, 0.04, BL, -4.35, 1.65, -3.36)
      .bo(0.24, 0.24, 0.05, R, -4.35, 1.7, -3.35);
    q.bo(1.7, 1.1, 0.07, MA, -7.9, 1.35, -3.37).bo(1.56, 0.96, 0.08, "#d9b98a", -7.9, 1.42, -3.36);
    rep(6, (i) =>
      q.bo(0.34, 0.42, 0.1, [BL, J, CI, RO, BL, V2][i], -8.45 + (i % 3) * 0.52, 1.47 + ((i / 3) | 0) * 0.46, -3.35, 0),
    );
    q.bo(2, 0.09, 0.55, CI, -8, 0.48, -2.7);
    for (const s of [-0.8, 0.8]) q.bo(0.07, 0.48, 0.45, G, -8 + s, 0, -2.7);
  },
  porte = (q, x, c = BO) =>
    q
      .bo(1.15, 2.3, 0.1, "#f4efe4", x, 0, -3.4)
      .bo(0.98, 2.15, 0.14, c, x, 0, -3.39)
      .bl(0.06, J, x + 0.36, 1.05, -3.3, 8),
  fen = (q, x, w = 1.6, nu = 1) =>
    q
      .bo(w + 0.16, 1.36, 0.1, BL, x, 1.45, -3.4)
      .bo(w, 1.2, 0.14, nu ? "#2a3f74" : "#bfe4f5", x, 1.53, -3.39, 0, nu ? 1 : 0)
      .bo(0.06, 1.2, 0.18, BL, x, 1.53, -3.38),
  plante = (q, x, z) => {
    q.cy(0.26, 0.45, "#c8553d", x, 0, z, 0.32, 12);
    rep(7, (i) =>
      q.geo(
        sph(0.15, 0.8, 2.6, 0.5, 8),
        i % 2 ? V : V2,
        x + Math.cos(i * 0.9) * 0.2,
        0.95,
        z + Math.sin(i * 0.9) * 0.2,
        i,
        0.35,
      ),
    );
  },
  herbe = (q) => {
    q.bo(27, 0.14, 12, "#7ab06a", 0, -0.14, 2.4).bo(27, 0.02, 2.2, "#b9b4a6", 0, 0, 0.6);
    rep(40, (i) =>
      q.bo(0.62, 0.03, 0.5, i % 3 ? "#aaa596" : "#c5c0b2", -12.8 + i * 0.66, 0, 0.1 + ((i * 7) % 4) * 0.33),
    );
    q.bo(27, 4.6, 0.3, "#d9cdb8", 0, 0, -3.5)
      .bo(27, 0.5, 0.36, "#a9927a", 0, 0, -3.5)
      .bo(27, 0.14, 0.5, BL, 0, 3.5, -3.5);
    rep(9, (i) => {
      const x = -11.6 + i * 2.9;
      q.bo(0.28, 3.5, 0.4, "#c9bba3", x, 0, -3.5);
      rep(5, (k) =>
        q.geo(sph(0.12, 0.5, 1.5, 0.5, 6), i % 2 ? V : V2, x + 0.9 + k * 0.13, 0.12, -2.9 + (k % 3) * 0.16, k, 0.2),
      );
      if (i % 3 == 1) q.cy(0.05, 1.1, FE, x + 1.5, 0, -2.6, 0.05, 7).bl(0.15, "#fff2c0", x + 1.5, 1.2, -2.6, 10, 1);
    });
    for (const X of [-7.4, 8.2])
      q.cy(0.16, 1.5, MA, X, 0, -2.1, 0.12, 9)
        .geo(sph(0.95, 1, 1.05, 0.9, 12), V, X, 2.2, -2.1)
        .geo(sph(0.65, 1, 1, 0.9, 12), V2, X + 0.5, 2.7, -1.9);
  },
  pluie = (o, n, c, r, f) => {
    const L = [];
    rep(n, (i) => L.push(o.p((l) => l.bl(r, Array.isArray(c) ? c[i % c.length] : c, 0, 0, 0, 7))));
    return (t) =>
      L.forEach((g, i) => {
        const u = (t * 1.1 + i / n) % 1;
        g.visible = t > 0;
        if (t > 0) f(g, u, i);
      });
  };
const DEC = {
  cafe(q, o) {
    mur(q, "#d5dfe3", "#8fb0b8");
    porte(q, -3.2);
    q.bo(1.5, 0.05, 0.9, BL, -1, 0.82, -2)
      .bo(0.08, 0.82, 0.08, G, -1, 0, -2)
      .cy(0.09, 0.14, R, -1.2, 0.87, -2, 0.1, 9)
      .cy(0.09, 0.14, CI, -0.7, 0.87, -1.8, 0.1, 9);
    plante(q, 4.3, -2.7);
    const m = o.p(
        (l) => {
          l.bo(1.15, 2.1, 0.85, "#b3261f", 0, 0, 0)
            .bo(1, 0.8, 0.06, FE, 0, 1.15, 0.43)
            .bo(0.8, 0.18, 0.05, J, 0, 1.72, 0.46, 0, 1)
            .bo(0.55, 0.5, 0.1, "#4a1512", -0.1, 0.45, 0.42)
            .cy(0.1, 0.12, BL, -0.1, 0.47, 0.44, 0.12, 10);
          rep(4, (i) => l.bl(0.05, [V2, J, CI, BL][i], 0.4, 1.25 + i * 0.13, 0.47, 8, 1));
        },
        1.8,
        0,
        -2.6,
      ),
      s = pluie(o, 18, ["#d9782b", "#7fae4a"], 0.09, (g, u, i) =>
        g.position.set(1.7 + Math.sin(i * 2.1) * 0.8 * u, 0.65 + u * 1.6 - u * u * 2.2, -2.1 + u * (1 + (i % 3) * 0.3)),
      ),
      fl = o.p((l) => l.cy(1, 0.02, "#d9782b", 0, 0, 0, 1, 20), 1.8, 0.01, -1.4);
    return {
      x: 1.8,
      go(t, m2) {
        m.rotation.z = m2 ? Math.sin(t * 31) * 0.035 : 0;
        m.position.y = m2 == 1 ? Math.abs(Math.sin(t * 23)) * 0.05 : 0;
        s(m2 ? t : 0);
        fl.visible = m2 > 0;
        fl.scale.setScalar(m2 == 2 ? 1.5 : lim(t * 0.7, 0.05, 1.3));
      },
    };
  },
  rumeur(q, o) {
    herbe(q);
    q.bo(2.3, 0.35, 1.5, V, 1.8, 2.35, -2.3).bo(2, 2.3, 0.1, V, 1.8, 0, -3).bo(2.1, 0.9, 1.1, "#1b7350", 1.8, 0, -2.3);
    rep(12, (i) =>
      q.bo(0.42, 0.04, 0.3, i % 3 ? BL : "#f7dfe6", 1.05 + (i % 4) * 0.5, 0.92 + ((i / 4) | 0) * 0.045, -2.35),
    );
    q.bo(1.7, 0.3, 0.06, BL, 1.8, 2.4, -1.52);
    plante(q, -4, -2.6);
    const L = [];
    rep(14, (i) =>
      L.push(
        o.p((l) =>
          l.bo(0.55, 0.02, 0.4, BL, 0, 0, 0).bo(0.4, 0.03, 0.05, FE, 0, 0, -0.1).bo(0.2, 0.03, 0.14, CI, -0.1, 0, 0.06),
        ),
      ),
    );
    return {
      x: 1.8,
      go(t, m) {
        L.forEach((g, i) => {
          g.visible = m > 0;
          const u = m == 2 ? (t * 0.16 + i / 14) % 1 : lim(t * 0.5 - i * 0.06);
          g.position.set(
            1.8 + Math.sin(i * 1.7) * 3.4 * u - (m == 2 ? 1 : 0),
            1 + Math.sin(u * 3.1) * 1.9,
            -2 + u * 3.6 * Math.abs(Math.cos(i)),
          );
          g.rotation.set(t * 2 + i, t * 1.3 + i, t + i);
        });
      },
    };
  },
  lettre(q, o) {
    mur(q, "#dcd6c6", "#8a4b12");
    fen(q, -1);
    porte(q, -3.4);
    q.bo(1.9, 0.09, 1, BO, 1.9, 0.82, -2.4)
      .bo(1.7, 0.8, 0.08, BO, 1.9, 0, -2.75)
      .bo(0.9, 0.02, 0.6, BL, 1.9, 0.92, -2.4)
      .cy(0.03, 0.45, FE, 2.6, 0.91, -2.6, 0.03, 6)
      .cy(0.22, 0.18, V, 2.6, 1.33, -2.6, 0.1, 12, 1);
    const e = o.p((l) => l.bo(0.7, 0.05, 0.48, "#f5efdc", 0, 0, 0).bl(0.09, R, 0, 0.05, 0, 9)),
      v = o.p(
        (l) => {
          l.bo(0.5, 1.2, 0.4, "#6b6a66", 0, 0, 0)
            .bo(0.7, 0.7, 0.06, BL, 0.1, 1.1, 0.24)
            .bo(0.5, 0.05, 0.08, R, 0.1, 1.6, 0.25);
          rep(4, (i) => l.bo(0.45, 0.03, 0.08, FE, 0.1, 1.2 + i * 0.09, 0.25));
        },
        0.4,
        0,
        -2.4,
      );
    return {
      x: 1.9,
      go(t, m) {
        e.visible = m != 0;
        const u = m == 2 ? 1 : lim(t * 0.8);
        e.position.set(1.4 + 0.4 * u, 2 - 1.05 * u + Math.sin(u * 9) * 0.1, -2.3);
        e.rotation.y = u * 6.3;
        e.scale.setScalar(m == 2 ? 1 + Math.abs(Math.sin(t * 3)) * 0.12 : 1);
        v.visible = m == 2;
      },
    };
  },
  linge(q, o) {
    herbe(q);
    q.bo(3.4, 0.1, 0.1, FE, -3.4, 2.1, -2.6);
    rep(4, (i) => q.bo(0.62, 1.1, 0.05, [BL, "#cfe3ee", BL, "#f6e3b8"][i], -4.6 + i * 0.8, 1, -2.6));
    const c = o.p(
        (l) => {
          l.bo(2.5, 1.5, 1.35, BL, 0, 0.42, 0)
            .bo(2.54, 0.24, 1.4, CI, 0, 0.85, 0)
            .bo(0.95, 1.05, 1.3, CI, 1.7, 0.42, 0)
            .bo(0.12, 0.5, 1.1, "#22355f", 2.14, 0.9, 0);
          for (const x of [-0.75, 1.5])
            for (const z of [-0.62, 0.62])
              l.geo(cyl(0.3, 0.3, 0.18), FE, x, 0.3, z, 0, 1.571).geo(cyl(0.14, 0.14, 0.2), G3, x, 0.3, z, 0, 1.571);
        },
        1.6,
        0,
        -1.6,
      ),
      d = pluie(o, 10, [BL, "#cfe3ee", "#f6e3b8"], 0.2, (g, u, i) => {
        g.position.set(o.cx - 1.3 - u * 2.4, 0.9 + u * 1.8 - u * u * 2.6, -1.6 + Math.sin(i * 2) * u * 1.6);
        g.scale.set(1.6, 0.35, 1.1);
      });
    o.cx = 1.6;
    return {
      x: 1.2,
      go(t, m) {
        o.cx = m == 2 ? -2.6 : 1.6 + (m ? t * t * 1.1 : 0);
        c.position.x = o.cx;
        c.position.y = m == 1 ? Math.abs(Math.sin(t * 17)) * 0.06 : 0;
        c.rotation.y = m == 2 ? 0.35 : 0;
        c.rotation.z = m == 2 ? 0.1 : 0;
        d(m ? t : 0);
      },
    };
  },
  candidat(q, o) {
    mur(q, "#e3dccd", "#6a3f9c");
    porte(q, -3.4);
    q.bo(2, 0.09, 1, BO, 1.9, 0.82, -2.3).bo(1.8, 0.8, 0.08, BO, 1.9, 0, -1.88);
    rep(3, (i) =>
      q.bo(0.62, 0.5, 0.05, J, 0.3 + i * 1.3, 2, -3.36).bo(0.5, 0.38, 0.07, BL, 0.3 + i * 1.3, 2.06, -3.36),
    );
    q.bo(0.6, 0.95, 0.1, NU, 1.9, 0.4, -2.95).bo(0.6, 0.1, 0.5, NU, 1.9, 0.42, -2.75);
    const S = o.p((l) =>
        l
          .bo(0.36, 0.12, 0.36, R, 0, 0.5, 0)
          .cy(0.05, 0.42, FE, 0, 0, 0, 0.05, 8)
          .cy(0.13, 0.1, FE, 0, 0.42, 0, 0.13, 8),
      ),
      P = [];
    rep(8, (i) => P.push(o.p((l) => l.bo(0.5, 0.02, 0.36, BL, 0, 0, 0).bo(0.36, 0.03, 0.12, R, 0, 0.001, 0))));
    return {
      x: 1.9,
      go(t, m) {
        S.position.set(1.7, 0.92 + (m ? Math.abs(Math.sin(t * 7)) * 0.5 : 0.1), -2.2);
        P.forEach((g, i) => {
          g.visible = m > 0;
          const u = m == 2 ? 1 : lim(t * 1.2 - i * 0.25);
          g.position.set(
            1.7 + (i % 2 ? 1 : -1) * u * (1 + i * 0.18),
            0.95 - u * 0.9 + Math.sin(u * 3.14) * 0.9,
            -2.2 + u * (1 + (i % 3) * 0.5),
          );
          g.rotation.y = i * 1.3;
        });
      },
    };
  },
  espion(q, o) {
    mur(q, "#f0dfb6", "#e0752d");
    fen(q, -2.6, 2, 0);
    for (const x of [-2.4, 1.8]) {
      q.cy(0.75, 0.07, BL, x, 0.8, -1.4, 0.75, 20).cy(0.07, 0.8, G, x, 0, -1.4, 0.07, 8);
      for (const s of [-1, 1])
        q.cy(0.26, 0.08, B, x + s * 1.05, 0.45, -1.4, 0.26, 12).cy(0.05, 0.45, G, x + s * 1.05, 0, -1.4, 0.05, 6);
    }
    q.cy(0.13, 0.03, BL, 1.8, 0.88, -1.2, 0.2, 12).geo(sph(0.16, 1, 0.7, 1, 8), "#c22d25", 1.8, 0.98, -1.2);
    const j = o.p((l) => {
      l.bo(0.05, 0.85, 1.15, BL, 0, 0, 0);
      rep(6, (i) => l.bo(0.07, 0.03, 0.9, FE, 0, 0.12 + i * 0.11, 0));
      for (const s of [-1, 1]) l.bo(0.08, 0.13, 0.13, "#22355f", 0, 0.5, s * 0.15);
    });
    return {
      x: 1.6,
      assis: 1,
      go(t, m) {
        j.visible = m > 0;
        j.position.set(1.25, 1.15 + Math.sin(t * 2) * 0.03, -1.4);
        j.rotation.x = Math.sin(t * 1.4) * 0.08;
      },
    };
  },
  fanfare(q, o) {
    herbe(q);
    rep(3, (i) => fen(q, -2.8 + i * 2.6, 1.4));
    const M = [0, 1, 2].map((i) => {
        const a = acteur(o.g, {
          h: [R],
          j: NU,
          cas: R,
          p: i,
          dos: (q) => rep(4, (k) => q.bl(0.03, J, 0.25, 0.14 + k * 0.13, 0, 6)),
        });
        const k = groupe(0.5, 1.35, 0, a.g),
          l = new Lot();
        if (i == 0)
          l.geo(new T.TorusGeometry(0.34, 0.13, 8, 18), J, 0, 0.1, 0).geo(
            cone(0.5, 0.7, 16),
            J,
            0.2,
            0.85,
            0,
            0,
            0,
            3.14,
          );
        else if (i == 1)
          l.geo(cyl(0.42, 0.42, 0.42, 18), BL, 0.15, -0.4, 0, 0, 1.571)
            .geo(cyl(0.44, 0.44, 0.06, 18), R, 0.15, -0.4, 0.2, 0, 1.571)
            .geo(cyl(0.44, 0.44, 0.06, 18), R, 0.15, -0.4, -0.2, 0, 1.571);
        else
          l.geo(cyl(0.04, 0.04, 0.9, 8), J, 0.3, 0.1, 0, 0, 0, 1.571).geo(
            cone(0.22, 0.4, 12),
            J,
            0.85,
            0.1,
            0,
            0,
            0,
            1.571,
          );
        o.mt(l, k);
        return a;
      }),
      N = pluie(o, 9, [FE, R, B], 0.12, (g, u, i) =>
        g.position.set(2 + (i % 3) * 1.1 + Math.sin(u * 7 + i) * 0.3, 2 + u * 2, -1.4 + (i % 2) * 0.4),
      );
    return {
      x: 1.6,
      go(t, m) {
        M.forEach((a, i) => {
          a.g.visible = m > 0;
          a.g.position.set(
            m == 1 ? lim(6.5 - t * 3.2 + i * 1.2, 1.4 + i * 1.25, 9) : 1.4 + i * 1.25,
            0,
            -1.2 + (i % 2) * 0.7,
          );
          a.g.rotation.y = 2.2;
          a.neutre().marche(t, 1.3).bras(1.3);
        });
        N(m && (m == 2 || t > 1) ? t : 0);
      },
    };
  },
  parking(q, o) {
    q.bo(11, 0.14, 7, "#77787c", 0, -0.14, 0);
    rep(6, (i) => q.bo(0.09, 0.01, 3.2, BL, -4.5 + i * 1.9, 0, -1.7));
    q.bo(11, 2.8, 0.3, "#cfd4d8", 0, 0, -3.6)
      .bo(0.12, 2.4, 0.12, B, -4.8, 0, 1.4)
      .bo(0.8, 0.8, 0.1, B, -4.8, 2.1, 1.4)
      .bo(0.12, 0.5, 0.13, BL, -4.95, 2.25, 1.4);
    const C = [0, 1, 2].map((i) =>
      o.p((l) => {
        const c = [J, V2, RO][i];
        l.bo(1.35, 1.15, 2.2, BL, 0, 0.35, 0)
          .bo(1.39, 0.3, 2.24, c, 0, 0.6, 0)
          .bo(0.7, 0.45, 0.06, "#22355f", 0, 0.95, 1.1)
          .bo(1.5, 0.06, 0.7, c, 0, 1.4, 1.45)
          .geo(sph(0.7, 1, 0.35, 1.6, 14), BL, 0, 1.5, 0);
        for (const s of [-1, 1]) l.geo(cyl(0.24, 0.24, 0.14), FE, s * 0.62, 0.24, 0, 0, 0, 1.571);
        rep(5, (k) => l.bl(0.06, [R, J, B][k % 3], -0.6 + k * 0.3, 1.42, 1.78, 6, 1));
      }),
    );
    return {
      x: 0.6,
      go(t, m) {
        C.forEach((g, i) => {
          g.visible = m > 0;
          const u = m == 2 ? 1 : lim(t * 0.7 - i * 0.28);
          g.position.set(
            -1.7 + i * 1.9,
            Math.abs(Math.sin(t * 9 + i)) * (u < 1 && u > 0 ? 0.1 : 0),
            3.5 - 5.2 * ease(u),
          );
        });
      },
    };
  },
  latin(q, o) {
    mur(q, "#26365e", "#1b2746");
    rep(3, (i) => {
      const x = 0.4 + i * 1.35;
      q.bo(1.1, 2.5, 0.9, "#3a4456", x, 0, -2.8);
      rep(7, (k) => q.bo(0.9, 0.2, 0.04, FE, x, 0.25 + k * 0.31, -2.34));
    });
    const L = o.p((l) =>
        rep(3, (i) =>
          rep(7, (k) =>
            l.bl(0.045, [V2, J, CI][(i + k) % 3], 0.1 + i * 1.35 + (k % 3) * 0.25, 0.35 + k * 0.31, -2.3, 6, 1),
          ),
        ),
      ),
      E2 = o.p((l) =>
        l
          .bo(1.5, 1, 0.1, FE, 0, 0, 0)
          .bo(1.35, 0.85, 0.12, "#123b2a", 0, 0.07, 0)
          .bo(0.12, 0.5, 0.12, G, 0, -0.5, 0)
          .bo(0.8, 0.06, 0.5, G, 0, -0.55, 0),
      ),
      X = [0, 1, 2, 3].map((i) => o.p((l) => l.bo([0.9, 0.6, 1, 0.7][i], 0.09, 0.05, V2, 0, 0, 0, 0, 1)));
    return {
      x: 1.5,
      go(t, m) {
        L.visible = Math.sin(t * (m ? 21 : 3)) > -0.4;
        E2.position.set(-1.1, 1.05, -2);
        X.forEach((g, i) => {
          g.visible = m > 0 && (m == 2 || t > i * 0.35);
          g.position.set(-1.2, 1.78 - i * 0.18, -1.9);
        });
        E2.rotation.z = m == 1 ? Math.sin(t * 27) * 0.03 : 0;
      },
    };
  },
  statue(q, o) {
    return DEC.fanfare(q, o);
  },
};
/* trois coups passent par un syndicat : une salle de repos, une affiche, une imprimante ou un livre */
const repos = (k) => (q, o) => {
  mur(q, "#e9dcc3", "#197754");
  porte(q, -3.4, V);
  q.bo(2.6, 1.5, 0.08, MA, 1.6, 1.1, -3.36).bo(2.4, 1.3, 0.1, "#d9b98a", 1.6, 1.2, -3.35);
  rep(5, (i) => q.bo(0.4, 0.5, 0.12, [BL, J, CI, RO, BL][i], 0.75 + i * 0.43, 1.35 + (i % 2) * 0.4, -3.34));
  q.bo(1.7, 0.4, 0.7, B, -1.2, 0.1, -2.6).bo(1.7, 0.6, 0.2, B, -1.2, 0.45, -2.95);
  plante(q, 4.4, -2.6);
  const a = o.p(
      (l) =>
        k == 2
          ? l
              .cy(0.5, 0.9, MA, 0, 0, 0, 0.3, 10)
              .bo(1.2, 0.09, 0.9, MA, 0, 0.95, 0, 0)
              .bo(1, 0.16, 0.7, "#6b2a14", 0, 1.05, 0)
              .bo(0.92, 0.1, 0.64, CR, 0, 1.2, 0)
              .bo(0.12, 0.02, 0.7, J, 0, 1.3, 0)
          : l
              .bo(1.2, 0.9, 0.85, G3, 0, 0, 0)
              .bo(1.24, 0.12, 0.9, FE, 0, 0.9, 0)
              .bo(0.8, 0.06, 0.4, "#4a4d55", 0, 0.55, 0.5)
              .bl(0.05, V2, 0.45, 0.8, 0.45, 6, 1),
      2,
      0,
      -2.3,
    ),
    P = [];
  rep(k == 2 ? 6 : 12, (i) =>
    P.push(
      o.p((l) =>
        l
          .bo(0.44, 0.02, 0.56, k == 1 ? J : BL, 0, 0, 0)
          .bo(0.3, 0.03, 0.09, R, 0, 0, -0.13)
          .bo(0.3, 0.03, 0.03, FE, 0, 0, 0.06),
      ),
    ),
  );
  return {
    x: 2,
    go(t, m) {
      a.rotation.z = m == 1 && k != 2 ? Math.sin(t * 33) * 0.03 : 0;
      P.forEach((g, i) => {
        g.visible = m > 0;
        const u = m == 2 ? 1 : lim(t * 0.9 - i * 0.09);
        g.position.set(
          2 + Math.sin(i * 2.3) * 2.6 * u,
          0.75 + Math.sin(u * 3.14) * 1.4 - u * 0.73,
          -1.9 + u * (0.4 + (i % 4) * 0.6),
        );
        g.rotation.set((1 - u) * t * 5, i, 0);
      });
    },
  };
};
Object.assign(DEC, { tract: repos(0), prime: repos(1), reglement: repos(2) });

/* ---------- les moments difficiles : f(t, a, o), t de 0 à 3 secondes, a : l'agent */
const ENNUI = [
  /* un gardien passe : il devient une plante */ (o) => {
    const g = acteur(o.g, GARDE, o.mt),
      l = o.p((q) => q.geo(cone(0.8, 3, 16), "#fff0b0", 0, 0, 0, 0, 0, 1.75)),
      pl = o.p((q) => {
        q.cy(0.3, 0.5, "#c8553d", 0, 0, 0, 0.38, 12);
        rep(9, (i) =>
          q.geo(
            sph(0.2, 0.8, 2.4, 0.5, 8),
            i % 2 ? V : V2,
            Math.cos(i * 0.7) * 0.25,
            1.1 + (i % 3) * 0.25,
            Math.sin(i * 0.7) * 0.25,
            i,
            0.4,
          ),
        );
      });
    l.traverse((z) => {
      if (z.isMesh) z.material = o.lueur;
    });
    return (t, a) => {
      const x = 6 - t * 3.6;
      g.g.position.set(x, 0, 0.8);
      g.g.rotation.y = 3.14;
      g.neutre().marche(t, 0.8).bras(1.2, 0);
      l.position.set(x - 1.7, 1.3, 0.8);
      const c = t > 0.35 && t < 2.75;
      a.c.visible = !c;
      pl.visible = c;
      pl.position.copy(a.g.position);
      pl.rotation.y = t > 1.2 && t < 1.8 ? Math.sin(t * 40) * 0.06 : 0;
      g.H.rotation.y = t > 1 && t < 1.9 ? -1.1 : 0;
    };
  },
  /* une planche grince */ (o) => {
    const p = o.p((q) => q.bo(1.6, 0.1, 0.5, BO, 0, 0, 0)),
      m = o.p((q) => {
        rep(3, (i) => q.geo(new T.TorusGeometry(0.25 + i * 0.22, 0.04, 6, 14, 1.6), J, 0, 0, 0, 0, 0, -0.8));
      });
    return (t, a, q) => {
      p.position.set(a.g.position.x, 0, a.g.position.z);
      p.rotation.z = Math.sin(t * 12) * 0.09 * (t < 2);
      a.neutre().bras(2.6);
      a.J[0].rotation.z = 1.2;
      a.c.rotation.z = Math.sin(t * 5) * 0.16;
      m.visible = t < 2 && Math.sin(t * 12) > 0;
      m.position.set(a.g.position.x + 0.8, 0.7, a.g.position.z);
      a.H.rotation.y = t > 1.6 ? Math.sin(t * 6) : 0;
    };
  },
  /* un chat demande des caresses, longtemps */ (o) => {
    const c = o.p((q) => {
      q.geo(sph(0.3, 1.5, 0.9, 0.8), OR, 0, 0.35, 0)
        .bl(0.22, OR, 0.42, 0.6, 0, 12)
        .geo(cone(0.07, 0.14, 5), OR, 0.42, 0.82, 0.1)
        .geo(cone(0.07, 0.14, 5), OR, 0.42, 0.82, -0.1)
        .bl(0.035, FE, 0.6, 0.64, 0.08, 6)
        .bl(0.035, FE, 0.6, 0.64, -0.08, 6)
        .geo(cyl(0.04, 0.05, 0.6, 6), OR, -0.5, 0.65, 0, 0, 0, 0.4);
      for (const x of [-0.25, 0.25]) for (const z of [-0.12, 0.12]) q.cy(0.05, 0.25, "#c9601f", x, 0, z, 0.05, 6);
    });
    return (t, a) => {
      const x = a.g.position.x;
      c.position.set(x + 2.4 - lim(t) * 1.7, 0, a.g.position.z + 0.1);
      c.rotation.y = 3.14 + Math.sin(t * 3) * 0.3;
      c.position.y = Math.abs(Math.sin(t * 9)) * 0.04;
      a.neutre();
      if (t > 1.1) {
        a.T.rotation.z = -0.75;
        a.A[0].rotation.z = 0.9 + Math.sin(t * 9) * 0.25;
        a.H.rotation.y = t > 2.1 ? 1.2 : 0;
      } else a.bras(1.6);
    };
  },
  /* l'horloge sonne, très fort */ (o) => {
    const h = o.p((q) =>
      q
        .bo(0.7, 2.3, 0.5, MA, 0, 0, 0)
        .geo(cyl(0.27, 0.27, 0.08, 18), BL, 0, 1.85, 0.27, 0, 1.571)
        .bo(0.03, 0.2, 0.04, FE, 0, 1.85, 0.33)
        .bo(0.14, 0.03, 0.04, FE, 0.06, 1.85, 0.33)
        .bo(0.4, 0.8, 0.06, "#4a2a12", 0, 0.5, 0.25)
        .bl(0.12, J, 0, 0.7, 0.32, 9),
    );
    h.position.set(-3.9 + 0, 0, -2.8);
    return (t, a) => {
      h.rotation.z = Math.sin(t * 26) * 0.05 * (t < 2.2);
      a.neutre().bras(t < 2.2 ? 3 : 1);
      if (t < 2.2) a.saute(t * 0.8);
      a.H.rotation.y = Math.sin(t * 7) * 0.6;
    };
  },
];

/* ---------- comment cela rate */
const ECHEC = [
  /* le seau */ (o) => {
    const s = o.p((q) => q.cy(0.26, 0.45, CI, 0, 0, 0, 0.36, 14).cy(0.33, 0.02, "#dff1f8", 0, 0.42, 0, 0.33, 14)),
      e = o.p((q) => q.cy(1, 0.02, "#a9d8ee", 0, 0, 0, 1, 20));
    return (t, a) => {
      a.neutre();
      const x = a.g.position.x,
        u = lim(t * 2.2);
      s.position.set(x + 0.6 + u * 1.1, Math.sin(u * 3.14) * 0.8, a.g.position.z + 0.2);
      s.rotation.z = -u * 1.9;
      e.visible = t > 0.4;
      e.position.set(x + 1.4, 0.012, a.g.position.z + 0.2);
      e.scale.setScalar(lim(t - 0.3, 0.05, 1.4));
      a.c.rotation.z = -1.45 * ease(lim(t * 1.7));
      a.c.position.y = 0.15 * lim(t * 2);
      a.bras(2.6);
      if (a.C) {
        a.C.position.set(lim(t * 1.5) * 0.8, lim(t * 1.5) * 0.3, 0);
        a.C.rotation.z = t < 1 ? t * 6 : 0.4;
      }
      a.J.forEach((z, i) => (z.rotation.z = t < 2 ? Math.sin(t * 15 + i * 3) * 0.4 : 0));
    };
  },
  /* il éternue, et tout tombe */ (o) => {
    const L = [];
    rep(9, (i) => L.push(o.p((q) => q.bo(0.35, 0.3, 0.35, [BO, J, CI, R][i % 4], 0, 0, 0))));
    return (t, a) => {
      a.neutre();
      if (t < 1) {
        a.T.rotation.z = 0.35 * t;
        a.H.rotation.z = 0.6 * t;
      } else {
        const k = Math.exp(-(t - 1) * 3);
        a.T.rotation.z = -0.9 * k;
        a.H.rotation.z = -0.5 * k;
        a.bras(2.2 * k);
        a.saute((t - 1) * 0.3);
      }
      L.forEach((g, i) => {
        const u = lim((t - 1.05 - i * 0.09) * 1.7);
        g.visible = t > 1;
        g.position.set(a.g.position.x - 1.3 + i * 0.36, 3.6 - 3.55 * u * u, a.g.position.z + Math.sin(i * 2) * 0.7);
        g.rotation.set(u * 3 + i, i, u * 2);
      });
    };
  },
  /* une oie garde les lieux */ (o) => {
    const g = o.p((q) => {
      q.geo(sph(0.42, 1.5, 0.9, 0.8), BL, 0, 0.62, 0)
        .geo(cyl(0.08, 0.11, 0.75, 9), BL, 0.5, 1.05, 0, 0, 0, -0.2)
        .bl(0.16, BL, 0.6, 1.45, 0, 10)
        .geo(cone(0.08, 0.3, 8), OR, 0.83, 1.42, 0, 0, 0, -1.571)
        .bl(0.03, FE, 0.68, 1.5, 0.12, 6)
        .bl(0.03, FE, 0.68, 1.5, -0.12, 6);
      for (const s of [-1, 1]) q.cy(0.03, 0.3, OR, 0, 0, s * 0.15, 0.03, 6).bo(0.25, 0.04, 0.2, OR, 0.08, 0, s * 0.15);
    });
    return (t, a) => {
      const x0 = (a.x0 ??= a.g.position.x),
        u = lim(t * 0.9);
      a.neutre();
      if (t < 0.9) {
        g.position.set(x0 + 3.4 - u * 2.1, 0, a.g.position.z);
        a.bras(3).saute(t * 0.4);
      } else {
        const d = (t - 0.9) * 4.6;
        a.g.position.x = x0 - d;
        a.g.rotation.y = 3.14;
        a.marche(t, 2).bras(2.9);
        g.position.set(x0 + 1.2 - d, Math.abs(Math.sin(t * 14)) * 0.12, a.g.position.z);
        a.c.rotation.z = -0.15;
      }
      g.rotation.y = 3.14;
      g.rotation.z = Math.sin(t * 16) * 0.1;
    };
  },
  /* il a oublié ce qu'il venait faire */ (o) => {
    const b = o.p((q) => {
      q.geo(sph(0.95, 1.35, 0.8, 0.4), BL, 0, 0, 0)
        .bl(0.14, BL, -0.7, -0.8, 0, 8)
        .bl(0.08, BL, -0.9, -1.1, 0, 8);
      q.geo(new T.TorusGeometry(0.24, 0.08, 8, 16, 3.9), R, 0, 0.2, 0.4, 0, 0, -0.7)
        .geo(cyl(0.07, 0.07, 0.24, 8), R, 0, -0.12, 0.4)
        .bl(0.09, R, 0, -0.38, 0.4, 8);
    });
    return (t, a) => {
      a.neutre();
      b.visible = t > 0.5;
      b.position.set(a.g.position.x + 1.2, 3, a.g.position.z);
      b.scale.setScalar(ease(lim((t - 0.5) * 4, 0.01)));
      a.A[1].rotation.z = 2.7;
      a.A[1].rotation.x = -0.3 + Math.sin(t * 9) * 0.12;
      a.H.rotation.z = 0.15;
      a.H.rotation.y = Math.sin(t * 1.8) * 0.5;
      if (t > 3) {
        a.g.rotation.y = 3.14;
        a.marche(t);
        a.g.position.x -= 0.03;
      }
    };
  },
];
/* ---------- comment il est pris */
const PRISE = [
  (o) => {
    const g = acteur(o.g, GARDE, o.mt),
      r = o.p((q) => q.cy(1.5, 0.02, "#fff3c4", 0, 0, 0, 1.5, 28, 1));
    return (t, a) => {
      a.neutre()
        .bras(3)
        .saute(t < 0.8 ? t * 0.5 : 0);
      g.g.position.set(a.g.position.x + lim(5 - t * 5, 1.5, 5), 0, a.g.position.z);
      g.g.rotation.y = 3.14;
      g.neutre();
      t < 0.7 ? g.marche(t, 1.8) : g.bras(1.57, Math.sin(t * 6) * 0.2);
      r.position.set(a.g.position.x, 0.02, a.g.position.z);
      r.visible = Math.sin(t * 20) > -0.6 || t > 0.6;
      a.H.rotation.y = Math.sin(t * 5) * 0.4;
    };
  },
  (o) => {
    const f = o.p((q) => {
        rep(9, (i) =>
          q
            .geo(cyl(0.02, 0.02, 2.4, 5), BO, -1.1 + i * 0.28, 0, 0, 0, 1.571)
            .geo(cyl(0.02, 0.02, 2.4, 5), BO, 0, 0, -1.1 + i * 0.28, 0, 0, 1.571),
        );
        for (const x of [-1.1, 1.1]) for (const z of [-1.1, 1.1]) q.bl(0.1, G, x, 0, z, 8);
      }),
      g = acteur(o.g, GARDE, o.mt);
    return (t, a) => {
      const u = lim(t * 1.8);
      f.position.set(a.g.position.x, 4 - u * u * (4 - 1.75) + (u < 1 ? 0 : -0.4 * lim(t - 0.6)), a.g.position.z);
      f.scale.set(1 - 0.3 * lim(t - 0.5), 1, 1 - 0.3 * lim(t - 0.5));
      a.neutre().bras(2.6);
      a.c.rotation.z = u >= 1 ? Math.sin(t * 9) * 0.12 : 0;
      a.c.position.y = u >= 1 ? -0.1 : 0;
      g.g.position.set(a.g.position.x + lim(6 - t * 3, 1.9, 6), 0, a.g.position.z + 0.3);
      g.g.rotation.y = 3.14;
      g.neutre();
      t < 1.4 ? g.marche(t, 1.4) : g.bras(-0.3);
    };
  },
  (o) => {
    const d = o.p((q) => {
        q.geo(sph(0.4, 1.6, 0.9, 0.8), "#c98d4a", 0, 0.65, 0)
          .bl(0.27, "#c98d4a", 0.72, 1, 0, 12)
          .geo(sph(0.15, 1.3, 0.8, 0.9), "#e8c79a", 0.96, 0.92, 0)
          .bl(0.06, FE, 1.13, 0.96, 0, 7)
          .geo(sph(0.12, 0.5, 1.5, 0.6, 8), MA, 0.68, 1.02, 0.25)
          .geo(sph(0.12, 0.5, 1.5, 0.6, 8), MA, 0.68, 1.02, -0.25)
          .geo(cyl(0.05, 0.07, 0.6, 7), "#c98d4a", -0.72, 0.95, 0, 0, 0, 0.7);
        for (const x of [-0.4, 0.35]) for (const z of [-0.18, 0.18]) q.cy(0.08, 0.45, "#c98d4a", x, 0, z, 0.08, 7);
        q.cy(0.2, 0.06, R, 0.52, 0.8, 0, 0.2, 10);
      }),
      g = acteur(o.g, GARDE, o.mt);
    return (t, a) => {
      const u = lim(t * 1.4);
      d.position.set(
        a.g.position.x + 4.5 - u * 3.4,
        Math.sin(u * 3.14) * 0.7 + (u < 1 ? 0 : Math.abs(Math.sin(t * 9)) * 0.07),
        a.g.position.z,
      );
      d.rotation.set(0, 3.14, u < 1 ? 0 : -0.35);
      a.neutre().bras(2.3);
      a.c.rotation.z = 1.35 * ease(lim((t - 0.6) * 2.4));
      a.c.position.y = a.c.rotation.z * 0.12;
      g.g.position.set(a.g.position.x + lim(7 - t * 2.6, 2.6, 7), 0, a.g.position.z - 0.7);
      g.g.rotation.y = 3.14;
      g.neutre();
      t < 1.7 ? g.marche(t, 1.2) : g.bras(0, 0.4 + Math.sin(t * 7) * 0.3);
    };
  },
];

/* ---------- la fenêtre */
export const DUREE = { agent: 10.6, vu: 6.4 };
export function saynetes(calme) {
  let R3 = null,
    S,
    C,
    X = null,
    div,
    toile,
    txt;
  const lam = new T.MeshLambertMaterial({ vertexColors: true }),
    lu = new T.MeshBasicMaterial({ vertexColors: true }),
    lueur = new T.MeshBasicMaterial({ color: "#fff0b0", transparent: true, opacity: 0.3 }),
    mt = (l, p) => {
      for (const [a, m] of [
        [l.a, lam],
        [l.b, lu],
      ])
        if (a.length) {
          const q = new T.Mesh(T.mergeGeometries(a), m);
          a.forEach((z) => z.dispose());
          q.castShadow = m == lam;
          q.receiveShadow = true;
          p.add(q);
        }
    };
  let he, so;
  function init() {
    div = document.createElement("section");
    div.className = "sayn";
    div.hidden = true;
    div.setAttribute("aria-live", "polite");
    div.innerHTML = '<canvas width="1520" height="620"></canvas><p></p><button>Passer</button>';
    document.body.append(div);
    toile = div.firstChild;
    txt = div.children[1];
    div.onclick = ferme;
    R3 = new T.WebGLRenderer({ canvas: toile, antialias: true });
    R3.setPixelRatio(1);
    R3.setSize(1520, 620, false);
    R3.shadowMap.enabled = true;
    R3.shadowMap.type = T.PCFShadowMap;
    R3.outputColorSpace = T.SRGBColorSpace;
    S = new T.Scene();
    C = new T.OrthographicCamera(-6, 6, 2.5, -2.5, 0.1, 60);
    he = new T.HemisphereLight("#fff", "#8a8070", 2);
    so = new T.DirectionalLight("#fff", 2);
    so.castShadow = true;
    so.shadow.mapSize.set(1024, 1024);
    Object.assign(so.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 0.5, far: 40 });
    so.shadow.bias = -0.002;
    S.add(he, so, so.target);
  }
  function ferme() {
    if (!X) return;
    vide(X.g);
    S.remove(X.g);
    X = null;
    div.hidden = true;
  }
  /* x : {c, res, moi, i, t} */
  function joue(x) {
    if (calme) return;
    if (!R3) init();
    ferme();
    ACT.length = 0;
    const g = groupe(0, 0, 0, S),
      n = Math.abs(x.i * 7 + (x.n || 0)) | 0,
      o = {
        g,
        mt,
        lueur,
        p(f, a = 0, b = 0, c = 0) {
          const k = groupe(a, b, c, g),
            l = new Lot();
          f(l);
          mt(l, k);
          return k;
        },
      },
      nuit = x.res != "vu" && x.res != "scelle",
      q = new Lot(),
      D = DEC[x.c] || DEC.cafe,
      ob = x.res == "scelle" ? 0 : D(q, o);
    if (x.res == "scelle") herbe(q);
    mt(q, g);
    he.color.set(nuit ? "#9fb2e6" : "#ffffff");
    he.groundColor.set(nuit ? "#27304f" : "#b9a888");
    he.intensity = nuit ? 2.1 : 2.4;
    so.color.set(nuit ? "#ffd9a0" : "#fff2d8");
    so.intensity = nuit ? 2.1 : 2.4;
    so.position.set(nuit ? 5 : -6, 9, 7);
    S.background = new T.Color(nuit ? "#141c38" : "#cfe6ee");
    X = { ...x, g, o, ob, t: 0, nuit };
    if (x.res == "scelle") {
      const P = [0, 1].map((i) => acteur(g, { h: ["#22355f"], j: "#1b2746", cas: "#22355f", p: i * 2 })),
        d = acteur(g, {
          h: ["#6a6f78"],
          j: "#39466b",
          p: 0,
          cv: 1,
          dos: (q) => q.bo(0.03, 0.34, 0.08, R, 0.25, 0.28, 0),
        }),
        pq = [0, 1, 2, 3, 4].map((i) =>
          o.p((l) => l.cy(0.16, 0.12, FE, 0, 0, 0, 0.16, 10).cy(0.05, 1, OR, 0, 0, 0, 0.05, 8)),
        ),
        ru = [0, 1, 2, 3].map(() =>
          o.p((l) => rep(8, (k) => l.bo(0.225, 0.16, 0.03, k % 2 ? R : BL, -0.79 + k * 0.225, 0, 0))),
        ),
        v = o.p(
          (l) => {
            l.bo(2.6, 0.6, 1.3, BL, 0, 0.3, 0)
              .bo(1.5, 0.55, 1.2, "#22355f", -0.1, 0.9, 0)
              .bo(2.64, 0.2, 1.34, B, 0, 0.55, 0)
              .bo(0.3, 0.14, 0.9, "#3a7bd5", -0.1, 1.46, 0, 0, 1);
            for (const a of [-0.8, 0.8])
              for (const b of [-0.62, 0.62]) l.geo(cyl(0.27, 0.27, 0.16), FE, a, 0.27, b, 0, 1.571);
          },
          -3.4,
          0,
          -2,
        );
      X.scene = (t) => {
        pq.forEach((z, i) => z.position.set(-1.6 + i * 1.8, 0, 0.6));
        ru.forEach((z, i) => {
          const u = lim(t * 0.9 - i * 0.7);
          z.visible = u > 0;
          z.position.set(-1.6 + i * 1.8 + 0.9 * u, 0.78, 0.6);
          z.scale.x = Math.max(0.01, u);
        });
        const h = lim((t * 0.9) / 4 + 0.02) * 7.2;
        P[0].g.position.set(-1.6 + Math.min(7.2, t * 1.62), 0, 1);
        P[0].neutre();
        t < 4.4 ? P[0].marche(t).bras(1.4) : P[0].bras(-0.2);
        P[1].g.position.set(-2.6, 0, 0.2);
        P[1].neutre().bras(1.5, 0.1);
        P[1].H.rotation.z = -0.2;
        d.g.position.set(1.6, 0, -1.3);
        d.g.rotation.y = -1.2;
        d.neutre().bras(t > 2 ? 2.8 : 0.2, t > 2 ? 2.8 : 0.2);
        d.H.rotation.y = Math.sin(t * 2) * 0.5;
        v.position.x = -3.6;
      };
    } else if (x.res == "vu") {
      const P = [acteur(g, INF, mt), acteur(g, n % 2 ? MED : { ...INF, h: ["#2f9f9a"], p: n % 4, cv: 2 }, mt)];
      X.scene = (t) => {
        ob.go(t + 2, 2);
        P.forEach((a, i) => {
          const f = ob.x - 1.9 - i * 1.15,
            x1 = -6.5 + t * 2.7 - i * 0.7,
            x = Math.min(f, x1);
          a.g.position.set(x, 0, 0.35 - i * 0.75);
          a.neutre();
          if (x < f) a.marche(t + i);
          else {
            const u = t - (f + 6.5 + i * 0.7) / 2.7;
            if (u < 0.7) {
              a.bras(2.4).saute(u * 0.5);
            } else {
              a.bras(i ? 0 : -0.5, i ? 2.5 : -0.5);
              a.H.rotation.y = i ? 0 : Math.sin(u * 2.4) * 0.9;
              a.g.rotation.y = !i && u > 1.6 ? -0.8 : 0;
            }
          }
          if (x < f) a.g.rotation.y = 0;
        });
      };
    } else {
      const a = acteur(g, VIL(n)),
        sous = () => {
          const k = groupe(0, 0, 0, g);
          return {
            ...o,
            g: k,
            p(f, a = 0, b = 0, c = 0) {
              const z = groupe(a, b, c, k),
                l = new Lot();
              f(l);
              mt(l, z);
              return z;
            },
          };
        },
        oE = sous(),
        oF = sous(),
        en = ENNUI[n % (["rumeur", "linge", "fanfare", "parking"].includes(x.c) ? 3 : 4)](oE),
        fi =
          x.res == "ok"
            ? null
            : x.res == "pris"
              ? PRISE[((n / 4) | 0) % PRISE.length](oF)
              : ECHEC[((n / 4) | 0) % ECHEC.length](oF);
      X.scene = (t) => {
        const xE = -1.6,
          xO = ob.x - 1.35;
        a.c.visible = true;
        /* les accessoires d'un moment ne se voient que pendant ce moment */ oE.g.visible = t >= 2.4 && t < 5.4;
        oF.g.visible = t >= 7.6;
        let m = 0,
          tm = 0;
        a.neutre();
        a.g.rotation.y = 0;
        if (t < 2.4) {
          a.x0 = null;
          const x = -6.6 + (xE + 6.6) * lim(t / 2.4);
          a.g.position.set(x, 0, -0.6);
          t % 1.3 > 1.05 ? a.regarde(t * 3) : a.furtif(t);
        } else if (t < 5.4) {
          a.g.position.set(xE, 0, -0.6);
        } else if (t < 6.7) {
          const u = (t - 5.4) / 1.3;
          a.g.position.set(xE + (xO - xE) * u, 0, -0.6 - u * 0.7);
          a.furtif(t);
        } else if (x.res != "pris" || t < 7.6) {
          a.g.position.set(a.x0 == null ? xO : a.g.position.x, 0, -1.3);
        }
        if (t >= 2.4 && t < 5.4) en(t - 2.4, a); /* l'issue ne se voit qu'à la fin */
        if (t >= 6.7 && t < 7.6) {
          a.bras(1.5 + Math.sin(t * 22) * 0.35, 1.4 + Math.cos(t * 19) * 0.35);
          a.T.rotation.z = -0.3;
        }
        if (t >= 7.6) {
          const u = t - 7.6;
          if (x.res == "ok") {
            m = 1;
            tm = u;
            a.neutre();
            if (u < 0.8) a.bras(2.8).saute(u * 0.6);
            else {
              a.g.rotation.y = 3.14;
              a.g.position.x = xO - (u - 0.8) * 3.4;
              a.marche(t, 1.5).bras(1.2);
            }
          } else fi(u, a);
        }
        ob.go(t < 7.6 ? 0 : tm, m);
      };
    }
    txt.textContent = "";
    div.hidden = false;
    image(performance.now(), 1);
  }
  let der = 0;
  function image(ms, force) {
    if (!X) return;
    const dt = force ? 0 : lim((ms - der) / 1000, 0, 0.1);
    der = ms;
    X.t += dt;
    const t = X.t,
      du = X.nuit ? DUREE.agent : DUREE.vu;
    if (t > du + (X.pause || 1.2)) return ferme();
    X.scene(Math.min(t, du));
    const lk = force ? 1 : 1 - Math.exp(-dt * 16);
    for (const a of ACT) a.lisse(lk);
    /* trois plans : large, serré sur l'agent, large sur l'issue */ const p = !X.nuit
      ? [X.res == "scelle" ? 1.6 : X.ob.x - 1, 1.1, 4.6 - 0.8 * ease(lim(t / du))]
      : t < 2.4
        ? [-2.4, 1.2, 5]
        : t < 5.4
          ? [-1.4, 1.15, 3.1 - (0.25 * (t - 2.4)) / 3]
          : t < 7.6
            ? [X.ob.x - 1, 1.1, 2.7 - 0.5 * ease(lim((t - 5.4) / 2.2))]
            : [X.ob.x - 0.9 + (X.res == "ok" ? -0.4 : 0), 1.3, 2.2 + 1.9 * ease(lim((t - 7.6) * 1.6))];
    const h = p[2] / 2 + 0.35,
      w = (h * 1520) / 620;
    C.left = -w;
    C.right = w;
    C.top = h;
    C.bottom = -h;
    C.updateProjectionMatrix();
    C.position.set(p[0] + 3.2, p[1] + 7, p[2] * 0 + 13);
    C.lookAt(p[0], p[1], -0.9);
    R3.render(S, C);
    const dit =
      X.res == "vu"
        ? t > 3
          ? X.txt || ""
          : ""
        : X.res == "scelle"
          ? t > 2.5
            ? "Rien ne se construit ici pendant dix semaines."
            : ""
          : t > 8.4
            ? X.res == "ok"
              ? "Réussi. Il ne reste qu'à attendre."
              : X.res == "rate"
                ? "Raté. " + raison(X.c, "rate", X.i)
                : (X.moi ? "Attrapé. " : "Pris sur le fait. ") + raison(X.c, "pris", X.i)
            : "";
    if (txt.textContent != dit) txt.textContent = dit;
  }
  return {
    joue,
    image,
    ferme,
    en: () => !!X,
    essai: (x, t) => {
      joue(x);
      X.t = t;
      X.pause = 99;
      image(performance.now(), 1);
    },
  };
}

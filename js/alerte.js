/* Ce qu'une crise change sur la carte : les équipes envoyées, leur matériel, l'eau qui gagne, la fumée, et celui que l'on cherche. Dessin seulement ; les règles sont dans js/crises.js. */
import * as T from "./trois.js";
import { rep, groupe, Lot, B, J, R, BL, FE, PEAU } from "./formes.js";
import { FAM, centre } from "./crises.js";
import { SERV } from "./donnees.js";
/* ce que le plan de crise signale à la scène : les lieux menacés, et ceux qui viennent de céder */
export const INFO = { va: [], ko: [] };
const M4 = new T.Matrix4(),
  Q = new T.Quaternion(),
  V = new T.Vector3(),
  E1 = new T.Vector3(1, 1, 1),
  HAUT = new T.Vector3(0, 1, 0),
  C = new T.Color();
const inst = (g, m, n, p) => {
  const i = new T.InstancedMesh(g, m, n);
  i.count = 0;
  i.frustumCulled = false;
  p.add(i);
  return i;
};
/* le matériel posé à côté de chaque équipe */
const OUTIL = {
  courant: "#f0b91e",
  eau: "#5b9bcf",
  oxygene: "#ffffff",
  chaleur: "#dfe3e6",
  froid: "#c22d25",
  crue: "#c9b27c",
  penurie2: "#c98d63",
  contagion: "#ffffff",
  punaises: "#8d8b85",
  telephone: "#152a63",
  nuage: "#5b9bcf",
  isole: "#152a63",
  ascenseur: "#d9822b",
};
export function alerte(S, P, haut) {
  const G = groupe(0, 0, 0, S);
  G.visible = false;
  const la = (c) => new T.MeshLambertMaterial({ color: c });
  const corps = inst(new T.CylinderGeometry(0.13, 0.17, 0.42, 7).translate(0, 0.42, 0), la("#f0b91e"), 40, G),
    tete = inst(new T.SphereGeometry(0.12, 8, 6).translate(0, 0.76, 0), la(PEAU?.[1] || "#d9a07a"), 40, G),
    jambe = inst(new T.CylinderGeometry(0.12, 0.1, 0.24, 6).translate(0, 0.12, 0), la("#152a63"), 40, G),
    boite = inst(new T.BoxGeometry(0.7, 0.5, 0.46).translate(0, 0.3, 0), la("#ffffff"), 40, G),
    roue = inst(
      new T.CylinderGeometry(0.11, 0.11, 0.5, 8).rotateX(Math.PI / 2).translate(0, 0.11, 0),
      la("#262624"),
      80,
      G,
    );
  const eau = inst(
      new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ color: "#4f93bd", transparent: true, opacity: 0.62, depthWrite: false }),
      12,
      G,
    ),
    fumee = inst(
      new T.SphereGeometry(1, 9, 7),
      new T.MeshLambertMaterial({ color: "#8b8a84", transparent: true, opacity: 0.34, depthWrite: false }),
      70,
      G,
    ),
    vapeur = inst(
      new T.SphereGeometry(1, 8, 6),
      new T.MeshLambertMaterial({ color: "#f4f7fb", transparent: true, opacity: 0.4, depthWrite: false }),
      24,
      G,
    ),
    anneau = inst(
      new T.CircleGeometry(1, 36).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ color: "#c22d25", transparent: true, opacity: 0.6, depthWrite: false }),
      12,
      G,
    ),
    lit = inst(new T.BoxGeometry(1.1, 0.16, 0.55).translate(0, 0.1, 0), la("#ffffff"), 16, G);
  const fait = (f) => {
    const g = groupe(0, 0, 0, G),
      l = new Lot();
    f(l);
    l.fin(g);
    g.visible = false;
    return g;
  };
  const sang = fait((l) => {
      l.bo(1, 0.55, 0.5, "#5a4636", 0, 0.3, 0)
        .bo(0.42, 0.42, 0.4, "#4a392c", 0.66, 0.34, 0)
        .bo(0.24, 0.18, 0.22, "#8a6a56", 0.95, 0.28, 0)
        .bo(0.08, 0.05, 0.05, BL, 0.98, 0.3, 0.13)
        .bo(0.08, 0.05, 0.05, BL, 0.98, 0.3, -0.13)
        .bo(0.1, 0.16, 0.06, "#4a392c", 0.55, 0.72, 0.14)
        .bo(0.1, 0.16, 0.06, "#4a392c", 0.55, 0.72, -0.14);
      for (const x of [-0.34, 0.34]) for (const z of [-0.16, 0.16]) l.bo(0.12, 0.32, 0.12, "#3b2e24", x, 0, z);
      l.bo(0.5, 0.06, 0.7, "#c22d25", -0.1, 0.86, 0);
    }),
    armand = fait((l) => {
      l.cy(0.16, 0.5, "#5b9bcf", 0, 0.3, 0, 0.12, 7)
        .cy(0.12, 0.3, "#5b9bcf", 0, 0, 0, 0.12, 6)
        .cy(0.13, 0.24, PEAU?.[0] || "#e8b893", 0, 0.82, 0, 0.12, 8)
        .bo(0.34, 0.04, 0.24, "#c98d63", 0.3, 0.55, 0)
        .cy(0.05, 0.08, "#f0b91e", 0.24, 0.6, 0.04, 0.05, 6)
        .cy(0.05, 0.08, "#f0b91e", 0.36, 0.6, -0.04, 0.05, 6);
    }),
    medecin = fait((l) => {
      l.cy(0.2, 0.66, BL, 0, 0.22, 0, 0.13, 7)
        .cy(0.12, 0.24, "#262624", 0, 0, 0, 0.12, 6)
        .cy(0.13, 0.24, PEAU?.[2] || "#c98d63", 0, 0.9, 0, 0.12, 8)
        .bo(0.16, 0.03, 0.03, "#262624", 0, 1.02, 0.13)
        .bo(0.05, 0.3, 0.03, "#262624", 0, 0.55, 0.19);
    }),
    valise = fait((l) => {
      l.bo(0.9, 0.62, 0.34, "#262624", 0, 0.06, 0).bo(0.3, 0.08, 0.08, "#44443f", 0, 0.7, 0);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 6.28;
        l.cy(0.07, 0.5, i % 2 ? R : BL, Math.cos(a) * 2.6, 0, Math.sin(a) * 2.6, 0.12, 6);
      }
    }),
    tentes = fait((l) => {
      for (const x of [-1.5, 0, 1.5]) {
        l.bo(1.2, 0.9, 1.6, "#ffffff", x, 0, 0)
          .bo(1.3, 0.14, 1.7, B, x, 0.9, 0)
          .bo(0.5, 0.7, 0.06, "#5b9bcf", x, 0, 0.8);
      }
      for (let i = 0; i < 7; i++) l.bo(0.3, 0.26, 0.26, "#f0b91e", -2 + i * 0.6, 0, 1.7);
    });
  const H1 = (E, s) => {
    const b = s.b && E.bats.find((z) => z.id == s.b);
    return b ? SERV[b.k].t / 2 + 0.35 : 0.9;
  };
  let vuT = -99,
    lgN = 0,
    tA = 0;
  const PE = {};
  const pose = (m, i, x, y, z, r = 0, s = 1) => {
    Q.setFromAxisAngle(HAUT, r);
    M4.compose(V.set(x, y, z), Q, E1.set(s, s, s));
    m.setMatrixAt(i, M4);
  };
  return {
    image(E, t, vis) {
      const c = E.cs,
        on = !!c && !c.fini && vis;
      G.visible = on;
      if (!on) return;
      const F = FAM[c.k],
        PO = c.S.map((s) => {
          const [x, z] = centre(E, s);
          return [x * P, z * P, H1(E, s) * P];
        });
      let n = 0,
        k = 0,
        r = 0;
      const ou = OUTIL[c.k];
      if (ou) boite.material.color.set(ou);
      /* chaque équipe marche jusqu'au lieu où on l'envoie, avec son matériel */
      const dt = Math.min(0.1, Math.max(0, t - tA));
      tA = t;
      const rg = {};
      for (const q of c.eq || []) {
        if (q.ab > c.t || k >= 20) continue;
        const u = (rg[q.p] = (rg[q.p] ?? -1) + 1),
          [x, z, d] = PO[q.p],
          a = 0.5 + u * 1.05,
          gx = x + Math.cos(a) * d * 1.1,
          gz = z + Math.sin(a) * d * 1.1,
          g = (PE[q.i] ??= [gx, gz, 0]),
          lx = gx - g[0],
          lz = gz - g[1],
          L = Math.hypot(lx, lz),
          v = Math.min(L, dt * Math.max(4, L * 1.3)),
          ma = L > 0.15;
        if (L > 1e-3) {
          g[0] += (lx / L) * v;
          g[1] += (lz / L) * v;
        }
        if (ma) g[2] = Math.atan2(lx, lz);
        const bx = g[0],
          bz = g[1];
        for (let p = 0; p < 2 && n < 40; p++) {
          const w = t * 0.9 + u * 2 + p * 3 + q.i,
            ax = ma ? bx + (p ? 0.35 : -0.35) : bx + Math.sin(w) * 0.32 + (p ? 0.45 : -0.35),
            az = ma ? bz + (p ? 0.2 : -0.2) : bz + Math.cos(w * 0.8) * 0.3 + 0.5,
            y = Math.abs(Math.sin(t * (ma ? 11 : 5) + p * 2 + u)) * (ma ? 0.11 : 0.05);
          for (const m of [corps, tete, jambe]) pose(m, n, ax, y, az, ma ? g[2] : w);
          n++;
        }
        if (ou) {
          const r0 = ma ? g[2] + 1.57 : -a + 1.57;
          pose(boite, k, bx, 0, bz, r0);
          pose(roue, r++, bx - 0.2, 0, bz, r0);
          pose(roue, r++, bx + 0.2, 0, bz, r0);
        }
        k++;
      }
      /* un cercle au sol sous les lieux qui vont céder, plein quand ils cèdent */
      let an = 0;
      const pu = 1 + Math.sin(t * 4) * 0.05;
      for (const i of [...INFO.va, ...INFO.ko])
        if (an < 12 && PO[i]) pose(anneau, an++, PO[i][0], 0.1, PO[i][1], 0, PO[i][2] * 1.35 * pu);
      anneau.count = an;
      corps.count = tete.count = jambe.count = n;
      boite.count = ou ? k : 0;
      roue.count = ou ? r : 0;
      eau.count = 0;
      if (c.k == "crue") {
        let i = 0;
        c.S.forEach((s, j) => {
          if (s.v < 4) return;
          const [x, z, d] = PO[j],
            e = (1.2 + d * 1.35 * Math.min(1, s.v / 80)) * (1 + Math.sin(t * 1.3 + j) * 0.03);
          pose(eau, i++, x, 0.09 + j * 0.004, z, j, e);
        });
        eau.count = i;
      }
      fumee.count = 0;
      if (c.k == "nuage") {
        let i = 0;
        c.S.forEach((s, j) => {
          const [x, z, d] = PO[j],
            m = Math.round((s.v / 100) * 10);
          for (let q = 0; q < m && i < 70; q++) {
            const g = (t * 0.05 + q * 0.31 + j * 0.17) % 1;
            pose(
              fumee,
              i++,
              x + Math.sin(q * 2.4 + t * 0.2) * d + g * 3 - 1.5,
              2 + (q % 4) * 1.1 + Math.sin(t * 0.5 + q) * 0.3,
              z + Math.cos(q * 1.9 + t * 0.15) * d,
              q,
              (0.9 + (q % 3) * 0.35) * (1.1 - Math.abs(g - 0.5)),
            );
          }
        });
        fumee.count = i;
      } else if (INFO.ko.length) {
        let i = 0;
        for (const j of INFO.ko)
          if (PO[j]) {
            const [x, z, d] = PO[j];
            for (let q = 0; q < 12 && i < 70; q++) {
              const g = (t * 0.45 + q * 0.083) % 1;
              pose(
                fumee,
                i++,
                x + Math.sin(q * 2.4) * d * (0.4 + g * 0.6),
                0.8 + g * 4.5,
                z + Math.cos(q * 1.9) * d * (0.4 + g * 0.6),
                q,
                (0.35 + g * 0.9) * (1.1 - g * 0.7),
              );
            }
          }
        fumee.count = i;
      }
      vapeur.count = 0;
      if (c.k == "legio" || (c.k == "chlore" && !c.propre)) {
        let i = 0;
        (c.k == "legio" ? c.S.map((s, j) => (s.vu == 1 ? -1 : j)) : [0]).forEach((j) => {
          if (j < 0) return;
          const [x, z, d] = PO[j];
          for (let q = 0; q < 5 && i < 24; q++) {
            const g = (t * 0.18 + q * 0.2 + j * 0.13) % 1;
            pose(
              vapeur,
              i++,
              x + Math.sin(q * 2.1 + t * 0.3) * 0.5 + (c.k == "chlore" ? Math.cos(q) * d : 0),
              0.6 + g * 3.2,
              z + d * 0.9 + Math.cos(q) * 0.3,
              q,
              0.25 + g * 0.7,
            );
          }
        });
        vapeur.material.color.set(c.k == "chlore" ? "#d9e08a" : "#f4f7fb");
        vapeur.count = i;
      }
      lit.count = 0;
      if (c.k == "punaises") {
        let i = 0;
        c.S.forEach((s, j) => {
          const [x, z, d] = PO[j];
          for (let q = 0; q < Math.min(5, Math.round(s.v / 18)) && i < 16; q++)
            pose(lit, i++, x - d * 0.9, 0.17 * q, z + d * 0.9, 0.1 * q + j);
        });
        lit.count = i;
      }
      for (const m of [anneau, corps, tete, jambe, boite, roue, eau, fumee, vapeur, lit])
        if (m.count) m.instanceMatrix.needsUpdate = true;
      /* celui que l'on cherche se montre un instant à chaque témoignage, puis disparaît */
      if (lgN != c.pn) {
        lgN = c.pn;
        vuT = t;
      }
      const cible = { sanglier: sang, disparu: armand, faux: medecin }[c.k];
      for (const g of [sang, armand, medecin]) g.visible = false;
      if (cible && c.tem != null) {
        const [x, z, d] = PO[c.gagne ? c.ou : c.tem],
          a = t - vuT;
        cible.visible = !!c.gagne || a < 8;
        if (cible.visible) {
          const w = c.gagne ? 0 : a * 0.7;
          cible.position.set(x - d + w, Math.abs(Math.sin(t * (c.gagne ? 0 : 9))) * 0.08, z + d);
          cible.rotation.y = c.gagne ? 0.6 : 0;
          cible.scale.setScalar(c.k == "sanglier" ? 1.25 : 1.15);
        }
      }
      valise.visible = c.k == "valise" && !c.gagne;
      if (valise.visible) {
        const e = E.ile;
        valise.position.set(c.S[0] ? PO[0][0] : ((e.x0 + e.x1) / 2) * P, 0, (e.z1 - 0.4) * P);
      }
      tentes.visible = c.k == "chlore" && !!c.propre;
      if (tentes.visible) tentes.position.set(PO[0][0], 0, PO[0][1] + PO[0][2] + 1.1);
    },
  };
}

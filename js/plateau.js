/* Ce que la carte montre pendant une crise jouée sur les cases, sauf la crue (eaux.js) : cases éclairées, barrières, lignes, rideaux d'eau, tentes, examens, marcheurs, foule, ambulances, fumée. Dessin seulement ; la liste des objets vient de VU.montre.
   K : cases [case, couleur] ; O : objets [case, sorte, couleur] ; H : personnes [case, couleur, numéro, sorte] ; N : cases de fumée, V : sens du vent ; A : trajets d'ambulances. */
import * as T from "./trois.js";
import { B, J, BL, FE, OR, CI, R, PEAU, Lot, groupe, vide } from "./formes.js";
import { xz, voisins } from "./cases.js";
import { VUE } from "./eaux.js";
const BLEU = "#23479a",
  M4 = new T.Matrix4(),
  Q = new T.Quaternion(),
  P3 = new T.Vector3(),
  E3 = new T.Vector3(),
  X = new T.Vector3(0, 1, 0),
  col = new T.Color();
export function plateau(S, P, haut) {
  const G = groupe(0, 0, 0, S),
    gF = groupe(0, 0, 0, G),
    L = [];
  G.visible = false;
  const inst = (g, n, o = 1, c = "#ffffff") => {
      const i = new T.InstancedMesh(
        g,
        new T.MeshLambertMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o == 1 }),
        n,
      );
      i.count = 0;
      i.frustumCulled = false;
      i.castShadow = o == 1;
      i.receiveShadow = true;
      G.add(i);
      L.push(i);
      return i;
    },
    dalle = inst(new T.BoxGeometry(P * 0.94, 0.06, P * 0.94), 700, 0.72),
    jaune = inst(new T.BoxGeometry(P * 0.96, 0.08, P * 0.96), 60, 0.9, J),
    pied = inst(new T.BoxGeometry(0.16, 0.9, 0.16), 200, 1, FE),
    barre = inst(new T.BoxGeometry(P * 0.92, 0.34, 0.14), 200, 1, R),
    blanc = inst(new T.BoxGeometry(P * 0.2, 0.35, 0.16), 400, 1, B),
    fil = inst(new T.BoxGeometry(0.34, 0.2, P / 2 + 0.17), 700),
    eau = inst(new T.BoxGeometry(P * 0.96, 2.1, 0.26), 120, 0.62, CI),
    hampe = inst(new T.CylinderGeometry(0.07, 0.07, 1.7, 6), 60, 1, FE),
    boule = inst(new T.SphereGeometry(0.5, 14, 10), 60),
    corps = inst(new T.CylinderGeometry(0.25, 0.34, 0.85, 9), 500),
    tete = inst(new T.SphereGeometry(0.24, 10, 8), 500),
    bete = inst(new T.SphereGeometry(0.6, 12, 9), 8),
    fume = inst(new T.SphereGeometry(P * 0.72, 10, 8), 700, 0.5, "#6d6660"),
    amb = groupe(0, 0, 0, G);
  fume.castShadow = false;
  const mets = (m, x, y, z, r = 0, c = null, sx = 1, sy = 1, sz = 1) => {
    if (m.count >= m.instanceMatrix.count) return;
    M4.compose(P3.set(x, y, z), Q.setFromAxisAngle(X, r), E3.set(sx, sy, sz));
    m.setMatrixAt(m.count, M4);
    if (c) m.setColorAt(m.count, col.set(c));
    m.count++;
  };
  /* cinq ambulances, réutilisées */
  const camion = () => {
    const l = new Lot();
    l.bo(1.05, 0.95, 1.9, B, 0, 0.3, -0.2)
      .bo(1, 0.6, 0.7, B, 0, 0.3, 1.05)
      .bo(0.85, 0.35, 0.06, CI, 0, 0.6, 1.42)
      .bo(1.08, 0.18, 1.9, R, 0, 0.55, -0.2)
      .bo(0.5, 0.14, 0.2, BLEU, 0, 1.25, 0.4);
    for (const s of [-0.5, 0.5])
      for (const a of [-0.75, 0.9]) l.geo(new T.CylinderGeometry(0.24, 0.24, 0.14, 10), FE, s, 0.24, a, 0, 0, 1.57);
    return l.fin(amb);
  };
  const CAM = [];
  let cle = "",
    pris = null;
  function fixe(j, O) {
    vide(gF);
    const l = new Lot();
    for (const [i, k, c] of O) {
      const [x, z] = xz(j, i).map((v) => (v + 0.5) * P);
      if (k == "source") {
        l.bo(1.5, 0.3, 2, FE, x, 0.1, z)
          .bo(1.4, 1.1, 1.3, OR, x, 0.4, z - 0.3)
          .bo(1.42, 0.3, 1.32, c, x, 0.8, z - 0.3)
          .bo(1.3, 0.8, 0.6, BL, x, 0.4, z + 0.7)
          .cy(0.14, 0.7, FE, x + 0.4, 1.5, z - 0.5);
      } else if (k == "ombre") l.bo(1.5, 0.12, 2, J, x, 0.05, z);
      else if (k == "tente") {
        const a = x + P / 2,
          b = z + P / 2;
        l.fo(
          [
            [-P * 0.92, 0],
            [P * 0.92, 0],
            [P * 0.92, 1],
            [0, 2.3],
            [-P * 0.92, 1],
          ],
          P * 1.7,
          B,
          a,
          0.05,
          b - P * 0.85,
        )
          .bo(0.9, 0.28, 0.06, R, a, 0.95, b + P * 0.86)
          .bo(0.28, 0.9, 0.06, R, a, 0.64, b + P * 0.86)
          .bo(1, 0.6, 0.05, FE, a, 0, b + P * 0.86);
      }
    }
    if (l.a.length) l.fin(gF);
  }
  function image(E, t, calme) {
    const c = E.cs,
      an = VUE.an;
    G.visible = !!c?.pl && c.pl != "crue" && (!c.fini || !!an);
    if (!G.visible) {
      pris = null;
      return;
    }
    const j = an ? an.j : VUE.w?.bt ? VUE.w : c.cr;
    if (!an && VUE.m) pris = VUE.m;
    const m = pris;
    if (!m) return;
    const pos = (i) => xz(j, i).map((v) => (v + 0.5) * P),
      f = an ? Math.min(1, an.t / Math.max(0.5, an.d - 0.5)) : 0,
      k2 = JSON.stringify([m.O.filter((o) => ["source", "ombre", "tente"].includes(o[1])), c.n]);
    if (k2 != cle) {
      cle = k2;
      fixe(j, m.O);
    }
    for (const z of L) z.count = 0;
    const pu = calme ? 1 : 0.94 + 0.06 * Math.sin(t * 5);
    if (!an) {
      m.K.forEach(([i, co], n) => {
        const [x, z] = pos(i),
          b = j.bt[i];
        mets(dalle, x, (b > 0 && b < 1e9 ? haut(b) + 0.15 : 0.06) + (n % 7) * 0.003, z, 0, co);
      });
      for (const i of VUE.cib) mets(jaune, pos(i)[0], 0.14, pos(i)[1], 0, null, pu, 1, pu);
      if (VUE.cur >= 0 && j.bt[VUE.cur] == 0) mets(jaune, pos(VUE.cur)[0], 0.12, pos(VUE.cur)[1], 0, null, 0.8, 1, 0.8);
      const b = VUE.sel && E.bats.find((b) => b.id == VUE.sel);
      if (b) {
        const C = j.bt.map((v, i) => i).filter((i) => j.bt[i] == b.id);
        for (const i of C) mets(jaune, pos(i)[0], haut(b.id) + 0.12, pos(i)[1], 0, null, 1.04, 1, 1.04);
      }
    }
    const V = voisins(j),
      li = new Set(m.O.filter((o) => o[1] == "cable" || o[1] == "source").map((o) => o[0]));
    for (const [i, k, co] of m.O) {
      const [x, z] = pos(i);
      if (k == "barriere") {
        const r = ((i % 2) * Math.PI) / 2,
          ca = Math.cos(r),
          sa = Math.sin(r);
        for (const s of [-0.8, 0.8]) mets(pied, x + s * ca, 0.45, z - s * sa, r);
        mets(barre, x, 0.75, z, r);
        for (const s of [-0.45, 0.45]) mets(blanc, x + s * ca, 0.75, z - s * sa, r);
      } else if (k == "rideau") {
        const r = m.V?.[0] ? Math.PI / 2 : 0;
        mets(eau, x, 1.05 + (calme ? 0 : 0.08 * Math.sin(t * 6 + i)), z, r);
      } else if (k == "tube") {
        mets(hampe, x, (j.bt[i] > 0 ? haut(j.bt[i]) : 0) + 0.85, z);
        mets(boule, x, (j.bt[i] > 0 ? haut(j.bt[i]) : 0) + 1.9, z, 0, co);
      } else if (k == "cable") {
        let n = 0;
        V[i].forEach((v) => {
          const b = j.on?.includes(j.bt[v]);
          if (!li.has(v) && !b) return;
          n++;
          const [a, e] = pos(v),
            r = a != x ? Math.PI / 2 : 0;
          mets(fil, x + (a - x) / 4, 0.18, z + (e - z) / 4, r, co);
        });
        if (!n) mets(fil, x, 0.18, z, 0, co);
      }
    }
    /* les personnes : elles avancent pendant le tour */
    const pers = (x, z, co, i, pas, s = 1) => {
      const y = pas && !calme ? Math.abs(Math.sin(t * 9 + i)) * 0.14 : 0;
      mets(corps, x, 0.5 * s + y, z, 0, co, s, s, s);
      mets(tete, x, 1.12 * s + y, z, 0, PEAU[i % 4], s, s, s);
    };
    for (const [i, co, n, k] of m.H) {
      let [x, z] = pos(i),
        r = 0,
        va = 0;
      const d = an?.r?.dep?.find((d) => d.n == n);
      if (d?.p.length) {
        const C = [d.de, ...d.p],
          u = f * (C.length - 1),
          a = Math.min(C.length - 2, Math.floor(u)),
          [x0, z0] = pos(C[a]),
          [x1, z1] = pos(C[a + 1]);
        x = x0 + (x1 - x0) * (u - a);
        z = z0 + (z1 - z0) * (u - a);
        r = Math.atan2(x1 - x0, z1 - z0);
        va = 1;
        if (d.id && f >= 1) continue;
      }
      if (k == "foule")
        for (const [a, b, q] of [
          [-0.5, -0.35, 0],
          [0.45, -0.1, 1],
          [-0.1, 0.55, 2],
        ])
          pers(x + a, z + b, [co, "#e0a100", "#5b9bcf"][(q + i) % 3], i * 3 + q, 1, 0.95);
      else if (k == "sanglier") {
        const y = va && !calme ? Math.abs(Math.sin(t * 12)) * 0.15 : 0;
        mets(bete, x, 0.75 + y, z, r, co, 1, 0.85, 1.5);
        mets(bete, x + Math.sin(r) * 0.95, 0.75 + y, z + Math.cos(r) * 0.95, r, "#4d3824", 0.55, 0.55, 0.8);
      } else pers(x, z, co, n, va, 1.55);
    }
    if (an?.r?.neuves && m.H[0]?.[3] !== undefined && j.fo)
      an.r.neuves.slice(0, Math.ceil(an.r.neuves.length * Math.min(1, f * 1.6))).forEach((i) => {
        const [x, z] = pos(i);
        for (const [a, b, q] of [
          [-0.5, -0.35, 0],
          [0.45, -0.1, 1],
          [-0.1, 0.55, 2],
        ])
          pers(x + a, z + b, ["#8a3f8f", "#e0a100", "#5b9bcf"][(q + i) % 3], i * 3 + q, 1, 0.95);
      });
    /* la fumée glisse avec le vent, puis s'étale sur ses nouvelles cases */
    if (m.N) {
      const C = an && f > 0.99 ? an.r.nu : m.N,
        [dx, dz] = an && f <= 0.99 ? m.V.map((v) => v * 4 * P * f) : [0, 0];
      for (const i of C) {
        const [x, z] = pos(i);
        mets(fume, x + dx, 2.1 + 0.5 * Math.sin(i * 1.7 + (calme ? 0 : t * 0.7)), z + dz, 0, null, 1, 0.75, 1);
      }
      if (an && f <= 0.99)
        for (const i of an.r.vu.slice(0, Math.ceil(an.r.vu.length * f)))
          mets(fume, pos(i)[0], 2, pos(i)[1], 0, null, 0.9, 0.7, 0.9);
    }
    /* une ambulance pour trois blessés, sur la route annoncée */
    const A = m.A || [];
    let u = 0;
    for (const a of A)
      for (let n = 0; n < Math.ceil(a.n / 3) && u < 8; n++, u++) {
        const g = (CAM[u] ??= camion()),
          s = an ? f * 1.5 - n * 0.22 : 0;
        g.visible = !an || (s >= 0 && s < 1.02);
        const C = a.r,
          [ex, ez] = pos(C[0]),
          D = [[ex, ez + P * 3 + (an ? 0 : u * 2.5)], ...C.map(pos)],
          w = Math.max(0, Math.min(0.999, s)) * (D.length - 1),
          q = Math.floor(w),
          [x0, z0] = D[q],
          [x1, z1] = D[Math.min(D.length - 1, q + 1)];
        g.position.set(x0 + (x1 - x0) * (w - q), 0.05, z0 + (z1 - z0) * (w - q));
        g.rotation.y = Math.atan2(x1 - x0, z1 - z0);
      }
    for (; u < CAM.length; u++) CAM[u].visible = false;
    for (const z of L) {
      z.instanceMatrix.needsUpdate = true;
      if (z.instanceColor) z.instanceColor.needsUpdate = true;
    }
  }
  return { image };
}

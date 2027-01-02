/* La crue sur la carte : les creux du terrain, l'eau, celle qui viendra au tour suivant, les sacs, les bassins, les panneaux, le poste électrique, le camion et la pelleteuse. Dessin seulement : les règles sont dans js/crue.js. */
import * as T from "./trois.js";
import { R, B, J, BL, FE, OR, CI, PEAU, rep, Lot, groupe, vide } from "./formes.js";
import { POSTE, PELLE, xz, bat } from "./crue.js";
import { SERV } from "./donnees.js";
/* ce que le plan de la crise demande de montrer : w, la partie avec le geste essayé ; pv, l'eau du prochain tour ; cib, les cases à toucher ; an, l'eau qui monte */
export const VUE = { w: null, pv: null, cib: [], zone: [], rive: [], cur: -1, sel: 0, an: null };
const M4 = new T.Matrix4(),
  Q = new T.Quaternion(),
  P3 = new T.Vector3(),
  E3 = new T.Vector3(),
  X = new T.Vector3(0, 1, 0),
  col = new T.Color();
export function eaux(S, P, entree) {
  const G = groupe(0, 0, 0, S),
    gF = groupe(0, 0, 0, G);
  G.visible = false;
  const inst = (g, m, n) => {
    const i = new T.InstancedMesh(g, m, n);
    i.count = 0;
    i.frustumCulled = false;
    i.receiveShadow = true;
    G.add(i);
    return i;
  };
  const la = (c, o = 1) => new T.MeshLambertMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o == 1 }),
    plat = new T.BoxGeometry(P, 0.05, P),
    N = 700,
    creux = inst(plat, la("#ffffff", 0.42), N),
    eau = inst(new T.BoxGeometry(P, 0.5, P), la("#2f78a8", 0.9), N),
    viens = inst(new T.BoxGeometry(P * 0.9, 0.05, P * 0.9), la("#cfeafc", 0.92), 200),
    chev = inst(
      new T.ExtrudeGeometry(
        new T.Shape(
          [
            [-0.5, -0.45],
            [0, 0.05],
            [0.5, -0.45],
            [0.5, -0.05],
            [0, 0.45],
            [-0.5, -0.05],
          ].map((p) => new T.Vector2(...p)),
        ),
        { depth: 0.05, bevelEnabled: false },
      ).rotateX(Math.PI / 2),
      la("#1f4f86"),
      200,
    ),
    jaune = inst(new T.BoxGeometry(P * 0.96, 0.07, P * 0.96), la("#f0b91e", 0.85), 300),
    rouge = inst(new T.BoxGeometry(P * 0.94, 0.06, P * 0.94), la("#c22d25", 0.8), 20),
    fond = inst(new T.BoxGeometry(P, 0.06, P), la("#6b4f33"), 120),
    sac1 = inst(new T.BoxGeometry(P * 0.9, 0.34, P * 0.9), la("#d8c08a"), 120),
    sac2 = inst(new T.BoxGeometry(P * 0.62, 0.34, P * 0.62), la("#efdfb4"), 120);
  sac1.castShadow = sac2.castShadow = true;
  const mets = (m, x, y, z, r = 0, sx = 1, sy = 1, sz = 1) => {
    if (m.count >= m.instanceMatrix.count) return;
    M4.compose(P3.set(x, y, z), Q.setFromAxisAngle(X, r), E3.set(sx, sy, sz));
    m.setMatrixAt(m.count++, M4);
  };
  let cle = "";
  /* ce qui ne bouge pas pendant le tour : panneaux, poste, patients à l'étage, engins */
  function fixe(E, j) {
    vide(gF);
    const q = new Lot(),
      c = (i) => xz(j, i).map((v) => (v + 0.5) * P);
    if (j.pe >= 0) {
      const [x, z] = c(j.pe),
        no = j.noy.includes(POSTE);
      q.bo(1.5, 0.2, 1.5, "#8d8b85", x, 0, z)
        .bo(1.15, 1.25, 1.15, no ? "#45443f" : OR, x, 0.2, z)
        .bo(1.35, 0.16, 1.35, no ? "#33322e" : BL, x, 1.45, z)
        .fo(
          [
            [-0.14, 0],
            [0.1, 0],
            [0.02, 0.28],
            [0.22, 0.28],
            [-0.1, 0.8],
            [-0.02, 0.42],
            [-0.24, 0.42],
          ],
          0.05,
          no ? "#6f6d66" : J,
          x,
          0.4,
          z + 0.58,
        );
    }
    for (const k in j.por) {
      const b = bat(E, +k),
        [x, z, t] = b
          ? [(b.x + SERV[b.k].t / 2) * P, (b.z + SERV[b.k].t / 2) * P, SERV[b.k].t * P]
          : [...c(j.pe), P * 0.95];
      for (const s of [-1, 1]) {
        q.bo(t + 0.3, 0.85, 0.16, J, x, 0, z + (s * (t + 0.15)) / 2);
        q.bo(0.16, 0.85, t + 0.3, J, x + (s * (t + 0.15)) / 2, 0, z);
      }
      rep(Math.round(t), (i) => q.bo(0.14, 0.86, 0.18, FE, x - t / 2 + i + 0.5, 0, z + (t + 0.15) / 2 + 0.01));
    }
    /* le camion de sacs à l'entrée : on y compte ce qui reste */
    const { x: ex, z: ez } = entree(E),
      n = Math.max(0, j.st - j.nf.length);
    q.bo(1.5, 0.9, 1.5, B, ex, 0.45, ez - 2.1)
      .bo(1.3, 0.5, 0.1, CI, ex, 0.85, ez - 2.88)
      .bo(1.6, 0.16, 3.4, FE, ex, 0.4, ez + 0.3)
      .bo(1.6, 0.3, 0.1, B, ex, 0.56, ez + 1.95);
    for (const s of [-0.75, 0.75])
      for (const a of [-2, 0.3, 1.4])
        q.geo(new T.CylinderGeometry(0.34, 0.34, 0.2, 12), "#262624", ex + s, 0.34, ez + a, 0, 0, 1.57);
    rep(Math.min(8, n), (i) =>
      q.bo(
        0.66,
        0.3,
        0.68,
        "#e5cf97",
        ex - 0.36 + (i % 2) * 0.72,
        0.56 + 0.3 * ((i / 4) | 0),
        ez - 0.7 + (((i / 2) | 0) % 2) * 0.9 + 0.3,
      ),
    );
    if (j.t >= PELLE(j)) {
      const a = j.ba.length ? c(j.ba.at(-4)) : [ex + 2.8, ez],
        x = a[0] - (j.ba.length ? 1.7 : 0),
        z = a[1];
      q.bo(1.5, 0.35, 1.9, "#262624", x, 0, z)
        .bo(1.15, 0.85, 1.2, J, x, 0.35, z - 0.1)
        .bo(0.18, 0.18, 1.7, J, x + 0.3, 1.35, z + 1, 0)
        .bo(0.18, 1, 0.18, J, x + 0.3, 0.5, z + 1.8)
        .bo(0.6, 0.4, 0.45, "#45443f", x + 0.3, 0.15, z + 1.85);
    }
    q.fin(gF);
    /* les patients mis à l'abri se voient sur le toit de leur bâtiment */
    const h = new Lot();
    for (const k in j.et) {
      const b = bat(E, +k);
      if (!b || !j.et[k]) continue;
      const t = (SERV[b.k].t / 2) * P,
        y = (entree.haut?.(b.id) ?? 2) + 0.1,
        u = Math.max(1, Math.min(12, Math.round(j.et[k] / 5)));
      rep(u, (i) => {
        const x = b.x * P + t - 1.5 + (i % 4) * 0.95,
          z = b.z * P + t - 0.6 + ((i / 4) | 0) * 0.95;
        h.cy(0.24, 0.62, [CI, BL, B, R][i % 4], x, y, z, 0.19, 8).bl(
          0.2,
          PEAU?.[i % 4] || "#e9b48c",
          x,
          y + 0.82,
          z,
          9,
        );
      });
    }
    if (h.a.length) h.fin(gF);
  }
  function image(E, t, calme) {
    const c = E.cs,
      j0 = c?.pl == "crue" && !c.fini ? c.cr : null;
    G.visible = !!j0;
    if (!j0) {
      cle = "";
      return;
    }
    const an = VUE.an,
      j = an ? an.j : VUE.w?.al ? VUE.w : j0,
      pv = an ? null : VUE.pv,
      pos = (i) => xz(j, i).map((v) => (v + 0.5) * P);
    const k2 = JSON.stringify([
      j.por,
      j.et,
      j.noy.length,
      j.st - j.nf.length,
      j.t,
      j.ba.length,
      Math.round((entree.haut?.(c.S[0]?.b) ?? 0) * 8),
    ]);
    if (k2 != cle) {
      cle = k2;
      fixe(E, j);
    }
    for (const m of [creux, eau, viens, chev, jaune, rouge, fond, sac1, sac2]) m.count = 0;
    const tr = [...j.al].sort((a, b) => a - b),
      b1 = tr[(tr.length * 0.25) | 0],
      b2 = tr[(tr.length * 0.5) | 0];
    const mouil = new Set(j.eau);
    if (an)
      for (const i of an.r.neuves.slice(0, Math.ceil((an.r.neuves.length * an.t) / Math.max(0.5, an.d - 0.6))))
        mouil.add(i);
    j.al.forEach((a, i) => {
      if (j.bt[i] || mouil.has(i) || a > b2) return;
      const [x, z] = pos(i);
      creux.setColorAt(creux.count, col.set(a <= b1 ? "#3f6f73" : "#7fa08a"));
      mets(creux, x, 0.045, z);
    });
    for (const i of mouil) {
      const [x, z] = pos(i);
      mets(eau, x, -0.02 + (calme ? 0 : Math.sin(t * 2.2 + i) * 0.045), z);
    }
    const ba = new Set(j.ba);
    for (const i of ba) if (!mouil.has(i)) mets(fond, ...[pos(i)[0], 0.06, pos(i)[1]]);
    for (const i of j.sac) {
      const [x, z] = pos(i);
      mets(sac1, x, 0.2, z);
      mets(sac2, x, 0.54, z, 0.4);
    }
    if (pv)
      for (const i of pv.neuves) {
        const [x, z] = pos(i);
        mets(viens, x, j.bt[i] ? 0.12 : 0.09, z);
        /* le sens de l'eau : depuis la case mouillée la plus proche */
        const [cx, cz] = [x / P - j.x0 - j.w / 2, z / P - j.z0 - j.h / 2],
          v = [i - 1, i + 1, i - j.w, i + j.w],
          s = v.findIndex(
            (k) => mouil.has(k) || (pv.neuves.indexOf(k) >= 0 && pv.neuves.indexOf(k) < pv.neuves.indexOf(i)),
          ),
          r =
            s >= 0
              ? [Math.PI / 2, -Math.PI / 2, 0, Math.PI][s]
              : Math.abs(cx) > Math.abs(cz)
                ? cx < 0
                  ? 1.57
                  : -1.57
                : 0,
          u = calme ? 0 : ((t * 0.9 + i * 0.13) % 1) - 0.5;
        mets(chev, x + Math.sin(r) * u * 1.1, 0.2, z + Math.cos(r) * u * 1.1, r);
      }
    const pu = calme ? 1 : 0.94 + 0.06 * Math.sin(t * 5);
    for (const i of VUE.cib) if (!j.sac.includes(i)) mets(jaune, pos(i)[0], 0.16, pos(i)[1], 0, pu, 1, pu);
    for (const i of VUE.zone) mets(jaune, pos(i)[0], 0.1, pos(i)[1], 0, 0.9, 1, 0.9);
    for (const i of VUE.rive) mets(rouge, pos(i)[0], 0.12, pos(i)[1], 0, pu, 1, pu);
    if (VUE.cur >= 0 && !an) mets(jaune, pos(VUE.cur)[0], 0.14, pos(VUE.cur)[1], 0, 0.8, 1, 0.8);
    const b = VUE.sel && VUE.sel != POSTE && bat(E, VUE.sel);
    if (b) {
      const k = SERV[b.k].t;
      mets(jaune, (b.x + k / 2) * P, 0.08, (b.z + k / 2) * P, 0, k + 0.35, 1, k + 0.35);
    }
    for (const m of [creux, eau, viens, chev, jaune, rouge, fond, sac1, sac2]) m.instanceMatrix.needsUpdate = true;
    if (creux.instanceColor) creux.instanceColor.needsUpdate = true;
  }
  return { image };
}

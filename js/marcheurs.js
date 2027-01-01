/* Les passants entre deux hôpitaux, dessinés : chacun a son métier, son pas et ses objets. L'agent secret a le même corps qu'eux ; seul un regard en arrière, de temps en temps, le distingue.
   Le pas suit la distance parcourue : les pieds ne glissent pas. Dessin seulement, les règles sont dans quidam.js. */
import * as T from "./trois.js";
import { R, B, J, V, V2, BL, FE, OR, RO, MA, CI, PEAU, CHE, rep, ease, Lot, groupe, vide } from "./formes.js";
import { TRAJET } from "./direct.js";
import * as QU from "./quidam.js";
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  ROB = "#1b7350",
  ENC = "#2b2b33",
  EC = 0.74;
const sph = (r, x = 1, y = 1, z = 1, n = 14) => new T.SphereGeometry(r, n, (n * 0.7) | 0).scale(x, y, z),
  cyl = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n);
/* h : haut. j : bas. c : coiffe. main, dos, sol : ce qu'il porte à la main, sur lui, ou à côté */
const NOTES = (q) =>
  q
    .geo(sph(0.16, 1, 1.9, 0.55), MA, 0, -0.62, 0.02)
    .geo(sph(0.2, 1, 1.3, 0.5), MA, 0, -0.95, 0.02)
    .bo(0.06, 0.3, 0.06, FE, 0, -0.4, 0.02);
export const HAB = {
  visiteur: {
    h: ["#3a5bb5", "#8a4b12", "#6a7f3a", "#b04a5a"],
    j: "#4b5264",
    main: (q) => {
      q.geo(new T.ConeGeometry(0.15, 0.42, 9), "#dfe7ea", 0.1, -0.52, 0, 0, 0, 3.14 - 0.5);
      rep(6, (i) =>
        q.bl(0.075, [R, J, RO, BL][i % 4], 0.24 + Math.cos(i) * 0.1, -0.3 + (i % 2) * 0.05, Math.sin(i) * 0.1, 7),
      );
    },
  },
  livreur: {
    h: ["#a8642a", "#3d6b57"],
    j: "#39466b",
    cas: "#a8642a",
    bras: 1,
    dos: (q) =>
      q
        .bo(0.5, 0.4, 0.55, "#c98d63", 0.5, 0.2, 0)
        .bo(0.51, 0.07, 0.14, "#efe0b0", 0.5, 0.36, 0)
        .bo(0.02, 0.14, 0.2, BL, 0.755, 0.24, 0.1),
  },
  soignant: {
    h: [BL, "#8fd0c4", "#7fb2d9"],
    j: "#8fd0c4",
    dos: (q) =>
      q
        .geo(new T.TorusGeometry(0.17, 0.025, 6, 14, 4), FE, 0.05, 0.62, 0, 1.57, 0.5)
        .bo(0.03, 0.15, 0.12, BL, 0.27, 0.35, -0.12)
        .bo(0.14, 0.34, 0.4, "#5b4a3a", -0.02, -0.12, 0.36),
  },
  technicien: {
    h: ["#2f6db0", "#d07a25"],
    j: "#2f4270",
    cas: J,
    casque: 1,
    main: (q) =>
      q.bo(0.42, 0.2, 0.18, R, 0, -0.86, 0).bo(0.3, 0.05, 0.05, FE, 0, -0.64, 0).bo(0.05, 0.05, 0.19, BL, 0, -0.76, 0),
  },
  facteur: {
    h: ["#22406e"],
    j: "#22304f",
    cas: "#22406e",
    dos: (q) =>
      q
        .bo(0.38, 0.36, 0.16, J, -0.02, -0.06, 0.36)
        .bo(0.06, 0.62, 0.04, MA, 0, 0.2, 0.29, 0)
        .bo(0.26, 0.03, 0.12, BL, 0, 0.3, 0.36),
  },
  ancien: {
    h: ["#8d8b85", "#6b5a48", "#7a6a8a"],
    j: "#55504a",
    cv: 3,
    voute: 1,
    main: (q) => q.cy(0.025, 0.95, MA, 0.16, -1.48, 0, 0.025, 6).bo(0.18, 0.04, 0.05, MA, 0.1, -0.56, 0),
  },
  promeneur: {
    h: ["#c8553d", "#4f8f6a", "#c79a2e"],
    j: "#3f5578",
    dos: (q) => q.bo(0.24, 0.44, 0.38, "#3f5a50", -0.3, 0.08, 0).bo(0.05, 0.16, 0.3, J, -0.43, 0.12, 0),
  },
  musicien: { h: ["#3a3340", "#5a2f3f"], j: "#26262c", main: NOTES },
};
const part = (p, f, x = 0, y = 0, z = 0, om = 0) => {
  const g = groupe(x, y, z, p),
    q = new Lot();
  f(q);
  q.fin(g, om);
  return g;
};
export function corps(S, ro, pe, gar, H0) {
  const H = H0 || (gar ? { h: ["#22304f"], j: "#1b2746", cas: "#22304f" } : HAB[ro]),
    g = groupe(0, 0, 0, S),
    b = groupe(0, 0, 0, g),
    c = H.h[pe % H.h.length],
    pc = PEAU[pe % 4],
    cv = CHE[H.cv ?? (pe * 3 + 1) % 5];
  g.scale.setScalar(EC);
  const J2 = [-1, 1].map((s) => {
    const k = part(b, (q) => q.geo(cyl(0.125, 0.1, 0.44), H.j, 0, -0.2, 0), 0, 0.86, s * 0.13);
    k.b = part(
      k,
      (q) => q.geo(cyl(0.095, 0.075, 0.42), H.j, 0, -0.2, 0).geo(sph(0.11, 1.55, 0.62, 0.9, 10), ENC, 0.06, -0.42, 0),
      0,
      -0.42,
      0,
    );
    return k;
  });
  const t = part(
    b,
    (q) => {
      q.geo(cyl(0.235, 0.27, 0.62, 14), c, 0, 0.33, 0)
        .geo(sph(0.235, 1, 0.5, 1.12, 14), c, 0, 0.64, 0)
        .cy(0.275, 0.07, ENC, 0, 0, 0, 0.27, 14)
        .cy(0.085, 0.16, pc, 0, 0.72, 0, 0.085, 8)
        .bo(0.02, 0.5, 0.03, gar ? J : BL, 0.245, 0.08, 0);
      if (gar) q.bo(0.03, 0.12, 0.34, J, 0.25, 0.36, 0);
      if (H.dos && !gar) H.dos(q);
    },
    0,
    0.84,
    0,
    1,
  );
  const A = [-1, 1].map((s, i) => {
    const a = part(
      t,
      (q) => {
        q.geo(cyl(0.08, 0.07, 0.34), c, 0, -0.16, 0);
        if (H.main && i) H.main(q);
      },
      0,
      0.62,
      s * 0.3,
    );
    a.b = part(a, (q) => q.geo(cyl(0.07, 0.06, 0.3), c, 0, -0.13, 0).bl(0.075, pc, 0, -0.31, 0, 8), 0, -0.3, 0);
    return a;
  });
  const h = part(
    t,
    (q) => {
      q.geo(sph(0.21, 0.96, 1.08, 0.92, 16), pc, 0, 0.16, 0).geo(sph(0.045, 1.2, 1, 0.9, 7), pc, 0.21, 0.14, 0);
      for (const s of [-1, 1])
        q.bl(0.026, FE, 0.187, 0.2, s * 0.075, 6).geo(sph(0.04, 0.6, 1, 0.6, 6), pc, 0, 0.15, s * 0.2);
      /* un loup et une moustache : dans une scène seulement, pour que l'on sache qui regarder */ if (H.mq)
        q.geo(sph(0.205, 1, 0.3, 1.03, 14), FE, 0.016, 0.2, 0)
          .bl(0.05, BL, 0.178, 0.2, 0.075, 8)
          .bl(0.05, BL, 0.178, 0.2, -0.075, 8)
          .bl(0.024, FE, 0.222, 0.2, 0.075, 6)
          .bl(0.024, FE, 0.222, 0.2, -0.075, 6)
          .geo(sph(0.1, 0.5, 0.34, 1.5, 8), "#4a2a14", 0.2, 0.07, 0);
      if (H.cas)
        H.casque
          ? q
              .geo(new T.SphereGeometry(0.235, 14, 8, 0, 6.3, 0, 1.5), H.cas, 0, 0.2, 0)
              .cy(0.27, 0.03, H.cas, 0.03, 0.2, 0, 0.27, 16)
          : q.cy(0.215, 0.13, H.cas, 0, 0.26, 0, 0.2, 14).bo(0.2, 0.025, 0.3, H.cas, 0.24, 0.25, 0);
      else q.geo(new T.SphereGeometry(0.222, 14, 8, 0, 6.3, 0, pe % 3 == 1 ? 1.9 : 1.45), cv, -0.025, 0.185, 0);
      if (!H.cas && pe % 3 == 1) q.geo(sph(0.15, 0.7, 1.2, 1.2, 10), cv, -0.17, 0, 0);
    },
    0,
    0.82,
    0,
    1,
  );
  const jo = gar
    ? null
    : part(
        t,
        (q) => {
          for (const s of [-1, 1])
            q.bo(0.02, 0.42, 0.34, "#f3efe2", 0.03, 0, s * 0.17, s * 0.28).bo(
              0.03,
              0.05,
              0.24,
              FE,
              0.035,
              0.32,
              s * 0.17,
              s * 0.28,
            );
          rep(4, (i) =>
            q.bo(0.03, 0.02, 0.24, "#8d8b85", 0.035, 0.06 + i * 0.06, (i % 2 ? 1 : -1) * 0.17, (i % 2 ? 1 : -1) * 0.28),
          );
        },
        0.5,
        0.42,
        0,
      );
  if (jo) jo.visible = false;
  return { g, b, t, J: J2, A, h, jo, H, ph: 0, v: 0 };
}
const AVANT = (o, a, b) => (o += (a - o) * b);
/* v : la vitesse, de 0 à 1,5. dt : le temps écoulé. lis : il lit. regard : la tête */
function anime(o, t, dt, v, { lis = 0, regard = 0, bras = null, saut = 0 } = {}) {
  o.v = AVANT(o.v, v, lim(dt * 9));
  const k = lim(o.v, 0, 1.5),
    p = o.ph,
    am = 0.52 * Math.min(1, k) * (k > 1 ? 1.25 : 1);
  o.J.forEach((z, i) => {
    const s = Math.sin(p + i * 3.1416),
      c = Math.cos(p + i * 3.1416);
    z.rotation.z = s * am;
    z.b.rotation.z = -Math.max(0, c) * am * 1.35 - 0.04;
  });
  const x = (o.lis = AVANT(o.lis || 0, lis ? 1 : 0, lim(dt * 7)));
  o.A.forEach((z, i) => {
    let a = -Math.sin(p + i * 3.1416) * am * 0.8,
      e = 0.18 + am * 0.5;
    if (o.H.bras) ((a = 0.85), (e = 0.75));
    if (o.H.main && i && !lis) a *= 0.35;
    if (bras != null) {
      a = bras[i] ?? bras;
      e = bras > 2 ? 0.25 : 0.5;
    }
    z.rotation.z = a * (1 - x) + 0.75 * x;
    z.b.rotation.z = e * (1 - x) + 0.95 * x;
    z.rotation.x = (bras != null ? (i ? -0.25 : 0.25) : 0) + (i ? -0.14 : 0.14) * x;
  });
  if (o.jo) {
    o.jo.visible = x > 0.15;
    o.jo.scale.setScalar(Math.max(0.01, x));
  }
  o.b.position.y = Math.abs(Math.cos(p)) * 0.045 * Math.min(1, k) + saut;
  o.t.rotation.z = -(o.H.voute ? 0.2 : 0.03) - k * 0.05;
  o.t.rotation.y = Math.sin(p) * 0.09 * Math.min(1, k);
  o.h.rotation.y = AVANT(o.h.rotation.y, regard, lim(dt * 8));
  o.h.rotation.z = (o.H.voute ? 0.16 : 0) - 0.3 * x;
}
export function marcheurs(S, chemin) {
  const M = new Map();
  const fin = (o) => {
    for (const z of [o, ...(o.ga || [])]) {
      vide(z.g);
      S.remove(z.g);
    }
  };
  function place(o, C, k) {
    const n = C.length - 1,
      x = lim(k) * n,
      i = Math.min(n - 1, Math.floor(x)),
      e = x - i,
      A = C[i],
      Z = C[Math.min(n, i + 1)];
    return [A[0] + (Z[0] - A[0]) * e, A[1] + (Z[1] - A[1]) * e, -Math.atan2(Z[1] - A[1], Z[0] - A[0])];
  }
  function un(E, G, w, t, dt) {
    let o = M.get(w.id);
    if (!o) {
      let C = chemin(E, G, !w.v, w.rt);
      o = corps(S, w.ro, w.pe);
      Object.assign(o, { C, de: w.id.charCodeAt ? 0 : ((w.id * 37) % 10) / 10 - 0.45, r: w.r, ne: 1 });
      M.set(w.id, o);
    }
    o.vu = 1;
    const [x, z, a] = place(o, o.C, w.r / TRAJET);
    const px = x + Math.sin(a) * o.de,
      pz = z + Math.cos(a) * o.de;
    if (o.ne) {
      o.g.position.set(px, 0.02, pz);
      o.g.rotation.y = a;
      o.ne = 0;
    }
    if (w.fin == 1) return prise(o, w, t, dt);
    const d = Math.hypot(px - o.g.position.x, pz - o.g.position.z);
    if (d > 3) o.g.position.set(px, 0.02, pz);
    else {
      const s = lim(dt * 6);
      o.g.position.x += (px - o.g.position.x) * s;
      o.g.position.z += (pz - o.g.position.z) * s;
    }
    o.ph += (Math.min(d, 0.5) * lim(dt * 6) * 5.4) / EC;
    const q = w.q > 0,
      an = q && w.an != null ? w.an : a;
    o.g.rotation.y += Math.atan2(Math.sin(an - o.g.rotation.y), Math.cos(an - o.g.rotation.y)) * lim(dt * 7);
    if (w.fin == 2) {
      const f = w.f,
        g = (o.ga ??= [corps(S, "", 2, 1)])[0],
        u = ease(lim(f / 0.9));
      g.g.position.set(o.g.position.x + Math.cos(a) * (5 - 4 * u), 0.02, o.g.position.z - Math.sin(a) * (5 - 4 * u));
      g.g.rotation.y = a + 3.14;
      g.ph += f < 0.9 ? dt * 13 : 0;
      anime(g, t, dt, f < 0.9 ? 1.4 : 0, { bras: f > 1.3 ? [0.2, 2.5] : null });
      anime(o, t, dt, 0, {
        bras: f > 0.3 && f < 1.9 ? 1.5 + Math.sin(t * 9) * 0.1 : null,
        regard: Math.sin(t * 3) * 0.3,
      });
      if (f > 2.4) g.g.scale.setScalar(EC * lim((2.6 - f) * 5, 0.01));
      return;
    }
    if (o.ga) {
      for (const z of o.ga) {
        vide(z.g);
        S.remove(z.g);
      }
      o.ga = null;
    }
    /* l'agent se retourne ; les autres regardent la mer, une vitrine ou leurs pieds */ const c =
        (t + (o.de + 1) * 13) % (w.ag ? (w.ag.h ? 10.5 : 6.2) : 7.4),
      rg = c < 1 ? (w.ag || w.moi ? 2.5 * (o.de > 0 ? 1 : -1) : 1.05 * (o.de > 0 ? 1 : -1)) : 0,
      mar = !q && !(w.b > 0);
    anime(o, t, dt, mar ? Math.max(0.55, Math.min(1, o.C.length / TRAJET)) : 0, {
      lis: w.b > 0,
      regard: w.b > 0 ? 0 : q ? Math.sin(t * 2.1) * 0.12 : rg,
      bras: q ? [0.5 + Math.sin(t * 3.4) * 0.25, 0.1] : null,
    });
  }
  /* deux agents de sécurité accourent, le saisissent, et repartent avec lui */
  function prise(o, w, t, dt) {
    const f = w.f || 0,
      a = o.g.rotation.y,
      ga = (o.ga ??= [corps(S, "", 1, 1), corps(S, "", 3, 1)]),
      cx = Math.cos(a),
      sz = -Math.sin(a),
      va = f > 1.7;
    if (va) {
      const s = dt * 2.1;
      o.g.position.x += cx * s;
      o.g.position.z += sz * s;
      o.ph += (s * 5.4) / EC;
    }
    anime(o, t, dt, va ? 0.8 : 0, {
      saut: f < 0.55 ? Math.sin((f / 0.55) * 3.14) * 0.5 : 0,
      bras: f < 1.5 ? 2.7 : -0.35,
      regard: f < 1.5 ? Math.sin(t * 11) * 0.7 : Math.sin(t * 2) * 0.5,
    });
    o.h.rotation.z = va ? -0.35 : 0;
    ga.forEach((g, i) => {
      const s = i ? 1 : -1,
        u = ease(lim((f - 0.15 - i * 0.12) / 0.95)),
        av = 6.5 * (1 - u) - 0.12,
        co = 0.62 + (1 - u) * 0.7;
      g.g.position.set(
        o.g.position.x + cx * av + Math.sin(a) * co * s,
        0.02,
        o.g.position.z + sz * av + Math.cos(a) * co * s,
      );
      const face = u < 1 ? a + 3.1416 : f < 1.7 ? a - s * 1.57 : a;
      g.g.rotation.y +=
        Math.atan2(Math.sin(face - g.g.rotation.y), Math.cos(face - g.g.rotation.y)) * lim(dt * (f < 0.1 ? 60 : 9));
      g.ph += u < 1 ? dt * 14 : va ? (dt * 2.1 * 5.4) / EC : 0;
      anime(g, t, dt, u < 1 ? 1.5 : va ? 0.8 : 0, { bras: u < 1 ? null : va ? (i ? [0.9, 0] : [0, 0.9]) : 1.25 });
    });
    const e = lim((4.4 - f) * 2.5, 0.01);
    for (const z of [o, ...ga]) z.g.scale.setScalar(EC * e);
  }
  return {
    /* L : [{i, G, ag}], un par lien. ag : mon agent, toujours reconnaissable pour moi */
    image(E, LI, t, dt, vu) {
      if (!vu) {
        for (const o of M.values()) {
          o.g.visible = false;
          o.ga?.forEach((g) => (g.g.visible = false));
        }
        return;
      }
      for (const o of M.values()) {
        o.vu = 0;
        o.g.visible = true;
        o.ga?.forEach((g) => (g.g.visible = true));
      }
      for (const { i, G, ag } of LI) {
        for (const w of QU.L) if (w.i == i) un(E, G, w, t, dt);
        if (ag)
          un(
            E,
            G,
            {
              id: "ag" + i + "_" + ag.i,
              ro: QU.ROLE[(ag.ro ?? 0) % 8],
              pe: ag.i % 4,
              rt: ag.rt,
              v: 0,
              moi: 1,
              r: ag.r,
              b: ag.b,
              q: ag.q || 0,
            },
            t,
            dt,
          );
      }
      for (const [k, o] of M)
        if (!o.vu) {
          fin(o);
          M.delete(k);
        }
    },
    pos: (k) => M.get(k)?.g.position,
    posAg(i, ag) {
      return M.get("ag" + i + "_" + ag.i)?.g.position;
    },
    ou(i, G, E, rt) {
      const C = chemin(E, G, false, rt);
      return C[C.length >> 1];
    },
    oriente(w, a) {
      w.an = a;
    },
    compte: () => M.size,
  };
}

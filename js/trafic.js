/* Ceux qui marchent, et les rubans qui montrent les flux. Chaque passant suit un trajet calculé par le réseau : rien n'est décoratif. */
import * as T from "./trois.js";
import { R, BL, OR } from "./formes.js";
import { N } from "./donnees.js";
import { T as P } from "./moteur.js";
import { net, TYPES, aLocal, dehors } from "./reseau.js";
import { allure } from "./decor.js";
import { connu, tenue } from "./passant.js";
const X = (c) => ((c % N) + 0.5) * P,
  Z = (c) => (((c / N) | 0) + 0.5) * P;
/* la voie de chaque type, comme les lignes de couleur au sol des hôpitaux */
export const VOIE = { pat: -0.24, soi: 0.24, pub: 0.72, logi: -0.72 };
/* les circuits de la logistique, montrés un par un : la couleur du ruban et son nom */
export const CH = {
  rep: [OR, "repas"],
  med: ["#f0a9a3", "médicaments"],
  lin: ["#6a3f9c", "linge"],
  dec: ["#7d7b74", "déchets"],
};
/* le chariot suit les vraies proportions de son trajet */
const circuit = (r, u) => {
  if (!r.qs?.length) return ["lin", "rep", "med", "dec"][(u * 4) | 0];
  let q = u * r.qs.reduce((s, z) => s + z[1], 0);
  for (const [k, v] of r.qs) if ((q -= v) < 0) return k;
  return "rep";
};

export function passants({ qui, chariot, centre, abri, EC, clic, signe }) {
  const A = [];
  let k0 = "",
    L = [],
    som = 0,
    nid = 1;
  /* chacun à droite dans le sens où il va : les soignants et le public près du bord, les chariots vers le milieu */
  const points = (E, r, niv, inv, m) => {
    const C = inv ? [...r.c].reverse() : r.c,
      a = inv ? r.b : r.a,
      z = inv ? r.a : r.b,
      n = C.length,
      L = C.map((c, i) => {
        const p = i ? C[i - 1] : c - (C[1] - c),
          dx = Math.sign((c % N) - (p % N)),
          dz = Math.sign(((c / N) | 0) - ((p / N) | 0));
        return [X(c) - dz * m, Z(c) + dx * m, c];
      }),
      bout = (id, c) => {
        const q = !niv && !dehors(id) && centre(E, id);
        if (!q) return null;
        const [x, y, h] = q;
        return [Math.max(x - h, Math.min(x + h, X(c))), Math.max(y - h, Math.min(y + h, Z(c))), c];
      };
    if (!niv && dehors(a)) L.unshift(...abri(E, 1, a).map((p) => [...p, C[0], 1]));
    else {
      const q = bout(a, C[0]);
      if (q) L.unshift(q);
    }
    if (!niv && dehors(z))
      L.push(
        ...abri(E, -1, z)
          .reverse()
          .map((p) => [...p, C[n - 1], 1]),
      );
    else {
      const q = bout(z, C[n - 1]);
      if (q) L.push(q);
    }
    return L;
  };
  return {
    vide() {
      A.length = 0;
    },
    n: () => A.length,
    image(E, niv, t, dt, vit, pas, ferme) {
      const n = net(E),
        cle = n.k + niv;
      if (cle != k0) {
        k0 = cle;
        L = n.RT.filter((r) => r.niv == niv && r.t != "pat" && r.c.length > 1);
        som = L.reduce((s, r) => s + r.v, 0);
      }
      const but = ferme ? Math.min(8, L.length) : Math.min(niv ? 32 : 36, Math.round(som * 0.066) + (L.length ? 2 : 0)),
        rob = niv && aLocal(E, "rob");
      if (vit && A.length < but && Math.random() < dt * 5 && som) {
        let q = Math.random() * som,
          r = L[0];
        for (const z of L)
          if ((q -= z.v) < 0) {
            r = z;
            break;
          }
        if (!(ferme && [r.a, r.b].some((z) => dehors(z) && z != "sta"))) {
          const id = nid++,
            inv = Math.random() < 0.5,
            p = points(E, r, niv, inv, r.t == "logi" ? 0.34 : 0.5 + ((id * 0.37) % 1) * 0.38),
            ch = r.t == "logi" ? circuit(r, (id * 0.618) % 1) : "rep",
            a0 = allure(id * 7 + 3),
            a =
              r.t == "soi"
                ? { ...a0, v: id % 3 ? "#8fd0c4" : BL, canne: 0 }
                : r.t == "logi"
                  ? { ...a0, v: "#e0a11b", canne: 0, robe: 0 }
                  : a0;
          A.push({
            id,
            t: r.t,
            de: inv ? r.b : r.a,
            vers: inv ? r.a : r.b,
            quoi: CH[ch][1],
            cq: ch,
            p,
            i: 0,
            x: p[0][0],
            z: p[0][1],
            r: 0,
            a,
            ch: CH[ch][0],
            rob: rob && r.t == "logi",
            bq: r.t == "pub" && id % 4 == 0,
          });
          const z = A.at(-1),
            K = A.filter((q) => q.pk).map((q) => q.pk);
          if (!niv && K.length < 3 && id % 5 == 1) {
            const k = connu(E, z, K);
            if (k) {
              z.pk = k;
              z.a = tenue(k);
              z.bq = 0;
            }
          }
        }
      }
      for (let j = A.length; j--;) {
        const a = A[j];
        if (a.mort) {
          A.splice(j, 1);
          continue;
        }
        let d = vit
            ? ((dt * pas * (a.t == "logi" ? 1.15 : 1.35)) / (1 + Math.min(1, n.fr[a.p[a.i]?.[2]] || 0))) *
              EC.frein("v" + a.id)
            : 0,
          m = 0;
        while (d > 0) {
          const q = a.p[a.i + 1];
          if (!q) {
            a.mort = 1;
            break;
          }
          if (!niv && !q[3] && E.g[q[2]] != 1) {
            a.mort = 1;
            break;
          }
          const dx = q[0] - a.x,
            dz = q[1] - a.z,
            l = Math.hypot(dx, dz);
          if (l <= d) {
            a.x = q[0];
            a.z = q[1];
            d -= l;
            a.i++;
          } else {
            a.x += (dx / l) * d;
            a.z += (dz / l) * d;
            d = 0;
          }
          if (l > 0.01) {
            a.v = Math.atan2(dx, dz);
            m = 1;
          }
        }
        if (a.mort) continue;
        let q = (a.v ?? 0) - a.r;
        q = Math.atan2(Math.sin(q), Math.cos(q));
        a.r += q * Math.min(1, dt * 8);
        const pasY = m ? Math.abs(Math.sin(t * 8 + a.id)) * 0.07 : 0,
          s = Math.sin(a.r),
          c = Math.cos(a.r);
        const e = EC.pose("v" + a.id, a.x, a.z, a.r, a.t == "logi" ? 0.46 : 0.27, niv ? 0.3 : 0.5),
          X = e.X,
          Z = e.Z;
        clic(X, Z, a);
        if (a.t == "logi") {
          chariot(X + s * 0.3, Z + c * 0.3, a.r, a.ch, a.rob, a.cq);
          if (!a.rob) qui(X - s * 0.5, Z - c * 0.5, a.r, a.a, pasY);
        } else {
          qui(X, Z, a.r, a.a, pasY, undefined, 0, a.bq);
          if (a.pk) signe(X, Z, t);
        }
      }
    },
  };
}

/* le filtre choisi sur la carte : un type de flux, ou un circuit de la logistique (« logi:lin »). Rend, pour chaque trajet, la part qui en relève */
export const part = (r, f) => {
  const [t, c] = f.split(":");
  if (r.t != t) return 0;
  if (!c) return 1;
  const s = (r.qs || []).reduce((a, z) => a + z[1], 0);
  return s ? r.qs.reduce((a, z) => a + (z[0] == c ? z[1] : 0), 0) / s : 0;
};
export const teinte = (f) => CH[f.split(":")[1]]?.[0] || TYPES[f.split(":")[0]]?.c;
/* les passages par jour de chaque bâtiment, pour le filtre choisi */
export function parBatiment(E, f, niv = 0) {
  const o = {};
  if (f)
    for (const r of net(E).RT) {
      if (r.niv != niv) continue;
      const v = r.v * part(r, f);
      if (v) for (const b of [r.a, r.b]) if (!dehors(b)) o[b] = (o[b] || 0) + v;
    }
  return o;
}
/* les cases trop pleines que traverse le filtre choisi ; toutes, si rien n'est choisi */
export function genes(E, f) {
  const n = net(E),
    o = new Set();
  if (!f) n.fr.forEach((v, c) => v && o.add(c));
  else for (const r of n.RT) if (!r.niv && part(r, f)) for (const c of r.c) if (n.fr[c]) o.add(c);
  return o;
}
const NF = 900,
  sens = (r, q) => (Math.round(r.ph * 97) + q) % 2;
/* les rubans : une ligne par type, large comme son volume. Les cases rouges sont celles où l'on se gêne */
export function rubans(scene, y = 0.1, voile = 0) {
  const m = new T.MeshBasicMaterial({ color: "#ffffff" }),
    I = new T.InstancedMesh(new T.BoxGeometry(1, 0.05, 1), m, 2600),
    D = new T.InstancedMesh(
      new T.ConeGeometry(0.17, 0.5, 4).rotateX(Math.PI / 2),
      new T.MeshBasicMaterial({ color: "#ffffff" }),
      NF,
    ),
    mr = new T.MeshBasicMaterial({ color: R, transparent: true, opacity: 0.6 }),
    S = new T.InstancedMesh(new T.BoxGeometry(P * 0.98, 0.03, P * 0.98), mr, 300),
    g = new T.Group();
  for (const o of [I, D, S]) {
    o.frustumCulled = false;
    o.count = 0;
    g.add(o);
  }
  g.visible = false;
  scene.add(g);
  /* le voile : toute la carte pâlit, et seul le flux choisi, dessiné après lui, garde ses couleurs */
  let V0 = null;
  if (voile) {
    for (const o of [I, D, S]) {
      o.renderOrder = 9;
      o.material.transparent = true;
    }
    V0 = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.MeshBasicMaterial({ color: "#f1f0e9", transparent: true, opacity: 0, depthTest: false, depthWrite: false }),
    );
    /* il se tient juste devant l'objectif, à chaque image */
    const M0 = new T.Matrix4();
    V0.onBeforeRender = (_r, _s, cam) =>
      V0.matrixWorld.copy(cam.matrixWorld).multiply(M0.makeScale(900, 900, 1).setPosition(0, 0, -cam.near - 1));
    V0.frustumCulled = false;
    V0.renderOrder = 8;
    V0.visible = false;
    scene.add(V0);
  }
  const M4 = new T.Matrix4(),
    Q = new T.Quaternion(),
    V = new T.Vector3(),
    E1 = new T.Vector3(1, 1, 1),
    H = new T.Vector3(0, 1, 0),
    col = new T.Color();
  let k0 = "",
    RT = [];
  return {
    image(E, on, niv, type, t, bat = 0) {
      if (V0) {
        const m = V0.material;
        m.opacity += ((on ? 0.66 : 0) - m.opacity) * 0.16;
        V0.visible = m.opacity > 0.01;
      }
      g.visible = !!on;
      if (!on) return;
      const n = net(E),
        k = [n.k, niv, type, bat].join("|");
      if (k != k0) {
        k0 = k;
        const ar = {};
        RT = [];
        for (const r of n.RT) {
          const p = type && r.niv == niv ? part(r, type) : 0;
          if (!p || (bat && r.a != bat && r.b != bat)) continue;
          RT.push(r);
          for (let i = 1; i < r.c.length; i++) {
            const a = Math.min(r.c[i - 1], r.c[i]),
              b = Math.max(r.c[i - 1], r.c[i]),
              q = r.t + a + "," + b;
            (ar[q] ??= { t: r.t, a, b, v: 0 }).v += r.v * p;
          }
        }
        const L = Object.values(ar),
          ct = teinte(type),
          mx = Math.max(20, ...L.map((z) => z.v));
        let i = 0;
        const pt = new Map();
        for (const z of L) {
          if (i > 1300) break;
          const w = 0.16 + 0.62 * Math.sqrt(z.v / mx),
            o = 0,
            hz = z.b - z.a == 1,
            x = (X(z.a) + X(z.b)) / 2 + o,
            zz = (Z(z.a) + Z(z.b)) / 2 + o;
          M4.makeScale(hz ? P : w, 1, hz ? w : P).setPosition(x, y + (o + 1) * 0.012, zz);
          I.setMatrixAt(i, M4);
          I.setColorAt(i++, col.set(ct));
          for (const c of [z.a, z.b]) {
            const q = z.t + c;
            if ((pt.get(q)?.w || 0) < w) pt.set(q, { w, c, o, t: z.t });
          }
        }
        for (const z of pt.values()) {
          if (i > 2590) break;
          M4.makeScale(z.w, 1, z.w).setPosition(X(z.c) + z.o, y + (z.o + 1) * 0.012, Z(z.c) + z.o);
          I.setMatrixAt(i, M4);
          I.setColorAt(i++, col.set(ct));
        }
        I.count = i;
        I.instanceMatrix.needsUpdate = true;
        if (I.instanceColor) I.instanceColor.needsUpdate = true;
        let s = 0;
        if (!niv)
          for (const c of genes(E, type))
            if (s < 300) {
              M4.makeTranslation(X(c), y - 0.03, Z(c));
              S.setMatrixAt(s++, M4);
            }
        S.count = s;
        S.instanceMatrix.needsUpdate = true;
        RT.sort((a, b) => b.v - a.v);
        /* le départ des flèches tient au trajet, et non à son rang : un nouveau calcul ne les déplace plus */
        for (const r of RT) r.ph ??= ((r.c[0] * 7 + r.c.at(-1) * 13 + r.t.length * 5) % 97) / 97;
        /* un grand hôpital a des centaines de trajets : chacun garde au moins une flèche */
        RT.n = RT.reduce((s, r) => s + Math.max(1, Math.round((r.c.length - 1) / 5)), 0);
      }
      mr.opacity = 0.45 + 0.2 * Math.sin(t * 2.4);
      let d = 0;
      for (const r of RT) {
        const l = r.c.length - 1,
          m = Math.max(1, Math.round((l / 5) * Math.min(1, NF / RT.n)));
        if (l < 1) continue;
        for (let q = 0; q < m && d < NF; q++) {
          let u = (t * 0.75 + (q * l) / m + r.ph * l) % l;
          if (r.t != "pat" && sens(r, q)) u = l - u - 1e-4;
          const i = Math.min(l - 1, Math.floor(u)),
            f = u - i,
            a = r.c[i],
            b = r.c[i + 1],
            o = 0,
            s = r.t != "pat" && sens(r, q) ? -1 : 1;
          V.set(X(a) + (X(b) - X(a)) * f + o, y + 0.09, Z(a) + (Z(b) - Z(a)) * f + o);
          Q.setFromAxisAngle(H, Math.atan2((X(b) - X(a)) * s, (Z(b) - Z(a)) * s));
          M4.compose(V, Q, E1);
          D.setMatrixAt(d++, M4);
        }
      }
      D.count = d;
      D.instanceMatrix.needsUpdate = true;
    },
  };
}

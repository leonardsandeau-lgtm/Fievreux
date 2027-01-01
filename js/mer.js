/* La mer libre. Une seule carte, relevée sur le dessin lui-même (îles, îlots, ponts, quais, rochers), sert à tout ce qui flotte : aucun bateau ne traverse la terre.
   Le relevé se refait quand la terre change. Dessin seulement. */
import * as T from "./trois.js";
const PAS = 1.5,
  X0 = -75,
  Z0 = -60,
  NX = 236,
  NZ = 130,
  EAU = -1.02;
export function mer(S) {
  let D = null;
  const A = new T.Vector3(),
    B = new T.Vector3(),
    C = new T.Vector3(),
    SC = new T.Vector3();
  const ix = (x, z) => {
      const i = Math.floor((x - X0) / PAS),
        j = Math.floor((z - Z0) / PAS);
      return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i;
    },
    xy = (c) => [X0 + ((c % NX) + 0.5) * PAS, Z0 + (((c / NX) | 0) + 0.5) * PAS];
  /* dans : [x0, x1, z0, z1], l'île du joueur, pleine d'office. Ce qui y est posé n'est pas relu */
  function releve(dans) {
    const g = new Uint8Array(NX * NZ);
    S.updateMatrixWorld();
    const [a0, a1, b0, b1] = dans;
    for (let x = a0; x <= a1; x += PAS / 2)
      for (let z = b0; z <= b1; z += PAS / 2) {
        const c = ix(x, z);
        if (c >= 0) g[c] = 1;
      }
    const va = (o) => {
      if (!o.visible || o.userData.flotte) return;
      if (
        o.isMesh &&
        !o.isInstancedMesh &&
        !o.isSprite &&
        !o.userData.eau &&
        !o.material?.transparent &&
        o.material?.visible !== false
      ) {
        const q = o.geometry,
          p = q.attributes.position;
        if (!q.boundingSphere) q.computeBoundingSphere();
        SC.copy(q.boundingSphere.center).applyMatrix4(o.matrixWorld);
        const c = SC,
          r = q.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis();
        if (
          r < 400 &&
          !(c.x - r > a0 && c.x + r < a1 && c.z - r > b0 && c.z + r < b1) &&
          c.y + r > EAU &&
          c.y - r < 3
        ) {
          const I = q.index,
            n = I ? I.count : p.count,
            lit = (v, i) => v.fromBufferAttribute(p, I ? I.getX(i) : i).applyMatrix4(o.matrixWorld);
          for (let i = 0; i + 2 < n; i += 3) {
            lit(A, i);
            lit(B, i + 1);
            lit(C, i + 2);
            if (Math.max(A.y, B.y, C.y) < EAU || Math.min(A.y, B.y, C.y) > 3) continue;
            const l = Math.min(A.x, B.x, C.x),
              L = Math.max(A.x, B.x, C.x),
              h = Math.min(A.z, B.z, C.z),
              H = Math.max(A.z, B.z, C.z);
            if (L - l < PAS && H - h < PAS) {
              const c = ix((l + L) / 2, (h + H) / 2);
              if (c >= 0) g[c] = 1;
              continue;
            }
            const d = (B.z - C.z) * (A.x - C.x) + (C.x - B.x) * (A.z - C.z),
              s = PAS * 0.6;
            if (Math.abs(d) < 1e-6) {
              for (const [u, v] of [
                [A, B],
                [B, C],
                [C, A],
              ]) {
                const k = Math.ceil(Math.hypot(u.x - v.x, u.z - v.z) / s);
                for (let e = 0; e <= k; e++) {
                  const c = ix(u.x + ((v.x - u.x) * e) / (k || 1), u.z + ((v.z - u.z) * e) / (k || 1));
                  if (c >= 0) g[c] = 1;
                }
              }
              continue;
            }
            for (let x = l; x <= L + s; x += s)
              for (let z = h; z <= H + s; z += s) {
                const w = ((B.z - C.z) * (x - C.x) + (C.x - B.x) * (z - C.z)) / d,
                  v = ((C.z - A.z) * (x - C.x) + (A.x - C.x) * (z - C.z)) / d;
                if (w > -0.12 && v > -0.12 && w + v < 1.12) {
                  const c = ix(x, z);
                  if (c >= 0) g[c] = 1;
                }
              }
          }
        }
      }
      for (const e of o.children) va(e);
    };
    va(S);
    /* la distance de chaque case à la terre, en cases */ D = new Float32Array(NX * NZ).fill(99);
    const r2 = Math.SQRT2;
    for (let c = 0; c < g.length; c++) if (g[c]) D[c] = 0;
    const v = (c, d, k) => {
      if (D[d] + k < D[c]) D[c] = D[d] + k;
    };
    for (let j = 0; j < NZ; j++)
      for (let i = 0; i < NX; i++) {
        const c = j * NX + i;
        if (i) v(c, c - 1, 1);
        if (j) {
          v(c, c - NX, 1);
          if (i) v(c, c - NX - 1, r2);
          if (i < NX - 1) v(c, c - NX + 1, r2);
        }
      }
    for (let j = NZ - 1; j >= 0; j--)
      for (let i = NX - 1; i >= 0; i--) {
        const c = j * NX + i;
        if (i < NX - 1) v(c, c + 1, 1);
        if (j < NZ - 1) {
          v(c, c + NX, 1);
          if (i) v(c, c + NX - 1, r2);
          if (i < NX - 1) v(c, c + NX + 1, r2);
        }
      }
  }
  const large = (x, z) => {
      if (!D) return 99;
      const c = ix(x, z);
      return c < 0 ? 99 : D[c] * PAS;
    },
    libre = (x, z, r = 2) => large(x, z) >= r;
  /* la place libre la plus proche, à r de toute terre */
  function proche(x, z, r = 2) {
    if (!D || libre(x, z, r)) return [x, z];
    let b = null,
      m = 1e9;
    for (let c = 0; c < D.length; c++)
      if (D[c] * PAS >= r) {
        const [a, e] = xy(c),
          d = Math.hypot(a - x, e - z);
        if (d < m) {
          m = d;
          b = [a, e];
        }
      }
    return b || [x, z];
  }
  const droit = (a, b, r) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (PAS * 0.5));
    for (let i = 0; i <= n; i++)
      if (!libre(a[0] + ((b[0] - a[0]) * i) / (n || 1), a[1] + ((b[1] - a[1]) * i) / (n || 1), r)) return 0;
    return 1;
  };
  /* un trajet en mer, de a à b, à r des côtes. Rend une ligne brisée, ou null s'il n'existe pas */
  function chemin(a, b, r = 2.4) {
    if (!D) return [a, b];
    const s = proche(...a, r),
      f = proche(...b, r),
      S0 = ix(...s),
      F = ix(...f);
    if (S0 < 0 || F < 0) return null;
    const G = new Float32Array(NX * NZ).fill(1e9),
      P = new Int32Array(NX * NZ).fill(-1),
      T0 = [[S0, 0]];
    G[S0] = 0; /* un tas binaire */
    const mont = () => {
        let i = T0.length - 1;
        while (i) {
          const p = (i - 1) >> 1;
          if (T0[p][1] <= T0[i][1]) break;
          [T0[p], T0[i]] = [T0[i], T0[p]];
          i = p;
        }
      },
      desc = () => {
        let i = 0;
        for (;;) {
          let m = i;
          for (const k of [2 * i + 1, 2 * i + 2]) if (k < T0.length && T0[k][1] < T0[m][1]) m = k;
          if (m == i) break;
          [T0[m], T0[i]] = [T0[i], T0[m]];
          i = m;
        }
      };
    while (T0.length) {
      const [c] = T0[0],
        z = T0.pop();
      if (T0.length) {
        T0[0] = z;
        desc();
      }
      if (c == F) break;
      const i = c % NX,
        j = (c / NX) | 0;
      for (let y = -1; y < 2; y++)
        for (let x = -1; x < 2; x++) {
          if ((!x && !y) || i + x < 0 || i + x >= NX || j + y < 0 || j + y >= NZ) continue;
          const d = c + y * NX + x;
          if (D[d] * PAS < r && d != F) continue;
          /* au large plutôt que le long des côtes */ const g =
            G[c] + Math.hypot(x, y) * (D[d] * PAS < r + 3 ? 1.35 : 1);
          if (g < G[d] - 1e-4) {
            G[d] = g;
            P[d] = c;
            const [u, v] = xy(d);
            T0.push([d, g + Math.hypot(u - f[0], v - f[1]) / PAS]);
            mont();
          }
        }
    }
    if (P[F] < 0 && F != S0) return null;
    const L = [f];
    for (let c = P[F]; c >= 0 && c != S0; c = P[c]) L.unshift(xy(c));
    L.unshift(s);
    const R = [L[0]];
    for (let i = 0; i < L.length - 1;) {
      let k = L.length - 1;
      while (k > i + 1 && !droit(L[i], L[k], r * 0.92)) k--;
      R.push(L[k]);
      i = k;
    }
    if (Math.hypot(a[0] - s[0], a[1] - s[1]) > 0.3) R.unshift(a);
    return R;
  }
  return { releve, libre, large, proche, chemin, pret: () => !!D };
}
/* avancer de s sur une ligne brisée : [x, z, cap, longueur], avec des virages en douceur */
export function surLigne(L, s) {
  let S = 0;
  const l = [];
  for (let i = 1; i < L.length; i++) {
    const d = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]);
    l.push(d);
    S += d;
  }
  const en = (s) => {
      let i = 0,
        r = Math.max(0, Math.min(S, s));
      while (i < l.length - 1 && r > l[i]) r -= l[i++];
      const f = l[i] ? r / l[i] : 0;
      return [L[i][0] + (L[i + 1][0] - L[i][0]) * f, L[i][1] + (L[i + 1][1] - L[i][1]) * f];
    },
    a = en(s - 2.2),
    b = en(s + 2.2),
    p = en(s);
  return [(a[0] + b[0] + 2 * p[0]) / 4, (a[1] + b[1] + 2 * p[1]) / 4, Math.atan2(b[0] - a[0], b[1] - a[1]), S];
}

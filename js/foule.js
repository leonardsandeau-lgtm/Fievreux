/* L'espacement : chacun tient sa place sur la carte. Le trajet réel ne change pas, ni les volumes :
   seul le dessin s'écarte du voisin, sans entrer dans un mur ni descendre sur la chaussée. */
const lim = (x, a, b) => Math.max(a, Math.min(b, x)),
  PASG = 1.3;
export function foule() {
  const L = new Map();
  let F = [],
    frame = 0;
  return {
    /* x, z : la place voulue. r : le sens de la marche. ray : la place tenue. m : l'écart permis. Rend l'état, avec la place dessinée X, Z */
    pose(cle, x, z, r, ray = 0.27, m = 0.5) {
      let e = L.get(cle);
      if (!e) L.set(cle, (e = { ox: 0, oz: 0, f: 0 }));
      else if (Math.hypot(x - e.x, z - e.z) > 3) e.ox = e.oz = 0;
      e.mv = e.x === undefined ? 0 : Math.hypot(x - e.x, z - e.z);
      e.x = x;
      e.z = z;
      e.r = r;
      e.ray = ray;
      e.m = m;
      e.vu = frame;
      e.X = x + e.ox;
      e.Z = z + e.oz;
      return e;
    },
    /* un véhicule : on s'écarte de lui, il ne s'écarte pas */
    fixe(x, z, ray) {
      F.push({ X: x, Z: z, ray, fixe: 1 });
    },
    /* à la fin de chaque image : trois passes suffisent, l'écart restant se résorbe à l'image suivante */
    resout(dt, pas, libre) {
      const A = [];
      for (const [k, e] of L) {
        if (e.vu != frame) L.delete(k);
        else {
          A.push(e);
          e.f = 0;
          e.nx = e.ox;
          e.nz = e.oz;
        }
      }
      frame++;
      const G = new Map(),
        cle = (x, z) => Math.floor(x / PASG) * 4096 + Math.floor(z / PASG),
        T = [...A, ...F];
      F = [];
      for (const e of T) {
        const c = cle(e.X, e.Z);
        (G.get(c) || G.set(c, []).get(c)).push(e);
      }
      const k0 = Math.exp(-dt * 1.4);
      for (const e of A) {
        e.nx *= k0;
        e.nz *= k0;
      }
      const paires = [];
      for (const a of A)
        for (let i = -1; i < 2; i++)
          for (let j = -1; j < 2; j++)
            for (const b of G.get(cle(a.X + i * PASG, a.Z + j * PASG)) || [])
              if (b != a && (b.fixe || A.indexOf(a) < A.indexOf(b))) paires.push([a, b]);
      for (let n = 0; n < 3; n++)
        for (const [a, b] of paires) {
          const bx = b.fixe ? b.X : b.x + b.nx,
            bz = b.fixe ? b.Z : b.z + b.nz;
          let dx = a.x + a.nx - bx,
            dz = a.z + a.nz - bz,
            d = Math.hypot(dx, dz);
          const R = a.ray + b.ray;
          if (d >= R) continue;
          /* sur la même ligne, chacun passe à sa droite */
          if (d < 0.02) {
            dx = Math.cos(a.r || 0);
            dz = -Math.sin(a.r || 0);
            d = 1;
          }
          const c = Math.cos(a.r || 0),
            s = Math.sin(a.r || 0),
            face = Math.abs((dx * s + dz * c) / d),
            t = face > 0.8 ? 0.6 : 0,
            u = R - Math.min(d, R),
            wa = b.fixe ? 1 : b.ray / R,
            wb = 1 - wa;
          a.nx += (dx / d - c * t) * u * wa;
          a.nz += (dz / d + s * t) * u * wa;
          if (!b.fixe) {
            b.nx -= (dx / d - c * t) * u * wb;
            b.nz -= (dz / d + s * t) * u * wb;
          }
          /* celui qui suit ralentit derrière celui qui précède */
          if (!n && !b.fixe && Math.cos((a.r || 0) - (b.r || 0)) > 0.6) {
            const v = dx * s + dz * c;
            if (v < 0 && b.mv) a.f = 1;
            else if (v > 0 && a.mv) b.f = 1;
          }
        }
      const v = dt * 1.8 * Math.max(1, pas);
      for (const e of A) {
        let l = Math.hypot(e.nx, e.nz);
        if (l > e.m) {
          e.nx *= e.m / l;
          e.nz *= e.m / l;
        }
        const dx = e.nx - e.ox,
          dz = e.nz - e.oz;
        l = Math.hypot(dx, dz);
        const k = l > v ? v / l : 1;
        const X = e.ox + dx * k,
          Z = e.oz + dz * k;
        if (libre(e.x, e.z, e.x + X, e.z + Z)) {
          e.ox = X;
          e.oz = Z;
        } else if (libre(e.x, e.z, e.x + X, e.z + e.oz)) e.ox = X;
        else if (libre(e.x, e.z, e.x + e.ox, e.z + Z)) e.oz = Z;
        else {
          e.ox *= 0.8;
          e.oz *= 0.8;
        }
      }
      /* deux corps ne se traversent jamais : ce minimum-là se règle dans l'image même */
      const bouge = (e, dx, dz) => {
        const X = e.ox + dx,
          Z = e.oz + dz;
        if (Math.hypot(X, Z) > e.m + 0.35 || !libre(e.x, e.z, e.x + X, e.z + Z)) return 0;
        e.ox = X;
        e.oz = Z;
        return 1;
      };
      for (let n = 0; n < 4; n++)
        for (const [a, b] of paires) {
          if (b.fixe) continue;
          let dx = a.x + a.ox - b.x - b.ox,
            dz = a.z + a.oz - b.z - b.oz,
            d = Math.hypot(dx, dz);
          const R = (a.ray + b.ray) * 0.62;
          if (d >= R) continue;
          if (d < 0.02) {
            const w = a.r || 0;
            dx = Math.cos(w);
            dz = -Math.sin(w);
            d = 1;
          }
          const u = (R - Math.min(d, R)) / 2 + 0.002,
            x = (dx / d) * u,
            z = (dz / d) * u,
            p = bouge(a, x, z),
            q = bouge(b, -x, -z);
          if (!p && !q) {
            bouge(a, -z * 2, x * 2) || bouge(b, z * 2, -x * 2);
          } else if (!p) bouge(b, -x, -z);
          else if (!q) bouge(a, x, z);
        }
      for (const e of A) {
        e.X = e.x + e.ox;
        e.Z = e.z + e.oz;
      }
    },
    /* 1, ou moins si quelqu'un marche juste devant */
    frein: (cle) => (L.get(cle)?.f ? 0.45 : 1),
    vide() {
      L.clear();
      F = [];
    },
  };
}

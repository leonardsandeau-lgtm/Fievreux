/* Le niveau -1 : une coupe de l'île. On creuse les galeries dans la terre, les locaux s'y accrochent, les services descendent par un monte-charge. */
import * as T from "./trois.js";
import { rep, Lot, vide, groupe, R, B, J, V, V2, BL, FE, OR, CI, RO, MA } from "./formes.js";
import { SERV, N, pont } from "./donnees.js";
import { T as P } from "./moteur.js";
import * as FO from "./fouilles.js";
import { net, sous, LOC, rampe, noye, localEn } from "./reseau.js";
const X0 = (c) => ((c % N) + 0.5) * P,
  Z0 = (c) => (((c / N) | 0) + 0.5) * P;
const H = 0.62,
  GRI = "#9c9b95",
  GC = "#dfe7ea",
  BOIS = "#c98d63",
  h = (a, b) => {
    const v = Math.sin(a * 91.7 + b * 47.3) * 4375.85;
    return v - Math.floor(v);
  };
/* le mobilier d'un local : x, z au centre, w et d ses dimensions utiles */
const MEUB = {
  quai: (q, w, d) => {
    q.bo(1.5, 1.35, 2.7, BL, -w / 2 + 1.1, 0.25, 0.1)
      .bo(1.45, 0.9, 0.8, OR, -w / 2 + 1.1, 0.25, 1.85 - 0.1)
      .bo(1.3, 0.4, 0.05, "#33506e", -w / 2 + 1.1, 0.7, 2.17)
      .bo(1.7, 0.2, d * 0.8, J, -w / 2 + 2.5, 0, 0);
    for (const a of [-0.65, 0.65])
      for (const b of [-0.9, 1.5])
        q.geo(new T.CylinderGeometry(0.24, 0.24, 0.18, 12), FE, -w / 2 + 1.1 + a, 0.24, b, 0, 0, 1.57);
    rep(3, (i) => {
      const x = -w / 2 + 3.7 + i * 1;
      q.bo(0.85, 0.06, 3, GRI, x, 0.42, -0.2)
        .bo(0.85, 0.06, 3, GRI, x, 0.95, -0.2)
        .bo(0.06, 1.3, 0.06, B, x - 0.4, 0, -1.7)
        .bo(0.06, 1.3, 0.06, B, x + 0.4, 0, 1.3);
      rep(8, (j) =>
        q.bo(0.62, 0.34, 0.55, [CI, OR, BOIS, R, BL][(i + j) % 5], x, j < 4 ? 0.48 : 1.01, -1.35 + (j % 4) * 0.72),
      );
    });
  },
  vet: (q, w, d) => {
    /* les distributeurs : une vitre, des cintres, un lecteur de badge */ for (const x of [
      -w / 2 + 0.75,
      -w / 2 + 1.95,
      -w / 2 + 3.15,
    ])
      q.bo(1.05, 1.75, 0.7, "#e9f2f8", x, 0, -d / 2 + 0.45)
        .bo(0.85, 1.05, 0.06, "#0f3a4a", x, 0.55, -d / 2 + 0.82)
        .bo(0.85, 0.12, 0.05, J, x, 1.64, -d / 2 + 0.83)
        .bo(0.3, 0.22, 0.12, FE, x, 0.2, -d / 2 + 0.86);
    rep(9, (i) =>
      q.bo(
        0.16,
        0.62,
        0.05,
        ["#8fd0c4", BL, CI][i % 3],
        -w / 2 + 0.42 + (i % 3) * 0.27 + ((i / 3) | 0) * 1.2,
        0.82,
        -d / 2 + 0.87,
      ),
    );
    rep(6, (i) => q.bo(0.5, 1.15, 0.5, i % 2 ? B : CI, -w / 2 + 0.5 + i * 0.56, 0, d / 2 - 0.45));
    q.bo(2.4, 0.32, 0.4, BOIS, 0, 0.1, 0.35)
      .cy(0.36, 0.7, V2, w / 2 - 0.5, 0, 0.2, 0.42, 12)
      .bo(0.4, 0.1, 0.4, "#8fd0c4", w / 2 - 0.5, 0.7, 0.2);
  },
  lin: (q, w, d) => {
    rep(3, (i) =>
      q
        .bo(1, 1.3, 0.9, GC, -w / 2 + 0.8 + i * 1.25, 0, -d / 2 + 0.6)
        .geo(
          new T.CylinderGeometry(0.33, 0.33, 0.08, 18),
          "#33506e",
          -w / 2 + 0.8 + i * 1.25,
          0.75,
          -d / 2 + 1.08,
          0,
          1.57,
        ),
    );
    rep(4, (i) =>
      q
        .bo(0.8, 0.62, 0.6, i % 2 ? CI : BL, -w / 2 + 0.7 + i * 0.95, 0.12, d / 2 - 0.7)
        .bo(0.86, 0.06, 0.66, GRI, -w / 2 + 0.7 + i * 0.95, 0.08, d / 2 - 0.7),
    );
    q.bo(2.6, 0.5, 0.7, BOIS, 0, 0, 0.25);
    rep(4, (i) => q.bo(0.5, 0.24, 0.5, [BL, CI][i % 2], -0.95 + i * 0.62, 0.5, 0.25));
  },
  dec: (q, w, d) => {
    ["#6f6d66", J, "#197754", "#6f6d66"].forEach((c, i) =>
      q
        .bo(0.78, 0.85, 0.72, c, -w / 2 + 0.62 + i * 0.98, 0.1, -0.2)
        .bo(0.84, 0.1, 0.78, FE, -w / 2 + 0.62 + i * 0.98, 0.95, -0.2),
    );
    q.bo(w * 0.8, 0.04, 0.12, J, 0, 0, d / 2 - 0.3);
  },
  cui: (q, w, d) => {
    q.bo(w * 0.86, 0.75, 0.7, GC, 0, 0, -d / 2 + 0.55).bo(w * 0.88, 0.06, 0.74, GRI, 0, 0.75, -d / 2 + 0.55);
    rep(4, (i) => q.cy(0.22, 0.3, [R, GRI, OR, GRI][i], -1.3 + i * 0.85, 0.81, -d / 2 + 0.55, 0.2, 14));
    rep(3, (i) => {
      const x = -w / 2 + 0.8 + i * 1.25;
      q.bo(0.8, 1.2, 0.7, OR, x, 0.12, d / 2 - 0.8);
      rep(3, (j) => q.bo(0.7, 0.05, 0.6, BL, x, 0.35 + j * 0.3, d / 2 - 0.44));
    });
    q.cy(0.2, 0.24, BL, 1.4, 0.82, 0.2, 0.2, 12);
  },
  mort: (q, w, d) => {
    q.bo(0.8, 0.42, 1.5, "#e9e8e4", -w / 2 + 0.9, 0, 0).bo(0.7, 0.08, 1.4, BL, -w / 2 + 0.9, 0.42, 0);
    rep(3, (i) =>
      q
        .bo(0.5, 0.34, 0.5, "#6a3f9c", 0.2 + i * 0.62, 0, -0.35)
        .bo(0.5, 0.42, 0.12, "#6a3f9c", 0.2 + i * 0.62, 0.3, -0.62),
    );
    q.cy(0.14, 0.3, BL, w / 2 - 0.45, 0.0, 0.45, 0.1, 10)
      .bl(0.2, RO, w / 2 - 0.45, 0.45, 0.45, 8)
      .bl(0.14, BL, w / 2 - 0.3, 0.56, 0.4, 7)
      .bo(0.05, 1.3, d * 0.7, "#d9cfe6", -0.35, 0, 0);
  },
  pom: (q) => {
    for (const x of [-0.42, 0.42])
      q.cy(0.26, 0.7, B, x, 0, 0.1, 0.26, 14)
        .cy(0.1, 0.3, J, x, 0.7, 0.1, 0.1, 10)
        .to(0.24, 0.07, B, x, 0.95, 0.1, 0, 0, 3.14);
    q.bo(1.4, 0.12, 0.5, GRI, 0, 0, 0.1);
  },
  ele: (q, w, d) => {
    q.bo(2.2, 0.85, 0.95, J, -0.5, 0.12, 0)
      .bo(2.3, 0.14, 1.05, FE, -0.5, 0, 0)
      .bo(0.1, 0.6, 0.7, FE, 0.62, 0.2, 0)
      .cy(0.12, 1.1, GRI, -1.2, 0.95, -0.2, 0.12, 10)
      .bo(0.7, 1.2, 0.5, GC, w / 2 - 0.6, 0, -0.2)
      .bo(0.34, 0.2, 0.05, V2, w / 2 - 0.6, 0.85, 0.07);
  },
  ste: (q, w, d) => {
    rep(3, (i) =>
      q
        .bo(1.05, 1.4, 0.9, GC, -w / 2 + 0.85 + i * 1.2, 0, -d / 2 + 0.6)
        .geo(new T.CylinderGeometry(0.38, 0.38, 0.1, 20), V, -w / 2 + 0.85 + i * 1.2, 0.75, -d / 2 + 1.08, 0, 1.57)
        .cy(0.05, 0.1, J, -w / 2 + 1.25 + i * 1.2, 1.4, -d / 2 + 0.8),
    );
    q.bo(2.9, 0.55, 0.7, GRI, 0, 0, 0.7);
    rep(5, (i) => q.bo(0.42, 0.2, 0.5, i % 2 ? V2 : "#cde8df", -1.15 + i * 0.57, 0.55, 0.7));
  },
  pne: (q) => {
    q.bo(0.9, 1.2, 0.5, GC, 0, 0, -0.4).bo(0.4, 0.28, 0.05, "#0a1536", -0.15, 0.75, -0.13);
    for (const [x, c] of [
      [-0.3, MA],
      [0, CI],
      [0.3, MA],
    ])
      q.cy(0.09, 1.5, c, x, 0.3, -0.45, 0.09, 10);
    rep(3, (i) => q.cy(0.1, 0.32, [R, J, V2][i], -0.3 + i * 0.3, 0, 0.45, 0.1, 10));
  },
  rob: (q, w, d) => {
    rep(3, (i) => {
      const x = -w / 2 + 0.8 + i * 1.25;
      q.bo(0.78, 0.2, 1.05, OR, x, 0.05, 0.1)
        .bo(0.5, 0.05, 0.7, FE, x, 0.25, 0.1)
        .bl(0.07, BL, x - 0.2, 0.2, 0.64, 6)
        .bl(0.07, BL, x + 0.2, 0.2, 0.64, 6)
        .bo(0.5, 0.7, 0.2, GC, x, 0, -0.7)
        .bo(0.2, 0.12, 0.05, V2, x, 0.5, -0.58);
    });
  },
};

/* les murs d'un local, à sa couleur, avec une porte vers chaque galerie qui le touche */
const MUR = 1.05;
function murs(q, r, D, ouv) {
  const cote = (v, x, z, tour) => {
    const o = ouv(v),
      L = o ? [-0.4, 0.4] : [0],
      l = o ? P * 0.22 : P;
    for (const k of L) {
      const a = k * P,
        X = tour ? x : x + a,
        Z = tour ? z + a : z;
      q.bo(tour ? 0.16 : l, MUR, tour ? l : 0.16, D.c, X, 0, Z).bo(
        tour ? 0.24 : l + 0.06,
        0.1,
        tour ? l + 0.06 : 0.24,
        "#fbf8ef",
        X,
        MUR,
        Z,
      );
    }
  };
  for (let j = 0; j < D.h; j++)
    for (let i = 0; i < D.w; i++) {
      const x = r.x + i,
        z = r.z + j,
        c = z * N + x;
      if (!j) cote(c - N, X0(c), Z0(c) - P / 2 + 0.08, 0);
      if (j == D.h - 1) cote(c + N, X0(c), Z0(c) + P / 2 - 0.08, 0);
      if (!i) cote(c - 1, X0(c) - P / 2 + 0.08, Z0(c), 1);
      if (i == D.w - 1) cote(c + 1, X0(c) + P / 2 - 0.08, Z0(c), 1);
    }
}

export function souterrain(mat, ombres) {
  const S = new T.Scene();
  S.background = new T.Color("#1f4a63");
  S.add(new T.HemisphereLight("#ffffff", "#8a7a6a", 1.7));
  const so = new T.DirectionalLight("#fff0d8", 1.7);
  so.position.set(60, 70, 18);
  S.add(so, so.target);
  so.castShadow = true;
  so.shadow.mapSize.set(2048, 2048);
  so.shadow.bias = -0.0006;
  so.shadow.normalBias = 0.03;
  const mer = new T.Mesh(
    new T.PlaneGeometry(900, 900).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: "#27627f" }),
  );
  mer.position.y = -0.55;
  S.add(mer);
  const terre = new T.InstancedMesh(new T.BoxGeometry(P, 1, P), new T.MeshLambertMaterial({ color: "#ffffff" }), N * N),
    fond = new T.InstancedMesh(new T.BoxGeometry(P, 0.1, P), new T.MeshLambertMaterial({ color: "#ffffff" }), N * N);
  for (const o of [terre, fond]) {
    o.frustumCulled = false;
    o.castShadow = o === terre;
    o.receiveShadow = true;
    S.add(o);
  }
  const g = groupe(0, 0, 0, S),
    gFan = groupe(0, 0, 0, S),
    eau = new T.Mesh(
      new T.BoxGeometry(1, 1, 1),
      new T.MeshBasicMaterial({ color: "#5fb4d6", transparent: true, opacity: 0.55 }),
    );
  eau.visible = false;
  S.add(eau);
  const M4 = new T.Matrix4(),
    col = new T.Color(),
    c2 = new T.Color();
  let k0 = "";
  function bati(E) {
    vide(g);
    const G = sous(E),
      n = net(E),
      i0 = E.ile;
    let a = 0,
      f = 0;
    const q = new Lot(),
      z0 = rampe(E),
      ouv = (c) => c == z0 || G.g[c],
      cr = (c) => ouv(c) || localEn(E, c);
    for (let z = i0.z0; z <= i0.z1; z++)
      for (let x = i0.x0; x <= i0.x1; x++) {
        const c = z * N + x,
          X = (x + 0.5) * P,
          Z = (z + 0.5) * P,
          b = E.g[c] < 0 && E.bats.find((b) => b.id == -E.g[c]),
          r = localEn(E, c);
        if (cr(c)) {
          M4.makeTranslation(X, -0.05, Z);
          fond.setMatrixAt(f, M4);
          const joint = n.A.has(c);
          fond.setColorAt(
            f++,
            col
              .set(
                r
                  ? E.t >= r.f
                    ? LOC[r.k].c
                    : "#b9b6ae"
                  : n.cr.has(c)
                    ? "#d8584f"
                    : G.g[c] == 2
                      ? "#9cc3e6"
                      : G.g[c] >= 3
                        ? "#d3ab4f"
                        : "#e6e2d6",
              )
              .lerp(
                c2.set(r ? "#f4f1e8" : joint ? "#f6f5f0" : "#8d8375"),
                r ? 0.5 : G.g[c] > 1 || n.cr.has(c) ? (joint ? 0.12 : 0.45) : 0.5,
              ),
          );
          if (G.g[c] == 4) {
            /* le propre passe sur une dalle, le sale dessous : la dalle suit le sens de la galerie propre */
            const pr = (k) => G.g[k] == 2 || G.g[k] == 1 || k == z0,
              ho = pr(c - 1) || pr(c + 1) || !(pr(c - N) || pr(c + N)),
              L = P * 0.62,
              bo = (l, y, e, k, o = 0) =>
                q.geo(new T.BoxGeometry(ho ? P : l, e, ho ? l : P), k, X + (ho ? 0 : o), y, Z + (ho ? o : 0));
            bo(L + 0.24, 0.02, 0.03, "#5b4a33");
            bo(L, 0.3, 0.09, "#9cc3e6");
            for (const o of [-1, 1]) bo(0.07, 0.44, 0.2, "#f6f5f0", (o * L) / 2);
          }
          if (!r) FO.galerie(q, x, z, X, Z, H, c == z0 ? 1 : G.g[c], (dx, dz) => cr((z + dz) * N + x + dx));
          else if (E.t < r.f && h(x, z) < 0.5) q.bo(0.8, 0.1, 0.5, "#8f7256", X, 0, Z, h(z, x) * 3);
        } else {
          const e = H + (b ? 0.05 : h(x, z) * 0.05);
          M4.makeScale(1, e + 1.6, 1).setPosition(X, e / 2 - 0.8, Z);
          terre.setMatrixAt(a, M4);
          col.set(h(x, z) > 0.5 ? "#a58365" : "#9c7b5e");
          /* les services de surface restent au second plan : une empreinte claire, à peine teintée */
          if (b) col.set(SERV[b.k].c).lerp(c2.set("#c9b596"), 0.86);
          terre.setColorAt(a++, col);
          if (b && b.k != "arb")
            FO.dalle(
              q,
              x,
              z,
              X,
              Z,
              e,
              c2.set(SERV[b.k].c).lerp(col.set("#d9d3c4"), 0.45).getStyle(),
              (dx, dz) => E.g[(z + dz) * N + x + dx] != E.g[c],
            );
          else FO.terrain(q, x, z, X, Z, e);
          if (z == i0.z1) FO.coupe(q, x, z, X, Z, 0, 1, e);
          if (x == i0.x1) FO.coupe(q, x, z, X, Z, 1, 0, e);
        }
      }
    terre.count = a;
    fond.count = f;
    for (const o of [terre, fond]) {
      o.instanceMatrix.needsUpdate = true;
      if (o.instanceColor) o.instanceColor.needsUpdate = true;
    }
    /* la rampe, depuis le pont */
    const rx = (pont(E) + 0.5) * P,
      rz = (i0.z1 + 1) * P;
    q.geo(new T.BoxGeometry(P * 1.7, 0.2, 8.4), "#77787c", rx, 1, rz + 4, 0, -0.26)
      .bo(0.2, 1.9, 8.2, "#c9c7bf", rx - P * 0.95, -0.1, rz + 4.1)
      .bo(0.2, 0.9, 8.2, "#c9c7bf", rx + P * 0.95, -0.1, rz + 4.1);
    rep(4, (i) => q.bo(0.14, 0.03, 1, BL, rx, 0.34 + i * 0.52, rz + 1 + i * 1.9));
    /* un monte-charge par service relié */
    for (const id in n.P) {
      const c = n.P[id],
        b = E.bats.find((b) => b.id == id),
        X = ((c % N) + 0.5) * P + 0.62,
        Z = (((c / N) | 0) + 0.5) * P - 0.62;
      FO.monte(q, X, Z, SERV[b.k].c);
    }
    for (const r of G.r) {
      const D = LOC[r.k],
        X = (r.x + D.w / 2) * P,
        Z = (r.z + D.h / 2) * P,
        l = new Lot(),
        w = D.w * P - 0.2,
        d = D.h * P - 0.2;
      if (E.t < r.f) {
        rep(5, (i) =>
          l.bo(
            0.55,
            0.4 + h(i, r.id) * 0.5,
            0.55,
            [BOIS, GRI, J][i % 3],
            (h(i, 3) - 0.5) * w * 0.7,
            0,
            (h(i, 4) - 0.5) * d * 0.6,
          ),
        );
        l.bo(w, 0.1, 0.1, J, 0, 0.7, d / 2).bo(w, 0.1, 0.1, FE, 0, 0.5, d / 2);
      } else {
        FO.interieur(l, r.k, D.c, w, d);
        MEUB[r.k](l, w, d);
      }
      const o = groupe(X, 0.0, Z, g);
      l.fin(o);
      o.scale.y = 1.1;
      murs(q, r, D, (c) => ouv(c));
    }
    q.fin(g);
    /* les ombres se calculent une fois par dessin : le cadre suit l'île */
    const cx = ((i0.x0 + i0.x1 + 1) / 2) * P,
      cz = ((i0.z0 + i0.z1 + 1) / 2) * P,
      ra = Math.hypot(i0.x1 - i0.x0 + 1, i0.z1 - i0.z0 + 1) * P * 0.52,
      cam = so.shadow.camera;
    so.target.position.set(cx, 0, cz);
    so.position.set(cx + 42, 62, cz + 12);
    so.target.updateMatrixWorld();
    cam.left = cam.bottom = -ra;
    cam.right = cam.top = ra;
    cam.near = 1;
    cam.far = 75 + ra * 2;
    cam.updateProjectionMatrix();
    ombres?.();
    k0 = cle(E);
  }
  const cle = (E) => {
    const n = net(E);
    return (
      n.k +
      "|" +
      Object.keys(n.P).length +
      "|" +
      sous(E)
        .r.map((r) => (E.t >= r.f ? 1 : 0))
        .join("")
    );
  };
  const mO = [
    new T.MeshBasicMaterial({ color: "#c22d25", transparent: true, opacity: 0.75 }),
    new T.MeshBasicMaterial({ color: "#4fae88", transparent: true, opacity: 0.85 }),
  ];
  return {
    S,
    maj(E, t) {
      if (cle(E) != k0) bati(E);
      const i = E.ile,
        n = noye(E);
      eau.visible = n;
      if (n) {
        eau.scale.set((i.x1 - i.x0 + 1) * P - 0.08, 0.34, (i.z1 - i.z0 + 1) * P - 0.08);
        eau.position.set(((i.x0 + i.x1 + 1) / 2) * P, 0.12 + Math.sin(t * 1.4) * 0.03, ((i.z0 + i.z1 + 1) / 2) * P);
      }
    },
    fantome(f) {
      vide(gFan);
      if (!f) return;
      if (f.L) {
        /* le tracé entier, avant de creuser */
        const m = f.ok ? new T.MeshBasicMaterial({ color: f.c, transparent: true, opacity: 0.9 }) : mO[0],
          I = new T.InstancedMesh(new T.BoxGeometry(P * 0.94, 0.16, P * 0.94), m, f.L.length);
        f.L.forEach((c, i) => I.setMatrixAt(i, M4.makeTranslation(X0(c), H + 0.16, Z0(c))));
        gFan.add(I);
        return;
      }
      const w = f.w || 1,
        d = f.h || 1,
        m = new T.Mesh(new T.BoxGeometry(w * P - 0.1, 0.3, d * P - 0.1), mO[f.ok ? 1 : 0]);
      m.position.set((f.x + w / 2) * P, H + 0.2, (f.z + d / 2) * P);
      gFan.add(m);
    },
  };
}

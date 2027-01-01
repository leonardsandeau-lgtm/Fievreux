/* Des entrées de plus sur la rive : des embarcadères où accoste une navette venue de la ville. Chacun sert un public et décharge le premier pont.
   Prix, délais, parts et effets sont des réglages du jeu. */
import { N, ILE0, pont, voisEst } from "./donnees.js";
import * as M from "./moteur.js";
import * as RS from "./reseau.js";
import * as SN from "./station.js";
import * as V from "./socle.js";
import * as LO from "./lots.js";
import { rep, R, J, BL, FE, CI } from "./formes.js";
import * as T from "./trois.js";
const P = M.T,
  ix = (x, z) => z * N + x,
  nb = (n, m) => `${n.toLocaleString("fr")} ${m}${n > 1 ? "s" : ""}`;
export const PRIX = 180,
  DUR = 42,
  CH = 18,
  PART = 0.65,
  METRO = 0.35;
export const KIND = {
  pub: {
    t: "Embarcadère des visiteurs",
    q: "Les familles",
    c: RS.TYPES.pub.c,
    b: "Visiteurs",
    x: "Deux visiteurs sur trois arrivent par ici. Confiance des habitants +2.",
    m: [["usa", 2]],
  },
  soi: {
    t: "Embarcadère du personnel",
    q: "Les équipes",
    c: RS.TYPES.soi.c,
    b: "Personnel",
    x: "Deux agents sur trois arrivent par ici. Fatigue −1.",
    m: [["fat", -1]],
  },
  con: {
    t: "Embarcadère des consultations",
    q: "Les patients attendus et les sortants",
    c: RS.TYPES.pat.c,
    b: "Consultations",
    x: "Les patients qui ont rendez-vous arrivent par ici, et tous ceux qui rentrent chez eux repartent par ici. Les arrivées aux urgences gardent le pont. Confiance des habitants +1.",
    m: [["usa", 1]],
  },
};
export const liste = (E) => E.acc?.en || [];
export const une = (E, k) => liste(E).find((p) => p.k == k) || null;
/* en service : ouvert, et relié au reste de l'hôpital */
export const active = (E, k) => {
  const p = une(E, k);
  return p?.ok && E.g[p.c] === 1 ? p : null;
};
export const visible = (E) => E.bats.filter((b) => b.ok && b.k != "arb").length >= 6 || !!E.acc;

/* ---------- où accoster. Rend le côté : 1 sud, 2 est, 3 nord, 4 ouest, 0 si c'est impossible */
export function rive(E, c) {
  const x = c % N,
    z = (c / N) | 0,
    i = E.ile,
    mi = E.mid ? LO.maison(E) : null;
  if ((E.g[c] !== 0 && E.g[c] !== 1) || E.vr?.[c]) return 0;
  /* à deux, la bande de terre du milieu a aussi ses deux rives */ const mil = mi && (x < mi.x0 || x > mi.x1),
    z1 = mil ? ILE0.z1 : i.z1,
    z0 = mil ? ILE0.z0 : i.z0;
  if (x < i.x0 || x > i.x1 || z < z0 || z > z1) return 0;
  const pres = liste(E).some((p) => Math.abs((p.c % N) - x) + Math.abs(((p.c / N) | 0) - z) < 4),
    p2 = E.acc?.p2;
  if (pres || (p2 && Math.abs((p2.c % N) - x) + Math.abs(((p2.c / N) | 0) - z) < 4)) return 0;
  if (z == z1) return x >= pont(E) + 4 || mil ? 1 : 0;
  /* la pointe décorée de chaque rive garde sa place */
  if (mil) return z == z0 ? 3 : 0;
  if (x == i.x1 && !voisEst(E)) return z < i.z0 + 6 && (E.traits || [])[1] ? 0 : 2;
  if (x == i.x0 && !(E.mid && E.px)) return z > i.z1 - 8 && (E.traits || [])[0] ? 0 : 4;
  return z == z0 ? 3 : 0;
}
/* les cases à paver, de la rive à la première allée reliée au pont */
export function trace(E, s) {
  if (!rive(E, s)) return null;
  if (!E.carte) M.porte(E, E.bats[0]);
  const D = E.carte?.sortie;
  if (!D) return null;
  const av = new Map([[s, -1]]),
    q = [s];
  for (let h = 0; h < q.length && h < 900; h++) {
    const c = q[h];
    if (E.g[c] === 1 && D[c] >= 0 && !E.vr?.[c]) {
      const L = [];
      for (let k = c; k >= 0; k = av.get(k)) L.unshift(k);
      return L;
    }
    const x = c % N,
      z = (c / N) | 0;
    for (const [a, b] of [
      [x, z - 1],
      [x + 1, z],
      [x - 1, z],
      [x, z + 1],
    ]) {
      const n = ix(a, b),
        v = M.caseA(E, a, b);
      if (!av.has(n) && (v === 0 || (v === 1 && !E.vr?.[n]))) {
        av.set(n, c);
        q.push(n);
      }
    }
  }
  return null;
}
export const prix = (E, L) => PRIX + L.filter((c) => E.g[c] === 0).length * 4;
export function vise(E, [x, z]) {
  const i = E.ile,
    L = [];
  for (let a = i.x0; a <= i.x1; a++) L.push([a, i.z1], [a, i.z0]);
  for (let b = i.z0 + 1; b < i.z1; b++) L.push([i.x0, b], [i.x1, b]);
  const d = ([a, b]) => Math.hypot(a - x, b - z);
  for (const [a, b] of L.sort((p, q) => d(p) - d(q))) {
    if (d([a, b]) > 7) return null;
    if (trace(E, ix(a, b))) return ix(a, b);
  }
  return null;
}
export function batit(E, k, c) {
  if (!KIND[k] || une(E, k)) return null;
  const L = trace(E, c);
  if (!L) return null;
  const p = prix(E, L);
  if (!M.peutPayer(E, p)) return null;
  const e = rive(E, c);
  for (const n of L) E.g[n] = 1;
  M.investit(E, null, p, KIND[k].t);
  ((E.acc ??= {}).en ??= []).push({ k, c, e, t0: E.t, f: E.t + DUR, ok: 0 });
  E.carte = null;
  E.netV = (E.netV || 0) + 1;
  return une(E, k);
}
/* la rive avance, l'embarcadère avance avec elle : l'allée se prolonge, le ponton est reposé au bord. Sans passage tout droit, il va à la rive libre la plus proche */
export function suit(E) {
  for (const p of liste(E)) {
    const [a, b] = [
        [0, 0],
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
      ][p.e] || [0, 0],
      i = E.ile;
    let x = p.c % N,
      z = (p.c / N) | 0;
    const mi = E.mid ? LO.maison(E) : null,
      mil = mi && (x < mi.x0 || x > mi.x1);
    const bord = () =>
      p.e == 1
        ? z >= (mil ? ILE0.z1 : i.z1)
        : p.e == 2
          ? x >= i.x1
          : p.e == 3
            ? z <= (mil ? ILE0.z0 : i.z0)
            : x <= i.x0;
    if (bord()) continue;
    const L = [];
    let ok = 1;
    while (!bord()) {
      x += a;
      z += b;
      const c = ix(x, z);
      if ((E.g[c] !== 0 && E.g[c] !== 1) || E.vr?.[c]) {
        ok = 0;
        break;
      }
      L.push(c);
    }
    if (ok) {
      for (const c of L) E.g[c] = 1;
      p.c = L.at(-1);
    } else {
      const en = E.acc.en;
      E.acc.en = en.filter((q) => q != p);
      const c = vise(E, [x, z]),
        T = c != null && trace(E, c);
      if (T) {
        const e = rive(E, c);
        for (const n of T) E.g[n] = 1;
        p.c = c;
        p.e = e;
      }
      E.acc.en = en;
      if (!T) continue;
    }
    E.carte = null;
    E.netV = (E.netV || 0) + 1;
  }
}
export function passe(E) {
  suit(E);
  /* le terrain a changé de mains : la navette ne vient plus */ const perdu = liste(E).filter(
    (p) => E.g[p.c] !== 0 && E.g[p.c] !== 1,
  );
  if (perdu.length) {
    E.acc.en = liste(E).filter((p) => !perdu.includes(p));
    E.carte = null;
    E.netV = (E.netV || 0) + 1;
    E.ev.push(["dit", `${KIND[perdu[0].k].t} : la rive n'est plus à vous. La navette ne vient plus.`]);
  }
  for (const p of liste(E))
    if (!p.ok && E.t >= p.f) {
      p.ok = 1;
      E.carte = null;
      E.netV = (E.netV || 0) + 1;
      V.apprends(E, "entrees");
      E.ev.push(["dit", `${KIND[p.k].t} : la première navette accoste. Le capitaine a mis sa casquette.`]);
    }
  if (
    !E.fait.entr &&
    E.t > 60 &&
    RS.vu(E, "pub") &&
    visible(E) &&
    !liste(E).length &&
    parts(E).some((z) => z.id == "pont" && z.v > 260)
  ) {
    E.fait.entr = 1;
    E.ev.push([
      "dit",
      "Presque tout le monde entre par le pont. Un embarcadère peut en détourner une partie : Faire tourner, puis Accès à l'île.",
    ]);
  }
}
export const modifs = (E) =>
  liste(E)
    .filter((p) => p.ok)
    .flatMap((p) => [["dot", -CH], ...KIND[p.k].m.filter(([c]) => c != "fat" || !RS.aLocal(E, "vet"))])
    .map(([cle, v]) => ({ cle, v }));
/* les patients qui ont rendez-vous, et tous ceux qui rentrent chez eux */
M.lien.rive = suit;
M.lien.entree = (E) => active(E, "con")?.c ?? null;

/* ---------- par où passe chaque flux. Rend [[entrée, part]…] */
RS.acces.parts = (E, t, b, sort) => {
  const L = [];
  let r = 1;
  if (t != "pat" && SN.st(E)?.ok && SN.arrivee(E) != null) {
    L.push(["sta", METRO]);
    r -= METRO;
  }
  if (t == "pat") {
    if (active(E, "con") && (sort || b?.k != "urg")) return [["e:con", 1]];
  } else if (active(E, t)) {
    L.push(["e:" + t, r * PART]);
    r *= 1 - PART;
  }
  return [...L, ["pont", r]];
};
RS.acces.case = (E, p) => (p == "sta" ? SN.arrivee(E) : une(E, p.slice(2))?.c);
export const NOM = (id) =>
  id == "pont"
    ? "Premier pont"
    : id == "pont2"
      ? "Second pont"
      : id == "sta"
        ? "Station de métro"
        : id == "rampe"
          ? "Vestiaires du niveau -1"
          : id == "q"
            ? "Quai de livraison du niveau -1"
            : KIND[id.slice(2)]?.t;
/* ce qui passe par chaque entrée en une journée, par type de flux */
export function parts(E) {
  const A = {};
  for (const r of RS.net(E).RT)
    for (const p of [r.a, r.b])
      if (typeof p == "string") {
        const z = (A[p] ??= { id: p, v: 0, d: {} }),
          v = r.v * (r.t == "pat" ? 1 : 2);
        z.v += v;
        z.d[r.t] = (z.d[r.t] || 0) + v;
      }
  return Object.values(A).sort((a, b) => b.v - a.v);
}
export function panneau(E) {
  const L = parts(E).filter((z) => RS.vus(E).some((t) => z.d[t])),
    S = L.reduce((s, z) => s + z.v, 0) || 1,
    mx = Math.max(1, ...L.map((z) => z.v));
  return `<section class="pan"><h3>Par où l'on entre et l'on sort</h3>${L.map(
    (z) =>
      `<div class="en"><b>${NOM(z.id)}</b><b>${Math.round((z.v / S) * 100)} %</b><i style="width:${((z.v / mx) * 100).toFixed(1)}%">${Object.keys(
        RS.TYPES,
      )
        .filter((t) => z.d[t])
        .map(
          (t) =>
            `<i style="width:${((z.d[t] / z.v) * 100).toFixed(1)}%;background:${RS.TYPES[t].c}" title="${RS.TYPES[t].t} : ${Math.round(z.d[t])} passages par jour"></i>`,
        )
        .join("")}</i></div>`,
  ).join("")}${visible(E) ? `<button class="bt" data-ac="voir">Ajouter une entrée</button>` : ""}</section>`;
}

export const SAVOIR = {
  entrees: [
    "Une entrée pour chaque public",
    "Venise a un hôpital desservi par le bateau : les bateaux publics s'arrêtent à l'arrêt Ospedale, juste à côté du quai des ambulances. Dans le jeu, chaque embarcadère sert un public et décharge le premier pont. La part de chacun et les effets sont des réglages du jeu.",
    "Venice for Visitors, page de l'arrêt Ospedale",
  ],
};
/* ---------- les fiches */
export function fiche(E, eur) {
  if (!visible(E)) return "";
  return `<section><h3>D'autres entrées</h3><p>Une navette relie la ville à l'embarcadère que vous placez sur la rive. Chacun sert un public et décharge le pont.</p>${Object.entries(
    KIND,
  )
    .map(([k, D]) => {
      const p = une(E, k);
      return p
        ? `<p><b>${D.t}.</b> ${p.ok ? `${active(E, k) ? D.x : "Aucune allée ne le relie."}${k == "soi" && RS.aLocal(E, "vet") ? " Vos équipes arrivent déjà par les vestiaires du niveau -1 : il ne sert presque plus." : ""}` : `Travaux, encore ${nb(Math.max(1, Math.ceil((p.f - E.t) / 7 - 0.01)), "semaine")}.`}</p>`
        : `<button class="bt" data-ac="en:${k}">${D.t}<em>${eur(PRIX)}</em></button>`;
    })
    .join("")}<p>${DUR / 7} semaines de travaux. Entretien : ${eur(CH)} par an pour chacun.</p></section>`;
}
export const ficheOutil = (E, k, c, entete, eur) => {
  const D = KIND[k],
    L = c != null && trace(E, c);
  return (
    entete(D.t, D.c) +
    `<section><p><b>Cliquez sur une rive libre.</b> L'allée jusqu'à l'hôpital se dessine sous le curseur.</p><p>${D.x}</p>${k == "soi" && RS.aLocal(E, "vet") ? "<p><b>Vos équipes arrivent déjà par les vestiaires du niveau -1 : cet embarcadère ne servirait presque pas.</b></p>" : ""}${L ? `<dl class="cq gros"><dt>Prix, avec l'allée</dt><dd>${eur(prix(E, L))}</dd></dl>` : ""}</section>`
  );
};

/* ---------- le dessin. Repère local : le large vers +z, l'origine au bord de la rive */
const ANG = [0, 0, Math.PI / 2, Math.PI, -Math.PI / 2],
  DIR = [0, [0, 1], [1, 0], [0, -1], [-1, 0]];
const bord = (p) => {
  const [a, b] = DIR[p.e],
    x = ((p.c % N) + 0.5) * P,
    z = (((p.c / N) | 0) + 0.5) * P;
  return [x + a * (P / 2 + 0.5), z + b * (P / 2 + 0.5), a, b];
};
/* où marchent les gens, du bateau à l'île */
export const quai = (E, k) => {
  const p = une(E, k);
  if (!p) return [];
  const [x, z, a, b] = bord(p);
  return [
    [x + a * 5.4, z + b * 5.4],
    [x + a * 0.6, z + b * 0.6],
  ];
};
export function ponton(q, p) {
  const D = KIND[p.k],
    BO = "#b98a52";
  rep(4, (i) => {
    for (const s of [-1, 1]) q.cy(0.13, 2.1, "#8a6a45", s * 1.15, -1.7, 1 + i * 1.7, 0.13, 6);
  });
  q.bo(2.5, 0.16, p.ok ? 7 : 3.4, BO, 0, -0.16, p.ok ? 3 : 1.2);
  if (!p.ok) {
    q.bo(1.5, 0.5, 1.1, J, 0, 0, 1.6).cy(0.08, 3.4, FE, 0.8, 0, 2.2, 0.06, 6).bo(2.4, 0.12, 0.12, FE, 0, 3.3, 2.2);
    return;
  }
  rep(9, (i) => q.bo(2.5, 0.02, 0.05, "#a07440", 0, 0.005, 0.1 + i * 0.78));
  /* l'abri, couleur du public qu'il sert */
  for (const s of [-0.95, 0.95]) for (const z of [2.1, 4.7]) q.cy(0.07, 2.1, FE, s, 0, z, 0.07, 6);
  q.bo(2.7, 0.18, 3.5, D.c, 0, 2.1, 3.4)
    .bo(0.08, 1.1, 2.3, CI, -1, 0.5, 3.4)
    .bo(0.4, 0.32, 1.9, "#c98d63", -0.7, 0.05, 3.4);
  q.bo(0.12, 2.7, 0.12, FE, 1.25, 0, 0.2).bo(0.16, 0.9, 1.2, D.c, 1.25, 2.1, 0.2);
  /* le signe : un visiteur, une blouse, un calendrier */
  for (const s of [-1, 1]) {
    const X = 1.25 + s * 0.1;
    if (p.k == "pub") q.bo(0.03, 0.3, 0.5, BL, X, 2.25, 0.2).bo(0.03, 0.22, 0.22, BL, X, 2.62, 0.2);
    else if (p.k == "soi") q.bo(0.03, 0.18, 0.6, BL, X, 2.46, 0.2).bo(0.03, 0.6, 0.18, BL, X, 2.25, 0.2);
    else q.bo(0.03, 0.5, 0.6, BL, X, 2.27, 0.2).bo(0.04, 0.12, 0.6, R, X, 2.66, 0.2);
  }
  for (const z of [0.8, 6.3]) q.cy(0.12, 0.45, FE, 1.1, 0, z, 0.1, 6);
  for (const s of [-1, 1]) q.to(0.26, 0.09, FE, s * 1.3, -0.28, 5.6, s * 1.57);
}
export function navette(q, c) {
  q.bo(1.7, 0.55, 4.6, BL, 0, -0.5, 0).bo(1.72, 0.16, 4.62, c, 0, -0.12, 0);
  q.geo(new T.CylinderGeometry(0.85, 0.85, 0.55, 3), BL, 0, -0.225, 2.3, 0);
  q.bo(1.4, 0.8, 2.7, "#9fd0e6", 0, 0.05, -0.5)
    .bo(1.6, 0.12, 3, c, 0, 0.85, -0.5)
    .bo(1.1, 0.7, 0.9, BL, 0, 0.97, 0.2)
    .bo(1.12, 0.3, 0.5, "#33506e", 0, 1.2, 0.5)
    .cy(0.04, 1, FE, 0, 1.6, 0.1, 0.03, 5);
  for (const s of [-1, 1]) q.to(0.2, 0.07, R, s * 0.88, -0.1, -1.6, 1.57);
}
/* la navette part vers le large, contourne l'île, et rejoint la ville au sud. Elle attend au ponton */
export function route(E, p) {
  const [x, z, a, b] = bord(p),
    lat = [b, -a],
    i = E.ile,
    sud = (i.z1 + 1) * P + 30,
    A = [x + a * 4.6 + lat[0] * 2.4, z + b * 4.6 + lat[1] * 2.4];
  if (p.e == 1) {
    /* le chenal laisse la grande roue et l'îlot sur le côté */ const ch = E.mid
      ? A[0] < 78
        ? 70
        : A[0]
      : Math.max(A[0], 66);
    return Math.abs(ch - A[0]) < 1 ? [A, [A[0], sud]] : [A, [A[0], A[1] + 6], [ch, A[1] + 6], [ch, sud]];
  }
  const mi = E.mid ? LO.maison(E) : i,
    o = p.e == 2 || (p.e == 3 && (E.mid ? E.px : p.c % N > (i.x0 + i.x1) / 2)) ? 1 : -1,
    X =
      p.e == 3
        ? o > 0
          ? E.mid && N > 50
            ? (ILE0.x1 + 53) * P + 22
            : (mi.x1 + 1) * P + 19
          : mi.x0 * P - 19
        : x + a * 19,
    L = [A];
  if (p.e == 3) L.push([A[0], z - 9], [X, z - 9]);
  else L.push([X, A[1]]);
  L.push([X, X < 15 ? sud - 14 : sud]);
  L.loin = 1;
  return L;
}
/* la place à l'instant t : [x, z, cap, taille] */
export function place(L, t, VITB = 5.5, ATT = 9) {
  const l = [];
  let S = 0;
  for (let i = 1; i < L.length; i++) {
    const d = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]);
    l.push(d);
    S += d;
  }
  const D = S / VITB,
    cy = 2 * D + 2 * ATT,
    u = t % cy;
  let s = u < ATT ? 0 : u < ATT + D ? (u - ATT) * VITB : u < 2 * ATT + D ? S : S - (u - 2 * ATT - D) * VITB;
  const dep = Math.min(1, s / 9);
  s = dep < 1 && s < 9 ? s * (0.35 + 0.65 * dep) : s;
  const rev = u >= 2 * ATT + D;
  let i = 0,
    r = s;
  while (i < l.length - 1 && r > l[i]) r -= l[i++];
  const f = Math.min(1, r / l[i]),
    a = L[i],
    b = L[i + 1],
    v = [b[0] - a[0], b[1] - a[1]];
  let cap = Math.atan2(v[0], v[1]);
  /* le virage se prend en douceur */
  if (i < l.length - 1 && l[i] - r < 4) {
    const c = L[i + 2],
      w = Math.atan2(c[0] - b[0], c[1] - b[1]),
      k = (1 - (l[i] - r) / 4) * 0.5;
    cap += Math.atan2(Math.sin(w - cap), Math.cos(w - cap)) * k;
  } else if (i && r < 4) {
    const c = L[i - 1],
      w = Math.atan2(a[0] - c[0], a[1] - c[1]),
      k = (1 - r / 4) * 0.5;
    cap += Math.atan2(Math.sin(w - cap), Math.cos(w - cap)) * k;
  }
  return [
    a[0] + v[0] * f,
    a[1] + v[1] * f,
    cap + (rev && s > 0.5 ? Math.PI : 0),
    L.loin ? Math.max(0.01, Math.min(1, (S - s) / 6)) : 1,
  ];
}
export const pose = (g, p) => {
  const [x, z] = bord(p);
  g.position.set(x, 0, z);
  g.rotation.y = ANG[p.e];
};
export const gene = (p, x, z) => {
  const [a, b] = bord(p);
  return Math.hypot(a - x, b - z) < 2.4;
};

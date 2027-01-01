/* Le moteur tactique des crises : ce qui arrive est annoncé, chaque équipe reçoit un ordre, puis tout se résout d'un coup. Aucun hasard caché dans la résolution.
   Un lieu porte une charge q et cède au-delà de cap. Quand il cède, chaque voisin reçoit 1 de plus. Une équipe agit là où elle est, ou chez un voisin, et y reste.
   Mécanique mise au point et simulée par le fil du comparatif ; seuils et forces : réglages du jeu. */
export const lien = (a, b) => (a < b ? a + "-" + b : b + "-" + a);
/* les ordres possibles selon la façon de jouer */
export const ORDRES = {
  part: ["renforcer", "soulager", "orienter"],
  aff: ["renforcer", "soulager", "orienter"],
  front: ["renforcer", "soulager", "couper"],
  enq: ["renforcer", "soulager", "verifier"],
  cher: ["renforcer", "soulager", "couper", "verifier"],
};
/* les deux plus proches voisins de chacun, dans les deux sens ; l'accueil d'un afflux donne sur tout */
export function voisins(n, d, hub) {
  const V = Array.from({ length: n }, () => new Set()),
    mets = (a, b) => {
      V[a].add(b);
      V[b].add(a);
    };
  for (let i = 0; i < n; i++)
    [...Array(n).keys()]
      .filter((j) => j != i)
      .sort((a, b) => d(i, a) - d(i, b) || a - b)
      .slice(0, n > 4 ? 2 : 1)
      .forEach((j) => mets(i, j));
  if (hub) for (let i = 1; i < n; i++) mets(0, i);
  /* tout le monde doit pouvoir être rejoint */ for (;;) {
    const vu = new Set([0]),
      F = [0];
    while (F.length)
      for (const j of V[F.pop()])
        if (!vu.has(j)) {
          vu.add(j);
          F.push(j);
        }
    if (vu.size == n) break;
    let m = null;
    for (const a of vu) for (let b = 0; b < n; b++) if (!vu.has(b) && (!m || d(a, b) < m[0])) m = [d(a, b), a, b];
    mets(m[1], m[2]);
  }
  return V.map((s) => [...s].sort((a, b) => a - b));
}
const ok = (c, i) => !c.S[i].off,
  pas = (c, a, b) => !c.coupe.includes(lien(a, b));
/* ce qui va arriver à ce point : [lieu, force, origine ou null]. r : un tirage propre à la crise. F : la force totale */
export function annonce(c, m, r, F) {
  const n = c.S.length,
    L = [...Array(n).keys()].filter((i) => ok(c, i)),
    A = [],
    mel = (L) =>
      L.map((i) => [r("m" + i) / (c.S[i].p0 || 1), i])
        .sort((a, b) => a[0] - b[0])
        .map((z) => z[1]);
  if (!L.length) return [];
  if (m == "part" || m == "cher") {
    let s = Math.round(m == "cher" ? F * 0.95 : F);
    for (const i of mel(L)) {
      if (s <= 0) break;
      const f = Math.min(s, c.S[i].cap + 1, 2 + Math.floor(r("f" + i) * 3));
      A.push([i, f]);
      s -= f;
    }
  }
  if (m == "aff") {
    const e = Math.max(1, Math.ceil(F * 0.45));
    if (ok(c, 0)) A.push([0, e]);
    for (const z of c.B || []) if (ok(c, z[0])) A.push([...z]);
    let s = Math.round(F - e + 1);
    c.B = [];
    for (const i of mel(c.vo[0].filter((i) => ok(c, i)))) {
      if (s <= 0) break;
      const f = Math.min(s, 2 + Math.floor(r("g" + i) * 2));
      c.B.push([i, f, 0]);
      s -= f;
    }
  }
  if (m == "front") {
    for (const i of c.feu)
      for (const j of mel(c.vo[i].filter((j) => ok(c, j) && pas(c, i, j) && !c.feu.includes(j))).slice(0, 2))
        A.push([j, r("h" + i + j) < F / n - 0.35 ? 3 : 2, i]);
  }
  if (m == "enq") {
    const V = [c.ca, ...c.vo[c.ca]].filter((i) => ok(c, i)),
      i = V[Math.floor(r("v") * V.length)] ?? c.ca,
      W = L.filter((j) => j != i),
      j = W[Math.floor(r("w") * W.length)];
    A.push([i, Math.max(2, Math.ceil(F * 0.5))]);
    if (j != null) A.push([j, Math.max(1, Math.ceil(F * 0.34))]);
    if (r("o") < 0.5) A.reverse();
  }
  return A;
}
/* O : [{p:lieu, a:ordre, v:voisin}]. Rend l'état d'après, sans rien changer à c */
export function resout(c, m, O) {
  const n = c.S.length,
    v = c.S.map((s) => s.q),
    f = Array(n).fill(0),
    coupe = [...c.coupe],
    feu = new Set(c.feu || []);
  for (const o of O) if (o.a == "couper") coupe.push(lien(o.p, o.v));
  const but = m == "enq" ? c.ca : m == "cher" ? c.ou : -1,
    nv = O.filter((o) => o.a == "verifier" && o.p == but).length + (c.preuve || 0),
    trouve = nv >= 2 ? 1 : 0;
  for (const [i, x, d] of c.A) if (d == null || !coupe.includes(lien(i, d))) f[i] += x;
  for (const o of O)
    if (o.a == "orienter" && f[o.p] > 0) {
      f[o.v] += f[o.p] - 1;
      f[o.p] = 0;
    }
  for (const o of O)
    if (o.a == "soulager") {
      v[o.p] = Math.max(0, v[o.p] - 2);
      if (feu.has(o.p) && !v[o.p]) feu.delete(o.p);
    }
  for (const o of O) if (o.a == "renforcer") f[o.p] = Math.max(0, f[o.p] - 2);
  const ced = [],
    q = [];
  for (let i = 0; i < n; i++) {
    if (c.S[i].off) {
      v[i] = 0;
      continue;
    }
    v[i] += f[i];
    if (v[i] > c.S[i].cap) q.push(i);
  }
  /* un lieu qui cède pèse sur ses voisins ; ceux qui cèdent à leur tour ne vont pas plus loin */
  const N = q.length;
  for (let k = 0; k < q.length; k++) {
    const i = q[k];
    ced.push(i);
    if (m == "front") feu.add(i);
    if (k < N)
      for (const j of c.vo[i])
        if (ok(c, j) && !q.includes(j) && !coupe.includes(lien(i, j))) {
          v[j]++;
          if (v[j] > c.S[j].cap) q.push(j);
        }
  }
  for (const i of ced) v[i] = c.S[i].cap - 1;
  return { v, f, ced, coupe, feu: [...feu], trouve, nv };
}
/* ce qu'une équipe placée en p peut faire */
export const coups = (c, m, p) =>
  [p, ...c.vo[p]]
    .filter((q) => ok(c, q))
    .flatMap((q) =>
      ORDRES[m].flatMap((a) =>
        a == "orienter" || a == "couper"
          ? c.vo[q].filter((v) => ok(c, v) && (a != "couper" || pas(c, q, v))).map((v) => ({ p: q, a, v }))
          : a == "verifier" && c.S[q].vu == 1
            ? []
            : [{ p: q, a }],
      ),
    );
/* ce que vaut un état : ce qui cède, puis ce qui est près de céder. Ne regarde jamais ce que le joueur ne sait pas */
const prix = (c, m, r, O, su) => {
  let s = r.ced.length * 12;
  r.v.forEach((v, i) => {
    if (!c.S[i].off) {
      const x = v / c.S[i].cap;
      s += x * x * 2.2;
    }
  });
  if (m == "front") s += r.feu.length * 7;
  if (su)
    s -= O.filter(
      (o, i) => o.a == "verifier" && !O.slice(0, i).some((z) => z.a == "verifier" && z.p == o.p && !(su[o.p] > 0.9)),
    ).reduce((t, o) => t + (su[o.p] || 0) * 9, 0);
  return s;
};
/* les ordres d'un joueur qui lit les annonces : équipe par équipe, puis deux relectures. su : ce qu'il soupçonne, par lieu */
export function reflechit(c, m, eq, su, tours = 2) {
  const O = eq.map(() => null),
    vrai = () => O.filter(Boolean);
  for (let t = 0; t < tours; t++)
    for (let i = 0; i < eq.length; i++) {
      let b = null;
      O[i] = null;
      const base = prix(c, m, resout(c, m, vrai()), vrai(), su);
      b = [base - 0.01, null];
      for (const o of coups(c, m, eq[i])) {
        O[i] = o;
        const L = vrai(),
          z = prix(c, m, resout(c, m, L), L, su);
        if (z < b[0]) b = [z, o];
      }
      O[i] = b[1];
    }
  return O;
}

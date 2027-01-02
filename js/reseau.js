/* Le réseau : quatre types de flux sur les mêmes allées, et le niveau -1 pour les séparer.
   Les trajets sont calculés sur le vrai plan de l'hôpital. Ce que l'on voit marcher est ce qui est compté. */
import { SERV, N, pont, C } from "./donnees.js";
import * as M from "./moteur.js";
import { conf, apprends } from "./socle.js";
const CELL = 12,
  lim = (x, a, b) => Math.max(a, Math.min(b, x)),
  ix = (x, z) => z * N + x;
const VOIS = (c) => {
  const x = c % N,
    z = (c / N) | 0,
    L = [];
  if (x < N - 1) L.push(c + 1);
  if (x) L.push(c - 1);
  if (z < N - 1) L.push(c + N);
  if (z) L.push(c - N);
  return L;
};

/* ---------- les quatre types. Chacun devient visible quand l'hôpital est assez grand pour qu'il compte */
export const TYPES = {
  pat: { t: "Patients", c: C.B, des: "des patients", n: 0 },
  soi: { t: "Soignants", c: C.V2, des: "des soignants", n: 4 },
  pub: { t: "Public", c: C.MA, des: "du public", n: 6 },
  logi: { t: "Logistique", c: C.J, des: "de la logistique", n: 7 },
};
const K = Object.keys(TYPES);
export const NOUV = {
  soi: [
    "Les trajets des soignants se voient maintenant",
    "Prises de poste, réserves, tenues propres : chaque allée trop longue ou trop pleine coûte de la fatigue.",
  ],
  pub: [
    "Le public devient un flux",
    "Les visiteurs entrent par le pont et croisent les brancards. Vous pouvez régler les heures de visite.",
  ],
  logi: [
    "La logistique devient un flux",
    "Repas, linge, médicaments, déchets : des dizaines de chariots par jour, dans les mêmes allées que les malades.",
  ],
};
const ouvertsN = (E) => E.bats.filter((b) => b.ok && b.k != "arb").length;
export const vus = (E) => E.fx?.vus || ["pat"];
export const vu = (E, t) => vus(E).includes(t);
/* les réglages par type : 1 est toujours le point de départ */
export const regl = (E) => (E.fx ??= { vus: ["pat"], vis: 1, liv: 0, arm: 0 });
export const VISITES = [
    ["Toute la journée", 1.5, 3, -2],
    ["De 13 h à 20 h", 1, 0, 0],
    ["Deux heures par jour", 0.45, -6, 1],
  ],
  LIVR = [
    ["En journée", 1, 0],
    ["Avant 7 h", 0.5, 70],
    ["La nuit", 0.2, 160],
  ],
  ARM = [
    ["Chacun va chercher", 1, 0],
    ["Armoires remplies pour eux", 0.45, 90],
  ];

/* ---------- le niveau -1 : des galeries, et des locaux posés dessus */
export const LOC = {
  quai: {
    nom: "Quai de livraison",
    court: "Quai de livraison",
    c: C.OR,
    w: 3,
    h: 2,
    cout: 950,
    j: 28,
    ch: 60,
    n: 0,
    quoi: "Les camions y livrent repas, linge et médicaments, et reprennent le linge sale. Les chariots passent par les galeries et libèrent les allées.",
  },
  vet: {
    nom: "Vestiaires et distributeurs de tenues",
    court: "Vestiaires",
    c: C.V2,
    w: 2,
    h: 2,
    cout: 620,
    j: 21,
    ch: 45,
    n: 0,
    quoi: "L'agent passe son badge et l'armoire lui donne une tenue propre à sa taille. Les équipes des services reliés circulent par le niveau -1. Dans le jeu : fatigue −3 si tous les services sont reliés, événements −5 %.",
  },
  lin: {
    nom: "Lingerie",
    court: "Lingerie",
    c: C.CI,
    w: 2,
    h: 2,
    cout: 480,
    j: 21,
    ch: 30,
    n: 2,
    quoi: "Le linge est trié et préparé sur place. Dans le jeu, le contrat de location baisse de 110 000 € par an.",
  },
  dec: {
    nom: "Local des déchets",
    court: "Déchets",
    c: C.GR,
    w: 2,
    h: 1,
    cout: 210,
    j: 14,
    ch: 15,
    n: 2,
    quoi: "Les déchets ont leur propre trajet et ne croisent plus le linge ni les repas. Dans le jeu : événements indésirables −3 %, davantage si une galerie sale y mène.",
  },
  cui: {
    nom: "Cuisine relais",
    court: "Cuisine",
    c: C.R,
    w: 2,
    h: 2,
    cout: 560,
    j: 21,
    ch: 70,
    n: 3,
    quoi: "Les repas y sont réchauffés avant d'être montés. Dans le jeu : confiance des habitants +3.",
  },
  mort: {
    nom: "Chambre mortuaire",
    court: "Chambre mortuaire",
    c: C.VI,
    w: 2,
    h: 1,
    cout: 260,
    j: 21,
    ch: 30,
    n: 3,
    quoi: "Les défunts y sont conduits, et les familles reçues dans un salon à part. Le départ se fait hors de la vue du public. Dans le jeu : le corps reste moins longtemps dans la chambre.",
  },
  pom: {
    nom: "Pompes de relevage",
    court: "Pompes",
    c: C.B,
    w: 1,
    h: 1,
    cout: 140,
    j: 14,
    ch: 10,
    n: 3,
    quoi: "L'île est basse. Pendant une tempête, elles évacuent l'eau du niveau -1. Sans elles, il est inondé.",
  },
  ele: {
    nom: "Groupe électrogène de secours",
    court: "Groupe électrogène",
    c: C.J,
    w: 2,
    h: 1,
    cout: 380,
    j: 21,
    ch: 20,
    n: 4,
    quoi: "Il produit du courant quand le réseau s'arrête. Dans le jeu, le bloc, l'imagerie et le laboratoire repartent deux fois plus vite.",
  },
  ste: {
    nom: "Stérilisation",
    court: "Stérilisation",
    c: C.V,
    w: 2,
    h: 2,
    cout: 720,
    j: 28,
    ch: 60,
    n: 4,
    quoi: "Les instruments du bloc y sont lavés et stérilisés. Dans le jeu, si le bloc est relié, chaque intervention dure 7 % de moins.",
  },
  pne: {
    nom: "Réseau pneumatique",
    court: "Pneumatique",
    c: C.MA,
    w: 1,
    h: 1,
    cout: 340,
    j: 14,
    ch: 15,
    n: 5,
    quoi: "Des tuyaux à air comprimé envoient les tubes de sang des urgences au laboratoire. Dans le jeu, si les deux sont reliés : analyses un quart plus rapides.",
  },
  rob: {
    nom: "Base des robots de transport",
    court: "Robots",
    c: C.OR,
    w: 2,
    h: 1,
    cout: 640,
    j: 21,
    ch: 40,
    n: 5,
    quoi: "De petits véhicules se glissent sous les chariots et les déplacent seuls. Dans le jeu : 170 000 € de transport en moins par an.",
  },
};
export const PRIXGAL = 45,
  PRIXTYPE = 8,
  PRIXPONT = 200,
  MAXPONT = 3;
/* à quoi sert une galerie. 1 : tout le monde. 2 : le propre et les personnes. 3 : le sale seul */
export const GAL = {
  gal: { n: 1, t: "Galerie", c: "#f6f5f0", x: "Tout y passe, le propre comme le sale." },
  gal2: {
    n: 2,
    t: "Galerie propre",
    c: "#9cc3e6",
    x: "Repas, linge propre, médicaments, brancards et équipes. Reliez-la au quai de livraison.",
  },
  gal3: {
    n: 3,
    t: "Galerie sale",
    c: "#c9a24a",
    x: "Linge sale et déchets. Elle part de la rampe et passe sous les services. Le local des déchets s'ouvre à trois services reliés.",
  },
  gal4: {
    n: 4,
    t: "Passage superposé",
    c: "#7fae9a",
    x: "Le propre passe au-dessus du sale, sans se toucher. Trois au plus.",
  },
};
export const prixCase = (k) => (k == "gal4" ? PRIXPONT : PRIXGAL);
export const estGal = (o) => !!GAL[o];
const ss = (E) => (E.ss ??= { g: {}, r: [], id: 1, pat: 0 });
export const sous = (E) => E.ss || { g: {}, r: [], id: 1, pat: 0 };
export const rampe = (E) => ix(pont(E), E.ile.z1);
/* il s'ouvre avec la logistique : pas de sous-sol sans rien à y faire passer */
export const ouvertSS = (E) => vu(E, "logi") || !!E.ss;
const cles = (r) => {
  const L = [],
    D = LOC[r.k];
  for (let j = 0; j < D.h; j++) for (let i = 0; i < D.w; i++) L.push(ix(r.x + i, r.z + j));
  return L;
};
export const localEn = (E, c) => sous(E).r.find((r) => cles(r).includes(c)) || null;
export const galerieEn = (E, c) => c == rampe(E) || !!sous(E).g[c];
/* tout ce qui est joignable à pied depuis la rampe */
function atteint(E) {
  const G = sous(E),
    vu = new Map([[rampe(E), -1]]),
    q = [rampe(E)];
  for (let h = 0; h < q.length; h++)
    for (const v of VOIS(q[h]))
      if (!vu.has(v) && G.g[v] && M.dansIle(E, v % N, (v / N) | 0)) {
        vu.set(v, q[h]);
        q.push(v);
      }
  return vu;
}
export const noye = (E) => E.ss?.eau > E.t;
/* l'arrivée d'un service : la première case de galerie sous le bâtiment, son monte-charge */
function puits(E, A, b) {
  const t = SERV[b.k].t;
  let m = null,
    d = 1e9;
  for (let j = 0; j < t; j++)
    for (let i = 0; i < t; i++) {
      const c = ix(b.x + i, b.z + j);
      if (A.has(c)) {
        const e = Math.abs((c % N) - pont(E)) + Math.abs(((c / N) | 0) - E.ile.z1);
        if (e < d) {
          d = e;
          m = c;
        }
      }
    }
  return m;
}
export function etatSS(E) {
  const A = atteint(E),
    P = {},
    R = {};
  for (const b of E.bats)
    if (b.k != "arb") {
      const c = puits(E, A, b);
      if (c != null) P[b.id] = c;
    }
  for (const r of sous(E).r) {
    let p = null;
    for (const c of cles(r)) for (const v of VOIS(c)) if (A.has(v)) p ??= v;
    R[r.id] = p;
  }
  return { A, P, R };
}
export const aLocal = (E, k) =>
  !noye(E) && sous(E).r.some((r) => r.k == k && E.t >= r.f && (E.net || net(E)).R[r.id] != null);
export const relies = (E) => Object.keys((E.net || net(E)).P2).length;
export const permisSS = (E) => {
  const n = relies(E);
  return Object.keys(LOC).filter((k) => n >= LOC[k].n || sous(E).r.some((r) => r.k == k));
};
/* ce qui occupe la surface n'empêche pas de creuser : on passe sous un service, et sous le terrain cédé à un partenaire. Seule la terre qui n'est pas à l'hôpital (6, js/lots.js) reste fermée */
const dessous = (E, x, z) => M.caseA(E, x, z) <= 5;
export function peutLocal(E, k, x, z) {
  const D = LOC[k],
    G = sous(E);
  for (let j = 0; j < D.h; j++)
    for (let i = 0; i < D.w; i++) {
      if (!M.dansIle(E, x + i, z + j) || !dessous(E, x + i, z + j)) return 0;
      const c = ix(x + i, z + j);
      if (c == rampe(E) || G.g[c] || localEn(E, c)) return 0;
    }
  return 1;
}
export function poseLocal(E, k, x, z) {
  const D = LOC[k];
  if (!peutLocal(E, k, x, z) || !M.peutPayer(E, D.cout)) return null;
  const G = ss(E),
    r = { id: G.id++, k, x, z, d: E.t, f: E.t + D.j };
  G.r.push(r);
  M.mouv(E, -D.cout, `Niveau -1 : ${D.nom.replace(/^./, (c) => c.toLowerCase())}`);
  E.netV = (E.netV || 0) + 1;
  return r;
}
/* une case où l'on peut creuser */
export const creusable = (E, c) => {
  const x = c % N,
    z = (c / N) | 0;
  return M.dansIle(E, x, z) && dessous(E, x, z) && !localEn(E, c);
};
/* le tracé entre deux cases, depuis n'importe où : tout droit avec un seul coude si possible, sinon le plus court détour */
export function tracee(E, a, b, n = 1) {
  const droit = (c, d, parX) => {
      const L = [c];
      let [x, z] = [c % N, (c / N) | 0];
      const [X, Z] = [d % N, (d / N) | 0],
        pasX = () => {
          while (x != X) L.push(ix((x += Math.sign(X - x)), z));
        },
        pasZ = () => {
          while (z != Z) L.push(ix(x, (z += Math.sign(Z - z))));
        };
      if (parX) {
        pasX();
        pasZ();
      } else {
        pasZ();
        pasX();
      }
      return L;
    },
    ok = (L) => L.every((c) => creusable(E, c)),
    G = sous(E).g,
    /* on suit ses propres galeries, on évite de couper celles de l'autre usage */
    cout = (L) => L.reduce((s, c) => s + (!G[c] ? 1 : G[c] == n || G[c] == 4 ? 0 : 50), 0),
    P = [droit(a, b, 1), droit(a, b, 0)].filter(ok).sort((p, q) => cout(p) - cout(q));
  if (P.length) return P[0];
  if (!creusable(E, a)) return [];
  const av = new Map([[a, -1]]),
    q = [a];
  for (let h = 0; h < q.length; h++) {
    if (q[h] == b) {
      const L = [];
      for (let c = b; c != -1; c = av.get(c)) L.push(c);
      return L.reverse();
    }
    for (const v of VOIS(q[h]))
      if (!av.has(v) && creusable(E, v)) {
        av.set(v, q[h]);
        q.push(v);
      }
  }
  return [];
}
export function prixTrace(E, L, n = 1) {
  const G = sous(E).g;
  return L.reduce(
    (s, c) =>
      s +
      (c == rampe(E) || G[c] == n || (G[c] == 4 && L.length > 1) ? 0 : n == 4 ? PRIXPONT : !G[c] ? PRIXGAL : PRIXTYPE),
    0,
  );
}
export const ponts = (E) => Object.values(sous(E).g).filter((v) => v == 4).length;
export function creuseTrace(E, L, n = 1) {
  const p = prixTrace(E, L, n);
  if (!L.length || !p || E.argent < p || (n == 4 && ponts(E) + L.length > MAXPONT)) return 0;
  const G = ss(E);
  G.gt ??= {};
  for (const c of L)
    /* un tracé qui traverse un passage superposé le garde */
    if (c != rampe(E) && !(G.g[c] == 4 && L.length > 1)) {
      if (!G.g[c]) G.gt[c] = Math.round(E.t);
      G.g[c] = n;
    }
  M.mouv(E, -p, "Galeries du niveau -1");
  E.netV = (E.netV || 0) + 1;
  return p;
}
export const creuse = (E, x, z, n = 1) => (creusable(E, ix(x, z)) ? creuseTrace(E, [ix(x, z)], n) : 0);
/* une galerie rebouchée dans les trois jours est remboursée : on a le droit de se tromper */
export function comble(E, x, z) {
  const c = ix(x, z),
    G = sous(E);
  if (!G.g[c]) return 0;
  if (E.t - (G.gt?.[c] ?? -99) < 3) M.mouv(E, G.g[c] == 4 ? PRIXPONT : PRIXGAL, "Galerie annulée");
  delete G.g[c];
  if (G.gt) delete G.gt[c];
  E.netV = (E.netV || 0) + 1;
  return 1;
}
export function retire(E, id) {
  const i = sous(E).r.findIndex((r) => r.id == id);
  if (i < 0) return 0;
  const r = E.ss.r[i];
  E.ss.r.splice(i, 1);
  E.netV = (E.netV || 0) + 1;
  M.mouv(E, Math.round(LOC[r.k].cout * 0.03) * 10, "Local du niveau -1 repris");
  return 1;
}

/* par quelle entrée arrive chaque flux : entrees.js remplit ces deux règles */
export const acces = { parts: () => [["pont", 1]], case: () => null };
/* comment les chariots se partagent entre les circuits : logistique.js remplit cette règle. [circuit, part, local de départ, gêne] */
export const circuits = { parts: () => null };
export const dehors = (p) => p == "pont" || p == "pont2" || p == "sta" || /^e:/.test(p);
/* ---------- le calcul des trajets. Chaque trajet choisit le chemin le moins encombré, par parts successives */
const POIDS = { pat: 2.6, soi: 0.22, pub: 0.42, logi: 1.7 },
  CAP = 330;
/* Dijkstra sur une petite grille : une file par seaux suffit */
/* une voie réservée attire les siens et repousse les autres */
function chemin(S, but, ok, Q, R, t, pen) {
  const d = new Map(),
    av = new Map(),
    B = [[]];
  for (const s of S) {
    d.set(s, 0);
    B[0].push(s);
  }
  for (let i = 0; i < B.length; i++) {
    for (const c of B[i] || []) {
      if (d.get(c) != i) continue;
      if (but.has(c)) {
        const L = [c];
        let k = c;
        while (av.has(k)) {
          k = av.get(k);
          L.push(k);
        }
        return L.reverse();
      }
      for (const v of VOIS(c))
        if (ok(v)) {
          const w =
            i +
            10 +
            Math.round(lim((Q[v] || 0) / CAP, 0, 2.5) * 9) +
            (R && R[v] ? (R[v] == t ? -3 : 60) : 0) +
            (pen ? pen(v) : 0);
          if (w < (d.get(v) ?? 1e9)) {
            d.set(v, w);
            av.set(v, c);
            (B[w] ??= []).push(v);
          }
        }
    }
    B[i] = null;
  }
  return null;
}
const portes = (E, b) => {
  const t = SERV[b.k].t,
    L = [];
  for (let i = 0; i < t; i++)
    for (const [x, z] of [
      [b.x + i, b.z - 1],
      [b.x + i, b.z + t],
      [b.x - 1, b.z + i],
      [b.x + t, b.z + i],
    ])
      if (M.caseA(E, x, z) === 1) L.push(ix(x, z));
  return L;
};
export const cleNet = (E) =>
  [
    Math.floor(E.t / 7),
    E.netV || 0,
    E.ile.z1,
    E.ile.x0,
    E.ile.x1,
    E.ile.z0,
    E.bats.length,
    E.bats.reduce((s, b) => s + (b.ok ? 1 : 0) + b.niv * 0.01, 0).toFixed(2),
    noye(E) ? 1 : 0,
  ].join();
export function net(E) {
  const k = cleNet(E);
  if (E.net && E.net.k == k && E.net.carte === E.carte && E.carte) return E.net;
  if (!E.carte) M.porte(E, E.bats[0]);
  const F = regl(E),
    z0 = rampe(E),
    { A, P, R } = etatSS(E),
    eau = noye(E),
    G = sous(E),
    pret = (k) => !eau && G.r.find((r) => r.k == k && E.t >= r.f && R[r.id] != null),
    quai = pret("quai"),
    vet = pret("vet"),
    P2 = eau ? {} : P;
  const O = E.bats.filter((b) => b.ok && b.k != "arb" && !b.som && M.relie(E, b)),
    log = O.find((b) => b.k == "log"),
    rh = O.find((b) => b.k == "rh"),
    D = [],
    met = (t, a, b, v, niv = 0, x, r = t) => {
      if (v > 0.05 && F.vus.includes(t)) D.push({ t, a, b, v, niv, x, r });
    };
  const PA = M.routeAmb(E),
    PL = PA?.b2 && E.acc.p2.u == "deux" ? "pont2" : "pont";
  const vient = (t, b, v) => {
    for (const [p, q] of acces.parts(E, t, b)) met(t, p, b.id, v * q);
  };
  const vol = VISITES[F.vis][1],
    liv = LIVR[F.liv][1],
    arm = ARM[F.arm][1];
  const CQ = circuits.parts(E) || [["", 1, null, liv]];
  let S = 0;
  for (const b of O) {
    const s = b.s + b.m + (b.is || 0),
      occ = b.occ + (b.ass || 0),
      so = SERV[b.k].g == "soin",
      li = !!SERV[b.k].lits;
    S += s;
    if (vet) met("soi", "rampe", b.id, s * 0.55, P2[b.id] != null ? 1 : 0);
    else vient("soi", b, s * 0.55);
    if ((log && log != b) || !log)
      met("soi", log ? log.id : "pont", b.id, s * 0.34 * arm * (li ? 1 : 0.4), vet && P2[b.id] != null ? 1 : 0, 1);
    if (rh && rh != b && s > 6) met("soi", b.id, rh.id, s * 0.2);
    if (so && b.k != "urg") vient("pub", b, (b.k == "hdj" || b.k == "dia" ? 0.35 : 0.95) * occ * vol);
    if (b.k == "urg") vient("pub", b, occ * 0.7);
    const g = li && so ? 3 + occ * 0.4 : b.k == "bloc" ? 9 : li ? 3 : 1.5,
      u = quai && P2[b.id] != null;
    /* les circuits qui partent du même endroit font un seul trajet sur la carte */
    const V = new Map();
    for (const [q, part, loc, ge] of CQ) {
      const r = u && loc && pret(loc),
        a = r ? "l" + r.id : u ? "q" : log && log != b ? log.id : PL,
        sa = q == "dec" ? 1 : 0;
      const o = V.get(a + "|" + sa) || { a, sa, v: 0, g: 0, qs: [] };
      o.v += g * part;
      o.g += g * part * ge;
      if (q) o.qs.push([q, g * part]);
      V.set(a + "|" + sa, o);
    }
    for (const o of V.values()) {
      const a = o.a;
      met("logi", a, b.id, o.v, u ? 1 : 0);
      const d = D.at(-1);
      if (d?.t == "logi" && d.b == b.id && d.a == a) {
        d.g = o.g / o.v;
        d.qs = o.qs;
        d.sa = o.sa;
      }
    }
  }
  if (log) {
    const d = D.filter((z) => z.t == "logi" && z.a == log.id).reduce((s, z) => s + z.v, 0);
    met("logi", quai && P2[log.id] != null ? "q" : PL, log.id, 2 + d * 0.35, quai && P2[log.id] != null ? 1 : 0);
  }
  for (const f in E.flux || {}) {
    const [a, b] = f.split(">"),
      v = E.flux[f] * 0.035;
    if (v < 0.02) continue;
    const x = /^\d+$/;
    if (x.test(a) && x.test(b)) {
      if (O.some((z) => z.id == a) && O.some((z) => z.id == b))
        met("pat", +a, +b, v, G.pat && P2[a] != null && P2[b] != null ? 1 : 0);
    } else if (x.test(b) && a != "vh" && O.some((z) => z.id == b))
      met(
        "pat",
        a == "va" && PA?.b2
          ? "pont2"
          : a == "va"
            ? "pont"
            : acces.parts(
                E,
                "pat",
                O.find((z) => z.id == b),
              )[0][0],
        +b,
        v,
        0,
        0,
        a == "va" ? "amb" : "pat",
      );
    else if (x.test(a) && O.some((z) => z.id == a))
      met(
        "pat",
        +a,
        acces.parts(
          E,
          "pat",
          O.find((z) => z.id == a),
          1,
        )[0][0],
        v,
      );
  }
  const Q = new Float32Array(N * N),
    Qs = new Float32Array(N * N),
    L = {},
    Ls = {};
  for (const t of K) {
    L[t] = new Float32Array(N * N);
    Ls[t] = new Float32Array(N * N);
  }
  /* un local ou un service peut toucher deux galeries : chacun prend la sienne */
  const bords = (r) => cles(r).flatMap((c) => VOIS(c).filter((v) => A.has(v))),
    sousB = (id) => {
      const b = E.bats.find((z) => z.id == id),
        t = SERV[b.k].t,
        L = [];
      for (let j = 0; j < t; j++)
        for (let i = 0; i < t; i++) if (A.has(ix(b.x + i, b.z + j))) L.push(ix(b.x + i, b.z + j));
      return L;
    },
    /* passer par la galerie des autres reste possible, et coûte un long détour */
    gene = (d) => (c) => (G.g[c] > 1 && G.g[c] < 4 && (G.g[c] == 3) != !!d.sa ? 140 : 0);
  const dessus = (c) => E.g[c] === 1 && M.dansIle(E, c % N, (c / N) | 0),
    dessous = (c) => A.has(c),
    bout = (p, n) =>
      n
        ? p == "rampe"
          ? [z0]
          : p == "q"
            ? bords(quai)
            : p[0] == "l"
              ? bords(G.r.find((r) => r.id == +p.slice(1)))
              : sousB(p)
        : p == "pont"
          ? [z0]
          : p == "pont2"
            ? [PA.L[0]]
            : dehors(p)
              ? [acces.case(E, p)]
              : portes(E, O.find((b) => b.id == p) || { x: -9, z: -9, k: "arb" }),
    RT = [];
  D.sort((a, b) => b.v - a.v);
  for (const d of D) {
    const parts = !d.niv && d.v > 8 ? 2 : 1;
    for (let i = 0; i < parts; i++) {
      const c = chemin(
        bout(d.a, d.niv),
        new Set(bout(d.b, d.niv)),
        d.niv ? dessous : dessus,
        d.niv ? Qs : Q,
        d.niv ? null : E.vr,
        d.r,
        d.niv ? gene(d) : null,
      );
      if (!c) continue;
      const v = d.v / parts,
        q = d.niv ? Qs : Q,
        l = d.niv ? Ls : L,
        ar = d.t == "pat" ? 1 : 2,
        w = v * ar * POIDS[d.t] * (d.t == "logi" && !d.niv ? (d.g ?? 1) : 1);
      for (const x of c) {
        q[x] += w;
        l[d.t][x] += v * ar;
      }
      RT.push({
        t: d.t,
        a: d.a,
        b: d.b,
        niv: d.niv,
        v,
        c,
        sa: d.sa || 0,
        g: d.g,
        qs: d.qs?.map(([q, w]) => [q, w / parts]),
      });
    }
  }
  /* le pont et son parvis sont larges : l'encombrement se compte après */
  Q[z0] *= 0.45;
  const fr = new Float32Array(N * N);
  let nc = 0;
  for (let c = 0; c < N * N; c++)
    if (Q[c] > CAP) {
      fr[c] = 1 + lim((Q[c] / CAP - 1) * 0.28, 0, 0.5);
      nc++;
    }
  const som = (t) => {
      let v = 0,
        l = 0,
        g = 0,
        b = 0;
      for (const r of RT)
        if (r.t == t) {
          v += r.v;
          if (r.niv) b += r.v;
          l += r.v * r.c.length;
          let p = 0;
          for (const x of r.c) if (fr[x]) p++;
          g += (r.v * p) / r.c.length;
        }
      return {
        v: v * (t == "pat" ? 1 : 2),
        l: v ? (l / v) * CELL : 0,
        g: v ? g / v : 0,
        bas: v ? b / v : 0,
        tot: l * 2 * CELL,
      };
    },
    st = Object.fromEntries(K.map((t) => [t, som(t)]));
  /* la part des chariots qui passent là où passent aussi des malades */
  {
    let v = 0,
      x = 0;
    for (const r of RT)
      if (r.t == "logi") {
        v += r.v;
        if (!r.niv) x += ((r.g ?? 1) * r.v * r.c.filter((c) => L.pat[c] > 1).length) / r.c.length;
      }
    st.x = v ? x / v : 0;
  }
  /* la part du propre qui passe là où passe aussi le sale, et les cases où ils se croisent */
  const X0 = new Float32Array(N * N),
    X1 = new Float32Array(N * N),
    cr = new Set();
  for (const r of RT) if (r.sa) for (const c of r.c) (r.niv ? X1 : X0)[c] += r.v;
  {
    let v = 0,
      x = 0;
    for (const r of RT)
      if (r.t == "logi" && r.qs && !r.sa) {
        const k = r.c.filter((c) => (r.niv ? X1[c] && G.g[c] != 4 : X0[c]));
        v += r.v;
        x += (r.v * k.length) / r.c.length;
        if (r.niv) for (const c of k) cr.add(c);
      }
    st.cr = v ? x / v : 0;
  }
  /* qui provoque le croisement : le service dont le propre ou le sale emprunte la galerie de l'autre */
  const fautes = {};
  if (Object.values(G.g).some((v) => v > 1))
    for (const r of RT)
      if (r.t == "logi" && r.niv && r.qs && r.c.some((c) => G.g[c] == (r.sa ? 2 : 3)))
        (fautes[r.b] ??= [0, 0])[r.sa] = 1;
  st.pas = S ? 3400 + (st.soi.tot / S) * 7 : 0;
  st.vet = vet
    ? O.reduce((s, b) => s + (P2[b.id] != null ? b.s : 0), 0) /
      Math.max(
        1,
        O.reduce((s, b) => s + b.s, 0),
      )
    : 0;
  return (E.net = { k, carte: E.carte, Q, Qs, L, Ls, fr, RT, cr, fautes, st, nc, A, P, P2, R });
}

/* un patient couché passe par le bas quand les deux services sont reliés et que vous l'avez décidé */
M.lien.chemin = (E, a, b) => {
  if (!E.ss?.pat || noye(E)) return null;
  const n = net(E);
  if (n.P2[a] == null || n.P2[b] == null) return null;
  return chemin(
    [n.P2[a]],
    new Set([n.P2[b]]),
    (c) => n.A.has(c),
    n.Qs,
    null,
    null,
    (c) => (E.ss.g[c] == 3 ? 140 : 0),
  );
};
M.lien.frein = (E, c) => E.net?.fr[c] || 0;

/* ---------- les conséquences, lues chaque jour. Au départ d'un type, le point neutre est un hôpital moyen */
export function modifs(E) {
  const m = [],
    p = (k, v) => m.push({ cle: k, v });
  if (!E.fx) return m;
  const n = net(E),
    s = n.st,
    F = E.fx;
  if (vu(E, "soi")) p("fat", lim((s.pas - 4900) / 700, -2, 4) - 3 * s.vet);
  if (vu(E, "pub")) {
    p("usa", VISITES[F.vis][2] - lim((s.pub.g - 0.25) * 5, -1, 3));
    p("soi", VISITES[F.vis][3]);
  }
  if (vu(E, "logi")) {
    p("los", 1 + lim((s.logi.g - 0.4) * 0.03, -0.012, 0.018));
    p("ei", 1 - 0.18 * (1 - lim(s.x, 0, 1)));
  }
  const c = LIVR[F.liv][2] + ARM[F.arm][2];
  if (c) p("dot", -c);
  if (E.ss) {
    const a = (k) => aLocal(E, k);
    let d = 0;
    for (const r of E.ss.r) d -= LOC[r.k].ch;
    d -= Object.keys(E.ss.g).length * 1.2;
    if (a("lin")) d += 110;
    if (a("rob")) d += 170;
    p("dot", d);
    if (a("vet")) p("ei", 0.95);
    if (a("dec")) p("ei", 0.97);
    if (a("cui")) p("usa", 3);
    if (a("mort")) {
      p("usa", 1.5);
      p("soi", 1.5);
    }
    const B = (k) => E.bats.some((b) => b.k == k && n.P2[b.id] != null);
    if (a("ste") && B("bloc")) p("dbloc", 0.93);
    if (a("pne") && B("lab") && B("urg")) p("dlab", 0.75);
  }
  return m;
}
export function jour(E) {
  const F = regl(E),
    n = ouvertsN(E);
  if (!(E.t < F.pro))
    for (const t of K)
      if (!F.vus.includes(t) && (n >= TYPES[t].n || (t == "logi" && E.bats.some((b) => b.k == "log" && b.ok)))) {
        F.vus.push(t);
        F.pro = E.t + 21;
        E.ev.push(["flux", t, NOUV[t]]);
        apprends(E, "f_" + t);
        break;
      }
  net(E);
  if (E.ss) {
    for (const r of E.ss.r)
      if (!r.o && E.t >= r.f) {
        r.o = 1;
        E.netV = (E.netV || 0) + 1;
        E.ev.push([
          "dit",
          `Niveau -1. ${LOC[r.k].nom} : ${E.net.R[r.id] != null ? "en service" : "terminé, mais aucune galerie n'y mène depuis la rampe"}.`,
        ]);
        if (r.k == "vet") apprends(E, "tenues");
        if (r.k == "rob") apprends(E, "tortues");
      }
    /* la tempête : l'eau entre par la rampe */
    if (E.pontF > E.t && E.ss.vag != E.pontF) {
      E.ss.vag = E.pontF;
      const g = Object.keys(E.ss.g).length;
      if (g > 2)
        if (aLocal(E, "pom"))
          E.ev.push(["dit", "L'eau descend la rampe. Les pompes la renvoient à la mer : le niveau -1 reste ouvert."]);
        else {
          const c = 60 + g * 3 + E.ss.r.length * 35;
          E.ss.eau = E.t + 16;
          M.tourne(() => M.mouv(E, -c, "Niveau -1 inondé : remise en état"));
          E.an.ch += c;
          E.an.exM = (E.an.exM || 0) + c;
          E.netV = (E.netV || 0) + 1;
          conf(E, "soi", -3);
          E.ev.push([
            "dit",
            `Le niveau -1 est sous vingt centimètres d'eau. Seize jours de fermeture, ${c} 000 € de remise en état. Les chariots remontent.`,
          ]);
          apprends(E, "inonde");
        }
    }
  }
}
export const manqueSS = (E, b) => !!E.ss && ouvertSS(E) && (E.net || net(E)).P[b.id] == null;

export const SAVOIR = {
  f_soi: [
    "Mesurer les pas",
    "Une étude menée dans 36 hôpitaux américains, avec plus de 760 infirmières et infirmiers, trouve une médiane de 4,8 km pour dix heures de jour, et de 1,6 à 8 km selon les personnes. L'effet sur la fatigue est un réglage du jeu.",
    "Hendrich et al., The Permanente Journal, 2008",
  ],
  f_pub: [
    "Le public dans l'hôpital",
    "Les visites comptent pour les malades. Elles amènent aussi du monde dans des couloirs faits pour les brancards. Les visiteurs ne doivent ni troubler le repos des malades, ni gêner les services. Les volumes du jeu sont des réglages.",
    "Code de la santé publique, R. 1112-47",
  ],
  f_logi: [
    "La chaîne logistique",
    "Repas, linge, médicaments et déchets suivent chacun un circuit. Séparer le propre du sale est la première règle : la marche en avant.",
    "UE 11.02 et principes d'hygiène hospitalière",
  ],
  tenues: [
    "Le distributeur de tenues",
    "L'agent badge, prend une tenue à sa taille, rend la précédente. Chaque pièce porte une puce. L'hôpital suit son stock et cesse d'acheter pour compenser les pertes. L'effet chiffré est un réglage du jeu.",
    "Pratique des blanchisseries hospitalières, à vérifier dans votre établissement",
  ],
  tortues: [
    "Les robots de transport",
    "Des véhicules à guidage automatique tirent les chariots dans certains hôpitaux. Ils demandent des couloirs dégagés et des monte-charges à eux. L'économie chiffrée est un réglage du jeu.",
    "Étude de cas sur l'automatisation logistique, HAL, hal-02023323",
  ],
  inonde: [
    "Un sous-sol au bord de l'eau",
    "Les réseaux, la cuisine et le groupe électrogène sont souvent en bas. Le risque d'inondation se traite avant la crue : pompes, seuils, équipements surélevés.",
    "UE 14.01, continuité d'activité",
  ],
};

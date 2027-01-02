/* L'afflux de blessés : les ambulances passent le pont, les familles aussi. La foule avance la première, case par case, vers les urgences ; une ambulance a besoin d'une route libre et d'une place au bout.
   Une barrière dévie la foule, et arrête aussi les ambulances. Aucun hasard pendant le tour : l'aperçu est exact. Règles écrites et mesurées dans le fil du comparatif, adaptées à l'île réelle. Nombres : réglages du jeu. Aucun dessin ici. */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import {
  melange,
  voisins,
  xz,
  bati,
  rang,
  services,
  grille,
  entree,
  abords,
  nomB,
  liste,
  plur,
  note,
  offre,
  sacrifie,
  ose,
  danger,
} from "./cases.js";
export { xz, rang };
export const NT = 5;
const DUREE = 2,
  TENTE = 1e9,
  PONT = 2e9;
const NIV = [
    { a: [4, 5, 6, 6, 5], f: [4, 5, 6, 6, 5], s: 4, x: 9 },
    { a: [5, 7, 8, 8, 6], f: [5, 7, 8, 8, 7], s: 3, x: 9 },
    { a: [6, 8, 9, 9, 7], f: [5, 7, 9, 9, 8], s: 3, x: 2 },
  ],
  TX = {
    car: "du car",
    tribune: "de la tribune",
    ferry: "du ferry",
    rail: "de la ligne",
    chlore: "de la piscine",
  };
const actif = (E, k) => E.bats.find((b) => b.k == k && b.ok && !b.som && M.actif(E, b));
/* vider un service libère des places, et aggrave ceux que l'on déplace : presque tous en médecine, moins chez les opérés */
function vidables(E, G, tous, non) {
  return E.bats
    .filter((b) => tous[b.id] > 6 && !non.includes(b.id) && SERV[b.k].unite == "lits" && abords(G, b.id).length)
    .map((b) => {
      const n = Math.max(6, Math.min(12, Math.round(tous[b.id] / 4)));
      return [b.id, n, Math.ceil(n * (["cho", "chi", "amb"].includes(b.k) ? 0.6 : 0.85))];
    })
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2);
}
export function cree(E, de, D, guide, k = "car", it = 0) {
  const G = grille(E),
    e = entree(E, G),
    u = actif(E, "urg"),
    bl = actif(E, "bloc"),
    /* un bâtiment d'accueil pour les familles ou les blessés légers : hors des soins, le plus près possible du pont */
    se = E.bats
      .filter((b) => b.ok && !b.som && SERV[b.k].g == "appui" && b.k != "arb" && abords(G, b.id).length)
      .map((b) => [
        b,
        Math.min(...abords(G, b.id).map((i) => Math.abs((i % G.w) - (e % G.w)) + G.h - 1 - ((i / G.w) | 0))),
      ])
      .sort((a, b) => a[1] - b[1])[0]?.[0];
  if (!u || !abords(G, u.id).length) return { pm: {} };
  /* les familles arrivent à pied, à côté des ambulances ; le quai, sur un autre bord */
  const V = voisins(G),
    bas = G.bt.map((b, i) => i).filter((i) => !G.bt[i] && ((i / G.w) | 0) == G.h - 1),
    pi =
      bas.filter((i) => i != e && Math.abs(i - e) > 1).sort((a, b) => Math.abs(a - e) - Math.abs(b - e))[0] ??
      V[e].find((i) => !G.bt[i]),
    bord = G.bt
      .map((b, i) => i)
      .filter((i) => !G.bt[i] && (i % G.w == 0 || i % G.w == G.w - 1) && ((i / G.w) | 0) > G.h * 0.3);
  const r0 = de("blesses"),
    r = melange(Math.floor(r0 * 1e6)),
    /* chaque vague arrive plus ou moins forte que prévu */
    va = [0, 1, 2, 3, 4].map(() => (guide ? 1 : 0.78 + r() * 0.44)),
    vf = va.map(() => (guide ? 1 : 0.78 + r() * 0.44)),
    tous = services(E);
  let j,
    f = Math.min(1.25, Math.max(0.8, D));
  /* si aucune issue presque sans perte n'est trouvée, le flux diminue */
  for (let v = 0; v < 8; v++, f *= 0.88) {
    const N = NIV[it];
    j = {
      k,
      ...G,
      pm: { [u.id]: tous[u.id] || 1, ...(bl ? { [bl.id]: tous[bl.id] || 1 } : {}) },
      u: u.id,
      bl: bl?.id || 0,
      se: se?.id || 0,
      /* en vigilance rouge : les deux services que l'on peut vider, [service, places, malades aggravés] */
      vd: it > 1 ? vidables(E, G, tous, [u.id, bl?.id]) : [],
      en: e,
      pi,
      qu: N.x < 9 && bord.length ? bord[(r0 * bord.length) | 0] : -1,
      qx: N.x,
      it,
      ar: (guide ? [4, 4, 5, 5, 5] : N.a).map((n, i) => Math.max(2, Math.round(n * f * va[i]))),
      fa2: (guide ? [6, 6, 6, 6, 5] : N.f).map((n, i) => Math.max(2, Math.round(n * f * vf[i]))),
      cu: 6 + Math.min(4, u.niv || 1),
      fo: [],
      bar: [],
      nf: [],
      ten: [],
      lits: [],
      att: 0,
      soi: 0,
      us: {},
      st: guide ? 2 : N.s,
      eq: 1,
      fa: 0,
      pr: 0,
      gd: guide ? 1 : 0,
      t: 0,
      per: 0,
    };
    j.to = j.ar.reduce((a, b) => a + b, 0);
    j.rien = bilan(j, NT) / j.to;
    let w = j;
    while (w.t < NT) {
      w = copie(w);
      robot(E, w, 2);
      w = avance(w).j;
    }
    j.mi = w.per / j.to;
    if (j.mi <= 0.25) break;
  }
  return j;
}
export const copie = (j) => ({
  ...j,
  fo: [...j.fo],
  bar: [...j.bar],
  nf: [...j.nf],
  ten: [...j.ten],
  lits: j.lits.map((l) => [...l]),
  us: { ...j.us },
});
const mur = (j, i) => !!j.bt[i] || j.ten.includes(i) || j.bar.includes(i);
const fait = (j, k) => k in j.us;
/* les lieux qui reçoivent des blessés : [lieu, nom ou rien, places]. Chaque blessé occupe sa place deux tours */
export const lieuxB = (j) => [
  [j.u, "", j.cu + (fait(j, "sorties") ? 4 : 0)],
  ...(fait(j, "soins") ? [[j.se, "", 6]] : []),
  ...(j.bl && fait(j, "bloc") && j.t > j.us.bloc ? [[j.bl, "", 5]] : []),
  ...(j.ten.length ? [[TENTE, "Tente", 4]] : []),
  ...(j.xt ? [[j.xt.b, "", j.vd.find((v) => v[0] == j.xt.b)[1]]] : []),
];
const pris = (j, k) => j.lits.reduce((s, l) => s + (l[0] == k && l[1] > j.t ? l[2] : 0), 0);
export const arrive = (j) => Math.max(0, (j.ar[j.t] ?? 0) + (j.vg || 0) - (j.us.samu === j.t ? 4 : 0));
const familles = (j) => Math.ceil((j.fa2[j.t] ?? 0) * (j.us.filtre === j.t ? 0.4 : 1));
const bordsDe = (j, id) => {
  if (id != TENTE) return abords(j, id);
  const V = voisins(j);
  return [...new Set(j.ten.flatMap((i) => V[i]))].filter((i) => !j.ten.includes(i) && !j.bt[i]);
};
/* la foule : elle prend toujours la case la plus proche de son but, au contact de ceux qui sont déjà là */
export function pousse(j) {
  const V = voisins(j),
    f = new Set(j.fo),
    w = { ...j, bar: [...j.bar] },
    neuves = [],
    rompt = [],
    acc = fait(j, "familles") ? j.se : 0,
    S = [j.pi, ...(j.t >= j.qx && j.qu >= 0 ? [j.qu] : [])],
    but = bordsDe(j, acc || j.u);
  let ent = 0,
    v = familles(j);
  const champ = () => {
    const d = new Map(),
      F = but.filter((i) => !mur(w, i));
    for (const i of F) d.set(i, 0);
    for (let q = 0; q < F.length; q++)
      for (const k of V[F[q]])
        if (!d.has(k) && !mur(w, k)) {
          d.set(k, d.get(F[q]) + 1);
          F.push(k);
        }
    return d;
  };
  if (acc)
    for (const i of but)
      if (f.has(i) && ent < 6) {
        f.delete(i);
        ent++;
      }
  let d = champ();
  while (v > 0) {
    let m = -1,
      a = 1e9;
    const voit = (i) => {
      if (f.has(i) || mur(w, i)) return;
      const h = (d.get(i) ?? 500) + (i == j.en ? 30 : 0);
      if (h < a) {
        a = h;
        m = i;
      }
    };
    S.forEach(voit);
    for (const i of f) V[i].forEach(voit);
    if (m < 0) {
      const z = w.bar.find((i) => S.includes(i) || V[i].some((k) => f.has(k)));
      if (z == null) break;
      w.bar = w.bar.filter((i) => i != z);
      rompt.push(z);
      d = champ();
      continue;
    }
    v--;
    if (acc && ent < 6 && d.get(m) == 0) {
      ent++;
      continue;
    }
    f.add(m);
    neuves.push(m);
  }
  return { fo: [...f], bar: w.bar, neuves, rompt, ent };
}
/* le plus court chemin libre, de l'entrée du pont à un lieu */
export function route(j, id, fo) {
  const V = voisins(j),
    F = new Set(fo),
    ok = (i) => !mur(j, i) && !F.has(i),
    but = new Set(bordsDe(j, id));
  if (!ok(j.en)) return null;
  const de = new Map([[j.en, -1]]),
    q = [j.en];
  for (let n = 0; n < q.length; n++) {
    if (but.has(q[n])) {
      const L = [];
      for (let i = q[n]; i >= 0; i = de.get(i)) L.push(i);
      return L.reverse();
    }
    for (const k of V[q[n]])
      if (!de.has(k) && ok(k)) {
        de.set(k, q[n]);
        q.push(k);
      }
  }
  return null;
}
/* ce que fera le tour : la foule, puis les ambulances, celles qui attendaient d'abord */
export function prevoit(j) {
  const p = pousse(j),
    w = { ...j, bar: p.bar },
    vers = [],
    la = j.att + arrive(j);
  let n = la;
  const R = lieuxB(j).map(([id, , cap]) => ({ id, lib: Math.max(0, cap - pris(j, id)), r: route(w, id, p.fo) }));
  for (const l of R.filter((l) => l.r).sort((a, b) => a.r.length - b.r.length)) {
    const q = Math.min(n, l.lib);
    if (q) {
      vers.push({ id: l.id, n: q, r: l.r });
      n -= q;
    }
  }
  const ag = Math.max(0, j.att - (la - n));
  return { ...p, R, vers, pris: la - n, reste: n - ag, ag, la };
}
export function avance(j) {
  const p = prevoit(j),
    k = copie(j);
  k.fo = p.fo;
  k.bar = p.bar;
  for (const v of p.vers) k.lits.push([v.id, j.t + DUREE, v.n]);
  k.lits = k.lits.filter((l) => l[1] > j.t);
  k.soi += p.pris;
  k.per += p.ag;
  k.att = p.reste;
  k.st += NIV[k.it].s - k.nf.length;
  k.nf = [];
  k.fa = 0;
  k.vg = 0;
  k.t++;
  if (k.pr == 1) {
    k.pr = 2;
    k.eq++;
  }
  if (k.t >= NT) {
    k.per += k.att;
    k.att = 0;
  }
  return { j: k, r: p, T: [] };
}
export function bilan(j, n) {
  let k = j;
  for (let i = 0; i < n && k.t < NT; i++) k = avance(k).j;
  return k.per;
}
export const barres = (j) => Math.max(0, j.st - j.nf.length);
export const equipes = (j) => Math.max(0, j.eq - j.fa);
export function pose(j, i) {
  if (j.nf.includes(i)) {
    j.nf = j.nf.filter((k) => k != i);
    j.bar = j.bar.filter((k) => k != i);
    return 1;
  }
  if (barres(j) < 1 || i < 0 || j.fo.includes(i) || mur(j, i) || i == j.en) return 0;
  j.bar.push(i);
  j.nf.push(i);
  return 1;
}
const carre = (j, p) => [p, p + 1, p + j.w, p + j.w + 1],
  libre = (j, p) =>
    p >= 0 &&
    p % j.w < j.w - 1 &&
    ((p / j.w) | 0) < j.h - 1 &&
    !carre(j, p).some((i) => mur(j, i) || j.fo.includes(i) || [j.en, j.pi, j.qu].includes(i));
export const ancre = (j, i) =>
  [i, i % j.w ? i - 1 : -1, i - j.w, i % j.w ? i - j.w - 1 : -1].find((p) => libre(j, p)) ?? -1;
export function manque(E, j, k, id) {
  if (k == "blanc") return j.pr ? "Déclenché" : "";
  if (equipes(j) < 1) return j.eq > 1 ? "Équipes déjà prises" : "Équipe déjà prise";
  if (k == "extreme") return j.vd.some((v) => v[0] == id) ? "" : "Ce service ne se vide pas";
  if (fait(j, k)) return "Déjà fait";
  if (["familles", "soins"].includes(k)) {
    if (!j.se) return "Il faut un bâtiment d'accueil : self, école ou hôtel";
    if (fait(j, k == "soins" ? "familles" : "soins")) return "Ce bâtiment sert déjà à autre chose";
  }
  if (k == "bloc" && !j.bl) return "Un bloc à construire";
  return "";
}
export function decide(E, j, k, p) {
  if (manque(E, j, k, p)) return 0;
  if (k == "blanc") {
    j.pr = 1;
    return 1;
  }
  if (k == "tente") {
    if (!libre(j, p)) return 0;
    j.ten = carre(j, p);
  }
  if (k == "extreme") sacrifie(j, p, j.vd.find((v) => v[0] == p)[2]);
  else j.us[k] = j.t;
  j.fa++;
  return 1;
}
const prix = (j, n) => {
  let k = j,
    s = 0;
  for (let i = 0; i < n && k.t < NT; i++) {
    k = avance(k).j;
    s += k.att * (1 - i * 0.2);
  }
  return s + (k.per - j.per) * 4;
};
export function robot(E, j, n) {
  if (n < 1) return;
  const H = n > 1 ? 3 : 1;
  if (n > 1 && !j.t && E.argent > 200) decide(E, j, "blanc");
  const barre = (b) => {
    while (barres(b)) {
      const V = voisins(b),
        L = new Set(pousse(b).neuves.flatMap((i) => (n > 1 ? [i, ...V[i]] : [i])));
      let m = [prix(b, H) - 0.05, -1];
      for (const i of L) {
        const w = copie(b);
        if (w.nf.includes(i) || !pose(w, i)) continue;
        const v = prix(w, H);
        if (v < m[0]) m = [v, i];
      }
      if (m[1] < 0) break;
      pose(b, m[1]);
    }
  };
  if (n > 1)
    ose(
      E,
      j,
      j.vd.map((v) => v[0]),
      { copie, decide },
      (w) => prix(w, 4),
      4,
    );
  for (let u = equipes(j); u > 0; u--) {
    let m = [prix(j, H) - 0.2, null];
    const T = [];
    if (n > 1) for (let i = 0; i < j.bt.length; i += 5) if (libre(j, i)) T.push(["tente", i]);
    for (const [k, p] of [["familles"], ["soins"], ["bloc"], ["sorties"], ["samu"], ["filtre"], ...T]) {
      const w = copie(j);
      if (!decide(E, w, k, p)) continue;
      const v = prix(w, H);
      if (v < m[0]) m = [v, k, p];
    }
    if (!m[1]) break;
    decide(E, j, m[1], m[2]);
  }
  barre(j);
}
export function tour(E, c, x) {
  const j = c.cr,
    { j: k, r } = avance(j),
    L = [];
  if (j.us.bloc === j.t) E.stopProg = Math.max(E.stopProg || 0, E.t + 4);
  if (r.pris) x.paye(r.pris * 2);
  const p = k.per - j.per;
  if (p) {
    c.hr += Math.ceil(p / 2);
    x.soi(-Math.min(3, p));
    L.push(
      !route({ ...j, bar: r.bar }, j.u, r.fo)
        ? `La foule coupe la route : l'état de ${plur(p, "blessé")} s'aggrave.`
        : `Plus de place : l'état de ${plur(p, "blessé")} s'aggrave.`,
    );
  }
  const b = E.bats.find((b) => b.id == j.u);
  if (b) b.fat = Math.min(96, (b.fat || 0) + 4);
  c.cr = k;
  return { r, T: p ? [j.u] : [], L, mou: p, d: 2.6, v: r.pris ? `${plur(r.pris, "blessé")} pris en charge.` : "" };
}
export const total = (j) => j.to;
export const noteF = (j) => note(j.per / j.to);
export const etats = (j, S) => {
  const p = prevoit(j);
  for (const s of S) {
    s.off = 0;
    s.v = s.b == j.u && (p.ag || p.reste) ? 60 : 10;
  }
};
export const phrase = (j) =>
  `${j.to - j.per} blessés ${TX[j.k] || ""} sur ${j.to} ont été pris en charge à temps. Sans rien faire, il y en aurait eu ${Math.round(j.to * (1 - j.rien))}.`;
export const conseil = (j) =>
  j.per
    ? "Deux choses manquent tour à tour : la route, puis les places. Ouvrir un lieu aux familles libère la première, reporter des opérations un tour plus tôt ouvre les secondes."
    : "Les familles avaient un lieu, les ambulances avaient une route, et les places étaient prêtes un tour avant.";
export const VU = {
  cadre: (j) => bati(j),
  but: "Chaque blessé doit trouver une place",
  joue: "Les ambulances passent le pont",
  fin: "Dernier tour",
  rien: "Aucun blessé n'attend.",
  mal: (j) => (j.per > 1 ? "blessés en danger" : "blessé en danger"),
  zone: ["tente"],
  libres: ["tente", "samu", "filtre"],
  act: {
    familles: {
      t: "Y accueillir les familles",
      s: "1 équipe",
      dit: () => "Les familles marchent vers ce bâtiment au lieu des urgences. Six groupes y entrent à chaque tour.",
    },
    extreme: {
      t: "Vider ce service",
      s: "1 équipe, sans retour",
      dit: (E, j, w) =>
        `${j.vd.find((v) => v[0] == w.xt.b)[1]} places pour les blessés, dès ce tour. ${danger(w.xt.n)}`,
    },
    soins: {
      t: "Y soigner des blessés",
      s: "1 équipe, 6 places",
      dit: () => "Six places pour les blessés légers, dès ce tour. Les familles iront ailleurs.",
    },
    bloc: {
      t: "Reporter les opérations",
      s: "1 équipe",
      dit: () => "Cinq places au bloc à partir du prochain tour. Les opérations prévues attendront quatre jours.",
    },
    sorties: {
      t: "Demander des sorties",
      s: "1 équipe",
      dit: () => "Les médecins libèrent quatre places aux urgences jusqu'à la fin.",
    },
    tente: {
      t: "Monter une tente",
      s: "1 équipe, 4 places",
      ou: "Touchez l'herbe : la tente occupe un carré de quatre cases.",
      non: "Il faut quatre cases libres, hors du passage du pont.",
      dit: (E, j, w) =>
        prevoit(w).R.find((r) => r.id == TENTE)?.r
          ? "Quatre places, et les ambulances y accèdent."
          : "Quatre places, mais aucune ambulance n'atteint cet endroit.",
    },
    samu: {
      t: "Détourner quatre blessés",
      s: "1 équipe, le SAMU",
      dit: () => "Le SAMU envoie quatre blessés de ce tour vers un autre hôpital. Une seule fois.",
    },
    filtre: {
      t: "Filtrer le pont",
      s: "1 équipe",
      dit: (E, j, w) => `${familles(w)} groupes de familles passent à ce tour, au lieu de ${familles(j)}.`,
    },
  },
  lieuEn: (j, i) => ([j.u, j.bl, j.se, ...j.vd.map((v) => v[0])].includes(j.bt[i]) ? j.bt[i] : 0),
  surLieu: (E, j, id) =>
    id == j.u
      ? ["sorties"]
      : id == j.bl && id
        ? ["bloc"]
        : id == j.se && id
          ? ["familles", "soins"]
          : j.vd.some((v) => v[0] == id)
            ? offre(j)
            : [],
  ancre: (j, i) => ancre(j, i),
  touche: (E, j, i) => pose(j, i),
  moyens: (E, j) => {
    const n = barres(j),
      e = equipes(j),
      L = lieuxB(j).reduce((s, [id, , cap]) => s + Math.max(0, cap - pris(j, id)), 0);
    return [
      [
        "barriere",
        n ? plur(n, "barrière") : "Barrières posées",
        n > 0,
        `${NIV[j.it].s} barrières de plus à chaque tour. Une barrière dévie les familles. Elle arrête aussi les ambulances.`,
      ],
      [
        "brancard",
        L ? plur(L, "place") : "Plus de place",
        L > 0,
        "Un blessé occupe sa place pendant deux tours, puis la libère.",
      ],
      [
        "equipe",
        e ? `${plur(e, "équipe")} libre${e > 1 ? "s" : ""}` : j.eq > 1 ? "Équipes prises" : "Équipe prise",
        e > 0,
        "Une équipe fait une chose par tour. Touchez les urgences, le bloc ou le bâtiment d'accueil pour voir laquelle.",
      ],
    ];
  },
  lieu: (E, j, id) => {
    const l = lieuxB(j).find((z) => z[0] == id);
    return l
      ? `${nomB(E, id)} : ${Math.max(0, l[2] - pris(j, id))} places libres sur ${l[2]}.`
      : `${nomB(E, id)} : ${id == j.bl ? "occupé par les opérations prévues" : "peut accueillir du monde"}.`;
  },
  lieux(E, j, w) {
    const p = prevoit(w),
      O = lieuxB(w),
      L = [];
    for (const id of [w.u, w.bl, w.se, ...w.vd.map((v) => v[0]), ...(w.ten.length ? [TENTE] : [])]) {
      if (!id) continue;
      const l = O.find((z) => z[0] == id),
        v = p.vers.find((z) => z.id == id)?.n || 0,
        r = p.R.find((z) => z.id == id),
        lib = l ? Math.max(0, l[2] - pris(w, id) - v) : 0;
      L.push([
        id,
        id == TENTE ? "Tente" : nomB(E, id),
        0,
        !l
          ? fait(w, "familles") && id == w.se
            ? "Accueille les familles"
            : fait(w, "bloc") && id == w.bl
              ? "5 places au prochain tour"
              : ""
          : r && !r.r
            ? "Route coupée"
            : `${v ? `${v} arrivent, ` : ""}${lib ? plur(lib, "place") + " encore" : "complet"}`,
        !l ? (fait(w, "familles") && id == w.se ? "v" : "") : r && !r.r ? "r" : lib ? "v" : "j",
        ...(id == TENTE ? [w.ten[0]] : []),
      ]);
    }
    L.push([
      PONT,
      `${p.la} blessés`,
      0,
      p.ag ? `${p.ag} en danger` : p.reste ? `${p.reste} vont attendre` : "Tous pris en charge",
      p.ag ? "k" : p.reste ? "r" : "v",
      j.en,
    ]);
    return L;
  },
  dit(E, j, w) {
    const p = prevoit(w),
      c = p.R.filter((r) => !r.r),
      f = w.qu >= 0 && w.t == w.qx - 1 ? " Au prochain tour, des familles arriveront aussi par la case rouge." : "";
    if (p.rompt.length) return ["La foule n'a plus d'issue : elle va renverser une barrière." + f, "r"];
    if (c.length && p.reste + p.ag)
      return [
        `Les familles vont couper la route : ${liste(c.map((r) => (r.id == TENTE ? "Tente" : nomB(E, r.id))))}.${f}`,
        "r",
      ];
    if (p.ag) return [`Plus de place : l'état de ${plur(p.ag, "blessé")} va s'aggraver.${f}`, "r"];
    if (p.reste)
      return [
        `${plur(p.reste, "blessé")} ${p.reste > 1 ? "attendront" : "attendra"} dehors. Après deux tours d'attente, son état s'aggrave.${f}`,
        "r",
      ];
    return [`Les ${p.la} blessés de ce tour ont une place.${f}`, f ? "" : "v"];
  },
  guide(E, j) {
    if (!j.gd || j.t > 1) return null;
    if (j.t == 1) {
      if (j.fa || !j.se || fait(j, "familles")) return null;
      return {
        bat: j.se,
        act: "familles",
        q: "Ouvrez d'abord un lieu aux familles",
        m: `Les familles vont toutes vers les urgences. Touchez : ${nomB(E, j.se)}.`,
      };
    }
    if (!barres(j))
      return { tour: 1, m: "Les familles font un détour, et les ambulances passent. Passez au tour suivant." };
    const r = prevoit(j).R[0]?.r || route(j, j.u, j.fo) || [],
      V = voisins(j),
      n = pousse(j).neuves,
      C = [
        ...j.nf,
        ...n.filter((i) => !j.nf.includes(i) && i != j.pi && (r.includes(i) || V[i].some((k) => r.includes(k)))),
      ].slice(0, 2);
    if (C.length < 2) C.push(...n.filter((i) => !C.includes(i) && i != j.pi).slice(0, 2 - C.length));
    return C.length > j.nf.length
      ? {
          cib: C,
          faits: j.nf,
          q: `Posez d'abord ${plur(barres(j), "barrière")}`,
          m: "Les familles arrivent à pied, en violet. Touchez les cases jaunes pour qu'elles laissent la route aux ambulances.",
        }
      : { tour: 1, m: "Passez au tour suivant." };
  },
  montre: (E, j, w, act) => {
    const p = prevoit(w);
    return {
      K: [
        ...p.neuves.map((i) => [i, "#c9a5cf"]),
        ...p.vers.flatMap((v) => v.r.map((i) => [i, "#5b9bcf"])),
        ...(w.qu >= 0 && w.t == w.qx - 1 ? [[w.qu, "#c22d25"]] : []),
        ...(act == "tente"
          ? j.bt
              .map((b, i) => i)
              .filter((i) => ancre(j, i) >= 0)
              .map((i) => [i, "#f0b91e"])
          : []),
      ],
      O: [...w.bar.map((i) => [i, "barriere"]), ...(w.ten.length ? [[w.ten[0], "tente"]] : [])],
      H: w.fo.map((i) => [i, "#8a3f8f", i, "foule"]),
      A: p.vers,
    };
  },
};

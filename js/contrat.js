/* Les objectifs passés avec l'ARS : trois par an, chiffrés, chacun avec ses années passées et des conseils tirés de la partie.
   Dans la réalité, le contrat pluriannuel d'objectifs et de moyens dure cinq ans au plus, et ses pénalités sont proportionnées au manquement (guide CPOM, ARS Île-de-France, 2019).
   Le nombre d'objectifs, les montants et les paliers sont des réglages du jeu. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import { SERV, SAL } from "./donnees.js";
const AN = 364,
  pc = (v) => (v * 100).toLocaleString("fr", { maximumFractionDigits: 1 }).replace("-", "−") + " %",
  ent = (v) => v.toLocaleString("fr", { maximumFractionDigits: v < 10 ? 1 : 0 }),
  tot = (A) => Math.max(1, A.sorties + A.partis + A.transf),
  min = (s) => s[0].toLowerCase() + s.slice(1);
/* sens : -1, plus bas est mieux. bas : en dessous, il n'y a plus grand-chose à gagner */
export const OBJ = {
  part: { t: "Départs sans être vu", sens: -1, bas: 0.02, v: (A) => A.partis / tot(A), f: pc },
  transf: { t: "Transferts vers un autre hôpital", sens: -1, bas: 0.02, v: (A) => A.transf / tot(A), f: pc },
  res: {
    t: "Résultat, en part des recettes",
    sens: 1,
    /* une vente de terrain ne compte pas : elle ne revient pas l'an prochain */ v: (A) =>
      (A.res - (A.ces || 0)) / Math.max(1, A.rec + A.dot - (A.ces || 0)),
    f: pc,
  },
  dep: {
    t: "Départs d'agents, sur cent",
    sens: -1,
    bas: 8,
    v: (A) => (A.parS * 100) / Math.max(1, A.pers / 60),
    f: ent,
  },
  int: {
    t: "Intérim, en part du personnel",
    sens: -1,
    bas: 0.01,
    v: (A) => A.int / Math.max(1, A.pers + A.int),
    f: pc,
  },
  graves: {
    t: "Patients graves vus trop tard, sur mille",
    sens: -1,
    bas: 2,
    v: (A) => (A.graves * 1000) / tot(A),
    f: ent,
  },
  jour: {
    t: "Séjours sans nuit",
    sens: 1,
    v: (A) => A.jour / Math.max(1, A.sej),
    f: pc,
    si: (E) => E.bats.some((b) => b.ok && (b.k == "bloc" || b.k == "hdj")),
  },
};
export const PALIERS = [
  ["Maintenir", 100],
  ["Améliorer", 250],
  ["Viser haut", 450],
];
const PAS = { res: [0, 0.015, 0.03], jour: [0, 0.04, 0.08] };
export function visee(k, v, n) {
  if (PAS[k]) return v + PAS[k][n] + (k == "res" && v < -0.03 ? 0.02 * n : 0);
  return v * [1.05, 0.85, 0.65][n];
}
/* les objectifs possibles cette année, du plus utile au moins utile */
export function propose(E) {
  const A = E.passe.at(-1);
  if (!A) return [];
  const u = E.projet && { vite: "part", place: "transf", jour: "jour" }[E.projet.k];
  return Object.entries(OBJ)
    .filter(
      ([k, o]) =>
        k != u &&
        (!o.si || o.si(E)) &&
        /* un hôpital public déjà excédentaire n'a pas à viser davantage */ !(k == "res" && o.v(A) > 0.03),
    )
    .map(([k, o]) => {
      const v = o.v(A);
      return {
        k,
        v,
        p: k == "res" ? (v < 0 ? 3 : 1.2) : k == "jour" ? 0.9 : v / o.bas > 1 ? Math.min(4, v / o.bas / 1.5) : 0.2,
        L: [0, 1, 2].map((n) => visee(k, v, n)),
      };
    })
    .sort((a, b) => b.p - a.p)
    .slice(0, 5);
}
/* ce que l'année en cours donne à ce jour, ramené à douze mois quand il le faut */
export function mesure(E, k) {
  const f = AN / Math.max(1, E.t % AN);
  if (k == "res") {
    const F = M.finAnnee(E) || E.an;
    return OBJ.res.v({ ...F, res: F.rec + F.dot - F.pers - F.int - F.med - F.ch - F.fin - F.am });
  }
  return OBJ[k].v(k == "dep" ? { ...E.an, parS: E.an.parS * f, pers: E.an.pers * f } : E.an);
}
export const tenu = (o, v) => OBJ[o.k].sens * (v - o.but) >= -1e-9;
export const signe = (E, L) => {
  E.ct = { an: M.annee(E), L: L.map(({ k, n, v }) => ({ k, n, av: v, but: visee(k, v, n) })) };
};
/* au 31 décembre : une récompense par objectif tenu, un tiers de retenue par objectif manqué */
export function juge(E, n) {
  const C = E.ct;
  if (!C || C.an != n) return null;
  if (!C.der) {
    const A = E.passe[n - 1];
    C.der = C.L.map((o) => ({ ...o, v: OBJ[o.k].v(A) })).map((o) => ({ ...o, ok: tenu(o, o.v), m: 0 }));
    for (const o of C.der) {
      o.m = o.ok ? PALIERS[o.n][1] : -Math.round(PALIERS[o.n][1] / 3);
    }
    V.effet(
      E,
      "dot",
      C.der.reduce((s, o) => s + o.m, 0),
      AN,
    );
    V.conf(
      E,
      "tut",
      C.der.reduce((s, o) => s + (o.ok ? 2 + o.n : -2), 0),
    );
    (E.cth ??= []).push({ an: n, L: C.der });
  }
  return C.der;
}

/* ---------- les conseils : l'état réel de la partie, l'effet estimé, et le lieu où agir */
const act = (b) => ({ b: b.id }),
  anAn = (E, b) => b.c0?.n || (b.c.n * AN) / Math.max(30, E.t % AN);
/* ce qu'une place de plus permet d'accueillir en un an, au rythme du service */
const parPlace = (E, b) => anAn(E, b) / Math.max(1, M.places(E, b));
function file(E, mx) {
  const u = E.bats.find((b) => b.k == "urg");
  if (!u) return [];
  const q = M.chaine(E, u).at(-1),
    b = q && E.bats.find((z) => z.id == q.b);
  if (!b) return [];
  const D = SERV[b.k],
    n = q.a == "dote" ? M.baties(b) - M.places(E, b) : q.a == "ouvrir" ? M.baties(b) - b.ouv : D.lits || 0,
    g = Math.min(mx, Math.round(parPlace(E, b) * n));
  if (q.a == "pic" || !(n > 0) || (q.a == "agrandir" && !plus(b))) return [];
  return [
    {
      t:
        q.a == "dote"
          ? `${D.nom} : pourvoir les postes vides`
          : q.a == "ouvrir"
            ? `${D.nom} : rouvrir ${n} ${D.unite}`
            : `${D.nom} : ajouter un niveau`,
      e: `La file commence là. ${g > 4 ? `Jusqu'à ${ent(g)} patients de plus par an.` : "Les patients attendront moins."}${q.a == "agrandir" ? ` Coût : ${prixAn(b.k)} par an.` : ""}`,
      v: g,
      a: act(b),
    },
  ];
}
/* agrandir un service presque toujours plein : l'essai par simulation en fait le meilleur levier, pour les transferts comme pour les comptes. À 85 % ou moins, l'effet disparaît */
const plus = (b) => b.ok && !b.ch && !b.som && b.niv < SERV[b.k].nivs,
  prixAn = (k) => {
    const D = SERV[k];
    return eur(D.S * SAL.S + D.M * SAL.M + D.ch);
  };
const pleins = (E) =>
  E.bats
    .filter((b) => plus(b) && SERV[b.k].g == "soin" && b.k != "urg" && (b.oc ?? 0) > 0.88)
    .map((b) => ({
      t: `${SERV[b.k].nom} : ajouter un niveau`,
      e: `Rempli à ${Math.round(b.oc * 100)} %, il retient les patients des autres services. Coût : ${prixAn(b.k)} par an.`,
      v: (b.oc - 0.8) * 9000,
      a: act(b),
    }));
/* un plateau technique sert les autres services : on le réduit, on ne le ferme pas. Une moitié fermée, c'est une demi-équipe */
export const PLATEAU = new Set(["bloc", "ima", "lab"]),
  moitie = (b) => 0.5 * (b.s * SAL.S + b.m * SAL.M);
/* les départs attendus en un an d'après la fatigue, avec la formule du moteur */
const departs = (E, b, f) => b.s * 0.13 * (0.4 + (Math.max(8, b.fat + f) / 50) ** 2) * (1.5 - E.conf.soi / 100);
export function conseils(E, k) {
  const L = [],
    A = E.t % AN > 60 ? E.an : E.passe.at(-1) || E.an,
    f = A == E.an ? AN / (E.t % AN) : 1,
    P = M.permis(E),
    R = (k) => !(E.regles || []).some((r) => r.k == k) && (E.regles || []).length < V.emplacements(E),
    soins = E.bats.filter((b) => b.ok && !b.som && SERV[b.k].S);
  if (k == "part" || k == "graves") {
    L.push(...file(E, k == "part" ? A.partis * f : 1e9));
    if (k == "part" && R("tri"))
      L.push({
        t: "Placer un médecin de tri à l'entrée",
        e: "Les petites blessures repartent un tiers plus vite. 260 000 € par an.",
        v: 20,
        a: { regles: 1 },
      });
    if (R("midi"))
      L.push({
        t: "Préparer les sorties avant midi",
        e: "Séjours plus courts de 5 %. 60 000 € par an.",
        v: 15,
        a: { regles: 1 },
      });
  }
  if (k == "transf")
    for (const [s, n] of Object.entries(E.manq || {})
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)) {
      const D = SERV[s],
        b = E.bats.find((z) => z.k == s),
        an = Math.round(n / Math.max(0.5, E.t / AN));
      if (!D || an < 3) continue;
      if (!b)
        L.push({
          t: P.has(s) ? `Bâtir : ${min(D.nom)}` : `${D.nom} : à une étape suivante`,
          e: `${ent(an)} patients par an repartent faute de cette place.`,
          v: an,
          a: P.has(s) ? { o: s } : null,
        });
      else if (b.ok && !b.som && (plus(b) || M.baties(b) > M.places(E, b) + 1))
        L.push({
          t: M.baties(b) > M.places(E, b) + 1 ? `${D.nom} : pourvoir les postes vides` : `${D.nom} : ajouter un niveau`,
          e: `${ent(an)} patients par an n'y ont pas trouvé de place.`,
          v: an,
          a: act(b),
        });
    }
  if (k == "transf")
    for (const c of pleins(E)) {
      const z = L.find((z) => z.a?.b == c.a.b);
      if (z) z.v += c.v;
      else L.push(c);
    }
  if (k == "res") {
    for (const c of pleins(E)
      .sort((a, b) => b.v - a.v)
      .slice(0, 2))
      L.push(c);
    for (const k of ["ima", "lab"]) {
      const b = E.bats.find((z) => z.k == k && z.ok && !z.som);
      if (!b || (b.oc ?? 1) > 0.4 || b.ouv <= M.baties(b) * 0.6) continue;
      const v = moitie(b) * 0.8;
      L.push({
        t: `${SERV[k].nom} : ouvrir à moitié`,
        e: `${Math.round(b.oc * 100)} % servent. Environ ${eur(v)} de moins par an, une fois l'équipe redéployée.`,
        v,
        a: act(b),
      });
    }
    for (const [v, b, t] of M.leviers(E))
      if ((b.oc ?? 1) < 0.55) L.push({ t: `${SERV[b.k].nom} : fermer des lits`, e: t, v, a: act(b) });
      else if (M.baties(b) > b.ouv && !L.some((z) => z.a?.b == b.id))
        L.push({ t: `${SERV[b.k].nom} : rouvrir les lits fermés`, e: t, v, a: act(b) });
    if (A.int * f > 40)
      L.push({
        t: "Remplacer l'intérim par des recrutements",
        e: `Il coûte 2,1 fois un agent en poste. Environ ${eur(A.int * f * 0.52)} de moins par an.`,
        v: A.int * f * 0.52,
        a: { ecr: "equipes" },
      });
    if (R("achats"))
      L.push({
        t: "Acheter avec les hôpitaux voisins",
        e: `Environ ${eur(A.med * f * 0.08)} de moins par an. Les médecins y perdent du choix.`,
        v: A.med * f * 0.08,
        a: { regles: 1 },
      });
  }
  if (k == "int")
    for (const b of E.bats.filter((b) => b.int)) {
      const v = (b.is * SAL.S + b.im * SAL.M) * 2.1;
      if (v > 5)
        L.push({
          t: `${SERV[b.k].nom} : arrêter l'intérim`,
          e: `${eur(v)} de moins par an. ${b.is + b.im} ${b.is + b.im > 1 ? "postes restent vides" : "poste reste vide"} en attendant un recrutement.`,
          v,
          a: act(b),
        });
    }
  if (k == "int" && !L.length)
    L.push({ t: "Garder l'intérim coupé", e: "Aucun service n'y recourt aujourd'hui.", v: 0, a: { ecr: "equipes" } });
  if (k == "dep") {
    const d = (x) => soins.reduce((s, b) => s + departs(E, b, x), 0),
      d0 = d(0);
    const g = (x, t, e, a) =>
      L.push({
        t,
        e: `${e} Environ ${ent(Math.max(1, Math.round(d0 - d(x))))} départs évités par an.`,
        v: d0 - d(x),
        a,
      });
    if (!E.bats.some((b) => b.k == "rh"))
      g(
        -12,
        P.has("rh") ? "Bâtir la maison des équipes" : "Maison des équipes : à une étape suivante",
        "La fatigue baisse de 12 points partout.",
        P.has("rh") ? { o: "rh" } : null,
      );
    if (R("pool") && !E.pool)
      g(-7, "Créer un pool de volontaires", "La fatigue baisse de 7 points partout, pour 190 000 € par an.", {
        regles: 1,
      });
    const b = [...soins].sort((x, y) => departs(E, y, 0) - departs(E, x, 0))[0];
    if (b) {
      const x = departs(E, b, 0) - departs(E, b, -15);
      L.push({
        t: `${SERV[b.k].nom} : soulager l'équipe`,
        e: `Fatigue de ${Math.round(b.fat)} %. Quinze points de moins évitent environ ${ent(Math.max(1, Math.round(x)))} ${x >= 1.5 ? "départs" : "départ"} par an.`,
        v: x,
        a: act(b),
      });
    }
  }
  if (k == "jour") {
    if (!E.bats.some((b) => b.k == "hdj") && P.has("hdj"))
      L.push({
        t: "Bâtir l'hôpital de jour",
        e: "Les soins d'une journée quittent les lits de nuit.",
        v: 50,
        a: { o: "hdj" },
      });
    if (R("ambu") && E.bats.some((b) => b.k == "bloc" && b.ok))
      L.push({
        t: "Chirurgie de jour d'abord",
        e: "Un cinquième de nuits en moins en chirurgie.",
        v: 40,
        a: { regles: 1 },
      });
    const h = E.bats.find((b) => b.k == "hdj" && b.ok);
    if (h && (h.oc || 0) > 0.8)
      L.push({
        t: "Hôpital de jour : ajouter un niveau",
        e: `Il est rempli à ${Math.round(h.oc * 100)} %. Environ ${ent(Math.round(parPlace(E, h) * (SERV.hdj.lits || 0)))} séjours de plus par an.`,
        v: 45,
        a: act(h),
      });
  }
  return L.sort((a, b) => b.v - a.v).slice(0, 3);
}

/* ---------- la proposition de budget : le rythme des dernières semaines, puis les ouvertures prévues.
   Recettes et consommables d'un niveau en année pleine : moyennes relevées sur huit parties automatiques */
const PLEIN = {
  med: [4465, 844],
  ger: [4494, 688],
  chir: [6544, 1777],
  smr: [1797, 215],
  hdj: [1954, 421],
  dia: [1307, 229],
  mat: [3551, 481],
  urg: [879, 148],
};
export const apport = (k, f) => {
  const D = SERV[k],
    [r, v] = PLEIN[k] || [0, 0];
  return { rec: r * f, pers: (D.S * SAL.S + D.M * SAL.M) * f, dep: v * f + D.ch * f };
};
/* ce que l'on peut raisonnablement ouvrir dans l'année : les services permis, et un niveau de plus là où l'on refuse du monde */
export function ouvertures(E) {
  const P = M.permis(E),
    L = [];
  for (const k of P) if (SERV[k].S && !E.bats.some((b) => b.k == k)) L.push({ k, t: SERV[k].nom });
  for (const b of E.bats)
    if (b.ok && !b.ch && !b.som && b.niv < SERV[b.k].nivs && SERV[b.k].g == "soin" && (b.oc ?? 0) > 0.85)
      L.push({ k: b.k, t: `${SERV[b.k].nom}, un niveau de plus` });
  return L.slice(0, 6);
}
export function rythme(E) {
  const fin = Math.floor(E.t / AN) * AN,
    G = (E.lig || []).filter((g) => g.t <= fin && g.t > fin - AN),
    l = G.at(-1),
    p = G[0];
  if (!l || l.t - p.t < 35) return null;
  const f = AN / (l.t - p.t),
    r = (i) => (l.v[i] - p.v[i]) * f;
  return { rec: r(0), pers: r(2) + r(3), dep: r(4) + r(5) };
}
export const eur = (v, s) => {
  const a = Math.abs(v),
    g = v < 0 ? "−" : s && v > 0 ? "+" : "";
  return a >= 1000
    ? `${g}${(a / 1000).toLocaleString("fr", { maximumFractionDigits: 1 })} M€`
    : `${g}${Math.round(a).toLocaleString("fr")} 000 €`;
};
export function prevoit(E) {
  const B = V.prevoit(E),
    r = rythme(E);
  if (!B) return null;
  if (r) Object.assign(B.base, r);
  /* les chantiers en cours ouvriront avec leur équipe à payer */ for (const b of E.bats)
    if (b.ch && SERV[b.k].S) {
      const a = apport(b.k, Math.max(0, 1 - (b.ch.f - E.t) / AN) * 0.85);
      B.base.rec += a.rec;
      B.base.pers += a.pers;
      B.base.dep += a.dep;
    }
  B.b0 = { ...B.base };
  B.ouv = [];
  return B;
}
/* ouvrir en cours d'année : une demi-année de recettes et de dépenses */
export function ajoute(B, k, i) {
  const j = B.ouv.indexOf(i);
  if (j >= 0) B.ouv.splice(j, 1);
  else B.ouv.push(i);
  const a = apport(k, 0.5),
    s = j >= 0 ? -1 : 1;
  B.base.rec += a.rec * s;
  B.base.pers += a.pers * s;
  B.base.dep += a.dep * s;
}

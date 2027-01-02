/* Les crises se jouent par points de situation, sur la carte. À chaque point, on voit ce qui va arriver et où ; on donne un ordre à chaque équipe ; puis tout se résout. La résolution est dans tactique.js.
   Une crise attend le directeur : rien ne se passe avant ses ordres. Seul, le temps s'arrête quand la crise est à l'écran. À plusieurs, la partie continue, et les cadres décident si l'attente est trop longue.
   Vitesses, seuils, coûts et probabilités sont des réglages du jeu. Les repères réels sont dans SAVOIR, avec leur source. */
import * as TR from "./trio.js";
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as Q from "./metier.js";
import { existe, requis } from "./propos.js";
import { FAM, RIEN, B, soin } from "./familles.js";
import * as TQ from "./tactique.js";
import * as CR from "./crue.js";
import * as TQR from "./traque.js";
import * as CAB from "./cables.js";
import * as NUA from "./nuage.js";
import * as SRC from "./source.js";
import * as BLE from "./blesses.js";
import * as DET from "./detroit.js";
import { souffre } from "./cases.js";
import * as SU from "./suites.js";
export { FAM };
/* les crises jouées sur les cases de la carte, tour par tour. Les autres familles gardent, pour l'instant, leurs lieux et leurs équipes */
export const PLANS = {
  crue: CR,
  contagion: TQR,
  punaises: TQR,
  faux: TQR,
  sanglier: TQR,
  disparu: TQR,
  courant: CAB,
  oxygene: CAB,
  eau: CAB,
  froid: CAB,
  chaleur: CAB,
  nuage: NUA,
  isole: DET,
  legio: SRC,
  toxi: SRC,
  mono: SRC,
  lot: SRC,
  cyber2: SRC,
  car: BLE,
  tribune: BLE,
  ferry: BLE,
  rail: BLE,
  chlore: BLE,
};
export const plan = (c) => (c?.pl ? PLANS[c.pl] : null);
const AN = 364,
  lim = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x)),
  min = (s) => s.replace(/^./, (c) => c.toLowerCase());
let O = null,
  R = 1;
export const relie = (o) => (O = o);
/* l'affichage dit à quelle vitesse va la partie : au-delà de la vitesse 1, la crise garde son rythme */
export const rythme = (v) => {
  R = v > 1 ? 1 / v : 1;
};
const H = (E) => (E.csH ??= { n: 0, L: [], vu: [], gu: {}, eq: 0 });
const de = (E, s) =>
  V.de1(E, `cs${E.cs?.duo ? "" : E.tri ? "t" + E.tri.moi : E.duo?.hote ? "h" : "i"}${E.cs?.n ?? H(E).n}${s}`);
export const heure = (c) => {
  const h = c.h0 + c.h;
  return `${h >= 24 ? `Jour ${Math.floor(h / 24) + 1}, ` : ""}${Math.floor(h % 24)} h`;
};
const note = (c, t) => {
  c.lg.unshift([Math.round(c.h * 10) / 10, heure(c), t]);
  if (c.lg.length > 60) c.lg.pop();
};
/* la taille de la maison : elle apporte des équipes, des lieux à tenir, et des ennuis à plusieurs étages */
export const taille = (E) => {
  const n = soin(E).length + E.bats.filter((b) => SERV[b.k].g == "tech" && M.actif(E, b)).length;
  return n < 5 ? 0 : n < 9 ? 1 : n < 14 ? 2 : 3;
};
const prepare = (E, F) => (Q.exoFait(E, F.ex) ? 0.12 : 0) + (H(E).eq > E.t ? 0.08 : 0) + (H(E).gu[F.g] ? 0.2 : 0);
export const centre = (E, s) => {
  if (s.b) {
    const b = E.bats.find((z) => z.id == s.b);
    if (b) {
      const t = SERV[b.k].t / 2;
      return [b.x + t, b.z + t];
    }
  }
  return s.p ? [s.p[0] + 0.5, s.p[1] + 0.5] : [E.ile.x0, E.ile.z0];
};
const dist = (E, a, b) => {
  const p = centre(E, a),
    q = centre(E, b);
  return Math.hypot(p[0] - q[0], p[1] - q[1]);
};
export const libres = (c) => (c.eq || []).filter((e) => !e.o && !(e.ab > c.t)).length;
const actifs = (c) => c.S.filter((s) => !s.off);

/* une maison qui s'en sort à chaque fois reçoit des crises plus rudes, jusqu'à un certain point */
const serie = (h) => {
  let n = 0;
  for (const z of [...h.L].reverse()) {
    if (z.g) break;
    n++;
  }
  return Math.min(4, n);
};
/* ---------- le niveau d'alerte, tel que l'enseigne la garde de direction : sur place, mobilisation interne, plan blanc */
export const ALERTE = [
  { t: "Gérer sur place", n: 0, c: 0, e: "Les équipes présentes." },
  { t: "Mobilisation interne", n: 1, c: 30, e: "Une équipe de plus au point suivant. 30 000 €, et de la fatigue." },
  {
    t: "Plan blanc",
    n: 2,
    c: 90,
    e: "Deux équipes de plus au point suivant. 90 000 €, fatigue partout, opérations programmées reportées cinq jours.",
  },
];
const PHASE = [0.9, 1.15, 1.4, 1.5, 1.25],
  PAS = 12; /* douze heures entre deux points */
export const ATTENTE = 12; /* en jours de partie, à vitesse normale : au-delà, les cadres décident */
/* ---------- commencer */
export function commence(E, k, o = {}) {
  const F = FAM[k];
  if (!F || E.cs || E.inc) return 0;
  const h = H(E),
    e = taille(E),
    c = (E.cs = {
      k,
      n: ++h.n,
      tac: 1,
      h: 0,
      h0: 0,
      tl: E.t,
      t0: E.t,
      duo: o.duo ? 1 : 0,
      e,
      t: 0,
      T: e ? 5 : 4,
      lg: [],
      q: [],
      me: {},
      co: null,
      cp: [],
      hr: 0,
      mo: 0,
      co2: 0,
      G: 1,
      act: 0,
      att: 0,
      vit: 1,
      len: 1,
      niv: 0,
      coupe: [],
      feu: [],
      preuve: 0,
      A: [],
      hi: [],
    });
  const R0 = (s) => de(E, s);
  c.h0 = [2, 5, 8, 11, 14, 17, 20, 23][Math.floor(R0("h") * 8)];
  if (PLANS[k] && ouvrePlan(E, c, F, h, o)) return 1;
  let S = (F.S || F.L)(E)
    .filter(Boolean)
    .map((s) => ({ ...s, n: s.n || SERV[E.bats.find((b) => b.id == s.b)?.k]?.nom || "Lieu" }));
  const n = Math.min(S.length, F.m == "aff" ? 5 : Math.max(4, 4 + e));
  if (F.m == "part") S = S.sort((a, b) => (b.q ?? b.p) - (a.q ?? a.p) || R0("s" + a.n) - R0("s" + b.n)).slice(0, n);
  else if (F.m == "aff") S = S.slice(0, n);
  else if (F.m == "front") {
    const g = S.slice(0, F.orR ? 0 : F.or.length),
      r = S.slice(g.length).sort((a, b) => b.p - a.p);
    S = [...g, ...r].slice(0, Math.max(n, g.length + 2));
  } else
    S = S.map((s) => [R0("s" + s.n), s])
      .sort((a, b) => a[0] - b[0])
      .map((z) => z[1])
      .slice(0, n);
  c.S = S.map((s) => {
    const p0 = s.q ?? (Array.isArray(s.p) ? 1 : s.p || 1);
    return {
      b: s.b || 0,
      p0,
      ...(Array.isArray(s.p) ? { p: s.p } : {}),
      n: s.n,
      q: R0("q" + s.n) < 0.35 ? 1 : 0,
      cap: Math.max(2, Math.min(4, Math.round(3.6 - p0 * 0.6 + R0("k" + s.n) * 1.6 - 0.5))),
      v: 0,
      u: 0,
      tr: [],
      r: s.r,
      ec: s.ec,
      ok: s.ok,
      ac: s.act,
      vu: 0,
    };
  });
  c.vo = TQ.voisins(c.S.length, (a, b) => dist(E, c.S[a], c.S[b]), F.m == "aff");
  c.D = lim(
    (0.95 + 0.08 * e + 0.05 * (Math.min(6, M.annee(E)) - 1) + serie(h) * 0.07) *
      (1 - prepare(E, F)) *
      (E.csP?.pr == 1 ? 0.85 : 1) *
      (F.aide?.(E) ?? 1),
    0.55,
    1.6,
  );
  c.dur = c.T * PAS;
  const U =
    Math.max(2, Math.round((c.S.length * 3) / 7)) +
    (Q.exoFait(E, F.ex) ? 1 : 0) +
    (h.eq > E.t ? 1 : 0) +
    ((E.grd?.fait.g_entr ?? 0) >= 38 ? 1 : 0) +
    (E.csP?.pr == 2 ? 1 : 0);
  c.eq = [];
  for (let i = 0; i < Math.min(6, U); i++) arrive(c, i);
  if (F.m == "enq") {
    const avant = h.L.filter((z) => z.k == k).map((z) => z.ca);
    let i = Math.floor(R0("ca") * c.S.length);
    if (avant.includes(c.S[i].n)) i = (i + 1) % c.S.length;
    c.ca = i;
    c.in = c.S.map((s, i) => i)
      .filter((i) => i != c.ca && c.S[i].ec)
      .sort((a, b) => R0("i" + a) - R0("i" + b));
  }
  if (F.m == "cher") c.ou = Math.floor(R0("ou") * c.S.length);
  if (F.m == "front") {
    const L = (F.orR ? c.S.map((s, i) => i) : F.or.filter((i) => i < c.S.length)).sort(
        (a, b) => R0("o" + a) - R0("o" + b),
      ),
      nF = c.S.length > 5 ? 3 : 2;
    for (const i of [
      ...L,
      ...c.S.map((s, i) => i)
        .filter((i) => !L.includes(i))
        .sort((a, b) => R0("p" + a) - R0("p" + b)),
    ].slice(0, nF))
      foyer(c, i);
  }
  c.cp = e ? [1, 3] : [2];
  F.av?.(E);
  note(c, F.deb[Math.floor(R0("d") * F.deb.length)]);
  const v = h.L.filter((z) => z.k == k);
  if (v.length)
    note(
      c,
      v.at(-1).g > 1
        ? "Vos équipes se souviennent de la dernière fois. Elles préféreraient l'oublier."
        : "Vos équipes ont déjà vécu cela. La cause, elle, a peut-être changé.",
    );
  if (E.csP?.pr == 1) note(c, "La vérification demandée a servi : les équipes ont pris de l'avance.");
  E.csP = null;
  if (o.duo && O) {
    commun(E, o);
  }
  point(E, c, F);
  E.ev.push(["crise", 1]);
  return 1;
}
const INTENS = [0.85, 1.05, 1.3],
  VIGI = [
    [0.7, 0.27],
    [0.45, 0.4],
    [0.25, 0.45],
  ];
export const VIGILANCE = ["jaune", "orange", "rouge"];
/* une crise sur les cases : le terrain, les patients à protéger, et l'aide du premier jeu */
function ouvrePlan(E, c, F, h, o) {
  const P = PLANS[c.k],
    gd = !h.pl?.[c.k] && !o.duo,
    /* la vigilance, jaune, orange ou rouge, est tirée au hasard : plus l'hôpital est grand, plus elle monte. Jamais deux rouges de suite */
    u = de(E, "intens"),
    /* une crise commune a la même vigilance pour tous */
    [a, b] = VIGI[o.duo ? 1 : Math.min(2, taille(E))],
    it = o.it ?? (gd ? 0 : u < a ? 0 : u < a + b || (h.it == 2 && !o.duo) ? 1 : 2),
    D = lim(
      (1 + 0.06 * (Math.min(6, M.annee(E)) - 1) + serie(h) * 0.07) *
        INTENS[it] *
        (1 - prepare(E, F)) *
        (E.csP?.pr == 1 ? 0.9 : 1) *
        (gd ? 0.85 : 1),
      0.65,
      1.5,
    ),
    j = P.cree(E, (s) => de(E, s), D, gd, c.k, it);
  if (!Object.keys(j.pm).length) return 0;
  (h.pl ??= {})[c.k] = 1;
  h.it = it;
  Object.assign(c, { pl: c.k, cr: j, D, it, T: P.NT, eq: [], vo: [], dur: P.NT * PAS });
  if (E.csP?.pr == 2) j.eq++;
  E.csP = null;
  c.S = Object.keys(j.pm).map((b) => ({
    b: +b,
    n: SERV[E.bats.find((z) => z.id == b).k].nom,
    q: 0,
    cap: 1,
    p0: 1,
    v: 0,
    u: 0,
    tr: [],
    vu: 0,
    off: 0,
  }));
  P.etats(j, c.S);
  note(c, F.deb[Math.floor(de(E, "d") * F.deb.length)]);
  if (o.duo && O) commun(E, o);
  c.pn = 1;
  E.ev.push(["crise", 1]);
  return 1;
}
/* la crise commune : les secours partagés, les prêts et les convois */
function commun(E, o) {
  E.duo.cs = {
    an: o.an,
    s: E.tri ? 4 : 3,
    env: 0,
    dev: 0,
    recu: 0,
    lui: null,
    fin: 0,
    ...(E.tri ? { L: {}, E: {}, D: {}, et: {} } : {}),
  };
}
/* un tour sur les cases */
function jouePlan(E, c, absent) {
  const P = plan(c);
  if (absent) note(c, "Sans consigne, les cadres décident.");
  const r = P.tour(E, c, {
    ...outils(E, c),
    arret: (b, j, t) => arret(E, { b }, j, t),
  });
  for (const t of r.L) note(c, t);
  /* le service sacrifié : ses patients en paient le prix tout de suite */
  const X = c.cr.xt;
  if (X && !c.xf) {
    c.xf = 1;
    c.hr++;
    if (X.b) souffre(E, X.b, X.n * 6);
    note(
      c,
      `Choix extrême${X.b ? ` : ${c.S.find((s) => s.b == X.b)?.n || "un service"}` : ""}. ${X.n} patients en danger.`,
    );
  }
  c.hi.push({ t: c.t, ced: r.T, mou: r.mou, O: [] });
  c.h += PAS;
  c.px = (c.px || 0) + (100 * PAS * r.mou) / (P.total(c.cr) || 1);
  c.t++;
  c.pn++;
  c.att = 0;
  c.tl = E.t;
  P.etats(c.cr, c.S);
  if (P.gagne?.(c.cr)) c.gagne = 1;
  if (c.t >= c.T || c.gagne) termine(E);
  else E.ev.push(["crise", r.L.length ? 3 : 4, r.T[0] || 0]);
  return r;
}
/* une équipe arrive là où il y a le moins de monde, en commençant par les lieux importants */
function arrive(c, i) {
  const n = c.S.length,
    L = [...Array(n).keys()]
      .filter((i) => !c.S[i].off)
      .sort(
        (a, b) => c.eq.filter((e) => e.p == a).length - c.eq.filter((e) => e.p == b).length || c.S[b].p0 - c.S[a].p0,
      );
  c.eq.push({ i: (c.eqN = (c.eqN || 0) + 1), p: L[0] ?? 0, o: null, ab: 0 });
}
const foyer = (c, i) => {
  if (!c.feu.includes(i)) c.feu.push(i);
  c.S[i].q = c.S[i].cap;
};
/* ---------- un point de situation : ce qui va arriver est annoncé */
function point(E, c, F) {
  const r = (s) => de(E, "t" + c.t + s),
    n = c.S.length,
    m = F.m;
  c.pn = (c.pn || 0) + 1;
  c.att = 0;
  c.tl = E.t;
  for (const z of [...c.q])
    if (c.t >= z[0]) {
      c.q.splice(c.q.indexOf(z), 1);
      for (let i = 0; i < z[1]; i++) arrive(c);
      note(c, `${z[1] > 1 ? `${z[1]} ${F.u[1]} arrivent` : `Une équipe de plus arrive`}.`);
    }
  if (m == "front" && c.t == 2) {
    const L = c.S.map((s, i) => i)
      .filter((i) => !c.feu.includes(i) && !c.S[i].off && (F.orR || F.or.includes(i) || c.S[i].b))
      .sort((a, b) => r("vi" + a) - r("vi" + b));
    if (L.length) {
      foyer(c, L[0]);
      note(c, F.vir[Math.floor(r("vt") * F.vir.length)].replace("{l}", c.S[L[0]].n));
    }
  }
  /* celui que l'on cherche a bougé depuis le dernier témoignage, sauf s'il vient d'être aperçu */
  if (m == "cher") {
    c.tem = c.ou;
    if (!c.preuve) {
      const L = c.vo[c.ou].filter((j) => !c.S[j].off && !c.coupe.includes(TQ.lien(c.ou, j)));
      if (L.length && !(c.len > 1 && r("im") < 0.55)) c.ou = L[Math.floor(r("mv") * L.length)];
    }
    const V = F.vuS && !B(E, "bloc").length ? F.vuS : F.vu;
    note(c, V[Math.floor(r("vu") * V.length)].replace("{l}", c.S[c.tem].n));
  }
  if (m == "enq" && c.t && c.t % 2 == 0 && c.in.length > 1) {
    const i = c.in.find((i) => !c.S[i].vu);
    if (i != null) {
      c.S[i].vu = 1;
      note(c, c.S[i].ec);
    }
  }
  c.A = TQ.annonce(c, m, r, n * PHASE[Math.min(4, c.t)] * (0.68 + 0.28 * c.D) * c.G * (c.duo ? 1.06 : 1));
  if (m == "aff") {
    const k = c.moit ? 0.5 : 1;
    if (c.moit) {
      for (const z of c.A) z[1] = Math.max(1, Math.ceil(z[1] * k));
      c.moit = 0;
    }
    const a = Math.round((1.4 + c.e * 0.7) * k);
    if (c.t < 4) for (let i = 0; i < a; i++) M.arrive(E, F.K[i % 4], "amb");
    if (c.t == 0 && F.sale)
      note(c, "Leurs vêtements sentent fort. Deux soignants de l'accueil ont les yeux qui pleurent.");
    if (F.sale && !c.propre && c.t == 1) {
      const q = c.eq.find((e) => !(e.ab > c.t));
      if (q && c.eq.length > 2) q.ab = c.t + 2;
      note(c, "Une équipe de l'accueil est intoxiquée à son tour. Elle s'arrête un moment.");
    }
    if (F.sale && !c.propre && c.t == 2) {
      c.G *= 1.25;
      note(c, "L'odeur est maintenant dans les étages.");
    }
  }
  if (c.cp.length && c.t >= c.cp[0]) {
    c.cp.shift();
    complique(E, c);
  }
  montre(c);
  if (c.t) E.ev.push(["crise", 4]);
}
/* ce que la carte montre : la part de la charge, de 0 à 100, et le nombre d'équipes */
const montre = (c) => {
  c.S.forEach((s, i) => {
    s.v = s.off ? 100 : Math.round(Math.min(1, s.q / s.cap) * 80);
    s.u = c.eq.filter((e) => e.p == i && !(e.ab > c.t)).length;
  });
};
export const titre = (E) => {
  const F = FAM[E.cs.k];
  return F.tt?.(E) || F.t;
};

/* ---------- les ordres */
export const mode = (c) => FAM[c.k].m;
export const ordres = (c) => c.eq.filter((e) => e.o).map((e) => e.o);
export const apercu = (c, plus) => TQ.resout(c, mode(c), plus ? [...ordres(c), plus] : ordres(c));
/* l'équipe qui peut agir en p : celle qui y est déjà, sinon une voisine sans ordre */
export const equipePour = (c, p) => {
  const L = c.eq.filter((e) => !e.o && !(e.ab > c.t));
  return (
    L.find((e) => e.p == p) || L.filter((e) => c.vo[e.p].includes(p)).sort((a, b) => c.S[a.p].q - c.S[b.p].q)[0] || null
  );
};
export const possibles = (c, p) => TQ.coups(c, mode(c), p).filter((o) => o.p == p);
export function ordonne(E, o) {
  const c = E.cs;
  if (!c || c.fini) return 0;
  const e = equipePour(c, o.p);
  if (!e || !possibles(c, o.p).some((z) => z.a == o.a && z.v == o.v)) return 0;
  if (
    o.a != "renforcer" &&
    o.a != "soulager" &&
    o.a != "verifier" &&
    ordres(c).some((z) => z.a == o.a && z.p == o.p && (o.a == "orienter" || z.v == o.v))
  )
    return 0;
  e.o = { p: o.p, a: o.a, ...(o.v != null ? { v: o.v } : {}) };
  c.act = 1;
  c.att = 0;
  return 1;
}
export function annule(E, i) {
  const c = E.cs,
    e = c?.eq.find((e) => e.i == i);
  if (!e?.o) return 0;
  e.o = null;
  return 1;
}
/* le plan blanc, déclenché depuis le plan de la crise : l'argent, la fatigue, les opérations reportées */
export const blanc = (E) => alerte(E, 2);
/* le niveau d'alerte ne baisse pas pendant la crise : ce qui est mobilisé l'est */
export function alerte(E, k) {
  const c = E.cs;
  if (!c || c.fini || k <= c.niv || !ALERTE[k]) return 0;
  const x = outils(E, c),
    a = ALERTE[k],
    d = c.pl ? 0 : a.n - ALERTE[c.niv].n;
  x.paye(a.c - ALERTE[c.niv].c);
  x.plus(d, PAS);
  if (k == 2) {
    x.fat(5);
    if (B(E, "bloc").length) E.stopProg = Math.max(E.stopProg || 0, E.t + 5);
  } else x.fat(2);
  if (c.pl) E.ev.push(["crise", 4]);
  c.niv = k;
  c.nT = c.t;
  c.act = 1;
  note(
    c,
    k == 2
      ? "Plan blanc déclenché. Le directeur général de l'ARS est informé sans délai, et il informe le préfet."
      : "Plan de mobilisation interne. Une cellule restreinte se réunit dans votre bureau.",
  );
  return 1;
}
/* ---------- exécuter : tout se résout, puis le point suivant est annoncé */
export function joue(E, absent) {
  const c = E.cs;
  if (!c || c.fini || !c.tac) return 0;
  if (c.pl) return jouePlan(E, c, absent);
  const F = FAM[c.k],
    m = F.m;
  if (c.co) tranche(E, 1, 1);
  if (c.fini) return 0;
  const O = ordres(c),
    r = TQ.resout(c, m, O);
  c.hi.push({
    t: c.t,
    S: c.S.map((s) => [s.q, s.off ? 1 : 0, s.vu]),
    A: c.A,
    coupe: c.coupe,
    feu: c.feu,
    pr: c.preuve,
    eq: c.eq.filter((e) => !(e.ab > c.t)).map((e) => e.p),
    O,
    ced: r.ced,
    v: r.v,
    ou: m == "cher" ? c.ou : c.ca,
  });
  const nom = {
    renforcer: "Renfort",
    soulager: "Désengorgement",
    orienter: "Transferts",
    couper: "Passage fermé",
    verifier: m == "cher" ? "Fouille" : "Vérification",
  };
  if (O.length)
    note(
      c,
      (absent ? "Sans consigne, les cadres décident. " : "") +
        O.map((o) => `${nom[o.a]} : ${c.S[o.p].n}${o.v != null ? ` vers ${c.S[o.v].n}` : ""}`).join(". ") +
        ".",
    );
  else note(c, "Aucun ordre donné.");
  for (const e of c.eq)
    if (e.o) {
      e.p = e.o.p;
      e.o = null;
    }
  c.S.forEach((s, i) => {
    s.q = r.v[i];
  });
  c.coupe = r.coupe;
  c.feu = r.feu;
  if (m == "enq")
    for (const o of O)
      if (o.a == "verifier") {
        const s = c.S[o.p];
        if (o.p == c.ca) {
          if (s.vu != 2) note(c, `${s.n}. ${s.ok}`);
          s.vu = 2;
        } else if (s.vu != 1) {
          s.vu = 1;
          note(c, `${s.n} : rien d'anormal.`);
        }
      }
  if (m == "cher")
    for (const o of O)
      if (o.a == "verifier" && !r.trouve)
        note(
          c,
          o.p == c.ou
            ? `${c.S[o.p].n} : il vient d'être aperçu, et il est encore là. Une seconde équipe suffira.`
            : `${c.S[o.p].n} : tout est fouillé. Personne.`,
        );
  c.preuve = Math.min(1, r.nv);
  c.h += PAS;
  c.px = (c.px || 0) + ((PAS * c.S.reduce((t, s) => t + s.q / s.cap, 0)) / c.S.length) * 100;
  for (const i of r.ced.slice(0, 3)) if (c.hr < 8) degat(E, c, c.S[i]);
  for (const i of r.ced.slice(3)) {
    c.hr++;
    note(c, `${c.S[i].n} cède aussi.`);
  }
  c.t++;
  if (r.trouve) {
    c.gagne = 1;
    note(c, m == "cher" ? F.ok : `${c.S[c.ca].ac} : c'est fait. Plus aucun cas nouveau à attendre.`);
    if (m == "enq") outils(E, c).paye(PRIXA(c.e));
    termine(E);
    return r;
  }
  /* au huitième dégât, l'ARS prend la main : la crise s'arrête là, et la leçon reste */
  if (c.hr > 7) {
    note(c, "L'ARS prend les commandes. La crise s'arrête, l'hôpital s'en souviendra.");
    termine(E);
    return r;
  }
  if (c.t >= Math.min(c.T, Math.ceil(c.dur / PAS)) || (m == "front" && c.t > 2 && !c.feu.length)) {
    if (m == "front" && !c.feu.length) c.gagne = 1;
    termine(E);
    return r;
  }
  point(E, c, F);
  return r;
}
export const outils = (E, c) => ({
  G: (x) => {
    c.G *= x;
  },
  usa: (v) => V.conf(E, "usa", v),
  soi: (v) => V.conf(E, "soi", v),
  tut: (v) => V.conf(E, "tut", v),
  med: (v) => V.conf(E, "med", v),
  fat: (n) => {
    for (const b of E.bats) if (b.s) b.fat = Math.min(96, b.fat + n);
  },
  effet: (k, v, j) => V.effet(E, k, v, j),
  paye: (n) => {
    M.verse(E, -n, `Crise : ${min(titre(E))}`);
    c.co2 += n;
  },
  plus: (n, h = 0) => {
    if (c.pl) c.cr.fa -= n;
    else if (h) c.q.push([c.t + Math.ceil(h / PAS), n]);
    else {
      for (let i = 0; i < n; i++) arrive(c);
      montre(c);
    }
  },
  moins: (n) => {
    for (let i = 0; i < n && c.eq.length > 1; i++) c.eq.splice(repos(c), 1);
    montre(c);
  },
  pause: (n, h) => {
    if (c.pl) {
      c.cr.fa += n;
      return;
    }
    for (let i = 0; i < n; i++) {
      const L = c.eq.filter((e) => !(e.ab > c.t));
      if (L.length < 2) return;
      const e = c.eq[repos(c)];
      e.ab = c.t + Math.max(1, Math.round(h / PAS));
      e.o = null;
    }
    montre(c);
  },
  hausse: (v) => {
    const L = actifs(c)
      .sort((a, b) => (v > 0 ? a.q / a.cap - b.q / b.cap : b.q / b.cap - a.q / a.cap))
      .slice(0, Math.ceil(Math.abs(v) / 8));
    for (const s of L) s.q = Math.max(0, Math.min(s.cap, s.q + Math.sign(v)));
    montre(c);
  },
  site: (i, v) => {
    const s = c.S[i];
    if (s) s.q = Math.max(0, Math.min(s.cap, s.q + Math.sign(v) * Math.max(1, Math.round(Math.abs(v) / 20))));
    montre(c);
  },
  entree: (v) => {
    if (c.pl) {
      c.cr.vg = (c.cr.vg || 0) + v;
      return;
    }
    const z = c.A.find((z) => z[0] == 0);
    if (z) z[1] = Math.max(0, z[1] + v);
    else if (v > 0) c.A.push([0, v]);
  },
  baisse: (k) => {
    for (const z of c.A) z[1] = Math.max(1, Math.round(z[1] * k));
  },
  trans: (n) => transferts(E, n),
  de: (s) => de(E, s + Math.floor(c.h)),
});
/* l'équipe la moins utile là où elle est */
const repos = (c) =>
  c.eq.map((e, i) => [e.ab > c.t ? 99 : (e.o ? 5 : 0) + c.S[e.p].q, i]).sort((a, b) => a[0] - b[0])[0][1];
/* deux moyens de plus, en dehors de l'alerte. Chacun sert une fois, et coûte quelque chose */
export const MES = {
  aide: {
    t: "Demander du renfort à l'ARS",
    e: "Une équipe de plus dans deux points. L'ARS se fait une idée de votre organisation.",
    f: (E, c, x) => {
      x.plus(1, 24);
      x.tut(-3);
      return "L'ARS envoie une équipe, un questionnaire et une seconde version du questionnaire.";
    },
  },
  prop: {},
};
export const mesure = (E, k) => (k == "prop" ? FAM[E.cs.k].me : MES[k]);
export function prend(E, k) {
  const c = E.cs,
    m = c && mesure(E, k);
  if (!m || c.fini || c.me[k] != null || (m.si && !m.si(E)) || ((m.c || 0) > 0 && E.argent < m.c)) return null;
  c.me[k] = c.h;
  c.act = 1;
  const x = outils(E, c),
    g = c.G;
  if (m.c) x.paye(m.c);
  const r = m.f(E, c, x);
  /* ce qui est déjà annoncé baisse aussi */ if (c.G < g) x.baisse(c.G / g);
  note(c, r);
  montre(c);
  return r;
}
/* agir sur une cause supposée */
export const PRIXA = (e) => 45 + e * 20;
function accuse(E, c, i) {
  const s = c.S[i],
    x = outils(E, c);
  if (i == c.ca) {
    c.preuve = 1;
    s.vu = 2;
    note(c, `${s.n}. ${s.ok}`);
  } else {
    x.paye(PRIXA(c.e));
    x.hausse(9);
    x.soi(-1);
    s.vu = 1;
    note(c, `${s.n} : l'action est menée, et les cas continuent. Ce n'était pas la cause.`);
  }
}

/* ---------- les choix en pleine crise. Deux options, chacune avec son prix */
const COMPL = [
  {
    k: "presse",
    t: "Une journaliste attend dans le hall. Le direct commence dans dix minutes.",
    c: [
      [
        "Lui répondre vous-même",
        "Une équipe reste avec vous six heures. Les habitants apprécient.",
        (E, c, x) => {
          x.pause(1, 6);
          x.usa(5);
          return "Trois phrases, trois faits. Elle a coupé la quatrième, qui était pour vous.";
        },
      ],
      [
        "Promettre un communiqué",
        "Aucune équipe perdue. Confiance des habitants en baisse.",
        (E, c, x) => {
          x.usa(-4);
          return "Le communiqué est exact. Il est arrivé après la rumeur.";
        },
      ],
    ],
  },
  {
    k: "prefet",
    t: "Le préfet annonce sa visite. Il vient avec des moyens, et une délégation.",
    c: [
      [
        "L'accueillir",
        "Une équipe occupée huit heures, puis deux équipes de renfort.",
        (E, c, x) => {
          x.pause(1, 8);
          x.plus(2, 12);
          x.tut(2);
          return "Il a tout vu, posé de bonnes questions, et bloqué le parking.";
        },
      ],
      [
        "Lui demander de patienter",
        "Aucune équipe perdue. L'ARS l'apprendra.",
        (E, c, x) => {
          x.tut(-5);
          return "Il a dit qu'il comprenait. Son chef de cabinet a noté l'heure.";
        },
      ],
    ],
  },
  {
    k: "fatigue",
    t: "Une équipe est debout depuis vingt heures. Elle dit que ça va.",
    c: [
      [
        "La relever",
        "Une équipe en moins pendant dix heures.",
        (E, c, x) => {
          x.pause(1, 10);
          x.soi(3);
          return "Ils se sont endormis dans la salle de réunion, sous le plan de l'hôpital.";
        },
      ],
      [
        "Lui demander de tenir encore",
        "Une chance sur deux de la perdre pour de bon.",
        (E, c, x) => {
          x.fat(3);
          if (x.de("fa") < 0.5) {
            x.moins(1);
            x.soi(-4);
            return "Deux arrêts de travail dans la soirée. L'équipe ne reviendra pas.";
          }
          return "Ils ont tenu. Ils vous l'ont fait remarquer.";
        },
      ],
    ],
  },
  {
    k: "rumeur",
    t: (E) =>
      `Une rumeur circule en ville : douze morts. ${E.cs.mo ? `Le chiffre réel est ${E.cs.mo}.` : "Il n'y en a aucun."}`,
    c: [
      [
        "Donner les chiffres exacts, tout de suite",
        "Ce qui est mal parti se saura aussi.",
        (E, c, x) => {
          x.usa(c.hr > 1 ? -1 : 5);
          x.tut(2);
          return "Un seul message, daté, avec un numéro de téléphone. La rumeur s'essouffle.";
        },
      ],
      [
        "Dire que tout est sous contrôle",
        "Si ce n'est pas vrai, quelqu'un le dira.",
        (E, c, x) => {
          if (c.hr && x.de("ru") < 0.7) {
            x.usa(-9);
            return "Un visiteur a publié une photo du couloir. Elle contredit votre phrase, mot pour mot.";
          }
          x.usa(3);
          return "La phrase a tenu jusqu'au lendemain.";
        },
      ],
    ],
  },
  {
    k: "achat",
    m: ["part", "front", "aff"],
    t: "Une entreprise propose du matériel ce soir même, au triple du prix.",
    c: [
      [
        "Acheter",
        "95 000 €. La situation se dégrade moins vite partout.",
        (E, c, x) => {
          x.paye(95);
          x.G(0.74);
          return "Le camion était déjà en route. Le commercial connaît son métier.";
        },
      ],
      [
        "Refuser",
        "Rien à payer. Vos équipes en auraient eu besoin.",
        (E, c, x) => {
          x.soi(-2);
          return "Le même matériel sera en promotion la semaine prochaine.";
        },
      ],
    ],
  },
  {
    k: "double",
    e: 2,
    t: "Une seconde alarme sonne à l'autre bout de l'hôpital. Ce n'est peut-être rien.",
    c: [
      [
        "Envoyer une équipe vérifier",
        "Une équipe en moins pendant huit heures.",
        (E, c, x) => {
          x.pause(1, 8);
          return x.de("al") < 0.5
            ? "Un vrai début d'incident, arrêté à temps."
            : "Une fenêtre mal fermée. L'équipe a pris l'air.";
        },
      ],
      [
        "Rester concentré sur la première",
        "Une chance sur deux que ce soit grave.",
        (E, c, x) => {
          if (x.de("al") < 0.5) {
            x.hausse(17);
            x.fat(3);
            return "C'était sérieux. Il faut maintenant tenir les deux.";
          }
          return "L'alarme s'est tue toute seule.";
        },
      ],
    ],
  },
  {
    k: "greffe",
    si: (E) => B(E, "bloc").length,
    t: "Une patiente attend son opération depuis deux mois. C'est ce matin, ou dans trois semaines.",
    c: [
      [
        "Maintenir l'opération",
        "Une équipe en moins pendant huit heures.",
        (E, c, x) => {
          x.pause(1, 8);
          x.med(4);
          x.usa(2);
          return "Tout s'est bien passé. Elle n'a rien su du reste.";
        },
      ],
      [
        "La reporter",
        "Aucune équipe perdue. Les médecins ne l'oublieront pas.",
        (E, c, x) => {
          x.med(-4);
          x.usa(-2);
          return "Vous l'avez appelée vous-même. Elle a demandé si vous alliez bien.";
        },
      ],
    ],
  },
  {
    k: "repos",
    t: "Une déléguée syndicale rappelle que le repos entre deux postes est obligatoire. Elle a le tableau, et raison.",
    c: [
      [
        "Respecter les repos",
        "Une équipe en moins pendant neuf heures.",
        (E, c, x) => {
          x.pause(1, 9);
          x.soi(4);
          return "Elle est restée pour aider, une fois son propre repos terminé.";
        },
      ],
      [
        "Demander une exception",
        "Rien ne change cette nuit. Les équipes s'en souviendront.",
        (E, c, x) => {
          x.soi(-6);
          x.fat(3);
          return "Le tableau a été photographié.";
        },
      ],
    ],
  },
  {
    k: "voisin",
    si: (E) => !E.duo && !(E.pontF > E.t),
    t: "L'hôpital voisin propose six lits, de l'autre côté du pont.",
    c: [
      [
        "Accepter",
        "Six patients partent. La pression baisse partout.",
        (E, c, x) => {
          x.trans(6);
          x.hausse(-11);
          x.usa(-2);
          return "Le voisin a gardé la facture pour plus tard.";
        },
      ],
      [
        "Garder tout le monde ici",
        "Vos équipes devront suivre.",
        (E, c, x) => {
          x.soi(1);
          return "Personne ne part. Le voisin a insisté, puis raccroché.";
        },
      ],
    ],
  },
  {
    k: "clown",
    t: "Le spectacle de fin d'année du service des enfants de la ville est prévu ce soir, dans votre hall.",
    c: [
      [
        "Le maintenir, dans la cour",
        "Une équipe encadre pendant cinq heures.",
        (E, c, x) => {
          x.pause(1, 5);
          x.usa(4);
          x.soi(3);
          return "Trente enfants ont chanté faux avec beaucoup de conviction. Des soignants ont pleuré, de fatigue surtout.";
        },
      ],
      [
        "L'annuler",
        "Aucune équipe perdue.",
        (E, c, x) => {
          x.usa(-3);
          return "Un roi mage de sept ans a demandé à parler au directeur.";
        },
      ],
    ],
  },
  {
    k: "expert",
    m: ["enq"],
    t: (E) => `Un expert reconnu, joint au téléphone, est certain de lui : ${min(E.cs.S[piste(E)].n)}.`,
    c: [
      [
        "Suivre son avis et agir",
        "Action immédiate, au prix habituel. Il se trompe parfois.",
        (E, c, x) => {
          const i = piste(E);
          if (c.S[i].vu) return "Son avis arrivait trop tard : la piste était déjà traitée.";
          accuse(E, c, i);
          return i == c.ca
            ? "Il avait raison. Il vous le rappellera à chaque congrès."
            : "Il s'est trompé. Il parle maintenant d'un cas très atypique.";
        },
      ],
      [
        "Vérifier d'abord",
        "Aucune dépense. Il se vexe.",
        (E, c, x) => {
          x.med(-2);
          return "Il a proposé de rappeler demain. Personne n'a répondu.";
        },
      ],
    ],
  },
  {
    k: "analyse",
    m: ["enq"],
    t: "Un institut spécialisé peut analyser un prélèvement cette nuit.",
    c: [
      [
        "Payer l'urgence",
        "70 000 €. Un lieu est écarté, ou confirmé.",
        (E, c, x) => {
          x.paye(70);
          const i = c.S.findIndex((s, i) => !s.vu && i != c.ca);
          const s = c.S[i];
          if (!s) return "Le résultat confirme ce que vous saviez.";
          s.vu = 1;
          return `${s.n} : aucune trace. Cette piste est écartée.`;
        },
      ],
      [
        "Attendre le circuit habituel",
        "Rien à payer. Le résultat arrivera après la crise.",
        (E, c, x) => {
          x.hausse(3);
          return "Le prélèvement est parti au courrier de 17 h.";
        },
      ],
    ],
  },
  {
    k: "temoin",
    m: ["cher"],
    t: (E) => `Un témoin est formel : ${min(E.cs.S[temoin(E)].n)}. Il le voit en ce moment même.`,
    c: [
      [
        "Y envoyer tout le monde",
        "Toutes les équipes changent de lieu. Il se trompe une fois sur trois.",
        (E, c, x) => {
          const i = temoin(E);
          for (const e of c.eq) {
            e.p = i;
            e.o = null;
          }
          montre(c);
          return "Tout le monde court dans la même direction. C'est au moins impressionnant.";
        },
      ],
      [
        "Garder le plan de recherche",
        "Vos équipes continuent là où elles sont.",
        (E, c, x) => "Le témoin a répété son histoire à tout l'étage. Elle s'améliore.",
      ],
    ],
  },
  {
    k: "portes",
    m: ["cher"],
    t: "Faut-il fermer toutes les issues de l'île ?",
    c: [
      [
        "Tout fermer",
        "La recherche devient plus simple. Les visiteurs sont retenus, et le disent.",
        (E, c, x) => {
          c.len = 1.7;
          x.usa(-4);
          x.hausse(4);
          return "Une file se forme devant le pont. Elle a élu un porte-parole.";
        },
      ],
      [
        "Laisser ouvert",
        "L'hôpital respire. Les équipes doivent surveiller le pont.",
        (E, c, x) => {
          x.pause(1, 6);
          return "Une équipe compte les sorties. Elle a déjà compté deux fois le même livreur.";
        },
      ],
    ],
  },
  {
    k: "abandon",
    m: ["front"],
    t: (E) => `${E.cs.S[pire(E.cs)].n} est presque perdu. Faut-il s'y accrocher ?`,
    c: [
      [
        "Le laisser, pour sauver les autres",
        "Six jours à moitié capacité. Rien ne passera plus par là.",
        (E, c, x) => {
          const s = c.S[pire(c)];
          s.off = 1;
          s.q = 0;
          c.feu = c.feu.filter((i) => c.S[i] != s);
          c.A = c.A.filter((z) => c.S[z[0]] != s && c.S[z[2]] != s);
          for (const e of c.eq)
            if (c.S[e.p] == s) {
              e.p = c.vo[e.p].find((j) => !c.S[j].off) ?? 0;
              e.o = null;
            }
          arret(E, s, 6, "fermé");
          c.hr++;
          montre(c);
          return `${s.n} : évacué dans le calme. Les équipes se replacent.`;
        },
      ],
      [
        "Tenir",
        "Les équipes restent. Si cela cède, tout ira plus vite.",
        (E, c, x) => {
          x.fat(4);
          x.site(pire(c), -20);
          x.G(1.1);
          return "Ils tiennent. Ils ne savent pas encore si vous aviez raison.";
        },
      ],
    ],
  },
  {
    k: "asile",
    m: ["front"],
    t: "Quarante habitants du quai demandent à s'abriter à l'hôpital.",
    c: [
      [
        "Ouvrir le hall",
        "Une équipe les accueille pendant dix heures.",
        (E, c, x) => {
          x.pause(1, 10);
          x.usa(7);
          return "Ils ont apporté du café. Et deux chiens, trois chats, une perruche.";
        },
      ],
      [
        "Les envoyer au gymnase",
        "Aucune équipe perdue. La ville jugera.",
        (E, c, x) => {
          x.usa(-6);
          return "Le gymnase était fermé. Le gardien habite sur le quai.";
        },
      ],
    ],
  },
  {
    k: "devie",
    m: ["aff"],
    si: (E) => !E.cs.duo,
    t: "Le SAMU propose d'envoyer le prochain convoi plus loin.",
    c: [
      [
        "Accepter",
        "Le prochain convoi sera deux fois plus petit. L'ARS notera que vous étiez dépassé.",
        (E, c, x) => {
          c.moit = 1;
          x.tut(-4);
          x.usa(-2);
          return "Le médecin régulateur oriente vers un autre hôpital, à cinquante minutes.";
        },
      ],
      [
        "Garder les blessés ici",
        "Le convoi arrive entier.",
        (E, c, x) => {
          x.tut(3);
          x.med(2);
          return "Vous avez dit oui. Quelqu'un derrière vous a compté les brancards.";
        },
      ],
    ],
  },
  {
    k: "salle",
    m: ["aff"],
    t: "Des dizaines de personnes attendent des nouvelles debout, dans le couloir des brancards.",
    c: [
      [
        "Ouvrir une salle, avec une cadre et une psychologue",
        "Une équipe occupée huit heures. Le couloir se libère.",
        (E, c, x) => {
          x.pause(1, 8);
          const s = c.S.find((s) => s.n == "Familles");
          if (s) s.q = 0;
          x.usa(5);
          return "Une information par heure, toujours par la même personne.";
        },
      ],
      [
        "Leur demander de patienter",
        "Aucune équipe perdue. Le couloir reste plein.",
        (E, c, x) => {
          x.site(c.S.length - 1, 22);
          x.usa(-4);
          return "Quelqu'un a commencé à lire les noms à voix haute. Ce n'était pas la bonne liste.";
        },
      ],
    ],
  },
  {
    k: "forain",
    m: ["part"],
    t: "Le maire propose le matériel de la fête foraine. Il date un peu.",
    c: [
      [
        "Accepter",
        "Deux unités de plus, si elles fonctionnent. Une chance sur deux.",
        (E, c, x) => {
          if (x.de("fo") < 0.5) {
            x.plus(2);
            x.usa(2);
            return "Tout fonctionne. L'un des appareils joue une musique quand on l'allume.";
          }
          x.hausse(8);
          return "Le premier appareil a fait sauter ce qui tenait encore.";
        },
      ],
      [
        "Remercier, et refuser",
        "Rien ne change. Le maire est vexé.",
        (E, c, x) => {
          x.usa(-3);
          return "Le maire a repris son manège.";
        },
      ],
    ],
  },
  {
    k: "chef",
    m: ["part"],
    t: (E) => `${E.cs.S[pire(E.cs)].n} : on demande à être servi avant tous les autres, par écrit et en gras.`,
    c: [
      [
        "Lui donner la priorité",
        "Son état s'améliore d'un coup. Les autres attendent.",
        (E, c, x) => {
          const i = pire(c);
          x.hausse(7);
          x.site(i, -34);
          x.med(3);
          return "Le reste de l'hôpital a reçu la copie du courriel.";
        },
      ],
      [
        "Garder votre ordre",
        "Rien ne change. Le chef de service s'en plaint.",
        (E, c, x) => {
          x.med(-4);
          x.soi(2);
          return "Il a répondu à tous. Tout le monde a répondu à tous.";
        },
      ],
    ],
  },
];
const pire = (c) => c.S.map((s, i) => [s.off ? -1 : s.q / s.cap + s.p0 / 50, i]).sort((a, b) => b[0] - a[0])[0][1];
/* un avis juste six fois sur dix ; un témoin, deux fois sur trois. Le même tirage tant que la question est posée */
const piste = (E) => {
  const c = E.cs;
  if (c.pi == null) {
    const L = c.S.map((s, i) => i).filter((i) => i != c.ca && !c.S[i].vu);
    c.pi = de(E, "ex") < 0.6 || !L.length ? c.ca : L[Math.floor(de(E, "ey") * L.length)];
  }
  return c.pi;
};
const temoin = (E) => {
  const c = E.cs;
  if (c.te == null) {
    c.te = de(E, "te" + c.t) < 0.66 ? c.ou : Math.floor(de(E, "tf") * c.S.length);
  }
  return c.te;
};
export const COMPLIC = COMPL;
export const choixEn = (c) => c.co && COMPL.find((z) => z.k == c.co.k);
export function tranche(E, i, seul) {
  const c = E.cs,
    C = c && choixEn(c);
  if (!C || c.fini) return null;
  const g = c.G,
    r = C.c[i][2](E, c, outils(E, c));
  c.co = null;
  if (c.G < g) outils(E, c).baisse(c.G / g);
  if (!seul) c.act = 1;
  montre(c);
  note(c, `${C.c[i][0]}. ${r}`);
  return r;
}
function complique(E, c) {
  const F = FAM[c.k],
    h = H(E),
    L = COMPL.filter(
      (z) => (!z.m || z.m.includes(F.m)) && (z.e || 0) <= c.e && (!z.si || z.si(E)) && !(c.cv || []).includes(z.k),
    ),
    r = h.vu.slice(-14),
    N = L.filter((z) => !r.includes(z.k)),
    P = N.length ? N : L;
  if (!P.length) return;
  const z = P.map((z) => [de(E, "co" + z.k) - (z.m ? 0.25 : 0), z]).sort((a, b) => a[0] - b[0])[0][1];
  (c.cv ??= []).push(z.k);
  h.vu.push(z.k);
  if (h.vu.length > 30) h.vu.shift();
  c.co = { k: z.k };
  c.pi = c.te = null;
}

/* ---------- les dégâts : de vrais patients, de vrais bâtiments */
function transferts(E, n, b) {
  const L = E.pats.filter((p) => p.et == "soin" && p.b && (!b || p.b == b) && !p.mort).slice(0, n);
  for (const p of L) M.transfere(E, p, "crise");
  return L.length;
}
function arret(E, s, j, t) {
  const b = E.bats.find((z) => z.id == s.b);
  if (b) {
    b.hs = Math.max(b.hs || 0, E.t + j);
    b.hsT = t || "touché";
  }
}
function degat(E, c, s) {
  const F = FAM[c.k],
    [t0, ef] = F.deg[Math.floor(de(E, "dg" + c.hr) * F.deg.length)];
  c.hr++;
  let t = t0,
    x = outils(E, c);
  for (const [, a, n0] of ef.matchAll(/([A-Z])(\d*)/g)) {
    const n = +n0 || 0,
      b = E.bats.find((z) => z.id == s?.b);
    if (a == "T") transferts(E, n, b?.id);
    if (a == "H" && s) arret(E, s, n);
    if (a == "C") x.paye(Math.round(n * (0.8 + 0.25 * c.e)));
    if (a == "F" && b) b.fat = Math.min(96, b.fat + n);
    else if (a == "F") x.fat(Math.ceil(n / 4));
    if (a == "U") x.usa(-n);
    if (a == "S") x.soi(-n);
    if (a == "A") for (let i = 0; i < n; i++) M.arrive(E, ["bobo", "infection"][i % 2]);
    if (a == "M" && !F.doux) {
      const p =
        (b && E.pats.find((p) => p.b == b.id && p.et == "soin" && !p.mort)) ||
        E.pats.find((p) => p.et == "soin" && p.b && !p.mort);
      if (p && c.mo < 2 + c.e && de(E, "mo" + c.hr) < 0.3 + 0.06 * c.hr) {
        M.deces(E, p, "crise");
        c.mo++;
        x.usa(-3);
        t += ". Un patient est mort";
      } else if (p) {
        p.f = (p.f || 0) + 3;
        t += ". Il est sauvé de justesse, son séjour sera long";
      }
    }
  }
  note(c, `${s ? s.n + " : " : ""}${s ? t : t.replace(/^./, (z) => z.toUpperCase())}.`);
  E.ev.push(["crise", 3, s?.b || 0]);
}

/* ---------- le temps qui passe : la crise attend. Au bout d'un moment sans réponse, les cadres jouent le point */
export const reste = (c) => Math.max(0, ATTENTE - (c.att || 0));
export function pas(E) {
  const c = E.cs;
  if (!c || c.fini) return;
  if (!c.tac) {
    /* une crise commencée avant la version 18 se termine sur ce qui est déjà arrivé */ c.gagne = 1;
    c.A = [];
    c.hi = [];
    return termine(E);
  }
  c.att = (c.att || 0) + Math.max(0, E.t - c.tl) * R;
  c.tl = E.t;
  if (c.att >= ATTENTE * 0.5 && c.rap != c.pn) {
    c.rap = c.pn;
    E.ev.push(["crise", 6]);
  }
  if (c.att >= ATTENTE) {
    cadres(E);
    joue(E, 1);
  }
}
/* les cadres renforcent là où l'on attend le plus, sans voir plus loin */
export function cadres(E) {
  const c = E.cs,
    m = mode(c);
  if (c.pl) return plan(c).robot(E, c.cr, 1);
  for (const e of c.eq) e.o = null;
  for (const [i] of [...c.A].sort((a, b) => c.S[b[0]].q + b[1] - c.S[b[0]].cap - (c.S[a[0]].q + a[1] - c.S[a[0]].cap)))
    if (equipePour(c, i)) ordonne(E, { p: i, a: "renforcer" });
  if (m == "enq") {
    const i = c.S.findIndex((s) => s.vu == 2);
    if (i >= 0) ordonne(E, { p: i, a: "verifier" });
  }
}
/* ---------- le tournant : le point où d'autres ordres auraient évité le plus de dégâts */
export function tournant(c) {
  const m = mode(c);
  let b = null;
  for (const h of c.hi || []) {
    if (!h.ced.length) continue;
    const k = {
        S: h.S.map(([q, off, vu], i) => ({ ...c.S[i], q, off, vu })),
        vo: c.vo,
        A: h.A,
        coupe: h.coupe,
        feu: h.feu,
        preuve: 0,
        ca: c.ca,
        ou: h.ou,
      },
      O = TQ.reflechit(k, m, h.eq, null, 3).filter(Boolean),
      r = TQ.resout(k, m, O),
      g = h.ced.length - r.ced.length;
    if (g > 0 && (!b || g > b.g)) {
      const n = O.find((o) => !h.O.some((z) => z.a == o.a && z.p == o.p && z.v == o.v));
      b = { g, t: h.t, o: n || O[0], n: h.O.length < h.eq.length ? h.eq.length - h.O.length : 0 };
    }
  }
  return b;
}
/* le niveau d'alerte était-il proportionné ? */
export const juste = (c) => {
  if (c.pl) return c.niv && plan(c).noteF(c.cr) == 0 && c.cr.rien < 0.5 ? 1 : 0;
  if (!c.niv && c.hr > 2) return -1;
  const b = c.D < 0.85 ? 0 : c.D < 1.25 ? 1 : 2;
  return c.niv == b || (b == 2 && c.niv == 1 && c.hr < 2) || (b == 1 && c.niv == 0 && !c.hr) ? 0 : c.niv > b ? 1 : -1;
};

/* ---------- finir, et ce qui reste après */
export const NOTES = ["Maîtrisée", "Contenue", "Subie", "Débordée"];
function termine(E) {
  const c = E.cs,
    F = FAM[c.k],
    h = H(E),
    x = outils(E, c);
  if (c.fini) return;
  c.fini = 1;
  c.tf = E.t;
  c.S.forEach((s) => {
    s.u = 0;
  });
  if (!c.pl && ["enq", "cher"].includes(F.m) && !c.gagne) {
    c.hr++;
    note(c, F.ko || `La cause est trouvée trop tard : ${min(c.S[c.ca].n)}. ${c.S[c.ca].ok}`);
    if (F.m == "enq") x.paye(60 + c.e * 30);
  }
  c.g = c.pl ? plan(c).noteF(c.cr) : c.hr == 0 ? 0 : c.hr <= 2 ? 1 : c.hr <= 5 ? 2 : 3;
  c.ju = c.tac ? juste(c) : 0;
  if (c.pl) V.apprends(E, F.not);
  if (c.ju) x.tut(-1);
  else if (c.niv) x.tut(1);
  F.fin?.(E, c);
  const G = c.g,
    k = c.duo ? 1.3 : 1;
  x.usa([5, 2, -3, -7][G] * k);
  x.soi([4, 2, -3, -6][G]);
  x.tut([4, 1, -3, -7][G]);
  if (G == 0 && c.co2) {
    const r = Math.round(c.co2 / 2);
    M.verse(E, r, "L'ARS rembourse la moitié des frais de crise");
    c.rb = r;
  }
  if (G == 0) {
    V.effet(E, "rec", 1.12, 180);
    c.su =
      "Des candidats demandent à rejoindre une maison qui tient. Un huitième de candidatures en plus pendant six mois.";
  } else if (G == 3) {
    V.effet(E, "usa", -4, AN);
    c.su = "La ville en parlera pendant un an. La confiance des habitants reste plus basse.";
  } else if (G == 2) {
    V.effet(E, "fat", 4, 90);
    c.su = "Les équipes sont éprouvées. Il faudra trois mois pour récupérer.";
  }
  /* un choix extrême, ou une crise mal tenue, laisse des traces sur la carte */
  if (c.pl && (c.cr.xt || G > 1)) {
    const X = c.cr.xt,
      b = X?.b && PLANS[c.k] != SRC ? X.b : 0;
    c.sx = SU.nait(E, {
      b,
      n: X ? X.n : Math.max(1, Math.round(c.cr.per / 6)),
      rouge: X ? 1 : 0,
      titre: F.tt?.(E) || F.t,
      garde: F.g,
    });
  }
  h.L.push({
    k: c.k,
    t: Math.floor(E.t),
    g: G,
    ca: F.m == "enq" && !c.pl ? c.S[c.ca].n : "",
    mo: c.mo,
    c: c.co2,
    d: c.duo,
  });
  if (h.L.length > 40) h.L.shift();
  h.der = E.t;
  V.apprends(E, F.not);
  if (c.duo && O) {
    const x = E.duo.cs;
    x.moi = G;
    if (E.tri) {
      x.mh = c.hr;
      x.mp = Math.round(((c.px || 0) / Math.max(1, c.h)) * 10) / 10;
      TR.chacun(E, () => {
        const k = E.duo.k;
        O.envoi(E, { k: "cs", a: "fin", an: x.an, g: G, hr: c.hr, px: x.mp, env: x.E[k] || 0, dev: x.D[k] || 0 });
      });
      solde(E);
      E.ev.push(["crise", 9]);
      return;
    }
    x.mh = c.hr;
    x.mp = Math.round(((c.px || 0) / Math.max(1, c.h)) * 10) / 10;
    O.envoi(E, { k: "cs", a: "fin", an: x.an, g: G, hr: c.hr, px: x.mp, env: x.env, dev: x.dev });
    solde(E);
  }
  E.ev.push(["crise", 9]);
}
/* le joueur a lu le bilan : reste la leçon à tirer */
export function range(E) {
  const c = E.cs;
  if (!c?.fini) return;
  E.cs = null;
  H(E).rx = { k: c.k, g: c.g, e: c.e };
  if (!E.seul) V.pose(E, "cs_rex");
}

/* ---------- une fois par jour : prévenir, puis déclencher */
const saison = (E, k) => FAM[k].si(E);
export function candidats(E) {
  const h = H(E),
    t = E.t;
  return Object.keys(FAM).filter((k) => {
    const F = FAM[k],
      v = h.L.filter((z) => z.k == k).at(-1);
    if (E.duo && F.co) return 0;
    if (v && t - v.t < AN * 4) return 0;
    /* deux crises de suite ne se jouent pas de la même façon */ const d = h.L.at(-1);
    if ((d && FAM[d.k].m == F.m && F.m != "part") || h.L.slice(-2).filter((z) => FAM[z.k].m == F.m).length > 1)
      return 0;
    return saison(E, k) && requis(F.deb.join(" ")).every((z) => existe(E, z));
  });
}
const calme = (E) =>
  !E.cs && !E.inc && !E.nuit && !E.noir && !E.csP && !E.cartes?.some((c) => V.CARTES[c.k]?.crise) && E.argent > -1200;
const ecart = (E) => [135, 112, 92, 80][taille(E)];
export function passe(E, j) {
  if (E.seul) return;
  SU.passe(E);
  const h = H(E),
    an = M.annee(E);
  if (E.cs) {
    if (E.cs.fini && E.t - (E.cs.tf || E.cs.t0) > 40) range(E);
    return;
  }
  if (E.csP && j >= E.csP.t) {
    const k = E.csP.k;
    if (E.inc || E.nuit || E.argent < -1200) {
      E.csP.t = j + 6;
      if (j > E.csP.t0 + 60) E.csP = null;
      return;
    }
    if (k == "rien") {
      E.csP = null;
      return;
    }
    if (!saison(E, k)) {
      E.csP = null;
      h.der = E.t - 60;
      return;
    }
    commence(E, k);
    return;
  }
  if (j < 196 || (an > 5 && !E.duo) || !calme(E) || E.t < (h.der ?? E.criT ?? 60) + ecart(E) || (E.duo && proche(E, j)))
    return;
  if (de(E, "q" + j) > 0.05) return;
  /* un présage sur quatre ne mène à rien : vérifier a toujours un coût */
  const faux = E.t > (h.fx || 0) + 200 && de(E, "fx" + j) < 0.3;
  if (faux) {
    h.fx = E.t;
    E.csP = {
      k: "rien",
      t: j + 16,
      t0: j,
      s: RIEN[(h.nf = (h.nf ?? Math.floor(de(E, "nf") * 7)) + 1) % RIEN.length],
      x: Math.floor(de(E, "fy" + j) * 6),
    };
    V.pose(E, "cs_signe");
    return;
  }
  const L = candidats(E);
  if (!L.length) {
    h.der = E.t - 60;
    return;
  }
  const k = L.map((k) => [FAM[k].po(E) * (0.35 + de(E, "k" + j + k)), k]).sort((a, b) => b[0] - a[0])[0][1];
  E.csP = { k, t: j + 12 + Math.floor(de(E, "dl" + j) * 8), t0: j };
  V.pose(E, "cs_signe");
}
const proche = (E, j) => {
  const an = M.annee(E),
    a = jourC(E, an);
  return Math.abs((j % AN) - a) < 32;
};
/* les présages des fausses alertes ressemblent aux vrais : on emprunte celui d'une famille possible */
const signe = (E) => {
  const p = E.csP;
  if (!p) return "";
  if (p.k != "rien") return FAM[p.k].sg[0];
  const L = Object.keys(FAM).filter(
    (k) =>
      saison(E, k) &&
      !FAM[k].co &&
      requis(FAM[k].sg[0]).every((z) => existe(E, z)) &&
      !H(E).L.some((z) => z.k == k && E.t - z.t < AN),
  );
  return FAM[L[p.x % L.length]]?.sg[0] || "Une odeur bizarre au bout du couloir.";
};
const exige = (E) => 45 + taille(E) * 15;
const LECONS = (E) => {
  const r = H(E).rx;
  return r && FAM[r.k];
};
export const CARTE = {
  cs_signe: {
    t: "Un détail qui ne va pas",
    j: 9,
    d: 2,
    txt: (E) => `${signe(E)} Ce n'est peut-être rien.`,
    c: [
      {
        t: "Faire vérifier",
        e: (E) => `${exige(E)} 000 €. Si c'est sérieux, vous commencez avec de l'avance.`,
        f: (E) => {
          const p = E.csP;
          M.verse(E, -exige(E), "Vérification après un signalement");
          if (!p) return "Le signalement est classé.";
          p.pr = 1;
          if (p.k == "rien") return p.s;
          const F = FAM[p.k];
          return `C'est sérieux. ${F.g} : point faible trouvé. Les équipes le renforcent, sans pouvoir tout éviter.`;
        },
      },
      {
        t: "Tenir une équipe prête, sans chercher",
        e: "Aucune dépense. Une équipe de plus si quelque chose arrive, et de la fatigue dans tous les cas.",
        f: (E) => {
          if (E.csP) E.csP.pr = 2;
          for (const b of E.bats) if (b.s) b.fat = Math.min(96, b.fat + 2);
          return "Une équipe dort sur place, avec ses chaussures.";
        },
      },
      {
        t: "Noter, et passer à la suite",
        e: "",
        f: (E) => (E.csP?.k == "rien" ? `Vous n'y pensez plus. ${E.csP.s}` : "La note rejoint les autres notes."),
      },
    ],
  },
  cs_rex: {
    t: "Après la crise, la leçon",
    j: 14,
    d: 2,
    txt: (E) => {
      const F = LECONS(E),
        r = H(E).rx;
      return F
        ? `${F.t} : ${["tout le monde en parle encore avec fierté", "l'essentiel a tenu", "beaucoup de choses ont cédé", "personne ne veut revivre cela"][r.g]}. Une seule leçon sera financée.`
        : "Une seule leçon sera financée.";
    },
    c: [
      {
        t: "Réparer le point faible",
        e: (E) => {
          const r = H(E).rx,
            F = LECONS(E);
          return `${160 + (r?.e || 0) * 60} 000 €. ${F?.g || "Le point faible"} : ce danger-là sera nettement plus faible, pour toujours.`;
        },
        f: (E) => {
          const r = H(E).rx,
            F = LECONS(E);
          M.investit(E, null, 160 + (r?.e || 0) * 60, "Travaux après une crise");
          if (F) H(E).gu[F.g] = 1;
          return "Les travaux commencent. Personne ne les remarquera, et c'est bon signe.";
        },
      },
      {
        t: "Former une cellule de crise",
        e: "70 000 € par an. Une équipe de plus dans toutes les crises, pendant deux ans.",
        f: (E) => {
          V.effet(E, "dot", -70, AN * 2);
          H(E).eq = Math.max(E.t, H(E).eq || 0) + AN * 2;
          return "Six volontaires, un classeur mince, un numéro unique.";
        },
      },
      {
        t: "Remercier les équipes, et souffler",
        e: "40 000 €. La fatigue recule partout.",
        f: (E) => {
          M.verse(E, -40, "Repos après une crise");
          for (const b of E.bats) if (b.s) b.fat = Math.max(8, b.fat - 7);
          V.conf(E, "soi", 3);
          return "Une journée de repos chacun. La première a été utilisée à dormir.";
        },
      },
    ],
  },
};

/* ---------- la crise commune : même catastrophe, même jour, un seul stock de secours extérieurs */
export const jourC = (E, an) => 112 + Math.floor(V.de1(E, "cj" + an) * 140);
const COMMUNES = ["car", "chlore", "ferry", "tribune", "rail", "nuage", "crue"];
export function commune(E) {
  const an = M.annee(E),
    L = COMMUNES.filter((k) => FAM[k].m == "aff" && ((k != "tribune" && k != "rail") || FAM[k].si(E))),
    K = L.sort((a, b) => V.de1(E, "cx" + a) - V.de1(E, "cx" + b));
  return K[(an - 1) % K.length];
}
/* demander une équipe des pompiers ou du SAMU : elles sont peu nombreuses, et servent aux deux hôpitaux */
export function secours(E) {
  const c = E.cs,
    d = E.duo?.cs;
  if (!c?.duo || c.fini || !d || d.s < 1) return 0;
  d.s--;
  d.pr = (d.pr || 0) + 1;
  c.act = 1;
  outils(E, c).plus(1, 2);
  O.tous(E, { k: "cs", a: "sec", an: d.an });
  note(c, "Les pompiers et le SAMU vous détachent une équipe. Elle manquera ailleurs.");
  return 1;
}
/* à trois : le renfort part vers l'hôpital le plus sous pression, le convoi vers le plus calme */
const vers = (E, s) => {
  const x = E.duo.cs,
    p = (l) => x.et?.[l.k] ?? 50,
    L = E.tri.L;
  return (p(L[1]) - p(L[0])) * s > 0 ? 1 : 0;
};
export function prete(E) {
  if (E.tri && E.duo.cs && !E.duo.cs.ici)
    return TR.avec(E, vers(E, 1), () => {
      const x = E.duo.cs;
      x.ici = 1;
      try {
        const r = prete(E);
        if (r) x.E[E.duo.k] = (x.E[E.duo.k] || 0) + 1;
        return r;
      } finally {
        x.ici = 0;
      }
    });
  const c = E.cs,
    d = E.duo?.cs;
  if (
    !c?.duo ||
    c.fini ||
    !d ||
    d.env ||
    (c.pl ? plan(c).equipes(c.cr) < 1 : c.eq.filter((e) => !(e.ab > c.t)).length < 2)
  )
    return 0;
  c.act = 1;
  outils(E, c).pause(1, 24);
  d.env++;
  O.envoi(E, { k: "cs", a: "env", an: d.an });
  note(c, `Une de vos équipes part aider ${E.duo.lui}.`);
  return 1;
}
export function devie(E) {
  if (E.tri && E.duo.cs && !E.duo.cs.ici)
    return TR.avec(E, vers(E, -1), () => {
      const x = E.duo.cs;
      x.ici = 1;
      try {
        const r = devie(E);
        if (r) x.D[E.duo.k] = (x.D[E.duo.k] || 0) + 1;
        return r;
      } finally {
        x.ici = 0;
      }
    });
  const c = E.cs,
    d = E.duo?.cs;
  if (!c?.duo || c.fini || !d || d.dev > 1) return 0;
  c.act = 1;
  d.dev++;
  outils(E, c).entree(-2);
  O.envoi(E, { k: "cs", a: "dev", an: d.an });
  note(c, `Un convoi est renvoyé vers l'hôpital de ${E.duo.lui}. Le registre du SAMU garde la trace.`);
  return 1;
}
export function recu(E, m) {
  const d = E.duo,
    c = E.cs,
    x = d.cs;
  if (!x || x.an != m.an) {
    (d.csQ ??= []).push(E.tri ? { ...m, f: E.tri.f } : m);
    return;
  }
  const v = c?.duo && !c.fini;
  if (m.a == "sec") {
    x.s = Math.max(0, x.s - 1);
    if (v) note(c, `${d.lui} obtient une équipe des secours. ${x.s ? `Il en reste ${x.s}` : "Il n'en reste aucune"}.`);
  }
  if (m.a == "env") {
    x.recu++;
    if (v) {
      outils(E, c).plus(1, 2);
      note(c, `${d.lui} vous envoie une équipe.`);
    }
  }
  if (m.a == "dev") {
    if (v) {
      outils(E, c).entree(2);
      for (let i = 0; i < 2; i++) M.arrive(E, "bobo", "amb");
      note(c, `Un convoi prévu pour ${d.lui} arrive chez vous. Personne ne vous avait prévenu.`);
    }
  }
  if (m.a == "etat") {
    if (E.tri) x.et[d.k] = m.v;
    else x.et = m.v;
  }
  if (m.a == "fin") {
    if (E.tri) x.L[d.k] = m;
    else x.lui = m;
  }
  solde(E);
}
export function passeC(E, q, an, j) {
  const d = E.duo,
    x = d.cs;
  if (!E.seul && j > 90 && q >= jourC(E, an) && q < jourC(E, an) + 12 && d.csA != an && !E.inc && !E.nuit) {
    if (E.cs) {
      if (E.cs.fini) range(E);
      else if (q < jourC(E, an) + 10) return;
      else E.cs = null;
    }
    d.csA = an;
    E.csP = null;
    commence(E, commune(E), { duo: 1, an });
    const Q0 = (d.csQ || []).filter((m) => m.an == an);
    d.csQ = [];
    for (const m of Q0) TR.avec(E, m.f, () => recu(E, m));
  }
  if (x && !x.fin && E.cs?.duo && !E.cs.fini)
    O.tous(E, { k: "cs", a: "etat", an: x.an, v: Math.round(Math.max(...E.cs.S.map((s) => s.v))) });
  solde(E);
}
/* à trois : ce que chacun a fait pour chacun, puis un seul gagnant */
function solde3(E) {
  const d = E.duo,
    x = d.cs,
    L0 = E.tri.L;
  if (!x || x.fin || x.moi == null || !L0.every((l) => x.L[l.k])) return;
  x.fin = 1;
  const T = [],
    c = (k, v) => V.conf(E, k, v),
    F = (g, h, p) => g * 100 + h * 10 + (p || 0) / 20,
    nE = L0.filter((l) => x.E[l.k]).length,
    rec = L0.filter((l) => x.L[l.k].env),
    dv = L0.reduce((s, l) => s + (x.D[l.k] || 0), 0);
  if (nE) {
    c("usa", 3 + nE);
    c("tut", 3);
    T.push(
      `Vous avez prêté une équipe à ${L0.filter((l) => x.E[l.k])
        .map((l) => l.lui)
        .join(" et ")}. Cela s'est vu`,
    );
  }
  if (rec.length) {
    T.push(`${rec.map((l) => l.lui).join(" et ")} vous ${rec.length > 1 ? "ont" : "a"} prêté une équipe`);
    if (!nE) c("usa", -3);
  }
  if (dv) {
    c("usa", -3 * dv);
    c("tut", -3 * dv);
    T.push("Le registre du SAMU montre les convois que vous avez renvoyés");
  }
  const r = TR.rangs(
    E,
    (k) => (k == E.tri.moi ? -F(x.moi, x.mh, x.mp) : -F(x.L[k].g, x.L[k].hr, x.L[k].px)),
    V.de1(E, "csR" + x.an),
  );
  if (r[0].l < 0) d.bo = (d.bo || 0) + 2;
  T.push(
    `${TR.hopDe(E, r[0].k)} a le mieux tenu, devant ${TR.hopDe(E, r[1].k)} et ${TR.hopDe(E, r[2].k)}. Deux points d'influence pour ${r[0].l < 0 ? "vous" : TR.nomDe(E, r[0].k)}`,
  );
  TR.chacun(E, () => {
    if (x.E[E.duo.k]) O.tenue(E, "aide");
    else O.viole(E, "aide");
  });
  O.dit(E, T.join(". ") + ".");
  E.ev.push(["duo", "suite"]);
}
/* les deux bilans sont connus : la ville compare */
function solde(E) {
  if (E.tri) return solde3(E);
  const d = E.duo,
    x = d.cs,
    l = x?.lui,
    g = x?.moi;
  if (!x || x.fin || !l || g == null) return;
  x.fin = 1;
  const L = [],
    c = (k, v) => V.conf(E, k, v);
  if (x.env && l.env) {
    c("usa", 4);
    c("tut", 4);
    L.push(`Vous vous êtes prêté des équipes. La ville applaudit ${d.hM} et ${d.hL}`);
  } else if (x.env) {
    c("usa", 6);
    c("tut", 3);
    L.push(`Vous avez prêté une équipe, ${d.lui} non. Cela s'est vu`);
  } else if (l.env) {
    c("usa", -3);
    L.push(`${d.lui} vous a prêté une équipe. Vous n'avez rien rendu`);
  }
  if (x.dev) {
    c("usa", -3 * x.dev);
    c("tut", -3 * x.dev);
    L.push("Le registre du SAMU montre les convois que vous avez renvoyés");
  }
  if (l.dev) {
    c("usa", 2);
    L.push(`Le registre montre aussi ceux que ${d.lui} vous a envoyés`);
  }
  /* à dégâts égaux, celui dont les services ont été le moins sous pression l'emporte */ const a =
      g * 100 + x.mh * 10 + (x.mp || 0) / 20,
    b = l.g * 100 + l.hr * 10 + (l.px || 0) / 20;
  if (Math.abs(a - b) > 0.02) {
    if (a < b) d.bo = (d.bo || 0) + 2;
    L.push(
      a < b
        ? `${d.hM} a mieux tenu que ${d.hL} : deux points d'influence`
        : `${d.hL} a mieux tenu que ${d.hM} : deux points pour ${d.lui}`,
    );
  } else L.push("Les deux hôpitaux ont tenu de la même façon");
  if (x.env) O.tenue(E, "aide");
  else O.viole(E, "aide");
  O.dit(E, L.join(". ") + ".");
  E.ev.push(["duo", "suite"]);
}

/* ---------- une conduite automatique, pour les essais : n 0 rien, 1 au plus pressé, 2 attentive */
export function soupcons(c) {
  const m = mode(c);
  if (m == "enq") {
    if (c.preuve) return c.S.map((s, i) => (s.vu == 2 ? 1 : 0));
    const su = c.S.map((s) => (s.vu == 1 ? 0 : 0.15));
    for (const h of [...c.hi, { A: c.A }])
      for (const [i] of h.A)
        c.S.forEach((s, j) => {
          if (s.vu != 1 && (j == i || c.vo[i].includes(j))) su[j] += 0.12;
        });
    return su;
  }
  if (m == "cher") {
    if (c.preuve) return c.S.map((s, i) => (i == c.ou ? 1 : 0));
    const L = c.vo[c.tem].filter((j) => !c.coupe.includes(TQ.lien(c.tem, j)));
    return c.S.map((s, i) => (L.includes(i) ? 1 / L.length : 0));
  }
  return null;
}
export function robot(E, n) {
  const c = E.cs;
  if (!c) return;
  if (c.fini) return range(E);
  if (!c.tac) return pas(E);
  if (c.pl) {
    const avant = c.cr.pr;
    plan(c).robot(E, c.cr, n == 3 ? 1 : n);
    if (!avant && c.cr.pr) blanc(E);
    return void joue(E);
  }
  if (c.co)
    tranche(E, n > 1 ? (["expert", "achat", "double", "temoin", "salle", "voisin"].includes(c.co.k) ? 0 : 1) : 1);
  if (c.fini) return;
  if (n == 3) {
    if (c.hr && !c.niv) alerte(E, 1);
    cadres(E);
    joue(E);
    return;
  }
  if (n == 1) {
    for (const e of c.eq) {
      if (e.o || e.ab > c.t) continue;
      const L = [e.p, ...c.vo[e.p]]
        .filter((i) => !c.S[i].off)
        .sort((a, b) => c.S[b].q / c.S[b].cap - c.S[a].q / c.S[a].cap);
      ordonne(E, { p: L[0], a: "soulager" });
    }
    if (c.t == 2) alerte(E, 1);
  }
  if (n > 1) {
    if (!c.t) {
      prend(E, "prop");
      if (c.D > 0.85) alerte(E, c.D > 1.25 ? 2 : 1);
    }
    if (c.hr > 1) prend(E, "aide");
    if (c.duo && c.hr) secours(E);
    const L = c.eq.filter((e) => !(e.ab > c.t));
    TQ.reflechit(
      c,
      mode(c),
      L.map((e) => e.p),
      soupcons(c),
    ).forEach((o, i) => {
      if (o) L[i].o = o;
    });
  }
  joue(E);
}

export const SAVOIR = {
  cs_signe: [
    "Un signal faible se vérifie",
    "Une crise a souvent été précédée d'un détail que quelqu'un avait remarqué. Vérifier coûte un peu à chaque fois, même pour rien. Les fausses alertes et leurs prix sont des réglages du jeu.",
    "règle de prudence du jeu",
  ],
  cs_oxygene: [
    "Un gaz qui est un médicament",
    "L'oxygène se surveille comme un traitement vital : une réserve, des bouteilles et un ordre de priorité décidé par les médecins. Les vitesses de cette crise sont des réglages du jeu.",
    "règle de prudence du jeu",
  ],
  cs_eau: [
    "Soixante-douze heures d'eau",
    "Un hôpital garde de l'eau en bouteille pour au moins 72 heures, pour les patients et le personnel. La dialyse et la stérilisation s'arrêtent parmi les premières si l'eau manque.",
    "Préfecture de la Gironde et ARS Nouvelle-Aquitaine, doctrine rupture d'eau potable, octobre 2023",
  ],
  cs_ascenseur: [
    "Penser vertical",
    "Un hôpital à étages dépend de ses ascenseurs pour les lits, les repas et le linge. Une panne révèle qui dépend de quoi. Les effets sont des réglages du jeu.",
    "règle de prudence du jeu",
  ],
  cs_telephone: [
    "Quand plus rien ne sonne",
    "Sans téléphone, l'information circule à pied, à heure fixe et par une seule liste. Les effets sont des réglages du jeu.",
    "règle de prudence du jeu",
  ],
  cs_froid: [
    "Regrouper pour chauffer moins",
    "Sans chauffage, il est plus simple de tenir quelques chambres chaudes que tout un bâtiment. Les effets sont des réglages du jeu.",
    "règle de prudence du jeu",
  ],
  cs_legio: [
    "Mille par litre",
    "Dans l'eau chaude d'un hôpital, Legionella pneumophila doit rester sous 1 000 unités par litre aux points d'usage à risque. Pour les patients les plus fragiles, elle doit être indétectable. Le contrôle est régulier, et tout dépassement impose d'agir sans délai.",
    "arrêté du 1er février 2010, article 4",
  ],
  cs_toxi: [
    "Deux malades suffisent",
    "Une toxi-infection alimentaire collective commence à deux cas semblables, rapportés à une même origine alimentaire. Elle se déclare à l'ARS.",
    "code de la santé publique, L. 3113-1 ; Vidal",
  ],
  cs_mono: [
    "Le gaz sans odeur",
    "Chaque année en France, environ 3 000 personnes sont intoxiquées par accident au monoxyde de carbone, et une centaine en meurt. Maux de tête et nausées chez plusieurs personnes au même endroit : aérer, arrêter les appareils, sortir, appeler les secours.",
    "Anses, 23 novembre 2026",
  ],
  cs_lot: [
    "Remonter du patient au flacon",
    "Quand plusieurs patients réagissent mal, on compare ce qu'ils ont reçu, quand et comment. Un seul contre-exemple écarte une piste.",
    "règle de prudence du jeu",
  ],
  cs_crue: [
    "L'eau commence par la technique",
    "À Saint-Affrique, une inondation a coûté 5,4 M€ à l'hôpital, dont 2,3 M€ d'activité perdue. À Lodève, l'imagerie a été noyée sous 60 cm d'eau. Une évacuation se fait au sec, avant.",
    "EPTB Seine Grands Lacs, Le secteur de la santé face au risque d'inondation",
  ],
  cs_nuage: [
    "Rester dedans, couper l'air",
    "Face à un nuage toxique, on ferme portes et fenêtres et on arrête la ventilation. La préfecture dit quand sortir. Dans le jeu, la fumée passe d'un bâtiment à ses voisins.",
    "consignes préfectorales sur le risque industriel",
  ],
  cs_contagion: [
    "Contagieux avant les boutons",
    "Une personne atteinte de rougeole contamine pendant les cinq jours qui précèdent l'éruption, et les cinq suivants. Un vaccin fait dans les 72 heures après le contact peut éviter la maladie. Le virus reste jusqu'à deux heures dans l'air.",
    "DGS-Urgent n° 2025-08",
  ],
  cs_punaises: [
    "La chaleur plutôt que le produit",
    "Entre 2017 et 2022, 11 % des foyers français ont eu des punaises de lit. L'Anses conseille d'abord la chaleur sèche ou la congélation, et déconseille les insecticides au public.",
    "Anses, 2023",
  ],
  cs_disparu: [
    "Chercher, puis prévenir",
    "On cherche dans le service et autour, on donne le signalement aux accès, on prévient la famille et le directeur de garde. En cas de danger grave et imminent, la police ou la gendarmerie est alertée.",
    "ministère de la Santé, ONVS, fiche 39",
  ],
  cs_sanglier: [
    "Un cas pour le directeur de garde",
    "Aucun classeur ne prévoit tout. La méthode reste la même : qualifier, sécuriser, alerter, tracer.",
    "UE 06.11 et garde de direction",
  ],
  cs_valise: [
    "Vingt minutes, ou trois heures",
    "Dans une gare, une équipe avec un chien peut examiner un bagage oublié avant l'appel aux démineurs. Dans certaines villes, leur arrivée demande deux à trois heures. Retrouver le propriétaire reste le plus rapide.",
    "Assemblée nationale, question écrite n° 6407",
  ],
  cs_faux: [
    "La blouse ne prouve rien",
    "Exercer la médecine sans diplôme est un délit. Un badge visible et un répertoire à jour protègent mieux qu'un regard soupçonneux.",
    "code de la santé publique, L. 4161-1 et L. 4161-5",
  ],
  cs_afflux: [
    "Ceux qui marchent arrivent les premiers",
    "Les blessés légers viennent par leurs propres moyens et remplissent l'accueil avant les plus graves. Le directeur peut déclencher le plan blanc, et prévient l'ARS sans délai. Le nombre de convois est un réglage du jeu.",
    "UE 14.01",
  ],
  cs_chlore: [
    "Décontaminer protège l'hôpital",
    "Avant l'entrée, les personnes se déshabillent, enferment leurs vêtements dans un sac étanche et se douchent à part. Cette étape protège d'abord l'établissement et ses soignants.",
    "Cellule nationale de prévention, décontamination, ministère de la Santé",
  ],
};

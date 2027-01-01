/* La ville partagée : cinq quartiers que les deux hôpitaux courtisent, un conseil municipal qui n'aide que le mieux entouré.
   Quartiers, élus et effets sont inventés. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as VI from "./ville.js";
import * as MR from "./maire.js";
import * as EC from "./ecologie.js";
import { pol } from "./politique.js";
import * as TR from "./trio.js";
const AN = 364,
  D = (E) => E.duo || E.riv,
  jour = (E) => Math.floor(E.t),
  eur = (k) => `${Math.round(k)}\u00a0000\u00a0€`;
let O = null;
export const relie = (o) => (O = o);
/* w : ce que le quartier regarde, et combien cela pèse. Chaque raison compare les deux hôpitaux tels qu'ils sont */
export const QUARTIERS = {
  port: {
    t: "Le port",
    x: "6 % de patients en plus",
    el: "Armelle Quillivic, patronne pêcheuse",
    c: "#23479a",
    m: [
      ["vague", 1.06],
      ["prog", 1.06],
    ],
    w: { at: 22, ima: 12, eff: 12, gre: 8, mai: 8 },
  },
  vieille: {
    t: "La vieille ville",
    x: "Confiance des habitants +4",
    el: "Honoré Pinsec, notaire à la retraite",
    c: "#8f1f19",
    m: [["usa", 4]],
    w: { age: 22, tr: 12, usa: 10, mai: 10, eco: 6 },
  },
  campus: {
    t: "Le campus",
    x: "12 % de candidats en plus",
    el: "Zélie Marchetti, étudiante en droit",
    c: "#197754",
    m: [["rec", 1.12]],
    w: { soi: 18, des: 14, med: 10, eco: 14, mai: 4 },
  },
  halles: {
    t: "Les halles",
    x: "200 000 € par an",
    el: "Bastien Lardon, charcutier",
    c: "#b9560f",
    m: [["dot", 200]],
    w: { eff: 20, ma: 14, des: 10, gre: 10, mai: 6 },
  },
  hauts: {
    t: "Les hauts de la ville",
    x: "Fatigue −3, l'air y est bon",
    el: "Marguerite d'Aubrac, qui signe tout",
    c: "#6a3f9c",
    m: [["fat", -3]],
    w: { mat: 20, qua: 14, mor: 8, eco: 14, mai: 4 },
  },
};
/* les raisons. f : la valeur pour un hôpital. s : +1 si plus vaut mieux, −1 si moins vaut mieux. e : l'écart qui donne tout. dit : la mesure en clair */
const dUrg = (v) => {
    const m = Math.round(v * 1440);
    return m < 60 ? `${m} min` : `${(m / 60).toLocaleString("fr", { maximumFractionDigits: 1 })} h`;
  },
  pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
export const RAISON = {
  mai: {
    t: "Ce que dit le maire",
    s: 1,
    b: 0,
    a: 3,
    dit: (v) => (v >= 60 ? "du bien" : v <= 40 ? "du mal" : "rien de précis"),
  },
  gre: { t: "Les grèves de l'année", s: -1, b: 5, dit: (v) => (v ? pl(v, "jour") : "aucune") },
  eco: { t: "L'écologie", s: 1, b: 12, dit: (v) => `${Math.round(v)} sur 100` },
  at: { t: "L'attente aux urgences", s: -1, b: 0.012, dit: dUrg },
  ima: { t: "L'imagerie et la chirurgie", s: 1, b: 1.5, dit: (v) => pl(v, "service") },
  eff: { t: "Les emplois", s: 1, b: 20, a: 2.4, dit: (v) => pl(v, "agent") },
  age: { t: "La gériatrie et la réadaptation", s: 1, b: 1.5, dit: (v) => pl(v, "service") },
  tr: {
    t: "Les patients envoyés ailleurs",
    s: -1,
    b: 0.02,
    dit: (v) => `${(v * 100).toLocaleString("fr", { maximumFractionDigits: 1 })} %`,
  },
  usa: { t: "La réputation", s: 1, b: 0, a: 4, dit: (v) => `${Math.round(v)} sur 100` },
  soi: { t: "Ce que disent les soignants", s: 1, b: 0, a: 4, dit: (v) => `${Math.round(v)} sur 100` },
  des: {
    t: "La desserte",
    s: 1,
    b: 1.2,
    dit: (v) => ["une route", "le bus", "le tramway", "le métro"][v] || "une route",
  },
  med: { t: "Ce que disent les médecins", s: 1, b: 0, a: 4, dit: (v) => `${Math.round(v)} sur 100` },
  ma: { t: "Des factures payées à l'heure", s: 1, abs: 0.12, dit: (v) => (v < 0 ? "en déficit" : "à l'équilibre") },
  mat: { t: "La maternité", s: 1, b: 1.2, dit: (v) => (v ? (v > 1 ? "agrandie" : "ouverte") : "aucune") },
  qua: { t: "La qualité des soins", s: 1, b: 0, a: 3, dit: (v) => `${Math.round(v)} sur 100` },
  mor: { t: "Les affaires et les scandales", s: -1, b: 2, dit: (v) => (v ? pl(v, "affaire") : "aucune") },
};
/* ce que la ville voit d'un hôpital */
export function vu(E) {
  const d = D(E),
    S = (k) => E.bats.filter((b) => b.k == k && b.ok).length,
    n = (k) => E.bats.reduce((m, b) => (b.k == k && b.ok ? Math.max(m, b.niv || 1) : m), 0);
  const e = d.moiS;
  return {
    at: Math.round(E.attU * 1e4) / 1e4,
    ima: S("ima") + S("chir") + S("bloc"),
    eff: E.bats.reduce((s, b) => s + b.s + b.m, 0),
    age: S("ger") + S("smr"),
    tr: e ? Math.round(e.ra * 1e3) / 1e3 : 0,
    usa: Math.round(E.conf.usa),
    soi: Math.round(E.conf.soi),
    des: VI.niv(E),
    med: Math.round(E.conf.med),
    ma: e?.ma || 0,
    mat: n("mat"),
    qua: e ? Math.round(100 - Math.min(90, e.ra * 300 + e.at * 120)) : 80,
    mor: Math.min(6, (d.vus || 0) + (d.scan || 0)),
    mai: Math.round(pol(E).g.maire.r),
    gre: MR.greves(E),
    eco: EC.note(E),
    cam: E.cam?.an == M.annee(E) ? E.cam.v : 0,
  };
}
/* la part de chaque raison, de −1 à 1 */
export function raison(k, a, b) {
  const r = RAISON[k];
  if (a == null || b == null) return 0;
  const v = r.abs ? (a - b) / r.abs : ((a - b) / (a + b + 2 * r.b + 1e-6)) * (r.a || 1.6);
  return Math.max(-1, Math.min(1, v * r.s));
}
const cible = (E, k) => {
  if (E.tri) {
    const a = D(E).vuM;
    if (!a || !E.tri.L.every((l) => l.R?.mq)) return 25;
    return (
      25 +
      E.tri.L.reduce(
        (t, l) => t + Object.entries(QUARTIERS[k].w).reduce((s, [r, w]) => s + w * raison(r, a[r], l.R.mq[r]), 0),
        0,
      ) /
        4
    );
  }
  const a = D(E).vuM,
    b = D(E).R?.mq;
  if (!a || !b) return 25;
  return 25 + Object.entries(QUARTIERS[k].w).reduce((s, [r, w]) => s + w * raison(r, a[r], b[r]), 0) / 2;
};
export const ACT = {
  perm: { t: "Tenir une permanence", c: 30, v: 10, x: "Un café, une chaise, et tous les problèmes du quartier." },
  gestes: {
    t: "Apprendre les gestes qui sauvent",
    c: 15,
    v: 9,
    x: "Sur la place, avec les pompiers. Fatigue +1 pendant deux semaines.",
  },
  promet: {
    t: "Promettre un arrêt de bus",
    c: 0,
    v: 20,
    x: "Gratuit aujourd'hui. Dans quatre mois, il faudra payer 90 000 € ou décevoir.",
  },
  chuchote: {
    t: "Chuchoter au marché",
    c: 0,
    v: 0,
    b: 1,
    x: (E) =>
      `L'autre perd 12 points de soutien ici. Risque que l'on reconnaisse votre voix : ${Math.round(risqueV(E) * 100)} %. Vous perdriez alors 10 points de soutien ici et 1 d'influence, et la rumeur s'arrêterait. Chaque rumeur augmente ce risque pendant trois mois.`,
  },
};
/* plus on chuchote, plus la voix est connue */
const rumeurs = (E) => (D(E).chu || []).filter((t) => E.t - t < 91),
  risqueV = (E) => Math.min(0.95, 0.3 + 0.25 * rumeurs(E).length);
const Q = (E) => (D(E).q ??= Object.fromEntries(Object.keys(QUARTIERS).map((k) => [k, 0]))),
  lui = (E) => D(E).R?.q || {};
/* à trois : l'avance du premier sur le deuxième, positive s'il s'agit du joueur. Un quartier que deux rivaux se disputent n'est à personne */
const tete = (E, k) => {
  const L = TR.rangs(E, (p) => (p == E.tri.moi ? Q(E)[k] || 0 : E.tri.L[TR.lienDe(E, p)].R?.q?.[k] || 0));
  return { p: L[0], e: L[0].v - L[1].v };
};
export const diff = (E, k) => {
    if (E.tri) {
      const { p, e } = tete(E, k);
      return p.l < 0 ? e : -e;
    }
    return (Q(E)[k] || 0) - (lui(E)[k] || 0);
  },
  SEUIL = 8,
  tenus = (E, s = 1) => Object.keys(QUARTIERS).filter((k) => diff(E, k) * s >= SEUIL);
/* le rival qui tient ou dispute le quartier */
export const rival = (E, k) => (E.tri ? Math.max(0, tete(E, k).p.l < 0 ? TR.principal(E) : tete(E, k).p.l) : 0);
const face = (E, k, f) => TR.avec(E, rival(E, k), f);
export function perdQ(E, n, v) {
  const L = Object.keys(QUARTIERS)
    .sort((a, b) => Q(E)[b] - Q(E)[a])
    .slice(0, n);
  for (const k of L) Q(E)[k] -= v;
  O.dit(E, `On raconte en ville comment vous avez obtenu votre projet unique. ${n} quartiers font la moue.`);
}
/* trois points d'influence font pencher un élu, sans attendre */
export const PRIXI = 3;
export function influe(E, k) {
  const d = D(E);
  if (!QUARTIERS[k] || (d.bo || 0) < PRIXI) return null;
  d.bo -= PRIXI;
  Q(E)[k] = Math.min(70, Q(E)[k] + 14);
  return `${QUARTIERS[k].t} : ${QUARTIERS[k].el.split(",")[0]} dit partout du bien de vous. Vous lui devrez un café.`;
}
export const etat = (E) => Object.fromEntries(Object.entries(Q(E)).map(([k, v]) => [k, Math.round(v * 10) / 10]));
/* la raison qui penche le plus dans un sens, en clair */
const plu = (k) => k == "halles" || k == "hauts";
const pesant = (E, k, s) => {
  const a = D(E).vuM,
    b = D(E).R.mq;
  if (!a || !b) return "le terrain";
  const L = Object.entries(QUARTIERS[k].w)
    .map(([r, w]) => [r, w * raison(r, a[r], b[r]) * s])
    .sort((x, y) => y[1] - x[1])[0];
  if (L[1] < 2) return "les visites et les rumeurs";
  const r = L[0],
    z = RAISON[r];
  return `${z.t.replace(/^./, (c) => c.toLowerCase())}, ${z.dit(a[r])} chez vous, ${z.dit(b[r])} en face`;
};

/* pour la fiche ouverte depuis la carte : ce qui penche pour chacun */
export const pese = (E, k) =>
  D(E).vuM && D(E).R?.mq ? `<p>Pour vous : ${pesant(E, k, 1)}. Pour l'autre : ${pesant(E, k, -1)}.</p>` : "";

/* ---------- les demandes : un quartier réclame quelque chose de précis. Le premier des deux qui le tient l'emporte */
const DEM = [
  {
    q: "port",
    t: "Être vu aux urgences en moins de vingt minutes",
    n: 21,
    ok: (E) => E.attU < 20 / 1440 && E.sorties > 200,
    d: "tenu 21 jours de suite",
  },
  {
    q: "port",
    t: "Dix agents de plus, embauchés ici",
    n: 1,
    z: (E) => vu(E).eff,
    ok: (E, z) => vu(E).eff >= z + 10,
    d: "dix postes pourvus de plus",
  },
  {
    q: "vieille",
    t: "Aucun patient envoyé dans une autre ville pendant un mois",
    n: 30,
    z: (E) => E.transf,
    ok: (E, z) => E.transf <= z,
    rz: 1,
    d: "30 jours sans transfert",
  },
  { q: "vieille", t: "Une réputation de 80", n: 14, ok: (E) => E.conf.usa >= 80, d: "tenue 14 jours de suite" },
  {
    q: "campus",
    t: "Des soignants qui conseillent d'y travailler",
    n: 21,
    ok: (E) => E.conf.soi >= 82 && (E.fm || 30) < 34,
    d: "confiance de 82 et fatigue sous 34, 21 jours de suite",
  },
  {
    q: "halles",
    t: "Un résultat positif, et les fournisseurs payés",
    n: 28,
    ok: (E) => (D(E).moiS?.ma ?? 0) > 0.02 && E.argent > 400,
    d: "résultat de plus de 2 % et 400 000 € en caisse, 28 jours de suite",
  },
  {
    q: "halles",
    t: "Quinze agents de plus au marché le matin",
    n: 1,
    z: (E) => vu(E).eff,
    ok: (E, z) => vu(E).eff >= z + 15,
    d: "quinze postes pourvus de plus",
  },
  {
    q: "hauts",
    t: "Un mois sans patient perdu ni drame",
    n: 30,
    ok: (E) => (D(E).moiS?.ra ?? 1) < 0.02,
    d: "moins de 2 % de patients perdus ou transférés, 30 jours de suite",
  },
  {
    q: "campus",
    t: "La confiance des médecins à 75",
    n: 14,
    ok: (E) => E.conf.med >= 75,
    d: "tenue 14 jours de suite",
  },
  {
    q: "hauts",
    t: "Aucune nuit blanche dans les équipes",
    n: 21,
    ok: (E) => (E.fm || 30) < 28,
    d: "fatigue sous 28, 21 jours de suite",
  },
];
const DJ = [40, 112, 196, 268],
  GAIN = 16;
export const demande = (E) => {
  const x = D(E).dq2;
  return x && !x.f ? { ...DEM[x.i], x } : null;
};
function demandes(E, j) {
  const d = D(E),
    q = j % AN,
    i = DJ.indexOf(q),
    n = Math.floor(j / AN) * 4 + i;
  if (i >= 0 && d.dq2?.n != n && j > 30) {
    const r = Math.floor(n / DEM.length),
      L = DEM.map((_, z) => [V.de1(E, "dq" + r + "_" + z), z]).sort((a, b) => a[0] - b[0]),
      x = (d.dq2 = { n, i: L[n % DEM.length][1], s: 0, f: 0 });
    x.z = DEM[x.i].z?.(E);
    O.dit(
      E,
      `${QUARTIERS[DEM[x.i].q].t} ${plu(DEM[x.i].q) ? "demandent" : "demande"} : ${DEM[x.i].t.replace(/^./, (c) => c.toLowerCase())}. Le premier ${TR.mot(E, "des deux", "des trois")} hôpitaux qui le tient gagne le quartier pour un moment.`,
    );
    E.ev.push(["duo", "suite"]);
  }
  const x = d.dq2;
  if (!x || x.f) return;
  if (j >= DJ[x.n % 4] + Math.floor(x.n / 4) * AN + 68) {
    x.f = 3;
    return;
  }
  const K = DEM[x.i];
  if (x.m) return;
  if (K.ok(E, x.z)) x.s++;
  else {
    x.s = 0;
    if (K.rz) x.z = K.z(E);
  }
  if (x.s >= K.n) {
    x.m = 1;
    x.ok = 0;
    O.tous(E, { k: "dqg", n: x.n, t: E.t });
    /* on laisse à l'autre le temps de prouver qu'il était prêt avant */ x.t = E.t;
  }
}
const tranche = (E, moi) => {
  const d = D(E),
    x = d.dq2,
    K = DEM[x.i];
  x.f = moi ? 1 : 2;
  if (moi) {
    Q(E)[K.q] = Math.min(70, Q(E)[K.q] + GAIN);
    O.points(E, 2);
  }
  O.dit(
    E,
    moi
      ? `${QUARTIERS[K.q].t} ${plu(K.q) ? "ont" : "a"} obtenu ce qu'${plu(K.q) ? "ils demandaient" : "il demandait"}, chez vous d'abord. Soutien +${GAIN}, et 2 points d'influence.`
      : `${d.lui} a répondu le premier à la demande : ${QUARTIERS[K.q].t.toLowerCase()} penche${plu(K.q) ? "nt" : ""} vers ${d.hL}.`,
  );
  E.ev.push(["duo", "suite"]);
};

export function modifs(E) {
  if (!D(E).R) return [];
  return tenus(E).flatMap((k) => QUARTIERS[k].m.map(([cle, v]) => ({ cle, v })));
}
export const attend = (E) => Math.max(0, Math.ceil((D(E).qT || 0) - E.t));
export function agit(E, a, k) {
  const A = ACT[a],
    d = D(E);
  if (!A || !QUARTIERS[k] || attend(E) || !M.peutPayer(E, A.c)) return null;
  if (a == "promet" && (d.pro || []).some((z) => z.k == k)) return null;
  M.verse(E, -A.c, `Ville : ${A.t.replace(/^./, (c) => c.toLowerCase())}`);
  d.qT = E.t + 8;
  const n = QUARTIERS[k].t;
  if (a == "chuchote") {
    const r = risqueV(E);
    d.chu = [...rumeurs(E), E.t];
    if (V.de1(E, TR.graine(E) + "mu" + jour(E)) < r) {
      d.pen = (d.pen || 0) + 1;
      Q(E)[k] -= 10;
      V.conf(E, "usa", -1);
      return `${n} : on a reconnu votre voix. Il ne fallait pas commander un café à votre nom. Soutien −10 ici.`;
    }
    O.envoi(E, { k: "mur", q: k });
    return `${n} : la rumeur fait le tour du marché avant vous.`;
  }
  Q(E)[k] = Math.min(60, Q(E)[k] + A.v);
  if (a == "gestes") V.effet(E, "fat", 1, 14);
  else if (a == "perm") d.per = { k, f: E.t + 12 };
  if (a == "promet") (d.pro ??= []).push({ k, t: E.t + 120 });
  return {
    perm: `${n} : quarante personnes, et trois cahiers de doléances. Soutien en hausse.`,
    gestes: `${n} : cent habitants savent masser un mannequin. Les pompiers ont applaudi.`,
    promet: `${n} : l'arrêt de bus est promis. Quelqu'un l'a écrit, avec la date.`,
  }[a];
}
/* un vote sur deux attribue la prochaine ligne de transport ; si la ville est encore trop petite, c'est une ligne de bus directe */
/* seul, la ligne se demande à la mairie (ville.js) : le conseil ne vote que l'argent, le terrain ou une ligne de bus directe */
const ligneDe = (E, s) =>
  !E.duo
    ? 0
    : VI.suivante(E, s) && !VI.travaux(E, s) && VI.habitants(E) >= VI.seuil(E, VI.suivante(E, s))
      ? VI.suivante(E, s)
      : 0;
const PRIX = [
  [
    "la ligne de bus directe",
    (E) => {
      V.effet(E, "usa", 4, 300);
      V.effet(E, "vague", 1.03, 300);
    },
    "Les habitants descendent devant votre porte.",
  ],
  [
    "la subvention annuelle",
    (E) => M.verse(E, E.duo ? 400 : 180, "Subvention de la ville"),
    (E) => `${E.duo ? 400 : 180} 000 € pour la maison choisie.`,
  ],
  [
    "la vente d'un terrain communal",
    (E) => M.verse(E, E.duo ? 380 : 170, "Vente d'un terrain communal"),
    (E) => `${E.duo ? 380 : 170} 000 € vont à la maison choisie.`,
  ],
];
/* à trois : chacun annonce ses soutiens, les trois ordinateurs comptent pareil. Un quartier va à celui qui devance les deux autres */
function vote3(E) {
  const d = D(E),
    v = d.vo,
    t = E.tri;
  if (!t.L.every((l) => l.voL?.[v.n])) return;
  const Y = (k) => (k == t.moi ? v : t.L[TR.lienDe(E, k)].voL[v.n]),
    n = [0, 0, 0],
    seul = (f, s) => {
      const L = TR.rangs(E, f);
      return L[0].v - L[1].v >= s ? L[0].k : -1;
    };
  for (const k in QUARTIERS) {
    const p = seul((j) => Y(j).s[k] || 0, SEUIL);
    if (p >= 0) n[p]++;
  }
  const mp = seul((j) => Y(j).m || 0, MR.PEN);
  if (mp >= 0) n[mp]++;
  if (v.n % 2) {
    for (let k = 0; k < 3; k++) n[k] += Y(k).p || 0;
    const P = [0, 1, 2].map((s) => VI.prevu(E, s)),
      m = Math.min(...P);
    if (P.some((x) => x > m))
      P.forEach((x, k) => {
        if (x == m) n[k]++;
      });
  }
  const m = Math.max(...n),
    T = [0, 1, 2].filter((k) => n[k] == m),
    g = T.length > 1 ? TR.rangs(E, (k) => (T.includes(k) ? Y(k).e : -1e9), V.de1(E, "vt" + v.n))[0].k : T[0],
    moi = g == t.moi,
    P = PRIX[rg(v.n)];
  for (const l of t.L) l.voL = {};
  d.vo = 0;
  const deja = VI.lignesDe(E).find((x) => x.vo == v.n),
    L = v.n % 2 ? (deja ? deja.n : ligneDe(E, g)) : 0;
  if (L && !deja) VI.ouvreLigne(E, g, v.j ?? jour(E), v.n);
  else if (!L && moi) P[1](E);
  if (v.p && !moi) M.verse(E, VI.PRIXCO, "Cofinancement rendu par la ville");
  O.dit(
    E,
    `Conseil municipal, ${L ? "la ligne de transport" : P[0]}. ${T.length > 1 ? "Égalité des voix. Le maire tranche pour l'hôpital en retard : c'est" : "C'est"} pour ${TR.hopDe(E, g)}. ${moi ? (L ? `${VI.LIGNES[L].t} arrive dans ${Math.round(VI.LIGNES[L].j / 7)} semaines. ` : V.texte(P[2], E) + " ") : v.p ? "Vos 250 000 € sont rendus. " : ""}Les voix : ${n[t.moi]} pour vous, ${t.L.map((l) => `${n[l.k]} pour ${l.lui}`).join(", ")}${mp >= 0 ? `, celle du maire comprise, qui va à ${TR.hopDe(E, mp)}` : ""}.`,
  );
  E.ev.push(["duo", "suite"]);
}
function vote(E) {
  if (E.tri) return vote3(E);
  const d = D(E),
    v = d.vo,
    y = d.voL?.[v.n];
  if (!y) return;
  d.voL = {};
  d.vo = 0;
  let a = 0,
    b = 0;
  for (const k in QUARTIERS) {
    const g = (v.s[k] || 0) - (y.s[k] || 0);
    if (g >= SEUIL) a++;
    if (-g >= SEUIL) b++;
  }
  /* le maire compte comme un quartier, selon sa couleur */ const mp = (v.m ?? 0) - (y.m ?? v.m ?? 0),
    mai = mp >= MR.PEN ? 1 : mp <= -MR.PEN ? -1 : 0;
  if (mai > 0) a++;
  if (mai < 0) b++;
  /* à égalité, le maire tranche pour l'hôpital le plus en retard */
  if (v.n % 2) {
    a += v.p || 0;
    b += y.p || 0;
    /* l'hôpital le moins bien desservi part avec un quartier d'avance */ const x = retard(E);
    if (x > 0) a++;
    if (x < 0) b++;
  }
  const P = PRIX[rg(v.n)],
    moi = a != b ? a > b : v.e != y.e ? v.e > y.e : V.de1(E, "vt" + v.n) < 0.5 == !!d.hote;
  const s = moi ? VI.site(E) : 1 - VI.site(E),
    deja = VI.lignesDe(E).find((x) => x.vo == v.n),
    L = v.n % 2 ? (deja ? deja.n : ligneDe(E, s)) : 0;
  if (L && !deja) VI.ouvreLigne(E, s, v.j ?? jour(E), v.n);
  else if (moi) P[1](E);
  if (v.p && !moi) M.verse(E, VI.PRIXCO, "Cofinancement rendu par la ville");
  const eg = a == b ? `Égalité des quartiers. Le maire tranche pour l'hôpital en retard : ` : "";
  O.dit(
    E,
    `Conseil municipal, ${L ? "la ligne de transport" : P[0]}. ${eg}${moi ? `c'est pour ${d.hM}. ${L ? `${VI.LIGNES[L].t} arrive dans ${Math.round(VI.LIGNES[L].j / 7)} semaines.` : V.texte(P[2], E)}` : `c'est pour ${d.hL}.${v.p ? " Vos 250 000 € sont rendus." : ""}`} ${a} ${a > 1 ? "quartiers" : "quartier"} pour vous, ${b} pour ${d.lui}${mai ? `, dont la voix du maire pour ${mai > 0 ? "vous" : d.lui}` : ""}.`
      .replace("santé. c'", "santé. C'")
      .replace(/\. c'est/, ". C'est"),
  );
  E.ev.push(["duo", "suite"]);
}
export const RECU = {
  dqg(E, m) {
    const d = D(E),
      x = d.dq2;
    if (!x || x.n != m.n) return;
    /* à trois, l'affaire peut être déjà réglée avec l'autre rival : il faut quand même répondre */ if (E.tri) {
      const moi = x.f == 1 || (!x.f && !!x.m && (x.t < m.t || (x.t == m.t && !!d.hote)));
      O.envoi(E, { k: "dqr", n: m.n, g: moi ? 0 : 1 });
      if (!x.f && !moi) tranche(E, 0);
      return;
    }
    if (x.f) return;
    const moi = !!x.m && (x.t < m.t || (x.t == m.t && !!d.hote));
    O.envoi(E, { k: "dqr", n: m.n, g: moi ? 0 : 1 });
    tranche(E, moi);
  },
  dqr(E, m) {
    const x = D(E).dq2;
    if (!x || x.n != m.n || x.f) return;
    if (E.tri && m.g) {
      x.ok |= 1 << E.tri.f;
      if (x.ok != 3) return;
    }
    tranche(E, !!m.g);
  },
  mur(E, m) {
    if (!QUARTIERS[m.q]) return;
    const q = Q(E);
    q[m.q] = Math.max(-20, q[m.q] - 12);
    O.dit(E, `${QUARTIERS[m.q].t} : on raconte des choses sur votre hôpital. Votre soutien baisse.`);
  },
  vote(E, m) {
    (D(E).voL ??= {})[m.n] = { s: m.s, e: m.e, p: m.p ? 1 : 0, m: m.m };
  },
};
export function passe(E) {
  const d = D(E),
    j = jour(E),
    qj = j % AN,
    q = Q(E);
  if (d.qJ == j) return;
  d.qJ = j;
  d.vuM = vu(E);
  d.tq = tenus(E).length - tenus(E, -1).length;
  /* une permanence ou une rumeur s'oublient en quelques mois : le quartier revient à ce qu'il voit */ for (const k in q)
    q[k] += (cible(E, k) - q[k]) * 0.014;
  if (TR.liens(E).every((l) => l.R))
    for (const k in QUARTIERS)
      face(E, k, () => {
        const d = D(E);
        const o = diff(E, k) >= SEUIL ? 1 : diff(E, k) <= -SEUIL ? -1 : 0,
          x = (d.qo ??= {}),
          av = x[k] ?? 0;
        if (o == av) return;
        /* une hésitation d'un jour n'est pas une prise */ if ((d.qh ??= {})[k]?.o != o) {
          d.qh[k] = { o, j };
          return;
        }
        if (j - d.qh[k].j < 4) return;
        x[k] = o;
        const w = pesant(E, k, o || -av);
        if (o)
          O.dit(
            E,
            o > 0
              ? `${QUARTIERS[k].t} ${plu(k) ? "choisissent" : "choisit"} ${d.hM}. Ce qui a pesé : ${w}. ${QUARTIERS[k].x}.`
              : `${QUARTIERS[k].t} ${plu(k) ? "choisissent" : "choisit"} ${d.hL}. Ce qui a pesé : ${w}.`,
          );
        else if (av > 0)
          O.dit(E, `${QUARTIERS[k].t} ${plu(k) ? "hésitent" : "hésite"} de nouveau. Ce qui a pesé : ${w}.`);
        E.ev.push(["duo", "suite"]);
      });
  demandes(E, j);
  const p = (d.pro || []).find((z) => z.t <= E.t);
  if (p && !d.proX) {
    d.proX = p;
    d.pro = d.pro.filter((z) => z != p);
    V.pose(E, "duo_promesse");
  }
  if (qj == 136 || qj == 276)
    O.dit(
      E,
      `Dans deux semaines, le conseil municipal attribue ${lot(E, nv(j + 14))} à un seul hôpital. Il regardera quel quartier soutient qui.${nv(j + 14) % 2 ? " Cofinancer la ligne compte comme un quartier de plus." : ""}`,
    );
  if ((qj == 150 || qj == 290) && d.voJ != j) {
    d.voJ = j;
    d.vo = {
      n: nv(j),
      s: etat(E),
      e: Math.round((E.tri ? E.tri.L.reduce((s, l) => s + (l.ec || 0), 0) / 2 : d.ec || 0) * 10) / 10,
      j,
      p: d.cof == nv(j) ? 1 : 0,
      m: MR.penchant(E),
    };
    O.tous(E, { ...d.vo, k: "vote" });
  }
  if (d.vo) vote(E);
}
const nv = (j) => Math.floor(j / AN) * 2 + (j % AN > 200 ? 1 : 0);
/* un numéro pair : l'argent ou le terrain ; un numéro impair : la ligne */
const rg = (n) => (n % 2 ? 0 : 1 + ((n / 2) % 2));
const lot = (E, n) =>
  n % 2
    ? VI.LIGNES.some((l, i) => i && [0, 1, 2].slice(0, TR.nombre(E)).some((s) => ligneDe(E, s) == i))
      ? "la prochaine ligne de transport"
      : PRIX[0][0]
    : PRIX[rg(n)][0];
export const prochain = (E) => {
  const q = jour(E) % AN,
    c = q < 150 ? 150 : q < 290 ? 290 : 514,
    n = nv(jour(E) - q + c);
  return { n: c - q, i: n, t: lot(E, n) };
};
const retard = (E) =>
  !E.duo
    ? 0
    : E.tri
      ? ((P) => (P.some((x) => x > P[E.tri.moi]) && P[E.tri.moi] == Math.min(...P) ? 1 : 0))(
          [0, 1, 2].map((s) => VI.prevu(E, s)),
        )
      : VI.prevu(E, 1 - VI.site(E)) - VI.prevu(E, VI.site(E));
/* cofinancer : une fois par vote sur une ligne, rendu si la ligne va en face */
export const cofinance = (E) => {
  const d = D(E),
    c = prochain(E);
  if (!(c.i % 2) || d.cof == c.i || !M.peutPayer(E, VI.PRIXCO)) return null;
  d.cof = c.i;
  M.verse(E, -VI.PRIXCO, "Cofinancement d'une ligne de transport");
  return "Le conseil municipal a reçu votre participation. Elle comptera comme un quartier.";
};
export const CARTE = {
  duo_promesse: {
    t: "L'arrêt de bus promis",
    j: 10,
    d: 1,
    txt: (E) => {
      const p = D(E).proX;
      return `${QUARTIERS[p?.k]?.t || "Le quartier"} ${p && plu(p.k) ? "attendent" : "attend"} l'arrêt de bus depuis quatre mois. ${QUARTIERS[p?.k]?.el || "Un élu"}, a gardé le papier où vous l'aviez promis.`;
    },
    c: [
      {
        t: "Tenir la promesse",
        e: "90 000 €. Le quartier vous reste fidèle.",
        f: (E) => {
          const d = D(E),
            k = d.proX.k;
          d.proX = 0;
          M.verse(E, -90);
          Q(E)[k] = Math.min(60, Q(E)[k] + 8);
          return "L'arrêt est inauguré. Le bus aussi est venu, avec six minutes de retard.";
        },
      },
      {
        t: "Expliquer que c'est compliqué",
        e: "Gratuit. Le quartier vous tourne le dos.",
        f: (E) => {
          const d = D(E),
            k = d.proX.k;
          d.proX = 0;
          Q(E)[k] -= 30;
          V.conf(E, "usa", -2);
          return "Vous avez parlé vingt minutes. Un panneau « arrêt de bus » a été posé devant chez vous, la nuit.";
        },
      },
    ],
  },
};
/* l'écran */
export function ecran(E, sel) {
  const d = D(E),
    n = attend(E),
    c = prochain(E),
    k = QUARTIERS[sel] ? sel : "port",
    K = QUARTIERS[k],
    df = diff(E, k);
  return `<p class="gr"><b>Conseil municipal dans ${c.n} ${c.n > 1 ? "jours" : "jour"}.</b> Il attribue ${c.t} à l'hôpital qui tient le plus de quartiers. La voix du maire compte comme un quartier.</p>${E.duo && jour(E) % AN > 60 && jour(E) % AN < 120 ? `<button class="co3" data-du="souf" ${MR.peutSouffler(E) ? "" : "disabled"}><strong>${d.soA == M.annee(E) ? "La question est partie" : "Souffler une question à un élu"}</strong><b>${MR.SOUF} points d'influence</b><span>Au conseil de surveillance de ${d.hL}, un élu votera sans doute contre son compte. Il ne saura pas qui l'a écrite.</span></button>` : ""}${c.i % 2 ? `<button class="co3" data-du="cof:x" ${d.cof == c.i || !M.peutPayer(E, VI.PRIXCO) ? "disabled" : ""}><strong>${d.cof == c.i ? "Ligne cofinancée" : "Cofinancer la ligne"}</strong><b>${eur(VI.PRIXCO)}</b><span>Compte comme un quartier de plus à ce vote. La somme est rendue si la ligne va en face.</span></button>${retard(E) ? `<p>L'hôpital le moins bien desservi part avec un quartier d'avance : ${retard(E) > 0 ? "c'est vous" : "c'est " + d.lui}.</p>` : ""}` : ""}<div class="qv">${Object.entries(
    QUARTIERS,
  )
    .map(([z, q]) => {
      const v = diff(E, z);
      return `<button data-du="qu:${z}" aria-pressed="${z == k}" style="--q:${v >= SEUIL ? "#23479a" : v <= -SEUIL ? "#c22d25" : "#77756e"}"><b>${q.t}</b><span>${v >= SEUIL ? "avec vous" : v <= -SEUIL ? "avec " + face(E, z, () => D(E).lui) : "hésite"}</span></button>`;
    })
    .join("")}</div>
 <h3>${K.t}</h3><p>${K.el}. ${Math.abs(df) < SEUIL ? `Il hésite : ${Math.abs(Math.round(df))} ${Math.abs(Math.round(df)) > 1 ? "points" : "point"} d'écart, il en faut ${SEUIL}.` : df > 0 ? `Avec vous, ${Math.round(df)} points d'avance.` : `Avec ${face(E, k, () => D(E).lui)}, ${Math.round(-df)} points d'avance.`} Il donne à qui le tient : ${K.x.replace(/^./, (x) => x.toLowerCase())}.</p>
 ${
   d.vuM && d.R?.mq
     ? `<div class="rs"><b>Ce que le quartier regarde</b><b>Vous</b><b>${d.lui}</b>${Object.entries(K.w)
         .map(([r]) => {
           const z = RAISON[r],
             a = d.vuM[r],
             b = d.R.mq[r],
             v = raison(r, a, b);
           return `<span>${z.t}</span><span class="${v > 0.04 ? "g" : ""}">${z.dit(a)}</span><span class="${v < -0.04 ? "l" : ""}">${z.dit(b)}</span>`;
         })
         .join("")}</div>`
     : ""
 }
 ${(() => {
   const q = demande(E);
   return q && q.q == k
     ? `<p class="gr"><b>Le quartier demande : ${q.t.toLowerCase()}.</b> Condition : ${q.d}.${q.n > 1 ? ` Vous en êtes à ${q.x.s} jour${q.x.s > 1 ? "s" : ""}.` : ""} Le premier ${TR.mot(E, "des deux", "des trois")} gagne ${GAIN} points de soutien et 2 points d'influence.</p>`
     : q
       ? `<p>Une demande est en cours dans un autre quartier : <button class="ln" data-du="qu:${q.q}">${QUARTIERS[q.q].t.toLowerCase()}</button>.</p>`
       : "";
 })()}
 <button class="co3" data-du="influe:${k}" ${(d.bo || 0) < PRIXI ? "disabled" : ""}><strong>Demander à l'élu du quartier</strong><b>${PRIXI} points d'influence</b><span>Soutien +14 tout de suite. Vous avez ${Math.floor(d.bo || 0)} points d'influence.</span></button>
 ${n ? `<p><b>Prochaine action en ville dans ${n} ${n > 1 ? "jours" : "jour"}.</b></p>` : ""}${Object.entries(ACT)
   .map(
     ([a, A]) =>
       `<button class="co3" data-du="ville:${a}:${k}" ${n || !M.peutPayer(E, A.c) || (a == "promet" && (d.pro || []).some((z) => z.k == k)) ? "disabled" : ""}><strong>${A.t}</strong><b>${A.c ? eur(A.c) : "Gratuit"}</b><span>${typeof A.x == "function" ? A.x(E) : A.x}</span>${A.v ? `<em>Soutien +${A.v}</em>` : ""}</button>`,
   )
   .join("")}`;
}

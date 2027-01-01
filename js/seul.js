/* Le jeu à un joueur a aussi sa rivalité : la clinique d'en face, dirigée par Édouard de Kergoat (gens.js).
   E.riv a la même forme que E.duo, pour ce qui se compare : classement de l'année, voies et projets uniques, quartiers, conseil municipal, situations communes, défis, grève nationale, appels à projets.
   Ici, un automate répond à la place du second joueur. Pas de coups bas, pas de négociation, pas de carte commune : il faudrait un vrai directeur en face.
   Ses résultats sont une courbe simple, plus ou moins forte selon qui a gagné l'année d'avant. Réglages du jeu. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as RV from "./rivaux.js";
import * as MA from "./mairie.js";
import * as PG from "./partage.js";
import * as VO from "./filieres.js";
import * as CX from "./annee.js";
import * as CQ from "./clinique.js";
import * as QA from "./quartiers.js";
/* les gestes communs à toutes les parties, donnés par duo.js au démarrage */
let O = null;
export const relie = (o) => (O = o);
const AN = 364,
  lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  jour = (E) => Math.floor(E.t),
  de = (E, s) => V.de1(E, "kg" + s);
export const LUI = "Kergoat",
  ELLE = "clinique d'en face";
const naitre = (E) => {
  const q = jour(E) % AN,
    an = M.annee(E);
  E.riv = {
    seul: 1,
    hote: 1,
    moi: "Vous",
    lui: LUI,
    hM: "hôpital de Port-Clair",
    hL: ELLE,
    R: null,
    prud: 1,
    vig: 0,
    fait: {},
    pac: {},
    pal: [],
    af: [],
    out: [],
    n: 0,
    lu: 0,
    J: [],
    f: 0.92,
    vn: {},
    regA: E.t < 30 ? 1 : q < 182 ? an : an + 1,
    j0: jour(E),
    sin: -1,
  };
  /* une partie déjà commencée ne reçoit pas les situations des années passées */ if (E.t >= 30)
    E.riv.sin = Math.floor(E.t / AN) * 7 + [28, 96, 128, 160, 222, 262, 322].filter((d) => d <= q).length - 1;
};

/* ---------- ce que l'on voit de la clinique */
/* elle ne peut pas exceller partout non plus : sept niveaux au plus */
const SUITE = ["spec", "parc", "spec", "spec", "rech", "parc", "prox"];
const niveaux = (E, d) => {
  const n = {};
  let k = Math.min(SUITE.length, Math.floor((E.t - (d.j0 > 30 ? d.j0 - 240 : 60)) / (250 / d.f)));
  for (const v of SUITE.slice(0, Math.max(0, k))) n[v] = (n[v] || 0) + 1;
  for (const u in d.un || {}) if (d.un[u].o == "l") n[VO.UNI[u].v] = 4;
  return n;
};
function portrait(E, d) {
  const a = E.t / AN,
    f = d.f,
    y = Math.min(a, 8),
    so =
      lim(700 + 430 * y, 0, 2900) * f * (0.94 + 0.12 * de(E, "s" + Math.floor(E.t / 28))) * (CQ.fermee(E) ? 0.82 : 1),
    ra = 0.085 / f,
    at = 0.03 / f,
    fa = 35 / f,
    soi = lim(58 * f, 20, 90),
    ec = lim((5 + 8 * y) * f, 0, 90),
    ma = 0.035 * f * (0.6 + 0.8 * de(E, "m" + M.annee(E))),
    n = d.vn,
    q = d.R?.q || Object.fromEntries(Object.keys(MA.QUARTIERS).map((k) => [k, 0])),
    usa = lim(54 * f + 6 - (CQ.fermee(E) ? 5 : 0) + 2 * CQ.elleA(E).length, 20, 92);
  return {
    t: E.t,
    X: { so, tr: so * ra, pa: 0, gr: 0, at, soi, fa, ma },
    usa,
    med: lim(64 * f, 20, 92),
    tut: lim(56 * f, 20, 92),
    soi,
    fa,
    lits: Math.round(50 + 22 * y),
    eff: Math.round(80 + 38 * y),
    ch: [],
    q,
    vo: {
      n,
      sp: "coeur",
      q: Object.fromEntries(
        Object.keys(n)
          .filter((v) => n[v])
          .map((v) => [v, [Math.round(d.qaS?.[v] ?? 80), d.qaO?.[v] != null ? 1 : 0]]),
      ),
    },
    rg: 0,
    z: { ar: 0, vig: 0, cp: 0 },
    mq: {
      at,
      ima: 3,
      eff: Math.round(80 + 38 * y),
      age: y > 2 ? 1 : 0,
      tr: 0.07 / f,
      usa: Math.round(usa),
      soi: Math.round(soi),
      des: 1,
      med: Math.round(64 * f),
      ma,
      mat: 0,
      qua: Math.round(lim(76 * f, 30, 95)),
      mor: 0,
      mai: 48,
      gre: 1,
      eco: ec,
      cam: 0,
    },
    k: {
      so: Math.round(so * 10) / 10,
      ra,
      at,
      fa,
      soi,
      va: 0.07 / f,
      ma,
      vq: d.R ? MA.tenus(E, -1).length : 0,
      ec,
      vp: VO.KV.map((v) => {
        const z = n[v] || 0;
        return (
          (z && d.qaO?.[v] == null ? VO.PTSN[Math.min(z, 5)] : 0) +
          (d.qaP?.[v] ? VO.PTSN[Math.min(3, VO.niv(E, v))] / 2 : 0)
        );
      }),
      cx: CX.epreuve(E),
      am: d.amK?.an == M.annee(E) ? d.amK.k : 0,
      aw: 10,
    },
  };
}

/* ---------- ses réponses. Chacune attend un peu : personne ne répond dans la seconde */
const plus = (E, d, j, m) => (d.at ??= []).push({ j: E.t + j, m }),
  recu = (E, m) => O.message(E, m);
const lit = (E, d, m) => {
  const j = jour(E);
  if (m.k == "defi") plus(E, d, 2, de(E, "d" + j) < 0.78 ? { k: "doui", m: m.m, s: m.s } : { k: "dnon" });
  else if (m.k == "doui") {
  } else if (m.k == "dval") {
    const F = RV.DEFI[d.de?.m];
    if (F)
      recu(E, {
        k: "dval",
        v: Math.max(
          0,
          Math.round(
            F.m > 0 ? m.v * (0.74 + 0.46 * de(E, "v" + j)) * d.f : (m.v * (1.32 - 0.56 * de(E, "v" + j))) / d.f,
          ),
        ),
      });
  } else if (m.k == "nat") recu(E, { k: "nat", an: m.an, p: Math.round((9 + 24 * de(E, "n" + m.an)) / d.f) });
  else if (m.k == "susp") recu(E, { k: "suspok" });
  else if (m.k == "dqg") recu(E, { k: "dqr", n: m.n, g: 1 });
  else if (m.k == "mur") {
    const q = d.R?.q;
    if (q) q[m.q] = Math.max(-20, q[m.q] - 12);
  } else if (m.k == "raid") {
    const S = (d.qaS ??= {});
    S[m.v] = (S[m.v] ?? 80) - 34 / d.f;
    const n = `${QA.QUA[m.v].t.replace(/^./, (c) => c.toLowerCase())}`;
    if (S[m.v] <= 0) {
      S[m.v] = 0;
      (d.qaO ??= {})[m.v] = E.t;
      recu(E, { k: "qpris", v: m.v, r: 1 });
    } else if (S[m.v] < 40)
      O.ditA(E, `À la clinique, ${n} a éteint la moitié de ses lumières. Encore un effort, et il change d'enseigne.`);
  } else if (m.k == "grogne") {
    const q = d.R?.q;
    if (q)
      for (const k of Object.keys(q)
        .sort((a, b) => q[b] - q[a])
        .slice(0, 3))
        q[k] -= 10;
  } else if (m.k == "vote")
    recu(E, {
      k: "vote",
      n: m.n,
      s: Object.fromEntries(Object.entries(d.R?.q || {})),
      e: 0,
      p: 0,
      m: 46 + Math.round(de(E, "mv" + m.n) * 12),
    });
  else if (m.k == "uni" && !d.un?.[m.u]?.l && de(E, "u" + m.u + j) < 0.3 + 0.08 * M.annee(E))
    plus(E, d, 16, {
      k: "uni",
      u: m.u,
      t: E.t + 16,
      f: Math.round((74 + 7 * M.annee(E) + 26 * de(E, "uf" + j)) * d.f),
    });
  else if (m.k == "an") {
    recu(E, { k: "an", an: m.an, X: { ...m.X } });
    const p = d.pal.at(-1);
    if (p) {
      const r = p.moi / Math.max(1, p.lui);
      d.f = lim(d.f + (r > 1 ? Math.min(0.12, 0.04 + 0.2 * (r - 1)) : -Math.min(0.2, 0.05 + 0.35 * (1 - r))), 0.6, 1.4);
      d.gaD = 0;
    }
  }
};

export function passe(E) {
  if (E.duo || (!E.riv && E.t < 2)) return;
  if (!E.riv) naitre(E);
  const d = E.riv,
    j = jour(E),
    an = M.annee(E),
    q = j % AN;
  d.R = portrait(E, d);
  /* les quartiers regardent aussi la clinique, avec les mêmes raisons */
  if (d.vuM)
    for (const k in d.R.q) {
      const c =
        25 + Object.entries(MA.QUARTIERS[k].w).reduce((s, [r, w]) => s + w * MA.raison(r, d.R.mq[r], d.vuM[r]), 0) / 2;
      d.R.q[k] += (c - d.R.q[k]) * 0.014;
    }
  if (j % 34 == 17) {
    const K = Object.keys(d.R.q),
      k = K[Math.floor(de(E, "pv" + j) * K.length)];
    d.R.q[k] = Math.min(60, d.R.q[k] + 9 * d.f);
  }
  /* elle se spécialise */
  const N = niveaux(E, d);
  for (const v in N)
    if (N[v] > (d.vn[v] || 0)) {
      const n = N[v],
        av = d.vn[v] || 0;
      if (n == 4 && av < 4 && !Object.values(d.un || {}).some((u) => u.o == "l")) continue;
      d.vn[v] = n;
      if (E.t > d.j0 + 3 && n < 4) recu(E, { k: "voie", v, n, sp: "coeur" });
    }
  const u = "u_coeur";
  if (
    (d.vn.spec || 0) >= 3 &&
    !d.un?.[u]?.l &&
    !d.un?.[u]?.o &&
    E.t > 4 * AN &&
    (E.t > 6 * AN || (d.pal.at(-1)?.moi || 0) >= (d.pal.at(-1)?.lui || 0))
  )
    recu(E, { k: "uni", u, t: E.t, f: Math.round((82 + 6 * an + 18 * de(E, "uc")) * d.f) });
  /* ses quartiers se remettent, et elle recrute devant le vôtre, le plus fragile d'abord */
  for (const v in d.qaS || {}) if (d.qaO?.[v] == null) d.qaS[v] = Math.min(80, d.qaS[v] + 0.12);
  for (const v in d.qaO || {})
    if (E.t > d.qaO[v] + 170) {
      delete d.qaO[v];
      d.qaS[v] = 60;
      recu(E, { k: "qrend", v, r: 1 });
    }
  if (j > 300 && j > (d.raJ ?? 0)) {
    d.raJ = j + 110 + Math.floor(70 * de(E, "rj" + j));
    const p = Object.keys(QA.QUA)
      .filter((v) => d.vn[v] > 0)
      .map((v) => QA.quartier(E, v))
      .filter((p) => p?.ok && !p.oc)
      .sort((a, b) => a.so - b.so)[0];
    if (p) recu(E, { k: "raid", v: p.k.slice(2) });
  }
  O.passeSeul(E);
  /* la situation du moment : sa réponse, cachée jusqu'à la vôtre */
  const s = d.si;
  if (s && !s.fini && s.b == null && j >= s.t + 2) {
    const S = RV.SIT[s.k],
      c = Math.floor(de(E, "st" + s.n) * S.c.length);
    recu(E, { k: "sit", n: s.n, c, A: S.v ? Math.round((30 + 42 * de(E, "sv" + s.n)) * d.f * 10) / 10 : 0 });
  }
  if (an > 1 && d.amK?.an != an && q >= 11) {
    const K = PG.EPR.map((z) => z.k),
      k = K[Math.floor(de(E, "am" + an) * K.length)];
    d.amK = { an, k };
    recu(E, { k: "amb", a: k, an, w: 10 });
  }
  const p = d.pal.at(-1);
  if (p && p.moi < p.lui && p.an == an - 1 && q == 13)
    recu(E, { k: "avant", a: Object.keys(PG.AVANT)[Math.floor(de(E, "av" + an) * 3)], an });
  if (j > 130 && !d.de && !d.dp && (d.dr0 ?? 0) < j - 120 && j % 7 == 3 && de(E, "df" + j) < 0.12) {
    const K = Object.keys(RV.DEFI);
    d.dr0 = j;
    recu(E, { k: "defi", m: K[Math.floor(de(E, "dk" + j) * K.length)], s: de(E, "ds" + j) < 0.6 ? 100 : 250 });
  }
  if (d.dq2 && !d.dq2.f && !d.dq2.m && j % AN > 20 && de(E, "dq" + j) < 0.006 * d.f)
    recu(E, { k: "dqg", n: d.dq2.n, t: E.t });
  if (q == 353 && d.pa == "contre") recu(E, { k: "pari", ok: de(E, "pr" + an) < 0.5 ? 1 : 0 });
  for (let i = 0; i < 4 && d.out.length; i++) {
    const L = d.out;
    d.out = [];
    for (const { m } of L) lit(E, d, m);
  }
  const A = d.at || [];
  d.at = A.filter((z) => z.j > E.t);
  for (const z of A) if (z.j <= E.t) recu(E, z.m);
}
/* l'offre de la clinique à un appel à projets de l'ARS */
export const offre = (E) => Math.round((58 + 30 * de(E, "of" + E.riv.ap)) * Math.sqrt(E.riv.f));
/* les phrases écrites pour deux hôpitaux publics parlent ici d'une clinique */
const MOT = [
  [/l'hôpital d'en face/g, "la clinique d'en face"],
  [/L'hôpital d'en face/g, "La clinique d'en face"],
  [/(à|de) l'autre hôpital/g, "$1 la clinique"],
  [/l'autre hôpital/g, "la clinique"],
  [/L'autre hôpital/g, "La clinique"],
  [/[Ll]es deux hôpitaux/g, (m) => (m[0] == "L" ? "L'hôpital et la clinique" : "l'hôpital et la clinique")],
  [/des deux hôpitaux/g, "des deux"],
  [/aux deux hôpitaux/g, "à l'hôpital et à la clinique"],
  [/deux hôpitaux/g, "deux maisons"],
];
export const mots = (t) => {
  if (!/hôpita/.test(t)) return t;
  for (const [a, b] of [MOT[6], MOT[7], ...MOT.slice(0, 6), MOT[8]]) t = t.replace(a, b);
  return t;
};

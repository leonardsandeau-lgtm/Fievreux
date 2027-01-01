/* Le classement de l'année : mille points, gagnés jour après jour sur des critères toujours visibles, et sans plafond. Ce que l'un gagne, l'autre le perd, donc rien ne plafonne et l'écart se voit tous les jours.
   Six épreuves de base, puis des voies qui se contredisent : recevoir plus de monde use les équipes, embaucher pèse sur les comptes, courtiser la ville prend de l'argent aux soins.
   Chaque joueur en choisit une chaque année, qui pèse plus lourd pour les deux. Poids et formules : réglages du jeu. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as VO from "./voies.js";
import * as EC from "./ecologie.js";
import * as CX from "./annee.js";
import * as TR from "./trio.js";
const AN = 364,
  lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  D = (E) => E.duo || E.riv,
  jour = (E) => Math.floor(E.t),
  r1 = (v) => v.toLocaleString("fr", { maximumFractionDigits: 1 });
let O = null;
export const relie = (o) => (O = o);
/* e : ce qui fait gagner l'épreuve. con : ce qu'elle coûte ailleurs. dit : la mesure, en clair. f : la comparaison, de −1 à 1 */
const attente = (j) => {
    const m = Math.round(j * 1440);
    return m < 60 ? `${m} min` : `${r1(m / 60)} h`;
  },
  rel = (a, b) => (a - b) / Math.max(1e-6, a + b);
export const EPR = [
  {
    k: "pat",
    t: "Patients soignés",
    e: "Soigner plus de patients que l'autre.",
    con: "Plus de monde fatigue les équipes et allonge les délais.",
    dit: (X) => `${Math.round(X.so)} ces six dernières semaines`,
    f: (a, b) => 3 * rel(a.so, b.so),
  },
  {
    k: "qua",
    t: "Qualité des soins",
    e: "Faire moins attendre, perdre et transférer moins de patients.",
    con: "Il faut des lits et des bras d'avance, donc de l'argent.",
    dit: (X) => `${r1(100 * X.ra)} % de patients perdus ou transférés, ${attente(X.at)} d'attente`,
    f: (a, b) => {
      const q = (X) => X.ra + 0.5 * X.at + 0.02;
      return 1.3 * rel(q(b), q(a));
    },
  },
  {
    k: "equ",
    t: "Équipes",
    e: "Garder des équipes reposées, confiantes et au complet.",
    con: "Les postes et les repos pèsent sur les comptes.",
    dit: (X) =>
      `fatigue ${Math.round(X.fa)}, confiance ${Math.round(X.soi)}, ${Math.round(100 * X.va)} % de postes vides`,
    f: (a, b) => {
      const u = (X) => Math.max(8, 118 - X.soi + 1.4 * X.fa + 160 * X.va);
      return 3 * rel(u(b), u(a));
    },
  },
  {
    k: "cpt",
    t: "Comptes",
    e: "Avoir le meilleur résultat, en part des recettes.",
    con: "Embaucher, bâtir et courtiser la ville le font baisser.",
    dit: (X) => `${X.ma < 0 ? "−" : "+"}${r1(Math.abs(X.ma) * 100)} % des recettes`,
    f: (a, b) => (a.ma - b.ma) * 7,
  },
  {
    k: "vil",
    t: "Soutien de la ville",
    e: "Tenir plus de quartiers que l'autre.",
    con: "Chaque quartier demande un service, du temps ou de l'argent.",
    dit: (X) => `${X.vq} quartier${X.vq > 1 ? "s" : ""} tenu${X.vq > 1 ? "s" : ""}`,
    f: (a, b) => (a.vq - b.vq) * 0.3,
  },
  {
    k: "eco",
    t: "Écologie",
    e: "Avancer plus vite que l'autre dans la transition.",
    con: "Il faut payer d'abord et bousculer les habitudes : le gain vient après.",
    dit: (X) => `note de ${Math.round(X.ec || 0)} sur 100`,
    f: (a, b) => ((a.ec || 0) - (b.ec || 0)) * 0.03,
  },
];
/* et les voies, qui rapportent leurs propres points : elles s'ajoutent, sans plafond, à ce que chacun gagne */
const NB = () => EPR.length + VO.KV.length;
/* les épreuves de base : mille points par an, répartis chaque jour. L'épreuve choisie par un joueur pèse plus, pour les deux */
export const AN_PTS = 1000;
export const poids = (a, b) => {
  const p = EPR.map(() => 0),
    ia = EPR.findIndex((z) => z.k == a.am),
    ib = EPR.findIndex((z) => z.k == b.am);
  let R = 1;
  if (ia >= 0) {
    p[ia] += a.aw / 100;
    R -= a.aw / 100;
  }
  if (ib >= 0) {
    p[ib] += b.aw / 100;
    R -= b.aw / 100;
  }
  /* le contexte de l'année, le même pour les deux */ const ic = EPR.findIndex((z) => z.k == (a.cx || b.cx));
  if (ic >= 0) {
    p[ic] += 0.1;
    R -= 0.1;
  }
  return p.map((v) => v + R / EPR.length);
};
/* la part de a dans chaque épreuve : entre un dixième et neuf dixièmes */
export const parts = (a, b) => EPR.map((z) => 0.5 + 0.4 * lim(z.f(a, b), -1, 1));

/* ---------- la mesure : l'état réel de l'hôpital, sur les six dernières semaines pour les patients */
const vides = (E) => {
  let v = 0,
    n = 0;
  for (const b of E.bats)
    if (b.ok) {
      const c = M.cible(b, "S");
      n += c;
      v += Math.max(0, c - b.s);
    }
  return n ? v / n : 0;
};
const total = (E, k) => E.passe.reduce((s, a) => s + (a[k] || 0), 0) + (E.an[k] || 0);
const cumul = (E) => [E.sorties, total(E, "transf"), total(E, "partis"), total(E, "graves")];
export function etat(E, vq) {
  const d = D(E),
    c = cumul(E),
    q = jour(E) % AN,
    A = E.an,
    P = E.passe.at(-1),
    R = d.rg?.[0],
    age = R ? E.t - R[4] : 0 /* tant que le relevé est trop court, les chiffres de l'année servent de base */,
    V =
      age >= 20 || q < 8
        ? [c.map((v, i) => Math.max(0, v - (R?.[i] || 0))), Math.max(1, age || E.t)]
        : [[A.sorties || 0, A.transf || 0, A.partis || 0, A.graves || 0], q],
    [so, tr, pa, gr] = V[0].map((v) => (v * 42) / V[1]),
    re = A.rec + A.dot,
    ma = q > 40 && re > 50 ? M.resultat(E) / re : P ? P.res / Math.max(1, P.rec + P.dot) : 0;
  return {
    so: Math.round(so * 10) / 10,
    /* jamais plus de cent pour cent : tous ceux qui sont venus comptent au dénominateur */ ra:
      (tr + pa + 3 * gr) / Math.max(8, so + tr + pa + 3 * gr),
    at: E.attU,
    fa: E.fm || 30,
    soi: E.conf.soi,
    va: vides(E),
    ma: Math.round(lim(ma, -0.5, 0.5) * 1e4) / 1e4,
    vq,
    ec: EC.note(E),
    vp: VO.points(E),
    cx: CX.epreuve(E),
    am: (d.ambA == M.annee(E) && d.amb) || 0,
    aw: d.aw || 10,
  };
}
const retient = (E) => {
  const d = D(E),
    L = (d.rg ??= []);
  if (jour(E) % 6 == 0 || !L.length) L.push([...cumul(E), jour(E)]);
  if (L.length > 8) L.shift();
};

/* ---------- le compte. L'hôte le tient, l'autre reçoit le sien : les deux écrans montrent toujours le même */
export const actif = (E, an = M.annee(E)) => an >= (D(E)?.regA ?? 1);
const vide = () => ({ m: Array(NB()).fill(0), l: Array(NB()).fill(0) });
const somme = (L) => L.reduce((s, v) => s + v, 0);
export const compte = (E) => D(E).sc || (D(E).sc = vide());
export function ajoute(E, a, b, n = 1) {
  const c = compte(E),
    W = poids(a, b),
    S = parts(a, b);
  EPR.forEach((_, i) => {
    const p = ((W[i] * AN_PTS) / AN) * n;
    c.m[i] += p * S[i];
    c.l[i] += p * (1 - S[i]);
  });
  VO.KV.forEach((_, i) => {
    c.m[EPR.length + i] += ((a.vp?.[i] || 0) * n) / 7;
    c.l[EPR.length + i] += ((b.vp?.[i] || 0) * n) / 7;
  });
}
export const envoiS = (E) => {
  const d = D(E);
  return d.hote && d.sc
    ? { m: d.sc.l.map((v) => Math.round(v * 100) / 100), l: d.sc.m.map((v) => Math.round(v * 100) / 100) }
    : 0;
};
export const totaux = (E) => {
  const c = compte(E);
  return [Math.round(somme(c.m)), Math.round(somme(c.l))];
};
export const sanction = (E, q) => {
  if (D(E).hote && actif(E)) compte(E)[q][3] -= 60;
};
/* les points d'une semaine, au rythme d'aujourd'hui */
export const rythme = (E, a, b) => {
  const W = poids(a, b),
    S = parts(a, b);
  return EPR.map((_, i) => [(W[i] * S[i] * AN_PTS) / 52, (W[i] * (1 - S[i]) * AN_PTS) / 52]).concat(
    VO.KV.map((_, i) => [a.vp?.[i] || 0, b.vp?.[i] || 0]),
  );
};
export const NOMS = () => [...EPR.map((z) => z.t), ...VO.KV.map((k) => VO.VOIES[k].t)];
/* une partie commencée avec l'ancien classement : la règle change tout de suite avant l'été, sinon au 1er janvier */
export function ouvre(E) {
  const d = D(E);
  if (d.regA != null) return;
  const q = jour(E) % AN,
    an = M.annee(E);
  d.regA = E.t < 30 ? 1 : q < 182 ? an : an + 1;
  d.bo = Math.max(0, (d.bo || 0) - (d.pen || 0));
  d.pen = 0;
  if (E.t >= 30) {
    d.reprise = d.regA == an ? q : 0;
    V.pose(E, "duo_regle");
  }
}

/* ---------- l'influence : ce que rapportent défis, paroles tenues et beaux gestes. Elle se dépense auprès des quartiers, du conseil et de l'ARS */
export const influence = (E) => Math.floor(D(E).bo || 0);
export function gagne(E, v) {
  const d = D(E);
  d.bo = lim((d.bo || 0) + v, 0, 40);
}
export function depense(E, n) {
  const d = D(E);
  if ((d.bo || 0) < n) return 0;
  d.bo -= n;
  return 1;
}
function amendes(E) {
  const d = D(E);
  if (!d.pen) return;
  const r = Math.max(0, d.pen - (d.bo || 0));
  d.bo = Math.max(0, (d.bo || 0) - d.pen);
  d.pen = 0;
  /* sans influence à perdre, c'est la réputation qui paie */ if (r) V.conf(E, "usa", -Math.min(4, r));
}

/* ---------- qui passe devant, épreuve par épreuve */
function bascules(E, a, b) {
  const d = D(E),
    j = jour(E);
  if (j % AN < 21) return;
  const S = parts(a, b),
    x = (d.bas ??= { s: S.map((v) => Math.sign(v - 0.5)), t: -99, g: 0 });
  for (let i = 0; i < EPR.length; i++) {
    const s = S[i] > 0.53 ? 1 : S[i] < 0.47 ? -1 : 0;
    if (!s || s == x.s[i]) continue;
    if (j - x.t < (E.duo ? 14 : 42)) continue;
    x.s[i] = s;
    x.t = j;
    /* à trois, une seule annonce à la fois, pour les deux rivaux réunis */ if (E.tri) {
      if (j - (d.basT ?? -99) < 14) continue;
      d.basT = j;
    }
    O.dit(
      E,
      `${EPR[i].t} : ${s > 0 ? `vous faites maintenant mieux que ${d.lui}` : `${d.lui} fait maintenant mieux que vous`}. Depuis janvier, toutes épreuves réunies : ${O.pointsDe(E)}.`,
    );
  }
  if (E.tri) return;
  const [u, v] = totaux(E),
    g = Math.sign(u - v);
  if (g && x.g && g != x.g && Math.abs(u - v) > 3 && j - (x.gt ?? -99) > 30) {
    x.gt = j;
    x.g = g;
    O.dit(
      E,
      g > 0
        ? `Vous prenez la tête de l'année : ${u} points contre ${v}.`
        : `${d.lui} prend la tête de l'année : ${v} points contre ${u}.`,
    );
    E.ev.push(["duo", "suite"]);
  } else if (!x.g) x.g = g;
}

/* ---------- les choix du début d'année */
export const AVANT = {
  vivier: {
    t: "Le vivier",
    e: "10 % de candidats en plus toute l'année. En face, 5 % en moins.",
    m: [["rec", 1.1]],
    l: [["rec", 0.95]],
  },
  vitrine: {
    t: "La vitrine",
    e: "6 % de patients en plus toute l'année. En face, 3 % en moins.",
    m: [
      ["vague", 1.06],
      ["prog", 1.06],
    ],
    l: [
      ["vague", 0.97],
      ["prog", 0.97],
    ],
  },
  priorite: {
    t: "La priorité",
    e: "Les projets uniques coûtent 30 % de moins, et votre dossier part avec 15 points d'avance.",
    m: [],
    l: [],
  },
};
export const REV = {
  caisse: {
    t: "L'aide de l'ARS",
    e: "400 000 € tout de suite.",
    f: (E) => {
      M.verse(E, 400, "Aide de l'ARS à l'hôpital en retard");
      return "L'ARS verse 400 000 €, pour l'équilibre du territoire. La somme est accompagnée d'une plaquette.";
    },
  },
  quitte: {
    t: "Quitte ou double",
    e: "L'épreuve que vous choisirez pèsera deux fois plus lourd que la sienne.",
    f: (E) => {
      D(E).aw = 16;
      return "Votre épreuve comptera double cette année, pour vous deux.";
    },
  },
  recours: {
    t: "Contester son titre",
    e: "Son avantage est suspendu pendant six mois.",
    f: (E) => {
      O.envoi(E, { k: "susp" });
      return `Le tribunal examine le titre de ${D(E).lui}. Il en a pour six mois.`;
    },
  },
};
export const avantage = (E) => {
  const d = D(E);
  return d.av2 && d.av2.an == M.annee(E) && !(d.av2.s > E.t) ? d.av2 : null;
};
export function modifs(E) {
  const d = D(E),
    a = avantage(E),
    b =
      TR.liens(E)
        .map((l) => l.avL)
        .find((l) => l && l.an == M.annee(E) && !(l.s > E.t)) || null,
    L = [];
  if (a) for (const [cle, v] of AVANT[a.k].m) L.push({ cle, v });
  if (b && AVANT[b.k]) for (const [cle, v] of AVANT[b.k].l) L.push({ cle, v });
  return L;
}
export function nouvelAn(E, p) {
  const d = D(E);
  for (const l of TR.liens(E)) {
    l.bas = null;
    l.avL = null;
  }
  d.aw = 10;
  d.av2 = null;
  V.pose(E, p.moi > p.lui ? "duo_avant" : "duo_revanche");
}
/* la première année, personne ne mise : il faut d'abord connaître les épreuves. Ensuite, le vainqueur annonce la sienne le premier ; le perdant choisit en la connaissant */
/* à trois : qui mène l'année */
function tete(E) {
  const d = D(E),
    j = jour(E),
    T = [O.moyenne(E), ...E.tri.L.map((l) => l.R?.tt || 0)],
    m = Math.max(...T),
    i = T.indexOf(m);
  if (j % AN < 21) return void (d.tete = null);
  if (T.filter((v) => m - v < 4).length > 1 || j - (d.tetT ?? -99) < 30) return;
  if (d.tete != null && d.tete != i) {
    d.tetT = j;
    O.dit(E, `${i ? `${E.tri.L[i - 1].lui} prend` : "Vous prenez"} la tête de l'année : ${O.pointsDe(E)}.`);
    E.ev.push(["duo", "suite"]);
  }
  d.tete = i;
}
/* le compte d'un face-à-face, chaque jour */
function face(E, a, an) {
  const d = D(E),
    b = d.R?.k;
  if (!b) return;
  if (d.hote) {
    if (d.reprise) {
      ajoute(E, a, b, d.reprise);
      d.reprise = 0;
    }
    ajoute(E, a, b);
  } else if (d.R.sc) d.sc = d.R.sc;
  if (jour(E) % 7 == 0) {
    const [u, v] = totaux(E),
      H = d.hs?.an == an ? d.hs : (d.hs = { an, L: [] });
    H.L.push(u - v);
    if (H.L.length > 54) H.L.shift();
  }
  bascules(E, a, b);
}
export function passe(E, vq) {
  const d = D(E),
    an = M.annee(E),
    q = jour(E) % AN,
    der = d.pal.at(-1),
    j0 = !der ? 6 : der.moi > der.lui ? 6 : 16;
  ouvre(E);
  retient(E);
  if (!actif(E)) return;
  amendes(E);
  if (an > 1 && d.ambA != an && q >= j0 && q <= 200) {
    d.ambA = an;
    d.amb = 0;
    V.pose(E, "duo_amb");
  }
  const a = (d.moiS = etat(E, vq));
  TR.chacun(E, () => face(E, a, an));
  if (E.tri) tete(E);
}
/* le résultat d'une année : celui de l'hôte. Une égalité parfaite va à celui qui gagne le plus d'épreuves */
export function clot(E) {
  const d = D(E),
    c = compte(E);
  d.sc = vide();
  const g = () => Math.sign(c.m.reduce((s, v, i) => s + Math.sign(v - c.l[i]), 0)) || 1;
  let a = Math.round(somme(c.m)),
    b = Math.round(somme(c.l));
  if (a == b) g() > 0 ? a++ : b++;
  return { a, b, m: c.m.map(Math.round), l: c.l.map(Math.round) };
}
export const RECU = {
  amb(E, m) {
    const d = D(E),
      z = EPR.find((z) => z.k == m.a);
    if (!z) return;
    d.ambL = { an: m.an, a: m.a, w: m.w };
    O.dit(
      E,
      `${d.lui} mise sur une épreuve : ${z.t.toLowerCase()}. Elle pèse plus lourd cette année, pour lui et pour vous.`,
    );
  },
  avant(E, m) {
    const d = D(E);
    if (!AVANT[m.a]) return;
    d.avL = { k: m.a, an: m.an };
    O.dit(
      E,
      `${d.lui} est l'hôpital de référence de l'année, et choisit son avantage. ${AVANT[m.a].t} : ${AVANT[m.a].e.replace(/^./, (c) => c.toLowerCase()).replace("En face", "Chez vous")}`,
    );
  },
  susp(E) {
    const d = D(E);
    if (d.av2) d.av2.s = E.t + 182;
    else d.susp = E.t + 182;
    O.dit(E, `${d.lui} conteste votre titre au tribunal. Votre avantage est suspendu pendant six mois.`);
    O.envoi(E, { k: "suspok" });
  },
  suspok(E) {
    const d = D(E);
    if (d.avL) d.avL.s = E.t + 182;
    else d.suspL = E.t + 182;
  },
};
const amb = (E, k) => {
  const d = D(E),
    z = EPR.find((z) => z.k == k),
    an = M.annee(E);
  d.amb = k;
  O.tous(E, { k: "amb", a: k, an, w: d.aw || 10 });
  return `${z.t} : cette épreuve pèse plus lourd cette année, pour ${TR.mot(E, "vous deux", "vous trois")}. ${TR.eux(E)} ${TR.mot(E, "vient", "viennent")} de l'apprendre.`;
};
export const CARTE = {
  duo_amb: {
    t: "Sur quoi misez-vous cette année ?",
    j: 18,
    d: 0,
    txt: (E) => {
      const d = D(E),
        l = d.ambL?.an == M.annee(E) && EPR.find((z) => z.k == d.ambL.a),
        L3 = E.tri
          ? E.tri.L.filter((l) => l.ambL?.an == M.annee(E))
              .map((l) => ` ${l.lui} a misé sur : ${EPR.find((z) => z.k == l.ambL.a)?.t.toLowerCase()}.`)
              .join("")
          : "";
      return `L'épreuve choisie rapportera une ${d.aw > 10 ? "cent cinquantaine" : "centaine"} de points de plus, à vous comme à ${TR.eux(E)}. Prenez celle où vous pensez gagner.${E.tri ? L3 : l ? ` ${d.lui} a misé sur : ${l.t.toLowerCase()}.` : ""}`;
    },
    c: EPR.map((z) => ({ t: z.t, e: z.e, f: (E) => amb(E, z.k) })),
  },
  duo_avant: {
    t: "Hôpital de référence",
    j: 18,
    d: 0,
    txt: (E) =>
      `Vous avez gagné l'année. Le titre donne un avantage jusqu'au prochain classement. ${TR.mot(E, `${D(E).lui} recevra`, `${TR.eux(E)} recevront`)} aussi de quoi répondre.`,
    c: Object.entries(AVANT).map(([k, z]) => ({
      t: z.t,
      e: z.e,
      f: (E) => {
        const d = D(E),
          an = M.annee(E);
        d.av2 = { k, an, s: d.susp || 0 };
        d.susp = 0;
        O.tous(E, { k: "avant", a: k, an });
        return `${z.t} : l'avantage est à vous jusqu'au 31 décembre. La plaque est déjà vissée.`;
      },
    })),
  },
  duo_revanche: {
    t: "Votre revanche",
    j: 18,
    d: 0,
    txt: (E) =>
      `${D(E).lui} a gagné l'année, et le titre d'hôpital de référence. Vous choisissez comment répondre. Vos coups coûtent aussi 30 % de moins cette année.`,
    c: Object.values(REV).map((z) => ({ t: z.t, e: z.e, f: z.f })),
  },
  duo_regle: {
    t: "Un nouveau classement",
    j: 30,
    d: 0,
    txt: (E) => {
      const d = D(E);
      return `Fini le score sur cent, où vous aviez tous les deux presque le maximum. Mille points se gagnent maintenant jour après jour, sur six épreuves toujours visibles. Dans chacune, l'hôpital qui fait mieux en prend la plus grande part. ${d.regA == M.annee(E) ? "La règle s'applique dès maintenant. Les semaines déjà passées comptent selon l'état actuel des deux hôpitaux." : "La règle commence le 1er janvier. Cette année se termine avec l'ancienne."} Les voies s'y ajoutent, sans plafond. Les défis rapportent de l'influence, à dépenser en ville et auprès de l'ARS. Vos années déjà classées ne changent pas.`;
    },
    c: [{ t: "Compris", e: "", f: () => "Le nouveau classement est ouvert dans l'écran de votre rival." }],
  },
};

/* ---------- le tableau, toujours consultable */
const courbe = (E, L, A, B) => {
  if (!L || L.length < 2) return "";
  const m = Math.max(20, ...L.map(Math.abs)),
    x = (i) => (i / 51) * 600,
    y = (v) => 70 - (v / m) * 60,
    P = L.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("L"),
    n = L.length - 1,
    z = (c) => `<g clip-path="url(#cb${c})"><path d="M0 70L${P}L${x(n).toFixed(1)} 70Z" fill="${c ? B : A}"/></g>`;
  return `<svg viewBox="0 0 600 140" class="cbs" role="img" aria-label="Votre avance, semaine après semaine"><clipPath id="cb0"><rect width="600" height="70"/></clipPath><clipPath id="cb1"><rect y="70" width="600" height="70"/></clipPath>${z(0)}${z(1)}<path d="M0 70H600" stroke="#262624" stroke-width="2"/></svg>`;
};
export function tableau(E, A, B) {
  const d = D(E),
    a = d.moiS,
    b = d.R?.k;
  if (!a || !b) return "";
  const c = compte(E),
    R = rythme(E, a, b),
    n = d.lui,
    x = somme(R.map((z) => z[0])),
    y = somme(R.map((z) => z[1])),
    mise = (X, k) => X.am == k;
  return `${courbe(E, d.hs?.an == M.annee(E) && d.hs.L, A, B)}<p><b>Cette semaine : ${Math.round(x)} points pour vous, ${Math.round(y)} pour ${n}.</b></p><h3>Les épreuves de base</h3>${EPR.map(
    (z, i) => {
      const [u, v] = [c.m[i], c.l[i]],
        t = u + v || 1,
        [p, q] = R[i];
      return `<div class="dl sc"><b class="${p > q ? "g" : ""}">${Math.round(u)}</b><span>${z.t}</span><b class="${q > p ? "g" : ""}">${Math.round(v)}</b><i><i style="width:${(u + v ? (u / t) * 100 : 50).toFixed(1)}%"></i></i><em>+${r1(p)} par semaine. ${z.dit(a)}.${mise(a, z.k) ? " Votre mise." : ""}</em><em>+${r1(q)} par semaine. ${z.dit(b)}.${mise(b, z.k) ? " Sa mise." : ""}</em></div>`;
    },
  ).join("")}<h3>Les voies</h3>${
    VO.KV.map((k, i) => {
      const q = EPR.length + i,
        u = c.m[q] || 0,
        v = c.l[q] || 0,
        nu = VO.niv(E, k),
        nv = d.R.vo?.n?.[k] || 0;
      if (!nu && !nv && !u && !v) return "";
      const t = u + v || 1;
      return `<div class="dl sc"><b class="${u > v ? "g" : ""}">${Math.round(u)}</b><span>${VO.VOIES[k].t}</span><b class="${v > u ? "g" : ""}">${Math.round(v)}</b><i><i style="width:${(u + v ? (u / t) * 100 : 50).toFixed(1)}%"></i></i><em>+${r1(R[q][0])} par semaine. Niveau ${nu}.</em><em>+${r1(R[q][1])} par semaine. Niveau ${nv}.</em></div>`;
    }).join("") || "<p>Personne ne s'est encore spécialisé. L'onglet Voies est ouvert.</p>"
  }<h3>Avantage de l'année</h3>${(() => {
    const v = avantage(E),
      l = d.avL?.an == M.annee(E) && d.avL;
    return v
      ? `<p><b>${AVANT[v.k].t}, à vous.</b> ${AVANT[v.k].e}</p>`
      : l
        ? `<p><b>${AVANT[l.k].t}, à ${n}.</b> ${AVANT[l.k].e.replace("En face", "Chez vous")}${l.s > E.t ? " Suspendu par le tribunal." : ""}</p>`
        : "<p>Personne ne l'a encore. Le vainqueur de l'année le choisira.</p>";
  })()}<p><b>Influence : ${influence(E)} points.</b> Les défis, les paroles tenues et les beaux gestes en rapportent. Elle se dépense en ville, pour les projets uniques et au conseil.</p>`;
}
export const explication = `<p><b>Les points se gagnent un peu tous les jours, sans plafond.</b> Six épreuves de base, où l'hôpital qui fait mieux prend la plus grande part. Puis des voies, où chacun se spécialise. Personne ne peut être premier partout : ce qui aide une épreuve en gêne une autre.</p>`;

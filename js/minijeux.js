/* Les mini-jeux qui départagent les deux joueurs : qui peut les proposer, ce que l'on gagne, qui a gagné.
   L'hôte arbitre. Chacun joue sur sa propre horloge et n'envoie que son temps : le délai du Wi-Fi ne compte pas. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as TR from "./trio.js";
const D = (E) => E.duo,
  e0 = (k) => `${Math.round(k)}\u00a0000\u00a0€`;
let O = null;
export const relie = (o) => (O = o);
export const JEUX = {
  ambu: {
    t: "Course d'ambulances",
    x: "Rejoignez les urgences avant lui.",
    a: "Souris ou flèches pour tourner. Barre d'espace pour la sirène.",
  },
  feu: {
    t: "Exercice à la caserne",
    x: "Éteignez quatorze feux d'entraînement avant lui.",
    a: "Visez à la souris. Le vent pousse l'eau : regardez le drapeau.",
  },
  mass: {
    t: "Massage cardiaque",
    x: "Soixante compressions au bon rythme, avant lui.",
    a: "Barre d'espace ou clic. Entre 100 et 120 par minute, ni plus, ni moins.",
  },
  tri: {
    t: "Tri aux urgences",
    x: "Orientez quatorze personnes avant lui.",
    a: "Touches 1, 2, 3, ou un clic sur la porte. Une erreur coûte deux secondes.",
  },
  coul: {
    t: "Brancard express",
    x: "Amenez votre patient tout en haut sans rien heurter, avant lui.",
    a: "Flèches ou clics. Les halls sont calmes, les couloirs beaucoup moins.",
  },
};
export const KJ = Object.keys(JEUX);
/* l'enjeu ressemble au jeu : on ne gagne pas un kinésithérapeute en conduisant. Des numéros d'ENJEUX */
export const POUR = { ambu: [0, 1], feu: [4, 3], mass: [2, 5], tri: [6, 1], coul: [7, 3] };
/* l'enjeu : f(E, part), avec une part de 1 pour le vainqueur, de ½ quand on partage */
export const ENJEUX = [
  { x: "une dotation de 240 000 €", f: (E, p) => M.verse(E, 240 * p, "Mini-jeu") },
  {
    x: "quatre soignants qui hésitent entre vos hôpitaux",
    f: (E, p) => {
      E.volantS = (E.volantS || 0) + Math.max(1, Math.round(4 * p));
    },
  },
  {
    x: "la visite de la télévision, confiance des habitants +8 pendant quatre mois",
    f: (E, p) => V.effet(E, "usa", 8 * p, 120),
  },
  {
    x: "un kinésithérapeute pour les équipes, fatigue −6 pendant quatre mois",
    f: (E, p) => V.effet(E, "fat", -6 * p, 120),
  },
  { x: "la recommandation de l'ARS, confiance de l'ARS +6", f: (E, p) => V.conf(E, "tut", 6 * p) },
  {
    x: "des défibrillateurs dans toute la ville, confiance des habitants +4 et des soignants +4",
    f: (E, p) => {
      V.conf(E, "usa", 4 * p);
      V.conf(E, "soi", 4 * p);
    },
  },
  {
    x: "une équipe d'accueil reconnue, 10 % de candidats en plus pendant quatre mois",
    f: (E, p) => V.effet(E, "rec", 1 + 0.1 * p, 120),
  },
  {
    x: "des brancardiers de plus, séjours 3 % plus courts pendant quatre mois",
    f: (E, p) => V.effet(E, "los", 1 - 0.03 * p, 120),
  },
];
export const MISES = [50, 100, 200],
  REPONSE = 22,
  DUREE = 66,
  REPOS = 90;
export const enjeu = (m) => (m.b ? `${e0(m.b)} chacun, le vainqueur prend tout` : ENJEUX[m.e].x);
export const joue = (E) => {
  const m = D(E)?.mj;
  return (m?.ph == "jeu" && !m.hors) || !!E?.seulJ;
};
/* la partie en cours sur la toile, à deux ou seul */
export const partie = (E) => {
  const m = D(E)?.mj;
  return m ? (m.hors && m.ph == "jeu" ? null : m) : D(E) ? null : E?.seulJ;
};
/* à trois : LO les réponses, SL les temps, PR les positions, rangés par numéro de joueur. Il suffit de deux joueurs d'accord pour jouer */
const tablo = (E, m) => {
  if (E.tri) {
    m.LO = {};
    for (const l of E.tri.L) m.LO[l.k] = m.de == l.k + 1 ? 1 : 0;
    m.SL = {};
    m.PR = {};
  }
  return m;
};
export const pretA = (E) => {
  const d = D(E);
  return !d || d.mj
    ? "Un défi est déjà en cours."
    : d.mjT && d.mjT > E.t
      ? "Laissez passer quelques semaines entre deux défis."
      : "";
};
/* chacun des cinq jeux passe une fois avant qu'un seul revienne */
const tour = (E, n) => {
    const m = Math.floor((n - 1) / KJ.length),
      L = KJ.map((k) => [k, V.de1(E, "mjo" + m + k)])
        .sort((a, b) => a[1] - b[1])
        .map((z) => z[0]);
    if (m) {
      const av = KJ.map((k) => [k, V.de1(E, "mjo" + (m - 1) + k)])
        .sort((a, b) => a[1] - b[1])
        .at(-1)[0];
      if (L[0] == av) L.push(L.shift());
    }
    return L[(n - 1) % KJ.length];
  },
  enjeuDe = (E, k, n) => POUR[k][V.de1(E, "mje" + n + k) < 0.5 ? 0 : 1];
const cree = (E, x) => {
  const d = D(E);
  d.mjI = (d.mjI || 0) + 1;
  d.mjR = 0;
  d.mjP = 1500 + Math.random() * 700;
  const k = x.k || tour(E, d.mjI);
  d.mj = {
    i: d.mjI,
    k,
    e: x.b ? 0 : enjeuDe(E, k, d.mjI),
    b: x.b || 0,
    de: x.de || 0,
    g: Math.floor(Math.random() * 1e6),
    ph: "prop",
    s: REPONSE,
    mo: x.de == 1 ? 1 : 0,
    lo: x.de == 2 ? 1 : 0,
  };
  const m = tablo(E, d.mj);
  O.tous(E, { k: "mj", m: { i: m.i, k: m.k, e: m.e, b: m.b, de: m.de, g: m.g } });
  E.ev.push(["crie"]);
};
/* un joueur en provoque un autre, avec une mise */
export function defie(E, k, b) {
  if (pretA(E) || !JEUX[k] || !MISES.includes(b) || !M.peutPayer(E, b)) return 0;
  if (TR.chef(E)) cree(E, { k, b, de: 1 });
  else {
    D(E).mjT = E.t + 3;
    TR.avec(E, TR.lienDe(E, 0), () => O.envoi(E, { k: "mjv", j: k, b }));
  }
  return 1;
}
export function repond(E, oui) {
  const d = D(E),
    m = d?.mj;
  if (!m || m.ph != "prop" || m.mo) return 0;
  if (oui && m.b && !M.peutPayer(E, m.b)) return 0;
  m.mo = oui ? 1 : -1;
  if (!TR.chef(E)) TR.avec(E, TR.lienDe(E, 0), () => O.envoi(E, { k: "mja", i: m.i, o: m.mo }));
  return 1;
}
export function score(E, s) {
  if (!D(E)) return finSeul(E, s);
  const d = D(E),
    m = d?.mj;
  if (!m || m.ph != "jeu" || m.hors || m.sm != null) return;
  m.sm = Math.round(s);
  O.tous(E, { k: "mjs", i: m.i, s: m.sm });
}
export const avance = (E, p) => {
  const m = D(E)?.mj;
  if (!m) return;
  if (m?.ph == "jeu" && !m.hors) O.tous(E, { k: "mjp", i: m.i, p });
};
const sec = (ms) => `${(ms / 1000).toFixed(1).replace(".", ",")} seconde${ms >= 2000 ? "s" : ""}`;
/* r : 1 l'hôte, 2 l'invité, 0 on partage ; n : 1 si quelqu'un a décliné */
function finit(E, r, n) {
  const d = D(E),
    m = d.mj;
  if (!m || m.ph == "fin") return;
  m.ph = "fin";
  m.s = n ? 5 : 7;
  m.r = !r ? 0 : r == TR.moi(E) + 1 ? 1 : -1;
  const nj = E.tri ? m.pa?.length || 0 : 2,
    qui = r && E.tri && r != TR.moi(E) + 1 ? TR.nomDe(E, r - 1) : d.lui;
  d.mjT = E.t + REPOS;
  const J = JEUX[m.k],
    ec = m.sm != null && m.sl != null ? Math.abs(m.sm - m.sl) : 0;
  if (m.b) {
    if (m.r && !m.hors) M.verse(E, m.r > 0 ? m.b * (nj - 1) : -m.b, "Défi entre directeurs");
  } else if (m.r >= 0) ENJEUX[m.e].f(E, m.r ? 1 : 0.5);
  if (m.r > 0) d.mjG = (d.mjG || 0) + 1;
  if (m.r < 0) d.mjL = (d.mjL || 0) + 1;
  m.x = n
    ? m.b
      ? "Le défi est décliné. Chacun garde sa mise."
      : `Pas de duel. L'enjeu est partagé${E.tri ? "" : " en deux"}.`
    : !m.r
      ? m.b
        ? "Égalité. Chacun garde sa mise."
        : `Égalité. L'enjeu est partagé${E.tri ? "" : " en deux"}.`
      : `${m.r > 0 ? "Vous gagnez" : `${qui} gagne`}${ec && ec < 2e4 ? `, de ${sec(ec)}` : ""}.`;
  if (!n && m.r)
    m.x2 = E.tri
      ? `Depuis le début : ${d.mjG || 0} gagné${d.mjG > 1 ? "s" : ""}, ${d.mjL || 0} perdu${d.mjL > 1 ? "s" : ""}`
      : `Depuis le début : vous ${d.mjG || 0}, ${d.lui} ${d.mjL || 0}`;
  O.dit(E, `${J.t} : ${m.x} Enjeu : ${enjeu(m)}.`);
  if (m.r > 0) E.ev.push(["cug"]);
}
const tranche = (E, r, n) => {
  O.tous(E, { k: "mjf", i: D(E).mj.i, r, n });
  finit(E, r, n);
};
export function tic(E, dt, libre) {
  const d = D(E),
    m = d?.mj;
  if (!d) return;
  if (!m) {
    d.mjR = (d.mjR || 0) + dt;
    if (TR.chef(E) && libre && E.t > 90 && d.mjR > (d.mjP || 420) && !pretA(E)) cree(E, {});
    return;
  }
  m.s -= dt;
  if (m.ph == "fin") {
    if (m.s <= 0) d.mj = null;
    return;
  }
  if (E.tri && TR.chef(E)) {
    const ks = [0, 1, 2];
    if (m.ph == "prop") {
      const o = (k) => (k ? m.LO[k] : m.mo),
        oui = ks.filter((k) => o(k) > 0),
        att = ks.filter((k) => !o(k));
      if (!att.length || m.s <= 0) {
        if (oui.length < 2) tranche(E, 0, 1);
        else {
          O.tous(E, { k: "mjd", i: m.i, pa: oui });
          part(m, oui, 0);
        }
      }
    } else {
      const o = (k) => (k ? m.SL[k] : m.sm),
        F = m.pa.filter((k) => o(k) != null);
      if (F.length == m.pa.length || m.s <= 0) {
        const L = F.sort((a, b) => o(a) - o(b));
        tranche(E, !L.length || (L.length > 1 && o(L[0]) == o(L[1])) ? 0 : L[0] + 1, 0);
      }
    }
    return;
  }
  if (!TR.chef(E)) {
    if (m.s < -12) d.mj = null;
    return;
  }
  if (m.ph == "prop") {
    if (m.mo == 1 && m.lo == 1) {
      O.envoi(E, { k: "mjd", i: m.i });
      part(m);
    } else if (m.mo < 0 || m.lo < 0 || m.s <= 0) tranche(E, 0, 1);
  } else if (m.sm != null && m.sl != null) tranche(E, m.sm == m.sl ? 0 : m.sm < m.sl ? 1 : 2, 0);
  else if (m.s <= 0) tranche(E, m.sm != null && m.sl == null ? 0 : 0, 0);
}
const part = (m, pa, moi) => {
  m.ph = "jeu";
  m.s = DUREE;
  m.p = null;
  if (pa) {
    m.pa = pa;
    m.hors = pa.includes(moi) ? 0 : 1;
    if (m.hors) m.x = "Vous ne jouez pas cette fois.";
  }
};
const ici = (E, m) => {
  const x = D(E).mj;
  return x && x.i == m.i ? x : null;
};
export const RECU = {
  mj(E, { m }) {
    const d = D(E);
    if (TR.chef(E) || !JEUX[m?.k] || !ENJEUX[m.e] || (m.b && !MISES.includes(m.b))) return;
    d.mj = tablo(E, {
      i: m.i,
      k: m.k,
      e: m.e,
      b: m.b,
      de: m.de,
      g: +m.g || 0,
      ph: "prop",
      s: REPONSE,
      mo: m.de == TR.moi(E) + 1 ? 1 : 0,
      lo: m.de == 1 ? 1 : 0,
    });
    E.ev.push(["crie"]);
  },
  mjv(E, m) {
    const d = D(E);
    if (TR.chef(E) && !d.mj && JEUX[m.j] && MISES.includes(m.b)) cree(E, { k: m.j, b: m.b, de: TR.lui(E) + 1 });
  },
  mja(E, m) {
    const x = ici(E, m);
    if (x && TR.chef(E)) {
      x.lo = m.o > 0 ? 1 : -1;
      if (E.tri) x.LO[D(E).k] = x.lo;
    }
  },
  mjd(E, m) {
    const x = ici(E, m);
    if (x && x.ph == "prop") part(x, m.pa, TR.moi(E));
  },
  mjp(E, m) {
    const x = ici(E, m);
    if (x) {
      if (E.tri) {
        const v = (p) => (Array.isArray(p) ? p[1] : +p || 0);
        x.PR[D(E).k] = m.p;
        x.p = Object.values(x.PR).sort((a, b) => v(b) - v(a))[0];
      } else x.p = m.p;
    }
  },
  mjs(E, m) {
    const x = ici(E, m);
    if (x) {
      if (E.tri) x.SL[D(E).k] = +m.s;
      x.sl = x.sl == null ? +m.s : Math.min(x.sl, +m.s);
    }
  },
  mjf(E, m) {
    const x = ici(E, m);
    if (x && !TR.chef(E)) finit(E, m.r, m.n);
  },
};

/* ---------- seul : un exercice par trimestre environ, contre un temps à battre. Le temps à battre suit vos progrès */
const BASE = { ambu: 33, feu: 30, mass: 38, tri: 36, coul: 34 };
export const but = (E, k) => (E.mjM?.[k] ? Math.min(BASE[k] + 6, Math.max(E.mjM[k] + 1.5, BASE[k] - 9)) : BASE[k] + 5);
const PART = { exo_ambu: "ambu", exo_feu: "feu", exo_mass: "mass", exo_tri: "tri", exo_coul: "coul" };
export const seul = (E, k) => {
  const n = E.mjN || 1,
    e = enjeuDe(E, k, n);
  E.seulJ = {
    i: "s" + n + "-" + Math.floor(E.t),
    k,
    e,
    b: 0,
    g: Math.floor(V.de1(E, "mjg" + n) * 1e6),
    ph: "jeu",
    s: DUREE,
    but: Math.round(but(E, k) * 1e3),
    seul: 1,
    t0: Date.now(),
    p: 0,
  };
};
function finSeul(E, ms) {
  const m = E.seulJ;
  if (!m || m.sm != null) return;
  m.sm = Math.round(ms);
  const ok = ms <= m.but,
    s = ms / 1e3,
    x = (E.mjM ??= {});
  const rec = x[m.k] == null || s < x[m.k];
  if (ms < 45e3 && rec) x[m.k] = Math.round(s * 10) / 10;
  ENJEUX[m.e].f(E, ok ? 1 : 0.3);
  if (ok) E.ev.push(["cug"]);
  m.r = ok ? 1 : -1;
  m.ph = "fin";
  m.fx = Date.now();
  m.x = ok
    ? `Réussi en ${sec(ms)}.`
    : ms < 45e3
      ? `${sec(ms)}. Il fallait moins de ${sec(m.but)}.`
      : "Pas terminé. L'année prochaine, peut-être.";
  m.x2 = rec && ms < 45e3 ? "Votre meilleur temps" : x[m.k] ? `Votre meilleur temps : ${sec(x[m.k] * 1e3)}` : "";
  E.ev.push([
    "dit",
    `${JEUX[m.k].t} : ${m.x} ${ok ? "Vous obtenez" : "Vous obtenez un tiers de l'enjeu"} : ${ENJEUX[m.e].x}.`,
  ]);
}
/* la toile vit hors des règles : le temps se compte ici à la montre, la partie est arrêtée pendant l'exercice */
export function ticSeul(E) {
  const m = E.seulJ;
  if (!m) return;
  if ((m.ph == "fin" && Date.now() - m.fx > 4500) || Date.now() - m.t0 > 7e4) E.seulJ = null;
  else if (m.ph == "jeu") m.p = Math.min(1, Math.max(0, Date.now() - m.t0 - 3e3) / m.but);
}
export function passe(E) {
  if (D(E) || E.nuit) return;
  const j = Math.floor(E.t);
  if (E.mjJ === j) return;
  E.mjJ = j;
  E.mjP ??= E.t < 70 ? 74 : j + 20;
  if (j >= E.mjP && !(E.cartes || []).length) {
    E.mjN = (E.mjN || 0) + 1;
    E.mjP = j + 190 + Math.floor(V.de1(E, "mjp" + E.mjN) * 60);
    V.pose(E, "exo_" + tour(E, E.mjN));
  }
}
const INV = {
  ambu: "Le SAMU organise sa course de l'année, sur route fermée. Il manque un conducteur.",
  feu: "L'école du feu a une tour, de l'eau, et une place libre dans l'équipe.",
  mass: "Journée des gestes qui sauvent. Cent personnes regardent, et le mannequin attend.",
  tri: "L'infirmière d'accueil propose d'échanger les places pendant une matinée d'exercice. Les patients sont des acteurs.",
  coul: "Un brancardier parie que vous ne tiendrez pas une matinée dans ses couloirs.",
};
export const CARTE = Object.fromEntries(
  Object.entries(PART).map(([c, k]) => [
    c,
    {
      t: JEUX[k].t,
      j: 20,
      d: 1,
      txt: (E) => `${INV[k]} À gagner : ${ENJEUX[enjeuDe(E, k, E.mjN || 1)].x}.`,
      c: [
        {
          t: "J'y vais",
          e: (E) => `Moins de ${Math.round(but(E, k))} secondes pour tout gagner. Sinon, un tiers.`,
          f: (E) => {
            seul(E, k);
          },
        },
        {
          t: "Envoyer un cadre",
          e: (E) => "Un tiers de l'enjeu, sans jouer.",
          f: (E) => {
            ENJEUX[enjeuDe(E, k, E.mjN || 1)].f(E, 0.3);
          },
        },
      ],
    },
  ]),
);

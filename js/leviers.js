/* Trouver des moyens sans changer le rythme de la caisse : projets de l'ARS avec contrepartie, recettes propres, mécénat.
   Droit : le fonds d'intervention régional se contracte, et les sommes peuvent être reprises si l'engagement n'est pas tenu (CSP, R. 1435-33 ; circulaire SG/DGOS/2014/96).
   L'aide à l'investissement est conditionnée à des mesures d'efficience et à la mutualisation des fonctions support (instruction DGOS/FIP3/DSS/1A/2026/23 du 11 mai 2026).
   Les montants, les délais et les seuils sont des réglages du jeu. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import { SERV } from "./donnees.js";
import { eur } from "./contrat.js";
import { rendement } from "./acces.js";
const AN = 364,
  lim = (x, a, b) => Math.max(a, Math.min(b, x)),
  pc = (v) => (v * 100).toLocaleString("fr", { maximumFractionDigits: 1 }) + " %",
  min = (s) => s[0].toLowerCase() + s.slice(1),
  nb = (n, m) => `${n.toLocaleString("fr")} ${m}${n > 1 ? "s" : ""}`;
/* un compteur depuis le début de la partie */
const cum = (E, k) => E.passe.reduce((s, a) => s + (a[k] || 0), 0) + (E.an[k] || 0),
  CLES = ["sorties", "partis", "transf", "jour", "sej", "parS", "int", "pers"],
  releve = (E) => Object.fromEntries(CLES.map((k) => [k, cum(E, k)])),
  depuis = (E, p) => {
    const o = {};
    for (const k of CLES) o[k] = cum(E, k) - p.c0[k];
    return o;
  };
const partis = (A) => A.partis / Math.max(1, A.sorties + A.partis + A.transf),
  transf = (A) => A.transf / Math.max(1, A.sorties + A.partis + A.transf),
  jour = (A) => A.jour / Math.max(1, A.sej),
  interim = (A) => A.int / Math.max(1, A.pers + A.int);
const der = (E) => E.passe.at(-1) || E.an,
  vis = (E) =>
    E.bats
      .filter((b) => b.ok && !b.ch && !b.som && b.niv < SERV[b.k].nivs && SERV[b.k].g == "soin" && (b.oc ?? 0) > 0.88)
      .sort((x, y) => y.oc - x.oc)[0];
const regle = (E, k) => (E.regles || []).some((r) => r.k == k);
/* si : peut-on le proposer. aide : k€. j : durée. x : la contrepartie. etat : [tenu, texte de suivi]. a : le lieu où agir */
export const PROJ = {
  murs: {
    t: "Aide à l'investissement",
    de: (E) => {
      const b = vis(E);
      return b && { b: b.id, n: b.niv + 1, s: b.k };
    },
    si: (E) => !!vis(E),
    aide: (E, p) => Math.round((M.coutTotal(p.s, 2) * 0.4) / 50) * 50,
    j: 308,
    x: (p) =>
      `Ouvrir un niveau de plus ${SERV[p.s].de}, et acheter avec les hôpitaux voisins tant que dure la convention. C'est une des règles de la maison.`,
    etat: (E, p) => {
      const b = E.bats.find((z) => z.id == p.b),
        o = !!b && b.niv >= p.n && !b.ch,
        r = regle(E, "achats");
      return [
        o && r,
        `${o ? "Niveau ouvert" : b?.ch ? "Chantier en cours" : "Niveau à construire"}. ${r ? "Achats groupés en place." : "Achats groupés à activer dans les règles."}`,
      ];
    },
    a: (E, p) => (regle(E, "achats") ? { b: p.b } : { regles: 1 }),
  },
  porte: {
    t: "Soins non programmés",
    si: (E) => partis(der(E)) > 0.02,
    de: (E) => ({ but: Math.max(0.02, Math.round(partis(der(E)) * 700) / 1000) }),
    aide: () => 320,
    j: 364,
    x: (p) => `Sur un an, pas plus de ${pc(p.but)} de départs sans être vu.`,
    etat: (E, p) => {
      const v = partis(depuis(E, p));
      return [v <= p.but, `${pc(v)} depuis la signature, pour ${pc(p.but)} au plus.`];
    },
    a: (E) => ({ b: E.bats.find((b) => b.k == "urg")?.id }),
  },
  equipes: {
    t: "Conditions de travail",
    si: (E) => der(E).parS > 4,
    de: (E) => ({
      but: Math.max(3, Math.round((E.passe.length ? der(E).parS : (E.an.parS * AN) / Math.max(60, E.t % AN)) * 0.9)),
    }),
    aide: () => 280,
    j: 364,
    x: (p) => `Sur un an, pas plus de ${nb(p.but, "départ")} d'agents, et moins de 2 % d'intérim.`,
    etat: (E, p) => {
      const A = depuis(E, p);
      return [
        A.parS <= p.but && interim(A) < 0.02,
        `${nb(A.parS, "départ")} depuis la signature, pour ${p.but} au plus. Intérim à ${pc(interim(A))}.`,
      ];
    },
    a: () => ({ ecr: "equipes" }),
  },
  jour: {
    t: "Rentrer le soir même",
    si: (E) => E.bats.some((b) => b.ok && b.k == "hdj"),
    de: (E) => ({ but: Math.min(0.7, Math.round((jour(der(E)) + 0.05) * 100) / 100) }),
    aide: () => 300,
    j: 364,
    x: (p) => `Sur un an, ${pc(p.but)} de séjours sans nuit.`,
    etat: (E, p) => {
      const v = jour(depuis(E, p));
      return [v >= p.but, `${pc(v)} depuis la signature, pour ${pc(p.but)} au moins.`];
    },
    a: (E) => ({ b: E.bats.find((b) => b.k == "hdj")?.id }),
  },
  comptes: {
    t: "Comptabilité analytique",
    si: (E) => !E.bats.some((b) => b.k == "dim") && M.permis(E).has("dim"),
    de: () => ({}),
    aide: () => 220,
    j: 224,
    x: () => "Ouvrir l'information médicale, équipe au complet.",
    etat: (E) => {
      const b = E.bats.find((b) => b.k == "dim"),
        o = !!b?.ok && b.s >= M.cible(b, "S");
      return [
        o,
        o
          ? "Service ouvert, équipe au complet."
          : b?.ok
            ? "Il manque du monde dans l'équipe."
            : b
              ? "Chantier en cours."
              : "Service à construire.",
      ];
    },
    a: (E) => (E.bats.some((b) => b.k == "dim") ? { b: E.bats.find((b) => b.k == "dim").id } : { o: "dim" }),
  },
  voisin: {
    t: "Accueillir les patients d'un hôpital voisin",
    si: (E) => E.bats.length > 6 && M.annee(E) > 1,
    de: (E) => ({ but: Math.max(0.05, Math.round(transf(der(E)) * 110) / 100) }),
    aide: () => 520,
    j: 364,
    m: [["vague", 1.08]],
    x: (p) => `8 % de patients en plus aux urgences pendant un an, avec ${pc(p.but)} de transferts au plus.`,
    etat: (E, p) => {
      const v = transf(depuis(E, p));
      return [v <= p.but, `${pc(v)} de transferts depuis la signature, pour ${pc(p.but)} au plus.`];
    },
    a: () => ({ ecr: "flux" }),
  },
};
const conv = (E) => (E.lev ??= { L: [], vu: {}, rec: {}, fini: [] });
export const MAXC = 2;
/* ce que l'ARS propose aujourd'hui. Un projet déjà signé ne revient qu'après deux ans */
export function offres(E) {
  const C = conv(E);
  return Object.keys(PROJ)
    .filter((k) => !C.L.some((p) => p.k == k) && !(E.t < (C.vu[k] ?? -9999) + 728) && PROJ[k].si(E))
    .map((k) => {
      const p = { k, ...PROJ[k].de(E) };
      p.m = PROJ[k].aide(E, p);
      return p;
    });
}
export const peutSigner = (E) =>
  E.t < 120
    ? "L'ARS ouvre ses appels à projets au printemps de la première année."
    : conv(E).L.length >= MAXC
      ? "Deux conventions au plus en même temps."
      : E.conf.tut < 35
        ? "L'ARS n'a plus assez confiance : 35 au moins."
        : "";
export function signe(E, k) {
  if (peutSigner(E)) return null;
  const p = offres(E).find((p) => p.k == k);
  if (!p) return null;
  const C = conv(E),
    P = PROJ[k];
  p.t0 = E.t;
  p.fin = E.t + P.j;
  p.c0 = releve(E);
  p.ac = Math.round(p.m * 0.6);
  C.L.push(p);
  C.vu[k] = E.t;
  M.verse(E, p.ac, `${P.t} : avance de l'ARS`);
  for (const [c, v] of P.m || []) V.effet(E, c, v, P.j);
  V.apprends(E, "fir");
  return `Convention signée. ${eur(p.ac)} versés aujourd'hui, ${eur(p.m - p.ac)} si l'engagement est tenu.`;
}
export const suivi = (E, p) => PROJ[p.k].etat(E, p);
/* un projet de construction se clôt dès qu'il est tenu ; un projet mesuré attend son terme */
function clos(E, p, ok) {
  const C = conv(E);
  C.L.splice(C.L.indexOf(p), 1);
  C.fini.push({ k: p.k, ok, t: E.t });
  if (ok) {
    M.verse(E, p.m - p.ac, `${PROJ[p.k].t} : solde de l'ARS`);
    V.conf(E, "tut", 4);
    E.ev.push(["dit", `${PROJ[p.k].t} : engagement tenu. L'ARS verse le solde, ${eur(p.m - p.ac)}.`]);
  } else {
    M.verse(E, -p.ac, `${PROJ[p.k].t} : avance à rendre`);
    V.conf(E, "tut", -6);
    E.ev.push(["dit", `${PROJ[p.k].t} : engagement manqué. L'ARS reprend les ${eur(p.ac)} versés.`]);
  }
}

/* ---------- les recettes de la maison : elles rapportent un peu, et chacune déplaît à quelqu'un */
const nuits = (E) =>
  E.bats
    .filter((b) => b.ok && SERV[b.k].g == "soin" && !["urg", "hdj", "dia", "rea"].includes(b.k))
    .reduce((s, b) => s + (b.oc ?? 0) * M.places(E, b), 0) * 365;
const exam = (E) =>
  ["ima", "lab"].map((k) => E.bats.find((b) => b.k == k && b.ok && !b.som)).filter((b) => b && (b.oc ?? 1) < 0.6);
export const REC = {
  chambres: {
    t: "Chambres particulières",
    n: ["Non", "Sur demande, une sur dix", "Sur demande, une sur quatre"],
    v: (E, n) => nuits(E) * [0, 0.1, 0.25][n] * 0.05,
    m: (n) =>
      n == 2
        ? [
            ["usa", -5],
            ["los", 1.02],
          ]
        : [["usa", -1]],
    x: [
      "Aucun supplément n'est demandé.",
      "50 € la nuit, réglés par le patient ou sa complémentaire.",
      "50 € la nuit. Les lits se placent moins facilement : séjours plus longs de 2 %, confiance des habitants −5.",
    ],
  },
  parking: {
    t: "Stationnement payant",
    n: ["Gratuit", "Visiteurs", "Visiteurs et agents", "Proches exemptés"],
    v: (E, n) =>
      [
        0,
        der(E).sorties * 0.004,
        der(E).sorties * 0.004 + E.bats.reduce((s, b) => s + b.s + b.m, 0) * 0.24,
        der(E).sorties * 0.0022,
      ][n] * rendement(E),
    m: (n) =>
      n == 3
        ? [["usa", -1]]
        : n == 2
          ? [
              ["usa", -3],
              ["soi", -6],
            ]
          : [["usa", -3]],
    x: [
      "Tout le monde se gare où il peut.",
      "Environ 4 € par passage. Confiance des habitants −3.",
      "240 € par an et par agent. Confiance des soignants −6. Un délégué a mesuré la distance jusqu'au supermarché, dont le parking est gratuit.",
      "Gratuit pour les patients hospitalisés et leurs proches, payant pour les autres. Confiance des habitants −1.",
    ],
  },
  examens: {
    t: "Examens pour la clinique",
    n: ["Non", "Oui"],
    si: (E) => exam(E).length,
    v: (E, n) => (n ? exam(E).reduce((s, b) => s + (0.75 - (b.oc || 0)) * (b.k == "ima" ? 190 : 120) * b.niv, 0) : 0),
    m: () => [
      ["fat", 3],
      ["med", -3],
    ],
    x: [
      "Les appareils ne servent qu'à vos patients.",
      "Les appareils peu utilisés travaillent pour la clinique d'en face. Fatigue +3, confiance des médecins −3.",
    ],
  },
};
export const niv = (E, k) => conv(E).rec[k] || 0;
export function regleRec(E, k, n) {
  const C = conv(E);
  C.rec[k] = n;
  V.apprends(E, "titre3");
}
export const produit = (E, k, n = niv(E, k)) => (n && (!REC[k].si || REC[k].si(E)) ? Math.round(REC[k].v(E, n)) : 0);
export const recettes = (E) => (E.lev ? Object.keys(REC).reduce((s, k) => s + produit(E, k), 0) : 0);
export function modifs(E) {
  if (!E.lev) return [];
  const m = [];
  for (const k in REC) {
    const n = niv(E, k);
    if (n && (!REC[k].si || REC[k].si(E))) for (const [cle, v] of REC[k].m(n)) m.push({ cle, v });
  }
  const d = recettes(E);
  if (d) m.push({ cle: "dot", v: d });
  return m;
}

/* ---------- le mécénat : une collecte par an, dont le produit suit la confiance des habitants */
export const PRIXCOL = 45,
  attendu = (E) => Math.round(lim((E.conf.usa - 25) * 6.5, 0, 420) / 10) * 10;
export const peutCol = (E) => (E.t < 120 ? 0 : !(E.t < (conv(E).col ?? -999) + AN) && !E.lev.colF);
export function collecte(E) {
  if (!peutCol(E) || E.argent < PRIXCOL) return null;
  const C = conv(E);
  C.col = E.t;
  C.colF = E.t + 70;
  M.verse(E, -PRIXCOL, "Frais de la collecte");
  V.apprends(E, "mecenat");
  return "La collecte est lancée. Résultat dans dix semaines, selon la confiance des habitants.";
}
export function passe(E) {
  const C = E.lev;
  if (!C) return;
  E.an.prop = (E.an.prop || 0) + recettes(E) / AN;
  for (const p of [...C.L]) {
    const [ok] = suivi(E, p);
    if (["murs", "comptes"].includes(p.k) ? ok : E.t >= p.fin && ok) clos(E, p, 1);
    else if (E.t >= p.fin) clos(E, p, 0);
  }
  if (C.colF && E.t >= C.colF) {
    C.colF = 0;
    const m = attendu(E);
    M.verse(E, m, "Collecte auprès des habitants");
    E.ev.push([
      "dit",
      m > 60
        ? `La collecte a réuni ${eur(m)}. Le principal donateur a choisi l'emplacement de la plaque : dans l'ascenseur, pour être lu.`
        : `La collecte a réuni ${eur(m)}. Elle avait coûté ${eur(PRIXCOL)}.`,
    ]);
  }
}

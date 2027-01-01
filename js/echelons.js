/* Les rangs de l'hôpital et ce qu'ils demandent, du petit hôpital au CHU. Lecture seule : les montées, pertes et conventions sont dans rang.js. */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import * as TR from "./trio.js";
export const vifs = (E) => E.bats.filter((b) => b.ok && b.k != "arb");

const a = (E, ...K) => K.every((k) => vifs(E).some((b) => b.k == k));

const nb = (n, m) => `${n.toLocaleString("fr")} ${m}${n > 1 ? "s" : ""}`;

export const pc = (x) => Math.round(x * 100);
const antenne = (E) => !!E.par?.L.some((p) => p.k == "chu" && p.ok);

export const faculte = (E) => !!E.par?.L.some((p) => p.k == "univ" && p.ok);
const nS = (n) => ({
  t: `${n} services ouverts`,
  v: (E) => `${vifs(E).length} aujourd'hui`,
  ok: (E) => vifs(E).length >= n,
});

const cf = (k, nom, n) => ({
  t: `Confiance ${nom} à ${n}`,
  v: (E) => `${Math.round(E.conf[k])} aujourd'hui`,
  ok: (E) => E.conf[k] >= n,
});

const sv = (t, ...K) => ({
  t,
  v: (E) => {
    const m = K.filter((k) => !a(E, k));
    return K.length == 1
      ? "pas encore ouvert"
      : m.length == K.length
        ? "aucun des " + m.length
        : "il manque : " + m.map((k) => SERV[k].nom.toLowerCase()).join(", ");
  },
  ok: (E) => a(E, ...K),
});

const pt = (n) => ({
  t: `${n} % des patients du territoire soignés chez vous`,
  v: (E) => `${pc(M.part(E))} % aujourd'hui`,
  ok: (E) => M.part(E) * 100 >= n,
});

const AN = 364;

const D = (E) => E.duo || E.riv;

export const C = (E) => D(E)?.titu;

export const titre = (E) => !D(E) || !!C(E)?.m;

const tenuL = (E) => !!C(E)?.l && !C(E).m;

export const mois = (j) => {
  const n = Math.max(1, Math.ceil(j / 30.4));
  return `${n} mois`;
};
export const chez = (E) =>
  E.duo ? `chez ${E.tri && C(E)?.lk != null ? TR.nomDe(E, C(E).lk) : E.duo.lui}` : "dans un autre hôpital de la région";
/* m : effets, une fois le rang atteint. Ils remplacent ceux du rang précédent */
export const RANGS = [
  {
    t: "Hôpital de proximité",
    c: "#6f7f8c",
    x: "Des urgences, et bientôt de la médecine. Le reste traverse le pont.",
    e: "",
    m: [],
    q: [],
  },
  {
    t: "Centre hospitalier",
    c: "#23479a",
    x: "On vient ici pour être soigné, plus seulement pour être orienté.",
    e: "Candidats +3 %, 60 000 € par an de l'ARS.",
    m: [
      ["rec", 1.03],
      ["dot", 60],
    ],
    q: [nS(5), sv("Médecine, imagerie et laboratoire", "med", "ima", "lab"), cf("usa", "des usagers", 45)],
  },
  {
    t: "Hôpital de recours",
    c: "#197754",
    x: "Les hôpitaux voisins vous envoient ce qu'ils ne savent pas faire.",
    e: "Candidats médecins +6 %, 140 000 € par an de l'ARS, 3 % de patients en plus.",
    m: [
      ["rec", 1.03],
      ["recM", 1.06],
      ["dot", 140],
      ["vague", 1.03],
    ],
    q: [nS(9), sv("Chirurgie et bloc opératoire", "chir", "bloc"), cf("tut", "de l'ARS", 45), pt(60)],
  },
  {
    t: "Centre hospitalier régional",
    c: "#d06a12",
    x: "Les soins les plus lourds de la région se font sur l'île.",
    e: "Candidats médecins +10 %, 240 000 € par an de l'ARS, 6 % de patients en plus.",
    m: [
      ["rec", 1.04],
      ["recM", 1.1],
      ["dot", 240],
      ["vague", 1.06],
    ],
    q: [nS(11), sv("Soins critiques", "rea"), cf("tut", "de l'ARS", 50), cf("med", "des médecins", 50), pt(65)],
  },
  {
    t: "Centre hospitalier universitaire",
    c: "#6a3f9c",
    x: "On y soigne, on y enseigne et on y cherche, souvent dans le même couloir.",
    e: "Candidats médecins +30 %, 900 000 € par an pour l'enseignement et la recherche, 8 % de patients en plus. Séjours plus longs de 2 %.",
    m: [
      ["rec", 1.06],
      ["recM", 1.3],
      ["dot", 900],
      ["vague", 1.08],
      ["los", 1.02],
    ],
    q: [
      sv("École d'infirmiers", "ifsi"),
      {
        t: "Une antenne du CHU voisin, ou votre plateau de recherche",
        v: () => "à négocier dans l'écran Politique",
        ok: (E) => antenne(E) || (E.vo?.n?.rech || 0) >= 3,
      },
      cf("med", "des médecins", 60),
      {
        t: "Convention votée avec l'université, faculté bâtie",
        v: (E) => (E.par?.L.some((p) => p.k == "univ") ? "faculté en chantier" : "à négocier dans l'écran Politique"),
        ok: (E) => faculte(E) || !!C(E)?.g,
      },
      {
        t: "Le titre : un seul CHU à la fois",
        v: (E) => (tenuL(E) ? `il est ${chez(E)}, révision dans ${mois(C(E).rv - E.t)}` : "attribué à la signature"),
        ok: (E) => titre(E),
      },
    ],
  },
];
export const rang = (E) => E.rang || 0;
/* la convention avec l'université se négocie dès que tout le reste est prêt */
export const peutUniv = (E) => rang(E) >= 3 && !C(E)?.l && !C(E)?.m && RANGS[4].q.slice(0, 3).every((q) => q.ok(E));

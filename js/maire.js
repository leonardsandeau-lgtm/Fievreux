/* Le maire, les élections municipales et le conseil de surveillance : là où la ville, la maison et l'ARS se croisent. Chaque voix a une cause, toujours affichée.
   Droit : neuf ou quinze membres, un tiers d'élus, un tiers du personnel (commission médicale, soignants, syndicats), un tiers de personnalités qualifiées, dont deux usagers (CSP, L. 6143-5 et R. 6143-1 et s. ; page de l'ARS Hauts-de-France, page de la FHF) ;
   il se réunit au moins quatre fois par an, élit son président parmi les élus et les personnalités qualifiées, et délibère sur le compte financier et l'affectation des résultats.
   Dans le jeu : neuf sièges, une grande séance par an, un mandat de maire de deux ans. Candidats et votes inventés. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as P from "./politique.js";
import * as VI from "./ville.js";
import * as EC from "./ecologie.js";
import * as MA from "./mairie.js";
import * as TR from "./trio.js";
import { SYND, VERT, GENS } from "./gens.js";
const AN = 364,
  lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  D = (E) => E.duo || E.riv,
  jour = (E) => Math.floor(E.t),
  min = (s) => s.replace(/^./, (c) => c.toLowerCase()),
  pl = (n, m) => `${n} ${m}${n > 1 && !m.endsWith("s") ? "s" : ""}`,
  liste = (L) => L.join(", ").replace(/, ([^,]*)$/, " et $1");
let O = null;
export const relie = (o) => (O = o);
/* p : tourné vers le port et l'emploi. v : écologiste */
export const COUL = {
  p: { t: "tourné vers le port", c: "#23479a", nom: GENS_P },
  v: { t: "écologiste", c: "#197754", nom: () => VERT.n },
};
function GENS_P() {
  return GENS.maire.n;
}
const mandats = (E) => VI.vi(E).X.filter((x) => x.k == "maire" && x.j <= E.t);
export const couleur = (E) => mandats(E).at(-1)?.c || E.ma0 || "p";
export const nom = (E, c = couleur(E)) => COUL[c].nom();
/* une élection les années impaires, à partir de la troisième */
const SCR = 86,
  CAMP = 56;
export const election = (an) => an > 2 && an % 2 == 1;
export const campagne = (E) => {
  const q = jour(E) % AN;
  return election(M.annee(E)) && q >= CAMP && q <= SCR && !mandats(E).some((x) => x.n == M.annee(E));
};
export const prochaine = (E) => {
  let an = M.annee(E);
  if (!election(an) || jour(E) % AN > SCR)
    do an++;
    while (!election(an));
  return (an - 1) * AN + SCR - jour(E);
};
/* les jours de grève de l'année écoulée, locaux et nationaux */
export const greves = (E) =>
  Math.round((E.an.grJ || 0) + (E.passe.at(-1)?.grJ || 0) * (1 - (jour(E) % AN) / AN) + (D(E)?.gn?.moi > 20 ? 4 : 0));
/* ce qui a pesé, dans l'ordre : positif pour le candidat écologiste */
function causes(E) {
  const d = D(E),
    R = d?.R,
    c = couleur(E),
    s = c == "v" ? 1 : -1,
    m2 = (a, b) => (b == null ? a : (a + b) / 2),
    RR = TR.liens(E)
      .map((l) => l.R)
      .filter(Boolean),
    m3 = (a, f) => (E.tri ? RR.reduce((s, r) => s + (f(r) ?? a), a) / (1 + RR.length) : m2(a, R && f(R))),
    L = [
      ["l'usure du pouvoir", -3 * s * mandats(E).filter((x) => x.c == c).length || -1.5 * s],
      ["la transition des hôpitaux", lim((m3(EC.note(E), (r) => r.mq?.eco) - 28) * 0.2, -6, 8)],
      ["la satisfaction des habitants", lim((m3(E.conf.usa, (r) => r.usa) - 62) * 0.22, -6, 6) * s],
      ["les grèves", -lim(m3(greves(E), (r) => r.mq?.gre) * 0.5, 0, 6) * s],
      ["les tramways et les métros", VI.lignesDe(E).filter((x) => x.n > 1 && x.f <= E.t).length * 2.5],
    ];
  const sou = (v, u) => (v ? L.push(["le soutien d'un hôpital", v * (2 + u / 20)]) : 0);
  sou(E.cam?.an == M.annee(E) ? E.cam.v : 0, E.conf.usa);
  if (d) for (const r of E.tri ? RR : [R]) sou(r?.mq?.cam || 0, r?.usa || 60);
  L.push(["l'humeur du dimanche", (V.de1(E, "mu" + M.annee(E)) - 0.5) * 11]);
  return L;
}
/* celui qui compte annonce le résultat aux deux : l'hôte, ou le joueur seul */
function vote(E) {
  const an = M.annee(E),
    L = causes(E),
    t = L.reduce((s, z) => s + z[1], 0),
    v = lim(50 + t, 31, 69),
    c = v > 50 ? "v" : "p",
    sg = c == "v" ? 1 : -1,
    W = L.filter((z) => z[1] * sg > 1)
      .sort((a, b) => (b[1] - a[1]) * sg)
      .slice(0, 2)
      .map((z) => z[0]);
  VI.ajoute(E, { k: "maire", s: 0, n: an, c, j: jour(E), v: Math.round((c == "v" ? v : 100 - v) * 10) / 10, w: W });
}
function resultat(E, x) {
  const av = E.ma || "p",
    g = P.pol(E).g.maire,
    ch = av != x.c,
    moi = E.cam?.an == x.n ? E.cam.v : null,
    ok = moi ? moi > 0 == (x.c == "v") : 0;
  E.ma = x.c;
  if (ch) {
    g.r = 50;
    g.m = [];
    g.vu = -99;
  }
  if (moi)
    P.bouge(
      E,
      "maire",
      ok ? 14 : -14,
      ok ? "Vous l'avez soutenu pendant la campagne" : "Vous souteniez l'autre candidat",
    );
  const t = `${nom(E, x.c)}, ${COUL[x.c].t}, ${ch ? "devient maire" : "reste maire"} avec ${x.v.toLocaleString("fr")} % des voix.${x.w?.length ? ` Ce qui a pesé : ${liste(x.w)}.` : ""} ${x.c == "v" ? "Les chantiers écologiques coûtent 20 % de moins et avancent plus vite. Au conseil municipal, sa voix va à l'hôpital le plus écologique." : "Les chantiers écologiques avancent moins vite. Au conseil municipal, sa voix va à l'hôpital qui emploie le plus."}${moi ? (ok ? " Il se souvient de votre soutien." : " Il se souvient aussi de votre soutien, à l'autre.") : ""}`;
  P.journal(E, t, COUL[x.c].c);
  E.ev.push(["dit", t]);
  if (D(E)) {
    O?.note(E, t);
    E.ev.push(["duo", "suite"]);
  }
}
/* au conseil municipal, le maire compte comme un quartier */
export const penchant = (E) =>
  Math.round(
    P.pol(E).g.maire.r * 0.6 +
      (couleur(E) == "v" ? EC.note(E) * 0.9 : Math.min(60, E.bats.reduce((s, b) => s + b.s + b.m, 0) * 0.09)),
  );
export const PEN = 6;

/* ---------- le conseil de surveillance : neuf sièges, neuf raisons */
const LIEU = ["port", "vieille", "campus", "halles", "hauts"];
export function conseil(E, x = {}) {
  const p = P.pol(E),
    g = (k) => p.g[k].r - 50,
    d = D(E),
    c = couleur(E),
    X = [],
    S = P.sieges(E),
    tete = Object.keys(S).sort((a, b) => p.sy[b] - p.sy[a])[0],
    q = SYND[tete].qui,
    re = E.an.rec + E.an.dot,
    res = re > 50 ? M.resultat(E) / re : 0,
    at = E.attU * 1440,
    gr = greves(E),
    der = [...LIEU].sort((a, b) => (d && d.R ? MA.diff(E, b) - MA.diff(E, a) : 0));
  const s = (col, q, nom, ...L) => {
    L = L.filter((z) => z);
    const t = L.reduce((a, z) => a + z[1], 0),
      v = t >= 5 ? 1 : t <= -5 ? -1 : 0,
      k = L.filter((z) => (v ? z[1] * v > 0 : 1)).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0];
    X.push({ col, q, nom, v, t, c: k ? k[0] : "" });
  };
  const pub = x.pub ? (E.conf.usa - 55) * 0.6 : 0,
    app = x.app ? 12 : 0;
  s(
    0,
    "maire",
    nom(E) + ", maire",
    ["vos relations", g("maire")],
    c == "v"
      ? ["votre note écologique", (EC.note(E) - 32) * 0.35]
      : ["les postes vides chez vous", E.bats.some((b) => b.ok && b.s < M.cible(b, "S") * 0.85) ? -7 : 5],
    gr > 3 && ["les jours de grève", -Math.min(14, gr)],
  );
  if (d?.R) {
    const k1 = der[0],
      k2 = der[4];
    s(
      0,
      "",
      MA.QUARTIERS[k1].el.split(",")[0] + ", " + min(MA.QUARTIERS[k1].t),
      ["le soutien de son quartier", lim(MA.diff(E, k1), -20, 20) + 2],
      app && ["votre appel de la veille", app],
      pub && ["la salle", pub * 0.5],
    );
    s(
      0,
      "",
      MA.QUARTIERS[k2].el.split(",")[0] + ", " + min(MA.QUARTIERS[k2].t),
      ["le soutien de son quartier", lim(MA.diff(E, k2), -20, 20)],
      app && ["votre appel de la veille", app],
      pub && ["la salle", pub * 0.5],
      x.sou && ["une question très précise, arrivée sans signature", -14],
    );
  } else {
    s(
      0,
      "",
      "L'élue du port",
      ["l'attente aux urgences", lim((25 - at) * 0.5, -16, 12)],
      app && ["votre appel de la veille", app],
      pub && ["la salle", pub * 0.5],
    );
    s(
      0,
      "",
      "L'élu de la vieille ville",
      ["votre réputation", (E.conf.usa - 60) * 0.6],
      app && ["votre appel de la veille", app],
      pub && ["la salle", pub * 0.5],
    );
  }
  s(
    1,
    "roche",
    "Docteur Roche, médecins",
    ["vos relations", g("roche") * 0.7],
    ["la confiance des médecins", (E.conf.med - 58) * 0.4],
  );
  s(
    1,
    "odile",
    "Odile Marchetti, soignants",
    ["vos relations", g("odile") * 0.7],
    ["la fatigue des équipes", (38 - (E.fm || 30)) * 0.6],
  );
  s(
    1,
    q || "",
    `${SYND[tete].t}, syndicat en tête`,
    q ? ["vos relations", g(q) * 0.6] : ["la confiance des soignants", (E.conf.soi - 55) * 0.5],
    ["la tension sociale", (38 - p.ten) * 0.45],
  );
  s(
    2,
    "",
    "Une représentante des usagers",
    ["la confiance des habitants", (E.conf.usa - 58) * 0.6],
    pub && ["la salle", pub],
  );
  s(
    2,
    "",
    "Un représentant des usagers",
    ["l'attente et les départs sans soins", lim((22 - at) * 0.5, -14, 10)],
    ["la confiance des habitants", (E.conf.usa - 62) * 0.3],
    pub && ["la salle", pub],
  );
  s(
    2,
    "castaing",
    "Une personnalité choisie par l'ARS",
    ["les comptes", lim(res * 180, -16, 14)],
    ["la confiance de l'ARS", (E.conf.tut - 55) * 0.35],
    d?.vus && ["vos affaires", -5 * Math.min(3, d.vus)],
  );
  const pour = X.filter((z) => z.v > 0).length,
    contre = X.filter((z) => z.v < 0).length;
  return { L: X, pour, contre, ok: pour > contre };
}
const SEANCE = 120,
  DEB = 106;
export const seance = (E) => {
  const q = jour(E) % AN;
  return q <= SEANCE && !(E.cseA == M.annee(E)) ? SEANCE - q : AN - q + SEANCE;
};
const souffle = (E) => D(E)?.sou === M.annee(E);
const quartiers = (E, v) => {
  const q = D(E)?.q;
  if (q) for (const k in q) q[k] = lim(q[k] + v, -30, 70);
};
function tient(E, x) {
  const an = M.annee(E),
    C = conseil(E, { ...x, sou: souffle(E) }),
    non = C.L.filter((z) => z.v < 0),
    oui = C.L.filter((z) => z.v > 0),
    raison = (L) => liste([...new Set(L.map((z) => z.c))].slice(0, 3));
  E.cseA = an;
  E.cse = {
    an,
    ok: C.pour > C.contre ? 1 : C.pour < C.contre ? -1 : 0,
    L: C.L.map((z) => ({ nom: z.nom, v: z.v, c: z.c })),
  };
  let t = `Conseil de surveillance : ${C.pour} pour, ${C.contre} contre. `;
  if (C.pour > C.contre) {
    V.conf(E, "tut", 3);
    V.conf(E, "usa", 2);
    if (D(E)) O?.gagne(E, 2);
    quartiers(E, 2);
    t += `Votre compte est approuvé${oui.length ? `, grâce à ${raison(oui)}` : ""}. Confiance de l'ARS +3, des habitants +2${D(E) ? ", 2 points d'influence, et tous les quartiers un peu mieux disposés" : ""}.`;
  } else if (C.pour < C.contre) {
    V.conf(E, "tut", -5);
    V.conf(E, "usa", -3);
    quartiers(E, -4);
    P.pol(E).parT = Math.max(P.pol(E).parT || 0, E.t + 90);
    t += `Votre compte est refusé, à cause de : ${raison(non)}. Confiance de l'ARS −5, des habitants −3. Aucun partenaire ne signe avec vous pendant trois mois.`;
  } else {
    V.conf(E, "tut", -1);
    t += "Égalité. Le compte est renvoyé à la séance suivante, avec des croissants. Confiance de l'ARS −1.";
  }
  if (souffle(E)) t += " Une question très précise est arrivée sans signature.";
  P.journal(E, t, C.ok ? "#197754" : "#8f1f19");
  D(E) && O?.note(E, t);
  return t;
}
export const SOUF = 2;
export const peutSouffler = (E) => {
  const d = D(E),
    q = jour(E) % AN;
  return !!d && d.bo >= SOUF && d.soA != M.annee(E) && q > 60 && q < SEANCE;
};
export function souffler(E) {
  if (!peutSouffler(E)) return null;
  const d = D(E);
  d.bo -= SOUF;
  d.soA = M.annee(E);
  O.envoi(E, { k: "souf", an: M.annee(E) });
  return `Un élu a reçu une question très précise, avec le numéro de la page. Il la posera au conseil de ${d.hL}.`;
}
export const RECU = {
  souf(E, m) {
    D(E).sou = m.an;
  },
};

/* ---------- chaque jour */
export function passe(E) {
  const j = jour(E),
    q = j % AN,
    an = M.annee(E);
  if (E.maJ === j) return;
  E.maJ = j;
  if (E.ma0 == null) E.ma0 = E.t < 20 && V.de1(E, "ma0") < 0.5 ? "v" : "p";
  if (E.ma == null) E.ma = couleur(E);
  if (election(an)) {
    if (q >= CAMP && q < CAMP + 20 && E.camA != an && !E.nuit && !E.noir && !E.seul) {
      E.camA = an;
      V.pose(E, "campagne");
    }
    if (q >= SCR && !mandats(E).some((x) => x.n == an) && (!D(E) || (E.tri ? TR.chef(E) : D(E).hote))) vote(E);
  }
  const x = mandats(E).at(-1);
  if (x && E.maN !== x.n) {
    E.maN = x.n;
    resultat(E, x);
  }
  if (q >= DEB && q < DEB + 10 && E.cseP != an && E.t > 300 && !E.nuit && !E.noir && !E.seul) {
    E.cseP = an;
    V.pose(E, "conseil");
  }
  if (q == SEANCE + 2 && E.cseP == an && E.cseA != an && !E.cartes?.some((c) => c.k == "conseil"))
    E.ev.push(["dit", tient(E, {})]);
}
const sout = (E, v) => {
  E.cam = { an: M.annee(E), v };
  if (D(E)) D(E).camp = v;
};
export const CARTE = {
  campagne: {
    t: "La campagne municipale",
    j: 26,
    d: 2,
    txt: (E) =>
      `Élection dans un mois. ${GENS_P()} promet des emplois sur le port. ${VERT.n} promet des arbres, et de les arroser. Les deux ont demandé une photo devant vos urgences. Un directeur d'hôpital public doit rester réservé. La photo, elle, n'est réservée à personne.`,
    c: [
      {
        t: (E) => `Prêter le parvis à ${GENS_P()}`,
        e: "S'il gagne, votre relation avec le maire monte de 14. Sinon, elle baisse d'autant.",
        f: (E) => {
          sout(E, -1);
          V.conf(E, "tut", -1);
          return "Il a serré toutes les mains, dont celle du mannequin de secourisme.";
        },
      },
      {
        t: (E) => `Prêter le parvis à ${VERT.n}`,
        e: "S'il gagne, votre relation avec le maire monte de 14. Sinon, elle baisse d'autant.",
        f: (E) => {
          sout(E, 1);
          V.conf(E, "tut", -1);
          return "Il est venu à vélo, avec un arbre sur le porte-bagages. L'arbre a voté.";
        },
      },
      {
        t: "Rester réservé",
        e: "Confiance de l'ARS +2.",
        f: (E) => {
          sout(E, 0);
          V.conf(E, "tut", 2);
          return "Les deux ont trouvé votre silence très éloquent, chacun pour soi.";
        },
      },
    ],
  },
  conseil: {
    t: "Votre compte passe devant le conseil",
    j: 15,
    d: 0,
    txt: (E) => {
      const C = conseil(E),
        non = C.L.filter((z) => z.v < 0);
      return `Neuf sièges : trois élus, trois représentants du personnel, deux usagers et une personnalité choisie par l'ARS. Aujourd'hui, ${C.pour} pour et ${C.contre} contre.${
        non.length
          ? ` Contre : ${non
              .slice(0, 3)
              .map((z) => `${z.nom.split(",")[0]} (${z.c})`)
              .join(", ")}.`
          : ""
      }`;
    },
    c: [
      {
        t: "Présenter les chiffres, tous",
        e: "Gratuit. Chacun vote selon ce qu'il a vu cette année.",
        f: (E) => tient(E, {}),
      },
      {
        t: "Appeler les deux élus la veille",
        e: (E) =>
          D(E)
            ? "2 points d'influence. Les deux élus penchent vers vous."
            : "Une demi-journée de votre agenda. Les deux élus penchent vers vous.",
        si: (E) => (D(E) ? D(E).bo >= 2 : P.pol(E).ag >= 1),
        f: (E) => {
          if (D(E)) D(E).bo -= 2;
          else P.pol(E).ag--;
          return tient(E, { app: 1 });
        },
      },
      {
        t: "Ouvrir la séance au public",
        e: (E) =>
          `Gratuit. La salle pousse les habitants et les élus : ${E.conf.usa >= 60 ? "elle vous aime plutôt bien" : E.conf.usa >= 52 ? "difficile à prévoir" : "elle est de mauvaise humeur"}.`,
        f: (E) => tient(E, { pub: 1 }),
      },
    ],
  },
};

/* ---------- l'écran : les neuf sièges, chacun avec sa raison. Une couleur par vote */
export function ecranConseil(E) {
  const C = conseil(E, { sou: 0 }),
    n = seance(E),
    COL = ["Les élus", "Le personnel", "Usagers et agence"];
  return `<section class="pan"><h2>Le conseil de surveillance</h2><p><b>${C.pour} pour, ${C.contre} contre aujourd'hui.</b> Il vote sur votre compte dans ${n < 8 ? pl(Math.max(1, n), "jour") : pl(Math.round(n / 7), "semaine")}. Approuvé : confiance de l'ARS et des habitants en hausse. Refusé : plus aucun partenaire pendant trois mois.</p><div class="g3 cse">${COL.map(
    (t, i) =>
      `<div><h3>${t}</h3>${C.L.filter((z) => z.col == i)
        .map(
          (z) =>
            `<div class="${["non", "abs", "oui"][z.v + 1]}"><b>${z.nom}</b><span>${["Contre", "Hésite", "Pour"][z.v + 1]} : ${z.c}</span></div>`,
        )
        .join("")}</div>`,
  ).join("")}</div></section>`;
}
export function ecranMaire(E) {
  const c = couleur(E),
    r = Math.round(P.pol(E).g.maire.r),
    n = prochaine(E);
  return `<div class="mr" style="--c:${COUL[c].c}"><b>${nom(E)}, maire ${COUL[c].t}</b><span>Votre relation : ${r} sur 100. ${c == "v" ? "Il regarde votre note écologique." : "Il regarde les emplois."} ${campagne(E) ? "Campagne en cours." : `Élection dans ${n > 60 ? pl(Math.round(n / 30), "mois") : pl(Math.max(1, Math.round(n / 7)), "semaine")}.`}</span></div>`;
}
export const SAVOIR = {
  conseilS: [
    "Qui siège au conseil de surveillance",
    "Neuf ou quinze membres : un tiers d'élus des collectivités, un tiers de représentants du personnel, un tiers de personnalités qualifiées, dont deux représentants des usagers. Il délibère notamment sur le projet d'établissement et sur le compte financier, et contrôle l'activité. Le président est élu parmi les élus ou les personnalités qualifiées. Dans le jeu, neuf sièges et une grande séance par an.",
    "ARS Hauts-de-France, composition du conseil de surveillance ; FHF, Le conseil de surveillance ; Banque des territoires, 2010",
  ],
};

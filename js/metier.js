/* Le métier : les équipes, la qualité, les crises et les réglages durables. Tout part de l'état réel de l'hôpital.
   À 100 % et sans réglage, rien ne change : c'est le point neutre de l'équilibre. */
import { SERV, SAL } from "./donnees.js";
import * as M from "./moteur.js";
import { effet, conf, pose, apprends, de1 } from "./socle.js";
import { aLocal } from "./reseau.js";
import * as INC from "./incendie.js";
const AN = 364,
  lim = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x)),
  nb = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`,
  min = (s) => s.replace(/^./, (c) => c.toLowerCase());
const B = (E, k) => E.bats.filter((b) => b.k == k && b.ok),
  soin = (E) => E.bats.filter((b) => SERV[b.k].g == "soin" && b.ok),
  lits = (E) => soin(E).filter((b) => !["urg", "hdj", "dia"].includes(b.k));
const masse = (E) => E.bats.reduce((s, b) => s + b.s * SAL.S + b.m * SAL.M, 0);

/* ---------- quatre enveloppes, de 50 à 150 %. L'effet vient en quelques semaines, la dépense tout de suite */
export const ENV = {
  et: {
    t: "Entretien et sécurité",
    base: (E) => 0.25 * M.STRUCT(E),
    x: "Moins de pannes et d'incendies. Sous 60 %, les façades se tachent.",
  },
  fo: {
    t: "Formation",
    base: (E) => 0.02 * masse(E),
    x: "La compétence monte lentement. Moins d'événements indésirables, séjours plus courts.",
  },
  re: { t: "Remplacement des absents", base: (E) => 0.03 * masse(E), x: "La fatigue recule, l'absence aussi." },
  hy: {
    t: "Hygiène et qualité",
    base: (E) => 0.015 * masse(E),
    x: "Moins d'infections. À 130 %, deux analyses d'événements peuvent avancer ensemble.",
  },
};
export const env = (E, k) => E.env?.[k] ?? 100;
export const envAn = (E, k) => (ENV[k].base(E) * env(E, k)) / 100;
export function regleEnv(E, k, v) {
  (E.env ??= {})[k] = lim(Math.round(v / 10) * 10, 50, 150);
  apprends(E, "enveloppe");
}
const L = (E, k) => E.envL?.[k] ?? 100;
export const comp = (E) => E.comp ?? 55;

/* ---------- l'organisation du travail : ce qu'un poste tenu jour et nuit demande d'agents */
export const CYCLES = {
  j: {
    t: "Sept heures trente",
    cy: 1,
    x: "6,04 agents pour un poste. L'organisation actuelle, avec trois relèves par jour.",
    m: {},
  },
  l: {
    t: "Douze heures",
    cy: 5.83 / 6.04,
    x: "5,83 agents pour un poste. Moins de relèves, des journées plus lourdes : fatigue +4, événements +6 %.",
    m: { fat: 4, ei: 1.06, rec: 1.08 },
  },
  q: {
    t: "Semaine de quatre jours",
    cy: 6.67 / 6.04,
    x: "6,67 agents pour un poste. Un dixième d'équipe en plus à recruter. Fatigue −7, un cinquième de candidats en plus.",
    m: { fat: -7, soi: 3, rec: 1.2 },
  },
};
const cy = (E, k) => {
  E.cyc = k;
  E.cyF = CYCLES[k].cy;
  E.bats.forEach((b) => (b.cy = E.cyF));
};
export function changeCycle(E, k, vite) {
  if ((E.cyc || "j") == k || E.cycP) return null;
  apprends(E, "cycle");
  if (vite) {
    const de = E.cyc || "j";
    cy(E, k);
    conf(E, "soi", -9);
    E.cycV = { k: de, t: E.t + 294, n: (E.cycN = (E.cycN || 0) + 1) };
    return "Appliqué dès lundi. Le comité social n'a pas été consulté, et ses élus saisissent le tribunal.";
  }
  E.cycP = { k, t: E.t + 56 };
  return "Le comité social est consulté. Le nouveau cycle commencera dans huit semaines.";
}

/* ---------- actions sur les équipes : un coût, un délai, une reprise possible */
export const ACTES = {
  camp: {
    t: "Campagne de recrutement",
    x: "90 000 €. Un tiers de candidats en plus pendant trois mois. Deux fois par an au plus.",
    c: 90,
    rep: 182,
    f: (E) => {
      effet(E, "rec", 1.35, 91);
      return "Les annonces sont parues. Les candidats viendront si la maison a bonne réputation.";
    },
  },
  promo: {
    t: "Envoyer quatre agents en formation",
    x: "160 000 €. Quatre postes vides pendant neuf mois, puis des agents qualifiés et une compétence plus haute.",
    c: 160,
    rep: 252,
    f: (E) => {
      let n = 0;
      for (const b of [...soin(E)].sort((a, c) => c.s - a.s).slice(0, 4))
        if (b.s > 6) {
          b.s--;
          n++;
        }
      (E.form ??= []).push({ t: E.t + 252, n });
      conf(E, "soi", 3);
      return `${nb(n, "agent")} ${n > 1 ? "partent" : "part"} en formation. Retour dans neuf mois.`;
    },
  },
  med: {
    t: "Contrats pour les spécialités en tension",
    x: "180 000 € par an. Moitié plus de candidatures de médecins. L'ARS doit être d'accord : confiance de 45.",
    c: 0,
    uni: 1,
    si: (E) => E.conf.tut >= 45,
    f: (E) => {
      effet(E, "recM", 1.5);
      effet(E, "dot", -180);
      conf(E, "med", 2);
      conf(E, "soi", -2);
      apprends(E, "motif2");
      return "L'ARS donne son accord. Les postes vacants sont publiés au tarif majoré.";
    },
  },
};
export const pret = (E, k) => {
  const A = ACTES[k],
    t = E.acte?.[k];
  return A.uni ? t == null : !(E.t < t + A.rep);
};
export function agit(E, k) {
  const A = ACTES[k];
  if (!pret(E, k) || (A.si && !A.si(E)) || E.argent < A.c) return null;
  (E.acte ??= {})[k] = E.t;
  if (A.c) M.verse(E, -A.c, A.t);
  return A.f(E);
}
/* une matinée de terrain : elle montre ce que les tableaux ne disent pas */
export function matinee(E, b) {
  if (E.t < (E.mat0 ?? -99) + 28) return null;
  E.mat0 = E.t;
  conf(E, "soi", 1.5);
  b.vuT = E.t;
  const v = b.eiA || 0,
    d = b.deA || 0;
  apprends(E, "terrain");
  return v < 2
    ? `${SERV[b.k].nom} : l'équipe vous montre ses relèves. Rien n'a été passé sous silence.`
    : `${SERV[b.k].nom} : ${v} événements depuis le 1er janvier, selon les soignants. Le tableau en compte ${d}.`;
}

/* ---------- la qualité : ce qui est déclaré peut être analysé, ce qui est analysé se répète moins */
export const TYPES = {
  chute: {
    t: "Chutes",
    c: "Sonnettes hors de portée, sols mouillés à l'heure du ménage.",
    p: "Barrières, chaussons et ronde de nuit",
  },
  medic: {
    t: "Médicaments",
    c: "Deux flacons presque identiques, rangés côte à côte.",
    p: "Double contrôle et rangement séparé",
  },
  ident: { t: "Identité du patient", c: "Des bracelets posés après le premier examen.", p: "Bracelet dès l'entrée" },
  infec: { t: "Infections", c: "Un lavabo pour neuf chambres.", p: "Solution hydroalcoolique à chaque lit" },
  releve: {
    t: "Transmissions",
    c: "La relève de 21 h se fait dans le couloir, en quatre minutes.",
    p: "Relève à deux, au lit du patient",
  },
};
export const dossiers = (E, k) => (E.dq || []).filter((d) => d.k == k);
export const SEUILA = 3;
export const places = (E) => (L(E, "hy") >= 128 ? 2 : 1);
export function analyse(E, k) {
  const D = dossiers(E, k);
  if (
    D.length < SEUILA ||
    (E.ana || []).length >= places(E) ||
    (E.ana || []).some((a) => a.k == k) ||
    (E.proto?.[k] || 0) >= 3
  )
    return null;
  const pris = new Set(D.slice(0, SEUILA));
  E.dq = E.dq.filter((d) => !pris.has(d));
  (E.ana ??= []).push({ k, fin: E.t + 21 });
  apprends(E, "analyse");
  return "L'équipe cherche ce qui a rendu l'événement possible. Réponse dans trois semaines.";
}
export const score = (E) =>
  Math.round(
    lim(
      28 +
        Object.values(E.proto || {}).reduce((s, v) => s + v, 0) * 3.4 +
        (comp(E) - 55) * 0.7 +
        (L(E, "hy") - 100) * 0.2 +
        Math.min(14, ((E.an.decl || 0) / Math.max(6, E.an.ei || 0)) * 20) -
        Math.max(0, (E.fm || 30) - 45) * 0.6 +
        (E.exo ? Object.values(E.exo).filter((t) => E.t < t + AN).length * 3 : 0),
    ),
  );
/* s'exercer : chaque exercice réduit de moitié les dégâts de la crise qu'il prépare, pendant un an */
export const EXOS = {
  feu: ["Évacuer un étage", "L'incendie"],
  elec: ["Une nuit sur groupe électrogène", "Les pannes : courant, eau, téléphone, réseau"],
  pont: ["Vivre deux jours sans le pont", "La tempête et la montée de l'eau"],
  hyg: ["Remonter à la source d'une contamination", "Les enquêtes et la contagion"],
  flot: ["Recevoir trente blessés d'un coup", "Les afflux et les recherches"],
};
export const exoFait = (E, k) => exo(E, k);
export function exerce(E, k) {
  if (E.t < (E.exo?.[k] ?? -999) + AN || E.t < (E.exo0 ?? -99) + 56 || E.argent < 45) return null;
  (E.exo ??= {})[k] = E.t;
  E.exo0 = E.t;
  M.verse(E, -45, "Exercice de crise");
  soin(E).forEach((b) => (b.fat += 2));
  apprends(E, "exercice");
  return "L'exercice est fait. Les équipes ont trouvé une porte bloquée et deux numéros périmés.";
}
const exo = (E, k) => E.t < (E.exo?.[k] ?? -999) + AN;

/* ---------- les réglages des flux */
export const HEB = ["Jamais", "Quand le service est plein", "Dès l'arrivée"],
  TRF = [
    [0.5, "12 heures"],
    [0.8, "19 heures"],
    [1.4, "34 heures"],
  ];
export const flux = (E) => (E.fl ??= { prog: 100, heb: 1, tr: 0.8, res: 0, reg: 0, amb: 0, hel: 0, assis: 0 });

/* les effets durables, lus chaque jour par le calcul général */
export function modifs(E) {
  const m = [],
    p = (k, v) => m.push({ cle: k, v });
  const c = comp(E) - 55;
  if (c) {
    p("ei", Math.max(0.5, 1 - c * 0.011));
    p("los", 1 - c * 0.0013);
  }
  const r = L(E, "re") - 100;
  if (r) {
    p("fat", -r * 0.1);
    p("soi", r * 0.05);
  }
  const h = L(E, "hy") - 100;
  if (h) p("ei", 1 - h * 0.003);
  for (const [k, v] of Object.entries(CYCLES[E.cyc || "j"].m)) p(k, v);
  const f = E.fl;
  if (f && f.prog != 100) p("med", (f.prog - 100) * 0.12);
  if (f && f.heb == 2) p("med", -4);
  return m;
}

/* ---------- chaque jour */
export function jour(E, j) {
  const d = j % AN,
    an = M.annee(E),
    q = 1 / AN;
  E.envL ??= { et: 100, fo: 100, re: 100, hy: 100 };
  for (const k in ENV) {
    const v = env(E, k);
    E.envL[k] += (v - E.envL[k]) * 0.025;
    if (v != 100) {
      const c = ((ENV[k].base(E) * (v - 100)) / 100) * q;
      E.an.ch += c;
      E.argent -= c;
    }
  }
  const tours =
      (((E.an.parS || 0) / Math.max(30, d)) * AN) /
      Math.max(
        20,
        E.bats.reduce((s, b) => s + b.s, 0),
      ),
    vise = lim(55 + (L(E, "fo") - 100) * 0.5 - Math.max(0, tours - 0.22) * 60 + (E.compP || 0), 10, 95);
  E.comp = comp(E) + (vise - comp(E)) * 0.006;
  for (const b of E.bats) {
    if (!b.ok || !b.s) continue;
    const v =
      0.07 +
      Math.max(0, b.fat - 48) * 0.0024 +
      Math.max(0, 45 - E.conf.soi) * 0.001 -
      (L(E, "re") - 100) * 0.0003 +
      (b.orga ? 0.05 : 0);
    b.ab = (b.ab ?? 0.07) + (Math.max(0.03, v) - (b.ab ?? 0.07)) * 0.05;
  }
  if (E.cycP && E.t >= E.cycP.t) {
    cy(E, E.cycP.k);
    const t = CYCLES[E.cycP.k].t;
    E.cycP = null;
    E.ev.push(["dit", `Nouveau cycle de travail : ${min(t)}.`]);
  }
  if (E.cycV && E.t >= E.cycV.t) {
    const v = E.cycV;
    E.cycV = null;
    if (de1(E, "trib" + v.n) < 0.6 && !E.cycP) {
      cy(E, v.k);
      conf(E, "soi", -5);
      M.verse(E, -150, "Condamnation au tribunal administratif");
      apprends(E, "instance");
      E.ev.push([
        "dit",
        "Le tribunal annule le cycle de travail : le comité social n'avait pas été consulté. L'ancien revient, et 150 000 € de frais.",
      ]);
    } else E.ev.push(["dit", "Le tribunal rejette le recours contre le cycle de travail."]);
  }
  for (const f of [...(E.form || [])])
    if (E.t >= f.t) {
      E.form.splice(E.form.indexOf(f), 1);
      E.volantS = (E.volantS || 0) + f.n;
      E.compP = (E.compP || 0) + 4;
      E.comp = comp(E) + 2;
      E.ev.push(["dit", `${nb(f.n, "agent")} ${f.n > 1 ? "reviennent" : "revient"} de formation.`]);
    }
  for (const a of [...(E.ana || [])])
    if (E.t >= a.fin) {
      E.ana.splice(E.ana.indexOf(a), 1);
      (E.proto ??= {})[a.k] = (E.proto[a.k] || 0) + 1;
      conf(E, "soi", 1);
      E.ev.push(["dit", `Analyse terminée. ${TYPES[a.k].c} Nouvelle règle : ${min(TYPES[a.k].p)}.`]);
    }
  /* un dossier oublié trois mois décourage le suivant */
  if (E.dq?.length) {
    const n = E.dq.length;
    E.dq = E.dq.filter((z) => E.t - z.t < 150);
    const p = n - E.dq.length;
    if (p) {
      E.an.perdu = (E.an.perdu || 0) + p;
      conf(E, "soi", -0.15 * p);
    }
  }
  if (d == 0) {
    for (const b of E.bats) b.eiA = b.deA = 0;
  }
  if (d == 330 && an < 6) {
    const s = score(E),
      v = Math.max(0, s - 35) * 9;
    if (v > 20) {
      M.verse(E, Math.round(v), "Prime à la qualité");
      E.ifaq = { an, s, v: Math.round(v) };
      apprends(E, "ifaq");
      E.ev.push(["dit", `Incitation à la qualité : score de ${s} sur 100, ${Math.round(v)} 000 € versés.`]);
    }
  }
  for (const b of E.bats) {
    if (b.hs && E.t >= b.hs) {
      b.hs = 0;
      b.hsT = "";
      E.ev.push(["dit", `${SERV[b.k].nom} : tout fonctionne à nouveau.`]);
    }
    if (b.clos && E.t >= b.clos) {
      b.clos = 0;
      E.ev.push(["dit", `${SERV[b.k].nom} : les admissions reprennent.`]);
    }
  }
  if (E.pontF && E.t >= E.pontF) {
    E.pontF = 0;
    effet(E, "vague", 1.45, 3);
    E.ev.push(["dit", "Le pont rouvre. Ceux qui attendaient de l'autre côté arrivent ensemble."]);
  }
  if (E.inc && (E.seul || (!E.duo && E.t > E.inc.t0 + 0.9))) INC.auto(E);
  INC.suites(E);
  if (
    E.seul ||
    E.nuit ||
    E.noir ||
    E.cs ||
    E.cartes?.some((c) => CART[c.k]?.crise) ||
    (an > 5 && !E.duo) ||
    E.argent < -1200
  )
    return;
  /* une panne de machine : d'autant plus fréquente que l'entretien baisse */
  if (j > 150 && E.t > (E.panT || 0) + 90 && hasard(E, "pan" + j) < 0.0032 * 2.6 ** ((100 - L(E, "et")) / 50)) {
    const T = E.bats.filter((b) => ["ima", "bloc", "lab", "dia"].includes(b.k) && b.ok && !b.hs && M.actif(E, b));
    if (T.length) {
      E.panT = E.t;
      E.panB = T[(hasard(E, "pb" + j) * T.length) | 0].id;
      pose(E, "machine");
    }
  }
  /* l'incendie garde son écran minute par minute : une fois, puis de nouveau après trois ans, dans un autre bâtiment. Les autres crises : js/crises.js */
  if (
    j > 240 &&
    !E.cs &&
    !E.csP &&
    E.t > (E.csH?.der ?? E.criT ?? 120) + 100 &&
    E.t > (E.criT ?? -999) + 1100 * (E.fait?.crfeu ? 1 : 0) &&
    !(d > 335 || d < 45) &&
    !E.cartes?.some((c) => !c.p) &&
    lits(E).length > 1 &&
    hasard(E, "cri" + j) < 0.006 * (2 - L(E, "et") / 100)
  ) {
    E.criT = E.t;
    (E.fait ??= {}).crfeu = 1;
    (E.csH ??= { n: 0, L: [], vu: [], gu: {}, eq: 0 }).der = E.t;
    INC.commence(E);
  }
}
const hasard = (E, s) => (E.grain ? de1(E, s) : Math.abs(Math.sin(E.t * 12.9898 + s.length * 7.1) * 43758.5453) % 1);
const plein = (E) =>
  lits(E)
    .filter((b) => M.actif(E, b))
    .sort((a, b) => b.occ - a.occ)[0];

/* ---------- les visites : l'état des équipes et de la qualité amène quelqu'un à votre porte */
const pire = (E, f) =>
    soin(E)
      .filter((b) => b.s > 5)
      .sort((a, b) => f(b) - f(a))[0],
  ab = (b) => b.ab || 0.07;
export const VENUES = [
  [
    "absents",
    (E) => {
      const p = pire(E, ab);
      return p && ab(p) > 0.105;
    },
  ],
  [
    "cadre",
    (E) => {
      const p = pire(E, (b) => b.fat);
      return p && p.fat > 58;
    },
  ],
  ["erreur", (E) => E.an.ei > 12],
  ["homonymes", (E) => E.an.ei > 20 && !E.proto?.ident],
  ["logement", (E) => M.annee(E) > 1 && soin(E).some((b) => M.cible(b, "S") - b.s > 2)],
  ["violence", (E) => E.attU > 0.045 && M.annee(E) > 1],
  ["usagers", (E) => E.attU > 0.06 || E.an.partis > 120],
  ["vacataires", (E) => E.bats.some((b) => b.is > 1)],
];
export const CART = {
  absents: {
    t: "Un service, deux fois plus d'absents",
    j: 21,
    d: 2,
    avant: (E) => {
      E.absB = pire(E, ab).id;
    },
    txt: (E) => {
      const b = E.bats.find((z) => z.id == E.absB);
      return b
        ? `${SERV[b.k].nom} : ${Math.round(ab(b) * 100)} % d'absents. La moyenne de l'hôpital est de ${Math.round(
            (E.bats.filter((z) => z.s).reduce((s, z) => s + ab(z) * z.s, 0) /
              Math.max(
                1,
                E.bats.reduce((s, z) => s + z.s, 0),
              )) *
              100,
          )} %.`
        : "Un service manque d'agents.";
    },
    c: [
      {
        t: "Regarder l'organisation avec l'équipe",
        e: "40 000 €. Trois semaines d'observation des horaires et des trajets.",
        f: (E) => {
          M.verse(E, -40);
          const b = E.bats.find((z) => z.id == E.absB);
          if (b) {
            b.fat = Math.max(10, b.fat - 14);
            b.renf = (b.renf || 0) + 5;
            b.ab = 0.08;
          }
          return "Le chariot de linge arrivait à l'heure des toilettes. Il arrive maintenant une heure plus tôt.";
        },
      },
      {
        t: "Demander des contre-visites médicales",
        e: "20 000 €. Les absences courtes reculent, l'équipe s'en souvient.",
        f: (E) => {
          M.verse(E, -20);
          const b = E.bats.find((z) => z.id == E.absB);
          if (b) {
            b.ab = 0.09;
            b.fat += 5;
          }
          conf(E, "soi", -5);
          return "Un arrêt sur vingt a été jugé injustifié. Les autres agents ont reçu la même lettre.";
        },
      },
      { t: "Attendre", e: "", f: () => "Le tableau du mois prochain dira si cela passe." },
    ],
  },
  cadre: {
    t: "La cadre de santé pose ses clés",
    j: 14,
    d: 2,
    avant: (E) => {
      E.cadB = pire(E, (b) => b.fat).id;
    },
    txt: (E) => {
      const b = E.bats.find((z) => z.id == E.cadB);
      return `Elle passe ses matinées à chercher des remplaçants ${b ? SERV[b.k].de : ""}. Elle demande une mutation.`;
    },
    c: [
      {
        t: "Confier les remplacements à une cellule commune",
        e: "110 000 € par an. Les cadres retrouvent leurs matinées, la fatigue recule partout.",
        f: (E) => {
          effet(E, "dot", -110);
          effet(E, "fat", -4);
          conf(E, "soi", 3);
          return "Elle reste. Les appels du matin arrivent désormais à un seul bureau.";
        },
      },
      {
        t: "L'aider pendant trois mois",
        e: "45 000 €. Son service seulement.",
        f: (E) => {
          M.verse(E, -45);
          const b = E.bats.find((z) => z.id == E.cadB);
          if (b) b.fat = Math.max(10, b.fat - 12);
          return "Une adjointe arrive lundi. Le problème, lui, est commun à tous les étages.";
        },
      },
      {
        t: "Accepter la mutation",
        e: "",
        f: (E) => {
          const b = E.bats.find((z) => z.id == E.cadB);
          if (b) {
            b.fat += 8;
            b.s = Math.max(0, b.s - 1);
          }
          return "Le planning de la semaine suivante est affiché le vendredi soir.";
        },
      },
    ],
  },
  erreur: {
    t: "Une infirmière déclare son erreur",
    j: 14,
    d: 1,
    txt: () => "Elle a donné une double dose à 3 h du matin. Le patient va bien. Personne ne l'aurait su.",
    c: [
      {
        t: "La remercier, et chercher ce qui a rendu l'erreur possible",
        e: "Aucune sanction. Les déclarations vont augmenter.",
        f: (E) => {
          effet(E, "decl", 0.12, AN);
          conf(E, "soi", 5);
          for (let i = 0; i < 3; i++) (E.dq ??= []).push({ t: E.t, k: "medic", b: 0 });
          return "Trois collègues ont déclaré la même confusion cette semaine. Le dossier est ouvert.";
        },
      },
      {
        t: "Rappeler les règles par écrit",
        e: "Une note à tous les services.",
        f: (E) => {
          conf(E, "soi", -2);
          effet(E, "declF", 0.8, AN);
          return "La note est affichée. Les déclarations baissent un peu.";
        },
      },
      {
        t: "La sanctionner",
        e: "Le tableau des erreurs s'améliorera dès le mois prochain.",
        f: (E) => {
          conf(E, "soi", -9);
          effet(E, "declF", 0.25, AN);
          effet(E, "ei", 1.12, AN);
          return "Le compteur est presque à zéro. Les erreurs, elles, n'ont pas de raison d'avoir changé.";
        },
      },
    ],
  },
  homonymes: {
    t: "Deux patients, le même nom",
    j: 14,
    d: 1,
    txt: (E) =>
      `Même nom, même étage. L'un a failli ${B(E, "bloc").length ? "partir au bloc à la place" : "recevoir le traitement"} de l'autre. Un brancardier a relu le jour et l'année sur le bracelet.`,
    c: [
      {
        t: "Poser le bracelet dès l'arrivée au pont",
        e: "50 000 €. Moins d'erreurs d'identité, et un peu plus de temps à l'accueil.",
        f: (E) => {
          M.verse(E, -50);
          (E.proto ??= {}).ident = (E.proto.ident || 0) + 1;
          effet(E, "tri", 1.04, AN);
          return "Chaque patient est nommé deux fois avant d'être touché.";
        },
      },
      {
        t: "Féliciter le brancardier",
        e: "",
        f: (E) => {
          conf(E, "soi", 2);
          return "Il a dit qu'il l'avait fait par habitude. Tout le monde n'a pas la même habitude.";
        },
      },
    ],
  },
  logement: {
    t: "Les recrues ne trouvent pas à se loger",
    j: 28,
    d: 1,
    txt: () => "Deux candidates ont refusé leur poste. Le loyer, près du pont, prend la moitié d'un salaire de début.",
    c: [
      {
        t: "Louer douze studios et les proposer six mois",
        e: "130 000 € par an. Un cinquième de candidats en plus.",
        f: (E) => {
          effet(E, "dot", -130);
          effet(E, "rec", 1.2);
          return "Les studios sont pleins en trois semaines. Une des deux candidates a rappelé.";
        },
      },
      { t: "Indiquer les agences de la ville", e: "", f: () => "La liste existait. Les loyers aussi." },
    ],
  },
  usagers: {
    t: "Les représentants des usagers demandent un rendez-vous",
    j: 21,
    d: 1,
    txt: () => "Quarante lettres, la même phrase : personne ne nous a dit combien de temps cela durerait.",
    c: [
      {
        t: "Annoncer l'attente, et l'expliquer",
        e: "70 000 € par an. L'attente ne change pas. Elle se supporte mieux.",
        f: (E) => {
          effet(E, "dot", -70);
          effet(E, "usa", 6);
          conf(E, "usa", 3);
          return "Un agent passe toutes les demi-heures dans la salle. Les lettres parlent maintenant des chaises.";
        },
      },
      {
        t: "Répondre par courrier",
        e: "",
        f: (E) => {
          conf(E, "usa", -3);
          return "Quarante réponses identiques sont parties.";
        },
      },
    ],
  },
  vacataires: {
    t: "Les intérimaires connaissent mieux le service que les titulaires",
    j: 21,
    d: 1,
    txt: () => "Trois d'entre eux viennent depuis un an. Ils accepteraient un contrat, sans la prime.",
    c: [
      {
        t: "Leur proposer un poste",
        e: "Trois recrues immédiates, au tarif normal.",
        f: (E) => {
          E.volantS = (E.volantS || 0) + 3;
          conf(E, "soi", 3);
          return "Deux ont signé dans la journée. Le troisième voulait relire le planning.";
        },
      },
      {
        t: "Garder la souplesse de l'intérim",
        e: "",
        f: (E) => {
          conf(E, "soi", -2);
          return "L'ARS augmente ses tarifs en janvier.";
        },
      },
    ],
  },
  /* les crises */
  machine: {
    t: "La machine s'est arrêtée",
    j: 3,
    d: 1,
    avant: (E) => {
      const b = E.bats.find((z) => z.id == E.panB);
      if (b) {
        b.hs = E.t + 11;
        b.hsT = "en panne";
      }
    },
    txt: (E) => {
      const b = E.bats.find((z) => z.id == E.panB);
      return b
        ? `${SERV[b.k].nom} : la moitié de l'équipement ne répond plus. La pièce est attendue dans onze jours.`
        : "Une machine est arrêtée.";
    },
    c: [
      {
        t: "Payer la livraison en urgence",
        e: "85 000 €. Réparé en deux jours.",
        f: (E) => {
          M.verse(E, -85);
          const b = E.bats.find((z) => z.id == E.panB);
          if (b) b.hs = E.t + 2;
          return "Le technicien est arrivé par le dernier bateau.";
        },
      },
      {
        t: "Attendre la pièce",
        e: "Onze jours à moitié capacité.",
        f: () => "Les rendez-vous sont reportés un par un, au téléphone.",
      },
    ],
  },
  feu3: {
    t: "Les familles des victimes demandent à vous voir",
    j: 5,
    d: 2,
    txt: () => "Elles attendent dans le hall. Elles veulent savoir ce qui s'est passé, et qui était là.",
    c: [
      {
        t: "Les recevoir vous-même, avec le médecin et la cadre",
        e: "Une demi-journée, plusieurs heures difficiles. Vous dites ce qui est établi, et ce qui ne l'est pas encore.",
        f: (E) => {
          conf(E, "usa", 7);
          conf(E, "soi", 3);
          apprends(E, "annonce");
          return "L'entretien a duré trois heures. Une date a été fixée pour leur remettre les conclusions de l'enquête.";
        },
      },
      {
        t: "Ouvrir un soutien psychologique pour les familles et l'équipe",
        e: "40 000 €. L'équipe du bâtiment récupère plus vite.",
        f: (E) => {
          M.verse(E, -40);
          const b = E.bats.find((z) => z.id == E.feuB);
          if (b) b.fat = Math.max(20, b.fat - 12);
          conf(E, "usa", 3);
          conf(E, "soi", 5);
          apprends(E, "annonce");
          return "Une salle calme est ouverte jour et nuit pendant deux semaines.";
        },
      },
      {
        t: "Envoyer un courrier signé",
        e: "Aucune rencontre.",
        f: (E) => {
          conf(E, "usa", -8);
          conf(E, "soi", -3);
          return "Les familles lisent le courrier devant les caméras.";
        },
      },
    ],
  },
  feu2: {
    t: "Rouvrir après l'incendie",
    j: 7,
    d: 0,
    txt: (E) => {
      const b = E.bats.find((z) => z.id == E.feuB);
      return `La moitié des lits ${b ? SERV[b.k].de + " " : ""}sent encore la fumée. L'assurance attend une date.`;
    },
    c: [
      {
        t: "Attendre la fin des travaux",
        e: "Gratuit. La capacité reste réduite quelques semaines.",
        f: () => "Les cloisons sont remplacées une par une.",
      },
      {
        t: "Payer une entreprise de nuit",
        e: "280 000 €. Réouverture dans une semaine.",
        f: (E) => {
          M.verse(E, -280);
          const b = E.bats.find((z) => z.id == E.feuB);
          if (b) b.hs = E.t + 7;
          return "Les lits reviennent sept jours plus tard. La peinture est encore fraîche.";
        },
      },
    ],
  },
  tempete: {
    t: "La tempête ferme le pont",
    j: 1,
    d: 2,
    crise: 1,
    avant: (E) => {
      E.pontF = E.t + (exo(E, "pont") ? 2.5 : 4) * (E.acc?.p2?.ok ? 0.5 : 1);
    },
    txt: (E) =>
      `La mer passe sur le tablier. Personne n'entre et personne ne sort pendant ${E.acc?.p2?.ok ? (exo(E, "pont") ? "un jour" : "deux jours") : exo(E, "pont") ? "deux jours" : "trois ou quatre jours"}.${E.acc?.p2?.ok ? " Le second pont, mieux abrité, pourra rouvrir plus tôt." : ""} L'équipe de nuit ne peut pas être relevée.`,
    c: [
      {
        t: "Loger les équipes sur place et organiser des quarts",
        e: "60 000 €. Repas, lits de camp, repos compensateurs.",
        f: (E) => {
          M.verse(E, -60);
          effet(E, "fat", 5, 8);
          conf(E, "soi", 5);
          return "Le self reste ouvert la nuit. Quelqu'un a retrouvé une guitare.";
        },
      },
      {
        t: "Faire venir la relève par bateau",
        e: "140 000 €. Équipes fraîches, et deux patients graves évacués.",
        f: (E) => {
          M.verse(E, -140);
          effet(E, "fat", 2, 8);
          return "Trois rotations entre deux grains. Le capitaine n'en fera pas une quatrième.";
        },
      },
      {
        t: "Demander à chacun de rester",
        e: "",
        f: (E) => {
          effet(E, "fat", 14, 20);
          soin(E).forEach((b) => (b.fat += 9));
          conf(E, "soi", -5);
          return "Tout le monde est resté. Certains ont travaillé trente heures.";
        },
      },
    ],
  },
  coupure: {
    t: "Plus d'électricité sur l'île",
    j: 1,
    d: 1,
    crise: 1,
    avant: (E) => {
      E.elec = E.t + 3;
      for (const b of E.bats)
        if (["bloc", "ima", "lab", "dia"].includes(b.k) && b.ok && !b.hs) {
          b.hs = E.t + (exo(E, "elec") ? 1.5 : 3) * (aLocal(E, "ele") ? 0.5 : 1);
          b.hsT = "sans courant";
        }
    },
    txt: (E) =>
      `Le câble sous le pont a lâché. Le groupe électrogène ${exo(E, "elec") ? "démarre au premier essai" : L(E, "et") < 85 ? "tousse, puis tient à moitié" : "démarre"}. Il ne peut pas tout alimenter.`,
    c: [
      {
        t: "Louer un second groupe",
        e: "110 000 €. Le plateau technique repart demain.",
        f: (E) => {
          M.verse(E, -110);
          for (const b of E.bats) if (b.hsT == "sans courant") b.hs = E.t + 1;
          return "Le camion est passé juste avant la nuit.";
        },
      },
      {
        t: "Garder le courant pour les lits, arrêter le plateau",
        e: (E) => {
          const L = ["bloc", "ima", "lab", "dia"].filter((k) => B(E, k).length).map((k) => SERV[k].nom.toLowerCase());
          return `${
            L.length
              ? L.join(", ")
                  .replace(/, ([^,]*)$/, " et $1")
                  .replace(/^./, (z) => z.toUpperCase()) + " à moitié"
              : "Les machines s'arrêtent"
          } pendant trois jours.`;
        },
        f: (E) => {
          const o = B(E, "bloc").length;
          if (o) E.stopProg = E.t + 4;
          return `${o ? "Les opérations programmées sont reportées. " : ""}Les respirateurs n'ont jamais cessé.`;
        },
      },
    ],
  },
  epidemie: {
    t: "Sept malades au même étage",
    j: 3,
    d: 2,
    crise: 1,
    avant: (E) => {
      const b = [...lits(E)].filter((b) => M.actif(E, b)).sort((a, c) => (c.oc || 0) - (a.oc || 0))[0];
      E.epB = b.id;
    },
    txt: (E) => {
      const b = E.bats.find((z) => z.id == E.epB);
      return `Vomissements ${b ? SERV[b.k].de : ""} depuis hier soir. Sept patients, deux aides-soignantes. L'équipe d'hygiène demande une décision avant midi.`;
    },
    c: [
      {
        t: "Fermer le service aux entrées pendant dix jours",
        e: "Le reste de l'hôpital est protégé. La file s'allonge.",
        f: (E) => {
          const b = E.bats.find((z) => z.id == E.epB);
          if (b) {
            b.clos = E.t + 10;
            b.fat += 4;
          }
          conf(E, "tut", 2);
          return "Neuf malades au total. L'étage voisin n'en a eu aucun.";
        },
      },
      {
        t: "Regrouper les malades avec une équipe dédiée",
        e: "95 000 €. Le service reste ouvert.",
        f: (E) => {
          M.verse(E, -95);
          const b = E.bats.find((z) => z.id == E.epB);
          if (b) b.fat += 8;
          effet(E, "los", 1.03, 14);
          return "Une aile, une équipe, un ascenseur. Onze malades au total.";
        },
      },
      {
        t: "Rappeler le lavage des mains",
        e: "",
        f: (E) => {
          effet(E, "los", 1.12, 21);
          effet(E, "fat", 8, 21);
          const b = E.bats.find((z) => z.id == E.epB);
          if (b) b.ab = 0.2;
          return "Trente et un malades en dix jours, dans trois services. Douze sont des soignants.";
        },
      },
    ],
  },
  penurie: {
    t: "Un antibiotique manque partout",
    j: 7,
    d: 2,
    crise: 1,
    txt: (E) =>
      `Le fabricant annonce six semaines sans livraison. ${B(E, "log").length ? "Votre pharmacie a trois semaines de stock." : "Vous avez cinq jours de stock : aucune pharmacie centrale sur l'île."}`,
    c: [
      {
        t: "Partager les stocks avec le voisin",
        e: "25 000 € de transport. Il vous rendra la pareille.",
        f: (E) => {
          M.verse(E, -25);
          effet(E, "los", B(E, "log").length ? 1 : 1.04, 42);
          conf(E, "tut", 2);
          return "Un camion fait l'aller-retour deux fois par semaine.";
        },
      },
      {
        t: "Acheter au prix demandé",
        e: "190 000 €. Aucun effet sur les patients.",
        f: (E) => {
          M.verse(E, -190);
          return "Les boîtes arrivent d'un grossiste inconnu la semaine dernière.";
        },
      },
      {
        t: "Laisser les médecins adapter leurs prescriptions",
        e: "Séjours plus longs pendant six semaines.",
        f: (E) => {
          effet(E, "los", B(E, "log").length ? 1.04 : 1.1, 42);
          conf(E, "med", -3);
          return "Chaque ordonnance est discutée au téléphone.";
        },
      },
    ],
  },
  violence: {
    t: "Une aide-soignante frappée à l'accueil",
    j: 9,
    d: 2,
    txt: (E) =>
      `Un homme attendait depuis ${E.attU > 0.12 ? "des heures" : "un moment"}, sans nouvelles de sa mère. L'équipe des urgences ne veut plus tenir l'accueil seule.`,
    c: [
      {
        t: "L'accompagner, porter plainte avec elle, revoir l'accueil",
        e: "120 000 €. Un sas, une vitre, et quelqu'un qui informe.",
        f: (E) => {
          M.verse(E, -120);
          conf(E, "soi", 7);
          effet(E, "usa", 3);
          return "Elle a repris au bout de trois semaines. Elle a dessiné le nouveau comptoir.";
        },
      },
      {
        t: "Placer un vigile à l'entrée",
        e: "85 000 € par an. L'équipe se sent protégée.",
        f: (E) => {
          effet(E, "dot", -85);
          conf(E, "soi", 3);
          conf(E, "usa", -2);
          return "Il est là de 18 h à 6 h. L'attente, elle, n'a pas changé.";
        },
      },
      {
        t: "Condamner l'acte dans un communiqué",
        e: "",
        f: (E) => {
          conf(E, "soi", -7);
          B(E, "urg").forEach((b) => (b.fat += 8));
          return "Le communiqué est affiché à l'accueil. Quelqu'un a écrit la date dessus.";
        },
      },
    ],
  },
};

export const SAVOIR = {
  tri5: [
    "Trier sur cinq niveaux",
    "La grille FRENCH de la Société française de médecine d'urgence va de la détresse vitale, vue sans délai, au cas sans acte prévu, vu dans les quatre heures. Une infirmière ou un infirmier d'accueil attribue le niveau. En 2023, les passages se partageaient entre 11 % de cas graves, 38 % d'intermédiaires et 51 % de légers. Le tri fixe un ordre, il ne crée aucun lit.",
    "SFMU, grille FRENCH 1.1 ; DREES, Études et résultats 1373",
  ],
  assis: [
    "Séparer les assis des couchés",
    "En 2023, 58 % des services d'urgence avaient un circuit court pour les cas légers. Un quart des patients légers en bénéficiait. Le circuit raccourcit l'attente des plus valides. Les malades qui attendent un lit d'hospitalisation gardent leur box : pour eux, la solution est en aval. Le partage d'un box en trois fauteuils est un réglage du jeu.",
    "DREES, Études et résultats 1373",
  ],
  enveloppe: [
    "La structure des dépenses",
    "Dans un hôpital public, le personnel représente environ 61 % des charges, le médical 22 %, l'hôtelier et le général 10 %, les amortissements et la charge financière 7 %. Les enveloppes du jeu ne portent que sur la partie qui se décide sur place. Leurs effets sont des réglages.",
    "UE 07.05",
  ],
  cycle: [
    "Combien d'agents pour un poste",
    "Un poste tenu jour et nuit, toute l'année, demande 6,04 équivalents temps plein en 7 h 30, 5,83 en douze heures et 6,67 sur quatre jours. Les effets sur la fatigue sont des réglages du jeu.",
    "UE 09.09",
  ],
  instance: [
    "Consulter avant de décider",
    "Oublier une consultation obligatoire est un vice de procédure. Le délai moyen de jugement cité en cours est de neuf mois et dix-neuf jours en 2025.",
    "UE 09.06 et 06.08",
  ],
  motif2: [
    "Attirer un médecin",
    "Un contrat réservé aux spécialités en tension existe, plafonné à 119 130 € brut par an, avec l'accord de l'ARS. Le salaire ne suffit pas : le plateau technique, l'équipe et des plannings prévisibles comptent aussi.",
    "UE 10.02 et 10.07",
  ],
  terrain: [
    "Aller voir",
    "Un outil de gestion rend certaines choses visibles et d'autres invisibles. Une visite de service se prépare avec le cadre : arriver sans le prévenir abîme sa confiance.",
    "UE 17.04 et 20.01",
  ],
  analyse: [
    "Chercher la cause, pas le coupable",
    "Une analyse part de plusieurs événements proches et remonte à l'organisation. L'équipe représenterait la moitié des causes profondes des événements graves évitables, selon une enquête nationale de 2010.",
    "UE 13.01 et 13.02",
  ],
  ifaq: [
    "L'incitation à la qualité",
    "En 2026, elle représente 700 M€ au niveau national, dont 280 M€ liés à la certification. Un indicateur non recueilli rapporte zéro. Le score du jeu est simplifié.",
    "UE 13.01",
  ],
  exercice: [
    "S'exercer chaque année",
    "Un exercice annuel est prévu pour les plans de crise. Il trouve ce qu'un classeur ne montre pas.",
    "UE 14.01",
  ],
  absents: [
    "L'absence parle du travail",
    "Un absentéisme élevé dans une seule unité signale d'abord un problème d'organisation.",
    "UE 30.01",
  ],
  erreur: [
    "Déclarer sans craindre",
    "Sanctionner celui qui déclare fait baisser le compteur, et prive l'hôpital de ce qu'il aurait appris.",
    "UE 26.02",
  ],
  annonce: [
    "Dire la vérité, sans attendre",
    "Après un dommage lié aux soins, la personne ou ses proches sont informés au plus tard dans les quinze jours, lors d'un entretien. Ici, le jeu applique la même exigence à l'incendie.",
    "code de la santé publique, L. 1142-4",
  ],
  feu: [
    "L'incendie, trois scénarios",
    "Feu circonscrit, perte de capacité, aggravation. On prévient la direction, l'ARS, le SAMU et la police. Rien n'est déplacé après l'extinction, pour les experts.",
    "Garde de direction",
  ],
  tempete: [
    "Mobiliser, puis tenir",
    "Le plan de mobilisation interne vient d'abord, le plan blanc ensuite. Le directeur le déclenche et informe l'ARS sans délai. La mesure reste proportionnée.",
    "UE 14.01 et garde de direction",
  ],
  coupure: [
    "Qualifier, sécuriser, alerter, tracer",
    "Quatre verbes pour toute crise. Les priorités cliniques reviennent aux médecins, les moyens au directeur.",
    "UE 06.11 et garde de direction",
  ],
  epidemie: [
    "Agir tôt",
    "Agir tôt, et avec la confiance, protège mieux. Fermer un service coûte cher tout de suite, et moins que trois services malades.",
    "SCSP.04",
  ],
  penurie: [
    "Le stock de sécurité",
    "Un stock élevé immobilise de la caisse. Un stock faible expose à la rupture. Le stock de sécurité couvre l'aléa de livraison.",
    "UE 11.02",
  ],
};

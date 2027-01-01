/* Le circuit du décès : ce qui se passe avant, au lit, puis jusqu'au départ. On meurt à l'hôpital, même bien soigné.
   Le jeu compare donc les décès à ce que laissait prévoir la gravité des malades, et cherche ce qui aurait pu changer.
   Aucune plaisanterie ici ne porte sur les défunts ni sur leurs proches. */
import { PAT, SERV, C } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import { aLocal, net } from "./reseau.js";
const AN = 364,
  lim = (x, a, b) => Math.max(a, Math.min(b, x)),
  pc = (v) => Math.round(v * 100) + " %",
  nb = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
/* risque de décès par passage, selon la maladie et le service. Réglages du jeu, ordonnés du moins grave au plus grave */
const RISQUE = {
  infection: { med: 0.04, ger: 0.05, rea: 0.12 },
  chute: { ger: 0.045, smr: 0.012, med: 0.045 },
  fracture: { chir: 0.012, smr: 0.01 },
  peritonite: { chir: 0.03 },
  coeur: { rea: 0.06, med: 0.02 },
  poly: { rea: 0.1, chir: 0.01, smr: 0.004 },
  hanche: { chir: 0.001 },
  malaise: { uhcd: 0.003 },
  fin: { pal: 0.62 },
};
export const REGL = {
  pal: {
    t: "Les derniers jours",
    n: ["Chaque service fait seul", "Équipe mobile", "Équipe mobile et lits dédiés"],
    c: [0, 150, 270],
    a: [0.3, 0.62, 0.86],
    m: [
      [],
      [
        ["usa", 1],
        ["soi", 1.5],
      ],
      [
        ["usa", 2],
        ["soi", 2.5],
      ],
    ],
    x: [
      "Le soulagement dépend de qui est de garde.",
      "150 000 € par an. Trois soignants formés passent dans tous les services.",
      "270 000 € par an. Des lits identifiés, une chambre pour qu'un proche dorme sur place.",
    ],
  },
  ann: {
    t: "L'annonce aux proches",
    n: ["Par qui est là", "À deux, dans un salon"],
    c: [0, 40],
    m: [[], [["usa", 1.5]]],
    x: [
      "Souvent dans le couloir, parfois au téléphone.",
      "40 000 € par an. Un médecin et un soignant, assis, sans téléphone. Les proches peuvent rappeler le lendemain.",
    ],
  },
  rmm: {
    t: "La relecture des dossiers",
    n: ["Non", "Chaque mois"],
    c: [0, 30],
    m: [[], [["med", 1]]],
    x: [
      "Personne ne cherche ce qui aurait pu changer.",
      "30 000 € par an. Une heure par mois, médecins et soignants, sans désigner de coupable.",
    ],
  },
};
export const dc = (E) => (E.dc ??= { pal: 0, ann: 0, rmm: 0, at: [] });
const val = (E, k) => E.dc?.[k] || 0;
export function regle(E, k, n) {
  dc(E)[k] = n;
  V.apprends(E, k == "rmm" ? "rmm" : "finvie");
}
export function modifs(E) {
  if (!E.dc) return [];
  const m = [];
  let d = 0;
  for (const k in REGL) {
    const n = val(E, k),
      R = REGL[k];
    d += R.c[n];
    for (const [cle, v] of R.m[n]) m.push({ cle, v });
  }
  if (d) m.push({ cle: "dot", v: -d });
  return m;
}

/* ---------- le corps quitte la chambre : par le bas si le service est relié, sinon par les allées, sinon l'attente des pompes funèbres */
export function voie(E, b) {
  if (!aLocal(E, "mort")) return 0;
  return net(E).P2[b?.id] != null ? 2 : 1;
}
const ATT = [
  [0.45, 0.75],
  [0.22, 0.18],
  [0.14, 0.14],
  [0.36, 0.65],
];
/* appelé une fois par étape de soins. Rend 0, ou le temps passé au lit avant le transfert */
M.lien.issue = (E, p, b) => {
  if (p.dcI === p.i) return 0;
  p.dcI = p.i;
  const pal = b.k == "pal",
    r = p.finV ? 1 : RISQUE[p.k]?.[b.k];
  if (!r) return 0;
  const f = [],
    S = dc(E);
  let k = 1;
  if (p.agg || (p.attente || 0) > 0.35) {
    k *= 1.45;
    f.push("att");
  }
  if (b.fat > 62) {
    k *= 1 + (b.fat - 62) * 0.012;
    f.push("fat");
  }
  if (p.hors) {
    k *= 1.3;
    f.push("hors");
  }
  if (p.manque) {
    k *= 1.2;
    f.push("exa");
  }
  if (S.rmm) k = 1 + (k - 1) * 0.65;
  const m = Math.floor(E.t / 28),
    a = S.at.at(-1);
  if (p.finV) /* déjà compté dans son service */ ;
  else if (a?.[0] == m) a[1] += r * 1.06;
  else {
    S.at.push([m, r * 1.06]);
    if (S.at.length > 14) S.at.shift();
  }
  if (!p.finV && M.hasardR() >= (pal ? r : r * k)) return 0;
  /* une place en soins palliatifs : le malade y passe ses derniers jours, au calme, avec ses proches */
  if (
    ["med", "ger", "rea", "smr"].includes(b.k) &&
    !p.finV &&
    E.bats.some((z) => z.k == "pal" && M.actif(E, z) && M.libres(E, z) > 0)
  ) {
    p.finV = 1;
    p.dcf = f;
    p.e = [...p.e.slice(0, p.i + 1), ["pal", 5]];
    E.an.accp = (E.an.accp || 0) + 1;
    return 0;
  }
  if (p.dcf) f.push(...p.dcf.filter((z) => !f.includes(z)));
  const v = voie(E, b),
    [mi, am] = ATT[v || (S.cv > E.t ? 3 : 0)],
    d = mi + M.hasardR() * am;
  p.dcF = { d, v, f, a: M.hasardR() < REGL.pal.a[S.pal] || pal ? 1 : 0 };
  return d;
};
const PIR = new Set(["att", "fat", "hors", "exa"]),
  CAUSE = {
    att: "une attente trop longue aux urgences",
    fat: "une équipe épuisée",
    hors: "un malade hébergé loin de son service",
    exa: "un examen impossible sur place",
  };
/* les douze derniers mois */
export function bilan(E) {
  const L = (E.morts || []).filter((m) => m.t > E.t - AN && m.c != "incendie"),
    S = E.dc || { at: [] },
    de = Math.floor(E.t / 28) - 13,
    s = S.at.filter((a) => a[0] > de).reduce((x, a) => x + a[1], 0),
    F = {};
  for (const m of L) for (const f of m.f || []) if (PIR.has(f)) F[f] = (F[f] || 0) + 1;
  const A = L.filter((m) => m.d != null);
  return {
    n: L.length,
    att: s,
    feu: (E.morts || []).filter((m) => m.t > E.t - AN && m.c == "incendie").length,
    F: Object.entries(F).sort((a, b) => b[1] - a[1]),
    h: A.length ? (A.reduce((x, m) => x + m.d, 0) / A.length) * 24 : null,
    ac: A.length ? A.filter((m) => m.a).length / A.length : null,
    bas: A.length ? A.filter((m) => m.v == 2).length / A.length : 0,
  };
}

/* la loi compte les décès des trois dernières années */
export const moyenne = (E) => {
  const P = (E.passe || []).slice(-3).map((p) => p.deces || 0);
  return P.length ? P.reduce((a, b) => a + b, 0) / P.length : 0;
};
/* ---------- chaque jour : la charge des équipes, et quelques situations */
export function passe(E) {
  const R = (E.morts || []).filter((m) => m.t > E.t - 7 && m.b),
    S = dc(E);
  const c = {};
  for (const m of R) c[m.b] = (c[m.b] || 0) + 1;
  for (const id in c)
    if (c[id] >= 4 && !(E.t < (S.fa?.[id] || 0))) {
      const b = E.bats.find((z) => z.id == id);
      if (!b || b.k == "pal") continue;
      (S.fa ??= {})[id] = E.t + 14;
      b.fat = Math.min(96, b.fat + (S.pal ? 1 : 3));
      if (!E.fait?.dequipe && libre(E)) {
        S.b = +id;
        pose(E, "dequipe");
        return;
      }
    }
  if (Math.floor(E.t) % AN == 21 && E.passe?.length > 2 && moyenne(E) >= 200 && !aLocal(E, "mort") && libre(E)) {
    if (S.aide) {
      S.aide = 0;
      M.verse(E, -120, "Aide de l'ARS reprise : chambre mortuaire non construite");
      V.conf(E, "tut", -6);
      E.ev.push(["dit", "La chambre mortuaire n'est pas construite. L'ARS reprend son aide de 120 000 €."]);
    } else pose(E, "dseuil");
    return;
  }
  if (!libre(E) || (E.morts || []).length < 6 || E.t < (S.ct || 0)) return;
  const h = V.de1(E, "dc" + Math.floor(E.t));
  if (h > 0.012) return;
  const L = ["dvoir", "dcourrier", "dchambre"].filter((k) => !E.fait?.[k] && (k != "dchambre" || !aLocal(E, "mort")));
  if (L.length) pose(E, L[Math.floor((h / 0.012) * L.length)]);
}
const libre = (E) =>
  !(E.seul || E.nuit || E.noir || E.inc || E.cartes?.length > 1 || E.cartes?.some((c) => c.k[0] == "d" && CARTES[c.k]));
function pose(E, k) {
  (E.fait ??= {})[k] = 1;
  dc(E).ct = E.t + 80;
  V.pose(E, k);
}
export const CARTES = {
  dvoir: {
    t: "Une famille arrive après la fin des visites",
    j: 2,
    d: 1,
    txt: (E) =>
      `Leur père est mort en fin d'après-midi. Ils ont fait quatre heures de route. ${aLocal(E, "mort") ? "La chambre mortuaire ferme à dix-sept heures." : "Le corps est encore dans sa chambre, et l'équipe de nuit est à deux."}`,
    c: [
      {
        t: "Ouvrir, et rester avec eux",
        e: "L'équipe de nuit prend une heure sur les autres malades.",
        f: (E) => {
          V.conf(E, "usa", 3);
          V.effet(E, "fat", 2, 7);
          V.apprends(E, "chambre");
          return "Une aide-soignante a installé trois chaises. Ils sont restés jusqu'à minuit.";
        },
      },
      {
        t: "Leur demander de revenir demain matin",
        e: "",
        f: (E) => {
          V.conf(E, "usa", -4);
          V.conf(E, "soi", -1);
          return "Ils ont attendu l'ouverture dans leur voiture.";
        },
      },
    ],
  },
  dcourrier: {
    t: "Une convocation est partie au nom d'un patient décédé",
    j: 10,
    d: 1,
    txt: () =>
      "Le logiciel des rendez-vous ignore ce que sait celui des admissions. Son épouse a reçu la lettre, puis le rappel. Le prestataire indique que l'envoi « s'est déroulé normalement ».",
    c: [
      {
        t: "L'appeler vous-même, et relier les deux logiciels",
        e: "60 000 €. Moins d'erreurs d'identité.",
        f: (E) => {
          M.verse(E, -60);
          (E.proto ??= {}).ident = Math.min(3, (E.proto.ident || 0) + 1);
          V.conf(E, "usa", 3);
          V.apprends(E, "rmm");
          return "Elle vous a remercié d'avoir appelé. Le prestataire propose maintenant une option « décès », facturée à part.";
        },
      },
      {
        t: "Envoyer un courrier d'excuses",
        e: "",
        f: (E) => {
          V.conf(E, "usa", -3);
          return "Le logiciel y a joint automatiquement un questionnaire de satisfaction.";
        },
      },
    ],
  },
  dequipe: {
    t: "Plusieurs décès dans la même semaine",
    j: 6,
    d: 2,
    txt: (E) => {
      const b = E.bats.find((z) => z.id == E.dc?.b);
      return `${b ? SERV[b.k].nom + " : l'" : "L'"}équipe a perdu quatre patients en sept jours. La cadre demande un temps pour elle, et un appui.`;
    },
    c: [
      {
        t: "Organiser une réunion d'équipe avec un psychologue",
        e: "12 000 €. L'équipe récupère.",
        f: (E) => {
          M.verse(E, -12);
          const b = E.bats.find((z) => z.id == E.dc.b);
          if (b) b.fat = Math.max(20, b.fat - 10);
          V.conf(E, "soi", 3);
          V.apprends(E, "finvie");
          return "Ils ont parlé d'une patiente en particulier. Tous avaient retenu la même chose d'elle.";
        },
      },
      {
        t: "Prêter deux soignants pendant deux semaines",
        e: "Le reste de l'hôpital se fatigue un peu.",
        f: (E) => {
          const b = E.bats.find((z) => z.id == E.dc.b);
          if (b) b.fat = Math.max(20, b.fat - 7);
          V.effet(E, "fat", 1.5, 14);
          V.conf(E, "soi", 1);
          return "Le renfort est arrivé le soir même.";
        },
      },
      {
        t: "Transmettre les coordonnées du service de santé au travail",
        e: "",
        f: (E) => {
          V.conf(E, "soi", -3);
          const b = E.bats.find((z) => z.id == E.dc.b);
          if (b) b.fat = Math.min(96, b.fat + 4);
          return "Le premier rendez-vous est dans sept semaines.";
        },
      },
    ],
  },
  dchambre: {
    t: "Les défunts attendent dans leur chambre",
    j: 14,
    d: 1,
    txt: () =>
      "L'hôpital n'a pas de chambre mortuaire. Les pompes funèbres viennent quand elles peuvent, et le voisin de chambre reste là.",
    c: [
      {
        t: "Passer une convention avec l'hôpital voisin",
        e: "45 000 € pour un an. Deux heures de moins au lit, et un trajet de plus pour les familles.",
        f: (E) => {
          dc(E).cv = E.t + AN;
          V.effet(E, "dot", -45, AN);
          V.conf(E, "soi", 2);
          V.apprends(E, "chambre");
          return "Le corps part dans la journée. Une chambre mortuaire au niveau -1 ferait mieux.";
        },
      },
      {
        t: "Rappeler aux équipes de tirer le rideau",
        e: "",
        f: (E) => {
          V.conf(E, "soi", -3);
          V.conf(E, "usa", -2);
          return "La note de service fait une page et demie.";
        },
      },
    ],
  },
};
Object.assign(CARTES, {
  dseuil: {
    t: "La chambre mortuaire devient obligatoire",
    j: 21,
    d: 1,
    txt: (E) =>
      `Vous comptez ${Math.round(moyenne(E))} décès par an en moyenne sur trois ans. À partir de 200, l'hôpital doit avoir sa propre chambre mortuaire.`,
    c: [
      {
        t: "Demander une aide pour les travaux",
        e: "L'ARS verse 120 000 €. À construire au niveau -1 dans l'année.",
        f: (E) => {
          dc(E).aide = 1;
          M.verse(E, 120);
          V.conf(E, "tut", 1);
          V.apprends(E, "chambre");
          return "Le financement est accordé. Le contrôle est prévu l'an prochain.";
        },
      },
      {
        t: "Répondre que c'est prévu au plan",
        e: "",
        f: (E) => {
          V.conf(E, "tut", -5);
          V.apprends(E, "chambre");
          return "L'ARS a demandé à voir le plan.";
        },
      },
    ],
  },
});
export const SAVOIR = {
  finvie: [
    "Mourir à l'hôpital",
    "En 2024, un peu plus d'un décès sur deux a eu lieu dans un établissement de santé. Les soins palliatifs ne se réduisent pas aux derniers jours, ni à un service.",
    "DREES, Études et résultats n° 1375 ; Atlas des soins palliatifs 2026",
  ],
  chambre: [
    "La chambre mortuaire",
    "Elle est obligatoire à partir de 200 décès par an, en moyenne sur trois ans. Les trois premiers jours sont gratuits. La partie des familles est séparée de la partie technique. Le transfert se fait si possible dans les dix heures.",
    "Circulaire DH/AF 1 n° 99-18 du 14 janvier 1999",
  ],
  rmm: [
    "Observés, attendus",
    "Un hôpital qui reçoit des malades plus graves a plus de décès. On compare donc à ce que la gravité laissait prévoir. La revue de morbidité et de mortalité cherche des causes, jamais un coupable.",
    "Haute Autorité de santé, revue de mortalité et de morbidité",
  ],
};

/* ---------- l'écran : le chemin dessiné, puis les réglages */
function dessin(v) {
  const x = [30, 130, 230, 330],
    T = v
      ? ["Le lit", v == 2 ? "Monte-charge" : "Allées", "Chambre mortuaire", "Départ"]
      : ["Le lit", "Allées", "Pont", "Départ"],
    c = v == 2 ? C.VI : v ? "#8a7fa3" : "#8d8b85";
  return `<svg viewBox="0 0 360 96" class="dcs" role="img" aria-label="${T.join(", puis ")}"><path d="M30 34H330" stroke="${c}" stroke-width="12" ${v ? "" : 'stroke-dasharray="14 10"'}/>${x.map((X, i) => `<circle cx="${X}" cy="34" r="${i == 2 && v ? 24 : 16}" fill="${c}"/>`).join("")}${x.map((X, i) => `<text x="${X}" y="80" text-anchor="middle">${i == 2 && v ? "Mortuaire" : T[i]}</text>`).join("")}</svg>`;
}
export function fiche(E, entete, eur) {
  const B = bilan(E),
    v = Math.max(...E.bats.filter((b) => b.ok && RISQ(b)).map((b) => voie(E, b)), 0),
    S = E.dc || {},
    r = B.att > 3 ? B.n / B.att : 0;
  return (
    entete("Le circuit du décès", C.VI) +
    `<section><div class="dcn"><div><b>${B.n}</b>décès en douze mois</div><div><b>${Math.round(B.att)}</b>prévus, vu la gravité des malades</div></div>${B.feu ? `<p>${B.feu > 1 ? `${B.feu} autres personnes sont mortes` : "Une autre personne est morte"} dans l'incendie.</p>` : ""}<p class="gr">${!r ? "Trop peu de cas pour comparer." : r > 1.25 ? "Plus que prévu. Il y a des causes à chercher." : r < 0.8 ? "Moins que prévu." : "L'écart est trop faible pour conclure."}</p>${S.rmm && B.F.length ? `<h3>Retrouvé dans les dossiers</h3><dl class="cq">${B.F.map(([k, n]) => `<dt>${CAUSE[k].replace(/^./, (z) => z.toUpperCase())}</dt><dd>${n}</dd>`).join("")}</dl>` : ""}</section>
 <section><h3>Le chemin aujourd'hui</h3>${dessin(v)}<p>${v == 2 ? `${pc(B.bas)} des défunts sont descendus par le niveau -1, hors de la vue du public.` : v ? "La chambre mortuaire existe, mais le brancard couvert passe par les allées. Reliez les services au niveau -1." : "Le corps reste dans la chambre jusqu'à l'arrivée des pompes funèbres, puis passe devant le public."}</p>${B.h != null ? `<dl class="cq"><dt>Temps passé au lit après le décès</dt><dd class="${B.h > 10 ? "m" : ""}">${Math.round(B.h)} h</dd><dt>Repère national</dt><dd>10 h</dd>${v ? "" : `<dt>Décès par an, moyenne sur trois ans</dt><dd>${Math.round(moyenne(E))}</dd><dt>Chambre mortuaire obligatoire à partir de</dt><dd>200</dd>`}<dt>Patients accompagnés à temps</dt><dd>${pc(B.ac)}</dd></dl>` : ""}${v ? "" : '<button class="bt" data-niv="1">Ouvrir le niveau -1</button>'}</section>
 ${Object.entries(REGL)
   .map(([k, R]) => {
     const n = S[k] || 0;
     return `<section><h3>${R.t}</h3><div class="sg">${R.n.map((t, i) => `<button data-dc="${k}:${i}" aria-pressed="${n == i}">${t}</button>`).join("")}</div><p>${R.x[n]}</p></section>`;
   })
   .join("")}`
  );
}
const RISQ = (b) => ["med", "ger", "rea", "chir", "smr", "pal"].includes(b.k);

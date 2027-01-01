/* Les coulisses : un coup secret part d'un endroit, suit un chemin sur la carte, vise un bâtiment, réussit ou échoue, et n'agit que quelque temps après.
   En face, on ne voit qu'un incident, le même que ceux qui arrivent tout seuls : une panne, une négligence, la clinique, un syndicat, un élu, ou l'autre hôpital. L'enquête réunit des indices, dont certains trompent.
   Aucun coup ne vise un patient. Chances, prix, délais : réglages du jeu. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as P from "./politique.js";
import * as TR from "./trio.js";
import { N } from "./donnees.js";
const D = (E) => E.duo,
  lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  jour = (E) => Math.floor(E.t),
  min = (s) => s.replace(/^./, (c) => c.toLowerCase()),
  nb = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`,
  prive = (E, s) => V.de1(E, TR.graine(E) + s + jour(E));
let O = null;
export const relie = (o) => (O = o);

/* ---------- les trois chemins d'un hôpital à l'autre. z : la rangée de cases par où l'on passe */
export const CHEMIN = {
  n: { t: "Par la grève", z: 8, x: "au nord, entre les rochers" },
  c: { t: "Par les terrains", z: 14, x: "tout droit, à découvert" },
  s: { t: "Par le quai", z: 21, x: "au sud, parmi les passants" },
};
/* ---------- ceux que l'on peut soupçonner. bon, faux : ce qui arrive quand on les accuse, à raison ou à tort */
export const CAUSE = {
  l: {
    t: (E) => D(E).lui,
    bon: "",
    faux: "Il devient la victime : confiance des habitants +3 et 2 points d'influence pour lui. Vous perdez 5 de confiance des habitants, 3 de l'ARS, et 40 000 €.",
  },
  panne: {
    t: () => "Une panne ordinaire",
    bon: "Réparé pour de bon : l'effet s'arrête, et cet incident ne revient pas avant un an.",
    faux: "Vous réparez pour rien : 30 000 €.",
  },
  negl: {
    t: () => "Une négligence chez vous",
    bon: "L'effet s'arrête, et la fatigue baisse de 2 : le vrai problème est réglé.",
    faux: "Vos équipes se sentent accusées : confiance des soignants −4.",
  },
  clin: {
    t: () => "La clinique du port",
    bon: "Elle paie 120 000 € pour que l'affaire s'arrête là.",
    faux: "Elle porte plainte : 60 000 €.",
  },
  synd: {
    t: () => "Un syndicat",
    bon: "Il s'excuse à sa façon : tension sociale −12.",
    faux: "Tract, réunion, tract : tension sociale +10.",
  },
  elu: {
    t: () => "Un élu de la ville",
    bon: "Il préfère que cela reste entre vous : 2 points d'influence.",
    faux: "Le conseil municipal vous boude : 2 points d'influence en moins, confiance des habitants −2.",
  },
};
/* qui d'autre aurait pu faire la même chose */
const AUTRES = {
  cafe: ["panne", "negl", "synd"],
  rumeur: ["clin", "elu", "synd"],
  lettre: ["clin", "elu", "synd"],
  linge: ["panne", "negl", "clin"],
  candidat: ["negl", "clin", "panne"],
  espion: ["elu", "clin", "negl"],
  fanfare: ["elu", "synd", "clin"],
  parking: ["negl", "elu", "clin"],
  latin: ["panne", "negl", "clin"],
  tract: ["synd", "elu", "negl"],
  prime: ["negl", "synd", "panne"],
  reglement: ["synd", "elu", "negl"],
};
/* à trois, chaque rival est un suspect à part, désigné par son numéro : j0, j1 ou j2 */
const estJ = (s) => s == "l" || /^j\d$/.test(s),
  moiJ = (E) => (E.tri ? "j" + E.tri.moi : "l"),
  luiJ = (E) => (E.tri ? "j" + E.duo.k : "l"),
  lienJ = (E, s) => (E.tri && s != "l" ? TR.lienDe(E, +s[1]) : 0);
export const cause = (E, s) => (s != "l" && estJ(s) ? { ...CAUSE.l, t: (E) => TR.nomDe(E, +s[1]) } : CAUSE[s]);
const autres = (a) => AUTRES[a.c] || ["panne", "negl", "clin"];
export const suspects = (a, E) => [...(E?.tri ? E.tri.L.map((d) => "j" + d.k) : ["l"]), ...autres(a)];
/* sur qui faire porter le soupçon. À trois, l'autre rival en fait partie */
export const pistes = (E, c) => [
  ...(E.tri ? E.tri.L.filter((d) => d != E.duo).map((d) => "j" + d.k) : []),
  ...autres({ c }),
];
/* le bâtiment visé, dans l'ordre de préférence */
const CIBLE = {
  cafe: ["rh", "med", "urg"],
  rumeur: ["hdj", "med", "urg"],
  lettre: ["urg"],
  linge: ["log", "chir", "med"],
  candidat: ["rh", "urg"],
  espion: ["rh", "dim", "urg"],
  fanfare: ["med", "urg"],
  parking: ["urg"],
  latin: ["dim", "lab", "urg"],
  tract: ["rh", "smr", "urg"],
  prime: ["rh", "urg"],
  reglement: ["rh", "dim", "urg"],
};
export const cible = (E, c) => {
  for (const k of CIBLE[c] || ["urg"]) {
    const b = E.bats.find((b) => b.k == k && b.ok);
    if (b) return b;
  }
  return E.bats[0];
};
/* r : la chance que cela marche. v : ce que l'autre verra */
const FAIT = {
  cafe: [0.85, "Une machine à café en panne."],
  rumeur: [0.8, "Un article de journal, sans nom d'auteur."],
  lettre: [0.9, "Une inspection, et une lettre anonyme."],
  linge: [0.75, "Un camion de linge perdu."],
  candidat: [0.7, "Un recruteur qui refuse tout le monde."],
  espion: [0.7, "Rien, ou un client de la cafétéria qui prend des notes."],
  fanfare: [0.9, "Une fanfare à 6 h du matin."],
  parking: [0.85, "Des caravanes sur toutes ses places."],
  latin: [0.6, "Un logiciel qui parle latin."],
  tract: [0.8, "Un tract syndical très bien renseigné."],
  prime: [0.8, "Une affiche qui promet une prime."],
  reglement: [0.85, "Un syndicat qui lit son règlement à voix haute."],
};
export const verra = (c) => FAIT[c]?.[1] || "";
export const reussite = (E, c) =>
  lim((FAIT[c]?.[0] ?? 0.8) + [-0.12, 0, 0.08][D(E).prud] - 0.03 * Math.min(4, D(E).vus || 0), 0.3, 0.95);
export const FAUSSE = 30; /* le prix d'une fausse piste */
const RATE = {
  cafe: ["La machine était déjà en panne.", "Il a goûté le café avant de saboter la machine. Il est encore malade."],
  rumeur: [
    "Le journal a demandé une source. Il a donné votre numéro, puis raccroché.",
    "La rumeur a plu à la ville : elle vient visiter.",
  ],
  lettre: [
    "La lettre est arrivée au mauvais étage. On y range maintenant les parapluies.",
    "Il avait oublié le timbre.",
  ],
  linge: ["Le camion avait un vrai chauffeur, très grand.", "Il s'est endormi dans les draps propres."],
  candidat: [
    "Le faux candidat a répondu juste à toutes les questions. Il a été recruté, et il est heureux.",
    "Son diplôme portait la date du lendemain.",
  ],
  espion: [
    "Il a commandé en chuchotant. Tout le monde a chuchoté avec lui.",
    "Le trou dans son journal était du mauvais côté.",
  ],
  fanfare: ["Le tuba n'est pas passé par la porte.", "La fanfare a joué au mauvais hôtel. Elle a eu un rappel."],
  parking: ["La barrière ne s'ouvre qu'avec un badge.", "Les caravanes ont préféré la plage."],
  latin: [
    "Le mot de passe était écrit sur l'écran. Il ne l'a pas cru.",
    "Le serveur a demandé une mise à jour. Elle dure encore.",
  ],
  tract: ["Le syndicat a corrigé les fautes, puis l'a refusé.", "L'imprimante a demandé du jaune."],
  prime: ["L'affiche était en trop petits caractères.", "Quelqu'un a corrigé le montant : 4 €."],
  reglement: [
    "Le cuir était trop beau. Le livre est exposé dans le hall.",
    "Il manquait l'article 12. NORD refuse de lire un texte incomplet.",
  ],
};
const PRIS = [
  "Un gardien voulait seulement savoir s'il avait l'heure.",
  "Son faux badge portait sa vraie photo.",
  "Il a éternué. Trois fois.",
  "Le chien de l'accueil l'a trouvé très sympathique.",
];
export const raison = (c, res, i) =>
  res == "pris" ? PRIS[i % PRIS.length] : (RATE[c] || ["Rien ne s'est passé comme prévu."])[i % 2];

/* ---------- lancer : tout ce qu'il faut savoir est affiché avant */
export const plan = (E) => (D(E).pl ??= { k: "", rt: "c", fp: "" });
export const prix = (E, c) => O.prix(E, c) + (plan(E).fp ? FAUSSE : 0);
export const risque = (E, c) => O.chance(E, c);
export const pret = (E) => {
  const d = D(E),
    c = d.enC;
  return c ? { k: c.c, rt: c.rt || "c" } : null;
};

/* ---------- la garde : un seul chemin est surveillé. L'autre ne sait jamais lequel */
export const garde = (E) => (D(E).vig ? D(E).gar || "c" : "");
const force = (E, rt) => [0.7, 1, 1.4][D(E).vig] * (garde(E) && garde(E) == rt ? 1.9 : 0.85);

/* ---------- le coup arrive : la victime tire au sort, puis dit à l'auteur ce qui s'est passé */
export function arrive(E, m) {
  const d = D(E),
    C = O.COUPS[m.c],
    i = Math.floor(prive(E, "ri" + m.c) * 8),
    rend = (res, x = {}) => O.envoi(E, { k: "issue", c: m.c, res, i, ...x });
  if (m.ar || m.sur || prive(E, "d" + m.c) < lim(m.ch * force(E, m.rt), 0, 0.95)) {
    const a = dossier(E, m.c, luiJ(E), 0, m.ar ? `Agent intercepté : ${min(C.t)}` : `Pris sur le fait : ${min(C.t)}`);
    a.pr = 1;
    a.vu = 1;
    a.l = 1;
    /* arrêté sur la carte : la scène a lieu là-bas, et le dossier s'ouvre ensuite */ if (!m.ar) {
      E.ev.push(["saynete", { c: m.c, res: "pris", moi: 0, i }]);
      E.ev.push(["duo", "coup"]);
    }
    O.dit(
      E,
      `${m.ar ? `Vous avez attrapé l'agent de ${d.lui}` : garde(E) == m.rt && d.vig ? `Votre ronde a arrêté l'agent de ${d.lui}, ${CHEMIN[m.rt].x}` : `Votre surveillance a trouvé l'agent de ${d.lui}`}. Il venait pour ceci : ${min(C.t)}. Vous avez la preuve.`,
    );
    O.envoi(E, { k: "pris", c: m.c });
    return rend("pris", { g: garde(E) == m.rt ? 1 : 0 });
  }
  if (prive(E, "re" + m.c) > (m.r ?? 0.8)) {
    if (prive(E, "tr" + m.c) < 0.4) O.dit(E, "Une porte de service est restée ouverte cette nuit. Rien ne manque.");
    return rend("rate");
  }
  const dl = 4 + Math.floor(prive(E, "dl" + m.c) * 17);
  (d.att ??= []).push({ c: m.c, ca: luiJ(E), fp: m.fp || "", ch: m.ch, t: jour(E) + dl });
  rend("ok", { dl });
}

/* ---------- l'incident : le même texte, le même effet et la même image, quelle qu'en soit la cause */
function incident(E, c, ca, fp) {
  const d = D(E),
    C = O.COUPS[c],
    x = typeof C.tr == "function" ? C.tr(E) : C.tr;
  const n0 = (E.tmp || []).length;
  C.f(E);
  for (const z of (E.tmp || []).slice(n0)) z.du = c;
  if (c == "espion" && estJ(ca)) d.espV = jour(E) + 30;
  const a = dossier(E, c, ca, fp, x),
    q = devant(E, cible(E, c));
  marque(E, { k: "inc", c, x: q[0], z: q[1], f: E.t + 16 });
  O.dit(E, x);
  E.ev.push(["saynete", { c, res: "vu", moi: 0, i: jour(E) }]);
  E.ev.push(["duo", "coup"]);
  if (estJ(ca)) O.envoi(E, { k: "issue", c, res: "fait", i: 0 });
  return a;
}
function dossier(E, c, ca, fp, x) {
  const d = D(E),
    a = { id: (E.tri ? (d.afN = (d.afN || 0) + 1) : ++d.n) + "a", c, ca, fp: fp || "", x, t: E.t, ind: [], q: 0 };
  d.af.unshift(a);
  if (d.af.length > 8) d.af.pop();
  if (!x.startsWith("Agent") && !x.startsWith("Pris")) indice(E, a);
  return a;
}

/* ---------- les indices. Chacun désigne quelqu'un, et environ un sur trois désigne la mauvaise personne */
const IND = {
  l: [
    "Un badge de cafétéria, d'un autre hôpital.",
    "Des traces de pas qui viennent du quai.",
    "Un parapluie oublié, aux couleurs d'en face.",
    "Un témoin parle d'une personne qui marchait sur la pointe des pieds.",
  ],
  panne: [
    "La pièce porte la date de 1998.",
    "Le technicien dit : « C'est normal, à cet âge. »",
    "La même panne a eu lieu à la piscine, le même jour.",
    "Un manuel, ouvert à la page « Que faire si ».",
  ],
  negl: [
    "Le planning ne dit pas qui devait vérifier.",
    "Un mot sur la porte : « Je m'en occupe demain. »",
    "Trois personnes pensaient que c'était l'autre.",
    "La clé était sur la serrure.",
  ],
  clin: [
    "Un stylo de la clinique du port.",
    "Une voiture très propre, garée depuis mardi.",
    "La clinique savait avant vous.",
    "Un prospectus, plié en quatre.",
  ],
  synd: [
    "Une agrafeuse, et beaucoup d'agrafes.",
    "Un communiqué était prêt la veille.",
    "Un délégué sourit depuis ce matin.",
    "Une affiche fraîche, encore humide.",
  ],
  elu: [
    "Un agenda de la mairie, avec cette date entourée.",
    "Une écharpe tricolore dans un casier.",
    "L'adjoint au maire a demandé des nouvelles, très tôt.",
    "Un discours, commencé avant l'incident.",
  ],
};
const vises = (a) => a.ind.map((z) => z.s);
function indice(E, a) {
  const S = suspects(a, E),
    r = prive(E, "in" + a.id + a.ind.length),
    r2 = prive(E, "i2" + a.id + a.ind.length),
    juste = 0.56 + 0.08 * D(E).vig - (a.fp ? 0.22 : 0);
  const s =
    r < juste
      ? a.ca
      : a.fp && S.includes(a.fp) && r < juste + 0.36
        ? a.fp
        : S.filter((z) => z != a.ca)[Math.floor(r2 * 3)];
  const I0 = IND[estJ(s) ? "l" : s],
    L = I0.filter((x) => !a.ind.some((z) => z.x == x)),
    x = L[Math.floor(r2 * 97) % L.length] || I0[0];
  a.ind.push({ s, x });
  return x;
}
export const RECHERCHE = 30,
  MAXI = 5;
export const cherchable = (E, a) =>
  a.fin || a.pr || a.q || a.ind.length >= MAXI ? "" : M.peutPayer(E, RECHERCHE) ? "oui" : "La caisse ne le permet pas.";
export function enquete(E, id) {
  const a = D(E).af.find((z) => z.id == id);
  if (!a || cherchable(E, a) != "oui") return null;
  M.verse(E, -RECHERCHE, "Enquête");
  a.q = E.t + 7;
  return "L'enquête commence. Un nouvel indice dans une semaine.";
}
/* la conclusion. Un indice sur trois se trompe : accuser trop vite coûte cher */
export function conclut(E, id, s) {
  const d = D(E),
    a = d.af.find((z) => z.id == id);
  if (!a || a.fin || a.pr) return null;
  if (s == "rien") {
    a.fin = "Classé sans suite.";
    return "Le dossier rejoint l'armoire. L'armoire est pleine.";
  }
  if (!suspects(a, E).includes(s)) return null;
  if (E.tri && estJ(s) && lienJ(E, s) != E.tri.f) return TR.avec(E, lienJ(E, s), () => conclut(E, id, s));
  const bon = a.ca == s,
    C = cause(E, s);
  const arret = () => {
    for (const z of E.tmp || []) if (z.du == a.c) z.fin = E.t;
    E.mq = (E.mq || []).filter((z) => z.c != a.c);
  };
  if (estJ(a.ca) && !bon) TR.avec(E, lienJ(E, a.ca), () => O.envoi(E, { k: "issue", c: a.c, res: "tranquille", s }));
  if (estJ(s)) {
    if (bon) {
      a.pr = 1;
      a.l = 1;
      O.envoi(E, { k: "pris", c: a.c, enq: 1 });
      return `${d.lui} a rougi avant la fin de la phrase. C'était bien lui. Choisissez la suite.`;
    }
    a.fin = `Vous avez accusé ${d.lui}. C'était : ${estJ(a.ca) ? cause(E, a.ca).t(E) : min(CAUSE[a.ca].t(E))}.`;
    V.conf(E, "usa", -5);
    V.conf(E, "tut", -3);
    M.verse(E, -40, "Accusation sans fondement");
    O.envoi(E, { k: "faux", c: a.c });
    return `C'était faux. ${d.lui} pose en victime, et la ville le croit. ${CAUSE.l.faux}`;
  }
  a.fin = `${bon ? "Bien vu" : "Mauvaise piste"} : vous avez conclu à ${min(C.t(E))}.${bon ? "" : " L'auteur court toujours."}`;
  if (bon) {
    if (s == "panne") {
      arret();
      (d.repi ??= {})[a.c] = E.t + 364;
    }
    if (s == "negl") {
      arret();
      V.effet(E, "fat", -2, 120);
    }
    if (s == "clin") M.verse(E, 120, "La clinique dédommage");
    if (s == "synd") tension(E, -12);
    if (s == "elu") O.gagne(E, 2);
    return `Bien vu. ${C.bon}`;
  }
  if (s == "panne") M.verse(E, -30, "Réparation inutile");
  if (s == "negl") V.conf(E, "soi", -4);
  if (s == "clin") M.verse(E, -60, "Plainte de la clinique");
  if (s == "synd") tension(E, 10);
  if (s == "elu") {
    d.bo = Math.max(0, (d.bo || 0) - 2);
    V.conf(E, "usa", -2);
  }
  return `Mauvaise piste. ${C.faux}`;
}
const tension = (E, v) => {
  const p = P.pol(E);
  p.ten = lim(p.ten + v, 0, 100);
};

/* ---------- ce que l'on voit sur la carte : un incident, des scellés, une inspection. Tout a un lieu */
export function marque(E, m) {
  (E.mq ??= []).push({ ...m, i: (E.mqN = (E.mqN || 0) + 1) });
  if (E.mq.length > 10) E.mq.shift();
  E.netV = (E.netV || 0) + 1;
}
/* les scellés : un carré de cases où rien ne se construit, le temps de l'enquête judiciaire */
export const SCELLES = 70;
/* un endroit libre près du bâtiment visé, que rien ne cache : ni mur, ni file d'attente devant */
const bati = (E, x, z) =>
    E.bats.some((b) => b.k != "arb" && x >= b.x && z >= b.z && x < b.x + 3 && z < b.z + 3) ? 1 : 0,
  cachee = (E, x, z, n) => {
    let c = 0;
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < n; i++) c += bati(E, x + n + k, z + i + k) + bati(E, x + i + k, z + n + k);
    return c;
  };
function devant(E, b) {
  let m = null;
  for (let j = -6; j < 9; j++)
    for (let i = -6; i < 9; i++) {
      const x = b.x + i,
        z = b.z + j;
      if (E.g[z * N + x] !== 0 || bati(E, x, z)) continue;
      const v =
        Math.hypot(i - 1, j - 1) +
        cachee(E, x, z, 1) * 1.5 +
        [
          [1, 0],
          [0, 1],
        ].filter(([u, w]) => E.g[(z + w) * N + x + u] !== 0).length;
      if (!m || v < m[2]) m = [x, z, v];
    }
  return m || [b.x + 3, b.z + 1];
}
export function scelle(E) {
  const d = D(E),
    u = E.bats.filter((b) => b.k != "arb"),
    I = E.ile;
  let best = null;
  for (let z = I.z0; z <= I.z1 - 3; z++)
    for (let x = I.x0; x <= I.x1 - 3; x++) {
      let l = 0;
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) l += E.g[(z + j) * N + x + i] === 0 ? 1 : 0;
      const p = Math.min(...u.map((b) => Math.abs(b.x - x) + Math.abs(b.z - z))),
        v = l * 3 - p - cachee(E, x, z, 4) * 0.5 + prive(E, "sc" + x + "_" + z);
      if (!best || v > best[0]) best = [v, x, z];
    }
  if (!best) return;
  marque(E, { k: "scelle", x: best[1], z: best[2], n: 4, f: E.t + SCELLES });
  return best;
}

/* ---------- les nouvelles que reçoit l'auteur */
export const RECU = {
  issue(E, m) {
    const d = D(E),
      C = O.COUPS[m.c];
    if (!C) return;
    const t = min(C.t);
    if (m.res == "fait") {
      O.dit(E, `Chez ${d.lui}, c'est arrivé : ${min(verra(m.c)).replace(/\.$/, "")}. Personne ne sait que c'est vous.`);
      return;
    }
    if (m.res == "tranquille")
      return O.dit(
        E,
        `${d.lui} vient d'accuser quelqu'un d'autre : ${estJ(m.s) ? TR.nomDe(E, +m.s[1]) : min(CAUSE[m.s]?.t(E) || "")}. Votre nom n'est pas dans le dossier.`,
      );
    E.ev.push(["saynete", { c: m.c, res: m.res, moi: 1, i: m.i }]);
    if (m.res == "ok") {
      if (m.c == "espion") d.esp = E.t + 120;
      O.dit(
        E,
        `Réussi : ${t}. ${m.c == "espion" ? "Votre espion est à table." : `L'effet viendra dans ${nb(m.dl, "jour")}. Plus le temps passe, moins on pense à vous.`}`,
      );
    } else if (m.res == "rate") O.dit(E, `Raté : ${t}. ${raison(m.c, "rate", m.i)} Il ne se doute de rien.`);
    else O.dit(E, `Attrapé : ${t}. ${raison(m.c, "pris", m.i)}${m.g ? " Ce chemin était gardé." : ""}`);
  },
};

/* ---------- chaque jour : les effets différés, les vrais accidents, les faux agents */
export function passe(E) {
  const d = D(E),
    j = jour(E);
  /* le même nom servait aux réparations et aux terrains : une partie d'avant la version 16 se remet en ordre */ if (
    d.rep &&
    d.rep.l == null
  ) {
    d.repi = { ...d.rep, ...d.repi };
    d.rep = null;
  }
  /* les dossiers d'avant cette règle */ for (const a of d.af)
    if (!Array.isArray(a.ind)) {
      const n = a.ind;
      a.ind = [];
      a.ca ??= a.vrai ? "l" : "panne";
      a.fp = "";
      if (!a.fin && !a.pr) for (let i = 0; i < Math.max(1, n || 0); i++) indice(E, a);
    }
  for (const c of [...(d.att || [])])
    if (j >= c.t) {
      d.att.splice(d.att.indexOf(c), 1);
      incident(E, c.c, c.ca, c.fp);
    }
  for (const a of d.af)
    if (a.q && E.t >= a.q) {
      a.q = 0;
      const x = indice(E, a);
      O.dit(E, `Un indice : ${min(x)}`);
    }
  if (E.mq?.some((m) => m.f <= E.t)) {
    E.mq = E.mq.filter((m) => m.f > E.t);
    E.netV = (E.netV || 0) + 1;
  }
  /* ce qui arrive tout seul, à des dates propres à chacun : assez souvent pour que rien ne soit jamais sûr */
  if (!E.tri?.f && j > 70 && j % 5 == 0 && j - (d.haT || 0) > 62 && prive(E, "ha") < 0.13) {
    d.haT = j;
    const K = Object.keys(AUTRES).filter(
        (k) => k != "espion" && !((d.repi?.[k] || 0) > j) && !d.af.some((a) => a.c == k && E.t - a.t < 120),
      ),
      k = K[Math.floor(prive(E, "hb") * K.length)];
    if (k) {
      const A = AUTRES[k];
      incident(E, k, A[Math.floor(prive(E, "hc") * A.length)], "");
    }
  }
}
/* un faux signalement : la surveillance se trompe parfois, et personne ne marche vers vous avec de mauvaises intentions */
export function figurant(E, libre) {
  const d = D(E);
  if (d.agL || !libre) return;
  d.figT ??= 70 + Math.random() * 50;
  if (E.t < d.figT) return;
  d.figT = E.t + 38 + Math.random() * 50;
  O.signale(E, "ncs"[(Math.random() * 3) | 0]);
}
/* qui a fait le coup, pour ouvrir son dossier avec le bon rival */
export const auteur = (E, a) => (estJ(a.ca) ? lienJ(E, a.ca) : E.tri?.f);
export { luiJ };

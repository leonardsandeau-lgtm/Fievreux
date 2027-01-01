/* La partie à deux. Chacun dirige son hôpital sur son ordinateur ; les deux s'envoient un résumé et des messages.
   Règles seulement : rien ici ne touche à l'écran ni au réseau. Une partie à un joueur n'a pas de E.duo et n'entre jamais dans ce fichier.
   Les effets chiffrés et les coups sont des inventions du jeu. */
import { requis, existe } from "./propos.js";
import * as PG from "./partage.js";
import * as VO from "./voies.js";
import * as CO from "./coulisses.js";
import { SERV, N3, grille } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as RV from "./rivaux.js";
import * as MA from "./mairie.js";
import * as CZ from "./curieux.js";
import * as MJ from "./minijeux.js";
import * as DI from "./direct.js";
import * as QU from "./quidam.js";
import * as P from "./relations.js";
import * as NA from "./nationale.js";
import * as LO from "./lots.js";
import * as MR from "./maire.js";
import * as VI from "./ville.js";
import * as CS from "./crises.js";
import * as AS from "./appels.js";
import { SYND } from "./gens.js";
import * as SO from "./seul.js";
import * as RG from "./rang.js";
import * as TB from "./table.js";
import * as RU from "./ruses.js";
import * as TR from "./trio.js";
import * as TJ from "./trajets.js";
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  nb = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`,
  AN = 364,
  jour = (E) => Math.floor(E.t);
export const eur = (k) =>
  Math.abs(k) >= 1000
    ? `${(k / 1000).toLocaleString("fr", { maximumFractionDigits: 1 })} M€`
    : `${Math.round(k)} 000 €`;
export const commence = (E, { id, hote, moi, lui, hM, hL }) => {
  E.duo = {
    v60: 1,
    id,
    hote: hote ? 1 : 0,
    moi,
    lui,
    hM: hM || "Hôpital de " + moi,
    hL: hL || "Hôpital de " + lui,
    R: null,
    vig: 0,
    prud: 1,
    acc: 1,
    pt: 1,
    rc: 1,
    af: [],
    enC: null,
    coT: 0,
    fait: {},
    pac: {},
    pal: [],
    out: [],
    n: 0,
    lu: 0,
    pr: 0,
    rem: 0,
    J: [],
  };
  E.cartes ??= [];
  E.fait ??= {};
  E.pem = -1;
  return LO.commun(E);
};
/* à trois : J, les trois joueurs dans l'ordre de la carte ; moi, mon numéro */
export const commence3 = (E, { id, moi, J }) => {
  const hop = (k) => J[k].hop || "Hôpital de " + J[k].nom;
  grille(N3);
  const L = [0, 1, 2]
    .filter((k) => k != moi)
    .map((k) => ({
      id,
      k,
      hote: moi < k ? 1 : 0,
      lui: J[k].nom,
      hL: hop(k),
      R: null,
      acc: 1,
      fait: {},
      pac: {},
      out: [],
      n: 0,
      lu: 0,
      pr: 0,
      rem: 0,
    }));
  TR.fonde(
    E,
    moi,
    {
      id,
      v60: 1,
      moi: J[moi].nom,
      hM: hop(moi),
      vig: 0,
      prud: 1,
      pt: 1,
      rc: 1,
      af: [],
      enC: null,
      coT: 0,
      pal: [],
      J: [],
      regA: 1,
    },
    L,
  );
  E.cartes ??= [];
  E.fait ??= {};
  E.pem = -1;
  return LO.commun(E);
};
const D = (E) => E.duo || E.riv,
  note = (E, t) => {
    const L = D(E).J;
    L.unshift({ t: E.t, x: t });
    if (L.length > 40) L.pop();
  },
  dit = (E, t) => {
    t = accorde(E, t);
    if (!E.duo) t = SO.mots(t);
    D(E).der = { t: "Du nouveau", x: t };
    note(E, t);
    E.ev.push(["dit", t]);
  };
export const ditA = dit;
/* les noms choisis entrent dans la phrase : « l'Hôpital de… », « du Centre… » */
const art = (n) =>
  /^h[ôo]pital/i.test(n)
    ? "l'" + n
    : /^(clinique|maison|villa|fondation|polyclinique)\b/i.test(n)
      ? "la " + n
      : /^(centre|groupe|chu|ch|pavillon|palais|ch[âa]teau)\b/i.test(n)
        ? "le " + n
        : n;
export function accorde(E, t) {
  const TL = TR.liens(E);
  for (const n of [D(E).hM, ...TL.map((d) => d.hL)])
    if (art(n) != n)
      t = t
        .split(n)
        .map((s, i, T) =>
          i < T.length - 1 && !/[«'] ?\u00a0?$|l'$/.test(s) ? s + art(n).slice(0, art(n).length - n.length) : s,
        )
        .join(n);
  for (const n of [D(E).moi, ...TL.map((d) => d.lui)])
    if (/^[aeiouyéèêëàâîïôœ]/i.test(n))
      t = t
        .split(" de " + n)
        .join(" d'" + n)
        .split(" que " + n)
        .join(" qu'" + n);
  return t
    .replace(/ ([%€])/g, "\u00a0$1")
    .replace(/\bde le (?![a-zéè]+(?:er|ir|re)\b)/g, "du ")
    .replace(/\bà le /g, "au ")
    .replace(/(^|[.!?:»] )(l'|la |le )/g, (m, a, b) =>
      a.endsWith(": ") || a.endsWith("» ") ? m : a + b[0].toUpperCase() + b.slice(1),
    );
}
/* le même message à tous ses rivaux */
export const tous = (E, m) => TR.chacun(E, () => envoi(E, m));
/* un message garde son numéro jusqu'à ce que l'autre l'ait reçu : une coupure ne fait rien perdre */
export const envoi = (E, m) => {
  const d = D(E);
  d.out.push({ n: ++d.n, m });
};
export function recoit(E, n, m) {
  const d = D(E);
  if (n <= d.lu) return 0;
  d.lu = n;
  R[m.k]?.(E, m);
  /* la position dans un mini-jeu arrive neuf fois par seconde : rien à enregistrer ni à redessiner */ return m.k ==
    "mjp"
    ? 0
    : 1;
}
export const accuse = (E, n) => {
  const d = D(E);
  d.out = d.out.filter((o) => o.n > n);
};

/* ---------- ce que l'on sait de l'autre */
const effectif = (E) => E.bats.reduce((s, b) => s + b.s + b.m, 0),
  vides = (E) => E.bats.reduce((s, b) => s + (b.ok ? Math.max(0, M.cible(b, "S") - b.s) : 0), 0);
export const mesures = (E, A = E.an) => {
  const so = Math.max(1, A.sorties || 0),
    re = A.rec + A.dot;
  return {
    so: Math.round(A.sorties || 0),
    tr: A.transf,
    pa: A.partis,
    gr: A.graves,
    at: E.attU,
    soi: E.conf.soi,
    fa: E.fm || 30,
    ma: re > 50 ? M.resultat({ ...E, an: A }) / re : 0,
    tu: D(E)?.tut == M.annee(E) ? 1 : 0,
    pe: D(E)?.pen || 0,
    bo: D(E)?.bo || 0,
  };
};
export function resume(E) {
  const d = D(E),
    X = mesures(E);
  return {
    t: E.t,
    X,
    usa: E.conf.usa,
    med: E.conf.med,
    tut: E.conf.tut,
    soi: E.conf.soi,
    fa: E.fm || 30,
    lits: E.bats.reduce((s, b) => s + (SERV[b.k].g == "soin" ? M.places(E, b) : 0), 0),
    nb: E.bats.filter((b) => b.k != "arb" && b.ok).length,
    eff: effectif(E),
    vac: vides(E),
    file: E.bats.filter((b) => b.k == "urg").reduce((s, b) => s + b.file.length, 0),
    ch: E.bats.filter((b) => !b.ok || b.ch).map((b) => b.k),
    acc: d.acc,
    q: MA.etat(E),
    vo: VO.resume(E),
    tj: TJ.resume(E),
    mq: MA.vu(E),
    k: PG.etat(E, MA.tenus(E).length),
    sc: PG.envoiS(E),
    rg: E.rang || 0,
    lo: LO.miens(E),
    vi: VI.vi(E),
    ...(E.tri ? { hM: d.hM, gm: TR.liens(E).find((l) => l.gaM)?.gaM || 0, tt: moyenne(E), lt: LO.partout(E) } : {}),
    /* ce que seul un espion voit */ z: { ar: Math.round(E.argent), vig: d.vig, cp: pourLui(E) ? d.enC.c : 0 },
  };
}
/* le coup en préparation vise-t-il le rival regardé ? */
export const pourLui = (E) => {
  const c = D(E).enC;
  return !!c && (!E.tri || c.l === E.tri.f);
};
/* à trois, les points de l'année sont la moyenne des deux face-à-face */
export const moyenne = (E) => {
  const T = TR.liens(E).filter((d) => d.sc);
  let s = 0;
  TR.chacun(E, () => {
    s += PG.totaux(E)[0];
  });
  return Math.round(s / (E.tri ? 2 : 1));
};
/* les points de chacun, en une phrase */
export const pointsDe = (E) => {
  if (!E.tri) {
    const [u, v] = PG.totaux(E);
    return `${u} points pour vous, ${v} pour ${D(E).lui}`;
  }
  return `${moyenne(E)} points pour vous, ${E.tri.L.map((d) => `${d.R?.tt || 0} pour ${d.lui}`).join(", ")}`;
};
export const espionne = (E) => (D(E).esp || 0) > E.t;

/* ---------- le score de l'année, sur cent. Un hôpital seulement riche ne gagne pas */
export function score(a, b) {
  const q = (X) =>
      12 * (1 - lim(X.at / 0.25)) +
      9 * (1 - lim(X.tr / Math.max(1, X.so + X.tr) / 0.2)) +
      9 * (1 - lim((X.pa + 2 * X.gr) / Math.max(1, X.so) / 0.12)),
    L = [
      ["Patients soignés", 30, 30 * lim(0.5 + (0.6 * (a.so - b.so)) / Math.max(1, a.so + b.so))],
      ["Qualité des soins", 30, q(a)],
      ["Équipes", 20, 10 * lim(a.soi / 85) + 10 * (1 - lim((a.fa - 20) / 70))],
      ["Comptes", 20, 20 * lim((a.ma + 0.05) / 0.1)],
    ],
    p = -(a.tu ? 15 : 0) - Math.min(12, a.pe || 0) + lim(a.bo || 0, -15, 28);
  return { L, p, v: Math.round(lim(L.reduce((s, z) => s + z[2], 0) + p, 0, 100)) };
}
/* l'ancien classement ne sert plus qu'à finir l'année d'une partie commencée avant la version 11 */
export const scores = (E) => {
  const d = D(E);
  if (!d.R) return null;
  if (PG.actif(E)) {
    const [u, v] = PG.totaux(E);
    return [{ v: u }, { v }];
  }
  const a = mesures(E),
    b = d.R.X;
  return [score(a, b), score(b, a)];
};

/* ---------- le territoire : les habitants et les soignants choisissent entre les deux maisons */
const envie = (usa, at) => (0.25 + usa / 100) * (1 - 0.35 * lim(at / 0.2)),
  maison = (soi, fa) => (0.3 + soi / 100) * (1 - fa / 220);
export function modifs(E) {
  const d = E.duo;
  if (!d) return E.riv?.R ? [...RV.modifs(E), ...MA.modifs(E), ...PG.modifs(E)] : [];
  const L = [
    { cle: "vague", v: d.pt * bassin(E) },
    { cle: "prog", v: d.pt * bassin(E) },
    { cle: "rec", v: d.rc },
  ];
  for (const l of TR.liens(E)) for (const k in l.pac) for (const [c, v] of PACTES[k].m) L.push({ cle: c, v });
  if (d.vig == 2) L.push({ cle: "fat", v: 2 });
  L.push(...RV.modifs(E), ...MA.modifs(E), ...LO.modifs(E), ...PG.modifs(E));
  return L;
}
/* deux grands hôpitaux sur une même côte : dès la deuxième année, la clinique privée du littoral ferme ses urgences et ses patients se répartissent entre les deux.
   Puis les communes voisines grandissent, de 8 % par an, jusqu'à la septième année : deux joueurs bâtissent plus qu'un seul */
const BASSIN = 0.2;
export const bassin = (E) => 1 + BASSIN * lim((E.t - AN) / 60) + (E.crV ?? 0.08) * lim((E.t - 1.3 * AN) / AN, 0, 5);
export const partDe = (E) => Math.round((E.tri ? 100 / 3 : 50) * D(E).pt);

/* ---------- les coups. b : bas, donc secret. d : la chance d'être découvert. j : le temps de préparation */
export const VIG = [
  ["Personne ne surveille", 0],
  ["Un gardien curieux", 60],
  ["Une cellule de veille", 150],
];
export const PRUD = [
  ["Vite fait", 1, 0.5, 1.35],
  ["Normalement", 1, 1, 1],
  ["Avec des gants", 1.5, 1.7, 0.6],
];
export const COUPS = {
  debauche: {
    t: "Débaucher une équipe",
    c: 140,
    j: 5,
    x: "Trois soignants de chez lui reçoivent une offre. S'il ne les retient pas, ils viennent chez vous.",
  },
  affiches: {
    t: "Couvrir la ville d'affiches",
    c: 110,
    j: 4,
    x: "Votre hôpital en grand sur les bus. Plus d'habitants viennent chez vous pendant quatre mois, moins chez lui.",
  },
  recours: {
    t: "Attaquer son permis de construire",
    c: 60,
    j: 7,
    x: "Le tribunal examine son chantier. Quatre semaines de retard, s'il ne se défend pas.",
    si: (E) => D(E).R?.ch.length > 0,
    no: "Il n'a pas de chantier en ce moment.",
  },
  cafe: {
    b: 1,
    t: "Saboter la machine à café",
    c: 15,
    j: 5,
    d: 0.18,
    x: "Ses équipes se fatiguent pendant deux semaines. Le moral tient au café.",
    tr: "La machine à café du personnel ne sert plus que du potage. Personne ne sait depuis quand.",
    f: (E) => V.effet(E, "fat", 7, 14),
    vu: "une photo du technicien, avec un badge de chez {L}",
  },
  rumeur: {
    b: 1,
    t: "Lancer une rumeur",
    c: 40,
    j: 7,
    d: 0.28,
    x: "Confiance des habitants −7 pendant trois mois.",
    tr: "Un article affirme que votre cuisine sert de la mouette le vendredi.",
    f: (E) => V.effet(E, "usa", -7, 90),
    vu: "le courriel envoyé au journal, signé par erreur par {L}",
  },
  lettre: {
    b: 1,
    t: "Écrire une lettre anonyme à l'ARS",
    c: 10,
    j: 6,
    d: 0.22,
    x: "Une inspection arrive chez lui. S'il soigne vite et bien, elle le félicite.",
    tr: (E) =>
      E.attU < 0.06
        ? "Une lettre anonyme a déclenché une inspection de l'ARS. L'inspectrice repart avec des compliments pour vous."
        : "Une lettre anonyme a déclenché une inspection de l'ARS. L'inspectrice a compté les personnes qui attendent.",
    f: (E) => V.conf(E, "tut", E.attU < 0.06 ? 3 : -6),
    vu: "l'en-tête de l'hôpital d'en face, au dos de la lettre",
  },
  linge: {
    b: 1,
    t: "Détourner son camion de linge",
    c: 30,
    j: 6,
    d: 0.3,
    x: "Confiance des soignants −6 pendant six semaines.",
    tr: "Le camion de linge n'est jamais arrivé. On l'a retrouvé devant un hôtel quatre étoiles. Vos draps y avaient déjà servi.",
    f: (E) => V.effet(E, "soi", -6, 45),
    vu: "le bon de livraison, avec l'adresse de l'hôpital d'en face",
  },
  candidat: {
    b: 1,
    t: "Envoyer un faux candidat",
    c: 35,
    j: 9,
    d: 0.25,
    x: "Un tiers de candidats en moins chez lui pendant deux mois.",
    tr: "Votre nouveau recruteur a refusé tout le monde pendant trois semaines. Son diplôme venait d'une boîte de céréales.",
    f: (E) => V.effet(E, "rec", 0.65, 60),
    vu: "le vrai contrat du recruteur, signé par {L}",
  },
  espion: {
    b: 1,
    t: "Placer un espion à la cafétéria",
    c: 50,
    j: 4,
    d: 0.2,
    x: "Pendant quatre mois, vous voyez sa caisse, sa surveillance et le coup qu'il prépare.",
    tr: "Un habitué de la cafétéria prend beaucoup de notes. Il ne finit jamais son dessert.",
    f: () => {},
    vu: "un carnet de notes. Sur la première page : « Pour {L} »",
  },
  fanfare: {
    b: 1,
    t: "Offrir une fanfare à 6 h du matin",
    c: 20,
    j: 3,
    d: 0.45,
    x: "Fatigue +6 pendant dix jours chez lui. Difficile à cacher.",
    tr: "Une fanfare de vingt musiciens joue sous vos fenêtres à 6 h. Quelqu'un a payé pour dix jours.",
    f: (E) => {
      V.effet(E, "fat", 6, 10);
      V.conf(E, "soi", -1);
    },
    vu: "la facture de la fanfare, au nom de {L}",
  },
  parking: {
    b: 1,
    t: "Louer toutes ses places de parking",
    c: 45,
    j: 8,
    d: 0.2,
    x: "Confiance des habitants −4 et un dixième de candidats en moins, pendant deux mois.",
    tr: "Toutes vos places de parking sont occupées par des caravanes. Elles ont payé d'avance.",
    f: (E) => {
      V.effet(E, "usa", -4, 60);
      V.effet(E, "rec", 0.9, 60);
    },
    vu: "le contrat des caravanes, signé par {L}",
  },
  latin: {
    b: 1,
    t: "Traduire son logiciel en latin",
    c: 60,
    j: 10,
    d: 0.3,
    x: "Ses séjours sont mal enregistrés : recettes de soins −5 % pendant six semaines.",
    tr: "Le logiciel des séjours s'affiche en latin. Une infirmière à la retraite traduit bénévolement.",
    f: (E) => V.effet(E, "val", 0.95, 42),
    vu: "le journal du serveur, qui mène au bureau de {L}",
  },
};
/* les coups qui passent par un syndicat : il peut aussi se retourner contre vous */
const tete = (E) => {
    const y = P.pol(E).sy;
    return SYND[Object.keys(y).sort((a, b) => y[b] - y[a])[0]].t;
  },
  tend = (E, v) => {
    const p = P.pol(E);
    p.ten = lim(p.ten + v, 0, 100);
  };
Object.assign(COUPS, {
  tract: {
    b: 1,
    syn: 1,
    t: "Souffler une colère à son syndicat",
    c: 45,
    j: 7,
    d: 0.24,
    x: "Tension sociale +16 chez lui. À 62, c'est le préavis de grève. Une fois sur cinq, le syndicat s'intéresse aussi à vous.",
    tr: (E) =>
      `Un tract ${tete(E)} compare votre fauteuil aux chaises de la salle de repos. Il est très bien renseigné.`,
    f: (E) => tend(E, 16),
    vu: "le brouillon du tract, corrigé de la main de {L}",
  },
  prime: {
    b: 1,
    syn: 1,
    t: "Annoncer une fausse prime chez lui",
    c: 30,
    j: 6,
    d: 0.3,
    x: "Tension sociale +8, et confiance des soignants −5 pendant deux mois. Une fois sur cinq, vos équipes la réclament aussi.",
    tr: "Une affiche promet 400 € à toutes vos équipes. Elles demandent la date du versement. Vous aussi.",
    f: (E) => {
      tend(E, 8);
      V.effet(E, "soi", -5, 60);
    },
    vu: "l'affiche de la prime, sortie de l'imprimante de {L}",
  },
  reglement: {
    b: 1,
    syn: 1,
    t: "Offrir à NORD son règlement intérieur",
    c: 20,
    j: 4,
    d: 0.16,
    x: "NORD est le syndicat qui refuse tout. Il lira chaque article à voix haute : deux demi-journées perdues pour l'autre, et de la fatigue. Une fois sur cinq, la lecture continue chez vous.",
    tr: "NORD a reçu votre règlement intérieur, relié en cuir. Il vous le lit, article par article. Deux demi-journées en moins.",
    f: (E) => {
      const p = P.pol(E);
      p.ag = Math.max(0, p.ag - 2);
      V.effet(E, "fat", 3, 14);
    },
    vu: "la dédicace du règlement, signée {L}",
  },
});
const REVIENT = {
  tract: "Le syndicat a trouvé votre tract excellent. Il le distribue aussi chez vous. Tension sociale +12.",
  prime: "Vos équipes ont vu l'affiche d'en face. Elles veulent la même prime. Tension sociale +12.",
  reglement: "NORD a fini le règlement d'en face, et demande le vôtre. Tension sociale +12.",
};
const gauche = (E) => {
  const a = D(E).pal.at(-1);
  return a && a.moi < a.lui && a.an == M.annee(E) - 1;
};
export const prix = (E, k) => {
  const d = D(E),
    C = COUPS[k];
  return Math.round(
    C.c *
      (C.b ? PRUD[d.prud][1] : 1) *
      Math.min(gauche(E) ? 0.7 : 1, 1 - 0.4 * RV.aide(E)) *
      (d.rem > E.t ? 0.5 : 1) *
      (enFront(E) ? 0.67 : 1),
  );
};
export const empeche = (E, k) => {
  const d = D(E),
    C = COUPS[k];
  if (d.enC) return "Un coup est déjà en préparation.";
  if (d.coT > E.t) return `Prochain coup dans ${nb(Math.ceil(d.coT - E.t), "jour")}.`;
  if ((d.fait[k] || -999) > E.t - 150)
    return `Encore ${nb(Math.ceil(d.fait[k] + 150 - E.t), "jour")} avant de recommencer celui-ci.`;
  if (C.si && !C.si(E)) return C.no;
  if (!M.peutPayer(E, prix(E, k))) return "La caisse ne le permet pas.";
  return "";
};
export const chance = (E, k) => {
  const d = D(E),
    C = COUPS[k];
  return C.b ? lim(C.d * PRUD[d.prud][3] * (1 + 0.12 * Math.min(4, d.vus || 0)) * (d.rem > E.t ? 0.4 : 1), 0, 0.95) : 0;
};
export function lance(E, k) {
  if (empeche(E, k)) return null;
  const d = D(E),
    C = COUPS[k],
    z = CO.plan(E),
    fp = C.b && z.fp && CO.pistes(E, k).includes(z.fp) ? z.fp : "",
    c = prix(E, k) + (fp ? CO.FAUSSE : 0);
  if (!M.peutPayer(E, c)) return null;
  M.verse(E, -c, `Coup préparé : ${C.t.replace(/^./, (c) => c.toLowerCase())}`);
  d.enC = {
    c: k,
    f: E.t + Math.max(1, C.j * (C.b ? PRUD[d.prud][2] : 1)),
    ch: chance(E, k),
    r: CO.reussite(E, k),
    rt: z.rt,
    hs: z.hs || "",
    fp,
    l: E.tri?.f,
  };
  d.fait[k] = E.t;
  note(E, `Vous préparez : ${C.t.replace(/^./, (c) => c.toLowerCase())}.`);
  return C.b
    ? `C'est lancé. L'agent partira ${CO.CHEMIN[z.rt].t.toLowerCase()}. Vous pourrez le cacher en route.`
    : "C'est lancé. Celui-ci portera votre nom.";
}
const PIOCHE = (E, s) => V.de1(E, TR.graine(E) + s + jour(E));

/* ---------- les affaires : ce que la victime voit, cherche et prouve */
const affaire = (E, c, vrai, ch, x) => {
  const d = D(E),
    a = {
      id: (E.tri ? (d.afN = (d.afN || 0) + 1) : ++d.n) + "a",
      c,
      ca: vrai ? CO.luiJ(E) : "panne",
      fp: "",
      x,
      t: E.t,
      ind: [],
      q: 0,
    };
  d.af.unshift(a);
  if (d.af.length > 8) d.af.pop();
  return a;
};
export const enquete = CO.enquete;
export const accuseSans = (E, id) => CO.conclut(E, id, "l");
export const PEINES = {
  plainte: {
    t: "Porter plainte",
    e: "Il paie 250 000 €, dont 150 000 € pour vous. La police pose des scellés chez lui : seize cases où rien ne se construit pendant dix semaines.",
  },
  presse: { t: "Tout raconter au journal", e: "Les habitants perdent confiance en lui pendant six mois." },
  chantage: {
    t: "Garder la preuve, et négocier",
    e: "300 000 € contre votre silence. S'il refuse, le journal saura tout.",
  },
};
export function punit(E, id, p) {
  const d = D(E),
    a = d.af.find((z) => z.id == id);
  if (!a || !a.pr || a.fin) return null;
  const l = CO.auteur(E, a);
  if (E.tri && l != E.tri.f) return TR.avec(E, l, () => punit(E, id, p));
  a.fin = { plainte: "Plainte déposée.", presse: "Affaire publiée.", chantage: "Votre silence est à vendre." }[p];
  envoi(E, { k: "peine", p, c: a.c });
  if (p == "plainte") {
    M.verse(E, 150, "Dommages et intérêts");
    return "Le tribunal a tranché vite, pour une fois. Vous recevez 150 000 €.";
  }
  if (p == "presse") {
    V.conf(E, "usa", 3);
    return "L'affaire fait la une. On vous plaint au marché.";
  }
  return `${d.lui} a dix jours pour répondre.`;
}

/* ---------- les alliances : bonnes pour les deux, tentantes à trahir */
export const PACTES = {
  achats: {
    t: "Acheter ensemble",
    x: "Médicaments et matériel, 6 % de moins pour chacun.",
    m: [["cv", 0.94]],
    tr: "Revendre les prix négociés",
    tx: "250 000 € pour vous tout de suite. Ses achats coûtent 7 % de plus pendant quatre mois.",
    moi: (E) => M.verse(E, 250, "Prix négociés, revendus"),
    lui: (E) => V.effet(E, "cv", 1.07, 120),
  },
  pool: {
    t: "Partager une équipe de remplaçants",
    x: "Fatigue −4 et 8 % de candidats en plus pour chacun.",
    m: [
      ["fat", -4],
      ["rec", 1.08],
    ],
    tr: "Garder tous les remplaçants",
    tx: "Fatigue −8 chez vous pendant deux mois, +7 chez lui.",
    moi: (E) => V.effet(E, "fat", -8, 60),
    lui: (E) => V.effet(E, "fat", 7, 60),
  },
  /* à trois seulement, et contre le premier seulement : on ne se ligue jamais contre le dernier. Il est prévenu, et l'alliance finit avec l'année */
  front: {
    tri: 1,
    t: "Un front commun contre le premier",
    x: "Jusqu'au 31 décembre, vos coups et les siens contre l'hôpital en tête coûtent un tiers de moins. Le premier est prévenu dès la signature.",
    m: [],
    tr: "Passer du côté du premier",
    tx: "200 000 € pour vous tout de suite. Ses médecins perdent 4 de confiance pendant quatre mois, et le premier apprend tout.",
    moi: (E) => M.verse(E, 200, "Un service rendu au premier"),
    lui: (E) => V.effet(E, "med", -4, 120),
  },
  vitrine: {
    t: "Une campagne santé commune",
    x: "Confiance des habitants +4 pour chacun.",
    m: [["usa", 4]],
    tr: "Signer seul la campagne",
    tx: "Confiance des habitants +7 pour vous et −6 pour lui, pendant quatre mois.",
    moi: (E) => V.effet(E, "usa", 7, 120),
    lui: (E) => V.effet(E, "usa", -6, 120),
  },
};
/* le joueur en tête, d'après les derniers résumés reçus */
const tt = (E, k) => (k == E.tri.moi ? moyenne(E) : E.tri.L[TR.lienDe(E, k)].R?.tt || 0),
  tiers = (E) => 3 - E.tri.moi - E.duo.k;
export const peutFront = (E) =>
  !E.tri
    ? ""
    : E.t % AN > 300 || E.t < 60
      ? "Le front commun se propose après deux mois de jeu, et avant novembre."
      : tt(E, tiers(E)) <= Math.max(tt(E, E.tri.moi), tt(E, E.duo.k))
        ? `${TR.nomDe(E, tiers(E))} n'est pas en tête.`
        : "";
const enFront = (E) => !!E.tri && E.tri.L.some((l, i) => i != E.tri.f && l.pac?.front);
const previent = (E, x) => {
  const d = D(E),
    i = E.tri.f;
  TR.avec(E, 1 - i, () => envoi(E, { k: "front", x, l: d.lui }));
};
export const propose = (E, k) => {
  const d = D(E);
  if (k == "front" && peutFront(E)) return null;
  if (d.pac[k] || (d.dem?.[k] || -99) > E.t - 30) return null;
  (d.dem ??= {})[k] = E.t;
  envoi(E, { k: "pacte", p: k });
  return `La proposition est chez ${d.lui}.`;
};
export function trahit(E, k) {
  const d = D(E),
    p = PACTES[k];
  if (!d.pac[k]) return null;
  delete d.pac[k];
  p.moi(E);
  if (k == "front" && E.tri) previent(E, "trahi");
  V.conf(E, "med", -4);
  d.pen = (d.pen || 0) + 2;
  envoi(E, { k: "trahi", p: k });
  note(E, `Vous avez rompu : ${p.t.replace(/^./, (c) => c.toLowerCase())}.`);
  return `C'est fait. Vos médecins, eux, avaient cru à cette alliance. ${d.lui} a maintenant une bonne raison de vous en vouloir.`;
}
export const quitte = (E, k) => {
  const d = D(E);
  if (!d.pac[k]) return null;
  delete d.pac[k];
  envoi(E, { k: "finp", p: k });
  return "L'alliance prend fin, poliment.";
};

/* ---------- les appels à projets de l'ARS : un seul gagnant */
const APPELS = [
  ["un scanner de nouvelle génération", 900, "tut"],
  ["une équipe de soins à domicile", 800, "usa"],
  ["un centre de formation par simulation", 850, "soi"],
  ["une unité pour les accidents vasculaires", 950, "med"],
  ["un plan pour les vieux bâtiments", 900, "tut"],
  ["une antenne d'urgence héliportée", 1000, "med"],
];
/* seul, les sommes sont plus petites : la caisse doit monter lentement */
export const appel = (E) => {
  const L = E.duo ? APPELS : APPELS.filter((z) => requis(z[0]).every((k) => existe(E, k))),
    p = L[Math.floor(V.de1(E, "ap" + (D(E).ap || 0)) * L.length)];
  return E.duo ? p : [p[0], Math.round(p[1] * 0.04) * 10, p[2]];
};
const qualite = (E) => score(mesures(E), D(E).R?.X || mesures(E)).L[1][2];
const depose = (E, ef) => {
  const d = D(E),
    v = ef < 0 ? -1 : Math.round(E.conf.tut * 0.4 + qualite(E) + ef + PIOCHE(E, "ap") * 14);
  d.off = { n: d.ap, v };
  tous(E, { k: "offre", n: d.ap, v });
  return v;
};
function juge3(E) {
  const d = D(E),
    v = (x) => (x?.n == d.ap ? x.v : -1),
    p = appel(E);
  d.apT = 0;
  const L = TR.rangs(E, (k) => (k == E.tri.moi ? v(d.off) : v(E.tri.L[TR.lienDe(E, k)].offL)), V.de1(E, "apE" + d.ap)),
    g = L[0];
  if (g.v < 0) return dit(E, `Personne n'a présenté de dossier pour ${p[0]}. L'ARS garde son argent.`);
  const pts = L.filter((z) => z.v >= 0)
    .map((z) => `${z.l < 0 ? "vous" : TR.nomDe(E, z.k)}, ${z.v} points`)
    .join(" ; ");
  if (g.l < 0) {
    M.verse(E, p[1], "Appel à projets de l'ARS");
    V.conf(E, p[2], 3);
    d.gag = (d.gag || 0) + 1;
  }
  dit(E, `L'ARS choisit ${TR.hopDe(E, g.k)} pour ${p[0]}${g.l < 0 ? ` : ${eur(p[1])}` : ""}. Les dossiers : ${pts}.`);
}
function juge(E) {
  if (E.tri) return juge3(E);
  const d = D(E),
    a = d.off?.n == d.ap ? d.off.v : -1,
    b = d.offL?.n == d.ap ? d.offL.v : -1,
    p = appel(E);
  d.apT = 0;
  if (a < 0 && b < 0) return dit(E, `Personne n'a présenté de dossier pour ${p[0]}. L'ARS garde son argent.`);
  if (a > b || (a == b && V.de1(E, "apE" + d.ap) < 0.5 == !!d.hote)) {
    M.verse(E, p[1], "Appel à projets de l'ARS");
    V.conf(E, p[2], 3);
    d.gag = (d.gag || 0) + 1;
    dit(
      E,
      `L'ARS choisit ${d.hM} pour ${p[0]} : ${eur(p[1])}.${b >= 0 ? ` ${a} points, contre ${b} pour ${d.hL}.` : ` ${d.hL} n'avait pas de dossier.`}`,
    );
  } else dit(E, `L'ARS choisit ${d.hL} pour ${p[0]}.${a >= 0 ? ` ${b} points, contre ${a} pour vous.` : ""}`);
}

/* ---------- la crise commune : s'aider, ou se laisser seul */
const CRISES = [
  ["Un car de vacanciers s'est renversé sur la route des plages", ["fracture", "radio", "bobo", "fracture"]],
  ["Un incendie a pris dans la salle des fêtes pendant le bal", ["infection", "bobo", "radio", "infection"]],
  ["Le ferry a heurté le quai à pleine vitesse", ["fracture", "bobo", "radio", "chute"]],
  ["Une tribune du stade s'est effondrée", ["radio", "fracture", "bobo", "fracture"]],
];
const crise = (E) => CRISES[Math.floor(V.de1(E, "cr" + M.annee(E)) * CRISES.length)];
const choix = (E, c) => {
  const d = D(E);
  d.cr.moi = c;
  envoi(E, { k: "crise", an: d.cr.an, c });
  if (c == "aide") TB.tenue(E, "aide");
  else TB.viole(E, "aide");
};
function denoue(E) {
  const d = D(E),
    c = d.cr,
    a = c.moi == "aide",
    b = c.lui == "aide",
    n = Math.max(4, (a && b ? 8 : a ? 8 : b ? 11 : 15) - (c.pma ? 4 : 0)),
    K = crise(E)[1];
  c.fini = 1;
  for (let i = 0; i < n; i++) M.arrive(E, K[i % 4]);
  if (a && b) {
    V.conf(E, "usa", 5);
    V.conf(E, "tut", 4);
    dit(
      E,
      `Vous vous êtes aidés. Les victimes sont réparties, ${n} arrivent chez vous. La ville applaudit ${d.hM} et ${d.hL}.`,
    );
  } else if (a) {
    V.conf(E, "usa", 8);
    V.conf(E, "tut", 3);
    dit(
      E,
      `Vous avez envoyé du renfort. ${d.lui}, non. La presse ne parle que de ${d.hM}. ${n} victimes arrivent chez vous.`,
    );
  } else if (b) {
    V.conf(E, "usa", -4);
    V.conf(E, "tut", -3);
    dit(E, `${d.lui} a envoyé du renfort. Vous, non. Cela s'est vu. ${n} victimes arrivent chez vous.`);
  } else {
    V.conf(E, "usa", -5);
    V.conf(E, "tut", -4);
    dit(
      E,
      `Chacun est resté chez soi. ${n} victimes arrivent chez vous, dans le désordre. Le préfet a pris des notes.`,
    );
  }
}

/* ---------- les messages reçus */
const R = {
  coup(E, m) {
    const d = D(E),
      C = COUPS[m.c];
    if (m.c == "debauche" || m.c == "affiches" || m.c == "recours") {
      d.ctx = m.c;
      return V.pose(E, "duo_" + m.c);
    }
    if (!m.ar && C.b && RU.piege(E)) {
      const a = affaire(E, m.c, 1, 1, `Piégé par le faux dossier : ${C.t.replace(/^./, (c) => c.toLowerCase())}`);
      a.pr = 1;
      E.ev.push(["duo", "coup"]);
      dit(
        E,
        `Le faux dossier a servi. L'agent de ${d.lui} l'a emporté, avec le traceur caché dedans. Il venait pour ceci : ${C.t.replace(/^./, (c) => c.toLowerCase())}. Rien n'est arrivé, et vous avez la preuve.`,
      );
      envoi(E, { k: "issue", c: m.c, res: "pris", i: 0 });
      return envoi(E, { k: "pris", c: m.c });
    }
    CO.arrive(E, m);
  },
  pris(E, m) {
    const d = D(E);
    d.pris = E.t;
    TB.viole(E, "paix");
    d.sec = Math.max(0, (d.sec || 0) - 1);
    d.vus = (d.vus || 0) + 1;
    d.pen = (d.pen || 0) + 2;
    dit(
      E,
      `Vous êtes pris : ${COUPS[m.c].t.replace(/^./, (c) => c.toLowerCase())}. ${d.lui} a la preuve et choisit la suite.`,
    );
  },
  faux(E, m) {
    V.conf(E, "usa", 3);
    PG.gagne(E, 2);
    dit(E, `${D(E).lui} vous accuse sans preuve à la radio. La ville vous plaint.`);
  },
  peine(E, m) {
    const d = D(E);
    TB.viole(E, "paix");
    d.vus = (d.vus || 0) + 1;
    if (m.p == "plainte") {
      M.verse(E, -250, "Condamnation après une plainte");
      V.conf(E, "tut", -8);
      d.pen = (d.pen || 0) + 4;
      CO.scelle(E);
      E.ev.push(["saynete", { c: "plainte", res: "scelle", moi: 0, i: 0 }]);
      dit(
        E,
        `Condamné pour « ${COUPS[m.c].t.replace(/^./, (c) => c.toLowerCase())} » : 250 000 €. Des scellés entourent une partie de votre terrain pendant dix semaines : rien ne s'y construit.`,
      );
    } else if (m.p == "presse") une(E, m.c);
    else if (m.p == "soupcon") {
      V.conf(E, "usa", -5);
      d.pen = (d.pen || 0) + 2;
      dit(E, `${d.lui} vous accuse à la radio. Votre démenti était trop long pour être cru.`);
    } else {
      d.chC = m.c;
      V.pose(E, "duo_chantage");
    }
  },
  retour(E, m) {
    const d = D(E);
    if (m.c == "debauche") {
      if (m.r == "part") {
        E.volantS = (E.volantS || 0) + 3;
        dit(E, `Trois soignants quittent ${d.hL} pour ${d.hM}.`);
      } else dit(E, `${d.lui} a retenu son équipe. L'offre n'aura servi qu'à lui donner des idées.`);
    }
    if (m.c == "affiches" && m.r == "chiffres") {
      V.effet(E, "usa", -4, 120);
      dit(E, `${d.lui} publie ses délais d'attente à côté de vos affiches. Les siens sont meilleurs.`);
    }
    if (m.c == "recours")
      dit(
        E,
        m.r == "defend"
          ? `${d.lui} a pris un avocat. Son chantier perd une semaine.`
          : `Le chantier de ${d.lui} perd quatre semaines.`,
      );
    if (m.c == "chantage") {
      if (m.r == "paie") {
        M.verse(E, 300, `${d.lui} paie votre silence`);
        dit(E, `${d.lui} paie votre silence : 300 000 €.`);
      } else {
        V.conf(E, "usa", 2);
        dit(E, `${d.lui} refuse de payer. Le journal reçoit la preuve.`);
      }
    }
  },
  front(E, m) {
    if (!E.tri) return;
    const a = D(E).lui;
    dit(
      E,
      m.x == "trahi"
        ? `${a} a quitté le front commun et vous raconte tout.`
        : `${a} et ${m.l} font front commun contre vous jusqu'au 31 décembre. Vous êtes en tête : c'est presque un hommage.`,
    );
  },
  pacte(E, m) {
    const d = D(E);
    if (!PACTES[m.p]) return;
    d.pq = m.p;
    V.pose(E, "duo_pacte");
  },
  oui(E, m) {
    const d = D(E);
    d.pac[m.p] = 1;
    dit(E, `${d.lui} accepte : ${PACTES[m.p].t.replace(/^./, (c) => c.toLowerCase())}.`);
  },
  non(E, m) {
    dit(E, `${D(E).lui} refuse l'alliance : ${PACTES[m.p].t.replace(/^./, (c) => c.toLowerCase())}.`);
  },
  finp(E, m) {
    delete D(E).pac[m.p];
    dit(E, `${D(E).lui} met fin à une alliance : ${PACTES[m.p].t.replace(/^./, (c) => c.toLowerCase())}.`);
  },
  trahi(E, m) {
    const d = D(E);
    if (!d.pac[m.p]) return;
    delete d.pac[m.p];
    PACTES[m.p].lui(E);
    d.rem = E.t + 90;
    dit(
      E,
      `${d.lui} vous a trahi : ${PACTES[m.p].tr.toLowerCase()}. Pendant trois mois, vos coups coûtent moitié moins et se cachent mieux.`,
    );
  },
  tr(E, m) {
    const d = D(E);
    if (!d.acc) return;
    for (let i = 0; i < m.n; i++) M.arrive(E, ["infection", "chute", "fracture"][(jour(E) + i) % 3]);
    d.recu = (d.recu || 0) + m.n;
  },
  offre(E, m) {
    D(E).offL = { n: m.n, v: m.v };
  },
  crise(E, m) {
    const d = D(E);
    (d.crL ??= {})[m.an] = m.c;
  },
  an(E, m) {
    const d = D(E);
    (d.anL ??= {})[m.an] = m.X;
    classe(E);
  },
  mot(E, m) {
    dit(E, `${D(E).lui} : « ${MOTS[m.i]} »`);
    E.ev.push(["duo", "mot"]);
  },
  tot(E, m) {
    const t = E.tri,
      d = D(E);
    if (!t || !Array.isArray(m.v)) return;
    (d.totL ??= {})[m.an] = m.v.map(Number);
    classe3(E, +m.an);
  },
  tut(E) {
    PG.sanction(E, "l");
    dit(
      E,
      `${D(E).hL} passe sous administration provisoire. L'ARS remplit sa caisse. ${D(E).lui} perd soixante points sur l'épreuve des comptes.`,
    );
  },
};
function une(E, c) {
  const d = D(E);
  V.effet(E, "usa", -9, 180);
  d.pen = (d.pen || 0) + 3;
  dit(E, `« ${COUPS[c]?.t || "Vieilles photos"} » : ${d.hM} fait la une, avec votre photo.`);
}
export const MOTS = [
  "Bien dormi ? Votre salle d'attente, non.",
  "Si vous cherchez vos patients, ils sont ici.",
  "On se voit au tribunal.",
  "Trêve ? J'apporte le café.",
  "Joli coup. Je note.",
  "Besoin d'un directeur ? J'en connais un bon.",
];
export const parle = (E, i) => {
  const d = D(E);
  if ((d.motT || -9) > E.t - 2) return 0;
  d.motT = E.t;
  envoi(E, { k: "mot", i });
  return 1;
};

/* ---------- le classement de chaque année */
function classe(E) {
  const d = D(E);
  for (const an in d.anM || {})
    if (d.anL?.[an] && !d.pal.some((p) => p.an == an) && !d.res?.[an]) {
      const nv = an >= (d.regA ?? 1),
        A = d.anM[an],
        B = d.anL[an];
      if (nv) {
        const x = d.hote ? A.sc : { a: B.sc.b, b: B.sc.a, m: B.sc.l, l: B.sc.m };
        if (E.tri) {
          (d.res ??= {})[an] = x.m;
          delete d.anM[an];
          delete d.anL[an];
          classe3(E, +an);
          continue;
        }
        const L = (c) => PG.NOMS().map((t, i) => [t, 0, c[i] || 0]);
        d.pal.push({ an: +an, nv: 1, moi: x.a, lui: x.b, a: { L: L(x.m), p: 0 }, b: { L: L(x.l), p: 0 } });
      } else {
        const a = score(A, B),
          b = score(B, A);
        d.pal.push({ an: +an, moi: a.v, lui: b.v, a, b });
      }
      const y = d.pal.at(-1);
      if (y.moi < y.lui && !nv) {
        M.verse(E, 300, "Aide de l'ARS à l'hôpital en retard");
        note(
          E,
          "L'ARS verse 300 000 € à l'hôpital en retard, pour l'équilibre du territoire. Vos coups coûtent 30 % de moins cette année.",
        );
      }
      RV.nouvelAn(E, y);
      if (PG.actif(E, +an + 1)) PG.nouvelAn(E, y);
      E.ev.push(["duo", "an", +an]);
      delete d.anM[an];
      delete d.anL[an];
    }
}
export const titres = (E) =>
  D(E).pal.reduce((s, p) => [s[0] + (p.moi > p.lui), s[1] + (E.tri ? p.r[0].k == E.duo.k : p.lui > p.moi)], [0, 0]);
/* à trois : chacun fait la moyenne de ses deux face-à-face, l'annonce, et les trois ordinateurs tirent le même classement des trois totaux */
const som = (L) => L.reduce((s, v) => s + v, 0);
function classe3(E, an) {
  const t = E.tri,
    c = t.c;
  if (c.pal.some((p) => p.an == an) || !t.L.every((d) => d.res?.[an])) return;
  const m = t.L[0].res[an].map((v, i) => Math.round((v + (t.L[1].res[an][i] || 0)) * 5) / 10);
  if (!(c.totE ??= {})[an]) {
    c.totE[an] = 1;
    tous(E, { k: "tot", an, v: m });
  }
  if (!t.L.every((d) => d.totL?.[an])) return;
  const V0 = (k) => (k == t.moi ? m : t.L[TR.lienDe(E, k)].totL[an]),
    r = TR.rangs(E, (k) => som(V0(k)), V.de1(E, "cl" + an)).map((z) => ({ k: z.k, v: Math.round(z.v), L: V0(z.k) }));
  /* jamais d'égalité affichée : le premier a toujours un point de plus */ for (let i = 1; i >= 0; i--)
    if (r[i].v <= r[i + 1].v) r[i].v = r[i + 1].v + 1;
  const M0 = PG.NOMS(),
    T = (L) => ({ L: M0.map((n, i) => [n, 0, L[i] || 0]), p: 0 }),
    moi = r.find((z) => z.k == t.moi),
    b = r.find((z) => z.k != t.moi),
    y = { an, nv: 1, moi: moi.v, lui: b.v, r, a: T(moi.L), b: T(b.L) };
  c.pal.push(y);
  for (const d of t.L) {
    delete d.res[an];
    delete d.totL[an];
  }
  /* le premier choisit le gage du dernier */ t.L.forEach((d, i) =>
    TR.avec(E, i, () => RV.nouvelAn(E, { an, moi: r[0].k == t.moi && r[2].k == d.k ? 1 : 0, lui: 0 })),
  );
  TR.avec(E, TR.lienDe(E, moi == r[0] ? r[1].k : r[0].k), () => PG.nouvelAn(E, y));
  E.ev.push(["duo", "an", an]);
}

/* la clinique du littoral. Les parties commencées avant cette règle ont gardé trop longtemps des équipes sans patients : la même somme est rendue aux deux, une fois */
const RENDU = 400;
function clinique(E, d, j) {
  if (d.cli || j < AN) return;
  d.cli = 1;
  let t = `La clinique privée du littoral ferme ses urgences. Ses patients se partagent entre ${[d.hM, ...TR.liens(E).map((l) => l.hL)].join(", ").replace(/, ([^,]*)$/, " et $1")} : jusqu'à ${Math.round(BASSIN * 100)} % de patients en plus pour chacun.`;
  if (!d.v60) {
    d.v60 = 1;
    M.verse(E, RENDU, "Aide de l'ARS aux deux hôpitaux");
    t += ` L'ARS verse ${eur(RENDU)} à chacun, pour les accueillir.`;
  }
  dit(E, t);
}

/* le coup arrive chez l'autre. ar : son agent a été attrapé en chemin, le coup ne porte pas */
function porte(E, c, ar) {
  const d = D(E),
    C = COUPS[c.c],
    sur = ar || (C.b && d.dbl > E.t) ? 1 : 0;
  if (sur && !ar) d.dbl = d.dbI = 0;
  envoi(E, { k: "coup", c: c.c, ch: c.ch, r: c.r, rt: c.rt, fp: c.fp, sur, ar: ar ? 1 : 0 });
  if (C.b) d.sec = (d.sec || 0) + 1;
  if (ar) return;
  if (!C.b) TB.viole(E, "paix");
  if (C.syn && PIOCHE(E, "sy") < 0.2) {
    tend(E, 12);
    dit(E, "Retournement : " + REVIENT[c.c].replace(/^(Le|Vos) /, (m) => m.toLowerCase()));
    E.ev.push(["duo", "suite"]);
  }
  if (c.c == "affiches") V.effet(E, "usa", 6, 120);
  note(E, `Coup joué : ${C.t.replace(/^./, (c) => c.toLowerCase())}.`);
}
/* ---------- un message arrive, du réseau ou de l'automate de la clinique */
export const message = (E, m) => R[m.k]?.(E, m);
/* ---------- seul : la même journée, sans ce qui suppose un second directeur */
export function passeSeul(E) {
  const d = E.riv,
    j = jour(E),
    an = M.annee(E),
    q = j % AN;
  RV.passe(E);
  MA.passe(E);
  NA.passe(E);
  PG.passe(E, MA.tenus(E).length);
  VO.passe(E);
  if (an > 1 && [70, 300].includes(q) && d.apJ != j) {
    d.apJ = j;
    d.ap = (d.ap || 0) + 1;
    d.apT = j + 30;
    d.offL = { n: d.ap, v: SO.offre(E) };
    V.pose(E, "duo_appel");
  }
  if (d.apT && j >= d.apT) juge(E);
  if (q == 0 && j > 0 && d.anJ != j) {
    d.anJ = j;
    const A = E.passe.at(-1);
    if (A && PG.actif(E, an - 1)) {
      (d.anM ??= {})[an - 1] = { ...mesures(E, A), sc: PG.clot(E) };
      envoi(E, { k: "an", an: an - 1, X: d.anM[an - 1] });
    }
  }
}
/* ---------- une fois par jour, à trois : ce qui est propre à chaque rival passe deux fois, ce qui est propre au joueur une seule */
function passe3(E) {
  const t = E.tri,
    d = E.duo,
    j = jour(E),
    an = M.annee(E),
    q = j % AN,
    vq = MA.tenus(E).length;
  TR.chacun(E, () => {
    RV.passe(E);
    DI.passe(E);
    TB.passe(E);
    RU.passe(E);
  });
  MA.passe(E);
  NA.passe(E);
  AS.passe(E);
  PG.passe(E, vq);
  CZ.passe(E);
  if (t.L.every((l) => l.R)) {
    const R = t.L.map((l) => l.R),
      part = (a, b, c) => lim((3 * a) / (a + b[0] + b[1]), ...c),
      a = envie(E.conf.usa, E.attU) * VI.envie(E),
      b = R.map((r, i) => envie(r.usa, r.X.at) * TR.avec(E, i, () => VI.envie(E, 1)));
    d.pt += (part(a, b, [0.7, 1.35]) - d.pt) * 0.03;
    d.rc +=
      (part(
        maison(E.conf.soi, E.fm || 30),
        R.map((r) => maison(r.soi, r.fa)),
        [0.65, 1.4],
      ) -
        d.rc) *
      0.06;
  }
  const n = E.transf - (d.tr0 ?? E.transf);
  d.tr0 = E.transf;
  clinique(E, d, j);
  /* ses transferts partent là où l'on accepte, puis là où l'on attend le moins */ if (n > 0) {
    const L = t.L.map((l, i) => [l.R?.acc ? 0 : 1, l.R?.X.at || 0, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    TR.avec(E, L[0][2], () => envoi(E, { k: "tr", n: Math.min(2, n) }));
  }
  if (j % 90 == 0 && d.vus) d.vus--;
  const cv = VIG[d.vig][1] / AN;
  if (cv) {
    E.argent -= cv;
    E.an.ch += cv;
  }
  TR.chacun(E, () => {
    if (pourLui(E) && E.t >= d.enC.f && !E.duo.ag) {
      const c = d.enC;
      d.enC = null;
      d.coT = E.t + 21;
      const C = COUPS[c.c];
      if (!C.b || !RV.retourne(E, C)) {
        if (C.b) DI.envoie(E, { c: c.c, ch: c.ch, r: c.r, rt: c.rt || "c", hs: c.hs || "", fp: c.fp || "" });
        else porte(E, c);
      }
    }
    CO.passe(E);
  });
  if ((an > 5 ? [70, 300] : [70, 190, 300]).includes(q) && d.apJ != j) {
    d.apJ = j;
    d.ap = (d.ap || 0) + 1;
    d.apT = j + 30;
    V.pose(E, "duo_appel");
  }
  if (d.apT && j >= d.apT) juge(E);
  CS.passeC(E, q, an, j);
  if (E.fini) {
    E.fini = 0;
    M.verse(E, 900 - E.argent, "Reprise en main par l'ARS");
    d.tut = an;
    V.conf(E, "tut", -15);
    E.cartes = E.cartes.filter((c) => c.k != "plan");
    TR.chacun(E, () => PG.sanction(E, "m"));
    tous(E, { k: "tut" });
    dit(
      E,
      "Administration provisoire : l'ARS remplit votre caisse, et vous perdez soixante points sur l'épreuve des comptes.",
    );
  }
  if (q == 0 && j > 0 && d.anJ != j) {
    d.anJ = j;
    for (const l of E.tri.L) delete l.pac.front;
    const A = E.passe.at(-1);
    if (A) {
      const X = mesures(E, A);
      TR.chacun(E, () => {
        const l = E.duo;
        (l.anM ??= {})[an - 1] = { ...X };
        if (l.hote) l.anM[an - 1].sc = PG.clot(E);
        else l.sc = null;
        l.sec = 0;
        envoi(E, { k: "an", an: an - 1, X: l.anM[an - 1] });
        classe(E);
      });
    }
  }
}
/* ---------- une fois par jour */
export function passe(E) {
  const d = E.duo;
  if (!d) return;
  if (E.tri) return passe3(E);
  RV.passe(E);
  MA.passe(E);
  NA.passe(E);
  AS.passe(E);
  PG.passe(E, MA.tenus(E).length);
  CZ.passe(E);
  DI.passe(E);
  TB.passe(E);
  RU.passe(E);
  const j = jour(E),
    an = M.annee(E),
    q = j % AN,
    r = d.R;
  if (r) {
    const a = envie(E.conf.usa, E.attU) * VI.envie(E),
      b = envie(r.usa, r.X.at) * VI.envie(E, 1);
    d.pt += (lim((2 * a) / (a + b), 0.75, 1.25) - d.pt) * 0.03;
    const x = maison(E.conf.soi, E.fm || 30),
      y = maison(r.soi, r.fa);
    d.rc += (lim((2 * x) / (x + y), 0.7, 1.35) - d.rc) * 0.06;
  }
  const n = E.transf - (d.tr0 ?? E.transf);
  d.tr0 = E.transf;
  clinique(E, d, j);
  if (n > 0) envoi(E, { k: "tr", n: Math.min(2, n) });
  if (j % 90 == 0 && d.vus) d.vus--;
  const cv = VIG[d.vig][1] / AN;
  if (cv) {
    E.argent -= cv;
    E.an.ch += cv;
  }
  if (d.enC && E.t >= d.enC.f && !d.ag) {
    const c = d.enC;
    d.enC = null;
    d.coT = E.t + 21;
    const C = COUPS[c.c];
    if (!C.b || !RV.retourne(E, C)) {
      if (C.b) DI.envoie(E, { c: c.c, ch: c.ch, r: c.r, rt: c.rt || "c", hs: c.hs || "", fp: c.fp || "" });
      else porte(E, c);
    }
  }
  CO.passe(E);
  if ((an > 5 ? [70, 300] : [70, 190, 300]).includes(q) && d.apJ != j) {
    d.apJ = j;
    d.ap = (d.ap || 0) + 1;
    d.apT = j + 30;
    V.pose(E, "duo_appel");
  }
  if (d.apT && j >= d.apT) juge(E);
  CS.passeC(E, q, an, j);
  /* une ancienne crise commune, commencée avant la version 11, se termine avec ses règles */ const jc =
    110 + Math.floor(V.de1(E, "cj" + an) * 150);
  if (d.cr && !d.cr.fini) {
    d.cr.lui ??= d.crL?.[d.cr.an];
    if (d.cr.moi && (d.cr.lui || q > jc + 30) && (d.cr.pm || q > jc + 58)) denoue(E);
  }
  /* une caisse vide ne finit pas la partie : l'ARS reprend la main, et cela se paie au classement */
  if (E.fini) {
    E.fini = 0;
    M.verse(E, 900 - E.argent, "Reprise en main par l'ARS");
    d.tut = an;
    V.conf(E, "tut", -15);
    E.cartes = E.cartes.filter((c) => c.k != "plan");
    PG.sanction(E, "m");
    envoi(E, { k: "tut" });
    dit(
      E,
      "Administration provisoire : l'ARS remplit votre caisse, et vous perdez soixante points sur l'épreuve des comptes.",
    );
  }
  if (q == 0 && j > 0 && d.anJ != j) {
    d.anJ = j;
    const A = E.passe.at(-1);
    if (A) {
      (d.anM ??= {})[an - 1] = {
        ...mesures(E, A),
        ma: A.res / Math.max(1, A.rec + A.dot),
        tu: d.tut == an - 1 ? 1 : 0,
        pe: d.pen || 0,
        bo: d.bo || 0,
      };
      if (PG.actif(E, an - 1)) {
        if (d.hote) d.anM[an - 1].sc = PG.clot(E);
        else d.sc = null;
      } else {
        d.pen = 0;
        d.bo = 0;
      }
      d.sec = 0;
      envoi(E, { k: "an", an: an - 1, X: d.anM[an - 1] });
      classe(E);
    }
  }
}

/* ---------- les cartes. Le ton dépasse volontairement le plausible, sauf pour les malades */
const lui = (E) => D(E)?.lui || "L'autre hôpital";
export const CARTE = {
  duo_debauche: {
    t: "On débauche chez vous",
    j: 7,
    d: 1,
    txt: (E) =>
      `${lui(E)} propose un meilleur poste à trois de vos soignants. Ils vous demandent ce que vous en pensez.`,
    c: [
      {
        t: "Leur proposer mieux",
        e: "90 000 €. Ils restent.",
        f: (E) => {
          M.verse(E, -90);
          envoi(E, { k: "retour", c: "debauche", r: "reste" });
          return "Ils restent. L'un d'eux garde quand même la carte de visite.";
        },
      },
      {
        t: "Les laisser partir",
        e: "Trois soignants de moins, et trois de plus en face.",
        f: (E) => {
          let n = 3;
          for (const b of [...E.bats].filter((b) => b.ok && b.s > 2).sort((a, b) => b.fat - a.fat)) {
            while (n && b.s > 2) {
              b.s--;
              n--;
            }
            if (!n) break;
          }
          envoi(E, { k: "retour", c: "debauche", r: "part" });
          return "Ils ont rangé leur casier. Le pot de départ a coûté 40 €.";
        },
      },
      {
        t: "Leur rappeler pourquoi ils sont venus",
        e: "Gratuit. Demande une confiance des soignants de 62.",
        si: (E) => E.conf.soi >= 62,
        f: (E) => {
          V.conf(E, "soi", 2);
          envoi(E, { k: "retour", c: "debauche", r: "reste" });
          return "Ils restent, et racontent l'histoire à toute la cafétéria.";
        },
      },
    ],
  },
  duo_affiches: {
    t: "Son hôpital en grand sur les bus",
    j: 7,
    d: 2,
    txt: (E) => `${lui(E)} a couvert la ville d'affiches. La plus grande est en face de votre entrée.`,
    c: [
      {
        t: "Publier vos délais d'attente à côté",
        e: "Seulement si vous faites attendre moins que lui. La campagne se retourne.",
        si: (E) => E.attU < (D(E).R?.X.at ?? 0),
        f: (E) => {
          V.effet(E, "usa", 4, 120);
          envoi(E, { k: "retour", c: "affiches", r: "chiffres" });
          return "Deux colonnes, deux chiffres, aucun adjectif. La ville a compris.";
        },
      },
      {
        t: "Répondre par vos propres affiches",
        e: "60 000 €. Les deux campagnes s'annulent.",
        f: (E) => {
          M.verse(E, -60);
          return "La ville n'a jamais vu autant de blouses blanches sourire.";
        },
      },
      {
        t: "Ne pas répondre",
        e: "Confiance des habitants −3 pendant quatre mois.",
        f: (E) => {
          V.effet(E, "usa", -3, 120);
          return "Vous passez chaque matin devant son sourire de trois mètres.";
        },
      },
    ],
  },
  duo_recours: {
    t: "Votre permis est attaqué",
    j: 7,
    d: 1,
    txt: (E) => `${lui(E)} conteste votre chantier au tribunal. Motif : l'ombre portée sur une colonie de goélands.`,
    c: [
      {
        t: "Prendre un avocat",
        e: "50 000 €. Le chantier ne perd qu'une semaine.",
        f: (E) => {
          M.verse(E, -50);
          retard(E, 7);
          envoi(E, { k: "retour", c: "recours", r: "defend" });
          return "L'avocat a produit un goéland favorable au projet.";
        },
      },
      {
        t: "Attendre le jugement",
        e: "Quatre semaines de retard.",
        f: (E) => {
          retard(E, 28);
          envoi(E, { k: "retour", c: "recours", r: "attend" });
          return "Le tribunal a tout examiné, y compris les goélands.";
        },
      },
    ],
  },
  duo_chantage: {
    t: "Une preuve, et une offre",
    j: 10,
    d: 1,
    txt: (E) =>
      `${lui(E)} a la preuve pour « ${COUPS[D(E).chC]?.t.replace(/^./, (c) => c.toLowerCase()) || "votre coup"} ». Son silence vaut 300 000 €.`,
    c: [
      {
        t: "Payer",
        e: "300 000 €. L'affaire disparaît.",
        f: (E) => {
          M.verse(E, -300);
          envoi(E, { k: "retour", c: "chantage", r: "paie" });
          return "La mallette a changé de mains sur le pont, par grand vent.";
        },
      },
      {
        t: "Refuser",
        e: "Le journal saura tout.",
        f: (E) => {
          envoi(E, { k: "retour", c: "chantage", r: "refus" });
          une(E, D(E).chC);
          return "Vous n'avez pas payé. Le photographe attendait déjà.";
        },
      },
    ],
  },
  duo_pacte: {
    t: "Une proposition d'alliance",
    j: 14,
    d: 1,
    txt: (E) => {
      const p = PACTES[D(E)?.pq] || PACTES.achats;
      return `${lui(E)} vous propose : ${p.t.replace(/^./, (c) => c.toLowerCase())}. ${p.x} Chacun pourra y mettre fin, ou trahir l'autre.`;
    },
    c: [
      {
        t: "Accepter",
        e: "L'alliance commence aujourd'hui.",
        f: (E) => {
          const d = D(E);
          d.pac[d.pq] = 1;
          envoi(E, { k: "oui", p: d.pq });
          if (d.pq == "front" && E.tri) previent(E, "signe");
          return "Vous vous serrez la main. Chacun recompte ses doigts.";
        },
      },
      {
        t: "Refuser",
        e: "",
        f: (E) => {
          envoi(E, { k: "non", p: D(E).pq });
          return "Vous répondez que vous allez y réfléchir. Tout le monde comprend.";
        },
      },
    ],
  },
  duo_appel: {
    t: "Un seul gagnant",
    j: 14,
    d: 2,
    txt: (E) =>
      `L'ARS finance ${appel(E)[0]} : ${eur(appel(E)[1])}, pour un seul des ${TR.mot(E, "deux", "trois")} hôpitaux. Comptent la confiance de l'ARS, la qualité des soins et le dossier.`,
    c: [
      {
        t: "Un dossier complet, avec maquette",
        e: "120 000 €. 25 points de plus.",
        f: (E) => {
          M.verse(E, -120);
          depose(E, 25);
          return "La maquette s'ouvre en deux. Il y a même des petites ambulances. Réponse dans quelques jours.";
        },
      },
      {
        t: "Un dossier simple",
        e: "30 000 €. 10 points de plus.",
        f: (E) => {
          M.verse(E, -30);
          depose(E, 10);
          return "Douze pages, dont quatre utiles. Réponse dans quelques jours.";
        },
      },
      {
        t: "Passer son tour",
        e: "L'argent ira peut-être en face.",
        f: (E) => {
          depose(E, -1);
          return "Vous regardez passer le train de l'ARS.";
        },
      },
    ],
  },
  duo_crise: {
    t: "Une catastrophe pour deux hôpitaux",
    j: 2,
    d: 1,
    crise: 1,
    txt: (E) =>
      `${crise(E)[0]}. Les secours préviennent vos deux hôpitaux. ${lui(E)} choisit en même temps que vous, sans voir votre réponse.${TB.promis(E, "aide") ? " Vous lui avez promis du renfort." : ""}`,
    c: [
      {
        t: "Envoyer une équipe de renfort",
        e: "60 000 € et de la fatigue. Si vous le faites tous les deux, chacun reçoit moins de victimes.",
        f: (E) => {
          M.verse(E, -60);
          V.effet(E, "fat", 5, 14);
          choix(E, "aide");
          V.pose(E, "duo_pma");
          return "Une équipe part avec le premier véhicule.";
        },
      },
      {
        t: "Garder toutes les équipes ici",
        e: "Rien à payer. Si l'autre envoie du renfort, cela se saura.",
        f: (E) => {
          choix(E, "garde");
          V.pose(E, "duo_pma");
          return "Vos équipes attendent à la porte des urgences.";
        },
      },
    ],
  },
  duo_pma: {
    t: "Où trier les victimes ?",
    j: 1,
    d: 1,
    crise: 1,
    txt: () => "Le commandant des opérations demande votre avis avant de faire partir les véhicules.",
    c: [
      {
        t: "Les envoyer tout de suite à l'hôpital le plus proche",
        e: "Partir vite.",
        f: (E) => {
          trie(E);
          return "Les moins blessés, arrivés les premiers, occupent les box. Les plus graves arrivent après eux.";
        },
      },
      {
        t: "Les trier au poste médical avancé, puis les répartir",
        e: "Quelques minutes sur place.",
        f: (E) => {
          const c = D(E).cr;
          if (c && !c.fini) c.pma = 1;
          trie(E);
          V.conf(E, "med", 3);
          return "Chaque victime est examinée et classée sur place, puis orientée par le SAMU vers l'hôpital qui a la place. Quatre victimes de moins chez vous.";
        },
      },
      {
        t: "Laisser chacun venir par ses moyens",
        e: "Aucun véhicule à engager.",
        f: (E) => {
          trie(E);
          return "Des voitures bloquent l'accès des ambulances. Le commandant ne vous a pas remercié.";
        },
      },
    ],
  },
};
const trie = (E) => {
  const c = D(E).cr;
  if (c) c.pm = 1;
};
const retard = (E, j) => {
  const b = E.bats.find((b) => b.ch || b.dep);
  if (b) (b.ch || b.dep).f += j;
};
Object.assign(CARTE, PG.CARTE, VO.CARTE, RV.CARTE, MA.CARTE, NA.CARTE, LO.CARTE, MJ.CARTE, TB.CARTE, RU.CARTE);
Object.assign(
  R,
  TJ.RECU,
  PG.RECU,
  VO.RECU,
  CO.RECU,
  RG.RECU,
  RV.RECU,
  MA.RECU,
  NA.RECU,
  MR.RECU,
  LO.RECU,
  AS.RECU,
  { cs: CS.recu },
  CZ.RECU,
  DI.RECU,
  MJ.RECU,
  TB.RECU,
  RU.RECU,
);
const outils = {
  derriere: (E) =>
    TR.liens(E).every((d) => d.sc) &&
    (E.tri ? E.tri.L.every((d) => moyenne(E) < (d.R?.tt || 0)) : (([a, b]) => a < b)(PG.totaux(E))),
  points: PG.gagne,
  envoi,
  tous,
  pointsDe,
  moyenne,
  dit,
  note,
  scores,
  qualite,
  une,
  eur,
  quartiers: (E) => MA.tenus(E).length,
};
outils.porte = porte;
outils.COUPS = COUPS;
outils.prix = prix;
outils.chance = chance;
CO.relie(outils);
outils.figurant = CO.figurant;
outils.signale = QU.signale;
outils.passants = QU.tic;
PG.relie(outils);
outils.priorite = (E) => PG.avantage(E)?.k == "priorite";
outils.gagne = PG.gagne;
outils.perdQ = MA.perdQ;
VO.relie(outils);
SO.relie({ message, ditA, passeSeul });
RG.relie(outils);
outils.affaire = affaire;
outils.viole = TB.viole;
TB.relie(outils);
RU.relie(outils);
CZ.relie(outils);
DI.relie(outils);
MJ.relie(outils);
LO.relie(outils);
AS.relie(outils);
CS.relie(outils);
outils.tenue = TB.tenue;
RV.relie(outils);
MA.relie(outils);
NA.relie(outils);
MR.relie(outils);
/* ce qui n'a plus de sens quand l'autre hôpital est dirigé par quelqu'un */
/* seul, les cartes parlent de la clinique */
{
  const f = (z) =>
    z == null
      ? z
      : (E) => {
          const t = V.texte(z, E);
          return E.duo || typeof t != "string" ? t : SO.mots(accorde(E, t));
        };
  for (const k in CARTE)
    if (k.startsWith("duo_")) {
      const C = CARTE[k];
      C.t = f(C.t);
      C.txt = f(C.txt);
      C.c = C.c.map((o) => ({
        ...o,
        t: f(o.t),
        e: f(o.e),
        f: (E) => {
          const r = o.f(E);
          return E.duo || typeof r != "string" ? r : SO.mots(accorde(E, r));
        },
      }));
    }
}
export const SANS = new Set(["panne", "pontdor"]);
/* ---------- le temps commun : personne ne prend plus d'une journée d'avance */
export const AVANCE = 1;
/* e : mon avance en jours. Rend le facteur qui s'applique à mon temps */
export const accord = (e) =>
  e > 0.15 ? Math.max(0, 1 - (e - 0.15) / (AVANCE - 0.15)) : e < -0.1 ? 1 + Math.min(0.3, -e - 0.1) : 1;
export const permis = (E, autre) => !!autre && E.t < autre.t + AVANCE;

/* L'hôpital de jour comme il tourne : ouvert en semaine, sur rendez-vous, chaque place servant une ou deux fois par jour.
   Le joueur choisit les horaires, le surbooking, l'appel de la veille, la préparation des chimiothérapies et le contenu des bilans.
   Faits : au moins quatre interventions pour un hôpital de jour payé à taux plein, trois pour un tarif intermédiaire, moins de trois en soins externes, sauf contexte particulier du patient
   (instruction DGOS/R1/DSS/1A/2020/52 du 10 septembre 2020, présentation à la CME de l'AP-HP du 1er juin 2021).
   Parts d'absents, de malades gardés pour la nuit, tarifs et coûts : réglages du jeu. Aucun hasard ici : à plusieurs, rien à accorder.
   E.hj : h, les horaires ; s, le surbooking ; a, l'appel de la veille ; c, les poches préparées la veille ; n, les examens par bilan ; q, les venues encore possibles aujourd'hui */
import { PAT } from "./donnees.js";
import * as M from "./moteur.js";
import { apprends } from "./socle.js";

/* [nom, venues par place et par jour, coût annuel, fatigue] */
export const HORAIRES = [
  ["8 h à 18 h, en semaine", 2, 0, 0],
  ["7 h à 20 h, en semaine", 2.6, 90, 0.6],
  ["8 h à 18 h, samedi compris", 2, 70, 0.3],
];
export const SURB = ["Aucun", "Un de plus sur douze", "Un de plus sur six"];
/* [nom, recette en milliers d'euros, étapes] */
export const BILANS = {
  2: [
    "Deux",
    0.15,
    [
      ["hdj", 0.1],
      ["lab", 0.04],
    ],
  ],
  3: [
    "Trois",
    0.42,
    [
      ["hdj", 0.14],
      ["lab", 0.04],
      ["ima", 0.05],
    ],
  ],
  4: [
    "Quatre",
    0.78,
    [
      ["hdj", 0.26],
      ["lab", 0.04],
      ["ima", 0.05],
    ],
  ],
};
export const JOUR = new Set(["cataracte", "chimio", "bilan"]);
const neuf = () => ({ h: 0, s: 0, a: 0, c: 0, n: 3, q: 0, qa: 0, abs: 0, nuit: 0, ca: 0, plein: 0, dl: 0, ve: 0 });
const unites = (E) => E.bats.filter((b) => b.k == "hdj" && b.ok && !b.som && M.actif(E, b));
export const places = (E) => unites(E).reduce((s, b) => s + M.places(E, b), 0);
export const jourSem = (E) => Math.floor(E.t) % 7;
export const ouvert = (E, j = jourSem(E)) => j < 5 || (j == 5 && E.hj?.h == 2);
export const absents = (E) => (E.hj?.a ? 0.04 : 0.09);
/* un jour presque personne ne manque, un autre beaucoup : de la moitié à une fois et demie la moyenne. Le jour seul décide, pour tous les joueurs */
const absJour = (E, j = Math.floor(E.t)) => absents(E) * (0.5 + ((j * 7) % 11) / 10);
/* ce qu'un malade occupe de fauteuil : un bilan à quatre examens prend la journée, un bilan à deux examens libère la place plus tôt */
const POIDS = { 2: 0.6, 3: 1, 4: 2 };
const poids = (E, k) => (k == "bilan" ? POIDS[E.hj?.n] || 1 : 1);
/* les venues qu'un jour d'ouverture permet. Une poche prête à l'arrivée libère le fauteuil plus tôt */
export const capacite = (E) => places(E) * HORAIRES[E.hj?.h || 0][1] * (E.hj?.c ? 1.1 : 1);
const semaine = (E) => (E.hj?.h == 2 ? 6 : 5);
const veut = (E, k) =>
  E.liste[k] == null || (k == "cataracte" && !E.bats.some((b) => b.k == "bloc" && M.actif(E, b)))
    ? 0
    : PAT[k].prog *
      (E.m?.jour || 1) *
      (E.m?.prog || 1) *
      (E.m?.["p:" + k] || 1) *
      E.pop *
      (0.5 + E.conf.med / 100) *
      ((E.fl?.prog ?? 100) / 100);
const GENRES = ["cataracte", "chimio", "bilan"];
export const demande = (E) => GENRES.reduce((s, k) => s + veut(E, k), 0);
/* fauteuil moyen pris par une venue */
const moyen = (E) => GENRES.reduce((s, k) => s + veut(E, k) * poids(E, k), 0) / (demande(E) || 1) || 1;
/* les malades qu'un jour d'ouverture permet de recevoir */
export const venues = (E) => capacite(E) / moyen(E);
/* le délai pour un rendez-vous, en jours */
export const delai = (E) =>
  Math.min(
    120,
    ["cataracte", "chimio", "bilan"].reduce((s, k) => s + (E.liste[k] || 0), 0) /
      Math.max(0.5, (venues(E) * semaine(E)) / 7),
  );

/* ---------- ce que le moteur demande */
const concerne = (E, k) => JOUR.has(k) && E.hj && unites(E).length;
/* un rendez-vous est-il possible maintenant ? */
M.lien.rdv = (E, k) => !concerne(E, k) || E.hj.q >= poids(E, k);
/* quand l'attente s'allonge, les médecins de ville adressent ailleurs */
M.lien.envie = (E, k) => (concerne(E, k) ? 1 / (1 + E.hj.dl / 28) : 1);
M.lien.vient = (E, p) => {
  if (!concerne(E, p.k)) return;
  E.hj.q -= poids(E, p.k);
  E.hj.ve++;
  if (p.k == "bilan") {
    const [, r, e] = BILANS[E.hj.n] || BILANS[3];
    p.vr = r;
    p.e = e.map((z) => [...z]);
  }
  if (p.k == "chimio" && E.hj.c) p.mul = 0.75;
};
/* en fin de journée, quelques malades ne peuvent pas rentrer : il leur faut un lit pour la nuit */
M.lien.nuit = (E, p) => {
  if (!concerne(E, p.k) || p.conv) return 0;
  const H = E.hj;
  H.ca += p.k == "cataracte" ? 0.035 : 0.02;
  if (H.ca < 1) return 0;
  H.ca--;
  H.nuit++;
  p.conv = 1;
  p.e.push([p.k == "cataracte" ? "chir" : "med", 1.1]);
  return 1;
};

/* ---------- chaque jour */
export function passe(E) {
  const U = unites(E);
  if (!U.length) return;
  const H = (E.hj ??= neuf());
  if (Math.floor(E.t) % 364 == 0) H.abs = H.nuit = H.plein = H.ve = 0;
  if (!ouvert(E)) {
    H.q = 0;
  } else {
    const c = venues(E),
      pris = Math.min(
        c * (1 + H.s / 12),
        GENRES.reduce((s, k) => s + (E.liste[k] || 0), 0),
      ),
      ab = pris * absJour(E),
      la = pris - ab,
      trop = Math.max(0, la - c);
    H.abs += ab;
    /* plus de malades que de fauteuils : ils attendent dans le couloir */
    H.plein += trop;
    if (trop > 0.2) {
      E.conf.usa = Math.max(0, E.conf.usa - 0.012 * trop);
      for (const b of U) b.fat = Math.min(100, b.fat + 0.05 * trop);
    }
    H.qa = Math.min(1.5, H.q) * 0.5;
    H.q = la * moyen(E) + (H.qa % 1);
  }
  H.dl += (delai(E) - H.dl) * 0.1;
  apprends(E, "hdj4");
}
export function modifs(E) {
  const H = E.hj;
  if (!H || !unites(E).length) return [];
  const c =
      HORAIRES[H.h][2] +
      (H.a ? 24 : 0) +
      /* une poche préparée pour un absent est perdue */ (H.c ? veut(E, "chimio") * absents(E) * 364 * 0.5 : 0),
    m = [{ cle: "dot", v: -c }];
  if (HORAIRES[H.h][3]) m.push({ cle: "fat", v: HORAIRES[H.h][3] });
  const d = Math.min(3, Math.max(0, H.dl - 14) * 0.06);
  if (d) m.push({ cle: "usa", v: -d });
  return m;
}
export function regle(E, s) {
  const [k, v] = s.split(":"),
    H = E.hj;
  if (H && "hsacn".includes(k)) H[k] = +v;
}

/* ---------- la fiche : une journée, fauteuil par fauteuil */
const JS = ["L", "M", "M", "J", "V", "S", "D"];
const siege = (x, y, c, e = "") =>
    `<g transform="translate(${x} ${y})"${e}><path d="M2 3h5v12h9V9h5v12H2z" fill="${c}"/><path d="M4 21h3v3H4zM16 21h3v3h-3z" fill="${c}"/></g>`,
  malade = (x, y, c) =>
    `<g transform="translate(${x} ${y})"><circle cx="11.5" cy="3.5" r="3.5" fill="#e9b48c"/><path d="M8 8h7v4h4v8h-3v-4H8z" fill="${c}"/></g>`,
  debt = (x, y) =>
    `<g transform="translate(${x} ${y})"><circle cx="11.5" cy="3.5" r="3.5" fill="#e9b48c"/><path d="M7.5 8h8v8h-1.500v7h-5v-7H7.500z" fill="#c22d25"/></g>`,
  vide = (x, y) =>
    `<path transform="translate(${x} ${y})" d="M2.75 3.75h3.5v12h10.500v-6h3.500v10.500H2.750z" fill="none" stroke="#8a887f" stroke-width="1.500" stroke-dasharray="3 2.500"/>`;
/* une journée ordinaire, d'après les réglages : venus, absents, fauteuils libres, malades debout */
export function journee(E) {
  const H = E.hj,
    P = Math.round(places(E)),
    cap = Math.round(capacite(E)),
    v = venues(E),
    rv = Math.min(v * (1 + H.s / 12), Math.max((demande(E) * 7) / semaine(E), (H.dl * v * semaine(E)) / 7)),
    /* le jour où presque tous viennent */
    pire = Math.max(0, Math.round(rv * (1 - absents(E) * 0.5) - v)),
    venus = Math.round(Math.min(rv * (1 - absents(E)), v)),
    /* en fauteuils : un bilan long en prend deux */
    assis = Math.min(cap, Math.round(venus * moyen(E))),
    trous = Math.min(Math.round(rv * absents(E)), cap - assis);
  return { P, cap, venus, assis, trous, pire, libres: cap - assis - trous };
}
/* la même journée avec un autre réglage : ce que chaque bouton annonce */
const avec = (E, k, i) => journee(Object.assign(Object.create(E), { hj: { ...E.hj, [k]: i } }));
function dessin(E) {
  const { P, cap, assis, pire: debout, trous } = journee(E),
    col = P > 24 ? 16 : P > 12 ? 12 : Math.max(8, P),
    U = [],
    /* les absents sont répartis dans la journée */
    troue = new Set(Array.from({ length: trous }, (_, i) => Math.floor(((i + 0.5) * (assis + trous)) / trous)));
  let y = 0,
    n = 0;
  for (const [t, k] of [
    ["Matin", P],
    ["Après-midi", P],
    ["Soir", cap - 2 * P],
  ]) {
    if (k <= 0) continue;
    U.push(`<text x="0" y="${y + 12}">${t}</text>`);
    y += 18;
    for (let i = 0; i < k; i++, n++) {
      const x = (i % col) * 24,
        v = y + Math.floor(i / col) * 29;
      U.push(
        troue.has(n)
          ? vide(x, v)
          : n < assis + trous
            ? siege(x, v, "#152a63") + malade(x, v, "#5b9bd1")
            : siege(x, v, "#c9c7bf"),
      );
    }
    y += Math.ceil(k / col) * 29 + 8;
  }
  if (debout) {
    U.push(`<text x="0" y="${y + 12}" fill="#a3221b">Dans le couloir, les jours où presque tous viennent</text>`);
    y += 18;
    for (let i = 0; i < debout; i++) U.push(debt((i % col) * 24, y + Math.floor(i / col) * 26));
    y += Math.ceil(debout / col) * 26 + 4;
  }
  return `<svg class="hjd" viewBox="0 0 ${col * 24} ${y}" aria-hidden="true">${U.join("")}</svg>`;
}
export function fiche(E, b, eur) {
  const H = E.hj;
  if (!H || !b.ok) return "";
  const { venus, trous, libres, pire } = journee(E),
    dl = Math.round(H.dl),
    o = ouvert(E),
    ico = (c) => `<svg viewBox="0 0 24 25" aria-hidden="true">${c}</svg>`,
    effet = (k, i) => {
      const j = avec(E, k, i),
        js = k == "h" ? (i == 2 ? 6 : 5) : semaine(E);
      return `<em>${ico(siege(0, 0, "#152a63") + malade(0, 0, "#5b9bd1"))}${j.venus * js}${k == "s" && j.pire ? `${ico(debt(0, 1))}${j.pire}` : ""}</em>`;
    },
    G = (k, L) =>
      `<div class="sg hjr">${L.map(([i, t, x]) => `<button data-hj="${k}:${i}" aria-pressed="${H[k] == i}">${t}<small>${effet(k, i)}${x}</small></button>`).join("")}</div>`,
    pb = (n) => `${Math.round(BILANS[n][1] * 1000)} €`,
    k = (t, n, c) => `<li><svg viewBox="0 0 24 25" aria-hidden="true">${c}</svg><b>${n}</b> ${t}</li>`;
  return `<section><h3>Une journée ordinaire</h3>${dessin(E)}<ul class="hjl">${k(venus > 1 ? "malades soignés" : "malade soigné", venus, siege(0, 0, "#152a63") + malade(0, 0, "#5b9bd1"))}${trous ? k(trous > 1 ? "absents" : "absent", trous, vide(0, 0)) : ""}${libres ? k(libres > 1 ? "places libres" : "place libre", libres, siege(0, 0, "#c9c7bf")) : ""}${pire ? k("sans fauteuil", pire, debt(0, 1)) : ""}</ul><dl class="cq gros"><dt>Attente d'un rendez-vous</dt><dd class="${dl > 21 ? "m" : ""}">${dl < 1 ? "aucune" : `${dl} jour${dl > 1 ? "s" : ""}`}</dd></dl></section>
<section><h3>${o ? "Ouvert aujourd'hui" : "Fermé aujourd'hui"}</h3><div class="hjs">${JS.map((t, i) => `<i class="${ouvert(E, i) ? "o" : ""}${i == jourSem(E) ? " a" : ""}">${t}</i>`).join("")}</div><p>Sur chaque bouton, les malades reçus en une semaine.</p>${G(
    "h",
    [
      [0, "8 h à 18 h", ""],
      [1, "7 h à 20 h", `-${eur(90)} par an, fatigue`],
      [2, "Et le samedi", `-${eur(70)} par an`],
    ],
  )}<h3>Rendez-vous donnés en trop</h3>${G("s", [
    [0, "Aucun", ""],
    [1, "1 sur 12", ""],
    [2, "1 sur 6", ""],
  ])}<h3>Examens par bilan</h3>${G("n", [
    [2, "Deux", `+${pb(2)}`],
    [3, "Trois", `+${pb(3)}`],
    [4, "Quatre", `+${pb(4)}, prend la journée`],
  ])}</section>
<section><h3>La veille</h3><button class="bt ch g" data-hj="a:${H.a ? 0 : 1}" aria-pressed="${!!H.a}">Appeler chaque malade<small>Deux fois moins d'absents. ${eur(24)} par an.</small></button>
<button class="bt ch g" data-hj="c:${H.c ? 0 : 1}" aria-pressed="${!!H.c}">Préparer les chimiothérapies<small>Un fauteuil de plus sur dix. La poche d'un absent est perdue.</small></button></section>`;
}
export const SAVOIR = {
  hdj4: [
    "Quatre interventions, ou trois",
    "Un hôpital de jour de médecine est payé à taux plein à partir de quatre interventions dans la journée, et à un tarif intermédiaire pour trois. En dessous, ce sont des soins externes. Un patient fragile, qui demande des précautions particulières, ouvre droit au taux plein sans compter.",
    "Instruction DGOS/R1/DSS/1A/2020/52 du 10 septembre 2020",
  ],
};

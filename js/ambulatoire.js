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
  ["7 h à 20 h, en semaine", 2.6, 90, 1],
  ["8 h à 18 h, samedi compris", 2, 70, 1],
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
/* les venues qu'un jour d'ouverture permet. Une poche prête à l'arrivée libère le fauteuil plus tôt */
export const capacite = (E) => places(E) * HORAIRES[E.hj?.h || 0][1] * (E.hj?.c ? 1.1 : 1);
const semaine = (E) => (E.hj?.h == 2 ? 6 : 5);
export const demande = (E) =>
  ["cataracte", "chimio", "bilan"].reduce(
    (s, k) =>
      s +
      (E.liste[k] == null || (k == "cataracte" && !E.bats.some((b) => b.k == "bloc" && M.actif(E, b)))
        ? 0
        : PAT[k].prog *
          (E.m?.jour || 1) *
          (E.m?.prog || 1) *
          (E.m?.["p:" + k] || 1) *
          E.pop *
          (0.5 + E.conf.med / 100) *
          ((E.fl?.prog ?? 100) / 100)),
    0,
  );
/* le délai pour un rendez-vous, en jours */
export const delai = (E) =>
  Math.min(
    120,
    ["cataracte", "chimio", "bilan"].reduce((s, k) => s + (E.liste[k] || 0), 0) /
      Math.max(0.5, (capacite(E) * semaine(E)) / 7),
  );

/* ---------- ce que le moteur demande */
const concerne = (E, k) => JOUR.has(k) && E.hj && unites(E).length;
/* un rendez-vous est-il possible maintenant ? */
M.lien.rdv = (E, k) => !concerne(E, k) || E.hj.q >= 1;
/* quand l'attente s'allonge, les médecins de ville adressent ailleurs */
M.lien.envie = (E, k) => (concerne(E, k) ? 1 / (1 + E.hj.dl / 28) : 1);
M.lien.vient = (E, p) => {
  if (!concerne(E, p.k)) return;
  E.hj.q--;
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
    const c = capacite(E),
      pris = Math.min(
        c * (1 + H.s / 12),
        ["cataracte", "chimio", "bilan"].reduce((s, k) => s + (E.liste[k] || 0), 0),
      ),
      ab = pris * absents(E),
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
    H.q = la + (H.qa % 1);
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
      /* une poche préparée pour un absent est perdue */ (H.c ? demande(E) * 0.45 * absents(E) * 364 * 0.5 : 0),
    m = [{ cle: "dot", v: -c }];
  if (HORAIRES[H.h][3]) m.push({ cle: "fat", v: 0.4 });
  const d = Math.min(3, Math.max(0, H.dl - 14) * 0.06);
  if (d) m.push({ cle: "usa", v: -d });
  return m;
}
export function regle(E, s) {
  const [k, v] = s.split(":"),
    H = E.hj;
  if (H && "hsacn".includes(k)) H[k] = +v;
}

/* ---------- la fiche */
const JS = ["L", "M", "M", "J", "V", "S", "D"];
export function fiche(E, b, eur) {
  const H = E.hj;
  if (!H || !b.ok) return "";
  const cap = capacite(E),
    de = (demande(E) * 7) / semaine(E),
    dl = Math.round(H.dl),
    o = ouvert(E),
    G = (k, L) =>
      `<div class="sg${L.length > 2 && L.some((t) => t[1].length > 16) ? " v" : ""}">${L.map(([i, t]) => `<button data-hj="${k}:${i}" aria-pressed="${H[k] == i}">${t}</button>`).join("")}</div>`,
    bi = BILANS[H.n] || BILANS[3];
  return `<section><h3>${o ? "Ouvert aujourd'hui" : "Fermé aujourd'hui"}</h3><div class="hjs">${JS.map((t, i) => `<i class="${ouvert(E, i) ? "o" : ""}${i == jourSem(E) ? " a" : ""}">${t}</i>`).join("")}</div><dl class="cq gros"><dt>Venues possibles par jour</dt><dd>${Math.round(cap)}</dd><dt>Venues demandées par jour</dt><dd class="${de > cap ? "m" : ""}">${Math.round(de)}</dd><dt>Délai pour un rendez-vous</dt><dd class="${dl > 21 ? "m" : ""}">${dl < 1 ? "aucun" : `${dl} jour${dl > 1 ? "s" : ""}`}</dd></dl>${H.ve > 60 ? `<p>Cette année : ${H.ve} venues, ${Math.round(H.abs)} absents, ${H.nuit} ${H.nuit > 1 ? "malades gardés" : "malade gardé"} pour la nuit.</p>` : ""}</section>
<section><h3>Horaires</h3>${G(
    "h",
    HORAIRES.map((z, i) => [i, z[0]]),
  )}<p>${["Une place sert deux fois par jour, matin et après-midi.", `Un tiers de venues en plus. ${eur(90)} par an, et des équipes plus fatiguées.`, `Un jour de plus par semaine. ${eur(70)} par an, et des équipes plus fatiguées.`][H.h]}</p>
<h3>Rendez-vous donnés en trop</h3>${G(
    "s",
    SURB.map((t, i) => [i, t]),
  )}<p>${Math.round(absents(E) * 100)} % des malades ne viennent pas. ${H.s ? (H.s / 12 > absents(E) * 1.25 ? "Certains jours, il manque des fauteuils." : "Les absents sont remplacés.") : "Leurs fauteuils restent vides."}</p>
<button class="bt ch g" data-hj="a:${H.a ? 0 : 1}" aria-pressed="${!!H.a}">Appeler chaque malade la veille<small>Deux fois moins d'absents. ${eur(24)} par an.</small></button>
<button class="bt ch g" data-hj="c:${H.c ? 0 : 1}" aria-pressed="${!!H.c}">Préparer les chimiothérapies la veille<small>Les fauteuils se libèrent plus tôt. La poche d'un absent est perdue.</small></button></section>
<section><h3>Examens et consultations par bilan</h3>${G(
    "n",
    Object.entries(BILANS).map(([i, z]) => [i, z[0]]),
  )}<p>${Math.round(bi[1] * 1000)} € par bilan. ${["", "", "Moins de trois : payé comme une consultation externe.", "Trois : tarif intermédiaire. Il occupe l'imagerie.", "Quatre : tarif plein. Le fauteuil est pris deux fois plus longtemps."][H.n]}</p></section>`;
}
export const SAVOIR = {
  hdj4: [
    "Quatre interventions, ou trois",
    "Un hôpital de jour de médecine est payé à taux plein à partir de quatre interventions dans la journée, et à un tarif intermédiaire pour trois. En dessous, ce sont des soins externes. Un patient fragile, qui demande des précautions particulières, ouvre droit au taux plein sans compter.",
    "Instruction DGOS/R1/DSS/1A/2020/52 du 10 septembre 2020",
  ],
};

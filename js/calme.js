/* Moins d'interruptions : une histoire, un exercice ou une question secondaire n'arrête jamais la partie, à aucune vitesse. Ils attendent ensemble, et un bouton les ouvre à tout moment.
   En vitesse rapide, c'est vrai de toutes les décisions qui peuvent attendre : les messages secondaires vont dans un journal, et les décisions qui peuvent attendre sont présentées ensemble.
   Rien n'est retiré. Une décision gardée ici n'expire pas : son délai s'arrête, et reprend quand elle est présentée.
   À plusieurs, seules les histoires et les questions qui ne regardent que vous sont gardées : l'autre attend parfois la réponse.
   Durées et seuils : réglages du jeu. */
const LONG = 14,
  PLEIN = 5,
  LIBRE = 24;
export const rapide = (E) => E.vit >= 2;
/* ces cartes suivent une échéance ou une liste que d'autres règles surveillent */
const FIXES = new Set(["conflit", "conseil", "lits", "plan", "annee_cx", "vi_plan", "budget"]);
/* E.dcg : les décisions gardées, avec le temps qu'il leur reste */
export function garde(E, id, C) {
  if (E.nuit || E.noir) return 0;
  const c = E.cartes.find((z) => z.id == id);
  if (c && !LIB(c) && (E.duo || (!rapide(E) && !SECOND.has(c.k)))) return 0;
  if (
    !c ||
    C[c.k].crise ||
    C[c.k].avant ||
    FIXES.has(c.k) ||
    c.fin - E.t < (SECOND.has(c.k) ? 6 : LONG) ||
    E.t % 364 > 345
  )
    return 0;
  E.cartes = E.cartes.filter((z) => z != c);
  (E.dcg ??= []).push({ ...c, d: E.t, r: c.fin - E.t });
  return 1;
}
/* une histoire ou un exercice ne dépend de rien qui change entre-temps : ils attendent un peu plus */
const LIB = (c) => c.k.startsWith("h:") || c.k.startsWith("exo_");
/* des questions de gestion sans urgence : elles attendent aussi à vitesse normale */
const SECOND = new Set([
  "arbitrage",
  "accord",
  "debauche",
  "cad_non",
  "cad_idee",
  "territoire",
  "robot",
  "label",
  "cs_rex",
  "machine",
  "toit",
  "dequipe",
  "dchambre",
  "dm_bureaux",
  "dm_loyers",
  "duo_sit",
  "duo_defi",
  "duo_pari",
  "duo_revanche",
  "duo_avant",
  "duo_amb",
]);
export const attend = (E) => E.dcg?.length || 0;
/* le moment de les présenter : la plus ancienne a presque épuisé son délai, il y en a cinq, ou l'année finit */
export const point = (E) =>
  !!E.dcg?.length &&
  (E.dcg.length >= PLEIN ||
    E.t % 364 > 345 ||
    E.dcg.some((c) => E.t - c.d > (LIB(c) || SECOND.has(c.k) ? LIBRE : c.r - 3)));
export function rend(E) {
  if (!E.dcg?.length) return 0;
  const n = E.dcg.length;
  for (const { d: _d, r, ...c } of E.dcg) E.cartes.push({ ...c, t0: E.t, fin: E.t + r });
  E.dcg = [];
  return n;
}
/* ce qui se dit tout de suite, même en vitesse rapide : une menace, une fermeture, un délai qui court */
const GRAVE =
  /épidémie arrive|sommeil, et l'autorisation|caduque|reçoit les dossiers|maternité ferme|centimètres d'eau|tribunal annule|reprend (son aide|les )|défiance|réclame un autre directeur|La grève/;
export const grave = (t) => GRAVE.test(t);
/* une dépense ou une recette se montre à partir de 300 000 € ; les autres se lisent dans le journal */
export const grosse = (m) => Math.abs(m) >= 300;
/* le journal : les soixante derniers messages. lu : vu à l'écran, ou dans le journal */
export function note(E, x, lu) {
  const L = (E.jo ??= []);
  if (L[0]?.x == x && E.t - L[0].t < 1) {
    if (lu) L[0].lu = 1;
    return;
  }
  L.unshift({ t: E.t, x, lu: lu ? 1 : 0 });
  if (L.length > 60) L.pop();
}
export const neufs = (E) => (E.jo || []).filter((z) => !z.lu).length;
export const lit = (E) => {
  for (const z of E.jo || []) z.lu = 1;
};

/* Les compétences des équipes et les exercices déjà faits. Le reste du métier de soignant est dans metier.js. */

const AN = 364;
export const comp = (E) => E.comp ?? 55;
export const exoFait = (E, k) => exo(E, k);
export const exo = (E, k) => E.t < (E.exo?.[k] ?? -999) + AN;

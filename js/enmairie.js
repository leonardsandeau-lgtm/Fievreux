/* Qui est maire : couleur, nom, mandats passés. L'élection et le conseil de surveillance sont dans maire.js. */
import * as VI from "./territoire.js";
import { VERT, GENS } from "./gens.js";
/* p : tourné vers le port et l'emploi. v : écologiste */
export const COUL = {
  p: { t: "tourné vers le port", c: "#23479a", nom: GENS_P },
  v: { t: "écologiste", c: "#197754", nom: () => VERT.n },
};
export function GENS_P() {
  return GENS.maire.n;
}
export const mandats = (E) => VI.vi(E).X.filter((x) => x.k == "maire" && x.j <= E.t);
export const couleur = (E) => mandats(E).at(-1)?.c || E.ma0 || "p";
export const nom = (E, c = couleur(E)) => COUL[c].nom();

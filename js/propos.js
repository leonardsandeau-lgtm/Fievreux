/* À propos : une histoire ne parle que de ce qui existe dans la partie. Les mots d'un texte disent de quels services il a besoin.
   Le même dictionnaire sert au jeu, qui écarte le texte, et à l'essai essais/propos.mjs, qui relit tout. */
import { actif } from "./moteur.js";
import { aLocal } from "./reseau.js";
const m = (s) => new RegExp(`(?<!\\p{L})(?:${s})(?!\\p{L})`, "iu");
export const MOTS = {
  bloc: m(
    "blocs?(?! (?:logistiques?|de))|opér(?:é|és|ée|ées|er|ait|ent|era|erait)|opérations?(?! (?:de com|command))|opératoires?|chirurgi(?:en|ens|enne|ennes|cal|cale|caux|cales)|anesth\\p{L}*|bistouris?|scalpels?|salle de réveil",
  ),
  chir: m("chirurgie"),
  ima: m("radiolog\\p{L}*|radiographies?|scanners?|irm|imagerie|échographies?"),
  lab: m("laborat\\p{L}*|biologistes?"),
  mat: m("maternités?|accouch\\p{L}*|sages?-femmes?|nouveau-nés?|naissances?"),
  uhcd: m("uhcd|courte durée"),
  psy: m("psychiatr\\p{L}*"),
  ped: m("pédiatrie|pédiatriques?"),
  pal: m("soins palliatifs"),
  ger: m("gériatr\\p{L}*"),
  dia: m("dialys\\p{L}*"),
  rea: m("réanimation|soins critiques"),
  smr: m("réadaptation|rééducation|smr"),
  hdj: m("hôpital de jour|chimiothérap\\p{L}*|ambulatoires?"),
  log: m("pharmacie|pharmaciens?|pharmaciennes?"),
  heli: m("hélico\\p{L}*"),
  mort: m("chambre mortuaire"),
};
/* « sans bloc ici » ou « aucune pharmacie » disent justement l'absence */
const SANS = /(?:sans|aucune?|pas de) \p{L}+/giu;
export const requis = (t) => Object.keys(MOTS).filter((k) => MOTS[k].test(t.replace(SANS, " ")));
export const existe = (E, k) =>
  k == "heli"
    ? !!E.heli
    : k == "mort"
      ? aLocal(E, "mort")
      : E.bats.some((b) => b.k == k && b.ok && !b.som && !(b.clos > E.t) && actif(E, b));
/* tous les mots d'une histoire, choix et réponses compris */
export const mots = (x) =>
  x == null
    ? ""
    : typeof x == "string"
      ? x
      : Array.isArray(x)
        ? x.map(mots).join(" \n ")
        : typeof x == "object"
          ? Object.entries(x)
              .filter(([k]) => !["f", "s", "o", "u", "q", "g", "l"].includes(k))
              .map(([, v]) => mots(v))
              .join(" \n ")
          : "";
/* les patients de chirurgie n'existent que si l'on opère ici */
const LIEU = { blo: ["bloc"], mat: ["mat"], ima: ["ima"], dia: ["dia"] };
export const apropos = (E, x) => [...requis(mots(x)), ...(LIEU[x?.u] || [])].every((k) => existe(E, k));

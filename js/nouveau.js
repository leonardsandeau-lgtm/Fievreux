/* Les nouveautés arrivent une par une. Une partie qui commence montre deux écrans, Flux et Budget ;
   chaque autre écran apparaît avec sa première utilité, un point jaune et une phrase.
   Une partie déjà avancée garde tout ouvert. Module de règles : aucun dessin importé. */
import * as V from "./socle.js";
/* clé, jour d'arrivée, pour qui (0 et 2 : tous, 1 : à deux, 3 : seul), phrase */
export const PAS = [
  ["equipes", 14, 0, "Nouvel écran : Équipes. Fatigue, absences et recrutements y sont réunis."],
  ["d:coups", 24, 1, "Nouveau : les coups. L'autre peut enquêter et remonter jusqu'à vous."],
  ["rival", 31, 3, "Nouvel écran : la clinique d'en face. Mille points par an se partagent entre elle et vous."],
  ["qualite", 38, 0, "Nouvel écran : Qualité. Trois événements qui se ressemblent permettent une analyse."],
  ["d:defis", 48, 2, "Nouveau : les défis. Trente jours, une mise, un seul gagnant."],
  ["ville", 56, 0, "Nouvel écran : Ville. Les habitants, les transports et le maire y ont leur place."],
  ["politique", 70, 0, "Nouvel écran : Politique. Vos alliés et vos adversaires votent vos réformes."],
  ["d:table", 82, 1, "Nouveau : la négociation. Tout s'échange, même un silence."],
];
const PAR = Object.fromEntries(PAS.map((p) => [p[0], p]));
const N = (E) => (E.nov ??= { v: E.t > 100 ? PAS.map((p) => p[0]) : [], n: {} });
export const ouvert = (E, k) => !PAR[k] || N(E).v.includes(k) || !!E.libre;
export const neuf = (E, k) => !!N(E).n[k];
/* un écran ouvert par un raccourci, une fiche ou une affaire est acquis */
export function vu(E, k) {
  const x = N(E);
  if (PAR[k] && !x.v.includes(k)) x.v.push(k);
  delete x.n[k];
}
export function passe(E) {
  const x = N(E),
    occ = E.cartes?.length || E.nuit || E.noir || E.inc;
  if (E.t < (x.t || 0)) return;
  const p = PAS.find((p) => !x.v.includes(p[0]) && E.t >= p[1] && (!p[2] || p[2] == 2 || (p[2] == 1) == !!E.duo));
  if (!p || (occ && E.t < p[1] + 10)) return;
  x.v.push(p[0]);
  x.n[p[0]] = 1;
  x.t = E.t + 5;
  E.ev.push(["dit", p[3]]);
}

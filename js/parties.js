/* Les emplacements de sauvegarde : cinq parties nommées, la partie automatique, et celle d'avant le dernier changement.
   Tout reste dans le navigateur de cet ordinateur. L'emplacement automatique n'écrase jamais les cinq autres. */
import { lit as lire, ecrit as pose, ote } from "./cles.js";
export const NB = 5,
  AUTO = "hopital-temps-reel",
  AVANT = "hopital-avant",
  INDEX = "hopital-cases";
const cle = (i) => (i == "avant" ? AVANT : `hopital-case-${i}`);
export const index = () => {
  try {
    return JSON.parse(lire(INDEX)) || {};
  } catch {
    return {};
  }
};
const note = (I) => pose(INDEX, JSON.stringify(I));
/* i : 1 à 5, ou "avant". Rend 1, ou 0 si le navigateur n'a plus de place : l'ancienne sauvegarde est alors conservée */
export function garde(i, data, info) {
  const I = index(),
    k = cle(i),
    v = lire(k);
  const ecrit = (inf) => {
    pose(k, data);
    note({ ...I, [i]: inf });
  };
  try {
    ecrit(info);
    return 1;
  } catch {}
  /* sans la photo, puis en revenant à ce qui existait */
  try {
    ecrit({ ...info, ph: null });
    return 1;
  } catch {}
  try {
    if (v) pose(k, v);
    else ote(k);
    note(I);
  } catch {}
  return 0;
}
export const ouvre = (i) => (index()[i] ? lire(cle(i)) : null);
export function renomme(i, nom) {
  const I = index();
  if (!I[i]) return;
  I[i].nom = nom;
  try {
    note(I);
  } catch {}
}
export function efface(i) {
  const I = index();
  delete I[i];
  try {
    ote(cle(i));
    note(I);
  } catch {}
}

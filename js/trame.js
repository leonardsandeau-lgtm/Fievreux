/* Le plan de la côte : où commence la ville, son relief, sa rue principale, les deux bouts de la ligne de chaque hôpital. Mesures communes au dessin (cite.js) et à la circulation (circulation.js). */
import { T as P } from "./moteur.js";

export const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const Z0 = 22 * P + 36.5;

export const RUE = 14;

export const C0 = 12.5 * P;

export const DU = 26 * P;

export const doux = (a, b, x) => {
  const t = lim((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const relief = (x, zr) =>
  doux(37, 72, zr) * 3.4 +
  doux(60, 100, zr) * (2.6 + 2.4 * Math.sin(x * 0.045 + 1) + 1.5 * Math.sin(x * 0.11 + zr * 0.06));
/* d'un bout à l'autre de la ligne de chaque hôpital */
export const bout = (duo, s) =>
  duo > 1
    ? [
        [C0 - 31, C0 + DU / 2],
        [C0 + 29, C0 + DU + 24],
        [C0 + DU + 29, C0 + 2 * DU + 31],
      ][s]
    : duo
      ? s
        ? [C0 + 29, C0 + DU + 31]
        : [C0 - 31, C0 + DU / 2]
      : [C0 - 50, C0 + 59.5];

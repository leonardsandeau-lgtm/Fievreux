/* Combien d'habitants comptent sur l'hôpital, et combien de lits ils remplissent.
   Le calcul suit les règles du moteur : les malades attendus chaque jour, leur parcours, la durée de leur séjour et les services ouverts. */
import { SERV, PAT, REPLI } from "./donnees.js";
import * as M from "./moteur.js";
const COUCHE = new Set(["med", "ger", "chir", "smr", "uhcd", "psy", "ped", "pal"]);
/* passages aux urgences pour un habitant en un an. France, 2023 : 20,9 millions de passages (DREES) pour 68 millions d'habitants */
const PASSAGE = 20.9 / 68.1;
export const habitants = (E) => Math.round((M.demandeAn(E) * 364) / PASSAGE / 1000) * 1000;
export const compte = (k) => COUCHE.has(k);
/* les lits occupés en moyenne, service par service. plus : un service supposé ouvert, pour juger un projet */
export function remplis(E, plus) {
  const a = (k) => k == plus || E.bats.some((b) => b.k == k && b.ok && !b.som),
    L = {},
    v = (k) => {
      const b = E.bats.find((b) => b.k == k && b.ok);
      return (
        (E.m?.los || 1) *
        (b?.chL || 1) *
        (b?.vit || 1) *
        (b?.vn || 1) *
        (b?.dl || 1) *
        (1 - 0.07 * Math.min(3, b?.arb || 0))
      );
    },
    tot = M.melange(E),
    S = tot.reduce((s, z) => s + z[1], 0),
    dem = M.demandeAn(E);
  const suit = (k, n) => {
    for (let [s, j, p = 1] of PAT[k].e) {
      n *= p;
      let f = 1;
      if (!a(s)) {
        const r = REPLI[s];
        if (!r || !a(r[0])) return;
        [s, f] = r;
      }
      if (COUCHE.has(s)) L[s] = (L[s] || 0) + n * j * f * v(s);
    }
  };
  for (const [k, p] of tot) suit(k, (dem * p) / S);
  for (const k in PAT)
    if (PAT[k].nv && a(PAT[k].nv.s)) suit(k, M.venues(E, k, 1) / (PAT[k].nv.m ? PAT[k].nv.m[M.mois(E)] : 1));
  for (const k in PAT)
    if (PAT[k].prog && a(PAT[k].e[0][0]))
      suit(
        k,
        ((PAT[k].prog * E.pop * (E.m?.prog || 1) * (E.m?.["p:" + k] || 1) * (E.fl?.prog ?? 100)) / 100) *
          (0.5 + E.conf.med / 100),
      );
  for (const k in L) L[k] = Math.round(L[k]);
  return L;
}

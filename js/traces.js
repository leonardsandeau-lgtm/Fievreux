/* Les traces des accords : ce qui a été signé, voté ou scellé, et qui mérite un objet sur le ponton (dessins : estacade.js). Liste courte, envoyée aux autres joueurs. */
import { DOSSIERS } from "./gens.js";
import { PACTES } from "./duo.js";
import * as TR from "./trio.js";
/* les dossiers votés qui ont un objet sur le ponton : la même liste que les dessins de estacade.js, vérifiée par les essais */
export const OBJETS = new Set(["unique", "poles", "creche", "visites", "parking", "gardes", "sieste"]);
/* ce qui est signé, dans l'ordre : accords entre maisons, dossiers votés, alliances. Chez un autre joueur, sa liste est reçue toute faite */
export const MAXT = 12;
export const traces = (E) => {
  if (E.vuP) return E.est || [];
  const L = [];
  TR.liens(E).forEach((d, i) => {
    for (const k in d.pac || {}) if (PACTES[k]) L.push({ k: "p_" + k, n: d.lui, i });
  });
  for (const z of E.coop || []) L.push({ k: z.k });
  for (const k in E.pol?.fait || {}) if (DOSSIERS[k] && !DOSSIERS[k].par && OBJETS.has(k)) L.push({ k: "d_" + k });
  return L.slice(0, MAXT);
};

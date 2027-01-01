/* ce qu'un joueur automatique fait de ses quartiers : les placer au mieux, les défendre, et recruter devant ceux des autres. t : tirage */
import * as RF from "../js/rapport.js";
import * as QA from "../js/quartiers.js";
import * as VO from "../js/voies.js";
import * as M from "../js/moteur.js";
import * as TJ from "../js/trajets.js";
export function quartiers(E, t = Math.random) {
  for (const p of [...RF.listeP(E)]) {
    if (!p.att) continue;
    let b = null,
      m = -1;
    for (let z = E.ile.z0; z < E.ile.z1 - 1; z++)
      for (let x = E.ile.x0; x < E.ile.x1 - 1; x++)
        if (RF.libreP(E, x, z)) {
          const n = p.n ? QA.lieu(E, p.k.slice(2), x, z).filter((l) => l.ok).length : 1;
          if (n > m) {
            m = n;
            b = [x, z];
          }
        }
    if (b) RF.placeP(E, p.id, ...b);
    else if (p.n && !p.anc) VO.annule(E, p.k.slice(2));
    else if (M.prixIle && M.peutPayer(E, M.prixIle(E) + 1500)) M.agranditIle?.(E);
  }
  for (const v in QA.QUA) {
    const p = QA.quartier(E, v);
    if (p?.ok && QA.etat(p) && t() < 0.3) QA.tenir(E, v) || QA.soutien(E, v);
    else if ((E.duo || E.riv) && t() < 0.01) QA.raid(E, v);
  }
  for (const n of TJ.KN) {
    if (E.tj?.b) TJ.ouvreRoute(E);
    if (TJ.etat(TJ.niveau(E, n)) && !TJ.fait(E, n) && t() < 0.05) {
      const L = Object.keys(TJ.AMEN).filter((k) => TJ.AMEN[k].n == n && !TJ.empeche(E, k));
      if (L.length) TJ.amenage(E, L[Math.floor(t() * L.length)]);
    }
  }
}

/* La clinique d'en face, une seule maison pour tout le jeu : la concurrence, la politique et les partenariats lisent le même état.
   Sa force (0 à 100) : à un joueur, celle du classement (E.riv.f) ; à plusieurs, E.cq.f. Son humeur : la relation avec Édouard de Kergoat. Ses urgences : E.voisinFerme.
   E.cq.ac : les partenaires qui ont signé avec elle. Réglages du jeu. */
import * as M from "./moteur.js";
const lim = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x)),
  K = (E) => (E.cq ??= { f: 50, ac: [] }),
  solo = (E) => !E.duo && !!E.riv;
export const force = (E) => Math.round(solo(E) ? lim(((E.riv.f - 0.6) / 0.8) * 100) : (E.cq?.f ?? 50));
export const renforce = (E, v) => {
  if (solo(E)) E.riv.f = Math.max(0.6, Math.min(1.4, E.riv.f + v * 0.008));
  else K(E).f = lim(K(E).f + v);
};
export const humeur = (E) => E.pol?.g?.kergoat?.r ?? 45;
export const fermee = (E) => !!E.voisinFerme;
export const elleA = (E) => E.cq?.ac || [];
/* les accords que vous avez avec elle */
export const avecElle = (E) => [
  ...(E.par?.L.some((p) => p.k == "jourc" && p.ok) ? ["la chirurgie d'un jour"] : []),
  ...(E.pol?.fait?.gardes ? ["les gardes"] : []),
];
/* les accords qui lui retirent des patients : elle les dispute */
export const PRISE = { ville: 10, avance: 8, tele: 6, ehpad: 4 };
/* la concurrence qu'elle vous fait, de 0 à 95 : votre succès, les années, sa force, son humeur, et ce que vous avez signé avec les autres ou avec elle */
export function cible(E, r = 0) {
  const h = humeur(E),
    s = (E.coop || []).reduce((s, z) => s + (PRISE[z.k] || 0), 0),
    v =
      (M.part(E) - 0.62) * 260 +
      6 * (M.annee(E) - 2) +
      (force(E) - 50) * 0.3 +
      (h <= 28 ? 10 : h >= 72 ? -10 : 0) +
      8 * elleA(E).length -
      r -
      s -
      (avecElle(E).includes("la chirurgie d'un jour") ? 40 : 0) -
      (E.pol?.fait?.gardes ? 10 : 0);
  return lim(fermee(E) ? v * 0.6 : v, 0, 95);
}
/* dispute-t-elle cet accord ? */
export const dispute = (E, k) => k in PRISE && (humeur(E) < 45 || force(E) > 58 || (E.gs?.n?.clin || 0) > 25);
export function prend(E, k) {
  const L = (K(E).ac ??= []);
  if (!L.includes(k)) L.push(k);
  renforce(E, 6);
}
export function rend(E, k) {
  if (!elleA(E).includes(k)) return 0;
  K(E).ac = elleA(E).filter((z) => z != k);
  renforce(E, -6);
  return 1;
}
/* son état, en clair. COOP vient de coop.js, pour ne pas importer en rond */
export function etat(E, COOP, n) {
  const f = force(E),
    h = Math.round(humeur(E)),
    L = elleA(E),
    A = avecElle(E);
  return `<h3>La clinique d'en face</h3><dl class="cq"><dt>Force</dt><dd>${f} sur 100</dd><dt>Relation avec son directeur</dt><dd>${h} sur 100</dd><dt>Urgences</dt><dd>${fermee(E) ? "fermées, leurs patients viennent chez vous" : "ouvertes"}</dd><dt>Patients d'un jour qu'elle vous prend</dt><dd>${Math.round(n * 0.3)} %</dd><dt>Accords avec vous</dt><dd>${A.length ? A.join(" et ") : "aucun"}</dd><dt>Partenaires passés chez elle</dt><dd>${L.length ? L.map((k) => COOP[k].p.replace(/^./, (c) => c.toLowerCase())).join(", ") : "aucun"}</dd></dl>`;
}

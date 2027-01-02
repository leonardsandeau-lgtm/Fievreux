/* Une mise à jour peut changer les règles d'une partie en cours. Elle le dit, et elle laisse le temps de s'adapter.
   E.rg : la version des règles que la partie connaît ; E.maj : ce qu'il reste à annoncer. */
export const REG = 23;
const ANCIEN = 120 /* en deçà, la partie commence à peine : rien à annoncer */,
  DUREE = 728;
export function reprise(E) {
  if ((E.rg || 0) >= REG) return;
  E.rg = REG;
  if (E.t < ANCIEN) return;
  /* la version 16 a ramené l'imagerie de cinq salles par niveau à trois : les anciens appareils restent, et s'arrêtent un à un en deux ans */
  let n = 0;
  for (const b of E.bats)
    if (b.k == "ima" && b.ok) {
      b.vx = { n: 2 * b.niv, t: E.t };
      n += b.vx.n;
    }
  E.maj = { n };
}
export const vieux = (E, b) => (b.vx ? Math.max(0, Math.ceil(b.vx.n * (1 - (E.t - b.vx.t) / DUREE) - 1e-9)) : 0);
/* chaque jour : un appareil qui s'arrête s'annonce huit semaines avant */
export function passe(E) {
  for (const b of E.bats) {
    if (!b.vx) continue;
    const v = (j) => Math.max(0, Math.ceil(b.vx.n * (1 - (E.t + j - b.vx.t) / DUREE) - 1e-9));
    if (v(56) < v(55) && v(55) > 0)
      E.ev.push([
        "dit",
        "Un ancien appareil d'imagerie s'arrête dans huit semaines. Agrandir l'imagerie compense la salle perdue.",
      ]);
    if (!v(0)) delete b.vx;
  }
}
/* la fiche montrée une fois, à la première ouverture */
export const fiche = (E, entete) =>
  entete("Ce qui change dans votre partie", "#152a63") +
  `<section>${E.maj.n ? `<h3>Imagerie</h3><p>Chaque niveau compte désormais trois salles au lieu de cinq. Vos ${E.maj.n} anciennes salles restent ouvertes et ferment une à une en deux ans. Agrandir l'imagerie les remplace.</p>` : ""}<h3>Transports</h3><p>Le bus, le tramway et le métro retirent davantage de voitures du pont.</p><h3>Confiance des habitants</h3><p>Files et transferts se jugent à la taille de l'hôpital : un grand hôpital n'est plus sanctionné pour son seul volume.</p><h3>Recettes</h3><p>L'écran Budget montre vos recettes semaine par semaine, et ce qui a changé quand elles baissent.</p><button class="bt j" data-x>Reprendre</button></section>`;

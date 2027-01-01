/* L'imagerie est partagée entre trois files : les urgences, les malades hospitalisés et les rendez-vous de la ville. Elle est donc presque toujours pleine.
   Les urgences passent une par une (moteur.js) ; les deux autres files sont comptées en examens, sans personnage sur la carte.
   b.salles : la fin de l'examen en cours dans chaque salle. Aucun hasard ici : à plusieurs, rien à accorder.
   E.img : h et v, examens en attente (hôpital, ville) ; sh et sv, examens faits par jour, lissés ; p, qui passe d'abord ; g, salle gardée ; r, demandes relues ; s, ouverture du soir */
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const DUR = 0.042,
  VAL = 0.07,
  SOIR = 90,
  GARDE = ["med", "ger", "chir", "rea", "uhcd", "mat", "ped", "smr"];
export const lit = (E) => (E.img ??= { h: 0, v: 0, sh: 0, sv: 0, p: 0, g: 0, r: 0, s: 0, dh: 0, dv: 0, ur: 0 });
const ou = (E, o) => E.bats.filter((b) => b.k == "ima" && !b.som && o.actif(E, b) && o.places(E, b) > 0);
/* ce qui arrive chaque jour. La ville demande moins quand l'attente est longue : chacun cherche ailleurs */
export const demandes = (E, I = lit(E)) => ({
  h: E.bats.reduce((s, b) => s + (GARDE.includes(b.k) ? b.occ * (b.k == "smr" ? 0.04 : 0.16) : 0), 0) * (I.r ? 0.8 : 1),
  v: ((31 * (E.pop || 1) * (E.tri || E.duo ? 0.9 : 1)) / (1 + I.dv / 24)) * (I.r ? 0.9 : 1),
});
export function pas(E, dt, o) {
  const B = ou(E, o),
    I = E.img;
  if (!B.length) {
    if (I) {
      I.dh = I.dv = I.h = I.v = I.ur = 0;
    }
    return;
  }
  lit(E);
  const J = E.img,
    D = demandes(E, J);
  J.h = Math.min(J.h + D.h * dt, 400);
  J.v = Math.min(J.v + D.v * dt, 900);
  for (const b of B) {
    const n = o.places(E, b),
      F = (b.salles || []).slice(0, n);
    while (F.length < n) F.push(0);
    /* le soir : un examen en plus sur quatre */ const d =
        DUR * (1 + Math.max(0, b.fat - 55) * 0.006) * (J.s ? 0.78 : 1) * (E.m?.dima || 1),
      garde = J.g && n > 1 ? 1 : 0;
    for (;;) {
      const L = F.map((f, i) => [f, i]).filter((z) => z[0] <= E.t);
      if (L.length <= garde || (J.h < 1 && J.v < 1)) break;
      const H = J.h * (J.p == 1 ? 99 : J.p == 2 ? 0.05 : 6),
        q = J.h >= 1 && (J.v < 1 || H >= J.v) ? "h" : "v";
      J[q]--;
      F[L[0][1]] = E.t + d;
      J["f" + q] = (J["f" + q] || 0) + 1;
      if (q == "v") {
        b.c.rec += VAL;
        E.an.rec += VAL;
        E.argent += VAL;
        E.an.imgV = (E.an.imgV || 0) + 1;
      }
    }
    b.salles = F;
  }
}
/* une fois par jour : les délais, et leurs effets */
export function jour(E, o) {
  const J = E.img;
  if (!J) return;
  for (const [q, s, d] of [
    ["fh", "sh", "dh"],
    ["fv", "sv", "dv"],
  ]) {
    J[s] += ((J[q] || 0) - J[s]) * 0.12;
    J[q] = 0;
    const c = J[q[1]];
    J[d] = c < 1 ? 0 : Math.min(90, c / Math.max(0.4, J[s]));
  }
  const B = ou(E, o);
  if (J.s && B.length) {
    const c = (SOIR / 364) * B.length;
    E.an.pers += c;
    E.argent -= c;
    for (const b of B) b.fat = Math.min(100, b.fat + 0.35);
  }
}
/* l'attente d'un scanner allonge le séjour, 8 % au plus */
export const sejour = (E) => (E.img ? 1 + lim((E.img.dh - 0.5) * 0.02, 0, 0.08) : 1);
export const usagers = (E) => (E.img ? -lim((E.img.dv - 10) * 0.12, 0, 5) : 0);
export const medecins = (E) => (E.img ? -(E.img.r ? 2 : 0) - lim((E.img.dh - 1) * 0.8, 0, 4) : 0);
export const occupe = (E, b, n) =>
  n ? Math.min(1, (b.salles || []).slice(0, n).filter((f) => f > E.t).length / n) : 0;
const j = (n) => (n < 1 ? "le jour même" : `${Math.round(n)} jour${n >= 1.5 ? "s" : ""}`);
export const PASSE = ["Selon l'attente", "Les hospitalisés", "Les rendez-vous"];
const X = [
  "Un hospitalisé compte comme six rendez-vous.",
  "Les séjours raccourcissent. La ville attend davantage.",
  "Plus de recettes. Les hospitalisés attendent dans leur lit.",
];
export function fiche(E, b, eur) {
  const J = lit(E),
    s = Math.round(E.an.imgV || 0);
  return `<section><h3>Attente pour un examen</h3><dl class="cq gros"><dt>Malades hospitalisés</dt><dd class="${J.dh > 2 ? "m" : ""}">${j(J.dh)}</dd><dt>Rendez-vous en ville</dt><dd class="${J.dv > 21 ? "m" : ""}">${j(J.dv)}</dd></dl><p>${J.dh > 1 ? `Attendre un scanner allonge les séjours de ${Math.round((sejour(E) - 1) * 100)} %. ` : ""}Les urgences prennent la première salle libre.</p>${s ? `<p>${s} rendez-vous cette année, ${eur(s * VAL)} de recettes.</p>` : ""}</section>
 <section><h3>Qui passe d'abord, après les urgences ?</h3><div class="sg">${PASSE.map((t, i) => `<button data-img="p:${i}" aria-pressed="${J.p == i}">${t}</button>`).join("")}</div><p>${X[J.p]}</p>${[
   [
     "g",
     "Garder une salle libre pour les urgences",
     "Elles attendent moins. Un tiers des appareils sert moins souvent.",
   ],
   [
     "r",
     "Faire relire chaque demande par un radiologue",
     "Un examen sur cinq évité pour les hospitalisés. Confiance des médecins −2.",
   ],
   ["s", "Ouvrir le soir et le samedi", `Un quart d'examens en plus. ${eur(SOIR)} par an, et l'équipe se fatigue.`],
 ]
   .map(
     ([k, t, x]) =>
       `<button class="bt ch g" data-img="${k}:${J[k] ? 0 : 1}" aria-pressed="${!!J[k]}">${t}<small>${x}</small></button>`,
   )
   .join(
     "",
   )}<p>Au 1er janvier 2024, 48 % des postes de radiologue hospitalier étaient vacants en France (Igas).</p></section>`;
}
export function regle(E, s) {
  const [k, v] = s.split(":");
  if ("pgrs".includes(k)) lit(E)[k] = Math.max(0, Math.min(2, +v || 0));
}

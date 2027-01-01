/* La partie à trois : trois hôpitaux sur une même terre, un par ordinateur. Chacun garde avec chacun des deux autres le même lien qu'à deux :
   accords, coups, dettes, défis, affaires. E.tri.L contient ces deux liens, E.tri.c ce qui n'existe qu'une fois pour le joueur : influence, surveillance, quartiers, mises.
   E.duo montre toujours le lien que l'on regarde (E.tri.f) : les règles écrites pour deux servent donc à trois sans copie.
   Ce fichier n'importe rien : tous les autres peuvent s'en servir. */
/* ce qui appartient au joueur, et pas à l'un de ses deux rivaux */
const COMMUN = [
  "id",
  "v60",
  "moi",
  "hM",
  "hV",
  "J",
  "der",
  "bo",
  "pen",
  "vig",
  "prud",
  "gar",
  "acc",
  "pt",
  "rc",
  "vus",
  "scan",
  "tut",
  "tr0",
  "cli",
  "q",
  "qJ",
  "qT",
  "qo",
  "qh",
  "tq",
  "pro",
  "proX",
  "per",
  "chu",
  "vuM",
  "cof",
  "vo",
  "voJ",
  "dq2",
  "soA",
  "sou",
  "camp",
  "moiS",
  "rg",
  "rgJ",
  "amb",
  "ambA",
  "aw",
  "av2",
  "susp",
  "regA",
  "reprise",
  "pal",
  "anJ",
  "ap",
  "apT",
  "apJ",
  "off",
  "gag",
  "gn",
  "gnS",
  "un",
  "ripK",
  "reb",
  "titu",
  "sa",
  "saM",
  "saL",
  "en",
  "enI",
  "enP",
  "enR",
  "mjT",
  "haT",
  "figT",
  "csV",
  "csA",
  "cuS",
  "repA",
  "repi",
  "sansS",
  "pl",
  "enC",
  "coT",
  "af",
  "afN",
  "mj",
  "mjI",
  "mjR",
  "mjP",
  "mjG",
  "mjL",
  "cs",
  "csQ",
  "ruT",
  "basT",
  "tetT",
  "tete",
  "men",
  "leu",
  "nwR",
];
const pose = (o, k, get, set) => Object.defineProperty(o, k, { get, set, enumerable: false, configurable: true });
/* à refaire après chaque ouverture : rien de tout cela n'est enregistré */
export function relie(E) {
  const t = E.tri;
  if (!t) return E;
  for (const d of t.L)
    for (const k of COMMUN) {
      if (Object.prototype.propertyIsEnumerable.call(d, k)) {
        if (t.c[k] === undefined) t.c[k] = d[k];
        delete d[k];
      }
      pose(
        d,
        k,
        () => t.c[k],
        (v) => {
          t.c[k] = v;
        },
      );
    }
  pose(E, "duo", () => t.L[t.f]);
  return E;
}
export const fonde = (E, moi, c, L) => {
  E.tri = { moi, f: 0, c, L };
  return relie(E);
};
/* tous les liens : deux à trois, un seul à deux ou seul */
export const liens = (E) => (E.tri ? E.tri.L : E.duo ? [E.duo] : E.riv ? [E.riv] : []);
/* faire quelque chose en regardant un lien, puis revenir */
export function avec(E, i, f) {
  const t = E.tri;
  if (!t || i == null || i < 0) return f(E);
  const a = t.f;
  t.f = i;
  try {
    return f(E);
  } finally {
    t.f = a;
  }
}
export const chacun = (E, f) => {
  if (!E.tri) return f(E, 0);
  for (let i = 0; i < E.tri.L.length; i++) avec(E, i, () => f(E, i));
};
export const regarde = (E, i) => {
  if (E.tri && E.tri.L[i]) E.tri.f = i;
};
/* le lien avec le joueur numéro k, de 0 à 2 */
export const lienDe = (E, k) => (E.tri ? E.tri.L.findIndex((d) => d.k == k) : 0);
/* le numéro du joueur, et celui du rival regardé */
export const moi = (E) => (E.tri ? E.tri.moi : E.duo && !E.duo.hote ? 1 : 0);
export const lui = (E) => (E.tri ? E.duo.k : 1 - moi(E));
export const nombre = (E) => (E.tri ? 3 : E.duo ? 2 : 1);
/* une seule machine tient le marteau, le calendrier des curiosités et les élections */
export const chef = (E) => (E.tri ? E.tri.moi == 0 : !!E.duo?.hote);
/* entre trois valeurs égales : un ordre tiré une fois pour toutes, le même sur les trois écrans */
export const ordre = (E, k, tirage) => (k + Math.floor(tirage * 3)) % 3;
/* les trois couples : 0 et 1, 0 et 2, 1 et 2 */
export const couple = (E) => (E.tri ? E.tri.moi + E.duo.k - 1 : 0);
export const nomDe = (E, k) => (k == moi(E) ? E.duo.moi : (E.tri ? E.tri.L.find((d) => d.k == k) : E.duo)?.lui || "");
export const hopDe = (E, k) => (k == moi(E) ? E.duo.hM : (E.tri ? E.tri.L.find((d) => d.k == k) : E.duo)?.hL || "");
/* une graine privée, propre au joueur et au rival regardé */
export const graine = (E) => (E.tri ? `t${E.tri.moi}${E.duo.k}_` : E.duo ? E.duo.hote : E.riv?.hote);
/* le rival le mieux placé : celui que l'on vise quand une règle doit choisir à la place du joueur */
export const principal = (E) => {
  if (!E.tri) return 0;
  const L = E.tri.L;
  return (L[1].ec || 0) > (L[0].ec || 0) ? 1 : 0;
};
export const dernier = (E) => (E.tri ? 1 - principal(E) : 0);
/* vrai une fois sur trois situations : chaque couple a son tour, et personne n'attend plus d'un tour */
export const tourDe = (E, n) => !E.tri || ((n % 3) + 3) % 3 == couple(E);
/* « Jules et Theo » */
export const eux = (E) =>
  liens(E)
    .map((d) => d.lui)
    .join(" et ");
/* le classement entre les trois : du meilleur au moins bon. f(k) rend la valeur du joueur k. À égalité, l'ordre tiré t départage, le même sur les trois écrans */
export const rangs = (E, f, t = 0) => {
  const n = nombre(E),
    o = (k) => (n == 3 ? ordre(E, k, t) : (k + (t < 0.5 ? 0 : 1)) % 2);
  return Array.from({ length: n }, (_, k) => ({ k, v: f(k), l: k == moi(E) ? -1 : lienDe(E, k) })).sort(
    (a, b) => b.v - a.v || o(a.k) - o(b.k),
  );
};
export const mot = (E, deux, trois) => (E.tri ? trois : deux);

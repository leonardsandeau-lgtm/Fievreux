/* Les mouvements de population : les événements tirés au sort et leur effet sur le nombre d'habitants. Calcul pur, à partir du grain de la partie et de E.vi.X.
   Ce que l'hôpital peut en faire est dans demo.js. Bornes promises à Léonard : 6 % au plus pour un événement, 12 % pour une épidémie très mal tenue, jamais moins de 70 % de la population de départ. */
import * as V from "./socle.js";

const AN = 364;

const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

const doux = (x) => {
  x = lim(x);
  return x * x * (3 - 2 * x);
};
export const PLANCHER = 0.7;
/* v : part des habitants, d : jours pour que l'effet soit complet, c : la carte qui permet d'agir, te : territoires où cela n'a pas de sens */
export const EVEN = {
  chantier: {
    v: 0.055,
    d: 200,
    t: "Le chantier naval décroche une commande",
    x: "Quatre bateaux à construire. Les soudeurs arrivent avec leur famille, et cherchent tous un trois-pièces.",
    te: ["campagne"],
  },
  fromage: {
    v: 0.05,
    d: 180,
    t: "La laiterie ouvre une seconde cave",
    x: "Le fromage du pays se vend jusqu'à l'étranger. On embauche, et on aère.",
    te: ["ville", "metropole"],
  },
  usine: {
    v: -0.055,
    d: 220,
    t: "La conserverie ferme",
    x: "Trois cents emplois disparaissent. Des familles préparent leur départ.",
    c: "dm_usine",
  },
  teletravail: {
    v: 0.04,
    d: 240,
    t: "Des citadins s'installent pour la vue",
    x: "Ils travaillent depuis leur cuisine. La boulangerie vend désormais du lait d'avoine.",
  },
  serie: {
    v: 0.03,
    d: 150,
    t: "Une série policière est tournée au port",
    x: "Onze meurtres par saison, tous au même endroit. Les visiteurs trouvent la ville charmante, et certains restent.",
  },
  loyers: {
    v: -0.04,
    d: 220,
    t: "Les loyers s'envolent",
    x: "Les locations de vacances remplacent les locations tout court. De jeunes ménages partent plus loin.",
    c: "dm_loyers",
  },
  ecoleing: {
    v: 0.045,
    d: 200,
    t: "Une école d'ingénieurs ouvre une antenne",
    x: "Cent quatre-vingts étudiants. Le baby-foot du café du port est réservé jusqu'en mars.",
    te: ["campagne"],
  },
  collegef: {
    v: -0.03,
    d: 200,
    t: "Le collège perd une classe par niveau",
    x: "Des parents préfèrent habiter près d'un établissement qui a encore un professeur d'allemand.",
  },
  retraites: {
    v: 0.035,
    d: 240,
    t: "Un magazine classe la ville « où vieillir heureux »",
    x: "Le téléphone de l'office de tourisme sonne sans arrêt. Il faut parler plus fort.",
  },
  caserne: {
    v: 0.03,
    d: 160,
    t: "Le centre de secours s'agrandit",
    x: "Trente pompiers de plus, avec leurs familles. Le bal de juillet promet d'être complet.",
  },
  tempete: {
    v: -0.035,
    d: 90,
    t: "Une tempête abîme le front de mer",
    x: "Cent vingt logements à réparer. Personne n'est blessé. Les habitants relogés ne reviendront pas tous.",
  },
  logements: {
    v: 0.05,
    d: 200,
    t: "La mairie livre deux cents logements",
    x: "Balcons, local à vélos, et une liste d'attente de six cents noms.",
  },
  odeur: {
    v: -0.025,
    d: 120,
    t: "Les algues s'accumulent sur la plage",
    x: "L'odeur atteint la mairie, qui découvre l'urgence du dossier. Des vacanciers rendent leurs clés.",
  },
  ferry: {
    v: 0.04,
    d: 180,
    t: "Une ligne de ferry s'arrête ici",
    x: "Deux traversées par jour. Des saisonniers posent leur valise et oublient de repartir.",
  },
  banque: {
    v: -0.03,
    d: 180,
    t: "Une administration déménage ses bureaux",
    x: "Cent dix agents mutés à trois heures de route. Le restaurant d'en face supprime le plat du jour.",
    te: ["campagne"],
    c: "dm_bureaux",
  },
  marais: {
    v: 0.035,
    d: 180,
    t: "Les maraîchers manquent de bras",
    x: "Quatre exploitations recrutent et logent. L'école du village rouvre une classe.",
    te: ["metropole"],
  },
  vieux: {
    v: -0.03,
    d: 240,
    t: "Les jeunes partent étudier ailleurs",
    x: "Il y a plus de départs que d'arrivées à la gare routière. Les parents gardent les chambres intactes.",
  },
};

export const R = (E) => (E.vi?.X || []).filter((x) => x.k == "ryt");
/* le jour où la partie est passée à la croissance rapide : le premier jour pour une nouvelle partie, le jour de la reprise pour une ancienne */
export const debut = (E) => {
  const L = R(E);
  return L.length ? Math.min(...L.map((x) => x.j)) : Infinity;
};
const CA = new WeakMap();
/* les événements jusqu'au jour j */
export function evenements(E, j = E.t) {
  const j0 = debut(E);
  if (j0 == Infinity) return [];
  const ter = E.vi?.ter || "ville",
    n = Math.max(0, Math.ceil((j - j0) / 118)),
    k = [j0, n, ter, E.grain].join();
  let c = CA.get(E);
  if (c?.k != k) {
    const K = Object.keys(EVEN).filter((z) => !EVEN[z].te?.includes(ter)),
      L = [];
    for (let i = 0; i < n; i++) {
      const cy = Math.floor(i / K.length),
        O = [...K].sort((a, b) => V.de1(E, `dm${cy}${a}`) - V.de1(E, `dm${cy}${b}`)),
        e = O[i % K.length];
      L.push({ e, i, j: j0 + 95 + i * 118 + Math.floor(V.de1(E, "dj" + i) * 62), v: EVEN[e].v, d: EVEN[e].d });
    }
    CA.set(E, (c = { k, L }));
  }
  return c.L.filter((z) => z.j <= j);
}
/* ce que chaque hôpital a fait gagner ou perdre à la ville. À deux, chacun pèse la moitié */
export const POP = (E) => (E.vi?.X || []).filter((x) => x.k == "pop");
export const poids = (E) => (E.tri ? 0.34 : E.duo ? 0.5 : 1);
/* tout ce qui a joué, du plus récent au plus ancien */
export const causes = (E, j = E.t) =>
  [
    ...evenements(E, j).map((z) => ({ j: z.j, v: z.v, d: z.d, t: EVEN[z.e].t })),
    ...POP(E)
      .filter((x) => x.j <= j)
      .map((x) => ({ j: x.j, v: x.v, d: x.d, t: x.t, s: x.s, c: x.c })),
  ].sort((a, b) => b.j - a.j);
/* le facteur appliqué à la population au jour t */
export const facteur = (E, t = E.t) => causes(E, t).reduce((p, z) => p * (1 + z.v * doux((t - z.j) / z.d)), 1);
export const sain = (x) =>
  x.k != "pop" || (Math.abs(x.v) <= 0.12 && x.d > 0 && typeof x.t == "string" && x.t.length < 90);

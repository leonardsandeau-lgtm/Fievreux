/* Les cinq circuits qui font tourner l'hôpital : brancardage, médicaments, linge, repas, déchets.
   Chacun demande du temps d'agents, d'après les lits occupés et les distances mesurées sur la vraie carte (js/reseau.js). Une seule équipe de transport se partage entre les cinq.
   Point neutre : l'équipe comprise dans le budget suffit à un hôpital ramassé, sans organisation particulière. Ni gain ni perte.
   Faits : liaison chaude à 63 °C au moins, liaison froide à 3 °C au plus (arrêté du 21 décembre 2009) ; déchets à risque infectieux gardés 72 heures au plus au-delà de 100 kg par semaine
   (arrêté du 7 septembre 1999, art. 2) ; délivrance nominative pour 26 % des lits en 2008 (Igas, Le circuit du médicament à l'hôpital, 2011) ; 129 g et 0,77 € jetés par repas (UE 24.03).
   Temps par trajet, coûts et effets : réglages du jeu. Aucun hasard ici : à plusieurs, rien à accorder.
   E.lg : o, l'organisation de chaque circuit ; h, ses heures ; d, sa priorité ; plus, agents ajoutés ou retirés ; p, part faite à l'heure ; r, retard accumulé en jours */
import { SERV } from "./donnees.js";
import * as IG from "./imagerie.js";
import { aLocal, circuits, net, regl, vu } from "./reseau.js";
import { apprends, conf } from "./socle.js";

const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const AGENT = 38,
  CASE = 0.2 /* minutes pour une case de 12 m */,
  PRES = (k) => (k == "bra" ? 2.5 : 9) /* la distance d'un hôpital ramassé, en cases */,
  UTILE = 262; /* minutes utiles par agent et par jour, repos et congés compris */

/* loc : le local du niveau -1 d'où le circuit part. part : sa part des chariots. Les heures ne se règlent que pour ce qui peut attendre */
export const CIRC = {
  bra: { nom: "Brancardage", c: "#004488", part: 0 },
  rep: { nom: "Repas", c: "#dd7a33", part: 0.42, loc: "cui" },
  med: { nom: "Médicaments", c: "#c22d25", part: 0.14, h: 1 },
  lin: { nom: "Linge propre", c: "#8fb8dc", part: 0.24, loc: "lin", h: 1 },
  dec: { nom: "Sale et déchets", c: "#6f6d66", part: 0.2, loc: "dec", h: 1 },
};
export const CLES = Object.keys(CIRC);
/* [nom, ce que cela change]. Le premier choix est toujours le point neutre */
export const ORGA = {
  bra: [
    ["Chaque service appelle", "Simple. Un trajet sur trois se fait à vide."],
    ["Une régulation pour tous", "Un quart de temps gagné. 55 000 € par an."],
    [
      "Une équipe réservée au plateau technique",
      "L'imagerie et le bloc n'attendent plus. Les autres services attendent davantage.",
    ],
  ],
  rep: [
    ["Liaison chaude", "Le plat part chaud et doit arriver à 63 °C. Plus la cuisine est loin, plus il refroidit."],
    [
      "Liaison froide",
      "Livré à 3 °C, réchauffé dans le service. La distance ne compte plus. 60 000 € par an, et un goût moins apprécié.",
    ],
    [
      "Menu choisi la veille",
      "Quatre plateaux gaspillés sur dix en moins. 18 000 € par an pour prendre les commandes.",
    ],
  ],
  med: [
    ["Une dotation par service", "L'armoire est remplie une fois par semaine. Rapide, peu contrôlé."],
    [
      "Une dose au nom de chaque malade",
      "Un préparateur vérifie chaque ordonnance. Événements indésirables −6 %, mais trois fois plus de travail.",
    ],
    ["Des armoires sécurisées", "Elles s'ouvrent par badge et comptent leur stock. Moins de trajets. 70 000 € par an."],
  ],
  lin: [
    ["Un stock fixe par service", "Trop certains jours, pas assez d'autres."],
    ["Une livraison selon le besoin", "Moins de linge loué. Il faut compter chaque jour."],
    ["Des chariots fermés", "En attendant deux galeries : un croisement compte moitié moins. 45 000 € par an."],
  ],
  dec: [
    ["Deux passages par jour", "Rien ne s'accumule."],
    ["Un seul passage", "Moitié moins de trajets. Les sacs attendent près des soins."],
    [
      "Un tri contrôlé dans les services",
      "Moins de déchets à risque, qui coûtent plus cher à détruire. Il faut vérifier les sacs.",
    ],
  ],
};
/* [nom, gêne pour les malades, coût par circuit déplacé] */
export const HEURES = [
  ["Toute la journée", 1, 0],
  ["5 h à 7 h", 0.35, 20],
  ["7 h à 11 h", 1.5, 0],
  ["14 h à 18 h", 0.8, 0],
  ["La nuit", 0.1, 48],
];
export const PRIO = ["Après les autres", "Normale", "D'abord"];
const POIDS = [0.55, 1, 1.7];

const neuf = () => ({
  o: {},
  h: {},
  d: {},
  plus: 0,
  p: Object.fromEntries(CLES.map((k) => [k, 1])),
  r: { lin: 0, dec: 0 },
});
export const actif = (E) => !!E.lg;
export const orga = (E, k) => E.lg?.o[k] || 0;
export const heure = (E, k) => E.lg?.h[k] || 0;
const ouverts = (E) => E.bats.filter((b) => b.ok && !b.som && b.k != "arb");
const lits = (E) => ouverts(E).reduce((s, b) => s + (SERV[b.k].lits && SERV[b.k].g == "soin" ? b.occ : 0), 0);

/* ---------- le travail à faire */
/* la distance moyenne de chaque circuit, en cases, d'après les trajets dessinés sur la carte */
export function distances(E) {
  const S = Object.fromEntries(CLES.map((k) => [k, [0, 0]]));
  for (const r of net(E).RT) {
    if (r.t == "pat") {
      if (typeof r.a == "number" && typeof r.b == "number") {
        S.bra[0] += r.v * r.c.length;
        S.bra[1] += r.v;
      }
    } else if (r.t == "logi" && r.qs)
      for (const [k, v] of r.qs) {
        S[k][0] += v * r.c.length;
        S[k][1] += v;
      }
  }
  return Object.fromEntries(CLES.map((k) => [k, S[k][1] ? S[k][0] / S[k][1] : PRES(k)]));
}
/* malades conduits d'un service à l'autre, chaque jour : ceux de la carte, et les hospitalisés attendus à l'imagerie */
export function transports(E) {
  let v = 0;
  for (const r of net(E).RT) if (r.t == "pat" && typeof r.a == "number" && typeof r.b == "number") v += r.v;
  return v + (E.img ? IG.demandes(E).h * 2 : 0);
}
/* minutes d'agent par jour, pour une organisation et des distances données */
function minutes(E, o, d) {
  const n = lits(E),
    s = ouverts(E).filter((b) => SERV[b.k].lits).length,
    t = transports(E),
    va = (k) => d[k] * CASE * 2;
  return {
    bra: t * (14 + va("bra")) * [1, 0.75, 1][o("bra")],
    rep: n * 3.2 + Math.ceil(n / 20 + s) * 3 * (4 + va("rep")) * (o("rep") == 1 ? 0.7 : 1),
    med: n * [0.9, 2.9, 0.5][o("med")] + s * (4 + va("med")) * [1, 1.4, 0.6][o("med")],
    lin: n * [1.4, 1.8, 1.4][o("lin")] + s * 2 * (5 + va("lin")),
    dec: n * [0.6, 0.6, 1][o("dec")] + s * [2, 1, 2][o("dec")] * (6 + va("dec")),
  };
}
const som = (o) => CLES.reduce((s, k) => s + o[k], 0);
export const besoins = (E) => {
  const m = minutes(E, (k) => orga(E, k), distances(E));
  for (const k of CLES) m[k] /= UTILE;
  return m;
};
/* l'équipe comprise dans le budget de fonctionnement. Elle grandit moins vite que l'hôpital : au-delà de 70 malades couchés, c'est l'organisation qui fait la différence */
export const compris = (E) =>
  Math.max(
    2,
    Math.ceil(
      (som(minutes(E, () => 0, Object.fromEntries(CLES.map((k) => [k, PRES(k)])))) / UTILE) *
        (1 - 0.16 * lim((lits(E) - 70) / 180, 0, 1)),
    ),
  );
export const equipe = (E) => Math.max(1, compris(E) + (E.lg?.plus || 0));
/* la journée en six créneaux : 5 h, 7 h, 11 h, 14 h, 18 h, nuit */
const JOURNEE = [0.1, 0.26, 0.2, 0.26, 0.14, 0.04],
  PRESENCE = [0.05, 0.29, 0.25, 0.21, 0.17, 0.03],
  CRENEAU = [0, 0, 1, 3, 5];
/* la part du travail de chaque circuit dans chaque créneau. Brancards et repas suivent les malades, le reste se règle */
export function profil(E, k) {
  if (k == "bra") return [0.04, 0.34, 0.2, 0.28, 0.1, 0.04];
  if (k == "rep") return orga(E, "rep") == 1 ? [0, 0, 0, 0, 0, 1] : [0, 0.33, 0.36, 0, 0.31, 0];
  const h = heure(E, k);
  return h ? JOURNEE.map((_, i) => +(i == CRENEAU[h])) : JOURNEE;
}
/* à l'aube et la nuit, les heures payées en plus amènent leurs propres bras */
const paye = (E, k, i) => (i == 0 || i == 5) && (k == "rep" ? orga(E, "rep") == 1 : CIRC[k].h && heure(E, k));
export function creneaux(E, B = besoins(E)) {
  const n = equipe(E);
  return PRESENCE.map((c, i) => {
    let b = 0,
      q = c * n;
    const L = {};
    for (const k of CLES) {
      L[k] = B[k] * profil(E, k)[i];
      b += L[k];
      if (paye(E, k, i)) q += L[k];
    }
    return { b, q, L, manque: Math.max(0, Math.ceil(((b - q) / (c * n)) * n - 0.85)) };
  });
}
/* dans chaque créneau, l'équipe se répartit selon le travail et vos priorités. Au-delà de 1, le circuit a de l'avance, et le reste profite aux autres */
export function partage(E, B = besoins(E)) {
  const P = Object.fromEntries(CLES.map((k) => [k, 0]));
  for (const [i, c] of creneaux(E, B).entries()) {
    const f = (l, k) => Math.min(1.15, l * POIDS[E.lg?.d[k] ?? 1]);
    let a = 0,
      b = 6;
    for (let t = 0; t < 20; t++) {
      const l = (a + b) / 2;
      if (CLES.reduce((s, k) => s + f(l, k) * c.L[k], 0) > c.q) b = l;
      else a = l;
    }
    for (const k of CLES) P[k] += profil(E, k)[i] * f(a, k);
  }
  return P;
}

/* ---------- ce que le réseau lit */
circuits.parts = (E) =>
  E.lg ? CLES.filter((k) => CIRC[k].part).map((k) => [k, CIRC[k].part, CIRC[k].loc, gene(E, k)]) : null;
/* un repas froid peut être livré la veille au soir : il ne croise presque plus personne */
const gene = (E, k) => (k == "rep" ? (orga(E, "rep") == 1 ? 0.35 : 1) : HEURES[heure(E, k)][1]);

/* ---------- propre et sale ne se croisent pas */
/* mesuré sur les vrais trajets : la part du propre qui passe là où passe le sale, et aux mêmes heures. 0 : jamais. 0,5 : le point neutre. 1 : toujours */
export function croisement(E) {
  if (!E.lg) return 0.5;
  const d = heure(E, "dec"),
    l = heure(E, "lin"),
    m = heure(E, "med");
  let v = 0;
  for (const [h, p] of [
    [l, 0.5],
    [m, 0.2],
    [2, 0.3] /* le petit déjeuner */,
  ])
    v += p * (h == d && h ? 1 : !h || !d ? 0.5 : 0);
  return v * net(E).st.cr * (orga(E, "lin") == 2 ? 0.5 : 1);
}
/* ce que le croisement ajoute aux événements indésirables, face à deux circuits séparés */
export const surcroit = (E) => Math.round((croisement(E) * 0.24 * 100) / 0.88);
/* la part des repas qui arrivent trop froids */
export const tiedes = (E, D = distances(E)) =>
  orga(E, "rep") == 1 || aLocal(E, "cui")
    ? 0
    : lim((D.rep - 14) * 0.022 + (1 - Math.min(1, E.lg?.p.rep ?? 1)) * 0.6, 0, 0.7);
export const gaspille = (E) => (lits(E) * 2 * 364 * 0.77) / 1000;

/* ---------- les effets */
export function couts(E) {
  const n = lits(E),
    o = (k) => orga(E, k);
  let c = (E.lg.plus || 0) * AGENT;
  for (const k of CLES) if (CIRC[k].h) c += HEURES[heure(E, k)][2];
  c +=
    [0, 55, 0][o("bra")] + [0, 60, 18][o("rep")] + [0, 0, 70][o("med")] + [0, 0, 15][o("dec")] + [0, 0, 45][o("lin")];
  c -= [0, 0.4, 0][o("lin")] * n + [0, 0, 0.35][o("dec")] * n + (o("rep") == 2 ? 0.4 * gaspille(E) : 0);
  return c;
}
export function modifs(E) {
  if (!E.lg || !vu(E, "logi")) return [];
  const m = [],
    L = E.lg,
    q = (k) => 1 - L.p[k] /* retard, négatif si le circuit a de l'avance */,
    p = (cle, v) => m.push({ cle, v }),
    pl = orga(E, "bra") == 2 ? Math.min(0, q("bra") - 0.3) : q("bra"),
    au = orga(E, "bra") == 2 ? q("bra") + 0.12 : q("bra");
  p("los", 1 + 0.07 * au + 0.03 * q("med"));
  p("dima", 1 + 0.35 * pl);
  p("dbloc", 1 + 0.18 * pl);
  p(
    "ei",
    (1 + 0.35 * q("med")) *
      [1, 0.94, 0.98][orga(E, "med")] *
      (1 + 0.24 * (croisement(E) - 0.5)) *
      (1 + 0.03 * Math.min(5, L.r.dec)) *
      (orga(E, "dec") == 1 ? 1.03 : 1),
  );
  p("fat", 6 * q("lin") + 3 * q("bra") - (orga(E, "med") == 2 ? 0.6 : 0));
  p("usa", -5 * q("rep") - 6 * tiedes(E) - 2 * q("lin") - (orga(E, "rep") == 1 ? 1 : 0));
  p("dot", -couts(E));
  return m;
}
/* chaque jour : la ponctualité rejoint peu à peu ce que l'équipe permet, et ce qui n'est pas ramassé s'entasse */
export function passe(E) {
  if (!vu(E, "logi")) return;
  if (!E.lg) {
    E.lg = neuf();
    E.netV = (E.netV || 0) + 1;
    /* les parties commencées avant gardent leurs heures de livraison */
    const F = regl(E),
      h = [0, 1, 4][F.liv] || 0;
    if (h) {
      for (const k of ["med", "lin", "dec"]) E.lg.h[k] = h;
      F.liv = 0;
    }
    E.netV = (E.netV || 0) + 1;
  }
  const L = E.lg,
    r = partage(E);
  for (const k of CLES) L.p[k] += (r[k] - L.p[k]) * 0.14;
  for (const k of ["lin", "dec"]) L.r[k] = lim(L.r[k] + (L.p[k] < 0.93 ? 1 - L.p[k] : -0.35), 0, 7);
  if (L.r.dec > 3.2 && !(E.t < L.ins)) {
    L.ins = E.t + 120;
    conf(E, "tut", -2);
    conf(E, "soi", -1);
    apprends(E, "dasri");
    E.ev.push([
      "dit",
      "L'ARS a trouvé des déchets à risque infectieux vieux de plus de 72 heures. Elle demande un ramassage à l'heure.",
    ]);
  }
  if (L.p.bra < 0.8) apprends(E, "brancard");
  if (tiedes(E) > 0.2) apprends(E, "plateau");
}
/* ce qui s'entasse devant les services, pour la carte : de 0 à 4 sacs par porte */
export const tas = (E) => (E.lg ? [Math.min(4, Math.round(E.lg.r.lin)), Math.min(4, Math.round(E.lg.r.dec))] : [0, 0]);

export function regle(E, s) {
  const [q, k, v] = s.split(":"),
    L = E.lg;
  if (!L) return;
  if (q == "plus") L.plus = lim((L.plus || 0) + +k, -Math.floor(compris(E) / 2), 60);
  else if (CIRC[k] && "ohd".includes(q)) {
    L[q][k] = +v;
    if (k == "med") apprends(E, "nominatif");
    E.netV = (E.netV || 0) + 1;
  }
}
export const ponctualite = (E, k) => Math.round(Math.min(1, E.lg?.p[k] ?? 1) * 100);

export const SAVOIR = {
  dasri: [
    "72 heures, pas une de plus",
    "Au-delà de 100 kg par semaine, les déchets de soins à risque infectieux sont détruits ou désinfectés dans les 72 heures qui suivent leur production. Le délai court aussi quand ils sont gardés au froid.",
    "Arrêté du 7 septembre 1999 sur l'entreposage des déchets d'activités de soins, art. 2 et 5",
  ],
  plateau: [
    "63 °C à l'arrivée, ou 3 °C",
    "En liaison chaude, le plat reste à 63 °C au moins jusqu'au malade. En liaison froide, il voyage à 3 °C au plus et se réchauffe sur place. Un hôpital jette en moyenne 129 g par repas, soit 0,77 €.",
    "Arrêté du 21 décembre 2009 ; UE 24.03",
  ],
  nominatif: [
    "Une dose au nom du malade",
    "La pharmacie prépare les doses de chaque malade d'après son ordonnance. En 2008, 26 % des lits étaient servis ainsi. Le système convient aux traitements stables, moins aux services où l'ordonnance change chaque jour.",
    "Igas, Le circuit du médicament à l'hôpital, 2011",
  ],
  brancard: [
    "Une salle prête, un malade absent",
    "Un scanner ou un bloc prêt qui attend son malade est une heure perdue pour tous ceux qui suivent. Le retard de brancardage se paie donc loin des couloirs. Les durées du jeu sont des réglages.",
    "Réglage du jeu",
  ],
};

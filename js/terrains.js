/* Vendre un terrain : une décision de l'hôpital sur son propre patrimoine. L'ARS reçoit l'acte, elle ne le demande pas.
   Droit : le directeur décide après concertation du directoire et avis du conseil de surveillance (code de la santé publique, L. 6143-7 et L. 6143-1) ;
   un bien du domaine public se vend une fois désaffecté et déclassé (code général de la propriété des personnes publiques, L. 2141-1). */
import { N, C } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as P from "./relations.js";
import { galerieEn, localEn } from "./reseau.js";
import * as VI from "./territoire.js";
export const T = 4,
  VENDU = 5,
  MAXT = 3,
  DELAI = 70;
/* prix, délais et effets : réglages du jeu, pour une parcelle de quatre cases sur quatre. Une parcelle rapporte toujours moins que ce que coûte le même terrain gagné sur la mer */
export const ACH = {
  prom: {
    t: "Un promoteur",
    p: 420,
    c: C.OR,
    x: "Des appartements avec vue sur mer. Les nouveaux voisins se plaindront des sirènes.",
    m: [["usa", -3]],
    f: "Les appartements sont vendus. Une pétition contre les sirènes circule déjà au troisième étage.",
  },
  ville: {
    t: "La ville",
    p: 270,
    c: C.V,
    x: "Des logements à loyer modéré, réservés pour moitié à vos agents.",
    m: [
      ["rec", 1.06],
      ["usa", 1],
    ],
    f: "Les logements ouvrent. Deux aides-soignantes viennent maintenant travailler à pied.",
  },
  clin: {
    t: "La clinique d'en face",
    p: 520,
    c: C.MA,
    x: "Un cabinet de consultations, sur votre île. Vos médecins l'apprécient peu.",
    m: [["med", -5]],
    f: "Le cabinet ouvre. Son panneau est orienté vers votre entrée.",
  },
};
export const TAILLES = [3, 4, 5];
/* le contrat décide du prix, et de ce que l'acheteur a le droit de bâtir */
export const CTR = {
  libre: { t: "Vente libre", k: 1, x: "Le prix le plus haut. L'acheteur bâtit aussi haut que la ville l'autorise." },
  charte: {
    t: "Vente avec cahier des charges",
    k: 0.85,
    x: "Hauteur limitée et jardin obligatoire. Les effets défavorables sont divisés par deux.",
  },
  bail: {
    t: "Bail de longue durée",
    k: 0.3,
    x: "Le terrain reste à l'hôpital. Un tiers du prix environ à la signature, puis un loyer chaque année. Construction légère.",
  },
};
/* un terrain vendu avant la version 6 mesure quatre cases, en vente libre, dans une ville moyenne */
export const cote = (p) => p.n || T,
  contrat = (p) => (CTR[p.ct] ? p.ct : "libre");
export const prix = (a, n, ct) => Math.round((ACH[a].p * ((n * n) / 16) ** 0.92 * CTR[ct].k) / 10) * 10;
export const loyer = (a, n) => Math.round(((ACH[a].p * n * n) / 16) * 0.09);
export const tailleVille = VI.taille,
  VILLE = VI.TAILLE;
/* le nombre d'étages : la ville, puis le contrat, puis la place */
export const etages = (a, n, ct, g) =>
  Math.max(
    1,
    (a == "clin" ? [1, 2, 3, 4] : a == "ville" ? [2, 3, 4, 5] : [2, 4, 6, 9])[g] +
      (n > 4 && ct == "libre" ? 1 : 0) -
      (ct == "charte" ? (g > 1 ? 2 : 1) : 0) -
      (ct == "bail" ? (g > 2 ? 4 : g) : 0),
  );
const effets = (a, n, ct) => {
  const s = (n * n) / 16;
  return ACH[a].m.map(([k, v]) =>
    k == "rec"
      ? [k, Math.round((1 + (v - 1) * s) * 100) / 100]
      : [k, v < 0 ? -Math.max(1, Math.round(-v * s * (ct == "libre" ? 1 : 0.5))) : Math.max(1, Math.round(v * s))],
  );
};
const NOMS = { usa: "confiance des habitants", med: "confiance des médecins" },
  dit = (L) =>
    L.map(([k, v]) =>
      k == "rec"
        ? `${Math.round((v - 1) * 100)} % de candidats en plus`
        : `${NOMS[k]} ${v > 0 ? "+" : "−"}${Math.abs(v)}`,
    )
      .join(", ")
      .replace(/^./, (c) => c.toUpperCase());
export const aspect = (a, n, ct, g) => {
  const e = etages(a, n, ct, g),
    et = e > 1 ? `${e} étages` : "plain-pied";
  return a == "prom"
    ? ct == "bail"
      ? `Une résidence en bois, ${et}`
      : e > 6
        ? `Une tour de ${et}`
        : g < 1
          ? `Des villas mitoyennes, ${et}`
          : `Un immeuble de ${et}`
    : a == "ville"
      ? ct == "bail"
        ? `Des logements modulaires, ${et}`
        : g < 1
          ? `Des maisons colorées, ${et}`
          : `Des logements autour d'une cour, ${et}`
      : ct == "bail"
        ? `Un pavillon léger, ${et}`
        : g > 1
          ? `Un centre de consultations, ${et}`
          : `Un cabinet, ${et}`;
};
export const ter = (E) => (E.ter ??= { L: [], id: 1 });
export const liste = (E) => E.ter?.L || [];
export const coin = (E, c, n = T) => {
  const X = c[0] - (n >> 1),
    Z = c[1] - (n >> 1);
  let b = [X, Z],
    m = 9;
  for (let j = -2; j < 3; j++)
    for (let i = -2; i < 3; i++) {
      const d = Math.hypot(i, j);
      if (d < m && libre(E, X + i, Z + j, n)) {
        m = d;
        b = [X + i, Z + j];
      }
    }
  return b;
};
export function libre(E, x, z, n = T) {
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      if (M.caseA(E, x + i, z + j) !== 0) return 0;
      const c = (z + j) * N + x + i;
      if (galerieEn(E, c) || localEn(E, c)) return 0;
    }
  return 1;
}
export const existeUne = (E) => {
  for (let z = E.ile.z0; z <= E.ile.z1 - 2; z++)
    for (let x = E.ile.x0; x <= E.ile.x1 - 2; x++) if (libre(E, x, z, 3)) return 1;
  return 0;
};
export const peut = (E) =>
  E.t < 120
    ? "Pas avant le printemps de la première année : l'hôpital vient d'ouvrir."
    : liste(E).length >= MAXT
      ? "Trois parcelles au plus. Il faut garder de quoi bâtir."
      : !existeUne(E)
        ? "Aucun carré libre de trois cases sur trois."
        : "";
export function vend(E, x, z, a, n = T, ct = "libre") {
  if (peut(E) || !ACH[a] || !CTR[ct] || !TAILLES.includes(n) || !libre(E, x, z, n)) return null;
  const D = ter(E),
    p = { id: D.id++, x, z, a, n, ct, g: tailleVille(E), t0: E.t, f: E.t + DELAI, p: prix(a, n, ct), ok: 0 };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) E.g[(z + j) * N + x + i] = VENDU;
  D.L.push(p);
  E.carte = null;
  E.netV = (E.netV || 0) + 1;
  V.apprends(E, "terrain3");
  /* l'avis du conseil de surveillance éclaire la décision, il ne la bloque pas. Le maire le préside */
  const r = P.pol(E).g.maire?.r ?? 50,
    non = a != "ville" && r < 45;
  p.avis = non ? "défavorable" : "favorable";
  if (non) V.conf(E, "usa", -2);
  P.bouge(E, "maire", a == "ville" ? 8 : non ? -5 : 0, "La vente d'un terrain de l'hôpital");
  return p;
}
export function renonce(E, id) {
  const L = liste(E),
    i = L.findIndex((p) => p.id == id && !p.ok);
  if (i < 0) return 0;
  const [p] = L.splice(i, 1),
    n = cote(p);
  for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) E.g[(p.z + j) * N + p.x + k] = 0;
  E.carte = null;
  E.netV = (E.netV || 0) + 1;
  return 1;
}
export const en = (E, x, z) =>
  liste(E).find((p) => x >= p.x && x < p.x + cote(p) && z >= p.z && z < p.z + cote(p)) || null;
export function passe(E) {
  for (const p of liste(E))
    if (!p.ok && E.t >= p.f) {
      p.ok = 1;
      M.verse(E, p.p, contrat(p) == "bail" ? "Bail d'un terrain" : "Vente d'un terrain");
      p.l = 0;
      E.an.ces = (E.an.ces || 0) + p.p;
      E.ev.push([
        "dit",
        `${contrat(p) == "bail" ? "Le bail" : "La vente"} du terrain est signé${contrat(p) == "bail" ? "" : "e"} : ${p.p} 000 € en caisse.`,
      ]);
    } else if (p.ok && contrat(p) == "bail" && E.t >= p.f + 364 * ((p.l || 0) + 1)) {
      p.l = (p.l || 0) + 1;
      M.verse(E, loyer(p.a, cote(p)), "Loyer d'un terrain");
    } else if (p.ok && !p.b && E.t >= p.f + 90) {
      p.b = 1;
      E.ev.push(["dit", ACH[p.a].f]);
    }
}
export const modifs = (E) =>
  liste(E)
    .filter((p) => p.ok)
    .flatMap((p) => effets(p.a, cote(p), contrat(p)).map(([cle, v]) => ({ cle, v })));
export const SAVOIR = {
  terrain3: [
    "Vendre une partie de son patrimoine",
    "Le directeur décide, après concertation du directoire et avis du conseil de surveillance. Le terrain doit d'abord ne plus servir au public, puis être déclassé. L'ARS reçoit la décision et peut saisir le tribunal administratif dans les deux mois. La recette ne revient pas l'année suivante : elle finance un investissement, elle ne comble pas un déficit. Un bail emphytéotique garde le terrain à l'hôpital : il dure de 18 à 99 ans, et les constructions reviennent au propriétaire à la fin, sauf clause contraire. Les prix et les délais sont des réglages du jeu.",
    "code de la santé publique, L. 6143-1, L. 6143-4 et L. 6143-7 ; code général de la propriété des personnes publiques, L. 2141-1 ; code rural et de la pêche maritime, L. 451-1 et suivants ; guide ANAP, valorisation du patrimoine",
  ],
};

/* ---------- les fiches */
const nb = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
export function ficheOutil(E, a, entete, eur, n = T, ct = "libre") {
  const A = ACH[a],
    g = tailleVille(E);
  return (
    entete("Céder un terrain", A.c) +
    `<section><div class="sg">${Object.entries(ACH)
      .map(([k, z]) => `<button data-ta="${k}" aria-pressed="${k == a}">${z.t}</button>`)
      .join(
        "",
      )}</div><div class="sg">${TAILLES.map((k) => `<button data-tn="${k}" aria-pressed="${k == n}">${k} × ${k} cases</button>`).join("")}</div><div class="sg">${Object.entries(
      CTR,
    )
      .map(([k, z]) => `<button data-tc="${k}" aria-pressed="${k == ct}">${z.t}</button>`)
      .join(
        "",
      )}</div><p>${CTR[ct].x}</p><dl class="cq gros"><dt>À la signature</dt><dd>${eur(prix(a, n, ct))}</dd>${ct == "bail" ? `<dt>Loyer, chaque année</dt><dd>${eur(loyer(a, n))}</dd>` : ""}<dt>Argent en caisse dans</dt><dd>${DELAI / 7} semaines</dd></dl><p>${A.x} ${dit(effets(a, n, ct))}.</p><p><b>${aspect(a, n, ct, g)}.</b> L'acheteur choisit l'architecture. Port-Clair est aujourd'hui ${VILLE[g]} : plus la ville grandit, plus on bâtit haut.</p><p><b>Cliquez sur la carte pour choisir la parcelle.</b> Vous ne pourrez plus rien y bâtir. Regagner autant de place sur la mer coûtera plus cher.</p></section>`
  );
}
export function ficheT(E, p, entete, eur) {
  const A = ACH[p.a],
    n = cote(p),
    ct = contrat(p),
    b = ct == "bail";
  return (
    entete(p.ok ? (b ? "Terrain loué" : "Terrain vendu") : b ? "Bail en préparation" : "Terrain en vente", A.c) +
    `<section><dl class="cq"><dt>${b ? "Locataire" : "Acheteur"}</dt><dd>${A.t.replace(/^(Un|La) /, "").replace(/^./, (z) => z.toUpperCase())}</dd><dt>Contrat</dt><dd>${CTR[ct].t}</dd><dt>À la signature</dt><dd>${eur(p.p)}</dd>${b ? `<dt>Loyer, chaque année</dt><dd>${eur(loyer(p.a, n))}</dd>` : ""}<dt>Avis du conseil de surveillance</dt><dd class="${p.avis == "défavorable" ? "m" : ""}">${p.avis}</dd></dl><p><b>${aspect(p.a, n, ct, p.g ?? 1)}.</b></p>${p.ok ? `<p>${A.x} ${dit(effets(p.a, n, ct))}.</p>` : `<p>Signature dans ${nb(Math.max(1, Math.ceil((p.f - E.t) / 7 - 0.01)), "semaine")} : le terrain est désaffecté, puis déclassé.</p><button class="bt g" data-trx="${p.id}">Renoncer</button>`}</section>`
  );
}

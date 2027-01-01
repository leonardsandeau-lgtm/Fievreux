/* Les naissances de la ville. Idée de Léonard : la maternité compte, sans être la cause principale.
   Causes, de la plus forte à la plus faible : les logements pour familles, la proximité d'une maternité (où l'on accouche, et où l'on s'installe), les emplois, les transports, l'âge des habitants, la baisse nationale.
   L'effet direct d'une maternité sur le nombre de naissances n'est démontré par aucune étude trouvée : il est réglé à 2 %, et l'écran le dit.
   Tout se recalcule à partir des décisions inscrites dans E.vi.X : deux ordinateurs voient les mêmes naissances. Chiffres : réglages du jeu. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as VI from "./territoire.js";
import * as TR from "./trio.js";
const sites = (E) => [0, 1, 2].slice(0, TR.nombre(E)),
  ailleurs = (E, s) =>
    sites(E)
      .filter((z) => z != s)
      .map((z) => ouverte(E, z))
      .filter(Boolean);
const AN = 364,
  lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  PAS = 91;
export const SEUIL = 300;
const TAUX = { campagne: 7.6, ville: 9, metropole: 10.4 },
  ICI = 0.42; /* les autres accouchent dans une clinique ou une autre ville */
const entrees = (E) => (E.vi?.X || []).filter((x) => x.k == "mat").sort((a, b) => a.j - b.j || a.s - b.s || a.n - b.n);
/* la taille de la maternité de l'hôpital s, au jour j : 0 si elle est fermée */
export const ouverte = (E, s, j = E.t) =>
  entrees(E)
    .filter((x) => x.s == s && x.j <= j)
    .at(-1)?.o || 0;
const proche = (E, j) => {
  const n = sites(E).reduce((t, s) => t + ouverte(E, s, j), 0);
  return n ? Math.min(1.2, 1 + 0.1 * (n - 1)) : 0;
};
/* l'installation des familles suit avec trois ans de retard environ */
const CA = new WeakMap();
export function familles(E) {
  const n = Math.floor(E.t / PAS),
    X = E.vi?.X || [],
    cle = [n, X.length, E.grain, E.vi?.ter].join(),
    c = CA.get(E);
  if (c?.cle == cle) return c.F;
  const I = VI.ilots(E),
    L = X.filter((x) => x.k == "ligne"),
    G = X.filter((x) => x.k == "rang");
  let F = 0.12;
  for (let i = 1; i <= n; i++) {
    const j = i * PAS,
      m = Math.min(10, I.filter((z) => z.q == "hauts" && z.j <= j).length),
      but = lim(
        0.045 * m +
          0.32 * proche(E, j) +
          0.08 * Math.min(3, G.filter((x) => x.j <= j).length) +
          0.05 * Math.min(3, L.filter((x) => x.f <= j).length),
      );
    F += (but - F) * 0.085;
  }
  CA.set(E, { cle, F });
  return F;
}
export function naissances(E) {
  const a = E.t / AN;
  return Math.round(
    (VI.habitants(E) / 1000) *
      (TAUX[E.vi?.ter] || 9) *
      (1 + 0.35 * familles(E)) *
      (1 - 0.012 * Math.min(a, 15)) *
      (proche(E, E.t) ? 1.02 : 1),
  );
}
/* celles qui ont lieu chez l'hôpital s, sur un an */
export function chez(E, s = VI.site(E)) {
  const a = ouverte(E, s),
    B = E.duo ? ailleurs(E, s) : [];
  if (!a) return 0;
  const p = Math.sqrt(a) / (Math.sqrt(a) + B.reduce((t, b) => t + Math.sqrt(b), 0));
  return Math.round(naissances(E) * ICI * (B.length ? p : 0.8));
}
export function modifs(E) {
  const F = familles(E),
    n = chez(E);
  return [
    { cle: "p:naissance", v: n ? lim(n / (E.duo ? 410 : 215), 0.3, 2) : 1 },
    { cle: "p:bobo", v: 1 + 0.08 * F },
    { cle: "p:chute", v: 1 - 0.08 * F },
  ];
}
/* écoles et jeux dans la ville : de 0 à 3 */
export const ecoles = (E) => {
  const F = familles(E);
  return F > 0.5 ? 3 : F > 0.34 ? 2 : F > 0.2 ? 1 : 0;
};

const NES = [
  "Un bébé est né sur le pont, dans le camion des pompiers. L'équipage a demandé à choisir le deuxième prénom.",
  "Une sage-femme du SAMU a guidé une naissance par téléphone. Le père a répété chaque consigne, même « respirez ».",
  "Une petite fille est née dans l'ambulance, entre deux ronds-points. Le conducteur a mis le clignotant tout le long.",
  "Un bébé est né sur le parking de l'hôpital d'à côté. Sa mère l'a appelé Désiré.",
];
const cn = (E) => (E.duo ? E.duo.lui : "");
export function passe(E) {
  const s = VI.site(E),
    X = entrees(E).filter((x) => x.s == s),
    der = X.at(-1)?.o || 0,
    b = E.bats.filter((b) => b.k == "mat" && b.ok && !b.ars && !b.som && b.ouv > 0),
    o = b.reduce((t, z) => t + z.niv, 0),
    j = Math.floor(E.t),
    f = (E.be ??= {});
  if (o != der) VI.ajoute(E, { k: "mat", s, n: X.length, o, j });
  if (o && !der) {
    f.fe = 0;
    if (!f.ou) {
      f.ou = 1;
      E.ev.push([
        "dit",
        `Première naissance chez vous. Des familles s'installeront plus près de l'hôpital, dans deux ou trois ans.`,
      ]);
      V.apprends(E, "naissances");
    }
  }
  if (!o && der) {
    f.fe = j;
    V.conf(E, "usa", -4);
    E.ev.push([
      "dit",
      "La maternité ferme. La mairie demande un rendez-vous, et une centaine de poussettes attendent devant l'entrée. Confiance des habitants −4.",
    ]);
  }
  const loin = !proche(E, j);
  if (f.fe && loin && j > f.fe + 30 && (j - f.fe) % 77 == 0) {
    const i = (f.ni = (f.ni ?? -1) + 1);
    if (i < NES.length) {
      V.conf(E, "usa", -1.5);
      E.ev.push(["dit", NES[i] + " Tout le monde va bien. Les habitants demandent où est passée la maternité."]);
    }
  }
  /* deux maternités pour trop peu de naissances : l'ARS s'impatiente, sans fermer elle-même */
  if (o && j > (f.ars ?? j + 300)) {
    f.ars = j + 280;
    const n = chez(E);
    if (n < SEUIL) {
      if (E.duo && ailleurs(E, s).length) {
        f.pr = (f.pr || 0) + 1;
        TR.avec(
          E,
          E.tri
            ? Math.max(
                0,
                TR.lienDe(
                  E,
                  sites(E).find((z) => z != s && ouverte(E, z)),
                ),
              )
            : 0,
          () => V.pose(E, "berceau"),
        );
      } else if (!f.der) {
        f.der = 1;
        E.ev.push([
          "dit",
          `${n} naissances dans l'année, sous le seuil de ${SEUIL}. L'ARS renouvelle quand même l'autorisation : les autres maternités sont trop loin.`,
        ]);
      }
    } else f.pr = 0;
  }
  if (o && f.ars == null) f.ars = j + 300;
  if (!o) f.ars = null;
}
export const CARTE = {
  berceau: {
    t: "Deux maternités, trop peu de naissances",
    j: 21,
    d: 2,
    txt: (E) => {
      const n = chez(E),
        p = E.be?.pr || 1;
      return `${n} naissances par an chez vous, pour un seuil de ${SEUIL}. ${cn(E) || "L'autre hôpital"} en compte ${E.duo ? chez(E, TR.lui(E)) : 0}. ${p > 2 ? "L'ARS a écrit trois fois. La dernière lettre n'a plus de formule de politesse." : p > 1 ? "L'ARS écrit pour la deuxième fois." : "L'ARS demande comment vous comptez garder une équipe jour et nuit."}`;
    },
    c: [
      {
        t: "Financer une équipe de garde plus solide",
        e: (E) => `${100 + 40 * Math.min(4, E.be?.pr || 1)} 000 €. L'ARS attend un an de plus.`,
        si: (E) => M.peutPayer(E, 100 + 40 * Math.min(4, E.be?.pr || 1)),
        f: (E) => {
          M.verse(E, -(100 + 40 * Math.min(4, E.be?.pr || 1)), "Équipe de garde de la maternité");
          E.be.ars = Math.floor(E.t) + 364;
          V.conf(E, "soi", 2);
          return "Trois sages-femmes de plus sur le planning. Les nuits redeviennent des nuits de travail, et plus des nuits de chance.";
        },
      },
      {
        t: "Négocier avec l'autre hôpital",
        e: "Une seule maternité pour la ville : la vôtre ou la sienne. La table de négociation s'ouvre.",
        si: (E) => !!E.duo && !E.duo.neg,
        f: (E) => {
          E.ev.push(["duo", "table"]);
          return "Vous posez deux berceaux sur la table, et une seule chaise.";
        },
      },
      {
        t: "Répondre que tout va bien",
        e: (E) => `Confiance de l'ARS −${2 + 2 * Math.min(4, E.be?.pr || 1)}. Elle récrira.`,
        f: (E) => {
          V.conf(E, "tut", -(2 + 2 * Math.min(4, E.be?.pr || 1)));
          return "Votre lettre tient en une ligne. L'ARS l'a encadrée.";
        },
      },
    ],
  },
};
export const SAVOIR = {
  naissances: [
    "Une maternité et sa ville",
    "En France, le nombre de maternités est passé de 717 en 2000 à 496 en 2017, et la part des femmes de 15 à 44 ans qui vivent à plus de 45 minutes d'une maternité a augmenté de 40 %. Aucune étude trouvée ne prouve qu'une fermeture réduit à elle seule les naissances. Dans le jeu, la maternité agit surtout sur le lieu d'accouchement et l'installation des familles. Son effet direct, 2 %, est un réglage.",
    "DREES, Études et Résultats n° 1201, 2021 ; Vie publique",
  ],
  berceau: [
    "Le seuil des trois cents naissances",
    "Une maternité doit prévoir au moins trois cents naissances par an. L'ARS peut y déroger si les autres sont trop loin pour une part importante de la population.",
    "UE 04.02 ; code de la santé publique, R. 6123-50",
  ],
};
export function ecran(E) {
  const n = naissances(E),
    s = VI.site(E),
    F = familles(E),
    a = chez(E),
    b = sites(E)
      .filter((z) => z != s)
      .reduce((t, z) => t + chez(E, z), 0),
    h = (x) => String(x).replace(/[<>&]/g, "");
  return `<section class="pan"><h2>${n.toLocaleString("fr")} naissances par an dans la ville</h2><dl class="cq"><dt>Chez vous</dt><dd>${a || "pas de maternité"}</dd>${
    E.duo
      ? TR.liens(E)
          .map((l) => `<dt>${h(l.hL)}</dt><dd>${chez(E, E.tri ? l.k : 1 - s) || "pas de maternité"}</dd>`)
          .join("")
      : ""
  }<dt>Dans une clinique ou une autre ville</dt><dd>${(n - a - b).toLocaleString("fr")}</dd><dt>Familles qui s'installent</dt><dd>${F > 0.5 ? "beaucoup" : F > 0.34 ? "assez" : F > 0.2 ? "un peu" : "peu"}</dd></dl><p>Les logements sur les hauts comptent le plus. Viennent ensuite une maternité proche, les emplois et les transports. L'effet se voit après deux ou trois ans : écoles et jeux dans la ville, plus d'enfants aux urgences, moins de chutes.</p></section>`;
}

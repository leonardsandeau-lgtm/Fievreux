/* La prise en main : neuf gestes, chacun reconnu quand il est fait. On peut passer un geste, tout quitter, ou tout reprendre depuis Menu.
   E.pem : le geste en cours, -1 quand c'est fini. Aucune règle du jeu ne change pendant ce temps. */
import { SERV } from "./donnees.js";
const a = (E, k) => E.bats.some((b) => b.k == k);
/* ok(E, x) : x donne ce que l'écran sait (fiche ouverte, caméra bougée, écran visité). v : ce qu'il faut entourer */
export const PAS = [
  {
    t: "Déplacez la carte",
    x: "Glissez avec la souris, approchez avec la molette. Le clic droit fait tourner la vue.",
    ok: (E, x) => x.bouge,
  },
  {
    t: "Regardez qui attend",
    x: "Cliquez sur une personne, devant les urgences. Vous verrez ce qu'il lui faut.",
    ok: (E, x) => x.p,
  },
  {
    t: "Suivez un patient aux urgences",
    x: "Quatre étapes suffisent à comprendre pourquoi une file se forme.",
    v: "[data-f=parcours]",
    b: "Voir les quatre étapes",
    f: "parcours",
    ok: (E, x) => x.lu,
  },
  {
    t: "Ouvrez les urgences",
    x: "Cliquez sur le bâtiment à la croix blanche. Chaque carré est une place : jaune quand elle est occupée.",
    ok: (E, x) => x.b == "urg",
  },
  {
    t: "Bâtissez des lits",
    x: "Beaucoup de patients ont besoin d'un lit après les urgences. Choisissez Médecine en bas de l'écran, puis un terrain tout près.",
    v: "[data-o=med]",
    g: 0,
    ok: (E) => a(E, "med"),
  },
  {
    t: "Regardez ce qu'il vous reste",
    x: "Le chantier se paie par étapes. Cliquez sur la caisse : vous y verrez ce qui est déjà promis.",
    v: "#comptes [data-f=caisse]",
    ok: (E, x) => x.f == "caisse" || x.ec == "budget",
  },
  {
    t: "Faites passer le temps",
    x: "Le chantier dure dix semaines. Touches 1, 2 et 3 pour la vitesse, espace pour la pause.",
    v: '[data-v="2"]',
    ok: (E) => E.vit > 1 || E.bats.some((b) => b.k == "med" && b.ok),
  },
  {
    t: "Donnez aux urgences de quoi décider",
    x: "Quand la médecine sera ouverte, bâtissez l'imagerie et le laboratoire, près des urgences. Un patient garde sa place pendant ses examens.",
    v: "[data-o=ima],[data-o=lab]",
    g: 1,
    ok: (E) => a(E, "ima") && a(E, "lab"),
  },
  {
    t: "Cherchez la cause d'une file",
    x: "Ouvrez l'écran Flux. Il montre, de service en service, où les patients restent bloqués.",
    v: '[data-ec="flux"]',
    ok: (E, x) => x.ec == "flux" || x.flux,
  },
  {
    t: "À vous",
    x: "La partie s'enregistre toute seule. L'objectif suivant s'affichera ici. Cette prise en main se relance depuis Menu.",
    b: "Commencer à diriger",
    fin: 1,
    ok: () => 0,
  },
];
export const actif = (E) => (E.pem ??= E.bats.length > 1 || E.guide > 2 ? -1 : 0) >= 0;
/* avance tant que les gestes sont déjà faits */
export function suit(E, x) {
  while (E.pem >= 0 && E.pem < PAS.length && PAS[E.pem].ok(E, x)) {
    E.pem++;
    x = E.pem == 1 ? { ...x, bouge: 0 } : x;
  }
  if (E.pem >= PAS.length) E.pem = -1;
  return E.pem >= 0 ? PAS[E.pem] : null;
}
export const cadre = (E, p, outil) =>
  `<strong>${p.t}</strong>${outil ? "" : `<i class="tp" aria-label="Étape ${E.pem + 1} sur ${PAS.length}">${PAS.map((_, i) => `<i class="${i <= E.pem ? "o" : ""}"></i>`).join("")}</i><p>${p.x}</p>${p.b ? `<button class="tb" ${p.f ? `data-f="${p.f}"` : 'data-tu="stop"'}>${p.b}</button>` : ""}${p.fin ? "" : `<p class="tq"><button class="lien" data-tu="passe">Passer cette étape</button><button class="lien" data-tu="stop">Quitter la prise en main</button></p>`}`}`;

/* ---------- le parcours aux urgences, en quatre dessins */
const J = "#f0b91e",
  R = "#c22d25",
  N = "#152a63",
  G = "#bdbbb3",
  BL = "#fff",
  gens = (x, y, c, h = 1) =>
    `<g transform="translate(${x} ${y}) scale(${h})"><circle cx="0" cy="-26" r="8" fill="#c98d63"/><path d="M-10 14L-7-14a7 7 0 0114 0L10 14z" fill="${c}"/></g>`,
  box = (x, y, c) => `<rect x="${x}" y="${y}" width="44" height="40" fill="${c}"/>`,
  lit = (x, y, c) =>
    `<g transform="translate(${x} ${y})"><rect width="58" height="14" y="12" fill="${c}"/><rect width="8" height="34" fill="#8d8b85"/><rect x="50" y="18" width="8" height="16" fill="#8d8b85"/><circle cx="17" cy="7" r="7" fill="#c98d63"/></g>`,
  sv = (f, c) => `<svg viewBox="0 0 340 92" aria-hidden="true"><rect width="340" height="92" fill="${f}"/>${c}</svg>`;
const ETA = [
  [
    "Le tri",
    "Une infirmière donne une gravité, de 1 à 5. Les cas les plus graves passent devant.",
    sv(
      "#e4e2db",
      [
        ["#8f1f19", "1"],
        [R, "2"],
        ["#d06a12", "3"],
        [J, "4"],
        ["#197754", "5"],
      ]
        .map(
          ([c, n], i) =>
            gens(40 + i * 64, 60, c, 1.15) +
            `<text x="${40 + i * 64}" y="64" text-anchor="middle" font-family="Jost" font-weight="800" font-size="17" fill="${n == 4 ? "#262624" : BL}">${n}</text>`,
        )
        .join(""),
    ),
  ],
  [
    "Une place",
    "Un box pour une personne couchée, un fauteuil pour une personne assise si vous en installez. Sans place libre, on attend devant la porte.",
    sv(
      "#d9ddea",
      [0, 1, 2, 3].map((i) => box(16 + i * 50, 26, i < 3 ? J : BL)).join("") +
        gens(262, 66, R) +
        gens(294, 66, "#7fb2d9") +
        gens(324, 66, "#8f7fc4"),
    ),
  ],
  [
    "Les examens",
    "Radio, prise de sang : la personne part et revient. Son box reste occupé pendant ce temps. Un examen lointain ou lent bloque donc les urgences.",
    sv(
      "#e4e2db",
      box(16, 26, J) +
        `<path d="M72 36H214M214 60H72" stroke="${N}" stroke-width="6" fill="none"/><path d="M212 26l16 10-16 10zM74 50L58 60l16 10z" fill="${N}"/>` +
        gens(143, 56, "#4fae88", 0.9) +
        `<rect x="240" y="16" width="84" height="60" fill="#5b9bcf"/><circle cx="282" cy="46" r="19" fill="${BL}"/><circle cx="282" cy="46" r="9" fill="#5b9bcf"/>`,
    ),
  ],
  [
    "La sortie, ou un lit",
    "La plupart rentrent chez eux. Les autres attendent un lit dans un service, et gardent leur box tant qu'aucun ne se libère.",
    sv(
      "#d9ddea",
      box(16, 26, J) +
        `<path d="M72 46H120" stroke="${R}" stroke-width="6" stroke-dasharray="10 7"/>` +
        [0, 1, 2].map((i) => lit(136 + i * 68, 30, N)).join(""),
    ),
  ],
];
export const parcours = (entete) =>
  entete("Un patient aux urgences", "#c22d25") +
  `<section class="pcu">${ETA.map(([t, x, s]) => `${s}<h3>${t}</h3><p>${x}</p>`).join("")}<p class="gr"><b>Une file devant les urgences vient donc souvent d'ailleurs : examens trop loin, ou lits trop rares.</b></p><button class="bt" data-tu="lu">J'ai compris</button></section>`;

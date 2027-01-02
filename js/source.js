/* L'enquête : une source cachée rend malade autour d'elle, un peu plus loin à chaque tour. Un prélèvement dit à quelle distance elle se trouve, et le laboratoire répond au tour suivant. Les cases encore possibles restent éclairées : on coupe l'île en deux, puis en deux encore.
   Distances, délais et rayon : réglages du jeu. Aucun dessin ici. */
import { SERV } from "./donnees.js";
import {
  melange,
  xz,
  bati,
  rang,
  bat,
  services,
  somme,
  grille,
  ecart,
  nomB,
  liste,
  plur,
  note,
  souffre,
  offre,
  sacrifie,
  ose,
  danger,
} from "./cases.js";
export { xz, rang };
export const NT = 6;
const TX = {
  legio: {
    but: "Trouvez d'où vient la légionelle",
    so: "Une arrivée d'eau tiède et entartrée",
    pre: "prélèvement",
    lab: "Le laboratoire répond au tour suivant",
    mal: "malades",
    coul: "#3f86b5",
    ferme: "Couper l'eau ici",
    prot: "Filtres aux robinets",
    tout: "Couper toute l'eau",
  },
  toxi: {
    but: "Trouvez l'aliment en cause",
    so: "Un chariot de repas resté trop longtemps au chaud",
    pre: "prélèvement",
    lab: "Le laboratoire répond au tour suivant",
    mal: "malades",
    coul: "#8a3f8f",
    ferme: "Arrêter les repas ici",
    prot: "Repas scellés",
    tout: "Arrêter tous les repas",
  },
  mono: {
    but: "Trouvez la fuite de monoxyde",
    so: "Un conduit de chauffage bouché",
    pre: "détecteur",
    lab: "La mesure est lue au tour suivant",
    mal: "atteints",
    coul: "#55554f",
    ferme: "Arrêter le chauffage ici",
    prot: "Ouvrir les fenêtres",
    tout: "Arrêter tout le chauffage",
  },
  lot: {
    but: "Trouvez le lot de perfusions en cause",
    so: "Une caisse qui a gelé, puis dégelé",
    pre: "contrôle",
    lab: "La pharmacie répond au tour suivant",
    mal: "malaises",
    coul: "#c22d25",
    ferme: "Retirer les caisses ici",
    prot: "Changer de lot",
    tout: "Arrêter toutes les perfusions",
  },
  cyber2: {
    but: "Trouvez le poste par où ils sont entrés",
    so: "Un ordinateur oublié sous un bureau",
    pre: "sonde",
    lab: "L'analyse arrive au tour suivant",
    mal: "touchés",
    coul: "#262624",
    ferme: "Débrancher cette zone",
    prot: "Isoler du réseau",
    tout: "Tout débrancher",
  },
};
const tx = (j) => TX[j.k];
const BANDE = [2, 5, 9, 99],
  MOTS = ["Tout près", "Proche", "Loin", "Très loin"],
  COUL = ["#c22d25", "#e0722a", "#e0a100", "#8fa9b8"];
const bande = (d) => BANDE.findIndex((b) => d <= b);
const rayon = (j, t = j.t) => 2 + t * (j.it > 1 ? 2 : 1.5);
export function cree(E, de, D, guide, k = "legio", it = 0) {
  const r = melange(Math.floor(de("source") * 1e6)),
    pm = services(E),
    G = grille(E);
  if (Object.keys(pm).length < 2) return { pm: {} };
  /* la source est près d'un service, jamais au milieu de l'herbe */
  const L = G.bt
    .map((b, i) => i)
    .filter((i) => G.bt[i] >= 0 && G.bt.some((b, a) => pm[b] && ecart(G, i, a) < 3))
    .filter((i) => G.bt[i] > 0 || r() < 0.3);
  const j = {
    k,
    ...G,
    pm,
    sr: L[(r() * L.length) | 0] ?? 0,
    pv: [],
    nf: [],
    st: it ? 2 : 3,
    it,
    prot: [],
    fer: [],
    mal: {},
    eq: 1,
    fa: 0,
    pr: 0,
    ma: 0,
    ok: 0,
    gd: guide ? 1 : 0,
    t: 0,
    per: 0,
    to: somme(pm) || 1,
  };
  j.rien = bilan(j, NT) / j.to;
  return j;
}
export const copie = (j) => ({
  ...j,
  pv: j.pv.map((p) => [...p]),
  nf: [...j.nf],
  prot: [...j.prot],
  fer: [...j.fer],
  mal: { ...j.mal },
});
const lus = (j) => j.pv.filter((p) => p[1] >= 0);
/* les cases où la source peut encore être */
export function possibles(j) {
  const P = lus(j);
  return j.bt
    .map((b, i) => i)
    .filter((i) => j.bt[i] >= 0 && !j.fer.includes(i) && P.every(([a, b]) => bande(ecart(j, a, i)) == b));
}
const carre = (j, i) => {
  const [x, z] = xz(j, i),
    L = [];
  for (let a = -1; a < 2; a++)
    for (let b = -1; b < 2; b++) {
      const k = rang(j, x + a, z + b);
      if (k >= 0) L.push(k);
    }
  return L;
};
/* les services que la source touche à ce tour, avec le nombre de nouveaux malades */
export function atteints(j) {
  if (j.ok || j.xs) return [];
  const R = rayon(j),
    o = {};
  j.bt.forEach((b, i) => {
    if (j.pm[b] && !j.prot.includes(b) && ecart(j, i, j.sr) <= R) o[b] = 1;
  });
  return Object.keys(o)
    .map((b) => [+b, Math.min(j.pm[b] - (j.mal[b] || 0), Math.ceil(j.pm[b] / 3))])
    .filter((z) => z[1] > 0);
}
export function avance(j) {
  const k = copie(j),
    A = atteints(j);
  for (const [b, n] of A) {
    k.mal[b] = (k.mal[b] || 0) + n;
    k.per += n;
  }
  for (const p of k.pv) if (p[1] < 0) p[1] = bande(ecart(j, p[0], j.sr));
  k.st = (k.it ? 2 : 3) + (k.ma == 1 ? 2 : 0);
  if (k.ma) k.ma = 2;
  k.nf = [];
  k.fa = 0;
  if (k.xs) k.xs--;
  k.t++;
  if (k.pr == 1) {
    k.pr = 2;
    k.eq++;
  }
  return { j: k, r: {}, T: A.map((a) => a[0]), A };
}
export const gagne = (j) => !!j.ok;
export function bilan(j, n) {
  let k = j;
  for (let i = 0; i < n && k.t < NT; i++) k = avance(k).j;
  return k.per;
}
export const tubes = (j) => Math.max(0, j.st - j.nf.length);
export const equipes = (j) => Math.max(0, j.eq - j.fa);
export function pose(j, i) {
  if (j.nf.includes(i)) {
    j.nf = j.nf.filter((k) => k != i);
    j.pv = j.pv.filter((p) => p[0] != i);
    return 1;
  }
  if (tubes(j) < 1 || i < 0 || j.bt[i] < 0 || j.pv.some((p) => p[0] == i)) return 0;
  j.pv.push([i, -1]);
  j.nf.push(i);
  return 1;
}
export function manque(E, j, k, id) {
  if (k == "blanc") return j.pr ? "Déclenché" : "";
  if (equipes(j) < 1) return j.eq > 1 ? "Équipes déjà prises" : "Équipe déjà prise";
  if (k == "protege") return j.prot.includes(id) ? "Déjà protégé" : "";
  if (k == "labo") return j.ma ? "Déjà demandé" : "";
  return "";
}
export function decide(E, j, k, p) {
  if (manque(E, j, k, p)) return 0;
  if (k == "ferme") {
    const L = carre(j, p);
    j.fer.push(...L);
    if (L.includes(j.sr)) j.ok = 1;
  } else if (k == "protege") j.prot.push(p);
  else if (k == "extreme") {
    const b = Object.keys(j.pm).sort((a, b) => j.pm[b] - j.pm[a])[0];
    sacrifie(j, +b, Math.max(2, Math.round(j.to * 0.07)));
    j.xs = 2;
  } else if (k == "labo") j.ma = 1;
  else if (k == "blanc") {
    j.pr = 1;
    return 1;
  } else return 0;
  j.fa++;
  return 1;
}
export function robot(E, j, n) {
  if (n < 1) return;
  /* deux tours de gagnés ne valent leur prix que si beaucoup de monde va tomber malade */
  if (n > 1) ose(E, j, [0], { copie, decide }, (w) => bilan(w, 3) - w.per);
  const P = possibles(j),
    S = new Set(P);
  const mei = j.bt.map((b, i) => [i, carre(j, i).filter((k) => S.has(k)).length]).sort((a, b) => b[1] - a[1])[0];
  if (lus(j).length && mei[1] >= P.length * (n > 1 ? 0.34 : 0.15)) decide(E, j, "ferme", mei[0]);
  else if (equipes(j) && (n > 1 || j.t)) {
    const b = Object.keys(j.pm)
      .map(Number)
      .filter((b) => !j.prot.includes(b) && (j.mal[b] || 0) < j.pm[b] * 0.7)
      .sort((a, b) => (j.mal[b] ? 50 : 0) + j.pm[b] - (j.mal[a] ? 50 : 0) - j.pm[a])[0];
    if (b) decide(E, j, "protege", b);
  }
  /* le prélèvement qui partage le mieux ce qui reste possible */
  while (tubes(j) && !j.ok) {
    let m = [1e9, -1];
    for (let i = 0; i < j.bt.length; i += n > 1 ? 1 : 7) {
      if (j.bt[i] < 0 || j.pv.some((p) => p[0] == i)) continue;
      const C = [0, 0, 0, 0];
      for (const k of P) C[bande(ecart(j, i, k))]++;
      const v =
        C.reduce((s, x) => s + x * x, 0) +
        (j.nf.length ? Math.max(0, 6 - ecart(j, i, j.nf.at(-1))) * P.length * 0.4 : 0);
      if (v < m[0]) m = [v, i];
    }
    if (m[1] < 0 || !pose(j, m[1])) break;
  }
}
export function tour(E, c, x) {
  const j = c.cr,
    { j: k, r, T, A } = avance(j),
    L = [];
  for (const [id, n] of A) {
    const b = bat(E, id);
    if (!b) continue;
    if (!j.mal[id]) c.hr++;
    souffre(E, id, n);
    b.fat = Math.min(96, (b.fat || 0) + 3);
  }
  if (A.length)
    L.push(
      `${A.reduce((s, a) => s + a[1], 0)} ${tx(j).mal} de plus : ${liste(A.slice(0, 3).map((a) => SERV[bat(E, a[0])?.k]?.nom))}.`,
    );
  if (j.nf.length) x.paye(j.nf.length * 2);
  if (j.ok) {
    L.length = 0;
    c.hr = Math.min(c.hr, 2);
  } else if (k.t >= NT) {
    L.push(`La source est trouvée trop tard. ${tx(j).so}.`);
    x.paye(60);
  }
  c.cr = k;
  return { r, T, L, mou: k.per - j.per, d: 1.6, v: j.ok ? `Source trouvée. ${tx(j).so}.` : "" };
}
export const total = (j) => j.to;
export const noteF = (j) => Math.max(j.ok ? 0 : 1, note(j.per / j.to));
export const etats = (j, S) => {
  const A = atteints(j).map((a) => a[0]);
  for (const s of S) {
    s.off = 0;
    s.v = (j.mal[s.b] || 0) > j.pm[s.b] * 0.6 ? 100 : A.includes(s.b) ? 60 : 10;
  }
};
export const debut = (j) =>
  j.ok ? `Source trouvée en ${plur(j.t, "tour")}. ${tx(j).so}.` : "La source n'a pas été trouvée à temps.";
export const phrase = (j) =>
  `${j.ok ? `Source trouvée en ${plur(j.t, "tour")}. ${tx(j).so}.` : "La source n'a pas été trouvée à temps."} ${plur(j.per, "personne")} sur ${j.to} ${j.per > 1 ? "ont été atteintes" : "a été atteinte"}, contre ${Math.round(j.to * j.rien)} sans enquête.`;
export const conseil = (j) =>
  j.ok && j.t < 4
    ? "Des prélèvements éloignés les uns des autres ont coupé l'île en morceaux. Chercher là où il y a des malades aurait pris plus de temps."
    : "Un prélèvement sert autant quand il répond « loin » : il élimine une partie de l'île. Les écarter les uns des autres en apprend plus que de les grouper.";
export const VU = {
  cadre: (j) => bati(j),
  but: (j) => tx(j).but,
  joue: (j) => (j.nf.length ? "Les résultats arrivent" : "La nuit passe"),
  fin: "Dernier tour",
  rien: "Aucun nouveau malade.",
  zone: ["ferme"],
  mal: (j) => `${tx(j).mal}`,
  libres: (j) => offre(j, ["ferme", "labo"]),
  act: {
    ferme: {
      t: (j) => tx(j).ferme,
      s: "1 équipe, 9 cases",
      ou: "Touchez la case centrale. Les neuf cases autour seront arrêtées.",
      non: "Touchez une case de l'île.",
      dit: (E, j, w, p) => {
        const S = new Set(possibles(j)),
          n = carre(j, p).filter((i) => S.has(i)).length;
        return n
          ? `${plur(n, "case")} possible${n > 1 ? "s" : ""} sur ${S.size} ${n > 1 ? "seront arrêtées" : "sera arrêtée"}.`
          : "La source ne peut pas être ici.";
      },
    },
    protege: {
      t: (j) => tx(j).prot,
      s: "1 équipe",
      dit: () => "Plus aucun nouveau malade dans ce service jusqu'à la fin.",
    },
    extreme: {
      t: (j) => tx(j).tout,
      s: "1 équipe, sans retour",
      dit: (E, j, w) => `Aucun nouveau cas pendant deux tours, mais certains patients en dépendent. ${danger(w.xt.n)}`,
    },
    labo: {
      t: "Renforcer le laboratoire",
      s: "1 équipe",
      dit: () => "Deux examens de plus au prochain tour. Une seule fois.",
    },
  },
  lieuEn: () => 0,
  surLieu: (E, j, id) => (j.pm[id] ? ["protege"] : []),
  /* on prélève aussi dans un bâtiment : le toucher pose un examen, son nom ouvre les gestes */
  partout: 1,
  ancre: (j, i) => (j.bt[i] >= 0 ? i : -1),
  touche: (E, j, i) => pose(j, i),
  moyens: (E, j) => {
    const n = tubes(j),
      e = equipes(j),
      p = tx(j).pre;
    return [
      [
        "tube",
        n
          ? plur(n, p)
          : `${p[0].toUpperCase()}${p.slice(1)}s posés`
              .replace("sondes posés", "sondes posées")
              .replace("Sondes posés", "Sondes posées"),
        n > 0,
        `Touchez une case, bâtiment compris. ${tx(j).lab} : tout près, 2 cases au plus ; proche, 5 ; loin, 9.`,
      ],
      [
        "equipe",
        e ? `${plur(e, "équipe")} libre${e > 1 ? "s" : ""}` : j.eq > 1 ? "Équipes prises" : "Équipe prise",
        e > 0,
        "Une équipe arrête une zone de neuf cases, ou protège un service. Touchez son nom.",
      ],
    ];
  },
  lieu: (E, j, id) => `${nomB(E, id)} : ${j.mal[id] || 0} ${tx(j).mal} sur ${j.pm[id]}.`,
  lieux: (E, j, w) =>
    Object.keys(j.pm)
      .map((k) => {
        const id = +k,
          m = w.mal[id] || 0,
          p = w.prot.includes(id);
        return [
          id,
          nomB(E, id),
          j.pm[id],
          `${m ? `${m} ${tx(j).mal}` : ""}${p ? `${m ? ", " : ""}${m ? "protégé" : "Protégé"}` : ""}`,
          p ? "v" : m > j.pm[id] * 0.6 ? "k" : m ? "r" : "",
        ];
      })
      .concat(
        w.pv.map((p, n) => [
          3e9 + n,
          p[1] < 0 ? "Résultat au prochain tour" : MOTS[p[1]],
          0,
          "",
          p[1] < 0 ? "" : p[1] < 2 ? "r" : "j",
          p[0],
        ]),
      ),
  dit(E, j) {
    const n = possibles(j).length,
      P = lus(j).length;
    if (j.ok) return [`Trouvé. ${tx(j).so}. Terminez le tour.`, "v"];
    if (!P)
      return [
        `${tubes(j) ? "La source peut être partout. Écartez vos examens pour éliminer vite." : tx(j).lab + "."}`,
        "",
      ];
    return [
      `Il reste ${plur(n, "case")} possible${n > 1 ? "s" : ""}, en jaune.${n <= 14 ? " C'est le moment d'arrêter une zone." : ""}`,
      n <= 14 ? "v" : "",
    ];
  },
  guide(E, j) {
    if (!j.gd || j.t) return null;
    const w = copie(j);
    if (!tubes(j)) return { tour: 1, m: `${tx(j).lab}. Passez au tour suivant.` };
    robot({ ...E, argent: 0 }, w, 2);
    return {
      cib: w.pv.map((p) => p[0]),
      faits: j.nf,
      q: `Posez d'abord ${plur(tubes(j), tx(j).pre)}`,
      m: "Quelque part sur l'île, une source rend malade. Touchez les cases jaunes : chaque examen dira à quelle distance elle est.",
    };
  },
  montre: (E, j, w, act, pos) => {
    const P = lus(j).length ? possibles(j) : [],
      F = act == "ferme" && pos >= 0 ? carre(j, pos) : [];
    return {
      K: [...P.map((i) => [i, "#f0b91e"]), ...w.fer.map((i) => [i, "#8fa08a"]), ...F.map((i) => [i, "#197754"])],
      O: w.pv.map((p) => [p[0], "tube", p[1] < 0 ? "#f6f6f3" : COUL[p[1]]]),
      H: [],
    };
  },
};

/* La grève nationale : le même jour dans les deux hôpitaux, avec une participation calculée sur les chiffres de chacun.
   Le mouvement, les syndicats et les taux sont inventés. Le préavis de cinq jours francs est réel (C. trav., art. L. 2512-2). */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as P from "./politique.js";
import { SERV } from "./donnees.js";
import * as TR from "./trio.js";
const AN = 364,
  lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  D = (E) => E.duo || E.riv,
  jour = (E) => Math.floor(E.t),
  L = (E) => D(E).lui;
let O = null;
export const relie = (o) => (O = o);
/* l'annonce tombe un mois avant, loin des autres rendez-vous de l'année ; la même date pour les deux */
const ANNONCES = [176, 206, 246, 52],
  DELAI = 30,
  DUREE = 4;
export const annonce = (E, an) => ANNONCES[Math.floor(V.de1(E, "na" + an) * (an > 1 ? 4 : 3))];
const POUR = ["les salaires", "les effectifs", "les horaires de nuit", "le droit de finir son café"];
const motif = (E) => POUR[(M.annee(E) - 1 + Math.floor(V.de1(E, "nm") * 4)) % 4];

/* ---------- la participation, cause par cause, en points de pourcentage */
export function causes(E) {
  const Q = P.pol(E);
  let v = 0,
    n = 0;
  for (const b of E.bats)
    if (b.ok && SERV[b.k].S) {
      v += Math.max(0, M.cible(b, "S") - b.s);
      n += M.cible(b, "S");
    }
  return [
    ["le mouvement national", 8],
    ["la fatigue des équipes", lim(((E.fm || 30) - 28) * 0.35, 0, 16)],
    ["la confiance des soignants", lim((62 - E.conf.soi) * 0.35, 0, 14)],
    ["le climat social", lim(Q.ten * 0.18, 0, 16)],
    ["les postes vides", n ? lim((v / n) * 50, 0, 10) : 0],
    ["les promesses non tenues", lim((60 - (Q.parole ?? 60)) * 0.25, 0, 10)],
  ]
    .map(([t, x]) => [t, Math.round(x)])
    .filter((z) => z[1] > 0);
}
const total = (L) =>
    lim(
      L.reduce((s, z) => s + z[1], 0),
      3,
      60,
    ),
  phrase = (T) => T.map(([t, v]) => `${t} ${v > 0 ? "+" : "−"}${Math.abs(v)}`).join(", ");

/* ---------- chaque jour */
export function passe(E) {
  const d = D(E),
    an = M.annee(E),
    q = jour(E) % AN,
    j0 = annonce(E, an);
  if (q == j0 && d.gn?.an != an) {
    d.gn = { an, t: jour(E) + DELAI };
    V.pose(E, "duo_nat");
  }
  const g = d.gn;
  if (!g) return;
  if (!g.moi && jour(E) >= g.t) {
    const T = causes(E);
    if (g.c == 0) T.push(["la réunion d'avant", -Math.round(total(T) * 0.35)]);
    if (g.c == 1) T.push(["votre soutien public", 4]);
    if (g.boo) T.push(["le tract soufflé en face, revenu chez vous", 8]);
    if (d.gnS?.[g.an]) T.push(["un tract très bien renseigné", 8]);
    g.T = T;
    g.moi = total(T);
    E.nat = { f: E.t + DUREE, p: (g.moi / 100) * 0.8 };
    {
      const u = -Math.round(g.moi / 15);
      V.conf(E, "usa", g.c == 1 ? Math.ceil(u / 2) : u);
    }
    O.tous(E, { k: "nat", an: g.an, p: g.moi });
    P.journal(E, `Grève nationale : ${g.moi} % de grévistes.`, "#8f1f19");
  }
  if (E.tri) {
    const L = E.tri.L;
    if (g.moi && !g.fini && (L.every((l) => l.gnL?.[g.an] != null) || jour(E) > g.t + 6)) {
      g.fini = 1;
      const B = L.map((l) => l.gnL?.[g.an]).filter((v) => v != null),
        m = Math.min(...B, 101),
        pt = g.moi < m;
      if (pt) O.points(E, 2);
      O.dit(
        E,
        `${g.moi} % de grévistes chez vous : ${phrase(g.T)}. ${L.filter((l) => l.gnL?.[g.an] != null)
          .map((l) => `${l.gnL[g.an]} % chez ${l.lui}`)
          .join(
            ", ",
          )}. ${pt ? "Vos équipes sont restées les plus nombreuses : 2 points d'influence." : g.moi == m ? "Égalité : personne ne prend les points d'influence." : `${L.find((l) => l.gnL?.[g.an] == m)?.lui || "Un autre"} a le mieux tenu, et prend 2 points d'influence.`} Le piquet reste quatre jours sur le pont.`,
      );
      d.der.t = "Grève nationale";
      E.ev.push(["duo", "suite"]);
    }
    return;
  }
  if (g.moi && !g.fini && (d.gnL?.[g.an] != null || jour(E) > g.t + 6)) {
    g.fini = 1;
    const b = d.gnL?.[g.an],
      pt = b == null || b == g.moi ? 0 : g.moi < b ? 1 : -1;
    if (pt > 0) O.points(E, 2);
    O.dit(
      E,
      `${g.moi} % de grévistes chez vous : ${phrase(g.T)}.${b == null ? "" : ` ${b} % chez ${L(E)}.`} ${pt > 0 ? "Vos équipes sont restées plus nombreuses : 2 points d'influence." : pt < 0 ? `${L(E)} a mieux tenu, et prend 2 points d'influence.` : "Aucun des deux n'a de quoi se vanter."} Le piquet reste quatre jours sur le pont.`,
    );
    d.der.t = "Grève nationale";
    E.ev.push(["duo", "suite"]);
  }
}

export const RECU = {
  nat(E, m) {
    (D(E).gnL ??= {})[m.an] = lim(+m.p || 0, 0, 100);
  },
  natS(E, m) {
    (D(E).gnS ??= {})[m.an] = 1;
  },
};
export const CARTE = {
  duo_nat: {
    t: "Grève nationale dans un mois",
    j: DELAI - 1,
    d: 1,
    txt: (E) => {
      const T = causes(E);
      return `Les cinq syndicats appellent ensemble à la grève pour ${motif(E)}. C'est la première fois qu'ils sont d'accord. Selon vos chiffres d'aujourd'hui, ${total(T)} % de grévistes chez vous : ${phrase(T)}. L'hôpital où l'on fait le moins grève gagne 2 points d'influence.`;
    },
    c: [
      {
        t: "Recevoir les syndicats avant",
        e: "70 000 €. Un tiers de grévistes en moins.",
        f: (E) => {
          M.verse(E, -70);
          D(E).gn.c = 0;
          P.bouge(E, "francoise", 3, "Vous avez reçu les syndicats avant la grève");
          return "Trois heures de réunion. On a parlé du fond, puis de la machine à café, puis du fond.";
        },
      },
      {
        t: "Leur donner raison en public",
        e: (E) =>
          `Gratuit. Confiance des soignants +5, de l'ARS −4, un peu plus de grévistes. Le maire ${E.ma == "v" ? "approuve : relation +6" : "désapprouve : relation −6"}.`,
        f: (E) => {
          D(E).gn.c = 1;
          V.conf(E, "soi", 5);
          V.conf(E, "tut", -4);
          P.bouge(
            E,
            "maire",
            E.ma == "v" ? 6 : -6,
            E.ma == "v" ? "Vous avez soutenu la grève nationale, lui aussi" : "Vous avez soutenu la grève nationale",
          );
          return "Votre déclaration est affichée en salle de repos. L'ARS a demandé si votre compte avait été piraté.";
        },
      },
      {
        t: "Souffler aux syndicats que c'est pire en face",
        e: "20 000 €, très bas. 8 points de grévistes en plus chez l'autre. Une fois sur trois, le tract revient chez vous.",
        f: (E) => {
          const d = D(E);
          M.verse(E, -20);
          d.gn.c = 2;
          if (V.de1(E, TR.graine(E) + "nb" + d.gn.an) < 0.34) {
            d.gn.boo = 1;
            d.pen = (d.pen || 0) + 1;
            return "Le délégué vous a remercié. Puis il a demandé pourquoi vous aviez l'air si bien renseigné.";
          }
          O.envoi(E, { k: "natS", an: d.gn.an });
          return `Le tract est parti chez ${L(E)}. Il contient un graphique.`;
        },
      },
    ],
  },
};

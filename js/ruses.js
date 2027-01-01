/* Les coups à plusieurs temps. Chacun a sa mécanique et sa parade, là où les autres coups frappent une fois :
   la statue se renvoie, l'agent dormant mûrit et se fait démasquer, le faux dossier piège celui qui attaque, le pari se gagne sur un chiffre que l'autre peut corriger.
   Aucun ne vise un patient. Prix, délais et effets : réglages du jeu. */
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as TB from "./table.js";
import * as TR from "./trio.js";
const D = (E) => E.duo,
  lui = (E) => D(E)?.lui || "L'autre hôpital",
  e0 = (k) => `${Math.round(k)}\u00a0000\u00a0€`,
  nb = (n) => {
    const j = Math.max(1, Math.ceil(n));
    return `${j} jour${j > 1 ? "s" : ""}`;
  };
let O = null;
export const relie = (o) => (O = o);
const S = (E) => (D(E).ru ??= {}),
  prive = (E, s) => V.de1(E, TR.graine(E) + s + Math.floor(E.t));
/* à trois, les délais et le piège comptent pour le joueur, pas pour chaque rival */
const T = (E) => (E.tri ? (D(E).ruT ??= {}) : S(E));
const REND = (n) => 20 * 2 ** n; /* le prix du renvoi : 20, 40, 80, 160 */
export const RUSES = {
  statue: {
    t: "Lui offrir la statue du fondateur",
    c: 40,
    at: 200,
    x: "Trois tonnes de bronze, qui chantent à chaque heure. Celui qui la garde voit la fatigue monter. Il peut vous la renvoyer, de plus en plus cher. On dit qu'elle est creuse.",
    f: (E) => {
      TB.viole(E, "paix");
      O.envoi(E, { k: "ru", a: "st", n: 0 });
      return "La statue part sur un camion. Elle chante déjà.";
    },
  },
  dormant: {
    t: "Placer un agent dormant",
    c: 60,
    at: 240,
    x: "Il ne fait rien, et gagne la confiance de tous. Plus vous attendez, plus il fera de dégâts, jusqu'à six mois. Il peut être démasqué avant.",
    no: (E) => (S(E).dor ? "Votre agent est déjà en place." : ""),
    f: (E) => {
      S(E).dor = { t: E.t };
      O.envoi(E, { k: "ru", a: "dor" });
      return "Il a pris son poste aux archives. Il apporte des croissants.";
    },
  },
  leurre: {
    t: "Laisser traîner un faux dossier",
    c: 50,
    at: 150,
    x: "Un piège chez vous, pendant quatre mois. Son prochain coup secret échoue, et vous avez la preuve. S'il ne tente rien, l'argent est perdu.",
    no: (E) => ((T(E).leu || 0) > E.t ? `Le dossier est déjà sur le bureau, encore ${nb(T(E).leu - E.t)}.` : ""),
    f: (E) => {
      T(E).leu = E.t + 120;
      return "Le dossier s'appelle « Très secret ». Il est posé bien en évidence.";
    },
  },
  pari: {
    t: "Parier sur sa salle d'attente",
    c: 100,
    at: 180,
    x: "Au grand jour. Dans deux mois, si l'attente a augmenté chez lui, vous gagnez 250 000 €. Si elle a baissé, votre mise est pour lui.",
    no: (E) => (D(E).R ? (S(E).par ? "Votre pari est en cours." : "") : "Pas encore de nouvelles de lui."),
    f: (E) => {
      TB.viole(E, "paix");
      S(E).par = E.t + 90;
      O.envoi(E, { k: "ru", a: "pa" });
      return "Le pari est affiché au café du port. Il est au courant.";
    },
  },
};
export const empeche = (E, k) => {
  const R = RUSES[k],
    t = T(E)["t" + k];
  return t > E.t
    ? `Encore ${nb(t - E.t)} avant de recommencer.`
    : R.no?.(E) || (M.peutPayer(E, R.c) ? "" : "La caisse ne le permet pas.");
};
export function lance(E, k) {
  if (!RUSES[k] || empeche(E, k)) return null;
  const R = RUSES[k];
  M.verse(E, -R.c, R.t);
  T(E)["t" + k] = E.t + R.at;
  const r = R.f(E);
  O.note(E, `Vous avez lancé : ${R.t.replace(/^./, (c) => c.toLowerCase())}.`);
  return r;
}
/* l'agent dormant */
const mois = (E) => Math.min(6, Math.floor((E.t - S(E).dor.t) / 30));
export function reveille(E) {
  const s = S(E);
  if (!s.dor) return null;
  const n = mois(E);
  if (n < 1) return null;
  s.dor = 0;
  O.envoi(E, { k: "ru", a: "rev", n });
  return n > 4 ? "Il a tout fait en une nuit. Personne n'a rien compris." : "Il a agi, un peu vite.";
}
export const MENAGE = 70;
export const menagePret = (E) =>
  (T(E).men || 0) > E.t
    ? `Prochain grand ménage dans ${nb(T(E).men - E.t)}.`
    : M.peutPayer(E, MENAGE)
      ? ""
      : "La caisse ne le permet pas.";
export function menage(E) {
  if (menagePret(E)) return null;
  T(E).men = E.t + 100;
  M.verse(E, -MENAGE, "Grand ménage aux archives");
  V.effet(E, "soi", -2, 30);
  let vu = 0;
  TR.chacun(E, () => {
    if (S(E).chez) {
      demasque(E);
      vu = 1;
    }
  });
  if (vu) {
    return "L'archiviste avait deux badges et trois prénoms. Vous le raccompagnez, avec la preuve.";
  }
  return "Tout le monde a justifié sa présence, même les plantes. Personne de suspect. Les équipes sont un peu vexées.";
}
const demasque = (E) => {
  const d = D(E);
  S(E).chez = 0;
  const a = O.affaire(E, "espion", 1, 1, "Un agent dormant aux archives");
  a.pr = 1;
  a.vu = 0;
  O.envoi(E, { k: "ru", a: "dem" });
};
/* le piège : appelé quand un coup secret arrive */
export function piege(E) {
  const s = T(E);
  if (!((s.leu || 0) > E.t)) return 0;
  s.leu = 0;
  return 1;
}

const garde = (E) => {
  const n = S(E).st ?? 0;
  V.effet(E, "fat", 3 + n, 60);
  S(E).st = null;
};
export const RECU = {
  ru(E, m) {
    const d = D(E),
      s = S(E);
    if (m.a == "st") {
      s.st = Math.min(6, +m.n || 0);
      V.pose(E, "duo_statue");
    }
    if (m.a == "stf")
      O.dit(
        E,
        m.v
          ? `${d.lui} a scié la statue. Elle contenait ${e0(m.v)} en vieux billets. Vous l'aviez eue entre les mains.`
          : `${d.lui} garde la statue. Elle chante chez lui.`,
      );
    if (m.a == "dor") s.chez = E.t;
    if (m.a == "rev") {
      s.chez = 0;
      V.effet(E, "soi", -2 * m.n, 60);
      V.effet(E, "val", 1 - 0.01 * m.n, 60);
      const v = 20 * m.n;
      M.verse(E, -v, "Dégâts aux archives");
      O.dit(
        E,
        `L'archiviste est parti cette nuit. Tous les dossiers sont maintenant classés par couleur. ${e0(v)} de dégâts, confiance des soignants −${2 * m.n} et recettes de soins −${m.n} % pendant deux mois. ${d.lui} sourit beaucoup.`,
      );
      E.ev.push(["duo", "coup"]);
    }
    if (m.a == "dem") {
      s.dor = 0;
      TB.viole(E, "paix");
      d.pris = E.t;
      d.vus = (d.vus || 0) + 1;
      d.pen = (d.pen || 0) + 2;
      O.dit(E, `Votre agent dormant est démasqué. ${d.lui} a la preuve et choisit la suite.`);
    }
    if (m.a == "pa") {
      s.pas = { f: E.t + 60, v: E.attU };
      O.dit(
        E,
        `${d.lui} parie 100 000 € que l'attente augmentera chez vous d'ici deux mois. Si elle baisse, sa mise est pour vous.`,
      );
    }
    if (m.a == "par") {
      s.par = 0;
      if (m.g) {
        M.verse(E, 250, "Pari gagné");
        O.dit(E, `Pari gagné : l'attente a augmenté chez ${d.lui}. 250 000 € pour vous.`);
      } else O.dit(E, `Pari perdu : l'attente a baissé chez ${d.lui}. Votre mise est pour lui.`);
    }
  },
};

export function passe(E) {
  const s = S(E),
    j = Math.floor(E.t);
  if (s.par && E.t > s.par + 60) s.par = 0;
  if (s.pas && E.t >= s.pas.f) {
    const g = E.attU > s.pas.v ? 1 : 0;
    s.pas = 0;
    O.envoi(E, { k: "ru", a: "par", g });
    if (g) O.dit(E, `L'attente a augmenté. ${lui(E)} gagne son pari, et 250 000 € payés par les parieurs du port.`);
    else {
      M.verse(E, 100, "Pari perdu par l'autre");
      O.dit(E, `L'attente a baissé. ${lui(E)} perd son pari, et ses 100 000 € sont pour vous.`);
    }
  }
  if (T(E).leu && E.t >= T(E).leu) {
    T(E).leu = 0;
    O.dit(E, "Le faux dossier a pris la poussière. Personne n'y a touché.");
  }
  if (s.chez) {
    const a = j - Math.floor(s.chez);
    if (a == 60)
      O.dit(E, "Le nouvel archiviste apporte des croissants chaque matin. Personne ne se souvient de l'avoir recruté.");
    if (a == 130) O.dit(E, "L'archiviste a demandé les plans du bâtiment, « pour la décoration ».");
    if (a > 0 && a % 30 == 0 && prive(E, "dm") < [0.03, 0.08, 0.16][D(E).vig]) {
      demasque(E);
      O.dit(E, "Votre surveillance a démasqué l'archiviste. Il avait deux badges et trois prénoms.");
    }
  }
}

export const CARTE = {
  duo_statue: {
    t: "Une statue qui chante",
    j: 8,
    d: 1,
    txt: (E) => {
      const n = S(E).st || 0;
      return n
        ? `Elle est revenue. ${n > 1 ? `C'est son voyage numéro ${n + 1}. ` : ""}La statue chante toujours, un peu plus fort. Quelque chose bouge à l'intérieur.`
        : `${lui(E)} vous offre la statue de son fondateur, en bronze, haute de quatre mètres. Elle chante à chaque heure, la nuit aussi.`;
    },
    c: [
      {
        t: "La renvoyer",
        e: (E) => `${e0(REND(S(E).st || 0))} de camion. À lui de décider.`,
        si: (E) => M.peutPayer(E, REND(S(E).st || 0)),
        f: (E) => {
          const n = S(E).st || 0;
          S(E).st = null;
          M.verse(E, -REND(n), "Transport d'une statue");
          O.envoi(E, { k: "ru", a: "st", n: n + 1 });
          return "Le chauffeur du camion connaît maintenant la chanson.";
        },
      },
      {
        t: "La garder dans le hall",
        e: (E) => `Fatigue +${3 + (S(E).st || 0)} pendant deux mois.`,
        f: (E) => {
          garde(E);
          O.envoi(E, { k: "ru", a: "stf" });
          return "Elle chante juste, au moins.";
        },
      },
      {
        t: "La scier pour voir",
        e: (E) => `15 000 €. Elle est peut-être creuse. Plus elle a voyagé, plus les chances sont grandes.`,
        f: (E) => {
          const n = S(E).st || 0;
          M.verse(E, -15, "Une scie à métaux");
          if (prive(E, "sc") < 0.12 + 0.16 * n) {
            const v = 90 + 60 * n;
            S(E).st = null;
            M.verse(E, v, "Trésor du fondateur");
            O.envoi(E, { k: "ru", a: "stf", v });
            return `Le fondateur ne croyait pas aux banques. ${e0(v)} en vieux billets, que la Banque de France accepte de reprendre.`;
          }
          garde(E);
          O.envoi(E, { k: "ru", a: "stf" });
          return "Du bronze plein, sur toute l'épaisseur. Elle chante encore, et maintenant elle grince.";
        },
      },
    ],
  },
};

export function ecran(E, eur) {
  const s = S(E),
    n = s.dor ? mois(E) : 0;
  return `<h3>À plusieurs temps</h3>${s.dor ? `<button class="co3" data-du="rs:rev" ${n < 1 ? "disabled" : ""}><strong>Réveiller votre agent dormant</strong><b>${n} mois</b><span>${n < 1 ? "Il lui faut au moins un mois." : `Aujourd'hui : ${eur(20 * n)} de dégâts, confiance des soignants −${2 * n} et recettes de soins −${n} % pendant deux mois.${n < 6 ? " Attendre augmente l'effet, et le risque." : ""}`}</span></button>` : ""}${Object.entries(
    RUSES,
  )
    .filter(([k]) => k != "dormant" || !s.dor)
    .map(([k, R]) => {
      const no = empeche(E, k);
      return `<button class="co3" data-du="rs:l:${k}" ${no ? "disabled" : ""}><strong>${R.t}</strong><b>${eur(R.c)}</b><span>${R.x}</span>${no ? `<em>${no}</em>` : ""}</button>`;
    })
    .join("")}`;
}
export const ecranMenage = (E, eur) => {
  const no = menagePret(E);
  return `<button class="co3" data-du="rs:men" ${no ? "disabled" : ""}><strong>Faire le grand ménage</strong><b>${eur(MENAGE)}</b><span>Un agent dormant est toujours trouvé, s'il y en a un. Confiance des soignants −2 pendant un mois.</span>${no ? `<em>${no}</em>` : ""}</button>`;
};
export const geste = (E, s) => {
  const [, a, k] = s.split(":");
  return a == "l" ? lance(E, k) : a == "rev" ? reveille(E) : a == "men" ? menage(E) : null;
};

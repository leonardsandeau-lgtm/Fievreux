/* Les services sans lit progressent aussi : des améliorations propres à chacun, et deux réglages de fond.
   Sources : note AP-HP du 28 février 2020 sur le codage (un codage tardif valorise moins bien les séjours) ;
   HAS et enquête Med'Rec sur la conciliation des traitements (27 447 patients de plus de 65 ans, environ une erreur par patient).
   Prix, délais et effets chiffrés : réglages du jeu. */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
const nb = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
/* c : k€ une fois. a : k€ par an. j : jours de mise en place. ap : ce qui doit exister avant. si : condition */
export const AM = {
  dim: {
    delai: {
      t: "Coder chaque séjour dans la semaine",
      x: "Deux techniciens de plus. Les séjours codés vite sont mieux décrits. Recettes +1 %.",
      c: 40,
      a: 95,
      j: 42,
      m: [["val", 1.01]],
    },
    lecture: {
      t: "Relire les dossiers avec les médecins",
      x: "Un médecin du service passe dans chaque étage. Les maladies associées ne sont plus oubliées. Recettes +1,2 %, confiance des médecins +1.",
      c: 30,
      a: 120,
      j: 56,
      ap: "delai",
      m: [
        ["val", 1.012],
        ["med", 1],
      ],
    },
    bord: {
      t: "Un tableau de bord pour chaque service",
      x: "Une page par mois, lisible. Les services repèrent leurs séjours trop longs. Séjours plus courts de 1,5 %.",
      c: 160,
      a: 35,
      j: 70,
      m: [["los", 0.985]],
    },
    prev: {
      t: "Prévoir les arrivées de la semaine",
      x: "L'historique des passages annonce les jours chargés. Petits soins des urgences 7 % plus rapides, fatigue −1.",
      c: 220,
      a: 45,
      j: 84,
      ap: "bord",
      m: [
        ["tri", 0.93],
        ["fat", -1],
      ],
    },
  },
  log: {
    conc: {
      t: "Vérifier les traitements à l'entrée et à la sortie",
      x: "Un pharmacien compare ce que le patient prenait et ce qui est prescrit. Événements indésirables −8 %, confiance des habitants +1.",
      c: 30,
      a: 130,
      j: 42,
      m: [
        ["ei", 0.92],
        ["usa", 1],
      ],
    },
    auto: {
      t: "Un automate de préparation des doses",
      x: "Une dose, un sachet, un nom. Événements indésirables −6 %, dépenses de médicaments −2 %.",
      c: 650,
      a: 50,
      j: 112,
      m: [
        ["ei", 0.94],
        ["cv", 0.98],
      ],
    },
    etage: {
      t: "Des pharmaciens dans les étages",
      x: "Ils révisent les ordonnances avec les médecins. Dépenses de médicaments −3 %, séjours plus courts de 1 %.",
      c: 20,
      a: 170,
      j: 56,
      ap: "conc",
      m: [
        ["cv", 0.97],
        ["los", 0.99],
      ],
    },
    transp: {
      t: "Une régulation des brancards",
      x: "Une seule personne attribue les trajets, sur écran. Trajets un sixième plus rapides.",
      c: 140,
      a: 70,
      j: 56,
      m: [["pas", 1.17]],
    },
  },
  rh: {
    accueil: {
      t: "Un vrai accueil pour chaque recrue",
      x: "Un badge qui marche le premier jour, et un référent pendant un mois. Candidats +8 %.",
      c: 30,
      a: 55,
      j: 28,
      m: [["rec", 1.08]],
    },
    retour: {
      t: "Préparer les retours après une absence",
      x: "Un entretien et un poste aménagé si besoin. Fatigue −2.",
      c: 20,
      a: 70,
      j: 42,
      m: [["fat", -2]],
    },
    carriere: {
      t: "Des parcours écrits avec les agents",
      x: "Chacun sait ce qui est possible, et quand. Confiance des soignants +3.",
      c: 40,
      a: 80,
      j: 70,
      ap: "accueil",
      m: [["soi", 3]],
    },
  },
  ifsi: {
    tuteurs: {
      t: "Des tuteurs formés dans chaque service",
      x: "Les stagiaires sont encadrés. Candidats +10 %.",
      c: 40,
      a: 90,
      j: 56,
      m: [["rec", 1.1]],
    },
    simu: {
      t: "Une salle de simulation",
      x: "On s'entraîne sur un mannequin avant le patient. Événements indésirables −4 %.",
      c: 280,
      a: 40,
      j: 84,
      m: [["ei", 0.96]],
    },
    apprenti: {
      t: "Des contrats d'apprentissage",
      x: "Des étudiants salariés, qui restent plus souvent. Candidats +6 %, confiance des soignants +1.",
      c: 20,
      a: 140,
      j: 84,
      ap: "tuteurs",
      m: [
        ["rec", 1.06],
        ["soi", 1],
      ],
    },
  },
};
/* un réglage de fond, qui se change quand on veut. Le premier choix est neutre */
export const MODE = {
  dim: {
    t: "La règle de codage",
    L: [
      ["Décrire ce qui est écrit", "Le codage suit le dossier. Aucun risque.", []],
      [
        "Chercher l'oubli",
        "Un quart des dossiers relus. Recettes +0,8 %, 60 000 € par an.",
        [
          ["val", 1.008],
          ["dot", -60],
        ],
      ],
      [
        "Choisir le code qui rapporte",
        "Recettes +3 %. L'assurance maladie contrôle les séjours atypiques, et réclame les sommes versées à tort.",
        [["val", 1.03]],
      ],
    ],
  },
  log: {
    t: "Le stock de médicaments",
    L: [
      ["Trois semaines", "Le stock habituel.", []],
      [
        "Dix jours",
        "70 000 € d'économies par an. Une rupture d'approvisionnement touche les services tout de suite.",
        [["dot", 70]],
      ],
      ["Deux mois", "60 000 € par an. Les ruptures passent sans bruit.", [["dot", -60]]],
    ],
  },
};
const act = (E, b) => M.actif(E, b) && !b.som && b.s >= M.cible(b, "S") * 0.5;
export function lance(E, b, k) {
  const A = AM[b.k]?.[k];
  if (
    !A ||
    b.am?.[k] ||
    (A.ap && !(b.am?.[A.ap]?.f <= E.t)) ||
    E.argent < A.c ||
    Object.values(b.am || {}).some((z) => z.f > E.t)
  )
    return null;
  M.verse(E, -A.c, `${SERV[b.k].nom} : amélioration`);
  (b.am ??= {})[k] = { f: E.t + A.j };
  V.apprends(E, b.k == "dim" ? "codage" : b.k == "log" ? "concil" : "appuis");
  return `${A.t} : en place dans ${nb(Math.round(A.j / 7), "semaine")}.`;
}
export const regleMode = (E, b, i) => {
  if (!MODE[b.k]) return;
  b.md = i;
  b.mdT = E.t;
  V.apprends(E, b.k == "dim" ? "codage" : "concil");
};
export function modifs(E) {
  const m = [];
  for (const b of E.bats) {
    if (!AM[b.k] || !b.ok || !act(E, b)) continue;
    for (const k in b.am || {}) {
      const A = AM[b.k][k];
      if (b.am[k].f > E.t) continue;
      for (const [cle, v] of A.m) m.push({ cle, v });
      m.push({ cle: "dot", v: -A.a });
    }
    for (const [cle, v] of MODE[b.k]?.L[b.md || 0][2] || []) m.push({ cle, v });
  }
  return m;
}
export function passe(E) {
  const j = Math.floor(E.t);
  for (const b of E.bats) {
    for (const k in b.am || {})
      if (!b.am[k].d && b.am[k].f <= E.t) {
        b.am[k].d = 1;
        E.ev.push(["dit", `${SERV[b.k].nom} : « ${AM[b.k][k].t} » est en place.`]);
      }
  }
  if (E.seul || E.nuit || E.noir || E.inc || E.cartes?.length) return;
  const d = E.bats.find((b) => b.k == "dim" && b.ok),
    l = E.bats.find((b) => b.k == "log" && b.ok);
  if (d?.md == 2 && E.t - d.mdT > 190 && j > (E.ctrlT ?? 0) && j % 7 == 0 && V.de1(E, "ctrl" + j) < 0.12) {
    E.ctrlT = j + 300;
    V.pose(E, "controle");
  }
  if (l && l.md != 2 && j > (E.rupT ?? 500) && j % 7 == 0 && V.de1(E, "rup" + j) < 0.05) {
    E.rupT = j + 330;
    V.pose(E, "rupture");
  }
}
const du = (E) => Math.round((E.an.rec * 0.03 + (E.passe.at(-1)?.rec || 0) * 0.02) / 10) * 10;
export const CARTE = {
  controle: {
    t: "L'assurance maladie contrôle vos séjours",
    j: 21,
    d: 0,
    txt: (E) =>
      `Un médecin contrôleur a relu cent dossiers. Une partie des codes ne correspond pas à ce qui est écrit. Somme réclamée : ${du(E).toLocaleString("fr")} 000 €.`,
    c: [
      {
        t: "Rembourser et revenir au dossier",
        e: (E) => `${du(E).toLocaleString("fr")} 000 € maintenant. Le codage redevient fidèle.`,
        f: (E) => {
          M.verse(E, -du(E));
          const b = E.bats.find((b) => b.k == "dim");
          if (b) b.md = 0;
          V.conf(E, "tut", -2);
          return "La somme est rendue. Le médecin contrôleur a trouvé une écriture lisible, et l'a signalée aussi.";
        },
      },
      {
        t: "Contester devant la commission",
        e: "Un an de procédure. Une chance sur trois d'en payer la moitié, sinon une pénalité d'un quart en plus.",
        f: (E) => {
          const g = V.de1(E, "cont" + Math.floor(E.t)) < 0.34;
          M.verse(E, -Math.round(du(E) * (g ? 0.5 : 1.25)));
          V.conf(E, "tut", g ? -1 : -5);
          return g
            ? "La moitié des séjours était bien codée. L'autre moitié est remboursée."
            : "La commission confirme, et ajoute une pénalité. Le dossier fait maintenant quatre cents pages.";
        },
      },
    ],
  },
  rupture: {
    t: "Un antibiotique manque dans tout le pays",
    j: 7,
    d: 1,
    txt: (E) => {
      const b = E.bats.find((b) => b.k == "log");
      return `Le fabricant annonce six semaines de rupture. ${b?.md == 1 ? "Votre stock tient dix jours." : "Votre stock tient trois semaines."}`;
    },
    c: [
      {
        t: "Acheter ailleurs, au prix demandé",
        e: (E) => `${E.bats.find((b) => b.k == "log")?.md == 1 ? "180" : "90"} 000 €, une fois.`,
        f: (E) => {
          M.verse(E, E.bats.find((b) => b.k == "log")?.md == 1 ? -180 : -90);
          return "Les boîtes arrivent avec une notice en finnois. La pharmacie l'a traduite.";
        },
      },
      {
        t: "Changer de protocole avec les médecins",
        e: "Séjours plus longs de 3 % pendant six semaines, 1,5 % si des pharmaciens travaillent dans les étages.",
        f: (E) => {
          const b = E.bats.find((b) => b.k == "log"),
            ok = b?.am?.etage?.f <= E.t;
          V.effet(E, "los", ok ? 1.015 : 1.03, b?.md == 1 ? 56 : 42);
          return ok
            ? "Les pharmaciens des étages avaient déjà la liste des équivalents."
            : "Chaque service a trouvé sa solution. Il y en a onze.";
        },
      },
    ],
  },
};
export const SAVOIR = {
  codage: [
    "Un séjour mal codé est un soin mal payé",
    "L'information médicale traduit chaque séjour en codes, qui fixent la recette. Un codage tardif décrit moins bien les séjours, et les séjours non transmis ne sont pas valorisés. L'assurance maladie contrôle les dossiers et récupère les sommes versées à tort. Les pourcentages sont des réglages du jeu.",
    "AP-HP, note sur les impacts de la grève du codage, 28 février 2020 ; ATIH, guide du contrôle T2A, 2018",
  ],
  concil: [
    "Comparer les traitements à chaque passage",
    "À l'entrée, au transfert et à la sortie, on compare ce que le patient prenait et ce qui est prescrit. L'enquête Med'Rec, dans neuf établissements, a trouvé environ une erreur par patient de plus de 65 ans. Les effets chiffrés du jeu sont des réglages.",
    "Haute Autorité de santé, conciliation des traitements médicamenteux ; enquête Med'Rec, 27 447 patients",
  ],
  appuis: [
    "Les services sans lit font tenir les autres",
    "Un accueil, un tutorat, un retour préparé : ces dépenses n'apparaissent dans aucun séjour, et se lisent dans les départs. Les effets chiffrés sont des réglages du jeu.",
    "réglage du jeu",
  ],
};
/* la fiche : ce qui est en place, ce qui avance, ce qui est possible */
export function fiche(E, b, eur) {
  const L = AM[b.k];
  if (!L || !b.ok) return "";
  const enc = Object.values(b.am || {}).some((z) => z.f > E.t),
    Mo = MODE[b.k];
  return `<section><h3>Faire progresser le service</h3>${act(E, b) ? "" : "<p><b>Sans la moitié de son équipe, rien de tout cela n'agit.</b></p>"}${Object.entries(
    L,
  )
    .map(([k, A]) => {
      const z = b.am?.[k],
        bl = A.ap && !(b.am?.[A.ap]?.f <= E.t);
      return z
        ? `<div class="amf ${z.f <= E.t ? "ok" : ""}"><b>${A.t}</b><span>${z.f <= E.t ? "En place" : `Encore ${nb(Math.max(1, Math.ceil((z.f - E.t) / 7)), "semaine")}`}</span></div>`
        : `<button class="bt ch g" data-am="${b.id}:${k}" ${bl || enc || E.argent < A.c ? "disabled" : ""}>${A.t}<small>${A.x}<br><b>${eur(A.c)}, puis ${eur(A.a)} par an.</b>${bl ? ` D'abord : ${L[A.ap].t.toLowerCase()}.` : enc ? " Une amélioration à la fois." : ""}</small></button>`;
    })
    .join(
      "",
    )}</section>${Mo ? `<section><h3>${Mo.t}</h3><div class="sg">${Mo.L.map((z, i) => `<button data-md="${b.id}:${i}" aria-pressed="${(b.md || 0) == i}">${z[0]}</button>`).join("")}</div><p>${Mo.L[b.md || 0][1]}</p></section>` : ""}`;
}

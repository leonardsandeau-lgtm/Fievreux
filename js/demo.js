/* La population bouge : la croissance de fond, des événements tirés au hasard, et la manière de tenir l'hôpital.
   Les événements se recalculent à partir du grain de la partie ; ce que font les hôpitaux est inscrit dans E.vi.X (k:"pop"). Deux ordinateurs voient donc la même ville.
   Bornes promises à Léonard : 6 % au plus pour un événement, 12 % pour une épidémie très mal tenue (dont moins de 1 % de décès), jamais moins de 70 % de la population de départ.
   Tous les chiffres sont des réglages du jeu. */
import * as TR from "./trio.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as VI from "./ville.js";
const AN = 364,
  lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  nf = (n) => n.toLocaleString("fr"),
  doux = (x) => {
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

const R = (E) => (E.vi?.X || []).filter((x) => x.k == "ryt");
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
const POP = (E) => (E.vi?.X || []).filter((x) => x.k == "pop");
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
const inscris = (E, c, v, t, d = 90) => {
  v = lim(Math.round(v * poids(E) * 1e4) / 1e4, -0.12, 0.06);
  if (!v) return 0;
  const s = VI.site(E),
    n = POP(E)
      .filter((x) => x.s == s)
      .reduce((m, x) => Math.max(m, x.n + 1), 0);
  VI.ajoute(E, { k: "pop", s, n, c, v, t, d, j: Math.floor(E.t) + 10 });
  return v;
};
export const sain = (x) =>
  x.k != "pop" || (Math.abs(x.v) <= 0.12 && x.d > 0 && typeof x.t == "string" && x.t.length < 90);
const gens = (E, v) => nf(Math.max(100, Math.round((Math.abs(v) * VI.habitants(E)) / 100) * 100));

/* ---------- l'épidémie : même date pour les deux hôpitaux, un automne sur trois environ */
const date = (E, k) => (Math.floor(debut(E) / AN) + 1 + 3 * k + (V.de1(E, "ep" + k) < 0.5 ? 0 : 1)) * AN + 300;
/* les malades que l'hôpital n'a pas pu garder : repartis sans avoir été vus, ou envoyés ailleurs */
const perdus = (E) => (E.partis || 0) + 0.35 * (E.transf || 0);
const morts = (E) => (E.morts || []).filter((m) => m.t > E.t - 90 && m.c != "incendie").length;
function epidemie(E, j) {
  const e = (E.ep ??= { k: 0 });
  if (!e.st) {
    const D = date(E, e.k);
    if (j < D) return;
    if (j > D + 20 || (E.termine && !E.duo && j > 5 * AN)) {
      if (j > D + 20) e.k++;
      return;
    }
    e.st = 1;
    e.t0 = j;
    e.sc = 0;
    V.pose(E, "ep_alerte");
    return;
  }
  const d = j - e.t0;
  if (e.st == 1 && d >= 18) {
    e.st = 2;
    e.p0 = perdus(E);
    e.m0 = morts(E);
    e.n = 0;
    e.f = 0;
    V.effet(E, "vague", 1.28, 63);
    V.effet(E, "p:infection", 1.5, 63);
    E.ev.push(["dit", "L'épidémie arrive en ville. Neuf semaines difficiles commencent aux urgences."]);
  }
  if (e.st >= 2) {
    const S = E.bats.filter((b) => b.s && b.ok);
    e.n++;
    e.f += S.reduce((s, b) => s + b.fat, 0) / (S.length || 1);
  }
  if (e.st == 2 && d >= 34) {
    e.st = 3;
    V.pose(E, "ep_pic");
  }
  if (e.st == 3 && d >= 58) {
    e.st = 4;
    V.pose(E, "ep_equipes");
  }
  if (e.st == 4 && d >= 88) {
    const att = M.demandeAn(E) * 63,
      re = lim((perdus(E) - e.p0) / att / 0.16),
      mo = lim((morts(E) - e.m0 - 2) / 12),
      fa = lim((e.f / e.n - 35) / 40),
      n = Math.round(lim(0.42 * (1 - re) + 0.18 * (1 - mo) + 0.12 * (1 - fa) + (0.28 * e.sc) / 6) * 100);
    bilan(E, n, re, mo, fa);
    E.ep = { k: e.k + 1, der: n };
  }
}
/* n : la tenue de l'hôpital sur 100 */
export const effetEp = (n) => (n >= 78 ? 0.05 : n >= 62 ? 0.02 : n >= 48 ? -0.02 : n >= 32 ? -0.06 : -0.12);
function bilan(E, n, re, mo, fa) {
  const v = effetEp(n),
    w = v * poids(E),
    P = VI.habitants(E),
    pire = [
      [re, "trop de malades ont dû être soignés ailleurs"],
      [mo, "les décès ont augmenté dans vos services"],
      [fa, "les équipes ont fini épuisées"],
    ].sort((a, b) => b[0] - a[0])[0],
    dc = v < 0 ? Math.max(10, Math.round((P * Math.min(0.008, -v * 0.066) * poids(E)) / 10) * 10) : 0;
  inscris(
    E,
    "ep",
    v,
    v > 0
      ? "Une épidémie bien tenue par l'hôpital"
      : v < -0.05
        ? "Une épidémie mal gérée : des familles partent"
        : "Une épidémie éprouvante",
    v < 0 ? 70 : 160,
  );
  E.ev.push([
    "dit",
    v > 0
      ? `L'épidémie est finie, et l'hôpital a tenu. ${gens(E, w)} personnes environ choisiront de s'installer ici.`
      : `L'épidémie est finie. ${gens(E, w)} habitants vont quitter la ville${pire[0] > 0.25 ? ` : ${pire[1]}` : ""}. On compte ${nf(dc)} décès de plus que l'année passée.`,
  ]);
  V.conf(E, "usa", v > 0 ? 4 : v < -0.05 ? -6 : -2);
}

/* ---------- une fois par jour */
export function passe(E) {
  const j = Math.floor(E.t),
    s = VI.site(E),
    f = (E.dm ??= {});
  if (!R(E).some((x) => x.s == s)) VI.ajoute(E, { k: "ryt", s, n: 0, j: j < 20 ? 0 : j });
  for (const z of evenements(E))
    if (z.i > (f.i ?? -1)) {
      f.i = z.i;
      if (j - z.j > 15) continue;
      const e = EVEN[z.e];
      if (e.c) V.pose(E, e.c);
      else
        E.ev.push([
          "dit",
          `${e.t}. ${e.x} ${z.v > 0 ? "La ville gagnera" : "La ville perdra"} environ ${gens(E, z.v)} habitants.`,
        ]);
    }
  epidemie(E, j);
  /* une crise bien ou mal tenue se raconte en ville */
  for (const c of E.csH?.L || [])
    if (c.t > (f.cs ?? j - 1)) {
      f.cs = c.t;
      if (c.g > 1) inscris(E, "crise", -0.008 * c.g, "Une crise mal tenue à l'hôpital");
    }
  /* chaque trimestre, les familles comparent */
  const q = Math.floor(j / 91);
  if (f.q == null) {
    f.q = q;
    f.p = perdus(E);
  } else if (q > f.q) {
    const dem = M.demandeAn(E) * 91,
      ref = lim((perdus(E) - f.p) / dem / 0.15),
      a = (k) => (E.bats.some((b) => b.k == k && b.ok && !b.som && b.ouv !== 0) ? 1 : 0),
      u = (E.conf.usa - 55) / 45,
      v =
        j < 200
          ? 0
          : lim(0.007 * u + 0.0015 * (a("mat") + a("rea") + a("chir") + a("ped")) - 0.013 * ref, -0.018, 0.012);
    f.q = q;
    f.p = perdus(E);
    if (Math.abs(v) > 0.002)
      inscris(
        E,
        "soin",
        v,
        v > 0
          ? "L'hôpital donne envie de s'installer"
          : ref > 0.5
            ? "Trop de malades doivent se soigner ailleurs"
            : "L'hôpital inquiète les habitants",
      );
    f.s = (f.s || 0) + v;
    if (q % 4 == 0) {
      if (f.s < -0.02)
        E.ev.push([
          "dit",
          `Des familles quittent la ville et citent l'hôpital parmi les raisons : ${gens(E, f.s * poids(E))} habitants de moins en un an.`,
        ]);
      else if (f.s > 0.025)
        E.ev.push([
          "dit",
          `${gens(E, f.s * poids(E))} personnes se sont installées en ville cette année en citant l'hôpital parmi les raisons.`,
        ]);
      f.s = 0;
    }
  }
}

const ch = (t, e, f, si) => ({ t, e, f, ...(si ? { si } : {}) }),
  pay = (E, c, l) => M.verse(E, -c, l),
  pt = (E, n) => {
    E.ep && (E.ep.sc = (E.ep.sc || 0) + n);
  };
export const CARTE = {
  dm_usine: {
    t: "La conserverie ferme",
    j: 21,
    d: 2,
    txt: "Trois cents emplois disparaissent. Des familles préparent leur départ, et la mairie demande qui peut aider.",
    c: [
      ch(
        "Former et recruter une partie des salariés",
        "120 000 €. Des candidats en plus pendant un an, et moins de départs.",
        (E) => {
          pay(E, 120, "Formation des salariés de la conserverie");
          V.effet(E, "rec", 1.12, 364);
          inscris(E, "aide", 0.022, "L'hôpital recrute après la fermeture de la conserverie", 160);
          return "Quarante personnes entrent en formation. Le brancardage gagne un ancien chef de quai qui ne perd jamais un colis.";
        },
        (E) => M.peutPayer(E, 120),
      ),
      ch(
        "Ouvrir une consultation gratuite aux familles",
        "40 000 €. Confiance des habitants +4, et quelques départs évités.",
        (E) => {
          pay(E, 40, "Consultation pour les familles de la conserverie");
          V.conf(E, "usa", 4);
          inscris(E, "aide", 0.01, "L'hôpital soutient les familles de la conserverie", 160);
          return "La salle d'attente se remplit. On y parle surtout de loyers, et un peu de tension.";
        },
        (E) => M.peutPayer(E, 40),
      ),
      ch(
        "Exprimer votre solidarité",
        "Gratuit, et sans effet sur les départs.",
        () => "Votre communiqué paraît en page neuf, sous les horaires de marée.",
      ),
    ],
  },
  dm_loyers: {
    t: "Les loyers s'envolent",
    j: 21,
    d: 2,
    txt: "Les locations de vacances remplacent les locations tout court. De jeunes ménages partent, dont certains de vos agents.",
    c: [
      ch(
        "Réserver des logements pour vos agents",
        "90 000 €. Des candidats en plus pendant un an, et moins de départs.",
        (E) => {
          pay(E, 90, "Logements réservés aux agents");
          V.effet(E, "rec", 1.1, 364);
          V.conf(E, "soi", 3);
          inscris(E, "aide", 0.016, "L'hôpital loge une partie de ses agents", 160);
          return "Vingt-deux clés sont remises. Une infirmière habite maintenant à quatre minutes, et n'a plus d'excuse.";
        },
        (E) => M.peutPayer(E, 90),
      ),
      ch(
        "Demander à la mairie de limiter les locations de vacances",
        "Confiance des habitants +2. La moitié des hôteliers vous remercie, l'autre moitié loue des appartements.",
        (E) => {
          V.conf(E, "usa", 2);
          inscris(E, "aide", 0.007, "La mairie limite les locations de vacances", 200);
          return "Le conseil municipal débat pendant cinq heures. Le règlement passe, avec onze exceptions.";
        },
      ),
      ch(
        "Laisser faire le marché",
        "Rien à payer. Les départs suivent leur cours.",
        () => "Deux internes partagent désormais un studio et un seul bureau.",
      ),
    ],
  },
  dm_bureaux: {
    t: "Une administration déménage ses bureaux",
    j: 21,
    d: 1,
    txt: "Cent dix agents sont mutés à trois heures de route. Leurs conjoints cherchent un emploi, ou une raison de rester.",
    c: [
      ch(
        "Recevoir les conjoints qui cherchent un poste",
        "60 000 €. Des candidats en plus pendant six mois, et moins de départs.",
        (E) => {
          pay(E, 60, "Accueil des conjoints");
          V.effet(E, "rec", 1.12, 182);
          inscris(E, "aide", 0.013, "L'hôpital recrute après un départ d'administration", 160);
          return "Dix-neuf entretiens en deux jours. Le service du personnel gagne une championne des tableaux croisés.";
        },
        (E) => M.peutPayer(E, 60),
      ),
      ch("Récupérer le mobilier de bureau", "Gratuit. Moral des soignants +2.", (E) => {
        V.conf(E, "soi", 2);
        return "Soixante fauteuils à roulettes arrivent. Une course a eu lieu dans le couloir des consultations, et personne ne donne le nom du vainqueur.";
      }),
    ],
  },
  ep_alerte: {
    t: "Une maladie nouvelle approche",
    j: 16,
    d: 2,
    txt: "Les hôpitaux voisins voient arriver beaucoup de patients fiévreux. L'épidémie sera ici dans moins de trois semaines, et durera neuf semaines. Si l'hôpital est débordé, des habitants quitteront la ville.",
    c: [
      ch(
        "Renforcer les urgences et la médecine",
        "140 000 €. Patients vus plus vite pendant l'épidémie.",
        (E) => {
          pay(E, 140, "Renforts avant l'épidémie");
          V.effet(E, "los", 0.93, 90);
          V.effet(E, "rec", 1.15, 60);
          pt(E, 2);
          return "Des lits sont ajoutés, des retraités rappelés. L'une d'eux demande si le café est toujours aussi mauvais. Il l'est.";
        },
        (E) => M.peutPayer(E, 140),
      ),
      ch(
        "Préparer la ville avec les médecins et la mairie",
        "50 000 €. Moins de malades aux urgences pendant l'épidémie.",
        (E) => {
          pay(E, 50, "Prévention avant l'épidémie");
          V.effet(E, "vague", 0.92, 90);
          V.conf(E, "usa", 2);
          pt(E, 2);
          return "Masques, vaccins, numéros utiles. La brochure existe aussi en gros caractères, et c'est la plus demandée.";
        },
        (E) => M.peutPayer(E, 50),
      ),
      ch(
        "Attendre de voir",
        "Rien à payer. Rien de prêt non plus.",
        () => "Vous rangez l'alerte dans un dossier « À suivre ». Il suivra.",
      ),
    ],
  },
  ep_pic: {
    t: "L'épidémie est à son plus haut",
    j: 12,
    d: 2,
    txt: "Les urgences débordent, et les lits de médecine sont pleins. Il faut faire de la place.",
    c: [
      ch(
        "Reporter les opérations programmées",
        "Aucune opération prévue pendant dix-huit jours. Les lits de chirurgie servent à tous.",
        (E) => {
          E.stopProg = Math.max(E.stopProg || 0, E.t + 18);
          V.conf(E, "usa", -1);
          pt(E, 2);
          return "Les patients sont rappelés un par un. Une dame propose de garder son genou « encore un peu ».";
        },
        (E) => E.bats.some((b) => b.k == "bloc" && b.ok),
      ),
      ch(
        "Payer des lits dans les cliniques voisines",
        "110 000 €. Séjours plus courts pendant deux mois.",
        (E) => {
          pay(E, 110, "Lits loués pendant l'épidémie");
          V.effet(E, "los", 0.9, 56);
          pt(E, 2);
          return "Trente patients partent en ambulance vers des chambres avec vue sur un parking très bien tenu.";
        },
        (E) => M.peutPayer(E, 110),
      ),
      ch("Demander à chacun de tenir", "Rien à payer. Fatigue en hausse dans tous les services.", (E) => {
        for (const b of E.bats) if (b.s) b.fat = Math.min(96, b.fat + 7);
        return "Votre message commence par « Je sais pouvoir compter sur vous ». La suite n'a pas été lue.";
      }),
    ],
  },
  ep_equipes: {
    t: "Les équipes n'en peuvent plus",
    j: 12,
    d: 2,
    txt: "Sept semaines d'épidémie. Les plannings tiennent avec du ruban adhésif, et les soignants tombent malades à leur tour.",
    c: [
      ch(
        "Payer des renforts pour donner des repos",
        "90 000 €. Fatigue en baisse partout.",
        (E) => {
          pay(E, 90, "Renforts en fin d'épidémie");
          for (const b of E.bats) if (b.s) b.fat = Math.max(10, b.fat - 10);
          V.conf(E, "soi", 4);
          pt(E, 2);
          return "Quarante-huit heures de repos pour tout le monde, à tour de rôle. Quelqu'un a dormi dix-neuf heures. On a vérifié.";
        },
        (E) => M.peutPayer(E, 90),
      ),
      ch("Dire la vérité aux habitants", "Confiance des habitants +3, moins de visites aux urgences.", (E) => {
        V.conf(E, "usa", 3);
        V.effet(E, "vague", 0.95, 35);
        pt(E, 1);
        return "Vous parlez onze minutes sans une phrase creuse. La vidéo est vue neuf mille fois, dont quarante par votre mère.";
      }),
      ch("Tenir encore deux semaines", "Rien à payer. Moral des soignants −5.", (E) => {
        V.conf(E, "soi", -5);
        return "Ils tiennent. Ils s'en souviendront aussi.";
      }),
    ],
  },
};
/* la courbe, depuis le premier jour */
export function courbe(E) {
  const T = Math.max(28, E.t),
    n = 48,
    Y = Array.from({ length: n + 1 }, (_, i) => VI.popu(E, (T * i) / n)),
    a = Math.min(...Y) * 0.92,
    b = Math.max(...Y) * 1.02,
    w = 640,
    h = 150,
    x = (i) => (i / n) * w,
    y = (v) => h - ((v - a) / (b - a)) * h,
    A = Math.floor(T / AN),
    d = Y.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  return `<svg viewBox="0 0 680 190" class="sk" role="img" aria-label="Population depuis le début : de ${nf(Math.round(Y[0]))} à ${nf(Math.round(Y[n]))} habitants"><g transform="translate(20 6)"><path d="${d}L${w} ${h}L0 ${h}Z" fill="#8fc7e6"/><path d="${d}" fill="none" stroke="#152a63" stroke-width="5"/>${Array.from({ length: A + 1 }, (_, i) => (((i * AN) / T) * w < w - 46 ? `<text x="${((i * AN) / T) * w}" y="${h + 24}" fill="currentColor">An ${i + 1}</text>` : "")).join("")}</g></svg>`;
}
export function ecran(E) {
  const L = causes(E)
    .filter((z) => Math.abs(z.v) >= 0.001)
    .slice(0, 6);
  return `<section class="pan"><h2>La population depuis votre arrivée</h2>${courbe(E)}${L.length ? `<dl class="cq">${L.map((z) => `<dt>${z.t}${E.duo && z.s != null ? ` (${TR.hopDe(E, z.s)})` : ""}</dt><dd><b>${z.v > 0 ? "+" : "−"}${(Math.abs(z.v) * 100).toLocaleString("fr", { maximumFractionDigits: 1 })}\u00a0%</b></dd>`).join("")}</dl>` : ""}</section>`;
}

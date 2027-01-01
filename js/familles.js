/* Les familles de crises : ce qui arrive, où, à qui, et ce que l'on peut faire. La mécanique est dans js/crises.js.
   Cinq façons de jouer : partager des moyens (m:"part"), trouver une cause (m:"enq"), contenir ce qui avance (m:"front"), chercher quelqu'un (m:"cher"), recevoir un afflux (m:"aff").
   Un texte ne nomme un service que s'il existe : les lieux viennent des bâtiments de la partie.
   Effets d'un dégât : T transferts, M décès possible, H jours à moitié capacité, C dépense en milliers d'euros, F fatigue, U confiance des habitants, S confiance des soignants. */
import { SERV, pont } from "./donnees.js";
import * as M from "./moteur.js";
import { aLocal } from "./reseau.js";
import * as VI from "./territoire.js";
export const B = (E, k) => E.bats.filter((b) => b.k == k && M.actif(E, b)),
  soin = (E) => E.bats.filter((b) => SERV[b.k].g == "soin" && M.actif(E, b));
const un = (E, ...K) => {
  for (const k of K) {
    const b = B(E, k)[0];
    if (b) return b;
  }
  return null;
};
const l = (b, p = 1, n) => b && { b: b.id, n: n || SERV[b.k].nom, p },
  I = (E) => E.ile,
  pt = (n, x, z, p = 1) => ({ p: [x, z], n, q: p });
const LIEU = {
  pont: (E) => pt("Entrée du pont", pont(E), I(E).z1),
  nord: (E) => pt("Rive nord", (I(E).x0 + I(E).x1) / 2, I(E).z0),
  ouest: (E) => pt("Rive ouest", I(E).x0, (I(E).z0 + I(E).z1) / 2),
  est: (E) => pt("Rive est", I(E).x1, (I(E).z0 + I(E).z1) / 2),
  coin: (E) => pt("Chaufferie", I(E).x0 + 1, I(E).z0 + 1),
  cour: (E) => pt("Cour de service", I(E).x1 - 1, I(E).z1 - 1),
};
const jardin = (E) => {
  const b = E.bats.find((b) => b.k == "arb" && b.ok);
  return b ? { b: b.id, n: "Jardin", p: 1 } : LIEU.nord(E);
};
const plein = (E) =>
  soin(E)
    .filter((b) => b.k != "urg")
    .sort((a, b) => b.occ - a.occ || a.id - b.id);
const ts = (E, P = {}) =>
  [...soin(E), ...E.bats.filter((b) => SERV[b.k].g == "tech" && M.actif(E, b))]
    .filter((b, i, L) => L.indexOf(b) == i)
    .map((b) => l(b, P[b.k] ?? 0.75));
const dehors = (E) => [LIEU.pont(E), LIEU.nord(E), LIEU.ouest(E), LIEU.est(E)];
const mois = (E, ...m) => m.includes(M.mois(E)),
  chantier = (E) => E.bats.find((b) => b.ch);
export const FAM = {
  /* ---------- partager des moyens qui ne suffisent pas */
  courant: {
    m: "part",
    t: "Plus de courant sur l'île",
    u: ["groupe mobile", "groupes mobiles"],
    ex: "elec",
    g: "L'électricité",
    not: "coupure",
    si: (E) => E.bats.length > 5,
    po: (E) => 1.6 - (aLocal(E, "ele") ? 0.6 : 0),
    deb: [
      "Le câble qui passe sous le pont a lâché. Le secours alimente les couloirs, et peu de chose au-delà.",
      "Un poste électrique a brûlé en ville. Le secours de l'hôpital a démarré, à moitié.",
    ],
    L: (E) => ts(E, { rea: 1.7, bloc: 1.4, dia: 1.2, urg: 1.1, ima: 0.9, lab: 0.8 }),
    aide: (E) => (aLocal(E, "ele") ? 0.72 : 1),
    sg: ["Le secours électrique a mis onze secondes à démarrer pendant l'essai du mois. Il en faut moins de dix."],
    me: {
      t: "Couper le confort partout",
      e: "Ni climatisation, ni cuisine, ni ascenseur pour le public. Tout se dégrade moins vite.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.78);
        x.usa(-4);
        return "Repas froids pour tout le monde. Les visiteurs prennent l'escalier.";
      },
    },
    deg: [
      ["les batteries sont vides, on ventile à la main", "MF6"],
      ["les appareils s'arrêtent, il faut évacuer", "T2"],
      ["une carte électronique a grillé au retour du courant", "H4C40"],
    ],
  },
  oxygene: {
    m: "part",
    t: "La pression d'oxygène baisse",
    u: ["équipe avec bouteilles", "équipes avec bouteilles"],
    ex: "elec",
    g: "Les fluides médicaux",
    not: "cs_oxygene",
    si: (E) => soin(E).length > 4,
    po: () => 1,
    deb: [
      "Une alarme sonne au tableau des gaz médicaux. Une canalisation fuit, personne ne sait encore où.",
      "Le camion de livraison a reculé dans la cuve d'oxygène. La vanne est tordue.",
    ],
    L: (E) =>
      ts(E, { rea: 1.9, urg: 1.3, bloc: 1.3, med: 1 }).filter(
        (s) => !["ima", "lab"].includes(E.bats.find((b) => b.id == s.b)?.k),
      ),
    sg: ["Un technicien a noté une consommation d'oxygène en hausse, sans patient de plus."],
    me: {
      t: "Fermer la canalisation étage par étage",
      e: "La fuite est trouvée plus tôt. Chaque service passe une heure sur bouteilles.",
      c: 20,
      f: (E, c, x) => {
        x.G(0.72);
        x.hausse(9);
        return "La fuite était derrière un faux plafond, refait l'an dernier.";
      },
    },
    deg: [
      ["les bouteilles sont vides avant la relève", "MF5"],
      ["les patients sous oxygène partent en urgence", "T3"],
      ["une équipe entière reste au lit des patients", "F10"],
    ],
  },
  eau: {
    m: "part",
    t: "L'eau est coupée",
    u: ["citerne", "citernes"],
    ex: "elec",
    g: "L'eau",
    not: "cs_eau",
    si: (E) => soin(E).length > 3,
    po: () => 1,
    deb: [
      "Une conduite a cédé en ville. Les robinets de l'île toussent, puis se taisent.",
      "L'eau sort brune des robinets. La ville demande de ne plus en boire ni s'en servir.",
    ],
    L: (E) => ts(E, { dia: 2, bloc: 1.3, urg: 1, lab: 0.9 }),
    sg: ["Le compteur d'eau tourne la nuit, quand tout le monde dort."],
    me: {
      t: "Eau en bouteille pour boire, lingettes pour la toilette",
      e: "60 000 €. La demande baisse partout.",
      c: 60,
      f: (E, c, x) => {
        x.G(0.76);
        return "Les palettes reviennent à l'entrée. Cette fois, tout le monde les salue.";
      },
    },
    deg: [
      ["plus rien n'est propre, les entrées s'arrêtent", "H3"],
      ["des patients doivent partir ailleurs", "T3"],
      ["les équipes se lavent les mains à la gourde", "F6U2"],
    ],
  },
  chaleur: {
    m: "part",
    t: "Trente-neuf degrés dans les chambres",
    u: ["climatiseur mobile", "climatiseurs mobiles"],
    ex: "elec",
    g: "Le confort d'été",
    not: "canicule",
    si: (E) => mois(E, 5, 6, 7) && soin(E).length > 2,
    po: () => 1.8,
    deb: [
      "Troisième nuit au-dessus de 25 degrés. Les étages du haut ne refroidissent plus.",
      "La chaleur dure depuis six jours. Les plus âgés ne demandent plus à boire.",
    ],
    L: (E) =>
      ts(E, { ger: 1.7, med: 1.2, rea: 1.1, smr: 1.2, lab: 0.9, urg: 1 }).map((s) => {
        const b = E.bats.find((z) => z.id == s.b);
        s.p *= 1 + 0.1 * ((b?.niv || 1) - 1);
        return s;
      }),
    aide: (E) => (E.bats.filter((b) => b.k == "arb").length >= 5 ? 0.78 : 1),
    sg: ["Il fait déjà 29 degrés à 9 heures dans l'escalier est."],
    me: {
      t: "Ouvrir une salle fraîche commune",
      e: "Les patients qui marchent y passent trois heures par jour. Deux soignants la tiennent.",
      c: 15,
      f: (E, c, x) => {
        x.G(0.78);
        x.fat(4);
        return "Le jeu de cartes de la salle fraîche a désormais un classement.";
      },
    },
    deg: [
      ["un patient âgé n'a pas supporté la nuit", "MU2"],
      ["les réfrigérateurs de médicaments ont lâché", "C70"],
      ["trois soignants font un malaise", "F10S2"],
    ],
  },
  penurie2: {
    m: "part",
    t: "Un antibiotique manque partout",
    u: ["carton d'antibiotiques", "cartons d'antibiotiques"],
    ex: "hyg",
    g: "Les stocks",
    not: "penurie",
    si: (E) => soin(E).length > 2,
    po: (E) => (B(E, "log").length ? 0.6 : 1.2),
    deb: [
      "Le fabricant arrête une ligne de production. Il reste quelques cartons, et chaque service les réclame.",
      "Un lot entier est rappelé. Ce qui reste tient sur une étagère.",
    ],
    L: (E) =>
      ts(E, { med: 1.4, rea: 1.5, ger: 1.1, bloc: 1.1 }).filter(
        (s) => !["ima", "lab", "dia"].includes(E.bats.find((b) => b.id == s.b)?.k),
      ),
    sg: ["Le grossiste livre la moitié des quantités commandées, sans explication."],
    me: {
      t: "Remplacer quand un autre médicament convient",
      e: "Les médecins relisent chaque ordonnance. Séjours un peu plus longs pendant un mois.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.68);
        x.effet("los", 1.03, 30);
        return "Un tiers des ordonnances pouvait changer. Personne ne les avait relues depuis longtemps.";
      },
    },
    deg: [
      ["une infection s'aggrave faute de traitement", "MU2"],
      ["achat au prix fort, à un inconnu", "C110"],
      ["deux patients partent là où il en reste", "T2"],
    ],
  },
  isole: {
    m: "part",
    t: "La tempête ferme le pont",
    u: ["rotation de bateau", "rotations de bateau"],
    ex: "pont",
    g: "L'isolement de l'île",
    not: "tempete",
    si: (E) => mois(E, 0, 1, 2, 8, 9, 10) && soin(E).length > 2,
    po: () => 1.2,
    deb: [
      "La mer passe sur le tablier. Personne n'entre, personne ne sort. L'équipe de nuit ne sera pas relevée.",
      "Un cargo dérive contre les piles. Le pont est fermé jusqu'à l'inspection.",
    ],
    av: (E) => {
      E.pontF = E.t + 3.2 * (E.acc?.p2?.ok ? 0.5 : 1);
    },
    L: (E) =>
      [LIEU.pont(E), ...ts(E, { rea: 1.5, urg: 1.3, dia: 1.5 })].map((s, i) =>
        i ? s : { ...s, n: "Relève des équipes", q: 1.5 },
      ),
    sg: ["La météo marine annonce un avis de coup de vent. Les goélands sont rentrés dans la cour."],
    me: {
      t: "Loger les équipes sur place",
      e: "50 000 €. Lits de camp, repas de nuit, repos rendus plus tard.",
      c: 50,
      f: (E, c, x) => {
        x.G(0.74);
        x.fat(3);
        x.soi(3);
        return "Quelqu'un a retrouvé une guitare. Quelqu'un d'autre l'a cachée.";
      },
    },
    deg: [
      ["les réserves sont vides", "C50F4"],
      ["un transfert urgent n'a pas pu partir", "M"],
      ["les mêmes agents travaillent depuis trente heures", "F12S3"],
    ],
  },
  ascenseur: {
    m: "part",
    t: "Les ascenseurs s'arrêtent",
    u: ["équipe de portage", "équipes de portage"],
    ex: "elec",
    g: "Les ascenseurs",
    not: "cs_ascenseur",
    si: (E) => soin(E).filter((b) => b.niv > 1).length > 2,
    po: () => 1.1,
    deb: [
      "Une mise à jour a bloqué tous les ascenseurs, portes fermées. Trois personnes sont à l'intérieur, dont un pâtissier.",
      "Un câble a cédé dans une gaine. Par prudence, le fabricant arrête tous ses appareils.",
    ],
    L: (E) =>
      ts(E, { bloc: 1.5, rea: 1.3, urg: 0.9, ima: 1 }).filter(
        (s) =>
          (E.bats.find((b) => b.id == s.b)?.niv || 1) > 1 ||
          ["bloc", "urg"].includes(E.bats.find((b) => b.id == s.b)?.k),
      ),
    sg: ["L'ascenseur des visiteurs s'arrête un peu au-dessus de l'étage. Tout le monde s'y est habitué."],
    me: {
      t: "Descendre les malades fragiles au rez-de-chaussée",
      e: "Une fois pour toutes, à bras. Les équipes le sentiront.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.7);
        x.fat(6);
        return "Quarante descentes. Les pompiers ont fourni les chaises portoires.";
      },
    },
    deg: [
      ["un brancard est resté bloqué une heure", "MF4"],
      ["les repas et le linge ne montent plus", "F7U3"],
      ["des rendez-vous sont annulés", "H3"],
    ],
  },
  telephone: {
    m: "part",
    t: "Plus aucun téléphone",
    u: ["messager", "messagers"],
    ex: "elec",
    g: "Les télécommunications",
    not: "cs_telephone",
    si: (E) => soin(E).length > 4,
    po: () => 1,
    deb: [
      "Une pelle mécanique a coupé la fibre. Ni téléphone, ni bip, ni numéro d'urgence interne.",
      "L'opérateur annonce une panne nationale. Les lignes de l'hôpital en font partie.",
    ],
    L: (E) => ts(E, { urg: 1.5, rea: 1.5, bloc: 1.2, lab: 1.1, ima: 1 }),
    sg: ["Les bips reçoivent les messages avec vingt minutes de retard, le mardi seulement."],
    me: {
      t: "Un registre et un rendez-vous fixe chaque heure",
      e: "Tout le monde sait où trouver l'information. Une équipe tient le registre.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.66);
        x.pause(1, 10);
        return "À chaque heure ronde, un agent par service devant le grand tableau.";
      },
    },
    deg: [
      ["un appel de détresse n'est arrivé à personne", "M"],
      ["une ambulance s'est présentée sans prévenir", "A3"],
      ["des examens ont été faits deux fois", "C45F4"],
    ],
  },
  froid: {
    m: "part",
    t: "Le chauffage s'est arrêté",
    u: ["chauffage mobile", "chauffages mobiles"],
    ex: "elec",
    g: "Le chauffage",
    not: "cs_froid",
    si: (E) => mois(E, 0, 1, 10, 11) && soin(E).length > 2,
    po: (E) => (E.traits?.includes("ouvrages") ? 1.4 : 1),
    deb: [
      "Moins quatre dehors, quatorze dans les chambres. La chaudière principale est fendue.",
      "Le réseau de chaleur de la ville est coupé pour trois jours. Le gel, lui, reste cinq jours.",
    ],
    L: (E) => ts(E, { ger: 1.6, mat: 1.7, rea: 1.2, smr: 1.2, ima: 0.6, lab: 0.6 }),
    sg: ["Un radiateur sur deux reste tiède, et l'équipe a apporté des plaids."],
    me: {
      t: "Regrouper les patients dans les chambres chaudes",
      e: "Lits rapprochés, portes fermées. Moins d'intimité pendant quelques jours.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.7);
        x.usa(-3);
        return "Deux voisins de lit ont découvert qu'ils étaient cousins.";
      },
    },
    deg: [
      ["un patient fragile est en hypothermie", "MU2"],
      ["une canalisation a gelé, puis éclaté", "H4C50"],
      ["les équipes travaillent en manteau", "F8"],
    ],
  },
  /* ---------- trouver la cause : les indices écartent, les équipes vérifient */
  legio: {
    m: "enq",
    t: "Une pneumonie qui en cache d'autres",
    u: ["technicien d'hygiène", "techniciens d'hygiène"],
    ex: "hyg",
    g: "Le réseau d'eau",
    not: "cs_legio",
    j: ["malade", "malades"],
    n: 26,
    si: (E) => soin(E).length > 3,
    po: (E) => 1.8 - (E.envL?.hy || 100) / 100 + 0.5,
    deb: [
      "Trois légionelloses en dix jours, chez des patients qui ne se sont jamais croisés. La bactérie se respire dans des gouttelettes d'eau.",
      "Un cinquième malade tousse. Les analyses parlent de légionelles. L'eau vient d'ici, mais d'où ?",
    ],
    S: (E) => {
      const P = plein(E),
        b = un(E, "smr");
      return [
        {
          ...l(P[0]),
          n: "Douches " + SERV[P[0].k].de,
          ec: "Deux malades ne quittent pas leur lit. Ils n'ont pris aucune douche.",
          ok: "Un pommeau sur deux est entartré, et l'eau y stagne.",
          act: "Changer les pommeaux et purger",
        },
        {
          ...LIEU.coin(E),
          n: "Ballon d'eau chaude",
          ec: "L'eau sort du ballon à 60 degrés, tous les jours, relevés à l'appui.",
          ok: "Le ballon était réglé trop bas, pour faire des économies.",
          act: "Remonter la température et vidanger",
        },
        {
          ...jardin(E),
          n: "Fontaine du jardin",
          ec: "La fontaine est à l'arrêt depuis un mois. Une famille de canards s'y est installée.",
          ok: "La fontaine projette une brume fine devant un banc très fréquenté.",
          act: "Arrêter et désinfecter la fontaine",
        },
        {
          ...LIEU.cour(E),
          n: "Tour de refroidissement",
          ec: "Le vent pousse la vapeur de la tour vers le large depuis trois semaines.",
          ok: "La tour souffle vers les fenêtres ouvertes des chambres.",
          act: "Arrêter et traiter la tour",
        },
        b && {
          ...l(b),
          n: "Bassin de rééducation",
          ec: "Le bassin est vide depuis le début du mois. Une fuite, paraît-il.",
          ok: "Le bassin est chaud, agité, et mal filtré.",
          act: "Vider le bassin",
        },
      ];
    },
    sg: ["Le contrôle de l'eau chaude a trois semaines de retard."],
    me: {
      t: "Couper toutes les douches de l'hôpital",
      e: "La contamination ralentit si l'eau est en cause. Toilette au lit pour tous.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.62);
        x.usa(-4);
        x.fat(3);
        return "Les gants de toilette sont devenus la monnaie de l'étage.";
      },
    },
    deg: [
      ["un malade fragile est en détresse respiratoire", "M"],
      ["deux nouveaux cas, dont une infirmière", "F5S3"],
      ["la presse publie la carte des cas", "U6"],
    ],
  },
  toxi: {
    m: "enq",
    t: "Trente personnes malades à la même heure",
    u: ["enquêteur d'hygiène", "enquêteurs d'hygiène"],
    ex: "hyg",
    g: "L'alimentation",
    not: "cs_toxi",
    j: ["malade", "malades"],
    n: 60,
    si: (E) => soin(E).length > 2,
    po: () => 1.1,
    deb: [
      "Vomissements dans quatre étages, entre 2 h et 3 h du matin. Ils ont tous mangé quelque chose, mais quoi ?",
      "Des malades, des soignants, un visiteur. Même ventre, même nuit.",
    ],
    S: (E) => {
      const P = plein(E),
        c = aLocal(E, "cui");
      return [
        {
          ...LIEU.cour(E),
          n: c ? "Cuisine" : "Livraison des repas",
          ec: "La moitié des malades étaient à jeun au dîner, sur ordre médical.",
          ok: "Le plat témoin du dîner est contaminé. Il a passé trois heures sur le quai.",
          act: "Jeter la production et changer de menu",
        },
        {
          ...(l(un(E, "rh")) || LIEU.nord(E)),
          n: "Buffet du pot de départ",
          ec: "Le pot de départ était réservé au personnel. Les malades sont presque tous des patients.",
          ok: "La mousse au chocolat aux œufs crus a eu beaucoup de succès.",
          act: "Retrouver tous les invités",
        },
        {
          ...l(un(E, "urg")),
          n: "Distributeur de sandwichs",
          ec: "Le distributeur est en panne depuis lundi. Il a gardé onze euros.",
          ok: "Le distributeur ne refroidit plus. Son voyant, si.",
          act: "Vider le distributeur",
        },
        {
          ...LIEU.pont(E),
          n: "Camion à frites du pont",
          ec: "Le camion à frites n'est pas venu : c'était son jour de repos.",
          ok: "La sauce maison date de la semaine dernière.",
          act: "Fermer le camion",
        },
        {
          ...l(P[0]),
          n: "Gâteau apporté " + SERV[P[0].k].de,
          ec: "Des malades viennent d'étages où personne n'a vu ce gâteau.",
          ok: "Le gâteau a fait le tour des étages, à la demande générale.",
          act: "Prévenir chaque service",
        },
      ];
    },
    sg: ["La température du camion des repas dépasse la limite, d'un degré, depuis mardi."],
    me: {
      t: "Biscottes et eau minérale pour tous",
      e: "25 000 €. Tout ce qui se mange est suspendu.",
      c: 25,
      f: (E, c, x) => {
        x.G(0.6);
        x.usa(-3);
        return "Une pétition circule contre la biscotte. Elle a 200 signatures.";
      },
    },
    deg: [
      ["un patient se déshydrate gravement", "MU2"],
      ["la moitié de l'équipe de nuit rentre chez elle", "F9"],
      ["des lits sont fermés, faute de soignants debout", "H3"],
    ],
  },
  mono: {
    m: "enq",
    t: "Tout le monde a mal à la tête",
    u: ["technicien avec détecteur", "techniciens avec détecteur"],
    ex: "hyg",
    g: "La ventilation",
    not: "cs_mono",
    j: ["personne atteinte", "personnes atteintes"],
    n: 34,
    si: (E) => mois(E, 0, 1, 2, 9, 10, 11) && soin(E).length > 2,
    po: () => 1,
    deb: [
      "Six soignants ont la nausée depuis midi. Dehors, elle passe. Dedans, elle revient.",
      "Une patiente s'est évanouie, puis sa voisine, puis l'agent venu les aider. L'air n'a pourtant aucune odeur.",
    ],
    S: (E) => {
      const ch = chantier(E);
      return [
        {
          ...LIEU.coin(E),
          n: "Chaufferie",
          ec: "Le détecteur de la chaufferie est au vert. Il a été changé hier.",
          ok: "Un nid bouche le conduit de la chaudière.",
          act: "Arrêter la chaudière",
        },
        {
          ...LIEU.cour(E),
          n: "Groupe de secours",
          ec: "Le groupe de secours n'a pas tourné depuis le mois dernier.",
          ok: "Le groupe de secours tourne à l'essai, juste sous une prise d'air.",
          act: "Arrêter le groupe",
        },
        {
          ...(ch ? { b: ch.id, p: 1 } : LIEU.est(E)),
          n: ch ? "Chantier" : "Engins de livraison",
          ec: ch
            ? "Les ouvriers sont en congé depuis trois jours."
            : "Les engins de livraison sont électriques depuis cette année.",
          ok: "Un moteur tourne depuis ce matin contre la grille d'aération.",
          act: "Couper les moteurs",
        },
        {
          ...l(un(E, "urg")),
          n: "Chauffage d'appoint de l'accueil",
          ec: "Le chauffage de l'accueil est électrique. Il ne brûle rien.",
          ok: "Un brasero de terrasse chauffe l'accueil, portes fermées.",
          act: "Sortir le brasero",
        },
        {
          ...LIEU.pont(E),
          n: "Ambulances à l'arrêt",
          ec: "Le stationnement des ambulances est resté vide toute la matinée.",
          ok: "Quatre ambulances attendent moteur allumé, sous l'auvent fermé.",
          act: "Faire couper les moteurs",
        },
      ];
    },
    sg: ["Un agent se plaint de maux de tête, uniquement les jours de travail."],
    me: {
      t: "Ouvrir toutes les fenêtres",
      e: "L'air se renouvelle. En cette saison, tout le monde aura froid.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.5);
        x.usa(-2);
        x.fat(3);
        return "Quatorze degrés dans les couloirs. Les maux de tête reculent, les plaintes montent.";
      },
    },
    deg: [
      ["une personne est retrouvée inconsciente", "M"],
      ["une aile est évacuée dans la cour", "H2U3"],
      ["huit agents partent en observation", "F9"],
    ],
  },
  cyber2: {
    m: "enq",
    t: "Les écrans sont noirs",
    u: ["informaticien", "informaticiens"],
    ex: "elec",
    g: "L'informatique",
    not: "cyber",
    j: ["serveur chiffré", "serveurs chiffrés"],
    n: 90,
    si: (E) => soin(E).length > 3 && M.annee(E) > 1,
    po: () => 1.3,
    deb: [
      "Un logiciel chiffre les fichiers un par un depuis 4 h du matin. Il est entré quelque part, et il y est encore.",
      "Un message en anglais réclame une rançon. Les compteurs de l'hôpital ne répondent plus, les vôtres non plus.",
    ],
    av: (E) => {
      E.noir = E.t + 16;
    },
    fin: (E, c) => {
      E.noir = E.t + (c.gagne ? 1.5 : E.sauve ? 6 : 14);
    },
    aide: (E) => (E.sauve ? 0.7 : 1),
    S: (E) => {
      const P = plein(E);
      return [
        {
          ...(l(un(E, "rh")) || l(P[0])),
          n: "Messagerie",
          ec: "Le filtre a retenu toutes les pièces jointes de la semaine. Personne n'a rien ouvert.",
          ok: "Une facture de 14 € a été ouverte par onze personnes. Toutes la trouvaient étrange.",
          act: "Couper la messagerie",
        },
        {
          ...(l(un(E, "lab", "ima")) || LIEU.coin(E)),
          n: "Accès à distance d'un fabricant",
          ec: "L'accès du fabricant est débranché depuis la dernière maintenance.",
          ok: "L'accès du fabricant est resté ouvert. Mot de passe : le nom de la machine.",
          act: "Couper l'accès",
        },
        {
          ...l(un(E, "urg")),
          n: "Poste partagé des urgences",
          ec: "Le poste partagé était éteint quand le premier fichier a été chiffré.",
          ok: "Une clé USB trouvée sur le parking a été branchée pour chercher son propriétaire.",
          act: "Isoler le poste",
        },
        {
          ...LIEU.cour(E),
          n: "Compte d'un ancien prestataire",
          ec: "Le compte du prestataire a été supprimé le jour de son départ.",
          ok: "Le prestataire est parti il y a deux ans. Son compte travaille encore.",
          act: "Fermer le compte",
        },
        P[1] && {
          ...l(P[1]),
          n: "Montre connectée " + SERV[P[1].k].de,
          ec: "La montre du chef de service n'était reliée à rien. Il est un peu déçu.",
          ok: "La montre du chef de service servait de pont entre deux réseaux.",
          act: "Confisquer la montre",
        },
      ];
    },
    sg: ["Un agent a reçu trois fois le même courriel, de la part de vous. Vous ne l'avez pas écrit."],
    me: {
      t: "Isoler tout le réseau et passer au papier",
      e: "L'attaque ralentit nettement. Les séjours s'allongent pendant deux semaines.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.45);
        x.effet("los", 1.08, 14);
        return "Les plus anciens savaient encore faire. Ils ont été très demandés.";
      },
    },
    deg: [
      ["les sauvegardes sont touchées à leur tour", "C120"],
      ["un résultat est attribué au mauvais patient", "M"],
      ["les rendez-vous de la semaine ont disparu", "H3U4"],
    ],
  },
  lot: {
    m: "enq",
    t: "Des malaises après la perfusion",
    u: ["enquêteur", "enquêteurs"],
    ex: "hyg",
    g: "Le circuit du médicament",
    not: "cs_lot",
    j: ["malaise", "malaises"],
    n: 28,
    si: (E) => soin(E).length > 3,
    po: (E) => 1.7 - (E.comp ?? 55) / 100,
    deb: [
      "Quatre malaises en une matinée, dans des chambres différentes. Tous avaient une perfusion.",
      "Une infirmière a remarqué que ses patients vont plus mal les jours de semaine.",
    ],
    S: (E) => {
      const P = plein(E),
        p = P[1] || P[0];
      return [
        {
          ...(l(un(E, "log")) || LIEU.cour(E)),
          n: "Lot de solution",
          ec: "Deux malades ont reçu un autre lot, livré le mois d'avant.",
          ok: "Le lot a gelé dans le camion, puis dégelé.",
          act: "Retirer le lot",
        },
        {
          ...l(P[0]),
          n: "Pompes mises à jour " + SERV[P[0].k].de,
          ec: "Un des malades a été perfusé sans pompe, au goutte-à-goutte.",
          ok: "Depuis la mise à jour, la virgule a changé de place.",
          act: "Arrêter ces pompes",
        },
        P[1] && {
          ...l(p),
          n: "Nouvelle procédure " + SERV[p.k].de,
          ec: "La nouvelle procédure commence lundi prochain. Personne ne l'a encore lue.",
          ok: "La procédure oublie de dire à quelle vitesse.",
          act: "Revenir à l'ancienne procédure",
        },
        {
          ...l(un(E, "urg")),
          n: "Étiquettes de la nuit",
          ec: "L'imprimante était en panne : toutes les étiquettes ont été écrites à la main.",
          ok: "L'imprimante a décalé toutes les étiquettes d'une ligne.",
          act: "Refaire les étiquettes",
        },
        {
          ...LIEU.coin(E),
          n: "Réfrigérateur de garde",
          ec: "Le réfrigérateur est resté à quatre degrés, son relevé le prouve.",
          ok: "Quelqu'un a débranché le réfrigérateur pour recharger une trottinette.",
          act: "Jeter son contenu",
        },
      ];
    },
    sg: ["Deux flacons presque identiques ont été livrés dans la même caisse."],
    me: {
      t: "Deux soignants au lit pour chaque perfusion",
      e: "Les malaises ralentissent. Les équipes s'épuisent.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.55);
        x.fat(7);
        return "La double vérification trouve aussi deux erreurs que personne ne cherchait.";
      },
    },
    deg: [
      ["un patient ne se réveille pas", "M"],
      ["trois séjours se prolongent", "C50F3"],
      ["une famille porte plainte", "C60U4"],
    ],
  },
  /* ---------- contenir ce qui avance de proche en proche */
  crue: {
    m: "front",
    t: "L'eau monte sur l'île",
    u: ["équipe de sacs de sable", "équipes de sacs de sable"],
    ex: "pont",
    g: "Les digues",
    not: "cs_crue",
    si: (E) => mois(E, 0, 1, 2, 9, 10, 11) && soin(E).length > 3,
    po: (E) => 1.2,
    deb: [
      "Grande marée, vent d'ouest, pluie depuis trois jours. L'eau a passé le muret.",
      "La houle charrie des troncs entiers. Il lui manque trente centimètres pour entrer.",
    ],
    L: (E) => [LIEU.ouest(E), LIEU.nord(E), LIEU.est(E), ...ts(E, { rea: 1.2, bloc: 1.1 })],
    or: [0, 1, 2],
    aide: (E) => (aLocal(E, "pom") ? 0.68 : 1),
    vir: [
      "La marée tourne : l'eau pousse maintenant sur {l}.",
      "Une vague a déplacé les sacs. {l} est en première ligne.",
    ],
    sg: ["Les galeries sentent l'eau de mer, et la marche du bas est mouillée."],
    me: {
      t: "Monter le matériel d'un étage",
      e: "40 000 €. L'eau fera moins de dégâts là où elle entrera.",
      c: 40,
      f: (E, c, x) => {
        x.G(0.8);
        x.fat(4);
        return "Les archives sont sauvées. Quelqu'un demande si c'était bien utile.";
      },
    },
    deg: [
      ["l'eau est entrée, le rez-de-chaussée est perdu pour la semaine", "H7C60"],
      ["les patients montent d'un étage, à bras", "F9T1"],
      ["un tableau électrique a pris l'eau", "H4C40"],
    ],
  },
  nuage: {
    m: "front",
    t: "Un nuage de fumée dérive vers l'île",
    u: ["équipe de confinement", "équipes de confinement"],
    ex: "hyg",
    g: "La ventilation",
    not: "cs_nuage",
    si: (E) => soin(E).length > 3 && (VI.taille(E) > 0 || E.traits?.includes("usine")),
    po: (E) => (E.traits?.includes("usine") ? 1.6 : 0.9),
    deb: [
      "Un entrepôt de peinture brûle sur l'autre rive. Le vent vient par ici.",
      "Une usine a relâché un gaz irritant. La préfecture demande de se confiner.",
    ],
    L: (E) => [LIEU.pont(E), LIEU.est(E), ...ts(E, { rea: 1.3, ger: 1.2, urg: 1.1 })],
    or: [0, 1],
    vir: [
      "Le vent tourne. La fumée descend maintenant sur {l}.",
      "Une seconde explosion. Le nuage s'étale au-dessus de {l}.",
    ],
    sg: ["Les pompiers de la ville font un exercice près des entrepôts. Ils ont l'air soucieux."],
    me: {
      t: "Couper toutes les ventilations",
      e: "La fumée entre moins vite. L'air devient lourd, surtout pour les malades du cœur.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.62);
        x.hausse(5);
        x.usa(-2);
        return "Portes fermées, linges humides au bas des portes, et silence dans les couloirs.";
      },
    },
    deg: [
      ["une malade du poumon étouffe", "MU3"],
      ["le bâtiment est vidé vers les autres", "H3F7"],
      ["des visiteurs paniquent et toussent aux urgences", "A4"],
    ],
  },
  contagion: {
    m: "front",
    t: "La rougeole est entrée avec un visiteur",
    u: ["équipe de vaccination", "équipes de vaccination"],
    ex: "hyg",
    g: "La vaccination",
    not: "cs_contagion",
    si: (E) => soin(E).length > 3,
    po: (E) => 1.9 - (E.envL?.hy || 100) / 100 + 0.3,
    deb: [
      "Un visiteur contagieux a passé l'après-midi ici. Il a serré beaucoup de mains et ouvert beaucoup de portes.",
      "Deux soignants ont de la fièvre et des boutons. Ils ont travaillé quatre jours avant de s'arrêter.",
    ],
    L: (E) => ts(E, { mat: 1.6, rea: 1.3, urg: 1.2, hdj: 1.2, ima: 0.7, lab: 0.6 }),
    or: [0],
    orR: 1,
    vir: [
      "Un malade a été transféré avant son diagnostic. {l} a maintenant ses propres cas.",
      "La chorale de l'hôpital a répété mardi, au complet. {l} compte trois choristes.",
    ],
    sg: ["La médecine du travail compte un soignant sur huit sans vaccination à jour."],
    me: {
      t: "Suspendre les visites",
      e: "La maladie circule moins. Les familles protestent.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.68);
        x.usa(-5);
        return "Une grand-mère salue son petit-fils par la fenêtre. Il est sur le parking, elle agite un foulard.";
      },
    },
    deg: [
      ["le service ferme aux entrées", "H5"],
      ["un patient sans défenses est en danger", "M"],
      ["six soignants sont arrêtés", "F10"],
    ],
  },
  punaises: {
    m: "front",
    t: "Des punaises de lit, et une valise",
    u: ["équipe de traitement", "équipes de traitement"],
    ex: "hyg",
    g: "Le linge",
    not: "cs_punaises",
    si: (E) => soin(E).length > 2,
    po: () => 0.9,
    doux: 1,
    deb: [
      "Elles sont arrivées dans une valise. Elles visitent. Une photo circule déjà parmi les agents.",
      "Un patient a apporté son fauteuil préféré. Le fauteuil n'était pas seul.",
    ],
    L: (E) => ts(E, { ger: 1.3, smr: 1.2, med: 1.2, urg: 1, ima: 0.5, lab: 0.4, bloc: 0.5 }),
    or: [0],
    orR: 1,
    vir: [
      "Un chariot de linge a fait la tournée des étages. {l} se gratte.",
      "Quelqu'un a déplacé un matelas sans prévenir. {l} est touché.",
    ],
    sg: ["Trois patients de la même chambre demandent la même pommade."],
    me: {
      t: "Bloquer tous les mouvements de linge et de lits",
      e: "Elles avancent moins vite. Les sorties aussi, pendant une semaine.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.6);
        x.effet("los", 1.05, 8);
        return "Chaque valise passe par un sas. Certaines n'en ressortent pas.";
      },
    },
    deg: [
      ["la photo fait le tour de la ville", "U6"],
      ["une aile entière est vidée et chauffée", "H4C35"],
      ["l'équipe refuse d'entrer sans combinaison", "F6S3"],
    ],
  },
  /* ---------- chercher quelqu'un qui bouge */
  disparu: {
    m: "cher",
    t: "Monsieur Armand n'est plus dans sa chambre",
    u: ["équipe de recherche", "équipes de recherche"],
    ex: "flot",
    g: "La surveillance",
    not: "cs_disparu",
    jn: "Danger pour lui",
    si: (E) => soin(E).length > 2,
    po: (E) => (B(E, "ger").length ? 1.5 : 1),
    deb: [
      "Il a 84 ans, un pyjama bleu et un grand sens de l'orientation, mais pas toujours du présent. Il cherche la gare.",
      "Son lit est encore tiède. Il manque aussi un chariot, une blouse et un plateau de madeleines.",
    ],
    L: (E) => [LIEU.pont(E), jardin(E), LIEU.est(E), LIEU.ouest(E), ...ts(E)],
    vu: [
      "Un visiteur l'a croisé il y a peu, du côté de : {l}.",
      "Une caméra montre un pyjama bleu. Lieu : {l}.",
      "Des miettes de madeleine, toutes fraîches. Lieu : {l}.",
    ],
    ok: "Il est retrouvé, assis, tranquille. Il vous demande si le train a du retard.",
    ko: "Un pêcheur le ramène, trempé et transi. Il restera longtemps hospitalisé.",
    sg: ["La porte du jardin ferme mal, et tout le monde passe par là."],
    me: {
      t: "Diffuser son portrait à la radio",
      e: "Les indices viennent deux fois plus souvent. La ville saura que vous l'avez perdu.",
      c: 0,
      f: (E, c, x) => {
        c.vit = 0.5;
        x.usa(-4);
        return "Trente et un signalements, dont un à deux cents kilomètres.";
      },
    },
    deg: [
      ["il a passé des heures dehors", "U4"],
      ["sa famille arrive, et ne crie pas. C'est pire", "U5S2"],
      ["on retrouve une pantoufle au bord de l'eau", "U6S1"],
    ],
  },
  sanglier: {
    m: "cher",
    t: "Un sanglier dans l'hôpital",
    u: ["équipe avec filet", "équipes avec filet"],
    ex: "flot",
    g: "Les clôtures",
    not: "cs_sanglier",
    jn: "Dégâts et panique",
    si: (E) => soin(E).length > 2 && VI.taille(E) < 3,
    po: () => 0.7,
    doux: 1,
    uneF: 1,
    deb: [
      "Il a traversé le pont à l'heure des visites. Il a glissé sur le carrelage, puis pris de l'assurance.",
      "Une porte automatique s'est ouverte devant lui. Il l'a considérée comme une invitation.",
    ],
    L: (E) => [jardin(E), LIEU.cour(E), LIEU.pont(E), ...ts(E)],
    vu: [
      "Un fracas de plateaux. Lieu : {l}.",
      "Un chirurgien monté sur une chaise donne l'alerte. Lieu : {l}.",
      "Des traces de boue, très nettes. Lieu : {l}.",
    ],
    vuS: [
      "Un fracas de plateaux. Lieu : {l}.",
      "Un agent monté sur une chaise donne l'alerte. Lieu : {l}.",
      "Des traces de boue, très nettes. Lieu : {l}.",
    ],
    ok: "Endormi par un vétérinaire, il ronfle sur un brancard. Quelqu'un lui a mis un bracelet d'identité.",
    ko: "Il est reparti par où il était venu, avec un rideau sur le dos.",
    sg: ["Le gazon est retourné chaque matin, par bandes régulières. Le jardinier accuse le jardinier."],
    me: {
      t: "Fermer toutes les portes automatiques",
      e: "Il se déplace moins. Les patients aussi.",
      c: 0,
      f: (E, c, x) => {
        c.len = 1.7;
        x.effet("pas", 0.94, 5);
        return "Trois visiteurs, un livreur et un évêque attendent dehors.";
      },
    },
    deg: [
      ["une réserve de compotes est détruite", "C30U2"],
      ["la vidéo a trois millions de vues", "U3"],
      ["une cloison n'a pas tenu", "H3C30"],
    ],
  },
  valise: {
    m: "cher",
    t: "Une valise que personne ne réclame",
    u: ["équipe", "équipes"],
    ex: "flot",
    g: "L'accueil du public",
    not: "cs_valise",
    jn: "Accès bloqués",
    si: (E) => soin(E).length > 3,
    po: () => 0.9,
    deb: [
      "Une valise noire, seule, devant l'entrée. Le périmètre est posé. Son propriétaire est quelque part ici.",
      "Un sac de sport fait un bruit régulier dans le hall. Personne ne sait à qui il est.",
    ],
    L: (E) => [LIEU.pont(E), jardin(E), ...ts(E)],
    vu: [
      "Un homme cherche sa valise dans le mauvais bâtiment. Lieu : {l}.",
      "Une étiquette porte un prénom. On l'a entendu appeler. Lieu : {l}.",
      "Un taxi se souvient de l'avoir déposé. Lieu : {l}.",
    ],
    ok: "Il dormait dans une salle d'attente. La valise contenait onze pots de confiture et un métronome.",
    ko: "Les démineurs ont ouvert la valise à leur façon. Il y a de la confiture jusqu'au plafond.",
    sg: ["Le hall compte trois parapluies, un vélo et une cage vide sans propriétaire."],
    me: {
      t: "Appeler les démineurs",
      e: "Aucun risque, mais plusieurs heures d'attente. La crise finira plus tôt.",
      c: 0,
      f: (E, c, x) => {
        c.dur = Math.min(c.dur, c.h + 26);
        c.demin = 1;
        x.usa(-2);
        return "Ils viennent de loin, et demandent où se garer.";
      },
    },
    deg: [
      ["une ambulance fait demi-tour", "T2"],
      ["les urgences reçoivent par la fenêtre", "F8"],
      ["les rendez-vous du jour sont annulés", "H2C25"],
    ],
  },
  faux: {
    m: "cher",
    t: "Le docteur Valmont n'existe pas",
    u: ["cadre discret", "cadres discrets"],
    ex: "flot",
    g: "Le contrôle des accès",
    not: "cs_faux",
    jn: "Patients vus par lui",
    si: (E) => soin(E).length > 4,
    po: () => 0.9,
    uneF: 1,
    deb: [
      "Il a une blouse, un stéthoscope et de très bonnes manières. Il n'a en revanche aucun diplôme. Il fait sa tournée en ce moment.",
      "Trois familles vous remercient pour le docteur Valmont. Aucun docteur Valmont ne travaille ici.",
    ],
    L: (E) => [...ts(E), LIEU.pont(E), jardin(E)],
    vu: [
      "Une patiente l'a trouvé charmant, il y a dix minutes. Lieu : {l}.",
      "Il a signé un registre, d'une belle écriture. Lieu : {l}.",
      "Il a corrigé un interne. L'interne a pris des notes. Lieu : {l}.",
    ],
    ok: "Arrêté au moment où il annonçait une bonne nouvelle. Elle était exacte, ce qui complique le dossier.",
    ko: "Il est parti, avec une blouse et le stylo du chef de service. Il a laissé un mot de remerciement.",
    sg: ["Un vestiaire a été ouvert sans être forcé. Il manque une blouse, taille 42."],
    me: {
      t: "Prévenir tout le personnel",
      e: "Il est trouvé plus vite, mais il peut s'en rendre compte.",
      c: 0,
      f: (E, c, x) => {
        c.vit = 0.6;
        c.len = 0.75;
        x.soi(-2);
        return "Trois vrais médecins ont été contrôlés. L'un d'eux a très mal pris la chose.";
      },
    },
    deg: [
      ["il a changé un traitement. Tout est à revoir", "MF4"],
      ["une famille l'a cru, et repart", "U6"],
      ["ses ordonnances sont recherchées une à une", "C45F5"],
    ],
  },
  /* ---------- recevoir beaucoup de monde d'un coup */
  car: {
    m: "aff",
    t: "Un car s'est renversé",
    u: ["équipe d'urgence", "équipes d'urgence"],
    ex: "flot",
    g: "Le plan blanc",
    not: "cs_afflux",
    co: 1,
    K: ["fracture", "radio", "bobo", "fracture"],
    si: (E) => 1,
    po: () => 1,
    deb: [
      "Un car de vacanciers est couché sur la route des plages. Les premiers blessés arrivent par leurs propres moyens.",
      "Le car d'une fanfare a quitté la route. Les blessés arrivent, et les tubas aussi.",
    ],
    sg: ["Le verglas est annoncé sur la route des plages."],
    me: {
      t: "Demander au SAMU de répartir les blessés",
      e: "Moins de blessés arrivent chez vous. Une équipe tient la liaison pendant un point.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.78);
        x.pause(1, 12);
        return "Le médecin régulateur répartit les blessés entre plusieurs hôpitaux.";
      },
    },
  },
  tribune: {
    m: "aff",
    t: "Une tribune s'est effondrée",
    u: ["équipe d'urgence", "équipes d'urgence"],
    ex: "flot",
    g: "Le plan blanc",
    not: "cs_afflux",
    co: 1,
    K: ["radio", "fracture", "bobo", "fracture"],
    si: (E) => VI.taille(E) > 0,
    po: () => 1,
    deb: [
      "Le stade fêtait un but. La tribune est descendue avec tout le monde. Les supporters des deux camps arrivent ensemble.",
      "Le concert commençait quand le gradin a plié. Des blessés légers, d'abord. Beaucoup.",
    ],
    sg: ["Le match de samedi se joue à guichets fermés, dans un vieux stade."],
    me: {
      t: "Demander au SAMU de répartir les blessés",
      e: "Moins de blessés arrivent chez vous. Une équipe tient la liaison pendant un point.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.78);
        x.pause(1, 12);
        return "Le médecin régulateur répartit les blessés entre plusieurs hôpitaux.";
      },
    },
  },
  chlore: {
    m: "aff",
    t: "Ils toussent, et ils sentent la piscine",
    u: ["équipe d'urgence", "équipes d'urgence"],
    ex: "flot",
    g: "La décontamination",
    not: "cs_chlore",
    co: 1,
    K: ["infection", "bobo", "infection", "bobo"],
    si: (E) => 1,
    po: () => 1,
    sale: 1,
    deb: [
      "Un mélange de produits à la piscine municipale. Quarante personnes arrivent, les yeux rouges et les vêtements humides.",
      "Un nuage piquant au centre nautique. Un bus dépose tout le monde devant votre porte, moteur tournant.",
    ],
    sg: ["La piscine municipale a changé de fournisseur de produits."],
    me: {
      t: "Douches et change avant toute entrée",
      e: "15 000 €. Personne n'entre avec ses vêtements. L'accueil ralentit un moment.",
      c: 15,
      f: (E, c, x) => {
        c.propre = 1;
        x.site(0, 10);
        return "Vêtements dans des sacs fermés, douche sous tente, puis tri. L'odeur reste dehors.";
      },
    },
  },
  ferry: {
    m: "aff",
    t: "Le ferry a heurté le quai",
    u: ["équipe d'urgence", "équipes d'urgence"],
    ex: "flot",
    g: "Le plan blanc",
    not: "cs_afflux",
    co: 1,
    K: ["fracture", "bobo", "radio", "chute"],
    si: (E) => 1,
    po: () => 1,
    deb: [
      "Pleine vitesse, plein brouillard, plein de monde sur le pont supérieur. Les secours comptent encore.",
      "Le ferry du matin a manqué le quai, pas le môle. Des entorses, des fractures et un mariage à bord.",
    ],
    sg: ["Le brouillard couvre le port depuis deux jours. Le ferry circule."],
    me: {
      t: "Demander au SAMU de répartir les blessés",
      e: "Moins de blessés arrivent chez vous. Une équipe tient la liaison pendant un point.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.78);
        x.pause(1, 12);
        return "Le médecin régulateur répartit les blessés entre plusieurs hôpitaux.";
      },
    },
  },
  rail: {
    m: "aff",
    t: "Accident sur la ligne",
    u: ["équipe d'urgence", "équipes d'urgence"],
    ex: "flot",
    g: "Le plan blanc",
    not: "cs_afflux",
    co: 1,
    K: ["radio", "bobo", "fracture", "chute"],
    si: (E) => VI.niv(E) > 0,
    po: () => 1.3,
    tt: (E) =>
      ["", "Le bus a manqué le virage", "Deux tramways se sont touchés", "Une rame s'est arrêtée trop fort"][
        VI.niv(E)
      ] || "Accident sur la ligne",
    deb: [
      "C'était l'heure de pointe. Les voyageurs debout sont tombés les uns sur les autres.",
      "Un frein d'urgence, quatre-vingts personnes, et beaucoup de poignets.",
    ],
    sg: ["Le conducteur de la ligne signale des freins qui chantent."],
    me: {
      t: "Demander au SAMU de répartir les blessés",
      e: "Moins de blessés arrivent chez vous. Une équipe tient la liaison pendant un point.",
      c: 0,
      f: (E, c, x) => {
        x.G(0.78);
        x.pause(1, 12);
        return "Le médecin régulateur répartit les blessés entre plusieurs hôpitaux.";
      },
    },
  },
};
const DEGA = [
  ["un blessé grave attend trop longtemps", "M"],
  ["des brancards bloquent le passage", "F8U2"],
  ["des blessés repartent chez le voisin", "T3"],
  ["une famille apprend la nouvelle par un inconnu", "U5"],
];
for (const F of Object.values(FAM))
  if (F.m == "aff") {
    F.deg = DEGA;
    F.L = (E) => {
      const u = B(E, "urg")[0],
        b = un(E, "bloc", "ima"),
        m = plein(E);
      return [
        { ...l(u, 1.3), n: "Accueil et tri", r: 0 },
        b && { ...l(b, 1.1), r: 1 },
        { ...l(m[0], 1), n: "Lits à libérer", r: 2 },
        m[1] && { ...l(m[1], 0.9), n: "Seconds soins", r: 3 },
        { ...LIEU.pont(E), n: "Familles", q: 0.8, r: 4 },
      ];
    };
  }
/* les fausses alertes : elles ressemblent aux vraies, et coûtent la même vérification */
export const RIEN = [
  "Une odeur bizarre au deuxième étage. C'était un fromage, dans un casier.",
  "Une alarme sonne chaque nuit à 3 h 12. C'était le réveil d'un interne parti en vacances.",
  "Des bruits dans le plafond. C'était un chat. Il a été adopté par le service.",
  "Une fuite devant l'escalier. C'était un parapluie.",
  "Un courriel très inquiétant. C'était une invitation à un pot de départ.",
  "Des agents se plaignent du froid. C'était une fenêtre.",
  "Un inconnu prend des photos. C'était votre assureur.",
];

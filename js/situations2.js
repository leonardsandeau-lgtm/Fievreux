/* Quatorze autres situations à deux, liées à ce que la ville est devenue : écologie, mairie, spécialités, quartiers.
   Inventées et plausibles. Même forme que js/situations.js. Montants et effets : réglages du jeu. */
export const suite = ({ paye, usa, soi, tut, fat, faute, points, prive, L, H, D, e0 }) => ({
  compost: {
    t: "Le composteur est trop grand",
    txt: () =>
      "Une seule machine peut transformer les restes de repas des deux hôpitaux. Elle a besoin de tout le monde pour chauffer. Seule, elle sent.",
    c: [
      ["Apporter tous vos restes", "30 000 €. Parfait si l'autre fait pareil."],
      ["Apporter seulement les épluchures", "10 000 €. Prudent, et un peu inutile."],
      ["Attendre de voir", "Gratuit. Le vent vient souvent de l'est."],
    ],
    film: {
      n: "Une odeur de progrès",
      f: [
        ["cuisine", ["cuisinier"], "chariot", "Quatre cents kilos par jour."],
        ["parvis", ["jardinier"], "plante", "Il faut que ça chauffe."],
        ["terrasse", ["@a", "ide"], "", "Vous sentez ?"],
      ],
      fin: ["parvis", ["jardinier", "cuisinier"], "plante", "Les tomates sont énormes."],
    },
    res(E, a, b) {
      if (a == 0) {
        paye(E, 30);
        if (b == 0) {
          usa(E, 5);
          soi(E, 4);
          points(E, 2);
          return "La machine chauffe. Les deux jardins ont des tomates de six cents grammes, et une rivalité de plus. Deux points d'influence chacun.";
        }
        usa(E, 1);
        return `La machine tiédit. ${L(E)} n'a ${b == 1 ? "apporté que des épluchures" : "rien apporté"}. Le quartier vous a reconnu à l'odeur.`;
      }
      if (a == 1) {
        paye(E, 10);
        usa(E, 1);
        return b == 0
          ? "Vos épluchures flottent sur ses restes. Le résultat est correct, et tout le monde sait à qui on le doit."
          : "Deux efforts prudents font une machine froide. Elle sert de banc.";
      }
      if (b == 0) {
        usa(E, -3);
        return `${L(E)} a tout apporté, seul. Il a planté une pancarte avec votre nom, là où le vent tourne.`;
      }
      return "Rien n'est venu. La machine a été inaugurée vide, et elle fonctionne très bien ainsi.";
    },
  },
  ruban: {
    t: "Deux paires de ciseaux, un ruban",
    txt: () =>
      "La mairie inaugure un banc entre les deux hôpitaux. Un seul directeur coupera le ruban. Si vous insistez tous les deux, il n'y aura plus de banc.",
    c: [
      ["Insister", "Trois points d'influence si l'autre s'efface. Ridicule s'il insiste aussi."],
      ["Laisser la place, avec le sourire", "Confiance des habitants +3, dans tous les cas."],
      ["Proposer de couper à deux", "Très joli, si l'autre propose la même chose."],
    ],
    film: {
      n: "Un banc très attendu",
      f: [
        ["parvis", ["@a", "@b"], "", "Après vous. Non, après moi."],
        ["rue", ["inspecteur"], "chrono", "Le protocole prévoit une personne."],
        ["terrasse", ["ancien"], "", "On peut s'asseoir ?"],
      ],
      fin: ["rue", ["ancien"], "", "Il est confortable."],
    },
    res(E, a, b) {
      if (a == 0) {
        if (b == 0) {
          usa(E, -5);
          return "Deux ciseaux, un ruban, aucun gagnant. La photo montre deux directeurs qui tirent. Le banc a été rangé.";
        }
        points(E, 3);
        usa(E, -1);
        return `Vous coupez. ${L(E)} ${b == 1 ? "sourit" : "tenait l'autre bout, et l'a gardé en souvenir"}. Trois points d'influence.`;
      }
      if (a == 1) {
        usa(E, 3);
        if (b == 1) {
          points(E, 1);
          return "Vous vous êtes effacés tous les deux. Un monsieur de 84 ans a coupé le ruban, puis s'est assis. Un point d'influence chacun.";
        }
        return `${L(E)} a coupé. On a surtout photographié votre sourire.`;
      }
      if (b == 2) {
        usa(E, 4);
        points(E, 2);
        return "Une paire de ciseaux chacun, une moitié de ruban chacun. Le banc a deux plaques. Deux points d'influence chacun.";
      }
      return b == 0
        ? `${L(E)} a coupé avant la fin de votre phrase.`
        : `${L(E)} s'efface. Vous coupez seul, avec des ciseaux prévus pour deux.`;
    },
  },
  chef: {
    t: "Un grand chef veut une cantine",
    txt: () =>
      "Il a rendu ses étoiles et cherche un hôpital. Chaque maison lui prépare un dîner d'essai. Il choisit la meilleure table, mais les deux dîners sont à payer.",
    c: [
      ["Une soupe, très bien faite", "15 000 €. Il pourrait trouver cela courageux."],
      ["Un vrai dîner", "50 000 €. Le choix raisonnable."],
      ["Le homard, en croûte de homard", "110 000 €. Le comptable a demandé à sortir."],
    ],
    film: {
      n: "Une cuillère d'argent",
      f: [
        ["cuisine", ["cuisinier"], "chariot", "Il arrive dans dix minutes."],
        ["bureau", ["@a"], "gateau", "Il goûte tout. Tout."],
        ["reunion", ["cuisinier", "inspecteur"], "", "Il manque du sel."],
      ],
      fin: ["cuisine", ["cuisinier"], "coupe", "Je commence lundi."],
    },
    res(E, a, b) {
      const P = [15, 50, 110];
      paye(E, P[a]);
      const v = a == 0 && b == 2 ? 1 : a == 2 && b == 0 ? 0 : a > b;
      if (a == b)
        return "Il a trouvé les deux dîners identiques. Il a ouvert une baraque à frites sur le quai, entre vous deux.";
      if (v) {
        soi(E, 5);
        usa(E, 3);
        points(E, 1);
        return a == 0
          ? `Il a goûté le homard de ${L(E)}, puis votre soupe. Il a pleuré dans la soupe. Il commence lundi. Un point d'influence.`
          : "Il commence lundi. La purée a désormais un nom de famille. Un point d'influence.";
      }
      return `Il a choisi ${H(E)}. Il vous a laissé un mot : « Le pain était bon. »`;
    },
  },
  photo: {
    t: "La photo du territoire",
    txt: () =>
      "L'ARS veut une seule photo des deux équipes, sur le pont. Personne n'a donné la consigne de couleur. Venir dans la même couleur que l'autre ferait croire à une entente.",
    c: [
      ["En blanc", "Classique. On distingue mal du ciel."],
      ["En vert", "Le bloc est content."],
      ["Déguisés", "Il fallait y penser. À deux, ce serait historique."],
    ],
    film: {
      n: "Regardez l'oiseau",
      f: [
        ["rue", ["inspecteur"], "camera", "Serrez-vous un peu."],
        ["parvis", ["ide", "ide2"], "lapin", "C'est bien aujourd'hui ?"],
        ["terrasse", ["@b"], "camera", "On ne voit pas le pont."],
      ],
      fin: ["rue", ["ide", "pompiere"], "camera", "Encore une."],
    },
    res(E, a, b) {
      if (a == b) {
        soi(E, a == 2 ? 8 : 4);
        tut(E, 3);
        points(E, a == 2 ? 2 : 1);
        return a == 2
          ? "Quarante lapins, deux requins et un appareil dentaire géant. La photo est dans le hall du ministère. Deux points d'influence chacun."
          : "Tout le monde de la même couleur. L'ARS croit à une stratégie commune. Un point d'influence chacun.";
      }
      if (a == 2) {
        soi(E, 4);
        tut(E, -1);
        return `Vos équipes en carottes, celles de ${L(E)} en ${b == 1 ? "vert" : "blanc"}. L'ARS a recadré la photo, au ras des feuilles.`;
      }
      soi(E, 1);
      return b == 2
        ? `${L(E)} est venu déguisé. Vous êtes au premier rang, très dignes, à côté d'un homard.`
        : "Deux couleurs, un trait net au milieu. L'ARS l'a légendée : « La coopération ».";
    },
  },
  fuite: {
    t: "Un journaliste a la même histoire que vous",
    txt: () =>
      "Les deux hôpitaux ont commandé, la même semaine, quatre cents parapluies de service. Le journal veut savoir qui a commencé.",
    c: [
      ["Tout expliquer", "L'erreur est banale. Confiance de l'ARS +2."],
      ["Répondre par une plaisanterie", "Très bien, si l'autre reste sérieux."],
      ["Démentir", "Parfait, sauf si l'autre explique tout."],
    ],
    film: {
      n: "Quatre cents parapluies",
      f: [
        ["livraison", ["brancardier"], "chariot", "Où est-ce que je les pose ?"],
        ["bureau", ["@a"], "tel", "Aucun commentaire."],
        ["terrasse", ["ide", "ide2"], "", "Il ne pleut jamais ici."],
      ],
      fin: ["parvis", ["ide"], "", "Il pleut !"],
    },
    res(E, a, b) {
      if (a == 0) {
        tut(E, 2);
        usa(E, b == 2 ? 4 : 2);
        return b == 2
          ? `Vous expliquez, ${L(E)} dément. Le journal publie sa facture à côté de votre phrase.`
          : "L'article fait douze lignes, page neuf. C'est la définition d'une bonne communication.";
      }
      if (a == 1) {
        if (b == 1) {
          usa(E, -3);
          return "Deux plaisanteries, et la même. Le journal titre : « Ils ont aussi commandé l'humour ensemble. »";
        }
        usa(E, 5);
        points(E, 1);
        return "Votre réponse est imprimée sur les parapluies. Ils se vendent très bien au marché. Un point d'influence.";
      }
      if (b == 0) {
        usa(E, -5);
        tut(E, -3);
        return `${L(E)} a tout expliqué, dates à l'appui. Votre démenti figure en encadré, sous un parapluie.`;
      }
      return "Personne ne sait rien. Quatre cents parapluies dorment au sous-sol. Il ne pleut toujours pas.";
    },
  },
  cardio: {
    t: "Une cardiologue très demandée",
    txt: () =>
      "Elle reçoit une offre de chaque hôpital, le même matin. Un bon salaire se fait battre par de vraies conditions. De belles conditions se font battre par une vue sur la mer. Une vue se fait battre par un bon salaire.",
    c: [
      ["Un bon salaire", "Bat la vue sur la mer."],
      ["Deux gardes par mois, pas une de plus", "Bat le bon salaire."],
      ["Le bureau avec vue sur la mer", "Bat les gardes allégées."],
    ],
    film: {
      n: "Elle réfléchit",
      f: [
        ["bureau", ["@a"], "tel", "Nous serions très honorés."],
        ["terrasse", ["urgentiste"], "", "Et la mer, on la voit ?"],
        ["reunion", ["@b"], "calendrier", "Deux gardes. Peut-être trois."],
      ],
      fin: ["couloir", ["urgentiste"], "plante", "Je pose mes cartons où ?"],
    },
    res(E, a, b) {
      if (b < 0 || (a - b + 3) % 3 == 1) {
        soi(E, 3);
        usa(E, 3);
        points(E, 2);
        if (a == 0) paye(E, 60);
        return [
          "Elle signe pour le salaire, et le dit franchement. Deux points d'influence.",
          "Elle signe pour les gardes. Trois collègues demandent la même chose, à juste titre. Deux points d'influence.",
          "Elle signe devant la fenêtre. La mer était d'accord. Deux points d'influence.",
        ][a];
      }
      if (a == b)
        return "Deux offres identiques, au mot près. Elle a cru à une plaisanterie, et a pris six mois de voilier.";
      return `Elle a choisi ${H(E)}. ${["Elle préférait dormir.", "Elle préférait voir la mer.", "Elle préférait être payée."][a]}`;
    },
  },
  petanque: {
    t: "Le grand tournoi de pétanque",
    txt: () =>
      "Les anciens du port défient les hôpitaux. Chaque directeur tire la dernière boule. La plus proche du but l'emporte.",
    c: [
      ["Pointer, prudemment", "Toujours honorable."],
      ["Lancer haut", "Souvent mieux, parfois dans le buffet."],
      ["Tirer, comme à la télévision", "Une chance sur trois d'entrer dans la légende."],
    ],
    film: {
      n: "Un silence sur le port",
      f: [
        ["terrasse", ["ancien"], "chrono", "On ne parle pas pendant le lancer."],
        ["rue", ["ancien", "@a"], "", "Il faut plier les genoux."],
        ["terrasse", ["pompier"], "coupe", "C'est lourd."],
      ],
      fin: ["terrasse", ["ancien"], "coupe", "Pas mal, pour un directeur."],
    },
    v: (E, c) => {
      const p = prive(E, "pt" + D(E).sin);
      return c == 0 ? 50 + p * 5 : c == 1 ? (p < 0.68 ? 60 + p * 10 : 12) : p < 0.34 ? 99 : 5;
    },
    res(E, a, b, A, B, g, w) {
      if (w) {
        usa(E, 4);
        soi(E, 2);
        points(E, a == 2 ? 3 : 1);
        return a == 2
          ? "Un carreau parfait. Un ancien a enlevé sa casquette. Elle est chez vous, sous verre. Trois points d'influence."
          : `Votre boule embrasse le but. ${B < 20 ? "Celle d'en face est dans les merguez. " : ""}Un point d'influence.`;
      }
      return A < 20
        ? "Votre boule est entrée dans le buffet. La mayonnaise est hors service."
        : `${H(E)} est plus près, de la largeur d'une carte de visite. Les anciens ont mesuré trois fois, pour le plaisir.`;
    },
  },
  radeau: {
    t: "La course de radeaux des internes",
    txt: () =>
      "Règlement : flotter, et ne rien emprunter au bloc. Le plus rapide gagne. Un radeau qui coule fait rire tout le port.",
    c: [
      ["Des bidons bien attachés", "Lent, insubmersible."],
      ["Des matelas de garde", "Rapide, si la mer est calme."],
      ["Un drap et beaucoup de confiance", "Très rapide, ou très court."],
    ],
    film: {
      n: "Mise à l'eau",
      f: [
        ["parvis", ["ide", "brancardier"], "cle", "C'est un nœud, ça ?"],
        ["terrasse", ["pompiere"], "chrono", "Trois, deux, un."],
        ["rue", ["pompier"], "echelle", "On en repêche un."],
      ],
      fin: ["terrasse", ["ide2"], "coupe", "On a flotté !"],
    },
    v: (E, c) => {
      const p = prive(E, "ra" + D(E).sin);
      return c == 0 ? 10 + p * 3 : c == 1 ? (p < 0.7 ? 20 + p * 3 : 2) : p < 0.4 ? 40 : 1;
    },
    res(E, a, b, A, B, g, w) {
      if (w) {
        soi(E, 6);
        usa(E, 3);
        points(E, a == 2 ? 2 : 1);
        return `Vos internes arrivent ${A > 30 ? "avant la fin du discours du maire" : "premiers"}, et trempés. ${B < 5 ? `Le radeau de ${L(E)} est devenu un récif. ` : ""}${a == 2 ? "Deux points" : "Un point"} d'influence.`;
      }
      soi(E, 2);
      return A < 5
        ? "Votre radeau a coulé avec beaucoup de tenue. Les internes saluaient."
        : `${H(E)} gagne d'une longueur. La revanche est déjà inscrite au planning, sans autorisation.`;
    },
  },
  velos: {
    t: "Cent vélos pour deux hôpitaux",
    txt: () =>
      "La mairie offre cent vélos de service. Chaque directeur demande un nombre. Si le total dépasse cent, elle garde tout et recompte.",
    c: [
      ["En demander quarante", "Presque toujours accordé."],
      ["En demander cinquante", "Juste, si l'autre est juste."],
      ["En demander soixante-dix", "Magnifique, si l'autre est modeste. Il ne l'est jamais."],
    ],
    film: {
      n: "Le parking à moitié plein",
      f: [
        ["rue", ["facteur"], "", "Il y en a cent. J'ai compté."],
        ["parvis", ["ide", "brancardier"], "clef", "Le mien n'a pas de frein."],
        ["bureau", ["@b"], "", "On en demande combien ?"],
      ],
      fin: ["rue", ["ide", "ide2"], "", "Attention, dans la descente !"],
    },
    res(E, a, b) {
      const N = [40, 50, 70],
        x = b < 0 ? 0 : N[b];
      if (N[a] + x > 100) {
        usa(E, -2);
        return `Vous vouliez ${N[a]} vélos, et ${L(E)} ${x}. Cela fait ${N[a] + x}. La mairie a donné les cent vélos au collège.`;
      }
      soi(E, Math.round(N[a] / 12));
      fat(E, -Math.round(N[a] / 20), 90);
      if (N[a] == 50 && x == 50) {
        points(E, 1);
        return "Cinquante chacun. Le maire a cru que vous vous étiez parlé. Un point d'influence chacun.";
      }
      return `${N[a]} vélos pour vous. ${x + N[a] < 100 ? `Il en reste ${100 - N[a] - x}, que personne n'ose réclamer.` : ""} Les équipes arrivent essoufflées, et de bonne humeur.`;
    },
  },
  prefet: {
    t: "Le discours du préfet",
    txt: () =>
      "Il inaugure une cloison. Les deux directeurs parient en secret sur la durée du discours. Le plus proche gagne la reconnaissance de toute la salle.",
    c: [
      ["Douze minutes", "C'est écrit sur l'invitation."],
      ["Vingt-cinq minutes", "L'expérience parle."],
      ["Une heure", "Il a apporté de l'eau."],
    ],
    film: {
      n: "Je serai bref",
      f: [
        ["reunion", ["inspecteur"], "note", "Je serai bref."],
        ["attente", ["@a", "@b"], "chrono", "Il tourne la page deux."],
        ["nuit", ["ide"], "", "Il a dit « enfin » ?"],
      ],
      fin: ["reunion", ["inspecteur"], "gateau", "Et pour conclure."],
    },
    res(E, a, b, A, B, g) {
      const T = [10, 17, 24, 31, 44, 58][Math.floor(g("pf") * 6)] || 24,
        P = [12, 25, 60],
        x = Math.abs(P[a] - T),
        y = b < 0 ? 99 : Math.abs(P[b] - T);
      tut(E, 1);
      if (x < y) {
        points(E, 2);
        return `${T} minutes. Vous étiez le plus proche. Votre table a applaudi un peu trop tôt. Deux points d'influence.`;
      }
      return x == y
        ? `${T} minutes. Même pari, même silence, même envie de café.`
        : `${T} minutes. ${L(E)} avait vu juste. Il l'a noté dans son agenda, devant vous.`;
    },
  },
  cagnotte: {
    t: "La cagnotte de la clinique",
    txt: () =>
      "La clinique du port ferme sa buanderie. Elle propose 200 000 € à qui lavera ses draps. Qui accepte aura l'argent. Si vous refusez tous les deux, elle doublera.",
    c: [
      ["Accepter tout de suite", "200 000 €, à partager si l'autre accepte aussi."],
      ["Refuser, et attendre", "200 000 € chacun, si l'autre attend aussi."],
      ["Refuser, par principe", "Confiance des soignants +3. Personne ne voulait laver ces draps."],
    ],
    film: {
      n: "Trois tonnes de draps",
      f: [
        ["livraison", ["lingere"], "chariot", "Trois tonnes. Par jour."],
        ["bureau", ["@a"], "tel", "Et si on disait non ?"],
        ["couloir", ["lingere", "agent"], "", "Ils sont brodés."],
      ],
      fin: ["livraison", ["lingere"], "chariot", "On plie."],
    },
    res(E, a, b) {
      if (a == 0) {
        fat(E, 2, 60);
        if (b == 0) {
          paye(E, -100);
          return "Vous avez accepté tous les deux. Cent mille euros chacun, et une tonne et demie de draps par jour.";
        }
        paye(E, -200);
        return `Les 200 000 € sont à vous. ${L(E)} attendait mieux. Les draps sont brodés.`;
      }
      if (a == 2) soi(E, 3);
      if (b == 0)
        return `${L(E)} a accepté. Il lave. ${a == 1 ? "Vous avez attendu, avec élégance." : "Vos lingères vous ont remercié."}`;
      if (a == 1) {
        paye(E, b == 1 ? -200 : -150);
        fat(E, 2, 60);
        return b == 1
          ? "Vous avez tenu tous les deux. La clinique double la somme : 200 000 € chacun, et les draps en deux tas."
          : `${L(E)} refuse par principe. La clinique revient vers vous avec 150 000 €, et moins d'assurance.`;
      }
      return b == 1
        ? `${L(E)} attendait une meilleure offre. Il l'a eue. Vos lingères dansent.`
        : "Deux refus de principe. La clinique a acheté une machine. Elle est fière.";
    },
  },
  fresque: {
    t: "Une fresque sur le mur mitoyen",
    txt: () =>
      "Une artiste peint le mur qui sépare vos deux terrains. Elle veut une idée par hôpital. Elle peindra les deux, l'une sur l'autre s'il le faut.",
    c: [
      ["Un hommage aux soignants", "Émouvant, attendu."],
      ["Un poulpe géant", "Pourquoi pas."],
      ["Le portrait des deux directeurs", "Audacieux. Très audacieux si l'autre y pense aussi."],
    ],
    film: {
      n: "Encore une couche",
      f: [
        ["rue", ["acteur"], "echelle", "Il me faut plus de bleu."],
        ["parvis", ["@a"], "", "C'est mon oreille ?"],
        ["terrasse", ["ancien", "@v"], "camera", "Moi, je vois un poulpe."],
      ],
      fin: ["rue", ["acteur"], "", "C'est fini. Presque."],
    },
    res(E, a, b) {
      if (a == 2 && b == 2) {
        usa(E, -2);
        soi(E, 5);
        points(E, 1);
        return "Vos deux visages, sur douze mètres. Les équipes font un détour pour les saluer. Un point d'influence chacun, et une moustache ajoutée dans la nuit.";
      }
      if (a == 1 && b == 1) {
        usa(E, 8);
        points(E, 2);
        return "Deux poulpes, qui se serrent toutes les mains. Des visiteurs viennent de très loin. Deux points d'influence chacun.";
      }
      if (a == b) {
        soi(E, 6);
        return "Soixante visages, tous reconnaissables. Le service de nuit a demandé pourquoi il était peint en bleu.";
      }
      if (a == 2) {
        soi(E, 3);
        usa(E, 1);
        return b == 1
          ? "Votre portrait, avec huit bras. L'artiste refuse de changer un détail."
          : "Votre portrait, au milieu des soignants. Vous êtes un peu plus grand qu'eux. Ils l'ont remarqué.";
      }
      soi(E, a == 0 ? 4 : 2);
      usa(E, a == 1 ? 4 : 2);
      return a == 1
        ? `Votre poulpe tient ${b == 2 ? `le portrait de ${L(E)}, avec tendresse` : "une seringue, un plateau et la main d'une infirmière"}.`
        : `Vos soignants regardent ${b == 1 ? "un poulpe, avec professionnalisme" : `${L(E)}, qui occupe la moitié du mur`}.`;
    },
  },
  sirop: {
    t: "Le sirop de la pharmacienne",
    txt: () =>
      "La pharmacie de garde a reçu deux fois trop de sirop contre la toux. Il périme dans un mois. Il faut écouler le stock, sans lancer une mode.",
    c: [
      ["En prendre la moitié", "20 000 €. Équitable, si l'autre prend sa part."],
      ["Tout prendre", "45 000 €. Confiance de l'ARS +4. Il faudra tousser."],
      ["Ne rien prendre", "Gratuit, si l'autre est généreux."],
    ],
    film: {
      n: "À la fraise",
      f: [
        ["livraison", ["facteur"], "chariot", "Encore dix cartons."],
        ["accueil", ["agentacc"], "tel", "Non, il n'est pas gratuit."],
        ["attente", ["@a", "@v"], "", "C'est à la fraise."],
      ],
      fin: ["accueil", ["agentacc"], "", "Il n'en reste plus."],
    },
    res(E, a, b) {
      if (a == 1) {
        paye(E, 45);
        tut(E, 4);
        return b == 1
          ? "Vous avez tout pris tous les deux. Il a fallu en commander d'autre pour que chacun ait son compte."
          : "Rien ne sera jeté. Le service entier sent la fraise. L'ARS parle de gestion exemplaire.";
      }
      if (a == 0) {
        paye(E, 20);
        tut(E, b == 0 ? 4 : 1);
        if (b == 0) points(E, 1);
        return b == 0
          ? "Une moitié chacun, rien à la poubelle. Un point d'influence chacun."
          : b == 1
            ? `${L(E)} avait tout pris. Vos cartons sont arrivés vides, avec un mot d'excuse.`
            : `${L(E)} n'a rien pris. La moitié du stock a fini chez le vétérinaire. Les chiens vont bien.`;
      }
      if (b == 1) {
        return `${L(E)} a tout pris. Vous n'avez rien eu à faire. Cela aussi se remarque.`;
      }
      tut(E, -3);
      return b == 0
        ? "Il restait votre moitié. L'ARS a retrouvé votre courriel, qui disait : « Vu. »"
        : "Quatre mille flacons à détruire. L'ARS demande qui a eu l'idée de ne pas répondre.";
    },
  },
  silence: {
    t: "Une heure de silence",
    txt: () =>
      "Des patients proposent une heure sans bruit, le même soir, dans les deux hôpitaux. Il suffit d'un seul chariot pour tout gâcher.",
    c: [
      ["Tout arrêter, même les chariots", "25 000 €. Beau, si l'autre s'arrête aussi."],
      ["Demander à chacun de marcher doucement", "Gratuit. Presque silencieux."],
      ["Garder les horaires habituels", "Aucun risque, aucun souvenir."],
    ],
    film: {
      n: "Chut",
      f: [
        ["nuit", ["ide"], "", "Vous entendez ?"],
        ["chambre", ["@v"], "", "Rien. C'est merveilleux."],
        ["couloir", ["brancardier"], "chariot", "Je le porte ?"],
      ],
      fin: ["nuit", ["ide", "ide2"], "", "On recommence demain."],
    },
    res(E, a, b) {
      if (a == 0) {
        paye(E, 25);
        soi(E, 4);
        usa(E, b == 0 ? 7 : 3);
        fat(E, -2, 40);
        if (b == 0) {
          points(E, 2);
          return "Pendant une heure, on n'a entendu que la mer. Deux hôpitaux, six cents lits, et une mouette qui a compris. Deux points d'influence chacun.";
        }
        return `Chez vous, un silence parfait. En face, ${b == 2 ? "le chariot de 21 h" : "quarante personnes sur la pointe des pieds"}. Les patients l'ont tout de même applaudi, sans bruit.`;
      }
      if (a == 1) {
        usa(E, 2);
        fat(E, -1, 30);
        return "On a marché en chaussettes. Un brancardier a glissé, sans un mot.";
      }
      if (b == 0) {
        usa(E, -2);
        return `En face, le silence complet. On entendait très bien votre chariot, depuis chez ${L(E)}.`;
      }
      return "Un soir ordinaire. Personne ne s'en souvient, ce qui est aussi une forme de calme.";
    },
  },
});
export const NEUVES = [
  "compost",
  "ruban",
  "chef",
  "photo",
  "fuite",
  "cardio",
  "petanque",
  "radeau",
  "velos",
  "prefet",
  "cagnotte",
  "fresque",
  "sirop",
  "silence",
];

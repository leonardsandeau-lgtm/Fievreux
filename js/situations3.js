/* Quatorze situations de la longue durée, vues à partir de la septième année : deux grandes maisons, une ville qui les compare.
   Inventées et plausibles. Même forme que js/situations.js. Montants et effets : réglages du jeu. */
export const tardives = ({ paye, usa, soi, tut, fat, faute, points, prive, L, H, D, e0 }) => ({
  horloge: {
    t: "L'horloge du port avance",
    txt: () =>
      "Le port n'a qu'une horloge, et les deux hôpitaux règlent leurs relèves dessus. Elle avance de onze minutes. Chacun décide de l'heure qu'il est.",
    c: [
      ["Suivre l'horloge", "Gratuit. Très bien, si l'autre la suit aussi."],
      ["Suivre l'heure exacte", "Gratuit. Très bien, si l'autre fait pareil."],
      ["Payer l'horloger", "45 000 €. L'horloge sera juste pour tout le monde."],
    ],
    film: {
      n: "Onze minutes",
      f: [
        ["parvis", ["ancien"], "chrono", "Elle avance depuis dimanche."],
        ["couloir", ["ide", "ide2"], "", "Vous êtes en retard. Ou moi."],
        ["bureau", ["@a"], "calendrier", "Quelle heure est-il, officiellement ?"],
      ],
      fin: ["parvis", ["ancien"], "chrono", "Elle retarde, maintenant."],
    },
    res(E, a, b) {
      if (a == 2) {
        paye(E, 45);
        usa(E, 3);
        if (b == 2) {
          points(E, 2);
          return "Deux horlogers sont montés, un de chaque côté. L'horloge est juste, deux fois. Deux points d'influence chacun.";
        }
        points(E, 1);
        return `L'horloge est juste. ${L(E)} l'a appris par le journal, avec onze minutes de retard. Un point d'influence.`;
      }
      if (b == 2) {
        return `${L(E)} a payé l'horloger. Vous profitez de l'heure, sans l'avoir méritée.`;
      }
      if (a == b) {
        soi(E, 4);
        points(E, 1);
        return "Les deux maisons vivent à la même heure. Les ambulances se croisent enfin au bon moment. Un point d'influence chacun.";
      }
      fat(E, 3, 30);
      return `Vous avez onze minutes d'écart avec ${H(E)}. Chaque transfert part trop tôt ou arrive trop tard, et les deux équipes ont raison.`;
    },
  },
  jumelage: {
    t: "Une délégation étrangère se trompe",
    txt: () =>
      "Trente directeurs d'hôpitaux norvégiens visitent « l'hôpital du port ». Personne ne leur a dit qu'il y en avait deux. Leur car s'arrête où on lui fait signe.",
    c: [
      ["Faire signe au car", "20 000 €. Tout pour vous, s'il est le seul à agiter les bras."],
      ["Les attendre avec un buffet", "50 000 €. Un buffet se sent de loin."],
      ["Envoyer un guide aux deux", "30 000 €. Honnête, et remarqué."],
    ],
    film: {
      n: "L'hôpital du port",
      f: [
        ["rue", ["inspecteur", "ancien"], "", "C'est ici, ou là-bas ?"],
        ["parvis", ["@a"], "", "Par ici ! Par ici !"],
        ["cuisine", ["cuisinier"], "poissonv", "Ils aiment le saumon ?"],
      ],
      fin: ["terrasse", ["inspecteur"], "note", "Nous revenons au printemps."],
    },
    res(E, a, b) {
      if (a == 0) {
        paye(E, 20);
        if (b == 0) {
          usa(E, -2);
          return "Deux directeurs agitent les bras au bord de la route. Le car a cru à un accident, et a poursuivi jusqu'au casino.";
        }
        if (b == 1) return "Ils ont salué votre geste, puis suivi l'odeur du buffet d'en face.";
        points(E, 2);
        return "Trente directeurs descendent chez vous. Ils ont photographié votre local à vélos sous tous les angles. Deux points d'influence.";
      }
      if (a == 1) {
        paye(E, 50);
        if (b == 1) {
          soi(E, 3);
          return "Deux buffets. La délégation a déjeuné deux fois, puis a dormi pendant votre exposé. Vos équipes ont fini le saumon.";
        }
        points(E, 2);
        usa(E, 2);
        return "Ils sont restés quatre heures. Ils repartent avec votre recette de far breton et votre organigramme. Deux points d'influence.";
      }
      paye(E, 30);
      tut(E, 3);
      if (b == 2) {
        points(E, 1);
        return "Deux guides, une seule visite, deux hôpitaux. Le rapport norvégien parle d'un « modèle de coopération ». L'ARS l'a fait traduire. Un point d'influence chacun.";
      }
      return `Votre guide leur a montré les deux maisons. ${L(E)} en a profité. L'ARS a noté votre élégance.`;
    },
  },
  robotf: {
    t: "Le robot livreur ne rentre plus",
    txt: () =>
      "Un robot de livraison a traversé la ville et se partage entre les deux hôpitaux. Il porte des médicaments et refuse de choisir. Le premier qui l'attire le garde.",
    c: [
      ["Lui parler doucement", "Gratuit. Il aime qu'on lui parle."],
      ["Poser une borne de recharge", "60 000 €. Il reviendra toujours où il se recharge."],
      ["Le laisser libre", "Gratuit. Il livre les deux maisons, à son idée."],
    ],
    film: {
      n: "Il a pris le tramway",
      f: [
        ["rue", ["facteur"], "robot", "Il m'a dépassé."],
        ["couloir", ["ide"], "robot", "Il attend l'ascenseur."],
        ["terrasse", ["@b"], "tel", "Le vôtre est chez nous."],
      ],
      fin: ["parvis", ["jardinier"], "robot", "Il contourne les fleurs."],
    },
    res(E, a, b) {
      if (a == 1) {
        paye(E, 60);
        if (b == 1) {
          return "Deux bornes. Le robot passe ses journées à aller se recharger de l'une à l'autre. Il n'a plus rien livré depuis mardi.";
        }
        fat(E, -4, 120);
        points(E, 1);
        return "Il s'installe chez vous et livre jour et nuit. Fatigue −4 pendant quatre mois. Un point d'influence.";
      }
      if (b == 1) return `Il a trouvé la borne d'en face. Il passe encore vous voir le dimanche, sans raison.`;
      if (a == 0 && b == 0) {
        soi(E, 3);
        return "Deux équipes lui parlent toute la journée. Il a désormais deux prénoms et répond aux deux.";
      }
      if (a == 0) {
        fat(E, -2, 60);
        return "Il vous suit partout. Les livraisons ont dix minutes d'avance.";
      }
      if (b == 0) {
        return `Il préfère ${H(E)}, où on lui parle.`;
      }
      soi(E, 2);
      usa(E, 2);
      return "Il livre les deux maisons, dans un ordre que personne ne comprend, et sans une erreur.";
    },
  },
  archives: {
    t: "Le coffre du premier directeur",
    txt: () =>
      "Sous la mairie, on a trouvé le plan de l'hôpital de 1887. Une ligne à l'encre dit à qui appartient le quai. Chacun peut demander la page.",
    c: [
      ["Demander la page en premier", "10 000 €. Le quai rapporte, si la page est pour vous."],
      ["La faire expertiser", "45 000 €. Protège contre une mauvaise surprise."],
      ["Proposer un musée commun", "25 000 €. Parfait à deux."],
    ],
    film: {
      n: "À l'encre violette",
      f: [
        ["reserve", ["ancien"], "cle", "Personne n'est descendu depuis 1961."],
        ["bureau", ["inspecteur"], "papier", "La signature est illisible."],
        ["reunion", ["@a", "@b"], "", "C'est écrit ici. Enfin, presque."],
      ],
      fin: ["reserve", ["ancien"], "coffre", "Il y a un second coffre."],
    },
    res(E, a, b, A, B, g) {
      const moi = g("quai") < 0.5 ? !!D(E).hote : !D(E).hote;
      if (a == 2) {
        paye(E, 25);
        if (b == 2) {
          usa(E, 6);
          points(E, 2);
          return "Le musée ouvre un dimanche. Un quart d'heure de file, pour voir un pot de chambre de 1887. Deux points d'influence chacun.";
        }
        usa(E, 3);
        return `${L(E)} a préféré le quai au musée. Les habitants, eux, ont préféré votre idée.`;
      }
      if (a == 1) {
        paye(E, 45);
        if (b == 0 && !moi)
          return `La page donnait raison à ${L(E)}. Votre expert a relevé une virgule. Le quai reste à la commune.`;
        if (moi) {
          paye(E, -160);
          return "L'expert est formel : le quai revient à votre hôpital. La commune le rachète 160 000 €.";
        }
        return "L'expert est formel : la page est une recette de soupe. Elle est très bonne.";
      }
      paye(E, 10);
      if (moi && b != 1) {
        paye(E, -180);
        return "La ligne à l'encre porte le nom de votre hôpital. La commune rachète le quai 180 000 €.";
      }
      return b == 1
        ? `${L(E)} avait un expert. La page est repartie sous scellés.`
        : "La ligne à l'encre désigne l'autre rive. Vous avez refermé le plan très doucement.";
    },
  },
  meteo: {
    t: "Le parapluie du préfet",
    txt: () =>
      "Le préfet inaugure une plaque commune samedi, dehors. La météo hésite. Un barnum seul protège tout le monde. Deux barnums ne tiennent pas sur la place.",
    c: [
      ["Apporter un barnum", "35 000 €. Vous serez remercié, si vous êtes seul."],
      ["Apporter des chaises", "10 000 €. Utile par tous les temps."],
      ["Venir les mains vides", "Gratuit. Espérons."],
    ],
    film: {
      n: "Averses possibles",
      f: [
        ["parvis", ["inspecteur"], "", "Le ciel est couvert, mais courtois."],
        ["livraison", ["brancardier"], "chariot", "On monte quoi ?"],
        ["parvis", ["@a", "@b"], "", "J'ai cru sentir une goutte."],
      ],
      fin: ["parvis", ["jardinier"], "plante", "Les massifs disent merci."],
    },
    res(E, a, b, A, B, g) {
      const pluie = g("pl") < 0.62;
      if (a == 0) {
        paye(E, 35);
        if (b == 0) {
          tut(E, -2);
          return "Deux barnums, une place. Ils se sont accrochés par le toit. Le préfet a coupé le ruban sous un parasol de café.";
        }
        if (pluie) {
          tut(E, 5);
          points(E, 2);
          return "Il pleut à 11 h 02. Le préfet est au sec, sous votre nom écrit en grand. Deux points d'influence.";
        }
        usa(E, 1);
        return "Grand soleil. Votre barnum fait de l'ombre à la plaque, et on ne lit plus rien.";
      }
      if (a == 1) {
        paye(E, 10);
        if (pluie && b != 0) {
          usa(E, 1);
          return "Quatre-vingts chaises mouillées. Une personne âgée s'est assise quand même, pour le principe.";
        }
        usa(E, 4);
        return "Tout le monde est assis. Le discours a duré quarante minutes. On vous a remercié trente-neuf fois.";
      }
      if (pluie && b != 0) {
        tut(E, -3);
        return "Il pleut sur le préfet. Il vous a regardé d'abord.";
      }
      return "Vous êtes venu les mains vides, et reparti avec quatre petits fours.";
    },
  },
  echange: {
    t: "Une journée dans l'autre maison",
    txt: () =>
      "Les cadres proposent un échange : vingt agents passent une journée en face. Ils reviendront avec des idées, ou ne reviendront pas.",
    c: [
      ["Envoyer vos meilleurs", "Ils apprennent beaucoup. Ils se font aussi remarquer."],
      ["Envoyer des volontaires", "Sans risque, et sincère."],
      ["Envoyer les plus bavards", "Ils ne rapportent rien. L'autre en saura long."],
    ],
    film: {
      n: "Le badge des autres",
      f: [
        ["parvis", ["ide", "ide2"], "", "Leur café est meilleur ?"],
        ["couloir", ["brancardier"], "chariot", "Ici, on tourne à gauche."],
        ["bureau", ["@b"], "tel", "Vos agents ont réparé notre porte."],
      ],
      fin: ["parvis", ["ide", "ide2"], "gateau", "Ils nous ont donné ça."],
    },
    res(E, a, b) {
      if (a == 0) {
        if (b == 0) {
          fat(E, -4, 90);
          points(E, 2);
          return "Les meilleurs des deux maisons ont réécrit une relève ensemble, sur une nappe. Fatigue −4 pendant trois mois. Deux points d'influence chacun.";
        }
        if (b == 2) {
          soi(E, -3);
          return `Vos meilleurs ont écouté pendant sept heures les bavards de ${H(E)}. Deux ont demandé une journée de repos.`;
        }
        soi(E, 4);
        return "Ils reviennent avec onze idées. Neuf sont déjà appliquées, et la dixième était de repeindre le couloir.";
      }
      if (a == 1) {
        soi(E, b == 2 ? 1 : 4);
        return b == 2
          ? "Vos volontaires ont beaucoup hoché la tête."
          : "Vos volontaires reviennent contents. Ils disent « là-bas » avec un peu trop de chaleur.";
      }
      if (b == 0) {
        points(E, 1);
        soi(E, -1);
        return "Vos bavards ont tenu en haleine l'élite d'en face. Elle connaît maintenant toute l'histoire du local à ménage. Un point d'influence.";
      }
      if (b == 2) {
        usa(E, 2);
        return "Quarante bavards, un seul car pour le retour. Il a été rebaptisé « la radio ».";
      }
      return "Vos bavards n'ont rien rapporté. Ils ont laissé un numéro de téléphone.";
    },
  },
  sieste: {
    t: "Le championnat de sieste",
    txt: () =>
      "Une chaîne de télévision organise la sieste la plus longue entre soignants, en direct, sans tricher. Une équipe trop fatiguée s'endort vite. Une équipe trop reposée se relève.",
    c: [
      ["Prendre l'équipe de nuit", "Imbattable en vitesse."],
      ["Prendre les plus calmes", "Imbattable en durée."],
      ["Fournir les matelas", "25 000 €. Votre nom sur chaque oreiller."],
    ],
    film: {
      n: "Silence, on dort",
      f: [
        ["chambre", ["ide"], "", "J'ai commencé avant le signal."],
        ["nuit", ["ide2"], "", "Elle ronfle, c'est éliminatoire ?"],
        ["reunion", ["inspecteur"], "chrono", "Quarante-deux minutes."],
      ],
      fin: ["chambre", ["ide"], "coupe", "C'est déjà fini ?"],
    },
    v: (E, c) => (c == 0 ? 20 + (E.fm || 30) * 1.1 : c == 1 ? 90 - (E.fm || 30) * 1.1 : 0),
    res(E, a, b, A, B, g, w) {
      if (a == 2) {
        paye(E, 25);
        usa(E, 5);
        return b == 2
          ? "Deux marques de matelas, aucun dormeur. L'émission a filmé des oreillers pendant une heure. Très bonne audience."
          : "Votre nom apparaît sous chaque joue endormie. Les habitants en parlent au marché.";
      }
      if (b == 2) {
        fat(E, -2, 40);
        soi(E, 2);
        return `Votre équipe a dormi seule, sur les matelas de ${L(E)}. Elle a gagné, et ne le savait pas.`;
      }
      if (w) {
        fat(E, -3, 45);
        points(E, 2);
        return "Votre équipe a tenu deux heures et dix minutes. On a dû la réveiller pour la coupe. Deux points d'influence.";
      }
      return `L'équipe de ${H(E)} dort encore. La vôtre s'est levée pour répondre à une sonnette, dans une émission sans sonnette.`;
    },
  },
  goeland: {
    t: "Un goéland a pris les clés",
    txt: () =>
      "Un goéland a volé un trousseau sur votre banc commun. Il y a dessus les clés de deux locaux, un dans chaque hôpital. Il se pose tour à tour sur les deux toits.",
    c: [
      ["Lui proposer un échange", "Une sardine contre les clés. 5 000 €, avec l'escabeau."],
      ["Changer la serrure", "30 000 €. Sûr, et un peu triste."],
      ["Attendre qu'il se lasse", "Gratuit. Il a l'air patient."],
    ],
    film: {
      n: "Quarante et une clés",
      f: [
        ["terrasse", ["jardinier"], "", "Il nous regarde."],
        ["bureau", ["@a"], "cle", "Une sardine. Notez : une."],
        ["terrasse", ["pompiere"], "echelle", "Je redescends sans."],
      ],
      fin: ["terrasse", ["jardinier"], "poissonv", "Il a pris la sardine et l'escabeau."],
    },
    res(E, a, b) {
      if (a == 0) {
        paye(E, 5);
        if (b == 0) {
          fat(E, 2, 14);
          return "Il a mangé les deux sardines et gardé les clés. Il est revenu le lendemain, avec des amis.";
        }
        points(E, 1);
        usa(E, 2);
        return "Marché conclu. La scène a été filmée par trois écoles. Un point d'influence, et un goéland qui vous attend chaque matin.";
      }
      if (a == 1) {
        paye(E, 30);
        return b == 0
          ? `${L(E)} a récupéré les clés pour une sardine. Vous avez une très belle serrure.`
          : "Votre local est de nouveau fermé. Le goéland a essayé la nouvelle serrure, par curiosité.";
      }
      if (b == 0) return `${L(E)} a négocié pour deux. Les clés étaient sur votre bureau, propres.`;
      soi(E, -2);
      return "Il ne s'est pas lassé. Le local contenait les décorations de Noël. Elles y sont toujours.";
    },
  },
  concert: {
    t: "Le concert du dimanche",
    txt: () =>
      "Une pianiste célèbre veut jouer pour des patients. Son piano pèse quatre cents kilos et la grue ne vient qu'une fois.",
    c: [
      ["Réserver la grue", "70 000 €. Le concert est chez vous, sauf si l'autre l'a réservée aussi."],
      ["Proposer le quai, entre les deux", "30 000 €. Superbe, si l'autre vient."],
      ["Ouvrir les fenêtres", "Gratuit. Le son porte bien, par vent d'ouest."],
    ],
    film: {
      n: "Quatre cents kilos",
      f: [
        ["livraison", ["brancardier"], "piano", "Par l'escalier, non."],
        ["parvis", ["@a"], "piano", "Encore dix centimètres."],
        ["chambre", ["ancien"], "note", "C'est joli, par la fenêtre."],
      ],
      fin: ["parvis", ["ancien"], "note", "Elle a joué un rappel."],
    },
    res(E, a, b) {
      if (a == 0) {
        paye(E, 70);
        if (b == 0) {
          paye(E, -35);
          return "La grue était réservée deux fois. La pianiste a joué sur le camion, à l'arrêt, au feu rouge. On vous rembourse la moitié.";
        }
        usa(E, 6);
        points(E, 1);
        return b == 1
          ? `Le piano est chez vous. ${L(E)} avait préparé le quai, avec deux cents chaises et une très belle vue sur votre concert. Un point d'influence.`
          : "Le piano est monté au troisième étage. Il y est encore. Un point d'influence.";
      }
      if (a == 1) {
        paye(E, 30);
        if (b == 0) return `Deux cents chaises sur le quai, tournées vers ${H(E)}. On entendait très bien.`;
        usa(E, b == 1 ? 8 : 5);
        points(E, b == 1 ? 2 : 1);
        return b == 1
          ? "Deux hôpitaux sur un quai, et une pianiste entre deux marées. Deux points d'influence chacun."
          : `Le quai est plein. ${L(E)} a ouvert ses fenêtres, et ses patients ont applaudi les premiers. Un point d'influence.`;
      }
      usa(E, b == 2 ? 0 : 3);
      return b == 2
        ? "Les deux maisons ont ouvert leurs fenêtres. Il n'y avait personne au piano."
        : "Vos patients ont écouté depuis leur lit. Il n'y a pas eu de rappel, à cause d'une mouette.";
    },
  },
  panneau: {
    t: "Le grand panneau de la rocade",
    txt: () =>
      "L'État pose un panneau « Hôpital » à l'entrée de la ville. Une seule flèche. Chaque directeur écrit au ministère. Trois lettres possibles, et chacune en bat une autre.",
    c: [
      ["Une lettre de deux pages, chiffrée", "Bat la lettre émouvante."],
      ["Une lettre d'un patient de 96 ans", "Bat la lettre du député."],
      ["Une lettre du député", "Bat les chiffres."],
    ],
    film: {
      n: "Une seule flèche",
      f: [
        ["rue", ["police"], "", "À gauche, ou à droite ?"],
        ["bureau", ["@a"], "papier", "Madame la ministre, virgule."],
        ["reunion", ["inspecteur"], "pile", "Il y a deux réponses."],
      ],
      fin: ["rue", ["police"], "cle", "Elle tourne quand il y a du vent."],
    },
    res(E, a, b) {
      if (b < 0 || (b - a + 3) % 3 == 1) {
        usa(E, 3);
        points(E, 2);
        return [
          "Le ministère a recopié vos chiffres, puis posé la flèche. Deux points d'influence.",
          "Le patient de 96 ans a signé d'une main très ferme. La flèche pointe vers vous. Deux points d'influence.",
          "Le député a téléphoné. La flèche est posée avant la fin de l'appel. Deux points d'influence.",
        ][a];
      }
      if (a == b) {
        tut(E, -1);
        return "Deux lettres identiques. Le ministère a posé une flèche à deux pointes, qui indique surtout la mer.";
      }
      return `La flèche indique ${H(E)}. On passe devant chez vous pour y aller, ce qui est une consolation.`;
    },
  },
  inventaire: {
    t: "Trois cents fauteuils roulants manquent",
    txt: () =>
      "L'inventaire annuel est formel : il en manque trois cents en ville. Chaque hôpital soupçonne l'autre. Une partie vous appartient sûrement. Une partie seulement.",
    c: [
      ["Compter chez soi, honnêtement", "Vous rendez ceux de l'autre."],
      ["Réclamer les trois cents", "90 000 € si l'autre est honnête. Très gênant sinon."],
      ["Racheter du neuf", "80 000 €. Personne ne discute."],
    ],
    film: {
      n: "Le numéro est effacé",
      f: [
        ["reserve", ["brancardier"], "chariot", "Celui-ci a un autocollant à eux."],
        ["couloir", ["ide"], "", "Et celui-là, il est à nous ?"],
        ["bureau", ["@b"], "pile", "Trois cents. Sans discussion."],
      ],
      fin: ["parvis", ["brancardier"], "chariot", "Les voilà. Presque tous."],
    },
    res(E, a, b) {
      if (a == 0) {
        if (b == 0) {
          soi(E, 3);
          usa(E, 2);
          points(E, 1);
          return "Chacun rend à l'autre cent quarante fauteuils. Les vingt derniers étaient à la mairie, où ils servaient aux réunions. Un point d'influence chacun.";
        }
        if (b == 1) {
          paye(E, 45);
          tut(E, 3);
          return `Vous avez rendu les siens, et ${L(E)} en a réclamé trois cents. L'ARS a vu passer les deux courriers.`;
        }
        usa(E, 2);
        return "Vous rendez ses fauteuils à l'autre maison, qui vient d'en acheter des neufs. Elle les garde aussi.";
      }
      if (a == 1) {
        if (b == 0) {
          paye(E, -90);
          return `${L(E)} avait tout compté, et vous rembourse le reste. 90 000 €. Il vous manque encore son estime.`;
        }
        if (b == 1) {
          usa(E, -4);
          return "Deux réclamations de trois cents fauteuils pour trois cents fauteuils perdus. Le journal a fait l'addition.";
        }
        return "Vous réclamez, il a tout racheté. Il vous envoie la facture en exemple.";
      }
      paye(E, 80);
      soi(E, 4);
      return "Des fauteuils neufs, avec un porte-gobelet. Trois ont déjà disparu.";
    },
  },
  phare: {
    t: "Le gardien du phare est malade",
    txt: () =>
      "Il ne quittera le phare que si quelqu'un allume à sa place. Il faut une équipe toute la nuit, pendant dix jours.",
    c: [
      ["Prendre les nuits paires", "Fatigue +2 pendant dix jours. Suffit, si l'autre prend les impaires."],
      ["Prendre les nuits impaires", "Fatigue +2 pendant dix jours. Suffit, si l'autre prend les paires."],
      ["Prendre toutes les nuits", "Fatigue +5 pendant dix jours. Le phare ne s'éteindra pas."],
    ],
    film: {
      n: "Une lumière toutes les cinq secondes",
      f: [
        ["mer", ["ancien"], "", "Il faut la remonter à 3 heures."],
        ["nuit", ["ide"], "cle", "C'est quel bouton ?"],
        ["ambulance", ["pompier"], "", "On vous le ramène dans dix jours."],
      ],
      fin: ["mer", ["ancien"], "note", "Elle n'a pas sauté une seule fois."],
    },
    res(E, a, b) {
      if (a == 2) {
        fat(E, 5, 10);
        usa(E, 6);
        points(E, b == 2 ? 1 : 2);
        return b == 2
          ? "Deux équipes chaque nuit dans une pièce de quatre mètres carrés. Elles ont fini par jouer aux cartes. Un point d'influence chacun."
          : "Dix nuits sans une faute. Les pêcheurs vous saluent d'un coup de corne. Deux points d'influence.";
      }
      fat(E, 2, 10);
      if (b == 2) {
        usa(E, 2);
        return `${L(E)} faisait toutes les nuits. Votre équipe a tenu compagnie à la sienne.`;
      }
      if (b < 0 || a == b) {
        usa(E, -2);
        return "Une nuit sur deux, personne n'est monté. Un cargo a klaxonné jusqu'à l'aube. Le gardien est rentré le quatrième jour, en pyjama.";
      }
      usa(E, 5);
      soi(E, 2);
      points(E, 2);
      return "Paires d'un côté, impaires de l'autre, sans s'être parlé. Le gardien parle d'instinct de marin. Deux points d'influence chacun.";
    },
  },
  biographe: {
    t: "Un biographe écrit votre rivalité",
    txt: () =>
      "Un écrivain prépare un livre sur les deux hôpitaux. Il montre à chacun le chapitre de l'autre avant l'impression.",
    c: [
      ["Corriger votre propre chapitre", "20 000 €. Votre image, au millimètre."],
      ["Laisser une anecdote drôle sur l'autre", "Gratuit. Il en a peut-être laissé une sur vous."],
      ["Écrire une préface élogieuse pour l'autre", "Gratuit. Très fort, si vous êtes deux."],
    ],
    film: {
      n: "Chapitre deux",
      f: [
        ["bureau", ["sosie"], "pile", "Voici ce qu'on dit de vous."],
        ["terrasse", ["@a"], "papier", "Page douze, ce n'était pas un canard."],
        ["bureau", ["@b"], "tel", "Il a tout lu ?"],
      ],
      fin: ["journal", ["sosie"], "pile", "Le tome deux est commencé."],
    },
    res(E, a, b) {
      if (a == 2) {
        if (b == 2) {
          points(E, 3);
          usa(E, 3);
          return "Deux préfaces élogieuses, écrites sans se prévenir. Le livre n'a plus d'intrigue. Il se vend très bien. Trois points d'influence chacun.";
        }
        usa(E, 4);
        return b == 1
          ? `Vous écrivez du bien de ${L(E)}. Il raconte votre passage dans la porte tambour. Les lecteurs ont choisi leur camp, et c'est le vôtre.`
          : `Votre préface est très belle. ${L(E)} n'a corrigé que son propre chapitre.`;
      }
      if (a == 1) {
        if (b == 1) {
          usa(E, 2);
          soi(E, 2);
          return "Une anecdote chacun. La vôtre avec le canard, la sienne avec l'extincteur. Les deux équipes en ont acheté quarante exemplaires.";
        }
        usa(E, b == 2 ? -3 : 3);
        return b == 2
          ? "Il écrivait du bien de vous. Vous racontiez l'extincteur. La mise en page les a placés face à face."
          : `Tout le port rit de l'extincteur de ${L(E)}. Son chapitre, lui, est impeccable.`;
      }
      paye(E, 20);
      usa(E, b == 1 ? 0 : 2);
      return b == 1
        ? "Votre chapitre est parfait. L'anecdote du canard est dans le sien."
        : "Votre chapitre est irréprochable. Personne ne l'a fini.";
    },
  },
  capsule: {
    t: "La boîte à ouvrir dans vingt ans",
    txt: () =>
      "Une école scelle une boîte dans le mur du port. Chaque hôpital y dépose un objet, que l'on ouvrira dans vingt ans. Les enfants votent pour le plus beau.",
    c: [
      ["Un masque signé par toute l'équipe", "Simple et juste."],
      ["Votre plus vieille blouse", "Émouvant, et un peu rapiécé."],
      ["Une lettre à la personne qui dirigera l'autre hôpital", "Il faut du courage pour l'écrire."],
    ],
    film: {
      n: "Dans vingt ans",
      f: [
        ["rue", ["police"], "", "Reculez un peu, les petits."],
        ["reserve", ["lingere"], "pile", "Celle-ci a connu trois directeurs."],
        ["bureau", ["@a"], "papier", "Cher confrère, vous ne me connaissez pas."],
      ],
      fin: ["parvis", ["ancien"], "coffre", "Je reviendrai."],
    },
    v: (E, c) => [E.conf.soi, 50 + (E.conf.usa - 50) * 0.6, (E.conf.soi + E.conf.usa) / 2 + 4][c],
    res(E, a, b, A, B, g, w) {
      if (a == 2 && b == 2) {
        points(E, 3);
        soi(E, 3);
        return "Deux lettres, une pour chacun, dans la même boîte. La maîtresse a lu les enveloppes et n'a rien dit. Trois points d'influence chacun.";
      }
      if (a == 0) soi(E, 2);
      if (a == 1) usa(E, 2);
      if (w) {
        usa(E, 3);
        points(E, 1);
        return [
          "Les enfants choisissent votre masque. Ils y ont reconnu la signature d'un parent. Un point d'influence.",
          "Les enfants choisissent votre blouse, à cause de la poche. Un point d'influence.",
          "Les enfants choisissent votre lettre, sans pouvoir la lire. C'est tout l'intérêt. Un point d'influence.",
        ][a];
      }
      return `Les enfants ont préféré l'objet de ${H(E)}. Ils ont tout de même voulu essayer le vôtre.`;
    },
  },
});
export const TARD = [
  "horloge",
  "jumelage",
  "robotf",
  "archives",
  "meteo",
  "echange",
  "sieste",
  "goeland",
  "concert",
  "panneau",
  "inventaire",
  "phare",
  "biographe",
  "capsule",
];

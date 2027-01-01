/* Les scènes filmées : trois ou quatre plans, des visages et une météo qui changent d'une partie à l'autre.
   Anecdotes inventées et plausibles (accord de Léonard). Aucune personne réelle, aucun établissement réel. Aucune moquerie des patients ni des défunts.
   Une scène ne revient jamais dans une même partie. Pour en ajouter une : une ligne ici, rien d'autre.
   an : première année où elle peut venir. si : condition. f : les plans [lieu, qui, objet, réplique]. fin : le plan qui suit la réponse.
   c : [réponse, demi-journée, effets, ce qui s'ensuit]. Les effets sont ceux des histoires (js/histoires.js). l : une explication, seulement si elle a une source ou relève du bon sens. */
const b = (E, k) => E.bats.some((b) => b.k == k && b.ok && !b.som);
export const FILMS = {
  /* ---------- les pompiers et le SAMU */
  fchat: {
    n: "Le chat du troisième",
    f: [
      ["rue", ["pompier", "@a"], "chat", "Il monte, il ne descend pas."],
      ["caserne", ["pompier", "pompiere"], "echelle", "Deuxième fois ce mois-ci."],
      ["regulation", ["@b"], "tel", "Une détresse sur un toit ?"],
    ],
    fin: ["rue", ["pompiere"], "chat", "Dossier clos."],
    t: "Un chat est coincé sur le toit de l'hôpital. Les pompiers sont là, avec la grande échelle. Le chat les regarde depuis une heure.",
    c: [
      [
        "Ouvrir la fenêtre et poser du thon",
        0,
        "E+2 D+2",
        "Il est redescendu en huit secondes. L'échelle, en quarante minutes.",
      ],
      [
        "Laisser les pompiers finir",
        0,
        "D+3 note+2",
        "Le chat est sauvé. Il est déjà remonté, mais du côté de la mairie.",
      ],
      ["En faire la mascotte", 0, "E+4 J-2", "Il a un badge et un planning. C'est le seul planning respecté."],
    ],
  },
  fchampagne: {
    n: "Brancard contre porte",
    f: [
      ["ambulance", ["pompier"], "civiere", "On arrive dans deux minutes."],
      ["couloir", ["pompier", "ide"], "civiere", "Il manque trois centimètres."],
      ["couloir", ["plombier", "pompier"], "cle", "On enlève la porte ?"],
    ],
    fin: ["couloir", ["ide2"], "cle", "Ça passe."],
    an: 2,
    t: "Le nouveau brancard des pompiers est plus large de trois centimètres que la porte des urgences. Il est resté dans l'encadrement, vide, depuis ce matin.",
    l: "Les matériels des différents services se croisent aux portes. Une réunion commune avant l'achat coûte moins cher qu'une porte.",
    c: [
      [
        "Élargir la porte",
        0,
        "K-12 z.urg-2 P+2",
        "Quatre centimètres de mieux. Le brancard suivant en fait cinq de plus.",
      ],
      [
        "Se réunir avec la caserne avant le prochain achat",
        1,
        "P+2 D+2 E+1",
        "Une réunion, deux mètres rubans, un gabarit en carton. Il sert de référence dans tout le département.",
      ],
      [
        "Transférer les patients devant la porte",
        0,
        "note-3 us+1",
        "Par beau temps, personne ne se plaint. Il pleut depuis mardi.",
      ],
    ],
  },
  fbal: {
    n: "Le bal de la caserne",
    f: [
      ["caserne", ["pompier", "pompiere"], "gateau", "Venez tous, on a des merguez."],
      ["reunion", [], "", "Qui garde les urgences ?"],
      ["nuit", ["ide", "pompier"], "note", "Un pas en avant, deux en arrière."],
    ],
    fin: ["nuit", ["ide2", "pompiere"], "note", "Encore une."],
    si: (E) => E.t % 364 > 150 && E.t % 364 < 230,
    t: "La caserne invite tout l'hôpital à son bal. Quarante agents se sont inscrits. Trente-huit étaient de garde.",
    c: [
      [
        "Prêter le parvis et organiser deux tours de garde",
        1,
        "E+5 D+3 us-2",
        "Le docteur Roche a dansé. Il dit que c'était un malaise.",
      ],
      [
        "Autoriser les seuls agents de repos",
        0,
        "E+1",
        "Deux agents sont allés au bal. Ils ont filmé pour les autres. Les autres ont tout vu.",
      ],
      ["Refuser, par prudence", 0, "E-4 D-2", "Les pompiers sont venus danser sous vos fenêtres."],
    ],
  },
  fexercice: {
    n: "Un exercice trop réussi",
    f: [
      ["regulation", ["regulateur"], "tel", "Ceci est un exercice."],
      ["parvis", ["@a", "pompier"], "civiere", "Je joue la jambe cassée."],
      ["soins", ["ide", "@b"], "", "Il joue très bien."],
    ],
    fin: ["reunion", [], "", "On note tout."],
    an: 2,
    t: "Exercice commun avec les pompiers. Vingt figurants maquillés jouent les blessés. L'un d'eux a été si bien soigné qu'il a reçu une ordonnance, un repas et un rendez-vous dans six semaines.",
    l: "Un exercice sert à trouver ce qui ne marche pas. On en garde la trace écrite, avec un responsable et une date pour chaque correction.",
    c: [
      [
        "Tirer les leçons à chaud, avec la caserne",
        1,
        "P+5 J+3",
        "Onze points à corriger. Le figurant a honoré son rendez-vous.",
      ],
      ["Féliciter tout le monde", 0, "E+3 P+1", "Tout le monde est content. Les onze défauts aussi, ils restent."],
      ["Facturer le figurant", 0, "K+1 J-3 note-2", "Il a payé, puis il a envoyé sa note de maquillage."],
    ],
  },
  fretraite: {
    n: "Le dernier camion du capitaine",
    f: [
      ["caserne", ["capitaine"], "casquef", "Trente-deux ans."],
      ["parvis", ["capitaine", "ide"], "bouquet", "Je vous en ai amené, du monde."],
      ["couloir", ["medecin", "ide2"], "", "9 412. On a compté."],
    ],
    fin: ["parvis", ["capitaine"], "camionr", "Au revoir."],
    t: "Le capitaine de la caserne prend sa retraite. En trente-deux ans, il a amené 9 412 personnes aux urgences. Il voudrait dire au revoir.",
    c: [
      [
        "L'accueillir avec une haie d'honneur",
        0,
        "E+5 D+4",
        "Soixante agents dehors. Personne ne pleurait. Il y avait du vent.",
      ],
      [
        "Lui proposer le conseil des usagers",
        1,
        "note+3 D+3 P+1",
        "Il a accepté. Il arrive en avance, et se gare en marche arrière.",
      ],
      ["Envoyer une carte", 0, "E-2", "Elle est arrivée après lui, chez son successeur."],
    ],
  },
  fappel15: {
    n: "Un appel à 3 h 12",
    f: [
      ["regulation", ["regulateur"], "tel", "SAMU, je vous écoute."],
      ["nuit", ["@a"], "tel", "Mon mari ronfle."],
      ["regulation", ["regulatrice", "regulateur"], "", "Passez-le-moi."],
    ],
    fin: ["regulation", ["regulatrice"], "", "Il s'est réveillé."],
    t: "À 3 h 12, une dame appelle le 15 : son mari ronfle, puis s'arrête, puis repart. La régulation hésite. Elle demande si un lit est libre chez vous pour la nuit.",
    l: "Des pauses respiratoires répétées pendant le sommeil peuvent signaler un syndrome d'apnées du sommeil, qui se diagnostique et se traite.",
    c: [
      [
        "Proposer une consultation dans la semaine",
        0,
        "P+3 D+2",
        "Le diagnostic est posé. La dame dort. Elle dit que le silence l'a réveillée.",
      ],
      [
        "Le garder cette nuit",
        0,
        "P+2 us+1 lit.med+1",
        "Il a ronflé. Les cinq chambres voisines ont rempli un questionnaire de satisfaction.",
      ],
      ["Répondre que tout est complet", 0, "note-3 P-2", "La dame a rappelé à 4 h 12. Puis à 5 h 12."],
    ],
  },
  fmiel: {
    n: "Un essaim aux urgences",
    f: [
      ["parvis", ["pompier", "pompiere"], "essaim", "Personne ne bouge."],
      ["attente", ["@a", "@b"], "essaim", "Elles font la queue."],
      ["parvis", ["apiculteur"], "essaim", "Venez, mes belles."],
    ],
    fin: ["reserve", ["apiculteur"], "miel", "Premier pot."],
    si: (E) => E.t % 364 > 90 && E.t % 364 < 210,
    t: "Un essaim d'abeilles s'est posé sur l'enseigne des urgences. Les pompiers ont appelé un apiculteur. L'apiculteur est allergique.",
    c: [
      [
        "Installer une ruche sur le toit",
        1,
        "D+4 E+3 K-4",
        "Première récolte : onze pots. Le docteur Roche en a prescrit six.",
      ],
      [
        "Détourner l'entrée pour la journée",
        0,
        "note-1 P+2",
        "Tout le monde entre par la livraison. Un patient a été rangé avec les compresses.",
      ],
      ["Attendre le soir", 0, "P-2", "Elles dorment. Le service aussi, sauf deux piqués."],
    ],
  },
  fjumeaux: {
    n: "Deux ambulances, un seul nom",
    f: [
      ["ambulance", ["pompiere"], "", "Monsieur Le Bihan, 71 ans."],
      ["ambulance", ["pompier"], "", "Monsieur Le Bihan, 71 ans."],
      ["accueil", ["@a", "@b"], "papier", "Lequel ?"],
    ],
    fin: ["chambre", ["@a"], "", "Et mon frère ?"],
    an: 2,
    t: "Deux ambulances arrivent en même temps. Deux messieurs Le Bihan, même date de naissance, même prénom d'usage. Ils sont jumeaux, et fâchés depuis 1998.",
    l: "L'identité se vérifie avec le nom de naissance, le premier prénom, la date de naissance et le sexe, et se porte sur un bracelet.",
    c: [
      [
        "Vérifier l'identité complète et poser deux bracelets",
        0,
        "P+5 J+2",
        "Deux bracelets, deux couleurs, deux ailes. Ils se sont croisés au goûter. Ils se parlent.",
      ],
      ["Les mettre dans la même chambre", 0, "D+3 P-2 us+1", "Ils se sont réconciliés contre le menu."],
      [
        "Noter « Le Bihan 1 » et « Le Bihan 2 »",
        0,
        "P-5 J-3",
        "Le 1 a reçu le plateau du 2. Le 2 a reçu la visite du 1.",
      ],
    ],
  },
  fvolant: {
    n: "Le stagiaire tient le volant",
    f: [
      ["caserne", ["stagiaire", "capitaine"], "", "Marche avant, d'abord."],
      ["route", ["stagiaire"], "", "Il y a un bruit."],
      ["parvis", ["pompier", "plombier"], "borne", "C'était la borne."],
    ],
    fin: ["caserne", ["stagiaire"], "", "Je l'ai repeinte."],
    an: 3,
    t: "Un jeune pompier apprend à conduire l'ambulance. Il a effacé la borne d'entrée de l'hôpital, puis il est revenu s'excuser. En ambulance. Il a effacé la seconde.",
    c: [
      [
        "Lui prêter le parking le dimanche",
        0,
        "D+4 E+1",
        "Il s'exerce entre des cônes. Les cônes sont neufs chaque lundi.",
      ],
      ["Envoyer la facture à la caserne", 0, "K+3 D-2", "Payée le jour même. Avec des fleurs, livrées par lui."],
      ["Supprimer les bornes", 0, "K-2 us-1", "Plus rien à effacer. Il vise maintenant très bien."],
    ],
  },
  fcanard: {
    n: "Une famille de canards",
    f: [
      ["rue", ["pompier"], "canards", "On coupe la circulation."],
      ["parvis", ["@a", "ide"], "canards", "Neuf. Non, dix."],
      ["regulation", ["regulatrice"], "", "Dix quoi ?"],
    ],
    fin: ["parvis", ["pompiere"], "canards", "Au revoir, madame."],
    si: (E) => E.t % 364 > 80 && E.t % 364 < 170,
    t: "Une cane traverse le pont avec dix canetons, à son rythme. Quatre ambulances attendent derrière. Les pompiers ont fermé une voie et ouvert un album photo.",
    c: [
      [
        "Faire escorter la cane jusqu'au bassin",
        0,
        "D+4 E+2 z.urg+1",
        "Dix canetons à l'arrivée. L'escorte a été filmée. Le ministre l'a partagée.",
      ],
      ["Klaxonner", 0, "note-4 E-2", "Elle s'est assise."],
      [
        "Faire passer les ambulances une par une",
        0,
        "P+3",
        "Au pas, fenêtres ouvertes. Un patient a demandé à recommencer.",
      ],
    ],
  },
  fradio: {
    n: "La radio grésille",
    f: [
      ["regulation", ["regulateur"], "", "Répétez, SMUR 2 ?"],
      ["ambulance", ["urgentiste"], "", "... pain ... chocolat ..."],
      ["regulation", ["regulateur", "regulatrice"], "", "C'est un code ?"],
    ],
    fin: ["regulation", ["regulatrice"], "", "Deux pour moi."],
    an: 2,
    t: "La radio de l'équipe mobile capte aussi la boulangerie. Depuis lundi, la régulation reçoit les commandes de croissants, et la boulangerie les accidents.",
    c: [
      ["Changer d'émetteur", 0, "K-8 P+3", "Tout est clair. La boulangère demande des nouvelles des blessés."],
      [
        "Convenir d'une phrase de confirmation",
        1,
        "P+4 E+1",
        "Chaque message est répété mot à mot. C'est plus sûr, et un peu solennel.",
      ],
      ["Ne rien changer", 0, "E+2 P-3", "Une ambulance est partie pour douze baguettes. Pas trop cuites."],
    ],
  },
  fkilt: {
    n: "La vente de calendriers",
    f: [
      ["caserne", ["pompier"], "calendrier", "Il en reste six cents."],
      ["attente", ["pompier", "@a"], "calendrier", "Vous l'avez déjà ?"],
      ["bureau", ["cadre"], "calendrier", "Pourquoi suis-je en juillet ?"],
    ],
    fin: ["couloir", ["ide"], "calendrier", "Juillet est épuisé."],
    si: (E) => E.t % 364 > 290,
    t: "Les pompiers vendent leur calendrier dans vos couloirs. Il y a eu une erreur chez l'imprimeur : en juillet, on voit votre réunion de service.",
    c: [
      [
        "En acheter un par service",
        0,
        "K-1 E+3 D+2",
        "Le mois de juillet est affiché partout. Vous y mangez une pêche.",
      ],
      [
        "Proposer un calendrier commun l'an prochain",
        1,
        "D+5 E+3",
        "Les séances photo commencent en mars. Le docteur Roche a demandé novembre.",
      ],
      ["Demander la destruction du stock", 0, "D-3 V+1", "Il se revend trente euros sous le manteau."],
    ],
  },
  /* ---------- la vie des services */
  fpiano: {
    n: "Le piano du hall",
    f: [
      ["hall", ["@a"], "piano", "Je peux ?"],
      ["hall", ["@a", "@b"], "piano", "Encore la même."],
      ["bureau", ["cadre"], "piano", "Quatre-vingts fois."],
    ],
    fin: ["hall", ["@b"], "piano", "Une valse, pour changer."],
    t: "Un donateur a offert un piano. Un visiteur vient chaque jour y jouer le même morceau, très lentement. Il en est à la moitié depuis avril.",
    c: [
      ["Lui offrir une partition", 0, "D+3 E+2", "Il a commencé la seconde moitié. Le hall s'arrête pour écouter."],
      ["Fixer des heures de musique", 0, "note+3 J+1", "De 14 h à 16 h. À 16 h 01, un vigile applaudit."],
      ["Fermer le couvercle à clé", 0, "note-4 E-2", "Il tape la mélodie du doigt sur le bois. On la reconnaît."],
    ],
  },
  fascenseur: {
    n: "Coincés entre deux étages",
    f: [
      ["ascenseur", ["voisine", "syndicat"], "", "Après vous."],
      ["ascenseur", ["voisine", "syndicat"], "horloge", "Puisqu'on est là."],
      ["couloir", ["plombier", "pompier"], "cle", "Ils ne veulent plus sortir."],
    ],
    fin: ["ascenseur", ["syndicat", "voisine"], "papier", "Signez ici."],
    an: 2,
    t: "L'ascenseur est bloqué. Dedans : votre directrice des soins et un délégué syndical. Ils négocient depuis deux heures. Le technicien demande s'il doit réparer.",
    c: [
      [
        "Leur laisser une heure de plus",
        0,
        "E+4 D+2 P-1",
        "Ils sont sortis avec un accord sur les pauses. Écrit au dos du certificat de contrôle.",
      ],
      ["Réparer tout de suite", 0, "K-5 P+2", "Ils sont sortis au milieu d'une phrase. Elle n'a jamais été terminée."],
      [
        "Faire passer un café et un stylo par la trappe",
        0,
        "E+3 us-1",
        "Le café a coulé sur l'article 3. Il a donc été supprimé.",
      ],
    ],
  },
  fperroquet: {
    n: "Le perroquet de la 12",
    f: [
      ["chambre", ["@a"], "perroquet", "^Bonjour, la dame !"],
      ["couloir", ["ide"], "perroquet", "^Code bleu ! Code bleu !"],
      ["couloir", ["medecin", "ide2"], "chariot", "C'est encore lui."],
    ],
    fin: ["chambre", ["ide"], "perroquet", "^Sieste ! Sieste !"],
    t: "Une patiente a fait venir son perroquet. Il imite l'alarme, la surveillante et le bruit du chariot de repas. Le service a couru onze fois hier.",
    c: [
      [
        "Lui apprendre une phrase utile",
        0,
        "E+3 note+3",
        "Il dit « Lavez-vous les mains ». C'est la meilleure campagne de l'année.",
      ],
      [
        "Limiter les visites du perroquet",
        0,
        "P+3 J+2 note-1",
        "Une heure par jour, après la sieste. Il dit au revoir à chacun, par son prénom.",
      ],
      ["Le confier à l'accueil", 0, "note+1 P-1", "Il répond au téléphone. Les plaintes ont baissé."],
    ],
  },
  frobot: {
    n: "Le robot a peur du noir",
    f: [
      ["couloir", ["info"], "robot", "Il connaît tous les plans."],
      ["soussol", ["info"], "robot", "Pourquoi il s'arrête ?"],
      ["couloir", ["ide2", "info"], "robot", "Il attend quelqu'un."],
    ],
    fin: ["couloir", ["ide"], "robot", "Allez, viens."],
    an: 3,
    si: (E) => b(E, "log") || E.t > 800,
    t: "Le robot qui livre le linge s'arrête devant chaque couloir sombre. Il repart si quelqu'un l'accompagne. Les agents se relaient.",
    c: [
      ["Éclairer les couloirs", 0, "K-7 E+2 P+2", "Il file tout droit. On voit aussi les taches, maintenant."],
      ["Lui mettre une lampe", 0, "K-1 E+3", "Une lampe frontale. Il salue les veilleurs, qui le saluent."],
      [
        "Le ramener au fournisseur",
        0,
        "K+4 E-3",
        "Le service lui a fait un pot de départ. Il s'est arrêté devant la salle, éteinte.",
      ],
    ],
  },
  fgateau: {
    n: "Cent ans, cent bougies",
    f: [
      ["chambre", ["@v"], "gateau", "J'en ai compté 99."],
      ["couloir", ["pompier", "ide"], "", "Qui a allumé cent bougies ?"],
      ["salon", ["@v", "pompiere"], "gateau", "Vous restez pour le gâteau ?"],
    ],
    fin: ["salon", ["@v"], "gateau", "À l'année prochaine."],
    u: "ger",
    t: "Madame Tanguy fête ses cent ans dans le service. Cent bougies. Le détecteur de fumée a prévenu la caserne, qui est venue avec dix personnes et beaucoup d'appétit.",
    c: [
      [
        "Couper des parts pour tout le monde",
        0,
        "E+4 note+4",
        "Elle a fait un discours. Elle a remercié les pompiers d'être venus si nombreux et si bien habillés.",
      ],
      [
        "Passer aux bougies électriques",
        0,
        "J+3 K-1 note+1",
        "Elle a soufflé. Elles ne se sont pas éteintes. Elle a ri un quart d'heure.",
      ],
      ["Rédiger une fiche d'incident", 0, "J+2 E-3", "Dans la case « cause », il est écrit « 1926 »."],
    ],
  },
  fmenu: {
    n: "Purée, troisième semaine",
    f: [
      ["cuisine", ["cuisinier"], "assiette", "Aujourd'hui : surprise."],
      ["chambre", ["@a"], "assiette", "C'est de la purée."],
      ["cuisine", ["cuisinier", "cadre"], "papier", "J'ai commandé en tonnes."],
    ],
    fin: ["cuisine", ["cuisinier"], "assiette", "Gratin."],
    t: "Le cuisinier s'est trompé d'unité. Il a reçu neuf tonnes de pommes de terre. Les menus de la semaine portent des noms très différents.",
    l: "30 % des personnes hospitalisées sont dénutries, d'après le ministère de la Santé (semaine nationale de la dénutrition). Le repas fait partie du soin.",
    c: [
      [
        "Donner le surplus aux associations",
        0,
        "D+5 K-1",
        "Six tonnes données. Le cuisinier a pleuré, mais c'étaient les oignons.",
      ],
      [
        "Organiser un concours de recettes",
        1,
        "E+4 note+3",
        "Gagnant : le brancardier de nuit, avec un gratin. La recette est classée confidentielle.",
      ],
      [
        "Finir le stock",
        0,
        "K+5 note-5",
        "Purée, mousseline, écrasée, velouté. Un patient a demandé à voir un haricot.",
      ],
    ],
  },
  fphoto: {
    n: "La photo officielle",
    f: [
      ["parvis", ["ide", "medecin", "agent"], "", "Tout le monde sourit."],
      ["parvis", ["journaliste"], "tel", "Qui ferme les yeux ?"],
      ["bureau", ["cadre"], "cadre", "Tout le monde."],
    ],
    fin: ["parvis", ["ide2", "renfort"], "", "Une dernière !"],
    t: "Photo officielle de l'hôpital, prise à la relève. Deux cents personnes. L'équipe de nuit a les yeux fermés. L'équipe de jour aussi.",
    c: [
      ["L'afficher telle quelle", 0, "E+5 D+1", "Elle est dans le hall. Légende : « Nous veillons. »"],
      ["Recommencer à midi", 0, "us+1 E-1", "Tout le monde est réveillé, et personne n'a déjeuné. Cela se voit."],
      ["Dessiner des yeux", 0, "note+2 E+1", "Le stagiaire en a mis trois au docteur Roche."],
    ],
  },
  fslip: {
    n: "La buanderie a rétréci les blouses",
    f: [
      ["reserve", ["lingere"], "pile", "Soixante degrés, c'est marqué."],
      ["couloir", ["chirurgien", "ide"], "", "Je ne peux plus lever les bras."],
      ["soussol", ["lingere"], "pile", "Le programme, c'était quatre-vingt-dix."],
    ],
    fin: ["couloir", ["medecin"], "", "Taille unique."],
    t: "Une machine déréglée a rétréci quatre cents blouses. Les plus grands médecins ressemblent à des enfants de chœur.",
    c: [
      ["Racheter des blouses", 0, "K-9 E+3 R+2", "Elles sont trop grandes. Un interne y a dormi à deux."],
      [
        "Les donner à l'école voisine",
        0,
        "D+4 K-6",
        "Quatre cents élèves en blouse. Trois ont été appelés en renfort par erreur.",
      ],
      [
        "Attendre qu'elles se détendent",
        0,
        "R-4 E-2",
        "Le docteur Roche a opéré les coudes au corps. Il appelle cela la technique Port-Clair.",
      ],
    ],
  },
  fdoudou: {
    n: "Avis de recherche : un lapin",
    f: [
      ["accueil", ["@m"], "lapin", "Il est bleu. Il lui manque une oreille."],
      ["soussol", ["lingere", "agent"], "lapin", "Pas ici."],
      ["reserve", ["brancardier"], "lapin", "Je le tiens !"],
    ],
    fin: ["chambre", ["@m"], "lapin", "Il est propre."],
    t: "Un enfant a perdu son lapin en peluche. L'annonce a été faite au haut-parleur. Soixante agents cherchent. Trois faux lapins ont déjà été rapportés.",
    c: [
      [
        "Continuer les recherches",
        0,
        "E+4 note+4 us+1",
        "Retrouvé dans la benne à linge, à 23 h. Il a son bracelet d'identification.",
      ],
      [
        "Lui en offrir un neuf",
        0,
        "K-1 note+1",
        "L'enfant l'a regardé, puis il vous a regardé. Les recherches ont repris.",
      ],
      [
        "Ouvrir un registre des doudous",
        1,
        "J+3 note+3 P+1",
        "Quarante-deux peluches enregistrées. Plus aucune perte. Un ours a deux homonymes.",
      ],
    ],
  },
  fpigeon: {
    n: "Le pigeon de la salle d'attente",
    f: [
      ["attente", ["@a"], "pigeon", "Il était là avant moi."],
      ["accueil", ["agentacc"], "pigeon", "Numéro 48 ?"],
      ["attente", ["agent", "@b"], "pigeon", "Il a pris un ticket."],
    ],
    fin: ["parvis", ["agent"], "pigeon", "Suivant."],
    t: "Un pigeon vit dans la salle d'attente. Il s'assoit au fond, à côté des habitués. Hier, on l'a appelé.",
    c: [
      ["Fermer la porte automatique plus vite", 0, "K-3 P+2", "Le pigeon a compris le capteur. Il ouvre aux autres."],
      ["Le faire sortir par un fauconnier", 0, "K-2 J+2 D+1", "Le faucon s'est endormi. Il est resté trois jours."],
      ["L'accepter", 0, "note+2 J-3", "Il a un avis en ligne. Quatre étoiles."],
    ],
  },
  fgps: {
    n: "Le GPS envoie tout le monde ici",
    f: [
      ["route", ["@a"], "", "Vous êtes arrivé."],
      ["accueil", ["@a", "agentacc"], "fleche", "Le bowling, c'est où ?"],
      ["parvis", ["@b", "@a"], "voiture", "Lui aussi."],
    ],
    fin: ["parvis", ["agentacc"], "fleche", "C'est en face."],
    t: "Une application de navigation confond l'hôpital et le bowling. Quarante personnes par soir se présentent aux urgences avec leurs chaussures.",
    c: [
      [
        "Faire corriger la carte",
        0,
        "us-1 J+1",
        "Corrigé en trois semaines. Le bowling reçoit maintenant vos livraisons.",
      ],
      ["Poser un panneau", 0, "K-2 note+1", "« Bowling à gauche, fractures à droite. » Il est très photographié."],
      [
        "Les orienter vers le don du sang",
        0,
        "P+3 D+3",
        "Cent quatre dons en un mois, et une équipe de bowling, les Globules.",
      ],
    ],
  },
  fhorloge: {
    n: "Le changement d'heure",
    f: [
      ["nuit", ["ide"], "horloge", "Il est deux heures."],
      ["postes", ["info"], "horloge", "Il est encore deux heures."],
      ["couloir", ["cadre", "ide2"], "horloge", "Et la paie ?"],
    ],
    fin: ["couloir", ["ide"], "horloge", "Trois heures. Enfin."],
    si: (E) => E.t % 364 > 290 && E.t % 364 < 330,
    t: "Cette nuit, il a été deux heures deux fois. L'équipe a travaillé onze heures, le logiciel en a compté neuf, et une perfusion a commencé avant d'avoir été prescrite.",
    l: "En France, l'heure d'hiver revient le dernier dimanche d'octobre, à 3 heures du matin, qui redeviennent 2 heures.",
    c: [
      [
        "Payer les heures réellement faites",
        0,
        "K-4 E+4 D+2",
        "L'erreur est corrigée. Trois agents ont vérifié avec un cadran solaire.",
      ],
      ["Écrire une procédure pour l'an prochain", 1, "J+4 P+3", "Deux pages. Elle s'appelle « 2 h bis »."],
      ["Laisser le logiciel décider", 0, "E-5 D-3", "Il a décidé que personne n'avait travaillé."],
    ],
  },
  finspecteur: {
    n: "L'inspecteur incognito",
    f: [
      ["attente", ["inspecteur"], "papier", "Je suis un patient ordinaire."],
      ["couloir", ["ide", "ide2"], "", "Il prend des notes."],
      ["bureau", ["inspecteur", "cadre"], "papier", "Belle purée."],
    ],
    fin: ["bureau", ["cadre"], "papier", "Il est revenu dîner."],
    an: 2,
    t: "Un inconnu très bien coiffé attend aux urgences depuis ce matin. Il mesure les couloirs avec ses pieds. Le bruit court que c'est un inspecteur.",
    c: [
      ["Ne rien changer", 0, "J+4 E+2", "C'en était un. Rapport : « Accueil naturel. » Le mot est souligné."],
      ["Le faire passer devant tout le monde", 0, "J-3 note-3", "C'était un carreleur. Il a remis un devis."],
      [
        "Lui demander qui il est",
        0,
        "J+2 P+1",
        "Il a rougi. Vous avez visité ensemble. Il cherchait surtout les toilettes.",
      ],
    ],
  },
  fplante: {
    n: "La plante de la direction",
    f: [
      ["bureau", ["cadre"], "plante", "Elle a poussé."],
      ["bureau", ["agent"], "plante", "Elle a pris la chaise."],
      ["couloir", ["plombier", "agent"], "plante", "Elle est dans la gaine."],
    ],
    fin: ["hall", ["jardinier"], "plante", "Elle respire."],
    an: 3,
    t: "La plante de votre bureau a traversé la cloison. Elle a atteint la salle de réunion et semble voter.",
    c: [
      ["La planter dehors", 0, "E+2 D+1 K-1", "Elle fait deux mètres de plus. Le conseil se réunit dessous."],
      ["La tailler", 0, "us-1 E-1", "Trois boutures par bureau. Le problème est multiplié par quarante."],
      ["Lui laisser le bureau", 0, "E+4 V-2", "Vous travaillez au self. On vous y trouve plus facilement."],
    ],
  },
  fvoeux: {
    n: "Les vœux du directeur",
    f: [
      ["standard", ["cadre"], "tel", "Chers collègues..."],
      ["couloir", ["ide", "ide2"], "", "Il répète."],
      ["chambre", ["@a"], "", "Il fait ça tous les soirs ?"],
    ],
    fin: ["reunion", [], "gateau", "Bonne année."],
    si: (E) => E.t % 364 < 30 && E.t > 300,
    t: "Vous avez répété vos vœux à voix haute, micro ouvert. Tout l'hôpital a entendu la phrase « et là, je marque une pause, ils applaudiront ».",
    c: [
      [
        "Garder le discours, et la pause",
        0,
        "E+5 D+1",
        "À la pause, deux cents personnes ont applaudi. Longuement. Très longuement.",
      ],
      ["Faire court", 0, "us-2 E+3", "« Merci. Il y a du gâteau. » Meilleur discours en dix ans."],
      ["Accuser le standard", 0, "E-4 D-3", "Le standard a diffusé votre accusation. Micro ouvert."],
    ],
  },
  fcle: {
    n: "La clé que personne n'ose jeter",
    f: [
      ["reserve", ["agent"], "clef", "Elle ouvre quoi ?"],
      ["soussol", ["agent", "plombier"], "clef", "Pas celle-là non plus."],
      ["soussol", ["agent"], "coffre", "Oh."],
    ],
    fin: ["bureau", ["agent"], "clef", "On la garde."],
    an: 4,
    t: "Une clé pend au standard depuis 1974, avec l'étiquette « Important ». On a essayé 311 portes. La 312e vient de s'ouvrir.",
    c: [
      [
        "Regarder ce qu'il y a derrière",
        0,
        "E+3 K+6",
        "Une réserve oubliée : quarante lits en bon état, et un sandwich qu'on n'a pas identifié.",
      ],
      ["Refermer et prévenir la sécurité", 0, "J+3 P+1", "Trois visites de contrôle. Rapport : « Sandwich. »"],
      [
        "En faire un escape game pour le bal",
        1,
        "E+4 D+3",
        "Record : 41 minutes, par la paie. Ils cherchaient aussi la sortie.",
      ],
    ],
  },
  fpoisson: {
    n: "L'aquarium déménage",
    f: [
      ["poisson", ["fille"], "", "Il me regarde."],
      ["couloir", ["brancardier", "agent"], "poissonv", "Doucement !"],
      ["attente", ["brancardier"], "poissonv", "Il passe avant moi ?"],
    ],
    fin: ["poisson", ["agent"], "", "Il préfère ici."],
    t: "L'aquarium de l'accueil fuit. Dix poissons ont traversé l'hôpital sur un brancard, avec une perfusion d'eau. Deux familles ont demandé de leurs nouvelles.",
    c: [
      ["Racheter un aquarium", 0, "K-4 note+3", "Plus grand. Un poisson a été admis en observation."],
      ["Les confier aux pédiatres du port", 0, "D+3 note+1", "Une carte postale est arrivée. Elle est humide."],
      [
        "Afficher un bulletin de santé",
        0,
        "note+4 E+2",
        "« Tous les dix vont bien. Kevin mange. » C'est la page la plus lue du site.",
      ],
    ],
  },
  /* ---------- plus tard dans la partie : la maison a grandi */
  fplan: {
    n: "Le plan de l'hôpital est faux",
    f: [
      ["hall", ["@a"], "fleche", "Vous êtes ici."],
      ["soussol", ["@a"], "fleche", "Vous êtes ici aussi."],
      ["couloir", ["agentacc", "@a"], "", "Ça fait deux jours."],
    ],
    fin: ["hall", ["@b"], "fleche", "Suivez la ligne jaune."],
    an: 3,
    si: (E) => E.bats.length > 9,
    t: "Le plan affiché dans le hall date d'avant les travaux. Un visiteur a tourné pendant deux jours. Il connaît maintenant tout le monde, et donne des renseignements.",
    c: [
      [
        "Refaire toute la signalétique",
        0,
        "K-10 note+5 us-1",
        "Des couleurs, des lettres, des flèches. On se perd encore, mais avec confiance.",
      ],
      [
        "L'embaucher à l'accueil",
        0,
        "o+1 note+3",
        "Il a commencé lundi. Il ne s'est pas encore perdu pour rentrer chez lui.",
      ],
      [
        "Ajouter « approximatif » sous le plan",
        0,
        "note-2 E+1",
        "La formule plaît. Elle a été reprise dans le budget.",
      ],
    ],
  },
  ftelefilm: {
    n: "Un tournage dans les couloirs",
    f: [
      ["parvis", ["journaliste", "@a"], "camera", "Moteur."],
      ["bloc", ["acteur", "chirurgien"], "camera", "On ne tient pas ça comme ça."],
      ["couloir", ["acteur", "ide"], "camera", "Il a vraiment piqué quelqu'un ?"],
    ],
    fin: ["parvis", ["acteur"], "camera", "Coupez."],
    an: 3,
    si: (E) => E.conf.usa > 55,
    t: "Une chaîne tourne un téléfilm chez vous. L'acteur principal joue un chirurgien. Ce matin, deux familles lui ont demandé son avis, et il l'a donné.",
    c: [
      [
        "Imposer un badge « Comédien »",
        0,
        "P+4 K+10",
        "Trois semaines de tournage, aucun incident. Un vrai chirurgien a demandé le même badge.",
      ],
      ["Arrêter le tournage", 0, "J+2 K-3 D-1", "Le film se fera à la clinique. Le méchant y porte votre prénom."],
      [
        "Lui donner un vrai rôle : lire aux malades",
        1,
        "note+5 K+6",
        "Il vient encore, le jeudi. Personne ne regarde sa montre.",
      ],
    ],
  },
  fdrone: {
    n: "Livraison par drone",
    f: [
      ["terrasse", ["info"], "drone", "Trois minutes, montre en main."],
      ["parvis", ["@a", "agent"], "drone", "Il a pris mon chapeau."],
      ["labo", ["biologiste"], "drone", "Il manque les tubes."],
    ],
    fin: ["terrasse", ["info"], "drone", "Mouette 1, drone 0."],
    an: 4,
    si: (E) => b(E, "lab"),
    t: "Essai de transport de prélèvements par drone. Au premier vol, une mouette a pris le colis. Le drone a rapporté la mouette.",
    c: [
      [
        "Poursuivre l'essai, loin du port",
        1,
        "K-8 P+3 D+3",
        "Douze vols, douze colis. La mouette a déposé un recours.",
      ],
      ["Revenir au coursier", 0, "E+3 K-1", "Il fait le trajet à vélo. Les mouettes le respectent."],
      ["Dresser la mouette", 0, "D+2 J-3 E+2", "Taux de livraison : 60 %. C'est mieux que le fournisseur."],
    ],
  },
  fancien: {
    n: "Le directeur précédent est dans la salle",
    f: [
      ["attente", ["ancien"], "", "Je suis venu pour mon genou."],
      ["couloir", ["ancien", "ide"], "", "De mon temps, ce mur était là."],
      ["bureau", ["ancien", "cadre"], "horloge", "Vous avez gardé ma chaise."],
    ],
    fin: ["parvis", ["ancien"], "", "Bon courage."],
    an: 4,
    t: "Votre prédécesseur attend une consultation. Il a déjà donné six conseils, corrigé une affiche et reconnu son écriture sur une fuite.",
    c: [
      [
        "Lui offrir un café et l'écouter",
        1,
        "V+2 E+2 us-1",
        "Sur six conseils, deux étaient excellents. Il vous a dit lesquels.",
      ],
      [
        "Le faire passer comme tout le monde",
        0,
        "J+3 D+2",
        "Quatre heures d'attente. Il a écrit une réclamation, puis il l'a classée lui-même, par habitude.",
      ],
      ["Vous cacher", 0, "E+2 D-2", "Il vous a trouvé. C'était aussi sa cachette."],
    ],
  },
  fconcours: {
    n: "Les brancardiers font la course",
    f: [
      ["couloir", ["brancardier", "renfort"], "civiere", "À vos marques."],
      ["soussol", ["brancardier"], "civiere", "Virage serré !"],
      ["couloir", ["cadre", "ide"], "chrono", "Vingt-deux secondes."],
    ],
    fin: ["reserve", ["renfort"], "coupe", "Revanche demain."],
    an: 2,
    t: "Vos brancardiers organisent des courses de brancards vides, la nuit, au sous-sol. Il y a des paris, un arbitre et un virage qui porte un nom.",
    c: [
      [
        "L'autoriser une fois par an, en journée",
        1,
        "E+5 D+3 P+1",
        "Première coupe de Port-Clair. Les pompiers ont fini deuxièmes et contestent.",
      ],
      ["L'interdire", 0, "P+2 E-4", "Les courses ont cessé. Le temps de transport a augmenté de moitié."],
      ["Fermer les yeux", 0, "E+3 P-4", "Un mur a gagné."],
    ],
  },
  fbaleine: {
    n: "Une baleine devant l'hôpital",
    f: [
      ["mer", ["@a"], "baleine", "Elle est énorme."],
      ["chambre", ["@b"], "", "Poussez le lit, je veux voir."],
      ["mer", ["pompier", "pompiere"], "baleine", "On n'a pas de formulaire."],
    ],
    fin: ["mer", ["@a"], "baleine", "Elle repart."],
    an: 3,
    t: "Une baleine s'est arrêtée dans la baie. Tous les patients valides sont aux fenêtres du même côté. Le bâtiment n'a pas bougé, mais quelqu'un a posé la question.",
    c: [
      [
        "Ouvrir la terrasse aux patients",
        0,
        "note+5 E+3 P-1",
        "Trente fauteuils, des couvertures, le silence. Deux personnes ont demandé moins de calmants ce soir-là.",
      ],
      ["Demander le calme et reprendre les soins", 0, "P+3 note-2", "Les soins ont repris, tournés vers la fenêtre."],
      [
        "Prévenir les secours en mer",
        0,
        "P+2 D+3",
        "Ils l'ont accompagnée au large. Elle a salué, ou alors c'était une vague.",
      ],
    ],
  },
  flettre: {
    n: "Une lettre postée il y a trente ans",
    f: [
      ["accueil", ["facteur"], "papier", "Il y a un peu de retard."],
      ["couloir", ["ide", "ide2"], "papier", "Qui est Suzanne ?"],
      ["salon", ["@v"], "papier", "C'est moi."],
    ],
    fin: ["salon", ["@v", "facteur"], "papier", "Il écrivait bien."],
    an: 4,
    t: "Le facteur apporte une lettre postée il y a trente ans, coincée derrière un casier de tri. Elle est adressée à « Suzanne, infirmière de nuit ».",
    c: [
      [
        "Retrouver Suzanne",
        1,
        "E+5 D+4",
        "Elle habite à deux rues. C'était une demande en mariage. Elle y avait dit oui de vive voix.",
      ],
      ["L'ouvrir", 0, "J-4 E-2", "Vous l'avez refermée aussitôt. Tout le service vous a vu rougir."],
      ["L'encadrer sans l'ouvrir", 0, "E+2 note+1", "Une dame s'est arrêtée devant. Elle a demandé un coupe-papier."],
    ],
  },
  fdouble: {
    n: "Vous avez un sosie",
    f: [
      ["parvis", ["sosie"], "", "Je ne suis pas le directeur."],
      ["reunion", ["sosie"], "", "Bon, eh bien, oui."],
      ["bureau", ["cadre", "sosie"], "papier", "Il a signé quoi ?"],
    ],
    fin: ["reunion", ["sosie"], "", "Je valide."],
    an: 4,
    t: "Un visiteur vous ressemble beaucoup. On l'a pris pour vous toute la matinée. Il a présidé une réunion, tranché trois conflits et serré toutes les mains.",
    c: [
      [
        "Relire tout ce qu'il a décidé",
        1,
        "J+3 E+1",
        "Deux bonnes décisions sur trois. Vous avez gardé les deux, et la moyenne.",
      ],
      [
        "Le remercier et l'inviter à déjeuner",
        0,
        "E+4 D+2",
        "L'équipe a déjeuné avec les deux. Elle a hésité au dessert.",
      ],
      ["Annuler tout", 0, "E-5 V+1", "Les conflits ont repris exactement où il les avait laissés."],
    ],
  },
  fpiscine: {
    n: "La fuite a fait un bassin",
    f: [
      ["soussol", ["plombier"], "canards", "Elle est à vingt-huit degrés."],
      ["soussol", ["kine", "@a"], "", "On ne va pas gâcher ça."],
      ["bureau", ["cadre", "plombier"], "papier", "C'est quoi, cette recette ?"],
    ],
    fin: ["soussol", ["kine"], "", "Et on respire."],
    an: 3,
    si: (E) => E.bats.some((b) => (b.et ?? 100) < 80),
    t: "Une canalisation d'eau chaude fuit depuis l'été. Le local inondé fait douze mètres et vingt-huit degrés. Un kinésithérapeute y donne des séances.",
    l: "L'eau tiède qui stagne favorise les légionelles. Un bassin de soins se contrôle et se désinfecte selon des règles précises.",
    c: [
      [
        "Vider, réparer, désinfecter",
        0,
        "K-10 P+5 J+3",
        "Le local est sec. Le kinésithérapeute porte encore ses palmes, par principe.",
      ],
      [
        "Construire un vrai bassin plus tard, vider maintenant",
        0,
        "K-6 P+3 E+2",
        "Une maquette est affichée. Quelqu'un y a mis un canard.",
      ],
      ["Laisser faire", 0, "P-6 J-5 note+3", "L'ARS est venue. Elle avait un maillot, et un arrêté."],
    ],
  },
};
/* les scènes entrent dans le tirage des histoires. La condition garde l'année d'ouverture */
export const EVFILMS = Object.fromEntries(
  Object.entries(FILMS).map(([k, x]) => [
    k,
    {
      n: x.n,
      t: x.t,
      l: x.l,
      c: x.c,
      film: 1,
      u: x.u,
      si: (E) => 1 + Math.floor(E.t / 364) >= (x.an || 1) && (!x.u || b(E, x.u)) && (!x.si || x.si(E)),
    },
  ]),
);

# Changements

## 1, nuit du 25 au 26 décembre 2026

- Le jeu passe en temps réel : une île à bâtir, des allées, seize services, des patients qui circulent.
- Un patient garde sa place tant que la suivante n'est pas libre. Lits pleins, il est hébergé dans un autre service et y reste plus longtemps.
- Un lit sert s'il est bâti, autorisé, doté et ouvert. Une fenêtre du bâtiment représente un lit.
- « D'où vient le blocage » remonte de service en service jusqu'à la cause.
- Sept étapes ouvrent les bâtiments peu à peu.

## 2, même nuit

- Nuit de garde heure par heure (17 h, 21 h, 1 h), jouée sur l'hôpital tel qu'il est bâti, avec main courante et leçon à retenir.
- Treize cartes de l'année : congés d'été, tarif, grippe, canicule, cyberattaque, grève, normes, clinique voisine.
- Budget prévisionnel chaque 1er janvier, comparé un an plus tard. Le compte de fin d'année explique ses écarts.
- Certification : les évaluateurs refont sur la carte le trajet d'un patient réel.
- Départ après cinq ans : l'hôpital vit un an sans vous, puis plusieurs points sont jugés.

## 3, même nuit

- Un clic sur un patient raconte son trajet et ce qu'il attend. Un repère le suit sur la carte.
- La vue « Marge » propose trois clés de répartition : les couleurs changent, le résultat de l'hôpital reste le même.
- Un carnet garde la notion de cours derrière chaque moment vécu, avec son unité d'enseignement.
- Une photo de l'île à la fin de chaque année, puis les cinq côte à côte au départ.
- Sons, que l'on peut couper. Le bâtiment suivant se débloque dès le premier mur posé.
- Un clic n'est plus perdu quand les compteurs se rafraîchissent. Les étiquettes ne gênent plus la construction.

## 4, même nuit

- Sept règles de la maison, deux emplacements la première année, quatre au plus. Chacune a un prix, un délai et un effet sur les patients.
- Les événements indésirables allongent les séjours et ne se voient que s'ils sont déclarés.
- L'ancienneté augmente la masse salariale chaque année.
- Un essai appuie au hasard sur tous les boutons (`node essais/hasard.cjs`).

## 5, nuit du 26 décembre

- La clinique d'en face est visible sur son îlot, avec sa part de patients. Elle suit la confiance des usagers.
- Un patient sans lit quitte les urgences pour un autre hôpital après une journée. Ouvrir de la médecine ne bloque plus les urgences pour des mois.
- Envoyer ses patients ailleurs coûte la confiance de l'ARS et des usagers, donc des dotations.

## 6, nuit du 26 décembre

- Les trois premiers gestes sont guidés : regarder qui attend, bâtir des lits, faire passer le temps.
- La fiche d'un patient indique le service suivant, et s'il manque à l'hôpital.
- L'emprunt se demande au moment de bâtir, avec l'annuité à payer.
- Avant d'agrandir, le jeu distingue un service toujours plein d'un pic passager.
- Neuf visites suivent l'état réel de l'hôpital : brancardiers trop loin, patients hébergés, équipe de nuit sans repas, maternité promise au maire.
- Les bouteilles d'eau agissent sur la circulation : palettes visibles à l'entrée, patients plus rapides quand elles disparaissent.
- Le compte de fin d'année survit à un rechargement de la page.

## 7, nuit du 26 décembre

- Un projet d'établissement se choisit à l'été de la première année : voir tout le monde à temps, soigner sur place, ou rentrer dormir chez soi. Il aide un flux, en charge un autre, et sa mesure reste affichée.
- Il est jugé chaque année sur les patients réels, puis au départ, où cinq points sont comparés à votre dernière année.
- Reprendre passe avant Nouvel hôpital, et effacer une partie demande une confirmation.

## 8, nuit du 26 décembre

- Maternité, dialyse et soins critiques : l'ARS reçoit les dossiers pendant deux fenêtres par an. Le dossier peut partir avant le chantier. Un service bâti sans accord attend, vide.
- Chaque automne, trois chefs de service demandent des moyens, d'après l'état réel de leur service. Une seule demande est financée, et son effet reste inscrit sur la fiche du service.
- Aux urgences, le jeu conseille des box dès 68 % d'occupation moyenne (réglage du jeu) : les arrivées viennent par vagues.
- L'essai d'équilibre rejoue tous les projets (`PROJET=0`, `1` ou `2`) et peut garder une partie (`SAUVE=fichier`).

## 9, nuit du 26 décembre

- La seconde nuit de garde est différente : un car se renverse sur le pont, seize blessés arrivent d'un coup. Plan blanc, répartition avec le SAMU, accueil des familles.
- Une chirurgie ouverte sans bloc reçoit la visite de l'ARS : une aide pour bâtir le bloc, ou la fermeture des lits.
- Un délai demandé pour la mise aux normes ramène la commission l'année suivante.
- Textes relus : des faits à la place des images.

## 10, nuit du 26 décembre

- Au moment de bâtir, des arcs relient l'emplacement aux services partenaires, avec la distance en cases : vert jusqu'à 5, jaune jusqu'à 10, rouge au-delà. À stratégie égale, des services éloignés multiplient par quatre à huit les départs sans soins de la première année (trois graines essayées).
- La ville grandit et vieillit (réglage du jeu) : les capacités des années 4 et 5 sont à revoir.
- Trois caps réussissent sur les essais : territoire, proximité sans bloc, séjours sans nuit (`node essais/equilibre.mjs departs territoire 7`).
- Le verdict compte aussi les transferts. Un hôpital qui envoie ses patients ailleurs n'est plus jugé solide.
- Moins à lire : la barre du bas ne montre que les services utiles à ce stade, les vues apparaissent au quatrième bâtiment, la fiche de construction passe de huit lignes à cinq.
- Écran de 1280 par 720 vérifié.

## 11, nuit du 26 décembre

- Tout se joue aussi au clavier : flèches et Entrée posent un bâtiment ou une allée, espace active le bouton choisi.
- Quand une carte ralentit le temps, la vitesse revient après la réponse.
- Durée d'une partie de cinq ans, sans les pauses : 2 h 53 en vitesse 1, 58 minutes en vitesse 2, 22 minutes en vitesse 3.

## 12, nuit du 26 décembre, après un essai à regard neuf

- La nuit de garde se joue même sans chirurgie : la gériatrie prête des lits, ou des chambres de médecine sont doublées. À 1 h, les lits gardés à 21 h servent vraiment.
- Garder des lits prêts avant la grippe les laisse vides sur la carte, jusqu'à 10, puis les ouvre le soir de la garde.
- Chaque partie tire deux traits du territoire parmi six, et décale les dates de plusieurs événements (réglage du jeu).
- Les objectifs, à partir du quatrième, décrivent un problème mesuré. Une fiche montre la place qui manquait aux patients transférés.
- Un chantier se paie en deux fois : la moitié à la signature, le reste en cours de chantier. Trois soignants peuvent être prêtés au service qui en manque le plus.
- Trois cartes sans vrai choix sont retirées. L'ordre des réponses change d'une carte à l'autre.
- Le budget part d'une année pleine, et l'ARS compare trois lignes à 10 % près (réglage du jeu).
- La confiance des usagers varie de trois points par semaine au plus, hors décisions, et la fiche dit ce qui pèse.
- L'île reste visible à l'accueil, la barre commence avec deux boutons, une alerte attend deux jours avant de paraître, et tout s'arrête en pause.

## 13, nuit du 26 décembre

- La faillite s'annonce : une alerte donne le mois où la caisse sera vide, puis celui de l'administration provisoire, d'après les huit dernières semaines. Une fois par an au plus, le jeu ralentit et ouvre la caisse.
- La caisse liste ce qui pèse et se corrige : lits fermés d'un service plein, équipes payées pour des places vides.
- Une équipe en sureffectif rejoint les postes vides, un agent par jour. Auparavant, fermer des lits ne libérait personne.
- Avant de bâtir, la fiche annonce la caisse une fois tout versé, si elle passe sous zéro.
- Au-delà de neuf choix, la barre se range en trois familles.
- Deux parties perdues ont été rejouées depuis le gel des chantiers : l'une tient en rouvrant la chirurgie, l'autre en empruntant (`CAISSE=1` montre la caisse de chaque mois).

## 14, nuit du 26 décembre, relecture avec les cours

- La cible du projet d'établissement ne compte que si 15 % des patients au plus repartent sans soins ou transférés (réglage du jeu). Le bilan dit quand ce seuil l'a fait perdre.
- Les travaux et le robot se paient en caisse tout de suite, et pèsent sur le résultat par l'amortissement.
- Au-delà de 30 % des recettes, emprunter demande la confiance de l'ARS, à 40 au moins, et aucun plan de redressement. Le droit retient trois critères, dont deux dépassés (code de la santé publique, D. 6145-70).
- Une prévision ne rapporte plus rien le jour où elle est déposée. Un plan de redressement limite l'emprunt.
- Lors de l'afflux, les médecins et le SAMU orientent les blessés. Garder tout le monde ne plaît plus aux médecins.
- Un seul pool de volontaires à la fois. L'intérim médical pèse sur la confiance des soignants.
- Faits rectifiés : tarifs de 2026, seuil de 300 naissances et son exception, accord exprès sous plan de redressement, administration provisoire, réadaptation (SMR), gériatrie, étude de 1996, enlèvement d'un véhicule, quatre décisions de certification.
- Sources du carnet corrigées, et une fiche ajoutée : trois cents naissances.

## 15, nuit du 26 décembre, sévérité

- Un chantier ne peut plus être signé si ses versements, ajoutés à ceux en cours, mènent la caisse sous −400 000 €.
- Au premier gel des chantiers, l'ARS propose une aide de 4 M€, une seule fois, contre un plan de redressement (réglage du jeu). Le plan s'appuie sur l'article L. 6143-3 du code de la santé publique.
- Un sureffectif se résorbe : un agent par semaine rejoint un autre hôpital, trois pendant le plan. Fermer des lits finit donc par réduire la dépense.
- L'alerte d'administration provisoire paraît dix mois avant la date prévue, au rythme du moment.
- Une première année a été jouée à la souris, dans un navigateur neuf : cinq bâtiments, déficit de 1,4 %, 3,5 M€ en caisse, aucune erreur.

## 16, nuit du 26 décembre, second essai critique

- L'alerte de caisse tient compte des dates de versement des chantiers, demande quatorze jours de suite de prévision défavorable et ne se déclenche plus à tort en janvier. Sur les parties rejouées, chaque alerte restante précède une caisse inférieure à 250 000 €.
- « D'où vient le blocage » porte sur deux semaines : la cause ne change plus d'un jour à l'autre.
- Le cadre jaune n'est plus réécrit en continu, ses liens répondent à chaque clic. Il se réduit à son titre pendant la pose d'un bâtiment.
- La confiance des médecins varie de trois points par semaine au plus, hors décisions. Les fiches des soignants, des médecins et de l'ARS donnent les deux causes principales.
- L'objectif « Ouvrir l'aval » attend que des patients guéris soient bloqués. Avant, il demande de suivre la file jusqu'à sa cause.
- Attente en heures, trajet complet dans la fiche du patient, arbres d'hiver, photo de l'année plus nette.

## 17, 26 décembre, premier avis de joueur

Demandes de Léonard : bâtiments plus variés, patients moins rapides, écrans du budget et des flux, davantage de mécanismes d'équipes, de qualité et de crises, jeu téléchargeable sur Mac, entrée dans les bâtiments, carte dégagée et détails à la demande.

- Une semaine dure 84 secondes à la vitesse 1. Les patients marchent à allure humaine, y compris quand le temps accélère.
- Façades : sept dessins, tours, retraits, équipements de toit. Le bouton « Changer la façade » en propose d'autres. Ville au bout du pont, rives propres à chaque territoire.
- Un double clic fait entrer dans un bâtiment. Un lit dessiné correspond à une place réelle, un repère jaune à un patient qui attend la place suivante.
- Écran Flux (touche F) : le trajet de tous les patients sur une semaine, les passages bloqués, l'activité programmée, les lits gardés, les transferts, la réserve.
- Écran Budget (touche B) : compte de l'année par ligne, prévision de caisse, quatre enveloppes, coût complet et marge par service, emprunts.
- Écran Équipes (touche R) : postes, absences, fatigue, cycles de 7 h 30, de 12 heures ou de quatre jours, avec ou sans consultation.
- Écran Qualité (touche Q) : événements déclarés, analyses, règles, score annuel, exercices de crise.
- Six crises : incendie, tempête, coupure d'électricité, épidémie, pénurie de médicament, violence. Sept situations d'équipe ou de qualité. Une matinée dans un service révèle les événements non déclarés.
- Le résultat prévu est la somme des lignes prévues, chacune au rythme des huit dernières semaines.
- Version en un seul fichier, hors connexion. Une partie s'enregistre dans un fichier et s'ouvre dans une autre copie du jeu.
- Joueurs automatiques, cinq ans : celui qui suit les conseils du jeu garde quatre ou cinq points sur cinq sur les cinq graines essayées (3, 5, 7, 9, 14). Celui qui agrandit l'hôpital de jour sans patients pour le remplir peut faire faillite, après plus d'un an de caisse négative.

## 18, 26 décembre, recettes et dépenses

- L'écran Budget s'ouvre sur deux barres à la même échelle, recettes et dépenses, puis sur le résultat prévu. Dessous, les deux colonnes se font face, avec les titres du cadre de l'EPRD (arrêté publié au Journal officiel du 31 décembre 2024) : à ce jour, fin d'année, l'an dernier ou prévision transmise.
- La part des patients et des complémentaires, 7 % des séjours, et les moyennes nationales viennent de la DREES (Les établissements de santé, édition 2026, fiche 25, comptes 2024).
- Le titre 3 des recettes, « Autres produits », n'apparaît pas : aucun mécanisme du jeu n'en produit.
- La prévision transmise regroupe les titres 2 et 3 des dépenses. L'écran les partage comme l'an dernier.

## 19, 26 décembre, tempête et vitesse de marche

- Pendant la tempête, le pont se vide en une seconde environ et reste vide : ni piéton, ni ambulance, ni recrue. Aucun transfert ne part, le patient garde sa place et attend la réouverture.
- À la réouverture, les arrivées augmentent de 45 % pendant trois jours (réglage du jeu, déjà en place).
- La marche suit la vitesse choisie : 2,4 fois plus rapide en vitesse 2, 4,5 fois en vitesse 3. Elle reste sous l'accélération du temps, qui est de 3 et de 8 fois, pour que l'on distingue encore les patients.

## 20. Arrivées aux urgences et moyens de se corriger

- Les urgences reçoivent des patients à pied, en ambulance et, quand l'hôpital a un bloc, une réanimation et un héliport, des blessés graves par hélicoptère. L'accueil se règle dans l'écran Flux.
- Un service peut être mis en sommeil (20 % des charges fixes, équipe reversée aux postes vides), réduit ou reconverti. Une autorisation non exercée pendant six mois devient caduque (CSP, art. L. 6122-11). Les examens d'un plateau en sommeil sont confiés à la clinique, 270 € ou 300 € l'acte.
- Des places d'aval se louent sans bâtir : hospitalisation à domicile et lits de réadaptation en ville.
- L'écran Budget signale les services payés mais peu utilisés.
- Céder ou reconvertir demande une confirmation. Une cession s'annule pendant quatorze jours de jeu si l'emplacement est resté libre et contre remboursement du prix reçu.
- `essais/rattrapage.mjs` compare trois réactions à une partie mal engagée. Graine 5 : 1 728 patients soignés sans réagir, 6 782 avec mise en sommeil, 6 927 avec des places louées en plus.

## 21. Le pont

Signalé par Léonard, capture à l'appui : les ambulances passaient au travers du parapet et se mêlaient aux piétons.
Le pont est élargi : une chaussée à deux voies, un trottoir de chaque côté, un parapet plus haut. Les véhicules
circulent à droite, gardent leurs distances et font demi-tour devant l'île. Les piétons descendent aux abribus et
restent sur les trottoirs. Vérifié par captures aux trois vitesses, avec un afflux d'ambulances provoqué.

## 22. La politique de la maison

Demandé par Léonard : reprendre tout ce que le premier « Année 1 » explorait (relations entre agents, grèves, politique
interne, instances, alliés, adversaires), les cas de patients et les encarts animés. Ton : satire assumée, situations plausibles.

- `gens.js` : douze personnes, cinq syndicats pastiches, quatre courants, sept grandes réformes, les caractères des chefs de service.
  Poids des syndicats : élections hospitalières de décembre 2026 (DGOS, 21 décembre 2026), avec un écart local de 25 % au plus.
- `politique.js` : relations et mémoire de chacun, demi-journées d'agenda, votes des trois instances, tension, préavis, grève,
  assignations, accord valable à 50 % des suffrages, élections de l'année 4, deux appels nationaux dans le mandat.
- `histoires.js` : 34 épisodes d'agents, 25 patients, 12 surprises, 8 demandes des courants. `node essais/politique.mjs` essaie toutes les réponses.
- `vignettes.js` : les images animées, dessinées en SVG. Le réglage du système « réduire les animations » les fige.
- `tribune.js` : l'écran Politique (touche P), la négociation, le duo qui dirige chaque service.
- Au départ tout est neutre : personne ne rapporte ni ne coûte avant vos décisions. L'ancienne carte « Préavis de grève » reste lisible dans les parties enregistrées.

Vérifié : 210 réponses sans erreur, trois anciennes parties rouvertes, cinq ans de clics au hasard sans erreur de page,
joueur automatique attentif (graines 3, 7 et 9) toujours bénéficiaire en année 5.

## 23. Tri des urgences et emplacements de sauvegarde (26 décembre 2026)

- Tri sur cinq niveaux, d'après la grille FRENCH 1.1 de la SFMU. Le niveau décide de l'ordre de passage. Une équipe fatiguée se trompe plus souvent ; l'erreur peut être rattrapée en salle d'attente. Attendre trop longtemps allonge le séjour.
- Circuit assis : un box converti porte trois fauteuils, pour les niveaux 4 et 5 et une partie du niveau 3. Réglage dans l'écran Flux, visible dans la fiche et à l'intérieur des urgences.
- Répartition obtenue après cinq ans simulés : environ 11 % de niveaux 1 et 2, 36 % de niveau 3, 53 % de niveaux 4 et 5 (DREES 2023 : 11, 38 et 51 %).
- Cinq emplacements de sauvegarde nommés (`js/parties.js`, touche S), une partie automatique séparée, et la partie d'avant le dernier changement.

## 24. Quatre flux et le niveau -1 (26 décembre 2026)

- `reseau.js` calcule chaque semaine les trajets des patients, des soignants, du public et de la logistique sur le vrai plan. Un trajet évite les allées déjà pleines : une seconde allée en parallèle sert à quelque chose. Les passants de la carte suivent ces trajets.
- Un type apparaît quand l'hôpital grandit (4, 6 et 7 services), à trois semaines d'écart au moins. Ses effets ne commencent qu'à ce moment.
- Conséquences : allée pleine, tout le monde ralentit ; soignants, fatigue ; public, confiance des usagers ; logistique, durée des séjours et événements indésirables. Réglages : heures de visite, heures de livraison, armoires remplies.
- Carte : vue « Flux », les bâtiments s'abaissent et les rubans apparaissent (`trafic.js`). Écran Flux : un onglet et un plan par type (`plans.js`).
- Niveau -1 (`sous.js`, touche N) : galeries creusées case par case depuis la rampe, onze locaux, un monte-charge par service relié. Le quai de livraison fait descendre les chariots, les vestiaires font descendre les équipes, les brancards descendent si vous le décidez. Sans pompes, une tempête l'inonde.
- `node essais/sousSol.mjs partie.json` compare un an avec et sans. Sur deux parties : fatigue en baisse de 5 points avec le quai de livraison et les vestiaires, plus aucune ou presque aucune allée pleine, travaux de 3 M€ environ.
- Équilibre : joueur attentif, graines 3, 5, 7 et 9, bénéficiaire en année 5, 4 ou 5 points sur 5.

## 25. L'entrée de l'île redimensionnée (26 décembre 2026)

Retour de joueur : embouteillage dès le premier jour. Mesure sur une partie neuve : la salle d'attente du moteur était vide ou presque, l'embouteillage venait du dessin. Des voitures se bloquaient au demi-tour et s'empilaient (jusqu'à 49 paires de véhicules superposés à la vitesse 3), et des ambulances encore sur le pont déposaient leur patient sur la chaussée.

- Pont : deux voies pour les voitures, une voie bleue réservée aux ambulances de chaque côté, trottoirs d'arrivée à droite et de départ à gauche.
- Île : un parvis de trois cases devant le pont, gratuit et permanent, ajouté aussi aux anciennes parties quand la place est libre.
- Les gens sont un quart plus petits dehors et marchent à droite. La file s'aligne le long du mur du service.
- Une ambulance ne libère son patient qu'une fois arrivée. Trois au plus à l'aller. Aucune ne double.
- Deux voitures au premier jour, puis une de plus par service, jusqu'à sept. On n'entame un demi-tour que si la place est libre.
- `mesure()` dans `monde.js` compte les gens sur la chaussée et les véhicules superposés.
- Équilibre : joueur attentif, huit graines, toutes bénéficiaires en année 5.

## 26. Feu éteint, jardins à orienter (26 décembre 2026)

- Le feu brûlait cinq jours de jeu quelle que soit la décision, et le service restait marqué « incendie » pendant tous les travaux. Il s'éteint maintenant quelques heures après la décision, et l'étiquette devient « en travaux ». Les parties enregistrées sont corrigées à l'ouverture.
- `jardins.js` : cinq modèles (square, jardin de soins, potager, terrasse, coin fumeurs), quatre orientations. Touche T pour pivoter, Suppr pour enlever. Un clic sur un jardin planté l'ouvre, même avec l'outil Jardin en main : avant, ce clic en plantait un autre à côté.
- Effets légers et plafonnés sur la confiance des usagers et des soignants. Ce sont des réglages du jeu.
- Les palettes d'eau ne se posent plus sur un jardin.

## 27. Le panneau d'objectif (26 décembre 2026)

- Il montre ce qui reste à faire, service par service : à bâtir, en chantier, sans allée, accord de l'ARS attendu, manque de personnel.
- Un service compte dès sa première place ouverte avec une équipe, et pour de bon. Avant, il fallait 40 % des places dotées dans tous les services demandés au même moment.
- Une croix ferme le panneau jusqu'à l'étape suivante. Il se rouvre depuis Menu, « Objectif en cours ».

## 28. Flux séparés jusqu'aux urgences, voies réservées (26 décembre 2026)

- Pont : tous les piétons à gauche (ligne jaune pour arriver, bleue pour repartir), voitures au milieu, ambulances à droite. Piétons et ambulances ne se croisent plus entre le pont et les urgences.
- Urgences : entrée des piétons sur le côté, avec une porte d'arrivée et une porte de sortie ; ambulances sous l'auvent rouge, par leur propre voie.
- `E.vr` : une case d'allée peut être réservée (amb, pat, soi, pub, logi). Sans marque, elle sert à tous. L'exclusion est souple : un service n'est jamais coupé du pont par une marque.
- Outil « Voie réservée », à partir du troisième bâtiment. Les types apparaissent avec les flux correspondants.
- Anciennes parties : voie des ambulances ajoutée si le trajet libre fait moins de sept cases, sinon bouton payant dans la fiche des urgences.
- Équilibre : joueur attentif, huit graines, toutes bénéficiaires en année 5.

## 29. Objectifs avec l'ARS, conseils et années passées (26 décembre 2026)

- `contrat.js` : chaque année, trois objectifs chiffrés à choisir parmi cinq, avec trois paliers (100, 250, 450 000 €). Un objectif manqué coûte un tiers de sa somme. Montants et paliers sont des réglages du jeu.
- Les années passées sont affichées à côté de chaque choix et de chaque ligne de budget.
- Conseils tirés de l'état de la partie, visibles au moment du choix puis toute l'année dans l'écran Budget, avec accès direct au service concerné.
- Conseils vérifiés par simulation (une année, quatre tirages, avec et sans la mesure). Écartés car ils dégradaient les comptes : fermer la moitié du bloc ou de l'hôpital de jour, mettre en sommeil un service qui rapporte. Retenu en premier : agrandir le service presque toujours plein.
- La prévision part du rythme des dernières semaines. Avant, elle partait de l'année écoulée et se trompait de 10 à 60 % quand l'hôpital grandissait. Le joueur ajoute les ouvertures qu'il prévoit.
- Écran Budget : on ne propose plus de mettre en sommeil le bloc, l'imagerie ou le laboratoire.

## 30. Trouver des moyens (26 décembre 2026)

- `leviers.js`, écran Budget, bloc « Trouver des moyens », replié par défaut. Le rythme de la caisse ne change pas pour qui n'y touche pas.
- Six conventions avec l'ARS, deux au plus en même temps, chacune avec une contrepartie mesurée depuis la signature. 60 % versés à la signature, le solde si l'engagement est tenu. Sinon l'acompte est repris et la confiance de l'ARS baisse.
- Recettes de la maison : chambres particulières, stationnement, examens pour la clinique, collecte annuelle. Chacune rapporte peu et déplaît à quelqu'un.
- Droit vérifié : reprise des sommes du fonds d'intervention régional (CSP, R. 1435-33, circulaire SG/DGOS/2014/96), aide à l'investissement conditionnée à l'efficience et à la mutualisation des fonctions support (instruction du 11 mai 2026, résumée par la FHF). Montants, seuils et délais sont des réglages du jeu.

## 31. L'incendie, minute par minute (26 décembre 2026)

- `incendie.js` remplace la carte à deux choix. Le temps de l'hôpital s'arrête, une seconde vaut une minute (deux ou quatre selon la vitesse). Le directeur ordonne : deux files, sécurité et téléphone, une tâche à la fois dans chacune, plus la destination des patients et les renforts.
- Un quart des alarmes est faux. Le départ et la vitesse du feu varient. Les pompiers mettent plus longtemps si les ambulances n'ont pas leur voie, ou si le pont est fermé.
- Des patients peuvent mourir. Les victimes sont de vrais patients de la partie : leur lit se libère, `M.deces` et `E.morts` les enregistrent.
- `essais/incendie.mjs` : 300 feux par conduite. Bonne conduite, 0,1 à 0,2 mort en moyenne. Patients laissés en chambre sans fermer les portes, 7 à 10. Aucune consigne, 4 à 6.
- Trois issues, d'après le cours de garde : feu circonscrit, perte de capacité, aggravation. Deux jours plus tard, les familles demandent à être reçues s'il y a eu un mort.
- Sources : circulaire DHS n° 4 du 27 janvier 1994 (transfert horizontal, portes, ligne directe, exercices), code de la santé publique L. 1142-4 (information dans les quinze jours). Vitesses et probabilités : réglages du jeu.

## 32. Le circuit du décès (26 décembre 2026)

- `deces.js` : des patients meurent, même bien soignés. L'écran compare les décès observés à ceux que la gravité laissait prévoir. Il se trouve dans l'écran Qualité et sur la fiche de la chambre mortuaire.
- Trois réglages : l'accompagnement des derniers jours, l'annonce aux proches, la relecture mensuelle des dossiers. La relecture montre les causes retrouvées (attente, hébergement, équipe épuisée, examen impossible).
- Le corps reste au lit environ vingt heures sans chambre mortuaire, environ cinq heures si elle existe au niveau -1 et si le service est relié.
- Au-delà de 200 décès par an en moyenne sur trois ans, l'ARS demande une chambre mortuaire. Une aide sans travaux est reprise l'année suivante.
- Sources : circulaire DH/AF 1 n° 99-18 du 14 janvier 1999, DREES ER 1375. Risques par maladie, coûts et durées au lit : réglages du jeu.

## 33. À propos (26 décembre 2026)

- Signalé par Léonard : des histoires de bloc arrivaient sans bloc. `propos.js` lit les mots d'un texte (choix et réponses compris) et l'écarte tant que le service n'est pas ouvert. Il s'applique aux patients, agents, surprises, suites d'histoires et coups des alliés ou adversaires.
- La docteure Vauquelin attend son bloc : fonction, attentes et répliques changent tant qu'il n'existe pas. Son service rendu est masqué.
- Réécrits selon l'état de la partie : homonymes, coupure de courant, plan blanc, chirurgie de jour dans les règles et les conseils.
- `essais/propos.mjs` joue vingt parties de cinq ans sur cinq plans sans tous les services et relit chaque texte. À relancer après tout nouveau texte : il doit finir à zéro.

## 34. Descriptions en clair

- Signalé par Léonard à propos du jardin de soins. Jardins, services et locaux du niveau -1 disent d'abord ce qu'est le lieu, puis « Dans le jeu » pour l'effet chiffré, qui n'est pas une donnée réelle.

## 35. Vendre un terrain (26 décembre 2026)

- Léonard : la vente existe, mais elle n'est pas une contrepartie de l'ARS. `terrains.js` en fait une décision de l'hôpital, dans « Recettes de la maison ».
- Une parcelle de quatre cases sur quatre, choisie sur la carte, trois au plus. Trois acheteurs : promoteur, ville, clinique. Signature en dix semaines, renonciation possible jusque-là. L'acheteur bâtit ensuite sur la carte. Rien ne peut plus être construit ni creusé sur la parcelle.
- L'avis du conseil de surveillance suit la relation avec le maire. Il ne bloque pas la vente, un avis défavorable coûte de la confiance.
- La recette figure au titre 3 et ne compte pas dans l'objectif de résultat négocié avec l'ARS.
- Droit vérifié dans le guide ANAP sur la valorisation du patrimoine (site de l'ARS Pays de la Loire) et sur Hopitalex : L. 6143-1, L. 6143-4, L. 6143-7 du code de la santé publique, L. 2141-1 du CG3P. Prix, délais et effets : réglages du jeu.

## 36. L'accès à l'île, agrandi par le joueur

Demande de Léonard : pouvoir agrandir l'accès plus tard (second pont, parc de stationnement). Bouton « Accès à l'île », dans « Faire tourner », à partir de six services ouverts.

- `js/acces.js` : les règles. `js/quais.js` : le dessin.
- Second pont, réservé aux ambulances : 1 200 000 € plus la voie, 16 semaines, 30 000 € par an. Le joueur choisit la case d'arrivée, au sud (à droite du premier pont, car le parc est à gauche) ou à l'est. Le jeu trace la voie jusqu'aux urgences ; seules les cases neuves sont réservées, une allée existante reste commune.
- À l'ouverture, l'ancienne voie des ambulances redevient commune. Événements indésirables −4 % (−2 % si les livraisons passent aussi par là), tempête deux fois plus courte, pompiers plus rapides quand toute la voie est réservée.
- Usage « Avec les livraisons » : mesuré sur une partie de troisième année, l'allée principale porte de 5 à 45 % de charge en moins selon la case.
- Agrandir l'île à l'est prolonge la voie sur le terrain gagné.
- Parc de stationnement sur l'eau, trois niveaux de 60 places : 380 000 € et 8 semaines chacun. L'effet (usagers +3, soignants +2, candidats +5 %) suit la part des besoins couverts. Les voitures y entrent et en sortent sans traverser quand quelqu'un passe sur le trottoir. Un tiers des patients à pied en vient.
- Tarif : quatrième choix, « Proches exemptés », d'après le texte voté par le Sénat le 17 décembre 2026, pas encore adopté définitivement. À revoir si la loi est promulguée.
- `mesure()` tient compte du sens des véhicules : deux ambulances qui se croisent dans une allée est-ouest comptaient à tort comme un contact.

Sources : SFMU, Architecture des structures de médecine d'urgence, 2024 ; Sénat, texte adopté n° 56 du 17 décembre 2026. Prix, délais, capacités et effets sont des réglages du jeu.

## 37. L'héliport, visible et à portée (26 décembre 2026)

- Signalé par Léonard en année 5 : impossible de faire un héliport. Le bouton était caché en bas de la fiche des urgences et n'apparaissait qu'après cinq objectifs. Il exigeait un bloc et des soins critiques, dont l'accord ne se demande que deux fois par an.
- Bouton « Héliport » dans « Examiner et soigner », dès six services. La fiche dit ce qui manque et mène à l'action.
- Nouvelle règle : huit services ouverts suffisent. L'hélicoptère emmène vers le CHU les malades graves transférés (un vol tous les deux jours et demi au plus, +0,2 point de confiance des usagers et des médecins par vol). Avec un bloc et des soins critiques en service, il amène aussi des blessés graves, comme avant.
- Le jeu prévient une fois, dans les parties en cours aussi, quand l'héliport devient possible.
- Source sur les transferts : IGA, IGAS, CGEFi et CGA, Les hélicoptères de service public, mai 2016, page 24. Seuil, prix et effets : réglages du jeu.

## 38. Le bilan de départ (26 décembre 2026)

- Léonard, après sa première partie entière : verdict « fragile » injuste, malgré des comptes excédentaires et de nets progrès. L'ancien verdict comptait quatre réponses oui ou non, toutes lues dans l'année sans joueur.
- `js/depart.js` note cinq ou six critères : patients (30), équipes (20), comptes (20), chemin parcouru depuis la première année (20), un an sans vous (15), projet d'établissement (10). Chaque critère dit ce qui a manqué. Barème : réglage du jeu.
- Contrôle sur deux graines : ne rien bâtir donne 43 à 45, une stratégie ordinaire 69 à 76, la meilleure 97 à 99.
- Une partie déjà finie peut revoir son bilan depuis l'accueil.

## 39. L'espacement, et des fiches pour tout le monde

- `js/foule.js` : chacun tient sa place. Seul le dessin s'écarte, le trajet et les volumes ne changent pas. Personnes superposées à vitesse normale : de 18,5 à 2,1 en moyenne sur 65 personnes visibles (partie d'essai de deuxième année), de 7,6 à 3,2 en vitesse rapide.
- `js/passant.js` : toute personne ou tout véhicule de la carte s'ouvre d'un clic, dedans, dehors et au niveau -1. Les visiteurs viennent pour un patient réellement hospitalisé.
- Les douze personnes de l'écran Politique se promènent sur la carte, avec un repère violet. On peut les écouter sur place.

## 40. Une politique qui se défend (26 décembre 2026)

- Léonard : « la politique n'est pas encore assez challengeante », et utile pour « des projets d'extension ou de partenariats visibles sur la carte ».
- `js/rapport.js` : votes contre la direction (comité social, médecins, conseil municipal), à partir du jour 460. Une campagne adverse tous les six à huit jours. Une rencontre par personne avant un vote, deux pour un dossier.
- Promesses chiffrées et datées, deux à la fois. Une promesse déjà remplie n'est pas proposée. Une promesse manquée se retient.
- Partenariats votés aussi par le partenaire, puis placés sur la carte : maison de santé, résidence, antenne du CHU, centre de chirurgie d'un jour avec la clinique, terrain gagné sur la mer.
- Contrôle : 24 votes rejetés et 9 adoptés sur huit parties simulées avec un joueur qui se défend.

## 41. La grande maison

- `js/grande.js`, à partir de huit services et de la troisième année : lourdeur administrative, services qui ne se parlent pas, contre-attaque de la clinique. Huit remèdes, avec un coût. Bâtiments qui vieillissent, rénovation. Arbitrages entre deux services.
- Contrôle sur six graines : la meilleure stratégie garde 85 à 99. Une stratégie ordinaire qui ignore ses urgences peut descendre à 37. La même, qui les agrandit plus tôt, obtient 58 à 70.
- Sources : Giancotti, Guglielmo et Mauro, PLoS ONE, 2017 ; DREES, Les établissements de santé, édition 2026, fiche 25. Seuils : réglages du jeu.

## 42. Les services sans lits progressent aussi

- `js/appuis.js` : information médicale (codage, relecture, tableaux de bord, prévision), pharmacie et logistique (conciliation des traitements, automate, stocks), maison des équipes, école. La règle de codage et le niveau de stock se règlent.
- Sources : HAS et Vidal (conciliation médicamenteuse), AP-HP, note sur la grève du codage, 2020.

## 43. Le rang de l'hôpital, jusqu'au CHU

- Léonard : on ne voit pas « à quel point notre hôpital devient important », et « pourquoi ne pourrait-on pas devenir CHU ».
- `js/rang.js` : cinq rangs, affichés en haut à droite avec les conditions du suivant. Un mât sur l'île porte un drapeau par rang. Le CHU demande une école, une antenne du CHU voisin, la confiance des médecins et une convention votée avec l'université ; la faculté se bâtit sur la carte.
- Sources : DREES, Les établissements de santé, édition 2025, annexe 2 (définition du CHR et du CHU) ; CNG, fiche de poste du CHU d'Orléans, 2025 (convention d'octobre 2023). « Hôpital de recours », seuils et effets : réglages du jeu.

## 44. Les coopérations

- `js/coop.js` : douze accords ouverts par le rang, sans vote, un an d'engagement, deux à sept à la fois. Le partenaire peut demander à renégocier. Un fanion par accord sur le rivage.
- Seuil d'emprunt affiché corrigé : 40 de confiance de l'ARS, comme dans le calcul.

## 45. Graphismes : matières, objets et échelle

- Léonard : « augmente les détails au possible sans sacrifier la lisibilité, quitte à re-dimensionner massivement ».
- `js/detail.js` : dalles, briques, panneaux, herbe, feuillages, toits, route et mer, calculés dans l'image. Chaque motif s'estompe quand il devient plus fin qu'un point de l'écran : aplats de loin, matière de près.
- Personnes ramenées de 0,95 à 0,78, pour tenir dans la hauteur d'un étage. Jambes, mains, visages. Vue de départ rapprochée de 30 %.
- Façades : châssis, rideaux, stores, malades et plantes aux fenêtres, descentes d'eau, aérations. Toits : garde-corps, trappes, conduits, antennes. Portes : jardinières, vélos, bancs. Ces objets n'apparaissent qu'en approchant (zoom 1,2).
- Enseignes au nom du service sur deux faces. Véhicules, maisons, rues de la ville et clinique redessinés.
- `js/trois.js` : même version de three.js (180), avec CanvasTexture en plus.

## 46. Surfaces superposées

- Léonard : « collision de texture ». Les deux auvents de couleur et le grand auvent rouge des urgences avaient leur dessus à la même hauteur. La couleur se pose maintenant sur le bord du grand auvent.
- Contrôle automatique des faces confondues sur tous les services, sept façades et trois niveaux : terrasses, panneaux de façade, stores, cages d'escalier, grues, bus et camions corrigés.
- `js/foule.js` : deux personnes au même endroit se séparent aussi dans l'image en cours, recrues comprises.

## 47. La prise en main

- `js/tutoriel.js` : dix gestes, reconnus quand ils sont faits, chacun peut être passé. Une fiche en quatre dessins explique le parcours aux urgences. Relance depuis Menu. Aucune règle du jeu ne change.

## 48. Le jeu à deux, sur le même Wi-Fi

- **Connexion** (`js/lien.js`) : liaison directe entre deux navigateurs, par échange de deux codes. Aucun serveur ne reçoit la partie. Essayée le 26/12/2026 entre deux Mac, avec Chrome, sur le même Wi-Fi.
- **Règles** (`js/duo.js`) : même territoire et même caisse au départ, habitants et candidats partagés, appels à projets de l'ARS disputés, crise commune chaque année, alliances et trahisons, douze coups dont neuf secrets, surveillance, enquêtes et sanctions. Les coups bas sont une invention du jeu. Aucun ne vise les patients.
- **Classement** : un score sur 100 chaque année (30 patients soignés, 30 qualité, 20 équipes, 20 comptes). L'hôpital en retard reçoit 300 000 € et paie ses coups 30 % de moins.
- **Temps commun** : la vitesse est celle du plus lent, une pause arrête les deux, et aucun ne prend plus d'une demi-journée d'avance. Une coupure arrête le temps sans rien perdre.
- **Écran** (`js/duel.js`) : connexion, noms des hôpitaux, tableau du rival (touche D), sigles expliqués au survol.
- **Durée** : pas de fin après cinq ans. La partie à deux a sa propre sauvegarde ; la partie à un joueur reste à part.
- **Versions** : chaque fichier porte une empreinte. Deux fichiers différents refusent de jouer ensemble et le disent.
- Moteur commun aux deux modes. Essais : `node essais/duel.mjs attentif attentif 6`.

## 49. La durée de séjour

- `js/duree.js` : durée mesurée par service, dont l'attente d'une place. Onze moyens de la raccourcir, surtout en réadaptation, chacun avec un prix. Une consigne de sortie gratuite, qui fait revenir des patients (2 000 € par retour, réglage du jeu). Tarif de réadaptation réduit sous une borne basse.
- Réglage neutre : bilan identique au jeu précédent (`essais/equilibre.mjs`).

## 50. Le jeu à deux : situations, ville, retournements, gages

- `js/rivaux.js` : treize situations communes et des élections, où chacun répond sans voir l'autre ; défis de trente jours avec mise ; aide liée à l'écart ; points d'avance pour le perdant de l'année ; cinq gages (voir la section 55).
- Retournements annoncés par des indices : espion retourné, coup qui frappe son auteur, chirurgienne changeante, maire qui change de camp, ancien complice, pari de fin d'année.
- `js/mairie.js` : cinq quartiers à convaincre, deux conseils municipaux par an, cinq drapeaux sur le pont.
- Carte : l'hôpital d'en face grandit avec ses lits ; canard géant, statue, urgences roses et banderole visibles chez les deux.
- Tout est inventé. Aucun coup ne vise un patient.

## 51. Syndicats et grève nationale, à deux

- Trois coups secrets passent par un syndicat pastiche (tract, fausse prime, règlement intérieur). Une fois sur cinq, le syndicat s'intéresse aussi à l'auteur.
- `js/nationale.js` : une grève nationale par an, annoncée dix jours avant, le même jour chez les deux. La participation additionne six causes tirées des chiffres de chacun, affichées à l'écran. L'hôpital le moins en grève prend 2 points.
- Écart au classement : poids du volume de patients réduit, avance du perdant portée à 60 % de l'écart, 24 points au plus.
- Corrigé : les courbes de plus de cent semaines s'arrêtaient en route, car la mise en forme des milliers touchait aussi leur tracé.

## 52. Le titre : Plan blanc

- Titre choisi par Léonard et son frère, sur l'accueil, dans l'onglet et dans le nom des parties enregistrées en fichier. Les sauvegardes du navigateur gardent leur emplacement : les anciennes parties s'ouvrent.
- Dans les textes, « le plan blanc de l'hôpital » désigne le dispositif de crise ; « Plan blanc », avec une majuscule, le jeu.

## 53. À deux, aucune pause automatique

Demande de Léonard, 26/12/2026. Cartes, histoires, bilan, budget, classement, gage, certification, incendie et onglet caché n'arrêtent plus le temps, ni pour l'un ni pour l'autre.

- Les écrans de fin d'année s'ouvrent en panneau à gauche ; la carte reste visible.
- Une carte attend au moins 36 secondes réelles, affiche ce délai et la réponse prise par défaut.
- Le budget est reconduit au bout de 120 secondes, ou d'un bouton.
- Incendie : sans ordre pendant 20 secondes, le chef de la sécurité prend la main ; le compte rendu se ferme seul.
- Pas de nuit de garde à deux. Coups, crises et votes ont des délais plus longs (un mois pour la grève nationale).
- Restent : la pause voulue par un joueur, l'arrêt en cas de déconnexion, l'écran des règles au départ, et l'attente si l'un prend plus de trois jours de retard.

## 54. Objectifs : gériatrie avant réadaptation

Les 1 000 k€ de chaque étape sont versés une fois, quel que soit l'ordre de construction. Les parties en cours sont converties (`E.ordG`).

## 55. Gages sans moquerie, spectacle au large

- Le compliment mensuel est supprimé (« je veux pas que ce soit humiliant »). Statue et banderole ne visent plus personne ; le nom farfelu est proposé d'avance.
- `js/fetes.js` : cinq apparitions rares sur la carte, sans effet sur la partie. Rien pendant une tempête, un incendie, ou si le système demande moins d'animations.
- Le tableau du budget était décalé (une règle de style du tutoriel le touchait) : corrigé dans les deux modes.

## 56. Voir l'hôpital de l'autre, et des vitesses claires

- `js/vitrine.js` : chacun envoie son plan (bâtiments, chantiers, allées, jardins, incendie) dès qu'il change, et ses patients quand on le regarde. L'argent, les coups et la vigilance ne partent pas.
- L'îlot d'en face est le vrai hôpital de l'autre, avec les mêmes modèles. Un clic dessus ouvre son île en grand, en lecture seule, extérieur seulement (second rendu, un seul dessiné à la fois).
- Vitesses : le prénom de l'autre est posé sur la vitesse qu'il a choisie ; une phrase dit laquelle s'applique, et un bouton propose la sienne.
- Les parties à deux de la version précédente se reprennent. La sauvegarde est recopiée sous `hopital-a-deux-secours` à la première ouverture.

## 57. À deux, une seule carte

Demande de Léonard, 26/12/2026 : un vrai temps réel, « partout si on réussit à prendre des terrains avant l'autre, mais nos deux hôpitaux restent éloignés ». Un terrain pris reste récupérable, cher et rarement.

- Grille de 50 cases. L'hôpital de celui qui accueille est à l'ouest, l'autre 26 cases plus à l'est, chacun avec son pont vers la même ville. Mêmes coordonnées sur les deux ordinateurs. À un joueur, rien ne change.
- `js/lots.js` : neuf terrains au milieu, 600 k€ le premier, 250 k€ de plus à chaque suivant, de proche en proche. Deux signatures au même instant : la date de jeu la plus basse l'emporte, celui qui accueille en cas d'égalité. Les deux ordinateurs calculent le même résultat, et le perdant est remboursé.
- Reprise : une demande par an, sur un terrain sans bâtiment et sans couper l'autre de ses terres, à quatre fois le prix (trois avec trois quartiers). L'autre cède et reçoit la moitié, ou paie un quart pour garder. Un refus coûte un dixième.
- La place du marché, au centre : 4 % de patients en plus pour qui la tient, 4 % en moins pour l'autre.
- `js/appels.js` : un appel du SAMU tous les quatorze jours, au même endroit pour les deux. Le premier qui répond reçoit les blessés. Sans réponse, le SAMU choisit.
- `js/monde.js` : l'hôpital de l'autre est dessiné par le même code, à taille réelle, dans la même scène, avec ses patients et ses ambulances. Le bâtiment qu'il est en train de placer se voit aussi.
- Plan, patients et geste partent toutes les 180 millisecondes. Construction visible en face en 0,3 à 0,7 seconde (mesuré entre deux navigateurs sur un même serveur, avant : jusqu'à 1,1 seconde).
- Les parties sur deux îles se reprennent. Le terrain gagné vers le milieu devient un ou plusieurs lots ; un second pont côté est de l'hôpital ouest est remboursé.
- `js/cles.js` : cette version range ses parties à part et ne modifie jamais celles des fichiers précédents, qui restent jouables.

## 58. À deux sans codes, et une caisse qui s'explique

Demandes de Léonard, 26/12/2026 : « une technique plus simple [...] le truc d'envoi de code », puis « des grosses baisses de caisse [...] vraiment incompréhensible ».

- `outils/lanceur.pl` : un programme Perl, fourni avec macOS, qui contient le jeu (construit par `outils/paquet.mjs`, second argument). Il sert la page à la même adresse à chaque fois (port 8321) et ne donne aucun autre fichier. Il refuse les adresses hors réseau local et les noms d'hôte inconnus. Il s'arrête avec sa fenêtre, ou après une heure sans joueur.
- `js/wifi.js` : l'invité demande, l'hôte propose, l'invité répond, sans intervention. Une coupure ou une page rechargée relance la liaison. Les codes restent disponibles.
- Le navigateur range les parties par adresse : « Récupérer notre partie » copie celle jouée en ouvrant le fichier, sans rien effacer dans l'ancien.
- Caisse : aucun prélèvement caché. Contrôle jour par jour sur dix parties simulées, à un et à deux joueurs, achats et reprises de terrains compris : tout écart entre le résultat et la caisse a une cause.
- `moteur.js` : relevé des mouvements (`E.jn`), passage du résultat à la caisse (`passage`), versements à venir (`dus`). Les chantiers d'avant le relevé sont retrouvés à partir des dates des bâtiments.
- Le second versement est annoncé avant la signature, avec la caisse prévue ce jour-là, et signalé quand il tombe.
- `rythme` : le rythme de la caisse se calcule sur les huit dernières semaines, même à cheval sur deux années. Il mélangeait l'an dernier et l'année en cours, et sous-estimait un hôpital qui grandit.
- Menu à deux : « Enregistrer un fichier ».

## 59. Signer sous zéro, en le sachant

Le jeu laisse toujours signer un chantier jusqu'à −400 000 € de caisse, avec une confirmation quand la caisse prévue passe sous zéro à la signature ou au second versement (choix du coordinateur, à confirmer par Léonard).

## 60. Des lits sans patients (partie à deux du 26/12/2026)

Partie de Léonard, année 2, semaine 16 : 206 lits ouverts, 95 occupés, 36 patients attendus par jour, environ 336 000 € de personnel par semaine. Les patients arrivaient bien. La panne était un piège du jeu : trop de lits, et aucune issue rapide.

- Agents en trop : un sur quatorze part chaque jour quand ils sont plus de six. Avant, un seul par semaine, même après la fermeture de soixante lits.
- Carte « Trop de lits pour vos patients » : moins de 58 % de lits occupés, au moins douze lits de trop. Un choix ferme les lits inutiles, avec un quart de marge.
- Agrandir un service dont moins de trois quarts des lits servent demande une confirmation.
- Conseils du budget : « fermer des lits », au lieu de « rouvrir les lits fermés » pour un service vide.
- À deux : la clinique du littoral ferme au début de l'année 2 (20 % de patients en plus pour chacun, atteints en deux mois), puis 8 % par an pendant cinq ans. Réglages du jeu, sans source.
- Les parties commencées avant cette version reçoivent 400 000 € chacune, une fois, la même somme pour les deux.

Vérifié sur sa sauvegarde, trois tirages, trente-six semaines : lits fermés, la caisse ne repasse pas sous zéro en fin de mois et dépasse 3 M€ ; lits gardés, elle reste proche de zéro pendant trois mois.

## 61. Combien d'habitants, combien de lits

- js/bassin.js calcule les lits occupés en moyenne dans chaque service, d'après la demande, les parcours et les durées de séjour du moteur. Écart avec la partie simulée sur un an, moyenne des quatre saisons : quelques lits ; l'été et l'hiver dépassent la moyenne d'environ un quart.
- Écran Flux : habitants qui comptent sur l'hôpital, lits remplis en moyenne, lits prêts. Même chiffre dans la fiche de chaque service et avant de bâtir.
- Conversion en habitants : 20,9 millions de passages aux urgences en France en 2023 (DREES, Études et résultats, décembre 2024) rapportés à environ 68 millions d'habitants.
- Partie de Léonard, population relevée à 20 % : environ 30 lits de médecine, 30 de gériatrie, 27 de réadaptation. Avec un bloc et une chirurgie : 25 lits de chirurgie de plus, et deux fois plus de réadaptation.

## 62. L'écran Budget arrêtait le jeu, et des arrivées plus régulières

- Plantage : après une vente de terrain, le Budget comptait une ligne que la prévision de fin d'année n'avait pas. L'erreur coupait aussi la boucle d'image, donc tout le jeu. La ligne existe maintenant toujours, et reste cachée à zéro.
- Une erreur n'arrête plus le jeu : l'image suivante est demandée d'abord, l'écran fautif se ferme, un panneau montre l'erreur et propose de reprendre, de la copier ou de continuer.
- Arrivées : demande lissée sur deux à trois semaines, saisons et été limités entre −15 % et +20 %, crises atténuées de 30 %, hasard du jour resserré, maladies dans leurs proportions. Part de chaque joueur entre 0,75 et 1,25, deux fois plus lente.
- Mesure sur la partie de Léonard, un an, deux tirages : de 38 à 67 patients par jour avant, de 47 à 57 après (neuf jours sur dix), même moyenne (51). Lits occupés : de 81 à 125 avant, de 92 à 117 après.
- Joueur automatique, cinq ans, quatre graines : caisse finale 5,3 M€ en moyenne, contre 3,8 M€ avant. Le jeu est un peu plus facile.
- Appel du SAMU : six jours au lieu de quatre, étiquette jaune, son.

## 63. La ville grandit, avec ses transports

Demande de Léonard, 26/12/2026 : « mais la ville elle grandit avec nous ? avec ses transports et tout ? »

- js/ville.js (règles) et js/cite.js (dessin). La ville se recalcule entièrement à partir du territoire, du grain de la partie et des décisions (`E.vi.X`). Deux ordinateurs qui ont les mêmes décisions voient la même ville. Le résumé envoyé à l'autre contient ces décisions, et chacun complète sa liste.
- Une partie déjà commencée devient une « ville moyenne » et retrouve aussitôt les îlots bâtis depuis son premier jour.
- Territoire de départ : campagne, ville moyenne (l'équilibre d'avant), métropole. À deux, celui qui ouvre la partie choisit.
- Îlots : huit ou neuf par an, en chantier trois semaines, puis maisons, immeubles, tours. Chaque quartier attire un public : port (entorses, fractures), vieille ville (chutes), halles (12 000 € par an et par îlot), campus (candidats), hauts (soins programmés).
- Chaque mois de février, la mairie demande où construire. À deux, en cas de désaccord, le quartier où l'hôpital est le mieux soutenu l'emporte. Un hôpital qui change de rang attire un îlot de plus.
- Transports : route, bus, tramway, métro, avec un seuil d'habitants. Effets : candidats (−4 % à +10 %), patients (−2 % à +6 % seul ; à deux, part des habitants), voitures à garer (+10 % à −30 %).
- Seul, l'hôpital demande la ligne et paie sa part. À deux, un vote du conseil municipal sur deux attribue la ligne ; cofinancer (250 000 €, rendus en cas d'échec) compte comme un quartier ; l'hôpital le moins bien desservi part avec un quartier d'avance.
- Écran « Ville » (touche V, ou clic sur la ville).
- Source affichée dans le jeu : versement mobilité, employeurs publics et privés d'au moins 11 salariés (ministère de l'Économie, page du 22 juin 2026). Populations, seuils, prix et effets sont des réglages.

Mesures : joueur automatique « attentif », cinq ans, quatre graines, caisse finale moyenne 4,5 M€ avant, 4,0 en ville moyenne, 5,9 en campagne, 3,2 en métropole. Cet écart est du même ordre que celui d'une graine à l'autre. Six duels de cinq ans : même ville des deux côtés à chaque fois. Dessin : 17 appels et 28 000 triangles de plus sur la partie de Léonard, 94 ms par image contre 87 en rendu logiciel. Non mesuré sur un vrai Mac.

## 64. Version 5 à deux : moins d'attente, plus d'action (26/12/2026)

Demandes de Léonard après l'avis de Jules (répétitif à partir de l'année 3) : temps morts, situations bizarres animées, relation entre joueurs moins faite de cases à cocher, voie des ambulances libérée, mini-jeux.

- Mesure (`MESURE=1 node essais/duel.mjs`) : cartes jamais vues par an, 36 en année 1, 17 en année 3, 0 ou 1 en année 6. Plus longue attente : 23 à 39 jours, soit 6 à 7 minutes en vitesse 1.
- Temps calme (`elan`, js/ecran.js) : quand rien n'attend aucun des deux joueurs, les jours défilent trois puis six fois plus vite. Les patients gardent leur allure. Réglable dans le menu.
- Curiosités (js/curieux.js, js/bizarre.js) : vingt imprévus dessinés sur la carte, sans répétition avant d'avoir tout vu, sac tiré au sort et commun aux deux ordinateurs. Ne pas les dévoiler à Léonard.
- En direct (js/direct.js, js/vif.js) : l'agent d'un coup secret traverse la carte et s'attrape d'un clic, vente à la criée, envois et avion.
- Premier pont (js/acces.js, `E.acc.p1`) : la voie bleue, libérée par le second pont, passe aux voitures, au bus ou au tramway, ou aux piétons et vélos. Elle revient aux ambulances si le second pont ne mène plus aux urgences.
- Mini-jeux (js/minijeux.js, js/arcade.js) : course d'ambulances et exercice à la caserne. Le parcours est le même pour les deux, chacun est chronométré sur son ordinateur, l'hôte arbitre. Le temps du jeu s'arrête pour les deux. Refus possible : enjeu partagé, ou mises gardées.
- Leçon : ne jamais refaire un bouton sous la souris (innerHTML à chaque image), le clic se perd.

## 65. Une belle carte, la station de métro, les terrains cédés (version 6)

- **Ville redessinée** (`js/cite.js`) : côte et relief naturels, hauts-fonds, port avec digue et phare, jetée et grande roue, plage, quartiers sur trois niveaux, saisons, circulation, hameaux et collines. Le second pont rejoint maintenant la première rue de la ville.
- **Station de métro** (`js/station.js`, demande de Léonard) : dès que la ligne de métro est en travaux, le joueur place une station de trois cases sur trois, au bord d'une allée. Sans station, la ligne garde ses effets d'avant : aucune pénalité. Une fois ouverte : 4 % de candidats en plus, 15 % de voitures en moins à garer, confiance des usagers +4 à moins de huit cases des urgences, +2 plus loin. Kiosque de fer forgé, puis verrière quand la métropole a grandi. Les voyageurs sont cliquables.
- **Terrains cédés** (`js/terrains.js`, demande de Léonard) : trois tailles, trois contrats (vente libre, vente avec cahier des charges, bail de longue durée avec loyer annuel). L'architecture n'est jamais choisie par le joueur : elle dépend de l'acheteur, du contrat, de la place et de la taille de la ville au jour de la signature. La fiche annonce ce qui sera bâti. Un terrain vendu avec une version précédente garde ses effets (quatre cases, vente libre).
- Droit : un bail emphytéotique dure de 18 à 99 ans et les constructions reviennent au propriétaire sans indemnité, sauf clause contraire (code rural et de la pêche maritime, L. 451-1 et suivants ; fiche de la direction des affaires juridiques de l'AP-HP). Prix, loyers et effets sont des réglages du jeu.
- Deux terrains voisins du même hôpital n'ont plus de clôture entre eux.
- Essais : reprise d'une partie de la version 5 entre deux navigateurs, soixante-dix secondes en charge sans erreur, `propos` à zéro, équilibre et duel relancés. Fluidité non mesurée sur un vrai Mac.
- **Transports et taille de la ville** (règle validée par Léonard) : bourg, route puis bus ; ville moyenne, bus puis tramway ; métropole seulement, métro et station. Le seuil du métro est la population de départ d'une métropole (150 000 habitants seul, 270 000 à deux). Une ville moyenne peut y parvenir après une dizaine d'années : les changements de rang et les tramways attirent des habitants. Une partie qui a déjà un métro le garde.
- Le port d'un bourg est un port de pêche ; les portiques à conteneurs apparaissent à partir de la ville moyenne. Pas de grande roue à la campagne.

## 66. Les scènes filmées (version 7)

- `js/films.js` : trente-huit scènes inventées et plausibles (accord de Léonard), dont douze entre pompiers, SAMU et urgences. Ajouter une scène : un objet dans FILMS, rien d'autre.
- `js/cinema.js` : trois plans qui se suivent et un quatrième après la réponse. Visages, heure et météo tirés au sort par partie. Aucune scène ne revient dans une même partie. Une réplique qui commence par « ^ » sort de l'objet (le perroquet).
- Les histoires continuent après l'année 5 quand on joue à deux ; une carte sur deux environ est maintenant une scène.
- Mesure (`MESURE=1 node essais/duel.mjs`) : cartes jamais vues, 38, 30, 22, 20 puis 20 par an en années 1 à 5 (avant : 36, puis 17 en année 3).
- Dénutrition : 30 % des personnes hospitalisées, ministère de la Santé, page de la semaine nationale de la dénutrition.

## 67. Négocier, promettre, ruser (version 7)

- `js/table.js` : la table de négociation. Chacun compose ce qu'il donne et ce qu'il demande (argent, prêt, soignants, équipe prêtée, quartier, terrain nu, oubli d'une preuve, fermeture d'une maternité, promesses, service dû), et l'autre signe, corrige la feuille ou refuse. « Dernière offre » ferme la table quarante jours en cas de refus.
- Une promesse rompue coûte 200 000 €, des confiances et quatre points ; une promesse tenue rapporte un point. « Aucun coup » n'est rompue par un coup secret que s'il est découvert.
- Celui qui donne un terrain décide seul du moment où il change de mains, l'autre le reçoit par message : les deux cartes restent d'accord.
- `js/ruses.js` : quatre coups à plusieurs temps. Statue (se renvoie, de plus en plus cher), agent dormant (mûrit six mois ; parade : le grand ménage), faux dossier (piège le prochain coup secret), pari (l'autre peut le faire perdre en améliorant son attente).
- `js/situations.js` : quatorze situations de plus, chacune filmée. Vingt-huit en tout : la première revient en année 5.

## 68. Les naissances de la ville (version 7)

- Idée de Léonard. `js/berceau.js` : naissances par an selon les logements des hauts, la proximité d'une maternité, les emplois, les transports, le territoire et la baisse nationale. L'installation des familles suit avec environ trois ans de retard.
- L'effet direct d'une maternité (2 %) est un réglage, dit comme tel : aucune étude trouvée ne le prouve.
- À deux : une maternité dans une ville moyenne compte environ 410 naissances par an, deux en comptent environ 260 chacune, sous le seuil de 300. L'ARS écrit, de plus en plus sèchement, et ne ferme jamais elle-même.
- Fermeture : confiance en baisse, puis naissances en route. Seul, une maternité isolée garde son autorisation (R. 6123-50).
- Aire de jeux puis écoles apparaissent dans la ville (js/cite.js).
- Source : DREES, Études et Résultats n° 1201, 2021, reprise par Vie publique : 717 maternités en 2000, 496 en 2017.

## 69. Jeu à deux : l'avancée ne se fait plus par à-coups

Signalé en année 4 : le jeu avance par à-coups alors que la carte tourne sans gêne, tantôt chez l'un, tantôt chez l'autre. Reproduit sur la partie de la semaine 15.

- Cause : chaque partie avançait à son rythme, et rien ne réduisait l'écart. Arrivé à un jour d'avance, le premier s'arrêtait puis repartait à chaque message de l'autre. Désormais, celui qui est devant ralentit un peu et celui qui est derrière accélère un peu, 30 % au plus (`accord` dans js/duo.js, `allure` dans js/duel.js).
- Mesure à la vitesse 3, réseau retardé et un ordinateur plus lent que l'autre : 14 à 21 % du temps à l'arrêt et environ trois bascules par seconde avant ; aucun arrêt après la mise en route, ensuite.
- Le plan de l'hôpital d'en face partait presque à chaque message, à cause de compteurs qui bougent sans cesse. Les compteurs partent à part, les patients seulement quand ils changent : environ 230 ko par seconde avant, 35 après.
- Si le réseau est encombré, le temps et les décisions passent d'abord ; l'image de l'autre hôpital attend le tour suivant.
- Pendant un mini-jeu, chaque position reçue enregistrait toute la partie : 34 enregistrements en 10 secondes, contre 2 maintenant.
- Les versions 6 et précédentes à carte commune ont la même règle d'avance : y revenir ne corrige rien.

## 70. D'autres entrées que le pont

Demande de Léonard : les flux se concentrent beaucoup à l'entrée. Mesuré sur sa partie de l'année 4 : 530 passages par jour au premier pont, dont environ 400 de visiteurs. Second pont, parc et niveau -1 n'y changeaient rien.

- Trois embarcadères à placer sur la rive (js/entrees.js, outil dans Accès à l'île) : visiteurs, personnel, consultations et retours à domicile. Une navette y accoste. Les trajets, les patients dessinés et le calcul d'encombrement suivent la nouvelle entrée.
- La station de métro reçoit 35 % des visiteurs et du personnel ; elle ne faisait jusqu'ici que décorer.
- Flux montre la part de chaque entrée.
- À deux, les embarcadères de l'autre se voient. Une rive perdue avec son terrain ferme l'embarcadère.
- Parts, prix et effets : réglages du jeu.
- L'attroupement à l'entrée venait aussi du dessin : à la vitesse 1, un jour dure douze secondes, et les patients sortis se freinaient entre eux sur le trottoir. Aux entrées d'un grand hôpital, une silhouette en vaut deux ou trois, et ceux qui partent ne se freinent plus. Sur la partie de Léonard : de 90 à 32 personnes au même endroit après 36 secondes, sans embarcadère. Volumes et encombrement calculés inchangés.

## 71. Les constructions nées de la politique, redessinées (version 10)

Remarque de Léonard : ces bâtiments étaient restés au style des premières versions.

- `js/projets.js` : maison de santé, résidence, antenne du CHU, chirurgie d'un jour, faculté. L'architecture dépend de la taille de la ville au moment du choix (`p.g`), le décor suit les saisons et la nuit. Des passants entrent et sortent ; de nuit et en hiver, personne ne reste assis dehors.
- Chantiers en trois temps : fouille, structure, échafaudage, avec la grue commune à tous les chantiers.
- « Gagner du terrain sur la mer » n'avait aucun dessin pendant ses seize semaines de travaux : digue, sable et barge avancent désormais avec le chantier. La promenade publique, si elle a été concédée, se voit au nord de l'île.
- Même reprise pour la clinique d'en face, le mât du rang et les drapeaux des accords.
- Une image du projet, calculée avec le même dessin, dans sa fiche, au moment de le placer et dans l'écran Politique.
- `js/rapport.js` ne dessine plus rien : les essais sans écran restent possibles.

## 72. Les rails du tramway

Remarque de Léonard : on ne les voyait pas. Ils mesuraient moins d'un point d'écran. Une assise sombre et deux rails clairs (`voie` dans js/cite.js), en ville, sur les deux ponts et sur le viaduc du métro. Deux courbes relient l'avenue à la ligne.

## 73. Des crises en plusieurs temps

Remarque de Léonard : trop de répétitions, pas assez de difficulté. Vingt-sept familles (js/crises.js, js/familles.js), jouées sur la carte : répartir, tenir un front, enquêter, chercher. Présages, choix, leçons, crise commune à deux. Deux lieux voisins n'ont plus leurs étiquettes l'une sur l'autre.

## 74. Le classement : mille points par an, et des voies sans plafond

Constat de Jules et Léonard : les notes sur vingt saturaient, tous deux au maximum. Six épreuves de base (patients, qualité, équipes, comptes, ville, écologie) partagent mille points, un peu chaque jour (js/partage.js). Six voies de spécialisation s'y ajoutent (js/voies.js), chacune avec son prix ailleurs, un nombre de niveaux limité et un projet unique que l'autre ne pourra plus obtenir. Le vainqueur de l'année choisit un avantage, le perdant une revanche. Une partie commencée garde ses années déjà classées ; après l'été, la nouvelle règle attend le 1er janvier.

## 75. Les coups bas, compréhensibles et moins devinables

Chemin, heure et garde (js/coulisses.js, js/ruses.js) ; quatre suspects par affaire, un indice sur trois environ se trompe de personne. Une courte scène animée montre chaque réussite et chaque échec (js/saynetes.js). Les traces, les affiches et les scellés restent sur la carte ; un coup préparé ne s'y voit jamais.

## 76. La politique reliée à la ville

Élection municipale, campagne, conseil de surveillance où la relation au maire, la popularité et les jours de grève pèsent sur le vote (js/maire.js). La grève nationale touche les quartiers. Sur la carte : mairie, couleurs des quartiers, affiches, permanence, cortège (js/citoyens.js).

## 77. La transition écologique

Cinq chantiers, à expliquer ou à imposer (js/ecologie.js), revue annuelle de l'agence sur les obligations légales, mairie qui aide ou freine, objets visibles sur la carte (js/vert.js). Les sources sont en tête du fichier.

## 78. Les bâtiments des terrains cédés

Tous redessinés (js/lotis.js) : fenêtres, portes, balcons, toits, passants. essais/dessins.mjs essaie 1 871 variantes de tous les dessins. Il a trouvé un défaut qui arrêtait l'image à la fin du chantier du SAMU, corrigé.

## 79. Trois mini-jeux de plus, et le mode seul

Massage cardiaque (100 à 120 compressions par minute, Manuel MSD), tri aux urgences (cinq niveaux de la grille FRENCH, SFMU, réunis en trois portes), brancard express (js/arcade2.js). Seul, un exercice tous les quatre mois environ, contre un temps à battre qui suit les progrès.

## 80. L'interface

L'écran de la rivalité passe de huit volets à quatre : Voies, Coups, Négocier, Défis. Les quartiers restent dans l'écran Ville. Dans une partie neuve, les écrans arrivent un par un (js/nouveau.js) ; une partie avancée garde tout ouvert.

## 81. Le contexte de l'année

À partir de la deuxième année, ou du 1er janvier suivant pour une partie en cours (js/annee.js) : huit années différentes, la même pour les deux joueurs. Chacune change une règle, propose deux façons de s'y préparer et fixe un cap jugé en décembre. Effets et seuils : réglages du jeu.

Quatorze situations à deux de plus (js/situations2.js), placées après les anciennes : une partie en cours ne revoit aucune situation avant de les avoir toutes traversées, sauf la grande panne, qui revient tous les deux ans.

## 82. Audit de cohérence et de gameplay

Corrigé :

- les onglets du haut ne s'ouvraient plus, défaut né du même jour ;
- la mise de l'année parlait encore de cent points ;
- « points » sans préciser s'il s'agissait d'influence ;
- une phrase sur un décès au milieu de la recherche de monsieur Armand, sans rapport avec lui ;
- des accords au pluriel pour Les halles et Les hauts de la ville ;
- le plateau de recherche compte désormais pour devenir CHU, au même titre qu'une antenne.

Mesuré :

- voies : 74 duels automatiques de quatre ans. Chaque voie gagne entre 42 et 60 % des années 2 à 4. Le gagnant change en cours de partie dans 60 duels sur 74 ;
- temps morts : sur huit parties automatiques de six ans, l'écart le plus long entre deux événements va de 10 à 28 jours selon l'année, sans compter les scènes tirées à l'écran ;
- environ 3 000 clics au hasard à deux sur la partie de l'année 4 : aucune erreur ;
- réseau retardé d'environ 140 ms et second ordinateur ralenti : aucun arrêt mesuré en vitesse 1.

Reste ouvert :

- les situations se répètent encore à partir de l'année 6 : sur une partie automatique, 15 à 19 cartes jamais vues en année 5, puis 4 en année 6, contre une quarantaine la première année ;
- les joueurs automatiques finissent souvent à court d'argent vers l'année 6, sans que l'on sache si des joueurs réels y arrivent aussi ;
- les deux hôpitaux peuvent devenir CHU ;
- les cadres nommés ne sont pas faits ;
- fluidité jamais mesurée sur un vrai Mac.

## 83. Seconde lecture, avant la première partie jouée en version 11

Une année à deux relue du premier au dernier jour (`LIRE=1 node essais/duel.mjs`), puis les années 2 à 4.

Corrigé :

- faille d'équilibre : chuchoter au marché sans arrêt gagnait 10 années sur 10. Chaque rumeur augmente maintenant de 25 points le risque d'être reconnu pendant trois mois, le risque est affiché, et une voix reconnue perd 10 points de soutien et arrête la rumeur. Mesuré ensuite : 3 années gagnées sur 16 ;
- pas de mise à choisir la première année : la carte arrivait le deuxième jour, avant que les épreuves aient un sens. Elle est aussi plus courte ;
- un seul mot par chose : « habitants » (et non « usagers ») dans les effets, « ARS » (et non « agence ») ;
- les messages du classement distinguent l'épreuve et le total depuis janvier ;
- les deux hôpitaux partagent une terre depuis la section 57 : les situations ne parlent plus de deux îles ;
- accords au pluriel, contractions fautives.

Mesuré sur des joueurs automatiques :

- saboter dès que possible : 10 années gagnées sur 32 ; de temps en temps : 28 sur 48 ;
- le gagnant d'une année gagne aussi la suivante 47 fois sur 72 ; écart médian de 7,8 % ; 9 années sur 96 se jouent à moins de 2 % ;
- un joueur qui n'ouvre presque aucun service ne gagne presque jamais (1 année sur 24) ; un joueur moyen en gagne 4 sur 24.

Sources relues : FHF, notes juridiques de novembre 2026 (restauration ; travaux et énergie), FHF, communiqué du 11 octobre 2024 (protoxyde d'azote), ministère de la Santé (feuille de route de la planification écologique), ARS Nouvelle-Aquitaine. L'élection du président du conseil de surveillance et le nombre de séances n'ont pas pu être relus sur une page accessible.

## 84. Version 12 : une ville plus grande et une population vivante

- Partie à un joueur : 55 parcelles en ville au lieu de 30. Croissance environ deux fois plus rapide, seul et à deux.
- Événements de population (usine, loyers, épidémie) et effet de la gestion de l'hôpital. Limites : un événement déplace au plus 6 % des habitants et ne tue personne ; une épidémie très mal gérée coûte au plus 12 % des habitants, presque tous des départs, les décès supplémentaires restant sous 1 % ; la ville ne descend jamais sous 70 % de sa population de départ, et les habitants reviennent quand l'hôpital va mieux. Ce sont des réglages du jeu, sans prétention de mesure.

## 85. Le jeu à un joueur reçoit les fonctions du jeu à deux

La clinique d'en face devient un adversaire (js/seul.js) : classement annuel à mille points, voies et projets uniques, quartiers, conseil municipal, défis, appels à projets, contexte de l'année, écologie. Son niveau suit celui du joueur : elle progresse après une défaite et ralentit après une victoire, selon l'écart. Elle ne lance un projet unique qu'à partir de l'année 5, si le joueur a gagné l'année précédente, ou après l'année 6.

Réservé au jeu à deux, faute d'adversaire humain : coups bas, enquêtes et surveillance ; table de négociation, promesses et dettes ; gages ; hôpital de l'autre en direct ; terrains communs ; prêts d'équipes ; mots envoyés ; course aux appels du SAMU ; aide au joueur en retard.

## 86. Directions, grands projets, un seul CHU

- Quatre directions à recruter (js/cadres.js), à partir du quatorzième mois. Chacune règle les affaires déjà tranchées une fois, selon une consigne, jamais au-delà de 300 000 €. Source : article D. 6143-33 du code de la santé publique (délégation de signature du directeur).
- Quatre grands projets (js/grands.js, js/domaines.js), à partir de l'année 3, un seul à la fois : études, choix du plan, chantier, ouverture. L'effet dépend des choix faits en route.
- Un seul CHU à la fois (js/rang.js) : le premier à signer l'obtient, le titre est rejugé tous les trois ans. Dans la réalité, la convention est révisée tous les cinq ans (article L. 6142-3 du code de la santé publique).
- Vingt-huit histoires à partir de l'année 4 (js/grandemaison.js).

## 87. Essais de la version 12

- Neuf ans à deux, deux tirages : même ville des deux côtés, aucune erreur. Reprise à deux d'une partie de la version 11 entre deux navigateurs : la partie repart seule. Reprise d'une partie à un joueur de la version 11 : bonne.
- Clics au hasard, à deux et seul, sur plus de 80 boutons différents.
- Toutes les cartes ouvertes une par une. Corrigé : les six cartes de population arrêtaient l'affichage à l'ouverture.
- Corrigé : « patients perdus ou transférés » pouvait dépasser 100 %.
- Corrigé : la clinique gagnait du simple au double à partir de l'année 3. Joueur automatique, trois tirages : il gagne la première année (663 à 501), fait presque jeu égal la deuxième (636 à 659 contre 654 à 671), perd l'année 3 nettement (463 à 562 contre 842 à 955), puis l'écart se réduit (599 à 726 contre 814 à 907 en année 5).
- Cartes jamais vues, joueur automatique à deux, années 6 à 9 : 0 à 26 par année selon le joueur, contre 1 à 19 en version 11.

Reste ouvert : fluidité de la version 12 non mesurée sur un vrai Mac ; réglage de la clinique à revoir après une vraie partie ; répétitions encore sensibles après l'année 7.

## 88. Version 13 : des réglages à la taille de l'hôpital

Défaut signalé par Léonard : le circuit assis s'arrêtait à 6 box, même quand les urgences s'agrandissaient.

- Circuit assis : jusqu'à 9, 18 ou 27 box selon le niveau des urgences. Il reste toujours cinq box couchés au moins.
- Même limite corrigée ailleurs : lits gardés pour les urgences, hospitalisation à domicile (jusqu'à 48 places), places de réadaptation louées (jusqu'à 36), second lit gardé pour l'hélicoptère quand les soins critiques ont deux niveaux, renforts pendant un incendie (jusqu'à 16 selon le bâtiment). Une valeur choisie avant reste proposée.
- Mesuré sur une partie d'année 4 (42 box, 40 jours) : 11 fauteuils occupés en moyenne ; 6 box suffisent donc souvent, au-delà les box couchés manquent plus vite.

## 89. Version 14 : quatre services de plus

Demande de Léonard (« TOUS ») : courte durée (UHCD), psychiatrie, pédiatrie, soins palliatifs. Moteur commun aux deux modes, seul et à deux. Une partie des versions 11 à 13 reprend : les services s'ouvrent selon l'étape déjà atteinte.

- Leurs malades viennent en plus des autres (`nv` dans js/donnees.js, js/services.js). Sans le service, un enfant ou une personne en crise sur trois passe quand même par les urgences, attend, puis part ailleurs. Les malaises à surveiller viennent toujours et occupent un box.
- Courte durée : un jour au plus. Un malade sur trois, parmi les infections et chutes les moins graves, y passe au lieu d'aller en médecine. Réglage dans Flux : surveiller, ou y faire attendre une place. Le second choix remplit l'unité.
- Psychiatrie : autorisation de l'ARS par fenêtre, dotation de 1 650 000 € par niveau et par an.
- Pédiatrie : deux fois plus d'enfants en hiver qu'en été environ.
- Soins palliatifs : un malade en fin de vie de médecine, gériatrie, réadaptation ou soins critiques y est accueilli si une chambre est libre, et compte parmi les patients accompagnés à temps. Une partie des malades rentre chez elle.
- Seize histoires, quatre par service, jamais posées si le service manque. Quatre fiches de savoir avec leurs sources. Quatre bâtiments, icônes et intérieurs.
- Nouvelle étape : « Accueillir ceux qui attendent sans service », deux ouvertures sur quatre.
- Corrigé : dans la barre de construction, la famille choisie s'écrivait en blanc sur gris clair.
- Mesuré (partie d'année 5, 80 jours, un tirage) : occupation des box 57 % sans courte durée, 50 % avec, 55 % si l'on y fait attendre une place. Joueur automatique qui bâtit les quatre services et la maternité en cinq ans, deux tirages : aucune faillite, caisse entre -1,2 et 3,5 M€ ; ouvrir trop vite coûte cher. Nombre de malades, durées, recettes et effets : réglages du jeu.

## 90. Version téléphone : essai de la première année, seul

- Même jeu, même moteur, mêmes sauvegardes. Seule l'interface change, et seulement sur un écran tactile de moins de 600 points de côté (`js/tel.js`, `tel.css`, sous `body.tel`). L'ordinateur reste identique. `#tel` à la fin de l'adresse force l'affichage téléphone, pour les essais.
- Barre du bas : Bâtir, Écrans, Alertes, Menu. Les fiches s'ouvrent depuis le bas et la carte se décale pour rester visible.
- Gestes : un doigt déplace la carte, deux doigts l'agrandissent et la tournent. Pour bâtir : toucher un terrain, corriger, puis « Placer ici ». Les allées se tracent avec un doigt.
- Écrans : rubriques repliées, tableaux larges en fiches, flux en liste.
- La partie est enregistrée quand l'application passe à l'arrière-plan.
- Menu : images par seconde affichées, pour mesurer la fluidité sur un vrai téléphone.
- Mode à deux : non adapté, hors de cet essai.
- Essais : `essais/iphone.cjs` (Safari, simulateur d'iPhone sur un Mac de GitHub).

## 91. Une icône sur l'écran d'accueil de l'iPhone

- 27/12/2026, Léonard : l'essai marche sur son iPhone Air, 58 images par seconde. Il veut ouvrir le jeu depuis l'écran d'accueil.
- `docs/iphone/` : le jeu, son icône, le plein écran, et une copie gardée par le téléphone pour jouer sans connexion. Une nouvelle version s'installe seule à l'ouverture suivante.
- `docs/index.html` et `docs/version.json` ne changent pas : ni le lien des ordinateurs, ni l'application Mac et Windows ne sont touchés.
- iOS sépare les parties de l'icône de celles de Safari et de Claude. Menu, « Enregistrer, ouvrir » : « Copier la partie », puis « Coller une partie » dans l'autre.
- Essai : `essais/ecran-accueil.cjs`.
- Corrigé après l'essai de Léonard (17 h 37) : haut flouté et bande vide en bas. Cause : le réglage « black-translucent » sous iOS 26. Il est retiré ; iOS ne le relit qu'en reposant l'icône.
- Mini-jeux en écran étroit : jauge du massage lisible, noms des portes du tri agrandis, couloirs du brancard sur toute la hauteur. Au-dessus de 700 points de large, rien ne change.

## 90. Version 15 : la vitesse rapide interrompt moins

Avis de Léonard : en vitesse rapide, « les messages et décisions qui enchaînent » saturent. Rien n'est retiré du jeu. js/calme.js, ordinateur et téléphone.

- Messages, seul et à deux : en vitesse rapide ou très rapide, seuls les plus importants s'affichent (épidémie, délai ou autorisation en jeu, ouverture d'un service, étape franchie, caisse à partir de 300 000 €). Les autres vont dans « Nouvelles », à gauche avec les alertes (onglet Alertes au téléphone), ou dans le Menu. Les soixante derniers y restent.
- Décisions, seul : celles qui peuvent attendre sont gardées, leur délai s'arrête, puis elles sont présentées à la suite. Les urgences et les décisions liées à une échéance coupent toujours tout de suite. Ralentir ou mettre en pause fait paraître ce qui était gardé.
- Décisions, à deux : présentées comme avant, car l'autre attend parfois la réponse et le temps ne s'arrête pas.
- La vitesse choisie revient quand la dernière fiche est fermée. Avant, elle revenait dès la réponse, pendant la lecture du résultat.
- Les montants au-dessus des bâtiments paraissent trois fois moins souvent en vitesse rapide.
- Mesuré sur un an, joueur automatique, un tirage par partie : fiches de décision qui coupent le jeu, 32 à 58 avant, 19 à 29 après, pour un nombre de décisions semblable (33 à 60). Messages affichés, 34 à 57 avant, 0 à 4 après. Fiches « Du nouveau », 19 à 27 avant, aucune après. À la vitesse la plus rapide, une année dure environ neuf minutes.

## 92. Version 16 : trois hôpitaux, imagerie partagée

- Partie à trois en réseau local. Un ordinateur accueille, les deux autres ouvrent son adresse. Une carte agrandie, trois hôpitaux, neuf terrains entre deux voisins, un rival rouge et un rival violet. Le classement de l'année additionne ses deux duels : la moyenne des deux donne les points. Coupure et rechargement : la partie reprend seule (js/trio.js, js/session3.js, js/wifi.js, outils/lanceur.pl, outils/appli/serveur.mjs).
- Les règles sont les mêmes à deux et à trois. Une partie à deux ou seule reprend sans changement. Le lanceur ou l'application de l'ordinateur qui accueille doit être de la version 16.
- Imagerie (js/imagerie.js) : trois salles au lieu de cinq créneaux, partagées entre urgences, hospitalisés et rendez-vous de la ville. Infarctus, péritonites, une partie des infections et des malaises y passent aussi. Attendre allonge les séjours (8 % au plus) et lasse les habitants. Choix du joueur : ordre de passage, salle gardée pour les urgences, relecture des demandes, ouverture le soir. Réglages du jeu, sauf les 48 % de postes de radiologue hospitalier vacants au 1er janvier 2024 (Igas, rapport 2024-079R, p. 20).
- Mesuré, joueur automatique, trois tirages de quatre ans : salles occupées 65 à 91 % du temps, contre 14 à 17 % en version 15. Environ 4 % de patients soignés en moins en année 4.
- Petits événements : environ cinq histoires avec décision par an, une situation commune par trimestre, curiosités trois fois plus rares, mini-jeux plus espacés.
- Corrigé : après un vote perdu au conseil, aucun partenariat ne peut plus être signé pendant trois mois, comme annoncé.

## 93. Version 17 : politique, concurrence et partenariats reliés, moins d'interruptions

- Une seule clinique (js/clinique.js) : sa force compte à la fois dans la politique, les partenariats et la concurrence. Elle démarche vos partenaires ; un accord contesté se garde, se négocie ou se perd, et peut se reprendre. Une convention avec elle est possible. Les accords font réagir maire, syndicats et ARS. Son état est affiché dans « La clinique », dans la fiche d'Édouard de Kergoat et dans la coopération.
- Petits événements (js/causes.js) : chacun est rattaché à une situation de l'hôpital (lits, fatigue, saison, caisse, vétusté...). La cause est écrite en tête de la fiche. Sans cause, pas d'histoire. Les scènes sans enjeu vont dans « Nouvelles ».
- Interruptions : les décisions sans urgence sont réunies sous « questions sans urgence », à toutes les vitesses. Mesuré, joueur automatique seul, trois parties de cinq ans : 23 fiches ouvertes d'elles-mêmes par an, contre 46 en version 15 ; 5 histoires par an, contre 18.
- À trois : pacte à deux contre le premier du classement (js/duo.js, `front`), jusqu'au 31 décembre, que le troisième apprend. La place sur la carte est tirée au sort, et l'hôte n'a plus de place réservée (js/session3.js). Les parties de la version 16 reprennent.
- Interface : barre du haut sur une ligne, confiance la plus basse nommée et chiffrée, noms qui ne se recouvrent plus dans « Politique », salles occupées et délai des rendez-vous d'imagerie dans « Flux », « Textes plus grands » dans le Menu (ordinateur).
- Équilibre, joueur automatique, huit parties de quatre ans, version 16 puis 17 : patients sortis en année 4, 18 613 puis 18 665 ; caisse, 3,6 M€ puis 4,5 M€.

## 94. Version 18 : des crises à jouer, la ville raccordée, des chambres derrière les vitres

- Crises refaites (js/tactique.js, js/crises.js, js/familles.js, js/criseplan.js, js/poste.js) : elles se jouent sur la carte, en quelques points de situation. Chaque lieu menacé annonce ce qui va lui arriver ; on affecte ses équipes, on choisit le niveau d'alerte, on exécute, puis on voit l'effet. Un lieu qui déborde cède et pèse sur ses voisins. Bilan : lieux perdus, moment où tout a basculé, ordre qui l'aurait évité, notion à retenir et sa source. Seul, le temps s'arrête ; à plusieurs la partie continue et un rappel clignote. Adapté au téléphone (tel.css).
- Mesuré, joueurs automatiques, grandes crises : sans rien faire, 307 parties sur 324 débordées ; avec des ordres réfléchis, 280 sur 324 maîtrisées.
- Coups bas : les agents se fondent parmi des passants qui disent vrai (js/quidam.js), corps articulés et scènes redessinées (js/marcheurs.js, js/saynetes.js).
- Mer (js/mer.js) : aucun bateau ne traverse plus une île, un pont ou la jetée. L'embarcadère suit la rive quand l'île grandit. La jetée et la grande roue laissent passer le second pont.
- Pont et ville (js/circulation.js) : mêmes files d'un bout à l'autre, feux, rond-point, ambulances qui viennent de la ville. Tramway : une voie par sens, jamais quatre.
- À trois : la ville était bâtie sur les avenues du deuxième et du troisième pont ; les colonnes sont déplacées. L'avancement de la ville est gardé.
- À plusieurs, la clinique privée est visible en ville et cliquable. Elle reste un décor.
- Bâtiments : derrière chaque vitre, une pièce meublée selon le service (js/detail.js, `vitre`), lit, paillasse, bureau, fauteuil, scanner ou bloc. Jaune, place occupée ; blanc, place libre.
- Corrigé : à la reprise d'une partie à trois, l'ordinateur qui accueille relisait la carte à la mauvaise taille, et son hôpital perdait ses allées (js/ecran.js, `pret`).

## 95. Version 19 : la stratégie et le trafic se lisent sur la carte

**Les voies deviennent des quartiers** (js/quartiers.js, js/faubourgs.js). Six quartiers, trois tailles chacun, à placer depuis la barre « Quartiers et projets ». L'emplacement compte : chaque quartier a ses bons voisins. Un quartier fragile montre des échafaudages, puis des cartons ; il ne se perd jamais moins de soixante jours après le premier signe. Un rival peut venir recruter devant chez vous, et vous devant chez lui. Un quartier perdu se reprend. Mêmes règles seul (la clinique), à deux et à trois. Les voies des parties en cours gardent leurs points et sont à placer.

**Les accords se voient** (js/estacade.js). Chaque accord, dossier voté ou alliance pose un objet sur un ponton, cliquable.

**Le trafic compte** (js/trajets.js, js/chaussee.js). L'avenue a quatre points de passage : porte de l'hôpital, carrefour du quai, rue des Halles, rond-point. Chacun se charge avec l'activité et la ville. Le temps perdu suit la forme de la courbe du Bureau of Public Roads (1964) et pèse sur les séjours, la fatigue, les dépenses et la confiance. Neuf aménagements, un par endroit, signés par le maire contre de l'influence, avec quatorze jours de travaux. Une déviation envoie ses voitures chez les rivaux, qui peuvent l'interdire. Une ambulance bloquée se dégage d'un clic. Les prix, seuils et effets sont des réglages du jeu.

Choix de conception : le joueur choisit l'endroit et l'aménagement, le maire signe ; les routes elles-mêmes ne se tracent pas à la main.

Essais : essais/quartiers.mjs, essais/trajets.mjs, et les joueurs automatiques qui défendent leurs quartiers et aménagent l'avenue.

## 96. Version 20 : organiser les flux, du tracé des galeries à l'heure des chariots

Principe de Léonard : organiser les flux fait partie du jeu.

**Le sous-sol se dessine** (js/reseau.js, js/sous.js). Une galerie se trace d'un glissé, depuis n'importe où ; le tracé, son prix et les services touchés se lisent avant de relâcher. Trois usages : commune, propre, sale. Le propre et le sale se séparent en construisant deux vrais réseaux, du quai de livraison et du local des déchets jusqu'à chaque service. Un chariot sans galerie à lui passe par celle de l'autre : la case devient rouge, et le service dit ce qui lui manque. Trois passages superposés au plus. Un compteur donne l'effet sur les événements indésirables. Solutions d'attente : heures différentes, chariots fermés.

**Cinq circuits** (js/logistique.js, js/chariots.js) : brancards, repas, médicaments, linge propre, sale et déchets. Une seule équipe les porte, et chaque créneau de la journée a sa limite. Les sacs s'entassent devant les services quand le ramassage prend du retard.

**Hôpital de jour** (js/ambulatoire.js) : ouvert en semaine, rendez-vous, absents, bilans de plusieurs examens, nuits imprévues.

**Cadres de pôle** (js/poles.js) : trois candidats par pôle, un point fort et une contrepartie chacun. Après un remplacement, huit semaines avant le premier effet.

**Déplacer et démolir** (js/demenage.js) : on bâtit au nouvel endroit pendant que l'ancien travaille, pour 35 % du prix de construction. La distance aux services liés s'affiche avant et après.

**Code** : règles sans dessin et sans dépendance circulaire, mise en forme par prettier, analyse par eslint, essais automatiques (`npm run verifie`, rejoués sur GitHub). L'analyse a retrouvé un défaut de la version 18 : les lignes de couleur au sol vers les urgences avaient disparu.

**Juges extérieurs** : interface et gameplay, sur captures, sans connaître le jeu. Gameplay : 11 sur 20 avant corrections. Retenu : croisements expliqués sur la carte, aperçu du tracé, limite de l'équipe par créneau, contrepartie pour chaque cadre, distance avant et après un déménagement, rouge réservé aux vrais blocages. Non retenu pour l'instant : hôpital de jour en une seule image, barre du niveau -1 en groupes.

## 97. Version 21 : les crises se voient, l'hôpital de jour se lit en image

Demandes de Léonard : voir de nouveau les crises sur la carte ; moins de texte, davantage d'écrans graphiques.

**Crises sur la carte** (js/sinistres.js) : vingt-sept scènes, une par crise. Chaque lieu touché change d'aspect selon la gravité (touché, menacé, fermé), et l'accident se voit : car couché à l'entrée, ferry contre le quai, tribune effondrée, citerne et nuage, groupes électrogènes dans la nuit, eau qui monte. La caméra s'ouvre sur l'accident (js/criseplan.js). À plusieurs, chacun voit ses propres crises ; celles des autres hôpitaux ne sont pas transmises.

**Hôpital de jour** (js/ambulatoire.js) : une journée ordinaire, fauteuil par fauteuil, avec les absents et les malades sans place. Chaque bouton annonce les malades reçus en une semaine avant d'être choisi.

- Un bilan à quatre examens occupe un fauteuil toute la journée, un bilan à deux examens le libère plus tôt (réglage du jeu).
- Le nombre d'absents varie d'un jour à l'autre : des rendez-vous en trop débordent certains jours.
- Le samedi fatigue moins que la journée de treize heures. Seules les poches de chimiothérapie des absents sont perdues.

**Niveau -1** : le passage superposé se dessine en deux hauteurs, la barre se range en galeries, locaux et machines avec les prix, et chaque service relié le dit sur la carte.

**Juges extérieurs** : deux lectures critiques sur captures. Restent pour le nouveau déroulé des crises : cartons plus petits, annonce de la menace du tour suivant, équipes et blessés en mouvement.

## 98. Version 22 : le niveau -1 se lit, les flux glissent, les ponts se raccordent

Défauts signalés par Léonard le 02/01/2027.

**Niveau -1** (js/sous.js, js/ecran.js) : chaque local du sous-sol a ses murs, à sa couleur, et une porte vers chaque galerie qui le touche. Les services de surface passent au second plan : une empreinte claire, un monte-charge. Vue d'ensemble : seuls les services sans galerie sont nommés ; les autres noms viennent en s'approchant ou en creusant.

**Creuser sous un projet partenarial** (js/reseau.js) : un terrain cédé ou loué n'empêche plus une galerie ni un local. À l'inverse, un partenaire peut bâtir au-dessus d'une galerie. Seule la terre qui n'est pas encore à l'hôpital reste fermée.

**Flux sans à-coups** : les flèches de la vue Flux partaient d'une place liée au rang du trajet, qui changeait à chaque calcul ; leur départ tient désormais au trajet lui-même (js/trafic.js). Un grand hôpital montre tous ses trajets, et non les 420 premières flèches. Les patients règlent leur pas sur la cadence du calcul, sans courir puis attendre (js/monde.js, `allant`).

**Ponts** (js/chaussee.js, js/quais.js) : quand le second pont est à trois cases du premier, la dépose-minute et la livraison de nuit se font sur un quai étroit entre les deux, au lieu de déborder sur la voie des ambulances. Le parapet s'ouvre devant elles. Le quai des livraisons rejoint son parapet, le tramway a un butoir, les voyageurs ont des jambes.

## 99. Version 23 : une mise à jour s'explique, une chute de recettes aussi

Point de départ : la partie de Léonard, année 11, passée de la version 15 à la 21. Ses recettes ont perdu un quart sans que le jeu en dise la cause. Diagnostic fait sur sa partie : imagerie, trois quarts de la baisse ; bouchons, un sixième.

**Reprise d'une ancienne partie** (js/regles.js) : `E.rg` garde la version des règles connue. Les salles d'imagerie en trop restent ouvertes et s'arrêtent une à une en deux ans, avec huit semaines de préavis. Une fiche dit une fois ce qui change.

**Recettes** (js/recettes.js, js/pupitre.js) : l'écran Budget montre les vingt dernières semaines. Au-delà de 12 % de baisse sur trois semaines, un message, et un tableau avant et maintenant : patients envoyés ailleurs, places, scanner, bouchons, brancards, confiance. Le tableau compare des mesures ; il ne prouve pas une cause.

**Confiance des habitants** : files et transferts se jugent à la taille de l'hôpital au-delà de cent places de soins (`envergure`, js/moteur.js).

**Bouchons et transports en commun** : le tramway retire 28 % des voitures, le métro 48 % (réglages du jeu, 15 et 30 % auparavant). La fiche d'un point de passage compare la route avec la ligne d'aujourd'hui et la suivante.

**Sous-sol** (js/fouilles.js) : galeries revêtues, canalisations, éclairage, extincteurs, chariots rangés, dalles et pieux sous les bâtiments, coupe du terrain, carrelage et personnel dans chaque local, ombres.

**Ponts** : les files s'écartent, voitures et ambulances se croisent sans se toucher (js/monde.js, js/quais.js).

## 100. Version 24 : les crises se jouent sur la carte, les flux se filtrent

Demandes de Léonard, 02/01/2027 : exploiter l'essai de la crue (« C'est bon j'arrive à jouer »), plus de trois crises, plus difficile, intensité variable, « Crise extrême = choix extrêmes », « Toujours des suites dans la partie car la congruence est la clé », flux par filtres « sans tout colorer du premier abord ».

**Vingt-trois crises tour par tour** sur la vraie carte (js/cartecrise.js, js/plateau.js, règles communes dans js/cases.js). Sept familles de gestes : poser et détourner (js/crue.js), encercler (js/traque.js), relier et rationner (js/cables.js), jouer avec le vent (js/nuage.js), livrer par la mer (js/detroit.js), chercher la source (js/source.js), trier et transporter (js/blesses.js). L'aperçu d'un geste est calculé par les règles elles-mêmes. La première crise est guidée. Les crises sans règles de carte gardent leur ancien déroulé.

**Vigilance jaune, orange ou rouge**, tirée au sort. En rouge, aucune carte ne se gagne sans perte ; le premier message le dit ; un seul choix extrême, irréversible, avec son prix affiché avant de valider.

**Cinq pannes, cinq règles** : le groupe électrogène faiblit ; la citerne d'oxygène se vide ; un service raccordé à l'eau remplit sa réserve ; un service chauffé profite à ses voisins ; la demande de frais monte.

**Suites** (js/suites.js) : service à rouvrir ou à moderniser, familles à recevoir sous quinze jours (code de la santé publique, L. 1142-4), presse sur le parvis, qui se souvient de ce qui a été dit aux familles. Une nouvelle crise efface les suites en cours sans pénalité.

**Bilan** (js/poste.js) : trois barres, sans rien faire, votre partie, meilleur résultat trouvé.

**Flux par filtres** (js/trafic.js, `part`, `genes`) : la carte pâlit, puis un seul flux se colore ; la logistique se détaille en repas, médicaments, linge et déchets. Le nombre de passages par jour s'affiche sur chaque service, toucher un service isole ses trajets. Bouton « Flux » toujours présent.

Durées, montants et pourcentages sans source citée : réglages du jeu.

## 101. Version 25 : la ville en détail, la lumière du jour, du soir et de la nuit

- **Matières de la ville.** Tuiles, ardoises, briques, enduits, pavés, herbe et vitres ont leur dessin, calculé par la carte graphique (`js/detail.js`, motifs `ville`, `ouvrage`, `allumee`). Aucun objet de plus à afficher, donc aucune perte de fluidité de ce côté.
- **Immeubles et rues.** Volets, appuis de fenêtre, jardinières, antennes, verrières de toit, édicules d'escalier, ventilations. Sur les trottoirs : réverbères, vélos attachés, potelets, corbeilles, bacs à fleurs, différents d'une parcelle à l'autre.
- **Un vrai jour.** Le soleil se déplace, les ombres tournent et s'allongent. Le soir, la lumière devient dorée ; les fenêtres et les réverbères s'allument avant la nuit. La nuit, la lune éclaire l'autre côté des façades et chaque réverbère pose une nappe de lumière au sol (`halo`, `js/formes.js`). La mer prend les reflets du soir et de la lune.
- **Fluidité.** Les ombres se recalculent au plus une image sur douze, moins souvent si l'ordinateur ralentit. Si l'appareil demande moins d'animations, la lumière reste fixe.
- **Corrections d'affichage.** Les horloges du clocher et de la mairie sont de face ; un quartier qui ne penche pour personne n'a plus de drapeau gris ; le parking en construction a sa clôture et ses matériaux.
- Dessin seulement : aucune règle ne change, les parties en cours reprennent. Vaut seul, à deux et à trois.

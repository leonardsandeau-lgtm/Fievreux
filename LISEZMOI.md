# Plan blanc, l'hôpital en temps réel

Jeu de gestion hospitalière sur ordinateur. Titre choisi le 26 décembre 2026, à la place d'« Année 1 ». Les noms des fichiers et des sauvegardes n'ont pas changé.

## Lancer
Version à emporter : `node outils/paquet.mjs hopital.html` rassemble tout dans un fichier qui s'ouvre d'un double clic, sans connexion. Ce script demande esbuild (`npm i esbuild`). Avec un second nom, `node outils/paquet.mjs hopital.html "Jouer ensemble.command"` produit aussi le lanceur pour deux Mac sur le même Wi-Fi.

Pour travailler sur le code, servir le dossier, par exemple avec `npx http-server`, puis ouvrir `index.html`.

### Application Mac, sans navigateur
`node outils/appli/fabrique.mjs "Jouer ensemble 11.command" 11 sortie` fabrique « Plan blanc.app » (puce Apple) autour d'un lanceur déjà produit. Inutile de la refaire à chaque version : elle surveille le dossier du jeu, et installe elle-même le « Jouer ensemble N.command » de plus grand numéro qui y est déposé (`outils/appli/maj.mjs`). Elle copie d'abord les parties, et revient à la version précédente si la nouvelle ne démarre pas. Déposer le fichier avec un numéro nouveau. `outils/appli/pose.sh` renouvelle l'application elle-même sur le Mac. Demande `@electron/packager`, Playwright et, hors d'un Mac, `rcodesign`. Les parties de l'application sont rangées dans `~/Library/Application Support/Plan blanc` : remplacer l'application ne les efface pas.

## Fichiers
- `js/donnees.js` : services, patients, étapes, tarifs. Tout ce qui se règle.
- `js/moteur.js` : la simulation, sans affichage.
- `js/vie.js` : cartes de l'année, nuit de garde, budget prévisionnel, certification, départ.
- `js/metier.js` : enveloppes, cycles de travail, qualité, crises, réglages des flux.
- `js/monde.js`, `js/decor.js`, `js/interieur.js`, `js/formes.js` : l'île en 3D (three.js, fourni dans `js/trois.js`).
- `js/ecran.js`, `js/pupitre.js` (écrans Flux, Budget, Équipes, Qualité), `js/icones.js`, `style.css` : l'interface.

## Le lien à partager
Adresse : https://leonardsandeau-lgtm.github.io/fievreux/ (GitHub Pages, branche par défaut, dossier `docs/`). Rien d'autre que `docs/` n'y est servi. À chaque version livrée : `node outils/lien.mjs "Jouer ensemble N.command" N`, puis valider et pousser `docs/`. La page se met à jour en quelques minutes, et les joueurs l'obtiennent en rechargeant. Les parties restent dans le navigateur de chacun, rangées par adresse : ne changer ni l'adresse, ni les noms des sauvegardes. Ne pas modifier `docs/index.html` à la main.

## Vérifier
- `node essais/equilibre.mjs toutes 5` : six stratégies jouées automatiquement sur cinq ans.
- `node essais/parcours.cjs` : les grands moments, dans Chromium (demande Playwright).

Les montants et les durées sont des réglages de jeu, inspirés des cours de l'EHESP. Ils ne valent pas référence.

# Plan blanc, l'hôpital en temps réel

Jeu de gestion hospitalière sur ordinateur. Titre choisi le 26 décembre 2026, à la place d'« Année 1 ». Les noms des fichiers et des sauvegardes n'ont pas changé.

## Lancer
Version à emporter : `node outils/paquet.mjs hopital.html` rassemble tout dans un fichier qui s'ouvre d'un double clic, sans connexion. Ce script demande esbuild (`npm i esbuild`). Avec un second nom, `node outils/paquet.mjs hopital.html "Jouer ensemble.command"` produit aussi le lanceur pour deux Mac sur le même Wi-Fi.

Pour travailler sur le code, servir le dossier, par exemple avec `npx http-server`, puis ouvrir `index.html`.

### L'application, sans navigateur (Mac et Windows)
`node outils/appli/fabrique.mjs sortie` fabrique, autour de `docs/`, « Plan blanc, Mac puce Apple.zip », « Plan blanc, Mac Intel.zip » et « Installer Plan blanc.exe ». Demande `@electron/packager`, `zip`, `makensis` et, hors d'un Mac, `rcodesign`.
- Mises à jour (`maj.mjs`) : à l'ouverture, puis toutes les trente minutes, elle lit `docs/version.json` sur la branche par défaut du dépôt, qui doit rester public. Livrer une version = lancer `outils/lien.mjs` et pousser `docs/`, avec un numéro nouveau. Elle vérifie l'empreinte, copie d'abord les parties, et revient à la version précédente si la nouvelle ne démarre pas. Sans connexion, elle s'ouvre avec la dernière version reçue.
- Elle ne renouvelle que le jeu. Si `outils/appli` change, il faut la fabriquer et la redonner.
- `serveur.mjs` remplace `lanceur.pl` : il n'ouvre le réseau que dans le salon à deux. L'invité peut jouer dans Chrome.
- Les parties sont dans le dossier « Plan blanc » des données d'applications, à l'adresse localhost:8321. Ne changer ni l'un ni l'autre.
- Signature locale, sans compte Apple ni certificat Windows : le système demande une autorisation à la première ouverture.
- Essai : `node essais/application.cjs "exécutable"`, lancé aussi sur Mac et Windows par `.github/workflows/application.yml`.

## Fichiers
- `js/donnees.js` : services, patients, étapes, tarifs. Tout ce qui se règle.
- `js/moteur.js` : la simulation, sans affichage.
- `js/vie.js` : cartes de l'année, nuit de garde, budget prévisionnel, certification, départ.
- `js/metier.js` : enveloppes, cycles de travail, qualité, crises, réglages des flux.
- `js/monde.js`, `js/decor.js`, `js/interieur.js`, `js/formes.js` : l'île en 3D (three.js, fourni dans `js/trois.js`).
- `js/ecran.js`, `js/pupitre.js` (écrans Flux, Budget, Équipes, Qualité), `js/icones.js`, `style.css` : l'interface.
- `js/tel.js`, `tel.css` : l'affichage téléphone (essai, CHANGEMENTS.md, section 90). Pour le voir sur ordinateur, ajouter `#tel` à l'adresse.

## Le lien à partager
Adresse : https://leonardsandeau-lgtm.github.io/Fievreux/ (GitHub Pages, branche par défaut, dossier `docs/`). Rien d'autre que `docs/` n'y est servi. À chaque version livrée : `node outils/lien.mjs "Jouer ensemble N.command" N`, puis valider et pousser `docs/`. La page se met à jour en quelques minutes, et les joueurs l'obtiennent en rechargeant. Les parties restent dans le navigateur de chacun, rangées par adresse : ne changer ni l'adresse, ni les noms des sauvegardes. Ne pas modifier `docs/index.html` à la main.

Page iPhone, à poser sur l'écran d'accueil : https://leonardsandeau-lgtm.github.io/Fievreux/iphone/. À chaque version : `node outils/paquet.mjs hopital.html`, puis `node outils/iphone.mjs hopital.html`, puis `node essais/ecran-accueil.cjs`, puis pousser `docs/iphone/` et `docs/iphone.html` (adresse qui efface la copie gardée) sur la branche par défaut.

## Vérifier
- `node essais/equilibre.mjs toutes 5` : six stratégies jouées automatiquement sur cinq ans.
- `node essais/parcours.cjs` : les grands moments, dans Chromium (demande Playwright).
- `node essais/iphone.cjs "iPhone 16"` : première partie dans Safari, sur le simulateur d'iPhone (demande un Mac et Xcode).

Les montants et les durées sont des réglages de jeu, inspirés des cours de l'EHESP. Ils ne valent pas référence.

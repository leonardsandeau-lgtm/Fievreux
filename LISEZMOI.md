# Année 1, l'hôpital en temps réel

Jeu de gestion hospitalière sur ordinateur. Le titre est provisoire.

## Lancer
Aucune construction. Servir le dossier, par exemple avec `npx http-server`, puis ouvrir `index.html`.

## Fichiers
- `js/donnees.js` : services, patients, étapes, tarifs. Tout ce qui se règle.
- `js/moteur.js` : la simulation, sans affichage.
- `js/vie.js` : cartes de l'année, nuit de garde, budget prévisionnel, certification, départ.
- `js/monde.js`, `js/formes.js` : l'île en 3D (three.js, fourni dans `js/trois.js`).
- `js/ecran.js`, `js/icones.js`, `style.css` : l'interface.

## Vérifier
- `node essais/equilibre.mjs toutes 5` : six stratégies jouées automatiquement sur cinq ans.
- `node essais/parcours.cjs` : les grands moments, dans Chromium (demande Playwright).

Les montants et les durées sont des réglages de jeu, inspirés des cours de l'EHESP. Ils ne valent pas référence.

# Chrono

Un jeu de culture générale en français : place chaque carte (événement, invention, œuvre) au bon endroit sur une frise chronologique, sans connaître sa date.

**Jouer : https://gclement76.github.io/Chrono/**

100 cartes, 20 par thème. Le jeu s'installe sur l'écran d'accueil du téléphone et marche hors ligne.

## Règles

- La partie commence avec une carte déjà datée.
- Touche l'emplacement où tu penses que la nouvelle carte doit aller.
- La date et une anecdote s'affichent après chaque réponse.
- Une carte mal placée va au bon endroit.
- Deux cartes de la même année sont acceptées dans les deux ordres.

## Modes

- **Partie libre** : tous les thèmes ou une sélection. La partie s'arrête à la troisième erreur.
- **Défi du jour** : les mêmes 10 cartes pour tout le monde, une seule tentative, un résultat à partager en emojis.
- **Révision** : une carte ratée, dans n'importe quel mode, revient après 1 jour. Réussie en révision, elle revient après 3, 7 puis 21 jours. Un nouvel échec la ramène à 1 jour.

La progression reste dans le navigateur. La page Statistiques permet de l'exporter et de l'importer.

## Lancer le jeu sur son ordinateur

Il faut [Node.js](https://nodejs.org/) (version LTS).

| Commande | Effet |
|---|---|
| `npm install` | Installe les outils, une seule fois |
| `npm run dev` | Lance le jeu sur l'ordinateur |
| `npm run telephone` | Lance le jeu et le rend accessible sur le Wi-Fi |
| `npm test` | Lance les tests automatisés |
| `npm run cartes` | Contrôle le fichier des cartes : champs manquants, doublons, années invalides |
| `npm run build` | Prépare la version à publier dans `dist/` |

## Mise en ligne

Chaque `git push` sur `main` contrôle les cartes, lance les tests, puis publie le jeu sur GitHub Pages. Si une étape échoue, la version en ligne ne change pas.

## Organisation

- `src/donnees/cartes.json` : les cartes, séparées du code
- `src/frise.ts` et `src/partie.ts` : les règles du jeu
- `src/defi.ts` et `src/revision.ts` : le tirage du jour et la répétition espacée
- `src/progression.ts` et `src/stockage.ts` : les statistiques et la sauvegarde
- `src/ecrans/` : l'affichage
- `scripts/` : le contrôle du fichier des cartes
- `scripts/service-worker.js` : le mode hors ligne
- `tests/` : les tests automatisés
- `.github/workflows/publier.yml` : la mise en ligne automatique

Les dates et anecdotes ont été vérifiées sur Wikipédia et Wikidata. Chaque carte contient le lien vers sa source.

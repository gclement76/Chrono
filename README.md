# Chrono

Un jeu de culture générale en français : place chaque carte (événement, invention, œuvre) au bon endroit sur une frise chronologique, sans connaître sa date.

**État : en construction.** La partie libre est jouable avec 100 cartes, 20 par thème.

## Règles

- La partie commence avec une carte déjà datée.
- Touche l'emplacement où tu penses que la nouvelle carte doit aller.
- La date et une anecdote s'affichent après chaque réponse.
- Une carte mal placée va au bon endroit et coûte une vie. À la troisième erreur, la partie est finie.
- Deux cartes de la même année sont acceptées dans les deux ordres.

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

## Organisation

- `src/donnees/cartes.json` : les cartes, séparées du code
- `src/frise.ts` et `src/partie.ts` : les règles du jeu
- `src/ecrans/` : l'affichage
- `scripts/` : le contrôle du fichier des cartes
- `tests/` : les tests automatisés

Les dates et anecdotes ont été vérifiées sur Wikipédia et Wikidata. Chaque carte contient le lien vers sa source.

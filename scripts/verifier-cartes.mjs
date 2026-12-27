// Contrôle le fichier des cartes : npm run cartes
import { readFileSync } from 'node:fs';
import { controlerCartes, THEMES } from './controle-cartes.mjs';

const fichier = new URL('../src/donnees/cartes.json', import.meta.url);

let cartes;
try {
  cartes = JSON.parse(readFileSync(fichier, 'utf8'));
} catch (erreur) {
  console.error(`❌ Fichier illisible : ${erreur.message}`);
  process.exit(1);
}

const problemes = controlerCartes(cartes);
if (problemes.length > 0) {
  console.error(`❌ ${problemes.length} problème(s) :`);
  for (const probleme of problemes) console.error(`  - ${probleme}`);
  process.exit(1);
}

console.log(`✅ ${cartes.length} cartes, aucun problème.`);
for (const theme of THEMES) {
  const duTheme = cartes.filter((c) => c.theme === theme);
  const niveaux = [1, 2, 3].map((n) => duTheme.filter((c) => c.difficulte === n).length);
  console.log(`  ${theme} : ${duTheme.length} (facile ${niveaux[0]}, moyen ${niveaux[1]}, difficile ${niveaux[2]})`);
}

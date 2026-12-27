import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/** Après le build, crée dist/sw.js avec la liste exacte des fichiers à garder pour jouer hors ligne. */
function horsLigne(): Plugin {
  let dossier = '';
  return {
    name: 'chrono-hors-ligne',
    apply: 'build',
    configResolved(config) {
      dossier = join(config.root, config.build.outDir);
    },
    closeBundle() {
      const fichiers = readdirSync(dossier, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && f.name !== 'sw.js')
        .map((f) => join(f.parentPath, f.name).slice(dossier.length + 1).replaceAll('\\', '/'))
        .sort();
      const modele = readFileSync(new URL('./scripts/service-worker.js', import.meta.url), 'utf8');
      // La version change dès qu'un fichier change, donc le navigateur sait qu'il y a du nouveau.
      const empreinte = createHash('sha256').update(modele);
      for (const f of fichiers) empreinte.update(f).update(readFileSync(join(dossier, f)));
      const liste = fichiers.map((f) => (f === 'index.html' ? './' : f));
      writeFileSync(
        join(dossier, 'sw.js'),
        modele
          .replace('__VERSION__', empreinte.digest('hex').slice(0, 12))
          .replace('__FICHIERS__', JSON.stringify(liste)),
      );
    },
  };
}

// Le site est publié à l'adresse https://gclement76.github.io/Chrono/
// « base » doit reprendre exactement le nom du dépôt, majuscule comprise.
export default defineConfig({
  base: '/Chrono/',
  plugins: [horsLigne()],
});

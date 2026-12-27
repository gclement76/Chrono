import { describe, expect, it } from 'vitest';
import { nouveauDefi } from '../src/defi';
import donnees from '../src/donnees/cartes.json';
import { lireImport, lireSauvegarde, sauvegardeVide, type Sauvegarde } from '../src/stockage';
import type { Carte } from '../src/types';

const complete: Sauvegarde = {
  version: 1,
  record: 7,
  themes: ['sport'],
  apparence: 'sombre',
  parties: 12,
  jours: { dernier: '2026-12-27', serie: 3, meilleure: 5 },
  cartes: { a: { vues: 4, justes: 3 } },
  revisions: { a: { palier: 2, echeance: '2027-01-03' } },
  defi: { ...nouveauDefi(donnees as Carte[], '2026-12-27'), placements: [0, 2] },
};

describe('sauvegarde', () => {
  it('repart de zéro si les données sont absentes ou abîmées', () => {
    for (const texte of [null, 'null', '[]', '{abc', '{"record":"dix","themes":["inconnu"],"cartes":[],"jours":3}']) {
      expect(lireSauvegarde(texte)).toEqual(sauvegardeVide());
    }
  });

  it('garde la progression des étapes précédentes', () => {
    const ancienne = '{"version":1,"record":4,"themes":["sport"],"apparence":"auto"}';
    expect(lireSauvegarde(ancienne)).toEqual({ ...sauvegardeVide(), record: 4, themes: ['sport'] });
  });

  it('retrouve tout après un export puis un import', () => {
    expect(lireImport(JSON.stringify(complete))).toEqual(complete);
  });

  it('écarte seulement les entrées abîmées', () => {
    const s = lireSauvegarde(
      JSON.stringify({
        ...complete,
        cartes: { a: { vues: 4, justes: 3 }, b: { vues: 1, justes: 2 }, c: null },
        revisions: { a: { palier: 9, echeance: '2027-01-03' }, b: { palier: 0, echeance: 'demain' } },
        defi: { ...complete.defi, placements: [0, 99] },
      }),
    );
    expect([s.cartes, s.revisions, s.defi, s.record]).toEqual([{ a: { vues: 4, justes: 3 } }, {}, null, 7]);
  });

  it("refuse d'importer un fichier qui n'est pas une sauvegarde", () => {
    for (const texte of ['', 'bonjour', '{}', '[]', '{"version":2,"record":1,"themes":[]}']) expect(lireImport(texte)).toBeNull();
  });
});

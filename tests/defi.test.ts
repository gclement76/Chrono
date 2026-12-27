import { describe, expect, it } from 'vitest';
import { nouveauDefi, reprendreDefi, textePartage, tirerDefi } from '../src/defi';
import donnees from '../src/donnees/cartes.json';
import { ajouterJours } from '../src/jour';
import { estTerminee } from '../src/partie';
import type { Carte } from '../src/types';

const cartes = donnees as Carte[];
const ids = (liste: Carte[]) => liste.map((c) => c.id);

describe('tirage du jour', () => {
  it('tire 11 cartes différentes : 1 de départ et 10 à placer', () => {
    expect(new Set(ids(tirerDefi(cartes, '2026-12-27'))).size).toBe(11);
  });

  it("est le même pour tous, quel que soit l'ordre du fichier", () => {
    expect(ids(tirerDefi([...cartes].reverse(), '2026-12-27'))).toEqual(ids(tirerDefi(cartes, '2026-12-27')));
  });

  it('reste identique d’une version du jeu à l’autre', () => {
    // Cartes fictives : ce résultat ne doit jamais changer, sinon deux joueurs auraient des défis différents.
    const fictives = Array.from({ length: 30 }, (_, i) => ({ ...cartes[0], id: `c${i}` }));
    expect(ids(tirerDefi(fictives, '2026-01-01')).join(' ')).toMatchInlineSnapshot(`"c17 c11 c24 c28 c15 c14 c8 c27 c10 c16 c4"`);
  });

  it('change chaque jour et utilise toutes les cartes sur un an', () => {
    const jours = Array.from({ length: 365 }, (_, i) => ajouterJours('2027-01-01', i));
    const tirages = jours.map((j) => ids(tirerDefi(cartes, j)));
    expect(new Set(tirages.map((t) => t.join())).size).toBe(365);
    const passages = cartes.map((c) => tirages.filter((t) => t.includes(c.id)).length);
    // Environ 40 passages par carte attendus ; on vérifie qu'aucune n'est oubliée ni favorisée.
    expect(Math.min(...passages)).toBeGreaterThan(15);
    expect(Math.max(...passages)).toBeLessThan(75);
  });
});

describe('reprise du défi', () => {
  it('retrouve la partie à partir des placements enregistrés', () => {
    const etat = { ...nouveauDefi(cartes, '2026-12-27'), placements: [0, 0, 0] };
    const partie = reprendreDefi(etat, cartes)!;
    expect([partie.reponses.length, partie.pioche.length, partie.frise.length]).toEqual([3, 7, 4]);
  });

  it('va au bout des 10 cartes même avec beaucoup d’erreurs', () => {
    const partie = reprendreDefi({ ...nouveauDefi(cartes, '2026-12-27'), placements: Array(10).fill(0) }, cartes)!;
    expect(partie.reponses.filter((r) => !r).length).toBeGreaterThan(3);
    expect(estTerminee(partie)).toBe(true);
  });

  it('signale une carte disparue du jeu', () => {
    const etat = nouveauDefi(cartes, '2026-12-27');
    expect(reprendreDefi(etat, cartes.filter((c) => c.id !== etat.cartes[5]))).toBeNull();
  });
});

it('le texte partagé montre le score sans révéler les cartes', () => {
  expect(textePartage('2026-12-27', [true, false, true])).toBe(
    'Chrono, défi du 27 décembre 2026\n🟩🟥🟩 2/3\nhttps://gclement76.github.io/Chrono/',
  );
});

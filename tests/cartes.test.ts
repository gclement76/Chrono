import { describe, expect, it } from 'vitest';
import { controlerCartes, THEMES } from '../scripts/controle-cartes.mjs';
import cartes from '../src/donnees/cartes.json';
import { THEMES as THEMES_JEU } from '../src/types';

const bonne = {
  id: 'exemple',
  titre: 'Un événement',
  annee: 1900,
  theme: 'histoire',
  difficulte: 1,
  anecdote: 'Une anecdote.',
  source: 'https://fr.wikipedia.org/',
};
const controler = (...liste: unknown[]) => controlerCartes(liste, 2026);

describe('contrôle des cartes', () => {
  it('le fichier du jeu ne contient aucun problème', () => {
    expect(controlerCartes(cartes)).toEqual([]);
  });

  it('connaît les mêmes thèmes que le jeu', () => {
    expect(THEMES).toEqual(Object.keys(THEMES_JEU));
  });

  it('accepte une carte correcte, y compris avant J.-C.', () => {
    expect(controler(bonne, { ...bonne, id: 'b', titre: 'Autre', annee: -44 })).toEqual([]);
  });

  it('repère un champ manquant, vide ou inconnu', () => {
    const { anecdote: _, ...sansAnecdote } = bonne;
    expect(controler(sansAnecdote)).toHaveLength(1);
    expect(controler({ ...bonne, titre: ' ' })).toHaveLength(1);
    expect(controler({ ...bonne, date: 1900 })).toHaveLength(1);
  });

  it.each([0, 1900.5, 2027, '1900', null])("refuse l'année %s", (annee) => {
    expect(controler({ ...bonne, annee }).join()).toContain('année invalide');
  });

  it.each([{ theme: 'cuisine' }, { difficulte: 4 }, { source: 'wikipedia' }])('refuse %o', (erreur) => {
    expect(controler({ ...bonne, ...erreur })).toHaveLength(1);
  });

  it('repère les doublons malgré les accents et les majuscules', () => {
    expect(controler(bonne, bonne)).toHaveLength(2);
    expect(controler(bonne, { ...bonne, id: 'b', titre: 'UN EVENEMENT' })).toHaveLength(1);
  });

  it('repère un titre qui révèle la date', () => {
    expect(controler({ ...bonne, titre: 'Jeux de 1900' })).toHaveLength(1);
    expect(controler({ ...bonne, annee: 79, titre: 'Éruption de 79' })).toHaveLength(1);
    expect(controler({ ...bonne, titre: 'Record en 9 s 58' })).toEqual([]);
  });
});

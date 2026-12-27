import { describe, expect, it } from 'vitest';
import { lireSauvegarde, sauvegardeVide } from '../src/stockage';

describe('sauvegarde', () => {
  it('repart de zéro si les données sont absentes ou abîmées', () => {
    for (const texte of [null, 'null', '{abc', '{"record":"dix","themes":["inconnu"]}']) {
      expect(lireSauvegarde(texte)).toEqual(sauvegardeVide());
    }
  });

  it('relit le record et les thèmes choisis', () => {
    expect(lireSauvegarde('{"record":7,"themes":["sport"]}')).toEqual({ version: 1, record: 7, themes: ['sport'], apparence: 'auto' });
  });
});

import { describe, expect, it } from 'vitest';
import { estTerminee, jouer, melanger, nouvellePartie, type Partie } from '../src/partie';
import { carte } from './outils';

const partie = (pioche: number[], vies = 3): Partie => ({
  frise: [carte(1900)],
  pioche: pioche.map((a) => carte(a)),
  vies,
  score: 0,
});

describe('partie libre', () => {
  it('commence avec une carte posée, 3 vies et un score nul', () => {
    const p = nouvellePartie([carte(1), carte(2), carte(3)]);
    expect([p.frise.length, p.pioche.length, p.vies, p.score]).toEqual([1, 2, 3, 0]);
  });

  it('une bonne réponse rapporte un point', () => {
    const r = jouer(partie([1950]), 1);
    expect([r.juste, r.partie.score, r.partie.vies]).toEqual([true, 1, 3]);
  });

  it('une erreur coûte une vie et la carte va au bon endroit', () => {
    const r = jouer(partie([1950]), 0);
    expect([r.juste, r.partie.score, r.partie.vies, r.emplacement]).toEqual([false, 0, 2, 1]);
    expect(r.partie.frise.map((c) => c.annee)).toEqual([1900, 1950]);
  });

  it("s'arrête à la troisième erreur", () => {
    let p = partie([1950, 1960, 1970, 1980]);
    for (let i = 0; i < 3; i++) {
      expect(estTerminee(p)).toBe(false);
      p = jouer(p, 0).partie;
    }
    expect(estTerminee(p)).toBe(true);
    expect(() => jouer(p, 0)).toThrow();
  });

  it("s'arrête quand la pioche est vide", () => {
    expect(estTerminee(jouer(partie([1950]), 1).partie)).toBe(true);
  });

  it('mélange sans perdre ni répéter de carte', () => {
    const liste = [1, 2, 3, 4, 5, 6];
    expect(melanger(liste).sort()).toEqual(liste);
  });
});

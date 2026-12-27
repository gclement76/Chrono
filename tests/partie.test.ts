import { describe, expect, it } from 'vitest';
import { estTerminee, jouer, melanger, nouvellePartie, preparer, SANS_LIMITE, VIES_DEPART } from '../src/partie';
import { carte } from './outils';

const partie = (pioche: number[], vies = VIES_DEPART) => preparer([carte(1900)], pioche.map((a) => carte(a)), vies);

describe('déroulement d’une partie', () => {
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
    expect([r.juste, r.partie.score, r.partie.vies, r.choisi, r.emplacement]).toEqual([false, 0, 2, 0, 1]);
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

  it('sans limite, on joue toutes les cartes malgré les erreurs', () => {
    let p = partie([1950, 1960, 1970, 1980, 1990], SANS_LIMITE);
    while (!estTerminee(p)) p = jouer(p, 0).partie;
    expect(p.reponses).toEqual([false, false, false, false, false]);
  });

  it("s'arrête quand la pioche est vide", () => {
    expect(estTerminee(jouer(partie([1950]), 1).partie)).toBe(true);
  });

  it('mélange sans perdre ni répéter de carte', () => {
    const liste = [1, 2, 3, 4, 5, 6];
    expect(melanger(liste).sort()).toEqual(liste);
  });
});

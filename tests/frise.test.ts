import { describe, expect, it } from 'vitest';
import { bonEmplacement, formaterAnnee, inserer, placementCorrect } from '../src/frise';
import { carte } from './outils';

const frise = [carte(-490), carte(1789), carte(1969)];

describe('placement sur la frise', () => {
  it("n'accepte que le bon emplacement", () => {
    const resultats = [0, 1, 2, 3].map((e) => placementCorrect(frise, carte(1900), e));
    expect(resultats).toEqual([false, false, true, false]);
  });

  it('gère les deux extrémités', () => {
    expect(placementCorrect(frise, carte(-3000), 0)).toBe(true);
    expect(placementCorrect(frise, carte(2020), 3)).toBe(true);
  });

  it('classe correctement les années avant J.-C.', () => {
    expect(placementCorrect(frise, carte(-44), 1)).toBe(true);
    expect(placementCorrect(frise, carte(-44), 0)).toBe(false);
  });

  it('accepte deux cartes de la même année dans les deux ordres', () => {
    const resultats = [0, 1, 2, 3].map((e) => placementCorrect(frise, carte(1789), e));
    expect(resultats).toEqual([false, true, true, false]);
  });

  it('trouve toujours un emplacement juste', () => {
    for (const annee of [-3000, -490, -44, 1789, 1900, 1969, 2020]) {
      expect(placementCorrect(frise, carte(annee), bonEmplacement(frise, carte(annee)))).toBe(true);
    }
  });

  it("insère sans modifier l'ancienne frise", () => {
    expect(inserer(frise, carte(843), 1).map((c) => c.annee)).toEqual([-490, 843, 1789, 1969]);
    expect(frise).toHaveLength(3);
  });

  it('affiche les années', () => {
    expect(formaterAnnee(-490)).toBe('490 av.\u00a0J.\u2011C.');
    expect(formaterAnnee(1789)).toBe('1789');
  });
});

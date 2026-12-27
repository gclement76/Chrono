import { expect, it } from 'vitest';
import cartes from '../src/donnees/cartes.json';

it('les identifiants sont uniques et les titres ne révèlent pas la date', () => {
  expect(new Set(cartes.map((c) => c.id)).size).toBe(cartes.length);
  for (const c of cartes) expect(c.titre).not.toContain(String(Math.abs(c.annee)));
});

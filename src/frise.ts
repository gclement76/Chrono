// Règles de placement sur la frise. Aucun affichage ici : c'est facile à tester.
import type { Carte } from './types';

/**
 * Indique si la carte peut aller à cet emplacement.
 * L'emplacement 0 est avant la première carte, 1 entre la 1re et la 2e, etc.
 * Les comparaisons sont larges (<=) : deux cartes de la même année
 * sont donc acceptées dans les deux ordres.
 */
export function placementCorrect(frise: Carte[], carte: Carte, emplacement: number): boolean {
  const avant = frise[emplacement - 1];
  const apres = frise[emplacement];
  return (!avant || avant.annee <= carte.annee) && (!apres || carte.annee <= apres.annee);
}

/** Trouve un emplacement juste pour la carte (après les cartes de la même année). */
export function bonEmplacement(frise: Carte[], carte: Carte): number {
  const index = frise.findIndex((c) => c.annee > carte.annee);
  return index === -1 ? frise.length : index;
}

/** Renvoie une nouvelle frise contenant la carte, sans modifier l'ancienne. */
export function inserer(frise: Carte[], carte: Carte, emplacement: number): Carte[] {
  return [...frise.slice(0, emplacement), carte, ...frise.slice(emplacement)];
}

/** Affiche une année. L’espace et le trait d’union insécables évitent de couper « J.-C. ».  */
export function formaterAnnee(annee: number): string {
  return annee < 0 ? `${-annee} av.\u00a0J.\u2011C.` : String(annee);
}

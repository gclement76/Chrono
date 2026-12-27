// Déroulement d'une partie libre : pioche, vies et score.
import { bonEmplacement, inserer, placementCorrect } from './frise';
import type { Carte } from './types';

export const VIES_DEPART = 3;

export interface Partie {
  frise: Carte[];
  /** Cartes restant à jouer ; la première est la carte en cours. */
  pioche: Carte[];
  vies: number;
  score: number;
}

export interface Resultat {
  partie: Partie;
  carte: Carte;
  juste: boolean;
  /** Position finale de la carte sur la frise. */
  emplacement: number;
}

/** Mélange une copie de la liste (méthode de Fisher-Yates). */
export function melanger<T>(liste: readonly T[], hasard: () => number = Math.random): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

/** Commence une partie : la première carte est posée, déjà datée. */
export function nouvellePartie(cartes: readonly Carte[], hasard: () => number = Math.random): Partie {
  if (cartes.length < 2) throw new Error('Il faut au moins 2 cartes pour jouer.');
  const [depart, ...pioche] = melanger(cartes, hasard);
  return { frise: [depart], pioche, vies: VIES_DEPART, score: 0 };
}

/** Joue la carte en cours. Une carte mal placée va au bon endroit et coûte une vie. */
export function jouer(partie: Partie, emplacement: number): Resultat {
  const [carte, ...pioche] = partie.pioche;
  if (!carte || partie.vies <= 0) throw new Error('La partie est terminée.');
  const juste = placementCorrect(partie.frise, carte, emplacement);
  const final = juste ? emplacement : bonEmplacement(partie.frise, carte);
  return {
    carte,
    juste,
    emplacement: final,
    partie: {
      frise: inserer(partie.frise, carte, final),
      pioche,
      vies: partie.vies - (juste ? 0 : 1),
      score: partie.score + (juste ? 1 : 0),
    },
  };
}

export function estTerminee(partie: Partie): boolean {
  return partie.vies <= 0 || partie.pioche.length === 0;
}

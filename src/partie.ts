// Déroulement d'une partie : pioche, vies et score. Commun à tous les modes.
import { bonEmplacement, inserer, placementCorrect } from './frise';
import type { Carte } from './types';

export const VIES_DEPART = 3;
/** Pour les modes où l'on joue toutes les cartes, quel que soit le nombre d'erreurs. */
export const SANS_LIMITE = Infinity;

export interface Partie {
  frise: Carte[];
  /** Cartes restant à jouer ; la première est la carte en cours. */
  pioche: Carte[];
  vies: number;
  score: number;
  /** Une case par carte jouée, dans l'ordre : true si elle était bien placée. */
  reponses: boolean[];
}

export interface Resultat {
  partie: Partie;
  carte: Carte;
  juste: boolean;
  /** Emplacement touché par le joueur. */
  choisi: number;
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

/** Prépare une partie avec des cartes déjà datées (les repères) et une pioche. */
export function preparer(reperes: readonly Carte[], pioche: readonly Carte[], vies: number): Partie {
  if (reperes.length === 0 || pioche.length === 0) throw new Error('Il faut au moins 2 cartes pour jouer.');
  const frise = [...reperes].sort((a, b) => a.annee - b.annee);
  return { frise, pioche: [...pioche], vies, score: 0, reponses: [] };
}

/** Partie libre : cartes mélangées, la première est posée, déjà datée. */
export function nouvellePartie(cartes: readonly Carte[], hasard: () => number = Math.random): Partie {
  const melangees = melanger(cartes, hasard);
  return preparer(melangees.slice(0, 1), melangees.slice(1), VIES_DEPART);
}

/** Joue la carte en cours. Une carte mal placée va au bon endroit et coûte une vie. */
export function jouer(partie: Partie, choisi: number): Resultat {
  const [carte, ...pioche] = partie.pioche;
  if (!carte || partie.vies <= 0) throw new Error('La partie est terminée.');
  const juste = placementCorrect(partie.frise, carte, choisi);
  const emplacement = juste ? choisi : bonEmplacement(partie.frise, carte);
  return {
    carte,
    juste,
    choisi,
    emplacement,
    partie: {
      frise: inserer(partie.frise, carte, emplacement),
      pioche,
      vies: partie.vies - (juste ? 0 : 1),
      score: partie.score + (juste ? 1 : 0),
      reponses: [...partie.reponses, juste],
    },
  };
}

export function estTerminee(partie: Partie): boolean {
  return partie.vies <= 0 || partie.pioche.length === 0;
}

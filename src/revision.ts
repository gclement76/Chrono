// Répétition espacée : une carte ratée revient après 1 jour, puis 3, 7 et 21 jours.
import { ajouterJours } from './jour';
import { melanger, preparer, SANS_LIMITE, type Partie } from './partie';
import type { Carte } from './types';

export const DELAIS = [1, 3, 7, 21];
const CARTES_PAR_SEANCE = 20;
/** Cartes déjà datées au départ : avec une seule, la réponse serait trop facile à deviner. */
const REPERES = 4;

export interface Suivi {
  /** Position dans DELAIS. */
  palier: number;
  /** Jour à partir duquel la carte est à revoir. */
  echeance: string;
}

export type Revisions = Record<string, Suivi>;

/** Une erreur, dans n'importe quel mode, ramène la carte à 1 jour. */
export function apresErreur(jour: string): Suivi {
  return { palier: 0, echeance: ajouterJours(jour, DELAIS[0]) };
}

/** Une réussite en révision passe au délai suivant ; le dernier (21 jours) se répète. */
export function apresReussite(suivi: Suivi, jour: string): Suivi {
  const palier = Math.min(suivi.palier + 1, DELAIS.length - 1);
  return { palier, echeance: ajouterJours(jour, DELAIS[palier]) };
}

/** Cartes à revoir ce jour-là, les plus en retard d'abord. */
export function cartesDues(cartes: readonly Carte[], revisions: Revisions, jour: string): Carte[] {
  return cartes
    .filter((c) => revisions[c.id] && revisions[c.id].echeance <= jour)
    .sort((a, b) => (revisions[a.id].echeance < revisions[b.id].echeance ? -1 : 1));
}

/** Date de la prochaine carte à revoir, ou null si aucune carte n'est suivie. */
export function prochaineEcheance(cartes: readonly Carte[], revisions: Revisions): string | null {
  const echeances = cartes.flatMap((c) => (revisions[c.id] ? [revisions[c.id].echeance] : []));
  return echeances.sort()[0] ?? null;
}

export function nouvelleRevision(
  cartes: readonly Carte[],
  revisions: Revisions,
  jour: string,
  hasard: () => number = Math.random,
): Partie {
  const dues = cartesDues(cartes, revisions, jour);
  const seance = dues.slice(0, CARTES_PAR_SEANCE);
  const autres = cartes.filter((c) => !dues.includes(c));
  // S'il ne reste aucune autre carte, une des cartes dues sert de repère et sera revue plus tard.
  const reperes = autres.length > 0 ? melanger(autres, hasard).slice(0, REPERES) : seance.splice(0, 1);
  return preparer(reperes, melanger(seance, hasard), SANS_LIMITE);
}

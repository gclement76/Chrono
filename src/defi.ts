// Défi du jour : même tirage pour tout le monde, une seule tentative.
import { formaterJour } from './jour';
import { jouer, preparer, SANS_LIMITE, type Partie } from './partie';
import type { Carte } from './types';

export const CARTES_DEFI = 10;
const ADRESSE = 'https://gclement76.github.io/Chrono/';

/** Ce qu'on enregistre : assez pour reprendre le défi exactement où il en était. */
export interface EtatDefi {
  jour: string;
  /** Identifiants tirés ; le premier est la carte de départ, déjà datée. */
  cartes: string[];
  /** Emplacements touchés, dans l'ordre. */
  placements: number[];
}

/** Transforme un texte en nombre, toujours le même pour le même texte (FNV-1a, puis brassage). */
function empreinte(texte: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < texte.length; i++) h = Math.imul(h ^ texte.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Tire les cartes d'un jour : 1 carte de départ + 10 à placer.
 * Chaque carte reçoit un numéro calculé à partir de la date, et on garde les plus petits.
 * Le tirage ne dépend donc ni du hasard, ni de l'ordre des cartes dans le fichier.
 */
export function tirerDefi(cartes: readonly Carte[], jour: string): Carte[] {
  return cartes
    .map((carte) => ({ carte, numero: empreinte(`${jour}/${carte.id}`) }))
    .sort((a, b) => a.numero - b.numero || (a.carte.id < b.carte.id ? -1 : 1))
    .slice(0, CARTES_DEFI + 1)
    .map(({ carte }) => carte);
}

export function nouveauDefi(cartes: readonly Carte[], jour: string): EtatDefi {
  return { jour, cartes: tirerDefi(cartes, jour).map((c) => c.id), placements: [] };
}

/** Reconstruit la partie en rejouant les placements. Renvoie null si une carte n'existe plus. */
export function reprendreDefi(etat: EtatDefi, cartes: readonly Carte[]): Partie | null {
  const tirees = etat.cartes.map((id) => cartes.find((c) => c.id === id));
  if (!tirees.every((c) => c !== undefined)) return null;
  const partie = preparer(tirees.slice(0, 1), tirees.slice(1), SANS_LIMITE);
  return etat.placements.reduce((p, placement) => jouer(p, placement).partie, partie);
}

/** Texte à partager : il ne révèle aucune carte. */
export function textePartage(jour: string, reponses: readonly boolean[]): string {
  const score = reponses.filter(Boolean).length;
  const carres = reponses.map((juste) => (juste ? '🟩' : '🟥')).join('');
  return `Chrono, défi du ${formaterJour(jour)}\n${carres} ${score}/${reponses.length}\n${ADRESSE}`;
}

import type { Carte } from '../src/types';

/** Fabrique une carte factice pour les tests. */
export function carte(annee: number, id = `carte-${annee}`): Carte {
  return { id, titre: id, annee, theme: 'histoire', difficulte: 1, anecdote: '', source: '' };
}

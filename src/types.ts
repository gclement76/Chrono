// Les formes de données partagées par tout le jeu.

export type Theme = 'histoire' | 'sciences' | 'arts' | 'cinema-musique' | 'sport';

export interface Carte {
  id: string;
  titre: string;
  /** Négative avant J.-C. (il n'existe pas d'année 0). */
  annee: number;
  theme: Theme;
  difficulte: 1 | 2 | 3;
  anecdote: string;
  source: string;
}

export const THEMES: Record<Theme, { nom: string; emoji: string }> = {
  histoire: { nom: 'Histoire', emoji: '🏛️' },
  sciences: { nom: 'Sciences et inventions', emoji: '🔬' },
  arts: { nom: 'Arts et littérature', emoji: '🎨' },
  'cinema-musique': { nom: 'Cinéma et musique', emoji: '🎬' },
  sport: { nom: 'Sport', emoji: '🏅' },
};

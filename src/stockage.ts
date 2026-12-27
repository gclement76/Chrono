// Sauvegarde dans le localStorage du navigateur.
// Si le stockage est bloqué (navigation privée stricte), le jeu continue sans sauvegarder.
import { THEMES, type Theme } from './types';

const CLE = 'chrono';

export type Apparence = 'auto' | 'clair' | 'sombre';

export interface Sauvegarde {
  version: 1;
  record: number;
  themes: Theme[];
  apparence: Apparence;
}

export function sauvegardeVide(): Sauvegarde {
  return { version: 1, record: 0, themes: Object.keys(THEMES) as Theme[], apparence: 'auto' };
}

/** Relit un texte enregistré, en remplaçant ce qui est abîmé par des valeurs sûres. */
export function lireSauvegarde(texte: string | null): Sauvegarde {
  const vide = sauvegardeVide();
  try {
    const brut = JSON.parse(texte ?? '{}') as Partial<Sauvegarde> | null;
    const record = brut?.record;
    const apparence = brut?.apparence;
    const themes = Array.isArray(brut?.themes) ? brut.themes.filter((t) => Object.hasOwn(THEMES, t)) : [];
    return {
      version: 1,
      record: typeof record === 'number' && Number.isInteger(record) && record >= 0 ? record : 0,
      themes: themes.length > 0 ? themes : vide.themes,
      apparence: apparence === 'clair' || apparence === 'sombre' ? apparence : 'auto',
    };
  } catch {
    return vide;
  }
}

export function charger(): Sauvegarde {
  try {
    return lireSauvegarde(localStorage.getItem(CLE));
  } catch {
    return sauvegardeVide();
  }
}

export function enregistrer(sauvegarde: Sauvegarde): void {
  try {
    localStorage.setItem(CLE, JSON.stringify(sauvegarde));
  } catch {
    // Stockage indisponible : on continue sans sauvegarder.
  }
}

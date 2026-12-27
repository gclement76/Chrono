// Sauvegarde dans le localStorage du navigateur, avec export et import.
// Si le stockage est bloqué (navigation privée stricte), le jeu continue sans sauvegarder.
import { CARTES_DEFI, type EtatDefi } from './defi';
import { estJour } from './jour';
import { DELAIS, type Revisions } from './revision';
import { THEMES, type Theme } from './types';

const CLE = 'chrono';

export type Apparence = 'auto' | 'clair' | 'sombre';

export interface Sauvegarde {
  version: 1;
  /** Meilleur score en partie libre. */
  record: number;
  themes: Theme[];
  apparence: Apparence;
  /** Parties terminées, tous modes confondus. */
  parties: number;
  jours: { dernier: string | null; serie: number; meilleure: number };
  cartes: Record<string, { vues: number; justes: number }>;
  revisions: Revisions;
  defi: EtatDefi | null;
}

export function sauvegardeVide(): Sauvegarde {
  return {
    version: 1,
    record: 0,
    themes: Object.keys(THEMES) as Theme[],
    apparence: 'auto',
    parties: 0,
    jours: { dernier: null, serie: 0, meilleure: 0 },
    cartes: {},
    revisions: {},
    defi: null,
  };
}

type Brut = Record<string, unknown>;
const estObjet = (v: unknown): v is Brut => typeof v === 'object' && v !== null && !Array.isArray(v);
const estCompte = (v: unknown): v is number => Number.isSafeInteger(v) && (v as number) >= 0;
const compte = (v: unknown): number => (estCompte(v) ? v : 0);

/** Garde seulement les entrées valides d'un objet « identifiant → valeur ». */
function filtrer<T>(brut: unknown, lire: (v: Brut) => T | null): Record<string, T> {
  if (!estObjet(brut)) return {};
  return Object.fromEntries(
    Object.entries(brut).flatMap(([id, v]) => {
      const lu = estObjet(v) ? lire(v) : null;
      return lu === null ? [] : [[id, lu]];
    }),
  );
}

function lireDefi(brut: unknown): EtatDefi | null {
  if (!estObjet(brut)) return null;
  const { jour, cartes, placements } = brut;
  if (!estJour(jour) || !Array.isArray(cartes) || !Array.isArray(placements)) return null;
  const cartesValides =
    cartes.length === CARTES_DEFI + 1 && cartes.every((c) => typeof c === 'string') && new Set(cartes).size === cartes.length;
  // Au n-ième placement, la frise contient n + 1 cartes, donc n + 2 emplacements.
  const placementsValides = placements.length <= CARTES_DEFI && placements.every((p, n) => estCompte(p) && p <= n + 1);
  return cartesValides && placementsValides ? { jour, cartes, placements } : null;
}

/** Reconstruit une sauvegarde sûre : ce qui manque ou est abîmé reprend sa valeur de départ. */
function nettoyer(brut: unknown): Sauvegarde {
  const vide = sauvegardeVide();
  if (!estObjet(brut)) return vide;
  const themes = Array.isArray(brut.themes) ? (Object.keys(THEMES) as Theme[]).filter((t) => (brut.themes as unknown[]).includes(t)) : [];
  const jours = estObjet(brut.jours) ? brut.jours : {};
  const serie = estJour(jours.dernier) ? compte(jours.serie) : 0;
  return {
    version: 1,
    record: compte(brut.record),
    themes: themes.length > 0 ? themes : vide.themes,
    apparence: brut.apparence === 'clair' || brut.apparence === 'sombre' ? brut.apparence : 'auto',
    parties: compte(brut.parties),
    jours: {
      dernier: estJour(jours.dernier) ? jours.dernier : null,
      serie,
      meilleure: Math.max(serie, compte(jours.meilleure)),
    },
    cartes: filtrer(brut.cartes, ({ vues, justes }) =>
      estCompte(vues) && estCompte(justes) && justes <= vues ? { vues, justes } : null,
    ),
    revisions: filtrer(brut.revisions, ({ palier, echeance }) =>
      estCompte(palier) && palier < DELAIS.length && estJour(echeance) ? { palier, echeance } : null,
    ),
    defi: lireDefi(brut.defi),
  };
}

/** Relit le texte enregistré dans le navigateur. */
export function lireSauvegarde(texte: string | null): Sauvegarde {
  try {
    return nettoyer(JSON.parse(texte ?? 'null'));
  } catch {
    return sauvegardeVide();
  }
}

/** Relit un fichier choisi par le joueur. Renvoie null si ce n'est pas une sauvegarde de Chrono. */
export function lireImport(texte: string): Sauvegarde | null {
  try {
    const brut: unknown = JSON.parse(texte);
    const reconnue = estObjet(brut) && brut.version === 1 && estCompte(brut.record) && Array.isArray(brut.themes);
    return reconnue ? nettoyer(brut) : null;
  } catch {
    return null;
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

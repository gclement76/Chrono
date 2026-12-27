// Met à jour la sauvegarde après chaque réponse et calcule les statistiques.
import { ajouterJours } from './jour';
import { apresErreur, apresReussite } from './revision';
import type { Sauvegarde } from './stockage';
import { THEMES, type Carte, type Theme } from './types';

export type Mode = 'libre' | 'defi' | 'revision';

export function noterReponse(s: Sauvegarde, carte: Carte, juste: boolean, mode: Mode, jour: string): void {
  const bilan = s.cartes[carte.id] ?? { vues: 0, justes: 0 };
  s.cartes[carte.id] = { vues: bilan.vues + 1, justes: bilan.justes + (juste ? 1 : 0) };

  // Une réussite ne compte pour la révision que dans ce mode : ailleurs, on ne change rien.
  const suivi = s.revisions[carte.id];
  if (!juste) s.revisions[carte.id] = apresErreur(jour);
  else if (mode === 'revision' && suivi) s.revisions[carte.id] = apresReussite(suivi, jour);

  noterJour(s, jour);
}

/** Un jour compte dans la série dès qu'une carte est placée. */
function noterJour(s: Sauvegarde, jour: string): void {
  const { dernier, serie, meilleure } = s.jours;
  if (dernier === jour) return;
  // Si l'horloge a reculé (voyage, réglage), la série est conservée telle quelle.
  const continue_ = dernier !== null && dernier >= ajouterJours(jour, -1);
  const nouvelle = !continue_ ? 1 : dernier > jour ? serie : serie + 1;
  s.jours = { dernier: jour, serie: nouvelle, meilleure: Math.max(meilleure, nouvelle) };
}

/** Série en cours : elle tient tant qu'on a joué aujourd'hui ou hier. */
export function serieActuelle(s: Sauvegarde, jour: string): number {
  return s.jours.dernier !== null && s.jours.dernier >= ajouterJours(jour, -1) ? s.jours.serie : 0;
}

export interface BilanTheme {
  theme: Theme;
  vues: number;
  justes: number;
}

export function bilanParTheme(s: Sauvegarde, cartes: readonly Carte[]): BilanTheme[] {
  return (Object.keys(THEMES) as Theme[]).map((theme) => {
    const bilans = cartes.filter((c) => c.theme === theme).flatMap((c) => s.cartes[c.id] ?? []);
    return {
      theme,
      vues: bilans.reduce((total, b) => total + b.vues, 0),
      justes: bilans.reduce((total, b) => total + b.justes, 0),
    };
  });
}

/** Cartes avec le plus d'erreurs ; à égalité, celles qu'on a le moins vues d'abord. */
export function plusRatees(s: Sauvegarde, cartes: readonly Carte[], nombre = 5) {
  return cartes
    .flatMap((carte) => {
      const b = s.cartes[carte.id];
      return b && b.vues > b.justes ? [{ carte, erreurs: b.vues - b.justes, vues: b.vues }] : [];
    })
    .sort((a, b) => b.erreurs - a.erreurs || a.vues - b.vues)
    .slice(0, nombre);
}

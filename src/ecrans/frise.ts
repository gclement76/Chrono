// Affichage d'une carte datée, commun au jeu et à l'écran de fin.
import { el } from '../dom';
import { formaterAnnee } from '../frise';
import type { Carte } from '../types';

export function carteDatee(carte: Carte, etat: '' | 'juste' | 'fausse' = ''): HTMLElement {
  return el(
    'li',
    { class: `carte-datee ${etat}`, 'data-theme': carte.theme },
    el('span', { class: 'annee' }, formaterAnnee(carte.annee)),
    el('span', { class: 'titre' }, carte.titre),
  );
}

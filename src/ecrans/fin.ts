// Écran de fin, commun à tous les modes : score, partage éventuel et frise complète.
import { el } from '../dom';
import type { Partie } from '../partie';
import { carteDatee } from './frise';

interface Options {
  titre: string;
  message: string;
  /** Texte à partager ; sans lui, pas de bouton. */
  partage?: string;
  rejouer?: () => void;
  accueil: () => void;
}

export function afficherFin(app: HTMLElement, partie: Partie, options: Options): void {
  const { titre, message, partage, rejouer, accueil } = options;
  app.replaceChildren(
    el(
      'div',
      { class: 'ecran fin' },
      el('h1', {}, titre),
      el('p', { class: 'score-final' }, el('strong', {}, String(partie.score)), ` sur ${partie.reponses.length} cartes jouées`),
      el('p', {}, message),
      partage !== undefined && blocPartage(partage),
      el(
        'div',
        { class: 'boutons' },
        rejouer && el('button', { class: 'principal', click: rejouer }, 'Rejouer'),
        el('button', { click: accueil }, 'Accueil'),
      ),
      el('h2', {}, 'Ta frise'),
      el('ol', { class: 'frise' }, ...partie.frise.map((carte) => carteDatee(carte))),
    ),
  );
  window.scrollTo(0, 0);
}

function blocPartage(texte: string): HTMLElement {
  const etat = el('p', { class: 'discret', 'aria-live': 'polite' });
  const apercu = el('textarea', { readonly: true, rows: '3', 'aria-label': 'Résultat à partager' });
  apercu.value = texte;

  async function partager(): Promise<void> {
    // Menu de partage du téléphone, sinon presse-papiers, sinon copie à la main.
    if (navigator.share) {
      try {
        await navigator.share({ text: texte });
        return;
      } catch (erreur) {
        if (erreur instanceof DOMException && erreur.name === 'AbortError') return; // partage annulé
      }
    }
    try {
      await navigator.clipboard.writeText(texte);
      etat.textContent = 'Résultat copié : colle-le où tu veux.';
    } catch {
      apercu.focus();
      apercu.select();
      etat.textContent = 'Copie le texte sélectionné ci-dessus.';
    }
  }

  return el('div', { class: 'partage' }, apercu, el('button', { class: 'principal', click: () => void partager() }, 'Partager'), etat);
}

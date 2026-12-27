// Écran de fin : score, record et frise complète.
import { el } from '../dom';
import { formaterAnnee } from '../frise';
import type { Partie } from '../partie';

interface Actions {
  rejouer: () => void;
  accueil: () => void;
}

export function afficherFin(app: HTMLElement, partie: Partie, ancienRecord: number, actions: Actions): void {
  const jouees = partie.frise.length - 1;
  const gagne = partie.vies > 0;
  const nouveauRecord = partie.score > ancienRecord;

  app.replaceChildren(
    el(
      'div',
      { class: 'ecran fin' },
      el('h1', {}, gagne ? 'Frise terminée !' : 'Partie terminée'),
      el('p', { class: 'score-final' }, el('strong', {}, String(partie.score)), ` sur ${jouees} cartes jouées`),
      el('p', {}, nouveauRecord ? 'Nouveau record !' : `Ton record reste à ${ancienRecord}.`),
      el(
        'div',
        { class: 'boutons' },
        el('button', { class: 'principal', click: actions.rejouer }, 'Rejouer'),
        el('button', { click: actions.accueil }, 'Accueil'),
      ),
      el('h2', {}, 'Ta frise'),
      el(
        'ol',
        { class: 'frise' },
        ...partie.frise.map((carte) =>
          el(
            'li',
            { class: 'carte-datee', 'data-theme': carte.theme },
            el('span', { class: 'annee' }, formaterAnnee(carte.annee)),
            el('span', { class: 'titre' }, carte.titre),
          ),
        ),
      ),
    ),
  );
  window.scrollTo(0, 0);
}

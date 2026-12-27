// Écran de jeu : la frise défile, la carte à placer reste visible en bas.
import { el } from '../dom';
import { formaterAnnee } from '../frise';
import { estTerminee, jouer, SANS_LIMITE, VIES_DEPART, type Partie, type Resultat } from '../partie';
import { THEMES } from '../types';
import { carteDatee } from './frise';

interface Actions {
  quitter: () => void;
  /** Appelée après chaque placement, pour tout enregistrer aussitôt. */
  repondre: (resultat: Resultat) => void;
  terminer: (partie: Partie) => void;
}

export function afficherPartie(app: HTMLElement, depart: Partie, actions: Actions): void {
  let partie = depart;
  const avecVies = depart.vies !== SANS_LIMITE;
  const total = depart.reponses.length + depart.pioche.length;

  const etat = avecVies ? el('span', { class: 'vies', role: 'img' }) : el('span');
  const score = el('span', { class: 'score' });
  const frise = el('ol', { class: 'frise', 'aria-label': 'Frise chronologique' });
  const panneau = el('section', { class: 'panneau', 'aria-live': 'polite' });

  // Quitter demande deux touches, pour éviter une sortie par erreur.
  const quitter = el('button', {
    class: 'discret quitter',
    click: () => {
      if (quitter.dataset.confirmer) actions.quitter();
      else {
        quitter.dataset.confirmer = 'oui';
        quitter.textContent = 'Vraiment quitter ?';
      }
    },
    blur: () => {
      delete quitter.dataset.confirmer;
      quitter.textContent = 'Quitter';
    },
  }, 'Quitter');

  function afficherEntete(recul = 0): void {
    if (avecVies) {
      etat.textContent = '♥'.repeat(partie.vies) + '♡'.repeat(VIES_DEPART - partie.vies);
      etat.setAttribute('aria-label', `Vies restantes : ${partie.vies} sur ${VIES_DEPART}`);
    } else {
      etat.textContent = `Carte ${partie.reponses.length + 1 - recul} sur ${total}`;
    }
    score.textContent = `Score ${partie.score}`;
  }

  /** Dessine la frise. Les emplacements n'apparaissent que si une carte attend. */
  function afficherFrise(resultat?: Resultat): void {
    const elements: HTMLElement[] = [];
    for (let i = 0; i <= partie.frise.length; i++) {
      if (!resultat) elements.push(emplacement(i));
      const carte = partie.frise[i];
      if (carte) elements.push(carteDatee(carte, resultat?.emplacement !== i ? '' : resultat.juste ? 'juste' : 'fausse'));
    }
    frise.replaceChildren(...elements);
  }

  function emplacement(index: number): HTMLElement {
    const avant = partie.frise[index - 1];
    const apres = partie.frise[index];
    const description = !avant
      ? `Placer avant ${apres.titre}`
      : !apres
        ? `Placer après ${avant.titre}`
        : `Placer entre ${avant.titre} et ${apres.titre}`;
    const texte = !avant ? 'Placer avant' : !apres ? 'Placer après' : 'Placer ici';
    return el('li', { class: 'emplacement' }, el('button', { 'aria-label': description, click: () => placer(index) }, texte));
  }

  function afficherCarteEnCours(): void {
    const carte = partie.pioche[0];
    panneau.className = 'panneau';
    panneau.dataset.theme = carte.theme;
    panneau.replaceChildren(
      el('p', { class: 'theme' }, `${THEMES[carte.theme].emoji} ${THEMES[carte.theme].nom}`),
      el('h2', {}, carte.titre),
      el('p', { class: 'discret' }, avecVies ? `Touche son emplacement sur la frise. Cartes restantes : ${partie.pioche.length}` : 'Touche son emplacement sur la frise.'),
    );
  }

  function afficherReponse({ carte, juste }: Resultat): void {
    const fini = estTerminee(partie);
    const suite = el(
      'button',
      { class: 'principal', click: () => (fini ? actions.terminer(partie) : carteSuivante()) },
      fini ? 'Voir le résultat' : 'Carte suivante',
    );
    panneau.className = `panneau ${juste ? 'juste' : 'fausse'}`;
    panneau.dataset.theme = carte.theme;
    panneau.replaceChildren(
      el('p', { class: 'verdict' }, juste ? '✓ Bien placée' : avecVies ? '✗ Mal placée, une vie en moins' : '✗ Mal placée'),
      el('h2', {}, el('span', { class: 'annee' }, formaterAnnee(carte.annee)), ` ${carte.titre}`),
      el('p', {}, carte.anecdote, ' ', el('a', { href: carte.source, target: '_blank', rel: 'noopener' }, 'Source')),
      suite,
    );
    suite.focus({ preventScroll: true });
  }

  function placer(index: number): void {
    const resultat = jouer(partie, index);
    partie = resultat.partie;
    actions.repondre(resultat);
    // Le numéro de la carte ne change qu'à la carte suivante ; les vies et le score, tout de suite.
    afficherEntete(avecVies ? 0 : 1);
    afficherFrise(resultat);
    afficherReponse(resultat);
    frise.querySelector('.juste, .fausse')?.scrollIntoView({ block: 'center' });
  }

  function carteSuivante(): void {
    // On garde à l'écran la zone de la dernière carte posée.
    const index = [...frise.children].findIndex((li) => li.matches('.juste, .fausse'));
    afficherEntete();
    afficherFrise();
    afficherCarteEnCours();
    frise.querySelectorAll('.carte-datee')[index]?.scrollIntoView({ block: 'center' });
  }

  app.replaceChildren(
    el('div', { class: 'ecran jeu' }, el('header', { class: 'entete' }, quitter, etat, score), frise, panneau),
  );
  afficherEntete();
  afficherFrise();
  afficherCarteEnCours();
}

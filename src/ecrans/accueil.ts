// Écran d'accueil : record, choix des thèmes et lancement d'une partie.
import { el } from '../dom';
import type { Apparence, Sauvegarde } from '../stockage';
import { THEMES, type Carte, type Theme } from '../types';

interface Actions {
  /** Appelée quand un réglage de la sauvegarde a changé. */
  changer: () => void;
  jouer: () => void;
}

const APPARENCES: Record<Apparence, string> = { auto: 'Auto', clair: 'Clair', sombre: 'Sombre' };

export function afficherAccueil(app: HTMLElement, cartes: Carte[], sauvegarde: Sauvegarde, actions: Actions): void {
  const total = el('p', { class: 'discret', 'aria-live': 'polite' });
  const jouer = el('button', { class: 'principal', click: actions.jouer }, 'Jouer');

  function actualiser(): void {
    const nombre = cartes.filter((c) => sauvegarde.themes.includes(c.theme)).length;
    total.textContent = nombre > 0 ? `${nombre} cartes dans la pioche` : 'Choisis au moins un thème.';
    jouer.disabled = nombre < 2;
  }

  const themes = (Object.keys(THEMES) as Theme[]).map((theme) => {
    const caseTheme = el('input', {
      type: 'checkbox',
      checked: sauvegarde.themes.includes(theme),
      change: () => {
        sauvegarde.themes = caseTheme.checked
          ? [...sauvegarde.themes, theme]
          : sauvegarde.themes.filter((t) => t !== theme);
        actions.changer();
        actualiser();
      },
    });
    return el(
      'label',
      { class: 'choix-theme', 'data-theme': theme },
      caseTheme,
      el('span', { 'aria-hidden': 'true' }, THEMES[theme].emoji),
      THEMES[theme].nom,
    );
  });

  const apparences = (Object.keys(APPARENCES) as Apparence[]).map((apparence) =>
    el(
      'label',
      {},
      el('input', {
        type: 'radio',
        name: 'apparence',
        checked: sauvegarde.apparence === apparence,
        change: () => {
          sauvegarde.apparence = apparence;
          actions.changer();
        },
      }),
      APPARENCES[apparence],
    ),
  );

  app.replaceChildren(
    el(
      'div',
      { class: 'ecran accueil' },
      el('header', {}, el('h1', {}, 'Chrono'), el('p', {}, 'Avant ou après ? Replace chaque carte sur la frise du temps.')),
      el('p', { class: 'record' }, 'Ton record ', el('strong', {}, String(sauvegarde.record))),
      el('fieldset', { class: 'themes' }, el('legend', {}, 'Thèmes'), ...themes),
      el('div', { class: 'lancer' }, total, jouer),
      el('p', { class: 'discret' }, 'Une carte bien placée vaut un point. À la troisième erreur, la partie est finie.'),
      el('fieldset', { class: 'apparence' }, el('legend', {}, 'Affichage'), ...apparences),
    ),
  );
  actualiser();
  window.scrollTo(0, 0);
}

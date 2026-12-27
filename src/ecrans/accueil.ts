// Écran d'accueil : les trois modes de jeu et le réglage de l'affichage.
import { CARTES_DEFI } from '../defi';
import { el } from '../dom';
import { ajouterJours, formaterJour } from '../jour';
import { serieActuelle } from '../progression';
import { cartesDues, prochaineEcheance } from '../revision';
import type { Apparence, Sauvegarde } from '../stockage';
import { THEMES, type Carte, type Theme } from '../types';

interface Actions {
  /** Appelée quand un réglage de la sauvegarde a changé. */
  changer: () => void;
  libre: () => void;
  defi: () => void;
  revision: () => void;
  statistiques: () => void;
}

const APPARENCES: Record<Apparence, string> = { auto: 'Auto', clair: 'Clair', sombre: 'Sombre' };

export function afficherAccueil(
  app: HTMLElement,
  cartes: Carte[],
  sauvegarde: Sauvegarde,
  jour: string,
  actions: Actions,
): void {
  const serie = serieActuelle(sauvegarde, jour);
  app.replaceChildren(
    el(
      'div',
      { class: 'ecran accueil' },
      el(
        'header',
        {},
        el('div', { class: 'ligne' }, el('h1', {}, 'Chrono'), el('button', { click: actions.statistiques }, 'Statistiques')),
        el('p', {}, 'Avant ou après ? Replace chaque carte sur la frise du temps.'),
        serie > 1 && el('p', { class: 'serie' }, `🔥 ${serie} jours de suite`),
      ),
      blocDefi(sauvegarde, jour, actions.defi),
      blocRevision(cartes, sauvegarde, jour, actions.revision),
      blocLibre(cartes, sauvegarde, actions),
      blocApparence(sauvegarde, actions.changer),
    ),
  );
  window.scrollTo(0, 0);
}

function blocDefi(sauvegarde: Sauvegarde, jour: string, jouer: () => void): HTMLElement {
  const faites = sauvegarde.defi?.jour === jour ? sauvegarde.defi.placements.length : 0;
  const [texte, bouton] =
    faites === 0
      ? [`Les mêmes ${CARTES_DEFI} cartes pour tout le monde, une seule tentative.`, 'Jouer le défi']
      : faites < CARTES_DEFI
        ? [`Défi commencé : ${faites} cartes placées sur ${CARTES_DEFI}.`, 'Reprendre le défi']
        : ['Défi du jour terminé. Reviens demain pour le prochain.', 'Voir mon résultat'];
  return el(
    'section',
    { class: 'bloc' },
    el('h2', {}, 'Défi du jour'),
    el('p', {}, texte),
    el('button', { class: faites < CARTES_DEFI ? 'principal' : '', click: jouer }, bouton),
  );
}

function blocRevision(cartes: Carte[], sauvegarde: Sauvegarde, jour: string, jouer: () => void): HTMLElement {
  const dues = cartesDues(cartes, sauvegarde.revisions, jour).length;
  const prochaine = prochaineEcheance(cartes, sauvegarde.revisions);
  const quand = prochaine === ajouterJours(jour, 1) ? 'demain' : prochaine && `le ${formaterJour(prochaine)}`;
  const texte =
    dues > 0
      ? `${dues} ${dues > 1 ? 'cartes' : 'carte'} à revoir aujourd’hui.`
      : quand
        ? `Rien à revoir aujourd’hui. Prochaine révision ${quand}.`
        : 'Les cartes que tu rates reviendront ici pour t’aider à les retenir.';
  return el(
    'section',
    { class: 'bloc' },
    el('h2', {}, 'Révision'),
    el('p', {}, texte),
    dues > 0 && el('button', { class: 'principal', click: jouer }, 'Réviser'),
  );
}

function blocLibre(cartes: Carte[], sauvegarde: Sauvegarde, actions: Actions): HTMLElement {
  const total = el('p', { class: 'discret', 'aria-live': 'polite' });
  const jouer = el('button', { class: 'principal', click: actions.libre }, 'Jouer');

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
      { class: 'choix-theme' },
      caseTheme,
      el('span', { 'aria-hidden': 'true' }, THEMES[theme].emoji),
      THEMES[theme].nom,
    );
  });

  actualiser();
  return el(
    'section',
    { class: 'bloc' },
    el('h2', {}, 'Partie libre'),
    el('p', {}, 'Un point par carte bien placée. À la troisième erreur, la partie est finie.'),
    el('p', { class: 'record' }, 'Ton record ', el('strong', {}, String(sauvegarde.record))),
    el('fieldset', {}, el('legend', {}, 'Thèmes'), ...themes),
    total,
    jouer,
  );
}

function blocApparence(sauvegarde: Sauvegarde, changer: () => void): HTMLElement {
  const choix = (Object.keys(APPARENCES) as Apparence[]).map((apparence) =>
    el(
      'label',
      {},
      el('input', {
        type: 'radio',
        name: 'apparence',
        checked: sauvegarde.apparence === apparence,
        change: () => {
          sauvegarde.apparence = apparence;
          changer();
        },
      }),
      APPARENCES[apparence],
    ),
  );
  return el('fieldset', { class: 'apparence' }, el('legend', {}, 'Affichage'), ...choix);
}

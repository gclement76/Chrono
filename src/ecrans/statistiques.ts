// Écran des statistiques, avec l'export et l'import de la progression.
import { el } from '../dom';
import { bilanParTheme, plusRatees, serieActuelle } from '../progression';
import { lireImport, type Sauvegarde } from '../stockage';
import { THEMES, type Carte } from '../types';

interface Actions {
  retour: () => void;
  importer: (sauvegarde: Sauvegarde) => void;
}

const jours = (n: number) => `${n} ${n > 1 ? 'jours' : 'jour'}`;

export function afficherStatistiques(
  app: HTMLElement,
  cartes: Carte[],
  sauvegarde: Sauvegarde,
  jour: string,
  actions: Actions,
): void {
  const chiffres: [string, string][] = [
    ['Parties terminées', String(sauvegarde.parties)],
    ['Record en partie libre', String(sauvegarde.record)],
    ['Série en cours', jours(serieActuelle(sauvegarde, jour))],
    ['Meilleure série', jours(sauvegarde.jours.meilleure)],
  ];
  const ratees = plusRatees(sauvegarde, cartes);

  app.replaceChildren(
    el(
      'div',
      { class: 'ecran stats' },
      el('div', { class: 'ligne' }, el('h1', {}, 'Statistiques'), el('button', { click: actions.retour }, 'Accueil')),
      el('dl', { class: 'chiffres' }, ...chiffres.map(([nom, valeur]) => el('div', {}, el('dt', {}, nom), el('dd', {}, valeur)))),
      el('section', { class: 'bloc' }, el('h2', {}, 'Réussite par thème'), ...jauges(sauvegarde, cartes)),
      el(
        'section',
        { class: 'bloc' },
        el('h2', {}, 'Cartes les plus ratées'),
        ratees.length === 0
          ? el('p', {}, 'Aucune erreur pour l’instant.')
          : el(
              'ol',
              { class: 'ratees' },
              ...ratees.map(({ carte, erreurs, vues }) =>
                el('li', {}, carte.titre, el('span', { class: 'discret' }, `Ratée ${erreurs} fois sur ${vues}`)),
              ),
            ),
      ),
      blocSauvegarde(sauvegarde, jour, actions.importer),
    ),
  );
  window.scrollTo(0, 0);
}

function jauges(sauvegarde: Sauvegarde, cartes: Carte[]): HTMLElement[] {
  return bilanParTheme(sauvegarde, cartes).map(({ theme, vues, justes }) => {
    const taux = vues > 0 ? Math.round((justes / vues) * 100) : 0;
    const remplissage = el('span');
    remplissage.style.width = `${taux}%`;
    return el(
      'div',
      { class: 'jauge' },
      el('span', {}, THEMES[theme].nom),
      el('span', { class: 'valeur' }, vues > 0 ? `${taux} %` : '–'),
      el('span', { class: 'piste', 'aria-hidden': 'true' }, remplissage),
      el('span', { class: 'discret' }, vues > 0 ? `${justes} sur ${vues}` : 'Aucune carte jouée'),
    );
  });
}

function blocSauvegarde(sauvegarde: Sauvegarde, jour: string, importer: Actions['importer']): HTMLElement {
  const etat = el('div', { class: 'etat-import', 'aria-live': 'polite' });

  function exporter(): void {
    const adresse = URL.createObjectURL(new Blob([JSON.stringify(sauvegarde, null, 2)], { type: 'application/json' }));
    el('a', { href: adresse, download: `chrono-progression-${jour}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(adresse), 10_000);
  }

  const fichier = el('input', {
    type: 'file',
    accept: '.json,application/json',
    hidden: true,
    change: () => void lire(),
  });

  async function lire(): Promise<void> {
    const choisi = fichier.files?.[0];
    if (!choisi) return;
    const nouvelle = lireImport(await choisi.text().catch(() => ''));
    fichier.value = ''; // permet de choisir à nouveau le même fichier
    if (!nouvelle) {
      etat.replaceChildren(el('p', {}, 'Ce fichier n’est pas une progression de Chrono. Rien n’a été modifié.'));
      return;
    }
    etat.replaceChildren(
      el(
        'p',
        {},
        `Ce fichier contient ${nouvelle.parties} parties et un record de ${nouvelle.record}. ` +
          'Il remplacera toute ta progression actuelle sur cet appareil.',
      ),
      el(
        'div',
        { class: 'boutons' },
        el('button', { class: 'principal', click: () => importer(nouvelle) }, 'Remplacer'),
        el('button', { click: () => etat.replaceChildren() }, 'Annuler'),
      ),
    );
  }

  return el(
    'section',
    { class: 'bloc' },
    el('h2', {}, 'Ma progression'),
    el('p', {}, 'Elle est enregistrée sur cet appareil seulement. Exporte-la pour la garder ou la passer sur un autre.'),
    el(
      'div',
      { class: 'deux-boutons' },
      el('button', { click: exporter }, 'Exporter'),
      el('button', { click: () => fichier.click() }, 'Importer'),
    ),
    fichier,
    etat,
  );
}

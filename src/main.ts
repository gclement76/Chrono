// Point d'entrée : passe d'un écran à l'autre et garde la sauvegarde à jour.
import './style.css';
import donnees from './donnees/cartes.json';
import { afficherAccueil } from './ecrans/accueil';
import { afficherFin } from './ecrans/fin';
import { afficherPartie } from './ecrans/partie';
import { nouvellePartie } from './partie';
import { charger, enregistrer } from './stockage';
import type { Carte } from './types';

const cartes = donnees as Carte[];
const app = document.querySelector<HTMLElement>('#app')!;
const sauvegarde = charger();

function appliquerApparence(): void {
  document.documentElement.dataset.apparence = sauvegarde.apparence;
}

function accueil(): void {
  afficherAccueil(app, cartes, sauvegarde, {
    changer: () => {
      enregistrer(sauvegarde);
      appliquerApparence();
    },
    jouer: () => {
      // Le bouton « retour » du téléphone ramènera à l'accueil au lieu de quitter le site.
      history.pushState({ ecran: 'partie' }, '');
      partieLibre();
    },
  });
}

function partieLibre(): void {
  const ancienRecord = sauvegarde.record;
  const choisies = cartes.filter((c) => sauvegarde.themes.includes(c.theme));
  afficherPartie(app, nouvellePartie(choisies), {
    quitter: () => history.back(),
    scoreChange: (score) => {
      if (score <= sauvegarde.record) return;
      sauvegarde.record = score;
      enregistrer(sauvegarde);
    },
    terminer: (partie) =>
      afficherFin(app, partie, ancienRecord, { rejouer: partieLibre, accueil: () => history.back() }),
  });
}

window.addEventListener('popstate', accueil);
appliquerApparence();
accueil();

// Point d'entrée : passe d'un écran à l'autre et garde la sauvegarde à jour.
import './style.css';
import { nouveauDefi, reprendreDefi, textePartage } from './defi';
import donnees from './donnees/cartes.json';
import { afficherAccueil } from './ecrans/accueil';
import { afficherFin } from './ecrans/fin';
import { afficherPartie } from './ecrans/partie';
import { afficherStatistiques } from './ecrans/statistiques';
import { aujourdhui, formaterJour } from './jour';
import { estTerminee, nouvellePartie, type Partie, type Resultat } from './partie';
import { noterReponse, type Mode } from './progression';
import { cartesDues, nouvelleRevision } from './revision';
import { charger, enregistrer, type Sauvegarde } from './stockage';
import type { Carte } from './types';

const cartes = donnees as Carte[];
const app = document.querySelector<HTMLElement>('#app')!;
let sauvegarde = charger();
let surAccueil = false;

function sauver(): void {
  enregistrer(sauvegarde);
  document.documentElement.dataset.apparence = sauvegarde.apparence;
}

// --- Navigation ---

/** Ouvre un écran. Le bouton « retour » du téléphone ramènera à l'accueil au lieu de quitter le site. */
function ouvrir(ecran: () => void): void {
  surAccueil = false;
  history.pushState(null, '');
  ecran();
}

const retour = () => history.back();

function accueil(): void {
  surAccueil = true;
  afficherAccueil(app, cartes, sauvegarde, aujourdhui(), {
    changer: sauver,
    libre: () => ouvrir(partieLibre),
    defi: () => ouvrir(defiDuJour),
    revision: () => ouvrir(revision),
    statistiques: () => ouvrir(statistiques),
  });
}

// --- Modes de jeu ---

function noter({ carte, juste }: Resultat, mode: Mode): void {
  noterReponse(sauvegarde, carte, juste, mode, aujourdhui());
}

function terminer(): void {
  sauvegarde.parties++;
  sauver();
}

function partieLibre(): void {
  const ancienRecord = sauvegarde.record;
  const choisies = cartes.filter((c) => sauvegarde.themes.includes(c.theme));
  afficherPartie(app, nouvellePartie(choisies), {
    quitter: retour,
    repondre: (resultat) => {
      noter(resultat, 'libre');
      sauvegarde.record = Math.max(sauvegarde.record, resultat.partie.score);
      if (estTerminee(resultat.partie)) terminer();
      sauver();
    },
    terminer: (partie) =>
      afficherFin(app, partie, {
        titre: partie.vies > 0 ? 'Frise terminée !' : 'Partie terminée',
        message: partie.score > ancienRecord ? 'Nouveau record !' : `Ton record reste à ${ancienRecord}.`,
        rejouer: partieLibre,
        accueil: retour,
      }),
  });
}

function defiDuJour(): void {
  const jour = aujourdhui();
  let etat = sauvegarde.defi?.jour === jour ? sauvegarde.defi : nouveauDefi(cartes, jour);
  let partie = reprendreDefi(etat, cartes);
  if (!partie) {
    etat = nouveauDefi(cartes, jour);
    partie = reprendreDefi(etat, cartes)!;
  }
  sauvegarde.defi = etat;
  sauver();

  if (estTerminee(partie)) return finDefi(jour, partie);
  afficherPartie(app, partie, {
    quitter: retour,
    repondre: (resultat) => {
      // Chaque placement est enregistré aussitôt : fermer la page ne donne pas de seconde chance.
      etat.placements.push(resultat.choisi);
      noter(resultat, 'defi');
      if (estTerminee(resultat.partie)) terminer();
      sauver();
    },
    terminer: (finale) => finDefi(jour, finale),
  });
}

function finDefi(jour: string, partie: Partie): void {
  afficherFin(app, partie, {
    titre: 'Défi du jour',
    message: `${formaterJour(jour)}. Un nouveau défi t’attend demain.`,
    partage: textePartage(jour, partie.reponses),
    accueil: retour,
  });
}

function revision(): void {
  afficherPartie(app, nouvelleRevision(cartes, sauvegarde.revisions, aujourdhui()), {
    quitter: retour,
    repondre: (resultat) => {
      noter(resultat, 'revision');
      if (estTerminee(resultat.partie)) terminer();
      sauver();
    },
    terminer: (partie) => {
      const ratees = partie.reponses.length - partie.score;
      const restantes = cartesDues(cartes, sauvegarde.revisions, aujourdhui()).length;
      afficherFin(app, partie, {
        titre: 'Révision terminée',
        message: ratees > 0 ? 'Les cartes ratées reviendront demain.' : 'Tout est juste : ces cartes reviendront plus tard.',
        rejouer: restantes > 0 ? revision : undefined,
        accueil: retour,
      });
    },
  });
}

function statistiques(): void {
  afficherStatistiques(app, cartes, sauvegarde, aujourdhui(), {
    retour,
    importer: (nouvelle: Sauvegarde) => {
      sauvegarde = nouvelle;
      sauver();
      statistiques();
    },
  });
}

// --- Démarrage ---

window.addEventListener('popstate', accueil);

// Au retour sur l'accueil (autre onglet, lendemain), on relit tout : le défi a pu changer.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !surAccueil) return;
  sauvegarde = charger();
  accueil();
});

document.documentElement.dataset.apparence = sauvegarde.apparence;
accueil();

// Jeu hors ligne : seulement sur le site publié, pour ne pas gêner le développement.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
    // Sans lui, le jeu marche quand même, mais il faut une connexion.
  });
}

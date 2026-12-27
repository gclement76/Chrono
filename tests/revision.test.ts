import { describe, expect, it } from 'vitest';
import { ajouterJours, aujourdhui, estJour } from '../src/jour';
import { apresErreur, apresReussite, cartesDues, nouvelleRevision, prochaineEcheance, type Revisions } from '../src/revision';
import { carte } from './outils';

const JOUR = '2026-12-27';
const cartes = [1000, 1200, 1400, 1600, 1800, 1900, 2000].map((a) => carte(a));

describe('dates', () => {
  it('passe les fins de mois, d’année et les années bissextiles', () => {
    expect(ajouterJours('2026-12-31', 1)).toBe('2027-01-01');
    expect(ajouterJours('2028-02-28', 1)).toBe('2028-02-29');
    expect(ajouterJours('2027-03-01', -1)).toBe('2027-02-28');
    expect(ajouterJours('2027-03-27', 2)).toBe('2027-03-29'); // changement d'heure
  });

  it("utilise l'heure locale", () => {
    expect(aujourdhui(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(aujourdhui(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
  });

  it('refuse les dates impossibles', () => {
    expect(['2026-02-30', '2026-13-01', '27/12/2026', '', null].some(estJour)).toBe(false);
  });
});

describe('répétition espacée', () => {
  it('une carte ratée revient après 1 jour, puis 3, 7 et 21 jours', () => {
    let jour = JOUR;
    let suivi = apresErreur(jour);
    const delais = [];
    for (let i = 0; i < 5; i++) {
      delais.push((Date.parse(suivi.echeance) - Date.parse(jour)) / 86_400_000);
      jour = suivi.echeance;
      suivi = apresReussite(suivi, jour);
    }
    expect(delais).toEqual([1, 3, 7, 21, 21]);
  });

  it('un nouvel échec la ramène à 1 jour', () => {
    expect(apresErreur(JOUR)).toEqual({ palier: 0, echeance: '2026-12-28' });
  });

  it('le délai part du jour où la carte est vraiment revue', () => {
    expect(apresReussite({ palier: 0, echeance: '2026-12-01' }, JOUR).echeance).toBe('2026-12-30');
  });

  const revisions: Revisions = {
    'carte-1000': { palier: 0, echeance: JOUR },
    'carte-1200': { palier: 1, echeance: '2026-12-20' },
    'carte-1400': { palier: 0, echeance: '2026-12-28' },
    'carte-inconnue': { palier: 0, echeance: '2026-01-01' },
  };

  it('ne propose que les cartes dues, les plus en retard d’abord', () => {
    expect(cartesDues(cartes, revisions, JOUR).map((c) => c.annee)).toEqual([1200, 1000]);
    expect(cartesDues(cartes, revisions, '2026-12-19')).toEqual([]);
    expect(prochaineEcheance(cartes, revisions)).toBe('2026-12-20');
    expect(prochaineEcheance(cartes, {})).toBeNull();
  });

  it('commence avec des repères triés qui ne sont pas des cartes à revoir', () => {
    const p = nouvelleRevision(cartes, revisions, JOUR);
    expect(p.pioche.map((c) => c.annee).sort()).toEqual([1000, 1200]);
    const reperes = p.frise.map((c) => c.annee);
    expect(reperes).toHaveLength(4);
    expect(reperes).toEqual([...reperes].sort((a, b) => a - b));
    expect(reperes).not.toContain(1000);
  });

  it('fonctionne même si toutes les cartes sont à revoir', () => {
    const toutes = Object.fromEntries(cartes.map((c) => [c.id, apresErreur('2026-01-01')]));
    const p = nouvelleRevision(cartes, toutes, JOUR);
    expect([p.frise.length, p.pioche.length]).toEqual([1, cartes.length - 1]);
  });
});

import { describe, expect, it } from 'vitest';
import { bilanParTheme, noterReponse, plusRatees, serieActuelle } from '../src/progression';
import { sauvegardeVide } from '../src/stockage';
import { carte } from './outils';

const a = carte(1000);
const b = carte(2000);

describe('après une réponse', () => {
  it('une erreur entre en révision dans tous les modes', () => {
    for (const mode of ['libre', 'defi', 'revision'] as const) {
      const s = sauvegardeVide();
      noterReponse(s, a, false, mode, '2026-12-27');
      expect(s.revisions[a.id]).toEqual({ palier: 0, echeance: '2026-12-28' });
    }
  });

  it('une réussite ne fait avancer la carte qu’en mode révision', () => {
    const s = sauvegardeVide();
    noterReponse(s, a, true, 'libre', '2026-12-27');
    expect(s.revisions).toEqual({});
    noterReponse(s, a, false, 'libre', '2026-12-27');
    noterReponse(s, a, true, 'libre', '2026-12-28');
    expect(s.revisions[a.id].palier).toBe(0);
    noterReponse(s, a, true, 'revision', '2026-12-28');
    expect(s.revisions[a.id]).toEqual({ palier: 1, echeance: '2026-12-31' });
  });
});

describe('série de jours', () => {
  const jouerLes = (...jours: string[]) => {
    const s = sauvegardeVide();
    for (const jour of jours) noterReponse(s, a, true, 'libre', jour);
    return s;
  };

  it('compte les jours consécutifs, une seule fois par jour', () => {
    expect(jouerLes('2026-12-30', '2026-12-31', '2026-12-31', '2027-01-01').jours.serie).toBe(3);
  });

  it('repart à 1 après un jour manqué, mais garde la meilleure série', () => {
    expect(jouerLes('2026-12-01', '2026-12-02', '2026-12-04').jours).toEqual({ dernier: '2026-12-04', serie: 1, meilleure: 2 });
  });

  it('tient jusqu’au lendemain, puis retombe à 0', () => {
    const s = jouerLes('2026-12-01', '2026-12-02');
    expect(['2026-12-02', '2026-12-03', '2026-12-04'].map((j) => serieActuelle(s, j))).toEqual([2, 2, 0]);
  });

  it('ne gonfle pas si l’horloge recule', () => {
    expect(jouerLes('2026-12-02', '2026-12-01', '2026-12-02').jours.serie).toBe(2);
  });
});

describe('statistiques', () => {
  const s = sauvegardeVide();
  noterReponse(s, a, false, 'libre', '2026-12-27');
  noterReponse(s, a, true, 'libre', '2026-12-27');
  noterReponse(s, b, true, 'libre', '2026-12-27');

  it('calcule la réussite par thème', () => {
    const bilans = bilanParTheme(s, [a, { ...b, theme: 'sport' }]);
    expect(bilans.find((x) => x.theme === 'histoire')).toMatchObject({ vues: 2, justes: 1 });
    expect(bilans.find((x) => x.theme === 'sport')).toMatchObject({ vues: 1, justes: 1 });
    expect(bilans.find((x) => x.theme === 'arts')).toMatchObject({ vues: 0, justes: 0 });
  });

  it('ne liste que des cartes ratées', () => {
    expect(plusRatees(s, [a, b])).toEqual([{ carte: a, erreurs: 1, vues: 2 }]);
  });
});

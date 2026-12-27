// Règles de contrôle des cartes. Renvoie une liste de problèmes, vide si tout va bien.
// Ces règles ne vérifient que la forme : l'exactitude des dates se vérifie sur la source.

export const THEMES = ['histoire', 'sciences', 'arts', 'cinema-musique', 'sport'];
const CHAMPS = ['id', 'titre', 'annee', 'theme', 'difficulte', 'anecdote', 'source'];
const TEXTES = ['id', 'titre', 'theme', 'anecdote', 'source'];

/** Met deux titres sous la même forme : sans accents, majuscules ni ponctuation. */
function simplifier(texte) {
  return texte
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function sourceValide(source) {
  try {
    return new URL(source).protocol === 'https:';
  } catch {
    return false;
  }
}

export function controlerCartes(cartes, anneeActuelle = new Date().getFullYear()) {
  if (!Array.isArray(cartes)) return ['Le fichier doit contenir une liste de cartes.'];
  const problemes = [];
  const dejaVus = { id: new Map(), titre: new Map() };

  cartes.forEach((carte, index) => {
    const nom = `Carte n° ${index + 1} (${carte?.id || 'sans id'})`;
    const signaler = (message) => problemes.push(`${nom} : ${message}`);
    if (typeof carte !== 'object' || carte === null) return signaler('ce n’est pas une carte');

    // Champs manquants, vides ou inconnus
    for (const champ of CHAMPS) if (!(champ in carte)) signaler(`champ « ${champ} » manquant`);
    for (const champ of Object.keys(carte)) if (!CHAMPS.includes(champ)) signaler(`champ inconnu « ${champ} »`);
    for (const champ of TEXTES) {
      if (champ in carte && (typeof carte[champ] !== 'string' || !carte[champ].trim())) {
        signaler(`« ${champ} » doit être un texte non vide`);
      }
    }

    // Valeurs autorisées
    const { id, titre, annee, theme, difficulte, source } = carte;
    if ('annee' in carte && (!Number.isInteger(annee) || annee === 0 || annee > anneeActuelle)) {
      signaler(`année invalide (${annee})`);
    }
    if ('theme' in carte && !THEMES.includes(theme)) signaler(`thème inconnu (${theme})`);
    if ('difficulte' in carte && ![1, 2, 3].includes(difficulte)) signaler(`difficulté invalide (${difficulte})`);
    if (typeof source === 'string' && source.trim() && !sourceValide(source)) {
      signaler('la source doit être une adresse https://');
    }

    if (typeof titre === 'string') {
      // Un nombre égal à l'année, ou tout nombre de 4 chiffres, donnerait la réponse.
      const nombres = titre.match(/\d+/g) ?? [];
      if (nombres.some((n) => n.length === 4 || Number(n) === Math.abs(annee))) {
        signaler('le titre semble révéler la date');
      }
    }

    // Doublons
    for (const [champ, cle] of [['id', id], ['titre', typeof titre === 'string' ? simplifier(titre) : '']]) {
      if (!cle) continue;
      if (dejaVus[champ].has(cle)) signaler(`même ${champ} que la carte n° ${dejaVus[champ].get(cle)}`);
      else dejaVus[champ].set(cle, index + 1);
    }
  });
  return problemes;
}

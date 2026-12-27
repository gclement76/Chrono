// Petit raccourci pour créer des éléments HTML.
// Les textes passent par « textContent », jamais par du HTML brut : c'est plus sûr.

type Enfant = Node | string | null | undefined | false;

export function el<K extends keyof HTMLElementTagNameMap>(
  balise: K,
  attributs: Record<string, string | boolean | (() => void)> = {},
  ...enfants: Enfant[]
): HTMLElementTagNameMap[K] {
  const noeud = document.createElement(balise);
  for (const [nom, valeur] of Object.entries(attributs)) {
    if (typeof valeur === 'function') noeud.addEventListener(nom, valeur);
    else if (valeur === true) noeud.setAttribute(nom, '');
    else if (valeur !== false) noeud.setAttribute(nom, valeur);
  }
  for (const enfant of enfants) if (enfant) noeud.append(enfant);
  return noeud;
}

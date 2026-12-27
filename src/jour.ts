// Les jours sont des textes « AAAA-MM-JJ », à l'heure locale du joueur.
// Sous cette forme, ils se comparent directement avec < et >.

export function aujourdhui(date: Date = new Date()): string {
  const deuxChiffres = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${deuxChiffres(date.getMonth() + 1)}-${deuxChiffres(date.getDate())}`;
}

export function ajouterJours(jour: string, nombre: number): string {
  // Calcul en temps universel : pas de surprise aux changements d'heure.
  const date = new Date(`${jour}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + nombre);
  return date.toISOString().slice(0, 10);
}

export function estJour(valeur: unknown): valeur is string {
  if (typeof valeur !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valeur)) return false;
  const date = new Date(`${valeur}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(valeur);
}

/** « 2026-12-27 » devient « 27 décembre 2026 ». */
export function formaterJour(jour: string): string {
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${jour}T00:00:00Z`));
}

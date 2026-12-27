// Service worker : un petit programme que le navigateur garde pour jouer hors ligne.
// Au moment du « build », vite.config.ts remplace les deux valeurs ci-dessous.
const VERSION = '__VERSION__';
const FICHIERS = __FICHIERS__;

const PREFIXE = 'chrono-';
const CACHE = PREFIXE + VERSION;
const ACCUEIL = './';
const ATTENTE_RESEAU = 3000;

// Installation : on télécharge tout le jeu d'un coup. Si un fichier manque, rien ne change.
self.addEventListener('install', (evenement) => {
  evenement.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

// Activation : on supprime les anciennes versions de Chrono.
// Les autres sites de gclement76.github.io partagent cet espace : on ne touche pas aux leurs.
self.addEventListener('activate', (evenement) => {
  evenement.waitUntil(
    caches
      .keys()
      .then((noms) => Promise.all(noms.filter((n) => n.startsWith(PREFIXE) && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (evenement) => {
  const { request } = evenement;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  evenement.respondWith(request.mode === 'navigate' ? page(request) : fichier(request));
});

/** Cherche une copie. « ignoreVary » : nos fichiers sont les mêmes pour tous, quels que soient les en-têtes. */
async function chercher(demande) {
  return (await caches.open(CACHE)).match(demande, { ignoreVary: true });
}

/** La page : version en ligne d'abord, pour avoir les mises à jour ; sinon, la copie gardée. */
async function page(request) {
  const copie = await chercher(ACCUEIL);
  if (!copie) return fetch(request);
  // Réseau absent, en erreur ou trop lent : on affiche la copie.
  const enLigne = fetch(request).then((reponse) => (reponse.ok ? reponse : copie), () => copie);
  const tropLent = new Promise((finir) => setTimeout(() => finir(copie), ATTENTE_RESEAU));
  return Promise.race([enLigne, tropLent]);
}

/** Les autres fichiers : la copie d'abord. Leur nom change à chaque version, elle est donc toujours juste. */
async function fichier(request) {
  return (await chercher(request)) ?? fetch(request);
}

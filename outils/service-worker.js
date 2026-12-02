// Service worker d'ÉPOQUES : garde le jeu en cache pour qu'il s'ouvre sans réseau.
// vite.config.ts ajoute en tête de ce fichier, à chaque build, les constantes
// CACHE (nom unique par build) et FICHIERS (tout ce que le jeu charge).

self.addEventListener("install", (evenement) => {
  evenement.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FICHIERS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (evenement) => {
  evenement.waitUntil(
    caches
      .keys()
      .then((noms) => Promise.all(noms.filter((nom) => nom.startsWith("epoques-") && nom !== CACHE).map((nom) => caches.delete(nom))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evenement) => {
  const requete = evenement.request;
  if (requete.method !== "GET" || new URL(requete.url).origin !== self.location.origin) return;

  // La page : le réseau d'abord, pour recevoir les mises à jour ; le cache quand il n'y a pas de réseau.
  if (requete.mode === "navigate") {
    evenement.respondWith(
      fetch(requete)
        .then((reponse) => {
          if (reponse.ok) {
            const copie = reponse.clone();
            caches.open(CACHE).then((cache) => cache.put("./", copie));
          }
          return reponse;
        })
        .catch(() => caches.match("./", { cacheName: CACHE, ignoreVary: true }).then((reponse) => reponse ?? Response.error())),
    );
    return;
  }

  // Le reste porte une empreinte dans son nom : ce qui est en cache est à jour.
  // ignoreVary : certains serveurs annoncent « Vary: Origin », et le script de la page, demandé
  // avec un en-tête Origin, ne retrouverait pas la copie mise en cache sans cet en-tête.
  evenement.respondWith(
    caches.match(requete, { cacheName: CACHE, ignoreVary: true }).then((reponse) => reponse ?? fetch(requete)),
  );
});

// Service worker d'ÉPOQUES : garde le jeu en cache pour qu'il s'ouvre sans réseau.
// vite.config.ts ajoute en tête de ce fichier, à chaque build, les constantes
// CACHE (nom unique par build) et FICHIERS (tout ce que le jeu charge).
//
// Règle à ne pas casser : la page et ses fichiers doivent toujours venir du même build.
// Le navigateur garde la page dix minutes dans son propre cache HTTP ; juste après une mise
// en ligne, il peut donc rendre l'ancienne page alors que ses fichiers n'existent plus.
// D'où les deux précautions ci-dessous : on contourne ce cache HTTP à chaque lecture de la page,
// et la copie hors-ligne n'est écrite qu'une fois, à l'installation, avec les fichiers du même build.

self.addEventListener("install", (evenement) => {
  evenement.waitUntil(
    caches
      .open(CACHE)
      // « reload » : on prend ces fichiers sur le serveur, pas dans le cache HTTP du navigateur.
      .then((cache) => cache.addAll(FICHIERS.map((fichier) => new Request(fichier, { cache: "reload" }))))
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

  // La page : le serveur d'abord (« no-cache » l'oblige à confirmer qu'elle est à jour),
  // la copie de l'installation quand il n'y a pas de réseau.
  if (requete.mode === "navigate") {
    evenement.respondWith(
      fetch(requete.url, { cache: "no-cache" }).catch(() =>
        caches.match("./", { cacheName: CACHE, ignoreVary: true }).then((reponse) => reponse ?? Response.error()),
      ),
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

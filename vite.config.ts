import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";

const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

/**
 * Écrit `sw.js` à la fin du build du jeu : le service worker de `outils/service-worker.js`,
 * précédé de la liste des fichiers à garder en cache. Le nom du cache change dès qu'un fichier change,
 * ce qui suffit au navigateur pour installer la nouvelle version.
 */
function serviceWorker(): Plugin {
  let pourLeJeu = false;
  return {
    name: "epoques-service-worker",
    apply: "build",
    enforce: "post",
    configResolved(config) {
      // `npm run simuler` passe aussi par ce fichier : pas de service worker pour les outils.
      pourLeJeu = !config.build.ssr;
    },
    generateBundle(_options, bundle) {
      if (!pourLeJeu) return;
      // La capture ne sert qu'à l'aperçu du lien partagé : le jeu ne l'affiche jamais.
      const publics = readdirSync(new URL("./public", import.meta.url)).filter((nom) => nom !== "capture.jpg");
      const fichiers = ["./", ...Object.keys(bundle).filter((nom) => nom !== "index.html"), ...publics]
        .filter((nom) => nom !== "sw.js")
        .sort();
      const empreinte = createHash("sha256");
      for (const nom of Object.keys(bundle).sort()) {
        const sortie = bundle[nom];
        empreinte.update(nom).update(sortie.type === "chunk" ? sortie.code : sortie.source);
      }
      const modele = readFileSync(new URL("./outils/service-worker.js", import.meta.url), "utf8");
      const cache = `epoques-${version}-${empreinte.update(modele).digest("hex").slice(0, 8)}`;
      this.emitFile({
        type: "asset",
        fileName: "sw.js",
        source: `const CACHE = ${JSON.stringify(cache)};\nconst FICHIERS = ${JSON.stringify(fichiers)};\n${modele}`,
      });
    },
  };
}

export default defineConfig({
  // Chemins relatifs : le même build fonctionne à la racine d'un domaine,
  // dans un sous-dossier (GitHub Pages) ou dans une archive (itch.io).
  base: "./",
  // Numéro de version affiché en bas de page, lu dans package.json.
  define: { __VERSION__: JSON.stringify(version) },
  // Pour `npm run simuler` : tout est regroupé dans un seul fichier que Node exécute tel quel.
  ssr: { noExternal: true },
  plugins: [serviceWorker()],
});

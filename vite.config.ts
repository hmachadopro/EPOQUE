import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

export default defineConfig({
  // Chemins relatifs : le même build fonctionne à la racine d'un domaine,
  // dans un sous-dossier (GitHub Pages) ou dans une archive (itch.io).
  base: "./",
  // Numéro de version affiché en bas de page, lu dans package.json.
  define: { __VERSION__: JSON.stringify(version) },
  // Pour `npm run simuler` : tout est regroupé dans un seul fichier que Node exécute tel quel.
  ssr: { noExternal: true },
});

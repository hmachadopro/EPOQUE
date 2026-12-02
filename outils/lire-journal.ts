/**
 * Imprime le journal des univers tel qu'un joueur le lirait, pour le relire d'un trait.
 * Lancer avec `npm run lire-journal`. Utilise la même graine fixe que le simulateur.
 */
import { MOMENTS } from "../src/contenu/fragments";
import { entreeUnivers, lireIdUnivers } from "../src/noyau/journalUnivers";
import { loisDe } from "../src/noyau/univers";

const GRAINE = 20261202;
const PROFONDEURS = [1, 2, 3, 4, 5, 6, 7, 8, 10, 11];
const PREFIXES: Record<string, string> = { noor: "noor> ", echo: "écho> " };

for (const profondeur of PROFONDEURS) {
  const lois = loisDe(GRAINE, profondeur).map((loi) => loi.nom).join(" ; ");
  console.log(`\n════ Profondeur ${profondeur} ════  (${lois})`);
  for (const moment of MOMENTS) {
    if (lireIdUnivers(`p${profondeur}:${moment}`) === null) continue;
    console.log(`  [${moment}]`);
    for (const ligne of entreeUnivers(GRAINE, profondeur, moment).lignes) {
      console.log(`    ${ligne.prefixe ?? PREFIXES[ligne.voix] ?? ""}${ligne.texte}`);
    }
  }
}

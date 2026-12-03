/**
 * Rapport d'équilibrage : joue une partie complète sans interface et imprime son déroulé.
 * Lancer avec `npm run simuler`. Le joueur simulé est décrit dans outils/partie.ts.
 */
import { ARBRE } from "../src/contenu/intuitions";
import { JOURNAL } from "../src/contenu/journal";
import { creerEtat } from "../src/noyau/etat";
import { duree, jouerPartie } from "./partie";

// Réglages facultatifs, par variables d'environnement :
//   PROFONDEUR=12       Profondeur à atteindre avant d'arrêter (4 par défaut)
//   HEURES=200          durée de jeu maximale (40 par défaut)
//   REMINISCENCES=1     le joueur dépense ses Échos en Réminiscences après chaque Descente
//   RESUME=1            n'imprime que les Descentes
//   GRAINE=123          graine de la partie, qui décide des lois de chaque univers (20261202 par défaut)
declare const process: { env: Record<string, string | undefined> };
const DUREE_MAX = Number(process.env.HEURES ?? 40) * 3600;
/** La simulation s'arrête quand le journal est lu et que cette Profondeur est atteinte. */
const PROFONDEUR_OBSERVEE = Number(process.env.PROFONDEUR ?? 4);
const RESUME = process.env.RESUME === "1";

// Graine fixe : le rapport est le même d'une exécution à l'autre.
const etat = creerEtat(Number(process.env.GRAINE ?? 20261202));
const lignes: string[] = [];

const { t, finJournal } = jouerPartie(etat, {
  dureeMax: DUREE_MAX,
  avecReminiscences: process.env.REMINISCENCES === "1",
  arreter: (etat, _t, finJournal) => finJournal !== null && etat.profondeur >= PROFONDEUR_OBSERVEE,
  noter: (t, texte) => {
    const ligne = `${duree(t)}  ${texte}`;
    // En résumé, on imprime au fil de l'eau : une longue simulation montre où elle en est.
    if (!RESUME) lignes.push(ligne);
    else if (texte.startsWith("DESCENTE") || texte.startsWith("RÉMINISC")) console.log(ligne);
  },
});

console.log(lignes.join("\n"));
console.log("");
console.log(`Histoire principale entièrement lue : ${finJournal === null ? "jamais" : `à ${duree(finJournal)}`}`);
console.log(`Fin de la simulation à ${duree(Math.min(t, DUREE_MAX))}`);
console.log(`Réentraînements : ${etat.reentrainements}`);
console.log(`Profondeur : ${etat.profondeur}`);
console.log(`Changements de paradigme dans cet univers : ${etat.changements} (${etat.paradigmes.toString()} Paradigmes)`);
console.log(`Arbre : ${etat.arbre.size} / ${ARBRE.length}`);
const principales = JOURNAL.filter((entree) => etat.journal.includes(entree.id)).length;
console.log(`Histoire principale : ${principales} / ${JOURNAL.length} entrées`);
console.log(`Entrées d'univers : ${etat.journal.length - principales}`);
const manquantes = JOURNAL.filter((entree) => !etat.journal.includes(entree.id)).map((entree) => entree.id);
if (manquantes.length > 0) console.log(`Entrées jamais vues : ${manquantes.join(", ")}`);

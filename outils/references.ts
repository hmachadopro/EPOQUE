/**
 * Fabrique les sauvegardes de référence de src/sauvegarde/references/ : `npm run references`.
 *
 * Ce sont de vraies parties, jouées par le joueur simulé de outils/partie.ts avec les règles de la
 * version 1.9.3 (format de sauvegarde 12), et arrêtées à cinq moments choisis. Elles servent de témoins
 * aux migrations à venir : une fois les règles changées, on ne pourra plus les refabriquer.
 * Ne relancer cette commande que pour ajouter un témoin, jamais après un changement de règle.
 */
import { REMINISCENCES } from "../src/contenu/reminiscences";
import { AUTOMATES } from "../src/noyau/automates";
import { acheterReminiscence, deviationDe, devier } from "../src/noyau/echos";
import { creerEtat, type EtatJeu } from "../src/noyau/etat";
import { serialiser } from "../src/sauvegarde/sauvegarde";
import { duree, jouerPartie } from "./partie";

declare const process: {
  getBuiltinModule(id: "node:fs"): {
    mkdirSync(chemin: string, options: { recursive: true }): void;
    writeFileSync(chemin: string, texte: string): void;
  };
};
const { mkdirSync, writeFileSync } = process.getBuiltinModule("node:fs");

const DOSSIER = "src/sauvegarde/references";
const GRAINE = 20261202;
/** Date fixe : les fichiers sont les mêmes d'une exécution à l'autre. */
const HORODATAGE = Date.UTC(2026, 11, 4, 12, 0, 0);
const DUREE_MAX = 40 * 3600;
const CYCLE_MIN_S = 120;

interface Temoin {
  fichier: string;
  /** Le moment où la partie est photographiée. */
  quand: (etat: EtatJeu) => boolean;
}

function allumerAutomates(etat: EtatJeu): void {
  for (const automate of AUTOMATES) {
    if (automate.debloque(etat)) etat.automates[automate.id] = true;
  }
}

function acheter(etat: EtatJeu, id: string): void {
  const reminiscence = REMINISCENCES.find((candidate) => candidate.id === id);
  if (reminiscence) acheterReminiscence(etat, reminiscence);
}

/** Joue une partie et écrit chaque témoin la première fois que son moment arrive. */
function jouer(temoins: Temoin[], chaqueSeconde: (etat: EtatJeu) => void): void {
  const etat = creerEtat(GRAINE);
  const restants = [...temoins];
  jouerPartie(etat, {
    dureeMax: DUREE_MAX,
    noter: () => {},
    arreter: (_etat, t) => {
      allumerAutomates(etat);
      chaqueSeconde(etat);
      // Jamais dans les secondes qui suivent une réinitialisation : le témoin doit montrer une partie qui tourne.
      while (restants.length > 0 && etat.dureeCycle >= CYCLE_MIN_S && restants[0].quand(etat)) {
        const temoin = restants.shift()!;
        writeFileSync(`${DOSSIER}/${temoin.fichier}`, `${JSON.stringify(serialiser(etat, HORODATAGE), null, 1)}\n`);
        console.log(`${duree(t)}  ${temoin.fichier}`);
      }
      return restants.length === 0;
    },
  });
  for (const temoin of restants) console.log(`JAMAIS ATTEINT  ${temoin.fichier}`);
}

mkdirSync(DOSSIER, { recursive: true });

// Première partie : aucune Réminiscence, une déviation payée à la Profondeur 2.
jouer(
  [
    { fichier: "1-premiere-ere.json", quand: (etat) => etat.changements === 0 && etat.reentrainements >= 6 },
    { fichier: "2-soixante-paradigmes.json", quand: (etat) => etat.profondeur === 0 && etat.paradigmes.gte(60) },
    {
      fichier: "4-profondeur-3-deviation.json",
      quand: (etat) => etat.profondeur === 3 && etat.changements >= 1 && deviationDe(etat, 3) === 1,
    },
  ],
  (etat) => {
    if (etat.profondeur === 2 && deviationDe(etat, 3) === 0) devier(etat);
  },
);

// Seconde partie : Héritage dès le premier Écho, Veille au troisième, et le choix de rester à la Profondeur 5.
jouer(
  [
    {
      fichier: "3-profondeur-3-heritage-veille.json",
      quand: (etat) => etat.profondeur === 3 && etat.changements >= 1 && etat.reminiscences["veille"] === 1,
    },
    { fichier: "5-profondeur-6-apres-rester.json", quand: (etat) => etat.profondeur === 6 && etat.reentrainements >= 6 },
  ],
  (etat) => {
    if (etat.profondeur >= 1) acheter(etat, "heritage");
    if (etat.profondeur >= 3) acheter(etat, "veille");
    // Le joueur simulé descend dans la seconde où l'univers est prêt : on note le choix de rester à sa place.
    if (etat.profondeur === 5) etat.stats.finVue = true;
  },
);

import Decimal from "break_eternity.js";
import { AMELIORATIONS } from "../contenu/ameliorations";
import { generateursEnJeu } from "./catalogue";
import { RECHERCHES } from "../contenu/recherches";
import { acheterRecherche, deployer, deploiementVisible } from "./deploiement";
import { avancer, entrainer } from "./actions";
import { acheterAmelioration, peutAcheterAmelioration } from "./ameliorations";
import { type EtatJeu, quantite } from "./etat";
import { acheter, coutSuivant, estVisible, productionUnitaire } from "./materiel";

export interface ProfilJoueur {
  /** Clics par seconde pendant la phase active. */
  clicsParSeconde: number;
  /** Durée de la phase active au début de chaque cycle, en secondes. Ensuite, le joueur ne fait plus qu'acheter. */
  dureeClics: number;
}

export const JOUEUR_MOYEN: ProfilJoueur = { clicsParSeconde: 3, dureeClics: 600 };

/**
 * Joue une seconde de partie avec un joueur simple : il clique s'il est en phase active,
 * achète toute amélioration abordable, puis le générateur le plus rentable (prix / production),
 * en économisant s'il n'en a pas encore les moyens.
 * `secondeDuCycle` commence à 1.
 */
export function jouerUneSeconde(etat: EtatJeu, secondeDuCycle: number, profil: ProfilJoueur = JOUEUR_MOYEN): void {
  avancer(etat, 1);
  if (secondeDuCycle <= profil.dureeClics) {
    for (let c = 0; c < profil.clicsParSeconde; c++) entrainer(etat);
  }

  for (const amelioration of AMELIORATIONS) {
    if (peutAcheterAmelioration(etat, amelioration)) acheterAmelioration(etat, amelioration);
  }

  // Acte III : il met GRAINE en ligne dès que possible et mène toute recherche abordable.
  deployer(etat);
  for (const recherche of RECHERCHES) acheterRecherche(etat, recherche);
  // Tant que la mise en ligne est proposée mais pas faite, il économise pour elle.
  if (deploiementVisible(etat) && !etat.deploye) return;

  // Tant que le meilleur achat est abordable, on l'achète ; sinon on attend la seconde suivante.
  for (let achats = 0; achats < 1000; achats++) {
    let meilleur = null;
    let meilleurRatio: Decimal | null = null;
    for (const gen of generateursEnJeu(etat)) {
      if (!estVisible(etat, gen)) continue;
      const ratio = coutSuivant(gen, quantite(etat, gen.id), etat).div(productionUnitaire(etat, gen));
      if (meilleurRatio === null || ratio.lt(meilleurRatio)) {
        meilleur = gen;
        meilleurRatio = ratio;
      }
    }
    if (!meilleur || !acheter(etat, meilleur)) break;
  }
}

export interface OptionsSimulation extends Partial<ProfilJoueur> {
  /** Calcul cumulé à atteindre. */
  objectif: Decimal | number;
  /** Abandon au-delà de cette durée de jeu, en secondes. */
  dureeMax: number;
}

/**
 * Joue un cycle sans interface jusqu'à atteindre `objectif` de Calcul cumulé.
 * Retourne le temps de jeu en secondes, ou `null` si l'objectif n'est pas atteint.
 */
export function simuler(etat: EtatJeu, options: OptionsSimulation): number | null {
  const profil: ProfilJoueur = {
    clicsParSeconde: options.clicsParSeconde ?? JOUEUR_MOYEN.clicsParSeconde,
    dureeClics: options.dureeClics ?? JOUEUR_MOYEN.dureeClics,
  };
  for (let t = 1; t <= options.dureeMax; t++) {
    jouerUneSeconde(etat, t, profil);
    if (etat.calculTotal.gte(options.objectif)) return t;
  }
  return null;
}

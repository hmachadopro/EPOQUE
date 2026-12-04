import type { EtatJeu } from "./etat";
import { ERE_MIN_S } from "./paradigme";
import { CYCLE_MIN_S } from "./prestige";

/**
 * Pour les tests seulement : amène le cycle et l'ère à leur durée minimale, pour que les réinitialisations
 * soient permises sans faire tourner le jeu. Retourne la même partie, pour s'écrire `reentrainer(pret(etat))`.
 */
export function pret(etat: EtatJeu): EtatJeu {
  etat.dureeCycle = Math.max(etat.dureeCycle, CYCLE_MIN_S);
  etat.dureeEre = Math.max(etat.dureeEre, ERE_MIN_S);
  return etat;
}

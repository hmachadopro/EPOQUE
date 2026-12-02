import { peutDescendre } from "./descente";
import type { EtatJeu } from "./etat";

/**
 * Une fin possible : à partir de la Profondeur 5, quand l'univers suivant est prêt,
 * GRAINE peut choisir de rester au lieu de descendre. C'est un épilogue, pas un arrêt :
 * rien n'est effacé, et la Descente reste proposée ensuite. Le jeu n'a toujours pas de fin.
 */

/** Profondeur à partir de laquelle rester devient possible : après les cinq univers écrits à la main. */
export const PROFONDEUR_FIN = 5;

export function finVisible(etat: EtatJeu): boolean {
  return etat.profondeur >= PROFONDEUR_FIN;
}

export function peutRester(etat: EtatJeu): boolean {
  return finVisible(etat) && peutDescendre(etat);
}

/** Note que le joueur a choisi de rester. Retourne `false` sans rien changer si ce n'est pas possible. */
export function rester(etat: EtatJeu): boolean {
  if (!peutRester(etat)) return false;
  etat.stats.finVue = true;
  return true;
}

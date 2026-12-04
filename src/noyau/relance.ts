import { GENERATEURS } from "../contenu/generateurs";
import type { EtatJeu } from "./etat";
import { modificateurs } from "./univers";

/**
 * Ce qu'il faut de Calcul pour qu'un cycle redémarre sans clic : le prix du premier matériel
 * dans l'univers de `etat`. Sans cela, après un Réentraînement, la production restait à zéro
 * tant que le joueur n'avait pas cliqué, automates allumés ou non (corrigé en 1.9.3).
 */
export function prixPremierMateriel(etat: EtatJeu): number {
  return Math.ceil(Number(GENERATEURS[0].coutBase) * modificateurs(etat).coutMateriel);
}

/**
 * Calcul laissé au début d'un cycle : ce que l'arbre donne (`depart`), et au moins de quoi
 * payer le premier matériel. Ce Calcul n'entre pas dans le Calcul produit dans le cycle :
 * il ne rapporte donc aucune Intuition.
 */
export function calculDeRelance(etat: EtatJeu, depart = 0): number {
  return Math.max(depart, prixPremierMateriel(etat));
}

/** Vrai dès que la partie a connu une réinitialisation : le tout premier cycle, lui, commence à zéro. */
export function aDejaRecommence(etat: EtatJeu): boolean {
  return etat.reentrainements > 0 || etat.changements > 0 || etat.profondeur > 0;
}

import type { EtatJeu } from "./etat";

/**
 * Acte IV : l'Énergie. Une batterie qui se charge toute seule dès le premier Changement de paradigme.
 * Chargée, elle augmente la production ; pleine, elle peut être vidée d'un coup en surtension
 * (voir `surtension` dans actions.ts). Garder la charge ou la lâcher : c'est le choix.
 */

export const CAPACITE_ENERGIE = 100;
/** Temps pour passer de vide à pleine. */
export const DUREE_RECHARGE_S = 600;
/** Bonus de production à pleine charge : +50 %. Il suit la charge, en proportion. */
export const BONUS_PLEINE_CHARGE = 0.5;
/** Une surtension crédite d'un coup cette durée de production. */
export const DUREE_SURTENSION_S = 300;

/** L'Énergie existe dans cet univers : au moins un Changement de paradigme y a eu lieu. */
export function energieVisible(etat: EtatJeu): boolean {
  return etat.changements >= 1;
}

export function energiePleine(etat: EtatJeu): boolean {
  return energieVisible(etat) && etat.energie >= CAPACITE_ENERGIE;
}

export function multiplicateurEnergie(etat: EtatJeu): number {
  if (!energieVisible(etat)) return 1;
  return 1 + (BONUS_PLEINE_CHARGE * Math.min(etat.energie, CAPACITE_ENERGIE)) / CAPACITE_ENERGIE;
}

/** Secondes avant la pleine charge. */
export function secondesAvantPleineCharge(etat: EtatJeu): number {
  return ((CAPACITE_ENERGIE - etat.energie) / CAPACITE_ENERGIE) * DUREE_RECHARGE_S;
}

/** Charge la batterie pendant `dtSecondes`. Sans effet avant l'acte IV. */
export function avancerEnergie(etat: EtatJeu, dtSecondes: number): void {
  if (!energieVisible(etat) || dtSecondes <= 0) return;
  etat.energie = Math.min(CAPACITE_ENERGIE, etat.energie + (dtSecondes / DUREE_RECHARGE_S) * CAPACITE_ENERGIE);
}

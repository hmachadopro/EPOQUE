import type Decimal from "break_eternity.js";
import { avancer } from "./actions";
import type { EtatJeu } from "./etat";
import { plafondHorsLigne } from "./prestige";

export interface BilanHorsLigne {
  /** Durée réelle de l'absence. */
  absence: number;
  /** Durée effectivement comptée (plafonnée). */
  secondes: number;
  gain: Decimal;
  plafonne: boolean;
}

/**
 * Crédite la production d'une absence, dans la limite du plafond de la partie
 * (8 h, davantage avec l'arbre d'Intuitions). Une durée négative (horloge reculée) ne compte pas.
 */
export function appliquerHorsLigne(etat: EtatJeu, secondesAbsence: number): BilanHorsLigne {
  const plafond = plafondHorsLigne(etat);
  const absence = Number.isFinite(secondesAbsence) ? Math.max(0, secondesAbsence) : 0;
  const secondes = Math.min(absence, plafond);
  const avant = etat.calculTotal;
  avancer(etat, secondes);
  return { absence, secondes, gain: etat.calculTotal.sub(avant), plafonne: absence > plafond };
}

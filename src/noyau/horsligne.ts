import type Decimal from "break_eternity.js";
import { avancer } from "./actions";
import { agirAutomates } from "./automates";
import { aVeille } from "./echos";
import type { EtatJeu } from "./etat";
import { plafondHorsLigne } from "./prestige";

export interface BilanHorsLigne {
  /** Durée réelle de l'absence. */
  absence: number;
  /** Durée effectivement comptée (plafonnée). */
  secondes: number;
  gain: Decimal;
  plafonne: boolean;
  /** Réentraînements faits par les automates pendant l'absence (Réminiscence « Veille »). */
  reentrainements: number;
}

/** Avec la Veille, l'absence est rejouée par tranches : les automates passent après chacune. */
const TRANCHES_MAX = 120;
const TRANCHE_MIN_S = 60;

/**
 * Crédite la production d'une absence, dans la limite du plafond de la partie
 * (8 h, davantage avec l'arbre d'Intuitions). Une durée négative (horloge reculée) ne compte pas.
 */
export function appliquerHorsLigne(etat: EtatJeu, secondesAbsence: number): BilanHorsLigne {
  const plafond = plafondHorsLigne(etat);
  const absence = Number.isFinite(secondesAbsence) ? Math.max(0, secondesAbsence) : 0;
  const secondes = Math.min(absence, plafond);
  // Le gain se lit sur le Calcul produit de toute la partie : le cumul du cycle peut repartir de zéro
  // si un automate réentraîne pendant l'absence.
  const avant = etat.stats.calculProduit;
  const reentrainementsAvant = etat.stats.reentrainements;

  if (aVeille(etat) && secondes >= TRANCHE_MIN_S) {
    const tranches = Math.min(TRANCHES_MAX, Math.floor(secondes / TRANCHE_MIN_S));
    for (let i = 0; i < tranches; i++) {
      avancer(etat, secondes / tranches);
      agirAutomates(etat);
    }
  } else {
    avancer(etat, secondes);
  }

  return {
    absence,
    secondes,
    gain: etat.stats.calculProduit.sub(avant),
    plafonne: absence > plafond,
    reentrainements: etat.stats.reentrainements - reentrainementsAvant,
  };
}

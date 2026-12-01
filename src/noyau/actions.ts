import Decimal from "break_eternity.js";
import { multiplicateurClic, partClicProduction } from "./ameliorations";
import { type EtatJeu, gagner } from "./etat";
import { productionParSeconde } from "./materiel";
import { multiplicateurClicPrestige } from "./prestige";

/** Calcul gagné par clic : une base multipliée, plus une part de la production par seconde. */
export function valeurClic(etat: EtatJeu): Decimal {
  const base = new Decimal(multiplicateurClic(etat) * multiplicateurClicPrestige(etat));
  const part = partClicProduction(etat);
  return part > 0 ? base.add(productionParSeconde(etat).mul(part)) : base;
}

/** Un clic = un pas de gradient. */
export function entrainer(etat: EtatJeu): void {
  gagner(etat, valeurClic(etat));
}

/** Fait avancer le jeu de `dtSecondes` de temps réel (peut être grand : onglet en arrière-plan). */
export function avancer(etat: EtatJeu, dtSecondes: number): void {
  if (dtSecondes <= 0) return;
  gagner(etat, productionParSeconde(etat).mul(dtSecondes));
}

/** Perte d'entraînement affichée, purement décorative : part de ln(100) et décroît avec le Calcul total. */
export function perte(etat: EtatJeu): number {
  const depart = Math.log(100);
  return depart / (1 + etat.calculTotal.add(1).log10().toNumber());
}

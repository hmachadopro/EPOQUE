import Decimal from "break_eternity.js";
import { multiplicateurClic, partClicProduction } from "./ameliorations";
import { avancerDeploiement } from "./deploiement";
import { avancerEnergie, CAPACITE_ENERGIE, DUREE_SURTENSION_S, energiePleine, energieVisible } from "./energie";
import { type EtatJeu, gagner } from "./etat";
import { DUREE_DEBUT_VIF_S, productionParSeconde } from "./materiel";
import { partClicParadigme } from "./paradigme";
import { multiplicateurClicPrestige } from "./prestige";
import { multiplicateurTheoremes } from "./theoremes";
import { modificateurs } from "./univers";

const PAS_LONG_S = 10;
const PAS_MAX = 200;

/** Calcul gagné par clic : une base multipliée, plus une part de la production par seconde. */
export function valeurClic(etat: EtatJeu): Decimal {
  // Loi « les mains sont liées » : le clic ne sert qu'à lancer la machine.
  if (modificateurs(etat).mainsLiees > 0 && productionParSeconde(etat).gt(0)) return new Decimal(0);
  const base = new Decimal(multiplicateurClic(etat) * multiplicateurClicPrestige(etat)).mul(
    multiplicateurTheoremes(etat, "clic"),
  );
  // Une part de la production par seconde : améliorations, architecture Diffusion, loi de l'univers.
  const part = partClicParadigme(etat).add(partClicProduction(etat)).add(modificateurs(etat).clicSecondes);
  return part.gt(0) ? base.add(productionParSeconde(etat).mul(part)) : base;
}

/** Un clic = un pas de gradient. */
export function entrainer(etat: EtatJeu): void {
  etat.stats.clics += 1;
  gagner(etat, valeurClic(etat));
}

/** Fait avancer le jeu de `dtSecondes` de temps réel (peut être grand : onglet en arrière-plan). */
export function avancer(etat: EtatJeu, dtSecondes: number): void {
  if (dtSecondes <= 0) return;
  etat.stats.tempsDeJeu += dtSecondes;
  // En ligne, les Données montent pendant l'absence et font monter la production avec elles :
  // on découpe les longues durées pour que le calcul hors-ligne reste proche du jeu en direct.
  // Même raison pour l'architecture Récurrence, dont le bonus monte avec la durée du cycle.
  // Et pour ce qui change en cours de route : la batterie qui se charge, le début de cycle qui s'achève.
  const evolutif =
    etat.deploye ||
    etat.architecture === "recurrence" ||
    (energieVisible(etat) && etat.energie < CAPACITE_ENERGIE) ||
    (modificateurs(etat).debutsVifs > 0 && etat.dureeCycle < DUREE_DEBUT_VIF_S);
  const pas = evolutif && dtSecondes > PAS_LONG_S ? Math.min(PAS_MAX, Math.ceil(dtSecondes / PAS_LONG_S)) : 1;
  const duree = dtSecondes / pas;
  for (let i = 0; i < pas; i++) {
    gagner(etat, productionParSeconde(etat).mul(duree));
    avancerDeploiement(etat, duree);
    avancerEnergie(etat, duree);
    etat.dureeCycle += duree;
  }
}

/**
 * Surtension : vide une batterie pleine et crédite d'un coup cinq minutes de production.
 * Retourne `false` sans rien changer si la batterie n'est pas pleine.
 */
export function surtension(etat: EtatJeu): boolean {
  if (!energiePleine(etat)) return false;
  // La production est lue avant de vider : la pleine charge compte dans la décharge.
  gagner(etat, productionParSeconde(etat).mul(DUREE_SURTENSION_S));
  etat.energie = 0;
  return true;
}

/** Perte d'entraînement affichée, purement décorative : part de ln(100) et décroît avec le Calcul total. */
export function perte(etat: EtatJeu): number {
  const depart = Math.log(100);
  return depart / (1 + etat.calculTotal.add(1).log10().toNumber());
}

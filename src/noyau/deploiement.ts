import Decimal from "break_eternity.js";
import { type EffetRecherche, type Recherche, RECHERCHES } from "../contenu/recherches";
import { type Generateur, rangSubstrat } from "../contenu/generateurs";
import { generateursEnJeu } from "./catalogue";
import { facteurChoix } from "./dilemmes";
import { type EtatJeu, quantite } from "./etat";
import { multiplicateurTheoremes } from "./theoremes";
import { modificateurs } from "./univers";

/**
 * Acte III : GRAINE est mise en ligne.
 * - Les Données s'accumulent selon le matériel lourd possédé, et multiplient la production.
 * - Elles se dépensent en Recherche (ce qui fait baisser ce multiplicateur : c'est un arbitrage).
 * - La Confiance monte avec le temps passé en ligne et ouvre des subventions permanentes.
 */

/** Un quart du Calcul d'un premier cycle : la mise en ligne se décide dès le deuxième. */
export const COUT_DEPLOIEMENT = 250_000;

/** Données par seconde et par exemplaire : seul le matériel lourd sert des utilisateurs. */
const DONNEES_PAR_GENERATEUR: Record<string, number> = {
  "centre-donnees": 0.1,
  "ferme-orbitale": 0.3,
  "essaim-dyson": 0.9,
  "cerveau-matriochka": 2.7,
};
const DONNEES_DERNIER_FIXE = 2.7;

/** Une unité de Confiance par minute en ligne, avant bonus de Recherche. */
const CONFIANCE_PAR_SECONDE = 1 / 60;

/** Chaque subvention multiplie la production par ce facteur. */
export const FACTEUR_SUBVENTION = 1.25;
const SEUILS_SUBVENTION = [5, 15, 30, 60, 120];

// --- Mise en ligne ---

/** Le panneau apparaît après le premier Réentraînement, dès qu'un centre de données tourne. */
export function deploiementVisible(etat: EtatJeu): boolean {
  return etat.deploye || (etat.reentrainements >= 1 && quantite(etat, "centre-donnees") >= 1);
}

export function peutDeployer(etat: EtatJeu): boolean {
  return !etat.deploye && deploiementVisible(etat) && etat.calcul.gte(COUT_DEPLOIEMENT);
}

/** Met GRAINE en ligne, une fois pour toutes : le déploiement survit aux Réentraînements. */
export function deployer(etat: EtatJeu): boolean {
  if (!peutDeployer(etat)) return false;
  etat.calcul = etat.calcul.sub(COUT_DEPLOIEMENT);
  etat.deploye = true;
  return true;
}

// --- Recherche ---

export function possedeRecherche(etat: EtatJeu, recherche: Recherche): boolean {
  return etat.recherches.has(recherche.id);
}

export function peutAcheterRecherche(etat: EtatJeu, recherche: Recherche): boolean {
  return etat.deploye && !possedeRecherche(etat, recherche) && etat.donnees.gte(recherche.cout);
}

export function acheterRecherche(etat: EtatJeu, recherche: Recherche): boolean {
  if (!peutAcheterRecherche(etat, recherche)) return false;
  etat.donnees = etat.donnees.sub(recherche.cout);
  etat.recherches.add(recherche.id);
  return true;
}

/** Produit des facteurs des recherches possédées pour un type d'effet. */
function facteurRecherche(etat: EtatJeu, type: EffetRecherche["type"]): number {
  let facteur = 1;
  for (const recherche of RECHERCHES) {
    if (recherche.effet.type === type && possedeRecherche(etat, recherche)) facteur *= recherche.effet.facteur;
  }
  return facteur;
}

/** Bonus sur les Intuitions gagnées au Réentraînement (Distillation). */
export function multiplicateurIntuitions(etat: EtatJeu): number {
  return facteurRecherche(etat, "intuitions") * facteurChoix(etat, "intuitions");
}

// --- Données ---

/** Données par seconde fournies par un exemplaire : rien pour le petit matériel, ×3 par rang pour les substrats. */
function donneesParExemplaire(gen: Generateur): Decimal {
  const rang = rangSubstrat(gen.id);
  if (rang !== null) return new Decimal(DONNEES_DERNIER_FIXE).mul(Decimal.pow(3, rang));
  return new Decimal(DONNEES_PAR_GENERATEUR[gen.id] ?? 0);
}

export function donneesParSeconde(etat: EtatJeu): Decimal {
  if (!etat.deploye) return new Decimal(0);
  let base = new Decimal(0);
  for (const gen of generateursEnJeu(etat)) {
    const possedes = quantite(etat, gen.id);
    if (possedes > 0) base = base.add(donneesParExemplaire(gen).mul(possedes));
  }
  return base
    .mul(facteurRecherche(etat, "donnees") * facteurChoix(etat, "donnees"))
    .mul(multiplicateurTheoremes(etat, "donnees"))
    .mul(modificateurs(etat).donnees);
}

/**
 * Ce que les Données détenues apportent à la production :
 * +50 % chaque fois qu'elles sont multipliées par 10 (×1 sans Données, ×2,5 à 1 000, ×4 à un million).
 */
export function multiplicateurDonnees(etat: EtatJeu): number {
  return 1 + 0.5 * etat.donnees.add(1).log10().toNumber();
}

// --- Confiance et subventions ---

export function confianceParSeconde(etat: EtatJeu): number {
  if (!etat.deploye) return 0;
  return (
    CONFIANCE_PAR_SECONDE *
    facteurRecherche(etat, "confiance") *
    facteurChoix(etat, "confiance") *
    modificateurs(etat).confiance
  );
}

/** Seuil de Confiance de la n-ième subvention (n à partir de 0) : 5, 15, 30, 60, 120, puis le double à chaque fois. */
export function seuilSubvention(n: number): number {
  if (n < SEUILS_SUBVENTION.length) return SEUILS_SUBVENTION[n];
  return SEUILS_SUBVENTION[SEUILS_SUBVENTION.length - 1] * 2 ** (n - SEUILS_SUBVENTION.length + 1);
}

export function subventionsObtenues(etat: EtatJeu): number {
  let n = 0;
  while (etat.confiance >= seuilSubvention(n)) n++;
  return n;
}

export function prochaineSubvention(etat: EtatJeu): number {
  return seuilSubvention(subventionsObtenues(etat));
}

// --- Effet d'ensemble sur la production ---

export function multiplicateurProductionDeploiement(etat: EtatJeu): Decimal {
  if (!etat.deploye) return new Decimal(1);
  return new Decimal(multiplicateurDonnees(etat))
    .mul(FACTEUR_SUBVENTION ** subventionsObtenues(etat))
    .mul(facteurRecherche(etat, "production") * facteurChoix(etat, "production"));
}

/** Fait avancer Données et Confiance de `dtSecondes`. Sans effet tant que GRAINE n'est pas en ligne. */
export function avancerDeploiement(etat: EtatJeu, dtSecondes: number): void {
  if (!etat.deploye || dtSecondes <= 0) return;
  // Loi « les données s'érodent » : une part des Données détenues se perd, avant la collecte du pas.
  const erosion = modificateurs(etat).erosionDonnees;
  if (erosion > 0) etat.donnees = etat.donnees.mul(Math.exp(-erosion * dtSecondes));
  etat.donnees = etat.donnees.add(donneesParSeconde(etat).mul(dtSecondes));
  etat.confiance += confianceParSeconde(etat) * dtSecondes;
}

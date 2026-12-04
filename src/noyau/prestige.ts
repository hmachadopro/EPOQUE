import Decimal from "break_eternity.js";
import { ARBRE, type EffetNoeud, type Noeud } from "../contenu/intuitions";
import { multiplicateurIntuitions } from "./deploiement";
import type { EtatJeu } from "./etat";
import { multiplicateurIntuitionsParadigme } from "./paradigme";
import { calculDeRelance } from "./relance";
import { acheterTheoremes } from "./theoremes";
import { modificateurs } from "./univers";

/**
 * Calcul cumulé dans le cycle pour gagner la première Intuition.
 * Réglé par simulation : un joueur simple l'atteint en 35 minutes environ (voir equilibrage.test.ts).
 * Il valait 10^7, soit une heure, jusqu'à la 1.1.0 : la demi-heure sans nouveauté avant le premier
 * Réentraînement faisait décrocher.
 */
export const SEUIL_REENTRAINEMENT = 1e6;

const PLAFOND_HORS_LIGNE_BASE_S = 8 * 3600;

/**
 * Durée minimale d'un cycle avant de pouvoir réentraîner, pour le bouton comme pour la Réentraîneuse.
 * Sans elle, l'arbre étant gardé, enchaîner des cycles de quelques secondes deviendrait la meilleure stratégie.
 */
export const CYCLE_MIN_S = 60;

// --- Réentraînement ---

/** Calcul cumulé demandé pour la première Intuition. */
export function seuilReentrainement(): number {
  return SEUIL_REENTRAINEMENT;
}

/** Bonus sur les Intuitions gagnées : Recherche (Distillation), architecture (Diffusion). */
function bonusIntuitions(etat: EtatJeu): Decimal {
  return multiplicateurIntuitionsParadigme(etat).mul(multiplicateurIntuitions(etat));
}

/**
 * Intuitions gagnées si on réentraîne maintenant : ⌊√(Calcul cumulé / seuil) × bonus⌋.
 * Le bonus de Recherche (Distillation) vaut pour tous les Réentraînements de l'ère.
 */
export function intuitionsAGagner(etat: EtatJeu): Decimal {
  return etat.calculTotal.div(seuilReentrainement()).sqrt().mul(bonusIntuitions(etat)).floor();
}

/** Calcul cumulé à atteindre pour gagner une Intuition de plus. */
export function calculPourProchaineIntuition(etat: EtatJeu): Decimal {
  const racine = intuitionsAGagner(etat).add(1).div(bonusIntuitions(etat));
  return racine.mul(racine).mul(seuilReentrainement());
}

/** Secondes de cycle qu'il faut encore attendre avant de pouvoir réentraîner (0 si le plancher est passé). */
export function attenteReentrainement(etat: EtatJeu): number {
  return Math.max(0, Math.ceil(CYCLE_MIN_S - etat.dureeCycle));
}

export function peutReentrainer(etat: EtatJeu): boolean {
  return intuitionsAGagner(etat).gte(1) && attenteReentrainement(etat) === 0;
}

/**
 * Efface le cycle (Calcul, matériel, améliorations) contre des Intuitions. Demande un cycle d'au moins 60 s.
 * Tout le reste est conservé : la table complète est dans contenu/resets.ts, vérifiée par un test.
 * Le cycle repart avec de quoi payer le premier matériel (voir relance.ts).
 */
export function reentrainer(etat: EtatJeu): boolean {
  if (!peutReentrainer(etat)) return false;
  const gain = intuitionsAGagner(etat);

  etat.intuitions = etat.intuitions.add(gain);
  etat.intuitionsTotales = etat.intuitionsTotales.add(gain);
  etat.reentrainements += 1;
  etat.stats.reentrainements += 1;

  etat.calcul = new Decimal(calculDeRelance(etat, calculDeDepart(etat)));
  etat.calculTotal = new Decimal(0);
  etat.materiel = {};
  etat.ameliorations = new Set();
  // Les Données et les Recherches durent toute l'ère : rien ne se refait deux fois dans une ère.
  etat.dureeCycle = 0;
  return true;
}

// --- Arbre d'Intuitions ---

export function possedeNoeud(etat: EtatJeu, noeud: Noeud): boolean {
  return etat.arbre.has(noeud.id);
}

/** Tous les prérequis sont acquis (le nœud lui-même peut l'être aussi). */
export function prerequisRemplis(etat: EtatJeu, noeud: Noeud): boolean {
  return noeud.prerequis.every((id) => etat.arbre.has(id));
}

export function peutAcheterNoeud(etat: EtatJeu, noeud: Noeud): boolean {
  return !possedeNoeud(etat, noeud) && prerequisRemplis(etat, noeud) && etat.intuitions.gte(noeud.cout);
}

export function acheterNoeud(etat: EtatJeu, noeud: Noeud): boolean {
  if (!peutAcheterNoeud(etat, noeud)) return false;
  etat.intuitions = etat.intuitions.sub(noeud.cout);
  etat.arbre.add(noeud.id);
  return true;
}

/**
 * Bouton « Tout dépenser » : les éléments de l'arbre dans l'ordre du catalogue, puis les Théorèmes.
 * Retourne le nombre d'achats.
 */
export function depenserIntuitions(etat: EtatJeu): number {
  let achats = 0;
  for (const noeud of ARBRE) if (acheterNoeud(etat, noeud)) achats++;
  return achats + acheterTheoremes(etat);
}

// --- Effets de l'arbre, lus par le reste du noyau ---

function* effetsActifs(etat: EtatJeu): Generator<EffetNoeud> {
  for (const noeud of ARBRE) {
    if (possedeNoeud(etat, noeud)) yield noeud.effet;
  }
}

export function multiplicateurProductionPrestige(etat: EtatJeu): Decimal {
  let facteur = new Decimal(1);
  for (const effet of effetsActifs(etat)) {
    if (effet.type === "production") facteur = facteur.mul(effet.facteur);
    if (effet.type === "production-racine-intuitions") {
      facteur = facteur.mul(etat.intuitionsTotales.sqrt().mul(effet.part).add(1));
    }
  }
  return facteur;
}

export function multiplicateurClicPrestige(etat: EtatJeu): number {
  let facteur = 1;
  for (const effet of effetsActifs(etat)) {
    if (effet.type === "clic") facteur *= effet.facteur;
  }
  return facteur;
}

/** Durée maximale de progression hors-ligne, en secondes. */
export function plafondHorsLigne(etat: EtatJeu): number {
  let plafond = PLAFOND_HORS_LIGNE_BASE_S;
  for (const effet of effetsActifs(etat)) {
    if (effet.type === "hors-ligne") plafond = Math.max(plafond, effet.heures * 3600);
  }
  return plafond;
}

/** Ce par quoi chaque palier de quantité multiplie la production (2 sans l'arbre). */
export function basePaliers(etat: EtatJeu): number {
  return basePaliersArbre(etat) + modificateurs(etat).basePaliers;
}

function basePaliersArbre(etat: EtatJeu): number {
  let base = 2;
  for (const effet of effetsActifs(etat)) {
    if (effet.type === "paliers") base = Math.max(base, effet.base);
  }
  return base;
}

export function calculDeDepart(etat: EtatJeu): number {
  let depart = 0;
  for (const effet of effetsActifs(etat)) {
    if (effet.type === "depart") depart += effet.calcul;
  }
  return depart;
}

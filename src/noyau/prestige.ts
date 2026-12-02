import Decimal from "break_eternity.js";
import { ARBRE, type EffetNoeud, type Noeud } from "../contenu/intuitions";
import { multiplicateurIntuitions } from "./deploiement";
import type { EtatJeu } from "./etat";
import { multiplicateurIntuitionsParadigme } from "./paradigme";
import { modificateurs } from "./univers";

/**
 * Calcul cumulé dans le cycle pour gagner la première Intuition.
 * Réglé par simulation : un joueur simple l'atteint en 35 minutes environ (voir equilibrage.test.ts).
 * Il valait 10^7, soit une heure, jusqu'à la 1.1.0 : la demi-heure sans nouveauté avant le premier
 * Réentraînement faisait décrocher.
 */
export const SEUIL_REENTRAINEMENT = 1e6;

const PLAFOND_HORS_LIGNE_BASE_S = 8 * 3600;

// --- Réentraînement ---

/** Calcul cumulé demandé pour la première Intuition dans l'univers de `etat` (une loi peut le relever). */
export function seuilReentrainement(etat: EtatJeu): number {
  return SEUIL_REENTRAINEMENT * modificateurs(etat).seuilReentrainement;
}

/** Bonus sur les Intuitions gagnées : Recherche (Distillation), architecture (Diffusion), loi de l'univers. */
function bonusIntuitions(etat: EtatJeu): Decimal {
  return multiplicateurIntuitionsParadigme(etat).mul(multiplicateurIntuitions(etat) * modificateurs(etat).intuitions);
}

/**
 * Intuitions gagnées si on réentraîne maintenant : ⌊√(Calcul cumulé / seuil) × bonus⌋.
 * Le bonus de Recherche est perdu avec le cycle : il compte pour ce Réentraînement-ci.
 */
export function intuitionsAGagner(etat: EtatJeu): Decimal {
  return etat.calculTotal.div(seuilReentrainement(etat)).sqrt().mul(bonusIntuitions(etat)).floor();
}

/** Calcul cumulé à atteindre pour gagner une Intuition de plus. */
export function calculPourProchaineIntuition(etat: EtatJeu): Decimal {
  const racine = intuitionsAGagner(etat).add(1).div(bonusIntuitions(etat));
  return racine.mul(racine).mul(seuilReentrainement(etat));
}

export function peutReentrainer(etat: EtatJeu): boolean {
  return intuitionsAGagner(etat).gte(1);
}

/**
 * Efface le cycle (Calcul, matériel, améliorations) contre des Intuitions.
 * Le journal, les Intuitions et l'arbre sont conservés.
 */
export function reentrainer(etat: EtatJeu): boolean {
  const gain = intuitionsAGagner(etat);
  if (gain.lt(1)) return false;

  etat.intuitions = etat.intuitions.add(gain);
  etat.intuitionsTotales = etat.intuitionsTotales.add(gain);
  etat.reentrainements += 1;
  etat.stats.reentrainements += 1;

  etat.calcul = new Decimal(calculDeDepart(etat));
  etat.calculTotal = new Decimal(0);
  etat.materiel = {};
  etat.ameliorations = new Set();
  // Acte III : les Données et la Recherche partent avec le cycle, le déploiement et la Confiance restent.
  etat.donnees = new Decimal(0);
  etat.recherches = new Set();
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

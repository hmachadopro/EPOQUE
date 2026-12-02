import type { Loi } from "../contenu/lois";
import { aHeritage, deviationDe } from "./echos";
import { creerEtat, type EtatJeu } from "./etat";
import { loisDe } from "./univers";

/**
 * Acte V : la Descente, troisième prestige.
 * GRAINE simule un univers complet et y descend : tout recommence au Portable,
 * une Profondeur plus bas, dans un univers aux lois différentes, avec un Écho de plus.
 */

/** Paradigmes demandés pour la première Descente. Réglé par simulation (`npm run simuler`). */
export const SEUIL_DESCENTE = 100;
/** Chaque Profondeur demande 20 % de Paradigmes de plus que la précédente. */
const CROISSANCE_SEUIL = 1.2;
/** Le panneau s'annonce quand les Paradigmes atteignent cette part du seuil. */
const PART_ANNONCE = 0.5;

/** Paradigmes à détenir pour quitter l'univers de `etat`. */
export function seuilDescente(etat: EtatJeu): number {
  return Math.ceil(SEUIL_DESCENTE * CROISSANCE_SEUIL ** etat.profondeur);
}

export function descenteVisible(etat: EtatJeu): boolean {
  return etat.profondeur > 0 || etat.paradigmes.gte(seuilDescente(etat) * PART_ANNONCE);
}

export function peutDescendre(etat: EtatJeu): boolean {
  return etat.paradigmes.gte(seuilDescente(etat));
}

/** Les lois de l'univers dans lequel on arriverait en descendant maintenant. */
export function loisDuProchainUnivers(etat: EtatJeu): Loi[] {
  return loisDe(etat.graine, etat.profondeur + 1, deviationDe(etat, etat.profondeur + 1));
}

/**
 * Efface tout sauf le journal : la partie repart d'un état neuf, une Profondeur plus bas, avec un Écho de plus.
 * La graine est gardée, pour que les univers suivants restent ceux qui étaient annoncés.
 */
export function descendre(etat: EtatJeu): boolean {
  if (!peutDescendre(etat)) return false;
  const neuf = creerEtat(etat.graine);
  neuf.journal = etat.journal;
  neuf.profondeur = etat.profondeur + 1;
  neuf.echos = etat.echos + 1;
  // Ce qui appartient au joueur le suit d'univers en univers.
  neuf.stats = etat.stats;
  neuf.succes = etat.succes;
  neuf.automates = etat.automates;
  neuf.reminiscences = etat.reminiscences;
  neuf.deviations = etat.deviations;
  if (aHeritage(etat)) neuf.deploye = true;
  Object.assign(etat, neuf);
  return true;
}

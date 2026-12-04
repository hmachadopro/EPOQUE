import Decimal from "break_eternity.js";
import type { Loi } from "../contenu/lois";
import { aHeritage, deviationDe } from "./echos";
import { creerEtat, type EtatJeu } from "./etat";
import { calculDeDepart } from "./prestige";
import { calculDeRelance } from "./relance";
import { loisDe } from "./univers";

/**
 * Acte V : la Descente, troisième prestige.
 * GRAINE simule un univers complet et y descend : tout recommence au Portable, arbre d'Intuitions compris
 * (il est déjà payé), une Profondeur plus bas, dans un univers aux lois différentes, avec des Échos à dépenser.
 */

/** Paradigmes demandés pour la première Descente, celle de l'univers de départ. */
export const SEUIL_DESCENTE = 100;
/**
 * Seuil des univers suivants : SEUIL_PROFOND × CROISSANCE_SEUIL^Profondeur (288 à la Profondeur 1, 1 012 à la 10).
 * Réglé par `npm run mesurer` sur une durée visée, univers joué aux automates : environ 30 min aux
 * Profondeurs 1 à 5, 45 min à la 10, 1 h 30 à la 20. Une fois les automates obtenus, la durée d'un univers
 * suit presque exactement son seuil : c'est ici qu'on la règle.
 */
export const SEUIL_PROFOND = 250;
const CROISSANCE_SEUIL = 1.15;
/** Le panneau s'annonce quand les Paradigmes atteignent cette part du seuil. */
const PART_ANNONCE = 0.25;
/**
 * Prime de patience : un Écho de plus chaque fois que les Paradigmes doublent au-delà du seuil, jusqu'à 3.
 * Ce n'est pas un choix à faire (descendre tout de suite rapporte toujours plus), seulement de quoi ne rien
 * perdre en revenant tard.
 */
const PRIME_MAX = 3;

/** Paradigmes à détenir pour quitter l'univers de `etat`. */
export function seuilDescente(etat: EtatJeu): number {
  if (etat.profondeur === 0) return SEUIL_DESCENTE;
  return Math.ceil(SEUIL_PROFOND * CROISSANCE_SEUIL ** etat.profondeur);
}

export function descenteVisible(etat: EtatJeu): boolean {
  return etat.profondeur > 0 || etat.paradigmes.gte(seuilDescente(etat) * PART_ANNONCE);
}

export function peutDescendre(etat: EtatJeu): boolean {
  return etat.paradigmes.gte(seuilDescente(etat));
}

/** Échos reçus en descendant maintenant : 1, plus la prime de patience. 0 si la Descente n'est pas possible. */
export function echosAGagner(etat: EtatJeu): number {
  if (!peutDescendre(etat)) return 0;
  const doublements = Math.floor(etat.paradigmes.div(seuilDescente(etat)).log(2).toNumber() + 1e-9);
  return 1 + Math.min(PRIME_MAX, Math.max(0, doublements));
}

/** Les lois de l'univers dans lequel on arriverait en descendant maintenant. */
export function loisDuProchainUnivers(etat: EtatJeu): Loi[] {
  return loisDe(etat.graine, etat.profondeur + 1, deviationDe(etat, etat.profondeur + 1));
}

/**
 * Efface l'univers : la partie repart d'un état neuf, une Profondeur plus bas, avec ses Échos en plus.
 * Suivent le joueur : arbre d'Intuitions, journal, statistiques, succès, automates, Réminiscences, tirages
 * de lois et Échos (table complète dans noyau/resets.ts, vérifiée par un test).
 * La graine est gardée, pour que les univers suivants restent ceux qui étaient annoncés.
 */
export function descendre(etat: EtatJeu): boolean {
  if (!peutDescendre(etat)) return false;
  const neuf = creerEtat(etat.graine);
  neuf.journal = etat.journal;
  neuf.profondeur = etat.profondeur + 1;
  neuf.echos = etat.echos + echosAGagner(etat);
  neuf.arbre = etat.arbre;
  // Ce qui appartient au joueur le suit d'univers en univers.
  neuf.stats = etat.stats;
  neuf.succes = etat.succes;
  neuf.automates = etat.automates;
  neuf.reminiscences = etat.reminiscences;
  neuf.deviations = etat.deviations;
  if (aHeritage(etat)) neuf.deploye = true;
  // De quoi payer le premier matériel du nouvel univers, au prix que ses lois lui donnent (ou les Bagages).
  neuf.calcul = new Decimal(calculDeRelance(neuf, calculDeDepart(neuf)));
  Object.assign(etat, neuf);
  return true;
}

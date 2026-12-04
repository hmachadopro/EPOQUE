import { type EffetReminiscence, type Reminiscence, REMINISCENCES } from "../contenu/reminiscences";
import type { EtatJeu } from "./etat";

/**
 * Dépenser ses Échos, la monnaie des Descentes. C'est la Profondeur, pas l'Écho, qui multiplie la production :
 * un Écho dépensé est parti. Deux usages :
 * - les Réminiscences, des améliorations qui suivent le joueur d'univers en univers ;
 * - la déviation, qui tire d'autres lois pour le prochain univers avant d'y descendre.
 * Le nombre d'Échos dépensés n'est pas stocké : il se recompte à partir de ce qui a été acheté.
 */

/** Chaque Profondeur multiplie la production par ce facteur, avant Réminiscence. */
export const FACTEUR_PROFONDEUR = 3;
/** Prix d'une déviation, en Échos. */
export const COUT_DEVIATION = 1;

export function niveauReminiscence(etat: EtatJeu, reminiscence: Reminiscence): number {
  return etat.reminiscences[reminiscence.id] ?? 0;
}

/** Prix du prochain niveau quand on en détient déjà `niveau`. */
export function coutReminiscence(reminiscence: Reminiscence, niveau: number): number {
  return reminiscence.coutBase + reminiscence.haussePrix * niveau;
}

/** Échos déjà dépensés pour atteindre `niveau`. */
function coutCumule(reminiscence: Reminiscence, niveau: number): number {
  return reminiscence.coutBase * niveau + (reminiscence.haussePrix * niveau * (niveau - 1)) / 2;
}

/** Nombre de fois où les lois de l'univers de cette Profondeur ont été tirées à nouveau. */
export function deviationDe(etat: EtatJeu, profondeur: number): number {
  return etat.deviations[profondeur] ?? 0;
}

export function echosDepenses(etat: EtatJeu): number {
  let total = 0;
  for (const reminiscence of REMINISCENCES) total += coutCumule(reminiscence, niveauReminiscence(etat, reminiscence));
  for (const tirages of Object.values(etat.deviations)) total += tirages * COUT_DEVIATION;
  return total;
}

export function echosDisponibles(etat: EtatJeu): number {
  return etat.echos - echosDepenses(etat);
}

// --- Réminiscences ---

export function reminiscenceComplete(etat: EtatJeu, reminiscence: Reminiscence): boolean {
  return reminiscence.niveauMax !== null && niveauReminiscence(etat, reminiscence) >= reminiscence.niveauMax;
}

export function peutAcheterReminiscence(etat: EtatJeu, reminiscence: Reminiscence): boolean {
  if (reminiscenceComplete(etat, reminiscence)) return false;
  return echosDisponibles(etat) >= coutReminiscence(reminiscence, niveauReminiscence(etat, reminiscence));
}

export function acheterReminiscence(etat: EtatJeu, reminiscence: Reminiscence): boolean {
  if (!peutAcheterReminiscence(etat, reminiscence)) return false;
  etat.reminiscences[reminiscence.id] = niveauReminiscence(etat, reminiscence) + 1;
  return true;
}

/** Somme des niveaux des Réminiscences qui ont cet effet. */
function niveauEffet(etat: EtatJeu, type: EffetReminiscence["type"]): number {
  let niveau = 0;
  for (const reminiscence of REMINISCENCES) {
    if (reminiscence.effet.type === type) niveau += niveauReminiscence(etat, reminiscence);
  }
  return niveau;
}

/** Ce par quoi chaque Profondeur multiplie la production. */
export function facteurProfondeur(etat: EtatJeu): number {
  let facteur = FACTEUR_PROFONDEUR;
  for (const reminiscence of REMINISCENCES) {
    if (reminiscence.effet.type === "facteur-echo") {
      facteur += reminiscence.effet.parNiveau * niveauReminiscence(etat, reminiscence);
    }
  }
  return facteur;
}

/** GRAINE arrive déjà en ligne dans un nouvel univers. */
export function aHeritage(etat: EtatJeu): boolean {
  return niveauEffet(etat, "heritage") > 0;
}

/** Les automates travaillent pendant les absences. */
export function aVeille(etat: EtatJeu): boolean {
  return niveauEffet(etat, "veille") > 0;
}

// --- Déviation ---

export function peutDevier(etat: EtatJeu): boolean {
  return echosDisponibles(etat) >= COUT_DEVIATION;
}

/** Tire d'autres lois pour le prochain univers, contre un Écho. Les lois de l'univers en cours ne bougent pas. */
export function devier(etat: EtatJeu): boolean {
  if (!peutDevier(etat)) return false;
  const suivante = etat.profondeur + 1;
  etat.deviations[suivante] = deviationDe(etat, suivante) + 1;
  return true;
}

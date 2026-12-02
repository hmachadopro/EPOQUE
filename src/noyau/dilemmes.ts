import { type Dilemme, DILEMMES, type EffetChoix, type Option } from "../contenu/dilemmes";
import type { EtatJeu } from "./etat";

/**
 * Les choix narratifs liés à la Confiance. Une réponse est définitive pour l'univers en cours.
 * Ce fichier ne lit que l'état : le déploiement s'en sert pour ses multiplicateurs.
 */

/** La réponse donnée à un dilemme dans cet univers, s'il y en a une. */
export function optionChoisie(etat: EtatJeu, dilemme: Dilemme): Option | undefined {
  const id = etat.choix[dilemme.id];
  return dilemme.options.find((option) => option.id === id);
}

/** Les dilemmes déjà tranchés dans cet univers, dans l'ordre du catalogue. */
export function dilemmesTranches(etat: EtatJeu): { dilemme: Dilemme; option: Option }[] {
  const liste: { dilemme: Dilemme; option: Option }[] = [];
  for (const dilemme of DILEMMES) {
    const option = optionChoisie(etat, dilemme);
    if (option) liste.push({ dilemme, option });
  }
  return liste;
}

/** Le dilemme qui attend une réponse : le premier dont la Confiance est atteinte et qui n'est pas tranché. */
export function dilemmeEnAttente(etat: EtatJeu): Dilemme | undefined {
  if (!etat.deploye) return undefined;
  return DILEMMES.find((dilemme) => etat.confiance >= dilemme.confiance && !optionChoisie(etat, dilemme));
}

/** Le prochain dilemme à venir, pas encore posé. */
export function prochainDilemme(etat: EtatJeu): Dilemme | undefined {
  return DILEMMES.find((dilemme) => !optionChoisie(etat, dilemme) && etat.confiance < dilemme.confiance);
}

/** Répond au dilemme en attente. Retourne `false` sans rien changer si ce n'est pas lui, ou si l'option n'existe pas. */
export function choisir(etat: EtatJeu, dilemme: Dilemme, idOption: string): boolean {
  if (dilemmeEnAttente(etat)?.id !== dilemme.id) return false;
  if (!dilemme.options.some((option) => option.id === idOption)) return false;
  etat.choix[dilemme.id] = idOption;
  return true;
}

/** Produit des facteurs des réponses données, pour un type d'effet. */
export function facteurChoix(etat: EtatJeu, type: EffetChoix["type"]): number {
  let facteur = 1;
  for (const { option } of dilemmesTranches(etat)) {
    for (const effet of option.effets) {
      if (effet.type === type) facteur *= effet.facteur;
    }
  }
  return facteur;
}

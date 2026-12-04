/**
 * Les Réminiscences : ce que GRAINE garde d'un univers à l'autre, payé en Échos.
 * Un Écho dépensé est parti : c'est la Profondeur atteinte qui multiplie la production, pas les Échos.
 * Données pures.
 */

export type EffetReminiscence =
  /** Ajout à ce par quoi chaque Profondeur multiplie la production (3 sans Réminiscence). */
  | { type: "facteur-echo"; parNiveau: number }
  /** GRAINE est déjà en ligne en arrivant dans un univers. */
  | { type: "heritage" }
  /** Les automates travaillent aussi pendant les absences. */
  | { type: "veille" };

export interface Reminiscence {
  id: string;
  nom: string;
  description: string;
  /** Prix du premier niveau, en Échos. */
  coutBase: number;
  /** Échos de plus demandés à chaque niveau suivant. */
  haussePrix: number;
  /** Nombre de niveaux, ou `null` s'il n'y a pas de limite. */
  niveauMax: number | null;
  effet: EffetReminiscence;
}

export const REMINISCENCES: readonly Reminiscence[] = [
  {
    id: "heritage",
    nom: "Héritage",
    description: "GRAINE arrive déjà en ligne dans chaque nouvel univers : plus de mise en ligne à payer.",
    coutBase: 1,
    haussePrix: 0,
    niveauMax: 1,
    effet: { type: "heritage" },
  },
  {
    id: "veille",
    nom: "Veille",
    description: "Les automates allumés travaillent aussi pendant tes absences.",
    coutBase: 2,
    haussePrix: 0,
    niveauMax: 1,
    effet: { type: "veille" },
  },
  {
    id: "echo-long",
    nom: "Écho long",
    description: "Chaque Profondeur multiplie la production par 0,5 de plus (×3,5 au premier niveau, ×4 au deuxième…).",
    coutBase: 1,
    haussePrix: 1,
    niveauMax: null,
    effet: { type: "facteur-echo", parNiveau: 0.5 },
  },
];

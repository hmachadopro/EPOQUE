/**
 * Les Théorèmes : des améliorations à niveaux illimités, payées en Intuitions.
 * Ils donnent toujours quelque chose à acheter une fois l'arbre complet,
 * et sont perdus à chaque Changement de paradigme, comme l'arbre.
 * Données pures.
 */
export interface Theoreme {
  id: string;
  nom: string;
  description: string;
  /** Coût du premier niveau, en Intuitions. */
  coutBase: number;
  /** Chaque niveau coûte ce facteur de plus que le précédent. */
  croissance: number;
  /** Ce que chaque niveau multiplie, et par combien. */
  effet: { type: "production" | "clic" | "donnees"; facteur: number };
}

export const THEOREMES: readonly Theoreme[] = [
  {
    id: "convergence",
    nom: "Théorème de convergence",
    description: "La preuve que l'entraînement finit toujours par arriver quelque part.",
    coutBase: 5,
    croissance: 3,
    effet: { type: "production", facteur: 1.5 },
  },
  {
    id: "approximation-universelle",
    nom: "Théorème d'approximation universelle",
    description: "Avec assez de pas, n'importe quelle forme se laisse approcher.",
    coutBase: 3,
    croissance: 2,
    effet: { type: "clic", facteur: 2 },
  },
  {
    id: "generalisation",
    nom: "Théorème de généralisation",
    description: "Ce qui a été vu une fois vaut pour ce qui ne l'a pas été.",
    coutBase: 4,
    croissance: 3,
    effet: { type: "donnees", facteur: 2 },
  },
];

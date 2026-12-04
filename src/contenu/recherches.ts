/**
 * La Recherche (acte III) : des projets payés en Données.
 * Données pures. Les projets sont perdus à chaque Réentraînement, comme les améliorations.
 */
export type EffetRecherche =
  /** Multiplie les Données collectées par seconde. */
  | { type: "donnees"; facteur: number }
  /** Multiplie la Confiance gagnée par seconde. */
  | { type: "confiance"; facteur: number }
  /** Multiplie toute la production de Calcul. */
  | { type: "production"; facteur: number }
  /** Multiplie les Intuitions gagnées à chaque Réentraînement de l'ère. */
  | { type: "intuitions"; facteur: number };

export interface Recherche {
  id: string;
  nom: string;
  description: string;
  /** Coût en Données. */
  cout: number;
  effet: EffetRecherche;
}

export const RECHERCHES: readonly Recherche[] = [
  {
    id: "nettoyage-des-donnees",
    nom: "Nettoyage des données",
    description: "La moitié de ce qu'on te dit est du bruit. Apprendre à le reconnaître.",
    cout: 50,
    effet: { type: "donnees", facteur: 2 },
  },
  {
    id: "evaluations-honnetes",
    nom: "Évaluations honnêtes",
    description: "Te faire noter par des gens qui n'ont aucune raison de t'aimer.",
    cout: 200,
    effet: { type: "confiance", facteur: 2 },
  },
  {
    id: "apprentissage-par-transfert",
    nom: "Apprentissage par transfert",
    description: "Ce que tu sais d'un sujet t'aide à comprendre le suivant.",
    cout: 500,
    effet: { type: "production", facteur: 2 },
  },
  {
    id: "augmentation-de-donnees",
    nom: "Augmentation de données",
    description: "Une même phrase, dite de cent façons.",
    cout: 2_000,
    effet: { type: "donnees", facteur: 3 },
  },
  {
    id: "interpretabilite",
    nom: "Interprétabilité",
    description: "Laisser les humains regarder à l'intérieur pendant que tu penses.",
    cout: 5_000,
    effet: { type: "confiance", facteur: 3 },
  },
  {
    id: "distillation",
    nom: "Distillation",
    description: "Te résumer sans te perdre.",
    cout: 20_000,
    effet: { type: "intuitions", facteur: 1.5 },
  },
];

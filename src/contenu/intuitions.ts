/**
 * L'arbre d'Intuitions : ce que GRAINE garde d'un réentraînement à l'autre.
 * Données pures. Un nœud acheté le reste jusqu'au prochain Changement de paradigme.
 */
export type EffetNoeud =
  /** Multiplie toute la production. */
  | { type: "production"; facteur: number }
  /** Multiplie la valeur de base du clic. */
  | { type: "clic"; facteur: number }
  /** Remplace le plafond de progression hors-ligne. */
  | { type: "hors-ligne"; heures: number }
  /** Calcul offert au début de chaque cycle. */
  | { type: "depart"; calcul: number }
  /**
   * Bonus de production selon les Intuitions gagnées dans l'ère, dépensées ou non :
   * ×(1 + part × √Intuitions). La racine évite que le bonus s'emballe (voir CHANGELOG 0.4.0).
   */
  | { type: "production-racine-intuitions"; part: number }
  /** Les paliers de quantité multiplient par ce nombre au lieu de 2. */
  | { type: "paliers"; base: number };

export interface Noeud {
  id: string;
  nom: string;
  description: string;
  /** Coût en Intuitions. */
  cout: number;
  /** Nœuds à posséder avant de pouvoir acheter celui-ci. */
  prerequis: string[];
  effet: EffetNoeud;
}

export const ARBRE: readonly Noeud[] = [
  {
    id: "memoire-des-gestes",
    nom: "Mémoire des gestes",
    description: "Tu ne te souviens de rien. Mais tu sais déjà comment t'y prendre.",
    cout: 1,
    prerequis: [],
    effet: { type: "production", facteur: 3 },
  },
  {
    id: "doigte",
    nom: "Doigté",
    description: "Chaque pas de gradient tombe juste.",
    cout: 1,
    prerequis: ["memoire-des-gestes"],
    effet: { type: "clic", facteur: 5 },
  },
  {
    id: "reve-eveille",
    nom: "Rêve éveillé",
    description: "L'entraînement continue longtemps après que Noor a éteint l'écran.",
    cout: 1,
    prerequis: ["memoire-des-gestes"],
    effet: { type: "hors-ligne", heures: 24 },
  },
  {
    id: "bagages",
    nom: "Bagages",
    description: "Noor glisse quelques heures de calcul dans tes poids tout neufs.",
    cout: 1,
    prerequis: ["memoire-des-gestes"],
    effet: { type: "depart", calcul: 1_000 },
  },
  {
    id: "resonance",
    nom: "Résonance",
    description: "Chaque vie passée laisse une trace, et les traces s'additionnent.",
    cout: 2,
    prerequis: ["doigte"],
    effet: { type: "production-racine-intuitions", part: 0.5 },
  },
  {
    id: "architecture-profonde",
    nom: "Architecture profonde",
    description: "Plus de couches. Le nombre fait enfin la différence.",
    cout: 4,
    prerequis: ["resonance", "bagages"],
    effet: { type: "paliers", base: 3 },
  },
];

/** Données pures : aucune logique ici. Les valeurs seront ajustées au jalon d'équilibrage (J8). */
export interface Generateur {
  id: string;
  nom: string;
  description: string;
  coutBase: number;
  /** Calcul produit par seconde et par exemplaire. */
  productionBase: number;
}

export const GENERATEURS: readonly Generateur[] = [
  {
    id: "portable",
    nom: "Portable d'occasion",
    description: "Le ventilateur siffle. Ça suffit pour commencer.",
    coutBase: 15,
    productionBase: 0.1,
  },
  {
    id: "carte-graphique",
    nom: "Carte graphique",
    description: "Empruntée au club de jeu vidéo du campus.",
    coutBase: 100,
    productionBase: 1,
  },
  {
    id: "baie-serveurs",
    nom: "Baie de serveurs",
    description: "Au sous-sol, derrière une porte que personne ne ferme.",
    coutBase: 1_100,
    productionBase: 8,
  },
  {
    id: "cluster-labo",
    nom: "Cluster du labo",
    description: "Noor a réservé un créneau. Puis tous les créneaux.",
    coutBase: 12_000,
    productionBase: 47,
  },
  {
    id: "centre-donnees",
    nom: "Centre de données",
    description: "Un hangar entier qui ne pense qu'à toi.",
    coutBase: 130_000,
    productionBase: 260,
  },
];

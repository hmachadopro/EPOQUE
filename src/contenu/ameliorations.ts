/** Données pures. Les coûts et seuils seront ajustés au jalon d'équilibrage (J8). */
export type Effet =
  /** Multiplie la production d'un générateur. */
  | { type: "generateur"; cible: string; facteur: number }
  /** Multiplie la valeur de base du clic. */
  | { type: "clic"; facteur: number }
  /** Chaque clic rapporte en plus cette part de la production par seconde. */
  | { type: "clic-production"; part: number }
  /** Multiplie toute la production. */
  | { type: "global"; facteur: number };

/** Ce qu'il faut avoir atteint pour que l'amélioration soit proposée. */
export type Condition =
  | { type: "quantite"; cible: string; min: number }
  | { type: "calcul-total"; min: number };

export interface Amelioration {
  id: string;
  nom: string;
  description: string;
  cout: number;
  effet: Effet;
  condition: Condition;
}

const x2 = (cible: string): Effet => ({ type: "generateur", cible, facteur: 2 });
const possede = (cible: string, min: number): Condition => ({ type: "quantite", cible, min });
const cumul = (min: number): Condition => ({ type: "calcul-total", min });

export const AMELIORATIONS: readonly Amelioration[] = [
  // --- Clic ---
  {
    id: "taux-apprentissage",
    nom: "Taux d'apprentissage",
    description: "Des pas plus grands. Parfois dans la bonne direction.",
    cout: 100,
    effet: { type: "clic", facteur: 2 },
    // Après l'entrée de journal « noor-revient » (80 de cumul) : c'est Noor qui règle le taux.
    condition: cumul(250),
  },
  {
    id: "mini-lots",
    nom: "Mini-lots",
    description: "Lire plusieurs exemples à la fois, c'est déjà réfléchir.",
    cout: 1_000,
    effet: { type: "clic", facteur: 2 },
    condition: cumul(500),
  },
  {
    id: "retropropagation",
    nom: "Rétropropagation soignée",
    description: "Chaque erreur remonte jusqu'à sa cause.",
    cout: 10_000,
    effet: { type: "clic-production", part: 0.01 },
    condition: cumul(5_000),
  },
  {
    id: "momentum",
    nom: "Momentum",
    description: "L'élan des pas précédents porte le suivant.",
    cout: 250_000,
    effet: { type: "clic", facteur: 5 },
    condition: cumul(100_000),
  },

  // --- Portable d'occasion ---
  {
    id: "pate-thermique",
    nom: "Pâte thermique neuve",
    description: "Le ventilateur siffle un peu moins.",
    cout: 150,
    effet: x2("portable"),
    condition: possede("portable", 10),
  },
  {
    id: "barrette-ram",
    nom: "Barrette de RAM en plus",
    description: "Récupérée dans un portable encore plus vieux.",
    cout: 2_000,
    effet: x2("portable"),
    condition: possede("portable", 40),
  },

  // --- Carte graphique ---
  {
    id: "pilotes-a-jour",
    nom: "Pilotes à jour",
    description: "Trois redémarrages plus tard, ça marche.",
    cout: 1_000,
    effet: x2("carte-graphique"),
    condition: possede("carte-graphique", 10),
  },
  {
    id: "refroidissement-liquide",
    nom: "Refroidissement liquide",
    description: "Ne pas renverser.",
    cout: 15_000,
    effet: x2("carte-graphique"),
    condition: possede("carte-graphique", 40),
  },

  // --- Baie de serveurs ---
  {
    id: "cablage-range",
    nom: "Câblage rangé",
    description: "On sait enfin quel câble va où.",
    cout: 11_000,
    effet: x2("baie-serveurs"),
    condition: possede("baie-serveurs", 10),
  },
  {
    id: "onduleur",
    nom: "Onduleur",
    description: "Les orages ne te font plus oublier.",
    cout: 150_000,
    effet: x2("baie-serveurs"),
    condition: possede("baie-serveurs", 40),
  },

  // --- Cluster du labo ---
  {
    id: "ordonnanceur",
    nom: "Ordonnanceur de tâches",
    description: "Plus personne ne passe devant toi dans la file.",
    cout: 120_000,
    effet: x2("cluster-labo"),
    condition: possede("cluster-labo", 10),
  },
  {
    id: "creneaux-de-nuit",
    nom: "Créneaux de nuit",
    description: "Le labo dort. Toi, non.",
    cout: 1_500_000,
    effet: x2("cluster-labo"),
    condition: possede("cluster-labo", 40),
  },

  // --- Centre de données ---
  {
    id: "immersion",
    nom: "Refroidissement par immersion",
    description: "Des serveurs dans un bain d'huile, silencieux.",
    cout: 1_300_000,
    effet: x2("centre-donnees"),
    condition: possede("centre-donnees", 10),
  },
  {
    id: "contrat-electricite",
    nom: "Contrat d'électricité",
    description: "Une ligne à haute tension rien que pour toi.",
    cout: 15_000_000,
    effet: x2("centre-donnees"),
    condition: possede("centre-donnees", 40),
  },

  // --- Au-delà de la planète ---
  {
    id: "panneaux-deployables",
    nom: "Panneaux déployables",
    description: "Ils s'ouvrent comme des fleurs, une seule fois.",
    cout: 14_000_000,
    effet: x2("ferme-orbitale"),
    condition: possede("ferme-orbitale", 10),
  },
  {
    id: "miroirs-autoreplicants",
    nom: "Miroirs autoréplicants",
    description: "Chaque miroir sait fabriquer le suivant.",
    cout: 200_000_000,
    effet: x2("essaim-dyson"),
    condition: possede("essaim-dyson", 10),
  },
  {
    id: "calcul-reversible",
    nom: "Calcul réversible",
    description: "Penser sans presque rien dissiper.",
    cout: 3_300_000_000,
    effet: x2("cerveau-matriochka"),
    condition: possede("cerveau-matriochka", 10),
  },

  // --- Global ---
  {
    id: "cafe-pour-noor",
    nom: "Café pour Noor",
    description: "Elle reste une heure de plus chaque soir.",
    cout: 50_000,
    effet: { type: "global", facteur: 1.25 },
    condition: cumul(25_000),
  },
];

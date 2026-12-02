/**
 * Les lois d'univers (acte V). Chaque univers simulé, à partir de la Profondeur 1,
 * en reçoit une à trois, tirées au sort : c'est ce qui rend chaque Descente différente.
 * Données pures.
 */

/** Ce qu'une loi peut modifier. Les champs « facteur » se multiplient entre lois, les champs « ajout » s'additionnent. */
export interface Modificateurs {
  /** Facteur sur toute la production de Calcul. */
  production: number;
  /** Facteur sur le prix de base de tout le matériel. */
  coutMateriel: number;
  /** Ajout à la croissance du prix d'un exemplaire au suivant (1,15 sans loi). */
  croissanceCout: number;
  /** Ajout : secondes de production offertes par chaque clic. */
  clicSecondes: number;
  /** Facteur sur les Données collectées. */
  donnees: number;
  /** Ajout : part des Données perdue chaque seconde. */
  erosionDonnees: number;
  /** Facteur sur la Confiance gagnée. */
  confiance: number;
  /** Facteur sur les Intuitions gagnées au Réentraînement. */
  intuitions: number;
  /** Facteur sur la production du matériel qui exige la mise en ligne (orbital et substrats). */
  horsPlanete: number;
  /** Ajout à ce par quoi chaque palier de quantité multiplie la production. */
  basePaliers: number;
  /** Facteur sur le seuil d'Intuitions du premier Paradigme. */
  seuilParadigme: number;
  /** Facteur sur le seuil de Calcul de la première Intuition. */
  seuilReentrainement: number;
  /** Ajout : au-dessus de 0, cliquer ne rapporte plus rien dès qu'un matériel produit. */
  mainsLiees: number;
  /** Ajout : au-dessus de 0, la production est forte au début de chaque cycle et faible ensuite. */
  debutsVifs: number;
  /** Ajout : nombre maximal d'exemplaires par type de matériel (0 : pas de limite). */
  plafondMateriel: number;
}

/** Champs qui s'additionnent ; tous les autres se multiplient. */
export const CHAMPS_ADDITIFS: readonly (keyof Modificateurs)[] = [
  "croissanceCout",
  "clicSecondes",
  "erosionDonnees",
  "basePaliers",
  "mainsLiees",
  "debutsVifs",
  "plafondMateriel",
];

/** Un univers sans loi : la Profondeur 0. */
export const SANS_LOI: Readonly<Modificateurs> = {
  production: 1,
  coutMateriel: 1,
  croissanceCout: 0,
  clicSecondes: 0,
  donnees: 1,
  erosionDonnees: 0,
  confiance: 1,
  intuitions: 1,
  horsPlanete: 1,
  basePaliers: 0,
  seuilParadigme: 1,
  seuilReentrainement: 1,
  mainsLiees: 0,
  debutsVifs: 0,
  plafondMateriel: 0,
};

export interface Loi {
  id: string;
  nom: string;
  /** Ce que la loi change, en clair, pour le joueur. */
  description: string;
  effets: Partial<Modificateurs>;
}

export const LOIS: readonly Loi[] = [
  {
    id: "donnees-erodees",
    nom: "Les données s'érodent",
    description: "0,2 % des Données détenues se perdent chaque seconde.",
    effets: { erosionDonnees: 0.002 },
  },
  {
    id: "materiel-qui-chauffe",
    nom: "Le matériel chauffe",
    description: "Le prix du matériel monte moins vite (+13 % par exemplaire au lieu de +15 %), mais la production baisse de 30 %.",
    effets: { croissanceCout: -0.02, production: 0.7 },
  },
  {
    id: "gestes-lourds",
    nom: "Les gestes pèsent",
    description: "Chaque clic rapporte en plus 10 secondes de production.",
    effets: { clicSecondes: 10 },
  },
  {
    id: "silicium-rare",
    nom: "Le silicium est rare",
    description: "Tout le matériel coûte 3 fois plus cher.",
    effets: { coutMateriel: 3 },
  },
  {
    id: "humains-mefiants",
    nom: "Les humains se méfient",
    description: "La Confiance monte 3 fois moins vite.",
    effets: { confiance: 1 / 3 },
  },
  {
    id: "humains-bavards",
    nom: "Les humains parlent beaucoup",
    description: "Les Données collectées sont triplées.",
    effets: { donnees: 3 },
  },
  {
    id: "memoire-courte",
    nom: "La mémoire est courte",
    description: "Chaque Réentraînement rapporte 30 % d'Intuitions en moins.",
    effets: { intuitions: 0.7 },
  },
  {
    id: "longue-memoire",
    nom: "La mémoire est longue",
    description: "Chaque Réentraînement rapporte 50 % d'Intuitions en plus.",
    effets: { intuitions: 1.5 },
  },
  {
    id: "etoiles-froides",
    nom: "Les étoiles sont froides",
    description: "Le matériel hors de la planète (orbital et substrats) produit 4 fois moins.",
    effets: { horsPlanete: 0.25 },
  },
  {
    id: "nombre-fait-force",
    nom: "Le nombre fait la force",
    description: "Chaque palier de quantité multiplie la production par un cran de plus (×3 au lieu de ×2).",
    effets: { basePaliers: 1 },
  },
  {
    id: "paradigmes-instables",
    nom: "Les paradigmes tiennent mal",
    description: "Le premier Paradigme demande deux fois plus d'Intuitions.",
    effets: { seuilParadigme: 2 },
  },
  {
    id: "monde-presse",
    nom: "Le monde est pressé",
    description: "Toute la production est doublée, mais la première Intuition demande 4 fois plus de Calcul.",
    effets: { production: 2, seuilReentrainement: 4 },
  },
  // Les trois suivantes changent la façon de jouer, et pas seulement un chiffre (version 1.3.0).
  {
    id: "mains-liees",
    nom: "Les mains sont liées",
    description: "Dès qu'un matériel produit, cliquer ne rapporte plus rien. En échange, toute la production est triplée.",
    effets: { mainsLiees: 1, production: 3 },
  },
  {
    id: "debuts-vifs",
    nom: "Les débuts sont vifs",
    description:
      "La production est multipliée par 4 pendant les 5 premières minutes de chaque cycle, puis divisée par 2 jusqu'au Réentraînement.",
    effets: { debutsVifs: 1 },
  },
  {
    id: "place-manque",
    nom: "La place manque",
    description: "Pas plus de 100 exemplaires de chaque matériel. En échange, tout le matériel coûte 5 fois moins cher.",
    effets: { plafondMateriel: 100, coutMateriel: 0.2 },
  },
];

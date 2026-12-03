/**
 * Les lois d'univers (acte V). Chaque univers simulé, à partir de la Profondeur 1,
 * en reçoit une, puis deux à partir de la Profondeur 5, tirées au sort : c'est ce qui rend chaque Descente différente.
 * Données pures.
 */

/** Ce qu'une loi peut modifier. Les champs « facteur » se multiplient entre lois, les champs « ajout » s'additionnent. */
export interface Modificateurs {
  /** Facteur sur toute la production de Calcul. */
  production: number;
  /** Facteur sur le prix de base de tout le matériel. */
  coutMateriel: number;
  /** Ajout : secondes de production offertes par chaque clic. */
  clicSecondes: number;
  /** Ajout : part des Données perdue chaque seconde. */
  erosionDonnees: number;
  /** Ajout à ce par quoi chaque palier de quantité multiplie la production. */
  basePaliers: number;
  /** Ajout : au-dessus de 0, cliquer ne rapporte plus rien dès qu'un matériel produit. */
  mainsLiees: number;
  /** Ajout : au-dessus de 0, la production est forte au début de chaque cycle et faible ensuite. */
  debutsVifs: number;
  /** Ajout : nombre maximal d'exemplaires par type de matériel (0 : pas de limite). */
  plafondMateriel: number;
}

/** Champs qui s'additionnent ; tous les autres se multiplient. */
export const CHAMPS_ADDITIFS: readonly (keyof Modificateurs)[] = [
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
  clicSecondes: 0,
  erosionDonnees: 0,
  basePaliers: 0,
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
  /** Lois qui ne peuvent pas tomber dans le même univers que celle-ci (l'une annulerait l'autre). */
  exclut?: readonly string[];
}

export const LOIS: readonly Loi[] = [
  // Six lois, et chacune change une habitude de jeu, pas seulement un chiffre (version 1.8.0).
  {
    id: "donnees-erodees",
    nom: "Les données s'érodent",
    description: "0,2 % des Données détenues se perdent chaque seconde.",
    effets: { erosionDonnees: 0.002 },
  },
  {
    id: "gestes-lourds",
    nom: "Les gestes pèsent",
    description: "Chaque clic rapporte en plus 10 secondes de production.",
    effets: { clicSecondes: 10 },
  },
  {
    id: "nombre-fait-force",
    nom: "Le nombre fait la force",
    description: "Chaque palier de quantité multiplie la production par un cran de plus (×3 au lieu de ×2).",
    effets: { basePaliers: 1 },
  },
  {
    id: "mains-liees",
    nom: "Les mains sont liées",
    description: "Dès qu'un matériel produit, cliquer ne rapporte plus rien. En échange, toute la production est triplée.",
    effets: { mainsLiees: 1, production: 3 },
    // Le clic ne rapportant plus rien, les secondes de production offertes par clic seraient perdues.
    exclut: ["gestes-lourds"],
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

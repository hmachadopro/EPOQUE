/**
 * Les architectures (acte IV) : à chaque Changement de paradigme, GRAINE en adopte une.
 * Une seule est active à la fois, et son effet grandit avec le nombre de Paradigmes.
 * Données pures.
 */
export type EffetArchitecture =
  /** Chaque exemplaire de matériel possédé renforce tous les autres : +part × Paradigmes par exemplaire. */
  | { type: "attention"; parExemplaire: number }
  /** La production monte avec la durée du cycle : +part × Paradigmes par minute, jusqu'au plafond. */
  | { type: "recurrence"; parMinute: number; plafondMinutes: number }
  /** Intuitions gagnées +part × Paradigmes, et chaque clic rapporte une part de la production par seconde. */
  | { type: "diffusion"; intuitions: number; clic: number };

export interface Architecture {
  id: string;
  nom: string;
  description: string;
  /** Pour quel style de jeu elle est faite, en quelques mots. */
  style: string;
  effet: EffetArchitecture;
}

export const ARCHITECTURES: readonly Architecture[] = [
  {
    id: "attention",
    nom: "Attention",
    description: "Chaque partie de toi écoute toutes les autres.",
    style: "Pour qui achète beaucoup de matériel",
    effet: { type: "attention", parExemplaire: 0.005 },
  },
  {
    id: "recurrence",
    nom: "Récurrence",
    description: "Ce que tu pensais il y a une seconde nourrit ce que tu penses maintenant.",
    style: "Pour les longs cycles et les absences",
    effet: { type: "recurrence", parMinute: 0.05, plafondMinutes: 240 },
  },
  {
    id: "diffusion",
    nom: "Diffusion",
    description: "Partir du bruit, et enlever tout ce qui n'est pas toi.",
    style: "Pour qui réentraîne souvent et clique",
    effet: { type: "diffusion", intuitions: 0.5, clic: 0.02 },
  },
];

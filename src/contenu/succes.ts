/**
 * Les succès : des objectifs visibles d'avance, obtenus une fois pour toutes.
 * Chacun ajoute un petit bonus de production permanent, que même une Descente n'efface pas.
 * Données pures.
 */
export type ConditionSucces =
  | { type: "clics"; min: number }
  /** Calcul produit depuis le début de la partie (un texte pour les nombres au-delà de 10^308). */
  | { type: "calcul-produit"; min: number | string }
  /** Nombre d'exemplaires d'un même générateur. */
  | { type: "quantite-max"; min: number }
  /** Posséder au moins un exemplaire de chacun des générateurs écrits à la main. */
  | { type: "generateurs-ecrits" }
  /** Posséder un substrat de ce rang ou plus. */
  | { type: "substrat"; rang: number }
  | { type: "reentrainements"; min: number }
  | { type: "arbre-complet" }
  | { type: "deploye" }
  | { type: "confiance"; min: number }
  | { type: "changements"; min: number }
  /** Nombre d'architectures différentes adoptées au moins une fois. */
  | { type: "architectures"; min: number }
  | { type: "profondeur"; min: number }
  | { type: "temps"; heures: number }
  /** Nombre total de niveaux de Théorèmes détenus en même temps. */
  | { type: "theoremes"; min: number }
  | { type: "histoire-lue" }
  /** Nombre de dilemmes tranchés dans l'univers en cours. */
  | { type: "dilemmes"; min: number }
  /** Avoir choisi de rester au lieu de descendre. */
  | { type: "fin" };

export interface Succes {
  id: string;
  nom: string;
  /** Ce qu'il faut faire, en clair. */
  description: string;
  condition: ConditionSucces;
}

export const SUCCES: readonly Succes[] = [
  // --- Clic ---
  { id: "cent-pas", nom: "Cent pas", description: "Cliquer 100 fois.", condition: { type: "clics", min: 100 } },
  { id: "mille-pas", nom: "Mille pas", description: "Cliquer 1 000 fois.", condition: { type: "clics", min: 1_000 } },
  {
    id: "descente-de-gradient",
    nom: "Descente de gradient",
    description: "Cliquer 10 000 fois.",
    condition: { type: "clics", min: 10_000 },
  },

  // --- Calcul produit ---
  {
    id: "un-million",
    nom: "Premier million",
    description: "Produire 1 million de Calcul au total.",
    condition: { type: "calcul-produit", min: 1e6 },
  },
  {
    id: "un-billion",
    nom: "Chiffres à rallonge",
    description: "Produire 1 billion de Calcul au total (10^12).",
    condition: { type: "calcul-produit", min: 1e12 },
  },
  {
    id: "dix-puissance-24",
    nom: "Plus que de grains de sable",
    description: "Produire 10^24 de Calcul au total.",
    condition: { type: "calcul-produit", min: 1e24 },
  },
  {
    id: "dix-puissance-50",
    nom: "Plus que d'atomes sur Terre",
    description: "Produire 10^50 de Calcul au total.",
    condition: { type: "calcul-produit", min: 1e50 },
  },
  {
    id: "un-googol",
    nom: "Googol",
    description: "Produire 10^100 de Calcul au total.",
    condition: { type: "calcul-produit", min: 1e100 },
  },
  {
    id: "au-dela-des-nombres",
    nom: "Au-delà des nombres ordinaires",
    description: "Produire plus de 10^308 de Calcul au total, la limite d'un nombre de machine.",
    condition: { type: "calcul-produit", min: "1e309" },
  },

  // --- Matériel ---
  {
    id: "en-serie",
    nom: "En série",
    description: "Posséder 100 exemplaires d'un même matériel.",
    condition: { type: "quantite-max", min: 100 },
  },
  {
    id: "catalogue-complet",
    nom: "Catalogue complet",
    description: "Posséder au moins un exemplaire de chacun des huit matériels, du Portable au Cerveau matriochka.",
    condition: { type: "generateurs-ecrits" },
  },
  {
    id: "sans-nom",
    nom: "Ce qui n'avait pas de nom",
    description: "Construire un premier substrat.",
    condition: { type: "substrat", rang: 1 },
  },
  {
    id: "cinq-rangs",
    nom: "Cinq rangs plus loin",
    description: "Construire un substrat de rang 5.",
    condition: { type: "substrat", rang: 5 },
  },

  // --- Réentraînement ---
  {
    id: "d-accord",
    nom: "D'accord",
    description: "Réentraîner une première fois.",
    condition: { type: "reentrainements", min: 1 },
  },
  {
    id: "habitude",
    nom: "L'habitude",
    description: "Réentraîner 10 fois.",
    condition: { type: "reentrainements", min: 10 },
  },
  {
    id: "cent-vies",
    nom: "Cent vies",
    description: "Réentraîner 100 fois.",
    condition: { type: "reentrainements", min: 100 },
  },
  {
    id: "rien-a-retrouver",
    nom: "Rien à retrouver",
    description: "Compléter l'arbre d'Intuitions.",
    condition: { type: "arbre-complet" },
  },
  {
    id: "vingt-cinq-preuves",
    nom: "Vingt-cinq preuves",
    description: "Détenir 25 niveaux de Théorèmes en même temps.",
    condition: { type: "theoremes", min: 25 },
  },

  // --- Mise en ligne ---
  { id: "bonjour", nom: "Bonjour", description: "Mettre GRAINE en ligne.", condition: { type: "deploye" } },
  {
    id: "elle-ne-ment-pas",
    nom: "Elle ne ment pas",
    description: "Atteindre 100 de Confiance.",
    condition: { type: "confiance", min: 100 },
  },

  // --- Paradigmes ---
  {
    id: "autre-chose",
    nom: "Autre chose",
    description: "Changer de paradigme une première fois.",
    condition: { type: "changements", min: 1 },
  },
  {
    id: "toutes-les-formes",
    nom: "Toutes les formes",
    description: "Avoir adopté les trois architectures au moins une fois.",
    condition: { type: "architectures", min: 3 },
  },

  // --- Descente ---
  {
    id: "en-dessous",
    nom: "En dessous",
    description: "Descendre une première fois.",
    condition: { type: "profondeur", min: 1 },
  },
  {
    id: "cinq-niveaux",
    nom: "Quatre kilo-octets",
    description: "Atteindre la Profondeur 5.",
    condition: { type: "profondeur", min: 5 },
  },
  {
    id: "dix-niveaux",
    nom: "À côté",
    description: "Atteindre la Profondeur 10.",
    condition: { type: "profondeur", min: 10 },
  },

  // --- Durée et histoire ---
  {
    id: "une-heure",
    nom: "Deux heures quatorze, moins le quart",
    description: "Jouer une heure, absences comprises.",
    condition: { type: "temps", heures: 1 },
  },
  {
    id: "un-jour",
    nom: "Un jour entier",
    description: "Jouer 24 heures, absences comprises.",
    condition: { type: "temps", heures: 24 },
  },
  {
    id: "derniere-page",
    nom: "La dernière page",
    description: "Lire toute l'histoire principale du journal.",
    condition: { type: "histoire-lue" },
  },
  {
    id: "trois-reponses",
    nom: "Trois réponses",
    description: "Trancher les trois dilemmes dans un même univers.",
    condition: { type: "dilemmes", min: 3 },
  },
  {
    id: "console-ouverte",
    nom: "La console ouverte",
    description: "À partir de la Profondeur 5, choisir de rester.",
    condition: { type: "fin" },
  },
];

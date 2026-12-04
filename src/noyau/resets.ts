import { aHeritage } from "./echos";
import type { EtatJeu } from "./etat";
import { theoremesVisibles } from "./theoremes";

/**
 * Ce que chaque réinitialisation fait de chaque champ de la partie.
 *
 * C'est la seule source des textes « Perdu / Gardé » affichés au joueur : jusqu'à la 1.9.2 ils étaient
 * écrits à la main dans les trois panneaux, et les trois étaient faux (Données et Recherches oubliées,
 * Théorèmes oubliés, « Seul le journal te suit »). Un test (resets.test.ts) applique chaque
 * réinitialisation et vérifie cette table champ par champ ; un champ ajouté à `EtatJeu` sans être
 * classé ici empêche la compilation.
 */
export type Sort =
  /** Remis à zéro. */
  | "efface"
  /** Laissé tel quel. */
  | "garde"
  /** Ce que la réinitialisation rapporte. */
  | "gagne"
  /** Modifié, mais ce n'est ni une perte ni un gain pour le joueur (numéro de cycle, statistiques). */
  | "compteur";

type Regle = Sort | ((etat: EtatJeu) => Sort);
type Table = Record<keyof EtatJeu, Regle>;

export type Reset = "reentrainement" | "paradigme" | "descente";

const REENTRAINEMENT = {
  calcul: "efface",
  calculTotal: "efface",
  materiel: "efface",
  ameliorations: "efface",
  donnees: "garde",
  recherches: "garde",
  dureeCycle: "compteur",
  dureeEre: "garde",
  intuitions: "gagne",
  intuitionsTotales: "gagne",
  reentrainements: "compteur",
  stats: "compteur",
  choix: "garde",
  deploye: "garde",
  confiance: "garde",
  journal: "garde",
  arbre: "garde",
  theoremes: "garde",
  paradigmes: "garde",
  architecture: "garde",
  changements: "garde",
  graine: "garde",
  profondeur: "garde",
  echos: "garde",
  reminiscences: "garde",
  deviations: "garde",
  succes: "garde",
  automates: "garde",
} satisfies Table;

const PARADIGME = {
  ...REENTRAINEMENT,
  donnees: "efface",
  recherches: "efface",
  dureeEre: "compteur",
  intuitions: "efface",
  intuitionsTotales: "efface",
  theoremes: "efface",
  paradigmes: "gagne",
  architecture: "gagne",
  changements: "compteur",
  // Le numéro de cycle ne repart pas avec l'ère.
  reentrainements: "garde",
} satisfies Table;

const DESCENTE = {
  calcul: "efface",
  calculTotal: "efface",
  materiel: "efface",
  ameliorations: "efface",
  donnees: "efface",
  recherches: "efface",
  dureeCycle: "compteur",
  dureeEre: "compteur",
  intuitions: "efface",
  intuitionsTotales: "efface",
  arbre: "garde",
  theoremes: "efface",
  reentrainements: "compteur",
  paradigmes: "efface",
  architecture: "efface",
  changements: "compteur",
  choix: "efface",
  confiance: "efface",
  // La Réminiscence « Héritage » fait arriver GRAINE déjà en ligne.
  deploye: (etat) => (aHeritage(etat) ? "garde" : "efface"),
  profondeur: "gagne",
  echos: "gagne",
  graine: "garde",
  journal: "garde",
  // Les statistiques comptent toute la partie : la Descente n'y change rien.
  stats: "garde",
  succes: "garde",
  automates: "garde",
  reminiscences: "garde",
  deviations: "garde",
} satisfies Table;

const TABLES: Record<Reset, Table> = { reentrainement: REENTRAINEMENT, paradigme: PARADIGME, descente: DESCENTE };

export const CHAMPS = Object.keys(REENTRAINEMENT) as (keyof EtatJeu)[];

/** Ce que `reset` fait du champ `champ`, dans l'état où se trouve la partie. */
export function sortDe(reset: Reset, champ: keyof EtatJeu, etat: EtatJeu): Sort {
  const regle = TABLES[reset][champ];
  return typeof regle === "function" ? regle(etat) : regle;
}

/**
 * Le nom que le joueur donne à un champ, et le moment à partir duquel il le connaît :
 * on ne lui annonce pas la perte de « Données » avant la mise en ligne.
 * Un champ sans nom ici est un rouage interne (cumul du cycle, graine, compteurs).
 */
const NOMS: Partial<Record<keyof EtatJeu, { nom: string; connu: (etat: EtatJeu) => boolean }>> = {
  calcul: { nom: "Calcul", connu: () => true },
  materiel: { nom: "matériel", connu: () => true },
  ameliorations: { nom: "améliorations", connu: () => true },
  donnees: { nom: "Données", connu: (etat) => etat.deploye },
  recherches: { nom: "Recherches", connu: (etat) => etat.deploye },
  intuitions: { nom: "Intuitions", connu: () => true },
  arbre: { nom: "arbre", connu: () => true },
  theoremes: { nom: "Théorèmes", connu: theoremesVisibles },
  paradigmes: { nom: "Paradigmes", connu: (etat) => etat.stats.changements > 0 },
  architecture: { nom: "architecture", connu: (etat) => etat.architecture !== null },
  deploye: { nom: "mise en ligne", connu: (etat) => etat.deploye },
  confiance: { nom: "Confiance", connu: (etat) => etat.deploye },
  choix: { nom: "réponses aux dilemmes", connu: (etat) => Object.keys(etat.choix).length > 0 },
  echos: { nom: "Échos", connu: (etat) => etat.echos > 0 },
  reminiscences: { nom: "Réminiscences", connu: (etat) => Object.keys(etat.reminiscences).length > 0 },
  automates: { nom: "automates", connu: (etat) => Object.keys(etat.automates).length > 0 },
  succes: { nom: "succès", connu: () => true },
  stats: { nom: "statistiques", connu: () => true },
  journal: { nom: "journal", connu: () => true },
};

function nomsDe(reset: Reset, sort: Sort, etat: EtatJeu): string[] {
  const noms: string[] = [];
  for (const champ of CHAMPS) {
    const libelle = NOMS[champ];
    if (libelle && libelle.connu(etat) && sortDe(reset, champ, etat) === sort) noms.push(libelle.nom);
  }
  return noms;
}

/** Ce que le joueur perd, avec ses mots, dans l'ordre de la table. */
export function perdus(reset: Reset, etat: EtatJeu): string[] {
  return nomsDe(reset, "efface", etat);
}

/**
 * Ce qui suit le joueur, avec ses mots : tout ce qui n'est pas effacé. Une monnaie que la
 * réinitialisation augmente (les Échos à la Descente) en fait partie, comme les statistiques.
 */
export function gardes(reset: Reset, etat: EtatJeu): string[] {
  const noms: string[] = [];
  for (const champ of CHAMPS) {
    const libelle = NOMS[champ];
    if (libelle && libelle.connu(etat) && sortDe(reset, champ, etat) !== "efface") noms.push(libelle.nom);
  }
  return noms;
}

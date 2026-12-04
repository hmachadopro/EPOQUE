import Decimal from "break_eternity.js";

/**
 * État complet d'une partie. Ce fichier ne dépend d'aucun autre module du noyau :
 * les règles du jeu (production, achats, clic, prestige) vivent dans les fichiers voisins.
 */
export interface EtatJeu {
  // --- Remis à zéro à chaque Réentraînement : le cycle ---
  calcul: Decimal;
  /** Calcul cumulé depuis le début du cycle (sert aux déblocages et au prestige). */
  calculTotal: Decimal;
  /** Nombre d'exemplaires possédés, par identifiant de générateur. */
  materiel: Record<string, number>;
  /** Identifiants des améliorations achetées. */
  ameliorations: Set<string>;

  // --- Conservé d'un cycle à l'autre ---
  /** Réponses données aux dilemmes dans cet univers : identifiant du dilemme, puis de l'option. */
  choix: Record<string, string>;
  /** GRAINE a été mise en ligne : l'acte III est ouvert. */
  deploye: boolean;
  /** Confiance des humains. Monte avec le temps passé en ligne et ouvre des subventions. */
  confiance: number;
  /** Identifiants des entrées du journal déjà apparues, dans l'ordre où le joueur les a vues. */
  journal: string[];
  /** Intuitions disponibles à dépenser dans l'arbre. */
  intuitions: Decimal;
  /** Intuitions gagnées depuis le début de l'ère (le dernier Changement de paradigme), dépensées ou non. */
  intuitionsTotales: Decimal;
  /** Niveau atteint par Théorème (améliorations répétables payées en Intuitions). */
  theoremes: Record<string, number>;
  /** Nombre de Réentraînements effectués depuis le début de la partie. */
  reentrainements: number;
  /** Temps de jeu écoulé dans le cycle en cours, en secondes (absences comprises). */
  dureeCycle: number;
  /** Données collectées auprès des utilisateurs (acte III), dépensées en Recherche. Durent toute l'ère. */
  donnees: Decimal;
  /** Identifiants des projets de Recherche menés pendant cette ère. */
  recherches: Set<string>;

  // --- Conservé d'une ère à l'autre (acte IV) : un Changement de paradigme efface le cycle, les Intuitions,
  //     les Théorèmes, les Données et les Recherches ; l'arbre, la mise en ligne et la Confiance restent ---
  /** Paradigmes accumulés. */
  paradigmes: Decimal;
  /** Identifiant de l'architecture active, ou `null` avant le premier Changement de paradigme. */
  architecture: string | null;
  /** Nombre de Changements de paradigme effectués. */
  changements: number;
  /** Temps de jeu écoulé dans l'ère en cours, en secondes (absences comprises). */
  dureeEre: number;
  /** Identifiants des nœuds achetés dans l'arbre d'Intuitions : chacun se paie une seule fois par partie. */
  arbre: Set<string>;

  // --- Conservé d'un univers à l'autre (acte V) : une Descente efface tout le reste ---
  /** Graine de la partie : avec la Profondeur, elle décide des lois de chaque univers. */
  graine: number;
  /** Nombre de Descentes effectuées : 0 pour l'univers de départ. */
  profondeur: number;
  /** Échos reçus aux Descentes, de 1 à 4 chacune. Une monnaie : c'est la Profondeur qui multiplie la production. */
  echos: number;
  /** Niveau atteint par Réminiscence (améliorations payées en Échos). */
  reminiscences: Record<string, number>;
  /** Nombre de fois où les lois d'un univers ont été retirées contre un Écho, par Profondeur. */
  deviations: Record<number, number>;

  // --- Jamais effacé, quoi qu'il arrive : ce qui appartient au joueur plutôt qu'à l'univers ---
  /** Compteurs sur toute la partie. */
  stats: Statistiques;
  /** Identifiants des succès obtenus. */
  succes: Set<string>;
  /** Automates que le joueur a allumés, par identifiant. */
  automates: Record<string, boolean>;
}

export interface Statistiques {
  /** Temps de jeu en secondes, absences comprises. */
  tempsDeJeu: number;
  clics: number;
  /** Tout le Calcul produit depuis le début de la partie. */
  calculProduit: Decimal;
  reentrainements: number;
  changements: number;
  /** Identifiants des architectures adoptées au moins une fois. */
  architectures: string[];
  /** Le joueur a choisi au moins une fois de rester au lieu de descendre (voir fin.ts). */
  finVue: boolean;
  /** La dernière architecture adoptée, même dans un univers quitté : l'Aiguilleuse la reprend. */
  derniereArchitecture: string | null;
}

export function creerStatistiques(): Statistiques {
  return {
    tempsDeJeu: 0,
    clics: 0,
    calculProduit: new Decimal(0),
    reentrainements: 0,
    changements: 0,
    architectures: [],
    finVue: false,
    derniereArchitecture: null,
  };
}

/** `graine` décide des lois des univers à venir. Une nouvelle partie en reçoit une au hasard (voir main.ts). */
export function creerEtat(graine = 0): EtatJeu {
  return {
    graine,
    profondeur: 0,
    echos: 0,
    reminiscences: {},
    deviations: {},
    calcul: new Decimal(0),
    calculTotal: new Decimal(0),
    materiel: {},
    ameliorations: new Set(),
    donnees: new Decimal(0),
    recherches: new Set(),
    deploye: false,
    choix: {},
    confiance: 0,
    journal: [],
    intuitions: new Decimal(0),
    intuitionsTotales: new Decimal(0),
    arbre: new Set(),
    theoremes: {},
    reentrainements: 0,
    dureeCycle: 0,
    paradigmes: new Decimal(0),
    architecture: null,
    changements: 0,
    dureeEre: 0,
    stats: creerStatistiques(),
    succes: new Set(),
    automates: {},
  };
}

export function quantite(etat: EtatJeu, id: string): number {
  return etat.materiel[id] ?? 0;
}

/** Ajoute du Calcul produit (clic ou matériel) : compte aussi dans le cumul. */
export function gagner(etat: EtatJeu, montant: Decimal): void {
  etat.calcul = etat.calcul.add(montant);
  etat.calculTotal = etat.calculTotal.add(montant);
  etat.stats.calculProduit = etat.stats.calculProduit.add(montant);
}

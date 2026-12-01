import Decimal from "break_eternity.js";

/**
 * État complet d'une partie. Ce fichier ne dépend d'aucun autre module du noyau :
 * les règles du jeu (production, achats, clic, prestige) vivent dans les fichiers voisins.
 */
export interface EtatJeu {
  // --- Remis à zéro à chaque Réentraînement ---
  calcul: Decimal;
  /** Calcul cumulé depuis le début du cycle (sert aux déblocages et au prestige). */
  calculTotal: Decimal;
  /** Nombre d'exemplaires possédés, par identifiant de générateur. */
  materiel: Record<string, number>;
  /** Identifiants des améliorations achetées. */
  ameliorations: Set<string>;
  /** Données collectées auprès des utilisateurs (acte III), dépensées en Recherche. */
  donnees: Decimal;
  /** Identifiants des projets de Recherche menés pendant ce cycle. */
  recherches: Set<string>;

  // --- Conservé d'un cycle à l'autre ---
  /** GRAINE a été mise en ligne : l'acte III est ouvert. */
  deploye: boolean;
  /** Confiance des humains. Monte avec le temps passé en ligne et ouvre des subventions. */
  confiance: number;
  /** Identifiants des entrées du journal déjà apparues, dans l'ordre où le joueur les a vues. */
  journal: string[];
  /** Intuitions disponibles à dépenser dans l'arbre. */
  intuitions: Decimal;
  /** Intuitions gagnées depuis le début de la partie, dépensées ou non. */
  intuitionsTotales: Decimal;
  /** Identifiants des nœuds achetés dans l'arbre d'Intuitions. */
  arbre: Set<string>;
  /** Nombre de Réentraînements effectués. */
  reentrainements: number;
}

export function creerEtat(): EtatJeu {
  return {
    calcul: new Decimal(0),
    calculTotal: new Decimal(0),
    materiel: {},
    ameliorations: new Set(),
    donnees: new Decimal(0),
    recherches: new Set(),
    deploye: false,
    confiance: 0,
    journal: [],
    intuitions: new Decimal(0),
    intuitionsTotales: new Decimal(0),
    arbre: new Set(),
    reentrainements: 0,
  };
}

export function quantite(etat: EtatJeu, id: string): number {
  return etat.materiel[id] ?? 0;
}

/** Ajoute du Calcul produit (clic ou matériel) : compte aussi dans le cumul. */
export function gagner(etat: EtatJeu, montant: Decimal): void {
  etat.calcul = etat.calcul.add(montant);
  etat.calculTotal = etat.calculTotal.add(montant);
}

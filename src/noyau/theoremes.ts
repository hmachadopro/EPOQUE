import Decimal from "break_eternity.js";
import { ARBRE } from "../contenu/intuitions";
import { type Theoreme, THEOREMES } from "../contenu/theoremes";
import type { EtatJeu } from "./etat";

const NIVEAU_EXACT_MAX = 30;

export function niveauTheoreme(etat: EtatJeu, theoreme: Theoreme): number {
  return etat.theoremes[theoreme.id] ?? 0;
}

/** Coût du prochain niveau, en Intuitions : base × croissance^niveau. */
export function coutTheoreme(etat: EtatJeu, theoreme: Theoreme): Decimal {
  const niveau = niveauTheoreme(etat, theoreme);
  // Aux premiers niveaux, l'opérateur ** donne le prix exact. Decimal.pow passe par des logarithmes
  // et rendrait 15,000000002, que l'arrondi supérieur transformerait en 16.
  if (niveau <= NIVEAU_EXACT_MAX) return new Decimal(Math.ceil(theoreme.coutBase * theoreme.croissance ** niveau));
  return new Decimal(theoreme.coutBase).mul(Decimal.pow(theoreme.croissance, niveau)).ceil();
}

export function totalNiveauxTheoremes(etat: EtatJeu): number {
  let total = 0;
  for (const theoreme of THEOREMES) total += niveauTheoreme(etat, theoreme);
  return total;
}

/** Les Théorèmes s'ouvrent quand l'arbre d'Intuitions est complet, et restent ouverts ensuite. */
export function theoremesVisibles(etat: EtatJeu): boolean {
  return totalNiveauxTheoremes(etat) > 0 || ARBRE.every((noeud) => etat.arbre.has(noeud.id));
}

export function peutAcheterTheoreme(etat: EtatJeu, theoreme: Theoreme): boolean {
  return theoremesVisibles(etat) && etat.intuitions.gte(coutTheoreme(etat, theoreme));
}

export function acheterTheoreme(etat: EtatJeu, theoreme: Theoreme): boolean {
  if (!peutAcheterTheoreme(etat, theoreme)) return false;
  etat.intuitions = etat.intuitions.sub(coutTheoreme(etat, theoreme));
  etat.theoremes[theoreme.id] = niveauTheoreme(etat, theoreme) + 1;
  return true;
}

/** Achats au plus pour un « Tout dépenser » : largement assez, sans jamais figer la page. */
const ACHATS_MAX = 2000;

/**
 * Dépense les Intuitions en Théorèmes : Convergence (la production) tant qu'elle est payable, puis les autres.
 * Sans regret : le Changement de paradigme compte les Intuitions gagnées, pas celles qui restent.
 * Retourne le nombre de niveaux achetés.
 */
export function acheterTheoremes(etat: EtatJeu): number {
  const parPriorite = [...THEOREMES].sort(
    (a, b) => Number(b.effet.type === "production") - Number(a.effet.type === "production"),
  );
  let achats = 0;
  while (achats < ACHATS_MAX && parPriorite.some((theoreme) => acheterTheoreme(etat, theoreme))) achats++;
  return achats;
}

/** Effet actuel d'un Théorème : facteur^niveau. */
export function effetTheoreme(etat: EtatJeu, theoreme: Theoreme): Decimal {
  return Decimal.pow(theoreme.effet.facteur, niveauTheoreme(etat, theoreme));
}

/** Produit des effets de tous les Théorèmes d'un type donné. */
export function multiplicateurTheoremes(etat: EtatJeu, type: Theoreme["effet"]["type"]): Decimal {
  let facteur = new Decimal(1);
  for (const theoreme of THEOREMES) {
    if (theoreme.effet.type === type && niveauTheoreme(etat, theoreme) > 0) {
      facteur = facteur.mul(effetTheoreme(etat, theoreme));
    }
  }
  return facteur;
}

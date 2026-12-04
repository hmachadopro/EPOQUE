import Decimal from "break_eternity.js";
import type { Generateur } from "../contenu/generateurs";
import { multiplicateurGenerateur, multiplicateurGlobal } from "./ameliorations";
import { generateursEnJeu } from "./catalogue";
import { multiplicateurProductionDeploiement } from "./deploiement";
import { type EtatJeu, quantite } from "./etat";
import { multiplicateurProductionParadigme } from "./paradigme";
import { basePaliers, calculDeDepart, multiplicateurProductionPrestige } from "./prestige";
import { aDejaRecommence, calculDeRelance } from "./relance";
import { multiplicateurSucces } from "./succes";
import { multiplicateurTheoremes } from "./theoremes";
import { modificateurs, multiplicateurProfondeur } from "./univers";

/** Chaque exemplaire coûte 15 % de plus que le précédent. */
export const CROISSANCE_COUT = 1.15;

// --- Coûts ---

// Les fonctions de coût prennent la partie en dernier argument, facultatif : une loi de son univers
// peut changer le prix de base. Sans partie, ce sont les prix de la Profondeur 0.

/** Coût du prochain exemplaire quand on en possède déjà `possedes`. */
export function coutSuivant(gen: Generateur, possedes: number, etat?: EtatJeu): Decimal {
  const base = new Decimal(gen.coutBase).mul(etat ? modificateurs(etat).coutMateriel : 1);
  return base.mul(Decimal.pow(CROISSANCE_COUT, possedes));
}

/** Coût de `n` exemplaires d'un coup (somme d'une suite géométrique). */
export function coutLot(gen: Generateur, possedes: number, n: number, etat?: EtatJeu): Decimal {
  // Cas à part : la formule générale ajoute une erreur d'arrondi qui refuserait un achat au prix exact.
  if (n === 1) return coutSuivant(gen, possedes, etat);
  const croissance = CROISSANCE_COUT;
  return coutSuivant(gen, possedes, etat)
    .mul(Decimal.pow(croissance, n).sub(1))
    .div(croissance - 1);
}

/** Nombre maximal d'exemplaires achetables avec `calcul`. */
export function maxAchetable(gen: Generateur, possedes: number, calcul: Decimal, etat?: EtatJeu): number {
  const premier = coutSuivant(gen, possedes, etat);
  if (calcul.lt(premier)) return 0;
  const croissance = CROISSANCE_COUT;
  const estimation = calcul
    .mul(croissance - 1)
    .div(premier)
    .add(1)
    .log(croissance)
    .floor()
    .toNumber();
  let n = Number.isFinite(estimation) ? Math.max(1, Math.min(estimation, 1e9)) : 1;
  // L'estimation peut être fausse d'une unité à cause des arrondis : on recale.
  while (n > 1 && coutLot(gen, possedes, n, etat).gt(calcul)) n--;
  if (coutLot(gen, possedes, n + 1, etat).lte(calcul)) n++;
  return n;
}

/** Exemplaires qu'on peut encore ajouter à ce matériel : sans limite, sauf sous la loi « la place manque ». */
export function placeRestante(etat: EtatJeu, gen: Generateur): number {
  const plafond = modificateurs(etat).plafondMateriel;
  return plafond > 0 ? Math.max(0, plafond - quantite(etat, gen.id)) : Infinity;
}

export function peutAcheter(etat: EtatJeu, gen: Generateur, n = 1): boolean {
  if (!Number.isInteger(n) || n < 1 || n > placeRestante(etat, gen)) return false;
  return etat.calcul.gte(coutLot(gen, quantite(etat, gen.id), n, etat));
}

/** Achète `n` exemplaires, tout ou rien. Retourne `false` sans rien changer si le Calcul manque. */
export function acheter(etat: EtatJeu, gen: Generateur, n = 1): boolean {
  if (!peutAcheter(etat, gen, n)) return false;
  const possedes = quantite(etat, gen.id);
  etat.calcul = etat.calcul.sub(coutLot(gen, possedes, n, etat));
  etat.materiel[gen.id] = possedes + n;
  return true;
}

// --- Paliers de quantité : 25, 50, 100, puis le double à chaque fois ---

export function paliersAtteints(possedes: number): number {
  if (possedes < 25) return 0;
  if (possedes < 50) return 1;
  let atteints = 2;
  for (let seuil = 100; possedes >= seuil; seuil *= 2) atteints++;
  return atteints;
}

export function prochainPalier(possedes: number): number {
  if (possedes < 25) return 25;
  if (possedes < 50) return 50;
  let seuil = 100;
  while (possedes >= seuil) seuil *= 2;
  return seuil;
}

// --- Production ---

/** Loi « les débuts sont vifs » : durée du début de cycle, et ce que la production devient pendant et après. */
export const DUREE_DEBUT_VIF_S = 300;
const FACTEUR_DEBUT_VIF = 4;
const FACTEUR_APRES_DEBUT = 0.5;

/** Facteur de production qui dépend de l'âge du cycle (1 sans la loi). */
export function facteurCycle(etat: EtatJeu): number {
  if (modificateurs(etat).debutsVifs <= 0) return 1;
  return etat.dureeCycle < DUREE_DEBUT_VIF_S ? FACTEUR_DEBUT_VIF : FACTEUR_APRES_DEBUT;
}

/** Production par seconde d'un seul exemplaire, tous bonus compris. */
export function productionUnitaire(etat: EtatJeu, gen: Generateur): Decimal {
  const lois = modificateurs(etat);
  return new Decimal(gen.productionBase)
    // L'opérateur ** est exact, alors que Decimal.pow passe par des logarithmes (8 deviendrait 7,999…).
    .mul(basePaliers(etat) ** paliersAtteints(quantite(etat, gen.id)))
    .mul(multiplicateurGenerateur(etat, gen.id))
    .mul(multiplicateurGlobal(etat))
    .mul(multiplicateurProductionPrestige(etat))
    .mul(multiplicateurProductionDeploiement(etat))
    .mul(multiplicateurProductionParadigme(etat))
    .mul(multiplicateurTheoremes(etat, "production"))
    // Acte V : Profondeur et lois de l'univers.
    .mul(multiplicateurProfondeur(etat))
    .mul(lois.production * facteurCycle(etat))
    .mul(multiplicateurSucces(etat));
}

export function productionDe(etat: EtatJeu, gen: Generateur): Decimal {
  return productionUnitaire(etat, gen).mul(quantite(etat, gen.id));
}

export function productionParSeconde(etat: EtatJeu): Decimal {
  return generateursEnJeu(etat).reduce((total, gen) => total.add(productionDe(etat, gen)), new Decimal(0));
}

/**
 * Un générateur apparaît quand on en possède déjà, ou quand le Calcul produit dans le cycle
 * atteint la moitié de son prix : on voit la prochaine étape sans voir toute la liste.
 * Après une réinitialisation, le Calcul laissé au départ compte aussi : sinon rien ne serait visible,
 * donc rien d'achetable, et la production resterait à zéro. On l'ajoute au cumul plutôt que de lire
 * le solde, qui baisse à chaque achat : une carte apparue ne disparaît jamais.
 */
export function estVisible(etat: EtatJeu, gen: Generateur): boolean {
  // Le matériel hors de la planète attend l'acte III : personne ne met en orbite un projet de labo.
  if (gen.exigeDeploiement && !etat.deploye) return false;
  if (quantite(etat, gen.id) > 0) return true;
  // Un substrat ne se montre qu'une fois le rang précédent construit.
  if (gen.precedent && quantite(etat, gen.precedent) < 1) return false;
  const depart = aDejaRecommence(etat) ? calculDeRelance(etat, calculDeDepart(etat)) : 0;
  return etat.calculTotal.add(depart).gte(coutSuivant(gen, 0, etat).div(2));
}

import Decimal from "break_eternity.js";
import { type Architecture, ARCHITECTURES } from "../contenu/architectures";
import type { EtatJeu } from "./etat";
import { modificateurs } from "./univers";

/**
 * Acte IV : le Changement de paradigme, deuxième prestige.
 * On efface tout le premier prestige (Intuitions, arbre, cycle en cours) contre des Paradigmes,
 * et on adopte une architecture dont l'effet grandit avec le nombre de Paradigmes.
 */

/**
 * Intuitions à gagner dans l'ère pour le premier Paradigme.
 * Réglé par simulation (`npm run simuler`).
 */
export const SEUIL_PARADIGME = 40;

/** Le panneau s'annonce quand l'ère atteint cette part du seuil. */
const PART_ANNONCE = 0.25;

const parId = new Map(ARCHITECTURES.map((architecture) => [architecture.id, architecture]));

export function architectureActive(etat: EtatJeu): Architecture | undefined {
  return etat.architecture === null ? undefined : parId.get(etat.architecture);
}

// --- Changement de paradigme ---

/**
 * Paradigmes gagnés si on change maintenant : un au seuil, puis un de plus chaque fois
 * que les Intuitions de l'ère doublent (1 à 40, 2 à 80, 3 à 160…).
 * La formule était une racine carrée jusqu'à la 0.3.0 ; la simulation a montré qu'elle
 * laissait les Paradigmes s'emballer d'ère en ère.
 */
export function paradigmesAGagner(etat: EtatJeu): Decimal {
  const seuil = seuilParadigme(etat);
  if (etat.intuitionsTotales.lt(seuil)) return new Decimal(0);
  // Le petit décalage absorbe l'erreur d'arrondi du logarithme sur les puissances de 2 exactes.
  return etat.intuitionsTotales.div(seuil).log(2).add(1e-9).floor().add(1);
}

/** Intuitions demandées pour le premier Paradigme dans l'univers de `etat` (une loi peut les relever). */
export function seuilParadigme(etat: EtatJeu): number {
  return SEUIL_PARADIGME * modificateurs(etat).seuilParadigme;
}

/** Intuitions de l'ère à atteindre pour gagner un Paradigme de plus. */
export function intuitionsPourProchainParadigme(etat: EtatJeu): Decimal {
  return Decimal.pow(2, paradigmesAGagner(etat)).mul(seuilParadigme(etat)).round();
}

export function paradigmeVisible(etat: EtatJeu): boolean {
  return etat.changements > 0 || etat.intuitionsTotales.gte(seuilParadigme(etat) * PART_ANNONCE);
}

export function peutChangerDeParadigme(etat: EtatJeu): boolean {
  return paradigmesAGagner(etat).gte(1);
}

/**
 * Efface le premier prestige et le cycle en cours, crédite les Paradigmes et adopte `idArchitecture`.
 * Restent : le journal, la mise en ligne, la Confiance et le compte des Réentraînements.
 */
export function changerDeParadigme(etat: EtatJeu, idArchitecture: string): boolean {
  const gain = paradigmesAGagner(etat);
  if (gain.lt(1) || !parId.has(idArchitecture)) return false;

  etat.paradigmes = etat.paradigmes.add(gain);
  etat.architecture = idArchitecture;
  etat.changements += 1;
  etat.stats.changements += 1;
  if (!etat.stats.architectures.includes(idArchitecture)) etat.stats.architectures.push(idArchitecture);

  etat.intuitions = new Decimal(0);
  etat.intuitionsTotales = new Decimal(0);
  etat.arbre = new Set();
  etat.theoremes = {};

  etat.calcul = new Decimal(0);
  etat.calculTotal = new Decimal(0);
  etat.materiel = {};
  etat.ameliorations = new Set();
  etat.donnees = new Decimal(0);
  etat.recherches = new Set();
  etat.dureeCycle = 0;
  return true;
}

// --- Effets, lus par le reste du noyau ---

function totalExemplaires(etat: EtatJeu): number {
  let total = 0;
  for (const quantite of Object.values(etat.materiel)) total += quantite;
  return total;
}

/**
 * Bonus de production des Paradigmes : chacun ajoute +100 % (×2 avec un, ×3 avec deux…),
 * puis l'architecture active applique son propre multiplicateur.
 */
export function multiplicateurProductionParadigme(etat: EtatJeu): Decimal {
  if (etat.paradigmes.lte(0)) return new Decimal(1);
  let facteur = etat.paradigmes.add(1);
  const effet = architectureActive(etat)?.effet;
  if (effet?.type === "attention") {
    facteur = facteur.mul(etat.paradigmes.mul(effet.parExemplaire * totalExemplaires(etat)).add(1));
  }
  if (effet?.type === "recurrence") {
    const minutes = Math.min(etat.dureeCycle / 60, effet.plafondMinutes);
    facteur = facteur.mul(etat.paradigmes.mul(effet.parMinute * minutes).add(1));
  }
  return facteur;
}

/** Bonus sur les Intuitions gagnées au Réentraînement (architecture Diffusion). */
export function multiplicateurIntuitionsParadigme(etat: EtatJeu): Decimal {
  const effet = architectureActive(etat)?.effet;
  if (effet?.type !== "diffusion") return new Decimal(1);
  return etat.paradigmes.mul(effet.intuitions).add(1);
}

/** Part de la production par seconde ajoutée à chaque clic (architecture Diffusion). */
export function partClicParadigme(etat: EtatJeu): Decimal {
  const effet = architectureActive(etat)?.effet;
  if (effet?.type !== "diffusion") return new Decimal(0);
  return etat.paradigmes.mul(effet.clic);
}

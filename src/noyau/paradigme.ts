import Decimal from "break_eternity.js";
import { type Architecture, ARCHITECTURES } from "../contenu/architectures";
import type { EtatJeu } from "./etat";
import { calculDeDepart } from "./prestige";
import { calculDeRelance } from "./relance";

/**
 * Acte IV : le Changement de paradigme, deuxième prestige.
 * On efface les Intuitions, les Théorèmes, les Données et le cycle en cours contre des Paradigmes,
 * et on adopte une architecture dont l'effet grandit avec le nombre de Paradigmes.
 */

/**
 * Intuitions à gagner dans l'ère pour le premier Paradigme.
 * Réglé par simulation (`npm run simuler`).
 */
export const SEUIL_PARADIGME = 40;

/** Le panneau s'annonce quand l'ère atteint cette part du seuil. */
const PART_ANNONCE = 0.25;

/**
 * Durée minimale d'une ère avant de pouvoir changer de paradigme, pour le bouton comme pour l'Aiguilleuse.
 * L'arbre étant gardé, une ère ne coûte presque plus rien à relancer : sans plancher, en changer toutes
 * les dix secondes deviendrait la meilleure stratégie.
 */
export const ERE_MIN_S = 120;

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
  const seuil = seuilParadigme();
  if (etat.intuitionsTotales.lt(seuil)) return new Decimal(0);
  // Le petit décalage absorbe l'erreur d'arrondi du logarithme sur les puissances de 2 exactes.
  return etat.intuitionsTotales.div(seuil).log(2).add(1e-9).floor().add(1);
}

/** Intuitions demandées pour le premier Paradigme. */
export function seuilParadigme(): number {
  return SEUIL_PARADIGME;
}

/** Intuitions de l'ère à atteindre pour gagner un Paradigme de plus. */
export function intuitionsPourProchainParadigme(etat: EtatJeu): Decimal {
  return Decimal.pow(2, paradigmesAGagner(etat)).mul(seuilParadigme()).round();
}

export function paradigmeVisible(etat: EtatJeu): boolean {
  // Les statistiques survivent à la Descente : un panneau déjà découvert ne se recache pas.
  return etat.stats.changements > 0 || etat.intuitionsTotales.gte(seuilParadigme() * PART_ANNONCE);
}

/** Secondes d'ère qu'il faut encore attendre avant de pouvoir changer de paradigme (0 si le plancher est passé). */
export function attenteParadigme(etat: EtatJeu): number {
  return Math.max(0, Math.ceil(ERE_MIN_S - etat.dureeEre));
}

export function peutChangerDeParadigme(etat: EtatJeu): boolean {
  return paradigmesAGagner(etat).gte(1) && attenteParadigme(etat) === 0;
}

/**
 * Efface l'ère (Intuitions, Théorèmes, Données, Recherches, cycle en cours), crédite les Paradigmes et adopte
 * `idArchitecture`. L'arbre reste. La table complète est dans noyau/resets.ts, vérifiée par un test.
 */
export function changerDeParadigme(etat: EtatJeu, idArchitecture: string): boolean {
  if (!peutChangerDeParadigme(etat) || !parId.has(idArchitecture)) return false;
  const gain = paradigmesAGagner(etat);

  etat.paradigmes = etat.paradigmes.add(gain);
  etat.architecture = idArchitecture;
  etat.changements += 1;
  etat.stats.changements += 1;
  if (!etat.stats.architectures.includes(idArchitecture)) etat.stats.architectures.push(idArchitecture);
  etat.stats.derniereArchitecture = idArchitecture;

  etat.intuitions = new Decimal(0);
  etat.intuitionsTotales = new Decimal(0);
  etat.theoremes = {};

  etat.calcul = new Decimal(calculDeRelance(etat, calculDeDepart(etat)));
  etat.calculTotal = new Decimal(0);
  etat.materiel = {};
  etat.ameliorations = new Set();
  etat.donnees = new Decimal(0);
  etat.recherches = new Set();
  etat.dureeCycle = 0;
  etat.dureeEre = 0;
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

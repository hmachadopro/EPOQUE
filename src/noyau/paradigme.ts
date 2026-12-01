import Decimal from "break_eternity.js";
import { type Architecture, ARCHITECTURES } from "../contenu/architectures";
import type { EtatJeu } from "./etat";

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

/** Paradigmes gagnés si on change maintenant : ⌊√(Intuitions de l'ère / seuil)⌋. */
export function paradigmesAGagner(etat: EtatJeu): Decimal {
  return etat.intuitionsTotales.div(SEUIL_PARADIGME).sqrt().floor();
}

/** Intuitions de l'ère à atteindre pour gagner un Paradigme de plus. */
export function intuitionsPourProchainParadigme(etat: EtatJeu): Decimal {
  const suivant = paradigmesAGagner(etat).add(1);
  return suivant.mul(suivant).mul(SEUIL_PARADIGME);
}

export function paradigmeVisible(etat: EtatJeu): boolean {
  return etat.changements > 0 || etat.intuitionsTotales.gte(SEUIL_PARADIGME * PART_ANNONCE);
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

  etat.intuitions = new Decimal(0);
  etat.intuitionsTotales = new Decimal(0);
  etat.arbre = new Set();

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

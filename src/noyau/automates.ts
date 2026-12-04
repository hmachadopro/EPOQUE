import Decimal from "break_eternity.js";
import { AMELIORATIONS } from "../contenu/ameliorations";
import type { Generateur } from "../contenu/generateurs";
import { RECHERCHES } from "../contenu/recherches";
import { acheterAmelioration, peutAcheterAmelioration } from "./ameliorations";
import { generateursEnJeu } from "./catalogue";
import { acheterRecherche } from "./deploiement";
import { type EtatJeu, quantite } from "./etat";
import {
  acheter,
  coutSuivant,
  estVisible,
  peutAcheter,
  placeRestante,
  productionParSeconde,
  productionUnitaire,
} from "./materiel";
import { changerDeParadigme, peutChangerDeParadigme } from "./paradigme";
import { intuitionsAGagner, peutReentrainer, reentrainer } from "./prestige";
import { acheterTheoremes } from "./theoremes";

/**
 * Les automates : chaque étage que le joueur franchit automatise celui d'en dessous.
 * Ceux qui achètent s'allument dès qu'ils sont obtenus ; ceux qui réinitialisent (Réentraîneuse,
 * Aiguilleuse) attendent que le joueur les allume, parce qu'ils effacent ce qu'il a sous les yeux.
 * Ils ne travaillent que lorsque le jeu est ouvert, sauf avec la Réminiscence « Veille » (voir horsligne.ts).
 */
export interface Automate {
  id: string;
  nom: string;
  description: string;
  /** Ce qu'il faut avoir fait pour l'obtenir, en clair. */
  condition: string;
  debloque: (etat: EtatJeu) => boolean;
  agir: (etat: EtatJeu) => void;
  /** Il réinitialise une couche : il reste éteint tant que le joueur ne l'a pas allumé. */
  reinitialise: boolean;
  /** Une phrase pour l'annonce, quand il vient d'être obtenu. */
  annonce: string;
}

/** Achats de matériel au plus par passage : assez pour suivre, pas assez pour bloquer la page. */
const ACHATS_MAX_PAR_PASSAGE = 50;

/**
 * Le générateur visible qui rapporte le plus par Calcul dépensé, ou `null` s'il n'y en a aucun.
 * Avec `abordable`, on ne regarde que ceux qu'on peut payer tout de suite.
 */
export function meilleurMateriel(etat: EtatJeu, abordable = false): Generateur | null {
  let meilleur: Generateur | null = null;
  let meilleurRatio: Decimal | null = null;
  for (const gen of generateursEnJeu(etat)) {
    // Un matériel complet (loi « la place manque ») ne compte plus : on passe au suivant.
    if (!estVisible(etat, gen) || placeRestante(etat, gen) < 1) continue;
    if (abordable && !peutAcheter(etat, gen)) continue;
    const ratio = coutSuivant(gen, quantite(etat, gen.id), etat).div(productionUnitaire(etat, gen));
    if (meilleurRatio === null || ratio.lt(meilleurRatio)) {
      meilleur = gen;
      meilleurRatio = ratio;
    }
  }
  return meilleur;
}

/**
 * Achète le matériel le plus rentable tant qu'il est abordable. S'il ne l'est pas, on s'arrête :
 * on économise pour lui plutôt que de se rabattre sur un achat moins bon. Retourne le nombre d'achats.
 * Une exception : tant que rien ne produit, économiser n'a pas de sens (rien ne financera l'achat).
 * On prend alors le meilleur de ce qui est payable, pour que le cycle démarre.
 */
export function acheterMeilleurMateriel(etat: EtatJeu, max = ACHATS_MAX_PAR_PASSAGE): number {
  let achats = 0;
  while (achats < max) {
    let meilleur = meilleurMateriel(etat);
    if (meilleur && !peutAcheter(etat, meilleur) && productionParSeconde(etat).lte(0)) {
      meilleur = meilleurMateriel(etat, true);
    }
    if (!meilleur || !acheter(etat, meilleur)) break;
    achats++;
  }
  return achats;
}

/** Achats au plus pour un clic sur « Tout acheter » : largement assez, sans jamais figer la page. */
const ACHATS_MAX_TOUT_ACHETER = 2000;

/**
 * Bouton « Tout acheter » du matériel : dépense le Calcul jusqu'à ne plus rien pouvoir payer,
 * en prenant chaque fois le plus rentable de ce qui est abordable. Contrairement à l'Acheteuse,
 * il n'économise pas : c'est le joueur qui a demandé à tout dépenser. Retourne le nombre d'achats.
 */
export function toutAcheterMateriel(etat: EtatJeu, max = ACHATS_MAX_TOUT_ACHETER): number {
  let achats = 0;
  while (achats < max) {
    const meilleur = meilleurMateriel(etat, true);
    if (!meilleur || !acheter(etat, meilleur)) break;
    achats++;
  }
  return achats;
}

/** Vrai s'il reste au moins un matériel abordable. */
export function materielAbordable(etat: EtatJeu): boolean {
  return meilleurMateriel(etat, true) !== null;
}

/** Bouton « Tout acheter » des améliorations : toutes celles qui sont abordables, dans l'ordre du catalogue. */
export function toutAcheterAmeliorations(etat: EtatJeu): number {
  let achats = 0;
  for (const amelioration of AMELIORATIONS) {
    if (acheterAmelioration(etat, amelioration)) achats++;
  }
  return achats;
}

/** Vrai s'il reste au moins une amélioration abordable. */
export function ameliorationAbordable(etat: EtatJeu): boolean {
  return AMELIORATIONS.some((amelioration) => peutAcheterAmelioration(etat, amelioration));
}

export const AUTOMATES: readonly Automate[] = [
  {
    id: "ameliorations",
    nom: "Intendante",
    description:
      "Achète les améliorations et mène les recherches dès qu'elles sont abordables. Après ton premier Changement de paradigme, elle dépense aussi tes Intuitions en Théorèmes.",
    condition: "Réentraîner 2 fois.",
    debloque: (etat) => etat.stats.reentrainements >= 2,
    agir: (etat) => {
      for (const amelioration of AMELIORATIONS) acheterAmelioration(etat, amelioration);
      for (const recherche of RECHERCHES) acheterRecherche(etat, recherche);
      // Le premier Théorème reste un geste du joueur : il ouvre une entrée du journal.
      if (etat.stats.changements >= 1) acheterTheoremes(etat);
    },
    reinitialise: false,
    annonce: "Nouvel automate : l'Intendante. Elle est allumée : elle achète les améliorations à ta place. Tu peux l'éteindre ici.",
  },
  {
    id: "materiel",
    nom: "Acheteuse de matériel",
    description: "Achète le matériel le plus rentable dès qu'il est abordable, et économise pour lui sinon.",
    condition: "Réentraîner 3 fois.",
    debloque: (etat) => etat.stats.reentrainements >= 3,
    agir: (etat) => {
      acheterMeilleurMateriel(etat);
    },
    reinitialise: false,
    annonce: "Nouvel automate : l'Acheteuse. Elle est allumée : elle achète le matériel à ta place. Tu peux l'éteindre ici.",
  },
  {
    id: "reentrainement",
    nom: "Réentraîneuse",
    description:
      "Réentraîne toute seule dès qu'un cycle d'au moins une minute rapporte autant d'Intuitions que tout le reste de l'ère.",
    condition: "Changer de paradigme 2 fois.",
    debloque: (etat) => etat.stats.changements >= 2,
    agir: (etat) => {
      if (doitReentrainer(etat) && reentrainer(etat)) relancerApresReinitialisation(etat);
    },
    reinitialise: true,
    annonce: "Nouvel automate : la Réentraîneuse. Elle réentraîne à ta place au bon moment. Allume-la ici quand tu veux.",
  },
  {
    id: "paradigme",
    nom: "Aiguilleuse",
    description:
      "Change de paradigme toute seule dès qu'une ère d'au moins deux minutes rapporte un Paradigme, en gardant ta dernière architecture.",
    condition: "Descendre une première fois.",
    debloque: (etat) => etat.profondeur >= 1,
    agir: (etat) => {
      const architecture = architectureAiguilleuse(etat);
      if (architecture && peutChangerDeParadigme(etat) && changerDeParadigme(etat, architecture)) {
        relancerApresReinitialisation(etat);
      }
    },
    reinitialise: true,
    annonce: "Nouvel automate : l'Aiguilleuse. Elle change de paradigme à ta place, avec ta dernière architecture. Allume-la ici quand tu veux.",
  },
];

/** L'architecture que l'Aiguilleuse adopte : celle en place, sinon la dernière que le joueur a choisie. */
export function architectureAiguilleuse(etat: EtatJeu): string | null {
  return etat.architecture ?? etat.stats.derniereArchitecture;
}

/**
 * Règle de la Réentraîneuse : le cycle doit doubler les Intuitions de l'ère et durer au moins une minute.
 * Les cycles s'allongent donc d'eux-mêmes à mesure que l'ère avance.
 */
export function doitReentrainer(etat: EtatJeu): boolean {
  return peutReentrainer(etat) && intuitionsAGagner(etat).gte(etat.intuitionsTotales);
}

/**
 * Allumé, d'après le réglage du joueur. Sans réglage, un automate d'achat est allumé et un automate
 * qui réinitialise est éteint.
 */
export function automateAllume(etat: EtatJeu, automate: Automate): boolean {
  const reglage = etat.automates[automate.id];
  return reglage === undefined ? !automate.reinitialise : reglage;
}

/** Allumé et débloqué. */
export function automateActif(etat: EtatJeu, automate: Automate): boolean {
  return automate.debloque(etat) && automateAllume(etat, automate);
}

/** Allume ou éteint un automate débloqué. Retourne `false` sans rien changer s'il ne l'est pas. */
export function basculerAutomate(etat: EtatJeu, automate: Automate): boolean {
  if (!automate.debloque(etat)) return false;
  etat.automates[automate.id] = !automateAllume(etat, automate);
  return true;
}

/**
 * À appeler juste après une réinitialisation, faite à la main ou par la Réentraîneuse : les automates
 * allumés rachètent aussitôt, sans attendre leur prochain passage. Sans cela, fermer le jeu dans la
 * seconde qui suit laissait toute l'absence à production nulle. La Réentraîneuse, elle, attend son tour.
 */
export function relancerApresReinitialisation(etat: EtatJeu): void {
  // L'Intendante d'abord : ses Théorèmes et ses améliorations comptent pour les achats de matériel.
  for (const id of ["ameliorations", "materiel"]) {
    const automate = AUTOMATES.find((candidat) => candidat.id === id);
    if (automate && automateActif(etat, automate)) automate.agir(etat);
  }
}

/** Fait travailler une fois tous les automates allumés. À appeler environ une fois par seconde. */
export function agirAutomates(etat: EtatJeu): void {
  for (const automate of AUTOMATES) {
    if (automateActif(etat, automate)) automate.agir(etat);
  }
}

import Decimal from "break_eternity.js";
import { AMELIORATIONS } from "../contenu/ameliorations";
import type { Generateur } from "../contenu/generateurs";
import { ARBRE } from "../contenu/intuitions";
import { RECHERCHES } from "../contenu/recherches";
import { surtension } from "./actions";
import { acheterAmelioration, peutAcheterAmelioration } from "./ameliorations";
import { generateursEnJeu } from "./catalogue";
import { acheterRecherche } from "./deploiement";
import { type EtatJeu, quantite } from "./etat";
import { acheter, coutSuivant, estVisible, peutAcheter, placeRestante, productionUnitaire } from "./materiel";
import { acheterNoeud, intuitionsAGagner, reentrainer } from "./prestige";

/**
 * Les automates : ils font à la place du joueur les achats qu'il a déjà faits cent fois.
 * Chacun se débloque en jouant, puis s'allume ou s'éteint à volonté. Ils ne travaillent
 * que lorsque le jeu est ouvert, sauf avec la Réminiscence « Veille » (voir horsligne.ts).
 */
export interface Automate {
  id: string;
  nom: string;
  description: string;
  /** Ce qu'il faut avoir fait pour l'obtenir, en clair. */
  condition: string;
  debloque: (etat: EtatJeu) => boolean;
  agir: (etat: EtatJeu) => void;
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
 */
export function acheterMeilleurMateriel(etat: EtatJeu, max = ACHATS_MAX_PAR_PASSAGE): number {
  let achats = 0;
  while (achats < max) {
    const meilleur = meilleurMateriel(etat);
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
    id: "materiel",
    nom: "Acheteuse de matériel",
    description: "Achète le matériel le plus rentable dès qu'il est abordable, et économise pour lui sinon.",
    condition: "Changer de paradigme une première fois.",
    debloque: (etat) => etat.stats.changements >= 1,
    agir: (etat) => {
      acheterMeilleurMateriel(etat);
    },
  },
  {
    id: "ameliorations",
    nom: "Intendante",
    description: "Achète les améliorations et mène les recherches dès qu'elles sont abordables.",
    condition: "Réentraîner 5 fois.",
    debloque: (etat) => etat.stats.reentrainements >= 5,
    agir: (etat) => {
      for (const amelioration of AMELIORATIONS) acheterAmelioration(etat, amelioration);
      for (const recherche of RECHERCHES) acheterRecherche(etat, recherche);
    },
  },
  {
    id: "arbre",
    nom: "Mémoire réflexe",
    description: "Rachète les nœuds de l'arbre d'Intuitions dès que les Intuitions le permettent. Ne touche pas aux Théorèmes.",
    condition: "Descendre une première fois.",
    debloque: (etat) => etat.profondeur >= 1,
    agir: (etat) => {
      for (const noeud of ARBRE) acheterNoeud(etat, noeud);
    },
  },
  {
    id: "energie",
    nom: "Disjoncteur",
    description: "Déclenche la surtension dès que la batterie est pleine.",
    condition: "Changer de paradigme 2 fois.",
    debloque: (etat) => etat.stats.changements >= 2,
    agir: (etat) => {
      surtension(etat);
    },
  },
  {
    id: "reentrainement",
    nom: "Réentraîneuse",
    description: "Réentraîne toute seule dès qu'un cycle rapporte autant d'Intuitions que tout le reste de l'ère.",
    condition: "Changer de paradigme 3 fois.",
    debloque: (etat) => etat.stats.changements >= 3,
    agir: (etat) => {
      if (doitReentrainer(etat)) reentrainer(etat);
    },
  },
];

/**
 * Règle de la Réentraîneuse : le cycle doit doubler les Intuitions de l'ère (et en rapporter au moins une).
 * Les cycles s'allongent donc d'eux-mêmes à mesure que l'ère avance.
 */
export function doitReentrainer(etat: EtatJeu): boolean {
  const gain = intuitionsAGagner(etat);
  return gain.gte(1) && gain.gte(etat.intuitionsTotales);
}

/** Allumé par le joueur, et débloqué. */
export function automateActif(etat: EtatJeu, automate: Automate): boolean {
  return automate.debloque(etat) && etat.automates[automate.id] === true;
}

/** Allume ou éteint un automate débloqué. Retourne `false` sans rien changer s'il ne l'est pas. */
export function basculerAutomate(etat: EtatJeu, automate: Automate): boolean {
  if (!automate.debloque(etat)) return false;
  etat.automates[automate.id] = !etat.automates[automate.id];
  return true;
}

/** Fait travailler une fois tous les automates allumés. À appeler environ une fois par seconde. */
export function agirAutomates(etat: EtatJeu): void {
  for (const automate of AUTOMATES) {
    if (automateActif(etat, automate)) automate.agir(etat);
  }
}

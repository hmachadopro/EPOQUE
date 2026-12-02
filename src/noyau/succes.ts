import { GENERATEURS } from "../contenu/generateurs";
import { ARBRE } from "../contenu/intuitions";
import { type ConditionSucces, type Succes, SUCCES } from "../contenu/succes";
import { rangMaxPossede } from "./catalogue";
import { type EtatJeu, quantite } from "./etat";
import { histoirePrincipaleLue } from "./journal";
import { totalNiveauxTheoremes } from "./theoremes";

/** Chaque succès obtenu ajoute 2 % de production. */
export const BONUS_PAR_SUCCES = 0.02;

function remplie(etat: EtatJeu, condition: ConditionSucces): boolean {
  switch (condition.type) {
    case "clics":
      return etat.stats.clics >= condition.min;
    case "calcul-produit":
      return etat.stats.calculProduit.gte(condition.min);
    case "quantite-max":
      return Object.values(etat.materiel).some((possedes) => possedes >= condition.min);
    case "generateurs-ecrits":
      return GENERATEURS.every((gen) => quantite(etat, gen.id) >= 1);
    case "substrat":
      return rangMaxPossede(etat) >= condition.rang;
    case "reentrainements":
      return etat.stats.reentrainements >= condition.min;
    case "arbre-complet":
      return ARBRE.every((noeud) => etat.arbre.has(noeud.id));
    case "deploye":
      return etat.deploye;
    case "confiance":
      return etat.confiance >= condition.min;
    case "changements":
      return etat.stats.changements >= condition.min;
    case "architectures":
      return etat.stats.architectures.length >= condition.min;
    case "profondeur":
      return etat.profondeur >= condition.min;
    case "temps":
      return etat.stats.tempsDeJeu >= condition.heures * 3600;
    case "theoremes":
      return totalNiveauxTheoremes(etat) >= condition.min;
    case "histoire-lue":
      return histoirePrincipaleLue(etat);
    case "dilemmes":
      return Object.keys(etat.choix).length >= condition.min;
    case "fin":
      return etat.stats.finVue;
  }
}

export function possedeSucces(etat: EtatJeu, succes: Succes): boolean {
  return etat.succes.has(succes.id);
}

/** Accorde les succès dont la condition vient d'être remplie. Retourne les nouveaux. */
export function debloquerSucces(etat: EtatJeu): Succes[] {
  // Une fois tout obtenu, il n'y a plus rien à vérifier.
  if (etat.succes.size >= SUCCES.length) return [];
  const nouveaux: Succes[] = [];
  for (const succes of SUCCES) {
    if (possedeSucces(etat, succes) || !remplie(etat, succes.condition)) continue;
    etat.succes.add(succes.id);
    nouveaux.push(succes);
  }
  return nouveaux;
}

/** Bonus de production des succès : +2 % chacun (×1,10 avec cinq succès). */
export function multiplicateurSucces(etat: EtatJeu): number {
  return 1 + BONUS_PAR_SUCCES * etat.succes.size;
}
